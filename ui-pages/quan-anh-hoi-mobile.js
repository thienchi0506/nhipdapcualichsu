/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — QUẦN ANH HỘI MOBILE TOPIC FILTER & SIDEBAR/DIALOG A11Y
 * File        : ui-pages/quan-anh-hoi-mobile.js
 * Agent ID    : A43 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Mục Chính   : 5 (Quản lý bởi Tổng Công Trình Sư LEAD-05)
 * Task Range  : T0883-T0903
 * Chức năng   :
 *   1. [T0896-T0898] Khởi tạo Thanh lọc nhanh Chủ đề Di động (#qah-mobile-topic-bar)
 *      hiển thị tự động trên màn hình <= 768px (khi #qah-sidebar-left và
 *      #qah-sidebar-right ẩn đi), giúp học sinh lọc 15+ chuyên mục Lịch sử
 *      ngay đầu bảng tin bằng một chạm.
 *   2. [T0899-T0900] Ngăn kéo <dialog id="qah-mobile-topics-dialog"> toàn phần:
 *      tích hợp tìm kiếm tiếng Việt không dấu tức thời, đồng bộ số lượng bài
 *      thực tế (tabular-nums) từ #qah-highlight-topics-track, và phản chiếu
 *      danh sách "Thảo luận sôi nổi" (#qah-trending-list) từ cột phải bị ẩn.
 *   3. [T0901-T0902] Đồng bộ trạng thái 2 chiều thời gian thực (MutationObserver)
 *      với window.boLocHienTai, window.doiChuDeTuSidebar, #qah-topics-menu,
 *      #viewer-topic-select và .feed-filter-btn — bảo toàn 100% logic Firebase,
 *      Cloudinary và kiểm duyệt quản trị viên.
 *   4. [T0903] Chuẩn hóa A11y & Điều hướng bàn phím WCAG 2.2 cho #qah-topics-menu,
 *      #qah-trending-list (kích hoạt Enter/Space), hoàn trả tiêu điểm (focus)
 *      cho #forum-report-dialog & #qah-image-lightbox, và tự động đo chiều cao
 *      .site-header.qah-header bằng ResizeObserver để neo sticky chuẩn xác.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_QAH_MOBILE_READY__) return;
  window.__DCLS_QAH_MOBILE_READY__ = true;

  var MOBILE_BREAKPOINT = 768;
  var BAR_ID = 'qah-mobile-topic-bar';
  var DIALOG_ID = 'qah-mobile-topics-dialog';

  // Biểu tượng mặc định cho các chuyên mục chuẩn (dự phòng khi DOM đọc sớm)
  var DEFAULT_TOPIC_ICONS = {
    'all': '🌟',
    'Bạch Đằng 938': '🌊',
    'Như Nguyệt 1077': '🎋',
    'Khảo Cứu Bảo Vật': '🏺',
    'Chiến Thuật Quân Sự': '⚔️',
    'Di Sản Biển Đảo': '🗺️',
    'Hỏi Đáp Ôn Thi GDPT': '🎯',
    'Nhân vật lịch sử': '👑',
    'Triều đại và nhà nước': '🏛️',
    'Kháng chiến và chiến trận': '🛡️',
    'Di tích và di sản': '🏯',
    'Văn hóa và đời sống': '🎭',
    'Tư liệu và khảo cứu': '📜',
    'Phương pháp học lịch sử': '💡',
    'Lịch sử thế giới': '🌍',
    'Hỏi đáp ôn tập': '❓'
  };

  var state = {
    topics: [],
    countsMap: Object.create(null),
    orderRank: Object.create(null),
    activeTopic: 'all',
    searchQuery: '',
    lastDialogTrigger: null,
    syncScheduled: false,
    cuonToiChuDeWrapped: false
  };

  /* ------------------------------------------------------------------------
     1. TIỆN ÍCH CHUẨN HÓA CHUỖI TIẾNG VIỆT & CHUYỂN ĐỘNG
     ------------------------------------------------------------------------ */
  function boDauTiengViet(str) {
    if (!str) return '';
    return String(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function nguoiDungGiamChuyenDong() {
    try {
      return !!(
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  function laManHinhDiDong() {
    return (window.innerWidth || document.documentElement.clientWidth || 1024) <= MOBILE_BREAKPOINT;
  }

  function lamSachNhanOption(rawText) {
    if (!rawText) return '';
    // Gỡ bỏ biểu tượng đầu dòng kiểu "📜 Bạch Đằng 938" hoặc "🌟 Tất cả..."
    return String(rawText)
      .replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*/u, '')
      .trim();
  }

  /* ------------------------------------------------------------------------
     2. THU THẬP CHỦ ĐỀ, THỐNG KÊ BÀI VIẾT & CHỦ ĐỀ ĐANG CHỌN TỪ DOM GỐC
     ------------------------------------------------------------------------ */
  function layChuDeDangChon() {
    if (typeof window.boLocHienTai === 'string' && window.boLocHienTai.trim()) {
      return window.boLocHienTai.trim();
    }
    var activeSidebarBtn = document.querySelector('#qah-topics-menu .qah-topic-btn.active');
    if (activeSidebarBtn) {
      var btnTopic = activeSidebarBtn.getAttribute('data-topic');
      if (btnTopic) return btnTopic;
    }
    var viewerSelect = document.getElementById('viewer-topic-select');
    if (viewerSelect && viewerSelect.value) {
      return viewerSelect.value;
    }
    return 'all';
  }

  function capNhatThongKeTuDaiNoiBat() {
    var counts = Object.create(null);
    var ranks = Object.create(null);
    var cards = document.querySelectorAll('#qah-highlight-topics-track .qah-topic-strip-card[data-topic]');

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var key = (card.getAttribute('data-topic') || '').trim();
      if (!key) continue;
      ranks[key] = i + 1;

      var statEl = card.querySelector('.qah-topic-strip-stat');
      if (statEl) {
        var text = (statEl.textContent || '').trim();
        var match = text.match(/^(\d+)\s+bài/i);
        if (match) {
          counts[key] = parseInt(match[1], 10) || 0;
        }
      }
    }

    state.countsMap = counts;
    state.orderRank = ranks;
  }

  function thuThapDanhSachChuDe() {
    capNhatThongKeTuDaiNoiBat();

    var seen = Object.create(null);
    var list = [];

    function themChuDe(key, label, icon, baseIndex) {
      var cleanKey = (key || '').trim();
      if (!cleanKey || seen[cleanKey]) return;
      seen[cleanKey] = true;

      var resolvedIcon = icon || DEFAULT_TOPIC_ICONS[cleanKey] || '📜';
      var resolvedLabel = (label || '').trim() || (cleanKey === 'all' ? 'Tất cả' : cleanKey);
      if (cleanKey === 'all' && resolvedLabel.length > 18) {
        resolvedLabel = 'Tất cả chủ đề';
      }

      list.push({
        key: cleanKey,
        label: resolvedLabel,
        shortLabel: cleanKey === 'all' ? 'Tất cả' : resolvedLabel,
        icon: resolvedIcon,
        searchNorm: boDauTiengViet(resolvedLabel + ' ' + cleanKey),
        baseIndex: baseIndex
      });
    }

    // 1. Nguồn chính: Danh sách 16 nút chủ đề trong #qah-topics-menu (Sidebar Trái)
    var sidebarBtns = document.querySelectorAll('#qah-topics-menu .qah-topic-btn[data-topic]');
    for (var i = 0; i < sidebarBtns.length; i++) {
      var btn = sidebarBtns[i];
      var key = btn.getAttribute('data-topic');
      var spans = btn.querySelectorAll('span');
      var icon = spans.length > 0 ? (spans[0].textContent || '').trim() : '';
      var label = spans.length > 1 ? (spans[1].textContent || '').trim() : (btn.textContent || '').trim();
      themChuDe(key, label, icon, i);
    }

    // 2. Dự phòng nếu #qah-topics-menu chưa render
    if (list.length === 0) {
      var fallbackKeys = Object.keys(DEFAULT_TOPIC_ICONS);
      for (var k = 0; k < fallbackKeys.length; k++) {
        var fKey = fallbackKeys[k];
        themChuDe(fKey, fKey === 'all' ? 'Tất cả chủ đề' : fKey, DEFAULT_TOPIC_ICONS[fKey], k);
      }
    }

    // 3. Nguồn bổ sung: Chủ đề tự nhập từ #viewer-topic-select (dữ liệu thực Firestore)
    var viewerSelect = document.getElementById('viewer-topic-select');
    if (viewerSelect && viewerSelect.options) {
      for (var j = 0; j < viewerSelect.options.length; j++) {
        var opt = viewerSelect.options[j];
        var optVal = (opt.value || '').trim();
        if (!optVal || seen[optVal]) continue;
        var optLabel = lamSachNhanOption(opt.textContent || optVal);
        themChuDe(optVal, optLabel, DEFAULT_TOPIC_ICONS[optVal] || '📜', 100 + j);
      }
    }

    // 4. Sắp xếp thông minh: 'all' luôn đứng đầu, tiếp theo ưu tiên chuyên mục đang có bài sôi nổi
    list.sort(function (a, b) {
      if (a.key === 'all') return -1;
      if (b.key === 'all') return 1;
      var countA = state.countsMap[a.key] || 0;
      var countB = state.countsMap[b.key] || 0;
      if (countA > 0 && countB === 0) return -1;
      if (countB > 0 && countA === 0) return 1;
      var rankA = state.orderRank[a.key] || 999;
      var rankB = state.orderRank[b.key] || 999;
      if (rankA !== rankB) return rankA - rankB;
      return a.baseIndex - b.baseIndex;
    });

    state.topics = list;
    state.activeTopic = layChuDeDangChon();
  }

  /* ------------------------------------------------------------------------
     3. XÂY DỰNG THANH LỌC NHANH CHỦ ĐỀ DI ĐỘNG (#qah-mobile-topic-bar)
     ------------------------------------------------------------------------ */
  function taoThanhLocNhanhDiDong() {
    var mainFeed = document.getElementById('qah-main-feed');
    if (!mainFeed) return null;

    var existing = document.getElementById(BAR_ID);
    if (existing) return existing;

    var bar = document.createElement('nav');
    bar.id = BAR_ID;
    bar.className = 'qah-mobile-topic-bar';
    bar.setAttribute('aria-label', 'Thanh lọc nhanh chuyên mục Lịch sử trên di động');

    // Hàng trên: Nhãn trạng thái chuyên mục + nút Xóa lọc + nút Mở toàn bộ danh mục
    var topRow = document.createElement('div');
    topRow.className = 'qah-mobile-topic-bar__top';

    var labelEl = document.createElement('span');
    labelEl.className = 'qah-mobile-topic-bar__label';
    labelEl.id = 'qah-mobile-active-label';
    labelEl.textContent = '📚 Chuyên mục Đàm luận';

    var actionsWrap = document.createElement('div');
    actionsWrap.className = 'qah-mobile-topic-bar__actions';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.id = 'qah-mobile-topic-reset';
    resetBtn.className = 'qah-mobile-topic-reset';
    resetBtn.hidden = true;
    resetBtn.setAttribute('aria-label', 'Bỏ lọc chuyên mục, xem tất cả bài viết');
    resetBtn.textContent = '× Tất cả';
    resetBtn.addEventListener('click', function () {
      chonChuDeDiDong('all', { scrollFeed: true });
    });

    var sheetBtn = document.createElement('button');
    sheetBtn.type = 'button';
    sheetBtn.id = 'qah-mobile-topics-sheet-btn';
    sheetBtn.className = 'qah-mobile-topic-sheet-btn';
    sheetBtn.setAttribute('aria-haspopup', 'dialog');
    sheetBtn.setAttribute('aria-controls', DIALOG_ID);
    sheetBtn.textContent = '☰ Danh mục';
    sheetBtn.addEventListener('click', function () {
      moNganKeoChuDeDiDong(sheetBtn);
    });

    actionsWrap.appendChild(resetBtn);
    actionsWrap.appendChild(sheetBtn);
    topRow.appendChild(labelEl);
    topRow.appendChild(actionsWrap);

    // Hàng dưới: Dải chip vuốt ngang (WAI-ARIA tablist)
    var track = document.createElement('div');
    track.id = 'qah-mobile-topic-track';
    track.className = 'qah-mobile-topic-track';
    track.setAttribute('role', 'tablist');
    track.setAttribute('aria-label', 'Chọn nhanh chủ đề lịch sử');

    // Sự kiện ủy quyền click & bàn phím mũi tên trên dải chip
    track.addEventListener('click', function (event) {
      var chip = event.target.closest('.qah-mobile-chip[data-mobile-topic]');
      if (!chip) return;
      var topic = chip.getAttribute('data-mobile-topic') || 'all';
      chonChuDeDiDong(topic, { scrollFeed: true });
    });

    track.addEventListener('keydown', function (event) {
      var chips = Array.prototype.slice.call(
        track.querySelectorAll('.qah-mobile-chip[data-mobile-topic]')
      );
      if (!chips.length) return;
      var current = event.target.closest('.qah-mobile-chip[data-mobile-topic]');
      var idx = chips.indexOf(current);
      if (idx === -1) return;

      var nextIdx = -1;
      if (event.key === 'ArrowRight') {
        nextIdx = (idx + 1) % chips.length;
      } else if (event.key === 'ArrowLeft') {
        nextIdx = (idx - 1 + chips.length) % chips.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = chips.length - 1;
      }

      if (nextIdx !== -1) {
        event.preventDefault();
        chips[nextIdx].focus();
        chips[nextIdx].scrollIntoView({
          behavior: nguoiDungGiamChuyenDong() ? 'auto' : 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    });

    bar.appendChild(topRow);
    bar.appendChild(track);

    // Chèn ngay phía trên #qah-composer-wrapper để ngón cái chạm tới thuận tiện nhất
    var composerWrapper = document.getElementById('qah-composer-wrapper');
    if (composerWrapper && composerWrapper.parentNode === mainFeed) {
      mainFeed.insertBefore(bar, composerWrapper);
    } else {
      mainFeed.insertBefore(bar, mainFeed.firstChild);
    }

    return bar;
  }

  /* ------------------------------------------------------------------------
     4. XÂY DỰNG NGĂN KÉO CHUYÊN MỤC TOÀN PHẦN (<dialog id="qah-mobile-topics-dialog">)
     ------------------------------------------------------------------------ */
  function taoNganKeoChuDeDiDong() {
    var existing = document.getElementById(DIALOG_ID);
    if (existing) return existing;
    if (!document.body) return null;

    var dialog = document.createElement('dialog');
    dialog.id = DIALOG_ID;
    dialog.className = 'qah-mobile-topics-dialog';
    dialog.setAttribute('aria-labelledby', 'qah-mobile-sheet-title');

    // Đóng khi chạm vào nền mờ bên ngoài (light dismiss)
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dongNganKeoChuDeDiDong();
      }
    });

    dialog.addEventListener('close', function () {
      khoiPhucFocusSauKhiDongDialog();
    });

    var sheet = document.createElement('div');
    sheet.className = 'qah-mobile-sheet';

    // Header ngăn kéo
    var header = document.createElement('div');
    header.className = 'qah-mobile-sheet__header';

    var title = document.createElement('h3');
    title.id = 'qah-mobile-sheet-title';
    title.className = 'qah-mobile-sheet__title';
    title.textContent = '📚 Danh mục Chuyên đề Sử học';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'qah-mobile-sheet__close';
    closeBtn.setAttribute('aria-label', 'Đóng danh mục chuyên đề');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', function () {
      dongNganKeoChuDeDiDong();
    });

    header.appendChild(title);
    header.appendChild(closeBtn);

    // Ô tìm kiếm nhanh có/không dấu
    var searchWrap = document.createElement('div');
    searchWrap.className = 'qah-mobile-sheet__search-wrap';

    var searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.id = 'qah-mobile-topic-search';
    searchInput.className = 'qah-mobile-sheet__search';
    searchInput.placeholder = '🔍 Tìm nhanh: Bạch Đằng, Ôn thi, Nhân vật…';
    searchInput.autocomplete = 'off';
    searchInput.setAttribute('aria-label', 'Tìm nhanh chuyên đề lịch sử');

    searchInput.addEventListener('input', function () {
      state.searchQuery = searchInput.value || '';
      renderNoiDungNganKeo();
    });

    searchInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        var firstItem = dialog.querySelector('.qah-mobile-sheet__item[data-mobile-topic]');
        if (firstItem) {
          event.preventDefault();
          var targetTopic = firstItem.getAttribute('data-mobile-topic') || 'all';
          dongNganKeoChuDeDiDong();
          chonChuDeDiDong(targetTopic, { scrollFeed: true });
        }
      }
    });

    searchWrap.appendChild(searchInput);

    // Thân ngăn kéo: Thảo luận sôi nổi (từ #qah-trending-list) + Lưới toàn bộ chủ đề
    var body = document.createElement('div');
    body.className = 'qah-mobile-sheet__body';

    var trendingWrap = document.createElement('section');
    trendingWrap.id = 'qah-mobile-sheet-trending-wrap';
    trendingWrap.setAttribute('aria-label', 'Thảo luận sôi nổi hôm nay');

    var trendingLabel = document.createElement('p');
    trendingLabel.className = 'qah-mobile-sheet__section-label';
    trendingLabel.textContent = '🔥 Đang thảo luận sôi nổi';

    var trendingList = document.createElement('div');
    trendingList.id = 'qah-mobile-sheet-trending';
    trendingList.className = 'qah-mobile-sheet__trending';

    trendingWrap.appendChild(trendingLabel);
    trendingWrap.appendChild(trendingList);

    var gridWrap = document.createElement('section');
    gridWrap.setAttribute('aria-label', 'Tất cả chuyên mục đàm luận');

    var gridLabel = document.createElement('p');
    gridLabel.id = 'qah-mobile-sheet-grid-label';
    gridLabel.className = 'qah-mobile-sheet__section-label';
    gridLabel.textContent = '📜 Tất cả chuyên mục';

    var grid = document.createElement('div');
    grid.id = 'qah-mobile-sheet-grid';
    grid.className = 'qah-mobile-sheet__grid';

    gridWrap.appendChild(gridLabel);
    gridWrap.appendChild(grid);

    body.appendChild(trendingWrap);
    body.appendChild(gridWrap);

    // Ủy quyền sự kiện click cho cả khối Trending và Lưới chuyên mục
    body.addEventListener('click', function (event) {
      var targetBtn = event.target.closest('[data-mobile-topic]');
      if (!targetBtn) return;
      var chosenTopic = targetBtn.getAttribute('data-mobile-topic') || 'all';
      dongNganKeoChuDeDiDong();
      chonChuDeDiDong(chosenTopic, { scrollFeed: true });
    });

    sheet.appendChild(header);
    sheet.appendChild(searchWrap);
    sheet.appendChild(body);
    dialog.appendChild(sheet);

    document.body.appendChild(dialog);
    return dialog;
  }

  function moNganKeoChuDeDiDong(triggerEl) {
    var dialog = taoNganKeoChuDeDiDong();
    if (!dialog) return;

    state.lastDialogTrigger = triggerEl || document.activeElement;
    state.searchQuery = '';
    var searchInput = document.getElementById('qah-mobile-topic-search');
    if (searchInput) searchInput.value = '';

    thuThapDanhSachChuDe();
    renderNoiDungNganKeo();

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function dongNganKeoChuDeDiDong() {
    var dialog = document.getElementById(DIALOG_ID);
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      khoiPhucFocusSauKhiDongDialog();
    }
  }

  function khoiPhucFocusSauKhiDongDialog() {
    var trigger = state.lastDialogTrigger;
    state.lastDialogTrigger = null;
    if (trigger && typeof trigger.focus === 'function' && document.contains(trigger)) {
      try {
        trigger.focus({ preventScroll: true });
      } catch (_) {
        trigger.focus();
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. RENDER DẢI CHIP NGANG & NỘI DUNG NGĂN KÉO (100% DOM API AN TOÀN XSS)
     ------------------------------------------------------------------------ */
  function renderThanhChipDiDong(scrollActiveIntoView) {
    var bar = taoThanhLocNhanhDiDong();
    if (!bar) return;

    var track = document.getElementById('qah-mobile-topic-track');
    var labelEl = document.getElementById('qah-mobile-active-label');
    var resetBtn = document.getElementById('qah-mobile-topic-reset');
    var sheetBtn = document.getElementById('qah-mobile-topics-sheet-btn');
    if (!track) return;

    var activeKey = state.activeTopic || 'all';
    var activeTopicObj = null;
    for (var m = 0; m < state.topics.length; m++) {
      if (state.topics[m].key === activeKey) {
        activeTopicObj = state.topics[m];
        break;
      }
    }

    // Nếu người dùng đang chọn một chuyên mục mới chưa có trong mảng, chèn tạm để hiển thị ngay
    if (!activeTopicObj && activeKey !== 'all') {
      activeTopicObj = {
        key: activeKey,
        label: activeKey,
        shortLabel: activeKey,
        icon: DEFAULT_TOPIC_ICONS[activeKey] || '📜',
        searchNorm: boDauTiengViet(activeKey),
        baseIndex: 999
      };
      state.topics.splice(1, 0, activeTopicObj);
    }

    // Cập nhật tiêu đề trạng thái lọc & nút Xóa lọc
    if (labelEl) {
      if (activeKey === 'all') {
        labelEl.textContent = '📚 Lọc nhanh chuyên mục';
      } else {
        var iconTxt = activeTopicObj ? activeTopicObj.icon : '📜';
        var nameTxt = activeTopicObj ? activeTopicObj.shortLabel : activeKey;
        labelEl.textContent = iconTxt + ' ' + nameTxt;
      }
    }

    if (resetBtn) {
      resetBtn.hidden = activeKey === 'all';
    }

    if (sheetBtn) {
      var topicTotal = Math.max(0, state.topics.length - 1);
      sheetBtn.textContent = topicTotal > 0 ? '☰ ' + topicTotal + ' mục' : '☰ Danh mục';
    }

    // Render lại danh sách chip sạch sẽ
    var frag = document.createDocumentFragment();
    var activeChipEl = null;

    for (var i = 0; i < state.topics.length; i++) {
      var item = state.topics[i];
      var isActive = item.key === activeKey;
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'qah-mobile-chip' + (isActive ? ' is-active' : '');
      chip.setAttribute('role', 'tab');
      chip.setAttribute('aria-selected', isActive ? 'true' : 'false');
      chip.setAttribute('tabindex', isActive ? '0' : '-1');
      chip.setAttribute('data-mobile-topic', item.key);

      var iconSpan = document.createElement('span');
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = item.icon;

      var textSpan = document.createElement('span');
      textSpan.textContent = item.shortLabel;

      chip.appendChild(iconSpan);
      chip.appendChild(textSpan);

      var count = state.countsMap[item.key] || 0;
      if (count > 0) {
        var countBadge = document.createElement('span');
        countBadge.className = 'qah-mobile-chip__count';
        countBadge.textContent = String(count);
        chip.appendChild(countBadge);
      }

      if (isActive) activeChipEl = chip;
      frag.appendChild(chip);
    }

    track.textContent = '';
    track.appendChild(frag);

    if (scrollActiveIntoView && activeChipEl && laManHinhDiDong()) {
      window.requestAnimationFrame(function () {
        try {
          activeChipEl.scrollIntoView({
            behavior: nguoiDungGiamChuyenDong() ? 'auto' : 'smooth',
            block: 'nearest',
            inline: 'center'
          });
        } catch (_) {}
      });
    }
  }

  function thuThapTrendingTuSidebarPhai() {
    var results = [];
    var items = document.querySelectorAll('#qah-trending-list .qah-trending-item');
    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      var topicSpan = li.querySelector('.qah-trending-topic');
      var statsEl = li.querySelector('.qah-trending-stats');
      if (!topicSpan) continue;
      var rawTitle = (topicSpan.textContent || '').trim();
      // Cắt tiền tố "#1. " để lấy đúng tên chuyên mục gốc
      var cleanTopic = rawTitle.replace(/^#\d+\.\s*/, '').trim();
      if (!cleanTopic) continue;
      var metaText = statsEl ? (statsEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
      results.push({
        displayTitle: rawTitle,
        topicKey: cleanTopic,
        meta: metaText
      });
    }
    return results;
  }

  function renderNoiDungNganKeo() {
    var grid = document.getElementById('qah-mobile-sheet-grid');
    var gridLabel = document.getElementById('qah-mobile-sheet-grid-label');
    var trendingWrap = document.getElementById('qah-mobile-sheet-trending-wrap');
    var trendingContainer = document.getElementById('qah-mobile-sheet-trending');
    if (!grid) return;

    var queryNorm = boDauTiengViet(state.searchQuery);
    var activeKey = state.activeTopic || 'all';

    // 1. Phản chiếu Thảo luận sôi nổi (ẩn đi khi người dùng đang gõ tìm kiếm)
    if (trendingWrap && trendingContainer) {
      var trendingItems = queryNorm ? [] : thuThapTrendingTuSidebarPhai();
      if (trendingItems.length === 0) {
        trendingWrap.hidden = true;
      } else {
        trendingWrap.hidden = false;
        var tFrag = document.createDocumentFragment();
        for (var t = 0; t < trendingItems.length; t++) {
          var tr = trendingItems[t];
          var trBtn = document.createElement('button');
          trBtn.type = 'button';
          trBtn.className = 'qah-mobile-sheet__trending-btn';
          trBtn.setAttribute('data-mobile-topic', tr.topicKey);

          var trName = document.createElement('span');
          trName.textContent = '🔥 ' + tr.displayTitle;
          trBtn.appendChild(trName);

          if (tr.meta) {
            var trMeta = document.createElement('span');
            trMeta.className = 'qah-mobile-sheet__trending-meta';
            trMeta.textContent = tr.meta;
            trBtn.appendChild(trMeta);
          }
          tFrag.appendChild(trBtn);
        }
        trendingContainer.textContent = '';
        trendingContainer.appendChild(tFrag);
      }
    }

    // 2. Lọc & render lưới toàn bộ chuyên mục
    var filtered = [];
    for (var i = 0; i < state.topics.length; i++) {
      var item = state.topics[i];
      if (!queryNorm || item.searchNorm.indexOf(queryNorm) !== -1) {
        filtered.push(item);
      }
    }

    if (gridLabel) {
      gridLabel.textContent = queryNorm
        ? '🔍 Kết quả phù hợp (' + filtered.length + ')'
        : '📜 Tất cả chuyên mục (' + state.topics.length + ')';
    }

    var gFrag = document.createDocumentFragment();
    if (filtered.length === 0) {
      var emptyMsg = document.createElement('div');
      emptyMsg.className = 'qah-mobile-sheet__empty';
      emptyMsg.textContent = 'Không tìm thấy chuyên mục khớp từ khóa “' + state.searchQuery.trim() + '”.';
      gFrag.appendChild(emptyMsg);
    } else {
      for (var j = 0; j < filtered.length; j++) {
        var topicObj = filtered[j];
        var isCurrent = topicObj.key === activeKey;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qah-mobile-sheet__item' + (isCurrent ? ' is-active' : '');
        btn.setAttribute('data-mobile-topic', topicObj.key);
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');

        var mainSpan = document.createElement('span');
        mainSpan.className = 'qah-mobile-sheet__item-main';

        var iconEl = document.createElement('span');
        iconEl.setAttribute('aria-hidden', 'true');
        iconEl.textContent = topicObj.icon;

        var nameEl = document.createElement('span');
        nameEl.className = 'qah-mobile-sheet__item-name';
        nameEl.textContent = topicObj.label;

        mainSpan.appendChild(iconEl);
        mainSpan.appendChild(nameEl);
        btn.appendChild(mainSpan);

        var countVal = state.countsMap[topicObj.key] || 0;
        if (countVal > 0) {
          var badge = document.createElement('span');
          badge.className = 'qah-mobile-sheet__item-count';
          badge.textContent = String(countVal);
          btn.appendChild(badge);
        }

        gFrag.appendChild(btn);
      }
    }

    grid.textContent = '';
    grid.appendChild(gFrag);
  }

  /* ------------------------------------------------------------------------
     6. CHUYỂN ĐỔI CHỦ ĐỀ & ĐỒNG BỘ 2 CHIỀU VỚI HỆ THỐNG GỐC
     ------------------------------------------------------------------------ */
  function chonChuDeDiDong(topic, options) {
    var target = (topic || 'all').trim() || 'all';
    var opts = options || {};

    // Gọi hàm chính thức của Quần Anh Hội để bảo toàn 100% logic lưu trữ & đề xuất
    if (typeof window.doiChuDeTuSidebar === 'function') {
      window.doiChuDeTuSidebar(target);
    } else if (typeof window.doiChuDeXem === 'function') {
      window.doiChuDeXem(target);
    } else {
      var viewerSelect = document.getElementById('viewer-topic-select');
      if (viewerSelect) {
        viewerSelect.value = target;
        viewerSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    state.activeTopic = target;
    dongBoAriaSidebarTopics();
    renderThanhChipDiDong(true);

    var sheetDialog = document.getElementById(DIALOG_ID);
    if (sheetDialog && sheetDialog.open) {
      renderNoiDungNganKeo();
    }

    // Nếu người dùng đang cuộn quá sâu bên dưới, đưa nhẹ về đầu khu vực bài viết
    if (opts.scrollFeed && laManHinhDiDong()) {
      var feedSection = document.querySelector('.feed-section') || document.getElementById('posts-container');
      if (feedSection) {
        var rect = feedSection.getBoundingClientRect();
        if (rect.top < -120 || rect.top > window.innerHeight * 0.78) {
          feedSection.scrollIntoView({
            behavior: nguoiDungGiamChuyenDong() ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      }
    }
  }

  function lenLichDongBoGiaoDien(scrollChip) {
    if (state.syncScheduled) return;
    state.syncScheduled = true;
    window.requestAnimationFrame(function () {
      state.syncScheduled = false;
      var prevTopic = state.activeTopic;
      thuThapDanhSachChuDe();
      dongBoAriaSidebarTopics();
      renderThanhChipDiDong(Boolean(scrollChip || prevTopic !== state.activeTopic));

      var sheetDialog = document.getElementById(DIALOG_ID);
      if (sheetDialog && sheetDialog.open) {
        renderNoiDungNganKeo();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. CHUẨN HÓA A11Y SIDEBAR, DIALOG & STICKY OFFSET (T0901–T0903)
     ------------------------------------------------------------------------ */
  function dongBoAriaSidebarTopics() {
    var sidebarBtns = document.querySelectorAll('#qah-topics-menu .qah-topic-btn');
    for (var i = 0; i < sidebarBtns.length; i++) {
      var btn = sidebarBtns[i];
      var isActive = btn.classList.contains('active');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    }
  }

  function caiDatBanPhimSidebarVaDialog() {
    // 1. Điều hướng mũi tên lên/xuống cho #qah-topics-menu (Sidebar Trái)
    var topicsMenu = document.getElementById('qah-topics-menu');
    if (topicsMenu && !topicsMenu.dataset.dclsKeyBound) {
      topicsMenu.dataset.dclsKeyBound = 'true';
      topicsMenu.addEventListener('keydown', function (event) {
        var btns = Array.prototype.slice.call(topicsMenu.querySelectorAll('.qah-topic-btn'));
        if (!btns.length) return;
        var current = event.target.closest('.qah-topic-btn');
        var idx = btns.indexOf(current);
        if (idx === -1) return;

        var nextIdx = -1;
        if (event.key === 'ArrowDown') nextIdx = (idx + 1) % btns.length;
        else if (event.key === 'ArrowUp') nextIdx = (idx - 1 + btns.length) % btns.length;
        else if (event.key === 'Home') nextIdx = 0;
        else if (event.key === 'End') nextIdx = btns.length - 1;

        if (nextIdx !== -1) {
          event.preventDefault();
          btns[nextIdx].focus();
        }
      });
    }

    // 2. Kích hoạt phím Enter / Space cho thẻ Thảo luận sôi nổi (#qah-trending-list ở Sidebar Phải)
    var trendingList = document.getElementById('qah-trending-list');
    if (trendingList && !trendingList.dataset.dclsKeyBound) {
      trendingList.dataset.dclsKeyBound = 'true';
      trendingList.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        var item = event.target.closest('.qah-trending-item[role="button"]');
        if (!item) return;
        event.preventDefault();
        item.click();
      });
    }

    // 3. Hoàn trả tiêu điểm (focus) chuẩn WCAG 2.2 khi đóng #forum-report-dialog & #qah-image-lightbox
    var trackedDialogs = ['forum-report-dialog', 'qah-image-lightbox'];
    document.addEventListener(
      'click',
      function (event) {
        var reportTrigger = event.target.closest('[data-report-post], [data-report-comment]');
        if (reportTrigger) {
          state.lastDialogTrigger = reportTrigger;
          return;
        }
        var mediaTrigger = event.target.closest('.post-media, [onclick*="moXemAnhLon"]');
        if (mediaTrigger) {
          state.lastDialogTrigger = mediaTrigger;
        }
      },
      true
    );

    for (var d = 0; d < trackedDialogs.length; d++) {
      var dlg = document.getElementById(trackedDialogs[d]);
      if (dlg && !dlg.dataset.dclsFocusBound) {
        dlg.dataset.dclsFocusBound = 'true';
        dlg.addEventListener('close', function () {
          khoiPhucFocusSauKhiDongDialog();
        });
      }
    }
  }

  function nangCapNutChuDeNavbarDiDong() {
    if (state.cuonToiChuDeWrapped) return;
    if (typeof window.cuonToiChuDe !== 'function') return;

    var originalCuonToiChuDe = window.cuonToiChuDe;
    window.cuonToiChuDe = function (event) {
      if (laManHinhDiDong()) {
        if (event && typeof event.preventDefault === 'function') {
          event.preventDefault();
        }
        var triggerEl =
          (event && event.currentTarget) ||
          document.querySelector('#nav-item-topics a') ||
          document.getElementById('qah-mobile-topics-sheet-btn');
        moNganKeoChuDeDiDong(triggerEl);
        return;
      }
      return originalCuonToiChuDe.apply(this, arguments);
    };
    state.cuonToiChuDeWrapped = true;
  }

  function khoiTaoDoChieuCaoStickyHeader() {
    var header = document.getElementById('qah-header') || document.querySelector('.site-header.qah-header');
    if (!header) return;

    function capNhatBienSticky() {
      var rect = header.getBoundingClientRect();
      var h = Math.round(rect.height || 58);
      if (h > 20 && h < 220) {
        document.documentElement.style.setProperty('--qah-mobile-sticky-top', h + 6 + 'px');
        document.documentElement.style.setProperty('--qah-sticky-sidebar-top', h + 16 + 'px');
      }
    }

    capNhatBienSticky();
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(capNhatBienSticky);
      ro.observe(header);
    } else {
      window.addEventListener('resize', capNhatBienSticky, { passive: true });
    }
  }

  function khoiTaoQuanSatDongBoDOM() {
    // Quan sát thay đổi class .active trên #qah-topics-menu
    var topicsMenu = document.getElementById('qah-topics-menu');
    if (topicsMenu && 'MutationObserver' in window) {
      var menuObserver = new MutationObserver(function () {
        lenLichDongBoGiaoDien(true);
      });
      menuObserver.observe(topicsMenu, {
        subtree: true,
        attributes: true,
        attributeFilter: ['class']
      });
    }

    // Quan sát cập nhật thống kê thực tế trên #qah-highlight-topics-track
    var highlightTrack = document.getElementById('qah-highlight-topics-track');
    if (highlightTrack && 'MutationObserver' in window) {
      var trackObserver = new MutationObserver(function () {
        nangCapNutChuDeNavbarDiDong();
        lenLichDongBoGiaoDien(false);
      });
      trackObserver.observe(highlightTrack, {
        childList: true,
        subtree: false
      });
    }

    // Quan sát danh sách chuyên mục tự nhập trên #viewer-topic-select
    var viewerSelect = document.getElementById('viewer-topic-select');
    if (viewerSelect) {
      viewerSelect.addEventListener('change', function () {
        lenLichDongBoGiaoDien(true);
      });
      if ('MutationObserver' in window) {
        var selectObserver = new MutationObserver(function () {
          lenLichDongBoGiaoDien(false);
        });
        selectObserver.observe(viewerSelect, { childList: true });
      }
    }

    // Quan sát cập nhật Thảo luận sôi nổi trên #qah-trending-list
    var trendingList = document.getElementById('qah-trending-list');
    if (trendingList && 'MutationObserver' in window) {
      var trendingObserver = new MutationObserver(function () {
        var sheetDialog = document.getElementById(DIALOG_ID);
        if (sheetDialog && sheetDialog.open) {
          renderNoiDungNganKeo();
        }
      });
      trendingObserver.observe(trendingList, { childList: true });
    }

    window.addEventListener(
      'resize',
      function () {
        if (laManHinhDiDong()) {
          lenLichDongBoGiaoDien(false);
        } else {
          dongNganKeoChuDeDiDong();
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     8. KHỞI CHẠY AN TOÀN & XUẤT API HỖ TRỢ KIỂM ĐỊNH
     ------------------------------------------------------------------------ */
  function khoiTaoQuanAnhHoiMobile() {
    var mainFeed = document.getElementById('qah-main-feed');
    if (!mainFeed) return;

    taoThanhLocNhanhDiDong();
    taoNganKeoChuDeDiDong();
    thuThapDanhSachChuDe();
    dongBoAriaSidebarTopics();
    renderThanhChipDiDong(true);

    caiDatBanPhimSidebarVaDialog();
    khoiTaoDoChieuCaoStickyHeader();
    khoiTaoQuanSatDongBoDOM();
    nangCapNutChuDeNavbarDiDong();

    // Đợi module inline của quan-anh-hoi.html gắn xong window.cuonToiChuDe / dữ liệu ban đầu
    window.addEventListener(
      'load',
      function () {
        nangCapNutChuDeNavbarDiDong();
        lenLichDongBoGiaoDien(true);
      },
      { once: true }
    );
  }

  // Xuất API công khai nhẹ nhàng phục vụ tích hợp / kiểm thử của LEAD-05
  window.DCLSQuanAnhHoiMobile = {
    refresh: function () {
      lenLichDongBoGiaoDien(true);
    },
    selectTopic: function (topic) {
      chonChuDeDiDong(topic, { scrollFeed: true });
    },
    openTopicsSheet: function () {
      moNganKeoChuDeDiDong(document.getElementById('qah-mobile-topics-sheet-btn'));
    },
    closeTopicsSheet: dongNganKeoChuDeDiDong
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', khoiTaoQuanAnhHoiMobile, { once: true });
  } else {
    khoiTaoQuanAnhHoiMobile();
  }
})(window, document);
