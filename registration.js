"use strict";

/* ------------------------------------------------------------------
   registration.js - validation for the inquiry form.
   Each validateX() function takes the raw value (parameter) and returns
   an error message, or "" when the value is valid.
   ------------------------------------------------------------------ */

const MAX_COMMENT_LENGTH = 200;
const MIN_AGE = 16;
const MAX_AGE = 65;

const form = document.getElementById("inquiry-form");
const confirmation = document.getElementById("confirmation");
const confirmationList = document.getElementById("confirmation-list");
const commentsBox = document.getElementById("comments");
const charCount = document.getElementById("char-count");

/* ---------- Validators ---------- */

function validateName(value) {
  if (value.trim() === "") {            // catches empty AND spaces-only names
    return "Please enter your full name (spaces alone are not allowed).";
  }
  return "";
}

function validateEmail(value) {
  const text = value.trim();
  if (text === "") {
    return "Email is required.";
  }
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(text)) {
    return "Enter a valid email address, such as name@example.com.";
  }
  return "";
}

function validateAge(value) {
  const text = value.trim();
  if (text === "") {                    // blank is different from a numeric 0
    return "Age is required.";
  }
  const age = Number(text);             // convert the string before comparing
  if (!Number.isInteger(age)) {
    return "Age must be a whole number.";
  }
  if (age < MIN_AGE || age > MAX_AGE) {
    return "Age must be between " + MIN_AGE + " and " + MAX_AGE + " (inclusive).";
  }
  return "";
}

// Today at 00:00 so that choosing today's date is still allowed.
function getToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function validateDate(value) {
  if (value === "") {
    return "Please choose a preferred date.";
  }
  const parts = value.split("-").map(Number);              // "2026-12-31" -> [2026, 12, 31]
  const chosen = new Date(parts[0], parts[1] - 1, parts[2]); // local midnight
  if (chosen < getToday()) {
    return "The date cannot be earlier than today.";
  }
  return "";
}

function validateProjectType(value) {
  if (value === "") {
    return "Please select a project type.";
  }
  return "";
}

function validateServices(checkedCount) {
  if (checkedCount === 0) {
    return "Select at least one service of interest.";
  }
  return "";
}

function validateComments(value) {
  if (value.length > MAX_COMMENT_LENGTH) {
    return "Comments must be " + MAX_COMMENT_LENGTH + " characters or fewer (currently " + value.length + ").";
  }
  return "";
}

/* ---------- Showing / clearing errors ---------- */

function setError(inputId, errorId, message) {
  const errorSpan = document.getElementById(errorId);
  const control = document.getElementById(inputId);
  errorSpan.textContent = message;
  if (control) {
    control.classList.toggle("invalid", message !== "");
  }
  return message === "";               // true when valid
}

function clearErrors() {
  const spans = form.querySelectorAll(".error");
  for (let i = 0; i < spans.length; i++) {
    spans[i].textContent = "";
  }
  const marked = form.querySelectorAll(".invalid");
  for (let i = 0; i < marked.length; i++) {
    marked[i].classList.remove("invalid");
  }
}

/* ---------- Whole-form validation ---------- */

function getCheckedServices() {
  const boxes = form.querySelectorAll('input[name="services"]:checked');
  const values = [];
  for (let i = 0; i < boxes.length; i++) {
    values.push(boxes[i].value);
  }
  return values;
}

// Returns { valid, firstInvalid, data }
function validateForm() {
  const services = getCheckedServices();
  const checks = [
    setError("full-name", "err-name", validateName(document.getElementById("full-name").value)),
    setError("email", "err-email", validateEmail(document.getElementById("email").value)),
    setError("age", "err-age", validateAge(document.getElementById("age").value)),
    setError("project-type", "err-type", validateProjectType(document.getElementById("project-type").value)),
    setError("preferred-date", "err-date", validateDate(document.getElementById("preferred-date").value)),
    setError(null, "err-services", validateServices(services.length)),
    setError("comments", "err-comments", validateComments(commentsBox.value))
  ];

  const ids = ["full-name", "email", "age", "project-type", "preferred-date", "svc-dev", "comments"];
  let firstInvalid = null;
  for (let i = 0; i < checks.length; i++) {
    if (!checks[i]) {
      firstInvalid = document.getElementById(ids[i]);
      break;
    }
  }

  return {
    valid: firstInvalid === null,
    firstInvalid: firstInvalid,
    data: {
      "Full name": document.getElementById("full-name").value.trim(),
      "Email": document.getElementById("email").value.trim(),
      "Age": document.getElementById("age").value.trim(),
      "Project type": document.getElementById("project-type").value,
      "Preferred date": document.getElementById("preferred-date").value,
      "Contact method": form.querySelector('input[name="contact"]:checked').value,
      "Services": services.join(", "),
      "Comments": commentsBox.value.trim() === "" ? "(none)" : commentsBox.value.trim()
    }
  };
}

/* ---------- Confirmation summary ---------- */

function showConfirmation(data) {
  confirmationList.replaceChildren();
  const labels = Object.keys(data);
  for (let i = 0; i < labels.length; i++) {
    const dt = document.createElement("dt");
    dt.textContent = labels[i];
    const dd = document.createElement("dd");
    dd.textContent = data[labels[i]];       // textContent, never innerHTML
    confirmationList.append(dt, dd);
  }
  confirmation.classList.remove("hidden");
}

function hideConfirmation() {
  confirmation.classList.add("hidden");
  confirmationList.replaceChildren();
}

/* ---------- Live character count ---------- */

function updateCharCount() {
  const length = commentsBox.value.length;
  charCount.textContent = length + " / " + MAX_COMMENT_LENGTH;
  charCount.classList.toggle("over-limit", length > MAX_COMMENT_LENGTH);
}

/* ---------- Events ---------- */

form.addEventListener("submit", function (event) {
  event.preventDefault();               // stop the page reloading
  const result = validateForm();
  if (result.valid) {
    showConfirmation(result.data);
    confirmation.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    hideConfirmation();
    result.firstInvalid.focus();
  }
});

form.addEventListener("reset", function () {
  clearErrors();
  hideConfirmation();
  // The reset event fires before the fields are cleared, so set the count directly.
  charCount.textContent = "0 / " + MAX_COMMENT_LENGTH;
  charCount.classList.remove("over-limit");
});

commentsBox.addEventListener("input", updateCharCount);