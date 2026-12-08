# Lote 6: CLI input and manifest (#87, #86, #93, #92, #100)

Branch `fix/87-100-cli-manifest` from `develop`. Delivery: chained PRs per cluster, decided from the size when publishing. Runner: `npm test` and `node tools/check-docs.mjs`.

## Specs

- **S1** — «#87: claves layer:* duplicadas. Va antes de #100 porque ambos tocan el escritor del manifiesto.» Issue #87 (approved): `hot-start-gh.json` stores each layer toggle once (`answers.layers.<id>`); the `layer:<id>` keys are dropped from new manifests and migrated away on `upgrade`; a manifest schema test.
- **S2** — «#86: validación de entradas del CLI. Es la raíz de #92.» Issue #86: (1) `--default-branch` / `--integration-branch` reject names that are not valid git refs; (2) decide and document default == integration branch; (3) `--print` never fails because of existing files; (4) `--config` errors name the option and the path (invalid JSON and missing file); (5) `--json` is rejected or warned where unsupported.
- **S3** — «#93: dejar de preguntar prioridad e impacto por defecto. Elimina la dependencia entre respuestas que causa #92.» Issue #93: do not ask `defaultPriority` / `defaultImpact` in the interactive questionnaire; derive them from the levels (keep `P2` / `internal` when they are levels, otherwise the middle priority level and the last impact level); keep `--default-priority`, `--default-impact` and the config keys, validated as today.
- **S4** — «#92: el cuestionario aborta con un error engañoso.» Issue #92: a list answer is validated when entered and the question is asked again; when a default depends on a list the error names the list as the culprit; a single level, `y` or `n` are not accepted as levels; the wording is not 'the answers are incomplete' for an invalid value.
- **S5** — «#100: contrato de --json y ayuda generada. Al final del bloque, porque la ayuda debe reflejar los flags ya cambiados.» Issue #100: stdout is a single JSON document with `--json` (human text to stderr); a run that changes nothing leaves every file, the manifest included, byte-identical (`generatedAt` kept); the help is generated from the question table and lists every accepted flag; boolean answers can be set and unset by flag (`--require-issue`, `--no-require-issue`); an unknown command prints one line and the usage hint.

## Tasks

- **T1** — Explore the CLI input, questionnaire and manifest surfaces (gentle-ai-explore). (S1-S5) · route: gentle-ai-explore · status: running
- **T2** — #87 manifest layer keys. (S1) · route: decided after T1 · status: pending · commit:
- **T3** — #86, #93, #92 questionnaire and input validation cluster. (S2-S4) · route: decided after T1 · status: pending · commit:
- **T4** — #100 output contract and generated help (last). (S5) · route: decided after T1 · status: pending · commit:
- **T5** — Reconcile, full checks, PR(s). (S1-S5) · route: inline · status: pending

## Log

- **L1** (verbatim): «Lote 6: entrada del CLI y manifiesto (P3) 17. #87: claves layer:* duplicadas. Va antes de #100 porque ambos tocan el escritor del manifiesto. 18. #86: validación de entradas del CLI. Es la raíz de #92. 19. #93: dejar de preguntar prioridad e impacto por defecto. Elimina la dependencia entre respuestas que causa #92. 20. #92: el cuestionario aborta con un error engañoso. 21. #100: contrato de --json y ayuda generada. Al final del bloque, porque la ayuda debe reflejar los flags ya cambiados.»
- **L2** — Approval recorded: `node tools/approve-issue.mjs 87 86 93 92 100 --instruction "Lote 6: entrada del CLI y manifiesto (P3) — #87, #86, #93, #92 y #100"`.
- **L3** — Order given by the user: #87, #86, #93, #92, #100 (#100 last because the help must reflect the changed flags).
