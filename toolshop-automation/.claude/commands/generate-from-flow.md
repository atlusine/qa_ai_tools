---
description: Build a flow document (exact steps + assertions) from a spec, a screen-recording video and/or a DevTools Recorder JSON, compare it with the acceptance criteria, then generate the Playwright test from that flow.
argument-hint: [--spec <Jira key | URL | file>] [--video <file.mp4>] [--recording <file.json>] [--out <flow.md>]
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Skill, mcp__claude_ai_Atlassian_MCP__getJiraIssue, mcp__claude_ai_Atlassian_MCP__getConfluenceContent, mcp__plugin_playwright_playwright__browser_navigate, mcp__plugin_playwright_playwright__browser_snapshot, mcp__plugin_playwright_playwright__browser_click, mcp__plugin_playwright_playwright__browser_type, mcp__plugin_playwright_playwright__browser_select_option, mcp__plugin_playwright_playwright__browser_evaluate, mcp__plugin_playwright_playwright__browser_network_requests, mcp__plugin_playwright_playwright__browser_take_screenshot
---

Generate automation from: **$ARGUMENTS**

Load the `flow-to-test` skill and follow it end to end. It hands off to `create-test` for the implementation; follow that one completely too.

Current state:

- Branch: !`git rev-parse --abbrev-ref HEAD`
- Last test id: !`grep -rhoE 'TC[0-9]+' tests | sort -t C -k2 -n | tail -1`

Non-negotiables:

1. **No input, no guess.** If none of `--spec`, `--video`, `--recording` was given, or a path doesn't exist, ask for it before doing anything.
2. **The flow document comes first.** Write it (steps, assertions, spec comparison, excluded steps) before any test code. The test implements exactly that flow.
3. **Selected text or image in the video = an assertion.** An image is checked as loaded, not clicked, unless clicking it is how the user navigates (a product card).
4. **Never replay harm.** Wrong-password logins or changes to shared demo accounts go in *Recorded but not automated*, with the reason.
5. **Re-ground in the live app.** Recorded ids, URLs and values can be stale; every selector and string comes from the current DOM.
6. **All project rules, hooks and permissions apply.** Fix what `validate-edit` reports right away; finish with `bash scripts/claude-hooks/review-diff.sh`.
7. **Same shape as the checkout flow.** Use `tests/regression/regression_test_guest_checkout.spec.js` and `flows/FlowShopping.js` as the template. Show the user the planned split (TC ids, part, setup) **before** writing code, and ask before adding a new `flows/` class or layer.
8. **Read the IMPORTANT lessons in the `flow-to-test` skill** (sliders, the pager bug, videos with no selection, sort assertions, tooling traps) before grounding.
9. **Report where everything is**: the spec path, how to run it, and for each test the `assert_*` methods it calls (file:line). Specs contain no `expect`, so the user won't find the assertions there.

If something is blocked (unreadable video, unreachable app, missing `data-test`, behavior that looks like a product bug), finish everything else and state plainly what is blocked.
