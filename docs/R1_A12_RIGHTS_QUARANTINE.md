# R1-A12 — rights quarantine + chapter 03 (2026-12-04)
Base `083d351` (A11, ⊃ A10 `9bf0473`). One batched Commons API call for 16 staged ch03 files, one for 2 oracle files, one for ch01 PD files; no downloads.

## Runtime (public, app-served) vs review (private harness) coverage
| Chapter | Public runtime glyph stops (of 16 historical) | Private review only |
|---|---|---|
| 01 天地日月 | 13 (+3 dictionary-variant text stops) | 0 (5 of the 13 are qualified uploader-PD-tag files, see LICENSES.md) |
| 02 人父母子 | 10 (4 JGW CC BY + 6 page-stated Sinica) | 6 Sears |
| 03 山水火木 | 6 (4 JGW CC BY + 水/火 Commons Sinica oracle) | 10 zdic |
All 60 stops (5 per character) remain present in the review harness; the app alone shows an honest "pending" tile for the 16 private stops (no placeholder PASS).

## Result
- Public Zdic: 12 → 0 (10 remain private-only; 2 dropped & replaced). Public Sears: 6 → 0.
- Not resolved: no primary licence proof found for zdic or Sears; 山 and 木 have no cleanly licensed second stop yet (only JGW CC BY). Not asked of the owner; needs another source (e.g. Sinica or museum scans with explicit licence).
- 母 identity: Commons labels the Sears 母 seal/bigseal "variant of 毋"; identity still unconfirmed; they stay private and are not used to assert a variant.
- Harness maps `*-zdic.svg` to `docs/artifacts/r1a9-upstream/*.svg` (original bytes, strict derive at serve time).
