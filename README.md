# hot-start-gh

Every new project starts by rebuilding the same invisible infrastructure. This package ends that.

It generates a project's base from a guided questionnaire — documentation that stays true, an issue-first GitHub layer, CI that gates, git hooks, releases and agent conventions — and it keeps that base updatable instead of leaving a one-shot copy behind.

Framework-agnostic: nothing here assumes a language, a test runner or a framework. Commands come from your answers.

GitHub-first, and explicit about it: everything that touches a repository — issue forms, labels, the Project, the branching model, CI, releases — is built for GitHub. Six of the nine layers are GitHub-specific by design. `docs`, `agents` and `hooks` need nothing but `git`, and the generator itself never talks to a host.

## Install

```bash
npx hot-start-gh new my-project
```

> The name is free on npm, so the package, the repository, the manifest (`hot-start-gh.json`) and the CLI all use it.

Requires Node 20 or newer. `gh` is optional and only needed by the two GitHub setup scripts. Git is optional for scaffolding.

## Commands

### `new [dir]`

Scaffold a new project. Asks the questionnaire when run in a terminal; every answer also has a flag, and `--config <file>` takes a JSON file so a scaffold is reproducible.

```bash
hot-start-gh new my-project --yes                       # every default
hot-start-gh new my-project --config base.json          # reproducible
hot-start-gh new my-project --no-layer-project --license none
hot-start-gh new my-project --print                     # list files, write nothing
```

Every yes/no answer that is not a layer is a boolean flag: `--require-issue` sets it, `--no-require-issue` clears it, and `--require-issue=true` / `--require-issue=false` are accepted too; any other value (`--require-issue=maybe`) is rejected naming the flag. The layer toggles work the same way (`--layer-ci` / `--no-layer-ci`). The help (`--help`) is generated from the same table of questions the CLI answers, so it lists every accepted flag — each `--layer-<id>`, `--priority-levels`, `--impact-levels`, `--default-priority`, `--default-impact`, `--autolink-prefix`, `--autolink-url`, `--require-issue` and the rest — and a question added to the table appears in the help without anyone editing text. An unknown command (`hot-start-gh foo`) prints one line, `unknown command: foo; run hot-start-gh --help`, and exits 1.

Branch names must be valid git refs (the rules of `git check-ref-format --branch`: no whitespace, `~ ^ : ? * [ \`, `..` or `@{`, no leading `-` or `/`, no trailing `/`, `.` or `.lock`); an invalid `--default-branch` or `--integration-branch` fails naming the option. The default branch and the integration branch may be the same branch: the release workflow's sync job is skipped and the docs say so.

`--config <file>` reports its own failures: `--config <path>: cannot read the file (...)`, `--config <path>: invalid JSON (...)`, and `<path>: expected a JSON object`.

**`--json` contract.** With `--json`, `new`, `configure` and `upgrade` write to stdout exactly one JSON document and every human line (the summary, the `next:` steps, the detection notes) goes to stderr, so `hot-start-gh configure . --yes --json | node -e "..."` can parse the whole of stdout. Without `--json` the human text stays on stdout. `help` and `version` refuse `--json`.

The questionnaire re-asks a list answer (`priorityLevels`, `impactLevels`) that is not at least two levels, or is `y`/`n`/`yes`/`no`; after 5 attempts it stops naming the question. The default priority and impact are not asked: they are `P2` / `internal` when those are levels, otherwise the middle priority level and the last impact level; `--default-priority`, `--default-impact` and the config keys still set them and must be one of the levels.

It refuses to write into a directory that already has files unless you pass `--force`; `--print` never refuses, because it writes nothing. It never runs `git init` on its own; `--init-git` does that plus the hook setup.

A fresh scaffold writes only a minimal `package.json` (name, version, `private`, `type`) when a package manager is chosen, and defines no scripts, so a command that names a package-manager script — `npm test`, `pnpm run lint` — is refused with a message instead of becoming a red pipeline on the first push. Answer the command itself (`--test-command "node --test"`) or leave it empty; adopting a project that already has a `package.json` with `configure` accepts them, because there the script exists.

### `configure [dir]`

Adopt a project that already exists. Detects what is already there, asks only for what is missing, and **never overwrites a file it did not create**: existing files are reported as skipped, and `--force` is required to replace one. What it writes becomes managed, so `upgrade` works from then on. Line endings never count as a difference: a file that only differs by CRLF (a checkout with `core.autocrlf`) is treated as unchanged by both `configure` and `upgrade`. A run that changes nothing leaves every file, `hot-start-gh.json` included, byte-identical: the recorded `generatedAt` is kept, and only a run that really changes an answer or adopts new files rewrites the manifest (still keeping the first `generatedAt`). `new` always writes a fresh `generatedAt`.

```bash
hot-start-gh configure . --yes
```

- **Detected commands.** When the project has a `package.json` and a package manager is in use, `scripts.test`, `scripts.lint` and `scripts.build` become the test, lint and build commands (`npm test`, `npm run lint`, `npm run build`; `pnpm` and `yarn` likewise) and are printed as `detected: test -> npm test`. Precedence: flags, config file, a non-empty stored answer, detected, empty. Without those scripts, or with package manager `none`, nothing is detected. A command naming a script that does not exist is still refused.
- **`--print`** lists what a run would do, writing nothing (not even `hot-start-gh.json`): `create`, `identical` or `skip` per file, with counts. `--print --force` is the preview of what `--force` would replace (`replace` per file). A run that skips files points at it.
- **`next:`** a normal run ends with the same `next:` block as `new` (without `git init`): `node tools/setup.mjs` when the Project layer is on, the individual setup scripts otherwise.
- **Router and docs workflow.** A `docs/index.md` that the project owns skips the generated documentation corpus and `.github/workflows/docs.yml` together (the workflow runs the checker), and neither is recorded. A `docs/index.md` that this tool already manages, even edited, is not foreign.

### `upgrade [dir]`

Bring a generated project to the installed base version. Three-way comparison per managed file: your copy, the original from the version you scaffolded, the original of the version installed now.

- `update` — you never touched it and the base moved: it is rewritten.
- `keep` — you edited it and the base did not move: your edit stands, and the record of what the tool wrote stays the original, so a later upstream change still conflicts instead of overwriting you.
- `conflict` — both sides moved: reported, never overwritten, and the command exits with code `2`.
- `missing` — it was managed and disappeared: reported, not recreated behind your back.
- `rebaseline` — the project file is intact but its baseline copy is gone or damaged: `--apply` restores the copy so the file can be compared again.
- `removed` — the layer that generated it is off: reported while the file still exists, forgotten once you delete it. The tool never deletes your files.
- `unmanaged` — the base generates a file at that path and this project never owned it: reported, never touched, and never counted as pending.

Dry run is the default. Nothing is written without `--apply`, with one exception: `--accept` and `--forget` are deliberate decisions and write the manifest and baseline immediately, also under `--check`.

```bash
hot-start-gh upgrade            # dry run, exit 2 when conflicts exist
hot-start-gh upgrade --apply    # write the safe changes
hot-start-gh upgrade --check    # CI gate: exit 2 when anything is pending
hot-start-gh upgrade --accept <path>   # conflict: keep your file, take upstream as the new baseline
hot-start-gh upgrade --forget <path>   # managed file deleted on purpose: stop managing it
```

`keep` is not pending: the summary states pending and kept counts separately. `--accept <path>` means "I have seen the upstream version and keep mine": the baseline copy and the recorded hash move to the upstream content, your file is untouched, and the next run reports `keep`. `--forget <path>` removes a managed file from the manifest, deletes its baseline and records the path in an optional `ignored` list so `upgrade` never re-adds it. Both are deliberate writes (no `--apply` needed) and refuse a path that is not managed.

**Version guard and pinning.** The manifest's `baseVersion` is a floor: when the running CLI is older (`this project was generated by 0.9.0; run hot-start-gh@0.9.0 or newer`), `upgrade` and `configure` exit 1 and write nothing, so an old CLI can never lower the recorded version. Run `npx hot-start-gh@<baseVersion> upgrade`, the version read from `hot-start-gh.json`; the generated `README.md`, `AGENTS.md` and `CONTRIBUTING.md` say so too, without embedding the version. A prerelease suffix is ignored when comparing, and an unparseable version never blocks.

How the comparison works: the generated project carries `hot-start-gh.json` — the base version, the answers, and a sha256 of every managed file — plus `.hot-start-gh/baseline/`, the exact content that was generated. Commit both. The baseline copy answers "what did the tool write?"; the hash answers the same question even when that copy is missing, which is why a damaged baseline is repaired instead of leaving the file permanently unreviewable.

## What it generates

| Layer | Ships |
| --- | --- |
| `docs` | A `.gitattributes` that keeps text and hooks on LF, knowledge router, knowledge doc, first ADR, and `tools/check-docs.mjs`, a dependency-free checker that fails when a document is unregistered or a link is broken |
| `agents` | `AGENTS.md` entry point and skill registry convention (no parallel work tracker; Gentle AI ODD owns that when present) |
| `github` | Issue forms for features and bugs with pre-flight checks, and a pull request template |
| `labels` | The label taxonomy — type, status, priority, impact — plus `tools/apply-labels.mjs` |
| `project` | `tools/setup-project.mjs`, which creates a GitHub Project with `Priority` and `Impact` single-select fields, and the documented triage flow |
| `branches` | `tools/setup-branches.mjs`: the integration branch exists, both long-lived branches require a pull request and refuse force-push and deletion, and merged pull requests delete their branch (protection needs a public repository or a paid plan; on a free private repository the script reports a known limitation) |
| `ci` | Checks workflow built from your own commands, and a documentation-check workflow |
| `hooks` | `.githooks/` with conventional-commit validation, lint, pre-push tests and a post-merge cleanup, plus `tools/setup-hooks.mjs` |
| `release` | release-please configuration, manifest and workflow, with the versioning policy written down (the first release is `0.1.0`), and `tools/setup-actions.mjs`, which lets GitHub Actions open the release pull request |

Each layer is optional. Turning one off stops generating its files: `upgrade` reports them as `removed` and leaves the deletion to you, and the next run forgets the ones you deleted.

## Non-goals

- No product content: no domain models, no brand assets, no user-facing copy.
- Not a framework or a runtime dependency. After scaffolding, the CLI is not imported by your app.
- Not a configuration manager. It writes files once and can update the ones it owns.
- Not multi-host. GitLab, Gitea and Bitbucket are out of scope; a layer that claims otherwise would be untested optimism.
- Not a substitute for Gentle AI or ODD. Agent workflow orchestration and multi-session feature tracking belong there; this package does not ship a parallel tracker.

## Name, versioning and publication

The published package is `hot-start-gh`. Releases follow Semantic Versioning: `0.x` until an external project depends on the base, `1.0.0` at the first release worth pinning. The changelog is generated, never hand-written, and annotated tags carry `vX.Y.Z`.

## Development

```bash
npm test                        # unit tests
node tools/check-docs.mjs       # documentation check
```

There are no runtime dependencies, and there will not be any: the package must run with nothing but Node.

## Licence

MIT.
