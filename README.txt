RECIPE FINDER — IS231 Web Technology, Project 1, Phase 2
======================================================

Project number: 1
Project name:   Recipe Finder
Group number:   _group number_
Course:         IS231 Web Technology, 2026-2027, first semester
Team:           _name_ (ID), _name_ (ID), _name_ (ID), _name_ (ID), _name_ (ID)

This file is the plain-text submission README required by the Phase 2 brief.
The same content is in README.md. Fill in the group number and student names
and IDs before submission.

HOW TO RUN
----------
Open index.html in a modern browser. No install, server, framework, library or
build step. The site starts empty: no users, recipes or favorites are
hard-coded. Register an administrator and a user through signup.html, log in,
and add recipes as the administrator. Refresh keeps data (localStorage) and
the login (sessionStorage); closing the tab ends the session unless
"Remember me" was ticked.

PAGES (eight-page baseline)
---------------------------
index.html                 Home / landing (public)
signup.html                Sign up (guest)
login.html                 Login (guest)
recipes.html               Recipe browse and search (user)
recipe-details.html?id=4   Recipe details (user)
favorites.html             My Favorites (user)
admin-dashboard.html       Admin recipe list/dashboard (admin)
recipe-form.html           Add recipe (admin)
recipe-form.html?id=4      Edit recipe (admin)

Extra: access-denied.html. The Phase 1 state pages (admin-empty.html,
favorites-empty.html, recipes-no-results.html, recipe-form-edit.html) are
thin aliases that redirect to the dynamic pages, so old links still work.

FILES
-----
css/   base.css, recipes.css, recipe-details.css, favorites.css, favorite.css,
       admin.css, recipe-form.css (all styling is external; no style=)
js/    storage.js, auth.js, validation.js, ui.js, nav.js, guard.js,
       recipes.js, ingredient-rows.js, and one page script per page
       (all JavaScript is external; no inline handlers or script blocks)
images/hero.webp, favicon.svg, README.md, README.txt, docs/

STORAGE
-------
localStorage holds users, recipes, favorites and id counters (each key is one
JSON array). sessionStorage holds the current login only. Logout clears it.
The optional "Remember me" copies the public session to localStorage until
logout. All keys start with recipeFinder_.

Tables (localStorage):
  recipeFinder_users      { id, username, email, password, role }
                          role = user | admin; password is a hash
  recipeFinder_recipes    { id, name, course, ingredients, description,
                            createdBy }
                          ingredients = [ { name, quantity }, ... ]
                          description = instructions, one step per line
                          createdBy = admin user id
  recipeFinder_favorites  { id, userId, recipeId }
  recipeFinder_users_nextId
  recipeFinder_recipes_nextId
  recipeFinder_favorites_nextId

Session (sessionStorage):
  recipeFinder_session    { id, username, role } (never the password)
  recipeFinder_flash      one-shot success message after a redirect
Remembered session (localStorage, only with "Remember me"):
  recipeFinder_remember   { id, username, role }

Every record has a unique numeric id (the system-generated ID). Counter keys
grow on insert, so ids are never reused after a delete. Tables are related by
id, not by copying data.

storage.js is the only file that touches localStorage/sessionStorage. It
provides getAll(table), getById(table, id), insert(table, record),
update(table, id, changes), remove(table, id), find(table, predicate), plus
session and flash helpers. getAll returns [] for missing or corrupted JSON
(try/catch). auth.js provides setSession, getSession, clearSession,
requireLogin, requireRole, homeForRole, findUserByUsername,
findUserByEmail, hashPassword and verifyPassword. The session stores only id,
username and role.

VALIDATION
----------
HTML5 attributes own every rule they can express; novalidate is not used.
JavaScript only handles whitespace-only input, cross-field comparisons, and
checks against stored data or run-time rows. Failures use
field.setCustomValidity(message), so the browser blocks submit and shows the
message. Checks run on input, change and submit. Run-time rows carry the same
HTML5 attributes as static fields.

Sign-up (HTML5): username required, minlength 3, maxlength 20,
pattern [A-Za-z0-9_]+ with title; email type=email and required; password
required, minlength 8, pattern (?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,} with
title; confirm password required; role required select with an empty first
option, then User and Administrator.
Sign-up (JavaScript): confirm password must equal password (re-checked when
either password changes); username unique ignoring case; email unique ignoring
case; trim all text and reject whitespace-only values.

Login (HTML5): username and password required.
Login (JavaScript): the pair must match a stored user; one generic message
"Invalid username or password" is shown for any wrong combination. Logged-in
users who open login/sign-up are redirected to their role's home.

Recipe form (HTML5): name required, minlength 3, maxlength 60; course required
select with an empty first option, then Appetizer, Main Course, Dessert;
ingredient name required, minlength 2, maxlength 40; quantity required;
description/instructions textarea required, minlength 20.
Recipe form (JavaScript): recipe name unique ignoring case, skipping the
recipe being edited; starts with one ingredient row; "Add ingredient" adds
rows with a Remove button; the last row cannot be removed; no duplicate
ingredient names in one recipe; trim text and reject whitespace-only values.

Search (HTML5): text inputs for name and ingredient, and a course select.
Search (JavaScript): trims text and ignores case. An empty search shows all
recipes. Filled filters combine with AND; name and ingredient match parts of
words, course matches exactly. Results use the same cards, show the count, and
show the Phase 1 no-results message. Clear resets the filters.

FEATURES
--------
- One navbar built by nav.js from the session: guests see Home/Login/Sign Up;
  users see Home/Browse Recipes/My Favorites/username/Logout; admins see
  Manage Recipes/Add Recipe/username/Logout. The current page has
  aria-current="page".
- Home shows featured recipes from storage and an empty state on a new site.
- Details reads ?id= with URLSearchParams and shows a not-found state for an
  unknown id. The Favorite button updates storage and its label immediately.
- My Favorites shows only the logged-in user's recipes. Remove deletes the
  stored favorite and refreshes. A recipe is favorited at most once per user;
  two users can favorite the same recipe independently.
- Admin list: Edit, Delete, Add Recipe. The delete dialog names the recipe,
  says it will be removed from the catalogue and from every user's favorites,
  and warns that it is permanent and cannot be undone. Cancel leaves data
  untouched; only Delete calls remove(). Deleting a recipe also deletes its
  favorites.
- Add/Edit is one page. Edit pre-fills all fields and ingredient rows. Saving
  inserts or updates, keeps id and createdBy unchanged, and shows a success
  message on the dashboard.
- Permissions are checked inside recipes.js, not only by hidden buttons:
  non-admins cannot add/edit/delete even by calling the function or typing an
  admin URL (access-denied.html). Favorite writes require a signed-in user and
  only affect that user's records.
- Stored text is inserted with textContent, never innerHTML.

ASSUMPTIONS
-----------
1. All administrators share one catalogue and can edit/delete any recipe;
   createdBy is stored and never changes on edit.
2. Instructions live in description, one step per line; the details page
   renders one numbered item per non-empty line.
3. An empty search shows all recipes. Filters combine with AND; the ingredient
   filter checks every ingredient, ignoring case and partial words.
4. All data is per browser/profile because it lives in localStorage.
5. sessionStorage logs out a new tab; "Remember me" is the exception.
6. The six Phase 1 sample recipes are not seeded. A new site is empty, and
   recipes come only from the admin form.
7. Course values are stored as appetizer, main-course and dessert and shown as
   Appetizer, Main Course and Dessert.
8. There is no server-side authorization in Phase 2; the checks in recipes.js
   are the enforcement layer.

PASSWORDS AND SECURITY
----------------------
Passwords are hashed in the browser with the Web Crypto API
(crypto.subtle.digest('SHA-256', ...)), with a small fallback for browsers
without Web Crypto. Only the hash is stored, and login compares hashes.
localStorage is still unsafe for real credentials: anyone can open DevTools
and read or change every localStorage value, and a client-side hash cannot
protect weak passwords from someone with access to the browser. Phase 3
replaces this with real server-side storage and authentication, where
passwords are salted and hashed on the server and never exposed to page
scripts.

LIMITATIONS
-----------
Modern Chrome, Edge or Firefox. No network, CDN, web font, framework, library,
backend, email or password reset. Clearing browser data removes all site data.
Phase 1 docs are kept in docs/ as history; Phase 2 replaces the static role
variants, CSS-only states and sample content with JavaScript and storage.
SUBMISSION CHECKLIST
--------------------
1. Replace the bracketed fields on cover.html (group number, TA name, and the
   five student names/IDs). It can be opened in a browser and printed/saved as
   PDF if a separate cover is required.
2. Replace _group number_, _name_ and _ID_ in README.md and README.txt.
3. Demo path: register an admin and a user, log in, add a few recipes,
   refresh, edit one, delete one (cancel once, then confirm), search with two
   filters, favorite a recipe, log out and watch the navbar change, then open
   admin-dashboard.html as a user to show access-denied.html.
4. Zip the folder as LeaderID_1_TAName_2.zip (or .rar) and submit through the
   team leader. The archive contains only source files, css/, js/, images/,
   docs/, README.md, README.txt and cover.html - no tests or dependencies.
