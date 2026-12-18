#!/usr/bin/env python3
"""Re-audit the whole practice bank for duplicate questions.

Three levels, because the sources repeat each other in three ways:

  exact     the same stem and the same options, character for character
  near      the same stem and the same options once case, punctuation and
            spacing are ignored, and option order does not matter
  stem      the same stem with a different set of options

Exact and near duplicates are removed, keeping the first occurrence in chapter
order. Stem-only repeats are reported and left in place, because two books can
print the same question with different distractors and a different key.

    python3 tools/audit_duplicates.py                      # report only
    python3 tools/audit_duplicates.py --apply              # rewrite the bank
    python3 tools/audit_duplicates.py --apply --exact-only # exact duplicates only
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

UNICODE = {
    '\u2013': '-', '\u2014': '-', '\u2212': '-', '\u00d7': 'x', '\u00f7': '/',
    '\u20b9': 'rs', '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"',
    '\u2026': '...', '\u00a0': ' ',
    # A power is part of the question, so it must survive the cleanup:
    # (√2 - √3)² and √2 - √3 are different questions.
    '\u00b2': ' pow2 ', '\u00b3': ' pow3 ', '\u2070': ' pow0 ', '\u00b9': ' pow1 ',
    '\u2074': ' pow4 ', '\u2075': ' pow5 ', '\u2076': ' pow6 ', '\u2077': ' pow7 ',
    '\u2078': ' pow8 ', '\u2079': ' pow9 ', '\u207f': ' pown ',
    '\u221a': ' sqrt ', '\u221b': ' cbrt ', '\u03c0': ' pi ',
    '\u00b0': ' deg ', '\u00bd': ' 1/2 ', '\u00bc': ' 1/4 ', '\u00be': ' 3/4 ',
    '\u2153': ' 1/3 ', '\u2154': ' 2/3 ',
    '\u2264': ' le ', '\u2265': ' ge ', '\u2260': ' ne ', '\u2248': ' approx ',
}


def base(text):
    return re.sub(r'\s+', ' ', str(text or '')).strip().lower()


def loose(text):
    """Case, punctuation and spacing thrown away; digits and words kept."""
    s = str(text or '')
    for a, b in UNICODE.items():
        s = s.replace(a, b)
    s = s.lower()
    s = re.sub(r'[^a-z0-9]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def keys_of(rec):
    exact = base(rec['q']) + '||' + '|'.join(sorted(base(o) for o in rec['o']))
    near = loose(rec['q']) + '||' + '|'.join(sorted(loose(o) for o in rec['o']))
    return exact, near, loose(rec['q'])


def main():
    apply = '--apply' in sys.argv
    exact_only = '--exact-only' in sys.argv

    manifest = json.load(open(os.path.join(DATA, 'manifest.json')))
    chapters = {c['num']: dict(c) for c in manifest['chapters']}
    merged = {}
    for c in manifest['chapters']:
        rows = []
        for chunk in c['chunks']:
            rows.extend(json.load(open(os.path.join(DATA, chunk))))
        merged[c['num']] = rows
    before = sum(len(v) for v in merged.values())

    seen_exact = {}
    seen_near = {}
    by_stem = {}
    exact_hits = near_hits = 0
    invalid = 0
    removed = 0
    samples = {'exact': [], 'near': []}

    for num in sorted(merged):
        kept = []
        for rec in merged[num]:
            if not (3 <= len(rec['o']) <= 5) or not (0 <= rec['a'] < len(rec['o'])):
                invalid += 1
                removed += 1
                continue
            exact, near, stem = keys_of(rec)
            if exact in seen_exact:
                exact_hits += 1
                removed += 1
                if len(samples['exact']) < 3:
                    samples['exact'].append((seen_exact[exact], rec))
                continue
            if not exact_only and near in seen_near:
                near_hits += 1
                removed += 1
                if len(samples['near']) < 3:
                    samples['near'].append((seen_near[near], rec))
                continue
            seen_exact[exact] = rec
            seen_near[near] = rec
            by_stem.setdefault(stem, []).append(rec)
            kept.append(rec)
        merged[num] = kept

    stem_only = {k: v for k, v in by_stem.items() if len(v) > 1}

    print('questions        : %d' % before)
    print('unusable records : %d' % invalid)
    print('exact duplicates : %d' % exact_hits)
    print('near duplicates  : %d' % near_hits if not exact_only else 'near duplicates  : kept (exact-only run)')
    print('removed          : %d' % removed)
    print('bank after       : %d' % (before - removed))
    print('same stem, other options (kept, reported): %d groups, %d questions'
          % (len(stem_only), sum(len(v) for v in stem_only.values())))

    for kind in ('exact', 'near'):
        for a, b in samples[kind]:
            print('\n%s duplicate — kept %s:%s, dropped %s:%s'
                  % (kind, a.get('ch'), a.get('pos'), b.get('ch'), b.get('pos')))
            print('  kept   :', a['q'][:110].replace('\n', ' '))
            print('  dropped:', b['q'][:110].replace('\n', ' '))

    if not apply:
        print('\n(report only — run with --apply to rewrite the bank)')
        return

    write(merged, chapters)
    print('\nbank rewritten.')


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

    rng = random.Random(20260202)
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
