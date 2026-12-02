# Discovery variant glyph font

- File: `NotoSansCJKtc-variants-subset.woff2` (2800 bytes), SHA-256 `b32a3c136a35e688ce3e73c0cf81fc7aded2fad5b017850417f17195b32b2fe1`.
- Upstream: https://github.com/notofonts/noto-cjk, `Sans/Variable/OTC/NotoSansCJK-VF.otf.ttc` (full, not region-reduced; SHA-256 of the downloaded file `d3d8256cdec8dbcb3552284bc6b20c734dd60c2ee9df83b5758e34807c4bac32`), face "Noto Sans CJK TC".
- Made with fontTools `subset` (no layout features, no hinting; wght axis kept) for U+57CA 埊, U+5754 坔, U+5172 兲, U+44B6 䒶. cmap verified; each glyph has non-empty outlines.
- Licence: SIL OFL 1.1 (`OFL.txt`); copyright "© 2014-2021 Adobe, with Reserved Font Name 'Source'" retained in the name table. The family name is unchanged (no use of "Source").
- Scope: `variants.module.css` @font-face with `unicode-range` limited to those four code points. No global font change; served same-origin.
- Note: 坔 is U+5754 (U+5764 is 坤) and 兲 is U+5172 (U+5170 is 兰). Earlier references to U+5764/U+5170 were wrong.
