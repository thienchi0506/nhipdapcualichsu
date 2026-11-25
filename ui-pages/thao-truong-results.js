/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — THAO TRƯỜNG KHẢO THÍ: ENGINE KẾT QUẢ, BỘ LỌC & BỒI DƯỠNG HSG
   File:        ui-pages/thao-truong-results.js
   Agent:       A27 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
   Division:    Mục Chính 3 — Quản lý bởi LEAD-03
   Task Range:  T0547-T0567
   Capabilities:
     1. Executive Score Scorecard (#result-summary-box): Radial SVG Gauge,
        Luxury Rank Tier Crest, Accuracy Chip & Tabular-Nums KPIs.
     2. Quick Review Filter (« Chỉ hiện câu làm sai / chưa tối đa điểm »):
        Instant zero-CLS post-submit filtering across Part I, Part II & Part III.
     3. Theme-Safe Explanation & Per-Question Score Pills (Dark & Light WCAG AA).
     4. Olympiad Essay & Marking Rubric (#section-essays-wrapper):
        Fixes `essay.question` stem fallback, adds live word counter, parses
        marking guides into interactive self-check HSG rubrics + deep-dive notes.
     5. Academic Diagnostic & Study Roadmap (#roadmap-review-box):
        Diagnostic KPI strip + interactive question jump chips + Tàng Thư Các links.
   ========================================================================== */

(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__DCLS_THAO_TRUONG_RESULTS_BOOTED__) return;
  window.__DCLS_THAO_TRUONG_RESULTS_BOOTED__ = true;

  const RING_RADIUS = 72;
  const RING_CIRCUMFERENCE = +(2 * Math.PI * RING_RADIUS).toFixed(2);

  let isFilterImperfectOnly = false;
  let lastEnhancedSubmissionSig = '';
  let hooksInstalled = false;
  let observersInstalled = false;

  // =========================================================================
  // 1. SAFE LEXICAL & DOM STATE ACCESSORS (100% NON-DESTRUCTIVE)
  // =========================================================================
  function byId(id) {
    return document.getElementById(id);
  }

  function escapeSafeHtml(val) {
    const str = val === null || val === undefined ? '' : String(val);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getActiveExam() {
    try {
      if (typeof currentExam !== 'undefined' && currentExam) return currentExam;
    } catch (_) {}
    return window.currentExam || null;
  }

  function getIsSubmitted() {
    try {
      if (typeof isSubmitted !== 'undefined') return Boolean(isSubmitted);
    } catch (_) {}
    const resBox = byId('result-summary-box');
    return Boolean(resBox && resBox.style.display !== 'none' && resBox.offsetParent !== null);
  }

  function getAnswersP1() {
    try {
      if (typeof userAnswersP1 !== 'undefined' && Array.isArray(userAnswersP1)) return userAnswersP1;
    } catch (_) {}
    return Array.isArray(window.userAnswersP1) ? window.userAnswersP1 : [];
  }

  function getAnswersP2() {
    try {
      if (typeof userAnswersP2 !== 'undefined' && Array.isArray(userAnswersP2)) return userAnswersP2;
    } catch (_) {}
    return Array.isArray(window.userAnswersP2) ? window.userAnswersP2 : [];
  }

  function getAnswersP3() {
    try {
      if (typeof userAnswersP3 !== 'undefined' && Array.isArray(userAnswersP3)) return userAnswersP3;
    } catch (_) {}
    return Array.isArray(window.userAnswersP3) ? window.userAnswersP3 : [];
  }

  function getLessonMapping() {
    try {
      if (typeof EXAM_LESSON_MAPPING !== 'undefined' && EXAM_LESSON_MAPPING) return EXAM_LESSON_MAPPING;
    } catch (_) {}
    return window.EXAM_LESSON_MAPPING || {};
  }

  function getEssaysFromExam(exam) {
    if (!exam) return [];
    if (Array.isArray(exam.essays) && exam.essays.length > 0) return exam.essays;
    if (Array.isArray(exam.part3) && exam.part3.length > 0) return exam.part3;
    return [];
  }

  function countWords(text) {
    const trimmed = (text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  // =========================================================================
  // 2. QUESTION-LEVEL DIAGNOSTICS & MAX-SCORE EVALUATION
  // =========================================================================
  function analyzeExamResults() {
    const exam = getActiveExam();
    const p1List = exam && Array.isArray(exam.part1) ? exam.part1 : [];
    const p2List = exam && Array.isArray(exam.part2) ? exam.part2 : [];
    const p3List = getEssaysFromExam(exam);
    const ansP1 = getAnswersP1();
    const ansP2 = getAnswersP2();
    const ansP3 = getAnswersP3();

    const p1Len = p1List.length;
    const p2Len = p2List.length;
    const p3Len = p3List.length;
    const p2Scale = [0, 0.1, 0.25, 0.5, 1.0];

    const p1Items = [];
    const p2Items = [];
    const p3Items = [];

    let totalUnits = 0;
    let correctUnits = 0;
    let imperfectCardCount = 0;
    let maxCardCount = 0;

    // 1. Evaluate Part I (MCQs)
    const maxPtsPerP1 = p1Len > 0 ? (p2Len > 0 ? 6.0 / p1Len : 10.0 / p1Len) : 0;
    for (let i = 0; i < p1Len; i++) {
      const q = p1List[i];
      const correctAns = q.ans !== undefined ? q.ans : q.answer;
      const userVal = ansP1[i] !== undefined ? ansP1[i] : null;
      const isCorrect = userVal === correctAns;
      const isUnanswered = userVal === null || userVal === undefined;
      const earnedPts = isCorrect ? maxPtsPerP1 : 0;

      totalUnits += 1;
      if (isCorrect) {
        correctUnits += 1;
        maxCardCount += 1;
      } else {
        imperfectCardCount += 1;
      }

      p1Items.push({
        index: i,
        cardId: `q-card-p1-${i}`,
        label: `Câu ${i + 1}`,
        isMax: isCorrect,
        isUnanswered,
        earnedPts,
        maxPts: maxPtsPerP1
      });
    }

    // 2. Evaluate Part II (True/False Passages — GDPT 2025 Scale)
    const passageMaxWeight = p2Len > 0 ? (p1Len > 0 ? 4.0 / p2Len : 10.0 / p2Len) : 1.0;
    for (let i = 0; i < p2Len; i++) {
      const p = p2List[i];
      const stmts = Array.isArray(p.statements) ? p.statements : [];
      const ansObj = ansP2[i] || {};
      let correctInPassage = 0;
      let unansweredInPassage = 0;

      stmts.forEach((stmt) => {
        const key = (stmt.letter || '').toLowerCase();
        const uVal = ansObj[key];
        if (uVal === null || uVal === undefined) unansweredInPassage += 1;
        if (uVal === stmt.isTrue) correctInPassage += 1;
      });

      totalUnits += stmts.length;
      correctUnits += correctInPassage;

      const rawRatio = stmts.length === 4
        ? p2Scale[correctInPassage]
        : (stmts.length > 0 ? correctInPassage / stmts.length : 0);
      const earnedPts = rawRatio * passageMaxWeight;
      const isMax = stmts.length > 0 && correctInPassage === stmts.length;

      if (isMax) {
        maxCardCount += 1;
      } else {
        imperfectCardCount += 1;
      }

      p2Items.push({
        index: i,
        cardId: `q-card-p2-${i}`,
        label: `Đoạn ${i + 1}`,
        correctCount: correctInPassage,
        totalStmts: stmts.length,
        unansweredCount: unansweredInPassage,
        isMax,
        earnedPts,
        maxPts: passageMaxWeight
      });
    }

    // 3. Evaluate Part III (Olympiad / HSG Essays)
    for (let i = 0; i < p3Len; i++) {
      const card = byId(`q-card-p3-${i}`);
      const textVal = (ansP3[i] || '').trim();
      const selfCheckedMax = card && card.dataset.dclsRubricAllChecked === 'true';
      // Essay needs attention unless user answered AND ticked all rubric criteria
      const isMax = Boolean(textVal.length > 0 && selfCheckedMax);

      if (p1Len === 0 && p2Len === 0) {
        if (isMax) maxCardCount += 1;
        else imperfectCardCount += 1;
      } else if (!isMax && textVal.length === 0) {
        // Count unanswered supplementary essays in imperfect review queue
        imperfectCardCount += 1;
      } else if (isMax) {
        maxCardCount += 1;
      } else {
        imperfectCardCount += 1;
      }

      p3Items.push({
        index: i,
        cardId: `q-card-p3-${i}`,
        label: `Tự luận ${i + 1}`,
        hasText: textVal.length > 0,
        isMax,
        essay: p3List[i]
      });
    }

    const accuracyPct = totalUnits > 0
      ? Math.round((correctUnits / totalUnits) * 100)
      : (p3Len > 0 ? 100 : 0);

    const scoreEl = byId('res-score');
    const numericScore = scoreEl ? parseFloat(scoreEl.textContent) || 0 : 0;

    return {
      exam,
      numericScore,
      accuracyPct,
      totalUnits,
      correctUnits,
      imperfectCardCount,
      maxCardCount,
      totalCards: p1Len + p2Len + p3Len,
      p1Items,
      p2Items,
      p3Items
    };
  }

  // =========================================================================
  // 3. EXECUTIVE SCORE SCORECARD (#result-summary-box) — T0548–T0552
  // =========================================================================
  function resolveScoreTierMeta(score) {
    if (score >= 9.0) {
      return { tier: 'legend', sealText: 'Chiếu Chỉ Thủ Khoa · Xuất Sắc', icon: '👑' };
    }
    if (score >= 8.0) {
      return { tier: 'master', sealText: 'Hạng Thống Lĩnh · Giỏi', icon: '🎖️' };
    }
    if (score >= 6.5) {
      return { tier: 'vanguard', sealText: 'Hạng Tiên Phong · Khá', icon: '⚔️' };
    }
    if (score >= 5.0) {
      return { tier: 'soldier', sealText: 'Hạng Chiến Binh · Đạt Chuẩn', icon: '🛡️' };
    }
    return { tier: 'novice', sealText: 'Hạng Tân Binh · Cần Bồi Dưỡng', icon: '📜' };
  }

  function upgradeExecutiveScorecard(metrics) {
    const summaryBox = byId('result-summary-box');
    if (!summaryBox) return;

    const tierMeta = resolveScoreTierMeta(metrics.numericScore);
    summaryBox.classList.add('dcls-exec-ready');
    summaryBox.setAttribute('data-score-tier', tierMeta.tier);

    // 1. Inject or update Executive Top Eyebrow Bar
    let eyebrow = summaryBox.querySelector('.dcls-exec-eyebrow');
    if (!eyebrow) {
      eyebrow = document.createElement('div');
      eyebrow.className = 'dcls-exec-eyebrow';
      summaryBox.insertBefore(eyebrow, summaryBox.firstChild);
    }

    const accuracyLabel = metrics.totalUnits > 0
      ? `Độ chính xác: ${metrics.correctUnits}/${metrics.totalUnits} ý (${metrics.accuracyPct}%)`
      : `Bài thi Tự luận Chuyên sâu HSG`;

    eyebrow.innerHTML = `
      <span class="dcls-exec-kicker">
        <span class="dcls-exec-kicker-dot" aria-hidden="true"></span>
        <span>Bảng Tổng Kết Khảo Thí</span>
      </span>
      <div class="dcls-exec-badges-cluster">
        <span class="dcls-tier-seal" data-tier="${tierMeta.tier}">
          <span aria-hidden="true">${tierMeta.icon}</span>
          <span>${escapeSafeHtml(tierMeta.sealText)}</span>
        </span>
        <span class="dcls-accuracy-chip dcls-tabular">${escapeSafeHtml(accuracyLabel)}</span>
      </div>
    `;

    // 2. Inject or update SVG Circular Progress Gauge inside .grand-score-circle
    const scoreCircle = summaryBox.querySelector('.grand-score-circle');
    if (scoreCircle) {
      let svg = scoreCircle.querySelector('.dcls-score-ring-svg');
      if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'dcls-score-ring-svg');
        svg.setAttribute('viewBox', '0 0 160 160');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = `
          <circle class="dcls-score-ring-track" cx="80" cy="80" r="${RING_RADIUS}"></circle>
          <circle class="dcls-score-ring-fill" cx="80" cy="80" r="${RING_RADIUS}"
                  stroke-dasharray="${RING_CIRCUMFERENCE}"
                  stroke-dashoffset="${RING_CIRCUMFERENCE}"></circle>
        `;
        scoreCircle.insertBefore(svg, scoreCircle.firstChild);
      }

      const ringFill = svg.querySelector('.dcls-score-ring-fill');
      if (ringFill) {
        const clampedRatio = Math.max(0, Math.min(1, metrics.numericScore / 10));
        const targetOffset = +(RING_CIRCUMFERENCE * (1 - clampedRatio)).toFixed(2);
        requestAnimationFrame(() => {
          ringFill.style.strokeDashoffset = String(targetOffset);
        });
      }
    }
  }

  // =========================================================================
  // 4. PER-QUESTION SCORE PILLS & THEME-SAFE EXPLANATION CLEANUP — T0557–T0560
  // =========================================================================
  function upgradeQuestionCardsAndExplanations(metrics) {
    // 1. Part I Cards & Explanations
    metrics.p1Items.forEach((item) => {
      const card = byId(item.cardId);
      if (!card) return;
      card.dataset.dclsMaxScore = item.isMax ? 'true' : 'false';

      // Sync .option-btn compatibility classes on .opt-card elements
      card.querySelectorAll('.opt-card.is-correct').forEach((el) => el.classList.add('correct'));
      card.querySelectorAll('.opt-card.is-wrong').forEach((el) => el.classList.add('wrong'));

      const metaRow = card.querySelector('.question-meta');
      if (metaRow) {
        let pill = metaRow.querySelector('.dcls-q-score-pill');
        if (!pill) {
          pill = document.createElement('span');
          metaRow.appendChild(pill);
        }
        if (item.isMax) {
          pill.className = 'dcls-q-score-pill dcls-q-score-pill--full';
          pill.textContent = `✓ Đạt tối đa: +${item.earnedPts.toFixed(2)}đ`;
        } else if (item.isUnanswered) {
          pill.className = 'dcls-q-score-pill dcls-q-score-pill--partial';
          pill.textContent = `⚪ Chưa chọn · 0.00/${item.maxPts.toFixed(2)}đ`;
        } else {
          pill.className = 'dcls-q-score-pill dcls-q-score-pill--zero';
          pill.textContent = `✗ Làm sai · 0.00/${item.maxPts.toFixed(2)}đ`;
        }
      }

      // Clean hardcoded light inline styles in #feedback-p1-i
      const feedbackBox = byId(`feedback-p1-${item.index}`);
      if (feedbackBox) {
        const explainBox = feedbackBox.querySelector('.explain-box');
        if (explainBox && explainBox.children.length >= 2) {
          const ansBanner = explainBox.children[1];
          if (ansBanner && !ansBanner.classList.contains('dcls-explain-answer-banner')) {
            ansBanner.removeAttribute('style');
            ansBanner.classList.add('dcls-explain-answer-banner');
            const subDivs = ansBanner.querySelectorAll('div');
            subDivs.forEach((sub) => {
              const txt = sub.textContent || '';
              sub.removeAttribute('style');
              if (txt.includes('chưa chọn')) {
                sub.classList.add('dcls-user-skip-note');
              } else {
                sub.classList.add('dcls-user-miss-note');
              }
            });
          }
          const bodyDiv = explainBox.children[2];
          if (bodyDiv) {
            bodyDiv.style.color = '';
          }
        }

        cleanTangThuCacWidget(feedbackBox.querySelector('.tang-thu-cac-widget'));
      }
    });

    // 2. Part II Passage Cards & Statement Explanations
    metrics.p2Items.forEach((item) => {
      const card = byId(item.cardId);
      if (!card) return;
      card.dataset.dclsMaxScore = item.isMax ? 'true' : 'false';

      const metaRow = card.querySelector('.question-meta');
      if (metaRow) {
        let pill = metaRow.querySelector('.dcls-q-score-pill');
        if (!pill) {
          pill = document.createElement('span');
          metaRow.appendChild(pill);
        }
        if (item.isMax) {
          pill.className = 'dcls-q-score-pill dcls-q-score-pill--full';
          pill.textContent = `✓ Đạt tối đa: ${item.correctCount}/${item.totalStmts} ý (+${item.earnedPts.toFixed(2)}đ)`;
        } else if (item.correctCount > 0) {
          pill.className = 'dcls-q-score-pill dcls-q-score-pill--partial';
          pill.textContent = `⚡ Chưa tối đa: ${item.correctCount}/${item.totalStmts} ý (+${item.earnedPts.toFixed(2)}/${item.maxPts.toFixed(2)}đ)`;
        } else {
          pill.className = 'dcls-q-score-pill dcls-q-score-pill--zero';
          pill.textContent = `✗ Chưa đúng: 0/${item.totalStmts} ý (0.00/${item.maxPts.toFixed(2)}đ)`;
        }
      }

      // Replace hardcoded #f0fdf4 / #fef2f2 inline backgrounds on statement explanations
      card.querySelectorAll('[id^="feedback-stmt-"] .explain-box').forEach((expEl) => {
        const bg = (expEl.style.background || expEl.style.backgroundColor || '').toLowerCase();
        const isCorrectStmt = bg.includes('f0fdf4') || bg.includes('240, 253, 244');
        expEl.style.background = '';
        expEl.style.borderColor = '';
        expEl.classList.add(isCorrectStmt ? 'dcls-stmt-explain-correct' : 'dcls-stmt-explain-wrong');

        const strongEl = expEl.querySelector('strong');
        if (strongEl) {
          const stText = strongEl.textContent || '';
          strongEl.style.color = '';
          strongEl.classList.add(stText.includes('ĐÚNG') ? 'dcls-stmt-verdict-true' : 'dcls-stmt-verdict-false');
        }
        const spanEl = expEl.querySelector('span');
        if (spanEl) spanEl.style.color = '';
      });

      const p2Feedback = byId(`feedback-p2-${item.index}`);
      if (p2Feedback) {
        cleanTangThuCacWidget(p2Feedback.querySelector('.tang-thu-cac-widget'));
      }
    });
  }

  function cleanTangThuCacWidget(widget) {
    if (!widget) return;
    const titleWrap = widget.querySelector('.widget-title');
    if (titleWrap && titleWrap.children.length > 0) {
      const kicker = titleWrap.children[0];
      if (kicker) {
        kicker.removeAttribute('style');
        kicker.classList.add('dcls-widget-kicker');
      }
      if (titleWrap.children[1]) titleWrap.children[1].style.color = '';
      if (titleWrap.children[2]) titleWrap.children[2].style.color = '';
    }
  }

  // =========================================================================
  // 5. QUICK REVIEW FILTER BAR (« CHỈ HIỆN CÂU LÀM SAI / CHƯA TỐI ĐA ĐIỂM »)
  // =========================================================================
  function ensureReviewFilterBar() {
    const summaryBox = byId('result-summary-box');
    if (!summaryBox || !summaryBox.parentElement) return null;

    let bar = byId('dcls-review-filter-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'dcls-review-filter-bar';
      bar.className = 'dcls-review-filter-bar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Bộ lọc ôn tập nhanh câu làm sai hoặc chưa tối đa điểm');
      bar.style.display = 'none';
      summaryBox.insertAdjacentElement('afterend', bar);
    }

    let perfectBanner = byId('dcls-filter-perfect-banner');
    if (!perfectBanner) {
      perfectBanner = document.createElement('div');
      perfectBanner.id = 'dcls-filter-perfect-banner';
      perfectBanner.className = 'dcls-filter-perfect-banner';
      perfectBanner.style.display = 'none';
      bar.insertAdjacentElement('afterend', perfectBanner);
    }

    return bar;
  }

  function renderReviewFilterBar(metrics) {
    const bar = ensureReviewFilterBar();
    if (!bar) return;

    bar.style.display = 'flex';
    const hasEssays = metrics.p3Items.length > 0;

    bar.innerHTML = `
      <div class="dcls-filter-info">
        <span class="dcls-filter-label">🔍 Rà soát bài thi siêu tốc</span>
        <span class="dcls-filter-summary dcls-tabular" id="dcls-filter-summary-text">
          Đạt tối đa: <strong>${metrics.maxCardCount}</strong> · Cần xem lại: <strong>${metrics.imperfectCardCount}</strong> mục
        </span>
      </div>
      <div class="dcls-filter-controls">
        <button type="button"
                class="dcls-btn-filter-imperfect ${isFilterImperfectOnly ? 'is-active' : ''}"
                id="btn-filter-imperfect"
                aria-pressed="${isFilterImperfectOnly ? 'true' : 'false'}">
          <span>⚡ Chỉ hiện câu làm sai / chưa tối đa điểm</span>
          <span class="dcls-filter-badge" id="dcls-imperfect-count">${metrics.imperfectCardCount}</span>
        </button>
        ${hasEssays ? `<button type="button" class="dcls-btn-jump-roadmap" id="btn-jump-to-essays">✍️ Tới Tự luận HSG</button>` : ''}
        <button type="button" class="dcls-btn-jump-roadmap" id="btn-jump-to-roadmap">📚 Lộ trình Ôn tập</button>
      </div>
    `;

    const btnFilter = byId('btn-filter-imperfect');
    if (btnFilter) {
      btnFilter.addEventListener('click', () => {
        window.toggleThaoTruongImperfectFilter();
      });
    }

    const btnEssays = byId('btn-jump-to-essays');
    if (btnEssays) {
      btnEssays.addEventListener('click', () => {
        const sec = byId('section-essays-wrapper');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const btnRoadmap = byId('btn-jump-to-roadmap');
    if (btnRoadmap) {
      btnRoadmap.addEventListener('click', () => {
        const rm = byId('roadmap-review-box');
        if (rm) rm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    applyImperfectFilterToDom();
  }

  function applyImperfectFilterToDom() {
    const screenExam = byId('screen-exam');
    if (!screenExam) return;

    screenExam.classList.toggle('dcls-filtering-imperfect', isFilterImperfectOnly);

    const btnFilter = byId('btn-filter-imperfect');
    if (btnFilter) {
      btnFilter.setAttribute('aria-pressed', isFilterImperfectOnly ? 'true' : 'false');
      btnFilter.classList.toggle('is-active', isFilterImperfectOnly);
    }

    let visibleP1 = 0;
    let visibleP2 = 0;
    let visibleP3 = 0;

    const p1Container = byId('part1-questions-list');
    if (p1Container) {
      p1Container.querySelectorAll('.question-card').forEach((card) => {
        const shouldHide = isFilterImperfectOnly && card.dataset.dclsMaxScore === 'true';
        card.classList.toggle('dcls-filter-hidden', shouldHide);
        if (!shouldHide) visibleP1 += 1;
      });
    }

    const p2Container = byId('part2-questions-list');
    if (p2Container) {
      p2Container.querySelectorAll('.question-card').forEach((card) => {
        const shouldHide = isFilterImperfectOnly && card.dataset.dclsMaxScore === 'true';
        card.classList.toggle('dcls-filter-hidden', shouldHide);
        if (!shouldHide) visibleP2 += 1;
      });
    }

    const p3Container = byId('part3-questions-list');
    if (p3Container) {
      p3Container.querySelectorAll('.essay-card').forEach((card) => {
        const shouldHide = isFilterImperfectOnly && card.dataset.dclsMaxScore === 'true';
        card.classList.toggle('dcls-filter-hidden', shouldHide);
        if (!shouldHide) visibleP3 += 1;
      });
    }

    // Sync section dividers so empty sections collapse cleanly while filtering
    const secP1 = byId('sec-header-p1');
    if (secP1 && p1Container && p1Container.children.length > 0) {
      secP1.classList.toggle('dcls-filter-hidden', isFilterImperfectOnly && visibleP1 === 0);
    }
    const secP2 = byId('sec-header-p2');
    if (secP2 && p2Container && p2Container.children.length > 0) {
      secP2.classList.toggle('dcls-filter-hidden', isFilterImperfectOnly && visibleP2 === 0);
    }
    const secP3 = byId('sec-header-p3');
    if (secP3 && p3Container && p3Container.children.length > 0) {
      secP3.classList.toggle('dcls-filter-hidden', isFilterImperfectOnly && visibleP3 === 0);
    }

    // Show celebratory empty-state banner if 0 imperfect cards remain
    const perfectBanner = byId('dcls-filter-perfect-banner');
    if (perfectBanner) {
      const totalVisible = visibleP1 + visibleP2 + visibleP3;
      if (isFilterImperfectOnly && totalVisible === 0) {
        perfectBanner.style.display = 'flex';
        perfectBanner.innerHTML = `
          <div>
            <h4>🌟 Tuyệt đỉnh! Không có câu làm sai hoặc chưa tối đa điểm</h4>
            <p>Toàn bộ các câu hỏi trong bài thi đã đạt điểm tối đa 100%. Bạn có thể bật lại danh sách đầy đủ để xem lại lời giải chi tiết.</p>
          </div>
          <button type="button" class="dcls-btn-filter-imperfect" id="btn-reset-perfect-filter">
            📋 Hiện lại toàn bộ đề thi
          </button>
        `;
        const resetBtn = byId('btn-reset-perfect-filter');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            window.toggleThaoTruongImperfectFilter(false);
          });
        }
      } else {
        perfectBanner.style.display = 'none';
      }
    }
  }

  window.toggleThaoTruongImperfectFilter = function (forceState) {
    isFilterImperfectOnly = typeof forceState === 'boolean' ? forceState : !isFilterImperfectOnly;
    applyImperfectFilterToDom();
  };

  function resetReviewEnhancementsForNewExam() {
    isFilterImperfectOnly = false;
    lastEnhancedSubmissionSig = '';

    const screenExam = byId('screen-exam');
    if (screenExam) {
      screenExam.classList.remove('dcls-filtering-imperfect');
      screenExam.querySelectorAll('.dcls-filter-hidden').forEach((el) => {
        el.classList.remove('dcls-filter-hidden');
      });
    }

    const bar = byId('dcls-review-filter-bar');
    if (bar) bar.style.display = 'none';

    const perfectBanner = byId('dcls-filter-perfect-banner');
    if (perfectBanner) perfectBanner.style.display = 'none';
  }

  // =========================================================================
  // 6. OLYMPIAD ESSAYS & MARKING RUBRIC (#section-essays-wrapper) — T0561–T0564
  // =========================================================================
  function upgradePart3EssaysPreSubmit() {
    const exam = getActiveExam();
    const essaysList = getEssaysFromExam(exam);
    if (essaysList.length === 0) return;

    essaysList.forEach((essay, i) => {
      const card = byId(`q-card-p3-${i}`);
      if (!card) return;

      // 1. Fix `essay.question` fallback if `.question-stem` rendered "undefined"
      const stemEl = card.querySelector('.question-stem');
      const rawPrompt = essay.q || essay.question || '';
      if (stemEl && rawPrompt) {
        const curText = (stemEl.textContent || '').trim();
        if (!curText || curText === 'undefined') {
          stemEl.textContent = rawPrompt;
        }
      }

      // 2. Upgrade .question-meta to HSG Olympiad Header
      const metaEl = card.querySelector('.question-meta');
      if (metaEl && !metaEl.dataset.dclsEssayUpgraded) {
        metaEl.dataset.dclsEssayUpgraded = 'true';
        const ptsLabel = essay.points || 'Tự luận chuyên sâu HSG';
        const topicSuffix = essay.topic ? ` · ${essay.topic}` : '';
        metaEl.innerHTML = `
          <span class="dcls-essay-badge-code">📜 Câu Tự Luận ${String(i + 1).padStart(2, '0')}${escapeSafeHtml(topicSuffix)}</span>
          <span class="dcls-essay-points-chip dcls-tabular">${escapeSafeHtml(ptsLabel)}</span>
        `;
      }

      // 3. Add live word & character counter below textarea
      const textarea = byId(`essay-input-${i}`);
      if (textarea && !card.querySelector('.dcls-essay-editor-footer')) {
        const footer = document.createElement('div');
        footer.className = 'dcls-essay-editor-footer';
        footer.innerHTML = `
          <span>💡 Trình bày rõ luận điểm (a, b, c...), mốc thời gian và ý nghĩa lịch sử để tối ưu điểm chuẩn HSG.</span>
          <span class="dcls-essay-word-count" id="dcls-essay-wc-${i}">0 từ · 0 ký tự</span>
        `;
        textarea.insertAdjacentElement('afterend', footer);

        const updateCounter = () => {
          const val = textarea.value || '';
          const wcEl = byId(`dcls-essay-wc-${i}`);
          if (wcEl) {
            wcEl.textContent = `${countWords(val)} từ · ${val.length} ký tự`;
          }
        };
        textarea.addEventListener('input', updateCounter);
        updateCounter();
      }
    });
  }

  function parseGuideIntoRubricSections(rawGuide) {
    if (!rawGuide) return [];

    // Strip simple HTML tags safely after converting <br> and </p> to newlines
    const normalized = String(rawGuide)
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\r\n/g, '\n');

    const rawLines = normalized
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const sections = [];
    const headingRegex = /^(?:([a-dA-D])\)|([IVX]+)\.|(\d+)[\.\)]|(Mở rộng vấn đề|Khái quát|Bối cảnh|Hoàn cảnh|Nội dung|Ý nghĩa|Bài học|Nhận xét|Đánh giá)\b)\s*(.*)$/i;
    const ptsRegex = /\((\d+(?:[.,]\d+)?\s*(?:điểm|đ))\)|(\d+(?:[.,]\d+)?\s*(?:điểm|đ))$/i;

    let currentSection = null;

    rawLines.forEach((line) => {
      const headingMatch = line.match(headingRegex);
      const isBullet = /^[-–+•*]\s*/.test(line);

      if (headingMatch && !isBullet) {
        // Split inline " - " bullet inside heading if present
        let titleText = line;
        const inlineBullets = [];

        const splitDash = line.split(/\s+-\s+/);
        if (splitDash.length > 1 && splitDash[0].length < 95) {
          titleText = splitDash[0].trim();
          for (let k = 1; k < splitDash.length; k++) {
            if (splitDash[k].trim()) inlineBullets.push(splitDash[k].trim());
          }
        }

        let ptsLabel = '';
        const ptsMatch = titleText.match(ptsRegex);
        if (ptsMatch) {
          ptsLabel = (ptsMatch[1] || ptsMatch[2] || '').trim();
        }

        currentSection = {
          title: titleText,
          points: ptsLabel,
          bullets: inlineBullets
        };
        sections.push(currentSection);
      } else {
        if (!currentSection) {
          currentSection = {
            title: 'Luận điểm trọng tâm cần đạt',
            points: '',
            bullets: []
          };
          sections.push(currentSection);
        }
        // Further split dense " - " sentences into readable sub-points
        const parts = line.replace(/^[-–+•*]\s*/, '').split(/\s+-\s+/);
        parts.forEach((part) => {
          const cleaned = part.replace(/^\+\s*/, '').trim();
          if (cleaned) currentSection.bullets.push(cleaned);
        });
      }
    });

    return sections;
  }

  function upgradePart3EssaysPostSubmit() {
    const exam = getActiveExam();
    const essaysList = getEssaysFromExam(exam);
    const ansP3 = getAnswersP3();
    if (essaysList.length === 0) return;

    upgradePart3EssaysPreSubmit();

    essaysList.forEach((essay, i) => {
      const card = byId(`q-card-p3-${i}`);
      const guideContainer = byId(`essay-guide-${i}`);
      if (!card || !guideContainer) return;

      const userText = (ansP3[i] || '').trim();
      card.dataset.dclsMaxScore = 'false';

      const guideBox = guideContainer.querySelector('.essay-guide-box');
      if (!guideBox || guideBox.dataset.dclsRubricUpgraded === 'true') return;

      // Remove broken inline #fdfaf3 light background
      guideBox.removeAttribute('style');
      guideBox.dataset.dclsRubricUpgraded = 'true';

      const rawGuide = essay.guide || essay.answer || essay.explain ||
        'Đối chiếu các luận điểm lịch sử trọng tâm trong SGK và tài liệu bồi dưỡng Học sinh giỏi.';
      const sections = parseGuideIntoRubricSections(rawGuide);

      const sectionsHtml = sections.map((sec, sIdx) => {
        const bulletsHtml = sec.bullets.length > 0
          ? `<ul class="dcls-rubric-points-ul">${sec.bullets.map((b) => `<li>${escapeSafeHtml(b)}</li>`).join('')}</ul>`
          : '';

        return `
          <div class="dcls-rubric-section" id="dcls-rubric-sec-${i}-${sIdx}">
            <div class="dcls-rubric-sec-top">
              <label class="dcls-rubric-check-label">
                <input type="checkbox"
                       class="dcls-rubric-checkbox"
                       data-essay-idx="${i}"
                       data-sec-idx="${sIdx}" />
                <span>${escapeSafeHtml(sec.title)}</span>
              </label>
              ${sec.points ? `<span class="dcls-rubric-pts">${escapeSafeHtml(sec.points)}</span>` : ''}
            </div>
            ${bulletsHtml}
          </div>
        `;
      }).join('');

      const hasDeepDive = essay.full_guide &&
        String(essay.full_guide).trim().length > String(rawGuide).trim().length + 40;

      const deepDiveHtml = hasDeepDive
        ? `
          <details class="dcls-hsg-deep-dive">
            <summary>
              <span>📜 Xem thêm Phân tích Chuyên sâu & Dẫn chứng Mở rộng (Tài liệu HSG)</span>
              <span aria-hidden="true">▾</span>
            </summary>
            <div class="dcls-hsg-deep-dive-body">${escapeSafeHtml(essay.full_guide)}</div>
          </details>
        `
        : '';

      const studyLinkHtml = essay.tangThuCacLink
        ? `
          <div style="margin-top: 14px; display: flex; justify-content: flex-end;">
            <a href="${escapeSafeHtml(essay.tangThuCacLink)}" target="_blank" class="roadmap-link-btn">
              📖 Mở chuyên đề liên quan tại Tàng Thư Các ➔
            </a>
          </div>
        `
        : '';

      guideBox.innerHTML = `
        <div class="dcls-rubric-header">
          <div class="dcls-rubric-heading">
            <span aria-hidden="true">⚖️</span>
            <span>Biểu Điểm & Hướng Dẫn Chấm Chuẩn Bồi Dưỡng Học Sinh Giỏi</span>
          </div>
          <span class="dcls-rubric-selfcheck-stat dcls-tabular" id="dcls-rubric-stat-${i}">
            Tự đối chiếu: 0/${sections.length} luận điểm
          </span>
        </div>
        <div class="dcls-rubric-list">
          ${sectionsHtml}
        </div>
        ${deepDiveHtml}
        ${studyLinkHtml}
      `;

      // Bind interactive rubric self-check checkboxes
      const checkboxes = guideBox.querySelectorAll('.dcls-rubric-checkbox');
      checkboxes.forEach((cb) => {
        cb.addEventListener('change', () => {
          const secIdx = cb.getAttribute('data-sec-idx');
          const secEl = byId(`dcls-rubric-sec-${i}-${secIdx}`);
          if (secEl) secEl.classList.toggle('is-checked', cb.checked);

          let checkedCount = 0;
          checkboxes.forEach((box) => {
            if (box.checked) checkedCount += 1;
          });

          const statEl = byId(`dcls-rubric-stat-${i}`);
          if (statEl) {
            statEl.textContent = `Tự đối chiếu: ${checkedCount}/${sections.length} luận điểm`;
          }

          const allChecked = sections.length > 0 && checkedCount === sections.length;
          card.dataset.dclsRubricAllChecked = allChecked ? 'true' : 'false';
          card.dataset.dclsMaxScore = (userText.length > 0 && allChecked) ? 'true' : 'false';

          // Refresh filter counter badge dynamically
          const updated = analyzeExamResults();
          const badgeEl = byId('dcls-imperfect-count');
          if (badgeEl) badgeEl.textContent = String(updated.imperfectCardCount);
          const sumEl = byId('dcls-filter-summary-text');
          if (sumEl) {
            sumEl.innerHTML = `Đạt tối đa: <strong>${updated.maxCardCount}</strong> · Cần xem lại: <strong>${updated.imperfectCardCount}</strong> mục`;
          }
          if (isFilterImperfectOnly) applyImperfectFilterToDom();
        });
      });
    });
  }

  // =========================================================================
  // 7. ACADEMIC DIAGNOSTIC & STUDY ROADMAP (#roadmap-review-box) — T0565–T0567
  // =========================================================================
  function upgradeAcademicRoadmap(metrics) {
    const roadmapBox = byId('roadmap-review-box');
    const itemsList = byId('roadmap-items-list');
    if (!roadmapBox || !itemsList || !metrics.exam) return;

    const exam = metrics.exam;
    const mapping = getLessonMapping();
    const fallbackGrade = exam.grade || 12;
    const baseLesson = mapping[exam.id] || {
      title: exam.topic || exam.title || 'Chuyên đề Lịch sử trọng tâm',
      grade: fallbackGrade,
      topic: `Lịch sử Khối ${fallbackGrade}`
    };

    const wrongP1 = metrics.p1Items.filter((x) => !x.isMax);
    const wrongP2 = metrics.p2Items.filter((x) => !x.isMax);
    const hasErrors = wrongP1.length > 0 || wrongP2.length > 0;

    // 1. Inject or update Diagnostic KPI Strip above #roadmap-items-list
    let diagStrip = roadmapBox.querySelector('.dcls-roadmap-diagnostics');
    if (!diagStrip) {
      diagStrip = document.createElement('div');
      diagStrip.className = 'dcls-roadmap-diagnostics';
      itemsList.insertAdjacentElement('beforebegin', diagStrip);
    }

    let methodAdvice = 'Đọc mở rộng tư liệu chuyên sâu & thử sức đề nâng cao HSG';
    if (wrongP1.length > 0 && wrongP2.length > 0) {
      methodAdvice = 'Ôn chắc khái niệm SGK kết hợp gạch chân từ khóa tư liệu Đúng/Sai';
    } else if (wrongP2.length > 0) {
      methodAdvice = 'Luyện kỹ năng bóc tách mệnh đề bẫy trong đoạn tư liệu gốc';
    } else if (wrongP1.length > 0) {
      methodAdvice = 'Hệ thống hóa mốc sự kiện & từ khóa nhận biết bằng Sơ đồ tư duy';
    }

    diagStrip.innerHTML = `
      <div class="dcls-roadmap-diag-card">
        <span class="dcls-roadmap-diag-label">Tỷ lệ nắm vững kiến thức</span>
        <span class="dcls-roadmap-stat-val">${metrics.accuracyPct}% (${metrics.correctUnits}/${metrics.totalUnits} ý)</span>
      </div>
      <div class="dcls-roadmap-diag-card">
        <span class="dcls-roadmap-diag-label">Mục cần củng cố ngay</span>
        <span class="dcls-roadmap-stat-val">
          ${hasErrors ? `${wrongP1.length} câu TN · ${wrongP2.length} đoạn tư liệu` : '0 lỗi sai · Hoàn hảo'}
        </span>
      </div>
      <div class="dcls-roadmap-diag-card">
        <span class="dcls-roadmap-diag-label">Phác đồ bồi dưỡng khuyến nghị</span>
        <span class="dcls-roadmap-stat-val" style="font-size: 0.85rem; font-weight: 700;">${escapeSafeHtml(methodAdvice)}</span>
      </div>
    `;

    // 2. Build interactive question jump chips (max 14 chips for clean layout)
    const errorTargets = [
      ...wrongP1.map((x) => ({ cardId: x.cardId, label: x.label })),
      ...wrongP2.map((x) => ({ cardId: x.cardId, label: `${x.label} (${x.correctCount}/${x.totalStmts} ý)` }))
    ];

    const chipsHtml = errorTargets.length > 0
      ? `
        <div class="dcls-roadmap-q-chips">
          ${errorTargets.slice(0, 14).map((t) => `
            <button type="button" class="dcls-roadmap-q-chip" data-jump-card="${escapeSafeHtml(t.cardId)}">
              ⤴ Xem ${escapeSafeHtml(t.label)}
            </button>
          `).join('')}
          ${errorTargets.length > 14 ? `<span class="dcls-roadmap-q-chip" style="cursor:default;">+${errorTargets.length - 14} câu khác</span>` : ''}
        </div>
      `
      : '';

    const primaryUrl = `tang-thu-cac.html?grade=${encodeURIComponent(baseLesson.grade)}&lesson=${encodeURIComponent(baseLesson.title)}`;

    const cardsHtml = [];
    cardsHtml.push(`
      <div class="roadmap-item">
        <div class="roadmap-item-info">
          <div class="dcls-roadmap-idx-row">
            <span class="dcls-roadmap-idx">CHUYÊN ĐỀ 01</span>
            <span class="dcls-roadmap-priority ${hasErrors ? 'dcls-roadmap-priority--high' : 'dcls-roadmap-priority--mastered'}">
              ${hasErrors ? '⚡ Ưu tiên củng cố trọng tâm' : '🌟 Đã làm chủ 100% chuyên đề'}
            </span>
          </div>
          <h4>${escapeSafeHtml(baseLesson.title)}</h4>
          <p>
            ${hasErrors
              ? `Tập trung rà soát ${wrongP1.length + wrongP2.length} câu/đoạn chưa đạt điểm tối đa bên trên, đối chiếu dẫn chứng lịch sử rồi mở Tàng Thư Các để hệ thống lại mạch sự kiện.`
              : `Bạn đã chinh phục trọn vẹn các câu hỏi thuộc chuyên đề này. Hãy mở Tàng Thư Các để ôn sâu thêm Flashcard và câu hỏi phản biện nâng cao.`}
          </p>
          <div style="font-size: 0.76rem; color: var(--dcls-res-text-muted); margin-top: 5px;">
            📌 Giai đoạn: ${escapeSafeHtml(baseLesson.topic)} · Khối ${escapeSafeHtml(baseLesson.grade)}
          </div>
          ${chipsHtml}
        </div>
        <a href="${primaryUrl}" target="_blank" class="roadmap-link-btn">
          📖 ${hasErrors ? 'Ôn chuyên đề tại Tàng Thư Các ➔' : 'Mở rộng tại Tàng Thư Các ➔'}
        </a>
      </div>
    `);

    // Also surface distinct HSG Essay Topics if present (e.g. de-38)
    const seenTopics = new Set([String(baseLesson.title).toLowerCase()]);
    let idxCounter = 2;
    metrics.p3Items.forEach((p3) => {
      const es = p3.essay || {};
      if (es.topic && !seenTopics.has(String(es.topic).toLowerCase())) {
        seenTopics.add(String(es.topic).toLowerCase());
        const linkHref = es.tangThuCacLink ||
          `tang-thu-cac.html?grade=${encodeURIComponent(baseLesson.grade)}&lesson=${encodeURIComponent(es.topic)}`;
        cardsHtml.push(`
          <div class="roadmap-item">
            <div class="roadmap-item-info">
              <div class="dcls-roadmap-idx-row">
                <span class="dcls-roadmap-idx">CHUYÊN ĐỀ ${String(idxCounter).padStart(2, '0')}</span>
                <span class="dcls-roadmap-priority dcls-roadmap-priority--mastered">📜 Bồi dưỡng Tự luận HSG</span>
              </div>
              <h4>${escapeSafeHtml(es.topic)}</h4>
              <p>Đối chiếu lập luận tự luận chuyên sâu, cấu trúc triển khai luận điểm và tư liệu tham khảo chuẩn kỳ thi Học sinh giỏi.</p>
            </div>
            <a href="${escapeSafeHtml(linkHref)}" target="_blank" class="roadmap-link-btn">
              📖 Đọc tài liệu chuyên sâu ➔
            </a>
          </div>
        `);
        idxCounter += 1;
      }
    });

    itemsList.innerHTML = cardsHtml.join('');

    // Attach smooth-scroll jump handlers on chips
    itemsList.querySelectorAll('[data-jump-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-jump-card');
        const targetEl = byId(targetId);
        if (!targetEl) return;

        if (targetEl.classList.contains('dcls-filter-hidden')) {
          window.toggleThaoTruongImperfectFilter(false);
        }

        if (typeof window.scrollToQuestion === 'function') {
          window.scrollToQuestion(targetId);
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        if (typeof window.highlightQuestionCard === 'function') {
          window.highlightQuestionCard(targetId);
        }
      });
    });
  }

  // =========================================================================
  // 8. ORCHESTRATION PIPELINE & NON-INTRUSIVE HOOKS / OBSERVERS
  // =========================================================================
  function runPostSubmitEnhancements(forceRun) {
    if (!getIsSubmitted()) return;

    const resBox = byId('result-summary-box');
    if (!resBox || resBox.style.display === 'none') return;

    const exam = getActiveExam();
    const scoreText = (byId('res-score') && byId('res-score').textContent) || '';
    const sig = `${exam ? exam.id : 'dom'}::${scoreText}::${(byId('part1-questions-list') || {}).childElementCount || 0}`;
    if (!forceRun && sig === lastEnhancedSubmissionSig) return;
    lastEnhancedSubmissionSig = sig;

    isFilterImperfectOnly = false;
    upgradePart3EssaysPostSubmit();

    const metrics = analyzeExamResults();
    upgradeExecutiveScorecard(metrics);
    upgradeQuestionCardsAndExplanations(metrics);
    renderReviewFilterBar(metrics);
    upgradeAcademicRoadmap(metrics);
  }

  function wrapGlobalFunction(fnName, afterCallback, beforeCallback) {
    const orig = window[fnName];
    if (typeof orig !== 'function' || orig._dclsA27Wrapped) return false;

    const wrapped = function () {
      if (typeof beforeCallback === 'function') {
        try { beforeCallback.apply(this, arguments); } catch (e) {
          console.warn(`[A27 Thao Trường] Lỗi tiền xử lý ${fnName}:`, e);
        }
      }
      const result = orig.apply(this, arguments);
      if (typeof afterCallback === 'function') {
        try { afterCallback.apply(this, arguments); } catch (e) {
          console.warn(`[A27 Thao Trường] Lỗi hậu xử lý ${fnName}:`, e);
        }
      }
      return result;
    };
    wrapped._dclsA27Wrapped = true;
    window[fnName] = wrapped;
    return true;
  }

  function installHooksAndObservers() {
    if (!hooksInstalled) {
      const hookedStart = wrapGlobalFunction('startExam', () => {
        upgradePart3EssaysPreSubmit();
      }, () => {
        resetReviewEnhancementsForNewExam();
      });

      wrapGlobalFunction('startMistakesPracticeExam', () => {
        upgradePart3EssaysPreSubmit();
      }, () => {
        resetReviewEnhancementsForNewExam();
      });

      wrapGlobalFunction('renderPart3Continuous', () => {
        upgradePart3EssaysPreSubmit();
      });

      wrapGlobalFunction('executeSubmitExamCore', () => {
        runPostSubmitEnhancements(true);
      });

      if (hookedStart) hooksInstalled = true;
    }

    if (!observersInstalled && typeof MutationObserver !== 'undefined') {
      const resBox = byId('result-summary-box');
      if (resBox) {
        const resObserver = new MutationObserver(() => {
          if (resBox.style.display !== 'none' && getIsSubmitted()) {
            requestAnimationFrame(() => runPostSubmitEnhancements(false));
          } else if (resBox.style.display === 'none') {
            resetReviewEnhancementsForNewExam();
          }
        });
        resObserver.observe(resBox, { attributes: true, attributeFilter: ['style'] });
        observersInstalled = true;
      }

      const p3ListEl = byId('part3-questions-list');
      if (p3ListEl) {
        const p3Observer = new MutationObserver(() => {
          if (!getIsSubmitted()) upgradePart3EssaysPreSubmit();
        });
        p3Observer.observe(p3ListEl, { childList: true });
      }
    }

    // Handle case where page already rendered essays or results prior to script init
    upgradePart3EssaysPreSubmit();
    if (getIsSubmitted()) {
      runPostSubmitEnhancements(true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installHooksAndObservers);
  } else {
    installHooksAndObservers();
  }
  window.addEventListener('load', installHooksAndObservers);

  // Public integration API for LEAD-03 & automated verification
  window.DclsThaoTruongResults = Object.freeze({
    agentId: 'A27',
    taskRange: 'T0547-T0567',
    toggleImperfectFilter: function (forceState) {
      return window.toggleThaoTruongImperfectFilter(forceState);
    },
    isFilteringImperfect: function () {
      return isFilterImperfectOnly;
    },
    refreshResults: function () {
      runPostSubmitEnhancements(true);
    },
    resetResults: resetReviewEnhancementsForNewExam,
    upgradeEssays: upgradePart3EssaysPreSubmit
  });
})();
