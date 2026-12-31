// Telas, progresso, equipe, dojo, torre, auras, perfil do jogador e área dos pais.
{
  const { MUNDOS, estrelas, nivel, xpDe, forma, num, conta } = Mat;
  const { COR, FAMILIAS, BREUS, lumi, breu, cenario } = Arte;
  const app = document.getElementById('app'), CHAVE = 'lumis-v2', COPIA = 'lumis-v2-copia', VERSAO = 8, FOTO = 'lumis-foto', IDS = MUNDOS.map(m => m.id), S = Som;
  const AURAS = { luz: ['Luz', 0], brasa: ['Brasa', 40], geada: ['Geada', 40], mata: ['Mata', 80], nevoa: ['Névoa', 80], ouro: ['Ouro', 160], prisma: ['Prisma', 300] };
  const ico = (n, c = '') => `<svg class="ico ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const acha = s => app.querySelector(s), todos = s => app.querySelectorAll(s);
  const novo = () => ({ v: 2, nome: '', notas: Object.fromEntries(IDS.map(i => [i, [0, 0, 0, 0, 0, 0]])), xp: { par: 0 }, equipe: ['par'], hab: {}, erros: [], duelos: 0, cristais: 0, auras: ['luz'], aura: 'luz', recorde: 0, viu: {}, apelidos: {}, dojo: {}, jogos: {}, cad: {}, intro: false, cfg: { musica: true, som: true, tudo: false } });
  const mescla = d => { const n = novo(); return d && d.v === 2 ? { ...n, ...d, notas: { ...n.notas, ...d.notas }, cfg: { ...n.cfg, ...d.cfg }, jogos: { ...d.jogos } } : n; };
  const solto = window.top === window.self && !(window.claude && claude.use), instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // iPhone instalado: a página nasce mais baixa que a tela (falta a altura da barra de cima) e sobra uma faixa vazia embaixo.
  const estica = () => { const d = screen.height - innerHeight, barra = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sai')) || 0; document.documentElement.style.setProperty('--alto', navigator.standalone === true && innerHeight > innerWidth && barra > 0 && Math.abs(d - barra) < 3 ? screen.height + 'px' : '100%'); Fx.mede(); };
  estica(); addEventListener('resize', estica);
  let E, guardou = true, foco = null, atual = null, foto = '';

  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const grava = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)); guardou = localStorage.getItem(CHAVE) !== null; } catch (e) { guardou = false; } };
  const salvar = () => { E.em = Date.now(); grava(); Nuvem.guarda(); };
  const total = () => IDS.reduce((s, i) => s + E.notas[i].reduce((a, b) => a + b, 0), 0);
  const feitas = i => E.notas[IDS[i]].filter(Boolean).length;
  const aberto = i => i < 2 || E.cfg.tudo || feitas(i) > 0 || feitas(i - 1) >= 4;
  const faseAberta = (m, i) => i === 0 || E.cfg.tudo || E.notas[m][i - 1] > 0;
  const nv = id => nivel(E.xp[id] || 0), fm = id => forma(nv(id)), tem = id => E.xp[id] !== undefined, padrao = id => FAMILIAS[id].nomes[fm(id) - 1], nomeDe = id => E.apelidos[id] || padrao(id), nomeBreu = (id, c) => E.apelidos[id + c] || BREUS[id][c];
  const nomes = { lumi: nomeDe, breu: nomeBreu }, rosto = () => (foto ? `<img class="rosto" src="${foto}" alt="">` : '');
  const campoNome = (chave, base) => `<label class="campo apelido" for="apelido"><span>${ico('lapis')} Nome</span><input id="apelido" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" data-chave="${chave}" placeholder="${base}" value="${esc(E.apelidos[chave] || '')}"></label>`;
  const ligaNome = (el, depois) => { const c = el.querySelector('#apelido'); c.oninput = () => { const v = c.value.trim(); if (v) E.apelidos[c.dataset.chave] = v; else delete E.apelidos[c.dataset.chave]; salvar(); if (depois) depois(); }; c.onkeydown = e => { if (e.key === 'Enter') c.blur(); }; };
  const proximo = () => { const t = MUNDOS.map((m, i) => i).filter(aberto); for (const i of t) { const f = E.notas[IDS[i]].findIndex(n => !n); if (f >= 0) return [i, f]; } return null; };
  const tela = (classe, html) => { Fx.limpa(); delete app.dataset.duelo; app.className = classe; app.innerHTML = html; app.scrollTop = 0; app.dataset.aura = E.aura; };
  const notas = (n, c = '') => `<span class="notas ${c}" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map(k => ico('estrela', n >= k ? 'on' : '')).join('')}</span>`;

  const topo = t => `<header class="topo"><button type="button" class="perfil" id="perfil" aria-label="Seu perfil: nome e foto">${rosto() || lumi(E.equipe[0], fm(E.equipe[0]))}</button><h1>${t}</h1><p class="ficha">${ico('estrela')}<b>${total()}</b></p><p class="ficha">${ico('cristal')}<b id="cristais">${E.cristais}</b></p><button type="button" class="hex" id="pais" aria-label="Área dos pais">${ico('ajuste')}</button></header>`;
  const barra = qual => `<nav>${[['mapa', 'Mapa'], ['dojo', 'Dojo'], ['jogos', 'Jogos'], ['equipe', 'Equipe'], ['torre', 'Torre'], ['aura', 'Auras']].map(([i, t]) => `<button type="button" data-n="${i}" ${i === qual ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span></button>`).join('')}</nav>`;
  // Versão nova já baixada: o botão aparece nas telas com a barra de baixo, nunca no meio de uma luta ou de um jogo.
  let temNova = false;
  const avisaNova = () => { const n = acha('nav'); if (!temNova || !n || acha('#atualiza')) return; n.insertAdjacentHTML('beforebegin', '<button type="button" class="atualiza" id="atualiza"><span>Tem versão nova!</span><b>Atualizar</b></button>'); acha('#atualiza').onclick = e => { e.currentTarget.disabled = true; S.toque(); salvar(); location.reload(); }; };
  const ligaBarra = redesenha => { atual = redesenha; avisaNova(); todos('nav button').forEach(b => b.onclick = () => { S.toque(); ({ mapa, dojo, jogos, equipe, torre, aura: auras })[b.dataset.n](); }); acha('#perfil').onclick = () => { S.toque(); perfil(); }; acha('#pais').onclick = () => { S.toque(); portao(); }; S.musica('mapa'); };

  // ---------- abertura ----------
  function abertura() {
    const P = [['linha', () => `<div class="trio">${breu('tirar', false)}${breu('dividir', true)}${breu('linha', false)}</div>`, 'A noite caiu e não foi mais embora.', 'Os Breus apagaram a ilha inteira.'],
      ['par', () => `<div class="solo">${lumi('par', 1)}</div>`, 'Sobrou um ninja com luz.', 'Zerim. Metade fogo, metade gelo. Agora ele luta com você.'],
      ['dividir', () => `<div class="solo alvo"><div class="escudo ergue"><svg viewBox="0 0 100 112"><path d="M50 3L95 29V83L50 109L5 83V29Z"/></svg><b>7</b></div><div class="mao" style="--n:3">${[4, 9, 3].map(v => `<span class="carta${v < 9 ? ' sel' : ''}"><b>${v}</b></span>`).join('')}</div></div>`, 'Todo Breu tem um escudo.', 'Junte cartas até dar o número exato. Só o golpe exato quebra.']];
    let i = 0;
    const passo = () => {
      const [c, arte, t, s] = P[i];
      tela(`abertura m-${c}`, `<div class="fundo">${cenario(c)}</div><p class="marca">Ninja Math Gael</p>${arte()}<div class="fala"><h1>${t}</h1><p>${s}</p><button type="button" class="botao" id="vai">${i < 2 ? 'Continuar' : 'Entrar na ilha'} ${ico('segue')}</button>${solto && !i ? '<button type="button" class="botao vidro" id="tenho">Já joguei antes</button>' : ''}</div>`);
      if (acha('#tenho')) acha('#tenho').onclick = () => { S.toque(); pais(); acha('#exporta').closest('section').scrollIntoView(); };
      acha('#vai').onclick = () => { S.toque(); S.musica('mapa'); if (++i < 3) passo(); else { E.intro = true; salvar(); mapa(); } };
    };
    passo();
  }

  // ---------- mapa ----------
  const X = [50, 74, 60, 30, 34, 50], Y = [560, 480, 404, 336, 258, 158];
  function mapa() {
    const px = proximo(), alvo = foco || px; foco = null;
    const trilha = X.map((x, i) => (i ? `C${X[i - 1]} ${Y[i - 1] - 34} ${x} ${Y[i] + 34} ${x} ${Y[i]}` : `M${x} ${Y[i]}`)).join('');
    tela('mapa', `${topo(esc(E.nome || 'Ilha'))}<div class="rolo">${MUNDOS.map((m, i) => {
      const ok = aberto(i), livre = E.notas[m.id][5] > 0;
      return `<section class="terra m-${m.id}${ok ? '' : ' fechada'}${livre ? ' acesa' : ''}" data-i="${i}"><div class="fundo">${cenario(m.id)}</div>
        <div class="placa"><em>${m.sinal}</em><h2>${m.lugar}</h2><p>${ok ? (livre ? 'A luz voltou' : m.habilidade) : `Vença 4 duelos em ${MUNDOS[i - 1].lugar}`}</p></div>
        <svg class="trilha" viewBox="0 0 100 640" preserveAspectRatio="none" aria-hidden="true"><path d="${trilha}" vector-effect="non-scaling-stroke"/></svg>
        ${m.fases.map((f, k) => { const n = E.notas[m.id][k], pode = ok && faseAberta(m.id, k), vez = px && px[0] === i && px[1] === k;
          return `<button type="button" class="no${k === 5 ? ' chefe' : ''}${n ? ' feito' : ''}${pode ? '' : ' preso'}${vez ? ' vez' : ''}" data-m="${i}" data-f="${k}" style="left:${X[k]}%;top:${Y[k]}px" aria-label="${m.lugar}, duelo ${k + 1}: ${f.nome}${pode ? '' : ', fechado'}">${k === 5 ? breu(m.id, true) : `<b>${pode ? k + 1 : ico('cadeado')}</b>`}${n ? notas(n) : ''}${vez ? `<span class="aqui">${lumi(E.equipe[0], fm(E.equipe[0]))}${rosto()}</span>` : ''}</button>`; }).join('')}</section>`; }).join('')}</div>${barra('mapa')}<dialog class="aviso" id="previa"></dialog>`);
    ligaBarra(mapa);
    const rolo = acha('.rolo'), a = alvo && acha(`.no[data-m="${alvo[0]}"][data-f="${alvo[1]}"]`);
    if (a) { const r = a.getBoundingClientRect(), q = rolo.getBoundingClientRect(); rolo.scrollTop += r.top - q.top - q.height * .58; } else rolo.scrollTop = rolo.scrollHeight;
    rolo.onclick = e => {
      const b = e.target.closest('.no'); if (!b) return; const i = +b.dataset.m, f = +b.dataset.f;
      if (b.classList.contains('preso')) { S.nega(); b.classList.remove('nega'); void b.offsetWidth; b.classList.add('nega'); return; }
      S.toque(); previa(i, f);
    };
  }
  function previa(i, f) {
    const m = MUNDOS[i], d = acha('#previa'), chefe = f === 5; d.className = `aviso previa m-${m.id}`;
    d.innerHTML = `<div class="retrato"><div class="fundo">${cenario(m.id)}</div>${breu(m.id, chefe)}</div><h2>${chefe ? esc(nomeBreu(m.id, 1)) : m.fases[f].nome}</h2><p>${chefe ? 'Guardião' : esc(nomeBreu(m.id, 0))} · ${m.habilidade}</p>${notas(E.notas[m.id][f], 'medias')}<button type="button" class="botao" id="luta">${ico('golpe')} Duelar</button><button type="button" class="botao vidro" id="fecha">Voltar</button>`;
    d.showModal(); d.onclick = x => { if (x.target === d || x.target.closest('#fecha')) d.close(); };
    d.querySelector('#luta').onclick = () => { d.close(); duelar(i, f); };
  }

  // ---------- duelos ----------
  const registra = (q, ids, ok, primeira) => {
    const h = E.hab[q.hab] = E.hab[q.hab] || { ok: 0, tot: 0 };
    if (primeira) { h.tot++; if (ok) h.ok++; }
    if (!ok) E.erros = [{ m: q.hab, q: conta(q, ids, true).join(' '), c: q.alvo, d: Date.now() }, ...E.erros].slice(0, 40);
    salvar();
  };
  const time = () => E.equipe.map(id => ({ id, nivel: nv(id) }));
  function duelar(i, f) {
    const m = MUNDOS[i]; app.dataset.aura = E.aura;
    Duelo.comeca({ app, mundo: m.id, fase: f, equipe: time(), nomes, rosto: rosto(), dono: E.nome, get viu() { return E.viu; }, get cad() { return E.cad; }, caderno: { get visto() { return E.cfg.caderno !== false; }, troca() { E.cfg.caderno = E.cfg.caderno === false; salvar(); } }, registra, sai: () => { foco = [i, f]; mapa(); }, fim: r => venceu(i, f, r) });
  }
  function ganhaXp(n) { const antes = {}; for (const id of E.equipe) { antes[id] = E.xp[id]; E.xp[id] += n; } return antes; }

  function venceu(i, f, r) {
    const m = MUNDOS[i], n = estrelas(r.erros), primeira = !E.notas[m.id][f], xp = 12 + n * 4 + (r.chefe ? 20 : 0), cr = 5 + n * 2 + r.cristais + (r.chefe && primeira ? 30 : 0);
    const antes = ganhaXp(xp), cenas = [];
    E.notas[m.id][f] = Math.max(E.notas[m.id][f], n); E.cristais += cr; E.duelos++;
    if (r.chefe && primeira) cenas.push(v => luzVolta(m, v));
    for (const id of E.equipe) if (forma(nivel(antes[id])) < fm(id)) { const de = forma(nivel(antes[id])); cenas.push(v => evolui(id, de, fm(id), v)); }
    if (!tem(m.id)) { const media = E.equipe.reduce((s, id) => s + E.xp[id], 0) / E.equipe.length; E.xp[m.id] = Math.round(media * .6); if (E.equipe.length < 3) E.equipe.push(m.id); cenas.push(v => chegou(m.id, v)); }
    salvar();
    // Desvio curto no começo: o 3º duelo é nos Picos do Vento, para a equipe ficar completa cedo. Depois volta.
    const seg = i === 0 && f === 1 && !E.notas.tirar[0] ? [1, 0] : i === 1 && f === 0 && !E.notas.soma[2] ? [0, 2] : f < 5 ? [i, f + 1] : proximo();
    resultado({ classe: 'm-' + m.id, titulo: r.chefe ? 'Guardião vencido' : 'Vitória', sub: `${esc(nomeBreu(m.id, r.chefe ? 1 : 0))} caiu`, n, xp, cr, combo: r.combo, antes, cenas, seg });
  }

  function resultado(o) {
    S.musica(null); if (!o.torre || o.recorde) S.vitoria();
    tela(`fim ${o.classe}`, `<div class="raios" aria-hidden="true"></div><h1>${o.titulo}</h1><p>${o.sub}</p>${o.n ? notas(o.n, 'grandes') : ''}
      <div class="ganhos"><p>${ico('cristal')}<b>+${o.cr}</b></p>${o.combo > 1 ? `<p>${ico('golpe')}<b>Combo ×${o.combo}</b></p>` : ''}</div>
      <div class="subida">${Object.keys(o.antes).map(id => { const a = o.antes[id], n = nivel(a), p = x => { const k = nivel(x); return (x - xpDe(k)) / (xpDe(k + 1) - xpDe(k)) * 100; };
        return `<div class="linha m-${id}" data-id="${id}" data-ate="${p(E.xp[id])}" data-n="${nv(id)}">${lumi(id, forma(n))}<div><p><b>${esc(E.apelidos[id] || FAMILIAS[id].nomes[forma(n) - 1])}</b><span>Nível <i>${n}</i></span></p><div class="barra"><i style="width:${p(a)}%"></i></div></div></div>`; }).join('')}</div>
      <div class="acoes">${o.seg ? `<button type="button" class="botao" id="segue">${o.torre ? 'Subir de novo' : 'Próximo duelo'} ${ico('segue')}</button>` : ''}<button type="button" class="botao vidro" id="mapa">Mapa</button></div>`);
    Fx.chuva([COR.par.g, '#fff', COR[o.classe.slice(2)].g], 70);
    todos('.grandes .on').forEach((e, k) => { e.style.animationDelay = .25 + k * .22 + 's'; setTimeout(() => S.cristal(k * 2), 250 + k * 220); });
    setTimeout(() => todos('.linha').forEach(l => { const n = l.querySelector('span i'); if (+n.textContent < +l.dataset.n) { n.textContent = l.dataset.n; l.classList.add('subiu'); S.poder(); } l.querySelector('.barra i').style.width = l.dataset.ate + '%'; }), 900);
    const depois = fim => { const v = o.cenas.shift(); v ? v(() => depois(fim)) : fim(); };
    if (o.seg) acha('#segue').onclick = () => { S.toque(); depois(() => (o.torre ? sobeTorre() : duelar(...o.seg))); };
    acha('#mapa').onclick = () => { S.toque(); depois(() => { if (o.seg && !o.torre) foco = o.seg; o.torre ? torre() : mapa(); }); };
  }

  // ---------- cenas especiais ----------
  function cena(classe, html, volta) { tela(`cena ${classe}`, `<div class="raios" aria-hidden="true"></div>${html}<button type="button" class="botao" id="ok">Continuar ${ico('segue')}</button>`); acha('#ok').onclick = () => { S.toque(); volta(); }; }
  const brilho = (id, ms) => { const p = app.firstElementChild; setTimeout(() => { if (!p.isConnected) return; const o = Fx.centro(acha('.palco')); [120, 200, 300].forEach(r => Fx.anel(o.x, o.y, COR[id].g, r, .7)); Fx.explode(o.x, o.y, [COR[id].g, COR[id].w, '#fff'], 90, 680); }, ms); };
  function evolui(id, de, para, volta) {
    const n = FAMILIAS[id].nomes, a = E.apelidos[id];
    cena(`evolui m-${id}`, `<div class="palco"><div class="velho">${lumi(id, de)}</div><div class="novo">${lumi(id, para)}</div></div><div class="legenda"><p>${a ? 'Subiu de forma' : `${n[de - 1]} virou`}</p><h1>${esc(a || n[para - 1])}</h1></div>`, volta);
    S.evolui(); brilho(id, Fx.calmo ? 0 : 1650);
  }
  function chegou(id, volta) {
    const F = FAMILIAS[id];
    cena(`chega m-${id}`, `<div class="palco"><div class="novo">${lumi(id, fm(id))}</div></div><div class="legenda"><p>Entrou na equipe</p><h1>${esc(nomeDe(id))}</h1>${campoNome(id, padrao(id))}<p>${F.frase}</p><p class="poder"><b>${F.poder}</b> ${F.efeito}</p></div>`, volta);
    ligaNome(app, () => { acha('.legenda h1').textContent = nomeDe(id); }); S.surge(); setTimeout(() => S.vitoria(), 400); brilho(id, 420);
  }
  function luzVolta(m, volta) {
    cena(`volta m-${m.id}`, `<div class="vista">${cenario(m.id)}</div><div class="legenda"><p>A luz voltou</p><h1>${m.lugar}</h1></div>`, volta);
    S.evolui(); Fx.chuva([COR[m.id].g, COR[m.id].w, '#fff'], 120);
  }

  // ---------- equipe ----------
  function equipe(aba = 'lumis') {
    const caidos = IDS.flatMap(id => [[id, 0, E.notas[id].some(Boolean)], [id, 1, E.notas[id][5] > 0]]);
    tela('lista', `${topo('Equipe')}<div class="abas" role="tablist">${[['lumis', 'Lúmis'], ['breus', `Breus ${caidos.filter(c => c[2]).length}/12`]].map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === aba}" data-a="${k}">${t}</button>`).join('')}</div>
      <div class="rolo">${aba === 'lumis' ? `<p class="dica">Escolha até 3 para lutar. Toque para ver e dar um nome.</p><div class="cartoes">${IDS.map(id => tem(id)
        ? `<button type="button" class="cartao m-${id}${E.equipe.includes(id) ? ' escalado' : ''}" data-id="${id}">${lumi(id, fm(id))}<b>${esc(nomeDe(id))}</b><span>Nível ${nv(id)}</span></button>`
        : `<div class="cartao oculto m-${id}">${lumi(id, 1)}<b>?</b><span>${MUNDOS.find(m => m.id === id).lugar}</span></div>`).join('')}</div>`
        : `<p class="dica">Os que você já derrubou. Toque para dar um nome.</p><div class="cartoes">${caidos.map(([id, c, ok]) => `<${ok ? 'button type="button"' : 'div'} class="cartao vil${ok ? '' : ' oculto'}" data-breu="${id}" data-c="${c}">${breu(id, c)}<b>${ok ? esc(nomeBreu(id, c)) : '?'}</b><span>${c ? 'Guardião' : 'Breu'}</span></${ok ? 'button' : 'div'}>`).join('')}</div>`}</div>${barra('equipe')}<dialog class="aviso" id="previa"></dialog>`);
    ligaBarra(() => equipe(aba)); todos('.abas button').forEach(b => b.onclick = () => { S.toque(); equipe(b.dataset.a); });
    todos('button.cartao').forEach(b => b.onclick = () => { S.toque(); b.dataset.breu ? fichaBreu(b.dataset.breu, +b.dataset.c) : fichaLumi(b.dataset.id); });
  }
  // Ao fechar, a lista atrás mostra o nome novo sem perder a rolagem.
  const aoFechar = (d, aba) => { d.onclose = () => { if (!d.isConnected) return; const y = acha('.rolo').scrollTop; equipe(aba); acha('.rolo').scrollTop = y; }; };
  function fichaBreu(id, c) {
    const d = acha('#previa'); d.className = `aviso previa m-${id}`;
    d.innerHTML = `<div class="retrato"><div class="fundo">${cenario(id)}</div>${breu(id, c)}</div><h2>${esc(nomeBreu(id, c))}</h2>${campoNome(id + c, BREUS[id][c])}<button type="button" class="botao" id="fecha" autofocus>Pronto</button>`;
    ligaNome(d, () => { d.querySelector('h2').textContent = nomeBreu(id, c); }); aoFechar(d, 'breus');
    d.showModal(); d.onclick = x => { if (x.target === d || x.target.closest('#fecha')) d.close(); };
  }
  function fichaLumi(id) {
    const d = acha('#previa'), F = FAMILIAS[id], n = nv(id), dentro = E.equipe.includes(id), so = dentro && E.equipe.length === 1; d.className = `aviso previa m-${id}`;
    d.innerHTML = `<div class="retrato"><div class="fundo">${cenario(id)}</div>${lumi(id, fm(id))}</div><h2>${esc(nomeDe(id))}</h2>${campoNome(id, padrao(id))}<p>${F.frase}</p><p class="poder"><b>${F.poder}</b> ${F.efeito}</p>
      <div class="formas">${[1, 2, 3].map(k => `<span class="${fm(id) >= k ? '' : 'oculto'}">${lumi(id, k)}<i>${k === 1 ? 'Nível 1' : k === 2 ? 'Nível 3' : 'Nível 7'}</i></span>`).join('')}</div>
      <div class="barra"><i style="width:${(E.xp[id] - xpDe(n)) / (xpDe(n + 1) - xpDe(n)) * 100}%"></i></div><p>Nível ${n} · faltam ${xpDe(n + 1) - E.xp[id]} pontos</p>
      <button type="button" class="botao" id="troca" ${so ? 'disabled' : ''}>${dentro ? 'Tirar da equipe' : 'Pôr na equipe'}</button><button type="button" class="botao vidro" id="fecha" autofocus>Voltar</button>`;
    ligaNome(d, () => { d.querySelector('h2').textContent = nomeDe(id); }); aoFechar(d, 'lumis'); d.showModal(); d.scrollTop = 0; d.onclick = x => { if (x.target === d || x.target.closest('#fecha')) d.close(); };
    d.querySelector('#troca').onclick = () => { if (dentro) E.equipe = E.equipe.filter(x => x !== id); else { if (E.equipe.length === 3) E.equipe.pop(); E.equipe.push(id); } salvar(); S.poder(); d.close(); };
  }

  // ---------- torre: ondas sem fim, misturando o que ele já abriu e insistindo no que ele erra ----------
  const jogadas = () => IDS.flatMap(id => E.notas[id].map((n, f) => (n && f < 5 ? { mundo: id, fase: f } : null)).filter(Boolean));
  function torre() {
    const n = jogadas().length, ok = n >= 3;
    tela('lista torre m-dividir', `<div class="fundo">${cenario('dividir')}</div>${topo('Torre')}<div class="rolo meio">${breu('dividir', true)}<h2>Até onde você aguenta?</h2><p>Cada onda traz um Breu diferente. Os corações não voltam todos.</p><p class="recorde">Recorde <b>${E.recorde}</b> ${E.recorde === 1 ? 'onda' : 'ondas'}</p>
      <button type="button" class="botao" id="sobe" ${ok ? '' : 'disabled'}>${ico('golpe')} Subir</button>${ok ? '' : `<p>Abre depois de 3 duelos vencidos no mapa. ${Mat.falta(3 - n)}.</p>`}</div>${barra('torre')}`);
    ligaBarra(torre); acha('#sobe').onclick = sobeTorre;
  }
  function sobeTorre() {
    const L = jogadas(); let ultimo; app.dataset.aura = E.aura;
    const peso = x => { const h = E.hab[x.mundo]; return (1 + (h && h.tot ? (1 - h.ok / h.tot) * 4 : 1)) * (x.mundo === ultimo ? .3 : 1) * (1 + x.fase * .3); };
    const sorteia = () => { let t = L.reduce((s, x) => s + peso(x), 0) * Math.random(); const x = L.find(y => (t -= peso(y)) <= 0) || L[0]; ultimo = x.mundo; return x; };
    const antigo = E.recorde;
    Duelo.comeca({ app, torre: true, sorteia, equipe: time(), nomes, rosto: rosto(), dono: E.nome, get viu() { return E.viu; }, get cad() { return E.cad; }, caderno: { get visto() { return E.cfg.caderno !== false; }, troca() { E.cfg.caderno = E.cfg.caderno === false; salvar(); } }, registra, sai: torre, onda: n => { if (n > E.recorde) { E.recorde = n; salvar(); } }, fim: r => {
      const xp = r.ondas * 6, antes = ganhaXp(xp), cenas = []; E.cristais += r.cristais; E.duelos++;
      for (const id of E.equipe) if (forma(nivel(antes[id])) < fm(id)) { const de = forma(nivel(antes[id])); cenas.push(v => evolui(id, de, fm(id), v)); }
      salvar(); resultado({ classe: 'm-' + r.mundo, titulo: `${r.ondas} ${r.ondas === 1 ? 'onda' : 'ondas'}`, sub: r.ondas > antigo ? 'Recorde novo!' : `Recorde: ${E.recorde}`, xp, cr: r.cristais, combo: r.combo, antes, cenas, seg: true, torre: true, recorde: r.ondas > antigo });
    } });
  }

  // ---------- auras ----------
  function auras() {
    const id = E.equipe[0];
    tela('lista', `${topo('Auras')}<div class="rolo"><p class="dica">A aura muda o brilho da equipe e das cartas. Cristais vêm dos duelos.</p><div class="cartoes">${Object.entries(AURAS).map(([k, [t, c]]) => { const meu = E.auras.includes(k); return `<button type="button" class="cartao aura${E.aura === k ? ' escalado' : ''}" data-aura="${k}" data-k="${k}" ${!meu && E.cristais < c ? 'aria-disabled="true"' : ''}><span class="halo"></span>${lumi(id, fm(id))}<b>${t}</b><span>${E.aura === k ? 'Em uso' : meu ? 'Usar' : `${ico('cristal')} ${c}`}</span></button>`; }).join('')}</div></div>${barra('aura')}`);
    ligaBarra(auras);
    todos('.cartao').forEach(b => b.onclick = () => {
      const k = b.dataset.k, c = AURAS[k][1];
      if (!E.auras.includes(k)) { if (E.cristais < c) { S.nega(); b.classList.remove('nega'); void b.offsetWidth; b.classList.add('nega'); return; } E.cristais -= c; E.auras.push(k); S.vitoria(); } else S.poder();
      E.aura = k; salvar(); const p = acha('.rolo').scrollTop; auras(); acha('.rolo').scrollTop = p;
    });
  }

  // ---------- dojo: as contas com coisas do dia a dia, para pegar e mexer ----------
  const marcaDojo = op => (E.dojo[op] = E.dojo[op] || { ok: 0, tot: 0, feitos: 0 }), resolvidas = n => `${n} ${n === 1 ? 'resolvida' : 'resolvidas'}`;
  function dojo() {
    tela('lista dojo', `${topo('Dojo')}<div class="rolo"><p class="dica">Pegue, arraste e estoure para entender cada conta.</p><div class="contas">${Object.entries(Dojo.OPS).map(([op, o]) => `<button type="button" class="cartao m-${o.cor}" data-op="${op}"><i class="sinal">${o.sinal}</i><b>${o.nome}</b><span>${resolvidas((E.dojo[op] || {}).feitos || 0)}</span></button>`).join('')}</div></div>${barra('dojo')}`);
    ligaBarra(dojo); todos('.cartao').forEach(b => b.onclick = () => { S.toque(); experiencias(b.dataset.op); });
  }
  function experiencias(op) {
    const o = Dojo.OPS[op], por = (E.dojo[op] || {}).por || {};
    tela(`lista exper m-${o.cor}`, `<header class="topo"><button type="button" class="hex" id="volta" aria-label="Voltar ao Dojo">${ico('volta')}</button><h1>${o.nome}</h1><p class="ficha">${ico('cristal')}<b>${E.cristais}</b></p></header><div class="rolo"><div class="cartoes">${Dojo.EXP.filter(e => e.op === op).map(e => `<button type="button" class="cartao m-${o.cor}" data-e="${e.id}">${Dojo.fig(e.fig, 'icone')}<b>${e.nome}</b><span>${resolvidas(por[e.id] || 0)}</span></button>`).join('')}</div></div>`);
    acha('#volta').onclick = () => { S.toque(); dojo(); }; todos('.cartao').forEach(b => b.onclick = () => { S.toque(); treino(b.dataset.e); });
  }
  // livre = { x, y } no modo livre; sem ele, uma história com pergunta.
  function treino(id, { evita, livre } = {}) {
    const e = Dojo.acha(id), o = Dojo.OPS[e.op], novo = !E.viu['dojo2-' + id], nivel = Dojo.nivelDe(((E.dojo[e.op] || {}).por || {})[id] || 0);
    let p = livre ? Dojo.monta(e, livre.x, livre.y, true) : Dojo.problema(id, nivel, Math.random, evita);
    if (!livre && novo && e.primeiro) { const q = Dojo.monta(e, ...e.primeiro); p = { ...q, opcoes: [q.certo, q.certo + q.y, q.x + q.y, q.certo - (e.op === 'vezes' ? q.y : 1)].sort((a, b) => a - b) }; }
    tela(`treino m-${o.cor}`, `<header class="topo"><button type="button" class="hex" id="volta" aria-label="Voltar às experiências">${ico('volta')}</button><h1>${e.nome}</h1><button type="button" class="botao vidro mini" id="modo">${livre ? 'Desafio' : 'Livre'}</button><p class="ficha">${ico('cristal')}<b id="cristais">${E.cristais}</b></p></header><div class="licao"></div>`);
    acha('#volta').onclick = () => { S.toque(); experiencias(e.op); };
    acha('#modo').onclick = () => { S.toque(); treino(id, livre ? {} : { livre: { x: e.reta ? 2 : p.x, y: e.op === 'negativos' && e.divida ? Math.min(10, p.y) : p.y } }); };
    Dojo.abre(acha('.licao'), { p, ensina: novo && !livre, som: S, ico, brilha: (x, y, c, n) => Fx.explode(x, y, c, n, 260),
      acertou: (de1, b, cr) => { const h = marcaDojo(e.op); h.tot++; h.feitos++; if (de1) h.ok++; h.por = h.por || {}; h.por[id] = (h.por[id] || 0) + 1; E.viu['dojo2-' + id] = 1; E.cristais += cr; salvar(); acha('#cristais').textContent = E.cristais; S.vitoria(); const c = Fx.centro(b); Fx.explode(c.x, c.y, [COR[o.cor].g, '#fff'], 40, 420); return `Isso! Mais ${cr} ${cr > 1 ? 'cristais' : 'cristal'}.`; },
      errou: (q, v) => { E.erros = [{ m: 'dojo ' + e.nome, q: `${q.conta.join(' ')} ${id === 'sobra' ? '' : '= '}${num(v)}`, c: q.certo, d: Date.now() }, ...E.erros].slice(0, 40); salvar(); },
      proxima: () => treino(id, { evita: p.chave }), outra: v => treino(id, { livre: v }) });
  }

  // ---------- jogos: cada um mora no seu arquivo e recebe daqui o cabeçalho, os cristais e o lugar de guardar ----------
  const sm = (n, um, varios) => `${n} ${n === 1 ? um : varios}`, somaDe = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0), licoes = (d, k) => sm(somaDe((d.feitas || {})[k]), 'lição feita', 'lições feitas');
  const JOGOS = {
    mercado: { nome: 'Mercado', cor: 'soma', chama: 'Compre, pague e confira o troco', conta: d => sm(somaDe(Object.values(d.est || {}).flat()), 'estrela', 'estrelas'), abre: (el, api) => Mercado.abre(el, api) },
    bau: { nome: 'Baú', cor: 'linha', chama: 'Abra o cofre e ganhe piadas e curiosidades', conta: d => `${sm(somaDe(d.abertos), 'cofre aberto', 'cofres abertos')}`, abre: (el, api) => Bau.abre(el, api) },
    dama: { nome: 'Dama', cor: 'vezes', chama: 'Aprenda e jogue', conta: d => licoes(d, 'dama'), abre: (el, api) => Tabuleiro.abre(el, api, 'dama') },
    xadrez: { nome: 'Xadrez', cor: 'dividir', chama: 'Aprenda e jogue', conta: d => licoes(d, 'xadrez'), abre: (el, api) => Tabuleiro.abre(el, api, 'xadrez') },
  };
  function jogos() {
    const lista = ids => `<div class="cartoes jogos">${ids.map(k => { const j = JOGOS[k]; return `<button type="button" class="cartao m-${j.cor}" data-j="${k}">${ico('j-' + k, 'figura')}<b>${j.nome}</b><span>${j.chama}</span><small>${j.conta(E.jogos[k] || {})}</small></button>`; }).join('')}</div>`;
    tela('lista area-jogos', `${topo('Jogos')}<div class="rolo"><h2 class="grupo-nome">Contas</h2>${lista(['mercado', 'bau'])}<h2 class="grupo-nome">Tabuleiro</h2>${lista(['dama', 'xadrez'])}</div>${barra('jogos')}`);
    ligaBarra(jogos); todos('[data-j]').forEach(b => b.onclick = () => { S.toque(); jogo(b.dataset.j); });
  }
  function jogo(k) {
    const j = JOGOS[k]; atual = null;
    tela(`jogo-aberto m-${j.cor}`, `<header class="topo"><button type="button" class="hex" id="volta" aria-label="Voltar">${ico('volta')}</button><h1>${j.nome}</h1><p class="ficha">${ico('cristal')}<b id="cristais">${E.cristais}</b></p></header><div class="palco-jogo"></div>`);
    const api = { som: S, ico, lumi, dados: E.jogos[k] = E.jogos[k] || {}, salva: salvar, volta: null, titulo: t => { acha('.topo h1').textContent = t; },
      premia: (n, el) => { if (!(n > 0)) return; E.cristais += n; salvar(); if (acha('#cristais')) acha('#cristais').textContent = E.cristais; if (el && el.isConnected) { const c = Fx.centro(el); Fx.explode(c.x, c.y, [COR[j.cor].g, '#fff'], 40, 420); } },
      errou: ({ q, v, certo }) => { E.erros = [{ m: j.nome, q: `${q} = ${typeof v === 'number' ? num(v) : v}`, c: certo, d: Date.now() }, ...E.erros].slice(0, 40); salvar(); } };
    acha('#volta').onclick = () => { S.toque(); if (!(api.volta && api.volta() === true)) jogos(); };
    j.abre(acha('.palco-jogo'), api);
  }

  // ---------- perfil: nome e foto do jogador. A foto fica só neste aparelho ----------
  function perfil() {
    const d = document.createElement('dialog'); d.className = 'aviso perfil-ficha'; app.append(d);
    const pinta = aviso => {
      d.innerHTML = `<div class="moldura">${rosto() || lumi(E.equipe[0], fm(E.equipe[0]))}</div><label class="campo" for="nome">Seu nome<input id="nome" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${esc(E.nome)}"></label>
        <label class="botao" for="tira">${ico('camera')} Tirar foto<input type="file" id="tira" accept="image/*" capture="user"></label><label class="botao vidro" for="pega">Escolher da galeria<input type="file" id="pega" accept="image/*"></label>${foto ? '<button type="button" class="botao vidro" id="semfoto">Usar o ninja no lugar</button>' : ''}<p class="dica" role="status">${aviso || 'A foto fica só neste aparelho.'}</p><button type="button" class="botao vidro" id="fecha" autofocus>Pronto</button>`;
      const nome = d.querySelector('#nome'); nome.oninput = () => { E.nome = nome.value.trim(); salvar(); }; nome.onkeydown = e => { if (e.key === 'Enter') nome.blur(); };
      d.querySelectorAll('[type=file]').forEach(c => c.onchange = async () => { const f = c.files[0]; if (!f) return; try { const nova = await recorta(f); localStorage.setItem(FOTO, nova); foto = nova; Nuvem.foto.grava(nova); S.poder(); pinta(); } catch (e) { pinta('Não consegui usar essa foto. Tente outra.'); } });
      const s = d.querySelector('#semfoto'); if (s) s.onclick = () => { foto = ''; try { localStorage.removeItem(FOTO); } catch (e) {} Nuvem.foto.grava(''); pinta(); };
    };
    pinta(); d.showModal(); d.onclick = x => { if (x.target === d || x.target.closest('#fecha')) d.close(); }; d.onclose = () => { d.remove(); if (atual) atual(); };
  }
  // Corta um quadrado no meio e reduz para 240 px: cabe no aparelho e não leva os dados que a câmera grava na foto.
  const recorta = arquivo => new Promise((ok, no) => { const u = URL.createObjectURL(arquivo), i = new Image(); i.onerror = () => { URL.revokeObjectURL(u); no(Error('foto')); };
    i.onload = () => { const l = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(i, (i.naturalWidth - l) / 2, (i.naturalHeight - l) * .4, l, l, 0, 0, 240, 240); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .85)); }; i.src = u; });

  // ---------- pais ----------
  function portao() {
    tela('pais', `<header class="topo"><button type="button" class="hex" id="volta" aria-label="Voltar">${ico('volta')}</button><h1>Área dos pais</h1></header><div class="meio"><p>Para entrar, segure o botão por 2 segundos.</p><button type="button" class="botao segura" id="segura"><span>Segurar para entrar</span></button></div>`);
    acha('#volta').onclick = mapa; const b = acha('#segura'); let t;
    const solta = () => { clearTimeout(t); b.classList.remove('indo'); };
    b.onpointerdown = () => { b.classList.add('indo'); t = setTimeout(pais, 2000); }; b.onpointerup = b.onpointerleave = b.onpointercancel = solta; b.oncontextmenu = e => e.preventDefault();
    b.onkeydown = e => { if (e.key === 'Enter' && !e.repeat) pais(); };
  }
  const TIPOS = { soma: ['Soma', 'soma'], tirar: ['Subtração', 'tirar'], linha: ['Abaixo de zero', 'linha'], par: ['Sol e gelo', 'par'], partira: ['Tirar gelo', 'par'], vezes1: ['Fileiras', 'vezes'], vezes2: ['Fileiras livres', 'vezes'], dividircada1: ['Repartir', 'dividir'], dividirgrupos1: ['Quantos portais', 'dividir'], dividirresto2: ['Divisão com sobra', 'dividir'] };
  const ETAPAS = ['', 'etapa 1 de 4, viu o lápis escrever', 'etapa 2 de 4, escreve o resultado', 'etapa 3 de 4, escreve por partes', 'etapa 4 de 4, escreve direto'];
  const caderno = () => Object.entries(TIPOS).filter(([k]) => E.cad[k] && E.cad[k].n > 1).map(([k, [nome, mundo]]) => ({ nome, mundo, etapa: ETAPAS[E.cad[k].n], ...E.cad[k] }));
  const resumo = () => ['Ninja Math Gael v1.3, resumo para o próximo ciclo', `Duelos vencidos ou torres: ${E.duelos} · estrelas: ${total()} de 108 · recorde da torre: ${E.recorde}`, `Equipe: ${E.equipe.map(i => `${nomeDe(i)} nível ${nv(i)}`).join(', ')} · cristais: ${E.cristais}`,
    ...MUNDOS.map(m => { const h = E.hab[m.id]; return `${m.habilidade}: estrelas ${E.notas[m.id].join('-')}${h ? ` · ${h.ok} de ${h.tot} golpes certos de primeira` : ' · ainda não jogou'}`; }), `Dojo: ${Object.entries(Dojo.OPS).map(([k, o]) => `${o.nome} ${E.dojo[k] ? `${E.dojo[k].ok} de ${E.dojo[k].tot} de cabeça` : 'não jogou'}`).join(', ')}`, `Jogos: ${Object.entries(JOGOS).map(([k, j]) => `${j.nome} ${E.jogos[k] ? j.conta(E.jogos[k]) : 'não jogou'}`).join(', ')}`, `Caderno: ${caderno().map(c => `${c.nome} etapa ${c.n}${c.tot ? `, ${c.ok} de ${c.tot} de primeira` : ''}`).join('; ') || 'ainda não usou'}`, 'Últimos erros:', ...(E.erros.length ? E.erros.slice(0, 15).map(e => `${e.m}: ${e.q} (o certo era ${num(e.c)})`) : ['nenhum'])].join('\n');
  // Cópia de segurança em texto: nada depende só da memória do aparelho. A foto não vai junto.
  const restaura = t => { let d; try { d = JSON.parse(t.trim()); } catch (e) { return false; }
    if (!d || d.v !== 2 || !d.xp || !Array.isArray(d.equipe) || !d.equipe.length || d.equipe.some(i => !IDS.includes(i) || !(d.xp[i] >= 0)) || !d.notas || IDS.some(i => !Array.isArray(d.notas[i]) || d.notas[i].length !== 6)) return false;
    try { localStorage.setItem(COPIA, JSON.stringify(E)); } catch (e) {} E = mescla(d); E.reinicio = Date.now(); salvar(); return true; };
  const ondeGuarda = () => { const n = Nuvem.estado; if (Nuvem.local) return n === 'pendente' ? 'Atenção: não estou conseguindo guardar o progresso. Guarde uma cópia agora e veja se o celular está sem espaço.' : instalado ? 'Progresso e foto guardados no aplicativo, neste aparelho. Nada é enviado. Apagar o ícone do jogo apaga o progresso: guarde uma cópia de vez em quando.' : 'Progresso e foto guardados só neste navegador, que pode apagá-los depois de uns dias sem uso. O aplicativo instalado não enxerga este progresso: guarde uma cópia aqui e abra lá.';
    return n === 'guardado' ? `Progresso guardado neste aparelho e na sua conta do Claude, às ${new Date(Nuvem.quando).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}. A foto fica só neste aparelho.`
    : n === 'enviando' ? 'Guardando na sua conta do Claude. Espere um instante antes de fechar.' : n === 'procurando' ? 'Procurando o progresso guardado na sua conta do Claude.' : n === 'pendente' ? 'Atenção: ainda não consegui guardar na sua conta do Claude. Vou continuar tentando. Copie o progresso antes de fechar.'
    : guardou ? 'O progresso e a foto estão só neste aparelho, que pode apagá-los. Copie o progresso de vez em quando.' : 'Atenção: este aparelho não está guardando o progresso. Ao fechar, ele se perde.'; };
  function pais() {
    tela('pais', `<header class="topo"><button type="button" class="hex" id="volta" aria-label="Voltar">${ico('volta')}</button><h1>Área dos pais</h1></header><div class="rolo">
      <section><h2>Golpes certos de primeira</h2>${MUNDOS.map(m => { const h = E.hab[m.id]; return `<div class="medida m-${m.id}"><span>${m.habilidade}</span><b>${h && h.tot ? `${h.ok} de ${h.tot}` : 'ainda não jogou'}</b><div class="barra"><i style="width:${h && h.tot ? h.ok / h.tot * 100 : 0}%"></i></div></div>`; }).join('')}</section>
      <section><h2>Dojo: de cabeça, sem mexer na cena</h2>${Object.entries(Dojo.OPS).map(([k, o]) => { const h = E.dojo[k]; return `<div class="medida m-${o.cor}"><span>${o.nome}</span><b>${h ? `${h.ok} de ${h.tot}` : 'ainda não jogou'}</b></div>`; }).join('')}</section>
      <section><h2>Jogos</h2>${Object.entries(JOGOS).map(([k, j]) => `<div class="medida m-${j.cor}"><span>${j.nome}</span><b>${E.jogos[k] ? j.conta(E.jogos[k]) : 'ainda não jogou'}</b></div>`).join('')}</section>
      <section><h2>Caderno</h2><p>Em cada conta a ajuda diminui conforme ele acerta de primeira.</p>${caderno().map(c => `<div class="medida m-${c.mundo}"><span>${c.nome}</span><b>${c.etapa}</b><div class="barra"><i style="width:${c.n * 25}%"></i></div>${c.tot ? `<small>${c.ok} de ${c.tot} escritos certos de primeira</small>` : ''}</div>`).join('') || '<p>Ainda não usou.</p>'}</section>
      <section><h2>Últimos tropeços</h2>${E.erros.length ? `<ul>${E.erros.slice(0, 6).map(e => `<li><b>${esc(e.q)}</b> ${IDS.includes(e.m) ? 'e o escudo era' : 'e a resposta era'} ${num(e.c)}</li>`).join('')}</ul>` : '<p>Nenhum por enquanto.</p>'}<button type="button" class="botao vidro" id="copia">Copiar resumo</button></section>
      <section><h2>Ajustes</h2><label class="campo" for="nome">Nome do jogador<input id="nome" maxlength="12" autocomplete="off" value="${esc(E.nome)}"></label>${[['musica', 'Música'], ['som', 'Efeitos sonoros'], ['tudo', 'Abrir todos os lugares e duelos']].map(([k, t]) => `<label class="chave" for="c-${k}">${t}<input type="checkbox" role="switch" id="c-${k}" data-k="${k}" ${E.cfg[k] ? 'checked' : ''}></label>`).join('')}</section>
      <section><h2>Cópia do progresso</h2><p>${solto ? 'Guarde o arquivo no app Arquivos ou o texto nas suas notas' : 'Copie e guarde nas suas notas'}. Se o jogo zerar ou você trocar de celular, ${solto ? 'abra a cópia aqui' : 'cole aqui e restaure'}. A foto não vai junto.</p>${solto ? `<button type="button" class="botao vidro" id="arquivo">Guardar cópia em arquivo</button><label class="botao vidro" for="abre-arquivo">Abrir cópia de um arquivo<input type="file" id="abre-arquivo" accept=".json,.txt,application/json,text/plain"></label>` : ''}<button type="button" class="botao vidro" id="exporta">Copiar progresso</button><label class="campo" for="volta-texto">Colar uma cópia<textarea id="volta-texto" rows="3" autocomplete="off" spellcheck="false"></textarea></label><button type="button" class="botao vidro" id="restaura">Restaurar</button><p class="dica" id="volta-aviso" role="status"></p><button type="button" class="botao perigo" id="zera">Apagar o progresso</button></section>
      <p class="nota" id="guardado">${ondeGuarda()}</p><p class="nota">Versão 1.3</p></div>`);
    acha('#volta').onclick = () => (E.intro ? mapa() : abertura()); acha('#nome').oninput = e => { E.nome = e.target.value.trim(); salvar(); };
    todos('[data-k]').forEach(c => c.onchange = () => { E.cfg[c.dataset.k] = c.checked; salvar(); S.config(E.cfg.musica, E.cfg.som); });
    const copia = (b, texto) => { b.onclick = async () => { try { await navigator.clipboard.writeText(texto()); b.textContent = 'Copiado'; } catch (x) { const t = document.createElement('textarea'); t.rows = 6; t.readOnly = true; t.setAttribute('aria-label', 'Texto para copiar'); t.value = texto(); b.replaceWith(t); t.focus(); t.select(); } }; };
    copia(acha('#copia'), resumo); copia(acha('#exporta'), () => JSON.stringify(E));
    acha('#restaura').onclick = () => { const ok = restaura(acha('#volta-texto').value); if (ok) { S.config(E.cfg.musica, E.cfg.som); pais(); } acha('#volta-aviso').textContent = ok ? 'Progresso restaurado.' : 'Esse texto não é uma cópia do jogo. Nada mudou.'; };
    if (solto) {
      acha('#arquivo').onclick = async () => { const a = new File([JSON.stringify(E)], `ninja-math-gael-${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.json`, { type: 'application/json' });
        try { if (navigator.canShare && navigator.canShare({ files: [a] }) && matchMedia('(pointer: coarse)').matches) return await navigator.share({ files: [a] }); } catch (e) { if (e.name === 'AbortError') return; }
        const l = document.createElement('a'); l.href = URL.createObjectURL(a); l.download = a.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9000); };
      acha('#abre-arquivo').onchange = async e => { const a = e.target.files[0]; if (!a) return; acha('#volta-texto').value = a.size < 3e5 ? await a.text() : ''; acha('#restaura').click(); };
    }
    let certeza = false; acha('#zera').onclick = e => { if (!certeza) { certeza = true; e.currentTarget.textContent = 'Toque de novo para apagar tudo'; return; } try { localStorage.setItem(COPIA, JSON.stringify(E)); } catch (x) {} const { nome, cfg, apelidos } = E; E = novo(); Object.assign(E, { nome, cfg, apelidos, versao: VERSAO, reinicio: Date.now() }); E.intro = true; salvar(); pais(); };
  }

  const comeca = d => {
    const guardado = ler(CHAVE), salvo = guardado || (d && d.E) || ler(COPIA); E = mescla(salvo);
    if (guardado && guardado.versao !== VERSAO) try { localStorage.setItem(COPIA, JSON.stringify(guardado)); } catch (e) {} // cópia do progresso como estava antes desta versão
    E.versao = VERSAO;
    try { const f = localStorage.getItem(FOTO) || ''; foto = /^data:image\/jpeg;base64,[\w+/=]+$/.test(f) ? f : ''; } catch (e) {}
    if (!salvo) { const v1 = ler('ilha-lumis-v1'); if (v1 && v1.notas) { E.nome = v1.nome || ''; E.cristais = Math.min(60, Object.values(v1.notas).flat().reduce((a, b) => a + b, 0)); } } // estrelas da v1 viram cristais
    S.config(E.cfg.musica, E.cfg.som);
    if (window.claude && claude.hot && claude.hot.snapshot) claude.hot.snapshot(() => ({ E }));
    grava();
    if (!foto) setTimeout(() => Nuvem.foto.le().then(f => { if (!foto && /^data:image\/jpeg;base64,[\w+/=]+$/.test(f)) { foto = f; try { localStorage.setItem(FOTO, f); } catch (e) {} if (acha('nav') && atual && !app.querySelector('dialog[open]')) atual(); } }).catch(() => {}), 600);
    const entra = () => (E.intro ? mapa() : abertura());
    // Com a conta disponível e nada salvo aqui, espera a resposta dela antes de começar um jogo novo.
    const pronto = Nuvem.liga({ pega: () => E, avisa: () => { const g = acha('#guardado'); if (g) g.textContent = ondeGuarda(); },
      poe: e => { E = mescla(e); E.versao = VERSAO; grava(); S.config(E.cfg.musica, E.cfg.som); if (aberto1) refaz(); } });
    let aberto1 = false; const abre = () => { if (!aberto1) { aberto1 = true; entra(); } };
    // Progresso que chega depois: redesenha só se ninguém estiver no meio de uma luta, ficha ou conta.
    const refaz = () => { if (app.classList.contains('abertura') && E.intro) mapa(); else if (acha('nav') && atual && !app.querySelector('dialog[open]')) atual(); };
    if (E.intro || Nuvem.estado === 'fora') return abre();
    tela('abertura m-par', `<div class="fundo">${cenario('par')}</div><p class="marca">Ninja Math Gael</p><div class="solo">${lumi('par', 1)}</div><div class="fala" role="status"><h1>Procurando seu progresso</h1><p>Só um instante.</p></div>`);
    pronto.then(abre); setTimeout(abre, 12000);
  };
  // No navegador, primeiro convida a instalar: o aplicativo guarda o progresso separado do navegador, e começar no lugar errado seria começar duas vezes.
  function instalar() {
    E = novo(); let convite; const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    tela('abertura instala m-par', `<div class="fundo">${cenario('par')}</div><p class="marca">Ninja Math Gael</p><div class="solo">${lumi('par', 1)}</div><div class="fala"><h1>Instale o jogo</h1>${apple
      ? '<ol><li>Abra esta página no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (se não aparecer, antes nos três pontinhos).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Feche aqui e abra pelo ícone novo.</li></ol>'
      : '<ol><li>Abra o menu do navegador.</li><li>Escolha <b>Instalar</b> ou <b>Adicionar à tela inicial</b>.</li><li>Abra pelo ícone novo.</li></ol>'}<button type="button" class="botao" id="instala" hidden>Instalar</button><button type="button" class="botao vidro" id="aqui">Jogar no navegador</button><p class="nota">O que for jogado no navegador não passa sozinho para o aplicativo.</p></div>`);
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; const b = acha('#instala'); if (b) b.hidden = false; });
    acha('#instala').onclick = () => { if (convite) convite.prompt(); }; acha('#aqui').onclick = () => { try { sessionStorage.setItem('lumis-aqui', '1'); } catch (e) {} comeca(); };
  }
  const ficou = () => { try { return sessionStorage.getItem('lumis-aqui'); } catch (e) { return null; } };
  if (solto && !instalado && !ficou() && (location.protocol === 'https:' || /[?&]instalar/.test(location.search))) instalar();
  else if (window.claude && claude.hot && claude.hot.ready) claude.hot.ready(comeca); else comeca(window.claude && claude.hot && claude.hot.data);

  // Fora do Claude o jogo é um aplicativo: guarda os arquivos para abrir sem internet.
  // Na primeira visita também troca de dono, mas aí não há versão antiga na tela.
  if (solto && 'serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { temNova = true; avisaNova(); });
  if (solto && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(r => { const v = () => { if (r && !document.hidden) r.update().catch(() => {}); }; setTimeout(v, 3000); addEventListener('visibilitychange', v); }).catch(() => {});
}
