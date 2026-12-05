# R1-A6 — chapter 01 remediation (2026-12-04)

Base: A5 `67d906e`. Data/doc changes only (`apps/web/src/hanzi/discovery/chapter01.ts`); no asset bytes changed, no new downloads of SVGs.

## Done
- 天 oracle: Shang/Zhou contradiction no longer asserted in the caption/label; period left unstated (file caption says Zhou, description says Shang).
- MOE re-opened with ordinary HTTP (pages return body with HTTP 404 status; body read):
  - ID 7597 = `[A00742-002] 埊 (地)`; ID 7596 = `[A00742-001] 坔 (地)` — ID↔glyph now confirmed by page titles. 埊: 集韻/類篇 "唐武后作"; 玉篇/四聲篇海 "古地字" (conflicting attributions, no creation date asserted). 坔: 正字通 treats it as abbreviation of 埊.
  - ID -9213 / 9213 = `[A00849] 天`: variant list is dynamic, **兲 and 䒶 NOT confirmed** from HTML; 兲 stays "owner-supplied, unconfirmed".
- 日-silk reviewed (Commons API): wikitext is only `{{ACClicense|日|silk||strokes=2}}`, VulpesVulpes42 2015-10-04, SHA-1 ba5f02b9…; no artifact reference → not usable; excluded.
- 7 public SVGs re-read via Commons API: licence strings "Public domain" (6, uploader release) and CC0 (天-clerical-han, Ian Remsen); SHA-1 values unchanged. Rights rest on uploader declarations for redraws; underlying Sinica/Sears data not independently cleared — stated in release checklist. Shipped-derived SHA-256 remain in `apps/web/public/hanzi-discovery/MANIFEST.txt`.

## NOT resolved (honest)
- Runtime image stops still: 天 3 (+兲), 地 1 (+埊, 坔), 日 1, 月 2. Missing for 5/5: 地 1, 日 3, 月 2. MOE search (`search.jsp?QTP=0&WORD=日|月`) returns entries 19589 (A01771) / 20390 (A01841) but variant lists load dynamically, so no verified alternative dictionary variants for 日/月 found; none invented.
- Needed from ChatGPT/owner: verified MOE variant IDs (or an explicitly licensed historical font / Sinica-independent PD artifact images) for 日 ×3, 月 ×2, 地 ×1; confirmation of 兲/䒶 on MOE.
- Browsers: no new browser runs this session (WebKit/Firefox install failed in A5); no new screenshots.
