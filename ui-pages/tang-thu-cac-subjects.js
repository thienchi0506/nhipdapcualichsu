/* Tàng Thư Các đa môn: hiển thị trực tiếp các bài có trong bundle SGK. */
(function (window, document) {
  'use strict';

  if (!window || !document || window.__DCLS_TTC_SUBJECTS_READY__) return;
  window.__DCLS_TTC_SUBJECTS_READY__ = true;

  var subjectMeta = {
    lichsu: { key: 'lich_su', label: 'Lịch sử', icon: '📜', count: 43 },
    toan: { key: 'toan', label: 'Toán học', icon: '📐', count: 40 },
    vatli: { key: 'vat_li', label: 'Vật lí', icon: '⚡', count: 47 },
    anh12: { key: 'anh12', label: 'Tiếng Anh 12', icon: '🌱', count: 0 }
  };
  var currentSubject = 'lichsu';
  var currentGrade = 10;

  function bundle() { return window.DCLS_SGK_MULTIMEDIA_BUNDLE || null; }
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function markdownToHtml(markdown) {
    var lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
    var output = [];
    var listOpen = false;
    function closeList() {
      if (listOpen) output.push('</ul>');
      listOpen = false;
    }
    lines.forEach(function (line) {
      var text = line.trim();
      if (!text) { closeList(); return; }
      if (/^#{1,4}\s/.test(text)) {
        closeList();
        var level = Math.min(4, (text.match(/^#+/)[0] || '').length);
        output.push('<h' + level + '>' + escapeHtml(text.replace(/^#{1,4}\s+/, '')) + '</h' + level + '>');
      } else if (/^[-*]\s+/.test(text)) {
        if (!listOpen) { output.push('<ul>'); listOpen = true; }
        output.push('<li>' + escapeHtml(text.replace(/^[-*]\s+/, '')) + '</li>');
      } else {
        closeList();
        output.push('<p>' + escapeHtml(text) + '</p>');
      }
    });
    closeList();
    return output.join('');
  }

  function allLessons(subjectKey) {
    var data = bundle();
    if (!data || !data.lessonsById) return [];
    return Object.keys(data.lessonsById || {}).map(function (id) {
      return data.lessonsById[id];
    }).filter(function (lesson) {
      return lesson && lesson.subject_group === subjectKey;
    }).sort(function (a, b) {
      return (a.grade - b.grade) || (a.chapter_number - b.chapter_number) || (a.lesson_number - b.lesson_number);
    });
  }

  function lessonsForBook(bookCode) {
    var data = bundle();
    return allLessons(subjectMeta[currentSubject].key).filter(function (lesson) {
      return lesson.book_code === bookCode;
    });
  }

  function updateUrl(subject) {
    try {
      var url = new URL(window.location.href);
      if (subject === 'lichsu') url.searchParams.delete('mon');
      else url.searchParams.set('mon', subject);
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    } catch (_) {}
  }

  function mount() {
    var tabs = document.getElementById('tabs');
    var topics = document.getElementById('topics');
    var main = document.querySelector('main');
    var data = bundle();
    if (!tabs || !topics || !main || !data) return;
    var originalOpenLesson = window.openLesson;

    function completedIds() {
      try {
        var value = JSON.parse(window.localStorage.getItem('dcls_completedLessons') || '[]');
        return Array.isArray(value) ? value : [];
      } catch (_) { return []; }
    }

    function updateProgress() {
      var subjectLessons = allLessons(subjectMeta[currentSubject].key);
      var done = completedIds();
      var learned = subjectLessons.filter(function (lesson) { return done.indexOf(lesson.lesson_id) !== -1; }).length;
      var pct = subjectLessons.length ? Math.round(learned / subjectLessons.length * 100) : 0;
      var progress = document.getElementById('progress');
      if (progress) {
        progress.style.setProperty('--ttc-progress-pct', pct + '%');
        progress.innerHTML = '<span>' + subjectMeta[currentSubject].label + ' · Đã học: <strong class="ttc-progress-nums">' + learned + ' / ' + subjectLessons.length + '</strong> bài</span><span class="ttc-progress-pct-badge">' + pct + '%</span>';
      }
    }

    var nav = document.createElement('section');
    nav.className = 'ttc-subject-switcher';
    nav.id = 'ttc-subject-switcher';
    nav.setAttribute('aria-label', 'Chọn môn học');
    var pageHeader = document.querySelector('header.header');
    var headerTitle = pageHeader && pageHeader.querySelector('.header-center h1');
    var headerDescription = pageHeader && pageHeader.querySelector('.header-center p');
    var historyTitle = headerTitle ? headerTitle.textContent : '';
    var historyDescription = headerDescription ? headerDescription.textContent : '';
    function placeSubjectPicker() {
      var observatory = document.getElementById('dcls-nasa-3d-observatory');
      if (observatory) observatory.insertAdjacentElement('beforebegin', nav);
      else if (pageHeader) pageHeader.insertAdjacentElement('afterend', nav);
      else main.insertBefore(nav, main.firstElementChild);
    }
    placeSubjectPicker();
    if (window.MutationObserver && document.body) {
      var placementObserver = new MutationObserver(function () {
        var observatory = document.getElementById('dcls-nasa-3d-observatory');
        if (observatory && observatory.previousElementSibling !== nav) placeSubjectPicker();
      });
      placementObserver.observe(document.body, { childList: true });
      window.setTimeout(function () { placementObserver.disconnect(); }, 4000);
    }

    function renderHeader() {
      var counts = data.meta && data.meta.by_subject_group || {};
      var english = data.english_status || {};
      var ocr = english.ocr_progress || {};
      nav.innerHTML = '<div class="ttc-subject-switcher__top">' +
        '<div><span class="ttc-subject-switcher__eyebrow">KHO HỌC LIỆU ĐA MÔN</span>' +
        '<h2>Chọn môn để bắt đầu</h2><p>Học từ bài giảng và trang sách đã có trong kho dữ liệu.</p></div>' +
        '<div class="ttc-subject-switcher__links" aria-label="Điều hướng nhanh">' +
          '<a href="trang-chinh.html">← Sảnh chính</a><a href="thao-truong.html">Luyện tập</a></div></div>' +
        '<div class="ttc-subject-switcher__subjects" role="tablist" aria-label="Môn học">' +
        Object.keys(subjectMeta).map(function (id) {
          var meta = subjectMeta[id];
          return '<button type="button" class="ttc-subject-tab" id="ttc-subject-' + id + '" data-subject="' + id + '" role="tab" aria-controls="topics" aria-selected="false" tabindex="-1">' +
            '<span class="ttc-subject-tab__icon" aria-hidden="true">' + meta.icon + '</span>' +
            '<span><strong>' + meta.label + '</strong><small>' + (counts[meta.key] || meta.count) + ' bài học</small></span></button>';
        }).join('') + '</div>' +
        '<div class="ttc-subject-switcher__english"><span class="ttc-subject-switcher__english-icon">🌱</span>' +
        '<span><strong>Tiếng Anh 12 · đang chờ OCR</strong><small>' +
        (ocr.pages_rendered || 0) + '/' + (ocr.total_pages || 0) + ' trang đã chuyển ảnh · ' +
        (ocr.pages_ocr_completed || 0) + ' trang đã OCR. Chưa có bài học để hiển thị.</small></span></div>' +
        '<div class="ttc-subject-switcher__grades" id="ttc-subject-grades" role="group" aria-label="Chọn khối"></div>';

      nav.querySelectorAll('[data-subject]').forEach(function (button) {
        button.addEventListener('click', function () { activate(button.dataset.subject, true); });
        button.addEventListener('keydown', function (event) {
          var buttons = Array.prototype.slice.call(nav.querySelectorAll('[data-subject]'));
          var index = buttons.indexOf(button);
          if (event.key === 'ArrowRight') index = (index + 1) % buttons.length;
          else if (event.key === 'ArrowLeft') index = (index + buttons.length - 1) % buttons.length;
          else if (event.key === 'Home') index = 0;
          else if (event.key === 'End') index = buttons.length - 1;
          else return;
          event.preventDefault();
          buttons[index].click();
          buttons[index].focus();
        });
      });
    }

    function renderGrades() {
      var target = document.getElementById('ttc-subject-grades');
      if (!target) return;
      if (currentSubject === 'lichsu' || currentSubject === 'anh12') { target.innerHTML = ''; return; }
      var grades = Array.from(new Set(allLessons(subjectMeta[currentSubject].key).map(function (item) { return item.grade; }))).sort();
      target.innerHTML = '<span>Khối lớp</span>' + grades.map(function (grade) {
        return '<button type="button" class="ttc-grade-chip' + (grade === currentGrade ? ' is-active' : '') + '" data-grade="' + grade + '" aria-pressed="' + (grade === currentGrade) + '">Lớp ' + grade + '</button>';
      }).join('');
      target.querySelectorAll('[data-grade]').forEach(function (button) {
        button.addEventListener('click', function () {
          currentGrade = Number(button.dataset.grade);
          renderGrades();
          renderLessons();
        });
      });
    }

    function openLesson(lesson) {
      if (typeof originalOpenLesson !== 'function') return;
      originalOpenLesson({
        id: lesson.lesson_id,
        title: lesson.title,
        topic: lesson.chapter_title || ('Lớp ' + lesson.grade),
        grade: lesson.grade
      });
      var summary = document.getElementById('summary');
      var pillars = document.getElementById('nodes');
      var reflection = document.getElementById('reflection');
      var usefulText = lesson.short_summary || lesson.summary_markdown || lesson.sgk_content_md || '';
      if (summary) summary.innerHTML = markdownToHtml(usefulText);
      if (pillars) {
        pillars.replaceChildren();
        (lesson.key_pillars || []).forEach(function (item, index, list) {
          var wrapper = document.createElement('div');
          wrapper.className = 'node-item';
          var node = document.createElement('span');
          node.className = 'node';
          node.textContent = typeof item === 'string' ? item : (item.heading || '');
          wrapper.appendChild(node);
          if (index < list.length - 1) {
            var arrow = document.createElement('span');
            arrow.className = 'node-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '➜';
            wrapper.appendChild(arrow);
          }
          pillars.appendChild(wrapper);
        });
      }
      if (reflection) reflection.textContent = lesson.book_coverage_note || '';
      if (typeof window.taoTheLatGhiNho === 'function') {
        window.taoTheLatGhiNho({
          summary: markdownToHtml(usefulText),
          nodes: (lesson.key_pillars || []).map(function (item) { return typeof item === 'string' ? item : item.heading || ''; }),
          reflection: lesson.book_coverage_note || ''
        }, lesson.title);
      }
      var modalBox = document.getElementById('modal-box');
      if (modalBox && lesson.book_coverage_note) {
        var coverage = modalBox.querySelector('.dcls-sgk-coverage-note');
        if (!coverage) {
          coverage = document.createElement('p');
          coverage.className = 'dcls-sgk-coverage-note';
          modalBox.appendChild(coverage);
        }
        coverage.textContent = lesson.book_coverage_note;
      }
      if (window.DclsMathTypeset) window.DclsMathTypeset.render(modalBox);
    }

    function renderLessons() {
      var meta = subjectMeta[currentSubject];
      updateProgress();
      if (currentSubject === 'anh12') {
        ['all', 'unread', 'done'].forEach(function (id) {
          var count = document.getElementById('ttc-count-' + id);
          if (count) count.textContent = '0';
        });
        topics.innerHTML = '<div class="ttc-subject-empty"><strong>Tiếng Anh 12 đang chờ OCR.</strong><br>Hiện chưa có bài học để hiển thị.</div>';
        var englishTitle = document.getElementById('view-title');
        if (englishTitle) englishTitle.textContent = 'Tiếng Anh 12 · đang chờ OCR · 0 bài';
        return;
      }
      var queryEl = document.getElementById('search');
      var query = queryEl ? queryEl.value.trim().toLocaleLowerCase('vi') : '';
      var matches = allLessons(meta.key).filter(function (lesson) {
        return lesson.grade === currentGrade && (!query ||
          (lesson.title + ' ' + lesson.web_title + ' ' + lesson.chapter_title).toLocaleLowerCase('vi').indexOf(query) !== -1);
      });
      var done = completedIds();
      var doneCount = matches.filter(function (lesson) { return done.indexOf(lesson.lesson_id) !== -1; }).length;
      [['all', matches.length], ['unread', matches.length - doneCount], ['done', doneCount]].forEach(function (entry) {
        var count = document.getElementById('ttc-count-' + entry[0]);
        if (count) count.textContent = entry[1];
      });
      var status = window.DclsTangThuCacLobby ? window.DclsTangThuCacLobby.getStatusFilter() : 'all';
      var available = matches.filter(function (lesson) {
        var learned = done.indexOf(lesson.lesson_id) !== -1;
        return status === 'done' ? learned : status === 'unread' ? !learned : true;
      });
      var groups = [];
      available.forEach(function (lesson) {
        var label = lesson.chapter_title || lesson.book_code;
        var group = groups.find(function (entry) { return entry.label === label; });
        if (!group) { group = { label: label, items: [] }; groups.push(group); }
        group.items.push(lesson);
      });
      topics.innerHTML = groups.map(function (group, index) {
        var book = (data.books || []).find(function (entry) { return group.items.some(function (item) { return item.book_code === entry.book_code; }); });
        var bookLink = book ? '<button type="button" class="ttc-subject-book-link" data-book="' + escapeHtml(book.book_code) + '">📖 Mở sách màu</button>' : '';
        return '<section class="topic open ttc-subject-chapter' + (index === 0 ? ' is-open' : '') + '">' +
          '<div class="ttc-subject-chapter__head"><div><span>CHƯƠNG ' + (group.items[0].chapter_number || (index + 1)) + '</span><h3>' + escapeHtml(group.label) + '</h3></div>' +
          '<div class="ttc-subject-chapter__actions"><small>' + group.items.length + ' bài</small>' + bookLink + '</div></div>' +
          '<ul class="topic-list ttc-subject-chapter__lessons">' + group.items.map(function (lesson) {
            return '<li class="lesson ttc-subject-lesson' + (done.indexOf(lesson.lesson_id) !== -1 ? ' done' : '') + '" data-subject-lesson="' + escapeHtml(lesson.lesson_id) + '"><div class="ttc-lesson-main"><span class="ttc-subject-lesson__number">BÀI ' + String(lesson.lesson_number).padStart(2, '0') + '</span>' +
              '<div class="ttc-lesson-text-group"><span class="lesson-name lesson-title">' + escapeHtml(lesson.web_title || lesson.title) + '</span><p>' + escapeHtml(lesson.short_summary || lesson.book_coverage_note || '') + '</p></div></div>' +
              '<button type="button" class="ttc-subject-lesson__open study" data-lesson="' + escapeHtml(lesson.lesson_id) + '">📖 Vào học <span aria-hidden="true">→</span></button></li>';
          }).join('') + '</ul></section>';
      }).join('') || '<div class="ttc-subject-empty">Không tìm thấy bài phù hợp. Hãy thử từ khóa khác.</div>';

      topics.querySelectorAll('[data-lesson]').forEach(function (button) {
        button.addEventListener('click', function () {
          var lesson = allLessons(meta.key).find(function (item) { return item.lesson_id === button.dataset.lesson; });
          if (lesson) openLesson(lesson);
        });
      });
      topics.querySelectorAll('[data-book]').forEach(function (button) {
        button.addEventListener('click', function () {
          if (window.DclsTangThuCacSgkMultimedia) window.DclsTangThuCacSgkMultimedia.openSgkFlipbook(button.dataset.book, 1);
        });
      });
      var title = document.getElementById('view-title');
      if (title) title.textContent = meta.label + ' · Lớp ' + currentGrade + ' · ' + available.length + ' bài';
    }

    function activate(subject, pushUrl, gradeHint) {
      if (!subjectMeta[subject]) return;
      currentSubject = subject;
      nav.querySelectorAll('[data-subject]').forEach(function (button) {
        var selected = button.dataset.subject === subject;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-selected', selected ? 'true' : 'false');
        button.tabIndex = selected ? 0 : -1;
      });
      topics.setAttribute('role', 'tabpanel');
      topics.setAttribute('aria-labelledby', 'ttc-subject-' + subject);
      if (headerTitle) headerTitle.textContent = subject === 'lichsu' ? historyTitle : 'Tàng Thư Các · ' + subjectMeta[subject].label;
      if (headerDescription) headerDescription.textContent = subject === 'lichsu' ? historyDescription : (subject === 'anh12' ? 'Học liệu đang chờ OCR trong bản đồng bộ hiện tại.' : 'Bài giảng, công thức, hình minh họa và sách giáo khoa màu.');
      document.documentElement.setAttribute('data-ttc-subject', subject);
      if (pushUrl) updateUrl(subject);
      if (subject === 'lichsu') {
        document.documentElement.removeAttribute('data-ttc-subject');
        renderGrades();
        if (window.DclsTangThuCacLobby) window.DclsTangThuCacLobby.refresh();
        return;
      }
      if (subject === 'anh12') {
        renderGrades();
        renderLessons();
        return;
      }
      var subjectGrades = allLessons(subjectMeta[subject].key).map(function (item) { return item.grade; });
      currentGrade = subjectGrades.indexOf(gradeHint) !== -1 ? gradeHint : Math.min.apply(Math, subjectGrades);
      renderGrades();
      renderLessons();
    }

    window.DclsTangThuCacSubjects = {
      isActive: function () { return currentSubject !== 'lichsu'; },
      render: renderLessons,
      updateProgress: updateProgress
    };
    window.openLesson = function (lesson) {
      var item = lesson && data.lessonsById && data.lessonsById[lesson.id];
      if (item && item.subject_group !== 'lich_su') return openLesson(item);
      return originalOpenLesson.apply(this, arguments);
    };

    renderHeader();
    var querySubject = new URLSearchParams(window.location.search).get('mon');
    var subjectFromUrl = querySubject === 'toan' || querySubject === 'vatli' || querySubject === 'anh12' ? querySubject : 'lichsu';
    var requestedGrade = parseInt(new URLSearchParams(window.location.search).get('lop'), 10);
    if (requestedGrade >= 10 && requestedGrade <= 12) currentGrade = requestedGrade;
    var search = document.getElementById('search');
    if (search && !window.DclsTangThuCacLobby) search.addEventListener('input', function () { if (currentSubject !== 'lichsu') renderLessons(); });
    window.addEventListener('popstate', function () {
      var mon = new URLSearchParams(window.location.search).get('mon');
      activate(mon === 'toan' || mon === 'vatli' || mon === 'anh12' ? mon : 'lichsu', false);
    });
    activate(subjectFromUrl, false, requestedGrade);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})(window, document);
