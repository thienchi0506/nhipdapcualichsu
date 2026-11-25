/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI DESIGN SYSTEM
   Module: Overlays Controller (Dialog, Drawer, DclsToast & Floating Dock)
   File: ui-system/overlays.js
   Agent: A06 | Mục Chính: 1 | Quản lý: LEAD-01
   Task Range: T0106–T0126
   --------------------------------------------------------------------------
   Cung cấp các API toàn cục chuẩn doanh nghiệp (không xung đột logic hiện hữu):
   1. window.DclsModal   — Mở/đóng <dialog> chuẩn showModal(), light-dismiss
                           fallback cho closedby="any", đóng mượt Top-Layer,
                           tuyệt đối KHÔNG khóa overflow/position lên html/body.
   2. window.DclsDrawer  — Điều khiển ngăn kéo trượt (.dcls-drawer & hỗ trợ
                           phím Escape cho ngăn kéo bảng câu hỏi di động).
   3. window.DclsToast   — window.DclsToast.show(message, { type, duration })
                           với role="status", aria-live="polite", Top-Layer
                           popover="manual", tạm dừng khi hover/focus, chống trùng.
   4. window.DclsDock    — Bộ điều phối vùng góc phải dưới (Floating Dock
                           Coordinator) tự động xếp chồng không đè nhau cho
                           .dcls-su-quan-float-btn, Back-to-top, .forum-mobile-fab,
                           #hg-controls khi .mobile-exam-bottom-bar mở hoặc bàn
                           phím ảo di động (window.visualViewport) xuất hiện.
   ========================================================================== */

(function (global) {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  if (global.__DCLS_OVERLAYS_BOOTSTRAPPED__) {
    return;
  }
  global.__DCLS_OVERLAYS_BOOTSTRAPPED__ = true;

  /* ------------------------------------------------------------------------
     TIỆN ÍCH DÙNG CHUNG & KIỂM TRA NĂNG LỰC TRÌNH DUYỆT
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = () =>
    Boolean(
      (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      document.documentElement.classList.contains('hg-reduced-motion')
    );

  function resolveElement(target) {
    if (!target) return null;
    if (target instanceof Element) return target;
    if (typeof target === 'string') {
      const trimmed = target.trim();
      if (!trimmed) return null;
      if (trimmed.startsWith('#') || trimmed.startsWith('.') || trimmed.startsWith('[')) {
        try {
          return document.querySelector(trimmed);
        } catch (_) {
          return document.getElementById(trimmed.replace(/^#/, ''));
        }
      }
      return document.getElementById(trimmed) || document.querySelector(trimmed);
    }
    return null;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected || el.hidden) return false;
    const style = global.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return true;
  }

  function isInteractiveVisible(el) {
    if (!isElementVisible(el)) return false;
    const style = global.getComputedStyle(el);
    if (parseFloat(style.opacity || '1') <= 0.04 && style.pointerEvents === 'none') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  /* Kiểm tra thực nghiệm khả năng transition discrete trên thuộc tính display
     (tránh lỗi Firefox parse allow-discrete nhưng ẩn tức thì phần tử Top-Layer) */
  let cachedDisplayTransitionSupport;
  function canTransitionDisplay() {
    if (cachedDisplayTransitionSupport !== undefined) {
      return cachedDisplayTransitionSupport;
    }
    if (
      !global.CSS ||
      typeof global.CSS.supports !== 'function' ||
      !global.CSS.supports('transition-behavior', 'allow-discrete') ||
      !document.body
    ) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;width:0;height:0;pointer-events:none;transition:display 1s allow-discrete !important;display:block;';
    document.body.appendChild(probe);
    void global.getComputedStyle(probe).display;
    probe.style.display = 'none';
    cachedDisplayTransitionSupport = global.getComputedStyle(probe).display === 'block';
    probe.remove();
    return cachedDisplayTransitionSupport;
  }

  function supportsTopLayerExit() {
    return Boolean(
      global.CSS &&
      typeof global.CSS.supports === 'function' &&
      global.CSS.supports('overlay', 'auto') &&
      canTransitionDisplay()
    );
  }

  const supportsPopoverManual = () =>
    typeof HTMLElement !== 'undefined' &&
    Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover') &&
    typeof HTMLElement.prototype.showPopover === 'function';

  /* ------------------------------------------------------------------------
     1. HỆ THỐNG MODAL & NATIVE <DIALOG> (T0106–T0110)
     Tuân thủ prevent-page-scroll-under-modal-dialog: KHÔNG đụng overflow html/body
     ------------------------------------------------------------------------ */
  const focusReturnMap = new WeakMap();
  const wiredDialogs = new WeakSet();

  async function closeTopLayer(element, returnValue) {
    const el = resolveElement(element);
    if (!el) return;

    const isDialog = typeof HTMLDialogElement !== 'undefined' && el instanceof HTMLDialogElement;
    if (isDialog && !el.open) return;

    if (!prefersReducedMotion() && !supportsTopLayerExit()) {
      el.setAttribute('data-closing', '');
      const animations =
        typeof el.getAnimations === 'function' ? el.getAnimations({ subtree: true }) : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((anim) => anim.finished)),
          new Promise((resolve) => global.setTimeout(resolve, 420))
        ]);
      }
      if (!el.hasAttribute('data-closing')) return;
      el.removeAttribute('data-closing');
    }

    if (isDialog) {
      if (returnValue !== undefined) {
        el.close(String(returnValue));
      } else {
        el.close();
      }
    } else if (typeof el.hidePopover === 'function' && el.hasAttribute('popover')) {
      try {
        el.hidePopover();
      } catch (_) {}
    }

    scheduleDockSync();
  }

  function isPointerOutsideDialogBox(event, dialog) {
    const rect = dialog.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  }

  function wireDialogEnhancements(dialog) {
    if (!dialog || wiredDialogs.has(dialog)) return;
    if (typeof HTMLDialogElement === 'undefined' || !(dialog instanceof HTMLDialogElement)) {
      return;
    }
    wiredDialogs.add(dialog);

    /* Fallback cho trình duyệt chưa hỗ trợ thuộc tính closedby="any" (vd Safari).
       Đo cả pointerdown & pointerup ngoài khung hộp thoại để tránh đóng nhầm khi
       người dùng quét chọn văn bản từ trong hộp thoại kéo ra vùng ::backdrop. */
    const supportsNativeClosedBy = 'closedBy' in HTMLDialogElement.prototype;
    if (!supportsNativeClosedBy) {
      let pointerStartedOutside = false;
      dialog.addEventListener('pointerdown', (event) => {
        const mode = dialog.getAttribute('closedby');
        const wantsLightDismiss =
          mode === 'any' || dialog.hasAttribute('data-dcls-light-dismiss');
        if (!wantsLightDismiss || event.target !== dialog) {
          pointerStartedOutside = false;
          return;
        }
        pointerStartedOutside = isPointerOutsideDialogBox(event, dialog);
      });

      dialog.addEventListener('pointerup', (event) => {
        if (!pointerStartedOutside) return;
        pointerStartedOutside = false;
        if (event.target === dialog && isPointerOutsideDialogBox(event, dialog)) {
          closeTopLayer(dialog);
        }
      });
    }

    /* Đồng bộ đóng mượt cho các hộp thoại gắn class .dcls-dialog / .dcls-drawer */
    if (dialog.classList.contains('dcls-dialog') || dialog.classList.contains('dcls-drawer')) {
      dialog.addEventListener('cancel', (event) => {
        if (event.defaultPrevented || !event.cancelable) return;
        if (dialog.getAttribute('closedby') === 'none') return;
        event.preventDefault();
        closeTopLayer(dialog);
      });
    }

    dialog.addEventListener('close', () => {
      dialog.removeAttribute('data-closing');
      syncFloatingDock();
      flushDeferredToasts();
    });
  }

  function scanAndWireDialogs(root) {
    const scope = root && root.querySelectorAll ? root : document;
    if (
      typeof HTMLDialogElement !== 'undefined' &&
      root instanceof HTMLDialogElement
    ) {
      wireDialogEnhancements(root);
    }
    const dialogs = scope.querySelectorAll ? scope.querySelectorAll('dialog') : [];
    dialogs.forEach(wireDialogEnhancements);
  }

  function openModal(target, options) {
    const el = resolveElement(target);
    if (!el) return null;
    const opts = options || {};
    const invoker = opts.invoker || document.activeElement;

    if (typeof HTMLDialogElement !== 'undefined' && el instanceof HTMLDialogElement) {
      wireDialogEnhancements(el);
      if (opts.lightDismiss && !el.hasAttribute('closedby')) {
        el.setAttribute('closedby', 'any');
      }
      if (!el.open) {
        el.returnValue = '';
        el.showModal();
      }
      syncFloatingDock();
      return el;
    }

    if (invoker instanceof HTMLElement) {
      focusReturnMap.set(el, invoker);
    }

    el.classList.add('open');
    el.setAttribute('data-open', 'true');
    el.setAttribute('aria-hidden', 'false');

    const focusTarget =
      el.querySelector('[autofocus]') ||
      el.querySelector(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
    if (focusTarget instanceof HTMLElement) {
      global.requestAnimationFrame(() => {
        focusTarget.focus({ preventScroll: true });
      });
    }

    syncFloatingDock();
    return el;
  }

  async function closeModal(target, returnValue) {
    const el = resolveElement(target);
    if (!el) return;

    if (typeof HTMLDialogElement !== 'undefined' && el instanceof HTMLDialogElement) {
      await closeTopLayer(el, returnValue);
      return;
    }

    el.classList.remove('open', 'active');
    el.removeAttribute('data-open');
    el.setAttribute('aria-hidden', 'true');

    const priorFocus = focusReturnMap.get(el);
    if (priorFocus && priorFocus.isConnected && typeof priorFocus.focus === 'function') {
      focusReturnMap.delete(el);
      priorFocus.focus({ preventScroll: true });
    }

    syncFloatingDock();
    flushDeferredToasts();
  }

  function isAnyBlockingOverlayOpen() {
    if (document.querySelector('dialog:modal')) return true;

    const overlaySelectors = [
      '.dcls-modal-overlay.open',
      '.dcls-modal-overlay.active',
      '.dcls-modal-overlay[data-open="true"]',
      '.dcls-drawer.open',
      '.dcls-drawer.drawer-open',
      '.dcls-drawer[data-open="true"]',
      '#dcls-su-quan-modal-overlay.open',
      '.cert-modal-overlay.open',
      '.modal-overlay.active',
      '.bang-vang-overlay.active',
      '#exam-sticky-sidebar.drawer-open',
      '#mobile-drawer-backdrop.active'
    ];

    for (let i = 0; i < overlaySelectors.length; i += 1) {
      const candidate = document.querySelector(overlaySelectors[i]);
      if (candidate && isElementVisible(candidate)) {
        return true;
      }
    }

    const antiqueOverlays = document.querySelectorAll(
      '.antique-modal-overlay, .web-feedback-overlay, .dmr-lightbox'
    );
    for (let i = 0; i < antiqueOverlays.length; i += 1) {
      if (isInteractiveVisible(antiqueOverlays[i])) {
        return true;
      }
    }

    return false;
  }

  /* ------------------------------------------------------------------------
     2. HỆ THỐNG NGĂN KÉO / SHEET CONTROLLER (T0111–T0115)
     ------------------------------------------------------------------------ */
  function syncDrawerTriggers(drawerId, expanded) {
    if (!drawerId) return;
    const triggers = document.querySelectorAll(`[aria-controls="${CSS.escape(drawerId)}"]`);
    triggers.forEach((btn) => {
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  }

  function getDrawerBackdrop(drawerEl) {
    if (!drawerEl) return null;
    if (drawerEl.id) {
      const linked = document.querySelector(`[data-drawer-backdrop="${CSS.escape(drawerEl.id)}"]`);
      if (linked) return linked;
    }
    const prev = drawerEl.previousElementSibling;
    if (prev && prev.classList.contains('dcls-drawer__backdrop')) return prev;
    const next = drawerEl.nextElementSibling;
    if (next && next.classList.contains('dcls-drawer__backdrop')) return next;
    return null;
  }

  function openDrawer(target, triggerEl) {
    const drawer = resolveElement(target);
    if (!drawer) return null;

    const invoker =
      resolveElement(triggerEl) ||
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    if (typeof HTMLDialogElement !== 'undefined' && drawer instanceof HTMLDialogElement) {
      wireDialogEnhancements(drawer);
      if (!drawer.open) {
        drawer.showModal();
      }
      syncDrawerTriggers(drawer.id, true);
      syncFloatingDock();
      return drawer;
    }

    if (invoker) {
      focusReturnMap.set(drawer, invoker);
    }

    const backdrop = getDrawerBackdrop(drawer);
    if (backdrop) {
      backdrop.classList.add('open');
      backdrop.setAttribute('data-open', 'true');
    }

    drawer.classList.add('open');
    drawer.setAttribute('data-open', 'true');
    drawer.setAttribute('aria-modal', 'true');
    if (!drawer.hasAttribute('role')) {
      drawer.setAttribute('role', 'dialog');
    }
    syncDrawerTriggers(drawer.id, true);

    const closeBtn =
      drawer.querySelector('[autofocus]') ||
      drawer.querySelector('.dcls-drawer__close, button:not([disabled])');
    if (closeBtn instanceof HTMLElement) {
      global.requestAnimationFrame(() => {
        closeBtn.focus({ preventScroll: true });
      });
    }

    syncFloatingDock();
    return drawer;
  }

  async function closeDrawer(target) {
    const drawer = resolveElement(target);
    if (!drawer) return;

    if (typeof HTMLDialogElement !== 'undefined' && drawer instanceof HTMLDialogElement) {
      await closeTopLayer(drawer);
      syncDrawerTriggers(drawer.id, false);
      return;
    }

    const backdrop = getDrawerBackdrop(drawer);
    if (backdrop) {
      backdrop.classList.remove('open', 'active');
      backdrop.removeAttribute('data-open');
    }

    drawer.classList.remove('open', 'drawer-open');
    drawer.removeAttribute('data-open');
    drawer.removeAttribute('aria-modal');
    syncDrawerTriggers(drawer.id, false);

    const priorFocus = focusReturnMap.get(drawer);
    if (priorFocus && priorFocus.isConnected && typeof priorFocus.focus === 'function') {
      focusReturnMap.delete(drawer);
      priorFocus.focus({ preventScroll: true });
    }

    syncFloatingDock();
  }

  function toggleDrawer(target, triggerEl) {
    const drawer = resolveElement(target);
    if (!drawer) return;
    const isOpen =
      (typeof HTMLDialogElement !== 'undefined' &&
        drawer instanceof HTMLDialogElement &&
        drawer.open) ||
      drawer.classList.contains('open') ||
      drawer.classList.contains('drawer-open') ||
      drawer.getAttribute('data-open') === 'true';

    if (isOpen) {
      closeDrawer(drawer);
    } else {
      openDrawer(drawer, triggerEl);
    }
  }

  /* Lắng nghe phím Escape & click vùng ngoài cho ngăn kéo/modal phi-dialog */
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
      return;
    }

    /* 1. Đóng ngăn kéo chuẩn .dcls-drawer (biến thể không dùng <dialog>) */
    const customDrawers = document.querySelectorAll(
      '.dcls-drawer:not(dialog).open, .dcls-drawer:not(dialog)[data-open="true"]'
    );
    if (customDrawers.length > 0) {
      event.preventDefault();
      closeDrawer(customDrawers[customDrawers.length - 1]);
      return;
    }

    /* 2. Hỗ trợ đóng ngăn kéo bảng câu hỏi di động trên Thao Trường bằng phím Escape */
    const examSidebar = document.getElementById('exam-sticky-sidebar');
    if (examSidebar && examSidebar.classList.contains('drawer-open')) {
      if (typeof global.closeMobilePalette === 'function') {
        event.preventDefault();
        global.closeMobilePalette();
        return;
      }
    }

    /* 3. Hỗ trợ đóng modal Sử Quan Ảo bằng phím Escape & hoàn trả focus về nút nổi */
    const suQuanOverlay = document.getElementById('dcls-su-quan-modal-overlay');
    if (suQuanOverlay && suQuanOverlay.classList.contains('open')) {
      if (typeof global.dongModalSuQuanAo === 'function') {
        event.preventDefault();
        global.dongModalSuQuanAo();
        const floatBtn = document.getElementById('dcls-su-quan-float-btn');
        if (floatBtn && typeof floatBtn.focus === 'function') {
          floatBtn.focus({ preventScroll: true });
        }
        return;
      }
    }

    /* 4. Đóng lớp phủ .dcls-modal-overlay đang mở */
    const customModals = document.querySelectorAll(
      '.dcls-modal-overlay.open, .dcls-modal-overlay[data-open="true"]'
    );
    if (customModals.length > 0) {
      const topModal = customModals[customModals.length - 1];
      if (topModal.getAttribute('data-closedby') !== 'none') {
        event.preventDefault();
        closeModal(topModal);
      }
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const drawerTrigger = target.closest('[data-dcls-drawer-open]');
    if (drawerTrigger) {
      const id = drawerTrigger.getAttribute('data-dcls-drawer-open');
      if (id) {
        event.preventDefault();
        openDrawer(id, drawerTrigger);
        return;
      }
    }

    const drawerClose = target.closest('[data-dcls-drawer-close]');
    if (drawerClose) {
      const id = drawerClose.getAttribute('data-dcls-drawer-close');
      const host = id ? resolveElement(id) : drawerClose.closest('.dcls-drawer');
      if (host) {
        event.preventDefault();
        closeDrawer(host);
        return;
      }
    }

    const modalTrigger = target.closest('[data-dcls-modal-open]');
    if (modalTrigger) {
      const id = modalTrigger.getAttribute('data-dcls-modal-open');
      if (id) {
        event.preventDefault();
        openModal(id, { invoker: modalTrigger });
        return;
      }
    }

    const modalClose = target.closest('[data-dcls-modal-close]');
    if (modalClose) {
      const id = modalClose.getAttribute('data-dcls-modal-close');
      const host =
        id ? resolveElement(id) : modalClose.closest('dialog, .dcls-modal-overlay');
      if (host) {
        event.preventDefault();
        closeModal(host);
        return;
      }
    }

    if (
      target.classList.contains('dcls-drawer') &&
      !(typeof HTMLDialogElement !== 'undefined' && target instanceof HTMLDialogElement)
    ) {
      const sheet = target.querySelector('.dcls-drawer__sheet');
      if (!sheet || !sheet.contains(target)) {
        closeDrawer(target);
      }
    }

    if (
      target.classList.contains('dcls-modal-overlay') &&
      target.getAttribute('data-closedby') !== 'none'
    ) {
      closeModal(target);
    }
  });

  /* ------------------------------------------------------------------------
     3. HỆ THỐNG THÔNG BÁO SANG TRỌNG — WINDOW.DCLSTOAST (T0116–T0120)
     role="status" & aria-live="polite" + Top-Layer popover="manual"
     ------------------------------------------------------------------------ */
  const TOAST_DEFAULTS = {
    type: 'info',
    duration: 4200,
    dismissible: true,
    dedupe: true,
    maxVisible: 4
  };

  const TOAST_ICONS = {
    info: '📜',
    success: '✦',
    warning: '⚠️',
    error: '🛡️',
    gold: '🏆'
  };

  const LEADING_EMOJI_RE = /^(\p{Extended_Pictographic}|\u26A0|\u2705|\u274C|\u2139)/u;

  const activeToasts = new Map();
  const deferredToastQueue = [];
  const toastHistory = [];
  let toastSeq = 0;
  let toastViewportEl = null;
  let toastLiveRegionEl = null;
  let lastTriggerFocusEl = null;

  function inferToastType(message, explicitType) {
    const validTypes = ['info', 'success', 'warning', 'error', 'gold'];
    if (explicitType && validTypes.includes(explicitType)) {
      return explicitType;
    }
    const text = String(message || '').trim();
    if (/^(❌|⛔|🚫)/.test(text)) return 'error';
    if (/^(⚠️|⚠)/.test(text)) return 'warning';
    if (/^(🎉|✅|🟢)/.test(text)) return 'success';
    if (/^(🏆|👑|🎖️)/.test(text)) return 'gold';
    return 'info';
  }

  function ensureToastContainers() {
    if (!document.body) return null;

    if (!toastLiveRegionEl || !toastLiveRegionEl.isConnected) {
      toastLiveRegionEl = document.getElementById('dcls-toast-live-region');
      if (!toastLiveRegionEl) {
        const wrapper = document.createElement('div');
        wrapper.className = 'dcls-sr-only';
        const label = document.createElement('p');
        label.textContent = 'Thông báo trạng thái hệ thống Dấu Chân Lịch Sử';
        toastLiveRegionEl = document.createElement('div');
        toastLiveRegionEl.id = 'dcls-toast-live-region';
        toastLiveRegionEl.setAttribute('role', 'status');
        toastLiveRegionEl.setAttribute('aria-live', 'polite');
        toastLiveRegionEl.setAttribute('aria-atomic', 'true');
        wrapper.append(label, toastLiveRegionEl);
        document.body.appendChild(wrapper);
      }
    }

    if (!toastViewportEl || !toastViewportEl.isConnected) {
      toastViewportEl = document.getElementById('dcls-toast-viewport');
      if (!toastViewportEl) {
        toastViewportEl = document.createElement('div');
        toastViewportEl.id = 'dcls-toast-viewport';
        toastViewportEl.className = 'dcls-toast-viewport';
        toastViewportEl.setAttribute('role', 'region');
        toastViewportEl.setAttribute('aria-label', 'Thông báo hệ thống');
        if (supportsPopoverManual()) {
          /* Dùng setAttribute thay vì thuộc tính IDL .popover để an toàn với polyfill */
          toastViewportEl.setAttribute('popover', 'manual');
        }
        document.body.appendChild(toastViewportEl);
      }
    }

    return toastViewportEl;
  }

  function promoteToastViewport() {
    const viewport = ensureToastContainers();
    if (!viewport) return;
    viewport.classList.add('is-active');
    if (supportsPopoverManual() && viewport.hasAttribute('popover')) {
      try {
        if (viewport.matches(':popover-open')) {
          viewport.hidePopover();
        }
        viewport.showPopover();
      } catch (_) {}
    }
    scheduleDockSync();
  }

  function demoteToastViewportIfEmpty() {
    if (!toastViewportEl || activeToasts.size > 0) return;
    toastViewportEl.classList.remove('is-active');
    if (supportsPopoverManual() && toastViewportEl.hasAttribute('popover')) {
      try {
        toastViewportEl.hidePopover();
      } catch (_) {}
    }
  }

  function announceToast(messageText, titleText, hasAction) {
    const parts = [];
    if (titleText) parts.push(String(titleText).trim());
    if (messageText) parts.push(String(messageText).trim());
    if (hasAction) parts.push('Có thao tác đi kèm.');
    const spoken = parts.join(' — ');
    if (!spoken) return;

    if (typeof document.ariaNotify === 'function') {
      try {
        document.ariaNotify(spoken);
        return;
      } catch (_) {}
    }

    ensureToastContainers();
    if (toastLiveRegionEl) {
      toastLiveRegionEl.textContent = '';
      global.requestAnimationFrame(() => {
        if (toastLiveRegionEl) {
          toastLiveRegionEl.textContent = spoken;
        }
      });
    }
  }

  function startToastTimer(record) {
    if (!record || record.persistent || record.remainingMs <= 0) return;
    clearToastTimer(record);
    record.startedAt = performance.now();

    if (record.progressEl && record.totalMs > 0) {
      const ratio = Math.max(0, Math.min(1, record.remainingMs / record.totalMs));
      record.el.style.setProperty('--dcls-toast-progress', ratio.toFixed(3));
      global.requestAnimationFrame(() => {
        if (!record.paused && record.el.isConnected) {
          record.el.style.transitionProperty = '';
          record.progressEl.style.transitionDuration = `${record.remainingMs}ms`;
          record.el.style.setProperty('--dcls-toast-progress', '0');
        }
      });
    }

    record.timerId = global.setTimeout(() => {
      dismissToast(record.id, { byUser: false });
    }, record.remainingMs);
  }

  function clearToastTimer(record) {
    if (record && record.timerId) {
      global.clearTimeout(record.timerId);
      record.timerId = 0;
    }
  }

  function pauseToastTimer(record) {
    if (!record || record.paused || record.persistent) return;
    record.paused = true;
    const elapsed = performance.now() - record.startedAt;
    record.remainingMs = Math.max(450, record.remainingMs - elapsed);
    clearToastTimer(record);

    if (record.progressEl && record.totalMs > 0) {
      const ratio = Math.max(0, Math.min(1, record.remainingMs / record.totalMs));
      record.progressEl.style.transitionDuration = '0ms';
      record.el.style.setProperty('--dcls-toast-progress', ratio.toFixed(3));
    }
  }

  function resumeToastTimer(record) {
    if (!record || !record.paused || record.persistent) return;
    if (record.hovered || record.el.contains(document.activeElement)) {
      return;
    }
    record.paused = false;
    startToastTimer(record);
  }

  function dismissToast(idOrEl, meta) {
    let record = null;
    if (typeof idOrEl === 'string') {
      record = activeToasts.get(idOrEl) || null;
    } else if (idOrEl instanceof Element) {
      for (const item of activeToasts.values()) {
        if (item.el === idOrEl || item.el.contains(idOrEl)) {
          record = item;
          break;
        }
      }
    }
    if (!record || record.closing) return;

    record.closing = true;
    clearToastTimer(record);
    const hadFocusInside = record.el.contains(document.activeElement);
    const wasManual = Boolean(meta && meta.byUser);

    activeToasts.delete(record.id);

    /* Quản lý hoàn trả tiêu điểm bàn phím khi người dùng chủ động đóng Toast */
    if (wasManual && hadFocusInside) {
      const remaining = Array.from(activeToasts.values());
      if (remaining.length > 0) {
        const nextToast = remaining[remaining.length - 1];
        const nextBtn = nextToast.el.querySelector('.dcls-toast__close, button');
        if (nextBtn instanceof HTMLElement) {
          nextBtn.focus({ preventScroll: true });
        }
      } else if (
        lastTriggerFocusEl &&
        lastTriggerFocusEl.isConnected &&
        typeof lastTriggerFocusEl.focus === 'function'
      ) {
        lastTriggerFocusEl.focus({ preventScroll: true });
      }
    }

    record.el.setAttribute('data-closing', 'true');
    const exitDelay = prefersReducedMotion() ? 60 : 220;
    global.setTimeout(() => {
      record.el.remove();
      demoteToastViewportIfEmpty();
      scheduleDockSync();
    }, exitDelay);
  }

  function flushDeferredToasts() {
    if (deferredToastQueue.length === 0) return;
    if (document.querySelector('dialog:modal')) return;
    const pending = deferredToastQueue.splice(0, deferredToastQueue.length);
    pending.forEach((item) => {
      showToast(item.message, Object.assign({}, item.options, { deferWhileModal: false }));
    });
  }

  function showToast(message, options) {
    const cleanMessage = message == null ? '' : String(message).trim();
    if (!cleanMessage) return null;

    const opts = Object.assign({}, TOAST_DEFAULTS, options || {});

    if (!document.body) {
      document.addEventListener(
        'DOMContentLoaded',
        () => showToast(cleanMessage, opts),
        { once: true }
      );
      return null;
    }

    if (opts.deferWhileModal && document.querySelector('dialog:modal')) {
      deferredToastQueue.push({ message: cleanMessage, options: opts });
      return null;
    }

    const type = inferToastType(cleanMessage, opts.type);
    const duration =
      opts.persistent || opts.duration === 0 || opts.duration === Infinity
        ? 0
        : Math.max(1200, Number(opts.duration) || TOAST_DEFAULTS.duration);
    const persistent = duration === 0;

    if (document.activeElement instanceof HTMLElement) {
      lastTriggerFocusEl = document.activeElement;
    }

    /* Chống trùng lặp thông báo giống hệt đang hiển thị */
    const dedupeKey = opts.id || `${type}::${opts.title || ''}::${cleanMessage}`;
    if (opts.dedupe !== false) {
      for (const existing of activeToasts.values()) {
        if (!existing.closing && (existing.id === opts.id || existing.dedupeKey === dedupeKey)) {
          existing.count += 1;
          existing.messageEl.textContent = cleanMessage;
          if (!existing.countBadgeEl) {
            existing.countBadgeEl = document.createElement('span');
            existing.countBadgeEl.className = 'dcls-toast__count';
            existing.messageEl.after(existing.countBadgeEl);
          }
          existing.countBadgeEl.textContent = `×${existing.count}`;
          if (!existing.persistent) {
            existing.totalMs = duration;
            existing.remainingMs = duration;
            existing.paused = false;
            startToastTimer(existing);
          }
          promoteToastViewport();
          announceToast(cleanMessage, opts.title, Boolean(opts.action));
          return {
            id: existing.id,
            el: existing.el,
            dismiss: () => dismissToast(existing.id, { byUser: true })
          };
        }
      }
    }

    const viewport = ensureToastContainers();
    if (!viewport) return null;

    /* Giới hạn số lượng Toast đồng thời trên màn hình để giữ thẩm mỹ tinh gọn */
    const maxVisible = Math.max(1, Number(opts.maxVisible) || TOAST_DEFAULTS.maxVisible);
    if (activeToasts.size >= maxVisible) {
      for (const candidate of activeToasts.values()) {
        if (!candidate.persistent && !candidate.el.contains(document.activeElement)) {
          dismissToast(candidate.id, { byUser: false });
          break;
        }
      }
    }

    const id = opts.id || `dcls-toast-${++toastSeq}`;
    const toastEl = document.createElement('div');
    toastEl.id = id;
    toastEl.className = `dcls-toast dcls-toast--${type}`;
    toastEl.setAttribute('data-toast-type', type);
    toastEl.setAttribute('data-entering', 'true');

    const isAssertive = opts.politeness === 'assertive';
    toastEl.setAttribute('role', isAssertive ? 'alert' : 'status');
    toastEl.setAttribute('aria-live', isAssertive ? 'assertive' : 'polite');
    toastEl.setAttribute('aria-atomic', 'true');

    /* Biểu tượng sắc thái (nếu chuỗi gốc đã có emoji đầu câu thì dùng ấn chương mảnh tinh tế) */
    const iconEl = document.createElement('span');
    iconEl.className = 'dcls-toast__icon';
    iconEl.setAttribute('aria-hidden', 'true');
    const hasLeadingEmoji = LEADING_EMOJI_RE.test(cleanMessage);
    iconEl.textContent =
      opts.icon || (hasLeadingEmoji ? '❖' : TOAST_ICONS[type] || TOAST_ICONS.info);

    const contentEl = document.createElement('div');
    contentEl.className = 'dcls-toast__content';

    if (opts.title) {
      const titleEl = document.createElement('p');
      titleEl.className = 'dcls-toast__title';
      titleEl.textContent = String(opts.title);
      contentEl.appendChild(titleEl);
    }

    const messageWrapper = document.createElement('div');
    const messageEl = document.createElement('span');
    messageEl.className = 'dcls-toast__message';
    messageEl.textContent = cleanMessage;
    messageWrapper.appendChild(messageEl);
    contentEl.appendChild(messageWrapper);

    const hasAction = Boolean(
      opts.action && typeof opts.action.label === 'string' && typeof opts.action.onClick === 'function'
    );
    if (hasAction) {
      const actionsRow = document.createElement('div');
      actionsRow.className = 'dcls-toast__actions';
      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'dcls-toast__action-btn';
      actionBtn.textContent = opts.action.label;
      actionBtn.addEventListener('click', (event) => {
        try {
          opts.action.onClick(event);
        } finally {
          if (opts.action.dismissOnAction !== false) {
            dismissToast(id, { byUser: true });
          }
        }
      });
      actionsRow.appendChild(actionBtn);
      contentEl.appendChild(actionsRow);
    }

    toastEl.append(iconEl, contentEl);

    if (opts.dismissible !== false) {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'dcls-toast__close';
      closeBtn.setAttribute('aria-label', 'Đóng thông báo');
      const glyph = document.createElement('span');
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = '✕';
      closeBtn.appendChild(glyph);
      closeBtn.addEventListener('click', () => dismissToast(id, { byUser: true }));
      toastEl.appendChild(closeBtn);
    }

    let progressEl = null;
    if (!persistent) {
      progressEl = document.createElement('div');
      progressEl.className = 'dcls-toast__progress';
      progressEl.setAttribute('aria-hidden', 'true');
      toastEl.appendChild(progressEl);
    }

    const record = {
      id,
      dedupeKey,
      type,
      el: toastEl,
      messageEl,
      progressEl,
      countBadgeEl: null,
      count: 1,
      persistent,
      totalMs: duration,
      remainingMs: duration,
      startedAt: 0,
      timerId: 0,
      paused: false,
      hovered: false,
      closing: false
    };

    toastEl.addEventListener('pointerenter', () => {
      record.hovered = true;
      pauseToastTimer(record);
    });
    toastEl.addEventListener('pointerleave', () => {
      record.hovered = false;
      resumeToastTimer(record);
    });
    toastEl.addEventListener('focusin', () => {
      pauseToastTimer(record);
    });
    toastEl.addEventListener('focusout', () => {
      global.setTimeout(() => resumeToastTimer(record), 20);
    });
    toastEl.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        dismissToast(id, { byUser: true });
      }
    });

    activeToasts.set(id, record);
    toastHistory.unshift({
      id,
      message: cleanMessage,
      title: opts.title || '',
      type,
      timestamp: Date.now()
    });
    if (toastHistory.length > 20) {
      toastHistory.length = 20;
    }

    viewport.appendChild(toastEl);
    promoteToastViewport();

    global.requestAnimationFrame(() => {
      toastEl.removeAttribute('data-entering');
    });

    announceToast(cleanMessage, opts.title, hasAction);
    startToastTimer(record);

    return {
      id,
      el: toastEl,
      dismiss: () => dismissToast(id, { byUser: true })
    };
  }

  function clearAllToasts() {
    Array.from(activeToasts.keys()).forEach((id) => dismissToast(id, { byUser: false }));
  }

  const DclsToast = {
    show: showToast,
    info: (msg, opts) => showToast(msg, Object.assign({}, opts, { type: 'info' })),
    success: (msg, opts) => showToast(msg, Object.assign({}, opts, { type: 'success' })),
    warning: (msg, opts) => showToast(msg, Object.assign({}, opts, { type: 'warning' })),
    error: (msg, opts) => showToast(msg, Object.assign({}, opts, { type: 'error' })),
    gold: (msg, opts) => showToast(msg, Object.assign({}, opts, { type: 'gold' })),
    dismiss: (idOrEl) => dismissToast(idOrEl, { byUser: true }),
    clearAll: clearAllToasts,
    getHistory: () => toastHistory.slice()
  };

  /* Cầu nối tương thích an toàn cho các hàm Toast đang gọi sẵn trên Thao Trường & Sa Bàn 3D */
  if (typeof global.hienToastThaoTruong !== 'function') {
    global.hienToastThaoTruong = function (msg, opts) {
      return DclsToast.show(msg, opts);
    };
  }
  if (typeof global.hienThongBaoToast !== 'function') {
    global.hienThongBaoToast = function (msg, opts) {
      return DclsToast.show(msg, opts);
    };
  }

  /* ------------------------------------------------------------------------
     4. BỘ ĐIỀU PHỐI VÙNG GÓC PHẢI DƯỚI — FLOATING DOCK COORDINATOR (T0121–T0126)
     Tự động điều phối .dcls-su-quan-float-btn, Back-to-top, .forum-mobile-fab,
     #hg-controls khi .mobile-exam-bottom-bar mở hoặc bàn phím ảo xuất hiện.
     ------------------------------------------------------------------------ */
  const customDockItems = new Set();
  const resizeObservedNodes = new WeakSet();
  let dockRafId = 0;
  let dockResizeObserver = null;
  let dockMutationObserver = null;

  const dockState = {
    keyboardOpen: false,
    vvkOffset: 0,
    bottomBarOffset: 0,
    hgControlsBottom: 12,
    backToTopBottom: 20,
    forumFabBottom: 20,
    suQuanBottom: 84,
    toastBottom: 24,
    modalActive: false
  };

  function observeNodeResize(node) {
    if (!node || !dockResizeObserver || resizeObservedNodes.has(node)) return;
    resizeObservedNodes.add(node);
    dockResizeObserver.observe(node);
  }

  /* Nâng cấp khả năng kích hoạt bằng phím Enter/Space cho #dcls-su-quan-float-btn */
  function enhanceSuQuanFloatButton(btn) {
    if (!btn || btn.hasAttribute('data-dcls-kbd-ready')) return;
    btn.setAttribute('data-dcls-kbd-ready', 'true');
    btn.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        btn.click();
      }
    });
  }

  function computeVirtualKeyboardMetrics() {
    const vv = global.visualViewport;
    if (!vv) {
      return { vvkOffset: 0, viewportHeight: global.innerHeight || 800 };
    }
    /* Loại trừ trường hợp người dùng phóng to hai ngón tay (pinch-zoom scale > 1.05) */
    const isPinchZoomed = (vv.scale || 1) > 1.05;
    const rawDelta = Math.max(0, (global.innerHeight || vv.height) - vv.height - vv.offsetTop);
    const vvkOffset = !isPinchZoomed && rawDelta > 64 ? Math.round(rawDelta) : 0;
    return {
      vvkOffset,
      viewportHeight: Math.max(180, Math.round(vv.height))
    };
  }

  function measureActiveBottomBarHeight() {
    let maxBarHeight = 0;
    const barSelectors = '.mobile-exam-bottom-bar, .test-bottom-bar, [data-dcls-bottom-bar]';
    const bars = document.querySelectorAll(barSelectors);

    for (let i = 0; i < bars.length; i += 1) {
      const bar = bars[i];
      observeNodeResize(bar);
      if (!isInteractiveVisible(bar)) continue;
      const rect = bar.getBoundingClientRect();
      if (rect.height > 0) {
        maxBarHeight = Math.max(maxBarHeight, Math.ceil(rect.height));
      }
    }
    return maxBarHeight;
  }

  function measureGameRightCornerObstacle(viewportW, layoutH) {
    let clearance = 0;
    const gameDocks = document.querySelectorAll(
      '.battle-ability-dock, #bachdang-ability-dock, #tactical-bottom-weapon-bar'
    );
    for (let i = 0; i < gameDocks.length; i += 1) {
      const dock = gameDocks[i];
      observeNodeResize(dock);
      if (!isInteractiveVisible(dock)) continue;
      const rect = dock.getBoundingClientRect();
      const overlapsRightColumn = rect.right >= viewportW - 108;
      const anchoredNearBottom = rect.bottom >= layoutH - 120;
      if (overlapsRightColumn && anchoredNearBottom) {
        clearance = Math.max(clearance, Math.ceil(layoutH - rect.top));
      }
    }
    return clearance;
  }

  function isHgControlsBottomAnchored(hgEl, layoutH) {
    if (!hgEl || !isInteractiveVisible(hgEl)) return false;
    const computed = global.getComputedStyle(hgEl);
    /* Trên sa-ban-3d.html màn hình nhỏ đang giao chiến, #hg-controls được neo lên top */
    if (computed.bottom === 'auto' && computed.top !== 'auto') {
      return false;
    }
    const rect = hgEl.getBoundingClientRect();
    if (computed.top !== 'auto' && rect.bottom < layoutH * 0.62) {
      return false;
    }
    return true;
  }

  function clampToViewport(bottomPx, itemHeight, viewportHeight) {
    const upperLimit = Math.max(12, viewportHeight - Math.ceil(itemHeight) - 12);
    return Math.min(Math.max(8, Math.round(bottomPx)), upperLimit);
  }

  function syncFloatingDock() {
    dockRafId = 0;
    const root = document.documentElement;
    if (!root || !document.body) return;

    const viewportW = global.innerWidth || root.clientWidth || 1024;
    const layoutH = global.innerHeight || root.clientHeight || 800;
    const isMobileWidth = viewportW <= 640;
    const baseEdge = isMobileWidth ? 16 : 20;
    const gap = 12;

    const { vvkOffset, viewportHeight } = computeVirtualKeyboardMetrics();
    const keyboardOpen = vvkOffset > 0;
    const bottomBarHeight = measureActiveBottomBarHeight();
    const gameCornerClearance = measureGameRightCornerObstacle(viewportW, layoutH);
    const modalActive = isAnyBlockingOverlayOpen();

    /* Kiểm tra xem người dùng có đang gõ phím trên màn hình di động quá thấp không */
    const activeEl = document.activeElement;
    const isTypingInField =
      activeEl instanceof HTMLElement &&
      (activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.isContentEditable);
    const compactForKeyboard = keyboardOpen && isTypingInField && viewportHeight < 340;

    root.toggleAttribute('data-dcls-keyboard-open', keyboardOpen);
    if (keyboardOpen) {
      root.setAttribute('data-dcls-keyboard-open', 'true');
    }
    if (modalActive) {
      root.setAttribute('data-dcls-modal-active', 'true');
    } else {
      root.removeAttribute('data-dcls-modal-active');
    }
    if (compactForKeyboard) {
      root.setAttribute('data-dcls-compact-dock', 'true');
    } else {
      root.removeAttribute('data-dcls-compact-dock');
    }

    root.style.setProperty('--dcls-vvk-offset', `${vvkOffset}px`);
    root.style.setProperty('--dcls-bottom-bar-offset', `${bottomBarHeight}px`);

    let cursorY =
      vvkOffset + (bottomBarHeight > 0 ? bottomBarHeight + gap : baseEdge);
    if (gameCornerClearance > 0) {
      cursorY = Math.max(cursorY, vvkOffset + gameCornerClearance + gap);
    }

    /* Tầng 1: Cụm điều khiển Sa Bàn Runtime (#hg-controls) */
    const hgControls = document.getElementById('hg-controls');
    let hgBottom = cursorY;
    if (hgControls) {
      observeNodeResize(hgControls);
      if (isHgControlsBottomAnchored(hgControls, layoutH)) {
        const isGame3d =
          root.classList.contains('hg-game-3d') ||
          document.body.classList.contains('hg-game-3d');
        const minHgClearance = isGame3d ? Math.max(cursorY, 70 + vvkOffset) : cursorY;
        const hgRect = hgControls.getBoundingClientRect();
        const hgHeight = Math.max(44, Math.ceil(hgRect.height || 44));
        hgBottom = clampToViewport(minHgClearance, hgHeight, viewportHeight + vvkOffset);
        hgControls.setAttribute('data-dcls-dock-slot', 'bottom');
        root.style.setProperty('--dcls-hg-controls-bottom', `${hgBottom}px`);
        cursorY = hgBottom + hgHeight + gap;
      } else {
        hgControls.removeAttribute('data-dcls-dock-slot');
      }
    }

    /* Tầng 2: Nút Cuộn Lên Đầu Trang (Back-to-top) */
    const backToTopBtns = document.querySelectorAll(
      '#scroll-top-btn, .scroll-top-btn, #back-to-top, .back-to-top, .btn-back-to-top, .dcls-back-to-top, [data-dcls-back-to-top]'
    );
    let backToTopBottom = cursorY;
    backToTopBtns.forEach((btn) => {
      observeNodeResize(btn);
      const rect = btn.getBoundingClientRect();
      const btnH = Math.max(44, Math.ceil(rect.height || 44));
      backToTopBottom = clampToViewport(cursorY, btnH, viewportHeight + vvkOffset);
      btn.setAttribute('data-dcls-dock-ready', 'true');
      const isShown =
        btn.classList.contains('show') ||
        btn.classList.contains('is-visible') ||
        btn.classList.contains('active') ||
        isInteractiveVisible(btn);
      if (isShown) {
        cursorY = backToTopBottom + btnH + gap;
      }
    });
    root.style.setProperty('--dcls-back-to-top-bottom', `${backToTopBottom}px`);

    /* Tầng 3: Nút Khai Bút Nổi trên Quần Anh Hội (#forum-mobile-fab) */
    const forumFab = document.getElementById('forum-mobile-fab');
    let forumFabBottom = cursorY;
    if (forumFab) {
      observeNodeResize(forumFab);
      const fabRect = forumFab.getBoundingClientRect();
      const fabH = Math.max(44, Math.ceil(fabRect.height || 48));
      forumFabBottom = clampToViewport(cursorY, fabH, viewportHeight + vvkOffset);
      forumFab.setAttribute('data-dcls-dock-ready', 'true');
      if (forumFab.classList.contains('is-visible') && isInteractiveVisible(forumFab)) {
        cursorY = forumFabBottom + fabH + gap;
      }
    }
    root.style.setProperty('--dcls-forum-fab-bottom', `${forumFabBottom}px`);

    /* Tầng 4: Các nút nổi tùy chỉnh khác đăng ký qua window.DclsDock.register() */
    customDockItems.forEach((selectorOrEl) => {
      const customEl = resolveElement(selectorOrEl);
      if (!customEl || !isInteractiveVisible(customEl)) return;
      observeNodeResize(customEl);
      const cRect = customEl.getBoundingClientRect();
      const cHeight = Math.max(40, Math.ceil(cRect.height || 44));
      const cBottom = clampToViewport(cursorY, cHeight, viewportHeight + vvkOffset);
      customEl.style.bottom = `${cBottom}px`;
      cursorY = cBottom + cHeight + gap;
    });

    /* Tầng 5: Trợ Lý Lịch Sử "Sử Quan Ảo" (.dcls-su-quan-float-btn) */
    const suQuanBtns = document.querySelectorAll(
      '#dcls-su-quan-float-btn, .dcls-su-quan-float-btn'
    );
    let suQuanBottom = cursorY;
    suQuanBtns.forEach((btn) => {
      observeNodeResize(btn);
      enhanceSuQuanFloatButton(btn);
      const sqRect = btn.getBoundingClientRect();
      const sqHeight = Math.max(48, Math.ceil(sqRect.height || (isMobileWidth ? 48 : 54)));
      suQuanBottom = clampToViewport(cursorY, sqHeight, viewportHeight + vvkOffset);
      btn.setAttribute('data-dcls-dock-ready', 'true');
      if (isInteractiveVisible(btn)) {
        cursorY = suQuanBottom + sqHeight + gap;
      }
    });
    root.style.setProperty('--dcls-su-quan-bottom', `${suQuanBottom}px`);

    /* Tầng 6: Khung Thông Báo DclsToast & các Toast hiện hữu */
    const toastBottom = clampToViewport(cursorY, 64, viewportHeight + vvkOffset);
    root.style.setProperty('--dcls-toast-bottom', `${toastBottom}px`);

    const legacyToasts = document.querySelectorAll(
      '.dcls-pwa-update-toast, #forum-toast.toast-box, .achievement-unlock-toast'
    );
    legacyToasts.forEach((tEl) => {
      tEl.setAttribute('data-dcls-dock-ready', 'true');
    });

    dockState.keyboardOpen = keyboardOpen;
    dockState.vvkOffset = vvkOffset;
    dockState.bottomBarOffset = bottomBarHeight;
    dockState.hgControlsBottom = hgBottom;
    dockState.backToTopBottom = backToTopBottom;
    dockState.forumFabBottom = forumFabBottom;
    dockState.suQuanBottom = suQuanBottom;
    dockState.toastBottom = toastBottom;
    dockState.modalActive = modalActive;
  }

  function scheduleDockSync() {
    if (dockRafId) return;
    dockRafId = global.requestAnimationFrame(syncFloatingDock);
  }

  function mountBackToTop(options) {
    const existing = document.querySelector(
      '#scroll-top-btn, .scroll-top-btn, #back-to-top, .back-to-top, .dcls-back-to-top'
    );
    if (existing) return existing;
    if (!document.body) return null;

    const opts = options || {};
    const threshold = Number(opts.threshold) || 420;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dcls-back-to-top';
    btn.setAttribute('data-dcls-back-to-top', 'true');
    btn.setAttribute('aria-label', opts.ariaLabel || 'Cuộn lên đầu trang');
    btn.setAttribute('title', opts.title || 'Cuộn lên đầu trang');
    btn.textContent = '↑';

    btn.addEventListener('click', () => {
      global.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    });

    let scrollTicking = false;
    const onScroll = () => {
      if (scrollTicking) return;
      scrollTicking = true;
      global.requestAnimationFrame(() => {
        scrollTicking = false;
        const shouldShow = (global.scrollY || global.pageYOffset || 0) > threshold;
        const changed = btn.classList.contains('show') !== shouldShow;
        btn.classList.toggle('show', shouldShow);
        if (changed) scheduleDockSync();
      });
    };

    global.addEventListener('scroll', onScroll, { passive: true });
    document.body.appendChild(btn);
    onScroll();
    scheduleDockSync();
    return btn;
  }

  function initObserversAndListeners() {
    scanAndWireDialogs(document);
    ensureToastContainers();

    if (typeof ResizeObserver === 'function' && !dockResizeObserver) {
      dockResizeObserver = new ResizeObserver(() => {
        scheduleDockSync();
      });
    }

    if (typeof MutationObserver === 'function' && !dockMutationObserver && document.body) {
      dockMutationObserver = new MutationObserver((mutations) => {
        let shouldSync = false;
        for (let i = 0; i < mutations.length; i += 1) {
          const m = mutations[i];
          if (m.type === 'childList') {
            m.addedNodes.forEach((node) => {
              if (node instanceof Element) {
                scanAndWireDialogs(node);
                shouldSync = true;
              }
            });
            if (m.removedNodes.length > 0) {
              shouldSync = true;
            }
          } else if (m.type === 'attributes') {
            const target = m.target;
            if (
              target instanceof Element &&
              (target === document.body ||
                target.id === 'screen-exam' ||
                target.id === 'mobile-exam-bottom-bar' ||
                target.id === 'scroll-top-btn' ||
                target.id === 'forum-mobile-fab' ||
                target.id === 'dcls-su-quan-float-btn' ||
                target.id === 'dcls-su-quan-modal-overlay' ||
                target.id === 'hg-controls' ||
                target.id === 'exam-sticky-sidebar' ||
                target.id === 'mobile-drawer-backdrop' ||
                target.tagName === 'DIALOG' ||
                target.classList.contains('mobile-exam-bottom-bar') ||
                target.classList.contains('modal-overlay') ||
                target.classList.contains('cert-modal-overlay') ||
                target.classList.contains('bang-vang-overlay') ||
                target.classList.contains('antique-modal-overlay') ||
                target.classList.contains('dcls-modal-overlay') ||
                target.classList.contains('dcls-drawer'))
            ) {
              shouldSync = true;
            }
          }
        }
        if (shouldSync) {
          scheduleDockSync();
        }
      });

      dockMutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'hidden', 'open', 'style']
      });
    }

    global.addEventListener('resize', scheduleDockSync, { passive: true });
    global.addEventListener('orientationchange', scheduleDockSync, { passive: true });

    if (global.visualViewport) {
      global.visualViewport.addEventListener('resize', scheduleDockSync, { passive: true });
      global.visualViewport.addEventListener('scroll', scheduleDockSync, { passive: true });
    }

    /* Đón nhịp hoạt ảnh trượt bàn phím ảo trên iOS Safari & Android Chrome */
    const onFocusShift = () => {
      scheduleDockSync();
      global.setTimeout(scheduleDockSync, 140);
      global.setTimeout(scheduleDockSync, 320);
    };
    document.addEventListener('focusin', onFocusShift, { passive: true });
    document.addEventListener('focusout', onFocusShift, { passive: true });

    if (document.body && document.body.hasAttribute('data-dcls-auto-back-to-top')) {
      mountBackToTop();
    }

    syncFloatingDock();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initObserversAndListeners, { once: true });
  } else {
    initObserversAndListeners();
  }
  global.addEventListener('load', scheduleDockSync, { once: true });

  /* ------------------------------------------------------------------------
     5. XUẤT API TOÀN CỤC CHO HỆ SINH THÁI DẤU CHÂN LỊCH SỬ
     ------------------------------------------------------------------------ */
  global.DclsModal = {
    open: openModal,
    close: closeModal,
    closeTopLayer,
    isAnyOpen: isAnyBlockingOverlayOpen,
    wireDialogs: scanAndWireDialogs
  };

  global.DclsDrawer = {
    open: openDrawer,
    close: closeDrawer,
    toggle: toggleDrawer
  };

  global.DclsToast = DclsToast;

  global.DclsDock = {
    sync: syncFloatingDock,
    scheduleSync: scheduleDockSync,
    register(target) {
      if (target) {
        customDockItems.add(target);
        scheduleDockSync();
      }
    },
    unregister(target) {
      customDockItems.delete(target);
      scheduleDockSync();
    },
    mountBackToTop,
    getState() {
      return Object.assign({}, dockState);
    }
  };
})(window);
