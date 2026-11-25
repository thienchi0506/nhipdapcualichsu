/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — QUẦN ANH HỘI: BỘ ĐỒNG BỘ CHỦ ĐỀ KÉP & BỐ CỤC HÀN LÂM
   File:        ui-pages/quan-anh-hoi-theme.js
   Agent ID:    A41 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
   Division:    Mục Chính 5 — Quản lý bởi Tổng Công Trình Sư LEAD-05
   Task Range:  T0841-T0861
   Features:
     1. [T0841-T0849] Đồng bộ hai chiều tức thời (Zero-FOUC, Zero-Mismatch)
        giữa khóa nội bộ Quần Anh Hội (`quanAnhHoi_theme`: 'light' | 'dark',
        `data-theme="truc-thu|light|dark"`) và khóa toàn cục Sảnh Chính
        (`dcls_theme`: 'truc-thu' | 'dark', `theme-controller.js`, Seamless
        Frame của `site-music.js`, bfcache `pageshow` và đa tab `storage`).
     2. [T0850-T0855] Chặn lỗi lệch chủ đề khi `dcls_theme` chưa khởi tạo,
        bọc an toàn `window.doiGiaoDien` bằng descriptor để không bị ghi đè
        bởi `<script type="module">` nội tuyến, và nâng cấp `#theme-toggle`
        với biểu tượng SVG Mặt Trời Đông Sơn / Trăng Khuyết Mực Cổ sắc nét.
     3. [T0856-T0861] Tự động nạp bổ sung `ui-system/tokens.css` & Google Fonts
        (`Be Vietnam Pro`, `JetBrains Mono`) nếu `<head>` thiếu; đồng bộ chiều
        cao thực tế `--qah-header-height` & trạng thái cuộn `.is-scrolled` trên
        `#qah-header`; hoàn thiện chuẩn WCAG 2.2 AA (ARIA tablist `#qah-topics-menu`,
        phím Enter/Space cho `.qah-trending-item`, và tôn trọng `prefers-reduced-motion`).
   ========================================================================== */

(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_QAH_THEME_BRIDGE_READY__) return;
  window.__DCLS_QAH_THEME_BRIDGE_READY__ = true;

  var DCLS_STORAGE_KEY = 'dcls_theme';
  var QAH_STORAGE_KEY = 'quanAnhHoi_theme';
  var IFRAME_SYNC_MSG_TYPE = 'dcls-theme-sync';

  // Biểu tượng SVG Mặt Trời Trống Đồng Đông Sơn (hiển thị ở chế độ Tối -> bấm sang Trúc Thư Sáng)
  var SVG_MAT_TROI_DONG_SON =
    '<svg class="dcls-theme-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="3.4" fill="currentColor"/>' +
      '<circle cx="12" cy="12" r="6.2" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M12 1.6L13.35 5.2H10.65L12 1.6ZM12 22.4L10.65 18.8H13.35L12 22.4ZM1.6 12L5.2 10.65V13.35L1.6 12ZM22.4 12L18.8 13.35V10.65L22.4 12ZM4.65 4.65L8.15 6.25L6.25 8.15L4.65 4.65ZM19.35 19.35L15.85 17.75L17.75 15.85L19.35 19.35ZM19.35 4.65L17.75 8.15L15.85 6.25L19.35 4.65ZM4.65 19.35L6.25 15.85L8.15 17.75L4.65 19.35Z" fill="currentColor"/>' +
    '</svg>';

  // Biểu tượng SVG Trăng Khuyết Mực Cổ & Sao Khuê (hiển thị ở chế độ Sáng -> bấm sang Sơn Mài Tối)
  var SVG_TRANG_MUC_CO =
    '<svg class="dcls-theme-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M20.35 14.45A8.4 8.4 0 0 1 9.55 3.65a8.45 8.45 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M17.6 3.6L18.25 5.35L20 6L18.25 6.65L17.6 8.4L16.95 6.65L15.2 6L16.95 5.35L17.6 3.6Z" fill="currentColor"/>' +
    '</svg>';

  var isApplyingBridge = false;
  var reducedMotionQuery = null;
  var isReducedMotion = false;

  try {
    if (window.matchMedia) {
      reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      isReducedMotion = !!reducedMotionQuery.matches;
      var onMotionChange = function (ev) {
        isReducedMotion = !!(ev && ev.matches);
      };
      if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', onMotionChange);
      } else if (typeof reducedMotionQuery.addListener === 'function') {
        reducedMotionQuery.addListener(onMotionChange);
      }
    }
  } catch (_) {}

  /* ------------------------------------------------------------------------
     1. CHUẨN HÓA & PHÂN GIẢI CHỦ ĐỀ ĐỒNG BỘ SẢNH CHÍNH ⇄ QUẦN ANH HỘI
     ------------------------------------------------------------------------ */
  function normalizeToCanonicalTheme(raw) {
    if (!raw || typeof raw !== 'string') return null;
    var val = raw.trim().toLowerCase();
    if (val === 'truc-thu' || val === 'light') return 'truc-thu';
    if (val === 'dark' || val === 'muc-co') return 'dark';
    return null;
  }

  function toQahLegacyValue(canonicalTheme) {
    return canonicalTheme === 'truc-thu' ? 'light' : 'dark';
  }

  function readEmbeddedContextTheme() {
    try {
      if (window.location && window.location.search) {
        var params = new URLSearchParams(window.location.search);
        var fromUrl = normalizeToCanonicalTheme(params.get('dcls_theme') || params.get('theme'));
        if (fromUrl) return fromUrl;
      }
    } catch (_) {}

    if (window.self !== window.top) {
      try {
        var topDoc = window.top && window.top.document;
        if (topDoc && topDoc.documentElement) {
          var parentTheme = normalizeToCanonicalTheme(topDoc.documentElement.getAttribute('data-theme'));
          if (parentTheme) return parentTheme;
        }
      } catch (_) {}
    }
    return null;
  }

  function readStorageSafe(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function writeStoragePair(canonicalTheme) {
    var qahVal = toQahLegacyValue(canonicalTheme);
    try {
      window.localStorage.setItem(DCLS_STORAGE_KEY, canonicalTheme);
      window.localStorage.setItem(QAH_STORAGE_KEY, qahVal);
    } catch (_) {}
  }

  function resolveDesiredTheme() {
    // 1. Ưu tiên ngữ cảnh nhúng Seamless Frame / URL để khớp 100% khi điều hướng từ Sảnh Chính
    var embedded = readEmbeddedContextTheme();
    if (embedded) return embedded;

    // 2. Ưu tiên khóa chuẩn toàn hệ thống dcls_theme (do Sảnh Chính & các phân khu dùng chung)
    var stdSaved = normalizeToCanonicalTheme(readStorageSafe(DCLS_STORAGE_KEY));
    if (stdSaved) return stdSaved;

    // 3. Tương thích khóa nội bộ cũ quanAnhHoi_theme nếu người dùng từng lưu riêng
    var qahSaved = normalizeToCanonicalTheme(readStorageSafe(QAH_STORAGE_KEY));
    if (qahSaved) return qahSaved;

    // 4. Khi chưa có khóa nào trong localStorage: khớp chính xác quy tắc mặc định của theme-controller.js
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'truc-thu';
      }
    } catch (_) {}
    return 'dark';
  }

  /* ------------------------------------------------------------------------
     2. BẢO ĐẢM DESIGN TOKENS & FONTS KHÔNG CHẶN RENDER (FALLBACK AN TOÀN)
     ------------------------------------------------------------------------ */
  function ensureDesignTokensAndFonts() {
    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return;

    var inlineStyle = head.querySelector('style');

    if (!head.querySelector('link[href*="ui-system/tokens.css"]')) {
      var tokensLink = document.createElement('link');
      tokensLink.rel = 'stylesheet';
      tokensLink.href = 'ui-system/tokens.css';
      if (inlineStyle) {
        head.insertBefore(tokensLink, inlineStyle);
      } else {
        head.appendChild(tokensLink);
      }
    }

    if (!head.querySelector('link[href*="Be+Vietnam+Pro"]')) {
      var fontsLink = document.createElement('link');
      fontsLink.rel = 'stylesheet';
      fontsLink.href =
        'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600;700&display=swap';
      head.appendChild(fontsLink);
    }
  }

  /* ------------------------------------------------------------------------
     3. ĐỒNG BỘ DOM, META, NÚT BẤM SVG & CẶP KHÓA STORAGE HAI CHIỀU
     ------------------------------------------------------------------------ */
  function syncMetaTags(canonicalTheme) {
    var isLight = canonicalTheme === 'truc-thu';
    var scheme = isLight ? 'light' : 'dark';
    var themeColor = isLight ? '#F6F1E5' : '#120D0A';

    try {
      var metaScheme = document.querySelector('meta[name="color-scheme"]');
      if (!metaScheme && document.head) {
        metaScheme = document.createElement('meta');
        metaScheme.setAttribute('name', 'color-scheme');
        document.head.insertBefore(metaScheme, document.head.firstChild);
      }
      if (metaScheme) {
        metaScheme.setAttribute('content', scheme);
      }

      var metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (!metaThemeColor && document.head) {
        metaThemeColor = document.createElement('meta');
        metaThemeColor.setAttribute('name', 'theme-color');
        document.head.appendChild(metaThemeColor);
      }
      if (metaThemeColor) {
        metaThemeColor.setAttribute('content', themeColor);
      }
    } catch (_) {}
  }

  function syncToggleButtonsUI(canonicalTheme) {
    var isLight = canonicalTheme === 'truc-thu';
    var isDark = !isLight;
    var targetSvg = isLight ? SVG_TRANG_MUC_CO : SVG_MAT_TROI_DONG_SON;
    var targetLabel = isLight
      ? 'Chuyển sang giao diện Sơn Mài Hoàng Kim (Tối)'
      : 'Chuyển sang giao diện Trúc Thư Giấy Điệp (Sáng)';

    var qahBtn = document.getElementById('theme-toggle');
    if (qahBtn) {
      var iconEl = document.getElementById('theme-toggle-icon') || qahBtn.querySelector('.theme-toggle-icon');
      if (!iconEl) {
        iconEl = document.createElement('span');
        iconEl.id = 'theme-toggle-icon';
        qahBtn.innerHTML = '';
        qahBtn.appendChild(iconEl);
      }
      iconEl.setAttribute('aria-hidden', 'true');
      iconEl.innerHTML = targetSvg;

      qahBtn.setAttribute('data-theme-state', canonicalTheme);
      qahBtn.setAttribute('aria-pressed', String(isDark));
      qahBtn.setAttribute('title', targetLabel);
      qahBtn.setAttribute('aria-label', targetLabel);
    }

    var sharedBtns = document.querySelectorAll('.btn-theme-toggle');
    for (var i = 0; i < sharedBtns.length; i++) {
      var btn = sharedBtns[i];
      if (btn === qahBtn) continue;
      var sIcon = btn.querySelector('.theme-toggle-icon');
      var sText = btn.querySelector('.theme-toggle-text');
      if (sIcon) {
        sIcon.setAttribute('aria-hidden', 'true');
        sIcon.innerHTML = targetSvg;
      }
      if (sText) {
        sText.textContent = isLight ? 'Mực Cổ' : 'Trúc Thư';
      }
      btn.setAttribute('data-theme-state', canonicalTheme);
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('title', targetLabel);
      btn.setAttribute('aria-label', targetLabel);
    }
  }

  function applyDomThemeState(canonicalTheme) {
    var isLight = canonicalTheme === 'truc-thu';
    var qahVal = toQahLegacyValue(canonicalTheme);

    document.documentElement.setAttribute('data-dcls-page', 'quan-anh-hoi');
    document.documentElement.setAttribute('data-theme', canonicalTheme);
    document.documentElement.setAttribute('data-qah-theme', qahVal);
    document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';

    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', isLight);
      document.body.classList.toggle('theme-muc-co', !isLight);
    }

    syncMetaTags(canonicalTheme);
    syncToggleButtonsUI(canonicalTheme);
  }

  function applyBidirectionalTheme(rawTheme, opts) {
    var options = Object.assign(
      { persist: true, notifyController: true },
      opts || {}
    );

    var canonical = normalizeToCanonicalTheme(rawTheme) || resolveDesiredTheme();
    if (isApplyingBridge) {
      applyDomThemeState(canonical);
      return canonical;
    }

    isApplyingBridge = true;
    try {
      // Nếu có theme-controller.js, ủy quyền trước để đồng bộ Seamless Iframe & sự kiện toàn cục
      if (options.notifyController && typeof window.setDclsTheme === 'function') {
        if (options.persist) {
          window.setDclsTheme(canonical);
        }
      }

      applyDomThemeState(canonical);

      if (options.persist) {
        writeStoragePair(canonical);

        // Khôi phục khóa song song quanAnhHoi_theme sau microtask dọn khóa của theme-controller.js
        // để mọi mã nội bộ của quan-anh-hoi.html đọc quanAnhHoi_theme luôn khớp 100% với dcls_theme
        if (typeof queueMicrotask === 'function') {
          queueMicrotask(function () {
            queueMicrotask(function () {
              writeStoragePair(canonical);
              applyDomThemeState(canonical);
            });
          });
        } else {
          setTimeout(function () {
            writeStoragePair(canonical);
            applyDomThemeState(canonical);
          }, 0);
        }
      }

      if (!options.notifyController || typeof window.setDclsTheme !== 'function') {
        try {
          window.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: canonical } }));
        } catch (_) {}
      }
    } finally {
      isApplyingBridge = false;
    }

    return canonical;
  }

  function getCurrentTheme() {
    var fromAttr = normalizeToCanonicalTheme(document.documentElement.getAttribute('data-theme'));
    if (fromAttr) return fromAttr;
    if (document.body && document.body.classList.contains('theme-truc-thu')) return 'truc-thu';
    return resolveDesiredTheme();
  }

  function toggleBidirectionalTheme() {
    var current = getCurrentTheme();
    var next = current === 'truc-thu' ? 'dark' : 'truc-thu';
    return applyBidirectionalTheme(next, { persist: true, notifyController: true });
  }

  /* ------------------------------------------------------------------------
     4. KHÓA AN TOÀN window.doiGiaoDien CHỐNG GHI ĐÈ TỪ <script type="module">
     ------------------------------------------------------------------------ */
  function unifiedDoiGiaoDien() {
    return toggleBidirectionalTheme();
  }

  var capturedLegacyDoiGiaoDien = typeof window.doiGiaoDien === 'function' ? window.doiGiaoDien : null;
  try {
    Object.defineProperty(window, 'doiGiaoDien', {
      configurable: true,
      enumerable: true,
      get: function () {
        return unifiedDoiGiaoDien;
      },
      set: function (fn) {
        if (typeof fn === 'function' && fn !== unifiedDoiGiaoDien) {
          capturedLegacyDoiGiaoDien = fn;
        }
      }
    });
  } catch (_) {
    window.doiGiaoDien = unifiedDoiGiaoDien;
  }

  /* ------------------------------------------------------------------------
     5. ĐỒNG BỘ HEADER STICKY (.is-scrolled) & A11Y CHO SIDEBAR / ĐIỀU HƯỚNG
     ------------------------------------------------------------------------ */
  var headerScrollPending = false;

  function syncHeaderMetricsAndScroll() {
    var headerEl = document.getElementById('qah-header') || document.querySelector('.site-header.qah-header');
    if (!headerEl) return;

    var isScrolled = (window.scrollY || window.pageYOffset || 0) > 12;
    headerEl.classList.toggle('is-scrolled', isScrolled);

    var rect = headerEl.getBoundingClientRect();
    if (rect && rect.height >= 40 && rect.height <= 120) {
      document.documentElement.style.setProperty('--qah-header-height', Math.round(rect.height) + 'px');
    }
  }

  function onWindowScroll() {
    if (headerScrollPending) return;
    headerScrollPending = true;
    window.requestAnimationFrame(function () {
      headerScrollPending = false;
      syncHeaderMetricsAndScroll();
    });
  }

  function syncTopicsTablistA11y() {
    var menu = document.getElementById('qah-topics-menu');
    if (!menu) return;

    var items = menu.children;
    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      if (li && li.tagName === 'LI') {
        li.setAttribute('role', 'presentation');
      }
    }

    var buttons = menu.querySelectorAll('.qah-topic-btn');
    for (var j = 0; j < buttons.length; j++) {
      var btn = buttons[j];
      var isActive = btn.classList.contains('active');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    }
  }

  function setupTopicsMutationObserver() {
    var menu = document.getElementById('qah-topics-menu');
    if (!menu || typeof MutationObserver === 'undefined') return;

    syncTopicsTablistA11y();
    var observer = new MutationObserver(function () {
      syncTopicsTablistA11y();
    });
    observer.observe(menu, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });
  }

  function setupKeyboardAndMotionEnhancements() {
    // Kích hoạt bàn phím Enter / Space cho thẻ Thảo Luận Sôi Nổi (.qah-trending-item[role="button"])
    // và Space cho nút mở dropdown (.sub-navbar__link[aria-haspopup="true"])
    document.addEventListener('keydown', function (event) {
      if (!event || event.defaultPrevented) return;
      var target = event.target;
      if (!target || typeof target.closest !== 'function') return;

      if (event.key === 'Enter' || event.key === ' ') {
        var trendingItem = target.closest('.qah-trending-item[role="button"]');
        if (trendingItem && target === trendingItem) {
          event.preventDefault();
          trendingItem.click();
          return;
        }
      }

      if (event.key === ' ') {
        var dropdownTrigger = target.closest('.sub-navbar__link[aria-haspopup="true"]');
        if (dropdownTrigger) {
          event.preventDefault();
          dropdownTrigger.click();
        }
      } else if (event.key === 'Escape') {
        var openDropdownItem = target.closest('.sub-navbar__item.is-open');
        if (openDropdownItem) {
          var trigger = openDropdownItem.querySelector('.sub-navbar__link');
          if (trigger && typeof trigger.focus === 'function') {
            setTimeout(function () {
              trigger.focus();
            }, 0);
          }
        }
      }
    });

    // Bọc cuonToiChuDe & cuonVeKhaiBut để tôn trọng @media (prefers-reduced-motion: reduce)
    var wrapSmoothScrollHelper = function (fnName, targetResolver) {
      var orig = window[fnName];
      if (typeof orig !== 'function' || orig.__qahMotionWrapped) return;
      var wrapped = function (event) {
        if (!isReducedMotion) {
          return orig.apply(this, arguments);
        }
        if (event && typeof event.preventDefault === 'function') {
          event.preventDefault();
        }
        var el = targetResolver();
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'center' });
          if (typeof el.focus === 'function') el.focus();
        }
      };
      wrapped.__qahMotionWrapped = true;
      window[fnName] = wrapped;
    };

    wrapSmoothScrollHelper('cuonToiChuDe', function () {
      return (
        document.getElementById('viewer-topic-select') ||
        document.querySelector('.feed-filter-tabs') ||
        document.getElementById('qah-main-feed')
      );
    });

    wrapSmoothScrollHelper('cuonVeKhaiBut', function () {
      var composer = document.getElementById('post-composer-box');
      var textarea = document.getElementById('composer-content');
      if (textarea) {
        setTimeout(function () {
          textarea.focus();
        }, 0);
      }
      return composer;
    });
  }

  /* ------------------------------------------------------------------------
     6. SỰ KIỆN ĐỒNG BỘ LIÊN TRANG (STORAGE, DCLS-THEME-CHANGE, BFCACHE, IFRAME)
     ------------------------------------------------------------------------ */
  window.addEventListener('dcls-theme-change', function (event) {
    if (isApplyingBridge) return;
    var detailTheme = event && event.detail && normalizeToCanonicalTheme(event.detail.theme);
    if (!detailTheme) return;

    isApplyingBridge = true;
    try {
      writeStoragePair(detailTheme);
      applyDomThemeState(detailTheme);
    } finally {
      isApplyingBridge = false;
    }
  });

  window.addEventListener('storage', function (event) {
    if (!event || isApplyingBridge) return;

    if (event.key === DCLS_STORAGE_KEY || event.key === QAH_STORAGE_KEY) {
      var incoming = normalizeToCanonicalTheme(event.newValue) || resolveDesiredTheme();
      isApplyingBridge = true;
      try {
        writeStoragePair(incoming);
        applyDomThemeState(incoming);
      } finally {
        isApplyingBridge = false;
      }
    } else if (event.key === null) {
      var fallback = resolveDesiredTheme();
      applyDomThemeState(fallback);
    }
  });

  window.addEventListener('message', function (event) {
    if (!event || !event.data || event.data.type !== IFRAME_SYNC_MSG_TYPE) return;
    if (window.location && window.location.origin && window.location.origin !== 'null') {
      if (event.origin !== window.location.origin) return;
    }
    var incoming = normalizeToCanonicalTheme(event.data.theme);
    if (!incoming) return;

    isApplyingBridge = true;
    try {
      writeStoragePair(incoming);
      applyDomThemeState(incoming);
    } finally {
      isApplyingBridge = false;
    }
  });

  // Đồng bộ tức khắc khi điều hướng qua lại bằng Back/Forward cache hoặc Seamless Frame
  window.addEventListener('pageshow', function () {
    var synced = resolveDesiredTheme();
    writeStoragePair(synced);
    applyDomThemeState(synced);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      var synced = resolveDesiredTheme();
      if (synced !== getCurrentTheme()) {
        applyDomThemeState(synced);
      }
    }
  });

  window.addEventListener('sitemusic:navigated', function () {
    var synced = resolveDesiredTheme();
    applyDomThemeState(synced);
  });

  /* ------------------------------------------------------------------------
     7. KHỞI CHẠY TỨC THỜI (ZERO-FOUC) & SAU KHI DOM / MODULE HOÀN TẤT
     ------------------------------------------------------------------------ */
  ensureDesignTokensAndFonts();

  var bootTheme = resolveDesiredTheme();
  writeStoragePair(bootTheme);
  applyDomThemeState(bootTheme);

  function onDomReady() {
    ensureDesignTokensAndFonts();

    // Chạy sau <script type="module"> của quan-anh-hoi.html để khôi phục SVG Đông Sơn / Mực Cổ
    // và khóa chặt đồng bộ hai chiều dcls_theme ⇄ quanAnhHoi_theme
    var resolved = resolveDesiredTheme();
    writeStoragePair(resolved);
    applyDomThemeState(resolved);

    syncHeaderMetricsAndScroll();
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.addEventListener('resize', onWindowScroll, { passive: true });

    setupTopicsMutationObserver();
    setupKeyboardAndMotionEnhancements();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onDomReady);
  } else {
    onDomReady();
  }

  // Xuất API kiểm định & tích hợp cho LEAD-05
  window.QahThemeBridge = {
    getTheme: getCurrentTheme,
    setTheme: function (themeName) {
      return applyBidirectionalTheme(themeName, { persist: true, notifyController: true });
    },
    toggleTheme: toggleBidirectionalTheme,
    syncNow: function () {
      var current = resolveDesiredTheme();
      writeStoragePair(current);
      applyDomThemeState(current);
      return current;
    },
    getLegacyReference: function () {
      return capturedLegacyDoiGiaoDien;
    }
  };
})(window, document);
