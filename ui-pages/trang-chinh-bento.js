/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE DESIGN SYSTEM
 * File:        ui-pages/trang-chinh-bento.js
 * Agent:       A14 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 2 — Quản lý bởi Tổng Công Trình Sư LEAD-02
 * Task Range:  T0274-T0294
 * Description: Đọc nhẹ & an toàn dữ liệu tiến độ học tập từ localStorage
 *              (Tàng Thư Các, Thao Trường và chiến tích Sa Bàn) để gắn
 *              huy hiệu tiến độ sống động (.bento-progress) lên các thẻ
 *              Bento trong #khu-vuc ("Chọn Hành Trình Của Bạn").
 * Invariants:
 *   - TUYỆT ĐỐI KHÔNG gắn listener hay can thiệp sự kiện click gốc của thẻ,
 *     nút điều hướng <a>, #bd938-entry hoặc bộ chặn tương thích thiết bị.
 *   - TUYỆT ĐỐI KHÔNG ghi đè/sửa đổi bất kỳ khóa localStorage nào.
 *   - Tự động đồng bộ tức thì khi quay lại bằng nút Back (bfcache pageshow)
 *     hoặc khi dữ liệu thay đổi từ tab khác (storage event).
 * ==========================================================================
 */
(function () {
  'use strict';

  /** Tổng số bài học chuẩn GDPT 2018 trong tang-thu-cac.html (Khối 10: 13, Khối 11: 13, Khối 12: 17) */
  var TANG_THU_TOTAL_LESSONS = 43;

  /** Tổng số đề khảo thí chuẩn trong thao-truong.html (47 đề chính thức + 4 đề tổng hợp) */
  var THAO_TRUONG_TOTAL_EXAMS = 51;

  /** Các khóa localStorage thực tế trong kho mã nguồn nhipdapcualichsu */
  var STORAGE_KEYS = {
    COMPLETED_LESSONS: 'dcls_completedLessons',
    COMPLETED_EXAMS: 'dcls_completed_exams',
    EXAM_HISTORY: 'dcls_exam_history_v1',
    BEST_EXAM_PREFIX: 'thao_truong_best_',
    MISTAKES_EXAM_ID: 'de-luyen-cau-sai',
    SA_BAN_2D_LEADERBOARD: 'bangVang_BachDang_938',
    SA_BAN_3D_PROFILE: 'danhTuongProfile3D',
    SA_BAN_NHU_NGUYET_PREFIX: 'diemSaBan_'
  };

  /**
   * [T0289] Đọc an toàn chuỗi từ localStorage (chống lỗi Safari Private / iframe sandbox).
   * @param {string} key
   * @returns {string|null}
   */
  function safeGetItem(key) {
    try {
      if (!window.localStorage) return null;
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  /**
   * [T0289] Giải mã JSON an toàn với giá trị dự phòng.
   * @template T
   * @param {string|null} raw
   * @param {T} fallback
   * @returns {T}
   */
  function safeParseJSON(raw, fallback) {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  /**
   * Định dạng điểm số thập phân chuẩn tiếng Việt gọn gàng (ví dụ: 9 -> "9,0", 8.75 -> "8,75").
   * @param {number} score
   * @returns {string}
   */
  function formatScoreVi(score) {
    var clamped = Math.max(0, Math.min(10, Number(score) || 0));
    var rounded = Math.round(clamped * 100) / 100;
    var fixed = Number.isInteger(rounded)
      ? rounded.toFixed(1)
      : String(rounded);
    return fixed.replace('.', ',');
  }

  /**
   * [T0290] Trích xuất tiến độ học bài tại Tàng Thư Các (tang-thu-cac.html).
   */
  function readTangThuProgress() {
    var raw = safeGetItem(STORAGE_KEYS.COMPLETED_LESSONS);
    var list = safeParseJSON(raw, []);
    if (!Array.isArray(list) || list.length === 0) {
      return { hasProgress: false };
    }

    var uniqueLessons = Object.create(null);
    var count = 0;
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (typeof item === 'string') {
        var normalized = item.trim();
        if (normalized && !uniqueLessons[normalized]) {
          uniqueLessons[normalized] = true;
          count += 1;
        }
      }
    }

    if (count <= 0) {
      return { hasProgress: false };
    }

    var total = Math.max(TANG_THU_TOTAL_LESSONS, count);
    var percent = Math.min(100, Math.round((count / total) * 100));
    var isComplete = count >= total;

    return {
      hasProgress: true,
      isComplete: isComplete,
      tone: isComplete ? 'gold' : 'jade',
      label: isComplete
        ? 'Hoàn tất ' + count + '/' + total + ' bài học'
        : 'Đã lĩnh hội ' + count + '/' + total + ' bài',
      metric: percent + '%',
      percent: Math.max(5, percent),
      ariaLabel: 'Tiến độ Tàng Thư Các: đã lĩnh hội ' + count + ' trên ' + total + ' bài học (' + percent + '%)'
    };
  }

  /**
   * [T0291] Trích xuất tiến độ luyện đề tại Thao Trường (thao-truong.html).
   * Hợp nhất thông minh từ dcls_completed_exams, dcls_exam_history_v1 và thao_truong_best_*.
   */
  function readThaoTruongProgress() {
    var examSet = Object.create(null);
    var examCount = 0;
    var bestScore = null;

    function addExamId(id) {
      if (typeof id !== 'string') return;
      var clean = id.trim();
      if (!clean || clean === STORAGE_KEYS.MISTAKES_EXAM_ID) return;
      if (!examSet[clean]) {
        examSet[clean] = true;
        examCount += 1;
      }
    }

    function considerScore(val) {
      var num = typeof val === 'number' ? val : parseFloat(String(val));
      if (!Number.isFinite(num) || num < 0) return;
      if (bestScore === null || num > bestScore) {
        bestScore = num;
      }
    }

    // 1. Danh sách đề hoàn thành ở chế độ Ngẫu nhiên
    var completedArr = safeParseJSON(safeGetItem(STORAGE_KEYS.COMPLETED_EXAMS), []);
    if (Array.isArray(completedArr)) {
      for (var i = 0; i < completedArr.length; i++) {
        addExamId(completedArr[i]);
      }
    }

    // 2. Lịch sử lượt thi phân tích năng lực
    var historyArr = safeParseJSON(safeGetItem(STORAGE_KEYS.EXAM_HISTORY), []);
    if (Array.isArray(historyArr)) {
      for (var j = 0; j < historyArr.length; j++) {
        var entry = historyArr[j];
        if (entry && typeof entry === 'object') {
          addExamId(entry.examId);
          if (entry.examId !== STORAGE_KEYS.MISTAKES_EXAM_ID && entry.score !== undefined) {
            considerScore(entry.score);
          }
        }
      }
    }

    // 3. Điểm cao nhất từng đề (thao_truong_best_<examId>)
    try {
      if (window.localStorage) {
        var len = window.localStorage.length;
        var prefix = STORAGE_KEYS.BEST_EXAM_PREFIX;
        for (var k = 0; k < len; k++) {
          var key = window.localStorage.key(k);
          if (key && key.indexOf(prefix) === 0) {
            var exId = key.slice(prefix.length);
            if (exId && exId !== STORAGE_KEYS.MISTAKES_EXAM_ID) {
              addExamId(exId);
              considerScore(window.localStorage.getItem(key));
            }
          }
        }
      }
    } catch (_) {
      /* Bỏ qua nếu trình duyệt chặn duyệt khóa localStorage */
    }

    if (examCount <= 0) {
      return { hasProgress: false };
    }

    var totalExams = Math.max(THAO_TRUONG_TOTAL_EXAMS, examCount);
    var percent = Math.min(100, Math.round((examCount / totalExams) * 100));
    var isComplete = examCount >= totalExams;
    var metricText = bestScore !== null
      ? 'Đỉnh ' + formatScoreVi(bestScore) + '/10'
      : percent + '%';

    return {
      hasProgress: true,
      isComplete: isComplete,
      tone: bestScore !== null && bestScore >= 8.0 ? 'gold' : 'jade',
      label: 'Đã luyện ' + examCount + '/' + totalExams + ' đề',
      metric: metricText,
      percent: Math.max(5, percent),
      ariaLabel:
        'Tiến độ Thao Trường: đã luyện ' +
        examCount +
        ' trên ' +
        totalExams +
        ' đề' +
        (bestScore !== null ? ', điểm cao nhất ' + formatScoreVi(bestScore) + ' trên 10' : '')
    };
  }

  /**
   * [T0292] Trích xuất chiến tích thực tế của người học tại Sa Bàn 2D & 3D (nếu có).
   */
  function readSaBanProgress() {
    var topScore2D = null;
    var victories2D = 0;
    var achievements3D = 0;
    var relics3D = 0;

    // 1. Bảng Vàng Bạch Đằng 938 (sa-ban.html)
    var lbList = safeParseJSON(safeGetItem(STORAGE_KEYS.SA_BAN_2D_LEADERBOARD), []);
    if (Array.isArray(lbList) && lbList.length > 0) {
      for (var i = 0; i < lbList.length; i++) {
        var row = lbList[i];
        if (row && typeof row === 'object') {
          victories2D += 1;
          var sc = Number(row.score);
          if (Number.isFinite(sc) && sc > 0 && (topScore2D === null || sc > topScore2D)) {
            topScore2D = sc;
          }
        }
      }
    }

    // 2. Chiến tích Phòng tuyến Như Nguyệt (diemSaBan_<tenDanhTuong>)
    try {
      if (window.localStorage) {
        var len = window.localStorage.length;
        var nnPrefix = STORAGE_KEYS.SA_BAN_NHU_NGUYET_PREFIX;
        for (var k = 0; k < len; k++) {
          var key = window.localStorage.key(k);
          if (key && key.indexOf(nnPrefix) === 0) {
            var val = Number(window.localStorage.getItem(key));
            if (Number.isFinite(val) && val > 0) {
              victories2D += 1;
              if (topScore2D === null || val > topScore2D) {
                topScore2D = val;
              }
            }
          }
        }
      }
    } catch (_) {}

    // 3. Hồ sơ Danh Tướng Sa Bàn 3D (sa-ban-3d.html)
    var profile3D = safeParseJSON(safeGetItem(STORAGE_KEYS.SA_BAN_3D_PROFILE), null);
    if (profile3D && typeof profile3D === 'object') {
      if (Array.isArray(profile3D.achievementsUnlocked)) {
        achievements3D = profile3D.achievementsUnlocked.length;
      }
      if (Array.isArray(profile3D.relicsUnlocked)) {
        relics3D = profile3D.relicsUnlocked.length;
      }
    }

    var totalBadges = victories2D + achievements3D + relics3D;
    if (totalBadges <= 0) {
      return { hasProgress: false };
    }

    var labelText = achievements3D > 0
      ? 'Chiến tích: ' + achievements3D + ' huân chương'
      : 'Đã lập ' + victories2D + ' chiến công';
    var metricText = topScore2D !== null
      ? topScore2D.toLocaleString('vi-VN') + ' đ'
      : (achievements3D + relics3D) + ' ấn tích';
    var percent = Math.min(100, Math.max(18, totalBadges * 20));

    return {
      hasProgress: true,
      isComplete: percent >= 100,
      tone: 'gold',
      label: labelText,
      metric: metricText,
      percent: percent,
      ariaLabel: 'Chiến tích Sa Bàn Chiến Thuật: ' + labelText + ', ' + metricText
    };
  }

  /**
   * [T0293] Tìm điểm neo CTA đầu tiên bên trong .card__body để chèn huy hiệu tiến độ ngay phía trên
   * mà không chạm tới thuộc tính hay sự kiện của các nút điều hướng.
   * @param {HTMLElement} cardBody
   * @returns {HTMLElement|null}
   */
  function findFirstCtaAnchor(cardBody) {
    var children = cardBody.children;
    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      if (child.classList.contains('bento-progress')) continue;
      if (child.classList.contains('card__btn')) return child;
      if (child.tagName === 'DIV' && child.querySelector('.card__btn')) return child;
    }
    return null;
  }

  /**
   * [T0293] Đồng bộ DOM huy hiệu tiến độ trên một thẻ Bento (Idempotent & Zero-Click-Interference).
   * @param {HTMLElement|null} cardEl
   * @param {object} data
   */
  function renderCardProgressBadge(cardEl, data) {
    if (!cardEl) return;
    var bodyEl = cardEl.querySelector('.card__body');
    if (!bodyEl) return;

    var existing = bodyEl.querySelector('.bento-progress');

    if (!data || !data.hasProgress) {
      cardEl.removeAttribute('data-bento-progress');
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
      return;
    }

    cardEl.setAttribute('data-bento-progress', data.isComplete ? 'complete' : 'active');

    var badge = existing;
    var labelEl;
    var metricEl;
    var trackEl;
    var fillEl;

    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'bento-progress';
      badge.setAttribute('role', 'group');

      var header = document.createElement('div');
      header.className = 'bento-progress__header';

      var statusWrap = document.createElement('span');
      statusWrap.className = 'bento-progress__status';

      var dot = document.createElement('span');
      dot.className = 'bento-progress__dot';
      dot.setAttribute('aria-hidden', 'true');

      labelEl = document.createElement('span');
      labelEl.className = 'bento-progress__label';

      statusWrap.appendChild(dot);
      statusWrap.appendChild(labelEl);

      metricEl = document.createElement('span');
      metricEl.className = 'bento-progress__metric';

      header.appendChild(statusWrap);
      header.appendChild(metricEl);

      trackEl = document.createElement('div');
      trackEl.className = 'bento-progress__track';
      trackEl.setAttribute('role', 'progressbar');
      trackEl.setAttribute('aria-valuemin', '0');
      trackEl.setAttribute('aria-valuemax', '100');

      fillEl = document.createElement('div');
      fillEl.className = 'bento-progress__fill';
      trackEl.appendChild(fillEl);

      badge.appendChild(header);
      badge.appendChild(trackEl);

      var ctaAnchor = findFirstCtaAnchor(bodyEl);
      if (ctaAnchor) {
        bodyEl.insertBefore(badge, ctaAnchor);
      } else {
        bodyEl.appendChild(badge);
      }
    } else {
      labelEl = badge.querySelector('.bento-progress__label');
      metricEl = badge.querySelector('.bento-progress__metric');
      trackEl = badge.querySelector('.bento-progress__track');
      fillEl = badge.querySelector('.bento-progress__fill');
    }

    badge.setAttribute('data-tone', data.tone || 'jade');
    badge.setAttribute('aria-label', data.ariaLabel || data.label);

    if (labelEl) labelEl.textContent = data.label;
    if (metricEl) metricEl.textContent = data.metric;
    if (trackEl) {
      var ariaVal = Math.max(0, Math.min(100, Math.round(data.percent || 0)));
      trackEl.setAttribute('aria-valuenow', String(ariaVal));
      trackEl.setAttribute('aria-label', data.ariaLabel || data.label);
    }
    if (fillEl) {
      fillEl.style.width = Math.max(0, Math.min(100, Number(data.percent) || 0)) + '%';
    }
  }

  /**
   * Thu thập dữ liệu tiến độ của cả 3 phân khu hành trình.
   */
  function collectAllProgress() {
    return {
      tangThu: readTangThuProgress(),
      thaoTruong: readThaoTruongProgress(),
      saBan: readSaBanProgress()
    };
  }

  /**
   * [T0294] Đồng bộ toàn bộ huy hiệu tiến độ trong khu vực #khu-vuc.
   */
  function syncAllBentoProgress() {
    var root = document.getElementById('khu-vuc');
    if (!root) return null;

    var snapshot = collectAllProgress();

    renderCardProgressBadge(
      root.querySelector('.card--tang-thu'),
      snapshot.tangThu
    );
    renderCardProgressBadge(
      root.querySelector('.card--thao-truong'),
      snapshot.thaoTruong
    );
    renderCardProgressBadge(
      root.querySelector('.card--sa-ban'),
      snapshot.saBan
    );

    return snapshot;
  }

  // Khởi chạy ngay khi DOM sẵn sàng
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncAllBentoProgress, { once: true });
  } else {
    syncAllBentoProgress();
  }

  // Tự động làm mới khi học sinh nhấn Back quay về từ Tàng Thư Các / Thao Trường (bfcache)
  window.addEventListener('pageshow', function (event) {
    if (event && event.persisted) {
      syncAllBentoProgress();
    }
  });

  // Tự động đồng bộ khi chuyển tab quay lại hoặc khi tab khác lưu điểm mới vào localStorage
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      syncAllBentoProgress();
    }
  });

  window.addEventListener('storage', function (event) {
    if (!event || !event.key) {
      syncAllBentoProgress();
      return;
    }
    var k = event.key;
    if (
      k === STORAGE_KEYS.COMPLETED_LESSONS ||
      k === STORAGE_KEYS.COMPLETED_EXAMS ||
      k === STORAGE_KEYS.EXAM_HISTORY ||
      k === STORAGE_KEYS.SA_BAN_2D_LEADERBOARD ||
      k === STORAGE_KEYS.SA_BAN_3D_PROFILE ||
      k.indexOf(STORAGE_KEYS.BEST_EXAM_PREFIX) === 0 ||
      k.indexOf(STORAGE_KEYS.SA_BAN_NHU_NGUYET_PREFIX) === 0
    ) {
      syncAllBentoProgress();
    }
  });

  // Xuất API chẩn đoán nhẹ cho LEAD-02 ở pha tích hợp
  window.DCLSTrangChinhBento = {
    refresh: syncAllBentoProgress,
    readProgress: collectAllProgress
  };
})();
