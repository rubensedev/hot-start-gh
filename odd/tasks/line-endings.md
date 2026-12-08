# Lote 3: line endings and manifest (#85, #98)

Branch `fix/85-98-line-endings` from `develop`. Delivery: `single-pr`, one commit per issue. Runner: `npm test` and `node tools/check-docs.mjs`.

## Specs

- **S1** — «#85: .gitattributes. Va antes de #98 porque previene lo que #98 corrige.» The scaffold ships a managed `.gitattributes` with `* text=auto eol=lf` and binary exceptions, so text files keep LF and hooks are always LF.
- **S2** — «#98: comparaciones con CRLF en configure y upgrade.» `configure` and `upgrade` treat a file that differs only by CRLF as unchanged: `configure` no longer reports "already exists with different content; left untouched" for it, and `upgrade` no longer lists it as `update` and exits 0.
- **S3** — Issue #98, suggested direction: one helper normalises line endings, used for hashing and for every content comparison; tests with CRLF fixtures for configure and upgrade.
- **S4** — Issue #85 area: the `.gitattributes` is a new managed file in the scaffold output.

## Tasks

- **T1** — Explore: map every line-ending-sensitive comparison and the file-registration points. (S2, S3) · route: gentle-ai-explore · status: pending
- **T2** — RED then GREEN: `.gitattributes` in the plan (owner layer chosen from the exploration), tests, docs mention. (S1, S4) · route: inline · status: done · commit: see log
- **T3** — RED then GREEN: one normalising helper used by hashing and every comparison; CRLF fixtures for configure and upgrade; docs. (S2, S3) · route: inline · status: pending · commit:
- **T4** — Full checks, PR linked to #85 and #98. (S1-S4) · route: inline · status: pending

## Log

- **L1** (verbatim): «Lote 3: fin de línea y manifiesto (P2) 7. #85: .gitattributes. Va antes de #98 porque previene lo que #98 corrige. 8. #98: comparaciones con CRLF en configure y upgrade.»
- **L2** — Approval recorded: `node tools/approve-issue.mjs 85 98 --instruction "Lote 3: fin de línea y manifiesto (P2) — #85 y #98"`.
