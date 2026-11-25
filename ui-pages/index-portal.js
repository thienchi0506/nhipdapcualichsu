/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — INTERNATIONAL DIGITAL MUSEUM PORTAL CONTROLLER
 * File:        ui-pages/index-portal.js
 * Agent ID:    A11 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 2 — Quản lý bởi Tổng Công Trình Sư LEAD-02
 * Task Range:  T0211-T0231
 * Target Page: index.html (Cổng Chào Toàn Màn Hình — Splash Portal)
 * --------------------------------------------------------------------------
 * Chức năng cốt lõi:
 *   1. [T0214-T0217] Nâng cấp .emblem thành Mặt Trời Trống Đồng Ngọc Lũ 14 tia
 *                    SVG chuẩn hình học Đông Sơn với hào quang kép xoay ngược
 *                    chiều trên luồng GPU Compositor; nâng cấp icon #btn-start.
 *   2. [T0221-T0224] Dựng thanh tiện ích góc phải trên tối giản (.dcls-portal-utility):
 *                    - Tìm kiếm nhanh (Ctrl+K / ⌘K): Tích hợp liền mạch với
 *                      Global Command Palette (ui-system/app-shell.js) kèm
 *                      hộp thoại <dialog closedby="any"> dự phòng độc lập.
 *                    - Nhạc nền cổ phong: Đồng bộ 2 chiều với window.SiteMusic
 *                      & #audio-badge (nhấp đơn bật/tắt, nhấp đúp đổi bài).
 *                    - Đổi giao diện Sáng / Tối: Đồng bộ tức thời với
 *                      theme-controller.js (Sơn Mài Hoàng Kim ⇄ Trúc Thư Sáng).
 *   3. [T0225-T0227] Dựng dải Quick-Jump Pills dưới chân khối chính:
 *                    Thao Trường Khảo Thí · Tàng Thư Các · Sa Bàn Chiến Thuật · Quần Anh Hội
 *                    kèm prefetch thông minh tiết kiệm băng thông.
 *   4. [T0228-T0231] Điều phối hiệu ứng mở cổng thành mượt khi vào Sảnh Chính
 *                    (tương thích Seamless Frame của site-music.js & bfcache),
 *                    và dừng triệt để video/canvas động khi bật
 *                    @media (prefers-reduced-motion: reduce).
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_INDEX_PORTAL_READY__) return;
  window.__DCLS_INDEX_PORTAL_READY__ = true;

  var DEFAULT_PORTAL_TARGET = 'trang-chinh.html';
  var THEME_STORAGE_KEY = 'dcls_theme';
  var MUSIC_STORAGE_KEY = 'dcls.music.v2';

  var isMacPlatform = false;
  try {
    var plat =
      (navigator.userAgentData && navigator.userAgentData.platform) ||
      navigator.platform ||
      navigator.userAgent ||
      '';
    isMacPlatform = /Mac|iPhone|iPad|iPod/i.test(plat);
  } catch (_) {}

  var SHORTCUT_TEXT = isMacPlatform ? '⌘K' : 'Ctrl K';
  var prefetchedUrls = new Set();
  var isTransitioningOut = false;
  var fallbackDialogEl = null;
  var fallbackInputEl = null;
  var fallbackListEl = null;
  var fallbackCountEl = null;
  var fallbackActiveIdx = 0;
  var fallbackFilteredItems = [];

  /* ------------------------------------------------------------------------
     1. BỘ ICON VECTOR ĐÔNG SƠN NỘI TUYẾN SẮC NÉT (1.5px STROKE)
     ------------------------------------------------------------------------ */
  var PORTAL_SVGS = {
    search:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<circle cx="10.75" cy="10.75" r="6.75"/>' +
      '<path d="M15.65 15.65L20.5 20.5"/>' +
      '</svg>',

    musicOn:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M9 17.5V6.2l10-2v11.3"/>' +
      '<circle cx="6.5" cy="17.5" r="2.5"/>' +
      '<circle cx="16.5" cy="15.5" r="2.5"/>' +
      '</svg>',

    musicOff:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M9 9v8.5M19 13V4.2L11.5 5.7"/>' +
      '<circle cx="6.5" cy="17.5" r="2.5"/>' +
      '<path d="M3.5 3.5l17 17"/>' +
      '</svg>',

    sunDongSon:
      '<svg class="dcls-theme-svg" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="3.4" fill="currentColor"/>' +
      '<circle cx="12" cy="12" r="6.2" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M12 1.6L13.35 5.2H10.65L12 1.6ZM12 22.4L10.65 18.8H13.35L12 22.4ZM1.6 12L5.2 10.65V13.35L1.6 12ZM22.4 12L18.8 13.35V10.65L22.4 12ZM4.65 4.65L8.15 6.25L6.25 8.15L4.65 4.65ZM19.35 19.35L15.85 17.75L17.75 15.85L19.35 19.35ZM19.35 4.65L17.75 8.15L15.85 6.25L19.35 4.65ZM4.65 19.35L6.25 15.85L8.15 17.75L4.65 19.35Z" fill="currentColor"/>' +
      '</svg>',

    moonMucCo:
      '<svg class="dcls-theme-svg" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M20.35 14.45A8.4 8.4 0 0 1 9.55 3.65a8.45 8.45 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M17.6 3.6L18.25 5.35L20 6L18.25 6.65L17.6 8.4L16.95 6.65L15.2 6L16.95 5.35L17.6 3.6Z" fill="currentColor"/>' +
      '</svg>',

    crossedSwords:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M4.5 19.5L19.5 4.5M15.75 4.5H19.5v3.75M6.25 14.25l3.5 3.5M3.75 20.25l1.5-1.5"/>' +
      '<path d="M19.5 19.5L4.5 4.5M8.25 4.5H4.5v3.75M17.75 14.25l-3.5 3.5M20.25 20.25l-1.5-1.5"/>' +
      '</svg>',

    scrollBook:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M6.5 7.25v9.5M17.5 7.25v9.5M9.5 10.5h5M9.5 13.5h5"/>' +
      '</svg>',

    tacticalCompass:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="9"/>' +
      '<path d="M12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21"/>' +
      '<path d="M15.8 8.2l-2.5 5.1-5.1 2.5 2.5-5.1 5.1-2.5Z"/>' +
      '</svg>',

    imperialSeal:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M9.5 6.5V4.8a2.5 2.5 0 0 1 5 0v1.7M7.5 6.5h9"/>' +
      '<rect x="4.5" y="6.5" width="15" height="13.5" rx="2"/>' +
      '<path d="M8 10h8M12 10v6.5M8.5 13.25h7M8 16.5h8"/>' +
      '</svg>',

    shieldStar:
      '<svg class="dcls-portal-cta__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M12 2.75L19.5 5.75v5.75c0 4.75-3.25 8.35-7.5 9.75-4.25-1.4-7.5-5-7.5-9.75V5.75L12 2.75Z"/>' +
      '<path d="M12 7.6l1.05 2.7 2.9.15-2.25 1.85.75 2.8L12 13.5l-2.45 1.6.75-2.8-2.25-1.85 2.9-.15L12 7.6Z" fill="currentColor" stroke="none"/>' +
      '</svg>',

    arrowRight:
      '<svg class="dcls-portal-cta__icon dcls-portal-cta__icon--arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M5 12h14M13 6l6 6-6 6"/>' +
      '</svg>'
  };

  var QUICK_JUMP_ITEMS = [
    {
      key: 'thao-truong',
      label: 'Thao Trường Khảo Thí',
      href: 'thao-truong.html',
      title: 'Luyện đề trắc nghiệm THPT, Đấu trí lịch sử & Bảng Vàng danh dự',
      svg: PORTAL_SVGS.crossedSwords
    },
    {
      key: 'tang-thu-cac',
      label: 'Tàng Thư Các',
      href: 'tang-thu-cac.html',
      title: 'Kho học liệu Lịch sử 10–11–12, Sơ đồ tư duy Mindmap & Flashcards',
      svg: PORTAL_SVGS.scrollBook
    },
    {
      key: 'sa-ban',
      label: 'Sa Bàn Chiến Thuật',
      href: 'sa-ban.html',
      title: 'Sa bàn điều binh thủy bộ Bạch Đằng, Như Nguyệt & Trận đồ nhập vai',
      svg: PORTAL_SVGS.tacticalCompass
    },
    {
      key: 'quan-anh-hoi',
      label: 'Quần Anh Hội',
      href: 'quan-anh-hoi.html',
      title: 'Diễn đàn học thuật, đàm luận lịch sử & bảng phong thần danh sĩ',
      svg: PORTAL_SVGS.imperialSeal
    }
  ];

  var FALLBACK_SEARCH_CATALOG = [
    {
      title: 'Sảnh Chính Bảo Tàng',
      sub: 'Khám phá Dòng thời gian 4000 năm, Bảo vật 3D & Di tích quốc gia',
      badge: 'Sảnh chính',
      href: 'trang-chinh.html',
      keywords: 'sanh chinh trang chinh bao tang 3d di tich nhan vat'
    },
    {
      title: 'Thao Trường Khảo Thí',
      sub: 'Thi thử THPT 45 phút, Đấu trường trực tuyến, Sổ tay lỗi sai & Bảng Vàng',
      badge: 'Khảo thí',
      href: 'thao-truong.html',
      keywords: 'thao truong khao thi trac nghiem luyen de bang vang'
    },
    {
      title: 'Tàng Thư Các',
      sub: 'Kho học liệu SGK Lịch sử 10–11–12, Mindmap & Thẻ lật Flashcards',
      badge: 'Học liệu',
      href: 'tang-thu-cac.html',
      keywords: 'tang thu cac hoc tap mindmap flashcard lop 10 11 12'
    },
    {
      title: 'Sa Bàn Chiến Thuật 2D',
      sub: 'Điều binh khiển tướng & bố trận cọc gỗ thủy chiến cổ đại',
      badge: 'Chiến thuật',
      href: 'sa-ban.html',
      keywords: 'sa ban chien thuat 2d cam coc thuy chien'
    },
    {
      title: 'Sa Bàn 3D Bạch Đằng',
      sub: 'Mô phỏng đại chiến sông Bạch Đằng không gian WebGL 3D toàn cảnh',
      badge: 'WebGL 3D',
      href: 'sa-ban-3d.html',
      keywords: 'sa ban 3d bach dang ngo quyen tran hung dao webgl'
    },
    {
      title: 'Phòng Tuyến Như Nguyệt',
      sub: 'Chiến dịch phòng tuyến sông Như Nguyệt 1077 của Lý Thường Kiệt',
      badge: 'Chiến dịch',
      href: 'sa-ban-nhu-nguyet.html',
      keywords: 'phong tuyen nhu nguyet song cau ly thuong kiet 1077'
    },
    {
      title: 'Sảnh Game Nhập Vai',
      sub: 'Cốt truyện lịch sử tương tác & quyết sách hậu chiến nhân đạo',
      badge: 'Nhập vai',
      href: 'sanh-game.html',
      keywords: 'sanh game nhap vai cot truyen visual novel'
    },
    {
      title: 'Trận Đồ Nhập Vai',
      sub: 'Chỉ huy hỏa công & đón con nước thủy triều thời gian thực',
      badge: 'Hành động',
      href: 'tran-do-nhap-vai.html',
      keywords: 'tran do nhap vai hanh dong hoa cong'
    },
    {
      title: 'Quần Anh Hội',
      sub: 'Diễn đàn đàm luận chuyên đề & cộng đồng yêu sử Việt',
      badge: 'Diễn đàn',
      href: 'quan-anh-hoi.html',
      keywords: 'quan anh hoi dien dan dam luan cong dong'
    },
    {
      title: 'Rạp Video Tư Liệu',
      sub: 'Phim tài liệu & hoạt họa lịch sử Việt Nam chọn lọc',
      badge: 'Tư liệu',
      href: 'video-phat.html',
      keywords: 'video tu lieu phim hoat hoa lich su'
    },
    {
      title: 'Báo Danh Nhập Ngũ',
      sub: 'Đăng nhập, đăng ký tài khoản & đồng bộ tiến độ cá nhân',
      badge: 'Tài khoản',
      href: 'dang-nhap.html',
      keywords: 'bao danh dang nhap dang ky tai khoan'
    },
    {
      title: 'Hỏi Sử Quan Ảo (AI)',
      sub: 'Trò chuyện cùng trợ lý trí tuệ nhân tạo chuyên sâu sử Việt',
      badge: 'Trợ lý AI',
      action: 'su-quan',
      keywords: 'su quan ao ai tro ly hoi dap lich su'
    }
  ];

  /* ------------------------------------------------------------------------
     2. HÀM TIỆN ÍCH CHUNG
     ------------------------------------------------------------------------ */
  function prefersReducedMotion() {
    try {
      return !!(
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        document.documentElement.classList.contains('hg-reduced-motion')
      );
    } catch (_) {
      return false;
    }
  }

  function normalizeVi(str) {
    if (!str) return '';
    return String(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveTheme() {
    if (typeof window.getDclsTheme === 'function') {
      return window.getDclsTheme();
    }
    var attr = (document.documentElement.getAttribute('data-theme') || '').toLowerCase();
    if (attr === 'truc-thu' || attr === 'light') return 'truc-thu';
    if (document.body && document.body.classList.contains('theme-truc-thu')) return 'truc-thu';
    return 'dark';
  }

  function togglePortalTheme() {
    if (typeof window.toggleDclsTheme === 'function') {
      window.toggleDclsTheme();
      syncThemeButtonState();
      return;
    }
    var next = getActiveTheme() === 'truc-thu' ? 'dark' : 'truc-thu';
    var isLight = next === 'truc-thu';
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';
    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', isLight);
      document.body.classList.toggle('theme-muc-co', !isLight);
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (_) {}
    window.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: next } }));
    syncThemeButtonState();
  }

  function prefetchPageOnce(href) {
    if (!href || prefetchedUrls.has(href)) return;
    if (!/^https?:$/i.test(window.location.protocol)) return;
    try {
      if (navigator.connection && (navigator.connection.saveData || /2g/i.test(navigator.connection.effectiveType || ''))) {
        return;
      }
      prefetchedUrls.add(href);
      var link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = href;
      link.as = 'document';
      document.head.appendChild(link);
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     3. ĐỒ HỌA MẶT TRỜI TRỐNG ĐỒNG NGỌC LŨ 14 TIA SVG (T0214-T0217)
     Chuẩn hình học đối xứng 14 tia + 14 họa tiết lông công + hào quang kép
     ------------------------------------------------------------------------ */
  function buildNgocLu14RaySvg() {
    var cx = 60;
    var cy = 60;
    var rays = 14;
    var step = (Math.PI * 2) / rays;

    // A. Hào quang ngoại vi: 14 vòng tròn tiếp tuyến chấm tâm Đông Sơn tại r = 49.8
    var tangentCircles = '';
    var tangentLines = '';
    var rOuterBand = 49.8;
    for (var i = 0; i < rays; i++) {
      var a1 = -Math.PI / 2 + i * step;
      var a2 = -Math.PI / 2 + ((i + 1) % rays) * step;
      var x1 = (cx + Math.cos(a1) * rOuterBand).toFixed(2);
      var y1 = (cy + Math.sin(a1) * rOuterBand).toFixed(2);
      var tx1 = (cx + Math.cos(a1 + 0.045) * (rOuterBand + 1.5)).toFixed(2);
      var ty1 = (cy + Math.sin(a1 + 0.045) * (rOuterBand + 1.5)).toFixed(2);
      var tx2 = (cx + Math.cos(a2 - 0.045) * (rOuterBand - 1.5)).toFixed(2);
      var ty2 = (cy + Math.sin(a2 - 0.045) * (rOuterBand - 1.5)).toFixed(2);

      tangentCircles +=
        '<circle cx="' + x1 + '" cy="' + y1 + '" r="2.15" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="0.95"/>' +
        '<circle cx="' + x1 + '" cy="' + y1 + '" r="0.72" fill="url(#dclsPortalBronzeGrad)"/>';
      tangentLines += 'M' + tx1 + ' ' + ty1 + 'L' + tx2 + ' ' + ty2;
    }

    // B. Hào quang nội tâm: Vành răng cưa kỷ hà 28 đỉnh giữa r = 38.2 và r = 42.6
    var sawPoints = [];
    var totalSaw = rays * 2;
    for (var s = 0; s < totalSaw; s++) {
      var sa = -Math.PI / 2 + (s * Math.PI) / rays;
      var sr = s % 2 === 0 ? 42.5 : 38.3;
      sawPoints.push(
        (s === 0 ? 'M' : 'L') +
          (cx + Math.cos(sa) * sr).toFixed(2) +
          ' ' +
          (cy + Math.sin(sa) * sr).toFixed(2)
      );
    }
    var sawPath = sawPoints.join('') + 'Z';

    // C. Tâm Mặt Trời 14 tia nhọn sắc + 14 họa tiết lông công xen kẽ chuẩn Ngọc Lũ
    var starPoints = '';
    var peacockMotifs = '';
    var rTip = 33.4;
    var rBase = 12.2;
    var halfBaseAngle = step * 0.34;

    for (var k = 0; k < rays; k++) {
      var ak = -Math.PI / 2 + k * step;
      var tipX = (cx + Math.cos(ak) * rTip).toFixed(2);
      var tipY = (cy + Math.sin(ak) * rTip).toFixed(2);
      var b1X = (cx + Math.cos(ak - halfBaseAngle) * rBase).toFixed(2);
      var b1Y = (cy + Math.sin(ak - halfBaseAngle) * rBase).toFixed(2);
      var b2X = (cx + Math.cos(ak + halfBaseAngle) * rBase).toFixed(2);
      var b2Y = (cy + Math.sin(ak + halfBaseAngle) * rBase).toFixed(2);

      starPoints += 'M' + b1X + ' ' + b1Y + 'L' + tipX + ' ' + tipY + 'L' + b2X + ' ' + b2Y + 'Z';

      // Họa tiết lông công (peacock eye chevron) nằm ở khe giữa hai tia mặt trời
      var midA = ak + step / 2;
      var pInX = (cx + Math.cos(midA) * 19.2).toFixed(2);
      var pInY = (cy + Math.sin(midA) * 19.2).toFixed(2);
      var pLftX = (cx + Math.cos(midA - 0.055) * 28.4).toFixed(2);
      var pLftY = (cy + Math.sin(midA - 0.055) * 28.4).toFixed(2);
      var pRgtX = (cx + Math.cos(midA + 0.055) * 28.4).toFixed(2);
      var pRgtY = (cy + Math.sin(midA + 0.055) * 28.4).toFixed(2);
      var dotX = (cx + Math.cos(midA) * 30.8).toFixed(2);
      var dotY = (cy + Math.sin(midA) * 30.8).toFixed(2);

      peacockMotifs +=
        '<path d="M' + pLftX + ' ' + pLftY + 'L' + pInX + ' ' + pInY + 'L' + pRgtX + ' ' + pRgtY + '" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="0.85" stroke-opacity="0.82"/>' +
        '<circle cx="' + dotX + '" cy="' + dotY + '" r="0.8" fill="url(#dclsPortalBronzeGrad)"/>';
    }

    return (
      '<svg class="dcls-portal-sun" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '<defs>' +
          '<linearGradient id="dclsPortalBronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="var(--portal-sun-primary, #F5D77F)"/>' +
            '<stop offset="52%" stop-color="var(--portal-sun-secondary, #D4AF37)"/>' +
            '<stop offset="100%" stop-color="var(--portal-sun-deep, #9A7412)"/>' +
          '</linearGradient>' +
          '<radialGradient id="dclsPortalCoreGrad" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="var(--portal-sun-primary, #FFF3D6)"/>' +
            '<stop offset="70%" stop-color="var(--portal-sun-secondary, #D4AF37)"/>' +
            '<stop offset="100%" stop-color="var(--portal-sun-deep, #9A7412)"/>' +
          '</radialGradient>' +
        '</defs>' +

        /* Tầng 1: Hào quang ngoại vi xoay thuận kim đồng hồ (CW) */
        '<g class="dcls-portal-sun__halo-outer">' +
          '<circle cx="60" cy="60" r="56.8" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="1" stroke-opacity="0.52" stroke-dasharray="2.4 5.2"/>' +
          '<circle cx="60" cy="60" r="53.2" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="1.05" stroke-opacity="0.78"/>' +
          '<circle cx="60" cy="60" r="46.4" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="0.95" stroke-opacity="0.72"/>' +
          '<path d="' + tangentLines + '" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="0.75" stroke-opacity="0.65"/>' +
          tangentCircles +
        '</g>' +

        /* Tầng 2: Hào quang nội tâm xoay ngược kim đồng hồ (CCW) */
        '<g class="dcls-portal-sun__halo-inner">' +
          '<circle cx="60" cy="60" r="43.4" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="0.95" stroke-opacity="0.82"/>' +
          '<path d="' + sawPath + '" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="0.95" stroke-linejoin="round" stroke-opacity="0.85"/>' +
          '<circle cx="60" cy="60" r="37.4" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="1" stroke-opacity="0.85"/>' +
        '</g>' +

        /* Tầng 3: Mặt Trời Ngọc Lũ 14 tia trung tâm */
        '<g class="dcls-portal-sun__core">' +
          '<circle cx="60" cy="60" r="34.6" fill="var(--portal-sun-core-bg, #1A120D)" fill-opacity="0.42" stroke="url(#dclsPortalBronzeGrad)" stroke-width="1.25"/>' +
          peacockMotifs +
          '<path d="' + starPoints + '" fill="url(#dclsPortalBronzeGrad)"/>' +
          '<circle cx="60" cy="60" r="12.2" fill="var(--portal-sun-core-bg, #1A120D)" stroke="url(#dclsPortalBronzeGrad)" stroke-width="1.35"/>' +
          '<circle cx="60" cy="60" r="8.4" fill="none" stroke="url(#dclsPortalBronzeGrad)" stroke-width="0.95" stroke-opacity="0.85"/>' +
          '<circle cx="60" cy="60" r="4.6" fill="url(#dclsPortalCoreGrad)"/>' +
        '</g>' +
      '</svg>'
    );
  }

  function upgradePortalHeroVisuals() {
    var splash = document.getElementById('splash');
    if (!splash) return;

    // 1. Thay thế emoji .emblem bằng Mặt Trời Trống Đồng Ngọc Lũ 14 tia SVG
    var emblem = splash.querySelector('.emblem');
    if (emblem && emblem.getAttribute('data-dcls-emblem-upgraded') !== 'true') {
      emblem.innerHTML = buildNgocLu14RaySvg();
      emblem.setAttribute('data-dcls-emblem-upgraded', 'true');
      emblem.setAttribute('role', 'img');
      emblem.setAttribute(
        'aria-label',
        'Mặt Trời Trống Đồng Ngọc Lũ 14 tia — Biểu tượng văn hiến Đông Sơn'
      );
    }

    // 2. Đảm bảo khoảng trắng an toàn quanh <br> trong .splash__title khi xoay ngang gộp 1 dòng
    var titleEl = splash.querySelector('.splash__title');
    if (titleEl && !titleEl.hasAttribute('data-dcls-title-normalized')) {
      var br = titleEl.querySelector('br');
      if (br && (!br.previousSibling || !/\s$/.test(br.previousSibling.textContent || ''))) {
        br.parentNode.insertBefore(document.createTextNode(' '), br);
      }
      titleEl.setAttribute('data-dcls-title-normalized', 'true');
    }

    // 3. Nâng cấp biểu tượng vector sắc nét cho nút CTA chính (#btn-start) mà bảo toàn text "SẴN SÀNG"
    var startBtn = document.getElementById('btn-start');
    if (startBtn && !startBtn.hasAttribute('data-dcls-cta-upgraded')) {
      startBtn.innerHTML =
        PORTAL_SVGS.shieldStar +
        '<span class="dcls-portal-cta__text">SẴN SÀNG</span>' +
        PORTAL_SVGS.arrowRight;
      startBtn.setAttribute('data-dcls-cta-upgraded', 'true');

      startBtn.addEventListener(
        'pointerenter',
        function () {
          prefetchPageOnce(startBtn.getAttribute('href') || DEFAULT_PORTAL_TARGET);
        },
        { passive: true }
      );
      startBtn.addEventListener(
        'focus',
        function () {
          prefetchPageOnce(startBtn.getAttribute('href') || DEFAULT_PORTAL_TARGET);
        },
        { passive: true }
      );
    }

    // 4. Hỗ trợ bàn phím tạm dừng dải danh ngôn xoay vòng (WCAG 2.2.2 Pause, Stop, Hide)
    var quotesBox = splash.querySelector('.famous-quotes');
    if (quotesBox && !quotesBox.hasAttribute('data-dcls-quotes-wired')) {
      quotesBox.setAttribute('tabindex', '0');
      quotesBox.setAttribute('role', 'region');
      quotesBox.setAttribute('aria-label', 'Danh ngôn lịch sử Việt Nam (Nhấn Phím cách để tạm dừng hoặc tiếp tục)');
      quotesBox.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          var paused = quotesBox.getAttribute('data-paused') === 'true';
          quotesBox.setAttribute('data-paused', paused ? 'false' : 'true');
        }
      });
      quotesBox.setAttribute('data-dcls-quotes-wired', 'true');
    }

    // 5. Bổ sung khả năng tiếp cận bàn phím cho #audio-badge gốc (vốn là thẻ <div>)
    var audioBadge = document.getElementById('audio-badge');
    if (audioBadge && !audioBadge.hasAttribute('role')) {
      audioBadge.setAttribute('role', 'button');
      audioBadge.setAttribute('tabindex', '0');
      audioBadge.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePortalMusicToggle(false);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. ĐỒNG BỘ TRẠNG THÁI THEME & NHẠC NỀN TRÊN THANH TIỆN ÍCH (T0221-T0224)
     ------------------------------------------------------------------------ */
  function syncThemeButtonState() {
    var btn = document.getElementById('portal-theme-toggle');
    if (!btn) return;

    var actualTheme = getActiveTheme();
    var isTrucThu = actualTheme === 'truc-thu';
    var iconSpan = btn.querySelector('.theme-toggle-icon');
    var textSpan = btn.querySelector('.theme-toggle-text');
    var labelText = isTrucThu
      ? 'Chuyển sang giao diện Sơn Mài Hoàng Kim (Tối)'
      : 'Chuyển sang giao diện Trúc Thư Sáng (Sương sớm Thăng Long)';

    if (iconSpan) {
      iconSpan.innerHTML = isTrucThu ? PORTAL_SVGS.moonMucCo : PORTAL_SVGS.sunDongSon;
    }
    if (textSpan) {
      textSpan.textContent = isTrucThu ? 'Mực Cổ' : 'Trúc Thư';
    }
    btn.setAttribute('data-theme-state', actualTheme);
    btn.setAttribute('aria-label', labelText);
    btn.setAttribute('title', labelText);
  }

  function isMusicEnabled() {
    try {
      if (window.SiteMusic && typeof window.SiteMusic.enabled === 'boolean') {
        return window.SiteMusic.enabled;
      }
      var raw =
        localStorage.getItem(MUSIC_STORAGE_KEY) ||
        sessionStorage.getItem(MUSIC_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return Boolean(parsed && parsed.enabled === true);
      }
    } catch (_) {}
    var bgAudio = document.getElementById('bg-music');
    return Boolean(bgAudio && !bgAudio.paused);
  }

  function isMusicActivelyPlaying() {
    if (window.SiteMusic && window.SiteMusic.audio) {
      return !window.SiteMusic.audio.paused && isMusicEnabled();
    }
    var bgAudio = document.getElementById('bg-music');
    return Boolean(bgAudio && !bgAudio.paused);
  }

  function syncMusicButtonState() {
    var btn = document.getElementById('portal-music-toggle');
    if (!btn) return;

    var enabled = isMusicEnabled();
    var playing = isMusicActivelyPlaying();
    var iconEl = btn.querySelector('.dcls-portal-tool-btn__icon');
    var labelEl = document.getElementById('portal-music-label');

    btn.setAttribute('aria-pressed', String(enabled));
    btn.classList.toggle('is-playing', playing);

    if (iconEl) {
      iconEl.innerHTML = enabled ? PORTAL_SVGS.musicOn : PORTAL_SVGS.musicOff;
    }
    if (labelEl) {
      labelEl.textContent = enabled ? 'Nhạc: Bật' : 'Nhạc nền';
    }

    var hint = enabled
      ? 'Nhạc nền đang bật — Nhấp để tắt · Nhấp đúp để đổi bài'
      : 'Nhạc nền đang tắt — Nhấp để bật · Nhấp đúp để đổi bài';
    btn.setAttribute('title', hint);
    btn.setAttribute('aria-label', hint);
  }

  function handlePortalMusicToggle(isDoubleClick) {
    if (window.SiteMusic) {
      if (isDoubleClick) {
        if (!window.SiteMusic.enabled && typeof window.SiteMusic.toggle === 'function') {
          window.SiteMusic.toggle();
        }
        if (typeof window.SiteMusic.next === 'function') {
          window.SiteMusic.next();
        }
      } else if (typeof window.SiteMusic.toggle === 'function') {
        window.SiteMusic.toggle();
      }
    } else {
      var bgAudio = document.getElementById('bg-music');
      if (bgAudio) {
        if (bgAudio.paused) {
          bgAudio.play().catch(function () {});
        } else if (!isDoubleClick) {
          bgAudio.pause();
        }
      }
    }
    syncMusicButtonState();
    setTimeout(syncMusicButtonState, 120);
  }

  /* ------------------------------------------------------------------------
     5. THANH TIỆN ÍCH GÓC PHẢI TRÊN TỐI GIẢN (T0221-T0224)
     ------------------------------------------------------------------------ */
  function mountPortalUtilityBar() {
    var splash = document.getElementById('splash');
    if (!splash || document.getElementById('dcls-portal-utility')) return;

    // Dọn dẹp nút tìm kiếm nổi rời nếu app-shell.js đã chèn trước đó để gom gọn về 1 thanh duy nhất
    var strayFloatingTrigger = document.querySelector('body > .dcls-cmd-trigger--floating');
    if (strayFloatingTrigger) {
      strayFloatingTrigger.remove();
    }

    var utilityBar = document.createElement('aside');
    utilityBar.id = 'dcls-portal-utility';
    utilityBar.className = 'dcls-portal-utility';
    utilityBar.setAttribute('aria-label', 'Tiện ích nhanh cổng bảo tàng');

    utilityBar.innerHTML =
      /* 1. Tìm kiếm nhanh Ctrl+K */
      '<button type="button" class="dcls-portal-tool-btn dcls-portal-tool-btn--search dcls-cmd-trigger" id="btn-cmd-palette" data-dcls-cmd-trigger="true" aria-label="Tìm kiếm nhanh bảo tàng (' + SHORTCUT_TEXT + ')" aria-keyshortcuts="Control+K Meta+K" title="Tìm kiếm nhanh toàn bảo tàng (' + SHORTCUT_TEXT + ')">' +
        '<span class="dcls-portal-tool-btn__icon" aria-hidden="true">' + PORTAL_SVGS.search + '</span>' +
        '<span class="dcls-portal-tool-btn__label">Tìm kiếm</span>' +
        '<kbd class="dcls-portal-kbd" aria-hidden="true">' + SHORTCUT_TEXT + '</kbd>' +
      '</button>' +

      '<span class="dcls-portal-utility__divider" aria-hidden="true"></span>' +

      /* 2. Nhạc nền cổ phong */
      '<button type="button" class="dcls-portal-tool-btn dcls-portal-tool-btn--music" id="portal-music-toggle" aria-pressed="false" aria-label="Bật hoặc tắt nhạc nền cổ phong">' +
        '<span class="dcls-portal-tool-btn__icon" aria-hidden="true">' + PORTAL_SVGS.musicOff + '</span>' +
        '<span class="dcls-portal-tool-btn__label" id="portal-music-label">Nhạc nền</span>' +
        '<span class="dcls-portal-eq" aria-hidden="true"><span></span><span></span><span></span></span>' +
      '</button>' +

      '<span class="dcls-portal-utility__divider" aria-hidden="true"></span>' +

      /* 3. Đổi giao diện Sáng / Tối */
      '<button type="button" class="dcls-portal-tool-btn dcls-portal-tool-btn--theme btn-theme-toggle" id="portal-theme-toggle" aria-label="Chuyển đổi giao diện Sáng / Tối">' +
        '<span class="theme-toggle-icon" aria-hidden="true">' + PORTAL_SVGS.sunDongSon + '</span>' +
        '<span class="theme-toggle-text dcls-portal-tool-btn__label">Trúc Thư</span>' +
      '</button>';

    splash.appendChild(utilityBar);

    var searchBtn = document.getElementById('btn-cmd-palette');
    var musicBtn = document.getElementById('portal-music-toggle');
    var themeBtn = document.getElementById('portal-theme-toggle');

    if (searchBtn) {
      searchBtn.addEventListener('click', function (e) {
        // Nếu app-shell.js đã nạp, delegation của app-shell sẽ tự bắt [data-dcls-cmd-trigger];
        // nếu chưa nạp, mở hộp thoại tìm kiếm dự phòng chuẩn <dialog> của Portal.
        if (typeof window.openDclsCommandPalette === 'function') {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        openFallbackSearchDialog();
      });
    }

    if (musicBtn) {
      musicBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (e.detail > 1) {
          handlePortalMusicToggle(true);
        } else {
          handlePortalMusicToggle(false);
        }
      });
      musicBtn.addEventListener('dblclick', function (e) {
        e.preventDefault();
        e.stopPropagation();
      });
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        togglePortalTheme();
      });
    }

    syncThemeButtonState();
    syncMusicButtonState();
    bindMusicAndThemeObservers();
  }

  function bindMusicAndThemeObservers() {
    window.addEventListener('dcls-theme-change', syncThemeButtonState);

    window.addEventListener('storage', function (e) {
      if (!e || !e.key || e.key === THEME_STORAGE_KEY) {
        syncThemeButtonState();
      }
      if (!e || !e.key || e.key === MUSIC_STORAGE_KEY) {
        syncMusicButtonState();
      }
    });

    var bgAudio = (window.SiteMusic && window.SiteMusic.audio) || document.getElementById('bg-music');
    if (bgAudio && !bgAudio.__dclsPortalBound) {
      bgAudio.__dclsPortalBound = true;
      ['play', 'pause', 'ended', 'loadedmetadata'].forEach(function (evtName) {
        bgAudio.addEventListener(evtName, syncMusicButtonState);
      });
    }

    var legacyAudioBadge = document.getElementById('audio-badge');
    if (legacyAudioBadge && !legacyAudioBadge.__dclsPortalSync) {
      legacyAudioBadge.__dclsPortalSync = true;
      legacyAudioBadge.addEventListener('click', function () {
        setTimeout(syncMusicButtonState, 80);
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. HỘP THOẠI TÌM KIẾM NHANH DỰ PHÒNG (<dialog closedby="any">) (T0223)
     Đảm bảo Ctrl+K hoạt động tức thì 100% kể cả trước khi nạp app-shell.js
     ------------------------------------------------------------------------ */
  function ensureFallbackSearchDialog() {
    if (fallbackDialogEl && document.body.contains(fallbackDialogEl)) {
      return fallbackDialogEl;
    }

    var dlg = document.createElement('dialog');
    dlg.id = 'dcls-portal-search-dialog';
    dlg.className = 'dcls-portal-search-dialog';
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-label', 'Tìm kiếm nhanh bảo tàng lịch sử');

    dlg.innerHTML =
      '<div class="dcls-portal-search__head">' +
        '<span class="dcls-portal-search__icon" aria-hidden="true">' + PORTAL_SVGS.search + '</span>' +
        '<input type="search" class="dcls-portal-search__input" id="dcls-portal-search-input" placeholder="Tìm chuyên khu, chiến dịch lịch sử, Sử Quan AI…" autocomplete="off" spellcheck="false" aria-label="Nhập từ khóa tìm kiếm">' +
        '<button type="button" class="dcls-portal-search__close" id="dcls-portal-search-close" aria-label="Đóng hộp thoại tìm kiếm">Esc</button>' +
      '</div>' +
      '<ul class="dcls-portal-search__list" id="dcls-portal-search-list" role="listbox" aria-label="Kết quả điều hướng nhanh"></ul>' +
      '<div class="dcls-portal-search__foot">' +
        '<span id="dcls-portal-search-count">12 mục sẵn sàng</span>' +
        '<span>↑↓ Chọn · Enter Mở · Esc Đóng</span>' +
      '</div>';

    document.body.appendChild(dlg);
    fallbackDialogEl = dlg;
    fallbackInputEl = dlg.querySelector('#dcls-portal-search-input');
    fallbackListEl = dlg.querySelector('#dcls-portal-search-list');
    fallbackCountEl = dlg.querySelector('#dcls-portal-search-count');

    var closeBtn = dlg.querySelector('#dcls-portal-search-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        dlg.close();
      });
    }

    // Light-dismiss fallback cho trình duyệt chưa hỗ trợ closedby="any"
    var pointerDownOutside = false;
    dlg.addEventListener('pointerdown', function (e) {
      if (e.target !== dlg) {
        pointerDownOutside = false;
        return;
      }
      var r = dlg.getBoundingClientRect();
      pointerDownOutside =
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    });
    dlg.addEventListener('pointerup', function (e) {
      if (!pointerDownOutside) return;
      pointerDownOutside = false;
      if (e.target === dlg) {
        dlg.close();
      }
    });

    fallbackInputEl.addEventListener('input', function () {
      fallbackActiveIdx = 0;
      renderFallbackResults(fallbackInputEl.value);
    });

    fallbackInputEl.addEventListener('keydown', function (e) {
      var len = fallbackFilteredItems.length;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (len > 0) {
          fallbackActiveIdx = (fallbackActiveIdx + 1) % len;
          syncFallbackSelection();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (len > 0) {
          fallbackActiveIdx = (fallbackActiveIdx - 1 + len) % len;
          syncFallbackSelection();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (len > 0 && fallbackFilteredItems[fallbackActiveIdx]) {
          runFallbackCatalogItem(fallbackFilteredItems[fallbackActiveIdx]);
        }
      }
    });

    fallbackListEl.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest && e.target.closest('[data-portal-search-idx]');
      if (!btn) return;
      var idx = Number(btn.getAttribute('data-portal-search-idx'));
      if (Number.isFinite(idx) && fallbackFilteredItems[idx]) {
        runFallbackCatalogItem(fallbackFilteredItems[idx]);
      }
    });

    return dlg;
  }

  function renderFallbackResults(rawQuery) {
    if (!fallbackListEl) return;
    var q = normalizeVi(rawQuery);

    fallbackFilteredItems = FALLBACK_SEARCH_CATALOG.filter(function (item) {
      if (!q) return true;
      var hay = normalizeVi(item.title + ' ' + item.sub + ' ' + item.keywords);
      return hay.indexOf(q) !== -1;
    });

    if (fallbackActiveIdx >= fallbackFilteredItems.length) {
      fallbackActiveIdx = 0;
    }

    if (fallbackFilteredItems.length === 0) {
      fallbackListEl.innerHTML =
        '<li style="padding:20px 12px;text-align:center;color:var(--portal-hint-color);font-size:0.86rem;">Không tìm thấy chuyên khu phù hợp. Thử gõ &ldquo;Thao trường&rdquo;, &ldquo;Bạch Đằng&rdquo; hoặc &ldquo;Tàng thư&rdquo;.</li>';
    } else {
      fallbackListEl.innerHTML = fallbackFilteredItems
        .map(function (item, idx) {
          var selected = idx === fallbackActiveIdx ? 'true' : 'false';
          return (
            '<li role="presentation">' +
              '<button type="button" role="option" class="dcls-portal-search__option" data-portal-search-idx="' + idx + '" aria-selected="' + selected + '">' +
                '<span class="dcls-portal-search__meta">' +
                  '<span class="dcls-portal-search__title">' + escapeHtml(item.title) + '</span>' +
                  '<span class="dcls-portal-search__sub">' + escapeHtml(item.sub) + '</span>' +
                '</span>' +
                '<span class="dcls-portal-search__badge">' + escapeHtml(item.badge) + '</span>' +
              '</button>' +
            '</li>'
          );
        })
        .join('');
    }

    if (fallbackCountEl) {
      fallbackCountEl.textContent = fallbackFilteredItems.length + ' mục sẵn sàng';
    }
  }

  function syncFallbackSelection() {
    if (!fallbackListEl) return;
    var opts = fallbackListEl.querySelectorAll('.dcls-portal-search__option');
    opts.forEach(function (opt, idx) {
      var active = idx === fallbackActiveIdx;
      opt.setAttribute('aria-selected', String(active));
      if (active && typeof opt.scrollIntoView === 'function') {
        opt.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function runFallbackCatalogItem(item) {
    if (fallbackDialogEl && fallbackDialogEl.open) {
      fallbackDialogEl.close();
    }
    if (item.action === 'su-quan') {
      if (typeof window.moModalSuQuanAo === 'function') {
        window.moModalSuQuanAo();
        return;
      }
      var sqFloat = document.querySelector('.dcls-su-quan-float-btn, #dcls-su-quan-float-btn');
      if (sqFloat) {
        sqFloat.click();
        return;
      }
    }
    if (item.href) {
      triggerSmoothPortalNavigation(item.href);
    }
  }

  function openFallbackSearchDialog() {
    if (typeof window.openDclsCommandPalette === 'function') {
      window.openDclsCommandPalette();
      return;
    }
    if (!document.body) return;
    var dlg = ensureFallbackSearchDialog();
    fallbackActiveIdx = 0;
    if (fallbackInputEl) fallbackInputEl.value = '';
    renderFallbackResults('');
    if (!dlg.open) {
      try {
        dlg.showModal();
      } catch (_) {
        dlg.setAttribute('open', '');
      }
    }
    setTimeout(function () {
      if (fallbackInputEl) fallbackInputEl.focus();
    }, 20);
  }

  /* ------------------------------------------------------------------------
     7. DẢI QUICK-JUMP PILLS DƯỚI CHÂN KHỐI CHÍNH (T0225-T0227)
     Thao Trường Khảo Thí · Tàng Thư Các · Sa Bàn Chiến Thuật · Quần Anh Hội
     ------------------------------------------------------------------------ */
  function mountQuickJumpPills() {
    var splashContent = document.querySelector('#splash .splash__content');
    if (!splashContent || document.getElementById('dcls-portal-quickjump')) return;

    var nav = document.createElement('nav');
    nav.id = 'dcls-portal-quickjump';
    nav.className = 'dcls-portal-quickjump';
    nav.setAttribute('aria-label', 'Lối tắt chuyên khu bảo tàng');

    var listItemsHtml = QUICK_JUMP_ITEMS.map(function (item, index) {
      var sepHtml =
        index > 0
          ? '<span class="dcls-portal-quickjump__sep" aria-hidden="true">·</span>'
          : '';
      return (
        '<li class="dcls-portal-quickjump__item">' +
          sepHtml +
          '<a href="' + item.href + '" class="dcls-portal-quickjump__pill" data-portal-jump="' + item.key + '" title="' + escapeHtml(item.title) + '">' +
            '<span class="dcls-portal-quickjump__icon" aria-hidden="true">' + item.svg + '</span>' +
            '<span class="dcls-portal-quickjump__text">' + escapeHtml(item.label) + '</span>' +
          '</a>' +
        '</li>'
      );
    }).join('');

    nav.innerHTML =
      '<span class="dcls-portal-quickjump__eyebrow">Lối tắt chuyên khu</span>' +
      '<ul class="dcls-portal-quickjump__list">' + listItemsHtml + '</ul>';

    splashContent.appendChild(nav);

    nav.querySelectorAll('.dcls-portal-quickjump__pill').forEach(function (pill) {
      var targetHref = pill.getAttribute('href');
      pill.addEventListener(
        'pointerenter',
        function () {
          prefetchPageOnce(targetHref);
        },
        { passive: true }
      );
      pill.addEventListener(
        'focus',
        function () {
          prefetchPageOnce(targetHref);
        },
        { passive: true }
      );
    });
  }

  /* ------------------------------------------------------------------------
     8. CHUYỂN CẢNH MƯỢT VÀO SẢNH CHÍNH & QUẢN LÝ REDUCED MOTION (T0230-T0231)
     ------------------------------------------------------------------------ */
  function ensurePortalVeil() {
    var veil = document.getElementById('dcls-portal-veil');
    if (!veil && document.body) {
      veil = document.createElement('div');
      veil.id = 'dcls-portal-veil';
      veil.className = 'dcls-portal-veil';
      veil.setAttribute('aria-hidden', 'true');
      document.body.appendChild(veil);
    }
    return veil;
  }

  function resetPortalTransitionState() {
    isTransitioningOut = false;
    var splash = document.getElementById('splash');
    if (splash) splash.classList.remove('is-entering-portal');
    var veil = document.getElementById('dcls-portal-veil');
    if (veil) veil.classList.remove('is-active');
  }

  function performSmartNavigation(targetHref) {
    var dest = targetHref || DEFAULT_PORTAL_TARGET;
    try {
      if (
        window.SiteMusic &&
        typeof window.SiteMusic.navigateTo === 'function' &&
        window.location.protocol !== 'file:'
      ) {
        var resolvedUrl = new URL(dest, window.location.href).href;
        window.SiteMusic.navigateTo(resolvedUrl);
        setTimeout(resetPortalTransitionState, 160);
        return;
      }
    } catch (_) {}

    window.location.href = dest;
  }

  function triggerSmoothPortalNavigation(targetHref) {
    var dest = targetHref || DEFAULT_PORTAL_TARGET;

    if (prefersReducedMotion()) {
      performSmartNavigation(dest);
      return;
    }

    if (isTransitioningOut) return;
    isTransitioningOut = true;

    prefetchPageOnce(dest);

    var splash = document.getElementById('splash');
    var veil = ensurePortalVeil();

    if (!veil) {
      performSmartNavigation(dest);
      return;
    }

    // Buộc trình duyệt nhận diện trạng thái gốc trước khi kích hoạt opacity/transform trên Compositor
    void veil.offsetWidth;
    if (splash) splash.classList.add('is-entering-portal');
    veil.classList.add('is-active');

    var completed = false;
    function finalize() {
      if (completed) return;
      completed = true;
      veil.removeEventListener('transitionend', onTransitionEnd);
      performSmartNavigation(dest);
    }

    function onTransitionEnd(ev) {
      if (ev.target === veil && ev.propertyName === 'opacity') {
        finalize();
      }
    }

    veil.addEventListener('transitionend', onTransitionEnd);

    // Chốt an toàn theo modern-web-guidance (motion): nếu transition bị ngắt hoặc tắt, điều hướng ngay
    var activeAnims = typeof veil.getAnimations === 'function' ? veil.getAnimations() : null;
    if (activeAnims && activeAnims.length === 0) {
      setTimeout(finalize, 60);
    } else {
      setTimeout(finalize, 340);
    }
  }

  function isPlainPrimaryClick(event) {
    if (!event) return true;
    if (typeof event.button === 'number' && event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    return true;
  }

  function bindSmoothPortalNavigation() {
    ensurePortalVeil();

    // Nâng cấp hàm toàn cục batDauChuyenCanh & batDauHanhTrinh của index.html
    window.batDauChuyenCanh = function (event) {
      if (event && !isPlainPrimaryClick(event)) return;
      if (event) {
        if (event.preventDefault) event.preventDefault();
        if (event.stopPropagation) event.stopPropagation();
      }
      triggerSmoothPortalNavigation(DEFAULT_PORTAL_TARGET);
    };

    window.batDauHanhTrinh = function (event) {
      window.batDauChuyenCanh(event);
    };

    // Đón ở pha Capture trên window (trước document capture của site-music.js) để hiệu ứng
    // rèm mở cổng thành 320ms diễn ra mượt mà trước khi #site-nav-frame xuất hiện.
    window.addEventListener(
      'click',
      function (event) {
        if (!isPlainPrimaryClick(event)) return;
        var targetEl = event.target && event.target.closest
          ? event.target.closest('#btn-start, #btn-bat-dau, .splash__cta, .dcls-portal-quickjump__pill')
          : null;
        if (!targetEl) return;
        if (targetEl.target && targetEl.target !== '_self') return;

        var href = targetEl.getAttribute('href') || DEFAULT_PORTAL_TARGET;
        if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;

        // Kích hoạt nhạc nền nếu người dùng đã bật từ trước nhưng bị trình duyệt chờ tương tác đầu tiên
        try {
          if (
            window.SiteMusic &&
            window.SiteMusic.enabled &&
            window.SiteMusic.audio &&
            window.SiteMusic.audio.paused
          ) {
            window.SiteMusic.audio.play().catch(function () {});
          }
        } catch (_) {}

        event.preventDefault();
        event.stopImmediatePropagation();
        triggerSmoothPortalNavigation(href);
      },
      true
    );

    // Khôi phục trạng thái rèm nếu người dùng nhấn nút Back quay lại Cổng Chào
    window.addEventListener('pageshow', resetPortalTransitionState);
    window.addEventListener('popstate', resetPortalTransitionState);
    window.addEventListener('sitemusic:navigated', function () {
      resetPortalTransitionState();
      syncThemeButtonState();
      syncMusicButtonState();
    });
  }

  function syncReducedMotionMedia() {
    var reduced = prefersReducedMotion();
    var video = document.getElementById('hero-bg-video');
    var quotesBox = document.querySelector('#splash .famous-quotes');

    if (reduced) {
      if (video && !video.paused) {
        try {
          video.pause();
        } catch (_) {}
      }
      if (typeof window.dungWebGLHeroAnimation === 'function') {
        try {
          window.dungWebGLHeroAnimation();
        } catch (_) {}
      }
      if (quotesBox) {
        quotesBox.setAttribute('data-paused', 'true');
      }
    } else {
      if (video && video.paused && video.style.display !== 'none') {
        try {
          var p = video.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (_) {}
      }
      if (quotesBox && quotesBox.getAttribute('data-paused') === 'true') {
        quotesBox.removeAttribute('data-paused');
      }
    }
  }

  function bindGlobalShortcutFallback() {
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && String(e.key).toLowerCase() === 'k') {
        // Nhường hoàn toàn cho app-shell.js nếu hệ thống toàn cục đã sẵn sàng
        if (typeof window.toggleDclsCommandPalette === 'function') {
          return;
        }
        e.preventDefault();
        if (fallbackDialogEl && fallbackDialogEl.open) {
          fallbackDialogEl.close();
        } else {
          openFallbackSearchDialog();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. KHỞI ĐỘNG AN TOÀN & XUẤT PUBLIC API TRUY VẾT BẢO TRÌ
     ------------------------------------------------------------------------ */
  function bootIndexPortal() {
    if (!document.getElementById('splash')) return;

    upgradePortalHeroVisuals();
    mountPortalUtilityBar();
    mountQuickJumpPills();
    bindSmoothPortalNavigation();
    bindGlobalShortcutFallback();
    syncReducedMotionMedia();

    // Đồng bộ lại một nhịp ngắn sau khi video/WebGL trong index.html khởi chạy xong
    setTimeout(function () {
      syncThemeButtonState();
      syncMusicButtonState();
      syncReducedMotionMedia();
    }, 350);

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', syncReducedMotionMedia);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(syncReducedMotionMedia);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootIndexPortal);
  } else {
    bootIndexPortal();
  }

  window.DclsIndexPortal = {
    agentId: 'A11',
    taskRange: 'T0211-T0231',
    openQuickSearch: openFallbackSearchDialog,
    navigatePortal: triggerSmoothPortalNavigation,
    syncThemeUI: syncThemeButtonState,
    syncMusicUI: syncMusicButtonState,
    syncReducedMotion: syncReducedMotionMedia
  };
})(window, document);
