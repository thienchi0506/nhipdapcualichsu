# GÓI BÀN GIAO NGỮ CẢNH TOÀN DIỆN SANG CODEX — `nhipdapcualichsu` (Dấu Chân Lịch Sử)

- **Ngày đóng gói:** `2026-11-30` (GMT+7)
- **Thư mục làm việc chính (Workspace):** `c:\Users\THIEN CHI\Documents\GitHub\nhipdapcualichsu`
- **Thư mục nguồn bên ngoài (CHỈ ĐỌC TUYỆT ĐỐI):** `C:\Users\THIEN CHI\Desktop\kho tài liệu`
- **Branch / HEAD hiện tại:** `main` @ `82a5d81` (`big update 2`)
- **Trạng thái Working Tree:** Sạch ở các tệp đã tracked; chỉ có 1 thư mục untracked: `docs/chatgpt-integration/` (`application-draft-2026-11-29.md`, `feasibility-2026-11-29.md`, `source-inventory-2026-11-29.json`).

---

## 1. PROMPT KHỞI ĐỘNG NHANH CHO CODEX (COPY & DÁN)

```text
Hãy đọc toàn bộ tệp `CODEX_HANDOFF.md` trong thư mục gốc repo `c:\Users\THIEN CHI\Documents\GitHub\nhipdapcualichsu`.
Đó là toàn bộ ngữ cảnh, kiến trúc, các mốc đã hoàn thành, ràng buộc bắt buộc và hai luồng công việc cần tiếp tục:
1. (Ưu tiên chính theo yêu cầu mới nhất của tôi): Tự động lên kế hoạch và nâng cấp giao diện toàn web theo hướng TRẺ TRUNG, TƯƠI SÁNG, HIỆN ĐẠI hơn (thay vì tông màu lịch sử hơi u buồn/trầm ở nhiều vùng), làm gọn gàng bố cục, kiểm tra thực tế trên trình duyệt để phát hiện và sửa lỗi UI/UX/JS nếu có, gợi ý các hạng mục nâng cấp thêm, và tiếp tục lặp chu trình nâng cấp + kiểm định cho đến khi tôi bảo dừng.
2. (Hoàn thiện phần M4 + M5 còn dở từ đợt trước): Tích hợp KaTeX cục bộ (offline-safe), bổ sung chuyên mục/tab Toán (40 bài) và Vật lí (47 bài) từ `sgk-multimedia-bundle.js` vào `tang-thu-cac.html` và điều hướng liên trang (hỗ trợ `?mon=toan`, `?mon=vatli`; KHÔNG tạo bài giả cho `anh12` vì đang chờ OCR).

Tuân thủ nghiêm các ràng buộc trong `CODEX_HANDOFF.md`:
- `C:\Users\THIEN CHI\Desktop\kho tài liệu` là READ-ONLY tuyệt đối.
- Chạy và đảm bảo PASS 100% `python agent1_constitution_guardian_check.py`, `python tools/enterprise_ui_audit.py`, và `python tests/e2e_tiers_1_4.py` (lưu ý suite này chạy offline, chặn request non-local).
- CSS: 0 `transition: all`, cân bằng dấu `{}`.
Hãy bắt đầu bằng việc khảo sát nhanh tình trạng thực tế, trình bày kế hoạch nâng cấp giao diện trẻ trung + danh sách lỗi/gợi ý, rồi bắt tay vào triển khai từng vòng có kiểm chứng trình duyệt.
```

---

## 2. LỊCH SỬ TOÀN BỘ YÊU CẦU CỦA NGƯỜI DÙNG (THEO TRÌNH TỰ THỜI GIAN)

1. **Tự động nạp nguồn dữ liệu SGK đa phương tiện** (có ảnh, video, infographic, audio...) từ project tổng hợp đề (`C:\Users\THIEN CHI\Desktop\kho tài liệu`) vào phần **Tàng Thư Các**. → *Đã xong cho 8 đầu sách (Lịch sử 10/11/12, Toán 11/12, Vật lí 10/11/12).*
2. **Tìm kiếm thêm ít nhất 100 Anh hùng dân tộc Việt Nam**, kèm ảnh tương thích, mô tả cuộc đời, sự nghiệp, fact thú vị, nhiều ảnh/video và hiệu ứng tôn vinh nổi bật. → *Đã xong: 172 Anh hùng dân tộc (`ui-system/anh-hung-dan-toc-100.js`, commit `417c4c1` & `57a66ca`).*
3. **Nâng cấp hệ thống Sử Quan AI thông minh hơn**, liên kết API với Antigravity SDK, cho phép chọn mô hình AI, chọn mức tư duy, tự nghiên cứu thông số mô hình và tối ưu trải nghiệm. → *Đã xong: Sử Quan Ảo v4.0 (`su-quan-ao.js`, `tools/antigravity_su_quan_api_server.py`, `serverless/su-quan-proxy.js`, commits `59b3462`, `57a66ca`).*
4. **Quét toàn bộ web, bổ sung các mục còn ít nội dung**: tự tìm >100 bài thơ lịch sử có ảnh và >100 đề thi có lời giải đầy đủ. → *Đã xong phần dữ liệu và module: 134 bài thơ lịch sử có ảnh cục bộ + 112 đề thi giải chi tiết chuẩn MOET-2025 (đã vào commit `82a5d81`).*
5. **Kết hợp với project tổng hợp đề (`kho tài liệu`)** để đẩy các mục đã làm xong lên đúng vị trí trên web; nếu có môn mới như **Toán, Lý, Anh văn** thì tạo thêm mục/tab phù hợp. → *Đã hoàn tất sync dữ liệu M1 (`sgk-multimedia-bundle.js`: Lịch sử 43, Toán 40, Vật lí 47 bài; `anh12` đã phát hiện 159 trang nhưng `pages_ocr_completed: 0` nên chưa tạo bài giả). **CHƯA XONG phần giao diện M4** (tab Toán/Vật lí + KaTeX cục bộ + link điều hướng) và kiểm định cuối M5 do đội multi-agent trước bị hết quota 429 tại Iteration 50.*
6. **Người dùng bấm "dừng hết"** toàn bộ subagent cũ.
7. **Yêu cầu mới nhất (chưa kịp chạy, bàn giao sang Codex làm ưu tiên số 1):**
   > *"tự động lên kế hoạch nâng cấp giao diện mang tính trẻ trung hơn, thay vì màu hơi u buồn của lịch sử, kiểm tra và nâng cấp giao diện cho gọn gàng, fixx 1 số lỗi nếu có, gợi ý phần nâng cấp thêm, tự động nâng cấp cho đến khi tôi bảo dừng"*
8. **Yêu cầu hiện tại:**
   > *"đóng gói tất cả ngữ cạnh và cuộc trò chuyện để chuyên sang cho codex tiếp tục công việc và hiểu rõ hết những gì đã làm"*

---

## 3. LỊCH SỬ GIT & NHỮNG GÌ ĐÃ HOÀN THÀNH (ĐÃ XÁC MINH TRÊN DISK)

### 3.1. Các commit gần nhất trên nhánh `main`
- `82a5d81` — `big update 2`: Gộp toàn bộ đợt mở rộng Thi Viện Lịch Sử (134 bài thơ + ảnh cục bộ `images/thi-ca/`), 112 đề giải chi tiết (`ui-system/kho-de-chuyen-sau-112.js`), nâng cấp lời giải R4 cho `grade10-exams.js` & `grade11-exams.js`, đồng bộ SGK đa môn (`sgk-multimedia-bundle.js`, `media/infographics/toan*`, `media/infographics/vatli*`, `media/sgk_pages/toan*`, `media/sgk_pages/vatli*`, `media/sgk_figures/`, `media/audio/`, `media/videos/`), cập nhật `thao-truong.html`, `ui-pages/thao-truong-catalog.js`, bộ test `tests/e2e_suite/` & `tests/e2e_tiers_1_4.py`.
- `57a66ca` — `fix(su-quan-ao)`: Vá bảo mật SDK/Worker, nạp đa trang bộ 172 Anh hùng & 56 Bảo vật 3D, tăng độ chính xác Live RAG.
- `59b3462` — `feat(su-quan-ao)`: Nâng cấp Sử Quan Ảo v4.0 (Antigravity SDK gateway, 12 mô hình AI, 5 mức tư duy, Live Multi-Source RAG, 4 phong cách Sử gia, CoT accordion, Telemetry Bar, Voice Narration, xuất Markdown).
- `417c4c1` — `feat(pantheon)`: 110+ (nay đã lên **172**) Anh hùng dân tộc Việt Nam với ảnh Wikimedia, tiểu sử, sự nghiệp, fact, thư viện ảnh/video và hiệu ứng tôn vinh.
- `a452d3d` — `feat(tang-thu-cac)`: Đồng bộ tự động SGK màu, infographic HD, video, podcast từ `kho tài liệu`.
- `f2bae69` — `feat(quan-anh-hoi)`: Thiết kế lại Quần Anh Hội theo phong cách Facebook Web UI (7 cảm xúc, Stories, Create Post modal, Messenger dock).
- `4ff7957` — `chore(sync)`: Đồng bộ ngân hàng đề từ `kho tài liệu`.
- `aa34f5a` — `feat(museum-3d)`: 56 Bảo vật 3D Việt Nam & Thế giới, thuyết minh AI, X-Ray 3D, so sánh Đông–Tây, xuất hồ sơ Word.
- `00210a8` — `feat(saban-3d-aaa)`: Engine Sa bàn 3D AAA v3.0 (Bạch Đằng 938, Như Nguyệt 1077, Chi Lăng 1427).
- `b46fc4a` — `feat`: NASA 3D Observatory UI v2.0, 4.069 câu hỏi đồng bộ nguyên văn, 144 video lịch sử & xuất đề Word/PDF.

### 3.2. Số liệu dữ liệu thực tế hiện có trong repo
| Hạng mục | Tệp chính | Quy mô hiện tại | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Anh hùng dân tộc** | `ui-system/anh-hung-dan-toc-100.js` (1.78 MB) + `.css` | **172 vị Anh hùng** (tiểu sử, sự nghiệp, fact, media, hiệu ứng tôn vinh) | ✅ Hoàn tất |
| **Bảo vật 3D** | `ui-system/museum-3d-treasury.js` (152 KB) + `.css` | **56 bảo vật 3D** (VN & Thế giới, X-Ray, audio guide) | ✅ Hoàn tất |
| **Sử Quan Ảo AI v4.0** | `su-quan-ao.js`, `su-quan-ao.css`, `tools/antigravity_su_quan_api_server.py`, `serverless/su-quan-proxy.js` | **12 mô hình AI**, **5 mức tư duy**, Live RAG đa nguồn, giới hạn stream 32KB | ✅ Hoàn tất |
| **Thi Viện Lịch Sử** | `ui-system/thi-ca-lich-su-120.js` (260 KB) + `.css`, `images/thi-ca/` | **134 bài thơ lịch sử**, 100% ảnh raster cục bộ (0 external URL) | ✅ Hoàn tất |
| **Ngân hàng Đề chuyên sâu** | `ui-system/kho-de-chuyen-sau-112.js` (263 KB) + `.css`, `kho-de-tong-hop.js`, `grade10-exams.js`, `grade11-exams.js` | **112 đề giải chi tiết** chuẩn MOET-2025 (24 ABCD + 4 Đúng/Sai) + **4.124 câu / 44 đề** đồng bộ từ `kho tài liệu` (Lớp 10: 518, Lớp 11: 567, Lớp 12: 3.039) | ✅ Hoàn tất dữ liệu |
| **SGK Đa phương tiện** | `sgk-multimedia-bundle.js`, `ui-pages/tang-thu-cac-sgk-multimedia.js`, `ui-system/sgk-sync-status.json` | **130 bài học sâu / 8 đầu sách**: Lịch sử (`su10`: 13, `su11`: 13, `su12`: 17 = 43 bài), Toán (`toan11_t1`: 24, `toan12_t1`: 16 = 40 bài), Vật lí (`vatli10`: 17, `vatli11`: 15, `vatli12`: 15 = 47 bài). Tổng **606 trang SGK màu**, **780 hình cắt**, **130 infographic**, **130 audio MP3**, **130 video MP4**, `missing_media: 0`. | ⚠️ Dữ liệu xong 100%, **UI Tàng Thư Các chưa mở tab Toán & Vật lí + chưa có KaTeX cục bộ (M4)** |
| **Tiếng Anh (`anh12`)** | `ui-system/sgk-sync-status.json` (`english_status`) | Phát hiện `SGK Tiếng Anh 12 - Global Success.pdf` (159 trang đã render ảnh, `pages_ocr_completed: 0`, `lesson_count: 0`, `no_fake_lessons_in_export: true`) | ⏳ Chờ OCR ở nguồn — **tuyệt đối không tạo bài giả** |
| **Bộ kiểm định gần nhất** | `ui-system/audit-report.json` (2026-11-29) | `enterprise_ui_audit.py`: **7/7 trang PASS**, **166/166 local assets PASS (0 404)**, **44/44 CSS PASS**, **0 `transition: all`**, **0 lỗi ngoặc `{}`**, **0 warnings** | ✅ PASS tại thời điểm audit trước |

---

## 4. KIẾN TRÚC WEBSITE & CÁC TỆP NGUỒN TRỌNG TÂM

### 4.1. 12 trang HTML ở thư mục gốc
**7 trang Phi Sa Bàn (nằm trong danh sách kiểm định chính của `tools/enterprise_ui_audit.py`):**
1. `index.html` (363 KB) — Cổng chào Vũ trụ 3D / Landing Portal
2. `dang-nhap.html` (67 KB) — Cổng định danh / Đăng nhập
3. `trang-chinh.html` (1.71 MB) — Đại Sảnh Di Sản (Hero, Buồng 3D 4 cổ vật, Bento, Timeline, 6 Đại Di Tích, 2 Tuyên Ngôn, Bảo tàng 3D, Anh hùng dân tộc, Thi viện lịch sử, Tủ sách)
4. `tang-thu-cac.html` (388 KB) — Tàng Thư Các / Viện Lưu Trữ SGK Đa Phương Tiện (Mục tiêu chính của M4)
5. `thao-truong.html` (15.9 MB) — Thao Trường / Trung tâm Khảo thí & Luyện đề (24 ABCD + 4 Đúng/Sai, Random Mode, Catalog 112 đề + kho đề đồng bộ)
6. `quan-anh-hoi.html` (329 KB) — Mạng xã hội học thuật Quần Anh Hội (UI kiểu Facebook Web)
7. `video-phat.html` (84 KB) — Rạp Tư Liệu & Flashcard Cinema

**5 trang Game / Sa bàn 3D (canvas pages):**
8. `sanh-game.html` (141 KB) — Sảnh tổ hợp game
9. `sa-ban.html` (611 KB) — Sa bàn 2D/cổ điển
10. `sa-ban-3d.html` (637 KB) — Đại Việt Chiến Ca 3D AAA v3.0
11. `sa-ban-nhu-nguyet.html` (198 KB) — Chiến dịch Phòng tuyến Như Nguyệt
12. `tran-do-nhap-vai.html` (224 KB) — Trận đồ nhập vai (cùng thư mục game mới `game-bach-dang-938/`)

### 4.2. Hệ thống Design System & Giao diện (RẤT QUAN TRỌNG CHO NHIỆM VỤ NÂNG CẤP GIAO DIỆN TRẺ TRUNG)
- `theme-controller.js`: Quản lý theme toàn cục qua `localStorage['dcls_theme_v2']`, gắn `data-theme="truc-thu"` (mặc định sáng) hoặc `data-theme="dark"`, gắn `data-dcls-page="<slug>"` lên `<html>`, đồng bộ theme qua iframe (`site-music.js`).
- `ui-system/tokens.css` (22 KB): Hệ token 3 tầng (`--dcls-*`), hiện vẫn chứa bảng màu cổ điển (Hoàng Kim Đông Sơn `#D4AF37`, Chu Sa `#B8372B`, Sơn Mài/Gỗ Mun `#0F0B09`–`#423127`, Giấy Điệp `#F4ECD8`).
- `ui-system/nasa-observatory-skin.css` (9.7 KB): Lớp skin sáng hiện tại ghi đè bằng `!important` sang tông `#F3F6FA` (nền xanh xám nhạt kiểu blueprint), `#0B132B` (chữ xanh đậm), `#D97706` / `#0284C7`.
- `ui-system/enterprise-core.css`, `app-shell.css`, `components.css`, `surfaces.css`, `layout-grid.css`, `typography.css`, `overlays.css`, `motion.css`, `a11y-wcag.css`, `performance-cwv.css`, `nasa-3d-stage.css`.
- **Lý do người dùng vẫn thấy giao diện "hơi u buồn kiểu lịch sử / chưa gọn gàng":**
  - Nhiều CSS nội tuyến trong từng trang HTML (`trang-chinh.html`, `tang-thu-cac.html`, `thao-truong.html`, `index.html`, `dang-nhap.html`) và các module riêng (`ui-pages/*.css`, `ui-system/anh-hung-dan-toc-100.css`, `ui-system/thi-ca-lich-su-120.css`, `ui-system/kho-de-chuyen-sau-112.css`, `su-quan-ao.css`) vẫn còn sót nền nâu sẫm / vàng đồng xỉn / đỏ trầm / gradient tối / thẻ nặng viền dày / quá nhiều widget xếp chồng khiến thị giác nặng nề và thiếu sức sống.
  - Ngoài ra, nhiều section chồng nhiều lớp hiệu ứng hoặc badge dài gây rối mắt trên cả desktop và mobile.
- **Định hướng thiết kế mới cho Codex:**
  - Chuyển sang ngôn ngữ **Trẻ trung – Tươi sáng – Năng động – Gọn gàng (Modern Youthful EdTech / Gen-Z Heritage)**:
    - Nền sáng trong trẻo (trắng tinh khiết `#FFFFFF` / nền phụ `#F7F9FC` hoặc warm ivory tươi `#FFFDF9`), điểm nhấn rực rỡ hiện đại nhưng hài hòa (ví dụ: Coral/Sunset Vermilion tươi `#FF5A5F` hoặc `#F43F5E`, Sky/Electric Indigo `#3B82F6` / `#6366F1`, Emerald/Mint `#10B981`, Warm Amber `#F59E0B`), giữ hồn Việt tinh tế nhưng **thoát khỏi cảm giác trầm u tối, cổ cũ**.
    - Chế độ Dark mode (khi người dùng bật) cũng phải hiện đại, sắc nét (slate/indigo sâu hiện đại thay vì nâu mun u ám).
    - **Gọn gàng hóa bố cục**: giảm nhiễu thị giác, chuẩn hóa spacing, border-radius mềm mại hiện đại, typography rõ ràng (hierarchy mạch lạc, dễ đọc), gộp gọn các thanh công cụ/banner rườm rà, tối ưu responsive mobile & desktop.
    - **Giữ nguyên 100% nội dung học thuật, tính năng và các thành phần bắt buộc của `agent1_constitution_guardian_check.py`**!

### 4.3. Các công cụ build/sync & kiểm định
- **Đồng bộ & Build (`tools/`):**
  - `tools/sync_sgk_to_tang_thu_cac.py` — Đồng bộ SGK từ `kho tài liệu` (chế độ chỉ đọc `?mode=ro`) ra `sgk-multimedia-bundle.js` + `media/` + `ui-system/sgk-sync-status.json`.
  - `tools/sync_kho_tai_lieu_to_web.py` — Đồng bộ ngân hàng đề từ `kho tài liệu` ra `kho-de-tong-hop.js`, `grade10-exams.js`, `grade11-exams.js`, `ui-system/kho-de-sync-status.json`.
  - `tools/build_thi_ca_120.py` (`poems_part1.py`, `poems_part2.py`) — Build `ui-system/thi-ca-lich-su-120.js`.
  - `tools/build_112_solved_exams.py` — Build `ui-system/kho-de-chuyen-sau-112.js`.
  - `tools/antigravity_su_quan_api_server.py` — Local gateway cho Sử Quan Ảo v4.0.
- **Kiểm định & Test (CHẠY THƯỜNG XUYÊN SAU MỖI VÒNG SỬA):**
  1. `python agent1_constitution_guardian_check.py` — Bảo vệ hiến pháp nội dung `trang-chinh.html` (6 di tích, 2 tuyên ngôn, 10 anh hùng trọng điểm). **BẮT BUỘC EXIT 0.**
  2. `python tools/enterprise_ui_audit.py` — Quét 7 trang HTML + toàn bộ CSS trong `ui-system/` & `ui-pages/`: kiểm tra 0 link tài nguyên cục bộ 404, cân bằng ngoặc `{}`, **0 `transition: all`**, meta `color-scheme`, core CSS/JS. **BẮT BUỘC 0 ERRORS.**
  3. `python tests/e2e_tiers_1_4.py` — 4-tier Opaque-Box E2E test chạy **strictly offline** (chặn mọi request non-local http/https!), kiểm tra tính năng F1–F5, biên, tổ hợp và hành trình người dùng thực tế + kiểm tra `kho tài liệu` không bị thay đổi.
  4. `python tests/verify_poems_and_112_exams_e2e.py` — Kiểm định 134 bài thơ và 112 đề thi trên trình duyệt.
  5. `python tests/test_antigravity_su_quan_api_server.py` & `node tests/su-quan-models.test.cjs` — Unit test cho Sử Quan Ảo v4.0.

---

## 5. KẾ HOẠCH CÔNG VIỆC TIẾP THEO CHO CODEX

### LUỒNG 1 (ƯU TIÊN SỐ 1 — Yêu cầu mới nhất của User): Nâng cấp Giao diện Trẻ trung, Gọn gàng, Fix lỗi & Tự động lặp đến khi User bảo dừng
1. **Khảo sát trực quan bằng trình duyệt (Browser/Playwright/Chrome headless):**
   - Chạy local HTTP server, chụp ảnh màn hình Desktop (1440px) & Mobile (390px) của các trang chính: `index.html`, `dang-nhap.html`, `trang-chinh.html`, `tang-thu-cac.html`, `thao-truong.html`, `quan-anh-hoi.html`, `video-phat.html`, `sanh-game.html`.
   - Ghi nhận: (a) các vùng còn màu trầm/nâu tối/u buồn; (b) các khu vực bố cục rối, quá nhiều thẻ/banner chồng chéo, text tràn, contrast yếu; (c) console errors, runtime errors, ảnh vỡ, nút bấm hỏng, modal lệch.
2. **Đề xuất & thực thi lộ trình nâng cấp theo từng vòng (Iteration Loop):**
   - **Vòng 1 — Hệ màu & Design System Trẻ Trung:** Nâng cấp bảng màu trong `ui-system/tokens.css` & lớp skin (`ui-system/nasa-observatory-skin.css` hoặc tạo skin mới tích hợp sạch) để toàn web chuyển sang tông sáng tươi, trẻ trung, hiện đại (giữ 100% tương thích `theme-controller.js` và độ tương phản WCAG AA/AAA).
   - **Vòng 2 — Dọn gọn & Nâng cấp từng trang trọng điểm:**
     - `index.html` & `dang-nhap.html`: Hero hiện đại, thoáng, CTA nổi bật, loại bỏ cảm giác nặng nề.
     - `trang-chinh.html`: Làm gọn Hero, Bento, Timeline, Di tích, Bảo tàng 3D, Anh hùng dân tộc (`anh-hung-dan-toc-100.css`), Thi Viện (`thi-ca-lich-su-120.css`).
     - `tang-thu-cac.html`: Gọn gàng hóa bộ lọc, thẻ bài học, kết hợp hoàn thiện **Luồng 2 (M4)**.
     - `thao-truong.html`: Làm sáng đẹp phòng thi, catalog 112 đề (`kho-de-chuyen-sau-112.css`), kết quả & phân tích dễ nhìn, giảm chật chội.
     - `quan-anh-hoi.html`, `video-phat.html`, `su-quan-ao.css`: Đồng bộ tông màu trẻ trung, fix lỗi layout/overlay/z-index nếu có.
   - **Vòng 3 — Fix lỗi thực tế & Đề xuất nâng cấp thêm:**
     - Sửa triệt để mọi lỗi phát hiện từ console/layout/mobile/responsive/UX.
     - Chủ động đề xuất và triển khai các cải tiến UX giá trị cao (ví dụ: thanh điều hướng thống nhất mượt hơn, micro-interactions nhẹ nhàng không dùng `transition: all`, bộ lọc nhanh thông minh, chế độ học tập tập trung / streak / progress trực quan...).
   - **Sau MỖI vòng:** Chạy lại kiểm định ảnh chụp trình duyệt + `agent1_constitution_guardian_check.py` + `tools/enterprise_ui_audit.py` + `tests/e2e_tiers_1_4.py`, báo cáo tiến độ rõ ràng, và tiếp tục vòng nâng cấp kế tiếp cho đến khi người dùng bảo dừng.

### LUỒNG 2 (Hoàn thiện phần M4 + M5 còn dở từ đợt trước): Tàng Thư Các Đa Môn & KaTeX Cục Bộ
Hiện tại `sgk-multimedia-bundle.js` đã có sẵn **130 bài học / 8 sách** (`lich_su`: 43, `toan`: 40, `vat_li`: 47), nhưng `tang-thu-cac.html` & `ui-pages/tang-thu-cac-sgk-multimedia.js` **chưa hiển thị tab Toán & Vật lí và chưa tích hợp KaTeX**.
- **Việc cần làm:**
  1. **Tích hợp KaTeX cục bộ (offline-safe)**: Tải hoặc bundle `katex.min.css`, `katex.min.js`, `auto-render.min.js` và fonts vào `ui-system/vendor/katex/` (KHÔNG dùng CDN bắt buộc để `tests/e2e_tiers_1_4.py` offline pass 100% với 0 lỗi mạng/console!).
  2. **Mở khóa Tàng Thư Các đa môn (`tang-thu-cac.html` + `ui-pages/tang-thu-cac-sgk-multimedia.js`)**:
     - Thêm bộ chuyển môn rõ ràng, trẻ trung: **Lịch Sử (43 bài)**, **Toán Học (40 bài — Toán 11 T1 & Toán 12 T1)**, **Vật Lí (47 bài — Vật lí 10, 11, 12)**, và thẻ trạng thái minh bạch cho **Tiếng Anh 12** (đọc từ `english_status` trong bundle/status: hiển thị đang chờ OCR 159 trang, **tuyệt đối không tạo bài giả**).
     - Hỗ trợ query string `?mon=toan`, `?mon=vatli`, `?mon=lichsu` để tự kích hoạt tab tương ứng.
     - Gọi KaTeX `renderMathInElement` khi mở bài học Toán/Vật lí và trong câu hỏi/lời giải ở `thao-truong.html`.
  3. **Tích hợp điều hướng liên trang**: Thêm lối vào môn Toán & Vật lí từ thanh điều hướng / Bento trên `trang-chinh.html` và `tang-thu-cac.html`.
  4. **Kiểm định M5**: Chạy toàn bộ `tests/e2e_tiers_1_4.py` (không còn milestone WIP), `verify_poems_and_112_exams_e2e.py`, `agent1_constitution_guardian_check.py`, `enterprise_ui_audit.py` đều PASS 100%.

---

## 6. RÀNG BUỘC CỨNG & LUẬT BẤT KHẢ XÂM PHẠM (MUST FOLLOW)

1. **`C:\Users\THIEN CHI\Desktop\kho tài liệu` là READ-ONLY TUYỆT ĐỐI**: Không bao giờ ghi, tạo file tạm, sửa, xóa hay khóa file nào trong thư mục đó (khi đọc SQLite phải dùng bản snapshot hoặc URI `?mode=ro`).
2. **Zero-Hallucination Citation Law (`AGENTS.md`)**:
   - Mọi câu hỏi/lời giải (`ABCD` hoặc `Đúng/Sai` 4 mệnh đề `a, b, c, d`) phải có đủ `explanation_general`, `option_explanations`, `evidence_citations`.
   - Công thức Toán/Lý/Hóa viết chuẩn LaTeX/KaTeX (`$...$` hoặc `$$...$$`).
   - Không bịa nguồn trích dẫn, không bịa số trang SGK, không tạo bài học giả cho `anh12`.
3. **Luật CSS & Audit (`tools/enterprise_ui_audit.py`)**:
   - **CẤM `transition: all`** trong mọi file CSS (luôn liệt kê rõ thuộc tính, ví dụ `transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;`).
   - Dấu ngoặc `{}` phải cân bằng 100% trong tất cả file CSS.
   - 0 link tài nguyên cục bộ 404.
4. **Luật bảo toàn nội dung (`agent1_constitution_guardian_check.py`)**:
   - Không làm mất 6 Đại Di Tích (`Hoàng Thành Thăng Long`, `Cổ Loa`, `Bạch Đằng`, `Như Nguyệt`, `Cố Đô Huế`, `Điện Biên Phủ`), 2 bản Tuyên ngôn (`Nam Quốc Sơn Hà`, `Bình Ngô Đại Cáo` cùng trích đoạn cốt lõi), và 10 nhân vật lịch sử trọng điểm trong `trang-chinh.html`.
5. **Offline-First & Dependency Order**:
   - `tests/e2e_tiers_1_4.py` chặn toàn bộ external HTTP/HTTPS requests → mọi thư viện/ảnh mới (như KaTeX, ảnh thơ, icon) phải nằm **cục bộ** trong repo.
   - `ui-system/kho-de-chuyen-sau-112.js` phụ thuộc `kho-de-tong-hop.js` được load trước.
   - Ngưỡng Random Mode trong `thao-truong.html` là `>= 24` câu Phần I + `>= 4` câu Phần II (chuẩn MOET-2025, không sửa ngược lại thành 25).
   - `ui-system/thi-ca-lich-su-120.js`: 0 URL ảnh ngoại tuyến; thể loại `hien-dai` chỉ chứa thơ thế kỷ 20–21.

---

## 7. CÁC LỖI TỪNG GẶP & BÀI HỌC CẦN TRÁNH

- **Lỗi PowerShell `&&`**: PowerShell 5.1 trên máy Windows này không hỗ trợ `&&` làm dấu ngăn lệnh — hãy dùng `;` hoặc kiểm tra `$LASTEXITCODE`.
- **Lỗi `document.body` là `null` khi init script sớm**: Đã từng xảy ra ở `su-quan-ao.js` (`khoiTaoGiaoDienSuQuan()`). Mọi module JS gắn DOM cần guard `DOMContentLoaded` hoặc kiểm tra `if (!document.body)`.
- **Lỗi 429 từ Wikimedia khi dùng URL ảnh trực tiếp**: Đã phải tải cục bộ 100% ảnh thơ về `images/thi-ca/`. Không thêm URL ảnh ngoài dễ chết/429 vào các danh sách lớn.
- **Lỗi `transition: all` phá audit**: Rất dễ vô tình viết khi redesign CSS — luôn kiểm tra lại bằng `python tools/enterprise_ui_audit.py`.
- **Trùng lặp câu hỏi do khác dấu / khoảng trắng**: Khi sinh/đồng bộ đề, luôn chuẩn hóa dấu (Unicode normalization) trước khi dedup.
- **Kích thước file HTML lớn (`thao-truong.html` ~15.9 MB, `trang-chinh.html` ~1.7 MB)**: Ưu tiên đặt CSS/JS nâng cấp giao diện vào các file mô-đun trong `ui-system/` và `ui-pages/` thay vì nhồi thêm inline vào file HTML khổng lồ, đồng thời dùng script kiểm tra/vá cẩn thận tránh hỏng encoding UTF-8.
