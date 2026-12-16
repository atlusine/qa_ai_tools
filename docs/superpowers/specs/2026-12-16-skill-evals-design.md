# Skill evals for the marketplace plugins: design

## Intent

Add an eval suite that checks the two marketplace plugins' skills behave as their `SKILL.md` promises, as a runnable course example of testing Claude skills.

## Goals

- Use the built-in `claude plugin eval` runner. No custom harness.
- Two cases per plugin:
  - `qa-bug-investigation` / `bug-report`
    - `asks-for-missing-info`: rough notes with no environment and no bug type. The skill loads, asks for the missing items, and writes no report and no invented placeholders.
    - `drafts-and-waits-for-approval`: complete notes. The skill loads, the draft has a `[FE]`/`[BE]`/`[UI]` title, steps, expected vs. actual, environment and severity, and it ends by asking for approval without claiming the bug was created.
  - `qa-test-design` / `manual-test-cases`
    - `covers-negative-and-boundaries`: a short story with an input limit. The skill loads, and the cases include negative cases and boundaries at min−1, min, max and max+1.
    - `traceability-matrix`: the output has an ID per case and a traceability matrix whose last column is **Test Designed**, not "Covered", "Passed" or "Tested".
- Each case pairs free deterministic graders (skill fired, regex) with one `llm` rubric.
- A README section with the run command and a note that each run costs money.

## Non-goals

- Evals for the toolshop-automation project skills.
- CI wiring.

## Approaches considered

1. **Built-in `claude plugin eval` on the two marketplace plugins (chosen).** Native support and a baseline comparison, and the outputs are documents that are easy to grade.
2. **Toolshop-automation skills.** These would need packaging as a plugin, and their outputs depend on the live site.

## Layout

`plugins/<plugin>/evals/<case>/prompt.md` + `graders/*.md`. Results go to `evals/results/`, which is gitignored.

## Verification

Run each suite once with `--runs 1` and report the scores.
