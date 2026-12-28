// Arte original em SVG: Lúmis (ninjas de blocos), Breus (vilões de blocos) e os cenários da ilha.
(function () {
  const COR = {
    soma: { d: '#2b0d1a', m: '#6d2236', l: '#b8434a', g: '#ff8a5c', w: '#ffe6cc' },
    tirar: { d: '#052620', m: '#0f5647', l: '#2b9a7c', g: '#5df2b4', w: '#e2fff3' },
    linha: { d: '#07183c', m: '#133a7c', l: '#2f6fce', g: '#58b9ff', w: '#e4f4ff' },
    par: { d: '#3a1606', m: '#8a3a0a', l: '#d9720f', g: '#ffb733', w: '#fff1cc' },
    vezes: { d: '#16270a', m: '#345c14', l: '#6aa526', g: '#c3f53c', w: '#fbffe0' },
    dividir: { d: '#1c1236', m: '#413073', l: '#7259b8', g: '#c09cff', w: '#f3ebff' },
    gelo: { d: '#08243a', m: '#13557e', l: '#2f94c4', g: '#7fe6ff', w: '#eefdff' },
    breu: { d: '#0a0712', m: '#1d1430', l: '#3c2857', g: '#ff3d6e', w: '#ffd9e2' },
  };
  const FAMILIAS = {
    soma: { nomes: ['Nacro', 'Nacrusto', 'Marulhão'], frase: 'Ninja da maré. Guarda a força das ondas e solta tudo no martelo.', poder: 'Maré', icone: 'coracao', efeito: 'Devolve 2 corações para você.', fez: 'mais 2 corações.' },
    tirar: { nomes: ['Zefi', 'Rajante', 'Vendaval'], frase: 'Ninja do vento. Quando você ouve, a estrela já passou.', poder: 'Rajada', icone: 'leva', efeito: 'Joga fora 2 cartas que não servem.', fez: '2 cartas erradas foram embora.' },
    linha: { nomes: ['Abissim', 'Fundalume', 'Leviário'], frase: 'Ninja das profundezas. Treina abaixo do zero, onde nenhuma luz chega.', poder: 'Sonar', icone: 'olho', efeito: 'Acende uma carta que serve.', fez: 'a carta acesa serve.' },
    par: { nomes: ['Zerim', 'Duolâmina', 'Eclipsor'], frase: 'Ninja de duas forças: metade fogo, metade gelo. No meio, o zero.', poder: 'Eclipse', icone: 'dobro', efeito: 'O próximo golpe tira o dobro de vida.', fez: 'o próximo golpe vale o dobro.' },
    vezes: { nomes: ['Folhim', 'Lamifólio', 'Selvarno'], frase: 'Ninja da selva. Cada lâmina repete o golpe da outra.', poder: 'Lâminas', icone: 'golpe', efeito: 'Tira vida do vilão na hora, sem fazer conta.', fez: 'o vilão perdeu vida.' },
    dividir: { nomes: ['Pedrim', 'Fragmo', 'Monolítio'], frase: 'Ninja de pedra. Reparte a força em partes iguais atrás do escudo.', poder: 'Muralha', icone: 'escudo', efeito: 'Se você errar, não perde coração. Vale uma vez.', fez: 'o próximo erro não tira coração.' },
  };
  const BREUS = {
    soma: ['Ouriçal', 'Rei Espinhal'], tirar: ['Corvaz', 'Rasga-Vento'], linha: ['Tinteiro', 'Abocanhor'],
    par: ['Najura', 'Naja do Eclipse'], vezes: ['Teciã', 'Rainha Teciã'], dividir: ['Elmo Oco', 'Rei Oco'],
  };

  let serie = 0;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const lado = h => `<g>${h}</g><g transform="matrix(-1 0 0 1 200 0)">${h}</g>`; // desenha meio corpo e espelha
  const gira = (a, x, y, h) => `<g transform="rotate(${a} ${x} ${y})">${h}</g>`;
  const pincel = (p, id) => ({
    p,
    // peça livre, peça retangular (com brilho de plástico), pino de encaixe, risco de luz, ponto de luz
    F: (d, q = 'c', borda = .7) => `<path d="${d}" fill="${q[0] === '#' ? q : `url(#${q}${id})`}" stroke="${p.g}" stroke-opacity="${borda}" stroke-width="2" stroke-linejoin="round"/>`,
    R: (x, y, w, h, r = 6, q = 'c', borda = .6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${q[0] === '#' ? q : `url(#${q}${id})`}" stroke="${p.g}" stroke-opacity="${borda}" stroke-width="2"/><rect x="${x + 4}" y="${y + 3}" width="${Math.max(3, w * .3)}" height="${Math.max(2.5, Math.min(6, h * .14))}" rx="2" fill="#fff" opacity=".38"/>`,
    P: (x, y, w = 16, q = 'c') => `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="12" rx="3" fill="url(#${q}${id})" stroke="${p.g}" stroke-opacity=".6" stroke-width="2"/><rect x="${x - w / 2 + 3}" y="${y - 7}" width="${w * .4}" height="3" rx="1.5" fill="#fff" opacity=".45"/>`,
    L: (d, w = 3) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${p.g}" stroke-opacity=".32" stroke-width="${w * 2.6}"/><path d="${d}" stroke="${p.g}" stroke-width="${w}"/><path d="${d}" stroke="${p.w}" stroke-width="${w * .4}"/></g>`,
    B: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="${p.g}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="${p.g}"/><circle cx="${x}" cy="${y}" r="${r * .5}" fill="${p.w}"/>`,
    // olho de vilão: fenda em brasa
    X: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16-10L15 4Q2 14-10 7Z" fill="${p.g}" opacity=".35" transform="scale(1.4)"/><path d="M-16-10L15 4Q2 14-10 7Z" fill="${p.g}"/><path d="M-9-4L9 4Q1 8-6 4Z" fill="${p.w}"/></g>`,
  });
  const grads = (p, id, a = p) => `<defs><linearGradient id="c${id}" x2=".2" y2="1"><stop offset="0" stop-color="${p.l}"/><stop offset="1" stop-color="${p.m}"/></linearGradient><linearGradient id="e${id}" x2="0" y2="1"><stop offset="0" stop-color="${p.m}"/><stop offset="1" stop-color="${p.d}"/></linearGradient><linearGradient id="v${id}" x2="0" y2="1"><stop offset="0" stop-color="${a.l}"/><stop offset="1" stop-color="${a.m}"/></linearGradient><linearGradient id="a${id}" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${p.g}"/><stop offset="1" stop-color="${p.l}"/></linearGradient><linearGradient id="o${id}" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#ffc53d"/><stop offset="1" stop-color="#b8720c"/></linearGradient></defs>`;

  // ---------- ninjas de blocos: cabeça grande, tronco, braços e pernas de encaixe ----------
  // Lâmina na mão, apontando para cima. (x, y) é o punho.
  const espada = ({ F, R, L }, x, y, a, t = 1) => gira(a, x, y, F(`M${x - 6} ${y - 14}V${y - 62 * t}L${x + 2} ${y - 76 * t}L${x + 6} ${y - 62 * t}V${y - 14}Z`, 'a') + R(x - 13, y - 18, 26, 7, 3, 'o') + R(x - 4, y - 11, 8, 24, 3, 'e'));
  const ARMA = {
    par: k => espada(k, 32, 152, -16, 1.1),
    soma: ({ R, P }) => gira(-10, 32, 152, R(28, 84, 8, 84, 3, 'e') + P(20, 66, 13, 'o') + P(44, 66, 13, 'o') + R(6, 64, 52, 30, 5, 'o')),
    tirar: ({ F, B }) => gira(12, 30, 146, F('M30 104L39 137L72 146L39 155L30 188L21 155L-8 146L21 137Z', 'a') + B(30, 146, 5)),
    linha: ({ F, R }) => gira(-6, 32, 150, R(28, 70, 8, 122, 3, 'e') + F('M12 70V36L20 50V60H28V24L32 12L36 24V60H44V50L52 36V70Z', 'a')),
    vezes: ({ F, R }) => gira(-14, 32, 152, F('M26 138C6 118 2 86 22 58C22 86 28 108 40 134Z', 'a') + R(22, 134, 20, 7, 3, 'o') + R(28, 140, 8, 22, 3, 'e')),
    dividir: ({ F, P, L }) => P(16, 112, 14) + P(38, 112, 14) + F('M-2 110H56V150L27 184L-2 150Z', 'c', .9) + L('M27 122V166M10 138H44', 3),
  };
  const SELO = {
    par: 'M100 112a12 12 0 1 0 .1 0M100 112V136', soma: 'M84 122q8-9 16 0t16 0M84 131q8-9 16 0t16 0', tirar: 'M86 118H112M90 126H116M86 134H106',
    linha: 'M86 114L100 124L114 114M86 124L100 134L114 124', vezes: 'M90 114L110 134M110 114L90 134', dividir: 'M88 124H112M100 113V114M100 134V135',
  };
  function ninja(fam, f, k) {
    const { F, R, P, L, B, p } = k, arma = ARMA[fam](k);
    return `
      ${f > 2 ? F('M62 106L22 182L52 176L66 192L100 178L134 192L148 176L178 182L138 106Z', 'e') : ''}
      ${F('M142 48L176 34L170 50L186 58L144 62Z', 'e')}
      ${lado(R(64, 158, 34, 30, 5) + R(60, 179, 39, 14, 5, 'e'))}${R(62, 148, 76, 13, 4, 'e')}
      ${F('M68 102H132L140 150H60Z')}${L('M80 104L88 111M120 104L112 111', 2.5)}${R(59, 140, 82, 10, 3, f > 2 ? 'o' : 'e')}${L(SELO[fam], 3)}
      ${f > 1 ? arma : ''}${f > 2 ? `<g transform="matrix(-1 0 0 1 200 0)">${arma}</g>` : ''}
      ${lado(gira(22, 60, 112, R(46, 106, 20, 36, 8)) + R(20, 138, 25, 22, 7, 'e'))}
      ${f > 1 ? lado(P(50, 104, 13, f > 2 ? 'o' : 'c') + R(34, 101, 32, 17, 6, f > 2 ? 'o' : 'c')) : ''}
      ${f > 2 ? '' : P(100, 20, 34)}
      ${R(48, 20, 104, 86, 22)}
      <rect x="57" y="56" width="86" height="31" rx="13" fill="${p.d}"/><rect x="60" y="59" width="80" height="25" rx="10" fill="#ffd9ae"/>
      ${lado(`<ellipse cx="82" cy="73" rx="6.5" ry="8.5" fill="#1a1018"/><circle cx="80" cy="69.500" r="2.500" fill="#fff"/><path d="M66 59L95 67" stroke="${p.d}" stroke-width="6" stroke-linecap="round"/>`)}
      ${R(46, 40, 108, 14, 5, f > 2 ? 'o' : 'a')}
      ${f > 1 ? F('M88 34H112L116 47L100 60L84 47Z', 'o') + B(100, 46, 4.5) : ''}
      ${f > 2 ? lado(F('M70 26L40-6L46 24L58 40Z', 'o')) + F('M88 26L100-10L112 26Z', 'o') : ''}`;
  }

  // ---------- vilões de blocos: tronco escuro, garras, sorriso de dentes e olhos em brasa ----------
  const TRAS = { // o que aparece atrás do corpo
    soma: (f, { F }) => rep(f > 1 ? 13 : 11, i => gira(i * (f > 1 ? 20 : 24) - 120, 100, 70, F(`M84 26L100 ${f > 1 ? -24 : -12}L116 26Z`, i % 2 ? 'v' : 'e'))),
    tirar: (f, { F, L }) => lado(F(f > 1 ? 'M76 112L30 40L-6 22L2 62L-8 74L2 98L-4 112L10 128L8 146L40 140L70 152Z' : 'M76 114L38 66L2 58L10 90L4 104L16 120L16 138L42 134L70 148Z', 'v') + L(f > 1 ? 'M66 116L14 48M66 126L10 88' : 'M66 118L18 74M66 128L20 106', 2.5)),
    linha: (f, { R, B }) => lado(rep(f > 1 ? 4 : 3, i => gira(28 + i * 25, 84, 140, R(75, 140, 18, 26, 6, 'v') + R(77, 164, 14, 22, 5, 'v') + R(79, 184, 10, 16, 4, 'v')))),
    par: (f, { F, L }) => lado(F(f > 1 ? 'M101-6C40-8 0 32 8 88C14 116 40 128 66 126L96 110Z' : 'M101 4C52 4 20 34 24 80C28 106 46 120 68 120L96 108Z', 'v') + L(f > 1 ? 'M50 14C24 34 20 66 32 98' : 'M56 20C38 36 34 62 42 92', 3)),
    vezes: (f, { p }) => lado([[52, 20, 4, 66], [30, 52, -4, 98], [26, 92, -4, 150], [40, 128, 14, 184]].map(([x, y, a, b]) => { const d = `M78 122L${x} ${y - (f > 1 ? 10 : 0)}L${a} ${b}`; return `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="${p.g}" stroke-width="${f > 1 ? 14 : 12}"/><path d="${d}" stroke="#4b7a1c" stroke-width="${f > 1 ? 10 : 8}"/><path d="${d}" stroke="#a4dc48" stroke-width="2"/></g>`; }).join('')),
    dividir: (f, { F }) => F(f > 1 ? 'M56 100L10 192L44 182L66 196L100 184L134 196L156 182L190 192L144 100Z' : 'M60 104L30 186L62 178L100 190L138 178L170 186L140 104Z', 'v'),
  };
  const CARA = { // rosto e chapéu
    soma: (f, { F, L, X }) => lado(X(78, 60, 1.15)) + dentes(100, 86, 56) + (f > 1 ? F('M48 32L42-6L68 14L84-12L100 12L116-12L132 14L158-6L152 32Z', 'o') : ''),
    tirar: (f, { F, X }) => lado(X(76, 56, 1.15) + F(f > 1 ? 'M58 26L34-10L82 16Z' : 'M60 28L46 2L84 18Z', 'v')) + F('M82 68H118L100 112Z', 'o') + (f > 1 ? F('M90 18L100-12L110 18Z', 'v') : ''),
    linha: (f, { P, X, R }) => (f > 1 ? lado(X(76, 42, 1.05) + X(68, 24, .5)) + `<rect x="54" y="58" width="92" height="42" rx="10" fill="#050308"/>` + rep(6, i => `<path d="M${57 + i * 14.5} 58h14l-7 15ZM${57 + i * 14.5} 100h14l-7-15Z" fill="#ffe9ee"/>`) : lado(X(76, 58, 1.2)) + dentes(100, 88, 46)) + lado(P(70, 14, 20, 'v')),
    par: (f, { F, L, X }) => lado(X(78, 58, 1.1) + '<path d="M80 82L86 108L93 82Z" fill="#ffe9ee"/>') + L('M72 82H128', 3) + (f > 1 ? F('M76 10A30 30 0 1 0 124 10A24 24 0 1 1 76 10Z', 'o').replace('<path', '<path transform="translate(0 -14)"') : F('M96 94H104L110 116L100 108L90 116Z', '#ff3d6e')),
    vezes: (f, { F, X }) => lado(X(80, 62, 1) + X(66, 42, .6) + X(90, 38, .42)) + lado('<path d="M78 82L86 106L96 86Z" fill="#ffe9ee"/>') + (f > 1 ? F('M50 26L44-8L74 10L100-14L126 10L156-8L150 26Z', 'o') : ''),
    dividir: (f, { F, L, X }) => `<path d="M58 46H142V64L110 70V102H90V70L58 64Z" fill="#050308"/>` + lado(X(78, 56, .8) + F(f > 1 ? 'M50 44C20 40 4 18 10-10C24 10 42 16 62 20Z' : 'M50 46C30 42 20 26 22 8C34 20 46 24 62 26Z', 'o')) + L('M66 78V96M74 80V98M126 80V98M134 78V96', 2.5) + (f > 1 ? F('M66 22L70-8L86 10L100-14L114 10L130-8L134 22Z', 'o') : ''),
  };
  const dentes = (x, y, w) => `<path d="M${x - w / 2} ${y - 9}Q${x} ${y + 3} ${x + w / 2} ${y - 9}L${x + w / 2 - 6} ${y + 9}Q${x} ${y + 17} ${x - w / 2 + 6} ${y + 9}Z" fill="#050308"/>` + rep(5, i => { const a = x - w / 2 + 5 + i * (w - 10) / 5, m = (w - 10) / 5; return `<path d="M${a} ${y - 5 + Math.sin((i + .5) / 5 * Math.PI) * 4}h${m}l-${m / 2} 10Z" fill="#ffe9ee"/>`; });
  function vilao(fam, f, k) {
    const { F, R, P, L, B } = k;
    return `
      ${TRAS[fam](f, k)}
      ${lado(R(62, 158, 35, 30, 4, 'e') + R(57, 179, 41, 14, 4, 'e'))}${R(60, 148, 80, 13, 3, 'e')}
      ${F('M64 102H136L144 150H56Z')}${L('M72 106L100 128L128 106', 2.5)}${B(100, 138, 6)}
      ${lado(gira(30, 58, 112, R(42, 106, 22, 38, 6)) + R(8, 136, 28, 22, 5, 'v') + `<path d="M9 156l3 14 6-12 4 14 5-14 5 12 3-14Z" fill="#ffe9ee"/>`)}
      ${lado(P(46, 103, 14, 'v') + R(f > 1 ? 24 : 30, 100, f > 1 ? 42 : 36, 18, 4, 'v'))}
      ${P(100, 18, 34)}
      ${R(46, 18, 108, 88, fam === 'linha' ? 30 : 12, 'c', .9)}
      ${CARA[fam](f, k)}`;
  }

  function moldura(p, corpo, classe, rotulo, tam = 1, extra = '') {
    return `<svg viewBox="-10 -20 220 220" class="bicho ${classe}" ${rotulo ? `role="img" aria-label="${rotulo.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)}"` : 'aria-hidden="true"'}>${extra}<ellipse cx="100" cy="193" rx="${64 * tam}" ry="6" fill="${p.g}" opacity=".22"/><g transform="translate(${100 - 100 * tam} ${193 - 193 * tam}) scale(${tam})"><g class="corpo">${corpo}</g></g></svg>`;
  }
  const lumi = (fam, forma, rotulo) => {
    const id = 'a' + ++serie, p = COR[fam], t = [.88, .95, 1][forma - 1], n = (q, i) => ninja(fam, forma, pincel(q, i));
    if (fam !== 'par') return moldura(p, n(p, id), 'lumi', rotulo, t, grads(p, id));
    return moldura(p, `<g clip-path="url(#x${id})">${n(p, id)}</g><g clip-path="url(#y${id})">${n(COR.gelo, id + 'g')}</g>`, 'lumi', rotulo, t, // metade fogo, metade gelo
      grads(p, id) + grads(COR.gelo, id + 'g') + `<clipPath id="x${id}"><path d="M-60-60H100V260H-60Z"/></clipPath><clipPath id="y${id}"><path d="M100-60H260V260H100Z"/></clipPath>`);
  };
  const breu = (fam, chefe, rotulo) => { const id = 'a' + ++serie; return moldura(COR.breu, vilao(fam, chefe ? 2 : 1, pincel(COR.breu, id)), 'breu', rotulo, 1, grads(COR.breu, id, COR[fam])); };

  // ---------- cenários ----------
  function cenario(id) {
    let s = id.length * 97 + id.charCodeAt(0); const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), e = (a, b) => a + r() * (b - a), p = COR[id], n = 'k' + ++serie, i = Math.round;
    const serra = (y, amp, passo, cor, op = 1) => { let d = 'M-10 560', x = -10, alto = 0; while (x < 420) { d += `L${i(x)} ${i(y - (alto ? e(amp * .5, amp) : e(0, amp * .3)))}`; alto = !alto; x += e(passo * .6, passo * 1.4); } return `<path d="${d}L420 560Z" fill="${cor}" opacity="${op}"/>`; };
    const estrelas = (k, ate) => rep(k, () => `<circle cx="${i(e(0, 400))}" cy="${i(e(0, ate))}" r="${e(.6, 1.9).toFixed(1)}" fill="#fff" opacity="${e(.3, .95).toFixed(2)}"/>`);
    const luz = (x, y, q) => `<circle cx="${x}" cy="${y}" r="${q}" fill="url(#l${n})"/>`;
    const D = {
      soma: () => `${estrelas(50, 230)}${luz(290, 130, 170)}<circle cx="290" cy="130" r="42" fill="#ffe3c4"/><circle cx="276" cy="120" r="8" fill="#f3b48e" opacity=".6"/><circle cx="302" cy="142" r="12" fill="#f3b48e" opacity=".5"/>
        ${serra(270, 50, 60, '#4a1a35')}<rect y="262" width="400" height="300" fill="url(#m${n})"/>${rep(16, k => `<rect x="${i(290 - e(20, 70))}" y="${270 + k * 9}" width="${i(e(40, 130))}" height="2.500" rx="1" fill="#ffc9a0" opacity="${(.7 - k * .04).toFixed(2)}"/>`)}
        <path d="M36 330L52 150L64 118H84L96 150L112 330Z" fill="#250b1c"/><path d="M58 118L74 92L90 118Z" fill="#250b1c"/><rect x="62" y="122" width="24" height="18" fill="#ffb27a"/><path d="M74 131L400 60V150Z" fill="#ffcf9a" opacity=".13"/><path d="M48 200L104 214V232L46 218ZM42 262L108 276V294L40 280Z" fill="#6d2236"/>
        <path d="M-10 560V330C30 300 90 316 130 346C160 370 190 372 230 420C300 440 360 410 410 400V560Z" fill="#1c0815"/><path d="M-10 338C30 306 90 320 130 350C160 374 190 376 230 424" fill="none" stroke="#ff8a5c" stroke-width="2.500" opacity=".7"/>${rep(5, k => `<path d="M${330 + k * 14} ${430 - k * 6}l-9-${30 + k * 9}l14 12l6-26l7 46Z" fill="#3a1024" stroke="#ff8a5c" stroke-opacity=".4"/>`)}`,
      tirar: () => `${estrelas(60, 260)}${luz(110, 150, 190)}${serra(330, 190, 80, '#0d4a44', .8)}<path d="M-20 420L70 170L104 214L150 90L214 250L250 200L330 420Z" fill="#0a332e"/><path d="M150 90L214 250L176 214L160 250L140 200L126 160Z" fill="#7ff5cf" opacity=".35"/><path d="M70 170L104 214L86 236L74 214L56 240L50 226Z" fill="#7ff5cf" opacity=".28"/>
        <path d="M200 470L300 220L336 270L372 180L430 400V560H200Z" fill="#072620"/><path d="M372 180L400 282L376 252L360 280L350 250Z" fill="#7ff5cf" opacity=".32"/>
        <g fill="none" stroke="#c9fff0" stroke-width="2.500" stroke-linecap="round" opacity=".55"><path d="M-10 300C60 280 100 320 170 300S250 270 236 250S200 262 216 276"/><path d="M190 380C250 360 310 390 410 360"/><path d="M20 130C70 118 90 140 140 124S180 96 166 88"/></g>
        ${[[60, 350, 1], [300, 130, .7], [232, 330, .55]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-46 0L46-6L30 22L6 54L-14 30Z" fill="#0b3a33" stroke="#5df2b4" stroke-opacity=".5"/><path d="M-46 0L46-6L36 8L-34 12Z" fill="#2b9a7c"/></g>`).join('')}${serra(500, 60, 70, '#041713')}`,
      linha: () => `<rect width="400" height="70" fill="#1f5fae"/><path d="M0 66q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V560H0Z" fill="url(#m${n})"/><path d="M0 66q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0" fill="none" stroke="#c6ecff" stroke-width="3" opacity=".8"/>
        ${[[60, 50, 60], [170, 40, 90], [290, 60, 50]].map(([x, a, b]) => `<path d="M${x} 68L${x + a} 68L${x + a + b - 80} 460L${x - 60} 460Z" fill="#8ad4ff" opacity=".08"/>`).join('')}
        <path d="M-10 90L50 150L36 220L78 290L52 370L96 460L-10 560Z" fill="#081c47"/><path d="M410 110L352 180L370 250L326 330L356 400L300 480L410 560Z" fill="#081c47"/><path d="M50 150L36 220L78 290L52 370L96 460M352 180L370 250L326 330L356 400L300 480" fill="none" stroke="#58b9ff" stroke-width="2.500" opacity=".5"/>
        ${rep(26, () => `<circle cx="${i(e(60, 350))}" cy="${i(e(110, 520))}" r="${e(1.5, 6).toFixed(1)}" fill="none" stroke="#9adcff" opacity="${e(.3, .8).toFixed(2)}"/>`)}
        ${rep(7, k => { const x = 20 + k * 60, h = i(e(60, 170)); return `<path d="M${x} 560C${x - 24} ${540 - h * .5} ${x + 24} ${540 - h * .7} ${x} ${540 - h}C${x + 34} ${540 - h * .6} ${x - 6} ${540 - h * .3} ${x + 14} 560Z" fill="#0b2f63" stroke="#58b9ff" stroke-opacity=".35"/>`; })}${serra(540, 40, 60, '#040f2b')}${luz(200, 400, 120)}`,
      par: () => `${estrelas(40, 180)}<circle cx="200" cy="140" r="120" fill="url(#l${n})"/><path d="M200 78a62 62 0 0 0 0 124" fill="none" stroke="#ffb733" stroke-width="9"/><path d="M200 78a62 62 0 0 1 0 124" fill="none" stroke="#7fe6ff" stroke-width="9"/><circle cx="200" cy="140" r="56" fill="#0b0a14"/>
        <path d="M-10 560V250L40 190L70 236L112 204L150 300L200 330V560Z" fill="#3a1408"/><path d="M410 560V230L372 170L336 226L300 196L254 300L200 330V560Z" fill="#0b3350"/>
        <path d="M40 190L70 236L58 330L80 420L50 520M112 204L104 290L130 350" fill="none" stroke="#ff9a2e" stroke-width="4" opacity=".8" stroke-linejoin="round"/><path d="M372 170L336 226L352 320L326 420M300 196L310 290L280 350" fill="none" stroke="#a8f0ff" stroke-width="3" opacity=".7" stroke-linejoin="round"/>
        <ellipse cx="200" cy="430" rx="190" ry="78" fill="#170e18"/><path d="M200 356C90 356 20 390 20 430S90 504 200 504Z" fill="#e0650f" opacity=".85"/><path d="M200 356C310 356 380 390 380 430S310 504 200 504Z" fill="#2b9ed0" opacity=".85"/><path d="M60 430q30-10 60 0t70 0M80 462q30-10 60 0t50 0" fill="none" stroke="#ffd98a" stroke-width="4" opacity=".7"/><path d="M214 430l40-14 34 20 50-12M224 466l44-12 50 14" fill="none" stroke="#e2fbff" stroke-width="3" opacity=".8"/>
        ${rep(12, () => `<circle cx="${i(e(0, 190))}" cy="${i(e(200, 500))}" r="${e(1, 3.5).toFixed(1)}" fill="#ffc45a" opacity=".85"/>`)}${rep(7, () => { const x = i(e(220, 390)), y = i(e(220, 520)), h = e(10, 26); return `<path d="M${x} ${y}l${i(h * .3)}-${i(h)}l${i(h * .3)} ${i(h)}l-${i(h * .3)} ${i(h * .4)}Z" fill="#d6f8ff" opacity=".6"/>`; })}`,
      vezes: () => `${luz(210, 190, 210)}${rep(8, k => `<rect x="${k * 56 - 14}" width="${i(e(12, 22))}" height="560" fill="#1d3a0d" opacity=".75"/>`)}${rep(5, k => `<path d="M${k * 96 - 26} 560C${k * 96 - 6} 400 ${k * 96 - 30} 200 ${k * 96 - 10} 0H${k * 96 + 24}C${k * 96 + 14} 200 ${k * 96 + 40} 400 ${k * 96 + 34} 560Z" fill="#11240a" stroke="#c3f53c" stroke-opacity=".22"/>`)}
        ${[[0, 60, 40], [400, 40, 140], [-10, 220, 10], [410, 250, 168], [0, 400, -20], [400, 430, 200]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${rep(5, k => `<path transform="rotate(${k * 22 - 44})" d="M0-8C40-28 100-24 160 0C100 24 40 28 0 8Z" fill="${k % 2 ? '#2c5512' : '#21420e'}" stroke="#c3f53c" stroke-opacity=".5"/>`)}</g>`).join('')}
        ${rep(24, () => `<circle cx="${i(e(20, 380))}" cy="${i(e(40, 520))}" r="${e(1, 3.4).toFixed(1)}" fill="#e8ff8a" opacity="${e(.4, 1).toFixed(2)}"/>`)}${serra(530, 60, 34, '#0a1605')}`,
      dividir: () => `${estrelas(70, 300)}${luz(200, 180, 200)}<path d="M200 60l34 92-34 92-34-92Z" fill="#c09cff" opacity=".28"/><path d="M200 90l22 62-22 62-22-62Z" fill="#f3ebff" opacity=".85"/>${serra(330, 70, 90, '#2a1d50', .8)}
        ${[0, 1, 2, 3].map(k => { const x = 18 + k * 104, h = [210, 150, 176, 236][k]; return `<path d="M${x} ${430 - h}L${x + 12} ${418 - h}L${x + 30} ${426 - h}L${x + 48} ${412 - h}V430H${x}Z" fill="#1c1238" stroke="#c09cff" stroke-opacity=".35"/><path d="M${x + 12} ${440 - h}V430M${x + 24} ${440 - h}V430M${x + 36} ${440 - h}V430" stroke="#413073" stroke-width="3"/>`; }).join('')}
        <path d="M66 262a52 52 0 0 1 104 0h-14a38 38 0 0 0-76 0ZM274 250a52 52 0 0 1 60-52l-4 14a38 38 0 0 0-42 38Z" fill="#2a1d50" stroke="#c09cff" stroke-opacity=".35"/>
        ${[[90, 110], [320, 90], [262, 330], [130, 350]].map(([x, y], k) => `<path d="M${x} ${y}l22-9 16 14-9 22-23 5-14-16Z" fill="#3a2a68" stroke="#c09cff" stroke-opacity=".6" transform="rotate(${k * 30} ${x} ${y})"/>`).join('')}
        <path d="M-10 560V430H140L160 452L240 446L262 430H410V560Z" fill="#110a24"/><path d="M-10 430H140L160 452L240 446L262 430H410" fill="none" stroke="#c09cff" stroke-width="2.500" opacity=".6"/>`,
    };
    return `<svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="f${n}" x2="0" y2="1"><stop offset="0" stop-color="${p.d}"/><stop offset=".55" stop-color="${p.m}"/><stop offset="1" stop-color="${p.d}"/></linearGradient><linearGradient id="m${n}" x2="0" y2="1"><stop offset="0" stop-color="${p.m}"/><stop offset="1" stop-color="${p.d}"/></linearGradient><radialGradient id="l${n}"><stop offset="0" stop-color="${p.g}" stop-opacity=".6"/><stop offset="1" stop-color="${p.g}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="560" fill="url(#f${n})"/>${D[id]()}</svg>`;
  }

  window.Arte = { COR, FAMILIAS, BREUS, lumi, breu, cenario };
})();
