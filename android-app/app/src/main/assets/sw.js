// Auto-generated Service Worker for 100% Offline PWA Support
const CACHE_NAME = 'sweetbakery-v1796723190738';
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/AiCakeAnalysisModal-tgeD4Yz3.js",
  "./assets/AiDemandForecastModal-BjPG_UhH.js",
  "./assets/AppUpdateModal-DBQ3VqV1.js",
  "./assets/BatchCatalogUploadModal-GheFjoU8.js",
  "./assets/CakeFlavorsModal-Bl4Kvd9r.js",
  "./assets/CakeLabelPrintModal-sXCkfYGV.js",
  "./assets/customerAiAssistantService-b1TpgL0n.js",
  "./assets/CustomerExpressOrderModal-DbdCWBKZ.js",
  "./assets/CustomerOrderLinkModal-BBrMcg1Z.js",
  "./assets/CustomerOrderPortal-CO43wCVK.js",
  "./assets/CustomerShowcase-C1YFMYj6.js",
  "./assets/CustomOrderPipeline-ydHKMx7W.js",
  "./assets/DigitalReceiptView-BDbmq0Vs.js",
  "./assets/ExpenseManagement-BV-CmIis.js",
  "./assets/InAppChatModal-BoPq7wh5.js",
  "./assets/index-BcDa2q5Z.css",
  "./assets/index-CCwZNvIB.js",
  "./assets/InventoryManagement-B1zvSnGb.js",
  "./assets/KitchenDisplayModal-D58C4N7_.js",
  "./assets/LicenseExpiredModal-UvIL5Dg4.js",
  "./assets/LicenseRenewalModal-b3OG0kU2.js",
  "./assets/LoyaltyRewardsModal-CkkX2bIN.js",
  "./assets/NewCustomOrderModal-CqnnAvM9.js",
  "./assets/ReportsDashboard-C2VULYhe.js",
  "./assets/ReserveFundDashboard-OTAbbDP7.js",
  "./assets/ReserveFundModal-iBlHjFqe.js",
  "./assets/SalesHistory-jOaiB2tz.js",
  "./assets/SettingsModal-ptqg4BP5.js",
  "./assets/ShiftModal-D4yBiwLA.js",
  "./assets/SmartBirthdayCrmModal-DIZRwSrv.js",
  "./assets/StaffManagement-SpgqZmnh.js",
  "./assets/StoreAuthModal-DCJg2jIh.js",
  "./assets/SuperAdminPortalModal-DxHyLI8D.js",
  "./assets/ThemePickerModal-mIVap3Ga.js",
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
