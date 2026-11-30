// common.js - things every page uses: dates, daily checklist, small helpers
// storage.js has to be loaded before this file

// ---------- 1. names and lists i use in many places ----------
var PET_COLORS = ["pet-purple", "pet-orange", "pet-blue"];
var MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// the meals that show up in the checklist every day
var MEAL_SLOTS = [
  { type: "morning", label: "Morning meal", time: "07:30" },
  { type: "evening", label: "Evening meal", time: "18:00" }
];

// ---------- 2. small helpers ----------

// makes text safe to put inside html (so a name like <b> does not break the page)
function safe(text) {
  text = String(text);
  text = text.split("&").join("&amp;");
  text = text.split("<").join("&lt;");
  text = text.split(">").join("&gt;");
  text = text.split('"').join("&quot;");
  return text;
}

// "cat" becomes "Cat"
function capitalize(text) {
  if (text === "") {
    return "";
  }
  return text.charAt(0).toUpperCase() + text.substring(1);
}

// 5 becomes "05" (used for dates and times)
function pad(number) {
  if (number < 10) {
    return "0" + number;
  }
  return "" + number;
}

// An error message sits directly after the field it describes.
function setError(errorId, message) {
  let error = document.getElementById(errorId);
  let field = error.previousElementSibling;
  error.textContent = message;
  field.classList.add("field-invalid");
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", errorId);
}

function clearErrors(formId) {
  let errors = document.getElementById(formId).getElementsByClassName("error-text");
  for (let i = 0; i < errors.length; i++) {
    let error = errors[i];
    let field = error.previousElementSibling;
    error.textContent = "";
    field.classList.remove("field-invalid");
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }
}

function focusFirstError(formId) {
  let errors = document.getElementById(formId).getElementsByClassName("error-text");
  for (let i = 0; i < errors.length; i++) {
    if (errors[i].textContent !== "") {
      errors[i].previousElementSibling.focus();
      return;
    }
  }
}

function showFormStatus(formId, message) {
  document.getElementById(formId + "Status").textContent = message;
}

function clearFormFeedback(formId) {
  clearErrors(formId);
  showFormStatus(formId, "");
}

function resetFormFeedback(event) {
  clearFormFeedback(event.currentTarget.id);
}

// sorts a list by one property, direction is "asc" (small to big) or "desc" (big to small)
function sortByKey(list, key, direction) {
  for (let i = 0; i < list.length - 1; i++) {
    for (let j = 0; j < list.length - 1 - i; j++) {
      let swap = false;
      if (direction === "asc" && list[j][key] > list[j + 1][key]) {
        swap = true;
      }
      if (direction === "desc" && list[j][key] < list[j + 1][key]) {
        swap = true;
      }
      if (swap) {
        let temp = list[j];
        list[j] = list[j + 1];
        list[j + 1] = temp;
      }
    }
  }
  return list;
}

// ---------- 3. dates and times (dates are saved as "2026-11-26", times as "18:30") ----------

// today as "2026-11-26"
function getToday() {
  let d = new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

// the time right now as "18:30"
function getNowTime() {
  let d = new Date();
  return pad(d.getHours()) + ":" + pad(d.getMinutes());
}

// turns "2026-11-26" into a real date object
function toDate(text) {
  let parts = text.split("-");
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

// how many days from today until that date (negative = it was in the past)
function daysUntil(text) {
  let ms = toDate(text) - toDate(getToday());
  return Math.round(ms / 86400000);
}

// "2026-10-28" becomes "28 Oct" (the year is added if it is not this year)
function formatDate(text) {
  let parts = text.split("-");
  let result = Number(parts[2]) + " " + MONTH_NAMES[Number(parts[1]) - 1].substring(0, 3);
  if (Number(parts[0]) !== new Date().getFullYear()) {
    result = result + " " + parts[0];
  }
  return result;
}

// "2026-10-31" becomes "Sat, 31 Oct"
function formatDateWithDay(text) {
  let d = toDate(text);
  return DAY_NAMES[d.getDay()].substring(0, 3) + ", " + formatDate(text);
}

// today as "Thursday, 26 November"
function getTodayLabel() {
  let d = new Date();
  return DAY_NAMES[d.getDay()] + ", " + d.getDate() + " " + MONTH_NAMES[d.getMonth()];
}

// "18:30" becomes "6:30 PM"
function formatTime(text) {
  let parts = text.split(":");
  let hour = Number(parts[0]);
  let suffix = "AM";
  if (hour >= 12) {
    suffix = "PM";
  }
  hour = hour % 12;
  if (hour === 0) {
    hour = 12;
  }
  return hour + ":" + parts[1] + " " + suffix;
}

// age from a birthdate, example: "3 yrs" or "5 months"
function getAge(birthdate) {
  let birth = toDate(birthdate);
  let now = new Date();
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) {
    months--;
  }
  if (months < 1) {
    return "under 1 month";
  }
  if (months < 12) {
    if (months === 1) {
      return "1 month";
    }
    return months + " months";
  }
  let years = Math.floor(months / 12);
  if (years === 1) {
    return "1 yr";
  }
  return years + " yrs";
}

// ---------- 4. pets ----------

function getPetName(petId) {
  let pet = findById(PETS_KEY, petId);
  if (pet === null) {
    return "deleted pet";
  }
  return pet.name;
}

// every pet gets one of the 3 colors, based on its id
function getPetColor(petId) {
  return PET_COLORS[petId % PET_COLORS.length];
}

// the small colored label with the pet name
function petTag(petId) {
  return '<span class="pet-tag ' + getPetColor(petId) + '">' + safe(getPetName(petId)) + '</span>';
}

// fills a pet dropdown inside a form (meal, visit, vaccine) with the saved pets
function fillPetOptions(selectId) {
  let select = document.getElementById(selectId);
  let pets = getList(PETS_KEY);
  let html = '<option value="">Choose...</option>';
  for (let i = 0; i < pets.length; i++) {
    html = html + '<option value="' + pets[i].id + '">' + safe(pets[i].name) + '</option>';
  }
  select.innerHTML = html;
}

// ---------- 5. the daily meal checklist (used by the dashboard and the food page) ----------

// looks for a tick saved today for this pet and meal, gives back null if there is none
function findCheck(petId, type) {
  let checks = getList(CHECKS_KEY);
  let today = getToday();
  for (let i = 0; i < checks.length; i++) {
    if (checks[i].date === today && checks[i].petId === petId && checks[i].mealType === type) {
      return checks[i];
    }
  }
  return null;
}

// saves a tick for today
function markFed(petId, type) {
  if (findCheck(petId, type) === null) {
    addItem(CHECKS_KEY, { date: getToday(), petId: petId, mealType: type });
  }
}

// removes the tick
function unmarkFed(petId, type) {
  let check = findCheck(petId, type);
  if (check !== null) {
    deleteItem(CHECKS_KEY, check.id);
  }
}

// builds today's list: every pet x every meal in MEAL_SLOTS
// the ticks are saved with the date, so the list starts fresh every day
function getTodayMeals() {
  let pets = getList(PETS_KEY);
  let now = getNowTime();
  let items = [];
  for (let s = 0; s < MEAL_SLOTS.length; s++) {
    for (let p = 0; p < pets.length; p++) {
      let item = {
        petId: pets[p].id,
        slot: s,
        label: MEAL_SLOTS[s].label,
        time: MEAL_SLOTS[s].time,
        checked: false,
        overdue: false,
        statusText: "Upcoming",
        statusClass: "badge-info"
      };
      if (findCheck(item.petId, MEAL_SLOTS[s].type) !== null) {
        item.checked = true;
        item.statusText = "Done";
        item.statusClass = "badge-success";
      } else if (now >= item.time) {
        item.overdue = true;
        item.statusText = "Overdue";
        item.statusClass = "badge-danger";
      }
      items.push(item);
    }
  }
  return items;
}

// runs when a checkbox is clicked
// every page that has a checklist has its own showEverything() that redraws the page
function tickMeal(petId, slot, checkbox) {
  let focused = document.activeElement === checkbox;
  let checkId = checkbox.id;
  let type = MEAL_SLOTS[slot].type;
  if (checkbox.checked) {
    markFed(petId, type);
  } else {
    unmarkFed(petId, type);
  }
  showEverything();
  if (focused) {
    let updatedCheckbox = document.getElementById(checkId);
    if (updatedCheckbox !== null) {
      updatedCheckbox.focus();
    }
  }
}

// draws the checklist and the progress bar
// word is the end of the progress text, example "done" gives "3 of 8 done"
function showMealChecklist(listId, fillId, textId, word) {
  let items = getTodayMeals();
  let html = "";
  let done = 0;
  for (let i = 0; i < items.length; i++) {
    let item = items[i];
    let checkId = "meal-check-" + item.petId + "-" + item.slot;
    let rowClass = "check-item";
    let checkedText = "";
    if (item.checked) {
      rowClass = "check-item done";
      checkedText = " checked";
      done++;
    }
    html = html + '<li class="' + rowClass + '">' +
      '<label><span class="check-control"><input type="checkbox" id="' + checkId + '"' + checkedText +
      ' onchange="tickMeal(' + item.petId + ', ' + item.slot + ', this)">' +
      '<span class="check-box" aria-hidden="true"><span>&#10003;</span></span></span>' +
      '<span class="check-name">' + item.label + '</span>' + petTag(item.petId) + '</label>' +
      '<span class="time">' + formatTime(item.time) + '</span>' +
      '<span class="badge ' + item.statusClass + '">' + item.statusText + '</span>' +
      '</li>';
  }
  if (items.length === 0) {
    html = '<li class="check-item">no pets yet, add one on the pets page</li>';
  }
  document.getElementById(listId).innerHTML = html;

  let percent = 0;
  if (items.length > 0) {
    percent = Math.round(done / items.length * 100);
  }
  document.getElementById(fillId).style.width = percent + "%";
  document.getElementById(textId).textContent = done + " of " + items.length + " " + word;
}

// ---------- 6. next vet visit (used by the dashboard and the vet page) ----------

// visits without a time stay upcoming until the date has passed
function visitHasPassed(visit) {
  let today = getToday();
  let time = visit.time || "";
  return visit.date < today ||
    (visit.date === today && time !== "" && time < getNowTime());
}

// the closest upcoming visit, gives back null if there is none
function getNextVisit() {
  let visits = getList(VISITS_KEY);
  let next = null;
  for (let i = 0; i < visits.length; i++) {
    let visit = visits[i];
    if (!visitHasPassed(visit)) {
      if (next === null || visit.date + (visit.time || "") < next.date + (next.time || "")) {
        next = visit;
      }
    }
  }
  return next;
}

// fills the green "next vet visit" card
function showNextVisit() {
  let visit = getNextVisit();
  document.getElementById("visitCountdown").hidden = visit === null;
  if (visit === null) {
    document.getElementById("nextVisitTitle").textContent = "No upcoming visits.";
    document.getElementById("nextVisitInfo").textContent = "";
    return;
  }
  let days = daysUntil(visit.date);
  if (days === 0) {
    document.getElementById("visitDays").textContent = "Today";
    document.getElementById("visitDaysText").textContent = "";
  } else {
    document.getElementById("visitDays").textContent = days;
    if (days === 1) {
      document.getElementById("visitDaysText").textContent = "day to go";
    } else {
      document.getElementById("visitDaysText").textContent = "days to go";
    }
  }
  document.getElementById("nextVisitTitle").innerHTML = safe(getPetName(visit.petId)) + " &middot; " + safe(visit.reason);
  let info = formatDateWithDay(visit.date);
  if (visit.time) {
    info = info + " &middot; " + formatTime(visit.time);
  }
  if (visit.clinic !== "") {
    info = info + " &middot; " + safe(visit.clinic);
  }
  document.getElementById("nextVisitInfo").innerHTML = info;
}

// ---------- 7. vaccines (used by the dashboard and the vet page) ----------

// works out the status from the due date: overdue, due soon (30 days or less) or up to date
function getVaccineStatus(dueDate) {
  let days = daysUntil(dueDate);
  if (days < 0) {
    return { text: "Overdue", cssClass: "badge-danger", days: days };
  }
  if (days <= 30) {
    return { text: "Due soon", cssClass: "badge-warning", days: days };
  }
  return { text: "Up to date", cssClass: "badge-success", days: days };
}

// draws the vaccine list, closest due date first
// maxItems = how many to show, withDelete = true adds a delete button to every row
function showVaccineList(listId, maxItems, withDelete) {
  let vaccines = getList(VACCINES_KEY);
  sortByKey(vaccines, "due", "asc");

  let html = "";
  for (let i = 0; i < vaccines.length && i < maxItems; i++) {
    let vaccine = vaccines[i];
    let status = getVaccineStatus(vaccine.due);
    let dueText = "due " + formatDate(vaccine.due);
    if (status.days < 0) {
      dueText = "was due " + formatDate(vaccine.due);
    }
    html = html + '<li>' +
      '<div><div class="item-title">' + safe(vaccine.name) + '</div>' +
      '<div class="item-sub">' + safe(getPetName(vaccine.petId)) + ' &middot; ' + dueText + '</div></div>' +
      '<span class="badge ' + status.cssClass + '">' + status.text + '</span>';
    if (withDelete) {
      html = html + '<button type="button" class="btn btn-danger btn-small" onclick="deleteVaccine(' + vaccine.id + ')">Delete</button>';
    }
    html = html + '</li>';
  }
  if (vaccines.length === 0) {
    html = '<li>no vaccines added yet</li>';
  }
  document.getElementById(listId).innerHTML = html;
}