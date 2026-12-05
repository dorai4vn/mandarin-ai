# Hanzi Discovery SVG provenance & licence register (chapter 01)

Status key: **REVIEWED-METADATA** = licence statement taken from Commons file-page metadata reported in issue #45 comments
(not independently re-opened by this run); **UNRESOLVED** = do not ship in a release until resolved.
No file is approved for release. Sears permission and Sinica CC0 are separate rights; neither is assumed to cover the SVG redraw.
Embedded SVG RDF carries no licence field in any of the 14 files, so licence cannot be read from the bytes.

| Local file            | Commons file            | Contributor / source (as reported)                 | Licence statement (as reported)              | Release status                                                            |
| --------------------- | ----------------------- | -------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------- |
| tian-oracle.svg       | 天-oracle.svg           | Remsense rev. 2024-05-10; Sinica 41.E045           | CC0/PD; caption says Zhou, description Shang | REVIEWED-METADATA, stage uncertain                                        |
| tian-bronze-shang.svg | 天-bronze-shang.svg     | 沈澄心 reverted 2022-03-10; Sinica 31.E038         | CC0/PD                                       | REVIEWED-METADATA                                                         |
| tian-seal.svg         | 天-seal.svg             | Shuowen-style redraw; Sears s00004, Sinica 27.5929 | Sears permission + Sinica CC0 (separate)     | UNRESOLVED (Sears permission scope)                                       |
| tian-clerical-han.svg | 天-clerical-han.svg     | Ian Remsen 2024-05-08, trace from Sinica           | CC0                                          | REVIEWED-METADATA                                                         |
| di-bronze.svg         | 地-bronze.svg           | Wargaz 2018-04-18; Sinica 34.E059                  | PD; Sinica CC0                               | REVIEWED-METADATA, artifact needs independent confirmation                |
| di-seal.svg           | 地-seal.svg             | Shuowen-style redraw; Sears S10133, Sinica 27.5730 | Sears permission + Sinica CC0 (separate)     | UNRESOLVED (Sears permission scope)                                       |
| ri-oracle.svg         | 日-oracle.svg           | Wargaz 2018-03-26; Sinica 42.ED48                  | CC0                                          | REVIEWED-METADATA                                                         |
| ri-bronze.svg         | 日-bronze.svg           | AnonMoos 2011-03-01; Sinica 32.EE8F, Sears b09941  | page CC0                                     | UNRESOLVED (Sears reference vs CC0 claim; file/reference match unchecked) |
| ri-seal.svg           | 日-seal.svg             | Wargaz 2018-06-14; Sinica 27.65E5, Sears s04780    | page CC0                                     | UNRESOLVED (same as above)                                                |
| ri-clerical-qing.svg  | Character_Ri4_Cler.svg  | Lee Sau Dan (file history); artifact unknown       | PD declaration                               | UNRESOLVED (period/artifact unknown)                                      |
| yue-oracle.svg        | 月-oracle.svg           | Wargaz 2018-05-15; Sinica 42.EEB0                  | CC0                                          | REVIEWED-METADATA                                                         |
| yue-oracle-2.svg      | 月-oracle-2.svg         | Wargaz 2018-08-30; Sinica 42.EEB0                  | CC0/PD                                       | REVIEWED-METADATA                                                         |
| yue-silk.svg          | 月-silk.svg             | Micheletb, uploaded 2016-02-29; no exact artifact  | PD ancient script                            | UNRESOLVED (artifact/period not established; silk-style redraw)           |
| yue-clerical-qing.svg | Character_Yue4_Cler.svg | Lee Sau Dan, uploaded 2011-01-07, own drawing      | PD ancient script                            | UNRESOLVED (Commons flags missing time period; Qing label uncertain)      |

SHA-256 of local bytes: see MANIFEST.txt (enforced by `src/hanzi/discovery/assets.test.ts`).
Release rule: every UNRESOLVED file must be resolved or excluded (stop falls back to the "image not loaded" tile / replaced) before any release.
