/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI PAGE MODULE
 * File:        ui-pages/trang-chinh-timeline.js
 * Agent:       A15 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 2 — Quản lý bởi Tổng Công Trình Sư LEAD-02
 * Task Range:  T0295–T0315
 * Responsibilities:
 *   1. Khởi tạo Thanh Nhảy Nhanh 6 Thời Kỳ Lịch Sử (.dcls-tl-quickjump-bar)
 *      phía đầu #interactive-timeline chuẩn ARIA tablist + bàn phím đầy đủ.
 *   2. Nâng cấp Dải Biên Niên Sử Hoàng Kim (#tl-track, .tl-node) với thanh
 *      tiến trình động (--tl-progress-ratio), nhãn Kỷ nguyên La Mã và tabular-nums.
 *   3. Bổ sung siêu dữ liệu kỷ nguyên (.dcls-tl-card-meta), dải thông số nhanh
 *      3 cột (.dcls-tl-specs-strip) và bộ đếm mốc (01 / 06) vào #tl-content-card.
 *   4. Dựng Bảng Tổng Hợp 6 Thời Kỳ Chuẩn Infographic Doanh Nghiệp (#dcls-era-infographic)
 *      tích hợp dải KPI lịch sử, chuyển đổi Bảng Đối Chiếu / Thẻ Infographic,
 *      thanh chỉ báo cuộn ngang thông minh và đồng bộ 2 chiều với trục thời gian.
 *   5. Nâng cấp không xâm lấn .dmr-container & .dmr-overview-table trong Modal
 *      Đọc Mở Rộng, khử sạch inline style màu cứng và triệt tiêu lỗi gán
 *      position: fixed lên body khi mở moDocMoRongMoc().
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // Khóa chống khởi chạy trùng lặp (Idempotent Singleton Guard — T0315)
  if (window.__DCLS_TIMELINE_ENHANCED__) {
    return;
  }
  window.__DCLS_TIMELINE_ENHANCED__ = true;

  // Hồ sơ chuẩn 6 Thời kỳ (dùng làm metadata bổ trợ & dự phòng an toàn)
  var ERA_METADATA = [
    {
      idx: 0,
      stt: '01',
      roman: 'I',
      tag: 'KỶ I',
      icon: '🪘',
      shortYear: '2879–258 TCN',
      epigraph: 'Bình Minh Dựng Nước & Văn Minh Đông Sơn',
      tenMoc: 'Hồng Bàng & Văn Lang',
      nam: '2879 – 258 TCN',
      quocHieu: 'Xích Quỷ, Văn Lang',
      kinhDo: 'Ngàn Hống, Nghĩa Lĩnh, Phong Châu (Phú Thọ)',
      bieuTuong: 'Trống đồng Đông Sơn',
      cuongVuc: 'Lưu vực sông Hồng, sông Mã, sông Cả (Bắc Bộ & Bắc Trung Bộ đến dãy Hoành Sơn, chia làm 15 bộ)'
    },
    {
      idx: 1,
      stt: '02',
      roman: 'II',
      tag: 'KỶ II',
      icon: '🏹',
      shortYear: '257–179 TCN',
      epigraph: 'Liên Minh Âu Lạc & Thành Cổ Loa',
      tenMoc: 'Âu Lạc & Nam Việt',
      nam: '257 – 179 TCN',
      quocHieu: 'Âu Lạc, Nam Việt (Nhà Triệu)',
      kinhDo: 'Cổ Loa (Đông Anh, Hà Nội) & Phiên Ngưng (Quảng Châu)',
      bieuTuong: 'Nỏ thần Liên Châu',
      cuongVuc: 'Hợp nhất địa bàn Âu Việt (miền núi phía Bắc/Tây Bắc Quảng Tây) và Lạc Việt (châu thổ Bắc Bộ & Bắc Trung Bộ)'
    },
    {
      idx: 2,
      stt: '03',
      roman: 'III',
      tag: 'KỶ III',
      icon: '⛓️',
      shortYear: '179 TCN–40 SCN',
      epigraph: 'Giữ Gìn Cội Nguồn Trong Thử Thách Đô Hộ',
      tenMoc: 'Bắc thuộc lần I',
      nam: '179 TCN – 40 SCN',
      quocHieu: 'Bộ Giao Chỉ (Quận Giao Chỉ, Cửu Chân, Nhật Nam)',
      kinhDo: 'Mê Linh, Luy Lâu (Bắc Ninh), Long Biên',
      bieuTuong: 'Xiềng xích đô hộ & Sức sống văn hóa Lạc Việt',
      cuongVuc: 'Ba quận Giao Chỉ (Bắc Bộ), Cửu Chân (Thanh - Nghệ - Tĩnh) và Nhật Nam (từ Đèo Ngang đến Quảng Nam)'
    },
    {
      idx: 3,
      stt: '04',
      roman: 'IV',
      tag: 'KỶ IV',
      icon: '🐘',
      shortYear: '40–43 SCN',
      epigraph: 'Cờ Đại Nghĩa Mê Linh & Bản Hùng Ca Nữ Kiệt',
      tenMoc: 'Trưng Nữ Vương',
      nam: '40 – 43 SCN',
      quocHieu: 'Quốc gia độc lập của Hai Bà Trưng (Trưng Vương)',
      kinhDo: 'Mê Linh (Hà Nội)',
      bieuTuong: 'Voi chiến xung trận & Cờ thêu Lạc Việt',
      cuongVuc: 'Giải phóng 65 thành trì toàn cõi Lĩnh Nam (Giao Chỉ, Cửu Chân, Nhật Nam, Hợp Phố, Uất Lâm, Thương Ngô)'
    },
    {
      idx: 4,
      stt: '05',
      roman: 'V',
      tag: 'KỶ V',
      icon: '⚔️',
      shortYear: '938–1858',
      epigraph: 'Kỷ Nguyên Độc Lập Tự Chủ & Văn Hiến Đại Việt',
      tenMoc: 'Kỷ nguyên Đại Việt',
      nam: '938 – 1858',
      quocHieu: 'Đại Cồ Việt, Đại Việt, Đại Ngu, Việt Nam, Đại Nam',
      kinhDo: 'Cổ Loa, Hoa Lư, Thăng Long, Tây Đô, Phú Xuân',
      bieuTuong: 'Song kiếm kháng chiến & Văn hiến Thăng Long',
      cuongVuc: 'Mở rộng từ Bắc Bộ & Bắc Trung Bộ qua công cuộc Nam tiến đến tận mũi Cà Mau và chủ quyền Hoàng Sa - Trường Sa'
    },
    {
      idx: 5,
      stt: '06',
      roman: 'VI',
      tag: 'KỶ VI',
      icon: '⭐',
      shortYear: '1945–Nay',
      epigraph: 'Độc Lập – Tự Do – Thống Nhất & Đổi Mới',
      tenMoc: 'Thời đại Hồ Chí Minh',
      nam: '1945 – Nay',
      quocHieu: 'Việt Nam Dân chủ Cộng hòa, Cộng hòa XHCN Việt Nam',
      kinhDo: 'Thủ đô Hà Nội',
      bieuTuong: 'Quốc kỳ Cờ đỏ Sao vàng',
      cuongVuc: 'Lãnh thổ chữ S thống nhất toàn vẹn từ Hà Giang đến Cà Mau, vùng trời, vùng biển và hai quần đảo Hoàng Sa, Trường Sa'
    }
  ];

  var TABLE_COLUMN_LABELS = [
    'STT',
    'Tên thời kỳ',
    'Niên đại lịch sử',
    'Quốc hiệu / Đơn vị hành chính',
    'Kinh đô / Trị sở trung tâm',
    'Biểu tượng nhận diện',
    'Cương vực lãnh thổ trọng tâm',
    'Thao tác'
  ];

  var unrollTimerId = null;

  /**
   * Kiểm tra tùy chọn giảm chuyển động của hệ điều hành (T0314)
   */
  function uuTienGiamChuyenDong() {
    try {
      return Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  /**
   * Thoát ký tự HTML an toàn khi dựng chuỗi giao diện
   */
  function thoatHtml(raw) {
    if (raw === null || raw === undefined) return '';
    return String(raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Lấy dữ liệu tổng hợp của 1 thời kỳ (ưu tiên biến toàn cục duLieuBangTongHop trong trang-chinh.html)
   */
  function layThongTinThoiKy(index) {
    var fallback = ERA_METADATA[index] || ERA_METADATA[0];
    var bang = Array.isArray(window.duLieuBangTongHop) ? window.duLieuBangTongHop[index] : null;
    var dong = Array.isArray(window.duLieuDongLichSu) ? window.duLieuDongLichSu[index] : null;

    return {
      idx: index,
      stt: (bang && bang.stt) || fallback.stt,
      roman: fallback.roman,
      tag: fallback.tag,
      icon: fallback.icon,
      shortYear: fallback.shortYear,
      epigraph: fallback.epigraph,
      tenMoc: (dong && dong.tenMoc) || (bang && bang.tenMoc) || fallback.tenMoc,
      nam: (dong && dong.nam) || (bang && bang.nam) || fallback.nam,
      tieuDe: (dong && dong.tieuDe) || ('⇒ ' + fallback.tenMoc.toUpperCase()),
      noiDung: (dong && dong.noiDung) || '',
      quocHieu: (bang && bang.quocHieu) || fallback.quocHieu,
      kinhDo: (bang && bang.kinhDo) || fallback.kinhDo,
      bieuTuong: (bang && bang.bieuTuong) || fallback.bieuTuong,
      cuongVuc: (bang && bang.cuongVuc) || fallback.cuongVuc
    };
  }

  /**
   * Cuộn ngang mượt mà phần tử con vào giữa vùng cuộn mà KHÔNG làm nhảy cuộn dọc của trang
   */
  function cuonNgangTrongKhung(scroller, item) {
    if (!scroller || !item) return;
    var scrollerRect = scroller.getBoundingClientRect();
    var itemRect = item.getBoundingClientRect();
    if (!scrollerRect.width) return;

    var currentLeft = scroller.scrollLeft;
    var offsetCenter =
      (itemRect.left - scrollerRect.left) - (scrollerRect.width / 2) + (itemRect.width / 2);
    var targetLeft = Math.max(0, currentLeft + offsetCenter);

    try {
      scroller.scrollTo({
        left: targetLeft,
        behavior: uuTienGiamChuyenDong() ? 'auto' : 'smooth'
      });
    } catch (_) {
      scroller.scrollLeft = targetLeft;
    }
  }

  /**
   * Gắn sentinel IntersectionObserver dự phòng cho mặt nạ mờ 2 đầu thanh cuộn ngang (T0298)
   */
  function ganChiBaoCuonMep(scroller) {
    if (!scroller || scroller.getAttribute('data-dcls-fade-wired') === '1') {
      return;
    }
    scroller.setAttribute('data-dcls-fade-wired', '1');

    var supportsScrollTimeline = false;
    try {
      supportsScrollTimeline = Boolean(
        window.CSS && typeof window.CSS.supports === 'function' &&
        window.CSS.supports('animation-timeline', 'scroll()')
      );
    } catch (_) {
      supportsScrollTimeline = false;
    }

    if (supportsScrollTimeline || typeof IntersectionObserver === 'undefined') {
      return;
    }

    var startSentinel = document.createElement('span');
    var endSentinel = document.createElement('span');
    startSentinel.setAttribute('aria-hidden', 'true');
    endSentinel.setAttribute('aria-hidden', 'true');
    startSentinel.style.cssText = 'flex:0 0 1px;min-inline-size:1px;min-block-size:1px;pointer-events:none;';
    endSentinel.style.cssText = 'flex:0 0 1px;min-inline-size:1px;min-block-size:1px;pointer-events:none;';

    scroller.insertBefore(startSentinel, scroller.firstChild);
    scroller.appendChild(endSentinel);

    var obs = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          var entry = entries[i];
          if (entry.target === startSentinel) {
            scroller.classList.toggle('more-start', !entry.isIntersecting);
          } else if (entry.target === endSentinel) {
            scroller.classList.toggle('more-end', !entry.isIntersecting);
          }
        }
      },
      { root: scroller, threshold: 0.9 }
    );

    obs.observe(startSentinel);
    obs.observe(endSentinel);
  }

  /**
   * [T0297] Khởi tạo Thanh Nhảy Nhanh 6 Thời Kỳ Lịch Sử phía đầu #interactive-timeline
   */
  function khoiTaoThanhNhayNhanh(container, trackWrapper) {
    if (!container || document.getElementById('dcls-tl-quickjump-bar')) {
      return;
    }

    var bar = document.createElement('div');
    bar.className = 'dcls-tl-quickjump-bar';
    bar.id = 'dcls-tl-quickjump-bar';

    var buttonsHtml = ERA_METADATA.map(function (m, idx) {
      var info = layThongTinThoiKy(idx);
      var isSelected = idx === 0;
      return (
        '<button type="button" class="dcls-tl-quickjump__btn" role="tab"' +
        ' id="dcls-tl-qtab-' + idx + '"' +
        ' data-era="' + idx + '"' +
        ' aria-selected="' + (isSelected ? 'true' : 'false') + '"' +
        ' tabindex="' + (isSelected ? '0' : '-1') + '">' +
          '<span class="dcls-tl-quickjump__roman">' + thoatHtml(info.roman) + '</span>' +
          '<span class="dcls-tl-quickjump__name">' + thoatHtml(info.tenMoc) + '</span>' +
          '<span class="dcls-tl-quickjump__year">' + thoatHtml(info.shortYear) + '</span>' +
        '</button>'
      );
    }).join('');

    bar.innerHTML =
      '<span class="dcls-tl-quickjump-label" aria-hidden="true">⚡ Nhảy nhanh:</span>' +
      '<div class="dcls-tl-quickjump-shell">' +
        '<div class="dcls-tl-quickjump" id="dcls-tl-quickjump" role="tablist" aria-label="Thanh nhảy nhanh 6 thời kỳ lịch sử Việt Nam">' +
          buttonsHtml +
        '</div>' +
      '</div>' +
      '<button type="button" class="dcls-tl-quickjump__summary-btn" id="dcls-tl-jump-table-btn">' +
        '<span aria-hidden="true">📊</span>' +
        '<span>Bảng Tổng Hợp 6 Thời Kỳ</span>' +
      '</button>';

    if (trackWrapper && trackWrapper.parentNode === container) {
      container.insertBefore(bar, trackWrapper);
    } else {
      container.appendChild(bar);
    }

    var tablist = document.getElementById('dcls-tl-quickjump');
    if (tablist) {
      tablist.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('.dcls-tl-quickjump__btn') : null;
        if (!btn) return;
        var eraIdx = parseInt(btn.getAttribute('data-era'), 10);
        if (!isNaN(eraIdx) && typeof window.chonMocLichSu === 'function') {
          window.chonMocLichSu(eraIdx);
        }
      });

      tablist.addEventListener('keydown', function (ev) {
        var currentBtn = ev.target && ev.target.closest ? ev.target.closest('.dcls-tl-quickjump__btn') : null;
        if (!currentBtn) return;
        var tabs = Array.prototype.slice.call(tablist.querySelectorAll('.dcls-tl-quickjump__btn'));
        var curIdx = tabs.indexOf(currentBtn);
        if (curIdx === -1) return;

        var nextIdx = -1;
        if (ev.key === 'ArrowRight') {
          nextIdx = (curIdx + 1) % tabs.length;
        } else if (ev.key === 'ArrowLeft') {
          nextIdx = (curIdx - 1 + tabs.length) % tabs.length;
        } else if (ev.key === 'Home') {
          nextIdx = 0;
        } else if (ev.key === 'End') {
          nextIdx = tabs.length - 1;
        }

        if (nextIdx !== -1) {
          ev.preventDefault();
          tabs[nextIdx].focus();
          if (typeof window.chonMocLichSu === 'function') {
            window.chonMocLichSu(nextIdx);
          }
        }
      });

      ganChiBaoCuonMep(tablist);
    }

    var summaryBtn = document.getElementById('dcls-tl-jump-table-btn');
    if (summaryBtn) {
      summaryBtn.addEventListener('click', function () {
        var panel = document.getElementById('dcls-era-infographic');
        if (panel) {
          panel.scrollIntoView({
            behavior: uuTienGiamChuyenDong() ? 'auto' : 'smooth',
            block: 'start'
          });
          var scroller = panel.querySelector('.dcls-era-table-scroller');
          if (scroller) {
            setTimeout(function () {
              try {
                scroller.focus({ preventScroll: true });
              } catch (_) {}
            }, 320);
          }
        } else if (typeof window.moDocMoRongMoc === 'function') {
          window.moDocMoRongMoc(6);
        }
      });
    }
  }

  /**
   * [T0299–T0304] Chuẩn hóa thuộc tính ARIA, nhãn Kỷ nguyên & điều hướng bàn phím cho 6 .tl-node
   */
  function nangCapDaiBienNienSu() {
    var track = document.getElementById('tl-track');
    if (!track) return;

    var nodes = track.querySelectorAll('.tl-node');
    nodes.forEach(function (node, idx) {
      var info = layThongTinThoiKy(idx);
      node.setAttribute('data-era', String(idx));
      node.setAttribute('data-era-tag', info.tag);
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', node.classList.contains('active') ? '0' : '-1');
      node.setAttribute(
        'aria-label',
        'Thời kỳ ' + info.roman + ': ' + info.tenMoc + ' (' + info.nam + ')'
      );
      if (node.classList.contains('active')) {
        node.setAttribute('aria-current', 'step');
      } else {
        node.removeAttribute('aria-current');
      }

      if (node.getAttribute('data-dcls-key-wired') !== '1') {
        node.setAttribute('data-dcls-key-wired', '1');
        node.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            if (typeof window.chonMocLichSu === 'function') {
              window.chonMocLichSu(idx);
            }
            return;
          }

          var targetIdx = -1;
          if (ev.key === 'ArrowRight') {
            targetIdx = (idx + 1) % nodes.length;
          } else if (ev.key === 'ArrowLeft') {
            targetIdx = (idx - 1 + nodes.length) % nodes.length;
          } else if (ev.key === 'Home') {
            targetIdx = 0;
          } else if (ev.key === 'End') {
            targetIdx = nodes.length - 1;
          }

          if (targetIdx !== -1 && nodes[targetIdx]) {
            ev.preventDefault();
            nodes[targetIdx].focus();
            if (typeof window.chonMocLichSu === 'function') {
              window.chonMocLichSu(targetIdx);
            }
          }
        });
      }
    });
  }

  /**
   * [T0302–T0303] Bổ sung thanh siêu dữ liệu, dải thông số nhanh 3 cột & nút tổng quan cho #tl-content-card
   */
  function nangCapTheChiTietMoc() {
    var card = document.getElementById('tl-content-card');
    if (!card || card.getAttribute('data-dcls-card-wired') === '1') {
      return;
    }
    card.setAttribute('data-dcls-card-wired', '1');
    card.setAttribute('data-era', '0');
    card.setAttribute('role', 'region');
    card.setAttribute('aria-live', 'polite');
    card.setAttribute('aria-labelledby', 'tl-display-title');

    var header = card.querySelector('.tl-content__header');
    var info0 = layThongTinThoiKy(0);

    // 1. Thanh Eyebrow + Bộ đếm Mốc 01 / 06 (tabular-nums)
    var metaBar = document.createElement('div');
    metaBar.className = 'dcls-tl-card-meta';
    metaBar.innerHTML =
      '<span class="dcls-tl-card-eyebrow" id="dcls-tl-card-eyebrow">' +
        thoatHtml(info0.icon + ' THỜI KỲ ' + info0.roman + ' · ' + info0.epigraph) +
      '</span>' +
      '<span class="dcls-tl-step-counter" id="dcls-tl-step-counter">MỐC 01 / 06</span>';

    if (header) {
      card.insertBefore(metaBar, header);
    } else {
      card.insertBefore(metaBar, card.firstChild);
    }

    // 2. Dải thông số nhận diện nhanh 3 cột (Quốc hiệu · Kinh đô · Biểu tượng)
    var specsStrip = document.createElement('div');
    specsStrip.className = 'dcls-tl-specs-strip';
    specsStrip.id = 'dcls-tl-specs-strip';
    specsStrip.innerHTML =
      '<div class="dcls-tl-spec-chip">' +
        '<span class="dcls-tl-spec-chip__label">🏛️ Quốc hiệu / Thể chế</span>' +
        '<span class="dcls-tl-spec-chip__val" id="dcls-tl-spec-quochieu">' + thoatHtml(info0.quocHieu) + '</span>' +
      '</div>' +
      '<div class="dcls-tl-spec-chip">' +
        '<span class="dcls-tl-spec-chip__label">👑 Kinh đô / Trị sở</span>' +
        '<span class="dcls-tl-spec-chip__val" id="dcls-tl-spec-kinhdo">' + thoatHtml(info0.kinhDo) + '</span>' +
      '</div>' +
      '<div class="dcls-tl-spec-chip">' +
        '<span class="dcls-tl-spec-chip__label">⚜️ Biểu tượng nhận diện</span>' +
        '<span class="dcls-tl-spec-chip__val" id="dcls-tl-spec-bieutuong">' + thoatHtml(info0.bieuTuong) + '</span>' +
      '</div>';

    var textEl = document.getElementById('tl-display-text');
    if (textEl && textEl.parentNode === card) {
      card.insertBefore(specsStrip, textEl);
    } else if (header && header.nextSibling) {
      card.insertBefore(specsStrip, header.nextSibling);
    } else {
      card.appendChild(specsStrip);
    }

    // 3. Cụm nút hành động mở rộng & mở hồ sơ tổng hợp 6 thời kỳ
    var btnRead = document.getElementById('tl-btn-read-morong');
    if (btnRead) {
      btnRead.setAttribute('type', 'button');
      var footer = card.querySelector('.tl-content__footer');
      if (footer && btnRead.parentNode === footer) {
        var primaryWrap = document.createElement('div');
        primaryWrap.className = 'dcls-tl-primary-actions';
        footer.insertBefore(primaryWrap, btnRead);
        primaryWrap.appendChild(btnRead);

        var btnOverview = document.createElement('button');
        btnOverview.type = 'button';
        btnOverview.className = 'dcls-tl-btn-overview';
        btnOverview.innerHTML = '📜 Hồ Sơ &amp; Bảng 6 Thời Kỳ';
        btnOverview.addEventListener('click', function () {
          if (typeof window.moDocMoRongMoc === 'function') {
            window.moDocMoRongMoc(6);
          }
        });
        primaryWrap.appendChild(btnOverview);
      }
    }

    card.querySelectorAll('.tl-nav-btn').forEach(function (b) {
      if (!b.getAttribute('type')) {
        b.setAttribute('type', 'button');
      }
    });
  }

  /**
   * [T0307] Gắn bộ điều phối chỉ báo cuộn ngang + bóng đổ mép bảng + nút trượt ◀ ▶
   */
  function ganBoDieuPhoiCuonBang(scroller, shell, toolbar) {
    if (!scroller || scroller.getAttribute('data-dcls-scroll-wired') === '1') {
      return;
    }
    scroller.setAttribute('data-dcls-scroll-wired', '1');

    var btnPrev = toolbar ? toolbar.querySelector('[data-nudge="prev"]') : null;
    var btnNext = toolbar ? toolbar.querySelector('[data-nudge="next"]') : null;
    var fillEl = toolbar ? toolbar.querySelector('.dcls-table-scroll-bar__fill') : null;

    function capNhatTrangThaiCuon() {
      var maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      var current = Math.max(0, scroller.scrollLeft);
      var hasOverflow = maxScroll > 6;

      if (toolbar) {
        toolbar.hidden = !hasOverflow;
      }
      if (shell) {
        shell.classList.toggle('has-scroll-left', hasOverflow && current > 4);
        shell.classList.toggle('has-scroll-right', hasOverflow && current < maxScroll - 4);
      }
      if (btnPrev) {
        btnPrev.disabled = !hasOverflow || current <= 4;
      }
      if (btnNext) {
        btnNext.disabled = !hasOverflow || current >= maxScroll - 4;
      }
      if (fillEl) {
        var visibleRatio = scroller.scrollWidth > 0
          ? Math.min(100, Math.max(18, (scroller.clientWidth / scroller.scrollWidth) * 100))
          : 100;
        var progressPct = maxScroll > 0
          ? visibleRatio + ((100 - visibleRatio) * (current / maxScroll))
          : 100;
        fillEl.style.setProperty('--scroll-pct', progressPct.toFixed(1) + '%');
      }
    }

    scroller.addEventListener('scroll', capNhatTrangThaiCuon, { passive: true });

    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        scroller.scrollBy({
          left: -300,
          behavior: uuTienGiamChuyenDong() ? 'auto' : 'smooth'
        });
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', function () {
        scroller.scrollBy({
          left: 300,
          behavior: uuTienGiamChuyenDong() ? 'auto' : 'smooth'
        });
      });
    }

    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(function () {
        capNhatTrangThaiCuon();
      });
      ro.observe(scroller);
    } else {
      window.addEventListener('resize', capNhatTrangThaiCuon, { passive: true });
    }

    // Khởi chạy đo kích thước sau 1 nhịp khung hình
    window.requestAnimationFrame(capNhatTrangThaiCuon);
  }

  /**
   * Tạo thanh chỉ báo cuộn ngang dùng chung cho bảng Infographic trên trang & trong Modal
   */
  function taoThanhChiBaoCuonBangHtml(idPrefix) {
    return (
      '<div class="dcls-table-scroll-bar" id="' + idPrefix + '-scroll-bar" hidden>' +
        '<div class="dcls-table-scroll-bar__hint">' +
          '<div class="dcls-table-scroll-bar__progress" aria-hidden="true">' +
            '<div class="dcls-table-scroll-bar__fill"></div>' +
          '</div>' +
          '<span>⇄ Vuốt ngang hoặc nhấn ◀ ▶ để đối chiếu đầy đủ các cột thông tin</span>' +
        '</div>' +
        '<div class="dcls-table-scroll-bar__btns">' +
          '<button type="button" class="dcls-table-nudge-btn" data-nudge="prev" aria-label="Cuộn bảng sang trái">◀</button>' +
          '<button type="button" class="dcls-table-nudge-btn" data-nudge="next" aria-label="Cuộn bảng sang phải">▶</button>' +
        '</div>' +
      '</div>'
    );
  }

  /**
   * [T0305–T0309] Khởi tạo Khu Vực Bảng Tổng Hợp 6 Thời Kỳ Chuẩn Infographic Doanh Nghiệp
   * ngay bên dưới #tl-content-card trong #interactive-timeline
   */
  function khoiTaoBangInfographicTrenTrang(container) {
    if (!container || document.getElementById('dcls-era-infographic')) {
      return;
    }

    var rowsHtml = ERA_METADATA.map(function (_, idx) {
      var row = layThongTinThoiKy(idx);
      var isActive = idx === 0;
      return (
        '<tr class="dcls-era-row' + (isActive ? ' is-active-era' : '') + '" data-era="' + idx + '">' +
          '<td class="dcls-era-cell-stt" data-label="STT">' + thoatHtml(row.stt) + '</td>' +
          '<td data-label="Thời kỳ lịch sử">' +
            '<strong class="dcls-era-cell-name">' +
              '<span aria-hidden="true">' + thoatHtml(row.icon) + '</span>' +
              '<span>' + thoatHtml(row.tenMoc) + '</span>' +
            '</strong>' +
          '</td>' +
          '<td class="dcls-era-cell-year" data-label="Niên đại lịch sử">' +
            '<span class="dcls-era-year-pill">' + thoatHtml(row.nam) + '</span>' +
          '</td>' +
          '<td data-label="Quốc hiệu / Hành chính">' + thoatHtml(row.quocHieu) + '</td>' +
          '<td data-label="Kinh đô / Trị sở">' + thoatHtml(row.kinhDo) + '</td>' +
          '<td data-label="Biểu tượng nhận diện">' +
            '<span class="dcls-era-badge-symbol">' + thoatHtml(row.bieuTuong) + '</span>' +
          '</td>' +
          '<td class="dcls-era-cell-territory" data-label="Cương vực lãnh thổ">' +
            thoatHtml(row.cuongVuc) +
          '</td>' +
          '<td data-label="Khảo cứu chuyên sâu" style="text-align:center;">' +
            '<button type="button" class="dcls-era-action-btn" data-open-era="' + idx + '">' +
              '<span>Khảo cứu</span><span aria-hidden="true">→</span>' +
            '</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    var section = document.createElement('section');
    section.className = 'dcls-era-infographic';
    section.id = 'dcls-era-infographic';
    section.setAttribute('aria-labelledby', 'dcls-era-infographic-title');

    section.innerHTML =
      '<div class="dcls-era-infographic__top">' +
        '<div>' +
          '<span class="dcls-era-infographic__eyebrow">📊 BẢNG TỔNG HỢP BIÊN NIÊN SỬ</span>' +
          '<h3 class="dcls-era-infographic__heading" id="dcls-era-infographic-title">' +
            'BẢNG TỔNG HỢP 6 THỜI KỲ TRONG TIẾN TRÌNH LỊCH SỬ VIỆT NAM' +
          '</h3>' +
          '<p class="dcls-era-infographic__sub">' +
            'Đối chiếu trực quan quốc hiệu, kinh đô, biểu tượng và sự mở rộng cương vực lãnh thổ qua 6 thời kỳ lớn — nhấp vào từng hàng để đồng bộ mốc thời gian hoặc mở bài khảo cứu chuyên sâu.' +
          '</p>' +
        '</div>' +
        '<div class="dcls-era-infographic__controls">' +
          '<div class="dcls-era-view-switch" role="group" aria-label="Chế độ hiển thị bảng tổng hợp">' +
            '<button type="button" class="dcls-era-view-btn" data-view-mode="auto" aria-pressed="true" title="Tự động tối ưu theo độ rộng màn hình">' +
              '⚡ Tự động' +
            '</button>' +
            '<button type="button" class="dcls-era-view-btn" data-view-mode="table" aria-pressed="false" title="Xem dạng bảng đối chiếu cuộn ngang">' +
              '▦ Bảng cuộn' +
            '</button>' +
            '<button type="button" class="dcls-era-view-btn" data-view-mode="cards" aria-pressed="false" title="Xem dạng thẻ Infographic trực quan">' +
              '🗂️ Thẻ Infographic' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="dcls-era-kpi-strip" aria-label="Chỉ số tổng quan tiến trình lịch sử">' +
        '<div class="dcls-era-kpi">' +
          '<span class="dcls-era-kpi__num">06</span>' +
          '<div class="dcls-era-kpi__meta">' +
            '<span class="dcls-era-kpi__label">Thời Kỳ Lịch Sử Trọng Đại</span>' +
            '<span class="dcls-era-kpi__desc">Từ bình minh Văn Lang đến kỷ nguyên hiện đại</span>' +
          '</div>' +
        '</div>' +
        '<div class="dcls-era-kpi">' +
          '<span class="dcls-era-kpi__num">4.800+</span>' +
          '<div class="dcls-era-kpi__meta">' +
            '<span class="dcls-era-kpi__label">Năm Dựng Nước &amp; Giữ Nước</span>' +
            '<span class="dcls-era-kpi__desc">Khởi nguồn 2879 TCN – Độc lập, Thống nhất &amp; Đổi mới</span>' +
          '</div>' +
        '</div>' +
        '<div class="dcls-era-kpi">' +
          '<span class="dcls-era-kpi__num">15 → 63</span>' +
          '<div class="dcls-era-kpi__meta">' +
            '<span class="dcls-era-kpi__label">Kế Thừa Cương Vực &amp; Chủ Quyền</span>' +
            '<span class="dcls-era-kpi__desc">15 bộ Văn Lang đến dải chữ S &amp; Hoàng Sa, Trường Sa</span>' +
          '</div>' +
        '</div>' +
      '</div>' +

      taoThanhChiBaoCuonBangHtml('dcls-inline-era') +

      '<div class="dcls-era-table-shell" id="dcls-inline-era-shell">' +
        '<div class="dcls-era-table-scroller" id="dcls-inline-era-scroller" role="region" tabindex="0" aria-labelledby="dcls-era-infographic-title">' +
          '<table class="dcls-era-table">' +
            '<caption>Bảng tổng hợp đối chiếu 6 thời kỳ lịch sử Việt Nam</caption>' +
            '<thead>' +
              '<tr>' +
                '<th scope="col" style="width:58px;text-align:center;">STT</th>' +
                '<th scope="col">Tên thời kỳ</th>' +
                '<th scope="col">Niên đại lịch sử</th>' +
                '<th scope="col">Quốc hiệu / Đơn vị hành chính</th>' +
                '<th scope="col">Kinh đô / Trị sở trung tâm</th>' +
                '<th scope="col">Biểu tượng nhận diện</th>' +
                '<th scope="col">Cương vực lãnh thổ trọng tâm</th>' +
                '<th scope="col" style="width:118px;text-align:center;">Thao tác</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';

    container.appendChild(section);

    // Chuyển đổi chế độ hiển thị (Tự động / Bảng cuộn / Thẻ Infographic)
    var viewBtns = section.querySelectorAll('.dcls-era-view-btn');
    viewBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-view-mode');
        viewBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        section.classList.toggle('is-table-mode', mode === 'table');
        section.classList.toggle('is-cards-mode', mode === 'cards');

        var scroller = document.getElementById('dcls-inline-era-scroller');
        if (scroller) {
          scroller.dispatchEvent(new Event('scroll'));
        }
      });
    });

    // Tương tác nhấp hàng (đồng bộ mốc thời gian) và nhấp nút Khảo cứu (mở modal chuyên sâu)
    var tbody = section.querySelector('tbody');
    if (tbody) {
      tbody.addEventListener('click', function (ev) {
        var actionBtn = ev.target && ev.target.closest ? ev.target.closest('[data-open-era]') : null;
        if (actionBtn) {
          ev.stopPropagation();
          var openIdx = parseInt(actionBtn.getAttribute('data-open-era'), 10);
          if (!isNaN(openIdx)) {
            if (typeof window.chonMocLichSu === 'function') {
              window.chonMocLichSu(openIdx);
            }
            if (typeof window.moDocMoRongMoc === 'function') {
              window.moDocMoRongMoc(openIdx);
            }
          }
          return;
        }

        var rowEl = ev.target && ev.target.closest ? ev.target.closest('.dcls-era-row') : null;
        if (!rowEl) return;
        var eraIdx = parseInt(rowEl.getAttribute('data-era'), 10);
        if (!isNaN(eraIdx) && typeof window.chonMocLichSu === 'function') {
          window.chonMocLichSu(eraIdx);
          var card = document.getElementById('tl-content-card');
          if (card) {
            card.scrollIntoView({
              behavior: uuTienGiamChuyenDong() ? 'auto' : 'smooth',
              block: 'nearest'
            });
          }
        }
      });
    }

    ganBoDieuPhoiCuonBang(
      document.getElementById('dcls-inline-era-scroller'),
      document.getElementById('dcls-inline-era-shell'),
      document.getElementById('dcls-inline-era-scroll-bar')
    );
  }

  /**
   * Đồng bộ đồng loạt toàn bộ giao diện Timeline (Thanh nhảy nhanh, Tiến trình, Thẻ chi tiết, Bảng)
   */
  function dongBoGiaoDienTheoMoc(index) {
    var safeIdx = Math.max(0, Math.min(ERA_METADATA.length - 1, Number(index) || 0));
    var info = layThongTinThoiKy(safeIdx);

    // 1. Thanh tiến trình hoàng kim trên #tl-track
    var track = document.getElementById('tl-track');
    var trackWrapper = track ? track.closest('.tl-track-wrapper') : null;
    if (track) {
      var ratio = ERA_METADATA.length > 1 ? safeIdx / (ERA_METADATA.length - 1) : 0;
      track.style.setProperty('--tl-progress-ratio', ratio.toFixed(4));

      var nodes = track.querySelectorAll('.tl-node');
      nodes.forEach(function (node, i) {
        var active = i === safeIdx;
        node.classList.toggle('active', active);
        node.setAttribute('tabindex', active ? '0' : '-1');
        if (active) {
          node.setAttribute('aria-current', 'step');
          if (trackWrapper) {
            cuonNgangTrongKhung(trackWrapper, node);
          }
        } else {
          node.removeAttribute('aria-current');
        }
      });
    }

    // 2. Thanh nhảy nhanh 6 thời kỳ (.dcls-tl-quickjump)
    var qTablist = document.getElementById('dcls-tl-quickjump');
    if (qTablist) {
      var qTabs = qTablist.querySelectorAll('.dcls-tl-quickjump__btn');
      qTabs.forEach(function (btn, i) {
        var selected = i === safeIdx;
        btn.setAttribute('aria-selected', selected ? 'true' : 'false');
        btn.setAttribute('tabindex', selected ? '0' : '-1');
        if (selected) {
          cuonNgangTrongKhung(qTablist, btn);
        }
      });
    }

    // 3. Thẻ chi tiết mốc lịch sử (#tl-content-card)
    var card = document.getElementById('tl-content-card');
    if (card) {
      card.setAttribute('data-era', String(safeIdx));
    }
    var eyebrow = document.getElementById('dcls-tl-card-eyebrow');
    if (eyebrow) {
      eyebrow.textContent = info.icon + ' THỜI KỲ ' + info.roman + ' · ' + info.epigraph;
    }
    var stepCounter = document.getElementById('dcls-tl-step-counter');
    if (stepCounter) {
      stepCounter.textContent = 'MỐC ' + info.stt + ' / 06';
    }
    var elQuocHieu = document.getElementById('dcls-tl-spec-quochieu');
    var elKinhDo = document.getElementById('dcls-tl-spec-kinhdo');
    var elBieuTuong = document.getElementById('dcls-tl-spec-bieutuong');
    if (elQuocHieu) elQuocHieu.textContent = info.quocHieu;
    if (elKinhDo) elKinhDo.textContent = info.kinhDo;
    if (elBieuTuong) elBieuTuong.textContent = info.bieuTuong;

    // 4. Bảng tổng hợp 6 thời kỳ trên trang (#dcls-era-infographic)
    var inlinePanel = document.getElementById('dcls-era-infographic');
    if (inlinePanel) {
      inlinePanel.querySelectorAll('.dcls-era-row').forEach(function (r, i) {
        r.classList.toggle('is-active-era', i === safeIdx);
      });
    }
  }

  /**
   * [T0310–T0311] Nâng cấp .dmr-container & .dmr-overview-table bên trong Modal Đọc Mở Rộng
   */
  function nangCapNoiDungDocMoRongModal(bodyEl) {
    if (!bodyEl) return;
    var dmrContainer = bodyEl.querySelector('.dmr-container');
    if (!dmrContainer || dmrContainer.getAttribute('data-dcls-enhanced') === '1') {
      return;
    }
    dmrContainer.setAttribute('data-dcls-enhanced', '1');

    // 1. Chuẩn hóa thanh tab .dmr-tabs trong Modal
    var dmrTabs = dmrContainer.querySelector('.dmr-tabs');
    if (dmrTabs) {
      dmrTabs.setAttribute('role', 'tablist');
      dmrTabs.setAttribute('aria-label', 'Các thời kỳ khảo cứu lịch sử');
      var tabBtns = dmrTabs.querySelectorAll('.dmr-tab-btn');
      tabBtns.forEach(function (btn) {
        btn.setAttribute('type', 'button');
        btn.setAttribute('role', 'tab');
        var isActive = btn.classList.contains('active');
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        if (isActive) {
          window.requestAnimationFrame(function () {
            cuonNgangTrongKhung(dmrTabs, btn);
          });
        }
      });
    }

    dmrContainer.querySelectorAll('.dmr-nav-btn, .dmr-copy-btn, .dmr-link-box__btn').forEach(function (btn) {
      if (!btn.getAttribute('type')) {
        btn.setAttribute('type', 'button');
      }
    });

    // 2. Nâng cấp Bảng Tổng Hợp 6 Thời Kỳ (.dmr-overview-table-wrap) trong Tab 7 Modal
    var tableWrap = dmrContainer.querySelector('.dmr-overview-table-wrap');
    var table = tableWrap ? tableWrap.querySelector('.dmr-overview-table') : null;
    if (tableWrap && table) {
      tableWrap.setAttribute('role', 'region');
      tableWrap.setAttribute('tabindex', '0');
      tableWrap.setAttribute('aria-label', 'Bảng tổng hợp 6 thời kỳ lịch sử Việt Nam');

      // Chèn thanh chỉ báo cuộn ngang + công tắc Bảng/Thẻ ngay phía trên bảng trong Modal
      var modalToolbarWrap = document.createElement('div');
      modalToolbarWrap.innerHTML =
        '<div style="display:flex;justify-content:flex-end;margin-bottom:8px;">' +
          '<div class="dcls-era-view-switch" role="group" aria-label="Chế độ xem bảng trong hộp thoại">' +
            '<button type="button" class="dcls-era-view-btn" data-modal-view="auto" aria-pressed="true">⚡ Tự động</button>' +
            '<button type="button" class="dcls-era-view-btn" data-modal-view="table" aria-pressed="false">▦ Bảng cuộn</button>' +
          '</div>' +
        '</div>' +
        taoThanhChiBaoCuonBangHtml('dcls-modal-era');

      tableWrap.parentNode.insertBefore(modalToolbarWrap, tableWrap);

      var mViewBtns = modalToolbarWrap.querySelectorAll('[data-modal-view]');
      mViewBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var vMode = btn.getAttribute('data-modal-view');
          mViewBtns.forEach(function (b) {
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });
          tableWrap.classList.toggle('is-table-mode', vMode === 'table');
          tableWrap.dispatchEvent(new Event('scroll'));
        });
      });

      // Khử màu cứng inline & gắn data-era + data-label chuẩn Infographic cho từng hàng/ô
      var rows = table.querySelectorAll('tbody tr');
      rows.forEach(function (tr, rIdx) {
        tr.setAttribute('data-era', String(rIdx));
        var cells = tr.querySelectorAll('td');
        cells.forEach(function (td, cIdx) {
          if (TABLE_COLUMN_LABELS[cIdx]) {
            td.setAttribute('data-label', TABLE_COLUMN_LABELS[cIdx]);
          }
          // Gỡ màu chữ cứng inline để biến CSS Sáng/Tối kiểm soát 100% độ tương phản
          if (cIdx === 0) {
            td.classList.add('dcls-era-cell-stt');
            td.style.color = '';
          } else if (cIdx === 1) {
            var strongEl = td.querySelector('strong');
            if (strongEl) {
              strongEl.classList.add('dcls-era-cell-name');
              strongEl.style.color = '';
            }
          } else if (cIdx === 2) {
            td.classList.add('dcls-era-cell-year');
            td.style.color = '';
          } else if (cIdx === 5) {
            var badgeSpan = td.querySelector('span');
            if (badgeSpan) {
              badgeSpan.classList.add('dcls-era-badge-symbol');
              badgeSpan.style.background = '';
              badgeSpan.style.color = '';
            }
          } else if (cIdx === 6) {
            td.classList.add('dcls-era-cell-territory');
          } else if (cIdx === 7) {
            var actBtn = td.querySelector('button');
            if (actBtn) {
              actBtn.setAttribute('type', 'button');
              actBtn.classList.add('dcls-era-action-btn');
            }
          }
        });
      });

      ganBoDieuPhoiCuonBang(
        tableWrap,
        null,
        document.getElementById('dcls-modal-era-scroll-bar')
      );
    }

    // Gắn data-era cho các thẻ bản đồ trong .dmr-gallery-grid
    dmrContainer.querySelectorAll('.dmr-gallery-item').forEach(function (card, idx) {
      card.setAttribute('data-era', String(idx));
    });
  }

  /**
   * [T0312–T0315] Bọc nâng cấp không xâm lấn các hàm toàn cục của Trục Thời Gian & Modal
   */
  function bocHamToanCucTimeline() {
    // 1. Nâng cấp chonMocLichSu(index): Chống đua timer, tôn trọng Reduced Motion & đồng bộ 4 vùng
    if (typeof window.chonMocLichSu === 'function' && !window.chonMocLichSu.__dclsWrapped) {
      var wrappedChonMoc = function (index) {
        var list = Array.isArray(window.duLieuDongLichSu) ? window.duLieuDongLichSu : ERA_METADATA;
        if (index < 0 || index >= list.length) return;

        window.mocHienTai = index;
        var moc = layThongTinThoiKy(index);

        if (unrollTimerId !== null) {
          clearTimeout(unrollTimerId);
          unrollTimerId = null;
        }

        dongBoGiaoDienTheoMoc(index);

        var card = document.getElementById('tl-content-card');
        var capNhatVanBanThe = function () {
          var tEl = document.getElementById('tl-display-title');
          var pEl = document.getElementById('tl-display-period');
          var txtEl = document.getElementById('tl-display-text');
          if (tEl) tEl.textContent = moc.tieuDe;
          if (pEl) pEl.textContent = moc.nam;
          if (txtEl && moc.noiDung) txtEl.textContent = moc.noiDung;

          var btnRead = document.getElementById('tl-btn-read-morong');
          if (btnRead) {
            btnRead.innerHTML = '📖 Đọc mở rộng: ' + thoatHtml(moc.tenMoc);
            btnRead.onclick = function () {
              if (typeof window.moDocMoRongMoc === 'function') {
                window.moDocMoRongMoc(index);
              }
            };
          }
        };

        if (!card || uuTienGiamChuyenDong()) {
          if (card) {
            card.classList.remove('parchment-unroll-exit', 'parchment-unroll-enter');
          }
          capNhatVanBanThe();
        } else {
          card.classList.add('parchment-unroll-exit');
          unrollTimerId = setTimeout(function () {
            unrollTimerId = null;
            capNhatVanBanThe();
            card.classList.remove('parchment-unroll-exit');
            card.classList.add('parchment-unroll-enter');
            void card.offsetWidth;
            card.classList.remove('parchment-unroll-enter');
          }, 140);
        }

        if (typeof window.capNhatBreadcrumb === 'function') {
          window.capNhatBreadcrumb('Trang chủ > Dòng lịch sử > ' + moc.tenMoc);
        }
      };

      wrappedChonMoc.__dclsWrapped = true;
      window.chonMocLichSu = wrappedChonMoc;
    }

    // 2. Nâng cấp moDocMoRongMoc(index): Cấm gán position: fixed lên body (chống nhảy cuộn — T0312)
    if (typeof window.moDocMoRongMoc === 'function' && !window.moDocMoRongMoc.__dclsWrapped) {
      var origMoDocMoRong = window.moDocMoRongMoc;
      var wrappedMoDocMoRong = function (index) {
        var savedY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        origMoDocMoRong.call(window, index);

        // Hủy lập tức khóa cứng position: fixed trên body để giữ nguyên vị trí cuộn trang
        if (document.body && document.body.style.position === 'fixed') {
          document.body.style.position = '';
          document.body.style.top = '';
          document.body.style.width = '';
          window.scrollTo(0, savedY);
        }
        window._savedScrollY = savedY;

        var bodyEl = document.getElementById('modal-body-content');
        if (bodyEl) {
          nangCapNoiDungDocMoRongModal(bodyEl);
        }
      };

      wrappedMoDocMoRong.__dclsWrapped = true;
      window.moDocMoRongMoc = wrappedMoDocMoRong;
    }

    // 3. Nâng cấp chuyenTabDocMoRong(index): Đồng bộ toàn diện khi đổi tab trong Modal
    if (typeof window.chuyenTabDocMoRong === 'function' && !window.chuyenTabDocMoRong.__dclsWrapped) {
      var origChuyenTab = window.chuyenTabDocMoRong;
      var wrappedChuyenTab = function (index) {
        origChuyenTab.call(window, index);
        var bodyEl = document.getElementById('modal-body-content');
        if (bodyEl) {
          nangCapNoiDungDocMoRongModal(bodyEl);
        }
        if (typeof index === 'number' && index >= 0 && index < ERA_METADATA.length) {
          dongBoGiaoDienTheoMoc(index);
        }
      };

      wrappedChuyenTab.__dclsWrapped = true;
      window.chuyenTabDocMoRong = wrappedChuyenTab;
    }

    // 4. Nâng cấp moPhongToHinh(src, caption): Đảm bảo #dmr-lightbox luôn nổi trên Modal (T0313)
    if (typeof window.moPhongToHinh === 'function' && !window.moPhongToHinh.__dclsWrapped) {
      var origMoPhongTo = window.moPhongToHinh;
      var wrappedMoPhongTo = function (src, caption) {
        origMoPhongTo.call(window, src, caption);
        var lb = document.getElementById('dmr-lightbox');
        var modalOverlay = document.getElementById('antique-modal-overlay');
        if (lb && modalOverlay) {
          var modalZ = parseInt(window.getComputedStyle(modalOverlay).zIndex, 10);
          if (!isNaN(modalZ) && modalZ >= 3200) {
            lb.style.zIndex = String(modalZ + 10);
          }
        }
      };

      wrappedMoPhongTo.__dclsWrapped = true;
      window.moPhongToHinh = wrappedMoPhongTo;
    }
  }

  /**
   * Quan sát #modal-body-content dự phòng trường hợp hàm nội tuyến render lại .dmr-container
   */
  function theoDoiModalDocMoRong() {
    var bodyEl = document.getElementById('modal-body-content');
    if (bodyEl && typeof MutationObserver !== 'undefined') {
      var observer = new MutationObserver(function () {
        if (bodyEl.querySelector('.dmr-container:not([data-dcls-enhanced="1"])')) {
          nangCapNoiDungDocMoRongModal(bodyEl);
        }
      });
      observer.observe(bodyEl, { childList: true });
    }

    // Hỗ trợ phím Escape để đóng #dmr-lightbox trước khi đóng Modal nền
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        var lb = document.getElementById('dmr-lightbox');
        if (lb && lb.classList.contains('active') && typeof window.dongPhongToHinh === 'function') {
          ev.stopPropagation();
          window.dongPhongToHinh();
        }
      }
    });
  }

  /**
   * Điểm khởi chạy chính cho phân hệ Trục Thời Gian & Bảng Tổng Hợp 6 Thời Kỳ (A15)
   */
  function khoiChayPhanHeTimeline() {
    var section = document.getElementById('interactive-timeline');
    if (!section) {
      return;
    }

    var container = section.querySelector('.interactive-timeline__container') || section;
    var trackWrapper = section.querySelector('.tl-track-wrapper');

    khoiTaoThanhNhayNhanh(container, trackWrapper);
    nangCapDaiBienNienSu();
    nangCapTheChiTietMoc();
    khoiTaoBangInfographicTrenTrang(container);
    bocHamToanCucTimeline();
    theoDoiModalDocMoRong();

    var initialIdx = typeof window.mocHienTai === 'number' ? window.mocHienTai : 0;
    dongBoGiaoDienTheoMoc(initialIdx);
  }

  // Xuất API công khai phục vụ kiểm thử & điều phối liên phân hệ (T0315)
  window.DclsTimeline = Object.freeze({
    agent: 'A15',
    taskRange: 'T0295-T0315',
    syncEra: dongBoGiaoDienTheoMoc,
    enhanceModalReader: nangCapNoiDungDocMoRongModal,
    init: khoiChayPhanHeTimeline
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', khoiChayPhanHeTimeline, { once: true });
  } else {
    khoiChayPhanHeTimeline();
  }
})(window, document);
