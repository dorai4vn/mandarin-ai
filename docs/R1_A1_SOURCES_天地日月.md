# R1-A1 — Nghiên cứu nguồn: 天 地 日 月 (nhóm Thiên địa)

Ngày: 2026-12-01 · Phạm vi: chỉ 4 chữ này · Mức: **docs, không mã, không tải tệp**.

## Giới hạn phiên này (nói thẳng)
WebSearch/WebFetch bị tắt trong workflow; **không có nguồn bên ngoài nào được mở/kiểm tra**. Theo chỉ đạo, không vượt rào. Vì vậy **không chữ nào đạt trạng thái "verified/ready"**. Mọi tệp/URL dưới đây là *ứng viên chưa xác minh* (suy từ quy ước đặt tên của 3 tệp 山 đã kiểm ngày 2026-11-26 trong `HANZI_HISTORY_SOURCES.md`); chưa chắc tồn tại, chưa biết giấy phép. Chưa có hash vì chưa tải tệp nào.

## Bằng chứng trong repo
Repo chỉ có dữ liệu lịch sử cho 山 (`apps/web/src/hanzi/data.ts`). Không có dữ liệu nào cho 天/地/日/月. Không có gì để tái dùng ngoài mô hình dữ liệu (stage: nhãn, niên đại, `sourceUrl`, giấy phép, người vẽ, SHA-256).

## Ma trận
| Chữ | Pinyin | Nghĩa | Gợi ý cách kể (CHƯA xác minh nguồn) | Ứng viên nguồn (CHƯA mở) | Giai đoạn đã chứng thực | Trạng thái |
|---|---|---|---|---|---|---|
| 日 | rì | mặt trời, ngày | Tượng hình: vòng tròn có điểm/vạch trong; dạng giáp cốt thường hơi vuông | Commons `File:日-oracle.svg`, `日-bronze.svg`, `日-seal.svg` (suy theo mẫu 山) | Chưa có | **PENDING — chưa kiểm** |
| 月 | yuè | mặt trăng, tháng | Tượng hình trăng khuyết; nét trong thường nhầm với 夕 ở cổ văn — cần nguồn để phân biệt | Tương tự `月-oracle/bronze/seal.svg` | Chưa có | **PENDING — chưa kiểm** |
| 天 | tiān | trời | Thường giải thích là người (大) nhấn mạnh đầu/đỉnh; **không ép thành tượng hình mặt trời/bầu trời**; có nhiều cách giải, cần trích học thuật | Commons tương tự; tham chiếu Thuyết văn giải tự (chưa mở) | Chưa có | **PENDING — cần thận trọng** |
| 地 | dì | đất | Hình thanh (bộ 土 + thanh 也), dạng tiểu triện khác khải; **không ép tượng hình**; dạng cổ hơn (giáp/kim) có thể không có hoặc khác cấu tạo — **không bịa giai đoạn** | Chưa xác định tệp; có thể chỉ có triện/khải | Chưa có | **PENDING — có thể thiếu giai đoạn** |

Cột "gợi ý cách kể" là kiến thức chung của người soạn, **không phải kết quả kiểm nguồn**; không dùng làm nội dung hiển thị cho đến khi có trích dẫn.

## Việc cần bước riêng (ChatGPT/chủ dự án cung cấp bằng chứng đã duyệt)
Cho mỗi chữ: URL tệp chính xác, người tạo, giấy phép (nhãn Commons + trang tệp), tham chiếu gốc (vd. 合集/Thuyết văn nếu ghi trên trang tệp), niên đại + độ bất định, SHA-256 nếu tải. Nếu không có tệp có nguồn rõ cho một giai đoạn → để **thiếu và hiển thị rõ** như lệ thư của 山; không nội suy/tween.

## Không thực hiện
A2/A3/A4, UI, mã, migration, API trả phí, deploy, M4.
