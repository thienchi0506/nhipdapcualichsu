/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE DESIGN SYSTEM
 * File        : ui-pages/thao-truong-catalog.js
 * Agent ID    : A24 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division    : Mục Chính 3 — Quản lý bởi Tổng Công Trình Sư LEAD-03
 * Task Range  : T0484-T0504
 * Target Page : thao-truong.html (#screen-catalog, .header-inner,
 *               .lobby-mode-switcher, #panel-random-mode, #panel-catalog-mode)
 * ============================================================================
 * Progressive Enhancement Controller (Zero-Conflict, Non-Destructive):
 * 1. [T0487-T0489] Single-Row 60px Desktop Header Guard (`ResizeObserver` +
 *    transient `.is-measuring` class without layout thrashing).
 * 2. [T0491-T0495] 5-Pillar Command Selector: Đông Sơn vector icons, Roman
 *    pillar numerals (I..V), WAI-ARIA `tablist`/`tab`/`tabpanel` semantics,
 *    Arrow/Home/End keyboard navigation, scroll-into-view alignment, and
 *    `IntersectionObserver` edge-fade fallback for horizontal scrollers.
 * 3. [T0496-T0498] Random Exam Command Deck: `.random-card` enrichment,
 *    accessible `radiogroup`/`radio` keyboard controls, and live `tabular-nums`
 *    candidate pool badges per Grade & Difficulty.
 * 4. [T0499-T0504] 47+ Exam Cards Grid & Toolbar: `.catalog-card` enrichment,
 *    structured exam code pills (`K12 · ĐỀ 01`), inline-style dark-mode fixups,
 *    Escape-to-clear search, and live `tabular-nums` quick status filter chips.
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || !global.document) return;
  if (global.__DCLS_THAO_TRUONG_CATALOG_BOOTED__) return;
  global.__DCLS_THAO_TRUONG_CATALOG_BOOTED__ = true;

  var doc = global.document;

  /* ------------------------------------------------------------------------
     1. HERITAGE VECTOR ICON FALLBACKS (viewBox="0 0 24 24", stroke-width="1.5")
        Uses window.DclsIcons.svg() when loaded, with built-in identical Đông Sơn
        vector fallback so standalone thao-truong.html renders crisp SVGs too.
     ------------------------------------------------------------------------ */
  var FALLBACK_SVGS = {
    'compass':
      '<circle cx="12" cy="12" r="9.25"/>' +
      '<path d="M12 2.75v1.5M12 19.75v1.5M2.75 12h1.5M19.75 12h1.5"/>' +
      '<path d="M15.85 8.15l-2.55 5.15-5.15 2.55 2.55-5.15 5.15-2.55Z"/>',
    'scroll-book':
      '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M3.5 5.75h1.25M19.25 5.75H20.5"/>' +
      '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M3.5 18.25h1.25M19.25 18.25H20.5"/>' +
      '<path d="M6.5 7.25v9.5M17.5 7.25v9.5"/>' +
      '<path d="M9.5 10.5h5M9.5 13.5h5"/>',
    'mistake-notebook':
      '<rect x="5.5" y="3.75" width="14" height="16.5" rx="2"/>' +
      '<path d="M3.75 7.5h3M3.75 12h3M3.75 16.5h3"/>' +
      '<path d="M12.5 8.5v4.25"/>' +
      '<circle cx="12.5" cy="15.75" r="0.85" fill="currentColor" stroke="none"/>',
    'chart-radar':
      '<path d="M12.00 2.75L20.01 7.38L20.01 16.62L12.00 21.25L3.99 16.63L3.99 7.38Z"/>' +
      '<path d="M12 2.75v18.5M3.99 7.38l16.02 9.24M20.01 7.38L3.99 16.63" opacity="0.45"/>' +
      '<path d="M12.00 4.40L16.50 9.40L18.93 16.00L12.00 16.80L6.11 15.40L6.98 9.10Z"/>',
    'crossed-swords':
      '<path d="M4.5 19.5L19.5 4.5"/>' +
      '<path d="M15.75 4.5H19.5v3.75"/>' +
      '<path d="M6.25 14.25l3.5 3.5"/>' +
      '<path d="M3.75 20.25l1.5-1.5"/>' +
      '<path d="M19.5 19.5L4.5 4.5"/>' +
      '<path d="M8.25 4.5H4.5v3.75"/>' +
      '<path d="M17.75 14.25l-3.5 3.5"/>' +
      '<path d="M20.25 20.25l-1.5-1.5"/>'
  };

  function renderIconSvg(name, size) {
    var px = size || 22;
    if (global.DclsIcons && typeof global.DclsIcons.svg === 'function') {
      var rendered = global.DclsIcons.svg(name, px, 'dcls-pillar-svg');
      if (rendered) return rendered;
    }
    var body = FALLBACK_SVGS[name];
    if (!body) return '';
    return (
      '<svg class="dcls-pillar-svg" xmlns="http://www.w3.org/2000/svg" width="' + px +
      '" height="' + px + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">' + body + '</svg>'
    );
  }

  function byId(id) {
    return doc.getElementById(id);
  }

  /* ------------------------------------------------------------------------
     2. [T0487-T0489] DESKTOP 60px SINGLE-ROW HEADER GUARD
        Prevents overflow when dynamic widgets (.site-account-widget,
        .btn-pwa-install, .dcls-cmd-trigger) mount inside .header-badges.
        Follows Modern Web Guidance `navbar` non-thrashing measurement pattern.
     ------------------------------------------------------------------------ */
  var lastCompactWidth = 0;
  var headerRafId = 0;

  function syncHeaderFit() {
    var header = doc.querySelector('header.header');
    if (!header) return;
    var inner = header.querySelector('.header-inner');
    if (!inner) return;

    var vw = global.innerWidth || doc.documentElement.clientWidth || 0;
    if (vw < 1341) {
      if (header.hasAttribute('data-header-density')) {
        header.removeAttribute('data-header-density');
      }
      lastCompactWidth = 0;
      return;
    }

    var isCurrentlyCompact = header.getAttribute('data-header-density') === 'compact';
    if (isCurrentlyCompact && vw <= lastCompactWidth + 24) {
      return;
    }

    header.classList.add('is-measuring');
    if (isCurrentlyCompact) {
      header.removeAttribute('data-header-density');
    }

    var overflows = inner.scrollWidth > inner.clientWidth + 2;
    if (overflows) {
      header.setAttribute('data-header-density', 'compact');
      lastCompactWidth = vw;
    } else {
      lastCompactWidth = 0;
    }

    if (headerRafId) global.cancelAnimationFrame(headerRafId);
    headerRafId = global.requestAnimationFrame(function () {
      header.classList.remove('is-measuring');
      headerRafId = 0;
    });
  }

  function initHeaderGuard() {
    var header = doc.querySelector('header.header');
    if (!header) return;
    var inner = header.querySelector('.header-inner');
    var badges = header.querySelector('.header-badges');
    var suQuanBtn = byId('btn-open-su-quan-thao-truong');
    if (suQuanBtn && suQuanBtn.hasAttribute('style')) {
      suQuanBtn.removeAttribute('style');
    }

    syncHeaderFit();

    if (typeof global.ResizeObserver === 'function' && inner) {
      var ro = new global.ResizeObserver(function () {
        syncHeaderFit();
      });
      ro.observe(inner);
    } else {
      global.addEventListener('resize', syncHeaderFit, { passive: true });
    }

    if (typeof global.MutationObserver === 'function' && badges) {
      var mo = new global.MutationObserver(function () {
        lastCompactWidth = 0;
        syncHeaderFit();
      });
      mo.observe(badges, { childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    }
  }

  /* ------------------------------------------------------------------------
     3. [T0491-T0495] 5-PILLAR COMMAND SELECTOR
     ------------------------------------------------------------------------ */
  var PILLAR_CONFIG = [
    { id: 'btn-mode-random',    panelId: 'panel-random-mode',    mode: 'random',    roman: 'I',   icon: 'compass' },
    { id: 'btn-mode-catalog',   panelId: 'panel-catalog-mode',   mode: 'catalog',   roman: 'II',  icon: 'scroll-book' },
    { id: 'btn-mode-mistakes',  panelId: 'panel-mistakes-mode',  mode: 'mistakes',  roman: 'III', icon: 'mistake-notebook' },
    { id: 'btn-mode-analytics', panelId: 'panel-analytics-mode', mode: 'analytics', roman: 'IV',  icon: 'chart-radar' },
    { id: 'btn-mode-battle',    panelId: 'panel-battle-mode',    mode: 'battle',    roman: 'V',   icon: 'crossed-swords' }
  ];

  function scrollTabIntoStrip(tab) {
    if (!tab || typeof tab.scrollIntoView !== 'function') return;
    var switcher = tab.parentElement;
    if (!switcher || switcher.scrollWidth <= switcher.clientWidth + 2) return;
    try {
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
    } catch (_err) {
      var tabRect = tab.getBoundingClientRect();
      var listRect = switcher.getBoundingClientRect();
      if (tabRect.left < listRect.left) {
        switcher.scrollLeft += tabRect.left - listRect.left - 16;
      } else if (tabRect.right > listRect.right) {
        switcher.scrollLeft += tabRect.right - listRect.right + 16;
      }
    }
  }

  function syncLobbyTabs(activeModeOverride) {
    var activeBtn = null;
    PILLAR_CONFIG.forEach(function (cfg) {
      var btn = byId(cfg.id);
      var panel = byId(cfg.panelId);
      if (!btn) return;

      var isSelected = activeModeOverride
        ? cfg.mode === activeModeOverride
        : btn.classList.contains('active');

      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (isSelected) activeBtn = btn;

      if (panel) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', cfg.id);
      }
    });

    if (activeBtn) {
      scrollTabIntoStrip(activeBtn);
    }
  }

  function setupHorizontalFadeFallback(switcher) {
    if (!switcher || switcher.dataset.dclsFadeReady === 'true') return;
    if (typeof global.CSS !== 'undefined' && typeof global.CSS.supports === 'function' && global.CSS.supports('animation-timeline', 'scroll()')) {
      switcher.dataset.dclsFadeReady = 'true';
      return;
    }
    if (typeof global.IntersectionObserver !== 'function') return;

    var firstTab = byId(PILLAR_CONFIG[0].id);
    var lastTab = byId(PILLAR_CONFIG[PILLAR_CONFIG.length - 1].id);
    if (!firstTab || !lastTab) return;

    switcher.dataset.dclsFadeReady = 'true';
    var io = new global.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var clipped = entry.intersectionRatio < 0.99;
        if (entry.target === firstTab) {
          switcher.classList.toggle('more-start', clipped);
        } else if (entry.target === lastTab) {
          switcher.classList.toggle('more-end', clipped);
        }
      });
    }, { root: switcher, threshold: 1, rootMargin: '2px' });

    io.observe(firstTab);
    io.observe(lastTab);
  }

  function initLobbyCommandSelector() {
    var switcher = doc.querySelector('#screen-catalog .lobby-mode-switcher');
    if (!switcher) return;

    switcher.setAttribute('role', 'tablist');
    switcher.setAttribute('aria-label', '5 chế độ khảo thí Thao Trường');

    var buttons = [];
    PILLAR_CONFIG.forEach(function (cfg) {
      var btn = byId(cfg.id);
      if (!btn) return;

      if (!btn.getAttribute('type')) {
        btn.setAttribute('type', 'button');
      }
      btn.setAttribute('role', 'tab');
      btn.setAttribute('data-pillar-mode', cfg.mode);
      btn.setAttribute('data-pillar-roman', cfg.roman);

      var iconBox = btn.querySelector('.lobby-mode-icon');
      if (iconBox && !iconBox.dataset.dclsVectorUpgraded) {
        var svgMarkup = renderIconSvg(cfg.icon, 22);
        if (svgMarkup) {
          iconBox.innerHTML = svgMarkup;
          iconBox.setAttribute('aria-hidden', 'true');
          iconBox.dataset.dclsVectorUpgraded = 'true';
        }
      }

      buttons.push({ el: btn, mode: cfg.mode });
    });

    if (!switcher.dataset.dclsKeybound) {
      switcher.dataset.dclsKeybound = 'true';
      switcher.addEventListener('keydown', function (e) {
        var key = e.key;
        if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
        var currentIdx = -1;
        for (var i = 0; i < buttons.length; i++) {
          if (buttons[i].el === doc.activeElement || buttons[i].el.getAttribute('aria-selected') === 'true') {
            if (buttons[i].el === doc.activeElement) {
              currentIdx = i;
              break;
            }
            if (currentIdx === -1) currentIdx = i;
          }
        }
        if (currentIdx === -1) return;

        e.preventDefault();
        var nextIdx = currentIdx;
        if (key === 'ArrowRight') nextIdx = (currentIdx + 1) % buttons.length;
        else if (key === 'ArrowLeft') nextIdx = (currentIdx - 1 + buttons.length) % buttons.length;
        else if (key === 'Home') nextIdx = 0;
        else if (key === 'End') nextIdx = buttons.length - 1;

        var target = buttons[nextIdx];
        if (target && target.el) {
          target.el.focus();
          if (typeof global.switchLobbyMode === 'function') {
            global.switchLobbyMode(target.mode);
          } else {
            target.el.click();
          }
        }
      });
    }

    setupHorizontalFadeFallback(switcher);
    syncLobbyTabs();
  }

  /* ------------------------------------------------------------------------
     4. [T0496-T0498] RANDOM EXAM COMMAND DECK & .random-card ENRICHMENT
     ------------------------------------------------------------------------ */
  var GRADES = [10, 11, 12];
  var DIFFICULTIES = ['easy', 'medium', 'hard'];

  function countValidRandomPool(grade, diff) {
    if (typeof global.getCandidateExams !== 'function') return null;
    try {
      var list = global.getCandidateExams(grade, diff) || [];
      var valid = list.filter(function (ex) {
        var id = (ex && ex.id) ? String(ex.id) : '';
        var p1 = Array.isArray(ex && ex.part1) ? ex.part1.length : 0;
        var p2 = Array.isArray(ex && ex.part2) ? ex.part2.length : 0;
        return !id.startsWith('de-11-bai-') && p1 >= 24 && p2 >= 4;
      });
      return valid.length;
    } catch (_err) {
      return null;
    }
  }

  function getActiveGradeFromDom() {
    for (var i = 0; i < GRADES.length; i++) {
      var el = byId('grade-card-' + GRADES[i]);
      if (el && el.classList.contains('active')) return GRADES[i];
    }
    return 12;
  }

  function getActiveDiffFromDom() {
    for (var i = 0; i < DIFFICULTIES.length; i++) {
      var el = byId('diff-card-' + DIFFICULTIES[i]);
      if (el && el.classList.contains('active')) return DIFFICULTIES[i];
    }
    return 'medium';
  }

  function syncRandomDeck() {
    var activeGrade = getActiveGradeFromDom();
    var activeDiff = getActiveDiffFromDom();

    GRADES.forEach(function (g) {
      var card = byId('grade-card-' + g);
      if (!card) return;
      card.classList.add('random-card');
      card.setAttribute('role', 'radio');
      var isSelected = g === activeGrade;
      card.setAttribute('aria-checked', isSelected ? 'true' : 'false');
      card.setAttribute('tabindex', isSelected ? '0' : '-1');

      var totalForGrade = 0;
      var hasPool = false;
      DIFFICULTIES.forEach(function (d) {
        var c = countValidRandomPool(g, d);
        if (typeof c === 'number') {
          totalForGrade += c;
          hasPool = true;
        }
      });

      if (hasPool) {
        var badge = card.querySelector('.dcls-random-pool-badge');
        if (!badge) {
          badge = doc.createElement('div');
          badge.className = 'dcls-random-pool-badge';
          card.appendChild(badge);
        }
        badge.textContent = '📜 ' + totalForGrade + ' đề chuẩn khảo thí';
      }
    });

    DIFFICULTIES.forEach(function (d) {
      var card = byId('diff-card-' + d);
      if (!card) return;
      card.classList.add('random-card');
      card.setAttribute('role', 'radio');
      var isSelected = d === activeDiff;
      card.setAttribute('aria-checked', isSelected ? 'true' : 'false');
      card.setAttribute('tabindex', isSelected ? '0' : '-1');

      var count = countValidRandomPool(activeGrade, d);
      if (typeof count === 'number') {
        var badge = card.querySelector('.dcls-random-pool-badge');
        if (!badge) {
          badge = doc.createElement('div');
          badge.className = 'dcls-random-pool-badge';
          card.appendChild(badge);
        }
        badge.textContent = count > 0 ? ('⚡ Sẵn sàng ' + count + ' bộ đề') : '📚 Luyện tại Kho đề tự chọn';
      }
    });
  }

  function bindRadioCardGroup(containerSelector, items, activateFn) {
    var container = doc.querySelector(containerSelector);
    if (!container || container.dataset.dclsRadioBound === 'true') return;
    container.dataset.dclsRadioBound = 'true';
    container.setAttribute('role', 'radiogroup');

    items.forEach(function (item, idx) {
      var el = byId(item.id);
      if (!el) return;
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateFn(item.value);
          return;
        }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          var dir = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
          var next = items[(idx + dir + items.length) % items.length];
          var nextEl = byId(next.id);
          if (nextEl) nextEl.focus();
          activateFn(next.value);
        }
      });
    });
  }

  function initRandomCommandDeck() {
    var gradeGrid = doc.querySelector('#panel-random-mode .grade-cards-grid');
    var diffGrid = doc.querySelector('#panel-random-mode .diff-cards-grid');
    if (gradeGrid) gradeGrid.setAttribute('aria-label', 'Chọn khối lớp khảo thí');
    if (diffGrid) diffGrid.setAttribute('aria-label', 'Chọn mức độ đề thi');

    bindRadioCardGroup(
      '#panel-random-mode .grade-cards-grid',
      [
        { id: 'grade-card-10', value: 10 },
        { id: 'grade-card-11', value: 11 },
        { id: 'grade-card-12', value: 12 }
      ],
      function (val) {
        if (typeof global.selectGrade === 'function') global.selectGrade(val);
      }
    );

    bindRadioCardGroup(
      '#panel-random-mode .diff-cards-grid',
      [
        { id: 'diff-card-easy',   value: 'easy' },
        { id: 'diff-card-medium', value: 'medium' },
        { id: 'diff-card-hard',   value: 'hard' }
      ],
      function (val) {
        if (typeof global.selectDifficulty === 'function') global.selectDifficulty(val);
      }
    );

    syncRandomDeck();
  }

  /* ------------------------------------------------------------------------
     5. [T0499-T0504] 47+ EXAM CARDS GRID & TOOLBAR ENHANCER
     ------------------------------------------------------------------------ */
  var isEnhancingGrid = false;

  function formatExamCodeLabel(examId) {
    if (!examId) return 'KHẢO THÍ';
    var id = String(examId);
    var mThpt = id.match(/^de-cs-thpt-(\d+)/);
    if (mThpt) return 'K12 · THPT ' + mThpt[1];
    var mCsGrade = id.match(/^de-cs-(10|11|12)-(\d+)/);
    if (mCsGrade) return 'K' + mCsGrade[1] + ' · ĐỀ ' + mCsGrade[2];
    if (id.indexOf('kho-de-') === 0) {
      return 'K' + inferGradeFromExamId(id) + ' · KHO ĐỀ';
    }
    var m10cd = id.match(/^de-10-chu-de-(\d+)/);
    if (m10cd) return 'K10 · CĐ ' + m10cd[1];
    if (id.indexOf('de-10-tong-on') === 0) return 'K10 · TỔNG ÔN';
    var m11b = id.match(/^de-11-bai-(\d+)/);
    if (m11b) return 'K11 · BÀI ' + m11b[1];
    if (id.indexOf('de-12-tong-hop') === 0 || id.indexOf('de-th-12') === 0) return 'K12 · TỔNG HỢP';
    var m12 = id.match(/^de-(\d+)$/);
    if (m12) return 'K12 · ĐỀ ' + m12[1];
    return id.toUpperCase();
  }

  function inferGradeFromExamId(examId) {
    var id = String(examId || '');
    try {
      var exams = (typeof EXAMS_DATA !== 'undefined' && Array.isArray(EXAMS_DATA))
        ? EXAMS_DATA
        : (Array.isArray(global.EXAMS_DATA) ? global.EXAMS_DATA : null);
      if (exams) {
        for (var i = 0; i < exams.length; i++) {
          if (exams[i] && exams[i].id === id && typeof exams[i].grade === 'number') {
            return String(exams[i].grade);
          }
        }
      }
    } catch (_e) {}
    if (id.indexOf('de-10-') === 0 || id.indexOf('de-th-10-') === 0 || id.indexOf('de-cs-10-') === 0) return '10';
    if (id.indexOf('de-11-') === 0 || id.indexOf('de-th-11-') === 0 || id.indexOf('de-cs-11-') === 0) return '11';
    return '12';
  }

  function extractExamIdFromCard(card) {
    if (card.dataset.examId) return card.dataset.examId;
    var btn = card.querySelector('.start-btn[onclick]');
    if (btn) {
      var onclickAttr = btn.getAttribute('onclick') || '';
      var match = onclickAttr.match(/startExam\(\s*['"]([^'"]+)['"]/);
      if (match && match[1]) return match[1];
    }
    return '';
  }

  function syncQuickStatusChips() {
    var metaBar = doc.querySelector('#panel-catalog-mode .catalog-meta-bar');
    if (!metaBar) return;

    var statusSelect = byId('select-filter-status');
    var activeVal = statusSelect ? statusSelect.value : 'all';

    var totalCount = 0;
    var doneCount = 0;

    try {
      var exams = (typeof EXAMS_DATA !== 'undefined' && Array.isArray(EXAMS_DATA))
        ? EXAMS_DATA
        : (Array.isArray(global.EXAMS_DATA) ? global.EXAMS_DATA : null);
      var completed = (typeof global.getCompletedExams === 'function') ? global.getCompletedExams() : [];

      if (exams) {
        totalCount = exams.length;
        exams.forEach(function (ex) {
          var best = null;
          try {
            best = global.localStorage ? global.localStorage.getItem('thao_truong_best_' + ex.id) : null;
          } catch (_e) { /* ignore storage errors */ }
          if (completed.indexOf(ex.id) !== -1 || best !== null) {
            doneCount += 1;
          }
        });
      } else {
        var totalEl = byId('catalog-total-count');
        totalCount = totalEl ? (parseInt(totalEl.textContent, 10) || 0) : 0;
      }
    } catch (_err) { /* fallback silently */ }

    var todoCount = Math.max(0, totalCount - doneCount);

    var chipWrap = metaBar.querySelector('.dcls-cat-quick-chips');
    if (!chipWrap) {
      /* Replace plain tip text or append quick filter chips cleanly */
      chipWrap = doc.createElement('div');
      chipWrap.className = 'dcls-cat-quick-chips';
      chipWrap.setAttribute('role', 'group');
      chipWrap.setAttribute('aria-label', 'Lọc nhanh theo trạng thái hoàn thành');
      metaBar.appendChild(chipWrap);
    }

    var chipDefs = [
      { value: 'all',  label: 'Tất cả bộ đề', count: totalCount },
      { value: 'todo', label: 'Chưa thử sức', count: todoCount },
      { value: 'done', label: 'Đã hoàn thành', count: doneCount }
    ];

    chipWrap.innerHTML = '';
    chipDefs.forEach(function (def) {
      var chip = doc.createElement('button');
      chip.type = 'button';
      chip.className = 'dcls-cat-quick-chip' + (activeVal === def.value ? ' is-active' : '');
      chip.setAttribute('aria-pressed', activeVal === def.value ? 'true' : 'false');
      chip.innerHTML =
        '<span>' + def.label + '</span>' +
        '<span class="dcls-cat-quick-chip__count">' + def.count + '</span>';
      chip.addEventListener('click', function () {
        setQuickStatusFilter(def.value);
      });
      chipWrap.appendChild(chip);
    });
  }

  function setQuickStatusFilter(statusVal) {
    var statusSelect = byId('select-filter-status');
    if (!statusSelect) return;
    statusSelect.value = statusVal;
    if (typeof global.onCatalogFilterChange === 'function') {
      global.onCatalogFilterChange();
    } else if (typeof global.renderCatalog === 'function') {
      global.renderCatalog();
    }
  }

  function enhanceCatalogCards() {
    if (isEnhancingGrid) return;
    var grid = byId('exam-catalog-grid');
    if (!grid) return;

    isEnhancingGrid = true;
    try {
      /* Upgrade empty-state box if no exam matched filters */
      if (grid.children.length === 1 && !grid.firstElementChild.classList.contains('exam-card')) {
        var emptyDiv = grid.firstElementChild;
        emptyDiv.classList.add('dcls-catalog-empty');
        emptyDiv.removeAttribute('style');
      }

      var cards = grid.querySelectorAll('.exam-card');
      cards.forEach(function (card) {
        if (card.dataset.dclsEnhanced === 'true') return;
        card.dataset.dclsEnhanced = 'true';
        card.classList.add('catalog-card');

        var examId = extractExamIdFromCard(card);
        if (examId) {
          card.dataset.examId = examId;
          card.dataset.examGrade = inferGradeFromExamId(examId);
        }

        var isDone = !!card.querySelector('.exam-status-badge--done');
        card.dataset.examStatus = isDone ? 'done' : 'todo';

        /* Prepend structured Exam Code Pill inside .exam-card-header */
        var header = card.querySelector('.exam-card-header');
        var badge = header ? header.querySelector('.exam-badge') : null;
        if (header && badge && !header.querySelector('.dcls-exam-eyebrow-group')) {
          var group = doc.createElement('div');
          group.className = 'dcls-exam-eyebrow-group';

          if (examId) {
            var codePill = doc.createElement('span');
            codePill.className = 'dcls-exam-code-pill';
            codePill.textContent = formatExamCodeLabel(examId);
            group.appendChild(codePill);
          }

          header.insertBefore(group, badge);
          group.appendChild(badge);
        }

        /* Sync semantic title & description classes expected by theme-truc-thu.css */
        var titleEl = card.querySelector('h3');
        if (titleEl) {
          titleEl.classList.add('exam-card-title', 'catalog-card-title');
        }

        var descEl = card.querySelector('.exam-desc');
        if (descEl) {
          descEl.classList.add('exam-card-desc', 'catalog-card-desc');
          var rawText = (descEl.textContent || '').trim();
          if (rawText.length > 120 && !descEl.getAttribute('title')) {
            descEl.setAttribute('title', rawText);
          }
        }

        /* Strip legacy hardcoded inline light backgrounds that break Dark Mode contrast */
        card.querySelectorAll('.exam-bank-note[style]').forEach(function (note) {
          note.removeAttribute('style');
        });

        card.querySelectorAll('.practice-bank-btn[style]').forEach(function (pBtn) {
          pBtn.removeAttribute('style');
        });

        card.querySelectorAll('button.start-btn').forEach(function (sBtn) {
          if (!sBtn.getAttribute('type')) {
            sBtn.setAttribute('type', 'button');
          }
        });
      });

      syncQuickStatusChips();
    } finally {
      isEnhancingGrid = false;
    }
  }

  function initCatalogToolbarAccessibility() {
    var searchInput = byId('search-input');
    var clearBtn = byId('search-clear-btn');
    var gradeSel = byId('select-filter-grade');
    var topicSel = byId('select-filter-topic');
    var statusSel = byId('select-filter-status');

    if (searchInput) {
      if (!searchInput.getAttribute('aria-label')) {
        searchInput.setAttribute('aria-label', 'Tìm kiếm bộ đề lịch sử theo tên đề, bài học, chuyên đề hoặc giáo viên');
      }
      if (!searchInput.dataset.dclsEscBound) {
        searchInput.dataset.dclsEscBound = 'true';
        searchInput.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && searchInput.value) {
            e.preventDefault();
            if (typeof global.clearCatalogSearch === 'function') {
              global.clearCatalogSearch();
            } else {
              searchInput.value = '';
              if (typeof global.renderCatalog === 'function') global.renderCatalog();
            }
          }
        });
      }
    }

    if (clearBtn && !clearBtn.getAttribute('type')) {
      clearBtn.setAttribute('type', 'button');
      if (!clearBtn.getAttribute('aria-label')) {
        clearBtn.setAttribute('aria-label', 'Xóa từ khóa tìm kiếm');
      }
    }

    if (gradeSel && !gradeSel.getAttribute('aria-label')) {
      gradeSel.setAttribute('aria-label', 'Lọc đề thi theo khối lớp');
    }
    if (topicSel && !topicSel.getAttribute('aria-label')) {
      topicSel.setAttribute('aria-label', 'Lọc đề thi theo chủ đề hoặc bài học');
    }
    if (statusSel && !statusSel.getAttribute('aria-label')) {
      statusSel.setAttribute('aria-label', 'Lọc đề thi theo trạng thái hoàn thành');
    }

    var grid = byId('exam-catalog-grid');
    if (grid && typeof global.MutationObserver === 'function' && !grid.dataset.dclsObserverAttached) {
      grid.dataset.dclsObserverAttached = 'true';
      var mo = new global.MutationObserver(function () {
        if (!isEnhancingGrid) {
          enhanceCatalogCards();
        }
      });
      mo.observe(grid, { childList: true });
    }
  }

  /* ------------------------------------------------------------------------
     6. NON-DESTRUCTIVE GLOBAL FUNCTION WRAPPERS (100% BUSINESS LOGIC INTACT)
     ------------------------------------------------------------------------ */
  function wrapGlobalFunction(fnName, afterHook) {
    var orig = global[fnName];
    if (typeof orig !== 'function' || orig.__dclsA24Wrapped) return;

    var wrapped = function () {
      var result = orig.apply(this, arguments);
      try {
        afterHook.apply(this, arguments);
      } catch (_err) {
        /* Never interfere with exam business logic */
      }
      return result;
    };
    wrapped.__dclsA24Wrapped = true;
    wrapped.__dclsOrig = orig;
    global[fnName] = wrapped;
  }

  function installNonDestructiveHooks() {
    wrapGlobalFunction('switchLobbyMode', function (mode) {
      syncLobbyTabs(mode);
      if (mode === 'random') syncRandomDeck();
      if (mode === 'catalog') enhanceCatalogCards();
    });

    wrapGlobalFunction('selectGrade', function () {
      syncRandomDeck();
    });

    wrapGlobalFunction('selectDifficulty', function () {
      syncRandomDeck();
    });

    wrapGlobalFunction('updateRandomLobbyProgress', function () {
      syncRandomDeck();
    });

    wrapGlobalFunction('resetCompletedExams', function () {
      syncRandomDeck();
      syncQuickStatusChips();
    });

    wrapGlobalFunction('renderCatalog', function () {
      enhanceCatalogCards();
    });
  }

  /* ------------------------------------------------------------------------
     7. BOOTSTRAP & PUBLIC DIAGNOSTIC API
     ------------------------------------------------------------------------ */
  function refreshAll() {
    initHeaderGuard();
    initLobbyCommandSelector();
    initRandomCommandDeck();
    initCatalogToolbarAccessibility();
    installNonDestructiveHooks();
    enhanceCatalogCards();
  }

  function applyGradeFromUrl() {
    var requested = new URLSearchParams(global.location.search).get('grade');
    if (!/^(10|11|12)$/.test(requested || '')) return;
    if (typeof global.selectGrade === 'function') global.selectGrade(Number(requested));
    var select = byId('select-filter-grade');
    if (select) {
      select.value = requested;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', refreshAll, { once: true });
    doc.addEventListener('DOMContentLoaded', applyGradeFromUrl, { once: true });
  } else {
    refreshAll();
    applyGradeFromUrl();
  }

  /* Re-sync header fit once custom web fonts finish loading */
  if (doc.fonts && doc.fonts.ready && typeof doc.fonts.ready.then === 'function') {
    doc.fonts.ready.then(function () {
      lastCompactWidth = 0;
      syncHeaderFit();
    }).catch(function () {});
  }

  global.DclsThaoTruongCatalog = {
    version: '1.0.0-A24',
    refresh: refreshAll,
    syncHeaderFit: syncHeaderFit,
    syncLobbyTabs: syncLobbyTabs,
    syncRandomDeck: syncRandomDeck,
    enhanceCatalogCards: enhanceCatalogCards,
    setQuickStatusFilter: setQuickStatusFilter
  };
})(typeof window !== 'undefined' ? window : this);
