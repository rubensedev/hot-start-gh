# Working in hot-start-gh

This file is the entry point for anyone — human or agent — changing this repository. Read it once, then follow it.

## Read first

1. [docs/index.md](docs/index.md) — the knowledge router. It maps every question to the one document that owns it.
2. The task document for the work you are doing, if there is one.
3. [docs/knowledge/github-setup.md](docs/knowledge/github-setup.md) — the ordered checklist for the GitHub setup, including the browser step no script can do. If you cannot complete that step, hand it to the human explicitly; never skip it silently.

Do not explore the repository to guess where a policy lives. If the router cannot answer your question, that is a defect in the router: add the row and the document.

## Non-negotiables

- Never read, print, copy or commit secrets: environment files, keys, tokens, credentials.
- Never rewrite published history, force-push a shared branch, or delete data without explicit permission.
- Never claim a check passed unless you ran it and saw the result.
- Keep changes reviewable. If a change cannot be reviewed in one sitting, it is two changes.
- A document that contradicts the code is a defect in the document. The code wins.

## Approval

Only `status:approved` authorises work. A maintainer can set it in the interface,
or can order an agent to start — "approved", "go ahead", "do all the issues".

When the order comes in words, apply the transition **and** record the words:

```bash
node tools/approve-issue.mjs <issue>... --instruction "<the exact sentence>"
```

Never approve on your own initiative: not after a merged pull request, not
because the issue looks small, not because your plan says so. If nobody said
anything, the issue stays `status:needs-triage` and you ask.

## Creating issues

Every `gh issue create` carries `--label` for exactly one `type:*`, one `priority:*` and one `impact:*`, chosen by whoever opens the issue. `status:needs-triage` is the only label the automation adds; nothing applies a priority or an impact for you.

`node tools/check-issues.mjs` reports open issues that skipped the rule. It only reports: it applies no label and fails no check.

## Knowledge

Durable facts live in owned documents under `docs/`, never in scattered comments or chat history. A new document is registered in the router in the same change, and `node tools/check-docs.mjs` enforces it.

## Skills

Reusable procedures live in `skills/<name>/SKILL.md`. Read [skills/README.md](skills/README.md) before adding one, and load the skill that matches the work instead of improvising the procedure.

## Multi-session work

This package does not ship a work-tracking convention. When Gentle AI is installed, Organic Driven Development (ODD) owns large multi-session implementation tracking. Do not invent a parallel tracker in this repository.

## Commands

- `npm install` — install dependencies
- `npm test` — run the tests
- `node tools/check-docs.mjs` — check the documentation
- `node tools/setup.mjs` — run the GitHub-layer setup (hooks → labels → project → branches)
- `node tools/setup.mjs --check` — report pending GitHub-layer setup; exit 2 when anything is pending

## Definition of done

- The behaviour works, and you observed it working.
- The checks that cover it run and pass.
- Documentation and the router are updated in the same change.
- Nothing unrelated was reformatted, renamed or deleted.
