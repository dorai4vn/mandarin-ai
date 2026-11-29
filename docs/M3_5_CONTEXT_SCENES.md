# M3.5 completion — visual mapping per character

Status: **pending owner visual review**. All visuals are deterministic SVG (no AI/paid generation; $0). Approval provenance in `learningApproval.json` unchanged; the 52 non-recommended originals stay out of the learner DOM.

## 42 contextual entries (new `ContextScene`: speech bubble + labelled pictogram + sentence-structure strip)
| Char | Example (unchanged) | Pictogram | Label | Structure chips |
|---|---|---|---|---|


## Other non-image entries (existing deterministic visuals, now in the same 4:3 frame)
- 百 banknote 100 (caption fixed: "Tờ 100: 一百 = 100, tức 10 × 10"), 千 banknote 1000, 零 scoreboard 0:0
- 五 六 九 十: counting dots
- 今 / 昨 labelled calendars, 租 rental sign (contrast with 出售)
- 说: accepted image retained with caption

## Limitations
- Particles/grammar words (吧 得 的 呢 …) use structure strips as the mnemonic, not literal pictures.
- Pictograms are simple outline icons; owner may want richer illustration for some (e.g. 机, 视, 它). No paid generation was run or estimated as required here.

## Final visual polish (PR #38 review round 2)
- Grid: `auto-rows-fr`, every card same height (measured by `e2e/m3_5-learning-polish.spec.ts` over all 246 cards): mobile 488.5 px, tablet 478 px, desktop 474 px; 4:3 visual frame identical on all cards; extra text (notes, more examples, contrast, captions) behind an accessible `<details>` "Xem thêm" (full text kept in DOM, nothing clipped).
- Scene SVG: pinyin/Vietnamese duplicate lines removed from the SVG (they remain in the card text); sentence up to 30 units, chips 20 / roles 13 units, chips wrap to 2 rows. Measured minimum rendered SVG text: 13.8 px mobile, 13.2 px tablet, 13.0 px desktop (light and dark). fg and accent text on the raised surface ≥ 4.5:1 in both themes (asserted); `check:contrast` passes.
- Depth: themed gradient backdrop, medallion pictogram, drop shadows, raised bubble/chips.
- **Limitation (no style parity claimed):** the 193 approved images are painterly premium illustrations. Deterministic SVG cannot match that; the 42 contextual scenes are cleaner and richer than before but remain vector UI illustrations. Genuine parity requires generated images.

## Paid-generation proposal (NOT executed, awaiting owner approval)
- Scope: the 42 contextual entries listed above (+ optionally 7 counting, 3 contrast) = up to 52 images.
- Rate in the approved manifest: $0.0195 per image (gpt-image-2, 1600×1200) → 42 images ≈ $0.82; 52 images ≈ $1.01 per single attempt; each retry adds the same per image.
- Budget check: cumulative estimated spend 4.9335 of the 6 USD cap leaves ≈ $1.07, so only about one attempt for 52 images (no retry headroom) unless the owner raises the cap.
- Concepts: per-character concept = the pictogram/label/example in the table above, rendered as a scene illustration; sample mockups would be produced from these SVG scenes first. No API calls made.
