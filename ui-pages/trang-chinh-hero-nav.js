/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE SẢNH CHÍNH (HERO & NAVIGATION ENGINE)
   File:        ui-pages/trang-chinh-hero-nav.js
   Agent ID:    A13 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
   Division:    Mục Chính 2 — Quản lý bởi Tổng Công Trình Sư LEAD-02
   Task Range:  T0253-T0273
   Features:
     1. [T0253-T0255] Đồng bộ chiều cao thực tế #site-header-wrapper (--dcls-tc-header-offset)
        phục vụ scroll-padding-top (WCAG 2.4.11 Focus Not Obscured) & trạng thái .is-scrolled.
     2. [T0256-T0259] Bổ sung nút Mở nhanh Tìm kiếm toàn cục (Ctrl+K / ⌘K) trên .navbar,
        tương thích liền mạch 100% với ui-system/app-shell.js (#dcls-cmd-palette) và kèm
        hộp thoại tìm kiếm <dialog:modal> dự phòng độc lập khi chạy đơn lẻ.
     3. [T0260-T0266] Nâng cấp #sub-navbar thành Sticky Pill Navigation có ScrollSpy tự động
        làm sáng chuyên mục đang xem (kết hợp scroll-target-group: auto + IntersectionObserver
        + aria-current="true" + cập nhật Breadcrumb), hiệu ứng mờ viền hai bên trên mobile
        (.has-fade-start / .has-fade-end + .more-start / .more-end) và định vị menu con nổi
        thông minh không bao giờ bị cắt bởi overflow-x: auto.
     4. [T0267-T0273] Đồng bộ trạng thái chủ đề Sơn Mài Hoàng Kim (dark) ⇄ Trúc Thư Giấy Điệp
        (truc-thu) và tôn trọng @media (prefers-reduced-motion: reduce) cho #welcome-banner-3d.
   ========================================================================== */

(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_TRANG_CHINH_HERO_NAV_READY__) return;
  window.__DCLS_TRANG_CHINH_HERO_NAV_READY__ = true;

  var isApplePlatform = false;
  try {
    var plat =
      (navigator.userAgentData && navigator.userAgentData.platform) ||
      navigator.platform ||
      navigator.userAgent ||
      '';
    isApplePlatform = /Mac|iPhone|iPad|iPod/i.test(plat);
  } catch (_) {}
  var SHORTCUT_BADGE = isApplePlatform ? '⌘K' : 'Ctrl K';

  /* ------------------------------------------------------------------------
     1. TIỆN ÍCH CHUẨN HÓA TIẾNG VIỆT, REDUCED MOTION & CHỦ ĐỀ (THEME SYNC)
     ------------------------------------------------------------------------ */
  var reducedMotionQuery = null;
  var isReducedMotion = false;
  try {
    if (window.matchMedia) {
      reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      isReducedMotion = !!reducedMotionQuery.matches;
      var onMotionPrefChange = function (ev) {
        isReducedMotion = !!(ev && ev.matches);
      };
      if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', onMotionPrefChange);
      } else if (typeof reducedMotionQuery.addListener === 'function') {
        reducedMotionQuery.addListener(onMotionPrefChange);
      }
    }
  } catch (_) {}

  function normalizeVi(text) {
    if (!text) return '';
    return String(text)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveTheme() {
    if (typeof window.getDclsTheme === 'function') {
      var reported = window.getDclsTheme();
      if (reported === 'truc-thu' || reported === 'light') return 'truc-thu';
      if (reported === 'dark' || reported === 'muc-co') return 'dark';
    }
    var attr = document.documentElement.getAttribute('data-theme') || '';
    if (
      attr === 'truc-thu' ||
      attr === 'light' ||
      (document.body && document.body.classList.contains('theme-truc-thu'))
    ) {
      return 'truc-thu';
    }
    return 'dark';
  }

  function syncTrangChinhThemeClasses() {
    var theme = getActiveTheme();
    var isTrucThu = theme === 'truc-thu';
    document.documentElement.setAttribute('data-dcls-page', 'trang-chinh');
    if (!document.documentElement.getAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', theme);
    }
    document.documentElement.style.colorScheme = isTrucThu ? 'light' : 'dark';
    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', isTrucThu);
      document.body.classList.toggle('theme-muc-co', !isTrucThu);
    }
  }

  /* ------------------------------------------------------------------------
     2. ĐỒNG BỘ CHIỀU CAO TOPBAR STICKY & TRẠNG THÁI CUỘN (.is-scrolled)
     ------------------------------------------------------------------------ */
  var headerWrapperEl = null;
  var measuredHeaderHeight = 132;
  var scrollRafPending = false;

  function updateHeaderOffsetVar() {
    if (!headerWrapperEl) {
      headerWrapperEl = document.getElementById('site-header-wrapper');
    }
    if (!headerWrapperEl) return;
    var rect = headerWrapperEl.getBoundingClientRect();
    var h = Math.round(rect.height || headerWrapperEl.offsetHeight || 132);
    if (h >= 50 && h <= 260 && h !== measuredHeaderHeight) {
      measuredHeaderHeight = h;
      document.documentElement.style.setProperty('--dcls-tc-header-offset', h + 'px');
    }
  }

  function syncStickyScrolledState() {
    if (!headerWrapperEl) {
      headerWrapperEl = document.getElementById('site-header-wrapper');
    }
    if (!headerWrapperEl) return;
    var y = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    headerWrapperEl.classList.toggle('is-scrolled', y > 10);
  }

  /* ------------------------------------------------------------------------
     3. NÚT TÌM KIẾM TOÀN CỤC (Ctrl+K / ⌘K) & HỘP THOẠI DỰ PHÒNG (<dialog>)
     ------------------------------------------------------------------------ */
  var fallbackDialogEl = null;
  var fallbackInputEl = null;
  var fallbackListEl = null;
  var fallbackCountEl = null;
  var fallbackFiltered = [];
  var fallbackActiveIdx = 0;
  var pointerDownOutsideDialog = false;

  function hasGlobalAppShellPalette() {
    return typeof window.openDclsCommandPalette === 'function';
  }

  function buildSearchButtonContent(btn) {
    btn.classList.add('dcls-cmd-trigger', 'navbar__btn--search');
    btn.setAttribute('data-dcls-cmd-trigger', 'true');
    btn.setAttribute('data-allow-when-paused', 'true');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
    if (!btn.getAttribute('aria-controls')) {
      btn.setAttribute('aria-controls', 'dcls-cmd-palette');
    }
    btn.setAttribute('aria-label', 'Tìm kiếm toàn cục & Bảng lệnh nhanh (' + SHORTCUT_BADGE + ')');
    btn.setAttribute(
      'title',
      'Tìm kiếm nhanh chuyên mục, thời kỳ, di tích, bảo vật 3D (' + SHORTCUT_BADGE + ')'
    );
    if (!btn.querySelector('.dcls-cmd-trigger__icon')) {
      btn.innerHTML =
        '<svg class="dcls-cmd-trigger__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<circle cx="11" cy="11" r="7"></circle>' +
        '<path d="m20 20-3.5-3.5"></path>' +
        '</svg>' +
        '<span class="dcls-cmd-trigger__label">Tìm kiếm</span>' +
        '<kbd class="dcls-cmd-trigger__kbd" aria-hidden="true">' +
        escapeHtml(SHORTCUT_BADGE) +
        '</kbd>';
    } else {
      var labelSpan = btn.querySelector('.dcls-cmd-trigger__label');
      if (labelSpan && !labelSpan.textContent.trim()) {
        labelSpan.textContent = 'Tìm kiếm';
      }
    }
  }

  function initNavbarGlobalSearchButton() {
    var navbar = document.querySelector('#site-header-wrapper .navbar, .navbar');
    if (!navbar) return;
    var navActions = navbar.querySelector('.navbar__actions');
    if (!navActions) return;

    var existing = navbar.querySelector(
      '[data-dcls-cmd-trigger], #dcls-cmd-trigger-btn, .dcls-cmd-trigger, #btn-cmd-palette'
    );
    if (existing) {
      buildSearchButtonContent(existing);
      if (existing.parentElement !== navActions) {
        navActions.insertBefore(existing, navActions.firstChild);
      }
      return;
    }

    var searchBtn = document.createElement('button');
    searchBtn.type = 'button';
    searchBtn.id = 'dcls-cmd-trigger-btn';
    buildSearchButtonContent(searchBtn);
    navActions.insertBefore(searchBtn, navActions.firstChild);
  }

  function getFallbackSearchCatalog() {
    return [
      {
        title: '📜 Khởi Đầu Sảnh Chính — Chọn Hành Trình',
        meta: 'Mục trên trang',
        keywords: 'sanh chinh khoi dau chon hanh trinh trong dong ngoc lu',
        run: function () { scrollToSection('welcome-banner-3d'); }
      },
      {
        title: '⚔️ Ba Hành Trình Trải Nghiệm (Tàng Thư · Thao Trường · Sa Bàn)',
        meta: 'Mục trên trang',
        keywords: 'ba hanh trinh khu vuc tang thu thao truong sa ban',
        run: function () { scrollToSection('khu-vuc'); }
      },
      {
        title: '⏳ Dòng Lịch Sử Việt Nam (6 Thời Kỳ Trọng Đại)',
        meta: 'Mục trên trang',
        keywords: 'dong lich su truc thoi gian hong bang au lac trung vuong dai viet ho chi minh',
        run: function () { scrollToSection('interactive-timeline'); }
      },
      {
        title: '📋 Giới Thiệu Về Dự Án Dấu Chân Lịch Sử',
        meta: 'Mục trên trang',
        keywords: 've du an gioi thieu nghien cuu khoa hoc',
        run: function () { scrollToSection('gioi-thieu-du-an'); }
      },
      {
        title: '📖 Tàng Thư Các — Kho Kiến Thức Lịch Sử 10–12',
        meta: 'Đi tới trang',
        keywords: 'tang thu cac bai hoc on tap lich su 10 11 12 flashcard',
        run: function () { navigateSafe('tang-thu-cac.html'); }
      },
      {
        title: '🎯 Thao Trường — Luyện Đề Chuẩn 2025 & Đấu Trí',
        meta: 'Đi tới trang',
        keywords: 'thao truong luyen de trac nghiem dung sai cham diem',
        run: function () { navigateSafe('thao-truong.html'); }
      },
      {
        title: '🗺️ Sa Bàn Chiến Thuật 2D & Phòng Tuyến Lịch Sử',
        meta: 'Đi tới trang',
        keywords: 'sa ban 2d chien thuat bach dang nhu nguyet',
        run: function () { navigateSafe('sa-ban.html'); }
      },
      {
        title: '🚀 Sa Bàn 3D Bạch Đằng & Mô Hình Tương Tác',
        meta: 'Đi tới trang',
        keywords: 'sa ban 3d bach dang ngo quyen coc go',
        run: function () { navigateSafe('sa-ban-3d.html'); }
      },
      {
        title: '⚔️ Quần Anh Hội — Diễn Đàn Đàm Luận Lịch Sử',
        meta: 'Đi tới trang',
        keywords: 'quan anh hoi dien dan thao luan cong dong',
        run: function () { navigateSafe('quan-anh-hoi.html'); }
      },
      {
        title: '🏺 Bảo Tàng Cổ Vật & Bảo Vật 3D 360°',
        meta: 'Tư liệu Sảnh Chính',
        keywords: 'bao tang co vat bao vat 3d trong dong coc go bach dang',
        run: function () {
          if (typeof window.moModalDuLieu === 'function') {
            window.moModalDuLieu('bao-vat-3d', 'Bảo tàng > Bảo Vật 3D');
          }
        }
      },
      {
        title: '👑 Danh Nhân & Nhân Vật Lịch Sử Việt Nam',
        meta: 'Khám phá',
        keywords: 'nhan vat danh nhan vua tuong anh hung ngo quyen tran hung dao quang trung',
        run: function () {
          if (typeof window.chonMucKhamPha === 'function') {
            window.chonMucKhamPha('nhan-vat', 'Nhân vật');
          }
        }
      },
      {
        title: '🏰 Bản Đồ & Danh Mục Di Tích Quốc Gia Đặc Biệt',
        meta: 'Khám phá',
        keywords: 'di tich ban do thang long co loa bach dang hue dien bien phu',
        run: function () {
          if (typeof window.chonMucKhamPha === 'function') {
            window.chonMucKhamPha('di-tich', 'Di tích');
          }
        }
      },
      {
        title: '📚 Tủ Sách Tinh Hoa Sử Việt (Đại Việt Sử Ký, Binh Thư…)',
        meta: 'Khám phá',
        keywords: 'sach su ky binh thu yếu luoc lam son nhat ky trong tu',
        run: function () {
          if (typeof window.chonMucKhamPha === 'function') {
            window.chonMucKhamPha('sach', 'Sách');
          }
        }
      },
      {
        title: '🎬 Thư Viện Video Tư Liệu Lịch Sử',
        meta: 'Khám phá',
        keywords: 'video phim tu lieu lich su',
        run: function () {
          if (typeof window.chonMucKhamPha === 'function') {
            window.chonMucKhamPha('video', 'Video');
          }
        }
      },
      {
        title: '📜 Gọi Trợ Lý AI Sử Quan Ảo',
        meta: 'Công cụ AI',
        keywords: 'su quan ao tro ly ai hoi dap lich su',
        run: function () {
          if (typeof window.moModalSuQuanAo === 'function') {
            window.moModalSuQuanAo();
          }
        }
      },
      {
        title: '🌓 Chuyển Đổi Giao Diện Sơn Mài Tối ⇄ Trúc Thư Sáng',
        meta: 'Giao diện',
        keywords: 'doi giao dien sang toi truc thu son mai muc co dark light mode',
        run: function () {
          if (typeof window.toggleDclsTheme === 'function') {
            window.toggleDclsTheme();
          }
        }
      }
    ];
  }

  function navigateSafe(href) {
    if (!href) return;
    try {
      if (
        window.SiteMusic &&
        typeof window.SiteMusic.navigateTo === 'function' &&
        window.location.protocol !== 'file:'
      ) {
        window.SiteMusic.navigateTo(new URL(href, window.location.href).href);
        return;
      }
    } catch (_) {}
    window.location.href = href;
  }

  function ensureFallbackSearchDialog() {
    if (fallbackDialogEl && document.body && document.body.contains(fallbackDialogEl)) {
      return fallbackDialogEl;
    }
    if (!document.body) return null;

    fallbackDialogEl = document.createElement('dialog');
    fallbackDialogEl.id = 'dcls-hero-search-dialog';
    fallbackDialogEl.className = 'dcls-hero-search-dialog';
    fallbackDialogEl.setAttribute('aria-label', 'Tìm kiếm nhanh Dấu Chân Lịch Sử');

    fallbackDialogEl.innerHTML =
      '<div class="dcls-hero-search__header">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">' +
      '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>' +
      '</svg>' +
      '<input type="search" class="dcls-hero-search__input" id="dcls-hero-search-input" placeholder="Tìm chuyên mục, thời kỳ, bảo vật 3D, nhân vật, di tích…" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="dcls-hero-search__close" id="dcls-hero-search-close" aria-label="Đóng hộp thoại tìm kiếm">ESC</button>' +
      '</div>' +
      '<ul class="dcls-hero-search__list" id="dcls-hero-search-list" role="listbox" aria-label="Kết quả tìm kiếm nhanh"></ul>' +
      '<div class="dcls-hero-search__footer">' +
      '<span>↑↓ Di chuyển · Enter Mở nhanh · Esc Đóng</span>' +
      '<span class="dcls-hero-search__count" id="dcls-hero-search-count">0 mục</span>' +
      '</div>';

    document.body.appendChild(fallbackDialogEl);
    fallbackInputEl = fallbackDialogEl.querySelector('#dcls-hero-search-input');
    fallbackListEl = fallbackDialogEl.querySelector('#dcls-hero-search-list');
    fallbackCountEl = fallbackDialogEl.querySelector('#dcls-hero-search-count');

    var closeBtn = fallbackDialogEl.querySelector('#dcls-hero-search-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeQuickSearch);
    }

    /* Light-dismiss chuẩn: kiểm tra cả pointerdown & pointerup ngoài khung hộp thoại */
    fallbackDialogEl.addEventListener('pointerdown', function (e) {
      var rect = fallbackDialogEl.getBoundingClientRect();
      pointerDownOutsideDialog =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
    });
    fallbackDialogEl.addEventListener('pointerup', function (e) {
      if (!pointerDownOutsideDialog) return;
      var rect = fallbackDialogEl.getBoundingClientRect();
      var upOutside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      pointerDownOutsideDialog = false;
      if (upOutside) {
        closeQuickSearch();
      }
    });

    if (fallbackInputEl) {
      fallbackInputEl.addEventListener('input', function () {
        fallbackActiveIdx = 0;
        renderFallbackResults(fallbackInputEl.value);
      });
      fallbackInputEl.addEventListener('keydown', function (e) {
        if (!fallbackFiltered.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          fallbackActiveIdx = (fallbackActiveIdx + 1) % fallbackFiltered.length;
          syncFallbackActiveOption();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          fallbackActiveIdx =
            (fallbackActiveIdx - 1 + fallbackFiltered.length) % fallbackFiltered.length;
          syncFallbackActiveOption();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          var picked = fallbackFiltered[fallbackActiveIdx];
          if (picked && typeof picked.run === 'function') {
            closeQuickSearch();
            picked.run();
          }
        }
      });
    }

    return fallbackDialogEl;
  }

  function renderFallbackResults(rawQuery) {
    if (!fallbackListEl) return;
    var q = normalizeVi(rawQuery);
    var catalog = getFallbackSearchCatalog();
    fallbackFiltered = catalog.filter(function (entry) {
      if (!q) return true;
      var hay = normalizeVi(entry.title + ' ' + entry.meta + ' ' + entry.keywords);
      return hay.indexOf(q) !== -1;
    });

    if (fallbackActiveIdx >= fallbackFiltered.length) {
      fallbackActiveIdx = 0;
    }

    if (fallbackCountEl) {
      fallbackCountEl.textContent = fallbackFiltered.length + ' mục';
    }

    if (!fallbackFiltered.length) {
      fallbackListEl.innerHTML =
        '<li style="padding:18px 12px;text-align:center;opacity:0.75;">Không tìm thấy mục phù hợp. Hãy thử từ khóa khác!</li>';
      return;
    }

    fallbackListEl.innerHTML = fallbackFiltered
      .map(function (entry, idx) {
        var activeCls = idx === fallbackActiveIdx ? ' is-active' : '';
        return (
          '<li role="option" aria-selected="' +
          (idx === fallbackActiveIdx ? 'true' : 'false') +
          '">' +
          '<button type="button" class="dcls-hero-search__item' +
          activeCls +
          '" data-idx="' +
          idx +
          '">' +
          '<span>' +
          escapeHtml(entry.title) +
          '</span>' +
          '<span class="dcls-hero-search__meta">' +
          escapeHtml(entry.meta) +
          '</span>' +
          '</button>' +
          '</li>'
        );
      })
      .join('');

    fallbackListEl.querySelectorAll('.dcls-hero-search__item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-idx') || 0);
        var target = fallbackFiltered[idx];
        if (target && typeof target.run === 'function') {
          closeQuickSearch();
          target.run();
        }
      });
    });
  }

  function syncFallbackActiveOption() {
    if (!fallbackListEl) return;
    var btns = fallbackListEl.querySelectorAll('.dcls-hero-search__item');
    btns.forEach(function (btn, idx) {
      var active = idx === fallbackActiveIdx;
      btn.classList.toggle('is-active', active);
      if (btn.parentElement) {
        btn.parentElement.setAttribute('aria-selected', active ? 'true' : 'false');
      }
      if (active && typeof btn.scrollIntoView === 'function') {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function openQuickSearch(initialQuery) {
    if (hasGlobalAppShellPalette()) {
      window.openDclsCommandPalette(typeof initialQuery === 'string' ? initialQuery : '');
      return;
    }
    var dlg = ensureFallbackSearchDialog();
    if (!dlg) return;
    fallbackActiveIdx = 0;
    if (fallbackInputEl) {
      fallbackInputEl.value = typeof initialQuery === 'string' ? initialQuery : '';
    }
    renderFallbackResults(fallbackInputEl ? fallbackInputEl.value : '');
    if (!dlg.open) {
      if (typeof dlg.showModal === 'function') {
        dlg.showModal();
      } else {
        dlg.setAttribute('open', '');
      }
    }
    if (fallbackInputEl) {
      fallbackInputEl.focus();
    }
  }

  function closeQuickSearch() {
    if (typeof window.closeDclsCommandPalette === 'function') {
      window.closeDclsCommandPalette();
    }
    if (fallbackDialogEl && fallbackDialogEl.open) {
      if (typeof fallbackDialogEl.close === 'function') {
        fallbackDialogEl.close();
      } else {
        fallbackDialogEl.removeAttribute('open');
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. STICKY PILL #SUB-NAVBAR: BỔ SUNG MỤC NEO, SCROLLSPY & MỜ VIỀN MOBILE
     ------------------------------------------------------------------------ */
  var SECTION_DESCRIPTORS = [
    {
      sectionId: 'welcome-banner-3d',
      itemId: 'nav-item-sanh-chinh',
      breadcrumb: 'Sảnh chính — Chọn hành trình'
    },
    {
      sectionId: 'khu-vuc',
      itemId: 'nav-item-hanh-trinh',
      breadcrumb: 'Sảnh chính > Ba hành trình trải nghiệm'
    },
    {
      sectionId: 'interactive-timeline',
      itemId: 'nav-item-dong-lich-su',
      breadcrumb: 'Sảnh chính > Dòng lịch sử Việt Nam'
    },
    {
      sectionId: 'gioi-thieu-du-an',
      itemId: 'nav-item-ve-du-an',
      breadcrumb: 'Sảnh chính > Về dự án'
    }
  ];

  var subNavbarEl = null;
  var subNavMenuEl = null;
  var currentSpySectionId = '';
  var programmaticScrollTargetY = -1;
  var programmaticScrollLockUntil = 0;

  function clearProgrammaticScrollLock() {
    programmaticScrollTargetY = -1;
    programmaticScrollLockUntil = 0;
  }

  function isOverlayModalOpen() {
    var antiqueModal = document.getElementById('antique-modal-overlay');
    if (antiqueModal && antiqueModal.classList.contains('open')) return true;
    var feedbackModal = document.getElementById('web-feedback-overlay');
    if (
      feedbackModal &&
      (feedbackModal.classList.contains('is-open') ||
        feedbackModal.getAttribute('aria-hidden') === 'false')
    ) {
      return true;
    }
    return false;
  }

  function scrollToSection(sectionId) {
    var target = document.getElementById(sectionId);
    if (!target) return;

    if (typeof window.dongTatCaDropdown === 'function') {
      window.dongTatCaDropdown();
    }

    var rect = target.getBoundingClientRect();
    var currentScrollY = window.scrollY || window.pageYOffset || 0;
    var offset = sectionId === 'welcome-banner-3d' ? measuredHeaderHeight : measuredHeaderHeight + 8;
    var destinationY = Math.max(0, Math.round(currentScrollY + rect.top - offset));

    if (!isReducedMotion && Math.abs(destinationY - currentScrollY) > 12) {
      programmaticScrollTargetY = destinationY;
      programmaticScrollLockUntil = Date.now() + 750;
    } else {
      clearProgrammaticScrollLock();
    }

    applyScrollSpyActiveState(sectionId, true);

    window.scrollTo({
      top: destinationY,
      behavior: isReducedMotion ? 'auto' : 'smooth'
    });
  }

  function enhanceSubNavbarStructure() {
    subNavbarEl = document.getElementById('sub-navbar');
    if (!subNavbarEl) return;
    subNavMenuEl = subNavbarEl.querySelector('.sub-navbar__menu');
    if (!subNavMenuEl) return;

    if (!subNavbarEl.getAttribute('aria-label')) {
      subNavbarEl.setAttribute('aria-label', 'Điều hướng chuyên mục Sảnh Chính');
    }

    /* Đảm bảo section.gioi-thieu có id neo chuẩn và các section có tabindex="-1" */
    var gioiThieuSec = document.querySelector('section.gioi-thieu');
    if (gioiThieuSec && !gioiThieuSec.id) {
      gioiThieuSec.id = 'gioi-thieu-du-an';
    }

    SECTION_DESCRIPTORS.forEach(function (desc) {
      var sec = document.getElementById(desc.sectionId);
      if (sec && !sec.hasAttribute('tabindex')) {
        sec.setAttribute('tabindex', '-1');
      }
    });

    var sanhChinhItem = document.getElementById('nav-item-sanh-chinh');
    if (sanhChinhItem) {
      sanhChinhItem.setAttribute('data-scrollspy-section', 'welcome-banner-3d');
      var sanhChinhSelfLink = sanhChinhItem.querySelector(
        '.sub-navbar__dropdown a[href="trang-chinh.html"]'
      );
      if (sanhChinhSelfLink && !sanhChinhSelfLink.hasAttribute('data-dcls-enhanced')) {
        sanhChinhSelfLink.setAttribute('data-dcls-enhanced', 'true');
        sanhChinhSelfLink.setAttribute('aria-current', 'page');
        sanhChinhSelfLink.addEventListener('click', function (ev) {
          ev.preventDefault();
          scrollToSection('welcome-banner-3d');
        });
      }
    }

    /* Chèn Pill "⚔️ HÀNH TRÌNH" & "⏳ DÒNG LỊCH SỬ" ngay sau #nav-item-sanh-chinh */
    var anchorAfterSanhChinh = sanhChinhItem ? sanhChinhItem.nextElementSibling : null;

    if (!document.getElementById('nav-item-hanh-trinh') && document.getElementById('khu-vuc')) {
      var liHanhTrinh = createSectionPillItem(
        'nav-item-hanh-trinh',
        'Ba hành trình',
        'khu-vuc',
        '⚔️ HÀNH TRÌNH',
        'Cuộn tới 3 hành trình: Tàng Thư Các, Thao Trường, Sa Bàn'
      );
      subNavMenuEl.insertBefore(liHanhTrinh, anchorAfterSanhChinh);
    }

    if (
      !document.getElementById('nav-item-dong-lich-su') &&
      document.getElementById('interactive-timeline')
    ) {
      var afterHanhTrinh = document.getElementById('nav-item-hanh-trinh');
      var refNode = afterHanhTrinh ? afterHanhTrinh.nextElementSibling : anchorAfterSanhChinh;
      var liTimeline = createSectionPillItem(
        'nav-item-dong-lich-su',
        'Dòng lịch sử',
        'interactive-timeline',
        '⏳ DÒNG LỊCH SỬ',
        'Cuộn tới Trục Thời Gian Lịch Sử Việt Nam'
      );
      subNavMenuEl.insertBefore(liTimeline, refNode);
    }

    /* Chèn Pill "📋 VỀ DỰ ÁN" ngay trước mục "Góp ý Web" */
    if (
      !document.getElementById('nav-item-ve-du-an') &&
      document.getElementById('gioi-thieu-du-an')
    ) {
      var gopYItem = subNavMenuEl.querySelector('li[data-name="Góp ý Web"]');
      var liVeDuAn = createSectionPillItem(
        'nav-item-ve-du-an',
        'Về dự án',
        'gioi-thieu-du-an',
        '📋 VỀ DỰ ÁN',
        'Cuộn tới phần Giới thiệu dự án Dấu Chân Lịch Sử'
      );
      if (gopYItem) {
        subNavMenuEl.insertBefore(liVeDuAn, gopYItem);
      } else {
        subNavMenuEl.appendChild(liVeDuAn);
      }
    }
  }

  function createSectionPillItem(itemId, dataName, sectionId, labelText, titleText) {
    var li = document.createElement('li');
    li.className = 'sub-navbar__item';
    li.id = itemId;
    li.setAttribute('data-name', dataName);
    li.setAttribute('data-scrollspy-section', sectionId);

    var a = document.createElement('a');
    a.href = '#' + sectionId;
    a.className = 'sub-navbar__link';
    a.setAttribute('data-scrollspy-link', sectionId);
    a.setAttribute('title', titleText);
    a.textContent = labelText;

    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      scrollToSection(sectionId);
    });

    li.appendChild(a);
    return li;
  }

  function centerActivePillHorizontally(itemEl) {
    if (!subNavMenuEl || !itemEl) return;
    if (subNavMenuEl.scrollWidth <= subNavMenuEl.clientWidth + 4) return;
    if (subNavMenuEl.querySelector('.sub-navbar__item.is-open')) return;

    var menuRect = subNavMenuEl.getBoundingClientRect();
    var itemRect = itemEl.getBoundingClientRect();
    var safePad = 32;

    /* Chỉ cuộn thanh Pill ngang khi mục đang active bị khuất hoặc chạm vùng mờ hai mép */
    if (
      itemRect.left >= menuRect.left + safePad &&
      itemRect.right <= menuRect.right - safePad
    ) {
      return;
    }

    var currentLeft = subNavMenuEl.scrollLeft;
    var delta = itemRect.left + itemRect.width / 2 - (menuRect.left + menuRect.width / 2);
    if (Math.abs(delta) < 12) return;

    var maxScroll = Math.max(0, subNavMenuEl.scrollWidth - subNavMenuEl.clientWidth);
    var nextScrollLeft = Math.max(0, Math.min(maxScroll, Math.round(currentLeft + delta)));
    try {
      subNavMenuEl.scrollTo({
        left: nextScrollLeft,
        behavior: isReducedMotion ? 'auto' : 'smooth'
      });
    } catch (_) {
      subNavMenuEl.scrollLeft = nextScrollLeft;
    }
  }

  function applyScrollSpyActiveState(activeSectionId, forceUpdate) {
    if (!subNavMenuEl || !activeSectionId) return;
    if (!forceUpdate && isOverlayModalOpen()) return;
    if (!forceUpdate && currentSpySectionId === activeSectionId) return;

    currentSpySectionId = activeSectionId;
    var matchedDescriptor = null;
    for (var i = 0; i < SECTION_DESCRIPTORS.length; i++) {
      if (SECTION_DESCRIPTORS[i].sectionId === activeSectionId) {
        matchedDescriptor = SECTION_DESCRIPTORS[i];
        break;
      }
    }
    if (!matchedDescriptor) return;

    var allItems = subNavMenuEl.querySelectorAll('.sub-navbar__item');
    var activeItemEl = null;

    allItems.forEach(function (item) {
      var isMatch = item.id === matchedDescriptor.itemId;
      item.classList.toggle('active', isMatch);
      item.classList.toggle('is-scrollspy-active', isMatch);

      var link = item.querySelector(':scope > .sub-navbar__link');
      if (link) {
        link.classList.toggle('target-current', isMatch);
        if (isMatch) {
          link.setAttribute('aria-current', 'true');
          activeItemEl = item;
        } else {
          link.removeAttribute('aria-current');
        }
      }
    });

    if (matchedDescriptor.breadcrumb) {
      var bc = document.getElementById('breadcrumb-current');
      if (bc) bc.textContent = matchedDescriptor.breadcrumb;
    }

    if (activeItemEl) {
      centerActivePillHorizontally(activeItemEl);
    }
  }

  function evaluateScrollSpyFromViewport() {
    if (isOverlayModalOpen()) return;

    var scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    if (programmaticScrollLockUntil > Date.now()) {
      if (
        programmaticScrollTargetY >= 0 &&
        Math.abs(scrollY - programmaticScrollTargetY) <= 10
      ) {
        clearProgrammaticScrollLock();
      } else {
        return;
      }
    } else if (programmaticScrollLockUntil !== 0) {
      clearProgrammaticScrollLock();
    }

    var viewportH = window.innerHeight || document.documentElement.clientHeight || 800;
    var docH = Math.max(
      document.body ? document.body.scrollHeight : 0,
      document.documentElement ? document.documentElement.scrollHeight : 0
    );

    /* Khi ở sát đầu trang, luôn làm sáng mục mở đầu Sảnh Chính */
    if (scrollY <= 64) {
      applyScrollSpyActiveState('welcome-banner-3d', false);
      return;
    }

    /* Khi chạm đáy trang, ưu tiên mục cuối cùng hiện hữu */
    if (viewportH + scrollY >= docH - 36) {
      for (var k = SECTION_DESCRIPTORS.length - 1; k >= 0; k--) {
        if (document.getElementById(SECTION_DESCRIPTORS[k].sectionId)) {
          applyScrollSpyActiveState(SECTION_DESCRIPTORS[k].sectionId, false);
          return;
        }
      }
    }

    /* Đường chuẩn đọc (Focal Reading Line) nằm ngay dưới Sticky Header + 24% chiều cao khả dụng */
    var focalLine = measuredHeaderHeight + Math.max(48, (viewportH - measuredHeaderHeight) * 0.24);
    var bestId = SECTION_DESCRIPTORS[0].sectionId;

    for (var i = 0; i < SECTION_DESCRIPTORS.length; i++) {
      var sec = document.getElementById(SECTION_DESCRIPTORS[i].sectionId);
      if (!sec) continue;
      var rect = sec.getBoundingClientRect();
      if (rect.top <= focalLine) {
        bestId = SECTION_DESCRIPTORS[i].sectionId;
      }
    }

    applyScrollSpyActiveState(bestId, false);
  }

  function initScrollSpyObserver() {
    if (typeof IntersectionObserver === 'function') {
      var io = new IntersectionObserver(
        function () {
          evaluateScrollSpyFromViewport();
        },
        {
          root: null,
          rootMargin: '-140px 0px -52% 0px',
          threshold: [0, 0.25, 0.6]
        }
      );

      SECTION_DESCRIPTORS.forEach(function (desc) {
        var el = document.getElementById(desc.sectionId);
        if (el) io.observe(el);
      });
    }

    if ('onscrollend' in window) {
      window.addEventListener(
        'scrollend',
        function () {
          clearProgrammaticScrollLock();
          evaluateScrollSpyFromViewport();
        },
        { passive: true }
      );
    }

    window.addEventListener('wheel', clearProgrammaticScrollLock, { passive: true });
    window.addEventListener('touchstart', clearProgrammaticScrollLock, { passive: true });

    /* Theo dõi khi đóng Modal cổ vật / Góp ý để khôi phục ScrollSpy tức thời */
    if (typeof MutationObserver === 'function') {
      var antiqueModal = document.getElementById('antique-modal-overlay');
      if (antiqueModal) {
        new MutationObserver(function () {
          if (!antiqueModal.classList.contains('open')) {
            currentSpySectionId = '';
            evaluateScrollSpyFromViewport();
          }
        }).observe(antiqueModal, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. HIỆU ỨNG MỜ VIỀN HAI BÊN TRÊN MOBILE & MENU CON NỔI KHÔNG BỊ CẮT
     ------------------------------------------------------------------------ */
  function updateSubNavEdgeFades() {
    if (!subNavbarEl || !subNavMenuEl) return;

    var hasOpenDropdown = !!subNavMenuEl.querySelector('.sub-navbar__item.is-open');
    if (hasOpenDropdown) {
      subNavbarEl.classList.remove('has-fade-start', 'has-fade-end');
      return;
    }

    var maxScroll = subNavMenuEl.scrollWidth - subNavMenuEl.clientWidth;
    if (maxScroll <= 3) {
      subNavMenuEl.classList.remove('more-start', 'more-end');
      subNavbarEl.classList.remove('has-fade-start', 'has-fade-end');
      return;
    }

    var sl = Math.round(subNavMenuEl.scrollLeft);
    var moreStart = sl > 4;
    var moreEnd = sl < maxScroll - 4;

    subNavMenuEl.classList.toggle('more-start', moreStart);
    subNavMenuEl.classList.toggle('more-end', moreEnd);
    subNavbarEl.classList.toggle('has-fade-start', moreStart);
    subNavbarEl.classList.toggle('has-fade-end', moreEnd);
  }

  function syncOpenDropdownPosition() {
    if (!subNavMenuEl) return;
    var dropdownItems = subNavMenuEl.querySelectorAll('.sub-navbar__item.has-dropdown');
    var menuComputed = window.getComputedStyle(subNavMenuEl);
    var isHorizontalScroller =
      menuComputed.overflowX === 'auto' ||
      menuComputed.overflowX === 'scroll' ||
      window.innerWidth <= 1080;

    dropdownItems.forEach(function (item) {
      var dd = item.querySelector(':scope > .sub-navbar__dropdown');
      var trigger = item.querySelector(':scope > .sub-navbar__link');
      if (!dd || !trigger) return;

      if (!item.classList.contains('is-open') || !isHorizontalScroller) {
        dd.removeAttribute('data-dcls-fixed-dropdown');
        dd.style.removeProperty('--dcls-dd-top');
        dd.style.removeProperty('--dcls-dd-left');
        return;
      }

      dd.setAttribute('data-dcls-fixed-dropdown', 'true');
      var trigRect = trigger.getBoundingClientRect();
      var ddRect = dd.getBoundingClientRect();
      var ddWidth = ddRect.width || 240;
      var vw = window.innerWidth || document.documentElement.clientWidth || 375;

      var topPx = Math.max(56, Math.round(trigRect.bottom + 6));
      var centeredLeft = trigRect.left + trigRect.width / 2 - ddWidth / 2;
      var clampedLeft = Math.max(12, Math.min(vw - ddWidth - 12, Math.round(centeredLeft)));

      dd.style.setProperty('--dcls-dd-top', topPx + 'px');
      dd.style.setProperty('--dcls-dd-left', clampedLeft + 'px');
    });
  }

  function initSubNavOverflowAndDropdownWatchers() {
    if (!subNavMenuEl) return;

    subNavMenuEl.addEventListener(
      'scroll',
      function () {
        updateSubNavEdgeFades();
        syncOpenDropdownPosition();
      },
      { passive: true }
    );

    /* IntersectionObserver trên phần tử đầu & cuối chuẩn scrollability-affordance-hints */
    if (typeof IntersectionObserver === 'function') {
      var firstChild = subNavMenuEl.firstElementChild;
      var lastChild = subNavMenuEl.lastElementChild;
      if (firstChild && lastChild) {
        var edgeObserver = new IntersectionObserver(
          function () {
            updateSubNavEdgeFades();
          },
          { root: subNavMenuEl, threshold: 0.98, rootMargin: '1px' }
        );
        edgeObserver.observe(firstChild);
        edgeObserver.observe(lastChild);
      }
    }

    /* Theo dõi tức thời khi người dùng mở/đóng .sub-navbar__item.is-open */
    if (typeof MutationObserver === 'function') {
      var ddMutObserver = new MutationObserver(function () {
        updateSubNavEdgeFades();
        syncOpenDropdownPosition();
      });
      subNavMenuEl.querySelectorAll('.sub-navbar__item.has-dropdown').forEach(function (item) {
        ddMutObserver.observe(item, { attributes: true, attributeFilter: ['class'] });

        /* Đóng menu con gọn gàng khi người dùng nhấn Tab rời khỏi toàn bộ mục cha */
        item.addEventListener('focusout', function (ev) {
          if (ev.relatedTarget && !item.contains(ev.relatedTarget)) {
            item.classList.remove('is-open');
            var trig = item.querySelector(':scope > .sub-navbar__link');
            if (trig) trig.setAttribute('aria-expanded', 'false');
          }
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. ĐĂNG KÝ SỰ KIỆN TOÀN CỤC & KHỞI ĐỘNG HỆ THỐNG (BOOT)
     ------------------------------------------------------------------------ */
  function onWindowScrollOrResize() {
    if (scrollRafPending) return;
    scrollRafPending = true;
    window.requestAnimationFrame(function () {
      scrollRafPending = false;
      syncStickyScrolledState();
      evaluateScrollSpyFromViewport();
      updateSubNavEdgeFades();
      syncOpenDropdownPosition();
    });
  }

  function bindGlobalEvents() {
    window.addEventListener('scroll', onWindowScrollOrResize, { passive: true });
    window.addEventListener(
      'resize',
      function () {
        updateHeaderOffsetVar();
        onWindowScrollOrResize();
      },
      { passive: true }
    );

    window.addEventListener('dcls-theme-change', function () {
      syncTrangChinhThemeClasses();
    });

    window.addEventListener('storage', function (ev) {
      if (!ev || ev.key === 'dcls_theme') {
        syncTrangChinhThemeClasses();
      }
    });

    /* Lắng nghe sự thay đổi prefers-color-scheme hệ điều hành khi chưa ghim thủ công */
    try {
      if (window.matchMedia) {
        var schemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        var onSchemeChange = function () {
          syncTrangChinhThemeClasses();
        };
        if (typeof schemeQuery.addEventListener === 'function') {
          schemeQuery.addEventListener('change', onSchemeChange);
        } else if (typeof schemeQuery.addListener === 'function') {
          schemeQuery.addListener(onSchemeChange);
        }
      }
    } catch (_) {}

    /* Hỗ trợ click nút Tìm kiếm & phím tắt Ctrl+K / Cmd+K khi chạy độc lập chưa nạp app-shell.js */
    document.addEventListener('click', function (ev) {
      if (hasGlobalAppShellPalette()) return;
      var trig =
        ev.target &&
        ev.target.closest &&
        ev.target.closest('[data-dcls-cmd-trigger], #dcls-cmd-trigger-btn, .navbar__btn--search');
      if (trig) {
        ev.preventDefault();
        openQuickSearch('');
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (hasGlobalAppShellPalette()) return;
      if (
        (ev.ctrlKey || ev.metaKey) &&
        !ev.altKey &&
        !ev.shiftKey &&
        String(ev.key).toLowerCase() === 'k'
      ) {
        ev.preventDefault();
        if (fallbackDialogEl && fallbackDialogEl.open) {
          closeQuickSearch();
        } else {
          openQuickSearch('');
        }
      }
    });
  }

  function bootTrangChinhHeroNav() {
    syncTrangChinhThemeClasses();
    headerWrapperEl = document.getElementById('site-header-wrapper');

    initNavbarGlobalSearchButton();
    enhanceSubNavbarStructure();
    updateHeaderOffsetVar();

    if (headerWrapperEl && typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(function () {
        updateHeaderOffsetVar();
        updateSubNavEdgeFades();
        syncOpenDropdownPosition();
      });
      ro.observe(headerWrapperEl);
    }

    initScrollSpyObserver();
    initSubNavOverflowAndDropdownWatchers();
    syncStickyScrolledState();
    evaluateScrollSpyFromViewport();
    updateSubNavEdgeFades();
  }

  syncTrangChinhThemeClasses();
  bindGlobalEvents();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootTrangChinhHeroNav);
  } else {
    bootTrangChinhHeroNav();
  }

  window.DclsTrangChinhHeroNav = {
    agentId: 'A13',
    taskRange: 'T0253-T0273',
    openQuickSearch: openQuickSearch,
    closeQuickSearch: closeQuickSearch,
    scrollToSection: scrollToSection,
    refreshScrollSpy: evaluateScrollSpyFromViewport,
    refreshEdgeFades: updateSubNavEdgeFades,
    syncDropdownPosition: syncOpenDropdownPosition
  };
})(window, document);
