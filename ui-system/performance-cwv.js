/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE CORE WEB VITALS & MEDIA PRIORITY ENGINE
 * Tệp:        ui-system/performance-cwv.js
 * Phụ trách:  Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện A47
 * Phân khu:   Mục Chính 5 — Quản lý bởi Tổng Công Trình Sư LEAD-05
 * Gói việc:   T0967-T0987
 *
 * Nhiệm vụ kỹ thuật cốt lõi:
 *   1. Tự động bổ sung `decoding="async"` và `loading="lazy"` cho các ảnh `<img>`
 *      nằm ngoài khung nhìn ban đầu (`getBoundingClientRect().top > window.innerHeight * 1.2`
 *      hoặc trượt ngoài biên ngang `left > window.innerWidth * 1.2`) mà chưa khai báo
 *      thuộc tính này — giảm tải băng thông mở trang mà KHÔNG ảnh hưởng ảnh LCP đầu trang.
 *   2. Tuân thủ nghiêm ngặt `modern-web-guidance` (`optimize-image-priority`,
 *      `defer-rendering-heavy-content`, `break-up-long-tasks`, `improve-next-page-load-performance`,
 *      `lazy-load-video-and-audio`) và `core-web-vitals` (LCP / INP / CLS):
 *        - Tách bạch tuyệt đối Pha Đọc Hình Học (DOM Read Pass) và Pha Ghi Thuộc Tính
 *          (DOM Write Pass) để triệt tiêu hoàn toàn hiện tượng Forced Synchronous Layout.
 *        - Bảo vệ ảnh LCP trên cùng: không bao giờ gắn `loading="lazy"` lên ảnh Hero/LCP;
 *          không gắn `fetchpriority="low"` lên ảnh tiêu chuẩn đã có `loading="lazy"` ở dưới
 *          màn hình đầu tiên; chỉ hạ `fetchpriority="low"` cho ảnh có URL thực nhưng đang ẩn
 *          trong hộp thoại/thẻ tab đóng ban đầu.
 *        - Cắt lát tác vụ dài > 50ms bằng `scheduler.yield()` kèm fallback `setTimeout`
 *          nhằm giữ chỉ số INP mượt mà ngay cả trên trang lớn (58.700+ dòng).
 *        - Theo dõi các phần tử chèn động qua `MutationObserver` (gom lô qua `requestIdleCallback`),
 *          tối ưu `iframe` ngoài khung nhìn, tôn trọng `prefers-reduced-motion: reduce`,
 *          hỗ trợ Speculation Rules `prefetch` bảo thủ và thu thập chẩn đoán phiên CWV thụ động
 *          an toàn với Back/Forward Cache (bfcache) và `document.prerendering`.
 *   3. Bảo toàn 100% logic nghiệp vụ toàn hệ thống (`window.SiteMusic`, `pwa-client.js`,
 *      `su-quan-ao.js`, Firebase Auth/Firestore, vật lý game 2D/3D, chấm thi Thao Trường).
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // 1. Chốt chống khởi tạo trùng lặp toàn cục (Idempotent Singleton Guard)
  if (window.__DCLS_PERFORMANCE_CWV_BOOTED__) {
    return;
  }
  window.__DCLS_PERFORMANCE_CWV_BOOTED__ = true;

  var VIEWPORT_FOLD_MULTIPLIER = 1.2;
  var LONG_TASK_BUDGET_MS = 50;
  var LCP_CANDIDATE_MIN_AREA = 40000; // ~250x160 CSS px

  // Các vùng đầu trang / Hero / HUD không bao giờ được trì hoãn ảnh chính
  var HERO_PROTECTED_SELECTOR = [
    '.splash',
    '#welcome-banner-3d',
    '.welcome-banner',
    '.lobby-hero',
    '.forum-hero',
    '#bd938-setup',
    '[data-cwv-eager="true"]',
    '[data-lcp="true"]'
  ].join(', ');

  // Các hộp chứa ẩn lúc khởi tạo (modal đóng, tab ẩn, drawer đóng)
  var HIDDEN_CONTAINER_SELECTOR = [
    '[hidden]',
    '[aria-hidden="true"]',
    'dialog:not([open])',
    '.modal:not(.active):not(.open):not(.show)',
    '#antique-modal-overlay:not(.active):not(.open)',
    '#dcls-su-quan-modal-overlay:not(.active):not(.open)',
    '#web-feedback-overlay:not(.active):not(.open)',
    '#bang-vang-modal-overlay:not(.active):not(.open)',
    '#card-inspect-overlay:not(.active):not(.open)'
  ].join(', ');

  // Các thẻ <img> giữ chỗ rỗng cho Lightbox / Popover cần hiển thị tức thì khi người dùng mở
  var INSTANT_PLACEHOLDER_IDS = Object.freeze({
    'qah-lightbox-img': true,
    'dmr-lightbox__img': true,
    'account-popover-avatar-img': true,
    'qah-left-avatar-img': true,
    'composer-collapsed-avatar-img': true
  });

  var processedImages = typeof WeakSet === 'function' ? new WeakSet() : null;
  var processedIframes = typeof WeakSet === 'function' ? new WeakSet() : null;
  var primaryLcpElevated = false;

  var stats = {
    scannedImages: 0,
    lazyImagesApplied: 0,
    asyncDecodingApplied: 0,
    hiddenLowPriorityApplied: 0,
    lcpHighPriorityApplied: 0,
    lazyIframesApplied: 0,
    speculationRulesInjected: false
  };

  // Bộ lưu trữ chỉ số chẩn đoán phiên hiện tại (Lab/Single-Session Diagnostics, không phải dữ liệu CrUX)
  var sessionMetrics = {
    lcpMs: null,
    lcpElementTag: null,
    lcpElementId: null,
    clsValue: 0,
    inpWorstMs: 0,
    inpTarget: null
  };

  var clsSessionValue = 0;
  var clsSessionEntries = [];

  /**
   * Đọc mốc thời gian độ chính xác cao
   */
  function nowMs() {
    return (typeof performance !== 'undefined' && typeof performance.now === 'function')
      ? performance.now()
      : Date.now();
  }

  /**
   * Kiểm tra chế độ ghi nhật ký chẩn đoán tùy chọn (?debug_cwv=1 hoặc localStorage)
   */
  function isDebugEnabled() {
    try {
      if (window.location && /[?&]debug_cwv=1(?:&|$)/.test(window.location.search || '')) {
        return true;
      }
      if (window.localStorage && window.localStorage.getItem('dcls_debug_cwv') === '1') {
        return true;
      }
    } catch (_) {}
    return false;
  }

  /**
   * Nhường quyền điều khiển luồng chính theo chuẩn `modern-web-guidance: break-up-long-tasks`
   * Ưu tiên `scheduler.yield()` để đặt phần tiếp theo lên đầu hàng đợi, fallback `setTimeout`.
   */
  function yieldToMain() {
    if ('scheduler' in window && window.scheduler && typeof window.scheduler.yield === 'function') {
      return window.scheduler.yield();
    }
    return new Promise(function (resolve) {
      window.setTimeout(resolve, 0);
    });
  }

  /**
   * Thực thi mảng công việc lớn theo từng lát cắt ngân sách 50ms để bảo vệ chỉ số INP
   */
  async function runChunked(items, workerFn, budgetMs) {
    if (!items || !items.length || typeof workerFn !== 'function') {
      return;
    }
    var sliceBudget = (typeof budgetMs === 'number' && budgetMs > 8) ? budgetMs : LONG_TASK_BUDGET_MS;
    var deadline = nowMs() + sliceBudget;

    for (var i = 0; i < items.length; i += 1) {
      workerFn(items[i], i);
      if (nowMs() >= deadline && i + 1 < items.length) {
        await yieldToMain();
        deadline = nowMs() + sliceBudget;
      }
    }
  }

  /**
   * Xác định kích thước khung nhìn hiện hành an toàn trên cả Desktop & Mobile
   */
  function getViewportDimensions() {
    var docEl = document.documentElement;
    var vh = window.innerHeight || (docEl ? docEl.clientHeight : 0) || 0;
    var vw = window.innerWidth || (docEl ? docEl.clientWidth : 0) || 0;
    return {
      width: vw,
      height: vh,
      foldTopLimit: vh * VIEWPORT_FOLD_MULTIPLIER,
      foldLeftLimit: vw * VIEWPORT_FOLD_MULTIPLIER
    };
  }

  /**
   * Kiểm tra phần tử có khớp bộ chọn một cách an toàn
   */
  function safeClosest(el, selector) {
    if (!el || typeof el.closest !== 'function' || !selector) {
      return null;
    }
    try {
      return el.closest(selector);
    } catch (_) {
      return null;
    }
  }

  /**
   * Kiểm tra ảnh có nguồn tải mạng thực sự hay chỉ là thẻ chờ rỗng / data URI nội tuyến
   */
  function classifyImageSource(img) {
    var rawSrc = (img.getAttribute('src') || '').trim();
    var rawSrcset = (img.getAttribute('srcset') || '').trim();
    if (!rawSrc && !rawSrcset) {
      return 'empty';
    }
    if (/^(?:data:|blob:)/i.test(rawSrc) && !rawSrcset) {
      return 'inline';
    }
    return 'network';
  }

  /**
   * Kiểm tra thẻ <img> đã được xử lý trước đó chưa (tránh đo đạc lặp lại)
   */
  function hasProcessedImage(img, srcState) {
    if (!img) {
      return true;
    }
    var prevStamp = img.getAttribute('data-dcls-cwv-state');
    if (prevStamp === 'optimized' || prevStamp === 'lcp-protected') {
      return true;
    }
    // Với thẻ rỗng ban đầu, cho phép quét lại khi JS nghiệp vụ gán `src` thực
    if (prevStamp === 'placeholder-empty' && srcState === 'empty') {
      return true;
    }
    if (processedImages && processedImages.has(img) && srcState === 'empty') {
      return true;
    }
    return false;
  }

  /**
   * Pha 1 (Chỉ Đọc - Read Pass) + Pha 2 (Chỉ Ghi - Write Pass):
   * Tối ưu hóa tập thẻ <img> và <iframe> mà KHÔNG gây Layout Thrashing.
   */
  async function optimizeOffscreenMedia(rootScope) {
    var scope = (rootScope && typeof rootScope.querySelectorAll === 'function')
      ? rootScope
      : document;

    var vp = getViewportDimensions();
    if (vp.height <= 0) {
      return stats;
    }

    // Kiểm tra xem trang đã có sẵn ảnh khai báo fetchpriority="high" chưa
    if (!primaryLcpElevated && document.querySelector('img[fetchpriority="high"]')) {
      primaryLcpElevated = true;
    }

    var rawImgNodes = [];
    if (scope.nodeType === 1 && scope.tagName === 'IMG') {
      rawImgNodes.push(scope);
    }
    var foundImgs = scope.querySelectorAll('img');
    for (var i = 0; i < foundImgs.length; i += 1) {
      rawImgNodes.push(foundImgs[i]);
    }

    var rawIframeNodes = [];
    if (scope.nodeType === 1 && scope.tagName === 'IFRAME') {
      rawIframeNodes.push(scope);
    }
    var foundIframes = scope.querySelectorAll('iframe');
    for (var j = 0; j < foundIframes.length; j += 1) {
      rawIframeNodes.push(foundIframes[j]);
    }

    // ========================================================================
    // PHA 1: THUẦN ĐỌC HÌNH HỌC (PURE DOM READ PASS — ZERO DOM MUTATIONS)
    // ========================================================================
    var imagePlans = [];
    var bestLcpCandidate = null;
    var bestLcpArea = 0;

    for (var k = 0; k < rawImgNodes.length; k += 1) {
      var img = rawImgNodes[k];
      if (!img || !img.isConnected) {
        continue;
      }

      var srcState = classifyImageSource(img);
      if (hasProcessedImage(img, srcState)) {
        continue;
      }

      var idAttr = img.id || '';
      var existingLoading = (img.getAttribute('loading') || '').trim().toLowerCase();
      var existingDecoding = (img.getAttribute('decoding') || '').trim().toLowerCase();
      var existingPriority = (img.getAttribute('fetchpriority') || '').trim().toLowerCase();
      var isExplicitEager = (
        existingPriority === 'high' ||
        existingLoading === 'eager' ||
        img.hasAttribute('data-cwv-eager') ||
        img.hasAttribute('data-lcp') ||
        Boolean(safeClosest(img, HERO_PROTECTED_SELECTOR))
      );

      // Giữ chỗ rỗng cho Lightbox/Avatar ẩn: chỉ gắn decoding="async", không chặn tải khi mở
      if (INSTANT_PLACEHOLDER_IDS[idAttr] || srcState === 'empty') {
        imagePlans.push({
          img: img,
          action: 'placeholder',
          needsAsyncDecode: !existingDecoding,
          cleanDeprecatedLoading: existingLoading === 'auto'
        });
        continue;
      }

      var rect = img.getBoundingClientRect();
      var isZeroBox = (rect.width === 0 && rect.height === 0);
      var isHiddenContainer = Boolean(safeClosest(img, HIDDEN_CONTAINER_SELECTOR)) ||
        (isZeroBox && rect.top === 0 && rect.left === 0 && img.offsetParent === null);

      // Điều kiện cốt lõi từ chỉ thị LEAD-05:
      // Ảnh nằm ngoài khung nhìn ban đầu (`getBoundingClientRect().top > window.innerHeight * 1.2`)
      // hoặc trượt xa ngoài biên ngang của băng chuyền (`left > window.innerWidth * 1.2`).
      var isOutsideInitialViewport = (
        rect.top > vp.foldTopLimit ||
        (vp.width > 0 && rect.left > vp.foldLeftLimit)
      );

      if (isExplicitEager) {
        if (!primaryLcpElevated &&
            existingLoading !== 'lazy' &&
            existingPriority !== 'low' &&
            srcState === 'network') {
          var heroVisW = Math.max(0, Math.min(rect.right, vp.width) - Math.max(rect.left, 0));
          var heroVisH = Math.max(0, Math.min(rect.bottom, vp.height) - Math.max(rect.top, 0));
          var heroVisArea = heroVisW * heroVisH;
          if (heroVisArea >= LCP_CANDIDATE_MIN_AREA && heroVisArea > bestLcpArea) {
            bestLcpArea = heroVisArea;
            bestLcpCandidate = img;
          }
        }
        imagePlans.push({
          img: img,
          action: 'protect-eager',
          cleanDeprecatedLoading: existingLoading === 'auto'
        });
        continue;
      }

      if (isOutsideInitialViewport) {
        // Chuẩn `optimize-image-priority`: chỉ bổ sung `loading="lazy"` và `decoding="async"`,
        // KHÔNG đặt `fetchpriority="low"` để ảnh tải với độ ưu tiên bình thường khi cuộn tới.
        imagePlans.push({
          img: img,
          action: 'defer-offscreen',
          needsLazy: !existingLoading || existingLoading === 'auto',
          needsAsyncDecode: !existingDecoding
        });
        continue;
      }

      if (isHiddenContainer && srcState === 'network') {
        // Ảnh có nguồn thực nằm trong modal/tab đóng lúc mở trang:
        // Trì hoãn tải + giải mã bất đồng bộ + hạ độ ưu tiên tranh chấp băng thông đầu trang.
        imagePlans.push({
          img: img,
          action: 'defer-hidden',
          needsLazy: !existingLoading || existingLoading === 'auto',
          needsAsyncDecode: !existingDecoding,
          needsLowPriority: !existingPriority
        });
        continue;
      }

      // Ảnh nằm trong khung nhìn đầu tiên (Above-the-fold):
      // Xét ứng viên LCP lớn nhất nếu chưa có ảnh nào mang fetchpriority="high"
      var visibleWidth = Math.max(0, Math.min(rect.right, vp.width) - Math.max(rect.left, 0));
      var visibleHeight = Math.max(0, Math.min(rect.bottom, vp.height) - Math.max(rect.top, 0));
      var visibleArea = visibleWidth * visibleHeight;

      if (!primaryLcpElevated &&
          existingLoading !== 'lazy' &&
          existingPriority !== 'low' &&
          srcState === 'network' &&
          visibleArea >= LCP_CANDIDATE_MIN_AREA &&
          visibleArea > bestLcpArea) {
        bestLcpArea = visibleArea;
        bestLcpCandidate = img;
      }

      imagePlans.push({
        img: img,
        action: 'above-fold-secondary',
        needsAsyncDecode: !existingDecoding,
        cleanDeprecatedLoading: existingLoading === 'auto'
      });
    }

    var iframePlans = [];
    for (var m = 0; m < rawIframeNodes.length; m += 1) {
      var iframe = rawIframeNodes[m];
      if (!iframe || !iframe.isConnected) {
        continue;
      }
      if (processedIframes && processedIframes.has(iframe)) {
        continue;
      }
      if (iframe.hasAttribute('loading') || iframe.hasAttribute('data-cwv-eager')) {
        if (processedIframes) processedIframes.add(iframe);
        continue;
      }
      var iframeRect = iframe.getBoundingClientRect();
      if (iframeRect.top > vp.foldTopLimit) {
        iframePlans.push(iframe);
      }
      if (processedIframes) {
        processedIframes.add(iframe);
      }
    }

    // ========================================================================
    // PHA 2: THUẦN GHI THUỘC TÍNH (PURE DOM WRITE PASS — CẮT LÁT <= 50MS)
    // ========================================================================
    await runChunked(imagePlans, function (plan) {
      var target = plan.img;
      if (!target || !target.isConnected) {
        return;
      }

      stats.scannedImages += 1;

      if (plan.cleanDeprecatedLoading) {
        // Loại bỏ giá trị `loading="auto"` đã ngừng hỗ trợ theo `optimize-image-priority`
        target.removeAttribute('loading');
      }

      if (target === bestLcpCandidate && !primaryLcpElevated) {
        // Ứng viên LCP duy nhất trên khung nhìn đầu: nâng ưu tiên tải, giữ nguyên giải mã đồng bộ
        if (!target.hasAttribute('fetchpriority')) {
          target.setAttribute('fetchpriority', 'high');
          stats.lcpHighPriorityApplied += 1;
        }
        if (target.getAttribute('loading') === 'lazy') {
          target.removeAttribute('loading');
        }
        target.setAttribute('data-dcls-cwv-state', 'lcp-protected');
        primaryLcpElevated = true;
        if (processedImages) processedImages.add(target);
        return;
      }

      if (plan.action === 'protect-eager') {
        if (target.getAttribute('fetchpriority') === 'high' && target.getAttribute('loading') === 'lazy') {
          target.removeAttribute('loading');
        }
        target.setAttribute('data-dcls-cwv-state', 'lcp-protected');
        if (processedImages) processedImages.add(target);
        return;
      }

      if (plan.action === 'placeholder') {
        if (plan.needsAsyncDecode) {
          target.setAttribute('decoding', 'async');
          stats.asyncDecodingApplied += 1;
        }
        target.setAttribute('data-dcls-cwv-state', 'placeholder-empty');
        if (processedImages) processedImages.add(target);
        return;
      }

      if (plan.action === 'defer-offscreen') {
        if (plan.needsLazy) {
          target.setAttribute('loading', 'lazy');
          stats.lazyImagesApplied += 1;
        }
        if (plan.needsAsyncDecode) {
          target.setAttribute('decoding', 'async');
          stats.asyncDecodingApplied += 1;
        }
        target.setAttribute('data-dcls-cwv-state', 'optimized');
        if (processedImages) processedImages.add(target);
        return;
      }

      if (plan.action === 'defer-hidden') {
        if (plan.needsLazy) {
          target.setAttribute('loading', 'lazy');
          stats.lazyImagesApplied += 1;
        }
        if (plan.needsAsyncDecode) {
          target.setAttribute('decoding', 'async');
          stats.asyncDecodingApplied += 1;
        }
        if (plan.needsLowPriority) {
          target.setAttribute('fetchpriority', 'low');
          stats.hiddenLowPriorityApplied += 1;
        }
        target.setAttribute('data-dcls-cwv-state', 'optimized');
        if (processedImages) processedImages.add(target);
        return;
      }

      if (plan.action === 'above-fold-secondary') {
        // Ảnh phụ trong vùng nhìn đầu tiên (biểu tượng, avatar nhỏ): giữ tải mặc định nhưng giải mã async
        if (plan.needsAsyncDecode) {
          target.setAttribute('decoding', 'async');
          stats.asyncDecodingApplied += 1;
        }
        target.setAttribute('data-dcls-cwv-state', 'optimized');
        if (processedImages) processedImages.add(target);
      }
    }, LONG_TASK_BUDGET_MS);

    for (var n = 0; n < iframePlans.length; n += 1) {
      var targetIframe = iframePlans[n];
      if (targetIframe && targetIframe.isConnected && !targetIframe.hasAttribute('loading')) {
        targetIframe.setAttribute('loading', 'lazy');
        stats.lazyIframesApplied += 1;
      }
    }

    return stats;
  }

  // --------------------------------------------------------------------------
  // 2. QUAN SÁT CHÈN ĐỘNG (MUTATION OBSERVER GOM LÔ NHÀN RỖI)
  //    Tự động tối ưu ảnh/iframe được bơm động qua JS (bài viết Quần Anh Hội,
  //    chuyên khảo Tủ Sách / Ngày Nay trên Trang Chính, câu hỏi có hình ở Thao Trường)
  // --------------------------------------------------------------------------
  var pendingMutationRoots = new Set();
  var mutationFlushScheduled = false;

  function scheduleIdleWork(callback) {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(callback, { timeout: 600 });
    } else if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(function () {
        window.setTimeout(callback, 16);
      });
    } else {
      window.setTimeout(callback, 32);
    }
  }

  function flushPendingMutations() {
    mutationFlushScheduled = false;
    if (pendingMutationRoots.size === 0) {
      return;
    }

    var roots = Array.from(pendingMutationRoots);
    pendingMutationRoots.clear();

    // Nếu nhiều nút con cùng thuộc document.body, gom về 1 lần quét duy nhất để chỉ đo layout 1 lần
    if (roots.length > 6) {
      optimizeOffscreenMedia(document);
      return;
    }

    (async function () {
      for (var i = 0; i < roots.length; i += 1) {
        if (roots[i] && roots[i].isConnected) {
          await optimizeOffscreenMedia(roots[i]);
        }
      }
    })();
  }

  function startDynamicMediaObserver() {
    if (typeof MutationObserver !== 'function') {
      return;
    }
    var targetRoot = document.body || document.documentElement;
    if (!targetRoot) {
      return;
    }

    var observer = new MutationObserver(function (mutations) {
      var hasRelevantMedia = false;

      for (var i = 0; i < mutations.length; i += 1) {
        var m = mutations[i];
        if (m.type === 'attributes') {
          var attrTarget = m.target;
          if (attrTarget && attrTarget.tagName === 'IMG') {
            pendingMutationRoots.add(attrTarget);
            hasRelevantMedia = true;
          }
          continue;
        }

        var added = m.addedNodes;
        for (var j = 0; j < added.length; j += 1) {
          var node = added[j];
          if (!node || node.nodeType !== 1) {
            continue;
          }
          if (node.tagName === 'IMG' || node.tagName === 'IFRAME') {
            pendingMutationRoots.add(node);
            hasRelevantMedia = true;
          } else if (typeof node.querySelector === 'function' && node.querySelector('img, iframe')) {
            pendingMutationRoots.add(node);
            hasRelevantMedia = true;
          }
        }
      }

      if (hasRelevantMedia && !mutationFlushScheduled) {
        mutationFlushScheduled = true;
        scheduleIdleWork(flushPendingMutations);
      }
    });

    observer.observe(targetRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src', 'srcset']
    });
  }

  // --------------------------------------------------------------------------
  // 3. ĐỒNG BỘ VIDEO NỀN VỚI PREFERS-REDUCED-MOTION (TUYỆT ĐỐI KHÔNG CHẠM <AUDIO>)
  //    Tuân thủ `modern-web-guidance: lazy-load-video-and-audio` & bảo toàn `SiteMusic`
  // --------------------------------------------------------------------------
  function initReducedMotionVideoGuard() {
    if (typeof window.matchMedia !== 'function') {
      return;
    }
    var mql = window.matchMedia('(prefers-reduced-motion: reduce)');

    function syncAutoplayVideos(shouldReduce) {
      var videos = document.querySelectorAll('video[autoplay][muted]');
      for (var i = 0; i < videos.length; i += 1) {
        var v = videos[i];
        if (shouldReduce) {
          if (!v.paused) {
            try { v.pause(); } catch (_) {}
          }
          v.setAttribute('data-cwv-motion-paused', 'true');
        } else if (v.getAttribute('data-cwv-motion-paused') === 'true') {
          v.removeAttribute('data-cwv-motion-paused');
          if (!document.hidden) {
            try {
              var playPromise = v.play();
              if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function () {});
              }
            } catch (_) {}
          }
        }
      }
    }

    syncAutoplayVideos(mql.matches);
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', function (e) {
        syncAutoplayVideos(Boolean(e && e.matches));
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. SPECULATION RULES TẢI TRƯỚC BẢO THỦ (`improve-next-page-load-performance`)
  //    - Chỉ bật trên HTTP/HTTPS khi trình duyệt hỗ trợ `speculationrules`,
  //      không bật khi người dùng bật Tiết kiệm dữ liệu (`saveData`) hoặc mạng 2G.
  //    - Chỉ dùng `prefetch` ở mức `conservative` (khi nhấn chuột/chạm xuống liên kết)
  //      để tăng tốc chuyển trang mà không tiêu tốn băng thông ngầm hay kích hoạt sớm JS.
  // --------------------------------------------------------------------------
  function injectConservativeSpeculationRules() {
    try {
      if (!window.location || !/^https?:$/i.test(window.location.protocol)) {
        return;
      }
      if (typeof HTMLScriptElement === 'undefined' ||
          typeof HTMLScriptElement.supports !== 'function' ||
          !HTMLScriptElement.supports('speculationrules')) {
        return;
      }
      if (document.querySelector('script[type="speculationrules"]')) {
        return;
      }

      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn) {
        if (conn.saveData) {
          return;
        }
        var eff = String(conn.effectiveType || '').toLowerCase();
        if (eff === 'slow-2g' || eff === '2g') {
          return;
        }
      }

      var rules = {
        tag: 'dcls-heritage-nav-prefetch',
        prefetch: [
          {
            where: {
              and: [
                { href_matches: '/*.html*' },
                { not: { href_matches: '/*dang-nhap.html*' } },
                { not: { href_matches: '/*logout*' } },
                { not: { selector_matches: '.do-not-prerender, [data-no-prefetch], [rel~=nofollow], [download], [target=_blank]' } }
              ]
            },
            eagerness: 'conservative'
          }
        ]
      };

      var specScript = document.createElement('script');
      specScript.type = 'speculationrules';
      specScript.setAttribute('data-dcls-cwv', 'speculationrules');
      specScript.textContent = JSON.stringify(rules);
      (document.head || document.documentElement).appendChild(specScript);
      stats.speculationRulesInjected = true;
    } catch (_) {
      // Progressive enhancement: tự động bỏ qua nếu CSP hoặc môi trường hạn chế
    }
  }

  // --------------------------------------------------------------------------
  // 5. QUAN SÁT CHỈ SỐ CORE WEB VITALS PHIÊN ĐƠN (`core-web-vitals`)
  //    - Hoãn khởi tạo nếu tài liệu đang ở trạng thái `document.prerendering`
  //      cho tới sự kiện `prerenderingchange`.
  //    - Không đăng ký `unload`/`beforeunload` để bảo toàn 100% bfcache.
  // --------------------------------------------------------------------------
  function attachSessionCwvObservers() {
    if (typeof PerformanceObserver !== 'function') {
      return;
    }
    var supported = PerformanceObserver.supportedEntryTypes || [];

    // 5.1 Largest Contentful Paint (LCP)
    if (supported.indexOf('largest-contentful-paint') !== -1) {
      try {
        var lcpObserver = new PerformanceObserver(function (entryList) {
          var entries = entryList.getEntries();
          if (!entries || !entries.length) {
            return;
          }
          var last = entries[entries.length - 1];
          sessionMetrics.lcpMs = Math.round(last.startTime);
          if (last.element) {
            sessionMetrics.lcpElementTag = last.element.tagName || null;
            sessionMetrics.lcpElementId = last.element.id || null;
          }
        });
        lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
      } catch (_) {}
    }

    // 5.2 Cumulative Layout Shift (CLS — tính theo cửa sổ phiên chuẩn 1s gap / 5s max)
    if (supported.indexOf('layout-shift') !== -1) {
      try {
        var clsObserver = new PerformanceObserver(function (entryList) {
          var entries = entryList.getEntries();
          for (var i = 0; i < entries.length; i += 1) {
            var entry = entries[i];
            if (entry.hadRecentInput) {
              continue;
            }
            var firstEntry = clsSessionEntries[0];
            var prevEntry = clsSessionEntries[clsSessionEntries.length - 1];

            if (clsSessionValue &&
                prevEntry &&
                firstEntry &&
                entry.startTime - prevEntry.startTime < 1000 &&
                entry.startTime - firstEntry.startTime < 5000) {
              clsSessionValue += entry.value;
              clsSessionEntries.push(entry);
            } else {
              clsSessionValue = entry.value;
              clsSessionEntries = [entry];
            }

            if (clsSessionValue > sessionMetrics.clsValue) {
              sessionMetrics.clsValue = Number(clsSessionValue.toFixed(4));
            }
          }
        });
        clsObserver.observe({ type: 'layout-shift', buffered: true });
      } catch (_) {}
    }

    // 5.3 Interaction to Next Paint (INP — theo dõi tương tác chậm trong phiên)
    if (supported.indexOf('event') !== -1) {
      try {
        var inpObserver = new PerformanceObserver(function (entryList) {
          var entries = entryList.getEntries();
          for (var i = 0; i < entries.length; i += 1) {
            var entry = entries[i];
            if (!entry.interactionId && entry.name !== 'click' && entry.name !== 'keydown' && entry.name !== 'pointerup') {
              continue;
            }
            if (entry.duration > sessionMetrics.inpWorstMs) {
              sessionMetrics.inpWorstMs = Math.round(entry.duration);
              if (entry.target && entry.target.tagName) {
                sessionMetrics.inpTarget = entry.target.tagName.toLowerCase() +
                  (entry.target.id ? '#' + entry.target.id : '');
              }
            }
          }
        });
        inpObserver.observe({ type: 'event', buffered: true, durationThreshold: 40 });
      } catch (_) {}
    }
  }

  function initCwvWhenActivated() {
    if (document.prerendering) {
      document.addEventListener('prerenderingchange', function onActivate() {
        document.removeEventListener('prerenderingchange', onActivate);
        attachSessionCwvObservers();
      }, { once: true });
      return;
    }
    attachSessionCwvObservers();
  }

  // --------------------------------------------------------------------------
  // 6. CHUỖI KHỞI CHẠY AN TOÀN & XUẤT KHẨU API TOÀN CỤC
  // --------------------------------------------------------------------------
  function bootPerformanceCwv() {
    optimizeOffscreenMedia(document).then(function () {
      if (document.documentElement) {
        document.documentElement.setAttribute('data-dcls-cwv', 'ready');
      }
      if (isDebugEnabled() && typeof console !== 'undefined' && typeof console.info === 'function') {
        console.info('[DCLS CWV A47]', { stats: stats, sessionMetrics: sessionMetrics });
      }
    });

    startDynamicMediaObserver();
    initReducedMotionVideoGuard();
    scheduleIdleWork(injectConservativeSpeculationRules);
  }

  initCwvWhenActivated();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPerformanceCwv, { once: true });
  } else {
    bootPerformanceCwv();
  }

  // Quét bù một lần nhẹ khi trang hoàn tất bố cục tài nguyên đầu (phòng trường hợp font/CSS đẩy phần tử xuống dưới fold)
  window.addEventListener('load', function () {
    scheduleIdleWork(function () {
      optimizeOffscreenMedia(document);
    });
  }, { once: true });

  // Hỗ trợ khôi phục từ Back/Forward Cache (bfcache) mượt mà
  window.addEventListener('pageshow', function (event) {
    if (event && event.persisted) {
      scheduleIdleWork(function () {
        optimizeOffscreenMedia(document);
      });
    }
  });

  var publicApi = Object.freeze({
    version: '1.0.0',
    agentId: 'A47',
    taskRange: 'T0967-T0987',
    foldMultiplier: VIEWPORT_FOLD_MULTIPLIER,
    scan: function (rootNode) {
      return optimizeOffscreenMedia(rootNode || document);
    },
    yieldToMain: yieldToMain,
    runChunked: runChunked,
    getStats: function () {
      return Object.assign({}, stats);
    },
    getMetrics: function () {
      return Object.assign({}, sessionMetrics);
    }
  });

  window.DclsCwv = publicApi;
  window.DclsPerformanceCwv = publicApi;
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
