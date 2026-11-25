/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE ACCESSIBILITY & WCAG 2.2 AA ENGINE
 * File:        ui-system/a11y-wcag.js
 * Agent:       A48 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 5 — Quản lý bởi Tổng Công Trình Sư LEAD-05
 * Task Range:  T0988-T1008
 * Standards:   WCAG 2.2 Level AA · WAI-ARIA 1.2 · Vercel Web Interface Guidelines
 * --------------------------------------------------------------------------
 * BẢNG TRUY VẾT GÓI CÔNG VIỆC (T0999–T1008 — JS RUNTIME LAYER):
 *   - T0999: Khóa chống khởi tạo trùng lặp (Idempotent Singleton Guard) &
 *            cơ chế kích hoạt an toàn ngay sau DOMContentLoaded.
 *   - T1000: Bộ nhận diện thông minh nút/liên kết chỉ có icon (SVG, <img> rỗng,
 *            icon font, emoji, ký hiệu ✕/🔄/🔍+/🔍-/⟲/▲/◀/▶/▼) chưa có nhãn đọc.
 *   - T1001: Tự động suy xuất & gắn `aria-label` chuẩn xác từ `title`,
 *            `data-tooltip`, `data-title` và từ điển ngữ cảnh tiếng Việt dự phòng;
 *            đánh dấu `data-dcls-icon-only="true"` & ẩn `<svg>` trang trí nội bộ.
 *   - T1002: Bảo toàn tuyệt đối 100% selector của `site-music.js`, `su-quan-ao.js`,
 *            `quan-anh-hoi.html`, logic chấm thi và vật lý game 2D/3D.
 *   - T1003: Tự động ẩn các thẻ tiêu đề rỗng `h2:empty` (và `h2` chỉ chứa khoảng
 *            trắng) khỏi cây tiếp cận bằng `aria-hidden="true"`.
 *   - T1004: Tự động gỡ `aria-hidden="true"` khi hộp thoại động (vd: `#modal-title`,
 *            `#bd938-dialog-title`) được bơm văn bản mới qua JS, và gắn lại khi xóa rỗng.
 *   - T1005: Đảm bảo vùng nội dung chính `main` landmark có `id="dcls-main-content"`
 *            phục vụ liên kết Skip-to-Content mà không ghi đè các `id` nghiệp vụ
 *            sẵn có (`#qah-main-feed`, `#bd938-root`, `#lobby-screen`, `#welcome-banner-3d`).
 *   - T1006: Khởi tạo & đồng bộ liên kết Skip-to-Content (`.dcls-skip-link` ->
 *            `#dcls-main-content`), hỗ trợ chuyển tiêu điểm bàn phím mượt mà.
 *   - T1007: Hài hòa bàn phím (Enter/Space cho `[role="button"]` phi bản địa chống
 *            kích hoạt kép) & tạm dừng video nền trang trí khi bật `prefers-reduced-motion`.
 *   - T1008: Bộ quan sát DOM `MutationObserver` gom lô rAF nhẹ (0 gây giật INP/WebGL)
 *            kèm vùng thông báo Live Region & Public API `window.DclsA11y`.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // [T0999] Chống khởi chạy trùng lặp tuyệt đối
  if (window.__DCLS_A11Y_WCAG_READY__) {
    return;
  }
  window.__DCLS_A11Y_WCAG_READY__ = true;

  var MAIN_CONTENT_ID = 'dcls-main-content';
  var SKIP_LINK_ID = 'dcls-skip-to-content';
  var EMPTY_H2_FLAG = 'data-dcls-a11y-empty-h2';
  var AUTO_ARIA_FLAG = 'data-dcls-a11y-labeled';
  var ICON_ONLY_FLAG = 'data-dcls-icon-only';

  // Bộ chọn rà quét các điều khiển tương tác có thể chỉ chứa icon
  var INTERACTIVE_CONTROL_SELECTOR = [
    'button',
    'a[href]',
    'summary',
    'input[type="button"]',
    'input[type="submit"]',
    'input[type="reset"]',
    '[role="button"]',
    '[role="link"]',
    '[role="tab"]',
    '[role="menuitem"]',
    '[role="switch"]'
  ].join(', ');

  // Danh sách các khối trang trí thuần túy cần ẩn khỏi cây đọc màn hình
  var PURE_DECORATIVE_SELECTOR = [
    '.spark',
    '.fuse-spark',
    '.fog',
    '.fog--1',
    '.fog--2',
    '.particles-container',
    '#particles',
    '.stars',
    '#stars-container',
    '.splash__overlay',
    '.splash__vignette',
    '.vignette-overlay',
    '.ornament-top',
    '.ornament-bottom',
    '.side-ornament',
    '.welcome-banner__bg-layer',
    '.welcome-banner__texture',
    '.welcome-banner__halo'
  ].join(', ');

  // Biểu thức kiểm tra ký tự chữ cái tiếng Việt / Latin hoặc chữ số thực sự
  var READABLE_CHAR_REGEX = /[0-9A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/;

  var stats = {
    iconButtonsLabeled: 0,
    emptyHeadingsHidden: 0,
    emptyHeadingsRestored: 0,
    decorativeMarked: 0,
    scansCompleted: 0
  };

  /* ------------------------------------------------------------------------
   * 1. TIỆN ÍCH KIỂM TRA TRẠNG THÁI & VĂN BẢN TIẾP CẬN (T1000)
   * ------------------------------------------------------------------------ */

  function prefersReducedMotion() {
    try {
      return !!(
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  function cleanText(raw) {
    if (!raw) {
      return '';
    }
    return String(raw).replace(/\s+/g, ' ').trim();
  }

  function hasReadableWords(str) {
    if (!str) {
      return false;
    }
    return READABLE_CHAR_REGEX.test(str);
  }

  /**
   * Thu thập văn bản có ý nghĩa đọc màn hình bên trong phần tử (bỏ qua thẻ
   * <script>, <style>, <svg> không nhãn, [aria-hidden="true"], nhưng TÍNH CẢ
   * .sr-only / .visually-hidden / img[alt] có chữ cái).
   */
  function extractAccessibleInnerText(el) {
    if (!el || el.nodeType !== 1) {
      return '';
    }

    // Kiểm tra ảnh con có thuộc tính alt mang chữ nghĩa
    var imgs = el.querySelectorAll('img[alt], [role="img"][aria-label]');
    for (var i = 0; i < imgs.length; i += 1) {
      if (imgs[i].getAttribute('aria-hidden') === 'true') {
        continue;
      }
      var altVal = cleanText(
        imgs[i].getAttribute('alt') || imgs[i].getAttribute('aria-label')
      );
      if (hasReadableWords(altVal)) {
        return altVal;
      }
    }

    // Kiểm tra SVG con có <title> hoặc aria-label riêng
    var svgs = el.querySelectorAll('svg');
    for (var j = 0; j < svgs.length; j += 1) {
      if (svgs[j].getAttribute('aria-hidden') === 'true') {
        continue;
      }
      var svgLabel = cleanText(svgs[j].getAttribute('aria-label'));
      if (hasReadableWords(svgLabel)) {
        return svgLabel;
      }
      var svgTitle = svgs[j].querySelector('title');
      if (svgTitle && hasReadableWords(svgTitle.textContent)) {
        return cleanText(svgTitle.textContent);
      }
    }

    // Duyệt cây con lấy textNode không nằm trong nhánh bị ẩn aria-hidden="true" hoặc svg/style/script
    var chunks = [];
    function walk(node) {
      if (!node) {
        return;
      }
      if (node.nodeType === 3) {
        if (node.nodeValue) {
          chunks.push(node.nodeValue);
        }
        return;
      }
      if (node.nodeType !== 1) {
        return;
      }
      var tag = node.tagName.toUpperCase();
      if (
        tag === 'SCRIPT' ||
        tag === 'STYLE' ||
        tag === 'NOSCRIPT' ||
        tag === 'TEMPLATE' ||
        tag === 'SVG'
      ) {
        return;
      }
      if (node.getAttribute('aria-hidden') === 'true' || node.hidden) {
        return;
      }
      var child = node.firstChild;
      while (child) {
        walk(child);
        child = child.nextSibling;
      }
    }

    walk(el);
    return cleanText(chunks.join(' '));
  }

  /**
   * Kiểm tra xem điều khiển có phải chỉ chứa icon / ký hiệu / emoji và đang
   * thiếu nhãn đọc màn hình hay không.
   */
  function isUnlabeledIconOnlyControl(el) {
    if (!el || el.nodeType !== 1) {
      return false;
    }

    // Bỏ qua nếu đã có aria-label hoặc aria-labelledby hợp lệ
    var existingAriaLabel = cleanText(el.getAttribute('aria-label'));
    if (existingAriaLabel) {
      return false;
    }

    var labelledBy = cleanText(el.getAttribute('aria-labelledby'));
    if (labelledBy) {
      var refIds = labelledBy.split(/\s+/);
      for (var i = 0; i < refIds.length; i += 1) {
        var refEl = refIds[i] ? document.getElementById(refIds[i]) : null;
        if (refEl && hasReadableWords(refEl.textContent)) {
          return false;
        }
      }
    }

    // Với input[type="button"|"submit"|"reset"], kiểm tra thuộc tính value
    if (el.tagName.toUpperCase() === 'INPUT') {
      var valText = cleanText(el.value || el.getAttribute('value'));
      return !hasReadableWords(valText);
    }

    var innerText = extractAccessibleInnerText(el);
    return !hasReadableWords(innerText);
  }

  /* ------------------------------------------------------------------------
   * 2. SUY XUẤT ARIA-LABEL THÔNG MINH TỪ TITLE & NGỮ CẢNH (T1001–T1002)
   * ------------------------------------------------------------------------ */

  /**
   * Suy luận nhãn tiếng Việt thông minh theo thứ tự ưu tiên:
   *   1. Thuộc tính `title` trực tiếp trên nút (chuẩn chỉ thị LEAD-05 / A48).
   *   2. Thuộc tính `data-aria-label`, `data-tooltip`, `data-title`, `data-label`.
   *   3. Thuộc tính `title` trên phần tử con trực tiếp (vd: <i title="...">).
   *   4. Từ điển ngữ cảnh thông minh cho nút D-pad, nút đóng modal, xóa tìm kiếm.
   */
  function inferSmartAriaLabel(el) {
    if (!el || el.nodeType !== 1) {
      return '';
    }

    // 1. Ưu tiên cao nhất: thuộc tính `title` trên chính phần tử
    var directTitle = cleanText(el.getAttribute('title'));
    if (directTitle) {
      return directTitle;
    }

    // 2. Các thuộc tính chú giải công cụ phổ biến
    var dataAttrs = ['data-aria-label', 'data-tooltip', 'data-title', 'data-label'];
    for (var i = 0; i < dataAttrs.length; i += 1) {
      var dataVal = cleanText(el.getAttribute(dataAttrs[i]));
      if (dataVal) {
        return dataVal;
      }
    }

    // 3. Thuộc tính `title` nằm trên thẻ icon con
    var titledChild = el.querySelector('[title]');
    if (titledChild) {
      var childTitle = cleanText(titledChild.getAttribute('title'));
      if (childTitle) {
        return childTitle;
      }
    }

    // 4. Suy luận ngữ cảnh an toàn cho các nút điều khiển đặc thù chưa có `title`
    var cls = el.className && typeof el.className === 'string' ? el.className : '';
    var onclickRaw = el.getAttribute('onclick') || '';
    var rawGlyph = cleanText(el.textContent);

    if (/\bdpad-up\b/i.test(cls)) return 'Di chuyển lên trên';
    if (/\bdpad-down\b/i.test(cls)) return 'Di chuyển xuống dưới';
    if (/\bdpad-left\b/i.test(cls)) return 'Di chuyển sang trái';
    if (/\bdpad-right\b/i.test(cls)) return 'Di chuyển sang phải';

    if (/\bsearch-clear-btn\b/i.test(cls) || /clearCatalogSearch/i.test(onclickRaw)) {
      return 'Xóa nội dung tìm kiếm';
    }
    if (/boChonDaoQuan/i.test(onclickRaw)) {
      return 'Bỏ chọn đạo quân';
    }
    if (/dongTuiDo/i.test(onclickRaw)) {
      return 'Đóng túi đồ';
    }
    if (/dongHoiThoai/i.test(onclickRaw)) {
      return 'Đóng hộp thoại';
    }
    if (/dongBangXepHang/i.test(onclickRaw)) {
      return 'Đóng bảng tổng kết';
    }
    if (/dongChiTietThe/i.test(onclickRaw)) {
      return 'Đóng chi tiết thẻ';
    }
    if (/dongModalNangCap/i.test(onclickRaw)) {
      return 'Đóng bảng nâng cấp';
    }

    if (
      /\b(?:btn-close-modal|dialogue-close-btn|bang-vang-close-btn|modal-close|close-btn|dcls-sq-close-btn)\b/i.test(
        cls
      ) ||
      rawGlyph === '✕' ||
      rawGlyph === '×' ||
      rawGlyph === '✖'
    ) {
      var parentDialog = el.closest('[role="dialog"], dialog, .modal, .modal-content');
      if (parentDialog) {
        var heading = parentDialog.querySelector('h1, h2, h3, [id*="title"]');
        var headingText = heading ? cleanText(heading.textContent) : '';
        if (hasReadableWords(headingText) && headingText.length <= 64) {
          return 'Đóng ' + headingText;
        }
      }
      return 'Đóng hộp thoại';
    }

    return '';
  }

  /**
   * Rà quét và gắn `aria-label` thông minh cho toàn bộ nút chỉ có icon trong `scope`.
   */
  function syncIconOnlyControls(scope) {
    var rootNode = scope && scope.querySelectorAll ? scope : document;
    var candidates = [];

    if (
      rootNode.nodeType === 1 &&
      rootNode.matches &&
      rootNode.matches(INTERACTIVE_CONTROL_SELECTOR)
    ) {
      candidates.push(rootNode);
    }

    var found = rootNode.querySelectorAll(INTERACTIVE_CONTROL_SELECTOR);
    for (var i = 0; i < found.length; i += 1) {
      candidates.push(found[i]);
    }

    var labeledNow = 0;
    for (var k = 0; k < candidates.length; k += 1) {
      var ctrl = candidates[k];

      if (!isUnlabeledIconOnlyControl(ctrl)) {
        // Vẫn đánh dấu kích thước cảm ứng nếu phần tử đã có aria-label nhưng chỉ hiển thị icon
        if (
          !ctrl.hasAttribute(ICON_ONLY_FLAG) &&
          ctrl.hasAttribute('aria-label') &&
          !hasReadableWords(extractAccessibleInnerText(ctrl))
        ) {
          ctrl.setAttribute(ICON_ONLY_FLAG, 'true');
        }
        continue;
      }

      ctrl.setAttribute(ICON_ONLY_FLAG, 'true');

      var inferred = inferSmartAriaLabel(ctrl);
      if (inferred) {
        ctrl.setAttribute('aria-label', inferred);
        ctrl.setAttribute(AUTO_ARIA_FLAG, 'true');
        labeledNow += 1;
        stats.iconButtonsLabeled += 1;

        // Ẩn các thẻ <svg> trang trí bên trong khỏi trình đọc màn hình để tránh đọc lặp
        var innerSvgs = ctrl.querySelectorAll('svg:not([aria-label]):not([role="img"])');
        for (var s = 0; s < innerSvgs.length; s += 1) {
          if (!innerSvgs[s].hasAttribute('aria-hidden')) {
            innerSvgs[s].setAttribute('aria-hidden', 'true');
          }
          if (!innerSvgs[s].hasAttribute('focusable')) {
            innerSvgs[s].setAttribute('focusable', 'false');
          }
        }
      }
    }

    return labeledNow;
  }

  /* ------------------------------------------------------------------------
   * 3. ẨN THẺ H2:EMPTY RỖNG KHỎI CÂY TIẾP CẬN & ĐỒNG BỘ ĐỘNG (T1003–T1004)
   * ------------------------------------------------------------------------ */

  function isHeadingEffectivelyEmpty(h2) {
    if (!h2 || h2.nodeType !== 1) {
      return false;
    }
    if (cleanText(h2.getAttribute('aria-label'))) {
      return false;
    }
    // Khớp trực tiếp cả h2:empty lẫn h2 chỉ có khoảng trắng / xuống dòng
    if (h2.childNodes.length === 0) {
      return true;
    }
    var text = cleanText(h2.textContent);
    if (text.length > 0) {
      return false;
    }
    var labeledMedia = h2.querySelector('img[alt]:not([alt=""]), svg[aria-label], [aria-label]');
    return !labeledMedia;
  }

  /**
   * Ẩn mọi thẻ `h2:empty` (và `h2` rỗng) bằng `aria-hidden="true"`.
   * Nếu hộp thoại sau đó điền tiêu đề vào `h2` (vd `#modal-title`, `#bd938-dialog-title`),
   * tự động mở khóa lại `aria-hidden` để `aria-labelledby` đọc chính xác tiêu đề hộp thoại.
   */
  function syncEmptyHeadings(scope) {
    var rootNode = scope && scope.querySelectorAll ? scope : document;
    var headings = [];

    if (rootNode.nodeType === 1 && rootNode.tagName && rootNode.tagName.toUpperCase() === 'H2') {
      headings.push(rootNode);
    }

    var list = rootNode.querySelectorAll('h2');
    for (var i = 0; i < list.length; i += 1) {
      headings.push(list[i]);
    }

    var changed = 0;
    for (var j = 0; j < headings.length; j += 1) {
      var h2 = headings[j];
      var empty = isHeadingEffectivelyEmpty(h2);

      if (empty) {
        if (h2.getAttribute('aria-hidden') !== 'true') {
          h2.setAttribute('aria-hidden', 'true');
          h2.setAttribute(EMPTY_H2_FLAG, 'true');
          stats.emptyHeadingsHidden += 1;
          changed += 1;
        }
      } else if (h2.getAttribute(EMPTY_H2_FLAG) === 'true') {
        h2.removeAttribute('aria-hidden');
        h2.removeAttribute(EMPTY_H2_FLAG);
        stats.emptyHeadingsRestored += 1;
        changed += 1;
      }
    }

    return changed;
  }

  /* ------------------------------------------------------------------------
   * 4. ĐẢM BẢO MAIN LANDMARK CÓ ID="dcls-main-content" & SKIP LINK (T1005–T1006)
   * ------------------------------------------------------------------------ */

  /**
   * Tìm phần tử nội dung chính thích hợp nhất trên trang hiện hành.
   */
  function resolvePrimaryMainElement() {
    // Ưu tiên thẻ <main> đang hiển thị hoặc thẻ <main> đầu tiên
    var mains = document.querySelectorAll('main');
    if (mains.length > 0) {
      for (var i = 0; i < mains.length; i += 1) {
        var m = mains[i];
        if (!m.hidden && m.getAttribute('aria-hidden') !== 'true') {
          var style = window.getComputedStyle ? window.getComputedStyle(m) : null;
          if (!style || style.display !== 'none') {
            return m;
          }
        }
      }
      return mains[0];
    }

    var roleMain = document.querySelector('[role="main"]');
    if (roleMain) {
      return roleMain;
    }

    // Các trang chưa có thẻ <main>: chọn vùng nội dung chính chuẩn xác của kho mã nguồn
    return (
      document.getElementById('welcome-banner-3d') ||
      document.getElementById('qah-main-feed') ||
      document.getElementById('screen-catalog') ||
      document.querySelector('body > .container') ||
      document.querySelector('.splash__content') ||
      document.querySelector('.main-container, .game-wrapper, #lobby-screen, #bd938-root, .ui-layer') ||
      document.querySelector('body > section, body > div:not([aria-hidden="true"]):not(.dcls-a11y-live-region)')
    );
  }

  /**
   * Đảm bảo `main` landmark có `id="dcls-main-content"` cho liên kết Skip-to-Content,
   * đồng thời TUYỆT ĐỐI bảo toàn 100% các `id` nghiệp vụ sẵn có trên trang
   * (`#qah-main-feed`, `#bd938-root`, `#lobby-screen`, `#welcome-banner-3d`).
   */
  function ensureMainLandmarkAndSkipLink() {
    if (!document.body) {
      return null;
    }

    var mainEl = resolvePrimaryMainElement();
    if (!mainEl) {
      return null;
    }

    // Nếu phần tử được chọn chưa phải <main> và chưa có role="main", bổ sung role="main"
    // khi đó là khung bao nội dung độc lập (.container trên dang-nhap.html, .splash__content trên index.html)
    var tag = mainEl.tagName.toUpperCase();
    if (
      tag !== 'MAIN' &&
      !mainEl.hasAttribute('role') &&
      (mainEl.classList.contains('container') ||
        mainEl.classList.contains('splash__content') ||
        mainEl.classList.contains('main-container') ||
        mainEl.classList.contains('game-wrapper'))
    ) {
      mainEl.setAttribute('role', 'main');
    }

    var existingAnchor = document.getElementById(MAIN_CONTENT_ID);
    var focusDestination = mainEl;

    if (!mainEl.id) {
      // Gắn trực tiếp id="dcls-main-content" lên thẻ <main> chưa có id
      // (vd: tang-thu-cac.html, thao-truong.html, tran-do-nhap-vai.html, video-phat.html, dang-nhap.html, index.html)
      if (existingAnchor && existingAnchor !== mainEl && existingAnchor.hasAttribute('data-dcls-skip-proxy')) {
        if (existingAnchor.parentNode) {
          existingAnchor.parentNode.removeChild(existingAnchor);
        }
      }
      mainEl.id = MAIN_CONTENT_ID;
    } else if (mainEl.id !== MAIN_CONTENT_ID && !existingAnchor) {
      // Nếu <main> đã mang sẵn id nghiệp vụ (vd: #qah-main-feed, #bd938-root, #lobby-screen, #welcome-banner-3d):
      // Giữ nguyên 100% id gốc và đặt mỏ neo đồng bộ #dcls-main-content ngay trước phần tử
      // để mọi liên kết href="#dcls-main-content" luôn phân giải hợp lệ.
      var proxyAnchor = document.createElement('div');
      proxyAnchor.id = MAIN_CONTENT_ID;
      proxyAnchor.className = 'dcls-sr-only';
      proxyAnchor.setAttribute('tabindex', '-1');
      proxyAnchor.setAttribute('data-dcls-skip-proxy', mainEl.id);
      if (mainEl.parentNode) {
        mainEl.parentNode.insertBefore(proxyAnchor, mainEl);
      }
    }

    // Bảo đảm liên kết Skip-to-Content hiện diện ở đầu <body> và trỏ đúng đích
    var skipLink = document.querySelector(
      '.dcls-skip-link, .skip-link, .skip-to-content, a[href="#dcls-main-content"], a[href="#main"], a[href="#main-content"], [data-dcls-skip-link]'
    );

    if (!skipLink) {
      skipLink = document.createElement('a');
      skipLink.id = SKIP_LINK_ID;
      skipLink.className = 'dcls-skip-link';
      skipLink.setAttribute('data-dcls-skip-link', 'true');
      skipLink.href = '#' + MAIN_CONTENT_ID;
      skipLink.textContent = '⤵ Bỏ qua điều hướng, đến nội dung chính';
      document.body.insertBefore(skipLink, document.body.firstChild);
    } else if (
      skipLink.getAttribute('href') === '#' ||
      !skipLink.getAttribute('href')
    ) {
      skipLink.setAttribute('href', '#' + MAIN_CONTENT_ID);
    }

    if (!skipLink.hasAttribute('data-dcls-a11y-bound')) {
      skipLink.setAttribute('data-dcls-a11y-bound', 'true');
      skipLink.addEventListener('click', function (e) {
        var activeMain = resolvePrimaryMainElement() || document.getElementById(MAIN_CONTENT_ID);
        if (!activeMain) {
          return;
        }
        e.preventDefault();
        if (!activeMain.hasAttribute('tabindex')) {
          activeMain.setAttribute('tabindex', '-1');
          activeMain.setAttribute('data-dcls-skip-target', '-1');
        }
        try {
          activeMain.focus({ preventScroll: true });
        } catch (_) {
          activeMain.focus();
        }
        if (typeof activeMain.scrollIntoView === 'function') {
          activeMain.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    }

    return focusDestination;
  }

  /* ------------------------------------------------------------------------
   * 5. BẢO VỆ TRANG TRÍ, CHUYỂN ĐỘNG GIẢM & BÀN PHÍM ARIA (T1007)
   * ------------------------------------------------------------------------ */

  /**
   * Đánh dấu `aria-hidden="true"` cho các lớp hạt lửa/sương mù trang trí thuần túy
   * và tạm dừng video nền tự chạy không lời khi người dùng bật `prefers-reduced-motion: reduce`.
   */
  function syncDecorativeAndMotionA11y(scope) {
    var rootNode = scope && scope.querySelectorAll ? scope : document;
    var decorList = rootNode.querySelectorAll(PURE_DECORATIVE_SELECTOR);

    for (var i = 0; i < decorList.length; i += 1) {
      var el = decorList[i];
      if (!el.hasAttribute('aria-hidden')) {
        el.setAttribute('aria-hidden', 'true');
        stats.decorativeMarked += 1;
      }
    }

    // Bảo đảm các phần tử phi bản địa mang role="button" / role="tab" có thể nhận Tab
    var customButtons = rootNode.querySelectorAll(
      '[role="button"]:not(button):not(a):not(input):not(summary):not([aria-disabled="true"]), ' +
      '[role="tab"]:not(button):not(a):not([aria-disabled="true"])'
    );
    for (var j = 0; j < customButtons.length; j += 1) {
      if (!customButtons[j].hasAttribute('tabindex')) {
        customButtons[j].setAttribute('tabindex', '0');
      }
    }

    // Tạm dừng êm video nền trang trí (autoplay + muted + loop + không có controls, vd #hero-bg-video)
    if (prefersReducedMotion()) {
      var bgVideos = document.querySelectorAll('video[autoplay][muted]:not([controls])');
      for (var v = 0; v < bgVideos.length; v += 1) {
        try {
          if (!bgVideos[v].paused) {
            bgVideos[v].pause();
          }
          bgVideos[v].setAttribute('data-dcls-paused-reduced-motion', 'true');
        } catch (_) {}
      }
    }
  }

  /**
   * Lắng nghe bàn phím ủy quyền ở pha sủi bọt (bubble phase) cho các phần tử
   * phi bản địa `[role="button"]` chưa tự xử lý Enter/Space.
   * Kiểm tra nghiêm ngặt `e.defaultPrevented` để TUYỆT ĐỐI không kích hoạt kép
   * nếu `su-quan-ao.js` hoặc trang chủ thể đã xử lý sự kiện.
   */
  function bindKeyboardRoleButtonFallback() {
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) {
        return;
      }
      if (e.key !== 'Enter' && e.key !== ' ') {
        return;
      }
      var target = e.target;
      if (!target || target.nodeType !== 1) {
        return;
      }
      var tag = target.tagName.toUpperCase();
      if (
        tag === 'BUTTON' ||
        tag === 'A' ||
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'SUMMARY' ||
        target.isContentEditable
      ) {
        return;
      }
      var role = target.getAttribute('role');
      if (
        (role === 'button' || role === 'tab' || role === 'menuitem') &&
        target.getAttribute('aria-disabled') !== 'true'
      ) {
        e.preventDefault();
        target.click();
      }
    });

    // Theo dõi thay đổi tùy chọn prefers-reduced-motion trực tiếp trong phiên
    try {
      if (window.matchMedia) {
        var mql = window.matchMedia('(prefers-reduced-motion: reduce)');
        var handleMotionChange = function (ev) {
          var bgVideos = document.querySelectorAll('video[autoplay][muted]:not([controls])');
          for (var i = 0; i < bgVideos.length; i += 1) {
            try {
              if (ev.matches) {
                bgVideos[i].pause();
                bgVideos[i].setAttribute('data-dcls-paused-reduced-motion', 'true');
              } else if (bgVideos[i].getAttribute('data-dcls-paused-reduced-motion') === 'true') {
                bgVideos[i].removeAttribute('data-dcls-paused-reduced-motion');
                var playPromise = bgVideos[i].play();
                if (playPromise && typeof playPromise.catch === 'function') {
                  playPromise.catch(function () {});
                }
              }
            } catch (_) {}
          }
        };
        if (typeof mql.addEventListener === 'function') {
          mql.addEventListener('change', handleMotionChange);
        } else if (typeof mql.addListener === 'function') {
          mql.addListener(handleMotionChange);
        }
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
   * 6. VÙNG THÔNG BÁO ĐỌC MÀN HÌNH LIVE REGION & MUTATION OBSERVER (T1008)
   * ------------------------------------------------------------------------ */

  function ensureLiveRegion(politeness) {
    var mode = politeness === 'assertive' ? 'assertive' : 'polite';
    var id = 'dcls-a11y-live-' + mode;
    var region = document.getElementById(id);
    if (!region && document.body) {
      region = document.createElement('div');
      region.id = id;
      region.className = 'dcls-a11y-live-region dcls-sr-only';
      region.setAttribute('aria-live', mode);
      region.setAttribute('aria-atomic', 'true');
      if (mode === 'assertive') {
        region.setAttribute('role', 'alert');
      } else {
        region.setAttribute('role', 'status');
      }
      document.body.appendChild(region);
    }
    return region;
  }

  /**
   * Phát thông báo tới trình đọc màn hình không làm dịch chuyển tiêu điểm bàn phím (WCAG 4.1.3).
   */
  function announceToScreenReader(message, politeness) {
    var cleanMsg = cleanText(message);
    if (!cleanMsg || !document.body) {
      return;
    }
    var region = ensureLiveRegion(politeness);
    if (!region) {
      return;
    }
    region.textContent = '';
    window.requestAnimationFrame(function () {
      region.textContent = cleanMsg;
    });
  }

  /**
   * Thực thi chu trình rà quét tiếp cận toàn diện trên `scope` (mặc định `document`).
   */
  function runA11yAuditPass(scope) {
    if (!scope || scope === document) {
      ensureMainLandmarkAndSkipLink();
    }
    syncIconOnlyControls(scope || document);
    syncEmptyHeadings(scope || document);
    syncDecorativeAndMotionA11y(scope || document);
    stats.scansCompleted += 1;
    return Object.assign({}, stats);
  }

  var observerScheduled = false;
  var pendingRoots = new Set();

  function scheduleIncrementalScan(node) {
    if (node && node.nodeType === 1) {
      // Bỏ qua các hạt lửa .spark hoặc vùng vẽ WebGL/Canvas để bảo vệ hiệu năng 60fps
      if (
        node.classList &&
        (node.classList.contains('spark') ||
          node.classList.contains('particles-container') ||
          node.classList.contains('dcls-a11y-live-region'))
      ) {
        return;
      }
      var tag = node.tagName.toUpperCase();
      if (tag === 'CANVAS' || tag === 'SCRIPT' || tag === 'STYLE') {
        return;
      }
      pendingRoots.add(node);
    } else {
      pendingRoots.add(document);
    }

    if (observerScheduled) {
      return;
    }
    observerScheduled = true;

    window.setTimeout(function () {
      window.requestAnimationFrame(function () {
        observerScheduled = false;
        if (pendingRoots.has(document) || pendingRoots.size > 12) {
          pendingRoots.clear();
          syncIconOnlyControls(document);
          syncEmptyHeadings(document);
          return;
        }
        pendingRoots.forEach(function (rootEl) {
          if (rootEl && rootEl.isConnected) {
            syncIconOnlyControls(rootEl);
            syncEmptyHeadings(rootEl);
          }
        });
        pendingRoots.clear();
      });
    }, 120);
  }

  function startDomA11yObserver() {
    if (typeof window.MutationObserver !== 'function' || !document.body) {
      return;
    }

    var observer = new window.MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i += 1) {
        var m = mutations[i];
        if (m.type === 'attributes') {
          if (m.target && m.target.nodeType === 1) {
            scheduleIncrementalScan(m.target);
          }
          continue;
        }
        if (m.type === 'characterData') {
          var parentEl = m.target && m.target.parentElement;
          if (parentEl && parentEl.closest('h2')) {
            scheduleIncrementalScan(parentEl.closest('h2'));
          }
          continue;
        }
        if (m.addedNodes && m.addedNodes.length > 0) {
          for (var n = 0; n < m.addedNodes.length; n += 1) {
            var added = m.addedNodes[n];
            if (added && added.nodeType === 1) {
              scheduleIncrementalScan(added);
            } else if (
              added &&
              added.nodeType === 3 &&
              m.target &&
              m.target.nodeType === 1 &&
              m.target.tagName &&
              m.target.tagName.toUpperCase() === 'H2'
            ) {
              scheduleIncrementalScan(m.target);
            }
          }
        }
        if (
          m.removedNodes &&
          m.removedNodes.length > 0 &&
          m.target &&
          m.target.nodeType === 1 &&
          m.target.tagName &&
          m.target.tagName.toUpperCase() === 'H2'
        ) {
          scheduleIncrementalScan(m.target);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title']
    });
  }

  /* ------------------------------------------------------------------------
   * 7. KHỞI CHẠY SAU DOMCONTENTLOADED & XUẤT PUBLIC API WINDOW.DCLSA11Y
   * ------------------------------------------------------------------------ */

  function bootA11yEngine() {
    runA11yAuditPass(document);
    ensureLiveRegion('polite');
    bindKeyboardRoleButtonFallback();
    startDomA11yObserver();

    // Tái đồng bộ nhẹ khi điều hướng không tải lại qua Seamless Frame của SiteMusic
    window.addEventListener('sitemusic:navigated', function () {
      runA11yAuditPass(document);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootA11yEngine, { once: true });
  } else {
    bootA11yEngine();
  }

  window.DclsA11y = Object.freeze({
    agentId: 'A48',
    mucChinh: 5,
    leadId: 'LEAD-05',
    taskRange: 'T0988-T1008',
    scan: runA11yAuditPass,
    syncIconLabels: syncIconOnlyControls,
    syncEmptyHeadings: syncEmptyHeadings,
    ensureMainLandmark: ensureMainLandmarkAndSkipLink,
    announce: announceToScreenReader,
    getStats: function () {
      return Object.assign({}, stats);
    }
  });
})(window, document);
