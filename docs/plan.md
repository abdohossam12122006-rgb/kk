# Recipe Finder — Implementation Plan

| Field | Value |
|---|---|
| Basis | `docs/requirements.md` v1.0 and `MEMORY.md` (verified 2026-11-19) |
| Current state | Phases 0–2 complete; release-readiness tasks open |
| Repository | `D:\Learning\FCAI\3rd_year\Web\web_project` (branch `main`, HEAD `de321d6`) |

> Phase 1 of this plan (the static UI) is already implemented in the repository. The open work is release verification, one defect fix, submission metadata, and packaging. Phase 4 is future course work and must not start without new requirements.

---

## 1. Implementation Strategy & Milestones

**Strategy:** ship thin vertical slices. Each page template is delivered together with its role-specific navigation and its state variant, then verified before moving on. A single shared stylesheet is built first so every later page inherits the same design. Because there is no JavaScript or back end, "state" means a separate HTML page or a CSS-only interaction, and every slice is verified by inspection rather than automated tests.

### Milestones

| Milestone | Scope | Exit criteria | Status |
|---|---|---|---|
| **M0 — Foundation** | Repository layout, shared design system, role navigation model | 12 page files exist; every page links `base.css`; three navigation variants defined | **Complete** |
| **M1 — Baseline UI** | All 8 required templates plus the extra state pages | Every page is reachable by links; all forms and lists render with sample data | **Complete** |
| **M2 — States & polish** | Favorites/removal states, modal, alerts, accessibility, performance, comments | State pages and CSS-only interactions work; no inline styles/scripts; hero optimized | **Complete** |
| **M3 — Release readiness** | Defect fix, audits, metadata, archive | AC-01…AC-20 pass; cover complete; archive verified | **In progress** |
| **M4 — Phase 2 (future)** | Course-announced dynamic features | Scope confirmed by course staff | **Not started / blocked** |

---

## 2. Detailed Task Breakdown

### Phase 0 — Foundation

#### T-01 — Repository structure and page inventory `[x]`
- **Requirements:** SM-01, FR-01–FR-03
- **Scope:** repository root; 12 HTML files, `css/`, `images/`, `favicon.svg`
- **Dependencies:** none
- **Verification:** `(Get-ChildItem -Filter *.html).Count` returns `12`; directory tree matches `MEMORY.md` §1.

#### T-02 — Shared design system `[x]`
- **Requirements:** NFR-04, NFR-10
- **Scope:** `css/base.css` (palette, layout, header/footer, buttons, cards, forms, alerts, modal, table, hero, auth card)
- **Dependencies:** T-01
- **Verification:** `(Select-String -Path *.html -Pattern 'css/base.css' | Select-Object -ExpandProperty Filename -Unique).Count` returns `12`; `Select-String -Path *.html -Pattern 'style='` returns nothing.

#### T-03 — Guest / user / admin navigation states `[x]`
- **Requirements:** FR-01, FR-02, FR-03, FR-04
- **Scope:** `<header>` block in all 12 pages
- **Dependencies:** T-02
- **Verification:** open each page and compare the nav against the page→role map in `MEMORY.md`; each page has exactly one `aria-current="page"` link.

### Phase 1 — Baseline templates

#### T-04 — Home page `[x]`
- **Requirements:** FR-01, FR-36
- **Scope:** `index.html`, hero styles in `css/base.css`
- **Dependencies:** T-02, T-03
- **Verification:** page loads with guest nav, hero image (`images/hero.webp`), two CTAs, and 3 featured cards; each card links to `recipe-details.html#r-001`/`#r-002`/`#r-003`.

#### T-05 — Sign-up and login screens `[x]`
- **Requirements:** FR-07, FR-08, FR-09, FR-10, FR-11
- **Scope:** `signup.html`, `login.html`, `.auth-card` styles in `css/base.css`
- **Dependencies:** T-02, T-03
- **Verification:** submit each form empty → browser blocks; inspect URL after valid submit → no password value; sign-up lands on `login.html`, login lands on `recipes.html`.

#### T-06 — Browse and search page `[x]`
- **Requirements:** FR-12, FR-13, FR-14, FR-16
- **Scope:** `recipes.html`, `css/recipes.css`, `css/favorite.css`
- **Dependencies:** T-02, T-03
- **Verification:** three filters present; exactly 6 `.recipe-card` elements; status text reads "Showing 6 recipes"; every card's link resolves to a details anchor.

#### T-07 — No-results state `[x]`
- **Requirements:** FR-15
- **Scope:** `recipes-no-results.html`, state styles in `css/base.css` / `css/recipes.css`
- **Dependencies:** T-06
- **Verification:** page shows "0 recipes found", the empty-state message, and a working "Back to all recipes" link.

#### T-08 — Recipe details with anchors `[x]`
- **Requirements:** FR-18, FR-19, FR-20
- **Scope:** `recipe-details.html`, `css/recipe-details.css`
- **Dependencies:** T-02, T-03
- **Verification:** 6 `<article class="card recipe-detail">` sections with IDs `r-001`…`r-006`; each has name/quantity ingredient pairs and an `<ol>` of steps; opening `#r-004` scrolls to Chicken Alfredo and outlines it.

#### T-09 — Favorites list and remove/undo `[x]`
- **Requirements:** FR-23, FR-24
- **Scope:** `favorites.html`, `css/favorites.css`, `css/recipes.css`
- **Dependencies:** T-06
- **Verification:** 3 cards; clicking each "Remove" hides the card body and shows "Removed from favorites" with a working "Undo"; card action rows align across the grid.

#### T-10 — Empty favorites state `[x]`
- **Requirements:** FR-25
- **Scope:** `favorites-empty.html`
- **Dependencies:** T-09
- **Verification:** "No favorites yet" and "Browse Recipes" link are visible; link returns to `recipes.html`.

#### T-11 — Admin dashboard and delete modal `[x]`
- **Requirements:** FR-27, FR-28, FR-29, FR-32
- **Scope:** `admin-dashboard.html`, `css/admin.css`, modal/alert styles in `css/base.css`
- **Dependencies:** T-02, T-03, T-08
- **Verification:** table has 6 body rows and 5 columns; "Edit" opens `recipe-form-edit.html`; "Delete" opens `#delete-confirm`; "Yes, delete" reveals the success alert; "Cancel" returns to the dashboard.

#### T-12 — Add and edit recipe forms `[x]`
- **Requirements:** FR-30, FR-31, FR-32
- **Scope:** `recipe-form.html`, `recipe-form-edit.html`, `css/recipe-form.css`
- **Dependencies:** T-11
- **Verification:** add form is empty; 3 visible ingredient rows + 2 in `<details>`; first row required; edit form is prefilled with R-001 and shows the ID as text.

#### T-13 — Empty admin list `[x]`
- **Requirements:** FR-33
- **Scope:** `admin-empty.html`
- **Dependencies:** T-11
- **Verification:** "No recipes yet" and "+ Add New Recipe" are visible; the demo link returns to the filled table.

#### T-14 — Demo role and state links `[x]`
- **Requirements:** FR-05
- **Scope:** footer `.demo-bar` on all pages; main `.demo-bar` on state pages
- **Dependencies:** T-03, T-07, T-10, T-13
- **Verification:** every "Guest/User/Admin" link opens a page with the matching nav; every "Demo state" link opens the intended state page.

### Phase 2 — States, accessibility, and polish

#### T-15 — Accessibility implementation `[x]`
- **Requirements:** NFR-02, FR-04
- **Scope:** all HTML + `css/base.css`, `css/favorite.css`, `css/favorites.css`
- **Dependencies:** T-04–T-13
- **Verification:** every control has a visible label; skip link is the first focusable element; focus rings appear on all controls; table has `<caption>` and `scope`; alerts use `role="status"`.

#### T-16 — Performance optimization `[x]`
- **Requirements:** NFR-01
- **Scope:** `images/hero.webp`; `index.html`; removal of `images/2.png`
- **Dependencies:** T-04
- **Verification:** `images/hero.webp` is 98,740 bytes (from 757,341); `index.html` total weight = 3,690 + 10,691 + 98,740 = 113,121 bytes (< 150 KB); DevTools shows no third-party requests.

#### T-17 — Remove inline styles and duplicate CSS `[x]`
- **Requirements:** NFR-04, NFR-09
- **Scope:** all `*.html`; deletion of `css/forms.css`
- **Dependencies:** T-02–T-13
- **Verification:** `Select-String -Path *.html -Pattern 'style='` returns nothing; no file references `forms.css`.

#### T-18 — Feature-level code comments `[x]`
- **Requirements:** NFR-04, NFR-10
- **Scope:** all HTML and CSS files
- **Dependencies:** T-17
- **Verification:** each HTML feature block and each CSS section has an explanatory comment; `grep` for `<!--` shows comments in all 12 pages (commit `65b677d`).

#### T-19 — Content consistency pass `[x]`
- **Requirements:** FR-35
- **Scope:** `recipes.html`, `recipe-details.html`, `favorites.html`, `admin-dashboard.html`
- **Dependencies:** T-06, T-08, T-09, T-11
- **Verification:** ingredient counts in the admin table are 5/4/5/4/4/5 and match the details lists; favorites are a subset of the catalogue; every card's ingredient preview matches its details section.

### Phase 3 — Release readiness (remaining work)

#### T-20 — Restore the sign-up favicon and normalise head metadata `[ ]`
- **Requirements:** FR-36, NFR-07
- **Scope:** `signup.html` and `favorites-empty.html`
- **Dependencies:** none
- **Verification:** `(Select-String -Path *.html -Pattern 'favicon.svg' | Select-Object -ExpandProperty Filename -Unique).Count` returns `12`; `(Select-String -Path *.html -Pattern '<title>' | ForEach-Object { $_.Line.Trim() } | Sort-Object -Unique).Count` returns `12` (give `favorites-empty.html` a distinct title such as "My Favorites (empty) | Recipe Finder"); `signup.html` uses the same double-quoted `<link rel="icon" …>` and `<link rel="stylesheet" …>` pattern as the other pages; W3C validator reports 0 errors for both pages.

#### T-21 — Full link and anchor audit `[ ]`
- **Requirements:** NFR-05, SM-02
- **Scope:** all 12 HTML pages
- **Dependencies:** T-20
- **Verification:** run the link/anchor block in `MEMORY.md` §4; output is `broken links/anchors: 0`; manually click every nav item, CTA, card link, demo link, and footer link.

#### T-22 — HTML and CSS validation `[ ]`
- **Requirements:** NFR-07, SM-05
- **Scope:** all HTML and CSS files
- **Dependencies:** T-20, T-21
- **Verification:** upload all 12 HTML files to <https://validator.w3.org/#validate_by_upload> and all 7 CSS files to <https://jigsaw.w3.org/css-validator/>; record 0 errors for each file.

#### T-23 — Responsive and cross-browser QA `[ ]`
- **Requirements:** NFR-03, SM-07
- **Scope:** all pages; `css/base.css`, `css/recipes.css`, `css/admin.css`, `css/recipe-form.css`
- **Dependencies:** T-20
- **Verification:** at 360, 768, and 1280 px: no horizontal page scroll, nav wraps cleanly, search buttons stack, ingredient rows stack, admin table scrolls inside `.table-wrap`; repeat a smoke test in Chrome, Edge, and Firefox.

#### T-24 — Accessibility audit `[ ]`
- **Requirements:** NFR-02, SM-07
- **Scope:** all pages
- **Dependencies:** T-20
- **Verification:** axe DevTools reports 0 critical and 0 serious issues on every page; complete a keyboard-only pass (Tab/Shift+Tab, Space/Enter) through login, browse, favorites, dashboard, and both forms; confirm the hidden favorite/remove checkboxes show a visible focus ring on their labels.

#### T-25 — Requirements traceability review `[ ]`
- **Requirements:** all
- **Dependencies:** T-21–T-24
- **Verification:** walk `docs/requirements.md` §4 row by row; every AC-01…AC-20 has a recorded pass result or a linked defect. No MUST requirement may be unverified.

#### T-26 — Fill cover page and team metadata `[ ]`
- **Requirements:** SM-08, C-04
- **Scope:** `README.md` (or the separately required cover file, per Q-04)
- **Dependencies:** Q-01, Q-02 answered
- **Verification:** `Select-String -Path README.md -Pattern '_name_|_ID_|_group number_'` returns nothing; cover lists project number 1, project name, group number, every student's name and ID (confirm the actual team size), and course/phase.

#### T-27 — Confirm deadline and submission format `[ ]`
- **Requirements:** C-04, C-05
- **Dependencies:** Q-03, Q-04 answered
- **Verification:** written confirmation of the deadline and required archive name/format is recorded in the project notes; the archive name matches `LeaderID_1_TAName_1.zip/.rar`.

#### T-28 — Package and verify the submission `[ ]`
- **Requirements:** SM-08, C-04
- **Scope:** repository root → archive outside the project folder
- **Dependencies:** T-20–T-27
- **Verification:** run `Compress-Archive -Path * -DestinationPath ..\LeaderID_1_TAName_1.zip`; extract to a clean folder; open `index.html`; confirm 12 HTML files, `css/`, `images/`, `favicon.svg`, `README.md`, and `docs/` are present and all pages load with no console errors.

### Phase 4 — Future course work

#### T-29 — Confirm Phase 2 scope before any implementation `[ ]`
- **Requirements:** Q-08
- **Scope:** none until the course announces Phase 2
- **Dependencies:** course announcement
- **Verification:** a written scope (features, allowed stack, deadline) exists and is added to `docs/requirements.md`; no code is written before that.

---

## 3. Technical Risks & Mitigations

| ID | Risk | Likelihood / Impact | Mitigation | Early verification |
|---|---|---|---|---|
| R-01 | **The static search looks broken.** A reviewer types a query, nothing filters, and assumes the feature is missing. | High / Medium | Requirements mark live filtering as deferred (FR-17); provide the no-results demo page; add a one-line explanation in the walkthrough. | T-06/T-07 checks; demo the form and the no-results page back to back. |
| R-02 | **Role navigation looks inconsistent.** Login/Sign Up disappear on browse pages because there is no session. | High / Medium | ADR-01 documents static role variants; footer "Demo: view as" links make the switch explicit; explain in ≤2 sentences during discussion. | T-03 and T-14: click all three role links and confirm the nav matrix. |
| R-03 | **Head-tag regressions from merges/reverts.** `signup.html` already lost its favicon in commit `de321d6`. | Medium / High | T-20 fixes it; add the head-tag check to every release pass. | T-20 count = 12; T-21 link scan; T-22 validation. |
| R-04 | **CSS-only controls are inaccessible.** Off-screen checkboxes can lose keyboard focus if focus rules are removed or overridden. | Medium / High | Keep the `:focus-visible` label rules; audit with keyboard and axe. | T-24: tab to each favorite/remove control and confirm a visible ring; axe 0 critical/serious. |
| R-05 | **Submission is incomplete or late.** Team/group data is missing and the brief's deadline conflicts with the current date. | High / High | T-26/T-27 block packaging until Q-01…Q-04 are answered; keep the archive checklist. | README placeholder scan returns nothing; deadline confirmation recorded; T-28 extraction test. |

---

## 4. Definition of Done (Release)

- [ ] T-20 through T-28 complete.
- [ ] AC-01…AC-20 pass with recorded evidence.
- [ ] 0 broken links/anchors; 0 console errors; 0 W3C HTML errors.
- [ ] Archive extracted and reviewed from a clean folder.
- [ ] Cover page complete with names, IDs, group number, project name/number.

---

*End of implementation plan.*
