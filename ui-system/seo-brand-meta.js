/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — ĐẠI VIỆT HÙNG CA · ENTERPRISE HERITAGE DESIGN SYSTEM
 * Tệp:          ui-system/seo-brand-meta.js
 * Chuyên gia:   A49 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
 * Phân khu:     Mục Chính 5 (Quản lý bởi Tổng Công Trình Sư LEAD-05)
 * Gói công việc: T1009–T1029 (Thực thi mô-đun SEO/Brand Runtime: T1009–T1019)
 * ============================================================================
 * Nhiệm vụ cốt lõi:
 *   1. [T1009–T1010] Tự động định tuyến trang hiện hành & phân giải đường dẫn
 *      tương đối (`./`, `../`, `../../`) và URL chính tắc (Canonical HTTPS) an
 *      toàn cho cả 12 trang gốc lẫn thư mục con `game-bach-dang-938/`.
 *   2. [T1011–T1012] Bổ sung và chuẩn hóa thẻ `<meta name="color-scheme" content="dark light">`
 *      cùng `<meta name="theme-color">` đồng bộ hai chế độ Sơn Mài Hoàng Kim
 *      (`dark`) & Trúc Thư Giấy Điệp (`truc-thu`) mà không gây chớp trắng FOUC.
 *   3. [T1013–T1014] Phát hiện & nâng cấp Favicon rỗng/tạm (như `href="data:,"`
 *      trên `game-bach-dang-938/index.html`) sang bộ biểu trưng Trống Đồng Đông Sơn
 *      chuẩn (`assets/icons/icon.svg`, `icon-192.png`, `apple-touch-icon`).
 *   4. [T1015–T1017] Chuẩn hóa siêu dữ liệu trang (`description`, `canonical`),
 *      OpenGraph (`og:site_name`, `og:locale="vi_VN"`, `og:type`, `og:title`,
 *      `og:description`, `og:url`, `og:image`) và Twitter Card tương ứng nội dung.
 *   5. [T1018–T1019] Tiêm khối dữ liệu có cấu trúc `<script type="application/ld+json">`
 *      chuẩn Schema.org (`@graph` gồm `EducationalOrganization`, `WebSite`,
 *      `WebPage`/`CollectionPage` & `BreadcrumbList`) cho thương hiệu
 *      "Dấu Chân Lịch Sử — Đại Việt Hùng Ca" (an toàn XSS, không trùng lặp).
 * ============================================================================
 */

(function (window, document) {
  'use strict';

  if (!window || !document) {
    return;
  }

  // Khóa chống khởi chạy trùng lặp toàn cục; nếu nạp lại chỉ gọi đồng bộ nhẹ
  if (window.__DCLS_SEO_BRAND_META_BOOTED__) {
    if (window.DclsSeoBrandMeta && typeof window.DclsSeoBrandMeta.sync === 'function') {
      window.DclsSeoBrandMeta.sync();
    }
    return;
  }
  window.__DCLS_SEO_BRAND_META_BOOTED__ = true;

  // ==========================================================================
  // 1. HẰNG SỐ ĐỊNH DANH THƯƠNG HIỆU & DANH MỤC 13 TRANG HỆ SINH THÁI [T1009]
  // ==========================================================================
  const BRAND_CONSTANTS = Object.freeze({
    siteName: 'Dấu Chân Lịch Sử — Đại Việt Hùng Ca',
    shortName: 'Dấu Chân Sử',
    alternateNames: Object.freeze([
      'Dấu Chân Lịch Sử',
      'Đại Việt Hùng Ca',
      'Dấu Chân Lịch Sử — Hào Khí Ngàn Năm',
      'Nhịp Đập Của Lịch Sử',
      'Dấu Chân Sử'
    ]),
    localeOg: 'vi_VN',
    langBcp47: 'vi-VN',
    langHtml: 'vi',
    supportedColorSchemes: 'dark light',
    themeColorDark: '#8B2500',
    themeColorLight: '#F6F1E5',
    defaultOrigin: 'https://nhipdapcualichsu.web.app/',
    repositoryUrl: 'https://github.com/thienchi0506/nhipdapcualichsu',
    defaultOgImageRel: 'anh-nen.jpg',
    defaultOgImageWidth: '1020',
    defaultOgImageHeight: '707',
    defaultOgImageAlt: 'Dấu Chân Lịch Sử — Đại Việt Hùng Ca: Không gian di sản và hào khí bốn ngàn năm văn hiến Việt Nam',
    logoRel: 'assets/icons/icon-512.png',
    logoWidth: 512,
    logoHeight: 512,
    faviconSvgRel: 'assets/icons/icon.svg',
    faviconPngRel: 'assets/icons/icon-192.png',
    manifestRel: 'manifest.json',
    jsonLdScriptId: 'dcls-schema-jsonld',
    orgDescription:
      'Không gian giáo dục lịch sử Việt Nam trực quan: khảo cứu bảo tàng cổ vật 3D, ôn luyện khảo thí THPT chuẩn Bộ GD&ĐT, mô phỏng sa bàn chiến thuật và diễn đàn học thuật Đại Việt.',
    websiteDescription:
      'Nền tảng học tập, ôn luyện 47+ bộ đề thi trắc nghiệm, bảo tàng cổ vật 3D và trải nghiệm sa bàn lịch sử Việt Nam bốn ngàn năm văn hiến.'
  });

  /**
   * Danh mục siêu dữ liệu chuẩn xác theo đúng nội dung hiển thị thực tế của từng trang
   * (Tuân thủ nguyên tắc Zero-Hallucination & Google Search / Schema.org Guidelines)
   */
  const PAGE_CATALOG = Object.freeze({
    'index': Object.freeze({
      canonicalPath: 'index.html',
      breadcrumbName: 'Cổng Vào Di Sản',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Dấu Chân Lịch Sử — Hành Trình Bốn Ngàn Năm | Đại Việt Hùng Ca',
      description:
        'Khởi đầu hành trình khám phá bốn ngàn năm văn hiến Việt Nam cùng Dấu Chân Lịch Sử — Đại Việt Hùng Ca: bảo tàng 3D, khảo thí THPT và sa bàn chiến thuật.'
    }),
    'trang-chinh': Object.freeze({
      canonicalPath: 'trang-chinh.html',
      breadcrumbName: 'Sảnh Chính Di Sản',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Dấu Chân Lịch Sử — Sảnh Chính | Đại Việt Hùng Ca',
      description:
        'Sảnh Chính Dấu Chân Lịch Sử — Đại Việt Hùng Ca: dòng thời gian 6 thời kỳ dựng nước và giữ nước, bản đồ di tích quốc gia, bảo tàng cổ vật 3D và tủ sách tư liệu.'
    }),
    'dang-nhap': Object.freeze({
      canonicalPath: 'dang-nhap.html',
      breadcrumbName: 'Báo Danh Nhập Ngũ',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Đại Việt Hùng Ca — Báo Danh Nhập Ngũ | Dấu Chân Lịch Sử',
      description:
        'Đăng nhập và đăng ký tài khoản Dấu Chân Lịch Sử — Đại Việt Hùng Ca để lưu trữ tiến độ ôn luyện đề thi, điểm uy danh và đồng bộ thành tích lịch sử.'
    }),
    'tang-thu-cac': Object.freeze({
      canonicalPath: 'tang-thu-cac.html',
      breadcrumbName: 'Tàng Thư Các',
      schemaPageType: 'CollectionPage',
      ogType: 'website',
      fallbackTitle: 'Tàng Thư Các — Kho Tàng Tri Thức Lịch Sử | Đại Việt Hùng Ca',
      description:
        'Tàng Thư Các — thư viện khảo cứu chuyên sâu, thẻ ghi nhớ Flashcard và hệ thống tư liệu lịch sử Việt Nam qua các triều đại thuộc Dấu Chân Lịch Sử.'
    }),
    'video-phat': Object.freeze({
      canonicalPath: 'video-phat.html',
      breadcrumbName: 'Phim Tư Liệu Lịch Sử',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Phát Video Tư Liệu — Dấu Chân Lịch Sử | Đại Việt Hùng Ca',
      description:
        'Không gian trình chiếu video tư liệu và thước phim tái hiện các mốc son hào hùng trong lịch sử dân tộc Việt Nam trên Dấu Chân Lịch Sử.'
    }),
    'thao-truong': Object.freeze({
      canonicalPath: 'thao-truong.html',
      breadcrumbName: 'Thao Trường Khảo Thí',
      schemaPageType: 'CollectionPage',
      ogType: 'website',
      fallbackTitle: 'Thao Trường Khảo Thí Lịch Sử THPT — Dấu Chân Lịch Sử',
      description:
        'Thao Trường Khảo Thí Lịch Sử lớp 10, 11, 12 chuẩn cấu trúc Bộ GD&ĐT: hơn 47 bộ đề trắc nghiệm ABCD & Đúng/Sai, sổ tay câu sai, thống kê năng lực và đấu trí.'
    }),
    'sanh-game': Object.freeze({
      canonicalPath: 'sanh-game.html',
      breadcrumbName: 'Sảnh Chiến Dịch Lịch Sử',
      schemaPageType: 'CollectionPage',
      ogType: 'website',
      fallbackTitle: 'Sảnh Chiến Dịch & Sa Bàn Chiến Thuật | Dấu Chân Lịch Sử',
      description:
        'Sảnh lựa chọn chiến dịch lịch sử tương tác: trải nghiệm phòng tuyến sông Như Nguyệt, thủy chiến Bạch Đằng và các trận đánh giữ nước tiêu biểu của Đại Việt.'
    }),
    'sa-ban': Object.freeze({
      canonicalPath: 'sa-ban.html',
      breadcrumbName: 'Sa Bàn Chiến Thuật',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Sa Bàn Chiến Thuật — Dấu Chân Lịch Sử | Đại Việt Hùng Ca',
      description:
        'Mô phỏng sa bàn chiến thuật lịch sử Việt Nam trực quan: điều phối binh chủng, nắm bắt địa hình sông núi và tái hiện nghệ thuật quân sự Đại Việt.'
    }),
    'sa-ban-nhu-nguyet': Object.freeze({
      canonicalPath: 'sa-ban-nhu-nguyet.html',
      breadcrumbName: 'Phòng Tuyến Như Nguyệt',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Sa Bàn Phòng Tuyến Như Nguyệt (1077) | Dấu Chân Lịch Sử',
      description:
        'Tái hiện chiến dịch phòng tuyến sông Như Nguyệt năm 1077 thời Lý và hào khí Nam Quốc Sơn Hà qua sa bàn chiến thuật tương tác trên Dấu Chân Lịch Sử.'
    }),
    'tran-do-nhap-vai': Object.freeze({
      canonicalPath: 'tran-do-nhap-vai.html',
      breadcrumbName: 'Trận Đồ Nhập Vai Bạch Đằng 938',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Trận Đồ Nhập Vai — Đại Thắng Bạch Đằng 938 | Dấu Chân Lịch Sử',
      description:
        'Trải nghiệm trận đồ nhập vai 3 hồi Đại thắng Bạch Đằng năm 938 của Đức Vương Ngô Quyền: chuẩn bị doanh trại, bày trận cọc ngầm lợi dụng thủy triều và ca khúc khải hoàn.'
    }),
    'sa-ban-3d': Object.freeze({
      canonicalPath: 'sa-ban-3d.html',
      breadcrumbName: 'Sa Bàn 3D Bạch Đằng Giang',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Sa Bàn 3D Bạch Đằng Giang (938) | Dấu Chân Lịch Sử',
      description:
        'Không gian sa bàn 3D WebGL tái hiện địa hình cửa sông Bạch Đằng năm 938, nhịp thủy triều lên xuống và thế trận cọc gỗ lim phá tan quân Nam Hán.'
    }),
    'game-bach-dang-938': Object.freeze({
      canonicalPath: 'game-bach-dang-938/',
      breadcrumbName: 'Bạch Đằng 938 — Chiến Dịch Nhập Vai 3D',
      schemaPageType: 'WebPage',
      ogType: 'website',
      fallbackTitle: 'Bạch Đằng 938 — Chiến Dịch Nhập Vai 3D | Dấu Chân Lịch Sử',
      description:
        'Chiến dịch nhập vai 3D Bạch Đằng 938 trên Dấu Chân Lịch Sử — Đại Việt Hùng Ca: phối hợp thủy quân, cung thủ, công binh và quân nhu bảo vệ dòng sông lịch sử.'
    }),
    'quan-anh-hoi': Object.freeze({
      canonicalPath: 'quan-anh-hoi.html',
      breadcrumbName: 'Quần Anh Hội',
      schemaPageType: 'CollectionPage',
      ogType: 'website',
      fallbackTitle: 'Quần Anh Hội — Diễn Đàn Đàm Luận Lịch Sử Đại Việt',
      description:
        'Quần Anh Hội — diễn đàn học thuật và đàm luận lịch sử Đại Việt: chia sẻ chuyên đề, trao đổi kinh nghiệm ôn thi, bảng xếp hạng uy danh và kết nối người yêu sử Việt.'
    })
  });

  // Bắt giữ thẻ <script> hiện hành ở pha đồng bộ để tính toán basePath chuẩn xác
  const currentScriptEl = document.currentScript || timTheScriptHienHanh();
  let lastReport = null;

  function timTheScriptHienHanh() {
    const scripts = document.querySelectorAll('script[src]');
    for (let i = scripts.length - 1; i >= 0; i -= 1) {
      const rawSrc = scripts[i].getAttribute('src') || '';
      if (/(?:^|[\\/])seo-brand-meta\.js(?:[?#]|$)/i.test(rawSrc)) {
        return scripts[i];
      }
    }
    return null;
  }

  // ==========================================================================
  // 2. PHÂN GIẢI ĐƯỜNG DẪN CƠ SỞ & ĐỊNH DANH TRANG HIỆN HÀNH [T1010]
  // ==========================================================================

  /**
   * Xác định tiền tố tương đối tới thư mục gốc kho mã nguồn (`./`, `../`, `../../`)
   */
  function xacDinhBasePath() {
    if (window.DclsEnterpriseCore && typeof window.DclsEnterpriseCore.getBasePath === 'function') {
      const fromCore = window.DclsEnterpriseCore.getBasePath();
      if (fromCore) {
        return damBaoDauGachCheoCuoi(fromCore);
      }
    }

    const rootEl = document.documentElement;
    if (rootEl) {
      const attrBase = rootEl.getAttribute('data-dcls-base-path');
      if (attrBase) {
        return damBaoDauGachCheoCuoi(attrBase);
      }
    }

    if (typeof window.DCLS_BASE_PATH === 'string' && window.DCLS_BASE_PATH.trim()) {
      return damBaoDauGachCheoCuoi(window.DCLS_BASE_PATH.trim());
    }

    if (currentScriptEl) {
      const rawSrc = (currentScriptEl.getAttribute('src') || '').trim().replace(/\\/g, '/').split(/[?#]/)[0];
      const marker = 'ui-system/seo-brand-meta.js';
      const idx = rawSrc.toLowerCase().lastIndexOf(marker);
      if (idx !== -1) {
        const prefix = rawSrc.slice(0, idx);
        if (!prefix || prefix === './') {
          return './';
        }
        return damBaoDauGachCheoCuoi(prefix);
      }
    }

    const pathname = String((window.location && window.location.pathname) || '').replace(/\\/g, '/');
    if (/\/game-bach-dang-938\/(?:tests|docs|src|styles)\//i.test(pathname)) {
      return '../../';
    }
    if (/\/(?:game-bach-dang-938|ui-pages|tests|docs)\/(?:[^/]*\.html?)?$/i.test(pathname)) {
      return '../';
    }

    return './';
  }

  function damBaoDauGachCheoCuoi(pathStr) {
    const clean = String(pathStr || './').replace(/\\/g, '/');
    return clean.endsWith('/') ? clean : clean + '/';
  }

  /**
   * Nối đường dẫn tài nguyên tương đối từ gốc dự án (`assets/icons/icon.svg`, `manifest.json`)
   */
  function phanGiaiDuongDanTuongDoi(relativeAsset, basePath) {
    const clean = String(relativeAsset || '').replace(/^(?:\.\/)+/, '').replace(/^\/+/, '');
    if (!clean) {
      return basePath;
    }
    if (/^(?:https?:|data:|blob:)/i.test(clean)) {
      return clean;
    }
    if (basePath === './') {
      return clean;
    }
    return basePath + clean;
  }

  /**
   * Nhận diện mã định danh trang (`slug`) từ URL thực tế hoặc thuộc tính `data-dcls-page`
   */
  function nhanDienTrangHienTai() {
    const pathname = String((window.location && window.location.pathname) || '')
      .replace(/\\/g, '/')
      .toLowerCase();

    if (pathname.indexOf('/game-bach-dang-938') !== -1) {
      return 'game-bach-dang-938';
    }

    const rootEl = document.documentElement;
    const explicitSlug = rootEl ? (rootEl.getAttribute('data-dcls-page') || '').trim().toLowerCase() : '';
    if (explicitSlug && PAGE_CATALOG[explicitSlug]) {
      return explicitSlug;
    }

    const htmlMatch = pathname.match(/\/([a-z0-9-]+)\.html?$/i) || pathname.match(/^([a-z0-9-]+)\.html?$/i);
    if (htmlMatch && htmlMatch[1]) {
      const candidate = htmlMatch[1].toLowerCase();
      if (candidate === 'index' && pathname.indexOf('game-bach-dang-938') !== -1) {
        return 'game-bach-dang-938';
      }
      return candidate;
    }

    if (pathname.endsWith('/') || pathname === '') {
      return 'index';
    }

    return explicitSlug || 'trang-chinh';
  }

  /**
   * Tính toán cặp URL gốc trang web (`siteRootUrl`) và URL chính tắc của trang hiện tại (`canonicalUrl`).
   * Đảm bảo không bao giờ rò rỉ đường dẫn ổ đĩa cục bộ `file://` vào OpenGraph / Schema.org JSON-LD.
   */
  function xacDinhCapUrlChinhTac(slug, pageMeta, basePath) {
    let configuredOrigin = '';
    if (typeof window.DCLS_CANONICAL_ORIGIN === 'string' && /^https?:\/\//i.test(window.DCLS_CANONICAL_ORIGIN.trim())) {
      configuredOrigin = damBaoDauGachCheoCuoi(window.DCLS_CANONICAL_ORIGIN.trim());
    } else {
      const originMeta = document.querySelector('meta[name="dcls-canonical-origin"][content]');
      if (originMeta) {
        const metaVal = (originMeta.getAttribute('content') || '').trim();
        if (/^https?:\/\//i.test(metaVal)) {
          configuredOrigin = damBaoDauGachCheoCuoi(metaVal);
        }
      }
    }

    const loc = window.location;
    const protocol = loc && loc.protocol ? loc.protocol.toLowerCase() : '';
    const hostname = loc && loc.hostname ? loc.hostname.toLowerCase() : '';
    const isLocalHost =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '[::1]' ||
      hostname.endsWith('.local');
    const isPublicHttp = (protocol === 'https:' || protocol === 'http:') && Boolean(hostname) && !isLocalHost;

    if (isPublicHttp && !configuredOrigin) {
      try {
        const rootUrlObj = new URL(basePath, loc.href);
        const siteRootUrl = damBaoDauGachCheoCuoi(rootUrlObj.href.split(/[?#]/)[0]);

        const pageUrlObj = new URL(loc.href);
        pageUrlObj.hash = '';
        // Loại bỏ các tham số truy vấn tạm thời gây trùng lặp chỉ mục SEO
        const ephemeralParams = [
          'dcls_theme',
          'theme',
          'utm_source',
          'utm_medium',
          'utm_campaign',
          'utm_term',
          'utm_content',
          'fbclid',
          'gclid'
        ];
        for (let i = 0; i < ephemeralParams.length; i += 1) {
          pageUrlObj.searchParams.delete(ephemeralParams[i]);
        }

        return {
          siteRootUrl: siteRootUrl,
          canonicalUrl: pageUrlObj.href,
          isLiveOrigin: true
        };
      } catch (_) {
        // Rơi về origin mặc định nếu trình duyệt hạn chế URL constructor
      }
    }

    const fallbackRoot = configuredOrigin || BRAND_CONSTANTS.defaultOrigin;
    const relCanonicalPath = (pageMeta && pageMeta.canonicalPath)
      ? pageMeta.canonicalPath
      : (slug === 'index' ? '' : slug + '.html');
    const cleanRel = relCanonicalPath === 'index.html' ? '' : relCanonicalPath.replace(/^\/+/, '');

    return {
      siteRootUrl: fallbackRoot,
      canonicalUrl: fallbackRoot + cleanRel,
      isLiveOrigin: false
    };
  }

  // ==========================================================================
  // 3. TIỆN ÍCH THAO TÁC THẺ <HEAD> AN TOÀN & KHÔNG TRÙNG LẶP
  // ==========================================================================

  function layPhanTuHead() {
    return document.head || document.getElementsByTagName('head')[0] || document.documentElement;
  }

  function chenDauHeadSauCharsetViewport(node) {
    const head = layPhanTuHead();
    if (!head || !node) {
      return;
    }
    const anchor =
      head.querySelector('meta[name="viewport"]') ||
      head.querySelector('meta[charset]') ||
      head.querySelector('meta[http-equiv="Content-Type"]');

    if (anchor && anchor.parentNode === head) {
      if (anchor.nextSibling) {
        head.insertBefore(node, anchor.nextSibling);
      } else {
        head.appendChild(node);
      }
    } else if (head.firstChild) {
      head.insertBefore(node, head.firstChild);
    } else {
      head.appendChild(node);
    }
  }

  function damBaoTheMetaName(name, fallbackContent, options) {
    const opts = options || {};
    const head = layPhanTuHead();
    if (!head) {
      return null;
    }

    let meta = head.querySelector('meta[name="' + name + '"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', name);
      meta.setAttribute('content', fallbackContent);
      meta.setAttribute('data-dcls-seo', opts.tagMarker || 'meta-name');
      if (opts.insertEarly) {
        chenDauHeadSauCharsetViewport(meta);
      } else {
        head.appendChild(meta);
      }
      return { element: meta, action: 'created' };
    }

    const currentVal = (meta.getAttribute('content') || '').trim();
    if (opts.forceValue || !currentVal) {
      if (currentVal !== fallbackContent) {
        meta.setAttribute('content', fallbackContent);
        meta.setAttribute('data-dcls-seo-updated', 'true');
        return { element: meta, action: 'normalized' };
      }
    }
    return { element: meta, action: 'preserved' };
  }

  function damBaoTheMetaProperty(property, fallbackContent, options) {
    const opts = options || {};
    const head = layPhanTuHead();
    if (!head) {
      return null;
    }

    // Kiểm tra cả property="og:..." chuẩn và name="og:..." di sản nếu có
    let meta =
      head.querySelector('meta[property="' + property + '"]') ||
      head.querySelector('meta[name="' + property + '"]');

    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('property', property);
      meta.setAttribute('content', fallbackContent);
      meta.setAttribute('data-dcls-seo', opts.tagMarker || 'open-graph');
      head.appendChild(meta);
      return { element: meta, action: 'created' };
    }

    // Chuẩn hóa thuộc tính `property` theo đúng đặc tả OpenGraph Protocol
    if (!meta.hasAttribute('property')) {
      meta.setAttribute('property', property);
      meta.removeAttribute('name');
    }

    const currentVal = (meta.getAttribute('content') || '').trim();
    if (opts.forceValue || !currentVal || (typeof opts.shouldNormalize === 'function' && opts.shouldNormalize(currentVal))) {
      if (currentVal !== fallbackContent) {
        meta.setAttribute('content', fallbackContent);
        meta.setAttribute('data-dcls-seo-updated', 'true');
        return { element: meta, action: 'normalized' };
      }
    }
    return { element: meta, action: 'preserved' };
  }

  // ==========================================================================
  // 4. CHUẨN HÓA COLOR-SCHEME & THEME-COLOR ĐỒNG BỘ 2 CHẾ ĐỘ [T1011–T1012]
  // ==========================================================================

  function dangOCheDoTrucThu() {
    try {
      if (typeof window.getDclsTheme === 'function') {
        const t = window.getDclsTheme();
        return t === 'truc-thu' || t === 'light';
      }
      const rootTheme = document.documentElement
        ? (document.documentElement.getAttribute('data-theme') || '').toLowerCase()
        : '';
      if (rootTheme === 'truc-thu' || rootTheme === 'light') {
        return true;
      }
      if (document.body && document.body.classList.contains('theme-truc-thu')) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  /**
   * Chuẩn hóa `<meta name="color-scheme" content="dark light">` & `<meta name="theme-color">`.
   * Ghi chú kỹ thuật (Modern Web Guidance `dark-mode` & `dark-mode-toggle`):
   *   - Thẻ `<meta name="color-scheme" content="dark light">` khai báo sớm với trình duyệt rằng
   *     tài liệu hỗ trợ đầy đủ cả hai chế độ Tối (ưu tiên mặc định) và Sáng, ngăn nháy nền trắng.
   *   - Trạng thái chủ đề thực tế đang hiển thị được quyết định bởi thuộc tính CSS `color-scheme`
   *     trên `:root[data-theme="dark"]` / `:root[data-theme="truc-thu"]` trong `tokens.css`.
   */
  function dongBoColorSchemeVaThemeColor(options) {
    const opts = options || {};
    const head = layPhanTuHead();
    if (!head) {
      return { colorScheme: null, themeColor: null };
    }

    // 1. Đảm bảo <html lang="vi"> luôn hiện diện cho trình đọc màn hình & công cụ tìm kiếm
    const rootEl = document.documentElement;
    if (rootEl && !(rootEl.getAttribute('lang') || '').trim()) {
      rootEl.setAttribute('lang', BRAND_CONSTANTS.langHtml);
    }

    // 2. Bổ sung / chuẩn hóa <meta name="color-scheme" content="dark light">
    let csMeta = head.querySelector('meta[name="color-scheme"]');
    let csAction = 'preserved';
    if (!csMeta) {
      csMeta = document.createElement('meta');
      csMeta.setAttribute('name', 'color-scheme');
      csMeta.setAttribute('content', BRAND_CONSTANTS.supportedColorSchemes);
      csMeta.setAttribute('data-dcls-seo', 'color-scheme');
      chenDauHeadSauCharsetViewport(csMeta);
      csAction = 'created';
    } else {
      const rawScheme = (csMeta.getAttribute('content') || '').trim().toLowerCase();
      const hasDark = /\bdark\b/.test(rawScheme);
      const hasLight = /\blight\b/.test(rawScheme);
      if (!hasDark || !hasLight || rawScheme !== BRAND_CONSTANTS.supportedColorSchemes) {
        csMeta.setAttribute('content', BRAND_CONSTANTS.supportedColorSchemes);
        csMeta.setAttribute('data-dcls-seo-updated', 'color-scheme');
        csAction = 'normalized';
      }
    }

    // 3. Bổ sung / đồng bộ <meta name="theme-color"> theo Sơn Mài Hoàng Kim / Trúc Thư Giấy Điệp
    const isLight = dangOCheDoTrucThu();
    const targetThemeHex = isLight ? BRAND_CONSTANTS.themeColorLight : BRAND_CONSTANTS.themeColorDark;
    let tcMeta = head.querySelector('meta[name="theme-color"]');
    let tcAction = 'preserved';

    if (!tcMeta) {
      tcMeta = document.createElement('meta');
      tcMeta.setAttribute('name', 'theme-color');
      tcMeta.setAttribute('content', targetThemeHex);
      tcMeta.setAttribute('data-dcls-seo', 'theme-color');
      chenDauHeadSauCharsetViewport(tcMeta);
      tcAction = 'created';
    } else if (opts.onThemeEvent || !(tcMeta.getAttribute('content') || '').trim()) {
      tcMeta.setAttribute('content', targetThemeHex);
      tcAction = 'synced';
    }

    return {
      colorScheme: csAction,
      themeColor: tcAction,
      activeTheme: isLight ? 'truc-thu' : 'dark'
    };
  }

  // ==========================================================================
  // 5. CHUẨN HÓA FAVICON ĐÔNG SƠN & MANIFEST (KHẮC PHỤC `data:,`) [T1013–T1014]
  // ==========================================================================

  /**
   * Kiểm tra xem `href` của `<link rel="icon">` có phải là giá trị rỗng/tạm (`data:,`) hay không
   */
  function laDuongDanIconTamHoacRong(rawHref) {
    if (!rawHref) {
      return true;
    }
    const trimmed = String(rawHref).trim();
    if (!trimmed || trimmed === '#' || trimmed.toLowerCase() === 'about:blank') {
      return true;
    }
    // Bắt chính xác `data:,`, `data:image/x-icon;,`, `data:;base64,` mà không chạm tới SVG data-URI thật
    if (/^data:[^,]*,\s*$/i.test(trimmed)) {
      return true;
    }
    return false;
  }

  function cungMotTaiNguyen(hrefA, hrefB) {
    if (!hrefA || !hrefB) {
      return false;
    }
    if (hrefA === hrefB) {
      return true;
    }
    try {
      const base = (window.location && window.location.href) ? window.location.href : BRAND_CONSTANTS.defaultOrigin;
      return new URL(hrefA, base).href === new URL(hrefB, base).href;
    } catch (_) {
      return hrefA.replace(/^\.\//, '') === hrefB.replace(/^\.\//, '');
    }
  }

  function chuanHoaFaviconVaManifest(basePath) {
    const head = layPhanTuHead();
    if (!head) {
      return { upgradedPlaceholders: 0, addedLinks: 0 };
    }

    const svgHref = phanGiaiDuongDanTuongDoi(BRAND_CONSTANTS.faviconSvgRel, basePath);
    const pngHref = phanGiaiDuongDanTuongDoi(BRAND_CONSTANTS.faviconPngRel, basePath);
    const manifestHref = phanGiaiDuongDanTuongDoi(BRAND_CONSTANTS.manifestRel, basePath);

    let upgradedPlaceholders = 0;
    let addedLinks = 0;
    let hasValidSvgIcon = false;
    let hasValidRasterIcon = false;

    const existingLinks = Array.prototype.slice.call(head.querySelectorAll('link[rel]'));
    for (let i = 0; i < existingLinks.length; i += 1) {
      const link = existingLinks[i];
      const relTokens = (link.getAttribute('rel') || '').toLowerCase().trim().split(/\s+/);
      const isIconRel = relTokens.indexOf('icon') !== -1 && relTokens.indexOf('apple-touch-icon') === -1;
      if (!isIconRel) {
        continue;
      }

      const rawHref = (link.getAttribute('href') || '').trim();
      if (laDuongDanIconTamHoacRong(rawHref)) {
        // Nâng cấp trực tiếp thẻ tạm (vd: <link rel="icon" href="data:,"> trên game-bach-dang-938)
        if (!hasValidSvgIcon) {
          link.setAttribute('rel', 'icon');
          link.setAttribute('type', 'image/svg+xml');
          link.setAttribute('sizes', 'any');
          link.setAttribute('href', svgHref);
          link.setAttribute('data-dcls-seo', 'favicon-upgraded-from-placeholder');
          hasValidSvgIcon = true;
          upgradedPlaceholders += 1;
        } else {
          link.parentNode.removeChild(link);
        }
        continue;
      }

      const typeAttr = (link.getAttribute('type') || '').toLowerCase();
      if (typeAttr === 'image/svg+xml' || /\.svg(?:[?#]|$)/i.test(rawHref) || cungMotTaiNguyen(rawHref, svgHref)) {
        hasValidSvgIcon = true;
      } else {
        hasValidRasterIcon = true;
      }
    }

    // Bổ sung biểu trưng Vector Trống Đồng Đông Sơn (nét ở mọi mật độ điểm ảnh)
    if (!hasValidSvgIcon) {
      const svgLink = document.createElement('link');
      svgLink.setAttribute('rel', 'icon');
      svgLink.setAttribute('type', 'image/svg+xml');
      svgLink.setAttribute('sizes', 'any');
      svgLink.setAttribute('href', svgHref);
      svgLink.setAttribute('data-dcls-seo', 'favicon-svg');
      head.appendChild(svgLink);
      addedLinks += 1;
    }

    // Bổ sung biểu trưng PNG 192x192 dự phòng tương thích trình duyệt di động / bookmark
    if (!hasValidRasterIcon) {
      const pngLink = document.createElement('link');
      pngLink.setAttribute('rel', 'icon');
      pngLink.setAttribute('type', 'image/png');
      pngLink.setAttribute('sizes', '192x192');
      pngLink.setAttribute('href', pngHref);
      pngLink.setAttribute('data-dcls-seo', 'favicon-png');
      head.appendChild(pngLink);
      addedLinks += 1;
    }

    // Đảm bảo Apple Touch Icon cho iOS / iPadOS Home Screen
    const appleIcon = head.querySelector('link[rel="apple-touch-icon"]');
    if (!appleIcon) {
      const appleLink = document.createElement('link');
      appleLink.setAttribute('rel', 'apple-touch-icon');
      appleLink.setAttribute('sizes', '192x192');
      appleLink.setAttribute('href', pngHref);
      appleLink.setAttribute('data-dcls-seo', 'apple-touch-icon');
      head.appendChild(appleLink);
      addedLinks += 1;
    } else if (laDuongDanIconTamHoacRong(appleIcon.getAttribute('href'))) {
      appleIcon.setAttribute('href', pngHref);
      appleIcon.setAttribute('sizes', '192x192');
      upgradedPlaceholders += 1;
    }

    // Đảm bảo liên kết Web App Manifest trên giao thức HTTP/HTTPS (tránh lỗi CORS trên file://)
    const protocol = (window.location && window.location.protocol) ? window.location.protocol.toLowerCase() : '';
    if ((protocol === 'https:' || protocol === 'http:') && !head.querySelector('link[rel="manifest"]')) {
      const manifestLink = document.createElement('link');
      manifestLink.setAttribute('rel', 'manifest');
      manifestLink.setAttribute('href', manifestHref);
      manifestLink.setAttribute('data-dcls-seo', 'manifest');
      head.appendChild(manifestLink);
      addedLinks += 1;
    }

    return {
      upgradedPlaceholders: upgradedPlaceholders,
      addedLinks: addedLinks,
      svgHref: svgHref,
      pngHref: pngHref
    };
  }

  // ==========================================================================
  // 6. CHUẨN HÓA OPENGRAPH, TWITTER CARD & ON-PAGE META [T1015–T1017]
  // ==========================================================================

  function rutTrichMoTaTuDomNeuCan() {
    const selectors = [
      'main p',
      '.hero-subtitle',
      '.welcome-banner__desc',
      '.forum-hero__desc',
      '.bd938-intro p'
    ];
    for (let i = 0; i < selectors.length; i += 1) {
      const el = document.querySelector(selectors[i]);
      if (el && el.textContent) {
        const cleaned = el.textContent.replace(/\s+/g, ' ').trim();
        if (cleaned.length >= 40) {
          return cleaned.length > 165 ? cleaned.slice(0, 162).trim() + '…' : cleaned;
        }
      }
    }
    return BRAND_CONSTANTS.websiteDescription;
  }

  function xacDinhThongTinTrangDayDu(slug, basePath) {
    const pageMeta = PAGE_CATALOG[slug] || null;
    const urls = xacDinhCapUrlChinhTac(slug, pageMeta, basePath);

    // Tiêu đề trang thực tế (bảo toàn 100% <title> sẵn có, chỉ dùng fallback nếu rỗng)
    const rawDocTitle = (document.title || '').replace(/\s+/g, ' ').trim();
    const fallbackTitle = (pageMeta && pageMeta.fallbackTitle)
      ? pageMeta.fallbackTitle
      : BRAND_CONSTANTS.siteName;
    const effectiveTitle = rawDocTitle || fallbackTitle;
    if (!rawDocTitle && document.head) {
      document.title = effectiveTitle;
    }

    // Mô tả trang thực tế
    const existingDescEl = document.querySelector('meta[name="description"]');
    const existingDesc = existingDescEl ? (existingDescEl.getAttribute('content') || '').replace(/\s+/g, ' ').trim() : '';
    const effectiveDescription =
      existingDesc ||
      (pageMeta && pageMeta.description) ||
      rutTrichMoTaTuDomNeuCan();

    const ogType = (pageMeta && pageMeta.ogType) || 'website';
    const schemaPageType = (pageMeta && pageMeta.schemaPageType) || 'WebPage';
    const breadcrumbName = (pageMeta && pageMeta.breadcrumbName) || effectiveTitle.split(/[—|•-]/)[0].trim() || BRAND_CONSTANTS.siteName;
    const defaultOgImageUrl = urls.siteRootUrl + BRAND_CONSTANTS.defaultOgImageRel;

    return {
      slug: slug,
      title: effectiveTitle,
      description: effectiveDescription,
      ogType: ogType,
      schemaPageType: schemaPageType,
      breadcrumbName: breadcrumbName,
      siteRootUrl: urls.siteRootUrl,
      canonicalUrl: urls.canonicalUrl,
      ogImageUrl: defaultOgImageUrl,
      ogImageAlt: BRAND_CONSTANTS.defaultOgImageAlt,
      logoUrl: urls.siteRootUrl + BRAND_CONSTANTS.logoRel
    };
  }

  function chuanHoaOpenGraphVaMetaTrang(profile, options) {
    const opts = options || {};
    const head = layPhanTuHead();
    if (!head) {
      return;
    }

    // 1. Meta Description & Định danh ứng dụng
    damBaoTheMetaName('description', profile.description, { tagMarker: 'description' });
    damBaoTheMetaName('application-name', BRAND_CONSTANTS.siteName, { tagMarker: 'brand-identity' });
    damBaoTheMetaName('apple-mobile-web-app-title', BRAND_CONSTANTS.shortName, { tagMarker: 'brand-identity' });
    damBaoTheMetaName('robots', 'index, follow, max-image-preview:large, max-snippet:-1', { tagMarker: 'robots' });

    // 2. Canonical Link
    let canonicalEl = head.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      canonicalEl.setAttribute('href', profile.canonicalUrl);
      canonicalEl.setAttribute('data-dcls-seo', 'canonical');
      head.appendChild(canonicalEl);
    } else if (!(canonicalEl.getAttribute('href') || '').trim()) {
      canonicalEl.setAttribute('href', profile.canonicalUrl);
    }

    // 3. OpenGraph chuẩn bắt buộc (og:site_name, og:locale="vi_VN", og:type, og:title, og:description, og:url, og:image)
    damBaoTheMetaProperty('og:site_name', BRAND_CONSTANTS.siteName, {
      tagMarker: 'open-graph'
    });
    damBaoTheMetaProperty('og:locale', BRAND_CONSTANTS.localeOg, {
      tagMarker: 'open-graph',
      shouldNormalize: function (val) {
        const lower = val.toLowerCase();
        return lower === 'vi' || lower === 'vi-vn';
      }
    });
    damBaoTheMetaProperty('og:type', profile.ogType, {
      tagMarker: 'open-graph'
    });

    const ogTitleRes = damBaoTheMetaProperty('og:title', profile.title, {
      tagMarker: 'open-graph',
      forceValue: Boolean(opts.refreshDynamicTitle && head.querySelector('meta[property="og:title"][data-dcls-seo]'))
    });
    const ogDescRes = damBaoTheMetaProperty('og:description', profile.description, {
      tagMarker: 'open-graph',
      forceValue: Boolean(opts.refreshDynamicTitle && head.querySelector('meta[property="og:description"][data-dcls-seo]'))
    });
    damBaoTheMetaProperty('og:url', profile.canonicalUrl, {
      tagMarker: 'open-graph'
    });

    const ogImgRes = damBaoTheMetaProperty('og:image', profile.ogImageUrl, {
      tagMarker: 'open-graph'
    });
    const activeOgImgUrl = ogImgRes && ogImgRes.element
      ? (ogImgRes.element.getAttribute('content') || '').trim()
      : profile.ogImageUrl;

    damBaoTheMetaProperty('og:image:alt', profile.ogImageAlt, {
      tagMarker: 'open-graph'
    });
    if (activeOgImgUrl === profile.ogImageUrl) {
      damBaoTheMetaProperty('og:image:width', BRAND_CONSTANTS.defaultOgImageWidth, {
        tagMarker: 'open-graph'
      });
      damBaoTheMetaProperty('og:image:height', BRAND_CONSTANTS.defaultOgImageHeight, {
        tagMarker: 'open-graph'
      });
    }

    // 4. Twitter / Social Preview Card đồng bộ với OpenGraph
    const resolvedOgTitle = ogTitleRes && ogTitleRes.element
      ? (ogTitleRes.element.getAttribute('content') || profile.title)
      : profile.title;
    const resolvedOgDesc = ogDescRes && ogDescRes.element
      ? (ogDescRes.element.getAttribute('content') || profile.description)
      : profile.description;

    damBaoTheMetaName('twitter:card', 'summary_large_image', { tagMarker: 'twitter-card' });
    damBaoTheMetaName('twitter:title', resolvedOgTitle, {
      tagMarker: 'twitter-card',
      forceValue: Boolean(opts.refreshDynamicTitle && head.querySelector('meta[name="twitter:title"][data-dcls-seo]'))
    });
    damBaoTheMetaName('twitter:description', resolvedOgDesc, {
      tagMarker: 'twitter-card',
      forceValue: Boolean(opts.refreshDynamicTitle && head.querySelector('meta[name="twitter:description"][data-dcls-seo]'))
    });
    damBaoTheMetaName('twitter:image', activeOgImgUrl, { tagMarker: 'twitter-card' });
    damBaoTheMetaName('twitter:image:alt', profile.ogImageAlt, { tagMarker: 'twitter-card' });
  }

  // ==========================================================================
  // 7. TIÊM DỮ LIỆU CÓ CẤU TRÚC SCHEMA.ORG JSON-LD [T1018–T1019]
  // ==========================================================================

  /**
   * Quét các thẻ `<script type="application/ld+json">` bên thứ ba sẵn có trên trang
   * để tránh phát sinh thực thể `EducationalOrganization` hoặc `WebSite` trùng lặp.
   */
  function phanTichJsonLdSanCoTrenTrang() {
    const foundTypes = new Set();
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');

    function thuThapType(node) {
      if (!node || typeof node !== 'object') {
        return;
      }
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i += 1) {
          thuThapType(node[i]);
        }
        return;
      }
      const rawType = node['@type'];
      if (typeof rawType === 'string') {
        foundTypes.add(rawType);
      } else if (Array.isArray(rawType)) {
        for (let j = 0; j < rawType.length; j += 1) {
          if (typeof rawType[j] === 'string') {
            foundTypes.add(rawType[j]);
          }
        }
      }
      if (Array.isArray(node['@graph'])) {
        thuThapType(node['@graph']);
      }
    }

    for (let i = 0; i < scripts.length; i += 1) {
      if (scripts[i].id === BRAND_CONSTANTS.jsonLdScriptId) {
        continue;
      }
      const rawText = (scripts[i].textContent || '').trim();
      if (!rawText) {
        continue;
      }
      try {
        thuThapType(JSON.parse(rawText));
      } catch (_) {}
    }

    return foundTypes;
  }

  /**
   * Xây dựng đồ thị tri thức Schema.org (`@graph`) cho
   * `EducationalOrganization` & `WebSite` của "Dấu Chân Lịch Sử — Đại Việt Hùng Ca"
   */
  function taoDoThiSchemaOrg(profile) {
    const externalTypes = phanTichJsonLdSanCoTrenTrang();
    const orgId = profile.siteRootUrl + '#organization';
    const websiteId = profile.siteRootUrl + '#website';
    const logoId = profile.siteRootUrl + '#logo';
    const webpageId = profile.canonicalUrl + '#webpage';
    const breadcrumbId = profile.canonicalUrl + '#breadcrumb';

    const graph = [];

    // 1. Thực thể EducationalOrganization — Dấu Chân Lịch Sử — Đại Việt Hùng Ca
    if (!externalTypes.has('EducationalOrganization')) {
      graph.push({
        '@type': 'EducationalOrganization',
        '@id': orgId,
        name: BRAND_CONSTANTS.siteName,
        alternateName: Array.prototype.slice.call(BRAND_CONSTANTS.alternateNames),
        url: profile.siteRootUrl,
        description: BRAND_CONSTANTS.orgDescription,
        inLanguage: BRAND_CONSTANTS.langBcp47,
        logo: {
          '@type': 'ImageObject',
          '@id': logoId,
          url: profile.logoUrl,
          contentUrl: profile.logoUrl,
          width: BRAND_CONSTANTS.logoWidth,
          height: BRAND_CONSTANTS.logoHeight,
          caption: 'Biểu trưng Trống Đồng Đông Sơn — ' + BRAND_CONSTANTS.siteName
        },
        image: {
          '@type': 'ImageObject',
          url: profile.ogImageUrl,
          width: Number(BRAND_CONSTANTS.defaultOgImageWidth),
          height: Number(BRAND_CONSTANTS.defaultOgImageHeight)
        },
        knowsAbout: [
          'Lịch sử Việt Nam',
          'Văn hóa Đông Sơn',
          'Lịch sử Đại Việt',
          'Ôn thi tốt nghiệp THPT môn Lịch sử',
          'Di sản văn hóa Việt Nam'
        ],
        sameAs: [BRAND_CONSTANTS.repositoryUrl]
      });
    }

    // 2. Thực thể WebSite — Dấu Chân Lịch Sử — Đại Việt Hùng Ca
    if (!externalTypes.has('WebSite')) {
      graph.push({
        '@type': 'WebSite',
        '@id': websiteId,
        url: profile.siteRootUrl,
        name: BRAND_CONSTANTS.siteName,
        alternateName: 'Dấu Chân Lịch Sử — Hào Khí Ngàn Năm',
        description: BRAND_CONSTANTS.websiteDescription,
        inLanguage: BRAND_CONSTANTS.langBcp47,
        publisher: {
          '@id': orgId
        }
      });
    }

    // 3. Thực thể WebPage / CollectionPage mô tả chính xác trang hiện hành
    const isSubpage = profile.slug !== 'index' && profile.slug !== 'trang-chinh';
    const webPageNode = {
      '@type': profile.schemaPageType,
      '@id': webpageId,
      url: profile.canonicalUrl,
      name: profile.title,
      description: profile.description,
      inLanguage: BRAND_CONSTANTS.langBcp47,
      isPartOf: {
        '@id': websiteId
      },
      about: {
        '@id': orgId
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: profile.ogImageUrl
      }
    };

    if (isSubpage && !externalTypes.has('BreadcrumbList')) {
      webPageNode.breadcrumb = { '@id': breadcrumbId };
    }
    graph.push(webPageNode);

    // 4. Thực thể BreadcrumbList cho các phân khu con
    if (isSubpage && !externalTypes.has('BreadcrumbList')) {
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Sảnh Chính Di Sản',
            item: profile.siteRootUrl + 'trang-chinh.html'
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: profile.breadcrumbName,
            item: profile.canonicalUrl
          }
        ]
      });
    }

    return {
      '@context': 'https://schema.org',
      '@graph': graph
    };
  }

  function tiemSchemaOrgJsonLd(profile) {
    const head = layPhanTuHead();
    if (!head) {
      return null;
    }

    const payload = taoDoThiSchemaOrg(profile);
    // Thoát ký tự `</` thành `<\/` để ngăn ngắt thẻ </script> sớm và chống XSS tuyệt đối
    const serialized = JSON.stringify(payload, null, 2).replace(/<\//g, '<\\/');

    let scriptEl = document.getElementById(BRAND_CONSTANTS.jsonLdScriptId);
    let action = 'updated';
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.setAttribute('type', 'application/ld+json');
      scriptEl.setAttribute('id', BRAND_CONSTANTS.jsonLdScriptId);
      scriptEl.setAttribute('data-dcls-seo', 'schema-org');
      head.appendChild(scriptEl);
      action = 'created';
    }

    if (scriptEl.textContent !== serialized) {
      scriptEl.textContent = serialized;
    }

    return {
      action: action,
      entityCount: payload['@graph'].length,
      payload: payload
    };
  }

  // ==========================================================================
  // 8. ĐIỀU PHỐI ĐỒNG BỘ TỔNG THỂ & CÔNG BỐ API TOÀN CỤC
  // ==========================================================================

  function dongBoToanDienSeoBrand(options) {
    const opts = options || {};
    try {
      const basePath = xacDinhBasePath();
      const slug = nhanDienTrangHienTai();
      const schemeResult = dongBoColorSchemeVaThemeColor(opts);
      const iconResult = chuanHoaFaviconVaManifest(basePath);
      const profile = xacDinhThongTinTrangDayDu(slug, basePath);

      chuanHoaOpenGraphVaMetaTrang(profile, opts);
      const jsonLdResult = tiemSchemaOrgJsonLd(profile);

      if (document.documentElement) {
        document.documentElement.setAttribute('data-dcls-seo-ready', 'true');
      }

      lastReport = Object.freeze({
        agentId: 'A49',
        taskRange: 'T1009-T1029',
        slug: slug,
        basePath: basePath,
        canonicalUrl: profile.canonicalUrl,
        colorScheme: schemeResult.colorScheme,
        activeTheme: schemeResult.activeTheme,
        upgradedFaviconPlaceholders: iconResult.upgradedPlaceholders,
        addedIconLinks: iconResult.addedLinks,
        jsonLdEntities: jsonLdResult ? jsonLdResult.entityCount : 0
      });

      if (opts.emitEvent !== false) {
        try {
          window.dispatchEvent(new CustomEvent('dcls-seo-brand-ready', { detail: lastReport }));
        } catch (_) {}
      }

      return lastReport;
    } catch (err) {
      // Cô lập lỗi tuyệt đối để không bao giờ ảnh hưởng nghiệp vụ trang chủ thể
      if (typeof console !== 'undefined' && typeof console.warn === 'function') {
        console.warn('[DCLS SEO Brand Meta A49] Không thể hoàn tất đồng bộ:', err);
      }
      return null;
    }
  }

  /**
   * Trình kiểm định nhanh `<head>` phục vụ QA tự động (A50 / LEAD-05)
   */
  function kiemDinhNhanhHead() {
    const head = layPhanTuHead();
    const csMeta = head ? head.querySelector('meta[name="color-scheme"]') : null;
    const ogSite = head ? head.querySelector('meta[property="og:site_name"]') : null;
    const ogLocale = head ? head.querySelector('meta[property="og:locale"]') : null;
    const ogType = head ? head.querySelector('meta[property="og:type"]') : null;
    const jsonLdEl = document.getElementById(BRAND_CONSTANTS.jsonLdScriptId);
    const icons = head ? Array.prototype.slice.call(head.querySelectorAll('link[rel~="icon"]')) : [];

    let validJsonLd = false;
    let hasEduOrg = false;
    let hasWebSite = false;

    if (jsonLdEl && jsonLdEl.textContent) {
      try {
        const parsed = JSON.parse(jsonLdEl.textContent);
        const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [];
        validJsonLd = parsed['@context'] === 'https://schema.org' && graph.length >= 2;
        for (let i = 0; i < graph.length; i += 1) {
          if (graph[i] && graph[i]['@type'] === 'EducationalOrganization') hasEduOrg = true;
          if (graph[i] && graph[i]['@type'] === 'WebSite') hasWebSite = true;
        }
      } catch (_) {}
    }

    const hasPlaceholderIcon = icons.some(function (lnk) {
      return laDuongDanIconTamHoacRong(lnk.getAttribute('href'));
    });

    return {
      hasColorSchemeDarkLight: Boolean(csMeta && csMeta.getAttribute('content') === 'dark light'),
      hasOgSiteName: Boolean(ogSite && ogSite.getAttribute('content')),
      hasOgLocaleViVN: Boolean(ogLocale && ogLocale.getAttribute('content') === 'vi_VN'),
      hasOgType: Boolean(ogType && ogType.getAttribute('content')),
      hasValidFavicon: icons.length > 0 && !hasPlaceholderIcon,
      hasValidSchemaOrg: validJsonLd && hasEduOrg && hasWebSite
    };
  }

  // Thực thi ngay lập tức ở pha nạp để <meta name="color-scheme" content="dark light"> & Favicon có hiệu lực sớm
  dongBoToanDienSeoBrand({ emitEvent: document.readyState !== 'loading' });

  // Nếu script được nạp sớm trong <head> trước khi toàn bộ <title>/<main> phân tích xong, đồng bộ hoàn thiện một lần nữa
  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      function () {
        dongBoToanDienSeoBrand({ refreshDynamicTitle: true, emitEvent: true });
      },
      { once: true }
    );
  }

  // Lắng nghe sự kiện đổi giao diện từ `theme-controller.js` để giữ vững `color-scheme="dark light"` và cập nhật `theme-color`
  window.addEventListener('dcls-theme-change', function () {
    dongBoColorSchemeVaThemeColor({ onThemeEvent: true });
  });

  // Xuất khẩu API công khai chuẩn doanh nghiệp
  window.DclsSeoBrandMeta = Object.freeze({
    version: '1.0.0',
    agentId: 'A49',
    taskRange: 'T1009-T1029',
    brandName: BRAND_CONSTANTS.siteName,
    sync: function (opts) {
      return dongBoToanDienSeoBrand(opts || { refreshDynamicTitle: true });
    },
    syncColorScheme: function () {
      return dongBoColorSchemeVaThemeColor({ onThemeEvent: true });
    },
    getPageProfile: function () {
      const bp = xacDinhBasePath();
      return xacDinhThongTinTrangDayDu(nhanDienTrangHienTai(), bp);
    },
    getJsonLdGraph: function () {
      const bp = xacDinhBasePath();
      const prof = xacDinhThongTinTrangDayDu(nhanDienTrangHienTai(), bp);
      return taoDoThiSchemaOrg(prof);
    },
    getLastReport: function () {
      return lastReport;
    },
    auditHead: kiemDinhNhanhHead
  });
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
