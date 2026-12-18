#!/usr/bin/env python3
"""Rebuild the question bank from the source Markdown file.

    python3 tools/build_bank.py path/to/rocketmath_questions_and_answers.md

Writes:
    data/manifest.json      chapter index, counts, chunk names, answer keys
    data/q/c<N>-<k>.json    250-question chunks, fetched on demand by the site
    data/mocks/mock-<n>.json   twelve 80-question papers sampled across chapters

The site never loads the whole bank: it reads the manifest once (about 55 KB)
and then one chunk per 250 questions it walks through.
"""

import json
import os
import random
import re
import sys

CHUNK = 250
MOCKS = 12
MOCK_QUESTIONS = 80

CHAPTER_RE = re.compile(r'^## Chapter (\d+): (.+?) \((Arithmetic|Advance)\s*—\s*([\d,]+) Questions\)\s*$')
QUESTION_RE = re.compile(
    r'^### Q(\d+) \((.+?)#(\d+)\)\s*—\s*(.+?)\s*\|\s*(Easy|Medium|Hard)\s*\|\s*(.*)$')
OPTION_RE = re.compile(r'^- \(([A-D])\)\s?(.*)$')
ANSWER_RE = re.compile(r'^\*\*Answer:\*\*\s*\(([A-D])\)')


def parse(path):
    chapters = []
    questions = []
    chapter = None
    question = None

    def close():
        if question is not None:
            question['stem'] = cleanup(tidy(question.pop('_stem')))
            question['sol'] = cleanup(tidy(question.pop('_sol')))
            question['opts'] = [cleanup(o) for o in question['opts']]
            questions.append(question)

    with open(path, encoding='utf-8') as fh:
        for line in fh:
            line = line.rstrip('\n')

            m = CHAPTER_RE.match(line)
            if m:
                close()
                question = None
                chapter = {'num': int(m.group(1)), 'name': m.group(2).strip(),
                           'cat': m.group(3), 'declared': int(m.group(4).replace(',', ''))}
                chapters.append(chapter)
                continue

            if line.startswith('## '):
                close()
                question = None
                continue

            m = QUESTION_RE.match(line)
            if m:
                close()
                question = {'n': int(m.group(1)), 'ch': chapter['num'], 'src': m.group(4).strip(),
                            'd': m.group(5).lower(), 'ty': m.group(6).strip(),
                            '_stem': [], 'opts': [], 'ans': None, '_sol': [], 'phase': 'stem'}
                continue

            if question is None:
                continue

            s = line.rstrip()

            if question['phase'] == 'stem':
                mo = OPTION_RE.match(s)
                if mo:
                    question['phase'] = 'opts'
                    question['opts'].append(mo.group(2).strip())
                else:
                    question['_stem'].append(s)
                continue

            if question['phase'] == 'opts':
                mo = OPTION_RE.match(s)
                if mo and len(question['opts']) < 4:
                    question['opts'].append(mo.group(2).strip())
                    continue
                ma = ANSWER_RE.match(s)
                if ma:
                    question['ans'] = 'ABCD'.index(ma.group(1))
                    question['phase'] = 'after'
                continue

            if question['phase'] == 'after':
                if s.startswith('**Solution:**'):
                    question['phase'] = 'sol'
                continue

            if question['phase'] == 'sol':
                question['_sol'].append(s)

    close()
    return chapters, questions


def tidy(lines):
    text = '\n'.join(lines)
    return re.sub(r'\n{3,}', '\n\n', text).strip()


# The source was converted out of a PDF, and a few hundred questions kept
# fragments of the original LaTeX: a "\ " that should be a line break, a
# "\_\_\_" that should be blanks, an "endarray" left behind, an "emptyset" or
# an "overleftrightarrow" with its backslash eaten. These rewrites only match
# those fragments, so ordinary prose is never touched.
LATEX_FIXES = [
    (r'\s*\\\s*end\s*\{?\s*(?:array|aligned|arrayl|align)\s*\}?', '\n'),
    (r'\\begin\s*\{?\s*[a-zA-Z]*\s*\}?', ''),
    (r'\\\|', ', '),
    (r'\\_', '_'),
    (r'\\%', '%'),
    (r'\\\$', '$'),
    (r'\\[,;:!]', ' '),
    (r'\\\s', '\n'),
    (r'\\', ''),
]

# Tokens whose leading backslash was already lost by the converter.
BARE_TOKENS = [
    (r'\boverleftrightarrow', ''),
    (r'\boverrightarrow', '\u2192'),
    (r'\brightleftharpoons', '\u21cc'),
    (r'\bleftrightarrow', '\u2194'),
    (r'\bemptyset', '\u2205'),
    (r'\b(?:begin|end)(?:arrayl|array|aligned|align)', ''),
    # "2100endarray": the token glued to the end of the last line
    (r'(?<=[0-9)\]])\s*(?:endarray|endaligned|endarrayl|endalign)', ''),
    (r'\b(?:mathbf|mathrm|mathit|text|displaystyle)\s*', ''),
]

LATEX_TRIGGER = re.compile(
    r'\\|overleft|overrightarrow|leftrightarrow|emptyset|mathbf|mathrm'
    r'|beginarray|endarray|beginaligned|endaligned')


def cleanup(text):
    """Repair the handful of questions that still carry LaTeX debris."""
    if not LATEX_TRIGGER.search(text):
        return text

    for pattern, replacement in LATEX_FIXES:
        text = re.sub(pattern, replacement, text)
    for pattern, replacement in BARE_TOKENS:
        text = re.sub(pattern, replacement, text)

    # A stray "&" is the alignment marker of a matrix that is no longer one
    text = re.sub(r'(?m)^\s*&', '', text)
    # A lone leading pipe is a table rule the converter dropped, not a table
    text = '\n'.join(
        line.lstrip()[1:] if line.lstrip().startswith('|') and line.count('|') == 1 else line
        for line in text.split('\n'))
    return re.sub(r'\n{3,}', '\n\n', text).strip()


def write_json(path, obj):
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(obj, fh, ensure_ascii=False, separators=(',', ':'))


def norm(text):
    """Loose identity for a stem or an option: case, spacing and trailing
    punctuation are ignored, nothing else is."""
    text = (text or '').replace('\u200b', '').lower()
    text = re.sub(r'\s+', ' ', text).strip()
    return text.strip(' .,;:!?"\u201c\u201d\u2018\u2019\'`')


def dedupe(questions):
    """Drop questions that repeat an earlier one: same stem and same four
    options (in any order). The first occurrence in source order is kept, so
    positions stay stable for everything the site has already stored."""
    seen = set()
    kept = []
    for q in questions:
        key = (norm(q['stem']), tuple(sorted(norm(o) for o in q['opts'])))
        if key in seen:
            continue
        seen.add(key)
        kept.append(q)
    return kept


def main():
    if len(sys.argv) < 2:
        sys.exit('usage: python3 tools/build_bank.py <questions.md>')

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    chapters, questions = parse(sys.argv[1])
    parsed = len(questions)
    questions = dedupe(questions)
    print('duplicates dropped: %d' % (parsed - len(questions)))

    by_chapter = {}
    for q in questions:
        by_chapter.setdefault(q['ch'], []).append(q)

    os.makedirs(os.path.join(root, 'data', 'q'), exist_ok=True)
    os.makedirs(os.path.join(root, 'data', 'mocks'), exist_ok=True)

    manifest = {'total': len(questions), 'chunkSize': CHUNK, 'chapters': []}

    for c in chapters:
        qs = by_chapter.get(c['num'], [])
        chunks = []
        for k in range(0, len(qs), CHUNK):
            part = qs[k:k + CHUNK]
            name = 'c%d-%d.json' % (c['num'], k // CHUNK + 1)
            records = [{'id': 'c%d-%d' % (c['num'], k + i + 1), 'ch': c['num'], 'pos': k + i,
                        'n': x['n'], 'd': x['d'], 'src': x['src'], 'ty': x['ty'],
                        'q': x['stem'], 'o': x['opts'], 'a': x['ans'], 's': x['sol']}
                       for i, x in enumerate(part)]
            write_json(os.path.join(root, 'data', 'q', name), records)
            chunks.append('q/' + name)

        manifest['chapters'].append({
            'num': c['num'], 'id': 'c%d' % c['num'], 'name': c['name'], 'cat': c['cat'],
            'count': len(qs), 'declared': c['declared'], 'chunks': chunks,
            # One digit per question, in chapter order: lets the site grade a
            # session without downloading the questions it skipped.
            'ans': ''.join(str(x['ans']) for x in qs),
        })

    write_json(os.path.join(root, 'data', 'manifest.json'), manifest)

    position = {}
    for ch, qs in by_chapter.items():
        for i, x in enumerate(qs):
            position[(ch, x['n'])] = i

    total = len(questions)
    for p in range(1, MOCKS + 1):
        rnd = random.Random(2026 * 100 + p)
        raw = {c['num']: len(by_chapter[c['num']]) / total * MOCK_QUESTIONS for c in chapters}
        alloc = {k: int(v) for k, v in raw.items()}
        for k in sorted(raw, key=lambda k: raw[k] - int(raw[k]), reverse=True)[:MOCK_QUESTIONS - sum(alloc.values())]:
            alloc[k] += 1

        picks = []
        for c in chapters:
            n = alloc[c['num']]
            if n:
                picks += rnd.sample(by_chapter[c['num']], min(n, len(by_chapter[c['num']])))
        rnd.shuffle(picks)

        records = [{'id': 'c%d-%d' % (x['ch'], position[(x['ch'], x['n'])] + 1), 'ch': x['ch'],
                    'pos': position[(x['ch'], x['n'])],
                    'n': x['n'], 'd': x['d'], 'src': x['src'], 'ty': x['ty'], 'q': x['stem'],
                    'o': x['opts'], 'a': x['ans'], 's': x['sol']} for x in picks]
        write_json(os.path.join(root, 'data', 'mocks', 'mock-%d.json' % p),
                   {'paper': p, 'count': len(records), 'questions': records})

    write_json(os.path.join(root, 'data', 'mocks', 'index.json'),
               {'count': MOCKS, 'files': ['mocks/mock-%d.json' % p for p in range(1, MOCKS + 1)]})

    print('chapters: %d' % len(chapters))
    print('questions: %d' % total)
    print('chunks: %d' % sum(len(c['chunks']) for c in manifest['chapters']))
    print('mock papers: %d x %d questions' % (MOCKS, MOCK_QUESTIONS))


if __name__ == '__main__':
    main()
