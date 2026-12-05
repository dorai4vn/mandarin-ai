# R1-A11 — rights remediation, chapter 02 (人 父 母 子), 2026-12-04

Base: A10 head `9bf0473` (fast-forwarded onto the A11 branch; ancestry A10 ⊂ A11 verified).

## Result
- **Zdic exceptions in chapter 02: 12 → 0** (all 12 files removed from `public/`). Chapter-03 zdic exceptions unchanged (12), chapter 01 unchanged (0). Zdic total now **12** (was 24 after A10).
- 20/20 stops kept (4 historical + modern per character). Method: one batched Commons API request for the 17 already-staged files (no new downloads); local SHA-1 == Commons SHA-1 for all staged files.
- New remaining qualification class: **6 Sears-permission stops** (父 ×2, 母 ×2, 子 ×2) stay flagged "chặn phát hành". Net release-blocking in chapter 02: 6 (was 12).

| Char | Stops 1–4 (all candidates) | Rights |
|---|---|---|
| 人 | JGW oracle · 人-bronze (Sinica 32.F720) · 人-seal (27.4EBA) · 人-silk (52.F2C5) | CC BY + 3 Sinica |
| 父 | JGW oracle · 父-oracle (41.EEDF) · 父-bronze (Sears b03872) · 父-seal (Sears s02164) | CC BY + 1 Sinica + 2 Sears |
| 母 | JGW oracle · 母-oracle (43.ECCF) · 母-seal (Sears s09144) · 母-bigseal (Sears L18452) | CC BY + 1 Sinica + 2 Sears |
| 子 | JGW oracle · 子-oracle (44.E079) · 子-bronze (Sears b20868) · 子-seal (Sears s10971) | CC BY + 1 Sinica + 2 Sears |

母-bronze: removed (not replaced by a guess). Details/caveats: `apps/web/public/hanzi-discovery/LICENSES.md` (A11 section). Visual check: `docs/artifacts/r1a11-qc/chapter02-public-contact-sheet.png` (system Chromium render of the shipped files only).

## Not done / honest gaps
- Sears permission scope and Sinica licence page not independently opened (no new requests beyond the one Commons API call). Two "oracle" stops per character come from different sources (JGW normalised vs Sinica redraw); visual distinctness to be judged by the owner.
- Chapter 02 Vietnamese stories: still DRAFT (no scholarly source opened this run).
- Browser E2E: see PR/comment for actual run status.
