#!/usr/bin/env python3
"""Build one merged, solution-free practice bank.

Reads the two banks already in the repo:

  data/manifest.json + data/q/*.json     the 50,445-question practice bank (20 chapters)
  data/model-math-index.js + ch*.js      the 27,083-question model bank (16 chapters)

and writes a single bank in which the model chapters are folded into the
practice chapters that cover the same topic:

  data/manifest.json    chapters, counts, chunk names and the answer keys
  data/q/c<ch>-<k>.json 250 questions per chunk
  data/mocks/*.json     12 pre-sampled 80-question papers

Worked solutions are dropped on the way through: a record keeps the stem, the
four options and the key, and nothing else. Nothing here rewrites question
prose.

    python3 tools/build_merged_bank.py
"""
import glob
import json
import os
import random
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
CHUNK = 250
MOCKS = 12
MOCK_SIZE = 80

# Model chapter number -> practice chapter number. Two model chapters span two
# practice chapters each; those are split by keyword below.
MODEL_MAP = {
    1: 4,    # Percentage                -> Percentage
    2: 5,    # Profit, Loss & Discount   -> Profit, Loss & Discount
    3: 6,    # Simple & Compound Interest-> Simple & Compound Interest
    4: 7,    # Ratio, Proportion & Part. -> Ratio and Proportion
    5: 9,    # Average & Ages            -> Average
    6: 12,   # Mixture & Alligation      -> Mixture & Alligation
    7: 10,   # Time, Work & Pipes        -> Time, Work & Pipes-Cisterns
    8: 11,   # Time, Speed & Distance    -> Time, Speed & Distance, Trains & Boats
    9: 1,    # Number System             -> Number System
    10: 3,   # Simplification & Surds    -> Simplification, Decimals & Surds
    11: 13,  # Algebra                   -> Algebra & Polynomials
    12: 14,  # Geometry                  -> Geometry (Triangles & Circles)
    13: None,  # Trigonometry & Heights-Distances -> split 17 / 18
    14: None,  # Mensuration                      -> split 15 / 16
    15: 20,  # Data Interpretation       -> Statistics & Data Interpretation
    16: 20,  # Statistics & Probability  -> Statistics & Data Interpretation
}

SOLID = re.compile(r'\b(cube|cuboid|cylinder|cone|sphere|hemisphere|prism|pyramid|'
                   r'volume|surface area|curved surface|total surface|capacity|'
                   r'litres?|m³|cm³|diagonal of (a|the) (cub|box|room))\b', re.I)
HEIGHT = re.compile(r'angle of (elevation|depression)', re.I)

RENAME = {3: 'Simplification, Decimals & Surds'}


def norm(text):
    return re.sub(r'\s+', ' ', str(text or '')).strip().lower()


def strip_solution(rec):
    rec.pop('s', None)
    rec.pop('solution', None)
    return rec


def read_practice():
    """The existing practice bank, in chapter order."""
    man = json.load(open(os.path.join(DATA, 'manifest.json')))
    out = {}
    for c in man['chapters']:
        rows = []
        for chunk in c['chunks']:
            rows.extend(json.load(open(os.path.join(DATA, chunk))))
        out[c['num']] = rows
    return man, out


def read_model():
    """The model bank, per model chapter."""
    out = {}
    for path in sorted(glob.glob(os.path.join(DATA, 'model-math', 'ch*.js'))):
        src = open(path, encoding='utf-8').read()
        body = src[src.index('=') + 1:].strip().rstrip(';')
        doc = json.loads(body)
        out[doc['n']] = doc
    return out


def model_target(num, stem):
    """Practice chapter a model question belongs to."""
    if num == 13:
        return 18 if HEIGHT.search(stem) else 17
    if num == 14:
        return 16 if SOLID.search(stem) else 15
    return MODEL_MAP[num]


def convert(q, ch):
    """Model record -> practice record, solutions dropped."""
    stem = (q.get('stem') or '').strip()
    for url in q.get('images') or []:
        if url and url not in stem:
            stem += '\n\n![figure](' + url + ')'
    level = (q.get('level') or 'medium').strip().lower()
    if level not in ('easy', 'medium', 'hard'):
        level = 'medium'
    src = q.get('exam') or ''
    if q.get('when'):
        src = (src + ' · ' + q['when']) if src else q['when']
    rec = {
        'n': q.get('n'),
        'd': level,
        'src': src,
        'q': stem,
        'o': [str(x) for x in q['options']],
        'a': 'abcd'.index(q['answer']),
    }
    return rec


def main():
    man, practice = read_practice()
    model = read_model()

    chapters = {c['num']: dict(c) for c in man['chapters']}
    merged = {num: [] for num in chapters}
    dropped_empty = 0
    converted = 0

    for num in sorted(practice):
        for rec in practice[num]:
            merged[num].append(strip_solution(dict(rec)))

    for mnum in sorted(model):
        for q in model[mnum]['questions']:
            opts = q.get('options') or []
            if len(opts) != 4 or any(not str(o).strip() for o in opts):
                dropped_empty += 1
                continue
            if q.get('answer') not in ('a', 'b', 'c', 'd'):
                dropped_empty += 1
                continue
            ch = model_target(mnum, q.get('stem') or '')
            merged[ch].append(convert(q, ch))
            converted += 1

    # Drop exact repeats inside a chapter: same stem and same set of options.
    seen = set()
    dupes = 0
    for num in sorted(merged):
        kept = []
        for rec in merged[num]:
            key = norm(rec['q']) + '||' + '|'.join(sorted(norm(o) for o in rec['o']))
            if key in seen:
                dupes += 1
                continue
            seen.add(key)
            kept.append(rec)
        merged[num] = kept

    if RENAME:
        for num, name in RENAME.items():
            chapters[num]['name'] = name

    # Write the chunks.
    qdir = os.path.join(DATA, 'q')
    if os.path.isdir(qdir):
        shutil.rmtree(qdir)
    os.makedirs(qdir)

    out_chapters = []
    total = 0
    for num in sorted(merged):
        rows = merged[num]
        if not rows:
            continue
        chunks = []
        keys = []
        for pos, rec in enumerate(rows):
            rec['ch'] = num
            rec['pos'] = pos
            rec['id'] = 'c%d-%d' % (num, pos + 1)
            keys.append('abcd'[rec['a']])
        for k in range(0, len(rows), CHUNK):
            name = 'q/c%d-%d.json' % (num, k // CHUNK + 1)
            with open(os.path.join(DATA, name), 'w', encoding='utf-8') as fh:
                json.dump(rows[k:k + CHUNK], fh, ensure_ascii=False, separators=(',', ':'))
            chunks.append(name)
        c = chapters[num]
        out_chapters.append({
            'num': num,
            'id': 'c%d' % num,
            'name': c['name'],
            'cat': c['cat'],
            'count': len(rows),
            'chunks': chunks,
            'ans': ''.join(keys),
        })
        total += len(rows)

    manifest = {'total': total, 'chunkSize': CHUNK, 'chapters': out_chapters}
    with open(os.path.join(DATA, 'manifest.json'), 'w', encoding='utf-8') as fh:
        json.dump(manifest, fh, ensure_ascii=False, separators=(',', ':'))

    # Twelve pre-sampled papers, proportional to chapter size.
    rng = random.Random(20260418)
    sizes = [(c['num'], c['count']) for c in out_chapters]
    quota = {num: int(MOCK_SIZE * count / total) for num, count in sizes}
    left = MOCK_SIZE - sum(quota.values())
    for num, _ in sorted(sizes, key=lambda s: -(MOCK_SIZE * s[1] / total - int(MOCK_SIZE * s[1] / total))):
        if left <= 0:
            break
        quota[num] += 1
        left -= 1

    mdir = os.path.join(DATA, 'mocks')
    os.makedirs(mdir, exist_ok=True)
    for old in glob.glob(os.path.join(mdir, 'mock-*.json')):
        os.remove(old)

    for paper in range(1, MOCKS + 1):
        picks = []
        for num, count in sizes:
            rows = merged[num]
            for pos in rng.sample(range(count), min(quota[num], count)):
                picks.append(rows[pos])
        rng.shuffle(picks)
        with open(os.path.join(mdir, 'mock-%d.json' % paper), 'w', encoding='utf-8') as fh:
            json.dump({'paper': paper, 'count': len(picks), 'questions': picks},
                      fh, ensure_ascii=False, separators=(',', ':'))
    with open(os.path.join(mdir, 'index.json'), 'w', encoding='utf-8') as fh:
        json.dump({'count': MOCKS,
                   'files': ['mocks/mock-%d.json' % i for i in range(1, MOCKS + 1)]},
                  fh, separators=(',', ':'))

    print('practice read   : %d' % sum(len(v) for v in practice.values()))
    print('model converted : %d (dropped %d malformed)' % (converted, dropped_empty))
    print('exact repeats   : %d dropped' % dupes)
    print('merged total    : %d in %d chapters, %d chunks'
          % (total, len(out_chapters), sum(len(c['chunks']) for c in out_chapters)))
    for c in out_chapters:
        print('  %2d %-42s %6d' % (c['num'], c['name'], c['count']))


if __name__ == '__main__':
    main()
