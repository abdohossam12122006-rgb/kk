# Recipe Finder — Product & Technical Requirements

| Field | Value |
|---|---|
| Project | Recipe Finder — IS231 Web Technology, Project 1, Phase 1 |
| Document version | 1.0 |
| Date | 2026-11-19 |
| Status | Phase 1 implemented; release verification outstanding |
| Sources of truth | Course brief (PDF) + repository inspection at commit `de321d6` |

> The project-context fields in the task prompt were blank. Everything below is inferred from the repository and the course brief. Inferred or uncertain items are tagged `[UNVERIFIED]`.

---

## 1. Overview & Objectives

### 1.1 Problem statement

Recipe Finder is a recipe catalogue where users discover recipes and save favorites, while an administrator maintains the recipe collection. Phase 1 delivers a **static HTML + external CSS front-end prototype** of that product: every form, filter, button, role state, and feedback state is represented in the UI, but there is no database, no real authentication, and no real CRUD.

### 1.2 Target users

| User | Description | Primary journeys |
|---|---|---|
| Guest | Not signed in | Land on home, browse the catalogue, open login/sign-up |
| Registered user | Demo user account | Log in, search/browse, open recipe details, add/remove favorites, view favorites |
| Administrator | Demo admin account | Log in, view recipe list, add recipe, edit recipe, delete recipe |
| Evaluator (TA) | Reviews the submission | Navigate all page templates, inspect HTML/CSS, test states and accessibility |

### 1.3 Primary success metrics

| ID | Metric | Target | How it is measured |
|---|---|---|---|
| SM-01 | Baseline page coverage | 8 of 8 required templates present | File inventory: 12 HTML pages map to the 8 baseline templates |
| SM-02 | Internal link integrity | 0 broken links or anchors | Automated link/anchor scan over all 12 pages |
| SM-03 | JavaScript usage | 0 `<script>` elements, 0 inline event handlers | `Select-String` scan of all HTML |
| SM-04 | Styling rules | 12 of 12 pages load `css/base.css`; 0 inline `style=` attributes | `Select-String` scan of all HTML |
| SM-05 | HTML validity | 0 errors on all 12 pages | W3C Nu HTML Checker |
| SM-06 | Page weight | ≤ 150 KB uncompressed per page | Sum of HTML + linked CSS + images per page |
| SM-07 | Keyboard accessibility | Every interactive control reachable with a visible focus ring; 0 critical/serious axe findings | Manual tab pass + axe DevTools |
| SM-08 | Submission readiness | Cover fields complete; archive named `LeaderID_1_TAName_1.zip/.rar` | Pre-submission checklist |

---

## 2. Functional Requirements

Priorities use MoSCoW: **[MUST]** required for Phase 1, **[SHOULD]** expected, **[COULD]** optional/deferred.

### 2.1 Navigation and role states

| ID | Priority | Requirement |
|---|---|---|
| FR-01 | [MUST] | Guest pages (`index.html`, `login.html`, `signup.html`) show the guest navigation: Home, Browse Recipes, Login, Sign Up. |
| FR-02 | [MUST] | User pages (`recipes.html`, `recipes-no-results.html`, `recipe-details.html`, `favorites.html`, `favorites-empty.html`) show: Home, Browse Recipes, My Favorites, Logout. |
| FR-03 | [MUST] | Admin pages (`admin-dashboard.html`, `admin-empty.html`, `recipe-form.html`, `recipe-form-edit.html`) show: Manage Recipes, Add Recipe, Logout. |
| FR-04 | [MUST] | The navigation link for the current page is marked with `aria-current="page"`. |
| FR-05 | [SHOULD] | A footer "Demo: view as" bar links to one page per role (Guest / User / Admin) so the three navigation states can be reviewed directly. |
| FR-06 | [SHOULD] | The sign-up form includes a labelled role selector (`Sign up as admin` checkbox) to illustrate the admin role, as permitted by the brief. |

### 2.2 Authentication screens (UI only)

| ID | Priority | Requirement |
|---|---|---|
| FR-07 | [MUST] | Sign-up form includes username (`text`), email (`email`), password (`password`), confirm password (`password`), and the admin checkbox, each with a visible label; required fields are marked. |
| FR-08 | [MUST] | Login form includes username (`text`), password (`password`), and a "Remember me" checkbox, each with a visible label; required fields are marked. |
| FR-09 | [MUST] | Password inputs have no `name` attribute, so passwords are never placed in the URL by the GET submission. |
| FR-10 | [MUST] | Sign-up submits to `login.html`; login submits to `recipes.html`, demonstrating the post-login user state. |
| FR-11 | [COULD] | Native browser validation blocks submission of empty required fields and malformed email addresses. |

### 2.3 Browse and search

| ID | Priority | Requirement |
|---|---|---|
| FR-12 | [MUST] | Browse page provides three search filters: recipe name (text), ingredient (text), course (select: All courses, Appetizer, Main Course, Dessert). |
| FR-13 | [MUST] | Browse page shows 6 sample recipe cards; each card includes course badge, recipe name, short description, ingredient preview, favorite toggle, and a "View Recipe" link. |
| FR-14 | [MUST] | Browse page shows a result-status line ("Showing 6 recipes") with `role="status"` and `aria-live="polite"`. |
| FR-15 | [MUST] | A dedicated no-results page shows "0 recipes found", an explanatory message, and a link back to all recipes. |
| FR-16 | [MUST] | Every recipe card links to the matching recipe section on the details page (`recipe-details.html#r-001` … `#r-006`). |
| FR-17 | [COULD] | Live filtering of results without a page reload. **Deferred:** requires JavaScript or a back end, both excluded from Phase 1 (see §5). |

### 2.4 Recipe details

| ID | Priority | Requirement |
|---|---|---|
| FR-18 | [MUST] | Details page contains all 6 recipes, each with a unique anchor (`r-001` … `r-006`), course badge, name, and short description. |
| FR-19 | [MUST] | Each recipe lists ingredients as name/quantity pairs (e.g. "Spaghetti — 200 g"). |
| FR-20 | [MUST] | Each recipe shows numbered, readable instructions. |
| FR-21 | [SHOULD] | Each recipe has a favorite toggle with visible "Add to Favorites" / "In Favorites" states. |
| FR-22 | [SHOULD] | The recipe targeted by the URL fragment is visually highlighted so the link destination is obvious. |

### 2.5 Favorites

| ID | Priority | Requirement |
|---|---|---|
| FR-23 | [MUST] | Favorites page shows 3 saved recipes, each with course badge, name, description, and a "View Recipe" link to the correct details anchor. |
| FR-24 | [MUST] | Clicking "Remove" replaces the card with a visible "Removed from favorites" message and an "Undo" control. |
| FR-25 | [MUST] | A dedicated empty-favorites page shows "No favorites yet", an explanatory message, and a link to browse recipes. |
| FR-26 | [COULD] | Favorites persist across pages and reloads. **Deferred:** requires storage, excluded from Phase 1. |

### 2.6 Administration

| ID | Priority | Requirement |
|---|---|---|
| FR-27 | [MUST] | Admin dashboard shows a table with 6 recipe rows and columns: ID, Recipe name, Course, Ingredients, Actions. |
| FR-28 | [MUST] | Each row provides an "Edit" action that opens the edit form prefilled with that recipe's data. |
| FR-29 | [SHOULD] | Each row provides a "Delete" action that opens a confirmation dialog; confirming shows a success message, cancelling returns to the list. |
| FR-30 | [MUST] | Add-recipe form includes required recipe name, required course select, at least one required ingredient name/quantity pair, and required instructions; 3 ingredient rows are visible and 2 more are available in an expandable section. |
| FR-31 | [MUST] | Edit-recipe form is prefilled for recipe R-001 and displays the system-generated ID as read-only text. |
| FR-32 | [SHOULD] | Save and delete show explicit success messages ("Recipe saved successfully (demo)", "Recipe deleted (demo)"). |
| FR-33 | [COULD] | A dedicated empty admin-list page shows "No recipes yet" and an "Add New Recipe" action. |
| FR-34 | [COULD] | Real create/update/delete against persistent storage. **Deferred:** excluded from Phase 1. |

### 2.7 Content consistency

| ID | Priority | Requirement |
|---|---|---|
| FR-35 | [MUST] | The 6 recipes are consistent across browse cards, details sections, admin table, and favorites: names, courses, and ingredient counts match. |
| FR-36 | [SHOULD] | Every page includes a unique `<title>`, a meta description, and the favicon link. |

---

## 3. Non-Functional Requirements

| ID | Area | Requirement | Verification |
|---|---|---|---|
| NFR-01 | Performance | Every page must weigh ≤ 150 KB uncompressed (HTML + linked CSS + images). No third-party requests, external fonts, or CDN assets. | Sum file sizes; DevTools Network shows only same-origin requests. Current maximum: `index.html` = 3,690 + 10,691 + 98,740 = **113,121 bytes**. |
| NFR-02 | Accessibility | WCAG 2.1 AA target: visible labels for every control; skip link and landmarks on every page; one `<h1>` per page; visible keyboard focus; normal-text contrast ≥ 4.5:1; status messages exposed via `role="status"`/`aria-live`; data tables use `<caption>` and `scope`. | axe DevTools: 0 critical/serious findings; full Tab pass on all interactive elements. |
| NFR-03 | Compatibility | Latest 2 versions of Chrome, Edge, and Firefox (desktop). Layout must have no horizontal page scroll at 360 px, 768 px, and 1280 px widths. | Manual viewport checks and screenshots at the three widths. |
| NFR-04 | Maintainability | All styling is external. One shared `css/base.css` plus at most one page-specific stylesheet per page. No inline styles. No duplicated stylesheet. CSS grouped under explanatory section comments. | `Select-String -Path *.html -Pattern 'style='` returns nothing; stylesheet inventory matches page map. |
| NFR-05 | Reliability | All internal links and anchors resolve; browser console shows 0 errors on every page; pages work over both `file://` and `http://`. | Link/anchor scan returns 0; DevTools console check; open `index.html` directly and via local server. |
| NFR-06 | Security (prototype hygiene) | No secrets or credentials in the repository. No external scripts. Password fields are unnamed and therefore not submitted in the URL. No claim of real authentication or protected data. | Grep for secrets/scripts; submit forms and inspect the resulting URL. |
| NFR-07 | Standards | HTML5 and CSS must validate with 0 errors. | W3C Nu HTML Checker and W3C CSS Validator. |
| NFR-08 | Portability | All asset paths are relative; no absolute local paths in source; no server-side runtime required. | Grep for `C:\`, `file:///`, and absolute URLs. |
| NFR-09 | No-JS constraint | 0 `<script>` elements, 0 inline event handlers (`onclick`, `onsubmit`, `onchange`, `onload`). All state changes are CSS-only or native form behaviour. | `Select-String -Path *.html -Pattern '<script|onclick=|onsubmit=|onchange=|onload='` returns nothing. |
| NFR-10 | Usability | Navigation is present and consistent within each role state; current page is indicated; forms show required cues; every empty/removed state offers a next action. | Acceptance criteria AC-01 to AC-14. |

---

## 4. Acceptance Criteria

| ID | Requirements | Given / When / Then |
|---|---|---|
| AC-01 | FR-01, FR-02, FR-03, FR-04 | **Given** any page, **when** it loads, **then** the navigation contains exactly the items for that role state, and the current page link has `aria-current="page"`. |
| AC-02 | FR-05 | **Given** any page footer, **when** "Guest", "User", or "Admin" is clicked, **then** a page opens whose header shows the matching navigation state. |
| AC-03 | FR-06 | **Given** the sign-up page, **when** it loads, **then** a visible, labelled "Sign up as admin" checkbox is present. |
| AC-04 | FR-07, FR-08, FR-09, FR-10, FR-11 | **Given** the sign-up page, **when** submitted empty, **then** the browser blocks it; **when** completed, **then** `login.html` opens and no password value appears in the URL. **Given** the login page, **when** submitted with valid values, **then** `recipes.html` opens and shows the user navigation. |
| AC-05 | FR-12, FR-13, FR-14 | **Given** `recipes.html`, **then** three labelled filters, six recipe cards, and "Showing 6 recipes" are visible; each card shows a badge, description, ingredients, favorite toggle, and details link. |
| AC-06 | FR-15 | **Given** `recipes-no-results.html`, **then** "0 recipes found" and a "Back to all recipes" link are visible. |
| AC-07 | FR-16, FR-18, FR-19, FR-20 | **Given** any recipe card, **when** "View Recipe" is clicked, **then** the matching `#r-00N` section is in view and highlighted; it lists name/quantity ingredient pairs and numbered instructions. |
| AC-08 | FR-21, FR-22 | **Given** a recipe card or details section, **when** the favorite toggle is activated, **then** it visibly changes to "In Favorites"; **given** an anchor URL, **then** that recipe section is outlined. |
| AC-09 | FR-23, FR-24 | **Given** `favorites.html`, **then** three saved recipes are shown; **when** "Remove" is clicked, **then** the card is replaced by "Removed from favorites" with a working "Undo". |
| AC-10 | FR-25 | **Given** `favorites-empty.html`, **then** "No favorites yet" and a "Browse Recipes" link are visible. |
| AC-11 | FR-27, FR-28, FR-29 | **Given** `admin-dashboard.html`, **then** the table shows six rows and five columns; **when** "Edit" is clicked, **then** `recipe-form-edit.html` opens prefilled; **when** "Delete" is clicked, **then** the confirmation dialog opens; confirming shows the success message and cancelling returns to the list. |
| AC-12 | FR-30, FR-31 | **Given** `recipe-form.html`, **then** name, course, first ingredient row, and instructions are required and the form is empty; **given** `recipe-form-edit.html`, **then** all fields contain R-001 data and the ID is shown as read-only text. |
| AC-13 | FR-32, FR-33 | **Given** a saved or deleted demo action, **then** the corresponding success message becomes visible; **given** `admin-empty.html`, **then** "No recipes yet" and "Add New Recipe" are visible. |
| AC-14 | FR-35, FR-36 | **Given** all pages, **then** the same recipe has identical name, course, and ingredient count everywhere; every page has a unique title, meta description, and favicon. **Current state: fails in two places — `signup.html` has no favicon, and `favorites.html` / `favorites-empty.html` share the title "My Favorites \| Recipe Finder". See `MEMORY.md` §6.** |
| AC-15 | NFR-01 | **Given** each page loaded with an empty cache, **then** total uncompressed weight ≤ 150 KB and all requests are same-origin. |
| AC-16 | NFR-02 | **Given** axe DevTools on all pages, **then** 0 critical/serious issues; **given** keyboard-only use, **then** every control is reachable and visibly focused. |
| AC-17 | NFR-03, NFR-05, NFR-08 | **Given** widths 360/768/1280 px, **then** no horizontal page scroll and no overlapping controls; **given** any page, **then** the console shows no errors and all links resolve. |
| AC-18 | NFR-04, NFR-09, NFR-10 | **Given** the source, **then** no inline styles, no scripts, and no inline handlers exist; **then** each page is styled by external CSS only. |
| AC-19 | NFR-06 | **Given** a submitted login or sign-up form, **then** the URL contains no password value; **then** the repository contains no secrets or external scripts. |
| AC-20 | NFR-07 | **Given** every HTML file, **when** checked by the W3C validator, **then** it reports 0 errors. |

---

## 5. Assumptions, Constraints & Out of Scope

### 5.1 Assumptions

| ID | Assumption |
|---|---|
| A-01 | The course brief PDF is the authoritative source for scope and grading. |
| A-02 | Phase 1 is graded on static UI quality, semantic HTML, and external CSS; hard-coded sample data is acceptable. |
| A-03 | The site is English-only. |
| A-04 | The team has 5 members `[UNVERIFIED]`; the README provides five member placeholders and the brief allows 5–6. |
| A-05 | Only current evergreen desktop browsers must be supported. `[UNVERIFIED]` |
| A-06 | Submission is one compressed archive named `LeaderID_ProjectNumber_TAName_PhaseNumber.zip/.rar`. |
| A-07 | The site is reviewed locally or on simple static hosting; no server-side runtime is available. `[UNVERIFIED]` |
| A-08 | "Demo: view as" links and separate state pages are an acceptable way to demonstrate roles and empty states. |

### 5.2 Constraints

| ID | Constraint |
|---|---|
| C-01 | No frameworks and no JavaScript in Phase 1. |
| C-02 | Styling must be in external CSS files only. |
| C-03 | At least 8 distinct page templates are required; extra pages are allowed. |
| C-04 | A cover page with student names, IDs, group number, project name, and project number is required. |
| C-05 | The brief lists the deadline as **Wednesday 04/11/2026, 10:00 PM**; this conflicts with the current date (19/11/2026) and must be confirmed. |
| C-06 | Development environment is Windows; the local server is `python -m http.server`. |
| C-07 | There is no package manager, build step, linter, or automated test suite in the repository. |

### 5.3 Out of scope for Phase 1

- Real authentication, sessions, password hashing, and role enforcement.
- Database, persistence, and real CRUD.
- Live search filtering, sorting, and pagination.
- Recipe image uploads and per-recipe photography.
- Back-end/API, email flows, and password reset.
- Localization and right-to-left layout.
- Deployment/hosting setup.
- Automated tests and CI.
- Support for legacy browsers.

---

## 6. Open Questions & Ambiguities

| ID | Question | Impact | Blocking? |
|---|---|---|---|
| Q-01 | What are the team members' full names and student IDs? | Required on the cover page; submission cannot be completed without them. | **Yes** |
| Q-02 | What are the group number, leader ID, and TA name (used in the archive filename)? | Determines the required archive name and cover fields. | **Yes** |
| Q-03 | The brief lists the deadline as 04/11/2026, which is before today (19/11/2026). What is the actual deadline or extension? | Affects schedule and whether late-submission rules apply. | **Yes** |
| Q-04 | The brief requires a cover page. May the README cover section serve as it, or must it be a separate PDF/DOCX file? | Submission format. | **Yes** |
| Q-05 | Should the four extra state pages (`recipes-no-results`, `favorites-empty`, `admin-empty`, `recipe-form-edit`) be presented as extras, or merged into the baseline pages? | Presentation only; the brief allows extra pages. | No |
| Q-06 | Is the "Sign up as admin" checkbox acceptable as the prototype role selector? | Low; the brief explicitly permits a role selector. | No |
| Q-07 | Which browsers/versions will the TA use for review? | Low; current assumption is evergreen Chrome/Edge/Firefox. | No |
| Q-08 | What will Phase 2 require (JavaScript, back end, database)? | Future architecture; does not change Phase 1. | No |

---

*End of requirements document.*
