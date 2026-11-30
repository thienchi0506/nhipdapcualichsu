/* ==========================================================================
   ĐẠI CỔ LỊCH SỬ · ENTERPRISE UI DESIGN SYSTEM — MOTION & VISIBILITY CONTROLLER
   File: ui-system/motion.js
   Agent: A09 | Mục Chính: 1 | Quản lý: LEAD-01 | Gói công việc: T0169-T0189
   ==========================================================================
   Chức năng cốt lõi:
   1. Bộ quan sát `IntersectionObserver` gọn nhẹ, hiệu năng cao cho `.dcls-reveal`
      (tự động đánh chỉ số stagger, hỗ trợ phần tử chèn động và an toàn bàn phím).
   2. Quản lý trạng thái hiển thị trang (`document.hidden`, `VisibilityStateEntry`,
      `visibilitychange`, `pagehide`, `pageshow`, `pagereveal`):
      - Tự động gắn / gỡ cờ `data-page-hidden="true"` trên `<html>` (và `<body>`)
        để tạm dừng hoạt họa CSS & giảm tải CPU/GPU khi ẩn tab.
      - Phát sự kiện toàn cục `dcls-visibility-change`, `dcls-page-hidden`,
        `dcls-page-visible` cho các phân hệ Canvas/WebGL/Carousel/Audio.
   3. Đồng bộ tức thì với tùy chọn hệ điều hành `prefers-reduced-motion`
      và thiết lập `hg-reduced-motion` của `game-runtime.js`.
   ========================================================================== */

(function (global) {
  'use strict';

  if (!global || !global.document) {
    return;
  }

  // Chống khởi tạo trùng lặp nếu script được nhúng nhiều lần
  if (global.DclsMotion && global.DclsMotion.__initialized) {
    return;
  }

  const doc = global.document;
  const root = doc.documentElement;

  const REVEAL_SELECTOR = '.dcls-reveal';
  const STAGGER_CONTAINER_SELECTOR = '[data-reveal-stagger], .dcls-reveal-stagger';
  const PAGE_HIDDEN_ATTR = 'data-page-hidden';
  const MOTION_STATE_ATTR = 'data-dcls-motion';

  const MOTION_TOKENS = Object.freeze({
    durations: Object.freeze({
      instant: 90,
      fast: 160,
      normal: 260,
      slow: 420,
      viewTransition: 220
    }),
    easings: Object.freeze({
      outExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
      spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
      outQuart: 'cubic-bezier(0.25, 1, 0.5, 1)',
      inOut: 'cubic-bezier(0.45, 0, 0.55, 1)',
      exit: 'cubic-bezier(0.4, 0, 1, 1)'
    })
  });

  // ------------------------------------------------------------------------
  // 1. PHÁT HIỆN LỊCH SỬ HIỂN THỊ BAN ĐẦU (modern-web-guidance: VisibilityStateEntry)
  // ------------------------------------------------------------------------
  let fallbackTimeBackgrounded = doc.visibilityState === 'hidden' ? 0 : null;
  const fallbackInitiallyBackgrounded = doc.visibilityState === 'hidden';

  function getVisibilityInfo() {
    if ('VisibilityStateEntry' in global && global.performance && typeof global.performance.getEntriesByType === 'function') {
      const entries = global.performance.getEntriesByType('visibility-state');
      if (entries && entries.length > 0) {
        const initiallyBackgrounded = entries[0].name === 'hidden';
        let timeBackgrounded = null;
        for (let i = 0; i < entries.length; i += 1) {
          if (entries[i].name === 'hidden') {
            timeBackgrounded = entries[i].startTime;
            break;
          }
        }
        return {
          initiallyBackgrounded: initiallyBackgrounded,
          timeBackgrounded: timeBackgrounded
        };
      }
    }

    return {
      initiallyBackgrounded: fallbackInitiallyBackgrounded,
      timeBackgrounded: fallbackTimeBackgrounded
    };
  }

  // ------------------------------------------------------------------------
  // 2. QUẢN LÝ CỜ `data-page-hidden="true"` & PHÁT SỰ KIỆN KHI ẨN/HIỆN TAB
  // ------------------------------------------------------------------------
  const visibilitySubscribers = new Set();
  let lastHiddenState = null;

  function computeIsHidden(reason) {
    if (reason === 'pagehide') {
      return true;
    }
    return Boolean(doc.hidden || doc.visibilityState === 'hidden');
  }

  function applyPageHiddenAttribute(isHidden) {
    if (isHidden) {
      root.setAttribute(PAGE_HIDDEN_ATTR, 'true');
      if (doc.body) {
        doc.body.setAttribute(PAGE_HIDDEN_ATTR, 'true');
      }
    } else {
      root.removeAttribute(PAGE_HIDDEN_ATTR);
      if (doc.body) {
        doc.body.removeAttribute(PAGE_HIDDEN_ATTR);
      }
    }
  }

  function syncPageVisibility(reason) {
    const isHidden = computeIsHidden(reason);
    const now = (global.performance && typeof global.performance.now === 'function')
      ? global.performance.now()
      : Date.now();

    if (isHidden && fallbackTimeBackgrounded === null) {
      fallbackTimeBackgrounded = now;
    }

    applyPageHiddenAttribute(isHidden);

    if (lastHiddenState === isHidden) {
      return isHidden;
    }

    const isInitialSync = (lastHiddenState === null);
    lastHiddenState = isHidden;

    const historyInfo = getVisibilityInfo();
    const detail = {
      hidden: isHidden,
      visibilityState: doc.visibilityState || (isHidden ? 'hidden' : 'visible'),
      reason: reason || 'init',
      timestamp: now,
      initiallyBackgrounded: historyInfo.initiallyBackgrounded
    };

    // Trong lượt khởi tạo đầu tiên, chỉ phát sự kiện nếu trang thực sự đang bị ẩn
    if (!isInitialSync || isHidden) {
      try {
        doc.dispatchEvent(new CustomEvent('dcls-visibility-change', {
          bubbles: true,
          detail: detail
        }));

        const specificEventName = isHidden ? 'dcls-page-hidden' : 'dcls-page-visible';
        doc.dispatchEvent(new CustomEvent(specificEventName, {
          bubbles: true,
          detail: detail
        }));
      } catch (_) {
        // Bỏ qua an toàn trên môi trường hạn chế sự kiện tùy biến
      }

      visibilitySubscribers.forEach(function (callback) {
        try {
          callback(detail);
        } catch (err) {
          if (global.console && typeof global.console.error === 'function') {
            global.console.error('[DclsMotion] Lỗi callback visibility:', err);
          }
        }
      });
    }

    // Khi quay lại tab hiển thị, rà soát lại các phần tử `.dcls-reveal` chờ xuất hiện
    if (!isHidden && !isInitialSync) {
      flushPendingRevealNodes();
    }

    return isHidden;
  }

  // ------------------------------------------------------------------------
  // 3. TÙY CHỌN GIẢM CHUYỂN ĐỘNG (REDUCED MOTION PREFERENCE)
  // ------------------------------------------------------------------------
  const reducedMotionQuery = (typeof global.matchMedia === 'function')
    ? global.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function prefersReducedMotion() {
    const osReduced = Boolean(reducedMotionQuery && reducedMotionQuery.matches);
    const gameReduced = root.classList.contains('hg-reduced-motion');
    return osReduced || gameReduced;
  }

  // ------------------------------------------------------------------------
  // 4. BỘ QUAN SÁT INTERSECTIONOBSERVER GỌN NHẸ CHO `.dcls-reveal`
  // ------------------------------------------------------------------------
  const supportsIntersectionObserver = ('IntersectionObserver' in global);
  let revealObserver = null;
  let pendingNodes = new Set();
  let pendingRafId = 0;

  function applyStaggerMetadata(scopeRoot) {
    const host = (scopeRoot && scopeRoot.querySelectorAll) ? scopeRoot : doc;
    const containers = [];

    if (host !== doc && host.matches && host.matches(STAGGER_CONTAINER_SELECTOR)) {
      containers.push(host);
    }

    const found = host.querySelectorAll(STAGGER_CONTAINER_SELECTOR);
    for (let i = 0; i < found.length; i += 1) {
      containers.push(found[i]);
    }

    for (let c = 0; c < containers.length; c += 1) {
      const container = containers[c];
      const customStep = container.getAttribute('data-reveal-stagger');
      if (customStep && /^\d+$/.test(customStep.trim())) {
        const stepMs = Math.min(Math.max(parseInt(customStep.trim(), 10), 0), 180);
        container.style.setProperty('--dcls-stagger-step', stepMs + 'ms');
      }

      const items = container.querySelectorAll(REVEAL_SELECTOR);
      let localIndex = 0;
      for (let j = 0; j < items.length; j += 1) {
        const item = items[j];
        if (item.closest(STAGGER_CONTAINER_SELECTOR) !== container) {
          continue;
        }
        if (!item.style.getPropertyValue('--dcls-reveal-index')) {
          item.style.setProperty('--dcls-reveal-index', String(localIndex));
        }
        localIndex += 1;
      }
    }
  }

  function applyCustomDelayAttribute(el) {
    const rawDelay = el.getAttribute('data-reveal-delay');
    if (rawDelay && /^\d+$/.test(rawDelay.trim()) && !el.style.getPropertyValue('--dcls-reveal-delay')) {
      const clampedMs = Math.min(Math.max(parseInt(rawDelay.trim(), 10), 0), 400);
      el.style.setProperty('--dcls-reveal-delay', clampedMs + 'ms');
    }
  }

  function markElementRevealed(el) {
    if (!el || el.nodeType !== 1) {
      return;
    }
    const alreadyRevealed = el.classList.contains('is-revealed') || el.getAttribute('data-revealed') === 'true';
    el.classList.add('is-revealed');
    el.setAttribute('data-revealed', 'true');

    if (!alreadyRevealed) {
      try {
        el.dispatchEvent(new CustomEvent('dcls-reveal', {
          bubbles: false,
          detail: { target: el }
        }));
      } catch (_) {}
    }
  }

  function resetElementReveal(el) {
    if (!el || el.nodeType !== 1) {
      return;
    }
    el.classList.remove('is-revealed');
    el.removeAttribute('data-revealed');
  }

  function ensureRevealObserver() {
    if (revealObserver || !supportsIntersectionObserver || prefersReducedMotion()) {
      return revealObserver;
    }

    // threshold 0.01 kết hợp rootMargin đáy -28px đảm bảo hoạt động chính xác
    // ngay cả với các khối timeline/danh mục cao hơn chiều cao khung nhìn di động
    revealObserver = new global.IntersectionObserver(
      function (entries, observer) {
        for (let i = 0; i < entries.length; i += 1) {
          const entry = entries[i];
          const target = entry.target;
          const repeat = target.getAttribute('data-reveal-once') === 'false';

          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            markElementRevealed(target);
            if (!repeat) {
              observer.unobserve(target);
            }
          } else if (repeat) {
            resetElementReveal(target);
          }
        }
      },
      {
        root: null,
        rootMargin: '0px 0px -28px 0px',
        threshold: 0.01
      }
    );

    return revealObserver;
  }

  function observeElement(el) {
    if (!el || el.nodeType !== 1) {
      return;
    }

    applyCustomDelayAttribute(el);

    if (!supportsIntersectionObserver || prefersReducedMotion()) {
      markElementRevealed(el);
      if (revealObserver) {
        revealObserver.unobserve(el);
      }
      return;
    }

    if (el.getAttribute('data-reveal-once') !== 'false' &&
        (el.classList.contains('is-revealed') || el.getAttribute('data-revealed') === 'true')) {
      return;
    }

    const observer = ensureRevealObserver();
    if (observer) {
      observer.observe(el);
    } else {
      markElementRevealed(el);
    }
  }

  function scanAndObserve(scopeRoot) {
    const host = scopeRoot || doc;
    if (!host) {
      return;
    }

    if (host.nodeType === 1) {
      applyStaggerMetadata(host);
      if (host.matches && host.matches(REVEAL_SELECTOR)) {
        observeElement(host);
      }
    } else if (host === doc) {
      applyStaggerMetadata(doc);
    }

    if (typeof host.querySelectorAll === 'function') {
      const elements = host.querySelectorAll(REVEAL_SELECTOR);
      for (let i = 0; i < elements.length; i += 1) {
        observeElement(elements[i]);
      }
    }
  }

  function syncMotionCapabilityState() {
    if (!supportsIntersectionObserver || prefersReducedMotion()) {
      root.setAttribute(MOTION_STATE_ATTR, prefersReducedMotion() ? 'reduced' : 'fallback');
      if (revealObserver) {
        revealObserver.disconnect();
        revealObserver = null;
      }
      const allReveal = doc.querySelectorAll(REVEAL_SELECTOR);
      for (let i = 0; i < allReveal.length; i += 1) {
        markElementRevealed(allReveal[i]);
      }
    } else {
      root.setAttribute(MOTION_STATE_ATTR, 'ready');
      scanAndObserve(doc);
    }
  }

  // ------------------------------------------------------------------------
  // 5. TỰ ĐỘNG NHẬN DIỆN PHẦN TỬ `.dcls-reveal` CHÈN ĐỘNG (GOM LÔ QUA rAF)
  // ------------------------------------------------------------------------
  function flushPendingRevealNodes() {
    if (pendingRafId) {
      global.cancelAnimationFrame(pendingRafId);
      pendingRafId = 0;
    }
    if (!pendingNodes.size) {
      return;
    }
    const batch = Array.from(pendingNodes);
    pendingNodes.clear();
    for (let i = 0; i < batch.length; i += 1) {
      if (batch[i] && batch[i].isConnected) {
        scanAndObserve(batch[i]);
      }
    }
  }

  function schedulePendingFlush() {
    if (pendingRafId || computeIsHidden()) {
      return;
    }
    if (typeof global.requestAnimationFrame === 'function') {
      pendingRafId = global.requestAnimationFrame(function () {
        pendingRafId = 0;
        flushPendingRevealNodes();
      });
    } else {
      flushPendingRevealNodes();
    }
  }

  let domMutationObserver = null;
  function setupMutationWatcher() {
    if (domMutationObserver || typeof global.MutationObserver !== 'function' || !doc.body) {
      return;
    }

    domMutationObserver = new global.MutationObserver(function (mutations) {
      let hasCandidate = false;
      for (let i = 0; i < mutations.length; i += 1) {
        const added = mutations[i].addedNodes;
        for (let j = 0; j < added.length; j += 1) {
          const node = added[j];
          if (node && node.nodeType === 1) {
            if ((node.matches && node.matches(REVEAL_SELECTOR)) ||
                (node.querySelector && node.querySelector(REVEAL_SELECTOR))) {
              pendingNodes.add(node);
              hasCandidate = true;
            }
          }
        }
      }
      if (hasCandidate) {
        schedulePendingFlush();
      }
    });

    domMutationObserver.observe(doc.body, {
      childList: true,
      subtree: true
    });
  }

  // ------------------------------------------------------------------------
  // 6. BẢO VỆ TIÊU ĐIỂM BÀN PHÍM & ĐỒNG BỘ SỰ KIỆN VÒNG ĐỜI TRANG
  // ------------------------------------------------------------------------
  // Nếu người dùng nhấn Tab tới phần tử bên trong `.dcls-reveal` chưa cuộn tới,
  // mở khóa hiển thị ngay lập tức để không bao giờ focus vào vùng tàng hình.
  doc.addEventListener('focusin', function (event) {
    const target = event.target;
    if (!target || typeof target.closest !== 'function') {
      return;
    }
    const revealAncestor = target.closest(REVEAL_SELECTOR);
    if (revealAncestor && !revealAncestor.classList.contains('is-revealed')) {
      markElementRevealed(revealAncestor);
      if (revealObserver) {
        revealObserver.unobserve(revealAncestor);
      }
    }
  }, { passive: true });

  // Đồng bộ trạng thái ẩn/hiện tab để giảm tải CPU/GPU
  doc.addEventListener('visibilitychange', function () {
    syncPageVisibility('visibilitychange');
  }, { passive: true });

  global.addEventListener('pagehide', function () {
    syncPageVisibility('pagehide');
  }, { passive: true });

  global.addEventListener('pageshow', function () {
    syncPageVisibility('pageshow');
  }, { passive: true });

  // Hỗ trợ Cross-Document View Transitions (modern-web-guidance: `cross-document-transitions`)
  const supportsViewTransitions = ('onpagereveal' in global);
  if (supportsViewTransitions) {
    // A skipped cross-document transition rejects `ready`, including on the
    // outgoing page once it becomes hidden. Navigation itself still succeeds.
    // https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
    function observeViewTransition(event) {
      const transition = event.viewTransition;
      if (!transition) return;
      transition.ready.catch(function () { /* The browser skipped the animation. */ });
      transition.finished.catch(function () { /* The destination remains usable. */ });
    }
    global.addEventListener('pageswap', observeViewTransition, { passive: true });
    global.addEventListener('pagereveal', function (event) {
      observeViewTransition(event);
      syncPageVisibility('pagereveal');
    }, { passive: true });
  }

  // Lắng nghe thay đổi `prefers-reduced-motion` từ hệ điều hành
  if (reducedMotionQuery) {
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', syncMotionCapabilityState);
    } else if (typeof reducedMotionQuery.addListener === 'function') {
      reducedMotionQuery.addListener(syncMotionCapabilityState);
    }
  }

  // Lắng nghe thay đổi cấu hình chuyển động từ `game-runtime.js` (nếu có mặt trên trang)
  global.addEventListener('history-game-settings', syncMotionCapabilityState);

  // ------------------------------------------------------------------------
  // 7. KHỞI CHẠY NGAY LẬP TỨC & KHI DOM SẴN SÀNG
  // ------------------------------------------------------------------------
  syncPageVisibility('init');
  syncMotionCapabilityState();

  function onDomReady() {
    applyPageHiddenAttribute(computeIsHidden('domready'));
    syncMotionCapabilityState();
    setupMutationWatcher();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', onDomReady, { once: true });
  } else {
    onDomReady();
  }

  // ------------------------------------------------------------------------
  // 8. PUBLIC API TOÀN CỤC (`window.DclsMotion`)
  // ------------------------------------------------------------------------
  global.DclsMotion = {
    __initialized: true,
    tokens: MOTION_TOKENS,
    supportsViewTransitions: supportsViewTransitions,
    supportsIntersectionObserver: supportsIntersectionObserver,

    observe: function (target) {
      scanAndObserve(target || doc);
    },

    refresh: function (scopeRoot) {
      syncMotionCapabilityState();
      if (scopeRoot && scopeRoot !== doc) {
        scanAndObserve(scopeRoot);
      }
    },

    revealNow: function (target) {
      if (!target) {
        return;
      }
      if (typeof target === 'string') {
        const matched = doc.querySelectorAll(target);
        for (let i = 0; i < matched.length; i += 1) {
          markElementRevealed(matched[i]);
          if (revealObserver) {
            revealObserver.unobserve(matched[i]);
          }
        }
        return;
      }
      if (target.nodeType === 1) {
        markElementRevealed(target);
        if (revealObserver) {
          revealObserver.unobserve(target);
        }
      }
    },

    isPageHidden: function () {
      return computeIsHidden();
    },

    prefersReducedMotion: prefersReducedMotion,

    getVisibilityInfo: getVisibilityInfo,

    onVisibilityChange: function (callback) {
      if (typeof callback !== 'function') {
        return function () {};
      }
      visibilitySubscribers.add(callback);
      return function unsubscribe() {
        visibilitySubscribers.delete(callback);
      };
    }
  };
})(typeof window !== 'undefined' ? window : this);
