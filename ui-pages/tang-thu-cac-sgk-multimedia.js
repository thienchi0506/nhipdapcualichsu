/**
 * ==========================================================================
 * TÀNG THƯ CÁC — BỘ NẠP TỰ ĐỘNG HỌC LIỆU SGK MÀU, ẢNH, INFOGRAPHIC & VIDEO
 * File: ui-pages/tang-thu-cac-sgk-multimedia.js
 * Description:
 *   Tự động kết nối gói dữ liệu `window.DCLS_SGK_MULTIMEDIA_BUNDLE` (sinh bởi
 *   `tools/sync_sgk_to_tang_thu_cac.py` từ project Tổng Hợp Đề) vào Tàng Thư Các:
 *   1. Banner điều khiển & Bộ đọc Sách Giáo Khoa Màu 169 Trang HD (Lớp 10, 11, 12).
 *   2. Kho 120 Đoạn Tư Liệu Gốc 3 Bộ Sách GDPT 2018 có tìm kiếm tức thời.
 *   3. Gắn huy hiệu đa phương tiện (Trang SGK màu, Infographic HD, Video,
 *      Podcast AI, Số câu trắc nghiệm) lên từng bài học trong danh mục.
 *   4. Trung tâm Học liệu SGK Đa phương tiện 5 Tab ngay trong Modal bài học:
 *      - Tab 1: 📕 Trang SGK Màu & Infographic HD 1280x720
 *      - Tab 2: 🎬 Video Bài Giảng & Podcast Âm Thanh AI
 *      - Tab 3: 📖 Nội Dung SGK Chi Tiết & Giải Câu Hỏi SGK
 *      - Tab 4: ⚖️ Mở Rộng Chuyên Sâu & Đối Chiếu 3 Bộ Sách + Bẫy Đề Thi
 *      - Tab 5: 🎯 Luyện Đề Trắc Nghiệm Gắn Với Bài Học
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_TANG_THU_CAC_SGK_MM_READY__) return;
  window.__DCLS_TANG_THU_CAC_SGK_MM_READY__ = true;

  var state = {
    activeLessonData: null,
    activeHubTab: 'sgk-visual',
    activeSgkPageIdx: 0,
    activeVideoIdx: 0,
    flipbookBookCode: 'su10',
    flipbookPageNo: 1
  };

  function getBundle() {
    return window.DCLS_SGK_MULTIMEDIA_BUNDLE || null;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     1. CHUYỂN ĐỔI MARKDOWN SGK & BẢNG ĐỐI CHIẾU 3 BỘ SÁCH SANG HTML SẠCH ĐẸP
     ------------------------------------------------------------------------ */
  function renderMarkdownToHtml(md) {
    if (!md) return '<p>Đang đồng bộ nội dung từ Kho Tài Liệu...</p>';
    var lines = String(md).replace(/\r\n/g, '\n').split('\n');
    var html = [];
    var inList = false;
    var inTable = false;
    var tableRows = [];

    function flushList() {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
    }

    function flushTable() {
      if (!inTable || tableRows.length === 0) return;
      inTable = false;
      var headerCells = tableRows[0];
      var bodyRows = tableRows.slice(2); // bỏ dòng phân cách |---|---|
      var tbl = '<div class="table-responsive"><table class="history-table"><thead><tr>' +
        headerCells.map(function (c) { return '<th>' + formatInlineMd(c) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        bodyRows.map(function (row) {
          return '<tr>' + row.map(function (c) { return '<td>' + formatInlineMd(c) + '</td>'; }).join('') + '</tr>';
        }).join('') +
        '</tbody></table></div>';
      html.push(tbl);
      tableRows = [];
    }

    function formatInlineMd(text) {
      var s = escapeHtml(text);
      s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
      s = s.replace(/\$\\rightarrow\$/g, '➜');
      s = s.replace(/\$\\leftrightarrow\$/g, '⇄');
      return s;
    }

    for (var i = 0; i < lines.length; i++) {
      var rawLine = lines[i];
      var trimmed = rawLine.trim();

      if (!trimmed) {
        flushList();
        flushTable();
        continue;
      }

      if (trimmed.indexOf('|') === 0 && trimmed.lastIndexOf('|') === trimmed.length - 1) {
        flushList();
        inTable = true;
        var cells = trimmed.slice(1, -1).split('|').map(function (c) { return c.trim(); });
        tableRows.push(cells);
        continue;
      } else {
        flushTable();
      }

      if (/^---+$/.test(trimmed)) {
        flushList();
        html.push('<hr style="border:none;border-top:1px dashed #cbd5e1;margin:12px 0;">');
        continue;
      }

      if (trimmed.indexOf('#### ') === 0) {
        flushList();
        html.push('<h4>' + formatInlineMd(trimmed.slice(5)) + '</h4>');
        continue;
      }
      if (trimmed.indexOf('### ') === 0) {
        flushList();
        html.push('<h3>' + formatInlineMd(trimmed.slice(4)) + '</h3>');
        continue;
      }
      if (trimmed.indexOf('## ') === 0) {
        flushList();
        html.push('<h3>' + formatInlineMd(trimmed.slice(3)) + '</h3>');
        continue;
      }
      if (trimmed.indexOf('> ') === 0 || trimmed === '>') {
        flushList();
        html.push('<blockquote>' + formatInlineMd(trimmed.replace(/^>\s*/, '')) + '</blockquote>');
        continue;
      }
      if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
        if (!inList) {
          html.push('<ul>');
          inList = true;
        }
        var itemText = trimmed.replace(/^([-*]|\d+\.)\s+/, '');
        html.push('<li>' + formatInlineMd(itemText) + '</li>');
        continue;
      }

      flushList();
      html.push('<p style="margin:6px 0;">' + formatInlineMd(trimmed) + '</p>');
    }

    flushList();
    flushTable();
    return html.join('\n');
  }

  /* ------------------------------------------------------------------------
     2. TÌM BÀI GIẢNG ĐA PHƯƠNG TIỆN KHỚP VỚI BÀI HỌC TRONG TÀNG THƯ CÁC
     ------------------------------------------------------------------------ */
  function findLessonMultimedia(lessonTitle, gradeHint) {
    var bundle = getBundle();
    if (!bundle) return null;

    var clean = String(lessonTitle || '').trim();
    if (bundle.lessonsByTitle && bundle.lessonsByTitle[clean]) {
      return bundle.lessonsByTitle[clean];
    }

    var norm = clean.toLowerCase();
    var allLessons = Object.values(bundle.lessonsById || {});
    for (var i = 0; i < allLessons.length; i++) {
      var item = allLessons[i];
      if (gradeHint && item.grade !== Number(gradeHint)) continue;
      var wt = String(item.web_title || '').toLowerCase();
      var ft = String(item.title || '').toLowerCase();
      if (wt === norm || ft === norm || wt.indexOf(norm) !== -1 || norm.indexOf(wt) !== -1 || ft.indexOf(norm) !== -1) {
        return item;
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     3. BANNER ĐỒNG BỘ SGK ĐẦU TRANG & BỘ ĐỌC SÁCH GIÁO KHOA MÀU 169 TRANG
     ------------------------------------------------------------------------ */
  function mountTopSgkBanner() {
    var bundle = getBundle();
    var mainEl = document.querySelector('main');
    var tabsEl = document.getElementById('tabs');
    if (!bundle || !mainEl || !tabsEl || document.getElementById('dcls-sgk-top-banner')) return;

    var meta = bundle.meta || {};
    var banner = document.createElement('section');
    banner.id = 'dcls-sgk-top-banner';
    banner.className = 'dcls-sgk-top-banner';
    banner.setAttribute('aria-label', 'Hệ thống Học liệu SGK Đa phương tiện tự động đồng bộ');

    banner.innerHTML =
      '<div class="dcls-sgk-top-banner__head">' +
        '<span class="dcls-sgk-live-pill"><span class="dcls-sgk-live-dot"></span> ĐỒNG BỘ TỰ ĐỘNG TỪ DỰ ÁN TỔNG HỢP ĐỀ (LIVE SGK MULTIMEDIA)</span>' +
        '<span style="font-size:12px; color:#93c5fd;">Cập nhật: ' + escapeHtml(meta.synced_at || 'Vừa xong') + '</span>' +
      '</div>' +
      '<h2 class="dcls-sgk-top-banner__title">📚 Kho Sách Giáo Khoa Màu Gốc, Infographic HD, Video Bài Giảng &amp; Đối Chiếu 3 Bộ Sách (Khối 10 · 11 · 12)</h2>' +
      '<div class="dcls-sgk-metrics-row">' +
        '<span class="dcls-sgk-metric-chip">📕 <strong>' + (meta.total_sgk_color_pages || 169) + '</strong> Trang SGK Màu HD</span>' +
        '<span class="dcls-sgk-metric-chip">🖼️ <strong>' + (meta.total_infographics || 43) + '</strong> Poster Infographic 1280×720</span>' +
        '<span class="dcls-sgk-metric-chip">🎬 <strong>' + (meta.total_external_video_links || 130) + '+</strong> Video Bài Giảng &amp; Tư Liệu</span>' +
        '<span class="dcls-sgk-metric-chip">📖 <strong>' + (meta.total_lessons || 43) + '</strong> Bài Giảng Mở Rộng (' + (meta.deep_expanded_lessons || 22) + ' bài chuyên sâu)</span>' +
        '<span class="dcls-sgk-metric-chip">📜 <strong>' + (meta.total_primary_source_quotes || 120) + '</strong> Đoạn Tư Liệu Gốc 3 Bộ SGK</span>' +
      '</div>' +
      '<div class="dcls-sgk-actions-row">' +
        '<button type="button" class="dcls-sgk-action-btn dcls-sgk-action-btn--primary" id="btn-open-sgk-flipbook-10">' +
          '<span>📕</span><span>Đọc SGK Lịch Sử 10 Màu (59 Trang)</span>' +
        '</button>' +
        '<button type="button" class="dcls-sgk-action-btn dcls-sgk-action-btn--primary" id="btn-open-sgk-flipbook-11">' +
          '<span>📗</span><span>Đọc SGK Lịch Sử 11 Màu (51 Trang)</span>' +
        '</button>' +
        '<button type="button" class="dcls-sgk-action-btn dcls-sgk-action-btn--primary" id="btn-open-sgk-flipbook-12">' +
          '<span>📘</span><span>Đọc SGK Lịch Sử 12 Màu (59 Trang)</span>' +
        '</button>' +
        '<button type="button" class="dcls-sgk-action-btn dcls-sgk-action-btn--secondary" id="btn-open-sgk-quotes">' +
          '<span>📜</span><span>Tra Cứu 120 Tư Liệu Gốc 3 Bộ Sách</span>' +
        '</button>' +
      '</div>';

    mainEl.insertBefore(banner, tabsEl);

    document.getElementById('btn-open-sgk-flipbook-10').addEventListener('click', function () {
      openSgkFlipbook('su10', 1);
    });
    document.getElementById('btn-open-sgk-flipbook-11').addEventListener('click', function () {
      openSgkFlipbook('su11', 1);
    });
    document.getElementById('btn-open-sgk-flipbook-12').addEventListener('click', function () {
      openSgkFlipbook('su12', 1);
    });
    document.getElementById('btn-open-sgk-quotes').addEventListener('click', function () {
      openPrimarySourcesModal();
    });
  }

  /* ------------------------------------------------------------------------
     4. GẮN HUY HIỆU ĐA PHƯƠNG TIỆN LÊN TỪNG DÒNG BÀI HỌC TRONG #topics
     ------------------------------------------------------------------------ */
  function decorateLessonRowsInTopics() {
    var topicContainer = document.getElementById('topics');
    if (!topicContainer) return;

    var lessonEls = topicContainer.querySelectorAll('.lesson');
    lessonEls.forEach(function (li) {
      if (li.dataset.sgkMmDecorated === '1') return;
      var nameSpan = li.querySelector('.lesson-name');
      if (!nameSpan) return;

      var rawText = (nameSpan.textContent || '').replace(/^[✅📜\s]+/, '').trim();
      var rowBundle = getBundle();
      var mm = (rowBundle && rowBundle.lessonsById && rowBundle.lessonsById[li.dataset.subjectLesson]) || findLessonMultimedia(rawText);
      if (!mm) return;
      li.dataset.sgkMmDecorated = '1';

      var pageCnt = (mm.sgk_page_images || []).length;
      var vidCnt = (mm.external_video_links || []).length + (mm.video_lecture_mp4 ? 1 : 0);
      var qCnt = mm.practice_question_count || 0;

      var badgesDiv = document.createElement('div');
      badgesDiv.className = 'dcls-lesson-mm-badges';
      badgesDiv.innerHTML =
        (pageCnt > 0 ? '<span class="dcls-lesson-mm-tag dcls-lesson-mm-tag--sgk">📕 ' + pageCnt + ' trang SGK màu</span>' : '') +
        (mm.infographic_image ? '<span class="dcls-lesson-mm-tag dcls-lesson-mm-tag--info">🖼️ Infographic HD</span>' : '') +
        (vidCnt > 0 ? '<span class="dcls-lesson-mm-tag dcls-lesson-mm-tag--video">🎬 ' + vidCnt + ' Video &amp; Podcast</span>' : '') +
        (qCnt > 0 ? '<span class="dcls-lesson-mm-tag dcls-lesson-mm-tag--exam">🎯 ' + qCnt + ' câu luyện thi</span>' : '');

      var leftWrap = document.createElement('div');
      leftWrap.style.display = 'flex';
      leftWrap.style.flexDirection = 'column';
      nameSpan.parentNode.insertBefore(leftWrap, nameSpan);
      leftWrap.appendChild(nameSpan);
      leftWrap.appendChild(badgesDiv);
    });
  }

  /* ------------------------------------------------------------------------
     5. TRUNG TÂM HỌC LIỆU SGK ĐA PHƯƠNG TIỆN 5 TAB TRONG MODAL BÀI HỌC
     ------------------------------------------------------------------------ */
  function mountLessonMultimediaHub(lessonObj) {
    var modalBox = document.getElementById('modal-box');
    var modalTitle = document.getElementById('modal-title');
    if (!modalBox || !modalTitle) return;

    var lessonBundle = getBundle();
    var mm = (lessonBundle && lessonBundle.lessonsById && lessonObj && lessonBundle.lessonsById[lessonObj.id]) || findLessonMultimedia(lessonObj && lessonObj.title, lessonObj && lessonObj.grade);
    var existingHub = document.getElementById('dcls-sgk-lesson-hub');
    if (!mm) {
      if (existingHub) existingHub.style.display = 'none';
      return;
    }

    state.activeLessonData = mm;
    state.activeHubTab = 'sgk-visual';
    state.activeSgkPageIdx = 0;
    state.activeVideoIdx = mm.video_lecture_mp4 ? -1 : 0;

    if (!existingHub) {
      existingHub = document.createElement('section');
      existingHub.id = 'dcls-sgk-lesson-hub';
      existingHub.className = 'dcls-sgk-lesson-hub';
      modalTitle.insertAdjacentElement('afterend', existingHub);
    }
    existingHub.style.display = 'block';
    renderLessonHubContent(existingHub, mm);
  }

  function renderLessonHubContent(hubEl, mm) {
    var pages = mm.sgk_page_images || [];
    var figures = Array.isArray(mm.sgk_cropped_figures) ? mm.sgk_cropped_figures : [];
    var videos = mm.external_video_links || [];
    var exams = mm.linked_exams || [];
    var pageCnt = pages.length;
    var videoCnt = videos.length + (mm.video_lecture_mp4 ? 1 : 0);

    hubEl.innerHTML =
      '<div class="dcls-sgk-hub-tabs" role="tablist" aria-label="Học liệu SGK Đa phương tiện">' +
        '<button type="button" class="dcls-sgk-hub-tab active" data-hub-tab="sgk-visual">' +
          '<span>📕</span><span>Trang SGK Màu (' + pageCnt + ') &amp; Infographic HD</span>' +
        '</button>' +
        '<button type="button" class="dcls-sgk-hub-tab" data-hub-tab="sgk-video">' +
          '<span>🎬</span><span>Video Bài Giảng (' + videoCnt + ') &amp; Podcast AI</span>' +
        '</button>' +
        '<button type="button" class="dcls-sgk-hub-tab" data-hub-tab="sgk-content">' +
          '<span>📖</span><span>Nội Dung SGK &amp; Giải Bài Tập</span>' +
        '</button>' +
        '<button type="button" class="dcls-sgk-hub-tab" data-hub-tab="sgk-expansion">' +
          '<span>⚖️</span><span>Mở Rộng &amp; Đối Chiếu 3 Bộ Sách</span>' +
        '</button>' +
        '<button type="button" class="dcls-sgk-hub-tab" data-hub-tab="sgk-practice">' +
          '<span>🎯</span><span>Luyện Đề Bài Học (' + (mm.practice_question_count || 0) + ' Câu)</span>' +
        '</button>' +
      '</div>' +

      '<!-- TAB 1: TRANG SGK MÀU & INFOGRAPHIC HD -->' +
      '<div class="dcls-sgk-hub-pane active" id="hub-pane-sgk-visual">' +
        (mm.infographic_image
          ? '<div class="dcls-sgk-infographic-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">' +
                '<strong style="font-size:14px;color:#1d4ed8;">🖼️ Poster Infographic Tóm Tắt Bài Học (HD 1280×720)</strong>' +
                '<a href="' + escapeHtml(mm.infographic_image) + '" target="_blank" rel="noopener" style="font-size:12.5px;font-weight:700;color:#2563eb;text-decoration:underline;">🔍 Mở ảnh gốc kích thước lớn</a>' +
              '</div>' +
              '<img src="' + escapeHtml(mm.infographic_image) + '" alt="Infographic ' + escapeHtml(mm.title) + '" class="dcls-sgk-infographic-img" onclick="window.open(this.src, \'_blank\')">' +
            '</div>'
          : '') +
        (pageCnt > 0
          ? '<div class="dcls-sgk-page-viewer">' +
              '<div class="dcls-sgk-page-toolbar">' +
                '<strong>📕 Trang Sách Giáo Khoa Màu Gốc (' + escapeHtml(mm.title) + ')</strong>' +
                '<div class="dcls-sgk-page-nav-btns">' +
                  '<button type="button" class="dcls-sgk-page-btn" id="btn-hub-prev-page">◀ Trang trước</button>' +
                  '<span id="hub-page-indicator" style="font-size:13px;font-weight:700;">Trang 1 / ' + pageCnt + '</span>' +
                  '<button type="button" class="dcls-sgk-page-btn" id="btn-hub-next-page">Trang sau ▶</button>' +
                  '<button type="button" class="dcls-sgk-page-btn" id="btn-hub-open-full-book" style="background:#d97706;border-color:#fde68a;">📖 Mở Trọn Bộ SGK Màu</button>' +
                '</div>' +
              '</div>' +
              '<div class="dcls-sgk-page-thumbs" id="hub-page-thumbs">' +
                pages.map(function (pUrl, idx) {
                  var pNumMatch = String(pUrl).match(/page_(\d+)/);
                  var pLabel = pNumMatch ? 'Trang PDF ' + parseInt(pNumMatch[1], 10) : ('Trang #' + (idx + 1));
                  return '<button type="button" class="dcls-sgk-page-thumb ' + (idx === 0 ? 'active' : '') + '" data-page-idx="' + idx + '">' + pLabel + '</button>';
                }).join('') +
              '</div>' +
              '<div class="dcls-sgk-page-stage">' +
                '<img id="hub-main-sgk-img" class="dcls-sgk-page-main-img" src="' + escapeHtml(pages[0]) + '" alt="Trang SGK màu" onclick="window.open(this.src, \'_blank\')">' +
              '</div>' +
            '</div>'
          : '<p>Chưa có trang ảnh SGK đính kèm.</p>') +
        (figures.length > 0
          ? '<section class="dcls-sgk-figures" aria-label="Hình minh họa trong sách giáo khoa">' +
              '<h3>Hình minh họa trong bài (' + figures.length + ')</h3>' +
              '<div class="dcls-sgk-figures__grid">' + figures.map(function (figure, idx) {
                var imagePath = typeof figure === 'string' ? figure : (figure.image_path || '');
                if (!imagePath) return '';
                var caption = typeof figure === 'string' ? ('Hình minh họa ' + (idx + 1)) : (figure.caption || ('Hình minh họa ' + (idx + 1)));
                var description = typeof figure === 'string' ? '' : (figure.description_vi || '');
                return '<figure class="dcls-sgk-figure-card"><img src="' + escapeHtml(imagePath) + '" alt="' + escapeHtml(caption) + '" loading="lazy"><figcaption><strong>' + escapeHtml(caption) + '</strong>' +
                  (description ? '<span class="dcls-sgk-figure-description">' + escapeHtml(description) + '</span>' : '') + '</figcaption></figure>';
              }).join('') + '</div></section>'
          : '') +
      '</div>' +

      '<!-- TAB 2: VIDEO BÀI GIẢNG & PODCAST AI -->' +
      '<div class="dcls-sgk-hub-pane" id="hub-pane-sgk-video">' +
        '<div class="dcls-sgk-video-stage" id="hub-video-stage">' +
          renderActiveVideoStageHtml(mm, state.activeVideoIdx) +
        '</div>' +
        (videos.length > 0
          ? '<div class="dcls-sgk-video-list" id="hub-video-cards">' +
              videos.map(function (v, idx) {
                return (
                  '<div class="dcls-sgk-video-card ' + (idx === 0 ? 'active' : '') + '" data-video-idx="' + idx + '">' +
                    '<div class="dcls-sgk-video-card__title">🎬 ' + escapeHtml(v.title) + '</div>' +
                    '<div class="dcls-sgk-video-card__meta">📺 Kênh: ' + escapeHtml(v.channel) + '</div>' +
                    '<div style="font-size:12px;color:#475569;">' + escapeHtml(v.description_vi) + '</div>' +
                    '<div style="margin-top:4px;display:flex;gap:10px;align-items:center;">' +
                      '<span style="font-size:12px;font-weight:700;color:#2563eb;">▶ Phát trong trang</span>' +
                      '<a href="' + escapeHtml(v.url) + '" target="_blank" rel="noopener" onclick="event.stopPropagation();" style="font-size:12px;font-weight:700;color:#dc2626;text-decoration:underline;">↗ Mở trên YouTube</a>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>'
          : '') +
        '<div class="dcls-sgk-podcast-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">' +
            '<strong>🎧 Podcast Bài Giảng Âm Thanh Tiếng Việt (' + escapeHtml(mm.title) + ')</strong>' +
            '<button type="button" class="dcls-sgk-page-btn" id="btn-hub-speak-podcast" style="background:#b45309;border-color:#fde68a;">🔊 Nghe Giọng Đọc AI Bài Giảng</button>' +
          '</div>' +
          (mm.audio_lecture_mp3
            ? '<audio controls preload="none" src="' + escapeHtml(mm.audio_lecture_mp3) + '" style="width:100%;margin-bottom:8px;"></audio>'
            : '') +
          '<p style="font-size:13.5px;line-height:1.6;margin:0;">' + escapeHtml(mm.podcast_script_vi) + '</p>' +
        '</div>' +
      '</div>' +

      '<!-- TAB 3: NỘI DUNG SGK CHI TIẾT & GIẢI BÀI TẬP SGK -->' +
      '<div class="dcls-sgk-hub-pane" id="hub-pane-sgk-content">' +
        '<div class="dcls-sgk-md-body">' + renderMarkdownToHtml(mm.sgk_content_md) + '</div>' +
      '</div>' +

      '<!-- TAB 4: MỞ RỘNG CHUYÊN SÂU, ĐỐI CHIẾU 3 BỘ SÁCH & BẪY ĐỀ THI -->' +
      '<div class="dcls-sgk-hub-pane" id="hub-pane-sgk-expansion">' +
        ((mm.exam_traps_and_tips && mm.exam_traps_and_tips.length > 0)
          ? '<div style="margin-bottom:16px;">' +
              '<h4 style="color:#dc2626;margin:0 0 8px;">⚠️ Mẹo Phân Biệt &amp; Bẫy Câu Hỏi Trắc Nghiệm / Đúng-Sai Thường Gặp</h4>' +
              '<div class="dcls-sgk-traps-list">' +
                mm.exam_traps_and_tips.map(function (t, i) {
                  return '<div class="dcls-sgk-trap-item"><strong>Bẫy #' + (i + 1) + ':</strong> ' + escapeHtml(t) + '</div>';
                }).join('') +
              '</div>' +
            '</div>'
          : '') +
        (mm.timeline_table_md
          ? '<div style="margin-bottom:16px;">' +
              '<h4 style="color:#1d4ed8;margin:0 0 8px;">📊 Bảng Hệ Thống Hóa &amp; So Sánh Trọng Tâm</h4>' +
              '<div class="dcls-sgk-md-body">' + renderMarkdownToHtml(mm.timeline_table_md) + '</div>' +
            '</div>'
          : '') +
        '<div class="dcls-sgk-md-body">' + renderMarkdownToHtml(mm.deep_expansion_md) + '</div>' +
      '</div>' +

      '<!-- TAB 5: LUYỆN ĐỀ BÀI HỌC -->' +
      '<div class="dcls-sgk-hub-pane" id="hub-pane-sgk-practice">' +
        '<h4 style="margin:0 0 10px;color:#15803d;">🎯 Bộ Đề Luyện Thi Đã Kiểm Định Đáp Án &amp; Dẫn Chứng Gắn Với Bài Học Này</h4>' +
        (exams.length > 0
          ? '<div style="display:grid;gap:10px;">' +
              exams.map(function (ex) {
                return (
                  '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:12px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;">' +
                    '<div>' +
                      '<strong style="font-size:14px;color:#0f172a;">📝 ' + escapeHtml(ex.title) + '</strong>' +
                      '<div style="font-size:12.5px;color:#475569;margin-top:2px;">Số lượng: <strong>' + ex.question_count + ' câu hỏi</strong> (Đầy đủ giải thích 4 lớp &amp; dẫn chứng SGK)</div>' +
                    '</div>' +
                    '<a href="thao-truong.html?grade=' + mm.grade + '" class="dcls-sgk-action-btn dcls-sgk-action-btn--primary" style="text-decoration:none;">🚀 Luyện &amp; Tải Đề Bài Này ➔</a>' +
                  '</div>'
                );
              }).join('') +
            '</div>'
          : '<p>Bạn có thể mở Thao Trường để luyện tập toàn bộ 4.069 câu hỏi Lịch sử THPT.</p>') +
      '</div>';

    // Gắn sự kiện chuyển tab trong Hub
    hubEl.querySelectorAll('.dcls-sgk-hub-tab').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        var target = this.getAttribute('data-hub-tab');
        hubEl.querySelectorAll('.dcls-sgk-hub-tab').forEach(function (b) {
          b.classList.toggle('active', b === tabBtn);
        });
        hubEl.querySelectorAll('.dcls-sgk-hub-pane').forEach(function (p) {
          p.classList.toggle('active', p.id === 'hub-pane-' + target);
        });
        if (window.DclsMathTypeset && (target === 'sgk-content' || target === 'sgk-expansion')) {
          window.DclsMathTypeset.render(document.getElementById('hub-pane-' + target));
        }
      });
    });

    // Gắn sự kiện lật trang SGK trong bài học
    var updateLessonPage = function (newIdx) {
      if (!pages.length) return;
      state.activeSgkPageIdx = (newIdx + pages.length) % pages.length;
      var imgEl = document.getElementById('hub-main-sgk-img');
      var indEl = document.getElementById('hub-page-indicator');
      if (imgEl) imgEl.src = pages[state.activeSgkPageIdx];
      if (indEl) indEl.textContent = 'Trang ' + (state.activeSgkPageIdx + 1) + ' / ' + pages.length;
      hubEl.querySelectorAll('.dcls-sgk-page-thumb').forEach(function (th, i) {
        th.classList.toggle('active', i === state.activeSgkPageIdx);
      });
    };

    var prevBtn = document.getElementById('btn-hub-prev-page');
    var nextBtn = document.getElementById('btn-hub-next-page');
    var fullBookBtn = document.getElementById('btn-hub-open-full-book');
    if (prevBtn) prevBtn.addEventListener('click', function () { updateLessonPage(state.activeSgkPageIdx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { updateLessonPage(state.activeSgkPageIdx + 1); });
    if (fullBookBtn) {
      fullBookBtn.addEventListener('click', function () {
        var firstPdfPage = (mm.sgk_pdf_pages && mm.sgk_pdf_pages[0]) || 1;
        openSgkFlipbook(mm.book_code || 'su10', firstPdfPage);
      });
    }

    hubEl.querySelectorAll('.dcls-sgk-page-thumb').forEach(function (th) {
      th.addEventListener('click', function () {
        updateLessonPage(parseInt(this.getAttribute('data-page-idx'), 10) || 0);
      });
    });

    // Gắn sự kiện chọn Video bài giảng
    hubEl.querySelectorAll('.dcls-sgk-video-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var vIdx = parseInt(this.getAttribute('data-video-idx'), 10) || 0;
        state.activeVideoIdx = vIdx;
        hubEl.querySelectorAll('.dcls-sgk-video-card').forEach(function (c, i) {
          c.classList.toggle('active', i === vIdx);
        });
        var stage = document.getElementById('hub-video-stage');
        if (stage) stage.innerHTML = renderActiveVideoStageHtml(mm, vIdx);
      });
    });

    // Gắn sự kiện đọc Podcast bằng giọng AI
    var speakBtn = document.getElementById('btn-hub-speak-podcast');
    if (speakBtn) {
      speakBtn.addEventListener('click', function () {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(mm.podcast_script_vi || mm.short_summary || mm.title);
        u.lang = 'vi-VN';
        u.rate = 1.02;
        window.speechSynthesis.speak(u);
      });
    }
  }

  function renderActiveVideoStageHtml(mm, videoIdx) {
    if (mm.video_lecture_mp4 && videoIdx === -1) {
      return '<video controls playsinline src="' + escapeHtml(mm.video_lecture_mp4) + '"></video>';
    }
    var videos = mm.external_video_links || [];
    var v = videos[videoIdx] || videos[0];
    if (!v) {
      if (mm.video_lecture_mp4) {
        return '<video controls playsinline src="' + escapeHtml(mm.video_lecture_mp4) + '"></video>';
      }
      return '<div style="color:#94a3b8;padding:24px;text-align:center;">Đang đồng bộ video bài giảng cho bài học này...</div>';
    }
    if (v.youtube_id) {
      return (
        '<iframe title="' + escapeHtml(v.title) + '" ' +
        'src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.youtube_id) + '?rel=0" ' +
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'
      );
    }
    return (
      '<div style="color:#f8fafc;padding:24px;text-align:center;">' +
        '<p style="margin-bottom:12px;">🎬 ' + escapeHtml(v.title) + '</p>' +
        '<a href="' + escapeHtml(v.url) + '" target="_blank" rel="noopener" class="dcls-sgk-action-btn dcls-sgk-action-btn--primary" style="text-decoration:none;">↗ Xem Video Tư Liệu</a>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     6. BỘ ĐỌC SÁCH GIÁO KHOA MÀU 169 TRANG TOÀN MÀN HÌNH (#dcls-sgk-flipbook-modal)
     ------------------------------------------------------------------------ */
  function ensureFlipbookModal() {
    var existing = document.getElementById('dcls-sgk-flipbook-modal');
    if (existing) return existing;
    var bundleForFlipbook = getBundle();
    var availableBooks = bundleForFlipbook && Array.isArray(bundleForFlipbook.books) ? bundleForFlipbook.books : [];

    var modal = document.createElement('div');
    modal.id = 'dcls-sgk-flipbook-modal';
    modal.className = 'dcls-sgk-flipbook-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Bộ đọc sách giáo khoa màu đa môn');

    modal.innerHTML =
      '<div class="dcls-sgk-flipbook-header">' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<strong id="fbk-book-title" style="font-size:15px;color:#fde68a;">📕 Sách giáo khoa màu</strong>' +
          '<select id="fbk-book-select" class="dcls-sgk-page-btn" style="background:#1e293b;">' +
            availableBooks.map(function (book) {
              var pageCount = book.page_count || (book.pages || []).length;
              return '<option value="' + escapeHtml(book.book_code) + '">' + escapeHtml(book.title) + ' (' + pageCount + ' trang)</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="dcls-sgk-page-btn" id="fbk-prev-btn">◀ Trang trước</button>' +
          '<span id="fbk-page-counter" style="font-size:13.5px;font-weight:800;">Trang 1 / 59</span>' +
          '<button type="button" class="dcls-sgk-page-btn" id="fbk-next-btn">Trang sau ▶</button>' +
          '<button type="button" class="dcls-sgk-page-btn" id="fbk-close-btn" style="background:#dc2626;border-color:#fca5a5;">✕ Đóng SGK</button>' +
        '</div>' +
      '</div>' +
      '<div class="dcls-sgk-flipbook-body">' +
        '<aside class="dcls-sgk-flipbook-sidebar" id="fbk-page-list"></aside>' +
        '<div class="dcls-sgk-flipbook-stage">' +
          '<img id="fbk-main-img" src="" alt="Trang Sách giáo khoa màu HD">' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    document.getElementById('fbk-book-select').addEventListener('change', function () {
      openSgkFlipbook(this.value, 1);
    });
    document.getElementById('fbk-prev-btn').addEventListener('click', function () {
      stepFlipbookPage(-1);
    });
    document.getElementById('fbk-next-btn').addEventListener('click', function () {
      stepFlipbookPage(1);
    });
    document.getElementById('fbk-close-btn').addEventListener('click', function () {
      modal.classList.remove('is-open');
    });

    return modal;
  }

  function openSgkFlipbook(bookCode, pageNo) {
    var bundle = getBundle();
    if (!bundle || !Array.isArray(bundle.books)) return;
    var modal = ensureFlipbookModal();
    var book = bundle.books.find(function (b) { return b.book_code === bookCode; }) || bundle.books[0];
    if (!book) return;

    state.flipbookBookCode = book.book_code;
    var maxP = book.page_count || book.pages.length;
    state.flipbookPageNo = Math.max(1, Math.min(maxP, parseInt(pageNo, 10) || 1));

    var sel = document.getElementById('fbk-book-select');
    if (sel) sel.value = book.book_code;
    var titleEl = document.getElementById('fbk-book-title');
    if (titleEl) titleEl.textContent = book.title;

    var sidebar = document.getElementById('fbk-page-list');
    if (sidebar) {
      sidebar.innerHTML = book.pages.map(function (p) {
        var active = p.pdf_page === state.flipbookPageNo;
        return (
          '<button type="button" class="dcls-sgk-page-thumb ' + (active ? 'active' : '') + '" data-fbk-p="' + p.pdf_page + '" style="text-align:left;width:100%;">' +
            'Trang PDF ' + p.pdf_page + (p.lesson_title ? ' · ' + escapeHtml(p.lesson_title) : '') +
          '</button>'
        );
      }).join('');

      sidebar.querySelectorAll('[data-fbk-p]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openSgkFlipbook(state.flipbookBookCode, parseInt(this.getAttribute('data-fbk-p'), 10) || 1);
        });
      });
    }

    var pageObj = book.pages[state.flipbookPageNo - 1] || book.pages[0];
    var imgEl = document.getElementById('fbk-main-img');
    if (imgEl && pageObj) imgEl.src = pageObj.image;
    var counterEl = document.getElementById('fbk-page-counter');
    if (counterEl) counterEl.textContent = 'Trang ' + state.flipbookPageNo + ' / ' + maxP;

    modal.classList.add('is-open');
  }

  function stepFlipbookPage(delta) {
    var bundle = getBundle();
    if (!bundle) return;
    var book = bundle.books.find(function (b) { return b.book_code === state.flipbookBookCode; }) || bundle.books[0];
    if (!book) return;
    var nextP = state.flipbookPageNo + delta;
    if (nextP < 1) nextP = book.page_count;
    if (nextP > book.page_count) nextP = 1;
    openSgkFlipbook(book.book_code, nextP);
  }

  /* ------------------------------------------------------------------------
     7. HỘP THOẠI TRA CỨU 120 ĐOẠN TƯ LIỆU GỐC 3 BỘ SÁCH GDPT 2018
     ------------------------------------------------------------------------ */
  function openPrimarySourcesModal() {
    var bundle = getBundle();
    if (!bundle || !Array.isArray(bundle.primarySources)) return;

    var modal = document.getElementById('dcls-sgk-quotes-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'dcls-sgk-quotes-modal';
      modal.className = 'dcls-sgk-flipbook-modal';
      modal.innerHTML =
        '<div class="dcls-sgk-flipbook-header">' +
          '<strong>📜 Kho 120 Đoạn Tư Liệu Gốc &amp; Trích Dẫn Sách Giáo Khoa (3 Bộ Sách GDPT 2018)</strong>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            '<input type="search" id="sgk-quotes-search" placeholder="🔍 Tìm từ khóa tư liệu, bộ sách, trang..." style="padding:6px 12px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;min-width:240px;">' +
            '<button type="button" class="dcls-sgk-page-btn" id="sgk-quotes-close" style="background:#dc2626;">✕ Đóng</button>' +
          '</div>' +
        '</div>' +
        '<div id="sgk-quotes-list" style="flex:1;overflow-y:auto;background:#0f172a;border-radius:10px;padding:16px;display:grid;gap:12px;"></div>';
      document.body.appendChild(modal);

      document.getElementById('sgk-quotes-close').addEventListener('click', function () {
        modal.classList.remove('is-open');
      });
      document.getElementById('sgk-quotes-search').addEventListener('input', function () {
        renderQuotesList(this.value);
      });
    }

    renderQuotesList('');
    modal.classList.add('is-open');
  }

  function renderQuotesList(query) {
    var bundle = getBundle();
    var listEl = document.getElementById('sgk-quotes-list');
    if (!bundle || !listEl) return;
    var q = String(query || '').trim().toLowerCase();
    var items = (bundle.primarySources || []).filter(function (it) {
      if (!q) return true;
      return (it.topic + ' ' + it.content).toLowerCase().indexOf(q) !== -1;
    });

    listEl.innerHTML = items.map(function (it) {
      return (
        '<div style="background:#1e293b;border:1px solid rgba(56,189,248,0.25);border-radius:10px;padding:14px 16px;color:#f8fafc;">' +
          '<div style="font-size:12.5px;font-weight:800;color:#fde68a;margin-bottom:6px;">📜 Tư liệu chuẩn #' + it.number + ' — ' + escapeHtml(it.topic) + '</div>' +
          '<div style="font-size:14px;line-height:1.65;white-space:pre-line;color:#e2e8f0;">' + escapeHtml(it.content) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  /* ------------------------------------------------------------------------
     8. KHỞI TẠO & MÓC NỐI TỰ ĐỘNG VÀO render() VÀ openLesson() CỦA TÀNG THƯ CÁC
     ------------------------------------------------------------------------ */
  function hookTangThuCacFunctions() {
    mountTopSgkBanner();
    decorateLessonRowsInTopics();

    var topicsEl = document.getElementById('topics');
    if (topicsEl && !topicsEl.dataset.sgkObserved) {
      topicsEl.dataset.sgkObserved = '1';
      var obs = new MutationObserver(function () {
        decorateLessonRowsInTopics();
      });
      obs.observe(topicsEl, { childList: true, subtree: true });
    }

    if (typeof window.openLesson === 'function' && !window.openLesson.__sgkWrapped) {
      var origOpenLesson = window.openLesson;
      var wrappedOpen = function (lesson) {
        var res = origOpenLesson.apply(this, arguments);
        try {
          mountLessonMultimediaHub(lesson);
        } catch (err) {
          console.warn('[SGK Multimedia Hub]', err);
        }
        return res;
      };
      wrappedOpen.__sgkWrapped = true;
      window.openLesson = wrappedOpen;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hookTangThuCacFunctions);
  } else {
    hookTangThuCacFunctions();
  }

  window.DclsTangThuCacSgkMultimedia = {
    openSgkFlipbook: openSgkFlipbook,
    openPrimarySourcesModal: openPrimarySourcesModal,
    findLessonMultimedia: findLessonMultimedia,
    mountLessonMultimediaHub: mountLessonMultimediaHub
  };
})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
