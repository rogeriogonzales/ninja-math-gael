// Baú: cofres com segredo. Três contas abrem o próximo cofre e soltam uma figurinha.
// Primeira metade: regras (rodam no Node, testes/test_bau.js). Segunda: desenho e toque.
(function (raiz) {
  const FORCAS = {
    soma: { nome: 'Soma', cor: 'soma', ops: ['soma'] }, tirar: { nome: 'Subtração', cor: 'tirar', ops: ['tirar'] },
    mista: { nome: 'Soma e subtração', cor: 'linha', ops: ['soma', 'tirar'] }, vezes: { nome: 'Vezes', cor: 'vezes', ops: ['vezes'] },
    dividir: { nome: 'Dividir', cor: 'dividir', ops: ['dividir'] }, tudo: { nome: 'Tudo', cor: 'par', ops: ['soma', 'tirar', 'vezes', 'dividir'] },
  };
  const TETO = { soma: [10, 10, 12, 15, 20, 20, 30, 40, 50, 60, 80, 100], tabuada: [3, 4, 5, 5, 6, 7, 8, 9, 10] };
  const SINAL = { soma: '+', tirar: '−', vezes: '×', dividir: '÷' };
  // O tamanho dos números sobe a cada 3 cofres abertos naquela força.
  const teto = (op, abertos) => { const L = TETO[op === 'soma' || op === 'tirar' ? 'soma' : 'tabuada']; return L[Math.min(L.length - 1, Math.floor(abertos / 3))]; };

  function conta(op, abertos, sorte = Math.random) {
    const m = teto(op, abertos), de = (a, b) => a + Math.floor(sorte() * (b - a + 1)); let a, b, v;
    if (op === 'soma') { v = de(m > 10 ? Math.ceil(m / 2) : 2, m); a = de(1, v - 1); b = v - a; }
    else if (op === 'tirar') { a = de(m > 10 ? Math.ceil(m / 2) : 2, m); b = de(1, a - 1); v = a - b; }
    else if (op === 'vezes') { a = de(2, Math.max(2, m)); b = de(1, m); v = a * b; }
    else { b = de(2, Math.max(2, m)); v = de(1, m); a = b * v; }
    return { op, a, b, v, q: `${a} ${SINAL[op]} ${b}` };
  }
  // As 3 contas do segredo, sem repetir. Força com mais de uma operação alterna.
  function segredo(forca, abertos, sorte = Math.random) {
    const ops = FORCAS[forca].ops.slice(), r = [];
    for (let i = ops.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ops[i], ops[j]] = [ops[j], ops[i]]; }
    for (let n = 0; r.length < 3; n++) { const c = conta(ops[r.length % ops.length], abertos, sorte); if (n > 50 || !r.some(x => x.q === c.q)) r.push(c); }
    return r;
  }
  // Primeiro erro: contar de novo, sem dizer se é mais ou menos. Segundo: a conta é explicada e trocada por outra.
  const nova = (contas, k, abertos, sorte = Math.random) => { let c; for (let n = 0; n < 50; n++) { c = conta(contas[k].op, abertos, sorte); if (!contas.some(x => x.q === c.q)) break; } return c; };
  const premio = limpo => (limpo ? 5 : 2);
  const Bau = { FORCAS, teto, conta, segredo, nova, premio };
  if (typeof module !== 'undefined') { module.exports = Bau; return; }

  // ---------- desenhos ----------
  const TEMAS = { piada: 'Piadas', animal: 'Animais', dino: 'Dinossauros', aranha: 'Homem-Aranha', miles: 'Miles Morales', ninja: 'Ninjago' };
  const olho = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#0a1825"/>`;
  const svg = (d, c = '', caixa = '0 0 100 80') => `<svg class="bau-arte ${c}" viewBox="${caixa}" aria-hidden="true">${d}</svg>`;
  const traco = (d, cor, w) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cheio = (d, cor) => `<path d="${d}" fill="${cor}"/>`;
  const cidade = (ceu, predio, lua) => `<rect width="100" height="80" rx="8" fill="${ceu}"/><circle cx="76" cy="18" r="10" fill="${lua}"/>` +
    [[4, 40, 14], [20, 28, 16], [38, 48, 12], [52, 36, 15], [69, 46, 12], [83, 32, 13]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${80 - y}" fill="${predio}"/>` +
      [0, 1, 2].map(i => `<rect x="${x + 3}" y="${y + 5 + i * 9}" width="3" height="4" fill="#ffd257"/><rect x="${x + w - 6}" y="${y + 9 + i * 9}" width="3" height="4" fill="#ffd257" opacity=".5"/>`).join('')).join('');
  const ARTE = {
    polvo: traco('M28 42Q10 42 6 58M32 46Q18 52 17 68M38 50Q29 60 30 75M46 52Q42 62 43 76M54 52Q58 62 57 76M62 50Q71 60 70 75M68 46Q82 52 83 68M72 42Q90 42 94 58', '#ff7ba0', 6) + cheio('M26 46Q22 8 50 8T74 46Q62 58 50 54T26 46Z', '#ff7ba0') + '<circle cx="40" cy="32" r="7" fill="#fff"/><circle cx="60" cy="32" r="7" fill="#fff"/>' + olho(41, 33, 3.5) + olho(59, 33, 3.5) + traco('M43 45Q50 50 57 45', '#7a1f3d', 2.5),
    peixe: cheio('M14 40Q40 6 72 34L92 18V62L72 46Q40 74 14 40Z', '#ffb733') + cheio('M42 22Q52 8 62 26ZM44 58Q52 72 60 55Z', '#ff8a3c') + '<circle cx="31" cy="35" r="6" fill="#fff"/>' + olho(30, 35, 3) + traco('M46 30Q54 40 46 50M56 32Q62 40 56 48', '#b35a0e', 2) + '<circle cx="8" cy="24" r="4" fill="#9fe6ff"/><circle cx="14" cy="12" r="2.5" fill="#9fe6ff"/>',
    baleia: cheio('M8 44Q10 20 42 20Q68 20 76 42Q84 40 84 30Q76 28 74 20Q86 18 88 26Q92 16 98 20Q98 30 90 34Q90 64 52 66Q12 68 8 44Z', '#4a9fe8') + cheio('M10 50Q30 58 66 52Q58 66 44 65Q18 66 10 50Z', '#cfeaff') + olho(24, 40, 3.5) + traco('M30 14Q26 4 18 6M30 14Q34 4 42 6M30 18V14', '#9fe6ff', 3),
    ave: cheio('M30 72Q22 46 34 30Q34 8 54 8Q72 8 72 28Q84 46 74 72Z', '#2b4a6b') + cheio('M42 70Q34 46 52 36Q70 46 64 70Z', '#fff') + cheio('M66 24L86 30L66 36Z', '#ffb733') + cheio('M34 72H48L44 78H30ZM58 72H72L76 78H62Z', '#ffb733') + '<circle cx="56" cy="23" r="6" fill="#fff"/>' + olho(57, 23, 3),
    elefante: cheio('M22 30Q22 12 50 12Q84 12 86 40V76H72V60H58V76H44V58Q40 56 36 52Z', '#8fa9c4') + traco('M28 30Q12 34 14 52Q15 66 26 64', '#8fa9c4', 10) + cheio('M38 18Q64 14 62 40Q56 56 42 48Z', '#6f8aa8') + olho(32, 30) + cheio('M26 46Q22 56 30 58L32 52Z', '#fff'),
    girafa: cheio('M46 76V56L40 26Q28 28 20 22Q18 14 28 12L40 8Q52 6 54 18L62 48Q84 48 86 60V76H78V66H68V76H60V66H54V76Z', '#ffc53d') + '<g fill="#a35a12"><circle cx="49" cy="28" r="4"/><circle cx="52" cy="42" r="5"/><circle cx="68" cy="56" r="5"/><circle cx="78" cy="60" r="3.5"/><circle cx="55" cy="56" r="4"/></g>' + traco('M40 9L36 2M48 9L49 2', '#a35a12', 3) + olho(36, 15),
    borboleta: cheio('M50 38Q34 2 12 10Q2 26 22 40Q6 56 18 70Q38 76 50 46Z', '#c09cff') + cheio('M50 38Q66 2 88 10Q98 26 78 40Q94 56 82 70Q62 76 50 46Z', '#c09cff') + '<g fill="#ffd257"><circle cx="24" cy="24" r="6"/><circle cx="76" cy="24" r="6"/><circle cx="27" cy="58" r="4.5"/><circle cx="73" cy="58" r="4.5"/></g>' + traco('M50 24V62M50 24L42 10M50 24L58 10', '#2b1d4a', 5),
    bicho: cheio('M22 46Q22 26 50 26Q78 26 78 50Q76 72 50 72Q24 72 22 46Z', '#b9845a') + '<circle cx="28" cy="24" r="12" fill="#b9845a"/><circle cx="72" cy="24" r="12" fill="#b9845a"/><circle cx="28" cy="24" r="6" fill="#f0c9a0"/><circle cx="72" cy="24" r="6" fill="#f0c9a0"/><ellipse cx="50" cy="58" rx="16" ry="11" fill="#f0c9a0"/>' + olho(39, 45, 3.5) + olho(61, 45, 3.5) + cheio('M44 52H56L50 59Z', '#3a1d0a'),
    estrela: cheio('M50 6L61 30L90 32L68 50L76 76L50 62L24 76L32 50L10 32L39 30Z', '#ff8a5c') + traco('M50 6L61 30L90 32L68 50L76 76L50 62L24 76L32 50L10 32L39 30Z', '#ff8a5c', 9) + '<g fill="#ffd257"><circle cx="50" cy="16" r="3"/><circle cx="80" cy="35" r="3"/><circle cx="20" cy="35" r="3"/><circle cx="70" cy="68" r="3"/><circle cx="30" cy="68" r="3"/></g>' + olho(43, 40, 3.5) + olho(57, 40, 3.5) + traco('M44 49Q50 54 56 49', '#7a2f12', 2.5),
    tubarao: cheio('M4 44Q22 24 46 26L54 6L64 28Q78 32 84 40L98 22L95 46L98 66L84 50Q60 66 34 60Q14 56 4 44Z', '#7d93a8') + cheio('M8 48Q30 54 58 52Q48 62 34 60Q18 56 8 48Z', '#e6eef5') + cheio('M42 54L38 74L56 56Z', '#5f7489') + cheio('M16 48l4 6 3-5 4 6 3-5 4 6 3-6Z', '#fff') + olho(24, 39, 3) + traco('M46 38V48M52 38V48M58 38V48', '#5f7489', 2),
    aguaviva: traco('M28 40Q20 54 30 62T28 78M42 42Q36 56 44 64T42 79M58 42Q52 56 60 64T58 79M72 40Q66 54 76 62T72 78', '#ff9bd0', 4) + cheio('M14 42Q14 6 50 6T86 42Q78 48 70 42Q60 50 50 42Q40 50 30 42Q22 48 14 42Z', '#c78bff') + traco('M28 22Q36 13 48 13', '#f0dcff', 4) + olho(40, 31, 3.5) + olho(60, 31, 3.5),
    abelha: cheio('M46 32Q28 2 44 4Q60 8 56 32Z', '#dff1ff') + cheio('M58 32Q62 4 78 10Q88 20 66 36Z', '#dff1ff') + '<ellipse cx="54" cy="48" rx="34" ry="22" fill="#ffc53d"/>' + traco('M50 27V69M64 28V68M77 34V62', '#2b1d10', 7) + cheio('M87 44L99 48L87 53Z', '#2b1d10') + olho(31, 43, 4) + traco('M26 30Q18 24 16 14M34 28Q30 20 32 10', '#2b1d10', 3) + traco('M26 53Q31 58 37 54', '#7a3d00', 2.5),
    caracol: cheio('M4 74Q6 62 22 62H80Q94 62 96 74Z', '#e8b56a') + cheio('M6 72Q2 40 14 36Q26 36 26 66Z', '#e8b56a') + traco('M10 40L6 24M18 38L22 23', '#e8b56a', 4) + olho(6, 22, 3.5) + olho(22, 21, 3.5) + '<circle cx="58" cy="42" r="28" fill="#b5623a"/>' + traco('M58 42Q64 36 66 44Q64 56 52 52Q42 42 52 30Q70 22 78 40Q80 60 60 64', '#ffd9a0', 4.5),
    tardigrado: traco('M24 58L20 74M40 62L38 77M58 62L60 77M74 58L78 74', '#9a7fb8', 9) + cheio('M10 44Q8 22 26 20Q50 8 76 20Q94 26 92 46Q88 66 52 66Q14 66 10 44Z', '#c3a6e0') + traco('M34 18Q28 40 36 64M52 14Q48 40 54 66M70 18Q70 40 72 62', '#9a7fb8', 2.5) + '<ellipse cx="12" cy="42" rx="7" ry="9" fill="#e6d3f7"/><circle cx="8" cy="42" r="3" fill="#5c4378"/>' + olho(22, 33, 3),
    ptero: cheio('M50 34Q30 10 2 18Q14 30 14 44Q24 38 30 48Q38 44 44 54L50 72L56 54Q62 44 70 48Q76 38 86 44Q86 30 98 18Q70 10 50 34Z', '#e07a4a') + cheio('M44 36Q42 22 50 16L78 8L60 24Q58 34 54 40Z', '#b9542a') + cheio('M48 20L22 4L52 12Z', '#ffc53d') + olho(53, 21, 2.5),
    plesio: cheio('M4 14Q6 4 18 6Q28 10 26 24Q26 38 40 40Q66 30 82 48L98 44L88 60Q66 72 44 62Q14 60 14 26L4 22Z', '#4fa3c7') + cheio('M44 56L30 76L56 64ZM66 58L74 78L78 58ZM52 40L62 22L64 38Z', '#357f9f') + olho(15, 13, 2.8) + traco('M4 78Q14 72 24 78T44 78T64 78T84 78T98 78', '#9fe6ff', 2.5),
    anquilo: cheio('M10 62Q8 44 22 42Q30 22 54 22Q80 22 84 44L96 34Q100 44 94 48L84 54V74H74V62H40V74H30V62Q16 68 10 62Z', '#b98a4e') + '<circle cx="93" cy="38" r="8" fill="#8f6430"/><g fill="#ffe0a3"><path d="M34 34l5-9 5 9ZM48 28l5-10 5 10ZM62 32l5-9 5 9ZM40 48l5-8 5 8ZM56 46l5-8 5 8ZM72 48l4-8 5 8Z"/></g>' + olho(20, 51, 3),
    pegadino: '<circle cx="50" cy="40" r="38" fill="#c98f52"/>' + cheio('M50 74Q36 66 40 52L20 34Q18 24 26 26L42 40L44 14Q50 4 56 14L58 40L74 26Q82 24 80 34L60 52Q64 66 50 74Z', '#6b401a'),
    pegada: '<circle cx="50" cy="40" r="38" fill="#5aa877"/><g fill="#143524"><path d="M50 40Q68 42 68 56Q66 66 50 62Q34 66 32 56Q32 42 50 40Z"/><ellipse cx="28" cy="36" rx="6.500" ry="8.500"/><ellipse cx="42" cy="24" rx="6.500" ry="9"/><ellipse cx="58" cy="24" rx="6.500" ry="9"/><ellipse cx="72" cy="36" rx="6.500" ry="8.500"/></g>',
    pena: cheio('M18 72Q14 30 56 8Q78 -2 86 8Q88 36 60 54Q42 66 28 62Z', '#5cc3f0') + cheio('M28 62Q30 36 86 8Q88 36 60 54Q42 66 28 62Z', '#2f8fe0') + traco('M12 78Q34 40 78 14', '#eaf7ff', 3.5) + traco('M44 40L38 28M56 30L52 18M40 46L56 50M52 36L70 40', '#eaf7ff', 2),
    mar: '<rect width="100" height="80" rx="8" fill="#12508a"/>' + traco('M0 24Q12 14 25 24T50 24T75 24T100 24M0 42Q12 32 25 42T50 42T75 42T100 42M0 60Q12 50 25 60T50 60T75 60T100 60', '#7fd0ff', 5) + '<circle cx="70" cy="12" r="4" fill="#dff4ff"/><circle cx="80" cy="7" r="2.500" fill="#dff4ff"/>',
    coala: '<circle cx="22" cy="30" r="18" fill="#9aa8b5"/><circle cx="78" cy="30" r="18" fill="#9aa8b5"/><circle cx="22" cy="30" r="10" fill="#e9d3da"/><circle cx="78" cy="30" r="10" fill="#e9d3da"/><ellipse cx="50" cy="44" rx="31" ry="29" fill="#aebbc7"/><ellipse cx="50" cy="48" rx="8" ry="12" fill="#27303a"/>' + olho(35, 40, 3.5) + olho(65, 40, 3.5) + traco('M43 65Q50 69 57 65', '#27303a', 2.5),
    gorila: cheio('M18 48Q14 6 50 4Q86 6 82 48Q80 76 50 76Q20 76 18 48Z', '#3a3f4a') + cheio('M28 36Q30 24 50 30Q70 24 72 36Q76 70 50 70Q24 70 28 36Z', '#8b8078') + '<ellipse cx="50" cy="50" rx="13" ry="8" fill="#5a5049"/><circle cx="45" cy="50" r="3" fill="#1d1917"/><circle cx="55" cy="50" r="3" fill="#1d1917"/>' + olho(39, 38, 3.5) + olho(61, 38, 3.5) + traco('M40 63Q50 67 60 63', '#1d1917', 2.5),
    rato: '<circle cx="26" cy="22" r="18" fill="#b3bcc6"/><circle cx="74" cy="22" r="18" fill="#b3bcc6"/><circle cx="26" cy="22" r="11" fill="#ffc2cf"/><circle cx="74" cy="22" r="11" fill="#ffc2cf"/>' + cheio('M24 44Q26 24 50 24T76 44Q72 62 50 76Q28 62 24 44Z', '#c9d1d9') + '<circle cx="50" cy="70" r="5" fill="#ff7d9c"/>' + olho(39, 44, 4) + olho(61, 44, 4) + traco('M38 64L18 60M38 68L20 72M62 64L82 60M62 68L80 72', '#7d8892', 1.800),
    morcego: cheio('M50 30Q42 24 40 12L46 20H54L60 12Q58 24 50 30ZM40 30Q20 10 2 24Q12 32 12 48Q22 42 28 54Q36 48 42 60L50 70L58 60Q64 48 72 54Q78 42 88 48Q88 32 98 24Q80 10 60 30Z', '#7a5ce0') + '<ellipse cx="50" cy="40" rx="14" ry="20" fill="#5a3fb8"/><circle cx="50" cy="26" r="13" fill="#6b4dd0"/>' + '<circle cx="45" cy="25" r="4" fill="#fff"/><circle cx="55" cy="25" r="4" fill="#fff"/>' + olho(45, 25, 2) + olho(55, 25, 2) + cheio('M46 33l2 5 2-5ZM51 33l2 5 2-5Z', '#fff'),
    camelo: cheio('M4 16Q6 6 18 8L26 14Q28 34 36 38Q40 14 56 14Q72 14 76 38Q90 40 90 54L94 66L86 58V78H78V60H50V78H42V58Q18 54 16 24L4 22Z', '#d9a45a') + olho(15, 14, 2.500) + traco('M48 22Q56 16 64 22', '#f3cf94', 3),
    porcoespinho: traco('M26 52L12 24M34 44L26 12M44 40L42 6M56 40L60 6M66 44L76 12M76 50L92 24M82 58L99 42', '#5a4636', 5) + cheio('M12 66Q20 34 54 34Q88 36 90 68Q70 76 50 74Q28 76 12 66Z', '#8a6d52') + cheio('M4 66Q14 48 32 54Q36 70 22 74Q8 74 4 66Z', '#e0bd94') + '<circle cx="5" cy="66" r="4" fill="#2b1d10"/>' + olho(19, 60, 3),
    trex: cheio('M4 62Q22 58 34 44Q40 24 52 22V10Q52 4 62 4H88Q96 6 96 18V26H74L90 32Q86 40 74 38H68Q70 52 62 58L64 74H72V78H54L52 62H46L40 74H46V78H30L36 58Q22 68 4 62Z', '#6fd36a') + cheio('M76 26l3 5 3-5 3 5 3-5Z', '#fff') + traco('M66 44L76 48L74 53', '#4aa648', 4) + olho(66, 13, 3),
    pescocudo: cheio('M2 66Q20 64 30 48Q42 34 62 42Q70 26 72 12Q74 2 86 4Q98 6 96 14Q92 20 82 17Q82 40 76 52V76H68V62Q56 68 46 62V76H38V58Q26 70 2 66Z', '#5fc4a8') + olho(86, 10) + '<g fill="#3f9a82"><circle cx="46" cy="47" r="4"/><circle cx="57" cy="52" r="3"/><circle cx="36" cy="53" r="3"/></g>',
    tricera: cheio('M6 52Q18 50 24 42Q32 26 56 30L60 24Q62 8 78 10Q90 16 86 38Q98 44 96 58L86 62L78 56V76H68V64H42V76H32V60Q18 62 6 52Z', '#e88a5a') + cheio('M64 24Q70 14 80 16Q86 28 78 40Q68 36 64 24Z', '#c4602f') + cheio('M70 34L66 8L78 30ZM82 34L92 12L88 38ZM94 48L100 40L96 54Z', '#fff1cc') + olho(78, 44, 3),
    estego: cheio('M26 40L30 20L40 34L46 10L56 30L66 14L70 36Z', '#ffb733') + cheio('M2 40Q14 62 24 48Q34 28 54 30Q76 32 82 52Q96 50 98 58Q96 68 80 66L74 66V76H66V68H44V76H36V66Q24 62 20 62Q6 60 2 40Z', '#8fbf4a') + olho(90, 57) + traco('M4 42L2 32M9 48L12 36', '#fff1cc', 3),
    ovo: cheio('M10 66Q50 88 90 66L84 58H16Z', '#a9743f') + '<g fill="#fff1cc"><ellipse cx="32" cy="50" rx="13" ry="18"/><ellipse cx="68" cy="50" rx="13" ry="18"/><ellipse cx="50" cy="40" rx="16" ry="23"/></g>' + traco('M36 34L44 40L50 32L56 42L64 34', '#8a5a2a', 2.5) + traco('M14 62Q50 74 86 62', '#7a4f26', 4),
    piada: '<rect x="6" y="6" width="88" height="56" rx="24" fill="#ffd257"/>' + cheio('M28 58L18 78L48 60Z', '#ffd257') + traco('M28 28Q34 20 40 28M60 28Q66 20 72 28', '#3a1606', 4) + cheio('M28 38H72Q68 56 50 56T28 38Z', '#3a1606') + cheio('M38 50Q50 42 62 50Q50 58 38 50Z', '#ff5d7e'),
    aranha: cidade('#12306b', '#0a1a3d', '#fff1cc') + traco('M0 0L34 30M0 0L44 12M0 0L14 42M16 4Q14 14 6 18M29 8Q25 25 11 33M42 12Q36 35 15 43', '#dbeaff', 1.2),
    miles: cidade('#3a1450', '#14081f', '#ff7ba0') + traco('M0 72Q14 56 22 40Q50 82 78 40Q86 56 100 72', '#5df2b4', 2) + traco('M22 40V80M78 40V80M0 72H100', '#5df2b4', 3.5),
    ninja: '<rect width="100" height="80" rx="8" fill="#ff8a5c"/><circle cx="72" cy="24" r="14" fill="#ffe27a"/>' + cheio('M0 80L34 22L62 80Z', '#6d2236') + cheio('M40 80L70 40L100 80Z', '#8f3346') + cheio('M24 40L34 22L44 40L38 37L34 42L29 37Z', '#fff') + '<g fill="#2b0d1a"><path d="M50 56Q68 54 70 46Q72 54 90 56Z"/><path d="M54 68Q68 66 70 60Q72 66 86 68Z"/><rect x="60" y="56" width="20" height="8"/><rect x="62" y="68" width="16" height="12"/></g>',
  };
  const arte = (tema, c) => svg(ARTE[(c && c.a) || tema] || ARTE[{ animal: 'bicho', dino: 'trex' }[tema]], c && c.a ? 'bau-figura' : 'bau-cena-arte');
  const CAPA = { piada: 'piada', animal: 'girafa', dino: 'trex', aranha: 'aranha', miles: 'miles', ninja: 'ninja' };
  const capa = t => svg(ARTE[CAPA[t]]);
  const cofre = n => `<div class="bau-cofre"><div class="bau-dentro"></div><div class="bau-porta">${svg('<circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" stroke-width="6"/><path d="M50 16V84M16 50H84M26 26L74 74M74 26L26 74" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="11" fill="currentColor"/>', 'bau-volante', '0 0 100 100')}<b>${n}</b></div></div>`;

  // ---------- telas ----------
  function abre(palco, api) {
    const C = raiz.BauConteudo, D = api.dados, som = api.som;
    D.abertos = D.abertos || {}; D.forca = D.forca || {}; D.limpos = D.limpos || 0;
    const el = document.createElement('div'); el.className = 'bau'; palco.innerHTML = ''; palco.append(el);
    const $ = q => el.querySelector(q), $$ = q => el.querySelectorAll(q), tocar = (q, f) => $$(q).forEach(b => (b.onclick = () => { som.toque(); f(b); }));
    const abertos = t => C[t].filter(c => D.abertos[c.id]).length, proximo = t => C[t].findIndex(c => !D.abertos[c.id]);
    let volta = null;
    api.volta = () => { if (!volta || !el.isConnected) return false; volta(); return true; };
    const tela = (classe, titulo, html, antes) => { el.className = 'bau ' + classe; el.innerHTML = html; volta = antes || null; api.titulo(titulo); };

    function inicio() {
      tela('m-linha', 'Cofres', `<p class="bau-frase">Cada cofre guarda uma surpresa. Qual você quer?</p><div class="bau-temas">${Object.keys(TEMAS).map(t => `<button type="button" class="bau-tema" data-t="${t}">${capa(t)}<b>${TEMAS[t]}</b><span>${abertos(t)} de ${C[t].length}</span></button>`).join('')}</div><button type="button" class="botao vidro" data-album>Álbum</button>`);
      tocar('[data-t]', b => tema(b.dataset.t)); tocar('[data-album]', () => album(D.tema || 'piada', inicio));
    }
    function tema(t) {
      D.tema = t; api.salva(); const i = proximo(t), tudo = i < 0;
      tela('m-par', TEMAS[t], `<div class="bau-vitrine">${tudo ? capa(t) : cofre(i + 1)}</div><p class="bau-frase">${tudo ? 'Você abriu todos os cofres daqui! Releia no álbum.' : `Cofre ${i + 1} de ${C[t].length}. Escolha a força para abrir.`}</p>${tudo ? '' : `<div class="bau-forcas">${Object.entries(FORCAS).map(([k, f]) => `<button type="button" class="bau-forca m-${f.cor}${D.ultima === k ? ' ultima' : ''}" data-f="${k}">${f.nome}</button>`).join('')}</div>`}<button type="button" class="botao vidro" data-album>Álbum</button>`, inicio);
      tocar('[data-f]', b => jogo(t, b.dataset.f)); tocar('[data-album]', () => album(t, () => tema(t)));
    }

    function jogo(t, forca) {
      const i = proximo(t), c = C[t][i], contas = segredo(forca, D.forca[forca] || 0), f = FORCAS[forca];
      D.ultima = forca; api.salva();
      let k = 0, digitado = '', erros = 0, limpo = true, preso = false;
      tela('bau-jogo m-' + f.cor, `Cofre ${i + 1}`, `<div class="bau-segredo">${contas.map(() => '<i></i>').join('')}</div><p class="bau-conta" aria-live="polite"></p><p class="bau-recado" aria-live="polite"></p><button type="button" class="botao vidro bau-ver">Ver quadradinhos</button><div class="bau-teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button type="button" class="bau-tecla" data-n="${n}">${n}</button>`).join('')}<button type="button" class="bau-tecla bau-apaga">Apagar</button><button type="button" class="bau-tecla bau-ok" disabled>Conferir</button></div><div class="bau-apoio" hidden></div>`, () => tema(t));
      const diz = (txt, cl = '') => { const r = $('.bau-recado'); r.textContent = txt; r.className = 'bau-recado ' + cl; };
      const pinta = () => { const q = contas[k]; $('.bau-conta').innerHTML = `<span>${q.q} =</span><b class="${digitado ? '' : 'bau-vazio'}">${digitado || '?'}</b>`; $('.bau-ok').disabled = !digitado; $$('.bau-segredo i').forEach((s, j) => { s.textContent = j < k ? contas[j].v : ''; s.className = j < k ? 'ok' : j === k ? 'vez' : ''; }); };
      const tecla = n => { if (preso) return; if (digitado.length >= 3 || digitado === '0') digitado = ''; digitado += n; som.toque(); pinta(); };
      $$('[data-n]').forEach(b => (b.onclick = () => tecla(b.dataset.n)));
      $('.bau-apaga').onclick = () => { if (preso) return; som.toque(); digitado = digitado.slice(0, -1); pinta(); };
      $('.bau-ver').onclick = () => { if (preso) return; som.toque(); $('.bau-ver').classList.remove('chama'); apoio(contas[k]); };
      $('.bau-ok').onclick = () => {
        if (preso || !digitado) return; const q = contas[k], v = +digitado; digitado = '';
        if (v !== q.v) { erros++; limpo = false; som.nega(); api.errou({ q: q.q, v, certo: q.v }); pinta(); diz(`${v} não. Conte de novo.`, 'ruim'); const s = $('.bau-segredo'); s.classList.remove('treme'); void s.offsetWidth; s.classList.add('treme'); $('.bau-ver').classList.add('chama'); if (erros > 1) { erros = 0; $('.bau-ver').classList.remove('chama'); contas[k] = nova(contas, k, D.forca[forca] || 0); pinta(); diz('Agora outra conta.'); apoio(q, true); } return; }
        k++; erros = 0; som.carta(k + 2); $('.bau-ver').classList.remove('chama'); diz(`${q.q} = ${q.v}. ${k < 3 ? 'Girou! Próximo número.' : 'O cofre destravou!'}`, 'bom');
        if (k < 3) return pinta();
        preso = true; $('.bau-conta').innerHTML = `<span>${q.q} =</span><b>${q.v}</b>`; $$('.bau-segredo i').forEach((s, j) => { s.textContent = contas[j].v; s.className = 'ok'; });
        setTimeout(() => { if (el.isConnected && $('.bau-ok')) abrindo(t, forca, c, i, limpo); }, 700);
      };
      pinta(); diz('Acerte 3 contas. Cada resposta é um número do segredo.');
    }

    // Os quadradinhos: cada um é uma unidade. Encolhem até caber, sem rolar.
    function apoio(q, pronta) {
      const a = $('.bau-apoio'), muitos = (n, c) => `<i class="${c}"></i>`.repeat(n);
      const fila = (n, f) => Array.from({ length: n }, (_, j) => f(j)).join('');
      const dez = (n, classe) => fila(Math.ceil(n / 10), l => `<div class="bau-fila bau-dez">${fila(Math.min(10, n - l * 10), j => `<i class="${classe(l * 10 + j)}"></i>`)}</div>`);
      let h, txt;
      if (q.op === 'soma') { h = dez(q.v, j => (j < q.a ? 'um' : 'dois')); txt = `${q.a} de uma cor e ${q.b} de outra. Conte todos.`; }
      else if (q.op === 'tirar') { h = dez(q.a, j => (j < q.v ? 'um' : 'fora')); txt = `Eram ${q.a}. ${q.b === 1 ? 'Saiu 1' : `Saíram ${q.b}`}. Conte os que ficaram.`; }
      else if (q.op === 'vezes') { h = fila(q.a, () => `<div class="bau-fila">${muitos(q.b, 'um')}</div>`); txt = `${q.a} fileiras de ${q.b}. Conte todos.`; }
      else if (!pronta) { h = fila(q.v, () => `<div class="bau-fila">${muitos(q.b, 'um')}</div>`); txt = `Cada fileira dá 1 para cada um dos ${q.b} grupos. Conte as fileiras.`; }
      else { h = `<div class="bau-grupos">${fila(q.b, () => `<div>${muitos(q.v, 'um')}</div>`)}</div>`; txt = `${q.a} em ${q.b} grupos iguais.`; }
      if (pronta) txt = 'A conta era assim. Veja e tente outra.';
      a.innerHTML = `<p class="bau-conta">${q.q} = ${pronta ? q.v : '?'}</p><p>${txt}</p><div class="bau-quadros">${h}</div><button type="button" class="botao">${pronta ? 'Outra conta' : 'Digitar'}</button>`; a.hidden = false;
      const caixa = a.querySelector('.bau-quadros'); let s = 34; caixa.style.setProperty('--q', s + 'px');
      while (s > 6 && (caixa.scrollHeight > caixa.clientHeight || caixa.scrollWidth > caixa.clientWidth)) caixa.style.setProperty('--q', --s + 'px');
      a.querySelector('button').onclick = () => { som.toque(); a.hidden = true; };
    }

    function abrindo(t, forca, c, i, limpo) {
      D.abertos[c.id] = 1; D.forca[forca] = (D.forca[forca] || 0) + 1; if (limpo) D.limpos++; api.salva();
      tela('m-par', TEMAS[t], `<div class="bau-vitrine abre">${cofre(i + 1)}</div><p class="bau-frase">Abriu!</p>`, () => tema(t));
      som.poder();
      const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches, marca = $('.bau-vitrine');
      setTimeout(() => {
        const n = premio(limpo); if (!marca.isConnected) return api.premia(n, el); // saiu no meio da animação: os cristais valem
        som.vitoria();
        cartao(t, i, () => tema(t), `<p class="bau-ganhou">+${n} cristais${limpo ? ', sem nenhum erro!' : ''}</p>`, () => tema(t));
        api.premia(n, $('.bau-cartao'));
      }, reduz ? 300 : 1500);
    }

    // A figurinha grande: piada mostra a pergunta primeiro.
    function cartao(t, i, antes, extra, seguir) {
      const c = C[t][i], mais = proximo(t) >= 0;
      tela('m-par', TEMAS[t], `<div class="bau-cartao${extra ? ' novo' : ''}">${arte(t, c)}<div class="bau-texto"><p>${c.p || c.t}</p>${c.p ? '<button type="button" class="botao bau-resposta">Ver resposta</button><p class="bau-r" hidden></p>' : ''}</div></div>${extra || ''}<div class="bau-acoes">${seguir ? `${mais ? '<button type="button" class="botao" data-mais>Próximo cofre</button>' : ''}<button type="button" class="botao vidro" data-album>Álbum</button>` : '<button type="button" class="botao" data-volta>Voltar ao álbum</button>'}</div>`, antes);
      const r = $('.bau-resposta');
      if (r) r.onclick = () => { som.carta(4); r.hidden = true; const p = $('.bau-r'); p.textContent = c.r; p.hidden = false; };
      tocar('[data-mais]', seguir); tocar('[data-album]', () => album(t, () => tema(t))); tocar('[data-volta]', antes);
    }

    function album(t, antes, rolagem = 0) {
      tela('m-linha', 'Álbum', `<div class="bau-abas">${Object.keys(TEMAS).map(k => `<button type="button" class="bau-aba${k === t ? ' sel' : ''}" data-a="${k}">${TEMAS[k]}</button>`).join('')}</div><p class="bau-frase">${abertos(t)} de ${C[t].length} abertos</p><div class="rolo"><div class="bau-grade">${C[t].map((c, i) => (D.abertos[c.id]
        ? `<button type="button" class="bau-fig" data-i="${i}" aria-label="figurinha ${i + 1}">${arte(t, c)}<b>${i + 1}</b></button>`
        : `<div class="bau-fig fechado" aria-label="cofre ${i + 1} fechado">${svg('<rect x="14" y="4" width="72" height="68" rx="8" fill="currentColor"/><rect x="22" y="70" width="10" height="8" fill="currentColor"/><rect x="68" y="70" width="10" height="8" fill="currentColor"/><circle cx="50" cy="38" r="17" fill="none" stroke="#0c1c29" stroke-width="6"/><circle cx="50" cy="38" r="5" fill="#0c1c29"/>')}<b>${i + 1}</b></div>`)).join('')}</div></div>`, antes);
      const rolo = $('.rolo'); rolo.scrollTop = rolagem;
      tocar('[data-a]', b => album(b.dataset.a, antes)); tocar('[data-i]', b => { const y = rolo.scrollTop; cartao(t, +b.dataset.i, () => album(t, antes, y)); });
    }
    inicio();
  }
  raiz.Bau = Object.assign(Bau, { abre, temArte: a => a in ARTE });
})(this);
