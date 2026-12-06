# TESTING.md

Rules used (roll number ends in 0): discount 5%, service charge PKR 100, quantity limit = min(capacity, 2).

**How to read the Actual / Pass columns.** Cases marked *Logic* were run against the real `data.js` and `planner.js` code in Node (30 checks, all passed). Cases marked *Browser* involve the page itself. Fill in their Actual and Pass/Fail cells after you test them in the browser.

| # | Test | Input / action | Expected result | Actual result | Pass/Fail |
|---|------|----------------|-----------------|---------------|-----------|
| 1 | Empty plan (Logic) | Open planner, add nothing | Subtotal, discount, service charge and total all PKR 0.00; distinct items 0 | All values 0 | Pass |
| 2 | Add existing item again (Logic) | Add Custom WordPress Plugin x1, then add it x1 again | One row only, quantity 2 | One entry, qty 2 | Pass |
| 3 | Quantity at maximum (Logic) | Add Custom WordPress Plugin x2 (capacity 5, limit min(5,2)=2) | Accepted | Accepted | Pass |
| 4 | Quantity above maximum (Logic) | Add Custom WordPress Plugin again after reaching 2; add REST API Integration x3 | Both rejected with a message naming the maximum; plan unchanged | Both rejected | Pass |
| 5 | Discount: 2 vs 3 distinct items (Logic) | Plan A: S02 x2 + S06 x1. Plan B: S01 x1 + S08 x2 + S11 x1 | A: discount 0. B: discount 5% | A: 0. B: 5,800.00 | Pass |
| 6 | Remove item so discount ends (Logic) | From plan B remove Python CLI Automation Script | Distinct items 2, discount 0 | Discount 0 | Pass |
| 7 | Search with mixed case and spaces (Logic) | Type `  LARAVEL ` | Laravel Web Application and Laravel Nova Admin Panel shown | S01 and S04 | Pass |
| 8 | Search with no matches (Logic + Browser) | Type `zzz` | Empty table and a "No services match" message | 0 results (message display to confirm in browser) | |
| 9 | Budget equal to final total (Logic) | Plan B total 110,300.00, budget 110300 | "Exactly on budget", remaining 0 | status exact | Pass |
| 10 | Blank, zero, negative budgets (Logic) | Budget `` (blank), `0`, `-5`, `abc` | Blank: invalid. `0`: valid (empty plan gives exactly on budget; non-empty plan gives over budget). `-5` and `abc`: invalid | Blank, `-5` and `abc` rejected with messages; `0` accepted | Pass |
| 11 | Invalid form submission (Browser) | Spaces-only name, bad email, age 15, past date, no dropdown, no checkbox, 201-character comment, then Submit | Page does not reload; an error appears beside each field; no confirmation shown | | |
| 12 | Valid submission then Reset (Browser) | Fill all fields validly, Submit, then Reset | Confirmation summary appears, then Reset clears errors, summary and the count returns to 0 / 200 | | |
| 13 | Clear plan, cancel (Browser) | Click Clear plan, choose Cancel in the dialog | Plan unchanged | | |
| 14 | Clear plan, confirm (Browser) | Click Clear plan, choose OK | Plan empty, all money values 0.00 | | |
| 15 | Additional rule: support first (Logic) | On an empty plan add Monthly Maintenance Plan | Rejected with explanation | Rejected | Pass |
| 16 | Additional rule: cascade (Logic) | Add REST API Integration then Monthly Maintenance Plan, then remove the REST API item | Support add-on removed too | Plan empty | Pass |
| 17 | Filter keeps the plan (Browser) | Add an item, then search for something else | Plan table unchanged | | |
| 18 | Search and category together (Logic) | Search `api`, category Automation & Integration | Only REST API Integration | S06 only | Pass |

## Manual calculations compared with the program

**Quotation 1** (2 distinct items, so no discount)
Custom WordPress Plugin 35,000 x 2 = 70,000. REST API Integration 25,000 x 1 = 25,000.
Subtotal 95,000. Discount 0. Service charge 100. **Total 95,100.00**.
Program output: 95,100. Match.

**Quotation 2** (3 distinct items, so 5% discount)
Laravel Web Application 80,000 x 1 = 80,000. Python CLI Automation Script 15,000 x 2 = 30,000. Bug-Fix Support Hours Pack 6,000 x 1 = 6,000.
Subtotal 116,000. Discount 5% = 5,800. Service charge 100. 116,000 - 5,800 + 100 = **110,300.00**.
Program output: 110,300. Match.

(A third check, 35,000 + 25,000 + 15,000 = 75,000, minus 3,750, plus 100 = 71,350, also matched.)

## Still to do

- Test in two browsers (for example Chrome and Firefox) and record any differences, or write "none observed".
- Narrow-screen check: resize to about 360 px wide. The tables should turn into stacked cards with no sideways scrolling of the page.
- Open the browser console on all pages and confirm there are no errors.
- Validate the HTML pages at https://validator.w3.org/ and save screenshots of the results.
- Fill in the Browser rows above.