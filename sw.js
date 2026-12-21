/* =====================================================================
 * sw.js  Service Worker（オフライン対応と更新の反映）
 * ---------------------------------------------------------------------
 * ・キャッシュ名に index.html のバージョン番号を使います。
 *   （index.html の window.APP_VERSION を上げる → 新しいキャッシュになる）
 * ・HTML・JS・データは「まずネットワーク、だめならキャッシュ」。
 *   画像は「まずキャッシュ」。これで更新がすぐ反映され、オフラインでも動きます。
 * ・新しい版を見つけたら、画面に「更新があります」と出してから切り替えます。
 * ===================================================================== */
"use strict";

var VERSION = new URL(self.location.href).searchParams.get("v") || "dev";
var CACHE = "bpd-" + VERSION;

var CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css?v=" + VERSION,
  "./data/cards.js?v=" + VERSION,
  "./data/plants.js?v=" + VERSION,
  "./data/weather.js?v=" + VERSION,
  "./data/npcs.js?v=" + VERSION,
  "./js/effects.js?v=" + VERSION,
  "./js/engine.js?v=" + VERSION,
  "./js/cpu.js?v=" + VERSION,
  "./js/storage.js?v=" + VERSION,
  "./js/online.js?v=" + VERSION,
  "./js/imagedb.js?v=" + VERSION,
  "./data/i18n_ui.js?v=" + VERSION,
  "./data/i18n_cards.js?v=" + VERSION,
  "./js/lang.js?v=" + VERSION,
  "./js/art.js?v=" + VERSION,
  "./js/fx.js?v=" + VERSION,
  "./js/maker.js?v=" + VERSION,
  "./js/ui.js?v=" + VERSION,
  "./images/icons/icon-192.png",
  "./images/icons/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // 1つでも失敗したら全部失敗、とならないように1件ずつ入れる
      return Promise.all(CORE.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
      }));
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// 画面から「新しい版に切り替えて」と言われたとき
self.addEventListener("message", function (e) {
  if (e.data === "SKIP_WAITING") self.skipWaiting();
});

function isImage(url) {
  return /\.(webp|png|jpg|jpeg|svg|gif)$/i.test(url.pathname);
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 画像：まずキャッシュ（長く使う）
  if (isImage(url)) {
    e.respondWith(
      caches.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
          return res;
        }).catch(function () { return hit; });
      })
    );
    return;
  }

  // それ以外：まずネットワーク（更新をすぐ反映）、だめならキャッシュ
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("./index.html");
        return new Response("", { status: 504, statusText: "offline" });
      });
    })
  );
});
