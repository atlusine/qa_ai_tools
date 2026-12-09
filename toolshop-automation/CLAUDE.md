# toolshop-automation

Playwright end-to-end tests for **[practicesoftwaretesting.com](https://practicesoftwaretesting.com/)** (the Toolshop demo app). JavaScript, `@playwright/test`, page-object architecture. This folder holds **tests only** and always runs against a deployed app: the public site by default, or a local Docker copy through `BASE_URL`.

> Claude Code loads this file, `.claude/settings.json` (hooks and permissions), rules, skills, commands, and agents **only when it's started inside `toolshop-automation/`**. Run `cd toolshop-automation && claude`.

---

## Always-loaded rules

@.claude/rules/testing-standards.md
@.claude/rules/selectors.md
@.claude/rules/assertions.md
@.claude/rules/app-under-test.md

---

## Load a skill before you write

The rules above are the hard edges. The depth lives in skills, so load the one that matches the task **before** writing code.

| Task                                                    | Load                       |
| ------------------------------------------------------- | -------------------------- |
| **Write a new test** (procedure, end to end)            | `create-test`              |
| **Test from a video / Recorder JSON / spec + AC**       | `flow-to-test`             |
| **A test is failing or flaky**                          | `analyze-failure`          |
| **About to commit or open a PR**                        | `review-test`              |
| Creating, naming or placing a `.spec.js`                | `automation-conventions`   |
| Adding a method, selector, message or flow              | `automation-architecture`  |
| Naming or formatting anything                           | `automation-code-style`    |
| Waits, clicks, timing, flakiness                        | `automation-stabilization` |

The first four are workflows. The rest are the conventions those workflows apply.

## Slash commands

|                                           |                                                    |
| ----------------------------------------- | -------------------------------------------------- |
| `/generate-test <scenario \| test case>`  | Write the spec, grounded in the live DOM, then run it |
| `/generate-from-flow [--spec] [--video] [--recording]` | Flow document from a recording + spec comparison, then the test |
| `/investigate-failure <spec \| error>`    | Classify and diagnose a failure                    |
| `/test-review [path]`                     | Run the full gate over the diff                    |

## Agents

|                    |                                                       |
| ------------------ | ----------------------------------------------------- |
| `test-generator`   | Scenario → implemented, passing spec                  |
| `test-reviewer`    | Diff → ranked findings (read-only)                    |
| `failure-analyzer` | Failure → classification and proposed fix (read-only) |

For test *design* (which cases to write), use the `qa-test-design` plugin's `manual-test-cases` skill from this repo's marketplace first, then implement the result with `test-generator`.

---

## Commands

```bash
npm install && npx playwright install chromium && cp .env .env   # once, then set USER_PASSWORD in .env
npx playwright test                                # everything (55 tests; 5 fixme are skipped until their bugs are fixed)
npx playwright test --grep-invert "@creates-data"   # skip tests that post a message or place an order
npx playwright test --grep @smoke                  # smoke suite only
npx playwright test tests/regression/regression_test_guest_cart.spec.js
npx playwright test -g "TC09"                      # one test by id
npx playwright test --retries=0 --repeat-each=3    # flake check before committing a new test
npx playwright test --headed --workers=1           # watch it
npm run test:ui                                    # UI mode in the browser (--ui-port=0): open the URL it prints
npm run test:ui:headed                             # same, and Chrome opens so you can watch each run
npx playwright show-report report                  # HTML report: screenshots, video, trace on failure
npx playwright show-trace test-results/<dir>/trace.zip
bash scripts/claude-hooks/review-diff.sh           # pre-commit gate (also: npm run review)
npm run lint                                       # ESLint (also runs automatically before Claude commits)
```

`BASE_URL` / `API_URL` point the suite at another deployment, for example the app's own `docker compose` stack:

```bash
BASE_URL=http://localhost:4200 API_URL=http://localhost:8091 npx playwright test
```

---

## Repo map

```
CLAUDE.md                     This file: routes to rules and skills
.claude/
  ├─ settings.json            Hooks and shared permissions (settings.local.json is yours, gitignored)
  ├─ rules/                   Hard rules: 4 always loaded (@imported above), support-layer.md loads only for support/**
  ├─ skills/                  4 workflows + 4 convention references
  ├─ commands/                /generate-test  /generate-from-flow  /test-review  /investigate-failure
  └─ agents/                  test-generator · test-reviewer · failure-analyzer
scripts/claude-hooks/         session-context · validate-edit · lint-before-commit · review-diff
playwright.config.js          baseURL, testIdAttribute=data-test, retries 1, video/trace on failure
tests/smoke/                  @smoke: login, search, add to cart        → own CLAUDE.md
tests/regression/             @regression: catalog, auth, cart
module_object/                Page classes: Header, CatalogPage, ProductPage, CartPage, Checkout*Page, ContactPage, LoginPage, RegisterPage  → own CLAUDE.md
flows/                        Cross-page journeys (FlowShopping, FlowCheckout)
support/
  ├─ PlaywrightMethods.js     The only file that talks to Playwright's locator API directly
  ├─ selectors.js             Every selector (SELECTORS)
  ├─ messages.js              Every expected UI string
  ├─ users.js                 Test accounts; password from USER_PASSWORD
  └─ environment.js           BASE_URL / API_URL
```

## Implemented test cases

| ID   | Suite      | Scenario                                                             |
| ---- | ---------- | -------------------------------------------------------------------- |
| TC01 | smoke      | Customer logs in and lands on *My account* with their name in the nav |
| TC02 | smoke      | Search "pliers": caption shown, every result matches                 |
| TC03 | smoke      | Add a product with quantity 2: toast, badge 2, cart row quantity 2   |
| TC04 | regression | Sort by price low→high: prices ascending                             |
| TC05 | regression | Filter by *Hammer*: every result is a hammer                         |
| TC06 | regression | Product page name and price match the catalog card                   |
| TC07 | regression | Unknown account login shows "Invalid email or password"              |
| TC08 | regression | Empty registration form shows required-field errors                  |
| TC09 | regression | Cart quantity change recomputes line price and total                 |
| TC10 | regression | Removing the only product empties the cart                           |
| TC11 | regression | SCRUM-17 SRCH-02: search is not case-sensitive (pliers / PLIERS / Pliers) |
| TC12 | regression | SCRUM-17 SRCH-03: unknown term shows "There are no products found.", no cards, no pager |
| TC13 | regression | SCRUM-17 SRCH-04: reset (X) empties the box and restores the page-1 list |
| TC14 | regression | SCRUM-17 SRCH-05: Name (A–Z) is in order across every page          |
| TC15 | regression | SCRUM-17 SRCH-06: Price (Low–High) never drops across every page     |
| TC16 | regression | SCRUM-17 SRCH-07: Price (High–Low) is descending                     |
| TC17 | regression | SCRUM-17 SRCH-08: Pliers filter lists only Pliers-category products (all pages) |
| TC18 | regression | SCRUM-17 SRCH-09: Pliers + Hammer filter lists both, nothing else    |
| TC19 | regression | SCRUM-17 SRCH-10: search "hammer" + Price (Low–High)                 |
| TC20 | regression | SCRUM-17 SRCH-11: paging lists every product once; count = total    |
| TC21 | regression | SCRUM-17 SRCH-12: Long Nose Pliers card shows "Out of stock"        |
| TC22 | regression | Checkout flow: Combination Pliers page shows name, badges, price, description, loaded image |
| TC23 | regression | Checkout flow: Pliers filter → Bolt Cutters page shows details and 6 specification rows |
| TC24 | regression | Checkout flow: adding 1 + 3 items updates the cart badge to 1, then 4 |
| TC25 | regression | Checkout flow: cart lines (1 × $14.15, 3 × $48.41) and total $159.38 |
| TC26 | regression | Checkout flow: Proceed to checkout opens the Sign-in step |
| TC27 | regression | Contact (guest): empty Send shows the 5 required-field errors        |
| TC28 | regression | Contact: invalid email shows "Email format is invalid"               |
| TC29 | regression | Contact: short message shows "Message must be minimal 50 characters" |
| TC30 | regression | Contact: 251-character message → POST /messages 422 + "must not be greater than 250 characters" |
| TC31 | regression | Guest checkout: empty Continue as Guest shows 3 required errors     |
| TC32 | regression | Guest checkout: invalid guest email shows "Email format is invalid" |
| TC33 | regression | Guest checkout: "Continuing as guest: <name> (<email>)" confirmed   |
| TC34 | regression | Guest checkout: postcode lookup fills street/city/state, Proceed enabled |
| TC35 | regression | Payment: text bank account number shows "Account number must be numeric." |
| TC36 | regression | Payment: bank transfer → "Payment was successful" (never Confirm)   |
| TC37 | regression | Payment: invalid card shows card, date and CVV format errors        |
| TC38 | regression | Payment: credit card → "Payment was successful" (never Confirm)     |
| TC39 | regression | Payment: Buy Now Pay Later, 3 installments → "Payment was successful" |
| TC40 | regression | Contact: non-txt attachment shows "File should have a txt extension." |
| TC41 | regression | Contact: non-empty txt attachment shows "File should be empty."     |
| TC42 | regression | Contact: message boundary 49 chars → error, 50 chars → no error     |
| TC43 | regression `fixme` | Contact: email `1@3` should be rejected (bug [SCRUM-56](https://atlusine.atlassian.net/browse/SCRUM-56)) |
| TC44 | regression `@creates-data` | Contact: valid message + empty txt → "Thanks for your message!" (posts a message) |
| TC45 | regression `fixme` | Guest checkout: email `1@3` should be rejected (bug [SCRUM-55](https://atlusine.atlassian.net/browse/SCRUM-55)) |
| TC46 | regression | Payment: symbols in bank/account name show both format errors      |
| TC47 | regression | Payment: expired card date shows "Expiration date must be in the future." |
| TC48 | regression | Payment: Buy Now Pay Later without installments keeps Check payment disabled |
| TC49 | regression | Payment: invalid gift card shows number and code errors             |
| TC50 | regression | Payment: gift card → "Payment was successful"                       |
| TC51 | regression | Payment: cash on delivery → "Payment was successful"                |
| TC52 | regression `fixme` | Payment: switching method after a check should require a new check (bug [SCRUM-57](https://atlusine.atlassian.net/browse/SCRUM-57)) |
| TC53 | regression `@creates-data` | Payment: Confirm → "Thanks for your order! Your invoice number is INV-…" (places a guest order) |
| TC54 | regression `fixme` | Contact: first/last name of spaces should be required (bug [SCRUM-59](https://atlusine.atlassian.net/browse/SCRUM-59)) |
| TC55 | regression `fixme` | Guest checkout: first/last name of spaces should be required (bug [SCRUM-58](https://atlusine.atlassian.net/browse/SCRUM-58)) |

---

## Gotchas that cost real time

**`page.goto(url)` hangs for 30 s and times out.** The `load` event waits on a third-party widget. Always use `PlaywrightMethods.open_url`, which waits for `domcontentloaded`.

**A one-shot read after an action returns the old value.** `get_element_price` right after a quantity change read `$14.15` instead of `$42.45`. Use `assert_element_has_text` or `expect.poll`.

**`getByTestId("product-name")` matches 9 elements.** On the catalog, card-level test ids repeat. Asserting on the whole list throws a strict-mode violation; use `.first()`, or scope to a card or row.

**The payment button turns into Confirm.** After "Payment was successful" the same `finish` button places a real order. Click it once (`check_payment_once`), never twice.

**`@creates-data` tests** (TC44, TC53) post a contact message or place a guest order on the shared site on every run. CI skips them (`--grep-invert "@creates-data"` in `.github/workflows/playwright.yml`). Known bugs are `test.fixme` with the Jira link above (TC43, TC45, TC52, TC54, TC55): switch back to `test` when the bug is fixed.

**A product can go out of stock.** On 2026-12-09 Combination Pliers became `in_stock: false`, so Add to cart is disabled and every test that buys it times out (TC22–TC26 still use it). The payment tests buy Bolt Cutters; check `GET /products/search?q=<name>` → `in_stock` first.

**Locking a shared account breaks the class.** Negative login tests use `users.unregistered_user`, never a real demo account.

**The data is shared and reset.** Assert properties ("every result contains…", "sorted ascending"), not exact counts or specific product lists.
