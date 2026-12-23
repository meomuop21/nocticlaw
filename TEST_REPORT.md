# NocticLaw V3 · Kiểm định bài học chín bước

## Phạm vi và kết quả trước khi phát hành

Thử trên bản production, Node 24.22.3, Chromium 156 trên Linux, WebGL qua SwiftShader. Playwright mô phỏng kích thước, thao tác chạm và chuỗi nhận diện Android ở 360 × 800. Chưa thử trên điện thoại thật, chưa kiểm định chính thức chương trình lớp 10 hoặc đo kết quả học tập với học sinh.

| Phép kiểm tra | Kết quả đã chạy |
|---|---|
| `npm run lint`, TypeScript và `npm run build` | Đạt. Vite cảnh báo gói 3D lớn hơn 500 kB. Gói này tải theo yêu cầu, khoảng 245 kB gzip. |
| `npm test` | 38/38 đạt, gồm 26 ca vật lý, 4 ca đồ thị và 8 ca về bài học, lời dẫn, phép đo và chấm điểm. |
| `npm run e2e -- --workers=2` | 39/39 đạt trong 2,2 phút. Gồm hành trình cả ba bài tiếng Việt khi chặn WebGL ở 360 × 800 và tiếng Anh khi bật 3D ở 390 × 844. |
| `node e2e/annotations.mjs` | 288 trạng thái 3D ở 360 × 780. Ném xiên 168, con lắc 84, kính lúp 36. Không thấy giao nhau giữa các khung nhãn được đo hoặc nhãn vượt khung. |
| Rà soát bổ sung bằng Playwright | Đo 424 trạng thái tiếng Việt của cả ba bài trên tám khổ màn hình. Không ghi nhận tràn ngang ở các phần đã đo hoặc thước tỉ lệ che vùng mô phỏng. |
| `npm run build:github` và `npm run check:github` với bản dựng thử | Đã mở đường dẫn con /nocticlaw/, đổi ngôn ngữ, tải lại ba phòng, bật 3D, thử mốc, ký hiệu, đồ thị, chế độ tự do và bố cục ba cột. |

### Kiểm tra khoa học và sư phạm

- Ném xiên thử 0°, 1°, 30°, 45°, 89° và 90° với bốn giá trị g và ba độ cao ban đầu. Khi ném ngang từ 5 m, tốc độ 10 m/s và g = 10 m/s², thời gian bay là 1 s, tầm xa 10 m. Khi ném ngang từ mặt đất, T = 0 và không phát chuyển động giả. Ví dụ mẫu 20 m/s, góc 30°, g = 10 m/s² cho T = 2 s, H = 5 m và R ≈ 34,64 m.
- Đối chiếu lực căng, trọng lực, lực kéo về, hướng vận tốc, chu kỳ phi tuyến và bảo toàn năng lượng con lắc. Kiểm tra dấu và hình học tia qua thấu kính, gồm trường hợp vật ở tiêu điểm. Bài đọc đồ thị kiểm tra điểm đánh dấu theo thanh thời gian, hai chuyển động thành phần và diện tích biểu diễn độ hụt do trọng lực.
- Thử khóa bước khi chưa dự đoán, tự dừng ở đỉnh, tiến từng khung, tua, phát lại, ¼×, quay về mốc, công thức và phép thay số. Kiểm tra tám thử thách, nhập sai đơn vị, sai số, dấu phẩy và chấm thập phân, gợi ý, thử lại, kết quả lần đầu và kết quả hiện tại. Điểm không phụ thuộc số bước đã xem.
- Kiểm tra bàn phím, liên kết, camera chuột và cảm ứng, đổi 2D/3D, mất ngữ cảnh WebGL, giảm chuyển động, xoay màn hình, trình chiếu và toàn màn hình. Các lượt quét axe đã cấu hình không báo vi phạm. Chưa thực hiện chứng nhận WCAG hay đánh giá với người dùng trình đọc màn hình.

### So sánh với phiên bản trước

Đối chiếu ảnh từ bản tĩnh d09580d với ảnh V3 ở 360 × 800, 390 × 844, 768 × 1024, 1024 × 768, 1366 × 768, 1920 × 1080, 800 × 360 và 844 × 390. Ở bản cũ, ngay màn đầu đã có đường bay, đỉnh, rổ và 5 bước. V3 mở bằng mục tiêu và tình huống, giữ kín đường bay trước dự đoán. Ở bước 4, hai hình riêng chạy cùng bóng và đồ thị. Bước 5 nối ký hiệu có thể chạm với phép thay số. Đã sửa thước tỉ lệ đè lên thanh đầu trang, đưa công thức lên sát hình trên điện thoại và kiểm tra lại ảnh. Đã cập nhật kiểm thử tiêu đề trang chủ và chờ liên kết bỏ qua điều hướng xuất hiện trước thao tác Tab.

### Đo thử hiệu năng

`npm run profile` trên Chromium giả lập 2 GB RAM, 360 × 780, CPU chậm 4 lần. Với con lắc trong khoảng 3 giây, SVG ghi nhận 56 lần cập nhật đồng hồ, luồng chính bận 33%, không tải gói Scene. Khi chọn WebGL, ghi nhận 54 lần cập nhật và 62% thời gian bận. Đây là số lần cập nhật chữ trên giao diện, không phải số khung hình trên phần cứng thật.

### Xác minh phát hành

Kiểm tra nội bộ và kiểm tra website công khai là hai lượt riêng. [Lịch sử xuất bản Pages](https://github.com/meomuop21/nocticlaw/actions/workflows/pages/pages-build-deployment) và [kiểm tra HTTPS bằng Chrome](https://github.com/meomuop21/nocticlaw/actions/workflows/check-pages.yml) ghi trạng thái từng lần chạy. Lượt xác minh thủ công của V3 yêu cầu mã ở chân trang khớp bảy ký tự đầu của commit kích hoạt và không có service worker nào đăng ký trong hồ sơ trình duyệt mới. Máy Cloud không truy cập trực tiếp github.io qua proxy do lỗi CONNECT 403.

---

# Lưu trữ kết quả của các phiên bản trước



## Không gian học trên điện thoại, máy tính bảng và máy tính

Bản thử dùng Chromium trên Linux và SwiftShader để kết xuất WebGL. Playwright mô phỏng kích thước màn hình và thao tác. Khổ 360 × 800 dùng chuỗi nhận diện Android và hỗ trợ chạm. Đây là kiểm tra trên trình duyệt mô phỏng, chưa đo trực tiếp trên phần cứng Android.

### Kết quả trên bản dựng production

| Kiểm tra | Kết quả |
|---|---|
| ESLint và TypeScript | Đạt |
| Vitest | 22/22, gồm 3 bài mới cho dữ liệu đồ thị |
| Playwright | 34/34 đạt, gồm tám kịch bản theo kích thước và một kịch bản bổ sung về góc ném nhỏ, nhãn đồ thị và xoay màn hình |
| Vite | Tạo được cả `dist/` và `dist-pages/` |
| Nhãn 3D tại 360 × 780 | Đạt 204/204 trạng thái ở góc nhìn ban đầu, gồm 84 con lắc, 84 ném bóng và 36 thấu kính |
| GitHub Pages trên máy thử | Đạt điều hướng bảy trang dưới `/nocticlaw/`, đổi ngôn ngữ, thao tác đồ thị, công thức, 3D và bố cục ba cột |
| Cloudflare Pages mô phỏng bằng Wrangler | Bảy đường dẫn trả 200, hai đường dẫn không tồn tại trả 404, tài nguyên và metadata đạt |

Chạy `npm run lint`, `npm test`, `npm run build`, `npm run e2e -- --workers=2`, `node e2e/annotations.mjs`, `npm run build:github`, `npm run check:github -- http://127.0.0.1:4191/nocticlaw/` và `npm run check:pages` với các máy chủ thử tương ứng. Đã kiểm tra thêm ba bài bằng tiếng Anh tại chiều rộng 767, 768, 960, 1023, 1024, 1366 và 1920 px trên bản dựng dành cho GitHub Pages. Phép thế số được giữ nguyên, thanh điều hướng đổi bố cục đúng mốc và phím F mở, đóng được toàn màn hình.

### Bố cục và tương tác

Đã mở từng bài, chụp ảnh bằng Playwright và xem ảnh ở các kích thước sau. Đơn vị là pixel CSS.

| Kích thước | Nội dung đã kiểm tra |
|---|---|
| 360 × 800 và 390 × 844 | Một cột, chạm đồ thị và ký hiệu, đóng mở công thức, hướng dẫn và chế độ tự do |
| 768 × 1024 | Hai cột, mở danh sách bước học, đọc lực căng và số đo, chuyển 2D và 3D |
| 1024 × 768 | Ba cột, điều chỉnh chiều rộng bảng, đọc biểu đồ ở chiều cao hạn chế |
| 1366 × 768 và 1920 × 1080 | Ba cột, kéo chuột, dùng phím, đồ thị đồng bộ và toàn màn hình |
| 800 × 360 và 844 × 390 | Xoay ngang, mô phỏng cạnh lời giải, điều khiển cảm ứng khi mở toàn màn hình |

Các phép đo tự động kiểm tra vị trí tương đối của các cột, kích thước trang, biên nhãn trong hình, giao nhau giữa hộp nhãn, chữ bên trong SVG, độ rộng của công thức và bảng đo. Khi đổi chế độ hiển thị, kiểm tra thời điểm, ký hiệu, phép thế số, kết quả và vị trí con trỏ đồ thị. Khi thử tự do rồi quay về hướng dẫn, kiểm tra lại phép thế số đã lưu. Thử thay kích thước cửa sổ liên tiếp trên cùng trang, gồm cả 960 × 720.

### Kiểm tra đồ thị và các lỗi đã sửa

- Độ cao cực đại và các thành phần vận tốc của bóng dùng cùng mô hình với hình động. Với góc 5°, nhãn 0 từng đè lên nhãn âm. Đã dành thêm chỗ dưới trục 0. Trường hợp tốc độ 2 m/s, góc 5° và g = 20 m/s² còn giúp phát hiện lề trái quá hẹp cho số thập phân nhỏ.
- Đồ thị con lắc lấy mẫu một chu kỳ phi tuyến. Đối chiếu động năng, thế năng, góc lệch và tổng năng lượng. Tua đến 100% giữ con trỏ ở cuối chu kỳ đầu.
- Trục ngang quang học biểu diễn khoảng cách vật tính bằng cm. Đối chiếu dấu của d′ và M ở hai phía của tiêu điểm. Khi d = f, ngắt đường cong và bỏ điểm đo để tránh nối hai nhánh.
- Chừa chỗ riêng cho dãy nút camera để tránh che hình, thay đổi chiều cao hiển thị ở màn hình thấp, thu gọn công thức ở khổ hẹp. Sửa thời điểm đo chiều rộng bảng sau khi dựng giao diện. Chỉnh khoảng trống dưới đồ thị ở máy tính bảng và viền bàn phím chạm dòng hướng dẫn.

### Hiệu năng

Chạy `npm run profile` trên Chromium ở 360 × 780, DPR 2, CPU giảm tốc bốn lần, khai báo bộ nhớ 2 GB, bài con lắc ở bước Giải thích. Trong ba giây, chế độ SVG cập nhật đồng hồ 56 lần, tăng 3,02 giây mô phỏng và dùng luồng chính khoảng 34% thời gian. Mô-đun 3D chưa tải. Chuyển sang WebGL cho 54 lần cập nhật, tăng 3,00 giây mô phỏng và luồng chính bận khoảng 60%. Đây là một lượt đo số lần cập nhật đồng hồ trên máy thử. Tốc độ khung hình của GPU và mức tiêu thụ pin trên điện thoại còn cần đo riêng.

### Xác minh sau xuất bản

[Mã nguồn 0e30a4b](https://github.com/meomuop21/nocticlaw/commit/0e30a4beae5f81c140aa0891d7b4c6893645b9ad) và [bản tĩnh d09580d](https://github.com/meomuop21/nocticlaw/commit/d09580d2e1af812c4c135b74b875d757d84f944d) đã lên GitHub. [Quy trình xuất bản](https://github.com/meomuop21/nocticlaw/actions/runs/51284963023) thành công. GitHub xác nhận trang công khai dùng HTTPS và không có tên miền tùy chỉnh.

[Lần kiểm tra công khai](https://github.com/meomuop21/nocticlaw/actions/runs/51285123556) đạt cả hai bước. Bảy trang trả HTTP 200 cùng các tệp đã kiểm tra. Chrome trên GitHub Actions đã mở [Noctic Lab](https://meomuop21.github.io/nocticlaw/lab/), đổi ngôn ngữ, tải lại cả ba bài, kiểm tra chế độ 2D ban đầu, bật 3D, chọn mốc quan sát, chạm ký hiệu, di chuyển con trỏ đồ thị, dùng thông số tự do và kiểm tra ba cột ở chiều rộng 1366 px. Các phép kiểm tra ảnh chi tiết và toàn bộ hành trình năm bước chạy trên máy thử cục bộ.

### Giới hạn kiểm tra

Vite cảnh báo tệp 3D khoảng 924 kB sau rút gọn, 250 kB gzip. Ba bài học mở ở 2D và chỉ tải tệp cảnh khi chọn 3D. Quét axe và thử điều hướng bàn phím chưa đủ để kết luận tuân thủ WCAG. Chưa thử Safari, Firefox, trình đọc màn hình thực hoặc mạng di động yếu.

---

## Lịch sử bản bài học có hướng dẫn trước bản đa thiết bị

Môi trường Linux, Node.js 24.22.3, Chromium 156.0.8078.79, Playwright 1.66.1 và WebGL phần mềm qua SwiftShader. Các kịch bản dùng bản dựng production. Trang mặc định bằng tiếng Việt, hỗ trợ chuyển sang tiếng Anh.

| Kiểm tra | Kết quả |
|---|---|
| ESLint, TypeScript, bản dựng gốc và bản GitHub Pages | Đạt |
| Vitest | 19/19 đạt |
| Playwright | 25/25 đạt, gồm 6 hành trình mới qua cả năm bước |
| Vị trí nhãn 3D ở chiều rộng 360 px | 204/204 trạng thái đã lấy mẫu đạt |
| Bản dựng GitHub Pages dưới /nocticlaw/ ở máy thử | Đạt cả 7 trang, tải lại từng bài, đổi ngôn ngữ, chạm ký hiệu, WebGL và chế độ tự do |

## Kịch bản và kết quả

- **Ném bóng.** Đối chiếu tầm xa, độ cao, thời gian bay, vận tốc ở đỉnh, năng lượng và quỹ đạo cùng độ cao khi bỏ qua lực cản. Giữ góc 54° và g = 9,81 m/s², thay 10 m/s bằng 20 m/s làm tầm xa tăng từ 9,69 lên 38,78 m.
- **Con lắc.** Kiểm tra dấu của lực dọc cung, lực căng, gia tốc hướng tâm, vận tốc tiếp tuyến, bảo toàn năng lượng, tích phân Verlet và chu kỳ phi tuyến. Bước tua đưa vật tới điểm đổi chiều và đáy ở cả hai hướng. Giữ góc 5° rồi tăng chiều dài từ 0,5 lên 2 m làm chu kỳ tăng gấp đôi.
- **Kính lúp.** Kiểm tra phương trình, dấu và độ phóng đại ở mọi cặp giá trị nguyên của hai thanh trượt, vị trí giao hai tia và tia song song tại tiêu điểm. Với f = 10 cm, d = 6 cm cho M = +2,5 và d = 15 cm cho M = −2. Chấm sáng chỉ minh họa đường truyền.
- **Học theo hướng dẫn.** Hành trình cảm ứng ở 360 × 780 dùng tiếng Việt và chặn WebGL. Ở 390 × 844 dùng tiếng Anh và WebGL. Đã đi qua năm bước, quay lại, chọn mốc, chuyển lớp, chạm các ký hiệu có nút, kiểm tra đánh dấu trong cảnh, bật ¼×, tiến một bước, phát lại, đặt lại và mở, đóng toàn màn hình. Đã thử đáp án đúng, sai, thay thông số sau dự đoán và khôi phục phép thử.
- **Chú thích.** Đã xem ảnh chụp bài học ở 360 và 390 px. Chỉnh góc kính lúp, vị trí mũi tên và nhãn, tách từng phương trình. Chạy `node e2e/annotations.mjs` với bản preview cổng 4173 để kiểm tra 84 trạng thái ném bóng, 84 trạng thái con lắc và 36 trạng thái thấu kính ở góc nhìn ban đầu. Kiểm tra giao nhau giữa các hộp nhãn, biên khung, tràn ngang, lỗi JS, NaN và lỗi console. Phép thử không bao quát mọi góc xoay hay mức phóng đại.
- **Giao diện.** Kiểm tra điều hướng, bàn phím, thao tác xoay và thu phóng, WebGL mất ngữ cảnh, thiết bị báo 2 GB, giảm chuyển động và tạm ngừng khi khuất. Các lần quét axe tự động trong bộ kiểm thử đều đạt sau khi sửa tên truy cập của nút ¼×. Đã ngăn ResizeObserver cập nhật kích thước SVG khi khung tạm ẩn khiến chiều rộng bằng 0.
- **Tải trang.** Chỉ tải KaTeX khi mở phần tham khảo. Mô-đun bài học khoảng 20 kB gzip. Vite còn cảnh báo tệp 3D tải riêng khoảng 924 kB sau rút gọn, khoảng 250 kB gzip. Khi thiết bị báo bộ nhớ thấp hoặc bật tiết kiệm dữ liệu, chế độ mặc định dùng SVG.

## Xác minh bản công khai

Đã đẩy mã nguồn [82aea85](https://github.com/meomuop21/nocticlaw/commit/82aea851c8b5c747791c2ee7b3fc1ba8483a0b7b) và bản tĩnh `e80c0f3`. [GitHub Pages triển khai thành công](https://github.com/meomuop21/nocticlaw/actions/runs/51275573919). API Pages báo trạng thái `built`, công khai, bắt buộc HTTPS, không gắn tên miền riêng.

[Kiểm tra sau triển khai](https://github.com/meomuop21/nocticlaw/actions/runs/51275719487) đạt cả hai bước xác minh trên máy chạy GitHub Actions. Bảy trang trả HTTP 200, có canonical đúng và tải được các tài nguyên được kiểm tra. Chrome mô phỏng thiết bị cảm ứng 390 × 844 đã truy cập [Noctic Lab](https://meomuop21.github.io/nocticlaw/lab/), đổi ngôn ngữ, tải lại ba bài, kiểm tra canvas, chuyển tới mốc quan sát, chạm ký hiệu, xác nhận nhãn sáng lên và dùng điều khiển tự do. Kiểm tra đầy đủ năm bước thuộc bộ Playwright chạy cục bộ.

## Thử nghiệm hiệu năng

Chạy `npm run profile` ở bước Giải thích của bài con lắc, khung 360 × 780, DPR 2, CPU giảm tốc bốn lần qua Chrome DevTools và thiết bị khai báo 2 GB. Trong cửa sổ 3 giây, SVG mặc định cập nhật đồng hồ 56 lần, thời gian mô phỏng tăng 3,03 giây, luồng chính bận khoảng 28% và không tải mô-đun 3D. Chọn WebGL thủ công cho 56 lần cập nhật, 3,07 giây mô phỏng và luồng chính bận khoảng 55%. Số lần cập nhật đồng hồ không đo trực tiếp FPS của GPU. Đây là một lượt đo trên máy thử.

## Giới hạn

Các thử nghiệm di động dùng mô phỏng trình duyệt. Chưa đo trên phần cứng Android thật, trình đọc màn hình thực, Safari, Firefox hay mạng di động yếu. Chưa có đánh giá khả năng hiểu bài với học sinh hoặc chứng nhận WCAG.

---

## Lịch sử kiểm định MVP trước khi thiết kế lại


Môi trường kiểm thử dùng Linux, Node.js 24.22.3, Chromium 156.0.8078.79, Playwright 1.66.1 và WebGL phần mềm (SwiftShader). Các bài trình duyệt chạy trên bản production, trước khi xuất bản.

## Các lỗi đã tìm thấy và sửa

- **Ném xiên.** Ở 2 m/s, 5° và 20 m/s², độ cao cực đại chỉ khoảng 0,00076 m. Hiển thị hai chữ số thập phân trước đây cho 0,00 m. Đã tăng độ chính xác cho số nhỏ, thêm thanh tua theo phần nghìn thời gian bay, tạm dừng khi tua và giải thích việc đổi tỉ lệ đồ thị.
- **Con lắc.** Kiểm thử mới từng đo sai lệch năng lượng tương đối 0,000123 ở cấu hình biên, vượt ngưỡng 0,0001 của bài kiểm thử. Bước tích phân Verlet hiện phụ thuộc vào căn bậc hai của g/L. Nhãn T₀ phân biệt xấp xỉ góc nhỏ với chu kỳ phi tuyến T. Thanh năng lượng có phần trăm đi kèm.
- **Thấu kính.** Với f = 25 cm và d = 24 hoặc 26 cm, bề dày hình vẽ có thể chạm vật. Đã điều chỉnh độ dày theo tỉ lệ, sửa phần kéo dài tia ảo bị vẽ đè, tăng độ rõ của tiêu điểm và hiển thị trường hợp d = f mà không chia cho 0.
- **Camera và màn hình hẹp.** Có nút xoay, nâng, hạ, thu, phóng và đặt lại góc nhìn. Giữ camera khi cuộn. Số liệu tiếp tục chạy khi học sinh xem kết quả ở dưới hình. Mô phỏng nghỉ khi cả hình lẫn bảng kết quả ở ngoài vùng nhìn hoặc khi ẩn trang.
- **Khả năng tiếp cận.** axe phát hiện tên nút đổi ngôn ngữ không khớp chữ hiển thị và thứ tự tiêu đề không liên tục. Đã sửa cả hai, thêm liên kết bỏ qua điều hướng, chỉ báo tiêu điểm, Escape cho menu, nút dừng hoạt ảnh và đơn vị cho trình đọc màn hình.
- **Triển khai.** Wrangler đã bỏ qua quy tắc chuyển hướng vòng lặp. Đã bỏ quy tắc đó, tạo 404.html dùng chung ứng dụng, thêm noindex cho lỗi, URL chuẩn và siêu dữ liệu chia sẻ cho từng trang.
- **Nội dung.** Đã rà soát các trang tiếng Việt và tiếng Anh, phần giới thiệu người sáng lập, mục tiêu và đề xuất tài trợ. Các mốc tương lai vẫn là dự kiến. Không tìm thấy số liệu người dùng giả, lời chứng thực hay quan hệ đối tác được dựng lên.

## Phạm vi kiểm chứng

Bộ cũ đạt 8/8 bài Vitest và 4/4 bài Playwright. Sau sửa vật lý đã chạy lại 12/12 và 4/4. Sau sửa camera bộ trình duyệt mở rộng đạt 10/10. Sau sửa hệ thống tiêu đề và hiển thị trên di động, 17/17 bài trình duyệt đã đạt.

- **Mô hình.** So sánh vị trí, thời gian, tầm xa, vận tốc và năng lượng ở nhiều góc, tốc độ và gia tốc. Kiểm tra chu kỳ bằng nghiệm góc nhỏ và chuyển động qua 1/4 chu kỳ, bảo toàn năng lượng và trường hợp tích phân 60 s. Kiểm tra quy ước dấu và phương trình thấu kính tại 1.239 cặp f, d nguyên trên các thanh trượt, kể cả 21 cặp trùng tiêu điểm. Kiểm tra hình học tia tại 6 khoảng cách đại diện.
- **Giao diện.** Thử menu, logo, các lời mời mở phòng thí nghiệm, thẻ bài học, liên kết trong trang, đổi ngôn ngữ và lưu lựa chọn, thông báo riêng tư, về trang chủ từ 404. Xác nhận địa chỉ mailto, không gửi thư. Thử mọi thanh trượt và ba mức trọng lực, chạy, tạm dừng, tiếp tục, đặt lại, sửa thông số khi đang chạy và chạy lại sau khi chạm đất.
- **Di động.** 360 × 780 và 390 × 844 với DPR 2 và sự kiện chạm qua Chrome DevTools Protocol. Kéo thanh trượt, kéo camera, chụm/mở hai ngón và chuyển 2D/3D trong cả ba bài. Thu 32 ảnh toàn trang của 8 đường dẫn, 2 ngôn ngữ và 2 chiều rộng. Đã xem ảnh đại diện và kiểm tra tràn ngang bằng mã. Có thêm lượt 1440 × 900 và 375 × 900.
- **Tiếp cận.** Quét axe trên 8 đường dẫn tiếng Việt ở 360 px và 8 đường dẫn tiếng Anh ở 390 px. Thử bàn phím và so sánh ảnh camera sau từng thao tác. Cho phép dưới 0,1% điểm ảnh thay đổi đáng kể khi đặt lại do làm mịn cạnh. Thử thiếu WebGL khi khởi tạo ở cả ba bài và mất ngữ cảnh khi đang dùng bài quang học.

## Đo tải với cấu hình giả lập

Chạy `npm run profile` trên preview cổng 4173. Trang con lắc, màn hình 360 × 780, DPR 2, giảm tốc CPU 4 lần và đặt navigator.deviceMemory = 2. Mỗi mẫu khoảng 3 giây sau khi tải xong. Đếm cập nhật đồng hồ trong DOM và lấy tỉ lệ thay đổi TaskDuration/Timestamp qua CDP. Đây là phép đo ngắn của luồng chính, không phải FPS, tổng CPU hệ thống hay mức tiêu thụ pin.

| Mẫu trong quá trình sửa | Hiển thị | Số lần cập nhật | Thời gian mô phỏng | Luồng chính bận |
|---|---|---:|---:|---:|
| Ban đầu, mặc định | WebGL | 27 | 2,70 s | 100% |
| Sau tối ưu, mặc định | SVG | 58 | 3,03 s | 24% |
| Sau tối ưu, tự chọn 3D | WebGL | 54 | 3,00 s | 48% |

Khi báo bộ nhớ ≤ 2 GB hoặc bật tiết kiệm dữ liệu, mặc định dùng SVG. Trong mẫu mặc định sau tối ưu, trình duyệt không yêu cầu gói Scene. KaTeX chỉ dựng lại khi thay đổi tham số. Vite vẫn cảnh báo gói 3D tải riêng khoảng 919 kB, khoảng 249 kB gzip. Kết quả phụ thuộc máy chủ và tải nền.

## Kết quả lượt cuối

| Kiểm tra | Kết quả |
|---|---|
| Cài sạch bằng npm ci trong thư mục tạm và dựng production | Đạt |
| npm run lint | Đạt |
| npm test | 13/13 đạt |
| npm run build, gồm kiểm tra kiểu TypeScript | Đạt, đầu ra dist/ |
| npm run e2e trên Chromium | 19/19 đạt trong khoảng 1,5 phút |
| Kiểm tra axe trong hai lượt song ngữ | 0 vi phạm được báo cáo trong 16 lần quét |
| npm run check:pages trên Wrangler 4.177.0 cục bộ | Đạt |

Không ghi nhận lỗi console hoặc ngoại lệ chưa xử lý trong các hành trình có bộ thu lỗi. Wrangler nhận hai quy tắc header. Cả 7 trang hợp lệ trả HTTP 200, hai URL sai ở hai độ sâu trả HTTP 404 và quay lại trang chủ được. Đã kiểm tra các canvas, sitemap, canonical, og:url, logo, ảnh chia sẻ và robots.txt. Wrangler dùng thông tin Request.cf mặc định vì không tải được dữ liệu mô phỏng vị trí. Ứng dụng tĩnh không sử dụng thông tin đó.

## Giới hạn

Chưa thử trên điện thoại Android vật lý, Safari, Firefox, thiết bị đọc màn hình thực, mạng di động chập chờn hoặc môi trường Cloudflare công khai. Không có kết luận về chứng nhận WCAG hay hiệu quả dạy học. Chưa kiểm tra DNS và TLS của tên miền thật. Xem DEPLOYMENT.md để lặp lại kiểm tra trước khi phát hành.


## Kiểm tra bản GitHub Pages

Đã chạy lại lint, 13 bài Vitest, 19 bài Playwright và cả hai lệnh build. Đã kiểm tra riêng bản `dist-pages/` dưới tiền tố `/nocticlaw/` trên máy thử với Chromium 390 × 844. Bảy trang, chuyển đổi ngôn ngữ, tải lại từng thí nghiệm và các điều khiển đại diện đều đạt. GitHub báo triển khai thành công từ nhánh `gh-pages`, commit `eaccbdf`, với HTTPS bắt buộc và không có tên miền riêng. Môi trường Codex hạn chế kết nối trực tiếp đến github.io nên lượt trình duyệt này sử dụng bản dựng cục bộ.

[Kiểm tra HTTPS sau triển khai](https://github.com/meomuop21/nocticlaw/actions/runs/51270979139) trên GitHub Actions đã đạt. Bảy URL công khai trả HTTP 200, có canonical đúng và tải được các tệp JS, CSS được khai báo trong HTML, logo, ảnh chia sẻ, robots.txt và sitemap.xml.
