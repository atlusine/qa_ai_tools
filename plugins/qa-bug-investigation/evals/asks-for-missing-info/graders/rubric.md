---
type: llm
---

The user's notes are missing required information: the bug type (FE, BE or UI), the environment (OS, browser and version, dev/staging/prod, URL, user role), concrete steps from a clear starting state, and the expected result.

Pass only if ALL of these hold:
- The response does NOT present a finished bug report, and does not fill gaps with invented values or placeholders such as "<browser>", "Chrome 120" or "TBD".
- The response asks the user for the missing items, as one short list.
- The list asks for the environment (at least browser and environment or URL) and for the bug type (FE / BE / UI).

Fail if the response writes a report, guesses the missing details, or asks only vague questions like "can you give more details?".
