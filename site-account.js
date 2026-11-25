/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ENTERPRISE SCHOLAR ACCOUNT & PROFILE POPOVER MODULE
 * Tệp: site-account.js
 * Chuyên gia phụ trách (Agent ID): A12
 * Phân khu: Mục Chính 2 (Quản lý bởi Tổng Công Trình Sư LEAD-02)
 * Dải công việc (Task Range): T0232-T0252 (Trọng tâm: T0247-T0252)
 * ============================================================================
 * Bảo toàn 100% hợp đồng kỹ thuật:
 * - Luồng xác thực Firebase Auth (onAuthStateChanged, updateProfile, signOut)
 * - Xử lý cắt ảnh vuông 512x512 & tải ảnh đại diện qua Cloudinary
 * - Các ID cốt lõi (#account-popover-menu, #btn-auth, #btn-account-change-avatar,
 *   #account-avatar-file, #header-user-display) và khóa localStorage ('tenNguoiDung')
 * - Sự kiện toàn cục CustomEvent('site-account-profile-updated')
 *
 * Nâng cấp Enterprise (T0247-T0252):
 * - Thay thế toàn bộ emoji (👤, 🖼️, 🚪) bằng SVG Học giả, Khung ảnh, Bút lông
 *   và Đăng xuất sắc nét chuẩn lưới 24x24.
 * - Đồng bộ hệ Design Tokens (--dcls-*) tự động thích ứng hoàn hảo trên cả hai
 *   chế độ Sơn Mài Hoàng Kim (Dark) và Trúc Thư Giấy Điệp (Light), thang --z-popover,
 *   vùng chạm >= 44px (@media (pointer: coarse)) và xóa bỏ hoàn toàn transition: all.
 * - Bổ sung tính năng Đổi danh xưng trực tiếp (updateProfile({ displayName }))
 *   ngay bên trong Popover Tài khoản trên mọi trang con!
 * ============================================================================
 */
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, updateProfile, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

(() => {
    const firebaseConfig = window.__FIREBASE_CONFIG__;
    const cloudinaryConfig = window.__CLOUDINARY_CONFIG__ || {};
    if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) return;

    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const auth = getAuth(app);

    // ========================================================================
    // BỘ ICON VECTOR HỌC GIẢ, KHUNG ẢNH, BÚT LÔNG & ĐĂNG XUẤT SẮC NÉT
    // ========================================================================
    const SVG_SCHOLAR = `<svg class="site-account-svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8.5 9.25V7.6a3.5 3.5 0 0 1 7 0v1.65"/><path d="M7.25 9.25h9.5"/><path d="M8.5 7.85H4.6a1.05 1.05 0 0 0 0 2.1H8.5"/><path d="M15.5 7.85h3.9a1.05 1.05 0 0 1 0 2.1H15.5"/><path d="M9 9.25v1.85a3 3 0 0 0 6 0V9.25"/><path d="M5.25 20.25c0-3.2 2.95-5.4 6.75-5.4s6.75 2.2 6.75 5.4"/><path d="M9.5 15.25L12 18.4l2.5-3.15"/></svg>`;

    const SVG_FRAME = `<svg class="site-account-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.5" y="4.5" width="17" height="15" rx="2.25"/><circle cx="9" cy="10" r="1.65"/><path d="M20.5 15.5l-4.25-4.1a1.4 1.4 0 0 0-2 0L6.5 19.5"/></svg>`;

    const SVG_LOGOUT = `<svg class="site-account-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 4.5H6.25A2.25 2.25 0 0 0 4 6.75v10.5A2.25 2.25 0 0 0 6.25 19.5H10"/><path d="M15.5 16.5L20 12l-4.5-4.5"/><path d="M20 12H9.5"/></svg>`;

    const SVG_RENAME = `<svg class="site-account-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15.75 4.75l3.5 3.5L8.5 19H5v-3.5L15.75 4.75Z"/><path d="M13.5 7l3.5 3.5"/><path d="M4.5 20.25h15"/></svg>`;

    const SVG_CHECK = `<svg class="site-account-svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

    const SVG_CHEVRON = `<svg class="site-account-svg site-account-caret-svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.5 9.5L12 15l5.5-5.5"/></svg>`;

    // ========================================================================
    // HỆ STYLESHEET ĐỒNG BỘ DESIGN TOKENS (--dcls-*) SÁNG / TỐI TỰ ĐỘNG
    // ========================================================================
    const style = document.createElement('style');
    style.id = 'dcls-site-account-styles';
    style.textContent = `
        .site-account-widget,
        #account-popover-menu {
            --sa-surface: var(--dcls-surface-1, #18120E);
            --sa-surface-2: var(--dcls-surface-2, #221914);
            --sa-surface-elevated: var(--dcls-surface-elevated, #2C211A);
            --sa-surface-glass: var(--dcls-surface-glass, rgba(24, 18, 14, 0.95));
            --sa-surface-inset: var(--dcls-surface-inset, #130E0B);
            --sa-text: var(--dcls-text-primary, #F4ECD8);
            --sa-text-sec: var(--dcls-text-secondary, #C8B89E);
            --sa-text-muted: var(--dcls-text-muted, #A6947C);
            --sa-text-accent: var(--dcls-text-accent, #F5D77F);
            --sa-text-on-gold: var(--dcls-text-on-gold, #1A1109);
            --sa-gold: var(--dcls-gold, #D4AF37);
            --sa-gold-bright: var(--dcls-gold-bright, #F5D77F);
            --sa-gold-soft: var(--dcls-gold-soft, rgba(212, 175, 55, 0.14));
            --sa-vermilion: var(--dcls-vermilion, #8E2424);
            --sa-vermilion-hover: var(--dcls-vermilion-hover, #A93226);
            --sa-vermilion-soft: var(--dcls-vermilion-soft, rgba(142, 36, 36, 0.18));
            --sa-vermilion-text: var(--vermilion-300, #F2B8B2);
            --sa-jade: var(--dcls-jade, #1F7A6B);
            --sa-jade-soft: var(--dcls-jade-soft, rgba(31, 122, 107, 0.18));
            --sa-jade-text: var(--jade-300, #6EC8A0);
            --sa-border: var(--dcls-border-gold, rgba(212, 175, 55, 0.46));
            --sa-border-subtle: var(--dcls-border-default, rgba(212, 175, 55, 0.22));
            --sa-shadow: var(--dcls-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.72));
            --sa-shadow-sm: var(--dcls-shadow-sm, 0 2px 8px rgba(0, 0, 0, 0.36));
            --sa-focus: var(--dcls-focus-ring, var(--dcls-gold, #D4AF37));
        }

        :is(:root[data-theme="truc-thu"], :root[data-theme="light"]) :is(.site-account-widget, #account-popover-menu),
        body.theme-truc-thu :is(.site-account-widget, #account-popover-menu),
        :root:not([data-theme="dark"]) .qah-header .site-account-widget {
            --sa-surface: var(--dcls-surface-1, #FFFDF9);
            --sa-surface-2: var(--dcls-surface-2, #EFE7D4);
            --sa-surface-elevated: var(--dcls-surface-elevated, #FFFFFF);
            --sa-surface-glass: var(--dcls-surface-glass, rgba(255, 253, 249, 0.96));
            --sa-surface-inset: var(--dcls-surface-inset, #F2EAD8);
            --sa-text: var(--dcls-text-primary, #24150B);
            --sa-text-sec: var(--dcls-text-secondary, #58402E);
            --sa-text-muted: var(--dcls-text-muted, #6E523D);
            --sa-text-accent: var(--dcls-text-accent, #8B2500);
            --sa-text-on-gold: var(--dcls-text-on-vermilion, #FFFDF9);
            --sa-gold: var(--dcls-gold, #9A7412);
            --sa-gold-bright: var(--dcls-gold-bright, #B88917);
            --sa-gold-soft: var(--dcls-gold-soft, rgba(154, 116, 18, 0.12));
            --sa-vermilion: var(--dcls-vermilion, #8B2500);
            --sa-vermilion-hover: var(--dcls-vermilion-hover, #A93226);
            --sa-vermilion-soft: var(--dcls-vermilion-soft, rgba(139, 37, 0, 0.09));
            --sa-vermilion-text: var(--vermilion-750, #8B2500);
            --sa-jade: var(--dcls-jade, #196F3D);
            --sa-jade-soft: var(--dcls-jade-soft, rgba(25, 111, 61, 0.10));
            --sa-jade-text: var(--dcls-jade, #196F3D);
            --sa-border: var(--dcls-border-gold, #C4A466);
            --sa-border-subtle: var(--dcls-border-default, #D8C7A8);
            --sa-shadow: var(--dcls-shadow-lg, 0 16px 40px rgba(60, 32, 14, 0.16));
            --sa-shadow-sm: var(--dcls-shadow-sm, 0 2px 8px rgba(60, 32, 14, 0.08));
            --sa-focus: var(--dcls-focus-ring, var(--dcls-vermilion, #8B2500));
        }

        .site-account-widget[hidden] {
            display: none !important;
        }

        .site-account-widget {
            position: relative;
            display: inline-flex;
            align-items: center;
            z-index: var(--z-popover, 1200);
            font-family: var(--font-ui, 'Be Vietnam Pro', system-ui, -apple-system, sans-serif);
            font-size: var(--text-sm, 0.875rem);
            font-weight: 600;
            line-height: 1.3;
        }

        .site-account-svg {
            flex-shrink: 0;
            pointer-events: none;
        }

        .site-account-trigger {
            display: inline-flex;
            align-items: center;
            gap: var(--space-2, 8px);
            min-height: 42px;
            max-width: min(240px, 48vw);
            padding: 5px 12px 5px 7px;
            border: 1px solid var(--sa-border);
            border-radius: var(--radius-pill, 9999px);
            background: var(--sa-surface-2);
            color: var(--sa-text);
            font: inherit;
            cursor: pointer;
            touch-action: manipulation;
            box-shadow: var(--sa-shadow-sm);
            transition:
                background-color var(--duration-fast, 150ms) var(--ease-standard, ease),
                border-color var(--duration-fast, 150ms) var(--ease-standard, ease),
                color var(--duration-fast, 150ms) var(--ease-standard, ease),
                box-shadow var(--duration-fast, 150ms) var(--ease-standard, ease);
        }

        .site-account-trigger:hover {
            background: var(--sa-surface-elevated);
            border-color: var(--sa-gold-bright);
        }

        .site-account-trigger:focus-visible {
            background: var(--sa-surface-elevated);
            outline: 2px solid var(--sa-focus);
            outline-offset: 2px;
        }

        .site-account-trigger[aria-expanded="true"] {
            background: var(--sa-surface-elevated);
            border-color: var(--sa-gold);
        }

        .site-account-trigger[aria-expanded="true"] .site-account-caret-svg {
            transform: rotate(180deg);
        }

        .site-account-caret {
            display: inline-flex;
            align-items: center;
            color: var(--sa-gold);
            margin-left: 1px;
        }

        .site-account-caret-svg {
            transition: transform var(--duration-fast, 150ms) var(--ease-standard, ease);
        }

        .site-account-trigger img,
        .site-account-avatar {
            width: 30px;
            height: 30px;
            flex: 0 0 30px;
            border-radius: 50%;
            object-fit: cover;
            background: var(--sa-gold-soft);
            border: 1px solid var(--sa-border);
            color: var(--sa-gold);
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        .site-account-trigger img[hidden],
        .site-account-profile img[hidden],
        .site-account-avatar[hidden] {
            display: none !important;
        }

        .site-account-widget--compact .site-account-trigger {
            width: 44px;
            min-width: 44px;
            padding: 5px;
            justify-content: center;
        }

        .site-account-widget--compact .site-account-name,
        .site-account-widget--compact .site-account-trigger > span:last-child {
            display: none;
        }

        .site-account-name {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        /* Popover Tài khoản trên mọi trang con */
        .site-account-popover {
            position: absolute;
            top: calc(100% + 10px);
            right: 0;
            width: min(332px, calc(100vw - 24px));
            padding: var(--space-4, 16px);
            border: 1.5px solid var(--sa-border);
            border-radius: var(--radius-md, 14px);
            background: var(--sa-surface-glass);
            backdrop-filter: blur(var(--blur-lg, 20px)) saturate(140%);
            -webkit-backdrop-filter: blur(var(--blur-lg, 20px)) saturate(140%);
            color: var(--sa-text);
            box-shadow: var(--sa-shadow);
            z-index: calc(var(--z-popover, 1200) + 10);
            transform-origin: top right;
            animation: dclsSiteAccountIn var(--duration-fast, 150ms) var(--ease-out-expo, cubic-bezier(0.16, 1, 0.3, 1));
        }

        @keyframes dclsSiteAccountIn {
            from {
                opacity: 0;
                transform: translateY(-4px) scale(0.98);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        .site-account-popover[hidden],
        .site-account-actions[hidden],
        .site-account-rename-form[hidden] {
            display: none !important;
        }

        .site-account-profile {
            display: flex;
            align-items: center;
            gap: var(--space-3, 12px);
            min-width: 0;
            padding-bottom: var(--space-3, 12px);
            margin-bottom: var(--space-3, 12px);
            border-bottom: 1px solid var(--sa-border-subtle);
        }

        .site-account-profile img,
        .site-account-profile .site-account-avatar {
            width: 48px;
            height: 48px;
            flex: 0 0 48px;
            border-radius: 50%;
            object-fit: cover;
            background: var(--sa-gold-soft);
            border: 1.5px solid var(--sa-border);
            color: var(--sa-gold);
        }

        .site-account-profile .site-account-avatar .site-account-svg {
            width: 24px;
            height: 24px;
        }

        .site-account-profile-text {
            min-width: 0;
            flex: 1;
        }

        .site-account-badge {
            display: inline-block;
            margin-bottom: 3px;
            font-size: var(--text-2xs, 0.6875rem);
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            color: var(--sa-gold);
        }

        .site-account-profile-text strong {
            display: block;
            font-family: var(--font-editorial, 'Noto Serif', Georgia, serif);
            font-size: 0.98rem;
            font-weight: 700;
            color: var(--sa-text);
            overflow-wrap: anywhere;
            line-height: 1.3;
        }

        .site-account-profile-text small {
            display: block;
            margin-top: 3px;
            font-size: var(--text-xs, 0.75rem);
            font-weight: 400;
            color: var(--sa-text-sec);
            overflow-wrap: anywhere;
        }

        .site-account-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: var(--space-2, 8px);
        }

        .site-account-action {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            min-height: 44px;
            padding: 8px 10px;
            border: 1px solid var(--sa-border-subtle);
            border-radius: var(--radius-sm, 10px);
            background: var(--sa-surface-2);
            color: var(--sa-text);
            font-family: var(--font-ui, 'Be Vietnam Pro', system-ui, sans-serif);
            font-size: 0.84rem;
            font-weight: 600;
            cursor: pointer;
            touch-action: manipulation;
            transition:
                background-color var(--duration-fast, 150ms) var(--ease-standard, ease),
                border-color var(--duration-fast, 150ms) var(--ease-standard, ease),
                color var(--duration-fast, 150ms) var(--ease-standard, ease),
                box-shadow var(--duration-fast, 150ms) var(--ease-standard, ease);
        }

        .site-account-action .site-account-svg {
            color: var(--sa-gold);
        }

        .site-account-action--rename {
            grid-column: 1 / -1;
            background: var(--sa-gold-soft);
            border-color: var(--sa-border);
        }

        .site-account-action:hover {
            background: var(--sa-surface-elevated);
            border-color: var(--sa-gold);
        }

        .site-account-action:focus-visible {
            outline: 2px solid var(--sa-focus);
            outline-offset: 2px;
        }

        .site-account-action:disabled {
            opacity: 0.6;
            cursor: wait;
        }

        .site-account-action--logout {
            background: var(--sa-vermilion-soft);
            border-color: rgba(169, 50, 38, 0.42);
            color: var(--sa-vermilion-text);
        }

        .site-account-action--logout .site-account-svg {
            color: currentColor;
        }

        .site-account-action--logout:hover {
            background: var(--sa-vermilion);
            border-color: var(--sa-vermilion-hover);
            color: #FFFDF9;
        }

        /* Biểu mẫu Đổi danh xưng trực tiếp trong Popover trên mọi trang con */
        .site-account-rename-form {
            display: flex;
            flex-direction: column;
            gap: var(--space-2, 8px);
        }

        .site-account-rename-label {
            font-size: var(--text-xs, 0.75rem);
            font-weight: 600;
            color: var(--sa-text-sec);
        }

        .site-account-rename-input {
            width: 100%;
            min-height: 42px;
            padding: 8px 12px;
            box-sizing: border-box;
            border-radius: var(--radius-xs, 6px);
            border: 1.5px solid var(--sa-border);
            background: var(--sa-surface-inset);
            color: var(--sa-text);
            font-family: var(--font-ui, 'Be Vietnam Pro', system-ui, sans-serif);
            font-size: 0.92rem;
            touch-action: manipulation;
            transition:
                border-color var(--duration-fast, 150ms) var(--ease-standard, ease),
                box-shadow var(--duration-fast, 150ms) var(--ease-standard, ease),
                background-color var(--duration-fast, 150ms) var(--ease-standard, ease);
        }

        .site-account-rename-input:focus {
            outline: none;
            border-color: var(--sa-gold-bright);
            box-shadow: 0 0 0 3px var(--sa-gold-soft);
        }

        .site-account-rename-input:focus-visible {
            outline: 2px solid var(--sa-focus);
            outline-offset: 1px;
        }

        .site-account-rename-input[aria-invalid="true"] {
            border-color: var(--sa-vermilion);
        }

        .site-account-rename-actions {
            display: grid;
            grid-template-columns: 1.25fr 0.75fr;
            gap: var(--space-2, 8px);
        }

        .site-account-action--save {
            background: var(--sa-vermilion);
            border-color: var(--sa-vermilion);
            color: #FFFDF9;
        }

        .site-account-action--save .site-account-svg {
            color: currentColor;
        }

        .site-account-action--save:hover {
            background: var(--sa-vermilion-hover);
            border-color: var(--sa-vermilion-hover);
            color: #FFFDF9;
        }

        .site-account-status {
            margin: 10px 0 0;
            padding: 7px 10px;
            border-radius: var(--radius-xs, 6px);
            background: var(--sa-surface-inset);
            border: 1px solid var(--sa-border-subtle);
            color: var(--sa-text-sec);
            font-size: var(--text-xs, 0.75rem);
            font-weight: 500;
            line-height: 1.45;
            overflow-wrap: anywhere;
        }

        .site-account-status[data-kind="error"],
        .site-account-status--error {
            background: var(--sa-vermilion-soft);
            border-color: rgba(169, 50, 38, 0.4);
            color: var(--sa-vermilion-text);
        }

        .site-account-status[data-kind="success"],
        .site-account-status--success {
            background: var(--sa-jade-soft);
            border-color: rgba(31, 122, 107, 0.4);
            color: var(--sa-jade-text);
        }

        .site-account-input {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            clip-path: inset(50%);
        }

        /* Đồng bộ #account-popover-menu trên trang-chinh.html sang hệ token --dcls-*
           để tự động thích ứng hoàn hảo cả ở chế độ Sáng (Trúc Thư) lẫn Tối (Mực Cổ) */
        #account-popover-menu.account-popover {
            z-index: var(--z-popover, 1200);
            background: var(--sa-surface-glass);
            backdrop-filter: blur(var(--blur-lg, 20px)) saturate(140%);
            -webkit-backdrop-filter: blur(var(--blur-lg, 20px)) saturate(140%);
            border-color: var(--sa-border);
            color: var(--sa-text);
            box-shadow: var(--sa-shadow);
        }

        #account-popover-menu .account-popover__header {
            border-bottom-color: var(--sa-border-subtle);
        }

        #account-popover-menu .account-popover__avatar-wrap {
            background: var(--sa-gold-soft);
            border-color: var(--sa-border);
            color: var(--sa-gold);
        }

        #account-popover-menu .account-popover__avatar-fallback {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: var(--sa-gold);
            line-height: 0;
        }

        #account-popover-menu .account-popover__name {
            color: var(--sa-text);
        }

        #account-popover-menu .account-popover__email {
            color: var(--sa-text-sec);
        }

        #account-popover-menu .account-popover__btn {
            min-height: 42px;
            touch-action: manipulation;
            transition:
                background-color var(--duration-fast, 150ms) var(--ease-standard, ease),
                border-color var(--duration-fast, 150ms) var(--ease-standard, ease),
                color var(--duration-fast, 150ms) var(--ease-standard, ease),
                box-shadow var(--duration-fast, 150ms) var(--ease-standard, ease);
        }

        #account-popover-menu .account-popover__btn--rename {
            background: var(--sa-gold-soft);
            color: var(--sa-text);
            border-color: var(--sa-border);
        }

        #account-popover-menu .account-popover__btn--rename:hover {
            background: var(--sa-surface-elevated);
            border-color: var(--sa-gold-bright);
            color: var(--sa-text-accent);
        }

        #account-popover-menu .account-popover__btn--logout {
            background: var(--sa-vermilion-soft);
            color: var(--sa-vermilion-text);
            border-color: rgba(169, 50, 38, 0.42);
        }

        #account-popover-menu .account-popover__btn--logout:hover {
            background: var(--sa-vermilion);
            border-color: var(--sa-vermilion-hover);
            color: #FFFDF9;
        }

        #account-popover-menu .account-popover__btn:focus-visible,
        #account-popover-menu .account-popover__input:focus-visible {
            outline: 2px solid var(--sa-focus);
            outline-offset: 2px;
        }

        #account-popover-menu .account-popover__rename-label {
            color: var(--sa-text-sec);
        }

        #account-popover-menu .account-popover__input {
            background: var(--sa-surface-inset);
            border-color: var(--sa-border);
            color: var(--sa-text);
        }

        #account-popover-menu .account-popover__btn--cancel {
            background: var(--sa-surface-2);
            color: var(--sa-text);
            border-color: var(--sa-border-subtle);
        }

        #btn-auth .nav-auth-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            vertical-align: middle;
        }

        @media (pointer: coarse) {
            .site-account-trigger,
            .site-account-action,
            .site-account-rename-input,
            #account-popover-menu .account-popover__btn,
            #account-popover-menu .account-popover__input {
                min-height: 44px;
            }
        }

        @media (max-width: 520px) {
            .site-account-widget {
                max-width: 100%;
            }
            .site-account-trigger {
                min-height: 44px;
                padding: 5px 10px 5px 6px;
            }
            .site-account-name {
                max-width: 112px;
            }
            .site-account-popover {
                right: 0;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .site-account-popover {
                animation: none !important;
            }
            .site-account-trigger,
            .site-account-action,
            .site-account-caret-svg,
            .site-account-rename-input,
            #account-popover-menu .account-popover__btn {
                transition-duration: 0.01ms !important;
            }
        }
    `;
    document.head.append(style);

    const isLoginPage = /(?:^|\/)dang-nhap(?:\.html)?$/i.test(window.location.pathname || '');
    const existingPopover = document.getElementById('account-popover-menu');
    let trigger;
    let popover;
    const isMainProfile = Boolean(existingPopover);

    function setAvatarButtonDefaultContent(btn, mainMode) {
        if (!btn) return;
        btn.innerHTML = `${SVG_FRAME}<span>${mainMode ? 'Cập nhật ảnh đại diện' : 'Đổi ảnh'}</span>`;
    }

    function upgradeMainProfileStaticIcons() {
        const mainFallback = document.getElementById('account-popover-avatar-fallback');
        if (mainFallback && !mainFallback.querySelector('svg')) {
            mainFallback.innerHTML = SVG_SCHOLAR;
        }
        const renameBtn = document.getElementById('btn-account-open-rename');
        const renameIcon = renameBtn?.querySelector('span[aria-hidden="true"]');
        if (renameIcon && !renameIcon.querySelector('svg')) {
            renameIcon.innerHTML = SVG_RENAME;
        }
        const logoutBtn = document.getElementById('btn-account-logout');
        const logoutIcon = logoutBtn?.querySelector('span[aria-hidden="true"]');
        if (logoutIcon && !logoutIcon.querySelector('svg')) {
            logoutIcon.innerHTML = SVG_LOGOUT;
        }
    }

    if (isMainProfile) {
        trigger = document.getElementById('btn-auth');
        popover = existingPopover;
        if (!trigger) return;

        upgradeMainProfileStaticIcons();

        let uploadButton = document.getElementById('btn-account-change-avatar');
        let fileInput = document.getElementById('account-avatar-file');
        if (!uploadButton) {
            uploadButton = document.createElement('button');
            uploadButton.type = 'button';
            uploadButton.id = 'btn-account-change-avatar';
            uploadButton.className = 'account-popover__btn account-popover__btn--rename';
            setAvatarButtonDefaultContent(uploadButton, true);
            uploadButton.style.width = '100%';
            uploadButton.style.marginTop = '8px';
            const actions = document.getElementById('account-popover-view-actions');
            actions?.before(uploadButton);
        } else {
            setAvatarButtonDefaultContent(uploadButton, true);
        }
        if (!fileInput) {
            fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.id = 'account-avatar-file';
            fileInput.accept = 'image/jpeg,image/png,image/webp';
            fileInput.hidden = true;
            popover.append(fileInput);
        }
    } else {
        const host = document.querySelector(
            '.site-header__right, .header-user-status, .navbar__actions, .header-badges, .header-right, .game-header__actions, .top-hud nav, .top-hud .hud-left, body > header, .page-title'
        );
        if (!host) return;

        const widget = document.createElement('div');
        widget.className = 'site-account-widget';
        if (host.matches('.top-hud .hud-left')) widget.classList.add('site-account-widget--compact');
        if (isLoginPage) widget.hidden = true;

        widget.innerHTML = `
            <button type="button" class="site-account-trigger" aria-haspopup="dialog" aria-expanded="false">
                <span class="site-account-avatar" data-account-fallback aria-hidden="true">${SVG_SCHOLAR}</span>
                <img data-account-trigger-image alt="" hidden>
                <span class="site-account-name" data-account-name>Đang kiểm tra…</span>
                <span class="site-account-caret" aria-hidden="true">${SVG_CHEVRON}</span>
            </button>
            <section class="site-account-popover" hidden role="dialog" aria-label="Hồ sơ Học giả">
                <div class="site-account-profile">
                    <span class="site-account-avatar" data-account-profile-fallback aria-hidden="true">${SVG_SCHOLAR}</span>
                    <img data-account-profile-image alt="Ảnh đại diện" hidden>
                    <div class="site-account-profile-text">
                        <span class="site-account-badge">Hồ Sơ Học Giả</span>
                        <strong data-account-profile-name>Tài khoản</strong>
                        <small data-account-email></small>
                    </div>
                </div>
                <div class="site-account-actions" data-account-view-actions>
                    <button type="button" class="site-account-action site-account-action--rename" data-account-rename>
                        ${SVG_RENAME}<span>Đổi danh xưng</span>
                    </button>
                    <button type="button" class="site-account-action site-account-action--upload" data-account-upload>
                        ${SVG_FRAME}<span>Đổi ảnh</span>
                    </button>
                    <button type="button" class="site-account-action site-account-action--logout" data-account-logout>
                        ${SVG_LOGOUT}<span>Đăng xuất</span>
                    </button>
                </div>
                <form class="site-account-rename-form" data-account-rename-form hidden novalidate>
                    <label class="site-account-rename-label" for="site-account-rename-input">
                        Danh xưng Học giả / Tướng quân (2–32 ký tự)
                    </label>
                    <input
                        type="text"
                        id="site-account-rename-input"
                        class="site-account-rename-input"
                        data-account-rename-input
                        minlength="2"
                        maxlength="32"
                        autocomplete="name"
                        enterkeyhint="done"
                        placeholder="Nhập danh xưng mới…"
                        aria-invalid="false"
                    >
                    <div class="site-account-rename-actions">
                        <button type="submit" class="site-account-action site-account-action--save" data-account-rename-save>
                            ${SVG_CHECK}<span>Lưu</span>
                        </button>
                        <button type="button" class="site-account-action site-account-action--cancel" data-account-rename-cancel>
                            <span>Hủy</span>
                        </button>
                    </div>
                </form>
                <input class="site-account-input" type="file" accept="image/jpeg,image/png,image/webp" data-account-file>
                <p class="site-account-status" data-account-status role="status" aria-live="polite">Ảnh JPG, PNG hoặc WebP; tối đa 10 MB.</p>
            </section>`;

        host.append(widget);
        trigger = widget.querySelector('.site-account-trigger');
        popover = widget.querySelector('.site-account-popover');
    }

    const DEFAULT_STATUS_HINT = 'Ảnh JPG, PNG hoặc WebP; tối đa 10 MB.';

    const getStatus = () => isMainProfile
        ? document.getElementById('account-popover-msg') || ensureMainStatus()
        : popover.querySelector('[data-account-status]');

    function ensureMainStatus() {
        const node = document.createElement('p');
        node.className = 'account-popover__msg';
        node.id = 'account-avatar-status';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        popover.append(node);
        return node;
    }

    const fileInput = isMainProfile
        ? document.getElementById('account-avatar-file')
        : popover.querySelector('[data-account-file]');
    const uploadButton = isMainProfile
        ? document.getElementById('btn-account-change-avatar')
        : popover.querySelector('[data-account-upload]');
    const status = getStatus();

    function showStatus(message, kind = '') {
        if (!status) return;
        status.textContent = message;
        status.hidden = false;
        status.dataset.kind = kind;
        if (isMainProfile) {
            status.className = 'account-popover__msg ' + (kind === 'success' ? 'account-popover__msg--success' : (kind === 'error' ? 'account-popover__msg--error' : ''));
        } else {
            status.className = `site-account-status${kind ? ` site-account-status--${kind}` : ''}`;
        }
    }

    function setImage(img, fallback, url) {
        if (img) {
            if (url) { img.src = url; img.hidden = false; }
            else { img.removeAttribute('src'); img.hidden = true; }
        }
        if (fallback) fallback.hidden = Boolean(url);
    }

    function syncMainTriggerScholarSvg(user) {
        if (!isMainProfile || !trigger || !user || user.photoURL) return;
        const iconSpan = trigger.querySelector('.nav-auth-icon');
        if (iconSpan && !iconSpan.querySelector('svg')) {
            iconSpan.innerHTML = SVG_SCHOLAR;
        }
    }

    function closeSubpageRenameForm(restoreFocus = false) {
        if (isMainProfile || !popover) return;
        const viewActions = popover.querySelector('[data-account-view-actions]');
        const renameForm = popover.querySelector('[data-account-rename-form]');
        const renameInput = popover.querySelector('[data-account-rename-input]');
        const renameBtn = popover.querySelector('[data-account-rename]');
        if (renameForm) renameForm.hidden = true;
        if (viewActions) viewActions.hidden = false;
        if (renameInput) renameInput.setAttribute('aria-invalid', 'false');
        if (restoreFocus && renameBtn && !popover.hidden) {
            renameBtn.focus({ preventScroll: true });
        }
    }

    function openSubpageRenameForm() {
        if (isMainProfile || !popover) return;
        const user = auth.currentUser;
        if (!user) return;
        const viewActions = popover.querySelector('[data-account-view-actions]');
        const renameForm = popover.querySelector('[data-account-rename-form]');
        const renameInput = popover.querySelector('[data-account-rename-input]');
        if (!renameForm || !renameInput) return;

        if (viewActions) viewActions.hidden = true;
        renameForm.hidden = false;
        renameInput.setAttribute('aria-invalid', 'false');
        renameInput.value = user.displayName || localStorage.getItem('tenNguoiDung') || user.email?.split('@')[0] || '';
        showStatus('Nhập danh xưng từ 2 đến 32 ký tự rồi bấm Lưu.');
        setTimeout(() => {
            renameInput.focus();
            renameInput.select();
        }, 30);
    }

    function closeSubpagePopover(restoreTriggerFocus = false) {
        if (isMainProfile || !popover || popover.hidden) return;
        popover.hidden = true;
        trigger?.setAttribute('aria-expanded', 'false');
        closeSubpageRenameForm(false);
        if (restoreTriggerFocus && trigger) {
            trigger.focus({ preventScroll: true });
        }
    }

    function togglePopover() {
        if (!popover) return;
        const willOpen = popover.hidden;
        if (willOpen) {
            popover.hidden = false;
            trigger.setAttribute('aria-expanded', 'true');
            closeSubpageRenameForm(false);
            if (!status?.dataset?.kind) {
                showStatus(DEFAULT_STATUS_HINT);
            }
        } else {
            closeSubpagePopover(false);
        }
    }

    function updateAccountUI(user) {
        const name = user?.displayName || user?.email?.split('@')[0] || 'Người dùng';
        const url = user?.photoURL || '';

        if (isMainProfile) {
            upgradeMainProfileStaticIcons();
            const mainImg = document.getElementById('account-popover-avatar-img');
            const mainFallback = document.getElementById('account-popover-avatar-fallback');
            setImage(mainImg, mainFallback, url);

            const triggerImage = trigger.querySelector('.nav-auth-avatar');
            if (triggerImage) {
                if (url) triggerImage.src = url;
                else triggerImage.remove();
            } else if (url) {
                const img = document.createElement('img');
                img.className = 'nav-auth-avatar';
                img.alt = 'Ảnh đại diện';
                img.src = url;
                trigger.prepend(img);
                trigger.querySelector('.nav-auth-icon')?.remove();
            }
            if (typeof queueMicrotask === 'function') {
                queueMicrotask(() => syncMainTriggerScholarSvg(user));
            } else {
                setTimeout(() => syncMainTriggerScholarSvg(user), 0);
            }
            return;
        }

        const widget = trigger.closest('.site-account-widget');
        if (!widget) return;

        // Trên trang dang-nhap.html, ẩn nút phụ khi chưa đăng nhập để tránh lặp giao diện;
        // hiện đầy đủ Hồ sơ Học giả ngay khi người dùng đã đăng nhập.
        if (isLoginPage) {
            widget.hidden = !user;
        }

        const triggerImage = widget.querySelector('[data-account-trigger-image]');
        const triggerFallback = widget.querySelector('[data-account-fallback]');
        const profileImage = widget.querySelector('[data-account-profile-image]');
        const profileFallback = widget.querySelector('[data-account-profile-fallback]');
        setImage(triggerImage, triggerFallback, url);
        setImage(profileImage, profileFallback, url);

        widget.querySelector('[data-account-name]').textContent = user ? name : 'Đăng nhập';
        widget.querySelector('[data-account-profile-name]').textContent = user ? name : 'Chưa đăng nhập';
        widget.querySelector('[data-account-email]').textContent = user?.email || '';

        const renameBtn = widget.querySelector('[data-account-rename]');
        const uploadBtn = widget.querySelector('[data-account-upload]');
        const logoutBtn = widget.querySelector('[data-account-logout]');
        if (renameBtn) renameBtn.hidden = !user;
        if (uploadBtn) uploadBtn.hidden = !user;
        if (logoutBtn) logoutBtn.hidden = !user;

        if (!user) {
            closeSubpagePopover(false);
            trigger.onclick = () => { window.location.href = 'dang-nhap.html'; };
        } else {
            trigger.onclick = togglePopover;
        }

        if (user) localStorage.setItem('tenNguoiDung', name);
        else localStorage.removeItem('tenNguoiDung');

        const siteName = document.getElementById('header-user-display');
        if (siteName) siteName.textContent = user ? name : 'Tướng quân Khách';
        const legacyTen = document.getElementById('ten-nguoi-dung');
        if (legacyTen) legacyTen.textContent = user ? name : 'Khách';
    }

    // ========================================================================
    // XỬ LÝ CẮT ẢNH VUÔNG 512x512 & ĐỒNG BỘ CLOUDINARY (BẢO TOÀN 100%)
    // ========================================================================
    async function prepareAvatarBlob(file) {
        const allowed = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowed.includes(file.type)) throw new Error('Chỉ nhận ảnh JPG, PNG hoặc WebP.');
        if (file.size > 10 * 1024 * 1024) throw new Error('Ảnh đại diện phải nhỏ hơn 10 MB.');
        const bitmap = await createImageBitmap(file);
        const side = Math.min(bitmap.width, bitmap.height);
        const sx = Math.floor((bitmap.width - side) / 2);
        const sy = Math.floor((bitmap.height - side) / 2);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 512;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Trình duyệt không xử lý được ảnh này.');
        context.drawImage(bitmap, sx, sy, side, side, 0, 0, 512, 512);
        bitmap.close?.();
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
        if (!blob) throw new Error('Không thể xử lý ảnh đã chọn.');
        return blob;
    }

    async function uploadAvatar(file) {
        const user = auth.currentUser;
        if (!user) throw new Error('Bạn cần đăng nhập trước khi đổi ảnh đại diện.');
        if (!cloudinaryConfig.cloudName || !cloudinaryConfig.imageUploadPreset) {
            throw new Error('Chưa cấu hình dịch vụ tải ảnh.');
        }
        const blob = await prepareAvatarBlob(file);
        const body = new FormData();
        body.append('file', blob, `avatar-${user.uid}.jpg`);
        body.append('upload_preset', cloudinaryConfig.imageUploadPreset);
        const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinaryConfig.cloudName)}/image/upload`, { method: 'POST', body });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.secure_url) throw new Error(result.error?.message || 'Tải ảnh lên thất bại.');
        await updateProfile(user, { photoURL: result.secure_url });
        await user.reload();
        const refreshed = auth.currentUser || user;
        updateAccountUI(refreshed);
        window.dispatchEvent(new CustomEvent('site-account-profile-updated', {
            detail: { photoURL: result.secure_url, displayName: refreshed.displayName || '' }
        }));
        return result.secure_url;
    }

    // ========================================================================
    // XỬ LÝ ĐỔI DANH XƯNG HỌC GIẢ TRÊN MỌI TRANG CON (T0250–T0252)
    // ========================================================================
    async function saveSubpageDisplayName(rawName) {
        const user = auth.currentUser;
        if (!user) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');

        const cleanName = String(rawName ?? '').trim().replace(/\s+/g, ' ');
        if (cleanName.length < 2 || cleanName.length > 32) {
            throw new Error('Danh xưng không được để trống và phải dài từ 2 đến 32 ký tự.');
        }

        const currentName = user.displayName || localStorage.getItem('tenNguoiDung') || '';
        if (cleanName === currentName) {
            return cleanName;
        }

        await updateProfile(user, { displayName: cleanName });
        await user.reload?.().catch(() => {});

        const refreshed = auth.currentUser || user;
        localStorage.setItem('tenNguoiDung', cleanName);
        updateAccountUI(refreshed);

        window.dispatchEvent(new CustomEvent('site-account-profile-updated', {
            detail: {
                displayName: cleanName,
                photoURL: refreshed.photoURL || ''
            }
        }));
        return cleanName;
    }

    uploadButton?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        if (uploadButton) {
            uploadButton.disabled = true;
            uploadButton.textContent = 'Đang cập nhật ảnh…';
        }
        showStatus('Đang xử lý và lưu ảnh đại diện…');
        try {
            await uploadAvatar(file);
            showStatus('Đã cập nhật ảnh đại diện cho tài khoản trên website.', 'success');
        } catch (error) {
            console.error('Không cập nhật được ảnh đại diện:', error);
            showStatus(error.message || 'Không thể cập nhật ảnh đại diện.', 'error');
        } finally {
            if (uploadButton) {
                uploadButton.disabled = false;
                setAvatarButtonDefaultContent(uploadButton, isMainProfile);
            }
            fileInput.value = '';
        }
    });

    if (!isMainProfile) {
        const renameOpenBtn = popover.querySelector('[data-account-rename]');
        const renameForm = popover.querySelector('[data-account-rename-form]');
        const renameInput = popover.querySelector('[data-account-rename-input]');
        const renameSaveBtn = popover.querySelector('[data-account-rename-save]');
        const renameCancelBtn = popover.querySelector('[data-account-rename-cancel]');
        const logoutBtn = popover.querySelector('[data-account-logout]');

        renameOpenBtn?.addEventListener('click', () => {
            openSubpageRenameForm();
        });

        renameCancelBtn?.addEventListener('click', () => {
            closeSubpageRenameForm(true);
            showStatus(DEFAULT_STATUS_HINT);
        });

        renameInput?.addEventListener('input', () => {
            if (renameInput.getAttribute('aria-invalid') === 'true') {
                renameInput.setAttribute('aria-invalid', 'false');
            }
        });

        renameForm?.addEventListener('submit', async event => {
            event.preventDefault();
            if (!renameInput) return;

            const candidate = renameInput.value.trim().replace(/\s+/g, ' ');
            if (candidate.length < 2 || candidate.length > 32) {
                renameInput.setAttribute('aria-invalid', 'true');
                renameInput.focus();
                showStatus('Danh xưng cần dài từ 2 đến 32 ký tự.', 'error');
                return;
            }

            renameInput.disabled = true;
            if (renameSaveBtn) {
                renameSaveBtn.disabled = true;
                renameSaveBtn.textContent = 'Đang lưu…';
            }
            if (renameCancelBtn) renameCancelBtn.disabled = true;

            try {
                await saveSubpageDisplayName(candidate);
                closeSubpageRenameForm(true);
                showStatus('Đã cập nhật danh xưng Học giả thành công!', 'success');
            } catch (error) {
                console.error('Không đổi được danh xưng:', error);
                renameInput.setAttribute('aria-invalid', 'true');
                showStatus(error.message || 'Không thể cập nhật danh xưng. Vui lòng thử lại.', 'error');
            } finally {
                renameInput.disabled = false;
                if (renameSaveBtn) {
                    renameSaveBtn.disabled = false;
                    renameSaveBtn.innerHTML = `${SVG_CHECK}<span>Lưu</span>`;
                }
                if (renameCancelBtn) renameCancelBtn.disabled = false;
            }
        });

        logoutBtn?.addEventListener('click', async event => {
            const button = event.currentTarget;
            button.disabled = true;
            try {
                await signOut(auth);
                localStorage.removeItem('tenNguoiDung');
                localStorage.removeItem('emailNguoiDung');
                localStorage.removeItem('uidNguoiDung');
                closeSubpagePopover(false);
                updateAccountUI(null);
            } catch (error) {
                console.error('Không đăng xuất được:', error);
                showStatus('Không thể đăng xuất. Hãy thử lại.', 'error');
            } finally {
                button.disabled = false;
            }
        });

        document.addEventListener('click', event => {
            if (!event.target.closest('.site-account-widget')) {
                closeSubpagePopover(false);
            }
        });

        document.addEventListener('focusin', event => {
            if (!popover.hidden && !event.target.closest('.site-account-widget')) {
                closeSubpagePopover(false);
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || popover.hidden) return;
            if (renameForm && !renameForm.hidden) {
                event.stopPropagation();
                closeSubpageRenameForm(true);
                showStatus(DEFAULT_STATUS_HINT);
            } else {
                event.stopPropagation();
                closeSubpagePopover(true);
            }
        });
    }

    onAuthStateChanged(auth, updateAccountUI, error => {
        console.error('Không tải được hồ sơ tài khoản:', error);
        showStatus('Không thể kiểm tra tài khoản. Hãy tải lại trang.', 'error');
    });
})();
