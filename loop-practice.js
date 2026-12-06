"use strict";

/* ------------------------------------------------------------------
   loop-practice.js - standalone console demonstration of do...while.
   Run with:  node loop-practice.js   (or paste into the browser console)
   ------------------------------------------------------------------ */

// A do...while loop runs its body ONCE before checking the condition.
// With a non-empty array this is fine. With an EMPTY array, the first
// pass would read items[0], which is undefined, and fail on items[0].price.
// That is why an empty array needs a guard BEFORE the loop starts.
function listPrices(items) {
  if (items.length === 0) {
    // guard: protects the do...while
    console.log("Nothing to process: the array is empty.");
    return 0;
  }

  let i = 0;
  let total = 0;
  do {
    console.log(
      "Item " + (i + 1) + ": " + items[i].name + " costs PKR " + items[i].price,
    );
    total += items[i].price;
    i++;
  } while (i < items.length);

  return total;
}

const sample = [
  { name: "REST API Integration", price: 25000 },
  { name: "Python CLI Automation Script", price: 15000 },
  { name: "Bug-Fix Support Hours Pack", price: 6000 },
];

console.log("--- Non-empty array ---");
console.log("Total: PKR " + listPrices(sample));

console.log("--- Empty array (guarded) ---");
console.log("Total: PKR " + listPrices([]));
