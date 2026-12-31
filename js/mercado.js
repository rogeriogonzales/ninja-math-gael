// Mercado: três jogos de soma e subtração com moedas e compras.
// Primeira metade: regras (rodam no Node, testes/test_mercado.js). Segunda: desenho e toque.
(function (raiz) {
  // [id, um, vários, feminino]
  const PRODUTOS = [['pao', 'pão', 'pães'], ['leite', 'caixa de leite', 'caixas de leite', 1], ['banana', 'banana', 'bananas', 1], ['maca', 'maçã', 'maçãs', 1], ['queijo', 'queijo', 'queijos'], ['ovo', 'ovo', 'ovos'], ['suco', 'suco', 'sucos'], ['bola', 'bola', 'bolas', 1], ['lapis', 'lápis', 'lápis'], ['bolo', 'bolo', 'bolos'], ['pera', 'pera', 'peras', 1], ['cenoura', 'cenoura', 'cenouras', 1], ['tomate', 'tomate', 'tomates'], ['pirulito', 'pirulito', 'pirulitos'], ['sorvete', 'sorvete', 'sorvetes'], ['peixe', 'peixe', 'peixes'], ['carrinho', 'carrinho', 'carrinhos'], ['livro', 'livro', 'livros']].map(([id, um, varios, f]) => ({ id, um, varios, f: !!f }));
  const prod = id => PRODUTOS.find(p => p.id === id), nome = (id, n) => `${n} ${n === 1 ? prod(id).um : prod(id).varios}`, reais = n => `${n} ${n === 1 ? 'real' : 'reais'}`;
  const falta = n => `${n === 1 ? 'Falta' : 'Faltam'} ${reais(n)}.`, passou = n => `${n === 1 ? 'Passou' : 'Passaram'} ${reais(n)}.`;
  const RODADAS = 3;
  // t: total (mín, máx) · u: quantas coisas · p: preço (mín, máx) · cart: dinheiro na carteira {valor: quantos}
  const FASES = {
    lista: [
      { rotulo: 'até 5 reais', t: [2, 5], u: [2, 2], p: [1, 3], linhas: 2, cart: { 1: 8 }, pontos: 1, soma: 1 },
      { rotulo: 'até 10 reais', t: [5, 10], u: [2, 3], p: [1, 5], linhas: 2, cart: { 1: 10 }, pontos: 1, soma: 1 },
      { rotulo: 'notas de 2 e 5', t: [6, 10], u: [3, 3], p: [1, 5], linhas: 3, cart: { 1: 6, 2: 3, 5: 2 }, pontos: 1, soma: 1 },
      { rotulo: 'até 15 reais', t: [9, 15], u: [3, 3], p: [2, 7], linhas: 3, cart: { 1: 5, 2: 3, 5: 2, 10: 1 }, pontos: 1 },
      { rotulo: 'até 20 reais', t: [12, 20], u: [3, 4], p: [2, 8], linhas: 3, cart: { 1: 5, 2: 4, 5: 2, 10: 2 } },
      { rotulo: 'até 50 reais', t: [24, 50], u: [3, 4], p: [5, 15], linhas: 4, cart: { 1: 5, 2: 4, 5: 3, 10: 5 } },
    ],
    troco: [
      { rotulo: 'nota de 5', notas: [[5]], t: [1, 4], u: 1, ver: 1 },
      { rotulo: 'notas de 5 e 10', notas: [[5], [10]], t: [2, 8], u: 1, ver: 1 },
      { rotulo: 'nota de 10', notas: [[10]], t: [2, 9], u: 1, ver: 1 },
      { rotulo: 'de cabeça', notas: [[10]], t: [2, 9], u: 1, cart: { 1: 9, 2: 3, 5: 1 } },
      { rotulo: 'até 20 reais', notas: [[10, 10]], t: [6, 18], u: 2, cart: { 1: 8, 2: 4, 5: 2, 10: 1 } },
      { rotulo: 'até 50 reais', notas: [[10, 10, 10], [10, 10, 10, 10], [10, 10, 10, 10, 10]], t: [12, 46], u: 2, cart: { 1: 5, 2: 4, 5: 3, 10: 3 } },
    ],
    bolso: [
      { rotulo: 'até 5 reais', m: [3, 5], p: [1, 3], tipos: ['coisas', 'tudo', 'coisas'], u: [2, 2] },
      { rotulo: 'gaste tudo', m: [6, 10], p: [1, 5], tipos: ['tudo', 'tudo', 'coisas'], u: [2, 3] },
      { rotulo: 'o que sobra', m: [6, 10], p: [1, 5], tipos: ['sobra', 'tudo', 'sobra'], u: [2, 3] },
      { rotulo: 'até 15 reais', m: [10, 15], p: [2, 7], tipos: ['cheio', 'sobra', 'cheio'], u: [3, 3] },
      { rotulo: 'até 20 reais', m: [14, 20], p: [2, 9], tipos: ['sobra', 'cheio', 'sobra'], u: [3, 3] },
      { rotulo: 'até 50 reais', m: [30, 50], p: [5, 18], tipos: ['cheio', 'sobra', 'cheio'], u: [3, 4] },
    ],
  };
  const JOGOS = { lista: { nome: 'Lista de compras', faz: 'Pegue, some e pague.', cor: 'soma' }, troco: { nome: 'Troco', faz: 'Você é quem vende.', cor: 'tirar' }, bolso: { nome: 'Cabe no bolso?', faz: 'Compre sem passar.', cor: 'linha' } };

  const sorteia = (a, b, rnd) => a + Math.floor(rnd() * (b - a + 1));
  const mistura = (v, rnd) => { v = v.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
  const soma = v => v.reduce((a, b) => a + b, 0);
  // Um jeito de pagar o valor exato com a carteira (lista de notas) ou null.
  function paga(valor, cart) {
    const como = [[]];
    for (const [v, q] of Object.entries(cart)) for (let k = 0; k < q; k++) for (let t = valor; t >= +v; t--) if (!como[t] && como[t - v]) como[t] = [...como[t - v], +v];
    return como[valor] || null;
  }
  const opcoes = (c, rnd) => { const v = [c]; for (const k of mistura([c - 1, c + 1, c - 2, c + 2, c + 3], rnd).concat(c + 4, c + 5, c + 6)) if (v.length < 4 && k > 0 && !v.includes(k)) v.push(k); return v.sort((a, b) => a - b); };

  function rodada(jogo, fase, rnd = Math.random, num = 0) {
    const f = FASES[jogo][fase], ids = mistura(PRODUTOS.map(p => p.id), rnd);
    if (jogo === 'lista') {
      for (;;) {
        const n = sorteia(...f.u, rnd), linhas = Math.min(n, f.linhas), itens = ids.slice(0, linhas).map(id => ({ id, q: 1, preco: sorteia(...f.p, rnd) }));
        for (let k = linhas; k < n; k++) itens[sorteia(0, linhas - 1, rnd)].q++;
        const total = soma(itens.map(i => i.q * i.preco));
        if (total < f.t[0] || total > f.t[1] || !paga(total, f.cart)) continue;
        const resto = ids.slice(linhas, 6).map(id => ({ id, preco: sorteia(...f.p, rnd) }));
        return { jogo, fase, itens, total, prateleira: mistura([...itens.map(({ id, preco }) => ({ id, preco })), ...resto], rnd), cart: f.cart, opcoes: opcoes(total, rnd) };
      }
    }
    if (jogo === 'troco') {
      for (;;) {
        const notas = f.notas[sorteia(0, f.notas.length - 1, rnd)], dado = soma(notas), q = f.u === 2 ? sorteia(1, 2, rnd) : 1;
        const itens = q === 2 ? [{ id: ids[0], q: 2, preco: sorteia(2, f.t[1] >> 1, rnd) }] : [{ id: ids[0], q: 1, preco: sorteia(...f.t, rnd) }];
        if (f.u === 2 && q === 1) { itens[0].preco = sorteia(2, f.t[1] >> 1, rnd); itens.push({ id: ids[1], q: 1, preco: sorteia(2, f.t[1] >> 1, rnd) }); }
        const total = soma(itens.map(i => i.q * i.preco)), troco = dado - total;
        // as notas têm de ser todas necessárias, e o troco cabe na gaveta
        if (total < f.t[0] || total > f.t[1] || troco < 1 || troco >= (notas.length > 1 ? 30 : 10) || (notas.length > 1 && troco >= notas[0] * 2) || (f.cart && !paga(troco, f.cart))) continue;
        return { jogo, fase, itens, total, notas, dado, troco, cliente: ['soma', 'tirar', 'linha', 'vezes', 'dividir'][sorteia(0, 4, rnd)], cart: f.cart, opcoes: opcoes(troco, rnd) };
      }
    }
    const tipo = f.tipos[num % f.tipos.length];
    for (;;) {
      const prat = ids.slice(0, 6).map(id => ({ id, preco: sorteia(...f.p, rnd) })), n = sorteia(...f.u, rnd);
      const sol = Array.from({ length: n }, () => prat[sorteia(0, 5, rnd)]), gasto = soma(sol.map(i => i.preco));
      const sobra = tipo === 'sobra' ? sorteia(1, 3, rnd) : tipo === 'coisas' ? sorteia(0, 2, rnd) : 0, din = gasto + sobra;
      if (din < f.m[0] || din > f.m[1] || new Set(prat.map(i => i.preco)).size < 3 || Math.max(...sol.map(s => sol.filter(t => t === s).length)) > 2) continue;
      return { jogo, fase, tipo, din, n: tipo === 'coisas' || tipo === 'cheio' ? n : 0, sobra: tipo === 'sobra' ? sobra : null, prateleira: prat, solucao: sol.map(i => i.id) };
    }
  }
  const missao = r => r.tipo === 'tudo' ? 'Gaste tudo.' : r.tipo === 'sobra' ? `Compre e deixe sobrar ${reais(r.sobra)}.` : r.tipo === 'coisas' ? `Compre ${r.n} coisas.` : `Compre ${r.n} coisas e gaste tudo.`;
  // Confere a sacola do "Cabe no bolso?": '' = cumpriu.
  function confere(r, sacola) {
    const resto = r.din - soma(sacola.map(id => r.prateleira.find(i => i.id === id).preco)), k = sacola.length;
    if (resto < 0) return falta(-resto);
    if (r.n && k !== r.n) return k < r.n ? `${r.n - k === 1 ? 'Falta 1 coisa' : `Faltam ${r.n - k} coisas`}.` : `${k - r.n === 1 ? 'Tem 1 coisa' : `Tem ${k - r.n} coisas`} a mais.`;
    if (!k) return 'A sacola está vazia.';
    if (r.sobra !== null && resto !== r.sobra) return `Sobrou ${reais(resto)}. Precisa sobrar ${reais(r.sobra)}.`;
    if ((r.tipo === 'tudo' || r.tipo === 'cheio') && resto) return `Ainda ${resto === 1 ? 'sobra' : 'sobram'} ${reais(resto)}.`;
    return '';
  }
  // O que está errado na cesta da lista: '' = igual à lista.
  function difere(r, cesta) {
    for (const i of r.itens) { const k = cesta.filter(c => c === i.id).length; if (k < i.q) return `${i.q - k === 1 ? 'Falta' : 'Faltam'} ${nome(i.id, i.q - k)}.`; }
    for (const id of new Set(cesta)) { const i = r.itens.find(x => x.id === id), k = cesta.filter(c => c === id).length - (i ? i.q : 0); if (k > 0) return `Tem ${nome(id, k)} a mais.`; }
    return '';
  }
  const estrelas = erros => (erros === 0 ? 3 : erros <= 2 ? 2 : 1);
  const Mercado = { PRODUTOS, FASES, JOGOS, RODADAS, prod, nome, reais, falta, passou, paga, rodada, missao, confere, difere, estrelas };
  if (typeof module !== 'undefined') { module.exports = Mercado; return; }

  // ---------- desenhos ----------
  const T = 'stroke="#17212c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const FIG = {
    pao: '<path d="M4 30c0-11 9-17 20-17s20 6 20 17c0 4-2 6-4 7v3H8v-3c-2-1-4-3-4-7Z" fill="#d98a32"/><path d="M13 22l6 8M23 19l6 9M33 21l5 7" fill="none" stroke="#ffd69a" stroke-width="3.500"/>',
    leite: '<path d="M12 16l6-10h14l6 10v28H12Z" fill="#fff"/><path d="M12 24h26v12H12Z" fill="#3d8fe0"/><path d="M18 6h14v5H18Z" fill="#3d8fe0"/><path d="M25 26c3 4 4 5 4 6a4 3 0 0 1-8 0c0-1 1-2 4-6Z" fill="#fff" stroke="none"/>',
    banana: '<path d="M37 6l5 2c3 17-8 35-31 33-4 0-7-3-5-5 17-2 27-10 30-25Z" fill="#ffd43b"/><path d="M37 11c-2 14-12 24-28 27" fill="none" stroke="#d99a0b"/><path d="M36 6l2-3 5 2-1 4Z" fill="#6d4a12"/>',
    maca: '<path d="M24 14c5-6 20-3 18 13-1 9-8 18-13 17-2 0-3-2-5-2s-3 2-5 2c-5 1-12-8-13-17-2-16 13-19 18-13Z" fill="#e8364f"/><path d="M24 14q0-7 4-10" fill="none"/><path d="M27 8q6-6 13-2-5 7-13 2Z" fill="#6cc24a"/><path d="M12 24q2-6 7-6" fill="none" stroke="#ffb3bf" stroke-width="3"/>',
    queijo: '<path d="M4 22L32 8c8 2 12 8 12 14v18H4Z" fill="#ffc93c"/><path d="M4 22h40" fill="none"/><circle cx="14" cy="31" r="4" fill="#e09b10"/><circle cx="30" cy="34" r="3" fill="#e09b10"/><circle cx="36" cy="27" r="2.500" fill="#e09b10"/>',
    ovo: '<path d="M24 4c9 0 15 16 15 25a15 15 0 0 1-30 0C9 20 15 4 24 4Z" fill="#fff1d8"/><path d="M15 24q2-10 7-14" fill="none" stroke="#fff" stroke-width="4"/><path d="M14 36q10 8 20 0" fill="none" stroke="#e0c49a" stroke-width="3"/>',
    suco: '<path d="M11 14h26l-4 30H15Z" fill="#e8f6ff"/><path d="M13 22h22l-3 20H16Z" fill="#ff9a1f" stroke="none"/><path d="M25 22l7-18h9" fill="none" stroke="#e8364f" stroke-width="4"/><circle cx="12" cy="14" r="8" fill="#ffb02e"/><path d="M12 8v12M6 14h12M8 10l8 8M16 10l-8 8" fill="none" stroke="#fff" stroke-width="1.500"/>',
    bola: '<circle cx="24" cy="24" r="20" fill="#fff"/><path d="M24 15l9 7-3 11H18l-3-11Z" fill="#17212c"/><path d="M24 4v11M43 18l-10 4M36 40l-6-7M12 40l6-7M5 18l10 4" fill="none"/>',
    lapis: '<path d="M30 5l13 13-25 25-15 2 2-15Z" fill="#ffc53d"/><path d="M5 30l13 13-15 2Z" fill="#f3d5ad"/><path d="M3 45l1-7 6 6Z" fill="#17212c"/><path d="M30 5l5-3 11 11-3 5Z" fill="#ff7d9c"/><path d="M36 11L11 36" fill="none" stroke="#d99a0b"/>',
    bolo: '<path d="M6 24h36v18H6Z" fill="#f2b25c"/><path d="M6 22c0-6 36-6 36 0v7q-4 5-6 0-3 6-7 0-3 6-7 0-3 6-7 0-3 5-9 0Z" fill="#ff7db0"/><path d="M22 8h4v10h-4Z" fill="#58b9ff"/><path d="M24 2q4 4 0 6-4-2 0-6Z" fill="#ffd257"/>',
    pera: '<path d="M24 9c7 0 7 8 8 12 3 5 9 7 9 14 0 8-8 10-17 10S7 43 7 35c0-7 6-9 9-14 1-4 1-12 8-12Z" fill="#b5d334"/><path d="M24 10q0-5 4-7" fill="none"/><path d="M13 34q1-5 5-8" fill="none" stroke="#eaf7a6" stroke-width="3"/>',
    cenoura: '<path d="M27 15c7 0 10 7 5 12L6 45c-3 2-5 0-3-3l14-24c3-4 6-3 10-3Z" fill="#ff8a1f"/><path d="M29 17c-2-8 1-13 5-14 2 3 2 6 0 9 4-4 8-5 11-2-2 4-7 7-14 9Z" fill="#4fae3a"/><path d="M15 27l6 3M10 35l5 2M23 20l5 4" fill="none"/>',
    tomate: '<ellipse cx="24" cy="28" rx="20" ry="17" fill="#ef4136"/><path d="M24 14l4-8 1 8 10-1-8 6 3 6-10-4-10 4 3-6-8-6 10 1Z" fill="#4fae3a"/><path d="M10 26q2-6 7-7" fill="none" stroke="#ffb0a6" stroke-width="3"/>',
    pirulito: '<path d="M24 30v16" fill="none" stroke="#fff" stroke-width="5"/><circle cx="24" cy="18" r="16" fill="#ff5d7e"/><path d="M24 18c4-2 6 4 2 6-6 3-12-3-9-9 3-7 14-7 17 0 4 9-5 17-13 14" fill="none" stroke="#fff" stroke-width="3.500"/>',
    sorvete: '<path d="M13 24h22L24 47Z" fill="#e0a052"/><path d="M17 29l11 10M30 28L19 39" fill="none" stroke="#a86a24"/><circle cx="24" cy="12" r="10" fill="#ff8fc0"/><circle cx="16" cy="22" r="9" fill="#fff1d8"/><circle cx="32" cy="22" r="9" fill="#8a4d2a"/>',
    peixe: '<path d="M32 24l13-12v24Z" fill="#2f8fe0"/><ellipse cx="20" cy="24" rx="18" ry="13" fill="#5cc3f0"/><circle cx="11" cy="20" r="3" fill="#17212c" stroke="none"/><path d="M19 14q7 10 0 20M5 28q4 2 7 0" fill="none"/>',
    carrinho: '<path d="M3 34V23l8-3 7-10h17l6 10 4 3v11Z" fill="#e8364f"/><path d="M15 20l5-7h6v7ZM30 20v-7h4l4 7Z" fill="#dff1ff"/><circle cx="13" cy="35" r="7" fill="#17212c"/><circle cx="34" cy="35" r="7" fill="#17212c"/><circle cx="13" cy="35" r="2.500" fill="#dfe8f0" stroke="none"/><circle cx="34" cy="35" r="2.500" fill="#dfe8f0" stroke="none"/>',
    livro: '<path d="M9 7q0-4 5-4h26v36H14q-5 0-5 4Z" fill="#7a5ce0"/><path d="M9 43q0-4 5-4h26v6H14q-5 0-5-2Z" fill="#fff"/><path d="M25 11l3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1Z" fill="#ffd257" stroke="none"/>',
  };
  const fig = id => `<svg viewBox="0 0 48 48" class="mk-fig" aria-hidden="true" ${T}>${FIG[id]}</svg>`;
  // Dinheiro: moeda de dois metais e notas na cor de cada valor, desenho próprio.
  const NOTA = { 2: ['#2f6fc4', '#cfe4ff'], 5: ['#7b4bb8', '#ead9ff'], 10: ['#c43d52', '#ffd9de'] };
  const din = v => v === 1
    ? '<svg viewBox="0 0 48 48" class="mk-moeda" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#a8741a"/><circle cx="24" cy="23" r="21.500" fill="#f2c14a"/><circle cx="24" cy="23" r="15" fill="#e6ebf0" stroke="#8d99a6"/><text x="24" y="32" text-anchor="middle" font-size="27" font-weight="900" fill="#17212c">1</text></svg>'
    : `<svg viewBox="0 0 76 44" class="mk-nota" aria-hidden="true"><rect x="1" y="1" width="74" height="42" rx="5" fill="${NOTA[v][0]}"/><rect x="5" y="5" width="66" height="34" rx="3" fill="${NOTA[v][1]}"/><circle cx="57" cy="22" r="11" fill="${NOTA[v][0]}" opacity=".3"/><path d="M57 14l2.500 5.500 5.500 2.500-5.500 2.500L57 30l-2.500-5.500L49 22l5.500-2.500Z" fill="${NOTA[v][0]}"/><text x="${v > 9 ? 26 : 24}" y="28" text-anchor="middle" font-size="${v > 9 ? 27 : 30}" font-weight="900" fill="#111a26">${v}</text><text x="26" y="37.500" text-anchor="middle" font-size="9" font-weight="800" fill="#111a26">REAIS</text></svg>`;
  const pontos = n => `<span class="mk-pontos">${'<i></i>'.repeat(n)}</span>`;

  // ---------- telas ----------
  function abre(palco, api) {
    const D = api.dados; D.est = D.est || {}; for (const j in JOGOS) D.est[j] = D.est[j] || [0, 0, 0, 0, 0, 0]; D.res = D.res || 0;
    const som = api.som, notas = n => `<span class="notas">${[1, 2, 3].map(i => api.ico('estrela').replace('class="ico', `class="ico${i <= n ? ' on' : ''}`)).join('')}</span>`;
    const tela = html => { palco.innerHTML = html; return palco.firstElementChild; };

    function menu() {
      api.titulo('Mercado'); api.volta = () => false;
      const el = tela(`<div class="mk mk-rola">${Object.entries(JOGOS).map(([j, o]) => `<button type="button" class="mk-jogo m-${o.cor}" data-j="${j}"><span class="mk-arte">${j === 'lista' ? fig('maca') + fig('leite') : j === 'troco' ? din(5) + din(1) : din(10) + fig('sorvete')}</span><b>${o.nome}</b><span>${o.faz}</span><small>${api.ico('estrela')}${soma(D.est[j])} de 18</small></button>`).join('')}</div>`);
      el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { som.toque(); fases(b.dataset.j); });
    }
    function fases(j) {
      const o = JOGOS[j], e = D.est[j]; api.titulo(o.nome); api.volta = () => { menu(); return true; };
      const el = tela(`<div class="mk mk-rola m-${o.cor}"><p class="mk-missao">${o.faz}</p><div class="mk-fases">${FASES[j].map((f, i) => { const preso = i > 0 && !e[i - 1]; return `<button type="button" class="mk-fase${e[i] ? ' feita' : ''}" data-f="${i}" ${preso ? 'disabled' : ''}><b>${preso ? api.ico('cadeado') : i + 1}</b><span>${f.rotulo}</span>${notas(e[i])}</button>`; }).join('')}</div></div>`);
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { som.toque(); joga(j, +b.dataset.f); });
    }

    function joga(j, fase, num = 0, erros = 0) {
      const o = JOGOS[j], f = FASES[j][fase], r = Mercado.rodada(j, fase, Math.random, num); let meus = 0;
      api.titulo(o.nome); api.volta = () => { fases(j); return true; };
      const el = tela(`<div class="mk m-${o.cor}" data-jogo="${j}"><div class="mk-topo"><p class="mk-passos" aria-label="compra ${num + 1} de ${RODADAS}">${[0, 1, 2].map(i => `<i class="${i < num ? 'ok' : i === num ? 'aqui' : ''}"></i>`).join('')}</p><p class="mk-missao"></p></div><div class="mk-meio"></div><p class="mk-conta" aria-live="polite"></p><p class="recado" aria-live="polite"></p><div class="mk-baixo"></div></div>`);
      const $ = q => el.querySelector(q), meio = $('.mk-meio'), baixo = $('.mk-baixo'), titulo = t => { $('.mk-missao').innerHTML = t; }, conta = t => { $('.mk-conta').innerHTML = t; }, diz = (t, c = '') => { const p = $('.recado'); p.textContent = t; p.className = 'recado ' + c; };
      const erra = (t, reg) => { meus++; som.nega(); diz(t, 'ruim'); if (reg) api.errou(reg); const c = $('.mk-conta'); c.classList.remove('nega'); void c.offsetWidth; c.classList.add('nega'); };
      const botao = (id, t) => `<button type="button" class="botao mk-ok" id="${id}">${t}</button>`;
      function ganha(texto, escrita) {
        D.res++; api.salva(); conta(escrita); diz(texto, 'bom'); som.vitoria();
        baixo.innerHTML = botao('mk-segue', num + 1 < RODADAS ? 'Próximo' : 'Terminar'); el.dataset.pronto = 1;
        api.premia(meus ? 1 : 2, $('#mk-segue'));
        $('#mk-segue').onclick = () => { som.toque(); if (num + 1 < RODADAS) joga(j, fase, num + 1, erros + meus); else fim(j, fase, erros + meus); };
      }

      // arrastar até o alvo ou só tocar
      function pega(b, alvo, faz) {
        let ini = null, sombra = null; const limpa = () => { if (sombra) sombra.remove(); sombra = null; ini = null; const a = $(alvo); if (a) a.classList.remove('mira'); };
        const dentro = ev => { const a = $(alvo); if (!a) return false; const q = a.getBoundingClientRect(); return ev.clientX > q.left - 24 && ev.clientX < q.right + 24 && ev.clientY > q.top - 24 && ev.clientY < q.bottom + 24; };
        b.onpointerdown = ev => { if (ev.button || b.disabled) return; ini = [ev.clientX, ev.clientY]; try { b.setPointerCapture(ev.pointerId); } catch (x) {} };
        b.onpointermove = ev => {
          if (!ini) return; if (!sombra) { if (Math.hypot(ev.clientX - ini[0], ev.clientY - ini[1]) < 10) return; const s = b.querySelector('svg'), q = s.getBoundingClientRect(); sombra = document.createElement('div'); sombra.className = 'mk-voa'; sombra.style.width = q.width + 'px'; sombra.style.height = q.height + 'px'; sombra.append(s.cloneNode(true)); el.append(sombra); }
          sombra.style.transform = `translate(${ev.clientX - sombra.offsetWidth / 2}px,${ev.clientY - sombra.offsetHeight * .8}px) scale(1.15)`; const a = $(alvo); if (a) a.classList.toggle('mira', dentro(ev));
        };
        // o toque vale no soltar: depois de arrastar, o celular pode engolir o clique seguinte
        b.onpointerup = ev => { if (!ini) return; const vale = !sombra || dentro(ev); limpa(); if (vale) faz(); };
        b.onpointercancel = limpa;
        b.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });
        b.onclick = ev => { if (!ev.detail) faz(); }; // teclado e leitor de tela
      }

      // Carteira e balcão: põe e tira dinheiro; o botão confere o valor exato.
      function dinheiro(certo, o) {
        const posto = []; let n = 0;
        meio.innerHTML = o.cima + `<div class="mk-balcao" id="mk-balcao"></div>`;
        baixo.innerHTML = `<div class="mk-carteira">${Object.keys(f.cart).map(v => `<button type="button" class="mk-peca" data-v="${v}" aria-label="pôr ${reais(+v)}">${din(+v)}<small></small></button>`).join('')}</div>${botao('mk-paga', o.botao)}`;
        const pinta = () => {
          const t = soma(posto), b = $('#mk-balcao');
          b.innerHTML = `<p>${o.troco ? 'Troco' : 'No balcão'}${o.mostra ? `: <b>${t}</b>` : ''}</p><div class="mk-postos${posto.length > 12 ? ' cheio' : ''}">${posto.map((v, i) => `<button type="button" class="mk-posto" data-i="${i}" aria-label="tirar ${reais(v)}">${din(v)}</button>`).join('')}</div>`;
          b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { posto.splice(+x.dataset.i, 1); som.solta(); diz(''); pinta(); });
          baixo.querySelectorAll('.mk-peca').forEach(x => { const resta = f.cart[x.dataset.v] - posto.filter(v => v === +x.dataset.v).length; x.disabled = !resta; x.querySelector('small').textContent = 'tem ' + resta; });
          if (o.mostra) conta(posto.length ? `${posto.join(' + ')}${posto.length > 1 ? ` = ${t}` : ''}` : o.escrita); else conta(o.escrita);
          meio.scrollTop = meio.scrollHeight; // com muito dinheiro no balcão, o último fica à vista
        };
        baixo.querySelectorAll('.mk-peca').forEach(x => pega(x, '#mk-balcao', () => { const v = +x.dataset.v; if (posto.filter(p => p === v).length >= f.cart[v]) return; posto.push(v); som.carta(posto.length % 5); diz(''); pinta(); }));
        $('#mk-paga').onclick = () => {
          const t = soma(posto);
          if (t === certo) return o.certo(posto);
          if (!t) return diz(o.troco ? 'Ponha o troco aqui.' : 'Ponha o dinheiro no balcão.', 'ruim');
          n++; erra(o.troco ? 'Esse não é o troco. Faça a conta.' : o.mostra ? (t < certo ? 'Ainda falta dinheiro.' : 'Passou. Tire um pouco.') : `Não deu ${certo}. Some o que está no balcão.`, { q: o.q, v: t, certo });
          if (o.troco) { o.dica(); if (n > 2) outra(certo, o.q); } else if (n > 1) { o.mostra = true; pinta(); }
        };
        pinta();
      }

      // Errou de novo: mostra a conta pronta e a compra volta com outros números. Chutar até acertar não leva adiante.
      function outra(certo, q) {
        conta(`${q} = <u>${certo}</u>`); diz('A conta era essa. Agora tente outra compra.'); baixo.innerHTML = botao('mk-outra', 'Outra compra');
        $('#mk-outra').onclick = () => { som.toque(); joga(j, fase, num, erros + meus); };
      }

      // Escolher entre quatro números (fases baixas) ou montar no teclado. O primeiro erro troca as opções pelo teclado e mostra a ajuda.
      function responde(certo, q, teclado, certoFaz, ajuda, n = 0) {
        let feito = '';
        baixo.innerHTML = teclado
          ? `<div class="mk-teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')}<button type="button" data-n="x" aria-label="apagar">${api.ico('borracha')}</button><button type="button" data-n="ok" class="mk-pronto">Pronto</button></div>`
          : `<div class="mk-opcoes">${r.opcoes.map(v => `<button type="button" class="carta" data-v="${v}"><b>${v}</b></button>`).join('')}</div>`;
        const mostra = v => conta(`${q} = <u>${v || '?'}</u>`); mostra('');
        const tenta = v => { if (v === certo) return certoFaz(); erra(`${v} não. Conte de novo.`, { q, v, certo }); if (ajuda) ajuda(); if (n) return outra(certo, q); responde(certo, q, true, certoFaz, ajuda, 1); };
        baixo.querySelectorAll('[data-v]').forEach(b => b.onclick = () => tenta(+b.dataset.v));
        baixo.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
          const n = b.dataset.n; som.toque();
          if (n === 'ok') { if (!feito) return; const v = +feito; feito = ''; mostra(''); return tenta(v); }
          feito = n === 'x' ? feito.slice(0, -1) : (feito + n).replace(/^0/, '').slice(-2); diz(''); mostra(feito);
        });
      }

      // ----- Lista de compras -----
      function lista() {
        const cesta = [];
        titulo(`<b>Pegue o que está na lista.</b>`);
        meio.innerHTML = `<ul class="mk-lista">${r.itens.map(i => `<li>${fig(i.id)}<span>${nome(i.id, i.q)}</span></li>`).join('')}</ul><div class="mk-prateleira">${r.prateleira.map(i => `<button type="button" class="mk-produto" data-id="${i.id}" aria-label="${prod(i.id).um}, ${reais(i.preco)}">${fig(i.id)}<em>R$ ${i.preco}</em></button>`).join('')}</div><div class="mk-cesta" id="mk-cesta"></div>`;
        baixo.innerHTML = botao('mk-caixa', 'Ir ao caixa');
        const pinta = () => {
          const c = $('#mk-cesta'); c.innerHTML = cesta.length ? cesta.map((id, k) => `<button type="button" data-k="${k}" aria-label="tirar ${prod(id).um}">${fig(id)}</button>`).join('') : '<p>Cesta vazia</p>';
          c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cesta.splice(+b.dataset.k, 1); som.solta(); diz(''); pinta(); });
        };
        meio.querySelectorAll('.mk-produto').forEach(b => pega(b, '#mk-cesta', () => { if (cesta.length >= 6) return diz('A cesta está cheia.'); cesta.push(b.dataset.id); som.carta(cesta.length % 5); diz(''); pinta(); }));
        $('#mk-caixa').onclick = () => { const d = difere(r, cesta); if (d) return erra(d); som.poder(); diz(''); total(); };
        pinta();
      }
      const comprados = () => r.itens.flatMap(i => Array(i.q).fill(i));
      const esteira = comPontos => `<div class="mk-esteira${comPontos ? ' com-pontos' : ''}">${comprados().map(i => `<div>${fig(i.id)}<em>R$ ${i.preco}</em>${comPontos ? pontos(i.preco) : ''}</div>`).join('')}</div>`;
      function total() {
        const q = comprados().map(i => i.preco).join(' + ');
        titulo('<b>Quanto deu tudo?</b>'); meio.innerHTML = esteira(f.pontos);
        responde(r.total, q, !f.soma, () => {
          som.cristal(2); diz(`Isso! Deu ${reais(r.total)}.`, 'bom'); conta(`${q} = <u>${r.total}</u>`); baixo.innerHTML = botao('mk-pagar', 'Pagar');
          $('#mk-pagar').onclick = () => { som.toque(); diz(''); titulo(`<b>Pague ${reais(r.total)}.</b>`); dinheiro(r.total, { cima: `<div class="mk-recibo">${comprados().map(i => `<span>${fig(i.id)}<em>R$ ${i.preco}</em></span>`).join('')}</div>`, botao: 'Pagar', mostra: fase < 3, escrita: `${q} = ${r.total}`, q, certo: () => ganha(`Pago! ${reais(r.total)} certinho.`, `${q} = <u>${r.total}</u>`) }); };
        }, () => { meio.innerHTML = esteira(true); });
      }

      // ----- Troco -----
      function troco() {
        const precos = r.itens.flatMap(i => Array(i.q).fill(i.preco)), q = `${r.dado} − ${precos.join(' − ')}`;
        const cliente = `<div class="mk-cliente"><div class="mk-ninja">${api.lumi(r.cliente, 1)}</div><div class="mk-fala"><p>Quero ${r.itens.map(i => nome(i.id, i.q)).join(' e ')}.</p><div>${r.itens.map(i => Array(i.q).fill(`<span>${fig(i.id)}<em>R$ ${i.preco}</em></span>`).join('')).join('')}</div></div></div><div class="mk-dado"><p>Pagou${r.notas.length > 2 ? '' : ' com'}</p>${r.notas.map(din).join('')}</div>`;
        if (!f.ver) {
          const curto = cliente.replace('mk-cliente', 'mk-cliente mk-baixa');
          titulo('<b>Dê o troco.</b>');
          const dica = () => { if (meus < 2 || $('.mk-dica')) return; const d = document.createElement('div'); d.className = 'mk-dica'; d.innerHTML = Array.from({ length: r.dado }, (_, k) => `<i class="${k < r.total ? 'foi' : ''}"></i>`).join(''); meio.insertBefore(d, $('#mk-balcao')); };
          return dinheiro(r.troco, { cima: curto, botao: 'Dar o troco', mostra: false, troco: true, escrita: `${q} = <u>?</u>`, q, dica, certo: () => ganha(`Isso! O troco é ${reais(r.troco)}.`, `${q} = <u>${r.troco}</u>`) });
        }
        // vendo: a nota vira moedas, separa o preço, sobra o troco
        const sep = new Set();
        titulo('<b>Toque na nota para trocar por moedas.</b>');
        meio.innerHTML = cliente; conta(`${q} = <u>?</u>`);
        baixo.innerHTML = `<button type="button" class="mk-troca" aria-label="trocar a nota de ${reais(r.dado)} por moedas">${din(r.dado)}</button>`;
        $('.mk-troca').onclick = () => {
          som.poder(); titulo(`<b>Separe o preço: ${reais(r.total)}.</b>`);
          meio.innerHTML = cliente.replace('mk-cliente', 'mk-cliente mk-baixa').replace(/<div class="mk-dado.*$/, '') + `<div class="mk-zona"><p>Preço: <b id="mk-np">0</b></p><div id="mk-preco"></div></div><div class="mk-zona mk-sobra"><p>Troco: <b id="mk-nt">${r.dado}</b></p><div id="mk-resto"></div></div>`;
          baixo.innerHTML = botao('mk-sep', 'Separei o preço');
          const pinta = () => {
            for (const [alvo, dentro] of [['#mk-preco', true], ['#mk-resto', false]]) $(alvo).innerHTML = Array.from({ length: r.dado }, (_, k) => k).filter(k => sep.has(k) === dentro).map(k => `<button type="button" class="mk-um" data-k="${k}" aria-label="moeda de 1 real">${din(1)}</button>`).join('');
            $('#mk-np').textContent = sep.size; $('#mk-nt').textContent = r.dado - sep.size;
            meio.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; sep.has(k) ? sep.delete(k) : sep.add(k); som.carta(sep.size % 5); diz(''); pinta(); });
          };
          $('#mk-sep').onclick = () => {
            if (sep.size !== r.total) return erra(`Separe ${reais(r.total)}. Conte as moedas.`, { q: `preço ${precos.join(' + ')}`, v: sep.size, certo: r.total });
            meio.querySelectorAll('[data-k]').forEach(b => { b.disabled = true; }); $('#mk-nt').textContent = '?'; som.cristal(2); diz('');
            titulo('<b>Quanto é o troco?</b>');
            responde(r.troco, q, false, () => { $('#mk-nt').textContent = r.troco; ganha(`Isso! O troco é ${reais(r.troco)}.`, `${q} = <u>${r.troco}</u>`); });
          };
          pinta();
        };
      }

      // ----- Cabe no bolso? -----
      function bolso() {
        const sacola = [], preco = id => r.prateleira.find(i => i.id === id).preco, gasto = () => soma(sacola.map(preco)), decabeca = () => fase > 2 && meus < 2; // fases altas: quanto resta é conta da criança; com 2 erros, aparece
        titulo(`<b>${missao(r)}</b>`);
        meio.innerHTML = `<div class="mk-bolso"><p>Você tem <b id="mk-resta"></b></p><div class="mk-fichas"></div></div><div class="mk-prateleira">${r.prateleira.map(i => `<button type="button" class="mk-produto" data-id="${i.id}" aria-label="${prod(i.id).um}, ${reais(i.preco)}">${fig(i.id)}<em>R$ ${i.preco}</em></button>`).join('')}</div><div class="mk-cesta" id="mk-cesta"></div>`;
        baixo.innerHTML = botao('mk-fecha', 'Pronto');
        const escrita = () => (sacola.length ? `${r.din} − ${sacola.map(preco).join(' − ')} = <u>${decabeca() ? '?' : r.din - gasto()}</u>` : '');
        const pinta = () => {
          const resto = decabeca() ? r.din : r.din - gasto(); $('#mk-resta').textContent = reais(resto); conta(escrita());
          $('.mk-fichas').innerHTML = Array.from({ length: r.din }, (_, k) => `<i class="${k >= resto ? 'foi' : ''}"></i>`).join('');
          const c = $('#mk-cesta'); c.innerHTML = sacola.length ? sacola.map((id, k) => `<button type="button" data-k="${k}" aria-label="devolver ${prod(id).um}">${fig(id)}</button>`).join('') : '<p>Sacola vazia</p>';
          c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sacola.splice(+b.dataset.k, 1); som.solta(); diz(''); pinta(); });
        };
        meio.querySelectorAll('.mk-produto').forEach(b => pega(b, '#mk-cesta', () => {
          const p = preco(b.dataset.id), resto = r.din - gasto();
          if (p > resto && !decabeca()) return erra(`Não cabe. ${falta(p - resto)}`, { q: `${resto} − ${p}`, v: p, certo: resto });
          if (sacola.length >= 6) return diz('A sacola está cheia.');
          sacola.push(b.dataset.id); som.carta(sacola.length % 5); diz(''); pinta();
        }));
        $('#mk-fecha').onclick = () => {
          const d = confere(r, sacola), cego = decabeca() && sacola.length && !(r.n && sacola.length !== r.n); if (d) { erra(cego ? (gasto() > r.din ? 'Passou do seu dinheiro. Faça a conta.' : r.sobra === null ? 'Ainda sobra dinheiro. Faça a conta.' : `Não sobra ${reais(r.sobra)}. Faça a conta.`) : d, r.sobra !== null || r.tipo === 'tudo' ? { q: `${r.din} − ${sacola.map(preco).join(' − ') || 0}`, v: r.din - gasto(), certo: r.sobra || 0 } : null); pinta(); return; }
          meio.querySelectorAll('button').forEach(b => { b.disabled = true; }); ganha(`Coube! ${r.din === gasto() ? 'Gastou tudo.' : `Sobrou ${reais(r.din - gasto())}.`}`, escrita().replace('?', r.din - gasto()));
        };
        pinta();
      }
      ({ lista, troco, bolso })[j]();
    }

    function fim(j, fase, erros) {
      const n = estrelas(erros), e = D.est[j], tem = fase + 1 < FASES[j].length;
      e[fase] = Math.max(e[fase], n); api.salva(); api.titulo(JOGOS[j].nome); api.volta = () => { fases(j); return true; };
      som.vitoria();
      const el = tela(`<div class="mk mk-fim m-${JOGOS[j].cor}"><h2>Fase ${fase + 1} vencida!</h2><div class="grandes">${notas(n)}</div><p>${n === 3 ? 'Tudo certo de primeira.' : 'Quer 3 estrelas? Jogue de novo sem errar.'}</p>${tem ? '<button type="button" class="botao" id="mk-prox">Próxima fase</button>' : ''}<button type="button" class="botao vidro" id="mk-rep">Jogar de novo</button><button type="button" class="botao vidro" id="mk-fases">Ver as fases</button></div>`);
      api.premia(n, el.querySelector('.grandes'));
      if (tem) el.querySelector('#mk-prox').onclick = () => { som.toque(); joga(j, fase + 1); };
      el.querySelector('#mk-rep').onclick = () => { som.toque(); joga(j, fase); };
      el.querySelector('#mk-fases').onclick = () => { som.toque(); fases(j); };
    }
    menu();
  }
  raiz.Mercado = Object.assign(Mercado, { abre });
})(this);
