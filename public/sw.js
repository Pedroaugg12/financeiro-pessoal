/**
 * Service worker do Financeiro.
 * - Faz o app abrir rápido e funcionar como app instalado.
 * - NUNCA guarda dados do Supabase: lançamentos e login sempre vêm da rede.
 * - Páginas: tenta a rede primeiro (pega versão nova do deploy), cai no cache
 *   só se estiver offline.
 * - Arquivos /assets/ do Vite têm hash no nome, então podem ficar em cache.
 */
const VERSAO = 'fin-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(['/', '/manifest.webmanifest'])))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((chaves) => Promise.all(chaves.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  // Só cuida do próprio site. Supabase e qualquer outro domínio passam direto.
  if (url.origin !== self.location.origin) return

  // Navegação (abrir o app): rede primeiro, cache se offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((resp) => {
          const copia = resp.clone()
          caches.open(VERSAO).then((c) => c.put('/', copia))
          return resp
        })
        .catch(() => caches.match('/'))
    )
    return
  }

  // Arquivos estáticos com hash e ícones: cache primeiro
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((resp) => {
            if (resp.ok) {
              const copia = resp.clone()
              caches.open(VERSAO).then((c) => c.put(req, copia))
            }
            return resp
          })
      )
    )
  }
})
