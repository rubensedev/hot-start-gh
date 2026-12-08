# End-to-end smoke test

`tools/e2e.mjs` exercises the GitHub layer against a **real** throwaway repository. It is opt-in: it is never part of `npm test` and never runs in CI.

## What it proves

The unit tests reach GitHub only through an injectable `gh`, so they cannot see a wrong `gh` invocation or a behaviour GitHub really has. A manual run once found a CI/release failure, a missing `--input -`, a deleted `develop` and a missing Actions permission, all green in `npm test`. The script covers that gap in this order:

1. Preflight: `gh auth status`, token scopes, node and git versions.
2. Scaffold with the CLI of this checkout into a temp directory.
3. Static check: every `run:` step of every generated workflow is satisfiable by the generated files.
4. Create `hot-start-gh-e2e-<UTC yyyymmddhhmmss>` and push `main`.
5. Run the scaffold's own `tools/setup.mjs`, then `setup.mjs --check`, `setup-branches.mjs --check` and `setup-actions.mjs --check`.
6. Assert through `gh api`: `develop` exists, both branches are protected (public only), `delete_branch_on_merge` is on.
7. Feature pull request `feat/e2e-smoke` into `develop`: `checks` must conclude `success`, then merge.
8. Release train `develop` into `main`: `checks` must conclude `success`, then merge.
9. `release` workflow on `main` succeeds, a release-please pull request (`autorelease: pending`) exists and is merged, Release `v0.1.0` exists, and the `sync-integration` job leaves `develop` in place with a sync pull request or already containing `main`. It also reports whether the checks ran on the release pull request: without a `RELEASE_TOKEN` secret they show as failed runs with zero jobs (#88), which is listed as a manual step, not a failure.
10. Cleanup: delete the repository and the temp directory.

Each step prints `PASS`, `FAIL` or `SKIPPED` with evidence; a summary table with elapsed times closes the run. The first failure stops the sequence, and the cleanup still runs.

The static half of step 3 also runs in `npm test` (`test/e2e-static.test.mjs`, no network), over several answer combinations.

## How to run

```bash
npm run e2e                                          # dry run: prints the plan, executes nothing
npm run e2e -- --confirm --visibility public         # the real run
```

| Flag | Meaning |
| --- | --- |
| `--confirm` | Required to do anything real. Without it the run is dry and exits 0. With `CI` set and no `--confirm` it refuses (exit 1). |
| `--visibility public\|private` | Default `public`. Private repositories on a free plan cannot be protected: that outcome is reported as the documented limitation. |
| `--keep` | Do not delete the repository at the end. |
| `--owner <login>` | Default: the authenticated user. |
| `--timeout <minutes>` | Bound for each wait. Default 25. |

## What it creates and deletes

It creates exactly one repository, `hot-start-gh-e2e-<timestamp>`, plus a temp directory. It deletes only a repository whose name starts with `hot-start-gh-e2e-` **and** that this run created; the guard throws otherwise. Nothing else is ever deleted.

If the token lacks the `delete_repo` scope the script prints the exact commands for the human and exits 1, after reporting everything else:

```bash
gh auth refresh -s delete_repo
gh repo delete <owner>/<name> --yes
```

## Prerequisites

- `gh` authenticated with the `repo`, `workflow` and `delete_repo` scopes. Add `project` to exercise the project board step; without it that step is `SKIPPED` with a note.
- `git` and Node 20 or later.
- Permission to create repositories under the chosen owner.

## How long it takes

Mostly waiting for GitHub Actions: expect 10 to 20 minutes. Each wait fails with the workflow name and the last observed status after `--timeout` minutes.

## Not part of the normal checks

`npm test` runs `test/e2e-script.test.mjs` (a fake backend, no GitHub) and `test/e2e-static.test.mjs`. The real run is the maintainer's decision, made before a release and after changes to the GitHub layer.
