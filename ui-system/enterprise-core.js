/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI BOOTSTRAPPER
 * Tệp: ui-system/enterprise-core.js
 * Phụ trách: Chuyên gia Giao diện & Kỹ sư Phần mềm A10 (Mục Chính 1 · LEAD-01)
 * Gói công việc: T0190–T0210
 * Nhiệm vụ:
 *   1. Chống khởi chạy trùng lặp tuyệt đối qua cờ toàn cục `window.__DCLS_ENTERPRISE_BOOTED__`.
 *   2. Tự động xác định chính xác `basePath` (`./`, `../`, `../../`) cho cả 12 trang gốc
 *      lẫn thư mục con `game-bach-dang-938/` (hỗ trợ HTTP/HTTPS, GitHub Pages subpath & file://).
 *   3. Nạp tuần tự an toàn 8 phân hệ JS chuẩn của Design System:
 *        [1] icons-dongson.js
 *        [2] overlays.js
 *        [3] app-shell.js
 *        [4] motion.js
 *        [5] su-quan-copilot.js
 *        [6] performance-cwv.js
 *        [7] a11y-wcag.js
 *        [8] seo-brand-meta.js
 *   4. Cô lập lỗi từng mô-đun (1 tệp vắng mặt/ngoại tuyến không bao giờ chặn chuỗi nạp
 *      hoặc làm ảnh hưởng logic chấm thi, vật lý game 2D/3D, Firebase Auth/Firestore).
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // 1. Khóa chống nạp trùng toàn cục (Idempotent Singleton Guard)
  if (window.__DCLS_ENTERPRISE_BOOTED__) {
    return;
  }
  window.__DCLS_ENTERPRISE_BOOTED__ = true;

  const BOOT_STARTED_AT = (typeof performance !== 'undefined' && typeof performance.now === 'function')
    ? performance.now()
    : Date.now();

  const THEME_STORAGE_KEY = 'dcls_theme';
  const MODULE_TIMEOUT_MS = 8000;

  // Danh sách 8 phân hệ cốt lõi theo đúng thứ tự phụ thuộc kiến trúc
  const CORE_MODULE_SEQUENCE = Object.freeze([
    { file: 'icons-dongson.js', priority: 'auto', group: 'foundation' },
    { file: 'overlays.js', priority: 'auto', group: 'foundation' },
    { file: 'app-shell.js', priority: 'auto', group: 'shell' },
    { file: 'motion.js', priority: 'auto', group: 'shell' },
    { file: 'su-quan-copilot.js', priority: 'auto', group: 'copilot' },
    { file: 'performance-cwv.js', priority: 'low', group: 'quality' },
    { file: 'a11y-wcag.js', priority: 'auto', group: 'quality' },
    { file: 'seo-brand-meta.js', priority: 'low', group: 'quality' }
  ]);

  // Bắt giữ tham chiếu thẻ <script> hiện hành ngay ở pha đồng bộ
  const currentScriptEl = document.currentScript || timTheScriptEnterpriseCore();

  /**
   * Tìm thẻ <script> nhúng enterprise-core.js khi chạy ở chế độ defer/module/dynamic
   */
  function timTheScriptEnterpriseCore() {
    const scripts = document.querySelectorAll('script[src]');
    for (let i = scripts.length - 1; i >= 0; i -= 1) {
      const rawSrc = scripts[i].getAttribute('src') || '';
      if (/(?:^|[\\/])ui-system[\\/]enterprise-core\.js(?:[?#]|$)/i.test(rawSrc) ||
          /(?:^|[\\/])enterprise-core\.js(?:[?#]|$)/i.test(rawSrc)) {
        return scripts[i];
      }
    }
    return null;
  }

  /**
   * Chuẩn hóa chuỗi tên theme, ánh xạ tương thích ngược 'light' -> 'truc-thu'
   * (xử lý triệt để xung đột cục bộ ở quan-anh-hoi.html theo chỉ thị LEAD-01)
   */
  function chuanHoaTenTheme(rawTheme) {
    if (rawTheme === 'truc-thu' || rawTheme === 'light') {
      return 'truc-thu';
    }
    return 'dark';
  }

  /**
   * Xác định basePath (`./`, `../`, `../../`) và đường dẫn thư mục `ui-system/`
   * hoạt động chính xác trên cả máy chủ web, GitHub Pages subpath và giao thức `file://`.
   */
  function xacDinhDuongDanCoSo() {
    let basePath = './';
    let uiSystemPath = './ui-system/';
    let resolvedUiSystemUrl = '';
    let resolvedRootUrl = '';

    // Chiến lược 1: Suy xuất trực tiếp từ thuộc tính `src` của thẻ <script> enterprise-core.js
    if (currentScriptEl) {
      const rawAttrSrc = (currentScriptEl.getAttribute('src') || '').trim().replace(/\\/g, '/');
      const cleanAttrSrc = rawAttrSrc.split(/[?#]/)[0];

      if (cleanAttrSrc) {
        const marker = 'ui-system/enterprise-core.js';
        const markerIdx = cleanAttrSrc.toLowerCase().lastIndexOf(marker);
        if (markerIdx !== -1) {
          const prefix = cleanAttrSrc.slice(0, markerIdx);
          if (!prefix || prefix === './') {
            basePath = './';
            uiSystemPath = './ui-system/';
          } else if (/^(?:\.\.\/)+$/.test(prefix)) {
            basePath = prefix;
            uiSystemPath = prefix + 'ui-system/';
          } else {
            basePath = prefix.endsWith('/') ? prefix : prefix + '/';
            uiSystemPath = basePath + 'ui-system/';
          }
        }
      }

      if (currentScriptEl.src) {
        try {
          const scriptUrl = new URL(currentScriptEl.src, window.location.href);
          const uiDirUrl = new URL('./', scriptUrl);
          const rootDirUrl = new URL('../', uiDirUrl);
          resolvedUiSystemUrl = uiDirUrl.href;
          resolvedRootUrl = rootDirUrl.href;
        } catch (_) {
          // Bỏ qua nếu môi trường sandbox hạn chế phân giải URL
        }
      }
    }

    // Chiến lược 2: Đối chiếu `<link href=".../ui-system/...">` nếu script được bơm động không qua src chuẩn
    if (basePath === './' && !currentScriptEl) {
      const links = document.querySelectorAll('link[rel="stylesheet"][href]');
      for (let i = 0; i < links.length; i += 1) {
        const href = (links[i].getAttribute('href') || '').trim().replace(/\\/g, '/').split(/[?#]/)[0];
        const uiIdx = href.toLowerCase().indexOf('ui-system/');
        if (uiIdx !== -1) {
          const prefix = href.slice(0, uiIdx);
          if (prefix && /^(?:\.\.\/)+$/.test(prefix)) {
            basePath = prefix;
            uiSystemPath = prefix + 'ui-system/';
          }
          break;
        }
      }
    }

    // Chiến lược 3: Phân tích `window.location.pathname` cho thư mục con `game-bach-dang-938/` và các nhánh con
    const rawPathname = String((window.location && window.location.pathname) || '').replace(/\\/g, '/');
    if (basePath === './') {
      if (/\/game-bach-dang-938\/(?:tests|docs|src|styles)\//i.test(rawPathname)) {
        basePath = '../../';
        uiSystemPath = '../../ui-system/';
      } else if (/\/(?:game-bach-dang-938|ui-pages|tests|docs)\/(?:[^/]*\.html?)?$/i.test(rawPathname)) {
        basePath = '../';
        uiSystemPath = '../ui-system/';
      }
    }

    if (!resolvedUiSystemUrl && window.location && window.location.href) {
      try {
        resolvedRootUrl = new URL(basePath, window.location.href).href;
        resolvedUiSystemUrl = new URL(uiSystemPath, window.location.href).href;
      } catch (_) {}
    }

    return {
      basePath: basePath,
      uiSystemPath: uiSystemPath,
      resolvedRootUrl: resolvedRootUrl,
      resolvedUiSystemUrl: resolvedUiSystemUrl
    };
  }

  const PATH_INFO = xacDinhDuongDanCoSo();

  // Công bố đường dẫn cơ sở lên <html> và biến toàn cục để các mô-đun con tái sử dụng
  if (document.documentElement) {
    document.documentElement.setAttribute('data-dcls-base-path', PATH_INFO.basePath);
  }
  if (typeof window.DCLS_BASE_PATH !== 'string') {
    window.DCLS_BASE_PATH = PATH_INFO.basePath;
  }

  /**
   * Đồng bộ an toàn trạng thái Theme ban đầu cho các trang chưa nhúng trực tiếp theme-controller.js
   * mà KHÔNG ghi đè nếu theme-controller.js đã được nạp trước đó.
   */
  function dongBoThemeDuPhong() {
    const rootEl = document.documentElement;
    if (!rootEl) {
      return;
    }

    const existingAttr = rootEl.getAttribute('data-theme');
    if (!existingAttr) {
      let initialTheme = 'dark';
      try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem('quanAnhHoi_theme');
        if (saved === 'truc-thu' || saved === 'light' || saved === 'dark') {
          initialTheme = chuanHoaTenTheme(saved);
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
          initialTheme = 'truc-thu';
        }
      } catch (_) {}

      rootEl.setAttribute('data-theme', initialTheme);
      const syncBodyClass = function () {
        if (document.body) {
          document.body.classList.toggle('theme-truc-thu', initialTheme === 'truc-thu');
        }
      };
      if (document.body) {
        syncBodyClass();
      } else {
        document.addEventListener('DOMContentLoaded', syncBodyClass, { once: true });
      }
    } else if (existingAttr === 'light') {
      // Đảm bảo body.theme-truc-thu đồng bộ khi trang cục bộ gán data-theme="light"
      if (document.body) {
        document.body.classList.add('theme-truc-thu');
      }
    }

    // Cung cấp API cầu nối dự phòng chỉ khi trang chưa nhúng theme-controller.js
    if (typeof window.getDclsTheme !== 'function') {
      window.getDclsTheme = function () {
        return chuanHoaTenTheme(rootEl.getAttribute('data-theme'));
      };
    }

    if (typeof window.setDclsTheme !== 'function') {
      window.setDclsTheme = function (themeName) {
        const actualTheme = chuanHoaTenTheme(themeName);
        const isTrucThu = (actualTheme === 'truc-thu');

        rootEl.setAttribute('data-theme', actualTheme);
        if (document.body) {
          document.body.classList.toggle('theme-truc-thu', isTrucThu);
        }

        try {
          localStorage.setItem(THEME_STORAGE_KEY, actualTheme);
        } catch (_) {}

        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
          metaThemeColor.setAttribute('content', isTrucThu ? '#F5EFE0' : '#8B2500');
        }

        const buttons = document.querySelectorAll('.btn-theme-toggle');
        buttons.forEach(function (btn) {
          const iconSpan = btn.querySelector('.theme-toggle-icon');
          const textSpan = btn.querySelector('.theme-toggle-text');
          if (isTrucThu) {
            if (iconSpan) iconSpan.textContent = '🌙';
            if (textSpan) textSpan.textContent = 'Mực Cổ';
            btn.setAttribute('title', 'Chuyển sang giao diện Mực Cổ (Tối)');
            btn.setAttribute('aria-label', 'Chuyển sang giao diện Mực Cổ (Tối)');
          } else {
            if (iconSpan) iconSpan.textContent = '📜';
            if (textSpan) textSpan.textContent = 'Trúc Thư';
            btn.setAttribute('title', 'Chuyển sang giao diện Trúc Thư / Giấy Điệp (Sáng)');
            btn.setAttribute('aria-label', 'Chuyển sang giao diện Trúc Thư / Giấy Điệp (Sáng)');
          }
        });

        window.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: actualTheme } }));
      };
    }

    if (typeof window.toggleDclsTheme !== 'function') {
      window.toggleDclsTheme = function () {
        const current = window.getDclsTheme();
        window.setDclsTheme(current === 'truc-thu' ? 'dark' : 'truc-thu');
      };
    }
  }

  /**
   * Tự động gắn `enterprise-core.css` nếu thẻ script khai báo `data-auto-css="true"`
   * và trang chưa có `<link>` tới `enterprise-core.css`.
   */
  function damBaoCssNeuYeuCau() {
    if (!currentScriptEl || currentScriptEl.getAttribute('data-auto-css') !== 'true') {
      return;
    }
    const links = document.querySelectorAll('link[rel="stylesheet"][href]');
    for (let i = 0; i < links.length; i += 1) {
      const href = links[i].getAttribute('href') || '';
      if (/enterprise-core\.css(?:[?#]|$)/i.test(href)) {
        return;
      }
    }
    const linkEl = document.createElement('link');
    linkEl.rel = 'stylesheet';
    linkEl.href = PATH_INFO.uiSystemPath + 'enterprise-core.css';
    linkEl.setAttribute('data-dcls-injected', 'enterprise-core');
    (document.head || document.documentElement).appendChild(linkEl);
  }

  // Sổ đăng ký chống nạp trùng từng mô-đun con
  const moduleRegistry = new Map();

  /**
   * Kiểm tra xem một tệp mô-đun trong `ui-system/` đã tồn tại thẻ `<script>` trên DOM chưa
   */
  function daCoScriptTrenDom(fileName) {
    const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp('(?:^|[\\\\/])' + escaped + '(?:[?#]|$)', 'i');
    const scripts = document.querySelectorAll('script[src]');
    for (let i = 0; i < scripts.length; i += 1) {
      const rawSrc = scripts[i].getAttribute('src') || '';
      if (pattern.test(rawSrc)) {
        return scripts[i];
      }
    }
    return null;
  }

  /**
   * Tạo đường dẫn nạp chuẩn xác cho tệp nằm trong `ui-system/`
   */
  function taoDuongDanUiSystem(cleanFileName) {
    const clean = String(cleanFileName || '').replace(/^(?:\.\/)+/, '').replace(/^ui-system\//i, '');
    return PATH_INFO.uiSystemPath + clean;
  }

  /**
   * Phân giải đường dẫn tài nguyên tính từ gốc kho mã nguồn (`./` hoặc `../`)
   */
  function phanGiaiTaiNguyenGoc(relativePath) {
    const clean = String(relativePath || '').replace(/^(?:\.\/)+/, '');
    if (!clean) {
      return PATH_INFO.basePath;
    }
    if (/^(?:https?:|data:|blob:|\/)/i.test(clean)) {
      return clean;
    }
    return PATH_INFO.basePath + clean;
  }

  /**
   * Nạp an toàn 1 tệp script đơn lẻ với cơ chế chống treo (timeout) và chống nạp trùng
   */
  function napMotModuleAnToan(descriptor) {
    const fileName = typeof descriptor === 'string' ? descriptor : descriptor.file;
    const priority = (descriptor && descriptor.priority) || 'auto';

    if (!fileName) {
      return Promise.resolve({ file: '', status: 'skipped' });
    }

    if (moduleRegistry.has(fileName)) {
      return moduleRegistry.get(fileName);
    }

    const existingTag = daCoScriptTrenDom(fileName);
    if (existingTag) {
      if (existingTag.getAttribute('data-dcls-loaded') === 'true' || existingTag.readyState === 'complete') {
        const immediate = Promise.resolve({ file: fileName, status: 'already-present' });
        moduleRegistry.set(fileName, immediate);
        return immediate;
      }
      // Nếu thẻ có sẵn trên HTML và đã hoàn tất thực thi trước khi bootstrapper quét
      if (!existingTag.hasAttribute('data-dcls-managed')) {
        const preloaded = Promise.resolve({ file: fileName, status: 'already-present' });
        moduleRegistry.set(fileName, preloaded);
        return preloaded;
      }
    }

    const loadPromise = new Promise(function (resolve) {
      const scriptEl = document.createElement('script');
      const targetSrc = taoDuongDanUiSystem(fileName);
      let settled = false;

      const ketThuc = function (status) {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timeoutId);
        scriptEl.onload = null;
        scriptEl.onerror = null;
        scriptEl.setAttribute('data-dcls-status', status);
        if (status === 'loaded') {
          scriptEl.setAttribute('data-dcls-loaded', 'true');
        }
        resolve({ file: fileName, src: targetSrc, status: status });
      };

      const timeoutId = setTimeout(function () {
        ketThuc('timeout');
      }, MODULE_TIMEOUT_MS);

      scriptEl.src = targetSrc;
      scriptEl.async = false;
      scriptEl.defer = false;
      scriptEl.charset = 'utf-8';
      scriptEl.setAttribute('data-dcls-managed', 'enterprise-core');
      scriptEl.setAttribute('data-dcls-module', fileName);

      // Hạ độ ưu tiên băng thông cho các script đo lường/meta cuối chuỗi để ưu tiên LCP/3D
      if (priority === 'low') {
        scriptEl.setAttribute('fetchpriority', 'low');
      }

      scriptEl.onload = function () {
        ketThuc('loaded');
      };

      scriptEl.onerror = function () {
        // Không ném ngoại lệ để bảo toàn tuyệt đối các mô-đun kế tiếp và trang chủ thể
        ketThuc('unavailable');
      };

      const mountTarget = document.head || document.documentElement || document.body;
      if (mountTarget) {
        mountTarget.appendChild(scriptEl);
      } else {
        ketThuc('no-mount-target');
      }
    });

    moduleRegistry.set(fileName, loadPromise);
    return loadPromise;
  }

  /**
   * Thực thi nạp song song có bảo toàn thứ tự thực thi nghiêm ngặt (`script.async = false`)
   * cho toàn bộ 8 mô-đun của Design System (triệt tiêu thác nước tuần tự 8 bước)
   */
  async function khoiChayChuoiModuleTrungTam() {
    const loaded = [];
    const skipped = [];
    const unavailable = [];

    const promises = CORE_MODULE_SEQUENCE.map(function (mod) {
      return napMotModuleAnToan(mod).catch(function () {
        return { file: mod.file, status: 'unavailable' };
      });
    });

    const results = await Promise.all(promises);
    for (let i = 0; i < results.length; i += 1) {
      const result = results[i];
      if (result.status === 'loaded') {
        loaded.push(result.file);
      } else if (result.status === 'already-present' || result.status === 'skipped') {
        skipped.push(result.file);
      } else {
        unavailable.push(result.file);
      }
    }

    const finishedAt = (typeof performance !== 'undefined' && typeof performance.now === 'function')
      ? performance.now()
      : Date.now();

    const summary = Object.freeze({
      basePath: PATH_INFO.basePath,
      uiSystemPath: PATH_INFO.uiSystemPath,
      loaded: Object.freeze(loaded),
      skipped: Object.freeze(skipped),
      unavailable: Object.freeze(unavailable),
      durationMs: Math.max(0, Math.round(finishedAt - BOOT_STARTED_AT))
    });

    if (document.documentElement) {
      document.documentElement.setAttribute('data-dcls-enterprise', 'ready');
    }

    try {
      window.dispatchEvent(new CustomEvent('dcls-enterprise-ready', { detail: summary }));
    } catch (_) {}

    return summary;
  }

  // Khởi tạo đồng bộ lớp bảo hiểm Theme & CSS tùy chọn
  dongBoThemeDuPhong();
  damBaoCssNeuYeuCau();

  // Bắt đầu nạp chuỗi mô-đun ngay khi <head> sẵn sàng
  const bootPromise = khoiChayChuoiModuleTrungTam();

  // Xuất khẩu API công khai của Enterprise Core để LEAD-01..LEAD-05 và các mô-đun con tra cứu
  window.DclsEnterpriseCore = Object.freeze({
    version: '1.0.0',
    agentId: 'A10',
    booted: true,
    modules: Object.freeze(CORE_MODULE_SEQUENCE.map(function (m) { return m.file; })),
    getBasePath: function () {
      return PATH_INFO.basePath;
    },
    getUiSystemPath: function () {
      return PATH_INFO.uiSystemPath;
    },
    resolveAsset: phanGiaiTaiNguyenGoc,
    resolveUiModule: taoDuongDanUiSystem,
    loadModule: function (moduleFile) {
      return napMotModuleAnToan({ file: String(moduleFile || ''), priority: 'auto' });
    },
    ready: bootPromise
  });
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
