/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE TACTICAL UI MODULE
 * File:        ui-pages/sa-ban-hud.js
 * Agent ID:    A32 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 4 — Quản lý bởi Tổng Công Trình Sư LEAD-04
 * Task Range:  T0652-T0672
 * Scope:       .site-header, #top-hud (.game-hud), #game-stage-wrapper > .top-hud,
 *              .voice-pulse (#voice-indicator), #lobby-screen (.stage-card,
 *              .lobby-profile-bar, .rpg-mode-feature-banner) trong sa-ban.html
 * Guarantee:   Bảo toàn 100% logic game loop 2D, vật lý, chấm điểm, ID/class,
 *              Firebase Auth/Firestore, SiteMusic, HistoryGame & su-quan-ao.js.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // [T0663] Khóa chống khởi tạo trùng lặp (Idempotent Singleton Guard)
  if (window.__DCLS_SABAN_HUD_BOOTED__) {
    return;
  }
  window.__DCLS_SABAN_HUD_BOOTED__ = true;

  var HIDDEN_ATTR = 'data-saban-hidden';
  var PAUSE_REASON = 'saban-hud-hidden';
  var AUX_LOOP_NAMES = { 'ambient-2d': true, 'sparks-2d': true };

  var state = {
    isHidden: Boolean(document.hidden || document.visibilityState === 'hidden'),
    speechCheckTimer: 0,
    speechPausedByVisibility: false,
    sheenRafId: 0,
    pendingSheenCard: null,
    pendingSheenX: 50,
    pendingSheenY: 0,
    defaultPhaseLabel: 'Ải Như Nguyệt',
    prevStats: {
      army: null,
      injured: null,
      treasury: null,
      morale: null,
      items: null
    },
    deltaTimers: new Map(),
    hudObserver: null,
    stageObserver: null
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function isReducedMotion() {
    var root = document.documentElement;
    if (root && root.classList.contains('hg-reduced-motion')) {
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

  function isCoarsePointer() {
    if (window.matchMedia) {
      return window.matchMedia('(pointer: coarse)').matches;
    }
    return false;
  }

  function parseFormattedInt(rawText, fallback) {
    if (typeof rawText !== 'string') {
      return fallback;
    }
    var digitsOnly = rawText.replace(/[^\d-]/g, '');
    if (!digitsOnly || digitsOnly === '-') {
      return fallback;
    }
    var parsed = parseInt(digitsOnly, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function clampRatio(val) {
    if (!Number.isFinite(val)) return 0;
    if (val < 0) return 0;
    if (val > 1) return 1;
    return Math.round(val * 1000) / 1000;
  }

  function stripInlineProps(el, props) {
    if (!el || !el.style) return;
    for (var i = 0; i < props.length; i += 1) {
      el.style.removeProperty(props[i]);
    }
  }

  /* ========================================================================
     [T0668] BỌC AN TOÀN HISTORYGAME.ADDLOOP CHO VÒNG LẶP NỀN PHỤ
     Nếu tập lệnh chạy trước khối khởi tạo #bg-canvas / #golden-ember-canvas,
     tự động chặn vẽ khi document.hidden để tiết kiệm 100% CPU/GPU nền.
     ======================================================================== */
  function guardHistoryGameAuxiliaryLoops() {
    if (!window.HistoryGame || typeof window.HistoryGame.addLoop !== 'function') {
      return;
    }
    if (window.HistoryGame.__dclsAuxGuarded) {
      return;
    }
    var origAddLoop = window.HistoryGame.addLoop;
    window.HistoryGame.addLoop = function (name, options) {
      if (AUX_LOOP_NAMES[name] && options && typeof options.render === 'function') {
        var origRender = options.render;
        var wrappedOptions = Object.assign({}, options, {
          render: function (delta, time, alpha) {
            if (document.hidden || state.isHidden) {
              return;
            }
            if (name === 'sparks-2d' && isReducedMotion()) {
              return;
            }
            return origRender(delta, time, alpha);
          }
        });
        return origAddLoop.call(this, name, wrappedOptions);
      }
      return origAddLoop.apply(this, arguments);
    };
    window.HistoryGame.__dclsAuxGuarded = true;
  }

  guardHistoryGameAuxiliaryLoops();

  /* ========================================================================
     [T0664] CHUẨN HÓA INLINE STYLE CỨNG TRÊN LOBBY & TOP-HUD ĐỂ ĐA CHỦ ĐỀ
     Tuyệt đối KHÔNG đụng tới style.display hoặc kích thước gốc của <canvas>.
     ======================================================================== */
  function normalizeHardcodedInlineStyles() {
    // 1. Nút Chọn Ải trong .top-hud đang gán cứng gradient xanh tối
    var stageMapBtns = document.querySelectorAll('.top-hud .btn-nav-back[onclick*="quayVeLobby"]');
    for (var i = 0; i < stageMapBtns.length; i += 1) {
      stageMapBtns[i].setAttribute('data-dcls-nav', 'stage-map');
      stripInlineProps(stageMapBtns[i], ['background', 'border-color']);
    }

    // 2. Banner tính năng Trận Đồ Nhập Vai 2D trên #lobby-screen
    var featureBanner = document.querySelector('#lobby-screen .rpg-mode-feature-banner');
    if (featureBanner && featureBanner.dataset.dclsEnhanced !== 'true') {
      featureBanner.dataset.dclsEnhanced = 'true';
      stripInlineProps(featureBanner, [
        'background',
        'border',
        'border-radius',
        'padding',
        'margin-bottom',
        'box-shadow'
      ]);

      var bannerHeading = featureBanner.querySelector('h3');
      if (bannerHeading) {
        bannerHeading.classList.add('dcls-feature-title');
        stripInlineProps(bannerHeading, ['font-family', 'font-size', 'color', 'margin-bottom']);
        var prevEl = bannerHeading.previousElementSibling;
        if (prevEl && prevEl.tagName === 'DIV') {
          prevEl.classList.add('dcls-feature-eyebrow');
          stripInlineProps(prevEl, [
            'background',
            'color',
            'font-size',
            'font-weight',
            'padding',
            'border-radius',
            'letter-spacing',
            'margin-bottom'
          ]);
        }
      }

      var bannerDesc = featureBanner.querySelector('p');
      if (bannerDesc) {
        bannerDesc.classList.add('dcls-feature-desc');
        stripInlineProps(bannerDesc, ['font-size', 'color', 'max-width', 'margin', 'line-height']);
      }

      var bannerBtns = featureBanner.querySelectorAll('button');
      for (var b = 0; b < bannerBtns.length; b += 1) {
        var bEl = bannerBtns[b];
        var onclickCode = bEl.getAttribute('onclick') || '';
        bEl.classList.add('dcls-feature-cta');
        if (onclickCode.indexOf('vaoThangSaBanChienDau') !== -1) {
          bEl.classList.add('dcls-feature-cta--primary');
        } else {
          bEl.classList.add('dcls-feature-cta--secondary');
        }
        bEl.removeAttribute('onmouseover');
        bEl.removeAttribute('onmouseout');
        stripInlineProps(bEl, [
          'background',
          'color',
          'border',
          'padding',
          'border-radius',
          'font-weight',
          'font-size',
          'box-shadow',
          'transition',
          'transform'
        ]);
      }
    }

    // 3. Các nút .btn-enter-stage trong thẻ chọn ải (.stage-card) có !important inline
    var enterBtns = document.querySelectorAll('#lobby-screen .btn-enter-stage');
    for (var k = 0; k < enterBtns.length; k += 1) {
      var btn = enterBtns[k];
      var parentWrap = btn.parentElement;
      if (parentWrap && parentWrap.tagName === 'DIV' && !parentWrap.classList.contains('stage-card__content')) {
        parentWrap.classList.add('dcls-stage-actions');
      }

      var actionAttr = btn.getAttribute('onclick') || '';
      if (actionAttr.indexOf('vaoSaBan3D') !== -1) {
        btn.setAttribute('data-stage-cta', '3d-gold');
      } else if (actionAttr.indexOf('vaoThangSaBanNhuNguyet') !== -1) {
        btn.setAttribute('data-stage-cta', 'combat-jade');
      } else if (actionAttr.indexOf('vaoThangSaBanChienDau') !== -1) {
        btn.setAttribute('data-stage-cta', 'combat-vermilion');
      } else if (actionAttr.indexOf('vaoAi') !== -1) {
        btn.setAttribute('data-stage-cta', 'camp');
      }

      stripInlineProps(btn, [
        'background',
        'border',
        'border-color',
        'color',
        'font-weight',
        'box-shadow'
      ]);
    }
  }

  /* ========================================================================
     [T0665] COMPACT TACTICAL COMMAND HUD — MICRO-METERS & DUAL-HUD SYNC
     Đồng bộ thời gian thực giữa .top-hud (trong trận) và #top-hud (ngoài),
     cập nhật thanh vi lượng GPU scaleX và phản hồi delta không giật chiều rộng.
     ======================================================================== */
  function ensureHudMeter(containerEl, initialRatio) {
    if (!containerEl) return;
    var meter = containerEl.querySelector('.dcls-hud-meter');
    if (!meter) {
      meter = document.createElement('span');
      meter.className = 'dcls-hud-meter';
      meter.setAttribute('aria-hidden', 'true');
      var fill = document.createElement('span');
      fill.className = 'dcls-hud-meter__fill';
      meter.appendChild(fill);
      containerEl.appendChild(meter);
    }
    containerEl.style.setProperty('--hud-fill-ratio', String(clampRatio(initialRatio)));
  }

  function flashStatDelta(containers, prevVal, nextVal, invertPositive) {
    if (prevVal === null || prevVal === nextVal || state.isHidden || isReducedMotion()) {
      return;
    }
    var isGood = invertPositive ? (nextVal < prevVal) : (nextVal > prevVal);
    var cls = isGood ? 'is-delta-up' : 'is-delta-down';

    for (var i = 0; i < containers.length; i += 1) {
      var box = containers[i];
      if (!box) continue;
      box.classList.remove('is-delta-up', 'is-delta-down');
      box.classList.add(cls);

      var prevTimer = state.deltaTimers.get(box);
      if (prevTimer) {
        window.clearTimeout(prevTimer);
      }
      (function (targetBox) {
        var tid = window.setTimeout(function () {
          targetBox.classList.remove('is-delta-up', 'is-delta-down');
          state.deltaTimers.delete(targetBox);
        }, 420);
        state.deltaTimers.set(targetBox, tid);
      })(box);
    }
  }

  function getActiveCampaignBaselineArmy() {
    if (typeof window.currentStageId === 'number' && window.currentStageId === 1) {
      return 50000;
    }
    return 35000;
  }

  function syncAllHudStats() {
    var elQuanLuc = byId('hud-quan-luc');
    var elThuongBinh = byId('hud-thuong-binh');
    var elNganKho = byId('hud-ngan-kho');
    var elNhanDao = byId('hud-nhan-dao');
    var elInvCount = byId('hud-inventory-count');

    var elOuterArmy = byId('hud-army');
    var elOuterInjured = byId('hud-injured');
    var elOuterTreasury = byId('hud-treasury');
    var elOuterPoints = byId('hud-points');
    var elOuterItems = byId('hud-items');

    var boxInnerArmy = byId('stat-item-quan-luc');
    var boxInnerInjured = byId('stat-item-thuong-binh');
    var boxInnerTreasury = byId('stat-item-ngan-kho');
    var boxInnerMorale = byId('stat-item-nhan-dao');

    var boxOuterArmy = byId('hud-box-army');
    var boxOuterInjured = byId('hud-box-injured');
    var boxOuterTreasury = byId('hud-box-treasury');
    var boxOuterPoints = byId('hud-box-points');

    // Đọc số thực tế từ cụm HUD sân khấu (hoặc fallback sang cụm HUD ngoài)
    var rawArmyText = elQuanLuc ? elQuanLuc.textContent.trim() : (elOuterArmy ? elOuterArmy.textContent.trim() : '35.000');
    var rawInjuredText = elThuongBinh ? elThuongBinh.textContent.trim() : (elOuterInjured ? elOuterInjured.textContent.trim() : '0');
    var rawTreasuryText = elNganKho ? elNganKho.textContent.trim() : (elOuterTreasury ? elOuterTreasury.textContent.trim() : '10.000');
    var rawMoraleText = elNhanDao ? elNhanDao.textContent.trim() : (elOuterPoints ? elOuterPoints.textContent.trim() : '100');
    var rawInvText = elInvCount ? elInvCount.textContent.trim() : '0';

    var armyVal = parseFormattedInt(rawArmyText, 35000);
    var injuredVal = parseFormattedInt(rawInjuredText, 0);
    var treasuryVal = parseFormattedInt(rawTreasuryText, 10000);
    var moraleVal = parseFormattedInt(rawMoraleText, 100);
    var invVal = parseFormattedInt(rawInvText, 0);

    // Đồng bộ sang #top-hud ngoài để 2 cụm HUD không bao giờ lệch dữ liệu
    if (elOuterArmy && elQuanLuc && elOuterArmy.textContent !== rawArmyText) {
      elOuterArmy.textContent = rawArmyText;
    }
    if (elOuterInjured && elThuongBinh && elOuterInjured.textContent !== rawInjuredText) {
      elOuterInjured.textContent = rawInjuredText;
    }
    if (elOuterTreasury && elNganKho && elOuterTreasury.textContent !== rawTreasuryText) {
      elOuterTreasury.textContent = rawTreasuryText;
    }
    if (elOuterPoints && elNhanDao && elOuterPoints.textContent !== rawMoraleText) {
      elOuterPoints.textContent = rawMoraleText;
    }
    if (elOuterItems && elInvCount) {
      var formattedItems = invVal + ' / 4';
      if (elOuterItems.textContent !== formattedItems) {
        elOuterItems.textContent = formattedItems;
      }
    }

    // Tính tỷ lệ thanh vi lượng (Micro-Meter) chuẩn quân cơ
    var maxArmy = Math.max(getActiveCampaignBaselineArmy(), armyVal, 1);
    var armyRatio = clampRatio(armyVal / maxArmy);
    var injuredRatio = clampRatio(injuredVal / Math.max(5000, maxArmy * 0.2));
    var treasuryRatio = clampRatio(treasuryVal / Math.max(10000, treasuryVal));
    var moraleRatio = clampRatio(moraleVal / 120);

    ensureHudMeter(boxInnerArmy, armyRatio);
    ensureHudMeter(boxOuterArmy, armyRatio);
    ensureHudMeter(boxInnerInjured, injuredRatio);
    ensureHudMeter(boxOuterInjured, injuredRatio);
    ensureHudMeter(boxInnerTreasury, treasuryRatio);
    ensureHudMeter(boxOuterTreasury, treasuryRatio);
    ensureHudMeter(boxInnerMorale, moraleRatio);
    ensureHudMeter(boxOuterPoints, moraleRatio);

    // Cảnh báo trực quan khi thương binh phát sinh hoặc quân lực/nhân đạo xuống thấp
    if (boxInnerInjured) {
      boxInnerInjured.classList.toggle('has-injured', injuredVal > 0);
      boxInnerInjured.classList.toggle('is-critical', injuredVal >= 3500);
    }
    if (boxOuterInjured) {
      boxOuterInjured.classList.toggle('is-critical', injuredVal >= 3500);
    }
    if (boxInnerArmy) {
      boxInnerArmy.classList.toggle('is-critical', armyRatio < 0.35);
    }
    if (boxOuterArmy) {
      boxOuterArmy.classList.toggle('is-critical', armyRatio < 0.35);
    }
    if (boxInnerMorale) {
      boxInnerMorale.classList.toggle('is-critical', moraleVal < 50);
    }
    if (boxOuterPoints) {
      boxOuterPoints.classList.toggle('is-critical', moraleVal < 50);
    }

    // Phát hiệu ứng vi chuyển động ngắn khi số liệu biến đổi
    flashStatDelta([boxInnerArmy, boxOuterArmy], state.prevStats.army, armyVal, false);
    flashStatDelta([boxInnerInjured, boxOuterInjured], state.prevStats.injured, injuredVal, true);
    flashStatDelta([boxInnerTreasury, boxOuterTreasury], state.prevStats.treasury, treasuryVal, false);
    flashStatDelta([boxInnerMorale, boxOuterPoints], state.prevStats.morale, moraleVal, false);

    state.prevStats.army = armyVal;
    state.prevStats.injured = injuredVal;
    state.prevStats.treasury = treasuryVal;
    state.prevStats.morale = moraleVal;
    state.prevStats.items = invVal;
  }

  function setupHudAccessibilityAndObserver() {
    // Bổ sung hỗ trợ bàn phím cho ô Túi Đồ có onclick trên #top-hud
    var clickableStatBoxes = document.querySelectorAll('#top-hud .hud-stat-box[onclick]');
    for (var i = 0; i < clickableStatBoxes.length; i += 1) {
      var box = clickableStatBoxes[i];
      if (!box.hasAttribute('role')) box.setAttribute('role', 'button');
      if (!box.hasAttribute('tabindex')) box.setAttribute('tabindex', '0');
      box.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.click();
        }
      });
    }

    syncAllHudStats();

    if (typeof MutationObserver === 'function' && !state.hudObserver) {
      var watchedIds = [
        'hud-quan-luc',
        'hud-thuong-binh',
        'hud-ngan-kho',
        'hud-nhan-dao',
        'hud-inventory-count'
      ];
      state.hudObserver = new MutationObserver(function () {
        syncAllHudStats();
      });
      for (var w = 0; w < watchedIds.length; w += 1) {
        var target = byId(watchedIds[w]);
        if (target) {
          state.hudObserver.observe(target, {
            childList: true,
            characterData: true,
            subtree: true
          });
        }
      }
    }
  }

  /* ========================================================================
     [T0666] CHỈ BÁO THUYẾT MINH (.voice-pulse) & SPEECHSYNTHESIS LIVE SYNC
     Nâng cấp sóng âm 3 thanh cho cả #btn-toggle-voice (.site-header) và
     #btn-voice (.top-hud), đồng bộ trạng thái Bật/Tắt và sóng đang phát đọc.
     ======================================================================== */
  function buildVoicePulseBars(pulseEl) {
    if (!pulseEl || pulseEl.dataset.dclsBarsReady === 'true') {
      return;
    }
    pulseEl.dataset.dclsBarsReady = 'true';
    pulseEl.setAttribute('aria-hidden', 'true');
    pulseEl.innerHTML =
      '<i class="voice-pulse__bar"></i>' +
      '<i class="voice-pulse__bar"></i>' +
      '<i class="voice-pulse__bar"></i>';
  }

  function readVoiceEnabledState() {
    /* global gameState */
    try {
      if (typeof gameState !== 'undefined' && gameState && typeof gameState.cheDoGiongDoc === 'boolean') {
        return gameState.cheDoGiongDoc;
      }
    } catch (_) {}

    var stageTxt = byId('txt-voice-status');
    if (stageTxt && stageTxt.textContent) {
      return stageTxt.textContent.trim().toLowerCase() !== 'tắt';
    }
    try {
      var saved = window.localStorage.getItem('giongDocBat');
      if (saved === 'false') return false;
    } catch (_) {}
    return true;
  }

  function isSpeechCurrentlySpeaking() {
    if (!('speechSynthesis' in window) || !window.speechSynthesis) {
      return false;
    }
    return Boolean(window.speechSynthesis.speaking && !window.speechSynthesis.paused);
  }

  function applyVoiceSpeakingIndicator(speakingNow) {
    var activeSpeak = Boolean(speakingNow && !state.isHidden && readVoiceEnabledState());
    var pulses = document.querySelectorAll('.voice-pulse');
    for (var i = 0; i < pulses.length; i += 1) {
      pulses[i].classList.toggle('speaking', activeSpeak);
    }

    var headerBtn = byId('btn-toggle-voice');
    var stageBtn = byId('btn-voice');
    if (headerBtn) {
      if (activeSpeak) headerBtn.setAttribute('data-voice-speaking', 'true');
      else headerBtn.removeAttribute('data-voice-speaking');
    }
    if (stageBtn) {
      if (activeSpeak) stageBtn.setAttribute('data-voice-speaking', 'true');
      else stageBtn.removeAttribute('data-voice-speaking');
    }
  }

  function stopSpeechWatchTimer() {
    if (state.speechCheckTimer) {
      window.clearInterval(state.speechCheckTimer);
      state.speechCheckTimer = 0;
    }
  }

  function startSpeechWatchTimer() {
    stopSpeechWatchTimer();
    if (state.isHidden) return;

    state.speechCheckTimer = window.setInterval(function () {
      if (state.isHidden) {
        applyVoiceSpeakingIndicator(false);
        stopSpeechWatchTimer();
        return;
      }
      var speaking = isSpeechCurrentlySpeaking();
      applyVoiceSpeakingIndicator(speaking);
      if (!speaking && (!window.speechSynthesis || !window.speechSynthesis.pending)) {
        stopSpeechWatchTimer();
      }
    }, 220);
  }

  function syncVoiceButtonsUI() {
    var enabled = readVoiceEnabledState();
    var headerBtn = byId('btn-toggle-voice');
    var headerTxt = byId('voice-btn-text');
    var headerIcon = headerBtn ? headerBtn.querySelector('.icon') : null;
    var stageBtn = byId('btn-voice');
    var stageTxt = byId('txt-voice-status');

    if (headerBtn) {
      headerBtn.classList.toggle('active', enabled);
      headerBtn.setAttribute('aria-pressed', String(enabled));
    }
    if (headerTxt) {
      headerTxt.textContent = enabled ? 'Giọng Đọc: Bật' : 'Giọng Đọc: Tắt';
    }
    if (headerIcon) {
      headerIcon.textContent = enabled ? '🔊' : '🔇';
    }

    if (stageBtn) {
      stageBtn.classList.toggle('active', enabled);
      stageBtn.classList.toggle('is-voice-muted', !enabled);
      stageBtn.setAttribute('aria-pressed', String(enabled));
    }
    if (stageTxt) {
      stageTxt.textContent = enabled ? 'Bật' : 'Tắt';
    }

    if (!enabled) {
      applyVoiceSpeakingIndicator(false);
      stopSpeechWatchTimer();
    } else {
      applyVoiceSpeakingIndicator(isSpeechCurrentlySpeaking());
    }
  }

  function setupVoiceIndicatorAndHooks() {
    var headerPulse = byId('voice-indicator');
    if (headerPulse) {
      buildVoicePulseBars(headerPulse);
    }

    var stageVoiceBtn = byId('btn-voice');
    if (stageVoiceBtn && !stageVoiceBtn.querySelector('.voice-pulse')) {
      var stagePulse = document.createElement('span');
      stagePulse.className = 'voice-pulse';
      stagePulse.id = 'hud-voice-indicator';
      buildVoicePulseBars(stagePulse);
      stageVoiceBtn.insertBefore(stagePulse, stageVoiceBtn.firstChild);
    }

    // Lắng nghe click trên cả 2 nút giọng đọc để đồng bộ chéo và lưu localStorage
    var voiceBtnIds = ['btn-toggle-voice', 'btn-voice'];
    for (var i = 0; i < voiceBtnIds.length; i += 1) {
      var vBtn = byId(voiceBtnIds[i]);
      if (vBtn) {
        vBtn.addEventListener('click', function () {
          window.setTimeout(function () {
            var enabledNow = readVoiceEnabledState();
            try {
              window.localStorage.setItem('giongDocBat', String(enabledNow));
            } catch (_) {}
            syncVoiceButtonsUI();
          }, 0);
        });
      }
    }

    // Bọc không xâm lấn window.speechSynthesis.speak / cancel (bảo toàn 100% onend gốc)
    if ('speechSynthesis' in window && window.speechSynthesis && !window.speechSynthesis.__dclsVoiceHooked) {
      var synth = window.speechSynthesis;
      try {
        var origSpeak = synth.speak;
        var origCancel = synth.cancel;

        if (typeof origSpeak === 'function') {
          synth.speak = function (utterance) {
            if (utterance && typeof utterance.addEventListener === 'function') {
              utterance.addEventListener('start', function () {
                applyVoiceSpeakingIndicator(true);
                startSpeechWatchTimer();
              });
              utterance.addEventListener('end', function () {
                applyVoiceSpeakingIndicator(false);
                stopSpeechWatchTimer();
              });
              utterance.addEventListener('error', function () {
                applyVoiceSpeakingIndicator(false);
                stopSpeechWatchTimer();
              });
              utterance.addEventListener('pause', function () {
                applyVoiceSpeakingIndicator(false);
              });
              utterance.addEventListener('resume', function () {
                applyVoiceSpeakingIndicator(true);
                startSpeechWatchTimer();
              });
            }
            var res = origSpeak.apply(synth, arguments);
            applyVoiceSpeakingIndicator(true);
            startSpeechWatchTimer();
            return res;
          };
        }

        if (typeof origCancel === 'function') {
          synth.cancel = function () {
            var res = origCancel.apply(synth, arguments);
            applyVoiceSpeakingIndicator(false);
            stopSpeechWatchTimer();
            return res;
          };
        }

        synth.__dclsVoiceHooked = true;
      } catch (_) {
        // Một số môi trường khóa thuộc tính WebIDL; fallback nhẹ khi click/phát câu thoại
      }
    }

    syncVoiceButtonsUI();
  }

  /* ========================================================================
     [T0667] NÂNG CẤP THẺ CHỌN CHIẾN DỊCH (#lobby-screen .stage-card)
     - A11y bàn phím cho thẻ đang phát triển (.stage-card.locked)
     - Ánh kim định hướng theo con trỏ chuột (tự tắt khi cảm ứng / giảm chuyển động)
     - Đồng bộ nhãn #header-phase-badge theo chiến dịch đang trỏ chọn
     ======================================================================== */
  function setPhaseBadge(text, tone) {
    var badge = byId('header-phase-badge');
    if (!badge) return;
    badge.textContent = text;
    if (tone) {
      badge.setAttribute('data-phase-tone', tone);
    } else {
      badge.removeAttribute('data-phase-tone');
    }
  }

  function flushCardSheen() {
    state.sheenRafId = 0;
    if (!state.pendingSheenCard || state.isHidden) return;
    state.pendingSheenCard.style.setProperty('--card-spot-x', state.pendingSheenX.toFixed(1) + '%');
    state.pendingSheenCard.style.setProperty('--card-spot-y', state.pendingSheenY.toFixed(1) + '%');
  }

  function setupLobbyCampaignCards() {
    var phaseBadge = byId('header-phase-badge');
    if (phaseBadge && phaseBadge.textContent.trim()) {
      state.defaultPhaseLabel = phaseBadge.textContent.trim();
    }

    var cards = document.querySelectorAll('#lobby-screen .stage-card');
    for (var i = 0; i < cards.length; i += 1) {
      (function (card) {
        // Xác định nhãn ấn hiệu tương ứng cho từng chiến dịch
        var phaseLabel = state.defaultPhaseLabel;
        var phaseTone = '';
        if (card.id === 'stage-card-1') {
          phaseLabel = 'Ải 1 · Như Nguyệt 1077';
          phaseTone = '';
        } else if (card.id === 'stage-card-2' || card.classList.contains('stage-card--bachdang')) {
          phaseLabel = 'Ải 2 · Bạch Đằng 938';
          phaseTone = 'jade';
        } else if (card.classList.contains('locked')) {
          phaseLabel = 'Ải 3 · Chi Lăng 1427';
          phaseTone = 'muted';
        }

        // Bổ sung A11y bàn phím cho thẻ khóa (<article onclick="...">)
        if (card.classList.contains('locked') && card.hasAttribute('onclick')) {
          if (!card.hasAttribute('role')) card.setAttribute('role', 'button');
          if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
          var titleEl = card.querySelector('.stage-card__title');
          if (titleEl && !card.hasAttribute('aria-label')) {
            card.setAttribute('aria-label', titleEl.textContent.trim() + ' — Đang phát triển, nhấn để xem chi tiết');
          }
          card.addEventListener('keydown', function (ev) {
            if (ev.target !== card) return;
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              card.click();
            }
          });
        }

        // Cập nhật #header-phase-badge khi di chuột hoặc focus vào thẻ chiến dịch
        card.addEventListener('pointerenter', function () {
          setPhaseBadge(phaseLabel, phaseTone);
        });
        card.addEventListener('focusin', function () {
          setPhaseBadge(phaseLabel, phaseTone);
        });
        card.addEventListener('pointerleave', function () {
          setPhaseBadge(state.defaultPhaseLabel, '');
        });
        card.addEventListener('focusout', function (ev) {
          if (!card.contains(ev.relatedTarget)) {
            setPhaseBadge(state.defaultPhaseLabel, '');
          }
        });

        // Ánh kim sơn mài tinh tế theo vị trí chuột (chỉ chạy trên chuột tinh, không chạy khi ẩn tab)
        card.addEventListener('pointermove', function (ev) {
          if (state.isHidden || ev.pointerType === 'touch' || isCoarsePointer() || isReducedMotion()) {
            return;
          }
          var rect = card.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          state.pendingSheenCard = card;
          state.pendingSheenX = ((ev.clientX - rect.left) / rect.width) * 100;
          state.pendingSheenY = ((ev.clientY - rect.top) / rect.height) * 100;
          if (!state.sheenRafId) {
            state.sheenRafId = window.requestAnimationFrame(flushCardSheen);
          }
        }, { passive: true });
      })(cards[i]);
    }
  }

  /* ========================================================================
     [T0669–T0671] QUẢN LÝ TẠM DỪNG VÒNG LẶP NỀN PHỤ KHI document.hidden
     - Hạ chuẩn z-index #golden-ember-canvas xuống dưới --z-modal / --z-copilot
     - Đóng băng hoạt họa CSS qua html[data-saban-hidden="true"]
     - Hủy sạch bộ tạo tia lửa mồ côi (.stage-btn-spark) khi chuyển tab / blur
     - Tạm dừng HistoryGame (vòng lặp hạt nền ambient-2d & sparks-2d) và đồng bộ lại khi mở lại
     ======================================================================== */
  function normalizeAuxiliaryCanvases() {
    var bgCanvas = byId('bg-canvas');
    if (bgCanvas) {
      bgCanvas.setAttribute('aria-hidden', 'true');
    }

    var emberCanvas = byId('golden-ember-canvas');
    if (emberCanvas) {
      emberCanvas.setAttribute('aria-hidden', 'true');
      // Chuẩn hóa z-index từ 999999 xuống --z-popover (1200) để không đè Modal (2000) & Copilot (2400)
      emberCanvas.style.zIndex = '1200';
      if (isReducedMotion()) {
        emberCanvas.style.display = 'none';
      } else {
        emberCanvas.style.display = '';
      }
    }
  }

  function clearOrphanButtonSparks() {
    var enterBtns = document.querySelectorAll('.btn-enter-stage');
    for (var i = 0; i < enterBtns.length; i += 1) {
      try {
        enterBtns[i].dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }));
      } catch (_) {}
    }

    var straySparks = document.querySelectorAll('.stage-btn-spark');
    for (var s = 0; s < straySparks.length; s += 1) {
      if (straySparks[s].parentNode) {
        straySparks[s].parentNode.removeChild(straySparks[s]);
      }
    }
  }

  function clearAllDeltaTimers() {
    state.deltaTimers.forEach(function (tid, box) {
      window.clearTimeout(tid);
      if (box) box.classList.remove('is-delta-up', 'is-delta-down');
    });
    state.deltaTimers.clear();
  }

  function applyVisibilityState(hiddenNow) {
    state.isHidden = Boolean(hiddenNow);
    var root = document.documentElement;
    var bgCanvas = byId('bg-canvas');
    var emberCanvas = byId('golden-ember-canvas');

    if (state.isHidden) {
      if (root) root.setAttribute(HIDDEN_ATTR, 'true');

      if (state.sheenRafId) {
        window.cancelAnimationFrame(state.sheenRafId);
        state.sheenRafId = 0;
      }
      stopSpeechWatchTimer();
      clearAllDeltaTimers();
      clearOrphanButtonSparks();

      if (bgCanvas) bgCanvas.style.visibility = 'hidden';
      if (emberCanvas) emberCanvas.style.visibility = 'hidden';

      if (window.HistoryGame && typeof window.HistoryGame.pause === 'function') {
        window.HistoryGame.pause(PAUSE_REASON);
      }

      if ('speechSynthesis' in window && window.speechSynthesis && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        try {
          window.speechSynthesis.pause();
          state.speechPausedByVisibility = true;
        } catch (_) {}
      }
      applyVoiceSpeakingIndicator(false);
    } else {
      if (root) root.removeAttribute(HIDDEN_ATTR);

      normalizeAuxiliaryCanvases();
      if (bgCanvas) bgCanvas.style.visibility = '';
      if (emberCanvas && !isReducedMotion()) emberCanvas.style.visibility = '';

      if (window.HistoryGame && typeof window.HistoryGame.resume === 'function') {
        window.HistoryGame.resume(PAUSE_REASON);
      }

      if (state.speechPausedByVisibility && 'speechSynthesis' in window && window.speechSynthesis) {
        state.speechPausedByVisibility = false;
        try {
          if (readVoiceEnabledState()) {
            window.speechSynthesis.resume();
          } else {
            window.speechSynthesis.cancel();
          }
        } catch (_) {}
      }

      syncAllHudStats();
      syncVoiceButtonsUI();
      if (isSpeechCurrentlySpeaking()) {
        startSpeechWatchTimer();
      }
    }
  }

  function setupVisibilityAndMotionLifecycle() {
    document.addEventListener('visibilitychange', function () {
      applyVisibilityState(Boolean(document.hidden || document.visibilityState === 'hidden'));
    });

    window.addEventListener('pagehide', function () {
      applyVisibilityState(true);
    });

    window.addEventListener('pageshow', function () {
      applyVisibilityState(Boolean(document.hidden));
    });

    window.addEventListener('blur', function () {
      clearOrphanButtonSparks();
    });

    window.addEventListener('history-game-settings', function () {
      normalizeAuxiliaryCanvases();
    });

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var onMotionChange = function () {
        normalizeAuxiliaryCanvases();
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onMotionChange);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(onMotionChange);
      }
    }

    // Quan sát thời điểm #game-stage-wrapper chuyển sang hiển thị để đồng bộ tức thì HUD & Voice
    var stageWrapper = byId('game-stage-wrapper');
    if (stageWrapper && typeof MutationObserver === 'function' && !state.stageObserver) {
      state.stageObserver = new MutationObserver(function () {
        syncAllHudStats();
        syncVoiceButtonsUI();
      });
      state.stageObserver.observe(stageWrapper, {
        attributes: true,
        attributeFilter: ['style', 'class']
      });
    }
  }

  /* ========================================================================
     [T0672] KHỞI TẠO & XUẤT API CHẨN ĐOÁN AN TOÀN (window.DclsSaBanHud)
     ======================================================================== */
  function bootSaBanHud() {
    guardHistoryGameAuxiliaryLoops();
    normalizeHardcodedInlineStyles();
    normalizeAuxiliaryCanvases();
    setupHudAccessibilityAndObserver();
    setupVoiceIndicatorAndHooks();
    setupLobbyCampaignCards();
    setupVisibilityAndMotionLifecycle();
    applyVisibilityState(Boolean(document.hidden || document.visibilityState === 'hidden'));

    // Kiểm tra lại một nhịp ngắn phòng trường hợp #golden-ember-canvas được gắn sau DOMContentLoaded
    window.setTimeout(function () {
      normalizeHardcodedInlineStyles();
      normalizeAuxiliaryCanvases();
      syncAllHudStats();
      syncVoiceButtonsUI();
    }, 60);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSaBanHud, { once: true });
  } else {
    bootSaBanHud();
  }

  window.DclsSaBanHud = Object.freeze({
    version: '1.0.0',
    agent: 'A32',
    taskRange: 'T0652-T0672',
    refreshHud: syncAllHudStats,
    syncVoiceUI: syncVoiceButtonsUI,
    isHidden: function () {
      return state.isHidden;
    }
  });
})(window, document);
