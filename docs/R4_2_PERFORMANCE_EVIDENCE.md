# R4.2-C — HTTPS performance evidence (partial acceptance)

Date: 2026-12-12. Application candidate: `29dd9817ee1e2f286cb871f7a4dadc96287deeb7`. Benchmark workflow revision: `c9c2df088effe42ee8a6aa24584343f4fb82bff0`.

- Preview: https://mandarin-6o7xtmqor-dorai4vn.vercel.app
- [HTTPS benchmark run 48982045476](https://github.com/dorai4vn/mandarin-ai/actions/runs/48982045476)
- [Full CI run 48982045627](https://github.com/dorai4vn/mandarin-ai/actions/runs/48982045627): 6/6 jobs passed.

## Cold loads (five fresh contexts per route/profile)

| Route | Desktop JS bytes | Mobile-mid JS bytes | Mobile-mid LCP p75 (ms) |
| --- | ---: | ---: | ---: |
| Home | 258161 | 258270 | 2168 |
| HSK | 299939 | 299731 | 2248 |
| Dictionary | 263421 | 263210 | 2124 |
| Lesson | 258792 | 258871 | 3048 |

P10: all eight below 300000-byte failure threshold; all exceed 200000-byte target. HSK has only 61 bytes of headroom in this desktop run; future measurements may exceed the threshold. P7: one warning (lesson), none above 4000 ms. P9: prior same-candidate run 48939155657 measured CLS below 0.001 for all routes/profiles.

P3: 30 warm transitions among home, dictionary and library; p95 225.3 ms (target <300 ms, fail >600 ms). Event Timing: 69 navigation events, p95 16 ms; not full P1 acceptance. Chromium mobile-mid CPU 4x, 150 ms RTT, 1.6 Mbps down / 0.75 Mbps up. Signed-out public shell only, service worker disabled, cross-origin and non-read requests blocked; Playwright routing disables HTTP cache, so warm navigation measures Next.js in-memory route reuse. No production writes.

## Remaining acceptance

P1 broader interactions; P2/P4 current CI benchmark evidence; P8 RUM; P11/P12 API/DB timing; P13/P14 sync and outbox; P15 error-rate denominator; P5/P6/P16 frozen feature applicability; authenticated and physical device QC. No overall V1 or R4.2-C PASS claimed.

## Workflow security and follow-up

After recording the PR benchmark, remove automatic PR execution of the bypass-secret-bearing workflow. Manual dispatch on main only; target remains the immutable candidate URL and must be explicitly updated for future candidates. The owner should revoke/remove the temporary bypass secret when no longer needed. No protection setting is disabled. Do not treat successful measurement execution as automatic budget acceptance.
