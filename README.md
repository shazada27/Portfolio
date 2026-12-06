# Interactive Booking and Budget Planner

Web Technologies, BSCS Semester 5, Assignment 3. Muhammad Ahmad (Fa-24-BSCS-250, Section I).

## Explanation

**How the technologies work together.** HTML gives each page its structure, and `style.css` controls the responsive appearance. JavaScript adds behaviour. The browser turns the HTML into the DOM, a tree of nodes that JavaScript can find with `getElementById()` and `querySelector()` and then change through `textContent`, `classList` and `style`. For example, typing in the search box fires an `input` event, `planner.js` filters the catalogue array, and the table rows are rebuilt without reloading the page.

**Where JavaScript appears.** Inline: the welcome button on `index.html` uses `onclick="alert(...)"`. Embedded: a `<script>` block at the bottom of `index.html` calculates the record count, lowest price and highest price. External: `data.js`, `planner.js`, `registration.js` and `loop-practice.js`. Scripts load after the HTML, and `data.js` loads before the code that uses it.

**Data structure and key functions.** `catalogue` is an array of eleven objects with `id`, `name`, `category`, `price`, `capacity` and `description`, spread over three categories. The plan is a second array of objects holding `id`, `name`, `category`, `price` and `qty`. Important functions are `filterCatalogue()`, `addToPlan()`, `setQuantity()`, `removeFromPlan()`, `calculateQuotation()`, `parseBudget()` and `checkBudget()`.

**Parameters, return values and scope.** `calculateQuotation(items)` receives the plan as a parameter and returns an object with the subtotal, discount, service charge, total and distinct count. Its `subtotal` variable and loop counter are declared with `let` inside the function, so they exist only during the call and cannot clash with anything else.

**Numeric conversion.** Values read from inputs are always strings, so `"100" + "50"` would give `"10050"`. `parseQuantity()` and `parseBudget()` convert with `Number()` first, then reject blank, non-numeric, fractional or negative input by throwing an `Error`. The calling code catches it with `try...catch` and shows the message instead of displaying `NaN`. Blank text is tested before conversion, so a budget of `0` stays valid.

**Business rules.** With roll number ending in 0, the discount is 5%, the service charge is PKR 100, and the maximum quantity is the smaller of capacity and 2. All of these derive from `ROLL_LAST_DIGIT` in `data.js`.

**Additional rule.** Items in the "Support Add-ons" category (maintenance, deployment, support hours) can only be added when the plan already contains a development or automation service, because support is meaningless without a project to support. If the last project item is removed, the support add-ons are removed too, and the user is told why.

**Limitation.** The plan lives only in memory, so refreshing the page or moving to another page empties it. The inquiry form does not receive the plan either.

## Assistance Declaration

Replace this text with an accurate statement before submitting. As generated, this project was drafted with the help of an AI assistant (Claude). The assistant produced the initial code and documentation structure. I must review every file, test it, and be able to explain and modify it. Pseudocode, design sketches, manual calculations, bug records and development-log entries are my own work.
