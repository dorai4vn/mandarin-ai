# M3.5 final — 52-image targeted regeneration (preflight, NOT executed)

Status: **no paid call made.** Owner direction + budget approved; the protected-environment reviewer gate is still required.

## What was inspected
- `scripts/mnemonic-art` (`run()` skip-existing/serial/retries 0/stop on first error/ledger guards), `docs/workflow-drafts/mnemonic-art-production.yml`, manifest of run 46158400581.
- The existing production launcher selects `--all` active characters from `beginner200.json`; all 52 are already `stored` there (the rejected originals), so it would skip them. `--revise` is refused in production and would archive/replace the originals' entries. Neither is safe → new targeted mode.

## Code change (this PR, tested offline)
- `apps/web/src/hanzi/remediationArt.json`: 52 entries (32 lexical, 10 grammar-particle, 7 counting, 3 contrast), each with **new** file `<stem>-r2.webp`, English scene brief (no text, no Hanzi), `overlay` type and `semanticCue` for QC. 说 excluded (retained). First 4 (`吧 五 租 机`) = canary.
- `loadRemediationDataset` + CLI `--remediation FILE` (requires `--production`; refuses `--force/--revise`; rejects file collisions with the base set). The base+r2 merge keeps the carried-ledger guard happy (no orphan entries) so the original 193 accepted + 52 rejected entries/files and the run-history prefix are never modified; spend carries over in the same `manifest.json`.
- Dialogue, numerals, labels stay **deterministic UI overlays** (`overlay`: dialogue-bubble / numeral-badge / contrast-pair / example-caption); images are prompted with no text.
- Tests: `scripts/mnemonic-art/remediation.test.mjs` (set = exactly the 52, new files only, existing entries byte-identical, second batch continues, no double spend, workflow structure).

## Budget
4.9335 spent + 52 × 0.0195 = 5.9475 ≤ 6 (remaining ≈ 0.0525, **no retry headroom**). The workflow's projected check uses the owner pricing vars' per-call bound; it must be ≤ 0.02052 per image or it fails closed before any secret step.

## Workflow change required (separate PR, owner copies one file)
Copy `docs/workflow-drafts/mnemonic-art-remediation.yml` → `.github/workflows/mnemonic-art-remediation.yml` on main (the Claude app cannot write workflows). Same protected environment `mnemonic-art-pilot`, same concurrency group and artifact name; ledger-chain regex now also accepts `remediation`; no recover input.

## Dispatch (all from `main`, actor `dorai4vn`, reviewer approval required)
1. Batch 1 (canary): `reviewed_sha` = full SHA of the owner-reviewed PR #38 tip containing `remediationArt.json`; `previous_run_id` = latest run (expected 46158400581 — verify); `batch_size` = `4`; `confirm_budget_usd` = `6`. Cost ≈ $0.078.
2. QC the 4 images (semantic: see `semanticCue`; style vs. the 193; no text/Hanzi). If any fails → stop and report.
3. Batch 2+: `previous_run_id` = the run just finished, `batch_size` 12 / 24 / 52 (cap total 52; skip-existing prevents repeats). Failed items stay blocked (no auto-retry, no `--force`).
4. Download artifact `mnemonic-art-pilot`, copy only QC-accepted `*-r2.webp` into the app, update the resolver/approval JSON with provenance, rerun CI.

## Not done yet (waiting for generation)
Integration of images, `learningApproval.json` changes and Preview acceptance depend on QC-accepted outputs; until then the current deterministic visuals remain.

## Pre-spend semantic review (revision after independent review of 5698e3f) — still NO paid call
- `remediationArt.json` briefs/cues/overlays corrected against the approved examples in `beginner200.json`. Changed: 非 (now "not ordinary" cue; 非洲 = sound-name), 知 (knowing, not shrug), 百/千 (single fictional banknote + deterministic `100`/`1000` overlay, no coins), 零 (scoreboard + `0` overlay), 今/昨 (paired calendar-date overlay), 租 (rent label/contrast 租 vs 买), 期 (seven-cell calendar week row), plus 机 个 第 很 块 两 十 有 再 号 样 事. New fields `overlaySpec`, `avoid`, `reviewedExamples`. Numerals/labels/dates are never drawn by the model (`Absolutely no text` is in every prompt).
- Tests: `scripts/mnemonic-art/remediation-semantics.test.mjs` (in `pnpm test:mnemonic-art`).

## Ledger continuity across ALL THREE launchers (workflow-only PR, owner copies 3 files)
Findings: active pilot listed only `--workflow mnemonic-art-pilot.yml`; active production regex was `(pilot|production)`. After a remediation run both would see a stale head and could restart from an old manifest. A failed preflight run (no artifact) would become the "latest" run and block the chain.
Patch (drafts in `docs/workflow-drafts/`, identical logic, owner-gate/actor/environment/concurrency untouched):
1. `mnemonic-art-pilot.yml`: list all workflows, regex `(pilot|production|remediation)`, sort by `createdAt` (recover input unchanged).
2. `mnemonic-art-production.yml` and `mnemonic-art-remediation.yml`: regex adds `remediation`; a candidate run is skipped ONLY if it has zero artifacts AND every job has no steps or a skipped `Generate` step; any other run (success, Generate ran/failed/cancelled, API error) is the ledger head. Fail closed.
Workflow-only PR plan: branch from main, copy those three files to `.github/workflows/`, no other changes; CI = `pnpm test:mnemonic-art` + node24 pin tests; then dispatch only after owner QC of the corrected prompt matrix and explicit go.
