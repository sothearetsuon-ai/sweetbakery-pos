// Auto-generated Service Worker for 100% Offline PWA Support
const CACHE_NAME = 'sweetbakery-v1796559907694';
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/AiCakeAnalysisModal-BVn1_74W.js",
  "./assets/AiDemandForecastModal-BtFXDuzA.js",
  "./assets/AppUpdateModal-Bv3wEQD2.js",
  "./assets/BatchCatalogUploadModal-DzV5cU3x.js",
  "./assets/CakeFlavorsModal-fdhV67EJ.js",
  "./assets/CakeLabelPrintModal-Da4KCjQl.js",
  "./assets/customerAiAssistantService-DIEmPPIb.js",
  "./assets/CustomerExpressOrderModal-Ij_G4_QY.js",
  "./assets/CustomerOrderLinkModal-DM6HHW-V.js",
  "./assets/CustomerOrderPortal-D5oGW4-V.js",
  "./assets/CustomerShowcase-aE1scC8J.js",
  "./assets/CustomOrderPipeline-vHXzx0uq.js",
  "./assets/DigitalReceiptView-BvY_Dmrq.js",
  "./assets/ExpenseManagement-DTZj4Owb.js",
  "./assets/InAppChatModal-CS0t6Qpu.js",
  "./assets/index-2ytzW-71.js",
  "./assets/index-BcDa2q5Z.css",
  "./assets/InventoryManagement-l_YQerOk.js",
  "./assets/KitchenDisplayModal-6X9TnWfu.js",
  "./assets/LicenseExpiredModal-DVchGCMw.js",
  "./assets/LicenseRenewalModal-DAFY5kUp.js",
  "./assets/LoyaltyRewardsModal-DB4czr-0.js",
  "./assets/NewCustomOrderModal-Fk3d4zWg.js",
  "./assets/ReportsDashboard-D1qiuXo2.js",
  "./assets/ReserveFundDashboard-BJ4_lJhf.js",
  "./assets/ReserveFundModal-fP0RxIzQ.js",
  "./assets/SalesHistory-CETWfxzo.js",
  "./assets/SettingsModal-DgJlB4g1.js",
  "./assets/ShiftModal-Bv5fD5IT.js",
  "./assets/SmartBirthdayCrmModal-DBanpo8g.js",
  "./assets/StaffManagement-DSlU_-3u.js",
  "./assets/StoreAuthModal-7mPYEl5x.js",
  "./assets/SuperAdminPortalModal-CV7J9avD.js",
  "./assets/ThemePickerModal-rVFeQEX8.js",
  "./assets/vendor-confetti-oQXWb4Lk.js",
  "./assets/vendor-firebase-CPAusNSZ.js",
  "./assets/vendor-react-Cg2AO1Vk.js",
  "./assets/vendor-utils-C_Kf6BFK.js"
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching App Shell & Assets for 100% Offline Mode...');
      return cache.addAll(APP_SHELL).catch((err) => {
        console.warn('[SW] Pre-cache warning:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys().then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      ),
      self.clients.claim(),
    ])
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // 1. Navigation requests (Page reload / URL open) -> Fallback to cached index.html
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cachedPage =
            (await cache.match(event.request)) ||
            (await cache.match('./index.html')) ||
            (await cache.match('/index.html')) ||
            (await cache.match('./')) ||
            (await cache.match('/'));
          if (cachedPage) return cachedPage;
          const keys = await cache.keys();
          for (const key of keys) {
            if (key.url.endsWith('index.html') || key.url.endsWith('/')) {
              const matched = await cache.match(key);
              if (matched) return matched;
            }
          }
          return new Response(
            '<!DOCTYPE html><html lang="km"><head><meta charset="utf-8"><title>SweetBakery POS</title></head><body style="font-family:sans-serif;text-align:center;padding:60px;background:#fff1f2;color:#be185d;"><h2>🎂 កំពុងភ្ជាប់ទៅកាន់ SweetBakery POS...</h2><p style="color:#64748b;">សូមរង់ចាំបន្តិច ឬចុចប៊ូតុងខាងក្រោមដើម្បីដំណើរការឡើងវិញ។</p><button onclick="window.location.reload()" style="padding:12px 28px;border-radius:12px;background:#ec4899;color:white;border:none;cursor:pointer;font-size:16px;box-shadow:0 4px 12px rgba(236,72,153,0.3);">🔄 ផ្ទុកទំព័រឡើងវិញ (Reload)</button></body></html>',
            {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            }
          );
        })
    );
    return;
  }

  // 2. Same-origin assets (.js, .css, images, fonts) -> Cache-First for instant offline speed
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
          .catch(() => {
            return new Response('', { status: 408, statusText: 'Offline Asset Unavailable' });
          });
      })
    );
    return;
  }

  // 3. Third-party CDN assets (Google Fonts, etc.) -> Cache first, network fallback
  if (url.origin.includes('fonts.googleapis.com') || url.origin.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
          .catch(() => cached || new Response('', { status: 408 }));
      })
    );
    return;
  }
});
