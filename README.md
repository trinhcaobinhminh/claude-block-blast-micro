# Micro Blast (v7.0)

**Block Blast 8×8 chuẩn giao diện & thông số kỹ thuật gốc, tối ưu tốc độ 120fps cùng hiệu ứng rung vật lý (spring camera shake), gạch vát 3D vỡ hạt, chữ bắn lên arcade & âm thanh dội trầm cực thỏa mãn khi chơi trên điện thoại, kết hợp ôn tập lý thuyết Kinh tế vi mô (Chương 1–14)** trong hệ màu giấy ấm (*Warm Parchment*) & than ấm (*Warm Charcoal*) lấy cảm hứng từ Anthropic Claude. Hỗ trợ cài trực tiếp lên màn hình chính iPhone (iOS PWA khởi động tức thì offline 100%), pháo hoa Canvas 2D và âm thanh Web Audio tổng hợp chuẩn iOS Safari.

> **English Summary:** **Micro Blast v7.0** is a zero-build, instant-boot iOS/Mobile & Desktop Block Blast puzzle game adopting the authentic 4-zone Block Blast Arcade template (top Crown Best bar, giant centered Hero Score, 3D beveled mineral stoneware 8×8 board, and borderless 3-piece spawner dock) styled in Anthropic Claude's Warm Parchment & Charcoal editorial palette. v7.0 pushes smoothness & tactile juice further with a 0ms-latency procedural GPU spring camera shake, velocity-reactive piece drag tilt, Canvas 2D rounded beveled tile shatter, center-out clear sweep beams, non-overlapping Canvas arcade callout typography, placement micro-sparks, low-end acoustic punch, and pooled zero-closure animations, paired with a **bilingual pure-theory Microeconomics quiz** strictly covering **Chapters 1–14** on Game Over.

---

## Tính năng & Tối ưu hóa v7.0 / Features & Juice Upgrades

- **Cảm giác chạm & hiệu ứng "cực thỏa mãn" (`v7.0` Tactile Juice Engine)**:
  - **Hiệu ứng rung vật lý GPU (Procedural Spring Shake)**: Rung nảy ngay tức thì `0ms` từ lực chạm nhẹ khi thả khối (`place`), giật gọn theo hướng nổ khi ăn 1 hàng (`clear1`), dội mạnh ở multi-line/combo (`clear2`) tới rung sâu + chớp sáng ấm toàn bảng khi All-Clear / Combo ×4+ / Revive (`mega`). Tôn trọng `prefers-reduced-motion`.
  - **Chữ bắn lên chuẩn Arcade trên Canvas 2D**: `+Điểm`, `GREAT!`, `AMAZING!`, `EXCELLENT!`, `UNBELIEVABLE!`, `COMBO ×N ★`, `ALL CLEAR! +300` và `KỶ LỤC MỚI!` nảy theo vật lý đàn hồi có viền nét, bóng đổ 3D, lóe sao quanh chữ, tự căn lề chống cắt cạnh màn hình hẹp và tự tách tầng để không đè chữ khi nổ liên tiếp.
  - **Animation 120fps toàn phần**: Nghiêng nhẹ khối theo vận tốc ngón tay khi kéo nhanh, bung nhẹ khi nhấc khối & bật gọn khi trả về khay, tia quét nổ tỏa 2 chiều từ đúng tâm khối đặt, mảnh gạch 3D bo góc vát cạnh vỡ kèm tàn lửa ngay cả ở nước đi thường.
  - **Âm thanh dội trầm (`Sound v7`)**: Thêm xung bass trầm khi thả khối & phá hàng giúp loa iPhone cảm nhận rõ độ "nặng tay", kết hợp thang âm ngũ cung vút cao tới Combo ×10 và hợp âm Kỷ lục mới.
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
