// Segunda guarda do progresso. No aplicativo instalado: banco do próprio aparelho, gravado com confirmação. Dentro do Claude: área privada da conta de quem joga.
// Regra: nunca grava antes de ler o que já existe lá; ao juntar dois progressos, fica o maior de cada lado.
{
  const soma = l => l.reduce((a, b) => a + b, 0), V = o => Object.values(o || {});
  const peso = e => soma(V(e.notas).flat()) * 10 + (e.duelos || 0) * 10 + soma(V(e.xp)) + soma(V(e.dojo).map(d => d.feitos || 0)) * 3 + soma(V(e.hab).map(h => h.tot || 0)) + ((e.auras || []).length - 1) * 5 + pontos(e.jogos);
  const pontos = o => Object.entries(o || {}).reduce((t, [k, v]) => t + (k === 'partida' ? 0 : typeof v === 'number' ? v : v && typeof v === 'object' ? pontos(v) : 0), 0);
  // jogos: contador fica com o maior; partida em andamento e escolhas ficam com o aparelho usado por último
  const funde = (novo, velho) => { if (typeof novo === 'number' && typeof velho === 'number') return Math.max(novo, velho); if (Array.isArray(novo) && Array.isArray(velho) && novo.length === velho.length) return novo.map((v, i) => funde(v, velho[i])); if (!novo || !velho || typeof novo !== 'object' || typeof velho !== 'object' || Array.isArray(novo)) return novo === undefined ? velho : novo; const r = {}; for (const k in { ...velho, ...novo }) r[k] = k === 'partida' && novo[k] ? novo[k] : funde(novo[k], velho[k]); return r; };
  const maior = (a = {}, b = {}) => { const r = { ...a }; for (const k in b) r[k] = r[k] === undefined ? b[k] : Math.max(r[k], b[k]); return r; };
  // Junta dois progressos. Quem apagou ou restaurou de propósito por último manda sozinho.
  function junta(a, b) {
    if (!a || !b) return a || b; const ra = a.reinicio || 0, rb = b.reinicio || 0; if (ra !== rb) return ra > rb ? a : b;
    const nova = (b.em || 0) > (a.em || 0) ? b : a, pa = peso(a), pb = peso(b), base = pa === pb ? nova : pa > pb ? a : b, outra = base === a ? b : a, r = { ...outra, ...base };
    r.notas = {}; for (const k in { ...a.notas, ...b.notas }) { const x = (a.notas || {})[k] || [], y = (b.notas || {})[k] || []; r.notas[k] = [0, 1, 2, 3, 4, 5].map(i => Math.max(x[i] || 0, y[i] || 0)); }
    r.xp = maior(a.xp, b.xp); r.viu = { ...a.viu, ...b.viu }; r.auras = [...new Set([...(base.auras || []), ...(outra.auras || [])])]; r.recorde = Math.max(a.recorde || 0, b.recorde || 0); r.duelos = Math.max(a.duelos || 0, b.duelos || 0); r.em = nova.em || 0; r.intro = !!(a.intro || b.intro);
    const mais = (x, y) => (!x ? y : !y ? x : (y.tot || 0) > (x.tot || 0) ? y : x);
    r.hab = {}; for (const k in { ...a.hab, ...b.hab }) r.hab[k] = mais((a.hab || {})[k], (b.hab || {})[k]);
    r.dojo = {}; for (const k in { ...a.dojo, ...b.dojo }) { const x = (a.dojo || {})[k], y = (b.dojo || {})[k]; r.dojo[k] = { ...mais(x, y), feitos: Math.max((x || {}).feitos || 0, (y || {}).feitos || 0), por: maior((x || {}).por, (y || {}).por) }; }
    r.jogos = funde(nova.jogos || {}, (nova === a ? b : a).jogos || {});
    r.erros = [...new Map([...(a.erros || []), ...(b.erros || [])].map(e => [e.d + e.q, e])).values()].sort((x, y) => y.d - x.d).slice(0, 40);
    r.apelidos = base === nova ? { ...base.apelidos } : { ...base.apelidos, ...outra.apelidos }; r.nome = base === nova ? base.nome : outra.nome || base.nome || ''; r.cfg = { ...outra.cfg, ...base.cfg }; if (base !== nova) r.cristais = Math.max(a.cristais || 0, b.cristais || 0);
    return r;
  }
  const ordena = o => (Array.isArray(o) ? o.map(ordena) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, ordena(o[k])])) : o);
  const igual = (a, b) => JSON.stringify(ordena(a)) === JSON.stringify(ordena(b)), limpo = e => JSON.parse(JSON.stringify(e));
  const prazo = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(Error('demorou')), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });

  // Banco do aparelho com a mesma forma da conta (doc, get, set). Abre e fecha a cada uso: o iPhone derruba conexões de aplicativo em segundo plano.
  const usa = (modo, f) => new Promise((ok, no) => { const r = indexedDB.open('lumis', 1); r.onupgradeneeded = () => r.result.createObjectStore('docs'); r.onerror = () => no(r.error);
    r.onsuccess = () => { const b = r.result; try { const x = b.transaction('docs', modo, { durability: 'strict' }), q = f(x.objectStore('docs')); x.oncomplete = () => { b.close(); ok(q.result); }; x.onerror = x.onabort = () => { b.close(); no(x.error); }; } catch (e) { b.close(); no(e); } }; });
  const aparelho = { doc: k => ({ get: async () => { const v = await usa('readonly', c => c.get(k)); return { exists: !!v, data: () => v }; }, set: d => usa('readwrite', c => c.put(d, k)) }) };

  // estado: 'fora' (sem conta aqui) · 'procurando' · 'guardado' · 'enviando' · 'pendente' (ainda não conseguiu)
  const N = window.Nuvem = { junta, peso, igual, estado: 'fora', quando: 0, local: false }; let db, raiz, jogo, leu = false, indo = null, denovo = false, relogio, tentativas = 0, falta = false, primeira;
  const doc = nome => db.doc(raiz + nome), muda = e => { N.estado = e; if (jogo) jogo.avisa(); };
  async function le() { const s = await prazo(doc('progresso').get(), 10000); if (s.metadata && s.metadata.fromCache) throw Error('cópia velha'); const d = s.exists ? s.data() : null; return d && d.E && d.E.v === 2 ? limpo(d.E) : null; }
  async function sincroniza() {
    const la = await le();
    const aqui = limpo(jogo.pega()), tudo = junta(aqui, la); if (!igual(tudo, aqui)) jogo.poe(limpo(tudo));
    // a primeira abertura de cada dia guarda como estava, num rodízio de sete dias; as outras do mesmo dia não mexem nela
    if (!leu && la && peso(la)) { const d = doc('copia-' + new Date().getDay()), c = await prazo(d.get(), 10000), x = c.exists && c.data(); if (!x || new Date(x.em).toDateString() !== new Date().toDateString()) await prazo(d.set({ E: la, em: Date.now() }), 10000); } leu = true;
    // apagado ou restaurado aqui: o que estava na conta vai para 'antes' e só então é trocado
    if (la && peso(la) && (tudo.reinicio || 0) > (la.reinicio || 0)) await prazo(doc('antes').set({ E: la, em: Date.now() }), 10000);
    if (!la ? peso(tudo) || tudo.intro : !igual(tudo, la)) await prazo(doc('progresso').set({ E: limpo(tudo), em: Date.now() }), 10000);
    N.quando = Date.now();
  }
  // Uma gravação por vez; o que mudar no meio vai na próxima. Se falhar, tenta de novo com espera crescente.
  N.guarda = (ms = 700) => { falta = true; if (!db) return; if (N.estado === 'guardado') muda('enviando'); clearTimeout(relogio); relogio = setTimeout(roda, ms); };
  function roda() {
    if (!db) return Promise.resolve(); if (indo) { denovo = true; return indo; } clearTimeout(relogio); falta = false;
    return indo = sincroniza().then(() => { tentativas = 0; muda(falta || denovo ? 'enviando' : 'guardado'); primeira(); }, () => { muda('pendente'); denovo = false; N.guarda(Math.min(60000, 2000 * 2 ** tentativas++)); }).then(() => { indo = null; if (denovo) { denovo = false; N.guarda(300); } });
  }
  // A foto só tem segunda guarda no aparelho; nunca vai para a conta.
  N.foto = { le: async () => { const s = N.local && await prazo(aparelho.doc('foto').get(), 4000); return s && s.exists ? s.data().f : ''; }, grava: f => { if (N.local) aparelho.doc('foto').set({ f }).catch(() => {}); } };
  N.liga = async j => {
    jogo = j; const solto = window.top === window.self && !(window.claude && claude.use); if (!solto && !(window.claude && claude.use)) return; muda('procurando');
    if (solto) { try { await prazo(aparelho.doc('teste').get(), 4000); db = aparelho; raiz = ''; N.local = true; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { return muda('fora'); } }
    else try { const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]), id = d && u && await u.id(); if (!id) return muda('fora'); db = d; raiz = `data/users/${id}/`; } catch (e) { return muda('fora'); }
    addEventListener('visibilitychange', () => { if (document.hidden && falta) roda(); }); addEventListener('online', () => N.guarda(0));
    await new Promise(ok => { primeira = ok; roda(); }); // só responde depois de ler a conta de verdade
  };
}
