const CACHE_ESTATICO = 'rincon-juegos-estatico-v6';
const CACHE_DATOS = 'rincon-juegos-datos-v1';

const ARCHIVOS_ESTATICOS = [
  './',
  './index.html',
  './sudoku.html',
  './mahjong.html',
  './palabras.html',
  './manifest.json',
  './css/estilos.css',
  './js/almacen.js',
  './js/pwa.js',
  './js/sudoku.js',
  './js/mahjong.js',
  './js/palabras.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

const ARCHIVO_PALABRAS = 'palabras.json';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cacheEstatico = await caches.open(CACHE_ESTATICO);
      await cacheEstatico.addAll(ARCHIVOS_ESTATICOS);

      // Guardamos también palabras.json inicial para que funcione sin conexión desde el primer uso
      try {
        const cacheDatos = await caches.open(CACHE_DATOS);
        const resp = await fetch('./' + ARCHIVO_PALABRAS, { cache: 'no-store' });
        if (resp && resp.ok) {
          await cacheDatos.put('./' + ARCHIVO_PALABRAS, resp.clone());
        }
      } catch (err) {
        // Si no hay conexión al instalar, no frenamos la instalación
      }

      self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const nombres = await caches.keys();
      await Promise.all(
        nombres
          .filter((n) => n !== CACHE_ESTATICO && n !== CACHE_DATOS)
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Estrategia "primero internet, con respaldo en caché" para palabras.json
  if (url.pathname.endsWith('/' + ARCHIVO_PALABRAS) || url.pathname === '/' + ARCHIVO_PALABRAS) {
    event.respondWith(
      (async () => {
        const cacheDatos = await caches.open(CACHE_DATOS);
        try {
          const respRed = await fetch(req, { cache: 'no-store' });
          if (respRed && respRed.ok) {
            await cacheDatos.put(req, respRed.clone());
            // También guardamos bajo ruta relativa normalizada
            await cacheDatos.put('./' + ARCHIVO_PALABRAS, respRed.clone());
            return respRed;
          }
        } catch (err) {
          // Sin conexión: usamos la copia guardada en caché
        }
        const copia =
          (await cacheDatos.match(req)) ||
          (await cacheDatos.match('./' + ARCHIVO_PALABRAS));
        if (copia) return copia;

        return new Response(
          JSON.stringify({ version: 'offline', palabras: [] }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          }
        );
      })()
    );
    return;
  }

  // Estrategia "primero internet, con respaldo en caché" para páginas HTML, CSS y JS
  // (así cualquier mejora se ve al instante cuando hay conexión, y sin internet funciona igual)
  const esDocumentoORecurso =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js');

  if (esDocumentoORecurso) {
    event.respondWith(
      (async () => {
        const cacheEstatico = await caches.open(CACHE_ESTATICO);
        try {
          const respRed = await fetch(req);
          if (respRed && respRed.ok) {
            await cacheEstatico.put(req, respRed.clone());
            return respRed;
          }
        } catch (err) {
          // Sin conexión: usamos la versión guardada
        }
        const enCache = await caches.match(req, { ignoreSearch: true });
        if (enCache) return enCache;
        if (req.mode === 'navigate') {
          const inicio = await caches.match('./index.html');
          if (inicio) return inicio;
        }
        return new Response('Sin conexión en este momento.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })()
    );
    return;
  }

  // Estrategia "primero caché" para la aplicación y sus recursos
  event.respondWith(
    (async () => {
      const enCache = await caches.match(req, { ignoreSearch: true });
      if (enCache) return enCache;

      try {
        const respRed = await fetch(req);
        if (respRed && respRed.ok) {
          const cacheEstatico = await caches.open(CACHE_ESTATICO);
          cacheEstatico.put(req, respRed.clone());
        }
        return respRed;
      } catch (err) {
        if (req.mode === 'navigate') {
          const inicio = await caches.match('./index.html');
          if (inicio) return inicio;
        }
        return new Response('Sin conexión en este momento.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })()
  );
});
