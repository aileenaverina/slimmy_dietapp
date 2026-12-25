/* Slimmy PWA — caches only public application files, never personal journal data. */
'use strict';
const SCOPE_URL = new URL(self.registration.scope);
const CACHE_PREFIX = 'slimmy-shell::' + SCOPE_URL.href + '::';
const CACHE_NAME = CACHE_PREFIX + 'v1';
const INDEX_URL = new URL('index.html', SCOPE_URL).href;
const ASSET_URLS = [
  new URL('manifest.json', SCOPE_URL).href,
  new URL('icon-192.png', SCOPE_URL).href,
  new URL('icon-512.png', SCOPE_URL).href
];
const SHELL_URLS = [INDEX_URL, ...ASSET_URLS];
const ASSET_SET = new Set(ASSET_URLS);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // All files must exist before the new worker can activate.
    await cache.addAll(SHELL_URLS.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Avoid removing caches belonging to other projects on the same github.io origin.
    const versions = await caches.keys();
    await Promise.all(versions.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

function isShellNavigation(url) {
  return url.origin === SCOPE_URL.origin &&
    (url.pathname === SCOPE_URL.pathname || url.pathname === new URL(INDEX_URL).pathname);
}

function cacheable(response, expectedURL, html) {
  if (!response || !response.ok || response.type === 'opaque' || response.redirected) return false;
  if (response.url) {
    const final = new URL(response.url);
    if (html ? !isShellNavigation(final) : final.href !== expectedURL) return false;
  }
  return !html || (response.headers.get('content-type') || '').toLowerCase().includes('text/html');
}

async function getCached(url) {
  try {
    const cache = await caches.open(CACHE_NAME);
    return await cache.match(url);
  } catch (_) { return undefined; }
}
async function remember(url, response) {
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(url, response.clone());
  } catch (_) { /* If storage is full or unavailable, still return the network response. */ }
}
function offlinePage() {
  return new Response('<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Slimmy offline</title><body style="font:16px system-ui;background:#fbf7fa;color:#382a36;padding:28px;max-width:480px;margin:auto"><h1>Slimmy</h1><p>Aplikasi belum tersedia dalam cache offline.</p><p>Sambungkan internet, buka Slimmy sekali lagi dan tunggu status offline siap.</p><a href="./">Coba lagi</a></body></html>', {status:503, headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}

// Network first so updating index.html on GitHub Pages doesn't leave users
// stuck on the old page. Use canonical cached HTML if network is unavailable.
async function networkFirst(request, url, html=false) {
  let network;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try { network = await fetch(request, {cache:'no-cache', signal:controller.signal}); }
    finally { clearTimeout(timer); }
    if (cacheable(network, url, html)) {
      const requestURL = new URL(request.url);
      // Ignore query-specific responses when refreshing the canonical shell.
      if (!html || !requestURL.search) await remember(url, network);
    }
    if (network.ok || (network.status < 500 && network.status !== 429)) return network;
  } catch (_) { /* Offline or interrupted network. */ }
  return (await getCached(url)) || network || (html ? offlinePage() : new Response('', {status:503}));
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE_URL.origin) return;
  if (request.mode === 'navigate' && isShellNavigation(url)) {
    event.respondWith(networkFirst(request, INDEX_URL, true));
  } else if (ASSET_SET.has(url.href)) {
    event.respondWith(networkFirst(request, url.href));
  }
  // Other requests, other repositories, and external links are not cached.
});

// Let the UI verify all required files are actually still cached, not just that
// a service-worker registration exists.
self.addEventListener('message', event => {
  if (!['SLIMMY_CACHE_STATUS', 'SLIMMY_CACHE_REPAIR'].includes(event.data?.type) || !event.ports?.[0]) return;
  event.waitUntil((async () => {
    if (event.data.type === 'SLIMMY_CACHE_REPAIR') {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(SHELL_URLS.map(url => new Request(url, {cache:'reload'})));
      } catch (_) { /* Keep cached files when the network is unavailable. */ }
    }
    const results = await Promise.all(SHELL_URLS.map(getCached));
    event.ports[0].postMessage({type:'SLIMMY_CACHE_STATUS',ready:results.every(Boolean)});
  })());
});
