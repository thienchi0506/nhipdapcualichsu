/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE 3D TACTICAL HUD CONTROLLER
 * File:        ui-pages/sa-ban-3d-hud.js
 * Agent:       A36 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 4 — Quản lý bởi Tổng Công Trình Sư LEAD-04
 * Task Range:  T0736-T0756
 * Target Page: sa-ban-3d.html (Three.js r128 — Bạch Đằng 938 & Như Nguyệt 1077)
 * ============================================================================
 * Chức năng cốt lõi (Zero-Mutation trên Game Loop / Three.js r128 / Chấm điểm):
 *   1. Bảo toàn kỷ luật `pointer-events: none` tuyệt đối trên `.ui-layer` và các
 *      khung định vị rỗng để xoay camera Three.js & raycast thuyền mượt 100%.
 *   2. Đồng bộ chế độ giao diện kép Sơn Mài Hoàng Kim (`dark`) <-> Trúc Thư
 *      Giấy Điệp (`truc-thu`) cho toàn bộ HUD/Modal mà vẫn giữ chiều sâu tối
 *      chiến thuật trên `<canvas id="webgl-canvas">`.
 *   3. Giám sát biến động 5 chỉ số `.stat-card-3d` (`#hud-val-*`) bằng
 *      `MutationObserver` nhẹ để phản hồi trực quan `data-delta="up"|"down"`
 *      mà không gây xê dịch khung nhờ độ rộng cố định `tabular-nums`.
 *   4. Nâng cấp `#tactical-minimap-panel` thành Khung La Bàn Chiến Thuật 4 hướng
 *      (`B · Đ · N · T`) xuyên thấu chuột (`pointer-events: none`) kèm nút thu gọn
 *      nhanh (`[Phím M]`), giữ nguyên 100% thuộc tính gốc của `#minimap-canvas`.
 *   5. Nâng cấp `#quest-overlay-box` với nút Thu gọn / Mở rộng tiện lợi (`[Phím J]`),
 *      tự động đồng bộ `aria-expanded` mọi lúc kể cả khi mã nguồn gốc gọi thẳng
 *      `classList.add('collapsed')` / `classList.remove('collapsed')`, kèm chấm
 *      báo hiệu quân lệnh mới (`data-quest-unread="true"`) khi thẻ đang thu gọn.
 *   6. Chuẩn hóa trạng thái A11y cho `#cd-overlay-1..4`, `#bachdang-guide-overlay`
 *      và làm giàu thông tin di sản tại sảnh khởi chiến `#lobby-3d-modal`.
 * ============================================================================
 */
(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // Khóa chống khởi tạo trùng lặp (Idempotent Singleton Guard)
  if (window.__DCLS_SA_BAN_3D_HUD_BOOTED__) {
    return;
  }
  window.__DCLS_SA_BAN_3D_HUD_BOOTED__ = true;

  var STORAGE_THEME_KEY = 'dcls_theme';
  var STORAGE_MINIMAP_FOLD_KEY = 'dcls-sb3d-minimap-collapsed';

  var SVG_ICONS = {
    chevronDown:
      '<svg class="dcls-quest-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M6 9l6 6 6-6"/>' +
      '</svg>',
    radarFold:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M18 15l-6-6-6 6"/>' +
      '</svg>',
    moonGold:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>' +
      '</svg>',
    scrollSun:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4.2"/>' +
      '<path d="M12 2.5v2.2M12 19.3v2.2M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2.5 12h2.2M19.3 12h2.2M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56"/>' +
      '</svg>'
  };

  var statSnapshot = Object.create(null);
  var statTimers = Object.create(null);
  var lastQuestDigest = '';
  var questBootReady = false;

  /**
   * Kiểm tra xem người dùng có đang nhập liệu trong trường biểu mẫu hoặc đang mở
   * hộp thoại hệ thống chặn phím hay không.
   */
  function isTypingOrModalLocked(event) {
    if (!event || event.defaultPrevented || event.repeat) {
      return true;
    }
    if (event.ctrlKey || event.altKey || event.metaKey) {
      return true;
    }
    var target = event.target;
    if (target && target.tagName) {
      var tag = target.tagName.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
        return true;
      }
    }
    var lobby = document.getElementById('lobby-3d-modal');
    if (lobby && !lobby.classList.contains('hidden')) {
      return true;
    }
    var guide = document.getElementById('bachdang-guide-overlay');
    if (guide && guide.classList.contains('open')) {
      return true;
    }
    var outcome = document.getElementById('bachdang-outcome-overlay');
    if (outcome && outcome.classList.contains('open')) {
      return true;
    }
    var mobileNotice = document.getElementById('mobile-compat-notice');
    if (mobileNotice && mobileNotice.classList.contains('is-open')) {
      return true;
    }
    var settingsDialog = document.getElementById('hg-settings');
    if (settingsDialog && settingsDialog.open) {
      return true;
    }
    var defeatDialog = document.getElementById('hg-defeat');
    if (defeatDialog && defeatDialog.open) {
      return true;
    }
    return false;
  }

  /**
   * Kiểm tra chế độ giảm chuyển động từ hệ điều hành hoặc cài đặt HistoryGame.
   */
  function prefersReducedMotion() {
    if (document.documentElement.classList.contains('hg-reduced-motion')) {
      return true;
    }
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  /* ==========================================================================
     1. KỶ LUẬT POINTER-EVENTS & CHUẨN HÓA THUỘC TÍNH NÚT HUD (T0737)
     ========================================================================== */
  function enforcePointerEventsDiscipline() {
    var uiLayer = document.querySelector('.ui-layer');
    if (uiLayer) {
      uiLayer.style.pointerEvents = 'none';
    }

    var passthroughIds = ['unit-labels-container', 'building-labels-container'];
    for (var i = 0; i < passthroughIds.length; i++) {
      var container = document.getElementById(passthroughIds[i]);
      if (container) {
        container.style.pointerEvents = 'none';
      }
    }

    var topRightCluster = document.querySelector('.tactical-cluster-top-right');
    if (topRightCluster) {
      topRightCluster.style.pointerEvents = 'none';
    }

    // Bổ sung `type="button"` cho các thẻ `<button>` thiếu thuộc tính `type` trong HUD & Sảnh
    var buttons = document.querySelectorAll('.ui-layer button:not([type]), #lobby-3d-modal button:not([type])');
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].setAttribute('type', 'button');
    }

    // Gắn class định danh cho nút Chuyển sang Bản 2D để đồng bộ sắc độ Sáng/Tối
    var switch2dLink = document.querySelector('.hud-tools-right > a.btn-hud-tool[href="sa-ban.html"]');
    if (switch2dLink) {
      switch2dLink.classList.add('dcls-btn-2d-switch');
    }
  }

  /* ==========================================================================
     2. ĐỒNG BỘ CHỦ ĐỀ SƠN MÀI HOÀNG KIM <-> TRÚC THƯ GIẤY ĐIỆP (T0736 & T0741)
     ========================================================================== */
  function getActiveTheme() {
    if (typeof window.getDclsTheme === 'function') {
      var globalTheme = window.getDclsTheme();
      if (globalTheme === 'truc-thu' || globalTheme === 'light') {
        return 'truc-thu';
      }
      if (globalTheme === 'dark' || globalTheme === 'muc-co') {
        return 'dark';
      }
    }
    var rootAttr = document.documentElement.getAttribute('data-theme');
    if (rootAttr === 'truc-thu' || rootAttr === 'light') {
      return 'truc-thu';
    }
    if (document.body && document.body.classList.contains('theme-truc-thu')) {
      return 'truc-thu';
    }
    return 'dark';
  }

  function applyHudTheme(theme, persist) {
    var normalized = (theme === 'truc-thu' || theme === 'light') ? 'truc-thu' : 'dark';

    if (persist && typeof window.setDclsTheme === 'function') {
      window.setDclsTheme(normalized);
      syncThemeToggleButton(normalized);
      return;
    }

    document.documentElement.setAttribute('data-theme', normalized);

    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', normalized === 'truc-thu');
      document.body.classList.toggle('theme-muc-co', normalized === 'dark');
    }

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_THEME_KEY, normalized);
      } catch (_) {
        /* Bỏ qua nếu trình duyệt chặn bộ nhớ cục bộ */
      }
    }

    syncThemeToggleButton(normalized);
  }

  function syncThemeToggleButton(currentTheme) {
    var btn = document.getElementById('dcls-sb3d-theme-toggle');
    if (!btn) {
      return;
    }
    var isLight = currentTheme === 'truc-thu';
    var iconWrap = btn.querySelector('.dcls-theme-icon-wrap');
    var labelWrap = btn.querySelector('.dcls-theme-label');

    if (iconWrap) {
      iconWrap.innerHTML = isLight ? SVG_ICONS.scrollSun : SVG_ICONS.moonGold;
    }
    if (labelWrap) {
      labelWrap.textContent = isLight ? 'Giao diện: Trúc Thư' : 'Giao diện: Sơn Mài';
    }
    btn.title = isLight
      ? 'Đang dùng chế độ Trúc Thư Giấy Điệp — Nhấn để đổi sang Sơn Mài Hoàng Kim'
      : 'Đang dùng chế độ Sơn Mài Hoàng Kim — Nhấn để đổi sang Trúc Thư Giấy Điệp';
  }

  function initThemeBridge() {
    var initialTheme = getActiveTheme();
    if (!document.documentElement.hasAttribute('data-theme')) {
      try {
        var saved = window.localStorage.getItem(STORAGE_THEME_KEY);
        if (saved === 'truc-thu' || saved === 'light' || saved === 'dark') {
          initialTheme = (saved === 'truc-thu' || saved === 'light') ? 'truc-thu' : 'dark';
        }
      } catch (_) {
        /* Giữ mặc định Sơn Mài Hoàng Kim */
      }
    }

    var toolsRight = document.querySelector('.top-hud .hud-tools-right');
    if (toolsRight && !document.getElementById('dcls-sb3d-theme-toggle')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'dcls-sb3d-theme-toggle';
      btn.className = 'btn-hud-tool dcls-sb3d-theme-btn';
      btn.setAttribute('data-allow-when-paused', '');
      btn.innerHTML =
        '<span class="dcls-theme-icon-wrap" aria-hidden="true"></span>' +
        '<span class="dcls-theme-label">Giao diện: Sơn Mài</span>';
      btn.addEventListener('click', function () {
        var next = getActiveTheme() === 'truc-thu' ? 'dark' : 'truc-thu';
        applyHudTheme(next, true);
      });

      var lobbyBtn = toolsRight.querySelector('button[onclick*="moSanhCho3D"]');
      if (lobbyBtn) {
        toolsRight.insertBefore(btn, lobbyBtn);
      } else {
        toolsRight.appendChild(btn);
      }
    }

    applyHudTheme(initialTheme, false);

    // Theo dõi nếu `theme-controller.js` hoặc thành phần khác đổi `data-theme` ở `:root`
    window.addEventListener('dcls-theme-change', function () {
      syncThemeToggleButton(getActiveTheme());
    });
    var rootObserver = new MutationObserver(function () {
      syncThemeToggleButton(getActiveTheme());
    });
    rootObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  /* ==========================================================================
     3. GIÁM SÁT CHỈ SỐ QUÂN CƠ `.stat-card-3d` CHỐNG NHẢY KHUNG (T0740)
     ========================================================================== */
  function parseVietnameseStatNumber(rawText) {
    if (!rawText) {
      return NaN;
    }
    var cleaned = String(rawText).replace(/[^\d-]/g, '');
    return cleaned ? Number(cleaned) : NaN;
  }

  function initStatsClusterTelemetry() {
    var statDefs = [
      { id: 'hud-val-army', invert: false },
      { id: 'hud-val-morale', invert: false },
      { id: 'hud-val-injured', invert: true }, // Thương binh tăng là cảnh báo đỏ
      { id: 'hud-val-treasury', invert: false },
      { id: 'hud-val-humanity', invert: false }
    ];

    function checkStatElement(def, allowPulse) {
      var el = document.getElementById(def.id);
      if (!el) {
        return;
      }
      var currentVal = parseVietnameseStatNumber(el.textContent);
      if (!Number.isFinite(currentVal)) {
        return;
      }
      var prevVal = statSnapshot[def.id];
      statSnapshot[def.id] = currentVal;

      if (!allowPulse || prevVal === undefined || prevVal === currentVal || prefersReducedMotion()) {
        return;
      }

      var card = el.closest('.stat-card-3d');
      if (!card) {
        return;
      }

      var improved = def.invert ? currentVal < prevVal : currentVal > prevVal;
      card.setAttribute('data-delta', improved ? 'up' : 'down');

      if (statTimers[def.id]) {
        window.clearTimeout(statTimers[def.id]);
      }
      statTimers[def.id] = window.setTimeout(function () {
        card.removeAttribute('data-delta');
        statTimers[def.id] = 0;
      }, 680);
    }

    for (var i = 0; i < statDefs.length; i++) {
      checkStatElement(statDefs[i], false);
    }

    var cluster = document.querySelector('.hud-stats-cluster');
    if (!cluster) {
      return;
    }

    var statsObserver = new MutationObserver(function () {
      for (var j = 0; j < statDefs.length; j++) {
        checkStatElement(statDefs[j], true);
      }
    });
    statsObserver.observe(cluster, {
      characterData: true,
      childList: true,
      subtree: true
    });
  }

  /* ==========================================================================
     4. KHUNG LA BÀN CHIẾN THUẬT `#tactical-minimap-panel` (T0744)
     ========================================================================== */
  function setMinimapCollapsed(collapsed, persist) {
    var panel = document.getElementById('tactical-minimap-panel');
    if (!panel) {
      return;
    }
    var isCollapsed = !!collapsed;
    panel.classList.toggle('dcls-minimap-collapsed', isCollapsed);

    var toggleBtn = panel.querySelector('.dcls-minimap-toggle-btn');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
      toggleBtn.title = isCollapsed
        ? 'Mở rộng Sa bàn Radar [Phím M]'
        : 'Thu gọn Sa bàn Radar [Phím M]';
    }

    if (persist) {
      try {
        window.sessionStorage.setItem(STORAGE_MINIMAP_FOLD_KEY, isCollapsed ? '1' : '0');
      } catch (_) {
        /* Không bắt buộc lưu nếu sessionStorage bị hạn chế */
      }
    }
  }

  function toggleMinimapPanel(event) {
    if (event) {
      event.stopPropagation();
    }
    var panel = document.getElementById('tactical-minimap-panel');
    if (!panel) {
      return;
    }
    var nextCollapsed = !panel.classList.contains('dcls-minimap-collapsed');
    setMinimapCollapsed(nextCollapsed, true);
  }

  function initMinimapCompassPanel() {
    var panel = document.getElementById('tactical-minimap-panel');
    var canvas = document.getElementById('minimap-canvas');
    if (!panel || !canvas) {
      return;
    }

    // 1. Gắn lớp khắc la bàn 4 hướng B · Đ · N · T với `pointer-events: none`
    if (!panel.querySelector('.dcls-minimap-compass-overlay')) {
      var compassOverlay = document.createElement('div');
      compassOverlay.className = 'dcls-minimap-compass-overlay';
      compassOverlay.setAttribute('aria-hidden', 'true');
      compassOverlay.innerHTML =
        '<span class="dcls-compass-cardinal dcls-compass-cardinal--n">B</span>' +
        '<span class="dcls-compass-cardinal dcls-compass-cardinal--e">Đ</span>' +
        '<span class="dcls-compass-cardinal dcls-compass-cardinal--s">N</span>' +
        '<span class="dcls-compass-cardinal dcls-compass-cardinal--w">T</span>';
      panel.insertBefore(compassOverlay, canvas.nextSibling);
    }

    // 2. Gắn nút thu gọn / mở rộng nhanh trên thanh tiêu đề `.minimap-header`
    var header = panel.querySelector('.minimap-header');
    if (header && !header.querySelector('.dcls-minimap-toggle-btn')) {
      var foldBtn = document.createElement('button');
      foldBtn.type = 'button';
      foldBtn.className = 'dcls-minimap-toggle-btn';
      foldBtn.setAttribute('data-allow-when-paused', '');
      foldBtn.setAttribute('aria-controls', 'minimap-canvas');
      foldBtn.setAttribute('aria-expanded', 'true');
      foldBtn.setAttribute('aria-label', 'Bản đồ Sa bàn Radar');
      foldBtn.title = 'Thu gọn Sa bàn Radar [Phím M]';
      foldBtn.innerHTML = SVG_ICONS.radarFold;
      foldBtn.addEventListener('click', toggleMinimapPanel);
      header.appendChild(foldBtn);
    }

    var savedFold = false;
    try {
      savedFold = window.sessionStorage.getItem(STORAGE_MINIMAP_FOLD_KEY) === '1';
    } catch (_) {
      savedFold = false;
    }
    setMinimapCollapsed(savedFold, false);
  }

  /* ==========================================================================
     5. CẨM NANG NHIỆM VỤ QUÂN CƠ `#quest-overlay-box` (T0745–T0747)
     Đồng bộ 100% trạng thái thu gọn / mở rộng dù người chơi bấm nút hay mã
     nguồn gốc gọi trực tiếp `classList.add('collapsed')` / `remove('collapsed')`.
     ========================================================================== */
  function syncQuestOverlayState() {
    var box = document.getElementById('quest-overlay-box');
    if (!box) {
      return;
    }
    var isCollapsed = box.classList.contains('collapsed');
    box.setAttribute('data-quest-state', isCollapsed ? 'collapsed' : 'expanded');

    if (!isCollapsed && box.hasAttribute('data-quest-unread')) {
      box.removeAttribute('data-quest-unread');
    }

    var titleEl = document.getElementById('quest-header-title');
    if (titleEl) {
      var cleanTitle = (titleEl.textContent || 'NHIỆM VỤ QUÂN CƠ').replace(/\s*\[\+\]\s*$/, '').trim();
      if (titleEl.textContent !== cleanTitle) {
        titleEl.textContent = cleanTitle || 'NHIỆM VỤ QUÂN CƠ';
      }
    }

    var btn = document.getElementById('btn-quest-toggle');
    if (btn) {
      btn.setAttribute('type', 'button');
      btn.setAttribute('data-allow-when-paused', '');
      btn.setAttribute('aria-controls', 'quest-body-collapse');
      btn.setAttribute('aria-label', 'Bảng Nhiệm vụ Quân cơ');
      btn.setAttribute('aria-expanded', String(!isCollapsed));
      btn.title = isCollapsed
        ? 'Mở rộng Nhiệm vụ Quân cơ [Phím J]'
        : 'Thu gọn Nhiệm vụ Quân cơ [Phím J]';
      btn.innerHTML =
        '<span class="dcls-quest-toggle-lbl" aria-hidden="true">' +
        (isCollapsed ? 'Mở rộng' : 'Thu gọn') +
        '</span>' +
        SVG_ICONS.chevronDown;
    }
  }

  function triggerQuestToggle(event) {
    if (event) {
      event.stopPropagation();
    }
    var box = document.getElementById('quest-overlay-box');
    if (!box) {
      return;
    }
    if (typeof window.toggleQuestOverlay === 'function') {
      window.toggleQuestOverlay(event);
    } else {
      box.classList.toggle('collapsed');
    }
    syncQuestOverlayState();
  }

  function initQuestOverlayController() {
    var box = document.getElementById('quest-overlay-box');
    if (!box) {
      return;
    }

    var headerRow = box.querySelector('.quest-header-row');
    if (headerRow) {
      headerRow.setAttribute('data-allow-when-paused', '');
    }

    // Chấm vàng báo hiệu chỉ thị mới khi thẻ nhiệm vụ đang thu gọn
    var questTag = box.querySelector('.quest-tag');
    if (questTag && !questTag.querySelector('.dcls-quest-unread-dot')) {
      var unreadDot = document.createElement('span');
      unreadDot.className = 'dcls-quest-unread-dot';
      unreadDot.setAttribute('aria-hidden', 'true');
      questTag.appendChild(unreadDot);
    }

    var instructionEl = document.getElementById('hud-quest-instruction');
    if (instructionEl) {
      lastQuestDigest = (instructionEl.textContent || '').trim();
      var instructionObserver = new MutationObserver(function () {
        var nextDigest = (instructionEl.textContent || '').trim();
        if (!nextDigest || nextDigest === lastQuestDigest) {
          return;
        }
        lastQuestDigest = nextDigest;
        if (questBootReady && box.classList.contains('collapsed')) {
          box.setAttribute('data-quest-unread', 'true');
        }
      });
      instructionObserver.observe(instructionEl, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    syncQuestOverlayState();

    var classObserver = new MutationObserver(function () {
      syncQuestOverlayState();
    });
    classObserver.observe(box, {
      attributes: true,
      attributeFilter: ['class']
    });

    window.setTimeout(function () {
      questBootReady = true;
    }, 450);
  }

  /* ==========================================================================
     6. TUYỆT KỸ `#cd-overlay-1..4`, HƯỚNG DẪN BẠCH ĐẰNG & SẢNH KHỞI CHIẾN (T0748–T0754)
     ========================================================================== */
  function initSkillsCooldownA11y() {
    function syncSkillBtn(index) {
      var btn = document.getElementById('btn-skill-' + index);
      var cd = document.getElementById('cd-overlay-' + index);
      if (!btn) {
        return;
      }
      var onCd = btn.classList.contains('on-cd');
      btn.setAttribute('aria-disabled', onCd ? 'true' : 'false');
      if (cd) {
        cd.setAttribute('aria-hidden', 'true');
      }
    }

    for (var i = 1; i <= 4; i++) {
      (function (idx) {
        var btn = document.getElementById('btn-skill-' + idx);
        if (!btn) {
          return;
        }
        syncSkillBtn(idx);
        var obs = new MutationObserver(function () {
          syncSkillBtn(idx);
        });
        obs.observe(btn, { attributes: true, attributeFilter: ['class'] });
      })(i);
    }
  }

  function initGuideOverlaySync() {
    var guide = document.getElementById('bachdang-guide-overlay');
    if (!guide) {
      return;
    }

    function syncGuideState() {
      var isOpen = guide.classList.contains('open');
      guide.setAttribute('aria-hidden', String(!isOpen));
      if (isOpen) {
        var continueBtn = guide.querySelector('.battle-guide-continue');
        if (continueBtn && document.activeElement !== continueBtn) {
          window.requestAnimationFrame(function () {
            if (guide.classList.contains('open')) {
              continueBtn.focus({ preventScroll: true });
            }
          });
        }
      }
    }

    syncGuideState();
    var obs = new MutationObserver(syncGuideState);
    obs.observe(guide, { attributes: true, attributeFilter: ['class'] });
  }

  function initLobby3dModalPolish() {
    var lobby = document.getElementById('lobby-3d-modal');
    if (!lobby) {
      return;
    }

    // Bổ sung thông tin niên đại - chủ tướng - địa thế tinh tế vào 2 thẻ chiến dịch
    var cards = lobby.querySelectorAll('.campaign-cards-grid .campaign-card');
    var campaignMeta = [
      ['Năm 938', 'Ngô Quyền', 'Thủy triều & Bãi cọc sắt'],
      ['Năm 1077', 'Lý Thường Kiệt', 'Chiến lũy Sông Như Nguyệt']
    ];

    for (var i = 0; i < cards.length && i < campaignMeta.length; i++) {
      var card = cards[i];
      var title = card.querySelector('.card-title');
      if (title && !card.querySelector('.dcls-campaign-meta-row')) {
        var metaRow = document.createElement('div');
        metaRow.className = 'dcls-campaign-meta-row';
        var chips = campaignMeta[i];
        for (var c = 0; c < chips.length; c++) {
          var chip = document.createElement('span');
          chip.className = 'dcls-campaign-meta-chip';
          chip.textContent = chips[c];
          metaRow.appendChild(chip);
        }
        title.insertAdjacentElement('afterend', metaRow);
      }
    }

    function syncLobbyVisibility() {
      var isHidden = lobby.classList.contains('hidden');
      lobby.setAttribute('aria-hidden', String(isHidden));
      if ('inert' in lobby) {
        lobby.inert = isHidden;
      }
    }

    syncLobbyVisibility();
    var lobbyObserver = new MutationObserver(syncLobbyVisibility);
    lobbyObserver.observe(lobby, { attributes: true, attributeFilter: ['class'] });
  }

  /* ==========================================================================
     7. PHÍM TẮT TIỆN ÍCH KHÔNG XUNG ĐỘT (`KeyJ` & `KeyM`) — T0747
     Không chạm vào WASD, Mũi tên, E, Space, C, Q, Z, X, V, F, R, T, P, 1..4!
     ========================================================================== */
  function initHudHotkeys() {
    window.addEventListener('keydown', function (event) {
      if (isTypingOrModalLocked(event)) {
        return;
      }

      if (event.code === 'KeyJ') {
        var questBox = document.getElementById('quest-overlay-box');
        if (questBox && window.getComputedStyle(questBox).display !== 'none') {
          event.preventDefault();
          triggerQuestToggle(null);
        }
      } else if (event.code === 'KeyM') {
        var minimapPanel = document.getElementById('tactical-minimap-panel');
        if (minimapPanel && window.getComputedStyle(minimapPanel).display !== 'none') {
          event.preventDefault();
          toggleMinimapPanel(null);
        }
      }
    });
  }

  /* ==========================================================================
     8. KHỞI CHẠY & XUẤT API ĐIỀU PHỐI CHO LEAD-04 (T0756)
     ========================================================================== */
  function bootSaBan3dHud() {
    enforcePointerEventsDiscipline();
    initThemeBridge();
    initStatsClusterTelemetry();
    initMinimapCompassPanel();
    initQuestOverlayController();
    initSkillsCooldownA11y();
    initGuideOverlaySync();
    initLobby3dModalPolish();
    initHudHotkeys();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSaBan3dHud, { once: true });
  } else {
    bootSaBan3dHud();
  }

  window.DclsSaBan3dHud = {
    agentId: 'A36',
    taskRange: 'T0736-T0756',
    syncAll: function () {
      enforcePointerEventsDiscipline();
      syncQuestOverlayState();
      syncThemeToggleButton(getActiveTheme());
    },
    toggleQuest: triggerQuestToggle,
    toggleMinimap: toggleMinimapPanel,
    setTheme: function (theme) {
      applyHudTheme(theme, true);
    },
    getTheme: getActiveTheme
  };
})(window, document);
