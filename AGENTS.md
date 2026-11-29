# AGENTS.md — Hướng Dẫn & Quy Tắc Dự Án Thiệp Tốt Nghiệp (Graduation 2026)

Tài liệu này là **sổ tay hướng dẫn cho người dùng** đồng thời là **bộ quy tắc tự động nạp cho AI** trong mọi phiên làm việc tại workspace này.

---

## 1. Bối cảnh & Kiến trúc dự án

- **Mục tiêu:** Bản web thiệp mời tốt nghiệp của **Lê Thị Kim Thùy** (clone từ `https://graduation2026.canva.link/` với độ giống >90% giao diện & chuyển động).
- **Phân vùng thư mục:**
  - `product/` — **Thư mục code chính thức duy nhất** (dùng để chạy local và deploy lên Vercel).
  - `reference/` (`page1.html`, `page2.html`) và `page_1/`, `page_2/` — **Tài nguyên gốc dùng để đối chiếu**, tuyệt đối không sửa các file trong `reference/`.
- **Kiến trúc tách biệt Page 1 & Page 2 (Bắt buộc giữ nguyên):**
  - **Page 1 (`product/`):**
    - `index.html`: Khung bìa thiệp 360×720 với phong bì đóng và con dấu sáp (`#seal`).
    - `style.css`: Bố cục, vị trí tuyệt đối và font chữ của Page 1.
    - `main.js`: Co giãn khung 360×720 vừa màn hình (`#fit`) và điều hướng sang `./page2/index.html` khi bấm `#seal`.
    - `intro.css` + `intro.js`: Hiệu ứng trượt lên lần lượt khi mở Page 1 và trượt mờ đi khi bấm con dấu.
    - `assets/`: 4 ảnh (`bg-lily.png`, `cap.png`, `envelope.png`, `seal.png`) và 3 font (`script.woff`, `caps.woff`, `handle.woff`).
  - **Page 2 (`product/page2/`):**
    - `index.html`: Nội dung 6 màn hình chi tiết thiệp mời (Lời mời, Lời cảm ơn & Lịch trình, Location Guide & Bản đồ Google Maps, Liên hệ, Photo Diary, Lời kết).
    - `enhance.css` + `enhance.js`: Hiệu ứng xuất hiện khi cuộn (`IntersectionObserver` trên `.ZRRuDw`) và CSS tinh chỉnh riêng (ẩn footer Canva, style link bản đồ).
    - `assets/`: 87 file ảnh và font được tách từ trang Canva gốc.
  - **Công cụ & Kiểm thử (`product/tools/`):**
    - `test-playwright.js`: Bộ kiểm thử tự động E2E bằng Playwright cho cả Page 1 và Page 2.
    - `build-page2.js`: Script dựng lại `page2/index.html` từ `reference/page2.html` (chỉ chạy khi cần khôi phục từ bản gốc).
    - `fix-text-whitespace.js`: Chuẩn hóa khoảng trắng trong các thẻ chữ `<span class="a_GcMg">`.
    - `patch-maplink.js`: Gắn link Google Maps cho dòng `"Link Map dưới nì nè"`.
    - `check-page2.js`: Kiểm tra nhanh cấu trúc HTML, ảnh thiếu và thẻ đóng/mở.

---

## 2. Quy tắc bắt buộc cho AI (AI Guardrails)

1. **Tự kiểm thử bằng Playwright trước khi báo cáo kết quả:**
   - Sau bất kỳ chỉnh sửa nào về HTML/CSS/JS, AI **bắt buộc** phải chạy:
     ```powershell
     cd "c:\Users\Ho Phi Hung\Downloads\project Antigravity IDE\thiep2\product"
     node tools\test-playwright.js
     ```
   - Chỉ được báo cáo hoàn thành khi Playwright xác nhận:
     - Page 1 tải đủ 4/4 ảnh, kích hoạt `.ready`.
     - Click `#seal` chuyển sang `/page2/index.html` thành công.
     - Page 2 tải được `enhance.css` và `enhance.js` (`hasJsReveal: true`), 55/55 ảnh hiển thị (`brokenImgs: []`), 82/82 phần tử có `data-fx` và kích hoạt `.rv-in` khi cuộn, không có chữ tràn khung (`overflowTexts: []`), và `Console/Page errors: []` (0 lỗi).

2. **Tách biệt tuyệt đối Page 1 và Page 2:**
   - Không gộp chung CSS/JS hay DOM của Page 1 và Page 2 vào cùng một file.
   - Khi sửa Page 1 chỉ chạm vào `product/index.html`, `style.css`, `main.js`, `intro.css`, `intro.js`.
   - Khi sửa hiệu ứng hoặc giao diện Page 2, ưu tiên sửa trong `product/page2/enhance.css` và `product/page2/enhance.js`.

3. **5 Điều cấm kỵ với `product/page2/index.html`:**
   - **KHÔNG dùng Format Document / Prettier** lên `page2/index.html`:
     1. Canva đặt `white-space: pre` / `pre-wrap` trên chữ, nên xuống dòng + thụt lề bên trong `<span class="a_GcMg">` sẽ biến thành khoảng trắng thật, đẩy chữ nhảy ra ngoài khung.
     2. Làm vỡ dấu nháy kép `"` trong thuộc tính `srcdoc="..."` của `<iframe>` bản đồ Google Maps và làm hỏng cặp thẻ đóng/mở `<iframe>` lồng nhau.
   - **KHÔNG giữ thẻ `<meta http-equiv="content-security-policy">` ở trang chính:** Thẻ CSP của SingleFile có `script-src 'unsafe-inline' data:` sẽ chặn trình duyệt tải `enhance.js`. (Lưu ý: thẻ CSP nằm bên trong `srcdoc` của `<iframe>` bản đồ thì giữ nguyên).
   - **KHÔNG thêm `crossorigin="anonymous"` vào thẻ `<img>`:** Sẽ làm ảnh bị chặn khi mở qua `file://`.
   - **KHÔNG tách ảnh `data:image/webp;base64,...` bên trong `srcdoc` của `<iframe>` bản đồ ra file ngoài:** Vì CSP nội bộ của `<iframe>` chỉ cho phép `img-src 'self' data:`.
   - **KHÔNG dùng thuộc tính `transform` trong CSS hiệu ứng:** Các phần tử của Canva đã có `style="transform: translate(...) rotate(...) scale(...)"`. Mọi hiệu ứng chuyển động phải dùng thuộc tính CSS độc lập: `translate`, `scale`, `rotate`, `opacity`.

---

## 3. Hướng dẫn thao tác nhanh cho Người dùng

### 3.1. Chạy dự án ở máy (Local)
```powershell
cd "c:\Users\Ho Phi Hung\Downloads\project Antigravity IDE\thiep2\product"
python -m http.server 8000
```
Mở trình duyệt tại: `http://localhost:8000` (hoặc dùng tiện ích **Live Server** của VS Code mở `product/index.html`).

### 3.2. Chạy kiểm thử tự động Playwright
```powershell
cd "c:\Users\Ho Phi Hung\Downloads\project Antigravity IDE\thiep2\product"
node tools\test-playwright.js
```

### 3.3. Tùy chỉnh hiệu ứng từng phần tử trên Page 2
Mỗi khối nội dung trên Page 2 là một thẻ `<div id="..." class="DF_utQ _0xkaeQ" ...>`. `enhance.js` tự động gán `data-fx`, nhưng bạn có thể **ghi đè thủ công** bằng cách thêm thuộc tính `data-fx=" tên_hiệu_ứng "` vào thẻ đó:

| Giá trị `data-fx` | Hiệu ứng hiển thị khi cuộn tới |
|---|---|
| `rise` | Trượt nhẹ từ dưới lên (36px) + hiện dần (0.9s) |
| `rise-slow` | Trượt từ dưới lên chậm rãi (48px, 1.3s) — hợp cho tiêu đề lớn |
| `lines` | Từng dòng chữ bên trong hiện lần lượt cách nhau 140ms |
| `slide-left` | Bay từ bên trái vào (-70px) kèm nghiêng nhẹ `-6deg` rồi ngay ngắn lại |
| `slide-right` | Bay từ bên phải vào (+70px) kèm nghiêng nhẹ `+6deg` rồi ngay ngắn lại |
| `zoom` | Phóng to mượt từ 82% lên 100% |
| `fade` | Hiện mờ dần tại chỗ (1.4s) — dùng cho ảnh nền lớn |
| `draw` | Kẻ đường thẳng từ trái sang phải (`scale: 0 1` → `1 1`) |

### 3.4. Hướng dẫn Deploy lên Vercel
Khi import repo GitHub `hophihung/thiep` (nhánh `main`) lên Vercel:
- **Root Directory:** Nhấn **Edit** → điền **`product`** (bắt buộc để Vercel trỏ đúng vào thư mục `product`).
- **Application / Framework Preset:** Chọn **Other**.
- **Build and Output Settings:** Để trống mặc định.
- Nhấn **Deploy**.

---

## 4. Nhật ký sự cố & Cách khắc phục nhanh

| Triệu chứng | Nguyên nhân | Cách khắc phục |
|---|---|---|
| Chữ ở Page 2 bị giãn cách xa hoặc nhảy ra ngoài khung | Lỡ bấm *Format Document* trong VS Code làm chèn khoảng trắng vào `<span class="a_GcMg">` | Chạy `node tools/fix-text-whitespace.js` trong thư mục `product/` |
| Page 2 đứng yên, không có hiệu ứng cuộn, server không thấy tải `enhance.js` | Có thẻ `<meta http-equiv="content-security-policy">` trong `<head>` của `page2/index.html` chặn script ngoài | Xóa thẻ `<meta http-equiv="content-security-policy" ...>` ở ngoài `srcdoc`, rồi chạy `node tools/test-playwright.js` |
| Phần *Location Guide* mất chữ hoặc ô bản đồ chỉ hiện mũi tên xanh trên nền xám | `srcdoc` của `<iframe>` bản đồ bị vỡ dấu nháy kép hoặc cắt nhầm thẻ `</iframe>` con | Khôi phục khối `<iframe ...>...</iframe>` (từ `<iframe` đầu tiên đến `</iframe>` cuối cùng) từ `reference/page2.html` |
| Bấm vào bản đồ bị lỗi `maps.google.com refused to connect (ERR_BLOCKED_BY_RESPONSE)` | `<iframe>` thiếu quyền thoát sandbox hoặc chưa có lớp phủ link | Đảm bảo `sandbox` của iframe có `allow-popups-to-escape-sandbox`, chữ `"Link Map dưới nì nè"` bọc trong `<a class="map-link">`, và sau `</iframe>` có `<a class="map-box-overlay">` trỏ tới `https://maps.google.com/?cid=16361473723713521753` |
