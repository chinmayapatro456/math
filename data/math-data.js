/* ==========================================================================
   Math — formula & concept reference for CSAT Paper II (quantitative aptitude)
   Plain browser global, no build step: window.MATH_DATA

   Shape
     topics[]            one per subject group, in the order they are rendered
       id                anchor + chip id (also the #hash in the URL)
       title             section heading
       eyebrow           the mono label above the heading
       blurb             one line saying what the group covers
       formulas[]
         name            the formula's name
         formula         the statement, as HTML (sup/sub allowed, no scripts)
         note            when to use it, or the trap it guards against
         example
           q             the worked example's question
           steps[]       one string per step, plain text
           answer        the final answer, set in the answer slot

   Generated from the source in tools/formula_additions.py; every worked
   example was checked against the arithmetic it states.
   ========================================================================== */

window.MATH_DATA = {
  "updated": "18 Dec 2026",
  "topics": [
    {
      "id": "number-system",
      "title": "Number system",
      "eyebrow": "Divisibility · factors · HCF–LCM · remainders",
      "blurb": "The rules that let you rule out three options in ten seconds.",
      "formulas": [
        {
          "name": "Divisibility tests",
          "formula": "2 → last digit even · 3 → digit sum ÷ 3 · 4 → last 2 digits ÷ 4 · 5 → ends 0 or 5 · 6 → ÷ 2 and ÷ 3 · 8 → last 3 digits ÷ 8 · 9 → digit sum ÷ 9 · 11 → (alternate digits) − (the rest) ÷ 11",
          "note": "Test the smaller divisors first: 2 and 5 by eye, then 3 and 9 by digit sum, then 11. A number divisible by 9 is always divisible by 3, never the reverse.",
          "example": {
            "q": "Is 2,64,528 divisible by 3, 8, 9 and 11?",
            "steps": [
              "Digit sum = 2 + 6 + 4 + 5 + 2 + 8 = 27 → divisible by 3 and by 9.",
              "Last three digits 528; 528 ÷ 8 = 66 → divisible by 8.",
              "Alternate sums: 8 + 5 + 4 = 17 and 2 + 6 + 2 = 10; difference 7 → not divisible by 11."
            ],
            "answer": "By 3, 8 and 9 — not by 11."
          }
        },
        {
          "name": "Number of divisors",
          "formula": "If N = p<sup>a</sup> · q<sup>b</sup> · r<sup>c</sup>, then d(N) = (a + 1)(b + 1)(c + 1)",
          "note": "Prime-factorise first, then add one to each exponent and multiply. The same count answers 'in how many ways can N be written as a product of two factors' — halve it, rounding up if N is a perfect square.",
          "example": {
            "q": "How many factors does 360 have?",
            "steps": [
              "360 = 2<sup>3</sup> · 3<sup>2</sup> · 5<sup>1</sup>.",
              "d(360) = (3 + 1)(2 + 1)(1 + 1) = 4 × 3 × 2."
            ],
            "answer": "24 factors"
          }
        },
        {
          "name": "Sum of divisors",
          "formula": "σ(N) = (p<sup>a+1</sup> − 1)/(p − 1) × (q<sup>b+1</sup> − 1)/(q − 1) × …",
          "note": "One geometric series per prime factor. For 360 the three series are 1+2+4+8 = 15, 1+3+9 = 13 and 1+5 = 6.",
          "example": {
            "q": "Find the sum of all factors of 360.",
            "steps": [
              "360 = 2<sup>3</sup> · 3<sup>2</sup> · 5.",
              "(2<sup>4</sup> − 1)/(2 − 1) = 15; (3<sup>3</sup> − 1)/(3 − 1) = 13; (5<sup>2</sup> − 1)/(5 − 1) = 6.",
              "σ = 15 × 13 × 6."
            ],
            "answer": "1,170"
          }
        },
        {
          "name": "HCF, LCM and the product rule",
          "formula": "HCF(a, b) × LCM(a, b) = a × b",
          "note": "True for two numbers only — never extend it to three. It converts a 'product of two numbers' question into one division.",
          "example": {
            "q": "Two numbers are 24 and 36. Verify the rule.",
            "steps": [
              "HCF = 12 and LCM = 72.",
              "12 × 72 = 864 and 24 × 36 = 864."
            ],
            "answer": "864 = 864, so the rule holds"
          }
        },
        {
          "name": "HCF and LCM of fractions",
          "formula": "HCF = HCF(numerators) / LCM(denominators) · LCM = LCM(numerators) / HCF(denominators)",
          "note": "Convert every fraction to its lowest terms before applying — a common fraction in the list breaks the answer.",
          "example": {
            "q": "Find the HCF and LCM of 2/3, 8/9 and 64/81.",
            "steps": [
              "HCF(2, 8, 64) = 2 and LCM(3, 9, 81) = 81 → HCF = 2/81.",
              "LCM(2, 8, 64) = 64 and HCF(3, 9, 81) = 3 → LCM = 64/3."
            ],
            "answer": "HCF = 2/81, LCM = 64/3"
          }
        },
        {
          "name": "Remainder of a power (cyclicity)",
          "formula": "a<sup>n</sup> mod m — reduce a mod m, then follow the cycle of its powers",
          "note": "Powers of a number modulo m repeat in a cycle of at most 4. Divide the exponent by the cycle length; the remainder picks the term. Remainder 0 means the last term of the cycle.",
          "example": {
            "q": "What is the remainder when 7<sup>84</sup> is divided by 5?",
            "steps": [
              "7 ≡ 2 (mod 5), so work with 2<sup>84</sup>.",
              "Powers of 2 mod 5: 2, 4, 3, 1 — a cycle of 4.",
              "84 ÷ 4 leaves remainder 0 → take the last term of the cycle, 1."
            ],
            "answer": "1"
          }
        },
        {
          "name": "Unit digit of a power",
          "formula": "2, 3, 7, 8 → cycle of 4 · 4, 9 → cycle of 2 · 0, 1, 5, 6 → always themselves",
          "note": "Write the last digit's power cycle, divide the exponent by the cycle length, and count off the remainder. A remainder of 0 is the last member of the cycle.",
          "example": {
            "q": "Find the unit digit of 3<sup>2026</sup>.",
            "steps": [
              "Powers of 3 end in 3, 9, 7, 1 — a cycle of 4.",
              "2026 = 4 × 506 + 2 → the second member of the cycle."
            ],
            "answer": "9"
          }
        },
        {
          "name": "Trailing zeros in n!",
          "formula": "zeros = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …",
          "note": "Count the fives, not the tens: every multiple of 25 brings an extra 5. For a product of several factorials, add the counts.",
          "example": {
            "q": "How many zeros end 100!?",
            "steps": [
              "⌊100/5⌋ = 20.",
              "⌊100/25⌋ = 4.",
              "⌊100/125⌋ = 0."
            ],
            "answer": "24 zeros"
          }
        },
        {
          "name": "Multiplying numbers near a base",
          "formula": "(B − a)(B − b) = B<sup>2</sup> − B(a + b) + ab",
          "note": "For 90s and 100s this beats long multiplication. Watch the signs when one number is above the base and the other below.",
          "example": {
            "q": "Multiply 97 × 96 without a calculator.",
            "steps": [
              "Base B = 100, so a = 3 and b = 4.",
              "100<sup>2</sup> − 100(3 + 4) + 3 × 4 = 10,000 − 700 + 12."
            ],
            "answer": "9,312"
          }
        },
        {
          "name": "Divisibility by 7",
          "formula": "Double the last digit, subtract it from the rest, and repeat. If the result is a multiple of 7 (or 0), so is the number.",
          "note": "The one test with no shortcut. Two rounds are almost always enough — after that the number is small enough to divide outright.",
          "example": {
            "q": "Is 4,83,462 divisible by 7?",
            "steps": [
              "Drop the 2: 48,346, then 48,346 − 2 × 2 = 48,342.",
              "Again: 4,834 − 2 × 2 = 4,830.",
              "Again: 483 − 0 = 483, and 483 = 7 × 69."
            ],
            "answer": "Yes — 4,83,462 ÷ 7 = 69,066."
          }
        },
        {
          "name": "The 1001 trick",
          "formula": "1001 = 7 × 11 × 13, so any six-digit number of the form <b>abcabc</b> is divisible by 7, 11 and 13 — it equals abc × 1001.",
          "note": "Spot the repeat and the whole question collapses. Also useful in reverse: multiply a three-digit number by 7, 11 or 13 by writing it twice and dividing by the other two.",
          "example": {
            "q": "Is 5,72,572 divisible by 13?",
            "steps": [
              "5,72,572 = 572 × 1001.",
              "1001 = 7 × 11 × 13, so the number carries all three factors.",
              "5,72,572 ÷ 13 = 44,044."
            ],
            "answer": "Yes."
          }
        },
        {
          "name": "Digital root (casting out nines)",
          "formula": "Add the digits, and keep adding until one digit is left. The digital root of a sum, difference or product equals the same operation done on the digital roots, reduced again.",
          "note": "A ten-second check on any long multiplication, and the fastest way to spot a wrong option in a product question.",
          "example": {
            "q": "Check 47 × 89 = 4,183.",
            "steps": [
              "47 → 4 + 7 = 11 → 2; 89 → 17 → 8.",
              "2 × 8 = 16 → 7.",
              "4,183 → 4 + 1 + 8 + 3 = 16 → 7. Roots agree."
            ],
            "answer": "The product is correct."
          }
        },
        {
          "name": "Perfect square tests",
          "formula": "A perfect square never ends in 2, 3, 7 or 8; it ends in 0, 1, 4, 5, 6 or 9. Its digital root is always 1, 4, 7 or 9.",
          "note": "Two tests, both instant. They cannot prove a number is a square, but they kill most options in a “which of these is a perfect square” question.",
          "example": {
            "q": "Which of 2,352, 3,844 and 6,127 is a perfect square?",
            "steps": [
              "2,352 ends in 2 → impossible.",
              "6,127 ends in 7 → impossible.",
              "3,844: digital root 3 + 8 + 4 + 4 = 19 → 1, allowed; and 62² = 3,844."
            ],
            "answer": "3,844 = 62²."
          }
        }
      ]
    },
    {
      "id": "percentage",
      "title": "Percentages",
      "eyebrow": "Fraction table · successive change · growth",
      "blurb": "One fraction table removes most of the arithmetic in a percentage question.",
      "formulas": [
        {
          "name": "Fraction to percent",
          "formula": "1/2 = 50% · 1/3 = 33⅓% · 1/4 = 25% · 1/5 = 20% · 1/6 = 16⅔% · 1/7 = 14²⁄₇% · 1/8 = 12.5% · 1/9 = 11⅑% · 1/11 = 9¹⁄₁₁% · 1/12 = 8⅓% · 1/16 = 6.25%",
          "note": "Read the table backwards for 'x% of N': 16⅔% of anything is one-sixth of it. Most CSAT percentage questions are this table plus one multiplication.",
          "example": {
            "q": "Find 16⅔% of 4,860.",
            "steps": [
              "16⅔% = 1/6.",
              "4,860 ÷ 6."
            ],
            "answer": "810"
          }
        },
        {
          "name": "Percentage change",
          "formula": "change % = (new − old) / old × 100",
          "note": "The denominator is always the original value — the single most common error in this topic is dividing by the new value.",
          "example": {
            "q": "A price rises from 240 to 300, then falls back to 240. Give both changes.",
            "steps": [
              "Rise: (300 − 240)/240 × 100 = 25%.",
              "Fall: (300 − 240)/300 × 100 = 20%."
            ],
            "answer": "+25%, then −20%"
          }
        },
        {
          "name": "Successive percentage change",
          "formula": "net % = a + b + (ab/100)",
          "note": "Works for any two changes in a row, with signs: a rise is positive, a fall negative. Chain it for three or more changes, two at a time.",
          "example": {
            "q": "A value rises 20%, then 10%. What is the net change?",
            "steps": [
              "20 + 10 + (20 × 10)/100 = 20 + 10 + 2.",
              "Check: 100 → 120 → 132."
            ],
            "answer": "+32%"
          }
        },
        {
          "name": "Same percent up and down",
          "formula": "net % = −a<sup>2</sup>/100",
          "note": "A rise of a% followed by a fall of a% never returns to the start — it always ends lower. Memorise the pairs: 10 → 1%, 20 → 4%, 25 → 6.25%, 50 → 25%.",
          "example": {
            "q": "A salary is raised 25% and then cut 25%. Net effect?",
            "steps": [
              "Net = −(25<sup>2</sup>)/100 = −6.25%.",
              "Check: 100 → 125 → 93.75."
            ],
            "answer": "A net fall of 6.25%"
          }
        },
        {
          "name": "Price up, spending unchanged",
          "formula": "cut in consumption = 100r / (100 + r) %",
          "note": "If the price rises r%, consumption must fall by less than r% — the classic trap where the obvious answer is offered as an option.",
          "example": {
            "q": "Sugar rises 25%. By what percent must a household cut use to keep spending the same?",
            "steps": [
              "100 × 25 / (100 + 25) = 2,500/125.",
              "Check: 100 kg at ₹100 = ₹10,000; 80 kg at ₹125 = ₹10,000."
            ],
            "answer": "20%"
          }
        },
        {
          "name": "A is x% more than B",
          "formula": "B is 100x / (100 + x) % less than A",
          "note": "The 'more' and 'less' percentages are never equal, because they are measured from different bases.",
          "example": {
            "q": "A is 25% more than B. B is how much less than A?",
            "steps": [
              "Take B = 100, so A = 125.",
              "(125 − 100)/125 × 100 = 20%."
            ],
            "answer": "20% less"
          }
        },
        {
          "name": "Compound growth and depreciation",
          "formula": "final = P(1 ± r/100)<sup>n</sup>",
          "note": "Use the plus sign for growth, the minus for depreciation. For a population that grows at different rates in different years, multiply the separate factors.",
          "example": {
            "q": "₹12,000 grows at 8% a year for 2 years. Final amount?",
            "steps": [
              "1.08<sup>2</sup> = 1.1664.",
              "12,000 × 1.1664."
            ],
            "answer": "₹13,996.80"
          }
        },
        {
          "name": "The fraction table",
          "formula": "½ = 50% · ⅓ = 33⅓% · ¼ = 25% · ⅕ = 20% · ⅙ = 16⅔% · ⅛ = 12.5% · ⅑ = 11⅑% · ⅒ = 10% · ⅞ = 87.5% · ⅜ = 37.5% · ⅝ = 62.5% · ⅐ = 14²⁄₇% · ⅐ × 2 = 28⁴⁄₇%",
          "note": "Learn this table once and half the percentage questions stop being arithmetic. A percentage is a fraction with 100 on the bottom — nothing more.",
          "example": {
            "q": "What is 37.5% of 96?",
            "steps": [
              "37.5% = ⅜.",
              "⅜ × 96 = 3 × 12."
            ],
            "answer": "36"
          }
        },
        {
          "name": "Percentage points vs per cent",
          "formula": "A change from 40% to 50% is <b>10 percentage points</b> but a <b>25% increase</b>: 10 ÷ 40 × 100.",
          "note": "The commonest trap in a data-interpretation set. “Share rose by 10%” and “share rose by 10 percentage points” are different claims.",
          "example": {
            "q": "A party's vote share falls from 45% to 36%. By what per cent did its share fall?",
            "steps": [
              "Fall = 45 − 36 = 9 percentage points.",
              "As a percentage of the starting share: 9 ÷ 45 × 100."
            ],
            "answer": "20% fall (9 percentage points)."
          }
        },
        {
          "name": "Working backwards through a change",
          "formula": "Original = New ÷ (1 ± r/100). After a rise of r%, divide; after a fall, divide by (1 − r/100).",
          "note": "Never subtract the percentage from the new value. The percentage was taken on the old base, so you must undo it by division.",
          "example": {
            "q": "After a 20% rise a salary is ₹7,200. What was it?",
            "steps": [
              "7,200 = Original × 1.2.",
              "Original = 7,200 ÷ 1.2 = 72,000 ÷ 12."
            ],
            "answer": "₹6,000"
          }
        }
      ]
    },
    {
      "id": "ratio",
      "title": "Ratio & proportion",
      "eyebrow": "Combining ratios · proportionals · partnership",
      "blurb": "Most ratio questions are one chain of equalities and one division.",
      "formulas": [
        {
          "name": "Proportion",
          "formula": "a : b = c : d ⟺ ad = bc",
          "note": "Cross-multiply to test a proportion, or to solve for one unknown in four terms.",
          "example": {
            "q": "Is 15 : 20 in proportion with 21 : 28?",
            "steps": [
              "15 × 28 = 420.",
              "20 × 21 = 420."
            ],
            "answer": "Yes — both sides give 420"
          }
        },
        {
          "name": "Combining two ratios",
          "formula": "a : b and b : c → a : b : c (match the shared middle term)",
          "note": "Make the middle term equal in both ratios by cross-multiplying, then read the three terms straight off.",
          "example": {
            "q": "If a : b = 3 : 4 and b : c = 6 : 7, find a : b : c.",
            "steps": [
              "Multiply the first by 6 and the second by 4: a : b = 18 : 24, b : c = 24 : 28.",
              "The middle term now matches."
            ],
            "answer": "18 : 24 : 28, i.e. 9 : 12 : 14"
          }
        },
        {
          "name": "Dividing a sum in a ratio",
          "formula": "share of a = total × a / (a + b + c)",
          "note": "Add the ratio terms for the denominator, find one part, then multiply. For a 'difference between two shares' question, one part is enough.",
          "example": {
            "q": "Divide ₹4,680 in the ratio 2 : 3 : 4.",
            "steps": [
              "2 + 3 + 4 = 9 parts.",
              "One part = 4,680 ÷ 9 = 520.",
              "Shares: 2 × 520, 3 × 520, 4 × 520."
            ],
            "answer": "₹1,040 : ₹1,560 : ₹2,080"
          }
        },
        {
          "name": "Mean and third proportional",
          "formula": "mean proportional of a and b = √(ab) · third proportional to a, b = b<sup>2</sup>/a",
          "note": "Mean proportional means a : x = x : b. Third proportional means a : b = b : x — the answer is always larger than b.",
          "example": {
            "q": "Find the mean proportional of 4 and 25, and the third proportional to 4 and 10.",
            "steps": [
              "√(4 × 25) = √100.",
              "Third: 4 : 10 = 10 : x → x = 100/4."
            ],
            "answer": "10 and 25"
          }
        },
        {
          "name": "Partnership profit",
          "formula": "profit ratio = (capital × time) of each partner",
          "note": "Multiply money by months before forming the ratio. Withdrawals and fresh investments split the period into parts that must be added separately.",
          "example": {
            "q": "A invests ₹20,000 for 12 months; B invests ₹30,000 for 8 months. Split a ₹9,000 profit.",
            "steps": [
              "A: 20,000 × 12 = 2,40,000. B: 30,000 × 8 = 2,40,000.",
              "Ratio 1 : 1, so each takes half."
            ],
            "answer": "₹4,500 each"
          }
        },
        {
          "name": "Duplicate and compound ratio",
          "formula": "duplicate of a : b = a<sup>2</sup> : b<sup>2</sup> · compound of a : b and c : d = ac : bd",
          "note": "'Sub-duplicate' is the square root of each term; 'sub-triplicate' the cube root. Compound ratios simply multiply term by term.",
          "example": {
            "q": "Find the compound ratio of 2 : 3 and 4 : 5.",
            "steps": [
              "Multiply the antecedents: 2 × 4 = 8.",
              "Multiply the consequents: 3 × 5 = 15."
            ],
            "answer": "8 : 15"
          }
        },
        {
          "name": "Componendo and dividendo",
          "formula": "If a/b = c/d, then (a + b)/(a − b) = (c + d)/(c − d) — provided the denominators are not zero.",
          "note": "Turns a ratio equation into one with a single fraction on each side, which is often all an algebra question needs.",
          "example": {
            "q": "If x/y = 5/3, find (x + y)/(x − y).",
            "steps": [
              "(5 + 3)/(5 − 3) = 8/2."
            ],
            "answer": "4"
          }
        },
        {
          "name": "Ages: the difference never changes",
          "formula": "If the present ages are a and b, then after t years they are a + t and b + t, and (a + t) − (b + t) = a − b.",
          "note": "Write the age equation in t alone, with the gap as a constant. Most age questions then solve in one line.",
          "example": {
            "q": "A father is 40 and his son 10. In how many years will the father be twice the son?",
            "steps": [
              "40 + t = 2(10 + t).",
              "40 + t = 20 + 2t → t = 20."
            ],
            "answer": "20 years (then 60 and 30)."
          }
        },
        {
          "name": "Partnership: capital × time",
          "formula": "Profit share ∝ capital × months invested. For A and B: P<sub>A</sub> : P<sub>B</sub> = C<sub>A</sub>t<sub>A</sub> : C<sub>B</sub>t<sub>B</sub>.",
          "note": "Money put in for twice as long earns twice as much. When a partner joins late or withdraws, multiply each capital by the months it actually stayed.",
          "example": {
            "q": "A invests ₹5,000 for 12 months, B ₹8,000 for 6 months. Profit is ₹9,000. Find A's share.",
            "steps": [
              "A : B = 5,000 × 12 : 8,000 × 6 = 60,000 : 48,000 = 5 : 4.",
              "A's share = 5/9 × 9,000."
            ],
            "answer": "₹5,000"
          }
        }
      ]
    },
    {
      "id": "average",
      "title": "Averages, mixtures & alligation",
      "eyebrow": "Weighted means · replacement · two-rate averages",
      "blurb": "Alligation turns a mixture question into a one-line ratio.",
      "formulas": [
        {
          "name": "Average",
          "formula": "average = sum of values / number of values",
          "note": "Rearrange it: sum = average × count. Almost every average question is solved by holding the total, not the average.",
          "example": {
            "q": "The average of the first 20 natural numbers is what?",
            "steps": [
              "Sum = 20 × 21/2 = 210.",
              "210 ÷ 20."
            ],
            "answer": "10.5"
          }
        },
        {
          "name": "A member joins or is replaced",
          "formula": "new member's value = old average ± (change in average × new count)",
          "note": "Use a plus when the average rises, a minus when it falls. For a replacement, add the departing member's value first.",
          "example": {
            "q": "The average age of 11 players rises by 1 year when a 20-year-old is replaced. Age of the newcomer?",
            "steps": [
              "Total rise = 11 × 1 = 11 years.",
              "Newcomer = 20 + 11."
            ],
            "answer": "31 years"
          }
        },
        {
          "name": "Weighted average",
          "formula": "average = (n<sub>1</sub>x<sub>1</sub> + n<sub>2</sub>x<sub>2</sub>) / (n<sub>1</sub> + n<sub>2</sub>)",
          "note": "Never average two group averages directly — weight them by the number of items in each group.",
          "example": {
            "q": "Class A: 30 students averaging 72. Class B: 20 students averaging 82. Combined average?",
            "steps": [
              "30 × 72 = 2,160; 20 × 82 = 1,640.",
              "Total 3,800 over 50 students."
            ],
            "answer": "76"
          }
        },
        {
          "name": "Rule of alligation",
          "formula": "quantity of cheaper : quantity of dearer = (dearer − mean) : (mean − cheaper)",
          "note": "Subtract diagonally, not straight across. Works for prices, speeds, concentrations and scores alike.",
          "example": {
            "q": "In what ratio must ₹30/kg and ₹45/kg rice be mixed to sell the mixture at ₹36/kg?",
            "steps": [
              "(45 − 36) = 9.",
              "(36 − 30) = 6.",
              "Ratio 9 : 6."
            ],
            "answer": "3 : 2"
          }
        },
        {
          "name": "Average speed for equal distances",
          "formula": "average speed = 2xy / (x + y)",
          "note": "The harmonic mean, always less than the plain average of the two speeds. If the distances differ, go back to total distance ÷ total time.",
          "example": {
            "q": "A car does 60 km/h out and 40 km/h back over the same road. Average speed?",
            "steps": [
              "2 × 60 × 40 / (60 + 40) = 4,800/100.",
              "Check: 120 km each way takes 2 + 3 = 5 hours; 240/5 = 48."
            ],
            "answer": "48 km/h"
          }
        },
        {
          "name": "Repeated replacement",
          "formula": "remaining pure = initial × (1 − k/V)<sup>n</sup>",
          "note": "k is the quantity drawn out each time and V the vessel's capacity. The same formula gives the remaining milk when water is topped up each time.",
          "example": {
            "q": "A 40-litre can of milk has 4 litres drawn and replaced with water, twice. Milk left?",
            "steps": [
              "(1 − 4/40) = 0.9.",
              "40 × 0.9<sup>2</sup> = 40 × 0.81."
            ],
            "answer": "32.4 litres"
          }
        },
        {
          "name": "Average of consecutive numbers",
          "formula": "Average = (first + last) ÷ 2, for any run of equally spaced numbers.",
          "note": "The middle term, when there is one. Saves adding fifteen numbers in a DI question.",
          "example": {
            "q": "Average of 5, 6, 7, …, 25.",
            "steps": [
              "(5 + 25) ÷ 2 = 30 ÷ 2."
            ],
            "answer": "15"
          }
        },
        {
          "name": "Average after adding or removing one value",
          "formula": "New average = (n × old average ± x) ÷ (n ± 1).",
          "note": "Keep the total, not the average, as the working quantity: an average is only ever a sum divided by a count.",
          "example": {
            "q": "The average of 10 numbers is 20. A number 31 is added. Find the new average.",
            "steps": [
              "Total = 10 × 20 = 200.",
              "New total = 200 + 31 = 231 over 11 numbers."
            ],
            "answer": "21"
          }
        },
        {
          "name": "Average of the first n natural numbers",
          "formula": "Average = (n + 1) ÷ 2 · Sum = n(n + 1) ÷ 2 · Average of the first n odd numbers = n.",
          "note": "Three results that come up as one-liners. The sum is worth remembering on its own.",
          "example": {
            "q": "Average of the first 20 natural numbers.",
            "steps": [
              "(20 + 1) ÷ 2 = 21 ÷ 2."
            ],
            "answer": "10.5"
          }
        }
      ]
    },
    {
      "id": "profit-loss",
      "title": "Profit, loss & discount",
      "eyebrow": "CP–SP–MP chains · successive discounts · false weight",
      "blurb": "Fix one base value — usually 100 — and the whole chain collapses.",
      "formulas": [
        {
          "name": "Profit and loss percent",
          "formula": "profit % = (SP − CP)/CP × 100 · SP = CP(100 + p)/100",
          "note": "Both profit and loss percent are measured on cost price unless the question says otherwise. Discount, in contrast, is always on the marked price.",
          "example": {
            "q": "An article bought for ₹600 sells for ₹750. Profit percent?",
            "steps": [
              "Profit = 150.",
              "150/600 × 100."
            ],
            "answer": "25%"
          }
        },
        {
          "name": "Discount",
          "formula": "SP = MP(100 − d)/100",
          "note": "Discount never tells you the profit — you need the cost price as well. Two of the three (CP, MP, profit) fix the third.",
          "example": {
            "q": "An article marked ₹800 is sold at 15% discount. Selling price?",
            "steps": [
              "Discount = 800 × 0.15 = 120.",
              "800 − 120."
            ],
            "answer": "₹680"
          }
        },
        {
          "name": "Successive discounts",
          "formula": "single equivalent discount = a + b − (ab/100)",
          "note": "Two 10% discounts are 19%, not 20%. The minus sign is what separates this from successive percentage increase.",
          "example": {
            "q": "A shop offers 20% then 10% off. Equivalent single discount?",
            "steps": [
              "20 + 10 − (20 × 10)/100 = 30 − 2.",
              "Check: 100 → 80 → 72."
            ],
            "answer": "28%"
          }
        },
        {
          "name": "Marked price, discount, profit",
          "formula": "MP × (100 − d)/100 = CP × (100 + p)/100",
          "note": "The bridge is the selling price. Write both sides equal to SP and the unknown drops out in one step.",
          "example": {
            "q": "After a 20% discount a trader makes 25% profit. If MP is ₹500, find CP.",
            "steps": [
              "SP = 500 × 0.8 = 400.",
              "CP = 400/1.25."
            ],
            "answer": "₹320"
          }
        },
        {
          "name": "Same SP, equal and opposite percentages",
          "formula": "net loss % = x<sup>2</sup>/100",
          "note": "Two articles sold at the same price, one at x% profit and one at x% loss, always give a net loss — never break-even.",
          "example": {
            "q": "Two articles each sell for ₹990, one at 10% profit and one at 10% loss. Net result?",
            "steps": [
              "Loss = 10<sup>2</sup>/100 = 1%.",
              "Total SP ₹1,980; total CP = 900 + 1,100 = ₹2,000."
            ],
            "answer": "1% loss (₹20)"
          }
        },
        {
          "name": "False weight",
          "formula": "gain % = error / (true value − error) × 100",
          "note": "Error = true weight − weight given. Selling 900 g as a kilogram is an error of 100 g on a true value of 1,000 g, but the gain is measured against the 900 g actually given.",
          "example": {
            "q": "A shopkeeper sells 900 g as 1 kg at cost price. Gain percent?",
            "steps": [
              "Error = 100 g; goods actually given = 900 g.",
              "100/900 × 100."
            ],
            "answer": "11⅑%"
          }
        },
        {
          "name": "Dishonest dealer with a discount",
          "formula": "profit % = [(100 − d) × true / given] − 100",
          "note": "Combine both tricks in one line: the discount shrinks the receipt, the short weight inflates the goods handed over.",
          "example": {
            "q": "A dealer gives 10% discount and uses an 800 g weight for 1 kg. Profit percent?",
            "steps": [
              "(100 − 10) × (1,000/800) = 90 × 1.25 = 112.5.",
              "112.5 − 100."
            ],
            "answer": "12.5%"
          }
        },
        {
          "name": "Buy x, get y free",
          "formula": "Discount % = y ÷ (x + y) × 100.",
          "note": "The free item is not a discount on the price you pay — you carry home x + y items for the price of x.",
          "example": {
            "q": "“Buy 4, get 1 free.” What is the effective discount?",
            "steps": [
              "1 ÷ (4 + 1) × 100 = 1 ÷ 5 × 100."
            ],
            "answer": "20%"
          }
        },
        {
          "name": "Profit given as a share of SP",
          "formula": "If profit is p% of SP, then profit on CP = p ÷ (100 − p) × 100.",
          "note": "Profit is normally counted on cost. When a question counts it on the selling price, the base is bigger, so the answer is always larger than p.",
          "example": {
            "q": "A profit of 20% on the selling price is what per cent on the cost?",
            "steps": [
              "20 ÷ (100 − 20) × 100 = 20 ÷ 80 × 100."
            ],
            "answer": "25%"
          }
        },
        {
          "name": "Markup, discount and the real profit",
          "formula": "SP = MP × (100 − d)/100 · Profit % = (SP − CP)/CP × 100. Markup is on CP, discount on MP — never mix the bases.",
          "note": "A 25% markup followed by a 10% discount is not a 15% profit: the discount is taken on the marked price, which is already marked up.",
          "example": {
            "q": "CP ₹400, marked up 25%, then a 10% discount. Find the profit per cent.",
            "steps": [
              "MP = 400 × 1.25 = 500.",
              "SP = 500 × 0.90 = 450.",
              "Profit = 50 on 400 → 50 ÷ 400 × 100."
            ],
            "answer": "12.5%"
          }
        }
      ]
    },
    {
      "id": "interest",
      "title": "Simple & compound interest",
      "eyebrow": "SI · CI · the two-year gap",
      "blurb": "The CI − SI difference is asked more often than either interest alone.",
      "formulas": [
        {
          "name": "Simple interest",
          "formula": "SI = P × R × T / 100",
          "note": "Interest is earned on the original principal only, so the yearly amount never changes.",
          "example": {
            "q": "SI on ₹8,000 at 10% for 2 years.",
            "steps": [
              "8,000 × 10 × 2 / 100."
            ],
            "answer": "₹1,600"
          }
        },
        {
          "name": "Compound interest",
          "formula": "CI = P[(1 + r/100)<sup>n</sup> − 1]",
          "note": "Amount first, then subtract the principal — the bracket already removes it. For half-yearly compounding halve the rate and double the periods.",
          "example": {
            "q": "CI on ₹8,000 at 10% for 2 years.",
            "steps": [
              "1.1<sup>2</sup> = 1.21.",
              "8,000 × 0.21."
            ],
            "answer": "₹1,680"
          }
        },
        {
          "name": "CI − SI, two years",
          "formula": "difference = P(r/100)<sup>2</sup>",
          "note": "The gap is the interest on the first year's interest. It gives you the rate in one line when P and the difference are known.",
          "example": {
            "q": "Difference between CI and SI on ₹8,000 at 10% for 2 years.",
            "steps": [
              "8,000 × (0.1)<sup>2</sup> = 8,000 × 0.01.",
              "Check: 1,680 − 1,600 = 80."
            ],
            "answer": "₹80"
          }
        },
        {
          "name": "CI − SI, three years",
          "formula": "difference = P(r/100)<sup>2</sup>(3 + r/100)",
          "note": "The bracketed factor is 3 + r/100 — not 3. Only needed when the question names three years.",
          "example": {
            "q": "Difference on ₹8,000 at 10% for 3 years.",
            "steps": [
              "8,000 × 0.01 × 3.1 = 80 × 3.1.",
              "Check: CI 2,648 − SI 2,400 = 248."
            ],
            "answer": "₹248"
          }
        },
        {
          "name": "Half-yearly and quarterly",
          "formula": "half-yearly: r → r/2, n → 2n · quarterly: r → r/4, n → 4n",
          "note": "More frequent compounding always yields slightly more. The nominal rate stays the same; the effective rate rises.",
          "example": {
            "q": "CI on ₹10,000 at 10% p.a. for 1 year, compounded half-yearly.",
            "steps": [
              "Rate 5%, periods 2.",
              "1.05<sup>2</sup> = 1.1025 → 10,000 × 0.1025."
            ],
            "answer": "₹1,025"
          }
        },
        {
          "name": "Simple interest with a changing rate",
          "formula": "SI = P × (r<sub>1</sub>t<sub>1</sub> + r<sub>2</sub>t<sub>2</sub> + …) ÷ 100.",
          "note": "Simple interest is linear, so each stretch of time can be priced on its own and added. Compound interest cannot be handled this way.",
          "example": {
            "q": "₹10,000 at 5% for 2 years, then 6% for 3 years. Find the total simple interest.",
            "steps": [
              "10,000 × (5 × 2 + 6 × 3) ÷ 100.",
              "= 10,000 × 28 ÷ 100."
            ],
            "answer": "₹2,800"
          }
        },
        {
          "name": "Effective annual rate",
          "formula": "If r% a year is compounded n times a year, the effective annual rate is (1 + r/100n)<sup>n</sup> − 1.",
          "note": "More frequent compounding raises the real rate — half-yearly 10% is 10.25% a year, not 10%.",
          "example": {
            "q": "10% a year compounded half-yearly. Find the effective annual rate.",
            "steps": [
              "(1 + 0.05)² − 1 = 1.1025 − 1."
            ],
            "answer": "10.25%"
          }
        },
        {
          "name": "Growth and depreciation",
          "formula": "Value after n years = P(1 + r/100)<sup>n</sup> for growth, P(1 − r/100)<sup>n</sup> for depreciation.",
          "note": "The same compound formula, applied to population, a machine or a town's traffic. A fall is just a negative rate.",
          "example": {
            "q": "A town of 8,000 grows 5% a year. Population after 2 years?",
            "steps": [
              "8,000 × 1.05² = 8,000 × 1.1025."
            ],
            "answer": "8,820"
          }
        }
      ]
    },
    {
      "id": "speed",
      "title": "Time, speed & distance",
      "eyebrow": "Unit conversion · trains · boats · relative speed",
      "blurb": "Convert to one unit system before touching the numbers.",
      "formulas": [
        {
          "name": "The basic relation",
          "formula": "distance = speed × time · 1 km/h = 5/18 m/s · 1 m/s = 18/5 km/h",
          "note": "Train questions are almost always in metres and seconds, so convert the speed first: multiply km/h by 5/18.",
          "example": {
            "q": "Convert 54 km/h to m/s.",
            "steps": [
              "54 × 5/18."
            ],
            "answer": "15 m/s"
          }
        },
        {
          "name": "Speed and time are inversely proportional",
          "formula": "speed ratio a : b ⟹ time ratio b : a (same distance)",
          "note": "A 25% speed increase cuts the time by 20%, not 25% — the reciprocal is where marks are lost.",
          "example": {
            "q": "A car raises its speed by 25%. By what percent does the travel time fall?",
            "steps": [
              "Speeds 5 : 4 → times 4 : 5.",
              "Fall = 1/5 × 100."
            ],
            "answer": "20%"
          }
        },
        {
          "name": "Relative speed",
          "formula": "opposite directions: s<sub>1</sub> + s<sub>2</sub> · same direction: s<sub>1</sub> − s<sub>2</sub>",
          "note": "Add when they approach or separate, subtract when one chases the other. The difference is the closing speed for a chase.",
          "example": {
            "q": "Two trains, 100 m and 150 m long, run at 40 and 50 km/h in opposite directions. Time to clear each other?",
            "steps": [
              "Combined length 250 m; combined speed 90 km/h = 25 m/s.",
              "250 ÷ 25."
            ],
            "answer": "10 seconds"
          }
        },
        {
          "name": "Trains past a pole or a platform",
          "formula": "pole: t = L/s · platform: t = (L + P)/s",
          "note": "A pole has no length, so the train covers only its own length. A platform adds its length to the train's.",
          "example": {
            "q": "A 120 m train at 54 km/h passes a pole, then a 180 m platform. Times?",
            "steps": [
              "54 km/h = 15 m/s.",
              "Pole: 120 ÷ 15 = 8 s.",
              "Platform: 300 ÷ 15."
            ],
            "answer": "8 seconds, then 20 seconds"
          }
        },
        {
          "name": "Boats and streams",
          "formula": "downstream = u + v · upstream = u − v · u = (down + up)/2 · v = (down − up)/2",
          "note": "u is the boat in still water, v the current. Time is still distance ÷ speed, so a round trip uses the two different speeds.",
          "example": {
            "q": "A boat does 12 km/h in still water and the stream runs 3 km/h. Speeds and round-trip time for 30 km each way?",
            "steps": [
              "Down 15 km/h, up 9 km/h.",
              "30/15 + 30/9 = 2 + 3⅓."
            ],
            "answer": "15 and 9 km/h; 5 h 20 min"
          }
        },
        {
          "name": "Late and early arrivals",
          "formula": "distance = (s<sub>1</sub>s<sub>2</sub> / (s<sub>1</sub> − s<sub>2</sub>)) × time difference",
          "note": "Both speeds must cover the same distance. If the question gives 'late by 10 minutes at 40 km/h, early by 10 minutes at 60 km/h', the time difference is 20 minutes, in hours.",
          "example": {
            "q": "At 40 km/h a man is 10 minutes late; at 60 km/h he is 10 minutes early. Find the distance.",
            "steps": [
              "Time difference = 20 min = 1/3 h.",
              "(40 × 60/20) × 1/3 = 120 × 1/3."
            ],
            "answer": "40 km"
          }
        },
        {
          "name": "Average speed over two equal distances",
          "formula": "Average speed = 2xy ÷ (x + y), for the same distance covered at x and at y.",
          "note": "Not the average of the two speeds. The harmonic mean is always smaller, because you spend longer at the slower speed.",
          "example": {
            "q": "A car does a journey at 40 km/h and returns at 60 km/h. Find the average speed.",
            "steps": [
              "2 × 40 × 60 ÷ (40 + 60).",
              "= 4,800 ÷ 100."
            ],
            "answer": "48 km/h"
          }
        },
        {
          "name": "Speeds in ratio, times in inverse ratio",
          "formula": "Same distance: v<sub>1</sub> : v<sub>2</sub> = t<sub>2</sub> : t<sub>1</sub>.",
          "note": "If a question gives you a speed ratio and a time difference, the times are in the reverse ratio — add the parts to get the difference.",
          "example": {
            "q": "Two trains cover the same route at speeds in the ratio 3 : 4. Find the ratio of their times.",
            "steps": [
              "Times are in the inverse ratio 4 : 3.",
              "Check: 4 parts at 3 km/h covers the same as 3 parts at 4 km/h."
            ],
            "answer": "4 : 3"
          }
        },
        {
          "name": "Train crossing another train",
          "formula": "Time = (L<sub>1</sub> + L<sub>2</sub>) ÷ (v<sub>1</sub> ± v<sub>2</sub>) — plus for opposite directions, minus for the same direction.",
          "note": "The two lengths must both be counted, and the speeds converted to m/s first (× 5/18).",
          "example": {
            "q": "Two trains, 120 m and 180 m long, run the same way at 54 km/h and 36 km/h. When does the faster pass the slower?",
            "steps": [
              "Relative speed = 18 km/h = 5 m/s.",
              "Distance = 120 + 180 = 300 m.",
              "300 ÷ 5."
            ],
            "answer": "60 seconds"
          }
        }
      ]
    },
    {
      "id": "work",
      "title": "Time & work, pipes",
      "eyebrow": "Rates · MDH · fill and empty",
      "blurb": "Convert every worker into a rate, then add the rates.",
      "formulas": [
        {
          "name": "Work rate",
          "formula": "A alone in x days → rate 1/x · A and B together: xy/(x + y) days",
          "note": "Adding days is always wrong; adding rates is always right. The product-over-sum form is worth memorising.",
          "example": {
            "q": "A finishes a job in 12 days, B in 18. Together?",
            "steps": [
              "12 × 18 / (12 + 18) = 216/30."
            ],
            "answer": "7.2 days (7 days 4.8 hours)"
          }
        },
        {
          "name": "Finding the second worker",
          "formula": "1/B = 1/(A + B) − 1/A",
          "note": "Work in rates throughout, and invert only at the very end. A negative answer means the other pipe is emptying, not filling.",
          "example": {
            "q": "A alone takes 20 days; A and B together take 12. How long does B alone take?",
            "steps": [
              "1/12 − 1/20 = (5 − 3)/60 = 2/60.",
              "Invert 1/30."
            ],
            "answer": "30 days"
          }
        },
        {
          "name": "Efficiency",
          "formula": "efficiency ∝ 1/time taken",
          "note": "'Twice as efficient' means half the time, not double the work in the same time. Convert the words to a time ratio before solving.",
          "example": {
            "q": "A is twice as efficient as B and together they finish in 8 days. Time for A alone?",
            "steps": [
              "Time ratio A : B = 1 : 2 → rates 2 : 1.",
              "Together rate = 3 parts = 1/8, so A's rate = 2/24 = 1/12."
            ],
            "answer": "12 days"
          }
        },
        {
          "name": "Men, days and hours (MDH)",
          "formula": "M<sub>1</sub>D<sub>1</sub>H<sub>1</sub>/W<sub>1</sub> = M<sub>2</sub>D<sub>2</sub>H<sub>2</sub>/W<sub>2</sub>",
          "note": "Keep only the terms that appear; drop hours or work when the question does not mention them. W is the amount of work, in the same unit on both sides.",
          "example": {
            "q": "12 men build a wall in 8 days. How long will 16 men take?",
            "steps": [
              "12 × 8 = 16 × D.",
              "D = 96/16."
            ],
            "answer": "6 days"
          }
        },
        {
          "name": "Pipes and cisterns",
          "formula": "net rate = Σ filling rates − Σ emptying rates",
          "note": "Give emptying pipes a negative sign. If the net rate comes out negative, the tank is draining and will never fill.",
          "example": {
            "q": "A pipe fills a tank in 6 h; a drain empties it in 9 h. Both open — when does it fill?",
            "steps": [
              "1/6 − 1/9 = (3 − 2)/18 = 1/18."
            ],
            "answer": "18 hours"
          }
        },
        {
          "name": "Work done over n days",
          "formula": "work done = n × rate · work left = 1 − n × rate",
          "note": "For alternating-day problems, take a two-day block as one unit and handle the leftover day separately.",
          "example": {
            "q": "A does 1/15 of a job a day. After 6 days, what is left?",
            "steps": [
              "Done = 6/15 = 2/5.",
              "Left = 1 − 2/5."
            ],
            "answer": "3/5 of the job"
          }
        },
        {
          "name": "Pipes with a leak",
          "formula": "1/t<sub>net</sub> = 1/t<sub>fill</sub> − 1/t<sub>leak</sub>.",
          "note": "The leak is a worker doing negative work. Keep every rate in “tank per hour”, never in hours.",
          "example": {
            "q": "A pipe fills a tank in 6 h; a leak empties it in 9 h. With both open, when is it full?",
            "steps": [
              "1/6 − 1/9 = (3 − 2)/18 = 1/18.",
              "The rate is 1/18 of the tank per hour."
            ],
            "answer": "18 hours"
          }
        },
        {
          "name": "Wages follow work, not hours",
          "formula": "A worker's share = (work done by them ÷ total work) × total wages, where work done = rate × time.",
          "note": "In a wages question, first fix each person's rate, then multiply by the days actually worked.",
          "example": {
            "q": "A does ⅓ of a job and B the rest; the job pays ₹1,200. Find A's share.",
            "steps": [
              "A did ⅓ of the work.",
              "⅓ × 1,200."
            ],
            "answer": "₹400"
          }
        }
      ]
    },
    {
      "id": "algebra",
      "title": "Algebra, indices & surds",
      "eyebrow": "Identities · powers · roots · quadratics",
      "blurb": "The identities that turn a scary expression into a substitution.",
      "formulas": [
        {
          "name": "Laws of indices",
          "formula": "a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup> · a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m−n</sup> · (a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup> · a<sup>0</sup> = 1 · a<sup>−m</sup> = 1/a<sup>m</sup> · a<sup>m/n</sup> = <sup>n</sup>√(a<sup>m</sup>)",
          "note": "Same base, add the powers when multiplying. Different bases cannot be merged, whatever the question hopes.",
          "example": {
            "q": "Simplify 2³ × 2⁻⁵ × 2⁴.",
            "steps": [
              "Add the powers: 3 − 5 + 4 = 2.",
              "2² = 4."
            ],
            "answer": "4"
          }
        },
        {
          "name": "The algebraic identities",
          "formula": "(a + b)² = a² + 2ab + b² · (a − b)² = a² − 2ab + b² · a² − b² = (a + b)(a − b) · (a + b)³ = a³ + 3a²b + 3ab² + b³ · a³ ± b³ = (a ± b)(a² ∓ ab + b²)",
          "note": "Learn them right to left as well: spotting a² − b² inside a fraction is usually the whole question.",
          "example": {
            "q": "Find 103 × 97 without multiplying.",
            "steps": [
              "103 × 97 = (100 + 3)(100 − 3).",
              "= 100² − 3² = 10,000 − 9."
            ],
            "answer": "9,991"
          }
        },
        {
          "name": "x + 1/x and its squares",
          "formula": "x² + 1/x² = (x + 1/x)² − 2 · x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x)",
          "note": "Never solve for x. The question is always asking about the pair, and the pair is given.",
          "example": {
            "q": "If x + 1/x = 3, find x² + 1/x².",
            "steps": [
              "3² − 2 = 9 − 2."
            ],
            "answer": "7"
          }
        },
        {
          "name": "Roots of a quadratic",
          "formula": "For ax² + bx + c = 0: α + β = −b/a, αβ = c/a, discriminant D = b² − 4ac. Equal roots when D = 0, real roots when D ≥ 0.",
          "note": "The sum and the product answer most questions without ever finding α and β.",
          "example": {
            "q": "For 2x² − 7x + 3 = 0, find the sum and product of the roots.",
            "steps": [
              "Sum = −(−7)/2 = 3.5.",
              "Product = 3/2 = 1.5."
            ],
            "answer": "Sum 3.5, product 1.5"
          }
        },
        {
          "name": "Surds and rationalising",
          "formula": "√a × √b = √(ab) · 1/(√a + √b) = (√a − √b)/(a − b) · 1/(√a − √b) = (√a + √b)/(a − b)",
          "note": "Multiply by the conjugate — same terms, opposite sign — and the surd in the denominator disappears.",
          "example": {
            "q": "Rationalise 1/(√5 − √3).",
            "steps": [
              "Multiply above and below by (√5 + √3).",
              "(√5 + √3)/(5 − 3)."
            ],
            "answer": "(√5 + √3)/2"
          }
        },
        {
          "name": "Remainder and factor theorem",
          "formula": "The remainder when p(x) is divided by (x − a) is p(a). p(x) has (x − a) as a factor exactly when p(a) = 0.",
          "note": "Long division is never needed for a remainder question: substitute, and the answer falls out.",
          "example": {
            "q": "Find the remainder when x³ − 3x² + 4x − 5 is divided by (x − 2).",
            "steps": [
              "p(2) = 8 − 12 + 8 − 5."
            ],
            "answer": "−1"
          }
        },
        {
          "name": "Squares and cubes near a base",
          "formula": "(a + b)² = a² + 2ab + b² · (a + b)³ = a³ + 3a²b + 3ab² + b³, used with a = 100 or 1,000.",
          "note": "Pick the base nearest the number — 98 is (100 − 2), 1,002 is (1,000 + 2).",
          "example": {
            "q": "Find 98².",
            "steps": [
              "(100 − 2)² = 10,000 − 400 + 4."
            ],
            "answer": "9,604"
          }
        }
      ]
    },
    {
      "id": "combinatorics",
      "title": "Permutation, combination & probability",
      "eyebrow": "nPr · nCr · arrangements · dice and coins",
      "blurb": "Ask whether order matters before choosing the formula.",
      "formulas": [
        {
          "name": "Permutation",
          "formula": "nPr = n! / (n − r)!",
          "note": "Use when the order matters — seating, ranking, forming numbers. P is always larger than C for the same n and r.",
          "example": {
            "q": "In how many ways can 3 of 8 people be seated in 3 numbered chairs?",
            "steps": [
              "8P3 = 8 × 7 × 6."
            ],
            "answer": "336 ways"
          }
        },
        {
          "name": "Combination",
          "formula": "nCr = n! / [r!(n − r)!] · nCr = nC(n − r)",
          "note": "Use when order does not matter — committees, selections, handshakes. The symmetry nCr = nC(n−r) saves work when r is close to n.",
          "example": {
            "q": "How many 3-member committees can be formed from 8 people?",
            "steps": [
              "8C3 = (8 × 7 × 6)/(3 × 2 × 1) = 336/6."
            ],
            "answer": "56 committees"
          }
        },
        {
          "name": "Arrangements with repeated letters",
          "formula": "n! / (p! q! r! …)",
          "note": "Divide by the factorial of each letter's count. Letters that appear once contribute 1! and change nothing.",
          "example": {
            "q": "How many distinct arrangements does COMMITTEE have?",
            "steps": [
              "9 letters: M twice, T twice, E twice.",
              "9!/(2!2!2!) = 3,62,880/8."
            ],
            "answer": "45,360"
          }
        },
        {
          "name": "Circular arrangements",
          "formula": "(n − 1)! clockwise · (n − 1)!/2 if the necklace can be flipped",
          "note": "Fix one person to kill the rotation. Add a division by 2 only when mirror images count as the same — garlands and necklaces, not dinner tables.",
          "example": {
            "q": "In how many ways can 6 people sit around a round table?",
            "steps": [
              "(6 − 1)! = 5!"
            ],
            "answer": "120 ways"
          }
        },
        {
          "name": "Handshakes and diagonals",
          "formula": "handshakes = nC2 · diagonals of an n-gon = nC2 − n",
          "note": "Every pair shakes once, so it is a combination. Subtract the n sides from all pairs to leave the diagonals.",
          "example": {
            "q": "Handshakes among 10 people; diagonals of a regular octagon.",
            "steps": [
              "10C2 = 45.",
              "8C2 − 8 = 28 − 8."
            ],
            "answer": "45 handshakes; 20 diagonals"
          }
        },
        {
          "name": "Probability",
          "formula": "P(E) = favourable outcomes / total outcomes · P(not E) = 1 − P(E)",
          "note": "Count the total space once and carefully — 36 for two dice, 2<sup>n</sup> for n coins. The complement is faster whenever the question says 'at least one'.",
          "example": {
            "q": "Probability of a sum of 9 with two dice?",
            "steps": [
              "Favourable: (3,6), (4,5), (5,4), (6,3) → 4 outcomes.",
              "Total 36 → 4/36."
            ],
            "answer": "1/9"
          }
        },
        {
          "name": "Addition and multiplication rules",
          "formula": "P(A ∪ B) = P(A) + P(B) − P(A ∩ B) · independent: P(A ∩ B) = P(A) × P(B)",
          "note": "Subtract the overlap for 'or' unless the events are mutually exclusive. Multiply only for independent events — coin tosses, separate draws with replacement.",
          "example": {
            "q": "Probability of exactly 2 heads in 3 tosses of a fair coin?",
            "steps": [
              "Total 2<sup>3</sup> = 8 outcomes.",
              "Exactly 2 heads: HHT, HTH, THH → 3."
            ],
            "answer": "3/8"
          }
        },
        {
          "name": "At least one",
          "formula": "P(at least one) = 1 − P(none).",
          "note": "Whenever a question says “at least”, count the opposite. It is nearly always one multiplication instead of a sum of many cases.",
          "example": {
            "q": "Two dice are thrown. Find the probability of at least one six.",
            "steps": [
              "P(no six on either) = (5/6) × (5/6) = 25/36.",
              "1 − 25/36 = 11/36."
            ],
            "answer": "11/36"
          }
        },
        {
          "name": "Venn diagram — two sets",
          "formula": "n(A ∪ B) = n(A) + n(B) − n(A ∩ B) · neither = total − n(A ∪ B).",
          "note": "Subtracting the overlap once is what stops the “both” group being counted twice. “Only A” is n(A) − n(A ∩ B).",
          "example": {
            "q": "Of 40 students, 25 take maths, 20 physics and 10 both. How many take neither?",
            "steps": [
              "25 + 20 − 10 = 35 take at least one.",
              "40 − 35."
            ],
            "answer": "5 students"
          }
        },
        {
          "name": "Venn diagram — three sets",
          "formula": "n(A ∪ B ∪ C) = Σn(A) − Σn(pairs) + n(A ∩ B ∩ C).",
          "note": "Singles, minus pairs, plus the triple. The triple was added three times and subtracted three times, so it needs one more addition.",
          "example": {
            "q": "|A| = 30, |B| = 20, |C| = 25; pairs 10, 8, 6; all three 4. Find |A ∪ B ∪ C|.",
            "steps": [
              "30 + 20 + 25 = 75.",
              "75 − (10 + 8 + 6) = 51.",
              "51 + 4."
            ],
            "answer": "55"
          }
        }
      ]
    },
    {
      "id": "progression",
      "title": "Progressions & series",
      "eyebrow": "AP · GP · sums of powers",
      "blurb": "Spot the constant difference or the constant ratio, then apply one line.",
      "formulas": [
        {
          "name": "AP — nth term",
          "formula": "a<sub>n</sub> = a + (n − 1)d",
          "note": "d is the constant difference. Number of terms in a list: n = (last − first)/d + 1.",
          "example": {
            "q": "20th term of 7, 11, 15, …",
            "steps": [
              "a = 7, d = 4.",
              "7 + 19 × 4."
            ],
            "answer": "83"
          }
        },
        {
          "name": "AP — sum",
          "formula": "S<sub>n</sub> = n/2 [2a + (n − 1)d] = n/2 (first + last)",
          "note": "The second form is quicker whenever the last term is known. The average of an AP is the average of its first and last terms.",
          "example": {
            "q": "Sum of the first 20 terms of 7, 11, 15, …",
            "steps": [
              "20th term = 83.",
              "20/2 × (7 + 83) = 10 × 90."
            ],
            "answer": "900"
          }
        },
        {
          "name": "GP — nth term",
          "formula": "a<sub>n</sub> = a r<sup>n − 1</sup>",
          "note": "r is the constant ratio, found by dividing any term by the one before. A ratio between −1 and 1 makes the series shrink towards zero.",
          "example": {
            "q": "8th term of 3, 6, 12, …",
            "steps": [
              "a = 3, r = 2.",
              "3 × 2<sup>7</sup> = 3 × 128."
            ],
            "answer": "384"
          }
        },
        {
          "name": "GP — sum and infinite sum",
          "formula": "S<sub>n</sub> = a(r<sup>n</sup> − 1)/(r − 1), r ≠ 1 · S<sub>∞</sub> = a/(1 − r), |r| < 1",
          "note": "The infinite sum exists only when |r| < 1. For a repeating decimal, take a as the first block and r as 10 raised to minus the block length.",
          "example": {
            "q": "Sum of 3 + 6 + 12 + … to 8 terms, and of 1 + 1/3 + 1/9 + …",
            "steps": [
              "S<sub>8</sub> = 3(2<sup>8</sup> − 1)/(2 − 1) = 3 × 255.",
              "S<sub>∞</sub> = 1/(1 − 1/3) = 1 ÷ (2/3)."
            ],
            "answer": "765 and 3/2"
          }
        },
        {
          "name": "Sums of powers",
          "formula": "Σn = n(n + 1)/2 · Σn<sup>2</sup> = n(n + 1)(2n + 1)/6 · Σn<sup>3</sup> = [n(n + 1)/2]<sup>2</sup>",
          "note": "The sum of the first n cubes is the square of the sum of the first n numbers — a quick check when the numbers look wrong.",
          "example": {
            "q": "Sum of the squares of the first 10 natural numbers.",
            "steps": [
              "10 × 11 × 21/6 = 2,310/6."
            ],
            "answer": "385"
          }
        },
        {
          "name": "Sum of an arithmetic list of odd or even numbers",
          "formula": "first n odd numbers sum to n<sup>2</sup> · first n even numbers sum to n(n + 1)",
          "note": "A shortcut inside a shortcut: if the question asks for the sum of the first 15 odd numbers, it is 225 with no series written out.",
          "example": {
            "q": "Sum of the first 15 odd numbers, and of the first 10 even numbers.",
            "steps": [
              "15<sup>2</sup> = 225.",
              "10 × 11 = 110."
            ],
            "answer": "225 and 110"
          }
        },
        {
          "name": "AM, GM and HM",
          "formula": "For two positive numbers, GM² = AM × HM and AM ≥ GM ≥ HM, with equality only when the numbers are equal.",
          "note": "Gives you a free check: any average speed, any mean proportional. The GM is the geometric middle of AM and HM.",
          "example": {
            "q": "The AM of two numbers is 9 and their HM is 4. Find their GM.",
            "steps": [
              "GM² = 9 × 4 = 36.",
              "GM = √36."
            ],
            "answer": "6"
          }
        },
        {
          "name": "Number of terms in an AP",
          "formula": "n = (last − first) ÷ d + 1, where d is the common difference.",
          "note": "Add the 1 — the fencepost error that costs a mark in “how many multiples of 7 lie between …” questions.",
          "example": {
            "q": "How many terms are there in 7, 10, 13, …, 43?",
            "steps": [
              "(43 − 7) ÷ 3 + 1 = 12 + 1."
            ],
            "answer": "13 terms"
          }
        }
      ]
    },
    {
      "id": "geometry",
      "title": "Geometry",
      "eyebrow": "Angles · triangles · circles · sectors",
      "blurb": "The theorems that turn a diagram into one equation.",
      "formulas": [
        {
          "name": "Angle facts",
          "formula": "triangle = 180° · exterior angle = sum of the two interior opposites · polygon interior sum = (n − 2) × 180° · each interior angle of a regular n-gon = (n − 2)180°/n",
          "note": "Exterior angles of any convex polygon add to 360°, which is often the faster route to a regular polygon's angle.",
          "example": {
            "q": "Interior angle sum of an octagon, and one angle of a regular octagon.",
            "steps": [
              "(8 − 2) × 180 = 1,080.",
              "1,080/8."
            ],
            "answer": "1,080° and 135°"
          }
        },
        {
          "name": "Angles on parallel lines",
          "formula": "corresponding angles equal · alternate angles equal · co-interior angles add to 180°",
          "note": "Draw the transversal, mark the equal angles, and read the relation the question actually needs. Co-interior is the only supplementary pair.",
          "example": {
            "q": "Two parallel lines cut by a transversal; one co-interior angle is 65°. The other?",
            "steps": [
              "Co-interior angles are supplementary.",
              "180 − 65."
            ],
            "answer": "115°"
          }
        },
        {
          "name": "Area of a triangle",
          "formula": "A = ½ × base × height · Heron: A = √[s(s − a)(s − b)(s − c)], s = (a + b + c)/2 · equilateral: A = (√3/4)a<sup>2</sup>, height = (√3/2)a",
          "note": "Use Heron when all three sides are given and no height is. The equilateral formulas are worth knowing cold — CSAT uses them often.",
          "example": {
            "q": "Area of a triangle with sides 13, 14 and 15 cm.",
            "steps": [
              "s = 42/2 = 21.",
              "√(21 × 8 × 7 × 6) = √7,056."
            ],
            "answer": "84 cm²"
          }
        },
        {
          "name": "Pythagoras and triplets",
          "formula": "a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup> · triplets: (3,4,5) (5,12,13) (8,15,17) (7,24,25) (9,40,41)",
          "note": "Any multiple of a triplet is a triplet. Recognising one saves the square roots entirely.",
          "example": {
            "q": "A ladder 25 m long leans on a wall with its foot 7 m out. How high does it reach?",
            "steps": [
              "25<sup>2</sup> − 7<sup>2</sup> = 625 − 49 = 576.",
              "√576."
            ],
            "answer": "24 m"
          }
        },
        {
          "name": "Similar triangles",
          "formula": "sides in ratio k : 1 ⟹ areas in ratio k<sup>2</sup> : 1, volumes k<sup>3</sup> : 1",
          "note": "The area ratio is the square of the side ratio — the most-tested single fact in this topic. A basic-proportionality-theorem diagram splits the sides in the same ratio.",
          "example": {
            "q": "Two similar triangles have sides in the ratio 3 : 5. Ratio of their areas?",
            "steps": [
              "Areas scale as the square of the sides.",
              "3<sup>2</sup> : 5<sup>2</sup>."
            ],
            "answer": "9 : 25"
          }
        },
        {
          "name": "Circle theorems",
          "formula": "perpendicular from centre bisects a chord · tangent ⟂ radius · tangents from an external point are equal · angle in a semicircle = 90° · cyclic quadrilateral: opposite angles add to 180°",
          "note": "For a chord of length c at distance d from the centre: (c/2)<sup>2</sup> + d<sup>2</sup> = r<sup>2</sup>. The alternate segment theorem handles the angle between a tangent and a chord.",
          "example": {
            "q": "A chord of 16 cm in a circle of radius 10 cm. Distance of the chord from the centre?",
            "steps": [
              "Half-chord = 8.",
              "√(10<sup>2</sup> − 8<sup>2</sup>) = √36."
            ],
            "answer": "6 cm"
          }
        },
        {
          "name": "Sector, arc and segment",
          "formula": "arc = (θ/360) × 2πr · sector area = (θ/360) × πr<sup>2</sup> · segment = sector − triangle",
          "note": "θ is in degrees. The sector is a fraction of the whole circle, and the same fraction applies to both the arc and the area.",
          "example": {
            "q": "Arc length and area of a 90° sector of a circle with r = 7 cm.",
            "steps": [
              "(90/360) × 2 × 22/7 × 7 = 11.",
              "(1/4) × 22/7 × 49 = 154/4."
            ],
            "answer": "11 cm and 38.5 cm²"
          }
        },
        {
          "name": "Inradius, circumradius and the centroid",
          "formula": "r = A/s · R = abc/(4A) · centroid divides each median in 2 : 1",
          "note": "s is the semi-perimeter. The centroid is always twice as far from the vertex as from the midpoint of the opposite side.",
          "example": {
            "q": "Inradius of the 13–14–15 triangle, whose area is 84 cm².",
            "steps": [
              "s = 21.",
              "r = 84/21."
            ],
            "answer": "4 cm"
          }
        },
        {
          "name": "Angle bisector theorem",
          "formula": "In △ABC, if AD bisects ∠A and meets BC at D, then BD/DC = AB/AC.",
          "note": "The bisector divides the opposite side in the ratio of the two adjacent sides — a one-line answer when the sides are given.",
          "example": {
            "q": "AB = 6, AC = 9, BC = 15, AD bisects ∠A. Find BD and DC.",
            "steps": [
              "BD : DC = 6 : 9 = 2 : 3.",
              "2 parts + 3 parts = 15 → one part = 3."
            ],
            "answer": "BD = 6, DC = 9"
          }
        },
        {
          "name": "Median and Apollonius' theorem",
          "formula": "AB² + AC² = 2(AM² + BM²), where AM is the median to BC and BM = BC/2.",
          "note": "The fastest way to a median length without dropping an altitude.",
          "example": {
            "q": "AB = 7, AC = 9, BC = 8. Find the median AM.",
            "steps": [
              "AM² + 4² = (49 + 81)/2 = 65.",
              "AM² = 65 − 16 = 49."
            ],
            "answer": "AM = 7"
          }
        },
        {
          "name": "Cyclic quadrilateral",
          "formula": "Opposite angles of a cyclic quadrilateral add to 180°, and the exterior angle equals the interior opposite angle.",
          "note": "Any quadrilateral with all four corners on a circle is cyclic — look for the circle, not for the word.",
          "example": {
            "q": "ABCD is cyclic with ∠A = 70°. Find ∠C.",
            "steps": [
              "∠A + ∠C = 180°.",
              "180 − 70."
            ],
            "answer": "110°"
          }
        },
        {
          "name": "Tangent and secant (power of a point)",
          "formula": "From an external point P: PA² = PB × PC, where PA is the tangent and PBC a secant.",
          "note": "One equation, three unknowns — the question always gives two of them.",
          "example": {
            "q": "A tangent PA = 4 cm and a secant through P cuts the circle at B and C with PC = 8 cm. Find PB.",
            "steps": [
              "16 = PB × 8."
            ],
            "answer": "PB = 2 cm"
          }
        },
        {
          "name": "Similar triangles: sides, areas, volumes",
          "formula": "Sides in ratio a : b → areas in a² : b² → volumes in a³ : b³.",
          "note": "Never mix the powers. A map scaled 1 : 50 has areas scaled 1 : 2,500.",
          "example": {
            "q": "Two similar triangles have sides in the ratio 3 : 5. Find the ratio of their areas.",
            "steps": [
              "Areas are in the square of the side ratio.",
              "3² : 5²."
            ],
            "answer": "9 : 25"
          }
        }
      ]
    },
    {
      "id": "mensuration",
      "title": "Mensuration",
      "eyebrow": "2D areas · solids · surface area and volume",
      "blurb": "Perimeter is a line, area a square, volume a cube — check the units before you answer.",
      "formulas": [
        {
          "name": "Plane figures",
          "formula": "rectangle lb · square a<sup>2</sup> · parallelogram bh · rhombus ½d<sub>1</sub>d<sub>2</sub> · trapezium ½(a + b)h · circle πr<sup>2</sup>, circumference 2πr",
          "note": "In a rhombus the diagonals bisect at right angles, so each side is √[(d<sub>1</sub>/2)<sup>2</sup> + (d<sub>2</sub>/2)<sup>2</sup>]. Take π = 22/7 when the radius is a multiple of 7.",
          "example": {
            "q": "Area of a rhombus with diagonals 16 cm and 12 cm, and its side.",
            "steps": [
              "½ × 16 × 12 = 96.",
              "Side = √(8<sup>2</sup> + 6<sup>2</sup>) = √100."
            ],
            "answer": "96 cm²; side 10 cm"
          }
        },
        {
          "name": "Cube and cuboid",
          "formula": "cube: TSA 6a<sup>2</sup>, volume a<sup>3</sup>, diagonal a√3 · cuboid: TSA 2(lb + bh + hl), volume lbh, diagonal √(l<sup>2</sup> + b<sup>2</sup> + h<sup>2</sup>)",
          "note": "TSA includes the top and bottom; LSA (four walls) does not. Painting a room's walls means LSA plus the ceiling, and minus the doors.",
          "example": {
            "q": "For a cuboid 12 × 9 × 8 cm, find the volume, total surface area and diagonal.",
            "steps": [
              "V = 12 × 9 × 8 = 864.",
              "TSA = 2(108 + 72 + 96) = 2 × 276.",
              "Diagonal = √(144 + 81 + 64) = √289."
            ],
            "answer": "864 cm³, 552 cm², 17 cm"
          }
        },
        {
          "name": "Cylinder",
          "formula": "volume πr<sup>2</sup>h · CSA 2πrh · TSA 2πr(r + h)",
          "note": "A pipe or a well is CSA only — no lids. A closed drum is TSA. Read which one the question describes before computing.",
          "example": {
            "q": "Cylinder of radius 7 cm and height 10 cm: volume, CSA and TSA.",
            "steps": [
              "V = 22/7 × 49 × 10 = 1,540.",
              "CSA = 2 × 22/7 × 7 × 10 = 440.",
              "TSA = 440 + 2 × 154 = 748."
            ],
            "answer": "1,540 cm³, 440 cm², 748 cm²"
          }
        },
        {
          "name": "Cone",
          "formula": "l = √(r<sup>2</sup> + h<sup>2</sup>) · volume ⅓πr<sup>2</sup>h · CSA πrl · TSA πr(r + l)",
          "note": "l is the slant height, never the vertical height. A cone is exactly one-third of the cylinder with the same base and height.",
          "example": {
            "q": "Cone with r = 7 cm and h = 24 cm: slant height, volume, CSA.",
            "steps": [
              "l = √(49 + 576) = √625 = 25.",
              "V = ⅓ × 22/7 × 49 × 24 = 1,232.",
              "CSA = 22/7 × 7 × 25 = 550."
            ],
            "answer": "25 cm, 1,232 cm³, 550 cm²"
          }
        },
        {
          "name": "Sphere and hemisphere",
          "formula": "sphere: area 4πr<sup>2</sup>, volume (4/3)πr<sup>3</sup> · hemisphere: TSA 3πr<sup>2</sup>, volume (2/3)πr<sup>3</sup>",
          "note": "A hemisphere's TSA adds the flat circular face to the curved one: 2πr<sup>2</sup> + πr<sup>2</sup> = 3πr<sup>2</sup>.",
          "example": {
            "q": "Surface area and volume of a sphere of radius 21 cm.",
            "steps": [
              "4 × 22/7 × 441 = 5,544.",
              "(4/3) × 22/7 × 9,261 = 38,808."
            ],
            "answer": "5,544 cm² and 38,808 cm³"
          }
        },
        {
          "name": "Prism and pyramid",
          "formula": "prism: volume = base area × h · pyramid: volume = ⅓ × base area × h",
          "note": "For a prism the volume rule holds whatever the base — triangle, hexagon, anything. A pyramid is always one-third of the prism on the same base.",
          "example": {
            "q": "Volume of a triangular prism with base area 30 cm² and height 12 cm, and of a pyramid on the same base.",
            "steps": [
              "Prism: 30 × 12.",
              "Pyramid: ⅓ × 30 × 12."
            ],
            "answer": "360 cm³ and 120 cm³"
          }
        },
        {
          "name": "Frustum of a cone",
          "formula": "volume = ⅓πh(r<sub>1</sub><sup>2</sup> + r<sub>1</sub>r<sub>2</sub> + r<sub>2</sub><sup>2</sup>) · CSA = πl(r<sub>1</sub> + r<sub>2</sub>), l = √[h<sup>2</sup> + (r<sub>1</sub> − r<sub>2</sub>)<sup>2</sup>]",
          "note": "A bucket or a glass tumbler is a frustum. Setting r<sub>2</sub> = 0 collapses the formula back to a cone — a useful check.",
          "example": {
            "q": "A bucket has radii 21 cm and 14 cm and height 30 cm. Its volume?",
            "steps": [
              "r<sub>1</sub><sup>2</sup> + r<sub>1</sub>r<sub>2</sub> + r<sub>2</sub><sup>2</sup> = 441 + 294 + 196 = 931.",
              "⅓ × 22/7 × 30 × 931 = 220 × 133."
            ],
            "answer": "29,260 cm³ (about 29.3 litres)"
          }
        },
        {
          "name": "Regular polygons",
          "formula": "Each interior angle = (n − 2) × 180° ÷ n · area = ½ × perimeter × apothem.",
          "note": "The apothem is the centre-to-side distance; for a regular hexagon it is (√3/2) × side.",
          "example": {
            "q": "Find the area of a regular hexagon of side 6 cm.",
            "steps": [
              "Apothem = (√3/2) × 6 = 3√3.",
              "Perimeter = 36.",
              "Area = ½ × 36 × 3√3."
            ],
            "answer": "54√3 cm² (≈ 93.5 cm²)"
          }
        },
        {
          "name": "A painted cube cut into n³ cubes",
          "formula": "Three faces painted: 8 · two faces: 12(n − 2) · one face: 6(n − 2)² · none: (n − 2)³.",
          "note": "Corners, edges, faces, inside — in that order. It only works when n is a whole number of equal cuts per side.",
          "example": {
            "q": "A cube is cut into 64 equal cubes and the outside painted first. How many small cubes have exactly two painted faces?",
            "steps": [
              "64 = 4³, so n = 4.",
              "12(n − 2) = 12 × 2."
            ],
            "answer": "24 cubes"
          }
        },
        {
          "name": "Melting and recasting",
          "formula": "Volume in = volume out. Number of new solids = volume of the old solid ÷ volume of one new solid.",
          "note": "Only volume survives a recast; surface area always changes, and usually increases.",
          "example": {
            "q": "A sphere of radius 3 cm is melted into cones of radius 1 cm and height 4 cm. How many cones?",
            "steps": [
              "Sphere = (4/3)π × 27 = 36π.",
              "Cone = (1/3)π × 1² × 4 = 4π/3.",
              "36π ÷ (4π/3) = 36 × 3 ÷ 4."
            ],
            "answer": "27 cones"
          }
        },
        {
          "name": "Hollow cylinder (a pipe)",
          "formula": "Volume = π(R² − r²)h · curved surface = 2π(R + r)h, with R the outer and r the inner radius.",
          "note": "Subtract the bore from the solid, never the diameters. The same shape answers “volume of metal in a pipe”.",
          "example": {
            "q": "A pipe has outer radius 5 cm, inner radius 4 cm and length 10 cm. Find the volume of metal.",
            "steps": [
              "π(25 − 16) × 10 = π × 9 × 10."
            ],
            "answer": "90π cm³ (≈ 282.7 cm³)"
          }
        }
      ]
    },
    {
      "id": "trigonometry",
      "title": "Trigonometry & heights",
      "eyebrow": "Ratios · standard angles · identities · elevation",
      "blurb": "Six ratios, one table, and the two triangles everything is built from.",
      "formulas": [
        {
          "name": "The six ratios",
          "formula": "sin θ = opposite/hypotenuse · cos θ = adjacent/hypotenuse · tan θ = opposite/adjacent · cosec θ = 1/sin θ · sec θ = 1/cos θ · cot θ = 1/tan θ",
          "note": "“SOH-CAH-TOA”. In a right triangle the hypotenuse is opposite the right angle, never one of the other two.",
          "example": {
            "q": "In a right triangle, the opposite side is 3 and the hypotenuse 5. Find sin θ and tan θ.",
            "steps": [
              "sin θ = 3/5.",
              "Adjacent = √(25 − 9) = 4, so tan θ = 3/4."
            ],
            "answer": "sin θ = 0.6, tan θ = 0.75"
          }
        },
        {
          "name": "Standard angle table",
          "formula": "θ = 0°, 30°, 45°, 60°, 90°: sin = 0, ½, 1/√2, √3/2, 1 · cos = 1, √3/2, 1/√2, ½, 0 · tan = 0, 1/√3, 1, √3, ∞",
          "note": "sin climbs from 0 to 1 while cos falls from 1 to 0, and tan is sin ÷ cos. Learn one row and the rest follows.",
          "example": {
            "q": "Evaluate sin 30° cos 60° + cos 30° sin 60°.",
            "steps": [
              "= ½ × ½ + (√3/2) × (√3/2).",
              "= ¼ + ¾."
            ],
            "answer": "1 (it is sin 90°)"
          }
        },
        {
          "name": "Pythagorean identities",
          "formula": "sin²θ + cos²θ = 1 · 1 + tan²θ = sec²θ · 1 + cot²θ = cosec²θ",
          "note": "The first one is the definition, the other two are it divided by cos²θ and by sin²θ.",
          "example": {
            "q": "If sin θ = 3/5, find cos θ for an acute θ.",
            "steps": [
              "cos²θ = 1 − 9/25 = 16/25.",
              "cos θ = 4/5."
            ],
            "answer": "4/5"
          }
        },
        {
          "name": "Complementary angles",
          "formula": "sin(90° − θ) = cos θ · tan(90° − θ) = cot θ · sec(90° − θ) = cosec θ",
          "note": "Any sum that adds to 90° can be folded to a single ratio. Look for the pair before you expand anything.",
          "example": {
            "q": "Evaluate sin 20° ÷ cos 70°.",
            "steps": [
              "cos 70° = sin(90° − 70°) = sin 20°.",
              "sin 20° ÷ sin 20°."
            ],
            "answer": "1"
          }
        },
        {
          "name": "Angle of elevation and depression",
          "formula": "tan(elevation) = height ÷ horizontal distance. Depression is measured downward from the horizontal at the top, and equals the elevation from the other end.",
          "note": "Draw the horizontal line at the observer's eye, every time. The two angles are alternate angles between parallel horizontals.",
          "example": {
            "q": "From 40 m away, the top of a tower is seen at 45°. Find the height.",
            "steps": [
              "tan 45° = h ÷ 40 = 1."
            ],
            "answer": "40 m"
          }
        },
        {
          "name": "The two special triangles",
          "formula": "45°–45°–90°: sides 1 : 1 : √2 · 30°–60°–90°: sides 1 : √3 : 2 (opposite 30°, 60°, 90°).",
          "note": "Half an equilateral triangle is the second one; half a square is the first. Most height questions are one of these.",
          "example": {
            "q": "A ladder makes 60° with the ground and its foot is 5 m from the wall. Find its length.",
            "steps": [
              "cos 60° = 5 ÷ L = ½.",
              "L = 10."
            ],
            "answer": "10 m"
          }
        },
        {
          "name": "Two observations from one point",
          "formula": "If the angles of elevation from two points d apart are α and β, the height is h = d × tan α × tan β ÷ (tan β − tan α), with β the nearer, steeper angle.",
          "note": "Or solve the two right triangles separately — usually safer, and the algebra is the same.",
          "example": {
            "q": "From two points 20 m apart in line with a tower, the elevations are 30° and 60°. Find the height.",
            "steps": [
              "h = 20 × (1/√3) × √3 ÷ (√3 − 1/√3).",
              "= 20 ÷ (2/√3) = 10√3."
            ],
            "answer": "10√3 m (≈ 17.3 m)"
          }
        }
      ]
    },
    {
      "id": "coordinate-geometry",
      "title": "Coordinate geometry",
      "eyebrow": "Distance · midpoint · slope · line and circle",
      "blurb": "A handful of formulas that turn a diagram into two numbers.",
      "formulas": [
        {
          "name": "Distance and midpoint",
          "formula": "Distance = √((x₂ − x₁)² + (y₂ − y₁)²) · midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2)",
          "note": "The distance formula is Pythagoras with the axes as the two legs. Check for a Pythagorean triple before squaring anything.",
          "example": {
            "q": "Find the distance between (1, 2) and (4, 6).",
            "steps": [
              "√(3² + 4²) = √25."
            ],
            "answer": "5 units"
          }
        },
        {
          "name": "Section formula",
          "formula": "The point dividing AB in the ratio m : n internally is ((mx₂ + nx₁)/(m + n), (my₂ + ny₁)/(m + n)).",
          "note": "The ratio is measured from A, so m multiplies B's coordinates. Reversing that is the classic slip.",
          "example": {
            "q": "Find the point dividing (2, 3) and (8, 9) in the ratio 1 : 2.",
            "steps": [
              "x = (1×8 + 2×2)/3 = 12/3 = 4.",
              "y = (1×9 + 2×3)/3 = 15/3 = 5."
            ],
            "answer": "(4, 5)"
          }
        },
        {
          "name": "Slope, parallel and perpendicular",
          "formula": "m = (y₂ − y₁)/(x₂ − x₁). Parallel lines: m₁ = m₂. Perpendicular: m₁ × m₂ = −1.",
          "note": "A vertical line has no slope; a horizontal one has slope 0. Say so rather than dividing by zero.",
          "example": {
            "q": "Find the slope perpendicular to the line through (1, 2) and (3, 6).",
            "steps": [
              "m = (6 − 2)/(3 − 1) = 2.",
              "Perpendicular slope = −1/2."
            ],
            "answer": "−½"
          }
        },
        {
          "name": "Equations of a line",
          "formula": "y = mx + c · y − y₁ = m(x − x₁) · x/a + y/b = 1 (intercepts a and b) · ax + by + c = 0 has slope −a/b.",
          "note": "Pick the form the question hands you: two points → slope first; two intercepts → the intercept form.",
          "example": {
            "q": "Find the equation of the line with x-intercept 3 and y-intercept 6.",
            "steps": [
              "x/3 + y/6 = 1.",
              "Multiply by 6: 2x + y = 6."
            ],
            "answer": "2x + y = 6"
          }
        },
        {
          "name": "Area of a triangle from its vertices",
          "formula": "Area = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|. Zero means the three points are collinear.",
          "note": "The absolute value matters: the formula returns a signed area, and the sign only tells you the order of the vertices.",
          "example": {
            "q": "Find the area of the triangle (0, 0), (4, 0), (0, 3).",
            "steps": [
              "½ |0(0 − 3) + 4(3 − 0) + 0(0 − 0)|.",
              "½ × 12."
            ],
            "answer": "6 square units"
          }
        },
        {
          "name": "Distance from a point to a line",
          "formula": "Distance = |ax₁ + by₁ + c| ÷ √(a² + b²), for the line ax + by + c = 0.",
          "note": "The perpendicular distance — the same number as the altitude of a triangle on that base.",
          "example": {
            "q": "Find the distance from (0, 0) to 3x + 4y − 10 = 0.",
            "steps": [
              "|−10| ÷ √(9 + 16) = 10 ÷ 5."
            ],
            "answer": "2 units"
          }
        },
        {
          "name": "The circle",
          "formula": "(x − h)² + (y − k)² = r² has centre (h, k) and radius r. x² + y² + 2gx + 2fy + c = 0 has centre (−g, −f) and radius √(g² + f² − c).",
          "note": "Halve the x and y coefficients and flip the signs. The radius must be real, so g² + f² ≥ c.",
          "example": {
            "q": "Find the centre and radius of x² + y² − 6x + 8y − 11 = 0.",
            "steps": [
              "g = −3, f = 4, c = −11.",
              "Centre (3, −4); radius = √(9 + 16 + 11) = √36."
            ],
            "answer": "Centre (3, −4), radius 6"
          }
        }
      ]
    },
    {
      "id": "data",
      "title": "Data interpretation & statistics",
      "eyebrow": "Averages · pie angles · growth rates",
      "blurb": "In a DI set, read the units and the base year before doing any arithmetic.",
      "formulas": [
        {
          "name": "Mean, median, mode",
          "formula": "mean = sum/count · median = middle value of the sorted list (mean of the two middles if the count is even) · mode = the most frequent value",
          "note": "Sort before finding the median — the commonest error in this topic. A single outlier moves the mean far more than the median.",
          "example": {
            "q": "Find the median of 4, 9, 2, 7, 12, 5, 8, 15.",
            "steps": [
              "Sorted: 2, 4, 5, 7, 8, 9, 12, 15.",
              "Eight values, so average the 4th and 5th: (7 + 8)/2."
            ],
            "answer": "7.5"
          }
        },
        {
          "name": "Pie chart angles",
          "formula": "angle = (value / total) × 360° · value = (angle/360) × total",
          "note": "Convert the percentages straight to degrees: 25% is 90°, 12.5% is 45°, 5% is 18°, 1% is 3.6°. No need to find the total at all.",
          "example": {
            "q": "In a ₹72,000 budget, a 12.5% head appears as what angle, and how many rupees?",
            "steps": [
              "12.5% × 360 = 45°.",
              "12.5% of 72,000 = 9,000."
            ],
            "answer": "45° and ₹9,000"
          }
        },
        {
          "name": "Percentage change between two years",
          "formula": "change % = (new − old)/old × 100 · percentage points = new% − old%",
          "note": "A share that moves from 20% to 25% has risen 5 percentage points but 25 percent. CSAT sets this trap deliberately.",
          "example": {
            "q": "Exports go from 250 to 400 crore. Percent rise?",
            "steps": [
              "Change = 150.",
              "150/250 × 100."
            ],
            "answer": "60%"
          }
        },
        {
          "name": "Growth over several years",
          "formula": "total growth = (final/initial − 1) × 100 · per-year (CAGR) = [(final/initial)<sup>1/n</sup> − 1] × 100",
          "note": "For equal yearly rates use the CAGR form. When the options are far apart, the total growth divided by n is a good enough estimate.",
          "example": {
            "q": "A value grows from 1,000 to 1,331 in 3 years. Find the yearly rate.",
            "steps": [
              "1,331/1,000 = 1.331.",
              "∛1.331 = 1.1."
            ],
            "answer": "10% a year"
          }
        },
        {
          "name": "Ratio between two rows",
          "formula": "compare by dividing, then scale both sides to the smaller figure",
          "note": "In a table question, take the smaller value to 1 rather than hunting for a common factor. Expressing a ratio as 'x times' is often the fastest elimination.",
          "example": {
            "q": "State A spends 480 crore, state B 320 crore. Ratio and how many times?",
            "steps": [
              "480/320 = 1.5.",
              "So A is 1.5 times B, i.e. 3 : 2."
            ],
            "answer": "3 : 2, A spending 1.5 times B"
          }
        },
        {
          "name": "Weighted average from a table",
          "formula": "overall average = Σ(group average × group size) / Σ(group size)",
          "note": "Never average the printed averages. Multiply back by the counts, add, then divide by the total count.",
          "example": {
            "q": "Three districts with literacy 60% (population 2 lakh), 70% (3 lakh) and 80% (5 lakh). Overall literacy?",
            "steps": [
              "60×2 + 70×3 + 80×5 = 120 + 210 + 400 = 730.",
              "730/10 lakh."
            ],
            "answer": "73%"
          }
        },
        {
          "name": "Median of grouped data",
          "formula": "Median = L + [(N/2 − cf) ÷ f] × h, where L is the lower edge of the median class, cf the cumulative frequency before it, f its frequency and h the class width.",
          "note": "Find the median class first: the class where the running total passes N/2.",
          "example": {
            "q": "N = 50, median class 40–50 with f = 12 and cf before it = 18, h = 10. Find the median.",
            "steps": [
              "N/2 = 25; the median class holds items 19 to 30.",
              "40 + [(25 − 18) ÷ 12] × 10 = 40 + 7 × 10 ÷ 12."
            ],
            "answer": "≈ 45.83"
          }
        },
        {
          "name": "Mode of grouped data",
          "formula": "Mode = L + [(f<sub>1</sub> − f<sub>0</sub>) ÷ (2f<sub>1</sub> − f<sub>0</sub> − f<sub>2</sub>)] × h.",
          "note": "f₁ is the modal class, f₀ the class before and f₂ the class after. The modal class is the one with the highest frequency.",
          "example": {
            "q": "Modal class 65–75 with f₀ = 30, f₁ = 40, f₂ = 34, h = 10. Find the mode.",
            "steps": [
              "(40 − 30) ÷ (80 − 30 − 34) = 10 ÷ 16.",
              "65 + (10 ÷ 16) × 10 = 65 + 6.25."
            ],
            "answer": "71.25"
          }
        },
        {
          "name": "Combined mean of two groups",
          "formula": "Combined mean = (n<sub>1</sub>x̄<sub>1</sub> + n<sub>2</sub>x̄<sub>2</sub>) ÷ (n<sub>1</sub> + n<sub>2</sub>).",
          "note": "Weight by the number in each group, not by the averages. This is the weighted-average rule wearing a different hat.",
          "example": {
            "q": "20 students average 60 marks, 30 average 70. Find the combined average.",
            "steps": [
              "(20 × 60 + 30 × 70) ÷ 50.",
              "(1,200 + 2,100) ÷ 50 = 3,300 ÷ 50."
            ],
            "answer": "66 marks"
          }
        }
      ]
    },
    {
      "id": "clocks",
      "title": "Clocks & calendars",
      "eyebrow": "Hand angles · odd days · leap years",
      "blurb": "Two formulas and one counting rule cover almost every question here.",
      "formulas": [
        {
          "name": "Angle between the hands",
          "formula": "angle = |30H − 5.5M|",
          "note": "H is the hour (use the printed hour, not a fractional one) and M the minutes. If the result is over 180°, subtract it from 360° to get the smaller angle.",
          "example": {
            "q": "Angle between the hands at 3:40.",
            "steps": [
              "|30 × 3 − 5.5 × 40| = |90 − 220| = 130.",
              "130 < 180, so this is the smaller angle."
            ],
            "answer": "130°"
          }
        },
        {
          "name": "Coincidence, opposition, right angles",
          "formula": "hands coincide every 65 5/11 min (11 times in 12 h) · opposite every 65 5/11 min (11 times in 12 h) · at right angles twice every 65 5/11 min (22 times a day)",
          "note": "The hands do not meet once an hour because the hour hand keeps moving. Over 12 hours that loses one meeting, which is why the count is 11 and not 12.",
          "example": {
            "q": "How many times do the hands of a clock coincide in a day?",
            "steps": [
              "11 times in 12 hours.",
              "× 2 for 24 hours."
            ],
            "answer": "22 times"
          }
        },
        {
          "name": "Clock gaining or losing time",
          "formula": "gain/loss per day = (minutes gained per true hour − 60) × 24",
          "note": "A clock that gains 5 minutes a day shows 24 h 5 min when 24 true hours pass. To find when it next shows the right time, divide the gap into 12 hours.",
          "example": {
            "q": "A clock gains 5 minutes a day. In how many days will it again show the correct time?",
            "steps": [
              "It must gain 12 hours = 720 minutes.",
              "720 ÷ 5."
            ],
            "answer": "144 days"
          }
        },
        {
          "name": "Odd days",
          "formula": "ordinary year = 1 odd day · leap year = 2 · 100 years = 5 · 200 years = 3 · 300 years = 1 · 400 years = 0",
          "note": "Add the odd days of the years before the date, plus the day of the year within it, then take the remainder on division by 7. 0 is Sunday, 1 Monday, and so on.",
          "example": {
            "q": "What day of the week was 15 August 1947?",
            "steps": [
              "1946 years = 4 × 400 + 3 × 100 + 46 years.",
              "Odd days: 0 + 3 + (46 years = 11 leap + 35 ordinary → 11×2 + 35 = 57 → 1) = 4.",
              "Days in 1947 up to 15 August: 31+28+31+30+31+30+31+15 = 227 → 3 odd days.",
              "Total 4 + 3 = 7 → 0 odd days."
            ],
            "answer": "Friday"
          }
        },
        {
          "name": "Leap years",
          "formula": "divisible by 4, except centuries — a century is a leap year only if divisible by 400",
          "note": "1900 is not a leap year, 2000 is. February in a leap year has 29 days, which is where the second odd day comes from.",
          "example": {
            "q": "Which of 1700, 1800, 1900 and 2000 are leap years?",
            "steps": [
              "All four are centuries, so test by 400.",
              "Only 2000 ÷ 400 = 5 exactly."
            ],
            "answer": "Only 2000"
          }
        },
        {
          "name": "Odd days in a year",
          "formula": "An ordinary year has 365 days = 52 weeks + <b>1 odd day</b>; a leap year has 2 odd days. The weekday moves forward by that many days each year.",
          "note": "Leap years are those divisible by 4, except centuries, which need 400.",
          "example": {
            "q": "1 January 2024 was a Monday. What was 1 January 2025?",
            "steps": [
              "2024 is a leap year → 2 odd days.",
              "Monday + 2."
            ],
            "answer": "Wednesday"
          }
        },
        {
          "name": "Days in a month, without a calendar",
          "formula": "Knuckle rule: 31 days — Jan, Mar, May, Jul, Aug, Oct, Dec; 30 — Apr, Jun, Sep, Nov; February 28 or 29.",
          "note": "The month code for “first weekday” questions: shift by (days in the month) mod 7, i.e. 3 for a 31-day month and 2 for a 30-day month.",
          "example": {
            "q": "1 March 2024 was a Friday. What was 1 April 2024?",
            "steps": [
              "March has 31 days → 31 mod 7 = 3 odd days.",
              "Friday + 3."
            ],
            "answer": "Monday"
          }
        }
      ]
    }
  ]
};
