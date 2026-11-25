/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — SẢNH GAME & SA BÀN CAMPAIGN HUB CONTROLLER
 * File        : ui-pages/sanh-game-hub.js
 * Agent ID    : A31 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Mục Chính   : 4 (Quản lý bởi Tổng Công Trình Sư LEAD-04)
 * Task Range  : T0631-T0651
 * Chức năng   :
 *   1. [T0631-T0633] Đồng bộ tức thời chế độ kép Sơn Mài Hoàng Kim (dark) &
 *      Trúc Thư Giấy Điệp (truc-thu), nạp phông chữ chuẩn (Playfair Display,
 *      Be Vietnam Pro, JetBrains Mono) không gây nhấp nháy giao diện.
 *   2. [T0634-T0636] Nâng cấp .game-header 52px kính mờ: bổ sung nút Tìm nhanh
 *      Ctrl+K (.dcls-cmd-trigger) và nút Đổi giao diện (.btn-theme-toggle) đồng bộ
 *      100% với ui-system/app-shell.js, bảo toàn #btn-toggle-music & liên kết gốc.
 *   3. [T0637-T0640] Tinh chỉnh thẻ .lobby-card chuẩn AAA (Total War: Three
 *      Kingdoms style): gắn dải ấn chương đỉnh thẻ, 4 góc chạm khắc Hồi Văn Đông Sơn
 *      SVG sắc nét, phím Enter khởi chiến & gợi ý danh xưng Chủ tướng lịch sử.
 *   4. [T0641-T0644] Bổ sung dải chuyển đổi nhanh 6 chiến dịch trong hệ sinh thái
 *      Sa Bàn (#sgh-campaign-switcher) ngay tại sảnh chờ, hỗ trợ phím mũi tên
 *      và điều hướng mượt qua window.SiteMusic.navigateTo.
 *   5. [T0645-T0648] Nâng cấp #game-screen: gắn phím cơ khắc đồng [1]..[9] và
 *      thẻ biến thiên tài nguyên (tabular-nums) cho .vn-choice-btn & .postwar-card;
 *      hỗ trợ bàn phím [1]..[9] hạ quyết sách, [Space]/[Enter] đọc hội thoại.
 *   6. [T0649-T0651] Đồng bộ 3 hộp thoại #modal-leaderboard, #modal-inventory,
 *      #modal-item-reward: chuẩn hóa WAI-ARIA dialog, bẫy focus Tab, phím Esc,
 *      thanh tổng quan kỷ lục BXH, tiến độ sưu tầm & bộ lọc túi bảo vật.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_SANH_GAME_HUB_READY__) return;
  window.__DCLS_SANH_GAME_HUB_READY__ = true;

  var THEME_STORAGE_KEY = 'dcls_theme';
  var COMMANDER_STORAGE_KEY = 'tenNguoiDung';
  var GOOGLE_FONTS_HREF =
    'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&display=swap';

  var isMacPlatform = false;
  try {
    var plat =
      (navigator.userAgentData && navigator.userAgentData.platform) ||
      navigator.platform ||
      navigator.userAgent ||
      '';
    isMacPlatform = /Mac|iPhone|iPad|iPod/i.test(plat);
  } catch (_) {}
  var CMD_SHORTCUT_LABEL = isMacPlatform ? '⌘K' : 'Ctrl K';

  /* ------------------------------------------------------------------------
     DANH MỤC 6 CHIẾN DỊCH TRONG HỆ SINH THÁI SA BÀN ĐẠI VIỆT
     ------------------------------------------------------------------------ */
  var SA_BAN_CAMPAIGNS = [
    {
      id: 'sanh-game',
      href: 'sanh-game.html',
      era: '1077',
      badge: 'Đang mở',
      name: 'Sảnh Như Nguyệt · Cốt Truyện',
      desc: 'Nhập vai quyết sách nhân đạo & tái thiết hậu chiến',
      isCurrent: true
    },
    {
      id: 'sa-ban-2d',
      href: 'sa-ban.html',
      era: '938–1288',
      badge: 'Chiến thuật 2D',
      name: 'Sa Bàn Chiến Thuật 2D',
      desc: 'Điều binh khiển tướng, cắm cọc ngầm & con nước triều',
      isCurrent: false
    },
    {
      id: 'sa-ban-nhu-nguyet',
      href: 'sa-ban-nhu-nguyet.html',
      era: '1077',
      badge: 'Sa bàn 5 ải',
      name: 'Phòng Tuyến Sông Như Nguyệt',
      desc: 'Đắp lũy tre bờ Nam & hào khí Nam Quốc Sơn Hà',
      isCurrent: false
    },
    {
      id: 'tran-do-nhap-vai',
      href: 'tran-do-nhap-vai.html',
      era: '938',
      badge: 'Hành động 2D',
      name: 'Trận Đồ Nhập Vai Bạch Đằng',
      desc: 'Trọn vẹn 3 hồi: Doanh trại – Thủy chiến – Bình minh',
      isCurrent: false
    },
    {
      id: 'sa-ban-3d',
      href: 'sa-ban-3d.html',
      era: '938',
      badge: 'WebGL 3D',
      name: 'Sa Bàn 3D Bạch Đằng Giang',
      desc: 'Không gian thủy chiến 3D toàn cảnh & cổ vật lịch sử',
      isCurrent: false
    },
    {
      id: 'bach-dang-938',
      href: 'game-bach-dang-938/index.html',
      era: '938',
      badge: '3D Thế hệ mới',
      name: 'Bạch Đằng 938 (Bản Mới)',
      desc: 'Góc nhìn dòng sông & đồng đội chiến dịch mới',
      isCurrent: false
    }
  ];

  /* Danh xưng Chủ tướng gợi ý nhanh (tất cả <= 25 ký tự khớp maxlength="25") */
  var COMMANDER_PRESETS = [
    'Thái úy Lý Thường Kiệt',
    'Tướng quân Tôn Đản',
    'Thủy sư Lý Kế Nguyên',
    'Hoài Văn Hầu Quốc Toản'
  ];

  /* ------------------------------------------------------------------------
     BIỂU TƯỢNG VECTOR ĐÔNG SƠN / HỒI VĂN SẮC NÉT
     ------------------------------------------------------------------------ */
  var SVG_CORNER_HOIVAN =
    '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true" focusable="false">' +
    '<path d="M2 34V6C2 3.79 3.79 2 6 2H34" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M7 26V9.5C7 8.12 8.12 7 9.5 7H26" stroke="currentColor" stroke-width="1.25" stroke-opacity="0.78" stroke-linecap="round"/>' +
    '<rect x="6.5" y="6.5" width="5.5" height="5.5" stroke="currentColor" stroke-width="1.25" fill="currentColor" fill-opacity="0.18"/>' +
    '<path d="M16 7V11H12" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M7 16H11V12" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  var SVG_SEARCH =
    '<svg class="sgh-inline-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="11" cy="11" r="7"></circle>' +
    '<path d="m20 20-3.6-3.6"></path>' +
    '</svg>';

  var SVG_COMPASS_MAP =
    '<svg class="sgh-inline-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon>' +
    '<line x1="9" y1="3" x2="9" y2="18"></line>' +
    '<line x1="15" y1="6" x2="15" y2="21"></line>' +
    '</svg>';

  var SVG_SUN_DONGSON =
    '<svg class="sgh-inline-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none"/>' +
    '<circle cx="12" cy="12" r="6.3" stroke="currentColor" stroke-width="1.5"/>' +
    '<path d="M12 1.8L13.3 5.2H10.7L12 1.8ZM12 22.2L10.7 18.8H13.3L12 22.2ZM1.8 12L5.2 10.7V13.3L1.8 12ZM22.2 12L18.8 13.3V10.7L22.2 12ZM4.8 4.8L8.1 6.3L6.3 8.1L4.8 4.8ZM19.2 19.2L15.9 17.7L17.7 15.9L19.2 19.2ZM19.2 4.8L17.7 8.1L15.9 6.3L19.2 4.8ZM4.8 19.2L6.3 15.9L8.1 17.7L4.8 19.2Z" fill="currentColor" stroke="none"/>' +
    '</svg>';

  var SVG_MOON_LACQUER =
    '<svg class="sgh-inline-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
    '<path d="M20.35 14.45A8.4 8.4 0 0 1 9.55 3.65a8.45 8.45 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" fill="currentColor" fill-opacity="0.16"/>' +
    '<path d="M17.6 3.6L18.25 5.35L20 6L18.25 6.65L17.6 8.4L16.95 6.65L15.2 6L16.95 5.35L17.6 3.6Z" fill="currentColor" stroke="none"/>' +
    '</svg>';

  var state = {
    inventoryFilter: 'all',
    lastModalTrigger: null,
    activeModalId: null
  };

  /* ------------------------------------------------------------------------
     1. KHỞI TẠO ĐỊNH DANH TRANG, PHÔNG CHỮ & GIAO DIỆN SÁNG/TỐI (T0631–T0633)
     ------------------------------------------------------------------------ */
  function normalizeTheme(raw) {
    return raw === 'truc-thu' || raw === 'light' ? 'truc-thu' : 'dark';
  }

  function getCurrentTheme() {
    var attr = document.documentElement.getAttribute('data-theme') || '';
    var bodyLight = !!(document.body && document.body.classList.contains('theme-truc-thu'));
    return attr === 'truc-thu' || attr === 'light' || bodyLight ? 'truc-thu' : 'dark';
  }

  function applyTheme(theme, persist) {
    var normalized = normalizeTheme(theme);
    var isLight = normalized === 'truc-thu';
    document.documentElement.setAttribute('data-theme', normalized);
    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', isLight);
      document.body.classList.toggle('theme-muc-co', !isLight);
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, normalized);
      } catch (_) {}
      try {
        window.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: normalized } }));
      } catch (_) {}
    }
    syncThemeToggleButton();
  }

  function hydrateEarlyThemeAndPage() {
    try {
      var pathname = String((window.location && window.location.pathname) || '').toLowerCase();
      if (pathname.indexOf('sanh-game') !== -1 || document.getElementById('lobby-screen')) {
        document.documentElement.setAttribute('data-dcls-page', 'sanh-game');
      }
      var storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (storedTheme) {
        var norm = normalizeTheme(storedTheme);
        document.documentElement.setAttribute('data-theme', norm);
      } else if (!document.documentElement.hasAttribute('data-theme')) {
        document.documentElement.setAttribute('data-theme', 'dark');
      }
    } catch (_) {}
  }

  function ensureGoogleFonts() {
    if (!document.head) return;
    var links = document.head.querySelectorAll('link[rel="stylesheet"]');
    for (var i = 0; i < links.length; i += 1) {
      var href = links[i].getAttribute('href') || '';
      if (href.indexOf('Playfair+Display') !== -1 && href.indexOf('Be+Vietnam+Pro') !== -1) {
        return;
      }
    }
    var fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = GOOGLE_FONTS_HREF;
    document.head.appendChild(fontLink);
  }

  hydrateEarlyThemeAndPage();

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function navigateCampaign(href, event) {
    if (!href) return;
    try {
      if (
        window.SiteMusic &&
        typeof window.SiteMusic.navigateTo === 'function' &&
        window.location.protocol !== 'file:' &&
        (!event || (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0))
      ) {
        if (event) event.preventDefault();
        var fullUrl = new URL(href, window.location.href).href;
        window.SiteMusic.navigateTo(fullUrl);
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     2. NÂNG CẤP .game-header 52PX KÍNH MỜ (T0634–T0636)
     ------------------------------------------------------------------------ */
  function syncThemeToggleButton() {
    var btn = document.getElementById('sgh-theme-toggle');
    if (!btn) return;
    var isLight = getCurrentTheme() === 'truc-thu';
    var nextLabel = isLight ? 'Sơn Mài' : 'Trúc Thư';
    var ariaTitle = isLight
      ? 'Đang dùng giao diện Trúc Thư Sáng — Nhấn để chuyển sang Sơn Mài Tối'
      : 'Đang dùng giao diện Sơn Mài Tối — Nhấn để chuyển sang Trúc Thư Sáng';

    btn.setAttribute('aria-label', ariaTitle);
    btn.setAttribute('title', ariaTitle);
    btn.innerHTML =
      (isLight ? SVG_MOON_LACQUER : SVG_SUN_DONGSON) +
      '<span class="sgh-header-pill__text-desktop">' + nextLabel + '</span>';
  }

  function triggerCommandPaletteOrCampaigns() {
    var paletteDialog = document.querySelector('dialog.dcls-cmd-palette');
    if (paletteDialog && typeof paletteDialog.showModal === 'function') {
      try {
        var evt = new KeyboardEvent('keydown', {
          key: 'k',
          code: 'KeyK',
          ctrlKey: !isMacPlatform,
          metaKey: isMacPlatform,
          bubbles: true,
          cancelable: true
        });
        document.dispatchEvent(evt);
        return;
      } catch (_) {}
    }

    var switcher = document.getElementById('sgh-campaign-switcher');
    var lobbyScreen = document.getElementById('lobby-screen');
    if (switcher && lobbyScreen && !lobbyScreen.classList.contains('hidden')) {
      switcher.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      var firstLink = switcher.querySelector('.sgh-campaign-item');
      if (firstLink) firstLink.focus();
    }
  }

  function enhanceGameHeader() {
    var actions = document.querySelector('.game-header__actions');
    if (!actions) return;

    var musicBtn = document.getElementById('btn-toggle-music');
    if (musicBtn && !musicBtn.getAttribute('type')) {
      musicBtn.setAttribute('type', 'button');
    }

    if (!actions.querySelector('.dcls-cmd-trigger')) {
      var cmdBtn = document.createElement('button');
      cmdBtn.type = 'button';
      cmdBtn.id = 'sgh-cmd-trigger';
      cmdBtn.className = 'sgh-header-pill dcls-cmd-trigger';
      cmdBtn.setAttribute('aria-label', 'Tìm kiếm nhanh hoặc chuyển chiến dịch (' + CMD_SHORTCUT_LABEL + ')');
      cmdBtn.setAttribute('title', 'Bảng lệnh tìm kiếm nhanh (' + CMD_SHORTCUT_LABEL + ')');
      cmdBtn.innerHTML =
        SVG_SEARCH +
        '<span class="sgh-header-pill__text-desktop">Tìm nhanh</span>' +
        '<kbd class="sgh-header-pill__kbd">' + CMD_SHORTCUT_LABEL + '</kbd>';
      cmdBtn.addEventListener('click', function (e) {
        if (document.querySelector('dialog.dcls-cmd-palette')) {
          return; // Để app-shell.js xử lý trực tiếp trên .dcls-cmd-trigger
        }
        e.preventDefault();
        triggerCommandPaletteOrCampaigns();
      });
      actions.insertBefore(cmdBtn, actions.firstChild);
    }

    if (!document.getElementById('sgh-theme-toggle') && !actions.querySelector('.btn-theme-toggle')) {
      var themeBtn = document.createElement('button');
      themeBtn.type = 'button';
      themeBtn.id = 'sgh-theme-toggle';
      themeBtn.className = 'sgh-header-pill btn-theme-toggle';
      themeBtn.addEventListener('click', function () {
        var next = getCurrentTheme() === 'truc-thu' ? 'dark' : 'truc-thu';
        applyTheme(next, true);
      });
      if (musicBtn && musicBtn.parentNode === actions) {
        actions.insertBefore(themeBtn, musicBtn);
      } else {
        actions.appendChild(themeBtn);
      }
      syncThemeToggleButton();
    }
  }

  /* ------------------------------------------------------------------------
     3. THẺ .lobby-card TOTAL WAR AAA & CHUYỂN NHANH SA BÀN (T0637–T0644)
     ------------------------------------------------------------------------ */
  function enhanceLobbyCard() {
    var lobbyCard = document.querySelector('#lobby-screen .lobby-card');
    if (!lobbyCard) return;

    /* 3.1. Gắn dải ấn chương đỉnh thẻ & 4 góc chạm khắc Hồi Văn Đông Sơn */
    if (!lobbyCard.classList.contains('sgh-has-corners')) {
      lobbyCard.classList.add('sgh-has-corners');

      var crestLine = document.createElement('span');
      crestLine.className = 'sgh-card-crest-line';
      crestLine.setAttribute('aria-hidden', 'true');
      lobbyCard.insertBefore(crestLine, lobbyCard.firstChild);

      var positions = ['tl', 'tr', 'bl', 'br'];
      for (var i = 0; i < positions.length; i += 1) {
        var corner = document.createElement('span');
        corner.className = 'sgh-corner-ornament sgh-corner-ornament--' + positions[i];
        corner.setAttribute('aria-hidden', 'true');
        corner.innerHTML = SVG_CORNER_HOIVAN;
        lobbyCard.appendChild(corner);
      }
    }

    /* 3.2. Đảm bảo các nút trong sảnh chờ có type="button" chuẩn xác */
    var lobbyButtons = lobbyCard.querySelectorAll('button:not([type])');
    for (var b = 0; b < lobbyButtons.length; b += 1) {
      lobbyButtons[b].setAttribute('type', 'button');
    }

    /* 3.3. Gợi ý nhanh Danh xưng Danh tướng & phím Enter khởi chiến */
    var inputCommander = document.getElementById('input-commander-name');
    var inputGroup = lobbyCard.querySelector('.lobby-input-group');
    if (inputCommander && inputGroup && !document.getElementById('sgh-commander-presets')) {
      inputCommander.setAttribute('autocomplete', 'off');

      var presetsWrap = document.createElement('div');
      presetsWrap.className = 'sgh-commander-presets';
      presetsWrap.id = 'sgh-commander-presets';
      presetsWrap.setAttribute('role', 'group');
      presetsWrap.setAttribute('aria-label', 'Gợi ý danh xưng danh tướng');

      var lbl = document.createElement('span');
      lbl.className = 'sgh-commander-presets__label';
      lbl.textContent = 'Chọn nhanh:';
      presetsWrap.appendChild(lbl);

      function refreshPresetSelection() {
        var currentVal = (inputCommander.value || '').trim();
        var chips = presetsWrap.querySelectorAll('.sgh-preset-chip');
        for (var c = 0; c < chips.length; c += 1) {
          var matched = chips[c].getAttribute('data-commander') === currentVal;
          chips[c].classList.toggle('is-selected', matched);
        }
      }

      COMMANDER_PRESETS.forEach(function (name) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'sgh-preset-chip';
        chip.setAttribute('data-commander', name);
        chip.textContent = name;
        chip.addEventListener('click', function () {
          inputCommander.value = name;
          try {
            localStorage.setItem(COMMANDER_STORAGE_KEY, name);
          } catch (_) {}
          refreshPresetSelection();
          inputCommander.focus();
        });
        presetsWrap.appendChild(chip);
      });

      inputCommander.addEventListener('input', refreshPresetSelection);
      inputCommander.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          if (typeof window.batDauChienDich === 'function') {
            window.batDauChienDich();
          }
        }
      });

      inputGroup.appendChild(presetsWrap);
      setTimeout(refreshPresetSelection, 60);
    }

    /* 3.4. Dải chuyển đổi nhanh 6 chiến dịch thuộc Hệ sinh thái Sa Bàn */
    if (!document.getElementById('sgh-campaign-switcher')) {
      var switcher = document.createElement('nav');
      switcher.id = 'sgh-campaign-switcher';
      switcher.className = 'sgh-campaign-switcher';
      switcher.setAttribute('aria-label', 'Chuyển đổi nhanh chiến dịch trong hệ sinh thái Sa Bàn');

      var html =
        '<div class="sgh-campaign-switcher__head">' +
          '<span class="sgh-campaign-switcher__title">' +
            SVG_COMPASS_MAP +
            '<span>Hệ Sinh Thái Sa Bàn Đại Việt — Chuyển Nhanh Chiến Dịch</span>' +
          '</span>' +
          '<span class="sgh-campaign-switcher__meta">' + SA_BAN_CAMPAIGNS.length + ' Chiến dịch</span>' +
        '</div>' +
        '<div class="sgh-campaign-rail" id="sgh-campaign-rail">';

      SA_BAN_CAMPAIGNS.forEach(function (camp) {
        var activeCls = camp.isCurrent ? ' is-current' : '';
        var ariaCurrent = camp.isCurrent ? ' aria-current="page"' : '';
        html +=
          '<a href="' + escapeHtml(camp.href) + '" class="sgh-campaign-item' + activeCls + '"' + ariaCurrent + ' data-campaign-id="' + escapeHtml(camp.id) + '">' +
            '<span class="sgh-campaign-item__top">' +
              '<span class="sgh-campaign-item__era">Năm ' + escapeHtml(camp.era) + '</span>' +
              '<span class="sgh-campaign-item__badge">' + escapeHtml(camp.badge) + '</span>' +
            '</span>' +
            '<span class="sgh-campaign-item__name">' + escapeHtml(camp.name) + '</span>' +
            '<span class="sgh-campaign-item__desc">' + escapeHtml(camp.desc) + '</span>' +
          '</a>';
      });

      html += '</div>';
      switcher.innerHTML = html;

      switcher.addEventListener('click', function (e) {
        var link = e.target.closest('a.sgh-campaign-item');
        if (!link) return;
        if (link.classList.contains('is-current')) {
          e.preventDefault();
          var inputEl = document.getElementById('input-commander-name');
          if (inputEl) inputEl.focus();
          return;
        }
        navigateCampaign(link.getAttribute('href'), e);
      });

      /* Điều hướng phím mũi tên giữa 6 thẻ chiến dịch */
      switcher.addEventListener('keydown', function (e) {
        var items = Array.prototype.slice.call(switcher.querySelectorAll('.sgh-campaign-item'));
        var idx = items.indexOf(document.activeElement);
        if (idx === -1) return;

        var nextIdx = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          nextIdx = (idx + 1) % items.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          nextIdx = (idx - 1 + items.length) % items.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = items.length - 1;
        }

        if (nextIdx !== -1 && items[nextIdx]) {
          e.preventDefault();
          items[nextIdx].focus();
        }
      });

      lobbyCard.appendChild(switcher);
    }
  }

  /* ------------------------------------------------------------------------
     4. NÂNG CẤP #game-screen, THẺ QUYẾT SÁCH SỐ & BÀN PHÍM (T0645–T0648)
     ------------------------------------------------------------------------ */
  function classifyDeltaSegment(seg) {
    var clean = seg.replace(/^[✦❖•\s]+/, '').trim();
    if (!clean) return null;

    var lower = clean.toLowerCase();
    var tone = 'neutral';

    if (lower.indexOf('ngân khố') !== -1) {
      tone = clean.indexOf('-') !== -1 ? 'cost' : 'neutral';
    } else if (lower.indexOf('thương binh') !== -1) {
      if (clean.indexOf('-') !== -1 || lower.indexOf('chữa') !== -1 || /\b0\b/.test(clean)) {
        tone = 'positive';
      } else if (clean.indexOf('+') !== -1) {
        tone = 'negative';
      }
    } else if (lower.indexOf('nhân đạo') !== -1) {
      tone = clean.indexOf('-') !== -1 ? 'negative' : 'positive';
    } else if (lower.indexOf('binh lực') !== -1 || lower.indexOf('quân lực') !== -1 || lower.indexOf('cứu') !== -1 || lower.indexOf('chấm dứt') !== -1) {
      tone = clean.indexOf('-') !== -1 ? 'negative' : 'positive';
    }

    return { text: clean, tone: tone };
  }

  function decorateChoiceButtons() {
    var choicesList = document.getElementById('vn-choices-list');
    if (!choicesList) return;

    var buttons = choicesList.querySelectorAll('.vn-choice-btn');
    for (var i = 0; i < buttons.length; i += 1) {
      var btn = buttons[i];
      if (btn.getAttribute('data-sgh-enhanced') === 'true') continue;

      var keyNum = String(i + 1);
      btn.type = 'button';
      btn.setAttribute('data-sgh-enhanced', 'true');
      btn.setAttribute('data-choice-key', keyNum);
      btn.setAttribute('aria-keyshortcuts', keyNum);

      var labelEl = btn.querySelector('.vn-choice-label');
      var hintEl = btn.querySelector('.vn-choice-hint');
      var spans = btn.querySelectorAll(':scope > span');
      var descText = '';
      for (var s = 0; s < spans.length; s += 1) {
        if (spans[s] !== labelEl && spans[s] !== hintEl) {
          descText = spans[s].textContent || '';
          break;
        }
      }

      var labelText = labelEl ? labelEl.textContent : 'QUYẾT SÁCH ' + keyNum;
      var hintText = hintEl ? hintEl.textContent : '';
      var rawSegments = hintText.replace(/^[✦❖\s]+/, '').split('|');
      var pillsHtml = '';

      for (var r = 0; r < rawSegments.length; r += 1) {
        var parsed = classifyDeltaSegment(rawSegments[r]);
        if (parsed) {
          var modClass = parsed.tone !== 'neutral' ? ' sgh-delta-pill--' + parsed.tone : '';
          pillsHtml += '<span class="sgh-delta-pill' + modClass + '">' + escapeHtml(parsed.text) + '</span>';
        }
      }

      btn.innerHTML =
        '<kbd class="sgh-choice-key" aria-hidden="true">' + keyNum + '</kbd>' +
        '<span class="sgh-choice-body">' +
          '<span class="vn-choice-label">' + escapeHtml(labelText) + '</span>' +
          (descText ? '<span class="sgh-choice-desc">' + escapeHtml(descText) + '</span>' : '') +
          (pillsHtml
            ? '<span class="sgh-delta-pills" aria-label="Hệ quả quyết sách">' + pillsHtml + '</span>'
            : '<span class="vn-choice-hint">' + escapeHtml(hintText) + '</span>') +
        '</span>';
    }
  }

  function decoratePostwarCards() {
    var grid = document.getElementById('postwar-grid');
    if (!grid) return;

    var cards = grid.querySelectorAll('.postwar-card');
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      if (card.getAttribute('data-sgh-enhanced') === 'true') continue;
      card.setAttribute('data-sgh-enhanced', 'true');

      var keyNum = String(i + 1);
      var btn = card.querySelector('.postwar-card__btn');
      if (btn) {
        btn.type = 'button';
        if (!btn.disabled) {
          btn.setAttribute('aria-keyshortcuts', keyNum);
        }
      }

      if (!card.querySelector('.sgh-postwar-key-badge')) {
        var badge = document.createElement('kbd');
        badge.className = 'sgh-postwar-key-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = keyNum;
        card.appendChild(badge);
      }
    }
  }

  function enhanceInGameControls() {
    /* Hộp túi đồ trên thanh HUD: bổ sung khả năng tiếp cận bàn phím */
    var invHudBtn = document.querySelector('.hud-btn-inventory');
    if (invHudBtn) {
      invHudBtn.setAttribute('role', 'button');
      invHudBtn.setAttribute('tabindex', '0');
      invHudBtn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          invHudBtn.click();
        }
      });
    }

    /* Hộp thoại cốt truyện #vn-textbox: cho phép nhấn Enter/Space khi focus */
    var vnTextbox = document.getElementById('vn-textbox');
    if (vnTextbox) {
      vnTextbox.setAttribute('role', 'button');
      vnTextbox.setAttribute('tabindex', '0');
      vnTextbox.setAttribute('aria-label', 'Hộp thoại diễn biến chiến dịch — Nhấn phím Cách hoặc Enter để tiếp tục');
      vnTextbox.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (typeof window.tiepTucDoiThoai === 'function') {
            window.tiepTucDoiThoai();
          }
        }
      });
    }

    /* Gắn hướng dẫn phím tắt lên tiêu đề Quyết sách */
    var choicesTitle = document.querySelector('#vn-choices .vn-choices__title');
    if (choicesTitle && !choicesTitle.querySelector('.sgh-choices-shortcut-note')) {
      var labelSpan = document.createElement('span');
      labelSpan.textContent = choicesTitle.textContent;
      var shortcutNote = document.createElement('span');
      shortcutNote.className = 'sgh-choices-shortcut-note';
      shortcutNote.textContent = 'Phím [1]–[2] hạ lệnh nhanh · [Space] đọc tiếp';
      choicesTitle.textContent = '';
      choicesTitle.appendChild(labelSpan);
      choicesTitle.appendChild(shortcutNote);
    }

    /* Đảm bảo các nút trong #game-screen có type="button" */
    var gameScreen = document.getElementById('game-screen');
    if (gameScreen) {
      var btns = gameScreen.querySelectorAll('button:not([type])');
      for (var i = 0; i < btns.length; i += 1) {
        btns[i].setAttribute('type', 'button');
      }
    }

    /* Theo dõi cập nhật động của #vn-choices-list và #postwar-grid */
    var choicesList = document.getElementById('vn-choices-list');
    if (choicesList) {
      decorateChoiceButtons();
      var choicesObserver = new MutationObserver(function () {
        decorateChoiceButtons();
      });
      choicesObserver.observe(choicesList, { childList: true });
    }

    var postwarGrid = document.getElementById('postwar-grid');
    if (postwarGrid) {
      decoratePostwarCards();
      var postwarObserver = new MutationObserver(function () {
        decoratePostwarCards();
      });
      postwarObserver.observe(postwarGrid, { childList: true });
    }
  }

  /* ------------------------------------------------------------------------
     5. ĐỒNG BỘ 3 HỘP THOẠI LEADERBOARD / INVENTORY / REWARD (T0649–T0651)
     ------------------------------------------------------------------------ */
  function getTopmostActiveModal() {
    var order = ['modal-item-reward', 'modal-inventory', 'modal-leaderboard'];
    for (var i = 0; i < order.length; i += 1) {
      var el = document.getElementById(order[i]);
      if (el && el.classList.contains('active')) {
        return el;
      }
    }
    return null;
  }

  function closeModalByElement(modalEl) {
    if (!modalEl) return;
    if (modalEl.id === 'modal-item-reward' && typeof window.dongModalReward === 'function') {
      window.dongModalReward();
    } else if (typeof window.dongModal === 'function') {
      window.dongModal(modalEl.id);
    } else {
      modalEl.classList.remove('active');
    }
  }

  function enhanceLeaderboardModal() {
    var modal = document.getElementById('modal-leaderboard');
    if (!modal) return;
    var body = modal.querySelector('.modal-body');
    var table = modal.querySelector('.leaderboard-table');
    var tbody = document.getElementById('leaderboard-content');
    if (!body || !table || !tbody) return;

    /* Bọc bảng trong .sgh-table-scroll chuẩn @container & cuộn bàn phím */
    if (!table.parentElement.classList.contains('sgh-table-scroll')) {
      var scrollWrap = document.createElement('div');
      scrollWrap.className = 'sgh-table-scroll';
      scrollWrap.setAttribute('tabindex', '0');
      scrollWrap.setAttribute('role', 'region');
      scrollWrap.setAttribute('aria-label', 'Bảng xếp hạng danh tướng hòa bình');
      table.parentNode.insertBefore(scrollWrap, table);
      scrollWrap.appendChild(table);
    }

    /* Thanh tóm tắt 3 chỉ số kỷ lục BXH */
    if (!document.getElementById('sgh-lb-summary')) {
      var summary = document.createElement('div');
      summary.id = 'sgh-lb-summary';
      summary.className = 'sgh-lb-summary';
      summary.innerHTML =
        '<div class="sgh-lb-stat">' +
          '<span class="sgh-lb-stat__label">Danh tướng ghi danh</span>' +
          '<span class="sgh-lb-stat__val" id="sgh-lb-count">0</span>' +
        '</div>' +
        '<div class="sgh-lb-stat">' +
          '<span class="sgh-lb-stat__label">Kỷ lục chiến công</span>' +
          '<span class="sgh-lb-stat__val" id="sgh-lb-top-score">0 đ</span>' +
        '</div>' +
        '<div class="sgh-lb-stat">' +
          '<span class="sgh-lb-stat__label">Danh xưng của bạn</span>' +
          '<span class="sgh-lb-stat__val" id="sgh-lb-you">—</span>' +
        '</div>';
      var scrollEl = body.querySelector('.sgh-table-scroll');
      body.insertBefore(summary, scrollEl);
    }

    function refreshLeaderboardEnhancements() {
      var rows = tbody.querySelectorAll('tr');
      var currentCommander = '';
      try {
        var inp = document.getElementById('input-commander-name');
        currentCommander = ((inp && inp.value) || localStorage.getItem(COMMANDER_STORAGE_KEY) || '').trim();
      } catch (_) {}

      var topScoreText = '0 đ';
      if (rows.length > 0) {
        var firstScoreCell = rows[0].cells && rows[0].cells[2];
        if (firstScoreCell) topScoreText = firstScoreCell.textContent.trim();
      }

      var countEl = document.getElementById('sgh-lb-count');
      var topEl = document.getElementById('sgh-lb-top-score');
      var youEl = document.getElementById('sgh-lb-you');
      if (countEl) countEl.textContent = rows.length + ' vị tướng';
      if (topEl) topEl.textContent = topScoreText;
      if (youEl) youEl.textContent = currentCommander || 'Chưa báo danh';

      for (var i = 0; i < rows.length; i += 1) {
        var row = rows[i];
        var nameCell = row.cells && row.cells[1];
        var outcomeCell = row.cells && row.cells[4];

        if (nameCell && currentCommander) {
          var rowName = (nameCell.textContent || '').trim().toLowerCase();
          row.classList.toggle('sgh-row-commander', rowName === currentCommander.toLowerCase());
        }

        if (outcomeCell) {
          var span = outcomeCell.querySelector('span');
          if (span) span.classList.add('sgh-outcome-pill');
        }
      }
    }

    refreshLeaderboardEnhancements();
    var lbObserver = new MutationObserver(refreshLeaderboardEnhancements);
    lbObserver.observe(tbody, { childList: true });
  }

  function applyInventoryFilter() {
    var grid = document.getElementById('inventory-grid');
    if (!grid) return;
    var cards = grid.querySelectorAll('.item-card');
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var category = card.getAttribute('data-sgh-cat') || 'relic';
      var owned = card.getAttribute('data-sgh-owned') === 'true';
      var show = true;

      if (state.inventoryFilter === 'owned') {
        show = owned;
      } else if (state.inventoryFilter === 'postwar') {
        show = category === 'postwar';
      } else if (state.inventoryFilter === 'relic') {
        show = category === 'relic';
      }
      card.style.display = show ? '' : 'none';
    }
  }

  function enhanceInventoryModal() {
    var modal = document.getElementById('modal-inventory');
    if (!modal) return;
    var body = modal.querySelector('.modal-body');
    var grid = document.getElementById('inventory-grid');
    if (!body || !grid) return;

    if (!document.getElementById('sgh-inv-toolbar')) {
      var toolbar = document.createElement('div');
      toolbar.id = 'sgh-inv-toolbar';
      toolbar.className = 'sgh-inv-toolbar';
      toolbar.innerHTML =
        '<div class="sgh-inv-progress">' +
          '<div class="sgh-inv-progress__text">' +
            '<span>Bảo vật Hậu chiến đã thu thập</span>' +
            '<span class="sgh-inv-progress__count" id="sgh-inv-owned-count">0 / 4</span>' +
          '</div>' +
          '<div class="sgh-inv-progress__track" aria-hidden="true">' +
            '<div class="sgh-inv-progress__fill" id="sgh-inv-progress-fill" style="width: 0%;"></div>' +
          '</div>' +
        '</div>' +
        '<div class="sgh-inv-filters" role="group" aria-label="Lọc danh mục bảo vật">' +
          '<button type="button" class="sgh-inv-filter-btn" data-filter="all" aria-pressed="true">Tất cả</button>' +
          '<button type="button" class="sgh-inv-filter-btn" data-filter="postwar" aria-pressed="false">Hậu chiến</button>' +
          '<button type="button" class="sgh-inv-filter-btn" data-filter="relic" aria-pressed="false">Pháp bảo</button>' +
        '</div>';

      toolbar.addEventListener('click', function (e) {
        var btn = e.target.closest('.sgh-inv-filter-btn');
        if (!btn) return;
        state.inventoryFilter = btn.getAttribute('data-filter') || 'all';
        var allBtns = toolbar.querySelectorAll('.sgh-inv-filter-btn');
        for (var b = 0; b < allBtns.length; b += 1) {
          var active = allBtns[b] === btn;
          allBtns[b].setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        applyInventoryFilter();
      });

      body.insertBefore(toolbar, grid);
    }

    function decorateInventoryCards() {
      var cards = grid.querySelectorAll('.item-card');
      var postwarTotal = 0;
      var postwarOwned = 0;

      for (var i = 0; i < cards.length; i += 1) {
        var card = cards[i];
        var rarityEl = card.querySelector('.item-card__rarity');
        var rarityText = rarityEl ? (rarityEl.textContent || '').trim().toUpperCase() : '';

        if (rarityText.indexOf('ĐÃ SỞ HỮU') !== -1) {
          postwarTotal += 1;
          postwarOwned += 1;
          card.classList.add('sgh-item-card--owned');
          card.classList.remove('sgh-item-card--locked');
          card.setAttribute('data-sgh-cat', 'postwar');
          card.setAttribute('data-sgh-owned', 'true');
          if (rarityEl) rarityEl.classList.add('sgh-rarity--owned');
        } else if (rarityText.indexOf('CHƯA THU THẬP') !== -1) {
          postwarTotal += 1;
          card.classList.add('sgh-item-card--locked');
          card.classList.remove('sgh-item-card--owned');
          card.setAttribute('data-sgh-cat', 'postwar');
          card.setAttribute('data-sgh-owned', 'false');
          if (rarityEl) rarityEl.classList.add('sgh-rarity--locked');
        } else {
          card.setAttribute('data-sgh-cat', 'relic');
          card.setAttribute('data-sgh-owned', 'true');
        }
      }

      var denom = postwarTotal > 0 ? postwarTotal : 4;
      var pct = Math.min(100, Math.round((postwarOwned / denom) * 100));
      var countEl = document.getElementById('sgh-inv-owned-count');
      var fillEl = document.getElementById('sgh-inv-progress-fill');
      if (countEl) countEl.textContent = postwarOwned + ' / ' + denom;
      if (fillEl) fillEl.style.width = pct + '%';

      applyInventoryFilter();
    }

    decorateInventoryCards();
    var invObserver = new MutationObserver(decorateInventoryCards);
    invObserver.observe(grid, { childList: true });
  }

  function enhanceAllModalsA11y() {
    var modalConfigs = [
      { id: 'modal-leaderboard', titleId: 'sgh-title-leaderboard' },
      { id: 'modal-inventory', titleId: 'sgh-title-inventory' },
      { id: 'modal-item-reward', titleId: 'sgh-title-item-reward' }
    ];

    modalConfigs.forEach(function (cfg) {
      var overlay = document.getElementById(cfg.id);
      if (!overlay) return;

      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');

      var titleEl = overlay.querySelector('.modal-title');
      if (titleEl) {
        if (!titleEl.id) titleEl.id = cfg.titleId;
        overlay.setAttribute('aria-labelledby', titleEl.id);
      }

      var closeBtn = overlay.querySelector('.btn-modal-close');
      if (closeBtn) {
        closeBtn.type = 'button';
        if (!closeBtn.getAttribute('aria-label')) {
          closeBtn.setAttribute('aria-label', 'Đóng hộp thoại');
        }
      }

      var allButtons = overlay.querySelectorAll('button:not([type])');
      for (var i = 0; i < allButtons.length; i += 1) {
        allButtons[i].setAttribute('type', 'button');
      }

      /* Đồng bộ click ra ngoài backdrop để đóng cho cả #modal-item-reward */
      if (cfg.id === 'modal-item-reward') {
        overlay.addEventListener('click', function (e) {
          if (e.target === overlay) {
            closeModalByElement(overlay);
          }
        });
      }

      /* Quản lý chuyển đổi focus mượt mà khi mở/đóng .active */
      var classObserver = new MutationObserver(function () {
        var isActive = overlay.classList.contains('active');
        if (isActive && state.activeModalId !== cfg.id) {
          if (!state.activeModalId) {
            state.lastModalTrigger = document.activeElement;
          }
          state.activeModalId = cfg.id;
          setTimeout(function () {
            var primaryBtn =
              cfg.id === 'modal-item-reward'
                ? overlay.querySelector('.btn-lobby--primary, .btn-modal-close')
                : overlay.querySelector('.btn-modal-close');
            if (primaryBtn && typeof primaryBtn.focus === 'function') {
              primaryBtn.focus({ preventScroll: true });
            }
          }, 40);
        } else if (!isActive && state.activeModalId === cfg.id) {
          var nextActive = getTopmostActiveModal();
          state.activeModalId = nextActive ? nextActive.id : null;
          if (!state.activeModalId && state.lastModalTrigger && typeof state.lastModalTrigger.focus === 'function') {
            try {
              state.lastModalTrigger.focus({ preventScroll: true });
            } catch (_) {}
            state.lastModalTrigger = null;
          }
        }
      });

      classObserver.observe(overlay, { attributes: true, attributeFilter: ['class'] });
    });

    enhanceLeaderboardModal();
    enhanceInventoryModal();
  }

  /* ------------------------------------------------------------------------
     6. BỘ ĐIỀU KHIỂN BÀN PHÍM TOÀN CỤC (PHÍM SỐ 1..9, SPACE, ESC, TAB TRAP)
     ------------------------------------------------------------------------ */
  function isEditableElement(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }

  function trapFocusInModal(e, modalOverlay) {
    var box = modalOverlay.querySelector('.modal-box') || modalOverlay;
    var focusables = Array.prototype.slice.call(
      box.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return el.offsetParent !== null;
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
  }

  function bindGlobalKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
      /* Không can thiệp khi tổ hợp phím hệ thống hoặc <dialog> native đang mở */
      if (e.defaultPrevented || e.isComposing) return;
      if (document.querySelector('dialog[open]')) return;

      /* Ưu tiên 1: Xử lý Esc & bẫy Tab khi 1 trong 3 Modal đang mở */
      var activeModal = getTopmostActiveModal();
      if (activeModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeModalByElement(activeModal);
          return;
        }
        if (e.key === 'Tab') {
          trapFocusInModal(e, activeModal);
          return;
        }
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableElement(document.activeElement)) return;

      var gameScreen = document.getElementById('game-screen');
      if (!gameScreen || gameScreen.classList.contains('hidden')) return;

      var vnScene = document.getElementById('vn-scene');
      var vnChoices = document.getElementById('vn-choices');
      var vnPostwar = document.getElementById('vn-postwar');
      var chapterBanner = document.getElementById('vn-chapter-banner');

      /* Phím số 1..9 chọn quyết sách chiến lược hoặc quyết sách hậu chiến */
      if (/^[1-9]$/.test(e.key)) {
        var choiceIndex = parseInt(e.key, 10) - 1;

        if (
          vnScene &&
          !vnScene.classList.contains('hidden') &&
          (!chapterBanner || !chapterBanner.classList.contains('active')) &&
          vnChoices &&
          !vnChoices.classList.contains('hidden')
        ) {
          var choiceBtns = document.querySelectorAll('#vn-choices-list .vn-choice-btn');
          var targetBtn = choiceBtns[choiceIndex];
          if (targetBtn && !targetBtn.disabled) {
            e.preventDefault();
            targetBtn.classList.add('is-key-pressed');
            setTimeout(function () {
              targetBtn.classList.remove('is-key-pressed');
              targetBtn.click();
            }, 90);
          }
          return;
        }

        if (vnPostwar && !vnPostwar.classList.contains('hidden')) {
          var postwarBtns = document.querySelectorAll('#postwar-grid .postwar-card__btn');
          var targetPostwarBtn = postwarBtns[choiceIndex];
          if (targetPostwarBtn && !targetPostwarBtn.disabled) {
            e.preventDefault();
            targetPostwarBtn.click();
          }
          return;
        }
      }

      /* Phím Space / Enter để tiếp tục đọc hội thoại khi chưa hiển thị lựa chọn */
      if (
        (e.key === ' ' || e.key === 'Enter') &&
        vnScene &&
        !vnScene.classList.contains('hidden') &&
        (!chapterBanner || !chapterBanner.classList.contains('active')) &&
        (!vnChoices || vnChoices.classList.contains('hidden'))
      ) {
        var activeEl = document.activeElement;
        var isOtherInteractive =
          activeEl &&
          activeEl !== document.body &&
          activeEl.id !== 'vn-textbox' &&
          (activeEl.tagName === 'BUTTON' || activeEl.tagName === 'A' || activeEl.getAttribute('role') === 'button');

        if (!isOtherInteractive && typeof window.tiepTucDoiThoai === 'function') {
          e.preventDefault();
          window.tiepTucDoiThoai();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. KHỞI CHẠY & ĐỒNG BỘ SỰ KIỆN TOÀN CỤC
     ------------------------------------------------------------------------ */
  function initSanhGameHub() {
    ensureGoogleFonts();
    applyTheme(getCurrentTheme(), false);

    enhanceGameHeader();
    enhanceLobbyCard();
    enhanceInGameControls();
    enhanceAllModalsA11y();
    bindGlobalKeyboardShortcuts();

    /* Kích hoạt icon Đông Sơn nếu ui-system/icons-dongson.js có mặt */
    if (window.DclsIcons && typeof window.DclsIcons.enhanceAttributes === 'function') {
      try {
        window.DclsIcons.enhanceAttributes(document.body);
      } catch (_) {}
    }

    /* Đồng bộ hai chiều khi người dùng đổi giao diện từ Command Palette Ctrl+K */
    window.addEventListener('dcls-theme-change', function () {
      syncThemeToggleButton();
    });

    var rootAttrObserver = new MutationObserver(function () {
      var current = getCurrentTheme();
      if (document.body) {
        document.body.classList.toggle('theme-truc-thu', current === 'truc-thu');
      }
      syncThemeToggleButton();
    });
    rootAttrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSanhGameHub);
  } else {
    initSanhGameHub();
  }
})(window, document);
