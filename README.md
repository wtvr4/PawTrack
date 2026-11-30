# PawTrack

![Banner](/images/Banner.png)

A simple website for keeping track of your pets: their meals, vet visits and vaccines, all in one place.

**Live site:** [PawTrack](https://pawtrackprjct.netlify.app/)
---

## The problem

If you have a pet, there's a lot to remember. Did I feed the cat this morning? When's the next vet appointment? Is the rabies booster due soon, or did I miss it? Most people end up with notes on their phone, random photos of vet papers and a lot of guessing.

## The solution

PawTrack puts all of that on one website. You add your pets once, and then the site shows you what needs doing today, what's coming up and what's overdue. There's no account, no server and nothing to install. You just open the page.

## Features

**Dashboard**
- Today's date and quick numbers (pets, tasks left, overdue, next vet visit)
- A card for each pet with a status badge
- Today's checklist and a vaccine list

**Pets**
- Add, edit and delete pets
- Age is worked out from the birthdate
- Two demo pets are added the first time you open the site

**Food**
- Daily meal checklist that resets every day
- Log what a pet ate
- Meal log with All / Today / This week filters

**Vet and vaccines**
- Book vet visits and see a countdown to the next one
- Add vaccines and see if they're up to date, due soon or overdue

**Other**
- Forms check your input and show error messages

## How it's built

Only HTML, CSS and JavaScript, no frameworks and no backend. The data is saved in the browser's localStorage, so it stays there after you close the page.

```
PawTrack/
├── index.html          the dashboard
├── html/
│   ├── pets.html
│   ├── food.html
│   └── vet.html
├── css/
│   └── style.css       one stylesheet for every page
├── js/
│   ├── storage.js      saving and loading data
│   ├── common.js       shared helpers (dates, checklist, pet tags)
│   ├── dashboard.js
│   ├── pets.js
│   ├── food.js
│   └── vet.js
└── images/
```

Every page loads `storage.js`, then `common.js`, then its own file. The order matters because the page files use functions from the first two.

## Team

| Name | ID | Role |
|------|------|------|
| Mohamed Badir AlAli | U24103054 | Shared work equally |
| Dawn Saju | U25101915 | Shared work equally |
| Awad Alketbi | U22201248 | Shared work equally |
| Mayed Alhammadi | U24100448 | Shared work equally |

## Future expansion

- A medicine tracker with reminders
- A weight history for each pet, with a small chart
- A portion calculator for how much to feed
- Photos for each pet
- Real accounts and a database, so the data can be shared between devices and family members
