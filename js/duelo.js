// O duelo: o Breu ergue um escudo com um número e a criança monta o golpe exato com as cartas da mão.
(function () {
  const { golpe, falta, total, certo, solucoes, reator, conta, aviso, num, porSoma, forma, MUNDOS } = Mat;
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
      const l = q.a || v[0] || 0, c = q.a ? v[0] || 0 : v[1] || (v[0] ? 1 : 0), lado = Math.min(20, Math.floor(100 / Math.max(l, 1)) - 4);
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
    const D = { coracoes: CORACOES, carga: {}, ativo: cfg.equipe[0].id, combo: 0, maior: 0, erros: 0, golpes: 0, escudo: false, dobro: false, evita: [], onda: 0, cristais: 0, caiu: false, preso: true };
    cfg.equipe.forEach(l => { D.carga[l.id] = 0; });
    const membro = id => cfg.equipe.find(l => l.id === id), forca = () => 1 + .06 * (membro(D.ativo).nivel - 1);
    let q, sel = [], tent = 0, guia = false, ajudado = false;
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
        <div class="vida"><p><b id="nome"></b><span id="onda"></span></p><div class="barra"><u></u><i></i></div></div></header>
      <section class="arena"><div class="palco"><div class="regua"></div><div class="nadador"></div><div class="breu-lugar"><div class="sombra-breu"></div><div class="fera"></div><div class="escudo"><svg viewBox="0 0 100 112" aria-hidden="true"><path d="M50 3L95 29V83L50 109L5 83V29Z"/></svg><b></b></div></div><p class="combo"></p></div>
        <div class="linha-equipe"><div class="jogador">${cfg.rosto || ''}<b class="dono"></b><div class="coracoes"></div></div><div class="equipe">${cfg.equipe.map(l => `<button type="button" class="membro m-${l.id}" data-id="${l.id}"><span class="anel"></span>${lumi(l.id, forma(l.nivel))}<em></em></button>`).join('')}</div></div></section>
      <section class="painel"><p class="conta"></p><p class="recado" aria-live="polite"></p><div class="quadro"></div><div class="mao"></div><button type="button" class="botao atacar">${uso('golpe')} Atacar</button></section>
      <div class="faixa" aria-hidden="true"><b></b></div><dialog class="aviso"></dialog>`;
    $('.dono').textContent = cfg.dono || ''; cabe($('.dono'), 13);
    const fera = $('.fera'), palco = $('.palco'), mao = $('.mao'), bt = $('.atacar'), recado = (t, c = '') => { const r = $('.recado'); r.textContent = t; r.className = 'recado ' + c; };
    const onde = el => Fx.centro(el), noBreu = () => onde(fera), noAtivo = () => onde(q && q.tipo === 'linha' ? $('.nadador') : $(`.membro[data-id="${D.ativo}"]`));
    const faixa = (t, c = '') => { const f = $('.faixa'); f.className = 'faixa ' + c; f.firstElementChild.textContent = t; void f.offsetWidth; f.classList.add('passa'); setTimeout(() => f.classList.remove('passa'), 1050); };

    function hud() {
      const k = Math.max(0, D.vida / D.max) * 100; $('.barra i').style.width = $('.barra u').style.width = k + '%';
      $('#nome').textContent = D.nome; $('#onda').textContent = cfg.torre ? `Onda ${D.onda}` : D.chefe ? 'Guardião' : M(D.mundo).fases[D.fase].nome;
      $('.coracoes').innerHTML = rep(CORACOES, i => uso('coracao', i < D.coracoes ? 'on' : '')) + (D.escudo ? uso('escudo', 'on') : ''); $('.coracoes').setAttribute('role', 'img'); $('.coracoes').setAttribute('aria-label', `${D.coracoes} de ${CORACOES} corações`);
      app.querySelectorAll('.membro').forEach(b => { const id = b.dataset.id, c = D.carga[id]; b.classList.toggle('ativo', id === D.ativo); b.classList.toggle('pronto', c >= CHEIO); b.style.setProperty('--c', c / CHEIO * 100 + '%'); b.lastElementChild.innerHTML = c >= CHEIO ? uso('golpe') : ''; b.lastElementChild.append(cfg.nomes.lumi(id)); cabe(b.lastElementChild, 12); b.setAttribute('aria-label', `${cfg.nomes.lumi(id)}, poder ${FAMILIAS[id].poder} ${c >= CHEIO ? 'pronto' : c + ' de ' + CHEIO}`); });
      const x = $('.combo'); x.textContent = D.combo > 1 ? `Combo ×${D.combo}` : ''; x.classList.toggle('quente', D.combo > 2); app.classList.toggle('em-dobro', D.dobro);
      S.calor(D.furia ? 3 : D.combo > 3 ? 2 : D.combo > 1 ? 1 : 0);
    }

    function regua(destino) {
      const linha = q.tipo === 'linha', bl = $('.breu-lugar'); if (palco.classList.contains('fosso') !== linha) { bl.style.transition = 'none'; palco.classList.toggle('fosso', linha); void bl.offsetHeight; bl.style.transition = ''; } // troca de cenário sem animar o tamanho
       if (!linha) { $('.breu-lugar').style.top = ''; fera.style.translate = ''; return; }
      const L = q.lim, n = 2 * L + 1, y = v => (L - Math.max(-L, Math.min(L, v)) + .5) / n * 100;
      const p = destino !== undefined ? destino : total(q, sel), a = Math.min(q.ini, p), b = Math.max(q.ini, p);
      $('.regua').style.setProperty('--n', n);
      $('.regua').innerHTML = `<div class="mar" style="top:${y(0)}%"></div>` + rep(n, i => { const v = L - i; return `<div class="andar${v === 0 ? ' zero' : ''}${v < 0 ? ' neg' : ''}${v >= a && v <= b && v !== q.ini ? ' rota' : ''}${v === p ? ' aqui' : ''}" style="top:${y(v)}%"><span>${num(v)}</span></div>`; });
      const nd = $('.nadador'); if (nd.dataset.id !== D.ativo) { nd.dataset.id = D.ativo; nd.innerHTML = lumi(D.ativo, forma(membro(D.ativo).nivel)); }
      const h = palco.clientHeight, dentro = (yy, meio) => Math.max(0, meio - yy) - Math.max(0, yy + meio - h), fora = Math.abs(p) > L; // o andar fica exato; só o boneco se encolhe para dentro da tela
      const yn = fora ? (p > 0 ? 0 : 100) : y(p); nd.style.top = yn + '%'; nd.firstElementChild.style.translate = `0 ${dentro(yn / 100 * h, nd.offsetHeight / 2)}px`; nd.dataset.fora = fora ? num(p) : ''; nd.classList.toggle('abaixo', p < 0);
      const lugar = $('.breu-lugar'); lugar.style.top = y(q.alvo) + '%'; fera.style.translate = `0 ${dentro(y(q.alvo) / 100 * h, lugar.offsetHeight / 2)}px`;
    }

    function atualiza(mostra) {
      const c = $('.conta'), tk = conta(q, sel, mostra);
      c.classList.toggle('longa', tk.length > 5); c.innerHTML = tk.map(t => `<span class="${t === '?' ? 'slot' : /^[+−×÷=]$/.test(t) ? 'op' : t === 'sobra' ? 'pal' : 'n'}">${t}</span>`).join('');
      const Q = $('.quadro'), ve = q.tipo !== 'linha'; Q.hidden = !ve; if (ve) Q.innerHTML = quadro(q, sel);
      regua();
      mao.querySelectorAll('.carta').forEach((b, i) => { b.classList.toggle('sel', sel.includes(i)); b.setAttribute('aria-pressed', sel.includes(i)); b.dataset.vez = q.vagas === 2 && sel.includes(i) ? sel.indexOf(i) + 1 : ''; });
      bt.disabled = D.preso || !(porSoma(q) ? sel.length : sel.length === q.vagas);
      pistas();
    }
    // Primeira vez de cada tipo (ou segundo erro): acende a próxima carta certa. Sem texto, sem voz.
    function pistas() {
      const s = guia || tent > 1 ? vale().find(x => sel.every((i, k) => (porSoma(q) ? x.includes(i) : x[k] === i))) : null;
      const prox = s && s.find((i, k) => (porSoma(q) ? !sel.includes(i) : k === sel.length));
      mao.querySelectorAll('.carta').forEach((b, i) => b.classList.toggle('guia', s ? i === prox : (guia || tent > 1) && sel.includes(i)));
      bt.classList.toggle('guia', !!s && prox === undefined && !bt.disabled);
    }

    function rodada() {
      q = golpe(D.mundo, D.fase, Math.random, D.evita); D.evita = [q.chave, ...D.evita].slice(0, 4);
      Duelo.agora = q; sel = []; tent = 0; D.preso = false;
      const tipo = q.tipo + (q.modo || '') + (q.cartas.some(c => c.k[0] === 't') ? 'tira' : '') + (q.vagas || ''); guia = ajudado = !cfg.viu[tipo]; q.guia = tipo;
      $('.escudo b').textContent = num(q.alvo); $('.escudo').className = 'escudo ergue'; app.dataset.tipo = q.tipo;
      mao.style.setProperty('--n', q.cartas.length);
      mao.innerHTML = q.cartas.map((c, i) => `<button type="button" class="carta k-${c.k}" data-i="${i}" style="--i:${i}">${c.k === 'n' ? '' : `<small>${c.k[0] === 't' ? 'tira' : ''}${uso(/gelo/i.test(c.k) ? 'gelo' : 'sol')}</small>`}<b>${naCarta(q, c)}</b></button>`).join('');
      recado(PEDIDO(q)); atualiza(); hud();
    }

    mao.onclick = e => {
      const b = e.target.closest('.carta'); if (!b || D.preso || b.disabled) return;
      const i = +b.dataset.i, p = sel.indexOf(i);
      if (p >= 0) { sel.splice(p, 1); S.solta(); } else { if (q.vagas && sel.length === q.vagas) sel.pop(); sel.push(i); S.carta(sel.length); }
      const np = q.tipo === 'par' ? reator(q, sel).pares : 0;
      if (np) recado(`Não havia o bastante para tirar: ${np > 1 ? `nasceram ${np} pares` : 'nasceu 1 par'} de sol e gelo.`); else if (q.tipo === 'linha' && Math.abs(total(q, sel)) > q.lim) recado(`Foi longe demais: parou no ${num(total(q, sel))}.`, 'ruim'); else recado(sel.length && (q.ver === 2 || tent) ? PARCIAL(q, total(q, sel)) : PEDIDO(q));
      atualiza();
    };
    bt.onclick = ataca;

    async function ataca() {
      if (D.preso || bt.disabled) return; D.preso = true; bt.disabled = true;
      const ok = certo(q, sel), id = D.ativo, c = cores(id);
      cfg.registra(q, sel.slice(), ok, tent === 0 && !ajudado);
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
      D.combo++; D.maior = Math.max(D.maior, D.combo); D.golpes++; if (!cfg.viu[q.guia]) cfg.viu[q.guia] = 1;
      const extra = porSoma(q) ? sel.length : 2, forte = D.combo > 2 || D.dobro;
      const dano = Math.round((12 + 5 * (extra - 1)) * forca() * (D.combo > 2 ? 1.5 : 1) * (D.dobro ? 2 : 1)); D.dobro = false;
      if (tent === 0) for (const k in D.carga) D.carga[k] = Math.min(CHEIO, D.carga[k] + 1);
      if (porSoma(q) && sel.length > 2) { D.cristais++; S.cristal(3); }
      $('.escudo').className = 'escudo quebra'; if (forte) S.critico(); S.impacto(D.combo);
      Fx.anel(a.x, a.y, c[0], forte ? 240 : 170); Fx.explode(a.x, a.y, c, forte ? 70 : 38, forte ? 620 : 430); Fx.treme(app.querySelector('.arena'), forte ? 15 : 8);
      Fx.texto(a.x, a.y - 40, '−' + dano, forte ? 'forte' : ''); if (porSoma(q) && sel.length > 2) Fx.texto(a.x, a.y + 40, 'Golpe triplo!', 'extra');
      fera.classList.remove('apanha'); void fera.offsetWidth; fera.classList.add('apanha');
      recado(tent ? 'Agora sim!' : ['Certeiro!', 'Em cheio!', 'Boa!', 'Exato!'][D.golpes % 4], 'bom');
      ferir(dano); await espera(720); if (!vivo()) return;
      if (D.vida <= 0) return venceu();
      if (D.chefe && !D.furia && D.vida <= D.max / 2) { D.furia = true; app.classList.add('furia'); faixa('Fúria', 'perigo'); S.furia(); Fx.treme(app.querySelector('.arena'), 16); hud(); await espera(900); if (!vivo()) return; }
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
      sel = []; D.preso = false; const r = $('.recado').textContent; atualiza(); recado(r, 'ruim');
    }

    function caiu() {
      S.derrota(); D.caiu = true;
      if (cfg.torre) return fim(false);
      const d = $('dialog'); d.innerHTML = `<h2></h2><p>O dano que você causou continua valendo.</p><button type="button" class="botao" id="levanta">Levantar e continuar</button><button type="button" class="botao vidro" id="recua">Voltar ao mapa</button>`;
      d.firstElementChild.textContent = `${D.nome} resistiu`; let escolheu = false; d.showModal(); d.onclose = () => { if (!escolheu && vivo()) d.showModal(); }; // o voltar do Android fecha o aviso à força
      d.querySelector('#levanta').onclick = () => { escolheu = true; d.close(); D.coracoes = CORACOES; S.poder(); sel = []; D.preso = false; atualiza(); hud(); };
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
    const fim = v => { S.calor(0); cfg.fim({ venceu: v, erros: D.erros + (D.caiu ? 3 : 0), golpes: D.golpes, combo: D.maior, cristais: D.cristais, ondas: D.onda - 1, mundo: D.mundo, chefe: D.chefe }); };

    app.querySelector('.equipe').onclick = async e => {
      const b = e.target.closest('.membro'); if (!b || D.preso) return; const id = b.dataset.id;
      if (D.carga[id] < CHEIO) { D.ativo = id; S.toque(); hud(); regua(); return; }
      D.carga[id] = 0; D.ativo = id; const o = Fx.centro(b), c = cores(id); S.poder(); faixa(FAMILIAS[id].poder); Fx.anel(o.x, o.y, c[0], 260, .6); Fx.explode(o.x, o.y, c, 34, 380);
      const s = vale(); if (id === 'tirar' || id === 'linha') ajudado = true;
      if (id === 'soma') D.coracoes = Math.min(CORACOES, D.coracoes + 2);
      if (id === 'par') D.dobro = true;
      if (id === 'dividir') D.escudo = true;
      if (id === 'tirar') { sel = []; const usa = new Set(s[0]); [...mao.children].filter((x, i) => !usa.has(i)).slice(0, 2).forEach(x => { x.disabled = true; x.classList.add('voou'); }); }
      if (id === 'linha') { sel = []; atualiza(); mao.children[s[0][0]].classList.add('guia'); }
      hud(); if (id === 'tirar') atualiza();
      if (id === 'vezes') { D.preso = true; bt.disabled = true; const a = noBreu(); await Fx.tiro(o, a, c, 5, .3); if (!vivo()) return; const n = Math.round(15 * forca()); S.impacto(3); Fx.explode(a.x, a.y, c, 40, 460); Fx.texto(a.x, a.y - 40, '−' + n); ferir(n); await espera(450); if (!vivo()) return; D.preso = false; if (D.vida <= 0) return venceu(); atualiza(); }
    };
    $('#sai').onclick = () => {
      const d = $('dialog'); d.innerHTML = `<h2>Pausa</h2><button type="button" class="botao" id="levanta">Continuar</button><button type="button" class="botao vidro" id="recua">Sair do duelo</button>`; d.onclose = null; d.showModal();
      d.querySelector('#levanta').onclick = () => d.close(); d.querySelector('#recua').onclick = () => { d.close(); cfg.torre ? fim(false) : cfg.sai(); };
    };

    async function entra() {
      D.preso = true; hud(); fera.className = 'fera chega'; fera.innerHTML = breu(D.mundo, D.chefe, D.nome); $('.escudo').className = 'escudo fora'; mao.innerHTML = ''; $('.conta').innerHTML = ''; $('.quadro').hidden = true; palco.classList.remove('fosso'); $('.breu-lugar').style.top = ''; recado('');
      S.musica(D.chefe ? 'chefe' : 'duelo'); S.surge(); faixa(D.nome, D.chefe ? 'perigo' : ''); if (D.chefe) setTimeout(() => vivo() && Fx.treme(app.querySelector('.arena'), 14), 380 * Duelo.ritmo);
      await espera(1100); if (vivo()) rodada();
    }
    entra();
  }
  const Duelo = window.Duelo = { comeca, ritmo: 1, agora: null };
})();
