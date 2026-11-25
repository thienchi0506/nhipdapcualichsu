/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE HERITAGE UI DESIGN SYSTEM
 * File:        ui-pages/trang-chinh-museum3d.js
 * Agent:       A17 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 2 — Quản lý bởi Tổng Công Trình Sư LEAD-02
 * Task Range:  T0337-T0357
 * ============================================================================
 * Bộ điều khiển Phòng Trưng Bày Bảo Vật 3D Tương Tác 360° (trang-chinh.html):
 *   1. Nâng cấp buồng ngắm Studio Spotlight sâu thẳm (#wrapper-viewer-1/2)
 *      tôn sắc đồng cổ Trống Đồng Đông Sơn và thớ gỗ lim Cọc Bạch Đằng 1288.
 *   2. Biến cụm điều khiển thành Floating Glass Control Dock (.btn-3d-ctrl)
 *      với biểu tượng Vector sắc nét, chuẩn cảm ứng 44px & phím tắt buồng ngắm.
 *   3. Bổ sung Công tắc đổi ánh sáng buồng ngắm (Ánh sáng Hoàng Kim Bảo Tàng
 *      vs Ánh sáng Khảo Cổ Trung Tính) đồng bộ 2 chiều với doiChieuSangBaoTang.
 *   4. Bổ sung Gợi ý thao tác xoay 360° thích ứng chuột/cảm ứng và tự ẩn tinh tế
 *      ngay sau lần tương tác đầu tiên của người dùng.
 *   5. Bảo toàn tuyệt đối 100% cơ chế nạp On-Demand không tải trước tệp .glb nặng
 *      (16.5 MB & 76.4 MB), kèm nút kích hoạt trực tiếp ở trạng thái chờ xem.
 * ============================================================================
 */
(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // Khóa chống khởi tạo trùng lặp (Idempotent Singleton Guard)
  if (window.__DCLS_MUSEUM3D_BOOTED__) {
    return;
  }
  window.__DCLS_MUSEUM3D_BOOTED__ = true;

  var ARTIFACT_META = {
    1: {
      id: 1,
      shortName: 'Trống Đồng Đông Sơn',
      sizeLabel: '16.5 MB',
      defaultKelvin: 'STUDIO · 3200K HOÀNG KIM',
      ariaRegion: 'Buồng ngắm 3D Bảo vật Trống Đồng Đông Sơn'
    },
    2: {
      id: 2,
      shortName: 'Cọc Gỗ Bạch Đằng 1288',
      sizeLabel: '76.4 MB',
      defaultKelvin: 'STUDIO · 3200K HOÀNG KIM',
      ariaRegion: 'Buồng ngắm 3D Bảo vật Cọc Gỗ Bạch Đằng 1288'
    }
  };

  // Theo dõi ObjectURL cục bộ để giải phóng bộ nhớ khi người dùng đổi tệp .glb nhiều lần
  var localBlobUrls = { 1: null, 2: null };

  // Lưu trạng thái đã ẩn gợi ý 360° theo phiên mở trang cho từng buồng ngắm
  var hintDismissedState = { 1: false, 2: false };

  // Lưu chế độ chiếu sáng hiện hành của từng buồng ngắm ('hoang-kim' | 'khao-co' | 'tram-co')
  var chamberLightState = { 1: 'hoang-kim', 2: 'hoang-kim' };

  /**
   * Bộ biểu tượng Vector mảnh tinh xảo (viewBox 0 0 24 24, stroke-width 1.7)
   * Độc lập không phụ thuộc mạng, tích hợp mượt với DclsIcons nếu sẵn có.
   */
  var CHAMBER_SVGS = {
    rotate360:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 12c0 2.48-4.03 4.5-9 4.5S3 14.48 3 12c0-2.1 2.88-3.87 6.8-4.36"/>' +
      '<path d="M14.2 7.64C18.12 8.13 21 9.9 21 12"/>' +
      '<path d="M13.5 14l2.5 2.5-2.5 2.5"/>' +
      '<circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>' +
      '</svg>',
    zoomIn:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="11" cy="11" r="6.8"/>' +
      '<path d="M20 20l-4.15-4.15"/>' +
      '<path d="M11 8.2v5.6M8.2 11h5.6"/>' +
      '</svg>',
    zoomOut:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="11" cy="11" r="6.8"/>' +
      '<path d="M20 20l-4.15-4.15"/>' +
      '<path d="M8.2 11h5.6"/>' +
      '</svg>',
    resetView:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3.8 9V5.6A1.8 1.8 0 0 1 5.6 3.8H9"/>' +
      '<path d="M15 3.8h3.4A1.8 1.8 0 0 1 20.2 5.6V9"/>' +
      '<path d="M20.2 15v3.4a1.8 1.8 0 0 1-1.8 1.8H15"/>' +
      '<path d="M9 20.2H5.6a1.8 1.8 0 0 1-1.8-1.8V15"/>' +
      '<circle cx="12" cy="12" r="2.6"/>' +
      '</svg>',
    touchScroll:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3.5v17"/>' +
      '<path d="M8.8 6.7L12 3.5l3.2 3.2"/>' +
      '<path d="M8.8 17.3L12 20.5l3.2-3.2"/>' +
      '</svg>',
    touchRotate:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/>' +
      '<path d="M8.5 10.5V7.6a3.5 3.5 0 0 1 7 0v2.9"/>' +
      '</svg>',
    expand:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M15 4h5v5M20 4l-5.8 5.8"/>' +
      '<path d="M9 20H4v-5M4 20l5.8-5.8"/>' +
      '</svg>',
    collapse:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 14h6v6M10 14l-6 6"/>' +
      '<path d="M20 10h-6V4M14 10l6-6"/>' +
      '</svg>',
    sunGold:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4"/>' +
      '<path d="M12 2.5v2.4M12 19.1v2.4M4.93 4.93l1.7 1.7M17.37 17.37l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.93 19.07l1.7-1.7M17.37 6.63l1.7-1.7"/>' +
      '</svg>',
    archNeutral:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8"/>' +
      '<path d="M12 4v16"/>' +
      '<path d="M12 7.2l4.8 4.8-4.8 4.8"/>' +
      '</svg>',
    cubeLoad:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 2.8L20 7.4v9.2l-8 4.6-8-4.6V7.4l8-4.6Z"/>' +
      '<path d="M12 21.2V12M20 7.4L12 12 4 7.4"/>' +
      '</svg>'
  };

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function isCoarsePointer() {
    return Boolean(
      window.matchMedia && window.matchMedia('(pointer: coarse)').matches
    );
  }

  /**
   * Xóa các thuộc tính inline style gây xung đột màu theme hoặc chứa `transition: all`,
   * nhưng BẢO TOÀN tuyệt đối các thuộc tính điều khiển ẩn/hiện (`display`, `width` tiến trình).
   */
  function clearConflictingInlineStyles(el, props) {
    if (!el || !el.style || !Array.isArray(props)) {
      return;
    }
    for (var i = 0; i < props.length; i += 1) {
      el.style[props[i]] = '';
    }
  }

  /**
   * Đồng bộ trạng thái ngữ nghĩa cho huy hiệu #status-badge-1/2 (không gán màu cứng inline).
   */
  function syncStatusBadgeSemantics(frameId, forcedState) {
    var badge = document.getElementById('status-badge-' + frameId);
    if (!badge) {
      return;
    }
    clearConflictingInlineStyles(badge, ['color', 'background', 'backgroundColor', 'border', 'borderColor']);

    var state = forcedState;
    if (!state) {
      var txt = (badge.textContent || '').toLowerCase();
      if (txt.indexOf('đang hiển thị') !== -1 || txt.indexOf('🟢') !== -1) {
        state = 'ready';
      } else if (txt.indexOf('chờ nạp') !== -1 || txt.indexOf('⚠') !== -1) {
        state = 'warn';
      } else {
        state = 'standby';
      }
    }
    badge.setAttribute('data-badge-state', state);
  }

  /**
   * Tính toán chuỗi hướng dẫn thao tác xoay 360° theo loại con trỏ và chế độ cảm ứng 1/2 ngón.
   */
  function getOrbitHintLabel(frameId) {
    var viewer = document.getElementById('viewer-baovat-' + frameId);
    var touchMode = viewer ? (viewer.getAttribute('touch-action') || 'pan-y') : 'pan-y';
    if (isCoarsePointer()) {
      if (touchMode === 'none') {
        return 'Vuốt 1 ngón xoay 360° · Chụm 2 ngón thu phóng';
      }
      return 'Chạm 2 ngón xoay 360° · Vuốt 1 ngón cuộn trang';
    }
    return 'Kéo chuột xoay 360° · Lăn chuột thu phóng chi tiết';
  }

  /**
   * Cập nhật nội dung gợi ý xoay 360° (nếu chưa bị ẩn).
   */
  function refreshOrbitHintText(frameId) {
    var hintTextEl = document.getElementById('dcls-orbit-hint-text-' + frameId);
    if (hintTextEl) {
      hintTextEl.textContent = getOrbitHintLabel(frameId);
    }
  }

  /**
   * Ẩn tinh tế gợi ý xoay 360° ngay sau lần tương tác đầu tiên của người dùng (T0353).
   */
  function dismissOrbitHint(frameId) {
    hintDismissedState[frameId] = true;
    var hintEl = document.getElementById('dcls-orbit-hint-' + frameId);
    if (!hintEl) {
      return;
    }
    hintEl.classList.add('is-dismissed');
    hintEl.setAttribute('data-dismissed', 'true');
  }

  /**
   * Hiển thị giao diện chờ nạp On-Demand sang trọng trên #loading-overlay-1/2
   * khi tệp .glb nặng chưa được gán `src` (T0347, T0348, T0354).
   */
  function renderStandbyOverlayPrompt(frameId) {
    var wrapper = document.getElementById('wrapper-viewer-' + frameId);
    var viewer = document.getElementById('viewer-baovat-' + frameId);
    var overlay = document.getElementById('loading-overlay-' + frameId);
    var textEl = document.getElementById('loading-text-' + frameId);
    if (!wrapper || !viewer || !overlay || !textEl) {
      return;
    }

    var blobUrl = (frameId === 1)
      ? window.__MODEL_TRONG_DONG_BLOB_URL
      : window.__MODEL_COC_BACH_DANG_BLOB_URL;

    if (viewer.loaded || blobUrl) {
      wrapper.setAttribute('data-load-state', 'loaded');
      syncStatusBadgeSemantics(frameId, 'ready');
      return;
    }

    if (viewer.getAttribute('src')) {
      wrapper.setAttribute('data-load-state', 'loading');
      return;
    }

    wrapper.setAttribute('data-load-state', 'standby');
    syncStatusBadgeSemantics(frameId, 'standby');

    var meta = ARTIFACT_META[frameId] || ARTIFACT_META[1];
    textEl.innerHTML =
      '<div style="font-weight:700;margin-bottom:3px;">Chế độ tiết kiệm băng thông · Nạp theo yêu cầu</div>' +
      '<div style="opacity:0.84;font-size:0.72rem;">' +
        meta.shortName + ' (' + meta.sizeLabel + ' · chuẩn WebGL 360°)' +
      '</div>' +
      '<button type="button" class="dcls-3d-ondemand-btn" data-dcls-load-model="' + frameId + '">' +
        CHAMBER_SVGS.cubeLoad +
        '<span>Khởi tạo &amp; Chiêm ngưỡng 360°</span>' +
      '</button>';

    var triggerBtn = textEl.querySelector('[data-dcls-load-model]');
    if (triggerBtn) {
      triggerBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        activateModelOnDemand(frameId);
      });
    }
  }

  /**
   * Kích hoạt nạp mô hình 3D theo yêu cầu cho đúng một khung ngắm (T0354).
   */
  function activateModelOnDemand(frameId) {
    var wrapper = document.getElementById('wrapper-viewer-' + frameId);
    var textEl = document.getElementById('loading-text-' + frameId);
    var meta = ARTIFACT_META[frameId] || ARTIFACT_META[1];

    if (wrapper) {
      wrapper.setAttribute('data-load-state', 'loading');
    }
    if (textEl) {
      textEl.textContent = 'Đang kết nối buồng ngắm ' + meta.shortName + ' (0% / ' + meta.sizeLabel + ')…';
    }
    if (typeof window.khoiTaoViewerBaoVat3D === 'function') {
      window.khoiTaoViewerBaoVat3D([frameId]);
    }
  }

  /**
   * Chuẩn hóa tên chế độ ánh sáng và áp dụng đồng bộ lên cả Công tắc Buồng ngắm,
   * thông số quang học <model-viewer> và thanh .museum-lighting-group (T0350, T0351).
   */
  function applyChamberLighting(frameId, rawMode, skipLegacyCall) {
    var wrapper = document.getElementById('wrapper-viewer-' + frameId);
    var viewer = document.getElementById('viewer-baovat-' + frameId);
    if (!wrapper && !viewer) {
      return;
    }

    var chamberMode = 'hoang-kim';
    var legacyMode = 'gold';
    var kelvinLabel = 'STUDIO · 3200K HOÀNG KIM';

    if (rawMode === 'neutral' || rawMode === 'khao-co') {
      chamberMode = 'khao-co';
      legacyMode = 'neutral';
      kelvinLabel = 'STUDIO · 5500K KHẢO CỔ';
    } else if (rawMode === 'dramatic' || rawMode === 'tram-co') {
      chamberMode = 'tram-co';
      legacyMode = 'dramatic';
      kelvinLabel = 'STUDIO · 2700K TRẦM CỔ';
    }

    chamberLightState[frameId] = chamberMode;

    if (wrapper) {
      wrapper.setAttribute('data-chamber-light', chamberMode);
    }

    var kelvinEl = document.getElementById('dcls-studio-kelvin-' + frameId);
    if (kelvinEl) {
      kelvinEl.textContent = kelvinLabel;
    }

    // Tinh chỉnh quang học trực tiếp trên <model-viewer> (không kích hoạt tải mạng nếu chưa có src)
    if (viewer) {
      if (chamberMode === 'hoang-kim') {
        viewer.setAttribute('exposure', '1.38');
        viewer.setAttribute('shadow-intensity', '1.95');
        viewer.setAttribute('shadow-softness', '0.52');
        viewer.setAttribute('environment-image', 'legacy');
      } else if (chamberMode === 'tram-co') {
        viewer.setAttribute('exposure', '0.88');
        viewer.setAttribute('shadow-intensity', '2.45');
        viewer.setAttribute('shadow-softness', '0.24');
        viewer.setAttribute('environment-image', 'legacy');
      } else {
        viewer.setAttribute('exposure', '1.15');
        viewer.setAttribute('shadow-intensity', '1.45');
        viewer.setAttribute('shadow-softness', '0.82');
        viewer.setAttribute('environment-image', 'neutral');
      }
    }

    // Đồng bộ trạng thái aria-pressed trên Công tắc Ánh sáng Buồng ngắm góc trên
    if (wrapper) {
      var switchBtns = wrapper.querySelectorAll('.dcls-chamber-light-btn');
      for (var i = 0; i < switchBtns.length; i += 1) {
        var btnMode = switchBtns[i].getAttribute('data-light-mode');
        switchBtns[i].setAttribute('aria-pressed', btnMode === chamberMode ? 'true' : 'false');
      }
    }

    // Đồng bộ trạng thái .active trên nhóm nút chiếu sáng bên dưới (.museum-lighting-btn)
    var card = document.getElementById('showcase-card-' + frameId);
    if (card) {
      var legacyBtns = card.querySelectorAll('.museum-lighting-btn');
      for (var j = 0; j < legacyBtns.length; j += 1) {
        legacyBtns[j].classList.remove('active');
        legacyBtns[j].setAttribute('aria-pressed', 'false');
      }
      var targetLegacyBtn = document.getElementById('btn-light-' + frameId + '-' + legacyMode);
      if (targetLegacyBtn) {
        targetLegacyBtn.classList.add('active');
        targetLegacyBtn.setAttribute('aria-pressed', 'true');
      }
    }

    if (!skipLegacyCall && typeof rawLegacyDoiChieuSang === 'function') {
      var matchBtn = document.getElementById('btn-light-' + frameId + '-' + legacyMode);
      rawLegacyDoiChieuSang(frameId, legacyMode, matchBtn);
      // Giữ lại tinh chỉnh quang học Studio sau khi hàm cũ chạy
      if (viewer && chamberMode === 'hoang-kim') {
        viewer.setAttribute('exposure', '1.38');
        viewer.setAttribute('shadow-intensity', '1.95');
        viewer.setAttribute('shadow-softness', '0.52');
        viewer.setAttribute('environment-image', 'legacy');
      }
    }
  }

  /**
   * Đổi nhanh giữa 2 chế độ chủ đạo: Hoàng Kim Bảo Tàng <-> Khảo Cổ Trung Tính.
   */
  function toggleChamberPrimaryLighting(frameId) {
    var nextMode = chamberLightState[frameId] === 'hoang-kim' ? 'khao-co' : 'hoang-kim';
    applyChamberLighting(frameId, nextMode, false);
  }

  /**
   * Mở rộng buồng ngắm toàn màn hình (Fullscreen API kèm fallback co giãn an toàn,
   * tuyệt đối không gán position: fixed lên html/body gây nhảy cuộn).
   */
  function toggleChamberExpand(frameId) {
    var wrapper = document.getElementById('wrapper-viewer-' + frameId);
    var btnFs = document.getElementById('btn-fs-' + frameId);
    if (!wrapper) {
      return;
    }

    if (document.fullscreenElement === wrapper) {
      if (typeof document.exitFullscreen === 'function') {
        document.exitFullscreen().catch(function () {});
      }
      return;
    }

    if (document.fullscreenEnabled && typeof wrapper.requestFullscreen === 'function') {
      wrapper.requestFullscreen().catch(function () {
        var expanded = wrapper.classList.toggle('is-chamber-expanded');
        syncFullscreenBtn(frameId, expanded);
      });
      return;
    }

    var isExpanded = wrapper.classList.toggle('is-chamber-expanded');
    syncFullscreenBtn(frameId, isExpanded);
  }

  function syncFullscreenBtn(frameId, isExpanded) {
    var btnFs = document.getElementById('btn-fs-' + frameId);
    if (!btnFs) {
      return;
    }
    btnFs.setAttribute('aria-pressed', isExpanded ? 'true' : 'false');
    btnFs.classList.toggle('is-active', Boolean(isExpanded));
    btnFs.innerHTML = isExpanded ? CHAMBER_SVGS.collapse : CHAMBER_SVGS.expand;
    btnFs.title = isExpanded ? 'Thu gọn buồng ngắm 3D (Esc)' : 'Mở rộng toàn khung buồng ngắm 3D (Phím F)';
  }

  /**
   * Đồng bộ nút cảm ứng 1 ngón (#btn-touch-1/2) với SVG + nhãn chuẩn.
   */
  function syncTouchModeButton(frameId) {
    var viewer = document.getElementById('viewer-baovat-' + frameId);
    var btn = document.getElementById('btn-touch-' + frameId);
    if (!viewer || !btn) {
      return;
    }
    clearConflictingInlineStyles(btn, ['background', 'backgroundColor', 'border', 'borderColor', 'color', 'transition']);
    var isRotateLocked = (viewer.getAttribute('touch-action') || 'pan-y') === 'none';
    btn.setAttribute('aria-pressed', isRotateLocked ? 'true' : 'false');
    btn.classList.toggle('is-active', isRotateLocked);
    btn.innerHTML =
      (isRotateLocked ? CHAMBER_SVGS.touchRotate : CHAMBER_SVGS.touchScroll) +
      '<span class="dcls-touch-prefix">1 ngón: </span>' +
      '<span class="dcls-touch-mode-val">' + (isRotateLocked ? 'Xoay' : 'Cuộn') + '</span>';
    btn.title = isRotateLocked
      ? 'Đang khóa 1 ngón để xoay 3D — Chạm để đổi về 1 ngón cuộn trang'
      : 'Đang để 1 ngón cuộn trang an toàn — Chạm để đổi sang 1 ngón xoay 3D';
    refreshOrbitHintText(frameId);
  }

  /**
   * Đồng bộ nút tự xoay 360° (#btn-rot-1/2).
   */
  function syncAutoRotateButton(frameId) {
    var viewer = document.getElementById('viewer-baovat-' + frameId);
    var btn = document.getElementById('btn-rot-' + frameId);
    if (!viewer || !btn) {
      return;
    }
    clearConflictingInlineStyles(btn, ['background', 'backgroundColor', 'border', 'borderColor', 'color', 'transition']);
    var isRotating = Boolean(viewer.autoRotate || viewer.hasAttribute('auto-rotate'));
    // Sau khi custom element <model-viewer> đã định nghĩa, thuộc tính boolean viewer.autoRotate là nguồn chuẩn
    if (typeof viewer.autoRotate === 'boolean') {
      isRotating = viewer.autoRotate;
    }
    btn.setAttribute('aria-pressed', isRotating ? 'true' : 'false');
    btn.classList.toggle('is-active', isRotating);
    btn.title = isRotating
      ? 'Tự động xoay 360°: Đang Bật (Chạm hoặc nhấn Space để tạm dừng)'
      : 'Tự động xoay 360°: Đang Tắt (Chạm hoặc nhấn Space để bật)';
  }

  /**
   * Nâng cấp Floating Glass Control Dock (.floating-control-bar -> .dcls-3d-control-dock) (T0342, T0343).
   */
  function upgradeControlDock(wrapper, frameId) {
    var dock = wrapper.querySelector('.floating-control-bar');
    if (!dock || dock.dataset.dclsDockUpgraded === '1') {
      return;
    }
    dock.dataset.dclsDockUpgraded = '1';

    dock.classList.add('dcls-3d-control-dock', 'model-toolbar-overlay');
    dock.setAttribute('role', 'toolbar');
    dock.setAttribute('aria-label', 'Bảng điều khiển buồng ngắm 3D số ' + frameId);
    clearConflictingInlineStyles(dock, [
      'height', 'padding', 'gap', 'background', 'backgroundColor',
      'border', 'borderColor', 'borderRadius', 'boxShadow', 'transition'
    ]);

    var rawButtons = Array.prototype.slice.call(dock.querySelectorAll('button'));
    rawButtons.forEach(function (btn) {
      btn.classList.add('btn-3d-ctrl');
      clearConflictingInlineStyles(btn, [
        'width', 'height', 'padding', 'border', 'borderColor', 'borderRadius',
        'background', 'backgroundColor', 'color', 'fontSize', 'transition'
      ]);

      var onclickCode = btn.getAttribute('onclick') || '';
      if (btn.id === 'btn-rot-' + frameId) {
        btn.classList.add('is-icon-only');
        btn.setAttribute('aria-label', 'Bật hoặc tắt tự động xoay 360 độ');
        btn.innerHTML = CHAMBER_SVGS.rotate360;
      } else if (onclickCode.indexOf('zoom3D') !== -1 && onclickCode.indexOf('0.85') !== -1) {
        btn.classList.add('is-icon-only');
        btn.setAttribute('aria-label', 'Phóng to mô hình 3D');
        btn.innerHTML = CHAMBER_SVGS.zoomIn;
      } else if (onclickCode.indexOf('zoom3D') !== -1) {
        btn.classList.add('is-icon-only');
        btn.setAttribute('aria-label', 'Thu nhỏ mô hình 3D');
        btn.innerHTML = CHAMBER_SVGS.zoomOut;
      } else if (onclickCode.indexOf('reset3DView') !== -1) {
        btn.classList.add('is-icon-only');
        btn.setAttribute('aria-label', 'Đặt lại góc nhìn chuẩn');
        btn.innerHTML = CHAMBER_SVGS.resetView;
      } else if (btn.id === 'btn-touch-' + frameId) {
        btn.setAttribute('aria-label', 'Chuyển đổi chế độ cảm ứng 1 ngón cuộn hoặc xoay');
      }
    });

    // Chèn vạch ngăn mảnh tinh tế giữa các nhóm chức năng
    var btnRot = document.getElementById('btn-rot-' + frameId);
    var btnTouch = document.getElementById('btn-touch-' + frameId);
    if (btnRot && btnRot.nextSibling) {
      var sep1 = document.createElement('span');
      sep1.className = 'dcls-dock-sep';
      sep1.setAttribute('aria-hidden', 'true');
      dock.insertBefore(sep1, btnRot.nextSibling);
    }
    if (btnTouch) {
      var sep2 = document.createElement('span');
      sep2.className = 'dcls-dock-sep';
      sep2.setAttribute('aria-hidden', 'true');
      dock.insertBefore(sep2, btnTouch);
    }

    // Bổ sung nút Mở rộng toàn khung buồng ngắm (#btn-fs-1/2)
    var sep3 = document.createElement('span');
    sep3.className = 'dcls-dock-sep';
    sep3.setAttribute('aria-hidden', 'true');
    dock.appendChild(sep3);

    var btnFs = document.createElement('button');
    btnFs.type = 'button';
    btnFs.id = 'btn-fs-' + frameId;
    btnFs.className = 'btn-ctrl-circle btn-3d-ctrl is-icon-only dcls-btn-3d-fullscreen';
    btnFs.setAttribute('aria-label', 'Mở rộng toàn khung buồng ngắm 3D');
    btnFs.setAttribute('aria-pressed', 'false');
    btnFs.title = 'Mở rộng toàn khung buồng ngắm 3D (Phím F)';
    btnFs.innerHTML = CHAMBER_SVGS.expand;
    btnFs.addEventListener('click', function () {
      toggleChamberExpand(frameId);
    });
    dock.appendChild(btnFs);

    syncAutoRotateButton(frameId);
    syncTouchModeButton(frameId);
  }

  /**
   * Chèn Công tắc đổi ánh sáng buồng ngắm & Gợi ý xoay 360° tự ẩn vào #wrapper-viewer-1/2
   * (T0350, T0351, T0352, T0353).
   */
  function upgradeViewportChamber(frameId) {
    var wrapper = document.getElementById('wrapper-viewer-' + frameId);
    var viewer = document.getElementById('viewer-baovat-' + frameId);
    if (!wrapper || !viewer || wrapper.dataset.dclsChamberUpgraded === '1') {
      return;
    }
    wrapper.dataset.dclsChamberUpgraded = '1';

    var meta = ARTIFACT_META[frameId] || ARTIFACT_META[1];

    wrapper.classList.add('model-viewer-wrapper');
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', meta.ariaRegion);
    if (!wrapper.hasAttribute('tabindex')) {
      wrapper.setAttribute('tabindex', '0');
    }

    clearConflictingInlineStyles(wrapper, ['background', 'border', 'borderColor', 'borderRadius', 'boxShadow']);

    // 1. Tôn trọng prefers-reduced-motion: tạm dừng tự động xoay lúc mới mở
    if (prefersReducedMotion()) {
      viewer.removeAttribute('auto-rotate');
      viewer.autoRotate = false;
    }

    // 2. Nâng cấp thanh tiến trình & lớp phủ nạp (#loading-overlay-1/2)
    var pbarFill = document.getElementById('pbar-fill-' + frameId);
    var innerPbar = document.getElementById('inner-pbar-' + frameId);
    var overlay = document.getElementById('loading-overlay-' + frameId);
    var textEl = document.getElementById('loading-text-' + frameId);

    clearConflictingInlineStyles(pbarFill, ['transition', 'background']);
    clearConflictingInlineStyles(innerPbar, ['transition']);

    if (overlay) {
      clearConflictingInlineStyles(overlay, ['background', 'transition']);
      var directDivs = overlay.children;
      if (directDivs && directDivs.length >= 1) {
        directDivs[0].classList.add('dcls-3d-spinner');
        clearConflictingInlineStyles(directDivs[0], ['animation', 'border', 'borderTop']);
      }
      if (directDivs && directDivs.length >= 3) {
        directDivs[2].classList.add('dcls-3d-inner-track');
        clearConflictingInlineStyles(directDivs[2], ['width', 'height', 'background', 'borderRadius', 'marginTop']);
      }
    }
    if (textEl) {
      clearConflictingInlineStyles(textEl, ['background', 'color', 'borderRadius', 'fontSize', 'padding']);
    }

    // 3. Chèn HUD góc trên: Nhãn quang phổ Studio + Công tắc Ánh sáng Buồng ngắm
    var topHud = document.createElement('div');
    topHud.className = 'dcls-chamber-top-hud';
    topHud.innerHTML =
      '<div class="dcls-chamber-studio-tag" aria-hidden="true">' +
        '<span class="dcls-chamber-studio-dot"></span>' +
        '<span id="dcls-studio-kelvin-' + frameId + '">' + meta.defaultKelvin + '</span>' +
      '</div>' +
      '<div class="dcls-chamber-light-switch" role="group" aria-label="Công tắc đổi ánh sáng buồng ngắm ' + meta.shortName + '">' +
        '<button type="button" class="dcls-chamber-light-btn" data-light-mode="hoang-kim" aria-pressed="true" ' +
          'aria-label="Ánh sáng Hoàng Kim Bảo Tàng" title="Ánh sáng Hoàng Kim Bảo Tàng (3200K tôn sắc đồng cổ &amp; gỗ trầm)">' +
          CHAMBER_SVGS.sunGold +
          '<span>Hoàng Kim<span class="dcls-chamber-light-label-long"> Bảo Tàng</span></span>' +
        '</button>' +
        '<button type="button" class="dcls-chamber-light-btn" data-light-mode="khao-co" aria-pressed="false" ' +
          'aria-label="Ánh sáng Khảo Cổ Trung Tính" title="Ánh sáng Khảo Cổ Trung Tính (5500K trung thực màu hiện vật)">' +
          CHAMBER_SVGS.archNeutral +
          '<span>Khảo Cổ<span class="dcls-chamber-light-label-long"> Trung Tính</span></span>' +
        '</button>' +
      '</div>';

    wrapper.appendChild(topHud);

    var lightBtns = topHud.querySelectorAll('.dcls-chamber-light-btn');
    Array.prototype.forEach.call(lightBtns, function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var mode = btn.getAttribute('data-light-mode') || 'hoang-kim';
        applyChamberLighting(frameId, mode, false);
      });
    });

    // 4. Chèn Huy hiệu Gợi ý thao tác xoay 360° tự ẩn sau lần tương tác đầu tiên
    var orbitHint = document.createElement('div');
    orbitHint.id = 'dcls-orbit-hint-' + frameId;
    orbitHint.className = 'dcls-3d-orbit-hint' + (hintDismissedState[frameId] ? ' is-dismissed' : '');
    orbitHint.setAttribute('data-dismissed', hintDismissedState[frameId] ? 'true' : 'false');
    orbitHint.setAttribute('aria-hidden', 'true');
    orbitHint.innerHTML =
      '<span class="dcls-3d-orbit-hint__icon">' + CHAMBER_SVGS.rotate360 + '</span>' +
      '<span id="dcls-orbit-hint-text-' + frameId + '">' + getOrbitHintLabel(frameId) + '</span>';
    wrapper.appendChild(orbitHint);

    // Lắng nghe tương tác thực sự đầu tiên trên buồng ngắm để tự ẩn gợi ý 360°
    var onFirstSceneInteract = function (ev) {
      if (hintDismissedState[frameId]) {
        return;
      }
      if (ev && ev.target && ev.target.closest &&
          ev.target.closest('.dcls-chamber-top-hud, #loading-overlay-' + frameId + ', .floating-control-bar')) {
        return;
      }
      // Chỉ ẩn khi mô hình không còn ở trạng thái chờ nạp standby
      if (wrapper.getAttribute('data-load-state') === 'standby') {
        return;
      }
      dismissOrbitHint(frameId);
    };

    wrapper.addEventListener('pointerdown', onFirstSceneInteract, { passive: true });
    wrapper.addEventListener('touchstart', onFirstSceneInteract, { passive: true });
    wrapper.addEventListener('wheel', onFirstSceneInteract, { passive: true });

    viewer.addEventListener('camera-change', function (ev) {
      if (ev && ev.detail && ev.detail.source === 'user-interaction') {
        dismissOrbitHint(frameId);
      }
    });

    // 5. Nâng cấp Floating Glass Control Dock
    upgradeControlDock(wrapper, frameId);

    // 6. Phím tắt công thái học khi tiêu điểm nằm trong buồng ngắm (T0345, T0357)
    wrapper.addEventListener('keydown', function (ev) {
      if (ev.altKey || ev.ctrlKey || ev.metaKey) {
        return;
      }
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        return;
      }
      var key = ev.key;
      if (key === '+' || key === '=') {
        ev.preventDefault();
        if (typeof window.zoom3D === 'function') window.zoom3D(frameId, 0.85);
      } else if (key === '-' || key === '_') {
        ev.preventDefault();
        if (typeof window.zoom3D === 'function') window.zoom3D(frameId, 1.18);
      } else if (key === '0' || key === 'r' || key === 'R') {
        ev.preventDefault();
        if (typeof window.reset3DView === 'function') window.reset3DView(frameId);
      } else if (key === ' ' && ev.target === wrapper) {
        ev.preventDefault();
        if (typeof window.toggle3DAutoRotate === 'function') window.toggle3DAutoRotate(frameId);
      } else if (key === 'l' || key === 'L') {
        ev.preventDefault();
        toggleChamberPrimaryLighting(frameId);
      } else if (key === 'f' || key === 'F') {
        ev.preventDefault();
        toggleChamberExpand(frameId);
      } else if (key === 'Escape' && wrapper.classList.contains('is-chamber-expanded')) {
        wrapper.classList.remove('is-chamber-expanded');
        syncFullscreenBtn(frameId, false);
      }
    });

    // 7. Đồng bộ trạng thái tải ban đầu & ánh sáng mặc định (Hoàng Kim Bảo Tàng)
    bindViewerStateListeners(frameId);
    renderStandbyOverlayPrompt(frameId);
    applyChamberLighting(frameId, chamberLightState[frameId] || 'hoang-kim', true);
  }

  /**
   * Lắng nghe sự kiện tải trên <model-viewer> để đồng bộ data-load-state & huy hiệu trạng thái.
   */
  function bindViewerStateListeners(frameId) {
    var viewer = document.getElementById('viewer-baovat-' + frameId);
    var wrapper = document.getElementById('wrapper-viewer-' + frameId);
    if (!viewer || !wrapper || viewer.dataset.dclsStateEventsBound === '1') {
      return;
    }
    viewer.dataset.dclsStateEventsBound = '1';

    viewer.addEventListener('progress', function () {
      if (wrapper.getAttribute('data-load-state') !== 'loaded') {
        wrapper.setAttribute('data-load-state', 'loading');
      }
    });

    viewer.addEventListener('load', function () {
      wrapper.setAttribute('data-load-state', 'loaded');
      setTimeout(function () {
        syncStatusBadgeSemantics(frameId, 'ready');
        syncAutoRotateButton(frameId);
      }, 20);
    });

    viewer.addEventListener('error', function () {
      setTimeout(function () {
        var badge = document.getElementById('status-badge-' + frameId);
        var txt = badge ? (badge.textContent || '') : '';
        if (txt.indexOf('⚠') !== -1 || txt.indexOf('Chờ nạp') !== -1) {
          wrapper.setAttribute('data-load-state', 'error');
          syncStatusBadgeSemantics(frameId, 'warn');
        }
      }, 30);
    });
  }

  /**
   * Nâng cấp thẻ trưng bày .showcase-3d-card (#showcase-card-1, #showcase-card-2) (T0341).
   */
  function upgradeShowcaseCard(card, frameId) {
    if (!card || card.dataset.dclsCardUpgraded === '1') {
      return;
    }
    card.dataset.dclsCardUpgraded = '1';

    clearConflictingInlineStyles(card, ['background', 'backgroundColor', 'border', 'borderColor', 'borderRadius', 'boxShadow', 'padding']);

    // Kicker đầu thẻ ("Bảo Vật Quốc Gia Số 1", "Chiến Tích Đại Việt Số 2")
    var headerRow = card.firstElementChild;
    if (headerRow) {
      var titleGroup = headerRow.firstElementChild;
      if (titleGroup && titleGroup.firstElementChild && titleGroup.firstElementChild.tagName === 'SPAN') {
        var kicker = titleGroup.firstElementChild;
        kicker.classList.add('dcls-3d-card-kicker');
        clearConflictingInlineStyles(kicker, ['color', 'background', 'backgroundColor', 'borderRadius', 'padding']);
      }
    }

    var nameEl = document.getElementById('model-name-' + frameId);
    clearConflictingInlineStyles(nameEl, ['color']);

    syncStatusBadgeSemantics(frameId);

    var localLabel = card.querySelector('.btn-load-3d-local');
    clearConflictingInlineStyles(localLabel, ['background', 'borderColor', 'padding', 'fontSize', 'borderRadius', 'transition']);

    // Nâng cấp nhãn chú thích cho nhóm nút chiếu sáng bên dưới (.museum-lighting-btn)
    var btnNeutral = document.getElementById('btn-light-' + frameId + '-neutral');
    var btnGold = document.getElementById('btn-light-' + frameId + '-gold');
    var btnDramatic = document.getElementById('btn-light-' + frameId + '-dramatic');
    if (btnNeutral) {
      btnNeutral.title = 'Ánh sáng Khảo Cổ Trung Tính (5500K trung thực màu hiện vật)';
    }
    if (btnGold) {
      btnGold.title = 'Ánh sáng Hoàng Kim Bảo Tàng (3200K tôn sắc đồng cổ & gỗ trầm)';
    }
    if (btnDramatic) {
      btnDramatic.title = 'Ánh sáng Trầm Cổ Vật (Tương phản chiều sâu bảo tàng)';
    }

    // Hộp thuyết minh lịch sử ở cuối thẻ (ngay sau .museum-placard)
    var placard = card.querySelector('.museum-placard');
    var loreBox = placard ? placard.nextElementSibling : card.lastElementChild;
    if (loreBox && loreBox.tagName === 'DIV' && !loreBox.classList.contains('museum-placard')) {
      loreBox.classList.add('dcls-3d-lore-box');
      clearConflictingInlineStyles(loreBox, ['background', 'backgroundColor', 'color', 'borderLeft', 'borderRadius', 'padding']);
      var loreTitle = loreBox.querySelector('h5');
      clearConflictingInlineStyles(loreTitle, ['color']);
      var loreParas = loreBox.querySelectorAll('p');
      for (var i = 0; i < loreParas.length; i += 1) {
        clearConflictingInlineStyles(loreParas[i], ['color', 'fontStyle']);
      }
    }

    upgradeViewportChamber(frameId);
  }

  /**
   * Đồng bộ thanh chọn bảo vật (.tab-3d-model-btn / .btn-3d-tab) (T0346).
   */
  function syncShowcaseTabButtons(activeTarget) {
    var btn1 = document.getElementById('btn-tab-3d-1');
    var btn2 = document.getElementById('btn-tab-3d-2');
    var btnBoth = document.getElementById('btn-tab-3d-both');
    var buttons = [
      { el: btn1, key: 1 },
      { el: btn2, key: 2 },
      { el: btnBoth, key: 'both' }
    ];

    buttons.forEach(function (item) {
      if (!item.el) {
        return;
      }
      item.el.classList.add('tab-3d-model-btn');
      item.el.setAttribute('role', 'tab');
      clearConflictingInlineStyles(item.el, [
        'background', 'backgroundColor', 'color', 'border', 'borderColor',
        'borderRadius', 'boxShadow', 'padding', 'fontSize', 'transition'
      ]);
      if (typeof activeTarget !== 'undefined') {
        var isActive = (item.key === activeTarget) ||
          (activeTarget !== 1 && activeTarget !== 2 && item.key === 'both');
        item.el.classList.toggle('active', isActive);
        item.el.setAttribute('aria-selected', isActive ? 'true' : 'false');
      } else {
        var hasActive = item.el.classList.contains('active');
        item.el.setAttribute('aria-selected', hasActive ? 'true' : 'false');
      }
    });
  }

  /**
   * Nâng cấp toàn diện phân khu #pane-bt-3d-models mỗi khi được kết xuất vào DOM (T0356).
   */
  function upgradeMuseum3DPane(pane) {
    if (!pane) {
      return;
    }

    if (pane.dataset.dclsMuseum3dUpgraded !== '1') {
      pane.dataset.dclsMuseum3dUpgraded = '1';

      // 1. Banner đầu phòng trưng bày
      var heroBox = pane.firstElementChild;
      if (heroBox && heroBox.tagName === 'DIV') {
        heroBox.classList.add('dcls-museum3d-hero');
        clearConflictingInlineStyles(heroBox, ['background', 'border', 'borderRadius', 'padding', 'color', 'boxShadow']);
        var eyebrow = heroBox.querySelector('span');
        if (eyebrow) {
          eyebrow.classList.add('dcls-museum3d-eyebrow');
          clearConflictingInlineStyles(eyebrow, ['color', 'background', 'border', 'borderRadius', 'padding']);
        }
        var h3 = heroBox.querySelector('h3');
        clearConflictingInlineStyles(h3, ['color', 'fontSize']);
        var desc = heroBox.querySelector('p');
        clearConflictingInlineStyles(desc, ['color', 'fontSize']);
      }

      // 2. Khay chuyển đổi bảo vật (.tab-3d-model-btn & .btn-3d-tab)
      var btnTab1 = document.getElementById('btn-tab-3d-1');
      if (btnTab1 && btnTab1.parentElement) {
        var rail = btnTab1.parentElement;
        rail.classList.add('dcls-3d-tab-rail');
        rail.setAttribute('role', 'tablist');
        rail.setAttribute('aria-label', 'Chế độ hiển thị buồng ngắm bảo vật 3D');
      }
      syncShowcaseTabButtons();
    }

    // 3. Nâng cấp từng thẻ bảo vật và buồng ngắm 3D
    var card1 = document.getElementById('showcase-card-1');
    var card2 = document.getElementById('showcase-card-2');
    if (card1) upgradeShowcaseCard(card1, 1);
    if (card2) upgradeShowcaseCard(card2, 2);
  }

  /**
   * Quét và nâng cấp ngay nếu #pane-bt-3d-models hoặc #wrapper-viewer-1/2 đang hiện diện.
   */
  function scanAndUpgradeMuseum3D() {
    var pane = document.getElementById('pane-bt-3d-models');
    if (pane) {
      upgradeMuseum3DPane(pane);
      return;
    }
    if (document.getElementById('wrapper-viewer-1')) {
      upgradeViewportChamber(1);
    }
    if (document.getElementById('wrapper-viewer-2')) {
      upgradeViewportChamber(2);
    }
  }

  // ============================================================================
  // BỌC PHI XÂM LẤN CÁC HÀM TOÀN CỤC CỦA TRANG-CHINH.HTML (T0354, T0355, T0356)
  // Bảo toàn 100% chữ ký hàm, logic nghiệp vụ & cơ chế nạp On-Demand.
  // ============================================================================
  var rawLegacyDoiChieuSang = null;

  function wrapHostFunctions() {
    // 1. Bảo toàn & siết chặt nạp On-Demand cho khoiTaoViewerBaoVat3D
    if (typeof window.khoiTaoViewerBaoVat3D === 'function' &&
        !window.khoiTaoViewerBaoVat3D.__dclsWrapped) {
      var origKhoiTao = window.khoiTaoViewerBaoVat3D;
      var wrappedKhoiTao = function (frameIds) {
        scanAndUpgradeMuseum3D();

        var hasExplicitIds = Array.isArray(frameIds) && frameIds.length > 0;
        var pane = document.getElementById('pane-bt-3d-models');

        // Chặn tải ngầm tệp .glb 16.5MB khi người dùng mới mở tab "Tổng Quan Bảo Tàng"
        // mà #pane-bt-3d-models vẫn đang display: none!
        if (!hasExplicitIds && pane && window.getComputedStyle(pane).display === 'none') {
          pane.dataset.dclsPendingDefaultInit = '1';
          return;
        }

        if (pane) {
          delete pane.dataset.dclsPendingDefaultInit;
        }

        var targets = hasExplicitIds ? frameIds : [1];
        targets.forEach(function (id) {
          bindViewerStateListeners(id);
          var wrapper = document.getElementById('wrapper-viewer-' + id);
          var viewer = document.getElementById('viewer-baovat-' + id);
          var textEl = document.getElementById('loading-text-' + id);
          var meta = ARTIFACT_META[id] || ARTIFACT_META[1];
          if (wrapper && (!viewer || !viewer.loaded)) {
            wrapper.setAttribute('data-load-state', 'loading');
          }
          if (textEl && textEl.querySelector('[data-dcls-load-model]')) {
            textEl.textContent = 'Đang tải ' + meta.shortName + ' (0% / ' + meta.sizeLabel + ')…';
          }
        });

        var result = origKhoiTao.apply(this, arguments);

        targets.forEach(function (id) {
          var viewer = document.getElementById('viewer-baovat-' + id);
          var wrapper = document.getElementById('wrapper-viewer-' + id);
          if (viewer && viewer.loaded && wrapper) {
            wrapper.setAttribute('data-load-state', 'loaded');
            syncStatusBadgeSemantics(id, 'ready');
          }
        });

        return result;
      };
      wrappedKhoiTao.__dclsWrapped = true;
      window.khoiTaoViewerBaoVat3D = wrappedKhoiTao;
    }

    // 2. Đồng bộ tab chuyển đổi bảo vật (chuyenTab3DShowcase)
    if (typeof window.chuyenTab3DShowcase === 'function' &&
        !window.chuyenTab3DShowcase.__dclsWrapped) {
      var origChuyenTabShowcase = window.chuyenTab3DShowcase;
      var wrappedChuyenTabShowcase = function (target) {
        var res = origChuyenTabShowcase.apply(this, arguments);
        syncShowcaseTabButtons(target);
        return res;
      };
      wrappedChuyenTabShowcase.__dclsWrapped = true;
      window.chuyenTab3DShowcase = wrappedChuyenTabShowcase;
    }

    // 3. Đồng bộ 2 chiều Công tắc Ánh sáng Buồng ngắm & doiChieuSangBaoTang
    if (typeof window.doiChieuSangBaoTang === 'function' &&
        !window.doiChieuSangBaoTang.__dclsWrapped) {
      rawLegacyDoiChieuSang = window.doiChieuSangBaoTang;
      var wrappedDoiChieuSang = function (frameId, mode, btnEl) {
        var res = rawLegacyDoiChieuSang.apply(this, arguments);
        applyChamberLighting(frameId, mode, true);
        if (btnEl) {
          btnEl.classList.add('active');
        }
        return res;
      };
      wrappedDoiChieuSang.__dclsWrapped = true;
      window.doiChieuSangBaoTang = wrappedDoiChieuSang;
    }

    // 4. Đồng bộ nút tự xoay 360° (toggle3DAutoRotate)
    if (typeof window.toggle3DAutoRotate === 'function' &&
        !window.toggle3DAutoRotate.__dclsWrapped) {
      var origToggleRotate = window.toggle3DAutoRotate;
      var wrappedToggleRotate = function (id) {
        var res = origToggleRotate.apply(this, arguments);
        syncAutoRotateButton(id);
        dismissOrbitHint(id);
        return res;
      };
      wrappedToggleRotate.__dclsWrapped = true;
      window.toggle3DAutoRotate = wrappedToggleRotate;
    }

    // 5. Đồng bộ thu phóng (zoom3D) & ẩn gợi ý xoay 360°
    if (typeof window.zoom3D === 'function' && !window.zoom3D.__dclsWrapped) {
      var origZoom = window.zoom3D;
      var wrappedZoom = function (id) {
        var res = origZoom.apply(this, arguments);
        dismissOrbitHint(id);
        return res;
      };
      wrappedZoom.__dclsWrapped = true;
      window.zoom3D = wrappedZoom;
    }

    // 6. Đồng bộ đặt lại góc nhìn (reset3DView)
    if (typeof window.reset3DView === 'function' && !window.reset3DView.__dclsWrapped) {
      var origReset = window.reset3DView;
      var wrappedReset = function (id) {
        var res = origReset.apply(this, arguments);
        syncAutoRotateButton(id);
        dismissOrbitHint(id);
        return res;
      };
      wrappedReset.__dclsWrapped = true;
      window.reset3DView = wrappedReset;
    }

    // 7. Đồng bộ chế độ cảm ứng 1 ngón (toggle3DTouchMode)
    if (typeof window.toggle3DTouchMode === 'function' &&
        !window.toggle3DTouchMode.__dclsWrapped) {
      var origTouchMode = window.toggle3DTouchMode;
      var wrappedTouchMode = function (id) {
        var res = origTouchMode.apply(this, arguments);
        syncTouchModeButton(id);
        return res;
      };
      wrappedTouchMode.__dclsWrapped = true;
      window.toggle3DTouchMode = wrappedTouchMode;
    }

    // 8. Quản lý bộ nhớ ObjectURL an toàn khi nạp file .glb cục bộ (napFileModel3DCucBo)
    if (typeof window.napFileModel3DCucBo === 'function' &&
        !window.napFileModel3DCucBo.__dclsWrapped) {
      var origNapLocal = window.napFileModel3DCucBo;
      var wrappedNapLocal = function (event, frameId) {
        if (localBlobUrls[frameId] && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          try {
            URL.revokeObjectURL(localBlobUrls[frameId]);
          } catch (e) {}
          localBlobUrls[frameId] = null;
        }
        var res = origNapLocal.apply(this, arguments);
        var viewer = document.getElementById('viewer-baovat-' + frameId);
        var wrapper = document.getElementById('wrapper-viewer-' + frameId);
        if (viewer && typeof viewer.src === 'string' && viewer.src.indexOf('blob:') === 0) {
          localBlobUrls[frameId] = viewer.src;
        }
        if (wrapper) {
          wrapper.setAttribute('data-load-state', 'loaded');
        }
        syncStatusBadgeSemantics(frameId, 'ready');
        return res;
      };
      wrappedNapLocal.__dclsWrapped = true;
      window.napFileModel3DCucBo = wrappedNapLocal;
    }

    // 9. Đồng bộ khi gói dữ liệu 3D ngoại tuyến nạp xong (onModel3DReady)
    if (typeof window.onModel3DReady === 'function' && !window.onModel3DReady.__dclsWrapped) {
      var origOnReady = window.onModel3DReady;
      var wrappedOnReady = function (frameId) {
        var res = origOnReady.apply(this, arguments);
        var wrapper = document.getElementById('wrapper-viewer-' + frameId);
        if (wrapper) {
          wrapper.setAttribute('data-load-state', 'loaded');
        }
        syncStatusBadgeSemantics(frameId, 'ready');
        return res;
      };
      wrappedOnReady.__dclsWrapped = true;
      window.onModel3DReady = wrappedOnReady;
    }

    // 10. Bắt sự kiện chuyển tab bảo tàng & mở modal dữ liệu để nâng cấp tức thì 0 độ trễ
    if (typeof window.chuyenTabBaoTang === 'function' && !window.chuyenTabBaoTang.__dclsWrapped) {
      var origChuyenTabBT = window.chuyenTabBaoTang;
      var wrappedChuyenTabBT = function (tabKey) {
        var res = origChuyenTabBT.apply(this, arguments);
        scanAndUpgradeMuseum3D();
        return res;
      };
      wrappedChuyenTabBT.__dclsWrapped = true;
      window.chuyenTabBaoTang = wrappedChuyenTabBT;
    }

    if (typeof window.moModalDuLieu === 'function' && !window.moModalDuLieu.__dclsWrapped) {
      var origMoModal = window.moModalDuLieu;
      var wrappedMoModal = function () {
        var res = origMoModal.apply(this, arguments);
        scanAndUpgradeMuseum3D();
        return res;
      };
      wrappedMoModal.__dclsWrapped = true;
      window.moModalDuLieu = wrappedMoModal;
    }
  }

  /**
   * Lắng nghe sự kiện Fullscreen của trình duyệt để đồng bộ biểu tượng nút #btn-fs-1/2.
   */
  document.addEventListener('fullscreenchange', function () {
    [1, 2].forEach(function (frameId) {
      var wrapper = document.getElementById('wrapper-viewer-' + frameId);
      if (wrapper) {
        syncFullscreenBtn(frameId, document.fullscreenElement === wrapper);
      }
    });
  });

  /**
   * Khởi động MutationObserver nhẹ, chỉ tập trung vào #modal-body-content
   * (hoặc document.body nếu modal chưa có) để phát hiện ngay khi #pane-bt-3d-models kết xuất.
   */
  var domObserver = null;

  function startMuseumObserver() {
    if (domObserver || typeof MutationObserver === 'undefined') {
      return;
    }
    var targetRoot = document.getElementById('modal-body-content') ||
                     document.getElementById('antique-modal-overlay') ||
                     document.body;
    if (!targetRoot) {
      return;
    }

    domObserver = new MutationObserver(function (mutations) {
      var shouldScan = false;
      for (var i = 0; i < mutations.length; i += 1) {
        if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
          shouldScan = true;
          break;
        }
      }
      if (shouldScan && document.getElementById('pane-bt-3d-models')) {
        wrapHostFunctions();
        scanAndUpgradeMuseum3D();
      }
    });

    domObserver.observe(targetRoot, { childList: true, subtree: true });
  }

  function bootMuseum3D() {
    wrapHostFunctions();
    scanAndUpgradeMuseum3D();
    startMuseumObserver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootMuseum3D, { once: true });
  } else {
    bootMuseum3D();
  }

  // Chốt an toàn một nhịp sau window.load phòng trường hợp script cuối trang khai báo muộn
  window.addEventListener('load', function () {
    wrapHostFunctions();
    scanAndUpgradeMuseum3D();
  }, { once: true });

  // ============================================================================
  // API CÔNG KHAI TOÀN CỤC (window.DclsMuseum3D) (T0357)
  // ============================================================================
  window.DclsMuseum3D = Object.freeze({
    version: '1.0.0',
    agentId: 'A17',
    taskRange: 'T0337-T0357',
    refresh: scanAndUpgradeMuseum3D,
    setChamberLighting: function (frameId, mode) {
      applyChamberLighting(frameId, mode, false);
    },
    toggleChamberLighting: toggleChamberPrimaryLighting,
    activateModelOnDemand: activateModelOnDemand,
    dismissOrbitHint: dismissOrbitHint,
    toggleExpand: toggleChamberExpand
  });
})(window, document);
