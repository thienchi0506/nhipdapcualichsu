/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE DESIGN SYSTEM
 * File        : ui-pages/trang-chinh-ditich.js
 * Agent ID    : A16 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Mục Chính   : 2 (Quản lý bởi Tổng Công Trình Sư LEAD-02)
 * Task Range  : T0316–T0336
 * Scope       : Nâng cấp Bản đồ Tọa độ Di sản (#ditich-tab-map),
 *               Lưới 6 Đại Di Tích (#ditich-tab-grid) &
 *               6 Hồ sơ Chuyên khảo (#wrapper-tab-ditich-*, #ditich-reader-*)
 *               trên trang-chinh.html.
 * Guarantees  :
 *   - Bảo toàn 100% ID, hàm toàn cục (`chuyenTabDiTich`, `moModalChiTietDiTich`,
 *     `capNhatGiaoDienBanDoDiTich`, `chonMocThoiGianBanDo`, `chonDiaDanhBanDo`)
 *     và dữ liệu học thuật gốc.
 *   - Tương thích mọi thứ tự nạp script (<head>, defer, cuối <body>).
 *   - Chuẩn WAI-ARIA Tabs, điều hướng phím mũi tên, vùng chạm >= 44x44px,
 *     sóng Radar Pulse compositor-only & lối tắt ngữ cảnh Sa Bàn / Sử Quan Ảo.
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || global.__DCLS_TRANG_CHINH_DITICH_A16__) {
    return;
  }
  global.__DCLS_TRANG_CHINH_DITICH_A16__ = '1.0.0';

  /* ------------------------------------------------------------------------
     1. CƠ SỞ DỮ LIỆU ĐỊNH DANH, TỌA ĐỘ & LIÊN KẾT NGỮ CẢNH (T0316–T0336)
     ------------------------------------------------------------------------ */
  var MONUMENT_ORDER = [
    'thanglong',
    'coloa',
    'bachdang',
    'nhunguyet',
    'hue',
    'dienbienphu'
  ];

  var MAP_ID_TO_TAB = {
    'thang-long': 'thanglong',
    'co-loa': 'coloa',
    'bach-dang': 'bachdang',
    'nhu-nguyet': 'nhunguyet',
    'hue': 'hue',
    'dien-bien-phu': 'dienbienphu'
  };

  var HERITAGE_PROFILES = {
    thanglong: {
      index: '01',
      tabKey: 'thanglong',
      mapId: 'thang-long',
      shortLabel: 'Hoàng Thành Thăng Long',
      rankCode: 'UNESCO #1328 · QGĐB 2009',
      coords: '21°02′22″B · 105°50′14″Đ',
      coordsNote: '19C Hoàng Diệu, Ba Đình, Hà Nội',
      era: '1010 – 1789',
      eraNote: '13 thế kỷ trung tâm quyền lực',
      scale: '18,395 ha vùng lõi',
      scaleNote: 'Vùng đệm bảo tồn: 108 ha',
      cardQuick: {
        type: 'modal',
        loai: 'bao-vat-3d',
        bc: 'Bảo tàng > Bảo Vật 3D',
        label: '🏺 Bảo Vật 3D'
      },
      suQuanPrompt:
        'Ý nghĩa lịch sử của Chiếu dời đô năm 1010 và giá trị tầng văn hóa khảo cổ 18 Hoàng Diệu tại Hoàng thành Thăng Long là gì?',
      contextLinks: [
        {
          kind: 'modal',
          variant: 'saban',
          loai: 'bao-vat-3d',
          bc: 'Bảo tàng > Bảo Vật 3D',
          label: '🏺 Phòng Bảo Vật 3D Hoàng Cung'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'tang-thu-cac.html',
          label: '📖 Bài Học Tàng Thư Các'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'thao-truong.html',
          label: '🎯 Luyện Đề Thao Trường'
        }
      ]
    },

    coloa: {
      index: '02',
      tabKey: 'coloa',
      mapId: 'co-loa',
      shortLabel: 'Thành Cổ Loa',
      rankCode: 'QG Đặc Biệt · 1419/QĐ-TTg',
      coords: '21°06′48″B · 105°52′24″Đ',
      coordsNote: 'Đông Anh, Thủ đô Hà Nội',
      era: 'TK III TCN & 939',
      eraNote: 'Kinh đô Âu Lạc & Vương triều Ngô',
      scale: '~500 ha bảo tồn',
      scaleNote: '3 vòng thành ốc: 8km · 6,5km · 1,65km',
      cardQuick: {
        type: 'modal',
        loai: 'tu-lieu-hien-vat',
        bc: 'Bảo tàng > Trống Đồng Ngọc Lũ',
        label: '🪘 Cổ Vật Đông Sơn'
      },
      suQuanPrompt:
        'Cấu trúc quân sự 3 vòng thành xoáy ốc Cổ Loa và phát hiện kho mũi tên đồng Cầu Vực chứng minh điều gì về nhà nước Âu Lạc?',
      contextLinks: [
        {
          kind: 'href',
          variant: 'saban',
          href: 'tran-do-nhap-vai.html',
          label: '🏹 Nhập Vai Trận Đồ Cổ Đại'
        },
        {
          kind: 'modal',
          variant: 'default',
          loai: 'tu-lieu-hien-vat',
          bc: 'Bảo tàng > Trống Đồng Ngọc Lũ',
          label: '🪘 Di Vật Văn Minh Đông Sơn'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'tang-thu-cac.html',
          label: '📖 Bài Học Tàng Thư Các'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'thao-truong.html',
          label: '🎯 Luyện Đề Thao Trường'
        }
      ]
    },

    bachdang: {
      index: '03',
      tabKey: 'bachdang',
      mapId: 'bach-dang',
      shortLabel: 'Bạch Đằng Giang',
      rankCode: 'QG Đặc Biệt · 3 Đại Thắng',
      coords: '20°56′18″B · 106°45′42″Đ',
      coordsNote: 'Tràng Kênh (Hải Phòng) & Quảng Yên',
      era: '938 · 981 · 1288',
      eraNote: 'Ngô Quyền · Lê Hoàn · Trần Hưng Đạo',
      scale: '20 ha Tràng Kênh',
      scaleNote: 'Tuyến sông lịch sử dài 43 km',
      cardQuick: {
        type: 'href',
        href: 'sa-ban-3d.html',
        label: '🚀 Sa Bàn 3D'
      },
      suQuanPrompt:
        'Vì sao địa thế thủy văn và chế độ nhật triều sông Bạch Đằng làm nên cả 3 trận đại thắng năm 938, 981 và 1288?',
      contextLinks: [
        {
          kind: 'href',
          variant: 'saban',
          href: 'sa-ban-3d.html',
          label: '🚀 Sa Bàn 3D Bạch Đằng 938'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'sa-ban.html',
          label: '⚔️ Sa Bàn Chiến Thuật 2D'
        },
        {
          kind: 'modal',
          variant: 'default',
          loai: 'tu-lieu-baicoc',
          bc: 'Tư liệu > Bãi Cọc Bạch Đằng',
          label: '🪵 Hồ Sơ Bãi Cọc Khảo Cổ'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'thao-truong.html',
          label: '🎯 Luyện Đề Thủy Chiến'
        }
      ]
    },

    nhunguyet: {
      index: '04',
      tabKey: 'nhunguyet',
      mapId: 'nhu-nguyet',
      shortLabel: 'Sông Như Nguyệt',
      rankCode: 'Cụm Di Tích QG · 28-VH/QĐ',
      coords: '21°13′45″B · 105°58′12″Đ',
      coordsNote: 'Yên Phong & TP. Bắc Ninh (Sông Cầu)',
      era: '1075 – 1077',
      eraNote: 'Kháng chiến chống Tống thời Lý',
      scale: '~100 km chiến lũy',
      scaleNote: 'Trọng tâm 30 km Như Nguyệt – Thị Cầu',
      cardQuick: {
        type: 'href',
        href: 'sa-ban-nhu-nguyet.html',
        label: '🛡️ Sa Bàn 1077'
      },
      suQuanPrompt:
        'Nghệ thuật quân sự Tiên phát chế nhân và cấu trúc chiến lũy tre sông Như Nguyệt năm 1077 của Lý Thường Kiệt có gì đặc sắc?',
      contextLinks: [
        {
          kind: 'href',
          variant: 'saban',
          href: 'sa-ban-nhu-nguyet.html',
          label: '🛡️ Sa Bàn Chiến Dịch Như Nguyệt'
        },
        {
          kind: 'modal',
          variant: 'default',
          loai: 'tu-lieu-namquoc',
          bc: 'Tư liệu > Nam Quốc Sơn Hà',
          label: '✍️ Thơ Thần Nam Quốc Sơn Hà'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'tang-thu-cac.html',
          label: '📖 Bài Học Tàng Thư Các'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'thao-truong.html',
          label: '🎯 Luyện Đề Thao Trường'
        }
      ]
    },

    hue: {
      index: '05',
      tabKey: 'hue',
      mapId: 'hue',
      shortLabel: 'Cố Đô Huế',
      rankCode: 'UNESCO #678 (1993) · QGĐB',
      coords: '16°28′10″B · 107°34′40″Đ',
      coordsNote: 'Đôi bờ sông Hương, TP. Huế',
      era: '1802 – 1945',
      eraNote: '143 năm · 13 triều vua Nguyễn',
      scale: '520 ha Kinh thành',
      scaleNote: 'Kinh thành · Hoàng thành · Tử Cấm thành',
      cardQuick: {
        type: 'modal',
        loai: 'tu-lieu-chau-ban',
        bc: 'Bảo tàng > Châu bản Triều Nguyễn',
        label: '📜 Châu Bản'
      },
      suQuanPrompt:
        'Giá trị kiến trúc quy hoạch phong thủy và di sản tư liệu UNESCO của Quần thể di tích Cố đô Huế dưới triều Nguyễn có điểm gì nổi bật?',
      contextLinks: [
        {
          kind: 'modal',
          variant: 'saban',
          loai: 'tu-lieu-chau-ban',
          bc: 'Bảo tàng > Châu bản Triều Nguyễn',
          label: '📜 Châu Bản & Mộc Bản UNESCO'
        },
        {
          kind: 'modal',
          variant: 'default',
          loai: 'tu-lieu-ban-do',
          bc: 'Bảo tàng > Bản đồ cổ Đại Việt',
          label: '🗺️ Đại Nam Nhất Thống Toàn Đồ'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'tang-thu-cac.html',
          label: '📖 Bài Học Tàng Thư Các'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'thao-truong.html',
          label: '🎯 Luyện Đề Thao Trường'
        }
      ]
    },

    dienbienphu: {
      index: '06',
      tabKey: 'dienbienphu',
      mapId: 'dien-bien-phu',
      shortLabel: 'Điện Biên Phủ',
      rankCode: 'QG Đặc Biệt · 1272/QĐ-TTg',
      coords: '21°23′14″B · 103°01′08″Đ',
      coordsNote: 'Mường Thanh & Mường Phăng, Điện Biên',
      era: '13/03 – 07/05/1954',
      eraNote: '56 ngày đêm chấn động địa cầu',
      scale: '46 di tích thành phần',
      scaleNote: 'Quy hoạch tổng thể bảo tồn 358 ha',
      cardQuick: {
        type: 'href',
        href: 'sanh-game.html',
        label: '🎮 Chiến Dịch'
      },
      suQuanPrompt:
        'Vì sao quyết định chuyển từ Đánh nhanh thắng nhanh sang Đánh chắc tiến chắc là bước ngoặt quyết định thắng lợi Chiến dịch Điện Biên Phủ 1954?',
      contextLinks: [
        {
          kind: 'href',
          variant: 'saban',
          href: 'sanh-game.html',
          label: '🎮 Sảnh Chiến Dịch Lịch Sử'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'tang-thu-cac.html',
          label: '📖 Bài Học Tàng Thư Các'
        },
        {
          kind: 'href',
          variant: 'default',
          href: 'thao-truong.html',
          label: '🎯 Luyện Đề Kháng Chiến'
        }
      ]
    }
  };

  /* Bổ sung tọa độ & lối tắt ngữ cảnh cho 3 địa danh riêng trên Bản đồ Di sản */
  var EXTRA_MAP_POINTS = {
    'chi-lang': {
      coords: '21°34′12″B · 106°34′20″Đ',
      ten: 'Ải Chi Lăng',
      suQuanPrompt:
        'Trận phục kích Chi Lăng – Xương Giang năm 1427 có ý nghĩa quyết định như thế nào đối với thắng lợi của khởi nghĩa Lam Sơn?',
      extraLinks: [
        {
          kind: 'modal',
          loai: 'tu-lieu-chieu-hich',
          bc: 'Tư liệu > Bình Ngô Đại Cáo',
          label: '📜 Đọc Bình Ngô Đại Cáo →'
        }
      ]
    },
    'cu-chi': {
      coords: '11°08′32″B · 106°27′45″Đ',
      ten: 'Địa Đạo Củ Chi',
      suQuanPrompt:
        'Hệ thống công sự ngầm dài hơn 250km tại Địa đạo Củ Chi thể hiện nghệ thuật chiến tranh nhân dân Việt Nam độc đáo ra sao?',
      extraLinks: [
        {
          kind: 'href',
          href: 'sanh-game.html',
          label: '🎮 Sảnh Chiến Dịch →'
        }
      ]
    },
    'hoang-sa-truong-sa': {
      coords: '16°32′00″B · 111°38′00″Đ',
      ten: 'Quần Đảo Hoàng Sa & Trường Sa',
      suQuanPrompt:
        'Những bằng chứng lịch sử và pháp lý tiêu biểu nào khẳng định chủ quyền Việt Nam đối với hai quần đảo Hoàng Sa và Trường Sa?',
      extraLinks: [
        {
          kind: 'modal',
          loai: 'tu-lieu-chau-ban',
          bc: 'Bảo tàng > Châu bản Triều Nguyễn',
          label: '📜 Châu Bản Chủ Quyền →'
        },
        {
          kind: 'modal',
          loai: 'tu-lieu-ban-do',
          bc: 'Bảo tàng > Bản đồ cổ Đại Việt',
          label: '🗺️ Bản Đồ Cổ 1838 →'
        }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     2. TIỆN ÍCH AN TOÀN & API NGỮ CẢNH TOÀN CỤC (T0322–T0334)
     ------------------------------------------------------------------------ */
  function escapeHtml(val) {
    return String(val == null ? '' : val).replace(/[&<>"']/g, function (ch) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[ch];
    });
  }

  function sanitizeInlineTransition(el) {
    if (!el || !el.style) return;
    if (el.style.transition && el.style.transition.indexOf('all') !== -1) {
      el.style.transition = '';
    }
  }

  /**
   * Đảm bảo Sử Quan Ảo luôn hiển thị nổi bên trên `#antique-modal-overlay`
   * dù trang đang ở thang z-index cũ (9999999) hay chuẩn mới (--z-modal: 2000).
   */
  function ensureSuQuanAboveModal() {
    var antiqueOverlay = document.getElementById('antique-modal-overlay');
    var sqOverlay = document.getElementById('dcls-su-quan-modal-overlay');
    if (!antiqueOverlay || !sqOverlay) return;

    var antiqueZ = parseInt(global.getComputedStyle(antiqueOverlay).zIndex, 10) || 0;
    var sqZ = parseInt(global.getComputedStyle(sqOverlay).zIndex, 10) || 0;
    if (antiqueOverlay.classList.contains('open') && antiqueZ >= sqZ && antiqueZ > 0) {
      sqOverlay.style.setProperty('z-index', String(antiqueZ + 20), 'important');
    }
  }

  /**
   * API Ngữ cảnh 1: Vấn đàm Sử Quan Ảo trực tiếp từ Hồ sơ / Thẻ / Bản đồ Di tích
   */
  global.thinhSuQuanDiTich = function (tenDiTich, cauHoiTuyChinh, event) {
    if (event) {
      if (event.preventDefault) event.preventDefault();
      if (event.stopPropagation) event.stopPropagation();
    }
    var promptText =
      cauHoiTuyChinh ||
      'Xin Sử Quan phân tích giá trị lịch sử, quân sự và văn hóa tiêu biểu của ' +
        (tenDiTich || 'di tích này') +
        ' trong lịch sử dân tộc Việt Nam.';

    if (typeof global.moModalSuQuanAo === 'function') {
      global.moModalSuQuanAo();
      ensureSuQuanAboveModal();
      setTimeout(function () {
        ensureSuQuanAboveModal();
        var input = document.getElementById('dcls-sq-input');
        if (input) {
          input.value = promptText.slice(0, 250);
          if (typeof global.capNhatBoDemKyTu === 'function') {
            global.capNhatBoDemKyTu(input.value);
          }
          input.focus();
          try {
            input.setSelectionRange(input.value.length, input.value.length);
          } catch (_) {
            /* ignore selection error on older engines */
          }
        }
      }, 220);
    }
  };

  /**
   * API Ngữ cảnh 2: Định vị trực tiếp một Di tích lên Bản đồ Tọa độ kèm sóng Radar Pulse
   */
  global.dinhViDiTichTrenBanDo = function (mapId, event) {
    if (event) {
      if (event.preventDefault) event.preventDefault();
      if (event.stopPropagation) event.stopPropagation();
    }
    var resolvedMapId = mapId || 'thang-long';
    if (HERITAGE_PROFILES[resolvedMapId]) {
      resolvedMapId = HERITAGE_PROFILES[resolvedMapId].mapId;
    }

    if (
      !document.getElementById('ditich-tab-map') &&
      typeof global.moModalDuLieu === 'function'
    ) {
      global.moModalDuLieu('di-tich-map', 'Di tích > Bản đồ di sản');
    }
    if (typeof global.chonMocThoiGianBanDo === 'function') {
      global.chonMocThoiGianBanDo('all');
    }
    if (typeof global.chonDiaDanhBanDo === 'function') {
      global.chonDiaDanhBanDo(resolvedMapId);
    }
    if (typeof global.chuyenTabDiTich === 'function') {
      global.chuyenTabDiTich('map');
    }
  };

  /**
   * API Ngữ cảnh 3: Mở Tư liệu gốc / Bảo vật 3D liên quan mà không xung đột sự kiện thẻ cha
   */
  global.moTuLieuNguCanhDiTich = function (loai, bc, event) {
    if (event) {
      if (event.preventDefault) event.preventDefault();
      if (event.stopPropagation) event.stopPropagation();
    }
    if (typeof global.moModalDuLieu === 'function') {
      global.moModalDuLieu(loai, bc);
    }
  };

  /* ------------------------------------------------------------------------
     3. HỖ TRỢ ĐIỀU HƯỚNG BÀN PHÍM WAI-ARIA CHO TABLIST (T0319)
     ------------------------------------------------------------------------ */
  function attachRovingTablistKeys(tablistEl) {
    if (!tablistEl || tablistEl.dataset.dclsKeybound === '1') return;
    tablistEl.dataset.dclsKeybound = '1';

    tablistEl.addEventListener('keydown', function (e) {
      var key = e.key;
      if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') {
        return;
      }
      var tabs = Array.prototype.slice.call(
        tablistEl.querySelectorAll('button:not([disabled]), [role="tab"]:not([disabled])')
      );
      if (!tabs.length) return;

      var idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;

      e.preventDefault();
      var nextIdx = idx;
      if (key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (key === 'Home') nextIdx = 0;
      else if (key === 'End') nextIdx = tabs.length - 1;

      var targetBtn = tabs[nextIdx];
      if (targetBtn) {
        targetBtn.focus();
        targetBtn.click();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. CHUẨN HÓA THANH CHUYỂN ĐỔI BẢN ĐỒ / LƯỚI DI TÍCH KIỂU SEGMENTED CONTROL
        & THANH CHỌN NHANH 6 HỒ SƠ CHUYÊN KHẢO (T0318–T0320)
     ------------------------------------------------------------------------ */
  function detectCurrentActiveDiTichTab() {
    var candidates = ['map', 'grid'].concat(MONUMENT_ORDER);
    for (var i = 0; i < candidates.length; i++) {
      var k = candidates[i];
      var btn = document.getElementById('btn-tab-ditich-' + k);
      if (btn && btn.classList.contains('active')) {
        return k;
      }
    }
    var mapWrap = document.getElementById('ditich-tab-map');
    if (mapWrap && mapWrap.style.display !== 'none') return 'map';
    return 'grid';
  }

  function syncSegmentedDeckState(activeTabKey) {
    var current = activeTabKey || detectCurrentActiveDiTichTab();
    var allTabs = {
      map: 'ditich-tab-map',
      grid: 'ditich-tab-grid',
      thanglong: 'wrapper-tab-ditich-thanglong',
      coloa: 'wrapper-tab-ditich-coloa',
      bachdang: 'wrapper-tab-ditich-bachdang',
      nhunguyet: 'wrapper-tab-ditich-nhunguyet',
      hue: 'wrapper-tab-ditich-hue',
      dienbienphu: 'wrapper-tab-ditich-dienbienphu'
    };

    Object.keys(allTabs).forEach(function (key) {
      var btn = document.getElementById('btn-tab-ditich-' + key);
      var wrap = document.getElementById(allTabs[key]);
      var isMatch = key === current;

      if (btn) {
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        btn.classList.toggle('active', isMatch);
      }
      if (wrap) {
        wrap.hidden = !isMatch;
        wrap.classList.toggle('is-hidden', !isMatch);
        wrap.setAttribute('aria-hidden', isMatch ? 'false' : 'true');
      }
    });

    var statusLabel = document.getElementById('dcls-ditich-deck-status-text');
    if (statusLabel) {
      if (current === 'map') {
        statusLabel.textContent = 'Không gian: Bản Đồ Tọa Độ & Trục Thời Gian';
      } else if (current === 'grid') {
        statusLabel.textContent = 'Không gian: Lưới 6 Đại Di Tích Quốc Gia';
      } else if (HERITAGE_PROFILES[current]) {
        var prof = HERITAGE_PROFILES[current];
        statusLabel.textContent =
          'Hồ sơ ' + prof.index + '/06 · ' + prof.shortLabel;
      }
    }
  }

  function enhanceDiTichControlDeck() {
    var btnMap = document.getElementById('btn-tab-ditich-map');
    var btnGrid = document.getElementById('btn-tab-ditich-grid');
    if (!btnMap || !btnGrid) return;

    var tabsRoot = btnMap.closest('.modal-tabs');
    if (!tabsRoot) return;

    if (tabsRoot.dataset.dclsDitichDeck !== '1') {
      tabsRoot.dataset.dclsDitichDeck = '1';
      tabsRoot.classList.add('dcls-ditich-control-deck');

      var deckTop = document.createElement('div');
      deckTop.className = 'dcls-ditich-deck-top';

      var segGroup = document.createElement('div');
      segGroup.className = 'dcls-ditich-segmented';
      segGroup.setAttribute('role', 'tablist');
      segGroup.setAttribute('aria-label', 'Chuyển đổi Bản đồ di sản và Lưới di tích');

      btnMap.setAttribute('type', 'button');
      btnMap.setAttribute('role', 'tab');
      btnMap.setAttribute('aria-controls', 'ditich-tab-map');
      btnMap.innerHTML =
        '<span>🗺️ Bản Đồ Di Sản</span><span class="dcls-seg-count">9 điểm</span>';

      btnGrid.setAttribute('type', 'button');
      btnGrid.setAttribute('role', 'tab');
      btnGrid.setAttribute('aria-controls', 'ditich-tab-grid');
      btnGrid.innerHTML =
        '<span>🏛️ Lưới Di Tích</span><span class="dcls-seg-count">6 hồ sơ</span>';

      segGroup.appendChild(btnMap);
      segGroup.appendChild(btnGrid);

      var deckMeta = document.createElement('div');
      deckMeta.className = 'dcls-ditich-deck-meta';
      deckMeta.setAttribute('aria-live', 'polite');
      deckMeta.innerHTML =
        '<span class="dcls-ditich-deck-meta__dot" aria-hidden="true"></span>' +
        '<span id="dcls-ditich-deck-status-text">Không gian Di sản Đại Việt</span>';

      deckTop.appendChild(segGroup);
      deckTop.appendChild(deckMeta);

      var monoStrip = document.createElement('div');
      monoStrip.className = 'dcls-ditich-monograph-strip';
      monoStrip.setAttribute('role', 'tablist');
      monoStrip.setAttribute('aria-label', 'Truy cập nhanh 6 hồ sơ chuyên khảo di tích');

      MONUMENT_ORDER.forEach(function (siteKey) {
        var b = document.getElementById('btn-tab-ditich-' + siteKey);
        var prof = HERITAGE_PROFILES[siteKey];
        if (!b || !prof) return;

        b.setAttribute('type', 'button');
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-controls', 'wrapper-tab-ditich-' + siteKey);
        b.setAttribute('data-ditich-site', siteKey);
        sanitizeInlineTransition(b);

        if (!b.querySelector('.dcls-monograph-idx')) {
          var originalLabel = b.textContent.trim();
          b.innerHTML =
            '<span class="dcls-monograph-idx">' +
            prof.index +
            '</span><span>' +
            escapeHtml(originalLabel) +
            '</span>';
        }
        monoStrip.appendChild(b);
      });

      tabsRoot.replaceChildren(deckTop, monoStrip);
      attachRovingTablistKeys(segGroup);
      attachRovingTablistKeys(monoStrip);
    }

    syncSegmentedDeckState();
  }

  /* ------------------------------------------------------------------------
     5. NÂNG CẤP BẢN ĐỒ TỌA ĐỘ (#ditich-tab-map), SÓNG RADAR PULSE,
        VÙNG CHẠM 44x44px & LỐI TẮT NGỮ CẢNH TRÊN BẢN ĐỒ (T0321–T0325)
     ------------------------------------------------------------------------ */
  function extractMapIdFromOnclick(el) {
    if (!el) return '';
    var attr = el.getAttribute('onclick') || '';
    var match = attr.match(/chonDiaDanhBanDo\(['"]([^'"]+)['"]\)/);
    return match ? match[1] : '';
  }

  function enhanceHeritageMapView() {
    var mapWrap = document.getElementById('ditich-tab-map');
    if (!mapWrap) return;

    var timelineBar = mapWrap.querySelector('.map-timeline-bar');
    if (timelineBar) {
      attachRovingTablistKeys(timelineBar);
    }

    var svg = mapWrap.querySelector('svg.vietnam-map-svg');
    var markers = mapWrap.querySelectorAll('g.heritage-marker');
    var activeMapId = '';
    var visibleCount = 0;
    var activeMarkerEl = null;

    Array.prototype.forEach.call(markers, function (marker) {
      var siteMapId = extractMapIdFromOnclick(marker);
      var isSelected = marker.classList.contains('active');
      var isDimmed = marker.classList.contains('dimmed');
      if (!isDimmed) visibleCount += 1;
      if (isSelected && siteMapId) {
        activeMapId = siteMapId;
        activeMarkerEl = marker;
      }

      marker.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

      var dot = marker.querySelector('.heritage-marker-dot');
      var ring = marker.querySelector('.heritage-marker-ring');
      if (dot && ring && !marker.querySelector('.dcls-ditich-marker-hit')) {
        var cx = dot.getAttribute('cx') || '0';
        var cy = dot.getAttribute('cy') || '0';
        var svgNs = 'http://www.w3.org/2000/svg';

        /* Vùng chạm vô hình r="28" (~56 đơn vị viewBox >= 44x44px trên di động) */
        var hitCircle = document.createElementNS(svgNs, 'circle');
        hitCircle.setAttribute('cx', cx);
        hitCircle.setAttribute('cy', cy);
        hitCircle.setAttribute('r', '28');
        hitCircle.setAttribute('class', 'dcls-ditich-marker-hit');
        marker.insertBefore(hitCircle, marker.firstChild);

        /* 3 vòng sóng Radar Pulse đồng tâm (chỉ chạy transform/opacity trên compositor) */
        for (var w = 1; w <= 3; w++) {
          var wave = document.createElementNS(svgNs, 'circle');
          wave.setAttribute('cx', cx);
          wave.setAttribute('cy', cy);
          wave.setAttribute('r', '10');
          wave.setAttribute(
            'class',
            'dcls-ditich-radar-wave dcls-ditich-radar-wave--' + w
          );
          marker.insertBefore(wave, ring);
        }
      }

      if (marker.dataset.dclsMarkerKey !== '1') {
        marker.dataset.dclsMarkerKey = '1';
        marker.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (siteMapId && typeof global.chonDiaDanhBanDo === 'function') {
              global.chonDiaDanhBanDo(siteMapId);
            }
          }
        });
      }
    });

    /* Đưa marker đang chọn lên lớp vẽ trên cùng của SVG để sóng Radar & nhãn không bị che khuất */
    if (svg && activeMarkerEl && activeMarkerEl.parentNode === svg) {
      svg.appendChild(activeMarkerEl);
    }

    if (!activeMapId) {
      var activeListRow = mapWrap.querySelector('.heritage-list-item.active');
      activeMapId = extractMapIdFromOnclick(activeListRow) || 'thang-long';
    }

    /* Chèn thanh Telemetry Tọa độ & Bộ đếm tabular-nums trên khung Bản đồ SVG */
    var svgCard = mapWrap.querySelector('.map-svg-card');
    var svgWrapper = mapWrap.querySelector('.map-svg-wrapper');
    if (svgCard && svgWrapper && !svgCard.querySelector('.dcls-map-telemetry-hud')) {
      var tabKeyForCoord = MAP_ID_TO_TAB[activeMapId];
      var coordStr = tabKeyForCoord
        ? HERITAGE_PROFILES[tabKeyForCoord].coords
        : (EXTRA_MAP_POINTS[activeMapId] && EXTRA_MAP_POINTS[activeMapId].coords) ||
          '16°00′00″B · 108°00′00″Đ';

      var hud = document.createElement('div');
      hud.className = 'dcls-map-telemetry-hud';
      hud.innerHTML =
        '<span class="dcls-map-telemetry-hud__coord">📡 Radar: ' +
        escapeHtml(coordStr) +
        '</span>' +
        '<span class="dcls-map-telemetry-hud__count">' +
        visibleCount +
        '/' +
        (markers.length || 9) +
        ' Địa Danh</span>';
      svgCard.insertBefore(hud, svgWrapper);
    }

    /* Nâng cấp phím Enter/Space cho danh sách 9 địa danh bên phải */
    var listItems = mapWrap.querySelectorAll('.heritage-list-item');
    Array.prototype.forEach.call(listItems, function (row) {
      if (row.dataset.dclsRowKey === '1') return;
      row.dataset.dclsRowKey = '1';
      var rowMapId = extractMapIdFromOnclick(row);
      row.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (rowMapId && typeof global.chonDiaDanhBanDo === 'function') {
            global.chonDiaDanhBanDo(rowMapId);
          }
        }
      });
    });

    /* Bổ sung nút Hồ sơ Chuyên khảo, Sa Bàn chiến dịch & Sử Quan Ảo vào thẻ thông tin Bản đồ */
    var actionLinks = mapWrap.querySelector('.heritage-info-card .heritage-action-links');
    if (actionLinks && actionLinks.dataset.dclsMapLinks !== '1') {
      actionLinks.dataset.dclsMapLinks = '1';
      var mappedTab = MAP_ID_TO_TAB[activeMapId];
      var titleEl = mapWrap.querySelector('.heritage-info-title');
      var siteTitle = titleEl ? titleEl.textContent.trim() : 'Di tích lịch sử';

      if (mappedTab && HERITAGE_PROFILES[mappedTab]) {
        var prof = HERITAGE_PROFILES[mappedTab];

        /* 1. Nút mở thẳng Hồ sơ Chuyên khảo chi tiết */
        var btnMonograph = document.createElement('button');
        btnMonograph.type = 'button';
        btnMonograph.className = 'dcls-context-btn dcls-context-btn--saban';
        btnMonograph.textContent = '📜 Hồ Sơ Chuyên Khảo →';
        btnMonograph.addEventListener('click', function (ev) {
          if (typeof global.chuyenTabDiTich === 'function') {
            global.chuyenTabDiTich(mappedTab, ev);
          }
        });
        actionLinks.insertBefore(btnMonograph, actionLinks.firstChild);

        /* 2. Lối tắt đặc thù (Sa Bàn Bạch Đằng 3D, Sa Bàn Như Nguyệt, Bảo vật 3D...) */
        var primaryCtx = prof.contextLinks[0];
        if (primaryCtx) {
          if (primaryCtx.kind === 'href') {
            var linkSaban = document.createElement('a');
            linkSaban.href = primaryCtx.href;
            linkSaban.className = 'dcls-context-btn';
            linkSaban.textContent = primaryCtx.label;
            actionLinks.appendChild(linkSaban);
          } else if (primaryCtx.kind === 'modal') {
            var btnModal = document.createElement('button');
            btnModal.type = 'button';
            btnModal.className = 'dcls-context-btn';
            btnModal.textContent = primaryCtx.label;
            btnModal.addEventListener('click', function (ev) {
              global.moTuLieuNguCanhDiTich(primaryCtx.loai, primaryCtx.bc, ev);
            });
            actionLinks.appendChild(btnModal);
          }
        }

        /* 3. Nút Vấn đàm Sử Quan Ảo theo ngữ cảnh di tích */
        var btnAsk = document.createElement('button');
        btnAsk.type = 'button';
        btnAsk.className = 'dcls-context-btn dcls-context-btn--suquan';
        btnAsk.textContent = '📜 Hỏi Sử Quan Ảo';
        btnAsk.addEventListener('click', function (ev) {
          global.thinhSuQuanDiTich(siteTitle, prof.suQuanPrompt, ev);
        });
        actionLinks.appendChild(btnAsk);
      } else if (EXTRA_MAP_POINTS[activeMapId]) {
        var extra = EXTRA_MAP_POINTS[activeMapId];
        (extra.extraLinks || []).forEach(function (lnk) {
          if (lnk.kind === 'href') {
            var aEl = document.createElement('a');
            aEl.href = lnk.href;
            aEl.className = 'dcls-context-btn';
            aEl.textContent = lnk.label;
            actionLinks.appendChild(aEl);
          } else if (lnk.kind === 'modal') {
            var bEl = document.createElement('button');
            bEl.type = 'button';
            bEl.className = 'dcls-context-btn';
            bEl.textContent = lnk.label;
            bEl.addEventListener('click', function (ev) {
              global.moTuLieuNguCanhDiTich(lnk.loai, lnk.bc, ev);
            });
            actionLinks.appendChild(bEl);
          }
        });

        var btnExtraAsk = document.createElement('button');
        btnExtraAsk.type = 'button';
        btnExtraAsk.className = 'dcls-context-btn dcls-context-btn--suquan';
        btnExtraAsk.textContent = '📜 Hỏi Sử Quan Ảo';
        btnExtraAsk.addEventListener('click', function (ev) {
          global.thinhSuQuanDiTich(extra.ten, extra.suQuanPrompt, ev);
        });
        actionLinks.appendChild(btnExtraAsk);
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. NÂNG CẤP LƯỚI 6 THẺ DI TÍCH (#ditich-tab-grid) (T0326–T0329)
     ------------------------------------------------------------------------ */
  function extractTabKeyFromCard(cardEl) {
    if (!cardEl) return '';
    var attr = cardEl.getAttribute('onclick') || '';
    var match = attr.match(/chuyenTabDiTich\(['"]([^'"]+)['"]/);
    return match ? match[1] : '';
  }

  function enhanceHeritageGridCards() {
    var grid = document.getElementById('ditich-tab-grid');
    if (!grid || grid.dataset.dclsGridEnhanced === '1') return;
    grid.dataset.dclsGridEnhanced = '1';

    var cards = grid.querySelectorAll('.modal-card');
    Array.prototype.forEach.call(cards, function (card, index) {
      var siteKey = extractTabKeyFromCard(card) || MONUMENT_ORDER[index];
      var prof = HERITAGE_PROFILES[siteKey];
      if (!prof) return;

      card.setAttribute('data-ditich-site', siteKey);
      sanitizeInlineTransition(card);

      var primaryBtn = card.querySelector('button');
      if (primaryBtn) {
        primaryBtn.classList.add('dcls-ditich-primary-cta');
        sanitizeInlineTransition(primaryBtn);
      }

      /* Chèn dải chip thông số tọa độ & mã di sản (tabular-nums) */
      var topBody = card.firstElementChild;
      if (topBody && !card.querySelector('.dcls-ditich-card-telemetry')) {
        var telemetry = document.createElement('div');
        telemetry.className = 'dcls-ditich-card-telemetry';
        telemetry.innerHTML =
          '<span class="dcls-ditich-chip">📍 ' +
          escapeHtml(prof.coords) +
          '</span>' +
          '<span class="dcls-ditich-chip">🏛️ ' +
          escapeHtml(prof.rankCode) +
          '</span>';
        topBody.appendChild(telemetry);
      }

      /* Chèn thanh lối tắt ngữ cảnh (Sa Bàn / Bản Đồ Radar / Sử Quan Ảo) */
      if (!card.querySelector('.dcls-ditich-card-quickbar')) {
        var quickbar = document.createElement('div');
        quickbar.className = 'dcls-ditich-card-quickbar';
        quickbar.addEventListener('click', function (ev) {
          ev.stopPropagation();
        });

        if (prof.cardQuick) {
          if (prof.cardQuick.type === 'href') {
            var qLink = document.createElement('a');
            qLink.href = prof.cardQuick.href;
            qLink.className = 'dcls-ditich-quick-btn';
            qLink.textContent = prof.cardQuick.label;
            quickbar.appendChild(qLink);
          } else if (prof.cardQuick.type === 'modal') {
            var qBtn = document.createElement('button');
            qBtn.type = 'button';
            qBtn.className = 'dcls-ditich-quick-btn';
            qBtn.textContent = prof.cardQuick.label;
            qBtn.addEventListener('click', function (ev) {
              global.moTuLieuNguCanhDiTich(
                prof.cardQuick.loai,
                prof.cardQuick.bc,
                ev
              );
            });
            quickbar.appendChild(qBtn);
          }
        }

        var mapBtn = document.createElement('button');
        mapBtn.type = 'button';
        mapBtn.className = 'dcls-ditich-quick-btn';
        mapBtn.textContent = '📡 Radar Bản Đồ';
        mapBtn.addEventListener('click', function (ev) {
          global.dinhViDiTichTrenBanDo(prof.mapId, ev);
        });
        quickbar.appendChild(mapBtn);

        var askBtn = document.createElement('button');
        askBtn.type = 'button';
        askBtn.className = 'dcls-ditich-quick-btn';
        askBtn.textContent = '📜 Sử Quan Ảo';
        askBtn.addEventListener('click', function (ev) {
          global.thinhSuQuanDiTich(prof.shortLabel, prof.suQuanPrompt, ev);
        });
        quickbar.appendChild(askBtn);

        card.appendChild(quickbar);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. NÂNG CẤP 6 HỒ SƠ CHUYÊN KHẢO (#wrapper-tab-ditich-*, #ditich-reader-*)
        KHUNG THÔNG SỐ DI SẢN SẮC NÉT & TRẠM LIÊN KẾT NGỮ CẢNH (T0330–T0336)
     ------------------------------------------------------------------------ */
  function buildHeritageSpecFrameElement(prof) {
    var frame = document.createElement('section');
    frame.className = 'dcls-heritage-spec-frame';
    frame.setAttribute(
      'aria-label',
      'Khung thông số kỹ thuật di sản ' + prof.shortLabel
    );
    frame.innerHTML =
      '<div class="dcls-heritage-spec-frame__header">' +
      '  <span class="dcls-heritage-spec-frame__title">🧭 Khung Thông Số Di Sản Quốc Gia · Hồ Sơ #' +
      escapeHtml(prof.index) +
      '</span>' +
      '  <span class="dcls-heritage-spec-frame__code">' +
      escapeHtml(prof.rankCode) +
      '</span>' +
      '</div>' +
      '<div class="dcls-heritage-spec-grid">' +
      '  <div class="dcls-heritage-spec-cell">' +
      '    <span class="dcls-heritage-spec-cell__label">📍 Tọa Độ Địa Lý</span>' +
      '    <span class="dcls-heritage-spec-cell__val">' +
      escapeHtml(prof.coords) +
      '</span>' +
      '    <span class="dcls-heritage-spec-cell__sub">' +
      escapeHtml(prof.coordsNote) +
      '</span>' +
      '  </div>' +
      '  <div class="dcls-heritage-spec-cell">' +
      '    <span class="dcls-heritage-spec-cell__label">⏳ Niên Đại & Mốc Son</span>' +
      '    <span class="dcls-heritage-spec-cell__val">' +
      escapeHtml(prof.era) +
      '</span>' +
      '    <span class="dcls-heritage-spec-cell__sub">' +
      escapeHtml(prof.eraNote) +
      '</span>' +
      '  </div>' +
      '  <div class="dcls-heritage-spec-cell">' +
      '    <span class="dcls-heritage-spec-cell__label">📐 Quy Mô Bảo Tồn</span>' +
      '    <span class="dcls-heritage-spec-cell__val">' +
      escapeHtml(prof.scale) +
      '</span>' +
      '    <span class="dcls-heritage-spec-cell__sub">' +
      escapeHtml(prof.scaleNote) +
      '</span>' +
      '  </div>' +
      '  <div class="dcls-heritage-spec-cell">' +
      '    <span class="dcls-heritage-spec-cell__label">🏛️ Định Danh Pháp Lý</span>' +
      '    <span class="dcls-heritage-spec-cell__val">' +
      escapeHtml(prof.rankCode) +
      '</span>' +
      '    <span class="dcls-heritage-spec-cell__sub">Hồ sơ Cục Di sản Văn hóa</span>' +
      '  </div>' +
      '</div>';
    return frame;
  }

  function buildContextHubElement(prof) {
    var hub = document.createElement('nav');
    hub.className = 'dcls-ditich-context-hub';
    hub.setAttribute(
      'aria-label',
      'Liên kết thực nghiệm ngữ cảnh cho ' + prof.shortLabel
    );

    var heading = document.createElement('div');
    heading.className = 'dcls-ditich-context-hub__label';
    heading.innerHTML =
      '<span>⚡ Liên Kết Học Thuật & Chiến Dịch Theo Ngữ Cảnh</span>';

    var actions = document.createElement('div');
    actions.className = 'dcls-ditich-context-actions';

    (prof.contextLinks || []).forEach(function (item) {
      var cls =
        'dcls-context-btn' +
        (item.variant === 'saban' ? ' dcls-context-btn--saban' : '');
      if (item.kind === 'href') {
        var a = document.createElement('a');
        a.href = item.href;
        a.className = cls;
        a.textContent = item.label;
        actions.appendChild(a);
      } else if (item.kind === 'modal') {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = cls;
        b.textContent = item.label;
        b.addEventListener('click', function (ev) {
          global.moTuLieuNguCanhDiTich(item.loai, item.bc, ev);
        });
        actions.appendChild(b);
      }
    });

    /* Lối tắt định vị sóng Radar trên Bản đồ Di sản */
    var btnRadar = document.createElement('button');
    btnRadar.type = 'button';
    btnRadar.className = 'dcls-context-btn';
    btnRadar.textContent = '📡 Định Vị Radar Trên Bản Đồ';
    btnRadar.addEventListener('click', function (ev) {
      global.dinhViDiTichTrenBanDo(prof.mapId, ev);
    });
    actions.appendChild(btnRadar);

    /* Lối tắt vấn đàm trực tiếp Sử Quan Ảo */
    var btnSuQuan = document.createElement('button');
    btnSuQuan.type = 'button';
    btnSuQuan.className = 'dcls-context-btn dcls-context-btn--suquan';
    btnSuQuan.textContent = '📜 Vấn Đàm Sử Quan Ảo';
    btnSuQuan.addEventListener('click', function (ev) {
      global.thinhSuQuanDiTich(prof.shortLabel, prof.suQuanPrompt, ev);
    });
    actions.appendChild(btnSuQuan);

    hub.appendChild(heading);
    hub.appendChild(actions);
    return hub;
  }

  function enhanceHeritageMonographProfiles() {
    MONUMENT_ORDER.forEach(function (siteKey) {
      var wrap = document.getElementById('wrapper-tab-ditich-' + siteKey);
      var reader = document.getElementById('ditich-reader-' + siteKey);
      var prof = HERITAGE_PROFILES[siteKey];
      if (!wrap || !reader || !prof) return;

      wrap.setAttribute('data-ditich-site', siteKey);
      reader.setAttribute('data-ditich-site', siteKey);

      if (reader.dataset.dclsReaderEnhanced === '1') return;
      reader.dataset.dclsReaderEnhanced = '1';

      /* Khử `transition: all` inline trên các nút điều hướng đầu/cuối hồ sơ */
      Array.prototype.forEach.call(
        reader.querySelectorAll('button'),
        sanitizeInlineTransition
      );

      var tableEl = reader.querySelector('table');
      var tableContainer = tableEl ? tableEl.parentElement : null;

      if (tableContainer && tableContainer.parentNode === reader) {
        reader.insertBefore(buildHeritageSpecFrameElement(prof), tableContainer);
        reader.insertBefore(buildContextHubElement(prof), tableContainer);
      } else {
        reader.appendChild(buildHeritageSpecFrameElement(prof));
        reader.appendChild(buildContextHubElement(prof));
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. ĐIỀU PHỐI KÍCH HOẠT TỰ ĐỘNG & BỌC HÀM TOÀN CỤC AN TOÀN (T0335–T0336)
     ------------------------------------------------------------------------ */
  function enhanceAllDiTichSections() {
    if (
      !document.getElementById('ditich-tab-map') &&
      !document.getElementById('ditich-tab-grid')
    ) {
      return;
    }
    enhanceDiTichControlDeck();
    enhanceHeritageMapView();
    enhanceHeritageGridCards();
    enhanceHeritageMonographProfiles();
  }

  function wrapGlobalDiTichApis() {
    if (
      typeof global.moModalDuLieu === 'function' &&
      !global.moModalDuLieu.__dclsA16Wrapped
    ) {
      var origMoModal = global.moModalDuLieu;
      var wrappedMoModal = function (loai) {
        var res = origMoModal.apply(this, arguments);
        if (typeof loai === 'string' && loai.indexOf('di-tich') === 0) {
          enhanceAllDiTichSections();
        }
        return res;
      };
      wrappedMoModal.__dclsA16Wrapped = true;
      global.moModalDuLieu = wrappedMoModal;
    }

    if (
      typeof global.chuyenTabDiTich === 'function' &&
      !global.chuyenTabDiTich.__dclsA16Wrapped
    ) {
      var origChuyenTab = global.chuyenTabDiTich;
      var wrappedChuyenTab = function (tabId, event) {
        var result = origChuyenTab.apply(this, arguments);
        enhanceAllDiTichSections();
        syncSegmentedDeckState();
        if (tabId === 'map') {
          enhanceHeritageMapView();
        }
        return result;
      };
      wrappedChuyenTab.__dclsA16Wrapped = true;
      global.chuyenTabDiTich = wrappedChuyenTab;
    }

    if (
      typeof global.capNhatGiaoDienBanDoDiTich === 'function' &&
      !global.capNhatGiaoDienBanDoDiTich.__dclsA16Wrapped
    ) {
      var origCapNhatMap = global.capNhatGiaoDienBanDoDiTich;
      var wrappedCapNhatMap = function () {
        var result = origCapNhatMap.apply(this, arguments);
        enhanceHeritageMapView();
        return result;
      };
      wrappedCapNhatMap.__dclsA16Wrapped = true;
      global.capNhatGiaoDienBanDoDiTich = wrappedCapNhatMap;
    }

    if (
      typeof global.dongModalSuQuanAo === 'function' &&
      !global.dongModalSuQuanAo.__dclsA16Wrapped
    ) {
      var origDongSuQuan = global.dongModalSuQuanAo;
      var wrappedDongSuQuan = function () {
        var sqOverlay = document.getElementById('dcls-su-quan-modal-overlay');
        if (sqOverlay) {
          sqOverlay.style.removeProperty('z-index');
        }
        return origDongSuQuan.apply(this, arguments);
      };
      wrappedDongSuQuan.__dclsA16Wrapped = true;
      global.dongModalSuQuanAo = wrappedDongSuQuan;
    }
  }

  var modalObserver = null;

  function attachModalBodyObserver() {
    var modalBody = document.getElementById('modal-body-content');
    if (!modalBody || modalObserver) return;

    modalObserver = new MutationObserver(function () {
      wrapGlobalDiTichApis();
      enhanceAllDiTichSections();
    });
    modalObserver.observe(modalBody, { childList: true });
  }

  function bootstrap() {
    wrapGlobalDiTichApis();
    attachModalBodyObserver();
    enhanceAllDiTichSections();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
  global.addEventListener('load', bootstrap);
})(typeof window !== 'undefined' ? window : this);
