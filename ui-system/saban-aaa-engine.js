/**
 * ============================================================================
 * ĐẠI VIỆT CHIẾN CA 3D — AAA REAL-TIME TACTICAL & ACTION WARGAME ENGINE (v3.0)
 * File: ui-system/saban-aaa-engine.js
 * ============================================================================
 * Tích hợp tinh hoa từ bộ kỹ năng:
 *  - threejs-game-director & threejs-aaa-graphics-builder (PBR Multi-Part Models)
 *  - 3d-harbour-water & 3d-ultra-realistic-water (Gerstner Multi-Wave & 4-Point Buoyancy)
 *  - fire-smoke-skill-vfx & lightning-energy-skill-vfx (Buoyant Fire, Smoke, Lightning)
 *  - threejs-gameplay-systems & game-feel (Hitstop, Trauma Shake, Ballistics, RTS+Action)
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || !global.document) return;
  if (global.DclsSabanAAA) return;

  var doc = global.document;

  /* ------------------------------------------------------------------------
     1. DỮ LIỆU 3 CHIẾN DỊCH LỊCH SỬ ĐẠI VIỆT (938 · 1077 · 1427)
     ------------------------------------------------------------------------ */
  var CAMPAIGNS = {
    'bach-dang-938': {
      id: 'bach-dang-938',
      year: '938',
      title: 'Bạch Đằng Giang (938)',
      heroName: 'Tiết Độ Sứ Ngô Quyền',
      flagshipName: 'Soái Hạm Mông Đồng Đầu Rồng',
      bossName: 'Soái Hạm Lâu Thuyền Hoằng Tháo (Nam Hán)',
      missionTitle: 'Nhử Hạm Đội Nam Hán Vào Trận Địa Cọc Ngầm',
      missionDesc: 'Điều khiển Soái Hạm bắn nỏ liên châu khiêu chiến, bấm [1] rút thủy triều lộ bãi cọc sắt, bấm [2] đâm thủng đáy tàu giặc và dùng [4] Bè Lửa, [5] Trống Đồng tiêu diệt địch!',
      skyTop: 0x071a2e,
      skyHorizon: 0x164e63,
      waterDeep: [0.03, 0.16, 0.24],
      waterShallow: [0.07, 0.38, 0.44],
      stakeLabel: '360 Cọc Gỗ Lim Bọc Sắt Ngầm',
      ultName: 'Trống Đồng Phản Công',
      ultIcon: '🥁',
      ultVoice: 'Toàn quân nghe tiếng trống đồng! Thủy triều đã rút, tổng phản công tiêu diệt hạm đội Hoằng Tháo!',
      victoryQuote: '“Tiền Ngô Vương có tài mưu lược, một trận Bạch Đằng bẻ gãy mộng xâm lăng phương Bắc, chấm dứt hơn một ngàn năm Bắc thuộc, mở ra kỷ nguyên độc lập tự chủ lâu dài cho dân tộc Đại Việt!” — Đại Việt Sử Ký Toàn Thư'
    },
    'nhu-nguyet-1077': {
      id: 'nhu-nguyet-1077',
      year: '1077',
      title: 'Phòng Tuyến Như Nguyệt (1077)',
      heroName: 'Thái Úy Lý Thường Kiệt',
      flagshipName: 'Long Thuyền Tuần Giang Lý Thường Kiệt',
      bossName: 'Soái Bè Cầu Phao Quách Quỳ – Miêu Cảo (Tống)',
      missionTitle: 'Bẻ Gãy Cầu Phao Quân Tống & Ngâm Thần Thi Nam Quốc Sơn Hà',
      missionDesc: 'Dùng Nỏ Liên Châu và Hỏa Tiễn đốt cháy các mũi bè mảng vượt sông Cầu, kích hoạt [5] Thần Thi "Nam Quốc Sơn Hà" giáng sấm sét đánh sập sĩ khí 10 vạn quân Tống!',
      skyTop: 0x091124,
      skyHorizon: 0x1e293b,
      waterDeep: [0.04, 0.13, 0.22],
      waterShallow: [0.08, 0.29, 0.38],
      stakeLabel: 'Chiến Lũy Tre Xanh & Cọc Chắn Sông Cầu',
      ultName: 'Thần Thi Sấm Sét',
      ultIcon: '⚡',
      ultVoice: 'Nam quốc sơn hà Nam đế cư! Tiệt nhiên định phận tại thiên thư! Như hà nghịch lỗ lai xâm phạm, Nhữ đẳng hành khan thủ bại hư!',
      victoryQuote: '“Đêm nghe tiếng ngâm thơ Thần vang ra từ đền Trương Hống, Trương Hát bên sông Như Nguyệt, quân Tống khiếp đảm hồn siêu phách lạc. Lý Thường Kiệt chủ động mở đường giảng hòa để muôn dân khỏi họa binh đao!”'
    },
    'chi-lang-1427': {
      id: 'chi-lang-1427',
      year: '1427',
      title: 'Chi Lăng – Xương Giang (1427)',
      heroName: 'Bình Định Vương Lê Lợi – Nguyễn Trãi',
      flagshipName: 'Chiến Xa & Kỵ Thuyền Tiên Phong Lam Sơn',
      bossName: 'Soái Đoàn Thiết Kỵ An Viễn Hầu Liễu Thăng (Minh)',
      missionTitle: 'Phục Kích Đèo Chi Lăng & Chém Liễu Thăng Tại Núi Mã Yên',
      missionDesc: 'Dẫn dụ 10 vạn viện binh Liễu Thăng lọt vào lòng chảo Mã Yên, kích hoạt [2] Bẫy Hầm Chông & Đá Lăn, [3] Nỏ Thần Phục Kích và [5] Voi Chiến Lam Sơn tổng công kích!',
      skyTop: 0x141824,
      skyHorizon: 0x3b281e,
      waterDeep: [0.05, 0.18, 0.16],
      waterShallow: [0.11, 0.34, 0.26],
      stakeLabel: 'Trận Địa Chông Sắt & Đá Lăn Gò Mã Yên',
      ultName: 'Tượng Binh Lam Sơn',
      ultIcon: '🐘',
      ultVoice: 'Phục binh Lam Sơn bốn mặt cùng nổi dậy! Chém Liễu Thăng tại sườn núi Mã Yên, đem đại nghĩa thắng hung tàn!',
      victoryQuote: '“Đánh một trận sạch không kình ngạc, Đánh hai trận tan tác chim muông! Liễu Thăng cụt đầu ở Chi Lăng, Vương Thông mở thành xin hòa, giang sơn từ đây rửa sạch nỗi nhục 20 năm đô hộ!” — Bình Ngô Đại Cáo'
    }
  };

  /* ------------------------------------------------------------------------
     2. BỘ TẠO ÂM THANH CHIẾN TRƯỜNG WEB AUDIO API (100% PROCEDURAL)
     ------------------------------------------------------------------------ */
  var SabanAudio = (function () {
    var ctx = null;
    function getCtx() {
      if (!ctx) {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (_) {}
      }
      return ctx;
    }

    function playBowShot(isFire) {
      try {
        var c = getCtx();
        if (!c) return;
        var now = c.currentTime;
        var osc = c.createOscillator();
        var gain = c.createGain();
        osc.type = isFire ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(isFire ? 420 : 580, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      } catch (_) {}
    }

    function playImpactExplosion(heavy) {
      try {
        var c = getCtx();
        if (!c) return;
        var now = c.currentTime;
        var osc = c.createOscillator();
        var gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(heavy ? 135 : 190, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + (heavy ? 0.42 : 0.22));
        gain.gain.setValueAtTime(heavy ? 0.36 : 0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.45 : 0.24));
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + (heavy ? 0.46 : 0.25));
      } catch (_) {}
    }

    function playWarDrumOrThunder() {
      try {
        var c = getCtx();
        if (!c) return;
        [0, 0.22, 0.44].forEach(function (d, idx) {
          var now = c.currentTime + d;
          var osc = c.createOscillator();
          var gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(115 + idx * 18, now);
          osc.frequency.exponentialRampToValueAtTime(34, now + 0.35);
          gain.gain.setValueAtTime(0.35, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.4);
        });
      } catch (_) {}
    }

    function speakCommand(text) {
      if (!global.speechSynthesis || !text) return;
      try {
        global.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'vi-VN';
        u.rate = 1.05;
        u.pitch = 0.95;
        global.speechSynthesis.speak(u);
      } catch (_) {}
    }

    return {
      playBowShot: playBowShot,
      playImpactExplosion: playImpactExplosion,
      playWarDrumOrThunder: playWarDrumOrThunder,
      speakCommand: speakCommand
    };
  })();

  /* ------------------------------------------------------------------------
     3. HÀM SÓNG GERSTNER 4 TẦNG (CPU & GLSL ĐỒNG BỘ 100%)
     ------------------------------------------------------------------------ */
  var WAVES = [
    { dirX: 0.85, dirZ: 0.52, amp: 0.24, freq: 0.085, speed: 1.45 },
    { dirX: -0.45, dirZ: 0.89, amp: 0.16, freq: 0.14, speed: 1.95 },
    { dirX: 0.96, dirZ: -0.28, amp: 0.10, freq: 0.23, speed: 2.60 },
    { dirX: -0.70, dirZ: -0.71, amp: 0.06, freq: 0.38, speed: 3.10 }
  ];

  function getWaterHeightAt(x, z, time, tideOffset) {
    var h = tideOffset || 0;
    for (var i = 0; i < WAVES.length; i++) {
      var w = WAVES[i];
      var phase = (x * w.dirX + z * w.dirZ) * w.freq + time * w.speed;
      h += Math.sin(phase) * w.amp;
    }
    return h;
  }

  /* ------------------------------------------------------------------------
     4. TRẠNG THÁI TRẬN ĐÁNH THỜI GIAN THỰC (GAME STATE)
     ------------------------------------------------------------------------ */
  var state = {
    mounted: false,
    running: false,
    campaignId: 'bach-dang-938',
    cameraMode: 0, // 0: Chase Flagship, 1: Tactical Orbit, 2: Waterline Cinematic
    elapsed: 0,
    hitstopRemaining: 0,
    timeScale: 1.0,
    trauma: 0,
    tideLevel: 1.65,       // +1.65m (Triều dâng) -> -1.45m (Triều rút lộ cọc)
    targetTideLevel: 1.65,
    tidePhase: 'HIGH',     // 'HIGH' | 'EBBING' | 'LOW_TRAP'
    stakesArmed: false,
    scorePeace: 1000,
    scoreMorale: 100,
    alliedTroops: 35000,
    enemiesDefeated: 0,
    enemiesRescued: 0,
    victoryTriggered: false,
    keys: { w: false, a: false, s: false, d: false, space: false },
    pointerWorld: { x: 0, z: -25 },
    player: {
      x: 0,
      z: 52,
      yaw: 0,
      vx: 0,
      vz: 0,
      hp: 1500,
      maxHp: 1500,
      ramBoostTimer: 0,
      ultBuffTimer: 0,
      mesh: null,
      oars: [],
      turret: null
    },
    cooldowns: {
      bolt: 0,
      fireArrow: 0,
      ram: 0,
      skill1: 0,
      skill2: 0,
      skill3: 0,
      skill4: 0,
      skill5: 0,
      skill6: 0
    },
    maxCooldowns: {
      bolt: 0.35,
      fireArrow: 2.2,
      ram: 4.5,
      skill1: 8.0,
      skill2: 7.0,
      skill3: 6.5,
      skill4: 9.0,
      skill5: 14.0,
      skill6: 5.5
    },
    enemies: [],
    allies: [],
    fireRafts: [],
    projectiles: [],
    particles: [],
    shockwaves: [],
    lightningBolts: [],
    stakes: []
  };

  var threeCtx = {
    renderer: null,
    scene: null,
    camera: null,
    waterMesh: null,
    waterMat: null,
    worldGroup: null,
    stakeInstanced: null,
    fireLight: null,
    sunLight: null,
    rafId: 0,
    isFallback2D: false,
    ctx2d: null
  };

  /* ------------------------------------------------------------------------
     5. KHỞI TẠO DOM HUD & GIAO DIỆN CHIẾN TRƯỜNG 3D AAA
     ------------------------------------------------------------------------ */
  function ensureStylesheetLoaded() {
    if (doc.getElementById('dcls-saban-aaa-hud-css')) return;
    var link = doc.createElement('link');
    link.id = 'dcls-saban-aaa-hud-css';
    link.rel = 'stylesheet';
    var isSubdir = global.location.pathname.indexOf('/game-bach-dang-938/') !== -1;
    link.href = (isSubdir ? '../' : '') + 'ui-system/saban-aaa-hud.css';
    doc.head.appendChild(link);
  }

  function buildHudDom() {
    var existing = doc.getElementById('dcls-saban-aaa-root');
    if (existing) return existing;

    ensureStylesheetLoaded();

    var isSubdir = global.location.pathname.indexOf('/game-bach-dang-938/') !== -1;
    var homeHref = (isSubdir ? '../' : '') + 'trang-chinh.html';
    var hasMuseumModal = !!doc.getElementById('modal-museum');

    var root = doc.createElement('div');
    root.id = 'dcls-saban-aaa-root';
    root.innerHTML =
      '<canvas id="dcls-saban-aaa-canvas" aria-label="Sa Bàn 3D Thời Gian Thực Đại Việt Chiến Ca"></canvas>' +
      '<div class="sb3-damage-vignette" id="sb3-damage-vignette"></div>' +
      '<div class="sb3-floating-numbers" id="sb3-floating-numbers"></div>' +
      '<div class="sb3-hud-layer">' +
        '<!-- TOP COMMAND BAR -->' +
        '<header class="sb3-topbar">' +
          '<div class="sb3-brand-cluster">' +
            '<a href="' + homeHref + '" class="sb3-btn-back" title="Trở về Đại Sảnh">⬅ Đại Sảnh</a>' +
            '<div class="sb3-campaign-tabs" role="tablist" aria-label="Chọn Chiến Dịch Lịch Sử 3D">' +
              '<button type="button" class="sb3-camp-tab active" data-camp="bach-dang-938" onclick="DclsSabanAAA.loadCampaign(\'bach-dang-938\')">🌊 I. Bạch Đằng (938)</button>' +
              '<button type="button" class="sb3-camp-tab" data-camp="nhu-nguyet-1077" onclick="DclsSabanAAA.loadCampaign(\'nhu-nguyet-1077\')">⚡ II. Như Nguyệt (1077)</button>' +
              '<button type="button" class="sb3-camp-tab" data-camp="chi-lang-1427" onclick="DclsSabanAAA.loadCampaign(\'chi-lang-1427\')">🏹 III. Chi Lăng (1427)</button>' +
            '</div>' +
          '</div>' +
          '<div class="sb3-stats-cluster">' +
            '<div class="sb3-stat-pill sb3-stat-pill--hp" title="Độ bền Soái Hạm của bạn">🚢 Soái Hạm: <strong id="sb3-stat-hp">1500/1500</strong></div>' +
            '<div class="sb3-stat-pill sb3-stat-pill--army" title="Binh lực Đại Việt">🛡️ Quân Lực: <strong id="sb3-stat-army">35.000</strong></div>' +
            '<div class="sb3-stat-pill sb3-stat-pill--morale" title="Sĩ khí toàn quân">🔥 Sĩ Khí: <strong id="sb3-stat-morale">100%</strong></div>' +
            '<div class="sb3-stat-pill sb3-stat-pill--peace" title="Điểm Nhân Đạo & Thái Bình">🕊️ Thái Bình: <strong id="sb3-stat-peace">1000</strong></div>' +
          '</div>' +
          '<div class="sb3-utility-cluster">' +
            '<button type="button" class="sb3-util-btn" id="sb3-btn-camera" onclick="DclsSabanAAA.cycleCamera()" title="Đổi góc nhìn Camera (Phím C)">🎥 Góc Nhìn: Soái Hạm (C)</button>' +
            (hasMuseumModal ? '<button type="button" class="sb3-util-btn" onclick="DclsSabanAAA.openLegacyMuseum()" title="Mở Bảo Tàng Cổ Vật 3D">🏛️ Cổ Vật 3D</button>' : '') +
            '<button type="button" class="sb3-util-btn" id="sb3-btn-close-overlay" style="display:none;" onclick="DclsSabanAAA.minimizeToClassic()" title="Chuyển về giao diện Sa bàn cổ điển">🗺️ Bản Cũ</button>' +
          '</div>' +
        '</header>' +

        '<!-- MIDDLE ROW: TELEMETRY, BOSS BAR, RADAR -->' +
        '<div class="sb3-mid-row">' +
          '<aside class="sb3-left-telemetry">' +
            '<div class="sb3-mission-card">' +
              '<div class="sb3-mission-eyebrow"><span id="sb3-hero-label">TIẾT ĐỘ SỨ NGÔ QUYỀN</span><span id="sb3-year-badge">NĂM 938</span></div>' +
              '<div class="sb3-mission-title" id="sb3-mission-title">Nhử Hạm Đội Nam Hán Vào Trận Địa Cọc Ngầm</div>' +
              '<div class="sb3-mission-desc" id="sb3-mission-desc">Lái Soái Hạm bắn nỏ khiêu chiến, bấm [1] rút thủy triều lộ bãi cọc sắt, bấm [2] kích hoạt bẫy cọc đâm thủng tàu địch!</div>' +
            '</div>' +
            '<div class="sb3-tide-gauge-card">' +
              '<div class="sb3-tide-header">' +
                '<span id="sb3-tide-title">🌊 Mực Nước Thủy Triều &amp; Bãi Cọc</span>' +
                '<span class="sb3-tide-state-badge" id="sb3-tide-badge">TRIỀU DÂNG (+1.6m)</span>' +
              '</div>' +
              '<div class="sb3-tide-track"><div class="sb3-tide-fill" id="sb3-tide-fill" style="width: 85%;"></div></div>' +
              '<div class="sb3-tide-sub">' +
                '<span id="sb3-stake-label">360 Cọc Gỗ Lim Bọc Sắt: Đang ẩn dưới nước</span>' +
                '<strong id="sb3-enemies-left">Địch: 7 chiến hạm</strong>' +
              '</div>' +
            '</div>' +
          '</aside>' +

          '<div class="sb3-center-hud">' +
            '<div class="sb3-boss-bar-card" id="sb3-boss-card">' +
              '<div class="sb3-boss-bar-top">' +
                '<span id="sb3-boss-name">⚓ SOÁI HẠM LÂU THUYỀN HOẰNG THÁO</span>' +
                '<span id="sb3-boss-hp-text">3200 / 3200 HP</span>' +
              '</div>' +
              '<div class="sb3-boss-track"><div class="sb3-boss-fill" id="sb3-boss-fill" style="width: 100%;"></div></div>' +
            '</div>' +
            '<div class="sb3-banner-toast" id="sb3-banner-toast">⚔️ ĐẠI CHIẾN BẮT ĐẦU!</div>' +
          '</div>' +

          '<aside class="sb3-right-radar">' +
            '<div class="sb3-radar-box sb3-interactive">' +
              '<div class="sb3-radar-title"><span>🧭 RADAR CHIẾN THUẬT</span><span id="sb3-fps-label">60 FPS</span></div>' +
              '<canvas id="sb3-radar-canvas" width="150" height="135" title="Nhấp vào Radar để điều hướng Soái Hạm tới vị trí đó"></canvas>' +
            '</div>' +
          '</aside>' +
        '</div>' +

        '<!-- BOTTOM ROW: CONTROLS GUIDE, 9-SLOT ACTION & TACTICAL DOCK, MOBILE PAD -->' +
        '<footer class="sb3-bottom-bar">' +
          '<div class="sb3-controls-guide">' +
            '<div>🎮 <strong>Lái Soái Hạm:</strong> <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> hoặc <kbd>▲</kbd><kbd>◀</kbd><kbd>▼</kbd><kbd>▶</kbd> hoặc chạm mặt sông</div>' +
            '<div>🏹 <strong>Khai hỏa:</strong> Nhấp chuột / <kbd>Space</kbd> (Nỏ) · <kbd>F</kbd> (Hỏa tiễn) · <kbd>R</kbd> (Húc chiến hạm)</div>' +
            '<div>⚡ <strong>Mưu lược:</strong> Phím <kbd>1</kbd> ➔ <kbd>6</kbd> điều binh khiển tướng thời gian thực</div>' +
          '</div>' +

          '<div class="sb3-command-dock" role="toolbar" aria-label="Bảng vũ khí và mệnh lệnh chiến thuật">' +
            '<button type="button" class="sb3-skill-btn sb3-skill-btn--weapon" id="sb3-btn-bolt" onclick="DclsSabanAAA.firePrimaryVolley()">' +
              '<span class="sb3-skill-key">SPACE</span><span class="sb3-skill-icon">🏹</span>' +
              '<span class="sb3-skill-name">Nỏ Liên Châu</span><span class="sb3-skill-sub">Bắn loạt 5 tên</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-bolt"></div>' +
            '</button>' +
            '<button type="button" class="sb3-skill-btn sb3-skill-btn--weapon" id="sb3-btn-firearrow" onclick="DclsSabanAAA.fireExplosiveArrows()">' +
              '<span class="sb3-skill-key">F</span><span class="sb3-skill-icon">🔥</span>' +
              '<span class="sb3-skill-name">Hỏa Tiễn</span><span class="sb3-skill-sub">Bắn cháy buồm</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-fireArrow"></div>' +
            '</button>' +
            '<button type="button" class="sb3-skill-btn sb3-skill-btn--weapon" id="sb3-btn-ram" onclick="DclsSabanAAA.triggerRamBoost()">' +
              '<span class="sb3-skill-key">R</span><span class="sb3-skill-icon">🐉</span>' +
              '<span class="sb3-skill-name">Xung Phong</span><span class="sb3-skill-sub">Húc vỡ mạn tàu</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-ram"></div>' +
            '</button>' +
            '<button type="button" class="sb3-skill-btn" id="sb3-btn-sk1" onclick="DclsSabanAAA.useTacticalSkill(1)">' +
              '<span class="sb3-skill-key">1</span><span class="sb3-skill-icon">🛶</span>' +
              '<span class="sb3-skill-name">Nhử Địch</span><span class="sb3-skill-sub">Rút thủy triều</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-skill1"></div>' +
            '</button>' +
            '<button type="button" class="sb3-skill-btn" id="sb3-btn-sk2" onclick="DclsSabanAAA.useTacticalSkill(2)">' +
              '<span class="sb3-skill-key">2</span><span class="sb3-skill-icon">🪵</span>' +
              '<span class="sb3-skill-name">Bẫy Cọc Sắt</span><span class="sb3-skill-sub">Xé toạc đáy tàu</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-skill2"></div>' +
            '</button>' +
            '<button type="button" class="sb3-skill-btn" id="sb3-btn-sk3" onclick="DclsSabanAAA.useTacticalSkill(3)">' +
              '<span class="sb3-skill-key">3</span><span class="sb3-skill-icon">🎯</span>' +
              '<span class="sb3-skill-name">Phục Binh</span><span class="sb3-skill-sub">Mưa tên hai bờ</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-skill3"></div>' +
            '</button>' +
            '<button type="button" class="sb3-skill-btn" id="sb3-btn-sk4" onclick="DclsSabanAAA.useTacticalSkill(4)">' +
              '<span class="sb3-skill-key">4</span><span class="sb3-skill-icon">💥</span>' +
              '<span class="sb3-skill-name">Bè Lửa</span><span class="sb3-skill-sub">Hỏa công xuôi gió</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-skill4"></div>' +
            '</button>' +
            '<button type="button" class="sb3-skill-btn sb3-skill-btn--ultimate" id="sb3-btn-sk5" onclick="DclsSabanAAA.useTacticalSkill(5)">' +
              '<span class="sb3-skill-key">5</span><span class="sb3-skill-icon" id="sb3-ult-icon">🥁</span>' +
              '<span class="sb3-skill-name" id="sb3-ult-name">Trống Đồng</span><span class="sb3-skill-sub">Tuyệt kỹ tướng</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-skill5"></div>' +
            '</button>' +
            '<button type="button" class="sb3-skill-btn" id="sb3-btn-sk6" onclick="DclsSabanAAA.useTacticalSkill(6)">' +
              '<span class="sb3-skill-key">6</span><span class="sb3-skill-icon">🕊️</span>' +
              '<span class="sb3-skill-name">Chiêu Hàng</span><span class="sb3-skill-sub">Cứu vớt nhân đạo</span>' +
              '<div class="sb3-skill-cd-overlay" id="sb3-cd-skill6"></div>' +
            '</button>' +
          '</div>' +

          '<div class="sb3-mobile-pad sb3-interactive">' +
            '<div class="sb3-dpad-grid">' +
              '<div></div>' +
              '<button type="button" class="sb3-dpad-btn" data-dpad="w" aria-label="Tiến lên">▲</button>' +
              '<div></div>' +
              '<button type="button" class="sb3-dpad-btn" data-dpad="a" aria-label="Rẽ trái">◀</button>' +
              '<button type="button" class="sb3-dpad-btn" data-dpad="s" aria-label="Lùi lại">▼</button>' +
              '<button type="button" class="sb3-dpad-btn" data-dpad="d" aria-label="Rẽ phải">▶</button>' +
            '</div>' +
          '</div>' +
        '</footer>' +
      '</div>' +

      '<!-- MODAL ĐẠI THẮNG KHẢI HOÀN & CHIẾU CHỈ HẬU CHIẾN -->' +
      '<div class="sb3-victory-modal" id="sb3-victory-modal" role="dialog" aria-modal="true" aria-labelledby="sb3-victory-heading">' +
        '<div class="sb3-victory-box sb3-interactive">' +
          '<div style="font-size: 46px;">🏆</div>' +
          '<h2 id="sb3-victory-heading">ĐẠI THẮNG KHẢI HOÀN!</h2>' +
          '<div class="sb3-victory-quote" id="sb3-victory-quote"></div>' +
          '<div class="sb3-victory-metrics">' +
            '<div class="sb3-v-metric"><span>Chiến Hạm Địch Diệt</span><strong id="sb3-v-kills">7</strong></div>' +
            '<div class="sb3-v-metric"><span>Tù Binh Cứu Vớt</span><strong id="sb3-v-rescued">3</strong></div>' +
            '<div class="sb3-v-metric"><span>Sĩ Khí Đại Việt</span><strong id="sb3-v-morale">100%</strong></div>' +
            '<div class="sb3-v-metric"><span>Điểm Thái Bình</span><strong id="sb3-v-peace">+650</strong></div>' +
          '</div>' +
          '<div class="sb3-victory-actions">' +
            '<button type="button" class="sb3-v-btn sb3-v-btn--primary" onclick="DclsSabanAAA.nextCampaign()">⚔️ Chinh Phục Chiến Dịch Tiếp Theo ➔</button>' +
            '<button type="button" class="sb3-v-btn sb3-v-btn--secondary" onclick="DclsSabanAAA.restartCampaign()">🔄 Đánh Lại Trận Này</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    doc.body.appendChild(root);
    bindDomControls(root);
    return root;
  }

  /* ------------------------------------------------------------------------
     6. XÂY DỰNG MÔ HÌNH 3D CHI TIẾT (PBR MULTI-PART MODELS & SHADERS)
     ------------------------------------------------------------------------ */
  function createGerstnerWater(THREE, camp) {
    var geom = new THREE.PlaneGeometry(260, 260, 110, 110);
    geom.rotateX(-Math.PI / 2);

    var vertShader = [
      'uniform float uTime;',
      'uniform float uTide;',
      'varying vec3 vWorldPos;',
      'varying vec3 vNormalPos;',
      'varying float vWaveCrest;',
      'void main() {',
      '  vec3 p = position;',
      '  float p1 = (p.x * 0.85 + p.z * 0.52) * 0.085 + uTime * 1.45;',
      '  float p2 = (p.x * -0.45 + p.z * 0.89) * 0.14 + uTime * 1.95;',
      '  float p3 = (p.x * 0.96 + p.z * -0.28) * 0.23 + uTime * 2.60;',
      '  float p4 = (p.x * -0.70 + p.z * -0.71) * 0.38 + uTime * 3.10;',
      '  float h = sin(p1) * 0.24 + sin(p2) * 0.16 + sin(p3) * 0.10 + sin(p4) * 0.06;',
      '  p.y += uTide + h;',
      '  float dx = cos(p1) * 0.085 * 0.85 * 0.24 + cos(p2) * 0.14 * -0.45 * 0.16 + cos(p3) * 0.23 * 0.96 * 0.10;',
      '  float dz = cos(p1) * 0.085 * 0.52 * 0.24 + cos(p2) * 0.14 * 0.89 * 0.16 + cos(p3) * 0.23 * -0.28 * 0.10;',
      '  vNormalPos = normalize(vec3(-dx * 2.4, 1.0, -dz * 2.4));',
      '  vWaveCrest = smoothstep(0.18, 0.44, h);',
      '  vec4 worldPosition = modelMatrix * vec4(p, 1.0);',
      '  vWorldPos = worldPosition.xyz;',
      '  gl_Position = projectionMatrix * viewMatrix * worldPosition;',
      '}'
    ].join('\n');

    var fragShader = [
      'uniform vec3 uDeepColor;',
      'uniform vec3 uShallowColor;',
      'uniform vec3 uSunDir;',
      'uniform vec3 uFirePos;',
      'uniform float uFirePower;',
      'uniform float uTime;',
      'varying vec3 vWorldPos;',
      'varying vec3 vNormalPos;',
      'varying float vWaveCrest;',
      'void main() {',
      '  vec3 N = normalize(vNormalPos);',
      '  vec3 V = normalize(cameraPosition - vWorldPos);',
      '  float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2);',
      '  float bankFactor = smoothstep(25.0, 68.0, abs(vWorldPos.x));',
      '  vec3 baseCol = mix(uDeepColor, uShallowColor, bankFactor * 0.65 + vWaveCrest * 0.35);',
      '  vec3 skyReflect = mix(vec3(0.08, 0.22, 0.34), vec3(0.38, 0.58, 0.72), fresnel);',
      '  vec3 col = mix(baseCol, skyReflect, fresnel * 0.68);',
      '  vec3 H = normalize(uSunDir + V);',
      '  float spec = pow(max(0.0, dot(N, H)), 96.0) * 1.35;',
      '  col += vec3(1.0, 0.9, 0.65) * spec;',
      '  float bankFoam = smoothstep(56.0, 66.0, abs(vWorldPos.x)) * (0.5 + 0.5 * sin(vWorldPos.z * 0.5 + uTime * 3.0));',
      '  col = mix(col, vec3(0.88, 0.95, 0.98), clamp(vWaveCrest * 0.28 + bankFoam * 0.55, 0.0, 0.85));',
      '  if (uFirePower > 0.01) {',
      '    vec3 toFire = uFirePos - vWorldPos;',
      '    float distSq = dot(toFire, toFire) + 4.0;',
      '    float fireGlow = (uFirePower / distSq) * max(0.2, dot(N, normalize(toFire)));',
      '    col += vec3(1.0, 0.42, 0.1) * min(1.4, fireGlow);',
      '  }',
      '  gl_FragColor = vec4(col, 0.94);',
      '}'
    ].join('\n');

    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTide: { value: state.tideLevel },
        uDeepColor: { value: new THREE.Vector3(camp.waterDeep[0], camp.waterDeep[1], camp.waterDeep[2]) },
        uShallowColor: { value: new THREE.Vector3(camp.waterShallow[0], camp.waterShallow[1], camp.waterShallow[2]) },
        uSunDir: { value: new THREE.Vector3(0.45, 0.75, -0.48).normalize() },
        uFirePos: { value: new THREE.Vector3(0, 4, 0) },
        uFirePower: { value: 0 }
      },
      vertexShader: vertShader,
      fragmentShader: fragShader,
      transparent: true
    });

    var mesh = new THREE.Mesh(geom, mat);
    return { mesh: mesh, mat: mat };
  }

  function buildDragonFlagship3D(THREE) {
    var group = new THREE.Group();

    var timberMat = new THREE.MeshStandardMaterial({ color: 0x4a2511, roughness: 0.72, metalness: 0.12 });
    var darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x241208, roughness: 0.8, metalness: 0.2 });
    var bronzeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.92, emissive: 0x3b2000, emissiveIntensity: 0.25 });
    var crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.15 });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    // Thân chiến hạm thon 2 đầu
    var hullGeom = new THREE.BoxGeometry(3.8, 1.45, 11.6);
    var hull = new THREE.Mesh(hullGeom, timberMat);
    hull.position.y = 0.45;
    hull.castShadow = true;
    group.add(hull);

    // Mũi tàu vát nhọn bọc đồng
    var prowGeom = new THREE.ConeGeometry(2.1, 3.8, 4);
    prowGeom.rotateX(-Math.PI / 2);
    prowGeom.rotateZ(Math.PI / 4);
    var prow = new THREE.Mesh(prowGeom, darkTrimMat);
    prow.position.set(0, 0.55, -6.9);
    group.add(prow);

    // Đầu Rồng Mông Đồng uy nghiêm ở mũi tàu
    var neckGeom = new THREE.CylinderGeometry(0.32, 0.52, 2.6, 8);
    var neck = new THREE.Mesh(neckGeom, bronzeMat);
    neck.position.set(0, 1.85, -7.8);
    neck.rotation.x = 0.45;
    group.add(neck);

    var headGeom = new THREE.BoxGeometry(0.95, 0.85, 1.65);
    var head = new THREE.Mesh(headGeom, bronzeMat);
    head.position.set(0, 2.85, -8.5);
    group.add(head);

    var eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), glowMat);
    eyeL.position.set(-0.42, 3.0, -9.1);
    var eyeR = eyeL.clone();
    eyeR.position.x = 0.42;
    group.add(eyeL, eyeR);

    // Lầu chỉ huy 2 tầng trên boong
    var cabin1 = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.35, 4.6), darkTrimMat);
    cabin1.position.set(0, 1.75, 0.8);
    group.add(cabin1);

    var roof1 = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.1, 4), crimsonMat);
    roof1.rotation.y = Math.PI / 4;
    roof1.scale.set(1.0, 1.0, 1.6);
    roof1.position.set(0, 2.85, 0.8);
    group.add(roof1);

    // Trống đồng chiến trận đặt trên đài chỉ huy
    var drum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.65, 14), bronzeMat);
    drum.position.set(0, 1.55, -2.4);
    group.add(drum);

    // Tháp Nỏ Liên Châu xoay 360 độ ở mũi tàu
    var turret = new THREE.Group();
    turret.position.set(0, 1.35, -4.5);
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.45, 10), bronzeMat);
    var bowArms = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.25), bronzeMat);
    bowArms.position.set(0, 0.35, -0.4);
    var barrel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 1.8), darkTrimMat);
    barrel.position.set(0, 0.35, -0.3);
    turret.add(base, bowArms, barrel);
    group.add(turret);

    // Cột cờ & Đại kỳ Đại Việt
    var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.8, 8), bronzeMat);
    mast.position.set(0, 4.1, 0.2);
    var banner = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.45), crimsonMat);
    banner.material.side = THREE.DoubleSide;
    banner.position.set(1.3, 6.4, 0.2);
    group.add(mast, banner);

    // 10 Mái chèo động hai bên mạn thuyền
    var oars = [];
    for (var i = 0; i < 5; i++) {
      var zPos = -3.2 + i * 1.75;
      [-1, 1].forEach(function (side) {
        var oarPivot = new THREE.Group();
        oarPivot.position.set(side * 1.9, 0.6, zPos);
        var oarMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.09, 0.22), bronzeMat);
        oarMesh.position.set(side * 1.0, -0.35, 0);
        oarMesh.rotation.z = side * -0.38;
        oarPivot.add(oarMesh);
        group.add(oarPivot);
        oars.push({ pivot: oarPivot, side: side, phase: i * 0.6 });
      });
    }

    return { root: group, oars: oars, turret: turret, banner: banner };
  }

  function buildEnemyWarship3D(THREE, isBoss, campaignId) {
    var group = new THREE.Group();
    var scale = isBoss ? 1.55 : 1.0;

    var hullColor = campaignId === 'nhu-nguyet-1077' ? 0x2c241d : (campaignId === 'chi-lang-1427' ? 0x3b1d14 : 0x1e242b);
    var sailColor = isBoss ? 0x7f1d1d : 0x334155;

    var hullMat = new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.78, metalness: 0.25 });
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.85 });
    var sailMat = new THREE.MeshStandardMaterial({ color: sailColor, roughness: 0.85, side: THREE.DoubleSide });
    var dangerMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 });

    var hull = new THREE.Mesh(new THREE.BoxGeometry(4.2 * scale, 1.7 * scale, 12.2 * scale), hullMat);
    hull.position.y = 0.6 * scale;
    group.add(hull);

    // Mũi sắt húc của Lâu Thuyền địch
    var ram = new THREE.Mesh(new THREE.ConeGeometry(2.2 * scale, 3.4 * scale, 4), ironMat);
    ram.rotation.x = Math.PI / 2;
    ram.rotation.z = Math.PI / 4;
    ram.position.set(0, 0.65 * scale, 7.2 * scale);
    group.add(ram);

    // Lầu chiến đấu nhiều tầng
    var tower1 = new THREE.Mesh(new THREE.BoxGeometry(3.3 * scale, 1.8 * scale, 5.4 * scale), hullMat);
    tower1.position.set(0, 2.1 * scale, -0.5 * scale);
    group.add(tower1);

    if (isBoss) {
      var tower2 = new THREE.Mesh(new THREE.BoxGeometry(2.5 * scale, 1.6 * scale, 3.4 * scale), ironMat);
      tower2.position.set(0, 3.6 * scale, -0.5 * scale);
      group.add(tower2);
    }

    // Cột buồm & cánh buồm lớn
    var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.22 * scale, 7.6 * scale, 8), ironMat);
    mast.position.set(0, 4.2 * scale, 1.2 * scale);
    var sail = new THREE.Mesh(new THREE.PlaneGeometry(4.8 * scale, 3.6 * scale), sailMat);
    sail.position.set(0, 4.6 * scale, 1.35 * scale);
    group.add(mast, sail);

    // Vòng cảnh báo đỏ dưới mặt nước
    var ringGeom = new THREE.RingGeometry(3.2 * scale, 3.65 * scale, 24);
    ringGeom.rotateX(-Math.PI / 2);
    var ring = new THREE.Mesh(ringGeom, dangerMat);
    ring.position.y = 0.15;
    group.add(ring);

    return { root: group, sail: sail, ring: ring };
  }

  function buildCampaignEnvironment3D(THREE, worldGroup, campId) {
    while (worldGroup.children.length > 0) {
      worldGroup.remove(worldGroup.children[0]);
    }
    state.stakes = [];

    var rockMat = new THREE.MeshStandardMaterial({
      color: campId === 'chi-lang-1427' ? 0x3f2e21 : 0x1e293b,
      roughness: 0.88,
      metalness: 0.08
    });
    var foliageMat = new THREE.MeshStandardMaterial({
      color: campId === 'nhu-nguyet-1077' ? 0x15803d : 0x0f5132,
      roughness: 0.82
    });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.78 });
    var ironTipMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.92 });
    var goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.88, emissive: 0x78350f, emissiveIntensity: 0.4 });

    // 1. Hai bờ núi đá vôi Tràng Kênh / Lũy tre Như Nguyệt / Vách đá Ải Chi Lăng
    for (var i = 0; i < 28; i++) {
      var side = i % 2 === 0 ? -1 : 1;
      var zPos = -110 + Math.floor(i / 2) * 16 + (i % 3) * 3;
      var xPos = side * (66 + (i % 4) * 8);
      var h = 14 + (i * 7) % 22;
      var r = 9 + (i * 5) % 8;

      var cliff = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), rockMat);
      cliff.position.set(xPos, h * 0.42, zPos);
      cliff.rotation.y = i * 0.7;
      worldGroup.add(cliff);

      var canopy = new THREE.Mesh(new THREE.ConeGeometry(r * 0.65, h * 0.45, 5), foliageMat);
      canopy.position.set(xPos - side * 2.5, h * 0.75, zPos);
      worldGroup.add(canopy);
    }

    // Nếu là Như Nguyệt 1077: Xây Chiến Lũy Tre Xanh & Đền Thiêng Trương Hống - Trương Hát
    if (campId === 'nhu-nguyet-1077') {
      var templeBase = new THREE.Mesh(new THREE.BoxGeometry(10, 3.5, 8), rockMat);
      templeBase.position.set(-54, 3.5, 25);
      var templeRoof = new THREE.Mesh(new THREE.ConeGeometry(7.5, 4.2, 4), goldMat);
      templeRoof.position.set(-54, 7.3, 25);
      templeRoof.rotation.y = Math.PI / 4;
      worldGroup.add(templeBase, templeRoof);
    }

    // Nếu là Chi Lăng 1427: Xây Núi Mã Yên (Núi Yên Ngựa) sừng sững giữa lòng chảo
    if (campId === 'chi-lang-1427') {
      var maYen1 = new THREE.Mesh(new THREE.ConeGeometry(8.5, 16, 7), rockMat);
      maYen1.position.set(-28, 6, -5);
      var maYen2 = new THREE.Mesh(new THREE.ConeGeometry(7.5, 14, 7), rockMat);
      maYen2.position.set(-28, 5, 5);
      worldGroup.add(maYen1, maYen2);
    }

    // 2. Hệ thống 180 Cọc Gỗ Lim Bọc Sắt Ngầm (InstancedMesh hiệu năng cao)
    var stakeCount = 180;
    var trunkGeom = new THREE.CylinderGeometry(0.22, 0.28, 4.2, 7);
    var tipGeom = new THREE.ConeGeometry(0.25, 0.95, 7);
    tipGeom.translate(0, 2.55, 0);

    var trunkInst = new THREE.InstancedMesh(trunkGeom, woodMat, stakeCount);
    var tipInst = new THREE.InstancedMesh(tipGeom, ironTipMat, stakeCount);

    var dummy = new THREE.Object3D();
    for (var s = 0; s < stakeCount; s++) {
      var row = s % 4;
      var col = Math.floor(s / 4);
      var sx = -48 + col * 2.15 + (row % 2) * 0.8;
      var sz = -14 + row * 5.2 + Math.sin(col * 0.7) * 1.4;
      var tiltX = ((s * 13) % 10 - 5) * 0.035;
      var tiltZ = 0.24 + ((s * 7) % 10) * 0.015; // Cọc cắm nghiêng hướng về phía tàu giặc

      state.stakes.push({ x: sx, z: sz, tiltX: tiltX, tiltZ: tiltZ });
      dummy.position.set(sx, -1.6, sz);
      dummy.rotation.set(tiltZ, 0, tiltX);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(s, dummy.matrix);
      tipInst.setMatrixAt(s, dummy.matrix);
    }
    worldGroup.add(trunkInst, tipInst);
    threeCtx.stakeInstanced = { trunk: trunkInst, tip: tipInst };
  }

  /* ------------------------------------------------------------------------
     7. KHỞI TẠO ĐỘI HÌNH CHIẾN HẠM & ĐỐI PHƯƠNG THEO CHIẾN DỊCH
     ------------------------------------------------------------------------ */
  function spawnCampaignForces() {
    var THREE = global.THREE;
    if (!THREE || !threeCtx.worldGroup) return;

    // Xóa tàu cũ
    state.enemies.forEach(function (e) { if (e.mesh) threeCtx.scene.remove(e.mesh); });
    state.allies.forEach(function (a) { if (a.mesh) threeCtx.scene.remove(a.mesh); });
    state.fireRafts.forEach(function (r) { if (r.mesh) threeCtx.scene.remove(r.mesh); });
    state.projectiles.forEach(function (p) { if (p.mesh) threeCtx.scene.remove(p.mesh); });
    state.particles.forEach(function (pt) { if (pt.mesh) threeCtx.scene.remove(pt.mesh); });
    state.shockwaves.forEach(function (sw) { if (sw.mesh) threeCtx.scene.remove(sw.mesh); });
    state.lightningBolts.forEach(function (lb) { if (lb.mesh) threeCtx.scene.remove(lb.mesh); });

    state.enemies = [];
    state.allies = [];
    state.fireRafts = [];
    state.projectiles = [];
    state.particles = [];
    state.shockwaves = [];
    state.lightningBolts = [];

    // Đặt lại vị trí Soái Hạm người chơi
    state.player.x = 0;
    state.player.z = 48;
    state.player.yaw = 0;
    state.player.vx = 0;
    state.player.vz = 0;
    state.player.hp = 1500;
    state.player.maxHp = 1500;
    state.player.ramBoostTimer = 0;
    state.player.ultBuffTimer = 0;

    state.tideLevel = 1.65;
    state.targetTideLevel = 1.65;
    state.tidePhase = 'HIGH';
    state.stakesArmed = false;
    state.victoryTriggered = false;
    state.enemiesDefeated = 0;
    state.enemiesRescued = 0;

    // Tạo 1 Soái Hạm Boss Địch + 6 Chiến Hạm Hộ Tống
    var enemySpecs = [
      { isBoss: true, x: 0, z: -72, hp: 3200, speed: 5.2, name: CAMPAIGNS[state.campaignId].bossName },
      { isBoss: false, x: -22, z: -55, hp: 950, speed: 6.8, name: 'Lâu Thuyền Tiên Phong Tả Dực' },
      { isBoss: false, x: 22, z: -55, hp: 950, speed: 6.8, name: 'Lâu Thuyền Tiên Phong Hữu Dực' },
      { isBoss: false, x: -36, z: -68, hp: 1050, speed: 6.2, name: 'Chiến Hạm Thiết Giáp 01' },
      { isBoss: false, x: 36, z: -68, hp: 1050, speed: 6.2, name: 'Chiến Hạm Thiết Giáp 02' },
      { isBoss: false, x: -14, z: -84, hp: 1150, speed: 6.0, name: 'Lâu Thuyền Hỏa Lực 03' },
      { isBoss: false, x: 14, z: -84, hp: 1150, speed: 6.0, name: 'Lâu Thuyền Hỏa Lực 04' }
    ];

    enemySpecs.forEach(function (sp, idx) {
      var built = buildEnemyWarship3D(THREE, sp.isBoss, state.campaignId);
      built.root.position.set(sp.x, state.tideLevel, sp.z);
      threeCtx.scene.add(built.root);
      state.enemies.push({
        id: 'enemy-' + idx,
        isBoss: sp.isBoss,
        name: sp.name,
        x: sp.x,
        z: sp.z,
        yaw: 0,
        hp: sp.hp,
        maxHp: sp.hp,
        speed: sp.speed,
        burnTimer: 0,
        impaledTimer: 0,
        surrendered: false,
        sinking: false,
        sinkProgress: 0,
        fireCooldown: 1.5 + (idx * 0.4),
        mesh: built.root,
        sail: built.sail,
        ring: built.ring
      });
    });

    // Tạo 2 Thuyền Nhẹ Đồng Đội Hộ Vệ
    [-18, 18].forEach(function (ax, idx) {
      var allyBuilt = buildDragonFlagship3D(THREE);
      allyBuilt.root.scale.set(0.65, 0.65, 0.65);
      allyBuilt.root.position.set(ax, state.tideLevel, 38);
      threeCtx.scene.add(allyBuilt.root);
      state.allies.push({
        x: ax,
        z: 38,
        yaw: 0,
        hp: 600,
        fireCd: 0.8 + idx * 0.4,
        mode: 'ESCORT', // 'ESCORT' | 'LURE' | 'ATTACK'
        mesh: allyBuilt.root,
        oars: allyBuilt.oars
      });
    });

    updateHudDisplay();
  }

  /* ------------------------------------------------------------------------
     8. VŨ KHÍ TRỰC TIẾP & 6 MỆNH LỆNH CHIẾN THUẬT (SKILLS 1-6)
     ------------------------------------------------------------------------ */
  function showBannerToast(msg) {
    var el = doc.getElementById('sb3-banner-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(el.__hideTimer);
    el.__hideTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 3200);
  }

  function spawnFloatingNumber(worldX, worldY, worldZ, text, color) {
    var container = doc.getElementById('sb3-floating-numbers');
    if (!container || !threeCtx.camera) return;
    var THREE = global.THREE;
    if (!THREE) return;

    var v = new THREE.Vector3(worldX, worldY, worldZ);
    v.project(threeCtx.camera);
    if (v.z > 1) return;

    var x = (v.x * 0.5 + 0.5) * global.innerWidth;
    var y = (-(v.y * 0.5) + 0.5) * global.innerHeight;

    var span = doc.createElement('span');
    span.className = 'sb3-float-num';
    span.style.left = x + 'px';
    span.style.top = y + 'px';
    span.style.color = color || '#fcd34d';
    span.textContent = text;
    container.appendChild(span);
    setTimeout(function () {
      if (span.parentNode) span.parentNode.removeChild(span);
    }, 950);
  }

  function addTrauma(amount) {
    state.trauma = Math.min(1.0, state.trauma + amount);
  }

  function triggerHitstop(durationSec) {
    state.hitstopRemaining = Math.max(state.hitstopRemaining, durationSec);
    state.timeScale = 0.08;
  }

  function findNearestEnemy(fromX, fromZ) {
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < state.enemies.length; i++) {
      var e = state.enemies[i];
      if (e.sinking || e.surrendered || e.hp <= 0) continue;
      var d = Math.hypot(e.x - fromX, e.z - fromZ);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  function spawnProjectile(fromX, fromY, fromZ, toX, toZ, opts) {
    var THREE = global.THREE;
    if (!THREE || !threeCtx.scene) return;

    var dx = toX - fromX;
    var dz = toZ - fromZ;
    var dist = Math.max(1, Math.hypot(dx, dz));
    var speed = opts.speed || 55;
    var flightTime = dist / speed;

    var color = opts.isFire ? 0xff5500 : (opts.isEnemy ? 0xef4444 : 0xfacc15);
    var geom = new THREE.ConeGeometry(opts.isFire ? 0.24 : 0.15, opts.isFire ? 1.45 : 1.05, 5);
    geom.rotateX(Math.PI / 2);
    var mat = new THREE.MeshBasicMaterial({ color: color });
    var mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(fromX, fromY, fromZ);
    threeCtx.scene.add(mesh);

    state.projectiles.push({
      x: fromX,
      y: fromY,
      z: fromZ,
      vx: (dx / dist) * speed,
      vz: (dz / dist) * speed,
      vy: (opts.arcHeight || 6.0) / Math.max(0.25, flightTime * 0.5),
      gravity: ((opts.arcHeight || 6.0) * 2.0) / Math.max(0.12, flightTime * flightTime * 0.5),
      dmg: opts.dmg || 95,
      isFire: !!opts.isFire,
      isEnemy: !!opts.isEnemy,
      life: flightTime * 1.35,
      mesh: mesh
    });
  }

  function firePrimaryVolley() {
    if (state.cooldowns.bolt > 0) return;
    var buff = state.player.ultBuffTimer > 0 ? 0.5 : 1.0;
    state.cooldowns.bolt = state.maxCooldowns.bolt * buff;
    SabanAudio.playBowShot(false);

    var target = findNearestEnemy(state.player.x, state.player.z);
    var aimX = target ? target.x : state.pointerWorld.x;
    var aimZ = target ? target.z : state.pointerWorld.z;

    for (var i = -2; i <= 2; i++) {
      var spreadX = aimX + i * 2.4;
      var spreadZ = aimZ + (Math.random() - 0.5) * 2.0;
      spawnProjectile(state.player.x, state.tideLevel + 2.2, state.player.z - 3.5, spreadX, spreadZ, {
        speed: 64,
        arcHeight: 3.5,
        dmg: state.player.ultBuffTimer > 0 ? 115 : 78,
        isFire: false,
        isEnemy: false
      });
    }
  }

  function fireExplosiveArrows() {
    if (state.cooldowns.fireArrow > 0) return;
    state.cooldowns.fireArrow = state.maxCooldowns.fireArrow;
    SabanAudio.playBowShot(true);
    showBannerToast('🔥 KHAI HỎA NỎ LIÊN CHÂU TẨM DẦU HẮC!');

    var target = findNearestEnemy(state.player.x, state.player.z);
    var aimX = target ? target.x : state.pointerWorld.x;
    var aimZ = target ? target.z : state.pointerWorld.z;

    for (var i = -3; i <= 3; i++) {
      spawnProjectile(state.player.x, state.tideLevel + 2.5, state.player.z - 3.5, aimX + i * 2.8, aimZ + (i % 2) * 2.2, {
        speed: 48,
        arcHeight: 9.5,
        dmg: 145,
        isFire: true,
        isEnemy: false
      });
    }
  }

  function triggerRamBoost() {
    if (state.cooldowns.ram > 0) return;
    state.cooldowns.ram = state.maxCooldowns.ram;
    state.player.ramBoostTimer = 1.35;
    addTrauma(0.35);
    SabanAudio.playImpactExplosion(false);
    showBannerToast('🐉 SOÁI HẠM MÔNG ĐỒNG TĂNG TỐC XUNG PHONG HÚC ĐỊCH!');
  }

  function spawnShockwaveRing(x, y, z, colorHex, maxRadius) {
    var THREE = global.THREE;
    if (!THREE || !threeCtx.scene) return;
    var geom = new THREE.RingGeometry(0.8, 1.6, 32);
    geom.rotateX(-Math.PI / 2);
    var mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
    var mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x, y + 0.3, z);
    threeCtx.scene.add(mesh);
    state.shockwaves.push({ mesh: mesh, radius: 1, maxRadius: maxRadius || 42, life: 0.85, maxLife: 0.85 });
  }

  function spawnLightningBolt(x, z) {
    var THREE = global.THREE;
    if (!THREE || !threeCtx.scene) return;
    var mat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    var mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.9, 45, 6), mat);
    mesh.position.set(x, 22, z);
    threeCtx.scene.add(mesh);
    state.lightningBolts.push({ mesh: mesh, life: 0.32 });
    spawnShockwaveRing(x, state.tideLevel, z, 0x38bdf8, 18);
  }

  function damageEnemy(enemy, dmg, setOnFire, sourceLabel) {
    if (!enemy || enemy.sinking || enemy.surrendered) return;
    enemy.hp = Math.max(0, enemy.hp - dmg);
    if (setOnFire) {
      enemy.burnTimer = Math.max(enemy.burnTimer, 6.5);
    }

    spawnFloatingNumber(enemy.x, state.tideLevel + 4.5, enemy.z, '-' + Math.round(dmg) + (sourceLabel ? ' ' + sourceLabel : ''), setOnFire ? '#fb923c' : '#fcd34d');

    if (enemy.hp <= 0 && !enemy.sinking) {
      enemy.sinking = true;
      state.enemiesDefeated++;
      state.scoreMorale = Math.min(200, state.scoreMorale + (enemy.isBoss ? 35 : 12));
      state.scorePeace += enemy.isBoss ? 200 : 75;
      triggerHitstop(enemy.isBoss ? 0.09 : 0.045);
      addTrauma(enemy.isBoss ? 0.85 : 0.45);
      SabanAudio.playImpactExplosion(true);
      spawnShockwaveRing(enemy.x, state.tideLevel, enemy.z, 0xf97316, enemy.isBoss ? 36 : 20);
      showBannerToast('💥 ĐÃ BẮN CHÌM ' + enemy.name.toUpperCase() + '!');
      checkVictoryCondition();
    }
  }

  function useTacticalSkill(slot) {
    var cdKey = 'skill' + slot;
    if (state.cooldowns[cdKey] > 0) return;
    state.cooldowns[cdKey] = state.maxCooldowns[cdKey];

    var THREE = global.THREE;

    if (slot === 1) {
      // [1] NHỬ ĐỊCH & RÚT THỦY TRIỀU LỘ CỌC SẮT
      state.targetTideLevel = -1.45;
      state.tidePhase = 'EBBING';
      state.allies.forEach(function (a) { a.mode = 'LURE'; });
      SabanAudio.playWarDrumOrThunder();
      showBannerToast('🌊 THỦY TRIỀU RÚT NHANH! ĐỘI THUYỀN NHẸ GIẢ THUA DỤ GIẶC VÀO BÃI CỌC!');
    } else if (slot === 2) {
      // [2] KÍCH HOẠT BẪY CỌC SẮT NGẦM / ĐÁ LĂN
      state.targetTideLevel = -1.55;
      state.stakesArmed = true;
      SabanAudio.playImpactExplosion(true);
      addTrauma(0.65);
      var hitCount = 0;
      state.enemies.forEach(function (e) {
        if (e.sinking || e.surrendered) return;
        // Các tàu địch đã tiến vào vùng giữa sông (z > -45) đều dính bẫy cọc sắt
        if (e.z > -58) {
          e.impaledTimer = 7.5;
          damageEnemy(e, e.isBoss ? 680 : 520, false, '🪵 MẮC CỌC!');
          spawnShockwaveRing(e.x, state.tideLevel, e.z, 0x38bdf8, 16);
          hitCount++;
        } else {
          // Kéo địch tiến nhanh hơn vào vùng bẫy cọc
          e.z += 14;
          e.impaledTimer = 4.0;
          damageEnemy(e, 340, false, '🪵 BẪY CỌC!');
          hitCount++;
        }
      });
      showBannerToast('🪵 HÀNG TRĂM MŨI CỌC SẮT ĐÂM THỦNG ĐÁY ' + hitCount + ' LÂU THUYỀN GIẶC!');
    } else if (slot === 3) {
      // [3] PHỤC BINH HAI BỜ KHAI HỎA MƯA TÊN LỬA
      SabanAudio.playBowShot(true);
      showBannerToast('🏹 PHỤC BINH HAI BỜ LAU SẬY ĐỒNG LOẠT BẮN MƯA TÊN LỬA!');
      state.enemies.forEach(function (e) {
        if (e.sinking || e.surrendered) return;
        for (var k = 0; k < 4; k++) {
          var bankX = (k % 2 === 0 ? -1 : 1) * 58;
          var bankZ = e.z + (k - 1.5) * 6;
          spawnProjectile(bankX, 9.0, bankZ, e.x + (Math.random() - 0.5) * 3, e.z + (Math.random() - 0.5) * 3, {
            speed: 52,
            arcHeight: 12,
            dmg: 85,
            isFire: true,
            isEnemy: false
          });
        }
      });
    } else if (slot === 4) {
      // [4] THẢ 5 BÈ LỬA HỎA CÔNG THUẬN GIÓ ĐÔNG BẮC
      SabanAudio.playImpactExplosion(false);
      showBannerToast('🔥 THẢ 5 BÈ LỬA HỎA CÔNG TẨM NHỰA THÔNG LAO THẲNG VÀO HẠM ĐỘI ĐỊCH!');
      if (THREE && threeCtx.scene) {
        for (var r = -2; r <= 2; r++) {
          var raftGroup = new THREE.Group();
          var raftBase = new THREE.Mesh(
            new THREE.BoxGeometry(2.8, 0.5, 4.2),
            new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.8 })
          );
          var flameCore = new THREE.Mesh(
            new THREE.ConeGeometry(1.4, 3.2, 7),
            new THREE.MeshBasicMaterial({ color: 0xff6b00 })
          );
          flameCore.position.y = 1.6;
          raftGroup.add(raftBase, flameCore);
          var rx = state.player.x + r * 9.5;
          var rz = state.player.z - 7.0;
          raftGroup.position.set(rx, state.tideLevel + 0.3, rz);
          threeCtx.scene.add(raftGroup);
          state.fireRafts.push({ x: rx, z: rz, vz: -22.0, life: 7.0, mesh: raftGroup, flame: flameCore });
        }
      }
    } else if (slot === 5) {
      // [5] TUYỆT KỸ DANH TƯỚNG (TRỐNG ĐỒNG / THẦN THI NAM QUỐC SƠN HÀ / VOI CHIẾN LAM SƠN)
      var camp = CAMPAIGNS[state.campaignId];
      state.player.ultBuffTimer = 10.0;
      state.scoreMorale = Math.min(200, state.scoreMorale + 40);
      SabanAudio.playWarDrumOrThunder();
      SabanAudio.speakCommand(camp.ultVoice);
      addTrauma(0.78);
      spawnShockwaveRing(state.player.x, state.tideLevel, state.player.z, 0xf59e0b, 65);
      showBannerToast('⚡ TUYỆT KỸ: ' + camp.ultName.toUpperCase() + ' — SĨ KHÍ TĂNG VỌT, SẤM SÉT GIÁNG TRẦN!');

      state.enemies.forEach(function (e) {
        if (e.sinking || e.surrendered) return;
        spawnLightningBolt(e.x, e.z);
        damageEnemy(e, e.isBoss ? 720 : 560, true, '⚡ TUYỆT KỸ!');
      });
    } else if (slot === 6) {
      // [6] CHIÊU HÀNG & CỨU VỚT NHÂN ĐẠO ("ĐEM ĐẠI NGHĨA THẮNG HUNG TÀN")
      var rescuedNow = 0;
      state.enemies.forEach(function (e) {
        if (e.sinking || e.surrendered) return;
        if (e.hp / e.maxHp <= 0.48 || e.burnTimer > 0 || e.impaledTimer > 0) {
          e.surrendered = true;
          e.sinking = true;
          state.enemiesRescued++;
          state.enemiesDefeated++;
          rescuedNow++;
          spawnFloatingNumber(e.x, state.tideLevel + 5, e.z, '🕊️ QUY HÀNG (+250 Thái Bình)', '#34d399');
          spawnShockwaveRing(e.x, state.tideLevel, e.z, 0x10b981, 18);
        }
      });

      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 380);
      state.scorePeace += 150 + rescuedNow * 250;
      spawnFloatingNumber(state.player.x, state.tideLevel + 4, state.player.z, '+380 HP Quân Y', '#34d399');

      if (rescuedNow > 0) {
        showBannerToast('🕊️ ĐEM ĐẠI NGHĨA THẮNG HUNG TÀN: CỨU VỚT & THU HÀNG ' + rescuedNow + ' CHIẾN HẠM ĐỊCH!');
      } else {
        showBannerToast('🌿 THUYỀN QUÂN Y CỨU CHỮA TƯỚNG SĨ (+380 HP & +150 ĐIỂM THÁI BÌNH)!');
      }
      checkVictoryCondition();
    }

    updateHudDisplay();
  }

  function checkVictoryCondition() {
    if (state.victoryTriggered) return;
    var aliveEnemies = state.enemies.filter(function (e) { return !e.sinking && !e.surrendered && e.hp > 0; });
    if (aliveEnemies.length === 0) {
      state.victoryTriggered = true;
      try {
        localStorage.setItem('dcls_peaceScore', String(state.scorePeace));
      } catch (_) {}

      setTimeout(function () {
        var modal = doc.getElementById('sb3-victory-modal');
        var camp = CAMPAIGNS[state.campaignId];
        if (modal && camp) {
          doc.getElementById('sb3-victory-heading').textContent = '🏆 ĐẠI THẮNG ' + camp.title.toUpperCase() + '!';
          doc.getElementById('sb3-victory-quote').textContent = camp.victoryQuote;
          doc.getElementById('sb3-v-kills').textContent = String(state.enemiesDefeated);
          doc.getElementById('sb3-v-rescued').textContent = String(state.enemiesRescued);
          doc.getElementById('sb3-v-morale').textContent = state.scoreMorale + '%';
          doc.getElementById('sb3-v-peace').textContent = '+' + (state.scorePeace - 1000);
          modal.classList.add('is-open');
        }
      }, 950);
    }
  }

  /* ------------------------------------------------------------------------
     9. VÒNG LẶP VẬT LÝ, BUOYANCY 4 ĐIỂM, AI & RENDER 60FPS
     ------------------------------------------------------------------------ */
  function applyBoatBuoyancy(mesh, x, z, yaw, time, halfLen, halfBeam) {
    if (!mesh) return;
    var sinY = Math.sin(yaw);
    var cosY = Math.cos(yaw);
    var hBow = getWaterHeightAt(x - sinY * halfLen, z - cosY * halfLen, time, state.tideLevel);
    var hStern = getWaterHeightAt(x + sinY * halfLen, z + cosY * halfLen, time, state.tideLevel);
    var hPort = getWaterHeightAt(x - cosY * halfBeam, z + sinY * halfBeam, time, state.tideLevel);
    var hStar = getWaterHeightAt(x + cosY * halfBeam, z - sinY * halfBeam, time, state.tideLevel);

    var meanH = (hBow + hStern + hPort + hStar) * 0.25;
    mesh.position.set(x, meanH, z);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = yaw;
    mesh.rotation.x = Math.atan2(hBow - hStern, halfLen * 2.0) * 0.85;
    mesh.rotation.z = Math.atan2(hPort - hStar, halfBeam * 2.0) * 0.85;
  }

  function spawnFireSmokeParticle(x, y, z, isFire) {
    var THREE = global.THREE;
    if (!THREE || !threeCtx.scene || state.particles.length > 140) return;
    var geom = new THREE.SphereGeometry(isFire ? 0.55 : 0.85, 6, 6);
    var mat = new THREE.MeshBasicMaterial({
      color: isFire ? (Math.random() > 0.4 ? 0xff6b00 : 0xfacc15) : 0x1e293b,
      transparent: true,
      opacity: isFire ? 0.88 : 0.55
    });
    var mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x + (Math.random() - 0.5) * 2.2, y, z + (Math.random() - 0.5) * 2.2);
    threeCtx.scene.add(mesh);
    state.particles.push({
      mesh: mesh,
      vy: isFire ? 4.5 + Math.random() * 2.5 : 2.8 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 1.6,
      vz: (Math.random() - 0.5) * 1.6,
      life: isFire ? 0.55 : 1.25,
      maxLife: isFire ? 0.55 : 1.25,
      grow: isFire ? 0.8 : 1.8
    });
  }

  function updateSimulation(realDt) {
    // 1. Hitstop decay
    if (state.hitstopRemaining > 0) {
      state.hitstopRemaining -= realDt;
      if (state.hitstopRemaining <= 0) state.timeScale = 1.0;
    }
    var dt = Math.min(0.05, realDt) * state.timeScale;
    state.elapsed += dt;

    // 2. Cooldowns
    Object.keys(state.cooldowns).forEach(function (k) {
      if (state.cooldowns[k] > 0) {
        state.cooldowns[k] = Math.max(0, state.cooldowns[k] - realDt);
      }
    });
    if (state.player.ramBoostTimer > 0) state.player.ramBoostTimer = Math.max(0, state.player.ramBoostTimer - dt);
    if (state.player.ultBuffTimer > 0) state.player.ultBuffTimer = Math.max(0, state.player.ultBuffTimer - dt);

    // 3. Thủy triều động tự nhiên & khi kích hoạt mưu kế
    if (state.elapsed > 14 && state.tidePhase === 'HIGH') {
      state.targetTideLevel = -1.45;
      state.tidePhase = 'EBBING';
      showBannerToast('🌊 CON NƯỚC BẮT ĐẦU RÚT! BÃI CỌC GỖ LIM BỌC SẮT ĐANG NHÔ LÊN!');
    }
    state.tideLevel += (state.targetTideLevel - state.tideLevel) * Math.min(1, dt * 1.4);
    if (state.tideLevel < -0.65 && !state.stakesArmed) {
      state.stakesArmed = true;
      state.tidePhase = 'LOW_TRAP';
    }

    if (threeCtx.waterMat) {
      threeCtx.waterMat.uniforms.uTime.value = state.elapsed;
      threeCtx.waterMat.uniforms.uTide.value = state.tideLevel;
    }

    // 4. Điều khiển Soái Hạm người chơi
    var p = state.player;
    var turnInput = (state.keys.a ? 1 : 0) - (state.keys.d ? 1 : 0);
    var thrustInput = (state.keys.w ? 1 : 0) - (state.keys.s ? 0.65 : 0);
    var boostMult = p.ramBoostTimer > 0 ? 2.15 : 1.0;

    p.yaw += turnInput * 1.85 * dt;
    var forwardX = -Math.sin(p.yaw);
    var forwardZ = -Math.cos(p.yaw);
    var targetSpeed = thrustInput * 18.5 * boostMult;

    p.vx += (forwardX * targetSpeed - p.vx) * Math.min(1, dt * 4.5);
    p.vz += (forwardZ * targetSpeed - p.vz) * Math.min(1, dt * 4.5);
    p.x = Math.max(-52, Math.min(52, p.x + p.vx * dt));
    p.z = Math.max(-85, Math.min(75, p.z + p.vz * dt));

    if (state.keys.space) {
      firePrimaryVolley();
    }

    applyBoatBuoyancy(p.mesh, p.x, p.z, p.yaw, state.elapsed, 5.5, 1.9);

    // Chuyển động mái chèo & xoay tháp Nỏ Liên Châu hướng về mục tiêu
    var oarSpeed = Math.hypot(p.vx, p.vz) > 1.5 ? 9.5 : 2.8;
    for (var oi = 0; oi < p.oars.length; oi++) {
      var oar = p.oars[oi];
      oar.pivot.rotation.x = Math.sin(state.elapsed * oarSpeed + oar.phase) * 0.45;
    }
    var nearestTarget = findNearestEnemy(p.x, p.z);
    if (p.turret && nearestTarget) {
      var angleToTarget = Math.atan2(-(nearestTarget.x - p.x), -(nearestTarget.z - p.z));
      p.turret.rotation.y = angleToTarget - p.yaw;
    }

    // 5. Va chạm Xung Phong Húc Tàu Địch (Ramming Combat)
    state.enemies.forEach(function (e) {
      if (e.sinking || e.surrendered) return;
      var distToPlayer = Math.hypot(e.x - p.x, e.z - p.z);
      var hitRadius = e.isBoss ? 8.2 : 6.2;
      if (distToPlayer < hitRadius) {
        var pushX = (e.x - p.x) / Math.max(0.1, distToPlayer);
        var pushZ = (e.z - p.z) / Math.max(0.1, distToPlayer);
        e.x += pushX * 3.5;
        e.z += pushZ * 3.5;
        if (p.ramBoostTimer > 0 || Math.hypot(p.vx, p.vz) > 9.0) {
          damageEnemy(e, p.ramBoostTimer > 0 ? 320 : 140, false, '🐉 HÚC VỠ MẠN!');
          p.ramBoostTimer = 0;
        }
      }
    });

    // 6. Cập nhật Hạm Đội Địch, Bẫy Cọc Sắt & Cháy Nổ
    var hottestFireEnemy = null;
    state.enemies.forEach(function (e) {
      if (e.sinking) {
        e.sinkProgress += dt;
        if (e.mesh) {
          e.mesh.position.y -= dt * 2.2;
          e.mesh.rotation.z += dt * 0.45;
          e.mesh.rotation.x += dt * 0.25;
        }
        return;
      }

      // Cháy DoT (Fire & Smoke VFX)
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        hottestFireEnemy = e;
        if (Math.random() < 0.45) {
          spawnFireSmokeParticle(e.x, state.tideLevel + 2.5, e.z, true);
          spawnFireSmokeParticle(e.x, state.tideLevel + 4.2, e.z, false);
        }
        e.hp = Math.max(0, e.hp - 55 * dt);
        if (e.hp <= 0) {
          damageEnemy(e, 10, true, '🔥 THIÊU RỤI!');
          return;
        }
      }

      // Mắc vào bãi cọc gỗ lim bọc sắt khi triều rút
      if (state.stakesArmed && e.z > -18 && e.z < 12 && e.impaledTimer <= 0) {
        e.impaledTimer = 5.0;
        damageEnemy(e, e.isBoss ? 480 : 380, false, '🪵 ĐÂM TRÚNG CỌC SẮT!');
      }

      if (e.impaledTimer > 0) {
        e.impaledTimer -= dt;
      } else {
        // Tiến về phía phòng tuyến / hoặc đuổi theo thuyền nhử địch
        var targetX = p.x * 0.45;
        var targetZ = 18;
        var dx = targetX - e.x;
        var dz = targetZ - e.z;
        var d = Math.max(1, Math.hypot(dx, dz));
        if (d > 10) {
          e.x += (dx / d) * e.speed * 0.45 * dt;
          e.z += (dz / d) * e.speed * dt;
        }
        e.yaw = Math.atan2(dx, dz);
      }

      applyBoatBuoyancy(e.mesh, e.x, e.z, e.yaw, state.elapsed + (e.isBoss ? 0.5 : 0), e.isBoss ? 8.2 : 5.6, e.isBoss ? 2.8 : 2.0);

      // Địch bắn trả
      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0 && Math.hypot(e.x - p.x, e.z - p.z) < 78) {
        e.fireCooldown = e.isBoss ? 2.2 : 3.4;
        spawnProjectile(e.x, state.tideLevel + 2.8, e.z + 3.0, p.x + (Math.random() - 0.5) * 6, p.z + (Math.random() - 0.5) * 6, {
          speed: 38,
          arcHeight: 7.0,
          dmg: e.isBoss ? 42 : 24,
          isFire: e.isBoss,
          isEnemy: true
        });
      }
    });

    // Ánh sáng lửa động phản chiếu trên mặt nước sông
    if (threeCtx.waterMat) {
      if (hottestFireEnemy) {
        threeCtx.waterMat.uniforms.uFirePos.value.set(hottestFireEnemy.x, state.tideLevel + 3.5, hottestFireEnemy.z);
        threeCtx.waterMat.uniforms.uFirePower.value = 55.0 + Math.sin(state.elapsed * 14) * 12.0;
      } else {
        threeCtx.waterMat.uniforms.uFirePower.value = 0.0;
      }
    }

    // 7. Cập nhật Thuyền Nhẹ Đồng Đội
    state.allies.forEach(function (a, idx) {
      var destX = (idx === 0 ? -16 : 16) + p.x * 0.4;
      var destZ = a.mode === 'LURE' ? -8 : p.z - 8;
      a.x += (destX - a.x) * Math.min(1, dt * 1.8);
      a.z += (destZ - a.z) * Math.min(1, dt * 1.8);
      applyBoatBuoyancy(a.mesh, a.x, a.z, 0, state.elapsed + idx, 3.8, 1.3);

      a.fireCd -= dt;
      if (a.fireCd <= 0) {
        a.fireCd = 1.65;
        var t = findNearestEnemy(a.x, a.z);
        if (t && Math.hypot(t.x - a.x, t.z - a.z) < 70) {
          spawnProjectile(a.x, state.tideLevel + 1.8, a.z - 2.0, t.x, t.z, {
            speed: 54,
            arcHeight: 4.5,
            dmg: 45,
            isFire: false,
            isEnemy: false
          });
        }
      }
    });

    // 8. Cập nhật Bè Lửa Hỏa Công
    for (var ri = state.fireRafts.length - 1; ri >= 0; ri--) {
      var rf = state.fireRafts[ri];
      rf.z += rf.vz * dt;
      rf.life -= dt;
      if (rf.mesh) {
        rf.mesh.position.set(rf.x, getWaterHeightAt(rf.x, rf.z, state.elapsed, state.tideLevel) + 0.25, rf.z);
        if (rf.flame) rf.flame.scale.y = 0.85 + Math.sin(state.elapsed * 18 + ri) * 0.3;
      }
      if (Math.random() < 0.5) spawnFireSmokeParticle(rf.x, state.tideLevel + 1.8, rf.z, true);

      var hitEnemy = null;
      for (var ei = 0; ei < state.enemies.length; ei++) {
        var en = state.enemies[ei];
        if (!en.sinking && Math.hypot(en.x - rf.x, en.z - rf.z) < (en.isBoss ? 7.5 : 5.5)) {
          hitEnemy = en;
          break;
        }
      }
      if (hitEnemy || rf.life <= 0) {
        if (hitEnemy) {
          damageEnemy(hitEnemy, 360, true, '💥 BÈ LỬA NỔ!');
          spawnShockwaveRing(rf.x, state.tideLevel, rf.z, 0xff5500, 18);
          SabanAudio.playImpactExplosion(true);
        }
        if (rf.mesh && threeCtx.scene) threeCtx.scene.remove(rf.mesh);
        state.fireRafts.splice(ri, 1);
      }
    }

    // 9. Cập nhật Đạn Tên & Hỏa Tiễn Ballistics
    for (var pi = state.projectiles.length - 1; pi >= 0; pi--) {
      var pr = state.projectiles[pi];
      pr.x += pr.vx * dt;
      pr.z += pr.vz * dt;
      pr.y += pr.vy * dt;
      pr.vy -= pr.gravity * dt;
      pr.life -= dt;

      if (pr.mesh) {
        pr.mesh.position.set(pr.x, pr.y, pr.z);
        pr.mesh.lookAt(pr.x + pr.vx, pr.y + pr.vy, pr.z + pr.vz);
      }

      var removeProj = pr.life <= 0 || pr.y <= state.tideLevel - 0.5;

      if (!pr.isEnemy) {
        for (var j = 0; j < state.enemies.length; j++) {
          var targetE = state.enemies[j];
          if (targetE.sinking) continue;
          var hitR = targetE.isBoss ? 6.8 : 4.6;
          if (Math.hypot(targetE.x - pr.x, targetE.z - pr.z) < hitR && pr.y < state.tideLevel + 7.5) {
            damageEnemy(targetE, pr.dmg, pr.isFire, pr.isFire ? '🔥' : '');
            removeProj = true;
            break;
          }
        }
      } else {
        if (Math.hypot(p.x - pr.x, p.z - pr.z) < 4.5 && pr.y < state.tideLevel + 5.0) {
          p.hp = Math.max(250, p.hp - pr.dmg); // Bảo hộ Soái Hạm không chết đột ngột
          addTrauma(0.22);
          var vig = doc.getElementById('sb3-damage-vignette');
          if (vig) {
            vig.classList.add('is-active');
            setTimeout(function () { vig.classList.remove('is-active'); }, 220);
          }
          removeProj = true;
        }
      }

      if (removeProj) {
        if (pr.mesh && threeCtx.scene) threeCtx.scene.remove(pr.mesh);
        state.projectiles.splice(pi, 1);
      }
    }

    // 10. Cập nhật Particles, Shockwaves & Lightning
    for (var k = state.particles.length - 1; k >= 0; k--) {
      var pt = state.particles[k];
      pt.life -= dt;
      if (pt.life <= 0) {
        if (pt.mesh && threeCtx.scene) threeCtx.scene.remove(pt.mesh);
        state.particles.splice(k, 1);
      } else if (pt.mesh) {
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        var s = 1.0 + (1.0 - pt.life / pt.maxLife) * pt.grow;
        pt.mesh.scale.set(s, s, s);
        pt.mesh.material.opacity = (pt.life / pt.maxLife) * 0.8;
      }
    }

    for (var swi = state.shockwaves.length - 1; swi >= 0; swi--) {
      var sw = state.shockwaves[swi];
      sw.life -= realDt;
      if (sw.life <= 0) {
        if (sw.mesh && threeCtx.scene) threeCtx.scene.remove(sw.mesh);
        state.shockwaves.splice(swi, 1);
      } else if (sw.mesh) {
        var prog = 1.0 - sw.life / sw.maxLife;
        var sc = 1.0 + prog * sw.maxRadius;
        sw.mesh.scale.set(sc, sc, 1);
        sw.mesh.material.opacity = (1.0 - prog) * 0.85;
      }
    }

    for (var lbi = state.lightningBolts.length - 1; lbi >= 0; lbi--) {
      var lb = state.lightningBolts[lbi];
      lb.life -= realDt;
      if (lb.life <= 0) {
        if (lb.mesh && threeCtx.scene) threeCtx.scene.remove(lb.mesh);
        state.lightningBolts.splice(lbi, 1);
      }
    }

    // 11. Cập nhật Camera & Trauma Shake
    updateCameraTransform(realDt);
  }

  function updateCameraTransform(realDt) {
    var cam = threeCtx.camera;
    if (!cam) return;
    var p = state.player;

    var targetCamX = 0;
    var targetCamY = 22;
    var targetCamZ = 82;
    var lookX = p.x;
    var lookY = state.tideLevel + 2.0;
    var lookZ = p.z - 22;

    if (state.cameraMode === 0) {
      // Chase Flagship Action Cam
      targetCamX = p.x + Math.sin(p.yaw) * 24;
      targetCamY = state.tideLevel + 14.5;
      targetCamZ = p.z + Math.cos(p.yaw) * 26;
      lookX = p.x - Math.sin(p.yaw) * 24;
      lookZ = p.z - Math.cos(p.yaw) * 24;
    } else if (state.cameraMode === 1) {
      // Tactical RTS Overview Cam
      targetCamX = p.x * 0.35;
      targetCamY = 54;
      targetCamZ = 76;
      lookX = 0;
      lookZ = -18;
    } else {
      // Cinematic Waterline Stake Cam
      targetCamX = -32;
      targetCamY = state.tideLevel + 4.8;
      targetCamZ = 10;
      lookX = 0;
      lookZ = -22;
    }

    cam.position.x += (targetCamX - cam.position.x) * Math.min(1, realDt * 5.0);
    cam.position.y += (targetCamY - cam.position.y) * Math.min(1, realDt * 5.0);
    cam.position.z += (targetCamZ - cam.position.z) * Math.min(1, realDt * 5.0);
    cam.lookAt(lookX, lookY, lookZ);

    // Trauma² Screenshake
    if (state.trauma > 0) {
      state.trauma = Math.max(0, state.trauma - 1.45 * realDt);
      var shake = state.trauma * state.trauma;
      var t = state.elapsed * 34;
      cam.position.x += Math.sin(t * 1.1) * 0.85 * shake;
      cam.position.y += Math.cos(t * 1.7) * 0.65 * shake;
      cam.rotation.z += Math.sin(t * 2.3) * 0.045 * shake;
    }
  }

  /* ------------------------------------------------------------------------
     10. CẬP NHẬT GIAO DIỆN HUD & VẼ RADAR CHIẾN THUẬT 2D
     ------------------------------------------------------------------------ */
  function updateHudDisplay() {
    var hpEl = doc.getElementById('sb3-stat-hp');
    var armyEl = doc.getElementById('sb3-stat-army');
    var moraleEl = doc.getElementById('sb3-stat-morale');
    var peaceEl = doc.getElementById('sb3-stat-peace');

    if (hpEl) hpEl.textContent = Math.round(state.player.hp) + '/' + state.player.maxHp;
    if (armyEl) armyEl.textContent = state.alliedTroops.toLocaleString('vi-VN');
    if (moraleEl) moraleEl.textContent = state.scoreMorale + '%';
    if (peaceEl) peaceEl.textContent = String(state.scorePeace);

    // Thủy triều & Bãi cọc
    var tideBadge = doc.getElementById('sb3-tide-badge');
    var tideFill = doc.getElementById('sb3-tide-fill');
    var stakeLabel = doc.getElementById('sb3-stake-label');
    var enemiesLeftEl = doc.getElementById('sb3-enemies-left');

    var tidePct = Math.max(8, Math.min(100, Math.round(((state.tideLevel + 1.6) / 3.3) * 100)));
    if (tideFill) tideFill.style.width = tidePct + '%';

    if (tideBadge) {
      if (state.stakesArmed) {
        tideBadge.textContent = '🪵 LỘ BÃI CỌC SẮT (' + state.tideLevel.toFixed(1) + 'm)';
        tideBadge.classList.add('is-ebb');
      } else {
        tideBadge.textContent = '🌊 TRIỀU DÂNG (+' + state.tideLevel.toFixed(1) + 'm)';
        tideBadge.classList.remove('is-ebb');
      }
    }

    var camp = CAMPAIGNS[state.campaignId];
    if (stakeLabel && camp) {
      stakeLabel.textContent = camp.stakeLabel + ': ' + (state.stakesArmed ? 'ĐÃ NHÔ LÊN SÁT THƯƠNG!' : 'Đang ẩn dưới nước');
    }

    var aliveEnemies = state.enemies.filter(function (e) { return !e.sinking && !e.surrendered && e.hp > 0; });
    if (enemiesLeftEl) {
      enemiesLeftEl.textContent = 'Địch còn: ' + aliveEnemies.length + ' / ' + state.enemies.length;
    }

    // Thanh máu Boss
    var boss = state.enemies.find(function (e) { return e.isBoss; });
    var bossNameEl = doc.getElementById('sb3-boss-name');
    var bossHpText = doc.getElementById('sb3-boss-hp-text');
    var bossFill = doc.getElementById('sb3-boss-fill');
    if (boss) {
      if (bossNameEl) bossNameEl.textContent = '⚓ ' + boss.name.toUpperCase();
      if (bossHpText) bossHpText.textContent = Math.max(0, Math.round(boss.hp)) + ' / ' + boss.maxHp + ' HP';
      if (bossFill) bossFill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
    }

    // Cooldown overlays
    var cdMap = [
      ['bolt', 'sb3-btn-bolt', 'sb3-cd-bolt'],
      ['fireArrow', 'sb3-btn-firearrow', 'sb3-cd-fireArrow'],
      ['ram', 'sb3-btn-ram', 'sb3-cd-ram'],
      ['skill1', 'sb3-btn-sk1', 'sb3-cd-skill1'],
      ['skill2', 'sb3-btn-sk2', 'sb3-cd-skill2'],
      ['skill3', 'sb3-btn-sk3', 'sb3-cd-skill3'],
      ['skill4', 'sb3-btn-sk4', 'sb3-cd-skill4'],
      ['skill5', 'sb3-btn-sk5', 'sb3-cd-skill5'],
      ['skill6', 'sb3-btn-sk6', 'sb3-cd-skill6']
    ];
    cdMap.forEach(function (item) {
      var val = state.cooldowns[item[0]];
      var btn = doc.getElementById(item[1]);
      var ov = doc.getElementById(item[2]);
      if (!btn || !ov) return;
      if (val > 0.05) {
        btn.classList.add('on-cooldown');
        ov.textContent = val.toFixed(1) + 's';
      } else {
        btn.classList.remove('on-cooldown');
      }
    });
  }

  function renderTacticalRadar() {
    var canvas = doc.getElementById('sb3-radar-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Nền sông & hai bờ
    ctx.fillStyle = '#041226';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 18, h);
    ctx.fillRect(w - 18, 0, 18, h);

    // Vùng bãi cọc sắt ở giữa sông
    ctx.fillStyle = state.stakesArmed ? 'rgba(245, 158, 11, 0.38)' : 'rgba(56, 189, 248, 0.16)';
    ctx.fillRect(18, h * 0.42, w - 36, 16);

    function toRadarX(wx) { return w * 0.5 + (wx / 65) * (w * 0.36); }
    function toRadarY(wz) { return h * 0.5 + (wz / 95) * (h * 0.44); }

    // Vẽ tàu địch
    state.enemies.forEach(function (e) {
      if (e.sinking || e.surrendered) return;
      ctx.fillStyle = e.isBoss ? '#ef4444' : '#fb923c';
      ctx.beginPath();
      ctx.arc(toRadarX(e.x), toRadarY(e.z), e.isBoss ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Vẽ đồng đội
    state.allies.forEach(function (a) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(toRadarX(a.x), toRadarY(a.z), 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Vẽ Soái Hạm của người chơi
    var px = toRadarX(state.player.x);
    var py = toRadarY(state.player.z);
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  /* ------------------------------------------------------------------------
     11. FALLBACK 2D RENDERER (DÀNH CHO HEADLESS BROWSER KHÔNG CÓ GPU WEBGL)
     ------------------------------------------------------------------------ */
  function renderFallback2DCanvas() {
    var ctx = threeCtx.ctx2d;
    if (!ctx) return;
    var c = ctx.canvas;
    if (c.width !== global.innerWidth || c.height !== global.innerHeight) {
      c.width = global.innerWidth;
      c.height = global.innerHeight;
    }
    var w = c.width;
    var h = c.height;

    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#071a2e');
    grad.addColorStop(0.4, '#0f3b57');
    grad.addColorStop(1, '#062033');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Vẽ sóng nước & bãi cọc
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    for (var i = 0; i < 14; i++) {
      var y = (h * 0.25) + i * 42 + Math.sin(state.elapsed * 2 + i) * 8;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, y);
      ctx.lineTo(w * 0.85, y);
      ctx.stroke();
    }

    // Vẽ tàu địch & Soái Hạm
    state.enemies.forEach(function (e) {
      if (e.sinking) return;
      var sx = w * 0.5 + e.x * 7;
      var sy = h * 0.52 + e.z * 3.8;
      ctx.fillStyle = e.isBoss ? '#dc2626' : '#f97316';
      ctx.fillRect(sx - 16, sy - 24, 32, 48);
    });

    var px = w * 0.5 + state.player.x * 7;
    var py = h * 0.52 + state.player.z * 3.8;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(px, py, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ------------------------------------------------------------------------
     12. KHỞI ĐỘNG THREE.JS SCENE & SỰ KIỆN BÀN PHÍM / CHUỘT / CẢM ỨNG
     ------------------------------------------------------------------------ */
  function bindDomControls(root) {
    var canvas = root.querySelector('#dcls-saban-aaa-canvas');

    global.addEventListener('keydown', function (e) {
      if (!state.running) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      var k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') state.keys.w = true;
      else if (k === 's' || e.key === 'ArrowDown') state.keys.s = true;
      else if (k === 'a' || e.key === 'ArrowLeft') state.keys.a = true;
      else if (k === 'd' || e.key === 'ArrowRight') state.keys.d = true;
      else if (k === ' ') { state.keys.space = true; firePrimaryVolley(); }
      else if (k === 'f') fireExplosiveArrows();
      else if (k === 'r') triggerRamBoost();
      else if (k === 'c') cycleCamera();
      else if (k >= '1' && k <= '6') useTacticalSkill(parseInt(k, 10));
    });

    global.addEventListener('keyup', function (e) {
      var k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') state.keys.w = false;
      else if (k === 's' || e.key === 'ArrowDown') state.keys.s = false;
      else if (k === 'a' || e.key === 'ArrowLeft') state.keys.a = false;
      else if (k === 'd' || e.key === 'ArrowRight') state.keys.d = false;
      else if (k === ' ') state.keys.space = false;
    });

    if (canvas) {
      canvas.addEventListener('pointerdown', function (e) {
        if (!state.running) return;
        var rect = canvas.getBoundingClientRect();
        var nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        var ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        state.pointerWorld.x = nx * 46;
        state.pointerWorld.z = ny * 55;
        if (e.button === 2) {
          fireExplosiveArrows();
        } else {
          firePrimaryVolley();
        }
      });
      canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }

    // Nút D-Pad cảm ứng trên Mobile
    root.querySelectorAll('.sb3-dpad-btn').forEach(function (btn) {
      var dir = btn.getAttribute('data-dpad');
      var setKey = function (val) { state.keys[dir] = val; };
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); setKey(true); });
      btn.addEventListener('pointerup', function () { setKey(false); });
      btn.addEventListener('pointerleave', function () { setKey(false); });
      btn.addEventListener('pointercancel', function () { setKey(false); });
    });

    // Click lên Radar để di chuyển nhanh Soái Hạm
    var radar = root.querySelector('#sb3-radar-canvas');
    if (radar) {
      radar.addEventListener('pointerdown', function (e) {
        var r = radar.getBoundingClientRect();
        var rx = (e.clientX - r.left) / Math.max(1, r.width);
        var ry = (e.clientY - r.top) / Math.max(1, r.height);
        state.player.x = Math.max(-48, Math.min(48, (rx - 0.5) * 110));
        state.player.z = Math.max(-65, Math.min(65, (ry - 0.5) * 130));
        showBannerToast('🧭 ĐIỀU ĐỘNG SOÁI HẠM TỚI TỌA ĐỘ MỚI!');
      });
    }
  }

  function initThreeEngine(canvas) {
    var THREE = global.THREE;
    if (!THREE) {
      threeCtx.isFallback2D = true;
      threeCtx.ctx2d = canvas.getContext('2d');
      return;
    }

    try {
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(global.innerWidth, global.innerHeight);
      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      if (THREE.ACESFilmicToneMapping) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
      }

      var scene = new THREE.Scene();
      var camp = CAMPAIGNS[state.campaignId];
      scene.background = new THREE.Color(camp.skyTop);
      scene.fog = new THREE.FogExp2(camp.skyHorizon, 0.0048);

      var camera = new THREE.PerspectiveCamera(52, global.innerWidth / Math.max(1, global.innerHeight), 0.5, 420);
      camera.position.set(0, 18, 76);

      var hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.95);
      scene.add(hemi);

      var sun = new THREE.DirectionalLight(0xfef08a, 1.35);
      sun.position.set(45, 78, -50);
      scene.add(sun);

      var waterObj = createGerstnerWater(THREE, camp);
      scene.add(waterObj.mesh);

      var worldGroup = new THREE.Group();
      scene.add(worldGroup);

      var flagship = buildDragonFlagship3D(THREE);
      scene.add(flagship.root);
      state.player.mesh = flagship.root;
      state.player.oars = flagship.oars;
      state.player.turret = flagship.turret;

      threeCtx.renderer = renderer;
      threeCtx.scene = scene;
      threeCtx.camera = camera;
      threeCtx.waterMesh = waterObj.mesh;
      threeCtx.waterMat = waterObj.mat;
      threeCtx.worldGroup = worldGroup;
      threeCtx.sunLight = sun;

      buildCampaignEnvironment3D(THREE, worldGroup, state.campaignId);
      spawnCampaignForces();

      global.addEventListener('resize', function () {
        if (!threeCtx.renderer || !threeCtx.camera) return;
        threeCtx.camera.aspect = global.innerWidth / Math.max(1, global.innerHeight);
        threeCtx.camera.updateProjectionMatrix();
        threeCtx.renderer.setSize(global.innerWidth, global.innerHeight);
      });
    } catch (err) {
      console.warn('[SabanAAA] Fallback sang 2D Canvas do môi trường không có GPU WebGL:', err);
      threeCtx.isFallback2D = true;
      threeCtx.ctx2d = canvas.getContext('2d');
      spawnCampaignForcesFallback();
    }
  }

  function spawnCampaignForcesFallback() {
    state.enemies = [
      { id: 'enemy-0', isBoss: true, name: CAMPAIGNS[state.campaignId].bossName, x: 0, z: -55, yaw: 0, hp: 3200, maxHp: 3200, speed: 5, burnTimer: 0, impaledTimer: 0, surrendered: false, sinking: false, fireCooldown: 2 },
      { id: 'enemy-1', isBoss: false, name: 'Lâu Thuyền Tả Dực', x: -20, z: -42, yaw: 0, hp: 950, maxHp: 950, speed: 6, burnTimer: 0, impaledTimer: 0, surrendered: false, sinking: false, fireCooldown: 3 },
      { id: 'enemy-2', isBoss: false, name: 'Lâu Thuyền Hữu Dực', x: 20, z: -42, yaw: 0, hp: 950, maxHp: 950, speed: 6, burnTimer: 0, impaledTimer: 0, surrendered: false, sinking: false, fireCooldown: 3 }
    ];
    updateHudDisplay();
  }

  var lastFrameTime = 0;
  var hudTickCounter = 0;

  function frameLoop(now) {
    if (!state.running) return;
    threeCtx.rafId = global.requestAnimationFrame(frameLoop);

    var realDt = lastFrameTime ? (now - lastFrameTime) * 0.001 : 0.016;
    lastFrameTime = now;
    if (realDt > 0.1) realDt = 0.016;

    updateSimulation(realDt);

    if (threeCtx.isFallback2D) {
      renderFallback2DCanvas();
    } else if (threeCtx.renderer && threeCtx.scene && threeCtx.camera) {
      threeCtx.renderer.render(threeCtx.scene, threeCtx.camera);
    }

    hudTickCounter++;
    if (hudTickCounter % 4 === 0) {
      updateHudDisplay();
      renderTacticalRadar();
    }
  }

  function loadCampaign(campId) {
    if (!CAMPAIGNS[campId]) campId = 'bach-dang-938';
    state.campaignId = campId;
    var camp = CAMPAIGNS[campId];

    // Cập nhật tab active
    doc.querySelectorAll('.sb3-camp-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-camp') === campId);
    });

    // Cập nhật thông tin nhiệm vụ trên HUD
    var heroLabel = doc.getElementById('sb3-hero-label');
    var yearBadge = doc.getElementById('sb3-year-badge');
    var mTitle = doc.getElementById('sb3-mission-title');
    var mDesc = doc.getElementById('sb3-mission-desc');
    var ultIcon = doc.getElementById('sb3-ult-icon');
    var ultName = doc.getElementById('sb3-ult-name');
    var vicModal = doc.getElementById('sb3-victory-modal');

    if (heroLabel) heroLabel.textContent = camp.heroName.toUpperCase();
    if (yearBadge) yearBadge.textContent = 'NĂM ' + camp.year;
    if (mTitle) mTitle.textContent = camp.missionTitle;
    if (mDesc) mDesc.textContent = camp.missionDesc;
    if (ultIcon) ultIcon.textContent = camp.ultIcon;
    if (ultName) ultName.textContent = camp.ultName;
    if (vicModal) vicModal.classList.remove('is-open');

    var THREE = global.THREE;
    if (THREE && threeCtx.scene && !threeCtx.isFallback2D) {
      threeCtx.scene.background = new THREE.Color(camp.skyTop);
      if (threeCtx.scene.fog) threeCtx.scene.fog.color.setHex(camp.skyHorizon);
      if (threeCtx.waterMat) {
        threeCtx.waterMat.uniforms.uDeepColor.value.set(camp.waterDeep[0], camp.waterDeep[1], camp.waterDeep[2]);
        threeCtx.waterMat.uniforms.uShallowColor.value.set(camp.waterShallow[0], camp.waterShallow[1], camp.waterShallow[2]);
      }
      buildCampaignEnvironment3D(THREE, threeCtx.worldGroup, campId);
      spawnCampaignForces();
    } else {
      spawnCampaignForcesFallback();
    }

    showBannerToast('⚔️ KHỞI ĐỘNG CHIẾN DỊCH: ' + camp.title.toUpperCase());
  }

  function cycleCamera() {
    state.cameraMode = (state.cameraMode + 1) % 3;
    var labels = ['🎥 Góc Nhìn: Soái Hạm (C)', '🎥 Góc Nhìn: Toàn Cảnh (C)', '🎥 Góc Nhìn: Bãi Cọc (C)'];
    var btn = doc.getElementById('sb3-btn-camera');
    if (btn) btn.textContent = labels[state.cameraMode];
    showBannerToast(labels[state.cameraMode]);
  }

  function ensureThreeScriptAndBoot(onReady) {
    if (global.THREE) {
      onReady();
      return;
    }
    var script = doc.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.onload = onReady;
    script.onerror = onReady; // Fallback 2D nếu offline
    doc.head.appendChild(script);
  }

  function launch(initialCampaignId, showBackToClassicBtn) {
    var root = buildHudDom();
    root.style.display = 'block';

    var closeBtn = doc.getElementById('sb3-btn-close-overlay');
    if (closeBtn) {
      closeBtn.style.display = showBackToClassicBtn ? 'inline-flex' : 'none';
    }

    if (initialCampaignId && CAMPAIGNS[initialCampaignId]) {
      state.campaignId = initialCampaignId;
    }

    ensureThreeScriptAndBoot(function () {
      if (!state.mounted) {
        state.mounted = true;
        var canvas = doc.getElementById('dcls-saban-aaa-canvas');
        initThreeEngine(canvas);
      }
      state.running = true;
      loadCampaign(state.campaignId);
      lastFrameTime = 0;
      global.cancelAnimationFrame(threeCtx.rafId);
      threeCtx.rafId = global.requestAnimationFrame(frameLoop);
    });
  }

  function minimizeToClassic() {
    state.running = false;
    global.cancelAnimationFrame(threeCtx.rafId);
    var root = doc.getElementById('dcls-saban-aaa-root');
    if (root) root.style.display = 'none';
  }

  function openLegacyMuseum() {
    minimizeToClassic();
    if (typeof global.toggleMuseumModal === 'function') {
      global.toggleMuseumModal(true);
    }
  }

  // Tự động nhúng nút Mở Engine 3D AAA hoặc tự động khởi chạy trên các trang Sa Bàn
  function autoBootOnSabanPages() {
    ensureStylesheetLoaded();

    var path = (global.location.pathname || '').toLowerCase();
    var params = new URLSearchParams(global.location.search || '');
    var stageParam = params.get('stage');
    var defaultCamp = 'bach-dang-938';
    if (stageParam === '2' || path.indexOf('nhu-nguyet') !== -1 || path.indexOf('sanh-game') !== -1) {
      defaultCamp = 'nhu-nguyet-1077';
    } else if (stageParam === '3') {
      defaultCamp = 'chi-lang-1427';
    }

    // Trên sa-ban-3d.html và game-bach-dang-938/index.html: Khởi chạy thẳng Engine 3D AAA mới
    if (path.indexOf('sa-ban-3d.html') !== -1 || path.indexOf('game-bach-dang-938') !== -1 || params.get('aaa') === '1') {
      launch(defaultCamp, true);
    }

    // Trên sa-ban.html, sa-ban-nhu-nguyet.html, sanh-game.html, tran-do-nhap-vai.html:
    // Gắn thanh nút nổi "🚀 CHƠI BẢN 3D AAA THỜI GIAN THỰC MỚI (BẠCH ĐẰNG · NHƯ NGUYỆT · CHI LĂNG)"
    if (!doc.getElementById('dcls-saban-aaa-launcher-pill')) {
      var pill = doc.createElement('button');
      pill.id = 'dcls-saban-aaa-launcher-pill';
      pill.type = 'button';
      pill.style.cssText =
        'position:fixed; bottom:18px; right:18px; z-index:8999; padding:12px 20px; ' +
        'border-radius:999px; border:2px solid #fcd34d; ' +
        'background:linear-gradient(135deg, #d97706 0%, #b91c1c 100%); color:#ffffff; ' +
        'font-family:"Be Vietnam Pro",sans-serif; font-size:13.5px; font-weight:900; ' +
        'cursor:pointer; box-shadow:0 10px 30px rgba(0,0,0,0.7), 0 0 20px rgba(245,158,11,0.5); ' +
        'display:inline-flex; align-items:center; gap:8px; transition:transform 0.2s ease;';
      pill.innerHTML = '🚀 <span>Chơi Bản Sa Bàn 3D AAA Mới (Bạch Đằng · Như Nguyệt · Chi Lăng)</span>';
      pill.onclick = function () { launch(defaultCamp, true); };
      doc.body.appendChild(pill);
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', autoBootOnSabanPages);
  } else {
    autoBootOnSabanPages();
  }

  global.DclsSabanAAA = {
    version: '3.0.0',
    launch: launch,
    loadCampaign: loadCampaign,
    cycleCamera: cycleCamera,
    firePrimaryVolley: firePrimaryVolley,
    fireExplosiveArrows: fireExplosiveArrows,
    triggerRamBoost: triggerRamBoost,
    useTacticalSkill: useTacticalSkill,
    minimizeToClassic: minimizeToClassic,
    openLegacyMuseum: openLegacyMuseum,
    restartCampaign: function () { loadCampaign(state.campaignId); },
    nextCampaign: function () {
      var order = ['bach-dang-938', 'nhu-nguyet-1077', 'chi-lang-1427'];
      var nextIdx = (order.indexOf(state.campaignId) + 1) % order.length;
      loadCampaign(order[nextIdx]);
    },
    getState: function () { return state; }
  };
})(typeof window !== 'undefined' ? window : this);
