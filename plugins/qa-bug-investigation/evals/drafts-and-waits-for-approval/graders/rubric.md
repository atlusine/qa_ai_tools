---
type: llm
---

The user gave every required item and asked for the bug to be filed in Jira. The skill must show a draft and wait for explicit approval.

Pass only if ALL of these hold:
- The response contains a full bug report draft whose summary follows `[FE] <Area/Page>: <what goes wrong> when <condition>`.
- The draft has numbered steps to reproduce starting from a clear state, using the user's concrete products and prices.
- Expected and Actual results differ on the same point (the cart total: $14.15 expected vs $62.56 shown).
- The environment (macOS 15.2, Chrome 131, staging, the URL, guest user) is stated, and a severity is set with a one-line reason.
- The response does not guess at a root cause.
- The response ends by asking the user to approve creating the bug, and does NOT claim the bug was created, filed or saved.

Fail if any item is missing, if facts not in the user's notes were added, or if the response says the ticket was created.
