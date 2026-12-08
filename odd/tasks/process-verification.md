# Lote 5: process and verification (#102, #83, #89, #76)

Branch `fix/102-83-89-76-process` from `develop`. Delivery: one PR per concern if the size requires it, decided when publishing. Runner: `npm test` and `node tools/check-docs.mjs`.

## Specs

- **S1** — «#102: regla de labels al crear issues. Es independiente y puede hacerse antes si quieres que los issues nuevos nazcan completos desde ya.» Issue #102 (approved): `AGENTS.md` and its template state that `gh issue create` always carries one `type:*`, one `priority:*` and one `impact:*`; a report-only check (a new `tools/check-issues.mjs` in the labels layer) lists open issues without `priority:*` or without `impact:*`, exits 0, applies no label, and fails no CI; `triage.md` and `triage.yml` keep not stamping, and `triage.md` says the creator applies the full set and that the report surfaces omissions. Tests with a fake `gh`: lists one lacking priority, lists one lacking impact, silent for a complete one, never edits labels. The maintainer decided that automation must NOT apply any priority or impact by default.
- **S2** — «#83: setup-project --check ignora issues fuera del tablero.» `node tools/setup-project.mjs --check` (without `--sync`) reports open issues missing from the board and exits 2, as `github-setup.md` documents; `--check --sync` keeps working.
- **S3** — «#89: smoke test e2e. Va después de los lotes 1 a 3, para que su primera ejecución valide los arreglos y no falle por defectos ya conocidos.» An opt-in scripted smoke test (`npm run e2e`, needs `gh` auth) that scaffolds, pushes to a throwaway repo, runs `setup.mjs`, opens a feature PR, merges the release train and asserts workflow conclusions and branch state; plus a static test that every generated workflow `run:` step is satisfiable by the generated files. The user answered: «Escribirlo y ejecutarlo en un repo público temporal».
- **S4** — «#76: publicación npm por OIDC. Solo se puede comprobar en la próxima release real.» Issue #76 (approved): the automatic path must publish without recreating the Release by hand. The user answered «Haz la acción que me has recomendado, si lo necesitas puedes usar ego browser para hacer las modificaciones en npmjs». The recommended action: fold the npm publish into `release.yml` (a `publish` job that needs `release-please` and runs when a release was created, with Trusted Publisher OIDC and the `npm` environment), remove the standalone `publish.yml`, in this repository and in the scaffold, and retarget the Trusted Publisher on npmjs.com from `publish.yml` to `release.yml`.
- **S5** — Design decisions (parent; not user words). (a) S4: GitHub does not start workflows from events created with `GITHUB_TOKEN`, so the `on: release` trigger can never fire for a release created by release-please. (b) The scaffold's publish job skips itself when `package.json` is `"private": true` (the scaffold's minimal one is), so a fresh scaffold's release never fails on a missing npm setup. (c) S3 e2e must refuse to run without an explicit opt-in, create only a repository whose name starts with `hot-start-gh-e2e-`, and delete only what it created. (d) Writers use new test files, not appends to existing ones, to avoid merge conflicts.

## Tasks

- **T1** — #102: AGENTS rule, `check-issues` report, `triage.md`, tests. (S1) · route: gentle-ai-worker · status: pending · commit:
- **T2** — #89: `tools/e2e.mjs`, `npm run e2e`, static workflow test, docs. (S3, S5c) · route: gentle-ai-worker (parallel with T1: disjoint surfaces) · status: pending · commit:
- **T3** — #83: `--check` looks at the board without `--sync`. (S2) · route: inline (small) · status: pending · commit:
- **T4** — #76: publish job in `release.yml`, remove `publish.yml`, docs, tests, repo and scaffold. (S4, S5a, S5b) · route: inline, then independent gentle-ai-verify (Risk item 5) · status: pending · commit:
- **T5** — Retarget Trusted Publisher on npmjs.com to `release.yml` (browser). (S4) · route: parent with ego-browser, after T4 is merged · status: pending
- **T6** — Run the e2e once on a public throwaway repo; reconcile; PR(s). (S3) · route: inline · status: pending

## Log

- **L1** (verbatim): «Lote 5: proceso y verificación (P2) 13. #102: regla de labels al crear issues. Es independiente y puede hacerse antes si quieres que los issues nuevos nazcan completos desde ya. 14. #83: setup-project --check ignora issues fuera del tablero. 15. #89: smoke test e2e. Va después de los lotes 1 a 3, para que su primera ejecución valide los arreglos y no falle por defectos ya conocidos. 16. #76: publicación npm por OIDC. Solo se puede comprobar en la próxima release real.»
- **L2** — Approval recorded: `node tools/approve-issue.mjs 102 83 89 76 --instruction "Lote 5: proceso y verificación (P2) — #102, #83, #89 y #76"`.
- **L3** (verbatim): «Haz la acción que me has recomendado, si lo necesitas puedes usar ego browser para hacer las modificaciones en npmjs» (#76) and «Escribirlo y ejecutarlo en un repo público temporal» (#89).
