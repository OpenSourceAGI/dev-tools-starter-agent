<!-- template-git-repo:badges:start -->
<p align="center">
    <a href="https://1computer.online/docs/packages/agent-progress-reporter"><img src="https://img.shields.io/badge/Docs-blue?logo=ReadTheDocs&logoColor=white" alt="Documentation" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/stargazers"><img src="https://img.shields.io/github/stars/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Stars" /></a>
    <a href="https://www.npmjs.com/package/agent-progress-reporter"><img src="https://img.shields.io/npm/dm/agent-progress-reporter.svg" alt="NPM Monthly Downloads" /></a>
    <a href="https://www.npmjs.com/package/agent-progress-reporter"><img src="https://img.shields.io/npm/v/agent-progress-reporter.svg" alt="npm version" /></a>
    <a href="https://www.npmjs.com/package/agent-progress-reporter"><img src="https://img.shields.io/npm/dt/agent-progress-reporter.svg" alt="NPM Total Downloads" /></a>
    <a href="https://www.npmjs.com/package/agent-progress-reporter"><img src="https://img.shields.io/npm/types/agent-progress-reporter" alt="TypeScript types" /></a>
    <a href="https://packagephobia.com/result?p=agent-progress-reporter"><img src="https://packagephobia.com/badge?p=agent-progress-reporter" alt="Install size" /></a>
    <a href="https://app.codecov.io/gh/OpenSourceAGI/dev-tools-starter-agent/flags"><img src="https://img.shields.io/codecov/c/github/OpenSourceAGI/dev-tools-starter-agent?flag=agent-progress-reporter&label=agent-progress-reporter%20coverage&logo=codecov&logoColor=white" alt="Coverage" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/issues"><img src="https://img.shields.io/github/issues/OpenSourceAGI/dev-tools-starter-agent?logo=github" alt="GitHub Issues" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls"><img src="https://img.shields.io/github/issues-pr/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs" alt="Open Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls?q=is%3Apr+is%3Aclosed"><img src="https://img.shields.io/github/issues-pr-closed/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs%20merged&color=8957e5" alt="Merged Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/discussions"><img src="https://img.shields.io/github/discussions/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Discussions" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/commits/master/"><img src="https://img.shields.io/github/last-commit/OpenSourceAGI/dev-tools-starter-agent.svg" alt="GitHub last commit" /></a>
    <br />
    <a href="https://stackblitz.com/github/OpenSourceAGI/dev-tools-starter-agent/tree/master/packages/ci/agent-progress-reporter"><img height="20px" src="https://developer.stackblitz.com/img/open_in_stackblitz.svg" alt="Open in StackBlitz" /></a>
    <img src="https://img.shields.io/badge/Bun-14151A?logo=bun&logoColor=white" alt="Bun" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /> <img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>
<!-- template-git-repo:badges:end -->


# agent-progress-reporter

Generate a weekly work report from commits and merged PRs, then publish it to
**GitHub Issues**, **Linear** (Document + Project Update), and/or **Plane**
(Project Page + Work Item). Wire it into any git repo with one GitHub Actions
workflow.

## Add the Action to any git repo

### 1. Copy the workflow

Copy
[`.github/workflows/weekly-report.yml`](./.github/workflows/weekly-report.yml)
into your repository at the same path:

```bash
mkdir -p .github/workflows
curl -fsSL \
  https://raw.githubusercontent.com/OpenSourceAGI/dev-tools-starter-agent/master/packages/ci/agent-progress-reporter/.github/workflows/weekly-report.yml \
  -o .github/workflows/weekly-report.yml
```

The workflow installs this package and runs `npx agent-progress-reporter` on a
Monday schedule (and on `workflow_dispatch`).

### 2. Choose publish targets

Create a repository variable `REPORT_TARGETS` (Settings → Secrets and variables
→ Actions → Variables) with a comma list:

| Value | Effect |
|---|---|
| `github` | Open a GitHub issue with the markdown report (default) |
| `linear` | Create a Linear Document + Project Update |
| `plane` | Create a Plane Project Page + Work Item |
| `github,linear` | Both GitHub and Linear |

You can override targets per run with the workflow `targets` input.

### 3. Secrets and variables

| Kind | Name | Used when |
|---|---|---|
| Secret | `LINEAR_API_KEY` | `linear` in targets |
| Variable | `LINEAR_PROJECT_ID` | `linear` in targets |
| Secret | `PLANE_API_KEY` | `plane` in targets |
| Variable | `PLANE_WORKSPACE_SLUG` | `plane` in targets |
| Variable | `PLANE_PROJECT_ID` | `plane` in targets |
| Variable | `PLANE_BASE_URL` | Plane self-hosted only |

`GITHUB_TOKEN` is provided by Actions automatically for the GitHub issue path.

Full setup, health rules, troubleshooting, free-tier comparison, and caveats:
**[docs/SETUP.md](./docs/SETUP.md)**.

### 4. Run it

**Actions → Weekly Work Report → Run workflow.** Artifacts `report.md`,
`report.html`, and `summary.md` are uploaded every run.

## Local / CLI usage

```bash
npm install -g agent-progress-reporter
# or one-shot:
npx agent-progress-reporter
```

Required env:

```bash
export GITHUB_TOKEN=...
export GITHUB_REPOSITORY=owner/repo
export REPORT_DAYS=7            # optional
export REPORT_AUTHOR=           # optional GitHub username filter
export REPORT_TARGETS=github    # github,linear,plane
```

Linear Authorization uses the personal API key **without** a `Bearer` prefix.
Plane uses the `X-API-Key` header.

## Health rule

Used for Linear Project Updates:

- `offTrack` — no commits in the window
- `atRisk` — bug commits outnumber stories + tasks
- `onTrack` — otherwise

## Develop in this monorepo

```bash
cd packages/ci/agent-progress-reporter
npm install
npm test
npm run build
```
