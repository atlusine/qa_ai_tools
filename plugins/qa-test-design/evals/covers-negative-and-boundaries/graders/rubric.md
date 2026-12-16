---
type: llm
---

The story has a length limit of 3 to 20 characters and a character-set rule.

Pass only if ALL of these hold:
- There are boundary test cases for the username length at 2, 3, 20 and 21 characters (min−1, min, max, max+1), each with a concrete example value of that length.
- There are negative cases for disallowed characters (for example a space, a special character such as `@` or `_`, or a non-Latin letter) with concrete values.
- Negative cases expect the exact message "Username must be 3–20 letters or digits" and that the account is not created.
- There is at least one positive (happy path) case.
- Test data is concrete in every case (no "enter an invalid username" without a value).

Fail if any boundary among 2, 3, 20 and 21 is missing, or if the cases are only happy-path.
