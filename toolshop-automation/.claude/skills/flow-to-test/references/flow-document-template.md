# Flow document template

Fill in every section in this order. A section with nothing in it stays, with "None", so the reader knows it was checked. Worked example: `example-checkout-flow.md`.

```markdown
# Test case: <actor> <does what> and <observable outcome>

| Field | Value |
| --- | --- |
| Source | <spec: Jira key / file>; <recording.json (N steps)>; <video (m:ss)> |
| App | <base URL actually tested> |
| Automated as | **TC<nn>–TC<mm>** (one test per logical part), `tests/<suite>/<file>.spec.js` (`@<tag>`) |
| Actor | Guest / Customer / Admin |
| Priority | High / Medium / Low |

**Rule used to build the assertions:** <how selections, images and noise clicks were interpreted>

## Preconditions

1. ...

## Steps and expected results

| # | Step | Expected result (assertions) | Video | Recorder steps |
| --- | --- | --- | --- | --- |
| 1 | <user action, in plain words> | <every assertion, exact values in **bold**, quoted strings in "…"> | <m:ss–m:ss> | <raw step numbers or kinds> |

## Comparison with the spec

<"No spec given." OR the matrix below>

| AC / spec case | Flow step(s) | Status | Note |
| --- | --- | --- | --- |
| AC1 <short text> | 3, 4 | Covered / Spec only / Flow only / Conflict | <a conflict = possible product bug: expected vs. seen> |

**Verdict:** <what the flow covers, what it misses, and the recommendation (add cases X, Y as separate tests?)>

## Recorded but NOT automated

| # | Recorded action | Observed result | Video |
| --- | --- | --- | --- |

**Why:** <the rule it would break, and the safe alternative / existing TC that covers it>

## Notes for whoever runs or maintains this

- <stale ids, shared-data drift, elements without data-test, DOM vs. visual text differences, findings>

## Test cases (flow split into logical parts)

| TC | Title | Doc steps | Setup |
| --- | --- | --- | --- |
| TC<nn> | <action> and verify <one goal> | 1–3 | `open_*` or `flows/` method |

Every doc step appears in exactly one row.

## Automation mapping

| TC | Steps | Module-object call |
| --- | --- | --- |
| TC<nn> | 1 | `catalogPage.open_catalog()` |
```
