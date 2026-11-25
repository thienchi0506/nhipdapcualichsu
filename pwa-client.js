// ============================================================================
// PWA CLIENT CONTROLLER — DẤU CHÂN LỊCH SỬ (ENTERPRISE EDITION)
// File:        pwa-client.js
// Agent:       A46 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
// Division:    Mục Chính 5 — Quản lý bởi Tổng Công Trình Sư LEAD-05
// Task Range:  T0946-T0966
// Compliance:  Modern Web Guidance (install-web-app, dialog, light-dismiss-a-dialog,
//              prevent-page-scroll-under-modal-dialog, animate-to-from-top-layer)
//              WCAG 2.2 AA · Dual Theme (Sơn Mài Hoàng Kim & Trúc Thư Giấy Điệp)
// ============================================================================

(function () {
  'use strict';

  // Chống khởi tạo trùng lặp nếu tệp được nạp nhiều lần trên cùng một tài liệu
  if (window.__DCLS_PWA_CLIENT_READY__) {
    return;
  }
  window.__DCLS_PWA_CLIENT_READY__ = true;

  let deferredInstallPrompt = null;
  let isInstallInFlight = false;
  let onlineHideTimer = null;
  let supportsDisplayTransitionCache;

  // 1. Xác định ngữ cảnh bảo mật (HTTPS hoặc localhost)
  const isSecureContext =
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]';

  // Truy cập cửa sổ gốc cùng nguồn (hỗ trợ kiến trúc Seamless Frame của site-music.js)
  function layCuaSoGocCungNguon() {
    if (window.self === window.top) return window;
    try {
      if (window.top && window.top.location && window.top.location.origin === window.location.origin) {
        return window.top;
      }
    } catch (_) {
      // Khác nguồn hoặc sandbox hạn chế
    }
    return window;
  }

  const rootHostWindow = layCuaSoGocCungNguon();

  // Kiểm tra trình duyệt hỗ trợ chuẩn Web Install API (navigator.install)
  const supportsWebInstall =
    isSecureContext &&
    typeof Navigator !== 'undefined' &&
    typeof Navigator.prototype.install === 'function';

  // Kiểm tra ứng dụng đang chạy ở chế độ PWA độc lập (Standalone)
  function kiemTraDangChayStandalone() {
    try {
      if (window.navigator && window.navigator.standalone === true) return true;
      if (window.matchMedia) {
        if (window.matchMedia('(display-mode: standalone)').matches) return true;
        if (window.matchMedia('(display-mode: window-controls-overlay)').matches) return true;
      }
    } catch (_) {}
    return false;
  }

  // Quản lý tham chiếu beforeinstallprompt đồng bộ giữa cửa sổ chính & Seamless Frame
  function luuDeferredPrompt(promptEvent) {
    deferredInstallPrompt = promptEvent || null;
    try {
      rootHostWindow.__dclsDeferredInstallPrompt = deferredInstallPrompt;
    } catch (_) {}
  }

  function layDeferredPrompt() {
    if (deferredInstallPrompt) return deferredInstallPrompt;
    try {
      if (rootHostWindow.__dclsDeferredInstallPrompt) {
        return rootHostWindow.__dclsDeferredInstallPrompt;
      }
    } catch (_) {}
    return null;
  }

  // Phát hiện nền tảng thiết bị hiện tại để mở sẵn đúng tab hướng dẫn cài đặt
  function phatHienNenTangThietBi() {
    const ua = (navigator.userAgent || '').toLowerCase();
    const platform = (navigator.platform || '').toLowerCase();
    const maxTouch = navigator.maxTouchPoints || 0;

    const isIOS =
      /iphone|ipad|ipod/.test(ua) ||
      (platform === 'macintel' && maxTouch > 1);

    if (isIOS) return 'ios';
    if (/android/.test(ua)) return 'android';
    return 'desktop';
  }

  // Thực thi hàm an toàn khi document.body đã sẵn sàng (do pwa-client.js được nhúng trong <head>)
  function khiBodySanSang(callback) {
    if (document.body) {
      callback();
    } else {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
    }
  }

  // Giải quyết đường dẫn sw.js chuẩn xác cho cả trang gốc (./) và trang thư mục con
  function xacDinhUrlServiceWorker() {
    try {
      const manifestLink = document.querySelector('link[rel="manifest"][href]');
      if (manifestLink) {
        const manifestUrl = new URL(manifestLink.getAttribute('href'), window.location.href);
        return new URL('sw.js', manifestUrl).href;
      }
      if (typeof window.DCLS_BASE_PATH === 'string' && window.DCLS_BASE_PATH) {
        const prefix = window.DCLS_BASE_PATH.endsWith('/')
          ? window.DCLS_BASE_PATH
          : window.DCLS_BASE_PATH + '/';
        return new URL(prefix + 'sw.js', window.location.href).href;
      }
    } catch (_) {}
    return new URL('sw.js', window.location.href).href;
  }

  // ==========================================================================
  // 2. ĐĂNG KÝ SERVICE WORKER & QUẢN LÝ BẢN CẬP NHẬT MỚI
  // ==========================================================================
  if ('serviceWorker' in navigator && isSecureContext && window.self === window.top) {
    window.addEventListener('load', () => {
      const swUrl = xacDinhUrlServiceWorker();

      navigator.serviceWorker
        .register(swUrl)
        .then((registration) => {
          console.log('[DCLS PWA] Service Worker đăng ký thành công với phạm vi:', registration.scope);

          if (registration.waiting && navigator.serviceWorker.controller) {
            khiBodySanSang(() => hienThongBaoCapNhat(registration));
          }

          registration.addEventListener('updatefound', () => {
            const installingWorker = registration.installing;
            if (!installingWorker) return;

            installingWorker.addEventListener('statechange', () => {
              if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                khiBodySanSang(() => hienThongBaoCapNhat(registration));
              }
            });
          });
        })
        .catch((error) => {
          console.warn('[DCLS PWA] Đăng ký Service Worker thất bại (không ảnh hưởng trải nghiệm web thường):', error);
        });
    });
  }

  // ==========================================================================
  // 3. CÀI ĐẶT PWA CHUẨN MODERN WEB GUIDANCE (install-web-app)
  //    Ưu tiên navigator.install() -> Fallback beforeinstallprompt -> Modal SVG
  // ==========================================================================
  window._dclsCanInstallPwa = Boolean(!kiemTraDangChayStandalone() && (supportsWebInstall || layDeferredPrompt()));

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    luuDeferredPrompt(event);
    window._dclsCanInstallPwa = true;

    // Ưu tiên navigator.install() khi cả hai cơ chế cùng khả dụng (chuẩn install-web-app)
    if (!supportsWebInstall && !kiemTraDangChayStandalone()) {
      hienThiNutCaiDatPwa(true);
    }
  });

  window.addEventListener('appinstalled', () => {
    luuDeferredPrompt(null);
    window._dclsCanInstallPwa = false;
    hienThiNutCaiDatPwa(false);
    dongModalCaiDatPwa();
    capNhatTrangThaiCaiDatAria('Ứng dụng Dấu Chân Lịch Sử đã được cài đặt lên thiết bị.');
    console.log('[DCLS PWA] Ứng dụng đã được cài đặt lên thiết bị.');
  });

  // Vùng thông báo trạng thái cài đặt ẩn hỗ trợ trình đọc màn hình (role="status")
  function damBaoVungThongBaoAria() {
    let statusEl = document.getElementById('dcls-pwa-install-status');
    if (!statusEl && document.body) {
      statusEl = document.createElement('p');
      statusEl.id = 'dcls-pwa-install-status';
      statusEl.className = 'dcls-pwa-sr-only';
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(statusEl);
    }
    return statusEl;
  }

  function capNhatTrangThaiCaiDatAria(message) {
    khiBodySanSang(() => {
      const statusEl = damBaoVungThongBaoAria();
      if (statusEl) {
        statusEl.textContent = message || '';
      }
    });
  }

  // Đặt / gỡ aria-disabled trên các nút cài đặt (TUYỆT ĐỐI không dùng disabled để tránh rớt focus)
  function datTrangThaiAriaDisabledNutCai(isBusy, extraButton) {
    const buttons = new Set(document.querySelectorAll('.btn-pwa-install, [data-pwa-install]'));
    if (extraButton && extraButton instanceof HTMLElement) {
      buttons.add(extraButton);
    }
    buttons.forEach((btn) => {
      if (isBusy) {
        btn.setAttribute('aria-disabled', 'true');
      } else {
        btn.removeAttribute('aria-disabled');
      }
    });
  }

  function xacDinhNutKichHoat(triggerOrEvent) {
    if (triggerOrEvent instanceof HTMLElement) {
      return triggerOrEvent;
    }
    if (triggerOrEvent && triggerOrEvent.currentTarget instanceof HTMLElement) {
      return triggerOrEvent.currentTarget;
    }
    if (document.activeElement && typeof document.activeElement.closest === 'function') {
      const matched = document.activeElement.closest('.btn-pwa-install, [data-pwa-install], button');
      if (matched instanceof HTMLElement) return matched;
    }
    return null;
  }

  /**
   * Kích hoạt cài đặt ứng dụng PWA từ nút giao diện.
   * BẮT BUỘC giữ nguyên transient user activation trong trình xử lý click để gọi navigator.install().
   */
  window.caiDatDclsPwa = async function (triggerOrEvent) {
    const activeBtn = xacDinhNutKichHoat(triggerOrEvent);
    if (isInstallInFlight || (activeBtn && activeBtn.getAttribute('aria-disabled') === 'true')) {
      return;
    }

    // Nếu đã ở chế độ PWA độc lập, mở bảng trạng thái di sản thay vì gọi hộp thoại thừa
    if (kiemTraDangChayStandalone()) {
      moModalCaiDatPwa();
      return;
    }

    isInstallInFlight = true;
    datTrangThaiAriaDisabledNutCai(true, activeBtn);

    try {
      const targetNavigator =
        rootHostWindow &&
        rootHostWindow.navigator &&
        typeof rootHostWindow.navigator.install === 'function'
          ? rootHostWindow.navigator
          : navigator;

      if (supportsWebInstall && typeof targetNavigator.install === 'function') {
        // BẮT BUỘC gọi trực tiếp ngay trong click handler để bảo toàn user activation
        await targetNavigator.install();
        capNhatTrangThaiCaiDatAria('Ứng dụng Dấu Chân Lịch Sử đã được cài đặt hoặc mở thành công.');
        window._dclsCanInstallPwa = false;
        hienThiNutCaiDatPwa(false);
        return;
      }

      const promptEvent = layDeferredPrompt();
      if (promptEvent) {
        // Sự kiện beforeinstallprompt chỉ dùng một lần: xóa tham chiếu trước khi await lựa chọn
        luuDeferredPrompt(null);
        await promptEvent.prompt();
        const choiceResult = await promptEvent.userChoice;
        const accepted = Boolean(choiceResult && choiceResult.outcome === 'accepted');

        capNhatTrangThaiCaiDatAria(
          accepted
            ? 'Người dùng đã xác nhận cài đặt ứng dụng Dấu Chân Lịch Sử.'
            : 'Đã hủy cài đặt ứng dụng.'
        );

        if (accepted) {
          console.log('[DCLS PWA] Người dùng đã chấp nhận cài đặt.');
        } else {
          console.log('[DCLS PWA] Người dùng tạm hoãn cài đặt.');
        }

        if (!layDeferredPrompt()) {
          window._dclsCanInstallPwa = false;
          hienThiNutCaiDatPwa(false);
        }
        return;
      }

      // Trình duyệt không hỗ trợ cài đặt tự động (iOS Safari, macOS Safari, Firefox...) -> mở Modal hướng dẫn SVG
      moModalCaiDatPwa();
    } catch (error) {
      if (error && error.name === 'AbortError') {
        // Người dùng chủ động đóng hộp thoại xác nhận: giữ nguyên nút để có thể cài đặt lại bất cứ lúc nào
        capNhatTrangThaiCaiDatAria('Đã hủy hoặc tạm hoãn quá trình cài đặt ứng dụng.');
      } else {
        console.error('[DCLS PWA] Không thể khởi chạy cài đặt trực tiếp:', error);
        capNhatTrangThaiCaiDatAria('Không thể cài đặt tự động. Đã mở bảng hướng dẫn cài đặt theo thiết bị.');
        moModalCaiDatPwa();
      }
    } finally {
      isInstallInFlight = false;
      datTrangThaiAriaDisabledNutCai(false, activeBtn);
    }
  };

  // ==========================================================================
  // 4. HỘP THOẠI HƯỚNG DẪN CÀI ĐẶT SANG TRỌNG (.dcls-pwa-install-modal)
  //    Sử dụng <dialog closedby="any"> chuẩn Top-Layer + SVG iOS/Android/Desktop
  // ==========================================================================
  const PWA_SVG = Object.freeze({
    emblem:
      '<svg class="dcls-pwa-svg-emblem" width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<circle cx="14" cy="14" r="12" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.55"/>' +
        '<circle cx="14" cy="14" r="7.5" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="14" cy="14" r="3" fill="currentColor"/>' +
        '<path d="M14 2.2L15.4 6.1H12.6L14 2.2ZM14 25.8L12.6 21.9H15.4L14 25.8ZM2.2 14L6.1 12.6V15.4L2.2 14ZM25.8 14L21.9 15.4V12.6L25.8 14ZM5.6 5.6L9.1 7.3L7.3 9.1L5.6 5.6ZM22.4 22.4L18.9 20.7L20.7 18.9L22.4 22.4ZM22.4 5.6L20.7 9.1L18.9 7.3L22.4 5.6ZM5.6 22.4L7.3 18.9L9.1 20.7L5.6 22.4Z" fill="currentColor"/>' +
      '</svg>',
    close:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>',
    iosShare:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M12 15V3.5M12 3.5L8 7.5M12 3.5L16 7.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M6.5 11H5.8C4.8 11 4 11.8 4 12.8V18.7C4 19.7 4.8 20.5 5.8 20.5H18.2C19.2 20.5 20 19.7 20 18.7V12.8C20 11.8 19.2 11 18.2 11H17.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
      '</svg>',
    addSquare:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="3.5" y="3.5" width="17" height="17" rx="4.2" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M12 8V16M8 12H16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
      '</svg>',
    checkBadge:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="8.8" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M8.4 12.3L10.8 14.7L15.8 9.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    androidMenu:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<circle cx="12" cy="5.5" r="1.8" fill="currentColor"/>' +
        '<circle cx="12" cy="12" r="1.8" fill="currentColor"/>' +
        '<circle cx="12" cy="18.5" r="1.8" fill="currentColor"/>' +
      '</svg>',
    phoneInstall:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="6" y="2.5" width="12" height="19" rx="2.6" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M12 7.5V13.8M12 13.8L9.5 11.3M12 13.8L14.5 11.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M10 18.2H14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>',
    desktopInstall:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="2.8" y="4" width="18.4" height="12.8" rx="2.4" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M8.5 20H15.5M12 16.8V20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M12 7.2V12.8M12 12.8L9.7 10.5M12 12.8L14.3 10.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    dockWindow:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M3 8.5H21" stroke="currentColor" stroke-width="1.6"/>' +
        '<circle cx="6.2" cy="6.3" r="0.9" fill="currentColor"/>' +
        '<circle cx="9" cy="6.3" r="0.9" fill="currentColor"/>' +
        '<path d="M8.5 14H15.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>',
    offlineShield:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M13 2.5L4.8 13.2H11.6L10.6 21.5L19.2 10.6H12.4L13 2.5Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"/>' +
      '</svg>',
    onlineCheck:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.85" fill="currentColor" fill-opacity="0.16"/>' +
        '<path d="M8.2 12.2L10.8 14.8L16 9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    sparkUpdate:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M12 2.5L14.2 8.3L20 10.5L14.2 12.7L12 18.5L9.8 12.7L4 10.5L9.8 8.3L12 2.5Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" fill="currentColor" fill-opacity="0.2"/>' +
        '<path d="M19 16.5L19.8 18.7L22 19.5L19.8 20.3L19 22.5L18.2 20.3L16 19.5L18.2 18.7L19 16.5Z" fill="currentColor"/>' +
      '</svg>'
  });

  // Dò khả năng chuyển tiếp rời rạc của thuộc tính display trong Top Layer (tránh lỗi Firefox 1882408)
  function coHoTroTransitionDisplay() {
    if (supportsDisplayTransitionCache !== undefined) {
      return supportsDisplayTransitionCache;
    }
    if (!window.CSS || typeof window.CSS.supports !== 'function' || !window.CSS.supports('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block; position: fixed; pointer-events: none; opacity: 0;';
    document.body.appendChild(probe);
    void getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransitionCache;
  }

  function coHoTroTopLayerExit() {
    return Boolean(
      window.CSS &&
      typeof window.CSS.supports === 'function' &&
      window.CSS.supports('overlay', 'auto') &&
      coHoTroTransitionDisplay()
    );
  }

  async function dongHopThoaiTopLayer(dialogEl) {
    if (!dialogEl || !dialogEl.open) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced && !coHoTroTopLayerExit() && typeof dialogEl.getAnimations === 'function') {
      dialogEl.setAttribute('data-closing', '');
      const animations = dialogEl.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((anim) => anim.finished)),
          new Promise((resolve) => setTimeout(resolve, 280))
        ]);
      }
      if (!dialogEl.hasAttribute('data-closing')) return;
      dialogEl.removeAttribute('data-closing');
    }

    if (dialogEl.open) {
      dialogEl.close();
    }
  }

  function chonTabNenTangModal(dialogEl, platformKey, moveFocus) {
    if (!dialogEl) return;
    const tabs = dialogEl.querySelectorAll('[role="tab"][data-pwa-platform]');
    const panels = dialogEl.querySelectorAll('[role="tabpanel"][data-pwa-panel]');

    tabs.forEach((tab) => {
      const isMatch = tab.getAttribute('data-pwa-platform') === platformKey;
      tab.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      tab.tabIndex = isMatch ? 0 : -1;
      tab.classList.toggle('is-active', isMatch);
      if (isMatch && moveFocus) {
        tab.focus();
      }
    });

    panels.forEach((panel) => {
      const isMatch = panel.getAttribute('data-pwa-panel') === platformKey;
      panel.hidden = !isMatch;
    });
  }

  function taoHoacLayModalCaiDatPwa() {
    let dialog = document.getElementById('dcls-pwa-install-modal');
    if (dialog) return dialog;

    dialog = document.createElement('dialog');
    dialog.id = 'dcls-pwa-install-modal';
    dialog.className = 'dcls-pwa-install-modal';
    // BẮT BUỘC: closedby="any" kích hoạt light-dismiss bản địa; KHÔNG thêm role="dialog" hay aria-modal lên <dialog>
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'dcls-pwa-modal-title');

    dialog.innerHTML = `
      <div class="dcls-pwa-modal__shell">
        <header class="dcls-pwa-modal__header">
          <div class="dcls-pwa-modal__brand">
            <span class="dcls-pwa-modal__seal">${PWA_SVG.emblem}</span>
            <div class="dcls-pwa-modal__headings">
              <span class="dcls-pwa-modal__eyebrow">ỨNG DỤNG HỌC THUẬT DI SẢN · PWA</span>
              <h1 id="dcls-pwa-modal-title" class="dcls-pwa-modal__title">Cài Đặt Dấu Chân Lịch Sử</h1>
            </div>
          </div>
          <button type="button" class="dcls-pwa-modal__close" data-pwa-close aria-label="Đóng hộp thoại hướng dẫn cài đặt">
            ${PWA_SVG.close}
          </button>
        </header>

        <div class="dcls-pwa-modal__body">
          <div class="dcls-pwa-modal__standalone-note" id="dcls-pwa-standalone-note" hidden>
            <span class="dcls-pwa-modal__standalone-icon">${PWA_SVG.checkBadge}</span>
            <div>
              <strong>Thiết bị đang chạy chế độ Ứng dụng Độc lập (PWA)</strong>
              <p>Bạn đã cài đặt Dấu Chân Lịch Sử thành công. Mọi bộ đề khảo thí và Tàng Thư Các đã sẵn sàng ngoại tuyến.</p>
            </div>
          </div>

          <div class="dcls-pwa-modal__custom-note" id="dcls-pwa-custom-note" hidden></div>

          <p class="dcls-pwa-modal__intro">
            Lưu ứng dụng ra Màn hình chính để mở toàn màn hình tức thì, truy cập nhanh <strong>4 lối tắt học thuật</strong> và ôn luyện <strong>47+ bộ đề Lịch sử</strong> ngay cả khi không có Internet.
          </p>

          <div class="dcls-pwa-modal__tabs" role="tablist" aria-label="Chọn thiết bị hướng dẫn cài đặt">
            <button type="button" role="tab" id="dcls-pwa-tab-ios" aria-controls="dcls-pwa-panel-ios" aria-selected="false" data-pwa-platform="ios" class="dcls-pwa-modal__tab">
              iOS / iPadOS
            </button>
            <button type="button" role="tab" id="dcls-pwa-tab-android" aria-controls="dcls-pwa-panel-android" aria-selected="false" data-pwa-platform="android" class="dcls-pwa-modal__tab">
              Android
            </button>
            <button type="button" role="tab" id="dcls-pwa-tab-desktop" aria-controls="dcls-pwa-panel-desktop" aria-selected="true" data-pwa-platform="desktop" class="dcls-pwa-modal__tab is-active">
              Máy tính Desktop
            </button>
          </div>

          <section role="tabpanel" id="dcls-pwa-panel-ios" aria-labelledby="dcls-pwa-tab-ios" data-pwa-panel="ios" class="dcls-pwa-modal__panel" hidden>
            <ol class="dcls-pwa-steps">
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">01</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.iosShare}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Chạm nút Chia sẻ trên Safari</strong>
                  <span>Mở trang bằng trình duyệt <em>Safari</em> và chạm biểu tượng Chia sẻ ở thanh công cụ.</span>
                </div>
              </li>
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">02</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.addSquare}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Chọn «Thêm vào Màn hình chính»</strong>
                  <span>Cuộn danh mục tác vụ xuống dưới và chạm <em>Add to Home Screen</em>.</span>
                </div>
              </li>
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">03</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.checkBadge}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Xác nhận «Thêm» để hoàn tất</strong>
                  <span>Nhấn <em>Thêm (Add)</em> ở góc trên bên phải để mở Dấu Chân Sử mượt như ứng dụng bản địa.</span>
                </div>
              </li>
            </ol>
          </section>

          <section role="tabpanel" id="dcls-pwa-panel-android" aria-labelledby="dcls-pwa-tab-android" data-pwa-panel="android" class="dcls-pwa-modal__panel" hidden>
            <ol class="dcls-pwa-steps">
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">01</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.androidMenu}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Mở bảng chọn trình duyệt (⋮)</strong>
                  <span>Chạm biểu tượng ba chấm ở góc trên bên phải của <em>Chrome</em>, <em>Edge</em> hoặc <em>Samsung Internet</em>.</span>
                </div>
              </li>
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">02</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.phoneInstall}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Chọn «Cài đặt ứng dụng»</strong>
                  <span>Chạm mục <em>Cài đặt ứng dụng (Install app)</em> hoặc <em>Thêm vào màn hình chính</em>.</span>
                </div>
              </li>
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">03</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.checkBadge}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Nhấn giữ biểu tượng để mở Lối tắt</strong>
                  <span>Sau khi cài đặt, nhấn giữ biểu tượng ứng dụng để vào thẳng <em>Thao Trường</em> hoặc <em>Sa Bàn</em>.</span>
                </div>
              </li>
            </ol>
          </section>

          <section role="tabpanel" id="dcls-pwa-panel-desktop" aria-labelledby="dcls-pwa-tab-desktop" data-pwa-panel="desktop" class="dcls-pwa-modal__panel">
            <ol class="dcls-pwa-steps">
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">01</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.desktopInstall}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Nhấp biểu tượng Cài đặt trên thanh địa chỉ</strong>
                  <span>Trên <em>Chrome / Edge / Cốc Cốc</em>, nhấp biểu tượng màn hình tải xuống ở góc phải thanh URL.</span>
                </div>
              </li>
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">02</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.dockWindow}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Hoặc cài từ Menu trình duyệt / Safari macOS</strong>
                  <span>Chọn <em>Lưu và chia sẻ → Cài đặt trang thành ứng dụng</em> (trên Safari macOS: <em>Tệp → Thêm vào Dock</em>).</span>
                </div>
              </li>
              <li class="dcls-pwa-step">
                <span class="dcls-pwa-step__num">03</span>
                <span class="dcls-pwa-step__svg">${PWA_SVG.checkBadge}</span>
                <div class="dcls-pwa-step__text">
                  <strong>Khởi chạy độc lập & Học ngoại tuyến</strong>
                  <span>Ghim ứng dụng lên Taskbar hoặc Dock để tra cứu sử liệu và luyện thi tốc độ cao mọi lúc.</span>
                </div>
              </li>
            </ol>
          </section>
        </div>

        <footer class="dcls-pwa-modal__footer">
          <div class="dcls-pwa-modal__pills" aria-label="Đặc quyền ứng dụng PWA">
            <span class="dcls-pwa-pill">⚡ Ôn thi Offline</span>
            <span class="dcls-pwa-pill">🏛️ 4 Lối tắt Di sản</span>
            <span class="dcls-pwa-pill">📜 Sáng / Tối tự động</span>
          </div>
          <button type="button" class="dcls-pwa-modal__done-btn" data-pwa-close autofocus>
            Đã hiểu
          </button>
        </footer>
      </div>
    `;

    // Gắn sự kiện đóng hộp thoại mượt mà
    dialog.querySelectorAll('[data-pwa-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dongHopThoaiTopLayer(dialog);
      });
    });

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      dongHopThoaiTopLayer(dialog);
    });

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
      const customNote = dialog.querySelector('#dcls-pwa-custom-note');
      if (customNote) {
        customNote.hidden = true;
        customNote.textContent = '';
      }
    });

    // Fallback Light-Dismiss cho trình duyệt chưa hỗ trợ thuộc tính closedby="any" (Safari...)
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const namNgoaiHopThoai = (ev) => {
        const rect = dialog.getBoundingClientRect();
        return (
          ev.clientX < rect.left ||
          ev.clientX > rect.right ||
          ev.clientY < rect.top ||
          ev.clientY > rect.bottom
        );
      };
      let nhanChuotNgoai = false;
      dialog.addEventListener('pointerdown', (ev) => {
        nhanChuotNgoai = ev.target === dialog && namNgoaiHopThoai(ev);
      });
      dialog.addEventListener('pointerup', (ev) => {
        if (nhanChuotNgoai && ev.target === dialog && namNgoaiHopThoai(ev)) {
          dongHopThoaiTopLayer(dialog);
        }
        nhanChuotNgoai = false;
      });
    }

    // Điều hướng tab chuẩn bàn phím WAI-ARIA (ArrowLeft, ArrowRight, Home, End)
    const tabList = dialog.querySelector('[role="tablist"]');
    if (tabList) {
      const orderedPlatforms = ['ios', 'android', 'desktop'];
      tabList.addEventListener('click', (ev) => {
        const tab = ev.target.closest('[role="tab"][data-pwa-platform]');
        if (!tab) return;
        chonTabNenTangModal(dialog, tab.getAttribute('data-pwa-platform'), false);
      });

      tabList.addEventListener('keydown', (ev) => {
        const currentTab = ev.target.closest('[role="tab"][data-pwa-platform]');
        if (!currentTab) return;
        const currentKey = currentTab.getAttribute('data-pwa-platform');
        const idx = orderedPlatforms.indexOf(currentKey);
        if (idx === -1) return;

        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % orderedPlatforms.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + orderedPlatforms.length) % orderedPlatforms.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = orderedPlatforms.length - 1;

        if (nextIdx !== -1) {
          ev.preventDefault();
          chonTabNenTangModal(dialog, orderedPlatforms[nextIdx], true);
        }
      });
    }

    document.body.appendChild(dialog);
    return dialog;
  }

  function moModalCaiDatPwa(customInfoText) {
    khiBodySanSang(() => {
      khoiTaoCssPwa();
      const dialog = taoHoacLayModalCaiDatPwa();

      const standaloneNote = dialog.querySelector('#dcls-pwa-standalone-note');
      if (standaloneNote) {
        standaloneNote.hidden = !kiemTraDangChayStandalone();
      }

      const customNote = dialog.querySelector('#dcls-pwa-custom-note');
      if (customNote) {
        if (customInfoText) {
          customNote.textContent = customInfoText;
          customNote.hidden = false;
        } else {
          customNote.textContent = '';
          customNote.hidden = true;
        }
      }

      chonTabNenTangModal(dialog, phatHienNenTangThietBi(), false);

      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }
    });
  }

  function dongModalCaiDatPwa() {
    const dialog = document.getElementById('dcls-pwa-install-modal');
    if (dialog && dialog.open) {
      dongHopThoaiTopLayer(dialog);
    }
  }

  window.moModalCaiDatPwa = moModalCaiDatPwa;
  window.dongModalCaiDatPwa = dongModalCaiDatPwa;

  // ==========================================================================
  // 5. GIÁM SÁT TRẠNG THÁI MẠNG & BANNER ĐỒNG BỘ SÁNG / TỐI (.dcls-net-banner)
  // ==========================================================================
  function lichAnBannerOnline(bannerEl) {
    if (onlineHideTimer) {
      clearTimeout(onlineHideTimer);
      onlineHideTimer = null;
    }
    onlineHideTimer = setTimeout(() => {
      if (!bannerEl) return;
      // Không tự ẩn nếu người dùng đang trỏ chuột hoặc đặt tiêu điểm bàn phím bên trong banner
      if (bannerEl.matches(':hover') || bannerEl.contains(document.activeElement)) {
        lichAnBannerOnline(bannerEl);
        return;
      }
      bannerEl.style.display = 'none';
    }, 3800);
  }

  function noiDungHtmlTrangThaiMang(isOnline) {
    if (isOnline) {
      return (
        `<span class="dcls-net-badge" aria-hidden="true">${PWA_SVG.onlineCheck}</span>` +
        '<span class="dcls-net-copy"><strong>Đã kết nối lại Internet:</strong> Mọi tính năng trực tuyến, Bảng Vàng, Sử Quan AI và Đấu trí 1v1 đã sẵn sàng.</span>'
      );
    }
    return (
      `<span class="dcls-net-badge" aria-hidden="true">${PWA_SVG.offlineShield}</span>` +
      '<span class="dcls-net-copy"><strong>Chế độ Ngoại tuyến (Offline):</strong> Luyện tập 47+ bộ đề thi, Sổ tay câu sai &amp; Tàng Thư Các vẫn hoạt động mượt mà <em>(Đấu trí 1v1 trực tuyến tạm nghỉ; vẫn có thể Đấu với Máy)</em>.</span>'
    );
  }

  function capNhatTrangThaiMang() {
    if (!document.body) return;

    const isOnline = navigator.onLine;
    const bannerEl = document.getElementById('dcls-network-status-banner');

    if (!isOnline) {
      if (onlineHideTimer) {
        clearTimeout(onlineHideTimer);
        onlineHideTimer = null;
      }
      if (!bannerEl) {
        taoBannerTrangThaiMang(false);
      } else {
        bannerEl.style.display = 'flex';
        bannerEl.className = 'dcls-net-banner offline';
        const textEl = bannerEl.querySelector('.dcls-net-text');
        if (textEl) {
          textEl.innerHTML = noiDungHtmlTrangThaiMang(false);
        }
      }
      voHieuHoaPhongThiTrucTuyen(true);
    } else {
      if (bannerEl && bannerEl.classList.contains('offline')) {
        bannerEl.style.display = 'flex';
        bannerEl.className = 'dcls-net-banner online';
        const textEl = bannerEl.querySelector('.dcls-net-text');
        if (textEl) {
          textEl.innerHTML = noiDungHtmlTrangThaiMang(true);
        }
        lichAnBannerOnline(bannerEl);
      }
      voHieuHoaPhongThiTrucTuyen(false);
    }
  }

  function taoBannerTrangThaiMang(isOnline, customMessage) {
    if (!document.body) return;
    let banner = document.getElementById('dcls-network-status-banner');
    if (banner) {
      if (customMessage) {
        banner.style.display = 'flex';
        banner.className = 'dcls-net-banner online';
        const textEl = banner.querySelector('.dcls-net-text');
        if (textEl) {
          textEl.innerHTML = `<span class="dcls-net-badge" aria-hidden="true">${PWA_SVG.onlineCheck}</span><span class="dcls-net-copy"></span>`;
          const copyEl = textEl.querySelector('.dcls-net-copy');
          if (copyEl) copyEl.textContent = customMessage;
        }
        lichAnBannerOnline(banner);
      }
      return;
    }

    banner = document.createElement('div');
    banner.id = 'dcls-network-status-banner';
    banner.className = `dcls-net-banner ${isOnline ? 'online' : 'offline'}`;
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');

    banner.innerHTML = `
      <div class="dcls-net-content">
        <span class="dcls-net-text">
          ${noiDungHtmlTrangThaiMang(isOnline)}
        </span>
        <button type="button" class="dcls-net-close-btn" aria-label="Đóng thông báo mạng">
          ${PWA_SVG.close}
        </button>
      </div>
    `;

    if (customMessage) {
      const textEl = banner.querySelector('.dcls-net-text');
      if (textEl) {
        textEl.innerHTML = `<span class="dcls-net-badge" aria-hidden="true">${PWA_SVG.onlineCheck}</span><span class="dcls-net-copy"></span>`;
        const copyEl = textEl.querySelector('.dcls-net-copy');
        if (copyEl) copyEl.textContent = customMessage;
      }
    }

    const closeBtn = banner.querySelector('.dcls-net-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        banner.style.display = 'none';
      });
    }

    document.body.prepend(banner);
    if (customMessage) {
      lichAnBannerOnline(banner);
    }
  }

  window.addEventListener('online', capNhatTrangThaiMang);
  window.addEventListener('offline', capNhatTrangThaiMang);

  // ==========================================================================
  // 6. HIỂN THỊ NÚT CÀI ĐẶT & TOAST CẬP NHẬT PHIÊN BẢN MỚI (.dcls-pwa-update-toast)
  // ==========================================================================
  function ganSuKienNutCaiDatPwa() {
    const installBtns = document.querySelectorAll('.btn-pwa-install, [data-pwa-install]');
    installBtns.forEach((btn) => {
      if (btn.dataset.dclsPwaBound === 'true') return;
      btn.dataset.dclsPwaBound = 'true';
      // Chỉ gắn listener trực tiếp khi thẻ chưa khai báo inline onclick="caiDatDclsPwa()"
      if (!btn.hasAttribute('onclick')) {
        btn.addEventListener('click', (ev) => {
          window.caiDatDclsPwa(ev);
        });
      }
    });
  }

  function hienThiNutCaiDatPwa(show) {
    const shouldShow = Boolean(show && !kiemTraDangChayStandalone());
    const installBtns = document.querySelectorAll('.btn-pwa-install, [data-pwa-install]');
    installBtns.forEach((btn) => {
      btn.hidden = !shouldShow;
      btn.style.display = shouldShow ? 'inline-flex' : 'none';
    });
  }

  function hienThongBaoCapNhat(registration) {
    if (!document.body) return;
    if (document.getElementById('dcls-pwa-update-toast')) return;

    khoiTaoCssPwa();

    const toast = document.createElement('aside');
    toast.id = 'dcls-pwa-update-toast';
    toast.className = 'dcls-pwa-update-toast';
    toast.setAttribute('role', 'region');
    toast.setAttribute('aria-label', 'Thông báo bản cập nhật ứng dụng mới');

    toast.innerHTML = `
      <div class="dcls-pwa-update-box">
        <span class="dcls-pwa-update-icon" aria-hidden="true">${PWA_SVG.sparkUpdate}</span>
        <div class="dcls-pwa-update-copy">
          <strong>Đã có bản cập nhật mới!</strong>
          <span>Giao diện Di sản &amp; ngân hàng học liệu đã sẵn sàng đồng bộ.</span>
        </div>
        <div class="dcls-pwa-update-actions">
          <button type="button" class="btn-pwa-reload" onclick="dclsKichHoatBanMoi()">Cập nhật ngay</button>
          <button type="button" class="btn-pwa-dismiss" aria-label="Đóng thông báo cập nhật">${PWA_SVG.close}</button>
        </div>
      </div>
    `;

    const dismissBtn = toast.querySelector('.btn-pwa-dismiss');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        toast.remove();
      });
    }

    document.body.appendChild(toast);
    capNhatTrangThaiCaiDatAria('Đã có bản cập nhật giao diện và đề thi mới. Bạn có thể chọn Cập nhật ngay.');

    window.dclsKichHoatBanMoi = function () {
      const reloadBtn = toast.querySelector('.btn-pwa-reload');
      if (reloadBtn) {
        reloadBtn.setAttribute('aria-disabled', 'true');
        reloadBtn.textContent = 'Đang đồng bộ...';
      }

      let hasReloaded = false;
      const thucThiTaiLai = () => {
        if (hasReloaded) return;
        hasReloaded = true;
        window.location.reload();
      };

      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', thucThiTaiLai, { once: true });
      }

      if (registration && registration.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        setTimeout(thucThiTaiLai, 450);
      } else {
        thucThiTaiLai();
      }
    };
  }

  // ==========================================================================
  // 7. BẢO VỆ PHÒNG THI TRỰC TUYẾN 1V1 KHI MẤT MẠNG (ARIA-DISABLED AN TOÀN)
  // ==========================================================================
  function voHieuHoaPhongThiTrucTuyen(isOffline) {
    const createBtn = document.getElementById('btn-create-battle-room');
    const joinBtn = document.getElementById('btn-join-battle-room');
    const onlineNotice = document.getElementById('battle-online-notice');

    [createBtn, joinBtn].forEach((btn) => {
      if (!btn) return;
      if (isOffline) {
        if (!btn.hasAttribute('data-prev-opacity')) {
          btn.setAttribute('data-prev-opacity', btn.style.opacity || '1');
        }
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
        btn.setAttribute('aria-disabled', 'true');
        btn.title = 'Phòng thi trực tuyến cần kết nối Internet. Bạn vẫn có thể Đấu với Máy (AI) ngoại tuyến.';
      } else {
        btn.style.opacity = btn.getAttribute('data-prev-opacity') || '1';
        btn.style.cursor = 'pointer';
        btn.removeAttribute('aria-disabled');
        btn.title = '';
      }
    });

    if (onlineNotice) {
      onlineNotice.style.display = isOffline ? 'block' : 'none';
    }
  }

  // ==========================================================================
  // 8. HỆ THỐNG CSS CHUẨN DESIGN TOKENS (--dcls-*) & ĐỒNG BỘ SÁNG / TỐI
  //    - Khai báo tường minh từng thuộc tính chuyển tiếp & bảo vệ thanh cuộn
  //    - Chuẩn vùng chạm cảm ứng >= 44px & tôn trọng prefers-reduced-motion
  // ==========================================================================
  function khoiTaoCssPwa() {
    if (document.getElementById('dcls-pwa-styles')) return;
    const targetParent = document.head || document.documentElement;
    if (!targetParent) return;

    const style = document.createElement('style');
    style.id = 'dcls-pwa-styles';
    style.textContent = `
      :root,
      :root[data-theme="dark"],
      body.theme-muc-co {
        --dcls-pwa-surface: var(--dcls-surface-1, #18120E);
        --dcls-pwa-surface-2: var(--dcls-surface-2, #221914);
        --dcls-pwa-surface-elevated: var(--dcls-surface-elevated, #362820);
        --dcls-pwa-header-bg: linear-gradient(135deg, rgba(84, 18, 18, 0.92) 0%, rgba(24, 18, 14, 0.98) 100%);
        --dcls-pwa-text: var(--dcls-text-primary, #F4ECD8);
        --dcls-pwa-text-sub: var(--dcls-text-secondary, #C8B89E);
        --dcls-pwa-text-muted: var(--dcls-text-muted, #A6947C);
        --dcls-pwa-accent: var(--dcls-gold, #D4AF37);
        --dcls-pwa-accent-bright: var(--dcls-gold-bright, #F5D77F);
        --dcls-pwa-accent-soft: var(--dcls-gold-soft, rgba(212, 175, 55, 0.14));
        --dcls-pwa-cta-bg: var(--dcls-gold, #D4AF37);
        --dcls-pwa-cta-hover: var(--dcls-gold-bright, #F5D77F);
        --dcls-pwa-cta-text: var(--dcls-text-on-gold, #1A1109);
        --dcls-pwa-border: var(--dcls-border-gold, rgba(212, 175, 55, 0.46));
        --dcls-pwa-border-subtle: var(--dcls-border-default, rgba(212, 175, 55, 0.22));
        --dcls-pwa-shadow: var(--dcls-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.72));
        --dcls-pwa-backdrop: var(--dcls-backdrop, rgba(8, 5, 3, 0.78));
        --dcls-pwa-focus: var(--dcls-focus-ring, #D4AF37);
        --dcls-pwa-offline-bg: rgba(34, 20, 15, 0.96);
        --dcls-pwa-offline-border: rgba(217, 130, 43, 0.68);
        --dcls-pwa-offline-badge-bg: rgba(217, 130, 43, 0.2);
        --dcls-pwa-offline-badge-fg: #FCD34D;
        --dcls-pwa-online-bg: rgba(15, 38, 28, 0.96);
        --dcls-pwa-online-border: rgba(110, 200, 160, 0.56);
        --dcls-pwa-online-badge-bg: rgba(38, 146, 120, 0.24);
        --dcls-pwa-online-badge-fg: #A7DFC3;
        --dcls-pwa-scroll-thumb: rgba(212, 175, 55, 0.48);
        --dcls-pwa-scroll-track: rgba(24, 18, 14, 0.6);
      }

      :root[data-theme="truc-thu"],
      :root[data-theme="light"],
      body.theme-truc-thu {
        --dcls-pwa-surface: var(--dcls-surface-1, #FFFDF9);
        --dcls-pwa-surface-2: var(--dcls-surface-2, #EFE7D4);
        --dcls-pwa-surface-elevated: var(--dcls-surface-elevated, #FFFFFF);
        --dcls-pwa-header-bg: linear-gradient(135deg, #F4E9D2 0%, #FFFDF9 100%);
        --dcls-pwa-text: var(--dcls-text-primary, #24150B);
        --dcls-pwa-text-sub: var(--dcls-text-secondary, #58402E);
        --dcls-pwa-text-muted: var(--dcls-text-muted, #6E523D);
        --dcls-pwa-accent: var(--dcls-vermilion, #8B2500);
        --dcls-pwa-accent-bright: var(--dcls-gold, #9A7412);
        --dcls-pwa-accent-soft: var(--dcls-vermilion-soft, rgba(139, 37, 0, 0.09));
        --dcls-pwa-cta-bg: var(--dcls-vermilion, #8B2500);
        --dcls-pwa-cta-hover: var(--dcls-vermilion-hover, #A93226);
        --dcls-pwa-cta-text: var(--dcls-text-on-vermilion, #FFFDF9);
        --dcls-pwa-border: var(--dcls-border-gold, #C4A466);
        --dcls-pwa-border-subtle: var(--dcls-border-default, #D8C7A8);
        --dcls-pwa-shadow: var(--dcls-shadow-lg, 0 16px 40px rgba(60, 32, 14, 0.16));
        --dcls-pwa-backdrop: var(--dcls-backdrop, rgba(36, 21, 11, 0.56));
        --dcls-pwa-focus: var(--dcls-focus-ring, #8B2500);
        --dcls-pwa-offline-bg: rgba(255, 252, 246, 0.98);
        --dcls-pwa-offline-border: #B45309;
        --dcls-pwa-offline-badge-bg: rgba(180, 83, 9, 0.12);
        --dcls-pwa-offline-badge-fg: #92400E;
        --dcls-pwa-online-bg: rgba(247, 253, 249, 0.98);
        --dcls-pwa-online-border: #196F3D;
        --dcls-pwa-online-badge-bg: rgba(25, 111, 61, 0.12);
        --dcls-pwa-online-badge-fg: #145332;
        --dcls-pwa-scroll-thumb: #A8916D;
        --dcls-pwa-scroll-track: #EFE7D4;
      }

      .dcls-pwa-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      /* Nút Cài đặt App trên thanh điều hướng */
      .btn-pwa-install {
        display: none;
        align-items: center;
        justify-content: center;
        gap: var(--space-1-5, 6px);
        background: linear-gradient(135deg, var(--dcls-vermilion, #8E2424), var(--dcls-vermilion-hover, #A93226));
        color: var(--dcls-text-on-vermilion, #FFFDF9);
        border: 1px solid var(--dcls-pwa-border);
        padding: 7px 14px;
        border-radius: var(--radius-pill, 9999px);
        font-family: var(--font-ui, 'Be Vietnam Pro', system-ui, sans-serif);
        font-size: var(--text-sm, 0.875rem);
        font-weight: 700;
        line-height: 1.2;
        cursor: pointer;
        touch-action: manipulation;
        transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease, opacity 0.2s ease;
      }

      .btn-pwa-install:hover:not([aria-disabled="true"]) {
        transform: translateY(-1px);
        box-shadow: var(--dcls-shadow-gold, 0 6px 20px rgba(212, 175, 55, 0.24));
      }

      .btn-pwa-install[aria-disabled="true"] {
        opacity: 0.68;
        cursor: progress;
      }

      /* Banner trạng thái mạng nổi thanh nhã — không đẩy lệch bố cục & không chặn thao tác nền */
      .dcls-net-banner {
        position: fixed;
        top: max(var(--space-3, 12px), env(safe-area-inset-top, 0px));
        left: 0;
        right: 0;
        z-index: var(--z-toast, 2800);
        display: flex;
        justify-content: center;
        padding: 0 var(--space-3, 12px);
        pointer-events: none;
        font-family: var(--font-ui, 'Be Vietnam Pro', system-ui, sans-serif);
      }

      .dcls-net-content {
        pointer-events: auto;
        max-width: 780px;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-3, 12px);
        padding: 10px 14px;
        border-radius: var(--radius-md, 14px);
        color: var(--dcls-pwa-text);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-shadow: var(--dcls-pwa-shadow);
        transition: transform 0.25s ease, opacity 0.25s ease, background-color 0.25s ease, border-color 0.25s ease;
      }

      .dcls-net-banner.offline .dcls-net-content {
        background-color: var(--dcls-pwa-offline-bg);
        border: 1.5px solid var(--dcls-pwa-offline-border);
      }

      .dcls-net-banner.online .dcls-net-content {
        background-color: var(--dcls-pwa-online-bg);
        border: 1.5px solid var(--dcls-pwa-online-border);
      }

      .dcls-net-text {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        font-size: var(--text-sm, 0.875rem);
        line-height: 1.5;
        color: var(--dcls-pwa-text);
      }

      .dcls-net-badge {
        flex-shrink: 0;
        width: 30px;
        height: 30px;
        margin-top: 1px;
        border-radius: var(--radius-xs, 6px);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .dcls-net-banner.offline .dcls-net-badge {
        background-color: var(--dcls-pwa-offline-badge-bg);
        color: var(--dcls-pwa-offline-badge-fg);
      }

      .dcls-net-banner.online .dcls-net-badge {
        background-color: var(--dcls-pwa-online-badge-bg);
        color: var(--dcls-pwa-online-badge-fg);
      }

      .dcls-net-copy strong {
        color: var(--dcls-pwa-accent-bright);
        font-weight: 700;
      }

      :is(:root[data-theme="truc-thu"], :root[data-theme="light"], body.theme-truc-thu) .dcls-net-copy strong {
        color: var(--dcls-pwa-accent);
      }

      .dcls-net-close-btn {
        flex-shrink: 0;
        width: 38px;
        height: 38px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background-color: transparent;
        border: 1px solid var(--dcls-pwa-border-subtle);
        color: var(--dcls-pwa-text-sub);
        border-radius: var(--radius-xs, 6px);
        cursor: pointer;
        touch-action: manipulation;
        transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
      }

      .dcls-net-close-btn:hover {
        background-color: var(--dcls-pwa-accent-soft);
        color: var(--dcls-pwa-text);
        border-color: var(--dcls-pwa-border);
      }

      /* Toast cập nhật phiên bản mới — đồng bộ Sáng/Tối, z-index --z-toast: 2800, tránh nút Sử Quan Ảo */
      .dcls-pwa-update-toast {
        position: fixed;
        bottom: var(--dcls-toast-bottom, calc(var(--space-6, 24px) + env(safe-area-inset-bottom, 0px)));
        left: max(var(--space-5, 20px), env(safe-area-inset-left, 0px));
        z-index: var(--z-toast, 2800);
        max-width: min(440px, calc(100vw - 32px));
        background-color: var(--dcls-pwa-surface);
        border: 1.5px solid var(--dcls-pwa-border);
        color: var(--dcls-pwa-text);
        padding: 14px 16px;
        border-radius: var(--radius-md, 14px);
        box-shadow: var(--dcls-pwa-shadow);
        font-family: var(--font-ui, 'Be Vietnam Pro', system-ui, sans-serif);
        pointer-events: auto;
        animation: dclsPwaSlideUp 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .dcls-pwa-update-box {
        display: flex;
        align-items: center;
        gap: var(--space-3, 12px);
      }

      .dcls-pwa-update-icon {
        flex-shrink: 0;
        width: 38px;
        height: 38px;
        border-radius: var(--radius-sm, 10px);
        background-color: var(--dcls-pwa-accent-soft);
        color: var(--dcls-pwa-accent);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .dcls-pwa-update-copy {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .dcls-pwa-update-copy strong {
        font-size: var(--text-sm, 0.875rem);
        font-weight: 700;
        color: var(--dcls-pwa-text);
      }

      .dcls-pwa-update-copy span {
        font-size: var(--text-xs, 0.75rem);
        line-height: 1.45;
        color: var(--dcls-pwa-text-sub);
      }

      .dcls-pwa-update-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .btn-pwa-reload {
        min-height: 40px;
        padding: 8px 14px;
        border-radius: var(--radius-xs, 6px);
        border: 1px solid transparent;
        background-color: var(--dcls-pwa-cta-bg);
        color: var(--dcls-pwa-cta-text);
        font-family: inherit;
        font-size: var(--text-xs, 0.75rem);
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        touch-action: manipulation;
        transition: background-color 0.18s ease, transform 0.18s ease, opacity 0.18s ease;
      }

      .btn-pwa-reload:hover:not([aria-disabled="true"]) {
        background-color: var(--dcls-pwa-cta-hover);
        transform: translateY(-1px);
      }

      .btn-pwa-reload[aria-disabled="true"] {
        opacity: 0.7;
        cursor: progress;
      }

      .btn-pwa-dismiss {
        width: 38px;
        height: 38px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-xs, 6px);
        border: 1px solid var(--dcls-pwa-border-subtle);
        background-color: transparent;
        color: var(--dcls-pwa-text-sub);
        cursor: pointer;
        touch-action: manipulation;
        transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
      }

      .btn-pwa-dismiss:hover {
        background-color: var(--dcls-pwa-accent-soft);
        color: var(--dcls-pwa-text);
        border-color: var(--dcls-pwa-border);
      }

      /* ======================================================================
         HỘP THOẠI HƯỚNG DẪN CÀI ĐẶT SANG TRỌNG (<dialog class="dcls-pwa-install-modal">)
         Tuân thủ: dialog, light-dismiss-a-dialog, prevent-page-scroll-under-modal-dialog,
                   animate-to-from-top-layer
         ====================================================================== */
      dialog.dcls-pwa-install-modal {
        box-sizing: border-box;
        width: min(560px, calc(100vw - 24px));
        max-width: calc(100vw - 24px);
        max-height: min(88dvh, 760px);
        margin: auto;
        padding: 0;
        border: 1.5px solid var(--dcls-pwa-border);
        border-radius: var(--radius-lg, 20px);
        background-color: var(--dcls-pwa-surface);
        color: var(--dcls-pwa-text);
        box-shadow: var(--dcls-pwa-shadow);
        font-family: var(--font-ui, 'Be Vietnam Pro', system-ui, sans-serif);
        z-index: var(--z-modal, 2000);
        opacity: 0;
        scrollbar-width: thin;
        scrollbar-color: var(--dcls-pwa-scroll-thumb) var(--dcls-pwa-scroll-track);
        transition-property: opacity, transform, display, overlay;
        transition-duration: 0.25s;
        transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
        transition-behavior: allow-discrete;
      }

      /* BẮT BUỘC: Chặn cuộn xuyên thấu xuống trang nền mà không gán position: fixed lên html/body */
      dialog.dcls-pwa-install-modal:modal {
        overscroll-behavior: contain;
      }

      dialog.dcls-pwa-install-modal::backdrop {
        overflow: hidden;
        overscroll-behavior: contain;
        background-color: rgba(8, 5, 3, 0);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition-property: background-color, display, overlay;
        transition-duration: 0.25s;
        transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
        transition-behavior: allow-discrete;
      }

      @media (prefers-reduced-motion: no-preference) {
        dialog.dcls-pwa-install-modal {
          transform: translateY(10px) scale(0.97);
        }
      }

      :is(dialog.dcls-pwa-install-modal[open]):where(:not([data-closing])) {
        opacity: 1;
      }

      @starting-style {
        :is(dialog.dcls-pwa-install-modal[open]):where(:not([data-closing])) {
          opacity: 0;
        }
      }

      @media (prefers-reduced-motion: no-preference) {
        :is(dialog.dcls-pwa-install-modal[open]):where(:not([data-closing])) {
          transform: translateY(0) scale(1);
        }

        @starting-style {
          :is(dialog.dcls-pwa-install-modal[open]):where(:not([data-closing])) {
            transform: translateY(10px) scale(0.97);
          }
        }
      }

      :is(dialog.dcls-pwa-install-modal[open]):where(:not([data-closing]))::backdrop {
        background-color: var(--dcls-pwa-backdrop);
      }

      @starting-style {
        :is(dialog.dcls-pwa-install-modal[open]):where(:not([data-closing]))::backdrop {
          background-color: rgba(8, 5, 3, 0);
        }
      }

      @supports not (scrollbar-color: auto) {
        dialog.dcls-pwa-install-modal {
          scrollbar-width: auto;
        }
        dialog.dcls-pwa-install-modal::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        dialog.dcls-pwa-install-modal::-webkit-scrollbar-track {
          background: var(--dcls-pwa-scroll-track);
        }
        dialog.dcls-pwa-install-modal::-webkit-scrollbar-thumb {
          background: var(--dcls-pwa-scroll-thumb);
          border-radius: 9999px;
        }
      }

      .dcls-pwa-modal__shell {
        display: flex;
        flex-direction: column;
        width: 100%;
      }

      .dcls-pwa-modal__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-3, 12px);
        padding: 18px 20px 16px;
        background: var(--dcls-pwa-header-bg);
        border-bottom: 1px solid var(--dcls-pwa-border-subtle);
      }

      .dcls-pwa-modal__brand {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .dcls-pwa-modal__seal {
        flex-shrink: 0;
        width: 44px;
        height: 44px;
        border-radius: var(--radius-sm, 10px);
        background-color: var(--dcls-pwa-accent-soft);
        border: 1px solid var(--dcls-pwa-border);
        color: var(--dcls-pwa-accent);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .dcls-pwa-modal__headings {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }

      .dcls-pwa-modal__eyebrow {
        font-size: 0.6875rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--dcls-pwa-accent);
      }

      .dcls-pwa-modal__title {
        margin: 0;
        font-family: var(--font-display, 'Playfair Display', 'Noto Serif', Georgia, serif);
        font-size: 1.25rem;
        font-weight: 700;
        line-height: 1.25;
        color: var(--dcls-pwa-text);
      }

      .dcls-pwa-modal__close {
        flex-shrink: 0;
        width: 40px;
        height: 40px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-sm, 10px);
        border: 1px solid var(--dcls-pwa-border-subtle);
        background-color: transparent;
        color: var(--dcls-pwa-text-sub);
        cursor: pointer;
        touch-action: manipulation;
        transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
      }

      .dcls-pwa-modal__close:hover {
        background-color: var(--dcls-pwa-accent-soft);
        color: var(--dcls-pwa-text);
        border-color: var(--dcls-pwa-border);
      }

      .dcls-pwa-modal__body {
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .dcls-pwa-modal__standalone-note {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 12px 14px;
        border-radius: var(--radius-sm, 10px);
        background-color: var(--dcls-pwa-online-badge-bg);
        border: 1px solid var(--dcls-pwa-online-border);
        color: var(--dcls-pwa-text);
      }

      .dcls-pwa-modal__standalone-note[hidden],
      .dcls-pwa-modal__custom-note[hidden],
      .dcls-pwa-modal__panel[hidden] {
        display: none;
      }

      .dcls-pwa-modal__standalone-icon {
        flex-shrink: 0;
        color: var(--dcls-pwa-online-badge-fg);
        margin-top: 1px;
      }

      .dcls-pwa-modal__standalone-note strong {
        display: block;
        font-size: var(--text-sm, 0.875rem);
        margin-bottom: 2px;
      }

      .dcls-pwa-modal__standalone-note p {
        margin: 0;
        font-size: var(--text-xs, 0.75rem);
        line-height: 1.5;
        color: var(--dcls-pwa-text-sub);
      }

      .dcls-pwa-modal__custom-note {
        padding: 12px 14px;
        border-radius: var(--radius-sm, 10px);
        background-color: var(--dcls-pwa-surface-2);
        border: 1px solid var(--dcls-pwa-border);
        font-family: var(--font-mono, 'JetBrains Mono', monospace);
        font-size: var(--text-xs, 0.75rem);
        line-height: 1.55;
        white-space: pre-line;
        font-variant-numeric: tabular-nums;
        color: var(--dcls-pwa-text);
      }

      .dcls-pwa-modal__intro {
        margin: 0;
        font-size: var(--text-sm, 0.875rem);
        line-height: 1.6;
        color: var(--dcls-pwa-text-sub);
      }

      .dcls-pwa-modal__intro strong {
        color: var(--dcls-pwa-text);
      }

      .dcls-pwa-modal__tabs {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
        padding: 4px;
        border-radius: var(--radius-sm, 10px);
        background-color: var(--dcls-pwa-surface-2);
        border: 1px solid var(--dcls-pwa-border-subtle);
      }

      .dcls-pwa-modal__tab {
        min-height: 40px;
        padding: 8px 10px;
        border-radius: var(--radius-xs, 6px);
        border: 1px solid transparent;
        background-color: transparent;
        color: var(--dcls-pwa-text-sub);
        font-family: inherit;
        font-size: var(--text-xs, 0.75rem);
        font-weight: 600;
        cursor: pointer;
        touch-action: manipulation;
        transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
      }

      .dcls-pwa-modal__tab:hover {
        color: var(--dcls-pwa-text);
      }

      .dcls-pwa-modal__tab.is-active,
      .dcls-pwa-modal__tab[aria-selected="true"] {
        background-color: var(--dcls-pwa-surface-elevated);
        color: var(--dcls-pwa-text);
        border-color: var(--dcls-pwa-border);
        font-weight: 700;
        box-shadow: var(--dcls-shadow-sm, 0 2px 8px rgba(0, 0, 0, 0.2));
      }

      .dcls-pwa-steps {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .dcls-pwa-step {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 12px 14px;
        border-radius: var(--radius-md, 14px);
        background-color: var(--dcls-pwa-surface-2);
        border: 1px solid var(--dcls-pwa-border-subtle);
      }

      .dcls-pwa-step__num {
        flex-shrink: 0;
        font-family: var(--font-mono, 'JetBrains Mono', monospace);
        font-size: 0.72rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        padding: 3px 7px;
        margin-top: 2px;
        border-radius: var(--radius-xs, 6px);
        background-color: var(--dcls-pwa-accent-soft);
        color: var(--dcls-pwa-accent);
        border: 1px solid var(--dcls-pwa-border-subtle);
      }

      .dcls-pwa-step__svg {
        flex-shrink: 0;
        width: 38px;
        height: 38px;
        border-radius: var(--radius-sm, 10px);
        background-color: var(--dcls-pwa-surface-elevated);
        border: 1px solid var(--dcls-pwa-border-subtle);
        color: var(--dcls-pwa-accent);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .dcls-pwa-step__text {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
      }

      .dcls-pwa-step__text strong {
        font-size: var(--text-sm, 0.875rem);
        font-weight: 700;
        color: var(--dcls-pwa-text);
      }

      .dcls-pwa-step__text span {
        font-size: var(--text-xs, 0.75rem);
        line-height: 1.5;
        color: var(--dcls-pwa-text-sub);
      }

      .dcls-pwa-modal__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding: 14px 20px 18px;
        border-top: 1px solid var(--dcls-pwa-border-subtle);
        background-color: var(--dcls-pwa-surface);
      }

      .dcls-pwa-modal__pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .dcls-pwa-pill {
        display: inline-flex;
        align-items: center;
        padding: 4px 10px;
        border-radius: var(--radius-pill, 9999px);
        background-color: var(--dcls-pwa-accent-soft);
        border: 1px solid var(--dcls-pwa-border-subtle);
        font-size: 0.72rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--dcls-pwa-text);
      }

      .dcls-pwa-modal__done-btn {
        min-height: 40px;
        padding: 9px 22px;
        border-radius: var(--radius-pill, 9999px);
        border: 1px solid transparent;
        background-color: var(--dcls-pwa-cta-bg);
        color: var(--dcls-pwa-cta-text);
        font-family: inherit;
        font-size: var(--text-sm, 0.875rem);
        font-weight: 700;
        cursor: pointer;
        touch-action: manipulation;
        transition: background-color 0.18s ease, transform 0.18s ease;
      }

      .dcls-pwa-modal__done-btn:hover {
        background-color: var(--dcls-pwa-cta-hover);
        transform: translateY(-1px);
      }

      /* Vòng tiêu điểm bàn phím WCAG 2.2 rõ nét */
      :is(
        .btn-pwa-install,
        .dcls-net-close-btn,
        .btn-pwa-reload,
        .btn-pwa-dismiss,
        .dcls-pwa-modal__close,
        .dcls-pwa-modal__tab,
        .dcls-pwa-modal__done-btn
      ):focus-visible {
        outline: 2px solid var(--dcls-pwa-focus);
        outline-offset: 2px;
      }

      /* Chuẩn vùng chạm tối thiểu 44x44px trên thiết bị cảm ứng (WCAG 2.5.8 / LEAD-05) */
      @media (pointer: coarse) {
        .btn-pwa-install,
        .dcls-net-close-btn,
        .btn-pwa-reload,
        .btn-pwa-dismiss,
        .dcls-pwa-modal__close,
        .dcls-pwa-modal__tab,
        .dcls-pwa-modal__done-btn {
          min-height: 44px;
        }
        .dcls-net-close-btn,
        .btn-pwa-dismiss,
        .dcls-pwa-modal__close {
          min-width: 44px;
        }
      }

      @media (max-width: 520px) {
        .dcls-pwa-update-toast {
          left: 12px;
          right: 12px;
          max-width: none;
        }
        .dcls-pwa-update-box {
          flex-wrap: wrap;
        }
        .dcls-pwa-update-actions {
          width: 100%;
          justify-content: flex-end;
        }
        .btn-pwa-reload {
          flex: 1;
        }
        .dcls-pwa-modal__tabs {
          grid-template-columns: 1fr;
        }
        .dcls-pwa-modal__footer {
          flex-direction: column;
          align-items: stretch;
        }
        .dcls-pwa-modal__done-btn {
          width: 100%;
        }
      }

      @keyframes dclsPwaSlideUp {
        from {
          transform: translateY(20px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }

      /* Tôn trọng tuyệt đối tùy chọn giảm chuyển động của hệ điều hành */
      @media (prefers-reduced-motion: reduce) {
        .dcls-pwa-update-toast {
          animation: none;
        }
        dialog.dcls-pwa-install-modal,
        dialog.dcls-pwa-install-modal::backdrop,
        .dcls-net-content,
        .btn-pwa-install,
        .btn-pwa-reload,
        .dcls-pwa-modal__done-btn {
          transition-duration: 0.01ms;
        }
      }
    `;
    targetParent.appendChild(style);
  }

  // Nạp CSS ngay ở pha đầu để chống nhấp nháy FOUC trên các nút .btn-pwa-install
  khoiTaoCssPwa();

  document.addEventListener('DOMContentLoaded', () => {
    khoiTaoCssPwa();
    damBaoVungThongBaoAria();
    ganSuKienNutCaiDatPwa();

    if (!kiemTraDangChayStandalone() && (supportsWebInstall || layDeferredPrompt())) {
      window._dclsCanInstallPwa = true;
      hienThiNutCaiDatPwa(true);
    }

    capNhatTrangThaiMang();
  });

  // ==========================================================================
  // 9. BỘ CÔNG CỤ CHẨN ĐOÁN & GỠ SERVICE WORKER AN TOÀN (KHÔNG DÙNG ALERT THÔ)
  // ==========================================================================
  window.dclsPwaTools = {
    kiemTraStatus: async function () {
      const swSupported = 'serviceWorker' in navigator;
      const regs = swSupported ? await navigator.serviceWorker.getRegistrations() : [];
      const cacheNames = typeof caches !== 'undefined' ? await caches.keys() : [];
      const report = {
        serviceWorkerSupported: swSupported,
        activeRegistrations: regs.length,
        caches: cacheNames,
        online: navigator.onLine,
        standalone: kiemTraDangChayStandalone(),
        supportsNavigatorInstall: supportsWebInstall
      };

      console.log('[DCLS PWA] Báo cáo chẩn đoán hệ thống:', report);

      const summaryText =
        `Chẩn đoán hệ thống PWA:\n` +
        `• Service Worker: ${regs.length > 0 ? `Đang hoạt động (${regs.length})` : 'Chưa đăng ký'}\n` +
        `• Bộ nhớ đệm: ${cacheNames.join(', ') || 'Trống'}\n` +
        `• Kết nối mạng: ${navigator.onLine ? 'Trực tuyến (Online)' : 'Ngoại tuyến (Offline)'}\n` +
        `• Chế độ hiển thị: ${report.standalone ? 'Ứng dụng độc lập (Standalone)' : 'Trình duyệt Web'}`;

      moModalCaiDatPwa(summaryText);
      return report;
    },

    xoaToanBoCache: async function (skipReload) {
      if (typeof caches !== 'undefined') {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      console.log('[DCLS PWA] Đã dọn dẹp sạch toàn bộ Cache Storage!');
      if (!skipReload) {
        taoBannerTrangThaiMang(true, 'Đã dọn sạch bộ nhớ đệm (Cache). Trang đang tải lại bản mới nhất...');
        setTimeout(() => window.location.reload(), 650);
      }
    },

    goBoServiceWorker: async function () {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const reg of regs) {
          await reg.unregister();
        }
        await this.xoaToanBoCache(true);
        taoBannerTrangThaiMang(true, 'Đã gỡ bỏ Service Worker và Cache. Đang khôi phục chế độ trình duyệt thường...');
        setTimeout(() => window.location.reload(), 700);
      }
    }
  };
})();
