/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI MODULE
 * File:        ui-pages/thao-truong-battle.js
 * Agent ID:    A29 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 3 — Quản lý bởi Tổng Công Trình Sư LEAD-03
 * Task Range:  T0589–T0609
 * Scope:       #panel-battle-mode (#battle-view-lobby, #battle-view-waiting,
 *              #battle-view-arena, #battle-view-result) trong thao-truong.html
 * Guarantee:   Bảo toàn 100% logic Firestore realtime (battleRooms), thuật toán
 *              trộn đề Fisher-Yates, chấm điểm 1v1, Điểm Thái Bình & Quân sư AI.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // [T0609] Khóa chống khởi tạo trùng lặp (Idempotent Singleton Guard)
  if (window.__DCLS_BATTLE_UI_BOOTED__) {
    return;
  }
  window.__DCLS_BATTLE_UI_BOOTED__ = true;

  var BOT_TIERS = Object.freeze({
    rookie: {
      id: 'rookie',
      label: 'Tân Binh',
      sub: 'ELO 1050 · 15s',
      intervalMs: 15000,
      accuracy: 0.65,
      botName: 'Quân Sư Tập Sự (ELO 1050)'
    },
    standard: {
      id: 'standard',
      label: 'Hiệu Úy',
      sub: 'ELO 1450 · 12s',
      intervalMs: 12000,
      accuracy: 0.80,
      botName: 'Tướng Quân Ảo (Bot)'
    },
    grandmaster: {
      id: 'grandmaster',
      label: 'Đại Tướng',
      sub: 'ELO 1850 · 8s',
      intervalMs: 8000,
      accuracy: 0.92,
      botName: 'Đại Tướng Quân AI (ELO 1850)'
    }
  });

  var state = {
    selectedBotTier: 'standard',
    currentStage: 'idle',
    shieldOwnedByBattle: false,
    wasArenaVisible: false,
    lastVictorySoundAt: 0,
    observers: []
  };

  var copyFeedbackTimers = new WeakMap();
  var skipNextOnclickCopy = false;

  function byId(id) {
    return document.getElementById(id);
  }

  function isElementVisible(el) {
    if (!el) return false;
    return el.style.display !== 'none' && !el.hidden;
  }

  /**
   * [T0606] Kết xuất biểu tượng Vector Đông Sơn từ window.DclsIcons (nếu có),
   * kèm fallback SVG nội tuyến gọn nhẹ khi chạy độc lập.
   */
  function renderHeritageIcon(name, size, fallbackEmoji) {
    var px = size || 20;
    if (window.DclsIcons && typeof window.DclsIcons.svg === 'function' && window.DclsIcons.has(name)) {
      return '<span class="dcls-battle-svg-icon" aria-hidden="true">' +
        window.DclsIcons.svg(name, px, 'dcls-icon') +
        '</span>';
    }
    return '<span class="dcls-battle-svg-icon" aria-hidden="true">' + (fallbackEmoji || '⚔️') + '</span>';
  }

  /**
   * [T0590] Gỡ bỏ các thuộc tính màu/nền inline chỉ dành cho nền tối trong markup cũ
   * để hệ biến --dcls-* tự động thích ứng mượt giữa Sơn Mài (Dark) & Trúc Thư (Light).
   * Tuyệt đối KHÔNG đụng tới style.display hoặc style.width của thanh tiến độ!
   */
  function cleanStaticInlineColors(el, props) {
    if (!el || !el.style) return;
    for (var i = 0; i < props.length; i += 1) {
      el.style.removeProperty(props[i]);
    }
  }

  /* ========================================================================
     [T0591–T0595] VIEW 1: SẢNH ĐẤU TRƯỜNG CỜ VUA × ĐẠI VIỆT (#battle-view-lobby)
     ======================================================================== */
  function enhanceLobbyView() {
    var lobbyEl = byId('battle-view-lobby');
    if (!lobbyEl || lobbyEl.dataset.dclsEnhanced === 'true') return;
    lobbyEl.dataset.dclsEnhanced = 'true';

    // 1. Nâng cấp Hero Banner Kỳ Đài
    var heroBox = lobbyEl.firstElementChild;
    if (heroBox && heroBox.tagName === 'DIV' && !heroBox.classList.contains('battle-lobby-cards')) {
      heroBox.classList.add('dcls-battle-hero');
      cleanStaticInlineColors(heroBox, ['max-width', 'margin']);

      var h3 = heroBox.querySelector('h3');
      var desc = heroBox.querySelector('p');
      if (h3) {
        h3.classList.add('dcls-battle-hero__title');
        cleanStaticInlineColors(h3, ['color', 'font-size', 'margin']);
      }
      if (desc) {
        desc.classList.add('dcls-battle-hero__desc');
        cleanStaticInlineColors(desc, ['color', 'font-size', 'margin']);
      }

      var kicker = document.createElement('div');
      kicker.className = 'dcls-battle-hero__kicker';
      kicker.innerHTML = renderHeritageIcon('crossed-swords', 15, '⚔️') +
        '<span>Kỳ Đài Đối Kháng Trực Tuyến · Thể Thức Cờ Chớp 1v1</span>';
      heroBox.insertBefore(kicker, heroBox.firstChild);

      var telemetry = document.createElement('div');
      telemetry.className = 'dcls-battle-telemetry';
      telemetry.innerHTML =
        '<span class="dcls-battle-telemetry__pill"><strong>10</strong> Câu Chuẩn Khảo Thí</span>' +
        '<span class="dcls-battle-telemetry__pill"><strong>03:00</strong> Đồng Hồ Tốc Chiến</span>' +
        '<span class="dcls-battle-telemetry__pill"><strong>100</strong> Điểm Tuyệt Đối</span>' +
        '<span class="dcls-battle-telemetry__pill"><strong>+50</strong> Điểm Thái Bình</span>';
      heroBox.appendChild(telemetry);
    }

    // 2. Nâng cấp 3 Thẻ Lệnh Bài Chiến Thuật (Tạo phòng · Nhập mã · Đấu máy)
    var cards = lobbyEl.querySelectorAll('.battle-lobby-cards > .battle-card');
    var cardMeta = [
      { code: '01 · KHỞI LẬP KỲ ĐÀI', tag: 'Chủ Phòng', icon: 'imperial-gate', fallback: '🏰' },
      { code: '02 · LỆNH BÀI HỔ PHÙ', tag: 'Mã OTP 6 Ký Tự', icon: 'imperial-seal', fallback: '🔑' },
      { code: '03 · ĐỐI LUYỆN QUÂN SƯ', tag: 'Kỳ Đài AI', icon: 'copilot-scholar', fallback: '🤖' }
    ];

    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var meta = cardMeta[i];
      if (!meta) continue;

      var rankBar = document.createElement('div');
      rankBar.className = 'dcls-battle-card-rank';
      rankBar.innerHTML =
        '<span>' + meta.code + '</span>' +
        '<span class="dcls-battle-card-rank__tag">' + meta.tag + '</span>';
      card.insertBefore(rankBar, card.firstChild);

      var iconEl = card.querySelector('.battle-card__icon');
      if (iconEl) {
        iconEl.dataset.dclsIconName = meta.icon;
        iconEl.dataset.dclsFallback = meta.fallback;
        if (window.DclsIcons && typeof window.DclsIcons.svg === 'function' && window.DclsIcons.has(meta.icon)) {
          iconEl.innerHTML = window.DclsIcons.svg(meta.icon, 26, 'dcls-icon');
        }
        iconEl.setAttribute('aria-hidden', 'true');
      }

      var actionBtn = card.querySelector(':scope > button');
      if (actionBtn) {
        cleanStaticInlineColors(actionBtn, ['background', 'border-color', 'color']);
      }
    }

    // 3. [T0593–T0594] Nâng cấp Ô Nhập Mã Phòng Kiểu OTP (sms-otp-form & ime-safe-enter-submit)
    enhanceRoomOtpInput();

    // 4. [T0595] Bổ sung Bộ Chọn Cấp Độ Kỳ Đài AI ở Card 3 (bảo toàn mặc định Hiệu Úy 12s / 80%)
    if (cards[2]) {
      enhanceBotChallengeCard(cards[2]);
    }
  }

  function enhanceRoomOtpInput() {
    var codeInput = byId('battle-join-code-input');
    if (!codeInput || codeInput.dataset.dclsOtpReady === 'true') return;
    codeInput.dataset.dclsOtpReady = 'true';

    var inputWrap = codeInput.closest('.battle-input-wrap');
    if (!inputWrap) return;

    // Đặt nhãn và hướng dẫn định dạng PHÍA TRÊN ô input (chuẩn sms-otp-form)
    var metaRow = document.createElement('div');
    metaRow.className = 'dcls-battle-otp-meta';
    metaRow.innerHTML =
      '<label for="battle-join-code-input" class="dcls-battle-otp-label">Mã Lệnh Bài Phòng Đấu</label>' +
      '<span id="battle-otp-counter" class="dcls-battle-otp-counter" data-ready="false">0/6</span>';

    var hintEl = document.createElement('p');
    hintEl.id = 'battle-otp-hint';
    hintEl.className = 'dcls-battle-otp-hint';
    hintEl.textContent = 'Nhập 6 ký tự chữ & số (VD: VN9380) · Nhấn Enter để vào';

    codeInput.setAttribute('aria-describedby', 'battle-otp-hint');
    codeInput.setAttribute('spellcheck', 'false');
    codeInput.setAttribute('placeholder', 'VD: VN9380');

    // Khung bao đơn input + 6 ô hiển thị trực quan đồng bộ (không tách thành 6 thẻ input)
    var otpField = document.createElement('div');
    otpField.className = 'dcls-battle-otp-field';

    var slotsWrap = document.createElement('div');
    slotsWrap.className = 'dcls-battle-otp-slots';
    slotsWrap.setAttribute('aria-hidden', 'true');

    var slotEls = [];
    for (var s = 0; s < 6; s += 1) {
      var slot = document.createElement('span');
      slot.className = 'dcls-battle-otp-slot';
      slot.textContent = '·';
      slotsWrap.appendChild(slot);
      slotEls.push(slot);
    }

    inputWrap.insertBefore(metaRow, codeInput);
    inputWrap.insertBefore(hintEl, codeInput);
    inputWrap.insertBefore(otpField, codeInput);
    otpField.appendChild(codeInput);
    otpField.appendChild(slotsWrap);

    var joinBtn = inputWrap.querySelector('button');
    if (joinBtn) {
      cleanStaticInlineColors(joinBtn, ['padding', 'font-size']);
    }

    var counterEl = byId('battle-otp-counter');

    function syncOtpVisuals() {
      var clean = (codeInput.value || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
      if (codeInput.value !== clean) {
        var pos = codeInput.selectionStart;
        codeInput.value = clean;
        if (typeof pos === 'number') {
          try {
            codeInput.setSelectionRange(Math.min(pos, clean.length), Math.min(pos, clean.length));
          } catch (_) {}
        }
      }

      var activeIdx = Math.min(clean.length, 5);
      for (var idx = 0; idx < 6; idx += 1) {
        var ch = clean.charAt(idx);
        slotEls[idx].textContent = ch || '·';
        slotEls[idx].classList.toggle('is-filled', Boolean(ch));
        slotEls[idx].classList.toggle('is-active', idx === activeIdx);
      }

      if (counterEl) {
        counterEl.textContent = clean.length + '/6';
        counterEl.dataset.ready = clean.length === 6 ? 'true' : 'false';
      }
    }

    slotsWrap.addEventListener('click', function () {
      codeInput.focus();
    });

    codeInput.addEventListener('focus', function () {
      otpField.classList.add('is-focused');
      syncOtpVisuals();
    });

    codeInput.addEventListener('blur', function () {
      otpField.classList.remove('is-focused');
      syncOtpVisuals();
    });

    codeInput.addEventListener('input', syncOtpVisuals);

    codeInput.addEventListener('paste', function (event) {
      if (!event.clipboardData) return;
      var pasted = event.clipboardData.getData('text');
      if (pasted) {
        event.preventDefault();
        codeInput.value = pasted.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
        syncOtpVisuals();
      }
    });

    // [T0594] IME-safe Enter-to-submit (modern-web-guidance: ime-safe-enter-submit)
    var lastCompositionEndAt = null;
    codeInput.addEventListener('compositionend', function (event) {
      lastCompositionEndAt = event.timeStamp;
      syncOtpVisuals();
    });

    codeInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();

        // Chặn gửi sớm khi đang gõ bộ gõ tiếng Việt/IME hoặc trong cửa sổ 50ms Safari bug 165004
        if (event.isComposing || event.keyCode === 229) {
          return;
        }
        if (lastCompositionEndAt !== null && Math.abs(event.timeStamp - lastCompositionEndAt) < 50) {
          return;
        }

        syncOtpVisuals();
        if (typeof window.thamGiaPhongDau === 'function') {
          window.thamGiaPhongDau();
        }
      }
    });

    syncOtpVisuals();
  }

  function enhanceBotChallengeCard(botCard) {
    if (botCard.querySelector('.dcls-battle-bot-tiers')) return;

    var tierGroup = document.createElement('div');
    tierGroup.className = 'dcls-battle-bot-tiers';
    tierGroup.setAttribute('role', 'radiogroup');
    tierGroup.setAttribute('aria-label', 'Chọn cấp độ Tướng Quân Trợ Lý Ảo');

    var tierKeys = ['rookie', 'standard', 'grandmaster'];
    var buttons = [];

    tierKeys.forEach(function (key) {
      var cfg = BOT_TIERS[key];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dcls-battle-bot-tier';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', key === state.selectedBotTier ? 'true' : 'false');
      btn.dataset.tier = key;
      btn.innerHTML = '<span>' + cfg.label + '</span><small>' + cfg.sub + '</small>';

      btn.addEventListener('click', function () {
        state.selectedBotTier = key;
        buttons.forEach(function (b) {
          b.setAttribute('aria-checked', b === btn ? 'true' : 'false');
        });
      });

      tierGroup.appendChild(btn);
      buttons.push(btn);
    });

    var ctaBtn = botCard.querySelector(':scope > button');
    if (ctaBtn) {
      botCard.insertBefore(tierGroup, ctaBtn);
    } else {
      botCard.appendChild(tierGroup);
    }

    // Bọc an toàn batDauDauLuyenTapBot: mặc định 'standard' giữ nguyên 100% logic gốc
    if (typeof window.batDauDauLuyenTapBot === 'function' && !window.batDauDauLuyenTapBot.__dclsWrapped) {
      var origStartBot = window.batDauDauLuyenTapBot;
      var wrappedStartBot = function () {
        var result = origStartBot.apply(this, arguments);
        if (state.selectedBotTier !== 'standard') {
          applyCustomBotTier(BOT_TIERS[state.selectedBotTier]);
        }
        return result;
      };
      wrappedStartBot.__dclsWrapped = true;
      window.batDauDauLuyenTapBot = wrappedStartBot;
    }
  }

  function applyCustomBotTier(tierCfg) {
    if (!tierCfg) return;
    try {
      /* global currentBattle */
      if (typeof currentBattle !== 'undefined' && currentBattle && currentBattle.isBotMode) {
        currentBattle.opponentName = tierCfg.botName;
        var p2NameEl = byId('arena-p2-name');
        if (p2NameEl) {
          p2NameEl.textContent = tierCfg.botName;
        }
        clearInterval(currentBattle.botInterval);
        currentBattle.botInterval = setInterval(function () {
          if (currentBattle.isFinished) {
            clearInterval(currentBattle.botInterval);
            return;
          }
          if (currentBattle.opponentProgress < 10) {
            currentBattle.opponentProgress += 1;
            if (Math.random() < tierCfg.accuracy) {
              currentBattle.opponentScore += 10;
            }
            if (typeof window.capNhatTienDoDoiThu === 'function') {
              window.capNhatTienDoDoiThu(currentBattle.opponentProgress, currentBattle.opponentScore);
            }
          } else {
            clearInterval(currentBattle.botInterval);
          }
        }, tierCfg.intervalMs);
      }
    } catch (_) {
      // Nếu môi trường cô lập lexical scope thì giữ nguyên nhịp Bot tiêu chuẩn 12s
    }
  }

  /* ========================================================================
     [T0596–T0598] VIEW 2: LÔI ĐÀI PHÒNG CHỜ VS & SAO CHÉP MÃ (#battle-view-waiting)
     ======================================================================== */
  function legacyCopyText(text) {
    var previousFocus = document.activeElement;
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0;pointer-events:none';
    document.body.appendChild(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch (_) {
      return false;
    } finally {
      field.remove();
      if (previousFocus && typeof previousFocus.focus === 'function') {
        try {
          previousFocus.focus({ preventScroll: true });
        } catch (_) {
          previousFocus.focus();
        }
      }
    }
  }

  function reportCopyStatus(button, ok) {
    if (!button) return;
    var tip = button.nextElementSibling;
    clearTimeout(copyFeedbackTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');

    var labelSpan = button.querySelector('.dcls-battle-copy-label');
    if (labelSpan) {
      labelSpan.textContent = ok ? '✓ Đã sao chép mã' : '⚠ Lỗi sao chép';
    }

    if (tip && tip.classList.contains('dcls-battle-copy-tip')) {
      tip.textContent = '';
    }

    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');

    if (tip && tip.classList.contains('dcls-battle-copy-tip')) {
      window.requestAnimationFrame(function () {
        tip.textContent = ok ? 'Đã sao chép' : 'Sao chép thất bại';
      });
    }

    copyFeedbackTimers.set(button, setTimeout(function () {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (labelSpan) {
        labelSpan.textContent = '📋 Sao chép mã phòng';
      }
      if (tip && tip.classList.contains('dcls-battle-copy-tip')) {
        tip.textContent = '';
      }
    }, 2000));
  }

  async function executeRoomCodeCopy(triggerBtn) {
    var codeEl = byId('waiting-room-code');
    var code = '';
    try {
      if (typeof currentBattle !== 'undefined' && currentBattle && currentBattle.roomCode) {
        code = String(currentBattle.roomCode).trim();
      }
    } catch (_) {}

    if (!code && codeEl) {
      code = (codeEl.textContent || '').trim();
    }
    if (!code || code === '------') return;

    var btn = triggerBtn || document.querySelector('#panel-battle-mode .dcls-battle-copy-btn');
    var copiedOk = false;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(code);
        copiedOk = true;
      } else {
        copiedOk = legacyCopyText(code);
      }
    } catch (_) {
      copiedOk = legacyCopyText(code);
    }

    reportCopyStatus(btn, copiedOk);
    if (copiedOk && typeof window.hienToastThaoTruong === 'function') {
      window.hienToastThaoTruong('📋 Đã sao chép mã phòng: ' + code);
    }
  }

  function enhanceWaitingView() {
    var waitingEl = byId('battle-view-waiting');
    if (!waitingEl || waitingEl.dataset.dclsEnhanced === 'true') return;
    waitingEl.dataset.dclsEnhanced = 'true';

    var p1Box = byId('waiting-p1-box');
    var p2Box = byId('waiting-p2-box');
    var p1Name = byId('waiting-p1-name');
    var p2Name = byId('waiting-p2-name');
    var p2Status = byId('waiting-p2-status');

    cleanStaticInlineColors(p1Name, ['color']);
    cleanStaticInlineColors(p2Name, ['color']);
    cleanStaticInlineColors(p2Status, ['color']);

    if (p1Box && !p1Box.querySelector('.dcls-battle-side-tag')) {
      var tag1 = document.createElement('span');
      tag1.className = 'dcls-battle-side-tag';
      tag1.textContent = 'ĐÔNG PHƯƠNG · CHỦ SOÁI';
      p1Box.insertBefore(tag1, p1Box.firstChild);
      var p1ReadySpan = p1Box.querySelector('span:last-of-type');
      cleanStaticInlineColors(p1ReadySpan, ['color']);
    }

    if (p2Box && !p2Box.querySelector('.dcls-battle-side-tag')) {
      var tag2 = document.createElement('span');
      tag2.className = 'dcls-battle-side-tag';
      tag2.textContent = 'TÂY PHƯƠNG · KỲ THỦ';
      p2Box.insertBefore(tag2, p2Box.firstChild);
    }

    // Nâng cấp nút Sao chép mã phòng theo chuẩn modern-web-guidance: copy-button
    var badge = waitingEl.querySelector('.battle-room-code-badge');
    var copyBtn = badge ? badge.querySelector('button') : null;
    if (copyBtn && !copyBtn.classList.contains('dcls-battle-copy-btn')) {
      cleanStaticInlineColors(copyBtn, ['background', 'border-color', 'color', 'padding', 'font-size']);
      copyBtn.classList.add('dcls-battle-copy-btn');
      copyBtn.setAttribute('command', '--copy');
      copyBtn.setAttribute('commandfor', 'waiting-room-code');
      copyBtn.innerHTML = '<span class="dcls-battle-copy-label">📋 Sao chép mã phòng</span>';

      var copyWrap = document.createElement('span');
      copyWrap.className = 'dcls-battle-copy-wrap';
      var liveTip = document.createElement('span');
      liveTip.className = 'dcls-battle-copy-tip';
      liveTip.setAttribute('role', 'status');

      copyBtn.parentNode.insertBefore(copyWrap, copyBtn);
      copyWrap.appendChild(copyBtn);
      copyWrap.appendChild(liveTip);
    }

    // Bọc saoChepMaPhong toàn cục để hỗ trợ fallback clipboard & live status bubble
    window.saoChepMaPhong = function () {
      if (skipNextOnclickCopy) {
        skipNextOnclickCopy = false;
        return;
      }
      executeRoomCodeCopy(copyBtn);
    };

    if ('CommandEvent' in window) {
      document.addEventListener('command', function (event) {
        if (event.command === '--copy' && event.source === copyBtn) {
          skipNextOnclickCopy = true;
          executeRoomCodeCopy(copyBtn);
          setTimeout(function () { skipNextOnclickCopy = false; }, 0);
        }
      }, true);
    }

    // Đồng bộ trạng thái sẵn sàng của đối thủ từ Firestore realtime snapshot
    function syncWaitingOpponentState() {
      if (!p2Box || !p2Status) return;
      var statusTxt = (p2Status.textContent || '').trim();
      var isReady = statusTxt.indexOf('✓') !== -1 || /ĐÃ VÀO|SẴN SÀNG/i.test(statusTxt);
      p2Box.classList.toggle('ready', isReady);

      var p2Avatar = byId('waiting-p2-avatar');
      if (!isReady && p2Avatar && p2Avatar.textContent !== '⏳') {
        p2Avatar.textContent = '⏳';
      }
    }

    if (p2Status) {
      var p2Observer = new MutationObserver(syncWaitingOpponentState);
      p2Observer.observe(p2Status, { childList: true, characterData: true, subtree: true });
      state.observers.push(p2Observer);
    }

    syncWaitingOpponentState();
  }

  /* ========================================================================
     [T0599–T0603] VIEW 3: SÀN ĐẤU 1 TẦM MẮT & THANH GIẰNG CO (#battle-view-arena)
     ======================================================================== */
  function enhanceArenaView() {
    var arenaEl = byId('battle-view-arena');
    if (!arenaEl || arenaEl.dataset.dclsEnhanced === 'true') return;
    arenaEl.dataset.dclsEnhanced = 'true';

    var topbarH3 = arenaEl.querySelector('.battle-arena-topbar h3');
    cleanStaticInlineColors(topbarH3, ['color']);

    // 1. Khởi tạo Thanh Giằng Co Thế Trận Trực Tiếp (Live Tug-of-War Momentum Bar)
    var dualBox = arenaEl.querySelector('.battle-progress-dual');
    if (dualBox && !dualBox.querySelector('.dcls-battle-tug')) {
      var tugWrap = document.createElement('div');
      tugWrap.className = 'dcls-battle-tug';
      tugWrap.innerHTML =
        '<div class="dcls-battle-tug__header">' +
          '<span class="dcls-battle-tug__side-label--you">⚡ Khí Thế Quân Ta</span>' +
          '<span class="dcls-battle-tug-status" id="dcls-battle-tug-status">Cân Bằng · 50%</span>' +
          '<span class="dcls-battle-tug__side-label--opp">Khí Thế Đối Thủ 🔥</span>' +
        '</div>' +
        '<div class="dcls-battle-tug__track" role="img" aria-label="Thanh giằng co tương quan điểm số trực tiếp">' +
          '<div class="dcls-battle-tug__fill-you" id="dcls-battle-tug-fill"></div>' +
          '<div class="dcls-battle-tug__clash-pin" aria-hidden="true">⚔</div>' +
        '</div>';
      dualBox.insertBefore(tugWrap, dualBox.firstChild);

      var progressObserver = new MutationObserver(syncArenaTugOfWar);
      var watchedScoreIds = [
        'arena-p1-score-num',
        'arena-p2-score-num',
        'arena-p1-progress-num',
        'arena-p2-progress-num'
      ];
      for (var s = 0; s < watchedScoreIds.length; s += 1) {
        var scoreNode = byId(watchedScoreIds[s]);
        if (scoreNode) {
          progressObserver.observe(scoreNode, { childList: true, characterData: true, subtree: true });
        }
      }
      state.observers.push(progressObserver);
    }

    // 2. Dải 10 chấm tiến trình câu hỏi & gợi ý phím tắt tốc chiến (1–4 / A–D)
    var qBox = arenaEl.querySelector('.battle-question-box');
    var qHeader = qBox ? qBox.firstElementChild : null;
    if (qHeader && !qHeader.querySelector('.dcls-battle-q-pips')) {
      var pipsWrap = document.createElement('div');
      pipsWrap.className = 'dcls-battle-q-pips';
      pipsWrap.setAttribute('aria-hidden', 'true');
      for (var p = 0; p < 10; p += 1) {
        var pip = document.createElement('span');
        pip.className = 'dcls-battle-q-pip';
        pipsWrap.appendChild(pip);
      }

      var rightCluster = document.createElement('div');
      rightCluster.style.cssText = 'display:inline-flex;align-items:center;gap:8px;';
      var kbdHint = document.createElement('span');
      kbdHint.className = 'dcls-battle-kbd-hint';
      kbdHint.textContent = 'Phím 1–4 / A–D';

      var ptsLabel = byId('arena-q-points-label');
      qHeader.insertBefore(pipsWrap, ptsLabel || null);
      if (ptsLabel) {
        cleanStaticInlineColors(ptsLabel, ['color']);
        qHeader.appendChild(rightCluster);
        rightCluster.appendChild(kbdHint);
        rightCluster.appendChild(ptsLabel);
      }

      var qIdxEl = byId('arena-q-index-label');
      if (qIdxEl) {
        var qIdxObserver = new MutationObserver(syncQuestionPips);
        qIdxObserver.observe(qIdxEl, { childList: true, characterData: true, subtree: true });
        state.observers.push(qIdxObserver);
      }
    }

    // 3. [T0603] Phím tắt tốc chiến 1–4 hoặc A–D chọn nhanh đáp án trong sàn đấu
    document.addEventListener('keydown', handleArenaQuickKeys);

    syncArenaTugOfWar();
    syncQuestionPips();
  }

  function syncArenaTugOfWar() {
    var dualBox = document.querySelector('#panel-battle-mode .battle-progress-dual');
    if (!dualBox) return;

    var p1Score = parseInt((byId('arena-p1-score-num') || {}).textContent || '0', 10) || 0;
    var p2Score = parseInt((byId('arena-p2-score-num') || {}).textContent || '0', 10) || 0;
    var p1Prog = parseInt((byId('arena-p1-progress-num') || {}).textContent || '0', 10) || 0;
    var p2Prog = parseInt((byId('arena-p2-progress-num') || {}).textContent || '0', 10) || 0;

    var scoreDiff = p1Score - p2Score;
    var progDiff = p1Prog - p2Prog;
    var rawPct = Math.round(50 + scoreDiff * 0.36 + progDiff * 1.1);
    var clampedPct = Math.max(10, Math.min(90, rawPct));

    var nextPctStr = clampedPct + '%';
    if (dualBox.style.getPropertyValue('--_tug-you-pct') !== nextPctStr) {
      dualBox.style.setProperty('--_tug-you-pct', nextPctStr);
    }

    var statusEl = byId('dcls-battle-tug-status');
    if (statusEl) {
      var nextStatusText = 'Thế Trận Cân Bằng · 50%';
      if (scoreDiff > 0) {
        nextStatusText = 'Quân Ta Dẫn +' + scoreDiff + 'đ · ' + clampedPct + '%';
      } else if (scoreDiff < 0) {
        nextStatusText = 'Đối Thủ Dẫn +' + Math.abs(scoreDiff) + 'đ · ' + (100 - clampedPct) + '%';
      } else if (progDiff > 0) {
        nextStatusText = 'Nhanh Hơn +' + progDiff + ' Câu · ' + clampedPct + '%';
      } else if (progDiff < 0) {
        nextStatusText = 'Kém ' + Math.abs(progDiff) + ' Câu · ' + clampedPct + '%';
      }
      if (statusEl.textContent !== nextStatusText) {
        statusEl.textContent = nextStatusText;
      }
    }
  }

  function syncQuestionPips() {
    var qIdxEl = byId('arena-q-index-label');
    var pips = document.querySelectorAll('#panel-battle-mode .dcls-battle-q-pip');
    if (!qIdxEl || !pips.length) return;

    var match = (qIdxEl.textContent || '').match(/(\d+)/);
    var currentOneBased = match ? parseInt(match[1], 10) : 1;
    var currentZeroIdx = Math.max(0, Math.min(9, currentOneBased - 1));

    for (var i = 0; i < pips.length; i += 1) {
      pips[i].classList.toggle('is-done', i < currentZeroIdx);
      pips[i].classList.toggle('is-current', i === currentZeroIdx);
    }
  }

  function resetStaleOpponentHudOnMatchStart() {
    try {
      if (typeof currentBattle !== 'undefined' && currentBattle &&
          currentBattle.opponentProgress === 0 && currentBattle.opponentScore === 0) {
        var p2ProgEl = byId('arena-p2-progress-num');
        var p2ScoreEl = byId('arena-p2-score-num');
        var p2BarEl = byId('arena-p2-progress-bar');
        if (p2ProgEl) p2ProgEl.textContent = '0';
        if (p2ScoreEl) p2ScoreEl.textContent = '0';
        if (p2BarEl) p2BarEl.style.width = '0%';
      }
    } catch (_) {}
    syncArenaTugOfWar();
    syncQuestionPips();
  }

  function handleArenaQuickKeys(event) {
    if (state.currentStage !== 'arena') return;
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;

    var activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

    // Không kích hoạt phím tắt nếu đang mở hộp thoại Quân sư AI hoặc modal xác nhận
    var suQuanModal = byId('dcls-su-quan-modal');
    if (suQuanModal && suQuanModal.classList.contains('open')) return;

    var keyMap = {
      '1': 0, '2': 1, '3': 2, '4': 3,
      'a': 0, 'b': 1, 'c': 2, 'd': 3,
      'A': 0, 'B': 1, 'C': 2, 'D': 3
    };
    var optIdx = keyMap[event.key];
    if (optIdx === undefined) return;

    var optBtns = document.querySelectorAll('#arena-options-list .battle-opt-btn');
    if (optBtns[optIdx]) {
      event.preventDefault();
      optBtns[optIdx].click();
    }
  }

  /* ========================================================================
     [T0604–T0605] VIEW 4: BỤC VINH DANH & THAM VẤN QUÂN SƯ AI (#battle-view-result)
     ======================================================================== */
  function enhanceResultView() {
    var resultEl = byId('battle-view-result');
    if (!resultEl || resultEl.dataset.dclsEnhanced === 'true') return;
    resultEl.dataset.dclsEnhanced = 'true';

    var banner = resultEl.querySelector('.battle-result-banner');
    if (!banner) return;

    var scoreYou = byId('res-score-you');
    var scoreOpp = byId('res-score-opp');
    var timeYou = byId('res-time-you');
    var timeOpp = byId('res-time-opp');
    var summaryDesc = byId('result-summary-desc');
    var rewardText = byId('res-peace-reward-text');

    cleanStaticInlineColors(scoreYou, ['color']);
    cleanStaticInlineColors(scoreOpp, ['color']);
    cleanStaticInlineColors(timeYou, ['color']);
    cleanStaticInlineColors(timeOpp, ['color']);
    cleanStaticInlineColors(summaryDesc, ['color']);
    cleanStaticInlineColors(rewardText, ['color']);

    // Nâng cấp 2 cột điểm số thành Bục Vinh Danh Đài Phong Tướng
    var youCard = scoreYou ? scoreYou.parentElement : null;
    var oppCard = scoreOpp ? scoreOpp.parentElement : null;
    var podiumWrap = youCard ? youCard.parentElement : null;

    if (podiumWrap && youCard && oppCard) {
      podiumWrap.classList.add('dcls-battle-podium');
      cleanStaticInlineColors(podiumWrap, ['gap', 'margin']);

      youCard.classList.add('dcls-battle-podium__card', 'dcls-battle-podium__card--you');
      oppCard.classList.add('dcls-battle-podium__card', 'dcls-battle-podium__card--opp');
      cleanStaticInlineColors(youCard, ['background', 'border', 'padding']);
      cleanStaticInlineColors(oppCard, ['background', 'border', 'padding']);

      var crownYou = document.createElement('span');
      crownYou.className = 'dcls-battle-podium__crown';
      crownYou.id = 'dcls-podium-crown-you';
      crownYou.textContent = 'QUÁN QUÂN ĐÀI';
      youCard.insertBefore(crownYou, youCard.firstChild);

      var crownOpp = document.createElement('span');
      crownOpp.className = 'dcls-battle-podium__crown';
      crownOpp.id = 'dcls-podium-crown-opp';
      crownOpp.textContent = 'ĐỐI THỦ';
      oppCard.insertBefore(crownOpp, oppCard.firstChild);

      var midVs = youCard.nextElementSibling;
      if (midVs && midVs !== oppCard) {
        midVs.classList.add('dcls-battle-podium__vs');
        cleanStaticInlineColors(midVs, ['color', 'font-size']);
      }
    }

    // Bổ sung nút Tham Vấn Quân Sư AI (Sử Quan Ảo) sau trận đấu
    var actionsBar = banner.lastElementChild;
    if (actionsBar && actionsBar.tagName === 'DIV') {
      actionsBar.classList.add('dcls-battle-result-actions');
      if (typeof window.moModalSuQuanAo === 'function' && !actionsBar.querySelector('.dcls-battle-ai-review-btn')) {
        var aiBtn = document.createElement('button');
        aiBtn.type = 'button';
        aiBtn.className = 'home-btn dcls-battle-ai-review-btn';
        aiBtn.innerHTML = renderHeritageIcon('copilot-scholar', 16, '📜') + ' <span>Tham Vấn Quân Sư AI</span>';
        aiBtn.addEventListener('click', function () {
          if (typeof window.moModalSuQuanAo === 'function') {
            window.moModalSuQuanAo();
          }
        });
        actionsBar.insertBefore(aiBtn, actionsBar.lastElementChild);
      }
    }

    var headlineEl = byId('result-headline-text');
    function syncResultOutcome() {
      if (!headlineEl || !banner) return;
      var outcome = 'victory';
      if (headlineEl.classList.contains('defeat')) {
        outcome = 'defeat';
      } else if (headlineEl.classList.contains('draw')) {
        outcome = 'draw';
      }
      banner.dataset.outcome = outcome;

      var crownYouEl = byId('dcls-podium-crown-you');
      var crownOppEl = byId('dcls-podium-crown-opp');
      if (crownYouEl && crownOppEl) {
        if (outcome === 'victory') {
          crownYouEl.textContent = '👑 QUÁN QUÂN ĐÀI';
          crownOppEl.textContent = 'Á QUÂN';
        } else if (outcome === 'draw') {
          crownYouEl.textContent = '⚖ ĐỒNG QUÁN QUÂN';
          crownOppEl.textContent = '⚖ ĐỒNG QUÁN QUÂN';
        } else {
          crownYouEl.textContent = 'BỀN CHÍ PHỤC THÙ';
          crownOppEl.textContent = '👑 CHIẾN THẮNG';
        }
      }

      if (outcome === 'victory' && state.currentStage === 'result') {
        var now = Date.now();
        if (now - state.lastVictorySoundAt > 1500) {
          state.lastVictorySoundAt = now;
          try {
            /* global AudioFX */
            if (typeof AudioFX !== 'undefined' && typeof AudioFX.playTriumphCelebration === 'function') {
              AudioFX.playTriumphCelebration();
            }
          } catch (_) {}
        }
      }
    }

    if (headlineEl) {
      var resObserver = new MutationObserver(syncResultOutcome);
      resObserver.observe(headlineEl, { attributes: true, attributeFilter: ['class'], childList: true });
      state.observers.push(resObserver);
    }

    syncResultOutcome();
  }

  /* ========================================================================
     [T0599 & T0605] ĐỒNG BỘ TRẠNG THÁI SÂN KHẤU & KHIÊN CHỐNG GIAN LẬN QUÂN SƯ AI
     ======================================================================== */
  function syncAntiCheatShield(inArena) {
    if (inArena) {
      if (!window.isExamRunning) {
        window.isExamRunning = true;
        state.shieldOwnedByBattle = true;
      }
    } else if (state.shieldOwnedByBattle) {
      window.isExamRunning = false;
      state.shieldOwnedByBattle = false;
    }
  }

  function evaluateActiveStage() {
    var panelBattle = byId('panel-battle-mode');
    var screenCatalog = byId('screen-catalog');
    if (!panelBattle) return;

    var isPanelActive = isElementVisible(panelBattle) &&
      (!screenCatalog || screenCatalog.classList.contains('active'));

    var nextStage = 'idle';
    if (isPanelActive) {
      if (isElementVisible(byId('battle-view-arena'))) {
        nextStage = 'arena';
      } else if (isElementVisible(byId('battle-view-waiting'))) {
        nextStage = 'waiting';
      } else if (isElementVisible(byId('battle-view-result'))) {
        nextStage = 'result';
      } else {
        nextStage = 'lobby';
      }
    }

    var enteringArena = (nextStage === 'arena' && !state.wasArenaVisible);
    state.wasArenaVisible = (nextStage === 'arena');
    state.currentStage = nextStage;

    if (screenCatalog) {
      if (nextStage === 'idle') {
        screenCatalog.removeAttribute('data-battle-stage');
      } else {
        screenCatalog.setAttribute('data-battle-stage', nextStage);
      }
    }

    // Bật Khiên Chống Gian Lận của Quân Sư AI (su-quan-ao.js) khi đang thi đấu 1v1
    syncAntiCheatShield(nextStage === 'arena');

    if (enteringArena) {
      resetStaleOpponentHudOnMatchStart();
      window.scrollTo(0, 0);
    } else if (nextStage === 'result') {
      var headlineEl = byId('result-headline-text');
      if (headlineEl && headlineEl.classList.contains('victory')) {
        var now = Date.now();
        if (now - state.lastVictorySoundAt > 1500) {
          state.lastVictorySoundAt = now;
          try {
            if (typeof AudioFX !== 'undefined' && typeof AudioFX.playTriumphCelebration === 'function') {
              AudioFX.playTriumphCelebration();
            }
          } catch (_) {}
        }
      }
    }
  }

  function bindStageObservers() {
    var targets = [
      byId('screen-catalog'),
      byId('panel-battle-mode'),
      byId('battle-view-lobby'),
      byId('battle-view-waiting'),
      byId('battle-view-arena'),
      byId('battle-view-result')
    ];

    var stageObserver = new MutationObserver(evaluateActiveStage);
    for (var i = 0; i < targets.length; i += 1) {
      if (targets[i]) {
        stageObserver.observe(targets[i], {
          attributes: true,
          attributeFilter: ['style', 'class']
        });
      }
    }
    state.observers.push(stageObserver);
    evaluateActiveStage();
  }

  function refreshIconsIfLoadedLate() {
    if (!window.DclsIcons || typeof window.DclsIcons.svg !== 'function') return;
    var icons = document.querySelectorAll('#panel-battle-mode .battle-card__icon[data-dcls-icon-name]');
    for (var i = 0; i < icons.length; i += 1) {
      var iconName = icons[i].dataset.dclsIconName;
      if (iconName && window.DclsIcons.has(iconName)) {
        icons[i].innerHTML = window.DclsIcons.svg(iconName, 26, 'dcls-icon');
      }
    }
  }

  function initBattleArenaEnterpriseUI() {
    var panelBattle = byId('panel-battle-mode');
    if (!panelBattle) return;

    try {
      enhanceLobbyView();
      enhanceWaitingView();
      enhanceArenaView();
      enhanceResultView();
      bindStageObservers();

      // Đồng bộ lại SVG Đông Sơn nếu enterprise-core.js nạp icons-dongson.js bất đồng bộ
      setTimeout(refreshIconsIfLoadedLate, 600);
    } catch (err) {
      console.warn('[DCLS A29 Battle UI] Khởi tạo nâng cấp giao diện an toàn:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBattleArenaEnterpriseUI, { once: true });
  } else {
    initBattleArenaEnterpriseUI();
  }

  // Public API phục vụ kiểm thử & tích hợp của LEAD-03
  window.DclsBattleUI = Object.freeze({
    agentId: 'A29',
    taskRange: 'T0589-T0609',
    getStage: function () { return state.currentStage; },
    getSelectedBotTier: function () { return state.selectedBotTier; },
    syncTugOfWar: syncArenaTugOfWar,
    refreshIcons: refreshIconsIfLoadedLate
  });
})(window, document);
