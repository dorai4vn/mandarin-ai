# R1-A10 — rights remediation batch 1 (chapter 01), 2026-12-04

Base: A9 head `6df4a3c`. Candidates only; owner approval remains the final gate.

## Result
- Chapter 01's **7 zdic rights exceptions removed** from public runtime and replaced by 7 Commons files tagged "Public domain" (API `extmetadata`), each with local SHA-1 == Commons SHA-1 and recorded SHA-256 (public/hanzi-discovery/MANIFEST.txt, LICENSES.md).
- Still 5 stops per character (20 total). No genealogy implied.

| Stop | New file | Evidence |
|---|---|---|
| 地 #2 | 地-silk.svg (Wargaz 2018-04-16) | Sinica 53.F0C7, 帛乙2.6, Chu silk; no date claimed |
| 日 #2/#3/#4 | 漢隸字源隸書 日 葉3857b 1/3/4 (PacmanD 2026-10-18) | Siku Quanshu copy of 婁機《漢隸字源》; 孟郁脩堯廟碑 / 何君閣道碑 / 綏民校尉熊君碑 |
| 月 #2 | 月-oracle-2.svg (Wargaz 2018-08-30) | Sinica 42.EEB0 乙6819 合4611 賓組 |
| 月 #3/#4 | 漢隸字源隸書 月 葉3872b 2/5 | 韓勑造孔廟禮器碑 / 沛相楊統碑 |

## Why not JGW (CC BY 4.0)?
Opened upstream README/THIRD_PARTY_NOTICES @0760adb: CC BY covers only the JGW oracle skeleton/outline — **one form per character** (日 #495, 月 #515), already the oracle stop type. It cannot supply distinct bronze/seal/clerical stops. The CC0 claim for the other layers rests on zdic.net terms; a direct fetch of `https://www.zdic.net/terms/` **timed out** (no primary evidence) → not accepted as proof.

## Remaining exceptions (honest)
- **Chapter 02 (12) + chapter 03 (12) zdic-derived stops = 24 release-blocking exceptions** (unchanged; 31 − 7). Not touched this run.
- Chapter 01: PD tags on Commons rely on uploader/vectoriser release; lishu stops are the book's transcription, not stele rubbings; 日 lishu forms look similar (same script family) — visual distinctness for owner review. 日 and 月 now have no bronze/seal stop with clear licence.
- 地 #1 (di-bronze) artifact still needs independent confirmation; 天-oracle Shang/Zhou caption flag unchanged.

## Not done this run
- Vietnamese story source-check beyond existing CUHK attribution: not redone (no new evidence opened).
- Artwork: chapter 01 keeps the existing mnemonic art for 日/月 (candidate, separate layer); no new licensed artwork added (none found in repo for 天/地).
- Browser E2E (Chromium/WebKit/Firefox via Playwright): Playwright browsers not installed in this environment; only a system-Chromium contact sheet was captured: `docs/artifacts/r1a10-qc/chapter01-replacement-contact-sheet.png`.
## Checks
vitest src/hanzi/discovery 43/43; `tsc --noEmit` (after workspace build) 0 errors; `pnpm check:secrets` OK.
