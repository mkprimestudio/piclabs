/* piclabs tools - service worker.
   This file ships with the site and is replaced on every deploy: V changes with the build,
   so the browser always sees a new worker. The app shell is precached at install; tool code
   and third-party libraries are cached the first time they are used, so a tool keeps working
   offline after one online visit. */
"use strict";
var V = "2026-12-30k372";
var CACHE = "pl-static-" + V;
var SHELL = [
  "/", "/category", "/tool", "/privacy", "/404",
  "/ar/", "/ar/category", "/ar/privacy",
  "/style.css?v=" + V, "/app.js?v=" + V, "/boot.js?v=" + V, "/settings.js?v=" + V,
  "/arabic-text.js?v=" + V, "/tools.js?v=" + V, "/tools-impl-20.js?v=" + V, "/tools-impl-21.js?v=" + V, "/tools-impl.js?v=" + V, "/toolmap.js?v=" + V, "/imgflow.js?v=" + V, "/draw.js?v=" + V, "/draw.css?v=" + V, "/pick.js?v=" + V, "/proskin.js?v=" + V, "/textstudio.js?v=" + V, "/pl-extra.js?v=" + V, "/pl-extra.css?v=" + V,
  "/fonts/reshaper.js?v=" + V, "/fonts/arabic.js?v=" + V, "/fonts/embed.js?v=" + V,
  "/manifest.webmanifest",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon-180.png"
];
/* libraries the tools pull in at run time: cached on first use, kept in the same versioned cache */
var HOSTS = ["cdnjs.cloudflare.com", "cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com",
  "huggingface.co", "cdn-lfs.huggingface.co", "raw.githubusercontent.com", "unpkg.com"];
var FALLBACK = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Offline | piclabs tools</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;' +
  'background:#f3f1ec;color:#16181d;font:16px/1.55 Figtree,system-ui,sans-serif;padding:24px;text-align:center}' +
  'h1{font-size:1.5rem;margin:0 0 10px}p{color:#4f5663;max-width:40ch;margin:0 auto 6px}@media(prefers-color-scheme:dark)' +
  '{body{background:#14161b;color:#eceef2}p{color:#b6bcc8}}</style>' +
  '<div><h1>You are offline / إنت غير متصل</h1><p>Open the site once while connected and it will work offline.</p>' +
  '<p lang="ar" dir="rtl">افتح الموقع مرة واحدة وإنت متصل، وبعدها هيشتغل بدون إنترنت.</p></div>';

var NAV_TIMEOUT = 15000;   /* how long a navigation waits for the network before falling back */

var HAD_ACTIVE = false;

/* a redirected response cannot be handed to a navigation and is not safe to store as-is */
function storable(res) {
  if (!res.redirected) return Promise.resolve(res.clone());
  var ct = res.headers.get("Content-Type") || "application/octet-stream";
  return res.clone().blob().then(function (b) {
    return new Response(b, { status: 200, statusText: "OK", headers: { "Content-Type": ct } });
  });
}
function timeout(p, ms) {
  return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, ms); })]);
}

self.addEventListener("install", function (e) {
  HAD_ACTIVE = !!self.registration.active; /* an update, not a first install */
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return fetch(u, { cache: "reload" }).then(function (res) {
        if (!res || !res.ok) return;
        return storable(res).then(function (s) { return c.put(u, s); });
      }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return (k !== CACHE && k.indexOf("pl-") === 0) ? caches.delete(k) : null;
    }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    if (!HAD_ACTIVE) return;
    /* a new build took over: tell open tabs, they reload themselves */
    return self.clients.matchAll({ type: "window" }).then(function (cs) {
      cs.forEach(function (c) { try { c.postMessage({ type: "PL_SW_UPDATED", v: V }); } catch (_) {} });
    });
  }));
});

function navKey(p) {
  if (p === "/" || p === "/index" || p === "/index.html") return "/";
  if (p === "/category" || p === "/category.html") return "/category";
  if (p === "/tool" || p === "/tool.html") return "/tool";
  if (p === "/privacy" || p === "/privacy.html") return "/privacy";
  if (p === "/404" || p === "/404.html") return "/404";
  return p;
}

/* Cloudflare Pages 308s every .html address to its clean form, and a navigation inside the
   worker cannot follow a redirect: it comes back opaque and Chrome shows its own error page.
   So map the .html address to the clean one and ask for that directly. */
function cleanPath(p) {
  if (p === "/index.html") return "/";
  if (p === "/category.html") return "/category";
  if (p === "/tool.html") return "/tool";
  if (p === "/privacy.html") return "/privacy";
  if (p === "/404.html") return "/404";
  if (/\/index\.html$/.test(p)) return p.replace(/\/index\.html$/, "/");
  if (/\.html$/.test(p)) return p.replace(/\.html$/, "");
  return p;
}
/* a page handed to a navigation must be a plain 200 with no redirect history behind it,
   or Chrome rejects it with ERR_FAILED */
function page(res, status) {
  var code = status || 200;
  /* a plain-text file such as the third-party notices has to stay text/plain when it is
     navigated to: served as text/html the browser swallows every <...> URL and address
     inside the notices, so the notice arrives incomplete */
  var ct = /^text\/plain/i.test((res.headers && res.headers.get("Content-Type")) || "")
    ? "text/plain; charset=utf-8" : "text/html; charset=utf-8";
  return res.blob().then(function (b) {
    return new Response(b, { status: code, statusText: code === 404 ? "Not Found" : "OK", headers: { "Content-Type": ct } });
  });
}

/* a followed redirect lands on another page (a tool address, the home page...): storing that
   under the address the user typed is how /tool ends up holding a whole tool page */
function fromPath(res, path) {
  try { return new URL(res.url).pathname === path; } catch (_) { return false; }
}

async function nav(req, url) {
  /* the query string is part of the address: /tool?t=pdf-merge and /tool?t=draw are two
     different pages and must never share one cache entry */
  var key = navKey(url.pathname) + (url.search || ""), res = null;
  try { res = await timeout(fetch(req), NAV_TIMEOUT); } catch (_) {}
  if (res && res.type === "opaqueredirect") {
    var u2 = new URL(req.url), p2 = cleanPath(u2.pathname);
    /* a path with no extension and no trailing slash is a directory: the host wants the
       trailing-slash form of it. Only .html addresses are mapped, never given a slash. */
    if (p2 === u2.pathname && !/\.[a-z0-9]+$/i.test(p2) && !/\/$/.test(p2)) p2 += "/";
    u2.pathname = p2;
    if (u2.toString() !== req.url) {
      try {
        var r2 = await timeout(fetch(u2.toString()), NAV_TIMEOUT);
        if (r2 && (r2.ok || r2.status === 404)) {
          var out2 = await page(r2, r2.status);
          if (r2.ok && fromPath(r2, p2)) { try { var c2 = await caches.open(CACHE); await c2.put(key, out2.clone()); } catch (_) {} }
          return out2;
        }
      } catch (_) {}
    }
  }
  if (res && (res.ok || res.status === 404)) {
    var out = await page(res, res.status);
    if (res.ok && fromPath(res, cleanPath(url.pathname))) { try { var c3 = await caches.open(CACHE); await c3.put(key, out.clone()); } catch (_) {} }
    return out;
  }
  var cc = await caches.open(CACHE);
  var hit = await cc.match(key);
  /* a tool address (?t=...) may only fall back to the tool shell, never to another tool page */
  if (!hit && !url.search) hit = await cc.match(key, { ignoreSearch: true });
  if (!hit && url.search && navKey(url.pathname) === "/tool") hit = await cc.match("/tool");
  /* only the home address may fall back to the cached home page: handing the home page to
     a tool address is exactly how a tool link ends up showing the home page after a reload */
  if (!hit && key === "/") hit = await cc.match("/");
  if (hit) return page(hit, 200);
  return new Response(FALLBACK, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

async function same(req) {
  var c = await caches.open(CACHE);
  var hit = await c.match(req);
  if (hit) return hit;
  try {
    var res = await fetch(req);
    if (res && res.ok && !req.headers.has("range")) {
      storable(res).then(function (s) { return c.put(req, s); }).catch(function () {});
    }
    return res;
  } catch (_) {
    var any = await c.match(req, { ignoreSearch: true });
    if (any) return any;
    return new Response("/* offline */", { status: 504, statusText: "Offline", headers: { "Content-Type": "text/plain" } });
  }
}

async function cdn(req) {
  var c = await caches.open(CACHE);
  var hit = await c.match(req);
  if (hit) return hit;
  try {
    var res = await fetch(req);
    if (res && (res.ok || res.type === "opaque")) {
      storable(res).then(function (s) { return c.put(req, s); }).catch(function () {});
    }
    return res;
  } catch (_) {
    var any = await c.match(req, { ignoreSearch: true });
    if (any) return any;
    return new Response("/* offline */", { status: 504, statusText: "Offline", headers: { "Content-Type": "text/plain" } });
  }
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin === self.location.origin) {
    if (req.mode === "navigate") { e.respondWith(nav(req, url)); return; }
    e.respondWith(same(req)); return;
  }
  if (HOSTS.indexOf(url.hostname) >= 0) e.respondWith(cdn(req));
});
