#!/usr/bin/env python3
"""Build the Formulas page from data/formulas.json.

One source of truth, three outputs:

  1. formulas/index.html  — every topic and formula prerendered into the page,
     between the `<!--build:...-->` markers, so the sheet reads, searches (via
     the browser's own find) and prints with JavaScript switched off.
  2. the <head>           — meta description, Open Graph tags and JSON-LD,
     all counted from the data, never typed by hand.
  3. data/formulas-data.js — the same records as a small JS bundle, for the
     quiz and revision modes that need the numbers.

    python3 tools/verify.py && python3 tools/build_formulas.py

Run verify first: the build refuses to write a page whose examples do not
re-compute (pass --force to override, which you should not need).
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "formulas.json")
PAGE = os.path.join(ROOT, "formulas", "index.html")
BUNDLE = os.path.join(ROOT, "data", "formulas-data.js")
CSS_BUNDLE = os.path.join(ROOT, "assets", "css", "formulas.page.css")

# The page's stylesheets, in cascade order. They stay separate sources (the
# practice page shares most of them); the build concatenates them into one
# file so the sheet costs one render-blocking request instead of eight.
CSS_ORDER = [
    "fonts.css", "tokens.css", "base.css", "prelims.css", "csat.css",
    "site.css", "formulas.css", "refresh.css",
]

SITE = "https://chinmayapatro456.github.io/math"

# Which practice-bank chapters each formula topic draws on. Used for the
# "Practice this topic" deep link and for the priority tag, which is a
# statement about this site's own bank, not about UPSC papers.
PRACTICE = {
    "number-system": [1, 2, 3],
    "percentage": [4],
    "ratio": [7, 8],
    "average": [9, 12],
    "profit-loss": [5],
    "interest": [6],
    "speed": [11],
    "work": [10],
    "algebra": [13],
    "combinatorics": [23],
    "progression": [22],
    "geometry": [14],
    "mensuration": [15, 16],
    "trigonometry": [17, 18],
    "coordinate-geometry": [19],
    "data": [20],
    "clocks": [24, 25],
}

DIFF_LABEL = {1: "Easy", 2: "Medium", 3: "Hard"}


def esc(text: str) -> str:
    return html.escape(str(text or ""), quote=True)


ALLOWED_TAGS = ("sup", "sub", "b", "i", "em", "strong")


def rich(text: str) -> str:
    """Escape a field, then let a few inline tags back in.

    The example questions and steps carry <sup>/<sub> for exponents, so they
    cannot go through esc() alone; everything else is escaped, which keeps the
    page safe even though the data is ours."""
    out = esc(text)
    for tag in ALLOWED_TAGS:
        out = out.replace(f"&lt;{tag}&gt;", f"<{tag}>").replace(f"&lt;/{tag}&gt;", f"</{tag}>")
    return out


def priority(count: int) -> str:
    if count >= 3300:
        return "High"
    if count >= 700:
        return "Medium"
    return "Low"


def bank_counts() -> dict:
    """Chapter sizes from the practice bank's manifest, for the priority tag."""
    path = os.path.join(ROOT, "data", "manifest.json")
    try:
        with open(path, encoding="utf-8") as fh:
            man = json.load(fh)
    except (OSError, ValueError):
        return {}
    return {c["num"]: c["count"] for c in man.get("chapters", [])}


def topic_weight(topic_id: str, counts: dict) -> int:
    return sum(counts.get(ch, 0) for ch in PRACTICE.get(topic_id, []))


def render_card(rec: dict, topic: dict) -> str:
    fid = rec["id"]
    diff = rec.get("diff", 2)
    rows = []
    for key, label, cls in (
        ("when", "When to use", "when"),
        ("trap", "Trap", "trap"),
        ("shortcut", "Shortcut", "short"),
    ):
        value = (rec.get(key) or "").strip()
        if value:
            rows.append(
                f'          <p class="fc-row fc-row--{cls}">'
                f'<span class="fc-row-tag">{label}</span>'
                f'<span class="fc-row-text">{rich(value)}</span></p>'
            )

    pre = rec.get("prereq") or ""
    pre_html = ""
    if pre:
        pre_html = (
            f'          <p class="fc-prereq">Builds on '
            f'<a href="#{esc(pre)}">{esc(rec.get("prereq_title") or pre)}</a></p>\n'
        )

    ex = rec.get("example") or {}
    steps = "".join(f"<li>{rich(s)}</li>" for s in ex.get("steps", []))
    tags = " ".join(rec.get("tags") or [])

    return f"""        <article class="fc" id="{esc(fid)}" data-id="{esc(fid)}" data-topic="{esc(topic['id'])}"
                 data-diff="{diff}" data-tags="{esc(tags)}">
          <header class="fc-head">
            <h3 class="fc-title">{esc(rec['title'])}</h3>
            <span class="fc-diff" title="Difficulty: {DIFF_LABEL.get(diff, 'Medium')}">
              <span class="visually-hidden">Difficulty {diff} of 3</span>
              <span aria-hidden="true">{'●' * diff}{'○' * (3 - diff)}</span>
            </span>
          </header>
          <p class="fc-formula" data-formula-text>{rec['formula']}</p>
          <div class="fc-rows">
{chr(10).join(rows)}
{pre_html}          </div>
          <details class="fc-ex">
            <summary class="fc-ex-summary">
              <span class="fc-ex-label">Worked example</span>
              <span class="fc-ex-q">{rich(ex.get('q', ''))}</span>
            </summary>
            <div class="fc-ex-body">
              <ol class="fc-steps">{steps}</ol>
              <p class="fc-answer"><span class="fc-answer-tag">Answer</span> {rich(ex.get('answer', ''))}</p>
            </div>
          </details>
          <footer class="fc-foot" data-foot></footer>
        </article>"""


def render_topic(topic: dict, counts: dict) -> str:
    tid = topic["id"]
    weight = topic_weight(tid, counts)
    prio = priority(weight)
    cards = "\n".join(render_card(rec, topic) for rec in topic["formulas"])
    chapters = ",".join(str(c) for c in PRACTICE.get(tid, []))
    return f"""      <section class="topic" id="{esc(tid)}" data-topic-section data-prio="{prio}"
               data-topic-title="{esc(topic['title'])}">
        <header class="topic-head">
          <p class="topic-eyebrow">{esc(topic.get('eyebrow', ''))}</p>
          <div class="topic-title-row">
            <h2 class="topic-title">{esc(topic['title'])}</h2>
            <span class="topic-prio topic-prio--{prio.lower()}" data-prio-badge>{prio} priority</span>
          </div>
          <p class="topic-blurb">{esc(topic.get('blurb', ''))}</p>
          <div class="topic-tools">
            <span class="topic-ring" data-topic-ring aria-hidden="true">
              <svg viewBox="0 0 36 36" focusable="false"><circle class="ring-track" cx="18" cy="18" r="15.5"/><circle class="ring-fill" cx="18" cy="18" r="15.5" data-ring-fill/></svg>
              <span class="topic-ring-num" data-topic-ring-num>0%</span>
            </span>
            <span class="topic-ring-label" data-topic-ring-label>{len(topic['formulas'])} formulas · 0 confident</span>
            <a class="topic-practice" href="../index.html?chapter={chapters}&amp;from=formulas">
              Practice this topic
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </a>
            <button type="button" class="btn btn-secondary btn-sm topic-quiz" data-topic-quiz hidden>
              Quick quiz
            </button>
          </div>
        </header>
        <div class="topic-cards">
{cards}
        </div>
      </section>"""


def build_sheet(data: dict) -> str:
    counts = bank_counts()
    return "\n".join(render_topic(t, counts) for t in data["topics"])


def build_rail(data: dict) -> str:
    counts = bank_counts()
    items = []
    for topic in data["topics"]:
        prio = priority(topic_weight(topic["id"], counts))
        items.append(
            f'          <li><a class="rail-link" href="#{esc(topic["id"])}">'
            f'<span class="rail-name">{esc(topic["title"])}</span>'
            f'<span class="rail-count">{len(topic["formulas"])}</span>'
            f'<span class="rail-prio rail-prio--{prio.lower()}" aria-hidden="true"></span>'
            f'<span class="visually-hidden">, {prio} priority</span></a></li>'
        )
    return "\n".join(items)


def build_chips(data: dict) -> str:
    counts = bank_counts()
    items = []
    for topic in data["topics"]:
        prio = priority(topic_weight(topic["id"], counts))
        items.append(
            f'          <li><button type="button" class="chip" data-chip="{esc(topic["id"])}" '
            f'data-prio="{prio}">{esc(topic["title"])}</button></li>'
        )
    return "\n".join(items)


def build_bundle(data: dict) -> str:
    """Only what the rendered DOM cannot supply: the arithmetic checks the
    quick quiz randomises. Everything else is read from the page itself."""
    checks = {}
    for topic in data["topics"]:
        for rec in topic["formulas"]:
            if rec.get("check"):
                checks[rec["id"]] = rec["check"]
    payload = {"updated": data.get("updated"), "checks": checks}
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    return (
        "/* Generated by tools/build_formulas.py from data/formulas.json.\n"
        "   Do not edit by hand: edit formulas.json and rebuild.\n"
        "   Holds the arithmetic checks the quick quiz needs; the sheet itself\n"
        "   is already in formulas/index.html. */\n"
        "window.MATH_CHECKS = " + body + ";\n"
    )


def replace_region(page: str, name: str, body: str) -> str:
    start = f"<!--build:{name}-->"
    end = f"<!--/build:{name}-->"
    pattern = re.compile(re.escape(start) + r".*?" + re.escape(end), re.S)
    if not pattern.search(page):
        raise SystemExit(f"build: marker {start} not found in formulas/index.html")
    return pattern.sub(lambda _: f"{start}\n{body}\n{end}", page, count=1)


def head_tags(data: dict, topics: int, formulas: int, examples: int) -> str:
    desc = (
        f"CSAT maths formulas — {formulas} quantitative-aptitude formulas in {topics} topics, "
        f"each with when to use it, the trap it hides, a mental shortcut and a worked example "
        f"checked against the arithmetic. Searchable, printable, one page."
    )
    ld = {
        "@context": "https://schema.org",
        "@type": "LearningResource",
        "name": "Maths formulas — CSAT",
        "description": desc,
        "url": f"{SITE}/formulas/",
        "inLanguage": "en-IN",
        "isAccessibleForFree": True,
        "learningResourceType": ["Reference", "Formula sheet"],
        "educationalLevel": "Class X level, UPSC CSAT Paper II",
        "audience": {"@type": "EducationalAudience", "educationalRole": "student"},
        "about": [t["title"] for t in data["topics"]],
        "numberOfItems": formulas,
        "license": "https://creativecommons.org/licenses/by-nc/4.0/",
    }
    return (
        f'  <meta name="description" content="{esc(desc)}">\n'
        f'  <meta property="og:description" content="{esc(desc)}">\n'
        f'  <meta property="og:image" content="{SITE}/assets/img/og-formulas.png">\n'
        f'  <meta property="og:image:alt" content="CSAT maths formula sheet: {formulas} formulas in {topics} topics">\n'
        f'  <meta name="twitter:card" content="summary_large_image">\n'
        f'  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n'
        + print_pages(data)
    )


def print_pages(data: dict) -> str:
    """One named @page per topic, so every printed topic carries its own name
    in the running header (Chromium supports named pages and @page margin
    boxes; it does not support string-set)."""
    rules = ["  <style media=\"print\">"]
    for topic in data["topics"]:
        slug = "t-" + topic["id"]
        rules.append(f'    .topic[data-topic-section="{topic["id"]}"] {{ page: {slug}; }}')
        rules.append(
            f'    @page {slug} {{ @top-right {{ content: "{topic["title"]}"; }} }}'
        )
    rules.append("  </style>")
    return "\n".join(rules)


def write_css_bundle():
    parts = [
        "/* Generated by tools/build_formulas.py from assets/css/*.css — edit the",
        "   sources, not this file, then rebuild. One request instead of eight. */",
    ]
    for name in CSS_ORDER:
        path = os.path.join(ROOT, "assets", "css", name)
        with open(path, encoding="utf-8") as fh:
            parts.append(f"\n/* ---- {name} ---- */\n" + fh.read())
    with open(CSS_BUNDLE, "w", encoding="utf-8") as fh:
        fh.write("\n".join(parts))
    return os.path.getsize(CSS_BUNDLE)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--force", action="store_true", help="build even if verify fails")
    args = ap.parse_args(argv)

    if not args.force:
        code = subprocess.call([sys.executable, os.path.join(ROOT, "tools", "verify.py"), "--quiet"],
                               cwd=ROOT)
        if code != 0:
            raise SystemExit("build: verify.py failed — fix the data first (or --force)")

    with open(DATA, encoding="utf-8") as fh:
        data = json.load(fh)

    titles = {}
    for topic in data["topics"]:
        for rec in topic["formulas"]:
            titles[rec["id"]] = rec["title"]
    for topic in data["topics"]:
        for rec in topic["formulas"]:
            if rec.get("prereq"):
                rec["prereq_title"] = titles.get(rec["prereq"], rec["prereq"])

    formulas = sum(len(t["formulas"]) for t in data["topics"])
    topics = len(data["topics"])
    examples = sum(1 for t in data["topics"] for r in t["formulas"] if r.get("example"))

    with open(PAGE, encoding="utf-8") as fh:
        page = fh.read()

    page = replace_region(page, "head", head_tags(data, topics, formulas, examples))
    page = replace_region(page, "sheet", build_sheet(data))
    page = replace_region(page, "rail", build_rail(data))
    page = replace_region(page, "chips", build_chips(data))
    page = re.sub(r'(<span data-count-formulas>)\d+(</span>)', rf'\g<1>{formulas}\g<2>', page)
    page = re.sub(r'(<span data-count-topics>)\d+(</span>)', rf'\g<1>{topics}\g<2>', page)
    page = re.sub(r'(<span data-count-examples>)\d+(</span>)', rf'\g<1>{examples}\g<2>', page)

    with open(PAGE, "w", encoding="utf-8") as fh:
        fh.write(page)
    with open(BUNDLE, "w", encoding="utf-8") as fh:
        fh.write(build_bundle(data))
    write_css_bundle()

    print(f"build: {topics} topics, {formulas} formulas, {examples} examples")
    print(f"build: wrote formulas/index.html ({os.path.getsize(PAGE) // 1024} KB), "
          f"data/formulas-data.js ({os.path.getsize(BUNDLE) // 1024} KB) and "
          f"assets/css/formulas.page.css ({os.path.getsize(CSS_BUNDLE) // 1024} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
