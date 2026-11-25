/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — TÀNG THƯ CÁC LOBBY & ENTERPRISE TOPBAR CONTROLLER
 * File        : ui-pages/tang-thu-cac-lobby.js
 * Agent ID    : A21 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Mục Chính   : 3 (Quản lý bởi Tổng Công Trình Sư LEAD-03)
 * Task Range  : T0421-T0441
 * Chức năng   :
 *   1. [T0421-T0426] Đảm bảo nạp Google Fonts chuẩn (Playfair Display,
 *      Be Vietnam Pro, JetBrains Mono) & đồng bộ chế độ kép Sơn Mài Tối
 *      (dark) / Trúc Thư Sáng (truc-thu) không chớp giao diện.
 *   2. [T0427-T0430] Nâng cấp Header thành Enterprise Topbar: tự động bổ sung
 *      nút Đổi giao diện Sáng/Tối (.btn-theme-toggle) và Tìm kiếm nhanh Ctrl+K
 *      (.dcls-cmd-trigger) nếu trên thanh chưa có; nâng cấp #progress tabular-nums.
 *   3. [T0431-T0434] Nâng cấp thanh tìm kiếm (#search / .search-wrap): hỗ trợ
 *      phím tắt `/`, nút xóa nhanh `×`, phím `Esc`, tìm kiếm tiếng Việt có dấu
 *      lẫn không dấu, kèm tô sáng từ khóa khớp chính xác.
 *   4. [T0435-T0437] Nâng cấp 3 thẻ Khối Lớp .grade-tabs (Lớp 10 · 11 · 12) với
 *      chỉ báo tiến độ lĩnh hội từng khối & điều hướng mũi tên chuẩn WAI-ARIA.
 *   5. [T0438-T0441] Bổ sung Bộ lọc trạng thái bài học (Tất cả / Chưa học /
 *      Đã lĩnh hội) trên .toolbar và Huy hiệu hoàn thành Ngọc Bích sắc nét
 *      (.ttc-jade-badge) trên từng bài học, bảo toàn 100% ID & logic gốc.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_TTC_LOBBY_READY__) return;
  window.__DCLS_TTC_LOBBY_READY__ = true;

  // Đánh dấu định danh trang sớm để CSS phân vùng chính xác trước khi render
  try {
    var pathLower = String((window.location && window.location.pathname) || '').toLowerCase();
    if (pathLower.indexOf('tang-thu-cac') !== -1 || document.getElementById('topics')) {
      document.documentElement.setAttribute('data-dcls-page', 'tang-thu-cac');
    }
  } catch (_) {}

  var COMPLETED_STORAGE_KEY = 'dcls_completedLessons';
  var THEME_STORAGE_KEY = 'dcls_theme';
  var GOOGLE_FONTS_HREF =
    'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&display=swap';

  var isMacPlatform = false;
  try {
    var plat =
      (navigator.userAgentData && navigator.userAgentData.platform) ||
      navigator.platform ||
      navigator.userAgent ||
      '';
    isMacPlatform = /Mac|iPhone|iPad|iPod/i.test(plat);
  } catch (_) {}
  var CMD_SHORTCUT_LABEL = isMacPlatform ? '⌘K' : 'Ctrl K';

  // Thông tin mô tả chuẩn chương trình Lịch sử THPT 3 khối 10 · 11 · 12
  var GRADE_METADATA = {
    10: {
      title: 'LỚP 10',
      seal: '10',
      era: 'Văn minh Thế giới & Cổ – Trung đại Việt Nam'
    },
    11: {
      title: 'LỚP 11',
      seal: '11',
      era: 'Cận – Hiện đại, Cải cách & Chủ quyền Biển Đông'
    },
    12: {
      title: 'LỚP 12',
      seal: '12',
      era: 'Thế giới Hiện đại, ASEAN, Kháng chiến & Đổi mới'
    }
  };

  // Biểu tượng SVG sắc nét chuẩn Đông Sơn / Cung Đình
  var SVG_SEARCH =
    '<svg class="ttc-inline-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="11" cy="11" r="7"></circle>' +
    '<path d="m20 20-3.6-3.6"></path>' +
    '</svg>';

  var SVG_CMD_SEARCH =
    '<svg class="dcls-cmd-trigger__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="11" cy="11" r="7"></circle>' +
    '<path d="m20 20-3.5-3.5"></path>' +
    '</svg>';

  var SVG_SCROLL_BOOK =
    '<svg class="ttc-inline-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"></path>' +
    '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"></path>' +
    '<path d="M6.5 7.25v9.5M17.5 7.25v9.5"></path>' +
    '<path d="M9.5 10.5h5M9.5 13.5h5"></path>' +
    '</svg>';

  var SVG_CHEVRON_DOWN =
    '<svg class="ttc-inline-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="m6 9 6 6 6-6"></path>' +
    '</svg>';

  var SVG_JADE_CHECK =
    '<svg class="ttc-jade-badge__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M20 6.5 9.5 17 4.5 12"></path>' +
    '</svg>';

  var SVG_SUN_DONGSON =
    '<svg class="dcls-theme-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="12" r="3.4" fill="currentColor"/>' +
    '<circle cx="12" cy="12" r="6.2" stroke="currentColor" stroke-width="1.5"/>' +
    '<path d="M12 1.6L13.35 5.2H10.65L12 1.6ZM12 22.4L10.65 18.8H13.35L12 22.4ZM1.6 12L5.2 10.65V13.35L1.6 12ZM22.4 12L18.8 13.35V10.65L22.4 12ZM4.65 4.65L8.15 6.25L6.25 8.15L4.65 4.65ZM19.35 19.35L15.85 17.75L17.75 15.85L19.35 19.35ZM19.35 4.65L17.75 8.15L15.85 6.25L19.35 4.65ZM4.65 19.35L6.25 15.85L8.15 17.75L4.65 19.35Z" fill="currentColor"/>' +
    '</svg>';

  var SVG_MOON_LACQUER =
    '<svg class="dcls-theme-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
    '<path d="M20.35 14.45A8.4 8.4 0 0 1 9.55 3.65a8.45 8.45 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" fill="currentColor" fill-opacity="0.16"/>' +
    '<path d="M17.6 3.6L18.25 5.35L20 6L18.25 6.65L17.6 8.4L16.95 6.65L15.2 6L16.95 5.35L17.6 3.6Z" fill="currentColor"/>' +
    '</svg>';

  // Trạng thái nội bộ của Sảnh Tàng Thư Các
  var activeStatusFilter = 'all'; // 'all' | 'unread' | 'done'
  var allTopicsExpanded = false;
  var isInsideSetGrade = false;
  var searchClearBtn = null;
  var searchKbdHint = null;
  var pulseTimer = null;

  /* ========================================================================
     1. TIỆN ÍCH DỮ LIỆU, CHUẨN HÓA TIẾNG VIỆT & TÔ SÁNG TỪ KHÓA AN TOÀN
     ======================================================================== */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeVietnameseChar(ch) {
    return ch
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase();
  }

  function normalizeVietnameseText(str) {
    if (!str) return '';
    return String(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Tô sáng chuỗi con khớp tìm kiếm (hỗ trợ cả gõ không dấu lẫn có dấu tiếng Việt)
   * và đảm bảo escape HTML 100% chống XSS.
   */
  function highlightVietnameseMatch(rawText, rawQuery) {
    var text = String(rawText == null ? '' : rawText);
    var trimmedQuery = String(rawQuery == null ? '' : rawQuery).trim();
    if (!trimmedQuery || !text) {
      return escapeHtml(text);
    }

    var normQuery = normalizeVietnameseText(trimmedQuery);
    if (!normQuery) {
      return escapeHtml(text);
    }

    // Xây dựng ánh xạ vị trí ký tự từ chuỗi chuẩn hóa ngược về chuỗi gốc có dấu
    var normChars = [];
    var startMap = [];
    var endMap = [];
    var codePoints = Array.from(text);
    var utf16Offset = 0;

    for (var i = 0; i < codePoints.length; i++) {
      var cp = codePoints[i];
      var cpLen = cp.length;
      var normPiece = normalizeVietnameseChar(cp);
      for (var k = 0; k < normPiece.length; k++) {
        normChars.push(normPiece[k]);
        startMap.push(utf16Offset);
        endMap.push(utf16Offset + cpLen);
      }
      utf16Offset += cpLen;
    }

    var fullNorm = normChars.join('');
    var matchIdx = fullNorm.indexOf(normQuery);
    if (matchIdx === -1) {
      return escapeHtml(text);
    }

    var resultHtml = '';
    var cursorOrig = 0;
    var searchPos = 0;

    while (searchPos <= fullNorm.length - normQuery.length) {
      var foundAt = fullNorm.indexOf(normQuery, searchPos);
      if (foundAt === -1) break;

      var origStart = startMap[foundAt];
      var origEnd = endMap[foundAt + normQuery.length - 1];

      if (origStart >= cursorOrig && origEnd > origStart) {
        resultHtml += escapeHtml(text.slice(cursorOrig, origStart));
        resultHtml += '<mark class="ttc-highlight">' + escapeHtml(text.slice(origStart, origEnd)) + '</mark>';
        cursorOrig = origEnd;
      }

      searchPos = foundAt + normQuery.length;
    }

    resultHtml += escapeHtml(text.slice(cursorOrig));
    return resultHtml;
  }

  function getCurriculumSafe() {
    try {
      if (typeof curriculumData !== 'undefined' && curriculumData) {
        return curriculumData;
      }
    } catch (_) {}
    return window.curriculumData || null;
  }

  function getLessonDetailMapSafe() {
    try {
      if (typeof DU_LIEU_BAI_HOC !== 'undefined' && DU_LIEU_BAI_HOC) {
        return DU_LIEU_BAI_HOC;
      }
    } catch (_) {}
    return window.DU_LIEU_BAI_HOC || {};
  }

  function getCompletedListSafe() {
    if (typeof window.getCompleted === 'function') {
      try {
        var list = window.getCompleted();
        if (Array.isArray(list)) return list;
      } catch (_) {}
    }
    try {
      var parsed = JSON.parse(localStorage.getItem(COMPLETED_STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function getActiveGradeSafe() {
    var activeTab = document.querySelector('#tabs .tab.active, .grade-tabs .tab.active');
    if (activeTab && activeTab.dataset && activeTab.dataset.grade) {
      var g = parseInt(activeTab.dataset.grade, 10);
      if (g === 10 || g === 11 || g === 12) return g;
    }
    try {
      if (typeof currentGrade === 'number' && (currentGrade === 10 || currentGrade === 11 || currentGrade === 12)) {
        return currentGrade;
      }
    } catch (_) {}
    return 10;
  }

  function syncGlobalAllOpenFlag(val) {
    allTopicsExpanded = Boolean(val);
    try {
      if (typeof allOpen !== 'undefined') {
        allOpen = allTopicsExpanded; // eslint-disable-line no-undef
      }
    } catch (_) {}
  }

  /* ========================================================================
     2. ĐẢM BẢO GOOGLE FONTS & HỆ GIAO DIỆN KÉP SÁNG / TỐI [T0421-T0426]
     ======================================================================== */
  function ensureGoogleFontsLoaded() {
    if (!document.head) return;
    var links = document.head.querySelectorAll('link[rel="stylesheet"][href*="fonts.googleapis.com"]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      if (
        href.indexOf('Playfair+Display') !== -1 &&
        href.indexOf('Be+Vietnam+Pro') !== -1 &&
        href.indexOf('JetBrains+Mono') !== -1
      ) {
        return;
      }
    }
    var fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = GOOGLE_FONTS_HREF;
    fontLink.setAttribute('data-dcls-ttc-fonts', 'true');
    document.head.appendChild(fontLink);
  }

  function resolveCurrentTheme() {
    if (typeof window.getDclsTheme === 'function') {
      return window.getDclsTheme();
    }
    var attr = (document.documentElement.getAttribute('data-theme') || '').toLowerCase();
    if (attr === 'truc-thu' || attr === 'light') return 'truc-thu';
    if (document.body && document.body.classList.contains('theme-truc-thu')) return 'truc-thu';
    return 'dark';
  }

  function syncFallbackThemeButtons() {
    var actualTheme = resolveCurrentTheme();
    var isTrucThu = actualTheme === 'truc-thu';
    var buttons = document.querySelectorAll('.btn-theme-toggle');
    buttons.forEach(function (btn) {
      var iconEl = btn.querySelector('.theme-toggle-icon');
      var textEl = btn.querySelector('.theme-toggle-text');
      if (iconEl) {
        iconEl.setAttribute('aria-hidden', 'true');
        if (!iconEl.querySelector('svg')) {
          iconEl.innerHTML = isTrucThu ? SVG_MOON_LACQUER : SVG_SUN_DONGSON;
        }
      }
      if (textEl) {
        textEl.textContent = isTrucThu ? 'Mực Cổ' : 'Trúc Thư';
      }
      var label = isTrucThu
        ? 'Chuyển sang giao diện Sơn Mài / Mực Cổ (Tối)'
        : 'Chuyển sang giao diện Trúc Thư / Giấy Điệp (Sáng)';
      btn.setAttribute('data-theme-state', actualTheme);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-label', label);
    });
  }

  function installFallbackThemeApiIfNeeded() {
    if (typeof window.toggleDclsTheme === 'function') {
      return;
    }

    var saved = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY);
    } catch (_) {}

    var initial = saved === 'truc-thu' || saved === 'light' ? 'truc-thu' : 'dark';
    if (!saved) {
      try {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
          initial = 'truc-thu';
        }
      } catch (_) {}
    }

    window.getDclsTheme = function () {
      var attr = document.documentElement.getAttribute('data-theme');
      return attr === 'truc-thu' || attr === 'light' ? 'truc-thu' : 'dark';
    };

    window.setDclsTheme = function (themeName) {
      var next = themeName === 'truc-thu' || themeName === 'light' ? 'truc-thu' : 'dark';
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
      syncFallbackThemeButtons();
      window.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: next } }));
    };

    window.toggleDclsTheme = function () {
      var next = window.getDclsTheme() === 'truc-thu' ? 'dark' : 'truc-thu';
      window.setDclsTheme(next);
    };

    window.setDclsTheme(initial);
  }

  /* ========================================================================
     3. NÂNG CẤP HEADER CHUẨN ENTERPRISE TOPBAR [T0427-T0430]
        - Bổ sung .btn-theme-toggle và nút Tìm kiếm nhanh Ctrl+K nếu chưa có
     ======================================================================== */
  function focusLocalSearchWithPulse() {
    var searchEl = document.getElementById('search');
    var wrapEl = document.querySelector('.search-wrap');
    if (!searchEl) return;

    try {
      var rect = searchEl.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        searchEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch (_) {}

    searchEl.focus({ preventScroll: true });
    if (searchEl.value && typeof searchEl.select === 'function') {
      searchEl.select();
    }
    syncSearchAccessories();

    if (wrapEl) {
      wrapEl.classList.add('is-spotlight-pulse');
      if (pulseTimer) clearTimeout(pulseTimer);
      pulseTimer = setTimeout(function () {
        wrapEl.classList.remove('is-spotlight-pulse');
      }, 950);
    }
  }

  function enhanceHeaderTopbar() {
    var headerRight = document.querySelector('.header-right');
    if (headerRight) {
      // 1. Bổ sung nút Đổi giao diện Sáng/Tối (.btn-theme-toggle) nếu chưa có
      var themeBtn = headerRight.querySelector('.btn-theme-toggle');
      if (!themeBtn) {
        themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.className = 'btn-theme-toggle';
        themeBtn.innerHTML =
          '<span class="theme-toggle-icon" aria-hidden="true"></span>' +
          '<span class="theme-toggle-text">Trúc Thư</span>';
        themeBtn.addEventListener('click', function () {
          if (typeof window.toggleDclsTheme === 'function') {
            window.toggleDclsTheme();
          }
        });
        headerRight.insertBefore(themeBtn, headerRight.firstChild);
      }

      // 2. Bổ sung nút Tìm kiếm nhanh Ctrl+K (.dcls-cmd-trigger) nếu trên thanh chưa có
      var existingCmdTrigger = document.querySelector(
        '[data-dcls-cmd-trigger], .dcls-cmd-trigger, .btn-cmd-palette, #btn-cmd-palette'
      );
      if (!existingCmdTrigger) {
        var cmdBtn = document.createElement('button');
        cmdBtn.type = 'button';
        cmdBtn.id = 'btn-cmd-palette';
        cmdBtn.className = 'dcls-cmd-trigger ttc-topbar-cmd-btn';
        cmdBtn.setAttribute('data-dcls-cmd-trigger', 'true');
        cmdBtn.setAttribute('aria-haspopup', 'dialog');
        cmdBtn.setAttribute('aria-controls', 'dcls-cmd-palette');
        cmdBtn.setAttribute('aria-label', 'Tìm kiếm nhanh & Bảng lệnh (' + CMD_SHORTCUT_LABEL + ')');
        cmdBtn.setAttribute('title', 'Tìm kiếm nhanh toàn hệ thống (' + CMD_SHORTCUT_LABEL + ')');
        cmdBtn.innerHTML =
          SVG_CMD_SEARCH +
          '<span class="dcls-cmd-trigger__label">Tìm nhanh</span>' +
          '<kbd class="dcls-cmd-trigger__kbd" aria-hidden="true">' +
          escapeHtml(CMD_SHORTCUT_LABEL) +
          '</kbd>';

        cmdBtn.addEventListener('click', function (e) {
          // Nếu app-shell.js đã nạp, nhường quyền cho Global Command Palette xử lý
          if (typeof window.openDclsCommandPalette === 'function') {
            return;
          }
          e.preventDefault();
          focusLocalSearchWithPulse();
        });

        headerRight.insertBefore(cmdBtn, headerRight.firstChild);
      }

      // Chuẩn hóa type="button" cho nút nhạc nền tránh submit ngoài ý muốn
      var musicBtn = document.getElementById('btn-music');
      if (musicBtn && !musicBtn.getAttribute('type')) {
        musicBtn.setAttribute('type', 'button');
      }
    }

    // Nhãn Eyebrow định danh Tàng Thư Các phía trên H1
    var headerCenter = document.querySelector('.header-center');
    var headingEl = headerCenter ? headerCenter.querySelector('h1') : null;
    if (headerCenter && headingEl && !headerCenter.querySelector('.ttc-hero-eyebrow')) {
      var eyebrow = document.createElement('div');
      eyebrow.className = 'ttc-hero-eyebrow';
      eyebrow.innerHTML = '<span aria-hidden="true">❖</span> Điển Tịch Quốc Sử · THPT Chuẩn Mới';
      headerCenter.insertBefore(eyebrow, headingEl);
    }

    syncFallbackThemeButtons();
  }

  /* ========================================================================
     4. NÂNG CẤP THANH TÌM KIẾM (#search): PHÍM TẮT `/` & NÚT XÓA `×` [T0431-T0434]
     ======================================================================== */
  function syncSearchAccessories() {
    var searchEl = document.getElementById('search');
    if (!searchEl) return;
    var hasQuery = searchEl.value.length > 0;
    var isFocused = document.activeElement === searchEl;

    if (searchClearBtn) {
      searchClearBtn.hidden = !hasQuery;
    }
    if (searchKbdHint) {
      searchKbdHint.hidden = hasQuery || isFocused;
    }
  }

  function clearSearchInputAndFocus() {
    var searchEl = document.getElementById('search');
    if (!searchEl) return;
    searchEl.value = '';
    syncSearchAccessories();
    if (typeof window.render === 'function') {
      window.render();
    }
    searchEl.focus();
  }

  function enhanceSearchBar() {
    var searchWrap = document.querySelector('.search-wrap');
    var searchEl = document.getElementById('search');
    if (!searchWrap || !searchEl) return;

    searchEl.setAttribute('autocomplete', 'off');
    searchEl.setAttribute('spellcheck', 'false');
    if (!searchEl.getAttribute('aria-label')) {
      searchEl.setAttribute(
        'aria-label',
        'Tìm tên bài học, khái niệm hoặc chủ đề lịch sử (nhấn phím / để tìm nhanh)'
      );
    }

    if (!searchWrap.querySelector('.ttc-search-icon')) {
      var iconSpan = document.createElement('span');
      iconSpan.className = 'ttc-search-icon';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.innerHTML = SVG_SEARCH;
      searchWrap.insertBefore(iconSpan, searchEl);
    }

    var actionsWrap = searchWrap.querySelector('.ttc-search-actions');
    if (!actionsWrap) {
      actionsWrap = document.createElement('div');
      actionsWrap.className = 'ttc-search-actions';

      searchKbdHint = document.createElement('kbd');
      searchKbdHint.className = 'ttc-search-kbd';
      searchKbdHint.id = 'ttc-search-kbd';
      searchKbdHint.setAttribute('aria-hidden', 'true');
      searchKbdHint.title = 'Nhấn phím / để tìm kiếm nhanh';
      searchKbdHint.textContent = '/';

      searchClearBtn = document.createElement('button');
      searchClearBtn.type = 'button';
      searchClearBtn.className = 'ttc-search-clear';
      searchClearBtn.id = 'ttc-search-clear';
      searchClearBtn.setAttribute('aria-label', 'Xóa nhanh từ khóa tìm kiếm');
      searchClearBtn.setAttribute('title', 'Xóa nhanh từ khóa (Esc)');
      searchClearBtn.hidden = true;
      searchClearBtn.textContent = '×';

      searchClearBtn.addEventListener('click', function (e) {
        e.preventDefault();
        clearSearchInputAndFocus();
      });

      actionsWrap.appendChild(searchKbdHint);
      actionsWrap.appendChild(searchClearBtn);
      searchWrap.appendChild(actionsWrap);
    } else {
      searchKbdHint = actionsWrap.querySelector('.ttc-search-kbd');
      searchClearBtn = actionsWrap.querySelector('.ttc-search-clear');
    }

    searchEl.addEventListener('focus', syncSearchAccessories);
    searchEl.addEventListener('blur', syncSearchAccessories);
    searchEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (searchEl.value.length > 0) {
          e.preventDefault();
          e.stopPropagation();
          clearSearchInputAndFocus();
        } else {
          searchEl.blur();
          syncSearchAccessories();
        }
      }
    });

    syncSearchAccessories();
  }

  function isTypingInEditableElement(target) {
    if (!target || target.nodeType !== 1) return false;
    var tag = (target.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (target.isContentEditable) return true;
    return false;
  }

  function hasBlockingOverlayOpen() {
    var lessonModal = document.getElementById('modal');
    if (lessonModal && lessonModal.classList.contains('active')) return true;
    if (document.querySelector('dialog[open]')) return true;
    return false;
  }

  function bindGlobalKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
      // 1. Dự phòng Ctrl+K / Cmd+K khi chạy độc lập chưa nạp app-shell.js
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && String(e.key).toLowerCase() === 'k') {
        if (typeof window.openDclsCommandPalette !== 'function' && !document.getElementById('dcls-cmd-palette')) {
          e.preventDefault();
          focusLocalSearchWithPulse();
        }
        return;
      }

      // 2. Phím tắt `/` chuyển tiêu điểm ngay vào thanh tìm kiếm #search
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (isTypingInEditableElement(e.target) || hasBlockingOverlayOpen()) {
          return;
        }
        var searchEl = document.getElementById('search');
        if (searchEl) {
          e.preventDefault();
          focusLocalSearchWithPulse();
        }
      }
    });
  }

  /* ========================================================================
     5. NÂNG CẤP .toolbar & BỘ LỌC TRẠNG THÁI BÀI HỌC [T0438-T0439]
        (Tất cả / Chưa học / Đã lĩnh hội)
     ======================================================================== */
  function setStatusFilter(nextFilter) {
    var valid = nextFilter === 'unread' || nextFilter === 'done' ? nextFilter : 'all';
    activeStatusFilter = valid;

    var filterBtns = document.querySelectorAll('.ttc-filter-btn[data-status-filter]');
    filterBtns.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-status-filter') === valid;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    if (typeof window.render === 'function') {
      window.render();
    }
  }

  function updateStatusFilterCounters(countAll, countUnread, countDone) {
    var elAll = document.getElementById('ttc-count-all');
    var elUnread = document.getElementById('ttc-count-unread');
    var elDone = document.getElementById('ttc-count-done');
    if (elAll) elAll.textContent = String(countAll);
    if (elUnread) elUnread.textContent = String(countUnread);
    if (elDone) elDone.textContent = String(countDone);
  }

  function enhanceToolbarAndFilters() {
    var toolbar = document.querySelector('.toolbar');
    var toggleAllBtn = document.getElementById('toggle-all');
    if (!toolbar || !toggleAllBtn) return;

    toggleAllBtn.setAttribute('type', 'button');
    toggleAllBtn.setAttribute('aria-pressed', allTopicsExpanded ? 'true' : 'false');

    var actionsWrap = toolbar.querySelector('.ttc-toolbar-actions');
    if (!actionsWrap) {
      actionsWrap = document.createElement('div');
      actionsWrap.className = 'ttc-toolbar-actions';

      var filterGroup = document.createElement('div');
      filterGroup.className = 'ttc-status-filters';
      filterGroup.id = 'ttc-status-filters';
      filterGroup.setAttribute('role', 'group');
      filterGroup.setAttribute('aria-label', 'Lọc bài học theo trạng thái lĩnh hội');

      filterGroup.innerHTML =
        '<button type="button" class="ttc-filter-btn is-active" data-status-filter="all" aria-pressed="true">' +
        '<span>Tất cả</span><span class="ttc-filter-count" id="ttc-count-all">0</span>' +
        '</button>' +
        '<button type="button" class="ttc-filter-btn" data-status-filter="unread" aria-pressed="false">' +
        '<span>Chưa học</span><span class="ttc-filter-count" id="ttc-count-unread">0</span>' +
        '</button>' +
        '<button type="button" class="ttc-filter-btn" data-status-filter="done" aria-pressed="false">' +
        '<span>Đã lĩnh hội</span><span class="ttc-filter-count" id="ttc-count-done">0</span>' +
        '</button>';

      filterGroup.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest && e.target.closest('.ttc-filter-btn[data-status-filter]');
        if (!btn) return;
        setStatusFilter(btn.getAttribute('data-status-filter') || 'all');
      });

      actionsWrap.appendChild(filterGroup);
      actionsWrap.appendChild(toggleAllBtn);
      toolbar.appendChild(actionsWrap);
    }

    // Đồng bộ nút Mở rộng / Thu gọn tất cả với aria-expanded trên từng .topic-head
    toggleAllBtn.onclick = function () {
      syncGlobalAllOpenFlag(!allTopicsExpanded);
      toggleAllBtn.setAttribute('aria-pressed', allTopicsExpanded ? 'true' : 'false');
      var topicCards = document.querySelectorAll('#topics .topic');
      topicCards.forEach(function (card) {
        card.classList.toggle('open', allTopicsExpanded);
        var head = card.querySelector('.topic-head');
        if (head) {
          head.setAttribute('aria-expanded', allTopicsExpanded ? 'true' : 'false');
        }
      });
    };
  }

  /* ========================================================================
     6. NÂNG CẤP 3 THẺ .grade-tabs (LỚP 10 · 11 · 12) & #progress [T0435-T0437]
     ======================================================================== */
  function enhanceTabsKeyboardNavigation() {
    var tabsContainer = document.getElementById('tabs');
    if (!tabsContainer || tabsContainer.dataset.ttcA11yBound === 'true') return;

    tabsContainer.dataset.ttcA11yBound = 'true';
    tabsContainer.setAttribute('role', 'tablist');
    tabsContainer.setAttribute('aria-label', 'Chọn khối lớp Lịch sử THPT (Lớp 10, 11, 12)');

    tabsContainer.addEventListener('keydown', function (e) {
      var tabs = Array.prototype.slice.call(tabsContainer.querySelectorAll('.tab[data-grade]'));
      if (!tabs.length) return;
      var currentIdx = tabs.indexOf(document.activeElement);
      if (currentIdx === -1) return;

      var nextIdx = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (currentIdx + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = tabs.length - 1;
      }

      if (nextIdx !== -1) {
        e.preventDefault();
        var targetTab = tabs[nextIdx];
        targetTab.focus();
        var nextGrade = parseInt(targetTab.dataset.grade, 10);
        if ((nextGrade === 10 || nextGrade === 11 || nextGrade === 12) && typeof window.setGrade === 'function') {
          window.setGrade(nextGrade);
        }
      }
    });
  }

  function syncTabAriaStates(activeGrade) {
    var tabs = document.querySelectorAll('#tabs .tab[data-grade], .grade-tabs .tab[data-grade]');
    tabs.forEach(function (tab) {
      var g = parseInt(tab.dataset.grade, 10);
      var isSelected = g === activeGrade;
      tab.setAttribute('type', 'button');
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.classList.toggle('active', isSelected);
    });
  }

  function lobbyUpdateProgress() {
    var curriculum = getCurriculumSafe();
    if (!curriculum) return;

    var doneList = getCompletedListSafe();
    var doneSet = new Set(doneList);
    var totalCount = 0;
    var validDoneCount = 0;
    var activeGrade = getActiveGradeSafe();

    [10, 11, 12].forEach(function (g) {
      var groups = curriculum[g] || [];
      var gradeTotal = 0;
      var gradeDone = 0;

      groups.forEach(function (entry, topicIdx) {
        var lessons = (entry && entry[1]) || [];
        lessons.forEach(function (_, lessonIdx) {
          var lessonId = 'k' + g + '-' + topicIdx + '-' + lessonIdx;
          gradeTotal += 1;
          totalCount += 1;
          if (doneSet.has(lessonId)) {
            gradeDone += 1;
            validDoneCount += 1;
          }
        });
      });

      var tab = document.querySelector('[data-grade="' + g + '"]');
      if (tab) {
        var meta = GRADE_METADATA[g] || { title: 'LỚP ' + g, seal: String(g), era: 'Chương trình Lịch sử THPT' };
        var gradePct = gradeTotal > 0 ? Math.round((gradeDone / gradeTotal) * 100) : 0;
        var isGradeComplete = gradeTotal > 0 && gradeDone >= gradeTotal;

        tab.innerHTML =
          '<span>' +
          '<span class="ttc-tab-title-wrap">' +
          '<span class="ttc-tab-seal" aria-hidden="true">' + escapeHtml(meta.seal) + '</span>' +
          '<strong>' + escapeHtml(meta.title) + '</strong>' +
          '</span>' +
          '<em class="ttc-tab-done' + (isGradeComplete ? ' is-complete' : '') + '">' +
          gradeDone + '/' + gradeTotal + ' bài' +
          '</em>' +
          '</span>' +
          '<small>' +
          '<span class="ttc-tab-era">' + escapeHtml(meta.era) + '</span>' +
          '<span class="ttc-tab-meta">' + groups.length + ' Chủ đề · ' + gradeTotal + ' Bài học</span>' +
          '</small>' +
          '<span class="ttc-tab-meter" aria-hidden="true">' +
          '<span class="ttc-tab-meter__fill" style="width:' + gradePct + '%"></span>' +
          '</span>';
      }
    });

    syncTabAriaStates(activeGrade);

    var progressEl = document.getElementById('progress');
    if (progressEl) {
      var overallPct = totalCount > 0 ? Math.round((validDoneCount / totalCount) * 100) : 0;
      progressEl.style.setProperty('--ttc-progress-pct', overallPct + '%');
      progressEl.innerHTML =
        SVG_SCROLL_BOOK +
        '<span>Đã lĩnh hội: <strong class="ttc-progress-nums">' +
        validDoneCount + ' / ' + totalCount +
        '</strong> bài</span>' +
        '<span class="ttc-progress-pct-badge">' + overallPct + '%</span>';
    }
  }

  /* ========================================================================
     7. ENGINE RENDER DANH MỤC CHỦ ĐỀ, BÀI HỌC & HUY HIỆU NGỌC BÍCH [T0440-T0441]
     ======================================================================== */
  function matchesLessonSearch(topic, lessonTitle, detailObj, rawLowerQuery, normQuery) {
    if (!normQuery && !rawLowerQuery) return true;

    var summaryHtml = (detailObj && detailObj.summary) || '';
    var nodesText = detailObj && Array.isArray(detailObj.nodes) ? detailObj.nodes.join(' ') : '';
    var reflectionText = (detailObj && detailObj.reflection) || '';
    var combined = topic + ' ' + lessonTitle + ' ' + summaryHtml + ' ' + nodesText + ' ' + reflectionText;

    if (rawLowerQuery && combined.toLocaleLowerCase('vi').indexOf(rawLowerQuery) !== -1) {
      return true;
    }
    if (normQuery && normalizeVietnameseText(combined).indexOf(normQuery) !== -1) {
      return true;
    }
    return false;
  }

  function renderEmptyState(container, rawQuery, countAllInScope) {
    var emptyCard = document.createElement('div');
    emptyCard.className = 'empty ttc-empty-state';

    var titleText = 'Không tìm thấy bài học phù hợp';
    var descText = 'Hãy thử nhập từ khóa ngắn gọn hơn (VD: Văn Lang, Bạch Đằng, Đông Nam Á, ASEAN, Đổi mới...).';
    var btnLabel = 'Xóa bộ lọc & Xem tất cả';

    if (!rawQuery && countAllInScope > 0 && activeStatusFilter === 'done') {
      titleText = 'Chưa có bài học nào ở trạng thái «Đã lĩnh hội»';
      descText = 'Hãy mở một bài học bất kỳ trong khối lớp này và nhấn «Đánh dấu Đã học» sau khi nắm vững kiến thức cốt lõi.';
      btnLabel = 'Xem tất cả bài học trong khối';
    } else if (!rawQuery && countAllInScope > 0 && activeStatusFilter === 'unread') {
      titleText = 'Xuất sắc! Bạn đã lĩnh hội trọn vẹn khối lớp này';
      descText = 'Toàn bộ bài học trong chương trình khối lớp hiện tại đều đã hoàn thành.';
      btnLabel = 'Xem lại toàn bộ bài đã lĩnh hội';
    } else if (rawQuery && countAllInScope > 0 && activeStatusFilter !== 'all') {
      titleText = 'Không có kết quả khớp với bộ lọc trạng thái hiện tại';
      descText = 'Tìm thấy ' + countAllInScope + ' bài học khớp từ khóa "' + rawQuery + '", nhưng không thuộc trạng thái lọc đang chọn.';
      btnLabel = 'Hiển thị cả ' + countAllInScope + ' kết quả tìm được';
    }

    emptyCard.innerHTML =
      '<strong class="ttc-empty-title">' + escapeHtml(titleText) + '</strong>' +
      '<p class="ttc-empty-desc">' + escapeHtml(descText) + '</p>' +
      '<button type="button" class="ttc-reset-filter-btn">' + escapeHtml(btnLabel) + '</button>';

    var resetBtn = emptyCard.querySelector('.ttc-reset-filter-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (rawQuery && countAllInScope === 0) {
          var searchEl = document.getElementById('search');
          if (searchEl) searchEl.value = '';
        }
        setStatusFilter('all');
        syncSearchAccessories();
      });
    }

    container.appendChild(emptyCard);
  }

  function lobbyRender() {
    if (isInsideSetGrade) return;
    var container = document.getElementById('topics');
    var curriculum = getCurriculumSafe();
    if (!container || !curriculum) return;

    syncSearchAccessories();
    container.replaceChildren();

    var searchEl = document.getElementById('search');
    var rawQuery = searchEl ? searchEl.value.trim() : '';
    var rawLowerQuery = rawQuery.toLocaleLowerCase('vi');
    var normQuery = normalizeVietnameseText(rawQuery);
    var hasQuery = Boolean(rawQuery);

    var doneSet = new Set(getCompletedListSafe());
    var activeGrade = getActiveGradeSafe();
    var gradesToScan = hasQuery ? [10, 11, 12] : [activeGrade];
    var detailsMap = getLessonDetailMapSafe();

    var countAllInScope = 0;
    var countUnreadInScope = 0;
    var countDoneInScope = 0;
    var visibleMatches = 0;

    gradesToScan.forEach(function (grade) {
      var topics = curriculum[grade] || [];

      topics.forEach(function (topicEntry, topicIndex) {
        var topicTitle = topicEntry[0];
        var lessons = topicEntry[1] || [];

        // Bước 1: Lọc theo từ khóa tìm kiếm để tính đúng bộ đếm Tất cả / Chưa học / Đã lĩnh hội
        var searchMatchedItems = [];
        var topicTotalDoneCount = 0;

        lessons.forEach(function (lessonTitle, lessonOriginalIndex) {
          var lessonId = 'k' + grade + '-' + topicIndex + '-' + lessonOriginalIndex;
          var isDone = doneSet.has(lessonId);
          if (isDone) topicTotalDoneCount += 1;

          var detailObj = detailsMap[lessonTitle];
          if (matchesLessonSearch(topicTitle, lessonTitle, detailObj, rawLowerQuery, normQuery)) {
            countAllInScope += 1;
            if (isDone) countDoneInScope += 1;
            else countUnreadInScope += 1;

            searchMatchedItems.push({
              id: lessonId,
              title: lessonTitle,
              lessonNumber: lessonOriginalIndex + 1,
              isDone: isDone
            });
          }
        });

        // Bước 2: Lọc tiếp theo Bộ lọc trạng thái bài học (all | unread | done)
        var finalItems = searchMatchedItems.filter(function (item) {
          if (activeStatusFilter === 'done') return item.isDone;
          if (activeStatusFilter === 'unread') return !item.isDone;
          return true;
        });

        if (!finalItems.length) return;
        visibleMatches += finalItems.length;

        var shouldOpen =
          allTopicsExpanded ||
          hasQuery ||
          activeStatusFilter !== 'all' ||
          (!hasQuery && topicIndex === 0);

        var card = document.createElement('section');
        card.className = 'topic' + (shouldOpen ? ' open' : '');

        var isTopicAllDone = lessons.length > 0 && topicTotalDoneCount >= lessons.length;
        var head = document.createElement('button');
        head.type = 'button';
        head.className = 'topic-head';
        head.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');

        head.innerHTML =
          '<span class="ttc-topic-head-main">' +
          (hasQuery ? '<span class="ttc-topic-grade-chip">Lớp ' + grade + '</span>' : '') +
          '<span class="ttc-topic-tag">Chủ đề ' + (topicIndex + 1) + '</span>' +
          '<span class="ttc-topic-title-text">' + highlightVietnameseMatch(topicTitle, rawQuery) + '</span>' +
          '</span>' +
          '<span class="ttc-topic-head-meta">' +
          '<span class="ttc-topic-progress' + (isTopicAllDone ? ' is-complete' : '') + '" title="Tiến độ chủ đề">' +
          topicTotalDoneCount + '/' + lessons.length + ' bài' +
          '</span>' +
          '<span class="ttc-topic-chevron" aria-hidden="true">' + SVG_CHEVRON_DOWN + '</span>' +
          '</span>';

        head.addEventListener('click', function () {
          var nowOpen = card.classList.toggle('open');
          head.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
        });

        var list = document.createElement('ul');
        list.className = 'topic-list';

        finalItems.forEach(function (item) {
          var li = document.createElement('li');
          li.className = 'lesson' + (item.isDone ? ' done' : '');
          li.setAttribute('data-lesson-id', item.id);

          var numStr = item.lessonNumber < 10 ? '0' + item.lessonNumber : String(item.lessonNumber);
          var jadeBadgeHtml = item.isDone
            ? '<span class="ttc-jade-badge" title="Đã hoàn thành và lĩnh hội bài học này">' +
              SVG_JADE_CHECK +
              '<span>Đã lĩnh hội</span>' +
              '</span>'
            : '';

          var actionLabel = item.isDone ? '✨ Ôn tập' : '📖 Vào học';

          li.innerHTML =
            '<div class="ttc-lesson-main">' +
            '<span class="ttc-lesson-index">Bài ' + numStr + '</span>' +
            '<div class="ttc-lesson-text-group">' +
            '<span class="lesson-name lesson-title">' + highlightVietnameseMatch(item.title, rawQuery) + '</span>' +
            jadeBadgeHtml +
            '</div>' +
            '</div>' +
            '<button type="button" class="study">' + actionLabel + '</button>';

          var studyBtn = li.querySelector('button.study');
          if (studyBtn) {
            studyBtn.addEventListener('click', function () {
              if (typeof window.openLesson === 'function') {
                window.openLesson({
                  id: item.id,
                  title: item.title,
                  topic: topicTitle,
                  grade: grade
                });
              }
            });
          }

          list.appendChild(li);
        });

        card.append(head, list);
        container.appendChild(card);
      });
    });

    // Cập nhật bộ đếm trực tiếp trên 3 nút lọc trạng thái
    updateStatusFilterCounters(countAllInScope, countUnreadInScope, countDoneInScope);

    if (!visibleMatches) {
      renderEmptyState(container, rawQuery, countAllInScope);
    }

    var viewTitleEl = document.getElementById('view-title');
    if (viewTitleEl) {
      var filterSuffix = '';
      if (activeStatusFilter === 'unread') filterSuffix = ' · Chưa học (' + visibleMatches + ')';
      else if (activeStatusFilter === 'done') filterSuffix = ' · Đã lĩnh hội (' + visibleMatches + ')';

      if (hasQuery) {
        viewTitleEl.textContent =
          'Kết quả cho "' + rawQuery + '" (' + visibleMatches + ' bài phù hợp)' + filterSuffix;
      } else {
        viewTitleEl.textContent =
          'Chương trình Lịch sử Lớp ' + activeGrade + filterSuffix;
      }
    }
  }

  /* ========================================================================
     8. ĐẤU NỐI AN TOÀN VÀO HỆ THỐNG GỐC CỦA TANG-THU-CAC.HTML
     ======================================================================== */
  function bootLobbyEnhancements() {
    var topicsContainer = document.getElementById('topics');
    var tabsContainer = document.getElementById('tabs');
    if (!topicsContainer || !tabsContainer) return;

    document.documentElement.setAttribute('data-dcls-page', 'tang-thu-cac');

    ensureGoogleFontsLoaded();
    installFallbackThemeApiIfNeeded();
    enhanceHeaderTopbar();
    enhanceSearchBar();
    enhanceToolbarAndFilters();
    enhanceTabsKeyboardNavigation();
    bindGlobalKeyboardShortcuts();

    // Gỡ listener render gốc trên #search (nếu đã gắn ở dòng 3805) để tránh chạy kép
    var searchEl = document.getElementById('search');
    var origRender = window.render;
    if (searchEl && typeof origRender === 'function') {
      searchEl.removeEventListener('input', origRender);
    }

    // Bọc setGrade để luôn đồng bộ trạng thái ARIA tab & cập nhật danh mục chuẩn xác 1 lần
    var origSetGrade = window.setGrade;
    window.setGrade = function (grade) {
      var numericGrade = Number(grade) || 10;
      isInsideSetGrade = true;
      try {
        if (typeof origSetGrade === 'function') {
          origSetGrade(numericGrade);
        }
      } finally {
        isInsideSetGrade = false;
      }
      syncTabAriaStates(numericGrade);
      lobbyUpdateProgress();
      lobbyRender();
    };

    window.updateProgress = lobbyUpdateProgress;
    window.render = lobbyRender;

    if (searchEl) {
      searchEl.addEventListener('input', lobbyRender);
    }

    // Đồng bộ tức thời khi tiến độ học tập được cập nhật từ tab khác
    window.addEventListener('storage', function (e) {
      if (!e || e.key === COMPLETED_STORAGE_KEY || e.key === null) {
        lobbyUpdateProgress();
        lobbyRender();
      }
    });

    window.addEventListener('dcls-theme-change', syncFallbackThemeButtons);

    // Thực thi render nâng cấp ngay lập tức
    lobbyUpdateProgress();
    lobbyRender();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootLobbyEnhancements);
  } else {
    bootLobbyEnhancements();
  }

  // Xuất API công khai phục vụ tích hợp & kiểm thử tự động của LEAD-03
  window.DclsTangThuCacLobby = {
    agentId: 'A21',
    taskRange: 'T0421-T0441',
    setStatusFilter: setStatusFilter,
    getStatusFilter: function () {
      return activeStatusFilter;
    },
    clearSearch: clearSearchInputAndFocus,
    focusSearch: focusLocalSearchWithPulse,
    refresh: function () {
      lobbyUpdateProgress();
      lobbyRender();
    }
  };
})(window, document);
