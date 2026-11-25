/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE DESIGN SYSTEM
 * Tệp: ui-system/icons-dongson.js
 * Chuyên gia phụ trách (Agent ID): A04
 * Phân khu: Mục Chính 1 (Quản lý bởi Tổng Công Trình Sư LEAD-01)
 * Dải công việc (Task Range): T0064-T0084
 * ============================================================================
 * Thư viện SVG Sprite & Hệ thống Icon Vector Đông Sơn / Cung Đình Đại Việt
 * - Chuẩn lưới: viewBox="0 0 24 24", nét mảnh tinh xảo stroke-width="1.5"
 * - Số lượng: 60 biểu tượng Vector nguyên bản (vượt chuẩn 45+ icon yêu cầu)
 * - API Toàn cục (window.DclsIcons):
 *   1. DclsIcons.svg(name, size, className, options) -> Chuỗi <svg aria-hidden="true" ...>
 *   2. DclsIcons.injectSprite(targetRoot)            -> Chèn <svg hidden> chứa <symbol> vào document.body
 *   3. DclsIcons.enhanceAttributes(root)             -> Tự động gắn SVG cho mọi [data-dcls-icon="..."]
 *   4. DclsIcons.use(name, size, className)          -> Chuỗi <svg aria-hidden="true"><use href="#..."/></svg>
 *   5. DclsIcons.has(name) / list() / register(name, markup)
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global) return;
  if (global.DclsIcons && global.DclsIcons.__version === '1.0.0') {
    return;
  }

  var SPRITE_ID = 'dcls-dongson-sprite';
  var SYMBOL_PREFIX = 'dcls-icon-';
  var DEFAULT_SIZE = 24;

  /**
   * Bộ 60 Icon Vector Đông Sơn & Cung Đình Đại Việt (viewBox="0 0 24 24", stroke-width="1.5")
   * Tất cả đường nét tuân thủ biên an toàn 1.75..22.25px để không bị cắt đầu bút tròn (round cap).
   */
  var ICONS = {
    // ========================================================================
    // NHÓM 1: BIỂU TƯỢNG VĂN HIẾN ĐÔNG SƠN & CUNG ĐÌNH ĐẠI VIỆT
    // ========================================================================

    // 1. Mặt Trời Đông Sơn 14 tia chuẩn đối xứng tâm (Trống đồng Ngọc Lũ)
    'dongson-sun':
      '<circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none"/>' +
      '<circle cx="12" cy="12" r="3.35"/>' +
      '<path d="M12.00 6.65L12.00 1.75M14.32 7.18L16.45 2.77M16.18 8.66L20.01 5.61M17.22 10.81L21.99 9.72M17.22 13.19L21.99 14.28M16.18 15.34L20.01 18.39M14.32 16.82L16.45 21.23M12.00 17.35L12.00 22.25M9.68 16.82L7.55 21.23M7.82 15.34L3.99 18.39M6.78 13.19L2.01 14.28M6.78 10.81L2.01 9.72M7.82 8.66L3.99 5.61M9.68 7.18L7.55 2.77"/>',

    // 2. Chim Lạc tung cánh (Họa tiết bản sắc Văn hóa Đông Sơn)
    'lac-bird':
      '<path d="M15.2 7.8L21.5 6.6"/>' +
      '<path d="M15.2 7.8L11.2 5.2"/>' +
      '<path d="M13.6 9.4C11.2 6.2 7.6 4.8 3.5 5.4C6.2 8.0 8.3 10.0 10.6 11.4"/>' +
      '<path d="M9.2 7.2L6.2 6.0"/>' +
      '<path d="M15.2 7.8C14.8 10.2 13.2 11.8 10.2 12.6L2.5 15.6"/>' +
      '<path d="M10.6 13.3L4.8 18.2"/>' +
      '<path d="M12.4 12.5L8.4 19.4"/>' +
      '<path d="M13.8 11.8L11.2 18.4"/>' +
      '<circle cx="14.6" cy="7.6" r="0.65" fill="currentColor" stroke="none"/>',

    // 3. Ấn triện Hoàng Đế (Kim Bảo Tỷ Đại Việt)
    'imperial-seal':
      '<path d="M9.5 6.5V4.8a2.5 2.5 0 0 1 5 0v1.7"/>' +
      '<path d="M7.5 6.5h9"/>' +
      '<rect x="4.25" y="6.5" width="15.5" height="13.75" rx="2"/>' +
      '<path d="M7.75 10h8.5"/>' +
      '<path d="M12 10v6.75"/>' +
      '<path d="M8.25 13.35h7.5"/>' +
      '<path d="M7.75 16.75h8.5"/>',

    // 4. Chiếu thư / Sách cuộn cổ (Tàng Thư Các)
    'scroll-book':
      '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M3.5 5.75h1.25M19.25 5.75H20.5"/>' +
      '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M3.5 18.25h1.25M19.25 18.25H20.5"/>' +
      '<path d="M6.5 7.25v9.5M17.5 7.25v9.5"/>' +
      '<path d="M9.5 10.5h5M9.5 13.5h5"/>',

    // ========================================================================
    // NHÓM 2: QUÂN SỰ, THỦY CHIẾN BẠCH ĐẰNG – NHƯ NGUYỆT & THAO TRƯỜNG
    // ========================================================================

    // 5. Song kiếm giao phong (Thao Trường & Đấu Trí 1v1)
    'crossed-swords':
      '<path d="M4.5 19.5L19.5 4.5"/>' +
      '<path d="M15.75 4.5H19.5v3.75"/>' +
      '<path d="M6.25 14.25l3.5 3.5"/>' +
      '<path d="M3.75 20.25l1.5-1.5"/>' +
      '<path d="M19.5 19.5L4.5 4.5"/>' +
      '<path d="M8.25 4.5H4.5v3.75"/>' +
      '<path d="M17.75 14.25l-3.5 3.5"/>' +
      '<path d="M20.25 20.25l-1.5-1.5"/>',

    // 6. Khiên Vàng Năm Cánh (Bảo vệ học tập & Hào khí Việt)
    'shield-star':
      '<path d="M12 2.75L19.5 5.75v5.75c0 4.75-3.25 8.35-7.5 9.75-4.25-1.4-7.5-5-7.5-9.75V5.75L12 2.75Z"/>' +
      '<path d="M12.00 7.70L13.03 10.38L15.90 10.53L13.66 12.34L14.41 15.12L12.00 13.55L9.59 15.12L10.34 12.34L8.10 10.53L10.97 10.38Z"/>',

    // 7. Chiến thuyền Mông Đồng (Thủy quân Đại Việt)
    'war-boat':
      '<path d="M3 15.25c1.5 2.5 4.5 3.25 9 3.25 4.75 0 7.5-1.25 9-4.5.35-.8.15-1.8-.8-2"/>' +
      '<path d="M11.5 4.25v11"/>' +
      '<path d="M11.5 5.5c3.8.75 5.6 3 5.75 6.75H11.5"/>' +
      '<path d="M11.5 9h4.8"/>' +
      '<path d="M11.5 4.25L8.25 5.35l3.25 1.1"/>' +
      '<path d="M8.5 16.5L6.85 20M14.5 16.5L12.85 20"/>' +
      '<path d="M3 20.75c2.4-.8 4.8.8 7.2 0s4.8.8 7.2 0c1.3-.45 2.5-.3 3.6.1"/>',

    // 8. Cọc gỗ Bạch Đằng bịt sắt nhọn xuyên sóng (Ngô Quyền 938 / Trần Hưng Đạo 1288)
    'wooden-stake':
      '<path d="M9.1 18.2L11.4 8.2L13.4 3.25L14.1 8.85L12.1 18.2"/>' +
      '<path d="M11.15 8.55l3.1.65"/>' +
      '<path d="M4.3 18.2L5.8 11.2L7.35 7.5L7.9 11.65L6.65 18.2"/>' +
      '<path d="M15.6 18.2L16.85 12.4L18.35 9.1L18.85 12.85L17.85 18.2"/>' +
      '<path d="M2.5 18.5c2.4-1.2 4.6 1.2 7 0s4.6 1.2 7 0c1.8-.9 3.5-.3 5 .3"/>' +
      '<path d="M4 21.25c2.2-.75 4.4.75 6.6 0s4.4.75 6.6 0c1.1-.35 2.1-.25 2.8.05"/>',

    // 9. Hỏa tiễn xung kích (Tên lửa cổ truyền trên sông Như Nguyệt / Bạch Đằng)
    'fire-arrow':
      '<path d="M4.5 19.5L18.75 5.25"/>' +
      '<path d="M14.5 4.75l5-.25-.25 5"/>' +
      '<path d="M13.25 10.75c-2.1-.7-2.4-3.1-.75-4.9"/>' +
      '<path d="M13.25 10.75c.7 2.1 3.1 2.4 4.9.75"/>' +
      '<path d="M9.5 10.25c-.1-1.5.85-2.5 1.85-3.1"/>' +
      '<path d="M4.5 16.25v3.25h3.25"/>' +
      '<path d="M7 13.75V17h3.25"/>',

    // 10. Trống trận xuất quân (Hào khí Đông A)
    'war-drum':
      '<path d="M6.75 3.5l6.5 4"/>' +
      '<path d="M17.25 3.5l-6.5 4"/>' +
      '<ellipse cx="12" cy="8.75" rx="6.5" ry="2.1"/>' +
      '<path d="M5.5 8.75c-1 2.8-1 5.6 0 8.1 1.75 1.4 11.25 1.4 13 0 1-2.5 1-5.3 0-8.1"/>' +
      '<path d="M5.05 12.85c3.4 1.15 10.5 1.15 13.9 0"/>' +
      '<path d="M7.5 17.65L6 21M16.5 17.65L18 21"/>',

    // 11. Con nước Thủy triều dâng/rút (Sa bàn Bạch Đằng)
    'tide-wave':
      '<path d="M3 12.5C4.9 8.8 8.4 6.75 12.5 6.75c3 0 5 1.75 5 3.85 0 1.55-1.3 2.45-2.7 2.05-1-.3-1.3-1.4-.6-2.1"/>' +
      '<path d="M2.5 16.1c2.7-1.65 5.7 1.65 8.4 0s5.7 1.65 8.4 0c.8-.5 1.55-.65 2.2-.4"/>' +
      '<path d="M4 19.75c2.5-1.25 5.2 1.25 7.8 0s5.2 1.25 7.8 0"/>',

    // 12. Trống đồng Đông Sơn (Dáng Heger I — Quốc bảo Việt Nam)
    'bronze-drum':
      '<ellipse cx="12" cy="5.5" rx="7.75" ry="1.95"/>' +
      '<path d="M4.65 6.15C3.95 8.75 4.9 11.15 6.85 12.5v3.75L4.85 20.1c3.6 1.15 10.7 1.15 14.3 0l-2-3.85V12.5c1.95-1.35 2.9-3.75 2.2-6.35"/>' +
      '<path d="M5.4 9.5c-2.1.3-2.1 4.1 1.45 4.35"/>' +
      '<path d="M18.6 9.5c2.1.3 2.1 4.1-1.45 4.35"/>' +
      '<path d="M6.85 12.5c3 0.9 7.3 0.9 10.3 0"/>' +
      '<path d="M6.85 16.25c3 0.9 7.3 0.9 10.3 0"/>',

    // ========================================================================
    // NHÓM 3: ĐỊA LÝ DI SẢN, BẢNG VÀNG, CHỨNG NHẬN & SỬ QUAN AI
    // ========================================================================

    // 13. Ghim địa danh Lịch sử & Di sản
    'map-pin':
      '<path d="M12 21.25s6.5-5.95 6.5-11.25a6.5 6.5 0 1 0-13 0c0 5.3 6.5 11.25 6.5 11.25Z"/>' +
      '<circle cx="12" cy="10" r="2.65"/>',

    // 14. La bàn Chiến thuật / Hướng gió & dòng chảy
    'compass':
      '<circle cx="12" cy="12" r="9.25"/>' +
      '<path d="M12 2.75v1.5M12 19.75v1.5M2.75 12h1.5M19.75 12h1.5"/>' +
      '<path d="M15.85 8.15l-2.55 5.15-5.15 2.55 2.55-5.15 5.15-2.55Z"/>',

    // 15. Bục Vương Miện Bảng Vàng (Tam Giáp Trạng Nguyên)
    'crown-podium':
      '<path d="M8.5 7.75L9.8 4l2.2 2.1L14.2 4l1.3 3.75H8.5Z"/>' +
      '<path d="M9 11h6v9H9z"/>' +
      '<path d="M3.5 14.5H9V20H3.5z"/>' +
      '<path d="M15 16h5.5v4H15z"/>' +
      '<path d="M2.5 20h19"/>',

    // 16. Sắc phong / Bằng Chứng Nhận Vinh Danh
    'certificate':
      '<path d="M12.75 19.5H5.5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V11"/>' +
      '<path d="M7 8.5h10M7 12h6M7 15.5h4"/>' +
      '<circle cx="17.25" cy="15.25" r="2.75"/>' +
      '<path d="M15.85 17.65L15 21.25l2.25-1.35 2.25 1.35-.85-3.6"/>',

    // 17. Sử Quan Ảo (Học giả đội mũ cánh chuồn Cung Đình + Sao tuệ giác AI)
    'copilot-scholar':
      '<path d="M8.5 9.5V7.75a3.5 3.5 0 0 1 7 0V9.5"/>' +
      '<path d="M7.5 9.5h9"/>' +
      '<path d="M8.5 8H4.35a1.1 1.1 0 0 0 0 2.2H8.5"/>' +
      '<path d="M15.5 8h4.15a1.1 1.1 0 0 1 0 2.2H15.5"/>' +
      '<path d="M9 9.5v1.85a3 3 0 0 0 6 0V9.5"/>' +
      '<path d="M5.5 20.5c0-3.15 2.85-5.35 6.5-5.35s6.5 2.2 6.5 5.35"/>' +
      '<path d="M9.5 15.5L12 18.65l2.5-3.15"/>' +
      '<path d="M19 2.75l.65 1.45 1.45.65-1.45.65L19 6.95l-.65-1.45-1.45-.65 1.45-.65L19 2.75Z"/>',

    // 18. Thanh âm Nhạc nền Cổ phong (Equalizer)
    'equalizer':
      '<path d="M4 10v4M8 6.5v11M12 3.5v17M16 7.5v9M20 10.5v3"/>',

    // 19. Mặt trời sáng (Chế độ Trúc Thư / Giấy Điệp)
    'sun-light':
      '<circle cx="12" cy="12" r="4.25"/>' +
      '<path d="M12 2.5v2.25M12 19.25v2.25M2.5 12h2.25M19.25 12h2.25M5.28 5.28l1.6 1.6M17.12 17.12l1.6 1.6M18.72 5.28l-1.6 1.6M6.88 17.12l-1.6 1.6"/>',

    // 20. Trăng khuyết Mực Cổ (Chế độ Sơn Mài Hoàng Kim)
    'moon-ink':
      '<path d="M20.2 14.6A8.25 8.25 0 0 1 9.4 3.8a8.25 8.25 0 1 0 10.8 10.8Z"/>' +
      '<path d="M17.5 4.25v2.5M16.25 5.5h2.5"/>',

    // ========================================================================
    // NHÓM 4: ĐIỀU HƯỚNG, TRA CỨU & TƯƠNG TÁC GIAO DIỆN
    // ========================================================================

    // 21. Kính lúp Tìm kiếm
    'search':
      '<circle cx="10.75" cy="10.75" r="6.75"/>' +
      '<path d="M15.65 15.65L20.5 20.5"/>',

    // 22. Nút lệnh nhanh Command-K (⌘)
    'command-k':
      '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3Z"/>',

    // 23. Đóng cửa sổ / Hộp thoại
    'close':
      '<path d="M6 6l12 12M18 6L6 18"/>',

    // 24. Điều hướng sang trái
    'chevron-left':
      '<path d="M14.5 5.5L8 12l6.5 6.5"/>',

    // 25. Điều hướng sang phải
    'chevron-right':
      '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',

    // 26. Ấn chứng nhận hoàn thành / Đáp án đúng
    'check-seal':
      '<path d="M12.00 2.50L15.10 4.52L18.72 5.28L19.48 8.90L21.50 12.00L19.48 15.10L18.72 18.72L15.10 19.48L12.00 21.50L8.90 19.48L5.28 18.72L4.52 15.10L2.50 12.00L4.52 8.90L5.28 5.28L8.90 4.52Z"/>' +
      '<path d="M8.75 12.25l2.25 2.25 4.5-4.75"/>',

    // 27. Cờ lệnh đánh dấu câu hỏi / Ghi nhớ bài học
    'bookmark-flag':
      '<path d="M6 3.75h12a1 1 0 0 1 1 1v15.5l-7-4.25-7 4.25V4.75a1 1 0 0 1 1-1Z"/>' +
      '<path d="M6 7.5h12"/>',

    // 28. Hào quang Tinh hoa Di sản (Sparkles)
    'sparkles':
      '<path d="M10.5 3.5l1.7 5.3 5.3 1.7-5.3 1.7-1.7 5.3-1.7-5.3-5.3-1.7 5.3-1.7 1.7-5.3Z"/>' +
      '<path d="M18.5 3v3.5M16.75 4.75h3.5"/>' +
      '<path d="M18 16.5v4M16 18.5h4"/>',

    // 29. Tướng lĩnh / Tài khoản Chiến binh (Mũ Đâu Mâu)
    'user-general':
      '<path d="M12 2.5v2"/>' +
      '<circle cx="12" cy="8.75" r="3.75"/>' +
      '<path d="M8.35 8.5h7.3"/>' +
      '<path d="M4.5 20.5c0-3.75 3.35-6.25 7.5-6.25s7.5 2.5 7.5 6.25"/>' +
      '<path d="M9.25 14.8L12 18l2.75-3.2"/>',

    // ========================================================================
    // NHÓM 5: PWA, KẾT NỐI, BẢO VẬT 3D & PHÂN TÍCH HỌC THUẬT
    // ========================================================================

    // 30. Cài đặt Ứng dụng PWA
    'install-app':
      '<path d="M12 3.5V14"/>' +
      '<path d="M8.25 10.25L12 14l3.75-3.75"/>' +
      '<path d="M4.5 15.5v2.75a2.25 2.25 0 0 0 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V15.5"/>',

    // 31. Tia chớp Ngoại tuyến (Offline Mode)
    'offline-bolt':
      '<path d="M13.25 2.75L5.5 13.5h6l-1.25 7.75L18.5 10.5h-6l.75-7.75Z"/>',

    // 32. Tín hiệu Trực tuyến (Online Status)
    'online-dot':
      '<circle cx="12" cy="12" r="2.75" fill="currentColor" stroke="none"/>' +
      '<circle cx="12" cy="12" r="6.25"/>' +
      '<path d="M4.9 6.5a9.25 9.25 0 0 0 0 11M19.1 6.5a9.25 9.25 0 0 1 0 11"/>',

    // 33. Góc máy Chiến trường 3D (Sa Bàn 3D)
    'camera-3d':
      '<path d="M3.5 8.5a2 2 0 0 1 2-2h2l1.4-2h6.2l1.4 2h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9Z"/>' +
      '<circle cx="12" cy="12.75" r="3.75"/>' +
      '<path d="M12 10.8v1.95l1.65 1M12 12.75l-1.65 1"/>',

    // 34. Xoay Bảo vật 3D 360 độ (Bảo Tàng V2)
    'cube-360':
      '<path d="M12 5.25L17 8.1v5.8l-5 2.85-5-2.85V8.1l5-2.85Z"/>' +
      '<path d="M7 8.1L12 11l5-2.9M12 11v5.75"/>' +
      '<path d="M4.25 14.6c-1.55 1.3-.35 4.2 5.25 5 5 .7 11.25-.6 10.75-4-.2-.8-.8-1.4-1.7-1.8"/>' +
      '<path d="M12.35 18l-2.2 1.6 1.95 1.65"/>',

    // 35. Sao chép (Hỗ trợ đồng thời khóa chuẩn 'copy' và 'Copy' theo đặc tả)
    'copy':
      '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/>' +
      '<path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',

    // 36. Thùng rác / Xóa lịch sử nháp
    'trash':
      '<path d="M4 6.5h16"/>' +
      '<path d="M9.5 6.5V4.75a1.25 1.25 0 0 1 1.25-1.25h2.5a1.25 1.25 0 0 1 1.25 1.25V6.5"/>' +
      '<path d="M6.25 6.5l.85 12.25a2 2 0 0 0 2 1.85h5.8a2 2 0 0 0 2-1.85L17.75 6.5"/>' +
      '<path d="M10.25 10.5v6M13.75 10.5v6"/>',

    // 37. Bộ lọc Chuyên đề / Triều đại
    'filter':
      '<path d="M3.75 5h16.5l-6.5 7.6v5.15l-3.5 2V12.6L3.75 5Z"/>',

    // 38. Biểu đồ Năng lực Lịch sử Đa giác (Radar Chart)
    'chart-radar':
      '<path d="M12.00 2.75L20.01 7.38L20.01 16.62L12.00 21.25L3.99 16.63L3.99 7.38Z"/>' +
      '<path d="M12 2.75v18.5M3.99 7.38l16.02 9.24M20.01 7.38L3.99 16.63" opacity="0.45"/>' +
      '<path d="M12.00 4.40L16.50 9.40L18.93 16.00L12.00 16.80L6.11 15.40L6.98 9.10Z"/>',

    // ========================================================================
    // NHÓM 6: MỞ RỘNG CHUYÊN SÂU CHO TOÀN HỆ THỐNG (39 -> 60: ĐẠT 60 ICON)
    // ========================================================================

    // 39. Thu gọn lên trên
    'chevron-up':
      '<path d="M5.5 14.5L12 8l6.5 6.5"/>',

    // 40. Mở rộng xuống dưới
    'chevron-down':
      '<path d="M5.5 9.5L12 16l6.5-6.5"/>',

    // 41. Mũi tên quay lại Sảnh Chính / Thư viện
    'arrow-left':
      '<path d="M19.5 12H4.5"/>' +
      '<path d="M10.5 6l-6 6 6 6"/>',

    // 42. Mũi tên tiến vào Chiến dịch / Câu kế
    'arrow-right':
      '<path d="M4.5 12h15"/>' +
      '<path d="M13.5 6l6 6-6 6"/>',

    // 43. Nỏ thần Liên Châu Cổ Loa (An Dương Vương)
    'magic-crossbow':
      '<path d="M5.5 5.5c4.5 0 13 3.25 13 6.5s-8.5 6.5-13 6.5"/>' +
      '<path d="M5.5 5.5L9.5 12l-4 6.5"/>' +
      '<path d="M3 12h17.5"/>' +
      '<path d="M17.5 9.25L20.5 12l-3 2.75"/>' +
      '<path d="M12.5 8.5l5.5-2M12.5 15.5l5.5 2"/>',

    // 44. Hoa sen Hoàng thành Thăng Long (Tinh thần Lý – Trần)
    'lotus-imperial':
      '<path d="M12 4.25C10 7.5 9.5 11 12 15.5c2.5-4.5 2-8 0-11.25Z"/>' +
      '<path d="M12 15.5C8.5 14.5 6.25 11.5 6.75 7.5c2.4 1.1 3.95 3.2 5.25 8Z"/>' +
      '<path d="M12 15.5c3.5-1 5.75-4 5.25-8-2.4 1.1-3.95 3.2-5.25 8Z"/>' +
      '<path d="M9.2 15.6C6 15.6 3.75 13.8 3.25 11c2.1.2 3.85 1.3 5.95 4.6Z"/>' +
      '<path d="M14.8 15.6c3.2 0 5.45-1.8 5.95-4.6-2.1.2-3.85 1.3-5.95 4.6Z"/>' +
      '<path d="M5.5 18.75c3.8 1.25 9.2 1.25 13 0"/>',

    // 45. Thẻ tre Trúc Thư (Biểu tượng sách cổ & Giao diện Trúc Thư)
    'bamboo-slip':
      '<rect x="4" y="4.5" width="3.5" height="15" rx="0.8"/>' +
      '<rect x="10.25" y="3.75" width="3.5" height="16.5" rx="0.8"/>' +
      '<rect x="16.5" y="4.5" width="3.5" height="15" rx="0.8"/>' +
      '<path d="M3 8.25h18M3 15.75h18"/>',

    // 46. Đèn lồng Khuê Văn / Đèn soi sách (Tàng Thư Các Spotlight)
    'lantern-study':
      '<path d="M12 2.5v2.25"/>' +
      '<path d="M8.5 4.75h7"/>' +
      '<path d="M7.5 4.75L5.25 10.5 7.5 16.25h9l2.25-5.75L16.5 4.75h-9Z"/>' +
      '<path d="M10.25 4.75c-1.1 3.8-1.1 7.7 0 11.5M13.75 4.75c1.1 3.8 1.1 7.7 0 11.5"/>' +
      '<path d="M8.5 16.25h7M12 16.25v5.25M10.25 19.75L12 21.5l1.75-1.75"/>',

    // 47. Cổng Ngọ Môn / Hoàng Thành (Biểu tượng Sảnh Chính & Bảo Tàng)
    'imperial-gate':
      '<path d="M2.75 9.25C6 8.6 9 7.2 12 4.5c3 2.7 6 4.1 9.25 4.75"/>' +
      '<path d="M4.5 9.1v10.4M19.5 9.1v10.4"/>' +
      '<path d="M3 19.5h18"/>' +
      '<path d="M4.5 12.25h15"/>' +
      '<path d="M9.5 19.5v-3.75a2.5 2.5 0 0 1 5 0v3.75"/>',

    // 48. Tắt nhạc nền (Site Music Mute)
    'volume-mute':
      '<path d="M11.25 5.25L6.75 9H3.75v6h3l4.5 3.75V5.25Z"/>' +
      '<path d="M16 9.5l4.5 5M20.5 9.5l-4.5 5"/>',

    // 49. Phát tư liệu Video Lịch sử
    'play-video':
      '<circle cx="12" cy="12" r="9.25"/>' +
      '<path d="M10.25 8.5L16.25 12l-6 3.5V8.5Z"/>',

    // 50. Đồng hồ cát Khảo thí (Bộ đếm thời gian làm bài)
    'hourglass-timer':
      '<path d="M5.5 3.75h13M5.5 20.25h13"/>' +
      '<path d="M7 3.75v2.75c0 2.5 2.2 4.4 5 5.5-2.8 1.1-5 3-5 5.5v2.75"/>' +
      '<path d="M17 3.75v2.75c0 2.5-2.2 4.4-5 5.5 2.8 1.1 5 3 5 5.5v2.75"/>' +
      '<path d="M9.5 17.5h5"/>',

    // 51. Sổ tay Câu sai & Ôn luyện trọng tâm
    'mistake-notebook':
      '<rect x="5.5" y="3.75" width="14" height="16.5" rx="2"/>' +
      '<path d="M3.75 7.5h3M3.75 12h3M3.75 16.5h3"/>' +
      '<path d="M12.5 8.5v4.25"/>' +
      '<circle cx="12.5" cy="15.75" r="0.85" fill="currentColor" stroke="none"/>',

    // 52. Chia sẻ Sắc phong / Bài viết
    'share-edict':
      '<circle cx="17.5" cy="5.5" r="2.5"/>' +
      '<circle cx="6.5" cy="12" r="2.5"/>' +
      '<circle cx="17.5" cy="18.5" r="2.5"/>' +
      '<path d="M8.75 10.7L15.25 6.8M8.75 13.3l6.5 3.9"/>',

    // 53. Tải xuống Chứng nhận / Học liệu
    'download-scroll':
      '<path d="M12 3.75v10.5"/>' +
      '<path d="M8.25 10.5L12 14.25l3.75-3.75"/>' +
      '<path d="M4.5 17.25h15"/>' +
      '<path d="M6.5 20.25h11"/>',

    // 54. Toàn màn hình Sa Bàn / Bảo vật 3D
    'fullscreen-expand':
      '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',

    // 55. Chú giải Khảo cổ / Thông tin
    'info-edict':
      '<circle cx="12" cy="12" r="9.25"/>' +
      '<path d="M12 11v5.5"/>' +
      '<circle cx="12" cy="7.75" r="0.85" fill="currentColor" stroke="none"/>',

    // 56. Cảnh báo Học thuật / Chống gian lận
    'warning-alert':
      '<path d="M12 3.75L21 19.5a1 1 0 0 1-.87 1.5H3.87A1 1 0 0 1 3 19.5L12 3.75Z"/>' +
      '<path d="M12 9.5v4.75"/>' +
      '<circle cx="12" cy="17.25" r="0.85" fill="currentColor" stroke="none"/>',

    // 57. Làm lại đề / Tái khởi động Chiến dịch
    'refresh-retry':
      '<path d="M20 11A8.1 8.1 0 0 0 4.5 9"/>' +
      '<path d="M4 5v4h4"/>' +
      '<path d="M4 13a8.1 8.1 0 0 0 15.5 2"/>' +
      '<path d="M20 19v-4h-4"/>',

    // 58. Cài đặt Sa Bàn / Hệ thống
    'settings-gear':
      '<path d="M19.42 10.34L21.42 10.77L21.42 13.23L19.42 13.66L18.42 16.07L19.53 17.79L17.79 19.53L16.07 18.42L13.66 19.42L13.23 21.42L10.77 21.42L10.34 19.42L7.93 18.42L6.21 19.53L4.47 17.79L5.58 16.07L4.58 13.66L2.58 13.23L2.58 10.77L4.58 10.34L5.58 7.93L4.47 6.21L6.21 4.47L7.93 5.58L10.34 4.58L10.77 2.58L13.23 2.58L13.66 4.58L16.07 5.58L17.79 4.47L19.53 6.21L18.42 7.93Z"/>' +
      '<circle cx="12" cy="12" r="3"/>',

    // 59. Cáo thị Thảo luận (Quần Anh Hội)
    'forum-edict':
      '<path d="M4 6.25A2.25 2.25 0 0 1 6.25 4h8.5A2.25 2.25 0 0 1 17 6.25v5.5A2.25 2.25 0 0 1 14.75 14H9l-3.75 3V14A2.25 2.25 0 0 1 4 11.75v-5.5Z"/>' +
      '<path d="M17 8.5h1.25A2.25 2.25 0 0 1 20.5 10.75v5A2.25 2.25 0 0 1 18.25 18H17v2.5L13.75 18H10.5"/>' +
      '<path d="M7.5 7.75h6M7.5 10.5h4"/>',

    // 60. Tán thưởng / Tri ân Tiền nhân (Quần Anh Hội)
    'heart-tribute':
      '<path d="M12 20.25S4 15.1 4 9.25A4.75 4.75 0 0 1 12 6a4.75 4.75 0 0 1 8 3.25c0 5.85-8 11-8 11Z"/>'
  };

  // Gắn trực tiếp khóa 'Copy' vào bảng ánh xạ gốc để tương thích tuyệt đối với đặc tả
  ICONS['Copy'] = ICONS['copy'];

  /**
   * Bảng bí danh ngữ nghĩa (Aliases) giúp chống lỗi gõ lệch tên giữa các phân hệ
   */
  var ALIASES = {
    'Copy': 'copy',
    'sun': 'sun-light',
    'moon': 'moon-ink',
    'dark': 'moon-ink',
    'light': 'sun-light',
    'truc-thu': 'bamboo-slip',
    'muc-co': 'moon-ink',
    'x': 'close',
    'times': 'close',
    'check': 'check-seal',
    'verified': 'check-seal',
    'bookmark': 'bookmark-flag',
    'flag': 'bookmark-flag',
    'music': 'equalizer',
    'audio': 'equalizer',
    'mute': 'volume-mute',
    'ai': 'copilot-scholar',
    'scholar': 'copilot-scholar',
    'su-quan': 'copilot-scholar',
    'book': 'scroll-book',
    'scroll': 'scroll-book',
    'swords': 'crossed-swords',
    'battle': 'crossed-swords',
    'shield': 'shield-star',
    'boat': 'war-boat',
    'stake': 'wooden-stake',
    'arrow-fire': 'fire-arrow',
    'drum': 'bronze-drum',
    'trophy': 'crown-podium',
    'podium': 'crown-podium',
    'radar': 'chart-radar',
    'user': 'user-general',
    'install': 'install-app',
    'offline': 'offline-bolt',
    'online': 'online-dot',
    '3d': 'cube-360',
    'download': 'download-scroll',
    'share': 'share-edict',
    'settings': 'settings-gear',
    'refresh': 'refresh-retry',
    'retry': 'refresh-retry',
    'info': 'info-edict',
    'warning': 'warning-alert',
    'alert': 'warning-alert',
    'play': 'play-video',
    'timer': 'hourglass-timer',
    'forum': 'forum-edict',
    'heart': 'heart-tribute'
  };

  var FALLBACK_MARKUP =
    '<path d="M12 3.25L20.75 12 12 20.75 3.25 12 12 3.25Z"/>' +
    '<circle cx="12" cy="12" r="2.25"/>';

  var warnedMissing = Object.create(null);
  var pendingBodyInjection = false;
  var UNICODE_ALNUM_RE = (function () {
    try {
      return new RegExp('[\\p{L}\\p{N}]', 'u');
    } catch (_) {
      return /[a-zA-Z0-9\u00C0-\u1EF9]/;
    }
  })();

  /**
   * Chuẩn hóa an toàn chuỗi thuộc tính HTML để ngăn chặn XSS
   */
  function escapeAttr(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /**
   * Phân giải tên icon về khóa chuẩn (hỗ trợ cả 'Copy', chữ hoa/thường và bí danh)
   */
  function resolveIconKey(rawName) {
    if (typeof rawName !== 'string') return '';
    var trimmed = rawName.trim();
    if (!trimmed) return '';
    if (Object.prototype.hasOwnProperty.call(ICONS, trimmed)) {
      return trimmed;
    }
    if (Object.prototype.hasOwnProperty.call(ALIASES, trimmed)) {
      return ALIASES[trimmed];
    }
    var lower = trimmed.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ICONS, lower)) {
      return lower;
    }
    if (Object.prototype.hasOwnProperty.call(ALIASES, lower)) {
      return ALIASES[lower];
    }
    return '';
  }

  /**
   * Kiểm tra chuỗi kích thước hợp lệ (số nguyên/thực hoặc đơn vị CSS an toàn)
   */
  function isCssDimension(val) {
    if (typeof val === 'number' && isFinite(val) && val > 0) return true;
    if (typeof val !== 'string') return false;
    var s = val.trim();
    if (!s) return false;
    return /^\d+(\.\d+)?(px|rem|em|%|vh|vw|ch|ex)?$/i.test(s);
  }

  /**
   * Chuẩn hóa tham số (size, className) linh hoạt và chống nhầm thứ tự đối số
   */
  function normalizeRenderArgs(nameKey, size, className) {
    var resolvedSize = DEFAULT_SIZE;
    var extraClass = className;

    if (size != null && size !== '') {
      if (isCssDimension(size)) {
        resolvedSize = typeof size === 'number' ? String(size) : size.trim();
      } else if (typeof size === 'string' && extraClass === undefined) {
        // Trường hợp người gọi truyền nhầm DclsIcons.svg('search', 'my-class')
        extraClass = size;
      }
    }

    var slug = String(nameKey || 'fallback')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .toLowerCase();

    var classes = ['dcls-icon', 'dcls-icon--' + slug];
    if (typeof extraClass === 'string' && extraClass.trim()) {
      var parts = extraClass.trim().split(/\s+/);
      for (var i = 0; i < parts.length; i++) {
        var token = parts[i];
        if (token && classes.indexOf(token) === -1) {
          classes.push(token);
        }
      }
    }

    return {
      size: resolvedSize,
      classAttr: classes.join(' '),
      slug: slug
    };
  }

  /**
   * 1. DclsIcons.svg(name, size, className, options)
   * Trả về chuỗi <svg aria-hidden="true" ...> nét mảnh 1.5px chuẩn viewBox="0 0 24 24"
   */
  function svg(name, size, className, options) {
    var key = resolveIconKey(name);
    var isFallback = !key;
    var markup = key ? ICONS[key] : FALLBACK_MARKUP;

    if (isFallback && name && !warnedMissing[name]) {
      warnedMissing[name] = true;
      if (global.console && typeof global.console.warn === 'function') {
        global.console.warn('[DclsIcons] Không tìm thấy icon "' + name + '", đã dùng biểu tượng dự phòng.');
      }
    }

    var displayKey = key || String(name || 'fallback').trim() || 'fallback';
    var norm = normalizeRenderArgs(displayKey, size, className);
    var opts = options && typeof options === 'object' ? options : null;

    var a11yAttr = 'aria-hidden="true"';
    var titleNode = '';
    if (opts && typeof opts.ariaLabel === 'string' && opts.ariaLabel.trim()) {
      var safeLabel = escapeAttr(opts.ariaLabel.trim());
      a11yAttr = 'role="img" aria-label="' + safeLabel + '"';
      titleNode = '<title>' + safeLabel + '</title>';
    }

    var extraData = '';
    if (isFallback) {
      extraData += ' data-icon-fallback="true"';
    }
    if (opts && opts.autoInjected) {
      extraData += ' data-dcls-injected="true"';
    }

    return (
      '<svg ' +
      a11yAttr +
      ' xmlns="http://www.w3.org/2000/svg"' +
      ' viewBox="0 0 24 24"' +
      ' width="' + escapeAttr(norm.size) + '"' +
      ' height="' + escapeAttr(norm.size) + '"' +
      ' fill="none"' +
      ' stroke="currentColor"' +
      ' stroke-width="1.5"' +
      ' stroke-linecap="round"' +
      ' stroke-linejoin="round"' +
      ' focusable="false"' +
      ' class="' + escapeAttr(norm.classAttr) + '"' +
      ' data-icon="' + escapeAttr(displayKey) + '"' +
      extraData +
      '>' +
      titleNode +
      markup +
      '</svg>'
    );
  }

  /**
   * Trả về chuỗi <svg aria-hidden="true"><use href="#dcls-icon-..."/></svg>
   * Tối ưu bộ nhớ DOM khi hiển thị hàng loạt icon trùng lặp (bảng câu hỏi, bảng xếp hạng)
   */
  function use(name, size, className, options) {
    var key = resolveIconKey(name) || 'dongson-sun';
    var norm = normalizeRenderArgs(key, size, className);
    var opts = options && typeof options === 'object' ? options : null;
    var symbolHref = '#' + SYMBOL_PREFIX + escapeAttr(key);
    var extraData = opts && opts.autoInjected ? ' data-dcls-injected="true"' : '';

    return (
      '<svg aria-hidden="true"' +
      ' xmlns="http://www.w3.org/2000/svg"' +
      ' viewBox="0 0 24 24"' +
      ' width="' + escapeAttr(norm.size) + '"' +
      ' height="' + escapeAttr(norm.size) + '"' +
      ' fill="none"' +
      ' stroke="currentColor"' +
      ' stroke-width="1.5"' +
      ' stroke-linecap="round"' +
      ' stroke-linejoin="round"' +
      ' focusable="false"' +
      ' class="' + escapeAttr(norm.classAttr) + '"' +
      ' data-icon="' + escapeAttr(key) + '"' +
      extraData +
      '>' +
      '<use href="' + symbolHref + '"></use>' +
      '</svg>'
    );
  }

  /**
   * Tạo chuỗi danh sách <symbol> cho toàn bộ kho icon Đông Sơn
   */
  function buildSymbolsMarkup() {
    var keys = Object.keys(ICONS);
    var chunks = [];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      chunks.push(
        '<symbol id="' +
          SYMBOL_PREFIX +
          escapeAttr(k) +
          '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
          ICONS[k] +
          '</symbol>'
      );
    }
    return chunks.join('');
  }

  /**
   * 2. DclsIcons.injectSprite(targetRoot)
   * Chèn <svg hidden> chứa đầy đủ <symbol> vào document.body một cách bất biến (idempotent)
   */
  function injectSprite(targetRoot) {
    var doc = global.document;
    if (!doc || typeof doc.createElementNS !== 'function') return null;

    var existing = doc.getElementById(SPRITE_ID);
    var expectedCount = Object.keys(ICONS).length;
    if (existing) {
      if (Number(existing.getAttribute('data-symbol-count')) !== expectedCount) {
        existing.innerHTML = buildSymbolsMarkup();
        existing.setAttribute('data-symbol-count', String(expectedCount));
      }
      return existing;
    }

    var svgSprite = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgSprite.setAttribute('id', SPRITE_ID);
    svgSprite.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgSprite.setAttribute('hidden', '');
    svgSprite.hidden = true;
    svgSprite.setAttribute('aria-hidden', 'true');
    svgSprite.setAttribute('focusable', 'false');
    svgSprite.setAttribute('data-symbol-count', String(expectedCount));
    svgSprite.setAttribute(
      'style',
      'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;clip:rect(0,0,0,0)'
    );
    svgSprite.innerHTML = buildSymbolsMarkup();

    var mountTarget = targetRoot || doc.body;
    if (mountTarget && typeof mountTarget.appendChild === 'function') {
      mountTarget.appendChild(svgSprite);
    } else if (!pendingBodyInjection && typeof doc.addEventListener === 'function') {
      pendingBodyInjection = true;
      doc.addEventListener(
        'DOMContentLoaded',
        function () {
          pendingBodyInjection = false;
          if (!doc.getElementById(SPRITE_ID) && doc.body) {
            doc.body.appendChild(svgSprite);
          }
        },
        { once: true }
      );
    }

    return svgSprite;
  }

  /**
   * Kiểm tra phần tử chỉ chứa khoảng trắng hoặc 1 ký tự/emoji trang trí tạm thời (không chứa chữ cái hay chữ số)
   */
  function isPureDecorativePlaceholder(el) {
    if (!el || el.children.length > 0) return false;
    var text = (el.textContent || '').trim();
    if (!text) return true;
    if (text.length > 6) return false;
    return !UNICODE_ALNUM_RE.test(text);
  }

  /**
   * Tìm thẻ <svg data-dcls-injected="true"> con trực tiếp của phần tử (nhanh & không phụ thuộc :scope)
   */
  function findDirectInjectedSvg(el) {
    if (!el || !el.children) return null;
    for (var i = 0; i < el.children.length; i++) {
      var child = el.children[i];
      if (
        child &&
        child.tagName &&
        child.tagName.toLowerCase() === 'svg' &&
        child.getAttribute('data-dcls-injected') === 'true'
      ) {
        return child;
      }
    }
    return null;
  }

  /**
   * Gắn hoặc cập nhật SVG cho 1 phần tử mang thuộc tính [data-dcls-icon]
   */
  function enhanceSingleElement(el) {
    if (!el || el.nodeType !== 1) return false;

    var rawName = el.getAttribute('data-dcls-icon');
    if (!rawName || !rawName.trim()) return false;

    var resolvedKey = resolveIconKey(rawName) || rawName.trim();
    var sizeAttr = el.getAttribute('data-dcls-icon-size') || el.getAttribute('data-icon-size') || DEFAULT_SIZE;
    var classAttr = el.getAttribute('data-dcls-icon-class') || '';
    var renderMode = el.getAttribute('data-dcls-icon-use') === 'sprite' ? 'sprite' : 'inline';
    var positionMode = (
      el.getAttribute('data-dcls-icon-pos') ||
      el.getAttribute('data-dcls-icon-mode') ||
      'auto'
    ).toLowerCase();

    var signature = [resolvedKey, String(sizeAttr), classAttr, renderMode, positionMode].join('|');
    var prevInjected = findDirectInjectedSvg(el);
    if (prevInjected && el.getAttribute('data-dcls-icon-hydrated') === signature) {
      return false;
    }

    if (renderMode === 'sprite') {
      injectSprite();
    }

    var renderedMarkup =
      renderMode === 'sprite'
        ? use(rawName, sizeAttr, classAttr, { autoInjected: true })
        : svg(rawName, sizeAttr, classAttr, { autoInjected: true });

    if (prevInjected) {
      prevInjected.outerHTML = renderedMarkup;
      el.setAttribute('data-dcls-icon-hydrated', signature);
      return true;
    }

    if (positionMode === 'replace' || (positionMode === 'auto' && isPureDecorativePlaceholder(el))) {
      el.innerHTML = renderedMarkup;
    } else if (positionMode === 'end' || positionMode === 'right' || positionMode === 'append') {
      el.insertAdjacentHTML('beforeend', renderedMarkup);
    } else {
      el.insertAdjacentHTML('afterbegin', renderedMarkup);
    }

    el.setAttribute('data-dcls-icon-hydrated', signature);
    return true;
  }

  /**
   * 3. DclsIcons.enhanceAttributes(root)
   * Tự động gắn SVG sắc nét cho mọi phần tử có [data-dcls-icon="..."] trong phạm vi root (mặc định: document)
   */
  function enhanceAttributes(root) {
    var doc = global.document;
    var scope = root || doc;
    if (!scope) return 0;

    var updatedCount = 0;

    if (scope.nodeType === 1 && scope.hasAttribute && scope.hasAttribute('data-dcls-icon')) {
      if (enhanceSingleElement(scope)) updatedCount++;
    }

    if (typeof scope.querySelectorAll === 'function') {
      var nodes = scope.querySelectorAll('[data-dcls-icon]');
      for (var i = 0; i < nodes.length; i++) {
        if (enhanceSingleElement(nodes[i])) {
          updatedCount++;
        }
      }
    }

    return updatedCount;
  }

  /**
   * Cho phép đăng ký mở rộng thêm icon mới ở runtime mà vẫn đồng bộ ngay với SVG Sprite
   */
  function register(name, innerSvgMarkup) {
    if (typeof name !== 'string' || !name.trim() || typeof innerSvgMarkup !== 'string') {
      return false;
    }
    var cleanName = name.trim();
    ICONS[cleanName] = innerSvgMarkup.trim();
    if (global.document && global.document.getElementById(SPRITE_ID)) {
      injectSprite();
    }
    return true;
  }

  /**
   * Kiểm tra sự tồn tại của một khóa icon (hỗ trợ cả bí danh và chữ hoa/thường)
   */
  function has(name) {
    return Boolean(resolveIconKey(name));
  }

  /**
   * Trả về danh sách các tên icon chuẩn trong thư viện (60 icon gốc, không trùng khóa chữ hoa)
   */
  function list() {
    var keys = Object.keys(ICONS);
    var out = [];
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== 'Copy') {
        out.push(keys[i]);
      }
    }
    return out;
  }

  /**
   * Lấy phần ruột đường dẫn SVG thuần của 1 icon
   */
  function getPaths(name) {
    var key = resolveIconKey(name);
    return key ? ICONS[key] : '';
  }

  var api = {
    __version: '1.0.0',
    AGENT_ID: 'A04',
    TASK_RANGE: 'T0064-T0084',
    SPRITE_ID: SPRITE_ID,
    SYMBOL_PREFIX: SYMBOL_PREFIX,
    DEFAULT_SIZE: DEFAULT_SIZE,
    icons: ICONS,
    aliases: ALIASES,
    svg: svg,
    use: use,
    injectSprite: injectSprite,
    enhanceAttributes: enhanceAttributes,
    register: register,
    has: has,
    list: list,
    getPaths: getPaths
  };

  global.DclsIcons = api;

  // Tự động khởi tạo Sprite & gắn icon cho [data-dcls-icon] ngay khi body hiện diện, khi DOM hoàn tất và sau khi chuỗi Enterprise Core nạp xong
  if (global.document) {
    var boot = function () {
      injectSprite();
      enhanceAttributes(global.document);
    };
    if (global.document.body) {
      boot();
    }
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', boot, { once: true });
    }
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('dcls-enterprise-ready', function () {
        enhanceAttributes(global.document);
      });
    }
    try {
      global.dispatchEvent(new CustomEvent('dcls-icons-ready', { detail: { count: list().length } }));
    } catch (_) {}
  }
})(typeof window !== 'undefined' ? window : this);
