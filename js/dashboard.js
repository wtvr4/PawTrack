// dashboard.js - the home page, it only shows what the other pages saved
// needs storage.js and common.js loaded before it

// redraws everything on this page (common.js calls this after a checkbox is clicked)
function showEverything() {
  document.getElementById("todayDate").textContent = getTodayLabel();
  showStats();
  showPetCards();
  showMealChecklist("todayChecklist", "todayProgressFill", "todayProgressText", "done");
  showNextVisit();
  showVaccineList("vaccineSummary", 3, false);
}

// the 4 numbers at the top
function showStats() {
  let pets = getList(PETS_KEY);
  let petCount = pets.length;

  // tasks left = meals not ticked, overdue = meals not ticked after their time + overdue vaccines
  let meals = getTodayMeals();
  let left = 0;
  let overdue = 0;
  for (let i = 0; i < meals.length; i++) {
    if (meals[i].checked === false) {
      left++;
      if (meals[i].overdue) {
        overdue++;
      }
    }
  }
  let vaccines = getList(VACCINES_KEY);
  for (let i = 0; i < vaccines.length; i++) {
    if (getVaccineStatus(vaccines[i].due).days < 0) {
      overdue++;
    }
  }

  let nextText = "-";
  let visit = getNextVisit();
  if (visit !== null) {
    let days = daysUntil(visit.date);
    if (days === 0) {
      nextText = "Today";
    } else if (days === 1) {
      nextText = "1 day";
    } else {
      nextText = days + " days";
    }
  }

  document.getElementById("statPets").textContent = petCount;
  document.getElementById("statTasks").textContent = left;
  document.getElementById("statOverdue").textContent = overdue;
  document.getElementById("statNextVisit").textContent = nextText;
}

// the colored status label on a pet card, the most important thing comes first
function getPetBadge(pet, meals) {
  // 1. an overdue vaccine
  let vaccines = getList(VACCINES_KEY);
  for (let i = 0; i < vaccines.length; i++) {
    if (vaccines[i].petId === pet.id && getVaccineStatus(vaccines[i].due).days < 0) {
      return '<span class="badge badge-danger">Vaccine overdue</span>';
    }
  }

  // 2. an overdue meal
  let mealCount = 0;
  let mealsDone = 0;
  for (let i = 0; i < meals.length; i++) {
    if (meals[i].petId === pet.id) {
      mealCount++;
      if (meals[i].checked) {
        mealsDone++;
      }
      if (meals[i].overdue) {
        return '<span class="badge badge-danger">Meal overdue</span>';
      }
    }
  }

  // 3. a vet visit in the next 7 days
  let visits = getList(VISITS_KEY);
  for (let i = 0; i < visits.length; i++) {
    if (visits[i].petId === pet.id && !visitHasPassed(visits[i])) {
      let days = daysUntil(visits[i].date);
      if (days === 0) {
        return '<span class="badge badge-warning">Vet visit today</span>';
      }
      if (days > 0 && days <= 7) {
        if (days === 1) {
          return '<span class="badge badge-warning">Vet visit in 1 day</span>';
        }
        return '<span class="badge badge-warning">Vet visit in ' + days + ' days</span>';
      }
    }
  }

  // 4. all meals done
  if (mealCount > 0 && mealsDone === mealCount) {
    return '<span class="badge badge-success">All meals done</span>';
  }
  return '<span class="badge badge-neutral">Nothing due</span>';
}

// draws the pet cards
function showPetCards() {
  let pets = getList(PETS_KEY);
  let meals = getTodayMeals();
  let html = "";
  for (let i = 0; i < pets.length; i++) {
    let pet = pets[i];
    let info = capitalize(pet.species);
    if (pet.breed !== "") {
      info = info + " &middot; " + safe(pet.breed);
    }
    html = html + '<article class="pet-card">' +
      '<div class="pet-top">' +
      '<div class="avatar ' + getPetColor(pet.id) + '">' + safe(pet.name.charAt(0).toUpperCase()) + '</div>' +
      '<div><h3>' + safe(pet.name) + '</h3><p>' + info + '</p></div>' +
      '</div>' +
      '<div class="pet-facts">' +
      '<div><strong>' + getAge(pet.birthdate) + '</strong>Age</div>' +
      '<div><strong>' + pet.weight + ' kg</strong>Weight</div>' +
      '</div>' +
      getPetBadge(pet, meals) +
      '</article>';
  }
  if (pets.length === 0) {
    html = '<p>no pets yet, <a href="html/pets.html">add your first pet</a></p>';
  }
  document.getElementById("petList").innerHTML = html;
}

// ---------- start ----------
showEverything();