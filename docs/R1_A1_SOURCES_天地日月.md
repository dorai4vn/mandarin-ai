# R1-A1 — Nghiên cứu nguồn: 天 地 日 月 (nhóm Thiên địa)

Ngày: 2026-12-01 · Phạm vi: chỉ 4 chữ này · Mức: **docs, không mã, không tải tệp**.

## Trạng thái bằng chứng (đọc trước)
- **Phiên Claude không có network** (WebSearch/WebFetch bị tắt trong workflow, không vượt rào). Claude **không** tự mở nguồn nào.
- Bằng chứng dưới đây do **ChatGPT/chủ dự án cung cấp** (comment #issuecomment-7323577166, 2026-12-01): đã mở **trang mục từ CUHK** và **trang tệp Wikimedia Commons**. Đó là **metadata trang đã được xem**, **không phải** byte SVG gốc: **chưa tải tệp, chưa có SHA-256, chưa đối chiếu với ảnh dập/bản gốc**, chưa duyệt hình ảnh.
- Tên người sửa gần nhất trên Commons **không nhất thiết là người tạo gốc**. Tham chiếu nguồn (Sinica, Sears…) là **như Commons ghi**, chưa kiểm độc lập.
- Niên đại là **giai đoạn rộng, không phải ngày chính xác**.
- **Không chữ nào "ready" hay "verified đầy đủ".** Đây không phải asset sẵn phát hành.

Hai mức dùng trong tài liệu:
- **Metadata trang đã xem (M)**: do ChatGPT báo đã mở trang.
- **Bằng chứng/asset gốc chờ (P)**: byte tệp, hash, đối chiếu bản gốc, duyệt thị giác — chưa làm.

## Bằng chứng trong repo
Chỉ có dữ liệu lịch sử cho 山 (`apps/web/src/hanzi/data.ts`); không có dữ liệu cho 天/地/日/月. Tái dùng được mô hình dữ liệu (stage: nhãn, niên đại, `sourceUrl`, giấy phép, người vẽ, SHA-256).

## Nguồn tường thuật: CUHK (M)
| Chữ | URL | Nội dung CUHK (diễn giải) |
|---|---|---|
| 天 | https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=%E5%A4%A9 | Hình người đứng thẳng nhìn chính diện, nhấn mạnh đầu; sau mở rộng nghĩa thành trời/độ cao. Nét trên về sau được giản hoá. Cách giải còn tranh luận — **không trình bày như đồng thuận chung**. |
| 地 | https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=%E5%9C%B0 | Đất/mặt đất, đối với 天. Thuyết văn phân tích: 土 chỉ nghĩa, 也 chỉ âm. **Không gọi là tượng hình; không bịa dạng giáp cốt.** |
| 日 | https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=%E6%97%A5 | Vẽ mặt trời; khi khắc có thể tròn hoặc góc cạnh; nét giữa phân biệt với ô khung rỗng; nghĩa mặt trời/ngày. |
| 月 | https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=%E6%9C%88 | Trăng lưỡi liềm/bán nguyệt; theo chu kỳ trăng → tháng. Dạng sớm của 月 và 夕 chồng lấn; phân biệt xuất hiện về sau. |

## Sổ đăng ký tệp ứng viên (Commons, M — không phải asset đã duyệt)
| # | Chữ | Trang tệp | Giai đoạn (theo Commons) | Giấy phép (theo trang) | Tham chiếu như Commons ghi | Người sửa gần nhất (≠ tác giả gốc) | Ghi chú / bất định | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| 1 | 天 | https://commons.wikimedia.org/wiki/File:天-oracle.svg | Giáp cốt (Thương, theo mô tả) | CC0 / public domain | Sinica 41.E045 乙6390 合22103 午組 | Remsense, rev. 2024-05-10 | **Chú thích tệp ghi Chu, mô tả ghi Thương — mâu thuẫn, cần làm rõ.** | Metadata đã xem; chờ P |
| 2 | 天 | https://commons.wikimedia.org/wiki/File:天-bronze-shang.svg | Kim văn cuối Thương | CC0 / public domain | Sinica 31.E038 天父辛卣 | 沈澄心, revert 2022-03-10 | — | Metadata đã xem; chờ P |
| 3 | 天 | File:天-seal (trang tồn tại) | — | — | — | — | **Lấy metadata thất bại.** Không ghi giai đoạn. | **PENDING** |
| 4 | 地 | https://commons.wikimedia.org/wiki/File:地-bronze.svg | Kim văn, cuối Tây Chu (theo metadata) | Public domain; nguồn Sinica CC0 | Sinica 34.E059 㝬簋 | Wargaz, 2018-04-18 | **CUHK không liệt kê ví dụ kim văn cho 地; cần xác nhận độc lập từ Sinica. Không suy ra liên tục với dạng hiện đại.** | Metadata đã xem; chờ P + xác nhận độc lập |
| 5 | 地 | File:地-seal | — | — | — | — | **Lấy metadata thất bại.** Không ghi giai đoạn. | **PENDING** |
| 6 | 日 | https://commons.wikimedia.org/wiki/File:日-oracle.svg | Giáp cốt (Thương) | CC0 | Sinica 42.ED48 鐵180.2 合5216 | Wargaz, 2018-03-26 | — | Metadata đã xem; chờ P |
| 7 | 日 | https://commons.wikimedia.org/wiki/File:日-bronze.svg | Kim văn giữa Tây Chu | Trang CC0 | Sinica 32.EE8F 師虎簋; cũng Sears b09941 | AnonMoos, rev. 2011-03-01 | **Cần kiểm sự khớp chính xác giữa tệp và tham chiếu.** | Metadata đã xem; chờ P |
| 8 | 日 | https://commons.wikimedia.org/wiki/File:日-seal.svg | Triện Thuyết văn (mẫu truyền lại, **không phải hiện vật Tần có niên đại**) | Trang CC0 | Sinica 27.65E5; Sears s04780 | Wargaz, 2018-06-14 | — | Metadata đã xem; chờ P |
| 9 | 月 | https://commons.wikimedia.org/wiki/File:月-oracle.svg | Giáp cốt (Thương), 歷組 | CC0 | Sinica 42.EEB0 簠天1 合33694 | Wargaz, 2018-05-15 | — | Metadata đã xem; chờ P |
| 10 | 月 | https://commons.wikimedia.org/wiki/File:月-bronze.svg | **Không xác định / mâu thuẫn** | Thẻ public-domain ancient-script, kèm thông báo cho phép của Richard Sears | Văn bản nguồn b10357 nhưng comment bản sửa mới nhất b10286 | Chanueting, 2007-04-29 | **HOLD cho đến khi đối chiếu tham chiếu/niên đại.** | **HOLD** |
| 11 | 月 | https://commons.wikimedia.org/wiki/File:月-seal.svg | Triện (chưa xác định cụ thể) | Thẻ public-domain ancient-script, kèm thông báo cho phép của Sears | s04916 | Yug, 2021-10-26 (bản trước: VulpesVulpes42 từ Sinica, 2015-11-07) | **HOLD cho đến khi làm rõ nguồn/giấy phép của asset hiện tại.** | **HOLD** |

Tổng: 7 ứng viên có metadata đã xem (6 CC0, 1 public domain/Sinica CC0), 2 HOLD (月 kim văn, 月 triện), 2 PENDING (天 triện, 地 triện).

## Giai đoạn theo chữ (chỉ giai đoạn có ứng viên; không nội suy)
| Chữ | Giáp cốt | Kim văn | Triện | Lệ/Khải |
|---|---|---|---|---|
| 天 | #1 (mâu thuẫn Thương/Chu cần làm rõ) | #2 (cuối Thương) | PENDING | chưa nghiên cứu |
| 地 | **không có ứng viên — để thiếu, hiển thị rõ** | #4 (cuối Tây Chu, cần xác nhận) | PENDING | chưa nghiên cứu |
| 日 | #6 | #7 (cần kiểm khớp) | #8 | chưa nghiên cứu |
| 月 | #9 | HOLD (#10) | HOLD (#11) | chưa nghiên cứu |

Quy tắc: không tween, không ngụ ý tiến hoá chưa có tài liệu; giai đoạn thiếu hiển thị là thiếu, như lệ thư của 山.

## Bản nháp câu chuyện tiếng Việt (DRAFT — chưa duyệt, chưa phát hành)
Diễn giải từ CUHK (M); không sao chép nguyên văn. Mọi câu cần ghi nguồn khi lên UI. Chưa kiểm đối chiếu với tác phẩm học thuật gốc.

**日 (rì) — mặt trời, ngày.** Chữ 日 vẽ lại mặt trời. Khi khắc lên xương hay đồng, vòng tròn có thể thành hình tròn hoặc hơi vuông vì dễ khắc. Nét ở giữa giúp phân biệt với một ô khung rỗng. Từ "mặt trời" mở rộng thành "ngày". *Nguồn: CUHK (日).*

**月 (yuè) — mặt trăng, tháng.** 月 lấy hình trăng lưỡi liềm hoặc bán nguyệt. Trăng tròn khuyết theo chu kỳ, nên chữ còn chỉ "tháng". Ở dạng cổ, 月 và 夕 (buổi tối) có thể trông giống nhau; sự phân biệt rõ rệt đến muộn hơn. *Nguồn: CUHK (月).*

**天 (tiān) — trời.** Theo CUHK, 天 cổ vẽ một người đứng thẳng nhìn chính diện, đầu được làm nổi bật; về sau nghĩa mở rộng sang "trời, bên trên". Nét ở phần đầu sau này được giản hoá. Đây là một cách giải; còn tranh luận, không phải đồng thuận tuyệt đối. *Nguồn: CUHK (天).*

**地 (dì) — đất.** 地 là chữ hình thanh: bộ 土 (đất) gợi nghĩa, 也 gợi âm (theo Thuyết văn). Chữ này đối với 天 — trời trên, đất dưới. Không nên kể 地 như một bức tranh vẽ lại mặt đất. *Nguồn: CUHK (地), phân tích Thuyết văn như CUHK nêu.*

## Cổng còn lại trước khi "ready"
1. Tải byte từng tệp trong bước được phép, tính SHA-256 (chưa làm).
2. Đối chiếu tệp với tham chiếu gốc (Sinica/Sears); xác nhận 地 kim văn độc lập; làm rõ mâu thuẫn Thương/Chu của 天 giáp cốt; kiểm khớp 日 kim văn.
3. Giải quyết HOLD (月 kim văn, 月 triện); lấy metadata 天 triện, 地 triện.
4. Đọc tài liệu học thuật gốc (Thuyết văn, v.v.) cho câu chuyện.
5. Duyệt thị giác và nội dung bởi chủ dự án. A4 (tranh minh hoạ) tách riêng, chưa làm.

## Không thực hiện
A2/A3/A4, UI, mã, migration, API trả phí, deploy, M4, chương khác.
