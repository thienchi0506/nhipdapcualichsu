/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI DESIGN SYSTEM
 * Module:      Sử Quan Ảo Copilot Enhancer (Side-Sheet Dock, Copy & Context Chips)
 * File:        ui-system/su-quan-copilot.js
 * Agent:       A44 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 5 — Quản lý bởi Tổng Công Trình Sư LEAD-05
 * Task Range:  T0904–T0924
 * ============================================================================
 * Nâng cấp trải nghiệm Sử Quan Ảo theo kiến trúc Progressive Enhancement
 * mà KHÔNG chỉnh sửa hay phá vỡ bất kỳ dòng nào của `su-quan-ao.js` gốc:
 * 1. Gắn nút chuyển đổi « Neo cạnh bên ⇄ Giữa màn hình » (#dcls-sq-dock-toggle-btn)
 *    điều khiển lớp `.is-docked-right` trên `#dcls-su-quan-modal-overlay`, lưu nhớ
 *    trạng thái người dùng và đồng bộ `aria-modal` / `aria-pressed`.
 * 2. Tự động gắn nút « Sao chép câu trả lời » (.dcls-sq-copy-btn) vào mọi phản hồi
 *    của Sử Quan theo chuẩn Invoker Commands (`command="--copy"` + `commandfor`)
 *    kèm live-region `role="status"` đặt ngoài nút, chống lặp thông báo VoiceOver
 *    và hỗ trợ Clipboard fallback an toàn.
 * 3. Hệ thống gợi ý Chip câu hỏi thông minh (#dcls-sq-chips-bar) nhận diện tự động
 *    ngữ cảnh trang đang mở (Tàng Thư Các + bài học đang xem, Thao Trường + Khiên
 *    chống gian lận phòng thi, Quần Anh Hội, Bảo Tàng 3D, Sa Bàn Bạch Đằng / Như Nguyệt,
 *    Phòng Chiếu Video...).
 * 4. Hoàn thiện A11y WCAG 2.2: kích hoạt Enter/Space trên `#dcls-su-quan-float-btn`,
 *    đóng bằng phím Escape, hoàn trả tiêu điểm (focus return) về đúng nút kích hoạt,
 *    và chuẩn hóa tương phản bộ đếm ký tự `#dcls-sq-char-counter`.
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || typeof document === 'undefined') {
    return;
  }

  if (global.__DCLS_SU_QUAN_COPILOT_BOOTED__) {
    return;
  }
  global.__DCLS_SU_QUAN_COPILOT_BOOTED__ = true;

  var DOCK_STORAGE_KEY = 'dcls_sq_dock_mode_v1';
  var MAX_PROMPT_LENGTH = 1200; // Đồng bộ giới hạn 1200 ký tự của su-quan-ao.js v4.0
  var DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

  var proseSeq = 0;
  var lastTriggerElement = null;
  var lastCopyAnnouncement = '';
  var copyFeedbackTimers = new WeakMap();
  var chatObserver = null;
  var rootObserver = null;

  /* ------------------------------------------------------------------------
     1. BIỂU TƯỢNG VECTOR NÉT MẢNH (TÍCH HỢP DclsIcons NẾU CÓ, DỰ PHÒNG INLINE)
     ------------------------------------------------------------------------ */
  var SVG_DOCK_RIGHT =
    '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
    '<rect x="3" y="4" width="18" height="16" rx="2.5"/>' +
    '<path d="M14.5 4v16"/>' +
    '<path d="M7 9.5l2.5 2.5L7 14.5"/>' +
    '</svg>';

  var SVG_CENTER_MODAL =
    '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
    '<rect x="3" y="4" width="18" height="16" rx="2.5"/>' +
    '<rect x="7" y="8" width="10" height="8" rx="1.2"/>' +
    '</svg>';

  function getCopyIconMarkup() {
    if (global.DclsIcons && typeof global.DclsIcons.svg === 'function') {
      return global.DclsIcons.svg('copy', 14);
    }
    return (
      '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
      '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/>' +
      '<path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>' +
      '</svg>'
    );
  }

  function getCheckIconMarkup() {
    if (global.DclsIcons && typeof global.DclsIcons.svg === 'function') {
      return global.DclsIcons.svg('check-seal', 14);
    }
    return (
      '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
      '<path d="M20 6.5L9.5 17 4.5 12"/>' +
      '</svg>'
    );
  }

  /* ------------------------------------------------------------------------
     2. QUẢN LÝ TRẠNG THÁI CHẾ ĐỘ SIDE-SHEET COPILOT (« NEO CẠNH BÊN ⇄ GIỮA MÀN HÌNH »)
     ------------------------------------------------------------------------ */
  function readSavedDockPreference() {
    try {
      return global.localStorage.getItem(DOCK_STORAGE_KEY) === 'docked-right';
    } catch (_) {
      return false;
    }
  }

  function writeSavedDockPreference(isDocked) {
    try {
      global.localStorage.setItem(DOCK_STORAGE_KEY, isDocked ? 'docked-right' : 'center');
    } catch (_) {}
  }

  function isDesktopViewport() {
    if (typeof global.matchMedia === 'function') {
      return global.matchMedia(DESKTOP_MEDIA_QUERY).matches;
    }
    return (global.innerWidth || 1024) >= 768;
  }

  function syncDockUI(isDocked) {
    var overlay = document.getElementById('dcls-su-quan-modal-overlay');
    if (!overlay) return;

    overlay.classList.toggle('is-docked-right', Boolean(isDocked));

    var modal = overlay.querySelector('.dcls-su-quan-modal');
    if (modal) {
      var nonModalSideSheet = Boolean(isDocked) && isDesktopViewport();
      modal.setAttribute('aria-modal', nonModalSideSheet ? 'false' : 'true');
    }

    var dockBtn = document.getElementById('dcls-sq-dock-toggle-btn');
    if (dockBtn) {
      dockBtn.setAttribute('aria-pressed', isDocked ? 'true' : 'false');
      dockBtn.setAttribute('data-dock-state', isDocked ? 'docked-right' : 'center');
      dockBtn.setAttribute(
        'title',
        isDocked
          ? 'Đang neo cạnh bên phải — Bấm để đưa về Giữa màn hình (Alt+D)'
          : 'Neo gọn bên mép phải màn hình để vừa đọc bài vừa đối chiếu (Alt+D)'
      );
      var iconSpan = dockBtn.querySelector('.dcls-sq-dock-icon');
      var labelSpan = dockBtn.querySelector('.dcls-sq-dock-label');
      if (iconSpan) {
        iconSpan.innerHTML = isDocked ? SVG_CENTER_MODAL : SVG_DOCK_RIGHT;
      }
      if (labelSpan) {
        labelSpan.textContent = isDocked ? 'Giữa màn hình' : 'Neo cạnh bên';
      }
    }

    if (global.DclsDock && typeof global.DclsDock.scheduleSync === 'function') {
      global.DclsDock.scheduleSync();
    }
  }

  function setDockMode(modeOrBoolean) {
    var shouldDock =
      modeOrBoolean === true ||
      modeOrBoolean === 'right' ||
      modeOrBoolean === 'docked-right';
    writeSavedDockPreference(shouldDock);
    syncDockUI(shouldDock);
    try {
      global.dispatchEvent(
        new CustomEvent('dcls-su-quan-dock-change', {
          detail: { docked: shouldDock }
        })
      );
    } catch (_) {}
    return shouldDock;
  }

  function toggleDockMode() {
    var overlay = document.getElementById('dcls-su-quan-modal-overlay');
    var currentlyDocked = overlay
      ? overlay.classList.contains('is-docked-right')
      : readSavedDockPreference();
    return setDockMode(!currentlyDocked);
  }

  function mountHeaderDockToggle(overlay) {
    if (!overlay) return;
    var header = overlay.querySelector('.dcls-sq-header');
    if (!header || document.getElementById('dcls-sq-dock-toggle-btn')) return;

    var closeBtn = header.querySelector('.dcls-sq-close-btn');
    var actionsWrap = header.querySelector('.dcls-sq-header-actions');
    if (!actionsWrap) {
      actionsWrap = document.createElement('div');
      actionsWrap.className = 'dcls-sq-header-actions';
      if (closeBtn && closeBtn.parentNode === header) {
        header.insertBefore(actionsWrap, closeBtn);
        actionsWrap.appendChild(closeBtn);
      } else {
        header.appendChild(actionsWrap);
      }
    }

    var dockBtn = document.createElement('button');
    dockBtn.type = 'button';
    dockBtn.id = 'dcls-sq-dock-toggle-btn';
    dockBtn.className = 'dcls-sq-dock-btn';
    dockBtn.setAttribute('aria-pressed', 'false');
    dockBtn.innerHTML =
      '<span class="dcls-sq-dock-icon" aria-hidden="true">' +
      SVG_DOCK_RIGHT +
      '</span>' +
      '<span class="dcls-sq-dock-label">Neo cạnh bên</span>';

    dockBtn.addEventListener('click', function () {
      toggleDockMode();
    });

    actionsWrap.insertBefore(dockBtn, actionsWrap.firstChild);
    syncDockUI(readSavedDockPreference());
  }

  /* ------------------------------------------------------------------------
     3. NÚT « SAO CHÉP CÂU TRẢ LỜI » CHUẨN INVOKER COMMANDS & ACCESSIBLE LIVE REGION
     ------------------------------------------------------------------------ */
  function legacyClipboardCopy(text) {
    var previousFocus = document.activeElement;
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0;pointer-events:none;';
    document.body.appendChild(field);
    field.select();
    try {
      return document.execCommand('copy');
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
    var tip = button.nextElementSibling;
    var iconEl = button.querySelector('.dcls-sq-copy-icon');
    var prevTimer = copyFeedbackTimers.get(button);
    if (prevTimer) {
      global.clearTimeout(prevTimer);
    }

    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    if (tip) tip.textContent = '';

    // Khởi động lại chuyển động phản hồi mượt mà khi bấm liên tiếp
    void button.offsetWidth;

    var message = ok ? 'Đã sao chép' : 'Không thể chép';
    // Chống lỗi VoiceOver bỏ qua thông báo trùng lặp liên tiếp trên cùng live-region
    if (message === lastCopyAnnouncement) {
      message += '\u00A0';
    }
    lastCopyAnnouncement = message;

    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    if (iconEl) {
      iconEl.innerHTML = ok ? getCheckIconMarkup() : getCopyIconMarkup();
    }

    if (tip) {
      global.requestAnimationFrame(function () {
        tip.textContent = message;
      });
    }

    var timerId = global.setTimeout(function () {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (iconEl) {
        iconEl.innerHTML = getCopyIconMarkup();
      }
      if (tip) {
        tip.textContent = '';
      }
    }, 2200);

    copyFeedbackTimers.set(button, timerId);
  }

  function extractAnswerCopyText(targetEl) {
    if (!targetEl) return '';
    var proseText = (targetEl.innerText || targetEl.textContent || '').trim();
    if (!proseText) return '';

    var bubble = targetEl.closest('.dcls-sq-msg-bubble');
    if (bubble) {
      var sourceEl = bubble.querySelector('.dcls-sq-msg-source');
      if (sourceEl) {
        var srcText = (sourceEl.innerText || sourceEl.textContent || '').trim();
        if (srcText) {
          return proseText + '\n— ' + srcText;
        }
      }
    }
    return proseText;
  }

  async function executeCopyCommand(button, targetEl) {
    if (!button || !targetEl) return;
    var text = extractAnswerCopyText(targetEl);
    if (!text) return;

    var hasUserActivation =
      !global.navigator ||
      !global.navigator.userActivation ||
      Boolean(global.navigator.userActivation.isActive);

    try {
      if (
        hasUserActivation &&
        global.navigator &&
        global.navigator.clipboard &&
        typeof global.navigator.clipboard.writeText === 'function'
      ) {
        await Promise.race([
          global.navigator.clipboard.writeText(text),
          new Promise(function (_, reject) {
            global.setTimeout(function () {
              reject(new Error('Clipboard timeout'));
            }, 500);
          })
        ]);
      } else if (!legacyClipboardCopy(text)) {
        throw new Error('Clipboard unavailable');
      }
      reportCopyFeedback(button, true);
    } catch (_) {
      if (legacyClipboardCopy(text)) {
        reportCopyFeedback(button, true);
      } else {
        reportCopyFeedback(button, false);
      }
    }
  }

  function registerCopyCommandDelegation() {
    // Chỉ đăng ký đúng 1 luồng sự kiện (Invoker CommandEvent hoặc Click Fallback) để không chép kép.
    // Lưu ý: .dcls-su-quan-modal có onclick="event.stopPropagation()" nên cả 2 nhánh đều nghe ở pha capture.
    if ('CommandEvent' in global && 'commandForElement' in HTMLButtonElement.prototype) {
      document.addEventListener(
        'command',
        function (event) {
          if (
            event &&
            typeof event.command === 'string' &&
            event.command === '--copy' &&
            event.source &&
            event.source.classList &&
            event.source.classList.contains('dcls-sq-copy-btn')
          ) {
            executeCopyCommand(event.source, event.target);
          }
        },
        true
      );
    } else {
      document.addEventListener(
        'click',
        function (event) {
          if (event.defaultPrevented || !(event.target instanceof Element)) return;
          var button = event.target.closest('button.dcls-sq-copy-btn[command="--copy"]');
          if (!button) return;
          var targetId = button.getAttribute('commandfor');
          var targetEl = targetId ? document.getElementById(targetId) : null;
          if (targetEl) {
            executeCopyCommand(button, targetEl);
          }
        },
        true
      );
    }
  }

  function ensureProseContainer(bubble) {
    if (!bubble) return null;
    var existing = bubble.querySelector('.dcls-sq-prose');
    if (existing && existing.id) return existing;

    proseSeq += 1;
    var proseId = 'dcls-sq-ans-prose-' + proseSeq;

    // Tin nhắn động từ su-quan-ao.js đặt văn bản ở thẻ <div> con đầu tiên
    var firstDiv = null;
    for (var i = 0; i < bubble.children.length; i += 1) {
      var child = bubble.children[i];
      if (
        child.tagName === 'DIV' &&
        !child.classList.contains('dcls-sq-msg-source') &&
        !child.classList.contains('dcls-sq-actions-row')
      ) {
        firstDiv = child;
        break;
      }
    }

    if (firstDiv) {
      if (!firstDiv.id) firstDiv.id = proseId;
      firstDiv.classList.add('dcls-sq-prose');
      return firstDiv;
    }

    // Tin nhắn chào mừng ban đầu gồm các thẻ <p> trực tiếp
    var paragraphs = [];
    for (var j = 0; j < bubble.children.length; j += 1) {
      var node = bubble.children[j];
      if (
        !node.classList.contains('dcls-sq-msg-source') &&
        !node.classList.contains('dcls-sq-actions-row')
      ) {
        paragraphs.push(node);
      }
    }

    if (!paragraphs.length) return null;

    var wrapper = document.createElement('div');
    wrapper.id = proseId;
    wrapper.className = 'dcls-sq-prose';
    bubble.insertBefore(wrapper, paragraphs[0]);
    for (var k = 0; k < paragraphs.length; k += 1) {
      wrapper.appendChild(paragraphs[k]);
    }
    return wrapper;
  }

  function enhanceAssistantMessage(msgEl) {
    if (!msgEl || !(msgEl instanceof Element)) return;
    if (!msgEl.classList.contains('assistant')) return;
    if (msgEl.id && msgEl.id.indexOf('typing-') === 0) return;
    if (msgEl.querySelector('.dcls-sq-typing')) return;
    if (msgEl.querySelector('.dcls-sq-copy-btn')) return;

    var bubble = msgEl.querySelector('.dcls-sq-msg-bubble');
    if (!bubble) return;

    var proseEl = ensureProseContainer(bubble);
    if (!proseEl || !proseEl.id) return;

    var actionsRow = bubble.querySelector('.dcls-sq-actions-row');
    if (!actionsRow) {
      actionsRow = document.createElement('div');
      actionsRow.className = 'dcls-sq-actions-row';
      bubble.appendChild(actionsRow);
    }

    var copyWrap = document.createElement('span');
    copyWrap.className = 'dcls-sq-copy-wrap';

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'dcls-sq-copy-btn';
    copyBtn.setAttribute('command', '--copy');
    copyBtn.setAttribute('commandfor', proseEl.id);
    copyBtn.innerHTML =
      '<span class="dcls-sq-copy-icon" aria-hidden="true">' +
      getCopyIconMarkup() +
      '</span>' +
      '<span class="dcls-sq-copy-label">Sao chép câu trả lời</span>';

    var liveTip = document.createElement('span');
    liveTip.className = 'dcls-sq-copy-tip';
    liveTip.setAttribute('role', 'status');

    copyWrap.appendChild(copyBtn);
    copyWrap.appendChild(liveTip);
    actionsRow.appendChild(copyWrap);
  }

  function enhanceAllAssistantMessages(chatBody) {
    if (!chatBody) return;
    var items = chatBody.querySelectorAll('.dcls-sq-msg.assistant');
    for (var i = 0; i < items.length; i += 1) {
      enhanceAssistantMessage(items[i]);
    }
  }

  function observeChatBody(chatBody) {
    if (!chatBody) return;
    enhanceAllAssistantMessages(chatBody);

    if (typeof MutationObserver !== 'function') return;
    if (chatObserver) {
      chatObserver.disconnect();
    }
    chatObserver = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i += 1) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j += 1) {
          var node = added[j];
          if (node instanceof Element) {
            if (node.matches('.dcls-sq-msg.assistant')) {
              enhanceAssistantMessage(node);
            } else {
              enhanceAllAssistantMessages(node);
            }
          }
        }
      }
    });
    chatObserver.observe(chatBody, { childList: true });
  }

  /* ------------------------------------------------------------------------
     4. GỢI Ý CHIP CÂU HỎI THÔNG MINH THEO NGỮ CẢNH TRANG ĐANG MỞ
     ------------------------------------------------------------------------ */
  function clampPrompt(text) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= MAX_PROMPT_LENGTH) return clean;
    return clean.slice(0, MAX_PROMPT_LENGTH - 1).trim() + '…';
  }

  function readVisibleText(id) {
    var el = document.getElementById(id);
    if (!el) return '';
    var style = global.getComputedStyle ? global.getComputedStyle(el) : null;
    if (style && (style.display === 'none' || style.visibility === 'hidden')) return '';
    var parentModal = el.closest('.modal, .antique-modal-overlay, [role="dialog"]');
    if (parentModal) {
      var pStyle = global.getComputedStyle ? global.getComputedStyle(parentModal) : null;
      if (
        (pStyle && (pStyle.display === 'none' || pStyle.visibility === 'hidden' || parseFloat(pStyle.opacity || '1') < 0.05)) &&
        !parentModal.classList.contains('open') &&
        !parentModal.classList.contains('active') &&
        !parentModal.hasAttribute('open')
      ) {
        return '';
      }
    }
    return (el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function isExamActivelyRunning() {
    if (typeof global.isExamRunning === 'boolean' && global.isExamRunning) {
      return true;
    }
    var screenExam = document.getElementById('screen-exam');
    if (screenExam && screenExam.classList.contains('active')) {
      var summary = document.getElementById('result-summary-box');
      var sumStyle = summary && global.getComputedStyle ? global.getComputedStyle(summary) : null;
      if (!summary || summary.style.display === 'none' || (sumStyle && sumStyle.display === 'none')) {
        return true;
      }
    }
    var testScreen = document.getElementById('test-screen');
    if (testScreen && testScreen.style.display !== 'none') {
      return true;
    }
    return false;
  }

  function resolvePageContextChips() {
    var pathname = ((global.location && global.location.pathname) || '').toLowerCase();

    // 1. Tàng Thư Các (tang-thu-cac.html)
    if (pathname.indexOf('tang-thu-cac') !== -1 || document.getElementById('topics')) {
      var openLessonTitle = readVisibleText('modal-title');
      var activeGradeTab = document.querySelector('.grade-tabs .tab.active');
      var gradeLabel = activeGradeTab
        ? (activeGradeTab.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 18)
        : 'Tàng Thư Các';

      var ttcChips = [];
      if (openLessonTitle) {
        var shortTitle = openLessonTitle.length > 30 ? openLessonTitle.slice(0, 28) + '…' : openLessonTitle;
        ttcChips.push({
          label: '📖 Trọng tâm: ' + shortTitle,
          prompt: clampPrompt('Tóm tắt bối cảnh, ý nghĩa lịch sử và mẹo ghi nhớ nhanh bài: ' + openLessonTitle)
        });
      }
      ttcChips.push(
        {
          label: '🛡️ Phòng tuyến Như Nguyệt 1077',
          prompt: 'Bối cảnh phòng tuyến sông Như Nguyệt năm 1077 và giá trị bài thơ Nam quốc sơn hà?'
        },
        {
          label: '🌊 Ba lần thắng Bạch Đằng',
          prompt: 'Điểm đặc sắc của ba chiến thắng trên sông Bạch Đằng năm 938, 981 và 1288?'
        },
        {
          label: '🧠 Mẹo nhớ 4 mốc vàng THPT',
          prompt: 'Mẹo ghi nhớ 4 mốc lịch sử lớn: 1930, 1945, 1954, 1975?'
        }
      );
      return {
        tag: '📜 ' + (openLessonTitle ? 'Đang đọc bài' : gradeLabel || 'Tàng Thư Các'),
        chips: ttcChips
      };
    }

    // 2. Thao Trường Khảo Thí & Đấu Trí (thao-truong.html)
    if (pathname.indexOf('thao-truong') !== -1 || document.getElementById('screen-catalog')) {
      if (isExamActivelyRunning()) {
        // Khi đang làm bài thi: chỉ gợi ý phương pháp tư duy hợp lệ, tuyệt đối không vi phạm quy chế thi
        return {
          tag: '🛡️ Phương pháp Khảo thí',
          chips: [
            {
              label: '🧭 Nguyên nhân sâu xa vs Duyên cớ',
              prompt: 'Mẹo ghi nhớ cách phân biệt nguyên nhân sâu xa và duyên cớ trực tiếp trong Lịch sử?'
            },
            {
              label: '🧠 Công thức 4 mốc 30-45-54-75',
              prompt: 'Mẹo ghi nhớ 4 mốc lịch sử lớn: 1930, 1945, 1954, 1975?'
            },
            {
              label: '⚖️ Cách hệ thống hóa chiến dịch',
              prompt: 'Cách ghi nhớ nhanh bối cảnh, diễn biến chính và ý nghĩa lịch sử của một chiến dịch?'
            }
          ]
        };
      }

      var screenExam = document.getElementById('screen-exam');
      var summaryBox = document.getElementById('result-summary-box');
      if (screenExam && screenExam.classList.contains('active') && summaryBox && summaryBox.style.display !== 'none') {
        var examTitle = (document.getElementById('active-exam-title')?.textContent || '').replace(/\s+/g, ' ').trim();
        var reviewChips = [];
        if (examTitle) {
          var shortExam = examTitle.length > 28 ? examTitle.slice(0, 26) + '…' : examTitle;
          reviewChips.push({
            label: '📊 Ôn sâu: ' + shortExam,
            prompt: clampPrompt('Hệ thống hóa kiến thức cốt lõi và mẹo ghi nhớ chuyên đề: ' + examTitle)
          });
        }
        reviewChips.push(
          {
            label: '⭐ Chiến dịch Điện Biên Phủ 1954',
            prompt: 'Vì sao quyết định chuyển sang Đánh chắc tiến chắc tại Điện Biên Phủ năm 1954 mang tính lịch sử?'
          },
          {
            label: '⚠️ Bẫy niên đại Tuyên ngôn Độc lập',
            prompt: 'Tuyên ngôn Độc lập được đọc năm 1945 hay 1954 và ý nghĩa lịch sử là gì?'
          },
          {
            label: '🧠 Mẹo nhớ nhanh niên đại',
            prompt: 'Mẹo ghi nhớ 4 mốc lịch sử lớn: 1930, 1945, 1954, 1975?'
          }
        );
        return {
          tag: '🎯 Hậu kiểm Đề thi',
          chips: reviewChips
        };
      }

      return {
        tag: '⚔️ Thao Trường Ôn Luyện',
        chips: [
          {
            label: '🎯 Mẹo bắt bẫy Đúng/Sai THPT',
            prompt: 'Mẹo bắt bẫy câu hỏi Đúng/Sai 4 mệnh đề môn Lịch sử THPT và 4 mốc vàng 1930, 1945, 1954, 1975?'
          },
          {
            label: '⭐ Điện Biên Phủ 1954',
            prompt: 'Ý nghĩa lịch sử của Chiến dịch Điện Biên Phủ năm 1954 và phương châm Đánh chắc tiến chắc?'
          },
          {
            label: '⚠️ Bẫy sai tiền đề Ngô Quyền',
            prompt: 'Ngô Quyền đánh quân Thanh trên sông nào?'
          },
          {
            label: '⚠️ Bẫy sai tiền đề Lam Sơn',
            prompt: 'Lý Thường Kiệt tham gia khởi nghĩa Lam Sơn chống quân Minh có đúng sự thật không?'
          }
        ]
      };
    }

    // 3. Quần Anh Hội — Diễn đàn Học thuật (quan-anh-hoi.html)
    if (pathname.indexOf('quan-anh-hoi') !== -1 || document.querySelector('.qah-header, #forum-hero-canvas')) {
      return {
        tag: '🏛️ Luận bàn Quần Anh',
        chips: [
          {
            label: '👑 Khảo cứu 18 đời Hùng Vương',
            prompt: 'Con số 18 đời Hùng Vương dưới góc nhìn sử học và văn hóa cổ được hiểu như thế nào?'
          },
          {
            label: '🏹 Truyền thuyết vs Khảo cổ Cổ Loa',
            prompt: 'Nỏ thần An Dương Vương tại Cổ Loa là truyền thuyết hay có cơ sở khảo cổ học?'
          },
          {
            label: '📜 Văn bản học Nam Quốc Sơn Hà',
            prompt: 'Bối cảnh ra đời và giá trị tâm lý chiến của bài thơ Nam quốc sơn hà bên sông Như Nguyệt?'
          },
          {
            label: '🪵 Khảo cổ bãi cọc Bạch Đằng',
            prompt: 'Phát hiện khảo cổ bãi cọc Cao Quỳ và Yên Giang làm sáng tỏ điều gì về trận Bạch Đằng 1288?'
          }
        ]
      };
    }

    // 4. Sa Bàn Phòng Tuyến Như Nguyệt (sa-ban-nhu-nguyet.html)
    if (pathname.indexOf('nhu-nguyet') !== -1) {
      return {
        tag: '🛡️ Sa Bàn Như Nguyệt',
        chips: [
          {
            label: '🛡️ Địa thế phòng tuyến Như Nguyệt',
            prompt: 'Vì sao Lý Thường Kiệt chọn sông Như Nguyệt xây dựng phòng tuyến chống quân Tống năm 1077?'
          },
          {
            label: '📜 Hào khí Nam Quốc Sơn Hà',
            prompt: 'Bài thơ Nam quốc sơn hà có vai trò gì trong trận quyết chiến trên sông Như Nguyệt?'
          },
          {
            label: '⚠️ Đối chiếu Lý Thường Kiệt',
            prompt: 'Lý Thường Kiệt đánh quân Minh ở Lam Sơn hay đánh quân Tống bên sông Như Nguyệt?'
          }
        ]
      };
    }

    // 5. Sa Bàn Bạch Đằng 2D / 3D / Chiến dịch 938 (sa-ban.html, sa-ban-3d.html, game-bach-dang-938)
    if (pathname.indexOf('sa-ban') !== -1 || pathname.indexOf('bach-dang') !== -1) {
      return {
        tag: '🌊 Sa Bàn Bạch Đằng',
        chips: [
          {
            label: '🌊 Chiến thuật thủy triều 938',
            prompt: 'Bối cảnh trận Bạch Đằng năm 938 và cách Ngô Quyền lợi dụng thủy triều có điểm gì đặc biệt?'
          },
          {
            label: '🪵 Bãi cọc Cao Quỳ & Yên Giang',
            prompt: 'Bằng chứng khảo cổ các bãi cọc Bạch Đằng năm 938 và 1288 cho thấy nghệ thuật quân sự gì?'
          },
          {
            label: '⚠️ Kiểm chứng đối phương năm 938',
            prompt: 'Ngô Quyền đánh quân Thanh trên sông nào?'
          },
          {
            label: '⚔️ Hào khí Đông A năm 1288',
            prompt: 'Trần Hưng Đạo đã tiêu diệt thủy binh Nguyên Mông trên sông Bạch Đằng năm 1288 như thế nào?'
          }
        ]
      };
    }

    // 6. Trận Đồ Nhập Vai & Sảnh Game Chiến Thuật (tran-do-nhap-vai.html, sanh-game.html)
    if (pathname.indexOf('tran-do') !== -1 || pathname.indexOf('sanh-game') !== -1) {
      return {
        tag: '⚔️ Binh Thư Đại Việt',
        chips: [
          {
            label: '🌊 Thủy chiến Bạch Đằng 938',
            prompt: 'Bối cảnh trận Bạch Đằng năm 938 có điểm gì đặc biệt?'
          },
          {
            label: '🏹 Kỹ thuật quân sự Cổ Loa',
            prompt: 'Nỏ thần An Dương Vương là truyền thuyết hay có thật?'
          },
          {
            label: '🛡️ Phòng tuyến Như Nguyệt 1077',
            prompt: 'Nghệ thuật quân sự của Lý Thường Kiệt tại phòng tuyến sông Như Nguyệt năm 1077?'
          },
          {
            label: '⭐ Chiến lược Điện Biên Phủ 1954',
            prompt: 'Ý nghĩa quyết định chuyển sang Đánh chắc tiến chắc tại chiến dịch Điện Biên Phủ năm 1954?'
          }
        ]
      };
    }

    // 7. Phòng Chiếu Tư Liệu Lịch Sử (video-phat.html)
    if (pathname.indexOf('video-phat') !== -1 || document.getElementById('video-display-title')) {
      var videoTitle = readVisibleText('video-display-title');
      var videoChips = [];
      if (videoTitle && videoTitle.indexOf('Đang tải') === -1) {
        var shortVideo = videoTitle.length > 30 ? videoTitle.slice(0, 28) + '…' : videoTitle;
        videoChips.push({
          label: '🎬 Bối cảnh: ' + shortVideo,
          prompt: clampPrompt('Giải thích bối cảnh lịch sử và các mốc cần nhớ liên quan tới tư liệu: ' + videoTitle)
        });
      }
      videoChips.push(
        {
          label: '⭐ Điện Biên Phủ 1954',
          prompt: 'Diễn biến cốt lõi và ý nghĩa Chiến dịch Điện Biên Phủ năm 1954?'
        },
        {
          label: '🌊 Đại thắng Bạch Đằng',
          prompt: 'Bối cảnh trận Bạch Đằng năm 938 có điểm gì đặc biệt?'
        },
        {
          label: '🧠 Mẹo nhớ 4 mốc vàng',
          prompt: 'Mẹo ghi nhớ 4 mốc lịch sử lớn: 1930, 1945, 1954, 1975?'
        }
      );
      return {
        tag: '🎬 Tư liệu Lịch sử',
        chips: videoChips
      };
    }

    // 8. Sảnh Chính & Bảo Tàng Cổ Vật 3D (trang-chinh.html)
    if (pathname.indexOf('trang-chinh') !== -1 || document.querySelector('.museum-vitrine-card')) {
      var artifactTitle = readVisibleText('antique-modal-title');
      var homeChips = [];
      if (artifactTitle) {
        var shortArtifact = artifactTitle.length > 28 ? artifactTitle.slice(0, 26) + '…' : artifactTitle;
        homeChips.push({
          label: '🏺 Khảo cổ: ' + shortArtifact,
          prompt: clampPrompt('Giá trị lịch sử, niên đại và ý nghĩa văn hóa của bảo vật: ' + artifactTitle)
        });
      }
      homeChips.push(
        {
          label: '👑 Tra cứu 172 Anh hùng',
          prompt: 'Cuộc đời, sự nghiệp và các fact thú vị về Anh hùng phi công Nguyễn Văn Bảy và Đô đốc Bùi Thị Xuân?'
        },
        {
          label: '👑 18 đời Hùng Vương & Văn Lang',
          prompt: 'Khảo cứu về 18 đời Hùng Vương và nền văn minh Đông Sơn thời Văn Lang?'
        },
        {
          label: '🏹 Mũi tên đồng Cổ Loa',
          prompt: 'Nỏ thần An Dương Vương là truyền thuyết hay có thật?'
        },
        {
          label: '🌊 Bạch Đằng Giang 938 & 1288',
          prompt: 'So sánh nghệ thuật quân sự trận Bạch Đằng năm 938 của Ngô Quyền và năm 1288 của Trần Hưng Đạo?'
        },
        {
          label: '⭐ Điện Biên Phủ 1954',
          prompt: 'Ý nghĩa lịch sử của Chiến thắng Điện Biên Phủ năm 1954?'
        }
      );
      return {
        tag: artifactTitle ? '🏺 Bảo Tàng 3D' : '🏛️ Sảnh Chính Đại Việt',
        chips: homeChips
      };
    }

    // 9. Mặc định (index.html, dang-nhap.html, ...)
    return {
      tag: '📜 Gợi ý Khảo cứu',
      chips: [
        {
          label: '🌊 Trận Bạch Đằng 938',
          prompt: 'Bối cảnh trận Bạch Đằng năm 938 có điểm gì đặc biệt?'
        },
        {
          label: '👑 Tra cứu 172 Anh hùng',
          prompt: 'Cuộc đời, sự nghiệp và các fact thú vị về Anh hùng phi công Nguyễn Văn Bảy và Đô đốc Bùi Thị Xuân?'
        },
        {
          label: '🎯 Mẹo bắt bẫy Đúng/Sai THPT',
          prompt: 'Mẹo bắt bẫy câu hỏi Đúng/Sai 4 mệnh đề môn Lịch sử THPT và 4 mốc vàng 1930, 1945, 1954, 1975?'
        },
        {
          label: '⚠️ Thử câu sai tiền đề',
          prompt: 'Ngô Quyền đánh quân Thanh trên sông nào?'
        }
      ]
    };
  }

  function refreshContextualChips() {
    var chipsBar = document.getElementById('dcls-sq-chips-bar');
    if (!chipsBar) return;

    var ctx = resolvePageContextChips();
    var signature = ctx.tag + '||' + ctx.chips.map(function (c) { return c.label; }).join('|');
    if (chipsBar.getAttribute('data-dcls-ctx-sig') === signature) {
      return;
    }
    chipsBar.setAttribute('data-dcls-ctx-sig', signature);

    var frag = document.createDocumentFragment();

    if (ctx.tag) {
      var tagEl = document.createElement('span');
      tagEl.className = 'dcls-sq-context-tag';
      tagEl.setAttribute('aria-hidden', 'true');
      tagEl.textContent = ctx.tag;
      frag.appendChild(tagEl);
    }

    for (var i = 0; i < ctx.chips.length; i += 1) {
      (function (item) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dcls-sq-chip';
        btn.textContent = item.label;
        btn.addEventListener('click', function () {
          if (typeof global.guiCauHoiGoiY === 'function') {
            global.guiCauHoiGoiY(item.prompt);
          }
        });
        frag.appendChild(btn);
      })(ctx.chips[i]);
    }

    chipsBar.replaceChildren(frag);
  }

  /* ------------------------------------------------------------------------
     5. ĐIỀU KHIỂN BÀN PHÍM WCAG 2.2, HOÀN TRẢ FOCUS & CHUẨN HÓA BỘ ĐẾM KÝ TỰ
     ------------------------------------------------------------------------ */
  function enhanceFloatButtonA11y() {
    var floatBtn = document.getElementById('dcls-su-quan-float-btn');
    if (!floatBtn) return;

    floatBtn.setAttribute('aria-controls', 'dcls-su-quan-modal-overlay');
    if (!floatBtn.hasAttribute('aria-expanded')) {
      floatBtn.setAttribute('aria-expanded', 'false');
    }

    // Chỉ gắn keydown Enter/Space thủ công nếu phần tử KHÔNG phải thẻ <button> gốc (tránh kích hoạt kép)
    if (floatBtn.tagName !== 'BUTTON' && !floatBtn.hasAttribute('data-dcls-kbd-ready')) {
      floatBtn.setAttribute('data-dcls-kbd-ready', 'true');
      floatBtn.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          floatBtn.click();
        }
      });
    }
  }

  function isElementVisiblyFocusable(el) {
    if (!el || !(el instanceof HTMLElement) || !el.isConnected) return false;
    var style = global.getComputedStyle ? global.getComputedStyle(el) : null;
    if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
    return el.offsetParent !== null || Boolean(style && style.position === 'fixed');
  }

  function restoreTriggerFocus() {
    var target = lastTriggerElement;
    lastTriggerElement = null;

    if (isElementVisiblyFocusable(target) && typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
      return;
    }

    var floatBtn = document.getElementById('dcls-su-quan-float-btn');
    if (floatBtn && typeof floatBtn.focus === 'function') {
      floatBtn.focus({ preventScroll: true });
    }
  }

  function wrapGlobalSuQuanHooks() {
    if (
      typeof global.moModalSuQuanAo === 'function' &&
      !global.moModalSuQuanAo.__dclsCopilotWrapped
    ) {
      var origOpen = global.moModalSuQuanAo;
      var wrappedOpen = function (explicitTrigger) {
        var active = (explicitTrigger instanceof HTMLElement) ? explicitTrigger : document.activeElement;
        var overlayBefore = document.getElementById('dcls-su-quan-modal-overlay');
        if (
          active instanceof HTMLElement &&
          active !== document.body &&
          (!overlayBefore || !overlayBefore.contains(active))
        ) {
          lastTriggerElement = active;
        }

        var result = origOpen.apply(this, arguments);
        hydrateSuQuanElements();
        refreshContextualChips();
        syncDockUI(readSavedDockPreference());

        var floatBtn = document.getElementById('dcls-su-quan-float-btn');
        if (floatBtn) floatBtn.setAttribute('aria-expanded', 'true');

        return result;
      };
      wrappedOpen.__dclsCopilotWrapped = true;
      global.moModalSuQuanAo = wrappedOpen;
    }

    if (
      typeof global.dongModalSuQuanAo === 'function' &&
      !global.dongModalSuQuanAo.__dclsCopilotWrapped
    ) {
      var origClose = global.dongModalSuQuanAo;
      var wrappedClose = function () {
        var overlay = document.getElementById('dcls-su-quan-modal-overlay');
        var wasOpen = Boolean(overlay && overlay.classList.contains('open'));
        var result = origClose.apply(this, arguments);

        var floatBtn = document.getElementById('dcls-su-quan-float-btn');
        if (floatBtn) floatBtn.setAttribute('aria-expanded', 'false');

        if (wasOpen) {
          restoreTriggerFocus();
        }
        return result;
      };
      wrappedClose.__dclsCopilotWrapped = true;
      global.dongModalSuQuanAo = wrappedClose;
    }

    if (
      typeof global.capNhatBoDemKyTu === 'function' &&
      !global.capNhatBoDemKyTu.__dclsCopilotWrapped
    ) {
      var origCounter = global.capNhatBoDemKyTu;
      var wrappedCounter = function (val) {
        var result = origCounter.apply(this, arguments);
        var counter = document.getElementById('dcls-sq-char-counter');
        if (counter) {
          // Gỡ màu inline cứng nếu có để hệ biến CSS thích ứng cả Sơn Mài & Trúc Thư
          counter.style.removeProperty('color');
          var inputEl = document.getElementById('dcls-sq-input');
          var maxLen = parseInt((inputEl && inputEl.getAttribute('maxlength')) || MAX_PROMPT_LENGTH, 10) || MAX_PROMPT_LENGTH;
          var len = String(val == null ? '' : val).length;
          if (len >= maxLen) {
            counter.setAttribute('data-limit-reached', '');
          } else {
            counter.removeAttribute('data-limit-reached');
          }
        }
        return result;
      };
      wrappedCounter.__dclsCopilotWrapped = true;
      global.capNhatBoDemKyTu = wrappedCounter;
    }
  }

  function registerKeyboardShortcuts() {
    document.addEventListener('keydown', function (event) {
      if (event.defaultPrevented) return;
      var overlay = document.getElementById('dcls-su-quan-modal-overlay');
      if (!overlay || !overlay.classList.contains('open')) return;

      // Phím Escape đóng cửa sổ và hoàn trả focus về nút mở
      if (event.key === 'Escape') {
        if (typeof global.dongModalSuQuanAo === 'function') {
          event.preventDefault();
          global.dongModalSuQuanAo();
        }
        return;
      }

      // Phím tắt Alt+D chuyển nhanh chế độ Neo cạnh bên ⇄ Giữa màn hình trên Desktop
      if (event.altKey && !event.ctrlKey && !event.metaKey && (event.key === 'd' || event.key === 'D')) {
        if (isDesktopViewport()) {
          event.preventDefault();
          toggleDockMode();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. KHỞI TẠO ĐỒNG BỘ & TỰ ĐỘNG HYDRATE KHI DOM SẴN SÀNG
     ------------------------------------------------------------------------ */
  function hydrateSuQuanElements() {
    wrapGlobalSuQuanHooks();
    enhanceFloatButtonA11y();

    var overlay = document.getElementById('dcls-su-quan-modal-overlay');
    if (!overlay) return;

    mountHeaderDockToggle(overlay);
    refreshContextualChips();

    var chatBody = document.getElementById('dcls-sq-chat-body');
    if (chatBody) {
      observeChatBody(chatBody);
    }
  }

  function bootstrap() {
    registerCopyCommandDelegation();
    registerKeyboardShortcuts();
    hydrateSuQuanElements();

    // Theo dõi trường hợp su-quan-ao.js khởi tạo muộn sau su-quan-copilot.js
    if (typeof MutationObserver === 'function' && document.body && !rootObserver) {
      rootObserver = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i += 1) {
          var added = mutations[i].addedNodes;
          for (var j = 0; j < added.length; j += 1) {
            var node = added[j];
            if (
              node instanceof Element &&
              (node.id === 'dcls-su-quan-modal-overlay' ||
                node.id === 'dcls-su-quan-float-btn' ||
                node.querySelector('#dcls-su-quan-modal-overlay, #dcls-su-quan-float-btn'))
            ) {
              hydrateSuQuanElements();
              return;
            }
          }
        }
      });
      rootObserver.observe(document.body, { childList: true });
    }

    if (typeof global.matchMedia === 'function') {
      var mq = global.matchMedia(DESKTOP_MEDIA_QUERY);
      var onViewportChange = function () {
        var overlay = document.getElementById('dcls-su-quan-modal-overlay');
        if (overlay) {
          syncDockUI(overlay.classList.contains('is-docked-right'));
        }
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onViewportChange);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }

  /* Xuất API toàn cục gọn sạch phục vụ tích hợp liên phân khu */
  global.DclsSuQuanCopilot = {
    setDockMode: setDockMode,
    toggleDockMode: toggleDockMode,
    refreshChips: refreshContextualChips,
    hydrate: hydrateSuQuanElements,
    isDockedRight: function () {
      var overlay = document.getElementById('dcls-su-quan-modal-overlay');
      return Boolean(overlay && overlay.classList.contains('is-docked-right'));
    }
  };
})(typeof window !== 'undefined' ? window : this);
