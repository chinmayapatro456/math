# Audit — Formulas page (`/math/formulas/`)

Audited on 18 December 2026 against the published page
(https://chinmayapatro456.github.io/math/formulas/) and the repository at
commit `546db3c`. Measurements were taken with headless Chromium 131
(puppeteer-core) against a local copy of the same files, at 360 × 800,
768 × 1024 and 1440 × 900, with JavaScript on and off. Lighthouse 12 (mobile
presets) ran twice: once against the old page, once against this build.

Severity: **critical** = content or access lost, **major** = a stated feature
is broken or unreachable, **minor** = polish.

---

## 1. What actually rendered before this work

| | 360 px | 768 px | 1440 px |
|---|---|---|---|
| Horizontal overflow | none | none | none |
| Topics / formulas rendered | 17 / 155 | 17 / 155 | 17 / 155 |
| Page height | 77,912 px | 62,864 px | 40,446 px |
| `h1` count | 1 | 1 | 1 |
| DOM nodes | 3,174 | 3,174 | 3,174 |
| Controls under 44 px tall | 155 | 176 | 158 |
| JavaScript off | **empty sheet** | — | — |

Maths rendering: plain HTML text with `<sup>`/`<sub>` (176 of them) — no
KaTeX, no MathML, no images. Fractions are written as `1/2` or with Unicode
glyphs (`½`, `⅓`). It is legible at 360 px and never overflows, so the
"legible at 360 px without horizontal overflow" requirement was already met;
see §5 for why KaTeX was not adopted.

Colour contrast before: body text 10.4:1, muted 5.1:1, rail links 5.3:1 —
already above WCAG AA. The failures were structural, not chromatic.

---

## 2. Findings

| # | Severity | Finding | Evidence | Fix |
|---|---|---|---|---|
| 1 | **critical** | With JavaScript off the sheet was empty — no topics, no formulas, no rail, no chips. Search engines and print-to-PDF from a JS-less context saw a blank page. | `[data-sheet]` contained 0 characters; 0 rail items; 0 chips. | Every topic and formula is now prerendered into `formulas/index.html` by `tools/build_formulas.py`. With JS off: 17 topics, 158 formulas, 158 examples, rail and chips all present. |
| 2 | **critical** | Two worked examples stated the wrong answer. | `number-system/divisibility-tests`: claimed 2,64,528 is not divisible by 11; 8 − 2 + 5 − 4 + 6 − 2 = 11, and 2,64,528 = 11 × 24,048. `clocks/odd-days`: counted 300 years as 3 odd days while the formula on the same card says 1, so the printed total of 7 odd days did not follow from its own steps (the printed answer, Friday, is right). | Both examples rewritten; the divisibility check now asserts all four divisors. Recorded in each record's `mismatch_note`. |
| 3 | **major** | The claim "checked against the arithmetic" was not backed by any script in the repository. | `tools/` held bank-building scripts only. | `tools/verify.py` re-computes all 158 examples from `data/formulas.json` and exits non-zero on any mismatch; `tools/build_formulas.py` refuses to build if it fails. |
| 4 | **major** | Touch targets were 29–36 px tall (chips 29 px, secondary buttons 36 px). | 176 controls under 44 px at 768 px wide. | All 1,194 interactive controls measure ≥ 44 px at 360 px. Inline prose links are left as text (they are not controls). |
| 5 | **major** | No per-formula state, so nothing could be revised, filtered or resurfaced. The page was read-only. | No storage keys on the page. | New / Learning / Confident per formula in `localStorage` (`cp_formulas_v1`), per-topic progress rings, an overall percentage, a weak list and a printable cheat sheet. |
| 6 | **major** | Search was substring-only. "CI" matched "cyclicity" and "speed"; "compound interest" returned 79 of 155 cards. | Measured with the old `search()` on the live page. | Two-tier search: literal word matches first (short tokens match whole words), synonym expansion ("CI", "pipes", "upstream", "TSB" …), and a fuzzy near-miss pass that only runs when the literal pass finds nothing. "CI" → 6 cards, "pipes" → 3, "compound interest" → 4. |
| 7 | **major** | Nothing was deep-linkable at formula level, and the intro's link to the practice bank was a dead end for a topic. | `#topic/formula` scrolled but the practice page ignored any parameter. | `#topic/formula-id` deep links, a "Link" button per card, and "Practice this topic →" on every topic header, which opens `../index.html?chapter=4,7&from=formulas` — the practice page now preselects the chapter and says where the visit came from. |
| 8 | **major** | The page could not be printed sensibly: single column, 86 A4 pages, screen chrome in the flow. | `window.print()` → 86 pages. | Print stylesheet: A4, two columns, one topic per page, no rail/search/buttons, black on white, running header with the topic name, page numbers, URL footer. 36 pages formulas-only, 48 with examples. |
| 9 | **minor** | The "not UPSC material" disclaimer appeared twice (sheet footer and site footer). | `formulas/index.html` had it in `.math-foot` and `.footer-credit`. | One note in the footer plus one line under the sheet; the duplicate is gone. |
| 10 | **minor** | Light theme was the default and there was no way back from dark; the theme toggle flipped but the page shipped `theme-color` light only. | `<meta name="theme-color">` light, toggle present, dark was opt-in. | Dark is now the default (matching `theme-color #16130F`), light is one click away, and the preference is remembered. |
| 11 | **minor** | No keyboard help, and `T` / `Esc` / `/` were undocumented. | Rail hint only. | `?` opens a shortcut list; the rail hint names `/`, `Esc`, `T`, `R`. |
| 12 | **minor** | Metadata was typed by hand: description said 155, no JSON-LD, no Open Graph image. | `<head>` of the old page. | Description, `og:*` and JSON-LD `LearningResource` are generated from `formulas.json`; `assets/img/og-formulas.png` added. |
| 13 | **minor** | No "when to use", "trap" or "shortcut" line: each formula had one free-text `note`. | `data/math-data.js`. | Every formula now carries `when`, `trap`, `shortcut`, `tags`, `diff` and a `prereq` link. |

---

## 3. Content audit

**Duplicates:** none. 158 ids, 158 unique titles, no repeated formula text
(`tools/verify.py` checks ids, titles and prereq targets).

**Coverage against the CSAT syllabus** (basic numeracy to Class X, plus data
interpretation): ratio and proportion, averages and alligation,
time–speed–distance (relative speed, trains, boats and streams),
permutations and combinations, probability, number series, mensuration of
solids and data interpretation are all present. Three gaps were closed:

| Added | Topic | Why |
|---|---|---|
| Number series (find the missing term) | Progressions & series | A standard CSAT series question had no card. |
| Data sufficiency: is the data enough? | Data interpretation & statistics | The (a)/(b)/(c)/(d) sufficiency format had no card. |
| Work on alternate days | Time & work, pipes | "A and B work on alternate days" is a recurring phrasing with its own trap. |

**Notation:** one formula wrote multiplication as `x` (`n1x1 + n2x2`); it now
reads `n1 × x1`. `%` is always the percent sign, never `/100` in prose. The
Unicode minus (U+2212) is kept inside formulas — it is the correct glyph — and
`tools/verify.py` normalises it when comparing numbers.

**Conditional formulas presented as general:** three were tightened in the
enrichment rather than the formula text:

* `interest/ci-si-two-years` — CI − SI = P(r/100)² holds for two years at a
  constant rate; the trap line says so.
* `percentage/same-percent-up-and-down` — the −a²/100 rule assumes both
  changes are on the same base.
* `speed/speeds-in-ratio-times-in-inverse-ratio` — true only for a fixed
  distance.

**Priority tags** (High / Medium / Low on the topic rail) are computed from
how many questions this site's own 74,079-question bank holds for that topic,
not from a count of UPSC questions. The rail says "qualifying-focus" nowhere
and the tag is labelled "priority", because CSAT is a qualifying paper: see
§5 for what is deliberately not claimed.

---

## 4. Verification of the worked examples

`python3 tools/verify.py` →

```
formulas.json: 17 topics, 158 formulas
examples re-computed: 158/158
mismatches: 0 · formulas with a problem: 0 · lint notes: 0 · answer-text warnings: 0
OK — every worked example re-computes to the number it prints.
```

Each record carries a `check` block: the inputs the example uses, a Python
expression that reproduces its calculation, and the number the card already
prints. The script evaluates the expression and compares. It also warns when
the printed answer text does not contain the verified number, which is how
finding #2 surfaced.

---

## 5. Deliberately not done

* **KaTeX / MathML.** The sheet's formulas are prose-like ("2 → last digit
  even · 3 → digit sum ÷ 3"), not equations with stacked fractions. A
  self-hosted KaTeX bundle is ~280 KB of JS plus fonts, against a page that
  currently ships 35 KB of CSS and 6 KB of checks; it would also turn
  prerendered text into JS-dependent markup, undoing finding #1. Superscripts
  and subscripts are `<sup>`/`<sub>`, which stay legible at 360 px and print
  correctly. Formula blocks scroll horizontally on a narrow phone only if a
  single formula is wider than the card.
* **UPSC past-paper frequency claims.** I could not fetch upsc.gov.in past
  papers from this environment, so no "asked in CSAT 2019" claim is made
  anywhere on the page. The High/Medium/Low tag is defined as this site's own
  bank composition and says so on the page.
* **Lighthouse 90 on mobile performance.** Measured 88 with gzip (66 before).
  The remaining weight is 180 KB of self-hosted woff2 (Newsreader + Inter),
  shared with the practice page; subsetting them would fix the last two points
  but would touch every page, so it is left as the next step rather than
  half-done. Accessibility, Best Practices and SEO are 100.
* **Framework.** None added. Vanilla JS, one Python build step, no runtime
  dependency beyond the two files the page already had.
