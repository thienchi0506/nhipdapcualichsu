/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE DESIGN SYSTEM
 * File:        ui-pages/tang-thu-cac-reader.js
 * Agent:       A22 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 3 — Quản lý bởi Tổng Công Trình Sư LEAD-03
 * Task Range:  T0442–T0462
 * ============================================================================
 * Mô-đun Enterprise Scholarly Reader cho Tàng Thư Các (tang-thu-cac.html):
 * - [T0445–T0447] Tái cấu trúc không xâm lấn .modal-header-bar thành Sticky
 *                 Reader Header, neo nút #close vào hàng công cụ (triệt tiêu
 *                 float: right), bổ sung thanh tiến độ đọc thời gian thực.
 * - [T0448–T0450] Bổ sung chế độ Phóng rộng toàn màn hình (Focus Mode) kèm
 *                 phím tắt (F / Esc) và đồng bộ chiều cao Sticky Header.
 * - [T0451–T0453] Cụm điều khiển cỡ chữ học thuật A− / 100% / A+ (5 nấc tỷ lệ
 *                 90%..132%, lưu trữ bền vững vào localStorage).
 * - [T0454–T0457] Tự động sinh thanh Mục Lục Nhanh (Quick TOC) từ các thẻ
 *                 <h3>, <h4> trong .lesson-content (#summary), cuộn mượt nội
 *                 cục trong #modal-box (không làm nhảy cuộn trang nền) và
 *                 Scroll-Spy đánh dấu mục đang đọc.
 * - [T0458–T0460] Chuẩn hóa khả năng tiếp cận bảng .history-table (tự bọc
 *                 .table-responsive nếu thiếu, gắn scope="col" cho <th>).
 * - [T0461–T0462] Tích hợp nút « Hỏi Sử Quan Ảo về bài này » kết nối trực tiếp
 *                 tới Sử Quan Ảo (su-quan-ao.js) kèm gợi ý ngữ cảnh bài học.
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || !global.document) return;
  if (global.DclsTangThuReader && global.DclsTangThuReader.__initialized) {
    return;
  }

  var FONT_STORAGE_KEY = 'dcls_ttc_reader_font_step_v1';
  var TOC_COLLAPSED_KEY = 'dcls_ttc_reader_toc_collapsed_v1';
  var SU_QUAN_MAX_LEN = 245;

  var FONT_STEPS = [
    { step: -1, scale: 0.9, label: '90%' },
    { step: 0, scale: 1.0, label: '100%' },
    { step: 1, scale: 1.1, label: '110%' },
    { step: 2, scale: 1.2, label: '120%' },
    { step: 3, scale: 1.32, label: '132%' }
  ];

  // Biểu tượng Vector sắc nét đồng bộ hệ thống Đông Sơn / Cung Đình
  var SVG_EXPAND =
    '<svg class="dcls-reader-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polyline points="15 3 21 3 21 9"></polyline>' +
    '<polyline points="9 21 3 21 3 15"></polyline>' +
    '<line x1="21" y1="3" x2="14" y2="10"></line>' +
    '<line x1="3" y1="21" x2="10" y2="14"></line>' +
    '</svg>';

  var SVG_COLLAPSE =
    '<svg class="dcls-reader-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polyline points="4 14 10 14 10 20"></polyline>' +
    '<polyline points="20 10 14 10 14 4"></polyline>' +
    '<line x1="14" y1="10" x2="21" y2="3"></line>' +
    '<line x1="3" y1="21" x2="10" y2="14"></line>' +
    '</svg>';

  var SVG_TOC =
    '<svg class="dcls-reader-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<line x1="8" y1="6" x2="21" y2="6"></line>' +
    '<line x1="8" y1="12" x2="21" y2="12"></line>' +
    '<line x1="8" y1="18" x2="21" y2="18"></line>' +
    '<circle cx="4" cy="6" r="1.25" fill="currentColor"></circle>' +
    '<circle cx="4" cy="12" r="1.25" fill="currentColor"></circle>' +
    '<circle cx="4" cy="18" r="1.25" fill="currentColor"></circle>' +
    '</svg>';

  var SVG_SU_QUAN =
    '<svg class="dcls-reader-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"></path>' +
    '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"></path>' +
    '<path d="M6.5 7.25v9.5M17.5 7.25v9.5"></path>' +
    '<path d="M9.5 10.5h5M9.5 13.5h3.5"></path>' +
    '</svg>';

  var state = {
    fontIndex: 1, // Mặc định index 1 -> step 0 (100%)
    isFocusMode: false,
    isTocCollapsed: false,
    tocHeadings: [],
    activeTocId: '',
    scrollRafId: 0,
    flashTimerId: 0,
    headerResizeObserver: null,
    summaryObserver: null,
    modalObserver: null,
    wrappedOpenLesson: false,
    wrappedCloseModal: false
  };

  function prefersReducedMotion() {
    try {
      return Boolean(
        global.matchMedia &&
        global.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  function readSavedFontIndex() {
    try {
      var raw = localStorage.getItem(FONT_STORAGE_KEY);
      if (raw === null) return 1;
      var parsedStep = parseInt(raw, 10);
      for (var i = 0; i < FONT_STEPS.length; i++) {
        if (FONT_STEPS[i].step === parsedStep) return i;
      }
    } catch (_) {}
    return 1;
  }

  function saveFontIndex(idx) {
    try {
      var entry = FONT_STEPS[idx] || FONT_STEPS[1];
      localStorage.setItem(FONT_STORAGE_KEY, String(entry.step));
    } catch (_) {}
  }

  function readSavedTocCollapsed() {
    try {
      return localStorage.getItem(TOC_COLLAPSED_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function saveTocCollapsed(collapsed) {
    try {
      localStorage.setItem(TOC_COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch (_) {}
  }

  function truncatePrompt(text, maxLen) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    return clean.slice(0, maxLen - 1).trim() + '…';
  }

  // --------------------------------------------------------------------------
  // 1. KHỞI TẠO CẤU TRÚC SCHOLARLY READER TRONG #MODAL-BOX (T0445–T0453)
  // --------------------------------------------------------------------------
  function enhanceModalStructure() {
    var modal = document.getElementById('modal');
    var modalBox = document.getElementById('modal-box');
    if (!modal || !modalBox) return false;

    var headerBar = modalBox.querySelector('.modal-header-bar');
    var toolsContainer = modalBox.querySelector('.modal-tools');
    var closeBtn = document.getElementById('close');
    var modalTitle = document.getElementById('modal-title');
    var modalActions = modalBox.querySelector('.modal-actions');
    var markDoneBtn = document.getElementById('mark-done');

    // A. Nâng cấp Sticky Reader Header & Neo nút #close (T0445–T0447)
    if (headerBar && !headerBar.dataset.dclsReaderEnhanced) {
      headerBar.dataset.dclsReaderEnhanced = 'true';

      var headerEnd = document.createElement('div');
      headerEnd.className = 'dcls-reader-header-end';

      if (toolsContainer) {
        headerEnd.appendChild(toolsContainer);
      }

      // Cụm điều chỉnh cỡ chữ A− / 100% / A+ (T0451–T0453)
      if (!document.getElementById('btn-reader-font-dec')) {
        var fontGroup = document.createElement('div');
        fontGroup.className = 'dcls-reader-font-group';
        fontGroup.setAttribute('role', 'group');
        fontGroup.setAttribute('aria-label', 'Điều chỉnh cỡ chữ đọc bài');

        var btnDec = document.createElement('button');
        btnDec.type = 'button';
        btnDec.id = 'btn-reader-font-dec';
        btnDec.className = 'dcls-reader-font-btn';
        btnDec.setAttribute('aria-label', 'Thu nhỏ cỡ chữ');
        btnDec.setAttribute('title', 'Thu nhỏ cỡ chữ (Alt + -)');
        btnDec.textContent = 'A−';
        btnDec.addEventListener('click', function () {
          adjustFontStep(-1);
        });

        var btnReset = document.createElement('button');
        btnReset.type = 'button';
        btnReset.id = 'btn-reader-font-reset';
        btnReset.className = 'dcls-reader-font-scale';
        btnReset.setAttribute('aria-label', 'Đặt lại cỡ chữ chuẩn 100%');
        btnReset.setAttribute('title', 'Nhấn để đặt lại cỡ chữ chuẩn 100% (Alt + 0)');

        var scaleSpan = document.createElement('span');
        scaleSpan.id = 'reader-font-scale-label';
        scaleSpan.textContent = '100%';
        btnReset.appendChild(scaleSpan);
        btnReset.addEventListener('click', function () {
          resetFontStep();
        });

        var btnInc = document.createElement('button');
        btnInc.type = 'button';
        btnInc.id = 'btn-reader-font-inc';
        btnInc.className = 'dcls-reader-font-btn';
        btnInc.setAttribute('aria-label', 'Phóng to cỡ chữ');
        btnInc.setAttribute('title', 'Phóng to cỡ chữ (Alt + +)');
        btnInc.textContent = 'A+';
        btnInc.addEventListener('click', function () {
          adjustFontStep(1);
        });

        fontGroup.appendChild(btnDec);
        fontGroup.appendChild(btnReset);
        fontGroup.appendChild(btnInc);
        headerEnd.appendChild(fontGroup);
      }

      // Nút Phóng rộng toàn màn hình — Focus Mode (T0448–T0450)
      if (!document.getElementById('btn-reader-focus')) {
        var btnFocus = document.createElement('button');
        btnFocus.type = 'button';
        btnFocus.id = 'btn-reader-focus';
        btnFocus.className = 'modal-tool-btn dcls-reader-focus-btn';
        btnFocus.setAttribute('aria-pressed', 'false');
        btnFocus.setAttribute('title', 'Phóng rộng toàn màn hình đọc tập trung (Phím F)');
        btnFocus.innerHTML =
          SVG_EXPAND + '<span class="tool-text">Toàn màn hình</span>';
        btnFocus.addEventListener('click', function () {
          toggleFocusMode();
        });
        headerEnd.appendChild(btnFocus);
      }

      // Neo trực tiếp nút #close hiện hữu vào cuối cụm điều khiển Header (giữ nguyên ID & onclick)
      if (closeBtn) {
        if (!closeBtn.getAttribute('type')) {
          closeBtn.setAttribute('type', 'button');
        }
        closeBtn.setAttribute('title', 'Đóng cửa sổ bài học (Esc)');
        closeBtn.classList.add('dcls-reader-close-docked');
        headerEnd.appendChild(closeBtn);
      }

      headerBar.appendChild(headerEnd);

      // Thanh tiến độ đọc bài dọc theo mép dưới Sticky Header
      if (!document.getElementById('dcls-reader-progress-fill')) {
        var progressTrack = document.createElement('div');
        progressTrack.className = 'dcls-reader-progress-track';
        progressTrack.setAttribute('aria-hidden', 'true');

        var progressFill = document.createElement('div');
        progressFill.id = 'dcls-reader-progress-fill';
        progressFill.className = 'dcls-reader-progress-fill';

        progressTrack.appendChild(progressFill);
        headerBar.appendChild(progressTrack);
      }

      // Theo dõi chiều cao thực tế của Sticky Header để căn chuẩn điểm dừng cuộn Mục Lục
      if (typeof global.ResizeObserver === 'function' && !state.headerResizeObserver) {
        state.headerResizeObserver = new global.ResizeObserver(function () {
          syncStickyHeaderHeight();
        });
        state.headerResizeObserver.observe(headerBar);
      }
    }

    // B. Khởi tạo khung Mục Lục Nhanh — Quick TOC ngay dưới #modal-title (T0454–T0457)
    if (modalTitle && !document.getElementById('dcls-quick-toc')) {
      var quickToc = document.createElement('nav');
      quickToc.id = 'dcls-quick-toc';
      quickToc.className = 'dcls-quick-toc';
      quickToc.setAttribute('aria-label', 'Mục lục nhanh bài học');
      quickToc.hidden = true;

      var tocHead = document.createElement('div');
      tocHead.className = 'dcls-quick-toc__head';

      var tocTitleWrap = document.createElement('span');
      tocTitleWrap.className = 'dcls-quick-toc__title';
      tocTitleWrap.innerHTML =
        SVG_TOC +
        '<span>Mục lục nhanh</span>' +
        '<span class="dcls-quick-toc__count" id="dcls-quick-toc-count">0 mục</span>';

      var tocToggleBtn = document.createElement('button');
      tocToggleBtn.type = 'button';
      tocToggleBtn.id = 'btn-quick-toc-toggle';
      tocToggleBtn.className = 'dcls-quick-toc__toggle';
      tocToggleBtn.setAttribute('aria-expanded', 'true');
      tocToggleBtn.setAttribute('aria-controls', 'dcls-quick-toc-list');
      tocToggleBtn.textContent = 'Thu gọn ▲';
      tocToggleBtn.addEventListener('click', function () {
        setTocCollapsed(!state.isTocCollapsed, true);
      });

      tocHead.appendChild(tocTitleWrap);
      tocHead.appendChild(tocToggleBtn);

      var tocList = document.createElement('ol');
      tocList.id = 'dcls-quick-toc-list';
      tocList.className = 'dcls-quick-toc__list';

      quickToc.appendChild(tocHead);
      quickToc.appendChild(tocList);

      modalTitle.insertAdjacentElement('afterend', quickToc);
    }

    // C. Bổ sung nút « Hỏi Sử Quan Ảo về bài này » tại khu vực .modal-actions (T0461–T0462)
    if (modalActions && !document.getElementById('btn-ask-su-quan-lesson')) {
      if (markDoneBtn && !markDoneBtn.getAttribute('type')) {
        markDoneBtn.setAttribute('type', 'button');
      }

      var btnAskSuQuan = document.createElement('button');
      btnAskSuQuan.type = 'button';
      btnAskSuQuan.id = 'btn-ask-su-quan-lesson';
      btnAskSuQuan.className = 'dcls-ask-su-quan-btn';
      btnAskSuQuan.setAttribute('aria-label', 'Hỏi Sử Quan Ảo về bài học này');
      btnAskSuQuan.innerHTML =
        SVG_SU_QUAN + '<span>Hỏi Sử Quan Ảo về bài này</span>';
      btnAskSuQuan.addEventListener('click', function () {
        askSuQuanAboutCurrentLesson();
      });

      if (markDoneBtn) {
        modalActions.insertBefore(btnAskSuQuan, markDoneBtn);
      } else {
        modalActions.appendChild(btnAskSuQuan);
      }
    }

    // D. Lắng nghe cuộn nội cục trên #modal-box để cập nhật thanh tiến độ & Scroll-Spy
    if (!modalBox.dataset.dclsScrollBound) {
      modalBox.dataset.dclsScrollBound = 'true';
      modalBox.addEventListener('scroll', onReaderScroll, { passive: true });
    }

    // Áp trạng thái đã lưu của người học
    state.fontIndex = readSavedFontIndex();
    applyFontScale();

    state.isTocCollapsed = readSavedTocCollapsed();
    setTocCollapsed(state.isTocCollapsed, false);

    return true;
  }

  function syncStickyHeaderHeight() {
    var modalBox = document.getElementById('modal-box');
    var headerBar = modalBox ? modalBox.querySelector('.modal-header-bar') : null;
    if (!modalBox || !headerBar) return 68;
    var h = headerBar.offsetHeight;
    if (h > 24) {
      modalBox.style.setProperty('--dcls-reader-sticky-h', h + 'px');
      return h;
    }
    return 68;
  }

  // --------------------------------------------------------------------------
  // 2. ĐIỀU KHIỂN CỠ CHỮ A− / 100% / A+ (T0451–T0453)
  // --------------------------------------------------------------------------
  function applyFontScale() {
    var modalBox = document.getElementById('modal-box');
    var entry = FONT_STEPS[state.fontIndex] || FONT_STEPS[1];
    if (modalBox) {
      modalBox.style.setProperty('--dcls-reader-font-scale', String(entry.scale));
    }

    var labelEl = document.getElementById('reader-font-scale-label');
    if (labelEl) {
      labelEl.textContent = entry.label;
    }

    var decBtn = document.getElementById('btn-reader-font-dec');
    var incBtn = document.getElementById('btn-reader-font-inc');
    if (decBtn) decBtn.disabled = state.fontIndex <= 0;
    if (incBtn) incBtn.disabled = state.fontIndex >= FONT_STEPS.length - 1;
  }

  function setFontStep(targetStep) {
    for (var i = 0; i < FONT_STEPS.length; i++) {
      if (FONT_STEPS[i].step === targetStep) {
        state.fontIndex = i;
        saveFontIndex(i);
        applyFontScale();
        scheduleScrollSync();
        return;
      }
    }
  }

  function adjustFontStep(delta) {
    var nextIdx = Math.max(0, Math.min(FONT_STEPS.length - 1, state.fontIndex + delta));
    if (nextIdx === state.fontIndex) return;
    state.fontIndex = nextIdx;
    saveFontIndex(nextIdx);
    applyFontScale();
    scheduleScrollSync();
  }

  function resetFontStep() {
    setFontStep(0);
  }

  // --------------------------------------------------------------------------
  // 3. CHẾ ĐỘ PHÓNG RỘNG TOÀN MÀN HÌNH — FOCUS MODE (T0448–T0450)
  // --------------------------------------------------------------------------
  function toggleFocusMode(forceState) {
    var modal = document.getElementById('modal');
    var modalBox = document.getElementById('modal-box');
    var btnFocus = document.getElementById('btn-reader-focus');
    if (!modal || !modalBox) return false;

    var next = typeof forceState === 'boolean' ? forceState : !state.isFocusMode;
    state.isFocusMode = next;

    modal.classList.toggle('reader-focus-mode', next);
    modalBox.classList.toggle('reader-focus-mode', next);

    if (btnFocus) {
      btnFocus.classList.toggle('active', next);
      btnFocus.setAttribute('aria-pressed', next ? 'true' : 'false');
      btnFocus.setAttribute(
        'title',
        next
          ? 'Thu gọn về khung đọc tiêu chuẩn (Phím F hoặc Esc)'
          : 'Phóng rộng toàn màn hình đọc tập trung (Phím F)'
      );
      btnFocus.innerHTML = next
        ? SVG_COLLAPSE + '<span class="tool-text">Thu gọn khung</span>'
        : SVG_EXPAND + '<span class="tool-text">Toàn màn hình</span>';
    }

    // Khi bật Focus Mode trên desktop 2 cột, tự động bung Mục Lục Nhanh để dễ điều hướng
    if (next && global.innerWidth >= 1080 && state.isTocCollapsed) {
      setTocCollapsed(false, false);
    }

    syncStickyHeaderHeight();
    scheduleScrollSync();
    return next;
  }

  // --------------------------------------------------------------------------
  // 4. TỰ ĐỘNG SINH MỤC LỤC NHANH (QUICK TOC) & CHUẨN HÓA BẢNG (T0454–T0460)
  // --------------------------------------------------------------------------
  function setTocCollapsed(collapsed, persist) {
    state.isTocCollapsed = Boolean(collapsed);
    var quickToc = document.getElementById('dcls-quick-toc');
    var toggleBtn = document.getElementById('btn-quick-toc-toggle');
    if (quickToc) {
      quickToc.classList.toggle('is-collapsed', state.isTocCollapsed);
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', state.isTocCollapsed ? 'false' : 'true');
      toggleBtn.textContent = state.isTocCollapsed ? 'Mở mục lục ▼' : 'Thu gọn ▲';
    }
    if (persist) {
      saveTocCollapsed(state.isTocCollapsed);
    }
  }

  function enhanceHistoryTables(summaryEl) {
    if (!summaryEl) return;
    var tables = summaryEl.querySelectorAll('table.history-table, table');
    for (var i = 0; i < tables.length; i++) {
      var tbl = tables[i];
      if (!tbl.classList.contains('history-table')) {
        tbl.classList.add('history-table');
      }
      // Tự động bọc .table-responsive nếu bảng đứng lẻ để luôn bo góc & cuộn ngang mượt
      var parent = tbl.parentElement;
      if (!parent || !parent.classList.contains('table-responsive')) {
        var wrapper = document.createElement('div');
        wrapper.className = 'table-responsive';
        tbl.parentNode.insertBefore(wrapper, tbl);
        wrapper.appendChild(tbl);
      }
      // Chuẩn hóa ngữ nghĩa cột tiêu đề cho trình đọc màn hình
      var headerCells = tbl.querySelectorAll('thead th');
      for (var j = 0; j < headerCells.length; j++) {
        if (!headerCells[j].hasAttribute('scope')) {
          headerCells[j].setAttribute('scope', 'col');
        }
      }
    }
  }

  function rebuildToc() {
    var summaryEl = document.getElementById('summary');
    var quickToc = document.getElementById('dcls-quick-toc');
    var tocList = document.getElementById('dcls-quick-toc-list');
    var tocCount = document.getElementById('dcls-quick-toc-count');
    var breadcrumbEl = document.getElementById('breadcrumb');

    if (breadcrumbEl && breadcrumbEl.textContent) {
      breadcrumbEl.setAttribute('title', breadcrumbEl.textContent.trim());
    }

    if (!summaryEl || !quickToc || !tocList) return;

    enhanceHistoryTables(summaryEl);

    var rawHeadings = summaryEl.querySelectorAll('h3, h4');
    tocList.replaceChildren();
    state.tocHeadings = [];
    state.activeTocId = '';

    if (!rawHeadings || rawHeadings.length === 0) {
      quickToc.hidden = true;
      return;
    }

    // Nhận diện cấu trúc phân cấp La Mã (I., II.) kèm tiểu mục Ả Rập (1., 2.)
    var hasRomanMajor = false;
    for (var k = 0; k < rawHeadings.length; k++) {
      var txtCheck = (rawHeadings[k].textContent || '').trim();
      if (/^[IVXLCDM]+\.\s+/i.test(txtCheck) || rawHeadings[k].tagName.toLowerCase() === 'h3') {
        hasRomanMajor = true;
        break;
      }
    }

    var validIndex = 0;
    for (var i = 0; i < rawHeadings.length; i++) {
      var headingEl = rawHeadings[i];
      var cleanLabel = (headingEl.textContent || '').replace(/\s+/g, ' ').trim();
      if (!cleanLabel) continue;

      validIndex += 1;
      var anchorId = 'dcls-ttc-sec-' + validIndex;
      headingEl.id = anchorId;
      headingEl.classList.add('dcls-toc-target-anchor');

      var isMajor =
        headingEl.tagName.toLowerCase() === 'h3' ||
        /^[IVXLCDM]+\.\s+/i.test(cleanLabel);
      var isSub = hasRomanMajor && !isMajor;

      var li = document.createElement('li');
      li.className = 'dcls-quick-toc__item';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'dcls-quick-toc__btn' + (isSub ? ' dcls-quick-toc__btn--sub' : '');
      btn.dataset.targetId = anchorId;
      btn.setAttribute('title', cleanLabel);

      var idxBadge = document.createElement('span');
      idxBadge.className = 'dcls-quick-toc__index';
      idxBadge.textContent = validIndex < 10 ? '0' + validIndex : String(validIndex);

      var textSpan = document.createElement('span');
      textSpan.className = 'dcls-quick-toc__label';
      textSpan.textContent = cleanLabel;

      btn.appendChild(idxBadge);
      btn.appendChild(textSpan);
      btn.addEventListener('click', onTocItemClick);

      li.appendChild(btn);
      tocList.appendChild(li);

      state.tocHeadings.push({
        id: anchorId,
        el: headingEl,
        btn: btn
      });
    }

    if (state.tocHeadings.length === 0) {
      quickToc.hidden = true;
      return;
    }

    quickToc.hidden = false;
    if (tocCount) {
      tocCount.textContent = state.tocHeadings.length + ' phần';
    }

    setActiveTocItem(state.tocHeadings[0].id, false);
    syncStickyHeaderHeight();
    scheduleScrollSync();
  }

  function onTocItemClick(event) {
    var btn = event.currentTarget;
    var targetId = btn ? btn.dataset.targetId : '';
    if (!targetId) return;
    scrollToSectionInModal(targetId);
  }

  function scrollToSectionInModal(targetId) {
    var modalBox = document.getElementById('modal-box');
    var targetEl = document.getElementById(targetId);
    if (!modalBox || !targetEl) return;

    var stickyH = syncStickyHeaderHeight();
    var boxRect = modalBox.getBoundingClientRect();
    var targetRect = targetEl.getBoundingClientRect();
    var destinationTop = Math.max(
      0,
      modalBox.scrollTop + (targetRect.top - boxRect.top) - stickyH - 14
    );

    modalBox.scrollTo({
      top: destinationTop,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    });

    setActiveTocItem(targetId, true);

    if (!prefersReducedMotion()) {
      targetEl.classList.remove('dcls-toc-heading-flash');
      // Force reflow nhẹ chỉ trên thẻ tiêu đề đích để kích hoạt lại hiệu ứng nhấn sáng
      void targetEl.offsetWidth;
      targetEl.classList.add('dcls-toc-heading-flash');
      if (state.flashTimerId) {
        clearTimeout(state.flashTimerId);
      }
      state.flashTimerId = setTimeout(function () {
        targetEl.classList.remove('dcls-toc-heading-flash');
      }, 1200);
    }
  }

  function setActiveTocItem(activeId, scrollChipIntoStrip) {
    if (!activeId || state.activeTocId === activeId) return;
    state.activeTocId = activeId;

    var activeBtn = null;
    for (var i = 0; i < state.tocHeadings.length; i++) {
      var item = state.tocHeadings[i];
      var isMatch = item.id === activeId;
      item.btn.classList.toggle('is-active', isMatch);
      if (isMatch) {
        item.btn.setAttribute('aria-current', 'location');
        activeBtn = item.btn;
      } else {
        item.btn.removeAttribute('aria-current');
      }
    }

    if (scrollChipIntoStrip && activeBtn) {
      var tocList = document.getElementById('dcls-quick-toc-list');
      if (tocList && tocList.scrollWidth > tocList.clientWidth + 4) {
        var targetLeft =
          activeBtn.offsetLeft -
          tocList.clientWidth / 2 +
          activeBtn.offsetWidth / 2;
        tocList.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // 5. ĐỒNG BỘ THANH TIẾN ĐỘ ĐỌC & SCROLL-SPY MƯỢT 60FPS (T0447, T0457)
  // --------------------------------------------------------------------------
  function onReaderScroll() {
    scheduleScrollSync();
  }

  function scheduleScrollSync() {
    if (state.scrollRafId) return;
    state.scrollRafId = global.requestAnimationFrame(function () {
      state.scrollRafId = 0;
      syncProgressAndSpy();
    });
  }

  function syncProgressAndSpy() {
    var modal = document.getElementById('modal');
    var modalBox = document.getElementById('modal-box');
    if (!modal || !modalBox || !modal.classList.contains('active')) return;

    var maxScroll = modalBox.scrollHeight - modalBox.clientHeight;
    var ratio = maxScroll > 4 ? Math.min(1, Math.max(0, modalBox.scrollTop / maxScroll)) : 1;
    modalBox.style.setProperty('--dcls-reader-progress', ratio.toFixed(4));

    if (!state.tocHeadings.length) return;

    var stickyH = syncStickyHeaderHeight();
    var boxTop = modalBox.getBoundingClientRect().top;
    var triggerLine = boxTop + stickyH + 44;

    var candidateId = state.tocHeadings[0].id;
    for (var i = 0; i < state.tocHeadings.length; i++) {
      var item = state.tocHeadings[i];
      if (!item.el || !item.el.isConnected) continue;
      var headingTop = item.el.getBoundingClientRect().top;
      if (headingTop <= triggerLine) {
        candidateId = item.id;
      } else {
        break;
      }
    }

    // Khi cuộn chạm đáy bài học, đánh dấu mục cuối cùng
    if (maxScroll > 10 && modalBox.scrollTop >= maxScroll - 8) {
      candidateId = state.tocHeadings[state.tocHeadings.length - 1].id;
    }

    setActiveTocItem(candidateId, true);
  }

  // --------------------------------------------------------------------------
  // 6. KẾT NỐI NGỮ CẢNH « HỎI SỬ QUAN ẢO VỀ BÀI NÀY » (T0461–T0462)
  // --------------------------------------------------------------------------
  function injectContextualSuQuanChips(lessonTitle, gradeLabel) {
    var chipsBar = document.getElementById('dcls-sq-chips-bar');
    if (!chipsBar || !lessonTitle) return;

    var existingCustom = chipsBar.querySelectorAll('[data-dcls-reader-chip="true"]');
    for (var i = 0; i < existingCustom.length; i++) {
      existingCustom[i].remove();
    }

    var shortTitle = truncatePrompt(lessonTitle, 95);
    var contextSuffix = gradeLabel ? ' (' + gradeLabel + ')' : '';

    var suggestions = [
      {
        label: '📌 Cốt lõi bài đang học',
        prompt: truncatePrompt(
          'Tóm tắt hệ thống ý chính cốt lõi cần nhớ của bài "' +
            shortTitle +
            '"' +
            contextSuffix +
            '?',
          SU_QUAN_MAX_LEN
        )
      },
      {
        label: '🧠 Mẹo nhớ nhanh thi THPT',
        prompt: truncatePrompt(
          'Cho mình mẹo ghi nhớ nhanh các mốc sự kiện và từ khóa dễ nhầm trong bài "' +
            shortTitle +
            '"?',
          SU_QUAN_MAX_LEN
        )
      },
      {
        label: '🔍 Ý nghĩa & bài học lịch sử',
        prompt: truncatePrompt(
          'Phân tích ý nghĩa lịch sử và bài học rút ra từ bài "' +
            shortTitle +
            '"' +
            contextSuffix +
            '?',
          SU_QUAN_MAX_LEN
        )
      }
    ];

    var fragment = document.createDocumentFragment();
    suggestions.forEach(function (item) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'dcls-sq-chip';
      chip.setAttribute('data-dcls-reader-chip', 'true');
      chip.textContent = item.label;
      chip.addEventListener('click', function () {
        if (typeof global.guiCauHoiGoiY === 'function') {
          global.guiCauHoiGoiY(item.prompt);
        } else {
          var sqInput = document.getElementById('dcls-sq-input');
          if (sqInput) {
            sqInput.value = item.prompt;
            if (typeof global.capNhatBoDemKyTu === 'function') {
              global.capNhatBoDemKyTu(item.prompt);
            }
            sqInput.focus();
          }
        }
      });
      fragment.appendChild(chip);
    });

    chipsBar.insertBefore(fragment, chipsBar.firstChild);
    chipsBar.scrollLeft = 0;
  }

  function askSuQuanAboutCurrentLesson() {
    var titleEl = document.getElementById('modal-title');
    var breadcrumbEl = document.getElementById('breadcrumb');

    var lessonTitle = titleEl ? titleEl.textContent.trim() : '';
    var breadcrumbText = breadcrumbEl ? breadcrumbEl.textContent.trim() : '';
    var gradeMatch = breadcrumbText.match(/Khối\s*(10|11|12)/i);
    var gradeLabel = gradeMatch ? 'Lịch sử ' + gradeMatch[0] : '';

    // Tạm tắt Đèn Soi Sử Liệu nếu đang bật để con trỏ lửa không đè lên hộp thoại Sử Quan Ảo
    if (typeof global.tatDenSoi === 'function') {
      try {
        global.tatDenSoi();
      } catch (_) {}
    }

    if (typeof global.moModalSuQuanAo === 'function') {
      global.moModalSuQuanAo();
    } else {
      var floatBtn = document.getElementById('dcls-su-quan-float-btn');
      if (floatBtn) {
        floatBtn.click();
      }
    }

    var shortTitle = truncatePrompt(lessonTitle || 'bài học hiện tại', 110);
    var prefillPrompt = truncatePrompt(
      'Giải thích trọng tâm cần nhớ và mẹo học nhanh bài "' +
        shortTitle +
        '"' +
        (gradeLabel ? ' (' + gradeLabel + ')' : '') +
        '?',
      SU_QUAN_MAX_LEN
    );

    injectContextualSuQuanChips(lessonTitle, gradeLabel);

    var sqInput = document.getElementById('dcls-sq-input');
    if (sqInput) {
      sqInput.value = prefillPrompt;
      if (typeof global.capNhatBoDemKyTu === 'function') {
        global.capNhatBoDemKyTu(prefillPrompt);
      }
      setTimeout(function () {
        sqInput.focus();
        try {
          sqInput.setSelectionRange(prefillPrompt.length, prefillPrompt.length);
        } catch (_) {}
      }, 160);
    }
  }

  // --------------------------------------------------------------------------
  // 7. ĐẤU NỐI VÒNG ĐỜI BÀI HỌC, MUTATION OBSERVER & PHÍM TẮT (BẢO TOÀN 100% LOGIC GỐC)
  // --------------------------------------------------------------------------
  function hookLessonLifecycle() {
    // 1. Bọc hàm openLesson / closeModal gốc an toàn (nếu đã khởi tạo trên window)
    if (typeof global.openLesson === 'function' && !state.wrappedOpenLesson) {
      var originalOpenLesson = global.openLesson;
      state.wrappedOpenLesson = true;
      global.openLesson = function (lesson) {
        var result = originalOpenLesson.apply(this, arguments);
        rebuildToc();
        scheduleScrollSync();
        return result;
      };
    }

    if (typeof global.closeModal === 'function' && !state.wrappedCloseModal) {
      var originalCloseModal = global.closeModal;
      state.wrappedCloseModal = true;
      global.closeModal = function () {
        if (state.isFocusMode) {
          toggleFocusMode(false);
        }
        return originalCloseModal.apply(this, arguments);
      };
    }

    // 2. MutationObserver trên #summary & #modal đảm bảo đồng bộ 100% bất kể thứ tự thẻ <script>
    var summaryEl = document.getElementById('summary');
    if (summaryEl && !state.summaryObserver && typeof global.MutationObserver === 'function') {
      state.summaryObserver = new global.MutationObserver(function () {
        rebuildToc();
      });
      state.summaryObserver.observe(summaryEl, { childList: true });
    }

    var modal = document.getElementById('modal');
    if (modal && !state.modalObserver && typeof global.MutationObserver === 'function') {
      state.modalObserver = new global.MutationObserver(function () {
        var isActive = modal.classList.contains('active');
        if (isActive) {
          syncStickyHeaderHeight();
          scheduleScrollSync();
        } else if (state.isFocusMode) {
          toggleFocusMode(false);
        }
      });
      state.modalObserver.observe(modal, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
  }

  function onGlobalKeyDown(event) {
    var modal = document.getElementById('modal');
    if (!modal || !modal.classList.contains('active')) return;

    // Không can thiệp khi hộp thoại Sử Quan Ảo đang mở chồng phía trên
    var suQuanOverlay = document.getElementById('dcls-su-quan-modal-overlay');
    if (suQuanOverlay && suQuanOverlay.classList.contains('open')) {
      if (event.key === 'Escape' && typeof global.dongModalSuQuanAo === 'function') {
        event.preventDefault();
        global.dongModalSuQuanAo();
      }
      return;
    }

    var target = event.target;
    var tag = target && target.tagName ? target.tagName.toLowerCase() : '';
    var isEditable =
      tag === 'input' ||
      tag === 'textarea' ||
      tag === 'select' ||
      Boolean(target && target.isContentEditable);

    if (event.key === 'Escape') {
      event.preventDefault();
      if (state.isFocusMode) {
        toggleFocusMode(false);
      } else if (typeof global.closeModal === 'function') {
        global.closeModal();
      } else {
        modal.classList.remove('active');
      }
      return;
    }

    if (isEditable) return;

    // Phím F: Bật / tắt chế độ Toàn màn hình (Focus Mode)
    if (
      (event.key === 'f' || event.key === 'F') &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      toggleFocusMode();
      return;
    }

    // Tổ hợp Alt + (+ / - / 0): Điều chỉnh nhanh cỡ chữ học thuật
    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      if (event.key === '=' || event.key === '+') {
        event.preventDefault();
        adjustFontStep(1);
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        adjustFontStep(-1);
      } else if (event.key === '0') {
        event.preventDefault();
        resetFontStep();
      }
    }
  }

  function init() {
    var ok = enhanceModalStructure();
    if (!ok) return;

    hookLessonLifecycle();

    // Nếu tại thời điểm nạp mô-đun đã có bài học được render sẵn, dựng ngay Quick TOC
    var summaryEl = document.getElementById('summary');
    if (summaryEl && summaryEl.children.length > 0) {
      rebuildToc();
    }

    if (!document.documentElement.dataset.dclsTtcReaderKeys) {
      document.documentElement.dataset.dclsTtcReaderKeys = 'true';
      document.addEventListener('keydown', onGlobalKeyDown);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Đảm bảo bọc hàm openLesson/closeModal kể cả khi tệp JS này được nhúng trong <head> trước inline script
  global.addEventListener('load', function () {
    enhanceModalStructure();
    hookLessonLifecycle();
  });

  global.DclsTangThuReader = {
    __initialized: true,
    __agent: 'A22',
    __taskRange: 'T0442-T0462',
    init: init,
    toggleFocusMode: toggleFocusMode,
    setFontStep: setFontStep,
    adjustFontStep: adjustFontStep,
    resetFontStep: resetFontStep,
    rebuildToc: rebuildToc,
    askSuQuanAboutCurrentLesson: askSuQuanAboutCurrentLesson,
    syncProgress: syncProgressAndSpy
  };
})(typeof window !== 'undefined' ? window : this);
