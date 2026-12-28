// Trilha original e efeitos, tudo sintetizado na hora. Sem voz e sem baixar nada.
(function () {
  let ctx, mestre, busMusica, busSom, eco, ruido, ligaMusica = true, ligaSom = true, tema = null, passo = 0, proximo = 0, relogio, calor = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  // Cada tema: acordes por compasso (notas MIDI), desenho do baixo, do arpejo, da bateria e melodia (null = silêncio).
  const TEMAS = {
    mapa: { bpm: 84, acordes: [[52, 59, 64, 67], [48, 55, 64, 67], [55, 59, 62, 69], [50, 57, 62, 66]], baixo: 'x.......x.......', arp: 'x..x..x...x..x..', bumbo: '', caixa: '', chimbal: '', pad: .05,
      melodia: [[76, 0, 6], [74, 6, 2], [71, 8, 8], null, [67, 0, 4], [71, 4, 4], [79, 8, 8], null, [78, 0, 6], [76, 6, 2], [74, 8, 6], [71, 14, 2], null, [69, 0, 12], null] },
    duelo: { bpm: 128, acordes: [[45, 57, 60, 64], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]], baixo: 'x.xx.xx.x.xx.xx.', arp: 'x.x.x.x.x.x.x.x.', bumbo: 'x...x...x...x...', caixa: '....x.......x..x', chimbal: '..x...x...x...x.', pad: .03,
      melodia: [[69, 0, 3], [72, 3, 3], [76, 6, 2], [74, 8, 4], [72, 12, 4], null, [76, 0, 3], [79, 3, 3], [81, 6, 6], [79, 12, 4], null, [77, 0, 3], [76, 3, 3], [72, 6, 2], [69, 8, 8], null, [71, 0, 6], [74, 6, 6], [71, 12, 4]] },
    chefe: { bpm: 144, acordes: [[38, 50, 53, 57], [38, 50, 53, 57], [34, 50, 53, 58], [33, 49, 52, 57]], baixo: 'xxx.xxx.xxx.xxxx', arp: 'xxxxxxxxxxxxxxxx', bumbo: 'x..x..x.x..x..x.', caixa: '....x.......x...', chimbal: 'x.x.x.x.x.x.x.x.', pad: .035,
      melodia: [[74, 0, 2], [77, 2, 2], [81, 4, 4], [80, 8, 2], [77, 10, 2], [74, 12, 4], null, [74, 0, 2], [77, 2, 2], [82, 4, 6], [81, 10, 6], null, [82, 0, 3], [81, 3, 3], [77, 6, 2], [74, 8, 8], null, [73, 0, 4], [76, 4, 4], [81, 8, 8]] },
  };
  const compassos = Object.fromEntries(Object.entries(TEMAS).map(([k, t]) => { const v = [[]]; t.melodia.forEach(n => (n ? v[v.length - 1].push(n) : v.push([]))); return [k, v]; }));

  function liga() {
    if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 10; comp.attack.value = .002; comp.connect(ctx.destination);
      mestre = ctx.createGain(); mestre.gain.value = .8; mestre.connect(comp);
      busMusica = ctx.createGain(); busMusica.gain.value = ligaMusica ? .62 : 0; busMusica.connect(mestre);
      busSom = ctx.createGain(); busSom.gain.value = ligaSom ? .62 : 0; busSom.connect(mestre);
      eco = ctx.createDelay(1); eco.delayTime.value = .31; const volta = ctx.createGain(); volta.gain.value = .36; const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 2400;
      eco.connect(filtro); filtro.connect(volta); volta.connect(eco); const saida = ctx.createGain(); saida.gain.value = .5; filtro.connect(saida); saida.connect(mestre);
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; return false; }
    return true;
  }

  function nota(bus, { f, t = 0, d = .2, tipo = 'triangle', v = .15, ate, corte, corteAte, ataque = .008, desafina = 0, comEco }) {
    if (!ctx) return;
    const q = ctx.currentTime, i = Math.max(q, t), g = ctx.createGain(); let fim = g;
    g.gain.setValueAtTime(.0001, i); g.gain.exponentialRampToValueAtTime(v, i + ataque); g.gain.exponentialRampToValueAtTime(.0001, i + d);
    if (corte) { fim = ctx.createBiquadFilter(); fim.type = 'lowpass'; fim.Q.value = 4; fim.frequency.setValueAtTime(corte, i); if (corteAte) fim.frequency.exponentialRampToValueAtTime(corteAte, i + d); fim.connect(g); }
    for (const c of desafina ? [-desafina, desafina] : [0]) {
      const o = ctx.createOscillator(); o.type = tipo; o.detune.value = c; o.frequency.setValueAtTime(f, i); if (ate) o.frequency.exponentialRampToValueAtTime(ate, i + d);
      o.connect(fim); o.start(i); o.stop(i + d + .03);
    }
    g.connect(bus); if (comEco) g.connect(eco);
  }
  function chiado(bus, { t = 0, d = .1, v = .2, tipo = 'highpass', corte = 5000, corteAte }) {
    if (!ctx) return;
    const i = Math.max(ctx.currentTime, t), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; s.loop = true; f.type = tipo; f.frequency.setValueAtTime(corte, i); if (corteAte) f.frequency.exponentialRampToValueAtTime(corteAte, i + d);
    g.gain.setValueAtTime(v, i); g.gain.exponentialRampToValueAtTime(.0001, i + d); s.connect(f); f.connect(g); g.connect(bus); s.start(i, Math.random()); s.stop(i + d + .02);
  }

  function agenda() {
    if (!ctx || !tema || ctx.state !== 'running') return;
    const T = TEMAS[tema], dur = 60 / T.bpm / 4;
    if (proximo < ctx.currentTime - .2) proximo = ctx.currentTime + .05;
    while (proximo < ctx.currentTime + .18) {
      const p = passo % 16, comp = Math.floor(passo / 16) % T.acordes.length, ac = T.acordes[comp], t = proximo, B = busMusica, sim = s => s[p] === 'x';
      const parte = Math.floor(passo / 64) % 4; // a cada volta muda a densidade, para não cansar
      if (p === 0) ac.slice(1).forEach(n => nota(B, { f: hz(n + (tema === 'mapa' ? 0 : 12)), t, d: dur * 17, tipo: 'sawtooth', v: T.pad, corte: 500, corteAte: 1300, ataque: dur * 5, desafina: 9 }));
      if (sim(T.baixo)) nota(B, { f: hz(ac[0] - (tema === 'mapa' ? 12 : 0)), t, d: dur * (tema === 'mapa' ? 7 : 1.6), tipo: tema === 'mapa' ? 'sine' : 'sawtooth', v: .3, corte: tema === 'mapa' ? 0 : 520 + calor * 260, corteAte: tema === 'mapa' ? 0 : 160 });
      if (sim(T.arp) && (tema === 'mapa' || calor > 0 || parte % 2)) nota(B, { f: hz(ac[1 + (passo * 5 % 3)] + 12 + (passo % 8 > 3 ? 12 : 0)), t, d: dur * 2.4, tipo: 'triangle', v: tema === 'mapa' ? .1 : .055 + calor * .015, comEco: true });
      if (T.bumbo && sim(T.bumbo)) nota(B, { f: 150, ate: 42, t, d: .2, tipo: 'sine', v: .7, ataque: .002 });
      if (T.caixa && sim(T.caixa)) { chiado(B, { t, d: .15, v: .26, corte: 1700 }); nota(B, { f: 210, ate: 120, t, d: .1, v: .2 }); }
      if (T.chimbal && (sim(T.chimbal) || (calor > 1 && p % 2 === 0))) chiado(B, { t, d: .045, v: .1, corte: 8200 });
      if (tema === 'mapa' ? parte !== 1 : calor > 1 || parte > 1) (compassos[tema][comp] || []).filter(n => n[1] === p).forEach(([m, , len]) => nota(B, { f: hz(m), t, d: dur * len * 1.1, tipo: tema === 'mapa' ? 'sine' : 'triangle', v: tema === 'mapa' ? .1 : .09, corte: tema === 'mapa' ? 0 : 1800, ataque: .02, desafina: tema === 'mapa' ? 0 : 5, comEco: true }));
      proximo += dur; passo++;
    }
  }

  const agora = (s = 0) => (ctx ? ctx.currentTime + s : 0);
  const S = o => { if (ligaSom && liga()) nota(busSom, { ...o, t: agora(o.t) }); };
  const N = o => { if (ligaSom && liga()) chiado(busSom, { ...o, t: agora(o.t) }); };
  const PENTA = [0, 3, 5, 7, 10], grau = n => hz(69 + PENTA[n % 5] + 12 * Math.floor(n / 5));

  window.Som = {
    acorda: liga,
    musica(nome) { if (tema === nome) return; tema = nome; passo = 0; proximo = 0; calor = 0; clearInterval(relogio); if (nome) relogio = setInterval(agenda, 50); },
    calor: n => { calor = Math.min(3, n); },
    config(m, s) { ligaMusica = m; ligaSom = s; if (ctx) { busMusica.gain.setTargetAtTime(m ? .62 : 0, ctx.currentTime, .1); busSom.gain.setTargetAtTime(s ? .62 : 0, ctx.currentTime, .05); } },
    toque: () => S({ f: 520, ate: 780, d: .08, tipo: 'sine', v: .16 }),
    carta: n => { S({ f: grau(n + 2), d: .22, v: .2, comEco: true }); N({ d: .05, v: .1, corte: 3000 }); },
    solta: () => S({ f: 420, ate: 240, d: .1, tipo: 'sine', v: .14 }),
    nega: () => { S({ f: 160, ate: 90, d: .22, tipo: 'sawtooth', v: .16, corte: 700 }); S({ f: 120, ate: 70, t: .1, d: .25, tipo: 'sawtooth', v: .14, corte: 600 }); },
    carrega: () => { S({ f: 140, ate: 900, d: .34, tipo: 'sawtooth', v: .1, corte: 500, corteAte: 4200, desafina: 8 }); N({ d: .34, v: .07, tipo: 'bandpass', corte: 500, corteAte: 5000 }); },
    impacto: n => { S({ f: 170, ate: 36, d: .42, tipo: 'sine', v: .8, ataque: .002 }); N({ d: .3, v: .42, tipo: 'lowpass', corte: 4200, corteAte: 180 }); [0, 1, 2].forEach(i => S({ f: grau(5 + i * 2 + Math.min(n, 5)), t: .03 + i * .045, d: .3, v: .13, comEco: true })); },
    critico: () => { S({ f: 90, ate: 28, d: .8, tipo: 'sine', v: .9, ataque: .002 }); [0, 2, 4, 7, 9].forEach((g, i) => S({ f: grau(g + 3), t: i * .05, d: .5, tipo: 'square', v: .06, corte: 3400, comEco: true })); },
    rebate: () => { S({ f: 900, ate: 1500, d: .09, tipo: 'square', v: .06, corte: 3000 }); S({ f: 240, ate: 130, d: .2, v: .22 }); },
    dano: () => { S({ f: 120, ate: 45, d: .35, tipo: 'sawtooth', v: .3, corte: 900, corteAte: 120 }); N({ d: .2, v: .25, tipo: 'lowpass', corte: 1400, corteAte: 200 }); },
    poder: () => { [0, 4, 7, 12, 16].forEach((g, i) => S({ f: hz(64 + g), t: i * .06, d: .5, tipo: 'sawtooth', v: .06, corte: 900, corteAte: 4000, desafina: 7, comEco: true })); N({ d: .6, v: .1, tipo: 'bandpass', corte: 400, corteAte: 6000 }); },
    surge: () => { S({ f: 55, ate: 110, d: .7, tipo: 'sawtooth', v: .26, corte: 200, corteAte: 1500, desafina: 12 }); N({ d: .6, v: .12, tipo: 'lowpass', corte: 200, corteAte: 2400 }); },
    furia: () => { [0, 1, 0, 1].forEach((g, i) => S({ f: hz(38 + g), t: i * .14, d: .3, tipo: 'sawtooth', v: .26, corte: 1800, corteAte: 200, desafina: 14 })); },
    cristal: (n = 0) => S({ f: grau(8 + n % 6), t: n * .05, d: .2, tipo: 'sine', v: .12, comEco: true }),
    vitoria: () => [[57, 0], [64, .12], [69, .24], [73, .36], [76, .5], [81, .5], [69, .5]].forEach(([m, t]) => S({ f: hz(m), t, d: t > .4 ? 1.3 : .3, tipo: 'sawtooth', v: .09, corte: 2600, desafina: 6, comEco: true })),
    derrota: () => [[60, 0], [57, .22], [53, .44], [52, .66]].forEach(([m, t]) => S({ f: hz(m), t, d: .5, v: .16, comEco: true })),
    evolui: () => { for (let i = 0; i < 14; i++) S({ f: hz(52 + i * 2), t: i * .11, d: .25, tipo: 'sawtooth', v: .05 + i * .004, corte: 700 + i * 260, desafina: 8, comEco: true }); [57, 64, 69, 73, 76, 81].forEach(m => S({ f: hz(m), t: 1.65, d: 2, tipo: 'sawtooth', v: .08, corte: 3400, corteAte: 700, desafina: 8, comEco: true })); S({ f: 80, ate: 30, t: 1.65, d: 1, tipo: 'sine', v: .8, ataque: .002 }); },
  };
  // O navegador só libera som depois de um toque.
  ['pointerdown', 'touchend', 'keydown'].forEach(e => addEventListener(e, liga, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
})();
