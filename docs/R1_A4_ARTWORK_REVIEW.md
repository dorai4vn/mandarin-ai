# R1-A4 — Artwork coverage + unified visual review (candidate only)

Branch base: f0f4b6e. Nothing here is approved or release-ready. Historical glyphs and illustration art are separate layers.

## Artwork coverage (existing repo art only; no new/generated/external art, no paid API)
Source: `apps/web/public/mnemonic-candidates/` (project mnemonic-art pipeline, manifest run 46158400581, all `pending-artwork`). Register: `apps/web/src/hanzi/discovery/artwork.ts`.

| Char | Art | Kind |
|---|---|---|
| 天 tian-sky · 日 ri-sun · 月 yue-moon · 人 ren-person · 子 zi-child · 山 shan-mountain · 水 shui-water · 火 huo-fire · 木 mu-tree | yes | exact (9) |
| 父 ba-dad · 母 ma-mom | yes | **related word** 爸/妈, not the character (2); labelled in UI |
| 地 | **none** | `di-earth.webp` is planned in beginner200.json but absent on disk; UI shows a compact note, no substitute art (1) |

Coverage: 11/12 with art (9 exact, 2 related), 1 missing. Visual approval of the art itself still owner-pending.

## Release-exposure audit (no auth/RLS change)
- Chapter 01's 14 SVGs were in `public/hanzi-discovery/` (statically deployable) with licences UNRESOLVED. **Moved** to `docs/artifacts/r1a1-staging/` (bytes unchanged, hashes in MANIFEST.txt; git rename). Stops are now `private`, served only by the E2E review harness (`e2e/helpers/privateHarness.ts`) like chapters 02/03. Without the harness their tiles show the honest "private" state.
- Unit test asserts neither `public/hanzi-discovery` nor `public/hanzi-discovery-private` exists and every stop with an image asset is `private`.
- Consequence: the lab page no longer shows chapter-01 glyph SVGs in a plain dev/prod run; owner review uses the screenshots below or the harness.

## Sanitiser
`deriveReviewSvg` (`privateAssets.ts`) replaces the ad-hoc regex: strict element/attribute allow-list; only local `url(#id)` for `clip-path`; rejects DTD internal subset/ENTITY/custom entities, script/foreignObject/image/use/a, event handlers, external url()/@import/data:/javascript:, unknown attributes/properties. Folds exact-safe `.cls{…}`/`style=""` into presentation attributes; drops comments, XML PI, simple DOCTYPE, metadata, namedview, text/marker (non-glyph) in the derived copy only. Originals and SHA-256 untouched. Tests: 17 malicious/edge cases + all staged SVGs derive.

## UI
Unified chapter nav (01/02/03), large-glyph hero + art column (stacked on mobile), collapsed art/source notes, light/dark, existing tokens.

## Flags kept
母-bronze and 火-bronze remain flagged questionable pending source confirmation/replacement (not judged wrong by appearance). Source/licence/story verification is a separate task. WebKit not run (browser not installed).

## Evidence
Screenshots: `docs/artifacts/r1a4-unified-qc/` (12 chars × light/dark × mobile/desktop = 48). Chromium mobile+desktop: 20/20 E2E pass (r1b, r1a2, r1a3, r1a4).
