/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI CONTROLLER
 * File:        ui-pages/sa-ban-nhu-nguyet.js
 * Agent ID:    A34 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 4 — Quản lý bởi Tổng Công Trình Sư LEAD-04
 * Task Range:  T0694–T0714
 * Target Page: sa-ban-nhu-nguyet.html (Chiến Dịch Phòng Tuyến Sông Như Nguyệt 1077)
 * Guarantee:   Bảo toàn 100% logic gameState, 5 tình huống chiến tranh, 3 tình
 *              huống hậu chiến, 4 bảo vật, Web Speech API / SiteMusic, SVG
 *              #skyGrad/#riverGrad, #bg-canvas, #mobile-compat-notice,
 *              firebase-config.js, cloudinary-config.js & site-account.js.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // [T0694] Khóa chống khởi tạo trùng lặp (Idempotent Singleton Guard)
  if (window.__DCLS_NHU_NGUYET_UI_BOOTED__) {
    return;
  }
  window.__DCLS_NHU_NGUYET_UI_BOOTED__ = true;

  var THEME_STORAGE_KEY = 'dcls_theme';
  var MODAL_IDS = [
    'outcome-modal',
    'item-drop-popup',
    'modal-leaderboard',
    'modal-vault',
    'modal-stage-locked'
  ];

  var state = {
    stageTemplateNodes: null,
    lastHudValues: {},
    hudDeltaTimers: new WeakMap(),
    modalFocusReturn: new Map(),
    dotsObserver: null,
    choicesObserver: null,
    vnTextObserver: null,
    vaultObserver: null,
    hudObserver: null,
    headerResizeObserver: null
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function cleanStaticInlineStyles(el, props) {
    if (!el || !el.style) return;
    for (var i = 0; i < props.length; i += 1) {
      el.style.removeProperty(props[i]);
    }
  }

  function parseFormattedInt(raw) {
    if (typeof raw !== 'string') return NaN;
    var digits = raw.replace(/[^\d-]/g, '');
    return digits ? parseInt(digits, 10) : NaN;
  }

  function isAnyModalOpen() {
    for (var i = 0; i < MODAL_IDS.length; i += 1) {
      var m = byId(MODAL_IDS[i]);
      if (m && m.classList.contains('open')) return true;
    }
    var mobileNotice = byId('mobile-compat-notice');
    if (mobileNotice && mobileNotice.classList.contains('is-open')) return true;
    if (document.querySelector('dialog[open]')) return true;
    return false;
  }

  function getTopmostOpenModal() {
    var order = [
      'item-drop-popup',
      'outcome-modal',
      'modal-leaderboard',
      'modal-vault',
      'modal-stage-locked'
    ];
    for (var i = 0; i < order.length; i += 1) {
      var el = byId(order[i]);
      if (el && el.classList.contains('open')) return el;
    }
    return null;
  }

  /* ========================================================================
     [T0694, T0696–T0697] THEME BRIDGE & COMMAND BAR (.site-header)
     ======================================================================== */
  function getActiveTheme() {
    if (typeof window.getDclsTheme === 'function') {
      return window.getDclsTheme();
    }
    var rootAttr = document.documentElement.getAttribute('data-theme');
    if (rootAttr === 'truc-thu' || rootAttr === 'light') return 'truc-thu';
    if (document.body && document.body.classList.contains('theme-truc-thu')) return 'truc-thu';
    try {
      var saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'truc-thu' || saved === 'light') return 'truc-thu';
    } catch (_) {}
    return 'dark';
  }

  function applyLocalThemeFallback(nextTheme) {
    var normalized = (nextTheme === 'truc-thu' || nextTheme === 'light') ? 'truc-thu' : 'dark';
    if (typeof window.setDclsTheme === 'function') {
      window.setDclsTheme(normalized);
      return;
    }
    document.documentElement.setAttribute('data-theme', normalized);
    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', normalized === 'truc-thu');
      document.body.classList.toggle('theme-muc-co', normalized !== 'truc-thu');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch (_) {}
    syncThemeToggleButtons(normalized);
  }

  function syncThemeToggleButtons(themeName) {
    var isTrucThu = themeName === 'truc-thu';
    var buttons = document.querySelectorAll('.btn-theme-toggle');
    for (var i = 0; i < buttons.length; i += 1) {
      var btn = buttons[i];
      var iconSpan = btn.querySelector('.theme-toggle-icon');
      var textSpan = btn.querySelector('.theme-toggle-text');
      if (isTrucThu) {
        if (iconSpan) iconSpan.textContent = '🌙';
        if (textSpan) textSpan.textContent = 'Đêm Trăng';
        btn.setAttribute('title', 'Chuyển sang giao diện Đêm Trăng Sông Cầu (Tối)');
        btn.setAttribute('aria-label', 'Chuyển sang giao diện Đêm Trăng Sông Cầu (Tối)');
      } else {
        if (iconSpan) iconSpan.textContent = '📜';
        if (textSpan) textSpan.textContent = 'Trúc Thư';
        btn.setAttribute('title', 'Chuyển sang giao diện Trúc Thư Giấy Điệp (Sáng)');
        btn.setAttribute('aria-label', 'Chuyển sang giao diện Trúc Thư Giấy Điệp (Sáng)');
      }
    }
  }

  function enhanceSiteHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    // 1. Nút Chế độ Sa Bàn 2D RPG: gỡ inline color cứng, gắn class chuẩn lũy tre
    var rpgLink = header.querySelector('a.btn-nav-back[href*="sa-ban.html"]');
    if (rpgLink) {
      rpgLink.classList.add('btn-nav-back--rpg');
      cleanStaticInlineStyles(rpgLink, ['background', 'border-color', 'color', 'font-weight']);
    }

    // 2. Chuẩn hóa thuộc tính type="button" & aria-pressed trên nút âm thanh / giọng đọc
    var voiceBtn = byId('btn-toggle-voice');
    if (voiceBtn) {
      if (!voiceBtn.hasAttribute('type')) voiceBtn.setAttribute('type', 'button');
      voiceBtn.setAttribute('aria-pressed', String(voiceBtn.classList.contains('active')));
      voiceBtn.addEventListener('click', function () {
        window.setTimeout(function () {
          voiceBtn.setAttribute('aria-pressed', String(voiceBtn.classList.contains('active')));
        }, 0);
      });
    }

    var musicBtn = byId('btn-toggle-music');
    if (musicBtn && !musicBtn.hasAttribute('type')) {
      musicBtn.setAttribute('type', 'button');
    }

    // 3. Bổ sung nút chuyển đổi chế độ Đêm Trăng Sông Cầu ⇄ Trúc Thư Giấy Điệp nếu chưa có
    var rightGroup = header.querySelector('.site-header__right');
    if (rightGroup && !rightGroup.querySelector('.btn-theme-toggle')) {
      var themeBtn = document.createElement('button');
      themeBtn.type = 'button';
      themeBtn.className = 'header-btn btn-theme-toggle';
      themeBtn.innerHTML =
        '<span class="icon theme-toggle-icon" aria-hidden="true">📜</span>' +
        '<span class="theme-toggle-text">Trúc Thư</span>';
      themeBtn.addEventListener('click', function () {
        if (typeof window.toggleDclsTheme === 'function') {
          window.toggleDclsTheme();
          syncThemeToggleButtons(getActiveTheme());
        } else {
          var next = getActiveTheme() === 'truc-thu' ? 'dark' : 'truc-thu';
          applyLocalThemeFallback(next);
        }
      });
      rightGroup.appendChild(themeBtn);
    }

    // Đồng bộ trạng thái theme ban đầu
    var initialTheme = getActiveTheme();
    if (!document.documentElement.hasAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', initialTheme);
    }
    syncThemeToggleButtons(initialTheme);
    window.addEventListener('dcls-theme-change', function (evt) {
      var t = evt && evt.detail && evt.detail.theme ? evt.detail.theme : getActiveTheme();
      syncThemeToggleButtons(t);
    });

    // 4. [T0697] Đo chiều cao thực tế .site-header để neo #top-hud không lệch khi xuống dòng
    function syncHeaderHeightVar() {
      var rect = header.getBoundingClientRect();
      if (rect.height > 0) {
        document.documentElement.style.setProperty('--nn-header-h', Math.round(rect.height) + 'px');
      }
    }
    syncHeaderHeightVar();

    if (typeof window.ResizeObserver === 'function') {
      state.headerResizeObserver = new window.ResizeObserver(syncHeaderHeightVar);
      state.headerResizeObserver.observe(header);
    } else {
      window.addEventListener('resize', syncHeaderHeightVar, { passive: true });
    }
  }

  /* ========================================================================
     [T0698–T0699] TOP COMMAND HUD (#top-hud.game-hud) & DELTA TELEMETRY
     ======================================================================== */
  function enhanceTopHud() {
    var topHud = byId('top-hud');
    if (!topHud) return;

    if (!topHud.hasAttribute('aria-label')) {
      topHud.setAttribute('aria-label', 'Thanh chỉ số chiến dịch Sông Như Nguyệt');
    }

    // Đảm bảo type="button" cho các nút hành động trên HUD
    var hudBtns = topHud.querySelectorAll('button.btn-hud-action');
    for (var i = 0; i < hudBtns.length; i += 1) {
      if (!hudBtns[i].hasAttribute('type')) {
        hudBtns[i].setAttribute('type', 'button');
      }
    }

    // Nâng cấp ô Túi Đồ (#hud-items) có onclick thành phần tử tương tác chuẩn bàn phím WCAG
    var itemsVal = byId('hud-items');
    var itemsBox = itemsVal ? itemsVal.closest('.hud-stat-box') : null;
    if (itemsBox) {
      itemsBox.classList.add('hud-stat-box--interactive');
      itemsBox.setAttribute('role', 'button');
      itemsBox.setAttribute('tabindex', '0');
      itemsBox.setAttribute('aria-label', 'Túi bảo vật chiến dịch — nhấn để mở Kho Bảo Vật');
      itemsBox.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          itemsBox.click();
        }
      });
    }

    // Theo dõi biến động chỉ số để phản hồi viền sáng tinh tế (data-delta="up|down")
    var trackedStats = [
      { id: 'hud-army', invert: false },
      { id: 'hud-injured', invert: true }, // Thương binh giảm là tích cực (up)
      { id: 'hud-treasury', invert: false },
      { id: 'hud-points', invert: false },
      { id: 'hud-items', invert: false }
    ];

    function snapshotAndPulseHud(initialOnly) {
      for (var s = 0; s < trackedStats.length; s += 1) {
        var cfg = trackedStats[s];
        var valEl = byId(cfg.id);
        if (!valEl) continue;
        var num = cfg.id === 'hud-items'
          ? parseInt((valEl.textContent || '0').split('/')[0], 10)
          : parseFormattedInt(valEl.textContent || '');
        if (isNaN(num)) continue;

        var prev = state.lastHudValues[cfg.id];
        state.lastHudValues[cfg.id] = num;

        if (!initialOnly && typeof prev === 'number' && prev !== num) {
          var box = valEl.closest('.hud-stat-box');
          if (box) {
            var isPositive = cfg.invert ? (num < prev) : (num > prev);
            box.setAttribute('data-delta', isPositive ? 'up' : 'down');
            var prevTimer = state.hudDeltaTimers.get(box);
            if (prevTimer) window.clearTimeout(prevTimer);
            var timerId = window.setTimeout((function (targetBox) {
              return function () {
                targetBox.removeAttribute('data-delta');
              };
            })(box), 950);
            state.hudDeltaTimers.set(box, timerId);
          }
        }
      }
    }

    snapshotAndPulseHud(true);

    var statsGroup = topHud.querySelector('.hud-stats-group');
    if (statsGroup && typeof window.MutationObserver === 'function') {
      state.hudObserver = new window.MutationObserver(function () {
        snapshotAndPulseHud(false);
      });
      state.hudObserver.observe(statsGroup, {
        subtree: true,
        characterData: true,
        childList: true
      });
    }
  }

  /* ========================================================================
     [T0700–T0701] LOBBY SCREEN & CAMPAIGN STAGE CARDS (#lobby-screen)
     ======================================================================== */
  function enhanceLobbyScreen() {
    var lobby = byId('lobby-screen');
    if (!lobby) return;

    var lobbyBtns = lobby.querySelectorAll('button:not([type])');
    for (var i = 0; i < lobbyBtns.length; i += 1) {
      lobbyBtns[i].setAttribute('type', 'button');
    }

    // Ô nhập tên Danh Tướng: IME-safe Enter & thuộc tính chuẩn biểu mẫu
    var nameInput = byId('player-name-input');
    if (nameInput) {
      nameInput.setAttribute('autocomplete', 'nickname');
      nameInput.setAttribute('spellcheck', 'false');
      if (!nameInput.hasAttribute('aria-label')) {
        nameInput.setAttribute('aria-label', 'Tên Danh Tướng chỉ huy chiến dịch');
      }
      nameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
          e.preventDefault();
          var enterStageBtn = document.querySelector('#stage-card-1 .btn-enter-stage');
          if (enterStageBtn) enterStageBtn.focus();
          else nameInput.blur();
        }
      });
    }
  }

  /* ========================================================================
     [T0702–T0705] GAME STAGE REPLAY INTEGRITY, DOTS & VN DIALOGUE
     ======================================================================== */
  function captureInitialStageTemplate() {
    var gameStage = byId('game-stage');
    if (!gameStage || state.stageTemplateNodes) return;

    // Lưu bản sao cấu trúc #game-stage gốc trước khi hienThiBangTongKetToanDien()
    // ghi đè innerHTML bằng .summary-dashboard (chống lỗi null khi bấm Chơi Lại Ải 1)
    if (byId('stage-badge-number') && byId('choices-container')) {
      var fragment = document.createDocumentFragment();
      var children = gameStage.children;
      for (var i = 0; i < children.length; i += 1) {
        fragment.appendChild(children[i].cloneNode(true));
      }
      state.stageTemplateNodes = fragment;
    }
  }

  function restoreStageTemplateIfNeeded() {
    var gameStage = byId('game-stage');
    if (!gameStage || !state.stageTemplateNodes) return;
    if (byId('stage-badge-number') && byId('choices-container')) return;

    gameStage.innerHTML = '';
    var kids = state.stageTemplateNodes.childNodes;
    for (var i = 0; i < kids.length; i += 1) {
      gameStage.appendChild(kids[i].cloneNode(true));
    }
    bindStageInteractiveHooks();
  }

  function installReplayIntegrityGuard() {
    captureInitialStageTemplate();

    if (typeof window.batDauMan === 'function' && !window.batDauMan.__dclsGuarded) {
      var origBatDauMan = window.batDauMan;
      var wrappedBatDauMan = function () {
        restoreStageTemplateIfNeeded();
        var result = origBatDauMan.apply(this, arguments);
        syncChapterDotsIdsAndA11y();
        syncVnStepBadge();
        return result;
      };
      wrappedBatDauMan.__dclsGuarded = true;
      window.batDauMan = wrappedBatDauMan;
    }

    if (typeof window.hienThiCauThoai === 'function' && !window.hienThiCauThoai.__dclsGuarded) {
      var origHienThiCauThoai = window.hienThiCauThoai;
      var wrappedHienThiCauThoai = function () {
        var res = origHienThiCauThoai.apply(this, arguments);
        syncVnStepBadge();
        return res;
      };
      wrappedHienThiCauThoai.__dclsGuarded = true;
      window.hienThiCauThoai = wrappedHienThiCauThoai;
    }
  }

  function syncChapterDotsIdsAndA11y() {
    var dotsWrap = byId('chapter-dots-container');
    if (!dotsWrap) return;

    dotsWrap.setAttribute('role', 'list');
    dotsWrap.setAttribute('aria-label', 'Tiến trình các tình huống trong chiến dịch');

    var dots = dotsWrap.querySelectorAll('.prog-dot');
    for (var i = 0; i < dots.length; i += 1) {
      var dot = dots[i];
      var expectedId = 'dot-' + (i + 1);
      if (dot.id !== expectedId) {
        dot.id = expectedId;
      }
      dot.setAttribute('role', 'listitem');
      var statusText = dot.classList.contains('completed')
        ? 'Đã hoàn thành'
        : (dot.classList.contains('active') ? 'Đang diễn ra' : 'Chưa mở');
      var label = 'Tình huống ' + (i + 1) + ' / ' + dots.length + ' — ' + statusText;
      dot.setAttribute('title', label);
      dot.setAttribute('aria-label', label);
    }
  }

  function syncVnStepBadge() {
    var speakerTitle = byId('vn-speaker-name');
    var speakerMeta = speakerTitle ? speakerTitle.closest('.vn-speaker-meta') : null;
    if (!speakerMeta) return;

    var ds = null;
    if (window.gameState) {
      ds = (window.gameState.giaiDoan === 'hau-chien')
        ? window.cacTinhHuongHauChien
        : window.cacTinhHuongNhuNguyet;
    }
    var currentStageObj = (ds && window.gameState) ? ds[window.gameState.manHienTai - 1] : null;
    if (!currentStageObj || !Array.isArray(currentStageObj.cacCauThoai)) return;

    var totalLines = currentStageObj.cacCauThoai.length;
    var currentIdx = (typeof window.cauThoaiChiSo === 'number') ? (window.cauThoaiChiSo + 1) : 1;
    currentIdx = Math.max(1, Math.min(totalLines, currentIdx));

    var stepBadge = speakerMeta.querySelector('.dcls-nn-vn-step');
    if (!stepBadge && speakerTitle) {
      stepBadge = document.createElement('span');
      stepBadge.className = 'dcls-nn-vn-step';
      speakerTitle.insertAdjacentElement('afterend', stepBadge);
    }
    if (stepBadge) {
      stepBadge.textContent = 'Lời thoại ' + currentIdx + '/' + totalLines;
    }
  }

  /* ========================================================================
     [T0706–T0708] TACTICAL DECREE CHOICES (#choices-section / #choices-container)
     ======================================================================== */
  function enhanceChoicesCards() {
    var choicesSection = byId('choices-section');
    var choicesContainer = byId('choices-container');
    if (!choicesSection || !choicesContainer) return;

    // Bổ sung gợi ý phím tắt chiến thuật trên thanh tiêu đề lựa chọn
    var header = choicesSection.querySelector('.choices-header');
    if (header && !header.querySelector('.dcls-nn-choices-hint')) {
      var hint = document.createElement('span');
      hint.className = 'dcls-nn-choices-hint';
      hint.textContent = 'Phím tắt: [1–4] hoặc [A–D] để phê chuẩn';
      header.appendChild(hint);
    }

    var cards = choicesContainer.querySelectorAll('.choice-card');
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      if (card.dataset.dclsEnhanced === 'true') continue;
      card.dataset.dclsEnhanced = 'true';

      var indexNum = i + 1;
      var keyBadge = card.querySelector('.choice-key-badge');
      var badgeText = keyBadge ? (keyBadge.textContent || '').trim() : '';
      var keyMatch = badgeText.match(/([A-D])$/i);
      var keyChar = keyMatch ? keyMatch[1].toUpperCase() : String.fromCharCode(65 + i);

      card.dataset.choiceIndex = String(indexNum);
      card.dataset.choiceKey = keyChar;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      // Nâng cấp dòng đầu thẻ (.choice-card-top): gắn nhãn phím tắt gọn sắc nét
      var topRow = card.querySelector('.choice-card-top');
      if (topRow && topRow.children.length >= 2) {
        var subSpan = topRow.children[1];
        cleanStaticInlineStyles(subSpan, ['color', 'font-size']);
        subSpan.classList.add('dcls-nn-choice-meta');
        if (!subSpan.querySelector('.dcls-nn-hotkey-pill')) {
          var kbd = document.createElement('kbd');
          kbd.className = 'dcls-nn-hotkey-pill';
          kbd.setAttribute('aria-hidden', 'true');
          kbd.textContent = indexNum + ' · ' + keyChar;
          subSpan.appendChild(kbd);
        }
      }

      // Chuyển nhãn thô "[BẪY]" trong .choice-title thành ấn triện cảnh báo chiến thuật
      var titleEl = card.querySelector('.choice-title');
      if (titleEl) {
        var rawTitle = (titleEl.textContent || '').trim();
        if (/^\[BẪY\]\s*/i.test(rawTitle)) {
          var cleanTitle = rawTitle.replace(/^\[BẪY\]\s*/i, '');
          titleEl.textContent = '';
          var trapChip = document.createElement('span');
          trapChip.className = 'dcls-nn-trap-chip';
          trapChip.textContent = '⚠ Cảnh Giác';
          titleEl.appendChild(trapChip);
          titleEl.appendChild(document.createTextNode(cleanTitle));
        }
      }

      // Bổ sung chân thẻ phê chuẩn quân lệnh (.dcls-nn-choice-cta)
      if (!card.querySelector('.dcls-nn-choice-cta')) {
        var cta = document.createElement('div');
        cta.className = 'dcls-nn-choice-cta';
        cta.setAttribute('aria-hidden', 'true');
        cta.innerHTML =
          '<span>Ấn lệnh phê chuẩn kế sách</span>' +
          '<span class="dcls-nn-choice-cta__arrow">→</span>';
        card.appendChild(cta);
      }

      // Kích hoạt bằng Enter / Space chuẩn WCAG 2.1.1
      card.addEventListener('keydown', (function (targetCard) {
        return function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            targetCard.click();
          }
        };
      })(card));
    }
  }

  function bindStageInteractiveHooks() {
    // 1. Đốt tiến trình #chapter-dots-container
    if (state.dotsObserver) state.dotsObserver.disconnect();
    var dotsWrap = byId('chapter-dots-container');
    if (dotsWrap) {
      syncChapterDotsIdsAndA11y();
      if (typeof window.MutationObserver === 'function') {
        state.dotsObserver = new window.MutationObserver(syncChapterDotsIdsAndA11y);
        state.dotsObserver.observe(dotsWrap, { childList: true });
      }
    }

    // 2. Hộp thoại dẫn chuyện #vn-dialogue-box
    var vnBox = byId('vn-dialogue-box');
    if (vnBox && vnBox.dataset.dclsBound !== 'true') {
      vnBox.dataset.dclsBound = 'true';
      vnBox.setAttribute('role', 'button');
      vnBox.setAttribute('tabindex', '0');
      vnBox.setAttribute(
        'aria-label',
        'Hộp thoại dẫn chuyện — Nhấn Enter hoặc Phím Cách để tiếp tục'
      );

      var replayBtn = vnBox.querySelector('.vn-voice-replay');
      if (replayBtn && !replayBtn.hasAttribute('type')) {
        replayBtn.setAttribute('type', 'button');
      }

      vnBox.addEventListener('keydown', function (e) {
        if (e.target && e.target.closest && e.target.closest('.vn-voice-replay')) {
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (typeof window.xuLyTapHopThoai === 'function') {
            window.xuLyTapHopThoai(e);
          } else {
            vnBox.click();
          }
        }
      });
    }
    syncVnStepBadge();

    // 3. Lưới thẻ kế sách #choices-container
    if (state.choicesObserver) state.choicesObserver.disconnect();
    var choicesContainer = byId('choices-container');
    if (choicesContainer) {
      enhanceChoicesCards();
      if (typeof window.MutationObserver === 'function') {
        state.choicesObserver = new window.MutationObserver(enhanceChoicesCards);
        state.choicesObserver.observe(choicesContainer, { childList: true });
      }
    }
  }

  /* ========================================================================
     [T0709–T0713] MODALS UPGRADE (#outcome-modal, #modal-vault,
     #modal-leaderboard, #modal-stage-locked, #item-drop-popup)
     ======================================================================== */
  function enhanceVaultModal() {
    var vaultModal = byId('modal-vault');
    var vaultCard = vaultModal ? vaultModal.querySelector('.ancient-modal') : null;
    var vaultGrid = byId('vault-items-grid');
    if (!vaultCard || !vaultGrid) return;

    // Thanh tổng quan tiến độ sưu tầm 4 Bảo Vật Chiến Dịch
    var summaryEl = vaultCard.querySelector('.dcls-nn-vault-summary');
    if (!summaryEl) {
      summaryEl = document.createElement('div');
      summaryEl.className = 'dcls-nn-vault-summary';
      summaryEl.innerHTML =
        '<div class="dcls-nn-vault-summary__row">' +
          '<span class="dcls-nn-vault-count">Đã khai mở: 0 / 4 Bảo Vật</span>' +
          '<span class="dcls-nn-vault-pts">+0 Điểm Nhân Đạo</span>' +
        '</div>' +
        '<div class="dcls-nn-vault-bar" aria-hidden="true">' +
          '<div class="dcls-nn-vault-bar__fill"></div>' +
        '</div>';
      vaultCard.insertBefore(summaryEl, vaultGrid);
    }

    function syncVaultCardsAndTelemetry() {
      var allItems = Array.isArray(window.khoVatPhamData) ? window.khoVatPhamData : [];
      var ownedIds = (window.gameState && Array.isArray(window.gameState.danhSachVatPham))
        ? window.gameState.danhSachVatPham
        : [];
      var totalCount = allItems.length || 4;
      var ownedCount = ownedIds.length;
      var earnedPts = 0;

      for (var k = 0; k < allItems.length; k += 1) {
        if (ownedIds.indexOf(allItems[k].id) !== -1) {
          earnedPts += Number(allItems[k].diemThuong) || 0;
        }
      }

      var countEl = summaryEl.querySelector('.dcls-nn-vault-count');
      var ptsEl = summaryEl.querySelector('.dcls-nn-vault-pts');
      var fillEl = summaryEl.querySelector('.dcls-nn-vault-bar__fill');
      if (countEl) {
        countEl.textContent = 'Tiến độ sưu tầm: ' + ownedCount + ' / ' + totalCount + ' Bảo Vật Đại Việt';
      }
      if (ptsEl) {
        ptsEl.textContent = '+' + earnedPts.toLocaleString('vi-VN') + ' Điểm Thưởng Tích Lũy';
      }
      if (fillEl) {
        var pct = totalCount > 0 ? Math.round((ownedCount / totalCount) * 100) : 0;
        fillEl.style.width = pct + '%';
      }

      // Nâng cấp từng thẻ .vault-item-card do moModalKhoBaoVat() sinh ra
      var itemCards = vaultGrid.querySelectorAll('.vault-item-card');
      for (var c = 0; c < itemCards.length; c += 1) {
        var card = itemCards[c];
        if (card.dataset.dclsVaultReady === 'true') continue;
        card.dataset.dclsVaultReady = 'true';

        var isObtained = card.classList.contains('obtained');
        var h4 = card.querySelector('.vault-item-info h4');
        var rawInlineBadge = h4 ? h4.querySelector('span') : null;
        if (rawInlineBadge) {
          cleanStaticInlineStyles(rawInlineBadge, ['color', 'font-size']);
          rawInlineBadge.className = 'dcls-nn-vault-badge ' + (isObtained ? 'is-obtained' : 'is-locked');
          rawInlineBadge.textContent = isObtained ? '✓ Đã Sở Hữu' : 'Chưa Mở Khóa';
        }

        var itemData = allItems[c];
        var infoWrap = card.querySelector('.vault-item-info');
        if (itemData && itemData.hieuUng && infoWrap && !infoWrap.querySelector('.dcls-nn-vault-effect')) {
          var effectSpan = document.createElement('span');
          effectSpan.className = 'dcls-nn-vault-effect';
          effectSpan.textContent = '✦ ' + itemData.hieuUng;
          infoWrap.appendChild(effectSpan);
        }
      }
    }

    syncVaultCardsAndTelemetry();
    if (typeof window.MutationObserver === 'function') {
      state.vaultObserver = new window.MutationObserver(syncVaultCardsAndTelemetry);
      state.vaultObserver.observe(vaultGrid, { childList: true });
    }
  }

  function enhanceLeaderboardModal() {
    var lbModal = byId('modal-leaderboard');
    if (!lbModal) return;

    var table = lbModal.querySelector('.leaderboard-table');
    if (table && !table.parentElement.classList.contains('dcls-nn-table-scroll')) {
      var scrollWrap = document.createElement('div');
      scrollWrap.className = 'dcls-nn-table-scroll';
      scrollWrap.setAttribute('role', 'region');
      scrollWrap.setAttribute('aria-label', 'Bảng vàng danh tướng chiến dịch');
      scrollWrap.setAttribute('tabindex', '0');
      table.parentNode.insertBefore(scrollWrap, table);
      scrollWrap.appendChild(table);
    }
  }

  function enhanceStageLockedModal() {
    var lockedModal = byId('modal-stage-locked');
    var modalBox = lockedModal ? lockedModal.querySelector('.ancient-modal') : null;
    var noticeBox = byId('locked-stage-desc');
    if (!modalBox || !noticeBox) return;

    // Gắn chip hồ sơ mật điệp quân cơ
    if (!modalBox.querySelector('.dcls-nn-locked-dossier')) {
      var dossierRow = document.createElement('div');
      dossierRow.className = 'dcls-nn-locked-dossier';
      dossierRow.innerHTML =
        '<span class="dcls-nn-dossier-chip">📜 Mật Điệp Quân Cơ</span>' +
        '<span class="dcls-nn-dossier-chip">🛠️ Đang Điêu Khắc Sa Bàn Chi Tiết</span>';
      modalBox.insertBefore(dossierRow, noticeBox);
    }

    // Bọc nút hành động chính kèm nút Đóng phụ để người dùng có thể quay lại sảnh tự nhiên
    var primaryAction = modalBox.querySelector(':scope > .btn-modal-action');
    if (primaryAction && !modalBox.querySelector('.dcls-nn-modal-actions')) {
      var actionsRow = document.createElement('div');
      actionsRow.className = 'dcls-nn-modal-actions';

      var closeSecondary = document.createElement('button');
      closeSecondary.type = 'button';
      closeSecondary.className = 'dcls-nn-btn-secondary';
      closeSecondary.textContent = 'Đóng Mật Điệp';
      closeSecondary.addEventListener('click', function () {
        if (typeof window.dongModal === 'function') {
          window.dongModal('modal-stage-locked');
        } else {
          lockedModal.classList.remove('open');
        }
      });

      primaryAction.parentNode.insertBefore(actionsRow, primaryAction);
      actionsRow.appendChild(closeSecondary);
      actionsRow.appendChild(primaryAction);
    }
  }

  function setupModalA11yAndFocusContainment() {
    var dialogConfigs = [
      {
        overlayId: 'outcome-modal',
        cardSelector: '.outcome-card',
        titleId: 'outcome-desc-title',
        focusSelector: '.btn-outcome-next'
      },
      {
        overlayId: 'item-drop-popup',
        cardSelector: '.loot-card',
        titleId: 'popup-item-name',
        focusSelector: '.btn-claim-loot'
      },
      {
        overlayId: 'modal-leaderboard',
        cardSelector: '.ancient-modal',
        titleId: 'dcls-nn-lb-heading',
        focusSelector: '.modal-close-btn'
      },
      {
        overlayId: 'modal-vault',
        cardSelector: '.ancient-modal',
        titleId: 'dcls-nn-vault-heading',
        focusSelector: '.modal-close-btn'
      },
      {
        overlayId: 'modal-stage-locked',
        cardSelector: '.ancient-modal',
        titleId: 'locked-stage-title',
        focusSelector: '.btn-modal-action'
      }
    ];

    for (var i = 0; i < dialogConfigs.length; i += 1) {
      var cfg = dialogConfigs[i];
      var overlay = byId(cfg.overlayId);
      if (!overlay) continue;

      var card = overlay.querySelector(cfg.cardSelector);
      if (!card) continue;

      var heading = overlay.querySelector('.modal-title, #' + cfg.titleId);
      if (heading && !heading.id) {
        heading.id = cfg.titleId;
      }

      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');
      if (heading && heading.id) {
        card.setAttribute('aria-labelledby', heading.id);
      }

      var allBtns = overlay.querySelectorAll('button:not([type])');
      for (var b = 0; b < allBtns.length; b += 1) {
        allBtns[b].setAttribute('type', 'button');
      }

      var closeBtn = overlay.querySelector('.modal-close-btn');
      if (closeBtn && !closeBtn.hasAttribute('aria-label')) {
        closeBtn.setAttribute('aria-label', 'Đóng hộp thoại');
      }

      // Quan sát trạng thái .open để chuyển và trả focus mượt mà (không khóa cứng html/body)
      if (typeof window.MutationObserver === 'function') {
        (function (targetOverlay, targetCfg) {
          var wasOpen = targetOverlay.classList.contains('open');
          var obs = new window.MutationObserver(function () {
            var isOpen = targetOverlay.classList.contains('open');
            if (isOpen === wasOpen) return;
            wasOpen = isOpen;

            if (isOpen) {
              var active = document.activeElement;
              if (active && active !== document.body && !targetOverlay.contains(active)) {
                state.modalFocusReturn.set(targetOverlay.id, active);
              }
              window.requestAnimationFrame(function () {
                var preferred = targetOverlay.querySelector(targetCfg.focusSelector);
                if (preferred && typeof preferred.focus === 'function') {
                  preferred.focus({ preventScroll: true });
                }
              });
            } else {
              var returnEl = state.modalFocusReturn.get(targetOverlay.id);
              state.modalFocusReturn.delete(targetOverlay.id);
              if (!isAnyModalOpen() && returnEl && returnEl.isConnected && typeof returnEl.focus === 'function') {
                window.requestAnimationFrame(function () {
                  returnEl.focus({ preventScroll: true });
                });
              }
            }
          });
          obs.observe(targetOverlay, { attributes: true, attributeFilter: ['class'] });
        })(overlay, cfg);
      }
    }
  }

  /* ========================================================================
     [T0708, T0713] GLOBAL KEYBOARD CONTROLLER (ESCAPE, FOCUS TRAP & HOTKEYS)
     ======================================================================== */
  function bindGlobalKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229) return;

      var topModal = getTopmostOpenModal();

      // 1. Khi một modal đang mở: xử lý phím Escape & bẫy Tab bên trong modal
      if (topModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          var id = topModal.id;
          if (id === 'item-drop-popup' && typeof window.dongPopupVatPhamVaTiepTuc === 'function') {
            window.dongPopupVatPhamVaTiepTuc();
          } else if (id === 'outcome-modal' && typeof window.tiepTucHanhTrinh === 'function') {
            window.tiepTucHanhTrinh();
          } else if (typeof window.dongModal === 'function') {
            window.dongModal(id);
          } else {
            topModal.classList.remove('open');
          }
          return;
        }

        if (e.key === 'Tab') {
          var focusables = Array.prototype.slice.call(
            topModal.querySelectorAll(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter(function (el) {
            return el.offsetWidth > 0 || el.offsetHeight > 0;
          });

          if (focusables.length > 0) {
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
        return;
      }

      // 2. Bỏ qua nếu đang mở thông báo mobile, <dialog> hệ thống, hoặc đang gõ ô nhập liệu
      if (isAnyModalOpen()) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      var targetTag = e.target && e.target.tagName ? e.target.tagName : '';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(targetTag) || (e.target && e.target.isContentEditable)) {
        return;
      }

      // 3. Phím tắt phê chuẩn kế sách nhanh [1–4] hoặc [A–D] khi #choices-section đang hiển thị
      var stageWrap = byId('game-stage-wrapper');
      var choicesSec = byId('choices-section');
      if (
        stageWrap &&
        stageWrap.classList.contains('active') &&
        choicesSec &&
        choicesSec.classList.contains('active')
      ) {
        var keyUpper = (e.key || '').toUpperCase();
        var indexTarget = -1;
        if (keyUpper >= '1' && keyUpper <= '4') {
          indexTarget = parseInt(keyUpper, 10) - 1;
        } else if (keyUpper >= 'A' && keyUpper <= 'D') {
          indexTarget = keyUpper.charCodeAt(0) - 65;
        }

        if (indexTarget >= 0) {
          var choiceCards = document.querySelectorAll('#choices-container .choice-card');
          if (choiceCards[indexTarget]) {
            e.preventDefault();
            choiceCards[indexTarget].click();
          }
        }
      }
    });
  }

  /* ========================================================================
     KHỞI CHẠY MÔ-ĐUN SA BÀN NHƯ NGUYỆT
     ======================================================================== */
  function bootNhuNguyetUI() {
    enhanceSiteHeader();
    enhanceTopHud();
    enhanceLobbyScreen();
    installReplayIntegrityGuard();
    bindStageInteractiveHooks();
    enhanceVaultModal();
    enhanceLeaderboardModal();
    enhanceStageLockedModal();
    setupModalA11yAndFocusContainment();
    bindGlobalKeyboardShortcuts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootNhuNguyetUI, { once: true });
  } else {
    bootNhuNguyetUI();
  }
})(window, document);
