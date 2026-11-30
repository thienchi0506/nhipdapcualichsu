/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE APP SHELL ENGINE
   Agent ID   : A07 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
   Mục Chính  : 1 (Quản lý bởi Tổng Công Trình Sư LEAD-01)
   Task Range : T0127-T0147
   Chức năng  :
     1. Global Command Palette (<dialog class="dcls-cmd-palette">) kích hoạt
        bằng Ctrl+K / Cmd+K hoặc nút Tìm kiếm nhanh (.dcls-cmd-trigger):
        - Điều hướng tức thời 13 trang chức năng (tự động nhận diện thư mục con
          game-bach-dang-938/ để áp tiền tố ../ chính xác).
        - Truy cập nhanh 6 Thời kỳ lịch sử, 6 Di tích quốc gia, Bảo vật 3D.
        - Đổi giao diện Sáng / Tối (Mực Cổ ⇄ Trúc Thư), Bật / Tắt Nhạc nền,
          Đổi bài nhạc, và Gọi trợ lý AI Sử Quan Ảo.
     2. Thanh chỉ báo tiến độ đọc mảnh 2.5px ánh vàng (.dcls-reading-progress)
        & Nút Back-to-Top kèm vòng tròn tiến trình cuộn (.dcls-back-to-top),
        tự động ẩn trên các trang fullscreen canvas game (index.html,
        sa-ban-3d.html, game-bach-dang-938).
     3. Tự động chèn liên kết Skip-to-Content chuẩn WCAG 2.2 ở đầu <body>
        nếu trang chưa có.
   ========================================================================== */

(function () {
  'use strict';

  if (window.__DCLS_APP_SHELL_READY__) return;
  window.__DCLS_APP_SHELL_READY__ = true;

  var RECENT_STORAGE_KEY = 'dcls_cmd_recent_v1';
  var INTENT_STORAGE_KEY = 'dcls_shell_intent_v1';
  var MAX_RECENT_ITEMS = 4;
  var RING_CIRCUMFERENCE = 2 * Math.PI * 20; // r = 20 => ~125.6637

  var isMacPlatform = false;
  try {
    var plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || '';
    isMacPlatform = /Mac|iPhone|iPad|iPod/i.test(plat);
  } catch (_) {}
  var SHORTCUT_LABEL = isMacPlatform ? '⌘K' : 'Ctrl K';

  /* ------------------------------------------------------------------------
     1. TIỆN ÍCH ĐƯỜNG DẪN, CHUẨN HÓA TIẾNG VIỆT & TRẠNG THÁI HỆ THỐNG
     ------------------------------------------------------------------------ */
  function getNormalizedPathname() {
    try {
      return (window.location.pathname || '').replace(/\\/g, '/');
    } catch (_) {
      return '';
    }
  }

  function isSubdirGame938() {
    return /(?:^|\/)game-bach-dang-938(?:\/|$)/i.test(getNormalizedPathname());
  }

  /**
   * Chuẩn hóa đường dẫn tương đối từ gốc dự án sang đường dẫn chính xác tại trang hiện tại.
   * Tự động gắn tiền tố "../" khi đang đứng trong thư mục con game-bach-dang-938/.
   */
  function resolveRootHref(rootRelativeTarget) {
    if (!rootRelativeTarget) return '';
    if (/^(?:https?:|mailto:|tel:|#|javascript:)/i.test(rootRelativeTarget)) {
      return rootRelativeTarget;
    }
    var clean = rootRelativeTarget.replace(/^\.\//, '');
    if (isSubdirGame938()) {
      if (/^game-bach-dang-938\//i.test(clean)) {
        return clean.replace(/^game-bach-dang-938\//i, '') || 'index.html';
      }
      return '../' + clean;
    }
    return clean;
  }

  function getCurrentPageKey() {
    var path = getNormalizedPathname().toLowerCase();
    if (isSubdirGame938()) return 'game-bach-dang-938/index.html';
    var match = path.match(/([^/]+\.html)$/i);
    if (match && match[1]) return match[1].toLowerCase();
    if (document.getElementById('splash')) return 'index.html';
    if (document.getElementById('welcome-banner-3d')) return 'trang-chinh.html';
    return '';
  }

  function isTrangChinhPage() {
    return getCurrentPageKey() === 'trang-chinh.html';
  }

  function isFullscreenCanvasPage() {
    var pageKey = getCurrentPageKey();
    if (
      pageKey === 'index.html' ||
      pageKey === 'sa-ban-3d.html' ||
      pageKey === 'game-bach-dang-938/index.html'
    ) {
      return true;
    }
    if (
      document.getElementById('bd938-root') ||
      document.getElementById('webgl-canvas') ||
      document.getElementById('splash') ||
      (document.body && document.body.classList.contains('campaign-bach-dang'))
    ) {
      return true;
    }
    return false;
  }

  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function normalizeVietnamese(str) {
    if (!str) return '';
    return String(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCurrentThemeState() {
    var attr = document.documentElement.getAttribute('data-theme') || '';
    var bodyTrucThu = !!(document.body && document.body.classList.contains('theme-truc-thu'));
    var isLight = attr === 'truc-thu' || attr === 'light' || bodyTrucThu;
    return isLight ? 'truc-thu' : 'dark';
  }

  function getMusicEnabledState() {
    try {
      if (window.SiteMusic && typeof window.SiteMusic.enabled === 'boolean') {
        return window.SiteMusic.enabled;
      }
      var raw = localStorage.getItem('dcls.music.v2') || sessionStorage.getItem('dcls.music.v2');
      if (raw) {
        var parsed = JSON.parse(raw);
        return parsed && parsed.enabled === true;
      }
    } catch (_) {}
    var audio = document.getElementById('bg-music');
    return !!(audio && !audio.paused);
  }

  /* ------------------------------------------------------------------------
     2. LƯU & THỰC THI Ý ĐỊNH LIÊN TRANG (CROSS-PAGE INTENT ENGINE)
     ------------------------------------------------------------------------ */
  function saveCrossPageIntent(payload) {
    try {
      var data = Object.assign({}, payload, { ts: Date.now() });
      sessionStorage.setItem(INTENT_STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function navigateSmart(rootRelativeUrl) {
    var targetHref = resolveRootHref(rootRelativeUrl);
    if (!targetHref) return;

    try {
      if (
        window.SiteMusic &&
        typeof window.SiteMusic.navigateTo === 'function' &&
        window.location.protocol !== 'file:'
      ) {
        var fullUrl = new URL(targetHref, window.location.href).href;
        window.SiteMusic.navigateTo(fullUrl);
        return;
      }
    } catch (_) {}

    window.location.href = targetHref;
  }

  function activateTimelineEraOnCurrentPage(eraIndex) {
    var idx = Number(eraIndex);
    if (!Number.isFinite(idx) || idx < 0 || idx > 5) idx = 0;

    if (typeof window.dongModalDuLieu === 'function') {
      var openModal = document.getElementById('antique-modal-overlay');
      if (openModal && openModal.classList.contains('open')) {
        window.dongModalDuLieu();
      }
    }

    var section = document.getElementById('interactive-timeline');
    if (section) {
      section.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    }

    if (typeof window.chonMocLichSu === 'function') {
      window.chonMocLichSu(idx);
    }

    var card = document.getElementById('tl-content-card');
    if (card) {
      card.classList.add('dcls-shell-pulse-highlight');
      setTimeout(function () {
        card.classList.remove('dcls-shell-pulse-highlight');
      }, 1500);
    }
  }

  function openTrangChinhModalOrNavigate(modalKey, breadcrumbLabel, showcase3dTab) {
    if (isTrangChinhPage() && typeof window.moModalDuLieu === 'function') {
      window.moModalDuLieu(modalKey, breadcrumbLabel || 'Tư liệu');
      if (showcase3dTab && typeof window.chuyenTab3DShowcase === 'function') {
        setTimeout(function () {
          window.chuyenTab3DShowcase(showcase3dTab);
        }, 140);
      }
      return;
    }

    saveCrossPageIntent({
      type: 'modal',
      modal: modalKey,
      breadcrumb: breadcrumbLabel || 'Tư liệu',
      showcase: showcase3dTab || null
    });
    navigateSmart('trang-chinh.html?modal=' + encodeURIComponent(modalKey));
  }

  function openEraOrNavigate(eraIndex) {
    if (isTrangChinhPage() && document.getElementById('interactive-timeline')) {
      activateTimelineEraOnCurrentPage(eraIndex);
      return;
    }

    saveCrossPageIntent({
      type: 'era',
      index: eraIndex
    });
    navigateSmart('trang-chinh.html?dcls_era=' + encodeURIComponent(String(eraIndex)) + '#interactive-timeline');
  }

  function openSuQuanWithOptionalQuery(prefillQuery) {
    if (typeof window.moModalSuQuanAo === 'function') {
      window.moModalSuQuanAo();
      if (prefillQuery) {
        setTimeout(function () {
          var sqInput = document.getElementById('dcls-sq-input');
          if (sqInput && !sqInput.disabled) {
            sqInput.value = prefillQuery.slice(0, 250);
            if (typeof window.capNhatBoDemKyTu === 'function') {
              window.capNhatBoDemKyTu(sqInput.value);
            }
            sqInput.focus();
          }
        }, 180);
      }
      return;
    }

    saveCrossPageIntent({
      type: 'su-quan',
      query: prefillQuery || ''
    });
    navigateSmart('trang-chinh.html');
  }

  function toggleThemeGlobal() {
    if (typeof window.doiGiaoDien === 'function') {
      window.doiGiaoDien();
      return;
    }
    if (typeof window.toggleDclsTheme === 'function') {
      window.toggleDclsTheme();
      return;
    }
    var next = getCurrentThemeState() === 'truc-thu' ? 'dark' : 'truc-thu';
    var isLight = next === 'truc-thu';
    document.documentElement.setAttribute('data-theme', next);
    if (document.body) {
      document.body.classList.toggle('theme-truc-thu', isLight);
    }
    try {
      localStorage.setItem('dcls_theme', next);
    } catch (_) {}
    window.dispatchEvent(new CustomEvent('dcls-theme-change', { detail: { theme: next } }));
  }

  function toggleMusicGlobal() {
    if (window.SiteMusic && typeof window.SiteMusic.toggle === 'function') {
      window.SiteMusic.toggle();
      return;
    }
    var btn = document.querySelector('#btn-toggle-music, #btn-music, #audio-badge, #site-music-toggle');
    if (btn) {
      btn.click();
      return;
    }
    var audio = document.getElementById('bg-music');
    if (audio) {
      if (audio.paused) {
        audio.play().catch(function () {});
      } else {
        audio.pause();
      }
    }
  }

  function nextMusicTrackGlobal() {
    if (window.SiteMusic && typeof window.SiteMusic.next === 'function') {
      window.SiteMusic.next();
    }
  }

  function consumePendingCrossPageIntent() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      if (params.has('dcls_era') && isTrangChinhPage()) {
        var eraParam = parseInt(params.get('dcls_era'), 10);
        params.delete('dcls_era');
        var cleanUrl =
          window.location.pathname +
          (params.toString() ? '?' + params.toString() : '') +
          window.location.hash;
        window.history.replaceState({}, '', cleanUrl);
        setTimeout(function () {
          activateTimelineEraOnCurrentPage(eraParam);
        }, 120);
      }

      var raw = sessionStorage.getItem(INTENT_STORAGE_KEY);
      if (!raw) return;
      var intent = JSON.parse(raw);
      if (!intent || typeof intent.ts !== 'number' || Date.now() - intent.ts > 20000) {
        sessionStorage.removeItem(INTENT_STORAGE_KEY);
        return;
      }

      if (intent.type === 'era' && isTrangChinhPage()) {
        sessionStorage.removeItem(INTENT_STORAGE_KEY);
        setTimeout(function () {
          activateTimelineEraOnCurrentPage(intent.index);
        }, 120);
      } else if (intent.type === 'modal' && isTrangChinhPage()) {
        sessionStorage.removeItem(INTENT_STORAGE_KEY);
        setTimeout(function () {
          if (typeof window.moModalDuLieu === 'function') {
            var overlay = document.getElementById('antique-modal-overlay');
            if (!overlay || !overlay.classList.contains('open')) {
              window.moModalDuLieu(intent.modal, intent.breadcrumb || 'Tư liệu');
            }
            if (intent.showcase && typeof window.chuyenTab3DShowcase === 'function') {
              setTimeout(function () {
                window.chuyenTab3DShowcase(intent.showcase);
              }, 160);
            }
          }
        }, 140);
      } else if (intent.type === 'su-quan' && typeof window.moModalSuQuanAo === 'function') {
        sessionStorage.removeItem(INTENT_STORAGE_KEY);
        setTimeout(function () {
          openSuQuanWithOptionalQuery(intent.query || '');
        }, 180);
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     3. DANH MỤC DỮ LIỆU COMMAND PALETTE TOÀN CỤC (36 MỤC CHUẨN XÁC)
     ------------------------------------------------------------------------ */
  var CATEGORY_META = {
    all: { label: 'Tất cả', groupTitle: 'Kết quả' },
    recent: { label: 'Gần đây', groupTitle: 'Truy cập gần đây' },
    actions: { label: 'Lệnh nhanh', groupTitle: 'Tác vụ nhanh & Trợ lý AI' },
    pages: { label: 'Trang', groupTitle: '13 Trang chức năng hệ thống' },
    eras: { label: 'Thời kỳ', groupTitle: '6 Thời kỳ lịch sử Việt Nam' },
    heritage: { label: 'Di tích', groupTitle: '6 Di tích lịch sử quốc gia' },
    artifacts: { label: 'Bảo vật 3D', groupTitle: 'Bảo vật 3D & Quốc bảo tư liệu' }
  };

  function buildCommandCatalog() {
    var isLight = getCurrentThemeState() === 'truc-thu';
    var musicOn = getMusicEnabledState();
    var currentKey = getCurrentPageKey();

    var items = [
      /* ================= A. LỆNH NHANH & TRỢ LÝ HỆ THỐNG (4) ================= */
      {
        id: 'act-su-quan-ao',
        category: 'actions',
        icon: '📜',
        title: 'Gọi Sử Quan Ảo — Viện Khảo Cứu AI',
        subtitle: 'Hỏi đáp bối cảnh lịch sử, nhân vật, di sản & mẹo ôn thi THPT chuẩn SGK',
        badge: 'AI Cố Vấn',
        keywords: 'su quan ao tro ly ai hoi dap lich su vien khao cuu giai thich sgk',
        run: function () {
          openSuQuanWithOptionalQuery('');
        }
      },
      {
        id: 'act-toggle-theme',
        category: 'actions',
        icon: isLight ? '🌙' : '📜',
        title: isLight
          ? 'Đổi sang giao diện Tối — Mực Cổ Sơn Mài Hoàng Kim'
          : 'Đổi sang giao diện Sáng — Trúc Thư Giấy Điệp',
        subtitle: isLight
          ? 'Hiện tại: Trúc Thư (Sáng) · Nhấn để chuyển sang Mực Cổ (Tối)'
          : 'Hiện tại: Mực Cổ (Tối) · Nhấn để chuyển sang Trúc Thư (Sáng)',
        badge: isLight ? 'Đang Sáng' : 'Đang Tối',
        keywords: 'doi giao dien sang toi theme dark light truc thu giay diep muc co son mai che do ban dem',
        run: function () {
          toggleThemeGlobal();
        }
      },
      {
        id: 'act-toggle-music',
        category: 'actions',
        icon: musicOn ? '🔇' : '🎵',
        title: musicOn ? 'Tắt Nhạc Nền Lịch Sử' : 'Bật Nhạc Nền Lịch Sử Hào Hùng',
        subtitle: musicOn
          ? 'Nhạc nền đang phát xuyên trang · Nhấn để tạm dừng âm thanh'
          : 'Nhạc nền đang tắt · Nhấn để phát giai điệu hào khí Việt Nam',
        badge: musicOn ? 'Nhạc: Bật' : 'Nhạc: Tắt',
        keywords: 'bat tat nhac nen am thanh audio music mute sound su ca',
        run: function () {
          toggleMusicGlobal();
        }
      },
      {
        id: 'act-next-music',
        category: 'actions',
        icon: '🎶',
        title: 'Đổi Bài Nhạc Nền Kế Tiếp',
        subtitle: 'Chuyển sang bản hòa tấu nhạc nền lịch sử tiếp theo trong 4 giai điệu',
        badge: '4 Giai Điệu',
        keywords: 'doi bai nhac tiep theo chuyen bai next track shuffle am nhac',
        run: function () {
          if (!getMusicEnabledState()) {
            toggleMusicGlobal();
          } else {
            nextMusicTrackGlobal();
          }
        }
      },

      /* ================= B. 13 TRANG CHỨC NĂNG HỆ THỐNG (13) ================= */
      {
        id: 'page-trang-chinh',
        category: 'pages',
        icon: '🏛️',
        title: 'Sảnh Chính',
        subtitle: 'Trung tâm Bảo tàng Di sản, Dòng lịch sử, Nhân vật & Khám phá Đại Việt',
        badge: 'Trang chính',
        pageKey: 'trang-chinh.html',
        keywords: 'sanh chinh trang chinh bao tang kham pha nhan vat sach ngay nay home hub',
        run: function () {
          navigateSmart('trang-chinh.html');
        }
      },
      {
        id: 'page-tang-thu-cac',
        category: 'pages',
        icon: '📖',
        title: 'Tàng Thư Các',
        subtitle: 'Kho học liệu SGK Lịch sử 10–11–12, Sơ đồ tư duy Mindmap & Thẻ lật Flashcards',
        badge: 'Khối 10·11·12',
        pageKey: 'tang-thu-cac.html',
        keywords: 'tang thu cac hoc tap bai giang sgk lop 10 lop 11 lop 12 mindmap flashcard kien thuc',
        run: function () {
          navigateSmart('tang-thu-cac.html');
        }
      },
      {
        id: 'page-tang-thu-cac-toan',
        category: 'pages',
        icon: '📐',
        title: 'Toán học · Tàng Thư Các',
        subtitle: 'Mở kho bài Toán 11–12 và sách giáo khoa Toán màu',
        badge: '40 bài nguồn',
        keywords: 'toan hoc tang thu cac toan 11 12 sgk',
        run: function () {
          window.location.href = resolveRootHref('tang-thu-cac.html?mon=toan');
        }
      },
      {
        id: 'page-tang-thu-cac-vat-li',
        category: 'pages',
        icon: '⚡',
        title: 'Vật lí · Tàng Thư Các',
        subtitle: 'Mở kho bài Vật lí 10–12 và sách giáo khoa Vật lí màu',
        badge: '47 bài nguồn',
        keywords: 'vat li vatly tang thu cac sgk',
        run: function () {
          window.location.href = resolveRootHref('tang-thu-cac.html?mon=vatli');
        }
      },
      {
        id: 'page-tang-thu-cac-anh12',
        category: 'pages',
        icon: '🌱',
        title: 'Tiếng Anh 12 · Tàng Thư Các',
        subtitle: 'Mục học liệu đang chờ OCR · chưa có bài học để hiển thị',
        badge: 'Đang chờ OCR',
        keywords: 'anh van tieng anh 12 tang thu cac ocr',
        run: function () {
          window.location.href = resolveRootHref('tang-thu-cac.html?mon=anh12');
        }
      },
      {
        id: 'page-thao-truong',
        category: 'pages',
        icon: '🎯',
        title: 'Thao Trường',
        subtitle: 'Luyện đề thi THPT 45 phút, Đấu trường trực tuyến, Sổ tay lỗi sai & Bảng Vàng',
        badge: 'Khảo thí',
        pageKey: 'thao-truong.html',
        keywords: 'thao truong khao thi luyen de trac nghiem thi thu thpt bang vang so tay loi sai dau tri',
        run: function () {
          navigateSmart('thao-truong.html');
        }
      },
      {
        id: 'page-quan-anh-hoi',
        category: 'pages',
        icon: '⚔️',
        title: 'Quần Anh Hội',
        subtitle: 'Diễn đàn học thuật, đàm luận chuyên đề & bảng phong thần danh sĩ lịch sử',
        badge: 'Diễn đàn',
        pageKey: 'quan-anh-hoi.html',
        keywords: 'quan anh hoi dien dan dam luan cong dong bai viet binh luan forum',
        run: function () {
          navigateSmart('quan-anh-hoi.html');
        }
      },
      {
        id: 'page-sanh-game',
        category: 'pages',
        icon: '🎮',
        title: 'Sảnh Game',
        subtitle: 'Sảnh chiến dịch nhập vai cốt truyện lịch sử & quyết sách hậu chiến nhân đạo',
        badge: 'Nhập vai',
        pageKey: 'sanh-game.html',
        keywords: 'sanh game tro choi nhap vai visual novel quyet sach hau chien',
        run: function () {
          navigateSmart('sanh-game.html');
        }
      },
      {
        id: 'page-sa-ban-2d',
        category: 'pages',
        icon: '🗺️',
        title: 'Sa Bàn 2D',
        subtitle: 'Sa bàn chiến thuật 2D điều binh khiển tướng & bố trận thủy chiến cổ đại',
        badge: 'Chiến thuật 2D',
        pageKey: 'sa-ban.html',
        keywords: 'sa ban 2d chien thuat thuy chien cam coc dieu binh',
        run: function () {
          navigateSmart('sa-ban.html');
        }
      },
      {
        id: 'page-sa-ban-3d',
        category: 'pages',
        icon: '🚀',
        title: 'Sa Bàn 3D Bạch Đằng',
        subtitle: 'Mô phỏng đại chiến thủy quân sông Bạch Đằng không gian 3D WebGL toàn cảnh',
        badge: 'WebGL 3D',
        pageKey: 'sa-ban-3d.html',
        keywords: 'sa ban 3d bach dang ngo quyen tran hung dao webgl thuy chien 3d',
        run: function () {
          navigateSmart('sa-ban-3d.html');
        }
      },
      {
        id: 'page-nhu-nguyet',
        category: 'pages',
        icon: '🛡️',
        title: 'Phòng Tuyến Như Nguyệt',
        subtitle: 'Chiến dịch phòng tuyến sông Như Nguyệt năm 1077 của Thái úy Lý Thường Kiệt',
        badge: 'Chiến dịch 1077',
        pageKey: 'sa-ban-nhu-nguyet.html',
        keywords: 'phong tuyen nhu nguyet song cau ly thuong kiet chong tong 1077 sa ban nhu nguyet',
        run: function () {
          navigateSmart('sa-ban-nhu-nguyet.html');
        }
      },
      {
        id: 'page-tran-do',
        category: 'pages',
        icon: '🏹',
        title: 'Trận Đồ Nhập Vai',
        subtitle: 'Hành động nhập vai tướng lĩnh trực tiếp chỉ huy hỏa công & con nước triều',
        badge: 'Hành động 2D',
        pageKey: 'tran-do-nhap-vai.html',
        keywords: 'tran do nhap vai hanh dong tuong linh hoa cong thuy trieu',
        run: function () {
          navigateSmart('tran-do-nhap-vai.html');
        }
      },
      {
        id: 'page-bach-dang-938',
        category: 'pages',
        icon: '🌊',
        title: 'Bạch Đằng 938 Mới',
        subtitle: 'Khung trải nghiệm chiến dịch Bạch Đằng năm 938 thế hệ mới (sông nước & đồng đội)',
        badge: 'Thế hệ mới',
        pageKey: 'game-bach-dang-938/index.html',
        keywords: 'bach dang 938 moi game bach dang 938 chien dich 3d moi ngo quyen 938',
        run: function () {
          navigateSmart('game-bach-dang-938/index.html');
        }
      },
      {
        id: 'page-video',
        category: 'pages',
        icon: '🎬',
        title: 'Video Tư Liệu',
        subtitle: 'Rạp chiếu phim tài liệu & hoạt họa lịch sử Việt Nam chọn lọc giàu cảm xúc',
        badge: 'Phim tư liệu',
        pageKey: 'video-phat.html',
        keywords: 'video tu lieu phim tai lieu hoat hoa lich su xem phim youtube',
        run: function () {
          navigateSmart('video-phat.html');
        }
      },
      {
        id: 'page-dang-nhap',
        category: 'pages',
        icon: '🔑',
        title: 'Báo Danh',
        subtitle: 'Đăng nhập, đăng ký tài khoản & đồng bộ tiến độ học tập, danh hiệu cá nhân',
        badge: 'Tài khoản',
        pageKey: 'dang-nhap.html',
        keywords: 'bao danh dang nhap dang ky tai khoan ho so login auth',
        run: function () {
          navigateSmart('dang-nhap.html');
        }
      },
      {
        id: 'page-index',
        category: 'pages',
        icon: '🔥',
        title: 'Cổng Khởi Đầu (Trang Chủ Chim Lạc)',
        subtitle: 'Màn hình mở đầu hào khí Lạc Hồng, mặt trống đồng Đông Sơn & lời hịch non sông',
        badge: 'Splash',
        pageKey: 'index.html',
        keywords: 'cong khoi dau trang chu chim lac man hinh mo dau splash index',
        run: function () {
          navigateSmart('index.html');
        }
      },

      /* ================= C. 6 THỜI KỲ LỊCH SỬ VIỆT NAM (6) ================= */
      {
        id: 'era-0',
        category: 'eras',
        icon: '🪘',
        title: 'Thời kỳ 1: Hồng Bàng & Văn Lang',
        subtitle: '2879 – 258 TCN · Các Vua Hùng dựng nước, kinh đô Phong Châu & văn minh Đông Sơn',
        badge: '2879–258 TCN',
        keywords: 'thoi ky 1 hong bang van lang vua hung phong chau dong son lac long quan au co dung nuoc',
        run: function () {
          openEraOrNavigate(0);
        }
      },
      {
        id: 'era-1',
        category: 'eras',
        icon: '🏹',
        title: 'Thời kỳ 2: Âu Lạc & Nam Việt',
        subtitle: '257 – 179 TCN · An Dương Vương định đô Cổ Loa, thành xoáy ốc & nỏ thần Liên Châu',
        badge: '257–179 TCN',
        keywords: 'thoi ky 2 au lac nam viet thuc phan an duong vuong co loa no than lien chau',
        run: function () {
          openEraOrNavigate(1);
        }
      },
      {
        id: 'era-2',
        category: 'eras',
        icon: '⛓️',
        title: 'Thời kỳ 3: Bắc thuộc lần I',
        subtitle: '179 TCN – 40 SCN · Kiên cường giữ gìn tiếng Việt & bản sắc văn hóa Lạc Việt',
        badge: '179 TCN–40',
        keywords: 'thoi ky 3 bac thuoc lan 1 giao chi cuu chan nhat nam giu gin ban sac',
        run: function () {
          openEraOrNavigate(2);
        }
      },
      {
        id: 'era-3',
        category: 'eras',
        icon: '🐘',
        title: 'Thời kỳ 4: Trưng Nữ Vương',
        subtitle: '40 – 43 SCN · Hai Bà Trưng phất cờ đại nghĩa tại Mê Linh, thu phục 65 thành trì',
        badge: '40–43 SCN',
        keywords: 'thoi ky 4 trung nu vuong hai ba trung trung trac trung nhi hat mon me linh khoi nghia',
        run: function () {
          openEraOrNavigate(3);
        }
      },
      {
        id: 'era-4',
        category: 'eras',
        icon: '⚔️',
        title: 'Thời kỳ 5: Kỷ nguyên Đại Việt',
        subtitle: '938 – 1858 · Từ đại thắng Bạch Đằng 938 qua các triều Ngô, Đinh, Lý, Trần, Lê, Tây Sơn, Nguyễn',
        badge: '938–1858',
        keywords: 'thoi ky 5 ky nguyen dai viet tu chu ngo dinh tien le ly tran le so tay son nguyen quang trung',
        run: function () {
          openEraOrNavigate(4);
        }
      },
      {
        id: 'era-5',
        category: 'eras',
        icon: '⭐',
        title: 'Thời kỳ 6: Thời đại Hồ Chí Minh',
        subtitle: '1945 – Nay · Cách mạng Tháng Tám, Điện Biên Phủ 1954, Đại thắng 1975 & Đổi mới',
        badge: '1945–Nay',
        keywords: 'thoi ky 6 thoi dai ho chi minh cach mang thang tam 1945 dien bien phu 1954 1975 doi moi doc lap',
        run: function () {
          openEraOrNavigate(5);
        }
      },

      /* ================= D. 6 DI TÍCH LỊCH SỬ QUỐC GIA (6) ================= */
      {
        id: 'her-thanglong',
        category: 'heritage',
        icon: '🏰',
        title: 'Hoàng Thành Thăng Long',
        subtitle: 'Di sản Văn hóa Thế giới UNESCO · Trung tâm quyền lực suốt 13 thế kỷ Đại Việt',
        badge: 'UNESCO · Hà Nội',
        keywords: 'di tich hoang thanh thang long ha noi doan mon dien kinh thien unesco ly thai to',
        run: function () {
          openTrangChinhModalOrNavigate('di-tich-thanglong', 'Di tích > Hoàng Thành Thăng Long');
        }
      },
      {
        id: 'her-coloa',
        category: 'heritage',
        icon: '🏹',
        title: 'Khu Di Tích Cổ Loa',
        subtitle: 'Di tích Quốc gia Đặc biệt · Kinh đô Âu Lạc, tòa thành 9 vòng xoáy ốc & mũi tên đồng',
        badge: 'Đông Anh · Hà Nội',
        keywords: 'di tich co loa thanh oc an duong vuong mui ten dong au lac dong anh',
        run: function () {
          openTrangChinhModalOrNavigate('di-tich-coloa', 'Di tích > Cổ Loa');
        }
      },
      {
        id: 'her-bachdang',
        category: 'heritage',
        icon: '🌊',
        title: 'Quần Thể Di Tích Bạch Đằng Giang',
        subtitle: 'Di tích Quốc gia Đặc biệt · Huyền thoại bãi cọc ngầm 3 lần đại thắng (938, 981, 1288)',
        badge: 'Hải Phòng · Quảng Ninh',
        keywords: 'di tich bach dang giang bai coc cao quy yen giang ngo quyen le hoan tran hung dao',
        run: function () {
          openTrangChinhModalOrNavigate('di-tich-bachdang', 'Di tích > Bạch Đằng Giang');
        }
      },
      {
        id: 'her-nhunguyet',
        category: 'heritage',
        icon: '🛡️',
        title: 'Phòng Tuyến Sông Như Nguyệt',
        subtitle: 'Di tích Lịch sử Quốc gia · Chiến tuyến sông Cầu 1077 & nơi vang vọng thơ thần Nam Quốc Sơn Hà',
        badge: 'Bắc Ninh · 1077',
        keywords: 'di tich phong tuyen song nhu nguyet song cau bac ninh ly thuong kiet nam quoc son ha',
        run: function () {
          openTrangChinhModalOrNavigate('di-tich-nhunguyet', 'Di tích > Sông Như Nguyệt');
        }
      },
      {
        id: 'her-hue',
        category: 'heritage',
        icon: '⛩️',
        title: 'Quần Thể Di Tích Cố Đô Huế',
        subtitle: 'Di sản Văn hóa Thế giới UNESCO · Kinh thành, Đại Nội, đàn Nam Giao & lăng tẩm triều Nguyễn',
        badge: 'UNESCO · Huế',
        keywords: 'di tich co do hue kinh thanh phu xuan dai noi tu cam thanh trieu nguyen unesco',
        run: function () {
          openTrangChinhModalOrNavigate('di-tich-hue', 'Di tích > Cố Đô Huế');
        }
      },
      {
        id: 'her-dienbienphu',
        category: 'heritage',
        icon: '⭐',
        title: 'Chiến Trường Điện Biên Phủ',
        subtitle: 'Di tích Quốc gia Đặc biệt · Đồi A1, hầm Đờ Cát & 56 ngày đêm lừng lẫy năm châu 1954',
        badge: 'Điện Biên · 1954',
        keywords: 'di tich chien truong dien bien phu 1954 doi a1 muong thanh vo nguyen giap',
        run: function () {
          openTrangChinhModalOrNavigate('di-tich-dienbienphu', 'Di tích > Điện Biên Phủ');
        }
      },

      /* ================= E. BẢO VẬT 3D & QUỐC BẢO TƯ LIỆU (7) ================= */
      {
        id: 'art-3d-room',
        category: 'artifacts',
        icon: '🏺',
        title: 'Bảo Vật 3D — Phòng Trưng Bày Tương Tác 360°',
        subtitle: 'Chiêm ngưỡng mô hình 3D WebGL xoay lật 360°, đổi ánh sáng cổ vật & nghe thuyết minh',
        badge: '3D 360°',
        keywords: 'bao vat 3d phong trung bay mo hinh 3d tuong tac 360 co vat bao tang webgl glb',
        run: function () {
          openTrangChinhModalOrNavigate('bao-vat-3d', 'Bảo tàng > Bảo Vật 3D', 'both');
        }
      },
      {
        id: 'art-3d-trong-dong',
        category: 'artifacts',
        icon: '🪘',
        title: 'Bảo Vật 3D: Trống Đồng Đông Sơn (Ngọc Lũ I)',
        subtitle: 'Bảo vật Quốc gia số 01 · Mô hình 3D mặt trời 14 tia, chim Lạc & thuyền chiến 2.500 năm',
        badge: 'Mô hình 3D',
        keywords: 'bao vat 3d trong dong dong son ngoc lu chim lac vua hung co vat so 1',
        run: function () {
          openTrangChinhModalOrNavigate('bao-vat-3d', 'Bảo tàng > Trống Đồng Đông Sơn 3D', 1);
        }
      },
      {
        id: 'art-3d-coc-bach-dang',
        category: 'artifacts',
        icon: '🪵',
        title: 'Bảo Vật 3D: Cọc Gỗ Bạch Đằng (1288)',
        subtitle: 'Mô hình 3D hiện vật cọc lim chiến trường Bạch Đằng Giang thời Trần Hưng Đạo',
        badge: 'Mô hình 3D',
        keywords: 'bao vat 3d coc go bach dang 1288 cao quy yen giang thuy chien',
        run: function () {
          openTrangChinhModalOrNavigate('bao-vat-3d', 'Bảo tàng > Cọc Gỗ Bạch Đằng 3D', 2);
        }
      },
      {
        id: 'art-museum-overview',
        category: 'artifacts',
        icon: '🏛️',
        title: 'Bảo Tàng Cổ Vật & Bản Đồ Di Sản Đại Việt',
        subtitle: 'Toàn cảnh các phân khu bảo tàng số, Ải Chi Lăng, Địa đạo Củ Chi & chủ quyền biển đảo',
        badge: 'Bảo tàng số',
        keywords: 'bao tang co vat di san ban do di san ai chi lang dia dao cu chi hoang sa truong sa',
        run: function () {
          openTrangChinhModalOrNavigate('bao-tang', 'Bảo tàng Cổ vật');
        }
      },
      {
        id: 'art-nam-quoc',
        category: 'artifacts',
        icon: '✍️',
        title: 'Thơ Thần Nam Quốc Sơn Hà (Khảo cứu & Ngâm thơ)',
        subtitle: 'Bản Tuyên ngôn Độc lập đầu tiên khẳng định chủ quyền Đại Việt bên sông Như Nguyệt',
        badge: 'Tư liệu gốc',
        keywords: 'tu lieu nam quoc son ha tho than song nui nuoc nam tuyen ngon doc lap dau tien ngam tho',
        run: function () {
          openTrangChinhModalOrNavigate('tu-lieu-namquoc', 'Bảo tàng > Nam Quốc Sơn Hà');
        }
      },
      {
        id: 'art-binh-ngo',
        category: 'artifacts',
        icon: '📜',
        title: 'Bình Ngô Đại Cáo — Nguyễn Trãi (1428)',
        subtitle: 'Thiên cổ hùng văn tổng kết khởi nghĩa Lam Sơn & bản Tuyên ngôn Độc lập thứ hai',
        badge: 'Tư liệu gốc',
        keywords: 'tu lieu binh ngo dai cao nguyen trai le loi lam son 1428 thien co hung van',
        run: function () {
          openTrangChinhModalOrNavigate('tu-lieu-chieu-hich', 'Bảo tàng > Bình Ngô Đại Cáo');
        }
      },
      {
        id: 'art-chau-ban',
        category: 'artifacts',
        icon: '🗺️',
        title: 'Châu Bản Triều Nguyễn & Đại Nam Nhất Thống Toàn Đồ',
        subtitle: 'Di sản Tư liệu Thế giới UNESCO khẳng định chủ quyền Hoàng Sa và Trường Sa của Việt Nam',
        badge: 'UNESCO · Chủ quyền',
        keywords: 'tu lieu chau ban trieu nguyen dai nam nhat thong toan do 1838 ban do co hoang sa truong sa bien dao',
        run: function () {
          openTrangChinhModalOrNavigate('tu-lieu-chau-ban', 'Bảo tàng > Châu bản Triều Nguyễn');
        }
      }
    ];

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      it.isCurrentPage = !!(it.pageKey && it.pageKey === currentKey);
      it._normTitle = normalizeVietnamese(it.title);
      it._normSub = normalizeVietnamese(it.subtitle);
      it._normKey = normalizeVietnamese(it.keywords);
    }

    return items;
  }

  function getRecentIds() {
    try {
      var raw = localStorage.getItem(RECENT_STORAGE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.slice(0, MAX_RECENT_ITEMS) : [];
    } catch (_) {
      return [];
    }
  }

  function recordRecentId(id) {
    if (!id) return;
    try {
      var prev = getRecentIds().filter(function (x) {
        return x !== id;
      });
      prev.unshift(id);
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(prev.slice(0, MAX_RECENT_ITEMS)));
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     4. THUẬT TOÁN TÌM KIẾM MỜ KHÔNG DẤU & TÔ SÁNG TỪ KHÓA
     ------------------------------------------------------------------------ */
  function scoreCommandItem(item, normQuery, tokens) {
    if (!normQuery) return 1;
    var score = 0;

    if (item._normTitle === normQuery) score += 200;
    else if (item._normTitle.indexOf(normQuery) === 0) score += 140;
    else if (item._normTitle.indexOf(normQuery) !== -1) score += 95;

    if (item._normKey.indexOf(normQuery) !== -1) score += 65;
    if (item._normSub.indexOf(normQuery) !== -1) score += 40;

    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      var inTitle = item._normTitle.indexOf(tk) !== -1;
      var inKey = item._normKey.indexOf(tk) !== -1;
      var inSub = item._normSub.indexOf(tk) !== -1;
      if (!inTitle && !inKey && !inSub) {
        return 0; // Mọi từ khóa thành phần đều phải khớp ít nhất một trường
      }
      if (inTitle) score += 28;
      else if (inKey) score += 16;
      else score += 8;
    }

    return score;
  }

  function highlightMatchedTitle(title, rawQuery) {
    var q = normalizeVietnamese(rawQuery);
    if (!q || q.length < 2) return escapeHtml(title);

    var chars = Array.from(title);
    var normChars = chars.map(function (ch) {
      return normalizeVietnamese(ch);
    });
    var normJoined = '';
    var indexMap = [];

    for (var i = 0; i < normChars.length; i++) {
      var seg = normChars[i];
      for (var k = 0; k < seg.length; k++) {
        normJoined += seg[k];
        indexMap.push(i);
      }
    }

    var matchIdx = normJoined.indexOf(q);
    if (matchIdx === -1) return escapeHtml(title);

    var startChar = indexMap[matchIdx];
    var endChar = indexMap[Math.min(normJoined.length - 1, matchIdx + q.length - 1)] + 1;
    if (startChar == null || endChar == null || startChar >= endChar) {
      return escapeHtml(title);
    }

    var before = chars.slice(0, startChar).join('');
    var middle = chars.slice(startChar, endChar).join('');
    var after = chars.slice(endChar).join('');
    return (
      escapeHtml(before) +
      '<mark class="dcls-cmd-item__mark">' +
      escapeHtml(middle) +
      '</mark>' +
      escapeHtml(after)
    );
  }

  /* ------------------------------------------------------------------------
     5. KHỞI TẠO SKIP-TO-CONTENT Ở ĐẦU <BODY> (T0127-T0130)
     ------------------------------------------------------------------------ */
  function initSkipToContent() {
    if (!document.body) return;
    if (
      document.querySelector(
        '.dcls-skip-link, .skip-link, .skip-to-content, a[href="#main"], a[href="#main-content"], [data-dcls-skip-link]'
      )
    ) {
      return;
    }

    var target =
      document.querySelector('main[id]') ||
      document.querySelector('main') ||
      document.querySelector('[role="main"]') ||
      document.getElementById('welcome-banner-3d') ||
      document.querySelector(
        '#screen-catalog, .main-container, #qah-main-feed, .container, #lobby-screen, .game-wrapper, #bd938-root, #splash'
      ) ||
      document.querySelector('body > section, body > div:not([aria-hidden="true"])');

    if (!target) return;

    if (!target.id) {
      target.id = 'dcls-main-content';
    }

    var skipLink = document.createElement('a');
    skipLink.id = 'dcls-skip-to-content';
    skipLink.className = 'dcls-skip-link';
    skipLink.setAttribute('data-dcls-skip-link', 'true');
    skipLink.href = '#' + target.id;
    skipLink.textContent = '⤵ Bỏ qua điều hướng, đến nội dung chính';

    skipLink.addEventListener('click', function (e) {
      var dest = document.getElementById(target.id);
      if (!dest) return;
      e.preventDefault();
      if (!dest.hasAttribute('tabindex')) {
        dest.setAttribute('tabindex', '-1');
        dest.setAttribute('data-dcls-skip-target', '-1');
      }
      dest.focus({ preventScroll: true });
      dest.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    });

    document.body.insertBefore(skipLink, document.body.firstChild);
  }

  /* ------------------------------------------------------------------------
     6. THANH TIẾN ĐỘ ĐỌC 2.5PX & NÚT BACK-TO-TOP VÒNG TRÒN (T0131-T0138)
     ------------------------------------------------------------------------ */
  var progressBarWrap = null;
  var backToTopBtn = null;
  var backToTopProgressCircle = null;
  var scrollRafPending = false;

  function updateReadingAndScrollUI() {
    scrollRafPending = false;
    if ((!progressBarWrap || !backToTopBtn) && document.body) {
      initScrollIndicators();
    }
    if (!progressBarWrap || !backToTopBtn) return;

    if (isFullscreenCanvasPage()) {
      progressBarWrap.classList.add('is-hidden-canvas');
      progressBarWrap.classList.remove('is-active');
      backToTopBtn.classList.add('is-hidden-canvas');
      backToTopBtn.classList.remove('is-visible');
      return;
    }

    progressBarWrap.classList.remove('is-hidden-canvas');
    backToTopBtn.classList.remove('is-hidden-canvas');

    if (document.body) {
      document.body.classList.toggle(
        'dcls-has-floating-music',
        !!document.getElementById('site-music-toggle')
      );
    }

    var docEl = document.documentElement;
    var scrollTop = window.scrollY || window.pageYOffset || docEl.scrollTop || 0;
    var scrollHeight = Math.max(
      docEl.scrollHeight || 0,
      document.body ? document.body.scrollHeight : 0
    );
    var clientHeight = window.innerHeight || docEl.clientHeight || 1;
    var maxScroll = scrollHeight - clientHeight;

    if (maxScroll <= 140) {
      progressBarWrap.classList.remove('is-active');
      progressBarWrap.style.setProperty('--dcls-scroll-ratio', '0');
      backToTopBtn.classList.remove('is-visible');
      return;
    }

    var ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
    progressBarWrap.classList.add('is-active');
    progressBarWrap.style.setProperty('--dcls-scroll-ratio', ratio.toFixed(4));

    if (backToTopProgressCircle) {
      var offset = RING_CIRCUMFERENCE * (1 - ratio);
      backToTopProgressCircle.style.strokeDashoffset = offset.toFixed(2);
    }

    var pct = Math.round(ratio * 100);
    if (scrollTop > 260) {
      backToTopBtn.classList.add('is-visible');
      backToTopBtn.setAttribute('aria-label', 'Cuộn lên đầu trang (' + pct + '%)');
      backToTopBtn.setAttribute('title', 'Lên đầu trang · Tiến độ đọc ' + pct + '%');
    } else {
      backToTopBtn.classList.remove('is-visible');
    }
  }

  function scheduleScrollUIUpdate() {
    if (scrollRafPending) return;
    scrollRafPending = true;
    window.requestAnimationFrame(updateReadingAndScrollUI);
  }

  function initScrollIndicators() {
    if (!document.body) return;
    document.body.classList.add('dcls-shell-ready');

    if (!document.getElementById('dcls-reading-progress')) {
      progressBarWrap = document.createElement('div');
      progressBarWrap.id = 'dcls-reading-progress';
      progressBarWrap.className = 'dcls-reading-progress';
      progressBarWrap.setAttribute('aria-hidden', 'true');
      progressBarWrap.innerHTML = '<div class="dcls-reading-progress__bar"></div>';
      document.body.appendChild(progressBarWrap);
    } else {
      progressBarWrap = document.getElementById('dcls-reading-progress');
    }

    if (!document.getElementById('dcls-back-to-top')) {
      backToTopBtn = document.createElement('button');
      backToTopBtn.type = 'button';
      backToTopBtn.id = 'dcls-back-to-top';
      backToTopBtn.className = 'dcls-back-to-top';
      backToTopBtn.setAttribute('aria-label', 'Cuộn lên đầu trang');
      backToTopBtn.setAttribute('title', 'Cuộn lên đầu trang');
      backToTopBtn.innerHTML =
        '<svg class="dcls-back-to-top__ring" viewBox="0 0 46 46" aria-hidden="true">' +
        '<circle class="dcls-back-to-top__track" cx="23" cy="23" r="20"></circle>' +
        '<circle class="dcls-back-to-top__progress" cx="23" cy="23" r="20"></circle>' +
        '</svg>' +
        '<svg class="dcls-back-to-top__arrow" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M12 19V5M5 12l7-7 7 7"></path>' +
        '</svg>';
      backToTopBtn.addEventListener('click', function () {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
      });
      document.body.appendChild(backToTopBtn);
    } else {
      backToTopBtn = document.getElementById('dcls-back-to-top');
    }

    backToTopProgressCircle = backToTopBtn.querySelector('.dcls-back-to-top__progress');

    window.addEventListener('scroll', scheduleScrollUIUpdate, { passive: true });
    window.addEventListener('resize', scheduleScrollUIUpdate, { passive: true });
    updateReadingAndScrollUI();
  }

  /* ------------------------------------------------------------------------
     7. NÚT TÌM KIẾM NHANH (.dcls-cmd-trigger) TỰ ĐỘNG HÒA NHẬP HEADER
     ------------------------------------------------------------------------ */
  function createTriggerButton(extraClass) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'dcls-cmd-trigger-btn';
    btn.className = 'dcls-cmd-trigger' + (extraClass ? ' ' + extraClass : '');
    btn.setAttribute('data-dcls-cmd-trigger', 'true');
    btn.setAttribute('data-allow-when-paused', 'true');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'dcls-cmd-palette');
    btn.setAttribute('aria-label', 'Tìm kiếm nhanh & Bảng lệnh (' + SHORTCUT_LABEL + ')');
    btn.setAttribute('title', 'Tìm kiếm nhanh 13 trang, thời kỳ, di tích, bảo vật 3D (' + SHORTCUT_LABEL + ')');
    btn.innerHTML =
      '<svg class="dcls-cmd-trigger__icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle cx="11" cy="11" r="7"></circle>' +
      '<path d="m20 20-3.5-3.5"></path>' +
      '</svg>' +
      '<span class="dcls-cmd-trigger__label">Tìm nhanh</span>' +
      '<kbd class="dcls-cmd-trigger__kbd" aria-hidden="true">' +
      escapeHtml(SHORTCUT_LABEL) +
      '</kbd>';
    return btn;
  }

  function initQuickSearchTrigger() {
    if (!document.body) return;
    if (
      document.querySelector(
        '[data-dcls-cmd-trigger], .dcls-cmd-trigger, .btn-cmd-palette, #btn-cmd-palette'
      )
    ) {
      return;
    }

    // 1. Sảnh Chính (.navbar__actions)
    var navActions = document.querySelector('.navbar__actions');
    if (navActions) {
      navActions.insertBefore(createTriggerButton(''), navActions.firstChild);
      return;
    }

    // 2. Quần Anh Hội (.qah-navbar__right)
    var qahRight = document.querySelector('.qah-navbar__right');
    if (qahRight) {
      qahRight.insertBefore(createTriggerButton('dcls-cmd-trigger--compact'), qahRight.firstChild);
      return;
    }

    // 3. Tàng Thư Các (.header-right), Thao Trường (.header-badges), Video (.header-actions)
    var stdHeaderRight = document.querySelector('.header-right, .header-badges, .header-actions');
    if (stdHeaderRight) {
      stdHeaderRight.insertBefore(createTriggerButton(''), stdHeaderRight.firstChild);
      return;
    }

    // 4. Sảnh Game, Sa Bàn 2D, Phòng Tuyến Như Nguyệt
    var gameHeaderRight = document.querySelector('.game-header__actions, .site-header__right');
    if (gameHeaderRight) {
      gameHeaderRight.insertBefore(createTriggerButton(''), gameHeaderRight.firstChild);
      return;
    }

    // 5. Sa Bàn 3D & Trận Đồ Nhập Vai
    var hudRight = document.querySelector('.hud-tools-right, .top-hud .hud-left');
    if (hudRight) {
      hudRight.appendChild(createTriggerButton('dcls-cmd-trigger--compact'));
      return;
    }

    // 6. Bạch Đằng 938 Mới (đặt trong .bd938-topline để tuyệt đối không động chạm #bd938-lock-overlay)
    var bd938Topline = document.querySelector('.bd938-topline');
    if (bd938Topline) {
      bd938Topline.appendChild(createTriggerButton('dcls-cmd-trigger--compact'));
      return;
    }

    // 7. Các trang không có thanh điều hướng đầu trang (index.html, dang-nhap.html)
    document.body.appendChild(createTriggerButton('dcls-cmd-trigger--floating'));
  }

  /* ------------------------------------------------------------------------
     8. GLOBAL COMMAND PALETTE (<dialog class="dcls-cmd-palette">) (T0142-T0147)
     ------------------------------------------------------------------------ */
  var dialogEl = null;
  var inputEl = null;
  var clearBtnEl = null;
  var filtersWrapEl = null;
  var listboxEl = null;
  var countEl = null;

  var activeCategory = 'all';
  var renderedFlatItems = [];
  var activeIndex = 0;
  var lastFocusedBeforeDialog = null;
  var suppressFocusRestore = false;

  function ensureCommandPaletteDialog() {
    if (dialogEl && document.body && document.body.contains(dialogEl)) {
      return dialogEl;
    }

    dialogEl = document.createElement('dialog');
    dialogEl.id = 'dcls-cmd-palette';
    dialogEl.className = 'dcls-cmd-palette';
    dialogEl.setAttribute('aria-labelledby', 'dcls-cmd-palette-title');

    dialogEl.innerHTML =
      '<div class="dcls-cmd-palette__panel">' +
      '<h2 id="dcls-cmd-palette-title" class="dcls-sr-only">Bảng lệnh và Tìm kiếm nhanh Dấu Chân Lịch Sử</h2>' +
      '<div class="dcls-cmd-palette__search-bar">' +
      '<svg class="dcls-cmd-palette__search-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle cx="11" cy="11" r="7"></circle>' +
      '<path d="m20 20-3.5-3.5"></path>' +
      '</svg>' +
      '<input type="search" id="dcls-cmd-input" class="dcls-cmd-palette__input" ' +
      'role="combobox" aria-expanded="true" aria-controls="dcls-cmd-listbox" aria-autocomplete="list" ' +
      'autocomplete="off" spellcheck="false" ' +
      'placeholder="Tìm 13 trang, 6 thời kỳ, 6 di tích, bảo vật 3D, Sử Quan Ảo…" />' +
      '<button type="button" id="dcls-cmd-clear-btn" class="dcls-cmd-clear" hidden aria-label="Xóa từ khóa tìm kiếm">Xóa</button>' +
      '<button type="button" id="dcls-cmd-close-btn" class="dcls-cmd-close" aria-label="Đóng bảng tìm kiếm nhanh (Esc)">Esc</button>' +
      '</div>' +
      '<div class="dcls-cmd-palette__filters" id="dcls-cmd-filters" role="toolbar" aria-label="Lọc danh mục tìm kiếm"></div>' +
      '<div class="dcls-cmd-palette__body" id="dcls-cmd-listbox" role="listbox" aria-label="Danh sách kết quả điều hướng và lệnh nhanh"></div>' +
      '<div class="dcls-cmd-palette__footer">' +
      '<div class="dcls-cmd-palette__hints" aria-hidden="true">' +
      '<span class="dcls-cmd-hint"><kbd class="dcls-cmd-kbd">↑</kbd><kbd class="dcls-cmd-kbd">↓</kbd> Di chuyển</span>' +
      '<span class="dcls-cmd-hint"><kbd class="dcls-cmd-kbd">↵</kbd> Mở ngay</span>' +
      '<span class="dcls-cmd-hint"><kbd class="dcls-cmd-kbd">Esc</kbd> Đóng</span>' +
      '</div>' +
      '<span class="dcls-cmd-palette__count" id="dcls-cmd-count" aria-live="polite"></span>' +
      '</div>' +
      '</div>';

    document.body.appendChild(dialogEl);

    inputEl = dialogEl.querySelector('#dcls-cmd-input');
    clearBtnEl = dialogEl.querySelector('#dcls-cmd-clear-btn');
    filtersWrapEl = dialogEl.querySelector('#dcls-cmd-filters');
    listboxEl = dialogEl.querySelector('#dcls-cmd-listbox');
    countEl = dialogEl.querySelector('#dcls-cmd-count');

    var closeBtn = dialogEl.querySelector('#dcls-cmd-close-btn');
    closeBtn.addEventListener('click', function () {
      closeDclsCommandPalette();
    });

    clearBtnEl.addEventListener('click', function () {
      inputEl.value = '';
      clearBtnEl.hidden = true;
      activeIndex = 0;
      renderCommandResults();
      inputEl.focus();
    });

    // Light-dismiss khi nhấp ra vùng ::backdrop bên ngoài khung .dcls-cmd-palette__panel
    dialogEl.addEventListener('click', function (e) {
      if (e.target === dialogEl) {
        closeDclsCommandPalette();
      }
    });

    dialogEl.addEventListener('close', function () {
      if (!suppressFocusRestore && lastFocusedBeforeDialog && typeof lastFocusedBeforeDialog.focus === 'function') {
        try {
          if (document.contains(lastFocusedBeforeDialog)) {
            lastFocusedBeforeDialog.focus({ preventScroll: true });
          }
        } catch (_) {}
      }
      suppressFocusRestore = false;
    });

    inputEl.addEventListener('input', function () {
      clearBtnEl.hidden = !inputEl.value;
      activeIndex = 0;
      renderCommandResults();
    });

    inputEl.addEventListener('keydown', handlePaletteInputKeydown);

    filtersWrapEl.addEventListener('click', function (e) {
      var chip = e.target.closest && e.target.closest('[data-cmd-cat]');
      if (!chip) return;
      activeCategory = chip.getAttribute('data-cmd-cat') || 'all';
      activeIndex = 0;
      renderCategoryChips(buildCommandCatalog());
      renderCommandResults();
      inputEl.focus();
    });

    listboxEl.addEventListener('mousemove', function (e) {
      var opt = e.target.closest && e.target.closest('.dcls-cmd-item[data-flat-idx]');
      if (!opt) return;
      var idx = parseInt(opt.getAttribute('data-flat-idx'), 10);
      if (Number.isFinite(idx) && idx !== activeIndex) {
        setActiveOptionIndex(idx, false);
      }
    });

    listboxEl.addEventListener('click', function (e) {
      var askBtn = e.target.closest && e.target.closest('[data-ask-su-quan]');
      if (askBtn) {
        var qText = (inputEl && inputEl.value ? inputEl.value.trim() : '');
        suppressFocusRestore = true;
        closeDclsCommandPalette();
        openSuQuanWithOptionalQuery(qText);
        return;
      }

      var opt = e.target.closest && e.target.closest('.dcls-cmd-item[data-flat-idx]');
      if (!opt) return;
      var idx = parseInt(opt.getAttribute('data-flat-idx'), 10);
      if (Number.isFinite(idx)) {
        executeRenderedCommand(idx);
      }
    });

    return dialogEl;
  }

  function renderCategoryChips(catalog) {
    if (!filtersWrapEl) return;
    var counts = {
      all: catalog.length,
      pages: 0,
      eras: 0,
      heritage: 0,
      artifacts: 0,
      actions: 0
    };
    for (var i = 0; i < catalog.length; i++) {
      var c = catalog[i].category;
      if (counts[c] != null) counts[c]++;
    }

    var order = ['all', 'pages', 'eras', 'heritage', 'artifacts', 'actions'];
    var html = '';
    for (var j = 0; j < order.length; j++) {
      var key = order[j];
      var pressed = activeCategory === key ? 'true' : 'false';
      html +=
        '<button type="button" class="dcls-cmd-filter" data-cmd-cat="' +
        key +
        '" aria-pressed="' +
        pressed +
        '">' +
        '<span>' +
        escapeHtml(CATEGORY_META[key].label) +
        '</span>' +
        '<span class="dcls-cmd-filter__count">' +
        counts[key] +
        '</span>' +
        '</button>';
    }
    filtersWrapEl.innerHTML = html;
  }

  function renderCommandResults() {
    if (!listboxEl || !inputEl) return;

    var catalog = buildCommandCatalog();
    var rawQuery = inputEl.value || '';
    var normQuery = normalizeVietnamese(rawQuery);
    var tokens = normQuery ? normQuery.split(' ').filter(Boolean) : [];

    var filtered = [];
    for (var i = 0; i < catalog.length; i++) {
      var item = catalog[i];
      if (activeCategory !== 'all' && item.category !== activeCategory) continue;
      var sc = scoreCommandItem(item, normQuery, tokens);
      if (sc > 0) {
        filtered.push({ item: item, score: sc });
      }
    }

    if (normQuery) {
      filtered.sort(function (a, b) {
        return b.score - a.score;
      });
    }

    renderedFlatItems = [];

    if (filtered.length === 0) {
      inputEl.removeAttribute('aria-activedescendant');
      if (countEl) countEl.textContent = '0 kết quả';
      listboxEl.innerHTML =
        '<div class="dcls-cmd-empty">' +
        '<div class="dcls-cmd-empty__icon" aria-hidden="true">🧭</div>' +
        '<p class="dcls-cmd-empty__title">Không tìm thấy mục khớp với “' +
        escapeHtml(rawQuery.trim()) +
        '”</p>' +
        '<p class="dcls-cmd-empty__desc">Thử từ khóa khác (ví dụ: Bạch Đằng, Cổ Loa, Trống đồng, Tàng Thư Các) hoặc hỏi trực tiếp Sử Quan Ảo.</p>' +
        '<button type="button" class="dcls-cmd-empty__su-quan-btn" data-ask-su-quan="true">' +
        '<span>📜</span><span>Hỏi Sử Quan Ảo về “' +
        escapeHtml(rawQuery.trim().slice(0, 48)) +
        '”</span>' +
        '</button>' +
        '</div>';
      return;
    }

    var groups = [];

    if (normQuery) {
      groups.push({
        key: 'search',
        title: 'Kết quả phù hợp nhất',
        entries: filtered.map(function (entry) {
          return entry.item;
        })
      });
    } else if (activeCategory !== 'all') {
      groups.push({
        key: activeCategory,
        title: CATEGORY_META[activeCategory].groupTitle,
        entries: filtered.map(function (entry) {
          return entry.item;
        })
      });
    } else {
      var recentIds = getRecentIds();
      var byId = {};
      for (var r = 0; r < filtered.length; r++) {
        byId[filtered[r].item.id] = filtered[r].item;
      }

      var recentItems = [];
      for (var k = 0; k < recentIds.length; k++) {
        if (byId[recentIds[k]]) {
          recentItems.push(byId[recentIds[k]]);
        }
      }
      if (recentItems.length > 0) {
        groups.push({
          key: 'recent',
          title: CATEGORY_META.recent.groupTitle,
          entries: recentItems
        });
      }

      var catOrder = ['actions', 'pages', 'eras', 'heritage', 'artifacts'];
      for (var cIdx = 0; cIdx < catOrder.length; cIdx++) {
        var catKey = catOrder[cIdx];
        var catEntries = [];
        for (var m = 0; m < filtered.length; m++) {
          if (filtered[m].item.category === catKey) {
            catEntries.push(filtered[m].item);
          }
        }
        if (catEntries.length > 0) {
          groups.push({
            key: catKey,
            title: CATEGORY_META[catKey].groupTitle,
            entries: catEntries
          });
        }
      }
    }

    var totalOptions = 0;
    for (var g = 0; g < groups.length; g++) {
      totalOptions += groups[g].entries.length;
    }

    if (activeIndex >= totalOptions || activeIndex < 0) {
      activeIndex = 0;
    }

    var html = '';
    var flatCursor = 0;

    for (var gi = 0; gi < groups.length; gi++) {
      var grp = groups[gi];
      var headingId = 'dcls-cmd-grp-' + grp.key;
      html +=
        '<div class="dcls-cmd-group" role="group" aria-labelledby="' +
        headingId +
        '">' +
        '<div class="dcls-cmd-group__heading" id="' +
        headingId +
        '">' +
        '<span>' +
        escapeHtml(grp.title) +
        '</span>' +
        '<span class="dcls-cmd-group__count">' +
        grp.entries.length +
        '</span>' +
        '</div>';

      for (var ei = 0; ei < grp.entries.length; ei++) {
        var cmd = grp.entries[ei];
        var isSel = flatCursor === activeIndex;
        var optDomId = 'dcls-cmd-opt-' + flatCursor;
        renderedFlatItems.push(cmd);

        var badgeHtml = '';
        if (cmd.isCurrentPage) {
          badgeHtml = '<span class="dcls-cmd-item__badge dcls-cmd-item__badge--current">Đang mở</span>';
        } else if (cmd.badge) {
          badgeHtml = '<span class="dcls-cmd-item__badge">' + escapeHtml(cmd.badge) + '</span>';
        }

        html +=
          '<button type="button" class="dcls-cmd-item" id="' +
          optDomId +
          '" role="option" aria-selected="' +
          (isSel ? 'true' : 'false') +
          '" data-flat-idx="' +
          flatCursor +
          '" data-cmd-id="' +
          escapeHtml(cmd.id) +
          '">' +
          '<span class="dcls-cmd-item__icon" aria-hidden="true">' +
          cmd.icon +
          '</span>' +
          '<span class="dcls-cmd-item__content">' +
          '<span class="dcls-cmd-item__title-row">' +
          '<span class="dcls-cmd-item__title">' +
          highlightMatchedTitle(cmd.title, rawQuery) +
          '</span>' +
          '</span>' +
          '<span class="dcls-cmd-item__subtitle">' +
          escapeHtml(cmd.subtitle) +
          '</span>' +
          '</span>' +
          '<span class="dcls-cmd-item__meta">' +
          badgeHtml +
          '<span class="dcls-cmd-item__enter" aria-hidden="true">↵</span>' +
          '</span>' +
          '</button>';

        flatCursor++;
      }

      html += '</div>';
    }

    listboxEl.innerHTML = html;
    inputEl.setAttribute('aria-activedescendant', 'dcls-cmd-opt-' + activeIndex);

    if (countEl) {
      countEl.textContent = filtered.length + ' mục sẵn sàng';
    }
  }

  function setActiveOptionIndex(nextIdx, scrollIntoViewNeeded) {
    var total = renderedFlatItems.length;
    if (total === 0 || !listboxEl) return;

    var wrapped = ((nextIdx % total) + total) % total;
    var prevEl = listboxEl.querySelector('#dcls-cmd-opt-' + activeIndex);
    if (prevEl) prevEl.setAttribute('aria-selected', 'false');

    activeIndex = wrapped;
    var currEl = listboxEl.querySelector('#dcls-cmd-opt-' + activeIndex);
    if (currEl) {
      currEl.setAttribute('aria-selected', 'true');
      if (inputEl) inputEl.setAttribute('aria-activedescendant', currEl.id);
      if (scrollIntoViewNeeded && typeof currEl.scrollIntoView === 'function') {
        currEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function executeRenderedCommand(flatIdx) {
    var cmd = renderedFlatItems[flatIdx];
    if (!cmd || typeof cmd.run !== 'function') return;

    if (cmd.category !== 'actions') {
      recordRecentId(cmd.id);
    }

    suppressFocusRestore = true;
    closeDclsCommandPalette();
    cmd.run();
  }

  function handlePaletteInputKeydown(e) {
    if (e.key === 'ArrowDown' || (e.ctrlKey && e.key.toLowerCase() === 'n')) {
      e.preventDefault();
      setActiveOptionIndex(activeIndex + 1, true);
      return;
    }
    if (e.key === 'ArrowUp' || (e.ctrlKey && e.key.toLowerCase() === 'p')) {
      e.preventDefault();
      setActiveOptionIndex(activeIndex - 1, true);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (renderedFlatItems.length > 0) {
        executeRenderedCommand(activeIndex);
      } else if (inputEl && inputEl.value.trim()) {
        var qText = inputEl.value.trim();
        suppressFocusRestore = true;
        closeDclsCommandPalette();
        openSuQuanWithOptionalQuery(qText);
      }
      return;
    }
  }

  function openDclsCommandPalette(initialFilterOrQuery) {
    if (!document.body) return;
    var dlg = ensureCommandPaletteDialog();

    if (!dlg.open) {
      lastFocusedBeforeDialog = document.activeElement;
    }

    activeCategory = 'all';
    activeIndex = 0;

    if (typeof initialFilterOrQuery === 'string' && initialFilterOrQuery.trim()) {
      if (CATEGORY_META[initialFilterOrQuery] && initialFilterOrQuery !== 'recent') {
        activeCategory = initialFilterOrQuery;
        inputEl.value = '';
      } else {
        inputEl.value = initialFilterOrQuery;
      }
    } else {
      inputEl.value = '';
    }

    clearBtnEl.hidden = !inputEl.value;
    renderCategoryChips(buildCommandCatalog());
    renderCommandResults();

    if (!dlg.open) {
      try {
        if (typeof dlg.showModal === 'function') {
          dlg.showModal();
        } else {
          dlg.setAttribute('open', '');
        }
      } catch (_) {
        dlg.setAttribute('open', '');
      }
    }

    if (listboxEl) listboxEl.scrollTop = 0;
    setTimeout(function () {
      if (inputEl) inputEl.focus();
    }, 15);
  }

  function closeDclsCommandPalette() {
    if (!dialogEl || !dialogEl.open) return;
    try {
      if (typeof dialogEl.close === 'function') {
        dialogEl.close();
      } else {
        dialogEl.removeAttribute('open');
      }
    } catch (_) {
      dialogEl.removeAttribute('open');
    }
  }

  function toggleDclsCommandPalette() {
    if (dialogEl && dialogEl.open) {
      closeDclsCommandPalette();
    } else {
      openDclsCommandPalette();
    }
  }

  /* ------------------------------------------------------------------------
     9. LẮNG NGHE PHÍM TẮT TOÀN CỤC (CTRL+K / CMD+K) & DELEGATION SỰ KIỆN
     ------------------------------------------------------------------------ */
  function bindGlobalListeners() {
    document.addEventListener(
      'keydown',
      function (e) {
        if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && String(e.key).toLowerCase() === 'k') {
          e.preventDefault();
          e.stopPropagation();
          toggleDclsCommandPalette();
        }
      },
      true
    );

    document.addEventListener('click', function (e) {
      var trigger =
        e.target &&
        e.target.closest &&
        e.target.closest(
          '[data-dcls-cmd-trigger], [data-cmd-palette], .dcls-cmd-trigger, .btn-cmd-palette, #btn-cmd-palette'
        );
      if (trigger) {
        e.preventDefault();
        openDclsCommandPalette(trigger.getAttribute('data-cmd-filter') || '');
      }
    });

    window.addEventListener('dcls-theme-change', function () {
      if (dialogEl && dialogEl.open) {
        renderCommandResults();
      }
    });

    window.addEventListener('sitemusic:navigated', function () {
      scheduleScrollUIUpdate();
      consumePendingCrossPageIntent();
    });

    window.addEventListener('pageshow', function () {
      scheduleScrollUIUpdate();
      consumePendingCrossPageIntent();
    });
  }

  /* ------------------------------------------------------------------------
     10. KHỞI ĐỘNG HỆ THỐNG APP SHELL & XUẤT PUBLIC API LÊN WINDOW
     ------------------------------------------------------------------------ */
  function bootAppShell() {
    initSkipToContent();
    initScrollIndicators();
    initQuickSearchTrigger();
    ensureCommandPaletteDialog();
    consumePendingCrossPageIntent();
  }

  bindGlobalListeners();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAppShell);
  } else {
    bootAppShell();
  }

  window.openDclsCommandPalette = openDclsCommandPalette;
  window.closeDclsCommandPalette = closeDclsCommandPalette;
  window.toggleDclsCommandPalette = toggleDclsCommandPalette;
  window.DclsAppShell = {
    agentId: 'A07',
    taskRange: 'T0127-T0147',
    openCommandPalette: openDclsCommandPalette,
    closeCommandPalette: closeDclsCommandPalette,
    toggleCommandPalette: toggleDclsCommandPalette,
    resolveRootHref: resolveRootHref,
    isSubdirGame938: isSubdirGame938,
    refreshScrollIndicators: updateReadingAndScrollUI
  };
})();
