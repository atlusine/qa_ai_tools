---
paths:
  - "support/**"
---

# Rule — Support layer

Loaded only when working on files in `support/`. These five files are shared by every test, so a change here can affect the whole suite. Depth lives in `automation-architecture` §2–4.

| File                    | Owns                                                  | Never put here                                  |
| ----------------------- | ----------------------------------------------------- | ----------------------------------------------- |
| `PlaywrightMethods.js`  | The only code that calls Playwright's locator/expect API | Page knowledge (selectors, routes, UI strings)   |
| `selectors.js`          | Every selector, in `SELECTORS`                        | Raw strings outside `by_test_id` / `by_role` / `by_css_without_test_id` |
| `messages.js`           | Every expected UI string                              | Paraphrased text, selectors                     |
| `users.js`              | Test accounts and `get_user_password()`               | Passwords or any other secret                   |
| `environment.js`        | `BASE_URL` / `API_URL` with defaults                  | Other config; that belongs in `playwright.config.js` |

## `PlaywrightMethods.js`

- `static` methods, `snake_case`, verb first. First argument is the `scope` (a `page` or a `Locator`), then the `selector`. `params` goes last and fills `%KEY%` placeholders.
- Resolve every selector through `get_element`. Don't add a second resolver.
- **Search before adding.** The helper you need may already exist under another verb (`assert_element_has_text` vs `assert_element_contains_text`).
- Waits are web-first assertions, `expect.poll`, or `capture_api_call` + `wait_api_call_and_assert_success_status`. Static waits (`waitForTimeout`) are allowed when needed; no `force: true`, no `networkidle`. Fixing a wait here fixes every caller, and so does breaking one.
- Navigation goes through `open_url` (`waitUntil: "domcontentloaded"`). Never wait for `load`.
- Keep it generic. A method that mentions a specific page or product belongs in `module_object/`.

## `selectors.js`

- camelCase keys, prefixed with the area: `nav…`, `search…`, `productCard…`, `productDetails…`, `cartRow…`, `login…`.
- Preference: `by_test_id` → `by_role` → `by_css_without_test_id` (last resort). **Copy every value from the live DOM**; never invent a `data-test`.
- Values that differ per call use `%UPPER_SNAKE%` placeholders (`by_role("checkbox", "%CATEGORY%")`), not one key per value.
- A new `by_css_without_test_id` needs a reason in the PR description: the element has no test id and no accessible name.

## `messages.js`

- Group by kind (`pageTitles`, `alertMessages`, `validationMessages`), then by area, with camelCase keys.
- Copy strings exactly from the app, including punctuation (`"Product added to shopping cart."`).
- Parameterized text is a function: `caption: (term) => \`Searched for: ${term}\``.

## `users.js` and `environment.js`

- **Never commit a password.** Read it from `process.env.USER_PASSWORD` through `get_user_password()`, which throws when it isn't set.
- Accounts are the shared demo users (read-only use) or `unregistered_user` for negative logins. Don't add an account the tests would modify.
- New environment values read `process.env.X` with a public-site default and strip any trailing slash.

## Before you finish

Run the full suite (`npx playwright test`), not just one spec. Every test depends on this folder.
