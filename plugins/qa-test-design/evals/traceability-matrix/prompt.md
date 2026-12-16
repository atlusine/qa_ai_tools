---
tags: [manual-test-cases, traceability]
max_turns: 15
allowed_tools: [Read, Glob, Grep, Skill]
---

What should I test here?

Feature: a "Remember me" checkbox on the login page.
- AC-1: When "Remember me" is checked and login succeeds, the user stays logged in after closing and reopening the browser, for 30 days.
- AC-2: When "Remember me" is not checked, the user is logged out when the browser is closed.
- AC-3: Logging out manually ends the remembered session immediately.
