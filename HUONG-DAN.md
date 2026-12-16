# Sổ Hàng Quận 9 — Hướng dẫn cài đặt

App chạy trên trình duyệt điện thoại, cài ra màn hình chính như app thật.
- Bản đồ: miễn phí có ảnh vệ tinh, hoặc Google Maps nếu có khóa.
- Dữ liệu: lưu trên Firebase của Google, đồng bộ điện thoại và máy tính, mất sóng vẫn ghi được.

Anh cần làm 3 việc, mỗi việc khoảng 10 phút.

## 1. Tạo Firebase (nơi lưu dữ liệu và ảnh)

1. Vào https://console.firebase.google.com, đăng nhập Gmail của anh, bấm **Create a project**.
2. Đặt tên `sohang-q9`. Phần Google Analytics chọn tắt.
3. Ở menu trái chọn **Build → Authentication → Get started**, rồi **Sign-in method → Google → Enable → Save**.
4. Chọn **Build → Firestore Database → Create database**:
   - Vị trí chọn `asia-southeast1` (Singapore).
   - Chọn **Start in production mode**.
   - Vào tab **Rules**, xoá hết, dán nội dung file `firestore.rules`, rồi bấm **Publish**.
5. Chọn **Build → Storage → Get started**. Firebase sẽ yêu cầu nâng lên gói **Blaze**: anh gắn thẻ là xong.
   - Một người dùng thì nằm trong mức miễn phí (5 GB ảnh). Anh nên đặt cảnh báo ngân sách khoảng 50.000đ cho yên tâm.
   - Vào tab **Rules**, dán nội dung file `storage.rules`, rồi bấm **Publish**.
6. Bấm ⚙️ **Project settings**, kéo xuống **Your apps**, bấm biểu tượng **</>** (Web), đặt tên `sohang`, bấm **Register app**.
   - Màn hình hiện một đoạn `const firebaseConfig = {...}`. Anh **copy đoạn đó gửi em**.
   - Đoạn này là mã công khai, không phải mật khẩu.

## 2. Tạo khóa Google Maps (không bắt buộc)

Chưa có khóa thì app tự dùng bản đồ miễn phí (OpenStreetMap, ảnh vệ tinh Esri), không cần thẻ. Bấm nút lớp ở góc dưới trái bản đồ để chuyển giữa **Bản đồ** và **Vệ tinh**. Chỉ làm bước này nếu anh muốn dùng bản đồ Google; Google sẽ yêu cầu gắn thẻ thanh toán.


1. Vào https://console.cloud.google.com, chọn đúng dự án `sohang-q9` ở góc trên.
2. Vào **APIs & Services → Library**, tìm **Maps JavaScript API** và bấm **Enable**.
3. Vào **APIs & Services → Credentials → Create credentials → API key**.
4. Bấm vào khóa vừa tạo:
   - Mục **Application restrictions** chọn **Websites**, thêm địa chỉ app em gửi (dạng `https://<tên>.github.io/*`).
   - Mục **API restrictions** chọn **Maps JavaScript API**.
   - Bấm **Save**. Có giới hạn này thì người khác lấy được khóa cũng không dùng được.
5. Copy khóa (bắt đầu bằng `AIza...`) gửi em.

## 3. Nơi đặt app (GitHub Pages, miễn phí)

1. Tạo tài khoản ở https://github.com nếu anh chưa có.
2. Trong Claude, vào **Settings → Connectors → GitHub** và kết nối, để em đưa code lên.
3. Em sẽ đưa code lên và bật Pages, rồi gửi anh link dạng `https://<tên>.github.io/sohang-app/`.
4. Quay lại Firebase, vào **Authentication → Settings → Authorized domains → Add domain**, thêm `<tên>.github.io`.

## Cài lên điện thoại

- **iPhone:** mở link bằng Safari, bấm nút Chia sẻ, chọn **Thêm vào MH chính**.
- **Android:** mở bằng Chrome, bấm ⋮ rồi chọn **Cài đặt ứng dụng**.

Lần đầu mở app, anh đăng nhập bằng Gmail. Sau đó vào **Công cụ → Dữ liệu → Nhập dữ liệu** và chọn file `so-hang-du-lieu-nhap.json` (184 căn Chợ Tốt và Đại Thế Kỷ, 41 đầu chủ/chuyên gia).

## Cách dùng khi đi khảo sát

| Việc | Cách làm |
|---|---|
| Ghim vị trí mới | Ở Bản đồ, bấm nút **+**, kéo bản đồ cho ghim đúng chỗ (hoặc bấm **Dùng GPS**), rồi bấm **Ghim tại đây**. Sau đó chọn ghim **căn nhà** hay **điểm khảo sát**. |
| Chụp và sửa ảnh | Mở căn, bấm **Sửa**, rồi **＋ Thêm ảnh** (chụp trực tiếp hoặc chọn từ máy). Ảnh được thu nhỏ tự động cho đỡ tốn 4G. Bấm ✕ để xoá, bấm vào ảnh để đặt làm ảnh bìa. |
| Đánh giá | Chấm 1–5 sao theo 6 tiêu chí (vị trí, hẻm, pháp lý, hiện trạng, tiện ích, tiềm năng). Điểm trung bình hiện ngay trên ghim bản đồ. |
| Nhật ký | Ghi lại mỗi lần đi xem, gọi điện hay thương lượng. Có thể gắn khách đi cùng. |
| Đầu chủ, chuyên gia | Lưu căn có số điện thoại thì app tự thêm người đó vào Danh bạ. Mỗi người có nút Gọi, Zalo, Facebook và danh sách căn của họ. |
| Khách hàng | Nhập nhu cầu của khách (phường, loại, ngân sách, diện tích). App tự lọc căn phù hợp, xếp theo điểm khảo sát và mức rẻ so với khu vực. Bấm **Gửi Zalo** để gửi thông tin căn cho khách, bấm **Đã dẫn xem** để ghi lại lần dẫn. |
| Theo dõi khách | Mỗi khách có giai đoạn (Mới → Tư vấn → Dẫn xem → Thương lượng → Cọc → Chốt) và ngày hẹn liên hệ lại. Đến ngày hẹn, app nhắc ở đầu trang. |
| Lấy tin Đại Thế Kỷ | **Android:** trong app Đại Thế Kỷ (hoặc Zalo, Facebook), bấm **Chia sẻ** tin và chọn **Sổ Hàng Q9**. App tự điền giá, diện tích, kích thước, số tầng, pháp lý, hẻm, hướng, SĐT, phường, tiện ích. **iPhone hoặc máy tính:** sao chép nội dung tin, vào **Kho hàng → Dán tin…**, rồi bấm **Tự điền thông tin**. Anh kiểm tra lại, ghim vị trí, thêm ảnh rồi bấm Lưu. |
| Lọc hàng | Ở **Kho hàng**: lọc theo giá (dưới 5 tỷ, 5–10 tỷ, trên 10 tỷ), nguồn (Đại Thế Kỷ, Chợ Tốt, Facebook…), phường. Bấm **Lọc thêm** để lọc loại, hướng, hẻm xe hơi, ô tô vào nhà, thang máy, nội thất đẹp, dòng tiền. Bản đồ lọc theo cùng điều kiện. |
| Tính giá | Mở căn, bấm **Tính giá**: giá trị đất + nhà còn lại theo tuổi + thang máy, nội thất; so với giá chào và tính lợi suất cho thuê. |
| Facebook | Lưu link nhóm ở **Công cụ → Facebook**. Mở căn, bấm **Đăng Facebook**: app soạn bài, chép sẵn, bấm mở nhóm rồi dán. |
| Chia sẻ kèm ảnh | Trong **Đăng Facebook**, bấm **Chia sẻ kèm ảnh → Zalo / Facebook…**, chọn Zalo hoặc Facebook. Ảnh anh tự chụp được gửi kèm; ảnh lấy từ tin gốc thì giữ ngón tay vào ảnh → Lưu ảnh rồi chọn khi đăng. Nhật ký Zalo: mở Zalo → **Nhật ký** → Dán bài → thêm ảnh. |
| Metro, vành đai, dự án lớn | Bản đồ có lớp **Metro, vành đai, dự án** (ga Metro số 1, Vành đai 2, Vành đai 3, cao tốc Long Thành, The Global City, Vinhomes Grand Park, Khu Công nghệ cao…). Mở một căn để xem khoảng cách tới từng mốc; bài gửi khách tự có dòng **Gần: …**. Vị trí mốc là gần đúng. Muốn thêm mốc: tạo Điểm khảo sát loại **Dự án** hoặc **Quy hoạch**. |
| Ảnh sổ → quy hoạch | Sửa căn → mục **Thông tin sổ** → **📷 Chụp / chọn ảnh sổ**. App đọc chữ ngay trên máy (lần đầu tải bộ đọc khoảng 10–15 MB): tờ, thửa, diện tích, địa chỉ, mục đích, và **bảng toạ độ** các góc thửa. Có toạ độ thì app tự ghim đúng vị trí. Bấm **Tra quy hoạch**: chép toạ độ góc thửa sang trang GIS, tra xong chụp màn hình kết quả → **📷 Chọn ảnh chụp màn hình kết quả GIS** → **Lưu vào căn**. Ảnh sổ không lưu, không gửi đi đâu. |
| Xung quanh căn | Mở một căn đã ghim, mục **Xung quanh căn** tự quét (cần mạng): đường lớn gần nhất (Đỗ Xuân Hợp, Lê Văn Việt…), công trình đang xây và tuyến quy hoạch, trường (mầm non, tiểu học…), bệnh viện, chợ, siêu thị, công viên, và mục **Cần lưu ý**: nghĩa trang, mộ, chùa, nhà thờ, đình, miếu (dưới 200 m có dấu ⚠️). Bấm **Đưa vào ô Tiện ích** để thêm phần tích cực vào tin gửi khách. Dữ liệu OpenStreetMap có thể thiếu. |
| Đường vào (gợi ý) | Đầu mục **Xung quanh căn**, app tự gợi ý căn **mặt tiền** (tên đường) hay **trong hẻm** (tên hẻm, cách đường lớn bao xa). Có toạ độ sổ thì đo từ cạnh thửa, chỉ có ghim thì đo từ ghim (kém chính xác hơn, đọc sổ trước cho chắc). Bản đồ hầu như không ghi độ rộng hẻm nên anh bấm chọn **Hẻm xe hơi / Hẻm 3–5m / Hẻm xe máy** theo thực tế. App không tự đổi, phải bấm mới lưu. |
| Video của căn | Mở căn, mục **🎬 Video của căn** → **＋ Quay / chọn video**. Video lưu ngay trong app trên máy. Bấm **Chia sẻ → TikTok / CapCut / Zalo…** để đăng; **Chép mô tả đăng TikTok** có sẵn giá, diện tích, vị trí, liên hệ, hashtag. Muốn cắt ghép: Chia sẻ → **Lưu video** → mở CapCut → Dự án mới. Video không nằm trong file Sao lưu. |
| Khách hỏi – trả lời | Trong mỗi căn, mục **Khách hỏi – trả lời mẫu**: 13–15 câu khách hay hỏi (giá, pháp lý, quy hoạch, xây mấy tầng, vay, thuế phí, đặt cọc…) với câu trả lời soạn theo số liệu của căn. Bấm **Chép câu trả lời** để dán vào Zalo. |
| Tin gốc Chợ Tốt | Trên iPhone, nút **Tin gốc (Safari)** mở tin bằng Safari thay vì app Chợ Tốt, để bấm hiện số và chép SĐT (cần iOS 17 trở lên). Không mở được thì bấm **Chép link tin** rồi dán vào Safari. |
| So sánh giá | Vào **Công cụ → Định giá**. App so sánh đơn giá/m² các căn cùng đường hoặc cùng phường và cùng loại hẻm, rồi đưa ra khoảng giá. |
| Xuất dữ liệu | Xuất Excel (CSV), xuất Google My Maps (KML), hoặc sao lưu (JSON). |
| Tra quy hoạch nhanh | Công cụ → **🔎 Tra quy hoạch nhanh**. Đứng tại lô đất bấm **Lấy vị trí tôi đang đứng**, hoặc **Chụp ảnh sổ** có bảng toạ độ. App ra toạ độ VN-2000, tờ/thửa để dán vào trang GIS, kèm đường lớn, trường, chùa, nghĩa trang quanh đó. Bấm **Lưu thành căn mới** để giữ lại. |
| Tra GIS tự động | Trong **Tra quy hoạch** bấm **⚡ Tra GIS tự động**. App hỏi thẳng cổng dữ liệu của trang GIS Sở QH-KT theo ghim (hoặc toạ độ sổ), điền tờ/thửa, chức năng, mật độ, tầng cao, hệ số. Nếu trang GIS chặn thì tra tay như cũ. |
| File Excel toạ độ cho GIS | Trong **Tra quy hoạch** bấm **📄 Xuất file Excel toạ độ** → **Lưu vào Tệp**. Trên trang GIS (tìm theo toạ độ) bấm **Tải tệp tin toạ độ lên từ máy** → chọn file → **Tìm**. Có toạ độ sổ thì file dùng các góc thửa, không thì dùng ô vuông 4 m quanh ghim. |
| Lộ trình khảo sát | Kho hàng → lọc phường, giá… → **🛵 Lộ trình**. Chọn số căn (5–15), bấm **Bắt đầu từ chỗ tôi đứng** hoặc **Chọn cụm căn gần nhau nhất**. App xếp thứ tự đi ngắn nhất, ước tính km và giờ, mở **Google Maps chỉ đường cả lộ trình**. Xem xong căn nào bấm **✓ Đã xem**. |
| Tìm nhanh theo lời khách | Khách hàng → **⚡ Tìm nhanh căn theo lời khách**. Gõ/dán câu khách nhắn (“nhà PLB 5–7 tỷ, hẻm xe hơi, 60m2, 3 tầng, sổ hồng”). App hiểu nhu cầu, lọc kho, có mục **Gần khớp** khi ít căn. Tick căn → **Gửi qua Zalo**; **Lưu thành khách mới** để app tự báo căn hợp. |
| Căn tương tự | Trong một căn → mục **🔁 Căn tương tự**: cùng loại, giá ±30%, diện tích gần bằng, gần nhau. Bấm gửi khách căn này + 4 căn tương tự. |
| Nút ĐTK | Bản đồ, cột nút bên phải: **ĐTK** mở Đại Thế Kỷ trong Safari. |
| Tự nhập chỉ tiêu xây dựng | Trong căn → **Xây được gì** → **✏️ Anh tự nhập / sửa chỉ tiêu**: lộ giới, mật độ, hệ số, tầng cao, chiều cao tối đa, lùi trước/sau, DT xây dựng, số tầng, tổng DT sàn. Gõ xong là lưu và tính lại. Kho hàng → Lọc thêm → **Xây được ≥ N tầng / sàn ≥ M m²**. |
| Chỉ tiêu QH 1/2000 phân khu 5–8 | Trong **✏️ Anh tự nhập** gõ **Ô phố** (ký hiệu xem trên trang GIS, VD `8.1.OH.5`; PK7 ghi `7.1.5-OH` cũng được). App tự lấy tầng cao, chiều cao, hệ số SDĐ của ô đó (2.733 ô, từ Phụ lục 1 QĐ 8252–8255; ô hỗn hợp kèm cơ cấu đất Phụ lục 2). Hệ số theo lộ giới: ≥ 30 m: 6 · 16–30 m: 5 · 6–16 m: 4 · < 6 m: 3. App lấy hệ số nhỏ nhất → tổng sàn tối đa → số tầng. Số liệu gốc: thư mục `du-lieu-qh/` (CSV Phụ lục 1, 2 và chi-tieu-QH-Q9.md). |
| Công cụ → Quy hoạch | **Tra ô phố**: gõ ký hiệu (8.6.OH.5, 7.10.11-HH, 5.3.OD.19, 8.11-DV-2) hoặc đơn vị ở (7.10), lọc chức năng → tầng, cao, HSSDĐ, trang nguồn. **Máy tính HSSDĐ**: lộ giới + số điều kiện ưu đãi + cách ga metro + giáp 2 đường → hệ số cơ bản, ưu đãi, trần gần ga (QĐQL mục 3.1–3.3). |
| Tra quy hoạch hàng loạt | Công cụ → Dữ liệu → **Tra quy hoạch hàng loạt**: xuất `can-tra-gis.json` (chỉ căn đã khảo sát / ghim lại / có toạ độ sổ, không có SĐT, tên chủ) + chép lệnh → dán vào Claude **Local** trên máy tính kèm file → nhận `ket-qua-gis.json` → nhập ở ô Nhập dữ liệu. App tự điền ô phố, mật độ, tầng, hệ số, lộ giới và tính Xây được gì. |
| Căn đã bán / chủ ngưng bán | Trong căn, dưới hàng nút: **✓ Đã bán**, **Chủ ngưng bán**, **Đã cọc** (một chạm). Căn được ẩn khỏi kho Đang bán và bản đồ nhưng giữ lịch sử, lần nhập tin sau không bị thêm lại; xem lại ở Lọc thêm → Trạng thái, bấm **Bán lại** nếu chủ bán tiếp. **🗑 Xoá hẳn** thì mất luôn ảnh, nhật ký. |
| ⚖️ Pháp lý từng căn | Sửa → **Pháp lý chi tiết**: loại đất (đất ở / nông nghiệp), sổ riêng / chung / vi bằng, người đứng tên, người ký bán (chủ / uỷ quyền / thừa kế), mẫu sổ, năm cấp, thế chấp (ngân hàng, dư nợ), hoàn công, tách thửa, tranh chấp, thuế phí, DT vướng lộ giới. Đọc ảnh sổ tự điền thêm: sổ riêng/chung, ký hiệu ODT/CLN…, thế chấp + tên ngân hàng. Trong căn: mục **⚖️ Pháp lý** liệt kê rủi ro + việc cần làm; **🔍 Kiểm tra sổ thật / giả** đối chiếu diện tích sổ ↔ toạ độ góc ↔ tin rao, mẫu sổ ↔ năm cấp, tờ/thửa sổ ↔ GIS, kèm cách tự kiểm tra và cách xác minh chắc chắn (công chứng, văn phòng đăng ký đất đai). App không kết luận sổ thật hay giả. Mục **Khách hỏi – trả lời mẫu** thêm 8 câu pháp lý. |
| Công cụ → Pháp lý (sổ tay) | 40 tình huống pháp lý hay gặp khi bán đất nền, nhà phố (sổ và giấy tờ, loại đất và quy hoạch, hiện trạng so với sổ, người bán, đặt cọc và thanh toán, thuế phí vay, tách thửa chia lô), mỗi mục có dấu hiệu nhận biết và cách xử lý; ô tìm nhanh; danh sách 10 việc kiểm tra trước khi cho khách đặt cọc. |
| Ảnh chụp kết quả GIS | App đọc thêm số tờ, số thửa, phân khu (QĐ 8252–8255) từ ảnh chụp màn hình trang GIS. Căn lưu từ “Tra quy hoạch nhanh” bằng định vị được tính là đã khảo sát nên vào được danh sách tra hàng loạt. |
