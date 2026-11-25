/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI DESIGN SYSTEM
   File:        ui-pages/thao-truong-bangvang.js
   Agent:       A30 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
   Division:    Mục Chính 3 — Quản lý bởi Tổng Công Trình Sư LEAD-03
   Task Range:  T0610–T0624 (thuộc dải T0610–T0630)
   Description: Bộ điều khiển nâng cấp Sảnh Bảng Vàng & Khung Soi Thẻ 3D:
                1. Đài Phong Thần Top 3 Podium (Tam Khôi Chiến Tích & Danh Tướng).
                2. Chuẩn hóa thẻ .historical-card tỷ lệ vàng, hỗ trợ bàn phím & ARIA
                   cùng tương phản hoàn hảo cho cả Sơn Mài Tối và Trúc Thư Sáng.
                3. Hiệu ứng nghiêng ánh kim 3D Holographic Gold Foil mượt mà 60fps
                   theo chuột trên #card-inspect-overlay (@media (hover: hover)).
                Bảo toàn 100% ID, hàm toàn cục và dữ liệu khảo thí gốc.
   ========================================================================== */

(function (global) {
  'use strict';

  if (!global || !global.document) {
    return;
  }

  if (global.__DCLS_BANGVANG_BOOTSTRAPPED__) {
    return;
  }
  global.__DCLS_BANGVANG_BOOTSTRAPPED__ = true;

  const doc = global.document;

  const ANALYTICS_HISTORY_FALLBACK_KEY = 'dcls_exam_history_v1';
  const UNLOCKED_CARDS_FALLBACK_KEY = 'dcls_unlocked_character_cards_v1';

  const PRESTIGE_HERO_ORDER = [
    'tran-hung-dao',
    'quang-trung',
    'vo-nguyen-giap',
    'ly-thai-to',
    'ngo-quyen',
    'le-loi',
    'ho-chi-minh',
    'ly-thuong-kiet',
    'hai-ba-trung',
    'ba-trieu',
    'nguyen-trai',
    'dinh-bo-linh'
  ];

  const PODIUM_RANKS = [
    {
      rank: 1,
      roman: 'I',
      crown: '👑',
      kickerScore: 'Đệ Nhất Giáp · Trạng Nguyên',
      kickerHero: 'Trấn Quốc Đệ Nhất Danh Tướng',
      pedestalTag: 'Đài Hoàng Kim'
    },
    {
      rank: 2,
      roman: 'II',
      crown: '🥈',
      kickerScore: 'Đệ Nhị Giáp · Bảng Nhãn',
      kickerHero: 'Hộ Quốc Đệ Nhị Danh Tướng',
      pedestalTag: 'Đài Bạch Ngọc'
    },
    {
      rank: 3,
      roman: 'III',
      crown: '🥉',
      kickerScore: 'Đệ Tam Giáp · Thám Hoa',
      kickerHero: 'Khai Sơn Đệ Tam Danh Tướng',
      pedestalTag: 'Đài Đồng Cổ'
    }
  ];

  let activePodiumMode = null; // 'scores' | 'heroes'
  let lastTriggerBeforeBangVang = null;
  let lastTriggerBeforeInspect = null;
  let functionsWrapped = false;

  /* ------------------------------------------------------------------------
     1. TRUY XUẤT DỮ LIỆU AN TOÀN TỪ HỆ THỐNG THAO TRƯỜNG (KHÔNG ĐỘC ĐOÁN)
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCardsData() {
    try {
      if (typeof HISTORICAL_CARDS_DATA !== 'undefined' && Array.isArray(HISTORICAL_CARDS_DATA)) {
        return HISTORICAL_CARDS_DATA;
      }
    } catch (_) {}
    return Array.isArray(global.HISTORICAL_CARDS_DATA) ? global.HISTORICAL_CARDS_DATA : [];
  }

  function getCardSetsData() {
    try {
      if (typeof HISTORICAL_CARD_SETS !== 'undefined' && Array.isArray(HISTORICAL_CARD_SETS)) {
        return HISTORICAL_CARD_SETS;
      }
    } catch (_) {}
    return Array.isArray(global.HISTORICAL_CARD_SETS) ? global.HISTORICAL_CARD_SETS : [];
  }

  function getUnlockedIdsSafe() {
    if (typeof global.getUnlockedCardsList === 'function') {
      try {
        const list = global.getUnlockedCardsList();
        if (Array.isArray(list)) return list;
      } catch (_) {}
    }
    try {
      const raw = global.localStorage.getItem(UNLOCKED_CARDS_FALLBACK_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function getExamHistorySafe() {
    if (typeof global.getExamHistoryList === 'function') {
      try {
        const list = global.getExamHistoryList();
        if (Array.isArray(list)) return list;
      } catch (_) {}
    }
    try {
      const raw = global.localStorage.getItem(ANALYTICS_HISTORY_FALLBACK_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function getScholarDisplayName() {
    try {
      if (global.currentUser && global.currentUser.displayName) {
        return global.currentUser.displayName;
      }
      const accName = doc.querySelector('[data-account-profile-name]');
      if (accName && accName.textContent && !/Chưa đăng nhập|Tài khoản/i.test(accName.textContent)) {
        return accName.textContent.trim();
      }
      const stored =
        global.localStorage.getItem('tenNguoiDung') ||
        global.localStorage.getItem('dcls_user_name');
      if (stored && stored.trim()) return stored.trim();
    } catch (_) {}
    return 'Học Giả Sử Việt';
  }

  function formatShortDate(ts) {
    if (!ts) return 'Gần đây';
    try {
      const d = new Date(ts);
      if (Number.isNaN(d.getTime())) return 'Gần đây';
      return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (_) {
      return 'Gần đây';
    }
  }

  /* ------------------------------------------------------------------------
     2. CHUẨN HÓA CẤU TRÚC TĨNH & TƯƠNG PHẢN SÁNG/TỐI CHO MODAL BẢNG VÀNG
     ------------------------------------------------------------------------ */
  function normalizeStaticModalMarkup() {
    const bvOverlay = doc.getElementById('bang-vang-modal-overlay');
    if (bvOverlay) {
      const modalBox = bvOverlay.querySelector('.bang-vang-modal');
      const heading = bvOverlay.querySelector('.bang-vang-title h2');
      if (heading && !heading.id) {
        heading.id = 'bv-modal-heading';
      }
      if (modalBox) {
        modalBox.setAttribute('role', 'dialog');
        modalBox.setAttribute('aria-modal', 'true');
        if (heading) {
          modalBox.setAttribute('aria-labelledby', heading.id);
        }
      }

      const subtitle = bvOverlay.querySelector('.bang-vang-title h2 + div');
      if (subtitle) {
        subtitle.classList.add('bv-subtitle');
        subtitle.style.removeProperty('color');
      }

      const setsContainer = doc.getElementById('bv-sets-container');
      if (setsContainer && setsContainer.previousElementSibling) {
        setsContainer.previousElementSibling.classList.add('bv-section-label');
        setsContainer.previousElementSibling.style.removeProperty('color');
      }

      const filterCount = doc.getElementById('bv-filter-count');
      if (filterCount && filterCount.parentElement) {
        const filterHeading = filterCount.parentElement;
        filterHeading.classList.add('bv-filter-heading');
        filterHeading.style.removeProperty('color');
        if (filterHeading.parentElement) {
          filterHeading.parentElement.classList.add('bv-filter-bar');
          filterHeading.parentElement.style.removeProperty('border-top');
        }
      }

      const bodyChildren = bvOverlay.querySelectorAll('.bang-vang-body > div');
      const lastBlock = bodyChildren[bodyChildren.length - 1];
      if (lastBlock && lastBlock.id !== 'bv-cards-grid' && /Quy chuẩn tư liệu/i.test(lastBlock.textContent || '')) {
        lastBlock.classList.add('bv-legal-note');
        lastBlock.style.removeProperty('color');
        lastBlock.style.removeProperty('border-top');
      }
    }

    const inspectContainer = doc.getElementById('card-inspect-container');
    if (inspectContainer) {
      inspectContainer.setAttribute('role', 'dialog');
      inspectContainer.setAttribute('aria-modal', 'true');
      inspectContainer.setAttribute('aria-label', 'Chi tiết thẻ nhân vật lịch sử');
    }
  }

  /* ------------------------------------------------------------------------
     3. ĐÀI PHONG THẦN — TOP 3 PODIUM (TAM KHÔI CHIẾN TÍCH & DANH TƯỚNG)
     ------------------------------------------------------------------------ */
  function getTop3ExamRecords() {
    const history = getExamHistorySafe();
    if (!history.length) return [];

    const valid = history.filter(item => item && typeof item.score === 'number' && !Number.isNaN(item.score));
    valid.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const accA = (a.p1Correct || 0) + (a.p2Correct || 0);
      const accB = (b.p1Correct || 0) + (b.p2Correct || 0);
      if (accB !== accA) return accB - accA;
      return (b.timestamp || 0) - (a.timestamp || 0);
    });

    return valid.slice(0, 3);
  }

  function getTop3ShowcaseHeroes() {
    const cards = getCardsData();
    if (!cards.length) return [];
    const unlockedIds = getUnlockedIdsSafe();

    const ordered = cards.slice().sort((a, b) => {
      const aUnlocked = unlockedIds.includes(a.id) ? 1 : 0;
      const bUnlocked = unlockedIds.includes(b.id) ? 1 : 0;
      if (bUnlocked !== aUnlocked) return bUnlocked - aUnlocked;
      const idxA = PRESTIGE_HERO_ORDER.indexOf(a.id);
      const idxB = PRESTIGE_HERO_ORDER.indexOf(b.id);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

    return ordered.slice(0, 3);
  }

  function ensurePodiumContainer() {
    let section = doc.getElementById('bv-podium-section');
    if (section) return section;

    const bvBody = doc.querySelector('#bang-vang-modal-overlay .bang-vang-body');
    if (!bvBody) return null;

    section = doc.createElement('section');
    section.id = 'bv-podium-section';
    section.className = 'bv-podium-section';
    section.setAttribute('aria-labelledby', 'bv-podium-heading');

    const heroCard = bvBody.querySelector('.collection-hero-card');
    if (heroCard && heroCard.nextSibling) {
      bvBody.insertBefore(section, heroCard.nextSibling);
    } else {
      bvBody.prepend(section);
    }

    section.addEventListener('click', handlePodiumInteraction);
    section.addEventListener('keydown', handlePodiumKeydown);
    return section;
  }

  function renderPodiumSection() {
    const section = ensurePodiumContainer();
    if (!section) return;

    const topScores = getTop3ExamRecords();
    const topHeroes = getTop3ShowcaseHeroes();
    const unlockedIds = getUnlockedIdsSafe();
    const scholarName = getScholarDisplayName();

    if (!activePodiumMode) {
      activePodiumMode = topScores.length === 0 && unlockedIds.length > 0 ? 'heroes' : 'scores';
    }

    const isScoresMode = activePodiumMode === 'scores';

    const slotsHtml = PODIUM_RANKS.map((meta, idx) => {
      if (isScoresMode) {
        const rec = topScores[idx];
        if (!rec) {
          return `
            <div class="bv-podium-slot bv-podium-slot--rank-${meta.rank}">
              <div class="bv-podium-card">
                <span class="bv-podium-crown" aria-hidden="true">${meta.crown}</span>
                <div class="bv-podium-avatar-wrap">
                  <div class="bv-podium-avatar-emblem">—</div>
                </div>
                <span class="bv-podium-kicker">${escapeHtml(meta.kickerScore)}</span>
                <h4 class="bv-podium-name">Bia Vàng Đang Chờ Khắc Tên</h4>
                <div class="bv-podium-score">— / 10</div>
                <div class="bv-podium-meta">Hoàn thành đề khảo thí để chiếm lĩnh ngôi vị</div>
              </div>
              <div class="bv-podium-pedestal">
                <span class="bv-podium-rank-roman">HẠNG ${meta.roman}</span>
                <span class="bv-podium-pedestal-tag">${escapeHtml(meta.pedestalTag)}</span>
              </div>
            </div>
          `;
        }

        const scoreStr = rec.score.toFixed(1);
        const certNote = rec.score >= 9.0 ? ' · 📜 Đạt chuẩn Chiếu Chỉ' : '';
        return `
          <div class="bv-podium-slot bv-podium-slot--rank-${meta.rank}">
            <div class="bv-podium-card">
              <span class="bv-podium-crown" aria-hidden="true">${meta.crown}</span>
              <div class="bv-podium-avatar-wrap">
                <div class="bv-podium-avatar-emblem">${escapeHtml(scoreStr)}</div>
              </div>
              <span class="bv-podium-kicker">${escapeHtml(meta.kickerScore)}</span>
              <h4 class="bv-podium-name" title="${escapeHtml(rec.examTitle || 'Đề Khảo Thí')}">${escapeHtml(rec.examTitle || 'Đề Khảo Thí')}</h4>
              <div class="bv-podium-score">${escapeHtml(scoreStr)} / 10.0</div>
              <div class="bv-podium-meta">${escapeHtml(scholarName)} · Khối ${escapeHtml(rec.grade || 12)} · ${escapeHtml(formatShortDate(rec.timestamp))}${certNote}</div>
            </div>
            <div class="bv-podium-pedestal">
              <span class="bv-podium-rank-roman">HẠNG ${meta.roman}</span>
              <span class="bv-podium-pedestal-tag">${escapeHtml(meta.pedestalTag)}</span>
            </div>
          </div>
        `;
      }

      // Chế độ Tam Tuyệt Danh Tướng
      const hero = topHeroes[idx];
      if (!hero) return '';
      const isUnlocked = unlockedIds.includes(hero.id);
      const interactiveAttrs = isUnlocked
        ? `role="button" tabindex="0" data-podium-card-id="${escapeHtml(hero.id)}" aria-label="Soi thẻ 3D ${escapeHtml(hero.name)}"`
        : '';

      return `
        <div class="bv-podium-slot bv-podium-slot--rank-${meta.rank}">
          <div class="bv-podium-card ${isUnlocked ? 'bv-podium-card--interactive' : ''}" ${interactiveAttrs}>
            <span class="bv-podium-crown" aria-hidden="true">${meta.crown}</span>
            <div class="bv-podium-avatar-wrap">
              <img src="${escapeHtml(hero.image)}"
                   alt="${escapeHtml(hero.name)}"
                   class="bv-podium-avatar"
                   loading="lazy"
                   onerror="this.onerror=null;this.src='${escapeHtml(hero.fallbackImg || '')}';" />
            </div>
            <span class="bv-podium-kicker">${escapeHtml(meta.kickerHero)}</span>
            <h4 class="bv-podium-name">${escapeHtml(hero.name)}</h4>
            <div class="bv-podium-score">${isUnlocked ? '✨ Đã Chiêu Mộ' : '🔒 Chờ Mở Khóa'}</div>
            <div class="bv-podium-meta">${escapeHtml(hero.era)} · ${isUnlocked ? 'Nhấn để soi lá vàng 3D' : escapeHtml(hero.alias)}</div>
          </div>
          <div class="bv-podium-pedestal">
            <span class="bv-podium-rank-roman">HẠNG ${meta.roman}</span>
            <span class="bv-podium-pedestal-tag">${escapeHtml(meta.pedestalTag)}</span>
          </div>
        </div>
      `;
    }).join('');

    section.innerHTML = `
      <div class="bv-podium-header">
        <div>
          <span class="bv-podium-eyebrow">Đài Phong Thần · Khảo Thí Đại Việt</span>
          <h3 class="bv-podium-title" id="bv-podium-heading">🏛️ Tam Khôi Bảng Vàng — Top 3 Đỉnh Cao</h3>
        </div>
        <div class="bv-podium-tabs" role="tablist" aria-label="Chế độ hiển thị Đài Tam Khôi">
          <button type="button"
                  role="tab"
                  class="bv-podium-tab"
                  data-podium-mode="scores"
                  aria-selected="${isScoresMode ? 'true' : 'false'}">
            🏆 Tam Khôi Chiến Tích
          </button>
          <button type="button"
                  role="tab"
                  class="bv-podium-tab"
                  data-podium-mode="heroes"
                  aria-selected="${!isScoresMode ? 'true' : 'false'}">
            👑 Tam Tuyệt Danh Tướng
          </button>
        </div>
      </div>
      <div class="bv-podium-stage">
        ${slotsHtml}
      </div>
    `;
  }

  function handlePodiumInteraction(e) {
    const tabBtn = e.target.closest('[data-podium-mode]');
    if (tabBtn) {
      const nextMode = tabBtn.getAttribute('data-podium-mode');
      if (nextMode && nextMode !== activePodiumMode) {
        activePodiumMode = nextMode;
        renderPodiumSection();
      }
      return;
    }

    const heroCard = e.target.closest('[data-podium-card-id]');
    if (heroCard) {
      const cardId = heroCard.getAttribute('data-podium-card-id');
      if (cardId && typeof global.xemChiTietThe === 'function') {
        lastTriggerBeforeInspect = heroCard;
        global.xemChiTietThe(cardId);
      }
    }
  }

  function handlePodiumKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      const heroCard = e.target.closest('[data-podium-card-id]');
      if (heroCard) {
        e.preventDefault();
        const cardId = heroCard.getAttribute('data-podium-card-id');
        if (cardId && typeof global.xemChiTietThe === 'function') {
          lastTriggerBeforeInspect = heroCard;
          global.xemChiTietThe(cardId);
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. NÂNG CẤP LƯỚI THẺ .historical-card TỶ LỆ VÀNG & TIẾP CẬN BÀN PHÍM
     ------------------------------------------------------------------------ */
  function enhanceRenderedCardsGrid() {
    const setsContainer = doc.getElementById('bv-sets-container');
    if (setsContainer) {
      setsContainer.querySelectorAll('.set-badge-pill').forEach(pill => {
        pill.classList.add('bv-set-card');
      });
    }

    const grid = doc.getElementById('bv-cards-grid');
    if (!grid) return;

    const cardsCatalog = getCardsData();
    const setsCatalog = getCardSetsData();

    const emptyMsg = grid.querySelector('[style*="grid-column"]');
    if (emptyMsg) {
      emptyMsg.style.removeProperty('color');
      emptyMsg.style.color = 'var(--bv-text-muted)';
    }

    grid.querySelectorAll('.character-collect-card').forEach(cardEl => {
      cardEl.classList.add('historical-card');

      const onclickRaw = cardEl.getAttribute('onclick') || '';
      const idMatch = onclickRaw.match(/xemChiTietThe\(['"]([^'"]+)['"]\)/);
      const titleText = (cardEl.querySelector('.card-name-title')?.textContent || '').trim();

      let cardMeta = null;
      if (idMatch && idMatch[1]) {
        cardMeta = cardsCatalog.find(c => c.id === idMatch[1]) || null;
      } else if (titleText) {
        cardMeta = cardsCatalog.find(c => c.name === titleText) || null;
      }

      if (cardMeta) {
        cardEl.setAttribute('data-card-id', cardMeta.id);
      }

      const lockStatus = cardEl.querySelector('.card-lock-overlay span:nth-child(2)');
      if (lockStatus) {
        lockStatus.classList.add('card-lock-status');
      }

      const isUnlocked = cardEl.classList.contains('unlocked');
      if (isUnlocked) {
        const portraitBox = cardEl.querySelector('.card-portrait-box');
        if (portraitBox && cardMeta && !portraitBox.querySelector('.card-set-chip')) {
          const setObj = setsCatalog.find(s => s.id === cardMeta.setId);
          if (setObj) {
            const chip = doc.createElement('span');
            chip.className = 'card-set-chip';
            chip.textContent = `${setObj.icon} ${setObj.name}`;
            portraitBox.appendChild(chip);
          }
        }

        cardEl.setAttribute('role', 'button');
        cardEl.setAttribute('tabindex', '0');
        cardEl.setAttribute(
          'aria-label',
          `Xem chi tiết thẻ lịch sử ${cardMeta ? cardMeta.name : titleText}`
        );

        if (!cardEl.dataset.bvKeybound) {
          cardEl.dataset.bvKeybound = '1';
          cardEl.addEventListener('click', () => {
            lastTriggerBeforeInspect = cardEl;
          });
          cardEl.addEventListener('keydown', evt => {
            if (evt.key === 'Enter' || evt.key === ' ') {
              evt.preventDefault();
              lastTriggerBeforeInspect = cardEl;
              const cid = cardEl.getAttribute('data-card-id');
              if (cid && typeof global.xemChiTietThe === 'function') {
                global.xemChiTietThe(cid);
              } else {
                cardEl.click();
              }
            }
          });
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. HIỆU ỨNG NGHIÊNG ÁNH KIM 3D HOLOGRAPHIC GOLD FOIL (#card-inspect-overlay)
        - Nội suy mượt mà bằng requestAnimationFrame (lerp 0.14).
        - Chỉ kích hoạt khi @media (hover: hover) and (pointer: fine) và không
          bật prefers-reduced-motion. Tự tắt vòng lặp rAF về 0% CPU khi nghỉ.
     ------------------------------------------------------------------------ */
  const holoState = {
    rafId: 0,
    isHovering: false,
    curRx: 0,
    curRy: 0,
    curMx: 50,
    curMy: 50,
    curAngle: 135,
    curIntensity: 0,
    targetRx: 0,
    targetRy: 0,
    targetMx: 50,
    targetMy: 50,
    targetAngle: 135,
    targetIntensity: 0,
    boundContainer: null
  };

  const MAX_TILT_X = 8.5;
  const MAX_TILT_Y = 10.5;
  const LERP_FACTOR = 0.14;

  function canUseHoloTilt() {
    if (!global.matchMedia) return false;
    const canHover = global.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced =
      global.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      doc.documentElement.classList.contains('hg-reduced-motion') ||
      doc.hidden;
    return canHover && !reduced;
  }

  function applyHoloCssVars(el) {
    if (!el) return;
    el.style.setProperty('--holo-rx', `${holoState.curRx.toFixed(2)}deg`);
    el.style.setProperty('--holo-ry', `${holoState.curRy.toFixed(2)}deg`);
    el.style.setProperty('--holo-mx', `${holoState.curMx.toFixed(1)}%`);
    el.style.setProperty('--holo-my', `${holoState.curMy.toFixed(1)}%`);
    el.style.setProperty('--holo-angle', `${holoState.curAngle.toFixed(1)}deg`);
    el.style.setProperty('--holo-intensity', holoState.curIntensity.toFixed(3));
  }

  function stepHoloAnimation() {
    holoState.rafId = 0;
    const container = holoState.boundContainer;
    if (!container || !container.isConnected) {
      resetHoloTiltImmediate();
      return;
    }

    holoState.curRx += (holoState.targetRx - holoState.curRx) * LERP_FACTOR;
    holoState.curRy += (holoState.targetRy - holoState.curRy) * LERP_FACTOR;
    holoState.curMx += (holoState.targetMx - holoState.curMx) * LERP_FACTOR;
    holoState.curMy += (holoState.targetMy - holoState.curMy) * LERP_FACTOR;
    holoState.curIntensity += (holoState.targetIntensity - holoState.curIntensity) * LERP_FACTOR;
    holoState.curAngle = holoState.targetAngle;

    applyHoloCssVars(container);

    const stillMoving =
      Math.abs(holoState.targetRx - holoState.curRx) > 0.02 ||
      Math.abs(holoState.targetRy - holoState.curRy) > 0.02 ||
      Math.abs(holoState.targetIntensity - holoState.curIntensity) > 0.008;

    if (holoState.isHovering || stillMoving) {
      holoState.rafId = global.requestAnimationFrame(stepHoloAnimation);
    } else if (!holoState.isHovering) {
      container.classList.remove('is-holo-active');
      resetHoloTiltImmediate();
    }
  }

  function scheduleHoloStep() {
    if (!holoState.rafId) {
      holoState.rafId = global.requestAnimationFrame(stepHoloAnimation);
    }
  }

  function resetHoloTiltImmediate() {
    if (holoState.rafId) {
      global.cancelAnimationFrame(holoState.rafId);
      holoState.rafId = 0;
    }
    holoState.isHovering = false;
    holoState.curRx = 0;
    holoState.curRy = 0;
    holoState.curMx = 50;
    holoState.curMy = 50;
    holoState.curAngle = 135;
    holoState.curIntensity = 0;
    holoState.targetRx = 0;
    holoState.targetRy = 0;
    holoState.targetMx = 50;
    holoState.targetMy = 50;
    holoState.targetIntensity = 0;

    if (holoState.boundContainer) {
      holoState.boundContainer.classList.remove('is-holo-active');
      applyHoloCssVars(holoState.boundContainer);
    }
  }

  function bindInspectHoloListeners() {
    const container = doc.getElementById('card-inspect-container');
    if (!container || container.dataset.holoListenersAttached === '1') return;

    container.dataset.holoListenersAttached = '1';
    holoState.boundContainer = container;

    container.addEventListener('pointerenter', e => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!canUseHoloTilt()) return;
      holoState.boundContainer = container;
      holoState.isHovering = true;
      holoState.targetIntensity = 1;
      container.classList.add('is-holo-active');
      scheduleHoloStep();
    });

    container.addEventListener('pointermove', e => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!canUseHoloTilt()) return;

      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      const ny = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);

      holoState.isHovering = true;
      holoState.targetRx = (0.5 - ny) * 2 * MAX_TILT_X;
      holoState.targetRy = (nx - 0.5) * 2 * MAX_TILT_Y;
      holoState.targetMx = nx * 100;
      holoState.targetMy = ny * 100;
      holoState.targetAngle = Math.atan2(ny - 0.5, nx - 0.5) * (180 / Math.PI) + 105;
      holoState.targetIntensity = 1;

      container.classList.add('is-holo-active');
      scheduleHoloStep();
    });

    container.addEventListener('pointerleave', () => {
      holoState.isHovering = false;
      holoState.targetRx = 0;
      holoState.targetRy = 0;
      holoState.targetMx = 50;
      holoState.targetMy = 50;
      holoState.targetIntensity = 0;
      scheduleHoloStep();
    });
  }

  function enhanceInspectCardContent() {
    const container = doc.getElementById('card-inspect-container');
    if (!container) return;

    holoState.boundContainer = container;
    resetHoloTiltImmediate();
    bindInspectHoloListeners();

    // Chuẩn hóa các phần tử có màu inline sáng để hỗ trợ hoàn hảo Trúc Thư Sáng
    const headerTextWrap = container.querySelector('.card-inspect-header > div');
    if (headerTextWrap) {
      const eraEl = headerTextWrap.children[0];
      const titleEl = headerTextWrap.querySelector('h3');
      const aliasEl = headerTextWrap.children[2];
      if (eraEl) {
        eraEl.classList.add('card-inspect-era');
        eraEl.style.removeProperty('color');
      }
      if (titleEl) {
        titleEl.classList.add('card-inspect-title');
        titleEl.style.removeProperty('color');
      }
      if (aliasEl) {
        aliasEl.classList.add('card-inspect-alias');
        aliasEl.style.removeProperty('color');
      }
    }

    const closeBtn = container.querySelector('.bang-vang-close-btn');
    if (closeBtn && !closeBtn.getAttribute('aria-label')) {
      closeBtn.setAttribute('aria-label', 'Đóng chi tiết thẻ');
    }

    const directDivs = Array.from(container.children);
    const deedsBlock = directDivs.find(
      el =>
        !el.classList.contains('card-inspect-header') &&
        !el.classList.contains('card-inspect-quote') &&
        !el.classList.contains('card-inspect-disclaimer') &&
        !el.classList.contains('dcls-holo-foil-layer')
    );
    if (deedsBlock) {
      deedsBlock.classList.add('card-inspect-deeds-wrap');
      const labelEl = deedsBlock.querySelector('div');
      const pEl = deedsBlock.querySelector('p');
      if (labelEl) {
        labelEl.classList.add('card-inspect-section-label');
        labelEl.style.removeProperty('color');
      }
      if (pEl) {
        pEl.classList.add('card-inspect-deeds');
        pEl.style.removeProperty('color');
      }
    }

    const quoteBox = container.querySelector('.card-inspect-quote');
    if (quoteBox) {
      const qLabel = quoteBox.children[0];
      const qSource = quoteBox.children[1];
      if (qLabel) {
        qLabel.classList.add('card-inspect-section-label');
        qLabel.style.removeProperty('color');
      }
      if (qSource) {
        qSource.classList.add('card-inspect-quote-source');
        qSource.style.removeProperty('color');
      }
    }

    // Chèn 3 lớp lá vàng Holographic Gold Foil (không cản chuột) + thanh chỉ dẫn tinh tế
    if (!container.querySelector('.dcls-holo-foil-layer')) {
      const foil = doc.createElement('div');
      foil.className = 'dcls-holo-foil-layer';
      foil.setAttribute('aria-hidden', 'true');

      const glare = doc.createElement('div');
      glare.className = 'dcls-holo-glare-layer';
      glare.setAttribute('aria-hidden', 'true');

      const corners = doc.createElement('div');
      corners.className = 'dcls-holo-corners';
      corners.setAttribute('aria-hidden', 'true');

      container.prepend(corners);
      container.prepend(glare);
      container.prepend(foil);
    }

    if (!container.querySelector('.card-inspect-holo-bar')) {
      const holoBar = doc.createElement('div');
      holoBar.className = 'card-inspect-holo-bar';
      holoBar.setAttribute('aria-hidden', 'true');
      holoBar.innerHTML =
        '<span>✨ Ấn bản Lá Vàng Đông Sơn 3D</span><span>Rê chuột để nghiêng thẻ &amp; soi ánh kim</span>';
      const disclaimer = container.querySelector('.card-inspect-disclaimer');
      if (disclaimer) {
        container.insertBefore(holoBar, disclaimer);
      } else {
        container.appendChild(holoBar);
      }
    }

    if (closeBtn) {
      closeBtn.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------------
     6. BỌC AN TOÀN (NON-DESTRUCTIVE DECORATORS) CÁC HÀM TOÀN CỤC THAO TRƯỜNG
     ------------------------------------------------------------------------ */
  function wrapHostFunctions() {
    if (functionsWrapped) return;
    if (typeof global.renderBangVangCardsGrid !== 'function') return;

    functionsWrapped = true;

    const origRenderGrid = global.renderBangVangCardsGrid;
    global.renderBangVangCardsGrid = function () {
      const res = origRenderGrid.apply(this, arguments);
      enhanceRenderedCardsGrid();
      renderPodiumSection();
      return res;
    };

    if (typeof global.moModalBangVang === 'function') {
      const origOpenBv = global.moModalBangVang;
      global.moModalBangVang = function () {
        lastTriggerBeforeBangVang = doc.activeElement;
        normalizeStaticModalMarkup();
        const res = origOpenBv.apply(this, arguments);
        enhanceRenderedCardsGrid();
        renderPodiumSection();
        const closeBtn = doc.querySelector('#bang-vang-modal-overlay .bang-vang-close-btn');
        if (closeBtn) {
          closeBtn.focus({ preventScroll: true });
        }
        return res;
      };
    }

    if (typeof global.dongModalBangVang === 'function') {
      const origCloseBv = global.dongModalBangVang;
      global.dongModalBangVang = function (e) {
        const res = origCloseBv.apply(this, arguments);
        const overlay = doc.getElementById('bang-vang-modal-overlay');
        if (overlay && overlay.style.display === 'none' && lastTriggerBeforeBangVang) {
          if (typeof lastTriggerBeforeBangVang.focus === 'function') {
            lastTriggerBeforeBangVang.focus({ preventScroll: true });
          }
          lastTriggerBeforeBangVang = null;
        }
        return res;
      };
    }

    if (typeof global.xemChiTietThe === 'function') {
      const origInspect = global.xemChiTietThe;
      global.xemChiTietThe = function () {
        if (!lastTriggerBeforeInspect) {
          lastTriggerBeforeInspect = doc.activeElement;
        }
        const res = origInspect.apply(this, arguments);
        enhanceInspectCardContent();
        return res;
      };
    }

    if (typeof global.dongChiTietThe === 'function') {
      const origCloseInspect = global.dongChiTietThe;
      global.dongChiTietThe = function (e) {
        const res = origCloseInspect.apply(this, arguments);
        const inspectOverlay = doc.getElementById('card-inspect-overlay');
        if (inspectOverlay && inspectOverlay.style.display === 'none') {
          resetHoloTiltImmediate();
          if (lastTriggerBeforeInspect && typeof lastTriggerBeforeInspect.focus === 'function') {
            lastTriggerBeforeInspect.focus({ preventScroll: true });
          }
          lastTriggerBeforeInspect = null;
        }
        return res;
      };
    }

    if (typeof global.recordExamAttemptForAnalytics === 'function') {
      const origRecord = global.recordExamAttemptForAnalytics;
      global.recordExamAttemptForAnalytics = function () {
        const res = origRecord.apply(this, arguments);
        const bvOverlay = doc.getElementById('bang-vang-modal-overlay');
        if (bvOverlay && bvOverlay.style.display !== 'none') {
          renderPodiumSection();
        }
        return res;
      };
    }
  }

  /* ------------------------------------------------------------------------
     7. ĐIỀU KHIỂN PHÍM ESCAPE & TẠM DỪNG KHI ẨN TAB
     ------------------------------------------------------------------------ */
  function bindGlobalEvents() {
    doc.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;

      const inspectOverlay = doc.getElementById('card-inspect-overlay');
      if (inspectOverlay && inspectOverlay.style.display !== 'none') {
        e.preventDefault();
        e.stopPropagation();
        if (typeof global.dongChiTietThe === 'function') {
          global.dongChiTietThe();
        } else {
          inspectOverlay.style.display = 'none';
          resetHoloTiltImmediate();
        }
        return;
      }

      const bvOverlay = doc.getElementById('bang-vang-modal-overlay');
      if (bvOverlay && bvOverlay.style.display !== 'none') {
        e.preventDefault();
        if (typeof global.dongModalBangVang === 'function') {
          global.dongModalBangVang();
        } else {
          bvOverlay.style.display = 'none';
        }
      }
    });

    doc.addEventListener('visibilitychange', () => {
      if (doc.hidden) {
        resetHoloTiltImmediate();
      }
    });
  }

  function initBangVangEnhancements() {
    normalizeStaticModalMarkup();
    wrapHostFunctions();
    bindInspectHoloListeners();

    const bvOverlay = doc.getElementById('bang-vang-modal-overlay');
    if (bvOverlay && bvOverlay.style.display !== 'none') {
      enhanceRenderedCardsGrid();
      renderPodiumSection();
    } else {
      ensurePodiumContainer();
    }
  }

  bindGlobalEvents();
  initBangVangEnhancements();

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initBangVangEnhancements, { once: true });
  }
  global.addEventListener('load', initBangVangEnhancements, { once: true });

  /* Xuất API công khai chuẩn hệ thống DCLS */
  global.DclsBangVang = Object.freeze({
    refresh: function () {
      normalizeStaticModalMarkup();
      wrapHostFunctions();
      renderPodiumSection();
      enhanceRenderedCardsGrid();
    },
    setPodiumMode: function (mode) {
      if (mode === 'scores' || mode === 'heroes') {
        activePodiumMode = mode;
        renderPodiumSection();
      }
    },
    resetHoloTilt: resetHoloTiltImmediate
  });
})(typeof window !== 'undefined' ? window : this);
