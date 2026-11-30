// pets.js - the pets page: add, edit, delete and show the pets
// needs storage.js and common.js loaded before it

// null = adding a new pet, a number = the id of the pet i am editing
var editingId = null;

// draws all the pet cards
function showPets() {
  let pets = getList(PETS_KEY);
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
      '<div class="row">' +
      '<button type="button" class="btn btn-secondary btn-small" onclick="editPet(' + pet.id + ')">Edit</button>' +
      '<button type="button" class="btn btn-danger btn-small" onclick="deletePet(' + pet.id + ')">Delete</button>' +
      '</div>' +
      '</article>';
  }
  if (pets.length === 0) {
    html = '<p>no pets yet, add your first one with the form above</p>';
  }
  document.getElementById("petList").innerHTML = html;

  if (pets.length === 1) {
    document.getElementById("petCount").textContent = "1 pet";
  } else {
    document.getElementById("petCount").textContent = pets.length + " pets";
  }
}

// runs when the form is submitted: checks the fields, then saves the pet
function savePet(event) {
  event.preventDefault();
  clearFormFeedback("petForm");

  let name = document.getElementById("petName").value.trim();
  let species = document.getElementById("petSpecies").value;
  let breed = document.getElementById("petBreed").value.trim();
  let birthdate = document.getElementById("petBirthdate").value;
  let weight = document.getElementById("petWeight").value;

  let ok = true;
  if (name === "") {
    setError("petNameError", "please enter a name");
    ok = false;
  } else if (name.length > 20) {
    setError("petNameError", "the name is too long (20 letters max)");
    ok = false;
  }
  if (species === "") {
    setError("petSpeciesError", "please choose a species");
    ok = false;
  }
  if (breed.length > 30) {
    setError("petBreedError", "the breed is too long (30 letters max)");
    ok = false;
  }
  if (birthdate === "") {
    setError("petBirthdateError", "please pick a birthdate");
    ok = false;
  } else if (birthdate > getToday()) {
    setError("petBirthdateError", "the birthdate cannot be in the future");
    ok = false;
  }
  if (weight === "" || Number(weight) <= 0) {
    setError("petWeightError", "enter a weight bigger than 0");
    ok = false;
  }
  if (ok === false) {
    focusFirstError("petForm");
    return;
  }

  let pet = {
    name: name,
    species: species,
    breed: breed,
    birthdate: birthdate,
    weight: Number(weight)
  };
  let message = "Changes saved.";
  if (editingId === null) {
    addItem(PETS_KEY, pet);
    message = "Pet added.";
  } else {
    updateItem(PETS_KEY, editingId, pet);
  }

  document.getElementById("petForm").reset();
  showPets();
  document.getElementById("petFormStatus").textContent = message;
}

// puts the pet's info in the form so it can be changed
function editPet(id) {
  let pet = findById(PETS_KEY, id);
  if (pet === null) {
    return;
  }
  clearFormFeedback("petForm");
  document.getElementById("petName").value = pet.name;
  document.getElementById("petSpecies").value = pet.species;
  document.getElementById("petBreed").value = pet.breed;
  document.getElementById("petBirthdate").value = pet.birthdate;
  document.getElementById("petWeight").value = pet.weight;
  document.getElementById("formTitle").textContent = "Edit pet";
  document.getElementById("petReset").textContent = "Cancel edit";
  editingId = pet.id;
  document.getElementById("petName").focus();
}

// runs when the clear button is clicked (or the form is reset after saving)
function cancelEdit() {
  editingId = null;
  document.getElementById("formTitle").textContent = "Add a pet";
  document.getElementById("petReset").textContent = "Clear";
  clearFormFeedback("petForm");
}

// deletes every item that belongs to one pet (meals, visits...)
function removeByPet(key, petId) {
  let list = getList(key);
  let newList = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].petId !== Number(petId)) {
      newList.push(list[i]);
    }
  }
  saveList(key, newList);
}

// deletes a pet and everything saved for it
function deletePet(id) {
  let sure = confirm("delete this pet and everything saved for it?");
  if (sure === false) {
    return;
  }
  deleteItem(PETS_KEY, id);
  removeByPet(MEALS_KEY, id);
  removeByPet(VISITS_KEY, id);
  removeByPet(VACCINES_KEY, id);
  removeByPet(CHECKS_KEY, id);
  if (editingId === Number(id)) {
    document.getElementById("petForm").reset();
  }
  showPets();
}

// ---------- start ----------
document.getElementById("petForm").addEventListener("submit", savePet);
document.getElementById("petForm").addEventListener("reset", cancelEdit);
showPets();
