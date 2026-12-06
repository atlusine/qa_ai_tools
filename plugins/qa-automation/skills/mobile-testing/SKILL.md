---
name: mobile-testing
description: Run agent-driven mobile web testing of a feature or area — from requirements, test cases or a plain instruction like "do mobile testing of the checkout" — on emulated iPhone and Android devices through Playwright MCP, then report what passed, what failed, what was and was not tested, and draft bug reports for every failure. Use when asked to test, check or QA something on mobile, on a phone, in a mobile viewport, or for responsiveness.
---

# Mobile Testing

Test a web app on emulated mobile devices and report the results honestly: what passed, what failed, what was tested and what was not.

This is a **workflow with one agentic step**. The steps below are fixed and always run in this order. Only step 4 (running the tests) is done by the `mobile-tester` agent, which decides how to move through the app.

## Scope: mobile **web** only

Playwright emulates mobile browsers: viewport, touch, device pixel ratio and user agent. It does **not** test native iOS/Android apps and is not a real device. Always say this in the coverage report.

## Devices

| Device | MCP server | Engine |
|--------|-----------|--------|
| iPhone 15 | `mobile-ios` | WebKit (Safari engine) |
| Pixel 7 | `mobile-android` | Chrome |

Default: run on **both**. Run on one only if the user asks.

## Inputs

Required before starting:

- **App URL** — where to start
- **Scope** — the feature/area to test, as requirements, user story, acceptance criteria, Jira ticket, existing test cases, or a plain instruction ("test the search on mobile")
- **Environment** — dev / staging / prod
- **Test account** — only if the scope needs a logged-in user

If any required item is missing, ask for exactly the missing items in one short list and wait. Never invent a URL or credentials.

## Process

1. **Confirm scope.** Restate in 2–4 bullets what will be tested, on which devices, and what is explicitly out of scope.
2. **Design the test cases.**
   - If the user gave test cases, use them as they are.
   - Otherwise load the `manual-test-cases` skill (plugin `qa-test-design`) and design them from the requirements.
   - Add the mobile checks from `references/mobile-checklist.md` that are relevant to this scope.
   - Give every case an ID (`MT01`, `MT02`, …), a priority and a concrete expected result.
3. **Show the test plan** (table: ID, title, priority, devices) and continue. Stop and ask only if scope is ambiguous.
4. **Run the tests with the `mobile-tester` agent.** Start one agent per device, in parallel. Give each agent:
   - the device and its MCP server name
   - app URL, environment, test account
   - the full test case list
   - the run folder: `mobile-test-runs/<YYYY-MM-DD>-<area>/`
5. **Check the agent results.** Every case must have exactly one status:
   - **Pass** — actual result matches expected, with evidence
   - **Fail** — actual result differs from expected, with evidence
   - **Blocked** — could not be executed (reason required: login failed, test data missing, previous step failed, environment down)
   - **Not run** — intentionally skipped (reason required)
   A case with no status or no evidence is **Not run**, never Pass.
6. **Write the test run report** using `references/test-run-report-template.md` and save it as `mobile-test-runs/<YYYY-MM-DD>-<area>/report.md`.
7. **Draft bug reports for every Fail.** Load the `bug-report` skill (`qa-bug-investigation:bug-report`) with the Skill tool and follow it exactly — its required information, title format, severity table, Jira format and approval rules. If the skill is not available, stop and tell the user; never draft a bug from memory. Use the agent's bug draft or raw facts per failure as input. Group failures that are the same bug on both devices into one report and list both devices in Environment.
8. **Ask for approval, one bug at a time,** exactly as the `bug-report` skill requires. The bug type (`FE` / `BE` / `UI`) proposed by the agent must be confirmed by the user. Never create a bug in Jira or any tracker without explicit approval.

## Rules

- **Only observed facts.** A result is Pass only if the agent saw it. "Looks fine" without a check is not a Pass.
- **Evidence for every Fail and Blocked:** screenshot path, plus console errors and failed network requests if any.
- **Never fake coverage.** Everything in scope that was not executed goes into **Not tested** with a reason. An empty "Not tested" section is suspicious — always include the emulation limits from `references/mobile-checklist.md`.
- **No destructive actions** on shared or production data (no deleting, no real orders/payments, no changing shared account settings) unless the user explicitly allows it for this run.
- Test data, credentials and screenshots stay in the run folder; never paste passwords into the report.

## Output

In chat, show:

1. **Summary** — totals by status per device, and the overall verdict
2. **Failures** — one line each, with the bug draft title
3. **Coverage** — tested vs. not tested (short)
4. Path to the full `report.md`
5. The first bug draft, with the approval question

See `references/examples.md` for a complete worked example.

## Review checklist

- [ ] Every test case has a status on every device it was planned for
- [ ] Every Fail and Blocked has evidence and a reason
- [ ] Pass/Fail counts in the summary match the results table
- [ ] Every Fail has a bug draft (or is grouped into one)
- [ ] "Not tested" lists skipped scope items **and** emulation limits
- [ ] No bug created without the user's explicit approval
