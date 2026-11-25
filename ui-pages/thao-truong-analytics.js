/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE BI ANALYTICS & SMART MISTAKE VAULT CONTROLLER
 * File:        ui-pages/thao-truong-analytics.js
 * Agent:       A28 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 3 — Quản lý bởi Tổng Công Trình Sư LEAD-03
 * Task Range:  T0568–T0588
 * Scope:
 *   1. #panel-mistakes-mode:
 *      - Chuẩn hóa .mistakes-filter-input / #mistakes-search-input theo .dcls-input,
 *        bổ sung nút xóa nhanh (✕), phím tắt Escape và thanh trạng thái kết quả lọc.
 *      - Nâng cấp 4 chip thống kê (.mistakes-stat-chip) thành bộ lọc nhanh tương tác
 *        đồng bộ 2 chiều với #mistakes-type-filter.
 *      - Đồng bộ class .mistake-item trên mọi .mistake-card & đánh dấu câu sai lặp lại.
 *   2. #panel-analytics-mode:
 *      - Nâng cấp 4 thẻ KPI (.analytics-stat-card) chuẩn Enterprise BI với thanh tiến độ
 *        vi mô (.anl-kpi-meter) và số liệu tabular-nums.
 *      - Gắn định danh chuẩn .analytics-chart-box & .analytics-table-box, chuẩn hóa bảng
 *        dữ liệu tiếp cận (tabindex="0", role="region", thanh tỷ lệ trực quan).
 *      - Lắng nghe sự kiện `dcls-theme-change` (cùng MutationObserver dự phòng) để hiệu
 *        chỉnh trực tiếp nhãn chữ SVG biểu đồ Radar, vòng chia % và dải chuyển sắc trên
 *        cả 2 chế độ Sáng (Trúc Thư Giấy Điệp) và Tối (Sơn Mài Hoàng Kim).
 *   3. Bảo toàn 100% toàn bộ hàm chấm thi, dữ liệu đề, ID và sự kiện onclick gốc.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // Khóa chống khởi tạo trùng lặp (Idempotent Singleton Guard)
  if (window.__DCLS_THAO_TRUONG_ANALYTICS_BOOTED__) {
    return;
  }
  window.__DCLS_THAO_TRUONG_ANALYTICS_BOOTED__ = true;

  var isMutatingInternal = false;
  var tooltipEl = null;
  var activeTooltipAnchor = null;

  var SVG_PALETTES = {
    dark: {
      axisLabel: '#F4ECD8',
      axisSub: '#D4C3AA',
      axisWarn: '#FCD34D',
      ringPct: '#E8C84A',
      textHalo: 'rgba(18, 12, 9, 0.88)',
      gridFill: 'rgba(212, 175, 55, 0.035)',
      gridStroke: 'rgba(212, 175, 55, 0.24)',
      outerStroke: 'rgba(212, 175, 55, 0.54)',
      spokeStroke: 'rgba(212, 175, 55, 0.28)',
      areaFill: 'rgba(212, 175, 55, 0.26)',
      areaStroke: '#E8C84A',
      dotFill: '#FFFDF5',
      dotStroke: '#8E2424',
      dotInsuffFill: '#2C211A',
      dotInsuffStroke: '#A6947C',
      glowStart: '#D4AF37',
      glowStartOpacity: '0.24',
      glowEnd: '#8E2424',
      glowEndOpacity: '0'
    },
    'truc-thu': {
      axisLabel: '#24150B',
      axisSub: '#58402E',
      axisWarn: '#92400E',
      ringPct: '#78580D',
      textHalo: 'rgba(255, 253, 249, 0.94)',
      gridFill: 'rgba(154, 116, 18, 0.045)',
      gridStroke: 'rgba(139, 37, 0, 0.22)',
      outerStroke: 'rgba(139, 37, 0, 0.48)',
      spokeStroke: 'rgba(139, 37, 0, 0.24)',
      areaFill: 'rgba(139, 37, 0, 0.16)',
      areaStroke: '#8B2500',
      dotFill: '#FFFDF9',
      dotStroke: '#8B2500',
      dotInsuffFill: '#E5D9BF',
      dotInsuffStroke: '#6E523D',
      glowStart: '#9A7412',
      glowStartOpacity: '0.15',
      glowEnd: '#8B2500',
      glowEndOpacity: '0'
    }
  };

  /**
   * Xác định chủ đề hiện hành ('truc-thu' hoặc 'dark') tương thích song song
   * :root[data-theme="truc-thu"] và body.theme-truc-thu
   */
  function getActiveTheme(explicitTheme) {
    if (explicitTheme && typeof explicitTheme === 'string') {
      var norm = explicitTheme.trim().toLowerCase();
      if (norm === 'truc-thu' || norm === 'light') {
        return 'truc-thu';
      }
      if (norm === 'dark' || norm === 'muc-co') {
        return 'dark';
      }
    }

    if (typeof window.getDclsTheme === 'function') {
      var fromApi = window.getDclsTheme();
      if (fromApi === 'truc-thu' || fromApi === 'light') {
        return 'truc-thu';
      }
    }

    var rootAttr = (document.documentElement && document.documentElement.getAttribute('data-theme')) || '';
    if (rootAttr === 'truc-thu' || rootAttr === 'light') {
      return 'truc-thu';
    }

    if (document.body && document.body.classList.contains('theme-truc-thu')) {
      return 'truc-thu';
    }

    return 'dark';
  }

  /**
   * Thực thi thay đổi DOM an toàn mà không kích hoạt vòng lặp vô tận ở MutationObserver
   */
  function runGuardedDomUpdate(fn) {
    if (isMutatingInternal) {
      return;
    }
    isMutatingInternal = true;
    try {
      fn();
    } catch (err) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('[A28 thao-truong-analytics] Guarded update warning:', err);
      }
    } finally {
      isMutatingInternal = false;
    }
  }

  // ==========================================================================
  // PHẦN 1: TOOLTIP TƯƠNG TÁC BI CHO BIỂU ĐỒ RADAR & DIỄN BIẾN ĐIỂM (T0584)
  // ==========================================================================
  function ensureBiTooltip() {
    if (tooltipEl && document.body && document.body.contains(tooltipEl)) {
      return tooltipEl;
    }
    if (!document.body) {
      return null;
    }
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'anl-bi-tooltip';
    tooltipEl.id = 'dcls-anl-bi-tooltip';
    tooltipEl.setAttribute('role', 'tooltip');
    tooltipEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tooltipEl);
    return tooltipEl;
  }

  function showBiTooltip(anchorEl, rawText) {
    if (!anchorEl || !rawText) {
      return;
    }
    var tip = ensureBiTooltip();
    if (!tip) {
      return;
    }

    activeTooltipAnchor = anchorEl;
    tip.textContent = '';

    var lines = String(rawText).split('\n');
    for (var i = 0; i < lines.length; i += 1) {
      if (i > 0) {
        tip.appendChild(document.createElement('br'));
      }
      var span = document.createElement(i === 0 ? 'strong' : 'span');
      span.textContent = lines[i];
      tip.appendChild(span);
    }

    tip.setAttribute('aria-hidden', 'false');
    tip.classList.add('is-visible');
    positionBiTooltip(anchorEl);
  }

  function positionBiTooltip(anchorEl) {
    if (!tooltipEl || !anchorEl) {
      return;
    }
    var rect = anchorEl.getBoundingClientRect();
    var tipRect = tooltipEl.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    var left = rect.left + (rect.width / 2) - (tipRect.width / 2);
    var top = rect.top - tipRect.height - 10;

    if (left < 12) {
      left = 12;
    } else if (left + tipRect.width > vw - 12) {
      left = Math.max(12, vw - tipRect.width - 12);
    }

    if (top < 12) {
      top = rect.bottom + 10;
    }

    tooltipEl.style.left = Math.round(left) + 'px';
    tooltipEl.style.top = Math.round(top) + 'px';
  }

  function hideBiTooltip() {
    activeTooltipAnchor = null;
    if (!tooltipEl) {
      return;
    }
    tooltipEl.classList.remove('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'true');
  }

  function bindTooltipInteractions(el, text) {
    if (!el || !text || el.dataset.dclsTipBound === 'true') {
      return;
    }
    el.dataset.dclsTipBound = 'true';
    el.dataset.dclsTipText = text;

    el.addEventListener('mouseenter', function () {
      showBiTooltip(el, el.dataset.dclsTipText);
    });
    el.addEventListener('mouseleave', hideBiTooltip);
    el.addEventListener('focus', function () {
      showBiTooltip(el, el.dataset.dclsTipText);
    });
    el.addEventListener('blur', hideBiTooltip);
  }

  // ==========================================================================
  // PHẦN 2: NÂNG CẤP KHO ÔN TẬP CÂU SAI (#panel-mistakes-mode) (T0571–T0578)
  // ==========================================================================
  function syncMistakesQuickChips() {
    var panel = document.getElementById('panel-mistakes-mode');
    if (!panel) {
      return;
    }
    var typeFilter = document.getElementById('mistakes-type-filter');
    var currentVal = typeFilter ? typeFilter.value : 'all';
    var chips = panel.querySelectorAll('.mistakes-stat-chip[data-filter-value]');

    for (var i = 0; i < chips.length; i += 1) {
      var chip = chips[i];
      var isSelected = chip.getAttribute('data-filter-value') === currentVal;
      chip.classList.toggle('is-active', isSelected);
      chip.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    }
  }

  function syncMistakesClearButton() {
    var searchInput = document.getElementById('mistakes-search-input');
    var clearBtn = document.getElementById('mistakes-search-clear-btn');
    if (!searchInput || !clearBtn) {
      return;
    }
    var hasValue = searchInput.value.trim().length > 0;
    clearBtn.hidden = !hasValue;
  }

  function initMistakesStaticControls() {
    var panel = document.getElementById('panel-mistakes-mode');
    if (!panel) {
      return;
    }

    // 1. Chuẩn hóa ô tìm kiếm sang .mistakes-filter-input & .dcls-input
    var searchInput = document.getElementById('mistakes-search-input');
    if (searchInput) {
      searchInput.classList.add('mistakes-filter-input', 'dcls-input');
      if (!searchInput.getAttribute('aria-label')) {
        searchInput.setAttribute('aria-label', 'Tìm kiếm nội dung câu hỏi, bài học hoặc đề nguồn trong sổ tay câu sai');
      }
      searchInput.setAttribute('autocomplete', 'off');
      searchInput.setAttribute('spellcheck', 'false');

      var searchWrap = searchInput.closest('.mistakes-search-wrap');
      if (searchWrap && !document.getElementById('mistakes-search-clear-btn')) {
        var searchIcon = searchWrap.querySelector('.mistakes-search-icon');
        if (searchIcon) {
          searchIcon.setAttribute('aria-hidden', 'true');
        }

        var clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.id = 'mistakes-search-clear-btn';
        clearBtn.className = 'mistakes-search-clear';
        clearBtn.setAttribute('aria-label', 'Xóa từ khóa tìm kiếm');
        clearBtn.title = 'Xóa tìm kiếm (Esc)';
        clearBtn.textContent = '✕';
        clearBtn.hidden = !searchInput.value.trim();

        clearBtn.addEventListener('click', function () {
          searchInput.value = '';
          syncMistakesClearButton();
          if (typeof window.onMistakesFilterChange === 'function') {
            window.onMistakesFilterChange();
          }
          searchInput.focus();
        });

        searchWrap.appendChild(clearBtn);
      }

      if (!searchInput.dataset.dclsMistakesBound) {
        searchInput.dataset.dclsMistakesBound = 'true';
        searchInput.addEventListener('input', syncMistakesClearButton);
        searchInput.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && searchInput.value) {
            e.stopPropagation();
            searchInput.value = '';
            syncMistakesClearButton();
            if (typeof window.onMistakesFilterChange === 'function') {
              window.onMistakesFilterChange();
            }
          }
        });
      }
    }

    // 2. Chuẩn hóa select lọc loại câu sai
    var typeFilter = document.getElementById('mistakes-type-filter');
    if (typeFilter) {
      typeFilter.classList.add('dcls-select');
      if (!typeFilter.getAttribute('aria-label')) {
        typeFilter.setAttribute('aria-label', 'Lọc câu sai theo phần thi hoặc tần suất sai');
      }
      if (!typeFilter.dataset.dclsMistakesSelectBound) {
        typeFilter.dataset.dclsMistakesSelectBound = 'true';
        typeFilter.addEventListener('change', syncMistakesQuickChips);
      }
    }

    // 3. Chuẩn hóa nút Làm trống sổ tay (khử màu #ff9999 kém tương phản nền sáng)
    var clearAllBtn = panel.querySelector('button[onclick*="clearAllMistakes"]');
    if (clearAllBtn) {
      clearAllBtn.classList.add('anl-btn-clear-mistakes');
    }

    // 4. Nâng cấp 4 chip thống kê thành bộ lọc nhanh đồng bộ
    var chipMappings = [
      { statId: 'stat-mistakes-total', filterVal: 'all' },
      { statId: 'stat-mistakes-mc', filterVal: 'part1' },
      { statId: 'stat-mistakes-tf', filterVal: 'part2' },
      { statId: 'stat-mistakes-frequent', filterVal: 'frequent' }
    ];

    for (var i = 0; i < chipMappings.length; i += 1) {
      var map = chipMappings[i];
      var statEl = document.getElementById(map.statId);
      var chipEl = statEl ? statEl.closest('.mistakes-stat-chip') : null;
      if (chipEl && !chipEl.dataset.dclsChipBound) {
        chipEl.dataset.dclsChipBound = 'true';
        chipEl.setAttribute('data-filter-value', map.filterVal);
        chipEl.setAttribute('role', 'button');
        chipEl.setAttribute('tabindex', '0');

        (function (targetVal) {
          var activateChip = function () {
            var selectEl = document.getElementById('mistakes-type-filter');
            if (selectEl) {
              selectEl.value = targetVal;
            }
            syncMistakesQuickChips();
            if (typeof window.onMistakesFilterChange === 'function') {
              window.onMistakesFilterChange();
            }
          };

          chipEl.addEventListener('click', activateChip);
          chipEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activateChip();
            }
          });
        })(map.filterVal);
      }
    }

    // 5. Khởi tạo thanh thông tin số lượng kết quả lọc (#mistakes-result-meta)
    var toolbar = panel.querySelector('.mistakes-toolbar');
    var contentArea = document.getElementById('mistakes-content-area');
    if (toolbar && contentArea && !document.getElementById('mistakes-result-meta')) {
      var metaBar = document.createElement('div');
      metaBar.id = 'mistakes-result-meta';
      metaBar.className = 'mistakes-result-meta';
      metaBar.setAttribute('aria-live', 'polite');
      metaBar.hidden = true;
      toolbar.insertAdjacentElement('afterend', metaBar);
    }

    syncMistakesQuickChips();
    syncMistakesClearButton();
  }

  function enhanceMistakesContentArea() {
    runGuardedDomUpdate(function () {
      initMistakesStaticControls();
      syncMistakesQuickChips();
      syncMistakesClearButton();
      syncLobbyBadgesContrast();

      var container = document.getElementById('mistakes-content-area');
      if (!container) {
        return;
      }

      var cards = container.querySelectorAll('.mistake-card');
      for (var i = 0; i < cards.length; i += 1) {
        var card = cards[i];
        card.classList.add('mistake-item');

        var countBadge = card.querySelector('.mistake-badge-count');
        if (countBadge) {
          var match = countBadge.textContent.match(/(\d+)/);
          var countNum = match ? parseInt(match[1], 10) : 1;
          if (countNum >= 2) {
            card.setAttribute('data-repeat-mistake', 'true');
          } else {
            card.removeAttribute('data-repeat-mistake');
          }
        }
      }

      // Cập nhật thanh đếm kết quả lọc thông minh
      var metaBar = document.getElementById('mistakes-result-meta');
      var statTotalEl = document.getElementById('stat-mistakes-total');
      var totalCount = statTotalEl ? parseInt(statTotalEl.textContent, 10) || 0 : 0;

      if (metaBar) {
        if (totalCount === 0) {
          metaBar.hidden = true;
          metaBar.textContent = '';
        } else {
          metaBar.hidden = false;
          var shownCount = cards.length;
          metaBar.textContent = '';
          var leftSpan = document.createElement('span');
          leftSpan.appendChild(document.createTextNode('Hiển thị '));
          var strongShown = document.createElement('strong');
          strongShown.textContent = String(shownCount);
          leftSpan.appendChild(strongShown);
          leftSpan.appendChild(document.createTextNode(' / ' + totalCount + ' câu cần khắc phục'));
          metaBar.appendChild(leftSpan);

          var searchEl = document.getElementById('mistakes-search-input');
          var selectEl = document.getElementById('mistakes-type-filter');
          var isFiltered = (searchEl && searchEl.value.trim() !== '') || (selectEl && selectEl.value !== 'all');
          if (isFiltered) {
            var rightHint = document.createElement('span');
            rightHint.textContent = 'Đang áp dụng bộ lọc tìm kiếm';
            metaBar.appendChild(rightHint);
          }
        }
      }
    });
  }

  // ==========================================================================
  // PHẦN 3: NÂNG CẤP ENTERPRISE BI DASHBOARD (#panel-analytics-mode) (T0579–T0588)
  // ==========================================================================
  function initAnalyticsStaticControls() {
    var panel = document.getElementById('panel-analytics-mode');
    if (!panel) {
      return;
    }

    var gradeSelect = document.getElementById('select-anl-grade');
    if (gradeSelect) {
      gradeSelect.classList.add('dcls-select');
      if (!gradeSelect.getAttribute('aria-label')) {
        gradeSelect.setAttribute('aria-label', 'Lọc báo cáo năng lực theo khối lớp');
      }
    }

    var periodSelect = document.getElementById('select-anl-period');
    if (periodSelect) {
      periodSelect.classList.add('dcls-select');
      if (!periodSelect.getAttribute('aria-label')) {
        periodSelect.setAttribute('aria-label', 'Lọc báo cáo năng lực theo khoảng thời gian');
      }
    }

    var bvFilter = document.getElementById('bv-status-filter');
    if (bvFilter) {
      bvFilter.classList.add('dcls-select');
      if (!bvFilter.getAttribute('aria-label')) {
        bvFilter.setAttribute('aria-label', 'Lọc thẻ nhân vật lịch sử theo trạng thái mở khóa');
      }
    }

    var refreshBtn = panel.querySelector('button[onclick*="refreshAnalyticsView"]');
    if (refreshBtn) {
      refreshBtn.classList.add('anl-btn-refresh');
    }

    // Khởi tạo thanh tiến độ vi mô (.anl-kpi-meter) cho 4 thẻ KPI
    var statCards = panel.querySelectorAll('.analytics-stat-card');
    for (var i = 0; i < statCards.length; i += 1) {
      var infoBox = statCards[i].querySelector('.analytics-stat-info');
      if (infoBox && !infoBox.querySelector('.anl-kpi-meter')) {
        var meter = document.createElement('div');
        meter.className = 'anl-kpi-meter';
        meter.setAttribute('aria-hidden', 'true');
        var fill = document.createElement('div');
        fill.className = 'anl-kpi-meter__fill';
        meter.appendChild(fill);
        infoBox.appendChild(meter);
      }
    }
  }

  function updateKpiMicroMeters() {
    var panel = document.getElementById('panel-analytics-mode');
    if (!panel) {
      return;
    }

    var attemptsVal = parseInt((document.getElementById('stat-anl-attempts') || {}).textContent || '0', 10) || 0;
    var questionsVal = parseInt((document.getElementById('stat-anl-questions') || {}).textContent || '0', 10) || 0;
    var accuracyVal = parseFloat(((document.getElementById('stat-anl-accuracy') || {}).textContent || '0').replace('%', '')) || 0;
    var avgScoreVal = parseFloat((document.getElementById('stat-anl-avg-score') || {}).textContent || '0') || 0;

    var ratios = [
      Math.min(100, attemptsVal > 0 ? Math.max(8, attemptsVal * 5) : 0),
      Math.min(100, questionsVal > 0 ? Math.max(8, Math.round(questionsVal / 2)) : 0),
      Math.max(0, Math.min(100, Math.round(accuracyVal))),
      Math.max(0, Math.min(100, Math.round(avgScoreVal * 10)))
    ];

    var fills = panel.querySelectorAll('.analytics-stat-card .anl-kpi-meter__fill');
    for (var i = 0; i < fills.length && i < ratios.length; i += 1) {
      fills[i].style.setProperty('--_kpi-pct', ratios[i] + '%');
    }
  }

  /**
   * Hiệu chỉnh nhãn chữ SVG biểu đồ Radar & hệ màu biểu đồ theo theme hiện tại
   * Được gọi khi render mới VÀ mỗi khi nhận sự kiện `dcls-theme-change`
   */
  function syncRadarSvgContrast(explicitTheme) {
    var activeTheme = getActiveTheme(explicitTheme);
    var palette = SVG_PALETTES[activeTheme] || SVG_PALETTES.dark;

    var panel = document.getElementById('panel-analytics-mode');
    if (!panel) {
      return;
    }

    panel.setAttribute('data-dcls-resolved-theme', activeTheme);

    var svgs = panel.querySelectorAll('.radar-svg');
    for (var s = 0; s < svgs.length; s += 1) {
      var svg = svgs[s];

      // Mở rộng viewBox sang hai bên để nhãn tiếng Việt ở 2 đỉnh ngang không bao giờ bị cắt trên mobile
      var currentVb = svg.getAttribute('viewBox');
      if (currentVb === '0 0 500 500') {
        svg.setAttribute('viewBox', '-38 -10 576 512');
      }

      // 1. Cập nhật dải chuyển sắc tâm #radarGlow
      var glowStops = svg.querySelectorAll('#radarGlow stop');
      if (glowStops.length >= 2) {
        glowStops[0].setAttribute('stop-color', palette.glowStart);
        glowStops[0].setAttribute('stop-opacity', palette.glowStartOpacity);
        glowStops[1].setAttribute('stop-color', palette.glowEnd);
        glowStops[1].setAttribute('stop-opacity', palette.glowEndOpacity);
      }

      // 2. Cập nhật lưới ngũ giác & trục nan hoa
      var polygons = svg.querySelectorAll('.radar-grid-polygon');
      for (var p = 0; p < polygons.length; p += 1) {
        var poly = polygons[p];
        poly.setAttribute('fill', palette.gridFill);
        poly.setAttribute('stroke', poly.classList.contains('outer') ? palette.outerStroke : palette.gridStroke);
      }

      var spokes = svg.querySelectorAll('.radar-spoke');
      for (var k = 0; k < spokes.length; k += 1) {
        spokes[k].setAttribute('stroke', palette.spokeStroke);
      }

      var dataArea = svg.querySelector('.radar-data-area');
      if (dataArea) {
        dataArea.setAttribute('fill', palette.areaFill);
        dataArea.setAttribute('stroke', palette.areaStroke);
      }

      // 3. Hiệu chỉnh toàn bộ phần tử <text> trong SVG (nhãn 5 trục + nhãn 20%..80%)
      var texts = svg.querySelectorAll('text');
      for (var t = 0; t < texts.length; t += 1) {
        var txt = texts[t];
        if (txt.classList.contains('radar-axis-sub')) {
          var isWarn = txt.classList.contains('radar-axis-warn');
          txt.setAttribute('fill', isWarn ? palette.axisWarn : palette.axisSub);
          txt.setAttribute('stroke', palette.textHalo);
          txt.setAttribute('stroke-width', '2.6');
          txt.style.paintOrder = 'stroke fill';
        } else if (txt.classList.contains('radar-axis-text')) {
          txt.setAttribute('fill', palette.axisLabel);
          txt.setAttribute('stroke', palette.textHalo);
          txt.setAttribute('stroke-width', '3');
          txt.style.paintOrder = 'stroke fill';
        } else {
          // Nhãn phần trăm vòng đồng tâm (20%, 40%, 60%, 80%) vốn có fill cứng trong HTML
          txt.classList.add('radar-ring-pct');
          txt.setAttribute('fill', palette.ringPct);
          txt.setAttribute('stroke', palette.textHalo);
          txt.setAttribute('stroke-width', '2.5');
          txt.style.paintOrder = 'stroke fill';
        }
      }

      // 4. Nâng cấp điểm nút dữ liệu (.radar-dot) hỗ trợ bàn phím & BI Tooltip
      var dots = svg.querySelectorAll('.radar-dot');
      for (var d = 0; d < dots.length; d += 1) {
        var dot = dots[d];
        var isInsuff = dot.classList.contains('insufficient');
        dot.setAttribute('r', '5.2');
        dot.setAttribute('fill', isInsuff ? palette.dotInsuffFill : palette.dotFill);
        dot.setAttribute('stroke', isInsuff ? palette.dotInsuffStroke : palette.dotStroke);

        var titleEl = dot.querySelector('title');
        var tipText = dot.dataset.dclsTipText || (titleEl ? titleEl.textContent.trim() : '');
        if (tipText) {
          dot.setAttribute('tabindex', '0');
          dot.setAttribute('role', 'graphics-symbol');
          dot.setAttribute('aria-label', tipText);
          bindTooltipInteractions(dot, tipText);
        }
      }
    }
  }

  /**
   * Đồng bộ độ tương phản của 2 huy hiệu tab sảnh (#mistakes-mode-badge & #analytics-mode-badge)
   * vốn bị gán style.color trực tiếp bằng JS gốc
   */
  function syncLobbyBadgesContrast() {
    var mistakesBadge = document.getElementById('mistakes-mode-badge');
    if (mistakesBadge) {
      var mText = mistakesBadge.textContent || '';
      if (mText.indexOf('Đã làm chủ') !== -1) {
        mistakesBadge.setAttribute('data-badge-state', 'mastered');
      } else if (mText.indexOf('Cần ôn') !== -1) {
        mistakesBadge.setAttribute('data-badge-state', 'pending');
      }
    }

    var analyticsBadge = document.getElementById('analytics-mode-badge');
    if (analyticsBadge) {
      var aText = analyticsBadge.textContent || '';
      if (aText.indexOf('Chưa có dữ liệu') !== -1) {
        analyticsBadge.setAttribute('data-badge-state', 'empty');
      } else {
        analyticsBadge.setAttribute('data-badge-state', 'ready');
      }
    }
  }

  function enhanceAnalyticsContentArea(explicitTheme) {
    runGuardedDomUpdate(function () {
      initAnalyticsStaticControls();
      updateKpiMicroMeters();
      syncLobbyBadgesContrast();

      var container = document.getElementById('analytics-content-area');
      if (!container) {
        return;
      }

      // 1. Gắn class chuẩn .analytics-chart-box & .analytics-table-box lên các .analytics-panel-card
      var panelCards = container.querySelectorAll('.analytics-panel-card');
      for (var i = 0; i < panelCards.length; i += 1) {
        var card = panelCards[i];
        if (card.querySelector('.radar-svg-wrapper')) {
          card.classList.add('analytics-chart-box', 'analytics-chart-box--radar');
        } else if (card.querySelector('.trend-bars-container')) {
          card.classList.add('analytics-chart-box', 'analytics-chart-box--trend');
        } else if (card.querySelector('.analytics-table-wrap')) {
          card.classList.add('analytics-table-box');
          card.style.marginTop = '0px';
        }

        // Khử màu chữ inline cứng trên các đoạn mô tả con trực tiếp trong panel card
        var childParagraphs = card.querySelectorAll(':scope > p');
        for (var pIdx = 0; pIdx < childParagraphs.length; pIdx += 1) {
          childParagraphs[pIdx].classList.add('anl-panel-desc');
        }
      }

      // 2. Nâng cấp biểu đồ cột Diễn biến điểm số (.trend-bars-container)
      var trendWrap = container.querySelector('.trend-bars-container');
      if (trendWrap) {
        var legendEl = trendWrap.nextElementSibling;
        if (legendEl && legendEl.tagName === 'DIV') {
          legendEl.classList.add('anl-trend-legend');
        }

        var barCols = trendWrap.querySelectorAll('.trend-bar-col');
        for (var b = 0; b < barCols.length; b += 1) {
          var col = barCols[b];
          var scoreEl = col.querySelector('.trend-bar-score');
          var scoreNum = scoreEl ? parseFloat(scoreEl.textContent) : NaN;
          if (!isNaN(scoreNum)) {
            if (scoreNum >= 8.0) {
              col.setAttribute('data-tier', 'high');
            } else if (scoreNum < 5.0) {
              col.setAttribute('data-tier', 'low');
            } else {
              col.setAttribute('data-tier', 'mid');
            }
          }

          var rawTitle = col.dataset.dclsTipText || col.getAttribute('title') || '';
          if (rawTitle) {
            col.removeAttribute('title');
            col.setAttribute('tabindex', '0');
            col.setAttribute('role', 'graphics-symbol');
            col.setAttribute('aria-label', rawTitle.replace(/\n+/g, ' · '));
            bindTooltipInteractions(col, rawTitle);
          }
        }
      } else {
        // Trường hợp trend rỗng
        var trendCard = container.querySelector('.analytics-main-grid > div > .analytics-panel-card');
        if (trendCard) {
          trendCard.classList.add('analytics-chart-box', 'analytics-chart-box--trend');
          var emptyDiv = trendCard.querySelector(':scope > div:not(.analytics-panel-header)');
          if (emptyDiv) {
            emptyDiv.classList.add('anl-trend-empty');
          }
        }
      }

      // 3. Nâng cấp cột Nhận định Điểm mạnh / Điểm yếu (.insights-column)
      var insightCards = container.querySelectorAll('.insight-card');
      for (var ic = 0; ic < insightCards.length; ic += 1) {
        var iCard = insightCards[ic];
        var notes = iCard.querySelectorAll(':scope > div:not(.insight-title), :scope > p, :scope > div > span');
        for (var n = 0; n < notes.length; n += 1) {
          if (!notes[n].querySelector('button')) {
            notes[n].classList.add('anl-insight-note');
          }
        }
        var ctaBtn = iCard.querySelector('button');
        if (ctaBtn) {
          ctaBtn.classList.add('anl-insight-cta');
        }
      }

      // 4. Chuẩn hóa Bảng dữ liệu tiếp cận (.analytics-table-wrap & .analytics-table)
      var tableWrap = container.querySelector('.analytics-table-wrap');
      if (tableWrap) {
        if (!tableWrap.hasAttribute('tabindex')) {
          tableWrap.setAttribute('tabindex', '0');
        }
        if (!tableWrap.getAttribute('role')) {
          tableWrap.setAttribute('role', 'region');
        }
        if (!tableWrap.getAttribute('aria-label')) {
          tableWrap.setAttribute('aria-label', 'Bảng số liệu năng lực học tập Lịch sử theo từng mảng kiến thức');
        }

        var rows = tableWrap.querySelectorAll('tbody tr');
        for (var r = 0; r < rows.length; r += 1) {
          var cells = rows[r].querySelectorAll('td');
          if (cells.length >= 4) {
            var subDesc = cells[0].querySelector('div');
            if (subDesc) {
              subDesc.classList.add('anl-axis-desc');
            }

            var accStrong = cells[3].querySelector('strong');
            if (accStrong && !cells[3].querySelector('.anl-cell-acc-wrap')) {
              var accText = accStrong.textContent.trim();
              var pctNum = parseFloat(accText.replace('%', ''));
              accStrong.style.removeProperty('color');

              if (!isNaN(pctNum)) {
                var tierClass = pctNum >= 75
                  ? 'anl-acc-value--high'
                  : (pctNum >= 55 ? 'anl-acc-value--mid' : 'anl-acc-value--low');
                accStrong.classList.add(tierClass);

                var wrapSpan = document.createElement('span');
                wrapSpan.className = 'anl-cell-acc-wrap ' + tierClass;
                accStrong.parentNode.insertBefore(wrapSpan, accStrong);
                wrapSpan.appendChild(accStrong);

                var barTrack = document.createElement('span');
                barTrack.className = 'anl-cell-acc-bar';
                barTrack.setAttribute('aria-hidden', 'true');
                var barFill = document.createElement('span');
                barFill.style.width = Math.max(4, Math.min(100, pctNum)) + '%';
                barTrack.appendChild(barFill);
                wrapSpan.appendChild(barTrack);
              }
            }
          }
        }
      }

      // 5. Đồng bộ sắc độ SVG biểu đồ Radar theo chế độ Sáng / Tối
      syncRadarSvgContrast(explicitTheme);
    });
  }

  // ==========================================================================
  // PHẦN 4: ĐẤU NỐI KHÔNG XÂM LẤN & LẮNG NGHE dcls-theme-change (T0585–T0588)
  // ==========================================================================
  function wrapExistingRenderFunctions() {
    if (typeof window.renderMistakesNotebook === 'function' && !window.renderMistakesNotebook.__dclsA28Wrapped) {
      var origRenderMistakes = window.renderMistakesNotebook;
      var wrappedMistakes = function () {
        var res = origRenderMistakes.apply(this, arguments);
        enhanceMistakesContentArea();
        return res;
      };
      wrappedMistakes.__dclsA28Wrapped = true;
      window.renderMistakesNotebook = wrappedMistakes;
    }

    if (typeof window.clearMistakesFilter === 'function' && !window.clearMistakesFilter.__dclsA28Wrapped) {
      var origClearFilter = window.clearMistakesFilter;
      var wrappedClear = function () {
        var res = origClearFilter.apply(this, arguments);
        syncMistakesClearButton();
        syncMistakesQuickChips();
        return res;
      };
      wrappedClear.__dclsA28Wrapped = true;
      window.clearMistakesFilter = wrappedClear;
    }

    if (typeof window.renderAnalyticsDashboard === 'function' && !window.renderAnalyticsDashboard.__dclsA28Wrapped) {
      var origRenderAnalytics = window.renderAnalyticsDashboard;
      var wrappedAnalytics = function () {
        var res = origRenderAnalytics.apply(this, arguments);
        enhanceAnalyticsContentArea();
        return res;
      };
      wrappedAnalytics.__dclsA28Wrapped = true;
      window.renderAnalyticsDashboard = wrappedAnalytics;
    }

    if (typeof window.updateMistakesCountBadges === 'function' && !window.updateMistakesCountBadges.__dclsA28Wrapped) {
      var origUpdateMistakesBadges = window.updateMistakesCountBadges;
      var wrappedMistakesBadges = function () {
        var res = origUpdateMistakesBadges.apply(this, arguments);
        syncLobbyBadgesContrast();
        return res;
      };
      wrappedMistakesBadges.__dclsA28Wrapped = true;
      window.updateMistakesCountBadges = wrappedMistakesBadges;
    }

    if (typeof window.updateAnalyticsCountBadges === 'function' && !window.updateAnalyticsCountBadges.__dclsA28Wrapped) {
      var origUpdateAnalyticsBadges = window.updateAnalyticsCountBadges;
      var wrappedAnalyticsBadges = function () {
        var res = origUpdateAnalyticsBadges.apply(this, arguments);
        syncLobbyBadgesContrast();
        return res;
      };
      wrappedAnalyticsBadges.__dclsA28Wrapped = true;
      window.updateAnalyticsCountBadges = wrappedAnalyticsBadges;
    }
  }

  function attachPanelMutationObservers() {
    if (typeof MutationObserver === 'undefined') {
      return;
    }

    var mistakesArea = document.getElementById('mistakes-content-area');
    if (mistakesArea && !mistakesArea._dclsA28Observed) {
      mistakesArea._dclsA28Observed = true;
      var mObserver = new MutationObserver(function () {
        if (!isMutatingInternal) {
          enhanceMistakesContentArea();
        }
      });
      mObserver.observe(mistakesArea, { childList: true });
    }

    var analyticsArea = document.getElementById('analytics-content-area');
    if (analyticsArea && !analyticsArea._dclsA28Observed) {
      analyticsArea._dclsA28Observed = true;
      var aObserver = new MutationObserver(function () {
        if (!isMutatingInternal) {
          enhanceAnalyticsContentArea();
        }
      });
      aObserver.observe(analyticsArea, { childList: true });
    }

    // Giám sát dự phòng nếu data-theme trên <html> hoặc class trên <body> đổi trực tiếp
    if (document.documentElement && !document.documentElement._dclsA28ThemeObserved) {
      document.documentElement._dclsA28ThemeObserved = true;
      var rootThemeObs = new MutationObserver(function () {
        syncRadarSvgContrast();
        syncLobbyBadgesContrast();
      });
      rootThemeObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }

    if (document.body && !document.body._dclsA28BodyThemeObserved) {
      document.body._dclsA28BodyThemeObserved = true;
      var bodyThemeObs = new MutationObserver(function () {
        syncRadarSvgContrast();
        syncLobbyBadgesContrast();
      });
      bodyThemeObs.observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
  }

  function handleThemeChangeEvent(event) {
    var incomingTheme = event && event.detail ? event.detail.theme : null;
    syncRadarSvgContrast(incomingTheme);
    syncLobbyBadgesContrast();
  }

  function boot() {
    wrapExistingRenderFunctions();
    initMistakesStaticControls();
    initAnalyticsStaticControls();
    enhanceMistakesContentArea();
    enhanceAnalyticsContentArea();
    attachPanelMutationObservers();
  }

  // Lắng nghe sự kiện đổi chủ đề chính thức từ theme-controller.js
  window.addEventListener('dcls-theme-change', handleThemeChangeEvent);

  // Ẩn tooltip nổi khi cuộn trang hoặc nhấn phím Escape
  window.addEventListener('scroll', function () {
    if (activeTooltipAnchor) {
      hideBiTooltip();
    }
  }, { passive: true });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && activeTooltipAnchor) {
      hideBiTooltip();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Đảm bảo bọc hàm thành công ngay cả khi script được đặt defer hoặc nạp trước script cuối trang
  window.addEventListener('load', function () {
    wrapExistingRenderFunctions();
    syncRadarSvgContrast();
    syncLobbyBadgesContrast();
  });

  // Xuất API sạch để kiểm thử & tích hợp hệ thống
  window.DclsThaoTruongAnalytics = {
    getActiveTheme: getActiveTheme,
    syncTheme: syncRadarSvgContrast,
    enhanceMistakesPanel: enhanceMistakesContentArea,
    enhanceAnalyticsPanel: enhanceAnalyticsContentArea
  };
})(window, document);
