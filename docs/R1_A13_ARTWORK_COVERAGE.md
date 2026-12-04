# R1-A13 — Artwork coverage & creative briefs (Hanzi Discovery, 12 chữ)

Lớp tranh minh hoạ **tách biệt** khỏi lớp bằng chứng chữ cổ (xem `apps/web/src/hanzi/discovery/artwork.ts`).
Chỉ dùng tranh đã có trong repo (`apps/web/public/mnemonic-candidates/`, do pipeline tranh của dự án tạo, SHA-256 do
`artworkCandidates.test.ts` kiểm). Không tạo tranh mới, không gọi API trả phí. Mọi tranh vẫn là **ứng viên**, chờ chủ dự án duyệt.

| Chữ | Loại | Tệp | Ghi chú |
|---|---|---|---|
| 天 | exact | tian-sky.webp | bầu trời rạng đông |
| 地 | **none** | — | chưa có tranh; xem brief bên dưới |
| 日 | exact | ri-sun.webp | |
| 月 | exact | yue-moon.webp | |
| 人 | exact | ren-person.webp | |
| 父 | related | ba-dad.webp | tranh của 爸, không phải 父 |
| 母 | related | ma-mom.webp | tranh của 妈, không phải 母 |
| 子 | exact | zi-child.webp | |
| 山 | exact | shan-mountain.webp | |
| 水 | exact | shui-water.webp | |
| 火 | exact | huo-fire.webp | |
| 木 | exact | mu-tree.webp | |

Phủ: 9 exact + 2 related + 1 thiếu (地) = 11/12 có tranh.

## Creative briefs cho tranh còn thiếu / yếu (để chủ dự án giao hoạ sĩ hoặc công cụ đã được duyệt)

Phong cách chung: cùng tông với bộ tranh gợi nhớ hiện có (tranh minh hoạ ấm, không chữ, tỉ lệ 4:3, nền không quá
tối để chạy được cả light/dark). Không vẽ chữ Hán trong tranh; không dùng tranh làm bằng chứng lịch sử.

- **地 (đất)** — ưu tiên cao. Cảnh đồng ruộng/đất canh tác nhìn từ thấp, đường chân trời thấp, bầu trời hé (gợi đối ứng 天).
  Tránh núi (trùng 山) và nước. Tên tệp đề xuất: `di-earth.webp` (đã được lập kế hoạch, chưa có).
- **父 (cha)** — tranh riêng cho 父 thay vì 爸: người đàn ông cầm công cụ/rìu nhỏ hoặc dạy việc, gợi nghĩa gốc "tay cầm vật".
  Chỉ làm nếu nguồn nghĩa gốc được xác nhận (xem trạng thái truyện, nháp).
- **母 (mẹ)** — tranh riêng cho 母: người mẹ bế/ôm con. Tránh trùng cảnh với `ma-mom.webp` nếu muốn phân biệt 妈.

## Trạng thái truyện
- Chương 01: truyện dựa trên mục CUHK đã được ChatGPT mở (ghi trong issue #45); chưa có đối chiếu độc lập thêm.
- Chương 02/03: **bản nháp**, `storySource` ghi rõ "chưa đối chiếu CUHK". Phiên này không có quyền truy cập mạng/WebFetch
  nên không xác minh thêm; không thêm sự kiện mới.
