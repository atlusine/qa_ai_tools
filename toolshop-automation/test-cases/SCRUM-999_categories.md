# SCRUM-999 — Categories: manual test cases

**Application:** Toolshop v5.0 "with bugs" — https://with-bugs.practicesoftwaretesting.com
**Entry point:** https://with-bugs.practicesoftwaretesting.com/#/category/hand-tools
**Designed:** 2026-12-10, grounded in a live Playwright exploration of the UI and the API (`https://api-with-bugs.practicesoftwaretesting.com/categories/tree`, `/products`).

## 1. Feature understanding

- The header **Categories** dropdown takes a guest or signed-in user to a category page (`#/category/<slug>`), or to **Rentals** (`#/rentals`).
- A category page shows the heading `Category: <Name>`, a product grid (9 per page, paginated), Sort, and Filters: **By category** (sub-categories of the current category), **By brand**, **Sustainability**.
- In scope: every Categories menu entry, every top-level category page, every sub-category filter, product counts, pagination, empty states, invalid slugs.
- Out of scope: product detail page, cart, checkout, search box (covered by SCRUM-17), brand filter logic beyond its interaction with categories.

### Reference data (from the API on 2026-12-10)

| Category (slug) | Sub-categories → product count | Total |
|---|---|---|
| Hand Tools (`hand-tools`) | Hammer 7, Hand Saw 1, Wrench 3, Screwdriver 2, Pliers 5 | 18 (2 pages) |
| Power Tools (`power-tools`) | Grinder 0, Sander 3, Saw 1, Drill 4 | 8 (1 page) |
| Other (`other`) | — | 3 (Excavator, Bulldozer, Crane) |
| Rentals (`#/rentals`) | — | Excavator, Bulldozer, Crane |

> The site is shared demo data and can change. Re-check counts against the API before a test run.

### Observed during exploration (candidate defects — confirm, then log as bugs)

| # | Observation |
|---|---|
| O-1 | Categories menu shows **UNDEFINED** (`#/category/undefined`); page shows "Category: Undefined" with no products. |
| O-2 | Categories menu shows **Chainsaws** (`#/chainsaws`) → **404 Page Not Found**. |
| O-3 | Category **Other** exists in the API with 3 products but is **missing** from the Categories menu. |
| O-4 | `#/category/special-tools` renders "Category: Special Tools" with an empty grid instead of a not-found state; Special Tools is not in the API tree. |
| O-5 | Brand filter contains an entry named `<img src=x onerror=alert(1)>` (unescaped-HTML / XSS risk). |
| O-6 | Header nav: **Home** links to `#/contact`; **Contact** is spelled **Contakt**. |
| O-7 | Hand Tools page 2 appeared to show the same 9 products as page 1 (needs manual confirmation — observed once via script). |
| O-8 | Power Tools → Grinder filter (0 products) shows an empty grid with no "no products found" message. |
| O-9 | 1–4 console errors on every category page load. |

## 2. Test cases

### 2.1 Positive — navigation and category pages

| ID | Title | Priority | Type | Preconditions | Steps | Test Data | Expected Result |
|----|-------|----------|------|---------------|-------|-----------|-----------------|
| SCRUM-999-TC-001 | Verify the Categories dropdown lists all top-level categories when opened | High | Positive | Guest user; any page of the site open | 1. Click **Categories** in the header | — | Dropdown shows exactly: Hand Tools, Power Tools, Other, Rentals (names match the API tree; no extra or missing entries) |
| SCRUM-999-TC-002 | Verify the Hand Tools page opens when Hand Tools is selected in the menu | High | Positive | Guest user on Home | 1. Click **Categories**<br>2. Click **Hand Tools** | — | URL is `#/category/hand-tools`; heading is `Category: Hand Tools`; product grid is not empty |
| SCRUM-999-TC-003 | Verify the Power Tools page opens when Power Tools is selected in the menu | High | Positive | Guest user on Home | 1. Click **Categories**<br>2. Click **Power Tools** | — | URL is `#/category/power-tools`; heading is `Category: Power Tools`; 8 products shown |
| SCRUM-999-TC-004 | Verify the Other page opens when Other is selected in the menu | High | Positive | Guest user on Home | 1. Click **Categories**<br>2. Click **Other** | — | URL is `#/category/other`; heading is `Category: Other`; products Excavator, Bulldozer, Crane shown |
| SCRUM-999-TC-005 | Verify the Rentals page opens when Rentals is selected in the menu | High | Positive | Guest user on Home | 1. Click **Categories**<br>2. Click **Rentals** | — | URL is `#/rentals`; heading `Rentals`; Excavator, Bulldozer, Crane listed |
| SCRUM-999-TC-006 | Verify a category page loads when its URL is opened directly | Medium | Positive | Fresh browser tab | 1. Open `https://with-bugs.practicesoftwaretesting.com/#/category/power-tools` | — | Page shows `Category: Power Tools` with its products, same as when reached via the menu |
| SCRUM-999-TC-007 | Verify the By category filter shows only the current category's sub-categories on Hand Tools | High | Positive | Guest user on `#/category/hand-tools` | 1. Look at **Filters → By category** | — | Exactly: Hammer, Hand Saw, Wrench, Screwdriver, Pliers; no Power Tools sub-categories |
| SCRUM-999-TC-008 | Verify the By category filter shows only the current category's sub-categories on Power Tools | High | Positive | Guest user on `#/category/power-tools` | 1. Look at **Filters → By category** | — | Exactly: Grinder, Sander, Saw, Drill |
| SCRUM-999-TC-009 | Verify the Other page shows no By category filter options when the category has no sub-categories | Low | Positive | Guest user on `#/category/other` | 1. Look at **Filters → By category** | — | No sub-category checkboxes; Brand and Sustainability filters still shown |

### 2.2 Positive — sub-category filters (equivalence partition per sub-category)

| ID | Title | Priority | Type | Preconditions | Steps | Test Data | Expected Result |
|----|-------|----------|------|---------------|-------|-----------|-----------------|
| SCRUM-999-TC-010 | Verify only hammers are shown when Hammer is checked on Hand Tools | High | Positive | `#/category/hand-tools` open, no filters | 1. Check **Hammer** | — | 7 products, all hammers (e.g. Claw Hammer, Thor Hammer, Sledgehammer, Court Hammer) |
| SCRUM-999-TC-011 | Verify only hand saws are shown when Hand Saw is checked on Hand Tools | Medium | Positive | as above | 1. Check **Hand Saw** | — | 1 product: Wood Saw |
| SCRUM-999-TC-012 | Verify only wrenches are shown when Wrench is checked on Hand Tools | Medium | Positive | as above | 1. Check **Wrench** | — | 3 products: Adjustable Wrench, Angled Spanner, Open-end Spanners (Set) |
| SCRUM-999-TC-013 | Verify only screwdrivers are shown when Screwdriver is checked on Hand Tools | Medium | Positive | as above | 1. Check **Screwdriver** | — | 2 products: Phillips Screwdriver, Mini Screwdriver |
| SCRUM-999-TC-014 | Verify only pliers are shown when Pliers is checked on Hand Tools | Medium | Positive | as above | 1. Check **Pliers** | — | 5 products: Combination Pliers, Pliers, Long Nose Pliers, Bolt Cutters, Slip Joint Pliers |
| SCRUM-999-TC-015 | Verify only sanders are shown when Sander is checked on Power Tools | Medium | Positive | `#/category/power-tools` open, no filters | 1. Check **Sander** | — | 3 products: Sheet Sander, Belt Sander, Random Orbit Sander |
| SCRUM-999-TC-016 | Verify only power saws are shown when Saw is checked on Power Tools | Medium | Positive | as above | 1. Check **Saw** | — | 1 product: Circular Saw |
| SCRUM-999-TC-017 | Verify only drills are shown when Drill is checked on Power Tools | Medium | Positive | as above | 1. Check **Drill** | — | 4 products: Cordless Drill 12V, 18V, 20V, 24V |
| SCRUM-999-TC-018 | Verify products of both sub-categories are shown when two sub-categories are checked | Medium | Positive | `#/category/hand-tools` open | 1. Check **Wrench**<br>2. Check **Screwdriver** | — | 5 products: the 3 wrenches + 2 screwdrivers, nothing else |
| SCRUM-999-TC-019 | Verify the full category list returns when a sub-category filter is unchecked | Medium | Positive | `#/category/hand-tools` with **Pliers** checked | 1. Uncheck **Pliers** | — | Grid returns to the unfiltered first page (9 products), pagination shows 2 pages |
| SCRUM-999-TC-020 | Verify category and brand filters combine when both are applied | Low | Positive | `#/category/hand-tools` open | 1. Check **Hammer**<br>2. Check **Brand name 1** | — | Only hammers of Brand name 1 are shown (count ≤ 7) |

### 2.3 Boundary — pagination and counts

| ID | Title | Priority | Type | Preconditions | Steps | Test Data | Expected Result |
|----|-------|----------|------|---------------|-------|-----------|-----------------|
| SCRUM-999-TC-021 | Verify the first page shows 9 products when the category has more than 9 | Medium | Boundary | `#/category/hand-tools` open | 1. Count product cards | 18 products total | 9 cards; pagination shows pages 1 and 2 |
| SCRUM-999-TC-022 | Verify page 2 shows the remaining products when page 2 is clicked | High | Boundary | `#/category/hand-tools` open | 1. Click pagination **2** | — | 9 different products (none from page 1); all 18 Hand Tools are reachable across both pages |
| SCRUM-999-TC-023 | Verify no pagination is shown when the category has 9 or fewer products | Low | Boundary | `#/category/power-tools` open | 1. Look below the grid | 8 products | All 8 shown; no pagination control (or only page 1, disabled) |
| SCRUM-999-TC-024 | Verify the filter resets to page 1 when a sub-category is checked from page 2 | Medium | Boundary | `#/category/hand-tools`, page 2 open | 1. Check **Screwdriver** | — | Grid shows the 2 screwdrivers; pagination returns to page 1 / hidden |

### 2.4 Negative and edge cases

| ID | Title | Priority | Type | Preconditions | Steps | Test Data | Expected Result |
|----|-------|----------|------|---------------|-------|-----------|-----------------|
| SCRUM-999-TC-025 | Verify an empty-state message is shown when a sub-category has no products | Medium | Negative | `#/category/power-tools` open | 1. Check **Grinder** | Grinder = 0 products | A clear "no products found" message; no broken layout (see O-8) |
| SCRUM-999-TC-026 | Verify a not-found state is shown when the category slug does not exist | Medium | Negative | Fresh tab | 1. Open `#/category/nonexistent-xyz` | slug `nonexistent-xyz` | 404 / "category not found" message; no heading "Category: Nonexistent-xyz" with empty grid |
| SCRUM-999-TC-027 | Verify the menu contains no entry for an undefined category | High | Negative | Guest user on Home | 1. Click **Categories**<br>2. Read every entry | — | No "UNDEFINED" entry; no link to `#/category/undefined` (see O-1) |
| SCRUM-999-TC-028 | Verify every Categories menu entry opens a working page when clicked | High | Negative | Guest user on Home | 1. Click **Categories**<br>2. Click each entry in turn (return to Home between clicks) | — | No entry leads to a 404 page (see O-2 Chainsaws) |
| SCRUM-999-TC-029 | Verify an unlisted slug does not render as a real category | Low | Negative | Fresh tab | 1. Open `#/category/special-tools` | slug not in API tree | Not-found state, not "Category: Special Tools" with empty grid (see O-4) |
| SCRUM-999-TC-030 | Verify filter labels are rendered as plain text when a brand name contains HTML | High | Negative | `#/category/hand-tools` open | 1. Look at **By brand** list<br>2. Watch for an alert dialog | brand `<img src=x onerror=alert(1)>` | Label shown as literal text, no image tag rendered, no JavaScript alert (see O-5) |
| SCRUM-999-TC-031 | Verify the selected category page survives a browser refresh | Low | Negative | `#/category/power-tools` with **Drill** checked | 1. Press F5 | — | Power Tools page reloads with correct heading and products (filter may reset; note behavior) |
| SCRUM-999-TC-032 | Verify Back returns to the previous category when browser Back is pressed | Low | Negative | Visited Hand Tools, then Power Tools via the menu | 1. Click browser **Back** | — | Hand Tools page with its products is shown |

### 2.5 UI / non-functional

| ID | Title | Priority | Type | Preconditions | Steps | Test Data | Expected Result |
|----|-------|----------|------|---------------|-------|-----------|-----------------|
| SCRUM-999-TC-033 | Verify menu entries use consistent capitalisation when the dropdown is open | Low | UI | Guest user on Home | 1. Open **Categories** | — | All entries in Title Case matching the category names (no ALL-CAPS entry) |
| SCRUM-999-TC-034 | Verify the header links point to the right pages when clicked | Medium | UI | Guest user on any category page | 1. Click **Home**<br>2. Click **Contact** | — | Home → `#/`; Contact → `#/contact`; label spelled "Contact" (see O-6) |
| SCRUM-999-TC-035 | Verify no console errors are logged when a category page loads | Low | UI | DevTools Console open | 1. Open each category page from the menu | — | No errors in the console (see O-9) |
| SCRUM-999-TC-036 | Verify the Categories dropdown is usable when the viewport is mobile width | Low | UI | Browser at 375×667 | 1. Open the hamburger menu<br>2. Open **Categories**<br>3. Click **Hand Tools** | — | Menu opens, entries readable and tappable, Hand Tools page loads without horizontal scroll |
| SCRUM-999-TC-037 | Verify the Categories dropdown can be operated with the keyboard only | Low | Accessibility | Guest user on Home | 1. Tab to **Categories**<br>2. Press Enter<br>3. Arrow/Tab to **Power Tools**, press Enter | — | Dropdown opens, focus is visible, Power Tools page loads |

## 3. Traceability matrix

| Requirement | Description | Test Cases | Test Designed |
|---|---|---|---|
| R-1 | Categories menu lists every real category and nothing else | TC-001, TC-027, TC-028, TC-033 | ✅ |
| R-2 | Each top-level category page opens from the menu and by URL | TC-002 – TC-006, TC-031, TC-032 | ✅ |
| R-3 | Sub-category filter lists only the current category's sub-categories | TC-007 – TC-009 | ✅ |
| R-4 | Each sub-category filter shows exactly its products | TC-010 – TC-019, TC-025 | ✅ |
| R-5 | Category filter combines with brand filter | TC-020 | ✅ |
| R-6 | Pagination shows 9 per page and reaches every product | TC-021 – TC-024 | ✅ |
| R-7 | Invalid / unknown category handled gracefully | TC-026, TC-029 | ✅ |
| R-8 | Filter labels are safe against injected HTML | TC-030 | ✅ |
| R-9 | Header navigation, layout, accessibility | TC-034 – TC-037 | ✅ |
| R-10 | Sort on a category page | — (covered by SCRUM-17 sort tests) | ❌ |

## 4. Open questions / assumptions

- No written requirement was provided; expected behavior is taken from the API category tree and the bug-free site (practicesoftwaretesting.com). **Should Special Tools be a category?** It is not in the API tree.
- Assumed the Categories menu should list **Other** (it has products in the API).
- Behavior expected for an unknown slug (404 page vs. redirect to Home) is not specified.
- Whether filters should persist across refresh (TC-031) is not specified.
- Product counts are demo data and may change.

## 5. Test case summary

| Type | High | Medium | Low | Total |
|---|---|---|---|---|
| Positive | 8 | 10 | 2 | 20 |
| Boundary | 1 | 2 | 1 | 4 |
| Negative | 3 | 2 | 3 | 8 |
| UI | 0 | 1 | 3 | 4 |
| Accessibility | 0 | 0 | 1 | 1 |
| **Total** | **12** | **15** | **10** | **37** |
