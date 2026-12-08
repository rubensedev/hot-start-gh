# Branching model

Two long-lived branches and short-lived work branches. Nothing else is permanent.

## The two long-lived branches

| Branch | Role |
| --- | --- |
| `{{defaultBranch}}` | What the world consumes. It receives merges only when a release is cut. |
| `{{integrationBranch}}` | Where work integrates. Every work branch is cut from here. |

The two names may be the same branch: when the integration branch *is* the
default branch there is one long-lived branch, nothing needs syncing, and the
release workflow's sync job is skipped.

Neither accepts a direct push once protection is applied: a pull request is the
only way in, and deleting or force-pushing either one is refused.

After a release, the version bump lands on `{{defaultBranch}}` first. Sync it
back into `{{integrationBranch}}` before more work piles onto a stale version —
the release workflow opens that pull request; details live in
[releases.md](releases.md).

## Work branches

Cut from `{{integrationBranch}}`. Types match the commit convention: `feat`,
`fix`, `docs`, `refactor`, `chore`.

Two shapes are valid:

| Shape | Example | When to use it |
| --- | --- | --- |
| `type/short-description` | `feat/guided-scaffold` | Default. Short and enough when the pull request body carries `Closes #N`. |
| `type/<number>-<slug>` | `feat/29-linked-prs` | Optional. Puts the issue number in the branch so GitHub's free branch auto-link fires without waiting on the body. |

## Cleanup, and where it happens

Remote branches delete themselves: the repository setting
`delete_branch_on_merge` removes the head branch as soon as its pull request
merges. That is GitHub's job, and no script here is needed for it.

The release merge has `{{integrationBranch}}` as its head, so it would be deleted
too unless it is protected. [releases.md](releases.md) explains the guard and
what the release workflow does when that guard is missing.

Closing keywords link a pull request to its issue only when the base is the
repository **default** branch. When production stays the default and work
integrates elsewhere, `.github/workflows/link-pull-requests.yml` and
`node tools/link-pull-requests.mjs` create the same Development-panel link from
`Closes #N` in the body. Issues still close on a default-branch merge (or by
hand). [github-project.md](github-project.md) has the table and the commands.

Local branches cannot be deleted from GitHub — it cannot reach your disk. The
`post-merge` hook does that: after every merge or pull it fetches with `--prune`
and deletes two kinds of local branch:

- Branches already contained in `{{integrationBranch}}` (merge commit or rebase
  merge), with `git branch -d`, which refuses a branch with unique commits.
- Branches whose remote branch is gone, which is what a squash merge leaves
  behind: the squash commit is not the branch's history, so `-d` would never
  match. These are deleted with `git branch -D`, and the hook prints the last
  commit so `git branch <name> <sha>` restores one removed by mistake.

## Applying the model to a repository

```bash
node tools/setup-branches.mjs          # create the integration branch, protect both, enable prune-on-merge
node tools/setup-branches.mjs --check  # report only; exit 2 when something is pending
```

It needs `gh` authenticated with the `repo` scope and admin on the repository.

Branch protection also needs a public repository or a paid plan: GitHub does not
offer it for private repositories on a free plan. The script then reports a
**known limitation**, not an error, and exits 0 (also under `--check`), because
nothing it could do would fix it. The options are to make the repository public,
upgrade the plan, or accept the risk that a merge deletes the integration branch;
the release workflow recreates it ([releases.md](releases.md)).
Running it twice is safe: it reports what already holds and changes nothing.

What the protection says, and why:

- **A pull request is required.** Even when nobody else reviews it, the diff and
  the checks are visible before the branch moves.
- **Zero approving reviews are required.** A solo maintainer is not locked out;
  a team can raise the number in the repository settings.
- **Force-push and deletion are refused.** Published history stays published.
- **Admins can bypass it.** The protection is applied with `enforce_admins:
  false`, so a repository administrator can still push straight to a protected
  branch or merge without the pull request. That is deliberate: a solo maintainer
  is never locked out of their own repository, and the guardrail is for everyone
  else and for accidents, not a control against the administrator. A team that
  wants the rule to bind admins too turns on "Do not allow bypassing the above
  settings" in the branch protection rule, which `--check` does not report.

## When the two cleanups meet

`gh pr merge --delete-branch` also deletes the local copy after merging. If the
hook got there first, gh reports `branch '...' not found` and exits non-zero
while the merge has already landed. Nothing is wrong: the hook was faster. Use
`gh pr merge` without the flag and let the hook own the local side, or keep the
flag and read that message as success.
