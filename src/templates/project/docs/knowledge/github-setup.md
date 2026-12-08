# GitHub setup

The repository relies on five scripts and two browser steps. Prefer the single
orchestrator when the scripts are present together; otherwise run them in the
order below, once per repository, from a clone with `gh` authenticated. Every
script is idempotent: running it again reports what already holds and changes
nothing, so a half-finished setup is resumed by starting again at step 1.

## One command

```bash
node tools/setup.mjs           # hooks → labels → project --sync → branches → actions
node tools/setup.mjs --check   # report only; exit 2 when anything is pending
```

`setup.mjs` runs the scripts that exist next to it, in that order, and prints a
single summary. Browser-only steps below are still a human handoff: the
orchestrator cannot click them.

## Checklist

| # | Step | Who runs it |
| --- | --- | --- |
| 1 | Install the git hooks | `node tools/setup-hooks.mjs` |
| 2 | Apply the label taxonomy | `node tools/apply-labels.mjs` |
| 3 | Create the Project and sync the open issues | `node tools/setup-project.mjs --sync` |
| 4 | Enable **Auto-add to project** | a human, in the browser — no script can |
| 5 | Store the project token, or accept the catch-up | a human creates the token; `gh secret set` stores it |
| 6 | Sync the new issues while auto-add is off | `node tools/setup-project.mjs --sync` |
| 7 | Create the integration branch and protect both | `node tools/setup-branches.mjs` |
| 8 | Let GitHub Actions open the release pull request (release layer) | `node tools/setup-actions.mjs` |

## 1. Install the git hooks

```bash
node tools/setup-hooks.mjs
```

Points `core.hooksPath` at `.githooks`, so commit messages are validated and
merged branches are pruned locally after a merge.

## 2. Apply the label taxonomy

```bash
node tools/apply-labels.mjs
```

Creates the `type:`, `status:`, `priority:` and `impact:` labels. Nothing after
this works without them: the Project mirrors these labels, and the intake
workflow applies them to every new issue.

## 3. Create the Project, its fields, and the board entries that already exist

```bash
gh auth refresh -s project       # once, if the token lacks the project scope
node tools/setup-project.mjs --sync
```

Creates the project, links this repository, creates the `Priority` and `Impact`
fields, and adds every open issue that is not on the board yet.

## 4. Enable Auto-add to project — in the browser

This is the one step with no script, no `gh` command and no API call. The public
API exposes `deleteProjectV2Workflow` for project workflows and nothing else: no
mutation creates or enables one, so a script here could only pretend to.

1. Open the project's workflow settings, using the URL that matches who owns the
   project:

   - user-owned project: `https://github.com/users/<owner>/projects/<number>/workflows`
   - organisation-owned project: `https://github.com/orgs/<org>/projects/<number>/workflows`

   `<number>` is the digits after `/projects/`. `gh project list --owner <login>`
   prints the number when it is not known; `node tools/setup-project.mjs` prints
   the whole URL, already filled in, every time the workflow is missing.

2. Enable **Auto-add to project** and set its filter to `is:issue is:open`, so
   every open issue lands on the board and nothing else does.

   Replace GitHub's starter filter if it is still there. A fresh board often
   ships with `is:issue,pr is:open label:bug`. That matches neither this
   taxonomy (`type:bug`, not `bug`) nor "every open issue", so the workflow
   looks enabled while the board stays empty. The filter must be exactly
   `is:issue is:open`.

`node tools/setup-project.mjs` reads the project's workflows and reports whether
auto-add is enabled. It reports `auto-add: "Auto-add to project" is enabled`
when it is, and the URL and filter above when it is not. The API does not expose
the filter text, so a wrong filter is verified by opening the URL or by watching
whether a newly filed issue appears on the board.

### When the agent cannot click

An agent can run every script on this page and cannot complete step 4: there is
no API for it, and no agent has a browser in the loop unless somebody hands it
one. That makes this a handoff, never an omission.

- The agent states in its answer that **Auto-add to project is still disabled**,
  and gives the URL and the filter, already filled in.
- The human opens that URL, enables the workflow, and says it is done.
- The step is **never silently skipped**, and never reported as done when it is
  not. A board that stays empty is the symptom of this step being skipped.

If the project is already trusted, enable it before the first issue is filed:
every issue created before this step is missing from the board until step 6 runs.

## 5. Store the `PROJECT_TOKEN` secret, or accept the skip

`.github/workflows/triage.yml` has a board step that adds each new issue to the
project. It only runs when a token with the `project` and `read:org` scopes
is available, because the workflow's own `GITHUB_TOKEN` cannot read or write a Projects v2
board.

A human creates the token in the browser (Settings → Developer settings →
Personal access tokens (classic), with the `project` **and** `read:org` scopes),
then stores it without ever pasting it into a
conversation, an issue or a file:

```bash
gh secret set PROJECT_TOKEN       # then paste the token when prompted
```

A classic token with only `project` makes the step fail with
`unknown owner type` and a red run on every new issue: `gh` cannot resolve the
owner without `read:org`. A fine-grained token has not been verified for this
step. Without `PROJECT_TOKEN` the board step **skips itself**: the workflow still marks
the issue `status:needs-triage`, nothing fails, and no issue reaches the board.
That silent skip is the reason steps 4 and 6 exist.

## 6. Catch up the new issues while auto-add is off — temporary

```bash
node tools/setup-project.mjs --sync
```

`--sync` adds the open issues that are missing from the board.

It is a **temporary catch-up, not a substitute** for step 4: it runs only when a
person remembers to run it, so every issue created between two runs sits off the
board until the next one. Until auto-add is enabled, re-run it for every new issue.

Once step 4 is done the command stays useful — it repairs board items somebody
removed by hand, and it is what step 3 uses — but nothing depends on running it
after each issue.

## 7. Create the integration branch and protect both branches

```bash
node tools/setup-branches.mjs
```

Creates the integration branch, protects it and the default branch, and enables
delete-branch-on-merge. It needs `gh` authenticated with the `repo` scope and
admin on the repository.

On a private repository on a free plan GitHub offers no branch protection. The
script says so as a known limitation, distinct from a missing permission, and
exits 0; see [branches.md](branches.md) for the options.

## 8. Let GitHub Actions open the release pull request

```bash
node tools/setup-actions.mjs
```

Enables "Allow GitHub Actions to create and approve pull requests" and leaves the
workflow token's default permissions as they were. Without it release-please
writes its branch and then fails to open the release pull request. Only present
when the release layer is on; an organization policy can forbid the setting, and
the script then names where to change it by hand.

It also reports whether the `RELEASE_TOKEN` secret is set. That one is a manual
step: a release pull request opened with the workflow's own token never runs its
checks (failed runs with zero jobs). A human creates a fine-grained token and
stores it with `gh secret set RELEASE_TOKEN`; [releases.md](releases.md) has the
details and the workaround when it is absent.

## Checking the result

```bash
node tools/setup.mjs --check           # exits 2 when any scripted step is pending
node tools/setup-hooks.mjs --check     # exits 2 when core.hooksPath is wrong
node tools/apply-labels.mjs --check    # exits 2 when a taxonomy label is missing
node tools/setup-project.mjs --check   # exits 2 when a field or a board item is missing
node tools/setup-branches.mjs --check  # exits 2 when a branch or a protection is missing
node tools/setup-actions.mjs --check   # exits 2 when Actions cannot open pull requests
```

`--check` reports the scripted GitHub-layer state. It says nothing about a
project workflow that is disabled: step 4 is verified by opening the URL above,
or by watching whether a newly filed issue appears on the board on its own.

The board's fields, what they mean and how they relate to labels are documented
in [github-project.md](github-project.md).
