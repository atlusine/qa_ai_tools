mv "/Users/ivetabarseghyan/Desktop/Screen Recording 2026-12-08 at 22.19.04.mov" /Users/ivetabarseghyan/Documents/qa_ai_tools/qa_ai_tools/contact_form_video.mov# Test case: Guest sends a message through the Contact form and sees the thank-you message

| Field | Value |
| --- | --- |
| Source | `contact_form_recording.js` (Playwright codegen, 28 steps) + `contact_form_video.mov` (screen recording, 0:39). No spec |
| App | https://practicesoftwaretesting.com |
| Automated as | **TC27–TC28** (one test per logical part), `tests/regression/regression_test_guest_contact.spec.js` (`@regression`) |
| Actor | Guest (not signed in) |
| Priority | High |

**Rule used to build the assertions:** the input is Playwright codegen output, not a Chrome Recorder JSON, so `summarize_recording.js` doesn't apply and there's no video to say what was selected. Each codegen line was classified by hand: `click` right before a `fill` on the same field is focus (no step); `fill` is an input; repeated `selectOption` keeps only the last value; a click on a label `div` or on the whole page text (`getByText('ContactFirst nameLast')`) is noise; the triple-click + Ctrl/Cmd+C on the message is a copy (no step). The codegen file has no outcome checks. The video then decided them: text highlighted in the video is an assertion (the thank-you message at 38.5 s); the highlight at 26 s is the user selecting their own typing inside the message box, so it isn't one. Every expected result was re-read from the live app on 2026-12-08. Where the two recordings differ, the video (newer) wins: Subject **Status of my order** instead of Webmaster.

## Preconditions

1. Browser at desktop size, new browser session.
2. Not signed in. A signed-in customer sees a different form without name and email fields (`rules/app-under-test.md`).

## Steps and expected results

| # | Step | Expected result (assertions) | Video | Recorder steps |
| --- | --- | --- | --- | --- |
| 1 | Open https://practicesoftwaretesting.com/ and click **Contact** in the top nav | URL contains **/contact**; fields **First name**, **Last name**, **Email address**, **Subject**, **Message** and the **Send** button are visible | 0–4 s | 4–5 |
| 2 | On a fresh contact page, fill First name, Last name, Email, Subject **Status of my order**, a message of **50+ characters**, and click **Send** | `POST /messages` succeeds (200); the form is replaced by **"Thanks for your message! We will contact you shortly."** (selected in the video) | 4–38.5 s | 21–32 (final message, 165 characters) |

## Comparison with the spec

No spec given. The flow comes from the recording alone.

## Recorded but NOT automated

| # | Recorded action | Observed result |
| --- | --- | --- |
| 6–20 | Fill every field with a 16-character message (**"for feature test"**) and click **Send** | Inline error **"Message must be minimal 50 characters"** (`data-test="message-error"`); the form stays |
| 21–24 | Change the message to 41 characters and click **Send** twice | Still under 50 characters, so the same error |
| 29–32 | Change the message to 165 characters on the **same** page and click **Send** | **Nothing happens**: no `POST /messages` and no thank-you message. Reproduced twice in the live app (2026-12-08). Only a fresh page load lets the form send |
| 25–28 | Triple-click the message and copy it (Ctrl/Cmd+C) | Not a user goal; text selection only |

**Why:** steps 6–24 are a negative case (message too short). They are out of scope for this happy-path flow by decision, and can become their own validation test later. Steps 29–32 look like a **product bug**: once the form fails validation, correcting it and sending again does nothing. Encoding it as expected would hide the bug, and the happy-path test can't depend on it. Step 2 therefore sends from a fresh page. Raise this as a bug (with the `bug-report` skill, after your approval). Then a `test.fixme` with the issue URL can cover "correct the error and send".

## Notes for whoever runs or maintains this

- The success message has **no `data-test`** and no role (a plain `div.alert.alert-success`). It's checked by exact text (`assert_text_visible`), so no CSS selector was needed.
- `data-test="email"` is shared with the login page; `contactEmailInput` and `loginEmailInput` are separate keys on purpose.
- Every run of TC28 sends a real message to the public demo site. It's a guest message, touches no shared account, and the site resets its data, so it's acceptable. Keep the sender address on `example.com`, not a real mailbox. The recording used `test@gmail.com`; it was replaced.
- The message must be at least 50 characters (from the live error text). The test message is well above it.

## Test cases (flow split into logical parts)

| TC | Title | Doc steps | Setup |
| --- | --- | --- | --- |
| TC27 | Open Contact from the nav and verify the contact form is shown | 1 | `catalogPage.open_catalog()` |
| TC28 | Send a valid guest contact message and verify the thank-you message | 2 | `contactPage.open_contact_page()` |

## Automation mapping

| TC | Steps | Module-object call |
| --- | --- | --- |
| TC27 | 1 | `catalogPage.open_catalog()`, `header.open_contact_page()`, `contactPage.assert_contact_form_displayed()` |
| TC28 | 2 | `contactPage.open_contact_page()`, `contactPage.fill_contact_form(...)`, `contactPage.send_contact_message()`, `contactPage.assert_message_sent()` |
