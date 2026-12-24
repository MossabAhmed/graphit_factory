/* عامل التطبيق المثبّت: يفتح الموقع كتطبيق حتى مع ضعف الإنترنت.
   الشبكة أولًا دائمًا، والنسخة المحفوظة عند الانقطاع فقط؛ فكل نشر جديد يصل من أول فتح بلا تغيير هذا الملف.
   لا يلمس قاعدة البيانات: طلبات Supabase تمر كما هي ولا يُحفظ منها شيء. */
"use strict";
const CACHE = "factory-shell-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const page = await fetch("./", { cache: "no-cache" });
      const html = await page.clone().text();
      await cache.put("./", page);
      /* ملفات الموقع كما يذكرها index.html، فلا قائمة ثانية تُنسى */
      const files = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((match) => match[1]).filter((url) => !/^https?:/.test(url));
      await Promise.all(files.map((url) => cache.add(url).catch(() => {})));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const key = request.mode === "navigate" ? "./" : request;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok && response.type === "basic") event.waitUntil(cache.put(key, response.clone()));
        return response;
      } catch (error) {
        const saved = await cache.match(key);
        if (saved) return saved;
        throw error;
      }
    })(),
  );
});
