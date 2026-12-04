# Test case: Guest adds two products to the cart and reaches the checkout Sign-in step

| Field | Value |
| --- | --- |
| Source | `Recording checkout.json` (Chrome DevTools Recorder, 71 steps) + `checkout_flow.mp4` (3 min 44 s) |
| App | https://practicesoftwaretesting.com |
| Automated as | **TC22–TC26** (one test per logical part), `toolshop-automation/tests/regression/regression_test_guest_checkout.spec.js` (`@regression`) |
| Actor | Guest (not signed in) |
| Priority | High |

**Rule used to build the assertions:** an **image selected in the video** (the Recorder logs a click or double-click on an `img`/`svg`) means *check that the image is loaded*, not *click it*. The exception is a catalog card image, where clicking is how the user opens the product. Everything else that is **selected (highlighted) in the video**, or that the Recorder logged as a click or double-click on a text element, is an assertion. Recorder clicks on empty space (`body`, `app-root`, `app-detail`, `div.my-3`, `app-header > nav`) are where the recording user clicked to select or deselect text. They are not user actions and are left out.

## Preconditions

1. Browser at desktop size, cart empty (new browser session).
2. Not signed in.
3. Shop data in its seeded state (the site resets periodically).

## Steps and expected results

| # | Step | Expected result (assertions) | Video | Recorder steps |
| --- | --- | --- | --- | --- |
| 1 | Open https://practicesoftwaretesting.com/ | Home page opens, title **"Practice Software Testing - Toolshop - v5.0"**, product cards listed | 0–30 s | `navigate` |
| 2 | Click the **Combination Pliers** card | Product page opens (`/product/…`). Selected: name **Combination Pliers**, category badge **Pliers**, brand badge **ForgeFlex Tools**, price **$14.15** | 36–48 s | click card img, click `price-section` |
| 2a | Look at the product image | Product image **Combination Pliers** is visible and **fully loaded** (`complete`, `naturalWidth > 0`) | 48–52 s | double-click `div.my-3 img` |
| 3 | Read the description | Selected: description equals *"Versatile combination pliers designed for gripping, bending, and cutting wire with ease. … around the workshop or job site."* (full text) | 52–72 s | 8 clicks/double-clicks on `product-description` |
| 4 | Keep quantity **1**, click **Add to cart** | Toast **"Product added to shopping cart."**; cart badge in the nav shows **1** | 72–80 s | click `add-to-cart` |
| 5 | Look at the **Toolshop logo**, then open the home page | Logo (inline SVG in the link *"Practice Software Testing - Toolshop"*) is **displayed**. The home page then opens with the product list (the recording reached it through the logo click) | 80–84 s | click `#Layer_1` |
| 6 | Under *By category* tick **Pliers** | Only Pliers-category products are listed; **Bolt Cutters** is among them | 84–92 s | click `category-…` checkbox |
| 7 | Click the **Bolt Cutters** card | Product page opens. Selected: name **Bolt Cutters**, badges **Pliers** / **MightyCraft Hardware**, price **$48.41** | 96–100 s | click card img, click `product-name`, double-click `unit-price` (`48.41`) |
| 8 | Read the specifications | Selected: heading **Specifications**; rows **Handle Material: Rubber**, **Length: 750 mm**, **Material: Hardened Steel**, **Max Cutting Capacity: 10 mm**, **Warranty: 3 years**, **Weight: 2100 g** (6 rows) | 104 s | clicks on `app-detail`, `body` |
| 9 | Read the description | Selected: description equals *"Heavy-duty bolt cutters engineered to slice through hardened bolts, … reliable cutting power day after day."* (full text) | 108 s | click `product-description` |
| 10 | Click **+** twice | Quantity field shows **3** | 112 s | double-click `increase-quantity` |
| 11 | Click **Add to cart** | Toast **"Product added to shopping cart."**; cart badge shows **4** (1 + 3) | 116 s | click `add-to-cart` |
| 12 | Click the **cart** icon | Checkout step **1 Cart** opens (`/checkout`) | 120 s | click `nav-cart` |
| 13 | Check the Combination Pliers row | Selected: item **Combination Pliers**, quantity **1**, price **$14.15**, total **$14.15** | 124–140 s | clicks on row 1 title, quantity, price, total |
| 14 | Check the Bolt Cutters row | Selected: item **Bolt Cutters**, quantity **3**, price **$48.41**, total **$145.23** (3 × 48.41) | 140–152 s | clicks on row 2 cells (`aria/$48.41`, `aria/$145.23`) |
| 15 | Check the cart total | **Total $159.38** (14.15 + 145.23). Visible on screen, not selected; added because it follows from steps 13–14 | 120–152 s | — |
| 16 | Click **Proceed to checkout** | Step **2 Sign in** is active; tabs **Sign in** and **Continue as Guest**; Login form with **Email address**, **Password** and **Login** button | 156 s | click `proceed-1` |

## Comparison with the spec

No spec given (recording and video only). The flow is the only source of expected behavior, so a product bug recorded in the video would be encoded as expected. That's why every value was re-read from the live app.

## Recorded but NOT automated (steps 17–21 of the recording)

| # | Recorded action | Observed result | Video |
| --- | --- | --- | --- |
| 17 | Email `customer@practicesoftwaretesting.com` + a password, **Login** | **"Invalid email or password"** | 160–164 s |
| 18 | Changed the password, Enter / Login several times | **"Invalid email or password"**, then **"Account locked, too many failed attempts. Please contact the administrator."** | 168–176 s |
| 19 | Cleared the password to 1 character | Field error **"Password length is invalid"** | 184 s |
| 20 | More Login attempts | Still **"Account locked, too many failed attempts. Please contact the administrator."** | 188–220 s |
| 21 | Recording ends on the Sign-in step | Checkout cannot continue | 224 s |

**Why steps 17–21 are excluded:** they log in to the **shared** demo account with wrong passwords. The recording itself shows the account getting **locked** (172 s), which blocks it for every student until the site resets. Repeating that in CI on every run is forbidden by the project rules ("Never log in with wrong passwords against the shared demo accounts"). The automated tests stop at the Sign-in step (step 16, TC26). Already covered elsewhere:

- *Invalid email or password*: **TC07**, using a non-existent account, so nothing gets locked.
- *Password length is invalid*: not automated yet. It needs a client-side-only check that never submits a login.

## Notes for whoever runs or maintains this

- **The recording locked the demo account `customer@practicesoftwaretesting.com`.** Every test that signs in with it, e.g. **TC01**, will fail until the site's next data reset.
- **Product IDs change on every data reset.** The recorded URL `/product/01M90S431XVR07X32JNMFK5CD2` already returns 404. The test finds products by **name** through the catalog cards, never by ID.
- **Shared data drifts.** In the video the Pliers filter also showed **string123**, a product created by another user. The test only opens products by name, so extra products don't affect it.
- The **Pliers** and **brand** badges have no `data-test`. The test locates them by `span.badge[aria-label="category"]` / `[aria-label="brand"]` (the only CSS fallbacks added).
- Spec values are rendered as value + unit (`750` + `mm`). The DOM text is `750mm`; the space is CSS only.

## Test cases (flow split into logical parts)

| TC | Title | Doc steps | Setup |
| --- | --- | --- | --- |
| TC22 | Open a product and verify its name, badges, price, description and image | 1, 2, 2a, 3 | `open_catalog` |
| TC23 | Filter by category, open a product and verify its details and specs | 5, 6, 7, 8, 9 | `open_catalog` |
| TC24 | Add two products and verify the cart badge counts every item | 4, 10, 11 | none (adding is the test) |
| TC25 | Open the cart and verify each line price and the cart total | 12, 13, 14, 15 | `flowShopping.add_product_to_cart` ×2 |
| TC26 | Proceed to checkout from the cart and verify the sign-in step opens | 16 | `flowShopping.add_product_to_cart` |

Every doc step appears in exactly one row. Each test builds its own state, so they run in parallel and in any order.

## Automation mapping

| TC | Steps | Module-object call |
| --- | --- | --- |
| TC22 | 1 | `catalogPage.open_catalog()` |
| TC22 | 2, 3 | `catalogPage.open_product("Combination Pliers")`, `productPage.assert_product_overview(...)` (name, badges, price, description) |
| TC22 | 2a | `productPage.assert_product_image_loaded("Combination Pliers")` |
| TC23 | 5 | `catalogPage.open_catalog()`, `header.assert_logo_displayed()` |
| TC23 | 6 | `catalogPage.filter_products_by_category("Pliers")` |
| TC23 | 7, 9 | `catalogPage.open_product("Bolt Cutters")`, `productPage.assert_product_overview(...)` |
| TC23 | 8 | `productPage.assert_product_specifications("Specifications", [...6 rows])` |
| TC24 | 4 | `flowShopping.add_product_to_cart(combinationPliers, 1)` (asserts the toast), `header.assert_cart_quantity_badge(1)` |
| TC24 | 10, 11 | `flowShopping.add_product_to_cart(boltCutters, 3)` (+ clicked twice), `header.assert_cart_quantity_badge(4)` |
| TC25 | 12 | setup ×2, then `header.open_cart()` |
| TC25 | 13–14 | `cartPage.assert_cart_line(name, quantity, unitPrice)` × 2 |
| TC25 | 15 | `cartPage.assert_cart_total(lines)` |
| TC26 | 16 | setup, `header.open_cart()`, `cartPage.proceed_to_checkout()`, `checkoutSignInPage.assert_sign_in_step_opened()` |
