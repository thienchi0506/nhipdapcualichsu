/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI REDESIGN
 * Tệp:         ui-pages/trang-chinh-footer-feedback.js
 * Agent ID:    A20 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Phân khu:    Mục Chính 2 — Quản lý bởi Tổng Công Trình Sư LEAD-02
 * Dải việc:    T0400-T0420
 * ============================================================================
 * Mô tả chức năng:
 * 1. T0400–T0405: Nâng cấp không phá hủy phân khu "Về Dự Án" (.gioi-thieu /
 *    #ve-du-an) chuẩn giới thiệu Tập đoàn Giáo dục – Di sản Số (KPI, 3 trụ cột,
 *    ấn chương Đông Sơn, nút hành động nhanh).
 * 2. T0406–T0413: Nâng cấp hộp thoại Góp ý (#web-feedback-overlay) & Bảng quản
 *    trị (#web-feedback-admin-panel) đạt chuẩn Enterprise Admin Dashboard:
 *    - Bộ đếm ký tự trực tiếp (tabular-nums), chip xem trước tệp đính kèm,
 *      thanh tiến trình tải Cloudinary GPU scaleX, bẫy tiêu điểm (focus trap).
 *    - 4 thẻ KPI thời gian thực, thanh tìm kiếm + lọc trạng thái/chủ đề, chuyển
 *      đổi Thẻ chi tiết <-> Bảng dữ liệu sticky header (@container stacked),
 *      xuất báo cáo CSV UTF-8 BOM, đồng bộ 100% với Firebase Firestore gốc.
 * 3. T0414–T0417: Dải hoa văn Trống đồng Đông Sơn kết thúc trang
 *    (.dcls-dongson-frieze) & Enterprise Multi-Column Footer 4 cột sang trọng
 *    bảo toàn 100% node DOM gốc (.footer__logo, .footer__links, .footer__copy).
 * 4. T0418–T0420: Thanh chấm định vị nhanh bên lề phải (.dcls-quick-rail) trên
 *    màn hình lớn (>= 1280px) theo chuẩn CSS scroll-target-group & scrollspy.
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || !global.document) return;
  if (global.__DCLS_A20_FOOTER_FEEDBACK_BOOTED__) return;
  global.__DCLS_A20_FOOTER_FEEDBACK_BOOTED__ = true;

  var doc = global.document;

  /* ------------------------------------------------------------------------
     0. TIỆN ÍCH BIỂU TƯỢNG VECTOR ĐÔNG SƠN & XỬ LÝ AN TOÀN CHUỖI
     ------------------------------------------------------------------------ */
  var FALLBACK_SVG_PATHS = {
    'bronze-drum':
      '<ellipse cx="12" cy="5.5" rx="7.75" ry="1.95"/>' +
      '<path d="M4.65 6.15C3.95 8.75 4.9 11.15 6.85 12.5v3.75L4.85 20.1c3.6 1.15 10.7 1.15 14.3 0l-2-3.85V12.5c1.95-1.35 2.9-3.75 2.2-6.35"/>' +
      '<path d="M5.4 9.5c-2.1.3-2.1 4.1 1.45 4.35"/>' +
      '<path d="M18.6 9.5c2.1.3 2.1 4.1-1.45 4.35"/>' +
      '<path d="M6.85 12.5c3 0.9 7.3 0.9 10.3 0"/>' +
      '<path d="M6.85 16.25c3 0.9 7.3 0.9 10.3 0"/>',
    'dongson-sun':
      '<circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none"/>' +
      '<circle cx="12" cy="12" r="3.35"/>' +
      '<path d="M12.00 6.65L12.00 1.75M14.32 7.18L16.45 2.77M16.18 8.66L20.01 5.61M17.22 10.81L21.99 9.72M17.22 13.19L21.99 14.28M16.18 15.34L20.01 18.39M14.32 16.82L16.45 21.23M12.00 17.35L12.00 22.25M9.68 16.82L7.55 21.23M7.82 15.34L3.99 18.39M6.78 13.19L2.01 14.28M6.78 10.81L2.01 9.72M7.82 8.66L3.99 5.61M9.68 7.18L7.55 2.77"/>',
    'scroll-book':
      '<path d="M6.25 4.25h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M3.5 5.75h1.25M19.25 5.75H20.5"/>' +
      '<path d="M6.25 16.75h11.5a1.5 1.5 0 0 1 0 3H6.25a1.5 1.5 0 0 1 0-3Z"/>' +
      '<path d="M3.5 18.25h1.25M19.25 18.25H20.5"/>' +
      '<path d="M6.5 7.25v9.5M17.5 7.25v9.5"/>' +
      '<path d="M9.5 10.5h5M9.5 13.5h5"/>',
    'cube-360':
      '<path d="M12 5.25L17 8.1v5.8l-5 2.85-5-2.85V8.1l5-2.85Z"/>' +
      '<path d="M7 8.1L12 11l5-2.9M12 11v5.75"/>' +
      '<path d="M4.25 14.6c-1.55 1.3-.35 4.2 5.25 5 5 .7 11.25-.6 10.75-4-.2-.8-.8-1.4-1.7-1.8"/>' +
      '<path d="M12.35 18l-2.2 1.6 1.95 1.65"/>',
    'crossed-swords':
      '<path d="M4.5 19.5L19.5 4.5"/>' +
      '<path d="M15.75 4.5H19.5v3.75"/>' +
      '<path d="M6.25 14.25l3.5 3.5"/>' +
      '<path d="M3.75 20.25l1.5-1.5"/>' +
      '<path d="M19.5 19.5L4.5 4.5"/>' +
      '<path d="M8.25 4.5H4.5v3.75"/>' +
      '<path d="M17.75 14.25l-3.5 3.5"/>' +
      '<path d="M20.25 20.25l-1.5-1.5"/>',
    'imperial-seal':
      '<path d="M9.5 6.5V4.8a2.5 2.5 0 0 1 5 0v1.7"/>' +
      '<path d="M7.5 6.5h9"/>' +
      '<rect x="4.25" y="6.5" width="15.5" height="13.75" rx="2"/>' +
      '<path d="M7.75 10h8.5M12 10v6.75M8.25 13.35h7.5M7.75 16.75h8.5"/>'
  };

  function renderIcon(name, size) {
    var px = size || 20;
    if (global.DclsIcons && typeof global.DclsIcons.svg === 'function' && global.DclsIcons.has(name)) {
      return global.DclsIcons.svg(name, px, 'dcls-a20-svg');
    }
    var inner = FALLBACK_SVG_PATHS[name] || FALLBACK_SVG_PATHS['dongson-sun'];
    return (
      '<svg class="dcls-a20-svg" width="' +
      px +
      '" height="' +
      px +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      inner +
      '</svg>'
    );
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[ch];
    });
  }

  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function smoothScrollToElement(targetEl) {
    if (!targetEl) return;
    targetEl.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });
  }

  /* ------------------------------------------------------------------------
     1. T0400–T0405: NÂNG CẤP PHÂN KHU "VỀ DỰ ÁN" (.gioi-thieu / #ve-du-an)
     ------------------------------------------------------------------------ */
  function upgradeAboutSection() {
    var section = doc.querySelector('section.gioi-thieu');
    if (!section || section.getAttribute('data-dcls-about-upgraded') === '1') return;

    var inner = section.querySelector('.gioi-thieu__inner');
    var title = section.querySelector('.gioi-thieu__title');
    var iconWrap = section.querySelector('.gioi-thieu__icon');
    if (!inner || !title) return;

    section.setAttribute('data-dcls-about-upgraded', '1');
    if (!section.id) {
      section.id = 've-du-an';
    }
    if (!section.hasAttribute('tabindex')) {
      section.setAttribute('tabindex', '-1');
    }

    // Thay thế emoji thô bằng ấn chương Trống Đồng Đông Sơn Vector sắc nét
    if (iconWrap) {
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = renderIcon('bronze-drum', 32);
    }

    // Chèn Eyebrow định vị Tập đoàn Giáo dục – Di sản Số phía trên tiêu đề
    var eyebrow = doc.createElement('div');
    eyebrow.className = 'dcls-about-eyebrow';
    eyebrow.textContent = 'Sáng Kiến Giáo Dục Số & Bảo Tồn Di Sản Quốc Gia';
    title.parentNode.insertBefore(eyebrow, title);

    // 4 chỉ số KPI Học thuật & Di sản Số (font-variant-numeric: tabular-nums)
    var statsGrid = doc.createElement('div');
    statsGrid.className = 'dcls-about-stats';
    statsGrid.setAttribute('aria-label', 'Chỉ số quy mô hệ sinh thái Dấu Chân Lịch Sử');
    statsGrid.innerHTML =
      '<div class="dcls-about-stat">' +
      '<span class="dcls-about-stat__value">4.000+</span>' +
      '<span class="dcls-about-stat__label">Năm Văn Hiến Việt Nam</span>' +
      '<p class="dcls-about-stat__desc">Xuyên suốt từ thời đại Hồng Bàng – Văn Lang đến kỷ nguyên độc lập, hiện đại.</p>' +
      '</div>' +
      '<div class="dcls-about-stat">' +
      '<span class="dcls-about-stat__value">10 – 12</span>' +
      '<span class="dcls-about-stat__label">Chuẩn Chương Trình THPT</span>' +
      '<p class="dcls-about-stat__desc">Bám sát GDPT 2018 với sơ đồ tư duy, flashcard và đề luyện thi cấu trúc mới.</p>' +
      '</div>' +
      '<div class="dcls-about-stat">' +
      '<span class="dcls-about-stat__value">360°</span>' +
      '<span class="dcls-about-stat__label">Bảo Tàng &amp; Sa Bàn 3D</span>' +
      '<p class="dcls-about-stat__desc">Tái hiện Trống đồng Ngọc Lũ, cọc Bạch Đằng 1288 và không gian chiến trường số.</p>' +
      '</div>' +
      '<div class="dcls-about-stat">' +
      '<span class="dcls-about-stat__value">24/7</span>' +
      '<span class="dcls-about-stat__label">Sử Quan AI &amp; Đa Nền Tảng</span>' +
      '<p class="dcls-about-stat__desc">Hỗ trợ tra cứu học thuật tức thời cùng ứng dụng PWA mượt mà trên mọi thiết bị.</p>' +
      '</div>';
    inner.appendChild(statsGrid);

    // 3 Trụ cột kiến trúc Tập đoàn Giáo dục – Di sản Số
    var pillarsGrid = doc.createElement('div');
    pillarsGrid.className = 'dcls-about-pillars';
    pillarsGrid.innerHTML =
      '<article class="dcls-about-pillar">' +
      '<div class="dcls-about-pillar__head">' +
      '<span class="dcls-about-pillar__badge">' +
      renderIcon('scroll-book', 20) +
      '</span>' +
      '<h3 class="dcls-about-pillar__title">Học Thuật &amp; Khảo Thí Chuẩn Hóa</h3>' +
      '</div>' +
      '<p class="dcls-about-pillar__body">Kết hợp Tàng Thư Các trực quan với Thao Trường luyện đề trắc nghiệm bốn lựa chọn và đúng/sai, phân tích lỗi sai chuyên sâu theo từng chuyên đề.</p>' +
      '<span class="dcls-about-pillar__meta">EDTECH CORE · KHỐI 10–12</span>' +
      '</article>' +
      '<article class="dcls-about-pillar">' +
      '<div class="dcls-about-pillar__head">' +
      '<span class="dcls-about-pillar__badge">' +
      renderIcon('cube-360', 20) +
      '</span>' +
      '<h3 class="dcls-about-pillar__title">Công Nghệ Bảo Tồn Di Sản Số</h3>' +
      '</div>' +
      '<p class="dcls-about-pillar__body">Số hóa cổ vật quốc bảo bằng đồ họa WebGL 3D thời gian thực, bản đồ di sản tương tác và kho tư liệu Châu bản, chiếu hịch nguyên bản.</p>' +
      '<span class="dcls-about-pillar__meta">DIGITAL HERITAGE · WEBGL 3D</span>' +
      '</article>' +
      '<article class="dcls-about-pillar">' +
      '<div class="dcls-about-pillar__head">' +
      '<span class="dcls-about-pillar__badge">' +
      renderIcon('crossed-swords', 20) +
      '</span>' +
      '<h3 class="dcls-about-pillar__title">Nhập Vai Chiến Thuật &amp; Cộng Đồng</h3>' +
      '</div>' +
      '<p class="dcls-about-pillar__body">Trải nghiệm hào khí Bạch Đằng – Như Nguyệt qua Sa bàn chiến thuật 2D/3D và kết nối cộng đồng yêu sử Việt tại diễn đàn Quần Anh Hội.</p>' +
      '<span class="dcls-about-pillar__meta">GAMIFICATION · QUẦN ANH HỘI</span>' +
      '</article>';
    inner.appendChild(pillarsGrid);

    // Dải nút hành động nhanh
    var actions = doc.createElement('div');
    actions.className = 'dcls-about-actions';

    var btnMuseum = doc.createElement('button');
    btnMuseum.type = 'button';
    btnMuseum.className = 'dcls-about-btn dcls-about-btn--primary';
    btnMuseum.innerHTML = renderIcon('cube-360', 18) + '<span>Khám phá Bảo tàng 3D</span>';
    btnMuseum.addEventListener('click', function () {
      if (typeof global.moModalDuLieu === 'function') {
        global.moModalDuLieu('bao-vat-3d', 'Bảo tàng > Bảo Vật 3D');
      } else {
        global.location.href = 'sa-ban-3d.html';
      }
    });

    var btnFeedback = doc.createElement('button');
    btnFeedback.type = 'button';
    btnFeedback.className = 'dcls-about-btn';
    btnFeedback.innerHTML = renderIcon('imperial-seal', 18) + '<span>Góp ý phát triển dự án</span>';
    btnFeedback.addEventListener('click', function () {
      if (typeof global.moGopYWeb === 'function') {
        global.moGopYWeb();
      }
    });

    actions.appendChild(btnMuseum);
    actions.appendChild(btnFeedback);
    inner.appendChild(actions);
  }

  /* ------------------------------------------------------------------------
     2. T0406–T0413: HỘP THOẠI GÓP Ý (#web-feedback-overlay) &
        ENTERPRISE ADMIN DASHBOARD (#web-feedback-admin-panel)
     ------------------------------------------------------------------------ */
  var STATUS_LABELS = {
    new: 'Mới nhận',
    reviewing: 'Đang xem xét',
    resolved: 'Đã xử lý',
    dismissed: 'Đã đóng'
  };

  var adminFilterState = {
    query: '',
    status: 'all',
    topic: 'all',
    viewMode: 'cards'
  };

  var isSyncingAdminDom = false;
  var lastFeedbackTrigger = null;

  function formatNumberVi(n) {
    return Number(n || 0).toLocaleString('vi-VN');
  }

  function parseAdminRecordsFromDom(listEl) {
    if (!listEl) return [];
    var articles = Array.prototype.slice.call(listEl.querySelectorAll('article.web-feedback-item'));
    return articles.map(function (article, idx) {
      var selectEl = article.querySelector('select[data-feedback-status]');
      var id = selectEl ? selectEl.getAttribute('data-feedback-status') || String(idx) : String(idx);
      var status = selectEl && STATUS_LABELS[selectEl.value] ? selectEl.value : 'new';

      var h3 = article.querySelector('h3');
      var title = h3 ? h3.textContent.trim() : 'Không tiêu đề';

      // Đọc các đoạn <p> trực tiếp trong article
      var paragraphs = Array.prototype.slice.call(article.querySelectorAll(':scope > p'));
      var metaLine = paragraphs[0] ? paragraphs[0].textContent.trim() : '';
      var isBug = metaLine.indexOf('Báo lỗi') !== -1;
      var topic = isBug ? 'bug' : 'suggestion';
      var topicLabel = isBug ? '🐞 Báo lỗi website' : '💡 Góp ý xây dựng';

      var dotParts = metaLine.split('·');
      var dateText = dotParts.length > 1 ? dotParts.slice(1).join('·').trim() : 'Vừa gửi';

      var contentText = '';
      var reporterText = '';
      for (var i = 1; i < paragraphs.length; i++) {
        if (paragraphs[i].classList.contains('web-feedback-hint')) {
          reporterText = paragraphs[i].textContent.replace(/^Người gửi:\s*/i, '').trim();
        } else if (!contentText) {
          contentText = paragraphs[i].textContent.trim();
        }
      }

      var mediaCount = article.querySelectorAll('img, video').length;

      return {
        article: article,
        selectEl: selectEl,
        id: id,
        title: title,
        status: status,
        topic: topic,
        topicLabel: topicLabel,
        dateText: dateText,
        content: contentText,
        reporter: reporterText || 'Thành viên',
        mediaCount: mediaCount
      };
    });
  }

  function syncAdminDashboard() {
    if (isSyncingAdminDom) return;
    var panel = doc.getElementById('web-feedback-admin-panel');
    var listEl = doc.getElementById('web-feedback-admin-list');
    if (!panel || !listEl) return;

    isSyncingAdminDom = true;
    try {
      var records = parseAdminRecordsFromDom(listEl);
      var counts = { total: records.length, new: 0, reviewing: 0, resolved: 0, dismissed: 0 };

      var q = adminFilterState.query.trim().toLowerCase();
      var visibleRecords = [];

      records.forEach(function (rec) {
        if (counts[rec.status] !== undefined) counts[rec.status] += 1;

        rec.article.setAttribute('data-status', rec.status);
        rec.article.setAttribute('data-topic', rec.topic);

        // Chèn thanh tiêu đề + huy hiệu trạng thái ngữ nghĩa không phá hủy h3
        var h3 = rec.article.querySelector('h3');
        if (h3) {
          var topWrap = rec.article.querySelector('.dcls-fb-item-top');
          if (!topWrap) {
            topWrap = doc.createElement('div');
            topWrap.className = 'dcls-fb-item-top';
            h3.parentNode.insertBefore(topWrap, h3);
            topWrap.appendChild(h3);
          }
          var pill = topWrap.querySelector('.dcls-fb-status-pill');
          if (!pill) {
            pill = doc.createElement('span');
            pill.className = 'dcls-fb-status-pill';
            topWrap.appendChild(pill);
          }
          pill.setAttribute('data-status', rec.status);
          pill.textContent = STATUS_LABELS[rec.status] || STATUS_LABELS.new;
        }

        var matchStatus = adminFilterState.status === 'all' || rec.status === adminFilterState.status;
        var matchTopic = adminFilterState.topic === 'all' || rec.topic === adminFilterState.topic;
        var matchQuery =
          !q ||
          rec.title.toLowerCase().indexOf(q) !== -1 ||
          rec.content.toLowerCase().indexOf(q) !== -1 ||
          rec.reporter.toLowerCase().indexOf(q) !== -1;

        var isVisible = matchStatus && matchTopic && matchQuery;
        rec.article.hidden = !isVisible;
        if (isVisible) visibleRecords.push(rec);
      });

      // Cập nhật 4 thẻ KPI
      var elTotal = doc.getElementById('dcls-kpi-total');
      var elNew = doc.getElementById('dcls-kpi-new');
      var elReview = doc.getElementById('dcls-kpi-review');
      var elResolved = doc.getElementById('dcls-kpi-resolved');
      if (elTotal) elTotal.textContent = formatNumberVi(counts.total);
      if (elNew) elNew.textContent = formatNumberVi(counts.new);
      if (elReview) elReview.textContent = formatNumberVi(counts.reviewing);
      if (elResolved) elResolved.textContent = formatNumberVi(counts.resolved);

      // Cập nhật huy hiệu đếm trên nút mở Admin
      var toggleBadge = doc.getElementById('dcls-fb-admin-badge');
      if (toggleBadge) {
        toggleBadge.textContent =
          counts.total > 0
            ? counts.new > 0
              ? counts.new + ' mới / ' + counts.total + ' mục'
              : counts.total + ' mục'
            : 'Quản trị';
      }

      // Cập nhật dòng tóm tắt lọc
      var summaryEl = doc.getElementById('dcls-fb-filter-summary');
      if (summaryEl) {
        if (counts.total === 0) {
          summaryEl.textContent = 'Danh sách trống hoặc đang đồng bộ dữ liệu từ Firestore.';
        } else {
          summaryEl.textContent =
            'Hiển thị ' +
            formatNumberVi(visibleRecords.length) +
            ' / ' +
            formatNumberVi(counts.total) +
            ' phản hồi' +
            (counts.new > 0 ? ' · ' + formatNumberVi(counts.new) + ' mục mới cần duyệt' : '');
        }
      }

      // Đồng bộ Bảng dữ liệu quản trị (Enterprise Responsive Data Table)
      var tbody = doc.getElementById('dcls-fb-table-body');
      if (tbody) {
        if (!visibleRecords.length) {
          tbody.innerHTML =
            '<tr><td colspan="5">Không có mục góp ý nào khớp với bộ lọc hiện tại.</td></tr>';
        } else {
          tbody.innerHTML = visibleRecords
            .map(function (rec) {
              var excerpt =
                rec.content.length > 110 ? rec.content.slice(0, 110) + '…' : rec.content;
              var mediaTag =
                rec.mediaCount > 0 ? ' · 📎 ' + rec.mediaCount + ' tệp' : '';
              var opts = ['new', 'reviewing', 'resolved', 'dismissed']
                .map(function (val) {
                  var sel = rec.status === val ? ' selected' : '';
                  return (
                    '<option value="' +
                    val +
                    '"' +
                    sel +
                    '>' +
                    escapeHtml(STATUS_LABELS[val]) +
                    '</option>'
                  );
                })
                .join('');

              return (
                '<tr>' +
                '<th scope="row">' +
                escapeHtml(rec.title) +
                '<span class="dcls-fb-table-excerpt">' +
                escapeHtml(excerpt) +
                escapeHtml(mediaTag) +
                '</span>' +
                '</th>' +
                '<td>' +
                escapeHtml(rec.topicLabel) +
                '</td>' +
                '<td>' +
                escapeHtml(rec.reporter) +
                '</td>' +
                '<td><span class="dcls-fb-table-date">' +
                escapeHtml(rec.dateText) +
                '</span></td>' +
                '<td>' +
                '<select class="dcls-fb-table-select" aria-label="Cập nhật trạng thái cho ' +
                escapeHtml(rec.title) +
                '" data-mirror-feedback-id="' +
                escapeHtml(rec.id) +
                '">' +
                opts +
                '</select>' +
                '</td>' +
                '</tr>'
              );
            })
            .join('');
        }
      }
    } finally {
      isSyncingAdminDom = false;
    }
  }

  function exportAdminCsv() {
    var listEl = doc.getElementById('web-feedback-admin-list');
    var records = parseAdminRecordsFromDom(listEl).filter(function (rec) {
      return !rec.article.hidden;
    });
    if (!records.length) return;

    var header = ['ID', 'Tieu de', 'Chu de', 'Trang thai', 'Thoi gian', 'Nguoi gui', 'So tep dinh kem', 'Noi dung'];
    var rows = records.map(function (r) {
      return [
        r.id,
        r.title,
        r.topic === 'bug' ? 'Bao loi' : 'Gop y',
        STATUS_LABELS[r.status] || r.status,
        r.dateText,
        r.reporter,
        String(r.mediaCount),
        r.content.replace(/\r?\n/g, ' ')
      ];
    });

    var csvLines = [header].concat(rows).map(function (cols) {
      return cols
        .map(function (cell) {
          var str = String(cell == null ? '' : cell).replace(/"/g, '""');
          return '"' + str + '"';
        })
        .join(',');
    });

    var blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;'
    });
    var url = URL.createObjectURL(blob);
    var link = doc.createElement('a');
    link.href = url;
    link.download = 'dau-chan-lich-su-gop-y-' + new Date().toISOString().slice(0, 10) + '.csv';
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function upgradeFeedbackOverlay() {
    var overlay = doc.getElementById('web-feedback-overlay');
    if (!overlay || overlay.getAttribute('data-dcls-fb-upgraded') === '1') return;
    overlay.setAttribute('data-dcls-fb-upgraded', '1');

    var dialog = overlay.querySelector('.web-feedback-dialog');
    var head = overlay.querySelector('.web-feedback-head');
    var titleEl = doc.getElementById('web-feedback-title');
    var form = doc.getElementById('web-feedback-form');
    var titleInput = doc.getElementById('web-feedback-title-input');
    var contentInput = doc.getElementById('web-feedback-content');
    var mediaInput = doc.getElementById('web-feedback-media');
    var uploadStatus = doc.getElementById('web-feedback-upload-status');
    var adminToggle = doc.getElementById('web-feedback-admin-toggle');
    var adminPanel = doc.getElementById('web-feedback-admin-panel');
    var adminList = doc.getElementById('web-feedback-admin-list');

    // 2.1 Eyebrow & nhóm tiêu đề hộp thoại (bảo toàn #web-feedback-title)
    if (head && titleEl && !head.querySelector('.dcls-fb-head-titles')) {
      var titlesWrap = doc.createElement('div');
      titlesWrap.className = 'dcls-fb-head-titles';
      var eyebrow = doc.createElement('span');
      eyebrow.className = 'dcls-fb-eyebrow';
      eyebrow.textContent = 'Trung Tâm Tiếp Nhận Góp Ý & Quản Trị Chất Lượng';
      head.insertBefore(titlesWrap, titleEl);
      titlesWrap.appendChild(eyebrow);
      titlesWrap.appendChild(titleEl);
    }

    // 2.2 Bộ đếm ký tự trực tiếp (tabular-nums)
    function attachCounter(inputEl, maxLen, counterId) {
      if (!inputEl || !inputEl.id) return null;
      var label = overlay.querySelector('label[for="' + inputEl.id + '"]');
      if (!label) return null;
      var span = doc.createElement('span');
      span.className = 'dcls-fb-char-count';
      span.id = counterId;
      label.appendChild(span);

      var update = function () {
        var len = (inputEl.value || '').length;
        span.textContent = formatNumberVi(len) + ' / ' + formatNumberVi(maxLen);
        span.classList.toggle('is-near-limit', len >= maxLen * 0.88);
      };
      inputEl.addEventListener('input', update);
      update();
      return update;
    }

    var updateTitleCounter = attachCounter(titleInput, 120, 'dcls-fb-title-count');
    var updateContentCounter = attachCounter(contentInput, 3000, 'dcls-fb-content-count');

    // 2.3 Chip xem trước tệp đính kèm (#web-feedback-media)
    var fileChipsWrap = null;
    if (mediaInput && mediaInput.parentNode) {
      fileChipsWrap = doc.createElement('div');
      fileChipsWrap.className = 'dcls-fb-file-chips';
      fileChipsWrap.id = 'dcls-fb-file-chips';
      fileChipsWrap.setAttribute('aria-live', 'polite');
      mediaInput.insertAdjacentElement('afterend', fileChipsWrap);

      mediaInput.addEventListener('change', function () {
        var files = Array.prototype.slice.call(mediaInput.files || []);
        if (!files.length) {
          fileChipsWrap.innerHTML = '';
          return;
        }
        fileChipsWrap.innerHTML = files
          .map(function (file, i) {
            var isVideo = (file.type || '').indexOf('video/') === 0;
            var limitMb = isVideo ? 80 : 15;
            var sizeMb = file.size / (1024 * 1024);
            var overLimit = i >= 3 || sizeMb > limitMb;
            var cls = 'dcls-fb-file-chip' + (overLimit ? ' dcls-fb-file-chip--warn' : '');
            var icon = isVideo ? '🎬' : '🖼️';
            return (
              '<span class="' +
              cls +
              '">' +
              '<span aria-hidden="true">' +
              icon +
              '</span>' +
              '<span class="dcls-fb-file-chip__name">' +
              escapeHtml(file.name) +
              '</span>' +
              '<span class="dcls-fb-file-chip__size">' +
              sizeMb.toFixed(2) +
              ' MB</span>' +
              '</span>'
            );
          })
          .join('');
      });
    }

    if (form) {
      form.addEventListener('reset', function () {
        setTimeout(function () {
          if (updateTitleCounter) updateTitleCounter();
          if (updateContentCounter) updateContentCounter();
          if (fileChipsWrap) fileChipsWrap.innerHTML = '';
        }, 0);
      });
    }

    // 2.4 Thanh tiến trình tải tệp Cloudinary (theo dõi #web-feedback-upload-status)
    if (uploadStatus && uploadStatus.parentNode) {
      var bar = doc.createElement('div');
      bar.className = 'dcls-fb-upload-bar';
      bar.id = 'dcls-fb-upload-bar';
      bar.hidden = true;
      var fill = doc.createElement('div');
      fill.className = 'dcls-fb-upload-bar__fill';
      bar.appendChild(fill);
      uploadStatus.insertAdjacentElement('afterend', bar);

      var statusObserver = new MutationObserver(function () {
        var txt = (uploadStatus.textContent || '').trim();
        var match = txt.match(/(\d+)\s*%/);
        if (match) {
          var pct = Math.max(0, Math.min(100, parseInt(match[1], 10)));
          bar.hidden = false;
          fill.style.setProperty('--fb-upload-ratio', (pct / 100).toFixed(3));
        } else if (txt.indexOf('Đang lưu') !== -1 || txt.indexOf('Đang gửi') !== -1) {
          bar.hidden = false;
          fill.style.setProperty('--fb-upload-ratio', '0.96');
        } else {
          bar.hidden = true;
          fill.style.setProperty('--fb-upload-ratio', '0');
        }
      });
      statusObserver.observe(uploadStatus, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    // 2.5 Khởi tạo Enterprise Admin Dashboard bên trong #web-feedback-admin-panel
    if (adminToggle && adminPanel && adminList) {
      adminToggle.setAttribute('aria-controls', 'web-feedback-admin-panel');
      adminToggle.setAttribute('aria-expanded', String(!adminPanel.hidden));

      if (!doc.getElementById('dcls-fb-admin-badge')) {
        var toggleTextWrap = doc.createElement('span');
        toggleTextWrap.textContent = adminToggle.textContent.trim();
        var badge = doc.createElement('span');
        badge.className = 'dcls-fb-admin-toggle-badge';
        badge.id = 'dcls-fb-admin-badge';
        badge.textContent = 'Quản trị';
        adminToggle.textContent = '';
        adminToggle.appendChild(toggleTextWrap);
        adminToggle.appendChild(badge);
      }

      // Dải 4 thẻ KPI + Thanh công cụ lọc/tìm kiếm/chuyển đổi Bảng
      var controlsWrap = doc.createElement('div');
      controlsWrap.className = 'dcls-fb-admin-controls';
      controlsWrap.innerHTML =
        '<div class="dcls-fb-kpi-grid" aria-label="Thống kê nhanh góp ý">' +
        '<div class="dcls-fb-kpi-card">' +
        '<span class="dcls-fb-kpi-card__label">Tổng tiếp nhận</span>' +
        '<span class="dcls-fb-kpi-card__val" id="dcls-kpi-total">0</span>' +
        '</div>' +
        '<div class="dcls-fb-kpi-card dcls-fb-kpi-card--new">' +
        '<span class="dcls-fb-kpi-card__label">Mới nhận</span>' +
        '<span class="dcls-fb-kpi-card__val" id="dcls-kpi-new">0</span>' +
        '</div>' +
        '<div class="dcls-fb-kpi-card dcls-fb-kpi-card--review">' +
        '<span class="dcls-fb-kpi-card__label">Đang xem xét</span>' +
        '<span class="dcls-fb-kpi-card__val" id="dcls-kpi-review">0</span>' +
        '</div>' +
        '<div class="dcls-fb-kpi-card dcls-fb-kpi-card--resolved">' +
        '<span class="dcls-fb-kpi-card__label">Đã xử lý</span>' +
        '<span class="dcls-fb-kpi-card__val" id="dcls-kpi-resolved">0</span>' +
        '</div>' +
        '</div>' +
        '<div class="dcls-fb-toolbar">' +
        '<input type="search" id="dcls-fb-admin-search" class="dcls-fb-toolbar__search" placeholder="Tìm theo tiêu đề, mô tả, người gửi…" aria-label="Tìm kiếm góp ý quản trị" autocomplete="off">' +
        '<select id="dcls-fb-filter-status" class="dcls-fb-toolbar__select" aria-label="Lọc theo trạng thái">' +
        '<option value="all">Mọi trạng thái</option>' +
        '<option value="new">Mới nhận</option>' +
        '<option value="reviewing">Đang xem xét</option>' +
        '<option value="resolved">Đã xử lý</option>' +
        '<option value="dismissed">Đã đóng</option>' +
        '</select>' +
        '<select id="dcls-fb-filter-topic" class="dcls-fb-toolbar__select" aria-label="Lọc theo chủ đề">' +
        '<option value="all">Mọi chủ đề</option>' +
        '<option value="bug">🐞 Báo lỗi</option>' +
        '<option value="suggestion">💡 Góp ý</option>' +
        '</select>' +
        '<button type="button" id="dcls-fb-view-cards" class="dcls-fb-toolbar__btn" aria-pressed="true">Thẻ chi tiết</button>' +
        '<button type="button" id="dcls-fb-view-table" class="dcls-fb-toolbar__btn" aria-pressed="false">Bảng dữ liệu</button>' +
        '<button type="button" id="dcls-fb-export-csv" class="dcls-fb-toolbar__btn">⬇ Xuất CSV</button>' +
        '</div>' +
        '<p id="dcls-fb-filter-summary" class="dcls-fb-filter-summary" aria-live="polite">Chọn “Xem góp ý gửi về” để đồng bộ dữ liệu.</p>';
      adminPanel.insertBefore(controlsWrap, adminList);

      // Bảng dữ liệu chuẩn responsive-table (sticky thead + sticky tbody th + @container stacked)
      var tableWrap = doc.createElement('div');
      tableWrap.className = 'dcls-fb-table-wrap';
      tableWrap.id = 'dcls-fb-table-wrap';
      tableWrap.setAttribute('tabindex', '0');
      tableWrap.setAttribute('role', 'region');
      tableWrap.setAttribute('aria-label', 'Bảng dữ liệu quản trị góp ý và báo lỗi');
      tableWrap.innerHTML =
        '<table class="dcls-fb-admin-table">' +
        '<caption>Danh sách góp ý và báo lỗi gửi về hệ thống Dấu Chân Lịch Sử</caption>' +
        '<thead>' +
        '<tr>' +
        '<th scope="col">Tiêu đề &amp; Nội dung</th>' +
        '<th scope="col">Chủ đề</th>' +
        '<th scope="col">Người gửi</th>' +
        '<th scope="col">Thời gian</th>' +
        '<th scope="col">Trạng thái</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody id="dcls-fb-table-body">' +
        '<tr><td colspan="5">Đang chờ tải danh sách…</td></tr>' +
        '</tbody>' +
        '</table>';
      adminList.insertAdjacentElement('afterend', tableWrap);

      // Gắn sự kiện bộ lọc & chuyển đổi chế độ xem
      var searchEl = doc.getElementById('dcls-fb-admin-search');
      var statusFilterEl = doc.getElementById('dcls-fb-filter-status');
      var topicFilterEl = doc.getElementById('dcls-fb-filter-topic');
      var btnCards = doc.getElementById('dcls-fb-view-cards');
      var btnTable = doc.getElementById('dcls-fb-view-table');
      var btnCsv = doc.getElementById('dcls-fb-export-csv');

      if (searchEl) {
        searchEl.addEventListener('input', function () {
          adminFilterState.query = searchEl.value || '';
          syncAdminDashboard();
        });
      }
      if (statusFilterEl) {
        statusFilterEl.addEventListener('change', function () {
          adminFilterState.status = statusFilterEl.value;
          syncAdminDashboard();
        });
      }
      if (topicFilterEl) {
        topicFilterEl.addEventListener('change', function () {
          adminFilterState.topic = topicFilterEl.value;
          syncAdminDashboard();
        });
      }

      var setViewMode = function (mode) {
        adminFilterState.viewMode = mode;
        adminPanel.setAttribute('data-view-mode', mode);
        if (btnCards) btnCards.setAttribute('aria-pressed', String(mode === 'cards'));
        if (btnTable) btnTable.setAttribute('aria-pressed', String(mode === 'table'));
      };
      if (btnCards) {
        btnCards.addEventListener('click', function () {
          setViewMode('cards');
        });
      }
      if (btnTable) {
        btnTable.addEventListener('click', function () {
          setViewMode('table');
        });
      }
      if (btnCsv) {
        btnCsv.addEventListener('click', exportAdminCsv);
      }

      // Khi đổi trạng thái từ Bảng dữ liệu -> ủy quyền sang <select data-feedback-status> thật để gọi Firestore updateDoc gốc
      tableWrap.addEventListener('change', function (evt) {
        var mirrorSelect = evt.target.closest('select[data-mirror-feedback-id]');
        if (!mirrorSelect) return;
        var itemId = mirrorSelect.getAttribute('data-mirror-feedback-id');
        var allSelects = adminList.querySelectorAll('select[data-feedback-status]');
        for (var i = 0; i < allSelects.length; i++) {
          if (allSelects[i].getAttribute('data-feedback-status') === itemId) {
            allSelects[i].value = mirrorSelect.value;
            allSelects[i].dispatchEvent(new Event('change', { bubbles: true }));
            break;
          }
        }
      });

      // Đồng bộ lại huy hiệu trạng thái khi đổi trực tiếp trong danh sách Thẻ
      adminList.addEventListener('change', function (evt) {
        if (evt.target && evt.target.matches('select[data-feedback-status]')) {
          syncAdminDashboard();
        }
      });

      // Theo dõi cập nhật onSnapshot từ Firestore trên #web-feedback-admin-list
      var listObserver = new MutationObserver(function () {
        syncAdminDashboard();
      });
      listObserver.observe(adminList, { childList: true });

      // Theo dõi đóng/mở #web-feedback-admin-panel để mở rộng hộp thoại & đồng bộ aria-expanded
      var panelObserver = new MutationObserver(function () {
        var isOpen = !adminPanel.hidden;
        adminToggle.setAttribute('aria-expanded', String(isOpen));
        if (dialog) dialog.classList.toggle('is-admin-expanded', isOpen);
      });
      panelObserver.observe(adminPanel, { attributes: true, attributeFilter: ['hidden'] });
    }

    // 2.6 Quản lý Bẫy tiêu điểm (Focus Trap) & Hoàn trả tiêu điểm khi đóng hộp thoại
    var overlayObserver = new MutationObserver(function () {
      var isOpen = overlay.classList.contains('open');
      if (isOpen) {
        if (doc.activeElement && !overlay.contains(doc.activeElement)) {
          lastFeedbackTrigger = doc.activeElement;
        }
      } else if (lastFeedbackTrigger && typeof lastFeedbackTrigger.focus === 'function') {
        var toFocus = lastFeedbackTrigger;
        lastFeedbackTrigger = null;
        if (doc.contains(toFocus)) {
          toFocus.focus({ preventScroll: true });
        }
      }
    });
    overlayObserver.observe(overlay, { attributes: true, attributeFilter: ['class'] });

    overlay.addEventListener('keydown', function (evt) {
      if (evt.key !== 'Tab' || !overlay.classList.contains('open') || !dialog) return;
      var focusables = Array.prototype.slice
        .call(
          dialog.querySelectorAll(
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        )
        .filter(function (el) {
          return !el.closest('[hidden]') && el.offsetParent !== null;
        });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (evt.shiftKey && doc.activeElement === first) {
        evt.preventDefault();
        last.focus();
      } else if (!evt.shiftKey && doc.activeElement === last) {
        evt.preventDefault();
        first.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. T0414–T0417: DẢI HOA VĂN ĐÔNG SƠN KẾT THÚC TRANG &
        ENTERPRISE MULTI-COLUMN FOOTER (footer.footer)
     ------------------------------------------------------------------------ */
  function buildDongSonWingSvg(isMirrored) {
    var transformAttr = isMirrored ? ' transform="scale(-1,1) translate(-360,0)"' : '';
    return (
      '<svg viewBox="0 0 360 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true" focusable="false" preserveAspectRatio="none">' +
      '<g' +
      transformAttr +
      '>' +
      '<line x1="0" y1="3" x2="356" y2="3" stroke-opacity="0.55"/>' +
      '<line x1="0" y1="21" x2="356" y2="21" stroke-opacity="0.55"/>' +
      '<polyline points="0,19 12,5 24,19 36,5 48,19 60,5 72,19 84,5 96,19 108,5 120,19 132,5 144,19 156,5 168,19 180,5" stroke-opacity="0.65"/>' +
      '<circle cx="204" cy="12" r="4.2"/>' +
      '<circle cx="204" cy="12" r="1.2" fill="currentColor" stroke="none"/>' +
      '<circle cx="228" cy="12" r="4.2"/>' +
      '<circle cx="228" cy="12" r="1.2" fill="currentColor" stroke="none"/>' +
      '<circle cx="252" cy="12" r="4.2"/>' +
      '<circle cx="252" cy="12" r="1.2" fill="currentColor" stroke="none"/>' +
      '<line x1="208.2" y1="12" x2="223.8" y2="12" stroke-opacity="0.6"/>' +
      '<line x1="232.2" y1="12" x2="247.8" y2="12" stroke-opacity="0.6"/>' +
      '<path d="M274 15L296 9M296 9L284 5M290 12L272 18M296 9L314 7" stroke-width="1.4"/>' +
      '<path d="M322 15L344 9M344 9L332 5M338 12L320 18M344 9L358 7" stroke-width="1.4"/>' +
      '</g>' +
      '</svg>'
    );
  }

  function upgradeFooter() {
    var footer = doc.querySelector('footer.footer');
    if (!footer || footer.getAttribute('data-dcls-footer-upgraded') === '1') return;

    var logoEl = footer.querySelector('.footer__logo');
    var textEl = footer.querySelector('.footer__text');
    var dividerEl = footer.querySelector('.footer__divider');
    var linksEl = footer.querySelector('.footer__links');
    var copyEl = footer.querySelector('.footer__copy');
    if (!logoEl || !linksEl || !copyEl) return;

    footer.setAttribute('data-dcls-footer-upgraded', '1');
    if (!footer.id) {
      footer.id = 'chan-trang';
    }
    if (!footer.hasAttribute('tabindex')) {
      footer.setAttribute('tabindex', '-1');
    }

    // 3.1 Dải hoa văn Trống đồng Đông Sơn kết thúc trang
    var frieze = doc.createElement('div');
    frieze.className = 'dcls-dongson-frieze';
    frieze.setAttribute('aria-hidden', 'true');
    frieze.innerHTML =
      '<div class="dcls-dongson-frieze__band">' +
      '<div class="dcls-dongson-frieze__wing">' +
      buildDongSonWingSvg(false) +
      '</div>' +
      '<div class="dcls-dongson-frieze__medallion">' +
      renderIcon('dongson-sun', 28) +
      '</div>' +
      '<div class="dcls-dongson-frieze__wing">' +
      buildDongSonWingSvg(true) +
      '</div>' +
      '</div>' +
      '<p class="dcls-dongson-frieze__motto">Hào Khí Đông A · Văn Hiến Ngàn Năm · Di Sản Số Việt Nam</p>';

    // 3.2 Khung lưới Enterprise Footer 4 cột (bảo toàn 100% node gốc)
    var shell = doc.createElement('div');
    shell.className = 'dcls-footer-shell';

    var grid = doc.createElement('div');
    grid.className = 'dcls-footer-grid';

    // Cột 1: Thương hiệu & Sứ mệnh (chứa .footer__logo, .footer__text, .footer__divider gốc)
    var colBrand = doc.createElement('div');
    colBrand.className = 'dcls-footer-col';
    colBrand.appendChild(logoEl);
    if (textEl) colBrand.appendChild(textEl);
    if (dividerEl) colBrand.appendChild(dividerEl);

    var badges = doc.createElement('div');
    badges.className = 'dcls-footer-badges';
    badges.innerHTML =
      '<span class="dcls-footer-badge">Nghiên cứu KHKT THPT</span>' +
      '<span class="dcls-footer-badge">GDPT 2018</span>' +
      '<span class="dcls-footer-badge">WebGL 3D &amp; AI</span>';
    colBrand.appendChild(badges);

    // Cột 2: Không gian học tập (chứa nguyên vẹn .footer__links gốc)
    var colLearn = doc.createElement('nav');
    colLearn.className = 'dcls-footer-col';
    colLearn.setAttribute('aria-label', 'Không gian học tập chính');
    var titleLearn = doc.createElement('h3');
    titleLearn.className = 'dcls-footer-col__title';
    titleLearn.textContent = 'Không Gian Học Tập';
    colLearn.appendChild(titleLearn);
    colLearn.appendChild(linksEl);

    // Cột 3: Bảo tàng & Sa bàn số
    var colHeritage = doc.createElement('nav');
    colHeritage.className = 'dcls-footer-col';
    colHeritage.setAttribute('aria-label', 'Bảo tàng và Sa bàn số');
    colHeritage.innerHTML =
      '<h3 class="dcls-footer-col__title">Bảo Tàng &amp; Sa Bàn Số</h3>' +
      '<ul class="dcls-footer-nav-list">' +
      '<li><a href="sa-ban-3d.html" class="dcls-footer-action-link">🚀 Sa Bàn Bạch Đằng 3D</a></li>' +
      '<li><a href="sanh-game.html" class="dcls-footer-action-link">🏯 Chiến Dịch Nhập Vai Lịch Sử</a></li>' +
      '<li><a href="sa-ban-nhu-nguyet.html" class="dcls-footer-action-link">🌊 Phòng Tuyến Sông Như Nguyệt</a></li>' +
      '<li><button type="button" class="dcls-footer-action-link" data-footer-modal="bao-vat-3d">🏺 Bảo Vật Quốc Gia 360°</button></li>' +
      '<li><button type="button" class="dcls-footer-action-link" data-footer-modal="bao-tang">📜 Châu Bản &amp; Tư Liệu Cổ</button></li>' +
      '</ul>';

    colHeritage.addEventListener('click', function (evt) {
      var btn = evt.target.closest('button[data-footer-modal]');
      if (!btn) return;
      var modalKey = btn.getAttribute('data-footer-modal');
      if (typeof global.moModalDuLieu === 'function') {
        global.moModalDuLieu(
          modalKey,
          modalKey === 'bao-vat-3d' ? 'Bảo tàng > Bảo Vật 3D' : 'Bảo tàng Cổ vật'
        );
      }
    });

    // Cột 4: Hỗ trợ & Tiện ích hệ thống
    var colSupport = doc.createElement('div');
    colSupport.className = 'dcls-footer-col';
    colSupport.innerHTML =
      '<h3 class="dcls-footer-col__title">Hỗ Trợ &amp; Tiện Ích</h3>' +
      '<button type="button" class="dcls-footer-feedback-cta" id="dcls-footer-open-feedback">📝 Góp ý &amp; Báo lỗi Website</button>' +
      '<ul class="dcls-footer-nav-list">' +
      '<li><button type="button" class="dcls-footer-action-link" data-footer-util="cmd">⌘ Tìm kiếm nhanh (Ctrl+K)</button></li>' +
      '<li><button type="button" class="dcls-footer-action-link" data-footer-util="theme">🌗 Đổi giao diện Sơn Mài / Trúc Thư</button></li>' +
      '<li><button type="button" class="dcls-footer-action-link" data-footer-util="notes">📌 Mở sổ tay Ghi chú Bảo tàng</button></li>' +
      '<li><button type="button" class="dcls-footer-action-link" data-footer-util="top">↑ Cuộn về đầu trang</button></li>' +
      '</ul>';

    colSupport.addEventListener('click', function (evt) {
      if (evt.target.closest('#dcls-footer-open-feedback')) {
        if (typeof global.moGopYWeb === 'function') global.moGopYWeb();
        return;
      }
      var utilBtn = evt.target.closest('button[data-footer-util]');
      if (!utilBtn) return;
      var action = utilBtn.getAttribute('data-footer-util');
      if (action === 'cmd') {
        if (typeof global.openDclsCommandPalette === 'function') {
          global.openDclsCommandPalette('');
        } else {
          global.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
      } else if (action === 'theme') {
        if (typeof global.toggleDclsTheme === 'function') {
          global.toggleDclsTheme();
        } else {
          var navThemeBtn = doc.getElementById('btn-theme-toggle-nav');
          if (navThemeBtn) navThemeBtn.click();
        }
      } else if (action === 'notes') {
        var notesBtn = doc.getElementById('museum-notes-open');
        if (notesBtn) notesBtn.click();
      } else if (action === 'top') {
        global.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    });

    grid.appendChild(colBrand);
    grid.appendChild(colLearn);
    grid.appendChild(colHeritage);
    grid.appendChild(colSupport);

    // Thanh đáy Footer (bảo toàn .footer__copy gốc)
    var bottomBar = doc.createElement('div');
    bottomBar.className = 'dcls-footer-bottom';
    bottomBar.appendChild(copyEl);

    var metaEl = doc.createElement('p');
    metaEl.className = 'dcls-footer-meta';
    metaEl.textContent = 'Hệ thống Giáo dục Di sản Số · Tương thích WCAG 2.2 AA';
    bottomBar.appendChild(metaEl);

    shell.appendChild(grid);
    shell.appendChild(bottomBar);

    footer.insertBefore(frieze, footer.firstChild);
    footer.appendChild(shell);
  }

  /* ------------------------------------------------------------------------
     4. T0418–T0420: THANH CHẤM ĐỊNH VỊ NHANH BÊN LỀ PHẢI (.dcls-quick-rail)
        Hiển thị trên màn hình lớn >= 1280px, tuân thủ chuẩn scrollspy
     ------------------------------------------------------------------------ */
  var syncQuickRailState = function () {};

  function initQuickSectionRail() {
    if (doc.getElementById('dcls-quick-rail')) return;

    var candidateSections = [
      { id: 'welcome-banner-3d', label: 'Cổng Trống Đồng' },
      { id: 'khu-vuc', label: 'Tam Đại Phân Khu' },
      { id: 'interactive-timeline', label: 'Dòng Chảy Lịch Sử' },
      { id: 've-du-an', label: 'Về Dự Án' },
      { id: 'chan-trang', label: 'Chân Trang & Hỗ Trợ' }
    ];

    var activeTargets = [];
    candidateSections.forEach(function (item) {
      var el = doc.getElementById(item.id);
      if (el) {
        if (!el.hasAttribute('tabindex')) {
          el.setAttribute('tabindex', '-1');
        }
        activeTargets.push({ id: item.id, label: item.label, element: el });
      }
    });

    if (activeTargets.length < 2) return;

    var rail = doc.createElement('nav');
    rail.className = 'dcls-quick-rail';
    rail.id = 'dcls-quick-rail';
    rail.setAttribute('aria-label', 'Định vị nhanh các phân khu Sảnh Chính');

    activeTargets.forEach(function (item, index) {
      var idxStr = index + 1 < 10 ? '0' + (index + 1) : String(index + 1);
      var link = doc.createElement('a');
      link.className = 'dcls-quick-rail__link';
      link.href = '#' + item.id;
      link.setAttribute('aria-label', idxStr + '. ' + item.label);
      link.setAttribute('aria-current', index === 0 ? 'true' : 'false');
      link.innerHTML =
        '<span class="dcls-quick-rail__label" aria-hidden="true">' +
        '<span class="dcls-quick-rail__idx">' +
        idxStr +
        '</span>' +
        '<span>' +
        escapeHtml(item.label) +
        '</span>' +
        '</span>' +
        '<span class="dcls-quick-rail__dot" aria-hidden="true"></span>';

      link.addEventListener('click', function (evt) {
        var target = doc.getElementById(item.id);
        if (!target) return;
        evt.preventDefault();
        smoothScrollToElement(target);
        target.focus({ preventScroll: true });
        if (global.history && typeof global.history.replaceState === 'function') {
          global.history.replaceState(null, '', '#' + item.id);
        }
      });

      rail.appendChild(link);
    });

    doc.body.appendChild(rail);

    var railLinks = Array.prototype.slice.call(rail.querySelectorAll('.dcls-quick-rail__link'));
    var supportsScrollTargetGroup = Boolean(
      global.CSS &&
        typeof global.CSS.supports === 'function' &&
        global.CSS.supports('scroll-target-group: auto')
    );

    if (supportsScrollTargetGroup) {
      syncQuickRailState = function () {
        var currentLink = null;
        try {
          currentLink = rail.querySelector('a:target-current');
        } catch (_) {
          currentLink = null;
        }
        if (!currentLink && railLinks.length) {
          currentLink = railLinks[0];
        }
        railLinks.forEach(function (lnk) {
          lnk.setAttribute('aria-current', lnk === currentLink ? 'true' : 'false');
        });
      };
      syncQuickRailState();
      doc.addEventListener('scrollend', syncQuickRailState, { passive: true });
    } else if ('IntersectionObserver' in global) {
      var setActiveById = function (activeId) {
        railLinks.forEach(function (lnk) {
          var isMatch = lnk.getAttribute('href') === '#' + activeId;
          lnk.classList.toggle('target-current', isMatch);
          lnk.setAttribute('aria-current', isMatch ? 'true' : 'false');
        });
      };

      // Kích hoạt mục đầu tiên khi khởi tạo
      setActiveById(activeTargets[0].id);

      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveById(entry.target.id);
            }
          });
        },
        { rootMargin: '-42% 0px -48% 0px', threshold: 0 }
      );

      activeTargets.forEach(function (item) {
        observer.observe(item.element);
      });

      // Bắt chính xác chân trang khi cuộn sát đáy tài liệu
      global.addEventListener(
        'scroll',
        function () {
          var scrollBottom = global.innerHeight + global.scrollY;
          var docHeight = Math.max(
            doc.documentElement.scrollHeight,
            doc.body ? doc.body.scrollHeight : 0
          );
          if (docHeight - scrollBottom <= 48) {
            setActiveById(activeTargets[activeTargets.length - 1].id);
          }
        },
        { passive: true }
      );

      syncQuickRailState = function () {
        var current = rail.querySelector('.target-current') || railLinks[0];
        if (current) {
          setActiveById(current.getAttribute('href').slice(1));
        }
      };
    }
  }

  /* ------------------------------------------------------------------------
     5. KHỞI CHẠY ĐỒNG BỘ & XUẤT API KIỂM THỬ TOÀN CỤC
     ------------------------------------------------------------------------ */
  function bootAll() {
    upgradeAboutSection();
    upgradeFeedbackOverlay();
    upgradeFooter();
    initQuickSectionRail();
    syncAdminDashboard();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', bootAll, { once: true });
  } else {
    bootAll();
  }

  global.DclsTrangChinhFooterFeedback = {
    version: '1.0.0',
    agentId: 'A20',
    taskRange: 'T0400-T0420',
    refresh: bootAll,
    syncAdminDashboard: syncAdminDashboard,
    syncQuickRail: function () {
      syncQuickRailState();
    }
  };
})(typeof window !== 'undefined' ? window : this);
