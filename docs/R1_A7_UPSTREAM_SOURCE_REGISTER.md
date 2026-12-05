# R1-A7 — new source acquisition: zdic-derived glyph layers (chapter 01)

Date 2026-12-04. Candidates only; owner visual/rights approval remains the final gate.

## Source identity (differs from the owner's lead)
- Owner link `github.com/zhouyongh/hanzi-glyphs-svg` returns **404** (web and API, 2026-12-04). The repo matching the description (oracle/bronze/seal/clerical layers, per-layer index, CC0 + CC BY 4.0 JGW split, THIRD_PARTY_NOTICES.md) is **`changweihua/hanzi-glyphs-svg`**. Used instead; owner to confirm it is the intended source.
- Pinned revision: `0760adbb5ec94dca127dcffbdafcc94321e026dd` (2026-10-25). Bytes fetched from `raw.githubusercontent.com/.../0760adb.../glyphs/...`; sha256 of each equals the upstream `index.csv` value.
- Upstream licence map (read, not assumed blanket): bronze/seal/clerical and zdic oracle layer = CC0-1.0 per-record (`provenance/*.jsonl` `license` field); JGW oracle subset = CC BY 4.0 (**not used**); OFL font layers (**not used**).

## Basis of CC0 and its limits
Upstream relies on zdic.net's terms. I opened `https://www.zdic.net/terms/` (WebFetch summary, not raw HTML): clause **三、公有領域聲明** dedicates 漢典書法 (sf.zdic.net) works to CC0 1.0 but **excludes third-party rights**. Upstream quotes the clause as **第四条「归公宣告」** — numbering/text differ from the current page. Not independently confirmed that every glyph image is zdic-owned; the underlying artifacts (inscriptions, Shuowen) are ancient. Upstream also removed near-white zdic watermark elements for some files (see jsonl `modifications`); our originals are the upstream files as stored.

## Selected (7 new public stops; originals in `docs/artifacts/r1a7-upstream/`, derived copies in `apps/web/public/hanzi-discovery/*-zdic.svg`)
| Stop | zdic id | Upstream record | Period/artifact as listed upstream | Upstream sha256 (= original) |
|---|---|---|---|---|
| 地 #2 triện | 27_5730 | seal/3F85A | 說文‧土部 (no artifact date) | d567545ce9cc6dbcf42eead39a6a9e8196a5f62c12c55a62f35678cc2795c69d |
| 日 #2 kim văn | 32_EE93 | bronze/3129 | 小克鼎 集成2798 西周晚期 | 919891be99f3b922cfa63d4b63557004b4f07d19e2d51374d60988b19eaac313 |
| 日 #3 triện | 27_65E5 | seal/3E2F3 | 說文‧日部 | f0f925cd63e86edc9dc37a9e504db500e7af1053dd9e03fb388a150f0cb3c386 |
| 日 #4 lệ thư | 92_ED21 | clerical/3669 | 新鈞權 新莽 | 0b72e81fbf63431110996f3f788783c66b3562c6c10275e95a11ed9cc45e6507 |
| 月 #2 kim văn | 32_F035 | bronze/3250 | 克鎛 集成209 西周晚期 | 47c7a75958d3adbc13f90eb357ed47ad0e203fd028c05716ba968a9a84834390 |
| 月 #3 triện | 27_6708 | seal/3E37E | 說文‧月部 | 730f1f9c3b7d8f753b6c5088a6ef8cde44799366b9d7dba8c4610a1eeb76fb5e |
| 月 #4 lệ thư | 92_EE9F | clerical/3847 | 袁安碑 東漢 | c8c7cacaceb94be89949373a69edc3241932b52cf2f3f3dbc838486f1c595c8c |
Full hashes (original + derived) are in `public/hanzi-discovery/MANIFEST.txt` and enforced by `assets.test.ts`. Derived copies pass the strict `deriveReviewSvg` allow-list unchanged (single `<path>`, no style/DOCTYPE/entity/href).

Period labels are the upstream catalogue's; not independently verified against rubbings. Seal forms are Shuowen-tradition forms, not dated artifacts.

## Quarantine / removals (not in public runtime, no stop references them)
Superseded: Commons 日-bronze, 日-seal, 地-seal (Sears-permission ambiguity), Character_Ri4_Cler / Character_Yue4_Cler ("Qing" unconfirmed), 月-silk (no artifact). They remain only in `docs/artifacts/r1a1-staging/` (private). `月-oracle-2` no longer a stop; **removed from public/**, kept in staging. Chapter 01 now has **0 private stops**; public SVGs: 7 → 13 (−1 yue-oracle-2, +7 zdic).

## Cross-check performed
Upstream oracle/bronze records for the same Sinica ids as our existing Commons files (日 oracle 42_ED48 鐵180.2 合5216; 月 oracle-2 乙6819 合4611; 地 bronze 34_E059) were fetched once: references **agree**, but path data differs (different vectorisation) — corroborates identity of reference, not byte equality. Not shipped.

## Not done
- 天 (4/5 glyph + 兲 text) unchanged; `Character 天-oracle` Shang/Zhou caption flag unchanged.
- kaiyuan-small-seal-font / LxgwSeal: not inspected beyond repo existence (API 200); not needed — all 5 stops now filled for 地 日 月.
- No visual QC by owner; WebKit/Firefox not run (see PR comment).
