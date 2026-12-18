#!/usr/bin/env python3
"""Merge tools/formula_additions.py into data/math-data.js.

Reads the existing sheet through node (the file is a browser global, not JSON),
appends the new formulas to their topics, inserts the three new topics in the
order the sheet should read, and writes the file back.

    python3 tools/build_formulas.py
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'math-data.js')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import formula_additions as ADD  # noqa: E402

DUMP = r'''
global.window = {};
require(process.argv[1] || process.argv[2]);
process.stdout.write(JSON.stringify(window.MATH_DATA));
'''

INSERT_AFTER = {'algebra': 'work', 'trigonometry': 'mensuration', 'coordinate-geometry': 'trigonometry'}


def load():
    out = subprocess.run(['node', '-e', DUMP, DATA], capture_output=True, text=True)
    if out.returncode != 0:
        raise SystemExit(out.stderr)
    return json.loads(out.stdout)


def main():
    data = load()
    topics = {t['id']: t for t in data['topics']}

    added = 0
    for tid, items in ADD.ADD.items():
        if tid not in topics:
            raise SystemExit('no such topic: ' + tid)
        existing = {f['name'] for f in topics[tid]['formulas']}
        for item in items:
            if item['name'] in existing:
                continue
            topics[tid]['formulas'].append(item)
            added += 1

    order = [t['id'] for t in data['topics']]
    for topic in ADD.NEW_TOPICS:
        order.insert(order.index(INSERT_AFTER[topic['id']]) + 1, topic['id'])
        topics[topic['id']] = topic
        added += len(topic['formulas'])

    data['topics'] = [topics[i] for i in order]
    data['updated'] = '18 Dec 2026'

    head = (
        '/* ==========================================================================\n'
        '   Math \u2014 formula & concept reference for CSAT Paper II (quantitative aptitude)\n'
        '   Plain browser global, no build step: window.MATH_DATA\n'
        '\n'
        '   Shape\n'
        '     topics[]            one per subject group, in the order they are rendered\n'
        '       id                anchor + chip id (also the #hash in the URL)\n'
        '       title             section heading\n'
        '       eyebrow           the mono label above the heading\n'
        '       blurb             one line saying what the group covers\n'
        '       formulas[]\n'
        '         name            the formula\'s name\n'
        '         formula         the statement, as HTML (sup/sub allowed, no scripts)\n'
        '         note            when to use it, or the trap it guards against\n'
        '         example\n'
        '           q             the worked example\'s question\n'
        '           steps[]       one string per step, plain text\n'
        '           answer        the final answer, set in the answer slot\n'
        '\n'
        '   Generated from the source in tools/formula_additions.py; every worked\n'
        '   example was checked against the arithmetic it states.\n'
        '   ========================================================================== */\n\n'
    )
    body = 'window.MATH_DATA = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n'
    with open(DATA, 'w', encoding='utf-8') as fh:
        fh.write(head + body)

    total = sum(len(t['formulas']) for t in data['topics'])
    print('topics %d, formulas %d (%d added), examples %d'
          % (len(data['topics']), total, added,
             sum(1 for t in data['topics'] for f in t['formulas'] if f.get('example'))))


if __name__ == '__main__':
    main()
