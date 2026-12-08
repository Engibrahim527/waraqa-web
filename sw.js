/* ورقة — العمل بلا إنترنت.
   الواجهة (html وjs): من الشبكة أولاً لتصل التحديثات فوراً، ومن النسخة المحفوظة عند انقطاع الاتصال.
   محرك الاستوديو (wasm والنماذج): يُحفظ مرة واحدة ويُقدَّم من الهاتف، ولا يُعاد تحميله إلا عند تغيير ENGINE. */
const APP = 'waraqa-app-v1';
const ENGINE = 'waraqa-engine-v1';
const SHELL = ['./', './index.html', './studio/studio.js'];
const HEAVY = [
  './studio/vision_bundle.mjs',
  './studio/wasm/vision_wasm_internal.js',
  './studio/wasm/vision_wasm_internal.wasm',
  './studio/models/face.b64.txt',
  './studio/models/human.onnx',
  './studio/ort/ort.wasm.min.mjs',
  './studio/ort/ort-wasm-simd-threaded.mjs',
  './studio/ort/ort-wasm-simd-threaded.wasm',
  './studio/models/selfie.b64.txt',
  './studio/models/hair.b64.txt'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const app = await caches.open(APP);
    await app.addAll(SHELL);
    const eng = await caches.open(ENGINE);
    for (const u of HEAVY) { if (!(await eng.match(u))) { try { await eng.add(u); } catch (_) {} } }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== APP && k !== ENGINE) await caches.delete(k);
    // حذف ملفات محرك لم تعد مستخدمة (مثل MODNet القديم)
    try { const eng = await caches.open(ENGINE); for (const r of await eng.keys()) { const p = new URL(r.url).pathname; if (!HEAVY.some(h => p.endsWith(h.slice(1)))) await eng.delete(r); } } catch (_) {}
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // الخطوط من Google تُترك للمتصفح
  if (url.pathname.endsWith('version.json')) return; // فحص التحديث يذهب للشبكة دائماً
  const heavy = HEAVY.some(h => url.pathname.endsWith(h.slice(1)));
  if (heavy) {
    e.respondWith((async () => {
      const eng = await caches.open(ENGINE);
      const hit = await eng.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) eng.put(req, res.clone());
      return res;
    })());
    return;
  }
  e.respondWith((async () => {
    const app = await caches.open(APP);
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok) app.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await app.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await app.match('./index.html') : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
