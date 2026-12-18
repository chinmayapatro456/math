#!/usr/bin/env python3
"""Add the campus-interview volumes (Vol. I & II) to the practice bank.

The file is shaped like:

    ## Chapter 5: Percentage

    **1.** A student scored ... [Based on CAT, 2003]
       **(a)** 20  **(b)** 25  **(c)** 30  **(d)** 35

    ### Answer Key — Chapter 5: Percentage
    | **1.** (b) | **2.** (c) | ...

Two quirks of the PDF extraction are handled here:

  * the option markers are sometimes bold, sometimes plain, so both are read;
  * where a question number was lost, two questions arrive in one block — the
    block is split wherever the option letters restart at (a), and the two
    halves take consecutive question numbers, which is what the key table
    numbers them by.

Questions with no key, fewer than three options or a key letter that is not
among the options are skipped and counted.

    python3 tools/add_volume_bank.py path/to/file.md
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

# Volume -> chapter -> practice chapter
CHAPTER_MAP = {
    ('I', 1): 1,     # Numbers
    ('I', 2): 2,     # H.C.F. and L.C.M. of Number
    ('I', 3): 3,     # Square Root and Cube Root
    ('I', 4): 3,     # Simplification
    ('I', 5): 4,     # Percentage
    ('I', 6): 9,     # Average
    ('I', 7): 7,     # Ratio and Proportion
    ('I', 8): 8,     # Partnership
    ('I', 9): 5,     # Profit and Loss
    ('I', 10): 10,   # Time, Work and Wages
    ('I', 11): 10,   # Pipes and Cisterns
    ('I', 12): 11,   # Time and Distance
    ('I', 13): 11,   # Boats and Streams
    ('I', 14): 11,   # Races and Games of Skill
    ('I', 15): 12,   # Alligation or Mixture
    ('I', 16): 8,    # Problems on Ages
    ('I', 17): 6,    # Simple Interest
    ('I', 18): 6,    # Compound Interest
    ('I', 19): 21,   # Logarithms
    ('II', 1): 5,    # Stocks, Shares and Debentures
    ('II', 2): 5,    # Discount: True and Banker's
    ('II', 3): 1,    # Binary Number System
    ('II', 4): 22,   # Series
    ('II', 5): 24,   # Clocks and Calendar
    ('II', 6): 13,   # Polynomials
    ('II', 7): 13,   # H.C.F. and L.C.M. of Polynomials
    ('II', 8): 13,   # Linear Equations
    ('II', 9): 13,   # Quadratic Equations
    ('II', 10): 22,  # Progressions
    ('II', 11): 23,  # Set Theory
    ('II', 12): 23,  # Permutations and Combinations
    ('II', 13): 23,  # Probability
    ('II', 14): 15,  # Mensuration I: Area and Perimeter
    ('II', 15): 16,  # Mensuration II: Volume and Surface Area
    ('II', 16): 17,  # Trigonometric Ratios
    ('II', 17): 18,  # Heights and Distances
    ('II', 18): 14,  # Plane Geometry
    ('II', 19): 19,  # Co-ordinate Geometry
}

BOLD_MARK = re.compile(r'\*\*\(([a-e])\)\*\*')
PLAIN_MARK = re.compile(r'\(([a-e])\)')
TAG = re.compile(r'\s*\[[^\[\]]{0,80}?(?:19|20)\d{2}[^\[\]]{0,30}\]')
QUESTION = re.compile(r'^\*\*(\d+)\.\*\*\s*(.*)$')
KEY_ROW = re.compile(r'\*\*(\d+)\.\*\*\s*\(([a-e])\)')
CHAPTER = re.compile(r'^## Chapter (\d+): (.+)$')
VOLUME = re.compile(r'^# Volume (I{1,2})\s*$')
ANSWER_KEY = re.compile(r'^### Answer Key')


def norm(text):
    return re.sub(r'\s+', ' ', str(text or '')).strip().lower()


def tidy(text):
    """Strip exam tags and squeeze the whitespace the PDF left behind."""
    text = TAG.sub(' ', text)
    text = re.sub(r'[ \t]{2,}', ' ', text)
    return text.strip(' .,')


def read(path):
    """Blocks of question text plus the key table, both keyed by volume/chapter."""
    blocks = []
    keys = {}
    volume = chapter = None
    mode = 'q'
    cur = None

    def flush():
        if cur is not None:
            blocks.append(cur)

    for raw in open(path, encoding='utf-8'):
        line = raw.rstrip('\n')
        m = VOLUME.match(line)
        if m:
            volume = m.group(1)
            continue
        m = CHAPTER.match(line)
        if m:
            flush()
            cur = None
            chapter = int(m.group(1))
            mode = 'q'
            continue
        if ANSWER_KEY.match(line):
            flush()
            cur = None
            mode = 'key'
            continue
        if mode == 'key':
            for num, letter in KEY_ROW.findall(line):
                keys[(volume, chapter, int(num))] = letter
            continue
        m = QUESTION.match(line)
        if m:
            flush()
            cur = {'vol': volume, 'ch': chapter, 'n': int(m.group(1)), 'text': m.group(2)}
            continue
        if cur is not None and line.strip():
            cur['text'] += '\n' + line.strip()
    flush()
    return blocks, keys


def split_block(block):
    """One block -> one or more (question number, stem, options).

    Options are read from the bold markers when they exist, from the plain ones
    otherwise; a restart at (a) means the next question's text has run in.
    """
    text = block['text']
    marks = list(BOLD_MARK.finditer(text))
    if len(marks) < 3:
        marks = list(PLAIN_MARK.finditer(text))
    if len(marks) < 3:
        return []

    # Group the markers: a group begins wherever the letter restarts at (a).
    groups = []
    for m in marks:
        if m.group(1) == 'a' or not groups:
            groups.append([m])
        else:
            groups[-1].append(m)
    groups = [g for g in groups if len(g) >= 3]

    out = []
    for gi, group in enumerate(groups):
        first = group[0]
        if gi == 0:
            stem = text[:first.start()]
        else:
            stem = text[groups[gi - 1][-1].end():first.start()]
        options = []
        for oi, m in enumerate(group):
            end = group[oi + 1].start() if oi + 1 < len(group) else len(text)
            options.append(tidy(text[m.end():end]))
        out.append({'n': block['n'] + gi, 'stem': tidy(stem), 'options': options})
    return out


def main():
    if len(sys.argv) < 2:
        raise SystemExit('usage: add_volume_bank.py <markdown file>')

    manifest = json.load(open(os.path.join(DATA, 'manifest.json')))
    chapters = {c['num']: dict(c) for c in manifest['chapters']}
    merged = {}
    for c in manifest['chapters']:
        rows = []
        for chunk in c['chunks']:
            rows.extend(json.load(open(os.path.join(DATA, chunk))))
        merged[c['num']] = rows
    before = sum(len(v) for v in merged.values())

    blocks, keys = read(sys.argv[1])
    added = 0
    skipped = {}

    def skip(why):
        skipped[why] = skipped.get(why, 0) + 1

    for block in blocks:
        target = CHAPTER_MAP.get((block['vol'], block['ch']))
        if target is None:
            skip('unmapped chapter')
            continue
        parts = split_block(block)
        if not parts:
            skip('no options found')
            continue
        for part in parts:
            letter = keys.get((block['vol'], block['ch'], part['n']))
            if letter is None:
                skip('no answer key')
                continue
            letters = 'abcde'[:len(part['options'])]
            if letter not in letters:
                skip('key letter missing from options')
                continue
            if not part['stem'] or len(part['stem']) < 6:
                skip('empty stem')
                continue
            if any(not o.strip() for o in part['options']):
                skip('empty option')
                continue
            if len(part['options']) > 5:
                skip('more than five options')
                continue
            merged[target].append({
                'n': part['n'],
                'd': 'medium',
                'q': part['stem'],
                'o': part['options'],
                'a': letters.index(letter),
            })
            added += 1

    # Exact repeats only; the full near-duplicate audit runs separately.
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

    write(merged, chapters)

    total = sum(len(v) for v in merged.values())
    print('blocks read     : %d' % len(blocks))
    print('questions added : %d' % added)
    print('skipped         : %s' % (skipped or 'none'))
    print('exact repeats   : %d' % dupes)
    print('bank before     : %d' % before)
    print('bank after      : %d' % total)


def write(merged, chapters):
    qdir = os.path.join(DATA, 'q')
    if os.path.isdir(qdir):
        shutil.rmtree(qdir)
    os.makedirs(qdir)

    out = []
    total = 0
    for num in sorted(merged):
        rows = merged[num]
        if not rows:
            continue
        chunks, keys = [], []
        for pos, rec in enumerate(rows):
            rec['ch'] = num
            rec['pos'] = pos
            rec['id'] = 'c%d-%d' % (num, pos + 1)
            keys.append('abcde'[rec['a']])
        for k in range(0, len(rows), CHUNK):
            name = 'q/c%d-%d.json' % (num, k // CHUNK + 1)
            with open(os.path.join(DATA, name), 'w', encoding='utf-8') as fh:
                json.dump(rows[k:k + CHUNK], fh, ensure_ascii=False, separators=(',', ':'))
            chunks.append(name)
        c = chapters[num]
        out.append({'num': num, 'id': 'c%d' % num, 'name': c['name'], 'cat': c['cat'],
                    'count': len(rows), 'chunks': chunks, 'ans': ''.join(keys)})
        total += len(rows)

    json.dump({'total': total, 'chunkSize': CHUNK, 'chapters': out},
              open(os.path.join(DATA, 'manifest.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))

    rng = random.Random(20260101)
    sizes = [(c['num'], c['count']) for c in out]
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
        json.dump({'paper': paper, 'count': len(picks), 'questions': picks},
                  open(os.path.join(mdir, 'mock-%d.json' % paper), 'w', encoding='utf-8'),
                  ensure_ascii=False, separators=(',', ':'))
    json.dump({'count': MOCKS, 'files': ['mocks/mock-%d.json' % i for i in range(1, MOCKS + 1)]},
              open(os.path.join(mdir, 'index.json'), 'w', encoding='utf-8'), separators=(',', ':'))


if __name__ == '__main__':
    main()
