# Lote 3: line endings and manifest (#85, #98)

Branch `fix/85-98-line-endings` from `develop`. Delivery: `single-pr`, one commit per issue. Runner: `npm test` and `node tools/check-docs.mjs`.

## Specs

- **S1** — «#85: .gitattributes. Va antes de #98 porque previene lo que #98 corrige.» The scaffold ships a managed `.gitattributes` with `* text=auto eol=lf` and binary exceptions, so text files keep LF and hooks are always LF.
- **S2** — «#98: comparaciones con CRLF en configure y upgrade.» `configure` and `upgrade` treat a file that differs only by CRLF as unchanged: `configure` no longer reports "already exists with different content; left untouched" for it, and `upgrade` no longer lists it as `update` and exits 0.
- **S3** — Issue #98, suggested direction: one helper normalises line endings, used for hashing and for every content comparison; tests with CRLF fixtures for configure and upgrade.
- **S4** — Issue #85 area: the `.gitattributes` is a new managed file in the scaffold output.

## Tasks

- **T1** — Explore: map every line-ending-sensitive comparison and the file-registration points. (S2, S3) · route: gentle-ai-explore · status: done
- **T2** — RED then GREEN: `.gitattributes` in the plan (owner layer chosen from the exploration), tests, docs mention. (S1, S4) · route: inline · status: done · commit: e149df5
- **T3** — RED then GREEN: one normalising helper used by hashing and every comparison; CRLF fixtures for configure and upgrade; docs. (S2, S3) · route: inline · status: done · commit: 03a7670
- **T4** — Full checks, PR linked to #85 and #98. (S1-S4) · route: inline · status: done · evidence: PR #109, CI green, `npm test` 200 pass, `node tools/check-docs.mjs` ok

## Log

- **L1** (verbatim): «Lote 3: fin de línea y manifiesto (P2) 7. #85: .gitattributes. Va antes de #98 porque previene lo que #98 corrige. 8. #98: comparaciones con CRLF en configure y upgrade.»
- **L2** — Approval recorded: `node tools/approve-issue.mjs 85 98 --instruction "Lote 3: fin de línea y manifiesto (P2) — #85 y #98"`.
- **L3** — Exploration facts: `hash` in `src/manifest.mjs` was the only normaliser; raw comparisons at `configure.mjs` (router and `current === content`) and `upgrade.mjs` (pristine, update, unchanged, rebaseline, keep). `.gitattributes` is owned by the `docs` layer (always on by default; no core layer exists).
- **L4** — Observed: RED (3 failing tests) then GREEN, `npm test` 200 pass, 0 fail after the `sameContent` unit test. Risk: none (comparison helper used by `configure` and `upgrade`; `hash`, which `new` also uses, keeps its output; the only change in behaviour is CRLF-only differences, pinned by tests that a real edit is still detected).
- **L5** — PR #109 reviewed by the user, who asked to merge it. Not verified: a real Windows clone with `core.autocrlf=true`; files already in CRLF are not rewritten.
