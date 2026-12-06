"use strict";

/* ------------------------------------------------------------------
   planner.js - interactive planner (catalogue, plan, quotation, budget)
   Depends on data.js (catalogue + rule constants) being loaded first.
   Event listeners are attached with addEventListener() only.
   ------------------------------------------------------------------ */

/* ---------- State ---------- */
// Selected items: array of objects { id, name, category, price, qty }
let plan = [];
// True once the user has pressed "Check budget", so later plan changes
// refresh the budget message automatically.
let budgetChecked = false;
// References to DOM elements, filled in by init().
const els = {};

/* ==================================================================
   Pure helper / logic functions (no DOM access)
   ================================================================== */

// Trim spaces and lower-case so searching ignores spacing and letter case.
function normalise(text) {
  return String(text).trim().toLowerCase();
}

// Maximum quantity = smaller of the item's capacity and (2 + R).
function getMaxQty(item) {
  return Math.min(item.capacity, QUANTITY_RULE_LIMIT);
}

// Round to 2 decimals while keeping the value numeric (not a string).
function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

// Display only: turns a number into "PKR 1,234.50". Calculations never use this.
function formatMoney(amount) {
  return (
    "PKR " +
    amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function findItem(id) {
  return catalogue.find(function (item) {
    return item.id === id;
  });
}

// while loop: search the selected items for an existing ID.
// Returns the index in `plan`, or -1 when the item is not selected yet.
function findPlanIndex(id) {
  let i = 0;
  while (i < plan.length && plan[i].id !== id) {
    i++;
  }
  return i < plan.length ? i : -1;
}

// Does the plan contain at least one non-support (project) item?
function hasProjectItem(items) {
  return items.some(function (entry) {
    return entry.category !== SUPPORT_CATEGORY;
  });
}

// Combined search + category filter. Returns a NEW array; the catalogue is untouched.
function filterCatalogue(searchText, category) {
  const term = normalise(searchText);
  return catalogue.filter(function (item) {
    const matchesName = item.name.toLowerCase().includes(term);
    const matchesCategory = category === "all" || item.category === category;
    return matchesName && matchesCategory;
  });
}

// Convert raw text from an input to a whole number >= 1, otherwise throw.
function parseQuantity(raw) {
  const text = String(raw).trim();
  if (text === "") {
    throw new Error("Please enter a quantity.");
  }
  const value = Number(text); // input values are strings: convert first
  if (!Number.isInteger(value) || value < 1) {
    throw new Error("Quantity must be a whole number of at least 1.");
  }
  return value;
}

// Convert the budget text to a number. Blank, negative and non-numeric are invalid;
// zero is VALID. Note: the STRING "0" is truthy but the NUMBER 0 is falsy, so we
// test for blank text first and never use `if (!budget)` on the converted number.
function parseBudget(raw) {
  const text = String(raw).trim();
  if (!text) {
    throw new Error("Please enter a budget amount.");
  }
  const value = Number(text);
  if (!Number.isFinite(value)) {
    throw new Error("Budget must be a number, for example 50000.");
  }
  if (value < 0) {
    throw new Error("Budget cannot be negative.");
  }
  return value;
}

// Quotation calculation. Order: subtotal -> discount -> service charge -> total.
// Throws if any plan entry holds invalid numbers.
function calculateQuotation(items) {
  if (!Array.isArray(items)) {
    throw new TypeError("The plan must be an array of items.");
  }

  let subtotal = 0;
  for (let i = 0; i < items.length; i++) {
    const entry = items[i];
    if (
      !Number.isFinite(entry.price) ||
      !Number.isInteger(entry.qty) ||
      entry.qty < 1
    ) {
      throw new Error("Invalid price or quantity for " + entry.name + ".");
    }
    subtotal += entry.price * entry.qty;
  }

  const distinctCount = items.length; // duplicates are prevented, so length = distinct items
  const discount =
    distinctCount >= DISCOUNT_MIN_ITEMS
      ? roundMoney((subtotal * DISCOUNT_RATE) / 100)
      : 0;
  const serviceCharge = distinctCount > 0 ? SERVICE_CHARGE : 0;
  const total = roundMoney(subtotal - discount + serviceCharge);

  return {
    subtotal: roundMoney(subtotal),
    discount: discount,
    serviceCharge: serviceCharge,
    total: total,
    distinctCount: distinctCount,
  };
}

// Compare the final total with the budget. Returns { status, difference }.
function checkBudget(total, budget) {
  const difference = roundMoney(budget - total);
  if (difference < 0) {
    return { status: "over", difference: -difference };
  } else if (difference === 0) {
    return { status: "exact", difference: 0 };
  } else {
    return { status: "within", difference: difference };
  }
}

/* ==================================================================
   Plan operations. Each returns { ok, message } so the caller can show it.
   ================================================================== */

function addToPlan(id, qty) {
  const item = findItem(id);
  if (!item) {
    return { ok: false, message: "That service could not be found." };
  }

  // Additional business rule: support add-ons need a project item first.
  if (item.category === SUPPORT_CATEGORY && !hasProjectItem(plan)) {
    return {
      ok: false,
      message:
        '"' +
        item.name +
        '" is a support add-on. Add a development or automation service first.',
    };
  }

  const max = getMaxQty(item);
  const index = findPlanIndex(id);

  if (index === -1) {
    if (qty > max) {
      return {
        ok: false,
        message: 'Maximum quantity for "' + item.name + '" is ' + max + ".",
      };
    }
    plan.push({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      qty: qty,
    });
    return {
      ok: true,
      message: "Added " + qty + " x " + item.name + " to your plan.",
    };
  }

  // Duplicate: update the existing entry instead of adding a second one.
  const newQty = plan[index].qty + qty;
  if (newQty > max) {
    return {
      ok: false,
      message:
        "You already have " +
        plan[index].qty +
        ' of "' +
        item.name +
        '". The maximum is ' +
        max +
        ".",
    };
  }
  plan[index].qty = newQty;
  return {
    ok: true,
    message: "Updated " + item.name + " to quantity " + newQty + ".",
  };
}

function setQuantity(id, qty) {
  const index = findPlanIndex(id);
  if (index === -1) {
    return { ok: false, message: "That item is not in your plan." };
  }
  const max = getMaxQty(findItem(id));
  if (qty > max) {
    return {
      ok: false,
      message:
        'Maximum quantity for "' + plan[index].name + '" is ' + max + ".",
    };
  }
  plan[index].qty = qty;
  return { ok: true, message: "Quantity updated." };
}

function removeFromPlan(id) {
  const index = findPlanIndex(id);
  if (index === -1) {
    return { ok: false, message: "That item is not in your plan." };
  }
  const removedName = plan[index].name;
  plan.splice(index, 1);

  // Business rule follow-up: support add-ons cannot exist without a project item.
  if (!hasProjectItem(plan) && plan.length > 0) {
    plan = plan.filter(function (entry) {
      return entry.category !== SUPPORT_CATEGORY;
    });
    return {
      ok: true,
      message:
        "Removed " +
        removedName +
        ". Support add-ons were removed too because they need a project item.",
    };
  }
  return { ok: true, message: "Removed " + removedName + "." };
}

/* ==================================================================
   DOM rendering (user-visible text always goes through textContent)
   ================================================================== */

function showPlanMessage(text, isError) {
  els.planMessage.textContent = text;
  els.planMessage.classList.remove("msg-success", "msg-error");
  els.planMessage.classList.add(isError ? "msg-error" : "msg-success");
}

function createCell(text, label) {
  const td = document.createElement("td");
  td.textContent = text;
  td.setAttribute("data-label", label);
  return td;
}

function createButton(text, className, id) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.setAttribute("data-id", id);
  return button;
}

function createQtyInput(value, max, ariaLabel, className) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "1";
  input.max = String(max);
  input.value = String(value);
  input.className = className;
  input.setAttribute("aria-label", ariaLabel);
  return input;
}

function createCatalogueRow(item) {
  const tr = document.createElement("tr");

  const nameCell = document.createElement("td");
  nameCell.setAttribute("data-label", "Service");
  const title = document.createElement("strong");
  title.textContent = item.name;
  const desc = document.createElement("span");
  desc.className = "desc";
  desc.textContent = item.description;
  nameCell.append(title, desc);

  const max = getMaxQty(item);
  const qtyCell = document.createElement("td");
  qtyCell.setAttribute("data-label", "Quantity");
  qtyCell.appendChild(
    createQtyInput(1, max, "Quantity for " + item.name, "catalogue-qty"),
  );

  const actionCell = document.createElement("td");
  actionCell.setAttribute("data-label", "Action");
  actionCell.appendChild(
    createButton("Add to plan", "btn btn-primary btn-small add-btn", item.id),
  );

  tr.append(
    nameCell,
    createCell(item.category, "Category"),
    createCell(formatMoney(item.price), "Unit price"),
    createCell(item.capacity + " (max " + max + " per plan)", "Capacity"),
    qtyCell,
    actionCell,
  );
  return tr;
}

function renderCatalogue() {
  const list = filterCatalogue(els.search.value, els.category.value);
  els.catalogueBody.replaceChildren();

  for (let i = 0; i < list.length; i++) {
    els.catalogueBody.appendChild(createCatalogueRow(list[i]));
  }

  if (list.length === 0) {
    els.catalogueMessage.textContent =
      'No services match your search. Try different words or press "Show full list".';
    els.catalogueMessage.classList.add("msg-error");
  } else {
    els.catalogueMessage.textContent =
      "Showing " + list.length + " of " + catalogue.length + " services.";
    els.catalogueMessage.classList.remove("msg-error");
  }
}

function renderPlan() {
  els.planBody.replaceChildren();

  if (plan.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "Your plan is empty. Add a service from the list above.";
    tr.appendChild(td);
    els.planBody.appendChild(tr);
  }

  for (let i = 0; i < plan.length; i++) {
    const entry = plan[i];
    const tr = document.createElement("tr");

    const qtyCell = document.createElement("td");
    qtyCell.setAttribute("data-label", "Quantity");
    const qtyInput = createQtyInput(
      entry.qty,
      getMaxQty(findItem(entry.id)),
      "Quantity for " + entry.name,
      "plan-qty",
    );
    qtyInput.setAttribute("data-id", entry.id);
    qtyCell.appendChild(qtyInput);

    const actionCell = document.createElement("td");
    actionCell.setAttribute("data-label", "Action");
    actionCell.appendChild(
      createButton("Remove", "btn btn-danger btn-small remove-btn", entry.id),
    );

    tr.append(
      createCell(entry.name, "Service"),
      createCell(formatMoney(entry.price), "Unit price"),
      qtyCell,
      createCell(formatMoney(entry.price * entry.qty), "Cost"),
      actionCell,
    );
    els.planBody.appendChild(tr);
  }

  renderQuotation();
  if (budgetChecked) {
    renderBudget();
  }
}

function renderQuotation() {
  try {
    const quote = calculateQuotation(plan);
    els.distinctCount.textContent = quote.distinctCount;
    els.subtotal.textContent = formatMoney(quote.subtotal);
    els.discount.textContent = formatMoney(quote.discount);
    els.serviceCharge.textContent = formatMoney(quote.serviceCharge);
    els.finalTotal.textContent = formatMoney(quote.total);
    els.quoteError.textContent = "";
    console.log("Quotation updated:", quote);

    if (quote.distinctCount >= DISCOUNT_MIN_ITEMS) {
      els.rulesNote.textContent =
        "A " +
        DISCOUNT_RATE +
        "% discount has been applied for " +
        DISCOUNT_MIN_ITEMS +
        " or more distinct items.";
    } else {
      els.rulesNote.textContent =
        "Select at least " +
        DISCOUNT_MIN_ITEMS +
        " distinct items to receive a " +
        DISCOUNT_RATE +
        "% discount.";
    }
  } catch (err) {
    els.quoteError.textContent =
      "Could not calculate the quotation: " + err.message;
      console.log("Quotation error:", err.message);
  }
}

function renderBudget() {
  const out = els.budgetResult;
  out.classList.remove(
    "status-ok",
    "status-exact",
    "status-over",
    "status-invalid",
  );
  els.finalTotal.style.color = ""; // direct style reset (see over-budget case below)

  try {
    const budget = parseBudget(els.budgetInput.value);
    const quote = calculateQuotation(plan);
    const result = checkBudget(quote.total, budget);

    if (result.status === "over") {
      out.textContent =
        "Over budget by " + formatMoney(result.difference) + ".";
      out.classList.add("status-over");
      els.finalTotal.style.color = "#fca5a5"; // direct style change
    } else if (result.status === "exact") {
      out.textContent = "Exactly on budget. Nothing left over.";
      out.classList.add("status-exact");
    } else {
      out.textContent =
        "Within budget. Remaining: " + formatMoney(result.difference) + ".";
      out.classList.add("status-ok");
    }
  } catch (err) {
    out.textContent = err.message;
    out.classList.add("status-invalid");
  }
}

/* ==================================================================
   Event handlers
   ================================================================== */

function handleAddClick(event) {
  const button = event.target.closest("button.add-btn");
  if (!button) {
    return;
  }
  const row = button.closest("tr");
  const rawQty = row.querySelector("input.catalogue-qty").value;

  try {
    const qty = parseQuantity(rawQty);
    const result = addToPlan(button.getAttribute("data-id"), qty);
    showPlanMessage(result.message, !result.ok);
    if (result.ok) {
      renderPlan();
    }
  } catch (err) {
    showPlanMessage(err.message, true);
  }
}

function handlePlanClick(event) {
  const button = event.target.closest("button.remove-btn");
  if (!button) {
    return;
  }
  const result = removeFromPlan(button.getAttribute("data-id"));
  showPlanMessage(result.message, !result.ok);
  renderPlan();
}

function handlePlanQuantityChange(event) {
  const input = event.target;
  if (!input.classList.contains("plan-qty")) {
    return;
  }
  try {
    const qty = parseQuantity(input.value);
    const result = setQuantity(input.getAttribute("data-id"), qty);
    showPlanMessage(result.message, !result.ok);
  } catch (err) {
    showPlanMessage(err.message, true);
  }
  renderPlan(); // re-render restores a valid value if the input was rejected
}

function handleResetFilters() {
  els.search.value = "";
  els.category.value = "all";
  renderCatalogue();
  els.search.focus();
}

function handleClearPlan() {
  if (plan.length === 0) {
    showPlanMessage("Your plan is already empty.", false);
    return;
  }
  if (confirm("Clear your whole plan? This cannot be undone.")) {
    plan = [];
    showPlanMessage("Plan cleared.", false);
    renderPlan();
  } else {
    showPlanMessage("Clear cancelled. Your plan is unchanged.", false);
  }
}

function handleCheckBudget() {
  budgetChecked = true;
  renderBudget();
}

/* ==================================================================
   Start-up
   ================================================================== */

function populateCategories() {
  const seen = [];
  for (let i = 0; i < catalogue.length; i++) {
    if (!seen.includes(catalogue[i].category)) {
      seen.push(catalogue[i].category);
    }
  }
  for (let i = 0; i < seen.length; i++) {
    const option = document.createElement("option");
    option.value = seen[i];
    option.textContent = seen[i];
    els.category.appendChild(option);
  }
}

function init() {
  els.search = document.getElementById("search-input");
  els.category = document.getElementById("category-filter");
  els.resetFilters = document.getElementById("reset-filters");
  els.catalogueBody = document.getElementById("catalogue-body");
  els.catalogueMessage = document.getElementById("catalogue-message");
  els.planBody = document.getElementById("plan-body");
  els.planMessage = document.getElementById("plan-message");
  els.clearPlan = document.getElementById("clear-plan");
  els.distinctCount = document.getElementById("distinct-count");
  els.subtotal = document.getElementById("subtotal");
  els.discount = document.getElementById("discount");
  els.serviceCharge = document.getElementById("service-charge");
  els.finalTotal = document.getElementById("final-total");
  els.rulesNote = document.getElementById("rules-note");
  els.quoteError = document.getElementById("quote-error");
  els.budgetInput = document.getElementById("budget-input");
  els.checkBudget = document.getElementById("check-budget");
  els.budgetResult = document.getElementById("budget-result");

  populateCategories();

  els.search.addEventListener("input", renderCatalogue);
  els.category.addEventListener("change", renderCatalogue);
  els.resetFilters.addEventListener("click", handleResetFilters);
  els.catalogueBody.addEventListener("click", handleAddClick);
  els.planBody.addEventListener("click", handlePlanClick);
  els.planBody.addEventListener("change", handlePlanQuantityChange);
  els.clearPlan.addEventListener("click", handleClearPlan);
  els.checkBudget.addEventListener("click", handleCheckBudget);

  renderCatalogue();
  renderPlan();
}

// Skipped when the file is loaded outside a browser (e.g. a Node test harness).
if (typeof document !== "undefined") {
  init();
}
