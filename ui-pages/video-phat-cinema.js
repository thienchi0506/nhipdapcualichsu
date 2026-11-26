/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI PAGES
 * File:        ui-pages/video-phat-cinema.js
 * Agent ID:    A23 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 3 — Quản lý bởi Tổng Công Trình Sư LEAD-03
 * Task Range:  T0463-T0483
 * ============================================================================
 * Chức năng cốt lõi:
 *   1. [T0463-T0471] Tăng cường #flashcard-section (tang-thu-cac.html):
 *      - Chèn chú thích phím tắt .dcls-kbd (Space lật, ←/→ chuyển thẻ)
 *      - Điều khiển bàn phím chuẩn WCAG 2.2 (Space keyup lật, ←/→ chuyển thẻ,
 *        đồng bộ aria-pressed & bộ đếm #fc-current-idx / #fc-total-count)
 *   2. [T0472-T0483] Nâng cấp toàn diện video-phat.html thành
 *      Rạp Chiếu Tư Liệu Lịch Sử (Historical Documentary Cinema):
 *      - Hỗ trợ song hành Sơn Mài Tối (Cinema) & Trúc Thư Sáng (kèm cầu nối độc lập)
 *      - Nút « Chế Độ Rạp Tối (Tắt Đèn Tập Trung) » (phím T / Esc / chạm màn nhung)
 *        làm dịu khung xung quanh #player-viewport mà không khóa cuộn html/body
 *      - Điều hướng Tư liệu Trước/Tiếp, bộ lọc giai đoạn & tìm nhanh trên #related-section,
 *        chỉ báo Đang Chiếu sắc nét (.dcls-eq-bars + .dcls-now-playing-ribbon)
 *      - Phối hợp tự động êm ái (smooth fade + watchNarration) với nhạc nền SiteMusic,
 *        bảo toàn 100% tùy chọn dcls.music.v2 và khôi phục nhạc liền mạch khi rời rạp
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || !global.document) return;
  if (global.__DCLS_VIDEO_PHAT_CINEMA_BOOTED__) return;
  global.__DCLS_VIDEO_PHAT_CINEMA_BOOTED__ = true;

  var doc = global.document;
  var rootEl = doc.documentElement;
  var currentScriptEl = doc.currentScript;

  var THEME_STORAGE_KEY = 'dcls_theme';
  var LEGACY_QAH_KEY = 'quanAnhHoi_theme';
  var IFRAME_THEME_MSG = 'dcls-theme-sync';
  var CINEMA_LIGHTS_SESSION_KEY = 'dcls_cinema_lights_off';

  // Biểu tượng Vector chuẩn Đông Sơn / Mực Cổ & Đèn Chiếu Tư Liệu (viewBox 24x24)
  var SVG_SUN_DONG_SON =
    '<svg class="dcls-theme-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="3.4" fill="currentColor"/>' +
      '<circle cx="12" cy="12" r="6.2" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M12 1.6L13.35 5.2H10.65L12 1.6ZM12 22.4L10.65 18.8H13.35L12 22.4ZM1.6 12L5.2 10.65V13.35L1.6 12ZM22.4 12L18.8 13.35V10.65L22.4 12ZM4.65 4.65L8.15 6.25L6.25 8.15L4.65 4.65ZM19.35 19.35L15.85 17.75L17.75 15.85L19.35 19.35ZM19.35 4.65L17.75 8.15L15.85 6.25L19.35 4.65ZM4.65 19.35L6.25 15.85L8.15 17.75L4.65 19.35Z" fill="currentColor"/>' +
    '</svg>';

  var SVG_MOON_MUC_CO =
    '<svg class="dcls-theme-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M20.35 14.45A8.4 8.4 0 0 1 9.55 3.65a8.45 8.45 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M17.6 3.6L18.25 5.35L20 6L18.25 6.65L17.6 8.4L16.95 6.65L15.2 6L16.95 5.35L17.6 3.6Z" fill="currentColor"/>' +
    '</svg>';

  var SVG_CINEMA_LAMP =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M9 18h6"/>' +
      '<path d="M10 21h4"/>' +
      '<path d="M12 3a6 6 0 0 0-3.8 10.65c.65.55 1.05 1.35 1.15 2.2l.15 1.15h5l.15-1.15c.1-.85.5-1.65 1.15-2.2A6 6 0 0 0 12 3Z"/>' +
    '</svg>';

  // Phân loại thời kỳ lịch sử cho 24 tư liệu chuẩn Whitelist trong video-phat.html
  var VIDEO_ERA_MAP = {
    "HBmWbe1tFbk": { era: "thong-nhat", note: "Phim tài liệu lịch sử." },
    "3EsLm7K8iVA": { era: "dien-bien", note: "Phim tài liệu về Đại tướng Võ Nguyên Giáp." },
    "oFVyyTvHGUo": { era: "thong-nhat", note: "Phim tư liệu nhân vật lịch sử." },
    "nmEyNHkCMlI": { era: "dien-bien", note: "Video dài về chiến dịch Điện Biên Phủ năm 1954." },
    "nGDnoy9cuQw": { era: "co-trung-dai", note: "Khái quát thời kỳ Hồng Bàng; một số nội dung cổ cần đối chiếu thêm với khảo cổ học." },
    "6csyNPPiOD0": { era: "co-trung-dai", note: "Video tổng quan về thời kỳ dựng nước." },
    "ok_KBwgS9eg": { era: "co-trung-dai", note: "Phim hoạt hình tái hiện chiến thắng Bạch Đằng năm 938." },
    "cPEcXv8qJBc": { era: "co-trung-dai", note: "Phim hoạt hình lịch sử về chiến thắng trên sông Bạch Đằng." },
    "zGVSYicgyfs": { era: "co-trung-dai", note: "Tác phẩm dã sử, hoạt họa lịch sử." },
    "lNotcjc0VcU": { era: "co-trung-dai", note: "Tác phẩm dã sử, phần tiếp theo của câu chuyện Bạch Đằng 938." },
    "dWOqP_OgEsI": { era: "co-trung-dai", note: "Tái hiện trận thủy chiến trong cuộc kháng chiến chống quân Nguyên – Mông." },
    "qe7VTipMGTg": { era: "co-trung-dai", note: "Video tóm lược về danh tướng Lý Thường Kiệt." },
    "XVjgZa0duCc": { era: "co-trung-dai", note: "Tóm lược cuộc đời và vai trò của Trần Quốc Tuấn." },
    "LLYz9UrC2JM": { era: "co-trung-dai", note: "Video tóm lược về Lê Lợi và khởi nghĩa Lam Sơn." },
    "vyJFz33l6BU": { era: "co-trung-dai", note: "Phim hoạt họa lịch sử về khởi nghĩa Lam Sơn; có yếu tố kể chuyện, nên đối chiếu tư liệu khi học." },
    "3kCGQ5fzhwI": { era: "co-trung-dai", note: "Tác phẩm dã sử hoạt họa." },
    "Dykwdja71IU": { era: "dien-bien", note: "Video khái quát chiến dịch Điện Biên Phủ." },
    "04Nvs9jTwfc": { era: "dien-bien", note: "Video giới thiệu phim tài liệu, không phải toàn bộ phim." },
    "7B1p8ICdT8M": { era: "dien-bien", note: "Phim tài liệu về năm 1954 và chiến thắng Điện Biên Phủ." },
    "hz_Jrc_Ar40": { era: "dien-bien", note: "Phim tư liệu về chuyến trở lại chiến trường Điện Biên." },
    "2jEHGAuNnu0": { era: "thong-nhat", note: "Phim tài liệu về chiến đấu bảo vệ Hà Nội tháng 12 năm 1972." },
    "50lQ3-pqXjA": { era: "thong-nhat", note: "Phim tư liệu về Hiệp định Paris năm 1973." },
    "injdXI30g2M": { era: "thong-nhat", note: "Phim tài liệu về chiến dịch mùa Xuân năm 1975." },
    "E41-A9XIIx0": { era: "thong-nhat", note: "Phim tài liệu về lực lượng và diễn biến dẫn tới Đại thắng mùa Xuân 1975." },
    "FC5Rf5daGz0": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "vqvXYvF4Yes": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "EzPFe-8hz9M": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "SkjzUV76d6U": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "xxKg9q8qj4E": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "KSdS9V6FxZA": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "OTKHCBxnWDI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "Nbk3OM2hub8": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "4oUn-XzKClg": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "6SVQ12dXV3c": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "dRZlJVk-V5k": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "zh0yIyqgcc4": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Hai Bà Trưng & Bà Triệu." },
    "P1dimC41brI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "MMCMrYdzGIo": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "ug2AmCsgA_M": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "FGFlFPvqtgI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "T3ewSJCiKSM": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "02KjK3Shzgw": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "nE4lTsO5Glk": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "TEI1v5FbtKc": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "85FVjhhOyBI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "TxeOWwRcjjQ": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "PatBjGlmAuk": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "IZx2UV2-MRY": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Hoàn kháng chiến chống Tống 981." },
    "KJ0nf6x7aFw": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "6Nz3zg4HQM4": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "m2qoIGYlfw4": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "BUe9JRlsV4w": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "WUt818TEkmA": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "Uc_jThHvYmo": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "rf21Jh-XDCc": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "jY7FLd4eNjo": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "YfwRk6seTpA": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "MreTM3jYtgY": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "VMhpjm3CVEc": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "PIm0qQC04qA": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Triều Lý & Lý Công Uẩn dời đô Thăng Long." },
    "uv0xtnRJ9Ek": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "o0t104qWaE4": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "2qgmbL245FU": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "xNqr4HwyARA": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "QdHJkdbzTI0": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "AuIPTzNfmTc": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "DRnOpinkupY": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "BwtbBSgR-Y0": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "fnY1G49SfHI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "pB2J52JpkCo": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "u2o03YncS_E": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "6wlPoiapLNQ": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Thời kỳ dựng nước Văn Lang – Âu Lạc." },
    "QPwbQUZRMFo": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "unvpsLO4U-s": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "ZXhz68UPN30": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "Ul9gb8yVxFQ": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "uvtEnP9HMWk": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "R19lF4wqB8Y": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "HRB3pCqkiSg": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "0BGJU9JbwgI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "T4x4uesQa4U": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "lZO8ShiiwrA": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "tAcJUiZ6tRE": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "z_qWHAlB3RQ": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hồ Quý Ly & Cải cách triều Hồ." },
    "A7Sl0QtZk7A": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "rtGjqcznTWc": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "BiUkZZzvOUM": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "L-ZH98O4jmM": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "Jfc_81y4A2o": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "KRR_Wv9MmIU": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "CewP-q10JRE": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "Uzbx2Px7bjg": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "yvI58zdKD_Q": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "_yZE_N1qNO8": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "JeHcmJBs4vw": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "uzFq_2I02W0": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hưng Đạo Đại Vương Trần Quốc Tuấn & Bạch Đằng 1288." },
    "7hYLCHS-WHU": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "bgr7SmnD1PY": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "iAHywuyu4Dc": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "Y5aNiDMBnEk": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "XH3NZN-W9F4": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "EkwbLczBnko": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "gZ5hEfG642A": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "v8KFYD7Dc7U": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "Q4UuhIEIJgo": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "f5qQvbzfuaM": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "SKtL_qK_icU": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "lQs_HCzU69c": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Khởi nghĩa Lam Sơn – Lê Lợi & Nguyễn Trãi." },
    "tqt79qt7orA": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "BVtAgShyFDg": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "ee9PkopwdmI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "611aM64fy8o": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "4Tmk522YxyU": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "2ZqI8_MN_Ns": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "YoBCzgluh4c": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "DPzI7HTo5Zk": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "0935iEk7te4": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "tvKtDbSzhhw": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "MMmrTJ1MV50": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lý Thường Kiệt & Phòng tuyến Như Nguyệt 1077." },
    "PjC8qsPHbkc": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "t3ID4gc7LVE": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "YWjuGHj33qk": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "iG9MZ7sKoPQ": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "-sgOCJK3ISs": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "_y27LRxKGUo": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "JM7x1ZqmZ_Y": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "exnt9TbZezQ": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "BDuq30woAM8": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "g_EP0Hfv38M": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "eg-993PBHTc": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "6mPXDhPkRek": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Hào khí Đông A – Nhà Trần 3 lần chống Nguyên Mông." },
    "ZPIUuLtRUFY": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "KWQqgkpV74k": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "NLRYvB5VFYk": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "gqrvfaRUOGY": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "PpA7_Bl_xm0": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "R75wNy3u7E4": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "i3QunR0SRW4": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "SVmQzhJgVCI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "Q_WenUqmdGA": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "OdI_Fu0Njbs": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "K-08k7GVG2g": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "tzTOLih3Goo": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Ngô Quyền & Chiến thắng Bạch Đằng 938." },
    "vPBav-pougI": { era: "co-trung-dai", note: "Tư liệu lịch sử · Chuyên đề: Lê Thánh Tông & Thời kỳ thịnh trị Hồng Đức." }
  };

  function prefersReducedMotion() {
    try {
      return !!(
        (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        rootEl.classList.contains('hg-reduced-motion')
      );
    } catch (_) {
      return false;
    }
  }

  function isEditableTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName ? el.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    if (el.isContentEditable) return true;
    return false;
  }

  function resolveSiteMusic() {
    try {
      if (global.SiteMusic) return global.SiteMusic;
      if (global.top && global.top !== global && global.top.SiteMusic) {
        return global.top.SiteMusic;
      }
      if (global.parent && global.parent !== global && global.parent.SiteMusic) {
        return global.parent.SiteMusic;
      }
    } catch (_) {}
    return null;
  }

  // Tự động bảo đảm flashcard-cinema.css đã được gắn kết (không chèn trùng nếu HTML đã có <link>)
  function ensureCinemaStylesheet() {
    if (!doc.head) return;
    var links = doc.querySelectorAll('link[rel="stylesheet"]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      if (href.indexOf('flashcard-cinema.css') !== -1) {
        return;
      }
    }
    var cssHref = 'ui-pages/flashcard-cinema.css';
    if (currentScriptEl && currentScriptEl.src) {
      try {
        cssHref = new URL('flashcard-cinema.css', currentScriptEl.src).href;
      } catch (_) {}
    }
    var linkEl = doc.createElement('link');
    linkEl.rel = 'stylesheet';
    linkEl.href = cssHref;
    linkEl.setAttribute('data-dcls-cinema-css', 'auto');
    doc.head.appendChild(linkEl);
  }

  // Nháy hiệu ứng nhấn vật lý .is-pressed trên phím .dcls-kbd tương ứng
  function pulseKeycap(keyId, scopeRoot) {
    var container = scopeRoot || doc;
    var kbd = container.querySelector('.dcls-kbd[data-kbd-key="' + keyId + '"]');
    if (!kbd) return;
    kbd.classList.add('is-pressed');
    clearTimeout(kbd.__dclsPressTimer);
    kbd.__dclsPressTimer = setTimeout(function () {
      kbd.classList.remove('is-pressed');
    }, 150);
  }

  // Đồng bộ cờ tạm dừng hoạt họa nền khi tab ẩn (nếu ui-system/motion.js chưa nạp)
  function bindVisibilityPauseFlag() {
    function syncHiddenAttr() {
      if (doc.hidden) {
        rootEl.setAttribute('data-page-hidden', 'true');
      } else {
        rootEl.removeAttribute('data-page-hidden');
      }
    }
    doc.addEventListener('visibilitychange', syncHiddenAttr);
    syncHiddenAttr();
  }

  // ==========================================================================
  // PHẦN A: [T0463-T0471] TĂNG CƯỜNG #flashcard-section (TÀNG THƯ CÁC)
  // ==========================================================================
  var activeFlashcardIdx = 0;

  function enhanceFlashcardItems(gridEl) {
    if (!gridEl) return;
    var cards = gridEl.querySelectorAll('.flip-card');
    for (var i = 0; i < cards.length; i++) {
      (function (card, index) {
        if (!card.hasAttribute('tabindex')) {
          card.setAttribute('tabindex', '0');
        }
        if (!card.hasAttribute('role')) {
          card.setAttribute('role', 'button');
        }
        var isFlipped = card.classList.contains('flipped');
        card.setAttribute('aria-pressed', isFlipped ? 'true' : 'false');

        // Bổ sung nhãn phím <kbd class="dcls-kbd">Space</kbd> tinh tế vào dòng gợi ý dưới thẻ
        var hints = card.querySelectorAll('.flip-hint');
        for (var h = 0; h < hints.length; h++) {
          if (!hints[h].querySelector('.dcls-kbd')) {
            var kbdBadge = doc.createElement('kbd');
            kbdBadge.className = 'dcls-kbd';
            kbdBadge.setAttribute('aria-hidden', 'true');
            kbdBadge.textContent = 'Space';
            hints[h].appendChild(kbdBadge);
          }
        }

        if (!card.__dclsFcBound) {
          card.__dclsFcBound = true;

          card.addEventListener('click', function () {
            activeFlashcardIdx = index;
            var nowFlipped = card.classList.contains('flipped');
            card.setAttribute('aria-pressed', nowFlipped ? 'true' : 'false');
          });

          card.addEventListener('focus', function () {
            activeFlashcardIdx = index;
            syncExternalFlashcardCounter(index, cards.length);
          });

          // Chuẩn WCAG 2.1.1 / Modern Web Guidance: Enter trên keydown, Space trên keyup
          card.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              toggleSingleFlashcard(card);
            } else if (e.key === ' ' || e.code === 'Space') {
              e.preventDefault();
            }
          });
        }
      })(cards[i], i);
    }
  }

  function toggleSingleFlashcard(card) {
    if (!card) return;
    card.classList.toggle('flipped');
    var nowFlipped = card.classList.contains('flipped');
    card.setAttribute('aria-pressed', nowFlipped ? 'true' : 'false');
  }

  function syncExternalFlashcardCounter(idx, total) {
    if (total <= 0) return;
    var currEl = doc.getElementById('fc-current-idx');
    var totalEl = doc.getElementById('fc-total-count');
    var prevBtn = doc.getElementById('btn-fc-prev');
    var nextBtn = doc.getElementById('btn-fc-next');

    if (currEl) currEl.textContent = String(Math.min(total, idx + 1));
    if (totalEl) totalEl.textContent = String(total);
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= total - 1;
  }

  function navigateFlashcardByDelta(delta) {
    var gridEl = doc.getElementById('flashcards-grid');
    if (!gridEl) return;
    var cards = gridEl.querySelectorAll('.flip-card');
    if (!cards.length) return;

    var nextIdx = Math.max(0, Math.min(cards.length - 1, activeFlashcardIdx + delta));
    activeFlashcardIdx = nextIdx;

    if (typeof global.chuyenTheFlashcard === 'function') {
      // Đồng bộ chỉ số với hàm gốc nếu trang đang ở chế độ mobile carousel
      try {
        var currEl = doc.getElementById('fc-current-idx');
        var currentDisplayed = currEl ? parseInt(currEl.textContent || '1', 10) - 1 : nextIdx - delta;
        if (Number.isFinite(currentDisplayed) && currentDisplayed + delta === nextIdx) {
          global.chuyenTheFlashcard(delta);
        }
      } catch (_) {}
    }

    var targetCard = cards[nextIdx];
    if (targetCard) {
      targetCard.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'center'
      });
      try {
        targetCard.focus({ preventScroll: true });
      } catch (_) {
        targetCard.focus();
      }
    }
    syncExternalFlashcardCounter(nextIdx, cards.length);
  }

  function initFlashcardSection() {
    var sectionEl = doc.getElementById('flashcard-section');
    if (!sectionEl || sectionEl.hasAttribute('data-dcls-fc-cinema-ready')) return;
    sectionEl.setAttribute('data-dcls-fc-cinema-ready', 'true');

    if (!rootEl.getAttribute('data-dcls-page') && doc.getElementById('topics')) {
      rootEl.setAttribute('data-dcls-page', 'tang-thu-cac');
    }

    // Chèn thanh chú thích phím tắt .dcls-kbd vào .flashcard-header (nếu HTML chưa có)
    var headerEl = sectionEl.querySelector('.flashcard-header');
    if (headerEl && !headerEl.querySelector('.dcls-kbd')) {
      var kbdBar = doc.createElement('div');
      kbdBar.className = 'flashcard-kbd-bar';
      kbdBar.setAttribute('aria-label', 'Phím tắt điều khiển thẻ ghi nhớ: Phím cách để lật thẻ, mũi tên trái phải để chuyển thẻ');
      kbdBar.innerHTML =
        '<span class="flashcard-kbd-item">' +
          '<kbd class="dcls-kbd" data-kbd-key="Space">Space</kbd>' +
          '<span>Lật thẻ</span>' +
        '</span>' +
        '<span class="flashcard-kbd-sep" aria-hidden="true"></span>' +
        '<span class="flashcard-kbd-item">' +
          '<kbd class="dcls-kbd" data-kbd-key="ArrowLeft">←</kbd>' +
          '<kbd class="dcls-kbd" data-kbd-key="ArrowRight">→</kbd>' +
          '<span>Chuyển thẻ</span>' +
        '</span>';
      headerEl.appendChild(kbdBar);
    }

    var gridEl = doc.getElementById('flashcards-grid');
    if (gridEl) {
      enhanceFlashcardItems(gridEl);
      if (typeof MutationObserver !== 'undefined') {
        var observer = new MutationObserver(function () {
          activeFlashcardIdx = 0;
          enhanceFlashcardItems(gridEl);
        });
        observer.observe(gridEl, { childList: true });
      }
    }

    // Lắng nghe phím tắt Space & ←/→ khi Modal bài học đang mở
    doc.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (isEditableTarget(e.target)) return;

      var modalEl = doc.getElementById('modal');
      if (modalEl && !modalEl.classList.contains('active')) return;

      var grid = doc.getElementById('flashcards-grid');
      if (!grid) return;
      var cards = grid.querySelectorAll('.flip-card');
      if (!cards.length) return;

      // Chỉ bắt Space khi tiêu điểm đang ở trên thẻ hoặc chưa nằm trên một <button>/<a> khác
      var activeTag = doc.activeElement && doc.activeElement.tagName ? doc.activeElement.tagName.toLowerCase() : '';
      var isOtherControl =
        (activeTag === 'button' || activeTag === 'a' || activeTag === 'summary') &&
        !doc.activeElement.classList.contains('flip-card');

      if (e.key === ' ' || e.code === 'Space') {
        if (isOtherControl) return;
        e.preventDefault();
        pulseKeycap('Space', sectionEl);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        pulseKeycap('ArrowLeft', sectionEl);
        navigateFlashcardByDelta(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        pulseKeycap('ArrowRight', sectionEl);
        navigateFlashcardByDelta(1);
      }
    });

    doc.addEventListener('keyup', function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (isEditableTarget(e.target)) return;

      if (e.key !== ' ' && e.code !== 'Space') return;

      var modalEl = doc.getElementById('modal');
      if (modalEl && !modalEl.classList.contains('active')) return;

      var activeTag = doc.activeElement && doc.activeElement.tagName ? doc.activeElement.tagName.toLowerCase() : '';
      var isOtherControl =
        (activeTag === 'button' || activeTag === 'a' || activeTag === 'summary') &&
        !doc.activeElement.classList.contains('flip-card');
      if (isOtherControl) return;

      var grid = doc.getElementById('flashcards-grid');
      if (!grid) return;
      var cards = grid.querySelectorAll('.flip-card');
      if (!cards.length) return;

      e.preventDefault();
      var targetCard =
        (doc.activeElement && doc.activeElement.classList && doc.activeElement.classList.contains('flip-card'))
          ? doc.activeElement
          : cards[Math.min(cards.length - 1, Math.max(0, activeFlashcardIdx))];

      toggleSingleFlashcard(targetCard);
    });
  }

  // ==========================================================================
  // PHẦN B: [T0472-T0483] RẠP CHIẾU TƯ LIỆU LỊCH SỬ (VIDEO-PHAT.HTML)
  // ==========================================================================
  var cinemaState = {
    lightsOff: false,
    activeCategory: 'all',
    searchQuery: '',
    musicDucked: false,
    userMusicOverride: false,
    savedMusicVolume: 0.45,
    fadeRafId: 0,
    fadeTimerId: 0,
    narrationProxy: null,
    narrationRegistered: false
  };

  function announceCinemaStatus(message) {
    var liveEl = doc.getElementById('dcls-cinema-live-status');
    if (!liveEl) return;
    liveEl.textContent = '';
    setTimeout(function () {
      liveEl.textContent = message;
    }, 35);
  }

  // --------------------------------------------------------------------------
  // B1. Hỗ trợ Chủ đề Kép: Sơn Mài Tối (Cinema) & Trúc Thư Sáng
  //     (Tự động nhường quyền cho theme-controller.js nếu đã nhúng, hoặc chạy độc lập)
  // --------------------------------------------------------------------------
  function normalizeTheme(raw) {
    if (!raw || typeof raw !== 'string') return null;
    var val = raw.trim().toLowerCase();
    if (val === 'truc-thu' || val === 'light') return 'truc-thu';
    if (val === 'dark' || val === 'muc-co') return 'dark';
    return null;
  }

  function detectStandaloneInitialTheme() {
    try {
      var params = new URLSearchParams(global.location.search || '');
      var fromUrl = normalizeTheme(params.get('dcls_theme') || params.get('theme'));
      if (fromUrl) return fromUrl;
    } catch (_) {}

    if (global.self !== global.top) {
      try {
        var topAttr = global.top.document.documentElement.getAttribute('data-theme');
        var fromTop = normalizeTheme(topAttr);
        if (fromTop) return fromTop;
      } catch (_) {}
    }

    try {
      var saved = normalizeTheme(
        localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem(LEGACY_QAH_KEY)
      );
      if (saved) return saved;
    } catch (_) {}

    // Mặc định Rạp Chiếu Tư Liệu là Sơn Mài Tối (Cinema)
    return 'dark';
  }

  function updateCinemaThemeButtonUI() {
    var current = typeof global.getDclsTheme === 'function'
      ? global.getDclsTheme()
      : (normalizeTheme(rootEl.getAttribute('data-theme')) || 'dark');
    var isTrucThu = current === 'truc-thu';

    var btns = doc.querySelectorAll('.btn-theme-toggle');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var iconEl = btn.querySelector('.theme-toggle-icon');
      var textEl = btn.querySelector('.theme-toggle-text');
      if (iconEl) {
        iconEl.innerHTML = isTrucThu ? SVG_MOON_MUC_CO : SVG_SUN_DONG_SON;
      }
      if (textEl) {
        textEl.textContent = isTrucThu ? 'Mực Cổ' : 'Trúc Thư';
      }
      var label = isTrucThu
        ? 'Chuyển sang giao diện Sơn Mài Tối (Cinema)'
        : 'Chuyển sang giao diện Trúc Thư Sáng';
      btn.setAttribute('data-theme-state', current);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-label', label);
    }
  }

  function initCinemaDualTheme() {
    rootEl.setAttribute('data-dcls-page', 'video-phat');

    var hasGlobalThemeController =
      typeof global.getDclsTheme === 'function' &&
      typeof global.setDclsTheme === 'function' &&
      typeof global.toggleDclsTheme === 'function';

    if (!hasGlobalThemeController) {
      var applyFallbackTheme = function (themeName, persist) {
        var actual = normalizeTheme(themeName) || 'dark';
        var isTrucThu = actual === 'truc-thu';
        var scheme = isTrucThu ? 'light' : 'dark';

        rootEl.setAttribute('data-theme', actual);
        rootEl.style.colorScheme = scheme;

        if (doc.body) {
          doc.body.classList.toggle('theme-truc-thu', isTrucThu);
          doc.body.classList.toggle('theme-muc-co', !isTrucThu);
        }

        try {
          var metaScheme = doc.querySelector('meta[name="color-scheme"]');
          if (!metaScheme && doc.head) {
            metaScheme = doc.createElement('meta');
            metaScheme.setAttribute('name', 'color-scheme');
            doc.head.insertBefore(metaScheme, doc.head.firstChild);
          }
          if (metaScheme) metaScheme.setAttribute('content', scheme);
        } catch (_) {}

        if (persist) {
          try {
            localStorage.setItem(THEME_STORAGE_KEY, actual);
          } catch (_) {}
          if (global.self !== global.top) {
            try {
              if (global.location.origin && global.location.origin !== 'null') {
                global.top.postMessage({ type: IFRAME_THEME_MSG, theme: actual }, global.location.origin);
              }
            } catch (_) {}
          }
        }

        updateCinemaThemeButtonUI();
        try {
          global.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: actual } }));
        } catch (_) {}
      };

      global.getDclsTheme = function () {
        return normalizeTheme(rootEl.getAttribute('data-theme')) || 'dark';
      };
      global.setDclsTheme = function (themeName) {
        applyFallbackTheme(themeName, true);
      };
      global.toggleDclsTheme = function () {
        var next = global.getDclsTheme() === 'truc-thu' ? 'dark' : 'truc-thu';
        applyFallbackTheme(next, true);
      };

      applyFallbackTheme(detectStandaloneInitialTheme(), false);

      global.addEventListener('storage', function (ev) {
        if (ev && (ev.key === THEME_STORAGE_KEY || ev.key === LEGACY_QAH_KEY)) {
          applyFallbackTheme(ev.newValue || 'dark', false);
        }
      });

      global.addEventListener('message', function (ev) {
        if (!ev || !ev.data || ev.data.type !== IFRAME_THEME_MSG) return;
        if (global.location.origin && global.location.origin !== 'null' && ev.origin !== global.location.origin) {
          return;
        }
        applyFallbackTheme(ev.data.theme, false);
      });
    }

    // Chèn nút đổi chế độ Sáng/Tối lên .header-actions nếu trang chưa có
    var headerActions = doc.querySelector('.header-actions');
    if (headerActions && !doc.querySelector('.btn-theme-toggle, #theme-toggle')) {
      var themeBtn = doc.createElement('button');
      themeBtn.type = 'button';
      themeBtn.id = 'btn-theme-toggle-cinema';
      themeBtn.className = 'header-btn btn-theme-toggle';
      themeBtn.innerHTML =
        '<span class="theme-toggle-icon" aria-hidden="true"></span>' +
        '<span class="theme-toggle-text">Trúc Thư</span>';
      themeBtn.addEventListener('click', function () {
        if (typeof global.toggleDclsTheme === 'function') {
          global.toggleDclsTheme();
        }
      });

      var backHeaderBtn = doc.getElementById('btn-back-header');
      if (backHeaderBtn && backHeaderBtn.parentNode === headerActions) {
        headerActions.insertBefore(themeBtn, backHeaderBtn);
      } else {
        headerActions.appendChild(themeBtn);
      }
    }

    global.addEventListener('dcls-theme-change', updateCinemaThemeButtonUI);
    updateCinemaThemeButtonUI();
  }

  // --------------------------------------------------------------------------
  // B2. Nút « Chế Độ Rạp Tối (Tắt Đèn Tập Trung) » (Lights-Out Focus Mode)
  // --------------------------------------------------------------------------
  function setCinemaLightsOff(turnOff, options) {
    var opts = options || {};
    var cardEl = doc.getElementById('video-player-card');
    var canDim = !!(cardEl && !cardEl.hidden);
    var actualOff = canDim ? !!turnOff : false;

    cinemaState.lightsOff = actualOff;
    rootEl.setAttribute('data-cinema-lights', actualOff ? 'off' : 'on');
    if (doc.body) {
      doc.body.classList.toggle('dcls-cinema-lights-off', actualOff);
    }

    var lightsBtn = doc.getElementById('btn-cinema-lights');
    if (lightsBtn) {
      lightsBtn.setAttribute('aria-pressed', actualOff ? 'true' : 'false');
      lightsBtn.hidden = !canDim;
    }

    if (opts.persist !== false) {
      try {
        if (actualOff) {
          sessionStorage.setItem(CINEMA_LIGHTS_SESSION_KEY, '1');
        } else {
          sessionStorage.removeItem(CINEMA_LIGHTS_SESSION_KEY);
        }
      } catch (_) {}
    }

    if (actualOff && opts.scrollStage && cardEl) {
      var rect = cardEl.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > global.innerHeight) {
        cardEl.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'center'
        });
      }
    }

    if (opts.announce) {
      announceCinemaStatus(
        actualOff
          ? 'Đã bật Chế Độ Rạp Tối, làm dịu khung xung quanh màn hình chiếu.'
          : 'Đã bật sáng lại không gian xung quanh màn hình chiếu.'
      );
    }
  }

  function toggleCinemaLights() {
    setCinemaLightsOff(!cinemaState.lightsOff, {
      persist: true,
      scrollStage: true,
      announce: true
    });
  }

  function initCinemaLightsUI() {
    if (!doc.getElementById('dcls-cinema-live-status') && doc.body) {
      var liveEl = doc.createElement('div');
      liveEl.id = 'dcls-cinema-live-status';
      liveEl.className = 'dcls-sr-only';
      liveEl.setAttribute('role', 'status');
      liveEl.setAttribute('aria-live', 'polite');
      liveEl.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(liveEl);
    }

    var curtainEl = doc.getElementById('dcls-cinema-curtain');
    if (!curtainEl && doc.body) {
      curtainEl = doc.createElement('div');
      curtainEl.id = 'dcls-cinema-curtain';
      curtainEl.className = 'dcls-cinema-curtain';
      curtainEl.setAttribute('aria-hidden', 'true');
      curtainEl.addEventListener('click', function () {
        if (cinemaState.lightsOff) {
          setCinemaLightsOff(false, { persist: true, announce: true });
        }
      });
      doc.body.appendChild(curtainEl);
    }

    var topNavBar = doc.querySelector('.top-nav-bar');
    if (topNavBar && !doc.getElementById('btn-cinema-lights')) {
      var toolbar = doc.createElement('div');
      toolbar.className = 'dcls-cinema-toolbar';

      var musicPill = doc.createElement('span');
      musicPill.id = 'dcls-cinema-music-pill';
      musicPill.className = 'dcls-cinema-music-pill';
      musicPill.hidden = true;
      musicPill.innerHTML =
        '<span class="dcls-cinema-music-pill__dot" aria-hidden="true"></span>' +
        '<span id="dcls-cinema-music-pill-text">Nhạc nền đã tự dịu khi chiếu phim</span>';

      var lightsBtn = doc.createElement('button');
      lightsBtn.type = 'button';
      lightsBtn.id = 'btn-cinema-lights';
      lightsBtn.className = 'dcls-cinema-lights-btn';
      lightsBtn.setAttribute('aria-pressed', 'false');
      lightsBtn.setAttribute('title', 'Phím tắt T hoặc Esc để Bật/Tắt đèn tập trung quanh khung chiếu');
      lightsBtn.innerHTML =
        '<span class="dcls-cinema-lights-btn__lamp" aria-hidden="true"></span>' +
        '<span class="dcls-cinema-lights-btn__icon" aria-hidden="true">' + SVG_CINEMA_LAMP + '</span>' +
        '<span>Chế Độ Rạp Tối (Tắt Đèn Tập Trung)</span>' +
        '<kbd class="dcls-kbd" data-kbd-key="KeyT" aria-hidden="true">T</kbd>';

      lightsBtn.addEventListener('click', function () {
        toggleCinemaLights();
      });

      toolbar.appendChild(musicPill);
      toolbar.appendChild(lightsBtn);
      topNavBar.appendChild(toolbar);
    }

    // Khôi phục trạng thái rạp tối trong phiên xem nếu người dùng đang chuyển giữa các tư liệu
    var savedLightsOff = false;
    try {
      savedLightsOff = sessionStorage.getItem(CINEMA_LIGHTS_SESSION_KEY) === '1';
    } catch (_) {}
    setCinemaLightsOff(savedLightsOff, { persist: false, announce: false });

    // Phím tắt T (Bật/Tắt Rạp Tối) & Escape (Thoát Rạp Tối)
    doc.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (isEditableTarget(e.target)) return;

      if (e.key === 'Escape' && cinemaState.lightsOff) {
        e.preventDefault();
        setCinemaLightsOff(false, { persist: true, announce: true });
        var btn = doc.getElementById('btn-cinema-lights');
        if (btn) {
          try { btn.focus({ preventScroll: true }); } catch (_) { btn.focus(); }
        }
        return;
      }

      if (e.key === 't' || e.key === 'T') {
        var cardEl = doc.getElementById('video-player-card');
        if (!cardEl || cardEl.hidden) return;
        e.preventDefault();
        pulseKeycap('KeyT', doc);
        toggleCinemaLights();
      }
    });
  }

  // --------------------------------------------------------------------------
  // B3. Điều hướng Sân khấu & Nâng cấp Danh mục #related-section sắc sảo
  // --------------------------------------------------------------------------
  function extractVideoIdFromCard(cardEl) {
    if (!cardEl) return '';
    if (cardEl.getAttribute('data-video-id')) {
      return cardEl.getAttribute('data-video-id');
    }
    var href = cardEl.getAttribute('href') || '';
    if (href) {
      try {
        var u = new URL(href, global.location.href);
        var idFromHref = u.searchParams.get('id');
        if (idFromHref) return idFromHref;
      } catch (_) {}
    }
    var img = cardEl.querySelector('img');
    if (img && img.src) {
      var m = img.src.match(/\/vi\/([^/?#]+)\//);
      if (m && m[1]) return m[1];
    }
    return '';
  }

  function applyCatalogFilter() {
    var gridEl = doc.getElementById('related-grid');
    if (!gridEl) return;

    var cards = gridEl.querySelectorAll('.related-card');
    var query = (cinemaState.searchQuery || '').trim().toLowerCase();
    var category = cinemaState.activeCategory || 'all';
    var visibleCount = 0;

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var cardEra = card.getAttribute('data-era') || 'all';
      var searchBlob = card.getAttribute('data-search-blob') || (card.textContent || '').toLowerCase();

      var matchCat = category === 'all' || cardEra === category;
      var matchQuery = !query || searchBlob.indexOf(query) !== -1;
      var isVisible = matchCat && matchQuery;

      card.hidden = !isVisible;
      if (isVisible) visibleCount++;
    }

    var countEl = doc.getElementById('dcls-catalog-count');
    if (countEl) {
      countEl.textContent = visibleCount + ' / ' + cards.length + ' tư liệu';
    }

    var emptyEl = doc.getElementById('dcls-catalog-empty');
    if (!visibleCount) {
      if (!emptyEl) {
        emptyEl = doc.createElement('div');
        emptyEl.id = 'dcls-catalog-empty';
        emptyEl.className = 'dcls-catalog-empty';
        emptyEl.textContent = 'Không tìm thấy tư liệu phù hợp với bộ lọc hiện tại. Hãy thử từ khóa khác hoặc chọn « Tất cả ».';
        gridEl.appendChild(emptyEl);
      }
      emptyEl.hidden = false;
    } else if (emptyEl) {
      emptyEl.hidden = true;
    }
  }

  function initCatalogAndStageNavigation() {
    var relatedSection = doc.getElementById('related-section');
    var relatedGrid = doc.getElementById('related-grid');
    if (!relatedSection || !relatedGrid) return;

    var cards = relatedGrid.querySelectorAll('.related-card');
    if (!cards.length) return;

    var globalCatalog = null;
    try {
      // Đọc hằng số DANH_MUC_VIDEO từ lexical scope của video-phat.html nếu sẵn có
      /* global DANH_MUC_VIDEO */
      if (typeof DANH_MUC_VIDEO !== 'undefined' && DANH_MUC_VIDEO) {
        globalCatalog = DANH_MUC_VIDEO;
      }
    } catch (_) {}

    var orderedIds = [];
    var currentIndex = -1;

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var vid = extractVideoIdFromCard(card);
      orderedIds.push(vid);

      var metaInfo = VIDEO_ERA_MAP[vid] || { era: 'all', note: '' };
      var catalogItem = (globalCatalog && vid && globalCatalog[vid]) ? globalCatalog[vid] : null;
      var noteText = (catalogItem && catalogItem.note) ? catalogItem.note : metaInfo.note;
      var titleText = (catalogItem && catalogItem.title)
        ? catalogItem.title
        : ((card.querySelector('.related-card__title') || {}).textContent || '');
      var channelText = (catalogItem && catalogItem.channel)
        ? catalogItem.channel
        : ((card.querySelector('.related-card__meta') || {}).textContent || '');

      card.setAttribute('data-video-id', vid);
      card.setAttribute('data-era', metaInfo.era);
      card.setAttribute(
        'data-search-blob',
        (titleText + ' ' + channelText + ' ' + noteText).toLowerCase()
      );

      // Nhãn số thứ tự tư liệu (#01..#24) chuẩn chữ số đẳng cách
      if (!card.querySelector('.dcls-card-index')) {
        var idxBadge = doc.createElement('span');
        idxBadge.className = 'dcls-card-index';
        idxBadge.setAttribute('aria-hidden', 'true');
        idxBadge.textContent = '#' + (i + 1 < 10 ? '0' + (i + 1) : String(i + 1));
        card.insertBefore(idxBadge, card.firstChild);
      }

      // Dòng chú giải tư liệu ngắn gọn bên dưới tiêu đề thẻ
      var bodyEl = card.querySelector('.related-card__body');
      var metaEl = card.querySelector('.related-card__meta');
      if (bodyEl && noteText && !bodyEl.querySelector('.dcls-card-note')) {
        var noteSpan = doc.createElement('span');
        noteSpan.className = 'dcls-card-note';
        noteSpan.textContent = noteText;
        if (metaEl && metaEl.parentNode === bodyEl) {
          bodyEl.insertBefore(noteSpan, metaEl);
        } else {
          bodyEl.appendChild(noteSpan);
        }
      }

      // Chỉ báo ĐANG CHIẾU nổi bật với dải băng góc & sóng âm 3 cột
      if (card.classList.contains('current')) {
        currentIndex = i;
        if (!card.querySelector('.dcls-now-playing-ribbon')) {
          var ribbon = doc.createElement('span');
          ribbon.className = 'dcls-now-playing-ribbon';
          ribbon.setAttribute('aria-hidden', 'true');
          ribbon.textContent = 'Đang chiếu';
          card.insertBefore(ribbon, card.firstChild);
        }

        var currentBadge = card.querySelector('.current-badge');
        if (currentBadge && !currentBadge.querySelector('.dcls-eq-bars')) {
          currentBadge.innerHTML =
            '<span class="dcls-eq-bars" aria-hidden="true"><span></span><span></span><span></span></span>' +
            '<span>Đang chiếu tư liệu này</span>';
        }
      }
    }

    // Thanh lọc giai đoạn lịch sử & tìm kiếm nhanh ngay trên #related-grid
    if (!doc.getElementById('dcls-catalog-toolbar')) {
      var toolbar = doc.createElement('div');
      toolbar.id = 'dcls-catalog-toolbar';
      toolbar.className = 'dcls-catalog-toolbar';
      toolbar.innerHTML =
        '<div class="dcls-catalog-chips" role="group" aria-label="Lọc tư liệu theo thời kỳ lịch sử">' +
          '<button type="button" class="dcls-catalog-chip" data-era-filter="all" aria-pressed="true">Tất cả</button>' +
          '<button type="button" class="dcls-catalog-chip" data-era-filter="co-trung-dai" aria-pressed="false">Cổ – Trung đại</button>' +
          '<button type="button" class="dcls-catalog-chip" data-era-filter="dien-bien" aria-pressed="false">Điện Biên 1954</button>' +
          '<button type="button" class="dcls-catalog-chip" data-era-filter="thong-nhat" aria-pressed="false">Đại thắng 1975 &amp; Nhân vật</button>' +
        '</div>' +
        '<div class="dcls-catalog-search-group">' +
          '<label for="dcls-catalog-search-input" class="dcls-sr-only">Tìm nhanh video tư liệu lịch sử</label>' +
          '<input type="search" id="dcls-catalog-search-input" class="dcls-catalog-search" placeholder="Tìm tên phim, nhân vật, kênh..." autocomplete="off">' +
          '<span id="dcls-catalog-count" class="dcls-catalog-count">' + cards.length + ' / ' + cards.length + ' tư liệu</span>' +
        '</div>';

      relatedSection.insertBefore(toolbar, relatedGrid);

      var filterBtns = toolbar.querySelectorAll('.dcls-catalog-chip');
      for (var b = 0; b < filterBtns.length; b++) {
        filterBtns[b].addEventListener('click', function () {
          var selectedEra = this.getAttribute('data-era-filter') || 'all';
          cinemaState.activeCategory = selectedEra;
          for (var k = 0; k < filterBtns.length; k++) {
            filterBtns[k].setAttribute(
              'aria-pressed',
              filterBtns[k] === this ? 'true' : 'false'
            );
          }
          applyCatalogFilter();
        });
      }

      var searchInput = doc.getElementById('dcls-catalog-search-input');
      if (searchInput) {
        searchInput.addEventListener('input', function () {
          cinemaState.searchQuery = this.value || '';
          applyCatalogFilter();
        });
      }
    }

    // Bổ sung cụm chuyển nhanh Tư liệu Trước / Tiếp ở chân khung phát (.video-player-footer)
    var footerEl = doc.querySelector('.video-player-footer');
    var playerCard = doc.getElementById('video-player-card');
    if (footerEl && playerCard && !playerCard.hidden && currentIndex >= 0 && !doc.getElementById('dcls-cinema-stage-nav')) {
      var prevIdx = (currentIndex - 1 + orderedIds.length) % orderedIds.length;
      var nextIdx = (currentIndex + 1) % orderedIds.length;
      var prevId = orderedIds[prevIdx];
      var nextId = orderedIds[nextIdx];
      var posText =
        (currentIndex + 1 < 10 ? '0' + (currentIndex + 1) : String(currentIndex + 1)) +
        ' / ' +
        (orderedIds.length < 10 ? '0' + orderedIds.length : String(orderedIds.length));

      var navWrap = doc.createElement('div');
      navWrap.id = 'dcls-cinema-stage-nav';
      navWrap.className = 'dcls-cinema-stage-nav';
      navWrap.innerHTML =
        '<a href="video-phat.html?id=' + encodeURIComponent(prevId) + '" class="dcls-cinema-step-btn" id="btn-cinema-prev-video" title="Chuyển sang tư liệu trước">' +
          '◀ Tư liệu trước' +
        '</a>' +
        '<span class="dcls-cinema-pos-badge" title="Vị trí tư liệu đang phát">' +
          'Cuộn ' + posText +
        '</span>' +
        '<a href="video-phat.html?id=' + encodeURIComponent(nextId) + '" class="dcls-cinema-step-btn" id="btn-cinema-next-video" title="Chuyển sang tư liệu tiếp theo">' +
          'Tư liệu tiếp ▶' +
        '</a>';

      var backBottomBtn = doc.getElementById('btn-back-bottom');
      if (backBottomBtn && backBottomBtn.parentNode === footerEl) {
        footerEl.insertBefore(navWrap, backBottomBtn);
      } else {
        footerEl.appendChild(navWrap);
      }
    }
  }

  // --------------------------------------------------------------------------
  // B4. Tự Động Phối Hợp Êm Ái Với Nhạc Nền SiteMusic (Smooth Ducking & Restore)
  // --------------------------------------------------------------------------
  function ensureGlobalMusicFallbacks() {
    // Đảm bảo onclick/ondblclick nội tuyến trên #btn-toggle-music không bao giờ lỗi ReferenceError
    if (typeof global.xuLyClickNutNhac !== 'function') {
      global.xuLyClickNutNhac = function (event) {
        if (event) event.preventDefault();
        var sm = resolveSiteMusic();
        if (sm && typeof sm.toggle === 'function') {
          sm.toggle();
        }
      };
    }

    if (typeof global.chuyenBaiNhacNgauNhien !== 'function') {
      global.chuyenBaiNhacNgauNhien = function (event) {
        if (event) event.preventDefault();
        var sm = resolveSiteMusic();
        if (sm && typeof sm.next === 'function') {
          sm.next();
        }
      };
    }
  }

  function updateMusicPillUI(visible, text, isDucked) {
    var pill = doc.getElementById('dcls-cinema-music-pill');
    var pillText = doc.getElementById('dcls-cinema-music-pill-text');
    if (!pill) return;
    pill.hidden = !visible;
    pill.setAttribute('data-music-ducked', isDucked ? 'true' : 'false');
    if (pillText && text) {
      pillText.textContent = text;
    }
  }

  function cancelVolumeFade() {
    if (cinemaState.fadeRafId) {
      cancelAnimationFrame(cinemaState.fadeRafId);
      cinemaState.fadeRafId = 0;
    }
    if (cinemaState.fadeTimerId) {
      clearTimeout(cinemaState.fadeTimerId);
      cinemaState.fadeTimerId = 0;
    }
  }

  function rampAudioVolume(audioEl, fromVol, toVol, durationMs, onDone) {
    cancelVolumeFade();
    if (!audioEl || prefersReducedMotion() || doc.hidden || durationMs <= 0) {
      if (audioEl) {
        try { audioEl.volume = Math.max(0, Math.min(1, toVol)); } catch (_) {}
      }
      if (onDone) onDone();
      return;
    }

    var completed = false;
    var startTime = performance.now();

    function finalize() {
      if (completed) return;
      completed = true;
      cancelVolumeFade();
      try {
        audioEl.volume = Math.max(0, Math.min(1, toVol));
      } catch (_) {}
      if (onDone) onDone();
    }

    function step(now) {
      if (completed) return;
      var progress = Math.min(1, Math.max(0, (now - startTime) / durationMs));
      // Đường cong giảm tốc mượt mà (ease-out quad)
      var eased = 1 - (1 - progress) * (1 - progress);
      var currentVol = fromVol + (toVol - fromVol) * eased;
      try {
        audioEl.volume = Math.max(0, Math.min(1, currentVol));
      } catch (_) {}

      if (progress < 1) {
        cinemaState.fadeRafId = requestAnimationFrame(step);
      } else {
        finalize();
      }
    }

    cinemaState.fadeRafId = requestAnimationFrame(step);
    // Chốt bảo hiểm khi trình duyệt tiết kiệm pin / ẩn cửa sổ làm ngưng rAF
    cinemaState.fadeTimerId = setTimeout(finalize, durationMs + 45);
  }

  function ensureNarrationProxy(sm) {
    if (!sm || typeof sm.watchNarration !== 'function') return null;
    if (!cinemaState.narrationProxy) {
      try {
        cinemaState.narrationProxy = new EventTarget();
      } catch (_) {
        cinemaState.narrationProxy = doc.createElement('audio');
      }
    }
    if (!cinemaState.narrationRegistered && cinemaState.narrationProxy) {
      try {
        sm.watchNarration(cinemaState.narrationProxy);
        cinemaState.narrationRegistered = true;
      } catch (_) {}
    }
    return cinemaState.narrationProxy;
  }

  // Làm dịu & tạm nhường nhạc nền SiteMusic khi thước phim tư liệu đang chiếu
  function duckSiteMusicForVideo() {
    if (cinemaState.userMusicOverride || cinemaState.musicDucked) return;

    var sm = resolveSiteMusic();
    if (!sm || !sm.enabled) {
      updateMusicPillUI(false, '', false);
      return;
    }

    var audioEl = sm.audio;
    var proxy = ensureNarrationProxy(sm);
    cinemaState.musicDucked = true;

    if (audioEl && Number.isFinite(audioEl.volume) && audioEl.volume > 0.08) {
      cinemaState.savedMusicVolume = audioEl.volume;
    }

    updateMusicPillUI(true, '🎵 Nhạc nền tự dịu nhường lời bình phim', true);

    if (audioEl && !audioEl.paused) {
      rampAudioVolume(audioEl, audioEl.volume, 0.02, 340, function () {
        if (!cinemaState.musicDucked) return;
        if (proxy) {
          try { proxy.dispatchEvent(new Event('play')); } catch (_) {}
        } else {
          try { audioEl.pause(); } catch (_) {}
        }
        try { audioEl.volume = cinemaState.savedMusicVolume; } catch (_) {}
      });
    } else if (proxy) {
      try { proxy.dispatchEvent(new Event('play')); } catch (_) {}
    }
  }

  // Khôi phục nhạc nền êm ái khi tạm dừng video, kết thúc video hoặc rời trang rạp chiếu
  function restoreSiteMusicSmoothly(immediate) {
    cancelVolumeFade();
    if (!cinemaState.musicDucked) return;
    cinemaState.musicDucked = false;

    var sm = resolveSiteMusic();
    var audioEl = sm ? sm.audio : null;
    var targetVol = cinemaState.savedMusicVolume || 0.45;

    if (immediate) {
      if (cinemaState.narrationProxy) {
        try { cinemaState.narrationProxy.dispatchEvent(new Event('ended')); } catch (_) {}
      }
      if (audioEl) {
        try { audioEl.volume = targetVol; } catch (_) {}
      }
      if (sm && typeof sm.refresh === 'function') {
        try { sm.refresh(); } catch (_) {}
      }
      return;
    }

    if (audioEl && sm && sm.enabled) {
      try { audioEl.volume = 0.04; } catch (_) {}
    }

    if (cinemaState.narrationProxy) {
      try { cinemaState.narrationProxy.dispatchEvent(new Event('pause')); } catch (_) {}
      // Đăng ký lại proxy cho lượt phát tiếp theo vì watchNarration xóa media sau pause
      cinemaState.narrationRegistered = false;
    }

    if (audioEl && sm && sm.enabled) {
      rampAudioVolume(audioEl, 0.04, targetVol, 480);
      updateMusicPillUI(true, '🎵 Đã khôi phục êm ái Nhạc Nền', false);
    } else {
      updateMusicPillUI(false, '', false);
    }
  }

  function initSiteMusicCoordination() {
    ensureGlobalMusicFallbacks();

    var cardEl = doc.getElementById('video-player-card');
    var ytIframe = doc.getElementById('youtube-iframe');
    var hasActiveVideo = !!(cardEl && !cardEl.hidden && ytIframe);

    // Nếu người dùng chủ động bấm nút #btn-toggle-music trên Header khi nhạc đang dịu -> nhường toàn quyền thủ công
    doc.addEventListener(
      'click',
      function (e) {
        var musicBtn = e.target && e.target.closest && e.target.closest('#btn-toggle-music, #btn-music, #site-music-toggle');
        if (!musicBtn) return;
        if (cinemaState.musicDucked) {
          cinemaState.userMusicOverride = true;
          restoreSiteMusicSmoothly(true);
          updateMusicPillUI(false, '', false);
          // Khi người dùng bấm nút trong lúc đang bị duck (audio đang pause dù enabled=true),
          // SiteMusic.toggle() sẽ thấy audio.paused && allowed() => phát nhạc ngay lập tức!
        }
      },
      true
    );

    if (hasActiveVideo) {
      // Thước phim tư liệu được nhúng với autoplay=1 -> làm dịu nhạc nền ngay khi vào phòng chiếu
      setTimeout(function () {
        duckSiteMusicForVideo();
      }, 120);

      // Đăng ký kênh lắng nghe trạng thái từ trình nhúng bảo mật YouTube-NoCookie (nếu hỗ trợ postMessage)
      var registerYoutubeListening = function () {
        if (!ytIframe || !ytIframe.contentWindow) return;
        try {
          var listenPayload = JSON.stringify({
            event: 'listening',
            id: 'youtube-iframe',
            channel: 'widget'
          });
          ytIframe.contentWindow.postMessage(listenPayload, 'https://www.youtube-nocookie.com');
        } catch (_) {}
      };

      ytIframe.addEventListener('load', registerYoutubeListening);
      registerYoutubeListening();

      // Xác thực chặt chẽ origin từ YouTube / YouTube-NoCookie trước khi đọc trạng thái phát
      global.addEventListener('message', function (ev) {
        if (!ev || typeof ev.origin !== 'string') return;
        if (
          ev.origin !== 'https://www.youtube-nocookie.com' &&
          ev.origin !== 'https://www.youtube.com'
        ) {
          return;
        }

        var data = ev.data;
        if (typeof data === 'string') {
          try { data = JSON.parse(data); } catch (_) { return; }
        }
        if (!data || typeof data !== 'object') return;

        var playerState = null;
        if (data.event === 'onStateChange' && typeof data.info === 'number') {
          playerState = data.info;
        } else if (data.event === 'infoDelivery' && data.info && typeof data.info.playerState === 'number') {
          playerState = data.info.playerState;
        }

        // YouTube Player States: 1 = PLAYING, 2 = PAUSED, 0 = ENDED
        if (playerState === 1) {
          cinemaState.userMusicOverride = false;
          duckSiteMusicForVideo();
        } else if (playerState === 2 || playerState === 0) {
          restoreSiteMusicSmoothly(false);
        }
      });
    }

    // Giải phóng tức khắc khóa nhường âm thanh khi người dùng rời phòng chiếu về Sảnh Chính / Thư Viện
    var releaseOnLeave = function () {
      restoreSiteMusicSmoothly(true);
    };

    global.addEventListener('pagehide', releaseOnLeave);
    global.addEventListener('beforeunload', releaseOnLeave);

    doc.addEventListener(
      'click',
      function (e) {
        var navLink = e.target && e.target.closest && e.target.closest('#btn-back-header, #btn-back-top, #btn-back-bottom, .brand-link, .breadcrumb-inner a');
        if (navLink) {
          releaseOnLeave();
        }
      },
      true
    );
  }

  // ==========================================================================
  // KHỞI ĐỘNG HỆ THỐNG (TỰ ĐỘNG NHẬN DIỆN TRANG HIỆN TẠI)
  // ==========================================================================
  function boot() {
    ensureCinemaStylesheet();
    bindVisibilityPauseFlag();

    if (doc.getElementById('flashcard-section')) {
      initFlashcardSection();
    }

    if (doc.getElementById('video-player-card') || doc.getElementById('player-viewport')) {
      initCinemaDualTheme();
      initCinemaLightsUI();
      initCatalogAndStageNavigation();
      initSiteMusicCoordination();
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Xuất API toàn cục phục vụ kiểm định & tích hợp LEAD-03
  global.DclsVideoCinema = {
    version: '1.0.0',
    agentId: 'A23',
    taskRange: 'T0463-T0483',
    toggleLights: toggleCinemaLights,
    setLightsOff: function (off) {
      setCinemaLightsOff(!!off, { persist: true, scrollStage: false, announce: true });
    },
    isLightsOff: function () {
      return !!cinemaState.lightsOff;
    },
    filterCatalog: function (category, query) {
      if (typeof category === 'string') cinemaState.activeCategory = category;
      if (typeof query === 'string') cinemaState.searchQuery = query;
      applyCatalogFilter();
    },
    duckMusic: duckSiteMusicForVideo,
    restoreMusic: function () {
      restoreSiteMusicSmoothly(false);
    },
    refreshFlashcards: function () {
      var grid = doc.getElementById('flashcards-grid');
      if (grid) enhanceFlashcardItems(grid);
    }
  };
})(typeof window !== 'undefined' ? window : this);
