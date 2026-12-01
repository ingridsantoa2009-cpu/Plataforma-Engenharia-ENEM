const CACHE_NAME = "engenharia-enem-v3";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icon-180.png",
    "./icon-192.png",
    "./icon-512.png"
];

// INSTALAÇÃO E CACHE
self.addEventListener("install", (event) => {

    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

    self.skipWaiting();
});

// ATIVAÇÃO
self.addEventListener("activate", (event) => {

    event.waitUntil(
        caches.keys().then((cacheNames) => {

            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );

        })
    );

    self.clients.claim();
});

// FUNCIONAMENTO ONLINE E OFFLINE
self.addEventListener("fetch", (event) => {

    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(

        fetch(event.request)

            .then((response) => {

                if (response && response.ok) {

                    const copy = response.clone();

                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, copy);
                    });

                }

                return response;

            })

            .catch(async () => {

                const cached = await caches.match(event.request);

                if (cached) {
                    return cached;
                }

                if (event.request.mode === "navigate") {
                    return caches.match("./index.html");
                }

                return new Response(
                    "Conteúdo indisponível offline.",
                    {
                        status: 503,
                        headers: {
                            "Content-Type": "text/plain; charset=utf-8"
                        }
                    }
                );

            })

    );

});
