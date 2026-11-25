/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI MODULE
 * File:        ui-pages/tran-do-nhap-vai.js
 * Agent ID:    A35 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 4 — Quản lý bởi Tổng Công Trình Sư LEAD-04
 * Task Range:  T0715-T0735
 * Scope:       tran-do-nhap-vai.html (.top-hud, .hud-stats-group, .game-wrapper,
 *              .game-frame, #quest-banner-box, #touch-controls, #dialogue-box,
 *              #tactical-panel, #modal-inventory, #modal-dao-lam-tuong,
 *              #modal-thang-tran, #modal-bang-xep-hang)
 * Guarantee:   Bảo toàn 100% logic game loop 60fps, vật lý 2D Canvas (1000x560
 *              & 90x90), chấm điểm công trạng, giọng đọc Web Speech API,
 *              SiteMusic, localStorage (bangVang_BachDang_938) & Firebase Auth.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // [T0735] Khóa chống khởi chạy trùng lặp (Idempotent Singleton Guard)
  if (window.__DCLS_TRAN_DO_NHAP_VAI_BOOTED__) {
    return;
  }
  window.__DCLS_TRAN_DO_NHAP_VAI_BOOTED__ = true;

  var CANVAS_BASE_WIDTH = 1000;
  var CANVAS_BASE_HEIGHT = 560;

  var uiState = {
    lastAct: 0,
    prevStats: {
      quanLuc: null,
      thuongBinh: null,
      nganKho: null,
      nhanDao: null
    },
    lastFocusedBeforeModal: null,
    pulseTimers: new WeakMap(),
    observers: []
  };

  function byId(id) {
    return document.getElementById(id);
  }

  /**
   * Đọc trạng thái gameState an toàn từ phạm vi lexical toàn cục mà KHÔNG ghi đè
   */
  function readGameState() {
    try {
      if (typeof gameState !== 'undefined' && gameState) {
        return gameState;
      }
    } catch (_) {
      // Ignore ReferenceError if loaded before inline script
    }
    return window.gameState || null;
  }

  /**
   * Đọc trạng thái saBanState (Hồi 2) an toàn từ phạm vi lexical toàn cục
   */
  function readSaBanState() {
    try {
      if (typeof saBanState !== 'undefined' && saBanState) {
        return saBanState;
      }
    } catch (_) {
      // Ignore ReferenceError if loaded before inline script
    }
    return window.saBanState || null;
  }

  /**
   * Kiểm tra chế độ giảm chuyển động (.hg-reduced-motion hoặc OS prefers-reduced-motion)
   */
  function isReducedMotionActive() {
    if (document.documentElement.classList.contains('hg-reduced-motion') ||
        (document.body && document.body.classList.contains('hg-reduced-motion'))) {
      return true;
    }
    if (window.HistoryGame && window.HistoryGame.settings && window.HistoryGame.settings.reducedMotion) {
      return true;
    }
    if (window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }

  /**
   * [T0735] Đồng bộ cờ .hg-reduced-motion từ localStorage ('history-game-settings'),
   * window.HistoryGame và prefers-reduced-motion của hệ điều hành.
   */
  function syncReducedMotionFlag() {
    var prefReduced = false;
    if (window.matchMedia) {
      prefReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    var shouldReduce = prefReduced;
    if (window.HistoryGame && window.HistoryGame.settings &&
        typeof window.HistoryGame.settings.reducedMotion === 'boolean') {
      shouldReduce = window.HistoryGame.settings.reducedMotion;
    } else {
      try {
        var raw = window.localStorage.getItem('history-game-settings');
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed.reducedMotion === 'boolean') {
            shouldReduce = parsed.reducedMotion;
          }
        }
      } catch (_) {
        // Ignore storage errors
      }
    }

    document.documentElement.classList.toggle('hg-reduced-motion', shouldReduce);
  }

  /**
   * [T0715] Gỡ bỏ các thuộc tính màu/nền inline tĩnh để hệ biến --dcls-* thích ứng
   * mượt giữa Sơn Mài Hoàng Kim (Dark) và Trúc Thư Giấy Điệp (Light).
   * TUYỆT ĐỐI KHÔNG đụng tới style.display hoặc style.width động của game!
   */
  function removeStaticInlineProps(el, props) {
    if (!el || !el.style) return;
    for (var i = 0; i < props.length; i += 1) {
      el.style.removeProperty(props[i]);
    }
  }

  /**
   * Đảm bảo các phần tử <button> không khai báo type có type="button" chuẩn A11y
   */
  function ensureButtonTypes(root) {
    var scope = root || document;
    var buttons = scope.querySelectorAll('button:not([type])');
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].setAttribute('type', 'button');
    }
  }

  /* ========================================================================
     [T0717–T0720] TOP HUD ENHANCEMENT & TELEMETRY SYNC
     ======================================================================== */
  function enhanceTopHudStatic() {
    var topHud = document.querySelector('.top-hud');
    if (!topHud || topHud.dataset.dclsEnhanced === '1') return;
    topHud.dataset.dclsEnhanced = '1';
    topHud.setAttribute('role', 'banner');

    // Gắn class ngữ nghĩa cho nút Bản Đồ Ải và dọn màu inline cứng
    var navLinks = topHud.querySelectorAll('.btn-nav-back');
    for (var i = 0; i < navLinks.length; i += 1) {
      var href = navLinks[i].getAttribute('href') || '';
      if (href.indexOf('sa-ban') !== -1) {
        navLinks[i].classList.add('btn-nav-back--map');
        removeStaticInlineProps(navLinks[i], ['background', 'border-color']);
      }
    }

    var statsGroup = topHud.querySelector('.hud-stats-group');
    if (statsGroup) {
      statsGroup.setAttribute('role', 'group');
      statsGroup.setAttribute('aria-label', 'Chỉ số quân cơ chiến dịch');
    }

    // Đồng bộ aria-pressed cho nút Nhạc Nền khi SiteMusic thay đổi class .active
    var btnMusic = byId('btn-music');
    if (btnMusic && typeof MutationObserver === 'function') {
      btnMusic.setAttribute('aria-pressed', String(btnMusic.classList.contains('active')));
      var musicObs = new MutationObserver(function () {
        var active = btnMusic.classList.contains('active');
        if (btnMusic.getAttribute('aria-pressed') !== String(active)) {
          btnMusic.setAttribute('aria-pressed', String(active));
        }
      });
      musicObs.observe(btnMusic, { attributes: true, attributeFilter: ['class'] });
      uiState.observers.push(musicObs);
    }
  }

  /**
   * Khôi phục id="hud-stage-name" cho thẻ <span> bên trong #hud-game-title
   * khi chuyenSangTranDo() hoặc chuyenSangHauChien() ghi đè innerHTML.
   */
  function ensureStageNameSpanId() {
    var titleBadge = byId('hud-game-title');
    if (!titleBadge) return;
    var span = titleBadge.querySelector('span');
    if (span && !span.id) {
      span.id = 'hud-stage-name';
    }
  }

  function triggerStatPulse(itemEl) {
    if (!itemEl || isReducedMotionActive()) return;
    var prevTimer = uiState.pulseTimers.get(itemEl);
    if (prevTimer) {
      window.clearTimeout(prevTimer);
    }
    itemEl.classList.add('dcls-stat-pulse');
    var timer = window.setTimeout(function () {
      itemEl.classList.remove('dcls-stat-pulse');
    }, 220);
    uiState.pulseTimers.set(itemEl, timer);
  }

  /**
   * [T0719–T0720] Đồng bộ sắc thái chỉ số (.danger / .heal) & trạng thái nút Giọng Đọc
   */
  function syncHudTelemetry() {
    ensureStageNameSpanId();
    var gs = readGameState();
    if (!gs) return;

    var elQuanLuc = byId('stat-item-quan-luc');
    var elThuongBinh = byId('stat-item-thuong-binh');
    var elNganKho = byId('stat-item-ngan-kho');
    var elNhanDao = byId('stat-item-nhan-dao');

    if (elQuanLuc) {
      elQuanLuc.classList.toggle('danger', gs.quanLuc < 32000);
      elQuanLuc.classList.toggle('heal', gs.quanLuc > 35000);
      if (uiState.prevStats.quanLuc !== null && uiState.prevStats.quanLuc !== gs.quanLuc) {
        triggerStatPulse(elQuanLuc);
      }
      uiState.prevStats.quanLuc = gs.quanLuc;
    }

    if (elThuongBinh) {
      elThuongBinh.classList.toggle('danger', gs.thuongBinh > 0);
      elThuongBinh.classList.toggle('heal', gs.thuongBinh === 0 && gs.hoiHienTai === 3);
      if (uiState.prevStats.thuongBinh !== null && uiState.prevStats.thuongBinh !== gs.thuongBinh) {
        triggerStatPulse(elThuongBinh);
      }
      uiState.prevStats.thuongBinh = gs.thuongBinh;
    }

    if (elNganKho) {
      elNganKho.classList.toggle('danger', gs.nganKho < 3000);
      if (uiState.prevStats.nganKho !== null && uiState.prevStats.nganKho !== gs.nganKho) {
        triggerStatPulse(elNganKho);
      }
      uiState.prevStats.nganKho = gs.nganKho;
    }

    if (elNhanDao) {
      elNhanDao.classList.toggle('heal', gs.nhanDao >= 150);
      elNhanDao.classList.toggle('danger', gs.nhanDao < 90);
      if (uiState.prevStats.nhanDao !== null && uiState.prevStats.nhanDao !== gs.nhanDao) {
        triggerStatPulse(elNhanDao);
      }
      uiState.prevStats.nhanDao = gs.nhanDao;
    }

    // Đồng bộ class .active & aria-pressed cho nút Giọng Đọc (#btn-voice)
    var btnVoice = byId('btn-voice');
    if (btnVoice) {
      var voiceOn = Boolean(gs.cheDoGiongDoc);
      btnVoice.classList.toggle('active', voiceOn);
      btnVoice.setAttribute('aria-pressed', String(voiceOn));
    }
  }

  /* ========================================================================
     [T0721–T0723] 3-ACT CAMPAIGN STEPPER & .frame-act-1..3 FRAMING
     (Hồi 1: Doanh Trại — Hồi 2: Sa Bàn — Hồi 3: Bình Minh Hậu Chiến)
     ======================================================================== */
  function mountThreeActStepper() {
    if (byId('dcls-tdnv-act-stepper')) return;
    var wrapper = document.querySelector('.game-wrapper');
    var frame = document.querySelector('.game-frame');
    if (!wrapper || !frame) return;

    var nav = document.createElement('nav');
    nav.className = 'dcls-tdnv-act-stepper';
    nav.id = 'dcls-tdnv-act-stepper';
    nav.setAttribute('aria-label', 'Tiến trình 3 Hồi Chiến Dịch Bạch Đằng 938');

    nav.innerHTML =
      '<ol class="dcls-tdnv-act-list">' +
        '<li class="dcls-tdnv-act-step is-active" data-step-act="1" aria-current="step">' +
          '<div class="dcls-tdnv-act-step__main">' +
            '<span class="dcls-tdnv-act-step__num" aria-hidden="true">I</span>' +
            '<span class="dcls-tdnv-act-step__text">' +
              '<span class="dcls-tdnv-act-step__kicker">Hồi 1 · Đêm Trước Trận</span>' +
              '<span class="dcls-tdnv-act-step__title">Doanh Trại Bạch Đằng</span>' +
            '</span>' +
          '</div>' +
          '<span class="dcls-tdnv-act-step__meta" id="dcls-act-meta-1">0/4</span>' +
        '</li>' +
        '<li class="dcls-tdnv-act-step" data-step-act="2">' +
          '<div class="dcls-tdnv-act-step__main">' +
            '<span class="dcls-tdnv-act-step__num" aria-hidden="true">II</span>' +
            '<span class="dcls-tdnv-act-step__text">' +
              '<span class="dcls-tdnv-act-step__kicker">Hồi 2 · Thủy Chiến 938</span>' +
              '<span class="dcls-tdnv-act-step__title">Sa Bàn Bãi Cọc Ngầm</span>' +
            '</span>' +
          '</div>' +
          '<span class="dcls-tdnv-act-step__meta" id="dcls-act-meta-2">Chờ lệnh</span>' +
        '</li>' +
        '<li class="dcls-tdnv-act-step" data-step-act="3">' +
          '<div class="dcls-tdnv-act-step__main">' +
            '<span class="dcls-tdnv-act-step__num" aria-hidden="true">III</span>' +
            '<span class="dcls-tdnv-act-step__text">' +
              '<span class="dcls-tdnv-act-step__kicker">Hồi 3 · Khải Hoàn</span>' +
              '<span class="dcls-tdnv-act-step__title">Bình Minh Hậu Chiến</span>' +
            '</span>' +
          '</div>' +
          '<span class="dcls-tdnv-act-step__meta" id="dcls-act-meta-3">Chờ mở</span>' +
        '</li>' +
      '</ol>' +
      '<button type="button" class="dcls-tdnv-open-rank-btn" id="dcls-btn-open-merit" hidden title="Xem lại Bảng Vàng Công Trạng">' +
        '🏆 Bảng Vàng' +
      '</button>';

    wrapper.insertBefore(nav, frame);

    var btnMerit = byId('dcls-btn-open-merit');
    if (btnMerit) {
      btnMerit.addEventListener('click', function () {
        if (typeof window.hienThiBangXepHangTongKet === 'function') {
          window.hienThiBangXepHangTongKet();
        } else {
          var modalRank = byId('modal-bang-xep-hang');
          if (modalRank) modalRank.classList.add('open');
        }
      });
    }
  }

  function detectCurrentAct(gs) {
    if (gs && (gs.hoiHienTai === 1 || gs.hoiHienTai === 2 || gs.hoiHienTai === 3)) {
      return gs.hoiHienTai;
    }
    var tacPanel = byId('tactical-panel');
    if (tacPanel && tacPanel.style.display !== 'none') {
      return 2;
    }
    var stageSpan = byId('hud-stage-name');
    if (stageSpan && stageSpan.textContent.indexOf('Hồi 3') !== -1) {
      return 3;
    }
    return 1;
  }

  /**
   * [T0722–T0723, T0730] Đồng bộ khung .frame-act-1..3, bước tiến trình 3 Hồi
   * và trạng thái 4 nút Lệnh chiến thuật Hồi 2.
   */
  function syncActAndTacticalState() {
    var gs = readGameState();
    var sb = readSaBanState();
    var act = detectCurrentAct(gs);

    if (document.body) {
      document.body.setAttribute('data-tdnv-act', String(act));
    }

    var frame = document.querySelector('.game-frame');
    if (frame) {
      frame.classList.toggle('frame-act-1', act === 1);
      frame.classList.toggle('frame-act-2', act === 2);
      frame.classList.toggle('frame-act-3', act === 3);
    }

    uiState.lastAct = act;

    // Tính tiến độ chi tiết từng Hồi
    var countH1 = 0;
    if (gs && gs.khaoSatDaXong) {
      if (gs.khaoSatDaXong.nguDan) countH1 += 1;
      if (gs.khaoSatDaXong.thoRen) countH1 += 1;
      if (gs.khaoSatDaXong.quanY) countH1 += 1;
      if (gs.khaoSatDaXong.chuTuong) countH1 += 1;
    }

    var phaseH2 = (sb && sb.phase) ? sb.phase : 1;

    var countH3 = 0;
    if (gs && gs.khaoSatHauChien) {
      if (gs.khaoSatHauChien.quanY) countH3 += 1;
      if (gs.khaoSatHauChien.daiTe) countH3 += 1;
      if (gs.khaoSatHauChien.benThuyen) countH3 += 1;
    }

    var act1Done = Boolean((gs && gs.daKetThucHoi1) || act > 1);
    var act2Done = Boolean((gs && gs.daKetThucHoi2) || act > 2);
    var act3Done = Boolean(gs && gs.daKetThucHoi3);

    var steps = document.querySelectorAll('.dcls-tdnv-act-step');
    for (var i = 0; i < steps.length; i += 1) {
      var stepEl = steps[i];
      var stepNum = Number(stepEl.getAttribute('data-step-act'));
      var isCurrent = (stepNum === act);
      var isDone = (stepNum === 1 && act1Done) ||
                   (stepNum === 2 && act2Done) ||
                   (stepNum === 3 && act3Done);

      stepEl.classList.toggle('is-active', isCurrent);
      stepEl.classList.toggle('is-done', isDone && !isCurrent);
      if (isCurrent) {
        stepEl.setAttribute('aria-current', 'step');
      } else {
        stepEl.removeAttribute('aria-current');
      }
    }

    var meta1 = byId('dcls-act-meta-1');
    if (meta1) {
      meta1.textContent = act1Done ? '✓ 4/4' : (countH1 + '/4');
    }

    var meta2 = byId('dcls-act-meta-2');
    if (meta2) {
      if (act2Done) {
        meta2.textContent = '✓ Toàn thắng';
      } else if (act === 2) {
        meta2.textContent = 'Lệnh ' + Math.min(4, Math.max(1, phaseH2)) + '/4';
      } else {
        meta2.textContent = 'Chờ lệnh';
      }
    }

    var meta3 = byId('dcls-act-meta-3');
    if (meta3) {
      if (act3Done) {
        meta3.textContent = '✓ 3/3';
      } else if (act === 3) {
        meta3.textContent = countH3 + '/3';
      } else {
        meta3.textContent = 'Chờ mở';
      }
    }

    // Hiện nút mở lại Bảng Vàng Công Trạng khi đã hoàn tất cả 3 Hồi
    var btnMerit = byId('dcls-btn-open-merit');
    if (btnMerit) {
      btnMerit.hidden = !act3Done;
    }

    // [T0730] Đồng bộ aria-disabled & trạng thái hoàn thành .dcls-cmd-done cho 4 nút Lệnh Hồi 2
    var activeIndex = 0;
    for (var c = 1; c <= 4; c += 1) {
      var cmdBtn = byId('cmd-btn-' + c);
      if (cmdBtn && cmdBtn.classList.contains('active')) {
        activeIndex = c;
      }
    }

    for (var k = 1; k <= 4; k += 1) {
      var btn = byId('cmd-btn-' + k);
      if (!btn) continue;
      var isDisabled = btn.classList.contains('disabled');
      var isActive = btn.classList.contains('active');
      var isCompleted = !isDisabled && !isActive && (activeIndex > k || (act === 2 && phaseH2 > k));

      btn.setAttribute('aria-disabled', String(isDisabled));
      btn.classList.toggle('dcls-cmd-done', isCompleted);
    }
  }

  /* ========================================================================
     [T0724, T0726–T0728] QUEST BANNER, FLOATING STATS & DIALOGUE CHOICES
     ======================================================================== */
  function enhanceStagePanelsStatic() {
    var questBox = byId('quest-banner-box');
    if (questBox) {
      questBox.setAttribute('role', 'status');
      questBox.setAttribute('aria-live', 'polite');
    }

    var battleLog = byId('battle-log');
    if (battleLog) {
      battleLog.setAttribute('role', 'log');
      battleLog.setAttribute('aria-live', 'polite');
    }

    var dialogueBox = byId('dialogue-box');
    if (dialogueBox) {
      dialogueBox.setAttribute('role', 'region');
      dialogueBox.setAttribute('aria-label', 'Đối thoại tướng sĩ');
    }

    // Gắn nhãn A11y cho 4 nút D-Pad cảm ứng
    var dpadLabels = [
      ['.dpad-up', 'Di chuyển lên trên'],
      ['.dpad-down', 'Di chuyển xuống dưới'],
      ['.dpad-left', 'Di chuyển sang trái'],
      ['.dpad-right', 'Di chuyển sang phải']
    ];
    for (var i = 0; i < dpadLabels.length; i += 1) {
      var dpadBtn = document.querySelector(dpadLabels[i][0]);
      if (dpadBtn && !dpadBtn.getAttribute('aria-label')) {
        dpadBtn.setAttribute('aria-label', dpadLabels[i][1]);
      }
    }
  }

  /**
   * [T0728] Nâng cấp các nút .choice-btn sinh động trong #dialogue-choices:
   * - Gắn phím tắt trực quan [1], [2]...
   * - Thay border-left-color inline bằng class ngữ nghĩa .dcls-choice--confirm
   */
  function enhanceDialogueChoices() {
    var choicesRoot = byId('dialogue-choices');
    if (!choicesRoot) return;
    var buttons = choicesRoot.querySelectorAll('.choice-btn');
    for (var i = 0; i < buttons.length; i += 1) {
      var btn = buttons[i];
      if (!btn.getAttribute('type')) {
        btn.setAttribute('type', 'button');
      }
      if (btn.dataset.dclsChoiceEnhanced === '1') continue;
      btn.dataset.dclsChoiceEnhanced = '1';

      if (btn.style && btn.style.borderLeftColor) {
        btn.classList.add('dcls-choice--confirm');
        removeStaticInlineProps(btn, ['border-left-color']);
      }

      var labelSpan = btn.querySelector('span');
      if (labelSpan && !labelSpan.querySelector('.dcls-choice-key')) {
        var keyBadge = document.createElement('span');
        keyBadge.className = 'dcls-choice-key';
        keyBadge.setAttribute('aria-hidden', 'true');
        keyBadge.textContent = String(i + 1);
        labelSpan.insertBefore(keyBadge, labelSpan.firstChild);
      }
    }
  }

  /**
   * [T0726] Chuẩn hóa tọa độ .floating-stat từ hệ quy chiếu cứng 1000x560px
   * sang phần trăm (%) tương đối để không bị tràn mép phải trên màn hình di động.
   */
  function normalizeFloatingStatNode(node) {
    if (!node || node.nodeType !== 1 || !node.classList.contains('floating-stat')) {
      return;
    }
    if (node.dataset.dclsNormalized === '1') return;
    node.dataset.dclsNormalized = '1';

    var rawLeft = parseFloat(node.style.left);
    var rawTop = parseFloat(node.style.top);
    if (Number.isFinite(rawLeft) && String(node.style.left).indexOf('%') === -1) {
      var pctX = Math.max(10, Math.min(90, (rawLeft / CANVAS_BASE_WIDTH) * 100));
      node.style.left = pctX.toFixed(2) + '%';
    }
    if (Number.isFinite(rawTop) && String(node.style.top).indexOf('%') === -1) {
      var pctY = Math.max(12, Math.min(88, (rawTop / CANVAS_BASE_HEIGHT) * 100));
      node.style.top = pctY.toFixed(2) + '%';
    }
  }

  /* ========================================================================
     [T0731–T0734] END-OF-ACT MODALS, INVENTORY & LEADERBOARD ENHANCEMENTS
     ======================================================================== */
  function enhanceModalsStatic() {
    var modalConfigs = [
      { id: 'modal-inventory', titleId: 'dcls-modal-title-inventory' },
      { id: 'modal-dao-lam-tuong', titleId: 'dcls-modal-title-dao-tuong' },
      { id: 'modal-thang-tran', titleId: 'dcls-modal-title-thang-tran' },
      { id: 'modal-bang-xep-hang', titleId: 'dcls-modal-title-bang-vang' }
    ];

    for (var i = 0; i < modalConfigs.length; i += 1) {
      var cfg = modalConfigs[i];
      var overlay = byId(cfg.id);
      if (!overlay) continue;

      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      var heading = overlay.querySelector('.modal-header h3');
      if (heading) {
        if (!heading.id) heading.id = cfg.titleId;
        overlay.setAttribute('aria-labelledby', heading.id);
        removeStaticInlineProps(heading, ['color', 'font-size']);
      }
    }

    // 1. Modal Đạo Làm Tướng (#modal-dao-lam-tuong)
    var modalDao = byId('modal-dao-lam-tuong');
    if (modalDao) {
      var daoBody = modalDao.querySelector('.modal-body');
      var daoLead = daoBody ? daoBody.querySelector('p') : null;
      if (daoLead) {
        daoLead.classList.add('dcls-modal-lead');
        removeStaticInlineProps(daoLead, ['color', 'font-size', 'line-height', 'margin-bottom']);
      }

      var daoChoices = modalDao.querySelectorAll('.choice-btn');
      for (var c = 0; c < daoChoices.length; c += 1) {
        var cBtn = daoChoices[c];
        var onClickCode = cBtn.getAttribute('onclick') || '';
        if (onClickCode.indexOf('chieu-hang') !== -1) {
          cBtn.classList.add('dcls-choice--mercy');
        } else if (onClickCode.indexOf('truy-sat') !== -1) {
          cBtn.classList.add('dcls-choice--fierce');
        }
        removeStaticInlineProps(cBtn, ['border-left-color']);
        var strongEl = cBtn.querySelector('strong');
        if (strongEl) {
          removeStaticInlineProps(strongEl, ['color']);
        }
      }
    }

    // 2. Modal Tổng kết Đại Thắng Bạch Đằng (#modal-thang-tran)
    var modalWin = byId('modal-thang-tran');
    if (modalWin) {
      var winH2 = modalWin.querySelector('.modal-body h2');
      if (winH2) {
        winH2.classList.add('dcls-victory-headline');
        removeStaticInlineProps(winH2, ['color', 'font-family', 'font-size', 'margin-bottom']);
      }

      var winP = modalWin.querySelector('.modal-body p');
      if (winP) {
        winP.classList.add('dcls-modal-lead');
        removeStaticInlineProps(winP, ['color', 'font-size', 'line-height']);
      }

      var sumQuanLuc = byId('sum-quan-luc');
      if (sumQuanLuc && sumQuanLuc.parentElement && sumQuanLuc.parentElement.parentElement) {
        var sumGrid = sumQuanLuc.parentElement.parentElement;
        sumGrid.classList.add('dcls-victory-summary-grid');
        removeStaticInlineProps(sumGrid, [
          'background', 'border', 'border-radius', 'padding',
          'display', 'grid-template-columns', 'gap', 'margin-bottom', 'text-align'
        ]);
        var rows = sumGrid.children;
        for (var r = 0; r < rows.length; r += 1) {
          rows[r].classList.add('dcls-victory-stat-row');
        }
      }

      var sumIds = ['sum-quan-luc', 'sum-thuong-binh', 'sum-ngan-kho', 'sum-nhan-dao'];
      for (var s = 0; s < sumIds.length; s += 1) {
        removeStaticInlineProps(byId(sumIds[s]), ['color']);
      }
    }

    // 3. Modal Bảng Vàng Công Trạng (#modal-bang-xep-hang)
    var modalRank = byId('modal-bang-xep-hang');
    if (modalRank) {
      var fsIds = ['fs-quan-luc', 'fs-thuong-binh', 'fs-ngan-kho', 'fs-nhan-dao', 'relics-collected-ratio'];
      for (var f = 0; f < fsIds.length; f += 1) {
        removeStaticInlineProps(byId(fsIds[f]), ['color']);
      }

      var lbTable = modalRank.querySelector('.leaderboard-table');
      if (lbTable && lbTable.parentElement && !lbTable.parentElement.classList.contains('dcls-leaderboard-table-wrap')) {
        var wrap = document.createElement('div');
        wrap.className = 'dcls-leaderboard-table-wrap';
        lbTable.parentElement.insertBefore(wrap, lbTable);
        wrap.appendChild(lbTable);
      }

      var inputGeneral = byId('input-general-name');
      if (inputGeneral && !inputGeneral.getAttribute('aria-label')) {
        inputGeneral.setAttribute('aria-label', 'Tên Danh Tướng ghi danh Bảng Vàng');
        inputGeneral.setAttribute('autocomplete', 'name');
      }

      var actionBtns = modalRank.querySelectorAll('.final-action-buttons .btn-modal-action');
      for (var a = 0; a < actionBtns.length; a += 1) {
        var actBtn = actionBtns[a];
        var href = actBtn.getAttribute('href') || '';
        var onclickAttr = actBtn.getAttribute('onclick') || '';
        if (onclickAttr.indexOf('dongBangXepHang') !== -1) {
          actBtn.classList.add('btn-modal-action--secondary');
          removeStaticInlineProps(actBtn, ['background', 'color']);
        } else if (href.indexOf('sa-ban') !== -1) {
          actBtn.classList.add('btn-modal-action--map');
          removeStaticInlineProps(actBtn, ['background', 'color', 'border', 'text-decoration']);
        }
      }
    }
  }

  /**
   * [T0731] Làm sạch thẻ phân loại bảo vật trong #inventory-items-container
   */
  function enhanceInventoryCards() {
    var container = byId('inventory-items-container');
    if (!container) return;
    var tags = container.querySelectorAll('.inventory-card__info span');
    for (var i = 0; i < tags.length; i += 1) {
      tags[i].classList.add('inventory-card__tag');
      removeStaticInlineProps(tags[i], ['color', 'font-size', 'font-weight']);
    }
  }

  /**
   * [T0734] Chuẩn hóa màu chữ & tabular-nums cho các dòng #leaderboard-tbody
   * (Khắc phục lỗi chữ #FFF trắng trên nền giấy sáng ở chế độ Trúc Thư).
   */
  function enhanceLeaderboardRows() {
    var tbody = byId('leaderboard-tbody');
    if (!tbody) return;

    var rows = tbody.querySelectorAll('tr');
    for (var i = 0; i < rows.length; i += 1) {
      var cells = rows[i].querySelectorAll('td');
      if (cells.length === 1) {
        cells[0].classList.add('dcls-lb-empty');
        removeStaticInlineProps(cells[0], ['color', 'padding', 'text-align', 'font-style']);
      } else if (cells.length >= 5) {
        var colClasses = ['dcls-lb-rank', 'dcls-lb-name', 'dcls-lb-score', 'dcls-lb-title', 'dcls-lb-date'];
        for (var c = 0; c < 5; c += 1) {
          cells[c].classList.add(colClasses[c]);
          removeStaticInlineProps(cells[c], ['color', 'font-family', 'font-weight', 'font-size']);
        }
      }
    }
  }

  /* ========================================================================
     [T0731–T0735] MUTATION OBSERVERS, FOCUS MANAGEMENT & KEYBOARD ERGONOMICS
     ======================================================================== */
  function attachUiObservers() {
    if (typeof MutationObserver !== 'function') return;

    // 1. Theo dõi danh sách nút lựa chọn đối thoại (#dialogue-choices)
    var choicesEl = byId('dialogue-choices');
    if (choicesEl) {
      var choicesObs = new MutationObserver(enhanceDialogueChoices);
      choicesObs.observe(choicesEl, { childList: true });
      uiState.observers.push(choicesObs);
    }

    // 2. Theo dõi danh sách bảo vật trong túi đồ (#inventory-items-container)
    var invEl = byId('inventory-items-container');
    if (invEl) {
      var invObs = new MutationObserver(enhanceInventoryCards);
      invObs.observe(invEl, { childList: true });
      uiState.observers.push(invObs);
    }

    // 3. Theo dõi Bảng Vàng (#leaderboard-tbody)
    var lbTbody = byId('leaderboard-tbody');
    if (lbTbody) {
      var lbObs = new MutationObserver(enhanceLeaderboardRows);
      lbObs.observe(lbTbody, { childList: true });
      uiState.observers.push(lbObs);
    }

    // 4. Theo dõi chữ bay số liệu (#floating-container)
    var floatContainer = byId('floating-container');
    if (floatContainer) {
      var floatObs = new MutationObserver(function (mutations) {
        for (var m = 0; m < mutations.length; m += 1) {
          var added = mutations[m].addedNodes;
          for (var n = 0; n < added.length; n += 1) {
            normalizeFloatingStatNode(added[n]);
          }
        }
      });
      floatObs.observe(floatContainer, { childList: true });
      uiState.observers.push(floatObs);
    }

    // 5. Quản lý tiêu điểm bàn phím (Focus Management) khi đóng/mở .modal-overlay
    var modals = document.querySelectorAll('.modal-overlay');
    for (var i = 0; i < modals.length; i += 1) {
      (function (modalEl) {
        var wasOpen = modalEl.classList.contains('open');
        var modalObs = new MutationObserver(function () {
          var isOpen = modalEl.classList.contains('open');
          if (isOpen === wasOpen) return;
          wasOpen = isOpen;

          if (isOpen) {
            if (document.activeElement && document.activeElement !== document.body) {
              uiState.lastFocusedBeforeModal = document.activeElement;
            }
            var targetFocus = modalEl.querySelector(
              'input:not([disabled]), .choice-btn:not([disabled]), .btn-to-hau-chien:not([disabled]), .btn-modal-action.primary, .dialogue-close-btn'
            );
            if (targetFocus && typeof targetFocus.focus === 'function') {
              window.requestAnimationFrame(function () {
                try {
                  targetFocus.focus({ preventScroll: true });
                } catch (_) {
                  targetFocus.focus();
                }
              });
            }
          } else if (!document.querySelector('.modal-overlay.open')) {
            if (uiState.lastFocusedBeforeModal &&
                document.contains(uiState.lastFocusedBeforeModal) &&
                typeof uiState.lastFocusedBeforeModal.focus === 'function') {
              try {
                uiState.lastFocusedBeforeModal.focus({ preventScroll: true });
              } catch (_) {
                // Ignore focus restore errors
              }
            }
            uiState.lastFocusedBeforeModal = null;
          }
        });
        modalObs.observe(modalEl, { attributes: true, attributeFilter: ['class'] });
        uiState.observers.push(modalObs);
      })(modals[i]);
    }
  }

  function isAnyModalOpen() {
    return Boolean(document.querySelector('.modal-overlay.open'));
  }

  function bindKeyboardErgonomics() {
    // [T0734] Cô lập phím WASD / E khi đang gõ tên Danh Tướng trong #input-general-name
    var inputGeneral = byId('input-general-name');
    if (inputGeneral) {
      inputGeneral.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          var btnSave = byId('btn-save-record');
          if (btnSave && !btnSave.disabled) {
            btnSave.click();
          }
          e.stopPropagation();
          return;
        }
        if (e.key === 'Escape') {
          if (typeof window.dongBangXepHang === 'function') {
            window.dongBangXepHang();
          }
          e.stopPropagation();
          return;
        }
        // Ngăn phím di chuyển/tương tác nhân vật rò rỉ ra window khi đang gõ chữ
        e.stopPropagation();
      });

      inputGeneral.addEventListener('keyup', function (e) {
        e.stopPropagation();
      });
    }

    // [T0728, T0730] Phím tắt Escape đóng Bảng Vàng & Phím số 1..4 chọn thoại / ra lệnh
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.repeat) {
        return;
      }

      var targetTag = e.target && e.target.tagName ? e.target.tagName : '';
      if (/INPUT|TEXTAREA|SELECT/.test(targetTag) || (e.target && e.target.isContentEditable)) {
        return;
      }

      // Phím Escape đóng Bảng Xếp Hạng khi đang mở
      if (e.key === 'Escape') {
        var modalRank = byId('modal-bang-xep-hang');
        if (modalRank && modalRank.classList.contains('open')) {
          if (typeof window.dongBangXepHang === 'function') {
            window.dongBangXepHang();
          } else {
            modalRank.classList.remove('open');
          }
        }
        return;
      }

      // Phím số 1..4 cho lựa chọn hội thoại hoặc Lệnh chiến thuật Hồi 2 đang mở khóa
      if (/^[1-4]$/.test(e.key) && !isAnyModalOpen()) {
        var num = Number(e.key);
        var dialogueBox = byId('dialogue-box');
        if (dialogueBox && dialogueBox.style.display !== 'none') {
          var choiceBtns = dialogueBox.querySelectorAll('#dialogue-choices .choice-btn');
          if (choiceBtns[num - 1]) {
            e.preventDefault();
            choiceBtns[num - 1].click();
          }
          return;
        }

        var tacPanel = byId('tactical-panel');
        if (tacPanel && tacPanel.style.display !== 'none') {
          var cmdBtn = byId('cmd-btn-' + num);
          if (cmdBtn && cmdBtn.classList.contains('active') && !cmdBtn.classList.contains('disabled')) {
            e.preventDefault();
            cmdBtn.click();
          }
        }
      }
    });
  }

  /* ========================================================================
     HOOK ĐỒNG BỘ GIAO DIỆN SAU CÁC HÀM CHUYỂN CẢNH (100% BẢO TOÀN NGHIỆP VỤ)
     ======================================================================== */
  function syncAllCampaignUi() {
    syncHudTelemetry();
    syncActAndTacticalState();
    enhanceDialogueChoices();
    enhanceInventoryCards();
    enhanceLeaderboardRows();
  }

  function installNonInvasiveHooks() {
    var hookNames = [
      'capNhatHUD',
      'capNhatNhiemVuHienTai',
      'chuyenSangTranDo',
      'thiHanhLenh',
      'chonQuyetDinhDaoLamTuong',
      'hoanThanhHoi2',
      'chuyenSangHauChien',
      'moHoiThoaiNPC',
      'ketThucHoiThoai',
      'dongHoiThoai',
      'moHoiThoaiHauChien',
      'ketThucHoiThoaiHauChien',
      'dongHoiThoaiHauChien',
      'moTuiDo',
      'dongTuiDo',
      'hienThiBangXepHangTongKet',
      'taiBangVang',
      'luuBangVang',
      'dongBangXepHang',
      'choiLaiTuDau',
      'toggleGiongDoc'
    ];

    for (var i = 0; i < hookNames.length; i += 1) {
      (function (fnName) {
        var origFn = window[fnName];
        if (typeof origFn !== 'function' || origFn.__dclsA35Wrapped) {
          return;
        }

        var wrapped = function () {
          var result = origFn.apply(this, arguments);
          try {
            syncAllCampaignUi();
            // Lệnh 1..3 trong Hồi 2 có setTimeout chuyển trạng thái nút lệnh sau 1.0s–4.6s
            if (fnName === 'thiHanhLenh') {
              window.setTimeout(syncActAndTacticalState, 1300);
              window.setTimeout(syncActAndTacticalState, 4700);
            }
          } catch (_) {
            // Cô lập lỗi UI tuyệt đối, không ảnh hưởng logic game
          }
          return result;
        };

        wrapped.__dclsA35Wrapped = true;
        window[fnName] = wrapped;
      })(hookNames[i]);
    }
  }

  function init() {
    syncReducedMotionFlag();
    ensureButtonTypes(document);
    enhanceTopHudStatic();
    mountThreeActStepper();
    enhanceStagePanelsStatic();
    enhanceModalsStatic();
    attachUiObservers();
    bindKeyboardErgonomics();
    installNonInvasiveHooks();
    syncAllCampaignUi();

    // Lắng nghe thay đổi cấu hình giảm chuyển động từ game-runtime.js & hệ điều hành
    window.addEventListener('history-game-settings', syncReducedMotionFlag);
    if (window.matchMedia) {
      var mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', syncReducedMotionFlag);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window, document);
