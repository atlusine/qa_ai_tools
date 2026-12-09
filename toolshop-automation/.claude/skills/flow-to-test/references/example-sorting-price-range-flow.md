# Test case: Guest narrows the price range and sorts by name, and the list keeps both

| Field | Value |
| --- | --- |
| Source | spec: `jira-sorting-price-range.md` (epic draft *Toolshop - Product Sorting and Price Range*, FR-01–07, AC-01–12); `Recording 12_9_2026 at 11_40_25 AM.json` (Chrome DevTools Recorder, 14 steps); `2026-12-09_11-41-34.mp4` (1:20) |
| App | https://practicesoftwaretesting.com |
| Automated as | **TC27–TC34** (one test per logical part), `tests/regression/regression_test_guest_sorting_price_range.spec.js` (`@regression`) |
| Actor | Guest (not signed in) |
| Priority | High |

**Rule used to build the assertions:** no text or image is highlighted anywhere in the video. The user moves a slider handle or changes the sort, then rests the cursor on the product names and prices to check them (22 s, 32 s, 52 s, 58 s, 61 s, 73 s). Each of those checks becomes an assertion: the order the sort promises and the price range on the slider, across **every page**, because the spec says the order "carries across every page" (FR-02). They are marked *not selected*. Recorder steps 4 and 14 (`NOISE`: a click on `app-overview > div` / `app-root`) are the ends of handle drags: the video shows the maximum handle at **200** right after step 4 (22 s) and the minimum handle at **0** right after step 14 (64 s). The drags are replayed with the keyboard on the focused handle (arrow keys ±1, PageUp/PageDown ±20, Home/End to the ends of the scale). That's the same control and the same API call, and it lands on an exact value.

## Preconditions

1. Browser at desktop size, new browser session (guest).
2. Home page freshly loaded: Sort empty, Price Range **1–100**, no search, no filters.
3. Shop data in its seeded state (the site resets periodically).

## Steps and expected results

| # | Step | Expected result (assertions) | Video | Recorder steps |
| --- | --- | --- | --- | --- |
| 1 | Open https://practicesoftwaretesting.com/ | Product list shown. Price Range slider: minimum handle **1**, maximum handle **100**, scale **0–200** (*not selected*; values read from the slider) | 0:00–0:16 | 1, 2 |
| 2 | Move the **minimum** handle to **19** | Value above the handle shows **19**; every product costs **$19 or more** (*not selected*; the user checks Bolt Cutters $48.41, Claw Hammer with Fiberglass Handle $20.14, Adjustable Wrench $20.33) | 0:18–0:22 | 3 |
| 3 | Move the **maximum** handle to **200** | Value shows **200**; every product costs **$19–$200** on every page, including products **above $100** (the workbenches, $178.20 / $172.52) | 0:22 | 4 (`NOISE`: end of the drag) |
| 4 | Sort **Name (A - Z)** | Dropdown shows **Name (A - Z)**; names are A→Z on every page (first: **Adjustable Wrench**, $20.33); the range stays **19–200** and every price is inside it | 0:24–0:32 | 5, 6 |
| 5 | Sort **Name (Z - A)** | Dropdown shows **Name (Z - A)**; names are Z→A on every page (first: **Workbench with Drawers** $178.20, **Wooden Workbench** $172.52); range stays **19–200** | 0:36 | 7, 8 |
| 6 | Move the **maximum** handle down to **99** (the video passes 131 on the way) | Dropdown still shows **Name (Z - A)** and names stay Z→A; value shows **99**; every price is **$19–$99**, so the workbenches are gone (first: **Wood Carving Chisels** $45.23, **Tool Cabinet** $86.71, **Swiss Woodcarving Chisels** $22.96) | 0:40–0:48 | 9 |
| 7 | Sort **Name (A - Z)** again | Names are A→Z on every page (first: **Adjustable Wrench**); range stays **19–99** | 0:52 | 10, 11 |
| 8 | Sort **Name (Z - A)** again | Names are Z→A on every page (first: **Wood Carving Chisels**); range stays **19–99** | 0:53–0:61 | 12, 13 |
| 9 | Move the **minimum** handle down to **0** | Dropdown still shows **Name (Z - A)** and names stay Z→A; value shows **0**; every price is **$0–$99**, and products **under $19** are back (first: **Wood Saw** $12.18; **Washers** $3.55 third) | 0:64–0:76 | 14 (`NOISE`: end of the drag) |

Product names and prices above are what the live app showed on 2026-12-09 (re-read through the UI's own `QUERY /products` call). The tests assert the **properties** (order, range, a product beyond the old limit), not these exact products, because the catalog is shared and changes.

## Comparison with the spec

| AC / spec case | Flow step(s) | Status | Note |
| --- | --- | --- | --- |
| FR-01 Sort options listed | – | Spec only | The user opened the dropdown but didn't check the list. Not automated anywhere yet |
| AC-01 Name (A - Z) on every page | 4, 7 | Covered | Inside a price range. Without a range: TC14 |
| AC-02 Name (Z - A) on every page | 5, 8 | Covered | Not automated before this flow |
| AC-03 Price (Low - High) | – | Spec only | Already TC15 |
| AC-04 Price (High - Low) | – | Spec only | TC16 checks page 1 only, not "across all pages" |
| AC-05 CO₂ Rating A–E / E–A | – | Spec only | **Gap**: not automated anywhere |
| AC-06 / FR-03 Slider defaults 1 and 100 on 0–200 | 1 | Covered | |
| AC-07 Maximum 20 → every product ≤ $20 | 6 | Covered (different value) | The flow moves the maximum to 99, and the same rule is checked |
| AC-08 Minimum 41 → every product ≥ $41 | 2 | Covered (different value) | The flow moves the minimum to 19 |
| AC-09 / FR-05 Both handles at 200 → "There are no products found." | – | Spec only | **Gap**. The message is already in `messages.js` (TC12) |
| AC-10 Range kept when the sort changes | 4, 5, 7, 8 | Covered | With name sorts; the spec's example uses Price (High - Low) |
| AC-11 Sort kept when a handle moves | 6, 9 | Covered | With Name (Z - A); the spec's example uses Price (High - Low) |
| AC-12 / FR-07 Fewer pages, results start from page 1 | – | Spec only, **Conflict found while grounding** | The flow never looks at the pager. While grounding, the app loaded page-1 data but left the pager on the old page (see Notes). That's a product bug |
| FR-04 Grid updates straight away | 2, 3, 6, 9 | Covered | Every handle move waits on its `QUERY /products` call and then checks the grid shows exactly what the API returned |

**Verdict:** the recorded steps match the spec; the pager bug below was found outside the recorded steps. The flow covers the slider defaults, both name sorts and the sort/range interaction in both directions (AC-01, 02, 06, 10, 11, and the rule behind 07/08). No conflicts within the recorded steps. **Gaps worth separate tests (not added here, because they aren't in the flow):** AC-05 CO₂ sorting, AC-09/FR-05 the empty-range message, AC-12/FR-07 pagination after narrowing, and FR-01 the option list.

## Recorded but NOT automated

| # | Recorded action | Observed result | Video |
| --- | --- | --- | --- |
| – | Cursor rests on product cards and prices (no click) | Nothing happens; it's how the user checks the values | 0:32, 0:52–1:13 |
| – | DevTools/Recorder setup before the recording started | Not part of the app | 0:04–0:16 |

**Why:** neither is a user action on the app. Nothing in the flow touches a shared account or shared data, so nothing had to be excluded for safety.

## Notes for whoever runs or maintains this

- **Bug: the pager isn't reset when the sort or the price range changes (conflicts with AC-12 / FR-02).** Go to page 3 (or 4), then change the sort or move a slider handle. The `QUERY /products` request asks for `"page":"0"` and the API returns page 1 (the grid shows the first products), but the pager still highlights page 3/4. **Next** then requests page 4/5, so pages 2–3 are skipped. When the old page was the last one, **Next** is disabled and the remaining pages can't be reached with Next. Reproduced on 2026-12-09 with both the sort dropdown and the slider. The recorded flow always sorts on page 1, so the tests don't hit it. The first version of TC32 collected every page and then sorted again, and it failed on exactly this (`<li class="page-item disabled">` intercepting **Next**). That's why TC32 was split into TC32 and TC33, each sorting from page 1 as in the video. **Not filed yet**: the agreed scope was the epic only, with no bug tickets. When it's filed, add a `test.fixme` ("Change the sort on page 3 and verify the pager returns to page 1") with the issue URL above it.
- Shared data drift: a product named **"Test Product 1796812924601"** (created by another user) showed up in the Z→A list. The tests assert order and range only, so extra products don't break them.
- **Lessons this flow added to `SKILL.md`** (lessons 2–7): no-selection video, drag + NOISE, slider keyboard replay, the pager bug, sort assertions.
- **Every slider step sends its own `QUERY /products`** (`{"between":"price,<min>,<max>"}`), with no debounce and no cancelling of the previous call. A fast drag sends dozens (80 for 100→20). While I was checking the manual cases, a fast keyboard move once left the grid showing an **older** response: maximum at 20 but $48.41 products listed, maximum at 3 but the full list instead of "no products". A slow move always ended correct. That suggests responses aren't cancelled (no `switchMap`). It's worth a bug report if someone can reproduce it with a mouse drag. The tests move one key at a time and wait for each response, so they check the end state, not this race.
- **The handles have no `data-test`.** They are located by role `slider` and their accessible names **"ngx-slider"** (minimum) and **"ngx-slider-max"** (maximum). The values above the handles (`.ngx-slider-model-value`, `.ngx-slider-model-high`) have neither a test id nor an accessible name, so they use the one new CSS fallback, `priceRangeValueLabel`.
- The **0** end-of-scale label is hidden while the minimum label (1) overlaps it, which is why the video at 0:00 shows "1 … 100 … 200". The scale is asserted through the handles' `aria-valuemin` / `aria-valuemax` (0 / 200), not that label.
- The recorded drags passed through intermediate values (131 at 0:40). Only the final values matter, and only those are replayed.
- A direct `GET /products?between=…` also returns rental products. The UI sends `is_rental: false`, so its counts are lower. The tests read the UI's own call.

## Test cases (flow split into logical parts)

| TC | Title | Doc steps | Setup |
| --- | --- | --- | --- |
| TC27 | Open the catalog and verify the price range slider defaults to 1-100 on 0-200 | 1 | `open_catalog` |
| TC28 | Set the price range to 19-200 and verify every product is priced inside it | 2, 3 | `open_catalog` |
| TC29 | Sort by name A to Z within a price range and verify order and range are kept | 4 | `open_catalog`, `set_price_range({ minimum: 19, maximum: 200 })` |
| TC30 | Sort by name Z to A within a price range and verify order and range are kept | 5 | `open_catalog`, `set_price_range({ minimum: 19, maximum: 200 })` |
| TC31 | Lower the maximum price while sorted Z to A and verify sort and range are kept | 6 | `open_catalog`, `set_price_range({ minimum: 19, maximum: 200 })`, sort Z→A |
| TC32 | Switch the sort from Z to A to A to Z and verify the narrowed range is kept | 7 | `open_catalog`, `set_price_range({ minimum: 19, maximum: 99 })`, sort Z→A |
| TC33 | Switch the sort from A to Z back to Z to A and verify the narrowed range is kept | 8 | `open_catalog`, `set_price_range({ minimum: 19, maximum: 99 })`, sort A→Z |
| TC34 | Lower the minimum price to 0 while sorted and verify cheaper products return | 9 | `open_catalog`, `set_price_range({ minimum: 19, maximum: 99 })`, sort Z→A |

Every doc step appears in exactly one row. Each test builds its own state, so they run in parallel and in any order.

## Automation mapping

| TC | Steps | Module-object call |
| --- | --- | --- |
| TC27 | 1 | `catalogPage.open_catalog()`, `catalogPage.assert_price_range_slider(scale, defaultRange)` |
| TC28 | 2, 3 | `catalogPage.set_price_range_minimum(19)`, `catalogPage.set_price_range_maximum(200)`, `get_products_from_all_pages()`, `assert_price_range_applied(products, range)`, `assert_some_product_priced_above(products, 100)` |
| TC29 | 4 | setup, `catalogPage.sort_products_by_name_a_to_z()`, `get_products_from_all_pages()`, `assert_name_a_to_z_sort_applied(products)`, `assert_price_range_applied(products, range)` |
| TC30 | 5 | setup, `catalogPage.sort_products_by_name_z_to_a()`, `get_products_from_all_pages()`, `assert_name_z_to_a_sort_applied(products)`, `assert_price_range_applied(products, range)` |
| TC31 | 6 | setup, `catalogPage.set_price_range_maximum(99)`, `get_products_from_all_pages()`, `assert_name_z_to_a_sort_applied(products)`, `assert_price_range_applied(products, range)` |
| TC32 | 7 | setup, `catalogPage.sort_products_by_name_a_to_z()`, `get_products_from_all_pages()`, `assert_name_a_to_z_sort_applied(products)`, `assert_price_range_applied(products, range)` |
| TC33 | 8 | setup, `catalogPage.sort_products_by_name_z_to_a()`, `get_products_from_all_pages()`, `assert_name_z_to_a_sort_applied(products)`, `assert_price_range_applied(products, range)` |
| TC34 | 9 | setup, `catalogPage.set_price_range_minimum(0)`, `get_products_from_all_pages()`, `assert_name_z_to_a_sort_applied(products)`, `assert_price_range_applied(products, range)`, `assert_some_product_priced_below(products, 19)` |
