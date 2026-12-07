# qa-ai-tools

A Claude Code plugin marketplace with QA workflow plugins.

## Structure

```
qa-ai-tools/
├── .claude-plugin/
│   └── marketplace.json              # catalog of all plugins
├── .claude/agents/pr-reviewer.md     # PR review agent (used by the workflow and locally)
├── .github/workflows/
│   ├── playwright.yml                # runs the E2E suite
│   └── pr-review.yml                 # Claude reviews every PR automatically
├── plugins/
│   ├── qa-test-design/               # Lesson 2
│   │   ├── .claude-plugin/plugin.json
│   │   └── skills/
│   │       └── manual-test-cases/
│   │           ├── SKILL.md
│   │           └── references/       # templates, techniques, examples
│   ├── qa-bug-investigation/         # Lesson 3
│   │   ├── .claude-plugin/plugin.json
│   │   └── skills/
│   │       └── bug-report/
│   │           ├── SKILL.md
│   │           └── references/       # Jira template, worked example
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

## PR review agent

Every pull request is reviewed automatically by Claude ([`.github/workflows/pr-review.yml`](.github/workflows/pr-review.yml)) when it is opened, reopened, marked ready for review, or gets new commits.

1. The workflow runs the `toolshop-automation` grep gate (`scripts/claude-hooks/review-diff.sh`) against the PR's base branch.
2. Claude acts as the [`pr-reviewer`](.claude/agents/pr-reviewer.md) agent: it reads the diff, applies the repo's rules, and posts inline comments on the changed lines plus one summary comment (**Blocking / Advisory / Pre-existing / Not verified**).

It is read-only: it never pushes or approves. Draft PRs and PRs from forks are skipped.

**One-time setup:** add a repository secret `ANTHROPIC_API_KEY` (Settings → Secrets and variables → Actions → New repository secret). Locally you can run the same review with the `pr-reviewer` agent from the repo root.

## Adding a plugin

1. Create `plugins/<name>/.claude-plugin/plugin.json`.
2. Add skills under `plugins/<name>/skills/<skill>/SKILL.md` and agents under `plugins/<name>/agents/<agent>.md`.
3. Register it in `.claude-plugin/marketplace.json`.
4. Validate: `claude plugin validate .`
