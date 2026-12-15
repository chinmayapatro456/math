# CSAT Math — Practice

A fast, distraction-free website for practising the mathematics and data-interpretation
portion of the UPSC CSAT (Paper II). Built to hold a bank of ~50,000 questions and to be
comfortable to use on a phone during a commute and on a laptop during a full mock.

Live at: `https://<username>.github.io/math/` (GitHub Pages, once enabled)

---

## What it does

- **Practice by topic** — pick one area (say, Percentages) and drill it.
- **Mixed practice** — questions drawn from the whole bank, weighted by how often you get
  a topic wrong.
- **Timed mock** — 80 questions in 120 minutes, with a running clock and a question palette.
- **Review** — every wrong answer is kept, with its worked solution, for a second attempt.
- **Instant feedback** — the correct option and the solution appear the moment you answer,
  unless you are in mock mode.
- **Works offline** — it is a static site; questions are cached after the first visit, so a
  dropped connection does not end a session.
- **No account, no tracking** — progress, streaks and bookmarks live in your browser's
  local storage. Nothing is sent anywhere.

## Interface

The whole point of the site is that the question is the loudest thing on the screen.

- **One question at a time**, in a centred card on a calm, low-contrast background. Nothing
  else competes for attention.
- **Large, readable type** for the question stem; options as full-width rows with a lettered
  badge, so they are easy to tap with a thumb.
- **Colour used only for meaning** — green for correct, red for wrong, amber for skipped.
  Everything else stays neutral.
- **Dark and light themes**, following the system preference, with a manual toggle that is
  remembered.
- **Keyboard first** on desktop: `1`–`4` or `A`–`D` to answer, `Enter` to go next, `S` to skip,
  `B` to bookmark, `T` to toggle the timer, `?` for the shortcut sheet.
- **A slim progress bar** and a question palette for mocks, so you always know where you are.
- **A small results panel** after each set: accuracy, time per question, and the two topics
  that need work.
- **Maths rendered properly** — inline fractions, exponents and roots, not ASCII stand-ins.
- **Mobile first**: single column, no horizontal scroll, tap targets at least 44 px.
- Respects `prefers-reduced-motion`; no animation longer than 150 ms.

## Tech

Plain HTML, CSS and JavaScript — no framework, no build step, no dependencies to install.
That keeps the site fast on a cheap phone and means it can be edited by hand.

```
math/
├── index.html              # the app shell
├── assets/
│   ├── css/style.css       # all styling, themes as CSS custom properties
│   ├── js/app.js           # router, session state, progress storage
│   ├── js/quiz.js          # question selection, scoring, review queue
│   └── js/math.js          # math rendering helper
├── data/
│   ├── index.json          # manifest: topics, counts, file names
│   └── topics/             # question files, one per topic
│       ├── percentages.json
│       ├── time-and-work.json
│       └── ...
└── README.md
```

### Question data format

`data/index.json` lists what exists, so the app never has to guess:

```json
{
  "version": 1,
  "total": 50000,
  "topics": [
    { "id": "percentages", "name": "Percentages", "file": "topics/percentages.json", "count": 3120 }
  ]
}
```

Each topic file is an array of questions:

```json
[
  {
    "id": "pct-0001",
    "topic": "percentages",
    "difficulty": "easy",
    "question": "A number is increased by 20% and then decreased by 20%. The net change is:",
    "options": ["no change", "4% increase", "4% decrease", "2% decrease"],
    "answer": 2,
    "solution": "Let the number be 100. 100 → 120 → 96, a net decrease of 4%.",
    "tags": ["successive-change"],
    "source": "CSAT 2015"
  }
]
```

- `answer` is the zero-based index of the correct option.
- `difficulty` is `easy`, `medium` or `hard`.
- `source` and `tags` are optional but make topic filtering and revision sets much better.
- Questions with maths are written in LaTeX delimited by `$...$`, rendered at load time.

### Adding questions

Append to the relevant topic file, or add a new file and register it in `data/index.json`.
Ids must be unique across the bank. Nothing needs rebuilding.

### Running locally

```bash
git clone https://github.com/<username>/math.git
cd math
python3 -m http.server 8000
```

Then open `http://localhost:8000`. A plain `file://` open will not work, because the browser
blocks reading the JSON files that way.

### Hosting

Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`. The site is live in
about a minute. Every push updates it.

## Topic coverage

Number system · HCF and LCM · Percentages · Ratio and proportion · Averages · Profit and loss ·
Simple and compound interest · Time and work · Pipes and cisterns · Time, speed and distance ·
Trains and boats · Mixtures and alligation · Mensuration · Progressions · Permutations and
combinations · Probability · Sets and Venn diagrams · Clocks and calendars · Algebra ·
Number series · Data interpretation (tables, bar, line, pie, caselets)

## Status

- [x] Repository and question schema
- [ ] Question bank loaded (~50,000)
- [ ] Practice, mixed and mock modes
- [ ] Review queue and progress storage
- [ ] Theme toggle, keyboard shortcuts, mobile polish

## Note

Question content and solutions are the user's own collection. CSAT question papers are
published by UPSC; where a question is reproduced, its year is recorded in `source`.
