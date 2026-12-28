// Motor dos duelos: só dados e contas, sem tela. Roda no navegador e no Node (testes).
// Cada golpe tem um alvo (o escudo do inimigo) e uma mão de cartas. Vale qualquer combinação que dê o alvo exato.
(function (raiz) {
  const faixa = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const semZero = n => faixa(-n, n).filter(Boolean);
  // As luzes acompanham cada carta sempre. ver: 2 = além delas, diz o total parcial; 1 = a criança conta.
  const MUNDOS = [
    { id: 'soma', lugar: 'Costa Partida', sinal: '+', habilidade: 'Soma', fases: [
      { nome: 'Primeira faísca', tipo: 'soma', ini: [0, 0], alvo: [3, 7], n: [2], cartas: faixa(1, 5), mao: 4, ver: 2 },
      { nome: 'Maré baixa', tipo: 'soma', ini: [0, 0], alvo: [6, 10], n: [2], cartas: faixa(1, 8), mao: 4, ver: 1 },
      { nome: 'Fechar o dez', tipo: 'soma', ini: [2, 7], alvo: [10, 10], n: [1, 2], cartas: faixa(1, 8), mao: 4, ver: 1 },
      { nome: 'Maré alta', tipo: 'soma', ini: [0, 0], alvo: [11, 16], n: [2], cartas: faixa(2, 9), mao: 5, ver: 1 },
      { nome: 'Três ondas', tipo: 'soma', ini: [0, 0], alvo: [12, 20], n: [3], cartas: faixa(1, 9), mao: 5, ver: 1 },
      { nome: 'Rei Espinhal', mistura: [['soma', 1], ['soma', 2], ['soma', 3], ['soma', 4]], ver: 1 }] },
    { id: 'tirar', lugar: 'Picos do Vento', sinal: '−', habilidade: 'Subtração', fases: [
      { nome: 'Primeiro sopro', tipo: 'tirar', ini: [4, 8], alvo: [1, 6], n: [1], cartas: faixa(-6, -1), mao: 4, ver: 2 },
      { nome: 'Duas rajadas', tipo: 'tirar', ini: [6, 10], alvo: [0, 5], n: [2], cartas: faixa(-7, -1), mao: 4, ver: 1 },
      { nome: 'Descer do dez', tipo: 'tirar', ini: [11, 14], alvo: [4, 9], n: [1, 2], cartas: faixa(-9, -1), mao: 4, ver: 1 },
      { nome: 'Vento forte', tipo: 'tirar', ini: [12, 18], alvo: [3, 9], n: [2], cartas: faixa(-9, -1), mao: 5, ver: 1 },
      { nome: 'Três rajadas', tipo: 'tirar', ini: [14, 20], alvo: [0, 8], n: [3], cartas: faixa(-9, -1), mao: 5, ver: 1 },
      { nome: 'Rasga-Vento', mistura: [['tirar', 1], ['tirar', 2], ['tirar', 3], ['tirar', 4], ['soma', 3]], ver: 1 }] },
    { id: 'linha', lugar: 'Fossa Abissal', sinal: '±', habilidade: 'Abaixo de zero', fases: [
      { nome: 'Mergulho', tipo: 'linha', lim: 5, ini: [1, 4], alvo: [-5, -1], n: [1], cartas: faixa(-9, -1), mao: 4, ver: 2 },
      { nome: 'Subir do fundo', tipo: 'linha', lim: 5, ini: [-5, -1], alvo: [-3, 5], sobe: true, n: [1], cartas: faixa(1, 9), mao: 4, ver: 2 },
      { nome: 'Sobe e desce', tipo: 'linha', lim: 5, ini: [-4, 4], alvo: [-5, 5], n: [1], cartas: semZero(8), mao: 5, ver: 1, cruza: true },
      { nome: 'Dois saltos', tipo: 'linha', lim: 5, ini: [-4, 4], alvo: [-5, 5], n: [2], cartas: semZero(7), mao: 4, ver: 1 },
      { nome: 'Mar aberto', tipo: 'linha', lim: 6, ini: [-5, 5], alvo: [-6, 6], n: [1, 2], cartas: semZero(8), mao: 5, ver: 1, cruza: true },
      { nome: 'Abocanhor', mistura: [['linha', 2], ['linha', 3], ['linha', 4]], ver: 1 }] },
    { id: 'par', lugar: 'Cratera do Eclipse', sinal: '+−', habilidade: 'Contas com negativos', fases: [
      { nome: 'Virar zero', tipo: 'par', ini: [2, 6], alvo: [0, 0], n: [1, 2], cartas: faixa(-6, -1), mao: 4, ver: 2 },
      { nome: 'Sobra sol', tipo: 'par', ini: [0, 0], alvo: [1, 4], n: [2], cartas: semZero(6), mao: 4, ver: 1, opostos: true },
      { nome: 'Sobra gelo', tipo: 'par', ini: [0, 3], alvo: [-5, -1], n: [1, 2], cartas: semZero(7), mao: 4, ver: 1 },
      { nome: 'Dentro do frio', tipo: 'par', ini: [-6, -2], alvo: [-4, 4], n: [1, 2], cartas: semZero(6), mao: 4, ver: 1 },
      { nome: 'Tirar gelo', tipo: 'par', ini: [-6, -1], alvo: [-4, 4], n: [1], sobe: true, cartas: semZero(6), mao: 4, ver: 1, tira: true },
      { nome: 'Naja do Eclipse', mistura: [['par', 2], ['par', 3], ['par', 4], ['linha', 3]], ver: 1 }] },
    { id: 'vezes', lugar: 'Selva das Lâminas', sinal: '×', habilidade: 'Multiplicação', fases: [
      { nome: 'De 2 em 2', tipo: 'vezes', a: [2, 2], b: [2, 6], mao: 4, ver: 2 },
      { nome: 'De 5 em 5', tipo: 'vezes', a: [5, 5], b: [2, 6], mao: 4, ver: 1 },
      { nome: 'De 3 em 3', tipo: 'vezes', a: [3, 3], b: [2, 6], mao: 4, ver: 1 },
      { nome: 'De 4 em 4', tipo: 'vezes', a: [4, 4], b: [2, 6], mao: 4, ver: 1 },
      { nome: 'Lâminas livres', tipo: 'vezes', livre: true, a: [2, 6], b: [2, 6], mao: 4, ver: 1 },
      { nome: 'Rainha Teciã', mistura: [['vezes', 2], ['vezes', 3], ['vezes', 4]], ver: 1 }] },
    { id: 'dividir', lugar: 'Ruínas do Meio', sinal: '÷', habilidade: 'Divisão', fases: [
      { nome: 'Dois portais', tipo: 'dividir', k: [2, 2], q: [2, 6], mao: 4, ver: 2 },
      { nome: 'Três portais', tipo: 'dividir', k: [3, 3], q: [2, 5], mao: 4, ver: 1 },
      { nome: 'Quatro ou cinco', tipo: 'dividir', k: [4, 5], q: [2, 4], mao: 4, ver: 1 },
      { nome: 'Quantos portais?', tipo: 'dividir', modo: 'grupos', k: [2, 5], q: [2, 4], mao: 4, ver: 1 },
      { nome: 'E o que sobra?', tipo: 'dividir', modo: 'resto', k: [3, 5], q: [2, 4], mao: 4, ver: 1 },
      { nome: 'Rei Oco', mistura: [['dividir', 1], ['dividir', 2], ['dividir', 3], ['dividir', 4], ['vezes', 4]], ver: 1 }] },
  ];

  const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const um = (r, v) => v[Math.floor(r() * v.length)];
  const embaralha = (r, v) => { v = v.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
  const num = n => (n < 0 ? '−' + -n : String(n));
  const soma = v => v.reduce((a, b) => a + b, 0);
  const porSoma = q => q.tipo !== 'vezes' && q.tipo !== 'dividir';

  function combos(v, n, alvo, de = 0) {
    if (n === 0) return alvo === 0 ? [[]] : [];
    const s = [];
    for (let i = de; i <= v.length - n; i++) for (const c of combos(v, n - 1, alvo - v[i], i + 1)) s.push([v[i], ...c]);
    return s;
  }
  const completa = (r, certas, monte, mao) => embaralha(r, certas.concat(embaralha(r, monte.filter(v => !certas.includes(v))).slice(0, mao - certas.length)));

  function montaSoma(f, r) {
    for (let t = 0; t < 500; t++) {
      const ini = entre(r, ...f.ini), alvo = entre(r, ...f.alvo), falta = alvo - ini, n = um(r, f.n);
      if (!falta || (f.sobe && falta < 0) || (f.tipo === 'linha' && ini === 0) || (f.cruza && ini * alvo > 0)) continue;
      let c = combos(f.cartas, n, falta);
      if (f.opostos) c = c.filter(x => x[0] * x[1] < 0);
      if (!c.length) continue;
      const certas = um(r, c);
      const monte = f.cartas.filter(v => f.n.includes(1) || v !== falta); // sem carta que resolve sozinha quando a fase pede duas
      let cartas = completa(r, certas, monte, f.mao).map(v => ({ v, k: f.tipo === 'par' ? (v > 0 ? 'sol' : 'gelo') : 'n' }));
      if (f.tira) cartas = cartas.map(x => (certas.includes(x.v) || r() < .5 ? { v: x.v, k: x.v > 0 ? 'tiraGelo' : 'tiraSol' } : x));
      return { tipo: f.tipo, ini, alvo, cartas, lim: f.lim };
    }
    throw Error('fase sem solução: ' + f.nome);
  }
  function montaVezes(f, r) {
    const a = entre(r, ...f.a); let b;
    do b = entre(r, ...f.b); while (f.livre && b === a);
    return { tipo: 'vezes', a: f.livre ? null : a, alvo: a * b, vagas: f.livre ? 2 : 1, cartas: completa(r, f.livre ? [a, b] : [b], faixa(2, 7), f.mao).map(v => ({ v, k: 'n' })) };
  }
  function montaDividir(f, r) {
    const modo = f.modo || 'cada'; let k = entre(r, ...f.k), c = entre(r, ...f.q), s = 0;
    if (modo === 'resto') do { k = entre(r, ...f.k); c = entre(r, ...f.q); s = entre(r, 1, k - 1); } while (s === c);
    const certas = modo === 'grupos' ? [k] : modo === 'resto' ? [c, s] : [c];
    return { tipo: 'dividir', modo, k: modo === 'grupos' ? null : k, cada: modo === 'grupos' ? c : null, resto: s, alvo: k * c + s, vagas: certas.length, cartas: completa(r, certas, faixa(1, 6), f.mao).map(v => ({ v, k: 'n' })) };
  }

  function golpe(mundo, fase, r = Math.random, evita = []) {
    const f = MUNDOS.find(m => m.id === mundo).fases[fase]; let q;
    for (let t = 0; t < 80; t++) {
      const [w, i] = f.mistura ? um(r, f.mistura) : [mundo, fase], g = MUNDOS.find(m => m.id === w).fases[i];
      q = g.tipo === 'vezes' ? montaVezes(g, r) : g.tipo === 'dividir' ? montaDividir(g, r) : montaSoma(g, r);
      q.hab = w; q.ver = f.ver;
      q.chave = [q.tipo, q.modo || '', q.ini, q.a, q.k, q.cada, q.alvo].join(' ');
      if (!evita.includes(q.chave)) break;
    }
    return q;
  }

  const valores = (q, ids) => ids.map(i => q.cartas[i].v);
  // Quanto dá a escolha: soma final, total de lâminas ou energia usada.
  function total(q, ids) {
    const v = valores(q, ids);
    if (porSoma(q)) return q.ini + soma(v);
    if (q.tipo === 'vezes') return q.a ? q.a * (v[0] || 0) : (v[0] || 0) * (v[1] || (v.length ? 1 : 0));
    return (q.k || v[0] || 0) * (q.cada || v[0] || 0) + (q.modo === 'resto' ? v[1] || 0 : 0);
  }
  function certo(q, ids) {
    if (porSoma(q)) return ids.length > 0 && total(q, ids) === q.alvo;
    if (ids.length !== q.vagas) return false;
    return total(q, ids) === q.alvo && !(q.modo === 'resto' && q.cartas[ids[1]].v >= q.k);
  }
  function solucoes(q) {
    const n = q.cartas.length, s = [];
    if (porSoma(q)) { for (let b = 1; b < 1 << n; b++) { const ids = faixa(0, n - 1).filter(i => b >> i & 1); if (certo(q, ids)) s.push(ids); } return s.sort((a, b) => a.length - b.length); }
    for (let i = 0; i < n; i++) { if (q.vagas === 1) { if (certo(q, [i])) s.push([i]); } else for (let j = 0; j < n; j++) if (i !== j && certo(q, [i, j])) s.push([i, j]); }
    return s;
  }
  // Reator de sóis e gelos. Tirar o que não tem faz nascer pares (que valem zero) até dar.
  function reator(q, ids) {
    let sol = Math.max(0, q.ini), gelo = Math.max(0, -q.ini), pares = 0;
    for (const i of ids) {
      const { v, k } = q.cartas[i], n = Math.abs(v);
      if (k === 'sol') sol += n; else if (k === 'gelo') gelo += n;
      else { const tem = k === 'tiraGelo' ? gelo : sol, falta = Math.max(0, n - tem); sol += falta; gelo += falta; pares += falta; if (k === 'tiraGelo') gelo -= n; else sol -= n; }
    }
    return { sol, gelo, pares };
  }
  const pecaConta = c => (c.k === 'gelo' ? ['+', `(${num(c.v)})`] : c.k === 'tiraGelo' ? ['−', `(${num(-c.v)})`] : c.k === 'tiraSol' ? ['−', num(-c.v)] : [c.v < 0 ? '−' : '+', String(Math.abs(c.v))]);
  // A conta escrita, para mostrar e para o registro dos pais. '?' = ainda não escolhido.
  function conta(q, ids, mostra) {
    const v = valores(q, ids), h = i => (v[i] === undefined ? '?' : num(v[i])), fim = mostra ? num(total(q, ids)) : '?';
    const op = q.tipo === 'tirar' || (q.tipo === 'linha' && q.cartas.every(c => c.v < 0)) ? '−' : '+', casas = n => Array.from({ length: n }, () => [op, '?']).flat();
    if (porSoma(q)) {
      const base = q.ini !== 0 || q.tipo === 'linha';
      // Enquanto monta: uma casa vazia por carta que ainda falta. Sem caminho até o escudo (ou já completo): '= ?'.
      // Só pelo caminho curto: não pede três cartas quando uma ou duas resolvem.
      const t = solucoes(q), s = !mostra && !certo(q, ids) && t.filter(x => x.length <= Math.max(2, (t[0] || []).length) && ids.every(i => x.includes(i))).sort((a, b) => a.length - b.length)[0];
      if (!ids.length) { const c = casas(s.length); return [...(base ? [num(q.ini)] : []), ...(base ? c : c.slice(1)), '=', num(q.alvo)]; }
      const p = ids.flatMap(i => pecaConta(q.cartas[i]));
      if (base) p.unshift(num(q.ini)); else if (p[0] === '+') p.shift();
      return s ? [...p, ...casas(s.length - ids.length), '=', num(q.alvo)] : [...p, '=', fim];
    }
    if (q.tipo === 'vezes') return [...(q.a ? [num(q.a), '×', h(0)] : [h(0), '×', h(1)]), '=', v.length === q.vagas ? fim : num(q.alvo)];
    return [num(q.alvo), '÷', q.k ? num(q.k) : h(0), '=', q.cada ? num(q.cada) : h(0), ...(q.modo === 'resto' ? ['sobra', h(1)] : [])];
  }
  const falta = (d, passado) => (passado ? (d === 1 ? 'Faltou 1' : `Faltaram ${d}`) : d === 1 ? 'Falta 1' : `Faltam ${d}`);
  // O que dizer quando não deu: sempre mostra a diferença, nunca só "errado".
  function aviso(q, ids) {
    if (q.modo === 'resto') {
      const [c, s] = valores(q, ids), sobra = q.alvo - q.k * c;
      return sobra < 0 ? `Não dá: ${q.k} portais com ${c} pedem ${q.k * c}.` : sobra >= q.k ? 'Ainda dá para pôr mais em cada portal.' : sobra === 0 ? 'Não sobra nada.' : `${sobra === 1 ? 'Sobra' : 'Sobram'} ${sobra}, não ${s}.`;
    }
    const t = total(q, ids), d = Math.abs(q.alvo - t);
    if (q.tipo === 'linha') return `Parou no ${num(t)}. Faltou ${t < q.alvo ? 'subir' : 'descer'} ${d}.`;
    if (q.tipo === 'par') return `Deu ${num(t)}. ${t < q.alvo ? 'Precisa esquentar' : 'Precisa esfriar'} ${d}.`;
    if (q.tipo === 'tirar') return `Ficou ${num(t)}. ${t > q.alvo ? `Tire mais ${d}` : `Tirou ${d} a mais`}.`;
    if (q.tipo === 'dividir') return t < q.alvo ? `Usou ${t}. Ainda há ${d} para repartir.` : `Isso pede ${t}. ${falta(d)}.`;
    return `Deu ${t}. ${t < q.alvo ? falta(d, true) : `Passou ${d}`}.`;
  }

  const estrelas = erros => (erros === 0 ? 3 : erros <= 2 ? 2 : 1);
  const nivel = xp => { let n = 1; while (n < 30 && xp >= 10 * n * (n + 1)) n++; return n; }; // 20, 60, 120, 200...
  const xpDe = n => 10 * n * (n - 1);
  const forma = n => (n >= 7 ? 3 : n >= 3 ? 2 : 1);

  const api = { MUNDOS, golpe, total, certo, solucoes, reator, conta, aviso, falta, estrelas, nivel, xpDe, forma, num, porSoma };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Mat = api;
})(typeof window === 'undefined' ? globalThis : window);
