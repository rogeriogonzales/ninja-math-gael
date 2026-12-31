// Dojo: as contas com coisas do dia a dia, para pegar e mexer com o dedo.
// Primeira metade: histórias e regras (rodam no Node, testes/test_dojo.js). Segunda: desenho e toque.
(function (raiz) {
  const num = v => (v < 0 ? '−' + -v : '' + v), neg = v => (v ? `(−${v})` : '0'), cheio = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)), pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const OPS = {
    soma: { nome: 'Soma', sinal: '+', cor: 'soma' }, tirar: { nome: 'Subtração', sinal: '−', cor: 'tirar' }, vezes: { nome: 'Multiplicação', sinal: '×', cor: 'vezes' },
    dividir: { nome: 'Divisão', sinal: '÷', cor: 'dividir' }, negativos: { nome: 'Positivo e negativo', sinal: '±', cor: 'linha' },
  };

  // ---------- como cada coisa se mexe ----------
  // ini: estado inicial · age: um gesto (de onde, qual, para onde; para = null é um toque) · feito: a cena já conta a história?
  // passo: o próximo gesto certo (move a mãozinha e os testes) · fala: o que acabou de acontecer · vivo: a conta do que está na tela (modo livre)
  const nega = false;
  const GESTO = {
    // Liga e desliga. m = quantos a história pede; fixos = os primeiros, que já vêm ligados.
    tocar: {
      ini: p => ({ on: cheio(p.n, i => (p.op === 'soma' ? i < p.x : p.op !== 'vezes')) }),
      mexidos: (p, s) => s.on.filter((v, i) => v !== (p.op === 'soma' ? i < p.x : p.op !== 'vezes')).length,
      age: (p, s, z, i) => { if (p.op === 'soma' && i < p.x) return nega; s.on[i] = !s.on[i]; return true; },
      feito: (p, s) => GESTO.tocar.mexidos(p, s) === p.m,
      passo: (p, s) => { const k = GESTO.tocar.mexidos(p, s), base = i => (p.op === 'soma' ? i < p.x : p.op !== 'vezes'); let i = k < p.m ? s.on.findIndex((v, j) => v === base(j) && !(p.op === 'soma' && j < p.x)) : s.on.findIndex((v, j) => v !== base(j)); return { z: 'un', i, para: null }; },
      fala: (p, s) => { const k = GESTO.tocar.mexidos(p, s); return k > p.m ? `${p.fez(k)} A história pede ${p.m}.` : p.fez(k); },
      vivo: (p, s) => { const k = GESTO.tocar.mexidos(p, s); return { soma: [p.x, '+', k, '=', p.x + k], tirar: [p.n, '−', k, '=', p.n - k], vezes: [k, '×', p.y, '=', k * p.y], negativos: [num(p.n - p.y), '−', neg(k), '=', num(p.n - p.y + k)] }[p.op]; },
    },
    // Leva unidades de um lugar para outro (e de volta).
    mover: {
      ini: p => ({ foi: cheio(p.n, () => false) }),
      age: (p, s, z, i, para) => { const vai = para === null ? !s.foi[i] : para === 'cesto'; if (s.foi[i] === vai) return nega; s.foi[i] = vai; return true; },
      k: s => s.foi.filter(Boolean).length,
      feito: (p, s) => GESTO.mover.k(s) === p.m,
      passo: (p, s) => (GESTO.mover.k(s) < p.m ? { z: 'un', i: s.foi.indexOf(false), para: 'cesto' } : { z: 'un', i: s.foi.lastIndexOf(true), para: 'pilha' }),
      fala: (p, s) => { const k = GESTO.mover.k(s); return k > p.m ? `${p.fez(k)} A história pede ${p.m}.` : p.fez(k); },
      vivo: (p, s) => { const k = GESTO.mover.k(s); return p.op === 'soma' ? [p.x, '+', k, '=', p.x + k] : [p.x, '−', k, '=', p.x - k]; },
    },
    // Junta grupos inteiros. Tocar num prato cheio separa de novo.
    juntar: {
      ini: p => ({ g: p.partes.map((_, i) => [i]) }),
      age: (p, s, z, i, para) => {
        if (para === null) { if (s.g[i].length > 1) { const [a, ...r] = s.g[i]; s.g.splice(i, 1, [a], ...r.map(x => [x])); return true; } if (s.g.length < 2) return nega; para = 'prato-' + (i + 1) % s.g.length; }
        const j = +String(para).split('-')[1]; if (!(j >= 0) || j === i || !s.g[j]) return nega; s.g[j].push(...s.g[i]); s.g.splice(i, 1); return true;
      },
      feito: (p, s) => s.g.length === 1, passo: () => ({ z: 'prato', i: 0, para: 'prato-1' }),
      fala: (p, s) => (s.g.length === 1 ? 'Tudo num prato só.' : `Faltam ${s.g.length} pratos virarem 1.`),
      // cada prato juntado some da conta; com um só, a conta inteira e o total
      vivo: (p, s) => { const um = s.g.length === 1, v = um ? p.partes : s.g.map(g => g.reduce((t, i) => t + p.partes[i], 0)); return [...v.flatMap((x, i) => (i ? ['+', x] : [x])), '=', um ? p.certo : '?']; },
    },
    // Um grupo pronto para cada um.
    servir: {
      ini: p => ({ tem: cheio(p.x, () => false) }),
      age: (p, s, z, i, para) => {
        if (z === 'bandeja') { const j = para === null ? s.tem.indexOf(false) : /^quem-/.test(para) ? +para.split('-')[1] : -1; if (!(j >= 0 && j < p.x) || s.tem[j]) return nega; s.tem[j] = true; return true; }
        if (!s.tem[i]) return nega; if (para !== null && /^quem-/.test(para)) { const j = +para.split('-')[1]; if (!(j < p.x) || s.tem[j]) return nega; s.tem[j] = true; } s.tem[i] = false; return true;
      },
      k: s => s.tem.filter(Boolean).length, feito: (p, s) => GESTO.servir.k(s) === p.x,
      passo: (p, s) => ({ z: 'bandeja', i: 0, para: 'quem-' + s.tem.indexOf(false) }),
      fala: (p, s) => { const k = GESTO.servir.k(s); return k === p.x ? 'Todo mundo servido.' : `${k} de ${p.x} com bandeja.`; },
      vivo: (p, s) => { const k = GESTO.servir.k(s); return [k, '×', p.y, '=', k * p.y]; },
    },
    // Estica uma barra com o dedo.
    barra: {
      ini: () => ({ l: 1, c: 1 }), age: (p, s, z, i) => { const l = Math.min(p.maxL, Math.floor(i / 100)), c = Math.min(p.maxC, i % 100); if (l < 1 || c < 1 || (l === s.l && c === s.c)) return nega; s.l = l; s.c = c; return true; },
      feito: (p, s) => s.l === p.x && s.c === p.y, passo: p => ({ z: 'barra', i: p.x * 100 + p.y, para: null }),
      fala: (p, s) => `${pl(s.l, 'fileira', 'fileiras')} de ${s.c}.` + (s.l === p.y && s.c === p.x && p.x !== p.y ? ' Quase: ela está deitada.' : ''),
      vivo: (p, s) => [s.l, '×', s.c, '=', s.l * s.c],
    },
    // Reparte um por um. em[u] = com quem está a unidade (−1 = na mesa).
    repartir: {
      ini: p => ({ em: cheio(p.x, () => -1) }), conta: (p, s) => cheio(p.y, j => s.em.filter(e => e === j).length), mesa: s => s.em.filter(e => e < 0).length,
      age: (p, s, z, i, para) => {
        const c = GESTO.repartir.conta(p, s);
        if (z === 'rodada') { if (GESTO.repartir.mesa(s) < p.y) return nega; for (let j = 0; j < p.y; j++) s.em[s.em.indexOf(-1)] = j; return true; }
        const u = z === 'mesa' ? s.em.indexOf(-1) : s.em.lastIndexOf(i); if (u < 0) return nega;
        const j = para === null ? (z === 'mesa' ? c.indexOf(Math.min(...c)) : -1) : para === 'mesa' ? -1 : +String(para).split('-')[1]; if (!(j >= -1 && j < p.y) || s.em[u] === j) return nega; s.em[u] = j; return true;
      },
      feito: (p, s) => GESTO.repartir.mesa(s) === p.x % p.y && new Set(GESTO.repartir.conta(p, s)).size === 1,
      passo: (p, s) => { const c = GESTO.repartir.conta(p, s); if (c[0] && new Set(c).size === 1 && GESTO.repartir.mesa(s) >= p.y) return { z: 'rodada', i: 0, para: null }; /* depois da primeira volta, o botão */ const alto = c.findIndex(v => v > Math.floor(p.x / p.y)); return alto >= 0 ? { z: 'quem', i: alto, para: Math.min(...c) < Math.floor(p.x / p.y) ? 'quem-' + c.indexOf(Math.min(...c)) : 'mesa' } : { z: 'mesa', i: 0, para: 'quem-' + c.indexOf(Math.min(...c)) }; },
      fala: (p, s) => { const c = GESTO.repartir.conta(p, s), m = GESTO.repartir.mesa(s), igual = new Set(c).size === 1; return GESTO.repartir.feito(p, s) ? (m ? 'Está igual, e não dá mais uma volta.' : 'Acabou, e está igual para todos.') : igual ? `Igual até aqui. ${m} na mesa.${c[0] === 1 && m >= p.y ? ' O botão dá mais 1 para cada.' : ''}` : m ? `Alguém está com menos. ${m} na mesa.` : 'Não está igual ainda. Arraste de um para o outro.'; },
      vivo: (p, s) => { const c = GESTO.repartir.conta(p, s), igual = new Set(c).size === 1, m = GESTO.repartir.mesa(s); return GESTO.repartir.feito(p, s) ? [p.x, '÷', p.y, '=', c[0], ...(m ? ['sobra', m] : [])] : [p.x - m, '÷', p.y, '=', igual ? c[0] : '?']; },
    },
    // A caixa pega um grupo de cada vez.
    encaixotar: {
      ini: () => ({ n: 0 }), resta: (p, s) => p.x - s.n * p.y,
      age: (p, s, z, i, para) => { if (z === 'caixa') { if (!s.n || (para !== null && para !== 'mesa')) return nega; s.n--; return true; } if ((para !== null && para !== 'mesa') || GESTO.encaixotar.resta(p, s) < p.y) return nega; s.n++; return true; },
      feito: (p, s) => GESTO.encaixotar.resta(p, s) < p.y, passo: () => ({ z: 'vazia', i: 0, para: 'mesa' }),
      fala: (p, s) => { const r = GESTO.encaixotar.resta(p, s); return `${s.n === 1 ? '1 caixa cheia' : s.n + ' caixas cheias'}. ${r ? `${r === 1 ? 'Resta' : 'Restam'} ${r}.` : 'Não sobrou nada.'}`; },
      vivo: (p, s) => { const r = GESTO.encaixotar.resta(p, s); return r && GESTO.encaixotar.feito(p, s) ? [p.x, '÷', p.y, '=', s.n, 'sobra', r] : [s.n * p.y, '÷', p.y, '=', s.n]; },
    },
    // Sobe e desce por andares ou graus.
    reta: {
      ini: p => ({ v: p.x }), age: (p, s, z, i) => { const v = Math.max(-p.lim, Math.min(p.lim, i)); if (v === s.v) return nega; s.v = v; return true; },
      feito: (p, s) => s.v === p.x + p.y, passo: (p, s) => ({ z: 'reta', i: s.v + Math.sign(p.x + p.y - s.v), para: null }),
      fala: (p, s) => { const d = s.v - p.x; return !d ? p.parado : `${d > 0 ? p.sobe : p.desce} ${Math.abs(d)}.`; },
      vivo: (p, s) => { const d = s.v - p.x; return [num(p.x), d < 0 ? '−' : '+', Math.abs(d), '=', num(s.v)]; },
    },
    // Um de cada lado formam par e se anulam (ou se comparam). a[i], b[i] = número do par, ou 0.
    par: {
      ini: p => ({ a: cheio(p.x, () => 0), b: cheio(p.y, () => 0), n: 0 }),
      age: (p, s, z, i, para) => {
        const L = z === 'a' ? s.a : s.b, O = z === 'a' ? s.b : s.a, o = z === 'a' ? 'b' : 'a';
        if (L[i]) { if (para !== null) return nega; const k = L[i]; O[O.indexOf(k)] = 0; L[i] = 0; return true; }
        if (para !== null && para[0] !== o) return nega; let j = para === null ? -1 : +(para.split('-')[1] || -1); if (!(j >= 0) || O[j]) j = O.indexOf(0); if (j < 0) return nega; L[i] = O[j] = ++s.n; return true;
      },
      feito: (p, s) => !s.a.includes(0) || !s.b.includes(0), passo: (p, s) => ({ z: 'a', i: s.a.indexOf(0), para: 'b-' + s.b.indexOf(0) }),
      fala: (p, s) => { const k = s.a.filter(Boolean).length; return GESTO.par.feito(p, s) ? 'Acabaram os pares.' : k ? pl(k, p.umPar, p.varios) + '.' : 'Nenhum par ainda.'; },
      // o que ainda está aceso dos dois lados; quando acabam os pares, a conta inteira e o resultado
      vivo: (p, s) => { if (GESTO.par.feito(p, s)) return [...p.conta, '=', num(p.certo)]; const k = s.a.filter(Boolean).length; return [p.x - k, p.conta[1], p.conta[1] === '+' ? neg(p.y - k) : p.y - k, '=', '?']; },
    },
  };

  // ---------- as experiências ----------
  // nums: números por nível (0, 1, 2) · faz: monta a história · livre: o que dá para mudar no modo livre [rótulo, qual, menor, maior, 'x' = nunca passa de x]
  const EXP = [
    { id: 'luzes', op: 'soma', nome: 'Luzes da rua', fig: 'luz', como: 'Toque numa luz apagada.', nums: [[2, 5, 2, 4], [4, 9, 3, 6], [7, 12, 4, 8]], livre: [['acesas', 'x', 0, 12], ['apagadas', 'y', 1, 10]],
      faz: (x, y, livre) => ({ g: 'tocar', fig: 'luz', n: x + y + (livre ? 0 : 2), m: y, conta: [x, '+', y], certo: x + y, texto: `A rua tem ${x} luzes acesas. Acenda mais ${y}.`, pede: 'Quantas ficam acesas?', fez: k => (k ? `Acendeu mais ${k}.` : 'Nenhuma luz nova.'), ideia: 'Acender mais é somar.' }) },
    { id: 'cofre', op: 'soma', nome: 'Cofrinho', fig: 'moeda', como: 'Arraste uma moeda até o cofrinho.', nums: [[2, 6, 2, 4], [5, 9, 3, 7], [8, 14, 4, 8]], livre: [['no cofrinho', 'x', 0, 12], ['fora', 'y', 1, 10]],
      faz: (x, y, livre) => ({ g: 'mover', fig: 'moeda', n: y + (livre ? 0 : 2), m: y, base: x, zonas: ['Suas moedas', 'Cofrinho'], conta: [x, '+', y], certo: x + y, texto: `O cofrinho tem ${x} moedas. Guarde mais ${y}.`, pede: 'Quantas ficam lá dentro?', fez: k => (k ? `Guardou ${k}.` : 'Nada guardado ainda.'), ideia: 'Juntar é somar.' }) },
    { id: 'ovos', op: 'soma', nome: 'Caixa de 10', fig: 'ovo', como: 'Arraste os ovos. Primeiro enche a caixa de 10.', nums: [[6, 9, 3, 5], [7, 9, 4, 8], [8, 9, 6, 9]], livre: [['na caixa', 'x', 0, 10], ['fora', 'y', 1, 10]],
      faz: (x, y) => ({ g: 'mover', fig: 'ovo', dez: true, n: y, m: y, base: x, zonas: ['Chegaram', 'Caixas de 10'], conta: [x, '+', y], certo: x + y, texto: `A caixa tem ${x} ovos. Chegaram mais ${y}.`, pede: 'Quantos ovos são?', fez: k => (x + k < 10 ? `Faltam ${10 - x - k} para encher a caixa.` : x + k === 10 ? 'Uma caixa cheia: 10!' : `Uma caixa cheia e mais ${x + k - 10}.`), ideia: x + y > 10 ? `10 e mais ${x + y - 10}.` : 'Completar o 10 ajuda a somar.' }) },
    { id: 'pratos', op: 'soma', nome: 'Pratos', fig: 'brigadeiro', como: 'Arraste um prato para cima do outro.', nums: [[2, 4, 2, 4], [3, 6, 2, 6], [4, 8, 3, 7]], livre: [['um prato', 'x', 1, 9], ['outro', 'y', 1, 9]],
      faz: (x, y, livre, r = 0) => { const t = [x, y, livre ? 2 : 2 + (r + x) % 4]; // no modo livre o terceiro prato não muda sozinho
         return { g: 'juntar', fig: 'brigadeiro', partes: t, conta: [t[0], '+', t[1], '+', t[2]], certo: t[0] + t[1] + t[2], texto: `Três pratos têm ${t[0]}, ${t[1]} e ${t[2]} brigadeiros.`, pede: 'Quantos são ao juntar tudo?', ideia: 'Pode juntar em qualquer ordem: dá igual.' }; } },

    { id: 'baloes', op: 'tirar', nome: 'Balões', fig: 'balao', como: 'Toque no balão para estourar.', nums: [[5, 8, 2, 4], [8, 13, 3, 6], [12, 18, 4, 9]], livre: [['balões', 'x', 1, 20]],
      faz: (x, y) => ({ g: 'tocar', fig: 'balao', n: x, m: y, conta: [x, '−', y], certo: x - y, texto: `A festa tem ${x} balões. Estoure ${y}.`, pede: 'Quantos sobram?', fez: k => (k ? `Estourou ${k}.` : 'Todos cheios.'), ideia: 'Tirar é subtrair.' }) },
    { id: 'fruteira', op: 'tirar', nome: 'Fruteira', fig: 'maca', como: 'Arraste a maçã até o prato.', nums: [[5, 8, 2, 4], [8, 12, 3, 6], [11, 16, 4, 8]], livre: [['maçãs', 'x', 1, 18]],
      faz: (x, y) => ({ g: 'mover', fig: 'maca', n: x, m: y, base: 0, zonas: ['Fruteira', 'Prato'], conta: [x, '−', y], certo: x - y, texto: `A fruteira tem ${x} maçãs. Sirva ${y} no prato.`, pede: 'Quantas ficam na fruteira?', fez: k => (k ? `${k} no prato.` : 'O prato está vazio.'), ideia: 'O que saiu de lá foi subtraído.' }) },
    { id: 'carrinhos', op: 'tirar', nome: 'Comparar', fig: 'carro', como: 'Arraste um carrinho seu até o do amigo.', nums: [[4, 6, 2, 3], [6, 9, 3, 5], [8, 10, 3, 7]], livre: [['seus', 'x', 1, 10], ['do amigo', 'y', 1, 10]],
      faz: (x, y) => ({ g: 'par', figA: 'carro', figB: 'carroB', x, y, conta: [x, '−', y], certo: x - y, zonas: ['Seus', 'Do amigo'], umPar: 'par', varios: 'pares', texto: `Você tem ${x} carrinhos. Seu amigo tem ${y}.`, pede: 'Quantos você tem a mais?', ideia: 'A diferença também é subtração.' }) },

    { id: 'festa', op: 'vezes', nome: 'Festa', fig: 'crianca', como: 'Arraste a bandeja até uma criança.', primeiro: [3, 2], nums: [[2, 3, 2, 3], [3, 4, 2, 5], [4, 6, 3, 5]], livre: [['crianças', 'x', 1, 6], ['na bandeja', 'y', 1, 6]],
      faz: (x, y) => ({ g: 'servir', fig: 'brigadeiro', x, y, conta: [x, '×', y], certo: x * y, texto: `A festa tem ${x} crianças. Cada uma come ${y} brigadeiros.`, pede: 'Quantos brigadeiros precisa?', ideia: `É o ${y} repetido ${x} vezes.` }) },
    { id: 'chocolate', op: 'vezes', nome: 'Chocolate', fig: 'chocolate', como: 'Deslize o dedo para esticar a barra.', nums: [[2, 3, 2, 4], [3, 4, 3, 5], [4, 5, 4, 6]], livre: [],
      faz: (x, y) => ({ g: 'barra', x, y, maxL: 6, maxC: 6, conta: [x, '×', y], certo: x * y, texto: `Faça uma barra com ${x} fileiras de ${y}.`, pede: 'Quantos quadradinhos ela tem?', ideia: x === y ? 'Deu um quadrado.' : `${y} × ${x} dá o mesmo tanto.` }) },
    { id: 'garagem', op: 'vezes', nome: 'Garagem', fig: 'roda', como: 'Toque num portão para o carro sair.', nums: [[2, 3, 4, 4], [3, 5, 4, 4], [4, 6, 4, 4]], livre: [['carros', 'x', 1, 6]],
      faz: (x, y, livre) => ({ g: 'tocar', fig: 'garagem', n: x + (livre ? 0 : 2), m: x, y: 4, conta: [x, '×', 4], certo: x * 4, texto: `Tire ${x} carros da garagem. Cada um tem 4 rodas.`, pede: 'Quantas rodas ao todo?', fez: k => (k ? (k === 1 ? 'Saiu 1 carro.' : `Saíram ${k} carros.`) : 'Todos guardados.'), ideia: `É o 4 repetido ${x} vezes.` }) },

    { id: 'repartir', op: 'dividir', nome: 'Repartir', fig: 'brigadeiro', como: 'Arraste da mesa, ou dê 1 para cada.', primeiro: [6, 2], grupos: true, nums: [[2, 3, 2, 4], [2, 4, 2, 5], [3, 4, 3, 6]], livre: [['brigadeiros', 'x', 2, 24], ['crianças', 'y', 1, 6]],
      faz: (x, y) => ({ g: 'repartir', fig: 'brigadeiro', x, y, conta: [x, '÷', y], certo: Math.floor(x / y), texto: `São ${x} brigadeiros para ${y} crianças. Todas comem igual.`, pede: 'Quantos cada uma come?', ideia: 'Repartir igual é dividir.' }) },
    { id: 'caixas', op: 'dividir', nome: 'Caixas', fig: 'lapis', como: 'Arraste a caixa até os lápis.', grupos: true, nums: [[2, 3, 2, 4], [2, 4, 3, 5], [3, 5, 4, 6]], livre: [['lápis', 'x', 3, 30], ['por caixa', 'y', 3, 6]],
      faz: (x, y) => ({ g: 'encaixotar', fig: 'lapis', x, y, conta: [x, '÷', y], certo: Math.floor(x / y), texto: `São ${x} lápis. Cada caixa leva ${y}.`, pede: 'Quantas caixas ficam cheias?', ideia: `O ${y} cabe ${x / y} vezes no ${x}.` }) },
    { id: 'sobra', op: 'dividir', nome: 'A sobra', fig: 'figurinha', como: 'Arraste da mesa, ou dê 1 para cada.', resto: true, nums: [[2, 3, 2, 3], [3, 4, 2, 4], [3, 4, 3, 5]], livre: [['figurinhas', 'x', 2, 24], ['amigos', 'y', 1, 6]],
      faz: (x, y) => ({ g: 'repartir', fig: 'figurinha', x, y, conta: [x, '÷', y, '=', Math.floor(x / y), 'sobra'], certo: x % y, texto: `São ${x} figurinhas para ${y} amigos. Todos ganham igual.`, pede: 'Quantas sobram na mesa?', ideia: 'O que não dá outra volta é a sobra.' }) },

    { id: 'elevador', op: 'negativos', nome: 'Elevador', fig: 'elevador', como: 'Arraste o elevador com o dedo.', reta: 5, livre: [['começo', 'x', -5, 5]],
      faz: (x, y) => ({ g: 'reta', fig: 'elevador', lim: 5, x, y, conta: [num(x), y < 0 ? '−' : '+', Math.abs(y)], certo: x + y, parado: 'O elevador não saiu do lugar.', sobe: 'Subiu', desce: 'Desceu', texto: `Você está no andar ${num(x)} e ${y < 0 ? 'desce' : 'sobe'} ${Math.abs(y)}.`, pede: 'Em que andar vai parar?', ideia: x + y < 0 ? 'Abaixo do térreo, o andar é negativo.' : 'Subir soma, descer tira.' }) },
    { id: 'temperatura', op: 'negativos', nome: 'Temperatura', fig: 'termometro', como: 'Arraste para esfriar ou esquentar.', reta: 6, livre: [['começo', 'x', -6, 6]],
      faz: (x, y) => ({ g: 'reta', fig: 'termometro', lim: 6, x, y, conta: [num(x), y < 0 ? '−' : '+', Math.abs(y)], certo: x + y, parado: 'A temperatura não mudou.', sobe: 'Esquentou', desce: 'Esfriou', texto: `O termômetro marca ${num(x)}. ${y < 0 ? 'De noite esfria' : 'O sol sai e esquenta'} ${Math.abs(y)}.`, pede: 'Quanto ele marca agora?', ideia: x + y < 0 ? 'Mais frio que zero é negativo.' : 'Esquentar soma, esfriar tira.' }) },
    { id: 'solgelo', op: 'negativos', nome: 'Sol e gelo', fig: 'sol', como: 'Arraste um sol até um gelo.', pares: true, nums: [[2, 5, 2, 5], [3, 7, 3, 7], [4, 9, 4, 9]], livre: [['sóis', 'x', 1, 10], ['gelos', 'y', 1, 10]],
      faz: (x, y) => ({ g: 'par', figA: 'sol', figB: 'gelo', x, y, anula: true, conta: [x, '+', neg(y)], certo: x - y, zonas: ['Sol vale +1', 'Gelo vale −1'], umPar: 'par sumiu', varios: 'pares sumiram', texto: `São ${x} sóis e ${y} gelos. Um sol e um gelo se apagam.`, pede: 'Quanto vale o que sobra?', ideia: x < y ? 'Sobrou gelo: o número é negativo.' : x > y ? 'Sobrou sol: o número é positivo.' : 'Um apagou o outro: deu zero.' }) },
    { id: 'cantina', op: 'negativos', nome: 'Devendo', fig: 'conta', como: 'Arraste uma moeda até a conta.', divida: true, nums: [[2, 3, 2, 3], [2, 5, 2, 4], [3, 6, 2, 5]], livre: [['moedas', 'x', 1, 10], ['conta', 'y', 1, 10]],
      faz: (x, y) => ({ g: 'par', figA: 'moeda', figB: 'conta', x, y, anula: true, conta: [x, '−', y], certo: x - y, zonas: ['Suas moedas', 'Conta da cantina'], umPar: 'real pago', varios: 'reais pagos', texto: `Você tem ${x} reais. O lanche custa ${y}.`, pede: 'Com quanto você fica?', ideia: x < y ? `Ficou devendo ${y - x}: isso é ${num(x - y)}.` : 'Pagou tudo.' }) },
    { id: 'perdao', op: 'negativos', nome: 'Sem dívida', fig: 'conta', como: 'Toque no papel da dívida para rasgar.', nums: [[4, 7, 2, 2], [6, 10, 2, 4], [8, 12, 3, 6]], livre: [['moedas', 'x', 2, 12], ['dívida', 'y', 1, 10, 'x']],
      faz: (x, y0, livre, r, y = Math.min(x, y0)) => ({ g: 'tocar', fig: 'divida', n: x, y, m: y, conta: [x - y, '−', neg(y)], certo: x, texto: `Você tem ${x} reais e deve ${y}: só ${x - y} ${x - y === 1 ? 'é seu' : 'são seus'}. A vovó perdoou a dívida!`, pede: 'Quanto é seu agora?', fez: k => (k ? `Rasgou ${k} da dívida.` : 'A dívida ainda está aí.'), ideia: 'Tirar uma dívida é ganhar.' }) },
  ];
  GESTO.tocar.age = (f => (p, s, z, i, para) => (p.fig === 'divida' && i >= p.y ? nega : f(p, s, z, i, para)))(GESTO.tocar.age); // moeda sem dívida em cima não tem o que rasgar
  GESTO.tocar.passo = (f => (p, s) => { if (p.fig !== 'divida') return f(p, s); return { z: 'un', i: s.on.findIndex((v, i) => v && i < p.y), para: null }; })(GESTO.tocar.passo);

  const nivelDe = ok => (ok < 3 ? 0 : ok < 8 ? 1 : 2), acha = id => EXP.find(e => e.id === id);
  const monta = (e, x, y, livre, r) => { const p = { x, y, ...e.faz(x, y, livre, r), op: e.op, exp: e.id, livre: !!livre }; p.chave = p.conta.join(' '); return p; };
  function problema(id, nivel, rnd = Math.random, evita = '') {
    const e = acha(id), de = (m, n) => m + Math.floor(rnd() * (n - m + 1));
    for (let t = 0; ; t++) {
      let x, y;
      if (e.reta) { const L = e.reta; do { x = de(-L, L); y = de(-(4 + nivel * 2), 4 + nivel * 2); } while (Math.abs(y) < 2 || Math.abs(x + y) > L || (nivel === 0 ? x < 1 || y > 0 || x + y > 0 : x > 0 && x + y > 0)); } // sempre mexe com o lado de baixo do zero
      else { const [a, b, c, d] = e.nums[nivel]; x = de(a, b); y = de(c, d); if (e.op === 'dividir') { const g = e.id === 'caixas' ? y : x, q = e.id === 'caixas' ? x : y; x = g * q + (e.resto ? de(1, g - 1) : 0); y = g; } if (e.divida) y = x + y; if (e.pares && x === y && rnd() < .8) continue; }
      const p = monta(e, x, y, false, de(0, 3)); if (p.chave === evita && t < 30) continue; return { ...p, opcoes: opcoes(p, rnd) };
    }
  }
  function opcoes(p, rnd) {
    const c = p.certo, n = p.op === 'negativos', perto = { soma: [c - 1, c + 1, p.x, c + 2], tirar: [c + 1, c - 1, p.y, c + 2], vezes: [c - p.y, c + p.y, p.x + p.y, c + 1], dividir: [c + 1, c - 1, p.y, c + 2], negativos: [-c, c + 1, c - 1, p.x, c + 2] }[p.op];
    const v = [c]; for (const k of [...perto, c + 3, c + 4, c + 5]) if (v.length < 4 && (n || k > 0 || (p.exp === 'sobra' && k === 0)) && !v.includes(k)) v.push(k === 0 ? 0 : k);
    for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v;
  }
  const Dojo = { OPS, EXP, GESTO, problema, monta, acha, nivelDe, num };
  if (typeof module !== 'undefined') { module.exports = Dojo; return; }

  // ---------- figuras ----------
  const FIG = {
    brigadeiro: '<path d="M4 15h16l-3 7H7Z" fill="#e9b8d0"/><circle cx="12" cy="10.500" r="8" fill="#6b3a1e"/><path d="M8 6l2 1M14 4.500l1 2M16 10l2-1M9 12l2-1M13 13l1 2M7 10l-1-2" stroke="#ffd257" stroke-width="1.700" stroke-linecap="round"/>',
    figurinha: '<rect x="4" y="2" width="16" height="20" rx="2" fill="#fff"/><rect x="6" y="4" width="12" height="12" fill="#2f6fce"/><path d="M12 5l1.600 3.400 3.700.4-2.800 2.500.8 3.700L12 13l-3.300 2 .8-3.700-2.800-2.500 3.700-.4Z" fill="#ffd257"/>',
    moeda: '<circle cx="12" cy="12" r="10" fill="#c98a12"/><circle cx="12" cy="11" r="9" fill="#ffd257"/><circle cx="12" cy="11" r="6" fill="none" stroke="#c98a12" stroke-width="1.800"/>',
    bola: '<circle cx="12" cy="12" r="10" fill="#fff"/><path d="M12 7l5 3.600-2 5.800H9l-2-5.800ZM12 2v5M22 11l-5-.4M18 20l-3-3.600M6 20l3-3.600M2 11l5-.4" fill="#17212c" stroke="#17212c" stroke-width="1.500"/>',
    balao: '<path d="M12 1c5 0 8 4 8 8s-4 8-8 9c-4-1-8-5-8-9s3-8 8-8Z" fill="#ff5d7e"/><path d="M12 18l-2 3h4ZM12 21v3" fill="#ff5d7e" stroke="#ff5d7e"/><path d="M8 6q1-2 3-2" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round"/>',
    maca: '<path d="M12 7c3-3 9-1 9 5s-4 10-6 10-2-1-3-1-1 1-3 1-6-4-6-10 6-8 9-5Z" fill="#e8364f"/><path d="M12 7q0-4 2-6" stroke="#7a4a1e" stroke-width="2" fill="none"/><path d="M13 4q4-4 7-1-3 4-7 1Z" fill="#6cc24a"/>',
    lapis: '<path d="M6 5h12v10H6Z" fill="#ffc53d"/><path d="M10 5h4v10h-4Z" fill="#e79a12"/><path d="M6 15h12l-6 8.500Z" fill="#f3d5ad"/><path d="M10 20.700h4l-2 2.800Z" fill="#17212c"/><path d="M6 3h12v3H6Z" fill="#b9c6d2"/><path d="M6 3q0-2.500 2.500-2.500h7Q18 .5 18 3Z" fill="#ff7d9c"/>',
    roda: '<circle cx="12" cy="12" r="10" fill="#6d7f90"/><circle cx="12" cy="12" r="6.500" fill="#17212c"/><circle cx="12" cy="12" r="4" fill="#dfe8f0"/>',
  };
  const COR = ['#e8604f', '#2f8fe0', '#3fae6a', '#ffb52e', '#9b6fe0', '#e86fb3'];
  const QUEM = {
    crianca: i => `<rect x="15" y="1" width="18" height="7" rx="2" fill="${COR[i % 6]}"/><path d="M5 20Q5 5 24 5T43 20Z" fill="${COR[i % 6]}"/><rect x="7" y="17" width="34" height="25" rx="8" fill="${['#ffd9ae', '#c98d5e', '#8a5a38'][i % 3]}"/><circle cx="17" cy="27" r="2.800" fill="#17212c"/><circle cx="31" cy="27" r="2.800" fill="#17212c"/><path d="M17 34q7 6 14 0" stroke="#17212c" stroke-width="2.500" fill="none" stroke-linecap="round"/>`,
    caixa: i => `<path d="M4 14h40v28H4Z" fill="#b9793a"/><path d="M4 14l6-9h28l6 9Z" fill="#dfa35e"/><rect x="18" y="14" width="12" height="10" fill="${COR[i % 6]}"/>`,
    pacote: i => `<path d="M8 4l4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3v38l-4-3-4 3-4-3-4 3-4-3-4 3-4-3-4 3Z" fill="${COR[i % 6]}"/><path d="M24 13l3 7 7 .6-5.400 4.800 1.700 7L24 29l-6.300 3.400 1.700-7L14 20.600l7-.6Z" fill="#fff"/>`,
    carro: i => `<path d="M3 34V23l8-3 6-10h18l7 10 4 3v11Z" fill="${COR[i % 6]}"/><path d="M15 20l4-7h6v7ZM28 20v-7h6l4 7Z" fill="#dff1ff"/><rect x="3" y="31" width="43" height="5" rx="2" fill="#17212c"/>`,
  };
  Object.assign(FIG, {
    luz: '<path d="M10 1h4v3h-4Z" fill="#6d7f90"/><path d="M12 3c5 0 8 4 8 8 0 3-2 4-3 6H7c-1-2-3-3-3-6 0-4 3-8 8-8Z" fill="#ffd257"/><path d="M8 9q1-3 4-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M8 18h8v2H8ZM9 21h6v2H9Z" fill="#8ea2b5"/>',
    ovo: '<path d="M12 2c5 0 8 7 8 12a8 8 0 0 1-16 0C4 9 7 2 12 2Z" fill="#fff3df"/><path d="M8 10q1-4 3-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 17q6 6 12 0-2 5-6 5t-6-5Z" fill="#e3c9a2"/>',
    estouro: '<path d="M5 6l3 3M19 6l-3 3M5 18l3-3M19 18l-3-3M12 3v3M12 18v3" stroke="#ff5d7e" stroke-width="2" stroke-linecap="round"/><path d="M10 11l4-1-1 4-3-1Z" fill="#ff5d7e"/>',
    carro: '<path d="M1 17v-6l4-1 3-5h8l4 5 3 1v6Z" fill="#2f8fe0"/><path d="M7 10l2-3h3v3ZM13 10V7h3l2 3Z" fill="#dff1ff"/><circle cx="7" cy="17" r="3.500" fill="#17212c"/><circle cx="17" cy="17" r="3.500" fill="#17212c"/><circle cx="7" cy="17" r="1.500" fill="#dfe8f0"/><circle cx="17" cy="17" r="1.500" fill="#dfe8f0"/>',
    sol: '<path d="M12 0l2.500 4L19 2l.5 5L24 9l-3 3 3 3-4.500 2-.5 5-4.500-2L12 24l-2.500-4L5 22l-.5-5L0 15l3-3-3-3 4.500-2L5 2l4.500 2Z" fill="#ff9320"/><circle cx="12" cy="12" r="7.500" fill="#ffd257"/><path d="M12 8.500v7M8.500 12h7" stroke="#7a3d00" stroke-width="2.200" stroke-linecap="round"/>',
    gelo: '<path d="M12 0l10.500 6v12L12 24 1.500 18V6Z" fill="#2f97d9"/><path d="M12 3l8 4.500v9L12 21l-8-4.500v-9Z" fill="#9fe9ff"/><path d="M8 12h8" stroke="#0c4a78" stroke-width="2.400" stroke-linecap="round"/>',
    conta: '<path d="M4 1h16v22l-3-2-2.500 2-2.500-2-2.500 2L7 21l-3 2Z" fill="#ffe9ee"/><path d="M7 6h10M7 10h10" stroke="#e8879d" stroke-width="1.800"/><path d="M8 15.500h8" stroke="#c2183f" stroke-width="2.800" stroke-linecap="round"/>',
    chocolate: '<path d="M2 3h20v18H2Z" fill="#5a2f18"/><path d="M4 5h7v6H4ZM13 5h7v6h-7ZM4 13h7v6H4ZM13 13h7v6h-7Z" fill="#8a4d2a"/>',
    elevador: '<path d="M4 1h16v22H4Z" fill="#6d7f90"/><path d="M6 4h5.500v19H6ZM12.500 4H18v19h-5.500Z" fill="#ffc53d"/><path d="M8.800 9l1.700 3H7ZM15.200 16l1.700-3h-3.400Z" fill="#5a3206"/>',
    termometro: '<path d="M9 3a3 3 0 0 1 6 0v11a5.500 5.500 0 1 1-6 0Z" fill="#eaf4fb"/><circle cx="12" cy="18.500" r="3.500" fill="#ff3d6e"/><path d="M12 7v11" stroke="#ff3d6e" stroke-width="2.600" stroke-linecap="round"/>',
    crianca: '<rect x="8" y="1" width="8" height="4" rx="1" fill="#2f8fe0"/><path d="M3 11q0-8 9-8t9 8Z" fill="#2f8fe0"/><rect x="4" y="9" width="16" height="13" rx="4" fill="#ffd9ae"/><circle cx="9" cy="14" r="1.500" fill="#17212c"/><circle cx="15" cy="14" r="1.500" fill="#17212c"/><path d="M9 18q3 2 6 0" stroke="#17212c" stroke-width="1.400" fill="none" stroke-linecap="round"/>',
  });
  FIG.carroB = FIG.carro.replace('#2f8fe0', '#ff6a4d');
  QUEM.portao = () => '<path d="M3 6h42v36H3Z" fill="#46586a"/><path d="M7 12h34v30H7Z" fill="#8295a6"/><path d="M7 18h34M7 24h34M7 30h34M7 36h34" stroke="#5c6f80" stroke-width="2"/>';
  const fig = (k, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${FIG[k]}</svg>`, quem = (k, i) => `<svg viewBox="0 0 48 44" class="cara" aria-hidden="true">${QUEM[k](i)}</svg>`;
  const lista = (n, f) => cheio(n, f).join('');
  const un = (z, i, dentro, c = '', extra = '') => `<button type="button" class="un ${c}" data-un="${z}" data-i="${i}" ${extra}>${dentro}</button>`;
  const forma = n => (n === 2 || n === 4 ? 2 : Math.min(n, 3)); // como num dado
  const porGrupo = p => (p.g === 'repartir' ? Math.ceil(p.x / p.y) : p.g === 'servir' || p.g === 'encaixotar' ? p.y : p.fig === 'garagem' ? 4 : 0);

  // ---------- desenho de cada cena. Tudo que tem data-un se pega; tudo que tem data-alvo recebe ----------
  const CENA = {
    tocar: (p, s) => {
      if (p.fig === 'garagem') return `<div class="grupos">${s.on.map((v, i) => un('un', i, (v ? quem('carro', i) : quem('portao')) + `<p>${v ? lista(4, () => fig('roda')) : ''}</p>`, 'grupo' + (v ? ' cheio' : ''), `aria-label="portão ${i + 1}, ${v ? 'aberto' : 'fechado'}"`)).join('')}</div>`;
      if (p.fig === 'divida') return `<div class="monte dividas">${s.on.map((v, i) => un('un', i, fig('moeda') + (i < p.y && v ? fig('conta', 'papel') : ''), i < p.y ? (v ? 'presa' : 'livre') : '', `aria-label="${i < p.y && v ? 'dívida' : 'moeda'}"`)).join('')}</div>`;
      return `<div class="monte">${s.on.map((v, i) => un('un', i, fig(!v && p.fig === 'balao' ? 'estouro' : p.fig), v ? '' : p.fig === 'balao' ? 'foi' : 'apagada', `aria-label="${p.fig === 'balao' ? 'balão' : 'luz'} ${i + 1}" aria-pressed="${v}"`)).join('')}</div>`;
    },
    mover: (p, s) => {
      const pilha = s.foi.map((v, i) => (v ? '' : un('un', i, fig(p.fig), '', `aria-label="${p.zonas[0]}"`))).join(''), dentro = [...cheio(p.base, () => `<span class="un fixo">${fig(p.fig)}</span>`), ...s.foi.flatMap((v, i) => (v ? [un('un', i, fig(p.fig), 'posto', `aria-label="${p.zonas[1]}"`)] : []))];
      const caixa = p.dez ? `<div class="caixas10">${lista(Math.max(1, Math.ceil((p.base + p.n) / 10)), c => `<div class="caixa10">${lista(10, i => `<i>${dentro[c * 10 + i] || ''}</i>`)}</div>`)}</div>` : `<div class="monte">${dentro.join('')}</div>`;
      return `<div class="zona" data-alvo="pilha"><h3>${p.zonas[0]}</h3><div class="monte">${pilha}</div></div><div class="zona recebe" data-alvo="cesto"><h3>${p.zonas[1]}</h3>${caixa}</div>`;
    },
    juntar: (p, s) => `<div class="pratos">${s.g.map((g, i) => `<div class="prato" data-un="prato" data-i="${i}" data-alvo="prato-${i}" role="button" tabindex="0" aria-label="prato ${i + 1}">${g.map(k => lista(p.partes[k], () => fig(p.fig, 'tom' + k))).join('')}</div>`).join('')}</div>`,
    servir: (p, s) => { const resta = p.x - s.tem.filter(Boolean).length; return `<div class="zona estreita" data-alvo="mesa">${resta ? un('bandeja', 0, lista(p.y, () => fig(p.fig)), 'bandeja' + (resta > 1 ? ' pilha' : ''), 'aria-label="bandeja"') : '<h3>Bandejas entregues</h3>'}</div><div class="grupos">${s.tem.map((v, i) => `<div class="grupo${v ? ' cheio' : ''}" data-alvo="quem-${i}" ${v ? `data-un="quem" data-i="${i}" role="button" tabindex="0"` : ''}>${quem('crianca', i)}<p>${lista(p.y, () => fig(p.fig, v ? '' : 'vaga'))}</p></div>`).join('')}</div>`; },
    barra: (p, s) => `<div class="barra-choc" data-barra><b class="alto" style="left:calc(30px + (100% - 34px)*${s.c / 2 / p.maxC})">${s.c}</b><b class="lado" style="top:calc(26px + (100% - 30px)*${s.l / 2 / p.maxL})">${s.l}</b><div class="tabua" style="--c:${p.maxC}">${lista(p.maxL * p.maxC, i => { const l = Math.floor(i / p.maxC), c = i % p.maxC; return `<i class="${l < s.l && c < s.c ? 'on' : ''}${l === s.l - 1 && c === s.c - 1 ? ' canto' : ''}"></i>`; })}</div></div>`,
    repartir: (p, s) => { const m = s.em.filter(e => e < 0).length, c = cheio(p.y, j => s.em.filter(e => e === j).length); return `<div class="zona mesa${m ? '' : ' nada'}" data-alvo="mesa" ${m ? 'data-un="mesa" data-i="0" role="button" tabindex="0" aria-label="mesa"' : ''}><div class="monte miudo">${lista(m, () => fig(p.fig)) || '<h3>Mesa vazia</h3>'}</div></div><button type="button" class="botao vidro rodada" data-un="rodada" data-i="0" ${m < p.y ? 'disabled' : ''}>Dar 1 para cada</button><div class="grupos">${c.map((n, i) => `<div class="grupo${n ? ' cheio' : ''}" data-alvo="quem-${i}" ${n ? `data-un="quem" data-i="${i}" role="button" tabindex="0"` : ''}>${quem('crianca', i)}<p>${lista(n, () => fig(p.fig))}</p></div>`).join('')}</div>`; },
    encaixotar: (p, s) => { const r = p.x - s.n * p.y; return `<div class="zona mesa${r ? '' : ' nada'}" data-alvo="mesa"><div class="miudo fileiras" style="--u:${p.y}">${lista(r, i => fig(p.fig, i < p.y && r >= p.y ? 'vez' : '')) || '<h3>Acabaram</h3>'}</div></div>${un('vazia', 0, quem('caixa', s.n) + `<b>leva ${p.y}</b>`, 'caixa-vazia', `aria-label="caixa vazia, leva ${p.y}" ${r < p.y ? 'disabled' : ''}`)}<div class="grupos">${lista(s.n, i => `<div class="grupo cheio" data-un="caixa" data-i="${i}" role="button" tabindex="0" aria-label="caixa cheia">${quem('caixa', i)}<p>${lista(p.y, () => fig(p.fig))}</p></div>`)}</div>`; },
    reta: (p, s) => { const L = p.lim, n = 2 * L + 1, y = v => (L - v + .5) / n * 100, t = p.fig === 'termometro'; return `<div class="predio ${p.fig}" data-reta style="--n:${n}"><div class="chao" style="top:${y(0)}%"></div>${lista(n, i => { const v = L - i; return `<div class="nivel${v === 0 ? ' zero' : ''}${v < 0 ? ' neg' : ''}${v === s.v ? ' aqui' : ''}" style="top:${y(v)}%"><span>${num(v)}</span></div>`; })}<div class="saida" style="top:${y(p.x)}%">começo</div><div class="poco">${t ? `<u class="${s.v < 0 ? 'frio' : ''}" style="top:${y(s.v)}%"></u>` : ''}</div><div class="cabine" style="top:${y(s.v)}%">${t ? `<b>${num(s.v)}°</b>` : `<svg viewBox="0 0 48 44" aria-hidden="true"><rect x="2" y="1" width="44" height="42" rx="3" fill="#ffc53d"/><rect x="6" y="5" width="36" height="36" fill="#3b2a08"/></svg>${quem('crianca', 1)}`}</div></div>`; },
    par: (p, s) => { const fila = (z, L, f, t) => `<div class="zona" data-alvo="${z}"><h3>${t}</h3><div class="monte">${L.map((k, i) => `<span data-alvo="${z}-${i}">${un(z, i, fig(f), k ? (p.anula ? 'nulo' : 'casado') : '', `aria-label="${t}"`)}</span>`).join('')}</div></div>`; return fila('a', s.a, p.figA, p.zonas[0]) + fila('b', s.b, p.figB, p.zonas[1]); },
  };

  // Uma tela só: a história, a cena que se mexe, a conta e as respostas. No modo livre, a conta acompanha o dedo.
  function abre(el, { p, ensina, som, ico, acertou, errou, proxima, outra, brilha }) {
    const G = GESTO[p.g], e = acha(p.exp), s = G.ini(p), $ = q => el.querySelector(q); let tent = 0, mexeu = false, pronto = false, avisou = false, contados = [];
    el.innerHTML = `<p class="historia">${p.livre ? `<b>Modo livre.</b> ${p.g === 'reta' ? 'Suba e desça' : 'Mexa'} como quiser e veja a conta mudar.` : `${p.texto} <b>${p.pede}</b>`}</p><div class="cena-lugar"><div class="cena-dojo g-${p.g} f-${p.fig || p.figA || ''}"></div><div class="camada"></div></div><p class="conta"></p><p class="recado" aria-live="polite"></p>${p.livre
      ? `<div class="regula">${e.livre.map(([r, q, a, b, teto]) => `<div><button type="button" class="hex" data-q="${q}" data-d="-1" aria-label="menos ${r}" ${p[q] <= a ? 'disabled' : ''}>−</button><p><b>${num(p[q])}</b>${r}</p><button type="button" class="hex" data-q="${q}" data-d="1" aria-label="mais ${r}" ${p[q] >= Math.min(b, teto ? p[teto] : b) ? 'disabled' : ''}>+</button></div>`).join('')}</div>`
      : `<div class="mao" style="--n:4">${p.opcoes.map((v, i) => `<button type="button" class="carta" data-v="${v}" style="--i:${i}"><b>${num(v)}</b></button>`).join('')}</div><button type="button" class="botao" id="passo" hidden>Próxima ${ico('segue')}</button>`}`;
    const palco = $('.cena-dojo'), camada = $('.camada'), diz = (t, c = '') => { const r = $('.recado'); r.textContent = t; r.className = 'recado ' + c; };
    const conta = c => { $('.conta').classList.toggle('longa', c.length > 6); $('.conta').innerHTML = c.map(t => `<span class="${t === '?' ? 'slot' : /^[+−×÷=]$/.test(t) ? 'op' : t === 'sobra' ? 'pal' : 'n'}">${t}</span>`).join(''); };
    const fechada = r => (e.id === 'sobra' ? [...p.conta, r] : [...p.conta, '=', r]);
    // As figuras encolhem até a cena inteira caber: nada de rolar enquanto se arrasta.
    const poe = (n, v) => palco.style.setProperty(n, v), serve = t => { poe('--t', t + 'px'); return ![palco, ...palco.querySelectorAll('.zona,.grupo')].some(z => z.scrollHeight > z.clientHeight + 1 || z.scrollWidth > z.clientWidth + 1); };
    // Grupos: entre os arranjos possíveis (colunas de grupos e figuras por linha), fica o de figura maior. O grupo tem a mesma forma em todos.
    const arranja = (k, u, n) => { const tem = p.g === 'repartir' ? Math.min(n, 1 + Math.max(...cheio(p.y, j => s.em.filter(e => e === j).length))) : n; poe('--k', k); poe('--u', u); poe('--r', Math.ceil(tem / u)); }; // ao repartir, guarda lugar só para a próxima
    const cabe = () => {
      const n = porGrupo(p), teto = cabe.t || (n ? (palco.classList.contains('fim') ? 62 : 54) : p.g === 'juntar' ? 44 : 70);
      if (!n) { let t = teto; while (!serve(t) && t > 12) t -= 2; cabe.t = t; return; }
      if (cabe.como) { arranja(...cabe.como, n); if (serve(teto)) return; }
      const g = palco.querySelectorAll('.grupo').length || 1, us = [...new Set([forma(n), n, Math.ceil(n / 2)])].filter(u => u < 7), ks = [g > 8 ? 3 : g > 3 ? 2 : 1, 1, 2, 3].filter((k, i, L) => k <= Math.max(1, g) && L.indexOf(k) === i);
      let t = 12, melhor = [ks[0], us[0]]; for (const k of ks) for (const u of us) { arranja(k, u, n); while (t < teto && serve(t + 2)) { t += 2; melhor = [k, u]; } }
      arranja(...melhor, n); poe('--t', t + 'px'); cabe.t = t; cabe.como = melhor;
    }; // só encolhe: a cena não pula de tamanho no meio da brincadeira
    // com a cena pronta, tocar num grupo conta (5, 10, 15) em vez de desfazer. O último fica com "?": essa conta é da criança. Para desfazer, arrasta.
    const conta1 = (z, i) => {
      if (p.livre || !G.feito(p, s) || !(z === 'quem' || z === 'caixa' || (p.fig === 'garagem' && s.on[i]))) return false;
      const todos = [...palco.querySelectorAll('.grupo.cheio')], g = todos.find(o => +o.dataset.i === i); if (!g) return false; if (contados.includes(i)) { if (contados.length < todos.length) return true; contados = []; todos.forEach(o => { const b = o.querySelector('.selo'); if (b) b.remove(); }); }
      contados.push(i); const k = contados.length, cada = p.g === 'encaixotar' ? 1 : p.g === 'repartir' ? Math.floor(p.x / p.y) : p.y, b = document.createElement('b'); b.className = 'selo'; b.textContent = k === todos.length && p.g !== 'repartir' ? '?' : k * cada; g.append(b); som.carta(Math.min(5, k)); return true;
    };
    const pinta = novo => { const f = document.activeElement, z = f && palco.contains(f) && [f.dataset.un, f.dataset.i]; palco.innerHTML = CENA[p.g](p, s); contados = []; const fim = !p.livre && G.feito(p, s); if (fim !== palco.classList.contains('fim')) { palco.classList.toggle('fim', fim); cabe.t = 0; cabe.como = null; } cabe(); if (novo !== undefined && p.g !== 'par') { const n = palco.querySelector(`[data-un="un"][data-i="${novo}"]`); if (n) n.classList.add('novo'); } if (p.livre) conta(G.vivo(p, s)); if (z) { const n = palco.querySelector(`[data-un="${z[0]}"][data-i="${z[1]}"]`); if (n) n.focus({ preventScroll: true }); } };
    // girou o celular ou mudou a altura da tela: o arranjo é escolhido de novo
    const mudou = () => { if (!el.isConnected) return removeEventListener('resize', mudou); cabe.t = 0; cabe.como = null; cabe(); }; addEventListener('resize', mudou);
    const age = (z, i, para, x, y) => {
      if (pronto) return false; if (!G.age(p, s, z, i, para)) { if (p.g !== 'barra' && p.g !== 'reta') som.nega(); return false; }
      mexeu = true; mao(false); pinta(z === 'un' ? i : undefined); const f = !p.livre && G.feito(p, s);
      if (p.fig === 'balao' && !s.on[i]) { som.impacto(1); brilha(x, y, ['#ff5d7e', '#ffd0da', '#fff'], 22); } else if (p.fig === 'divida' && !s.on[i]) { som.impacto(1); brilha(x, y, ['#ffe9ee', '#e8879d'], 18); } else if (p.anula && para !== null) { som.cristal(2); brilha(x, y, ['#ffd257', '#7fe6ff', '#fff'], 18); } else som.carta(1 + (p.g === 'reta' ? Math.abs(s.v) : 1) % 5);
      diz(G.fala(p, s) + (f ? ' Agora conte e responda.' : ''), f ? 'bom' : ''); if (f && !avisou) { avisou = true; som.poder(); } if (ensina && !f && p.g === 'repartir' && z !== 'rodada' && G.passo(p, s).z === 'rodada') mao(true); return true;
    };

    // ---------- toque: arrastar leva, tocar resolve sozinho ----------
    // A camada fica por cima e nunca é redesenhada: se o elemento tocado some no meio do gesto, o celular perde o toque seguinte.
    let pega = null; const sob = (x, y) => document.elementsFromPoint(x, y).find(o => palco.contains(o));
    const alvoEm = (x, y) => { // o mais específico debaixo do dedo; senão, o mais perto até 36 px
      let m = null, d = 36; for (const a of palco.querySelectorAll('[data-alvo]')) { const r = a.getBoundingClientRect(), k = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (k < d || (k === d && m && m.contains(a))) { m = a; d = k; } } return m; };
    const continuo = ev => {
      const b = palco.querySelector('[data-reta]'), t = palco.querySelector('.tabua');
      if (b) { const r = b.getBoundingClientRect(), n = 2 * p.lim + 1; age('reta', p.lim - Math.max(0, Math.min(n - 1, Math.floor((ev.clientY - r.top) / r.height * n))), null); }
      if (t) { const r = t.getBoundingClientRect(), q = (v, a, w, m) => Math.max(1, Math.min(m, Math.ceil((v - a) / w * m))); age('barra', q(ev.clientY, r.top, r.height, p.maxL) * 100 + q(ev.clientX, r.left, r.width, p.maxC), null); }
    };
    const larga = () => { if (pega && pega.sombra) pega.sombra.remove(); palco.querySelectorAll('.mira,.indo').forEach(a => a.classList.remove('mira', 'indo')); pega = null; };
    camada.onpointerdown = ev => {
      if (pronto || pega || ev.button) return; const o = sob(ev.clientX, ev.clientY), cont = o && o.closest('[data-reta],[data-barra]'), u = o && o.closest('[data-un]'); if (!cont && (!u || u.disabled)) return;
      ev.preventDefault(); try { camada.setPointerCapture(ev.pointerId); } catch (x) {}
      pega = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, cont, u, z: u && u.dataset.un, i: u && +u.dataset.i }; if (cont) continuo(ev);
    };
    camada.onpointermove = ev => {
      if (!pega || ev.pointerId !== pega.id) return; if (pega.cont) return continuo(ev);
      if (!pega.sombra && Math.hypot(ev.clientX - pega.x, ev.clientY - pega.y) > 9 && pega.z !== 'rodada') { // sai uma cópia debaixo do dedo
        const uma = pega.z === 'mesa' || (pega.z === 'quem' && p.g === 'repartir'), o = uma ? pega.u.querySelector(pega.z === 'mesa' ? 'svg' : 'p svg') : pega.u, r = o.getBoundingClientRect(), c = document.createElement('div'); c.className = 'voa'; c.style.setProperty('--t', getComputedStyle(palco).getPropertyValue('--t')); c.append(o.cloneNode(true)); c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; el.append(c); pega.sombra = c; pega.w = r.width; pega.h = r.height; o.classList.add('indo'); som.toque(); mao(false);
      }
      if (pega.sombra) { pega.sombra.style.transform = `translate(${ev.clientX - pega.w / 2}px,${ev.clientY - pega.h * .75}px) scale(1.12)`; const a = alvoEm(ev.clientX, ev.clientY); palco.querySelectorAll('.mira').forEach(m => m !== a && m.classList.remove('mira')); if (a && !a.contains(pega.u)) a.classList.add('mira'); }
    };
    camada.onpointerup = ev => {
      if (!pega || ev.pointerId !== pega.id) return; const g = pega, x = ev.clientX, y = ev.clientY, a = g.sombra && alvoEm(x, y); larga(); if (g.cont) return;
      if (!g.sombra) return conta1(g.z, g.i) || age(g.z, g.i, null, x, y); if (p.g === 'tocar') return age(g.z, g.i, null, x, y); if (a && a !== g.u) age(g.z, g.i, a.dataset.alvo, x, y); // soltar no vazio devolve
    };
    camada.onpointercancel = larga; camada.oncontextmenu = ev => ev.preventDefault();
    camada.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false }); // no iPhone, arrastar aqui não pode puxar a página
    palco.onclick = ev => { const u = ev.target.closest('[data-un]'); if (u) { const r = u.getBoundingClientRect(); conta1(u.dataset.un, +u.dataset.i) || age(u.dataset.un, +u.dataset.i, null, r.left + r.width / 2, r.top + r.height / 2); } }; // teclado e leitor de tela
    palco.onkeydown = ev => { const u = ev.target.closest('[data-un]'); if (u && u.tagName !== 'BUTTON' && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); u.click(); } };

    // A mãozinha mostra o gesto, sem texto: na primeira vez e depois de um erro.
    function mao(liga) {
      const v = el.querySelector('.dedo'); if (v) v.remove(); if (!liga || pronto) return; if (G.feito(p, s)) return; const a = G.passo(p, s), base = el.getBoundingClientRect(), meio = q => { const o = palco.querySelector(q); if (!o) return null; const r = o.getBoundingClientRect(); return [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top]; }; let de, ate;
      if (p.g === 'reta') { de = meio('.cabine'); const r = palco.querySelector('[data-reta]').getBoundingClientRect(); ate = de && [de[0], de[1] - Math.sign(p.y) * r.height / (2 * p.lim + 1) * 2]; } else if (p.g === 'barra') { de = meio('.canto'); ate = de && [de[0] + 90, de[1] + 60]; } else { de = meio(`[data-un="${a.z}"][data-i="${a.i}"]`); ate = a.para === null ? de : meio(`[data-alvo="${a.para}"]`); }
      if (!de || !ate) return; const d = document.createElement('div'); d.className = 'dedo' + (ate === de ? ' toca' : ''); d.style.cssText = `left:${de[0]}px;top:${de[1]}px;--dx:${ate[0] - de[0]}px;--dy:${ate[1] - de[1]}px`; d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2.500a2 2 0 0 1 4 0V10l6 1.500q2 .6 2 3L20 22H10L4 14.500q-1-2 1-2.500 1.500-.2 4 2Z" fill="#fff" stroke="#0a1825" stroke-width="1.500" stroke-linejoin="round"/></svg>'; el.append(d);
    }

    if (p.livre) el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { som.toque(); const v = { x: p.x, y: p.y }; v[b.dataset.q] += +b.dataset.d; outra(v); });
    else {
      $('#passo').onclick = () => { som.toque(); proxima(); };
      el.querySelectorAll('.carta').forEach(b => b.onclick = () => {
        if (pronto || b.disabled) return; const v = +b.dataset.v;
        if (v !== p.certo) { tent++; b.disabled = true; som.nega(); errou(p, v); diz(G.feito(p, s) ? `${num(v)} é ${v > p.certo ? 'muito' : 'pouco'}. Conte de novo e escolha.` : `${num(v)} é ${v > p.certo ? 'muito' : 'pouco'}. Mexa na cena para descobrir.`, 'ruim'); mao(true); return; }
        pronto = true; mao(false); b.classList.add('sel'); conta(fechada(num(p.certo))); diz(`${acertou(!tent && !mexeu, b, tent ? 1 : 2)} ${p.ideia}`, 'bom'); setTimeout(() => { if (!el.isConnected || !$('#passo')) return; $('.mao').hidden = true; $('#passo').hidden = false; }, 700);
      });
    }
    pinta(); if (!p.livre) conta(fechada('?')); diz(p.livre ? G.fala(p, s) : e.como); if (ensina) setTimeout(() => { if (el.isConnected && !mexeu) mao(true); }, 500);
  }
  raiz.Dojo = Object.assign(Dojo, { abre, fig });
})(this);
