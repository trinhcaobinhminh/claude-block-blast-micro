# Micro Blast (v5.0)

**Block Blast 8×8 chuẩn thông số kỹ thuật gốc tối ưu 120fps mượt mà cho điện thoại & iPhone PWA kết hợp ôn tập lý thuyết Kinh tế vi mô (Chương 1–14)** trong giao diện giấy ấm (*Warm Parchment*) & than ấm (*Warm Charcoal*) lấy cảm hứng từ Anthropic Claude. Hỗ trợ cài trực tiếp lên màn hình chính iPhone (iOS PWA chơi offline 100%), kéo-thả 1:1 không trễ khung hình, pháo hoa Canvas 2D tối ưu GPU và âm thanh Web Audio tổng hợp chuẩn iOS Safari.

> **English Summary:** **Micro Blast** is a zero-build, offline-ready iOS/Mobile & Desktop Block Blast puzzle game styled in Anthropic Claude's Warm Parchment & Charcoal editorial palette. Built to match official Block Blast technical mechanics (8×8 grid, 41 polyominoes, `10 × L × (L-1) × C` combo math, 2-grace-move streak window, `+300` all-clear bonus, color-matched clear previews, and zero-lag 1:1 touch drag + mobile-first iOS PWA layout), paired with a **bilingual pure-theory Microeconomics quiz** strictly covering **Chapters 1–14** on Game Over.

---

## Tính năng & Tối ưu hóa v5.0 / Features & Mobile Optimization

- **Chuẩn thông số Block Blast gốc (Classic 8×8)**:
  - **41 hình khối chuẩn** (bao gồm thanh 1–5 ô, vuông 2×2 & 3×3, góc L 3–5 ô, chữ T, S/Z và đường chéo 2–3 ô; không xoay khối).
  - **Công thức tính điểm & Combo chuẩn**: `+1` điểm/ô đặt; ăn 1 hàng/cột = `10 × C`, ăn đồng thời `L ≥ 2` hàng/cột = `10 × L × (L − 1) × C`; giữ chuỗi Combo trong tối đa 2 nước không ăn liên tiếp (hiển thị qua 2 chấm đếm ngược trên huy hiệu `COMBO`) và reset ở nước thứ 3; thưởng **All-Clear +300**.
  - **Chiếu sáng theo màu khối & chia khay thông minh**: Hàng/cột sắp ăn sáng lên đúng màu khối đang kéo; thuật toán giải MRV siêu nhẹ tìm bộ 3 mảnh có lời giải kèm ưu tiên mảnh phá thế khi bàn cờ > 52% mà không gây khựng GC trên điện thoại.
- **Kéo thả 1:1 siêu mượt & Tối ưu chuyên biệt cho Điện thoại (Mobile / iPhone)**:
  - **Không trễ, không giật khung hình**: Lướt nhấc khối 72ms mượt rồi bám 1:1 trực tiếp theo ngón tay (loại bỏ lực kéo lệch cạnh ô), khử toàn bộ forced reflow, diff-render bàn cờ, tối ưu Canvas 2D không cấp phát gradient mỗi frame và lưu tiến độ bất đồng bộ.
  - **Công thái học cho ngón cái**: Tự nâng khoảng sáng cao hơn cho khối dài/cao (`touchLift` thích ứng), khóa `touch-action: none` chống cuộn trang/zoom nhầm, chặn menu nhấn giữ Safari, hỗ trợ rung phản hồi xúc giác (Android Haptics) và hiển thị trọn 1 màn hình chuẩn mọi iPhone (`env(safe-area-inset)`).
- **Trắc nghiệm Kinh tế vi mô khi Game Over → Hồi sinh (Revive Blast)**:
  - Hết nước đi sẽ mở bài kiểm tra lý thuyết song ngữ (**Song ngữ / Tiếng Việt / English**).
  - **Trả lời đúng**: Mở khóa **Revive Blast** — dọn sạch vùng 4×4 hoặc 2 hàng + 2 cột đặc nhất trên bàn cờ, giữ nguyên điểm số và tiếp tục ván chơi.
  - **Trả lời sai**: Xem giải thích chi tiết song ngữ, lưu vào **Sổ tay ôn tập (Study Journal)** để xem lại lỗi sai và mức độ nắm vững từng chương.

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
