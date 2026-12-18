#!/usr/bin/env python3
"""Add a topic-wise Markdown question bank to the merged practice bank.

Reads a file shaped like Quantitative_Aptitude_Questions_Topicwise.md:

    ## Percentage (939 Questions)

    **Q1.** A shopkeeper marks ... (SSC, 2019) *[R.S. Aggarwal]*
    - (a) 20
    - (b) 25
    - (c) 30
    - (d) 35
    - **Answer:** (b) 25

and folds every question into the chapter that covers the topic, then rewrites
the chunks, the manifest and the twelve mock papers. Solutions are not carried:
the record keeps the stem, the options and the key, as the rest of the bank
does.

    python3 tools/add_topicwise_bank.py path/to/file.md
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

# Uploaded topic -> practice chapter. Chapters 21-25 are created here because
# the uploaded bank covers topics the practice bank had no chapter for.
TOPIC_MAP = {
    'Number System': 1,
    'LCM & HCF': 2,
    'Decimal Fractions': 3,
    'Simplification': 3,
    'Square Roots & Cube Roots': 3,
    'Surds & Indices': 3,
    'Logarithms': 21,
    'Percentage': 4,
    'Profit, Loss & Discount': 5,
    'Stocks, Shares & True/Banker\'s Discount': 5,
    'Simple & Compound Interest': 6,
    'Ratio, Proportion & Variation': 7,
    'Partnership': 8,
    'Problems on Ages': 8,
    'Average': 9,
    'Mixture & Alligation': 12,
    'Time & Work': 10,
    'Pipes & Cisterns': 10,
    'Time, Speed & Distance': 11,
    'Problems on Trains': 11,
    'Boats & Streams': 11,
    'Races & Games': 11,
    'Algebra & Equations': 13,
    'Sequence, Series & Progressions': 22,
    'Functions & Graphs': 21,
    'Geometry': 14,
    'Mensuration (2D & 3D)': None,      # split 15 / 16 below
    'Coordinate Geometry': 19,
    'Trigonometry & Heights and Distances': None,   # split 17 / 18 below
    'Permutation & Combination': 23,
    'Probability': 23,
    'Set Theory': 23,
    'Statistics': 20,
    'Clocks & Calendars': 24,
    'Miscellaneous': 25,
}

NEW_CHAPTERS = {
    21: ('Logarithms & Functions', 'Advance'),
    22: ('Progressions & Series', 'Advance'),
    23: ('Permutation, Combination & Probability', 'Advance'),
    24: ('Clocks & Calendars', 'Arithmetic'),
    25: ('Miscellaneous', 'Advance'),
}

SOLID = re.compile(r'\b(cube|cuboid|cylinder|cone|sphere|hemisphere|prism|pyramid|'
                   r'volume|surface area|curved surface|total surface|capacity|'
                   r'litres?|m³|cm³)\b', re.I)
HEIGHT = re.compile(r'angle of (elevation|depression)', re.I)

BOOK = re.compile(r'\s*\*\[(.+?)\]\*\s*$')
QSTART = re.compile(r'^\*\*Q(\d+)\.\*\*\s*(.*)$')
OPTION = re.compile(r'^-\s*\(([a-e])\)\s*(.*)$')
ANSWER = re.compile(r'^- \*\*Answer:\*\*\s*\(([a-e])\)\s*(.*)$')
TOPIC = re.compile(r'^## (.+?) \(([\d,]+) Questions\)\s*$')


def norm(text):
    return re.sub(r'\s+', ' ', str(text or '')).strip().lower()


def parse_markdown(path):
    """One record per question, still carrying its source topic."""
    rows = []
    topic = None
    cur = None

    def flush():
        if cur and cur['options']:
            rows.append(cur)

    for raw in open(path, encoding='utf-8'):
        line = raw.rstrip('\n')
        m = TOPIC.match(line)
        if m:
            flush()
            cur = None
            topic = m.group(1)
            continue
        m = QSTART.match(line)
        if m:
            flush()
            cur = {'topic': topic, 'stem': m.group(2).strip(), 'options': [],
                   'answer': None, 'answerText': '', 'n': int(m.group(1))}
            continue
        if cur is None:
            continue
        m = OPTION.match(line)
        if m:
            cur['options'].append((m.group(1), m.group(2).strip()))
            continue
        m = ANSWER.match(line)
        if m:
            cur['answer'] = m.group(1)
            cur['answerText'] = m.group(2).strip()
            continue
        if line.strip():
            # A wrapped stem line: keep it with the question.
            cur['stem'] = (cur['stem'] + ' ' + line.strip()).strip()
    flush()
    return rows


def chapter_for(topic, stem):
    target = TOPIC_MAP.get(topic)
    if topic == 'Mensuration (2D & 3D)':
        return 16 if SOLID.search(stem) else 15
    if topic == 'Trigonometry & Heights and Distances':
        return 18 if HEIGHT.search(stem) else 17
    return target


def convert(row, ch):
    """Markdown record -> practice record (no solution field)."""
    stem = row['stem']
    src = ''
    m = BOOK.search(stem)
    if m:
        src = m.group(1).strip()
        stem = BOOK.sub('', stem).strip()

    letters = [letter for letter, _ in row['options']]
    if row['answer'] not in letters:
        return None, 'answer letter missing from options'
    if len(row['options']) < 3 or len(row['options']) > 5:
        return None, 'options out of range'
    texts = [text for _, text in row['options']]
    if any(not t.strip() for t in texts):
        return None, 'empty option'

    return {
        'n': row['n'],
        'd': 'medium',
        'src': src,
        'q': stem,
        'o': texts,
        'a': letters.index(row['answer']),
    }, None


def main():
    if len(sys.argv) < 2:
        raise SystemExit('usage: add_topicwise_bank.py <markdown file>')
    source = sys.argv[1]

    manifest = json.load(open(os.path.join(DATA, 'manifest.json')))
    chapters = {c['num']: dict(c) for c in manifest['chapters']}
    merged = {}
    for c in manifest['chapters']:
        rows = []
        for chunk in c['chunks']:
            rows.extend(json.load(open(os.path.join(DATA, chunk))))
        merged[c['num']] = rows
    before = sum(len(v) for v in merged.values())

    for num, (name, cat) in NEW_CHAPTERS.items():
        chapters[num] = {'num': num, 'id': 'c%d' % num, 'name': name, 'cat': cat}
        merged[num] = []

    parsed = parse_markdown(source)
    added = 0
    skipped = {}
    for row in parsed:
        ch = chapter_for(row['topic'], row['stem'])
        if ch is None or ch not in chapters:
            skipped['unmapped topic'] = skipped.get('unmapped topic', 0) + 1
            continue
        rec, why = convert(row, ch)
        if rec is None:
            skipped[why] = skipped.get(why, 0) + 1
            continue
        merged[ch].append(rec)
        added += 1

    # Dedupe across the whole bank: same stem and same set of options.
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

    # Write everything back.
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
            keys.append('abcde'[rec['a']])
        for k in range(0, len(rows), CHUNK):
            name = 'q/c%d-%d.json' % (num, k // CHUNK + 1)
            with open(os.path.join(DATA, name), 'w', encoding='utf-8') as fh:
                json.dump(rows[k:k + CHUNK], fh, ensure_ascii=False, separators=(',', ':'))
            chunks.append(name)
        c = chapters[num]
        out_chapters.append({
            'num': num, 'id': 'c%d' % num, 'name': c['name'], 'cat': c['cat'],
            'count': len(rows), 'chunks': chunks, 'ans': ''.join(keys),
        })
        total += len(rows)

    json.dump({'total': total, 'chunkSize': CHUNK, 'chapters': out_chapters},
              open(os.path.join(DATA, 'manifest.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))

    # Fresh mock papers, sampled in the bank's own proportions.
    rng = random.Random(20261218)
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
        json.dump({'paper': paper, 'count': len(picks), 'questions': picks},
                  open(os.path.join(mdir, 'mock-%d.json' % paper), 'w', encoding='utf-8'),
                  ensure_ascii=False, separators=(',', ':'))
    json.dump({'count': MOCKS, 'files': ['mocks/mock-%d.json' % i for i in range(1, MOCKS + 1)]},
              open(os.path.join(mdir, 'index.json'), 'w', encoding='utf-8'), separators=(',', ':'))

    print('parsed in file  : %d' % len(parsed))
    print('converted       : %d' % added)
    print('skipped         : %s' % (skipped or 'none'))
    print('exact repeats   : %d dropped' % dupes)
    print('bank before     : %d' % before)
    print('bank after      : %d in %d chapters' % (total, len(out_chapters)))
    for c in out_chapters:
        print('  %2d %-44s %6d' % (c['num'], c['name'], c['count']))


if __name__ == '__main__':
    main()
