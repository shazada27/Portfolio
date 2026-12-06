# Design Note and DOM Tree

> The assignment says the initial sketch and pseudocode must be **your own work**. The sections marked YOUR TURN are left for you to write by hand. The record structure, rule and DOM tree describe the code as built.

## 1. Sketch of the three pages

YOUR TURN: draw the Home, Planner and Request Form layouts by hand and add a photo here.

## 2. Record structure

    {
      id: "S01",                       // unique string
      name: "Laravel Web Application",
      category: "Development",         // Development | Automation & Integration | Support Add-ons
      price: 80000,                    // number, PKR
      capacity: 3,                     // number of slots available
      description: "..."
    }

Selected plan item: `{ id, name, category, price, qty }`.

## 3. Pseudocode

YOUR TURN: write your own pseudocode for "add an item" and "calculate the quotation".

## 4. Additional business rule

**Support add-ons need a project.** Items in the category "Support Add-ons" can only be added when the plan already holds at least one item from another category. Removing the last project item also removes any support add-ons.

*Justification:* maintenance, deployment and support hours only make sense for a project that exists, so the rule stops illogical quotations. It is implemented in `addToPlan()` and `removeFromPlan()` in `planner.js`.

## 5. DOM tree (planner page, "Your Plan" section)

    section.card (parent)
    ├── h2#plan-heading ── "Your Plan"            (text node)
    ├── p#plan-message                             (sibling of h2)
    ├── div.table-wrap                             (sibling of h2 and p)
    │   └── table#plan-table
    │       ├── thead
    │       └── tbody#plan-body
    └── p
        └── button#clear-plan ── "Clear plan"

- **Parent:** the `section` that contains the plan
- **Children:** `h2`, `p#plan-message`, `div.table-wrap`, `p`
- **Two siblings:** `h2#plan-heading` and `p#plan-message` (they share the same parent)
- **Text node:** the string "Your Plan" inside `h2#plan-heading`