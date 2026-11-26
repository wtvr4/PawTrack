// food.js - the food page: today's meals and the meal log
// needs storage.js and common.js loaded before it

// which meals the log shows: "all", "today" or "week"
var currentFilter = "all";

// redraws everything on this page (common.js calls this after a checkbox is clicked)
function showEverything() {
  showMealChecklist("mealChecklist", "mealProgressFill", "mealProgressText", "fed");
  showMealLog();
}

// true if the meal should be shown with the filter that is picked
function mealMatchesFilter(meal) {
  if (currentFilter === "today") {
    return meal.date === getToday();
  }
  if (currentFilter === "week") {
    let days = daysUntil(meal.date);
    return days <= 0 && days > -7;
  }
  return true;
}

// draws the meal log list, newest meal first
function showMealLog() {
  let all = getList(MEALS_KEY);
  let meals = [];
  for (let i = 0; i < all.length; i++) {
    if (mealMatchesFilter(all[i])) {
      all[i].sortKey = all[i].date + " " + all[i].time;
      meals.push(all[i]);
    }
  }
  sortByKey(meals, "sortKey", "desc");

  let html = "";
  for (let i = 0; i < meals.length; i++) {
    let meal = meals[i];
    html = html + '<li>' +
      '<div>' +
      '<div class="item-title">' + safe(meal.food) + ' &middot; ' + meal.amount + ' g</div>' +
      '<div class="item-sub">' + capitalize(meal.mealType) + ' &middot; ' + formatDate(meal.date) + ' &middot; ' + formatTime(meal.time) + '</div>' +
      petTag(meal.petId) +
      '</div>' +
      '<button type="button" class="btn btn-danger btn-small" onclick="deleteMeal(' + meal.id + ')">Delete</button>' +
      '</li>';
  }
  if (meals.length === 0) {
    html = '<li>no meals logged here yet</li>';
  }
  document.getElementById("mealLog").innerHTML = html;
}

// picks a filter, colors the right button and redraws the list
function setFilter(name) {
  currentFilter = name;
  document.getElementById("filterAll").className = "chip";
  document.getElementById("filterToday").className = "chip";
  document.getElementById("filterWeek").className = "chip";
  if (name === "all") {
    document.getElementById("filterAll").className = "chip active";
  }
  if (name === "today") {
    document.getElementById("filterToday").className = "chip active";
  }
  if (name === "week") {
    document.getElementById("filterWeek").className = "chip active";
  }
  showMealLog();
}

function filterAll() {
  setFilter("all");
}

function filterToday() {
  setFilter("today");
}

function filterWeek() {
  setFilter("week");
}

// runs when the meal form is submitted: checks the fields, then saves the meal
function saveMeal(event) {
  event.preventDefault();
  clearErrors("mealForm");

  let petId = document.getElementById("mealPet").value;
  let mealType = document.getElementById("mealType").value;
  let food = document.getElementById("mealFood").value.trim();
  let amount = document.getElementById("mealAmount").value;
  let time = document.getElementById("mealTime").value;

  let ok = true;
  if (petId === "") {
    setError("mealPetError", "please choose a pet");
    ok = false;
  }
  if (food === "") {
    setError("mealFoodError", "please enter the food");
    ok = false;
  } else if (food.length > 30) {
    setError("mealFoodError", "too long (30 letters max)");
    ok = false;
  }
  if (amount === "" || Number(amount) <= 0) {
    setError("mealAmountError", "enter an amount bigger than 0");
    ok = false;
  }
  if (time === "") {
    setError("mealTimeError", "please pick a time");
    ok = false;
  }
  if (ok === false) {
    return;
  }

  let meal = {
    petId: Number(petId),
    mealType: mealType,
    food: food,
    amount: Number(amount),
    time: time,
    date: getToday()
  };
  addItem(MEALS_KEY, meal);

  // a morning or evening meal also ticks the checklist
  if (mealType === "morning" || mealType === "evening") {
    markFed(meal.petId, mealType);
  }

  document.getElementById("mealForm").reset();
  fillPetOptions("mealPet");
  showEverything();
}

function deleteMeal(id) {
  deleteItem(MEALS_KEY, id);
  showMealLog();
}

// ---------- start ----------
fillPetOptions("mealPet");
document.getElementById("mealForm").addEventListener("submit", saveMeal);
document.getElementById("filterAll").addEventListener("click", filterAll);
document.getElementById("filterToday").addEventListener("click", filterToday);
document.getElementById("filterWeek").addEventListener("click", filterWeek);

showEverything();