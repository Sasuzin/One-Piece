const prefix = "one-piece-" + self.registration.scope + "-";
const shell = prefix + "shell-v1";
const pictures = prefix + "images-v1";
const files = [
  "index.html", "manifest.webmanifest", "CSS/style.css", "JS/app.js", "JS/crews.js",
  "JS/fruits.js", "JS/index.js", "JS/builder.js", "Imagens/app-180.png",
  "Imagens/app-192.png", "Imagens/app-512.png", "Imagens/unknown.svg",
  "Imagens/fundoCard.jpeg", "Imagens/FundoOficial.jpeg", "Imagens/luffy.png",
  "Imagens/frutas/Gomu_Gomu_no_Mi.png", "Imagens/wiki/Straw_Hat_Pirates_Jolly_Roger.webp",
  "Imagens/bandos/fe4c1c6aceca.webp", "Imagens/organizacoes/342804f2f850.webp",
  "Imagens/bandos/e76a33a4b244.webp", "Imagens/bandos/3634c66ed9fb.webp"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(shell).then(cache => cache.addAll(files)));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== shell && name !== pictures) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function serve(request, path) {
  const app = await caches.open(shell);
  const key = path === "" ? "index.html" : path;
  if (files.includes(key) && !key.startsWith("Imagens/")) {
    try {
      const response = await fetch(request);
      if (response.ok) {
        await app.put(key, response.clone()).catch(() => {});
        return response;
      }
      return await app.match(key) || response;
    } catch {
      return await app.match(key) || Response.error();
    }
  }
  const images = await caches.open(pictures);
  const cached = await app.match(request) || await images.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok && response.headers.get("content-type")?.startsWith("image/")) {
      await images.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    return await app.match("Imagens/unknown.svg") || Response.error();
  }
}
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  const path = request.url.slice(self.registration.scope.length).split("?")[0];
  if (path === "" || files.includes(path) || path.startsWith("Imagens/")) {
    event.respondWith(serve(request, path));
  }
});
