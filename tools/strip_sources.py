#!/usr/bin/env python3
"""Strip source references from every question in the practice bank.

Removes the `src` (exam and paper) and `ty` (source's own type label) fields,
and deletes exam tags left inside the stems themselves — "(Bank P.O., 2009)",
"[CDS, 2016]", "(SSC CGL 2017)". Chart periods such as "(2011-2014)" and
ordinary parentheticals are left alone.

Rewrites every chunk and the twelve mock papers.

    python3 tools/strip_sources.py
"""
import glob
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')

EXAMS = (
    'SSC|CGL|CHSL|CPO|MTS|GD|RRB|RRC|NTPC|ALP|JE|IBPS|SBI|RBI|Bank\\s*P\\.?O\\.?|'
    'Bank|CAT|MAT|XAT|CMAT|CLAT|CDS|NDA|AFCAT|UPSC|CSAT|LIC|AAO|AAI|FCI|DMRC|'
    'UPPSC|BPSC|MPPSC|RPSC|CGPSC|Railway|Railways|Group\\s*D|Constable|'
    'Sub-?Inspector|SI|Stenographer|Patwari|Clerk|PO|SSC\\s*CGL'
)

# (NAME, YEAR) in either bracket style, where NAME is an exam or a paper.
NAMED = re.compile(r'[\(\[]\s*[A-Z][A-Za-z.&\s]{1,28},\s*(?:19|20)\d{2}\s*[\)\]]')
# A citation always ends with ", YEAR" — that is the shape to trust, whatever
# the exam is called: "[DMRC- Customer Relationship Assistant (CRA) Exam, 2016]".
CITATION = re.compile(r'[\(\[]\s*[^()\[\]]{1,90}?,\s*(?:19|20)\d{2}\s*[\)\]]')
# A known exam token followed by a year, with or without a comma.
KNOWN = re.compile(r'[\(\[]\s*(?:' + EXAMS + r')[^()\[\]]{0,45}?(?:19|20)\d{2}[^()\[\]]{0,20}[\)\]]',
                   re.I)


def clean(stem):
    text = str(stem or '')
    for pattern in (NAMED, CITATION, KNOWN):
        text = pattern.sub(' ', text)
    text = re.sub(r'[ \t]{2,}', ' ', text)
    text = re.sub(r'[ \t]+\n', '\n', text)
    return text.strip()


def main():
    manifest = json.load(open(os.path.join(DATA, 'manifest.json')))
    stripped = 0
    fields = 0
    for c in manifest['chapters']:
        for chunk in c['chunks']:
            path = os.path.join(DATA, chunk)
            rows = json.load(open(path))
            for rec in rows:
                if 'src' in rec:
                    rec.pop('src')
                    fields += 1
                if 'ty' in rec:
                    rec.pop('ty')
                    fields += 1
                before = rec['q']
                rec['q'] = clean(before)
                if rec['q'] != before:
                    stripped += 1
            with open(path, 'w', encoding='utf-8') as fh:
                json.dump(rows, fh, ensure_ascii=False, separators=(',', ':'))

    # The mock papers carry whole question records, so rebuild them from the
    # chapters they already point at.
    cache = {}

    def at(ch, pos):
        if ch not in cache:
            cache[ch] = {}
            c = next(x for x in manifest['chapters'] if x['num'] == ch)
            base = 0
            for chunk in c['chunks']:
                for i, rec in enumerate(json.load(open(os.path.join(DATA, chunk)))):
                    cache[ch][base + i] = rec
                base += 250
        return cache[ch][pos]

    for path in sorted(glob.glob(os.path.join(DATA, 'mocks', 'mock-*.json'))):
        paper = json.load(open(path))
        paper['questions'] = [at(q['ch'], q['pos']) for q in paper['questions']]
        with open(path, 'w', encoding='utf-8') as fh:
            json.dump(paper, fh, ensure_ascii=False, separators=(',', ':'))

    print('fields removed  : %d' % fields)
    print('stems cleaned   : %d' % stripped)


if __name__ == '__main__':
    main()
