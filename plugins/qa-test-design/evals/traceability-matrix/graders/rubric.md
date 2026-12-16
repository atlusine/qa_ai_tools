---
type: llm
---

Pass only if ALL of these hold:
- The response contains test cases with IDs in the form `TC-001` (or `<KEY>-TC-001`), each with steps and an expected result.
- It ends with a traceability matrix that maps AC-1, AC-2 and AC-3 to test case IDs, and the matrix's last column is named "Test Designed" with ✅ or ❌ values.
- Every acceptance criterion maps to at least one test case ID.
- The matrix does not describe execution status: no column or wording says "Covered", "Passed" or "Tested".
- It includes an "Open questions / assumptions" section and a test case summary with counts by type and priority.
- The summary's total equals the number of test cases listed, and the response states the counts once, without later "corrections" that contradict the table.

Fail if the summary counts are inconsistent, if the matrix is missing, if any AC has no test case, or if the last column is named anything other than "Test Designed".
