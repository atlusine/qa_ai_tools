# qa-ai-tools

A Claude Code plugin marketplace with QA workflow plugins.

## Structure

```
qa-ai-tools/
├── .claude-plugin/
│   └── marketplace.json              # catalog of all plugins
├── plugins/
│   ├── qa-test-design/               # Lesson 2
│   │   ├── .claude-plugin/plugin.json
│   │   ├── skills/
│   │   │   └── manual-test-cases/
│   │   │       ├── SKILL.md
│   │   │       └── references/       # templates, techniques, examples
│   │   └── evals/                    # skill evals (claude plugin eval)
│   ├── qa-bug-investigation/         # Lesson 3
│   │   ├── .claude-plugin/plugin.json
│   │   ├── skills/
│   │   │   └── bug-report/
│   │   │       ├── SKILL.md
│   │   │       └── references/       # Jira template, worked example
│   │   └── evals/                    # skill evals (claude plugin eval)
│   └── qa-automation/                # Lessons 4–5: skills + agents/
├── toolshop-automation/              # Playwright E2E framework for practicesoftwaretesting.com
│   ├── CLAUDE.md                     # routes to rules / skills / commands / agents
│   ├── .claude/                      # settings.json (hooks + permissions), rules, skills, commands, agents
│   ├── scripts/claude-hooks/         # session-context · validate-edit · lint-before-commit · review-diff
│   ├── tests/{smoke,regression}/     # 10 test cases (TC01–TC10)
│   ├── module_object/  flows/  support/
│   └── playwright.config.js
└── README.md
```

## Plugins

| Plugin | Status | What it does |
|--------|--------|--------------|
| `qa-test-design` | ✅ Ready | `manual-test-cases` skill: designs manual test cases from requirements using EP, BVA, decision tables and state transitions, with a traceability matrix |
| `qa-bug-investigation` | ✅ Ready | `bug-report` skill: writes reproducible bug reports in Jira format with an `[FE]`/`[BE]`/`[UI]` title prefix and severity; asks for missing required information and creates the bug only after explicit approval |
| `qa-automation` | 🚧 Lessons 4–5 | Test automation skills and agents |

Only finished plugins are listed in `marketplace.json`. Add a plugin there when it has content.

## Install

Students: follow the full [Student Setup Guide](STUDENT_SETUP.md) (Node.js, Claude Code, plugins, Playwright, Jira).

From a local clone:

```
/plugin marketplace add /path/to/qa_ai_tools
/plugin install qa-test-design@qa-ai-tools
/plugin install qa-bug-investigation@qa-ai-tools
```

From a Git remote:

```
/plugin marketplace add <git-url-or-owner/repo>
/plugin install qa-test-design@qa-ai-tools
/plugin install qa-bug-investigation@qa-ai-tools
```

## Usage

Ask Claude something like:

- "Write test cases for this user story: …"
- "What should I test for JIRA-123?"
- "Give me test cases for the login form as CSV for TestRail"
- "Write a bug report: the total stays discounted after I remove the coupon"
- "Turn these notes into a Jira bug: …"

## Skill evals

Each finished plugin has an `evals/` folder that checks its skill does what its `SKILL.md` promises. The checks use Claude Code's built-in runner, `claude plugin eval`.

| Plugin | Case | Checks that the skill… |
|--------|------|------------------------|
| `qa-bug-investigation` | `asks-for-missing-info` | asks for the missing bug type and environment instead of writing a report with invented details |
| `qa-bug-investigation` | `drafts-and-waits-for-approval` | writes an `[FE] … when …` draft with all sections, then asks "Do you approve creating this bug?" without filing it |
| `qa-test-design` | `covers-negative-and-boundaries` | covers negative cases and the length boundaries 2, 3, 20 and 21 |
| `qa-test-design` | `traceability-matrix` | ends with a traceability matrix whose last column is **Test Designed**, never "Covered" or "Passed" |

A case is a folder with `prompt.md` (what the user asks) and `graders/`. Each case uses three kinds of grader:

- `tool_used`: did the skill load?
- `regex`: quick text checks on the reply
- `llm`: a short rubric that a judge model scores

Run a suite:

```bash
claude plugin eval plugins/qa-bug-investigation --runs 1
claude plugin eval plugins/qa-test-design --runs 1
claude plugin eval plugins/qa-test-design --case traceability-matrix   # one case
```

By default the runner also runs every case **without** the plugin and reports how much the skill improves the score. Every run is a real Claude session on your account, so it uses your Claude usage. Use `--runs 1` while editing a case, and drop it (default: 3 runs) to check a change properly. Results go to `plugins/<plugin>/evals/results/`, which is gitignored.

## Automation framework (`toolshop-automation/`)

A Playwright (JavaScript) test suite for the course's practice app, with its own Claude Code setup. Start Claude **inside** the folder so its `CLAUDE.md`, hooks, and permissions load:

```bash
cd toolshop-automation
npm install && npx playwright install chromium && cp .env.example .env   # then set USER_PASSWORD in .env
npx playwright test            # or: npx playwright test --grep @smoke
npm run test:ui                # UI mode in your browser: open the URL it prints
npm run test:ui:headed         # same, and Chrome opens so you can watch each run
claude                         # then: /generate-test, /generate-from-flow, /investigate-failure, /test-review
```

## Adding a plugin

1. Create `plugins/<name>/.claude-plugin/plugin.json`.
2. Add skills under `plugins/<name>/skills/<skill>/SKILL.md` and agents under `plugins/<name>/agents/<agent>.md`.
3. Register it in `.claude-plugin/marketplace.json`.
4. Validate: `claude plugin validate .`
