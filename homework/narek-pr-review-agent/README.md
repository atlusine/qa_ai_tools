# Lesson 4 homework (Narek): QA PR review agent

A read-only AI reviewer for test-automation PRs (tuned for `toolshop-automation`).
It looks for the bugs that make a test **lie**: green while the feature is broken.

## Files

| File | What |
|------|------|
| `pr-reviewer.md` | The agent: role, read-only rules, checks in priority order, report format |
| `../../.github/workflows/narek-pr-review.yml` | Runs the same instructions on a PR in GitHub Actions |

## How it reviews

1. Diff against the base branch (`git diff origin/main...HEAD`).
2. Runs the existing grep gate (`scripts/claude-hooks/review-diff.sh`): fixed rules first.
3. Reads **beyond the diff**: follows every `assert_*` / page-object call, because a clean
   one-line spec can be vacuous through an old helper.
4. Checks, most severe first: can it pass while broken → independence → right wait
   signal → grounding → shared-site safety and secrets → invariants → coverage vs. claim →
   bookkeeping.
5. **Mutant check:** for each new test, names the product break it should catch and
   whether it would turn red ("STAYS GREEN" = priority-1 finding).
6. Runs the changed specs `--retries=0 --repeat-each=3`.
7. Reports Blocking / Advisory / Pre-existing with `file:line` + fix, plus "Could not verify".

## Use it

- **Locally (Claude Code):** copy `pr-reviewer.md` to `.claude/agents/`, start a new
  session, ask "use the pr-reviewer agent on this branch".
- **On a PR:** add the label `narek-ai-review`. It re-runs on new commits while the label
  is on. It's opt-in on purpose: the shared "Claude Code Review" workflow already reviews
  every PR, and two bots on every PR would double the cost and the comments.

## Did it work? (planted-bug test, local)

I wrote 5 tests with 11 planted bugs on a local-only branch, plus 1 correct control test.

- Found all **10 real** planted bugs. Five were hidden in page-object helpers; only one
  was something the grep gate catches.
- **No false blocking finding** on the control test.
- Found **1 bug I didn't plant**: the new TC07–TC10 ids already existed in other specs.
- It **corrected my answer key**: a selector I planted as "invented" really exists. The
  agent ran the tests and saw it.
- About 2 minutes, 40k tokens.

## Limits

- In CI there's no browser MCP, so selectors are grounded by grep only.
- The public site can show a bot check to CI runners; that is reported as "blocked by
  environment", never bypassed.
- It uses the repo's `CLAUDE_CODE_OAUTH_TOKEN` secret, and it runs the PR's own specs in the
  same job. Only trusted people should add the label (fork PRs are skipped anyway).
