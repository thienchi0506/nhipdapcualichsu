/**
 * ==========================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE SEAMLESS AUDIO & NAVIGATION ENGINE
 * File:        site-music.js
 * Agent:       A45 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Division:    Mục Chính 5 — Quản lý bởi LEAD-05
 * Task Range:  T0925-T0945
 * Features:    1. Bảo toàn 100% kiến trúc Master / Seamless Iframe Navigation,
 *                 khóa lưu trữ `dcls.music.v2` / `dcls.music.session.v1`,
 *                 tự dịu âm (ducking) khi có thuyết minh game/video,
 *                 nhấp đơn (Bật/Tắt) · nhấp đúp (Đổi bài).
 *              2. Nâng cấp biểu tượng nút nhạc thành sóng nhạc 4 cột SVG động
 *                 (`.dcls-eq-bars`) đứng yên khi tắt & chuyển động nhịp nhàng
 *                 khi đang phát (tự đứng yên dưới `prefers-reduced-motion`).
 *              3. Bổ sung Mini-Popover chọn bài & thanh âm lượng khi bấm chuột
 *                 phải (hoặc giữ chạm / phím ContextMenu) vào nút nhạc với 4 khúc:
 *                 - Khúc Hùng Ca Đại Việt (nhac-nen-1.mp3)
 *                 - Âm Vang Trống Đồng    (nhac-nen-2.mp3)
 *                 - Trầm Mặc Cổ Đô        (nhac-nen-3.mp3)
 *                 - Khải Hoàn Bạch Đằng   (nhac-nen-4.mp3)
 *              4. Đồng bộ hai chiều `data-theme` & `color-scheme` sang `activeFrame`.
 * ==========================================================================
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'dcls.music.v2';
    const LEGACY_KEY = 'dcls.music.session.v1';
    const THEME_STORAGE_KEY = 'dcls_theme';
    const LEGACY_QAH_THEME_KEY = 'quanAnhHoi_theme';
    const IFRAME_THEME_MSG_TYPE = 'dcls-theme-sync';

    const MUSIC_BUTTON_IDS = ['btn-toggle-music', 'btn-music', 'audio-badge', 'site-music-toggle'];
    const MUSIC_BUTTON_SELECTOR = '#btn-toggle-music, #btn-music, #audio-badge, #site-music-toggle';
    const ICON_SLOT_SELECTOR = '#music-btn-icon, .nav-music-icon, .audio-badge__icon, .icon, .dcls-music-icon-slot';
    const LABEL_SLOT_SELECTOR = '#music-btn-text, #trang-thai-nhac, #text-music-status, #lbl-music-status, #audio-status, #audio-text, .dcls-music-auto-label';

    const TRACK_META = Object.freeze([
        { index: 0, file: 'nhac-nen-1.mp3', code: '01', title: 'Khúc Hùng Ca Đại Việt', subtitle: 'Hào khí Đông A & non sông gấm vóc' },
        { index: 1, file: 'nhac-nen-2.mp3', code: '02', title: 'Âm Vang Trống Đồng', subtitle: 'Cội nguồn Văn Lang – Âu Lạc' },
        { index: 2, file: 'nhac-nen-3.mp3', code: '03', title: 'Trầm Mặc Cổ Đô', subtitle: 'Thăng Long ngàn năm văn hiến' },
        { index: 3, file: 'nhac-nen-4.mp3', code: '04', title: 'Khải Hoàn Bạch Đằng', subtitle: 'Khúc tráng ca độc lập tự chủ' }
    ]);

    const SVG_NS = 'http://www.w3.org/2000/svg';

    // Xác định tiền tố đường dẫn gốc để nạp đúng mp3 & ui-system/audio-pill.css ở cả trang con
    const currentScriptEl = document.currentScript;
    function resolveRootPrefix(docRef) {
        try {
            if (currentScriptEl && currentScriptEl.getAttribute) {
                const rawSrc = (currentScriptEl.getAttribute('src') || '').trim().replace(/\\/g, '/').split(/[?#]/)[0];
                const idx = rawSrc.toLowerCase().lastIndexOf('site-music.js');
                if (idx > 0) {
                    return rawSrc.slice(0, idx);
                }
            }
            const targetLoc = (docRef && docRef.location) || window.location;
            const pathname = String((targetLoc && targetLoc.pathname) || '').replace(/\\/g, '/');
            if (/\/(?:game-bach-dang-938|ui-pages|tests|docs)\/(?:[^/]*\.html?)?$/i.test(pathname)) {
                return '../';
            }
        } catch (_) {}
        return '';
    }

    const rootPrefix = resolveRootPrefix(document);
    const tracks = TRACK_META.map(item => rootPrefix + item.file);

    // Tự động đảm bảo nạp `ui-system/audio-pill.css` trên tài liệu nếu chưa có `enterprise-core.css`
    function ensureAudioPillStyles(doc) {
        if (!doc || !doc.head) return;
        try {
            const links = doc.querySelectorAll('link[rel="stylesheet"][href]');
            for (let i = 0; i < links.length; i += 1) {
                const href = (links[i].getAttribute('href') || '').toLowerCase();
                if (href.indexOf('audio-pill.css') !== -1 || href.indexOf('enterprise-core.css') !== -1) {
                    return;
                }
            }
            if (doc.getElementById('dcls-audio-pill-css')) return;
            const docPrefix = (doc === document) ? rootPrefix : resolveRootPrefix(doc);
            const link = doc.createElement('link');
            link.id = 'dcls-audio-pill-css';
            link.rel = 'stylesheet';
            link.href = docPrefix + 'ui-system/audio-pill.css';
            doc.head.appendChild(link);
        } catch (_) {}
    }

    // =========================================================================
    //  SHARED INTERACTION BINDER (SINGLE CLICK · DOUBLE CLICK · RIGHT CLICK POPOVER)
    // =========================================================================
    function bindDocumentMusicAndNav(win, handlers) {
        if (!win || !win.document) return;
        const doc = win.document;
        if (doc.__dclsSiteMusicBound) return;
        doc.__dclsSiteMusicBound = true;

        let longPressTimer = null;
        let longPressStartX = 0;
        let longPressStartY = 0;
        let suppressClickUntil = 0;

        function clearLongPress() {
            if (longPressTimer !== null) {
                clearTimeout(longPressTimer);
                longPressTimer = null;
            }
        }

        // Hỗ trợ nhấn giữ (long-press 520ms) trên màn hình cảm ứng để mở Mini-Popover (kể cả iOS Safari)
        doc.addEventListener('pointerdown', event => {
            if (event.pointerType !== 'touch') return;
            const musicBtn = event.target && event.target.closest && event.target.closest(MUSIC_BUTTON_SELECTOR);
            if (!musicBtn) return;
            clearLongPress();
            longPressStartX = event.clientX;
            longPressStartY = event.clientY;
            longPressTimer = setTimeout(() => {
                longPressTimer = null;
                suppressClickUntil = Date.now() + 850;
                handlers.onOpenPopover(musicBtn, { keyboard: false, clientX: longPressStartX, clientY: longPressStartY });
            }, 520);
        }, { capture: true, passive: true });

        doc.addEventListener('pointermove', event => {
            if (longPressTimer === null || event.pointerType !== 'touch') return;
            if (Math.abs(event.clientX - longPressStartX) > 10 || Math.abs(event.clientY - longPressStartY) > 10) {
                clearLongPress();
            }
        }, { capture: true, passive: true });

        doc.addEventListener('pointerup', clearLongPress, { capture: true, passive: true });
        doc.addEventListener('pointercancel', clearLongPress, { capture: true, passive: true });

        // Bấm chuột phải vào nút nhạc -> Mở Mini-Popover chọn bài & thanh âm lượng
        doc.addEventListener('contextmenu', event => {
            const musicBtn = event.target && event.target.closest && event.target.closest(MUSIC_BUTTON_SELECTOR);
            if (!musicBtn) return;
            clearLongPress();
            event.preventDefault();
            event.stopImmediatePropagation();
            const isKeyboardMenu = (event.button === 0 && event.clientX === 0 && event.clientY === 0);
            handlers.onOpenPopover(musicBtn, {
                keyboard: isKeyboardMenu,
                clientX: event.clientX,
                clientY: event.clientY
            });
        }, true);

        // Hỗ trợ bàn phím: Enter/Space cho thẻ <div> (#audio-badge) & Shift+F10 / ContextMenu cho mọi nút nhạc
        doc.addEventListener('keydown', event => {
            const musicBtn = event.target && event.target.closest && event.target.closest(MUSIC_BUTTON_SELECTOR);
            if (!musicBtn) return;

            if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
                event.preventDefault();
                event.stopImmediatePropagation();
                handlers.onOpenPopover(musicBtn, { keyboard: true });
                return;
            }

            if (musicBtn.tagName !== 'BUTTON' && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                event.stopImmediatePropagation();
                handlers.onSingleClick();
            }
        }, true);

        // Nhấp đơn (Bật/Tắt) · Nhấp đúp (Đổi bài) & Điều hướng Seamless Iframe
        doc.addEventListener('click', event => {
            const musicBtn = event.target && event.target.closest && event.target.closest(MUSIC_BUTTON_SELECTOR);
            if (musicBtn) {
                event.preventDefault();
                event.stopImmediatePropagation();
                if (Date.now() < suppressClickUntil) {
                    suppressClickUntil = 0;
                    return;
                }
                handlers.onClosePopover(doc);
                if (event.detail > 1) {
                    handlers.onDoubleClick();
                } else {
                    handlers.onSingleClick();
                }
                return;
            }

            const anchor = event.target && event.target.closest && event.target.closest('a[href]');
            if (!anchor) return;
            if (anchor.target && anchor.target !== '_self') return;
            if (anchor.hasAttribute('download')) return;

            const href = anchor.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

            try {
                const targetUrl = new URL(href, win.location.href);
                if (targetUrl.origin !== win.location.origin) return;

                const path = targetUrl.pathname.toLowerCase();
                if (path.endsWith('.html') || path.endsWith('/') || !path.includes('.')) {
                    if (targetUrl.pathname === win.location.pathname && targetUrl.search === win.location.search && targetUrl.hash) {
                        return; // Cho phép nhảy neo nội trang
                    }

                    event.preventDefault();
                    handlers.onNavigate(targetUrl.href);
                }
            } catch (_) {}
        }, true);

        doc.addEventListener('dblclick', event => {
            if (event.target && event.target.closest && event.target.closest(MUSIC_BUTTON_SELECTOR)) {
                event.preventDefault();
                event.stopImmediatePropagation();
            }
        }, true);
    }

    // =========================================================================
    //  CASE A: RUNNING INSIDE THE SEAMLESS NAVIGATION FRAME
    // =========================================================================
    const isInsideFrame = (window.self !== window.top);

    if (isInsideFrame) {
        try {
            const host = window.top && window.top.SiteMusic;
            if (host && host.__isMaster) {
                window.SiteMusic = host;

                function syncChildUI() {
                    ensureAudioPillStyles(document);
                    if (host.syncFrameTheme) host.syncFrameTheme();
                    if (host.updateUI) host.updateUI(document);
                }
                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', syncChildUI);
                } else {
                    syncChildUI();
                }

                attachFrameInterceptors(window, host);

                if (window.speechSynthesis && host.watchSpeech) {
                    host.watchSpeech(window);
                }

                return;
            }
        } catch (_) {
            // Nếu khác origin hoặc bị giới hạn sandbox, chuyển xuống chạy độc lập
        }
    }

    if (window.SiteMusic && window.SiteMusic.__isMaster) return;

    // =========================================================================
    //  CASE B: RUNNING AS MASTER PLAYER IN TOP WINDOW
    // =========================================================================
    let saved = {};
    try {
        const raw = localStorage.getItem(STORAGE_KEY) ||
                    localStorage.getItem(LEGACY_KEY) ||
                    sessionStorage.getItem(STORAGE_KEY) ||
                    sessionStorage.getItem(LEGACY_KEY);
        if (raw) saved = JSON.parse(raw);
    } catch (_) {}

    let enabled = saved.enabled === true;
    let track = Number.isInteger(saved.track) && saved.track >= 0 && saved.track < tracks.length ? saved.track : 0;
    let userVolume = (typeof saved.volume === 'number' && Number.isFinite(saved.volume))
        ? Math.min(1, Math.max(0, saved.volume))
        : 0.45;
    let lastNonZeroVolume = userVolume > 0.02 ? userVolume : 0.45;

    // Ước lượng thời gian trôi qua từ lần lưu cuối để nối nhạc mượt khi tải lại
    let position = Number.isFinite(saved.position) ? Math.max(0, saved.position) : 0;
    if (saved.timestamp && Number.isFinite(saved.timestamp)) {
        const elapsed = (Date.now() - saved.timestamp) / 1000;
        if (elapsed > 0 && elapsed < 8) {
            position = Math.max(0, position + elapsed);
        }
    }

    let audio = null;
    let ready = false;
    let pending = false;
    let exam = false;
    let gameNarration = false;
    let previousGame = false;
    let speechGeneration = 0;
    const speaking = new Set();
    let failures = 0;
    let playVersion = 0;
    const narrationMedia = new Set();

    let activeFrame = null;
    let syncingTheme = false;
    const observedDocs = new WeakSet();
    const popoverRegistry = new WeakMap();

    function store() {
        if (audio && audio.readyState > 0 && Number.isFinite(audio.currentTime)) {
            position = audio.currentTime;
        }
        const data = JSON.stringify({
            enabled,
            track,
            position,
            volume: Math.round(userVolume * 100) / 100,
            timestamp: Date.now()
        });
        try { localStorage.setItem(STORAGE_KEY, data); } catch (_) {}
        try { sessionStorage.setItem(STORAGE_KEY, data); } catch (_) {}
        try { sessionStorage.setItem(LEGACY_KEY, data); } catch (_) {}
    }

    function gameActive(targetDoc) {
        const doc = targetDoc || (activeFrame && activeFrame.contentDocument) || document;
        const path = doc.location ? doc.location.pathname : location.pathname;
        const isGame = /(?:sa-ban(?:-3d|-nhu-nguyet)?|tran-do-nhap-vai)\.html$/.test(path);
        if (!isGame) return false;
        const lobby3d = doc.getElementById('lobby-3d-modal');
        if (lobby3d) return lobby3d.classList.contains('hidden');
        const stage = doc.getElementById('game-stage-wrapper');
        if (stage) return !stage.hidden && getComputedStyle(stage).display !== 'none';
        return true;
    }

    function isDucked() {
        return gameNarration || speaking.size > 0;
    }

    function allowed() {
        // Nhạc nền phát khi được bật, audio sẵn sàng và không nhường giọng thuyết minh game/video
        return enabled && ready && !isDucked();
    }

    // =========================================================================
    //  4-BAR SVG EQUALIZER (.dcls-eq-bars) BUILDER & UPDATER
    // =========================================================================
    function createEqBarsSvg(doc) {
        const svg = doc.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'dcls-eq-bars');
        svg.setAttribute('width', '16');
        svg.setAttribute('height', '16');
        svg.setAttribute('viewBox', '0 0 16 16');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');

        const xs = ['1.4', '5.1', '8.8', '12.5'];
        for (let i = 0; i < 4; i += 1) {
            const rect = doc.createElementNS(SVG_NS, 'rect');
            rect.setAttribute('class', 'dcls-eq-bar dcls-eq-bar--' + (i + 1));
            rect.setAttribute('x', xs[i]);
            rect.setAttribute('y', '2');
            rect.setAttribute('width', '2.3');
            rect.setAttribute('height', '12');
            rect.setAttribute('rx', '1.15');
            rect.setAttribute('fill', 'currentColor');
            svg.appendChild(rect);
        }
        return svg;
    }

    function stripLeadingMusicEmoji(container) {
        if (!container || !container.childNodes) return;
        for (let i = 0; i < container.childNodes.length; i += 1) {
            const node = container.childNodes[i];
            if (node.nodeType === 3 && node.nodeValue) {
                const cleaned = node.nodeValue.replace(/^\s*(?:🎵|🔇|🎶|🔊)\s*/u, '');
                if (cleaned !== node.nodeValue) {
                    node.nodeValue = cleaned ? ' ' + cleaned.trimStart() : '';
                }
            }
        }
    }

    function ensureButtonStructure(button, id, doc) {
        // Bổ sung ngữ nghĩa tiếp cận bàn phím cho phần tử không phải <button> (vd: #audio-badge là <div>)
        if (button.tagName !== 'BUTTON' && !button.hasAttribute('role')) {
            button.setAttribute('role', 'button');
            if (!button.hasAttribute('tabindex')) {
                button.setAttribute('tabindex', '0');
            }
        }

        const internalSoundBars = button.querySelector('#sound-bars');
        let iconEl = button.querySelector(ICON_SLOT_SELECTOR);
        let labelEl = button.querySelector(LABEL_SLOT_SELECTOR);

        // Nếu có nhãn văn bản nhưng icon nằm ở thẻ <span> vô danh đứng ngay trước (vd: sa-ban-3d.html)
        if (!iconEl && labelEl && labelEl.previousElementSibling && labelEl.previousElementSibling !== internalSoundBars) {
            iconEl = labelEl.previousElementSibling;
            iconEl.classList.add('dcls-music-icon-slot');
        }

        // Nếu chưa có cả icon lẫn label (vd: quan-anh-hoi.html `.qah-icon-btn`, sa-ban.html `#btn-music`, tang-thu-cac.html `#btn-music`)
        if (!iconEl && !labelEl && !internalSoundBars) {
            const rawText = (button.textContent || '').replace(/(?:🎵|🔇|🎶|🔊)/gu, '').trim();
            const isIconOnly = button.classList.contains('qah-icon-btn') ||
                               button.hasAttribute('data-icon-only') ||
                               (rawText.length === 0 && id !== 'site-music-toggle');

            if (isIconOnly) {
                button.setAttribute('data-dcls-music-icon-only', 'true');
                let firstSpan = button.querySelector('span');
                if (!firstSpan) {
                    firstSpan = doc.createElement('span');
                    button.textContent = '';
                    button.appendChild(firstSpan);
                }
                firstSpan.classList.add('dcls-music-icon-slot');
                firstSpan.setAttribute('aria-hidden', 'true');
                iconEl = firstSpan;
            } else {
                button.textContent = '';
                iconEl = doc.createElement('span');
                iconEl.className = (id === 'audio-badge') ? 'audio-badge__icon dcls-music-icon-slot' : 'dcls-music-icon-slot';
                iconEl.setAttribute('aria-hidden', 'true');

                labelEl = doc.createElement('span');
                labelEl.className = 'dcls-music-auto-label';

                button.appendChild(iconEl);
                button.appendChild(doc.createTextNode(' '));
                button.appendChild(labelEl);
            }
        } else if (!iconEl && labelEl && !internalSoundBars) {
            // Trường hợp có text node emoji trực tiếp trước nhãn (vd: sanh-game.html `🎵 <span id="text-music-status">`)
            stripLeadingMusicEmoji(button);
            iconEl = doc.createElement('span');
            iconEl.className = 'dcls-music-icon-slot';
            iconEl.setAttribute('aria-hidden', 'true');
            button.insertBefore(iconEl, labelEl);
        }

        if (iconEl) {
            iconEl.setAttribute('aria-hidden', 'true');
            let eqSvg = iconEl.querySelector('svg.dcls-eq-bars');
            if (!eqSvg) {
                iconEl.textContent = '';
                eqSvg = createEqBarsSvg(doc);
                iconEl.appendChild(eqSvg);
            }
        }

        return { iconEl, labelEl };
    }

    function updateDocUI(doc) {
        if (!doc) return;
        ensureAudioPillStyles(doc);

        const playing = !!audio && !audio.paused && allowed();
        const status = !enabled ? 'Tắt' : 'Bật';
        const trackTitle = TRACK_META[track] ? TRACK_META[track].title : ('Bài ' + (track + 1));
        const title = 'Nhấp để ' + (enabled ? 'tắt' : 'bật') + ' nhạc (' + trackTitle + ') · Nhấp đúp để đổi bài · Chuột phải: chọn bài & âm lượng';

        MUSIC_BUTTON_IDS.forEach(id => {
            const button = doc.getElementById(id);
            if (!button) return;

            const { iconEl, labelEl } = ensureButtonStructure(button, id, doc);

            button.classList.toggle('active', enabled);
            button.setAttribute('aria-pressed', String(enabled));
            button.setAttribute('aria-haspopup', 'dialog');
            button.setAttribute('data-music-enabled', String(enabled));
            button.setAttribute('data-music-playing', String(playing));
            button.title = title;

            if (iconEl) {
                const eqSvg = iconEl.querySelector('svg.dcls-eq-bars');
                if (eqSvg) {
                    eqSvg.classList.toggle('is-enabled', enabled);
                    eqSvg.classList.toggle('is-playing', playing);
                }
            }

            if (labelEl) {
                labelEl.textContent = 'Nhạc: ' + status;
            }

            if (button.getAttribute('data-dcls-music-icon-only') === 'true' || (id === 'audio-badge' && !labelEl)) {
                button.setAttribute('aria-label', 'Nhạc: ' + status + ' — ' + trackTitle);
            }
        });

        const bars = doc.getElementById('sound-bars');
        if (bars) bars.classList.toggle('playing', playing);

        const win = doc.defaultView;
        if (win && win.Game3D) win.Game3D.cheDoNhac = enabled;

        syncPopoverUI(doc);
    }

    function updateUI(targetDoc) {
        if (targetDoc) {
            updateDocUI(targetDoc);
        } else {
            updateDocUI(document);
            if (activeFrame && activeFrame.contentDocument) {
                try { updateDocUI(activeFrame.contentDocument); } catch (_) {}
            }
        }
    }

    // =========================================================================
    //  THEME SYNCHRONIZATION TO SEAMLESS ACTIVEFRAME
    // =========================================================================
    function normalizeTheme(raw) {
        if (!raw || typeof raw !== 'string') return null;
        const val = raw.trim().toLowerCase();
        if (val === 'truc-thu' || val === 'light') return 'truc-thu';
        if (val === 'dark' || val === 'muc-co') return 'dark';
        return null;
    }

    function detectCurrentTheme(sourceDoc) {
        const doc = sourceDoc || document;
        try {
            if (doc.documentElement) {
                const attrTheme = normalizeTheme(doc.documentElement.getAttribute('data-theme'));
                if (attrTheme) return attrTheme;
            }
            if (doc.body) {
                if (doc.body.classList.contains('theme-truc-thu')) return 'truc-thu';
                if (doc.body.classList.contains('theme-muc-co')) return 'dark';
            }
        } catch (_) {}

        try {
            const stored = normalizeTheme(localStorage.getItem(THEME_STORAGE_KEY)) ||
                           normalizeTheme(localStorage.getItem(LEGACY_QAH_THEME_KEY));
            if (stored) return stored;
        } catch (_) {}

        return 'dark';
    }

    function applyThemeToDoc(doc, resolvedTheme) {
        if (!doc || !doc.documentElement) return;
        const isTrucThu = (resolvedTheme === 'truc-thu');
        const scheme = isTrucThu ? 'light' : 'dark';
        if (doc.documentElement.getAttribute('data-theme') !== resolvedTheme) {
            doc.documentElement.setAttribute('data-theme', resolvedTheme);
        }
        if (doc.documentElement.style.colorScheme !== scheme) {
            doc.documentElement.style.colorScheme = scheme;
        }
        if (doc.body) {
            doc.body.classList.toggle('theme-truc-thu', isTrucThu);
            doc.body.classList.toggle('theme-muc-co', !isTrucThu);
        }
    }

    function observeDocThemeChanges(doc, isChildFrame) {
        if (!doc || observedDocs.has(doc) || typeof MutationObserver === 'undefined') return;
        observedDocs.add(doc);

        const handleMutation = () => {
            if (syncingTheme) return;
            const detected = detectCurrentTheme(doc);
            if (isChildFrame) {
                // Người dùng bấm đổi theme bên trong activeFrame -> đồng bộ ngược lên trang chủ và activeFrame
                syncingTheme = true;
                try {
                    applyThemeToDoc(document, detected);
                    syncFrameTheme(detected);
                } finally {
                    syncingTheme = false;
                }
            } else {
                syncFrameTheme(detected);
            }
        };

        const observer = new MutationObserver(handleMutation);
        if (doc.documentElement) {
            observer.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        }
        if (doc.body) {
            observer.observe(doc.body, { attributes: true, attributeFilter: ['class'] });
        }
    }

    function syncFrameTheme(explicitTheme) {
        const resolvedTheme = normalizeTheme(explicitTheme) || detectCurrentTheme(document);
        const isTrucThu = (resolvedTheme === 'truc-thu');
        const scheme = isTrucThu ? 'light' : 'dark';
        const frameBg = isTrucThu ? '#F6F1E5' : '#0F0B09';

        if (!activeFrame) {
            activeFrame = document.getElementById('site-nav-frame');
        }
        if (!activeFrame) return;

        syncingTheme = true;
        try {
            activeFrame.setAttribute('data-dcls-theme-sync', 'true');
            activeFrame.setAttribute('data-theme', resolvedTheme);
            activeFrame.style.colorScheme = scheme;
            activeFrame.style.backgroundColor = frameBg;

            const childDoc = activeFrame.contentDocument;
            if (childDoc && childDoc.documentElement) {
                applyThemeToDoc(childDoc, resolvedTheme);
                observeDocThemeChanges(childDoc, true);
            }

            const childWin = activeFrame.contentWindow;
            if (childWin && window.location && window.location.origin && window.location.origin !== 'null') {
                childWin.postMessage({ type: IFRAME_THEME_MSG_TYPE, theme: resolvedTheme }, window.location.origin);
            }
        } catch (_) {
        } finally {
            syncingTheme = false;
        }
    }

    // =========================================================================
    //  MINI-POPOVER: TRACK SELECTOR & VOLUME SLIDER (RIGHT-CLICK MENU)
    // =========================================================================
    function createSpeakerIconSvg(doc, muted) {
        const svg = doc.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('width', '16');
        svg.setAttribute('height', '16');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');

        const speaker = doc.createElementNS(SVG_NS, 'path');
        speaker.setAttribute('d', 'M11 5L6 9H2v6h4l5 4V5z');
        svg.appendChild(speaker);

        if (muted) {
            const line1 = doc.createElementNS(SVG_NS, 'path');
            line1.setAttribute('d', 'M22 9l-6 6');
            const line2 = doc.createElementNS(SVG_NS, 'path');
            line2.setAttribute('d', 'M16 9l6 6');
            svg.appendChild(line1);
            svg.appendChild(line2);
        } else {
            const wave1 = doc.createElementNS(SVG_NS, 'path');
            wave1.setAttribute('d', 'M15.54 8.46a5 5 0 0 1 0 7.07');
            const wave2 = doc.createElementNS(SVG_NS, 'path');
            wave2.setAttribute('d', 'M19.07 4.93a10 10 0 0 1 0 14.14');
            svg.appendChild(wave1);
            svg.appendChild(wave2);
        }
        return svg;
    }

    function supportsAnchorWithSource(win) {
        try {
            return !!(
                win &&
                win.CSS &&
                typeof win.CSS.supports === 'function' &&
                win.CSS.supports('position-area: block-end') &&
                win.ToggleEvent &&
                ('source' in win.ToggleEvent.prototype)
            );
        } catch (_) {
            return false;
        }
    }

    function positionPopoverViewportSafe(popover, anchorBtn, doc) {
        const win = doc.defaultView || window;
        const vw = win.innerWidth || doc.documentElement.clientWidth || 360;
        const vh = win.innerHeight || doc.documentElement.clientHeight || 640;
        const margin = 12;
        const gap = 8;

        const btnRect = anchorBtn.getBoundingClientRect();
        const popRect = popover.getBoundingClientRect();
        const popW = popRect.width || Math.min(312, vw - margin * 2);
        const popH = popRect.height || 320;

        // Ưu tiên gióng cạnh phải với nút nhạc; tự động kẹp trong khung nhìn [12px..vw-12px]
        let left = btnRect.right - popW;
        if (btnRect.left < vw * 0.4) {
            left = btnRect.left;
        }
        left = Math.max(margin, Math.min(left, vw - popW - margin));

        // Ưu tiên mở bên dưới nút nhạc; nếu thiếu chỗ (vd nút ở góc dưới) thì lật lên trên
        let top = btnRect.bottom + gap;
        if (top + popH + margin > vh && btnRect.top - gap - popH >= margin) {
            top = btnRect.top - gap - popH;
        } else if (top + popH + margin > vh) {
            top = Math.max(margin, vh - popH - margin);
        }

        popover.style.left = Math.round(left) + 'px';
        popover.style.top = Math.round(top) + 'px';
    }

    function ensurePopover(doc) {
        let entry = popoverRegistry.get(doc);
        if (entry && entry.popover && doc.contains(entry.popover)) {
            return entry;
        }

        ensureAudioPillStyles(doc);
        const win = doc.defaultView || window;
        const nativePopoverSupported = !!(win.HTMLElement && Object.prototype.hasOwnProperty.call(win.HTMLElement.prototype, 'popover'));

        const popover = doc.createElement('div');
        popover.id = 'dcls-audio-mini-popover';
        popover.className = 'dcls-audio-popover';
        if (nativePopoverSupported) {
            popover.setAttribute('popover', 'auto');
        }
        popover.setAttribute('role', 'dialog');
        popover.setAttribute('aria-label', 'Chọn khúc nhạc nền và điều chỉnh âm lượng');

        // 1. Header
        const header = doc.createElement('div');
        header.className = 'dcls-audio-popover__header';

        const headingGroup = doc.createElement('div');
        headingGroup.className = 'dcls-audio-popover__heading-group';

        const eyebrow = doc.createElement('span');
        eyebrow.className = 'dcls-audio-popover__eyebrow';
        eyebrow.textContent = 'Nhạc Nền Cổ Phong';

        const stateText = doc.createElement('span');
        stateText.className = 'dcls-audio-popover__state';

        headingGroup.appendChild(eyebrow);
        headingGroup.appendChild(stateText);

        const headerActions = doc.createElement('div');
        headerActions.className = 'dcls-audio-popover__header-actions';

        const toggleBtn = doc.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'dcls-audio-popover__toggle-btn';
        toggleBtn.addEventListener('click', event => {
            event.stopPropagation();
            toggle();
        });

        const closeBtn = doc.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'dcls-audio-popover__close-btn';
        closeBtn.setAttribute('aria-label', 'Đóng bảng điều khiển nhạc nền');
        closeBtn.textContent = '✕';

        headerActions.appendChild(toggleBtn);
        headerActions.appendChild(closeBtn);
        header.appendChild(headingGroup);
        header.appendChild(headerActions);

        // 2. Danh sách 4 khúc nhạc lịch sử
        const tracksGroup = doc.createElement('div');
        tracksGroup.className = 'dcls-audio-popover__tracks';
        tracksGroup.setAttribute('role', 'radiogroup');
        tracksGroup.setAttribute('aria-label', 'Danh sách 4 khúc nhạc nền lịch sử');

        const trackButtons = TRACK_META.map(meta => {
            const btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'dcls-audio-track-btn';
            btn.setAttribute('role', 'radio');
            btn.setAttribute('aria-checked', 'false');
            btn.setAttribute('data-track-index', String(meta.index));

            const idxSpan = doc.createElement('span');
            idxSpan.className = 'dcls-audio-track-btn__index';
            idxSpan.textContent = meta.code;

            const metaWrap = doc.createElement('span');
            metaWrap.className = 'dcls-audio-track-btn__meta';

            const titleSpan = doc.createElement('span');
            titleSpan.className = 'dcls-audio-track-btn__title';
            titleSpan.textContent = meta.title;

            const subSpan = doc.createElement('span');
            subSpan.className = 'dcls-audio-track-btn__sub';
            subSpan.textContent = meta.subtitle;

            metaWrap.appendChild(titleSpan);
            metaWrap.appendChild(subSpan);

            const indicator = doc.createElement('span');
            indicator.className = 'dcls-audio-track-btn__indicator';
            indicator.setAttribute('aria-hidden', 'true');
            indicator.appendChild(createEqBarsSvg(doc));

            btn.appendChild(idxSpan);
            btn.appendChild(metaWrap);
            btn.appendChild(indicator);

            btn.addEventListener('click', event => {
                event.stopPropagation();
                enabled = true;
                if (userVolume === 0) {
                    setVolume(lastNonZeroVolume);
                }
                if (track === meta.index) {
                    store();
                    reconcile();
                } else {
                    choose(meta.index);
                }
            });

            tracksGroup.appendChild(btn);
            return btn;
        });

        // Điều hướng mũi tên chuẩn APG RadioGroup giữa 4 khúc nhạc
        tracksGroup.addEventListener('keydown', event => {
            if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
            const currentIdx = trackButtons.indexOf(doc.activeElement);
            if (currentIdx < 0) return;
            event.preventDefault();
            let nextIdx = currentIdx;
            if (event.key === 'Home') nextIdx = 0;
            else if (event.key === 'End') nextIdx = trackButtons.length - 1;
            else if (event.key === 'ArrowDown') nextIdx = (currentIdx + 1) % trackButtons.length;
            else if (event.key === 'ArrowUp') nextIdx = (currentIdx - 1 + trackButtons.length) % trackButtons.length;
            trackButtons[nextIdx].focus({ preventScroll: true });
        });

        // 3. Thanh điều chỉnh âm lượng
        const volumeSection = doc.createElement('div');
        volumeSection.className = 'dcls-audio-popover__volume';

        const volumeRow = doc.createElement('div');
        volumeRow.className = 'dcls-audio-popover__volume-row';

        const sliderId = 'dcls-audio-volume-slider';
        const volumeLabel = doc.createElement('label');
        volumeLabel.className = 'dcls-audio-popover__volume-label';
        volumeLabel.setAttribute('for', sliderId);
        volumeLabel.textContent = 'Âm lượng';

        const volumeOutput = doc.createElement('output');
        volumeOutput.className = 'dcls-audio-popover__volume-output';
        volumeOutput.setAttribute('for', sliderId);

        volumeRow.appendChild(volumeLabel);
        volumeRow.appendChild(volumeOutput);

        const sliderWrap = doc.createElement('div');
        sliderWrap.className = 'dcls-audio-popover__slider-wrap';

        const muteBtn = doc.createElement('button');
        muteBtn.type = 'button';
        muteBtn.className = 'dcls-audio-popover__mute-btn';
        muteBtn.addEventListener('click', event => {
            event.stopPropagation();
            if (userVolume > 0) {
                lastNonZeroVolume = userVolume;
                setVolume(0);
            } else {
                if (!enabled) enabled = true;
                setVolume(lastNonZeroVolume || 0.45);
                reconcile();
            }
        });

        const slider = doc.createElement('input');
        slider.type = 'range';
        slider.id = sliderId;
        slider.className = 'dcls-audio-volume-slider';
        slider.min = '0';
        slider.max = '100';
        slider.step = '1';
        slider.value = String(Math.round(userVolume * 100));

        slider.addEventListener('input', () => {
            const pct = Math.min(100, Math.max(0, Number(slider.value) || 0));
            setVolume(pct / 100);
        });

        sliderWrap.appendChild(muteBtn);
        sliderWrap.appendChild(slider);
        volumeSection.appendChild(volumeRow);
        volumeSection.appendChild(sliderWrap);

        // 4. Footer gợi ý
        const footer = doc.createElement('div');
        footer.className = 'dcls-audio-popover__footer';
        footer.textContent = 'Nhấp đơn: Bật/Tắt · Nhấp đúp: Đổi bài · Esc: Đóng';

        popover.appendChild(header);
        popover.appendChild(tracksGroup);
        popover.appendChild(volumeSection);
        popover.appendChild(footer);

        (doc.body || doc.documentElement).appendChild(popover);

        entry = {
            popover,
            stateText,
            toggleBtn,
            closeBtn,
            trackButtons,
            muteBtn,
            slider,
            volumeOutput,
            lastAnchor: null,
            nativePopoverSupported,
            lastMutedIconState: null
        };

        // Nút đóng & phím Escape hoàn trả tiêu điểm (focus) về đúng nút nhạc đã kích hoạt
        closeBtn.addEventListener('click', event => {
            event.stopPropagation();
            const anchorToFocus = entry.lastAnchor;
            closePopover(doc);
            if (anchorToFocus && typeof anchorToFocus.focus === 'function') {
                try { anchorToFocus.focus({ preventScroll: true }); } catch (_) {}
            }
        });

        popover.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                const anchorToFocus = entry.lastAnchor;
                closePopover(doc);
                if (anchorToFocus && typeof anchorToFocus.focus === 'function') {
                    try { anchorToFocus.focus({ preventScroll: true }); } catch (_) {}
                }
            }
        });

        if (nativePopoverSupported) {
            popover.addEventListener('toggle', event => {
                const isOpen = (event.newState === 'open');
                if (entry.lastAnchor) {
                    entry.lastAnchor.setAttribute('aria-expanded', String(isOpen));
                }
            });
        } else {
            // Fallback light-dismiss cho trình duyệt cũ chưa hỗ trợ Popover API
            doc.addEventListener('pointerdown', event => {
                if (!popover.classList.contains('is-open')) return;
                if (popover.contains(event.target)) return;
                if (entry.lastAnchor && entry.lastAnchor.contains(event.target)) return;
                closePopover(doc);
            }, true);
        }

        popoverRegistry.set(doc, entry);
        syncPopoverUI(doc);
        return entry;
    }

    function syncPopoverUI(doc) {
        const entry = popoverRegistry.get(doc);
        if (!entry || !entry.popover) return;

        const playing = !!audio && !audio.paused && allowed();
        const ducked = enabled && isDucked();
        const currentMeta = TRACK_META[track] || TRACK_META[0];
        const pct = Math.round(userVolume * 100);

        if (!enabled) {
            entry.stateText.textContent = 'Đang tắt · ' + currentMeta.title;
        } else if (ducked) {
            entry.stateText.textContent = 'Đang dịu nhường thuyết minh · ' + currentMeta.title;
        } else if (playing) {
            entry.stateText.textContent = 'Đang phát · ' + currentMeta.title;
        } else {
            entry.stateText.textContent = 'Sẵn sàng phát · ' + currentMeta.title;
        }

        entry.toggleBtn.setAttribute('aria-pressed', String(enabled));
        entry.toggleBtn.textContent = enabled ? 'Đang bật' : 'Đã tắt';

        entry.trackButtons.forEach((btn, idx) => {
            const isSelected = (idx === track);
            btn.setAttribute('aria-checked', String(isSelected));
            const eqSvg = btn.querySelector('svg.dcls-eq-bars');
            if (eqSvg) {
                eqSvg.classList.toggle('is-enabled', isSelected && enabled);
                eqSvg.classList.toggle('is-playing', isSelected && playing);
            }
        });

        // Đồng bộ CSS custom properties cho thanh trượt chuẩn modern-web-guidance: slider
        entry.slider.value = String(pct);
        entry.slider.style.setProperty('--attr-min', '0');
        entry.slider.style.setProperty('--attr-max', '100');
        entry.slider.style.setProperty('--control-value', String(pct));
        entry.slider.setAttribute('aria-valuetext', pct + ' phần trăm');
        entry.volumeOutput.textContent = pct + '%';

        const isMuted = (pct === 0);
        entry.muteBtn.setAttribute('aria-label', isMuted ? 'Khôi phục âm lượng' : 'Tắt tiếng tạm thời');
        entry.muteBtn.title = isMuted ? 'Bật lại âm lượng' : 'Đưa âm lượng về 0%';
        if (entry.lastMutedIconState !== isMuted) {
            entry.lastMutedIconState = isMuted;
            entry.muteBtn.textContent = '';
            entry.muteBtn.appendChild(createSpeakerIconSvg(doc, isMuted));
        }
    }

    function closePopover(targetDoc) {
        const docs = targetDoc
            ? [targetDoc]
            : [document, activeFrame && activeFrame.contentDocument].filter(Boolean);

        docs.forEach(doc => {
            const entry = popoverRegistry.get(doc);
            if (!entry || !entry.popover) return;
            try {
                if (entry.nativePopoverSupported && typeof entry.popover.hidePopover === 'function') {
                    if (entry.popover.matches(':popover-open')) {
                        entry.popover.hidePopover();
                    }
                }
            } catch (_) {}
            entry.popover.classList.remove('is-open');
            if (entry.lastAnchor) {
                entry.lastAnchor.setAttribute('aria-expanded', 'false');
            }
        });
    }

    function openPopover(anchorBtn, options) {
        if (!anchorBtn || !anchorBtn.ownerDocument) return;
        const doc = anchorBtn.ownerDocument;
        const win = doc.defaultView || window;
        if (!doc.body) return;

        const entry = ensurePopover(doc);
        const popover = entry.popover;
        const opts = options || {};

        // Nếu đang mở trên chính nút này thì đóng gọn lại (toggle behavior)
        let alreadyOpen = popover.classList.contains('is-open');
        if (entry.nativePopoverSupported) {
            try { alreadyOpen = popover.matches(':popover-open'); } catch (_) {}
        }
        if (alreadyOpen && entry.lastAnchor === anchorBtn) {
            closePopover(doc);
            return;
        }

        if (entry.lastAnchor && entry.lastAnchor !== anchorBtn) {
            entry.lastAnchor.setAttribute('aria-expanded', 'false');
        }
        entry.lastAnchor = anchorBtn;
        syncPopoverUI(doc);

        const useCssAnchor = entry.nativePopoverSupported && supportsAnchorWithSource(win);
        popover.setAttribute('data-anchor-mode', useCssAnchor ? 'css' : 'js');

        if (entry.nativePopoverSupported && typeof popover.showPopover === 'function') {
            try {
                if (useCssAnchor) {
                    popover.style.removeProperty('left');
                    popover.style.removeProperty('top');
                    popover.showPopover({ source: anchorBtn });
                } else {
                    popover.showPopover();
                    positionPopoverViewportSafe(popover, anchorBtn, doc);
                }
            } catch (_) {
                popover.classList.add('is-open');
                positionPopoverViewportSafe(popover, anchorBtn, doc);
            }
        } else {
            popover.classList.add('is-open');
            positionPopoverViewportSafe(popover, anchorBtn, doc);
        }

        anchorBtn.setAttribute('aria-expanded', 'true');

        // Đưa tiêu điểm vào khúc nhạc đang chọn khi mở từ bàn phím (hoặc vào thẻ đầu khi trợ năng yêu cầu)
        if (opts.keyboard) {
            const targetBtn = entry.trackButtons[track] || entry.trackButtons[0];
            if (targetBtn && typeof targetBtn.focus === 'function') {
                setTimeout(() => {
                    try { targetBtn.focus({ preventScroll: true }); } catch (_) {}
                }, 16);
            }
        }
    }

    // =========================================================================
    //  CORE PLAYBACK, VOLUME & NARRATION DUCKING LIFECYCLE
    // =========================================================================
    function applyPosition() {
        if (!audio) return;
        if (position > 0 && audio.readyState >= 1 && Number.isFinite(audio.duration)) {
            try {
                if (Math.abs(audio.currentTime - position) > 0.5) {
                    audio.currentTime = Math.min(position, Math.max(0, audio.duration - 0.5));
                }
            } catch (_) {}
        }
    }

    function setVolume(value) {
        const num = Number(value);
        if (!Number.isFinite(num)) return userVolume;
        userVolume = Math.min(1, Math.max(0, num));
        if (userVolume > 0.02) {
            lastNonZeroVolume = userVolume;
        }
        if (audio) {
            try {
                audio.volume = userVolume;
                audio.muted = (userVolume === 0);
            } catch (_) {}
        }
        store();
        updateUI();
        return userVolume;
    }

    function reconcile() {
        if (!ready || !audio) return;
        const canPlay = allowed();

        if (!canPlay) {
            if (!audio.paused || pending) {
                store();
                playVersion++;
                pending = false;
                try { audio.pause(); } catch (_) {}
            }
            updateUI();
            return;
        }

        if (audio.paused && !pending) {
            pending = true;
            const version = ++playVersion;
            audio.volume = userVolume;
            audio.muted = (userVolume === 0);

            const targetFile = TRACK_META[track] ? TRACK_META[track].file : ('nhac-nen-' + (track + 1) + '.mp3');
            if (!audio.src || !audio.src.endsWith(targetFile)) {
                audio.src = tracks[track];
            }
            applyPosition();
            updateUI();

            const p = audio.play();
            if (p !== undefined) {
                p.then(() => {
                    if (version !== playVersion) return;
                    pending = false;
                    if (!allowed()) {
                        audio.pause();
                    }
                    updateUI();
                }).catch(() => {
                    if (version !== playVersion) return;
                    pending = false;
                    updateUI();
                });
            } else {
                pending = false;
                updateUI();
            }
        } else {
            updateUI();
        }
    }

    function refresh() {
        if (!ready) return;
        const active = gameActive();
        if (previousGame && !active) {
            gameNarration = false;
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            if (activeFrame && activeFrame.contentWindow && activeFrame.contentWindow.speechSynthesis) {
                try { activeFrame.contentWindow.speechSynthesis.cancel(); } catch (_) {}
            }
        }
        previousGame = active;
        reconcile();
    }

    function choose(index) {
        if (!audio) return;
        track = ((index % tracks.length) + tracks.length) % tracks.length;
        position = 0;
        failures = 0;
        playVersion++;
        pending = false;
        audio.src = tracks[track];
        store();
        reconcile();
    }

    function next() {
        const offset = 1 + Math.floor(Math.random() * (tracks.length - 1));
        choose(track + offset);
    }

    function doubleClickNext() {
        enabled = true;
        next();
    }

    function toggle() {
        if (!enabled) {
            enabled = true;
            store();
            reconcile();
        } else {
            if (audio && audio.paused && allowed()) {
                pending = false;
                audio.play().then(() => updateUI()).catch(() => reconcile());
            } else {
                enabled = false;
                store();
                if (audio) audio.pause();
                updateUI();
            }
        }
    }

    function setExam(active) {
        exam = !!active;
        if (exam && window.speechSynthesis) {
            try { window.speechSynthesis.cancel(); } catch (_) {}
        }
        updateUI();
    }

    function releaseNarration() {
        gameNarration = false;
        queueMicrotask(reconcile);
    }

    function watchNarration(media) {
        if (!media || typeof media.addEventListener !== 'function') return media;
        let token;
        narrationMedia.add(media);
        media.addEventListener('play', () => {
            token = {};
            speaking.add(token);
            if (gameActive()) gameNarration = true;
            reconcile();
        });
        const finish = () => {
            speaking.delete(token);
            narrationMedia.delete(media);
            reconcile();
        };
        ['pause', 'ended', 'error'].forEach(name => media.addEventListener(name, finish));
        return media;
    }

    function watchSpeech(win) {
        if (!win || !win.speechSynthesis || win.speechSynthesis.__dclsWatched) return;
        const synth = win.speechSynthesis;
        synth.__dclsWatched = true;
        const nativeSpeak = synth.speak.bind(synth);
        const nativeCancel = synth.cancel.bind(synth);
        synth.speak = function (utterance) {
            const generation = speechGeneration;
            const token = {};
            speaking.add(token);
            if (gameActive()) gameNarration = true;
            reconcile();
            const finish = () => {
                if (generation !== speechGeneration) return;
                speaking.delete(token);
                reconcile();
            };
            utterance.addEventListener('end', finish, { once: true });
            utterance.addEventListener('error', finish, { once: true });
            try { return nativeSpeak(utterance); }
            catch (error) { finish(); throw error; }
        };
        synth.cancel = function () {
            speechGeneration++;
            speaking.clear();
            nativeCancel();
            queueMicrotask(reconcile);
        };
    }

    watchSpeech(window);

    // =========================================================================
    //  SEAMLESS NAVIGATION ENGINE (WITH DATA-THEME SYNC)
    // =========================================================================
    const initialUrl = location.href;
    const initialPath = location.pathname;

    function getFrame() {
        if (!activeFrame) {
            activeFrame = document.getElementById('site-nav-frame');
        }
        if (!activeFrame) {
            const currentTheme = detectCurrentTheme(document);
            const initialBg = (currentTheme === 'truc-thu') ? '#F6F1E5' : '#0F0B09';

            activeFrame = document.createElement('iframe');
            activeFrame.id = 'site-nav-frame';
            activeFrame.setAttribute('data-dcls-theme-sync', 'true');
            activeFrame.setAttribute('data-theme', currentTheme);
            activeFrame.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;border:none;margin:0;padding:0;z-index:2147483647;background:' + initialBg + ';display:none;';
            (document.body || document.documentElement).appendChild(activeFrame);

            activeFrame.addEventListener('load', () => {
                try {
                    const childDoc = activeFrame.contentDocument;
                    if (childDoc) {
                        if (childDoc.title) document.title = childDoc.title;
                        syncFrameTheme();
                        updateDocUI(childDoc);
                        const childUrl = activeFrame.contentWindow.location.pathname + activeFrame.contentWindow.location.search;
                        const currUrl = location.pathname + location.search;
                        if (childUrl && childUrl !== currUrl && activeFrame.contentWindow.location.href !== 'about:blank') {
                            history.replaceState({ siteMusicNav: true, url: childUrl }, '', childUrl);
                        }
                    }
                } catch (_) {}
            });
        }
        syncFrameTheme();
        return activeFrame;
    }

    function navigateTo(url) {
        if (!url) return;
        closePopover();
        const targetUrl = new URL(url, location.href);
        const targetPath = targetUrl.pathname;

        // Nếu trang đích trùng với trang chủ khởi đầu
        if (targetUrl.href === initialUrl || targetPath === initialPath) {
            const frame = getFrame();
            frame.style.display = 'none';
            frame.src = 'about:blank';
            history.pushState({ siteMusicNav: true, url: targetUrl.href }, '', targetUrl.href);
            updateDocUI(document);
            window.scrollTo(0, 0);
            try {
                window.dispatchEvent(new CustomEvent('sitemusic:navigated', { detail: { url: targetUrl.href } }));
                if (typeof window.kiemTraVaMoModalVideo === 'function') {
                    window.kiemTraVaMoModalVideo();
                }
            } catch (_) {}
            return;
        }

        const frame = getFrame();
        syncFrameTheme();
        frame.style.display = 'block';
        frame.src = targetUrl.href;
        history.pushState({ siteMusicNav: true, url: targetUrl.href }, '', targetUrl.href);
    }

    window.addEventListener('popstate', () => {
        closePopover();
        const frame = getFrame();
        const currentPath = location.pathname;
        if (location.href === initialUrl || currentPath === initialPath) {
            frame.style.display = 'none';
            frame.src = 'about:blank';
            updateDocUI(document);
            try {
                window.dispatchEvent(new CustomEvent('sitemusic:navigated', { detail: { url: location.href } }));
                if (typeof window.kiemTraVaMoModalVideo === 'function') {
                    window.kiemTraVaMoModalVideo();
                }
            } catch (_) {}
        } else {
            syncFrameTheme();
            frame.style.display = 'block';
            frame.src = location.href;
        }
    });

    function attachNavigationInterceptor(win) {
        bindDocumentMusicAndNav(win, {
            onSingleClick: () => toggle(),
            onDoubleClick: () => doubleClickNext(),
            onOpenPopover: (btn, opts) => openPopover(btn, opts),
            onClosePopover: (doc) => closePopover(doc),
            onNavigate: (href) => navigateTo(href)
        });
    }

    function attachFrameInterceptors(win, masterHost) {
        bindDocumentMusicAndNav(win, {
            onSingleClick: () => masterHost.toggle(),
            onDoubleClick: () => {
                if (typeof masterHost.doubleClickNext === 'function') {
                    masterHost.doubleClickNext();
                } else {
                    if (!masterHost.enabled && typeof masterHost.toggle === 'function') {
                        masterHost.toggle();
                    }
                    masterHost.next();
                }
            },
            onOpenPopover: (btn, opts) => {
                if (typeof masterHost.openPopover === 'function') {
                    masterHost.openPopover(btn, opts);
                }
            },
            onClosePopover: (doc) => {
                if (typeof masterHost.closePopover === 'function') {
                    masterHost.closePopover(doc);
                }
            },
            onNavigate: (href) => masterHost.navigateTo(href)
        });
    }

    // =========================================================================
    //  INITIALIZATION & GLOBAL EVENT COORDINATION
    // =========================================================================
    function init() {
        if (ready) { refresh(); return; }

        ensureAudioPillStyles(document);

        audio = document.getElementById('bg-music');
        if (!audio) {
            audio = new Audio();
            audio.id = 'bg-music';
            if (document.body) {
                try { document.body.appendChild(audio); } catch (_) {}
            }
        }
        audio.autoplay = false;
        audio.preload = enabled ? 'metadata' : 'none';
        audio.loop = false;
        audio.volume = userVolume;
        audio.muted = (userVolume === 0);
        audio.src = tracks[track];

        audio.addEventListener('loadedmetadata', applyPosition);
        audio.addEventListener('canplay', applyPosition);
        audio.addEventListener('ended', () => { if (enabled) next(); });
        audio.addEventListener('error', () => {
            if (allowed() && ++failures < tracks.length) {
                playVersion++;
                pending = false;
                track = (track + 1) % tracks.length;
                position = 0;
                audio.src = tracks[track];
                reconcile();
            }
        });
        audio.addEventListener('play', () => updateUI());
        audio.addEventListener('pause', () => updateUI());

        let lastStoreTime = 0;
        audio.addEventListener('timeupdate', () => {
            if (Number.isFinite(audio.currentTime) && audio.currentTime > 0) {
                position = audio.currentTime;
                const now = Date.now();
                if (now - lastStoreTime > 1000) {
                    lastStoreTime = now;
                    store();
                }
            }
        });

        ready = true;
        previousGame = gameActive();

        if (document.body) {
            setupMasterBody();
        } else {
            document.addEventListener('DOMContentLoaded', setupMasterBody);
        }

        reconcile();
        setInterval(store, 1500);
    }

    function setupMasterBody() {
        ensureAudioPillStyles(document);

        if (audio && !document.getElementById('bg-music') && document.body) {
            try { document.body.appendChild(audio); } catch (_) {}
        }

        if (!document.querySelector('#btn-toggle-music, #btn-music, #audio-badge, #site-music-toggle')) {
            const button = document.createElement('button');
            button.id = 'site-music-toggle';
            button.className = 'dcls-audio-pill-fab';
            button.type = 'button';

            const iconSpan = document.createElement('span');
            iconSpan.className = 'nav-music-icon dcls-music-icon-slot';
            iconSpan.setAttribute('aria-hidden', 'true');
            iconSpan.appendChild(createEqBarsSvg(document));

            const textSpan = document.createElement('span');
            textSpan.className = 'dcls-music-auto-label';
            textSpan.textContent = 'Nhạc: ' + (enabled ? 'Bật' : 'Tắt');

            button.appendChild(iconSpan);
            button.appendChild(textSpan);
            document.body.appendChild(button);
        }

        ['game-stage-wrapper', 'lobby-3d-modal'].forEach(id => {
            const target = document.getElementById(id);
            if (target && typeof MutationObserver !== 'undefined') {
                new MutationObserver(refresh).observe(target, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
            }
        });

        observeDocThemeChanges(document, false);
        syncFrameTheme();
        attachNavigationInterceptor(window);
        updateUI();
    }

    // Tự động tiếp tục phát nhạc ngay ở cử chỉ người dùng đầu tiên nếu trình duyệt chặn autoplay
    function resumeOnFirstGesture() {
        if (enabled && audio && audio.paused && allowed()) {
            audio.play().then(() => updateUI()).catch(() => {});
        }
    }
    ['click', 'pointerdown', 'touchstart', 'keydown'].forEach(evt => {
        document.addEventListener(evt, resumeOnFirstGesture, { capture: true, passive: true });
    });

    // Đồng bộ trạng thái nhạc & chủ đề giao diện giữa các tab và activeFrame
    window.addEventListener('storage', event => {
        if (event.key === STORAGE_KEY && event.newValue) {
            try {
                const data = JSON.parse(event.newValue);
                let shouldReconcile = false;
                if (typeof data.enabled === 'boolean' && data.enabled !== enabled) {
                    enabled = data.enabled;
                    shouldReconcile = true;
                }
                if (typeof data.volume === 'number' && Number.isFinite(data.volume)) {
                    const nextVol = Math.min(1, Math.max(0, data.volume));
                    if (Math.abs(nextVol - userVolume) > 0.005) {
                        userVolume = nextVol;
                        if (userVolume > 0.02) lastNonZeroVolume = userVolume;
                        if (audio) {
                            audio.volume = userVolume;
                            audio.muted = (userVolume === 0);
                        }
                        updateUI();
                    }
                }
                if (shouldReconcile) {
                    reconcile();
                }
            } catch (_) {}
        } else if (event.key === THEME_STORAGE_KEY || event.key === LEGACY_QAH_THEME_KEY) {
            const updatedTheme = normalizeTheme(event.newValue);
            if (updatedTheme) {
                applyThemeToDoc(document, updatedTheme);
                syncFrameTheme(updatedTheme);
            }
        }
    });

    // Lắng nghe thông điệp đổi giao diện từ bên trong activeFrame gửi lên
    window.addEventListener('message', event => {
        if (!event.data || event.data.type !== IFRAME_THEME_MSG_TYPE) return;
        if (window.location && window.location.origin && window.location.origin !== 'null' && event.origin !== window.location.origin) {
            return;
        }
        const incomingTheme = normalizeTheme(event.data.theme);
        if (incomingTheme && !syncingTheme) {
            syncingTheme = true;
            try {
                applyThemeToDoc(document, incomingTheme);
                syncFrameTheme(incomingTheme);
            } finally {
                syncingTheme = false;
            }
        }
    });

    // Khi ẩn tab: KHÔNG dừng nhạc nền, chỉ dừng các luồng thuyết minh đang đọc dở
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            narrationMedia.forEach(media => { try { media.pause(); } catch (_) {} });
            if (window.speechSynthesis) window.speechSynthesis.cancel();
        }
    });

    function onPageLeave() {
        store();
    }
    window.addEventListener('pagehide', onPageLeave);
    window.addEventListener('beforeunload', onPageLeave);

    window.SiteMusic = {
        __isMaster: true,
        init,
        toggle,
        next,
        doubleClickNext,
        choose,
        setVolume,
        refresh,
        updateUI,
        setExam,
        watchNarration,
        releaseNarration,
        navigateTo,
        watchSpeech,
        syncFrameTheme,
        openPopover,
        closePopover,
        ensureStyles: ensureAudioPillStyles,
        get audio() { return audio; },
        get enabled() { return enabled; },
        get track() { return track; },
        get position() { return position; },
        get volume() { return userVolume; },
        get tracks() { return TRACK_META; }
    };

    window.__SiteMusicHost = window.SiteMusic;

    // Khởi tạo tức thì
    init();
})();
