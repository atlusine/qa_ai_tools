---
tags: [manual-test-cases, coverage]
max_turns: 15
allowed_tools: [Read, Glob, Grep, Skill]
---

Write test cases for this user story.

As a new customer, I want to choose a username when I register, so that I can log in with it later.

Acceptance criteria:
- AC-1: The username must be 3 to 20 characters long.
- AC-2: Only letters (a–z, A–Z) and digits (0–9) are allowed.
- AC-3: If the username is invalid, the form shows "Username must be 3–20 letters or digits" and the account is not created.
