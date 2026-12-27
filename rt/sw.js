// Guarda o app para abrir sem internet e entrega as fotos e vídeos que estão no aparelho.
const CACHE = "rt-solo-my60ck6i", CASCA = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./assets/exportar-BmBFoJYx.js","./assets/html2canvas.esm-B0tyYwQk.js","./assets/index-BBV8IYdK.js","./assets/index-BoflJSvG.js","./assets/index-DgdUg0YK.css","./assets/index.es-WTNQKGfE.js","./assets/jspdf.es.min-UojCKsd4.js","./assets/purify.es-CFh60W_8.js"];
const abrir = () => new Promise((ok, erro) => { const p = indexedDB.open("rt-solo", 1); p.onupgradeneeded = () => { p.result.createObjectStore("dados"); p.result.createObjectStore("arquivos"); }; p.onsuccess = () => ok(p.result); p.onerror = () => erro(p.error); });
const pegar = async (store, chave) => { const db = await abrir(); return new Promise((ok) => { const r = db.transaction(store).objectStore(store).get(chave); r.onsuccess = () => ok(r.result); r.onerror = () => ok(undefined); }); };

self.addEventListener("install", (e) => e.waitUntil((async () => { await (await caches.open(CACHE)).addAll(CASCA); await self.skipWaiting(); })()));
self.addEventListener("activate", (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("rt-solo-") && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));

async function evidencia(request, id) {
  const d = await pegar("dados", "tudo"), a = d && d.arquivos.find((x) => x.id === id), f = a && (await pegar("arquivos", a.fileKey));
  if (!f) return new Response(null, { status: 404 });
  const faixa = /bytes=(\d*)-(\d*)/.exec(request.headers.get("range") || "");
  if (!faixa) return new Response(f.blob, { headers: { "content-type": f.tipo, "accept-ranges": "bytes" } });
  const ini = Number(faixa[1] || 0), fim = faixa[2] ? Number(faixa[2]) : f.blob.size - 1;
  return new Response(f.blob.slice(ini, fim + 1), { status: 206, headers: { "content-type": f.tipo, "content-range": `bytes ${ini}-${fim}/${f.blob.size}`, "accept-ranges": "bytes" } });
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url), m = /^\/api\/files\/(\d+)$/.exec(url.pathname);
  if (url.origin !== location.origin) return;
  if (m) return e.respondWith(evidencia(e.request, Number(m[1])));
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") return e.respondWith(fetch(e.request).catch(() => caches.match("./index.html")));
  e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request)));
});
