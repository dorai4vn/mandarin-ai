# R4.1 — Audit cuối & bằng chứng phát hành (Issue #45)

Cơ sở: `main` @ `f884acf027e245117aeef926ff9b010fd13b31e7` (PR #72 · CI #257 run 48401690239 6/6 · production `dpl_Cv22iGNyLh6rKWsZoTaQwtGUgrgk` READY — các thông tin CI/deploy này do điều phối viên/chủ dự án cung cấp, **không** được tự kiểm lại từ môi trường audit).
Phạm vi: **chỉ audit + tài liệu**, không đổi mã app/test/schema/auth/RLS/workflow/phụ thuộc. **Không** đánh dấu V1 đã nghiệm thu; R4.2 cần GO riêng của chủ dự án.

Nhãn: **VERIFIED** (tự chạy/đọc trong phiên này, ghi lệnh) · **OWNER-REPORTED** (chủ dự án báo, thiếu metadata/số liệu thô) · **MOCKED** (E2E/test dùng mock) · **BLOCKED** (cần thứ không có ở đây) · **NOT MEASURED** · **N/A** (ngoài phạm vi V1 đã duyệt).

## 0. Kiểm tra tự chạy trong phiên này (VERIFIED, commit `f884acf`, Linux CI runner, Node 22.23.5, pnpm 10.28.0)

| Lệnh | Kết quả |
|---|---|
| `pnpm check:secrets` | OK (1344 file) |
| `pnpm format:check` | OK |
| `pnpm turbo run build --filter='./packages/*'` rồi `pnpm lint` / `pnpm typecheck` | exit 0 / exit 0 |
| `pnpm --filter @mandarin/web exec vitest run` | **33 file, 304 test pass** |
| `pnpm --filter @mandarin/web build` + `pnpm check:bundle-secrets` | build OK; "688 files, no server secret" |
| `pnpm check:deps` | OK (7 workspace, không vòng, đúng tầng) |

Ghi chú: lần chạy vitest đầu thất bại vì chưa build gói workspace (`@mandarin/contracts`/`domain` chưa resolve) — đúng quy trình đã biết, không phải lỗi mã. **Không chạy**: Playwright E2E (3 engine × 3 viewport), `database` job (cần Supabase/Docker), `mobile-legacy`, `check:contrast`/`check:css-vars` → thuộc CI đầy đủ của điều phối viên. Không cài trình duyệt mới (đúng ràng buộc).

## A. Nội dung

| Hạng mục | Số liệu | Nhãn | Nguồn / bằng chứng | Ghi chú & hành động |
|---|---|---|---|---|
| Bài HSK | **42** bài (`HSK1_LESSONS.length`), **304** từ (tính theo bài, không khử trùng) | VERIFIED | `apps/web/src/hsk/level1.ts`; test `level1.test.ts` | |
| Chữ nhận mặt 246 | 246 chữ duy nhất trong `SYLLABUS_L1`; **246/246 xuất hiện trong từ vựng bài** (`level1Coverage().taughtChars`) | VERIFIED (số học trong mã) | `syllabusL1.ts`, `level1.ts:1599` | Danh sách 246 là bản chép của chủ dự án từ `H_DG_1110.pdf`, **chưa đối chiếu độc lập với PDF** (`PRODUCT_RESET.md` §10). Độ phủ chữ ≠ độ phủ từ vựng/ngữ pháp chính thức. |
| Từ vựng/ngữ pháp chính thức cấp 1 | Không có danh sách chính thức trong repo; `CURRICULUM_SOURCE.claimsExhaustiveVocabulary=false`; tham chiếu giáo trình là sách do chủ dự án cung cấp (`docs/artifacts/r2/textbook-alignment.md`, bản tóm tắt của điều phối viên) | **NOT MEASURED / BLOCKED** | `level1.ts:1648` | Không được tuyên bố "phủ HSK 3.0 L1 đầy đủ". Cần chủ dự án quyết: chấp nhận "phủ 246 chữ + 42 bài theo giáo trình" làm tiêu chí V1, hoặc cung cấp danh sách từ chính thức. |
| 246 hình gợi nhớ | Giữ nguyên; manifest ở `docs/artifacts/mnemonic-art-manifest-run-*.json`; E2E `m3_5-learning-gallery`, `m3_5-hsk-module-header` | VERIFIED (tồn tại/test) · OWNER (duyệt thẩm mỹ từ M3.5) | | Không kiểm lại nội dung từng hình trong R4.1. |
| R1: 12 chữ / 3 chương | `天地日月 / 人父母子 / 山水火木`, mỗi chữ **5 stop = 60 stop review** | VERIFIED | `apps/web/src/hanzi/discovery/chapter0{1,2,3}.ts` | |
| R1 runtime công khai | **59 stop** = 44 SVG trong `public/hanzi-discovery/` + 12 chữ chuẩn (font) + 3 biến thể chữ (兲 埊 坔); còn **1 stop** chỉ ở harness riêng | VERIFIED (đếm tệp + test `learnerView.test.ts:16`, E2E `r1-hotfix-history-tab.spec.ts:92`) | `learnerView.ts`, `public/hanzi-discovery/` | Khớp con số 59 đã báo. Học viên thấy trạng thái "chưa có" trung thực cho stop riêng. |
| `reviewStatus` | Mọi chữ vẫn `pending_owner_review` (kiểu ở `hanzi/types.ts`); **không** chữ nào được ghi `approved` | VERIFIED | `types.ts`, `data.ts` | Chủ dự án chưa ký duyệt từng chữ trong dữ liệu — hành động của chủ dự án. |
| Bản ghi nguồn/giấy phép | `public/hanzi-discovery/LICENSES.md` + `MANIFEST.txt` (SHA-256 tệp ship), `docs/R1_A*_*.md`, `docs/artifacts/r1a*-*` | VERIFIED (tồn tại, có test hash: `assets.test.ts`, `chapter02/03.test.ts`) | | Đây là **bản ghi nguồn đã xác minh trước đó qua metadata Commons**, KHÔNG phải xác nhận quyền độc lập. |
| Rủi ro quyền còn lại | Nhiều tệp công khai dựa trên **tuyên bố PD của người upload Commons** cho bản vẽ lại (không chứng minh chủ dữ liệu gốc Sinica/Sears đồng ý); JGW CC BY 4.0 cần ghi công (đã có trong `learnerStopSource`); một số stop Zdic/Sears giữ riêng | **BLOCKED (không tự giải quyết được)** | `LICENSES.md` "Known caveat", `R1_A12_RIGHTS_QUARANTINE.md` | Chủ dự án đã làm rõ (04/12): app cá nhân riêng tư, rà soát quyền tương xứng; còn tồn đọng ghi nhận trung thực, không lặp vòng nghiên cứu. 母 identity chưa xác nhận. |
| Văn bản chữ/truyện | Nguồn CUHK do điều phối viên đọc trực tiếp (issue comment 7437995523); app chỉ hiển thị "CUHK, mục X" | OWNER/COORDINATOR-REPORTED | `chapter0*.ts` `storySource` | Audit này **không** tự mở lại CUHK (không có mạng/WebFetch). Không xác nhận độc lập. |
| **Tài liệu lệch thực tế (phát hiện)** | `PRODUCT_RESET.md` §10 vẫn ghi "8 bài gốc"; thực tế **42 bài**. `PRODUCT_RESET.md` §8 ghi "11 chữ còn lại chưa nghiên cứu" — đã lỗi thời (R1 đã tích hợp 12 chữ). `PERFORMANCE.md` §5 baseline 2026-11-23 chưa cập nhật. | VERIFIED | | Đã thêm mục cập nhật có ngày vào `PRODUCT_RESET.md` §11 (không xoá lịch sử). |

## B. Học tập: từ điển / quiz / SRS / TTS / nghe / tiến độ

| Thành phần | Bằng chứng hồi quy | Nhãn | Giới hạn |
|---|---|---|---|
| Từ điển | `e2e/m2-dictionary.spec.ts` (6), `e2e/perf-dictionary.spec.ts` (P2) | MOCKED/E2E (CI) | Chạy trong CI, **không** tự chạy lại ở đây |
| Quiz + SRS | `e2e/m3-quiz.spec.ts` (9), `perf-quiz.spec.ts` (P4); unit `listening-due.test.ts` | VERIFIED (unit 304 pass) · E2E ở CI | |
| Bài luyện + tiến độ HSK | unit `practice-progress.test.ts`; `e2e/r2c-practice-progress.spec.ts` (2), `r23-hsk-lesson`, `r3211-lesson-ux` | VERIFIED (unit) · E2E ở CI | Chỉ 2 test E2E cho practice/progress: độ phủ E2E mỏng. |
| TTS | `src/speech/tts.ts`; `e2e/r31-tts.spec.ts` (11) **mock `speechSynthesis`** | **MOCKED** | Giọng thật iPhone/iOS **chỉ OWNER-REPORTED** (R3.1 QC) — thiếu thiết bị/OS/phiên bản |
| Nghe (listening) | `listening*.test.ts` (unit), `e2e/r321-listening.spec.ts` (6) | VERIFIED (unit) · MOCKED (TTS) | Nhãn FB-01 từ PR #72 |
| Sync/outbox | CI `database` job + `scripts/test-data-isolation.mjs` ("exactly-once sync, hai tài khoản thật") | CI (điều phối viên báo 6/6) | Không tự chạy (không có Docker/Supabase) |

## C. Auth / RLS / cô lập tài khoản / bí mật

| Mục | Bằng chứng | Nhãn | Ghi chú |
|---|---|---|---|
| Invite-only | `scripts/test-auth-invite-only.mjs` (GoTrue local thật trong CI `database`); `e2e/auth-invite-only.spec.ts` (**mock** Auth host); `docs/ACCESS_CONTROL.md` | CI + MOCKED | |
| RLS | `supabase/tests/*.test.sql` (profiles, quiz_attempt_ops, shared_content, sync_operations) | CI (pgTAP) | Không tự chạy |
| Cô lập tài khoản | `scripts/test-data-isolation.mjs`; `e2e/m1-auth.spec.ts` (6, mock Auth) | CI + MOCKED | Đăng xuất xoá dữ liệu cục bộ: có E2E mock, **chưa** có xác nhận thiết bị thật |
| Bí mật | `check:secrets` (VERIFIED, ở §0), `check:bundle-secrets` (VERIFIED), `e2e/auth-credential-leak.spec.ts` | VERIFIED / CI | |
| Cấu hình Supabase production (signup TẮT, anonymous TẮT, mật khẩu ≥ 12, …) và Vercel/Railway env | Chỉ có yêu cầu trong `ACCESS_CONTROL.md` §4 và `RELEASE_CHECKLIST.md` §C3/C5 (chưa tích) | **BLOCKED** | Phiên Claude không đọc Dashboard; coordinator đã kiểm tra metadata production ở §I, cấu hình Auth chi tiết còn thiếu. **Hành động — chủ dự án:** chụp màn hình/ghi xác nhận từng mục §4, thử đăng ký bằng publishable key bị từ chối. |
| Smoke production công khai | Điều phối viên: 4 route công khai không lỗi fetch, quét log lỗi/fatal 30 phút trống; **nội dung sau đăng nhập chưa kiểm** | OWNER/COORDINATOR-REPORTED | Không tự kiểm lại |

## D. Thiết bị / trình duyệt / PWA / a11y

| Mục | Bằng chứng | Nhãn | Khoảng trống |
|---|---|---|---|
| 3 engine × 3 viewport | CI #257 (Chromium/Firefox/WebKit × 390×844, 820×1180, 1440×900), `failOnFlakyTests` bật khi `CI` (`playwright.config.ts:66`) | CI-reported | "6/6 job" không chứng minh từng test đã chạy (có test skip theo viewport); không phải phần cứng thật |
| Safari iPhone thật / PWA đã cài | R3.2.3 QC 6/6, R3.2.4 QC 8/8, R3.3 QC 5/5 | **OWNER-REPORTED** | **Thiếu**: model iPhone, iOS, phiên bản Safari, build/commit, chế độ (tab/PWA), đăng nhập thật hay không, số đo thô. `RELEASE_CHECKLIST` §B yêu cầu ghi các trường này. **Hành động — chủ dự án:** điền bảng metadata. |
| Offline / PWA | `e2e/offline.spec.ts` (4), `e2e/pwa.spec.ts` (5) | MOCKED/E2E | Offline thật trên iPhone: chưa có bằng chứng riêng |
| a11y | `@axe-core` có trong deps; E2E `typography`, `ui*`; VoiceOver/NVDA/TalkBack | E2E tự động · VoiceOver/NVDA/TalkBack **NOT MEASURED** | Cần kiểm thủ công (RELEASE_CHECKLIST §C cuối) |
| Android Chrome, Edge/Firefox/Safari desktop thật | Không có bằng chứng | **NOT MEASURED** | Chủ dự án quyết có yêu cầu cho V1 cá nhân hay không (D-028) |

## E. Hiệu năng P1–P16 (`docs/PERFORMANCE.md` §2)

Môi trường đo mới trong phiên này: **chỉ P10 (ước tính tĩnh)**, commit `f884acf`, build production, Linux runner. Các số khác là **số cũ** (ghi ngày/commit gốc) hoặc chưa đo. Không có số nào được bịa.

| P | Chỉ số · mục tiêu / ngưỡng fail | Giá trị thực & môi trường | Nhãn | Hành động |
|---|---|---|---|---|
| P1 | Tương tác p95 <100 ms / >200 ms | Lab 2026-11-23, `0e22395`, Chromium CPU 4×, 20 lần: lớn nhất 64 ms (1 tương tác "Lưu ghi chú"). Cũ, trước M1–R3; không có p95 ≥30 mẫu | NOT MEASURED (hiện hành) | Đo lại bằng Event Timing trên HTTPS + máy thật (chủ dự án/điều phối viên) |
| P2 | Tra từ điển p95 <200 ms | M2: ≈90–118 ms (D-L 12 000, CPU 4×); test chặn trong CI (`perf-dictionary.spec.ts:204`) | VERIFIED-in-CI (giá trị cũ ghi ở PERFORMANCE.md; không chạy lại ở đây) | Số mới nằm trong artifact CI #257 nếu có — chưa xem |
| P3 | Điều hướng route đã cache p95 <300 ms | Chưa có phép đo ghi lại | NOT MEASURED | Đo trên HTTPS |
| P4 | Quiz p95 <100 ms | M3: p95 ≈19 ms, n=69, p50 13 ms (`perf-quiz.spec.ts:~170`, offline, CPU 4×) — chặn trong CI | VERIFIED-in-CI (số cũ) | |
| P5 | AI first token | Không có AI tutor trong V1 (M7 đóng băng, `PRODUCT_RESET.md` §3) | **N/A (V1)** | Mở lại nếu M7 được duyệt |
| P6 | Chấm phát âm | Nói/phát âm (M6) đóng băng | **N/A (V1)** | |
| P7 | LCP p75 ≤2,5 s | Lab localhost cũ 2026-11-23: 524–576 ms mobile-mid (trang tĩnh, không HTTPS). RUM: không có | NOT MEASURED (hiện hành) | Chạy `apps/web/perf/lab-baseline.mjs` với `BASE=<HTTPS>` — cần JWT/cấu hình đặc biệt, không làm ở đây (không credential) |
| P8 | INP p75 ≤200 ms | Không có RUM (`web-vitals` chưa gắn: PERFORMANCE.md G4) | NOT MEASURED | Gắn RUM = tính năng mới → ngoài R4.1; hoặc chấp nhận đo tay |
| P9 | CLS p75 ≤0,1 | Lab cũ: ≤0,017 | NOT MEASURED (hiện hành) | |
| P10 | JS lần đầu/route ≤200 KB nén (fail >300 KB) | **Ước tính tĩnh, KHÔNG phải transfer thật.** Từ `.next/diagnostics/route-bundle-stats.json` (các chunk first-load, gồm runtime dùng chung), nén lại cục bộ: gzip-9 / brotli. `/` 233 / 202 KB · `/dictionary` 237 / 206 · `/library` 232 / 202 · `/library/hsk` **270 / 234** · `/practice` 237 / 206 · `/login` 234 / 203 · `/lab/hanzi-discovery` 243 / 211 · `/lab/visual-mnemonic` **290 / 248** (lab). Min 226 / 196 (`/_not-found`), max 290 / 248. Không route nào vượt 300 KB gzip. | **MEASURED (ước tính tĩnh), chưa đạt mục tiêu ≤200 KB** trên hầu hết route gzip; brotli xấp xỉ ngưỡng | Số cũ "140/108/103 KB" (loại trừ runtime chung) **không** dùng làm bằng chứng. Transfer thật (CDP `encodedDataLength`) chưa đo → **NOT MEASURED** trên HTTPS. Quyết định chủ dự án: chấp nhận mục tiêu M1 200 KB hay nới cho V1; tab lịch sử Hán tự nằm trong `/library` (học viên) |
| P11 | API p95 <150 ms | Có `responseTime` trong log Fastify; chưa có tổng hợp | NOT MEASURED | Đọc log Railway (điều phối viên) |
| P12 | DB p95 <50 ms | Không có `pg_stat_statements`/EXPLAIN ghi lại | NOT MEASURED / BLOCKED (cần DB cloud) | |
| P13 | Sync ≤100 thao tác <2 s | Chưa có số hiện hành; sync đóng băng mở rộng | NOT MEASURED | Áp dụng cho V1 ở mức cơ bản; đo khi có tài khoản thật |
| P14 | Outbox về 0 sau 60 s | Không có telemetry | NOT MEASURED | |
| P15 | Lỗi API <0,5% | Chỉ quét log 30 phút trống (OWNER/COORD) — không phải tỷ lệ theo ngày | NOT MEASURED | |
| P16 | Viết tay p95 <800 ms | Viết tay (M5) đóng băng; adapter chưa duyệt (D-029) | **N/A (V1)** | |

Cổng cứng còn lại cho V1 liên quan hiệu năng: (1) **không có số đo HTTPS hiện hành** nào cho P1/P3/P7–P9, (2) P10 vượt mục tiêu/cảnh báo tĩnh nhưng chưa chứng minh vượt ngưỡng fail >300 KB, (3) không có phép đo trên thiết bị thật có số liệu thô. `RELEASE_CHECKLIST` §C4 phải ghi "chưa đo" cho các dòng này nếu chủ dự án không đo.

## F. Tài liệu phát hành / sao lưu / rollback

| Mục | Hiện có | Nhãn | Khoảng trống |
|---|---|---|---|
| Quy trình rollback web | `M0_PWA_ACCEPTANCE.md:172`: Vercel Instant Rollback (mô tả thủ tục) | Thủ tục có, **chưa kiểm chứng** thực tế | Không có bản ghi diễn tập |
| Rollback migration/API | `RELEASE_CHECKLIST` §D "Kế hoạch rollback" chưa tích; PR chỉ chứa migration idempotent theo D-045 | NOT MEASURED | Cần runbook rõ cho Railway/Supabase |
| Sao lưu/khôi phục DB | Không tìm thấy tài liệu backup/restore/PITR trong `docs/` (grep); có bằng chứng quy trình ngoài repo, xem §I | COORDINATOR-REPORTED / còn thiếu đối chiếu artifact | Không đồng nghĩa chưa có backup; xem §I. Không chạy lại backup/restore trong audit |
| Runbook vận hành (§E) | Có `ACCESS_CONTROL.md` §5 (tạo/thu hồi tài khoản), `DEPLOY_PREVIEW.md`, `SMOKE_TEST.md` | Một phần | Thiếu runbook sự cố/phục hồi |
| `RELEASE_CHECKLIST.md` | Toàn bộ ô `[ ]` chưa tích; không bản ghi "đã xong" cho V1 | — | Điền ở R4.2 theo bằng chứng thật, không tích hàng loạt |

## G. Cổng phát hành cứng còn lại (trước khi chủ dự án có thể nghiệm thu V1)

1. **Siêu dữ liệu QC thiết bị thật** (model/iOS/Safari/PWA/commit, đăng nhập thật) cho R3.2.3, R3.2.4, R3.3 — OWNER.
2. **Cấu hình Supabase/Vercel/Railway production** xác nhận thủ công theo `ACCESS_CONTROL.md` §4, `RELEASE_CHECKLIST` §C3/C5 — OWNER.
3. **Số đo hiệu năng HTTPS hiện hành** (P1, P3, P7–P9; P10 transfer thật) — điều phối viên/OWNER; P10 ước tính tĩnh vượt mục tiêu 200 KB, chưa có transfer thật; ngưỡng fail vẫn >300 KB.
4. **Sao lưu/khôi phục + rollback** có bằng chứng thực — OWNER.
5. **Quyết định phạm vi nội dung**: tiêu chí "HSK 3.0 L1 đầy đủ" (246 chữ đã chép/42 bài vs danh sách từ chính thức) — OWNER.
6. **Quyền/nguồn R1**: tồn đọng ghi nhận (tuyên bố PD của người upload, 1 stop riêng, 母), `reviewStatus` vẫn `pending_owner_review` — OWNER chấp nhận hoặc duyệt.
7. **a11y thủ công** (VoiceOver/TalkBack) — OWNER.

## H. Phát hiện lỗi / sửa

Không phát hiện lỗi mã cần sửa với test hồi quy. Duy nhất: tài liệu lỗi thời (xem §A cuối) → đã sửa chỉ bằng phụ lục có ngày. Giữ nguyên `failOnFlakyTests`, mọi test/budget, auth/RLS/schema/deps/workflow.


## I. Coordinator evidence closure — 2026-12-10

Báo cáo A–H là lịch sử audit trên `f884acf`. Main đã tiến tới `6d30c90e618a5bc082fd28bdb23485339a159438` (PR #73, Claude Cloud tooling); 6 commit chỉ thay đổi `.claude/`, `.github/workflows/claude.yml`, `CLAUDE.md` và `docs/CLAUDE_CLOUD_PLUGINS.md`, không đổi mã app/schema. CI run [48430159964](https://github.com/dorai4vn/mandarin-ai/actions/runs/48430159964) trên main mới: **6/6 success**. PR #73 đã merge, không phải PR R4.1. Không sửa workflow trong R4.1.

| Hạng mục | Bằng chứng coordinator | Trạng thái |
|---|---|---|
| P2 | CI #257 Chromium mobile D-L 12k, CPU 4×: p50 37 ms, p95 92 ms; CI main mới job 148755822255: p50 44 ms, p95 118 ms. Cả hai dưới mục tiêu 200 ms. | VERIFIED — lab CI, không phải HTTPS |
| P4 | CI #257 offline D-L 12k cards CPU 4×: n=73, p50 14 ms, p95 23 ms; CI main mới n=74, p50 13 ms, p95 23 ms. Cả hai dưới mục tiêu 100 ms. | VERIFIED — lab CI, không phải HTTPS |
| Supabase production | Project mandarin-ai ACTIVE_HEALTHY. Truy vấn chỉ đọc catalog pg_class/pg_policy/pg_policies: cả 7 bảng public có RLS, 9 policy. profiles SELECT/UPDATE own (UPDATE có USING/WITH CHECK); sync_operations SELECT/INSERT own; 5 bảng nội dung chỉ có SELECT cho authenticated. Không truy vấn dữ liệu học viên. | VERIFIED — metadata, không thay thế test A/B thật hoặc Auth config |
| Railway production | Service mandarin-ai, repo dorai4vn/mandarin-ai branch main, region Singapore, latest deployment SUCCESS, không staged changes. Mẫu HTTP logs trả về 101 dòng trong khoảng 2026-12-09 08:38:47–23:25:24 UTC, 0 status >=500. | VERIFIED — mẫu giới hạn, không phải tỷ lệ P15 theo ngày (không gồm lỗi mạng client) |
| Backup/restore | Hồ sơ làm việc trước đây ghi backup GPG AES-256, SHA256SUMS, giải mã thử và kiểm tra 5 file; sai passphrase thất bại; restore vào Supabase local độc lập bằng psql single-transaction ON_ERROR_STOP=1, restore_exit=0, không ERROR. Chưa đối chiếu run ID/artifact cụ thể của Mandarin AI trong phiên này. | COORDINATOR-REPORTED; không được coi là restore mới hoặc bằng chứng artifact hiện hành |
| P10 | Mục tiêu ≤200 KB, cảnh báo >200 KB, fail >300 KB. Không thay đổi budget. Số gzip/brotli ở §E chỉ là build estimate. | NOT MEASURED — transfer HTTPS |
| Cổng còn thiếu | Auth signup/anonymous/password settings, deployment config chi tiết, HTTPS P1/P3/P7–P10, P11–P15 đầy đủ, metadata thiết bị, a11y thật, artifact backup/restore, diễn tập rollback, quyết định nội dung/nguồn. | OPEN — không tuyên bố V1 PASS |

Không chạy backup mới, không ghi DB, không đổi cấu hình cloud, không gọi Claude. Không yêu cầu owner lặp lại các QC đã báo; chỉ bổ sung metadata và các bằng chứng chưa có. R4.2 cần Owner GO riêng.
