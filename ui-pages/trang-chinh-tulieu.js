/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI DESIGN SYSTEM
   File        : ui-pages/trang-chinh-tulieu.js
   Agent       : A18 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
   Division    : Mục Chính 2 — Quản lý bởi Tổng Công Trình Sư LEAD-02
   Task Range  : T0358-T0378
   Scope       : Kho Tư Liệu Gốc — Lưu Trữ Quốc Gia Số (trang-chinh.html)
                 (#tu-lieu-tab-grid, #tu-lieu-tab-namquoc, #tu-lieu-tab-reader,
                  #tu-lieu-tab-chauban, #tu-lieu-tab-bando, #tu-lieu-tab-baicoc,
                  #tu-lieu-tab-ngoc-lu)
   Features    :
     1. Nâng cấp danh mục Lưu Trữ Quốc Gia Số (#tu-lieu-tab-grid) với Mã hồ sơ,
        Ấn chương đỏ, trợ năng bàn phím (role="button", Enter/Space) & ARIA Tabs.
     2. Trình đọc cổ thư sắc phong cho Nam Quốc Sơn Hà & Bình Ngô Đại Cáo:
        chữ cái đầu đoạn Drop-Cap nghệ thuật (.dcls-tl-dropcap), phân nhịp khổ thơ
        thất ngôn tứ tuyệt (.dcls-tl-poem-stanza) và cặp câu đối phú biền ngẫu
        (.dcls-tl-couplet / .dcls-tl-verse-line).
     3. Thanh tiện ích đọc tư liệu nhỏ gọn (.dcls-tulieu-toolbar):
        tăng/giảm/đặt lại cỡ chữ (A− / 100% / A+) đồng bộ lưu localStorage và nút
        Sao chép trích dẫn chuẩn học thuật kèm xác nhận trực tiếp + Toast thông báo.
   ========================================================================== */

(function (global) {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  if (global.__DCLS_TRANG_CHINH_TULIEU_BOOTSTRAPPED__) {
    return;
  }
  global.__DCLS_TRANG_CHINH_TULIEU_BOOTSTRAPPED__ = true;

  /* ------------------------------------------------------------------------
     1. HỒ SƠ ĐỊNH DANH & MẪU TRÍCH DẪN HỌC THUẬT CHUẨN SỬ HỌC / APA 7TH
     ------------------------------------------------------------------------ */
  var STORAGE_KEY_SCALE = 'dcls_tulieu_font_scale';
  var FONT_STEPS = [0.85, 0.92, 1, 1.1, 1.2, 1.3, 1.4];
  var DEFAULT_SCALE = 1;

  var ARCHIVE_DOCS = {
    'tu-lieu-tab-namquoc': {
      key: 'namquoc',
      tabArg: 'namquoc',
      code: 'LTQG-NQ-1077',
      seal: 'THƠ THẦN 1077',
      era: 'Thế kỷ X–XI · 1077',
      readTime: '~6 phút đọc',
      shortTitle: 'Bài thơ thần Nam Quốc Sơn Hà (1077)',
      buildCitation: function (dateStr, urlPart) {
        return (
          'Khuyết danh [Lý Thường Kiệt vận dụng]. (1077). Nam quốc sơn hà [南國山河 — Bản ghi trong Đại Việt sử ký toàn thư, Ngô Sĩ Liên biên soạn năm 1479, Bản kỷ, Quyển III]. ' +
          'Kho Lưu Trữ Quốc Gia Số — Dấu Chân Lịch Sử (Mã hồ sơ: LTQG-NQ-1077). Truy cập ngày ' +
          dateStr +
          urlPart +
          '.'
        );
      }
    },
    'tu-lieu-tab-reader': {
      key: 'binhngo',
      tabArg: 'binhngo',
      code: 'LTQG-BN-1428',
      seal: 'ĐẠI CÁO 1428',
      era: 'Mùa xuân Mậu Thân · 1428',
      readTime: '~8 phút đọc',
      shortTitle: 'Bình Ngô Đại Cáo — Nguyễn Trãi (1428)',
      buildCitation: function (dateStr, urlPart) {
        return (
          'Nguyễn Trãi [Thừa lệnh Lê Thái Tổ]. (1428). Bình Ngô đại cáo [平吳大誥 — Đối chiếu Đại Việt sử ký toàn thư, Bản kỷ thực lục, Quyển X; bản dịch Bùi Văn Nguyên & Trần Trọng Kim]. ' +
          'Kho Lưu Trữ Quốc Gia Số — Dấu Chân Lịch Sử (Mã hồ sơ: LTQG-BN-1428). Truy cập ngày ' +
          dateStr +
          urlPart +
          '.'
        );
      }
    },
    'tu-lieu-tab-chauban': {
      key: 'chauban',
      tabArg: 'chauban',
      code: 'LTQG-CB-1802',
      seal: 'UNESCO 2014',
      era: 'Triều Nguyễn · 1802–1945',
      readTime: '~7 phút đọc',
      shortTitle: 'Châu Bản & Mộc Bản Triều Nguyễn (1802–1945)',
      buildCitation: function (dateStr, urlPart) {
        return (
          'Nội các Triều Nguyễn. (1802–1945). Châu bản triều Nguyễn [阮朝朱本 — Di sản Tư liệu Chương trình Ký ức Thế giới UNESCO 2014, Trung tâm Lưu trữ Quốc gia I bảo quản]. ' +
          'Kho Lưu Trữ Quốc Gia Số — Dấu Chân Lịch Sử (Mã hồ sơ: LTQG-CB-1802). Truy cập ngày ' +
          dateStr +
          urlPart +
          '.'
        );
      }
    },
    'tu-lieu-tab-bando': {
      key: 'bando',
      tabArg: 'bando',
      code: 'LTQG-BD-1838',
      seal: 'QUỐC SỬ QUÁN',
      era: 'Lê Sơ 1490 · Minh Mạng 1838',
      readTime: '~6 phút đọc',
      shortTitle: 'Đại Nam Nhất Thống Toàn Đồ & Bản Đồ Cổ Đại Việt',
      buildCitation: function (dateStr, urlPart) {
        return (
          'Quốc Sử Quán Triều Nguyễn. (1838). Đại Nam nhất thống toàn đồ [大南一統全圖 — Đối chiếu Hồng Đức bản đồ (1490) & An Nam đại quốc họa đồ của J.-L. Taberd (1838)]. ' +
          'Kho Lưu Trữ Quốc Gia Số — Dấu Chân Lịch Sử (Mã hồ sơ: LTQG-BD-1838). Truy cập ngày ' +
          dateStr +
          urlPart +
          '.'
        );
      }
    },
    'tu-lieu-tab-baicoc': {
      key: 'baicoc',
      tabArg: 'baicoc',
      code: 'LTQG-BC-1288',
      seal: 'KHẢO CỔ 1288',
      era: 'Đại thắng Bạch Đằng · 1288',
      readTime: '~6 phút đọc',
      shortTitle: 'Di tích Bãi cọc Bạch Đằng & Cao Quỳ (1288)',
      buildCitation: function (dateStr, urlPart) {
        return (
          'Viện Khảo cổ học Việt Nam & Bảo tàng Hải Phòng. (2019). Hồ sơ khảo cứu di tích Bãi cọc Cao Quỳ – Bạch Đằng (1288) [Báo cáo khai quật khảo cổ học quân sự thời Trần]. ' +
          'Kho Lưu Trữ Quốc Gia Số — Dấu Chân Lịch Sử (Mã hồ sơ: LTQG-BC-1288). Truy cập ngày ' +
          dateStr +
          urlPart +
          '.'
        );
      }
    },
    'tu-lieu-tab-ngoc-lu': {
      key: 'ngoclu',
      tabArg: 'ngoc-lu',
      code: 'LTQG-NL-0250TCN',
      seal: 'BẢO VẬT SỐ 1',
      era: 'Đông Sơn · TK III–II TCN',
      readTime: '~7 phút đọc',
      shortTitle: 'Bảo vật Quốc gia Trống đồng Ngọc Lũ I',
      buildCitation: function (dateStr, urlPart) {
        return (
          'Bảo tàng Lịch sử Quốc gia. (2012). Hồ sơ Bảo vật Quốc gia Trống đồng Ngọc Lũ I [Văn hóa Đông Sơn, thế kỷ III–II TCN; Quyết định số 1426/QĐ-TTg đợt 1]. ' +
          'Kho Lưu Trữ Quốc Gia Số — Dấu Chân Lịch Sử (Mã hồ sơ: LTQG-NL-0250TCN). Truy cập ngày ' +
          dateStr +
          urlPart +
          '.'
        );
      }
    }
  };

  var READER_IDS = Object.keys(ARCHIVE_DOCS);

  var CARD_TAB_LOOKUP = {
    chauban: ARCHIVE_DOCS['tu-lieu-tab-chauban'],
    bando: ARCHIVE_DOCS['tu-lieu-tab-bando'],
    namquoc: ARCHIVE_DOCS['tu-lieu-tab-namquoc'],
    binhngo: ARCHIVE_DOCS['tu-lieu-tab-reader'],
    'ngoc-lu': ARCHIVE_DOCS['tu-lieu-tab-ngoc-lu'],
    ngoclu: ARCHIVE_DOCS['tu-lieu-tab-ngoc-lu'],
    baicoc: ARCHIVE_DOCS['tu-lieu-tab-baicoc']
  };

  /* ------------------------------------------------------------------------
     2. QUẢN LÝ TỶ LỆ CỠ CHỮ VÙNG ĐỌC TƯ LIỆU (A− / 100% / A+) — (T0373–T0374)
     ------------------------------------------------------------------------ */
  function readSavedScale() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY_SCALE);
      if (!raw) return DEFAULT_SCALE;
      var parsed = parseFloat(raw);
      if (!Number.isFinite(parsed)) return DEFAULT_SCALE;
      return clampToStep(parsed);
    } catch (_) {
      return DEFAULT_SCALE;
    }
  }

  function saveScale(scale) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY_SCALE, String(scale));
      }
    } catch (_) {
      /* Bỏ qua an toàn trong chế độ ẩn danh hoặc sandbox chặn storage */
    }
  }

  function clampToStep(val) {
    var best = FONT_STEPS[0];
    var bestDiff = Math.abs(val - best);
    for (var i = 1; i < FONT_STEPS.length; i++) {
      var diff = Math.abs(val - FONT_STEPS[i]);
      if (diff < bestDiff) {
        best = FONT_STEPS[i];
        bestDiff = diff;
      }
    }
    return best;
  }

  var currentScale = readSavedScale();

  function applyScaleToDOM(scale) {
    currentScale = clampToStep(scale);
    var pctText = Math.round(currentScale * 100) + '%';
    var stepIdx = FONT_STEPS.indexOf(currentScale);
    var atMin = stepIdx <= 0;
    var atMax = stepIdx >= FONT_STEPS.length - 1;

    document.documentElement.style.setProperty('--dcls-tl-global-scale', String(currentScale));

    for (var i = 0; i < READER_IDS.length; i++) {
      var readerEl = document.getElementById(READER_IDS[i]);
      if (readerEl) {
        readerEl.style.setProperty('--dcls-tl-scale', String(currentScale));
      }
    }

    var toolbars = document.querySelectorAll('.dcls-tulieu-toolbar');
    toolbars.forEach(function (bar) {
      var decBtn = bar.querySelector('[data-tl-action="font-dec"]');
      var incBtn = bar.querySelector('[data-tl-action="font-inc"]');
      var resetBtn = bar.querySelector('[data-tl-action="font-reset"]');

      if (decBtn) {
        decBtn.disabled = atMin;
      }
      if (incBtn) {
        incBtn.disabled = atMax;
      }
      if (resetBtn) {
        resetBtn.textContent = pctText;
        resetBtn.setAttribute(
          'aria-label',
          'Cỡ chữ vùng đọc hiện tại ' + pctText + ', bấm để đặt lại 100%'
        );
      }
    });
  }

  function adjustFontScale(direction) {
    var idx = FONT_STEPS.indexOf(currentScale);
    if (idx === -1) idx = FONT_STEPS.indexOf(DEFAULT_SCALE);
    var nextIdx = Math.max(0, Math.min(FONT_STEPS.length - 1, idx + direction));
    var nextScale = FONT_STEPS[nextIdx];
    saveScale(nextScale);
    applyScaleToDOM(nextScale);
    announceScreenReader('Đã chỉnh cỡ chữ vùng đọc tư liệu: ' + Math.round(nextScale * 100) + '%');
    return nextScale;
  }

  function resetFontScale() {
    saveScale(DEFAULT_SCALE);
    applyScaleToDOM(DEFAULT_SCALE);
    announceScreenReader('Đã đặt lại cỡ chữ mặc định 100%');
    return DEFAULT_SCALE;
  }

  /* ------------------------------------------------------------------------
     3. HỆ THỐNG THÔNG BÁO TOAST & LIVE ANNOUNCER CHUẨN A11Y — (T0375–T0376)
     Tích hợp ưu tiên window.DclsToast (ui-system/overlays.js) và dự phòng
     Top-Layer popover="manual" tuân thủ persistent-toast-notifications.
     ------------------------------------------------------------------------ */
  var liveAnnouncerEl = null;
  var fallbackRegionEl = null;
  var activeToastRecords = [];
  var lastTriggerEl = null;

  function supportsPopover() {
    return (
      typeof HTMLElement !== 'undefined' &&
      Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover') &&
      typeof HTMLElement.prototype.showPopover === 'function'
    );
  }

  function ensureLiveAnnouncer() {
    if (liveAnnouncerEl && liveAnnouncerEl.isConnected) {
      return liveAnnouncerEl;
    }
    if (!document.body) return null;

    var existing = document.getElementById('dcls-tulieu-live-announcer');
    if (existing) {
      liveAnnouncerEl = existing;
      return liveAnnouncerEl;
    }

    var labelP = document.createElement('p');
    labelP.className = 'dcls-tulieu-sr-live';
    labelP.textContent = 'Thông báo trình đọc màn hình Kho Tư Liệu Gốc';

    var liveDiv = document.createElement('div');
    liveDiv.id = 'dcls-tulieu-live-announcer';
    liveDiv.className = 'dcls-tulieu-sr-live';
    liveDiv.setAttribute('aria-live', 'polite');
    liveDiv.setAttribute('aria-atomic', 'true');

    document.body.appendChild(labelP);
    document.body.appendChild(liveDiv);
    liveAnnouncerEl = liveDiv;
    return liveAnnouncerEl;
  }

  function announceScreenReader(spokenText) {
    var clean = String(spokenText || '').trim();
    if (!clean) return;

    if (typeof document.ariaNotify === 'function') {
      try {
        document.ariaNotify(clean);
        return;
      } catch (_) {}
    }

    var region = ensureLiveAnnouncer();
    if (!region) return;
    region.textContent = '';
    global.requestAnimationFrame(function () {
      if (region) {
        region.textContent = clean;
      }
    });
  }

  function ensureFallbackToastRegion() {
    var modalOverlay = document.getElementById('antique-modal-overlay');
    var canUseTopLayer = supportsPopover();
    var hostParent =
      !canUseTopLayer && modalOverlay && modalOverlay.classList.contains('open')
        ? modalOverlay
        : document.body;

    if (!hostParent) return null;

    if (fallbackRegionEl && fallbackRegionEl.isConnected) {
      if (fallbackRegionEl.parentNode !== hostParent) {
        hostParent.appendChild(fallbackRegionEl);
      }
      return fallbackRegionEl;
    }

    var region = document.createElement('div');
    region.id = 'dcls-tulieu-toast-region';
    region.className = 'dcls-tulieu-toast-region';
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Thông báo Lưu Trữ Quốc Gia Số');

    if (canUseTopLayer) {
      region.setAttribute('popover', 'manual');
    }

    hostParent.appendChild(region);
    fallbackRegionEl = region;
    return fallbackRegionEl;
  }

  function dismissFallbackToast(record, manualClose) {
    if (!record || record.closing) return;
    record.closing = true;
    if (record.timerId) {
      global.clearTimeout(record.timerId);
      record.timerId = 0;
    }

    var hadFocus = record.el.contains(document.activeElement);
    var idx = activeToastRecords.indexOf(record);
    if (idx !== -1) activeToastRecords.splice(idx, 1);

    if (manualClose && hadFocus) {
      if (activeToastRecords.length > 0) {
        var nextClose = activeToastRecords[activeToastRecords.length - 1].el.querySelector(
          '.dcls-tulieu-toast__close'
        );
        if (nextClose) nextClose.focus({ preventScroll: true });
      } else if (lastTriggerEl && lastTriggerEl.isConnected && lastTriggerEl.focus) {
        lastTriggerEl.focus({ preventScroll: true });
      }
    }

    record.el.setAttribute('data-state', 'closing');
    global.setTimeout(function () {
      if (record.el && record.el.parentNode) {
        record.el.parentNode.removeChild(record.el);
      }
      if (fallbackRegionEl && activeToastRecords.length === 0) {
        fallbackRegionEl.classList.remove('is-active');
        if (supportsPopover() && fallbackRegionEl.hasAttribute('popover')) {
          try {
            fallbackRegionEl.hidePopover();
          } catch (_) {}
        }
      }
    }, 220);
  }

  function showTuLieuToast(message, options) {
    var opts = options || {};
    var titleText = opts.title || 'Đã sao chép trích dẫn học thuật';
    var msgText = String(message || '').trim();
    if (!msgText) return;

    if (opts.triggerEl instanceof HTMLElement) {
      lastTriggerEl = opts.triggerEl;
    } else if (document.activeElement instanceof HTMLElement) {
      lastTriggerEl = document.activeElement;
    }

    /* Tuân thủ persistent-toast-notifications: không bắn Toast nền khi đang mở native <dialog:modal>
       vì phần tử ngoài <dialog:modal> bị inert; thay vào đó đọc qua ariaNotify và giữ trạng thái nút. */
    var openModalDialog = document.querySelector('dialog:modal');
    if (openModalDialog) {
      announceScreenReader(titleText + ' — ' + msgText);
      return;
    }

    /* Ưu tiên hệ thống DclsToast toàn cục nếu đã nạp và hỗ trợ Top-Layer Popover */
    if (
      global.DclsToast &&
      typeof global.DclsToast.show === 'function' &&
      supportsPopover()
    ) {
      global.DclsToast.show(msgText, {
        id: 'dcls-tulieu-citation-toast',
        title: titleText,
        type: opts.type || 'gold',
        duration: opts.duration || 3800,
        deferWhileModal: false
      });
      return;
    }

    var region = ensureFallbackToastRegion();
    if (!region) return;

    while (activeToastRecords.length >= 2) {
      dismissFallbackToast(activeToastRecords[0], false);
    }

    var toastEl = document.createElement('div');
    toastEl.className = 'dcls-tulieu-toast';
    toastEl.setAttribute('data-state', 'entering');

    var sealEl = document.createElement('span');
    sealEl.className = 'dcls-tulieu-toast__seal';
    sealEl.setAttribute('aria-hidden', 'true');
    sealEl.textContent = '印';

    var bodyEl = document.createElement('div');
    bodyEl.className = 'dcls-tulieu-toast__body';

    var headingEl = document.createElement('p');
    headingEl.className = 'dcls-tulieu-toast__title';
    headingEl.textContent = titleText;

    var descEl = document.createElement('p');
    descEl.className = 'dcls-tulieu-toast__msg';
    descEl.textContent = msgText;

    bodyEl.appendChild(headingEl);
    bodyEl.appendChild(descEl);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'dcls-tulieu-toast__close';
    closeBtn.setAttribute('aria-label', 'Đóng thông báo');
    closeBtn.textContent = '✕';

    toastEl.appendChild(sealEl);
    toastEl.appendChild(bodyEl);
    toastEl.appendChild(closeBtn);
    region.appendChild(toastEl);

    region.classList.add('is-active');
    if (supportsPopover() && region.hasAttribute('popover')) {
      try {
        if (region.matches(':popover-open')) {
          region.hidePopover();
        }
        region.showPopover();
      } catch (_) {}
    }

    global.requestAnimationFrame(function () {
      toastEl.removeAttribute('data-state');
    });

    announceScreenReader(titleText + ' — ' + msgText);

    var durationMs = opts.duration || 3800;
    var record = {
      el: toastEl,
      remainingMs: durationMs,
      startedAt: performance.now(),
      paused: false,
      hovered: false,
      closing: false,
      timerId: 0
    };

    function scheduleAutoDismiss() {
      if (record.closing || record.paused) return;
      record.startedAt = performance.now();
      record.timerId = global.setTimeout(function () {
        if (record.el.contains(document.activeElement) || record.hovered) {
          record.paused = true;
          return;
        }
        dismissFallbackToast(record, false);
      }, record.remainingMs);
    }

    function pauseDismiss() {
      if (record.paused || record.closing) return;
      record.paused = true;
      var elapsed = performance.now() - record.startedAt;
      record.remainingMs = Math.max(800, record.remainingMs - elapsed);
      if (record.timerId) {
        global.clearTimeout(record.timerId);
        record.timerId = 0;
      }
    }

    function resumeDismiss() {
      if (!record.paused || record.closing) return;
      if (record.hovered || record.el.contains(document.activeElement)) return;
      record.paused = false;
      scheduleAutoDismiss();
    }

    toastEl.addEventListener('pointerenter', function () {
      record.hovered = true;
      pauseDismiss();
    });
    toastEl.addEventListener('pointerleave', function () {
      record.hovered = false;
      resumeDismiss();
    });
    toastEl.addEventListener('focusin', pauseDismiss);
    toastEl.addEventListener('focusout', function () {
      global.setTimeout(resumeDismiss, 20);
    });
    closeBtn.addEventListener('click', function () {
      dismissFallbackToast(record, true);
    });

    activeToastRecords.push(record);
    scheduleAutoDismiss();
  }

  /* ------------------------------------------------------------------------
     4. SAO CHÉP TRÍCH DẪN HỌC THUẬT VÀO CLIPBOARD — (T0375)
     ------------------------------------------------------------------------ */
  function formatCurrentDateVN() {
    var now = new Date();
    var dd = String(now.getDate()).padStart(2, '0');
    var mm = String(now.getMonth() + 1).padStart(2, '0');
    var yyyy = String(now.getFullYear());
    return dd + '/' + mm + '/' + yyyy;
  }

  function getAcademicCitation(readerIdOrKey) {
    var docMeta = ARCHIVE_DOCS[readerIdOrKey] || CARD_TAB_LOOKUP[readerIdOrKey];
    if (!docMeta) {
      docMeta = ARCHIVE_DOCS['tu-lieu-tab-namquoc'];
    }
    var urlPart = '';
    if (global.location && /^https?:/i.test(global.location.protocol)) {
      urlPart = ' từ ' + global.location.origin + global.location.pathname;
    }
    return docMeta.buildCitation(formatCurrentDateVN(), urlPart);
  }

  function copyTextRobust(text) {
    if (
      global.navigator &&
      global.navigator.clipboard &&
      typeof global.navigator.clipboard.writeText === 'function'
    ) {
      return global.navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallbackExecCopy(text);
        }
      );
    }
    return Promise.resolve(fallbackExecCopy(text));
  }

  function fallbackExecCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText =
        'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function handleCopyCitation(readerId, btnEl) {
    var docMeta = ARCHIVE_DOCS[readerId] || ARCHIVE_DOCS['tu-lieu-tab-namquoc'];
    var citationText = getAcademicCitation(readerId);

    copyTextRobust(citationText).then(function (copied) {
      if (btnEl) {
        var labelSpan = btnEl.querySelector('.dcls-tl-cite-btn__text');
        btnEl.setAttribute('data-copied', copied ? 'true' : 'false');
        if (labelSpan) {
          labelSpan.textContent = copied ? 'Đã chép trích dẫn' : 'Sao chép trích dẫn';
        }
        var iconSpan = btnEl.querySelector('.dcls-tl-cite-btn__icon');
        if (iconSpan) {
          iconSpan.textContent = copied ? '✓' : '📋';
        }
        if (btnEl.__resetCopyTimer) {
          global.clearTimeout(btnEl.__resetCopyTimer);
        }
        btnEl.__resetCopyTimer = global.setTimeout(function () {
          btnEl.removeAttribute('data-copied');
          if (labelSpan) labelSpan.textContent = 'Sao chép trích dẫn';
          if (iconSpan) iconSpan.textContent = '📋';
        }, 2800);
      }

      if (copied) {
        showTuLieuToast(
          'Hồ sơ ' + docMeta.code + ' — ' + docMeta.shortTitle + ' (Chuẩn trích dẫn học thuật).',
          {
            title: 'Đã sao chép trích dẫn học thuật',
            type: 'gold',
            triggerEl: btnEl
          }
        );
      } else {
        showTuLieuToast(
          'Trình duyệt hạn chế quyền bộ nhớ tạm. Vui lòng quét chọn văn bản trực tiếp.',
          {
            title: 'Không thể tự động sao chép',
            type: 'warning',
            triggerEl: btnEl
          }
        );
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. NÂNG CẤP CẤU TRÚC DOM KHO TƯ LIỆU GỐC (KHÔNG XUNG ĐỘT) — (T0362–T0374)
     ------------------------------------------------------------------------ */
  function syncAriaTabs(tabsBar) {
    if (!tabsBar) return;
    var btns = tabsBar.querySelectorAll('.modal-tab-btn');
    btns.forEach(function (btn) {
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', btn.classList.contains('active') ? 'true' : 'false');
    });
  }

  function enhanceTuLieuTabsBar(root) {
    var namQuocBtn = (root || document).querySelector('#btn-tab-namquoc');
    if (!namQuocBtn) return;
    var tabsBar = namQuocBtn.closest('.modal-tabs');
    if (!tabsBar) return;

    tabsBar.classList.add('dcls-tulieu-tabs');
    tabsBar.setAttribute('role', 'tablist');
    tabsBar.setAttribute('aria-label', 'Danh mục Kho Tư Liệu Gốc & Bảo Vật Quốc Gia');
    syncAriaTabs(tabsBar);
  }

  function extractCardTabKey(cardEl) {
    var onclickAttr = cardEl.getAttribute('onclick') || '';
    var match = onclickAttr.match(/chuyenTabTuLieu\(\s*['"]([^'"]+)['"]\s*\)/);
    return match ? match[1] : '';
  }

  function enhanceTuLieuGrid(gridEl) {
    if (!gridEl || gridEl.getAttribute('data-dcls-tl-enhanced') === 'true') {
      return;
    }
    gridEl.setAttribute('data-dcls-tl-enhanced', 'true');

    /* Chèn Banner Lưu Trữ Quốc Gia Số đầu danh mục */
    if (!gridEl.querySelector('.dcls-tl-archive-banner')) {
      var banner = document.createElement('div');
      banner.className = 'dcls-tl-archive-banner';
      banner.innerHTML =
        '<div class="dcls-tl-archive-banner__lead">' +
        '<span class="dcls-tl-archive-banner__eyebrow">🏛️ LƯU TRỮ QUỐC GIA SỐ · TÀNG THƯ CÁC ĐẠI VIỆT</span>' +
        '<h3 class="dcls-tl-archive-banner__title"> Sáu Quốc Bảo Thư Tịch, Bản Đồ & Hiện Vật Chủ Quyền Dân Tộc</h3>' +
        '</div>' +
        '<div class="dcls-tl-archive-banner__stats">' +
        '<span class="dcls-tl-stat-chip">06 Hồ Sơ Gốc</span>' +
        '<span class="dcls-tl-stat-chip">02 Tuyên Ngôn Độc Lập</span>' +
        '<span class="dcls-tl-stat-chip">02 Di Sản UNESCO</span>' +
        '</div>';
      gridEl.insertBefore(banner, gridEl.firstChild);
    }

    var cards = gridEl.querySelectorAll('.modal-card');
    cards.forEach(function (card) {
      var tabKey = extractCardTabKey(card);
      var meta = CARD_TAB_LOOKUP[tabKey];
      var titleEl = card.querySelector('.modal-card__title');
      var titleLabel = titleEl ? titleEl.textContent.trim() : 'Hồ sơ tư liệu gốc';

      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', 'Mở hồ sơ lưu trữ: ' + titleLabel);
      if (tabKey) {
        card.setAttribute('data-tl-card-target', tabKey);
      }

      if (meta && !card.querySelector('.dcls-tl-card__meta-top')) {
        var topBar = document.createElement('div');
        topBar.className = 'dcls-tl-card__meta-top';
        topBar.innerHTML =
          '<span class="dcls-tl-card__code">' +
          meta.code +
          '</span>' +
          '<span class="dcls-tl-card__seal">' +
          meta.seal +
          '</span>';
        card.insertBefore(topBar, card.firstChild);
      }

      if (meta && !card.querySelector('.dcls-tl-card__cta')) {
        var ctaBar = document.createElement('div');
        ctaBar.className = 'dcls-tl-card__cta';
        ctaBar.innerHTML =
          '<span>' +
          meta.era +
          ' · ' +
          meta.readTime +
          '</span>' +
          '<span class="dcls-tl-card__cta-arrow" aria-hidden="true">Đọc Sắc Phong →</span>';
        card.appendChild(ctaBar);
      }
    });
  }

  function createReaderToolbar(readerId, docMeta) {
    var pctText = Math.round(currentScale * 100) + '%';
    var stepIdx = FONT_STEPS.indexOf(currentScale);

    var bar = document.createElement('div');
    bar.className = 'dcls-tulieu-toolbar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Tiện ích đọc tư liệu ' + docMeta.shortTitle);
    bar.setAttribute('data-tl-reader-id', readerId);

    bar.innerHTML =
      '<div class="dcls-tl-toolbar__info">' +
      '<span class="dcls-tl-toolbar__code" title="Mã hồ sơ Lưu Trữ Quốc Gia Số">🏛️ ' +
      docMeta.code +
      '</span>' +
      '<span class="dcls-tl-toolbar__reading-meta">' +
      docMeta.era +
      ' · ' +
      docMeta.readTime +
      '</span>' +
      '</div>' +
      '<div class="dcls-tl-toolbar__controls">' +
      '<div class="dcls-tl-font-group" role="group" aria-label="Điều chỉnh cỡ chữ vùng đọc">' +
      '<button type="button" class="dcls-tl-tool-btn" data-tl-action="font-dec" aria-label="Giảm cỡ chữ vùng đọc tư liệu" title="Giảm cỡ chữ (A−)"' +
      (stepIdx <= 0 ? ' disabled' : '') +
      '>A−</button>' +
      '<button type="button" class="dcls-tl-tool-btn dcls-tl-font-readout" data-tl-action="font-reset" aria-label="Cỡ chữ vùng đọc hiện tại ' +
      pctText +
      ', bấm để đặt lại 100%" title="Đặt lại cỡ chữ mặc định (100%)">' +
      pctText +
      '</button>' +
      '<button type="button" class="dcls-tl-tool-btn" data-tl-action="font-inc" aria-label="Tăng cỡ chữ vùng đọc tư liệu" title="Tăng cỡ chữ (A+)"' +
      (stepIdx >= FONT_STEPS.length - 1 ? ' disabled' : '') +
      '>A+</button>' +
      '</div>' +
      '<button type="button" class="dcls-tl-cite-btn" data-tl-action="copy-citation" data-tl-doc="' +
      readerId +
      '" aria-label="Sao chép trích dẫn học thuật của ' +
      docMeta.shortTitle +
      '">' +
      '<span class="dcls-tl-cite-btn__icon" aria-hidden="true">📋</span>' +
      '<span class="dcls-tl-cite-btn__text">Sao chép trích dẫn</span>' +
      '</button>' +
      '</div>';

    return bar;
  }

  /* Chuẩn hóa nhịp câu đối phú biền ngẫu Bình Ngô Đại Cáo thành các cặp vế đăng đối */
  function formatBinhNgoCouplets(readerEl) {
    var excerptTexts = readerEl.querySelectorAll('.binh-ngo-excerpt-text');
    excerptTexts.forEach(function (pEl) {
      if (pEl.getAttribute('data-tl-couplets') === 'true') return;
      pEl.setAttribute('data-tl-couplets', 'true');

      /* Chuẩn hóa thẻ <strong> bao trùm qua <br> để mỗi dòng khép mở hợp lệ */
      var normalizedHtml = pEl.innerHTML.replace(
        /<strong>([\s\S]*?)<\/strong>/gi,
        function (_, inner) {
          return inner
            .split(/<br\s*\/?>/i)
            .map(function (part) {
              return '<strong>' + part.trim() + '</strong>';
            })
            .join('<br>');
        }
      );

      var rawLines = normalizedHtml
        .split(/<br\s*\/?>/i)
        .map(function (line) {
          return line.trim();
        })
        .filter(Boolean);

      if (rawLines.length < 2) return;

      var chunks = [];
      for (var i = 0; i < rawLines.length; i += 2) {
        var lineA = rawLines[i];
        var lineB = rawLines[i + 1];
        if (lineB) {
          chunks.push(
            '<span class="dcls-tl-couplet">' +
              '<span class="dcls-tl-verse-line">' +
              lineA +
              '</span>' +
              '<span class="dcls-tl-verse-line dcls-tl-verse-line--antithesis">' +
              lineB +
              '</span>' +
              '</span>'
          );
        } else {
          chunks.push(
            '<span class="dcls-tl-couplet"><span class="dcls-tl-verse-line">' +
              lineA +
              '</span></span>'
          );
        }
      }
      pEl.innerHTML = chunks.join('');
    });
  }

  function enhanceReaderBox(readerEl) {
    if (!readerEl || readerEl.getAttribute('data-dcls-tl-enhanced') === 'true') {
      return;
    }
    var readerId = readerEl.id;
    var docMeta = ARCHIVE_DOCS[readerId];
    if (!docMeta) return;

    readerEl.setAttribute('data-dcls-tl-enhanced', 'true');
    readerEl.classList.add('dcls-tulieu-reader');
    readerEl.style.setProperty('--dcls-tl-scale', String(currentScale));

    /* 1. Phân loại khối Header Sắc Phong đầu văn bản */
    var firstBlock = readerEl.firstElementChild;
    if (firstBlock && firstBlock.tagName === 'DIV') {
      firstBlock.classList.add('dcls-tl-doc-header');
      var eyebrow = firstBlock.querySelector(':scope > span');
      if (eyebrow) eyebrow.classList.add('dcls-tl-eyebrow');
      var subtitle = firstBlock.querySelector(':scope > p');
      if (subtitle) subtitle.classList.add('dcls-tl-subtitle');
      var metaStrip = firstBlock.querySelector(':scope > div');
      if (metaStrip) metaStrip.classList.add('dcls-tl-meta-strip');
    }

    /* 2. Phân loại khối Footer & các nút điều hướng cuối văn bản */
    var lastBlock = readerEl.lastElementChild;
    if (lastBlock && lastBlock.tagName === 'DIV' && lastBlock.querySelector('button')) {
      lastBlock.classList.add('dcls-tl-footer');
      var footerBtns = lastBlock.querySelectorAll('button');
      footerBtns.forEach(function (b, idx) {
        b.classList.add('dcls-tl-back-btn');
        if (footerBtns.length > 1 && idx === 0) {
          b.classList.add('dcls-tl-back-btn--secondary');
        }
      });
    }

    /* 3. Đồng bộ các hộp Callout, Subnote & Lưới Châu bút đang dùng inline style */
    var innerBoxes = readerEl.querySelectorAll('div[style], p[style]');
    innerBoxes.forEach(function (el) {
      if (
        el.classList.contains('dcls-tl-doc-header') ||
        el.classList.contains('dcls-tl-meta-strip') ||
        el.classList.contains('dcls-tl-footer') ||
        el.classList.contains('so-lua-box') ||
        el.classList.contains('so-lua-desktop-table') ||
        el.classList.contains('binh-ngo-excerpts-box') ||
        el.classList.contains('binh-ngo-excerpt-card') ||
        el.classList.contains('binh-ngo-excerpt-text')
      ) {
        return;
      }

      var rawStyle = (el.getAttribute('style') || '').toLowerCase();
      if (rawStyle.indexOf('display: grid') !== -1 || rawStyle.indexOf('display:grid') !== -1) {
        el.classList.add('dcls-tl-chaubut-grid');
        Array.prototype.forEach.call(el.children, function (cardChild) {
          cardChild.classList.add('dcls-tl-chaubut-card');
        });
        return;
      }

      if (el.classList.contains('dcls-tl-chaubut-card')) {
        return;
      }

      if (
        rawStyle.indexOf('border-left: 2px') !== -1 ||
        rawStyle.indexOf('border-left:2px') !== -1
      ) {
        el.classList.add('dcls-tl-subnote');
      } else if (
        rawStyle.indexOf('background:') !== -1 &&
        (rawStyle.indexOf('border-left') !== -1 || rawStyle.indexOf('border:') !== -1)
      ) {
        el.classList.add('dcls-tl-callout');
      }
    });

    /* 4. Định dạng khổ thơ dịch thất ngôn tứ tuyệt trong Nam Quốc Sơn Hà */
    if (readerId === 'tu-lieu-tab-namquoc') {
      var verseParas = readerEl.querySelectorAll('ul li p');
      verseParas.forEach(function (p) {
        if (p.querySelector('br')) {
          p.classList.add('dcls-tl-poem-stanza');
        }
      });
    }

    /* 5. Định dạng nhịp câu đối phú biền ngẫu trong Bình Ngô Đại Cáo */
    if (readerId === 'tu-lieu-tab-reader') {
      formatBinhNgoCouplets(readerEl);
    }

    /* 6. Áp dụng chữ cái lớn Drop-Cap nghệ thuật cho đoạn văn mở đầu khảo luận */
    var candidateParas = readerEl.querySelectorAll('p');
    for (var pIdx = 0; pIdx < candidateParas.length; pIdx++) {
      var pNode = candidateParas[pIdx];
      if (
        pNode.classList.contains('dcls-tl-subtitle') ||
        pNode.classList.contains('dcls-tl-callout') ||
        pNode.classList.contains('dcls-tl-poem-stanza') ||
        pNode.classList.contains('binh-ngo-excerpt-text') ||
        pNode.closest('.dcls-tl-callout') ||
        pNode.closest('.so-lua-box') ||
        pNode.closest('.binh-ngo-excerpts-box')
      ) {
        continue;
      }
      if ((pNode.textContent || '').trim().length >= 80) {
        pNode.classList.add('dcls-tl-dropcap');
        break;
      }
    }

    /* 7. Gắn Thanh Tiện Ích Đọc Tư Liệu Nhỏ Gọn (A− / 100% / A+ & Sao chép trích dẫn) */
    if (!readerEl.querySelector('.dcls-tulieu-toolbar')) {
      var toolbar = createReaderToolbar(readerId, docMeta);
      readerEl.insertBefore(toolbar, readerEl.firstChild);
    }
  }

  function enhanceAllTuLieu(root) {
    var scope = root || document;
    enhanceTuLieuTabsBar(scope);

    var gridEl = document.getElementById('tu-lieu-tab-grid');
    if (gridEl) {
      enhanceTuLieuGrid(gridEl);
    }

    for (var i = 0; i < READER_IDS.length; i++) {
      var readerEl = document.getElementById(READER_IDS[i]);
      if (readerEl) {
        enhanceReaderBox(readerEl);
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. ỦY QUYỀN SỰ KIỆN & QUAN SÁT DOM ĐỘNG (#modal-body-content) — (T0377–T0378)
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (event) {
    var target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    var actionBtn = target.closest('[data-tl-action]');
    if (!actionBtn) return;

    var action = actionBtn.getAttribute('data-tl-action');
    if (action === 'font-dec') {
      event.preventDefault();
      adjustFontScale(-1);
    } else if (action === 'font-inc') {
      event.preventDefault();
      adjustFontScale(1);
    } else if (action === 'font-reset') {
      event.preventDefault();
      resetFontScale();
    } else if (action === 'copy-citation') {
      event.preventDefault();
      var docId = actionBtn.getAttribute('data-tl-doc') || 'tu-lieu-tab-namquoc';
      handleCopyCitation(docId, actionBtn);
    }
  });

  /* Hỗ trợ kích hoạt thẻ danh mục #tu-lieu-tab-grid bằng phím Enter / Space */
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    var card = target.closest('#tu-lieu-tab-grid .modal-card[role="button"]');
    if (!card || target !== card) return;

    event.preventDefault();
    var tabTarget = card.getAttribute('data-tl-card-target');
    if (tabTarget && typeof global.chuyenTabTuLieu === 'function') {
      global.chuyenTabTuLieu(tabTarget);
    } else {
      card.click();
    }
  });

  function wrapTuLieuGlobals() {
    if (
      typeof global.chuyenTabTuLieu === 'function' &&
      !global.chuyenTabTuLieu.__dclsTlWrapped
    ) {
      var origChuyenTab = global.chuyenTabTuLieu;
      var wrappedChuyenTab = function () {
        var result = origChuyenTab.apply(this, arguments);
        enhanceAllTuLieu(document);
        var tabsBar = document.querySelector('.modal-tabs.dcls-tulieu-tabs');
        if (tabsBar) syncAriaTabs(tabsBar);
        return result;
      };
      wrappedChuyenTab.__dclsTlWrapped = true;
      global.chuyenTabTuLieu = wrappedChuyenTab;
    }

    if (
      typeof global.moModalDuLieu === 'function' &&
      !global.moModalDuLieu.__dclsTlWrapped
    ) {
      var origMoModal = global.moModalDuLieu;
      var wrappedMoModal = function () {
        var result = origMoModal.apply(this, arguments);
        enhanceAllTuLieu(document);
        return result;
      };
      wrappedMoModal.__dclsTlWrapped = true;
      global.moModalDuLieu = wrappedMoModal;
    }
  }

  var modalBodyObserver = null;
  var isEnhancing = false;

  function attachModalObserver() {
    if (typeof MutationObserver === 'undefined') return;
    var modalBody = document.getElementById('modal-body-content');
    if (!modalBody) return;
    if (modalBodyObserver) return;

    modalBodyObserver = new MutationObserver(function () {
      if (isEnhancing) return;
      if (
        !document.getElementById('tu-lieu-tab-grid') &&
        !document.getElementById('tu-lieu-tab-namquoc')
      ) {
        return;
      }
      isEnhancing = true;
      try {
        enhanceAllTuLieu(modalBody);
      } finally {
        isEnhancing = false;
      }
    });

    modalBodyObserver.observe(modalBody, { childList: true });
  }

  function init() {
    document.documentElement.style.setProperty('--dcls-tl-global-scale', String(currentScale));
    ensureLiveAnnouncer();
    wrapTuLieuGlobals();
    attachModalObserver();
    enhanceAllTuLieu(document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  /* Bọc lại lần nữa sau window.load phòng trường hợp script nội tuyến khai báo sau defer */
  global.addEventListener(
    'load',
    function () {
      wrapTuLieuGlobals();
      attachModalObserver();
      enhanceAllTuLieu(document);
    },
    { once: true }
  );

  /* Xuất API toàn cục phục vụ kiểm thử & tích hợp liên phân khu */
  global.DclsTuLieuArchive = {
    enhanceAll: enhanceAllTuLieu,
    adjustFontScale: adjustFontScale,
    resetFontScale: resetFontScale,
    getFontScale: function () {
      return currentScale;
    },
    getAcademicCitation: getAcademicCitation,
    copyCitation: handleCopyCitation,
    showToast: showTuLieuToast
  };
})(window);
