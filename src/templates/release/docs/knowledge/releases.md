# Releases

## Versioning

Semantic Versioning, `MAJOR.MINOR.PATCH`.

- `0.x` while the project is not installable yet: everything may change, and nothing is promised.
- `1.0.0` at the first release worth pinning to.

The release config sets `bump-minor-pre-major`, so while the version is below
`1.0.0` a breaking change bumps the minor, not the major. The manifest starts at
`0.0.0`, which release-please does not count as a release: the first release
would be `1.0.0` by default, so the config pins it with `initial-version`, and
the first release is `0.1.0`. Reaching `1.0.0` is a decision: release it with a
`Release-As: 1.0.0` footer.
- `PATCH` for fixes, `MINOR` for behaviour added backwards-compatibly, `MAJOR` for a break someone else will feel.

The version is never edited by hand. It is the output of the release process.

## How a release happens

1. Work integrates on `{{integrationBranch}}`, and every merge there carries a
   Conventional Commit message.
2. When a release is cut, `{{integrationBranch}}` merges into
   `{{defaultBranch}}`. A merge brings the whole history with it, so the commits
   reach the release branch — they do not have to be replayed there.
3. The release workflow, triggered by a push to `{{defaultBranch}}`, opens (and
   later updates) a release pull request against `{{defaultBranch}}`: the version
   bump and the new `CHANGELOG.md` section.
4. Merging that pull request writes the annotated tag `vX.Y.Z`, rewrites the
   changelog from the commits, and creates the GitHub Release.
5. When that tag is created, the same workflow opens (or reuses) a sync pull
   request of `{{defaultBranch}}` into `{{integrationBranch}}`, so the
   integration branch carries the bumped version and changelog before the next
   cut. Merge it when checks are green. If both branch names are the same, this
   step does not run. If `{{integrationBranch}}` no longer exists at that point,
   the job recreates it from `{{defaultBranch}}` instead (see below).
6. In the same workflow, the `publish` job then publishes the package to npm with
   Trusted Publisher (OIDC). No `NODE_AUTH_TOKEN` is used. Projects without a
   package manager have no such job, and a package marked `"private": true` is
   skipped with a message instead of failing.

Tags are always `vX.Y.Z`. The release config sets `include-component-in-tag` to
`false` so release-please does not invent a second form such as
`package-name-vX.Y.Z`.

release-please opens the release pull request from a temporary branch whose name
includes `--components--`. That branch is normal for the tool; it disappears when
the release pull request merges. If the pull request is closed without merging,
delete the leftover branch — it is not a long-lived integration branch.

Merging that pull request is what creates the tag: the pull request carries the
`autorelease: pending` label. A hand-built substitute without that label bumps
the version on `{{defaultBranch}}` but leaves no tag; do not recreate the release
pull request by hand.

The repository must allow GitHub Actions to create pull requests (Settings →
Actions → General → Workflow permissions). Without that, release-please can write
the release branch and still fail when opening the pull request. The same
permission covers the post-release sync pull request.

```bash
node tools/setup-actions.mjs --check   # exit 2 while the permission is missing
node tools/setup-actions.mjs           # enable it; the token's default permissions stay as they were
```

An organization policy can forbid the setting. The script then says so and names
the place to change it by hand; an organization owner has to allow it first.

The release pull request targets that branch explicitly — `target-branch` is set
in the workflow — because the action otherwise follows the repository's default
branch. When production and integration are different branches, those two are
not the same, and a release workflow that drifts to the default branch opens its
release pull request in the wrong place.

If the integration branch *is* the default branch (allowed: both answers name
the same branch), steps 2 and 5 disappear, the sync job is skipped, and the
release pull request simply targets it.

So the release notes are the changelog section for that version, and the
changelog is generated from the commits — never hand-written, never edited
afterwards.

## Checks on the release pull request

The release pull request and the sync pull request are opened by the release
workflow. A pull request opened with the workflow's own `GITHUB_TOKEN` does not
start the `pull_request` workflows: GitHub records `checks`, `documentation`
and the others as **failed runs with zero jobs and no logs**, and a required
check never reports, so the pull request cannot be merged without an admin
bypass. This is GitHub's rule, not a defect in the workflows (a re-run by a
person succeeds).

Fix it once with a token owned by a person or an app:

```bash
gh secret set RELEASE_TOKEN       # then paste the token when prompted
```

Create it in the browser as a fine-grained token limited to this repository,
with Contents and Pull requests set to read and write, and never paste it into a
conversation, an issue or a file. The release workflow uses `RELEASE_TOKEN` when
it exists and falls back to `GITHUB_TOKEN` when it does not.

Without the secret, the workaround is to re-run the failed workflows on the
release pull request (`gh run rerun <id>`, or "Re-run all jobs" in the
interface), or to close and reopen the pull request, before merging.
`node tools/setup-actions.mjs` reports whether the secret is set.

## Branches

`{{defaultBranch}}` receives merges only when a release is cut. Day-to-day work
integrates on `{{integrationBranch}}`. After a release, sync production back into
integration (step 5) so the next work does not sit on a stale version.

## Why the integration branch must stay protected

`setup-branches` turns on `delete_branch_on_merge`, and the release merge has
`{{integrationBranch}}` as its head branch. GitHub deletes that head when the
pull request merges unless the branch is protected. Protection is therefore the
guarantee; run `node tools/setup-branches.mjs --check` and treat exit 2 as a
release blocker. On a plan where GitHub does not offer branch protection (a
private repository on a free plan) the guarantee does not exist, so the sync job
recreates `{{integrationBranch}}` from `{{defaultBranch}}` when it is missing.
Nothing is lost: the merge already carried every commit onto
`{{defaultBranch}}`.

## Publishing to npm

Node packages publish from the `publish` job of `.github/workflows/release.yml`.
It needs `release-please`, runs only when a release was created, uses the GitHub
Environment `npm`, and publishes the new tag with OIDC — never a long-lived npm
token.

The job lives in the release workflow on purpose. A GitHub Release created with
the workflow's `GITHUB_TOKEN` does not start any other workflow, so a separate
workflow triggered by `release: published` would never run after release-please
cuts a release.

The scaffold writes a minimal `package.json` (`name`, `version`, `private`,
`type`) when a package manager is chosen, because `npm install` in CI and
release-please's `node` release type both need one. It is marked
`"private": true`, so `npm publish` refuses it on purpose: remove that line
when the package is ready to be published.

One-time setup on npmjs.com → package → **Trusted Publisher**:

| Field | Value |
| --- | --- |
| Provider | GitHub Actions |
| Repository | this GitHub repository |
| Workflow filename | `release.yml` |
| Environment | `npm` |

A project scaffolded before this change published from a separate `publish.yml`
and has its Trusted Publisher pointing at that file. Retarget it to `release.yml`
on npmjs.com and delete `.github/workflows/publish.yml`: `upgrade` reports the
removed file as pending but cannot change npm's side.

Create the matching Environment in the repository (Settings → Environments →
`npm`). npm may keep a new Trusted Publisher pending for a short validation
window before the first OIDC publish succeeds.

```bash
npm view {{name}} version
```

## Verifying a release

```bash
git tag --list 'v*'
gh release list
```

A release that exists as a tag but not as a GitHub Release means the workflow stopped halfway: check the run, then create the release rather than moving the tag.

After the release, confirm the sync pull request exists (or that
`{{integrationBranch}}` already contains the release commit):

```bash
gh pr list --base {{integrationBranch}} --head {{defaultBranch}} --state open
```

## What does not belong here

- A version bump without a release: that is a commit that lies about what shipped.
- A changelog edited to say something the commits do not say.
- A release that skips the checks: the tag must point at a commit where the checks were green.
- Leaving `{{integrationBranch}}` behind `{{defaultBranch}}` after a release: the
  next cut would start from a version the world no longer sees as current.
- An npm publish that still carries `NODE_AUTH_TOKEN`: Trusted Publisher is the
  path; a leftover token defeats it.
