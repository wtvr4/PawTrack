// vet.js - the vet page: visits, countdown and vaccines
// needs storage.js and common.js loaded before it

// redraws everything on this page
function showEverything() {
  showNextVisit();
  showVisits();
  showVaccineList("vaccineList", 1000, true);
}

// draws the visit table: upcoming visits first (closest first), then past visits (newest first)
function showVisits() {
  let all = getList(VISITS_KEY);
  let today = getToday();
  let upcoming = [];
  let past = [];
  for (let i = 0; i < all.length; i++) {
    all[i].sortKey = all[i].date + " " + (all[i].time || "");
    if (visitHasPassed(all[i])) {
      past.push(all[i]);
    } else {
      upcoming.push(all[i]);
    }
  }
  sortByKey(upcoming, "sortKey", "asc");
  sortByKey(past, "sortKey", "desc");
  let visits = [];
  for (let i = 0; i < upcoming.length; i++) {
    visits.push(upcoming[i]);
  }
  for (let i = 0; i < past.length; i++) {
    visits.push(past[i]);
  }

  let html = "";
  for (let i = 0; i < visits.length; i++) {
    let visit = visits[i];

    let dateText = formatDate(visit.date);
    if (visit.time) {
      dateText = dateText + "<br>" + formatTime(visit.time);
    }
    let reasonText = safe(visit.reason);
    if (visit.notes !== "") {
      reasonText = reasonText + "<br><small>" + safe(visit.notes) + "</small>";
    }
    let clinicText = "-";
    if (visit.clinic !== "") {
      clinicText = safe(visit.clinic);
    }
    let costText = "-";
    if (visit.cost !== "") {
      costText = "AED " + visit.cost;
    }
    let status = '<span class="badge badge-neutral">Past</span>';
    if (i < upcoming.length && visit.date === today) {
      status = '<span class="badge badge-warning">Today</span>';
    } else if (i < upcoming.length) {
      status = '<span class="badge badge-info">Upcoming</span>';
    }

    html = html + '<tr>' +
      '<td>' + dateText + '</td>' +
      '<td>' + petTag(visit.petId) + '</td>' +
      '<td>' + reasonText + '</td>' +
      '<td>' + clinicText + '</td>' +
      '<td>' + costText + '</td>' +
      '<td>' + status + '</td>' +
      '<td><button type="button" class="btn btn-danger btn-small" onclick="deleteVisit(' + visit.id + ')">Delete</button></td>' +
      '</tr>';
  }
  if (visits.length === 0) {
    html = '<tr><td colspan="7">no visits yet</td></tr>';
  }
  document.getElementById("visitBody").innerHTML = html;
}

// runs when the visit form is submitted: checks the fields, then saves the visit
function saveVisit(event) {
  event.preventDefault();
  clearFormFeedback("visitForm");

  let petId = document.getElementById("visitPet").value;
  let date = document.getElementById("visitDate").value;
  let time = document.getElementById("visitTime").value;
  let reason = document.getElementById("visitReason").value.trim();
  let clinic = document.getElementById("visitClinic").value.trim();
  let cost = document.getElementById("visitCost").value;
  let notes = document.getElementById("visitNotes").value.trim();

  let ok = true;
  if (petId === "") {
    setError("visitPetError", "please choose a pet");
    ok = false;
  }
  if (date === "") {
    setError("visitDateError", "please pick a date");
    ok = false;
  }
  if (reason === "") {
    setError("visitReasonError", "please enter a reason");
    ok = false;
  } else if (reason.length > 40) {
    setError("visitReasonError", "too long (40 letters max)");
    ok = false;
  }
  if (cost !== "" && Number(cost) < 0) {
    setError("visitCostError", "the cost cannot be negative");
    ok = false;
  }
  if (ok === false) {
    focusFirstError("visitForm");
    return;
  }

  let costValue = "";
  if (cost !== "") {
    costValue = Number(cost);
  }
  let visit = {
    petId: Number(petId),
    date: date,
    time: time,
    reason: reason,
    clinic: clinic,
    cost: costValue,
    notes: notes
  };
  addItem(VISITS_KEY, visit);

  document.getElementById("visitForm").reset();
  fillPetOptions("visitPet");
  showEverything();
  document.getElementById("visitFormStatus").textContent = "Visit saved.";
}

function deleteVisit(id) {
  deleteItem(VISITS_KEY, id);
  showEverything();
}

// runs when the vaccine form is submitted: checks the fields, then saves the vaccine
function saveVaccine(event) {
  event.preventDefault();
  clearFormFeedback("vaccineForm");

  let petId = document.getElementById("vaccinePet").value;
  let name = document.getElementById("vaccineName").value.trim();
  let given = document.getElementById("vaccineGiven").value;
  let due = document.getElementById("vaccineDue").value;

  let ok = true;
  if (petId === "") {
    setError("vaccinePetError", "please choose a pet");
    ok = false;
  }
  if (name === "") {
    setError("vaccineNameError", "please enter the vaccine name");
    ok = false;
  } else if (name.length > 30) {
    setError("vaccineNameError", "too long (30 letters max)");
    ok = false;
  }
  if (due === "") {
    setError("vaccineDueError", "please pick the next due date");
    ok = false;
  } else if (given !== "" && due <= given) {
    setError("vaccineDueError", "the due date must be after the date given");
    ok = false;
  }
  if (ok === false) {
    focusFirstError("vaccineForm");
    return;
  }

  let vaccine = {
    petId: Number(petId),
    name: name,
    given: given,
    due: due
  };
  addItem(VACCINES_KEY, vaccine);

  document.getElementById("vaccineForm").reset();
  fillPetOptions("vaccinePet");
  showEverything();
  document.getElementById("vaccineFormStatus").textContent = "Vaccine saved.";
}

function deleteVaccine(id) {
  deleteItem(VACCINES_KEY, id);
  showEverything();
}

// ---------- start ----------
fillPetOptions("visitPet");
fillPetOptions("vaccinePet");
document.getElementById("visitForm").addEventListener("submit", saveVisit);
document.getElementById("vaccineForm").addEventListener("submit", saveVaccine);
document.getElementById("visitForm").addEventListener("reset", resetFormFeedback);
document.getElementById("vaccineForm").addEventListener("reset", resetFormFeedback);
showEverything();
