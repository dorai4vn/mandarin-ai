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
| 3 | 天 | https://commons.wikimedia.org/wiki/File:天-seal.svg | Triện kiểu Thuyết văn, **bản vẽ lại** (redraw); không ghi niên đại hiện vật | Sears permission và Sinica CC0 được trang nêu **riêng biệt** — chưa suy ra giấy phép SVG từ CC0 của Sinica | Sears s00004; Sinica 27.5929 | chưa ghi | Không suy niên đại. Mẫu truyền lại kiểu Thuyết văn, không phải hiện vật có niên đại. | Metadata đã xem (2026-12-02, ChatGPT); chờ P |
| 4 | 地 | https://commons.wikimedia.org/wiki/File:地-bronze.svg | Kim văn, cuối Tây Chu (theo metadata) | Public domain; nguồn Sinica CC0 | Sinica 34.E059 㝬簋 | Wargaz, 2018-04-18 | **CUHK không liệt kê ví dụ kim văn cho 地; cần xác nhận độc lập từ Sinica. Không suy ra liên tục với dạng hiện đại.** | Metadata đã xem; chờ P + xác nhận độc lập |
| 5 | 地 | https://commons.wikimedia.org/wiki/File:地-seal.svg | Triện kiểu Thuyết văn, **bản vẽ lại** (redraw); không ghi niên đại hiện vật | Sears permission và Sinica CC0 nêu **riêng biệt**, như #3 | Sears S10133; Sinica 27.5730 | chưa ghi | Không suy niên đại; không suy liên tục với dạng hiện đại. | Metadata đã xem (2026-12-02, ChatGPT); chờ P |
| 6 | 日 | https://commons.wikimedia.org/wiki/File:日-oracle.svg | Giáp cốt (Thương) | CC0 | Sinica 42.ED48 鐵180.2 合5216 | Wargaz, 2018-03-26 | — | Metadata đã xem; chờ P |
| 7 | 日 | https://commons.wikimedia.org/wiki/File:日-bronze.svg | Kim văn giữa Tây Chu | Trang CC0 | Sinica 32.EE8F 師虎簋; cũng Sears b09941 | AnonMoos, rev. 2011-03-01 | **Cần kiểm sự khớp chính xác giữa tệp và tham chiếu.** | Metadata đã xem; chờ P |
| 8 | 日 | https://commons.wikimedia.org/wiki/File:日-seal.svg | Triện Thuyết văn (mẫu truyền lại, **không phải hiện vật Tần có niên đại**) | Trang CC0 | Sinica 27.65E5; Sears s04780 | Wargaz, 2018-06-14 | — | Metadata đã xem; chờ P |
| 9 | 月 | https://commons.wikimedia.org/wiki/File:月-oracle.svg | Giáp cốt (Thương), 歷組 | CC0 | Sinica 42.EEB0 簠天1 合33694 | Wargaz, 2018-05-15 | — | Metadata đã xem; chờ P |
| 10 | 月 | https://commons.wikimedia.org/wiki/File:月-bronze.svg | **Không xác định / mâu thuẫn** | Thẻ public-domain ancient-script, kèm thông báo cho phép của Richard Sears | Văn bản nguồn b10357 nhưng comment bản sửa mới nhất b10286 | Chanueting, 2007-04-29 | **HOLD cho đến khi đối chiếu tham chiếu/niên đại.** | **HOLD** |
| 11 | 月 | https://commons.wikimedia.org/wiki/File:月-seal.svg | Triện (chưa xác định cụ thể) | Thẻ public-domain ancient-script, kèm thông báo cho phép của Sears | s04916 | Yug, 2021-10-26 (bản trước: VulpesVulpes42 từ Sinica, 2015-11-07) | **HOLD cho đến khi làm rõ nguồn/giấy phép của asset hiện tại.** | **HOLD** |
| 12 | 日 | https://commons.wikimedia.org/wiki/File:日-bigseal.svg | Kiểu Liushutong (六書通), bản vẽ lại; **không suy niên đại** | Sears agreement (theo trang) | Sears L25733 | chưa ghi | Nguồn gốc niên đại không rõ; chỉ xếp vị trí tương đối khi có nguồn. | Metadata đã xem (2026-12-02, ChatGPT); chờ P |
| 13 | 日 | https://commons.wikimedia.org/wiki/File:Character_Ri4_Cler.svg | Lệ thư kiểu Thanh, bản vẽ lại; **hiện vật cụ thể không rõ** | Khai báo public domain trên Commons | — | Lee Sau Dan (theo xem lịch sử tệp trước đó) | Không suy niên đại; nhãn redraw bắt buộc. | Metadata đã xem (2026-12-02, ChatGPT); chờ P |
| 14 | 月 | https://commons.wikimedia.org/wiki/File:Character_Yue4_Cler.svg | Lệ thư kiểu Thanh, bản vẽ lại; **hiện vật cụ thể không rõ** | Khai báo public domain trên Commons | — | Lee Sau Dan (theo xem lịch sử tệp trước đó) | Như #13. | Metadata đã xem (2026-12-02, ChatGPT); chờ P |

Tổng: 12 ứng viên có metadata đã xem (trong đó #1–#2, #6–#9 CC0; #4 PD/Sinica CC0; #3, #5, #12 theo Sears permission; #13–#14 PD khai báo), 2 HOLD (#10 月 kim văn, #11 月 triện — tuỳ chọn, có thể thay), 0 PENDING metadata. Không có byte nào được tải, không có hash. Cập nhật 2026-12-02: bổ sung #3, #5, #12, #13, #14.

(Dòng tổng cũ — 7 ứng viên, 2 HOLD, 2 PENDING — đã lỗi thời.) Tổng cũ: 7 ứng viên có metadata đã xem (6 CC0, 1 public domain/Sinica CC0), 2 HOLD (月 kim văn, 月 triện), 2 PENDING (天 triện, 地 triện).

## Quy tắc dòng thời gian linh hoạt (quyết định chủ dự án 2026-12-01, comment #issuecomment-7324017062; làm rõ tại comment kích hoạt run 46736099664, supersedes mọi diễn đạt hạn chế trước đó)
Thay thế ma trận giai đoạn cứng. Áp dụng cho cả 12 chữ.
- **Phạm vi tìm kiếm = TẤT CẢ dạng chữ/biến thể lịch sử có chứng cứ**, không phải danh sách loại chữ. Giáp cốt, kim văn, triện, lệ, khải, hành, thảo… chỉ là **ví dụ**. Hợp lệ thêm: biến thể theo vùng, theo thời kỳ, theo bia/minh văn cụ thể, bản thảo/văn bản khai quật, biến thể chính tả lịch sử và mọi dạng khác có nguồn đáng tin. Nhiều mẫu cùng một hệ chữ hoặc cùng thời kỳ được chấp nhận nếu khác biệt thị giác và hữu ích cho câu chuyện; không ngụ ý hậu duệ trực tiếp, không bịa thứ tự niên đại.
- **Theo dõi thiếu sót chỉ bằng "điểm dừng thị giác hữu ích có nguồn còn thiếu"**, không ghi khoảng trống theo tên loại chữ.
- **5 điểm dừng thị giác**: (1) dạng **cổ nhất có nguồn đáng tin** (không nhất thiết giáp cốt; nếu cổ nhất là kim văn hoặc muộn hơn thì bắt đầu từ đó); (2–4) **3 biến thể lịch sử chọn tự do**: khác biệt thị giác, nguồn đáng tin, xếp theo **niên đại thực của mẫu** khi biết; (5) **chữ chuẩn hiện đại**.
- Không bắt buộc bất kỳ chuỗi loại chữ cố định nào. Mọi dạng có chứng cứ đều hợp lệ nếu có nguồn và niên đại.
- Các hệ chữ **chồng lấn**; không ngụ ý tiến hoá trực tiếp/phả hệ, không tween, không niên đại giả. Thiếu một loại chữ cụ thể **không phải blocker**.
- Thiếu bằng chứng → **báo khoảng trống, không bịa**. Bản vẽ lại có nguồn phải gắn nhãn đúng (redraw), giữ ghi công/giấy phép/bất định; **hash SHA-256 asset thực sự đưa vào bản phát hành**. Không cần đối chiếu ảnh dập gốc cho mọi mẫu.
- Cờ HOLD/PENDING trên giai đoạn **tuỳ chọn** là **có thể thay thế**, không chặn nếu có lựa chọn hợp lệ khác. Đây là quyết định phạm vi, **không** hạ chuẩn nguồn gốc, bảo mật hay cổng release.

## Tiến độ 5 điểm dừng theo chữ (chỉ dùng bằng chứng M đã có; chưa chữ nào ready; "thiếu" = số điểm dừng thị giác hữu ích có nguồn, không phải loại chữ)
Ký hiệu: ✔M = có ứng viên metadata đã xem (chờ P); ⛔ = khoảng trống cần nghiên cứu; "Hiện đại" = chữ chuẩn (phông chữ app, không cần asset Commons; cần ghi giấy phép phông khi tích hợp).

| Chữ | Điểm 1 (cổ nhất có nguồn) | Trung gian (cần 3) | Điểm 5 | Có / cần |
|---|---|---|---|---|
| 天 | #1 giáp cốt ✔M (làm rõ Thương/Chu; **có thể thay** bằng #2 làm điểm đầu) | #2 kim văn cuối Thương ✔M; #3 triện kiểu Thuyết văn ✔M (redraw); ⛔ thiếu 1 điểm dừng | Hiện đại | 3 cổ + hiện đại = 4/5; thiếu 1 |
| 地 | #4 kim văn cuối Tây Chu ✔M (**điểm đầu hợp lệ**; cần xác nhận độc lập Sinica) | #5 triện kiểu Thuyết văn ✔M (redraw); ⛔ thiếu 2 điểm dừng | Hiện đại | 2 cổ + hiện đại = 3/5; thiếu 2 |
| 日 | #6 giáp cốt ✔M | Chọn 3 trong: #7 kim văn giữa Tây Chu (kiểm khớp), #8 triện Thuyết văn (mẫu truyền lại), #12 kiểu Liushutong (redraw, niên đại không rõ), #13 lệ thư kiểu Thanh (redraw, hiện vật không rõ) — **4 ứng viên cho 3 chỗ, không thiếu** | Hiện đại | 5/5 ứng viên (chưa ready); thiếu 0 |
| 月 | #9 giáp cốt ✔M | #14 lệ thư kiểu Thanh ✔M (redraw); #10, #11 HOLD (tuỳ chọn, có thể thay); ⛔ thiếu 2 điểm dừng (3 nếu bỏ #14) | Hiện đại | 2 cổ + hiện đại = 3/5; thiếu 2 |

Tổng thiếu điểm dừng hữu ích có nguồn: 天 1 + 地 2 + 日 0 + 月 2 = **5**, cộng xác nhận chữ chuẩn hiện đại (4 chữ).

Đề xuất chọn cho 日 (chờ duyệt thị giác): #6 → #7 → #8 → #13 → hiện đại; #12 là phương án dự phòng. Niên đại của #12 và #13 **không được suy ra**; vị trí trước khi có nguồn niên đại chỉ là tạm. Redraw phải gắn nhãn; Sinica CC0 (nguồn) **không** đồng nghĩa giấy phép SVG Sears.

Thứ tự theo niên đại thực của từng mẫu khi biết (với các mẫu hiện có: giáp cốt Thương → kim văn cuối Thương/Tây Chu → triện Thuyết văn là mẫu truyền lại, mốc muộn → hiện đại; chỉ là thứ tự của mẫu đang có, không phải khuôn bắt buộc). Thứ tự này là **thứ tự niên đại mẫu, không khẳng định mẫu này sinh ra mẫu kia**.

### Khoảng trống cụ thể cho ChatGPT/chủ dự án (Claude không có network, không tự tra)
1. 天: làm rõ giáp cốt #1 là Thương hay Chu (chú thích vs mô tả); 1 biến thể lịch sử có nguồn (bất kể loại chữ) với URL tệp, giấy phép, người tạo, tham chiếu.
2. 地: xác nhận độc lập kim văn #4 (Sinica 34.E059 㝬簋); 2 biến thể lịch sử nữa (nguồn đáng tin, bất kể loại chữ/vùng/thời kỳ). Giáp cốt **không** cần.
3. 日: kiểm khớp tệp–tham chiếu cho #7; niên đại/nguồn cho #12 và #13 nếu muốn xếp thứ tự; (không thiếu điểm dừng).
4. 月: 2 biến thể lịch sử nữa (ưu tiên mẫu không dính HOLD); hoặc đối chiếu b10357/b10286 (#10) và giấy phép hiện tại của #11 nếu muốn dùng lại.
5. Cả 4: nguồn/giấy phép chữ chuẩn hiện đại (phông dự định dùng trong app) — xác nhận.

## Bản nháp câu chuyện tiếng Việt (DRAFT — chưa duyệt, chưa phát hành)
Diễn giải từ CUHK (M); không sao chép nguyên văn. Mọi câu cần ghi nguồn khi lên UI. Chưa kiểm đối chiếu với tác phẩm học thuật gốc.

**日 (rì) — mặt trời, ngày.** Chữ 日 vẽ lại mặt trời. Khi khắc lên xương hay đồng, vòng tròn có thể thành hình tròn hoặc hơi vuông vì dễ khắc. Nét ở giữa giúp phân biệt với một ô khung rỗng. Từ "mặt trời" mở rộng thành "ngày". *Nguồn: CUHK (日).*

**月 (yuè) — mặt trăng, tháng.** 月 lấy hình trăng lưỡi liềm hoặc bán nguyệt. Trăng tròn khuyết theo chu kỳ, nên chữ còn chỉ "tháng". Ở dạng cổ, 月 và 夕 (buổi tối) có thể trông giống nhau; sự phân biệt rõ rệt đến muộn hơn. *Nguồn: CUHK (月).*

**天 (tiān) — trời.** Theo CUHK, 天 cổ vẽ một người đứng thẳng nhìn chính diện, đầu được làm nổi bật; về sau nghĩa mở rộng sang "trời, bên trên". Nét ở phần đầu sau này được giản hoá. Đây là một cách giải; còn tranh luận, không phải đồng thuận tuyệt đối. *Nguồn: CUHK (天).*

**地 (dì) — đất.** 地 là chữ hình thanh: bộ 土 (đất) gợi nghĩa, 也 gợi âm (theo Thuyết văn). Chữ này đối với 天 — trời trên, đất dưới. Không nên kể 地 như một bức tranh vẽ lại mặt đất. *Nguồn: CUHK (地), phân tích Thuyết văn như CUHK nêu.*

## Tiêu chí QC cho điểm dừng (cập nhật theo quy tắc linh hoạt)
Một chữ chỉ "ready" khi: (a) đủ 5 điểm dừng thị giác (đầu = dạng cổ nhất có nguồn đáng tin; 3 biến thể lịch sử chọn tự do, có thể cùng hệ chữ/thời kỳ nếu khác biệt thị giác và hữu ích; cuối = chữ chuẩn hiện đại) hoặc chủ dự án chấp nhận rõ số điểm ít hơn kèm lý do; (b) mỗi điểm có URL tệp riêng, người tạo, tham chiếu gốc khi kiểm được, giấy phép, niên đại/giai đoạn rộng, nhãn redraw, bất định; (c) asset đưa vào bản phát hành đã tải trong bước được phép và có **SHA-256**; (d) không tween, không ngụ ý tiến hoá trực tiếp; (e) thứ tự theo niên đại mẫu; (f) câu chuyện đối chiếu nguồn học thuật gốc và chủ dự án duyệt thị giác/nội dung. HOLD/PENDING trên điểm tuỳ chọn không chặn nếu đã có thay thế hợp lệ; điểm đầu và điểm hiện đại luôn bắt buộc.

## Cổng còn lại trước khi "ready"
1. Bổ sung khoảng trống ở trên (ChatGPT/chủ dự án cung cấp bằng chứng).
2. Tải byte asset được chọn trong bước được phép, tính SHA-256 (chưa làm).
3. Xác nhận độc lập cho 地 kim văn; làm rõ Thương/Chu của 天 giáp cốt; kiểm khớp 日 kim văn.
4. Đọc tài liệu học thuật gốc (Thuyết văn, v.v.) cho câu chuyện.
5. Duyệt thị giác và nội dung bởi chủ dự án. A4 (tranh minh hoạ) tách riêng, chưa làm.

## Không thực hiện
A2/A3/A4, UI, mã, migration, API trả phí, deploy, M4, chương khác.
