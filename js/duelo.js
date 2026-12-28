// O duelo: o Breu ergue um escudo com um número e a criança monta o golpe exato com as cartas da mão.
(function () {
  const { golpe, falta, total, certo, solucoes, reator, conta, aviso, num, porSoma, forma, escreve, anda, MUNDOS } = Mat;
  const { COR, FAMILIAS, lumi, breu, cenario } = Arte;
  const S = Som, CHEIO = 3, CORACOES = 5;
  const rep = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)).join('');
  const uso = (n, c = '') => `<svg class="ico ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const cores = id => (id === 'par' ? [COR.par.g, COR.gelo.g, '#fff'] : [COR[id].g, COR[id].w, COR[id].l]);
  const PEDIDO = q => ({ soma: `Chegue a ${q.alvo} com as cartas.`, tirar: `Tire até ficar com ${num(q.alvo)}.`, linha: `Vá do ${num(q.ini)} até o ${num(q.alvo)}.`, par: q.alvo === 0 ? 'Junte sol e gelo até dar zero.' : `Junte sol e gelo até dar ${num(q.alvo)}.`,
    vezes: q.a ? `${q.a} fileiras. Quantos em cada para dar ${q.alvo}?` : `Quais duas cartas, multiplicadas, dão ${q.alvo}?`,
    dividir: q.modo === 'grupos' ? `Quantos portais recebem ${q.cada} cada um?` : q.modo === 'resto' ? 'Quanto em cada portal? E quanto sobra?' : `Reparta ${q.alvo} por igual em ${q.k} portais.` })[q.tipo];

  // Total parcial, nos primeiros duelos de cada tipo e depois de um erro.
  const PARCIAL = (q, t) => ({ soma: `Já deu ${t} de ${q.alvo}.`, tirar: `Ficou com ${num(t)}. Precisa ficar com ${num(q.alvo)}.`, linha: `Está no ${num(t)}. Vá até o ${num(q.alvo)}.`, par: `Deu ${num(t)}. Precisa dar ${num(q.alvo)}.` })[q.tipo] || PEDIDO(q);

  const PERGUNTA = { soma: 'Quanto dá?', tirar: 'Quanto fica?', linha: 'Onde vai parar?', par: 'Quanto dá?', vezes: 'Quanto dá?', dividir: 'Quanto usa?' };
  const SUBIU = { 2: 'Etapa 2: você escreve!', 3: 'Etapa 3: por partes!', 4: 'Etapa 4: direto!' };
  const DICA = { soma: 'Conte os quadradinhos acesos.', tirar: 'Conte os quadradinhos acesos.', linha: 'Veja onde parou.', par: 'Veja o que sobrou.', vezes: 'Conte os quadradinhos acesos.', dividir: 'Conte nos portais.' };

  // ---------- quadro: a quantidade que as cartas representam ----------
  const luzes = (n, f) => rep(n, i => `<i class="luz ${f(i)}"></i>`);
  function quadro(q, sel) {
    const v = sel.map(i => q.cartas[i].v), t = total(q, sel);
    if (q.tipo === 'soma') {
      const dono = []; for (let i = 0; i < q.ini; i++) dono.push('base'); v.forEach((n, k) => { for (let i = 0; i < n; i++) dono.push('c' + k % 3); });
      const n = Math.max(q.alvo, dono.length);
      return `<div class="dezenas" style="--k:${Math.min(10, n)}">${luzes(n, i => (i >= q.alvo ? 'passou' : dono[i] || ''))}</div>`;
    }
    if (q.tipo === 'tirar') return `<div class="dezenas" style="--k:${Math.min(10, q.ini)}">${luzes(q.ini, i => (i < t ? 'base' : 'foi') + (i < q.alvo ? ' meta' : ''))}</div>`;
    if (q.tipo === 'par') {
      const { sol, gelo } = reator(q, sel), n = Math.max(sol, gelo, 5), p = Math.min(sol, gelo);
      return `<div class="reator" style="--n:${n}"><div>${rep(n, i => `<i class="${i < sol ? (i < p ? 'nulo' : 'vivo') : 'vago'}">${i < sol ? uso('sol') : ''}</i>`)}</div><div>${rep(n, i => `<i class="${i < gelo ? (i < p ? 'nulo' : 'vivo') : 'vago'}">${i < gelo ? uso('gelo') : ''}</i>`)}</div></div>`;
    }
    if (q.tipo === 'vezes') {
      const l = q.a || v[0] || 0, c = q.a ? v[0] || 0 : v[1] || 0, lado = Math.min(20, Math.floor(100 / Math.max(l, 1)) - 4);
      return l ? `<div class="fileiras" style="--l:${lado}px">${rep(l, i => `<div>${c ? luzes(c, j => (i * c + j >= q.alvo ? 'passou' : 'c' + i % 2)) : '<i class="trilho"></i>'}</div>`)}</div>` : '<p class="vazio">fileiras × quantas em cada</p>';
    }
    const k = q.k || v[0] || 0, cada = q.cada || v[0] || 0, usou = k * cada, resta = q.alvo - usou;
    return `<div class="partilha"><div class="reserva">${luzes(Math.max(0, resta), () => (q.modo === 'resto' && v.length ? 'c1' : 'base'))}${resta < 0 ? `<b>${falta(-resta).toLowerCase()}</b>` : resta === 0 ? '<b>tudo repartido</b>' : ''}</div>
      <div class="portais">${rep(k, i => `<div class="portal">${luzes(cada, j => (i * cada + j >= q.alvo ? 'passou' : 'c0'))}</div>`) || '<p class="vazio">nenhum portal aberto</p>'}</div></div>`;
  }
  const naCarta = (q, c) => ({ n: q.tipo === 'linha' ? (c.v > 0 ? '+' : '') + num(c.v) : num(c.v), sol: '+' + c.v, gelo: num(c.v), tiraGelo: `−(${num(-c.v)})`, tiraSol: `−(+${-c.v})` })[c.k];

  function comeca(cfg) {
    const app = cfg.app, vivo = () => app.isConnected && app.dataset.duelo === marca, marca = String(Date.now() + Math.random());
    app.dataset.duelo = marca;
    const dorme = ms => new Promise(r => setTimeout(r, ms));
    const espera = async ms => { await dorme(ms * Duelo.ritmo); while (vivo() && app.querySelector('dialog[open]')) await dorme(60); }; // pausa segura o duelo
    const $ = s => app.querySelector(s), M = id => MUNDOS.find(m => m.id === id);
    const D = { coracoes: CORACOES, carga: {}, ativo: cfg.equipe[0].id, combo: 0, maior: 0, erros: 0, golpes: 0, tropecos: 0, escudo: false, dobro: false, evita: [], onda: 0, cristais: 0, caiu: false, preso: true };
    cfg.equipe.forEach(l => { D.carga[l.id] = 0; });
    const membro = id => cfg.equipe.find(l => l.id === id), forca = () => 1 + .06 * (membro(D.ativo).nivel - 1);
    let q, sel = [], tent = 0, guia = false, ajudado = false, sonar = -1;
    // caderno: linhas[k] é a conta da carta sel[k]; escritas = quantas já estão prontas; vistas = quantas os quadradinhos já mostram; aberta = a casa que espera resposta
    let linhas = [], escritas = 0, vistas = 0, aberta = null, tropecou = false, apagou = 0, grau = 1, riscado = false, subiu = 0;
    // nome comprido: a letra encolhe até caber em duas linhas, e só parte a palavra em último caso
    const cabe = (e, t) => { e.style.overflowWrap = ''; e.style.fontSize = t + 'px'; while (t > 9 && (e.scrollWidth > e.clientWidth || e.scrollHeight > 33)) e.style.fontSize = (t -= .5) + 'px'; if (e.scrollWidth > e.clientWidth) e.style.overflowWrap = 'anywhere'; };
    const vale = () => solucoes(q).filter(x => x.every(i => !mao.children[i].disabled)); // sem as cartas que a Rajada levou

    function novoBreu() {
      const alvo = cfg.torre ? cfg.sorteia() : { mundo: cfg.mundo, fase: cfg.fase };
      D.mundo = alvo.mundo; D.fase = alvo.fase; D.chefe = !cfg.torre && cfg.fase === 5; D.furia = false; D.onda++;
      D.max = D.vida = Math.round((cfg.torre ? 3 : D.chefe ? 8 : 4 + Math.floor(cfg.fase / 2)) * 17 * forca());
      D.nome = cfg.nomes.breu(D.mundo, D.chefe ? 1 : 0);
    }
    novoBreu();
    app.className = `duelo m-${D.mundo}`;
    app.innerHTML = `<div class="fundo">${cenario(D.mundo)}</div>
      <header><button type="button" class="hex" id="sai" aria-label="Pausar">${uso('pausa')}</button>
        <div class="vida"><p><b id="nome"></b><span id="onda"></span></p><div class="barra"><u></u><i></i></div></div><button type="button" class="hex" id="ver-caderno">${uso('caderno')}</button></header>
      <section class="arena"><div class="palco"><div class="regua"></div><div class="nadador"></div><div class="breu-lugar"><div class="sombra-breu"></div><div class="fera"></div><div class="escudo"><svg viewBox="0 0 100 112" aria-hidden="true"><path d="M50 3L95 29V83L50 109L5 83V29Z"/></svg><b></b></div></div><p class="combo"></p></div>
        <div class="linha-equipe"><div class="jogador">${cfg.rosto || ''}<b class="dono"></b><div class="coracoes"></div></div><div class="equipe">${cfg.equipe.map(l => `<button type="button" class="membro m-${l.id}" data-id="${l.id}"><span class="anel"></span>${lumi(l.id, forma(l.nivel))}<em></em></button>`).join('')}</div></div></section>
      <section class="painel"><p class="conta"></p><div class="caderno"><div class="etapas" role="img">${rep(4, () => '<i></i>')}</div><div class="folha"></div><button type="button" class="borracha" aria-label="Apagar a última linha">${uso('borracha')}</button></div><p class="recado" aria-live="polite"></p><div class="quadro"></div><div class="mao"></div><div class="respostas" hidden></div><button type="button" class="botao atacar">${uso('golpe')} Atacar</button></section>
      <div class="faixa" aria-hidden="true"><b></b></div><dialog class="aviso"></dialog>`;
    $('.dono').textContent = cfg.dono || ''; cabe($('.dono'), 13);
    const fera = $('.fera'), palco = $('.palco'), mao = $('.mao'), bt = $('.atacar'), recado = (t, c = '') => { const r = $('.recado'); r.textContent = t; r.className = 'recado ' + c; };
    const onde = el => Fx.centro(el), noBreu = () => onde(fera), noAtivo = () => onde(q && q.tipo === 'linha' ? $('.nadador') : $(`.membro[data-id="${D.ativo}"]`));
    const faixa = (t, c = '') => { const f = $('.faixa'); f.className = 'faixa ' + c; f.firstElementChild.textContent = t; void f.offsetWidth; f.classList.add('passa'); setTimeout(() => f.classList.remove('passa'), 1050); };

    function hud() {
      const k = Math.max(0, D.vida / D.max) * 100; $('.barra i').style.width = $('.barra u').style.width = k + '%';
      $('#nome').textContent = D.nome; $('#onda').textContent = cfg.torre ? `Onda ${D.onda}` : D.chefe ? 'Guardião' : M(D.mundo).fases[D.fase].nome;
      $('.coracoes').innerHTML = rep(CORACOES, i => uso('coracao', i < D.coracoes ? 'on' : '')) + (D.escudo ? uso('escudo', 'on') : ''); $('.coracoes').setAttribute('role', 'img'); $('.coracoes').setAttribute('aria-label', `${D.coracoes} de ${CORACOES} corações`);
      app.querySelectorAll('.membro').forEach(b => { const id = b.dataset.id, c = D.carga[id]; b.classList.toggle('ativo', id === D.ativo); b.classList.toggle('pronto', c >= CHEIO); b.style.setProperty('--c', c / CHEIO * 100 + '%'); b.lastElementChild.innerHTML = c >= CHEIO ? uso(FAMILIAS[id].icone) : ''; b.lastElementChild.append(cfg.nomes.lumi(id)); cabe(b.lastElementChild, 12); b.setAttribute('aria-label', `${cfg.nomes.lumi(id)}, poder ${FAMILIAS[id].poder} ${c >= CHEIO ? 'pronto' : c + ' de ' + CHEIO}`); });
      const x = $('.combo'); x.textContent = D.combo > 1 ? `Combo ×${D.combo}` : ''; x.classList.toggle('quente', D.combo > 2); app.classList.toggle('em-dobro', D.dobro);
      S.calor(D.furia ? 3 : D.combo > 3 ? 2 : D.combo > 1 ? 1 : 0);
    }

    function regua(destino) {
      const linha = q.tipo === 'linha', bl = $('.breu-lugar'); if (palco.classList.contains('fosso') !== linha) { bl.style.transition = 'none'; palco.classList.toggle('fosso', linha); void bl.offsetHeight; bl.style.transition = ''; } // troca de cenário sem animar o tamanho
       if (!linha) { $('.breu-lugar').style.top = ''; fera.style.translate = ''; return; }
      const L = q.lim, n = 2 * L + 1, y = v => (L - Math.max(-L, Math.min(L, v)) + .5) / n * 100;
      const p = destino !== undefined ? destino : total(q, sel.slice(0, vistas)), a = Math.min(q.ini, p), b = Math.max(q.ini, p);
      $('.regua').style.setProperty('--n', n);
      $('.regua').innerHTML = `<div class="mar" style="top:${y(0)}%"></div>` + rep(n, i => { const v = L - i; return `<div class="andar${v === 0 ? ' zero' : ''}${v < 0 ? ' neg' : ''}${v >= a && v <= b && v !== q.ini ? ' rota' : ''}${v === p ? ' aqui' : ''}" style="top:${y(v)}%"><span>${num(v)}</span></div>`; });
      const nd = $('.nadador'); if (nd.dataset.id !== D.ativo) { nd.dataset.id = D.ativo; nd.innerHTML = lumi(D.ativo, forma(membro(D.ativo).nivel)); }
      const h = palco.clientHeight, dentro = (yy, meio) => Math.max(0, meio - yy) - Math.max(0, yy + meio - h), fora = Math.abs(p) > L; // o andar fica exato; só o boneco se encolhe para dentro da tela
      const yn = fora ? (p > 0 ? 0 : 100) : y(p); nd.style.top = yn + '%'; nd.firstElementChild.style.translate = `0 ${dentro(yn / 100 * h, nd.offsetHeight / 2)}px`; nd.dataset.fora = fora ? num(p) : ''; nd.classList.toggle('abaixo', p < 0);
      const lugar = $('.breu-lugar'); lugar.style.top = y(q.alvo) + '%'; fera.style.translate = `0 ${dentro(y(q.alvo) / 100 * h, lugar.offsetHeight / 2)}px`;
    }

    function atualiza(mostra) {
      const c = $('.conta'), tk = q.tipo === 'dividir' && !(mostra && certo(q, sel)) ? conta(q, []) : conta(q, sel, mostra, com() && !aberta && sel.length > 0 && escritas === sel.length); // na divisão, a conta de cima só se completa quando é verdade
      c.classList.toggle('longa', tk.length > 5); c.innerHTML = tk.map(t => `<span class="${t === '?' ? 'slot' : /^[+−×÷=]$/.test(t) ? 'op' : t === 'sobra' ? 'pal' : 'n'}">${t}</span>`).join('');
      const Q = $('.quadro'), ve = q.tipo !== 'linha'; Q.hidden = !ve; if (ve) Q.innerHTML = quadro(q, sel.slice(0, vistas)); folha();
      regua();
      mao.querySelectorAll('.carta').forEach((b, i) => { b.classList.toggle('sel', sel.includes(i)); b.setAttribute('aria-pressed', sel.includes(i)); b.dataset.vez = q.vagas === 2 && sel.includes(i) ? sel.indexOf(i) + 1 : ''; });
      bt.disabled = D.preso || !!aberta || !(porSoma(q) ? sel.length : sel.length === q.vagas);
      pistas();
    }
    // ---------- caderno ----------
    const peca = (p, k) => (p === '·' ? '<span class="op">e</span>' : p.i ? uso(p.i) : p.c === undefined ? `<span class="${/^\d|^[−(]\S/.test(p) ? 'n' : p.length > 1 ? 'txt' : 'op'}">${p}</span>` : aberta && k > aberta.k ? '<b class="casa"></b>' : aberta && k === aberta.k ? `<b class="casa aqui${aberta.erros > 1 ? ' tracejada' : ''}">${aberta.erros > 1 ? num(p.c) : '?'}</b>` : `<b class="casa feita${aberta && k === aberta.k - 1 || !aberta && k === ultima ? ' nova' : ''}">${num(p.c)}</b>`);
    let ultima = -1;
    function folha() {
      const F = $('.folha'), n = linhas.length; F.parentElement.classList.toggle('riscado', riscado);
      F.innerHTML = linhas.map((e, i) => { if (i < n - 1 && !e.curta) return ''; let k = 0; ultima = e.linhas.flat().filter(p => p.c !== undefined).length - 1; const v = i < n - 1 ? [e.curta] : e.linhas; return v.map(l => `<p>${l.map(p => peca(p, p.c === undefined ? 0 : k++)).join('')}</p>`).join(''); }).join('');
      F.querySelectorAll('p').forEach(p => { p.style.fontSize = ''; let t = parseFloat(getComputedStyle(p).fontSize); while (t > 12 && p.scrollWidth > p.clientWidth) p.style.fontSize = (t -= 1) + 'px'; });
      F.scrollTop = F.scrollHeight; $('.borracha').hidden = !n || !!aberta || D.preso || riscado;
    }
    // Sem o caderno a criança faz a conta de cabeça: os quadradinhos também esperam o ataque, senão voltaria o truque de ligar e desligar cartas.
    const com = () => cfg.caderno.visto;
    function verCaderno() { const b = $('#ver-caderno'); $('.caderno').hidden = !com(); b.classList.toggle('apagado', !com()); b.setAttribute('aria-pressed', com()); b.setAttribute('aria-label', com() ? 'Esconder o caderno' : 'Mostrar o caderno'); }
    $('#ver-caderno').onclick = () => { if (!q || D.preso) return; const tinha = sel.length; cfg.caderno.troca(); S.toque(); if (com() && grau === 1) ajudado = true;
      if (com() || riscado) limpa(); else { linhas = sel.map(() => ({ solta: true, linhas: [], curta: null })); escritas = tinha; aberta = null; respostas(); }
      verCaderno(); atualiza(); recado(!com() ? 'Sem caderno: faça de cabeça.' : tinha ? 'Caderno aberto. Escolha as cartas de novo.' : 'Caderno aberto.', 'dica'); };
    const limpa = () => { sel = []; linhas = []; escritas = vistas = 0; aberta = null; riscado = false; respostas(); };
    // Apaga a linha k e as de baixo: uma parte do resultado da outra.
    function apaga(k) {
      if (linhas.slice(k).some(e => !e.solta) && ++apagou > 1) ajudado = true; // apagou duas vezes sem chegar: acende a próxima carta
      sel.length = linhas.length = k; escritas = Math.min(escritas, k); vistas = Math.min(vistas, k); S.solta();
    }
    let maoDesde = -1e9, toque = { i: -1, em: -1e9 };
    function respostas() {
      const R = $('.respostas'), c = aberta && aberta.casas[aberta.k]; Duelo.casa = c ? c.c : null; R.hidden = !c || grau === 1; if (mao.hidden && R.hidden) maoDesde = performance.now(); mao.hidden = !R.hidden; if (R.hidden) return;
      const nasceu = performance.now(), fora = aberta.fora, desenho = q.tipo === 'par' && grau < 3; // 1 gelo é −1
      R.innerHTML = c.o.map(v => `<button type="button" class="resposta" data-v="${v}"${fora.includes(v) || (aberta.erros > 1 && v !== c.c) ? ' disabled' : ''}>${desenho && v ? uso(v > 0 ? 'sol' : 'gelo') : ''}${num(v)}</button>`).join('');
      R.onclick = e => { const b = e.target.closest('.resposta'); if (!b || b.disabled || D.preso || performance.now() - nasceu < 350 * Duelo.ritmo) return; responde(+b.dataset.v); }; // o dedo que acabou de tocar na carta não responde sem querer
    }
    const dicaCasa = () => { const e = linhas[linhas.length - 1]; return aberta.k < aberta.casas.length - 1 || !porSoma(q) ? e.meio || PERGUNTA[q.tipo] : PERGUNTA[q.tipo]; };
    function responde(v) {
      if (!aberta) return; const c = aberta.casas[aberta.k];
      if (v !== c.c) { // errar não tira coração: os quadradinhos fazem a conta e a criança responde de novo
        tropecou = true; aberta.erros++; aberta.fora.push(v); S.solta(); if (!c.aj) vistas = sel.length; atualiza(); if (aberta.erros > 1) return contaJunto(c); respostas(); recado(c.aj || DICA[q.tipo], 'dica'); return;
      }
      S.carta(aberta.k + 2); aberta.k++; aberta.erros = 0; aberta.fora = [];
      if (aberta.k < aberta.casas.length) { atualiza(); respostas(); recado(dicaCasa()); return; }
      aberta = null; pronta();
    }
    async function contaJunto(c) { // 2ª falha: conta um por um, e só então a criança escreve por cima
      const meu = q, daqui = aberta; D.preso = true; respostas(); $('.respostas').querySelectorAll('button').forEach(b => { b.disabled = true; }); recado('Vamos contar juntos.', 'dica');
      const acesos = c.aj ? [] : [...app.querySelectorAll({ par: '.reator .vivo', dividir: '.portal .luz', tirar: '.quadro .base' }[q.tipo] || '.quadro .base,.quadro .c0,.quadro .c1,.quadro .c2,.quadro .passou')];
      await espera(500); for (const [i, x] of acesos.entries()) { if (!vivo()) return; x.classList.add('contado'); x.dataset.n = i + 1; S.toque(); await espera(230); } await espera(acesos.length ? 500 : 900);
      if (!vivo() || q !== meu || aberta !== daqui) return; D.preso = false; respostas(); recado(`É ${num(c.c)}. Toque no ${num(c.c)}.`, 'dica');
    }
    function pronta() { // linha escrita: só agora os quadradinhos reagem (nos graus altos, só no ataque)
      escritas = sel.length; const e = linhas[escritas - 1]; if (grau < 3 || (e.solta && vistas === escritas - 1)) vistas = escritas;
      atualiza(); respostas();
      const np = q.tipo === 'par' && vistas ? reator(q, sel.slice(0, vistas)).pares : 0;
      if (np) recado(`Faltava para tirar: ${np > 1 ? `nasceram ${np} pares` : 'nasceu 1 par'} de sol e gelo.`); else if (q.tipo === 'linha' && Math.abs(total(q, sel)) > q.lim) recado(`Foi longe demais: parou no ${num(total(q, sel))}.`, 'ruim'); else recado(tent || q.ver === 2 ? PARCIAL(q, total(q, sel)) : PEDIDO(q));
    }
    async function lapis() { // grau 1: o lápis mostra como se escreve
      const meu = q; D.preso = true; atualiza(); respostas(); recado(dicaCasa()); await espera(650);
      while (vivo() && q === meu && aberta) { aberta.k++; if (aberta.k >= aberta.casas.length) aberta = null; S.carta(2); atualiza(); await espera(420); }
      if (!vivo() || q !== meu) return; D.preso = false; pronta();
    }

    // Primeira vez de cada tipo (ou segundo erro): acende a próxima carta certa. Sem texto, sem voz.
    function pistas() {
      const s = guia || tent > 1 || apagou > 1 ? vale().find(x => sel.every((i, k) => (porSoma(q) ? x.includes(i) : x[k] === i))) : null;
      const prox = s && s.find((i, k) => (porSoma(q) ? !sel.includes(i) : k === sel.length));
      const tire = !s && (guia || tent > 1 || apagou > 1) && sel.length > 0; $('.borracha').classList.toggle('guia', tire);
      mao.querySelectorAll('.carta').forEach((b, i) => b.classList.toggle('tire', tire && !com() && sel.includes(i)));
      mao.querySelectorAll('.carta').forEach((b, i) => b.classList.toggle('guia', (s && i === prox) || (i === sonar && !sel.includes(i))));
      bt.classList.toggle('guia', !!s && prox === undefined && !bt.disabled);
    }

    function rodada() {
      q = golpe(D.mundo, D.fase, Math.random, D.evita); D.evita = [q.chave, ...D.evita].slice(0, 4);
      Duelo.agora = q; tent = 0; sonar = -1; D.preso = false; tropecou = false; apagou = 0; limpa();
      const tipo = q.tipo + (q.modo || '') + (q.cartas.some(c => c.k[0] === 't') ? 'tira' : '') + (q.vagas || ''); guia = ajudado = !cfg.viu[tipo]; q.guia = tipo;
      const c = cfg.cad[tipo] = cfg.cad[tipo] || { n: 1 }, fase = D.mundo + D.fase; grau = c.n > 2 && c.fase !== fase && !D.chefe && !cfg.torre ? c.n - 1 : c.n; c.fase = fase; // fase nova começa um grau abaixo
      if (grau === 1 && com()) ajudado = true;
      const curta = solucoes(q)[0].length - (porSoma(q) && q.ini === 0 && q.tipo !== 'linha' ? 1 : 0) - (q.vagas === 2 && q.tipo === 'vezes' ? 1 : 0); const Et = $('.etapas'); Et.setAttribute('aria-label', `Etapa ${grau} de 4`); [...Et.children].forEach((x, i) => x.classList.toggle('on', 4 - i <= grau)); $('.folha').style.setProperty('--l', Math.max(1, curta) + (grau === 3 && porSoma(q) ? 1 : 0));
      $('.escudo b').textContent = num(q.alvo); $('.escudo').className = 'escudo ergue'; app.dataset.tipo = q.tipo;
      mao.style.setProperty('--n', q.cartas.length);
      mao.innerHTML = q.cartas.map((c, i) => `<button type="button" class="carta k-${c.k}" data-i="${i}" style="--i:${i}">${c.k === 'n' ? '' : `<small>${c.k[0] === 't' ? 'tira' : ''}${uso(/gelo/i.test(c.k) ? 'gelo' : 'sol')}</small>`}<b>${naCarta(q, c)}</b></button>`).join('');
      recado(PEDIDO(q)); atualiza(); hud();
    }

    mao.onclick = e => {
      const b = e.target.closest('.carta'); if (!b || D.preso || b.disabled) return;
      const i = +b.dataset.i, c = q.cartas[i], agora = performance.now(), seguido = toque.i === i && agora - toque.em < 350 * Duelo.ritmo; if (seguido || agora - maoDesde < 350 * Duelo.ritmo) return; toque = { i, em: agora }; if (riscado) limpa();
      const p = sel.indexOf(i); if (aberta) return;
      if (p >= 0) { apaga(p); atualiza(); recado(com() && sel.length && tent ? PARCIAL(q, total(q, sel)) : PEDIDO(q)); return; }
      if (q.vagas && sel.length === q.vagas) apaga(q.vagas - 1);
      const t = total(q, sel);
      if (com() && q.tipo === 'tirar' && t + c.v < 0) { S.nega(); b.classList.remove('nega'); void b.offsetWidth; b.classList.add('nega'); recado(`Só tem ${t}. Não dá para tirar ${-c.v}.`, 'dica'); return; }
      if (!com()) { sel.push(i); linhas.push({ solta: true, linhas: [], curta: null }); escritas = sel.length; S.carta(sel.length); atualiza(); recado(PEDIDO(q)); return; }
      const nova = escreve(q, sel, i, grau); sel.push(i); linhas.push(nova); S.carta(sel.length);
      if (nova.solta) return pronta();
      aberta = { casas: nova.linhas.flat().filter(x => x.c !== undefined), k: 0, erros: 0, fora: [] };
      if (grau === 1) return lapis();
      atualiza(); respostas(); recado(dicaCasa());
    };
    $('.borracha').onclick = () => { if (D.preso || aberta || !sel.length) return; apaga(sel.length - 1); atualiza(); recado(PEDIDO(q)); };
    bt.onclick = ataca;

    async function ataca() {
      if (D.preso || bt.disabled) return; D.preso = true; bt.disabled = true;
      const ok = certo(q, sel), id = D.ativo, c = cores(id);
      if (tent === 0 && com()) { const k = cfg.cad[q.guia]; if (grau > 1 && !ajudado) { k.tot = (k.tot || 0) + 1; if (!tropecou) k.ok = (k.ok || 0) + 1; } const d = cfg.cad[q.guia] = anda(k, ok && !tropecou, D.chefe || ajudado); subiu = d.n > k.n ? d.n : 0; }
      cfg.registra(q, sel.slice(), ok, tent === 0 && !ajudado && !tropecou);
      while (vistas < sel.length) { vistas++; atualiza(true); if (porSoma(q)) regua(total(q, sel.slice(0, vistas))); S.carta(vistas); await espera(430); if (!vivo()) return; } // a prova: os quadradinhos fazem o que ela escreveu
      atualiza(true); regua(porSoma(q) ? total(q, sel) : undefined); S.carrega();
      if (q.tipo === 'linha') await espera(260);
      let o = noAtivo(); Fx.suga(o.x, o.y, c); $(`.membro[data-id="${id}"]`).classList.add('salta'); await espera(300); if (!vivo()) return;
      o = noAtivo(); const a = noBreu();
      if (id === 'linha' || id === 'par') Fx.raio(o, a, c[0]);
      await Promise.race([Fx.tiro(o, a, c, Math.min(4, sel.length + 1), .3), espera(900)]); if (!vivo()) return;
      $(`.membro[data-id="${id}"]`).classList.remove('salta');
      ok ? await acertou(a, c) : await errou(a);
    }

    async function acertou(a, c) {
      if (!tropecou) D.combo++; D.maior = Math.max(D.maior, D.combo); D.golpes++; if (tropecou || apagou > 1) D.tropecos++; if (!cfg.viu[q.guia]) cfg.viu[q.guia] = 1;
      const extra = porSoma(q) ? sel.length : 2, forte = D.combo > 2 || D.dobro;
      const dano = Math.round((12 + 5 * (extra - 1)) * forca() * (D.combo > 2 ? 1.5 : 1) * (D.dobro ? 2 : 1)); D.dobro = false;
      if (tent === 0 && !tropecou) for (const k in D.carga) D.carga[k] = Math.min(CHEIO, D.carga[k] + 1);
      if (porSoma(q) && sel.length > 2) { D.cristais++; S.cristal(3); }
      $('.escudo').className = 'escudo quebra'; if (forte) S.critico(); S.impacto(D.combo);
      Fx.anel(a.x, a.y, c[0], forte ? 240 : 170); Fx.explode(a.x, a.y, c, forte ? 70 : 38, forte ? 620 : 430); Fx.treme(app.querySelector('.arena'), forte ? 15 : 8);
      Fx.texto(a.x, a.y - 40, '−' + dano, forte ? 'forte' : ''); if (porSoma(q) && sel.length > 2) Fx.texto(a.x, a.y + 40, 'Golpe triplo!', 'extra');
      fera.classList.remove('apanha'); void fera.offsetWidth; fera.classList.add('apanha');
      recado(tent ? 'Agora sim!' : ['Certeiro!', 'Em cheio!', 'Boa!', 'Exato!'][D.golpes % 4], 'bom');
      ferir(dano); await espera(720); if (!vivo()) return;
      if (D.vida <= 0) return venceu();
      if (D.chefe && !D.furia && D.vida <= D.max / 2) { D.furia = true; app.classList.add('furia'); faixa('Fúria', 'perigo'); S.furia(); Fx.treme(app.querySelector('.arena'), 16); hud(); await espera(900); if (!vivo()) return; }
      if (subiu) { faixa(SUBIU[subiu]); S.poder(); subiu = 0; await espera(900); if (!vivo()) return; }
      rodada();
    }
    function ferir(n) { D.vida = Math.max(0, D.vida - n); hud(); }

    async function errou(a) {
      if (tent === 0) D.erros++; tent++; D.combo = 0;
      $('.escudo').className = 'escudo rebate'; S.rebate(); Fx.explode(a.x, a.y, ['#ffd9e2', '#ff3d6e'], 14, 260);
      recado(aviso(q, sel), 'ruim'); atualiza(true); regua(porSoma(q) ? total(q, sel) : undefined); await espera(650); if (!vivo()) return;
      const o = noAtivo(); fera.classList.add('investe'); Fx.raio(noBreu(), o, '#ff3d6e', .35);
      if (D.escudo) { D.escudo = false; S.rebate(); Fx.anel(o.x, o.y, COR.dividir.g, 120); Fx.texto(o.x, o.y - 50, 'Bloqueou!', 'extra'); }
      else { D.coracoes--; S.dano(); Fx.explode(o.x, o.y, ['#ff3d6e', '#ffd9e2'], 18, 260); Fx.treme($('.linha-equipe'), 8); }
      hud(); await espera(500); if (!vivo()) return; fera.classList.remove('investe');
      if (D.coracoes <= 0) return caiu();
      const l = linhas; limpa(); linhas = l; riscado = true; D.preso = false; const r = $('.recado').textContent; atualiza(); recado(r, 'ruim'); // as linhas ficam riscadas até a próxima carta
    }

    function caiu() {
      S.derrota(); D.caiu = true;
      if (cfg.torre) return fim(false);
      const d = $('dialog'); d.innerHTML = `<h2></h2><p>O dano que você causou continua valendo.</p><button type="button" class="botao" id="levanta">Levantar e continuar</button><button type="button" class="botao vidro" id="recua">Voltar ao mapa</button>`;
      d.firstElementChild.textContent = `${D.nome} resistiu`; let escolheu = false; d.showModal(); d.onclose = () => { if (!escolheu && vivo()) d.showModal(); }; // o voltar do Android fecha o aviso à força
      d.querySelector('#levanta').onclick = () => { escolheu = true; d.close(); D.coracoes = CORACOES; S.poder(); limpa(); D.preso = false; atualiza(); hud(); };
      d.querySelector('#recua').onclick = () => { escolheu = true; d.close(); cfg.sai(); };
    }

    async function venceu() {
      const a = noBreu(), c = cores(D.mundo); S.critico(); fera.classList.add('some'); $('.escudo').className = 'escudo fora';
      for (let i = 0; i < 3; i++) { Fx.explode(a.x + (i - 1) * 34, a.y + (i % 2) * 30, [...c, '#ff3d6e'], 46, 560); Fx.anel(a.x, a.y, c[0], 150 + i * 70); S.impacto(i + 2); await espera(210); if (!vivo()) return; }
      if (cfg.torre) {
        D.cristais += 5; D.coracoes = Math.min(CORACOES, D.coracoes + 1); cfg.onda(D.onda); await espera(350); if (!vivo()) return;
        novoBreu(); app.className = `duelo m-${D.mundo}`; $('.fundo').innerHTML = cenario(D.mundo); return entra();
      }
      await espera(500); if (vivo()) fim(true);
    }
    const fim = v => { S.calor(0); cfg.fim({ venceu: v, erros: D.erros + (D.caiu ? 3 : 0) + Math.floor(D.tropecos / 2), golpes: D.golpes, combo: D.maior, cristais: D.cristais, tropecos: D.tropecos, ondas: D.onda - 1, mundo: D.mundo, chefe: D.chefe }); };

    // Primeira vez de cada poder: diz o que ele faz antes de gastar.
    const linhaPoder = id => { const P = FAMILIAS[id]; return `<div class="dom m-${id}"><span class="selo">${uso(P.icone)}</span><p><b>${P.poder}</b>${P.efeito}</p></div>`; };
    const explica = id => new Promise(ok => {
      const d = $('dialog'); let usar = false; d.innerHTML = `<h2>Poder pronto!</h2>${linhaPoder(id)}<button type="button" class="botao" id="levanta">Usar agora</button><button type="button" class="botao vidro" id="recua">Guardar</button>`;
      d.onclose = () => { d.onclose = null; ok(usar); }; d.showModal(); const abriu = performance.now(); d.querySelector('#levanta').onclick = () => { if (performance.now() - abriu < 400 * Duelo.ritmo) return; usar = true; d.close(); }; d.querySelector('#recua').onclick = () => d.close();
    });
    app.querySelector('.equipe').onclick = async e => {
      const b = e.target.closest('.membro'); if (!b || D.preso) return; const id = b.dataset.id;
      const P = FAMILIAS[id], nega = t => { D.ativo = id; S.toque(); hud(); regua(); recado(t); }, falta1 = CHEIO - D.carga[id];
      if (aberta) return recado('Primeiro, termine a conta.', 'dica');
      if (falta1 > 0) return nega(`${P.poder}: acerte de primeira mais ${falta1 === 1 ? '1 vez' : falta1 + ' vezes'}.`);
      if (id === 'soma' && D.coracoes >= CORACOES) return nega('Seus corações estão cheios. Guarde a Maré.');
      if (id === 'dividir' && D.escudo) return nega('A Muralha já está de pé.');
      if (id === 'par' && D.dobro) return nega('O próximo golpe já vale o dobro.');
      if (!cfg.viu['poder-' + id]) { if (!await explica(id)) return; cfg.viu['poder-' + id] = 1; }
      D.carga[id] = 0; D.ativo = id; const o = Fx.centro(b), c = cores(id); S.poder(); faixa(FAMILIAS[id].poder); Fx.anel(o.x, o.y, c[0], 260, .6); Fx.explode(o.x, o.y, c, 34, 380);
      const s = vale(); if (id === 'tirar' || id === 'linha') ajudado = true;
      const ganhou = Math.min(2, CORACOES - D.coracoes); if (id === 'soma') D.coracoes += ganhou;
      if (id === 'par') D.dobro = true;
      if (id === 'dividir') D.escudo = true;
      if (id === 'tirar') { limpa(); const usa = new Set(s[0]); [...mao.children].filter((x, i) => !usa.has(i)).slice(0, 2).forEach(x => { x.disabled = true; x.classList.add('voou'); }); }
      if (id === 'linha') { limpa(); sonar = s[0][0]; atualiza(); }
      hud(); if (id === 'tirar') atualiza(); recado(`${P.poder}: ${id === 'soma' && ganhou === 1 ? 'mais 1 coração.' : P.fez}`, 'bom');
      if (id === 'vezes') { D.preso = true; bt.disabled = true; const a = noBreu(); await Fx.tiro(o, a, c, 5, .3); if (!vivo()) return; const n = Math.round(15 * forca()); S.impacto(3); Fx.explode(a.x, a.y, c, 40, 460); Fx.texto(a.x, a.y - 40, '−' + n); ferir(n); await espera(450); if (!vivo()) return; D.preso = false; if (D.vida <= 0) return venceu(); atualiza(); }
    };
    $('#sai').onclick = () => {
      const d = $('dialog'); d.innerHTML = `<h2>Pausa</h2><div class="dons"><p>Acerte 3 vezes de primeira e toque no ninja:</p>${cfg.equipe.map(l => linhaPoder(l.id)).join('')}</div><button type="button" class="botao" id="levanta">Continuar</button><button type="button" class="botao vidro" id="recua">Sair do duelo</button>`; d.onclose = null; d.showModal();
      d.querySelector('#levanta').onclick = () => d.close(); d.querySelector('#recua').onclick = () => { d.close(); cfg.torre ? fim(false) : cfg.sai(); };
    };

    async function entra() {
      D.preso = true; hud(); fera.className = 'fera chega'; fera.innerHTML = breu(D.mundo, D.chefe, D.nome); $('.escudo').className = 'escudo fora'; mao.innerHTML = ''; $('.conta').innerHTML = ''; $('.folha').innerHTML = ''; $('.borracha').hidden = true; $('.quadro').hidden = true; palco.classList.remove('fosso'); $('.breu-lugar').style.top = ''; recado('');
      S.musica(D.chefe ? 'chefe' : 'duelo'); S.surge(); faixa(D.nome, D.chefe ? 'perigo' : ''); if (D.chefe) setTimeout(() => vivo() && Fx.treme(app.querySelector('.arena'), 14), 380 * Duelo.ritmo);
      await espera(1100); if (vivo()) rodada();
    }
    verCaderno(); entra();
  }
  const Duelo = window.Duelo = { comeca, ritmo: 1, agora: null, casa: null };
})();
