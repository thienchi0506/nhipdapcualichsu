// ============================================================================
// SERVICE WORKER — DẤU CHÂN LỊCH SỬ (ENTERPRISE PWA & OFFLINE ENGINE)
// File:        sw.js
// Agent:       A46 (Chuyên gia Thiết kế & Kỹ sư Phần mềm Giao diện)
// Division:    Mục Chính 5 — Quản lý bởi Tổng Công Trình Sư LEAD-05
// Task Range:  T0946-T0966
// Architecture:
//   - Shell & Heritage Precache (v2.0.0) với cô lập lỗi Promise.allSettled
//   - Network-First cho tài liệu HTML điều hướng kèm App Shell Offline Fallback
//   - Stale-While-Revalidate an toàn (event.waitUntil + ignoreSearch fallback)
//     cho ui-system/enterprise-core.css, ui-system/enterprise-core.js,
//     ui-system/tokens.css và toàn bộ tài nguyên giao diện tĩnh / Google Fonts
//   - Network-Only nghiêm ngặt cho Firebase Auth/Firestore, Đấu trí 1v1, AI API
//   - Bypass Byte-Range requests bảo vệ tuyệt đối luồng phát nhạc nền & video
// ============================================================================

const CACHE_VERSION = 'v2.0.0';
const CACHE_NAME = `dcls-shell-${CACHE_VERSION}`;
const UI_SYSTEM_CACHE_NAME = `dcls-ui-system-${CACHE_VERSION}`;
const ACTIVE_CACHE_NAMES = new Set([CACHE_NAME, UI_SYSTEM_CACHE_NAME]);

// Hệ tệp cốt lõi của Enterprise Design System (luôn được ưu tiên nạp nhanh & đồng bộ nền)
const CORE_UI_SYSTEM_ASSETS = [
  './ui-system/tokens.css',
  './ui-system/enterprise-core.css',
  './ui-system/enterprise-core.js',
  './ui-system/typography.css',
  './ui-system/surfaces.css',
  './ui-system/components.css',
  './ui-system/overlays.css',
  './ui-system/app-shell.css',
  './ui-system/motion.css',
  './ui-system/layout-grid.css',
  './ui-system/icons-dongson.js',
  './ui-system/overlays.js',
  './ui-system/app-shell.js',
  './ui-system/motion.js'
];

// App Shell & các tài nguyên học tập nền tảng được phép lưu trữ ngoại tuyến
const PRECACHE_SHELL_ASSETS = [
  './',
  './index.html',
  './trang-chinh.html',
  './thao-truong.html',
  './tang-thu-cac.html',
  './sa-ban.html',
  './quan-anh-hoi.html',
  './pwa-client.js',
  './site-music.js',
  './theme-controller.js',
  './theme-truc-thu.css',
  './su-quan-ao.css',
  './su-quan-ao.js',
  './manifest.json',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable.png',
  './assets/icons/icon.svg',
  './assets/images/di-tich/image1.jpg',
  './assets/images/di-tich/image2.jpg',
  './assets/images/di-tich/image3.jpg',
  './assets/images/di-tich/image4.jpg',
  './assets/images/di-tich/image5.jpg',
  './assets/images/di-tich/image6.jpg'
];

// Danh sách các domain và đường dẫn TUYỆT ĐỐI KHÔNG CACHE (Network-Only)
// Bảo đảm an toàn danh tính, bảo mật Firestore, phòng thi 1v1, AI Sử Quan và tránh phình bộ nhớ
const NEVER_CACHE_PATTERNS = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'firebaseio.com',
  'generativelanguage.googleapis.com',
  'googletagmanager.com',
  'google-analytics.com',
  'res.cloudinary.com',
  'youtube.com',
  'youtu.be',
  'vimeo.com',
  '/battleRooms/',
  '/api/su-quan',
  '.glb',
  '.gltf'
];

/**
 * Kiểm tra URL có thuộc nhóm cấm cache tuyệt đối không
 */
function shouldNeverCache(urlStr) {
  return NEVER_CACHE_PATTERNS.some((pattern) => urlStr.includes(pattern));
}

/**
 * Kiểm tra URL có thuộc hệ thống giao diện ui-system/ không
 */
function isUiSystemAsset(urlObj) {
  return urlObj.origin === self.location.origin && urlObj.pathname.includes('/ui-system/');
}

/**
 * Kiểm tra phông chữ từ Google Fonts để lưu ngoại tuyến an toàn (Playfair, Noto Serif, Be Vietnam Pro, JetBrains Mono)
 */
function isCacheableCrossOriginFont(urlObj) {
  return urlObj.hostname === 'fonts.googleapis.com' || urlObj.hostname === 'fonts.gstatic.com';
}

/**
 * Kiểm tra phản hồi mạng có hợp lệ để lưu vào Cache Storage không
 */
function isCacheableResponse(response, urlObj) {
  if (!response || response.status !== 200) return false;
  if (response.type === 'basic') return true;
  if (response.type === 'cors' && isCacheableCrossOriginFont(urlObj)) return true;
  return false;
}

/**
 * Nạp danh sách URL vào bộ nhớ đệm một cách an toàn, cô lập lỗi từng tệp đơn lẻ
 */
async function precacheAssetGroup(cacheName, urls) {
  const cache = await caches.open(cacheName);
  await Promise.allSettled(
    urls.map((url) =>
      cache.add(url).catch((err) => {
        console.warn('[DCLS SW] Bỏ qua tệp chưa sẵn sàng khi precache:', url, err);
      })
    )
  );
}

/**
 * Tìm kiếm phản hồi đã lưu trong cache (ưu tiên khớp chính xác, sau đó fallback bỏ qua query string)
 */
async function matchFromCache(request) {
  const exactMatch = await caches.match(request);
  if (exactMatch) return exactMatch;
  return caches.match(request, { ignoreSearch: true });
}

/**
 * Trang HTML dự phòng thẩm mỹ Di sản khi thiết bị ngoại tuyến và trang đích chưa từng được lưu cache
 */
function createOfflineFallbackHtmlResponse() {
  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark light">
  <title>Chế Độ Ngoại Tuyến — Dấu Chân Lịch Sử</title>
  <style>
    :root {
      --bg: #0F0B09;
      --surface: #18120E;
      --text: #F4ECD8;
      --muted: #C8B89E;
      --accent: #D4AF37;
      --btn-bg: #D4AF37;
      --btn-text: #1A1109;
      --border: rgba(212, 175, 55, 0.46);
    }
    @media (prefers-color-scheme: light) {
      :root {
        --bg: #F6F1E5;
        --surface: #FFFDF9;
        --text: #24150B;
        --muted: #58402E;
        --accent: #8B2500;
        --btn-bg: #8B2500;
        --btn-text: #FFFDF9;
        --border: #C4A466;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 24px;
      background-color: var(--bg);
      color: var(--text);
      font-family: "Be Vietnam Pro", system-ui, -apple-system, sans-serif;
    }
    .card {
      max-width: 520px;
      width: 100%;
      padding: 32px 28px;
      border-radius: 20px;
      background-color: var(--surface);
      border: 1.5px solid var(--border);
      text-align: center;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28);
    }
    h1 {
      margin: 0 0 12px;
      font-family: "Playfair Display", "Noto Serif", Georgia, serif;
      font-size: 1.45rem;
      color: var(--accent);
    }
    p {
      margin: 0 0 24px;
      line-height: 1.65;
      color: var(--muted);
      font-size: 0.96rem;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      justify-content: center;
    }
    a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 10px 20px;
      border-radius: 9999px;
      background-color: var(--btn-bg);
      color: var(--btn-text);
      font-weight: 700;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <main class="card">
    <h1>Chế Độ Học Tập Ngoại Tuyến</h1>
    <p>Trang này chưa được lưu vào bộ nhớ đệm ngoại tuyến. Bạn vẫn có thể mở Sảnh Chính, Thao Trường Khảo Thí hoặc Tàng Thư Các để tiếp tục ôn luyện không cần Internet.</p>
    <div class="actions">
      <a href="./trang-chinh.html">Về Sảnh Chính</a>
      <a href="./thao-truong.html">Mở Thao Trường</a>
    </div>
  </main>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}

// 1. Install Event: Khởi tạo song song bộ nhớ đệm UI System & App Shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      precacheAssetGroup(UI_SYSTEM_CACHE_NAME, CORE_UI_SYSTEM_ASSETS),
      precacheAssetGroup(CACHE_NAME, PRECACHE_SHELL_ASSETS)
    ]).then(() => self.skipWaiting())
  );
});

// 2. Activate Event: Dọn dẹp triệt để các cache phiên bản cũ (v1.x, ...)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key.startsWith('dcls-') && !ACTIVE_CACHE_NAMES.has(key)) {
              console.log('[DCLS SW] Đã dọn cache phiên bản cũ:', key);
              return caches.delete(key);
            }
            return undefined;
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

// 3. Fetch Event: Định tuyến phân tầng theo từng nhóm tài nguyên
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Chỉ xử lý phương thức GET trên giao thức HTTP/HTTPS
  if (request.method !== 'GET') return;
  if (!request.url.startsWith('http://') && !request.url.startsWith('https://')) return;

  // Không can thiệp vào HTTP Range requests (206 Partial Content) để bảo vệ nhạc nền nhac-nen-1..4.mp3 & video
  if (request.headers.has('range')) return;

  const url = new URL(request.url);

  // Nhóm 1: Tài nguyên bảo mật / Firebase / Đấu trí 1v1 / AI Proxy -> NETWORK ONLY
  if (shouldNeverCache(request.url)) {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(
          JSON.stringify({
            status: 'offline',
            message: 'Tính năng trực tuyến (Firebase / Đấu trí 1v1 / Sử Quan AI) tạm nghỉ khi mất kết nối Internet.'
          }),
          {
            status: 503,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          }
        )
      )
    );
    return;
  }

  // Nhóm 2: Tài liệu HTML / Điều hướng trang (App Shell) -> NETWORK FIRST kèm Offline Fallback
  const acceptHeader = request.headers.get('accept') || '';
  if (request.mode === 'navigate' || acceptHeader.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const responseClone = networkResponse.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone))
            );
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedPage = await matchFromCache(request);
          if (cachedPage) return cachedPage;

          const fallbackShell = await matchFromCache('./trang-chinh.html');
          if (fallbackShell) return fallbackShell;

          return createOfflineFallbackHtmlResponse();
        })
    );
    return;
  }

  // Nhóm 3: Hệ thống Giao diện mới (ui-system/enterprise-core.css, enterprise-core.js, tokens.css, ...)
  // cùng CSS, JS, Manifest, Phông chữ & Hình ảnh tĩnh -> STALE-WHILE-REVALIDATE AN TOÀN
  const targetCacheName = isUiSystemAsset(url) ? UI_SYSTEM_CACHE_NAME : CACHE_NAME;

  event.respondWith(
    (async () => {
      const cachedResponse = await matchFromCache(request);

      const revalidatePromise = fetch(request)
        .then(async (networkResponse) => {
          if (isCacheableResponse(networkResponse, url)) {
            const responseToCache = networkResponse.clone();
            const cache = await caches.open(targetCacheName);
            await cache.put(request, responseToCache);
          }
          return networkResponse;
        })
        .catch(() => null);

      // Nếu đã có sẵn trong cache -> trả về tức thì (0ms) và làm mới ngầm qua event.waitUntil
      if (cachedResponse) {
        event.waitUntil(revalidatePromise);
        return cachedResponse;
      }

      // Nếu chưa có trong cache -> chờ mạng; nếu đang Offline thì trả Response 503 hợp lệ (không trả null)
      const freshResponse = await revalidatePromise;
      if (freshResponse) {
        return freshResponse;
      }

      return new Response('', {
        status: 503,
        statusText: 'Offline Unavailable'
      });
    })()
  );
});

// 4. Message Event: Hỗ trợ kích hoạt nóng Service Worker mới từ giao diện
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({
      version: CACHE_VERSION,
      caches: Array.from(ACTIVE_CACHE_NAMES)
    });
  }
});
