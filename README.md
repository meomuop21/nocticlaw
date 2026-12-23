# NocticLaw · Noctic Lab

Science without barriers. Phòng thí nghiệm vật lý miễn phí bằng tiếng Việt và tiếng Anh do Duan Nguyen phát triển độc lập. MVP chạy hoàn toàn trong trình duyệt.

[Mở NocticLaw](https://meomuop21.github.io/nocticlaw/) · [Vào thư viện thí nghiệm](https://meomuop21.github.io/nocticlaw/lab/)

## Học trong Noctic Lab

Mỗi bài mở bằng một câu hỏi đời thường. Chọn **Tiếp theo** để quan sát, giải thích, dự đoán và tự kiểm tra. Các nút dưới hình cho phép chạy, dừng, tiến một bước, giảm tốc độ còn ¼, phát lại và trở về đầu. Ở bước Quan sát, các nút mốc đưa em đến đúng đỉnh quỹ đạo, đáy con lắc hoặc một trong ba vị trí của vật so với tiêu điểm.

- [Bóng rổ](https://meomuop21.github.io/nocticlaw/projectile/) · Đến đỉnh, mở lớp Vận tốc và so sánh vₓ với vᵧ.
- [Con lắc](https://meomuop21.github.io/nocticlaw/pendulum/) · Mở lớp Dây, chạm L và g trong công thức. Chọn Năng lượng rồi tiến từng bước qua đáy.
- [Kính lúp](https://meomuop21.github.io/nocticlaw/optics/) · So sánh ảnh ở trong và ngoài tiêu cự, rồi đặt vật ngay tại F.

Mỗi bài bắt đầu bằng sơ đồ **2D**. Chuyển sang **3D** để xoay góc nhìn mà vẫn giữ bước học, thông số, thời điểm và ký hiệu đang xem. Trình duyệt chỉ tải phần 3D khi em chọn. Nếu thiếu WebGL, em vẫn có thể hoàn thành toàn bộ bài trên sơ đồ.

Chọn **Tự do** để thay đổi mọi thông số và xem bảng đo. Phần **Mô hình và công thức** mở thêm các phương trình tham khảo. Nút **Học từng bước** đưa em trở lại trạng thái bài học trước khi thử tự do. Trang chỉ lưu lựa chọn ngôn ngữ khi tải lại.

### Đọc đồ thị

- Với bóng rổ, kéo trên đồ thị để tua tới đỉnh. Đổi sang Vận tốc để thấy vᵧ đi qua 0 trong khi vₓ giữ nguyên.
- Với con lắc, theo dõi động năng và thế năng trong một chu kỳ. So sánh với đồ thị góc lệch khi vật qua đáy.
- Với kính lúp, trục ngang là khoảng cách từ vật tới kính. Trong bước Quan sát, kéo qua vạch tiêu cự để so sánh hai loại ảnh. Đồ thị ngắt tại d = f vì ảnh ở vô cực.

Trên điện thoại, chạm **Đồ thị** và **Công thức** để mở hoặc thu gọn. Có thể xoay ngang khi học toàn màn hình. Trên máy tính bảng, chạm vào tên bước để mở danh sách bài học. Trên máy tính, kéo vạch cạnh bảng bên phải để thay đổi chiều rộng, nhấp đúp để khôi phục.

Dùng Tab để chọn khung mô phỏng. Phím cách chạy hoặc dừng, ← và → chuyển từng bước thời gian, Home trở về đầu và F bật hoặc tắt toàn màn hình. Trên đồ thị tương tác, dùng phím mũi tên để di chuyển điểm đo. Trên vạch chia cột, dùng ← và → để đổi độ rộng.

## Chạy thử

Dùng Node.js 24 và npm. Tại thư mục gốc chạy `npm ci` rồi `npm run dev`. Mở địa chỉ Vite in ra. Không cần khóa API hay tệp .env.

- Chọn /lab rồi mở /projectile, /pendulum hoặc /optics. Ở chế độ 3D, kéo để xoay, cuộn hoặc chụm để thu phóng. Mở Điều khiển góc nhìn để dùng các nút xoay, thu phóng và đặt lại camera.
- Đổi thông số để bắt đầu lại từ thời điểm 0. Chọn Chạy và Tạm dừng để đọc kết quả. Trong bài ném xiên, có thể tua đến bất kỳ vị trí nào trên quỹ đạo. Quang học cập nhật ngay khi thay thông số.
- /about và /impact trình bày nguồn gốc dự án và các mục tiêu. Lựa chọn ngôn ngữ được lưu trên trình duyệt.

## Kiểm tra

Chạy `npm run lint`, `npm test`, `npm run build` rồi `npm run e2e`. Playwright dùng Chromium tại /usr/bin/chromium hoặc biến CHROMIUM trỏ đến tệp thực thi. Nếu cần, cài bằng `npx playwright install chromium` và đặt CHROMIUM theo kết quả `node -p "require('playwright').chromium.executablePath()"`. Để trống cổng 4173 hoặc dùng đúng bản preview hiện tại.

Khi đang chạy bản preview, dùng `node e2e/annotations.mjs` để rà soát vị trí nhãn ở 204 trạng thái trên màn hình 360 px và `npm run profile` để đo thử con lắc trên Chromium với CPU giảm tốc 4 lần. Ảnh kiểm thử giao diện từ 360 đến 1920 px ở cả hai hướng nằm trong `test-results/` sau khi chạy Playwright.

Xem [hướng dẫn triển khai](DEPLOYMENT.md), [kết quả thử nghiệm](TEST_REPORT.md), [tóm tắt](PROJECT_BRIEF.md), [lộ trình](ROADMAP.md) và [đề xuất nguồn lực](FUNDING_BRIEF.md).
