"""New formula content, merged into data/math-data.js by tools/build_formulas.py."""

# Additions to existing topics: topic id -> list of formulas.
ADD = {
    "number-system": [
        {
            "name": "Divisibility by 7",
            "formula": "Double the last digit, subtract it from the rest, and repeat. If the result is a multiple of 7 (or 0), so is the number.",
            "note": "The one test with no shortcut. Two rounds are almost always enough — after that the number is small enough to divide outright.",
            "example": {
                "q": "Is 4,83,462 divisible by 7?",
                "steps": [
                    "Drop the 2: 48,346, then 48,346 − 2 × 2 = 48,342.",
                    "Again: 4,834 − 2 × 2 = 4,830.",
                    "Again: 483 − 0 = 483, and 483 = 7 × 69.",
                ],
                "answer": "Yes — 4,83,462 ÷ 7 = 69,066.",
            },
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
                    "5,72,572 ÷ 13 = 44,044.",
                ],
                "answer": "Yes.",
            },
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
                    "4,183 → 4 + 1 + 8 + 3 = 16 → 7. Roots agree.",
                ],
                "answer": "The product is correct.",
            },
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
                    "3,844: digital root 3 + 8 + 4 + 4 = 19 → 1, allowed; and 62² = 3,844.",
                ],
                "answer": "3,844 = 62².",
            },
        },
    ],
    "percentage": [
        {
            "name": "The fraction table",
            "formula": "½ = 50% · ⅓ = 33⅓% · ¼ = 25% · ⅕ = 20% · ⅙ = 16⅔% · ⅛ = 12.5% · ⅑ = 11⅑% · ⅒ = 10% · ⅞ = 87.5% · ⅜ = 37.5% · ⅝ = 62.5% · ⅐ = 14²⁄₇% · ⅐ × 2 = 28⁴⁄₇%",
            "note": "Learn this table once and half the percentage questions stop being arithmetic. A percentage is a fraction with 100 on the bottom — nothing more.",
            "example": {
                "q": "What is 37.5% of 96?",
                "steps": [
                    "37.5% = ⅜.",
                    "⅜ × 96 = 3 × 12.",
                ],
                "answer": "36",
            },
        },
        {
            "name": "Percentage points vs per cent",
            "formula": "A change from 40% to 50% is <b>10 percentage points</b> but a <b>25% increase</b>: 10 ÷ 40 × 100.",
            "note": "The commonest trap in a data-interpretation set. “Share rose by 10%” and “share rose by 10 percentage points” are different claims.",
            "example": {
                "q": "A party's vote share falls from 45% to 36%. By what per cent did its share fall?",
                "steps": [
                    "Fall = 45 − 36 = 9 percentage points.",
                    "As a percentage of the starting share: 9 ÷ 45 × 100.",
                ],
                "answer": "20% fall (9 percentage points).",
            },
        },
        {
            "name": "Working backwards through a change",
            "formula": "Original = New ÷ (1 ± r/100). After a rise of r%, divide; after a fall, divide by (1 − r/100).",
            "note": "Never subtract the percentage from the new value. The percentage was taken on the old base, so you must undo it by division.",
            "example": {
                "q": "After a 20% rise a salary is ₹7,200. What was it?",
                "steps": [
                    "7,200 = Original × 1.2.",
                    "Original = 7,200 ÷ 1.2 = 72,000 ÷ 12.",
                ],
                "answer": "₹6,000",
            },
        },
    ],
    "ratio": [
        {
            "name": "Componendo and dividendo",
            "formula": "If a/b = c/d, then (a + b)/(a − b) = (c + d)/(c − d) — provided the denominators are not zero.",
            "note": "Turns a ratio equation into one with a single fraction on each side, which is often all an algebra question needs.",
            "example": {
                "q": "If x/y = 5/3, find (x + y)/(x − y).",
                "steps": [
                    "(5 + 3)/(5 − 3) = 8/2.",
                ],
                "answer": "4",
            },
        },
        {
            "name": "Ages: the difference never changes",
            "formula": "If the present ages are a and b, then after t years they are a + t and b + t, and (a + t) − (b + t) = a − b.",
            "note": "Write the age equation in t alone, with the gap as a constant. Most age questions then solve in one line.",
            "example": {
                "q": "A father is 40 and his son 10. In how many years will the father be twice the son?",
                "steps": [
                    "40 + t = 2(10 + t).",
                    "40 + t = 20 + 2t → t = 20.",
                ],
                "answer": "20 years (then 60 and 30).",
            },
        },
        {
            "name": "Partnership: capital × time",
            "formula": "Profit share ∝ capital × months invested. For A and B: P<sub>A</sub> : P<sub>B</sub> = C<sub>A</sub>t<sub>A</sub> : C<sub>B</sub>t<sub>B</sub>.",
            "note": "Money put in for twice as long earns twice as much. When a partner joins late or withdraws, multiply each capital by the months it actually stayed.",
            "example": {
                "q": "A invests ₹5,000 for 12 months, B ₹8,000 for 6 months. Profit is ₹9,000. Find A's share.",
                "steps": [
                    "A : B = 5,000 × 12 : 8,000 × 6 = 60,000 : 48,000 = 5 : 4.",
                    "A's share = 5/9 × 9,000.",
                ],
                "answer": "₹5,000",
            },
        },
    ],
    "average": [
        {
            "name": "Average of consecutive numbers",
            "formula": "Average = (first + last) ÷ 2, for any run of equally spaced numbers.",
            "note": "The middle term, when there is one. Saves adding fifteen numbers in a DI question.",
            "example": {
                "q": "Average of 5, 6, 7, …, 25.",
                "steps": [
                    "(5 + 25) ÷ 2 = 30 ÷ 2.",
                ],
                "answer": "15",
            },
        },
        {
            "name": "Average after adding or removing one value",
            "formula": "New average = (n × old average ± x) ÷ (n ± 1).",
            "note": "Keep the total, not the average, as the working quantity: an average is only ever a sum divided by a count.",
            "example": {
                "q": "The average of 10 numbers is 20. A number 31 is added. Find the new average.",
                "steps": [
                    "Total = 10 × 20 = 200.",
                    "New total = 200 + 31 = 231 over 11 numbers.",
                ],
                "answer": "21",
            },
        },
        {
            "name": "Average of the first n natural numbers",
            "formula": "Average = (n + 1) ÷ 2 · Sum = n(n + 1) ÷ 2 · Average of the first n odd numbers = n.",
            "note": "Three results that come up as one-liners. The sum is worth remembering on its own.",
            "example": {
                "q": "Average of the first 20 natural numbers.",
                "steps": [
                    "(20 + 1) ÷ 2 = 21 ÷ 2.",
                ],
                "answer": "10.5",
            },
        },
    ],
    "profit-loss": [
        {
            "name": "Buy x, get y free",
            "formula": "Discount % = y ÷ (x + y) × 100.",
            "note": "The free item is not a discount on the price you pay — you carry home x + y items for the price of x.",
            "example": {
                "q": "“Buy 4, get 1 free.” What is the effective discount?",
                "steps": [
                    "1 ÷ (4 + 1) × 100 = 1 ÷ 5 × 100.",
                ],
                "answer": "20%",
            },
        },
        {
            "name": "Profit given as a share of SP",
            "formula": "If profit is p% of SP, then profit on CP = p ÷ (100 − p) × 100.",
            "note": "Profit is normally counted on cost. When a question counts it on the selling price, the base is bigger, so the answer is always larger than p.",
            "example": {
                "q": "A profit of 20% on the selling price is what per cent on the cost?",
                "steps": [
                    "20 ÷ (100 − 20) × 100 = 20 ÷ 80 × 100.",
                ],
                "answer": "25%",
            },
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
                    "Profit = 50 on 400 → 50 ÷ 400 × 100.",
                ],
                "answer": "12.5%",
            },
        },
    ],
    "interest": [
        {
            "name": "Simple interest with a changing rate",
            "formula": "SI = P × (r<sub>1</sub>t<sub>1</sub> + r<sub>2</sub>t<sub>2</sub> + …) ÷ 100.",
            "note": "Simple interest is linear, so each stretch of time can be priced on its own and added. Compound interest cannot be handled this way.",
            "example": {
                "q": "₹10,000 at 5% for 2 years, then 6% for 3 years. Find the total simple interest.",
                "steps": [
                    "10,000 × (5 × 2 + 6 × 3) ÷ 100.",
                    "= 10,000 × 28 ÷ 100.",
                ],
                "answer": "₹2,800",
            },
        },
        {
            "name": "Effective annual rate",
            "formula": "If r% a year is compounded n times a year, the effective annual rate is (1 + r/100n)<sup>n</sup> − 1.",
            "note": "More frequent compounding raises the real rate — half-yearly 10% is 10.25% a year, not 10%.",
            "example": {
                "q": "10% a year compounded half-yearly. Find the effective annual rate.",
                "steps": [
                    "(1 + 0.05)² − 1 = 1.1025 − 1.",
                ],
                "answer": "10.25%",
            },
        },
        {
            "name": "Growth and depreciation",
            "formula": "Value after n years = P(1 + r/100)<sup>n</sup> for growth, P(1 − r/100)<sup>n</sup> for depreciation.",
            "note": "The same compound formula, applied to population, a machine or a town's traffic. A fall is just a negative rate.",
            "example": {
                "q": "A town of 8,000 grows 5% a year. Population after 2 years?",
                "steps": [
                    "8,000 × 1.05² = 8,000 × 1.1025.",
                ],
                "answer": "8,820",
            },
        },
    ],
    "speed": [
        {
            "name": "Average speed over two equal distances",
            "formula": "Average speed = 2xy ÷ (x + y), for the same distance covered at x and at y.",
            "note": "Not the average of the two speeds. The harmonic mean is always smaller, because you spend longer at the slower speed.",
            "example": {
                "q": "A car does a journey at 40 km/h and returns at 60 km/h. Find the average speed.",
                "steps": [
                    "2 × 40 × 60 ÷ (40 + 60).",
                    "= 4,800 ÷ 100.",
                ],
                "answer": "48 km/h",
            },
        },
        {
            "name": "Speeds in ratio, times in inverse ratio",
            "formula": "Same distance: v<sub>1</sub> : v<sub>2</sub> = t<sub>2</sub> : t<sub>1</sub>.",
            "note": "If a question gives you a speed ratio and a time difference, the times are in the reverse ratio — add the parts to get the difference.",
            "example": {
                "q": "Two trains cover the same route at speeds in the ratio 3 : 4. Find the ratio of their times.",
                "steps": [
                    "Times are in the inverse ratio 4 : 3.",
                    "Check: 4 parts at 3 km/h covers the same as 3 parts at 4 km/h.",
                ],
                "answer": "4 : 3",
            },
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
                    "300 ÷ 5.",
                ],
                "answer": "60 seconds",
            },
        },
    ],
    "work": [
        {
            "name": "Pipes with a leak",
            "formula": "1/t<sub>net</sub> = 1/t<sub>fill</sub> − 1/t<sub>leak</sub>.",
            "note": "The leak is a worker doing negative work. Keep every rate in “tank per hour”, never in hours.",
            "example": {
                "q": "A pipe fills a tank in 6 h; a leak empties it in 9 h. With both open, when is it full?",
                "steps": [
                    "1/6 − 1/9 = (3 − 2)/18 = 1/18.",
                    "The rate is 1/18 of the tank per hour.",
                ],
                "answer": "18 hours",
            },
        },
        {
            "name": "Wages follow work, not hours",
            "formula": "A worker's share = (work done by them ÷ total work) × total wages, where work done = rate × time.",
            "note": "In a wages question, first fix each person's rate, then multiply by the days actually worked.",
            "example": {
                "q": "A does ⅓ of a job and B the rest; the job pays ₹1,200. Find A's share.",
                "steps": [
                    "A did ⅓ of the work.",
                    "⅓ × 1,200.",
                ],
                "answer": "₹400",
            },
        },
    ],
    "combinatorics": [
        {
            "name": "At least one",
            "formula": "P(at least one) = 1 − P(none).",
            "note": "Whenever a question says “at least”, count the opposite. It is nearly always one multiplication instead of a sum of many cases.",
            "example": {
                "q": "Two dice are thrown. Find the probability of at least one six.",
                "steps": [
                    "P(no six on either) = (5/6) × (5/6) = 25/36.",
                    "1 − 25/36 = 11/36.",
                ],
                "answer": "11/36",
            },
        },
        {
            "name": "Venn diagram — two sets",
            "formula": "n(A ∪ B) = n(A) + n(B) − n(A ∩ B) · neither = total − n(A ∪ B).",
            "note": "Subtracting the overlap once is what stops the “both” group being counted twice. “Only A” is n(A) − n(A ∩ B).",
            "example": {
                "q": "Of 40 students, 25 take maths, 20 physics and 10 both. How many take neither?",
                "steps": [
                    "25 + 20 − 10 = 35 take at least one.",
                    "40 − 35.",
                ],
                "answer": "5 students",
            },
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
                    "51 + 4.",
                ],
                "answer": "55",
            },
        },
    ],
    "progression": [
        {
            "name": "AM, GM and HM",
            "formula": "For two positive numbers, GM² = AM × HM and AM ≥ GM ≥ HM, with equality only when the numbers are equal.",
            "note": "Gives you a free check: any average speed, any mean proportional. The GM is the geometric middle of AM and HM.",
            "example": {
                "q": "The AM of two numbers is 9 and their HM is 4. Find their GM.",
                "steps": [
                    "GM² = 9 × 4 = 36.",
                    "GM = √36.",
                ],
                "answer": "6",
            },
        },
        {
            "name": "Number of terms in an AP",
            "formula": "n = (last − first) ÷ d + 1, where d is the common difference.",
            "note": "Add the 1 — the fencepost error that costs a mark in “how many multiples of 7 lie between …” questions.",
            "example": {
                "q": "How many terms are there in 7, 10, 13, …, 43?",
                "steps": [
                    "(43 − 7) ÷ 3 + 1 = 12 + 1.",
                ],
                "answer": "13 terms",
            },
        },
    ],
    "geometry": [
        {
            "name": "Angle bisector theorem",
            "formula": "In △ABC, if AD bisects ∠A and meets BC at D, then BD/DC = AB/AC.",
            "note": "The bisector divides the opposite side in the ratio of the two adjacent sides — a one-line answer when the sides are given.",
            "example": {
                "q": "AB = 6, AC = 9, BC = 15, AD bisects ∠A. Find BD and DC.",
                "steps": [
                    "BD : DC = 6 : 9 = 2 : 3.",
                    "2 parts + 3 parts = 15 → one part = 3.",
                ],
                "answer": "BD = 6, DC = 9",
            },
        },
        {
            "name": "Median and Apollonius' theorem",
            "formula": "AB² + AC² = 2(AM² + BM²), where AM is the median to BC and BM = BC/2.",
            "note": "The fastest way to a median length without dropping an altitude.",
            "example": {
                "q": "AB = 7, AC = 9, BC = 8. Find the median AM.",
                "steps": [
                    "AM² + 4² = (49 + 81)/2 = 65.",
                    "AM² = 65 − 16 = 49.",
                ],
                "answer": "AM = 7",
            },
        },
        {
            "name": "Cyclic quadrilateral",
            "formula": "Opposite angles of a cyclic quadrilateral add to 180°, and the exterior angle equals the interior opposite angle.",
            "note": "Any quadrilateral with all four corners on a circle is cyclic — look for the circle, not for the word.",
            "example": {
                "q": "ABCD is cyclic with ∠A = 70°. Find ∠C.",
                "steps": [
                    "∠A + ∠C = 180°.",
                    "180 − 70.",
                ],
                "answer": "110°",
            },
        },
        {
            "name": "Tangent and secant (power of a point)",
            "formula": "From an external point P: PA² = PB × PC, where PA is the tangent and PBC a secant.",
            "note": "One equation, three unknowns — the question always gives two of them.",
            "example": {
                "q": "A tangent PA = 4 cm and a secant through P cuts the circle at B and C with PC = 8 cm. Find PB.",
                "steps": [
                    "16 = PB × 8.",
                ],
                "answer": "PB = 2 cm",
            },
        },
        {
            "name": "Similar triangles: sides, areas, volumes",
            "formula": "Sides in ratio a : b → areas in a² : b² → volumes in a³ : b³.",
            "note": "Never mix the powers. A map scaled 1 : 50 has areas scaled 1 : 2,500.",
            "example": {
                "q": "Two similar triangles have sides in the ratio 3 : 5. Find the ratio of their areas.",
                "steps": [
                    "Areas are in the square of the side ratio.",
                    "3² : 5².",
                ],
                "answer": "9 : 25",
            },
        },
    ],
    "mensuration": [
        {
            "name": "Regular polygons",
            "formula": "Each interior angle = (n − 2) × 180° ÷ n · area = ½ × perimeter × apothem.",
            "note": "The apothem is the centre-to-side distance; for a regular hexagon it is (√3/2) × side.",
            "example": {
                "q": "Find the area of a regular hexagon of side 6 cm.",
                "steps": [
                    "Apothem = (√3/2) × 6 = 3√3.",
                    "Perimeter = 36.",
                    "Area = ½ × 36 × 3√3.",
                ],
                "answer": "54√3 cm² (≈ 93.5 cm²)",
            },
        },
        {
            "name": "A painted cube cut into n³ cubes",
            "formula": "Three faces painted: 8 · two faces: 12(n − 2) · one face: 6(n − 2)² · none: (n − 2)³.",
            "note": "Corners, edges, faces, inside — in that order. It only works when n is a whole number of equal cuts per side.",
            "example": {
                "q": "A cube is cut into 64 equal cubes and the outside painted first. How many small cubes have exactly two painted faces?",
                "steps": [
                    "64 = 4³, so n = 4.",
                    "12(n − 2) = 12 × 2.",
                ],
                "answer": "24 cubes",
            },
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
                    "36π ÷ (4π/3) = 36 × 3 ÷ 4.",
                ],
                "answer": "27 cones",
            },
        },
        {
            "name": "Hollow cylinder (a pipe)",
            "formula": "Volume = π(R² − r²)h · curved surface = 2π(R + r)h, with R the outer and r the inner radius.",
            "note": "Subtract the bore from the solid, never the diameters. The same shape answers “volume of metal in a pipe”.",
            "example": {
                "q": "A pipe has outer radius 5 cm, inner radius 4 cm and length 10 cm. Find the volume of metal.",
                "steps": [
                    "π(25 − 16) × 10 = π × 9 × 10.",
                ],
                "answer": "90π cm³ (≈ 282.7 cm³)",
            },
        },
    ],
    "data": [
        {
            "name": "Median of grouped data",
            "formula": "Median = L + [(N/2 − cf) ÷ f] × h, where L is the lower edge of the median class, cf the cumulative frequency before it, f its frequency and h the class width.",
            "note": "Find the median class first: the class where the running total passes N/2.",
            "example": {
                "q": "N = 50, median class 40–50 with f = 12 and cf before it = 18, h = 10. Find the median.",
                "steps": [
                    "N/2 = 25; the median class holds items 19 to 30.",
                    "40 + [(25 − 18) ÷ 12] × 10 = 40 + 7 × 10 ÷ 12.",
                ],
                "answer": "≈ 45.83",
            },
        },
        {
            "name": "Mode of grouped data",
            "formula": "Mode = L + [(f<sub>1</sub> − f<sub>0</sub>) ÷ (2f<sub>1</sub> − f<sub>0</sub> − f<sub>2</sub>)] × h.",
            "note": "f₁ is the modal class, f₀ the class before and f₂ the class after. The modal class is the one with the highest frequency.",
            "example": {
                "q": "Modal class 65–75 with f₀ = 30, f₁ = 40, f₂ = 34, h = 10. Find the mode.",
                "steps": [
                    "(40 − 30) ÷ (80 − 30 − 34) = 10 ÷ 16.",
                    "65 + (10 ÷ 16) × 10 = 65 + 6.25.",
                ],
                "answer": "71.25",
            },
        },
        {
            "name": "Combined mean of two groups",
            "formula": "Combined mean = (n<sub>1</sub>x̄<sub>1</sub> + n<sub>2</sub>x̄<sub>2</sub>) ÷ (n<sub>1</sub> + n<sub>2</sub>).",
            "note": "Weight by the number in each group, not by the averages. This is the weighted-average rule wearing a different hat.",
            "example": {
                "q": "20 students average 60 marks, 30 average 70. Find the combined average.",
                "steps": [
                    "(20 × 60 + 30 × 70) ÷ 50.",
                    "(1,200 + 2,100) ÷ 50 = 3,300 ÷ 50.",
                ],
                "answer": "66 marks",
            },
        },
    ],
    "clocks": [
        {
            "name": "Odd days in a year",
            "formula": "An ordinary year has 365 days = 52 weeks + <b>1 odd day</b>; a leap year has 2 odd days. The weekday moves forward by that many days each year.",
            "note": "Leap years are those divisible by 4, except centuries, which need 400.",
            "example": {
                "q": "1 January 2024 was a Monday. What was 1 January 2025?",
                "steps": [
                    "2024 is a leap year → 2 odd days.",
                    "Monday + 2.",
                ],
                "answer": "Wednesday",
            },
        },
        {
            "name": "Days in a month, without a calendar",
            "formula": "Knuckle rule: 31 days — Jan, Mar, May, Jul, Aug, Oct, Dec; 30 — Apr, Jun, Sep, Nov; February 28 or 29.",
            "note": "The month code for “first weekday” questions: shift by (days in the month) mod 7, i.e. 3 for a 31-day month and 2 for a 30-day month.",
            "example": {
                "q": "1 March 2024 was a Friday. What was 1 April 2024?",
                "steps": [
                    "March has 31 days → 31 mod 7 = 3 odd days.",
                    "Friday + 3.",
                ],
                "answer": "Monday",
            },
        },
    ],
}

# Whole new topics.
NEW_TOPICS = [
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
                        "2² = 4.",
                    ],
                    "answer": "4",
                },
            },
            {
                "name": "The algebraic identities",
                "formula": "(a + b)² = a² + 2ab + b² · (a − b)² = a² − 2ab + b² · a² − b² = (a + b)(a − b) · (a + b)³ = a³ + 3a²b + 3ab² + b³ · a³ ± b³ = (a ± b)(a² ∓ ab + b²)",
                "note": "Learn them right to left as well: spotting a² − b² inside a fraction is usually the whole question.",
                "example": {
                    "q": "Find 103 × 97 without multiplying.",
                    "steps": [
                        "103 × 97 = (100 + 3)(100 − 3).",
                        "= 100² − 3² = 10,000 − 9.",
                    ],
                    "answer": "9,991",
                },
            },
            {
                "name": "x + 1/x and its squares",
                "formula": "x² + 1/x² = (x + 1/x)² − 2 · x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x)",
                "note": "Never solve for x. The question is always asking about the pair, and the pair is given.",
                "example": {
                    "q": "If x + 1/x = 3, find x² + 1/x².",
                    "steps": [
                        "3² − 2 = 9 − 2.",
                    ],
                    "answer": "7",
                },
            },
            {
                "name": "Roots of a quadratic",
                "formula": "For ax² + bx + c = 0: α + β = −b/a, αβ = c/a, discriminant D = b² − 4ac. Equal roots when D = 0, real roots when D ≥ 0.",
                "note": "The sum and the product answer most questions without ever finding α and β.",
                "example": {
                    "q": "For 2x² − 7x + 3 = 0, find the sum and product of the roots.",
                    "steps": [
                        "Sum = −(−7)/2 = 3.5.",
                        "Product = 3/2 = 1.5.",
                    ],
                    "answer": "Sum 3.5, product 1.5",
                },
            },
            {
                "name": "Surds and rationalising",
                "formula": "√a × √b = √(ab) · 1/(√a + √b) = (√a − √b)/(a − b) · 1/(√a − √b) = (√a + √b)/(a − b)",
                "note": "Multiply by the conjugate — same terms, opposite sign — and the surd in the denominator disappears.",
                "example": {
                    "q": "Rationalise 1/(√5 − √3).",
                    "steps": [
                        "Multiply above and below by (√5 + √3).",
                        "(√5 + √3)/(5 − 3).",
                    ],
                    "answer": "(√5 + √3)/2",
                },
            },
            {
                "name": "Remainder and factor theorem",
                "formula": "The remainder when p(x) is divided by (x − a) is p(a). p(x) has (x − a) as a factor exactly when p(a) = 0.",
                "note": "Long division is never needed for a remainder question: substitute, and the answer falls out.",
                "example": {
                    "q": "Find the remainder when x³ − 3x² + 4x − 5 is divided by (x − 2).",
                    "steps": [
                        "p(2) = 8 − 12 + 8 − 5.",
                    ],
                    "answer": "−1",
                },
            },
            {
                "name": "Squares and cubes near a base",
                "formula": "(a + b)² = a² + 2ab + b² · (a + b)³ = a³ + 3a²b + 3ab² + b³, used with a = 100 or 1,000.",
                "note": "Pick the base nearest the number — 98 is (100 − 2), 1,002 is (1,000 + 2).",
                "example": {
                    "q": "Find 98².",
                    "steps": [
                        "(100 − 2)² = 10,000 − 400 + 4.",
                    ],
                    "answer": "9,604",
                },
            },
        ],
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
                        "Adjacent = √(25 − 9) = 4, so tan θ = 3/4.",
                    ],
                    "answer": "sin θ = 0.6, tan θ = 0.75",
                },
            },
            {
                "name": "Standard angle table",
                "formula": "θ = 0°, 30°, 45°, 60°, 90°: sin = 0, ½, 1/√2, √3/2, 1 · cos = 1, √3/2, 1/√2, ½, 0 · tan = 0, 1/√3, 1, √3, ∞",
                "note": "sin climbs from 0 to 1 while cos falls from 1 to 0, and tan is sin ÷ cos. Learn one row and the rest follows.",
                "example": {
                    "q": "Evaluate sin 30° cos 60° + cos 30° sin 60°.",
                    "steps": [
                        "= ½ × ½ + (√3/2) × (√3/2).",
                        "= ¼ + ¾.",
                    ],
                    "answer": "1 (it is sin 90°)",
                },
            },
            {
                "name": "Pythagorean identities",
                "formula": "sin²θ + cos²θ = 1 · 1 + tan²θ = sec²θ · 1 + cot²θ = cosec²θ",
                "note": "The first one is the definition, the other two are it divided by cos²θ and by sin²θ.",
                "example": {
                    "q": "If sin θ = 3/5, find cos θ for an acute θ.",
                    "steps": [
                        "cos²θ = 1 − 9/25 = 16/25.",
                        "cos θ = 4/5.",
                    ],
                    "answer": "4/5",
                },
            },
            {
                "name": "Complementary angles",
                "formula": "sin(90° − θ) = cos θ · tan(90° − θ) = cot θ · sec(90° − θ) = cosec θ",
                "note": "Any sum that adds to 90° can be folded to a single ratio. Look for the pair before you expand anything.",
                "example": {
                    "q": "Evaluate sin 20° ÷ cos 70°.",
                    "steps": [
                        "cos 70° = sin(90° − 70°) = sin 20°.",
                        "sin 20° ÷ sin 20°.",
                    ],
                    "answer": "1",
                },
            },
            {
                "name": "Angle of elevation and depression",
                "formula": "tan(elevation) = height ÷ horizontal distance. Depression is measured downward from the horizontal at the top, and equals the elevation from the other end.",
                "note": "Draw the horizontal line at the observer's eye, every time. The two angles are alternate angles between parallel horizontals.",
                "example": {
                    "q": "From 40 m away, the top of a tower is seen at 45°. Find the height.",
                    "steps": [
                        "tan 45° = h ÷ 40 = 1.",
                    ],
                    "answer": "40 m",
                },
            },
            {
                "name": "The two special triangles",
                "formula": "45°–45°–90°: sides 1 : 1 : √2 · 30°–60°–90°: sides 1 : √3 : 2 (opposite 30°, 60°, 90°).",
                "note": "Half an equilateral triangle is the second one; half a square is the first. Most height questions are one of these.",
                "example": {
                    "q": "A ladder makes 60° with the ground and its foot is 5 m from the wall. Find its length.",
                    "steps": [
                        "cos 60° = 5 ÷ L = ½.",
                        "L = 10.",
                    ],
                    "answer": "10 m",
                },
            },
            {
                "name": "Two observations from one point",
                "formula": "If the angles of elevation from two points d apart are α and β, the height is h = d × tan α × tan β ÷ (tan β − tan α), with β the nearer, steeper angle.",
                "note": "Or solve the two right triangles separately — usually safer, and the algebra is the same.",
                "example": {
                    "q": "From two points 20 m apart in line with a tower, the elevations are 30° and 60°. Find the height.",
                    "steps": [
                        "h = 20 × (1/√3) × √3 ÷ (√3 − 1/√3).",
                        "= 20 ÷ (2/√3) = 10√3.",
                    ],
                    "answer": "10√3 m (≈ 17.3 m)",
                },
            },
        ],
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
                        "√(3² + 4²) = √25.",
                    ],
                    "answer": "5 units",
                },
            },
            {
                "name": "Section formula",
                "formula": "The point dividing AB in the ratio m : n internally is ((mx₂ + nx₁)/(m + n), (my₂ + ny₁)/(m + n)).",
                "note": "The ratio is measured from A, so m multiplies B's coordinates. Reversing that is the classic slip.",
                "example": {
                    "q": "Find the point dividing (2, 3) and (8, 9) in the ratio 1 : 2.",
                    "steps": [
                        "x = (1×8 + 2×2)/3 = 12/3 = 4.",
                        "y = (1×9 + 2×3)/3 = 15/3 = 5.",
                    ],
                    "answer": "(4, 5)",
                },
            },
            {
                "name": "Slope, parallel and perpendicular",
                "formula": "m = (y₂ − y₁)/(x₂ − x₁). Parallel lines: m₁ = m₂. Perpendicular: m₁ × m₂ = −1.",
                "note": "A vertical line has no slope; a horizontal one has slope 0. Say so rather than dividing by zero.",
                "example": {
                    "q": "Find the slope perpendicular to the line through (1, 2) and (3, 6).",
                    "steps": [
                        "m = (6 − 2)/(3 − 1) = 2.",
                        "Perpendicular slope = −1/2.",
                    ],
                    "answer": "−½",
                },
            },
            {
                "name": "Equations of a line",
                "formula": "y = mx + c · y − y₁ = m(x − x₁) · x/a + y/b = 1 (intercepts a and b) · ax + by + c = 0 has slope −a/b.",
                "note": "Pick the form the question hands you: two points → slope first; two intercepts → the intercept form.",
                "example": {
                    "q": "Find the equation of the line with x-intercept 3 and y-intercept 6.",
                    "steps": [
                        "x/3 + y/6 = 1.",
                        "Multiply by 6: 2x + y = 6.",
                    ],
                    "answer": "2x + y = 6",
                },
            },
            {
                "name": "Area of a triangle from its vertices",
                "formula": "Area = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|. Zero means the three points are collinear.",
                "note": "The absolute value matters: the formula returns a signed area, and the sign only tells you the order of the vertices.",
                "example": {
                    "q": "Find the area of the triangle (0, 0), (4, 0), (0, 3).",
                    "steps": [
                        "½ |0(0 − 3) + 4(3 − 0) + 0(0 − 0)|.",
                        "½ × 12.",
                    ],
                    "answer": "6 square units",
                },
            },
            {
                "name": "Distance from a point to a line",
                "formula": "Distance = |ax₁ + by₁ + c| ÷ √(a² + b²), for the line ax + by + c = 0.",
                "note": "The perpendicular distance — the same number as the altitude of a triangle on that base.",
                "example": {
                    "q": "Find the distance from (0, 0) to 3x + 4y − 10 = 0.",
                    "steps": [
                        "|−10| ÷ √(9 + 16) = 10 ÷ 5.",
                    ],
                    "answer": "2 units",
                },
            },
            {
                "name": "The circle",
                "formula": "(x − h)² + (y − k)² = r² has centre (h, k) and radius r. x² + y² + 2gx + 2fy + c = 0 has centre (−g, −f) and radius √(g² + f² − c).",
                "note": "Halve the x and y coefficients and flip the signs. The radius must be real, so g² + f² ≥ c.",
                "example": {
                    "q": "Find the centre and radius of x² + y² − 6x + 8y − 11 = 0.",
                    "steps": [
                        "g = −3, f = 4, c = −11.",
                        "Centre (3, −4); radius = √(9 + 16 + 11) = √36.",
                    ],
                    "answer": "Centre (3, −4), radius 6",
                },
            },
        ],
    },
]
