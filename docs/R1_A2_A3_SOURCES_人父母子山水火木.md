# R1-A2/A3 — Nguồn & nội dung nháp: 人 父 母 子 / 山 水 火 木

Trạng thái: **CHECKPOINT NHÁP — không có chữ nào READY.** Không dữ liệu nào được nối vào UI (`chapter01.ts` không đổi).
Phạm vi 12 chữ giữ nguyên. Ngày: 2026-12-03. Tiếp nối nhánh `87c983c`.

## 1. Tải tệp (Commons `Special:FilePath`, mỗi tệp 1 lần, UA ghi rõ)
Đã tải HTTP 200 (9 tệp, bytes nguyên bản, lưu ở `docs/artifacts/r1a2-staging/` — **không** nằm trong `public/`, không được phục vụ; hash trong `SHA256SUMS.txt`):
| Chữ | Tệp (File:…) | Ghi chú kiểm tra cục bộ |
|---|---|---|
| 人 | 人-oracle / 人-bronze / 人-seal / 人-bigseal / 人-silk `.svg` | không script/foreignObject/href ngoài; viewBox 300×300 |
| 父 | 父-oracle / 父-bronze / 父-seal / 父-bigseal `.svg` | như trên |
Giá trị SHA-256 thực của các tệp trên: xem `SHA256SUMS.txt`.

**Dừng ở HTTP 429** khi tải `父-silk.svg` (cũng là lần thử thứ 10 trong lô). Theo quy định: không thử lại, không vòng lặp. Chưa tải: toàn bộ 母 子 山 水 火 木 (山: chỉ thử `山-oracle.svg` ở bước thăm dò, 200/1837 B, chưa lưu vào repo; bản 山 pilot trong `docs/HANZI_HISTORY_SOURCES.md` chỉ có hash, repo không chứa byte).

## 2. Chưa giải quyết (cần ChatGPT/chủ sở hữu hoặc lần chạy sau khi hết giới hạn)
1. **Giấy phép / người đóng góp / tham chiếu gốc từng tệp trên** — chưa mở trang tệp hay API (tránh thêm yêu cầu sau 429). Mặc định: *unresolved → loại khỏi phát hành*.
2. Tên tệp Commons là suy từ quy ước `<chữ>-<oracle|bronze|seal|bigseal|silk>.svg`; **chưa xác nhận tệp đúng là mẫu mong muốn** (chỉ biết tồn tại). Chưa có kiểm tra thị giác.
3. Chưa tải: 母 子 山 水 火 木 (cần các tên tương tự + `Character_*_Cler.svg`, v.v.; tìm theo trang danh mục Commons, không giả định).
4. Văn bản CUHK (https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=<chữ>) cho cả 8 chữ **chưa mở** — các truyện dưới đây là NHÁP.
5. Dạng hiện đại: dùng phông app như chương 01; giấy phép phông nằm trong danh sách phát hành.

## 3. Truyện nháp tiếng Việt (CHƯA có nguồn đã mở — không đưa vào UI)
Mỗi truyện là cách giải thích phổ biến, ghi rõ “theo một cách giải thích”; cần đối chiếu CUHK trước khi duyệt.
- **人 rén — người**: dạng cổ thường được giải thích là hình người nhìn nghiêng, hơi cúi, thấy một cánh tay và đôi chân.
- **父 fù — cha**: thường được giải thích là bàn tay cầm một vật (rìu/gậy); nghĩa “cha” là phần phái sinh; ý nghĩa vật cầm còn tranh luận.
- **母 mǔ — mẹ**: thường giải thích là hình người phụ nữ ngồi quỳ, hai chấm nhấn mạnh ngực (liên hệ nuôi con); liên hệ với 女 cần nguồn.
- **子 zǐ — con**: thường giải thích là hình đứa trẻ có đầu lớn, tay giơ lên; ở một số dạng cổ còn dùng chỉ “ngôi/tước”. Cần nguồn.
- **山 shān — núi**: ba đỉnh núi (theo pilot đã có trong `HANZI_HISTORY_SOURCES.md`).
- **水 shuǐ — nước**: dòng nước chảy với các chấm/nét nước bắn; nguồn cần mở.
- **火 huǒ — lửa**: ngọn lửa bùng lên; nguồn cần mở.
- **木 mù — cây**: thân, cành và rễ; nguồn cần mở.
Không có mốc niên đại nào được khẳng định ở đây; các dạng không ngụ ý tiến hoá trực tiếp.

## 4. Đếm thực tế
- Glyph mới tải về (staging): **9** (人 5, 父 4) · đủ 5 điểm dừng ứng viên: **0/8 chữ đã xác nhận** (人 có 5 ứng viên + hiện đại = dư; 父 có 4 + hiện đại = 5, đều chưa duyệt).
- Điểm dừng hiển thị sẵn sàng: 0/40.

## 5. Bước tiếp
Chạy lại sau khi hết giới hạn tốc độ: (a) 1 truy vấn API Commons theo lô tiêu đề để lấy tác giả/giấy phép/SHA1; (b) tải 母 子 山 水 火 木 mỗi tệp 1 lần; (c) mở CUHK 8 mục; (d) rồi mới viết `chapter02/03.ts`. Giữ nguyên các mục phát hành của chương 01 (quyền chưa duyệt, WebKit chưa chạy).

## 6. Cập nhật 2026-12-03 (lô “practical preview”, tiếp nối `df929f2`)
- **Kiểm tra 9 SVG staging (人 5, 父 4)**: SHA-256 khớp `SHA256SUMS.txt`; mỗi tệp có 1 `<path>` thật; không script/foreignObject/image/style/use/href ngoài. 3 tệp potrace 父 (`bronze`, `seal`, `bigseal`) có DOCTYPE W3C (không tải tài nguyên). Đã render thật bằng Chromium: đều có hình; `父-bigseal` nhìn khác hẳn → ghi rõ là chưa xác nhận.
- **Chọn 4 ứng viên/chữ + hiện đại**: 人 = oracle, bronze, seal, bigseal (loại `silk`, gần giống bronze/oracle); 父 = oracle, bronze, seal, bigseal. Không ngụ ý niên đại/phái sinh; nhãn chỉ “theo tên tệp”.
- **Giấy phép chưa xác nhận → tệp KHÔNG vào `public/`**; dữ liệu `chapter02.ts` trỏ tới `/hanzi-discovery-private/…` (không tồn tại khi chạy app → ô “Tệp riêng, không phục vụ công khai”). E2E phục vụ byte staging qua `page.route` để chụp ảnh: `docs/artifacts/r1a2-chapter02-qc/`.
- **Lô 母/子 (2 tệp, mỗi tệp 1 yêu cầu, HTTP 200 cuối chuỗi redirect, không 429)**: `母-oracle.svg` SHA-256 `15aeb4fb…ed289`, `子-oracle.svg` `1b07c06b…97e38` (đủ trong `SHA256SUMS.txt`). XML an toàn (母 có 2 `<text>` rỗng vô hại). Render thật: có hình khớp mô tả (母 có hai chấm; 子 đầu lớn). Mới 1 tệp/chữ → **chưa đủ 5 stop**, chưa đưa vào `chapter02.ts`. Giấy phép/người đóng góp chưa xác nhận.
- **Còn thiếu**: giấy phép/tác giả/tham chiếu từng tệp (API Commons theo lô); thêm ≥3 mẫu cho 母 子; 山 水 火 木 chưa tải; CUHK cho 8 chữ chưa mở (truyện vẫn NHÁP); `父-silk` bỏ theo chỉ đạo.
