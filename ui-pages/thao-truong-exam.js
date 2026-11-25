/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE EXAM ROOM CONTROLLER
 * File        : ui-pages/thao-truong-exam.js
 * Agent       : A25 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division    : Mục Chính 3 — Quản lý bởi Tổng Công Trình Sư LEAD-03
 * Task Range  : T0505-T0525
 * Description : Bộ điều khiển bổ trợ không xâm lấn (non-invasive enhancement)
 *               cho Phòng Thi Khảo Thí (#screen-exam) & Hộp Thoại Xác Nhận
 *               Nộp Bài (#confirm-modal / #modal-audit-box) tại thao-truong.html:
 *                 1. Thanh điều chỉnh cỡ chữ câu hỏi & tư liệu (A- / 100% / A+)
 *                    lưu trữ localStorage, chuẩn ARIA Toolbar + Roving Tabindex
 *                    fallback cho trình duyệt chưa hỗ trợ focusgroup.
 *                 2. Đồng bộ class .option-btn trên .opt-card, thuộc tính
 *                    aria-pressed cho phương án Phần I & thanh gạt Đúng/Sai
 *                    Phần II, cùng hỗ trợ chọn đáp án bằng phím Enter / Space.
 *                 3. Nâng cấp #confirm-modal (role="dialog", aria-modal="true",
 *                    bẫy Tab chuẩn WCAG 2.2) và bảng kiểm duyệt #modal-audit-box
 *                    tương tác nhảy thẳng tới từng câu/ý chưa làm.
 *                 4. BẢO TOÀN TUYỆT ĐỐI 100% mọi ID, class, biến trạng thái và
 *                    hàm chấm điểm phục vụ tests/check_thao_truong_submission.py.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // Khóa chống khởi chạy trùng lặp (Idempotent Singleton Guard)
  if (window.__DCLS_THAO_TRUONG_EXAM_BOOTED__) {
    return;
  }
  window.__DCLS_THAO_TRUONG_EXAM_BOOTED__ = true;

  var FONT_STORAGE_KEY = 'dcls_exam_font_step';
  var FONT_STEPS = [
    { step: -1, scale: 0.92, pct: '92%', label: 'Thu gọn (92%)' },
    { step: 0, scale: 1.0, pct: '100%', label: 'Mặc định (100%)' },
    { step: 1, scale: 1.1, pct: '110%', label: 'Thoáng vừa (110%)' },
    { step: 2, scale: 1.2, pct: '120%', label: 'Cỡ lớn đọc tư liệu (120%)' },
    { step: 3, scale: 1.32, pct: '132%', label: 'Cỡ đại chống mỏi mắt (132%)' }
  ];
  var MIN_STEP = -1;
  var MAX_STEP = 3;

  var currentFontStep = docBuocCoChuDaLuu();
  var lastModalTrigger = null;
  var hooksInstalled = false;

  function byId(id) {
    return document.getElementById(id);
  }

  function docBuocCoChuDaLuu() {
    try {
      var raw = window.localStorage.getItem(FONT_STORAGE_KEY);
      if (raw === null) return 0;
      var parsed = parseInt(raw, 10);
      if (Number.isFinite(parsed) && parsed >= MIN_STEP && parsed <= MAX_STEP) {
        return parsed;
      }
    } catch (_) {
      // Bỏ qua an toàn trong chế độ ẩn danh khóa localStorage
    }
    return 0;
  }

  function luuBuocCoChu(step) {
    try {
      window.localStorage.setItem(FONT_STORAGE_KEY, String(step));
    } catch (_) {}
  }

  function layCauHinhBuoc(step) {
    for (var i = 0; i < FONT_STEPS.length; i += 1) {
      if (FONT_STEPS[i].step === step) {
        return FONT_STEPS[i];
      }
    }
    return FONT_STEPS[1];
  }

  /**
   * 1. Áp dụng tỷ lệ cỡ chữ lên #screen-exam & cập nhật trạng thái thanh công cụ
   */
  function apDungCoChuPhongThi(step, announce) {
    var clamped = Math.max(MIN_STEP, Math.min(MAX_STEP, step));
    currentFontStep = clamped;
    var cfg = layCauHinhBuoc(clamped);

    var screenExam = byId('screen-exam');
    if (screenExam) {
      screenExam.style.setProperty('--dcls-exam-font-scale', String(cfg.scale));
      screenExam.setAttribute('data-exam-font-step', String(clamped));
    }

    var atMin = clamped <= MIN_STEP;
    var atMax = clamped >= MAX_STEP;
    var isDefault = clamped === 0;

    var decBtns = document.querySelectorAll('[data-exam-font-action="dec"]');
    var incBtns = document.querySelectorAll('[data-exam-font-action="inc"]');
    var resetBtns = document.querySelectorAll('[data-exam-font-action="reset"]');
    var valueEls = document.querySelectorAll('.dcls-exam-font-value');

    decBtns.forEach(function (btn) {
      btn.setAttribute('aria-disabled', atMin ? 'true' : 'false');
    });
    incBtns.forEach(function (btn) {
      btn.setAttribute('aria-disabled', atMax ? 'true' : 'false');
    });
    resetBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', isDefault ? 'true' : 'false');
      btn.title = isDefault
        ? 'Cỡ chữ mặc định 100%'
        : 'Đang dùng ' + cfg.label + ' — Nhấn để đặt lại 100%';
    });
    valueEls.forEach(function (el) {
      el.textContent = cfg.pct;
    });

    if (announce) {
      luuBuocCoChu(clamped);
      var liveEl = byId('dcls-exam-font-live');
      if (liveEl) {
        liveEl.textContent = 'Cỡ chữ phòng thi: ' + cfg.label;
      }
    }
  }

  /**
   * Cài đặt Roving Tabindex dự phòng khi trình duyệt chưa hỗ trợ thuộc tính focusgroup
   * (Tuân thủ đúng đặc tả Modern Web Guidance: toolbar.md)
   */
  function caiDatRovingTabindexToolbar(toolbarEl) {
    if (!toolbarEl || toolbarEl._dclsToolbarWired) return;
    toolbarEl._dclsToolbarWired = true;

    if ('focusGroup' in HTMLElement.prototype) {
      return;
    }

    var items = Array.prototype.slice.call(
      toolbarEl.querySelectorAll('button.dcls-exam-font-btn')
    );
    if (items.length === 0) return;

    items.forEach(function (btn, idx) {
      btn.tabIndex = idx === 0 ? 0 : -1;
    });

    toolbarEl.addEventListener('focusin', function (e) {
      var target = e.target;
      if (items.indexOf(target) !== -1) {
        items.forEach(function (btn) {
          btn.tabIndex = btn === target ? 0 : -1;
        });
      }
    });

    toolbarEl.addEventListener('keydown', function (e) {
      var activeIdx = items.indexOf(document.activeElement);
      if (activeIdx === -1) return;

      var rtl = window.getComputedStyle(toolbarEl).direction === 'rtl';
      var nextIdx = -1;

      if (e.key === 'ArrowRight') {
        nextIdx = (activeIdx + (rtl ? -1 : 1) + items.length) % items.length;
      } else if (e.key === 'ArrowLeft') {
        nextIdx = (activeIdx + (rtl ? 1 : -1) + items.length) % items.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = items.length - 1;
      }

      if (nextIdx !== -1) {
        e.preventDefault();
        items[nextIdx].focus();
      }
    });
  }

  function taoCumNutCoChuHtml(prefixId) {
    return (
      '<span class="dcls-exam-font-label">Cỡ chữ:</span>' +
      '<div class="dcls-exam-font-group" role="group" aria-label="Tùy chỉnh kích thước chữ">' +
        '<button type="button" class="dcls-exam-font-btn" id="' + prefixId + '-dec" ' +
          'data-exam-font-action="dec" aria-label="Giảm cỡ chữ câu hỏi" title="Giảm cỡ chữ (Alt + -)">A−</button>' +
        '<button type="button" class="dcls-exam-font-btn dcls-exam-font-btn--reset" id="' + prefixId + '-reset" ' +
          'data-exam-font-action="reset" aria-pressed="true" aria-label="Đặt lại cỡ chữ mặc định 100%">' +
          '<span class="dcls-exam-font-value"' + (prefixId === 'btn-exam-font' ? ' id="exam-font-scale-label"' : '') + '>100%</span>' +
        '</button>' +
        '<button type="button" class="dcls-exam-font-btn" id="' + prefixId + '-inc" ' +
          'data-exam-font-action="inc" aria-label="Tăng cỡ chữ câu hỏi" title="Tăng cỡ chữ (Alt + +)">A+</button>' +
      '</div>'
    );
  }

  function ganSuKienThanhCoChu(toolbarEl) {
    if (!toolbarEl || toolbarEl._dclsClickBound) return;
    toolbarEl._dclsClickBound = true;

    toolbarEl.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-exam-font-action]') : null;
      if (!btn) return;
      if (btn.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        return;
      }
      var action = btn.getAttribute('data-exam-font-action');
      if (action === 'dec') {
        apDungCoChuPhongThi(currentFontStep - 1, true);
      } else if (action === 'inc') {
        apDungCoChuPhongThi(currentFontStep + 1, true);
      } else if (action === 'reset') {
        apDungCoChuPhongThi(0, true);
      }
    });

    caiDatRovingTabindexToolbar(toolbarEl);
  }

  /**
   * Khởi tạo thanh điều chỉnh cỡ chữ câu hỏi (A- / 100% / A+) tại đầu đề thi
   * và thanh truy cập nhanh đồng bộ trong cột chỉ mục bên phải (#exam-sticky-sidebar)
   */
  function khoiTaoThanhDieuChinhCoChu() {
    var screenExam = byId('screen-exam');
    if (!screenExam) return;

    // 1. Vùng thông báo trạng thái cho trình đọc màn hình (đặt ngoài role="toolbar")
    if (!byId('dcls-exam-font-live')) {
      var liveRegion = document.createElement('p');
      liveRegion.id = 'dcls-exam-font-live';
      liveRegion.className = 'dcls-sr-only';
      liveRegion.setAttribute('role', 'status');
      liveRegion.setAttribute('aria-live', 'polite');
      screenExam.appendChild(liveRegion);
    }

    // 2. Thanh công cụ chính ngay trong .paper-header
    var paperHeader = screenExam.querySelector('.paper-header');
    if (paperHeader && !byId('dcls-exam-font-toolbar')) {
      var metaRow = paperHeader.querySelector('.paper-meta-row');
      var wrapperRow = paperHeader.querySelector('.dcls-paper-meta-toolbar-row');

      if (!wrapperRow && metaRow && metaRow.parentNode === paperHeader) {
        wrapperRow = document.createElement('div');
        wrapperRow.className = 'dcls-paper-meta-toolbar-row';
        paperHeader.insertBefore(wrapperRow, metaRow);
        wrapperRow.appendChild(metaRow);
      }

      var mainToolbar = document.createElement('div');
      mainToolbar.id = 'dcls-exam-font-toolbar';
      mainToolbar.className = 'dcls-exam-font-toolbar';
      mainToolbar.setAttribute('role', 'toolbar');
      mainToolbar.setAttribute('focusgroup', 'toolbar wrap');
      mainToolbar.setAttribute('aria-label', 'Điều chỉnh cỡ chữ câu hỏi và tư liệu');
      mainToolbar.setAttribute('aria-controls', 'screen-exam');
      mainToolbar.innerHTML = taoCumNutCoChuHtml('btn-exam-font');

      if (wrapperRow) {
        wrapperRow.appendChild(mainToolbar);
      } else {
        paperHeader.appendChild(mainToolbar);
      }
      ganSuKienThanhCoChu(mainToolbar);
    }

    // 3. Thanh đồng bộ trong #exam-sticky-sidebar (tiện bấm suốt 50 phút cuộn bài & trong Drawer Mobile)
    var sidebar = byId('exam-sticky-sidebar');
    if (sidebar && !byId('dcls-sidebar-font-toolbar')) {
      var sidebarToolbar = document.createElement('div');
      sidebarToolbar.id = 'dcls-sidebar-font-toolbar';
      sidebarToolbar.className = 'dcls-exam-font-toolbar dcls-exam-font-toolbar--sidebar';
      sidebarToolbar.setAttribute('role', 'toolbar');
      sidebarToolbar.setAttribute('focusgroup', 'toolbar wrap');
      sidebarToolbar.setAttribute('aria-label', 'Điều chỉnh nhanh cỡ chữ phòng thi');
      sidebarToolbar.innerHTML = taoCumNutCoChuHtml('btn-sidebar-font');

      var progressBox = sidebar.querySelector('.progress-box');
      if (progressBox && progressBox.parentNode === sidebar) {
        sidebar.insertBefore(sidebarToolbar, progressBox);
      } else {
        sidebar.appendChild(sidebarToolbar);
      }
      ganSuKienThanhCoChu(sidebarToolbar);
    }

    apDungCoChuPhongThi(currentFontStep, false);
  }

  /**
   * 2. Đồng bộ class .option-btn, phân loại .question-card--part1/part2 & ARIA states
   */
  function dongBoTheCauHoiVaPhuongAn() {
    var p1List = byId('part1-questions-list');
    if (p1List) {
      var p1Cards = p1List.querySelectorAll('.question-card');
      p1Cards.forEach(function (card) {
        card.classList.add('question-card--part1');
      });

      var optCards = p1List.querySelectorAll('.opt-card');
      optCards.forEach(function (opt) {
        if (!opt.classList.contains('option-btn')) {
          opt.classList.add('option-btn');
        }
        opt.setAttribute('aria-pressed', opt.classList.contains('selected') ? 'true' : 'false');
      });
    }

    var p2List = byId('part2-questions-list');
    if (p2List) {
      var p2Cards = p2List.querySelectorAll('.question-card');
      p2Cards.forEach(function (card) {
        card.classList.add('question-card--part2');
      });

      var trueBtns = p2List.querySelectorAll('.segmented-btn.btn-true');
      trueBtns.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.classList.contains('active-true') ? 'true' : 'false');
      });

      var falseBtns = p2List.querySelectorAll('.segmented-btn.btn-false');
      falseBtns.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.classList.contains('active-false') ? 'true' : 'false');
      });
    }

    var sidebar = byId('exam-sticky-sidebar');
    if (sidebar) {
      var dots = sidebar.querySelectorAll('.palette-dot');
      dots.forEach(function (dot) {
        if (!dot.hasAttribute('role')) {
          dot.setAttribute('role', 'button');
        }
        if (!dot.hasAttribute('tabindex')) {
          dot.setAttribute('tabindex', '0');
        }
      });
    }
  }

  /**
   * 3. Hỗ trợ bàn phím cho .opt-card / .option-btn, .palette-dot & phím tắt cỡ chữ
   */
  function ganBoLangNgheBanPhimPhongThi() {
    var screenExam = byId('screen-exam');
    if (!screenExam || screenExam._dclsKeyListenerAttached) return;
    screenExam._dclsKeyListenerAttached = true;

    screenExam.addEventListener('keydown', function (e) {
      var target = e.target;
      if (!target) return;

      // Kích hoạt chọn phương án hoặc chấm chỉ mục bằng Enter / Space
      if (e.key === 'Enter' || e.key === ' ') {
        var optCard = target.closest ? target.closest('.opt-card[role="button"], .palette-dot[role="button"]') : null;
        if (optCard && target === optCard) {
          e.preventDefault();
          optCard.click();
          return;
        }
      }

      // Phím tắt nhanh tăng/giảm cỡ chữ: Alt + (+/=), Alt + (-), Alt + 0
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        var tag = (target.tagName || '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          apDungCoChuPhongThi(currentFontStep + 1, true);
        } else if (e.key === '-' || e.key === '_') {
          e.preventDefault();
          apDungCoChuPhongThi(currentFontStep - 1, true);
        } else if (e.key === '0') {
          e.preventDefault();
          apDungCoChuPhongThi(0, true);
        }
      }
    });
  }

  /**
   * 4. Nâng cấp ngữ nghĩa & giao diện Bảng Kiểm Duyệt Bài Làm (#confirm-modal & #modal-audit-box)
   *    Thu thập trạng thái trực tiếp từ DOM để hoàn toàn không dùng eval, an toàn CSP 100%.
   */
  function chuanHoaAriaConfirmModal() {
    var modal = byId('confirm-modal');
    if (!modal) return;

    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    var titleEl = modal.querySelector('.modal-title');
    if (titleEl) {
      if (!titleEl.id) {
        titleEl.id = 'dcls-confirm-modal-title';
      }
      modal.setAttribute('aria-labelledby', titleEl.id);
    }

    if (byId('modal-time-left')) {
      modal.setAttribute('aria-describedby', 'modal-time-left');
    }

    if (!modal._dclsAuditClickBound) {
      modal._dclsAuditClickBound = true;

      // Bấm vào chip câu chưa làm -> đóng modal & cuộn mượt thẳng đến câu/mệnh đề đó
      modal.addEventListener('click', function (e) {
        var chip = e.target && e.target.closest ? e.target.closest('.dcls-audit-chip[data-target-card]') : null;
        if (!chip) return;
        e.preventDefault();
        var cardId = chip.getAttribute('data-target-card');
        var rowId = chip.getAttribute('data-target-row') || '';
        nhayDenCauChuaLam(cardId, rowId);
      });

      // Bẫy phím Tab bên trong hộp thoại xác nhận khi đang mở
      modal.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab' || !modal.classList.contains('active')) return;
        var box = modal.querySelector('.confirmation-box');
        if (!box) return;
        var focusables = Array.prototype.slice.call(
          box.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
        ).filter(function (el) {
          return el.offsetWidth > 0 || el.offsetHeight > 0;
        });
        if (focusables.length === 0) return;

        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    }
  }

  function nhayDenCauChuaLam(cardId, rowId) {
    if (typeof window.closeConfirmModal === 'function') {
      window.closeConfirmModal();
    } else {
      var modal = byId('confirm-modal');
      if (modal) modal.classList.remove('active');
    }

    if (cardId) {
      if (typeof window.scrollToQuestion === 'function') {
        window.scrollToQuestion(cardId);
      } else {
        var cardEl = byId(cardId);
        if (cardEl) cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (typeof window.highlightQuestionCard === 'function') {
        window.highlightQuestionCard(cardId);
      }
    }

    if (rowId) {
      var rowEl = byId(rowId);
      if (rowEl) {
        rowEl.style.boxShadow = '0 0 0 2px var(--exam-gold, #D4AF37)';
        setTimeout(function () {
          rowEl.style.boxShadow = '';
        }, 2000);
      }
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function nangCapNoiDungAuditModal() {
    try {
      var auditBox = byId('modal-audit-box');
      if (!auditBox) return;

      var p1Cards = document.querySelectorAll('#part1-questions-list .question-card');
      var p2Cards = document.querySelectorAll('#part2-questions-list .question-card');
      var p3Cards = document.querySelectorAll('#section-essays-wrapper:not([style*="display: none"]):not([style*="display:none"]) #part3-questions-list .essay-card');

      var p1Total = p1Cards.length;
      var p1Done = 0;
      var missingItems = [];

      p1Cards.forEach(function (card, idx) {
        var hasSelected = Boolean(card.querySelector('.opt-card.selected, .option-btn.selected'));
        if (hasSelected) {
          p1Done += 1;
        } else {
          missingItems.push({
            label: 'Câu ' + (idx + 1),
            detail: 'Câu ' + (idx + 1) + ' (Trắc nghiệm)',
            cardId: card.id || ('q-card-p1-' + idx),
            rowId: ''
          });
        }
      });

      var p2StmtTotal = 0;
      var p2StmtDone = 0;
      p2Cards.forEach(function (card, pIdx) {
        var rows = card.querySelectorAll('.statement-row');
        rows.forEach(function (row) {
          p2StmtTotal += 1;
          var isAnswered = row.classList.contains('answered-true') || row.classList.contains('answered-false');
          if (isAnswered) {
            p2StmtDone += 1;
          } else {
            var letterEl = row.querySelector('.stmt-letter');
            var rawLetter = letterEl ? letterEl.textContent.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() : '';
            missingItems.push({
              label: 'Đoạn ' + (pIdx + 1) + ' · Ý ' + (rawLetter || '?'),
              detail: 'Ý ' + (rawLetter || '?') + ' - Đoạn ' + (pIdx + 1) + ' (Đúng/Sai)',
              cardId: card.id || ('q-card-p2-' + pIdx),
              rowId: row.id || ''
            });
          }
        });
      });

      var p3Total = p3Cards.length;
      var p3Done = 0;
      p3Cards.forEach(function (card, eIdx) {
        var ta = card.querySelector('textarea.essay-textarea');
        var hasText = Boolean(ta && ta.value && ta.value.trim().length > 0);
        if (hasText) {
          p3Done += 1;
        } else {
          missingItems.push({
            label: 'Tự luận ' + (eIdx + 1),
            detail: 'Câu ' + (eIdx + 1) + ' (Tự luận)',
            cardId: card.id || ('q-card-p3-' + eIdx),
            rowId: ''
          });
        }
      });

      var totalUnits = p1Total + p2StmtTotal + (p1Total + p2StmtTotal === 0 ? p3Total : 0);
      var doneUnits = p1Done + p2StmtDone + (p1Total + p2StmtTotal === 0 ? p3Done : 0);
      var pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 100;

      var statsCardsHtml = '';
      if (p1Total > 0) {
        statsCardsHtml +=
          '<div class="dcls-audit-stat-card">' +
            '<span class="dcls-audit-stat-label">Phần I · Trắc nghiệm</span>' +
            '<span class="dcls-audit-stat-val">' + p1Done + '/' + p1Total + ' câu</span>' +
          '</div>';
      }
      if (p2StmtTotal > 0) {
        statsCardsHtml +=
          '<div class="dcls-audit-stat-card">' +
            '<span class="dcls-audit-stat-label">Phần II · Đúng/Sai</span>' +
            '<span class="dcls-audit-stat-val">' + p2StmtDone + '/' + p2StmtTotal + ' ý</span>' +
          '</div>';
      }
      if (p3Total > 0) {
        statsCardsHtml +=
          '<div class="dcls-audit-stat-card">' +
            '<span class="dcls-audit-stat-label">Phần III · Tự luận</span>' +
            '<span class="dcls-audit-stat-val">' + p3Done + '/' + p3Total + ' câu</span>' +
          '</div>';
      }
      statsCardsHtml +=
        '<div class="dcls-audit-stat-card">' +
          '<span class="dcls-audit-stat-label">Tiến độ hoàn thành</span>' +
          '<span class="dcls-audit-stat-val">' + pct + '%</span>' +
        '</div>';

      var progressHtml =
        '<div class="dcls-audit-stats-grid">' + statsCardsHtml + '</div>' +
        '<div class="dcls-audit-progress-track" aria-hidden="true">' +
          '<div class="dcls-audit-progress-fill" style="width: ' + pct + '%;"></div>' +
        '</div>';

      if (missingItems.length === 0) {
        auditBox.innerHTML =
          progressHtml +
          '<div class="dcls-audit-banner dcls-audit-banner--complete">' +
            '<div class="dcls-audit-banner-title">✅ Toàn bộ bài khảo thí đã hoàn thành 100%!</div>' +
            '<div>Bạn đã trả lời đầy đủ tất cả câu hỏi và mệnh đề tư liệu. Sẵn sàng nộp bài để chấm điểm và đối chiếu lời giải lịch sử chuyên sâu.</div>' +
          '</div>';
      } else {
        var chipsHtml = missingItems.map(function (item) {
          return (
            '<button type="button" class="dcls-audit-chip" ' +
              'data-target-card="' + escapeHtml(item.cardId) + '" ' +
              'data-target-row="' + escapeHtml(item.rowId) + '" ' +
              'title="Nhảy ngay tới ' + escapeHtml(item.detail) + '">' +
              '<span>•</span><span>' + escapeHtml(item.label) + '</span>' +
            '</button>'
          );
        }).join('');

        auditBox.innerHTML =
          progressHtml +
          '<div class="dcls-audit-banner dcls-audit-banner--warning">' +
            '<div class="dcls-audit-banner-title">⚠️ Còn ' + missingItems.length + ' câu / mệnh đề chưa lựa chọn!</div>' +
            '<div>Nộp bài ngay lúc này sẽ không có điểm ở các mục bỏ trống. Nhấn trực tiếp vào từng mục bên dưới để chuyển nhanh tới vị trí cần làm:</div>' +
          '</div>' +
          '<div class="dcls-audit-missing-heading">Danh mục chưa hoàn thành (' + missingItems.length + '):</div>' +
          '<div class="dcls-audit-missing-grid">' + chipsHtml + '</div>' +
          '<div class="dcls-audit-hint">👉 Hoặc bấm <strong>"Quay Lại Làm Tiếp"</strong> để cuộn tới câu bỏ trống đầu tiên.</div>';
      }
    } catch (err) {
      // Bảo toàn tuyệt đối nội dung gốc của openConfirmModal() nếu có bất kỳ ngoại lệ nào
      console.warn('[Thao Trường Exam A25] Giữ nguyên hộp kiểm duyệt mặc định:', err);
    }
  }

  /**
   * 5. Gắn kết không xâm lấn (Non-invasive Function Wrapping) vào luồng Phòng Thi
   */
  function caiDatHooksPhongThi() {
    if (hooksInstalled) return;

    // Chỉ đánh dấu hoàn tất khi các hàm cốt lõi của thao-truong.html đã sẵn sàng
    if (typeof window.startExam !== 'function' || typeof window.openConfirmModal !== 'function') {
      return;
    }
    hooksInstalled = true;

    // Wrap startExam (dọn sạch toast thành tựu cũ của lượt nộp trước để không che nút Nộp bài)
    if (typeof window.startExam === 'function' && !window.startExam._dclsWrapped) {
      var origStartExam = window.startExam;
      var wrappedStartExam = function () {
        var oldToast = byId('achievement-unlock-toast');
        if (oldToast && oldToast.parentNode) {
          oldToast.parentNode.removeChild(oldToast);
        }
        var res = origStartExam.apply(this, arguments);
        khoiTaoThanhDieuChinhCoChu();
        dongBoTheCauHoiVaPhuongAn();
        return res;
      };
      wrappedStartExam._dclsWrapped = true;
      window.startExam = wrappedStartExam;
    }

    // Wrap renderPart1Continuous
    if (typeof window.renderPart1Continuous === 'function' && !window.renderPart1Continuous._dclsWrapped) {
      var origRenderP1 = window.renderPart1Continuous;
      var wrappedRenderP1 = function () {
        var res = origRenderP1.apply(this, arguments);
        dongBoTheCauHoiVaPhuongAn();
        return res;
      };
      wrappedRenderP1._dclsWrapped = true;
      window.renderPart1Continuous = wrappedRenderP1;
    }

    // Wrap renderPart2Continuous
    if (typeof window.renderPart2Continuous === 'function' && !window.renderPart2Continuous._dclsWrapped) {
      var origRenderP2 = window.renderPart2Continuous;
      var wrappedRenderP2 = function () {
        var res = origRenderP2.apply(this, arguments);
        dongBoTheCauHoiVaPhuongAn();
        return res;
      };
      wrappedRenderP2._dclsWrapped = true;
      window.renderPart2Continuous = wrappedRenderP2;
    }

    // Wrap setupPaletteAndProgress
    if (typeof window.setupPaletteAndProgress === 'function' && !window.setupPaletteAndProgress._dclsWrapped) {
      var origSetupPalette = window.setupPaletteAndProgress;
      var wrappedSetupPalette = function () {
        var res = origSetupPalette.apply(this, arguments);
        dongBoTheCauHoiVaPhuongAn();
        return res;
      };
      wrappedSetupPalette._dclsWrapped = true;
      window.setupPaletteAndProgress = wrappedSetupPalette;
    }

    // Wrap selectP1Option (cập nhật aria-pressed tức thì)
    if (typeof window.selectP1Option === 'function' && !window.selectP1Option._dclsWrapped) {
      var origSelectP1 = window.selectP1Option;
      var wrappedSelectP1 = function (qIdx) {
        var res = origSelectP1.apply(this, arguments);
        var card = byId('q-card-p1-' + qIdx);
        if (card) {
          card.querySelectorAll('.opt-card').forEach(function (opt) {
            opt.setAttribute('aria-pressed', opt.classList.contains('selected') ? 'true' : 'false');
          });
        }
        return res;
      };
      wrappedSelectP1._dclsWrapped = true;
      window.selectP1Option = wrappedSelectP1;
    }

    // Wrap selectP2Statement (cập nhật aria-pressed cho Đúng / Sai tức thì)
    if (typeof window.selectP2Statement === 'function' && !window.selectP2Statement._dclsWrapped) {
      var origSelectP2 = window.selectP2Statement;
      var wrappedSelectP2 = function (passageIdx, letter) {
        var res = origSelectP2.apply(this, arguments);
        var btnTrue = byId('seg-true-' + passageIdx + '-' + letter);
        var btnFalse = byId('seg-false-' + passageIdx + '-' + letter);
        if (btnTrue) btnTrue.setAttribute('aria-pressed', btnTrue.classList.contains('active-true') ? 'true' : 'false');
        if (btnFalse) btnFalse.setAttribute('aria-pressed', btnFalse.classList.contains('active-false') ? 'true' : 'false');
        return res;
      };
      wrappedSelectP2._dclsWrapped = true;
      window.selectP2Statement = wrappedSelectP2;
    }

    // Wrap showScreen (khởi tạo thanh cỡ chữ & đồng bộ khi vào #screen-exam)
    if (typeof window.showScreen === 'function' && !window.showScreen._dclsExamA25Wrapped) {
      var origShowScreen = window.showScreen;
      var wrappedShowScreen = function (screenId) {
        var res = origShowScreen.apply(this, arguments);
        if (screenId === 'screen-exam') {
          khoiTaoThanhDieuChinhCoChu();
          dongBoTheCauHoiVaPhuongAn();
          ganBoLangNgheBanPhimPhongThi();
        }
        return res;
      };
      wrappedShowScreen._dclsExamA25Wrapped = true;
      window.showScreen = wrappedShowScreen;
    }

    // Wrap openConfirmModal & đồng bộ lại .onclick của #btn-sidebar-submit, #btn-bottom-submit
    if (typeof window.openConfirmModal === 'function' && !window.openConfirmModal._dclsWrapped) {
      var origOpenConfirm = window.openConfirmModal;
      var wrappedOpenConfirm = function () {
        if (document.activeElement && document.activeElement !== document.body) {
          lastModalTrigger = document.activeElement;
        }
        var res = origOpenConfirm.apply(this, arguments);
        var modal = byId('confirm-modal');
        if (modal && modal.classList.contains('active')) {
          chuanHoaAriaConfirmModal();
          nangCapNoiDungAuditModal();
        }
        return res;
      };
      wrappedOpenConfirm._dclsWrapped = true;
      window.openConfirmModal = wrappedOpenConfirm;

      var btnSidebarSubmit = byId('btn-sidebar-submit');
      if (btnSidebarSubmit) {
        btnSidebarSubmit.onclick = window.openConfirmModal;
      }
      var btnBottomSubmit = byId('btn-bottom-submit');
      if (btnBottomSubmit) {
        btnBottomSubmit.onclick = window.openConfirmModal;
      }
    }

    // Wrap closeConfirmModal (trả lại tiêu điểm bàn phím mượt mà khi đóng hộp thoại)
    if (typeof window.closeConfirmModal === 'function' && !window.closeConfirmModal._dclsWrapped) {
      var origCloseConfirm = window.closeConfirmModal;
      var wrappedCloseConfirm = function () {
        var res = origCloseConfirm.apply(this, arguments);
        if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
          var triggerToRestore = lastModalTrigger;
          lastModalTrigger = null;
          try {
            if (document.contains(triggerToRestore) && triggerToRestore.offsetWidth > 0) {
              triggerToRestore.focus({ preventScroll: true });
            }
          } catch (_) {}
        }
        return res;
      };
      wrappedCloseConfirm._dclsWrapped = true;
      window.closeConfirmModal = wrappedCloseConfirm;
    }
  }

  function khoiDongModulePhongThi() {
    khoiTaoThanhDieuChinhCoChu();
    chuanHoaAriaConfirmModal();
    ganBoLangNgheBanPhimPhongThi();
    caiDatHooksPhongThi();
    dongBoTheCauHoiVaPhuongAn();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', khoiDongModulePhongThi);
  } else {
    khoiDongModulePhongThi();
  }

  // Dự phòng trường hợp script được nạp trước khối <script> cuối trang nhưng sau DOMContentLoaded
  window.addEventListener('load', khoiDongModulePhongThi, { once: true });

  // Xuất API toàn cục phục vụ kiểm thử & tích hợp LEAD-03
  window.DclsThaoTruongExam = Object.freeze({
    agentId: 'A25',
    taskRange: 'T0505-T0525',
    getFontStep: function () {
      return currentFontStep;
    },
    getFontScale: function () {
      return layCauHinhBuoc(currentFontStep).scale;
    },
    setFontStep: function (step) {
      apDungCoChuPhongThi(Number(step) || 0, true);
    },
    stepFontSize: function (delta) {
      apDungCoChuPhongThi(currentFontStep + (Number(delta) || 0), true);
    },
    resetFontSize: function () {
      apDungCoChuPhongThi(0, true);
    },
    mountFontToolbar: khoiTaoThanhDieuChinhCoChu,
    syncExamEnhancements: dongBoTheCauHoiVaPhuongAn,
    enhanceConfirmModal: nangCapNoiDungAuditModal,
    jumpToMissingItem: nhayDenCauChuaLam
  });
})(window, document);
