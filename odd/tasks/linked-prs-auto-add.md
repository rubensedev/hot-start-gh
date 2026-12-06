# Linked PRs + reliable auto-add (#29)

Objective: populate Project "Linked pull requests" without default-branch merge; restore auto-add in package + dogfood.
Branch: `feat/29-linked-prs-7c7b` → `develop`. Delivery: single-pr. Runner: `npm test`.

## Specs

- **S1** — "A workflow (or documented `gh` command) that links each PR to its issue from `Closes #N` in the body, without relying on a merge to default."
- **S2** — "Reconsider branch naming: offer `type/<number>-<slug>` as an option so GitHub's native auto-link works for free."
- **S3** — "new issues must auto-add to the GitHub Project in **package** and **dogfood**." (live dogfood board + dual-ship docs/workflow)
- **S4** — Dual-ship package (`src/templates` / layers) and dogfood root; Conventional Commits `(#29)`; PR to develop; do not merge.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S3 | inline | done | Dogfood Auto-add On, filter `is:issue is:open`; `--sync` added open issues; root cause was off + `label:bug` filter |
| T2 | S1 | inline | done | `tools/link-pull-requests.mjs` + workflow via `addCloseIssueReferences` |
| T3 | S2 | inline | done | Optional `type/<number>-<slug>` in CONTRIBUTING + branches |
| T4 | S1,S3,S4 | inline | done | Docs rewrite; dual-ship; 164 tests pass; PR https://github.com/rubensedev/hot-start-gh/pull/52 |

## Log

- **L1** — Human DIRECT approval: APPROVE and IMPLEMENT https://github.com/rubensedev/hot-start-gh/issues/29. Also fix/verify: new issues must auto-add to the GitHub Project in package and dogfood. User says it still does not happen. Screenshot attached of board "hot-start-gh triage" showing only #9, #1, #19.
- **L2** — Live: Auto-add was disabled; starter filter was `is:issue,pr is:open label:bug` (invalid here — taxonomy uses `type:bug`). Enabled + set `is:issue is:open`. `PROJECT_TOKEN` secret still absent (triage board step skips). Default branch is `develop`. GraphQL `addCloseIssueReferences` exists and is idempotent.
