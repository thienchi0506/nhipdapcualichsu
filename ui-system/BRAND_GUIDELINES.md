# QUY CHUẨN NHẬN DIỆN THƯƠNG HIỆU & KIẾN TRÚC HỆ THỐNG GIAO DIỆN
## DẤU CHÂN LỊCH SỬ — ĐẠI VIỆT HÙNG CA (*Enterprise Heritage Design System*)

- **Mã tài liệu:** `ui-system/BRAND_GUIDELINES.md`
- **Chuyên gia biên soạn (Agent ID):** `A49` (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
- **Phân khu quản lý:** Mục Chính 5 — Tổng Công Trình Sư `LEAD-05`
- **Dải công việc:** `T1009–T1029` (Quy chuẩn Thương hiệu & Kiến trúc Bảo trì: `T1020–T1029`)
- **Phiên bản hệ thống:** `1.0.0` (Chuẩn WCAG 2.2 AA/AAA · Core Web Vitals · Schema.org · Modern Web Guidance)

---

## 1. Nhận Diện Thương Hiệu & Triết Lý Mỹ Học (*Brand Identity & Philosophy*)

### 1.1. Định danh chính thức
| Thuộc tính thương hiệu | Giá trị chuẩn bắt buộc | Ngữ cảnh áp dụng |
| :--- | :--- | :--- |
| **Tên thương hiệu đầy đủ** | **Dấu Chân Lịch Sử — Đại Việt Hùng Ca** | `og:site_name`, Schema.org `EducationalOrganization` / `WebSite`, `application-name`, tiêu đề hậu tố trang |
| **Tên biểu ngữ PWA** | **Dấu Chân Lịch Sử — Hào Khí Ngàn Năm** | `manifest.json` (`name`), trang chào Cổng Vào |
| **Tên rút gọn màn hình chính** | **Dấu Chân Sử** | `manifest.json` (`short_name`), `apple-mobile-web-app-title` |
| **Ngôn ngữ & Bản địa hóa** | `lang="vi"` · `og:locale="vi_VN"` · `inLanguage: "vi-VN"` | Toàn bộ 13 trang chức năng & siêu dữ liệu có cấu trúc |

### 1.2. Triết lý thiết kế "Enterprise Heritage" (Di Sản Đương Đại)
Hệ thống giao diện **Dấu Chân Lịch Sử — Đại Việt Hùng Ca** kết hợp ngôn ngữ tạo hình cung đình – văn hiến Việt Nam với kỷ luật kỹ thuật phần mềm hiện đại:
1. **Chất liệu bản địa có chiều sâu:** Tái hiện độ sâu trầm mặc của **Sơn Mài Thếp Vàng Đông Sơn** (chế độ tối mặc định) và sự thanh nhã của **Giấy Điệp Trúc Thư Mộc Bản** (chế độ sáng khảo cứu), sử dụng vân vector SVG nội tuyến siêu nhẹ (`~400B`), không dùng bộ lọc `<feTurbulence>` gây nghẽn GPU.
2. **Độ chính xác học thuật & khảo thí:** Mọi dữ liệu lịch sử, mốc niên đại, đồng hồ thi cử, thủy triều Bạch Đằng đều ưu tiên tính dễ đọc tuyệt đối, chữ số đồng rộng (`tabular-nums`) chống rung lắc bố cục và tương phản đạt chuẩn **WCAG 2.2 AA/AAA**.
3. **Tôn trọng không gian 2D/3D tương tác:** Giao diện lớp vỏ (*App Shell*) nhường trọn vẹn quyền ưu tiên dựng hình cho các vùng `<canvas>` WebGL 3D, `<model-viewer>` cổ vật và sa bàn chiến thuật.

### 1.3. Biểu trưng & Hệ thống Icon Đông Sơn
- **Biểu trưng trung tâm (`assets/icons/`):** Mặt Trời Trống Đồng Đông Sơn 14 tia tỏa sáng cùng đôi Chim Lạc bay ngược chiều kim đồng hồ trên nền sơn son thếp vàng:
  - `assets/icons/icon.svg` (`512x512` vector sắc nét mọi mật độ điểm ảnh — Favicon ưu tiên số 1).
  - `assets/icons/icon-192.png` (`192x192` — Favicon raster dự phòng & `apple-touch-icon`).
  - `assets/icons/icon-512.png` (`512x512` — Logo chính thức trong PWA & Schema.org `ImageObject`).
  - `assets/icons/icon-maskable.png` (`512x512` — Maskable icon chuẩn Android Adaptive).
- **Hệ thống biểu tượng giao diện (`ui-system/icons-dongson.js`):** Cung cấp 60 biểu tượng vector nguyên bản qua `window.DclsIcons` trên lưới chuẩn `viewBox="0 0 24 24"`, nét mảnh `stroke-width="1.5"`, tự động kế thừa `currentColor` và gắn `aria-hidden="true"` cho biểu tượng trang trí.

---

## 2. Kiến Trúc Bảng Màu Kép: Sơn Mài Hoàng Kim & Trúc Thư Giấy Điệp

Toàn bộ màu sắc được quản lý tập trung tại `ui-system/tokens.css` theo **Kiến trúc 3 Tầng (*3-Tier Token Architecture*)**. Khi phát triển hoặc bảo trì giao diện, **CHỈ sử dụng biến ngữ nghĩa Tầng 2 (`--dcls-*`)**, tuyệt đối không gán cứng mã màu HEX hay dùng màu phẳng ngoài hệ thống (như `#F0F2F5`, `#18191A`, `#242526`).

### 2.1. Tầng 1 — Thang Sắc Độ Nguyên Bản (*Primitive Scales*)
Bảy dải sắc độ bất biến theo chủ đề dùng làm nguồn tham chiếu nội bộ trong `:root`:
- **Hoàng Kim Đông Sơn (`--gold-50` .. `--gold-950`):** Trọng tâm `--gold-500: #D4AF37`, `--gold-300: #F5D77F`, `--gold-700: #9A7412`.
- **Chu Sa Cung Đình (`--vermilion-50` .. `--vermilion-950`):** Trọng tâm `--vermilion-700: #8E2424`, `--vermilion-750: #8B2500`, `--vermilion-600: #A93226`.
- **Sơn Mài & Gỗ Mun (`--lacquer-950` .. `--lacquer-50`, `--ink-ebony: #24150B`):** Trọng tâm `--lacquer-950: #0F0B09`, `--lacquer-900: #18120E`, `--lacquer-850: #221914`.
- **Giấy Điệp Trúc Thư (`--parchment-50` .. `--parchment-900`):** Trọng tâm `--parchment-50: #FFFDF9`, `--parchment-100: #F6F1E5`, `--parchment-200: #EFE7D4`.
- **Ngọc Bích (`--jade-50` .. `--jade-950`):** Thành công / Đáp án đúng / Thủy quân (`#1F7A6B` / `#196F3D`).
- **Thanh Lam (`--cobalt-50` .. `--cobalt-950`):** Thông tin / Khảo cứu / Dòng chảy (`#2E6FA3` / `#1A5276`).
- **Hổ Phách (`--amber-50` .. `--amber-950`):** Cảnh báo / Đang làm / Lửa chiến trường (`#D9822B` / `#B45309`).

### 2.2. Tầng 2 — Bảng Đối Chiếu Biến Ngữ Nghĩa (`--dcls-*`) Giữa Hai Chế Độ

| Nhóm | Token chuẩn (`--dcls-*`) | Sơn Mài Hoàng Kim (`dark` — Mặc định) | Trúc Thư Giấy Điệp (`truc-thu` / `light`) | Vai trò sử dụng & Tương phản WCAG 2.2 |
| :--- | :--- | :--- | :--- | :--- |
| **Surfaces** | `--dcls-bg-canvas` | `#0F0B09` | `#F6F1E5` | Nền tổng thể khung nhìn (`<html>`, `<body>`) |
| | `--dcls-surface-1` | `#18120E` | `#FFFDF9` | Bề mặt thẻ bài chính, khung nội dung cấp 1 |
| | `--dcls-surface-2` | `#221914` | `#EFE7D4` | Khối nội dung phụ, hộp trích dẫn, thẻ lồng nhau |
| | `--dcls-surface-3` | `#2C211A` | `#E5D9BF` | Bề mặt hover nhẹ, thanh phân tách, đầu bảng |
| | `--dcls-surface-elevated` | `#362820` | `#FFFFFF` | Hộp thoại `<dialog>`, Popover, Dropdown nổi |
| | `--dcls-surface-glass` | `rgba(24, 18, 14, 0.84)` | `rgba(246, 241, 229, 0.90)` | Thanh điều hướng kính mờ, bảng HUD chiến thuật |
| | `--dcls-surface-inset` | `#130E0B` | `#F2EAD8` | Ô nhập liệu lõm, rãnh thanh tiến độ |
| **Typography** | `--dcls-text-primary` | `#F4ECD8` | `#24150B` | Văn bản chính (Tương phản AAA `> 14.5:1`) |
| | `--dcls-text-secondary` | `#C8B89E` | `#58402E` | Văn bản phụ, mô tả thẻ (Tương phản AAA/AA `> 8.0:1`) |
| | `--dcls-text-muted` | `#A6947C` | `#6E523D` | Chú thích nhỏ, mốc thời gian (Đạt chuẩn AA `> 5.8:1`) |
| | `--dcls-text-accent` | `#F5D77F` | `#8B2500` | Từ khóa nhấn mạnh, liên kết biên tập, nhãn Eyebrow |
| | `--dcls-text-on-gold` | `#1A1109` | `#120A04` | Chữ tối đặt trên nền nút/huy hiệu vàng đồng |
| | `--dcls-text-on-vermilion` | `#FFFDF9` | `#FFFDF9` | Chữ sáng đặt trên nền nút chu sa cung đình |
| **Accents** | `--dcls-gold` | `#D4AF37` | `#9A7412` | Nhấn thương hiệu chính, viền chạm khắc, Focus Ring tối |
| | `--dcls-gold-bright` | `#F5D77F` | `#B88917` | Trạng thái hover ánh kim, biểu tượng vinh danh |
| | `--dcls-gold-soft` | `rgba(212, 175, 55, 0.14)` | `rgba(154, 116, 18, 0.12)` | Nền huy hiệu niên đại (`.dcls-era-pill`), tab đang chọn |
| | `--dcls-vermilion` | `#8E2424` | `#8B2500` | Nút hành động chính (CTA), ấn triện, Focus Ring sáng |
| | `--dcls-vermilion-hover` | `#A93226` | `#A93226` | Trạng thái hover của nút Chu Sa |
| | `--dcls-jade` | `#1F7A6B` | `#196F3D` | Đáp án đúng, hoàn thành, trạng thái trực tuyến |
| | `--dcls-cobalt` | `#2E6FA3` | `#1A5276` | Liên kết tra cứu, thông tin bổ trợ, thủy triều |
| | `--dcls-amber` | `#D9822B` | `#B45309` | Cảnh báo thời gian thi, câu đánh dấu xem lại |
| **Borders** | `--dcls-border-subtle` | `rgba(212, 175, 55, 0.14)` | `#E6DAC3` | Đường kẻ chia hàng mảnh trong bảng/danh sách |
| | `--dcls-border-default` | `rgba(212, 175, 55, 0.22)` | `#D8C7A8` | Viền mặc định cho thẻ bài và vùng chứa |
| | `--dcls-border-gold` | `rgba(212, 175, 55, 0.46)` | `#C4A466` | Viền nhấn cổ vật, hộp thoại, ô nhập liệu đang chọn |
| | `--dcls-border-strong` | `rgba(212, 175, 55, 0.72)` | `#9A7412` | Viền tương phản cao (đạt chuẩn WCAG 1.4.11 `>= 3:1`) |
| **Shadows** | `--dcls-shadow-sm` | `0 2px 8px rgba(0,0,0,0.42)` | `0 2px 8px rgba(60,32,14,0.06)` | Độ nổi cấp 1 (Thẻ bài tĩnh, thanh công cụ) |
| | `--dcls-shadow-md` | `0 8px 24px rgba(0,0,0,0.56)` | `0 6px 20px rgba(60,32,14,0.10)` | Độ nổi cấp 2 (Thẻ hover, Popover, Dropdown) |
| | `--dcls-shadow-lg` | `0 18px 48px rgba(0,0,0,0.72)` | `0 16px 40px rgba(60,32,14,0.16)` | Độ nổi cấp 3–4 (Modal cổ thư, Ngăn kéo Drawer) |
| | `--dcls-shadow-gold` | Hào quang vàng kim ấm | Bóng chu sa – hổ phách | Nhấn vinh danh Bảng Vàng, nút CTA chủ đạo |

### 2.3. Hợp đồng Bộ chọn Chủ đề & Cầu nối Tương thích Ngược (Tầng 3)
- **Bộ chọn kích hoạt đồng thời (Bắt buộc duy trì 100%):**
  - Chế độ tối (*Sơn Mài Hoàng Kim*): `:root`, `:root[data-theme="dark"]`, `body.theme-muc-co` (`color-scheme: dark;`).
  - Chế độ sáng (*Trúc Thư Giấy Điệp*): `:root[data-theme="truc-thu"]`, `:root[data-theme="light"]`, `body.theme-truc-thu` (`color-scheme: light;`).
- **Quản lý trạng thái (`theme-controller.js`):** Lưu trữ tại `localStorage['dcls_theme']` với hai giá trị chuẩn hóa `'dark'` và `'truc-thu'` (tự động di trú khóa cũ `quanAnhHoi_theme` và ánh xạ `'light' -> 'truc-thu'`). Phát sự kiện toàn cục `dcls-theme-change` và truyền qua `postMessage` vào `#site-nav-frame` (khắc phục giới hạn kế thừa `prefers-color-scheme` trong iframe trên Safari).
- **Cầu nối Tầng 3 (*Legacy Aliases*):** `ui-system/tokens.css` duy trì ánh xạ tự động các họ biến cũ (`--bg`, `--paper`, `--ink`, `--giay-co`, `--do-ba-trau`, `--vang-dong`, `--mau-nen-toi`, `--bd938-*`, `--qah-*`) về `--dcls-*`. **Không xóa cầu nối này** nhưng mọi mô-đun mới bắt buộc viết trực tiếp bằng `--dcls-*`.

---

## 3. Hệ Thống Typography 4 Vai Trò Chuẩn Tiếng Việt

Định nghĩa tại `ui-system/typography.css`, tối ưu đặc biệt cho hệ thống dấu thanh chồng tiếng Việt (`Ấ`, `Ổ`, `Ự`, `Đ`) và khả năng phóng đại văn bản 200% (WCAG 1.4.4 & 1.4.12).

### 3.1. Ma trận 4 Vai Trò Phông Chữ

| Vai trò | Biến Token | Chuỗi Phông chữ (*Font Stack*) | Tiện ích / Lớp chuẩn | Phạm vi ứng dụng bắt buộc |
| :--- | :--- | :--- | :--- | :--- |
| **1. Display** *(Đại tự & Tiêu đề lớn)* | `--font-display` | `'Playfair Display', 'Noto Serif', Georgia, serif` | `.dcls-font-display`, `.dcls-display-hero`, `.dcls-h1`, `.dcls-h2`, `.dcls-dropcap` | Đại tự Cổng Vào, tiêu đề phân khu (`h1`, `h2`), bức trướng chiến dịch, bằng vinh danh, chữ hoa đầu đoạn |
| **2. Editorial** *(Biên khảo & Sử liệu)* | `--font-editorial` | `'Noto Serif', Georgia, serif` | `.dcls-font-editorial`, `.dcls-h3`, `.dcls-editorial-prose`, `.dcls-blockquote-imperial` | Bài đọc dài Tàng Thư Các, nội dung câu hỏi & giải thích đề thi, trích dẫn chiếu chỉ/hịch văn, lời giảng của Sử Quan AI |
| **3. UI** *(Điều khiển & Chức năng)* | `--font-ui` | `'Be Vietnam Pro', system-ui, -apple-system, sans-serif` | `.dcls-font-ui`, `.dcls-h4`, `.dcls-ui-label`, `.dcls-eyebrow`, `.dcls-era-pill` | Thanh điều hướng, nút bấm, tab, chip lọc, biểu mẫu, hộp thoại cài đặt, bình luận Quần Anh Hội, Toast & PWA |
| **4. Numeric & Code** *(Số liệu & Kỹ thuật)* | `--font-mono` | `'JetBrains Mono', ui-monospace, Consolas, monospace` | `.dcls-font-mono`, `.dcls-numeric-mono`, `.dcls-tabular`, `.dcls-code` | Đồng hồ đếm ngược khảo thí, điểm số, bảng xếp hạng, tọa độ sa bàn, mực thủy triều, bộ đếm ký tự/hạn mức AI |

### 3.2. Quy tắc Chế bản & Khả năng Đọc (*Typesetting Rules*)
1. **Thang chữ linh hoạt `clamp()` an toàn phóng thu:** Mọi biến kích cỡ (`--dcls-size-display-hero` đến `--dcls-size-era-pill`) đều kết hợp `rem + vw` với tỷ lệ `max / min <= 2.0`, đảm bảo người dùng zoom trình duyệt lên 200%–500% không bao giờ bị kẹt cỡ chữ.
2. **Độ rộng dòng & Nhịp dòng tiếng Việt:** Văn bản khảo cứu `.dcls-editorial-prose` giới hạn `max-inline-size: 68ch` và dùng `line-height: 1.78` (không đơn vị) để dấu mũ kết hợp dấu sắc/huyền/hỏi/ngã không chạm dòng trên.
3. **Ngắt dòng thông minh có kiểm soát hiệu năng:**
   - Dùng `text-wrap: balance` cho `h1`, `h2`, `h3` (tuyệt đối **không** đặt trên `*` và **không** đặt trên các nút/nhãn có khung viền hẹp như `.dcls-era-pill`).
   - Dùng `text-wrap: pretty` cho đoạn văn dài và mô tả thẻ bài để triệt tiêu từ mồ côi cuối đoạn.
4. **Chữ số đồng rộng bắt buộc (`tabular-nums`):** Mọi phần tử hiển thị số biến thiên theo thời gian thực (`<time>`, `<output>`, đồng hồ, điểm thi, lượt thích, thủy triều) phải bật `font-variant-numeric: tabular-nums lining-nums;`.
5. **Chống rơi phông hệ thống:** Luôn khai báo `font-family: inherit` cho `button, input, select, textarea, optgroup` và nạp Google Fonts đầy đủ cả 4 họ chữ (`Playfair Display`, `Noto Serif`, `Be Vietnam Pro`, `JetBrains Mono`) với `display=swap`.

---

## 4. Hệ Thước Đo Không Gian, Bo Góc & Phân Tầng Z-Index

### 4.1. Thang Khoảng Cách (`8pt Grid` / `4px Sub-grid`) & Bo Góc
- **Spacing:** `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-5` (`20px`), `--space-6` (`24px`), `--space-8` (`32px`), `--space-10` (`40px`), `--space-12` (`48px`), `--space-16` (`64px`), `--space-20` (`80px`), `--space-24` (`96px`).
- **Border Radius:** `--radius-xs` (`6px`), `--radius-sm` (`10px`), `--radius-md` (`14px`), `--radius-lg` (`20px`), `--radius-xl` (`28px`), `--radius-pill` (`9999px`).
- **Container Widths:** `--container-sm` (`640px`), `--container-md` (`768px`), `--container-lg` (`1024px`), `--container-xl` (`1280px`), `--container-2xl` (`1440px`), `--container-prose` (`68ch`).

### 4.2. Thang 10 Tầng Z-Index Toàn Cục (*Zero-Collision Stacking Scale*)
Cấm tuyệt đối việc gán các số `z-index` tự phát (`999`, `9999`, `99999`). Toàn hệ thống tuân thủ nghiêm ngặt 10 tầng:

| Tầng | Biến CSS | Giá trị | Thành phần giao diện thuộc tầng |
| :---: | :--- | :---: | :--- |
| 01 | `--z-canvas` | `1` | `<canvas>` nền 2D/WebGL 3D, hiệu ứng hạt, bản đồ sa bàn |
| 02 | `--z-hud` | `100` | Bảng điều khiển HUD trong trận, minimap, đồng hồ thủy triều |
| 03 | `--z-sticky` | `400` | Thanh lọc ghim dính, mục lục bài đọc, thanh trạng thái phụ |
| 04 | `--z-navbar` | `800` | Thanh điều hướng chính toàn trang (`.navbar`, `.site-header.qah-header`) |
| 05 | `--z-popover` | `1200` | Menu thả xuống, hộp tài khoản `.site-account-popover`, chú giải |
| 06 | `--z-drawer` | `1600` | Ngăn kéo bảng câu hỏi di động, thanh bên trượt (`.dcls-drawer`) |
| 07 | `--z-modal` | `2000` | Hộp thoại cổ thư, bằng chứng nhận, chi tiết bảo vật (`.dcls-modal`) |
| 08 | `--z-copilot` | `2400` | Trợ lý AI **Sử Quan Ảo** (`#dcls-su-quan-float-btn`, `#dcls-su-quan-modal-overlay`) |
| 09 | `--z-toast` | `2800` | Thông báo nổi `DclsToast`, banner cập nhật PWA (`pwa-client.js`) |
| 10 | `--z-critical` | `3200` | Cảnh báo khẩn cấp hệ thống, khóa chống gian lận phòng thi, Skip-link khi focus |

---

## 5. Kiến Trúc Mô-đun Giao Diện & Quy Trình Tích Hợp Bảo Trì

### 5.1. Sơ đồ phân tầng kiến trúc (`ui-system/` & `ui-pages/`)

```text
nhipdapcualichsu/
├── ui-system/                     # HẠT NHÂN DESIGN SYSTEM DÙNG CHUNG TOÀN HỆ THỐNG
│   ├── enterprise-core.css        # Điểm nhập CSS duy nhất (@import tuần tự 11 lớp thác đổ)
│   ├── enterprise-core.js         # Trình khởi chạy JS cô lập lỗi (window.DclsEnterpriseCore)
│   ├── tokens.css                 # [01] Hệ biến 3 tầng (Sơn Mài / Trúc Thư / Cầu nối Legacy)
│   ├── typography.css             # [02] Hệ chữ 4 vai trò, Fluid clamp(), Tabular Nums
│   ├── surfaces.css               # [03] Bề mặt chất liệu Sơn Mài, Giấy Điệp, Kính mờ, Độ nổi E0..E4
│   ├── components.css             # [04] Nút bấm, Huy hiệu, Thẻ bài, Biểu mẫu, Bảng dữ liệu
│   ├── overlays.css / overlays.js # [05] <dialog>, Drawer, DclsToast, Floating Dock Coordinator
│   ├── app-shell.css / app-shell.js # [06] Command Palette (Ctrl+K), Tiến độ đọc, Skip-to-Content
│   ├── motion.css / motion.js     # [07] View Transitions, Scroll Reveal, Tạm dừng khi ẩn tab
│   ├── layout-grid.css            # [08] Bento Grid 12 cột, Container Queries, Scroll-margin 84px
│   ├── performance-cwv.css / .js  # [09] Tối ưu Core Web Vitals (LCP, INP, CLS)
│   ├── a11y-wcag.css / .js        # [10] Tiếp cận WCAG 2.2 AA, vòng nét :focus-visible, bàn phím
│   ├── audio-pill.css             # [11] Giao diện viên thuốc Nhạc Nền đồng bộ xuyên trang
│   ├── icons-dongson.js           # Thư viện 60 biểu tượng Vector Đông Sơn (window.DclsIcons)
│   ├── su-quan-copilot.js         # Trình nâng cấp A11y/Phím tắt cho Trợ lý AI Sử Quan Ảo
│   ├── seo-brand-meta.js          # Tự động chuẩn hóa color-scheme, Favicon, OpenGraph, Schema.org
│   └── BRAND_GUIDELINES.md        # Tài liệu quy chuẩn thương hiệu & bảo trì dài hạn (tệp này)
│
├── ui-pages/                      # MÔ-ĐUN GIAO DIỆN CHUYÊN BIỆT THEO TỪNG PHÂN KHU
│   ├── index-portal.{css,js}      # Cổng Vào Di Sản (index.html)
│   ├── dang-nhap-auth.{css,js}    # Báo Danh Nhập Ngũ (dang-nhap.html)
│   ├── trang-chinh-*.{css,js}     # Sảnh Chính (Hero, Timeline, Bento, Di Tích, Museum 3D, Tư Liệu, Footer)
│   ├── tang-thu-cac-*.{css,js}    # Tàng Thư Các & Flashcard Cinema (tang-thu-cac.html)
│   ├── video-phat-cinema.js       # Phòng Chiếu Tư Liệu (video-phat.html)
│   └── thao-truong-*.{css,js}     # Thao Trường (Catalog, Sidebar, Exam, Battle, Results, Analytics, Bảng Vàng)
│
└── Dịch vụ Nền tảng Gốc           # BẢO TOÀN 100% HỢP ĐỒNG API & DOM IDs
    ├── theme-controller.js        # Chuyển đổi Mực Cổ ⇄ Trúc Thư chống FOUC
    ├── site-music.js              # Kiến trúc Seamless Frame & Master Audio Player
    ├── su-quan-ao.{js,css}        # Nghiệp vụ Sử Quan Ảo & kết nối su-quan-proxy.js
    ├── pwa-client.js & sw.js      # Đăng ký Service Worker & lưu đệm ngoại tuyến
    └── firebase-config.js         # Xác thực người dùng & cơ sở dữ liệu Firestore
```

### 5.2. Mẫu nhúng chuẩn trên trang HTML mới
1. **Trang ở thư mục gốc (`./` — ví dụ `trang-moi.html`):**
```html
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="color-scheme" content="dark light">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Noto+Serif:ital,wght@0,400;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="ui-system/enterprise-core.css">
<script src="theme-controller.js"></script>
<script src="ui-system/enterprise-core.js" defer></script>
```
2. **Trang trong thư mục con cấp 1 (`../` — ví dụ `game-bach-dang-938/index.html`):**
   Chỉ cần đổi đường dẫn thành `../ui-system/enterprise-core.css`, `../theme-controller.js` và `../ui-system/enterprise-core.js`. Trình khởi chạy `enterprise-core.js` và `seo-brand-meta.js` tự động nhận diện `basePath = "../"` để phân giải chính xác mọi mô-đun con, biểu trưng Favicon và `manifest.json`.

---

## 6. Kỷ Luật Kỹ Thuật Bất Khả Xâm Phạm & Danh Mục Kiểm Định Bảo Trì

Khi nâng cấp hoặc thêm tính năng mới, mọi kỹ sư và Agent bảo trì **BẮT BUỘC** tuân thủ 8 quy tắc vàng sau:

1. **Cấm tuyệt đối `transition: all`:** Luôn liệt kê tường minh thuộc tính cần chuyển tiếp (`transform`, `opacity`, `background-color`, `border-color`, `color`, `box-shadow`). Ưu tiên hoạt họa trên luồng Compositor (`transform`, `opacity`) để tránh gây tính toán lại bố cục (*Layout Thrashing*).
2. **Quy chuẩn Thanh cuộn an toàn WebKit:** Không bao giờ animate hoặc transition thuộc tính `scrollbar-color` (gây lỗi nhấp nháy trên WebKit/Safari). Mọi quy tắc `::-webkit-scrollbar` dự phòng bắt buộc đặt bên trong `@supports not (scrollbar-color: auto) { ... }`.
3. **Quy chuẩn Hộp thoại & Lớp phủ (`<dialog>`):** Dùng `overscroll-behavior: contain` trên `dialog:modal` và `overflow: hidden; overscroll-behavior: contain;` trên `dialog::backdrop`. **Tuyệt đối không gán `position: fixed` lên `<html>` hoặc `<body>`** khi mở modal để tránh mất vị trí cuộn trang.
4. **Chuẩn Cảm ứng & Tiếp cận WCAG 2.2 AA:**
   - Mọi nút bấm, chip lọc, tab điều hướng phải đạt kích thước chạm tối thiểu `min-height: 44px` trên `@media (pointer: coarse)` và khai báo `touch-action: manipulation`.
   - Không khóa cứng `height` trên nút/nhãn chứa chữ (dùng `min-block-size` + `padding`) để vượt qua kiểm định giãn dòng **WCAG 1.4.12 Text Spacing**.
   - Giữ vòng tiêu điểm `:focus-visible` sắc nét (`2px solid var(--dcls-gold)` ở chế độ tối / `var(--dcls-vermilion)` ở chế độ sáng).
5. **Tôn trọng Giảm chuyển động (`prefers-reduced-motion: reduce`):** Vô hiệu hóa `scroll-behavior: smooth`, thu gọn thời lượng chuyển tiếp và dừng các hoạt họa trang trí lặp vô hạn khi người dùng bật chế độ giảm chuyển động trên hệ điều hành.
6. **Bảo toàn 100% Hợp đồng DOM & Nghiệp vụ:**
   - Không đổi/xóa các selector âm thanh liên trang của `site-music.js` (`#btn-toggle-music`, `#btn-music`, `#audio-badge`, `#site-music-toggle`, `#sound-bars`, `#music-btn-icon`, `.nav-music-icon`, `.audio-badge__icon`, `#music-btn-text`, `#trang-thai-nhac`, `#text-music-status`, `#lbl-music-status`, `#audio-status`, `#audio-text`, `#lobby-3d-modal`, `#game-stage-wrapper`).
   - Không đổi/xóa các ID và hàm toàn cục của **Sử Quan Ảo** (`#dcls-su-quan-float-btn`, `#dcls-su-quan-modal-overlay`, `#dcls-sq-*`, `window.moModalSuQuanAo`, `window.dongModalSuQuanAo`, `window.xuLyGuiCauHoi`).
7. **Chuẩn SEO, OpenGraph & Schema.org (`ui-system/seo-brand-meta.js`):**
   - Khi bổ sung một trang HTML mới vào hệ sinh thái, đăng ký thêm khóa `slug` vào hằng số `PAGE_CATALOG` trong `ui-system/seo-brand-meta.js` với mô tả trung thực theo nội dung hiển thị thực tế của trang.
   - Kiểm tra nhanh trên DevTools Console bằng lệnh `window.DclsSeoBrandMeta.auditHead()` — toàn bộ 6 chỉ số (`hasColorSchemeDarkLight`, `hasOgSiteName`, `hasOgLocaleViVN`, `hasOgType`, `hasValidFavicon`, `hasValidSchemaOrg`) phải trả về `true`.
8. **Kỷ luật đọc tệp lớn khi bảo trì:** Với các tệp nguyên khối dung lượng lớn (`thao-truong.html`, `trang-chinh.html`, `quan-anh-hoi.html`), luôn định vị dòng bằng công cụ tìm kiếm hoặc đọc từng phân đoạn nhỏ (`<= 300` dòng) để đảm bảo độ chính xác tuyệt đối khi chỉnh sửa.
