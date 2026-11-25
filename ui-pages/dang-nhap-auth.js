/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE AUTHENTICATION & SCHOLAR PORTAL CONTROLLER
 * Tệp: ui-pages/dang-nhap-auth.js
 * Chuyên gia phụ trách (Agent ID): A12
 * Phân khu: Mục Chính 2 (Quản lý bởi Tổng Công Trình Sư LEAD-02)
 * Dải công việc (Task Range): T0232-T0252
 * ============================================================================
 * Chức năng chính:
 * 1. T0235-T0237: Tiêm thanh đầu trang tối giản (.dcls-auth-topbar):
 *    - Nút Quay về Sảnh Chính (trang-chinh.html) với SVG Cổng Thành / Mũi Tên
 *    - Nút Chuyển đổi Theme Sáng/Tối (Trúc Thư Giấy Điệp <-> Sơn Mài Hoàng Kim),
 *      tương thích kép với theme-controller.js hoặc tự vận hành độc lập (Zero-FOUC).
 * 2. T0238-T0240: Tiêm bảng giới thiệu "Đặc Quyền Học Giả & Tướng Quân Đại Việt"
 *    cho bố cục Split-Screen (>= 960px): Đồng bộ tiến độ 47+ đề thi, Bảng Vàng
 *    Danh Tướng, Lưu chiến dịch 3D & Đàm luận Quần Anh Hội.
 * 3. T0244-T0246:
 *    - Thanh đo độ mạnh mật khẩu 4 vạch trực quan (#dcls-pwd-strength) khi Ghi Danh
 *      kèm chỉ báo khớp mật lệnh xác nhận theo thời gian thực.
 *    - Thay thế hoàn toàn emoji mắt mật khẩu (👁️/🙈) bằng SVG sắc nét, bảo toàn
 *      chữ ký hàm toàn cục window.toggleHienThiMatKhau(inputId, btn).
 *    - Đồng bộ chuẩn a11y WAI-ARIA Tabs, spellcheck="false", enterkeyhint và
 *      aria-invalid theo chuẩn Modern Web Guidance (100% không chạm luồng Firebase).
 * ============================================================================
 */
(function () {
  'use strict';

  if (window.__DCLS_AUTH_UI_ENHANCED__) return;
  window.__DCLS_AUTH_UI_ENHANCED__ = true;

  var THEME_STORAGE_KEY = 'dcls_theme';
  var LEGACY_QAH_KEY = 'quanAnhHoi_theme';

  // ==========================================================================
  // BỘ ICON VECTOR ĐÔNG SƠN & HỌC GIẢ SẮC NÉT (viewBox="0 0 24 24")
  // ==========================================================================
  var SVG_DONG_SON_SUN =
    '<svg class="dcls-theme-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="3.4" fill="currentColor"/>' +
      '<circle cx="12" cy="12" r="6.2" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M12 1.6L13.35 5.2H10.65L12 1.6ZM12 22.4L10.65 18.8H13.35L12 22.4ZM1.6 12L5.2 10.65V13.35L1.6 12ZM22.4 12L18.8 13.35V10.65L22.4 12ZM4.65 4.65L8.15 6.25L6.25 8.15L4.65 4.65ZM19.35 19.35L15.85 17.75L17.75 15.85L19.35 19.35ZM19.35 4.65L17.75 8.15L15.85 6.25L19.35 4.65ZM4.65 19.35L6.25 15.85L8.15 17.75L4.65 19.35Z" fill="currentColor"/>' +
    '</svg>';

  var SVG_MOON_INK =
    '<svg class="dcls-theme-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M20.35 14.45A8.4 8.4 0 0 1 9.55 3.65a8.45 8.45 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M17.6 3.6L18.25 5.35L20 6L18.25 6.65L17.6 8.4L16.95 6.65L15.2 6L16.95 5.35L17.6 3.6Z" fill="currentColor"/>' +
    '</svg>';

  var SVG_BACK_HALL =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M19 12H5"/>' +
      '<path d="M11 6l-6 6 6 6"/>' +
    '</svg>';

  var SVG_IMPERIAL_GATE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M2.75 9.25C6 8.6 9 7.2 12 4.5c3 2.7 6 4.1 9.25 4.75"/>' +
      '<path d="M4.5 9.1v10.4M19.5 9.1v10.4"/>' +
      '<path d="M3 19.5h18M4.5 12.25h15"/>' +
      '<path d="M9.5 19.5v-3.75a2.5 2.5 0 0 1 5 0v3.75"/>' +
    '</svg>';

  var SVG_CROSSED_SWORDS =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M4.5 19.5L19.5 4.5M15.75 4.5H19.5v3.75M6.25 14.25l3.5 3.5"/>' +
      '<path d="M19.5 19.5L4.5 4.5M8.25 4.5H4.5v3.75M17.75 14.25l-3.5 3.5"/>' +
    '</svg>';

  var SVG_TAB_LOGIN =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M12 2.75L19.25 5.75v5.5c0 4.65-3.15 8.2-7.25 9.6-4.1-1.4-7.25-4.95-7.25-9.6v-5.5L12 2.75Z"/>' +
      '<path d="M9.25 12.25l2 2 3.75-4"/>' +
    '</svg>';

  var SVG_TAB_REGISTER =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M6.5 7.25v9.5M17.5 7.25v9.5"/>' +
      '<path d="M12 9.5v5M9.5 12h5"/>' +
    '</svg>';

  var SVG_SCROLL_EXAM =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M6.5 7.25v9.5M17.5 7.25v9.5"/>' +
      '<path d="M9.5 10.5h5M9.5 13.5h5"/>' +
    '</svg>';

  var SVG_CROWN_PODIUM =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M8.5 7.75L9.8 4l2.2 2.1L14.2 4l1.3 3.75H8.5Z"/>' +
      '<path d="M9 11h6v9H9zM3.5 14.5H9V20H3.5zM15 16h5.5v4H15zM2.5 20h19"/>' +
    '</svg>';

  var SVG_CAMPAIGN_3D =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M12 4.75L18.5 8.5v7L12 19.25 5.5 15.5v-7L12 4.75Z"/>' +
      '<path d="M5.5 8.5L12 12.25 18.5 8.5M12 12.25v7"/>' +
    '</svg>';

  var SVG_FORUM_EDICT =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M4 6.25A2.25 2.25 0 0 1 6.25 4h8.5A2.25 2.25 0 0 1 17 6.25v5.5A2.25 2.25 0 0 1 14.75 14H9l-3.75 3V14A2.25 2.25 0 0 1 4 11.75v-5.5Z"/>' +
      '<path d="M17 8.5h1.25A2.25 2.25 0 0 1 20.5 10.75v5A2.25 2.25 0 0 1 18.25 18H17v2.5L13.75 18H10.5"/>' +
      '<path d="M7.5 7.75h6M7.5 10.5h4"/>' +
    '</svg>';

  var SVG_EYE_OPEN =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M2.25 12S5.75 5.25 12 5.25 21.75 12 21.75 12 18.25 18.75 12 18.75 2.25 12 2.25 12Z"/>' +
      '<circle cx="12" cy="12" r="3"/>' +
    '</svg>';

  var SVG_EYE_OFF =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M10.58 5.42A10.4 10.4 0 0 1 12 5.25c6.25 0 9.75 6.75 9.75 6.75a17.2 17.2 0 0 1-3.16 4.19"/>' +
      '<path d="M6.61 6.61A16.8 16.8 0 0 0 2.25 12s3.5 6.75 9.75 6.75a10.2 10.2 0 0 0 5.39-1.52"/>' +
      '<path d="M9.88 9.88a3 3 0 0 0 4.24 4.24"/>' +
      '<path d="M3.5 3.5l17 17"/>' +
    '</svg>';

  var SVG_GOOGLE_LOGO =
    '<svg class="google-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>' +
      '<path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>' +
      '<path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>' +
      '<path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>' +
    '</svg>';

  // ==========================================================================
  // 1. QUẢN LÝ THEME KÉP (TƯƠNG THÍCH 100% VỚI theme-controller.js)
  // ==========================================================================
  function normalizeTheme(raw) {
    if (!raw || typeof raw !== 'string') return null;
    var val = raw.trim().toLowerCase();
    if (val === 'truc-thu' || val === 'light') return 'truc-thu';
    if (val === 'dark' || val === 'muc-co') return 'dark';
    return null;
  }

  function detectInitialTheme() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var fromUrl = normalizeTheme(params.get('dcls_theme') || params.get('theme'));
      if (fromUrl) return fromUrl;
    } catch (_) {}

    try {
      var stored = normalizeTheme(localStorage.getItem(THEME_STORAGE_KEY));
      if (stored) return stored;
      var legacy = normalizeTheme(localStorage.getItem(LEGACY_QAH_KEY));
      if (legacy) {
        localStorage.setItem(THEME_STORAGE_KEY, legacy);
        localStorage.removeItem(LEGACY_QAH_KEY);
        return legacy;
      }
    } catch (_) {}

    var existingAttr = normalizeTheme(document.documentElement.getAttribute('data-theme'));
    if (existingAttr) return existingAttr;

    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'truc-thu';
      }
    } catch (_) {}
    return 'dark';
  }

  function applyLocalThemeFallback(themeName, persist) {
    var actual = normalizeTheme(themeName) || 'dark';
    var isTrucThu = actual === 'truc-thu';
    var scheme = isTrucThu ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', actual);
    document.documentElement.style.colorScheme = scheme;

    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', isTrucThu);
      document.body.classList.toggle('theme-muc-co', !isTrucThu);
    }

    try {
      var meta = document.querySelector('meta[name="color-scheme"]');
      if (!meta && document.head) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'color-scheme');
        document.head.insertBefore(meta, document.head.firstChild);
      }
      if (meta) meta.setAttribute('content', scheme);
    } catch (_) {}

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, actual);
      } catch (_) {}
    }

    syncThemeToggleButtons(actual);
    window.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: actual } }));
  }

  function getActiveTheme() {
    if (typeof window.getDclsTheme === 'function') {
      return normalizeTheme(window.getDclsTheme()) || 'dark';
    }
    return normalizeTheme(document.documentElement.getAttribute('data-theme')) || 'dark';
  }

  function syncThemeToggleButtons(themeOverride) {
    var actual = normalizeTheme(themeOverride) || getActiveTheme();
    var isTrucThu = actual === 'truc-thu';
    var iconSvg = isTrucThu ? SVG_MOON_INK : SVG_DONG_SON_SUN;
    var labelText = isTrucThu ? 'Mực Cổ' : 'Trúc Thư';
    var ariaText = isTrucThu
      ? 'Chuyển sang giao diện Mực Cổ / Sơn Mài Hoàng Kim (Tối)'
      : 'Chuyển sang giao diện Trúc Thư / Giấy Điệp (Sáng)';

    var buttons = document.querySelectorAll('.btn-theme-toggle');
    buttons.forEach(function (btn) {
      var iconEl = btn.querySelector('.theme-toggle-icon');
      var textEl = btn.querySelector('.theme-toggle-text');
      if (iconEl) iconEl.innerHTML = iconSvg;
      if (textEl) textEl.textContent = labelText;
      btn.setAttribute('data-theme-state', actual);
      btn.setAttribute('aria-label', ariaText);
      btn.setAttribute('title', ariaText);
    });
  }

  // Khởi tạo ngay lập tức trước khi render xong để chống chớp FOUC
  if (typeof window.getDclsTheme !== 'function') {
    var bootTheme = detectInitialTheme();
    document.documentElement.setAttribute('data-theme', bootTheme);
    document.documentElement.style.colorScheme = bootTheme === 'truc-thu' ? 'light' : 'dark';

    window.getDclsTheme = function () {
      return normalizeTheme(document.documentElement.getAttribute('data-theme')) || 'dark';
    };
    window.setDclsTheme = function (nextTheme) {
      applyLocalThemeFallback(nextTheme, true);
    };
    window.toggleDclsTheme = function () {
      var current = window.getDclsTheme();
      window.setDclsTheme(current === 'truc-thu' ? 'dark' : 'truc-thu');
    };
  }

  // ==========================================================================
  // 2. TIÊM THANH ĐẦU TRANG TỐI GIẢN (.dcls-auth-topbar) — T0235–T0237
  // ==========================================================================
  function injectTopbar() {
    if (document.getElementById('dcls-auth-topbar') || !document.body) return;

    var header = document.createElement('header');
    header.className = 'dcls-auth-topbar';
    header.id = 'dcls-auth-topbar';
    header.innerHTML =
      '<div class="dcls-auth-topbar__inner">' +
        '<a href="trang-chinh.html" class="dcls-auth-topbar__back" id="dcls-auth-back-hall" title="Quay về Sảnh Chính Bảo Tàng & Học Tập">' +
          SVG_BACK_HALL +
          '<span>Quay về Sảnh Chính</span>' +
        '</a>' +
        '<div class="dcls-auth-topbar__crest" aria-hidden="true">' +
          SVG_DONG_SON_SUN +
          '<span>Dấu Chân Lịch Sử · Cổng Báo Danh</span>' +
        '</div>' +
        '<div class="dcls-auth-topbar__actions site-header__right">' +
          '<button type="button" class="dcls-auth-theme-btn btn-theme-toggle" id="dcls-auth-theme-toggle">' +
            '<span class="theme-toggle-icon" aria-hidden="true">' + SVG_DONG_SON_SUN + '</span>' +
            '<span class="theme-toggle-text">Trúc Thư</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    document.body.insertBefore(header, document.body.firstChild);

    // Nếu site-account.js đã chạy trước đó và gắn .site-account-widget vào .page-title,
    // chuyển widget lên thanh đầu trang để bố cục gọn gàng tuyệt đối.
    var misplacedAccount = document.querySelector('.page-title > .site-account-widget');
    var actionsHost = header.querySelector('.dcls-auth-topbar__actions');
    if (misplacedAccount && actionsHost) {
      actionsHost.appendChild(misplacedAccount);
    }

    var toggleBtn = document.getElementById('dcls-auth-theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        if (typeof window.toggleDclsTheme === 'function') {
          window.toggleDclsTheme();
        } else {
          var next = getActiveTheme() === 'truc-thu' ? 'dark' : 'truc-thu';
          applyLocalThemeFallback(next, true);
        }
        syncThemeToggleButtons();
      });
    }

    syncThemeToggleButtons();
  }

  // ==========================================================================
  // 3. TIÊM BẢNG ĐẶC QUYỀN HỌC GIẢ & TƯỚNG QUÂN ĐẠI VIỆT — T0238–T0240
  // ==========================================================================
  function injectShowcasePanel() {
    if (document.getElementById('dcls-auth-showcase')) return;
    var container = document.querySelector('.container');
    if (!container) return;

    var showcase = document.createElement('aside');
    showcase.className = 'dcls-auth-showcase';
    showcase.id = 'dcls-auth-showcase';
    showcase.setAttribute('aria-label', 'Đặc quyền Học giả và Tướng quân Đại Việt');

    showcase.innerHTML =
      '<div class="dcls-auth-showcase__header">' +
        '<span class="dcls-auth-showcase__kicker">' +
          SVG_DONG_SON_SUN +
          '<span>Đặc Quyền Học Giả &amp; Tướng Quân Đại Việt</span>' +
        '</span>' +
        '<h2 class="dcls-auth-showcase__heading">Một Thẻ Bài — Khai Mở Trọn Vẹn Cõi Sử Việt</h2>' +
        '<p class="dcls-auth-showcase__lead">' +
          'Liên kết hồ sơ để lưu giữ hành trình khảo cứu, luyện thi chuyên sâu và cầm quân trên sa bàn xuyên suốt mọi thiết bị.' +
        '</p>' +
      '</div>' +
      '<ul class="dcls-auth-privileges">' +
        '<li class="dcls-auth-privilege">' +
          '<span class="dcls-auth-privilege__icon" aria-hidden="true">' + SVG_SCROLL_EXAM + '</span>' +
          '<div class="dcls-auth-privilege__body">' +
            '<div class="dcls-auth-privilege__title">' +
              '<span>Đồng bộ tiến độ 47+ đề thi</span>' +
              '<span class="dcls-auth-privilege__badge">47+ đề</span>' +
            '</div>' +
            '<p class="dcls-auth-privilege__desc">' +
              'Lưu trọn lịch sử khảo thí tại Thao Trường, biểu đồ năng lực theo triều đại và sổ tay câu sai để ôn luyện trúng đích.' +
            '</p>' +
          '</div>' +
        '</li>' +
        '<li class="dcls-auth-privilege">' +
          '<span class="dcls-auth-privilege__icon" aria-hidden="true">' + SVG_CROWN_PODIUM + '</span>' +
          '<div class="dcls-auth-privilege__body">' +
            '<div class="dcls-auth-privilege__title">' +
              '<span>Bảng Vàng Danh Tướng</span>' +
              '<span class="dcls-auth-privilege__badge">Khoa bảng</span>' +
            '</div>' +
            '<p class="dcls-auth-privilege__desc">' +
              'Ghi danh tranh tài trên Bảng Vàng toàn quốc, duy trì chuỗi ngày hiếu học và nhận Sắc Phong Vinh Danh.' +
            '</p>' +
          '</div>' +
        '</li>' +
        '<li class="dcls-auth-privilege">' +
          '<span class="dcls-auth-privilege__icon" aria-hidden="true">' + SVG_CAMPAIGN_3D + '</span>' +
          '<div class="dcls-auth-privilege__body">' +
            '<div class="dcls-auth-privilege__title">' +
              '<span>Lưu chiến dịch 3D</span>' +
              '<span class="dcls-auth-privilege__badge">Sa bàn 3D</span>' +
            '</div>' +
            '<p class="dcls-auth-privilege__desc">' +
              'Bảo toàn thế trận thủy chiến Bạch Đằng 938, phòng tuyến Như Nguyệt, sổ tay bảo tàng và dấu ấn thưởng lãm Quốc Bảo 3D.' +
            '</p>' +
          '</div>' +
        '</li>' +
        '<li class="dcls-auth-privilege">' +
          '<span class="dcls-auth-privilege__icon" aria-hidden="true">' + SVG_FORUM_EDICT + '</span>' +
          '<div class="dcls-auth-privilege__body">' +
            '<div class="dcls-auth-privilege__title">' +
              '<span>Đàm luận Quần Anh Hội</span>' +
              '<span class="dcls-auth-privilege__badge">Cộng đồng</span>' +
            '</div>' +
            '<p class="dcls-auth-privilege__desc">' +
              'Đăng luận đề khảo cứu, bình giải sử liệu và đàm đạo mưu lược cùng cộng đồng học giả yêu sử Việt.' +
            '</p>' +
          '</div>' +
        '</li>' +
      '</ul>' +
      '<div class="dcls-auth-stats" aria-label="Thống kê hệ sinh thái học liệu">' +
        '<div class="dcls-auth-stat">' +
          '<span class="dcls-auth-stat__value">47+</span>' +
          '<span class="dcls-auth-stat__label">Đề khảo thí chuẩn</span>' +
        '</div>' +
        '<div class="dcls-auth-stat">' +
          '<span class="dcls-auth-stat__value">3D</span>' +
          '<span class="dcls-auth-stat__label">Sa bàn &amp; Quốc bảo</span>' +
        '</div>' +
        '<div class="dcls-auth-stat">' +
          '<span class="dcls-auth-stat__value">4.000</span>' +
          '<span class="dcls-auth-stat__label">Năm văn hiến</span>' +
        '</div>' +
      '</div>';

    var pageTitle = container.querySelector('.page-title');
    if (pageTitle && pageTitle.nextSibling) {
      container.insertBefore(showcase, pageTitle.nextSibling);
    } else {
      container.appendChild(showcase);
    }
  }

  // ==========================================================================
  // 4. THAY ICON MẮT MẬT KHẨU BẰNG SVG SẮC NÉT & TINH CHỈNH ICON UI — T0244
  // ==========================================================================
  function renderPasswordEyeState(btn, isRevealed) {
    if (!btn) return;
    btn.innerHTML = isRevealed ? SVG_EYE_OFF : SVG_EYE_OPEN;
    btn.setAttribute('aria-pressed', isRevealed ? 'true' : 'false');
    btn.setAttribute('aria-label', isRevealed ? 'Ẩn mật lệnh' : 'Hiện mật lệnh');
    btn.title = isRevealed ? 'Ẩn mật khẩu' : 'Hiện mật khẩu';
  }

  function upgradePasswordTogglesAndIcons() {
    // Khởi tạo SVG con mắt sắc nét cho toàn bộ nút mật khẩu
    document.querySelectorAll('.btn-toggle-password').forEach(function (btn) {
      var wrap = btn.closest('.password-input-wrap');
      var input = wrap ? wrap.querySelector('input') : null;
      var isRevealed = Boolean(input && input.type === 'text');
      renderPasswordEyeState(btn, isRevealed);
    });

    // Ghi đè hàm toàn cục toggleHienThiMatKhau nhưng bảo toàn 100% chữ ký (inputId, btn)
    window.toggleHienThiMatKhau = function (inputId, btn) {
      var input = document.getElementById(inputId);
      if (!input) return;
      var nextReveal = input.type === 'password';
      input.type = nextReveal ? 'text' : 'password';
      renderPasswordEyeState(btn, nextReveal);
    };

    // Nâng cấp icon sắc nét cho phụ đề tiêu đề, các nút Tab và link chân trang
    // (TUYỆT ĐỐI không chạm #btn-dang-nhap / #btn-dang-ky để tương thích batDauChoFirebase)
    var subTitle = document.querySelector('.page-title__sub');
    if (subTitle && !subTitle.dataset.dclsEnhanced) {
      subTitle.dataset.dclsEnhanced = '1';
      subTitle.innerHTML = SVG_CROSSED_SWORDS + '<span>Báo Danh Nhập Ngũ · Cổng Học Giả</span>';
    }

    var loginTab = document.querySelector('.tab-btn[data-tab="dang-nhap"]');
    if (loginTab && !loginTab.dataset.dclsEnhanced) {
      loginTab.dataset.dclsEnhanced = '1';
      loginTab.innerHTML = SVG_TAB_LOGIN + '<span>Đăng Nhập</span>';
    }

    var regTab = document.querySelector('.tab-btn[data-tab="dang-ky"]');
    if (regTab && !regTab.dataset.dclsEnhanced) {
      regTab.dataset.dclsEnhanced = '1';
      regTab.innerHTML = SVG_TAB_REGISTER + '<span>Ghi Danh</span>';
    }

    var backLinkAnchor = document.querySelector('.back-link a');
    if (backLinkAnchor && !backLinkAnchor.dataset.dclsEnhanced) {
      backLinkAnchor.dataset.dclsEnhanced = '1';
      backLinkAnchor.innerHTML =
        SVG_IMPERIAL_GATE +
        '<span>Quay về Cổng Khởi Đầu Dấu Chân Lịch Sử</span>';
    }

    // Bảo vệ SVG logo Google bên trong #btn-google nếu batDauChoFirebase đặt lại textContent
    var btnGoogle = document.getElementById('btn-google');
    if (btnGoogle && typeof MutationObserver !== 'undefined') {
      var googleObserver = new MutationObserver(function () {
        if (!btnGoogle.classList.contains('loading') && !btnGoogle.querySelector('.google-icon')) {
          var label = (btnGoogle.textContent || '').trim() || 'Đăng nhập bằng Google';
          btnGoogle.innerHTML = SVG_GOOGLE_LOGO + ' ' + label;
        }
      });
      googleObserver.observe(btnGoogle, { childList: true, attributes: true, attributeFilter: ['class'] });
    }
  }

  // ==========================================================================
  // 5. THANH ĐO ĐỘ MẠNH MẬT KHẨU 4 VẠCH TRỰC QUAN KHI GHI DANH — T0245
  // ==========================================================================
  function evaluatePasswordStrength(pwd) {
    if (!pwd) {
      return { level: 0, label: 'Nhập ít nhất 6 ký tự', scoreText: '0/4' };
    }
    if (pwd.length < 6) {
      return { level: 1, label: 'Quá ngắn · Cần tối thiểu 6 ký tự', scoreText: '1/4' };
    }

    var hasLower = /[a-z]/.test(pwd);
    var hasUpper = /[A-Z]/.test(pwd);
    var hasDigit = /\d/.test(pwd);
    var hasSymbol = /[^A-Za-z0-9]/.test(pwd);
    var variety = (hasLower ? 1 : 0) + (hasUpper ? 1 : 0) + (hasDigit ? 1 : 0) + (hasSymbol ? 1 : 0);

    var points = 1;
    if (pwd.length >= 8) points += 1;
    if (pwd.length >= 11) points += 1;
    if (variety >= 2) points += 1;
    if (variety >= 3) points += 1;

    var level = Math.min(4, Math.max(1, points - 1));
    if (pwd.length >= 6 && variety === 1 && pwd.length < 8) {
      level = 1;
    }

    var labels = {
      1: 'Mật lệnh yếu · Nên kết hợp chữ hoa và chữ số',
      2: 'Trung bình · Thêm ký tự đặc biệt để kiên cố hơn',
      3: 'Khá mạnh · Phòng tuyến bảo mật vững vàng',
      4: 'Tuyệt mật · Thành trì bất khả xâm phạm'
    };

    return {
      level: level,
      label: labels[level] || labels[1],
      scoreText: level + '/4'
    };
  }

  function injectPasswordStrengthMeter() {
    var regPwd = document.getElementById('reg-password');
    var regConfirm = document.getElementById('reg-password-confirm');
    if (!regPwd || document.getElementById('dcls-pwd-strength')) return;

    var pwdWrap = regPwd.closest('.password-input-wrap') || regPwd;
    var meter = document.createElement('div');
    meter.className = 'dcls-pwd-meter';
    meter.id = 'dcls-pwd-strength';
    meter.setAttribute('data-strength', '0');
    meter.innerHTML =
      '<div class="dcls-pwd-meter__bars" role="progressbar" id="dcls-pwd-progressbar" ' +
        'aria-label="Độ mạnh mật lệnh" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0">' +
        '<span class="dcls-pwd-meter__bar" data-bar="1"></span>' +
        '<span class="dcls-pwd-meter__bar" data-bar="2"></span>' +
        '<span class="dcls-pwd-meter__bar" data-bar="3"></span>' +
        '<span class="dcls-pwd-meter__bar" data-bar="4"></span>' +
      '</div>' +
      '<div class="dcls-pwd-meter__meta">' +
        '<span class="dcls-pwd-meter__label" id="dcls-pwd-strength-label">Nhập ít nhất 6 ký tự</span>' +
        '<span class="dcls-pwd-meter__score" id="dcls-pwd-strength-score">0/4</span>' +
      '</div>';

    pwdWrap.insertAdjacentElement('afterend', meter);
    regPwd.setAttribute('aria-describedby', 'dcls-pwd-strength-label');

    // Chỉ báo khớp mật khẩu xác nhận trực quan
    var confirmHint = null;
    if (regConfirm) {
      var confirmWrap = regConfirm.closest('.password-input-wrap') || regConfirm;
      confirmHint = document.createElement('p');
      confirmHint.className = 'dcls-pwd-confirm-hint';
      confirmHint.id = 'dcls-pwd-confirm-hint';
      confirmHint.hidden = true;
      confirmWrap.insertAdjacentElement('afterend', confirmHint);
    }

    var barRole = document.getElementById('dcls-pwd-progressbar');
    var labelEl = document.getElementById('dcls-pwd-strength-label');
    var scoreEl = document.getElementById('dcls-pwd-strength-score');

    function updateMeterAndConfirm() {
      var val = regPwd.value || '';
      var res = evaluatePasswordStrength(val);
      meter.setAttribute('data-strength', String(res.level));
      if (barRole) barRole.setAttribute('aria-valuenow', String(res.level));
      if (labelEl) labelEl.textContent = res.label;
      if (scoreEl) scoreEl.textContent = res.scoreText;

      if (regConfirm && confirmHint) {
        var cVal = regConfirm.value || '';
        if (!cVal) {
          confirmHint.hidden = true;
          confirmHint.removeAttribute('data-match');
          confirmHint.textContent = '';
        } else if (cVal === val) {
          confirmHint.hidden = false;
          confirmHint.setAttribute('data-match', 'true');
          confirmHint.textContent = '✓ Mật lệnh xác nhận đã trùng khớp.';
        } else {
          confirmHint.hidden = false;
          confirmHint.setAttribute('data-match', 'false');
          confirmHint.textContent = 'Mật lệnh xác nhận chưa trùng khớp.';
        }
      }
    }

    regPwd.addEventListener('input', updateMeterAndConfirm);
    if (regConfirm) {
      regConfirm.addEventListener('input', updateMeterAndConfirm);
    }
    updateMeterAndConfirm();
  }

  // ==========================================================================
  // 6. CHUẨN HÓA ACCESSIBILITY CHO TABS & FORM INPUTS — T0246
  // ==========================================================================
  function enhanceTabsAndFormsA11y() {
    var msgBox = document.getElementById('message-box');
    if (msgBox) {
      msgBox.setAttribute('role', 'status');
      msgBox.setAttribute('aria-live', 'polite');
    }

    // Bổ sung thuộc tính chống sửa chính tả sai email & gợi ý phím Enter di động
    var loginEmail = document.getElementById('login-email');
    var loginPwd = document.getElementById('login-password');
    var regEmail = document.getElementById('reg-email');
    var regPwd = document.getElementById('reg-password');
    var regConfirm = document.getElementById('reg-password-confirm');

    [loginEmail, regEmail].forEach(function (el) {
      if (!el) return;
      el.setAttribute('spellcheck', 'false');
      el.setAttribute('autocapitalize', 'none');
      el.setAttribute('enterkeyhint', 'next');
    });
    if (loginPwd) loginPwd.setAttribute('enterkeyhint', 'done');
    if (regPwd) regPwd.setAttribute('enterkeyhint', 'next');
    if (regConfirm) regConfirm.setAttribute('enterkeyhint', 'done');

    // Đồng bộ aria-invalid="false" với :user-invalid theo chuẩn Modern Web Guidance
    var supportsUserInvalid =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('selector(:user-invalid)');
    var touchedMap = new WeakMap();
    var formInputs = document.querySelectorAll('.form-box input');

    function syncInputValidity(input) {
      if (!input || !input.matches) return;
      var isInvalid = false;
      if (supportsUserInvalid) {
        isInvalid = input.matches(':user-invalid');
      } else {
        var st = touchedMap.get(input);
        isInvalid = Boolean(st && st.blurred && st.dirty && input.validity && !input.validity.valid);
        input.classList.toggle('user-invalid-fallback', isInvalid);
      }
      input.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
    }

    formInputs.forEach(function (input) {
      input.setAttribute('aria-invalid', 'false');
      input.addEventListener('input', function () {
        var st = touchedMap.get(input) || { dirty: false, blurred: false };
        st.dirty = true;
        touchedMap.set(input, st);
        syncInputValidity(input);
      });
      input.addEventListener('blur', function () {
        var st = touchedMap.get(input) || { dirty: false, blurred: false };
        st.blurred = true;
        touchedMap.set(input, st);
        syncInputValidity(input);
      });
      input.addEventListener('invalid', function () {
        touchedMap.set(input, { dirty: true, blurred: true });
        input.classList.add('user-invalid-fallback');
        input.setAttribute('aria-invalid', 'true');
      });
    });

    // Chuẩn hóa WAI-ARIA Tablist & điều hướng phím mũi tên Trái/Phải
    var tabList = document.querySelector('.tabs');
    var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
    if (tabList && tabButtons.length) {
      tabList.setAttribute('role', 'tablist');
      tabList.setAttribute('aria-label', 'Chế độ xác thực tài khoản');

      tabButtons.forEach(function (btn) {
        var tabId = btn.getAttribute('data-tab');
        var btnId = 'tab-trigger-' + tabId;
        var panel = document.getElementById('tab-' + tabId);
        var isActive = btn.classList.contains('active');

        if (!btn.id) btn.id = btnId;
        btn.setAttribute('type', 'button');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
        if (panel) {
          btn.setAttribute('aria-controls', panel.id);
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', btn.id);
        }
      });

      tabList.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
        var currentIndex = tabButtons.indexOf(document.activeElement);
        if (currentIndex < 0) return;
        e.preventDefault();
        var nextIndex = currentIndex;
        if (e.key === 'Home') nextIndex = 0;
        else if (e.key === 'End') nextIndex = tabButtons.length - 1;
        else {
          var delta = e.key === 'ArrowRight' ? 1 : -1;
          nextIndex = (currentIndex + delta + tabButtons.length) % tabButtons.length;
        }
        var targetBtn = tabButtons[nextIndex];
        var targetTab = targetBtn && targetBtn.getAttribute('data-tab');
        if (targetTab && typeof window.chuyenTab === 'function') {
          window.chuyenTab(targetTab);
        }
        if (targetBtn) targetBtn.focus();
      });
    }

    // Bọc hàm chuyenTab hiện hữu để đồng bộ aria-selected & tabindex
    var originalChuyenTab = window.chuyenTab;
    if (typeof originalChuyenTab === 'function' && !originalChuyenTab.__dclsWrapped) {
      var wrappedChuyenTab = function (tabId) {
        originalChuyenTab(tabId);
        tabButtons.forEach(function (btn) {
          var active = btn.getAttribute('data-tab') === tabId;
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
          btn.setAttribute('tabindex', active ? '0' : '-1');
        });
      };
      wrappedChuyenTab.__dclsWrapped = true;
      window.chuyenTab = wrappedChuyenTab;
    }

    // Hỗ trợ mở thẳng tab Ghi Danh qua ?mode=register / ?tab=dang-ky / #dang-ky
    try {
      var params = new URLSearchParams(window.location.search || '');
      var requestedTab = params.get('tab') || params.get('mode') || (window.location.hash || '').replace('#', '');
      if (
        (requestedTab === 'dang-ky' || requestedTab === 'register' || requestedTab === 'signup') &&
        typeof window.chuyenTab === 'function'
      ) {
        window.chuyenTab('dang-ky');
      }
    } catch (_) {}
  }

  // ==========================================================================
  // 7. KHỞI CHẠY & ĐỒNG BỘ SỰ KIỆN ĐA TAB
  // ==========================================================================
  function initAuthPortal() {
    var activeTheme = detectInitialTheme();
    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', activeTheme === 'truc-thu');
      document.body.classList.toggle('theme-muc-co', activeTheme !== 'truc-thu');
    }

    injectTopbar();
    injectShowcasePanel();
    upgradePasswordTogglesAndIcons();
    injectPasswordStrengthMeter();
    enhanceTabsAndFormsA11y();
    syncThemeToggleButtons();
  }

  window.addEventListener('dcls-theme-change', function (e) {
    var nextTheme = e && e.detail ? e.detail.theme : null;
    syncThemeToggleButtons(nextTheme);
  });

  window.addEventListener('storage', function (e) {
    if (e && (e.key === THEME_STORAGE_KEY || e.key === LEGACY_QAH_KEY)) {
      var synced = normalizeTheme(e.newValue) || detectInitialTheme();
      if (typeof window.setDclsTheme === 'function' && synced !== getActiveTheme()) {
        document.documentElement.setAttribute('data-theme', synced);
        document.documentElement.style.colorScheme = synced === 'truc-thu' ? 'light' : 'dark';
        if (document.body) {
          document.body.classList.toggle('theme-truc-thu', synced === 'truc-thu');
          document.body.classList.toggle('theme-muc-co', synced !== 'truc-thu');
        }
      }
      syncThemeToggleButtons(synced);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuthPortal);
  } else {
    initAuthPortal();
  }
})();
