# CSAT Maths — Practice

A fast, distraction-free website for practising the mathematics and data-interpretation
half of the UPSC CSAT (Paper II). Two pages, one design:

- **Practice (`/`)** — **74,079 questions in 25 chapters**, with the answer key and no
  worked solutions, taken as chapter drills, mixed sets, or a timed 80-question mock.
- **Formulas (`/formulas/`)** — 155 quantitative-aptitude formulas in 17 topics, each with
  a worked example, with a topic rail, search, copy buttons and a printable sheet.

Built as a static site — plain HTML, CSS and JavaScript, no build step, no framework, no
dependencies — so it runs from GitHub Pages and keeps working on a slow connection.

Live at: `https://<username>.github.io/math/`

---

## What it does

- **Chapter practice** — pick one of the 25 chapters and a length, and the questions come
  in random order from the whole chapter, not the first 20 of it.
- **Mixed practice** — questions drawn across every chapter, weighted by chapter size, so a
  set looks like the paper rather than like a chapter test.
- **Timed mock** — 80 questions in 120 minutes, sampled across all chapters in the bank's
  own proportions. The clock submits for you at zero.
- **The key, not the working** — a question is the stem, three to five options and the
  correct option. Instant feedback marks the key; the review lists every question you got
  wrong with the right option highlighted. There is no worked solution anywhere in the data.
- **Negative marking** (optional) — +2.5 correct, −0.83 wrong, 0 skipped, the CSAT pattern.
  Off, a wrong answer costs nothing.
- **Question palette, flagging, bookmarks** — jump anywhere, mark what to come back to.
- **Review after every session** — score ring, accuracy, time per question, chapter-wise
  bars, and every wrong question with its options and the key.
- **Wrong-answer queue** — wrong answers are remembered; a correct retry removes them.
- **Saved locally** — attempts, chapter accuracy and the wrong queue live in this browser's
  local storage. No account, no server, nothing sent anywhere.
- **Dark and light themes**, keyboard shortcuts on desktop (`A`–`E` answer, `N` next,
  `P` previous, `F` flag), and a phone layout with 44 px tap targets.

## The question bank

Four sources, merged into one chapter-wise set, with exact repeats dropped. Questions that
differ only in formatting — `5/34` against `(5)/(34)`, a bold label, a stray space — are all
kept: the audit removes only a question that repeats an earlier one word for word.

| Source | Questions |
| :--- | ---: |
| Rocket Math practice set | 50,445 |
| Rocket SSC mathematics bank | 27,083 |
| Topic-wise quantitative-aptitude collection (R.S. Aggarwal, RRB NTPC, CAT, SSC, Wiley) | 10,790 |
| Campus-interview volumes I & II (Dinesh Khattar) | 3,985 |
| **Unique after the exact-duplicate audit** | **74,079** |

| # | Chapter | Category | Questions |
| ---: | :--- | :--- | ---: |
| 1 | Number System | Arithmetic | 5,628 |
| 2 | LCM and HCF | Arithmetic | 660 |
| 3 | Simplification, Decimals & Surds | Arithmetic | 6,614 |
| 4 | Percentage | Arithmetic | 3,360 |
| 5 | Profit, Loss & Discount | Arithmetic | 7,174 |
| 6 | Simple & Compound Interest | Arithmetic | 4,037 |
| 7 | Ratio and Proportion | Arithmetic | 4,080 |
| 8 | Partnership & Ages | Arithmetic | 2,489 |
| 9 | Average | Arithmetic | 2,694 |
| 10 | Time, Work & Pipes-Cisterns | Arithmetic | 4,461 |
| 11 | Time, Speed & Distance, Trains & Boats | Arithmetic | 4,438 |
| 12 | Mixture & Alligation | Arithmetic | 831 |
| 13 | Algebra & Polynomials | Advance | 4,451 |
| 14 | Geometry (Triangles & Circles) | Advance | 4,282 |
| 15 | Mensuration 2D (Area & Perimeter) | Advance | 4,811 |
| 16 | Mensuration 3D (Surface Area & Volume) | Advance | 2,517 |
| 17 | Trigonometry & Identities | Advance | 3,488 |
| 18 | Heights and Distances | Advance | 343 |
| 19 | Coordinate Geometry | Advance | 228 |
| 20 | Statistics & Data Interpretation | Advance | 5,719 |
| 21 | Logarithms & Functions | Advance | 333 |
| 22 | Progressions & Series | Advance | 492 |
| 23 | Permutation, Combination & Probability | Advance | 746 |
| 24 | Clocks & Calendars | Arithmetic | 132 |
| 25 | Miscellaneous | Advance | 71 |
| | **Total** | | **74,079** |

Every question carries its options and the key, and nothing else. Difficulty is `easy`,
`medium` or `hard`; the third source arrived without a difficulty, so its questions are all
`medium`.

**Figures.** About 4,241 questions contain a diagram, and those images are hot-linked from
the source CDN rather than stored here. If those URLs ever expire or block hot-linking, the
fix is to download them into `assets/img/` and rewrite the image paths in the chunks — the
renderer takes any `![alt](url)` and shows it on a white plate.

## How the data loads

74,079 questions is a lot to hand a phone that wanted twenty, so the bank is split and
fetched on demand:

```
data/
├── manifest.json        # chapters, counts, chunk names, answer keys
├── q/
│   ├── c1-1.json        # 250 questions, chapter 1, positions 1–250
│   ├── c1-2.json
│   └── ...              # 307 chunks in all
└── mocks/
    ├── index.json
    └── mock-1.json      # a pre-sampled 80-question paper
```

The page reads `manifest.json` once, then fetches only the chunk holding the question you
are on. The manifest also carries the answer key of every question as a compact digit
string, so a session is graded without downloading the questions you skipped. Chunks are
cached in memory for the rest of the visit.

### Question record

```json
{
  "id": "c5-42",
  "ch": 5,
  "pos": 41,
  "n": 3847,
  "d": "medium",
  "q": "A shopkeeper marks an item 40% above cost and offers two successive discounts...",
  "o": ["...", "...", "...", "..."],
  "a": 1
}
```

`a` is the zero-based index of the correct option, so `0`–`4` for three to five options.
`pos` is the question's position inside its chapter (0-based, contiguous) and is what the
site shows as the question number; `n` is the source file's own running number, kept for
traceability. `q` is Markdown: bold, italics, lists, tables and images all render.

A question carries no provenance of its own: no exam name, paper, shift, book or
difficulty label from the source, and no solution. Exam tags that the sources left inside
the question text — "(Bank P.O., 2009)", "[CDS, 2016]" — were stripped too, by
`tools/strip_sources.py`. Sources are credited once, below.

About 80 questions arrived from the first source with fragments of LaTeX still in them — a
`\ ` where a line break belonged, an `endarray` left behind, an `emptyset`. The build script
repairs those on the way in; ordinary prose is never rewritten.

## Rebuilding the bank

Two scripts, each run once, in order:

```bash
# 1. the model bank folded into the practice chapters, solutions dropped
python3 tools/build_merged_bank.py

# 2. the topic-wise Markdown collection added, mapped topic by topic
python3 tools/add_topicwise_bank.py path/to/Quantitative_Aptitude_Questions_Topicwise.md

# 2b. the campus-interview volumes, chapter by chapter
python3 tools/add_volume_bank.py path/to/quantitative_aptitude_vol_i_and_ii.md

# 3. every source reference removed from the questions themselves
python3 tools/strip_sources.py

# 4. the duplicate audit over the whole bank (report first, then apply)
#    --exact-only keeps questions that differ only in formatting
python3 tools/audit_duplicates.py --exact-only
python3 tools/audit_duplicates.py --apply --exact-only
```

Between them they rewrite `data/manifest.json`, every chunk and the twelve mock papers.
Duplicates are dropped on the way in: a question whose stem and options repeat an earlier
one is skipped, and the first occurrence is kept.

The formula sheet has its own build step, which merges `tools/formula_additions.py` into
`data/math-data.js`:

```bash
python3 tools/build_formulas.py
```

## Running locally

```bash
git clone https://github.com/<username>/math.git
cd math
python3 -m http.server 8000
```

Open `http://localhost:8000`. Opening `index.html` straight from disk will not work: the
browser blocks `fetch()` of the JSON files over `file://`.

## Hosting

Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`. The site is live in
about a minute, and every push updates it. The repository must be public for free Pages
hosting.

## Layout

```
index.html                 the practice app: lobby, quiz and results views
formulas/index.html        the formula sheet: topic rail, search, cards
model-questions/index.html a redirect to the practice page (the old second bank)
assets/css/                tokens, base, quiz components, site-specific styles
assets/css/formulas.css    the sheet's own shapes (rail, cards, search bar)
assets/css/refresh.css     the visual layer: hero, chapter cards, quiz, dark theme
assets/fonts/              self-hosted Newsreader and Inter (SIL OFL 1.1)
assets/js/app.js           the practice engine
assets/js/formulas.js      renders, filters, copies and scrollspies the sheet
assets/js/md.js            the Markdown renderer for stems and options
assets/js/theme.js         light/dark switch
assets/js/nav.js           mobile drawer and shared UI
assets/js/motion.js        scroll reveal, counters, emblem draw-in
data/                      the practice bank, as above
data/math-data.js          window.MATH_DATA — 17 topics, 155 formulas, one example each
tools/build_merged_bank.py the first merge: model bank into the practice chapters
tools/add_topicwise_bank.py the second merge: a Markdown collection, topic by topic
tools/add_volume_bank.py   the third merge: the campus-interview volumes I & II
tools/strip_sources.py     removes exam names, papers and type labels from the questions
tools/audit_duplicates.py  re-audits the whole bank for exact and near duplicates
tools/build_formulas.py    regenerates data/math-data.js from formula_additions.py
```

## Credits

Practice bank: Rocket Math practice set (50,445), Rocket SSC mathematics question bank
(27,083), a topic-wise quantitative-aptitude collection (10,790) and the campus-interview
volumes I & II (3,985) — merged, de-duplicated and reduced to stems, options and keys. Formula sheet: standard school-level results,
written out for the CSAT. Typefaces: Newsreader and Inter, SIL Open Font License 1.1.

Personal study project, **not affiliated with UPSC**. Progress is stored in your browser
only.
