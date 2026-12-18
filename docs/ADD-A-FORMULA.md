# How to add or change a formula

The sheet has one source of truth: **`data/formulas.json`**. The page is
generated from it. Never edit `formulas/index.html` between the
`<!--build:…-->` markers, `data/formulas-data.js` or
`assets/css/formulas.page.css` — the build overwrites all three.

## The loop

```bash
python3 tools/verify.py            # 1. prove the arithmetic
python3 tools/build_formulas.py    # 2. render the page (runs verify first)
```

`verify.py` exits 1 if any example's stated answer disagrees with its own
calculation, so the build refuses to run until the data is right. Both scripts
are plain Python 3, no dependencies.

Preview locally, because the page fetches nothing over `file://`:

```bash
python3 -m http.server 8000        # then open localhost:8000/formulas/
```

## A new formula

Add one object to the right topic's `formulas` array in
`data/formulas.json`:

```json
{
  "id": "percentage/percentage-of-a-percentage",
  "topic": "percentage",
  "title": "Percentage of a percentage",
  "formula": "a% of b% of N = (a × b / 100)% of N",
  "when": "Two percentages are stacked: 'x% of y% of a number'.",
  "trap": "Multiplying a% by b% directly gives a percentage of a percentage, not of N — divide by 100 once.",
  "shortcut": "Turn both into fractions first; the multiplication is then exact and cancels.",
  "prereq": "percentage/fraction-to-percent",
  "tags": ["percentage", "percent", "stacked", "of"],
  "diff": 2,
  "example": {
    "q": "What is 20% of 30% of 500?",
    "steps": [
      "20% of 30% = (20 × 30)/100 = 6%.",
      "6% of 500 = 30."
    ],
    "answer": "30"
  },
  "check": {
    "in": {"a": 20, "b": 30, "n": 500},
    "expr": "a*b*n/10000",
    "expect": 30,
    "unit": "count"
  }
}
```

Then run the loop. If `verify.py` prints a warning that the answer text does
not contain the verified number, the card and the check disagree — fix one of
them, do not silence the warning.

### The rules the fields follow

| Field | Rule |
|---|---|
| `id` | `topic/slug`. Never change an existing one: it is the deep link and the storage key. |
| `formula` | HTML is allowed (`<sup>`, `<sub>`, `<b>`). Write × for multiplication, ÷ for division, % for percent. |
| `when`, `trap`, `shortcut` | One line each, plain prose. Leave `shortcut` empty when there genuinely is none. |
| `tags` | Lowercase words a student would type, including synonyms ("ci", "interest on interest"). Search is built from these. |
| `diff` | 1 easy, 2 medium, 3 hard. Shown as dots on the card. |
| `prereq` | Another formula's `id`, or `""`. Renders as "Builds on …". |
| `example.steps` | The fast method first, the textbook method second. `<sup>`/`<sub>` allowed. |
| `check.in` | Every number the example uses, as JSON numbers. |
| `check.expr` | A Python expression over those names. Helpers: `sqrt gcd comb perm factorial log log10 sind cosd tand pi abs min max round`. No imports. |
| `check.expect` | **The number the card already prints.** Never compute it from `expr` — a check that agrees with itself proves nothing. |
| `check.round` | Decimals to round to, when the card prints a rounded answer. |
| `check.prints` | Only when the card states the answer in words or mixed units ("5 h 20 min") instead of the number. |

## Removing or retiring a formula

Delete the object. The build regenerates the page, the rail, the chips, the
counts, the meta description and the JSON-LD from whatever is left — there is
no second list to update.

## Changing the look

Edit `assets/css/formulas.css` (page components), `assets/css/print.css` (the
A4 sheet) or the shared `tokens.css` / `base.css`, then rebuild: the page loads
one concatenated `formulas.page.css` so it costs a single render-blocking
request. The bundle is generated; editing it directly does nothing.

## What the scripts are for

| Script | Job |
|---|---|
| `tools/verify.py` | Re-computes every example, checks ids/titles/prereqs/tags, lints notation. Exit 1 on any problem. |
| `tools/build_formulas.py` | Prerenders the sheet into `formulas/index.html`, writes `data/formulas-data.js` (the quiz's arithmetic checks) and the CSS bundle, and regenerates the meta description, Open Graph tags and JSON-LD. |
