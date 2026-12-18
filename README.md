# CSAT Maths — Practice

A fast, distraction-free website for practising the mathematics and data-interpretation
half of the UPSC CSAT (Paper II). Three pages, one design:

- **Practice (`/`)** — **50,445 worked questions with full solutions across 20 chapters**,
  taken as chapter drills, mixed sets, or a timed 80-question mock.
- **Formulas (`/formulas/`)** — 91 quantitative-aptitude formulas across 14 topics, each
  with a worked example, searchable and printable.
- **Model questions (`/model-questions/`)** — a second, separate bank: **27,083 mathematics
  questions from SSC and RRB papers** in 16 chapters, drilled chapter by chapter or across
  the chapters you tick, with the key folded away and the source's working on demand.

Built as a static site — plain HTML, CSS and JavaScript, no build step, no framework, no
dependencies — so it runs from GitHub Pages and keeps working on a slow connection.

Live at: `https://<username>.github.io/math/`

---

## What it does

- **Chapter practice** — pick one of the 20 chapters and a length, and the questions come
  in random order from the whole chapter, not the first 20 of it.
- **Mixed practice** — questions drawn across every chapter, weighted by chapter size, so a
  set looks like the paper rather than like a chapter test.
- **Timed mock** — 80 questions in 120 minutes, sampled across all chapters in the bank's
  own proportions. The clock submits for you at zero.
- **Instant feedback** (optional) — the key and the full worked solution appear as you
  answer, instead of at the end.
- **Negative marking** (optional) — +2.5 correct, −0.83 wrong, 0 skipped, the CSAT pattern.
  Off, a wrong answer costs nothing.
- **Question palette, flagging, bookmarks** — jump anywhere, mark what to come back to.
- **Review after every session** — score ring, accuracy, time per question, chapter-wise
  bars, and every wrong question with its solution in full.
- **Wrong-answer queue** — wrong answers are remembered; a correct retry removes them.
- **Saved locally** — attempts, chapter accuracy and the wrong queue live in this browser's
  local storage. No account, no server, nothing sent anywhere.
- **Dark and light themes**, keyboard shortcuts on desktop (`A`–`D` answer, `N` next,
  `P` previous, `F` flag), and a phone layout with 44 px tap targets.

## The question bank

| # | Chapter | Category | Questions |
| ---: | :--- | :--- | ---: |
| 1 | Number System | Arithmetic | 3,435 |
| 2 | LCM and HCF | Arithmetic | 813 |
| 3 | Simplification & Decimals | Arithmetic | 3,993 |
| 4 | Percentage | Arithmetic | 1,992 |
| 5 | Profit, Loss & Discount | Arithmetic | 5,580 |
| 6 | Simple & Compound Interest | Arithmetic | 3,113 |
| 7 | Ratio and Proportion | Arithmetic | 2,699 |
| 8 | Partnership & Ages | Arithmetic | 2,222 |
| 9 | Average | Arithmetic | 2,058 |
| 10 | Time, Work & Pipes-Cisterns | Arithmetic | 3,259 |
| 11 | Time, Speed & Distance, Trains & Boats | Arithmetic | 3,188 |
| 12 | Mixture & Alligation | Arithmetic | 472 |
| 13 | Algebra & Polynomials | Advance | 2,948 |
| 14 | Geometry (Triangles & Circles) | Advance | 2,936 |
| 15 | Mensuration 2D (Area & Perimeter) | Advance | 3,381 |
| 16 | Mensuration 3D (Surface Area & Volume) | Advance | 1,543 |
| 17 | Trigonometry & Identities | Advance | 2,358 |
| 18 | Heights and Distances | Advance | 252 |
| 19 | Coordinate Geometry | Advance | 132 |
| 20 | Statistics & Data Interpretation | Advance | 4,071 |
| | **Total** | | **50,445** |

Every question carries four options, a key, a difficulty, the exam it came from, and a
worked solution.

**Figures.** About 17,000 questions contain a diagram, and those images are hot-linked from
the source CDN rather than stored here. If those URLs ever expire or block hot-linking, the
fix is to download them into `assets/img/` and rewrite the image paths in the chunks — the
renderer takes any `![alt](url)` and shows it on a white plate.

## How the data loads

50,445 questions with solutions is about 54 MB, which no phone should download to answer
twenty questions. So the bank is split and fetched on demand:

```
data/
├── manifest.json        # 55 KB: chapters, counts, chunk names, answer keys
├── q/
│   ├── c1-1.json        # 250 questions, chapter 1, positions 1–250
│   ├── c1-2.json
│   └── ...              # 211 chunks in all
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
  "src": "RRB ALP & Tech (Technician) 2026 CBT-1 (06 Mar 2026, Shift 1)",
  "ty": "Type 7 · Successive Discount",
  "q": "A shopkeeper marks an item 40% above cost and offers two successive discounts...",
  "o": ["...", "...", "...", "..."],
  "a": 1,
  "s": "Let the cost price be 100..."
}
```

`a` is the zero-based index of the correct option. `pos` is the question's position inside
its chapter (0-based, contiguous) and is what the site shows as the question number; `n` is
the source file's own running number, kept for traceability. `q` and `s` are Markdown: bold,
italics, lists, tables and images all render.

About 80 questions arrived from the source with fragments of LaTeX still in them — a `\ `
where a line break belonged, an `endarray` left behind, an `emptyset`. The build script
repairs those on the way in; ordinary prose is never rewritten.

## Rebuilding the bank

The bank is generated from one Markdown file:

```bash
python3 tools/build_bank.py path/to/rocketmath_questions_and_answers.md
```

That rewrites `data/manifest.json`, all 211 chunks and the twelve mock papers, in about a
minute. Nothing else needs touching — the site reads whatever the manifest describes.

Duplicates are dropped on the way in: a question whose stem and four options repeat an
earlier one is skipped, and the first occurrence is kept, so positions stay put.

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
formulas/index.html        the formula sheet
model-questions/index.html the 27,083-question drill
assets/css/                tokens, base, quiz components, site-specific styles
assets/css/formulas.css    the sheet's own shapes (search bar, topic cards)
assets/css/model.css       the model-questions page (chapter chips, folded solution)
assets/fonts/              self-hosted Newsreader and Inter (SIL OFL 1.1)
assets/js/app.js           the practice engine
assets/js/formulas.js      renders and filters the formula sheet
assets/js/model.js         the model-questions engine (chapter loader, scoring)
assets/js/md.js            the Markdown renderer for stems and solutions
assets/js/theme.js         light/dark switch
assets/js/nav.js           mobile drawer and shared UI
assets/js/motion.js        scroll reveal, counters, emblem draw-in
data/                      the practice bank, as above
data/math-data.js          window.MATH_DATA — 14 topics, 91 formulas, one example each
data/model-math-index.js   window.MODEL_MATH_INDEX — the 16-chapter index and counts
data/model-math/ch*.js     window.MODEL_MATH_CH01 … CH16 — one chapter per file, on demand
tools/build_bank.py        regenerates the practice bank from the source Markdown
```

## The model-questions bank

Separate from the practice bank and loaded differently: `data/model-math-index.js` carries
the 16 chapter names and counts (no questions), and each `data/model-math/ch*.js` is one
chapter (171 KB to 3.5 MB) fetched only when a set needs it. A chapter drill loads one file;
a mixed set loads only the chapters ticked. Wrong answers and bookmarks are stored as
`"ch01-123"` refs, so retrying them fetches only the chapters they live in.

Questions carry `n`, `ref`, `exam`, `when`, `level`, `stem`, `options[4]`, `answer` (a–d),
`answerText`, `solution` and `images` (source URLs). About 2,360 of them were printed with a
diagram, and those figures are hotlinked from the source's CDN — the only third-party
requests on the site, made only by the questions that carry one.

## Credits

Practice bank: Rocket Math practice set (50,445 questions, 20 chapters), with worked
solutions. Model questions: Rocket SSC mathematics question bank (27,083 questions,
16 chapters). Formula sheet: standard school-level results, written out for the CSAT. Typefaces: Newsreader and Inter, SIL Open Font License 1.1.

Personal study project, **not affiliated with UPSC**. Progress is stored in your browser
only.
