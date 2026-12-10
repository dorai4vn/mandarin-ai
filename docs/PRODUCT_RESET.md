# Mandarin AI — Product Reset: Content First (R0)

Trạng thái: **bản nháp R0, chờ chủ dự án duyệt** (issue #45) · Cơ sở: `main` @ `552a3807` (PR #44 / issue #43) · Chỉ là tài liệu: không đổi mã app, migration, workflow, triển khai; không nghiên cứu mạng.

Tài liệu chuẩn (canonical) cho hướng sản phẩm hiện hành. Khi mâu thuẫn với `MASTER_PRD.md`, `MILESTONES_CLAUDE_CODE.md` hay `FEATURES.md` về **thứ tự ưu tiên/phạm vi V1**, tài liệu này thắng; quyết định kiến trúc ghi ở `DECISIONS.md` (D-045).

## 1. Định hướng

**Content First / Premium Visual Chinese Learning App**: ưu tiên nội dung HSK 3.0 Level 1 học trọn vẹn, trực quan, có nguồn; giữ cá nhân hóa đơn giản (tiến độ, từ điển cá nhân). Nội dung truy cập được độc lập với cá nhân hóa khi khả thi.

## 2. Hiện trạng thực tế (đối chiếu mã `main` @ 552a380)

| Nhóm | Trạng thái | Ghi chú |
|---|---|---|
| Đăng nhập invite-only, RLS, `sync_operations` (M1) | **Đã phát hành, ỔN ĐỊNH** | Giữ nguyên; đóng băng mở rộng |
| Từ điển + thư viện khóa khởi động 66 từ (M2) | **Đã phát hành** | Giữ |
| Quiz + SRS (M3) | **Đã phát hành** | Giữ, không mở rộng thêm |
| Hình minh họa ghi nhớ 246 chữ (thư viện M3.5) | **Đã phát hành** (gallery 246 chữ) | Giữ |
| Lịch sử chữ Hán (M3.5) | **Pilot chỉ 山** (`apps/web/src/hanzi`), `pending_owner_review` | Nền cho R1; chưa có chữ nào khác |
| HSK 3.0 module + tích hợp lịch sử Hán tự (PR #44) | **Đã phát hành production** (deployment READY, CI #174 xanh) | **Chưa có QC thật** đăng nhập trên Safari/iPhone/PWA — xem §8 |
| Handwriting (M0 spike), voice, PDF upload thô | Spike/MOCK/TẮT | Đóng băng, giữ mã |
| M4 (PDF pipeline), M5–M7 (viết tay, nói, AI tutor, XP/streak) | Chưa bắt đầu | **Đóng băng**; không bắt đầu M4 |

## 3. Phạm vi V1 và non-goals

**Trong V1:** (1) Hanzi Discovery — "Khám phá lịch sử Hán tự" (R1); (2) toàn bộ HSK 3.0 Level 1 end-to-end (R2); (3) tiến độ + từ điển + quiz hiện có; (4) hiệu năng/mobile Safari-first (R3).

**Truy cập:** invite-only giữ nguyên. "Nội dung hiển thị độc lập với cá nhân hóa" chỉ nghĩa là dữ liệu nội dung không phụ thuộc tiến độ/đồng bộ; **không** ngụ ý truy cập ẩn danh/công khai — mọi route vẫn sau đăng nhập.

**Ngoài V1 (đóng băng, giữ mã, không xóa):** mở rộng đồng bộ đám mây, học thích ứng nâng cao, thành tích/XP/streak/bảng xếp hạng, pipeline PDF (M4), nhận dạng viết tay (M5), nghe/nói (M6), AI tutor (M7), quên mật khẩu qua email. Không có migration/đổi schema phá hủy; không đổi auth/RLS.

## 4. Lộ trình trước → sau

| Trước (v2.1) | Sau (đã duyệt) |
|---|---|
| M3.5 → **M4 PDF** → M5 viết tay → M6 nói → M7 AI/XP → M8 beta | **R0** docs → **R1** Hanzi Discovery → **R2** HSK 3.0 L1 hoàn chỉnh → **R3** hiệu năng/mobile → **R4** nghiệm thu V1 |

- **R0** (tài liệu này): đồng bộ PRD/FEATURES/MILESTONES/ARCHITECTURE/DECISIONS/RELEASE_CHECKLIST.
- **R1-A** (nghiên cứu, tách nhiệm vụ A1–A4: nguồn/giấy phép, ma trận nội dung, hình minh họa, thiết kế UI) → duyệt chủ dự án → **R1-B** tích hợp UI.
- **R1 phạm vi chính xác, 12 chữ, 3 chương:** Thiên địa 天 地 日 月 · Nhân sinh 人 父 母 子 · Tự nhiên 山 水 火 木. Không thay chữ âm thầm; chữ bị chặn nguồn → báo, đề xuất thay thế cho chủ dự án quyết. Không quota bao phủ HSK; không giả định thuộc HSK.
- **R2:** hoàn thiện nội dung HSK 3.0 L1 trên module cấp độ tái sử dụng (`apps/web/src/learning`).
- **R3:** hiệu năng (`PERFORMANCE.md`), Safari/iPhone/PWA. **R4:** nghiệm thu V1 theo §7.

## 5. Ranh giới kiến trúc và pipeline nội dung

- Nội dung (module cấp độ, dữ liệu Hanzi) là **dữ liệu tĩnh nhúng trong mã, chỉ đọc**, không cần đăng nhập để render logic; cá nhân hóa (tiến độ, ghi chú) là lớp riêng qua IndexedDB/sync hiện có. Không bảng DB mới ở R0–R1.
- Dữ liệu Hanzi: mô hình theo `hanzi_historical_forms` (ARCHITECTURE). Mỗi hình có: URL tệp riêng, tác giả, giấy phép, tham chiếu học thuật gốc, niên đại + độ bất định, SHA-256 khi đã tải, `reviewStatus`.
- **Tách** hình minh họa nghệ thuật (tự do phong cách, có giấy phép) khỏi **dạng chữ có chứng cứ** (có nguồn). Không bịa glyph; không hoạt ảnh nội suy ngụ ý tiến hóa chưa có tư liệu (D-044 giữ nguyên: chỉ chuyển mờ giữa hình có nguồn).
- Quy trình mỗi chữ: tìm nguồn → mở và xác minh thực tế → ghi `HANZI_HISTORY_SOURCES.md` → duyệt nội dung/hình → mới tích hợp. Không tuyên bố "đã xác minh" nếu chưa mở nguồn. Không gọi API ảnh trả phí khi chưa được duyệt.
- UI: duyệt theo chương (responsive) + chi tiết câu chuyện + dòng thời gian tương tác gọn có nguồn; không khung trống lớn; giữ palette/theme, `data-testid`, a11y, hiệu năng (ảnh lazy, kích thước giới hạn).

## 6. Kiểm thử phân tầng rủi ro (cổng phát hành KHÔNG đổi)

CI thực tế (`.github/workflows/ci.yml`, chạy ở PR, push `main`, dispatch): `checks` (lint/typecheck/test/build + bundle secrets) · `E2E` Chromium/Firefox/WebKit × mobile/tablet/desktop (+ auth lặp ×5) · `mobile-legacy` (Expo, đóng băng) · `database` (supabase db reset, pgTAP, lint, invite-only auth, data isolation, storage limit, seed check).

| Tầng | Loại thay đổi | Kiểm tra phát triển cục bộ (tập trung) |
|---|---|---|
| T0 | Chỉ docs | Rà soát liên kết/nhất quán; `pnpm check:secrets` |
| T1 | Dữ liệu/nội dung Hanzi, văn bản | test unit của `apps/web` cho `hanzi`/`learning`; lint + typecheck |
| T2 | UI/CSS/theme/PWA | T1 + `check:contrast`, `check:css-vars`, E2E file liên quan gồm **ít nhất một lượt WebKit mobile**; CI đầy đủ (Chromium/Firefox/WebKit) không đổi |
| T3 | Auth/sync/DB/RLS/hạ tầng | Toàn bộ T2 + `database` job cục bộ; bắt buộc review riêng |

Dev dùng tầng thấp nhất đủ che thay đổi; **trước merge/phát hành luôn chạy đủ CI** (6/6 job). Không làm yếu/bỏ qua test để xanh.

## 7. Ma trận QC và tiêu chí nghiệm thu V1

| Hạng mục | Bằng chứng yêu cầu |
|---|---|
| Nội dung R1 | 12 chữ đủ nguồn/giấy phép mở thật; chủ dự án duyệt hình + văn bản (`reviewStatus`) |
| Nội dung R2 | HSK 3.0 L1 học được end-to-end; chưa đăng nhập vẫn xem nội dung nơi khả thi |
| Auth/RLS | CI `database` xanh; không đổi |
| Trình duyệt | E2E 3 engine × 3 viewport xanh |
| Thiết bị thật | Safari iPhone + PWA đã cài, tài khoản thật (ghi thiết bị/OS/phiên bản/commit) |
| Hiệu năng | Số đo HTTPS theo `PERFORMANCE.md`, không tuyên bố khi chưa đo |
| Bảo toàn | Tính năng/dữ liệu hiện có không mất; không migration phá hủy |

V1 đạt khi mọi dòng trên có bằng chứng và chủ dự án nghiệm thu (R4). Không merge/deploy production khi chưa duyệt.

## 8. Khoảng trống đã biết (trung thực)

- QC tương tác **đã đăng nhập trên Safari/iPhone/PWA thật cho #43 vẫn CHƯA xác minh**; production chỉ có: deployment READY, route HTTP 200, không log lỗi 30 phút, CI #174 xanh.
- 山 là bản vẽ lại Commons, chưa đối chiếu bản dập/ấn bản gốc; lệ thư thiếu (xem `HANZI_HISTORY_SOURCES.md`).
- Chưa kiểm 11 chữ còn lại: nguồn/giấy phép **chưa** nghiên cứu (R1-A).
- Gánh nặng bảo trì: mã đóng băng (M0 native, mnemonic-art workflows, handwriting adapter) vẫn chạy trong CI.

## 9. Đánh đổi

Đóng băng thay vì xóa: giữ tùy chọn tương lai, chấp nhận CI/mã dư. Nội dung nhúng trong mã: đơn giản, không migration, nhưng thêm chữ cần release. Chọn 12 chữ gọn thay vì phủ rộng: chất lượng nguồn/hình hơn số lượng.

## 10. R2 — HSK 3.0 Level 1 (khởi đầu triển khai)

Module tĩnh `apps/web/src/hsk/level1.ts` + màn hình `/library/hsk` (tab "HSK 3.0 · Cấp 1" trong Thư viện, vẫn sau đăng nhập). Không migration, không đổi auth/RLS; nội dung tách khỏi cá nhân hóa — chỉ nút "Thêm vào từ của tôi" dùng `addWord` hiện có (trùng được liên kết, không nhân đôi).

| Kho | Nguồn trong repo | Trạng thái |
|---|---|---|
| Chữ (246 nhận mặt) | `syllabusL1.ts` (bản chép của chủ dự án từ H_DG_1110.pdf, chưa tự đối chiếu PDF) | Có; module đo độ phủ so với danh sách này |
| Từ vựng cấp 1 | **Chưa có danh sách chính thức trong repo** | Thiếu — cần coordinator cung cấp nguồn chính xác |
| Ngữ pháp cấp 1 | **Chưa có danh sách chính thức trong repo** | Thiếu |

Nội dung hiện có: 8 bài gốc (từ, ghi chú ngữ pháp ngắn, câu mẫu, luyện chọn nghĩa), mọi chữ đều thuộc 246 chữ (có test). Độ phủ **một phần**, hiển thị trung thực trong UI. 246 hình gợi nhớ và R1 (12 chữ / 59 runtime) không đổi.

## 11. Cập nhật trạng thái 2026-12-09 (R4.1, chỉ bổ sung — không thay §1–§10)

Đối chiếu `main` @ `f884acf`: **R1** đã tích hợp 12 chữ / 3 chương / 60 stop review / 59 stop runtime; **R2** hiện có **42 bài, 304 từ**, 246/246 chữ nhận mặt xuất hiện trong từ vựng bài (§10 "8 bài gốc" và §8 "11 chữ chưa nghiên cứu" là trạng thái lịch sử); **R3** (TTS, nghe, UX bài học) đã vào `main`; nội dung chủ dự án báo QC thật R3.2.3/R3.2.4/R3.3 (thiếu metadata thiết bị). Danh sách từ vựng/ngữ pháp chính thức vẫn **chưa có** trong repo. Bằng chứng và cổng còn lại: `docs/R4_1_AUDIT_EVIDENCE.md`. V1 **chưa** được nghiệm thu.
