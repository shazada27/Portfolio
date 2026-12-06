"use strict";

/* ------------------------------------------------------------------
   data.js - shared sample data and business-rule constants.
   Loaded BEFORE any script that uses it (index.html inline script,
   planner.js) so that `catalogue` already exists when they run.
   ------------------------------------------------------------------ */

// Last digit of roll number Fa-24-BSCS-250. Change this ONE value and every
// rule below recalculates.
const ROLL_LAST_DIGIT = 0;

const DISCOUNT_RATE = 5 + ROLL_LAST_DIGIT; // percent  -> 5
const SERVICE_CHARGE = 100 + 20 * ROLL_LAST_DIGIT; // PKR      -> 100
const QUANTITY_RULE_LIMIT = 2 + ROLL_LAST_DIGIT; // units    -> 2
const DISCOUNT_MIN_ITEMS = 3; // distinct items

// Additional business rule: items in this category are add-ons and may only
// be added when the plan already contains at least one project item from
// another category (see addToPlan() / removeFromPlan() in planner.js).
const SUPPORT_CATEGORY = "Support Add-ons";

// Catalogue of services: array of objects (no separate variable per record).
// capacity = number of project slots I can take on this term.
const catalogue = [
  {
    id: "S01",
    name: "Laravel Web Application",
    category: "Development",
    price: 80000,
    capacity: 3,
    description:
      "Custom Laravel PHP application with authentication, MySQL storage and a clean admin area.",
  },
  {
    id: "S02",
    name: "Custom WordPress Plugin",
    category: "Development",
    price: 35000,
    capacity: 5,
    description:
      "Purpose-built WordPress plugin with shortcodes and a settings page.",
  },
  {
    id: "S03",
    name: "WooCommerce Store Setup",
    category: "Development",
    price: 45000,
    capacity: 4,
    description:
      "Complete online store: product catalogue, checkout flow and payment gateway integration.",
  },
  {
    id: "S04",
    name: "Laravel Nova Admin Panel",
    category: "Development",
    price: 30000,
    capacity: 3,
    description:
      "Back-office dashboard built with Laravel Nova for managing your data.",
  },
  {
    id: "S05",
    name: "Database Design & MySQL Optimisation",
    category: "Development",
    price: 22000,
    capacity: 3,
    description:
      "Schema design, indexing, CTE-based reports and triggers for reliable data handling.",
  },
  {
    id: "S06",
    name: "REST API Integration",
    category: "Automation & Integration",
    price: 25000,
    capacity: 6,
    description:
      "Connect your site to third-party services through secure REST API workflows.",
  },
  {
    id: "S07",
    name: "MCP Server Development",
    category: "Automation & Integration",
    price: 40000,
    capacity: 2,
    description:
      "Model Context Protocol server that lets AI tools safely use your application's data.",
  },
  {
    id: "S08",
    name: "Python CLI Automation Script",
    category: "Automation & Integration",
    price: 15000,
    capacity: 8,
    description:
      "Command-line tool that automates a repetitive task such as report generation or file processing.",
  },
  {
    id: "S09",
    name: "Monthly Maintenance Plan",
    category: SUPPORT_CATEGORY,
    price: 12000,
    capacity: 1,
    description: "Updates, backups and security monitoring for one month.",
  },
  {
    id: "S10",
    name: "Linux Server Setup & Deployment",
    category: SUPPORT_CATEGORY,
    price: 20000,
    capacity: 3,
    description: "Provision, secure and deploy your project to a Linux server.",
  },
  {
    id: "S11",
    name: "Bug-Fix Support Hours Pack",
    category: SUPPORT_CATEGORY,
    price: 6000,
    capacity: 10,
    description:
      "A pack of priority support hours for fixing issues after launch.",
  },
];
