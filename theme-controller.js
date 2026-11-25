// =========================================================================
// BỘ ĐIỀU KHIỂN GIAO DIỆN TOÀN CỤC — DẤU CHÂN LỊCH SỬ (ENTERPRISE EDITION)
// Agent: A08 | Phân khu: Mục Chính 1 (LEAD-01) | Dải công việc: T0148-T0168
// Chủ đề kép: "Mực Cổ / Sơn Mài Hoàng Kim" (dark) & "Trúc Thư / Giấy Điệp" (truc-thu)
// Tính năng: Chống FOUC tức thời · Tự động di trú quanAnhHoi_theme · Đồng bộ đa tab
//            Truyền data-theme xuyên Seamless Iframe (Safari fix) · Icon SVG Đông Sơn
// =========================================================================

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'dcls_theme';
  const LEGACY_QAH_STORAGE_KEY = 'quanAnhHoi_theme';
  const IFRAME_SYNC_MSG_TYPE = 'dcls-theme-sync';

  // Biểu tượng SVG sắc nét: Mặt Trời Trống Đồng Đông Sơn (chuyển sang Sáng / Trúc Thư)
  const SVG_MAT_TROI_DONG_SON =
    '<svg class="dcls-theme-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="3.4" fill="currentColor"/>' +
      '<circle cx="12" cy="12" r="6.2" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M12 1.6L13.35 5.2H10.65L12 1.6ZM12 22.4L10.65 18.8H13.35L12 22.4ZM1.6 12L5.2 10.65V13.35L1.6 12ZM22.4 12L18.8 13.35V10.65L22.4 12ZM4.65 4.65L8.15 6.25L6.25 8.15L4.65 4.65ZM19.35 19.35L15.85 17.75L17.75 15.85L19.35 19.35ZM19.35 4.65L17.75 8.15L15.85 6.25L19.35 4.65ZM4.65 19.35L6.25 15.85L8.15 17.75L4.65 19.35Z" fill="currentColor"/>' +
    '</svg>';

  // Biểu tượng SVG sắc nét: Trăng Khuyết Mực Cổ & Sao Khuê (chuyển sang Tối / Mực Cổ)
  const SVG_TRANG_MUC_CO =
    '<svg class="dcls-theme-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M20.35 14.45A8.4 8.4 0 0 1 9.55 3.65a8.45 8.45 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" fill="currentColor" fill-opacity="0.16"/>' +
      '<path d="M17.6 3.6L18.25 5.35L20 6L18.25 6.65L17.6 8.4L16.95 6.65L15.2 6L16.95 5.35L17.6 3.6Z" fill="currentColor"/>' +
    '</svg>';

  let isInternalSyncing = false;
  const boundFrames = new WeakSet();

  // Chuẩn hóa tên theme để tương thích ngược hoàn toàn ('light' -> 'truc-thu', 'muc-co' -> 'dark')
  function chuanHoaTenTheme(rawTheme) {
    if (!rawTheme || typeof rawTheme !== 'string') return null;
    const normalized = rawTheme.trim().toLowerCase();
    if (normalized === 'truc-thu' || normalized === 'light') {
      return 'truc-thu';
    }
    if (normalized === 'dark' || normalized === 'muc-co') {
      return 'dark';
    }
    return null;
  }

  // Gắn định danh trang lên <html> ngay lập tức để CSS phân vùng chính xác trước khi <body> render
  function ganNhanTrangHienTai() {
    try {
      const path = (window.location && window.location.pathname ? window.location.pathname : '').toLowerCase();
      const match = path.match(/([a-z0-9-]+)\.html$/);
      const slug = match ? match[1] : (path.endsWith('/') || path === '' ? 'index' : '');
      if (slug) {
        document.documentElement.setAttribute('data-dcls-page', slug);
        const isCanvasPage =
          slug === 'sa-ban' ||
          slug === 'sa-ban-3d' ||
          slug === 'sa-ban-nhu-nguyet' ||
          slug === 'tran-do-nhap-vai' ||
          slug === 'sanh-game' ||
          slug === 'index';
        if (isCanvasPage) {
          document.documentElement.setAttribute('data-dcls-canvas-page', 'true');
        }
      }
    } catch (_) {}
  }

  // 1. Tự động di trú khóa cũ quanAnhHoi_theme sang khóa chuẩn dcls_theme
  function diTruKhoaCuSangChuan() {
    try {
      const legacyVal = localStorage.getItem(LEGACY_QAH_STORAGE_KEY);
      const currentStdVal = chuanHoaTenTheme(localStorage.getItem(THEME_STORAGE_KEY));

      if (legacyVal !== null) {
        const migrated = chuanHoaTenTheme(legacyVal);
        if (!currentStdVal && migrated) {
          localStorage.setItem(THEME_STORAGE_KEY, migrated);
        }
        localStorage.removeItem(LEGACY_QAH_STORAGE_KEY);
        return currentStdVal || migrated;
      }

      // Chuẩn hóa nếu trước đó dcls_theme lỡ lưu giá trị 'light'
      const rawStd = localStorage.getItem(THEME_STORAGE_KEY);
      if (rawStd === 'light') {
        localStorage.setItem(THEME_STORAGE_KEY, 'truc-thu');
        return 'truc-thu';
      }
      return currentStdVal;
    } catch (_) {
      return null;
    }
  }

  // Đọc theme truyền qua URL hoặc từ cửa sổ cha (Seamless Frame của site-music.js)
  function layThemeTuNguCanhNhung() {
    try {
      if (window.location && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const urlTheme = chuanHoaTenTheme(params.get('dcls_theme') || params.get('theme'));
        if (urlTheme) return urlTheme;
      }
    } catch (_) {}

    if (window.self !== window.top) {
      try {
        const parentDoc = window.top && window.top.document;
        if (parentDoc && parentDoc.documentElement) {
          const parentTheme = chuanHoaTenTheme(parentDoc.documentElement.getAttribute('data-theme'));
          if (parentTheme) return parentTheme;
        }
      } catch (_) {}
    }
    return null;
  }

  // Xác định theme ban đầu (chạy đồng bộ ngay trong <head> để chống chớp FOUC)
  function xacDinhThemeBanDau() {
    const migratedOrSaved = diTruKhoaCuSangChuan();
    const embeddedTheme = layThemeTuNguCanhNhung();
    if (embeddedTheme) {
      return embeddedTheme;
    }
    if (migratedOrSaved) {
      return migratedOrSaved;
    }
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'truc-thu';
      }
    } catch (_) {}
    return 'dark';
  }

  // Cập nhật các thẻ <meta name="color-scheme"> và <meta name="theme-color">
  function dongBoTheMeta(actualTheme) {
    const isTrucThu = (actualTheme === 'truc-thu');
    const scheme = isTrucThu ? 'light' : 'dark';

    try {
      let metaColorScheme = document.querySelector('meta[name="color-scheme"]');
      if (!metaColorScheme && document.head) {
        metaColorScheme = document.createElement('meta');
        metaColorScheme.setAttribute('name', 'color-scheme');
        document.head.insertBefore(metaColorScheme, document.head.firstChild);
      }
      if (metaColorScheme) {
        metaColorScheme.setAttribute('content', scheme);
      }

      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor) {
        metaThemeColor.setAttribute('content', isTrucThu ? '#F5EFE0' : '#8B2500');
      }
    } catch (_) {}
  }

  // Đồng bộ class trên <body> (cả theme-truc-thu chuẩn và theme-muc-co của Quần Anh Hội)
  function dongBoClassBody(actualTheme) {
    if (!document.body) return;
    const isTrucThu = (actualTheme === 'truc-thu');
    document.body.classList.toggle('theme-truc-thu', isTrucThu);
    document.body.classList.toggle('theme-muc-co', !isTrucThu);
  }

  // 4. Truyền data-theme & colorScheme vào Seamless Frame của site-music.js (khắc phục lỗi Safari iframe)
  function dongBoIframeCon(actualTheme) {
    const isTrucThu = (actualTheme === 'truc-thu');
    const scheme = isTrucThu ? 'light' : 'dark';
    const frameBg = isTrucThu ? '#F4EEDF' : '#110B08';

    const frames = [];
    const navFrame = document.getElementById('site-nav-frame');
    if (navFrame) frames.push(navFrame);

    document.querySelectorAll('iframe[data-dcls-theme-sync]').forEach((f) => {
      if (frames.indexOf(f) === -1) frames.push(f);
    });

    frames.forEach((frame) => {
      try {
        frame.setAttribute('data-theme', actualTheme);
        frame.style.colorScheme = scheme;
        if (frame.id === 'site-nav-frame') {
          frame.style.backgroundColor = frameBg;
        }
      } catch (_) {}

      // Đồng bộ trực tiếp vào contentDocument nếu cùng origin
      try {
        const childDoc = frame.contentDocument;
        if (childDoc && childDoc.documentElement) {
          childDoc.documentElement.setAttribute('data-theme', actualTheme);
          childDoc.documentElement.style.colorScheme = scheme;
          if (childDoc.body) {
            childDoc.body.classList.toggle('theme-truc-thu', isTrucThu);
            childDoc.body.classList.toggle('theme-muc-co', !isTrucThu);
          }
        }
      } catch (_) {}

      // Gửi tín hiệu postMessage chuẩn cho iframe con (hỗ trợ phản ứng tức thời trên Safari)
      try {
        const childWin = frame.contentWindow;
        if (childWin && window.location && window.location.origin && window.location.origin !== 'null') {
          childWin.postMessage({ type: IFRAME_SYNC_MSG_TYPE, theme: actualTheme }, window.location.origin);
        } else if (childWin && typeof childWin.setDclsTheme === 'function') {
          childWin.setDclsTheme(actualTheme);
        }
      } catch (_) {}

      ganSuKienLoadChoFrame(frame);
    });
  }

  function ganSuKienLoadChoFrame(frame) {
    if (!frame || boundFrames.has(frame)) return;
    boundFrames.add(frame);
    frame.addEventListener('load', function () {
      dongBoIframeCon(window.getDclsTheme());
    });
  }

  // Theo dõi khi site-music.js khởi tạo lười (lazy-create) #site-nav-frame
  function theoDoiSeamlessFrame() {
    const existing = document.getElementById('site-nav-frame');
    if (existing) {
      ganSuKienLoadChoFrame(existing);
      dongBoIframeCon(window.getDclsTheme());
    }

    if (typeof MutationObserver !== 'undefined') {
      const rootTarget = document.body || document.documentElement;
      if (!rootTarget) return;
      const observer = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
          const added = mutations[i].addedNodes;
          for (let j = 0; j < added.length; j++) {
            const node = added[j];
            if (node && node.nodeType === 1 && (node.id === 'site-nav-frame' || node.hasAttribute('data-dcls-theme-sync'))) {
              ganSuKienLoadChoFrame(node);
              dongBoIframeCon(window.getDclsTheme());
            }
          }
        }
      });
      observer.observe(rootTarget, { childList: true });
    }
  }

  // 5. Cập nhật nhãn và biểu tượng SVG Mặt Trời Đông Sơn / Trăng Mực Cổ sắc nét
  function capNhatTrangThaiCacNutBam() {
    const actualTheme = window.getDclsTheme();
    const isTrucThu = (actualTheme === 'truc-thu');
    const targetSvg = isTrucThu ? SVG_TRANG_MUC_CO : SVG_MAT_TROI_DONG_SON;
    const targetText = isTrucThu ? 'Mực Cổ' : 'Trúc Thư';
    const targetLabel = isTrucThu
      ? 'Chuyển sang giao diện Mực Cổ (Tối)'
      : 'Chuyển sang giao diện Trúc Thư / Giấy Điệp (Sáng)';

    const buttons = document.querySelectorAll('.btn-theme-toggle');
    buttons.forEach((btn) => {
      let iconSpan = btn.querySelector('.theme-toggle-icon');
      const textSpan = btn.querySelector('.theme-toggle-text');

      if (!iconSpan && !textSpan) {
        iconSpan = document.createElement('span');
        iconSpan.className = 'theme-toggle-icon';
        iconSpan.setAttribute('aria-hidden', 'true');
        btn.appendChild(iconSpan);
      }

      if (iconSpan) {
        iconSpan.setAttribute('aria-hidden', 'true');
        iconSpan.innerHTML = targetSvg;
      }
      if (textSpan) {
        textSpan.textContent = targetText;
      }

      btn.setAttribute('data-theme-state', actualTheme);
      btn.setAttribute('title', targetLabel);
      btn.setAttribute('aria-label', targetLabel);
    });

    // Đồng bộ nút #theme-toggle riêng của Quần Anh Hội nếu có trên trang
    const qahToggleBtn = document.getElementById('theme-toggle');
    if (qahToggleBtn && !qahToggleBtn.classList.contains('btn-theme-toggle')) {
      let qahIcon = document.getElementById('theme-toggle-icon') || qahToggleBtn.querySelector('.theme-toggle-icon');
      if (!qahIcon) {
        qahIcon = document.createElement('span');
        qahIcon.id = 'theme-toggle-icon';
        qahIcon.setAttribute('aria-hidden', 'true');
        qahToggleBtn.innerHTML = '';
        qahToggleBtn.appendChild(qahIcon);
      } else {
        qahIcon.setAttribute('aria-hidden', 'true');
      }
      qahIcon.innerHTML = targetSvg;
      qahToggleBtn.setAttribute('data-theme-state', actualTheme);
      qahToggleBtn.setAttribute('title', targetLabel);
      qahToggleBtn.setAttribute('aria-label', targetLabel);
    }
  }

  // Thực thi áp dụng theme tập trung
  function thucThiApDungTheme(themeName, opts) {
    const options = Object.assign(
      { persist: true, syncChildren: true, syncParent: true, emitEvent: true },
      opts || {}
    );

    const normalized = chuanHoaTenTheme(themeName);
    const actualTheme = normalized || 'dark';
    const isTrucThu = (actualTheme === 'truc-thu');
    const scheme = isTrucThu ? 'light' : 'dark';

    // 2. Thiết lập data-theme và colorScheme ngay lập tức để thanh cuộn gốc & input không chớp FOUC
    document.documentElement.setAttribute('data-theme', actualTheme);
    document.documentElement.style.colorScheme = scheme;
    dongBoClassBody(actualTheme);
    dongBoTheMeta(actualTheme);

    if (options.persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, actualTheme);
        localStorage.removeItem(LEGACY_QAH_STORAGE_KEY);
      } catch (_) {}
    }

    // Chốt chặn tương thích ngược: nếu script cục bộ (VD: quan-anh-hoi.html) ghi đè data-theme="light"
    // ngay sau khi gọi setDclsTheme, khôi phục lại giá trị chuẩn 'truc-thu' ở microtask kế tiếp
    if (typeof queueMicrotask === 'function') {
      queueMicrotask(() => {
        if (document.documentElement.getAttribute('data-theme') === 'light') {
          document.documentElement.setAttribute('data-theme', 'truc-thu');
          document.documentElement.style.colorScheme = 'light';
        }
        try {
          if (localStorage.getItem(LEGACY_QAH_STORAGE_KEY) !== null) {
            localStorage.removeItem(LEGACY_QAH_STORAGE_KEY);
          }
        } catch (_) {}
        capNhatTrangThaiCacNutBam();
      });
    }

    capNhatTrangThaiCacNutBam();

    if (options.syncChildren) {
      dongBoIframeCon(actualTheme);
    }

    // Nếu người dùng bấm đổi theme từ bên trong Seamless Iframe, đồng bộ ngược lên cửa sổ cha
    if (options.syncParent && window.self !== window.top && !isInternalSyncing) {
      try {
        if (window.top && window.location && window.location.origin && window.location.origin !== 'null') {
          window.top.postMessage({ type: IFRAME_SYNC_MSG_TYPE, theme: actualTheme }, window.location.origin);
        } else if (window.top && typeof window.top.setDclsTheme === 'function') {
          window.top.setDclsTheme(actualTheme);
        }
      } catch (_) {}
    }

    if (options.emitEvent) {
      window.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: actualTheme } }));
    }
  }

  // =========================================================================
  // KHỞI CHẠY ĐỒNG BỘ CHỐNG FOUC NGAY KHI NẠP TỆP
  // =========================================================================
  ganNhanTrangHienTai();
  const initialTheme = xacDinhThemeBanDau();
  document.documentElement.setAttribute('data-theme', initialTheme);
  document.documentElement.style.colorScheme = (initialTheme === 'truc-thu') ? 'light' : 'dark';
  dongBoTheMeta(initialTheme);

  if (document.body) {
    dongBoClassBody(initialTheme);
  }

  // =========================================================================
  // CÁC API TOÀN CỤC BẢO TOÀN 100% HỢP ĐỒNG TƯƠNG THÍCH NGƯỢC
  // =========================================================================
  window.setDclsTheme = function (themeName) {
    thucThiApDungTheme(themeName, {
      persist: true,
      syncChildren: true,
      syncParent: true,
      emitEvent: true
    });
  };

  window.toggleDclsTheme = function () {
    const current = window.getDclsTheme();
    const next = (current === 'truc-thu') ? 'dark' : 'truc-thu';
    window.setDclsTheme(next);
  };

  window.getDclsTheme = function () {
    const attr = document.documentElement.getAttribute('data-theme');
    return chuanHoaTenTheme(attr) || 'dark';
  };

  // =========================================================================
  // SỰ KIỆN ĐỒNG BỘ ĐA TAB, SEAMLESS IFRAME & HỆ ĐIỀU HÀNH
  // =========================================================================

  // 3. Lắng nghe sự kiện storage để đồng bộ tức khắc giữa mọi tab đang mở
  window.addEventListener('storage', function (event) {
    if (!event) return;

    if (event.key === THEME_STORAGE_KEY || event.key === LEGACY_QAH_STORAGE_KEY) {
      const nextFromStorage = chuanHoaTenTheme(event.newValue);
      if (event.key === LEGACY_QAH_STORAGE_KEY && nextFromStorage) {
        try {
          localStorage.setItem(THEME_STORAGE_KEY, nextFromStorage);
          localStorage.removeItem(LEGACY_QAH_STORAGE_KEY);
        } catch (_) {}
      }

      const resolvedTheme = nextFromStorage || xacDinhThemeBanDau();
      if (resolvedTheme !== window.getDclsTheme()) {
        isInternalSyncing = true;
        try {
          thucThiApDungTheme(resolvedTheme, {
            persist: false,
            syncChildren: true,
            syncParent: false,
            emitEvent: true
          });
        } finally {
          isInternalSyncing = false;
        }
      }
    } else if (event.key === null) {
      // localStorage.clear() được gọi ở tab khác
      const fallbackTheme = xacDinhThemeBanDau();
      if (fallbackTheme !== window.getDclsTheme()) {
        isInternalSyncing = true;
        try {
          thucThiApDungTheme(fallbackTheme, {
            persist: false,
            syncChildren: true,
            syncParent: false,
            emitEvent: true
          });
        } finally {
          isInternalSyncing = false;
        }
      }
    }
  });

  // 4b. Nhận tín hiệu đổi theme qua postMessage giữa cửa sổ cha & Seamless Frame (Safari fix)
  window.addEventListener('message', function (event) {
    if (!event || !event.data || event.data.type !== IFRAME_SYNC_MSG_TYPE) return;
    if (window.location && window.location.origin && window.location.origin !== 'null') {
      if (event.origin !== window.location.origin) return;
    }

    const incomingTheme = chuanHoaTenTheme(event.data.theme);
    if (!incomingTheme || incomingTheme === window.getDclsTheme()) return;

    isInternalSyncing = true;
    try {
      thucThiApDungTheme(incomingTheme, {
        persist: false,
        syncChildren: true,
        syncParent: false,
        emitEvent: true
      });
    } finally {
      isInternalSyncing = false;
    }
  });

  // Đồng bộ lại khi site-music.js điều hướng nội bộ
  window.addEventListener('sitemusic:navigated', function () {
    dongBoIframeCon(window.getDclsTheme());
    capNhatTrangThaiCacNutBam();
  });

  // Lắng nghe thay đổi theme từ hệ điều hành (chỉ khi người dùng chưa ghim thủ công trong localStorage)
  if (window.matchMedia) {
    const lightMediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const onSystemSchemeChange = function (e) {
      try {
        if (!localStorage.getItem(THEME_STORAGE_KEY) && window.self === window.top) {
          thucThiApDungTheme(e.matches ? 'truc-thu' : 'dark', {
            persist: false,
            syncChildren: true,
            syncParent: false,
            emitEvent: true
          });
        }
      } catch (_) {}
    };

    if (typeof lightMediaQuery.addEventListener === 'function') {
      lightMediaQuery.addEventListener('change', onSystemSchemeChange);
    } else if (typeof lightMediaQuery.addListener === 'function') {
      lightMediaQuery.addListener(onSystemSchemeChange);
    }
  }

  // Khởi tạo trạng thái DOM đầy đủ khi tài liệu sẵn sàng
  function khoiTaoKhiDomSanSang() {
    let savedTheme = null;
    try {
      savedTheme = chuanHoaTenTheme(localStorage.getItem(THEME_STORAGE_KEY));
    } catch (_) {}

    const currentAttr = chuanHoaTenTheme(document.documentElement.getAttribute('data-theme'));
    const resolved = layThemeTuNguCanhNhung() || savedTheme || currentAttr || initialTheme;

    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.style.colorScheme = (resolved === 'truc-thu') ? 'light' : 'dark';
    dongBoClassBody(resolved);
    dongBoTheMeta(resolved);
    capNhatTrangThaiCacNutBam();
    theoDoiSeamlessFrame();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', khoiTaoKhiDomSanSang);
  } else {
    khoiTaoKhiDomSanSang();
  }
})();
