# GitHub Project

The Project holds two single-select fields that labels alone cannot enforce, because labels are flat strings and nothing stops `priority:P0` and `priority:P3` from coexisting on the same issue.

| Field | Options | Meaning |
| --- | --- | --- |
| `Priority` | P0, P1, P2, P3 | How much it matters, in the ranking documented in [triage.md](triage.md) |
| `Impact` | user-facing, internal | Who notices the change |

## Which one wins

The fields are the source of truth, because a single-select field cannot hold two answers. The labels mirror them so that priority is visible in the issue list and readable by any tool that only understands labels.

When they disagree, the field wins and the label is corrected. Do not "fix" the field to match a stale label.

Nothing sets the field when a label is applied (`approve-issue.mjs --priority` writes labels only), so `node tools/setup-project.mjs --sync` reconciles the two: an **empty** field is filled from the issue's single `priority:*` or `impact:*` label, and a field that holds a different answer wins, so the label is replaced. An issue with two labels on one axis is left alone. `--check` lists every divergence without writing.

## Setup

```bash
gh auth refresh -s project        # once, if the token lacks the project scope
node tools/setup-project.mjs      # create the project, its fields, and link this repository
node tools/setup-project.mjs --sync    # also put the open issues on the board
node tools/setup-project.mjs --check   # report only; exit 2 when something is pending
```

The script is idempotent: it finds the project by title, links the repository, creates only the fields that are missing, and adds only the issues that are not on the board yet. It never rewrites the options of an existing field, because that silently invalidates every value already selected — divergence is reported, and the option is added by hand.

## The triage view

GitHub's default "View 1" is a plain table. The setup adds one more view, **Triage board**, grouped by `Status`, with the columns Title, Labels, Status, Linked pull requests, Sub-issues progress and Assignees. It is created once: a view with that name already there is left alone, and no view is ever edited or deleted — delete "View 1" by hand if you do not want it (its URL changes nothing for the new view). `--check` reports a missing view.

Grouping can only be set when a view is created, so it is created through the REST API and the column order is then requested through GraphQL (`updateProjectV2View`). The API cannot read the order back and cannot set column widths: confirm the order in the browser once. If the view cannot be created, the script prints the manual step and carries on.

A GitHub Project belongs to an account or an organisation, not to a repository; `--owner` defaults to the repository owner, and the repository is linked to it afterwards.

## Verifying

```bash
gh project list --owner <login>
gh project field-list <number> --owner <login>
```

## The whole triage setup, in order

The order is owned by [github-setup.md](github-setup.md): that is the checklist
to follow, including the two steps no script can run. In short, and in that
order:

```bash
gh auth refresh -s project                                  # once, if the token lacks project
node tools/setup.mjs                                        # hooks → labels → project --sync → branches
node tools/setup.mjs --check                                # report only; exit 2 when anything is pending
```

Or the same scripts one by one:

```bash
node tools/setup-hooks.mjs                                  # the git hooks
node tools/apply-labels.mjs                                 # the taxonomy: type, status, priority, impact
node tools/setup-project.mjs --sync                         # the Project, its two fields, and the open issues
node tools/setup-branches.mjs                               # the integration branch and its protection
```

Four scripts (or one orchestrator), each idempotent, each safe to re-run after
editing its table. In that order, because the Project mirrors labels that have
to exist first.

## Autolink references

An autolink reference turns a short key into a link, everywhere GitHub renders text: write the key in an issue, a commit message or a pull request and the tracker item it names is one click away. It is a pair — a key prefix and the URL template it expands to, where `<num>` stands for the number typed after the prefix. No autolink reference is configured, so `node tools/setup-autolinks.mjs` reports that and changes nothing.

```bash
node tools/setup-autolinks.mjs           # create the reference if it is missing
node tools/setup-autolinks.mjs --check   # report only; exit 2 when the reference is missing
```

The script is idempotent: it lists the references the repository already has and only creates the one these answers name, matching it by key prefix. Running it a second time reports the reference and changes nothing. It needs admin on the repository, because an autolink reference is a repository setting and no pull request can carry one.

With no pair configured the script says so and exits 0: nothing is missing when nothing was asked for.

## Getting new issues onto the board

GitHub's own **Auto-add to project** is a project *workflow*, and the public API
exposes exactly one mutation for those: `deleteProjectV2Workflow`. No script can
create or enable one, so none here pretends to.

Three things do work, in this order:

1. **Auto-add, enabled once by hand.** `node tools/setup-project.mjs` reads the
   project's workflows and, when auto-add is missing, prints the exact URL and
   the filter to use (`is:issue is:open`). One click per board, forever. Replace
   GitHub's starter filter (`label:bug`) — it does not match this taxonomy.
2. **The intake workflow, when a credential exists.**
   `.github/workflows/triage.yml` adds every new issue to the board, but the
   workflow token cannot read a Projects v2 board: that needs the `project`
   scope, which no workflow token carries. Create a personal token with that
   scope, store it as the project token secret, and the step starts working.
   Without it the step skips itself instead of failing.
3. **`--sync`, for catching up.** `node tools/setup-project.mjs --sync` adds the
   open issues that are missing — after enabling the board, or whenever an issue
   was created outside the workflow.

**Item closed → `Status: Done`** is enabled by default on a new board; if a
closed issue still shows another status, that is the toggle to check.

## Linked pull requests under an integration branch

The **Linked pull requests** column comes from GitHub's own issue ↔ pull request
link. A closing keyword (`Closes #N`, `Fixes #N`, …) creates that link only when
the pull request's base is the repository **default** branch. An open pull
request that names an issue and targets the default is already linked; one that
targets another branch is not, even after it merges.

| Convention | Keyword auto-link | Issues close on merge |
| --- | --- | --- |
| The **default branch is the integration branch** (`develop`) | Yes | Yes |
| The **default branch is production** (`main`) and work integrates on `develop` | No | No: close by hand, or let the release merge do it |

Both are legitimate. The first buys a board that explains itself; the second
buys a production branch that never receives unplanned work.
`gh repo edit --default-branch <branch>` moves the landing branch.

When the default stays production, this package compensates without a hand click:

1. **Workflow.** `.github/workflows/link-pull-requests.yml` runs on pull request
   open, edit and reopen. It reads closing keywords from the body and calls the
   GraphQL mutation `addCloseIssueReferences` — the same link the Development
   panel would create by hand.
2. **Command.** Catch up, or link one pull request, without waiting for the
   workflow:

   ```bash
   node tools/link-pull-requests.mjs --pr 12
   node tools/link-pull-requests.mjs --sync
   node tools/link-pull-requests.mjs --sync --check
   ```

3. **Optional branch name.** Prefer `type/<number>-<slug>` (for example
   `feat/29-linked-prs`) when you want GitHub's free branch auto-link as well.
   The short form `type/short-description` remains valid.

Closing an issue on merge still follows the default branch. The compensation
fills the column; it does not change which merge closes the issue.
