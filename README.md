# NocticLaw · Noctic Lab

Science without barriers. Phòng thí nghiệm vật lý miễn phí bằng tiếng Việt và tiếng Anh do Duan Nguyen phát triển độc lập. MVP chạy hoàn toàn trong trình duyệt.

[Mở NocticLaw](https://meomuop21.github.io/nocticlaw/) · [Vào thư viện thí nghiệm](https://meomuop21.github.io/nocticlaw/lab/)

## Học trong Noctic Lab

Mỗi bài mở bằng một câu hỏi đời thường. Chọn **Tiếp theo** để quan sát, giải thích, dự đoán và tự kiểm tra. Các nút dưới hình cho phép chạy, dừng, tiến một bước, giảm tốc độ còn ¼, phát lại và trở về đầu. Ở bước Quan sát, các nút mốc đưa em đến đúng đỉnh quỹ đạo, đáy con lắc hoặc một trong ba vị trí của vật so với tiêu điểm.

- [Bóng rổ](https://meomuop21.github.io/nocticlaw/projectile/) · Đến đỉnh, mở lớp Vận tốc và so sánh vₓ với vᵧ.
- [Con lắc](https://meomuop21.github.io/nocticlaw/pendulum/) · Mở lớp Dây, chạm L và g trong công thức. Chọn Năng lượng rồi tiến từng bước qua đáy.
- [Kính lúp](https://meomuop21.github.io/nocticlaw/optics/) · So sánh ảnh ở trong và ngoài tiêu cự, rồi đặt vật ngay tại F.

Chọn **Tự do** để thay đổi mọi thông số và xem bảng đo. Phần **Mô hình và công thức** mở thêm các phương trình tham khảo. Bài học, công thức tương tác và phản hồi hoạt động cả ở chế độ 2D. Không lưu câu trả lời.

## Chạy thử

Dùng Node.js 24 và npm. Tại thư mục gốc chạy `npm ci` rồi `npm run dev`. Mở địa chỉ Vite in ra. Không cần khóa API hay tệp .env.

- Chọn /lab rồi mở /projectile, /pendulum hoặc /optics. Kéo để xoay, cuộn hoặc chụm để thu phóng. Nút 2D chuyển sang hình SVG. Mở Điều khiển góc nhìn để dùng các nút xoay, thu phóng và đặt lại camera. Khi trình duyệt báo bộ nhớ từ 2 GB trở xuống hoặc bật tiết kiệm dữ liệu, bài học mở ở chế độ 2D. Có thể chọn 3D nếu WebGL hoạt động.
- Đổi thông số để bắt đầu lại từ thời điểm 0. Chọn Chạy và Tạm dừng để đọc kết quả. Trong bài ném xiên, có thể tua đến bất kỳ vị trí nào trên quỹ đạo. Quang học cập nhật ngay khi thay thông số.
- /about và /impact trình bày nguồn gốc dự án và các mục tiêu. Lựa chọn ngôn ngữ được lưu trên trình duyệt.

## Kiểm tra

Chạy `npm run lint`, `npm test`, `npm run build` rồi `npm run e2e`. Playwright dùng Chromium tại /usr/bin/chromium hoặc biến CHROMIUM trỏ đến tệp thực thi. Nếu cần, cài bằng `npx playwright install chromium` và đặt CHROMIUM theo kết quả `node -p "require('playwright').chromium.executablePath()"`. Để trống cổng 4173 hoặc dùng đúng bản preview hiện tại.

Khi đang chạy bản preview, dùng `node e2e/annotations.mjs` để rà soát vị trí nhãn ở 204 trạng thái trên màn hình 360 px và `npm run profile` để đo thử con lắc trên Chromium với CPU giảm tốc 4 lần. Ảnh kiểm thử giao diện 360 và 390 px nằm trong `test-results/` sau khi chạy Playwright.

Xem [hướng dẫn triển khai](DEPLOYMENT.md), [kết quả thử nghiệm](TEST_REPORT.md), [tóm tắt](PROJECT_BRIEF.md), [lộ trình](ROADMAP.md) và [đề xuất nguồn lực](FUNDING_BRIEF.md).
