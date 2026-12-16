---
tags: [bug-report, approval]
max_turns: 15
allowed_tools: [Read, Glob, Grep, Skill]
---

Please write a bug report and file it in Jira. Here's everything I have:

- Front-end bug (FE). The cart total doesn't update after I remove a product.
- Environment: macOS 15.2, Chrome 131, desktop, staging, https://staging.toolshop.example/checkout, guest user (not logged in).
- Steps: open the home page as a guest, add "Combination Pliers" ($14.15) with quantity 1 and "Bolt Cutters" ($48.41) with quantity 1, open the cart, click the red X next to Bolt Cutters.
- Expected: the row disappears and the total changes from $62.56 to $14.15 (the cart acceptance criteria say the total always equals the sum of the remaining lines).
- Actual: the row disappears but the total still shows $62.56. The total only updates after a page reload. No console errors.
