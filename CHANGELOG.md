# Changelog

## 18 December 2026 — the formulas sheet, rebuilt

158 formulas in 17 topics (was 155), every worked example re-computed by a
script that ships with the repository, and a page that reads and prints with
JavaScript switched off.

### Content

* Two wrong worked examples found and fixed. `divisibility-tests` claimed
  2,64,528 is not divisible by 11 (it is: 11 × 24,048); `odd-days` counted 300
  years as 3 odd days while its own formula says 1, so its steps did not add up
  to its answer.
* Three formulas added for gaps in the CSAT syllabus: number series, data
  sufficiency, work on alternate days.
* Every formula now carries **when to use**, **the trap**, **a shortcut**, a
  **prerequisite** link, search **tags** and a **difficulty** of 1–3. The old
  single `note` was split into those lines.
* One notation fix: `n1x1` → `n1 × x1`.
* Topic priority (High / Medium / Low) shown on the rail, computed from how
  many questions this site's own bank holds for the topic — not from a UPSC
  paper count, which is not claimed anywhere.

### Learning modes (new)

* **New / Learning / Confident** per formula, saved in `localStorage`
  (`cp_formulas_v1`). Per-topic progress rings and an overall percentage.
* **Revision mode** — flashcards with Space to flip, ←/→ to move, 1/2/3 to
  grade Hard/OK/Easy. Leitner boxes: 1 day, 3 days, 7 days; Hard cards come
  back first.
* **Quick quiz this topic** — 5 questions with randomised numbers, generated
  from each formula's arithmetic check, so the formula has to be applied.
* **Weak list** — one click shows everything marked Learning, and prints as a
  cheat sheet.
* **Practice this topic →** on every topic header, deep-linking to
  `index.html?chapter=…`, which the practice page now understands: it
  preselects the chapter and says where the visit came from.

### Search and navigation

* Two-tier search: literal matches first, then a fuzzy near-miss pass. Synonyms
  ("CI", "pipes", "upstream", "alligation", "sector", "odd days") and
  whole-word matching for short tokens. `/` focuses, `Esc` clears, result count
  is announced.
* Empty state suggests five searches instead of showing nothing.
* Every formula has an id, a copy-link button and a `#topic/formula-id` deep
  link that opens the card and its example.
* Sticky rail on desktop with scrollspy (`IntersectionObserver`); on mobile a
  scrollable chip bar plus a bottom-sheet topic picker.
* `?` opens a keyboard-shortcut list.

### Design and print

* Card hierarchy: title → formula (largest, serif) → when → trap → shortcut →
  example. Trap and shortcut each carry a text label, never colour alone.
* All interactive controls are at least 44 × 44 px; contrast is above WCAG AA
  in both themes (lowest measured 4.66:1).
* Dark is now the default theme, matching `theme-color #16130F`; light is one
  click away.
* Print: A4, two columns, one topic per page, running header with the topic
  name, page numbers, URL footer, black on white, no controls. 36 pages
  formulas-only, 48 with examples. Three print modes: formulas only, formulas
  with examples, weak list only.
* Subtle motion only (progress rings, card reveal), all of it off under
  `prefers-reduced-motion`.

### Performance, accessibility, SEO

* The sheet is **prerendered at build time**: 17 topics, 158 formulas and 158
  examples are in the HTML, so the page works with JavaScript off, in a
  crawler, and in print. Before this, the sheet was empty without JS.
* The page's eight stylesheets are concatenated into one
  `formulas.page.css`; the JS is one deferred file plus a 6 KB checks bundle.
* Off-screen topics use `content-visibility: auto`.
* Meta description, Open Graph tags and JSON-LD (`LearningResource`) are
  generated from `formulas.json`; an Open Graph image was added.
* Lighthouse (mobile, gzip): Performance 66 → **88**, Accessibility 100 → 100,
  Best Practices 100 → 100, SEO 100 → 100.

### Tooling

* `tools/verify.py` — re-computes all 158 examples, lints notation, ids and
  prerequisites. Exit 1 on any problem.
* `tools/build_formulas.py` — prerenders the page, the data bundle, the CSS
  bundle and the metadata; refuses to build if `verify.py` fails.
* `docs/ADD-A-FORMULA.md` — the edit → verify → build loop.
* `audit.md` — the findings this work answers, with the evidence.

### Compatibility

* URLs unchanged: `/math/`, `/math/formulas/`, `#topic` anchors. Existing
  `#topic/formula-name` deep links still resolve.
* `/`, `T`, `Esc`, copy-one-formula, print and the example toggle all still
  work; `T` now also persists across visits.
