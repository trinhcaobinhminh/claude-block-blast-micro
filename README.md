# Micro Blast (v8.0)

**Block Blast 8×8 chuẩn giao diện & thông số kỹ thuật gốc, kiến trúc dựng hình Offscreen Sprite Cache + 1 vòng lặp VSync duy nhất (Unified rAF Loop) cho độ mượt tối đa 60/120fps trên điện thoại mà vẫn giữ nguyên rung vật lý GPU, chữ bắn lên Arcade, pháo hoa & âm thanh dội trầm, kết hợp ôn tập lý thuyết Kinh tế vi mô (Chương 1–14)** trong hệ màu giấy ấm (*Warm Parchment*) & than ấm (*Warm Charcoal*) lấy cảm hứng từ Anthropic Claude. Hỗ trợ cài trực tiếp lên màn hình chính iPhone (iOS PWA khởi động tức thì offline 100%).

> **English Summary:** **Micro Blast v8.0** eliminates frame drops on mobile Safari/Chrome (Retina DPR + throttled CPU) via an offscreen sprite-cached Canvas pipeline, Canvas-rendered drag ghost & placement preview (`0` DOM class churn while dragging), single-VSync unified `requestAnimationFrame` loop, pure-translation GPU shake, pre-warmed shared-bus Web Audio (`0` per-note `BiquadFilter` allocation), and layout-isolated HUD counters — while preserving the authentic 4-zone Block Blast template and **65 bilingual pure-theory Microeconomics questions (Chapters 1–14)** on Game Over.

---

## Tính năng & Tối ưu hóa v8.0 / Features & Zero-Stutter Architecture

- **Kiến trúc Sprite Cache & Canvas-First (`v8.0` Zero-Stutter Pipeline)**:
  - **Pre-rendered Offscreen Sprites**: Gạch 3D bo góc 4 cạnh, ô preview đặt khối, ô nhấp nháy báo ăn hàng, mảnh vỡ gốm, ngôi sao và chữ bắn lên Arcade (`GREAT!`, `COMBO ×N ★`, `+Điểm`, `ALL CLEAR! +300`) được vẽ sẵn một lần vào cache ảnh offscreen (`drawImage` trực tiếp mỗi khung hình — không còn `strokeText`, `measureText`, hay dựng lại path mỗi frame).
  - **Kéo khối & Preview bằng Canvas (`0` RecalcStyle lúc lướt ngón tay)**: `#drag-ghost-canvas` dùng hộp cố định GPU `opacity`/`visibility` không đụng layout; preview vị trí đặt & hàng sắp nổ vẽ trực tiếp trên `#fx-canvas` giúp loại bỏ hàng trăm lần tính lại style khi rê khối.
  - **1 vòng lặp VSync duy nhất (`mainLoop`)**: Đồng bộ tọa độ kéo khối, rung bảng thuần dịch chuyển `translate3d`, đếm điểm HUD cô lập (`contain: layout style`, animation `transform` thuần) và pháo hoa trong đúng 1 nhịp `requestAnimationFrame`, kết hợp dời `localStorage` sang lúc rảnh (`450ms`).
  - **Âm thanh Shared-Bus Web Audio (`Sound v8`)**: Khởi tạo sẵn `AudioContext` khi rảnh để bỏ khựng chạm đầu tiên, thay bộ lọc từng nốt bằng 2 bus lọc dùng chung (`warmBus` / `brightBus`) và giới hạn đa âm thông minh (`14` voice max).
- **Giao diện chuẩn Block Blast gốc (4-Zone Arcade Template)**:
  - Thanh HUD tối giản với **Vương miện Kỷ lục (`👑 Best`)** góc trên trái và cụm điều khiển gọn gàng góc trên phải.
  - **Điểm số Hero cỡ lớn** căn giữa ngay phía trên bàn cờ kèm dải Combo/Vi mô cố định chiều cao chống giật khung hình; gạch **3D vát cạnh 4 chiều** đổ khối sắc nét và đổi màu toàn bộ hàng/cột sắp ăn theo đúng màu mảnh đang kéo.
  - **Khay 3 mảnh mở không viền đóng hộp** nhận chạm toàn dải khay, tự tìm mảnh gần nhất nếu lướt hụt nhẹ vào khe trống.
- **Thao tác nhanh mượt tối đa (0ms Input Dead-Zone)**:
  - **Không khóa màn hình khi ăn hàng**: Bỏ độ trễ khóa — hiệu ứng vỡ gạch & tia sáng chạy trên Canvas 2D `120fps` trong khi bạn nhấc ngay mảnh tiếp theo mà không bị hụt nhịp.
  - **Nhấc khối tức thì ngay khi chạm (`pointerdown`)**: Theo dõi `getCoalescedEvents()`, mở rộng bán kính bắt ô mượt `1.18` ô có `hysteresis`, bảo vệ trượt tay 55ms khi nhấc ngón cái và chống Safari kéo nhầm cuộn trang.
  - **DOM Pooling & Zero-GC Engine**: Tái sử dụng sẵn node bóng kéo + khay khối (`0` cấp phát DOM trong lúc chơi), loại bỏ closure `setTimeout` từng ô, dọn node Web Audio Safari ngay khi phát xong và dùng Canvas `O(1)` swap-and-pop.
- **Chuẩn thông số Block Blast Classic (8×8)**:
  - **41 hình khối chuẩn** (bao gồm chéo 2–3 ô, không xoay khối), công thức `10 × L × (L − 1) × C`, chuỗi Combo 2 lượt đệm và thưởng **All-Clear +300**.
- **Trắc nghiệm Kinh tế vi mô khi Game Over → Hồi sinh (Revive Blast)**:
  - Hết nước đi sẽ mở bài kiểm tra lý thuyết song ngữ (**Song ngữ / Tiếng Việt / English**) — trả lời đúng để dọn vùng bảng dày nhất và chơi tiếp; trả lời sai lưu vào **Sổ tay ôn tập (Study Journal)**.

---

## Phạm vi kiến thức / Chapter Scope (Ch. 1–14 · 65 câu thuần lý thuyết)

Ngân hàng **65 câu hỏi thuần lý thuyết** (5 câu/chương, **0 bài tập tính toán**, chuẩn giáo trình Mankiw / NEU) chỉ bao gồm **13 chương từ Chương 1 đến Chương 14** (bỏ qua Chương 12 và tuyệt đối không có Chương 15 trở đi):

| Nhóm / Part | Chương / Chapters | Nội dung trọng tâm / Focus | Số câu |
| :--- | :--- | :--- | :---: |
| **Nền tảng & Cung cầu** *(Foundations & Markets)* | **Ch. 1 – Ch. 5** | 10 nguyên lý, tư duy kinh tế học, lợi thế so sánh & thương mại, cung–cầu, độ co giãn | **25** |
| **Chính sách & Khu vực công** *(Policies & Public Sector)* | **Ch. 6 – Ch. 11** | Kiểm soát giá & thuế, thặng dư & hiệu quả thị trường, tổn thất vô ích của thuế, thương mại quốc tế, ngoại tác & định lý Coase, hàng hóa công & tài nguyên chung | **30** |
| **Chi phí & Cạnh tranh** *(Costs & Competition)* | **Ch. 13 – Ch. 14** | Chi phí kế toán vs. chi phí kinh tế, hình dạng đường chi phí (MC cắt ATC/AVC tại min), quyết định đóng cửa / rời ngành trong thị trường cạnh tranh hoàn hảo | **10** |
| **Tổng cộng / Total** | **13 chương (Ch. 1–14)** | **100% Pure Theory · Song ngữ Việt–Anh** | **65** |

Bạn có thể lọc nhanh phạm vi chương ôn tập bất cứ lúc nào qua nút **Scope** trên thanh tiêu đề.

---

## Cách chạy trên máy / How to Run Locally

Không cần cài đặt bất kỳ công cụ build nào:

1. **Tải về**: Tải file ZIP từ GitHub hoặc clone repository:
   ```bash
   git clone https://github.com/trinhcaobinhminh/claude-block-blast-micro.git
   ```
2. **Mở chơi ngay**: Nhấp đúp vào file `index.html` để mở trực tiếp trong trình duyệt (`file://` hoạt động đầy đủ).
   - *(Tùy chọn)* Nếu muốn chạy qua local HTTP server:
     ```bash
     cd claude-block-blast-micro
     python3 -m http.server 8000
     ```
     Sau đó truy cập `http://localhost:8000`.

---

## Điều khiển / Controls

- **Chuột / Cảm ứng (Pointer & Touch)**:
  - **Kéo & thả**: Giữ khối ở khay 3 mảnh và kéo lên bàn cờ 8×8 (trên màn hình cảm ứng, khối tự động nâng cao hơn đầu ngón tay để dễ căn chỉnh).
  - **Chạm để chọn & chạm để đặt**: Nhấn vào một mảnh ở khay để chọn, sau đó nhấn vào ô đích trên bàn cờ để đặt.
- **Bàn phím (Keyboard)**:
  - `1`, `2`, `3`: Chọn nhanh mảnh tương ứng trong khay.
  - `Esc`: Hủy chọn mảnh hiện tại hoặc đóng hộp thoại Quiz / Scope / Study Journal.

---

## Cấu trúc dự án / Project Structure

```text
claude-block-blast-micro/
├── index.html        # Giao diện chính & các modal/drawer
├── styles.css        # Hệ màu Claude Warm Parchment / Charcoal & hiệu ứng
├── js/
│   ├── questions.js  # Ngân hàng 65 câu thuần lý thuyết Ch. 1–14 (song ngữ)
│   ├── sound.js      # Bộ tổng hợp âm thanh Web Audio offline
│   ├── engine.js     # Logic bàn cờ 8×8, sinh mảnh, combo, Revive Blast
│   └── app.js        # Điều khiển UI, kéo thả, Quiz, Study Journal, localStorage
├── .gitignore
└── README.md
```
