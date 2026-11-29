/**
 * ==========================================================================
 * QUẦN ANH HỘI — FACEBOOK WEB UI 95% CONTROLLER & STREAMLINER
 * File: ui-pages/quan-anh-hoi-facebook.js
 * Description:
 *   Nâng cấp giao diện Quần Anh Hội giống 95% Facebook Web Desktop & Mobile,
 *   đồng thời thu gọn toàn bộ chức năng thừa / trùng lặp theo đúng triết lý
 *   Facebook:
 *   1. Header 56px chuẩn Facebook: Logo tròn + Ô tìm kiếm trực tiếp trên
 *      bảng tin + 5 Tab biểu tượng SVG ở giữa + Menu 9 chấm & Messenger ở phải.
 *   2. Sidebar Trái kiểu danh sách phẳng Facebook + nút "▾ Xem thêm / ▴ Ẩn bớt"
 *      thu gọn 11 chủ đề phụ.
 *   3. Khung Stories (Tin Lịch Sử 112x200px) đầu bảng tin + Ô "Bạn đang nghĩ gì?"
 *      2 tầng chuẩn Facebook.
 *   4. Hộp thoại "Tạo bài viết" (Modal 500px) thu gọn các trường phụ (Hashtag,
 *      Nhãn học thuật) vào thanh "Thêm vào bài viết của bạn".
 *   5. Khay 7 Cảm xúc Facebook (Thích, Yêu thích, Thương thương, Haha, Wow,
 *      Buồn, Phẫn nộ) trên mỗi bài viết + Thu gọn bình luận dài (>2 bình luận)
 *      + Lưu bài viết.
 *   6. Sidebar Phải: Danh bạ "Người liên hệ" có chấm xanh trực tuyến + Cửa sổ
 *      chat Messenger thu gọn ở góc phải dưới màn hình.
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_QAH_FACEBOOK_UI_READY__) return;
  window.__DCLS_QAH_FACEBOOK_UI_READY__ = true;

  var REACTIONS_STORAGE_KEY = 'dcls_qah_fb_reactions_v1';
  var SAVED_POSTS_STORAGE_KEY = 'dcls_qah_fb_saved_v1';

  var FB_REACTIONS = [
    { key: 'like',  emoji: '👍', label: 'Thích',         color: '#1877F2', bg: '#1877F2' },
    { key: 'love',  emoji: '❤️', label: 'Yêu thích',     color: '#F33E58', bg: '#F33E58' },
    { key: 'care',  emoji: '🥰', label: 'Thương thương', color: '#F33E58', bg: '#F7B928' },
    { key: 'haha',  emoji: '😆', label: 'Haha',          color: '#E99B13', bg: '#F7B928' },
    { key: 'wow',   emoji: '😮', label: 'Wow',           color: '#E99B13', bg: '#F7B928' },
    { key: 'sad',   emoji: '😢', label: 'Buồn',          color: '#E99B13', bg: '#F7B928' },
    { key: 'angry', emoji: '😡', label: 'Phẫn nộ',       color: '#E9710F', bg: '#E9710F' }
  ];

  var PRIMARY_TOPICS = [
    { key: 'all',                 icon: '📰', label: 'Bảng tin mới nhất',   cls: 'icon-blue' },
    { key: 'Bạch Đằng 938',       icon: '🌊', label: 'Bạch Đằng 938',       cls: 'icon-teal' },
    { key: 'Như Nguyệt 1077',     icon: '🎋', label: 'Như Nguyệt 1077',     cls: 'icon-green' },
    { key: 'Khảo Cứu Bảo Vật',    icon: '🏺', label: 'Khảo Cứu Bảo Vật',    cls: 'icon-orange' },
    { key: 'Hỏi Đáp Ôn Thi GDPT', icon: '🎯', label: 'Hỏi Đáp Ôn Thi THPT', cls: 'icon-purple' }
  ];

  var COLLAPSED_TOPICS = [
    { key: 'Chiến Thuật Quân Sự',       icon: '⚔️', label: 'Chiến Thuật Quân Sự' },
    { key: 'Di Sản Biển Đảo',           icon: '🗺️', label: 'Di Sản Biển Đảo' },
    { key: 'Nhân vật lịch sử',          icon: '👑', label: 'Nhân vật lịch sử' },
    { key: 'Triều đại và nhà nước',     icon: '🏛️', label: 'Triều đại & Nhà nước' },
    { key: 'Kháng chiến và chiến trận', icon: '🛡️', label: 'Kháng chiến & Chiến trận' },
    { key: 'Di tích và di sản',         icon: '🏯', label: 'Di tích & Di sản' },
    { key: 'Văn hóa và đời sống',       icon: '🎭', label: 'Văn hóa & Đời sống' },
    { key: 'Tư liệu và khảo cứu',       icon: '📜', label: 'Tư liệu & Khảo cứu' },
    { key: 'Phương pháp học lịch sử',   icon: '💡', label: 'Phương pháp học sử' },
    { key: 'Lịch sử thế giới',          icon: '🌍', label: 'Lịch sử thế giới' },
    { key: 'Hỏi đáp ôn tập',            icon: '❓', label: 'Hỏi đáp ôn tập' }
  ];

  var ONLINE_CONTACTS = [
    {
      id: 'su-quan-ai',
      name: 'Sử Quan Ảo AI',
      role: 'Trợ lý Sử học trực tuyến 24/7',
      avatar: '🤖',
      gradient: 'linear-gradient(135deg, #1877F2, #00C6FF)',
      greeting: 'Chào hiền sĩ! Ta là Sử Quan Ảo. Bạn cần tra cứu niên đại, nhân vật hay giải đề Lịch sử THPT nào hôm nay?'
    },
    {
      id: 'ngo-quyen',
      name: 'Tiền Ngô Vương Ngô Quyền',
      role: 'Chủ đề: Bạch Đằng 938',
      avatar: '🌊',
      gradient: 'linear-gradient(135deg, #0284C7, #1E3A8A)',
      greeting: 'Trận Bạch Đằng mùa đông năm 938 thắng ở chỗ nắm chắc con nước thủy triều và cọc gỗ lim bịt sắt!'
    },
    {
      id: 'ly-thuong-kiet',
      name: 'Thái Úy Lý Thường Kiệt',
      role: 'Chủ đề: Như Nguyệt 1077',
      avatar: '🎋',
      gradient: 'linear-gradient(135deg, #16A34A, #065F46)',
      greeting: 'Nam quốc sơn hà Nam đế cư! Bạn muốn đàm luận về phòng tuyến sông Như Nguyệt hay chiến lược Tiên phát chế nhân?'
    },
    {
      id: 'tran-hung-dao',
      name: 'Hưng Đạo Đại Vương',
      role: 'Chủ đề: Binh Thư Yếu Lược',
      avatar: '⚔️',
      gradient: 'linear-gradient(135deg, #DC2626, #7F1D1D)',
      greeting: 'Khoan thư sức dân để làm kế sâu rễ bền gốc, đó là thượng sách giữ nước muôn đời!'
    },
    {
      id: 'khao-co-gia',
      name: 'Viện Khảo Cổ & Bảo Tàng 3D',
      role: 'Chủ đề: 56 Bảo Vật 3D',
      avatar: '🏺',
      gradient: 'linear-gradient(135deg, #D97706, #78350F)',
      greeting: 'Chào bạn! Bảo tàng vừa cập nhật 56 bảo vật 3D Việt Nam và Thế giới kèm thuyết minh giọng đọc AI.'
    }
  ];

  var fbState = {
    leftExpanded: false,
    savedFilterActive: false,
    searchQuery: '',
    activeContactId: 'su-quan-ai',
    reactionsMap: loadJsonStorage(REACTIONS_STORAGE_KEY, {}),
    savedPostsMap: loadJsonStorage(SAVED_POSTS_STORAGE_KEY, {})
  };

  function loadJsonStorage(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJsonStorage(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     1. NÂNG CẤP HEADER 56PX CHUẨN FACEBOOK (LOGO + SEARCH + 5 TAB + 9-DOT MENU)
     ------------------------------------------------------------------------ */
  function upgradeHeaderToFacebook() {
    var navbar = document.querySelector('#qah-header .qah-navbar');
    if (!navbar || navbar.dataset.fbUpgraded === '1') return;
    navbar.dataset.fbUpgraded = '1';

    // 1.1 Cụm Trái: Logo tròn Facebook + Ô tìm kiếm pill
    var left = navbar.querySelector('.qah-navbar__left');
    var brand = navbar.querySelector('.qah-navbar__brand');
    if (brand && !brand.querySelector('.fb-brand-circle')) {
      var logoCircle = document.createElement('span');
      logoCircle.className = 'fb-brand-circle';
      logoCircle.textContent = 'f';
      logoCircle.title = 'Quần Anh Hội — Bảng Tin Lịch Sử';
      brand.insertBefore(logoCircle, brand.firstChild);
    }

    if (left && !document.getElementById('fb-qah-search-box')) {
      var searchBox = document.createElement('div');
      searchBox.className = 'fb-search-box';
      searchBox.id = 'fb-qah-search-box';
      searchBox.innerHTML =
        '<span class="fb-search-icon" aria-hidden="true">🔍</span>' +
        '<input type="search" id="fb-qah-search-input" class="fb-search-input" placeholder="Tìm kiếm trên Quần Anh Hội" aria-label="Tìm kiếm bài viết lịch sử">';
      left.appendChild(searchBox);

      var searchInput = searchBox.querySelector('#fb-qah-search-input');
      searchInput.addEventListener('input', function () {
        fbState.searchQuery = (this.value || '').trim().toLowerCase();
        applyLiveSearchAndSavedFilter();
      });
    }

    // 1.2 Cụm Giữa: 5 Tab Biểu tượng SVG chuẩn Facebook
    var center = navbar.querySelector('.qah-navbar__center');
    var oldTabs = center ? center.querySelector('.qah-nav-tabs') : null;
    if (oldTabs) oldTabs.classList.add('fb-legacy-hidden');

    if (center && !document.getElementById('fb-center-tabs')) {
      var tabsUl = document.createElement('div');
      tabsUl.id = 'fb-center-tabs';
      tabsUl.className = 'fb-center-tabs';
      tabsUl.setAttribute('role', 'navigation');
      tabsUl.setAttribute('aria-label', 'Tab chính Facebook Quần Anh Hội');
      tabsUl.innerHTML =
        '<button type="button" class="fb-center-tab active" data-fb-tab="feed" title="Trang chủ Bảng tin">' +
          '<svg viewBox="0 0 28 28"><path d="M14 2.25 2.5 12h3.25v12.25h6.5v-7.5h3.5v7.5h6.5V12h3.25L14 2.25z"/></svg>' +
        '</button>' +
        '<a href="trang-chinh.html?modal=video" class="fb-center-tab" data-fb-tab="video" title="Video Lịch Sử (Watch)">' +
          '<svg viewBox="0 0 28 28"><path d="M4.5 5A2.5 2.5 0 0 0 2 7.5v13A2.5 2.5 0 0 0 4.5 23h19a2.5 2.5 0 0 0 2.5-2.5v-13A2.5 2.5 0 0 0 23.5 5h-19zm7 4.75 7.5 4.25-7.5 4.25v-8.5z"/></svg>' +
        '</a>' +
        '<a href="trang-chinh.html?modal=bao-tang" class="fb-center-tab" data-fb-tab="museum" title="Bảo Tàng 56 Bảo Vật 3D">' +
          '<svg viewBox="0 0 28 28"><path d="M14 2 3 8v2h22V8L14 2zm-8 10v9H4v3h20v-3h-2v-9h-3v9h-3v-9h-4v9H9v-9H6z"/></svg>' +
          '<span class="fb-center-tab-badge">56</span>' +
        '</a>' +
        '<button type="button" class="fb-center-tab" data-fb-tab="groups" title="Nhóm & Chủ Đề Sử Học">' +
          '<svg viewBox="0 0 28 28"><path d="M14 13.5a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5zm-7.5 1a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5zm15 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5zM14 16c-3.8 0-7 2.35-7 5.5V23h14v-1.5c0-3.15-3.2-5.5-7-5.5z"/></svg>' +
        '</button>' +
        '<a href="sa-ban-3d.html" class="fb-center-tab" data-fb-tab="gaming" title="Trò chơi Đại Chiến Sa Bàn 3D">' +
          '<svg viewBox="0 0 28 28"><path d="M7.5 7A4.5 4.5 0 0 0 3 11.5v5A4.5 4.5 0 0 0 7.5 21h13a4.5 4.5 0 0 0 4.5-4.5v-5A4.5 4.5 0 0 0 20.5 7h-13zm2.25 3.5v2.25H12v1.5H9.75V16.5h-1.5v-2.25H6v-1.5h2.25V10.5h1.5zm8.75 1a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm2.5 2.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/></svg>' +
        '</a>';
      center.appendChild(tabsUl);

      tabsUl.addEventListener('click', function (ev) {
        var btn = ev.target.closest('button.fb-center-tab');
        if (!btn) return;
        var tab = btn.getAttribute('data-fb-tab');
        tabsUl.querySelectorAll('.fb-center-tab').forEach(function (el) {
          el.classList.toggle('active', el === btn);
        });
        if (tab === 'feed') {
          fbState.savedFilterActive = false;
          if (typeof window.doiChuDeTuSidebar === 'function') {
            window.doiChuDeTuSidebar('all');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (tab === 'groups') {
          toggleLeftSeeMore(true);
          var leftSb = document.getElementById('qah-sidebar-left');
          if (leftSb && window.innerWidth <= 1180) {
            var sel = document.getElementById('viewer-topic-select');
            if (sel) sel.focus();
          }
        }
      });
    }

    // 1.3 Cụm Phải: Thêm nút Menu 9 chấm + nút Messenger trước nút Nhạc
    var right = navbar.querySelector('.qah-navbar__right');
    if (right && !document.getElementById('fb-btn-app-menu')) {
      var menuBtn = document.createElement('button');
      menuBtn.type = 'button';
      menuBtn.id = 'fb-btn-app-menu';
      menuBtn.className = 'fb-circle-btn';
      menuBtn.title = 'Menu hệ thống Dấu Chân Lịch Sử';
      menuBtn.setAttribute('aria-label', 'Mở menu ứng dụng');
      menuBtn.innerHTML =
        '<svg viewBox="0 0 24 24"><circle cx="5" cy="5" r="2.2"/><circle cx="12" cy="5" r="2.2"/><circle cx="19" cy="5" r="2.2"/><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="12" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/></svg>';

      var msgBtn = document.createElement('button');
      msgBtn.type = 'button';
      msgBtn.id = 'fb-btn-messenger';
      msgBtn.className = 'fb-circle-btn';
      msgBtn.title = 'Messenger — Trò chuyện cùng Sử Quan AI & Anh Hào';
      msgBtn.setAttribute('aria-label', 'Mở cửa sổ Messenger');
      msgBtn.innerHTML =
        '<svg viewBox="0 0 24 24"><path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.13.26.35.27.57l.05 1.78c.04.57.61.94 1.13.71l1.98-.87c.17-.08.36-.1.55-.06.91.25 1.87.38 2.88.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2zm5.89 7.56-2.9 4.61a1.5 1.5 0 0 1-2.17.4l-2.33-1.75a.6.6 0 0 0-.72 0l-3.15 2.39c-.42.32-.97-.18-.69-.63l2.9-4.61a1.5 1.5 0 0 1 2.17-.4l2.33 1.75a.6.6 0 0 0 .72 0l3.15-2.39c.42-.32.97.18.69.63z"/></svg>';

      right.insertBefore(msgBtn, right.firstChild);
      right.insertBefore(menuBtn, right.firstChild);

      menuBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var pop = document.getElementById('fb-app-menu-popover');
        if (pop) {
          var open = pop.classList.toggle('is-open');
          menuBtn.classList.toggle('is-active', open);
        }
      });

      msgBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        toggleMessengerDock();
      });
    }

    buildAppMenuPopover();
  }

  function buildAppMenuPopover() {
    if (document.getElementById('fb-app-menu-popover')) return;
    var pop = document.createElement('div');
    pop.id = 'fb-app-menu-popover';
    pop.className = 'fb-app-menu-popover';
    pop.innerHTML =
      '<h3 class="fb-app-menu-title">Menu</h3>' +
      '<div class="fb-app-menu-section-label">Không gian học tập &amp; Trải nghiệm 3D</div>' +
      '<a href="trang-chinh.html" class="fb-app-menu-item">' +
        '<span class="fb-app-menu-icon">🏛️</span>' +
        '<span class="fb-app-menu-meta"><strong>Sảnh Chính</strong><span>Đài quan sát lịch sử &amp; trục thời gian</span></span>' +
      '</a>' +
      '<a href="thao-truong.html" class="fb-app-menu-item">' +
        '<span class="fb-app-menu-icon">🎯</span>' +
        '<span class="fb-app-menu-meta"><strong>Thao Trường Luyện Thi</strong><span>44 đề thi THPT · 4.069 câu · Tải Word/PDF</span></span>' +
      '</a>' +
      '<a href="sa-ban-3d.html" class="fb-app-menu-item">' +
        '<span class="fb-app-menu-icon">🚀</span>' +
        '<span class="fb-app-menu-meta"><strong>Đại Chiến Sa Bàn 3D</strong><span>Bạch Đằng 938 · Như Nguyệt 1077 · Chi Lăng 1427</span></span>' +
      '</a>' +
      '<a href="trang-chinh.html?modal=bao-tang" class="fb-app-menu-item">' +
        '<span class="fb-app-menu-icon">🏺</span>' +
        '<span class="fb-app-menu-meta"><strong>Bảo Tàng 56 Bảo Vật 3D</strong><span>30 Bảo vật Việt Nam &amp; 26 Bảo vật Thế giới</span></span>' +
      '</a>' +
      '<a href="tang-thu-cac.html" class="fb-app-menu-item">' +
        '<span class="fb-app-menu-icon">📖</span>' +
        '<span class="fb-app-menu-meta"><strong>Tàng Thư Các</strong><span>Kho sách giáo khoa &amp; chuyên đề lịch sử</span></span>' +
      '</a>' +
      '<div class="fb-app-menu-section-label">Kho tư liệu &amp; Cộng đồng</div>' +
      '<a href="trang-chinh.html?modal=video" class="fb-app-menu-item">' +
        '<span class="fb-app-menu-icon">🎬</span>' +
        '<span class="fb-app-menu-meta"><strong>144 Video Tư Liệu Lịch Sử</strong><span>Rạp chiếu phim lịch sử theo thời kỳ</span></span>' +
      '</a>' +
      '<a href="trang-chinh.html?modal=nhan-vat" class="fb-app-menu-item">' +
        '<span class="fb-app-menu-icon">👑</span>' +
        '<span class="fb-app-menu-meta"><strong>Bách Khoa Nhân Vật</strong><span>Anh hùng dân tộc &amp; danh tướng Đại Việt</span></span>' +
      '</a>' +
      '<a href="gop-y.html" class="fb-app-menu-item">' +
        '<span class="fb-app-menu-icon">✍️</span>' +
        '<span class="fb-app-menu-meta"><strong>Góp Ý &amp; Báo Lỗi</strong><span>Đóng góp phát triển cộng đồng</span></span>' +
      '</a>';
    document.body.appendChild(pop);

    document.addEventListener('click', function (ev) {
      if (!ev.target.closest('#fb-app-menu-popover') && !ev.target.closest('#fb-btn-app-menu')) {
        pop.classList.remove('is-open');
        var btn = document.getElementById('fb-btn-app-menu');
        if (btn) btn.classList.remove('is-active');
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. SIDEBAR TRÁI FACEBOOK (DANH SÁCH PHẲNG + NÚT "XEM THÊM / ẨN BỚT")
     ------------------------------------------------------------------------ */
  function buildFacebookLeftSidebar() {
    var slot = document.getElementById('qah-slot-sidebar-left');
    if (!slot || document.getElementById('fb-left-nav')) return;

    var userName = (window.localStorage.getItem('tenNguoiDung') || 'Hiền Sĩ Đại Việt').trim();

    var nav = document.createElement('div');
    nav.id = 'fb-left-nav';
    nav.className = 'fb-left-nav';

    var primaryRowsHtml = PRIMARY_TOPICS.map(function (t, idx) {
      return (
        '<button type="button" class="fb-nav-row ' + (idx === 0 ? 'active' : '') + '" data-fb-topic="' + t.key + '">' +
          '<span class="fb-nav-row-icon ' + t.cls + '">' + t.icon + '</span>' +
          '<span class="fb-nav-row-text">' + t.label + '</span>' +
        '</button>'
      );
    }).join('');

    var collapsedRowsHtml = COLLAPSED_TOPICS.map(function (t) {
      return (
        '<button type="button" class="fb-nav-row" data-fb-topic="' + t.key + '">' +
          '<span class="fb-nav-row-icon">' + t.icon + '</span>' +
          '<span class="fb-nav-row-text">' + t.label + '</span>' +
        '</button>'
      );
    }).join('');

    nav.innerHTML =
      '<!-- Hàng 1: Trang cá nhân người dùng -->' +
      '<button type="button" class="fb-nav-row" id="fb-left-user-row" onclick="moSoanBai()">' +
        '<span class="fb-nav-row-icon icon-blue" id="fb-left-user-avatar">👤</span>' +
        '<span class="fb-nav-row-text" id="fb-left-user-name">' + userName + '</span>' +
      '</button>' +

      '<!-- Hàng 2: Bài viết đã lưu -->' +
      '<button type="button" class="fb-nav-row" id="fb-left-saved-row">' +
        '<span class="fb-nav-row-icon icon-purple">🔖</span>' +
        '<span class="fb-nav-row-text">Đã lưu</span>' +
        '<span class="fb-nav-row-count" id="fb-left-saved-count">0</span>' +
      '</button>' +

      primaryRowsHtml +

      '<!-- Khối 11 chủ đề thu gọn như Facebook -->' +
      '<div class="fb-left-collapsible" id="fb-left-collapsible">' +
        collapsedRowsHtml +
      '</div>' +

      '<!-- Nút Xem thêm / Ẩn bớt chuẩn Facebook -->' +
      '<button type="button" class="fb-nav-row" id="fb-left-see-more-btn">' +
        '<span class="fb-nav-row-icon" id="fb-left-see-more-icon">▾</span>' +
        '<span class="fb-nav-row-text" id="fb-left-see-more-text">Xem thêm (11 chủ đề)</span>' +
      '</button>' +

      '<div class="fb-left-divider"></div>' +
      '<div class="fb-left-section-header"><span>Lối tắt của bạn</span></div>' +

      '<a href="thao-truong.html" class="fb-nav-row">' +
        '<span class="fb-nav-row-icon icon-orange">🎯</span>' +
        '<span class="fb-nav-row-text">Thao Trường Luyện Đề</span>' +
      '</a>' +
      '<a href="sa-ban-3d.html" class="fb-nav-row">' +
        '<span class="fb-nav-row-icon icon-teal">🚀</span>' +
        '<span class="fb-nav-row-text">Đại Chiến Sa Bàn 3D</span>' +
      '</a>' +
      '<a href="trang-chinh.html?modal=bao-tang" class="fb-nav-row">' +
        '<span class="fb-nav-row-icon icon-green">🏺</span>' +
        '<span class="fb-nav-row-text">Bảo Tàng 56 Bảo Vật 3D</span>' +
      '</a>' +
      '<a href="trang-chinh.html" class="fb-nav-row">' +
        '<span class="fb-nav-row-icon">🏛️</span>' +
        '<span class="fb-nav-row-text">Về Sảnh Chính</span>' +
      '</a>' +

      '<div class="fb-left-footer">' +
        'Quyền riêng tư · Điều khoản · Quần Anh Hội · Dấu Chân Lịch Sử © 2026' +
      '</div>';

    slot.appendChild(nav);

    // Xử lý click chọn chủ đề
    nav.addEventListener('click', function (ev) {
      var topicBtn = ev.target.closest('button.fb-nav-row[data-fb-topic]');
      if (topicBtn) {
        var topic = topicBtn.getAttribute('data-fb-topic') || 'all';
        fbState.savedFilterActive = false;
        nav.querySelectorAll('.fb-nav-row').forEach(function (r) {
          r.classList.toggle('active', r === topicBtn);
        });
        if (typeof window.doiChuDeTuSidebar === 'function') {
          window.doiChuDeTuSidebar(topic);
        }
        return;
      }
    });

    var seeMoreBtn = document.getElementById('fb-left-see-more-btn');
    if (seeMoreBtn) {
      seeMoreBtn.addEventListener('click', function () {
        toggleLeftSeeMore(!fbState.leftExpanded);
      });
    }

    var savedRow = document.getElementById('fb-left-saved-row');
    if (savedRow) {
      savedRow.addEventListener('click', function () {
        fbState.savedFilterActive = !fbState.savedFilterActive;
        nav.querySelectorAll('.fb-nav-row').forEach(function (r) {
          r.classList.toggle('active', fbState.savedFilterActive ? r === savedRow : r.getAttribute('data-fb-topic') === 'all');
        });
        applyLiveSearchAndSavedFilter();
      });
    }

    updateSavedCountBadge();
    syncLeftUserWithProfileBox();
  }

  function toggleLeftSeeMore(expand) {
    fbState.leftExpanded = !!expand;
    var box = document.getElementById('fb-left-collapsible');
    var icon = document.getElementById('fb-left-see-more-icon');
    var txt = document.getElementById('fb-left-see-more-text');
    if (box) box.classList.toggle('is-expanded', fbState.leftExpanded);
    if (icon) icon.textContent = fbState.leftExpanded ? '▴' : '▾';
    if (txt) txt.textContent = fbState.leftExpanded ? 'Ẩn bớt' : 'Xem thêm (11 chủ đề)';
  }

  function syncLeftUserWithProfileBox() {
    var origNameEl = document.getElementById('qah-profile-name');
    var origImgEl = document.getElementById('qah-left-avatar-img');
    var fbNameEl = document.getElementById('fb-left-user-name');
    var fbAvatarEl = document.getElementById('fb-left-user-avatar');
    if (!fbNameEl || !fbAvatarEl) return;

    var name = (origNameEl && origNameEl.textContent.trim()) || window.localStorage.getItem('tenNguoiDung') || 'Tướng quân Khách';
    fbNameEl.textContent = name;
    if (origImgEl && origImgEl.src && origImgEl.style.display !== 'none') {
      fbAvatarEl.innerHTML = '<img src="' + origImgEl.src + '" alt="Avatar">';
    }
  }

  /* ------------------------------------------------------------------------
     3. KHUNG STORIES / TIN LỊCH SỬ (112x200px) & Ô "BẠN ĐANG NGHĨ GÌ?"
     ------------------------------------------------------------------------ */
  function buildFacebookStoriesReel() {
    var mainFeed = document.getElementById('qah-main-feed');
    var composerWrap = document.getElementById('qah-composer-wrapper');
    if (!mainFeed || !composerWrap || document.getElementById('fb-stories-reel-wrap')) return;

    var stories = [
      { topic: 'Bạch Đằng 938',       title: 'Bạch Đằng Giang 938', avatar: '🌊', art: '⛵', bg: 'linear-gradient(160deg, #0F172A 0%, #0284C7 100%)' },
      { topic: 'Như Nguyệt 1077',     title: 'Phòng Tuyến Như Nguyệt', avatar: '🎋', art: '📜', bg: 'linear-gradient(160deg, #064E3B 0%, #10B981 100%)' },
      { topic: 'Khảo Cứu Bảo Vật',    title: '56 Bảo Vật 3D Quốc Tế', avatar: '🏺', art: '🪘', bg: 'linear-gradient(160deg, #451A03 0%, #D97706 100%)' },
      { topic: 'Hỏi Đáp Ôn Thi GDPT', title: 'Bí Kíp Ôn Thi Sử THPT', avatar: '🎯', art: '🎓', bg: 'linear-gradient(160deg, #3B0764 0%, #9333EA 100%)' }
    ];

    var wrap = document.createElement('section');
    wrap.id = 'fb-stories-reel-wrap';
    wrap.className = 'fb-stories-reel-wrap';
    wrap.setAttribute('aria-label', 'Tin lịch sử nổi bật');

    wrap.innerHTML =
      '<div class="fb-stories-reel">' +
        '<div class="fb-story-card fb-story-card--create" role="button" tabindex="0" onclick="moSoanBai()" title="Tạo bài viết mới">' +
          '<div class="fb-story-top-art">✍️</div>' +
          '<div class="fb-story-create-plus">+</div>' +
          '<div class="fb-story-create-label">Tạo tin</div>' +
        '</div>' +
        stories.map(function (s) {
          return (
            '<div class="fb-story-card" role="button" tabindex="0" data-story-topic="' + s.topic + '" title="Xem chủ đề ' + s.title + '">' +
              '<div class="fb-story-bg" style="background:' + s.bg + ';">' + s.art + '</div>' +
              '<div class="fb-story-ring-avatar">' + s.avatar + '</div>' +
              '<div class="fb-story-title">' + s.title + '</div>' +
            '</div>'
          );
        }).join('') +
      '</div>';

    mainFeed.insertBefore(wrap, composerWrap);

    wrap.addEventListener('click', function (ev) {
      var storyCard = ev.target.closest('.fb-story-card[data-story-topic]');
      if (!storyCard) return;
      var topic = storyCard.getAttribute('data-story-topic');
      if (topic && typeof window.doiChuDeTuSidebar === 'function') {
        window.doiChuDeTuSidebar(topic);
      }
    });
  }

  function upgradeComposerToFacebookModal() {
    var collapsed = document.getElementById('qah-composer-collapsed');
    var composerBox = document.getElementById('post-composer-box');
    if (!collapsed || !composerBox || collapsed.dataset.fbUpgraded === '1') return;
    collapsed.dataset.fbUpgraded = '1';

    // 3.1 Sắp xếp lại #qah-composer-collapsed thành 2 hàng chuẩn Facebook
    var avatarWrap = collapsed.querySelector('.qah-composer-collapsed__avatar-wrap');
    var inputBtn = collapsed.querySelector('.qah-composer-collapsed__input-btn');
    var quickActions = collapsed.querySelector('.qah-composer-collapsed__quick-actions');

    if (avatarWrap && inputBtn && quickActions) {
      var topRow = document.createElement('div');
      topRow.className = 'fb-composer-top-row';
      topRow.appendChild(avatarWrap);
      topRow.appendChild(inputBtn);

      var divider = document.createElement('div');
      divider.className = 'fb-composer-divider';

      collapsed.insertBefore(topRow, quickActions);
      collapsed.insertBefore(divider, quickActions);

      // Thêm nút thứ 3 vào quickActions giống Facebook (Video trực tiếp / Ảnh-video / Cảm xúc-Chủ đề)
      quickActions.innerHTML =
        '<button type="button" class="qah-composer-quick-btn" onclick="event.stopPropagation(); moSoanBai();">' +
          '<span class="quick-icon" style="color:#F3425F;">🎥</span>' +
          '<span class="quick-label">Tư liệu sử</span>' +
        '</button>' +
        '<button type="button" class="qah-composer-quick-btn" onclick="event.stopPropagation(); moSoanBaiVaChonMedia();">' +
          '<span class="quick-icon" style="color:#45BD62;">🖼️</span>' +
          '<span class="quick-label">Ảnh/video</span>' +
        '</button>' +
        '<button type="button" class="qah-composer-quick-btn" onclick="event.stopPropagation(); moSoanBai();">' +
          '<span class="quick-icon" style="color:#F7B928;">😊</span>' +
          '<span class="quick-label">Chủ đề/Cảm xúc</span>' +
        '</button>';
    }

    // 3.2 Tạo Backdrop và thanh "Thêm vào bài viết của bạn" cho Modal Tạo Bài Viết 500px
    var backdrop = document.createElement('div');
    backdrop.id = 'fb-composer-modal-backdrop';
    backdrop.className = 'fb-composer-modal-backdrop';
    backdrop.addEventListener('click', function () {
      if (typeof window.dongSoanBai === 'function') window.dongSoanBai();
    });
    document.body.appendChild(backdrop);

    var titleEl = composerBox.querySelector('.composer-title');
    if (titleEl) titleEl.textContent = 'Tạo bài viết';

    var submitBtn = composerBox.querySelector('#btn-submit-post');
    if (submitBtn) submitBtn.innerHTML = '<span>Đăng</span>';

    var footer = composerBox.querySelector('.composer-footer');
    if (footer && !composerBox.querySelector('.fb-add-to-post-bar')) {
      var addBar = document.createElement('div');
      addBar.className = 'fb-add-to-post-bar';
      addBar.innerHTML =
        '<span class="fb-add-to-post-label">Thêm vào bài viết của bạn</span>' +
        '<div class="fb-add-to-post-icons">' +
          '<button type="button" class="fb-add-icon-btn" id="fb-add-media-btn" title="Ảnh/video" style="color:#45BD62;">🖼️</button>' +
          '<button type="button" class="fb-add-icon-btn" id="fb-add-tags-btn" title="Gắn nhãn học thuật &amp; Hashtag" style="color:#1877F2;">🏷️</button>' +
          '<button type="button" class="fb-add-icon-btn" id="fb-add-topic-btn" title="Chọn chủ đề lịch sử" style="color:#F7B928;">😊</button>' +
        '</div>';
      composerBox.insertBefore(addBar, footer);

      addBar.querySelector('#fb-add-media-btn').addEventListener('click', function () {
        var fileInput = document.getElementById('post-media-input');
        if (fileInput) fileInput.click();
      });

      addBar.querySelector('#fb-add-tags-btn').addEventListener('click', function () {
        composerBox.classList.toggle('fb-extras-open');
      });

      addBar.querySelector('#fb-add-topic-btn').addEventListener('click', function () {
        var topicSel = document.getElementById('composer-topic');
        if (topicSel) topicSel.focus();
      });
    }

    // 3.3 Đồng bộ trạng thái Modal 500px qua MutationObserver và fallback khi chạy offline
    function syncComposerModalBackdrop() {
      var isOpen = composerBox.style.display !== 'none';
      if (backdrop) backdrop.classList.toggle('is-open', isOpen);
      if (collapsed) collapsed.style.display = 'flex';
    }

    var compObs = new MutationObserver(syncComposerModalBackdrop);
    compObs.observe(composerBox, { attributes: true, attributeFilter: ['style'] });

    if (typeof window.moSoanBai !== 'function') {
      window.moSoanBai = function (focusContent) {
        composerBox.style.display = 'block';
        syncComposerModalBackdrop();
        if (focusContent !== false) {
          var contentEl = document.getElementById('composer-content');
          if (contentEl) contentEl.focus();
        }
      };
    } else {
      var origMo = window.moSoanBai;
      window.moSoanBai = function (focusContent) {
        origMo(focusContent);
        syncComposerModalBackdrop();
      };
    }

    if (typeof window.dongSoanBai !== 'function') {
      window.dongSoanBai = function () {
        composerBox.style.display = 'none';
        syncComposerModalBackdrop();
      };
    } else {
      var origDong = window.dongSoanBai;
      window.dongSoanBai = function () {
        origDong();
        syncComposerModalBackdrop();
      };
    }
  }

  /* ------------------------------------------------------------------------
     4. NÂNG CẤP THẺ BÀI VIẾT: 7 CẢM XÚC FACEBOOK + THU GỌN BÌNH LUẬN + LƯU BÀI
     ------------------------------------------------------------------------ */
  function enhanceRenderedPosts() {
    var cards = document.querySelectorAll('#posts-container .scroll-post-card');
    cards.forEach(function (card) {
      var postId = card.getAttribute('data-post-id') || (card.id || '').replace(/^post-/, '');
      if (!postId) return;

      // 4.1 Nâng cấp dòng thống kê cảm xúc (👍❤️😆 X)
      var statsLeft = card.querySelector('.post-stats-left');
      if (statsLeft && !statsLeft.dataset.fbEnhanced) {
        statsLeft.dataset.fbEnhanced = '1';
        var badge = statsLeft.querySelector('.post-stats-badge');
        if (badge) {
          var match = (badge.textContent || '').match(/(\d+)/);
          var count = match ? parseInt(match[1], 10) : 0;
          var chosenKey = fbState.reactionsMap[postId] || 'like';
          var chosenObj = FB_REACTIONS.find(function (r) { return r.key === chosenKey; }) || FB_REACTIONS[0];
          if (count > 0) {
            badge.innerHTML =
              '<span class="fb-reaction-summary-stack">' +
                '<span class="fb-reaction-bubbles">' +
                  '<span class="fb-reaction-mini-icon" style="background:#1877F2;">👍</span>' +
                  '<span class="fb-reaction-mini-icon" style="background:#F33E58;">❤️</span>' +
                  (chosenKey !== 'like' && chosenKey !== 'love'
                    ? '<span class="fb-reaction-mini-icon" style="background:#F7B928;">' + chosenObj.emoji + '</span>'
                    : '') +
                '</span>' +
                '<span>' + count + '</span>' +
              '</span>';
          }
        }
      }

      // 4.2 Nâng cấp nút Thích + Khay 7 Cảm xúc Facebook khi hover
      var actionBar = card.querySelector('.post-action-bar');
      if (actionBar && !actionBar.dataset.fbEnhanced) {
        actionBar.dataset.fbEnhanced = '1';
        var buttons = actionBar.querySelectorAll('.btn-post-action');
        var likeBtn = buttons[0];
        var commentBtn = buttons[1];
        var shareBtn = buttons[2];

        if (commentBtn) {
          commentBtn.innerHTML = '<span>💬</span><span>Bình luận</span>';
        }
        if (shareBtn) {
          shareBtn.innerHTML = '<span>↗️</span><span>Chia sẻ</span>';
        }

        if (likeBtn) {
          var wrapper = document.createElement('div');
          wrapper.className = 'fb-like-btn-wrapper';
          likeBtn.parentNode.insertBefore(wrapper, likeBtn);
          wrapper.appendChild(likeBtn);

          var dock = document.createElement('div');
          dock.className = 'fb-reactions-dock';
          dock.setAttribute('role', 'toolbar');
          dock.setAttribute('aria-label', 'Chọn cảm xúc');
          dock.innerHTML = FB_REACTIONS.map(function (r) {
            return (
              '<button type="button" class="fb-reaction-choice" data-reaction-key="' + r.key + '" title="' + r.label + '">' +
                r.emoji +
              '</button>'
            );
          }).join('');
          wrapper.appendChild(dock);

          applyReactionToLikeButton(likeBtn, postId);

          dock.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var choice = ev.target.closest('.fb-reaction-choice[data-reaction-key]');
            if (!choice) return;
            var rKey = choice.getAttribute('data-reaction-key');
            fbState.reactionsMap[postId] = rKey;
            saveJsonStorage(REACTIONS_STORAGE_KEY, fbState.reactionsMap);
            applyReactionToLikeButton(likeBtn, postId);
            if (!likeBtn.classList.contains('liked') && typeof window.thichBaiViet === 'function') {
              window.thichBaiViet(postId, likeBtn);
              applyReactionToLikeButton(likeBtn, postId);
            }
          });
        }
      }

      // 4.3 Thêm nút "🔖 Lưu bài viết" vào menu 3 chấm (⋯)
      var postMenu = card.querySelector('.qah-post-menu-dropdown');
      if (postMenu && !postMenu.querySelector('[data-fb-save-post]')) {
        var isSaved = !!fbState.savedPostsMap[postId];
        var saveItem = document.createElement('button');
        saveItem.type = 'button';
        saveItem.className = 'qah-post-menu-item';
        saveItem.setAttribute('data-fb-save-post', postId);
        saveItem.innerHTML = '<span>🔖</span><span>' + (isSaved ? 'Bỏ lưu bài viết' : 'Lưu bài viết') + '</span>';
        postMenu.insertBefore(saveItem, postMenu.firstChild);

        saveItem.addEventListener('click', function () {
          toggleSavePost(postId, saveItem);
          postMenu.classList.remove('is-open');
        });
      }

      // 4.4 Thu gọn danh sách bình luận nếu > 2 bình luận
      collapseExcessComments(card);
    });

    applyLiveSearchAndSavedFilter();
  }

  function applyReactionToLikeButton(likeBtn, postId) {
    if (!likeBtn) return;
    var rKey = fbState.reactionsMap[postId];
    var rObj = FB_REACTIONS.find(function (r) { return r.key === rKey; });
    if (rObj) {
      likeBtn.classList.add('liked');
      likeBtn.setAttribute('data-fb-reaction', rObj.key);
      likeBtn.innerHTML = '<span>' + rObj.emoji + '</span><span>' + rObj.label + '</span>';
    } else {
      likeBtn.innerHTML = '<span>👍</span><span>Thích</span>';
    }
  }

  function collapseExcessComments(card) {
    var listEl = card.querySelector('.comments-list');
    if (!listEl || listEl.dataset.fbExpanded === '1') return;
    var items = listEl.querySelectorAll('.comment-item');
    if (items.length <= 2) return;

    for (var i = 0; i < items.length - 2; i++) {
      items[i].style.display = 'none';
    }

    if (!listEl.querySelector('.fb-view-more-comments-btn')) {
      var moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'fb-view-more-comments-btn';
      moreBtn.textContent = 'Xem thêm ' + (items.length - 2) + ' bình luận trước...';
      moreBtn.addEventListener('click', function () {
        listEl.dataset.fbExpanded = '1';
        items.forEach(function (it) { it.style.display = ''; });
        moreBtn.remove();
      });
      listEl.insertBefore(moreBtn, listEl.firstChild);
    }
  }

  function toggleSavePost(postId, btnEl) {
    if (fbState.savedPostsMap[postId]) {
      delete fbState.savedPostsMap[postId];
      if (btnEl) btnEl.innerHTML = '<span>🔖</span><span>Lưu bài viết</span>';
      if (typeof window.hienToast === 'function') window.hienToast('Đã bỏ lưu bài viết.');
    } else {
      fbState.savedPostsMap[postId] = Date.now();
      if (btnEl) btnEl.innerHTML = '<span>🔖</span><span>Bỏ lưu bài viết</span>';
      if (typeof window.hienToast === 'function') window.hienToast('🔖 Đã lưu bài viết vào mục Đã lưu!');
    }
    saveJsonStorage(SAVED_POSTS_STORAGE_KEY, fbState.savedPostsMap);
    updateSavedCountBadge();
    applyLiveSearchAndSavedFilter();
  }

  function updateSavedCountBadge() {
    var countEl = document.getElementById('fb-left-saved-count');
    if (!countEl) return;
    var count = Object.keys(fbState.savedPostsMap || {}).length;
    countEl.textContent = String(count);
  }

  function applyLiveSearchAndSavedFilter() {
    var cards = document.querySelectorAll('#posts-container .scroll-post-card');
    var q = fbState.searchQuery;
    var onlySaved = fbState.savedFilterActive;

    cards.forEach(function (card) {
      var postId = card.getAttribute('data-post-id') || (card.id || '').replace(/^post-/, '');
      var matchSaved = !onlySaved || !!fbState.savedPostsMap[postId];
      var matchSearch = !q || (card.textContent || '').toLowerCase().indexOf(q) !== -1;
      card.style.display = (matchSaved && matchSearch) ? '' : 'none';
    });
  }

  /* ------------------------------------------------------------------------
     5. SIDEBAR PHẢI: DANH BẠ "NGƯỜI LIÊN HỆ" & CỬA SỔ CHAT MESSENGER GÓC PHẢI
     ------------------------------------------------------------------------ */
  function buildFacebookRightContactsAndMessenger() {
    var rightSlot = document.getElementById('qah-slot-sidebar-right');
    if (rightSlot && !document.getElementById('fb-contacts-section')) {
      var contactsBox = document.createElement('div');
      contactsBox.id = 'fb-contacts-section';
      contactsBox.className = 'fb-contacts-section';
      contactsBox.innerHTML =
        '<div class="fb-contacts-header">' +
          '<span>Người liên hệ</span>' +
          '<span style="font-size:13px;">🟢 Trực tuyến</span>' +
        '</div>' +
        ONLINE_CONTACTS.map(function (c) {
          return (
            '<button type="button" class="fb-contact-row" data-contact-id="' + c.id + '">' +
              '<span class="fb-contact-avatar" style="background:' + c.gradient + ';">' + c.avatar + '</span>' +
              '<span class="fb-contact-meta">' +
                '<span>' + c.name + '</span>' +
                '<span>' + c.role + '</span>' +
              '</span>' +
            '</button>'
          );
        }).join('');
      rightSlot.appendChild(contactsBox);

      contactsBox.addEventListener('click', function (ev) {
        var row = ev.target.closest('.fb-contact-row[data-contact-id]');
        if (!row) return;
        openMessengerForContact(row.getAttribute('data-contact-id'));
      });
    }

    if (!document.getElementById('fb-messenger-dock')) {
      var dock = document.createElement('aside');
      dock.id = 'fb-messenger-dock';
      dock.className = 'fb-messenger-dock';
      dock.setAttribute('aria-label', 'Cửa sổ trò chuyện Messenger');
      dock.innerHTML =
        '<div class="fb-messenger-header">' +
          '<div class="fb-messenger-user">' +
            '<span class="fb-contact-avatar" id="fb-msg-avatar">🤖</span>' +
            '<div class="fb-messenger-user-info">' +
              '<strong id="fb-msg-name">Sử Quan Ảo AI</strong>' +
              '<span id="fb-msg-status">Đang hoạt động</span>' +
            '</div>' +
          '</div>' +
          '<div class="fb-messenger-actions">' +
            '<button type="button" id="fb-msg-close" title="Đóng cửa sổ chat" aria-label="Đóng cửa sổ chat">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="fb-messenger-body" id="fb-messenger-body"></div>' +
        '<form class="fb-messenger-footer" id="fb-messenger-form">' +
          '<input type="text" id="fb-messenger-input" class="fb-messenger-input" placeholder="Aa" autocomplete="off" aria-label="Nhập tin nhắn">' +
          '<button type="submit" class="fb-messenger-send" title="Gửi" aria-label="Gửi tin nhắn">➤</button>' +
        '</form>';
      document.body.appendChild(dock);

      dock.querySelector('#fb-msg-close').addEventListener('click', function () {
        dock.classList.remove('is-open');
        var btn = document.getElementById('fb-btn-messenger');
        if (btn) btn.classList.remove('is-active');
      });

      dock.querySelector('#fb-messenger-form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        sendMessengerMessage();
      });
    }
  }

  function toggleMessengerDock() {
    var dock = document.getElementById('fb-messenger-dock');
    if (!dock) return;
    if (dock.classList.contains('is-open')) {
      dock.classList.remove('is-open');
      var btn = document.getElementById('fb-btn-messenger');
      if (btn) btn.classList.remove('is-active');
    } else {
      openMessengerForContact(fbState.activeContactId || 'su-quan-ai');
    }
  }

  function openMessengerForContact(contactId) {
    var contact = ONLINE_CONTACTS.find(function (c) { return c.id === contactId; }) || ONLINE_CONTACTS[0];
    fbState.activeContactId = contact.id;

    var dock = document.getElementById('fb-messenger-dock');
    var avatarEl = document.getElementById('fb-msg-avatar');
    var nameEl = document.getElementById('fb-msg-name');
    var bodyEl = document.getElementById('fb-messenger-body');
    var inputEl = document.getElementById('fb-messenger-input');
    var btn = document.getElementById('fb-btn-messenger');

    if (!dock || !bodyEl) return;
    if (avatarEl) {
      avatarEl.textContent = contact.avatar;
      avatarEl.style.background = contact.gradient;
    }
    if (nameEl) nameEl.textContent = contact.name;

    bodyEl.innerHTML =
      '<div class="fb-msg-bubble incoming">' + contact.greeting + '</div>';

    dock.classList.add('is-open');
    if (btn) btn.classList.add('is-active');
    if (inputEl) inputEl.focus();
  }

  function sendMessengerMessage() {
    var inputEl = document.getElementById('fb-messenger-input');
    var bodyEl = document.getElementById('fb-messenger-body');
    if (!inputEl || !bodyEl) return;
    var text = (inputEl.value || '').trim();
    if (!text) return;

    var outBubble = document.createElement('div');
    outBubble.className = 'fb-msg-bubble outgoing';
    outBubble.textContent = text;
    bodyEl.appendChild(outBubble);
    inputEl.value = '';
    bodyEl.scrollTop = bodyEl.scrollHeight;

    var contact = ONLINE_CONTACTS.find(function (c) { return c.id === fbState.activeContactId; }) || ONLINE_CONTACTS[0];
    setTimeout(function () {
      var replyBubble = document.createElement('div');
      replyBubble.className = 'fb-msg-bubble incoming';
      replyBubble.textContent = generateHistoricalReply(contact, text);
      bodyEl.appendChild(replyBubble);
      bodyEl.scrollTop = bodyEl.scrollHeight;
    }, 350);
  }

  function generateHistoricalReply(contact, question) {
    var q = question.toLowerCase();
    if (q.indexOf('938') !== -1 || q.indexOf('bạch đằng') !== -1) {
      return 'Năm 938 trên sông Bạch Đằng, Ngô Quyền lợi dụng thủy triều lên xuống nhử đoàn thuyền Nam Hán của Lưu Hoằng Tháo vào bãi cọc gỗ lim bịt sắt, chấm dứt hơn 1.000 năm Bắc thuộc!';
    }
    if (q.indexOf('1077') !== -1 || q.indexOf('như nguyệt') !== -1) {
      return 'Năm 1077 tại phòng tuyến sông Như Nguyệt, Thái úy Lý Thường Kiệt đọc bài thơ thần Nam Quốc Sơn Hà khích lệ quân sĩ vượt sông đánh tan đại quân Quách Quỳ nhà Tống.';
    }
    if (q.indexOf('bảo vật') !== -1 || q.indexOf('trống đồng') !== -1) {
      return 'Bạn có thể bấm vào biểu tượng 🏺 Bảo Tàng 56 Bảo Vật 3D ngay trên thanh công cụ giữa để xoay 360° Trống đồng Ngọc Lũ, Ấn vàng Hoàng Đế Chi Bảo và 26 kỳ quan thế giới!';
    }
    return contact.name + ': Câu hỏi rất sâu sắc! Bạn có thể đăng câu hỏi này lên bảng tin Quần Anh Hội hoặc lọc chủ đề tương ứng ở cột trái để cùng chư vị anh hào đàm luận.';
  }

  /* ------------------------------------------------------------------------
     6. DỰ PHÒNG OFFLINE (KHI CDN FIREBASE GSTATIC BỊ CHẶN) & KHỞI TẠO ĐỒNG BỘ
     ------------------------------------------------------------------------ */
  function ensureOfflineSampleFeedIfNeeded() {
    var container = document.getElementById('posts-container');
    if (!container) return;
    if (container.querySelectorAll('.scroll-post-card').length > 0) return;

    var fallbackPosts = [
      {
        id: 'post_sample_1',
        author: 'Thái Úy Lý Thường Kiệt',
        rank: 'Tướng Soái',
        topic: 'Như Nguyệt 1077',
        time: '2 giờ trước',
        likes: 86,
        commentsCount: 3,
        image: 'images/ly-thuong-kiet.jpg',
        content: 'Chiến lũy tre xanh bên bờ Nam sông Cầu kết hợp cùng bãi chông ngầm và bài thơ thần "Nam Quốc Sơn Hà" chính là đỉnh cao của nghệ thuật chiến tranh nhân dân: Đánh bằng thế, diệt bằng tâm, thắng bằng chính nghĩa!',
        comments: [
          { id: 'c1', author: 'Trương Hát', time: '1 giờ trước', text: 'Hồn thiêng sông núi ngàn đời che chở cho con dân Đại Việt!' },
          { id: 'c2', author: 'Hào Kiệt Áo Vải', time: '45 phút trước', text: 'Bản tuyên ngôn đập tan sĩ khí quân Tống ngay trong đêm tối, công đức của Thái úy thật vô lượng.' },
          { id: 'c3', author: 'Thư Sinh Thăng Long', time: '15 phút trước', text: 'Chiến lược Tiên phát chế nhân năm 1075 và phòng tuyến Như Nguyệt 1077 là cặp bài trùng quân sự kiệt xuất!' }
        ]
      },
      {
        id: 'post_sample_2',
        author: 'Tiền Ngô Vương Ngô Quyền',
        rank: 'Tướng Soái',
        topic: 'Bạch Đằng 938',
        time: '5 giờ trước',
        likes: 94,
        commentsCount: 1,
        image: 'images/ngo-quyen.jpg',
        content: 'Mấu chốt của trận địa cọc ngầm Bạch Đằng năm 938 là nằm ở việc thấu triệt quy luật nhật triều và chọn đúng khúc sông hiểm yếu. Thuyền giặc to lớn cồng kềnh, khi triều rút ắt phải cắm vỡ lòng sông!',
        comments: [
          { id: 'c4', author: 'Dương Tam Kha', time: '4 giờ trước', text: 'Mưu kế diệt giặc vạn đời sau con cháu vẫn mãi tôn kính!' }
        ]
      },
      {
        id: 'post_sample_3',
        author: 'Ức Trai Thi Hữu',
        rank: 'Thi Bá',
        topic: 'Thi Ca Lịch Sử',
        time: '8 giờ trước',
        likes: 77,
        commentsCount: 2,
        image: 'images/nguyen-trai.jpg',
        content: '«Đem đại nghĩa để thắng hung tàn / Lấy chí nhân để thay cường bạo!» — Vừa ghé Thi Viện Lịch Sử đọc trọn bộ 122 bài thơ & hùng văn có ảnh minh họa từ thời Lý – Trần – Lê đến Nhật Ký Trong Tù và Trường Sơn. Thi phẩm nào làm bạn tự hào nhất?',
        comments: [
          { id: 'c5', author: 'Người Yêu Thơ Cổ', time: '6 giờ trước', text: 'Mình thích nhất Thuật hoài của Phạm Ngũ Lão và Tây Tiến của Quang Dũng, nghe giọng ngâm AI rất hào sảng!' },
          { id: 'c6', author: 'Thanh Niên Đất Việt', time: '5 giờ trước', text: 'Chùm thơ Nhật Ký Trong Tù của Bác Hồ có đầy đủ chữ Hán, phiên âm và dịch thơ Nam Trân rất chuẩn.' }
        ]
      },
      {
        id: 'post_sample_4',
        author: 'Chiến Sĩ Luyện Thi 2025',
        rank: 'Trạng Nguyên',
        topic: 'Hỏi Đáp Ôn Thi GDPT',
        time: '11 giờ trước',
        likes: 112,
        commentsCount: 2,
        image: 'media/infographics/su12_bai_06.png',
        content: 'Thao Trường vừa nâng cấp lên 231 bộ đề khảo thí giải chi tiết (gồm 45 Đề thi thử THPT 2025 Sở GD&ĐT các tỉnh, Đề Giữa/Cuối kỳ Khối 10 – 11 – 12 và Đề Học Sinh Giỏi)! Mẹo ăn trọn 4,0 điểm phần Đúng/Sai là đối chiếu từng từ khóa giới hạn với trích dẫn SGK nguyên văn!',
        comments: [
          { id: 'c7', author: 'Thầy Giáo Lịch Sử', time: '9 giờ trước', text: 'Phần giải thích 4 lớp kèm dẫn chứng SGK chính thống giúp học sinh nắm chắc bản chất cực nhanh!' },
          { id: 'c8', author: 'Học Sinh Chuyên Sử', time: '7 giờ trước', text: 'Tải file Word đề kèm đáp án chi tiết về in ra luyện bấm giờ 45 phút cực kỳ tiện lợi.' }
        ]
      },
      {
        id: 'post_sample_5',
        author: 'Học Giả Khảo Cổ',
        rank: 'Hàn Lâm',
        topic: 'Khảo Cứu Bảo Vật',
        time: '14 giờ trước',
        likes: 62,
        commentsCount: 1,
        image: 'assets/images/di-tich/image2.jpg',
        content: 'Trống đồng Ngọc Lũ I với 14 cánh sao mặt trời và 16 vành hoa văn đồng tâm cùng kho vạn mũi tên đồng Cầu Vực (Cổ Loa) là minh chứng rực rỡ cho trình độ luyện kim của cư dân Văn Lang – Âu Lạc.',
        comments: [
          { id: 'c9', author: 'Sinh Viên Sử Học', time: '12 giờ trước', text: 'Xoay mô hình 3D 360° trong Phòng Bảo Vật nhìn rõ từng chi tiết chim Lạc luôn!' }
        ]
      },
      {
        id: 'post_sample_6',
        author: 'Hưng Đạo Vương Môn Hạ',
        rank: 'Đại Tướng',
        topic: 'Chiến Thuật Quân Sự',
        time: '18 giờ trước',
        likes: 91,
        commentsCount: 1,
        image: 'images/tran-hung-dao.jpg',
        content: 'Trong ba lần đại thắng quân Nguyên – Mông (1258, 1285, 1288), kế sách "Thanh dã" kết hợp triệt phá đoàn thuyền lương Trương Văn Hổ tại Vân Đồn đã bẻ gãy hoàn toàn ý chí xâm lược của kỵ binh Mông Cổ trước trận quyết chiến Bạch Đằng!',
        comments: [
          { id: 'c10', author: 'Trần Khánh Dư', time: '15 giờ trước', text: 'Khoan thư sức dân để làm kế sâu rễ bền gốc — đó là thượng sách giữ nước muôn đời!' }
        ]
      },
      {
        id: 'post_sample_7',
        author: 'Tây Sơn Thần Tốc',
        rank: 'Đô Đốc',
        topic: 'Kháng chiến và chiến trận',
        time: '1 ngày trước',
        likes: 105,
        commentsCount: 1,
        image: 'images/quang-trung.jpg',
        content: 'Cuộc hành quân thần tốc từ Phú Xuân ra Thăng Long dịp Tết Kỷ Dậu 1789 của Hoàng đế Quang Trung: chia 5 đạo quân hợp vây tiêu diệt 29 vạn quân Thanh ở Ngọc Hồi – Đống Đa chỉ trong 5 ngày đêm!',
        comments: [
          { id: 'c11', author: 'Ngô Thì Nhậm', time: '20 giờ trước', text: 'Đánh cho sử tri Nam quốc anh hùng chi hữu chủ!' }
        ]
      },
      {
        id: 'post_sample_8',
        author: 'Hải Đội Hoàng Sa',
        rank: 'Thủy Quân',
        topic: 'Di Sản Biển Đảo',
        time: '1 ngày trước',
        likes: 138,
        commentsCount: 1,
        image: 'media/infographics/su11_bai_13.png',
        content: 'Từ đội Hoàng Sa kiêm quản Bắc Hải thời chúa Nguyễn, lễ cắm cờ xác lập chủ quyền năm 1816 thời vua Gia Long đến Châu bản và Đại Nam nhất thống toàn đồ (1838): Việt Nam là nhà nước đầu tiên xác lập và thực thi chủ quyền liên tục, hòa bình tại Hoàng Sa và Trường Sa!',
        comments: [
          { id: 'c12', author: 'Công Dân Trẻ', time: '22 giờ trước', text: 'Hoàng Sa, Trường Sa mãi mãi là máu thịt thiêng liêng của Tổ quốc Việt Nam!' }
        ]
      },
      {
        id: 'post_sample_9',
        author: 'Ký Ức Điện Biên',
        rank: 'Chiến Sĩ',
        topic: 'Di tích và di sản',
        time: '2 ngày trước',
        likes: 149,
        commentsCount: 1,
        image: 'images/dien-bien-phu-1954-4k.jpg',
        content: '«Năm mươi sáu ngày đêm, khoét núi, ngủ hầm, mưa dầm, cơm vắt / Máu trộn bùn non / Gan không núng / Chí không mòn!» — Kỷ niệm chiến thắng Điện Biên Phủ 7/5/1954 lừng lẫy năm châu, chấn động địa cầu!',
        comments: [
          { id: 'c13', author: 'Con Cháu Lạc Hồng', time: '1 ngày trước', text: 'Đời đời biết ơn Chủ tịch Hồ Chí Minh, Đại tướng Võ Nguyên Giáp và các anh hùng liệt sĩ Điện Biên!' }
        ]
      },
      {
        id: 'post_sample_10',
        author: 'Bút Sử Hồng Hà',
        rank: 'Học Giả',
        topic: 'Phương pháp học lịch sử',
        time: '2 ngày trước',
        likes: 118,
        commentsCount: 0,
        image: 'images/ho-chi-minh.jpg',
        content: '«Dân ta phải biết sử ta / Cho tường gốc tích nước nhà Việt Nam!» (Hồ Chí Minh, 1942). Kết hợp đọc SGK màu tại Tàng Thư Các, ngâm thơ lịch sử và luyện đề tại Thao Trường mỗi ngày giúp nhớ mốc sự kiện tự nhiên mà không cần học vẹt!',
        comments: []
      }
    ];

    function escFb(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    var postsToRender = fallbackPosts.slice();
    try {
      var rawCached = window.localStorage ? window.localStorage.getItem('quanAnhHoi_posts') : null;
      if (rawCached) {
        var parsedCached = JSON.parse(rawCached);
        if (Array.isArray(parsedCached)) {
          var fbMap = Object.create(null);
          fallbackPosts.forEach(function (fp) { fbMap[fp.id] = fp; });
          var seenCachedIds = Object.create(null);
          var mergedCache = [];
          parsedCached.forEach(function (item) {
            if (!item || !item.id || item.moderationState === 'trashed') return;
            seenCachedIds[item.id] = true;
            if (fbMap[item.id]) {
              var canon = fbMap[item.id];
              mergedCache.push({
                id: canon.id,
                author: canon.author,
                rank: canon.rank,
                topic: canon.topic,
                time: canon.time,
                likes: Math.max(Number(item.likes) || 0, canon.likes),
                commentsCount: canon.commentsCount,
                image: canon.image,
                media: { type: 'image', url: canon.image },
                content: canon.content,
                comments: canon.comments
              });
            } else {
              var customImg = (item.media && item.media.url && item.media.url.indexOf('http') !== 0) ? item.media.url : (item.image && item.image.indexOf('http') !== 0 ? item.image : '');
              mergedCache.push({
                id: item.id,
                author: item.author || 'Hiền sĩ',
                rank: item.rank || 'Thành Viên',
                topic: item.topic || 'Thi Ca Lịch Sử',
                time: item.time || 'Vừa xong',
                likes: Number(item.likes) || 0,
                commentsCount: Number(item.commentsCount) || 0,
                image: customImg,
                media: customImg ? { type: 'image', url: customImg } : undefined,
                content: item.content || '',
                comments: Array.isArray(item.comments) ? item.comments : [],
                createdAt: item.createdAt
              });
            }
          });
          fallbackPosts.forEach(function (fp) {
            if (!seenCachedIds[fp.id]) {
              mergedCache.push({
                id: fp.id,
                author: fp.author,
                rank: fp.rank,
                topic: fp.topic,
                time: fp.time,
                likes: fp.likes,
                commentsCount: fp.commentsCount,
                image: fp.image,
                media: { type: 'image', url: fp.image },
                content: fp.content,
                comments: fp.comments
              });
            }
          });
          postsToRender = mergedCache;
          window.localStorage.setItem('quanAnhHoi_posts', JSON.stringify(mergedCache));
        }
      }
    } catch (_err) {}

    container.innerHTML = postsToRender.map(function (p) {
      var commentsHtml = (p.comments || []).map(function (c) {
        return (
          '<div class="comment-item" id="comment-' + escFb(c.id) + '">' +
            '<div class="comment-avatar">⚔️</div>' +
            '<div class="comment-bubble">' +
              '<div class="comment-bubble-header">' +
                '<span class="comment-author-name">' + escFb(c.author) + '</span>' +
                '<span class="comment-time">• ' + escFb(c.time || 'Vừa xong') + '</span>' +
              '</div>' +
              '<div class="comment-text">' + escFb(c.text || c.content || '') + '</div>' +
              '<div class="comment-actions-row">' +
                '<button type="button" class="comment-action-btn">Thích</button>' +
                '<button type="button" class="comment-action-btn">Phản hồi</button>' +
                '<button type="button" class="comment-action-btn">Trích dẫn</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<article class="scroll-post-card" id="post-' + escFb(p.id) + '" data-post-id="' + escFb(p.id) + '">' +
          '<div class="post-top-meta">' +
            '<div class="post-author-cluster">' +
              '<div class="post-seal-avatar"><span>📜</span></div>' +
              '<div class="post-author-details">' +
                '<div class="post-author-line">' +
                  '<span class="post-author-name">' + escFb(p.author) + '</span>' +
                  '<span class="post-author-rank">' + escFb(p.rank || 'Thành Viên') + '</span>' +
                '</div>' +
                '<div class="post-time-line">' +
                  '<span class="post-timestamp">' + escFb(p.time || 'Vừa xong') + '</span>' +
                  '<span class="post-timestamp-sep">·</span>' +
                  '<button type="button" class="post-category-tag-inline">🌐 ' + escFb(p.topic) + '</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="post-header-right">' +
              '<div class="qah-post-menu-wrap">' +
                '<button type="button" class="qah-post-menu-btn" onclick="batTatPostMenu && batTatPostMenu(\'' + escFb(p.id) + '\', event)">⋯</button>' +
                '<div class="qah-post-menu-dropdown" id="post-menu-' + escFb(p.id) + '"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="post-body-content" id="post-content-' + escFb(p.id) + '">' + escFb(p.content) + '</div>' +
          (p.image ? '<div class="post-media-container"><img class="post-media" src="' + escFb(p.image) + '" alt="' + escFb(p.topic) + '" loading="lazy" decoding="async" style="width:100%;max-height:420px;object-fit:cover;display:block;"/></div>' : '') +
          '<div class="post-stats-row">' +
            '<div class="post-stats-left"><span class="post-stats-badge">⚔️ ' + p.likes + ' lượt thán phục</span></div>' +
            '<div class="post-stats-right"><span class="post-stats-badge">' + p.commentsCount + ' bình luận</span></div>' +
          '</div>' +
          '<div class="post-action-bar">' +
            '<button class="btn-post-action"><span>👍</span><span>Thích</span></button>' +
            '<button class="btn-post-action" id="btn-luanban-' + p.id + '"><span>💬</span><span>Bình luận</span></button>' +
            '<button class="btn-post-action"><span>↗️</span><span>Chia sẻ</span></button>' +
          '</div>' +
          '<div class="comments-drawer" id="comments-drawer-' + p.id + '">' +
            '<div class="comments-list" id="comments-list-' + p.id + '">' + commentsHtml + '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    enhanceRenderedPosts();
  }

  function initFacebookQahUI() {
    if (document.body) {
      document.body.classList.add('fb-qah-body');
    }
    upgradeHeaderToFacebook();
    buildFacebookLeftSidebar();
    buildFacebookStoriesReel();
    upgradeComposerToFacebookModal();
    buildFacebookRightContactsAndMessenger();
    enhanceRenderedPosts();

    setTimeout(function () {
      ensureOfflineSampleFeedIfNeeded();
    }, 220);

    var postsContainer = document.getElementById('posts-container');
    if (postsContainer && !postsContainer.dataset.fbObserved) {
      postsContainer.dataset.fbObserved = '1';
      var obs = new MutationObserver(function () {
        enhanceRenderedPosts();
      });
      obs.observe(postsContainer, { childList: true, subtree: true });
    }

    var profileBox = document.getElementById('qah-user-profile-box');
    if (profileBox && !profileBox.dataset.fbObserved) {
      profileBox.dataset.fbObserved = '1';
      var pObs = new MutationObserver(function () {
        syncLeftUserWithProfileBox();
      });
      pObs.observe(profileBox, { attributes: true, childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFacebookQahUI);
  } else {
    initFacebookQahUI();
  }

  window.DclsQahFacebookUI = {
    init: initFacebookQahUI,
    toggleLeftSeeMore: toggleLeftSeeMore,
    openMessengerForContact: openMessengerForContact,
    toggleMessengerDock: toggleMessengerDock,
    enhanceRenderedPosts: enhanceRenderedPosts
  };
})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
