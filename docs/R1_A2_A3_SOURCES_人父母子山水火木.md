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

## Cập nhật 2026-12-03 — lô 母/子 (6 tệp, mỗi tệp 1 yêu cầu `Special:FilePath`, tất cả HTTP 200, không 429/403)
- Đã tải (byte gốc giữ nguyên trong `docs/artifacts/r1a2-staging/`, SHA-256 đầy đủ trong `SHA256SUMS.txt`): `母-bronze` (3ea41df3…), `母-seal` (a6a2136c…), `母-bigseal` (0cc98ea3…), `子-bronze` (8b3323fd…), `子-seal` (73b3a9aa…), `子-bigseal` (ce195cc0…).
- **DOCTYPE**: 3 tệp 母-* có `<!DOCTYPE … "http://www.w3.org/TR/2001/REC-SVG-20010904/DTD/svg10.dtd">` (DTD ngoài). Byte gốc không sửa; harness phục vụ bản đã bỏ DOCTYPE (`sanitizeStagedSvg`), và từ chối DOCTYPE có internal subset / ENTITY / script / foreignObject / image / style / use / on*=. Unit test phủ cả hai đường.
- 子-* (Inkscape) có khối `<metadata>` RDF với URL tham chiếu (không được tải khi hiển thị qua `<img>`); không có nội dung chủ động.
- **Cờ nhìn bằng mắt**: `母-bronze.svg` hiển thị như một hình lượn cong KHÔNG giống 母 → nghi sai tệp/khác dạng; cần đối chiếu trang Commons (ChatGPT/chủ dự án). Các tệp còn lại trông hợp lý nhưng chưa đối chiếu nguồn.
- Giấy phép/người đóng góp/tham chiếu gốc của cả 16 tệp: **chưa xác nhận** → chỉ ở kho riêng + harness test, không vào `public/`, không phát hành.
- Chương 02 hiện: 人 4 + 父 4 + 母 4 + 子 4 mẫu ứng viên riêng (16) + 4 chữ hiện đại = 20 điểm dừng. Còn thiếu: giấy phép/đối chiếu từng tệp; xác nhận hoặc thay `母-bronze`; nguồn CUHK cho truyện 人/父/母/子 (truyện còn là nháp).

## R1-A3 lô 1 (2026-12-03) — 山 水
- Tải 8/8 tệp từ `Special:FilePath` (mỗi tệp 1 lần, HTTP 200, không 429/403): `山-{oracle,bronze,seal,bigseal}.svg`, `水-{oracle,bronze,seal,bigseal}.svg`. Lưu riêng tại `docs/artifacts/r1a3-staging/` (byte nguyên bản, SHA-256 trong `SHA256SUMS.txt`), KHÔNG vào `public/`.
- Kiểm XML: không DOCTYPE, không script/foreignObject/image/style/use/entity; mỗi tệp 1 `<path>` thật. Tệp không chứa siêu dữ liệu giấy phép → giấy phép/người vẽ/tham chiếu từng tệp **chưa xác nhận** (riêng 山 oracle/bronze/seal trùng byte với pilot M3.5 trong `data.ts`, nhãn Commons public domain, chưa xác minh lại).
- `山-bigseal` ghi trong pilot là bản chép Liushutong, không phải chứng cứ nguyên thủy.
- Dữ liệu: `apps/web/src/hanzi/discovery/chapter03.ts`; lab `?chapter=03`; ảnh QC `docs/artifacts/r1a3-chapter03-qc/`.
- Chưa làm: 火 木 (lô sau); CUHK cho 山 水 chưa mở (truyện vẫn NHÁP); 母-bronze chưa thay (chưa có nguồn thay thế chính xác trong lô này).

## Cập nhật 2026-12-03 — lô 火/木 (8 tệp, mỗi tệp 1 yêu cầu `Special:FilePath`, tất cả HTTP 200, không 429/403)
- Tải 8/8: `火-{oracle,bronze,seal,bigseal}.svg`, `木-{oracle,bronze,seal,bigseal}.svg` → `docs/artifacts/r1a3-staging/` (byte nguyên bản; SHA-256 trong `SHA256SUMS.txt`, 16 dòng). KHÔNG vào `public/`; ngân sách tải của lô đã dùng hết.
- `火-bigseal.svg` (CorelDRAW) có khối `<style>.fil0{fill:black}</style>`; bộ lọc `sanitizeStagedSvg` được siết lại chỉ cho phép đúng mẫu `.cls{fill:black}` (có test từ chối style khác).
- `火-bronze.svg` chứa phần tô xám `#bababa` ngay trong byte gốc và hình khác thường → đánh dấu NGHI VẤN, như 母-bronze; chưa đối chiếu nguồn.
- Giấy phép/người đóng góp/tham chiếu gốc của cả 8 tệp: CHƯA xác nhận → riêng tư, loại khỏi phát hành. Truyện 火/木 là NHÁP (chưa mở CUHK).
- Sửa phiên âm hash 山-seal trong `docs/HANZI_HISTORY_SOURCES.md`: đúng là `6a9bc5e4…dff86` (đã khớp byte thực và hash pilot trong `data.ts`; test đối chiếu).
- Chương 03 giờ đủ 4 chữ × 5 điểm = 20 điểm; tổng review: 3 chương, 12 chữ, 60 điểm. Ảnh QC: `docs/artifacts/r1a3-chapter03-qc/` (Chromium mobile/desktop, sáng/tối, 山 水 火 木).
