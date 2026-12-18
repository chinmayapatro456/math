#!/usr/bin/env python3
"""Re-compute every worked example on the CSAT formulas sheet.

The sheet claims "checked against the arithmetic". This script is how that
claim is kept honest: each record in data/formulas.json carries a `check`
block

    {"in": {"p": 4800, "r": 12.5, "t": 3},
     "expr": "p*r*t/100", "expect": 1800, "unit": "rupees", "round": 2}

`expect` is the number the card already prints. The script evaluates `expr`
from `in` and compares. It never writes back: a mismatch is a bug in the
content, and the fix is a human edit to formulas.json.

    python3 tools/verify.py            # full report
    python3 tools/verify.py --quiet    # one line per problem, exit 1 on failure

Exit status: 0 every check passes, 1 something is wrong, 2 the data will not
load. Run it after every edit to formulas.json, before tools/build_formulas.py.
"""

from __future__ import annotations

import argparse
import ast
import json
import math
import operator
import os
import re
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "formulas.json")

# ---------------------------------------------------------------- evaluation

HELPERS = {
    "sqrt": math.sqrt,
    "gcd": math.gcd,
    "comb": math.comb,
    "perm": math.perm,
    "factorial": math.factorial,
    "log": math.log,
    "log10": math.log10,
    "log2": math.log2,
    "sind": lambda d: math.sin(math.radians(d)),
    "cosd": lambda d: math.cos(math.radians(d)),
    "tand": lambda d: math.tan(math.radians(d)),
    "asin": math.asin,
    "acos": math.acos,
    "atan": math.atan,
    "atan2": math.atan2,
    "pi": math.pi,
    "e": math.e,
    "abs": abs,
    "min": min,
    "max": max,
    "round": round,
    "floor": math.floor,
    "ceil": math.ceil,
    "sum": sum,
    "int": int,
    "float": float,
    "True": True,
    "False": False,
}

_BIN = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
}
_UN = {ast.UAdd: operator.pos, ast.USub: operator.neg, ast.Not: operator.not_}
_CMP = {
    ast.Eq: operator.eq,
    ast.NotEq: operator.ne,
    ast.Lt: operator.lt,
    ast.LtE: operator.le,
    ast.Gt: operator.gt,
    ast.GtE: operator.ge,
}


class CheckError(Exception):
    pass


def evaluate(expr: str, names: dict):
    """Evaluate an arithmetic expression over `names` with no builtins at all."""
    src = expr.replace("^", "**")
    try:
        tree = ast.parse(src, mode="eval")
    except SyntaxError as exc:
        raise CheckError(f"expr will not parse: {expr!r} ({exc.msg})") from None

    def walk(node):
        if isinstance(node, ast.Expression):
            return walk(node.body)
        if isinstance(node, ast.Constant):
            if isinstance(node.value, bool) or isinstance(node.value, (int, float)):
                return node.value
            raise CheckError(f"non-numeric constant {node.value!r}")
        if isinstance(node, ast.Name):
            if node.id in names:
                return names[node.id]
            if node.id in HELPERS:
                return HELPERS[node.id]
            raise CheckError(f"unknown name {node.id!r}")
        if isinstance(node, ast.BinOp):
            fn = _BIN.get(type(node.op))
            if not fn:
                raise CheckError("operator not allowed")
            return fn(walk(node.left), walk(node.right))
        if isinstance(node, ast.UnaryOp):
            fn = _UN.get(type(node.op))
            if not fn:
                raise CheckError("unary operator not allowed")
            return fn(walk(node.operand))
        if isinstance(node, ast.BoolOp):
            vals = [walk(v) for v in node.values]
            return all(vals) if isinstance(node.op, ast.And) else any(vals)
        if isinstance(node, ast.Compare):
            left = walk(node.left)
            for op, comp in zip(node.ops, node.comparators):
                fn = _CMP.get(type(op))
                if not fn:
                    raise CheckError("comparison not allowed")
                right = walk(comp)
                if not fn(left, right):
                    return False
                left = right
            return True
        if isinstance(node, ast.Call):
            fn = walk(node.func)
            if not callable(fn):
                raise CheckError("call of a non-function")
            return fn(*[walk(a) for a in node.args])
        if isinstance(node, ast.IfExp):
            return walk(node.body) if walk(node.test) else walk(node.orelse)
        raise CheckError(f"node {type(node).__name__} not allowed")

    try:
        return walk(tree)
    except ZeroDivisionError:
        raise CheckError("division by zero") from None
    except (ValueError, TypeError, OverflowError) as exc:
        raise CheckError(f"{type(exc).__name__}: {exc}") from None


# ------------------------------------------------------------------- matching

VULGAR = {
    "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4,
    "⅕": 1 / 5, "⅖": 2 / 5, "⅗": 3 / 5, "⅘": 4 / 5, "⅙": 1 / 6, "⅚": 5 / 6,
    "⅐": 1 / 7, "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8,
    "⅑": 1 / 9, "⅒": 1 / 10,
}


def numbers_in(text: str):
    """Every number a card prints: signs, fractions and vulgar fractions read
    as values, so "-6.25%", "3/5" and "11⅑%" all compare as numbers."""
    src = (text or "").replace("\u2212", "-").replace("\u2013", "-")
    # mixed numbers first: "11⅑" is 11 + 1/9, not 11 and 0.111
    glyphs = "".join(VULGAR)
    src = re.sub(r"(\d+)\s*([" + glyphs + r"])",
                 lambda m: " " + repr(round(int(m.group(1)) + VULGAR[m.group(2)], 6)) + " ", src)
    for glyph, value in VULGAR.items():
        src = src.replace(glyph, " " + repr(round(value, 6)) + " ")
    src = re.sub(r"(?<![\d.])(\d[\d,]*(?:\.\d+)?)\s*/\s*(\d[\d,]*(?:\.\d+)?)", _frac, src)
    out = []
    for match in re.finditer(r"(?<![\d.])-?\d[\d,]*(?:\.\d+)?", src):
        try:
            out.append(float(match.group(0).replace(",", "")))
        except ValueError:
            pass
    return out


def _frac(match):
    try:
        num = float(match.group(1).replace(",", ""))
        den = float(match.group(2).replace(",", ""))
    except ValueError:
        return match.group(0)
    if den == 0:
        return match.group(0)
    return " " + repr(num / den) + " "


def close(a: float, b: float, digits: int | None) -> bool:
    if isinstance(a, bool) or isinstance(b, bool):
        return a == b
    if digits is not None:
        return round(float(a), digits) == round(float(b), digits)
    return abs(float(a) - float(b)) <= max(1e-9, abs(float(b)) * 1e-6)


def plain(markup: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", markup or "")).strip()


# --------------------------------------------------------------------- checks

def check_record(rec: dict) -> dict:
    """Return {id, status, detail} for one formula record."""
    fid = rec.get("id", "?")
    problems = []
    warnings = []

    ex = rec.get("example") or {}
    if not plain(ex.get("q", "")):
        problems.append("no example question")
    if not (ex.get("steps") or []):
        problems.append("example has no steps")
    if not plain(ex.get("answer", "")):
        problems.append("example has no answer")

    for field in ("when", "trap"):
        if not plain(rec.get(field, "")):
            problems.append(f"missing {field}")

    spec = rec.get("check")
    verified = False
    if not spec:
        problems.append("no check block — the example is unverified")
    else:
        inputs = spec.get("in") or {}
        names = dict(HELPERS)
        names.update({k: v for k, v in inputs.items() if isinstance(v, (int, float))})
        try:
            got = evaluate(str(spec.get("expr", "")), names)
            want = spec.get("expect")
            if want is None:
                problems.append("check has no expect value")
            elif close(got, want, spec.get("round")):
                verified = True
            else:
                problems.append(
                    f"ARITHMETIC MISMATCH: {spec.get('expr')} = {got!r}, card says {want!r}"
                )
        except CheckError as exc:
            problems.append(f"check will not run: {exc}")

        # The printed answer should contain the verified number, otherwise the
        # check proves something the card does not say.
        if verified and not isinstance(spec.get("expect"), bool):
            printed = numbers_in(plain(ex.get("answer", "")) + " " +
                                 " ".join(plain(s) for s in ex.get("steps", [])))
            digits = spec.get("round")
            want = float(spec["expect"])
            allowed = [want, abs(want), round(want, 2), round(abs(want), 2)]
            if any(str(t).lower() in plain(ex.get("answer", "")).lower()
                   for t in (spec.get("prints") or [])):
                allowed = []  # the card states the answer in words instead
            if printed and allowed and not any(
                    close(n, a, digits) for n in printed for a in allowed):
                warnings.append(
                    f"answer text does not print {spec['expect']!r} — check the card wording"
                )

    return {"id": fid, "problems": problems, "warnings": warnings, "verified": verified}


NOTATION = [
    (re.compile(r"(?<=\d)\s*[xX]\s*(?=\d)"), "x used for multiplication — write ×"),
    (re.compile(r"\s%p\b|\bpct\b"), "write % not pct"),
    (re.compile(r"\s{2,}(?=\S)"), "double space"),
    (re.compile(r"(\S)  +(\S)"), "double space"),
]


def lint(records):
    out = []
    ids = Counter(r["id"] for r in records)
    for dup, n in ids.items():
        if n > 1:
            out.append((dup, f"duplicate id, {n} records"))
    names = Counter((r["topic"], r["title"]) for r in records)
    for (topic, title), n in names.items():
        if n > 1:
            out.append((f"{topic}/{title}", "duplicate title in topic"))
    by_id = {r["id"]: r for r in records}
    for rec in records:
        for field in ("formula", "example"):
            text = json.dumps(rec.get(field) or "", ensure_ascii=False)
            for pattern, note in NOTATION:
                if pattern.search(plain(text)):
                    out.append((rec["id"], f"{field}: {note}"))
        pre = rec.get("prereq") or ""
        if pre and pre not in by_id:
            out.append((rec["id"], f"prereq {pre!r} does not exist"))
        if pre == rec["id"]:
            out.append((rec["id"], "prereq points at itself"))
        if not rec.get("tags"):
            out.append((rec["id"], "no tags — search will miss it"))
        if rec.get("diff") not in (1, 2, 3):
            out.append((rec["id"], f"difficulty {rec.get('diff')!r} is not 1/2/3"))
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--quiet", action="store_true", help="only print problems")
    args = ap.parse_args(argv)

    if not os.path.exists(DATA):
        print(f"verify: no {DATA}", file=sys.stderr)
        return 2
    with open(DATA, encoding="utf-8") as fh:
        data = json.load(fh)

    topics = data.get("topics") or []
    records = []
    for topic in topics:
        for rec in topic.get("formulas", []):
            rec = dict(rec)
            rec.setdefault("topic", topic.get("id"))
            records.append(rec)

    results = [check_record(r) for r in records]
    lint_problems = lint(records)

    verified = sum(1 for r in results if r["verified"])
    mismatches = [r for r in results if any("MISMATCH" in p for p in r["problems"])]
    broken = [r for r in results if r["problems"]]
    warned = [r for r in results if r["warnings"]]

    if not args.quiet:
        print(f"formulas.json: {len(topics)} topics, {len(records)} formulas")
        print(f"examples re-computed: {verified}/{len(records)}")
        print()

    for r in broken:
        for p in r["problems"]:
            print(f"  FAIL  {r['id']}: {p}")
    for r in warned:
        for w in r["warnings"]:
            print(f"  WARN  {r['id']}: {w}")
    for fid, note in lint_problems:
        print(f"  LINT  {fid}: {note}")

    if not args.quiet:
        print()
        print(f"mismatches: {len(mismatches)} · formulas with a problem: {len(broken)} "
              f"· lint notes: {len(lint_problems)} · answer-text warnings: {len(warned)}")
        if not broken and not lint_problems:
            print("OK — every worked example re-computes to the number it prints.")

    return 0 if (not broken and not lint_problems) else 1


if __name__ == "__main__":
    sys.exit(main())
