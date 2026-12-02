# Recipe Finder (IS231 Project 1, Phase 2)

Recipe Finder is a recipe catalogue: users discover recipes and save favorites,
while administrators maintain the recipe collection. Phase 1 was a static
HTML/CSS prototype. **Phase 2 turns it into a working website** with plain
JavaScript, browser storage, real validation, role-based sessions, and CRUD.
No frameworks, libraries, build step, or server is used.

## Team and cover page

- Project number: **1**
- Project name: **Recipe Finder**
- Group number: _group number_
- Course: IS231 Web Technology, Phase 2 (2026–2027, first semester)
- Member 1: _name_ — _ID_
- Member 2: _name_ — _ID_
- Member 3: _name_ — _ID_
- Member 4: _name_ — _ID_
- Member 5: _name_ — _ID_

> Fill in the group number and student names/IDs before submission.

## How to run

Open `index.html` in a modern browser. There is nothing to install and no
server to start. The site starts **empty**: no users, recipes, or favorites are
hard-coded. Create accounts through `signup.html`, log in, and add recipes as
an administrator. Refreshing keeps the data (localStorage) and keeps the login
(sessionStorage); closing the tab ends the session unless "Remember me" was
ticked.

Recommended demo path: register one administrator and one user, log in as the
administrator, add recipes, refresh, edit one, delete one (cancel once, then
confirm), log in as the user, search with two filters, favorite a recipe, open
My Favorites, remove it, log out, and try to open `admin-dashboard.html` as the
user.

## Pages

### Eight-page baseline (all dynamic)

| Page | File | Access |
|---|---|---|
| Home / landing | `index.html` | Public |
| Sign up | `signup.html` | Guest (logged-in users are sent home) |
| Login | `login.html` | Guest (logged-in users are sent home) |
| Recipe browse and search | `recipes.html` | User |
| Recipe details | `recipe-details.html?id=4` | User |
| My Favorites | `favorites.html` | User |
| Admin recipe list/dashboard | `admin-dashboard.html` | Admin |
| Add/Edit Recipe | `recipe-form.html`, `recipe-form.html?id=4` | Admin |

### Extra pages

| Page | Purpose |
|---|---|
| `access-denied.html` | Shown when a role opens a page it may not use |
| `cover.html` | Printable submission cover page with bracketed fields to fill in |
| `admin-empty.html` | Phase 1 alias; redirects to the dynamic empty admin list |
| `favorites-empty.html` | Phase 1 alias; redirects to the dynamic empty favorites list |
| `recipes-no-results.html` | Phase 1 alias; redirects to the dynamic no-results state |
| `recipe-form-edit.html` | Phase 1 alias; redirects to `recipe-form.html` keeping `?id=` |

The empty, no-results, and not-found states are now rendered by the real pages
from storage, so the old static demo variants are thin redirects. The Phase 1
footer "Demo: view as" links are gone: the navbar is built from the session.

## Files

```text
index.html, login.html, signup.html, recipes.html, recipe-details.html,
favorites.html, admin-dashboard.html, recipe-form.html, access-denied.html
admin-empty.html, favorites-empty.html, recipes-no-results.html, recipe-form-edit.html
css/
  base.css            shared design system, validation states, dialog, nav user
  recipes.css         browse/search grid and cards
  recipe-details.css  detail header, ingredient list, steps
  favorites.css       favorites grid
  favorite.css        (Phase 1 toggle styles, kept for reference)
  admin.css           admin page head, actions, dialog buttons
  recipe-form.css     admin form and ingredient rows
js/
  storage.js          the only file that touches localStorage/sessionStorage
  auth.js             session helpers, guards, password hashing
  validation.js       shared custom-validity validation helpers
  ui.js               DOM helpers; all stored text uses textContent
  nav.js              one navbar built from the session role
  guard.js            hides protected pages until the guard passes
  recipes.js          recipe and favorite business rules/permissions
  ingredient-rows.js  dynamic ingredient row component
  signup.js, login.js, home.js, browse.js, details.js, favorites.js,
  admin.js, recipe-form.js, access-denied.js, redirect.js
images/hero.webp, favicon.svg, README.md, README.txt, docs/
```

## Storage

### What goes where

- **localStorage** holds data that must survive closing the browser: users,
  recipes, favorites, and the id counters. Each table is one key holding a JSON
  array (`JSON.stringify` to save, `JSON.parse` to read).
- **sessionStorage** holds the current login only. It disappears when the tab
  closes, and Logout clears it immediately.
- **localStorage (optional "Remember me")** holds a copy of the public session
  so a remembered login is restored in a new tab. The password is never stored
  in a session.

Every key is prefixed with `recipeFinder_` so it cannot clash with another
site served from the same address.

### Tables and fields

| Key | Record fields | Notes |
|---|---|---|
| `recipeFinder_users` | `id`, `username`, `email`, `password`, `role` | `role` is `user` or `admin`; `password` is a hash |
| `recipeFinder_recipes` | `id`, `name`, `course`, `ingredients`, `description`, `createdBy` | `ingredients` is an array of `{ name, quantity }`; `description` holds the instructions, one step per line; `createdBy` is the admin's user id |
| `recipeFinder_favorites` | `id`, `userId`, `recipeId` | Relates a user to a recipe; names are looked up when displayed |
| `recipeFinder_users_nextId` | counter | Next user id |
| `recipeFinder_recipes_nextId` | counter | Next recipe id |
| `recipeFinder_favorites_nextId` | counter | Next favorite id |
| `recipeFinder_session` (sessionStorage) | `id`, `username`, `role` | Current login; never the password |
| `recipeFinder_flash` (sessionStorage) | string | One-shot success message shown after a redirect |
| `recipeFinder_remember` (localStorage) | `id`, `username`, `role` | Only when "Remember me" is ticked |

Every record has a unique numeric `id`, which is the system-generated ID from
the brief. Counters are incremented when a record is inserted, so an id is
never reused after a delete. Tables are related by id, not by copying data.

### Storage layer API (`js/storage.js`)

`getAll(table)`, `getById(table, id)`, `insert(table, record)`,
`update(table, id, changes)`, `remove(table, id)`, and
`find(table, predicate)`. `getAll` returns `[]` when the key is missing or the
JSON is corrupted (the parse is wrapped in `try/catch`). It also exposes the
session helpers used by `auth.js` and the one-shot flash message helpers. No
page script calls `localStorage` or `sessionStorage` directly.

### Session/auth helpers (`js/auth.js`)

`setSession(user, remember)`, `getSession()`, `clearSession()`,
`requireLogin()`, `requireRole(role)`, `homeForRole(role)`,
`findUserByUsername`, `findUserByEmail`, `hashPassword`, and `verifyPassword`.
`requireLogin()` sends guests to `login.html`; `requireRole()` sends a wrong
role to `access-denied.html`. The session stores only `id`, `username`, and
`role`.

## Validation

The rule is: **anything an HTML5 attribute can express stays in the HTML**.
JavaScript only handles whitespace-only values, cross-field comparisons, and
checks against stored data or rows created at run time. The browser's built-in
validation is left on (no `novalidate`), and each JavaScript check reports
through `field.setCustomValidity(message)`, so the browser blocks the submit
and shows the message. Checks run on `input`, on `change`, and again on
`submit`. Dynamic rows use the same attributes as static fields.

### Sign-up form

HTML5:

- Username: `required`, `minlength="3"`, `maxlength="20"`,
  `pattern="[A-Za-z0-9_]+"`, with a `title` explaining the format.
- Email: `type="email"`, `required`.
- Password: `required`, `minlength="8"`,
  `pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}"` with a `title`.
- Confirm password: `type="password"`, `required`.
- Role: `required` select with an empty first option, then **User** and
  **Administrator**.

JavaScript:

- Confirm password must equal password; the check re-runs when either password
  field changes, so editing the first field after confirming is caught.
- Username must be unique among stored users, ignoring case.
- Email must be unique among stored users, ignoring case.
- Every text value is trimmed before saving; whitespace-only values are
  rejected. (HTML5 `required` alone accepts spaces.)

### Login form

HTML5: username and password are both `required`.

JavaScript: the username and password must match a stored user. A wrong
combination produces the single generic message **"Invalid username or
password"**; the form never says which part was wrong. A logged-in visitor who
opens login or sign-up is redirected to the home page for their role.

### Recipe form (add/edit)

HTML5:

- Recipe name: `required`, `minlength="3"`, `maxlength="60"`.
- Course: `required` select with an empty first option, then Appetizer, Main
  Course, Dessert.
- Each ingredient row: name `required`, `minlength="2"`, `maxlength="40"`;
  quantity `required`.
- Description/instructions: `textarea`, `required`, `minlength="20"`.

JavaScript:

- Recipe name must be unique among recipes, ignoring case, skipping the recipe
  being edited.
- The form starts with one ingredient row. **Add ingredient** creates more
  rows with the same attributes and a Remove button; the last remaining row
  cannot be removed, so a recipe always has at least one ingredient.
- The same ingredient name cannot appear twice in one recipe (ignoring case
  and surrounding whitespace).
- Text values are trimmed before saving and whitespace-only values are
  rejected.

### Search form

HTML5: text inputs for recipe name and ingredient, and a course select. No
extra JavaScript validation is needed.

JavaScript trims the text and ignores case. **An empty search shows every
recipe**, and each filled filter narrows the result: name matches part of the
recipe name, ingredient matches any ingredient name, and course must match
exactly. All filled filters must match (AND). Results use the same cards as
the full list, with the result count and the Phase 1 no-results message when
nothing matches. **Clear** resets the filters.

## Features and permissions

- **Home** loads the shared navbar and featured recipes from storage; on a new
  empty site it shows the empty state.
- **Sign-up** stores the chosen role with the user, then redirects to login.
- **Login** starts the session and redirects users to Browse and admins to the
  dashboard.
- **Browse** is user-only and lists all recipes from storage.
- **Details** reads `?id=` with `URLSearchParams`, shows ingredients and
  numbered instructions, and shows a not-found state for an unknown id. The
  Favorite button adds/removes the favorite and changes immediately.
- **My Favorites** lists only the logged-in user's favorites. Remove deletes
  the stored favorite and refreshes the list. A recipe can be favorited only
  once per user; two users can favorite the same recipe independently.
- **Admin list** lists every recipe with Edit, Delete, and Add Recipe. The
  delete dialog names the recipe, says it will be removed from the catalogue
  and from every user's favorites, and warns that the action is permanent and
  cannot be undone. Cancel leaves the data untouched; only Delete calls
  `remove()`. Deleting a recipe also removes its favorites so no dangling
  records remain.
- **Add/Edit Recipe** is one page. Add mode starts empty; Edit mode (`?id=`)
  pre-fills every field and every ingredient row. Saving inserts or updates,
  shows a success message on the dashboard, and leaves `id` and `createdBy`
  unchanged.
- Permissions are checked **inside** `recipes.js` functions, not only by hiding
  buttons: a user who types an admin URL is sent to `access-denied.html`, and
  calling a write function without the admin role throws. Favorite writes
  require a signed-in user and only affect that user's records.
- All stored text is inserted with `textContent`, never `innerHTML`, so typing
  markup into a form cannot execute it.
- Protected page content is hidden by `guard.js` until `requireRole()` passes.

## Assumptions

1. All administrators share one recipe catalogue and can edit or delete any
   recipe. `createdBy` is still stored and never changes on edit.
2. Instructions are stored in the `description` field as plain text, one step
   per line; the details page renders one numbered item per non-empty line.
3. An empty search shows all recipes. Filters combine with AND; the ingredient
   filter matches any ingredient of a recipe, ignoring case and partial words.
4. Search, favorites, and the recipe list are rendered entirely in the browser;
   data is per browser/profile because it lives in localStorage.
5. The session lives in sessionStorage, so a new tab starts logged out.
   "Remember me" is the optional exception: it keeps a copy of the public
   session in localStorage until logout.
6. The six Phase 1 sample recipes are not seeded. They were demonstration
   content; Phase 2 requires a clean empty site, so recipes come only from the
   admin form. The Phase 1 state pages are kept as redirects so old links work.
7. Course values are stored as `appetizer`, `main-course`, and `dessert`, and
   displayed as Appetizer, Main Course, and Dessert.
8. The demo has no server-side authorization; the role checks in `recipes.js`
   are the Phase 2 enforcement layer.

## Passwords and security note

Passwords are hashed in the browser with the built-in Web Crypto API
(`crypto.subtle.digest('SHA-256', ...)`), with a small non-cryptographic
fallback for browsers without Web Crypto. Only the hash is stored, and login
compares hashes. **localStorage is still unsafe for real credentials**: anyone
can open DevTools and read or edit every localStorage value, and a client-side
hash cannot protect a weak password from an attacker with access to the
browser. There is no server-side protection in Phase 2. Phase 3 replaces this
with real server-side storage and authentication, where passwords are salted
and hashed on the server and never exposed to page scripts.

## Browser support and limitations

- Modern Chrome, Edge, or Firefox. No network requests, third-party fonts, or
  CDNs. No frameworks or libraries (no jQuery, Bootstrap).
- All scripts are external `.js` files; there are no inline event handlers and
  no inline `<script>` code blocks. All CSS is external too (no `style=`).
- No real backend, email, or password reset; those are Phase 3 concerns.
- Deleting browser data removes all site data.

## Phase 1 history

`docs/requirements.md` and `docs/plan.md` describe the Phase 1 static prototype.
They are kept as project history. Phase 2 supersedes the role variants,
CSS-only states, and static sample content: all of those are now driven by
JavaScript and storage.
## Submission checklist

Before handing the archive to the TA:

1. Replace every bracketed field on `cover.html` (group number, TA name, and
   the five student names/IDs). Open it in a browser to print/save as PDF if a
   separate cover is requested.
2. Replace the `_group number_`, `_name_`, and `_ID_` placeholders in
   `README.md` and `README.txt`.
3. Walk the live demo once: register an admin and a user, log in, add a few
   recipes, refresh, edit one, delete one (cancel once, then confirm), search
   with two filters, favorite a recipe, log out and watch the navbar change,
   then open `admin-dashboard.html` as a user and show the access-denied page.
4. Zip the project folder as `LeaderID_1_TAName_2.zip` (or `.rar`) and submit
   it through the team leader. The archive contains only the source files,
   `css/`, `js/`, `images/`, `docs/`, `README.md`, `README.txt`, and
   `cover.html` — no test files or dependencies.
