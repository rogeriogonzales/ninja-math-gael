// Guarda o jogo no aparelho: abre na hora e sem internet. O nome da cópia muda a cada versão (testes/monta.py), e a versão nova entra na abertura seguinte.
const CACHE = 'lumis-25976301e5';
const ARQUIVOS = ['./', 'index.html', 'css/jogo.css', 'css/mercado.css', 'css/bau.css', 'css/tabuleiro.css', 'js/matematica.js', 'js/lumis.js', 'js/som.js', 'js/efeitos.js', 'js/duelo.js', 'js/dojo.js', 'js/mercado.js', 'js/bau-conteudo.js', 'js/bau.js', 'js/tabuleiro.js', 'js/nuvem.js', 'js/jogo.js', 'manifest.webmanifest', 'icones/180.png', 'icones/192.png', 'icones/512.png', 'icones/512-cheio.png'];
const LETRA = 'https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,600;0,800;1,800;1,900&display=swap';
const letras = async c => { const r = await fetch(LETRA); if (!r.ok) return; const css = await r.clone().text(); await c.put(LETRA, r); await Promise.all([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => c.add(m[1]))); };
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => { await c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' }))); await letras(c).catch(() => {}); await self.skipWaiting(); })));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x.startsWith('lumis-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: e.request.mode === 'navigate', ignoreVary: true })).then(r => r || fetch(e.request))); });
