# MEMORY.md — Recipe Finder

Durable project context for future agent sessions. Verified against the working tree on **2026-11-19**, branch `main`, HEAD `de321d6`. At verification time the tracked working tree was clean; the only additions since then are `MEMORY.md` and `docs/`.

---

## 1. System Overview & Directory Map

**What this is:** a static, no-build, 12-page website for IS231 Web Technology Project 1, Phase 1. HTML5 + external CSS only. No JavaScript, no framework, no back end, no database. The browser requests HTML, CSS, one WebP image, and one SVG favicon; nothing else.

There is no session state. Guest/user/admin roles are represented by **separate static page variants**, and empty/no-results states are separate pages. A footer "Demo: view as" bar links the role variants; a "Demo state" bar links the state variants.

### Directory tree

```text
web_project/
├── index.html                 Home / landing (guest)
├── login.html                 Login (guest)
├── signup.html                Sign up (guest; includes admin role checkbox)
├── recipes.html               Browse + search (user)
├── recipes-no-results.html    Browse/search empty state (user)
├── recipe-details.html        All 6 recipes with anchors r-001 … r-006 (user)
├── favorites.html             3 saved recipes + remove/undo state (user)
├── favorites-empty.html       Empty favorites state (user)
├── admin-dashboard.html       Recipe table + delete confirmation modal (admin)
├── admin-empty.html           Empty admin list (admin)
├── recipe-form.html           Add recipe form (admin)
├── recipe-form-edit.html      Edit recipe form, prefilled for R-001 (admin)
├── css/
│   ├── base.css               Shared: palette, layout, nav, buttons, cards, forms, states, tables, hero, auth
│   ├── recipes.css            Browse/search page
│   ├── favorite.css           CSS-only favorite toggle
│   ├── favorites.css          Favorites grid + remove/undo state
│   ├── recipe-details.css     Details header, ingredient list, steps, :target highlight
│   ├── admin.css              Page head and table actions
│   └── recipe-form.css        Admin form layout and repeated ingredient rows
├── images/
│   └── hero.webp              Home hero, 514×597, 98,740 bytes
├── favicon.svg                Shared favicon
├── README.md                  Phase 1 scope, page list, submission cover placeholders
└── docs/
    ├── requirements.md        Requirements + acceptance criteria
    └── plan.md                Phased implementation plan
```

### Page → role → stylesheet map

| Page | Role state | Stylesheets |
|---|---|---|
| `index.html` | Guest | `base.css` |
| `login.html` | Guest | `base.css` |
| `signup.html` | Guest | `base.css` |
| `recipes.html` | User | `base.css`, `favorite.css`, `recipes.css` |
| `recipes-no-results.html` | User | `base.css`, `recipes.css` |
| `recipe-details.html` | User | `base.css`, `favorite.css`, `recipe-details.css` |
| `favorites.html` | User | `base.css`, `recipes.css`, `favorites.css` |
| `favorites-empty.html` | User | `base.css`, `favorites.css` |
| `admin-dashboard.html` | Admin | `base.css`, `admin.css` |
| `admin-empty.html` | Admin | `base.css`, `admin.css` |
| `recipe-form.html` | Admin | `base.css`, `recipe-form.css` |
| `recipe-form-edit.html` | Admin | `base.css`, `recipe-form.css` |

### Content inventory

- 6 recipes: Spaghetti Carbonara, Stuffed Mushrooms, Chocolate Brownies, Chicken Alfredo, Caprese Skewers, Lemon Tart.
- Each recipe has an ingredient list of 4–5 items and 3–5 numbered steps.
- Favorites page holds 3 recipes: Chocolate Brownies, Spaghetti Carbonara, Chicken Alfredo.
- Admin table holds the same 6 recipes with matching ingredient counts (5, 4, 5, 4, 4, 5).
- Add/edit forms expose 5 ingredient rows: 3 visible, 2 inside `<details>`.

---

## 2. Tech Stack & Key Dependencies

| Category | Verified state |
|---|---|
| Markup | HTML5, 12 `.html` files at the repository root |
| Styling | CSS3, 7 files under `css/`; custom properties, flexbox, grid, `:target`, `:checked`, one `@media (max-width: 600px)` breakpoint |
| JavaScript | **None.** 0 `.js` files, 0 `<script>` tags, 0 inline event handlers |
| Frameworks | **None** |
| Package manager / build | **None.** No `package.json`, lockfile, `node_modules`, bundler, or task runner |
| External services | **None.** No CDNs, web fonts, analytics, or APIs |
| Local server | Python 3.x `http.server` (used only for review; not a project dependency) |
| Version control | Git; branch `main`; no CI configuration |
| Image assets | `images/hero.webp` — WebP, 514×597, RGB, 98,740 bytes |
| Icon | `favicon.svg` — 64×64 rounded square with an "R" |
| Tests | **None** (no test framework or test files) |

Verified absence checks:

```powershell
Get-ChildItem -Recurse -File -Include *.js,package.json,*.lock,*.toml,*.yml,*.yaml
# expected: no output
Select-String -Path *.html -Pattern '<script|onclick=|onsubmit=|onchange=|onload='
# expected: no output
```

---

## 3. Architectural Decisions (ADRs)

### ADR-01 — Represent roles as static page variants
**Context:** Phase 1 forbids real authentication and JavaScript, but the brief requires guest, user, and admin navigation states.
**Decision:** Each page is authored for one role. Guest pages carry guest nav; browse/favorites/details pages carry user nav; admin pages carry admin nav. Footer demo links jump between the variants.
**Consequences:** No session or role guard exists. Navigation changes when the page changes, which can look like a bug until explained. This is the approach the brief explicitly permits.

### ADR-02 — CSS-only interaction states
**Context:** No JavaScript is allowed, but favorites, removal, delete confirmation, and success messages need visible states.
**Decision:** Use a hidden `<input type="checkbox">` plus its `<label>` for favorite/remove toggles, and `:target` for the delete modal and success alerts.
**Consequences:** States are not persisted and reset on navigation/reload. The modal and alerts are URL-fragment driven. Labels and compensating focus styles preserve keyboard access.

### ADR-03 — One shared stylesheet plus small page stylesheets
**Context:** 12 pages must look consistent and remain easy to review.
**Decision:** `css/base.css` owns the design system and all shared components; each page adds at most one small page stylesheet.
**Consequences:** Consistent look with low duplication. Changes to shared components happen in one file. Page files stay under ~1.5 KB.

### ADR-04 — External CSS only, no inline styles
**Context:** The brief requires styling in external CSS files and the design is graded on consistency.
**Decision:** No `style=` attributes anywhere. State styling also lives in CSS classes.
**Consequences:** Easy to audit and explain; slightly more classes in markup.

### ADR-05 — Single details page with per-recipe anchors
**Context:** The brief requires a details template; the catalogue has 6 recipes.
**Decision:** One `recipe-details.html` contains 6 `<article>` sections with IDs `r-001` … `r-006`; every card links to the matching anchor.
**Consequences:** Fewer files and simple navigation. The page is longer (~11 KB) and `scroll-margin-top` plus a `:target` outline keep the destination readable.

### ADR-06 — Hard-coded demo data
**Context:** No database or back end exists in Phase 1.
**Decision:** Recipe, favorite, and admin-table data are written directly into the HTML and kept consistent by hand.
**Consequences:** No loading/error states, and edits do not persist. Counts must be manually kept in sync across pages (currently verified consistent).

### ADR-07 — Optimize the hero image to WebP
**Context:** The original hero PNG was 757,341 bytes, dominating page weight.
**Decision:** Replace it with `images/hero.webp` at quality ~88 and delete the PNG.
**Consequences:** 98,740 bytes (about 87% smaller); modern browsers required (acceptable per NFR-03). The image keeps its 514×597 intrinsic dimensions.

### ADR-08 — Remove the duplicate `css/forms.css`
**Context:** Auth pages linked a partial duplicate of `base.css`, which caused inconsistent styling.
**Decision:** Delete `css/forms.css` (4,364 bytes) and style login/signup from `base.css` only.
**Consequences:** One source of truth. `forms.css` must not be reintroduced.

### ADR-09 — Feature-level comments, not line-by-line noise
**Context:** The project must be explainable to a TA by any team member.
**Decision:** Comment each feature/section and each non-obvious CSS technique (hidden checkbox, `:target`, scroll margin).
**Consequences:** Comments explain intent without restating syntax. New code should follow the same density.

---

## 4. Development, Build & Test Commands

### Run locally

```powershell
cd D:\Learning\FCAI\3rd_year\Web\web_project
python -m http.server 8000
# open http://localhost:8000/
```

Opening `index.html` directly in a browser also works because all paths are relative.

### Build / install / lint / test

There are **no** install, build, lint, or test commands. The project has no dependencies and no automation. Verification is manual plus the checks below.

### Repeatable verification (PowerShell, run at repo root)

```powershell
# 12 pages
(Get-ChildItem -Filter *.html).Count

# 12 pages reference the shared stylesheet
(Select-String -Path *.html -Pattern 'css/base.css' | Select-Object -ExpandProperty Filename -Unique).Count

# Favicon should appear on all 12 pages (currently 11; signup.html is missing it)
(Select-String -Path *.html -Pattern 'favicon.svg' | Select-Object -ExpandProperty Filename -Unique).Count

# Page titles should be distinct (currently 11; favorites and favorites-empty share one)
(Select-String -Path *.html -Pattern '<title>' | ForEach-Object { $_.Line.Trim() } | Sort-Object -Unique).Count

# No inline styles
Select-String -Path *.html -Pattern 'style='

# No JS or inline handlers
Select-String -Path *.html -Pattern '<script|onclick=|onsubmit=|onchange=|onload='

# Broken links and anchors
$bad = 0
Get-ChildItem -Filter *.html | ForEach-Object {
  $file = $_
  $html = Get-Content $file.FullName -Raw
  [regex]::Matches($html, '(?:href|src)="([^"]+)"') | ForEach-Object {
    $link = $_.Groups[1].Value
    if ($link -match '^(#|https?:|mailto:)') { return }
    $path, $anchor = $link.Split('#')
    if (-not (Test-Path (Join-Path $file.DirectoryName $path))) {
      Write-Output "MISSING FILE: $($file.Name) -> $link"; $bad++
    } elseif ($anchor -and ((Get-Content (Join-Path $file.DirectoryName $path) -Raw) -notmatch "id=[`"']$([regex]::Escape($anchor))[`"']")) {
      Write-Output "MISSING ANCHOR: $($file.Name) -> $link"; $bad++
    }
  }
}
"broken links/anchors: $bad"   # expected: 0
```

### Manual gates

- **HTML validity:** upload each of the 12 pages to <https://validator.w3.org/#validate_by_upload>; expect 0 errors.
- **CSS validity:** validate each file at <https://jigsaw.w3.org/css-validator/>; expect 0 errors.
- **Accessibility:** axe DevTools on every page; expect 0 critical/serious findings; complete one keyboard-only pass.
- **Responsive:** check 360 px, 768 px, and 1280 px widths; expect no horizontal page scroll.

---

## 5. Conventions & Coding Standards

### HTML

- HTML5 document, `lang="en"`, 2-space indentation.
- Double quotes for attributes. **Known exception:** `signup.html` uses single quotes for its stylesheet link (leftover from a revert); normalise when touching the file.
- Required head items on every page: charset, viewport, unique `<title>`, meta description, favicon link (currently missing on `signup.html`), and `css/base.css`.
- First element in `<body>`: `<a class="skip-link" href="#main">`.
- One `<h1>` per page; landmarks are `<header>`, `<nav aria-label="Main navigation">`, `<main id="main">`, `<footer>`.
- Current nav link uses `aria-current="page"`; it must be removed when the page is no longer current.
- Forms: every control has a visible `<label for>`; required fields use `required` plus `<span class="req" aria-hidden="true">*</span>`.
- Never give a password input a `name` attribute (prevents it appearing in the GET URL).
- Status/feedback text uses `role="status"` and `aria-live="polite"`.
- Feature-level `<!-- ... -->` comments explain intent; avoid comments that merely repeat markup.

### CSS

- Palette and shared values live in `:root` in `base.css`; reuse variables instead of new hex values.
- Class names are descriptive and lowercase (`recipe-card`, `card-actions`, `fav-toggle`); state suffixes are `-empty`, `-no-results`, `-edit`.
- Layout: `.container` max-width 1100 px; card grid min column 260 px; radius 12 px; one breakpoint at 600 px.
- Section banners: `/* ---------- section ---------- */`; short rule comments explain purpose.
- No inline styles. No `!important`. No IDs for styling (IDs are for anchors and label targets).
- Hidden-checkbox pattern:
  - input is `position: absolute; left: -9999px` and must keep a focus-visible style on its label;
  - state is expressed with `:checked + label` or `:checked ~ .card-body`;
  - do not remove the focus rules — they are the only keyboard affordance.

### Data naming

- Recipe IDs use `r-001` … `r-006` in HTML anchors; the admin table displays them as `R-001` … `R-006` (cosmetic difference only).
- Ingredient fields use `ing-name-N` / `ing-qty-N`; recipe fields use `recipe-name`, `course`, `instructions`.
- Page state files append `-empty`, `-no-results`, or `-edit` to the base page name.

### Git

- Branch: `main`. Commit messages are short ("add comments", "fixed some issues").
- No CI, hooks, or automated formatting. Keep diffs focused; avoid mass line-ending changes.
- Working tree files use CRLF; Git prints `LF will be replaced by CRLF` warnings on status/diff. This is expected on the current Windows setup.

---

## 6. Known Gotchas & Constraints

1. **Defect — `signup.html` has no favicon link.** Revert commit `de321d6` removed `<link rel="icon" …>` while restoring the stylesheet link. All other 11 pages have it. Fix before submission; this fails AC-14/FR-36.
2. **Head-tag inconsistencies.** `signup.html` uses single quotes for its stylesheet link (`<link rel='stylesheet' href='css/base.css'>`), unlike every other page. Also, `favorites.html` and `favorites-empty.html` share `<title>My Favorites | Recipe Finder</title>`, so the two templates are not distinguishable in tabs or history.
3. **The search form does not filter.** It submits with GET to `recipes.html`; results remain the six static cards. This is intentional for Phase 1 (no JS/back end). Use `recipes-no-results.html` to demonstrate the empty result state.
4. **Login and sign-up do not authenticate.** Submitting navigates to another static page; no session, cookie, or storage is created.
5. **Role navigation changes with the page variant.** For example, Login/Sign Up disappear on `recipes.html` because that page represents the logged-in user. The footer demo bar and `docs/requirements.md` explain this.
6. **Favorite, remove, and delete states are not persisted.** They reset on reload or navigation. The favorite checkbox and remove checkbox are per-card, page-local state.
7. **The delete modal is fragment-driven.** `admin-dashboard.html#delete-confirm` opens it; "Cancel" is a normal link back to the dashboard. Confirming targets `#deleted`, which reveals the success alert.
8. **Success alerts are hidden by default.** `.alert-target` only displays when its ID is the URL fragment (`#saved` on forms, `#deleted` on the dashboard). A form submission with GET produces a URL like `recipe-form.html?recipe-name=...#saved`.
9. **All recipes live on one details page.** Anchors `r-001` … `r-006` are the contract used by cards and favorites. Do not renumber them without updating every link.
10. **Hidden checkboxes are off-screen by design.** Removing the focus-visible rules in `favorite.css` / `favorites.css` makes keyboard use inaccessible.
11. **Only one image exists** (`images/hero.webp`). Recipe cards and detail sections are text-only; this is acceptable for Phase 1 but should be explained if asked about visual completeness.
12. **Page weight:** the largest page is `index.html` at 3,690 (HTML) + 10,691 (`base.css`) + 98,740 (`hero.webp`) = 113,121 bytes, within the 150 KB budget.
13. **No automated tests exist.** Regression checking is manual; use the commands in §4 and record results before packaging.
14. **Submission metadata is incomplete.** `README.md` still contains `_name_`, `_ID_`, and `_group number_` placeholders.
15. **Deadline conflict:** the brief says Wednesday 04/11/2026, 10:00 PM, but the current date is 19/11/2026. Confirm the real deadline with the course staff.
16. **No JavaScript means no true validation of password confirmation.** Both password fields have `minlength="8"`, but equality is not enforced by the browser without a custom script. This is a demo limitation, not a defect in Phase 1 scope.
17. **`css/forms.css` and `images/2.png` are intentionally deleted.** Do not restore them; auth pages must use `base.css`.
18. **Line endings are CRLF in the working tree.** If an editor writes LF, Git may show whole-file diffs; keep the existing convention.

---

## Phase 2 (2026-12-02)

The Phase 2 brief (`IS231_Web_Technology_2026-2027_1st_Semester_Phase_2.pdf`) turns this prototype into a working site. The Phase 2 implementation now lives on branch `arena/dbba229d-kk`:

- Shared JavaScript under `js/`: `storage.js` (the only storage entry point), `auth.js` (session + SHA-256 password hashing + guards), `validation.js`, `ui.js`, `nav.js`, `guard.js`, `recipes.js`, `ingredient-rows.js`, and page scripts.
- All 13 HTML pages are now dynamic shells. The six Phase 1 sample recipes are no longer hard-coded; a new site starts empty. The four extra Phase 1 state pages are redirect aliases to their dynamic parents.
- `README.md` and `README.txt` document the Phase 2 storage keys, record fields, HTML5/JavaScript validation split, assumptions, and the localStorage password warning.
- Verified with jsdom integration tests (40 behavior tests + 46 requirement checks) and `html-validate`; all pass. Tests live outside the repo in the sandbox temp area, not in the submission.
