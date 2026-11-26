// storage.js - saves and loads all the data in the browser (localStorage)
// every list (pets, meals, visits...) is saved under its own name (key)
// every item in a list is an object with an id, example: { id: 1, name: "luna" }

// the names of the lists, i use these instead of typing the strings every time
var PETS_KEY = "pets";
var MEALS_KEY = "meals";
var VISITS_KEY = "visits";
var VACCINES_KEY = "vaccines";
var CHECKS_KEY = "checks";

// remembers that the demo pets were already added (so they are only added once)
var DEMO_KEY = "demoAdded";

// gets a whole list from the browser, example: getList(PETS_KEY)
// if nothing is saved yet it gives back an empty list
function getList(key) {
  let text = localStorage.getItem(key);
  if (text === null) {
    return [];
  }
  return JSON.parse(text);
}

// saves a whole list in the browser (the list is turned into text first)
function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

// makes a new id = the biggest id in the list + 1
function makeId(list) {
  let biggest = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i].id > biggest) {
      biggest = list[i].id;
    }
  }
  return biggest + 1;
}

// adds a new item to a list and gives back the item with its new id
function addItem(key, item) {
  let list = getList(key);
  item.id = makeId(list);
  list.push(item);
  saveList(key, list);
  return item;
}

// finds one item by its id, gives back null if it is not there
function findById(key, id) {
  let list = getList(key);
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === Number(id)) {
      return list[i];
    }
  }
  return null;
}

// replaces the item that has this id with newData, gives back true if it worked
function updateItem(key, id, newData) {
  let list = getList(key);
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === Number(id)) {
      newData.id = Number(id);
      list[i] = newData;
      saveList(key, list);
      return true;
    }
  }
  return false;
}

// deletes the item that has this id
function deleteItem(key, id) {
  let list = getList(key);
  let newList = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].id !== Number(id)) {
      newList.push(list[i]);
    }
  }
  saveList(key, newList);
}

// adds the 2 demo pets the very first time the website is opened
// (if they are deleted later they do not come back)
function addDemoPets() {
  if (localStorage.getItem(DEMO_KEY) !== null) {
    return;
  }
  localStorage.setItem(DEMO_KEY, "yes");
  if (getList(PETS_KEY).length > 0) {
    return;
  }
  addItem(PETS_KEY, { name: "Sky (demo)", species: "bird", breed: "Lovebird", birthdate: "2024-03-10", weight: 0.05 });
  addItem(PETS_KEY, { name: "Milo (demo)", species: "cat", breed: "Domestic shorthair", birthdate: "2022-06-15", weight: 4.3 });
}

addDemoPets();