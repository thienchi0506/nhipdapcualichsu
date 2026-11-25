/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — STUDIO MOBILE GAME GATEWAYS & TOAST CONTROLLER
 * Tệp:         ui-pages/mobile-game-gateways.js
 * Agent ID:    A40 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Phân khu:    Mục Chính 4 — Quản lý bởi Tổng Công Trình Sư LEAD-04
 * Dải việc:    T0820-T0840 (Sub-tasks T0835-T0840)
 * ============================================================================
 * Mô tả chức năng:
 * 1. T0835–T0836: Tự động phát hiện và nâng cấp không phá hủy mọi thẻ thông báo
 *    "Sa Bàn Tạm Khóa Trên Thiết Bị Di Động" (#mobile-compat-notice trên
 *    sa-ban.html, sa-ban-nhu-nguyet.html, sa-ban-3d.html, trang-chinh.html và
 *    màn chờ động Sa Bàn 3D trên Mobile) thành Thẻ Giới Thiệu Studio lịch thiệp.
 *    TUYỆT ĐỐI bảo toàn 100% chính sách khóa trên mobile và KHÔNG can thiệp
 *    #bd938-lock-overlay / #modal-bd938-locked (đang khóa trên mọi thiết bị).
 * 2. T0837–T0838: Tích hợp hộp tiện ích Mở trên Máy tính kèm nút
 *    « Sao chép liên kết mở trên Máy tính » chuẩn Modern Web Invoker Commands
 *    (command="--copy" + commandfor) + Async Clipboard API + fallback an toàn +
 *    phản hồi icon / live region role="status" + Toast xác nhận Top-Layer.
 * 3. T0839–T0840: Tích hợp cụm lối tắt trải nghiệm di động sang trọng
 *    « Chuyển sang Thao Trường / Tàng Thư Các Mobile » (thao-truong.html &
 *    tang-thu-cac.html), bẫy tiêu điểm Tab trong hộp thoại modal và đồng bộ
 *    trạng thái hiển thị với thanh điều khiển runtime / Sử Quan Ảo.
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || !global.document) return;
  if (global.__DCLS_MOBILE_GAME_GATEWAYS_BOOTED__) return;
  global.__DCLS_MOBILE_GAME_GATEWAYS_BOOTED__ = true;

  var doc = global.document;
  var gatewaySeq = 0;
  var lastAttemptedDesktopUrl = '';
  var lastLiveAnnouncement = '';
  var copyFeedbackTimers = new WeakMap();
  var activeModalInvoker = null;

  /* ------------------------------------------------------------------------
     1. HỆ BIỂU TƯỢNG VECTOR ĐÔNG SƠN (TƯƠNG THÍCH DclsIcons + FALLBACK NỘI TẠI)
     ------------------------------------------------------------------------ */
  var FALLBACK_SVG_BODY = {
    'crossed-swords':
      '<path d="M4.5 19.5L19.5 4.5"/>' +
      '<path d="M15.75 4.5H19.5v3.75"/>' +
      '<path d="M6.25 14.25l3.5 3.5"/>' +
      '<path d="M3.75 20.25l1.5-1.5"/>' +
      '<path d="M19.5 19.5L4.5 4.5"/>' +
      '<path d="M8.25 4.5H4.5v3.75"/>' +
      '<path d="M17.75 14.25l-3.5 3.5"/>' +
      '<path d="M20.25 20.25l-1.5-1.5"/>',
    'cube-360':
      '<path d="M12 5.25L17 8.1v5.8l-5 2.85-5-2.85V8.1l5-2.85Z"/>' +
      '<path d="M7 8.1L12 11l5-2.9M12 11v5.75"/>' +
      '<path d="M4.25 14.6c-1.55 1.3-.35 4.2 5.25 5 5 .7 11.25-.6 10.75-4-.2-.8-.8-1.4-1.7-1.8"/>',
    'scroll-book':
      '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M3.5 5.75h1.25M19.25 5.75H20.5"/>' +
      '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M3.5 18.25h1.25M19.25 18.25H20.5"/>' +
      '<path d="M6.5 7.25v9.5M17.5 7.25v9.5"/>' +
      '<path d="M9.5 10.5h5M9.5 13.5h5"/>',
    'copy':
      '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/>' +
      '<path d="M15.5 8.5V6.25a2 2 0 0 0-2-2H6.25a2 2 0 0 0-2 2v7.25a2 2 0 0 0 2 2H8.5"/>',
    'check-seal':
      '<circle cx="12" cy="12" r="8.75"/>' +
      '<path d="M8.5 12.25l2.35 2.35 4.9-5.1"/>',
    'warning-alert':
      '<path d="M12 3.75L21 19.5a1 1 0 0 1-.87 1.5H3.87A1 1 0 0 1 3 19.5L12 3.75Z"/>' +
      '<path d="M12 9.5v4.75"/>' +
      '<circle cx="12" cy="17.25" r="0.85" fill="currentColor" stroke="none"/>',
    'info-edict':
      '<circle cx="12" cy="12" r="8.75"/>' +
      '<path d="M12 11v5"/>' +
      '<circle cx="12" cy="8" r="0.85" fill="currentColor" stroke="none"/>',
    'imperial-seal':
      '<path d="M9.5 6.5V4.8a2.5 2.5 0 0 1 5 0v1.7"/>' +
      '<path d="M7.5 6.5h9"/>' +
      '<rect x="4.25" y="6.5" width="15.5" height="13.75" rx="2"/>' +
      '<path d="M7.75 10h8.5M12 10v6.75M8.25 13.35h7.5M7.75 16.75h8.5"/>'
  };

  function iconSvg(name, size) {
    var px = size || 20;
    if (
      global.DclsIcons &&
      typeof global.DclsIcons.has === 'function' &&
      typeof global.DclsIcons.svg === 'function' &&
      global.DclsIcons.has(name)
    ) {
      return global.DclsIcons.svg(name, px, 'dcls-mgw-svg');
    }
    var inner = FALLBACK_SVG_BODY[name] || FALLBACK_SVG_BODY['crossed-swords'];
    return (
      '<svg class="dcls-mgw-svg" width="' +
      px +
      '" height="' +
      px +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      inner +
      '</svg>'
    );
  }

  function escapeHtml(raw) {
    return String(raw == null ? '' : raw).replace(/[&<>"']/g, function (ch) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[ch];
    });
  }

  function isReducedMotion() {
    return Boolean(
      (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        doc.documentElement.classList.contains('hg-reduced-motion')
    );
  }

  /* ------------------------------------------------------------------------
     2. ĐỊNH TUYẾN ĐƯỜNG DẪN TƯƠNG ĐỐI & URL ĐÍCH MỞ TRÊN MÁY TÍNH
     ------------------------------------------------------------------------ */
  function resolveRootPageHref(pageFile) {
    var path = String((global.location && global.location.pathname) || '').replace(/\\/g, '/');
    var prefix = /\/game-bach-dang-938(\/|$)/i.test(path) ? '../' : '';
    return prefix + pageFile;
  }

  function computeDesktopSaBanUrl() {
    if (lastAttemptedDesktopUrl) {
      return lastAttemptedDesktopUrl;
    }
    try {
      var loc = global.location;
      if (!loc || !loc.href) return 'sa-ban.html';
      var pathLower = String(loc.pathname || '').toLowerCase();
      if (
        pathLower.indexOf('sa-ban') !== -1 ||
        pathLower.indexOf('tran-do-nhap-vai') !== -1 ||
        pathLower.indexOf('sanh-game') !== -1
      ) {
        return loc.href;
      }
      return new URL(resolveRootPageHref('sa-ban.html'), loc.href).href;
    } catch (_) {
      return (global.location && global.location.href) || 'sa-ban.html';
    }
  }

  function detectCampaignBadgeLabel() {
    var pathLower = String((global.location && global.location.pathname) || '').toLowerCase();
    if (pathLower.indexOf('sa-ban-3d') !== -1) {
      return 'WEBGL 3D · BẠCH ĐẰNG 938 & NHƯ NGUYỆT 1077';
    }
    if (pathLower.indexOf('sa-ban-nhu-nguyet') !== -1) {
      return 'SA BÀN 2D · PHÒNG TUYẾN NHƯ NGUYỆT 1077';
    }
    return 'SA BÀN 2D & 3D · BẠCH ĐẰNG & NHƯ NGUYỆT';
  }

  /* Ghi nhận liên kết Sa Bàn người dùng vừa chạm trên Trang Chính (nếu có) */
  doc.addEventListener(
    'click',
    function (event) {
      var target = event.target;
      if (!(target instanceof Element)) return;
      var anchor = target.closest(
        'a[href*="sa-ban.html"], a[href*="sa-ban-3d.html"], a[href*="sa-ban-nhu-nguyet.html"]'
      );
      if (!anchor) return;
      var rawHref = anchor.getAttribute('href');
      if (!rawHref) return;
      try {
        lastAttemptedDesktopUrl = new URL(rawHref, global.location.href).href;
        refreshAllUrlCodes();
      } catch (_) {}
    },
    true
  );

  function refreshAllUrlCodes() {
    var nextUrl = computeDesktopSaBanUrl();
    var nodes = doc.querySelectorAll('.dcls-mgw-url-code');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = nextUrl;
      nodes[i].setAttribute('data-full-url', nextUrl);
    }
  }

  /* ------------------------------------------------------------------------
     3. HỆ THỐNG TOAST XÁC NHẬN TOP-LAYER (.dcls-mgw-toast-viewport)
        Tuân thủ modern-web-guidance: persistent-toast-notifications
     ------------------------------------------------------------------------ */
  var toastViewport = null;
  var srAnnouncer = null;

  function supportsManualPopover() {
    return (
      typeof HTMLElement !== 'undefined' &&
      Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover') &&
      typeof HTMLElement.prototype.showPopover === 'function'
    );
  }

  function ensureToastInfrastructure() {
    if (!doc.body) return null;

    if (!toastViewport || !toastViewport.isConnected) {
      toastViewport = doc.getElementById('dcls-mgw-toast-viewport');
      if (!toastViewport) {
        toastViewport = doc.createElement('div');
        toastViewport.id = 'dcls-mgw-toast-viewport';
        toastViewport.className = 'dcls-mgw-toast-viewport';
        toastViewport.setAttribute('role', 'region');
        toastViewport.setAttribute('aria-label', 'Thông báo hệ thống');
        toastViewport.setAttribute('data-allow-when-paused', 'true');
        if (supportsManualPopover()) {
          /* Dùng setAttribute thay vì IDL .popover để tương thích chuẩn polyfill */
          toastViewport.setAttribute('popover', 'manual');
        }
        doc.body.appendChild(toastViewport);
      }
    }

    if (!srAnnouncer || !srAnnouncer.isConnected) {
      srAnnouncer = doc.getElementById('dcls-mgw-sr-announcer');
      if (!srAnnouncer) {
        var wrap = doc.createElement('div');
        wrap.className = 'dcls-mgw-sr-only';
        wrap.innerHTML =
          '<p>Thông báo trạng thái sao chép</p>' +
          '<div id="dcls-mgw-sr-announcer" aria-live="polite" aria-atomic="true"></div>';
        doc.body.appendChild(wrap);
        srAnnouncer = wrap.querySelector('#dcls-mgw-sr-announcer');
      }
    }

    return toastViewport;
  }

  function announceForScreenReader(text) {
    if (!text) return;
    if (typeof doc.ariaNotify === 'function') {
      try {
        doc.ariaNotify(text);
        return;
      } catch (_) {}
    }
    if (srAnnouncer) {
      var msg = text;
      if (msg === lastLiveAnnouncement) {
        msg += '\u00A0';
      }
      lastLiveAnnouncement = msg;
      srAnnouncer.textContent = '';
      global.requestAnimationFrame(function () {
        if (srAnnouncer) srAnnouncer.textContent = msg;
      });
    }
  }

  function syncToastPopoverVisibility() {
    if (!toastViewport) return;
    var hasItems = toastViewport.children.length > 0;
    if (toastViewport.hasAttribute('popover')) {
      try {
        if (hasItems) {
          toastViewport.classList.add('is-active');
          toastViewport.showPopover();
        } else {
          toastViewport.classList.remove('is-active');
          toastViewport.hidePopover();
        }
      } catch (_) {}
    }
  }

  function dismissToastElement(toastEl, restoreTarget, wasManual) {
    if (!toastEl || !toastEl.isConnected) return;
    var focusInside = toastEl.contains(doc.activeElement);

    var finalizeRemove = function () {
      var nextToastClose = null;
      if (wasManual && focusInside && toastViewport) {
        var nextSibling = toastEl.nextElementSibling || toastEl.previousElementSibling;
        if (nextSibling) {
          nextToastClose = nextSibling.querySelector('.dcls-mgw-toast__close');
        }
      }
      toastEl.remove();
      syncToastPopoverVisibility();

      if (wasManual && focusInside) {
        if (nextToastClose && typeof nextToastClose.focus === 'function') {
          nextToastClose.focus({ preventScroll: true });
        } else if (
          restoreTarget &&
          restoreTarget.isConnected &&
          typeof restoreTarget.focus === 'function'
        ) {
          restoreTarget.focus({ preventScroll: true });
        }
      }
    };

    if (isReducedMotion()) {
      finalizeRemove();
      return;
    }

    toastEl.setAttribute('data-closing', 'true');
    global.setTimeout(finalizeRemove, 220);
  }

  function showGatewayToast(options) {
    var opts = options || {};
    var viewport = ensureToastInfrastructure();
    if (!viewport) return null;

    var isError = opts.type === 'error';
    var titleText =
      opts.title ||
      (isError ? 'Chưa thể tự động sao chép' : 'Đã sao chép liên kết mở trên Máy tính');
    var bodyText =
      opts.message ||
      (isError
        ? 'Vui lòng chạm giữ thanh địa chỉ URL phía trên để sao chép thủ công.'
        : 'Hãy gửi liên kết qua Zalo, Messenger hoặc Ghi chú để mở Sa Bàn trên Laptop / PC.');
    var duration = typeof opts.duration === 'number' ? opts.duration : 4200;
    var triggerEl = opts.invoker instanceof HTMLElement ? opts.invoker : null;

    /* Giới hạn tối đa 2 toast chồng nhau để giao diện di động luôn thoáng */
    while (viewport.children.length >= 2) {
      viewport.firstElementChild.remove();
    }

    var toast = doc.createElement('div');
    toast.className = 'dcls-mgw-toast' + (isError ? ' dcls-mgw-toast--error' : '');
    toast.setAttribute('data-allow-when-paused', 'true');
    toast.innerHTML =
      '<span class="dcls-mgw-toast__icon" aria-hidden="true">' +
      iconSvg(isError ? 'warning-alert' : 'check-seal', 18) +
      '</span>' +
      '<div class="dcls-mgw-toast__body">' +
      '<p class="dcls-mgw-toast__title">' +
      escapeHtml(titleText) +
      '</p>' +
      '<p class="dcls-mgw-toast__msg">' +
      escapeHtml(bodyText) +
      '</p>' +
      '</div>' +
      '<button type="button" class="dcls-mgw-toast__close" aria-label="Đóng thông báo">×</button>';

    viewport.appendChild(toast);
    /* Promote lại Top-Layer sau khi mở để luôn nổi trên mọi phần tử vừa render */
    if (viewport.hasAttribute('popover')) {
      try {
        viewport.hidePopover();
      } catch (_) {}
    }
    syncToastPopoverVisibility();

    /* Chỉ công bố văn bản thông điệp hiển thị, không đọc kèm nhãn nút điều khiển */
    announceForScreenReader(titleText + '. ' + bodyText);

    var timerId = 0;
    var hoveredOrFocused = false;

    var startTimer = function () {
      global.clearTimeout(timerId);
      if (duration <= 0) return;
      timerId = global.setTimeout(function () {
        if (hoveredOrFocused || toast.contains(doc.activeElement)) {
          return;
        }
        dismissToastElement(toast, triggerEl, false);
      }, duration);
    };

    var pauseTimer = function () {
      hoveredOrFocused = true;
      global.clearTimeout(timerId);
    };

    var resumeTimer = function () {
      hoveredOrFocused = false;
      if (!toast.contains(doc.activeElement)) {
        startTimer();
      }
    };

    toast.addEventListener('mouseenter', pauseTimer);
    toast.addEventListener('mouseleave', resumeTimer);
    toast.addEventListener('focusin', pauseTimer);
    toast.addEventListener('focusout', resumeTimer);

    var closeBtn = toast.querySelector('.dcls-mgw-toast__close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        global.clearTimeout(timerId);
        dismissToastElement(toast, triggerEl, true);
      });
    }

    startTimer();
    return toast;
  }

  /* ------------------------------------------------------------------------
     4. LOGIC SAO CHÉP LIÊN KẾT MỞ TRÊN MÁY TÍNH (modern-web-guidance: copy-button)
        - Không bao giờ disable nút khi đang hiển thị phản hồi
        - Dùng live region role="status" ngoài nút, ẩn/hiện bằng opacity
        - Xử lý lặp thông báo trên VoiceOver bằng \u00A0
     ------------------------------------------------------------------------ */
  function legacyExecCopy(text) {
    var previousFocus = doc.activeElement;
    var field = doc.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0;pointer-events:none;';
    doc.body.appendChild(field);
    field.select();
    try {
      return doc.execCommand('copy');
    } catch (_) {
      return false;
    } finally {
      field.remove();
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus({ preventScroll: true });
      }
    }
  }

  function reportCopyFeedback(button, ok) {
    if (!button) return;
    var liveTip = button.nextElementSibling;
    global.clearTimeout(copyFeedbackTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');

    var labelNode = button.querySelector('.dcls-mgw-copy-label');
    if (labelNode && !labelNode.hasAttribute('data-default-label')) {
      labelNode.setAttribute('data-default-label', labelNode.textContent || '');
    }
    if (labelNode) {
      labelNode.textContent = ok
        ? 'Đã sao chép liên kết Máy tính!'
        : 'Sao chép chưa thành công — Thử lại';
    }

    var message = ok
      ? 'Đã sao chép liên kết mở trên Máy tính'
      : 'Sao chép thất bại, vui lòng sao chép thủ công';
    if (message === lastLiveAnnouncement) {
      message += '\u00A0';
    }
    lastLiveAnnouncement = message;

    if (liveTip && liveTip.classList.contains('dcls-mgw-copy-live')) {
      liveTip.textContent = '';
    }
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');

    if (liveTip && liveTip.classList.contains('dcls-mgw-copy-live')) {
      global.requestAnimationFrame(function () {
        liveTip.textContent = message;
      });
    }

    showGatewayToast({
      type: ok ? 'success' : 'error',
      invoker: button
    });

    copyFeedbackTimers.set(
      button,
      global.setTimeout(function () {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        if (labelNode && labelNode.hasAttribute('data-default-label')) {
          labelNode.textContent = labelNode.getAttribute('data-default-label');
        }
        if (liveTip && liveTip.classList.contains('dcls-mgw-copy-live')) {
          liveTip.textContent = '';
        }
      }, 2600)
    );
  }

  async function executeCopyCommand(button, targetEl) {
    if (!button) return;
    var text = '';
    if (targetEl) {
      text =
        targetEl.getAttribute('data-full-url') ||
        (targetEl.matches && targetEl.matches('input, textarea')
          ? targetEl.value
          : (targetEl.innerText || targetEl.textContent || '').trim());
    }
    if (!text) {
      text = computeDesktopSaBanUrl();
    }
    if (!text) return;

    try {
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
        await global.navigator.clipboard.writeText(text);
      } else if (!legacyExecCopy(text)) {
        throw new Error('Clipboard unavailable');
      }
      reportCopyFeedback(button, true);
    } catch (_) {
      if (legacyExecCopy(text)) {
        reportCopyFeedback(button, true);
      } else {
        reportCopyFeedback(button, false);
      }
    }
  }

  /* Đăng ký ĐÚNG MỘT đường kích hoạt (CommandEvent chuẩn mới HOẶC click fallback)
     để 1 lần chạm không bao giờ kích hoạt sao chép 2 lần */
  if ('CommandEvent' in global) {
    doc.addEventListener(
      'command',
      function (event) {
        if (event && typeof event.command === 'string' && event.command.indexOf('--copy') === 0) {
          var src = event.source;
          if (src && src.classList && src.classList.contains('dcls-mgw-copy-btn')) {
            executeCopyCommand(src, event.target);
          }
        }
      },
      true
    );
  } else {
    doc.addEventListener('click', function (event) {
      if (event.defaultPrevented) return;
      var target = event.target;
      if (!(target instanceof Element)) return;
      var button = target.closest('button.dcls-mgw-copy-btn[command^="--copy"]');
      if (!button) return;
      var targetId = button.getAttribute('commandfor');
      var targetEl = targetId ? doc.getElementById(targetId) : null;
      executeCopyCommand(button, targetEl);
    });
  }

  /* ------------------------------------------------------------------------
     5. DỰNG GIAO DIỆN STUDIO GATEWAY CHO THẺ THÔNG BÁO KHÓA DI ĐỘNG
     ------------------------------------------------------------------------ */
  function isExcludedAllDeviceLock(el) {
    if (!el || el.nodeType !== 1) return true;
    if (
      el.id === 'bd938-lock-overlay' ||
      el.id === 'modal-bd938-locked' ||
      el.classList.contains('bd938-lock-overlay')
    ) {
      return true;
    }
    return false;
  }

  function buildGatewayHubMarkup(codeId, desktopUrl) {
    var thaoTruongHref = resolveRootPageHref('thao-truong.html');
    var tangThuCacHref = resolveRootPageHref('tang-thu-cac.html');

    return (
      '<div class="dcls-mgw-hub" data-mgw-hub="true">' +
      /* Khối A: Sao chép liên kết mở trên Máy tính */
      '<div class="dcls-mgw-pc-box">' +
      '<div class="dcls-mgw-pc-header">' +
      '<span class="dcls-mgw-pc-label">Mở tiếp trên Laptop / Máy tính bàn</span>' +
      '<span class="dcls-mgw-pc-hint">Gửi nhanh qua Zalo / Ghi chú</span>' +
      '</div>' +
      '<div class="dcls-mgw-url-bar">' +
      '<code id="' +
      escapeHtml(codeId) +
      '" class="dcls-mgw-url-code" data-full-url="' +
      escapeHtml(desktopUrl) +
      '">' +
      escapeHtml(desktopUrl) +
      '</code>' +
      '</div>' +
      '<div class="dcls-mgw-copy-wrap">' +
      '<button type="button" class="dcls-mgw-copy-btn" command="--copy" commandfor="' +
      escapeHtml(codeId) +
      '">' +
      '<span class="dcls-mgw-copy-icon dcls-mgw-copy-icon--idle" aria-hidden="true">' +
      iconSvg('copy', 18) +
      '</span>' +
      '<span class="dcls-mgw-copy-icon dcls-mgw-copy-icon--ok" aria-hidden="true">' +
      iconSvg('check-seal', 18) +
      '</span>' +
      '<span class="dcls-mgw-copy-icon dcls-mgw-copy-icon--err" aria-hidden="true">' +
      iconSvg('warning-alert', 18) +
      '</span>' +
      '<span class="dcls-mgw-copy-label">Sao chép liên kết mở trên Máy tính</span>' +
      '</button>' +
      '<span class="dcls-mgw-copy-live" role="status"></span>' +
      '</div>' +
      '</div>' +
      /* Khối B: Chuyển sang Thao Trường / Tàng Thư Các Mobile */
      '<div class="dcls-mgw-shortcuts">' +
      '<p class="dcls-mgw-shortcuts-heading">' +
      '<span>Chuyển sang Thao Trường / Tàng Thư Các Mobile</span>' +
      '<span class="dcls-mgw-shortcuts-tag">Tối ưu 100% Mobile</span>' +
      '</p>' +
      '<div class="dcls-mgw-shortcut-grid">' +
      '<a class="dcls-mgw-shortcut dcls-mgw-shortcut--thao-truong" href="' +
      escapeHtml(thaoTruongHref) +
      '">' +
      '<span class="dcls-mgw-shortcut__badge" aria-hidden="true">' +
      iconSvg('crossed-swords', 20) +
      '</span>' +
      '<span class="dcls-mgw-shortcut__body">' +
      '<strong class="dcls-mgw-shortcut__title">Thao Trường Mobile</strong>' +
      '<span class="dcls-mgw-shortcut__meta">Luyện đề ABCD &amp; Đúng/Sai THPT</span>' +
      '</span>' +
      '<span class="dcls-mgw-shortcut__arrow" aria-hidden="true">→</span>' +
      '</a>' +
      '<a class="dcls-mgw-shortcut dcls-mgw-shortcut--tang-thu" href="' +
      escapeHtml(tangThuCacHref) +
      '">' +
      '<span class="dcls-mgw-shortcut__badge" aria-hidden="true">' +
      iconSvg('scroll-book', 20) +
      '</span>' +
      '<span class="dcls-mgw-shortcut__body">' +
      '<strong class="dcls-mgw-shortcut__title">Tàng Thư Các Mobile</strong>' +
      '<span class="dcls-mgw-shortcut__meta">Sơ đồ tư duy &amp; Học liệu 10–12</span>' +
      '</span>' +
      '<span class="dcls-mgw-shortcut__arrow" aria-hidden="true">→</span>' +
      '</a>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function buildSpecsStripMarkup() {
    return (
      '<div class="dcls-mgw-specs-strip" aria-label="Thông số khuyến nghị phiên bản Máy tính">' +
      '<span class="dcls-mgw-spec-chip">Màn hình ≥ 1024 × 768 px</span>' +
      '<span class="dcls-mgw-spec-chip">60 FPS Canvas / WebGL</span>' +
      '<span class="dcls-mgw-spec-chip">Chuột &amp; Phím tắt Chiến thuật</span>' +
      '</div>'
    );
  }

  function enhanceSectionHeadings(dialogCard) {
    var headings = dialogCard.querySelectorAll('.mobile-notice-section h3');
    for (var i = 0; i < headings.length; i++) {
      var h3 = headings[i];
      if (h3.getAttribute('data-mgw-h3') === '1') continue;
      h3.setAttribute('data-mgw-h3', '1');
      var rawText = (h3.textContent || '').trim();
      /* Tách biểu tượng emoji đầu dòng (📱, 💻) sang huy hiệu Vector Đông Sơn sắc nét */
      var cleaned = rawText.replace(/^[\uD800-\uDBFF][\uDC00-\uDFFF]\s*|^[^\w\u00C0-\u1EF9]+\s*/, '');
      var iconName = i === 0 ? 'info-edict' : 'imperial-seal';
      h3.innerHTML =
        '<span class="dcls-mgw-sec-icon" aria-hidden="true">' +
        iconSvg(iconName, 15) +
        '</span>' +
        '<span>' +
        escapeHtml(cleaned || rawText) +
        '</span>';
    }
  }

  function cleanLegacyInlineButtonStyles(dialogCard) {
    var btnRow = dialogCard.querySelector('.mobile-notice-btn-row');
    if (btnRow && btnRow.hasAttribute('style')) {
      btnRow.removeAttribute('style');
    }
    var btns = dialogCard.querySelectorAll('.mobile-notice-btn');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].hasAttribute('style')) {
        btns[i].removeAttribute('style');
      }
    }
  }

  function upgradeMobileCompatOverlay(overlay) {
    if (!overlay || isExcludedAllDeviceLock(overlay)) return false;
    if (overlay.getAttribute('data-mgw-upgraded') === 'true') {
      refreshAllUrlCodes();
      return false;
    }

    var dialogCard = overlay.querySelector('.mobile-notice-dialog');
    if (!dialogCard) return false;

    /* Kiểm tra chắc chắn đây là thẻ thông báo khóa Sa Bàn trên thiết bị di động */
    var titleEl = dialogCard.querySelector('.mobile-notice-title, h1, h2');
    var titleText = titleEl ? titleEl.textContent || '' : '';
    if (
      overlay.id !== 'mobile-compat-notice' &&
      !/Sa\s*Bàn.*Tạm\s*Khóa\s*Trên\s*(Thiết\s*Bị\s*Di\s*Động|Mobile)/i.test(titleText)
    ) {
      return false;
    }

    overlay.setAttribute('data-mgw-upgraded', 'true');
    overlay.setAttribute('data-allow-when-paused', 'true');
    dialogCard.setAttribute('data-mgw-card', 'true');

    /* 1. Dải ánh kim Đông Sơn trên đỉnh thẻ */
    if (!dialogCard.querySelector('.dcls-mgw-top-frieze')) {
      var frieze = doc.createElement('div');
      frieze.className = 'dcls-mgw-top-frieze';
      frieze.setAttribute('aria-hidden', 'true');
      dialogCard.insertBefore(frieze, dialogCard.firstChild);
    }

    /* 2. Nâng cấp ấn chương trung tâm (.mobile-notice-crest) sang Vector Đông Sơn */
    var crest = dialogCard.querySelector('.mobile-notice-crest');
    var is3dPage =
      String((global.location && global.location.pathname) || '')
        .toLowerCase()
        .indexOf('sa-ban-3d') !== -1;
    if (crest) {
      crest.setAttribute('aria-hidden', 'true');
      crest.innerHTML = iconSvg(is3dPage ? 'cube-360' : 'crossed-swords', 30);
    }

    /* 3. Chèn dải huy hiệu Studio & dải thông số kỹ thuật chuẩn Desktop */
    if (titleEl && !dialogCard.querySelector('.dcls-mgw-studio-pills')) {
      var pillsWrap = doc.createElement('div');
      pillsWrap.className = 'dcls-mgw-studio-pills';
      pillsWrap.innerHTML =
        '<span class="dcls-mgw-studio-pill">Studio Trận Đồ Đại Việt · Desktop Edition</span>' +
        '<span class="dcls-mgw-studio-pill dcls-mgw-studio-pill--muted">' +
        escapeHtml(detectCampaignBadgeLabel()) +
        '</span>';
      var eyebrow = dialogCard.querySelector('.mobile-notice-eyebrow');
      if (eyebrow && eyebrow.parentNode) {
        eyebrow.parentNode.insertBefore(pillsWrap, eyebrow);
      } else {
        titleEl.parentNode.insertBefore(pillsWrap, titleEl);
      }
    }

    if (titleEl && !dialogCard.querySelector('.dcls-mgw-specs-strip')) {
      titleEl.insertAdjacentHTML('afterend', buildSpecsStripMarkup());
    }

    /* 4. Làm đẹp tiêu đề các phân mục & gỡ style cứng cũ */
    enhanceSectionHeadings(dialogCard);
    cleanLegacyInlineButtonStyles(dialogCard);

    /* 5. Chèn Trung tâm tiện ích (Copy Link PC + Lối tắt Thao Trường / Tàng Thư Các Mobile) */
    if (!dialogCard.querySelector('[data-mgw-hub="true"]')) {
      var codeId = 'dcls-mgw-url-code-' + ++gatewaySeq;
      var desktopUrl = computeDesktopSaBanUrl();
      var hubHtml = buildGatewayHubMarkup(codeId, desktopUrl);
      var btnRow = dialogCard.querySelector('.mobile-notice-btn-row');
      if (btnRow) {
        btnRow.insertAdjacentHTML('beforebegin', hubHtml);
      } else {
        dialogCard.insertAdjacentHTML('beforeend', hubHtml);
      }
    }

    wireModalOpenStateObserver(overlay);
    syncOpenFlag();
    return true;
  }

  /* Nâng cấp màn chờ động lobbyNotice của sa-ban-3d.html khi người dùng đóng lớp phủ đầu
     (Giữ nguyên 100% chính sách chặn WebGL trên mobile nhưng sang trọng đồng bộ!) */
  function upgradeSaBan3dStageFallback(node) {
    if (!node || node.nodeType !== 1 || node.tagName !== 'DIV') return false;
    if (isExcludedAllDeviceLock(node)) return false;
    if (
      node.id ||
      node.classList.contains('mobile-notice-overlay') ||
      node.hasAttribute('data-mgw-stage-upgraded')
    ) {
      return false;
    }

    var heading = node.querySelector('h2');
    if (!heading) return false;
    var headingText = (heading.textContent || '').trim();
    if (!/Sa\s*Bàn\s*3D\s*Tạm\s*Khóa\s*Trên\s*Mobile/i.test(headingText)) {
      return false;
    }

    node.setAttribute('data-mgw-stage-upgraded', 'true');
    node.setAttribute('data-allow-when-paused', 'true');
    node.removeAttribute('style');
    node.classList.add('dcls-mgw-stage-fallback');

    var codeId = 'dcls-mgw-url-code-' + ++gatewaySeq;
    var desktopUrl = computeDesktopSaBanUrl();
    var homeHref = resolveRootPageHref('trang-chinh.html');

    node.innerHTML =
      '<section class="mobile-notice-dialog" data-mgw-card="true" role="region" aria-labelledby="dcls-mgw-3d-stage-title">' +
      '<div class="dcls-mgw-top-frieze" aria-hidden="true"></div>' +
      '<div class="mobile-notice-crest" aria-hidden="true">' +
      iconSvg('cube-360', 30) +
      '</div>' +
      '<div class="dcls-mgw-studio-pills">' +
      '<span class="dcls-mgw-studio-pill">Studio Trận Đồ Đại Việt · Desktop 3D</span>' +
      '<span class="dcls-mgw-studio-pill dcls-mgw-studio-pill--muted">' +
      escapeHtml(detectCampaignBadgeLabel()) +
      '</span>' +
      '</div>' +
      '<p class="mobile-notice-eyebrow">Không Gian Chiến Trường WebGL 3D</p>' +
      '<h2 class="mobile-notice-title" id="dcls-mgw-3d-stage-title">Sa Bàn 3D Tạm Khóa Trên Thiết Bị Di Động</h2>' +
      buildSpecsStripMarkup() +
      '<div class="mobile-notice-section">' +
      '<h3><span class="dcls-mgw-sec-icon" aria-hidden="true">' +
      iconSvg('imperial-seal', 15) +
      '</span><span>Dành riêng cho màn hình lớn Laptop / PC</span></h3>' +
      '<p>Không gian <strong>Sa bàn 3D (Bạch Đằng 938 &amp; Sông Như Nguyệt 1077)</strong> sử dụng mô phỏng thủy triều, bãi cọc ngầm và điều binh thời gian thực, hiện được khóa trên điện thoại để bảo đảm chất lượng hiển thị chuẩn xác nhất.</p>' +
      '</div>' +
      buildGatewayHubMarkup(codeId, desktopUrl) +
      '<div class="mobile-notice-btn-row">' +
      '<a href="' +
      escapeHtml(homeHref) +
      '" class="mobile-notice-btn mobile-notice-btn--primary">← Quay về Trang Chủ</a>' +
      '</div>' +
      '</section>';

    return true;
  }

  /* ------------------------------------------------------------------------
     6. QUẢN LÝ TIÊU ĐIỂM BÀN PHÍM (FOCUS TRAP) & ĐỒNG BỘ TRẠNG THÁI MODAL
     ------------------------------------------------------------------------ */
  var observedOverlays = new WeakSet();

  function syncOpenFlag() {
    var openOverlay = doc.querySelector(
      '#mobile-compat-notice.is-open, .mobile-notice-overlay[data-mgw-upgraded="true"].is-open'
    );
    if (openOverlay) {
      doc.documentElement.setAttribute('data-mgw-open', 'true');
      refreshAllUrlCodes();
    } else {
      doc.documentElement.removeAttribute('data-mgw-open');
      if (
        activeModalInvoker &&
        activeModalInvoker.isConnected &&
        typeof activeModalInvoker.focus === 'function'
      ) {
        var toFocus = activeModalInvoker;
        activeModalInvoker = null;
        toFocus.focus({ preventScroll: true });
      }
    }
    if (global.DclsDock && typeof global.DclsDock.scheduleSync === 'function') {
      global.DclsDock.scheduleSync();
    }
  }

  function wireModalOpenStateObserver(overlay) {
    if (!overlay || observedOverlays.has(overlay) || typeof MutationObserver !== 'function') {
      return;
    }
    observedOverlays.add(overlay);

    var observer = new MutationObserver(function () {
      var isOpen = overlay.classList.contains('is-open');
      if (isOpen && !activeModalInvoker && doc.activeElement instanceof HTMLElement) {
        if (!overlay.contains(doc.activeElement) && doc.activeElement !== doc.body) {
          activeModalInvoker = doc.activeElement;
        }
      }
      syncOpenFlag();
    });

    observer.observe(overlay, {
      attributes: true,
      attributeFilter: ['class', 'aria-hidden']
    });
  }

  /* Giữ vòng lặp Tab bên trong hộp thoại khóa Mobile khi đang mở (WCAG 2.2 AA) */
  doc.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab') return;
    var openOverlay = doc.querySelector(
      '#mobile-compat-notice.is-open, .mobile-notice-overlay[data-mgw-upgraded="true"].is-open'
    );
    if (!openOverlay) return;
    var dialogCard = openOverlay.querySelector('.mobile-notice-dialog');
    if (!dialogCard) return;

    var focusables = Array.prototype.slice
      .call(
        dialogCard.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )
      .filter(function (el) {
        return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
      });

    if (focusables.length === 0) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];

    if (event.shiftKey && (doc.activeElement === first || !dialogCard.contains(doc.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && doc.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* ------------------------------------------------------------------------
     7. KHỞI CHẠY & QUAN SÁT DOM ĐỘNG
     ------------------------------------------------------------------------ */
  function enhanceAll() {
    ensureToastInfrastructure();

    var overlays = doc.querySelectorAll('#mobile-compat-notice, .mobile-notice-overlay');
    for (var i = 0; i < overlays.length; i++) {
      upgradeMobileCompatOverlay(overlays[i]);
    }

    if (doc.body && doc.body.children) {
      for (var j = 0; j < doc.body.children.length; j++) {
        upgradeSaBan3dStageFallback(doc.body.children[j]);
      }
    }
  }

  function boot() {
    enhanceAll();

    if (typeof MutationObserver === 'function' && doc.body) {
      var bodyObserver = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var added = mutations[i].addedNodes;
          for (var k = 0; k < added.length; k++) {
            var node = added[k];
            if (!node || node.nodeType !== 1) continue;
            if (
              node.id === 'mobile-compat-notice' ||
              (node.classList && node.classList.contains('mobile-notice-overlay'))
            ) {
              upgradeMobileCompatOverlay(node);
            } else {
              upgradeSaBan3dStageFallback(node);
            }
          }
        }
      });

      bodyObserver.observe(doc.body, { childList: true });
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  global.DclsMobileGateways = {
    enhanceAll: enhanceAll,
    copyDesktopLink: function (buttonEl) {
      return executeCopyCommand(buttonEl || doc.querySelector('.dcls-mgw-copy-btn'), null);
    },
    showToast: showGatewayToast
  };
})(window);
