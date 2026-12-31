// Tabuleiro: dama (regras brasileiras) e xadrez, com lições para mexer as peças e partida contra o ninja.
// Três partes: regras sem DOM (testadas em testes/test_tabuleiro.js), computador (roda num Worker com este mesmo arquivo) e a tela.
(function (raiz) {
  const COL = 'abcdefgh', idx = a => COL.indexOf(a[0]) + (a[1] - 1) * 8, nome = s => COL[s % 8] + (1 + (s >> 3));
  const dentro = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], RETA = [[1, 0], [-1, 0], [0, 1], [0, -1]], PULO = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];

  // ---------- dama: 1 pedra, 2 dama; positivo = claras, negativo = escuras ----------
  const Dama = {
    inicial() { const t = Array(64).fill(0); for (let s = 0; s < 64; s++) if (((s >> 3) + s % 8) % 2 === 0) { if (s < 24) t[s] = 1; else if (s >= 40) t[s] = -1; } return { t, vez: 1, quieto: 0 }; },
    // Todas as sequências de captura completas, mesmo as que comem menos que o máximo (a lição explica a diferença).
    capturas(e) {
      const fora = [], t = e.t.slice();
      for (let de = 0; de < 64; de++) {
        const p = t[de]; if (p * e.vez <= 0) continue;
        const dama = Math.abs(p) === 2; t[de] = 0;
        const segue = (s, caminho, comidas) => {
          let achou = false; const r = s >> 3, c = s % 8;
          for (const [dr, dc] of DIAG) {
            let y = r + dr, x = c + dc;
            if (dama) while (dentro(y, x) && !t[y * 8 + x]) { y += dr; x += dc; }
            if (!dentro(y, x)) continue;
            const v = y * 8 + x; if (t[v] * e.vez >= 0 || comidas.includes(v)) continue; // peça já comida continua atrapalhando
            y += dr; x += dc;
            while (dentro(y, x) && !t[y * 8 + x]) { achou = true; segue(y * 8 + x, [...caminho, y * 8 + x], [...comidas, v]); if (!dama) break; y += dr; x += dc; }
          }
          if (!achou && comidas.length) fora.push({ de, para: s, caminho, comidas, vira: !dama && (s >> 3) === (e.vez > 0 ? 7 : 0) });
        };
        segue(de, [de], []); t[de] = p;
      }
      return fora;
    },
    lances(e) {
      const c = Dama.capturas(e);
      if (c.length) { const max = Math.max(...c.map(m => m.comidas.length)); return c.filter(m => m.comidas.length === max); } // lei da maioria
      const fora = [];
      for (let de = 0; de < 64; de++) {
        const p = e.t[de]; if (p * e.vez <= 0) continue;
        const dama = Math.abs(p) === 2, r = de >> 3, col = de % 8;
        for (const [dr, dc] of DIAG) {
          if (!dama && dr !== e.vez) continue;
          let y = r + dr, x = col + dc;
          while (dentro(y, x) && !e.t[y * 8 + x]) { const para = y * 8 + x; fora.push({ de, para, caminho: [de, para], comidas: [], vira: !dama && y === (e.vez > 0 ? 7 : 0) }); if (!dama) break; y += dr; x += dc; }
        }
      }
      return fora;
    },
    joga(e, m) {
      const t = e.t.slice(), p = t[m.de]; t[m.de] = 0; for (const s of m.comidas) t[s] = 0; t[m.para] = m.vira ? p * 2 : p;
      return { t, vez: -e.vez, quieto: Math.abs(p) === 2 && !m.comidas.length ? e.quieto + 1 : 0 };
    },
    chave: e => e.t.join('') + e.vez,
    // null = segue; v = 1 (claras), -1 (escuras) ou 0 (empate)
    fim(e, vistas, m, lances) {
      if (!(lances || Dama.lances(e)).length) return { v: -e.vez, motivo: e.t.some(p => p * e.vez > 0) ? 'Sem lance para fazer.' : 'Não sobrou peça.' };
      if (e.quieto >= 40) return { v: 0, motivo: '20 lances de dama sem comer.' };
      if (vistas && vistas[Dama.chave(e)] >= 3) return { v: 0, motivo: 'A mesma posição apareceu 3 vezes.' };
      return null;
    },
    igual: (m, g) => m.caminho.join() === g.join(),
    guarda: m => m.caminho,
  };

  // ---------- xadrez: 1 peão, 2 cavalo, 3 bispo, 4 torre, 5 dama, 6 rei ----------
  const VALOR = [0, 1, 3, 3, 5, 9, 0], LETRAS = ' PNBRQK';
  function atacada(t, s, por) { // a casa s está atacada pelas peças do lado "por"?
    const r = s >> 3, c = s % 8, ve = (y, x) => dentro(y, x) ? t[y * 8 + x] : 0;
    if (ve(r - por, c - 1) === por || ve(r - por, c + 1) === por) return true;
    for (const [dr, dc] of PULO) if (ve(r + dr, c + dc) === 2 * por) return true;
    for (let i = 0; i < 8; i++) {
      const [dr, dc] = i < 4 ? RETA[i] : DIAG[i - 4];
      let y = r + dr, x = c + dc, n = 1;
      while (dentro(y, x)) {
        const p = t[y * 8 + x] * por;
        if (t[y * 8 + x]) { if (p === 5 || p === (i < 4 ? 4 : 3) || (p === 6 && n === 1)) return true; break; }
        y += dr; x += dc; n++;
      }
    }
    return false;
  }
  const reiDe = (t, lado) => t.indexOf(6 * lado);
  const emXeque = (e, lado = e.vez) => { const k = reiDe(e.t, lado); return k >= 0 && atacada(e.t, k, -lado); };
  const Xadrez = {
    inicial(mini) {
      const t = Array(64).fill(0), fila = mini ? [0, 0, 0, 0, 6, 0, 0, 0] : [4, 2, 3, 5, 6, 3, 2, 4];
      for (let c = 0; c < 8; c++) { t[c] = fila[c]; t[8 + c] = 1; t[48 + c] = -1; t[56 + c] = -fila[c]; }
      return { t, vez: 1, roque: mini ? 0 : 15, ep: -1, meio: 0 };
    },
    fen(f) {
      const [tab, vez, roque, ep, meio] = f.split(' '), t = Array(64).fill(0);
      tab.split('/').forEach((linha, i) => { let c = 0; for (const ch of linha) { if (ch >= '1' && ch <= '8') c += +ch; else { const p = LETRAS.indexOf(ch.toUpperCase()); t[(7 - i) * 8 + c++] = ch === ch.toUpperCase() ? p : -p; } } });
      return { t, vez: vez === 'b' ? -1 : 1, roque: [...'KQkq'].reduce((a, k, i) => a | ((roque || '').includes(k) ? 1 << i : 0), 0), ep: ep && ep !== '-' ? idx(ep) : -1, meio: +meio || 0 };
    },
    pseudo(e) {
      const { t, vez } = e, fora = [], poe = (de, para, mais) => fora.push({ de, para, come: t[para] ? para : -1, promo: 0, ...mais });
      for (let de = 0; de < 64; de++) {
        const p = t[de] * vez; if (p <= 0) continue;
        const r = de >> 3, c = de % 8;
        if (p === 1) {
          const y = r + vez; if (y < 0 || y > 7) continue;
          const anda = (para, mais) => { if (y === (vez > 0 ? 7 : 0)) for (const q of [5, 4, 3, 2]) poe(de, para, { ...mais, promo: q }); else poe(de, para, mais); };
          if (!t[y * 8 + c]) { anda(y * 8 + c); if (r === (vez > 0 ? 1 : 6) && !t[(y + vez) * 8 + c]) poe(de, (y + vez) * 8 + c, { duplo: true }); }
          for (const x of [c - 1, c + 1]) if (x >= 0 && x < 8) { const para = y * 8 + x; if (t[para] * vez < 0) anda(para); else if (para === e.ep && !t[para]) poe(de, para, { come: r * 8 + x, ep: true }); }
        } else if (p === 2) {
          for (const [dr, dc] of PULO) if (dentro(r + dr, c + dc) && t[(r + dr) * 8 + c + dc] * vez <= 0) poe(de, (r + dr) * 8 + c + dc);
        } else {
          const dirs = p === 3 ? DIAG : p === 4 ? RETA : [...RETA, ...DIAG];
          for (const [dr, dc] of dirs) { let y = r + dr, x = c + dc; while (dentro(y, x)) { const para = y * 8 + x; if (t[para] * vez > 0) break; poe(de, para); if (t[para] || p === 6) break; y += dr; x += dc; } }
          if (p === 6 && de === (vez > 0 ? 4 : 60)) {
            const bit = vez > 0 ? 1 : 4, torre = 4 * vez, livre = (...v) => v.every(d => !t[de + d]), seguro = (...v) => v.every(d => !atacada(t, de + d, -vez));
            if (e.roque & bit && t[de + 3] === torre && livre(1, 2) && seguro(0, 1, 2)) poe(de, de + 2, { roque: 1 });
            if (e.roque & bit * 2 && t[de - 4] === torre && livre(-1, -2, -3) && seguro(0, -1, -2)) poe(de, de - 2, { roque: 2 });
          }
        }
      }
      return fora;
    },
    joga(e, m) {
      const t = e.t.slice(), p = t[m.de], vez = e.vez;
      if (m.come >= 0) t[m.come] = 0;
      t[m.de] = 0; t[m.para] = m.promo ? m.promo * vez : p;
      if (m.roque === 1) { t[m.de + 1] = t[m.de + 3]; t[m.de + 3] = 0; }
      if (m.roque === 2) { t[m.de - 1] = t[m.de - 4]; t[m.de - 4] = 0; }
      let roque = e.roque;
      if (roque) for (const s of [m.de, m.para]) roque &= ~(s === 4 ? 3 : s === 60 ? 12 : s === 7 ? 1 : s === 0 ? 2 : s === 63 ? 4 : s === 56 ? 8 : 0);
      return { t, vez: -vez, roque, ep: m.duplo ? m.de + 8 * vez : -1, meio: Math.abs(p) === 1 || m.come >= 0 ? 0 : e.meio + 1 };
    },
    lances: e => Xadrez.pseudo(e).filter(m => !emXeque(Xadrez.joga(e, m), e.vez)),
    perft(e, n) { const l = Xadrez.lances(e); return n <= 1 ? l.length : l.reduce((a, m) => a + Xadrez.perft(Xadrez.joga(e, m), n - 1), 0); },
    chave: e => { // o en passant só muda a posição quando dá mesmo para comer
      const ep = e.ep >= 0 && [e.ep - 8 * e.vez - 1, e.ep - 8 * e.vez + 1].some(s => s >> 3 === (e.ep >> 3) - e.vez && e.t[s] === e.vez) ? e.ep : -1;
      return e.t.join() + e.vez + ',' + e.roque + ',' + ep;
    },
    pouco(t) { // ninguém consegue dar mate
      const r = []; for (let s = 0; s < 64; s++) if (t[s] && Math.abs(t[s]) !== 6) r.push([Math.abs(t[s]), ((s >> 3) + s % 8) % 2]);
      return !r.length || (r.length === 1 && (r[0][0] === 2 || r[0][0] === 3)) || r.every(x => x[0] === 3 && x[1] === r[0][1]);
    },
    // mini = só reis e peões: chegar com um peão do outro lado também vence
    fim(e, vistas, mini, lances) {
      if (mini) { if (e.t.slice(56).some(p => p >= 2 && p <= 5)) return { v: 1, motivo: 'Um peão chegou do outro lado.' }; if (e.t.slice(0, 8).some(p => p <= -2 && p >= -5)) return { v: -1, motivo: 'Um peão chegou do outro lado.' }; }
      if (!(lances || Xadrez.lances(e)).length) return emXeque(e) ? { v: -e.vez, motivo: 'Xeque-mate!' } : { v: 0, motivo: 'Afogamento: o rei não está em xeque, mas não há lance.' };
      if (Xadrez.pouco(e.t)) return { v: 0, motivo: 'Faltam peças para dar mate.' };
      if (e.meio >= 100) return { v: 0, motivo: '50 lances sem comer e sem andar peão.' };
      if (vistas && vistas[Xadrez.chave(e)] >= 3) return { v: 0, motivo: 'A mesma posição apareceu 3 vezes.' };
      return null;
    },
    igual: (m, g) => m.de === g[0] && m.para === g[1] && m.promo === (g[2] || 0),
    guarda: m => m.promo ? [m.de, m.para, m.promo] : [m.de, m.para],
  };

  // ---------- partida: a lista de lances guardada vira o estado, com a contagem de posições repetidas ----------
  const REGRAS = { dama: Dama, xadrez: Xadrez, mini: Xadrez };
  function monta(jogo, lances) {
    const G = REGRAS[jogo], vistas = {}; let e = G.inicial(jogo === 'mini'), ultimo = null; const estados = [e], feitos = [];
    vistas[G.chave(e)] = 1;
    for (const g of lances || []) { const m = G.lances(e).find(x => G.igual(x, g)); if (!m) break; e = G.joga(e, m); ultimo = m; vistas[G.chave(e)] = (vistas[G.chave(e)] || 0) + 1; estados.push(e); feitos.push(m); }
    return { G, e, vistas, ultimo, estados, feitos };
  }

  // ---------- computador ----------
  const PECA = [0, 100, 320, 330, 500, 900, 0];
  const centro = s => 6 - Math.abs(3.5 - (s >> 3)) - Math.abs(3.5 - s % 8); // 0 no canto, 5 no meio
  function nota(jogo, e) { // do ponto de vista de quem vai jogar
    let v = 0; const t = e.t;
    for (let s = 0; s < 64; s++) {
      const p = t[s]; if (!p) continue;
      const lado = p > 0 ? 1 : -1, a = Math.abs(p), av = lado > 0 ? s >> 3 : 7 - (s >> 3);
      if (jogo === 'dama') v += lado * (a === 2 ? 320 + centro(s) * 4 : 100 + av * 5 + centro(s) * 2 + (av === 0 ? 12 : 0));
      else v += lado * (PECA[a] + (a === 1 ? av * (jogo === 'mini' ? 14 : 6) + centro(s) * 3 : a === 6 ? (jogo === 'mini' ? centro(s) * 6 : -centro(s) * 6) : a === 4 ? 0 : centro(s) * 8));
    }
    return v * e.vez;
  }
  const GANHO = 100000, FIM_TEMPO = {};
  function busca(jogo, e, fundo, alfa, beta, ply, ctl) {
    if ((++ctl.n & 255) === 0 && ctl.ate && Date.now() > ctl.ate) throw FIM_TEMPO;
    const G = REGRAS[jogo], dama = jogo === 'dama';
    if (jogo === 'mini' && Xadrez.fim({ ...e, meio: 0 }, null, true, [1])) { const f = Xadrez.fim(e, null, true, [1]); if (f.v) return f.v * e.vez * (GANHO - ply); }
    if (!dama && (Xadrez.pouco(e.t) || e.meio >= 100)) return 0;
    if (dama && e.quieto >= 40) return 0;
    let l = G.lances(e);
    if (!l.length) return dama || emXeque(e) ? -(GANHO - ply) : 0;
    const come = m => dama ? m.comidas.length : m.come >= 0 || m.promo;
    if (fundo <= 0) {
      if (dama) { if (!come(l[0]) || fundo < -8) return nota(jogo, e); } // na dama comer é obrigatório: só para quando não há o que comer
      else { const parado = nota(jogo, e); if (parado >= beta || fundo < -6) return parado; alfa = Math.max(alfa, parado); l = l.filter(come); if (!l.length) return alfa; }
    }
    if (!dama) { const peso = m => (m.come >= 0 ? 10 * PECA[Math.abs(e.t[m.come])] - Math.abs(e.t[m.de]) : 0) + (m.promo ? PECA[m.promo] : 0); l.sort((a, b) => peso(b) - peso(a)); }
    for (const m of l) {
      const v = -busca(jogo, G.joga(e, m), fundo - 1, -beta, -alfa, ply + 1, ctl);
      if (v >= beta) return v;
      if (v > alfa) alfa = v;
    }
    return alfa;
  }
  // Nota de cada lance, aprofundando enquanto houver tempo. Fica com a última profundidade completa.
  function avaliaLances(jogo, e, vistas, maxFundo, tempo) {
    const G = REGRAS[jogo], ctl = { n: 0, ate: 0 }; let lista = G.lances(e).map(m => ({ m, v: 0 }));
    for (let f = 1; f <= maxFundo; f++) {
      ctl.ate = f > 1 && tempo ? ctl.fim : 0;
      try {
        const nova = []; let melhor = -Infinity;
        for (const { m } of lista) {
          const s = G.joga(e, m);
          // janela curta: só importa saber quem chega perto do melhor
          let v = -busca(jogo, s, f - 1, -Infinity, melhor === -Infinity ? Infinity : -(melhor - 60), 1, ctl);
          if (vistas && vistas[G.chave(s)] >= 2) v = 0;
          melhor = Math.max(melhor, v); nova.push({ m, v });
        }
        lista = nova.sort((a, b) => b.v - a.v);
      } catch (x) { if (x !== FIM_TEMPO) throw x; break; }
      if (f === 1) ctl.fim = Date.now() + (tempo || 1e9);
      if (Math.abs(lista[0].v) > GANHO - 100 || lista.length === 1 || (tempo && Date.now() > ctl.fim)) break;
    }
    return lista;
  }
  // forca 0 erra de propósito; 1 olha pouco à frente e às vezes escolhe o segundo; 2 usa o tempo todo
  function escolhe(jogo, lances, forca, tempo = 600, rnd = Math.random) {
    const P = monta(jogo, lances), { G, e, vistas } = P, todos = G.lances(e); if (!todos.length) return null;
    let m;
    if (forca === 0) {
      const mata = x => { const f = G.fim(G.joga(e, x), null, jogo === 'mini'); return f && f.v === e.vez; };
      const calmos = todos.filter(x => !mata(x)), v = calmos.length ? calmos : todos, sorte = rnd();
      if (sorte < .55) m = v[Math.floor(rnd() * v.length)];
      else { const l = avaliaLances(jogo, e, vistas, 1, 0).filter(x => v.some(y => G.igual(y, G.guarda(x.m)))), j = l.length ? l : avaliaLances(jogo, e, vistas, 1, 0); m = (sorte < .85 ? j[Math.floor(j.length * (.5 + rnd() * .5))] : j[0]).m; }
    } else if (forca === 1) {
      const l = avaliaLances(jogo, e, vistas, 2, tempo), perto = l.filter(x => l[0].v - x.v <= 50);
      m = (rnd() < .12 && l[1] && l[0].v < GANHO - 100 ? l[1] : perto[Math.floor(rnd() * perto.length)]).m;
    } else m = avaliaLances(jogo, e, vistas, 9, tempo)[0].m;
    return G.guarda(m);
  }

  // ---------- lições ----------
  // pos: "wRa1 bBd3" (cor, peça, casa). Na dama: "w" pedra, "wD" dama. Tipos:
  //   pega: andar até as estrelas (e, com comer, pegar as peças paradas) em poucos lances, sem ser capturado
  //   lance: um lance que cumpre a meta    toca: tocar a casa    soma: conta com o valor das peças
  const EST = (pos, estrelas, fala, mais) => ({ tipo: 'pega', pos, estrelas: estrelas.split(' ').filter(Boolean), fala, ...mais });
  const LAN = (pos, meta, fala, mais) => ({ tipo: 'lance', pos, meta, fala, ...mais });
  const PARTES = {
    dama: [
      { id: 'andar', nome: 'Andar na diagonal', partes: [
        EST('wc1', 'f4', 'A pedra anda na diagonal, uma casa, para a frente. Leve até a estrela.'),
        EST('we1 bh8', 'b4 c7', 'Pegue as duas estrelas. Sempre para a frente!', { folga: 2 })] },
      { id: 'comer', nome: 'Comer pulando', partes: [
        LAN('wc3 bd4', 'come', 'Pule por cima da peça escura para comer.', { bom: 'Você pulou e comeu!' }),
        LAN('we3 bd4 bh8', 'come', 'Agora para o outro lado.', { bom: 'Comeu!' })] },
      { id: 'obrigatorio', nome: 'Comer é obrigatório', partes: [
        LAN('wa3 we3 wg1 bf4 bd8', 'come', 'Se dá para comer, você tem que comer. Ache qual pedra come.', { bom: 'Isso! Quem pode comer, come.' })] },
      { id: 'duas', nome: 'Comer duas seguidas', partes: [
        LAN('wb2 bc3 be5 bh8', 'come', 'Depois de comer, a pedra continua se puder. Coma as duas.', { bom: '1 + 1 = 2 peças de uma vez!' }),
        LAN('wg1 bf2 bd4 bb6 bh8', 'come', 'Agora são três. Pule, pule e pule.', { bom: '1 + 1 + 1 = 3 peças!' })] },
      { id: 'atras', nome: 'Comer para trás', partes: [
        LAN('wd4 bc3 bh8', 'come', 'A pedra anda só para a frente. Mas come para trás também!', { bom: 'Comeu para trás!' }),
        LAN('wc1 bd2 bf2 bh8', 'come', 'Um pulo para a frente e outro para trás. Ache o caminho.', { bom: 'Frente e volta: 1 + 1 = 2.' })] },
      { id: 'virar', nome: 'Virar dama', partes: [
        EST('wb6 bh4', 'd8', 'Chegando na última fileira, a pedra vira dama. Leve até a estrela.', { bom: 'Virou dama! Ela ganha uma coroa.' }),
        LAN('wb6 bc7 be7 bh4', 'come', 'Passando pela última fileira no meio do pulo, não vira dama. Coma as duas.', { bom: 'Passou e continuou: ainda é pedra.' })] },
      { id: 'voadora', nome: 'A dama anda longe', partes: [
        EST('wDa1', 'e5 b8', 'A dama anda quantas casas quiser na diagonal. Pegue as estrelas.'),
        LAN('wDa1 be5 bh2', 'come', 'Ela come de longe e escolhe onde parar. Coma a peça.', { bom: 'De longe! A dama é poderosa.' }),
        LAN('wDc1 be3 be7 bh4', 'come', 'Agora coma duas com a dama.', { bom: '1 + 1 = 2. Dama voadora!' })] },
      { id: 'maioria', nome: 'Lei da maioria', partes: [
        LAN('wc3 bb4 bd4 bf6 bh8', 'come', 'Há dois jeitos de comer. Vale o que come MAIS peças.', { bom: '2 é mais que 1. Essa é a lei da maioria.' }),
        LAN('wa3 wg1 bb4 bf2 bf4 bf6 bh8', 'come', 'Conte antes: qual caminho come mais?', { bom: 'Você contou certo!' })] },
      { id: 'ganhar', nome: 'Como ganha', partes: [
        LAN('wc3 bd4 bf6', 'vence', 'Ganha quem comer todas as peças. Termine o jogo!', { bom: 'Não sobrou peça escura. Vitória!' }),
        LAN('we3 wg5 bh6', 'vence', 'Também ganha quem deixa o outro sem lance. Prenda a peça escura.', { bom: 'Ela não pode andar. Vitória!' })] },
    ],
    xadrez: [
      { id: 'tabuleiro', nome: 'O tabuleiro', partes: [
        { tipo: 'toca', pos: '', casa: 'h1', fala: 'No canto da sua mão direita fica uma casa clara. Toque nela.', bom: 'Casa clara à direita. É assim que se arruma.' },
        { tipo: 'toca', pos: '', casa: 'e4', fala: 'Cada casa tem uma letra e um número. Toque na casa e4.', bom: 'Letra e, número 4. Achou!' },
        EST('wRa1', 'c1 c3', 'Leve a torre até c1 e depois até c3.')] },
      { id: 'torre', nome: 'Torre', partes: [
        EST('wRa1', 'a5 e5', 'A torre anda em linha reta: para cima, para baixo e para os lados.'),
        EST('wRa1 bBe4', 'a6 f6 f2', 'Pegue as estrelas. Não pare onde o bispo escuro alcança!')] },
      { id: 'bispo', nome: 'Bispo', partes: [
        EST('wBc1', 'e3 b6', 'O bispo anda só na diagonal. Ele nunca muda de cor de casa.'),
        EST('wBc1 bRh4', 'a3 d6 g3', 'Cuidado com a torre escura. Não pare na linha dela!')] },
      { id: 'dama', nome: 'Dama', partes: [
        EST('wQd1', 'd5 h5 e8', 'A dama anda como a torre e como o bispo juntos.'),
        EST('wQa1 bNd5', 'a8 h8 h2', 'Fuja das casas do cavalo escuro.')] },
      { id: 'rei', nome: 'Rei', partes: [
        EST('wKe1', 'e2 g4', 'O rei anda uma casa para qualquer lado.'),
        EST('wKa1 bRh3 bBa5', 'c2 f2', 'O rei nunca pode ir numa casa atacada. Pegue as estrelas.')] },
      { id: 'cavalo', nome: 'Cavalo', partes: [
        EST('wNb1', 'c3 e4', 'O cavalo anda em L: duas casas e uma para o lado. E pula por cima!'),
        EST('wPa2 wPb2 wPc2 wNb1', 'd2 e4 c5', 'Pule por cima dos seus peões e pegue as estrelas.'),
        EST('wNa1 bPd5', 'b3 d4 f5', 'Fuja das casas que o peão escuro ataca.')] },
      { id: 'peao', nome: 'Peão', partes: [
        EST('wPd2', 'd4', 'O peão anda para a frente. No primeiro lance pode andar duas casas.', { folga: 0 }),
        EST('wPc2 bNd3 bRe4', '', 'Para comer, o peão vai na diagonal. Coma as duas peças.', { comer: true, folga: 0, bom: '3 + 5 = 8 pontos!' }),
        EST('wPb2 bNc4', 'c6', 'Ande, coma e chegue na estrela.', { folga: 0 })] },
      { id: 'xeque', nome: 'Xeque', partes: [
        LAN('wRa1 wKh1 bKe8', 'xeque', 'Xeque é atacar o rei. Dê xeque com a torre.', { bom: 'Xeque! O rei tem que se proteger.' }),
        LAN('wBc1 wKh1 bKg7', 'xeque', 'Dê xeque com o bispo.', { bom: 'Xeque na diagonal!' }),
        LAN('wNb1 wKh1 bKd5', 'xeque', 'Dê xeque com o cavalo.', { bom: 'Xeque em L!' })] },
      { id: 'sair', nome: 'Sair do xeque', partes: [
        LAN('wKe1 bRe8 bKa8', 'legal', 'Seu rei está em xeque! Fuja com ele.', { bom: 'Fugiu do xeque.' }),
        LAN('wKg1 wPf2 wPg2 wPh2 wBc4 bRa1 bKe8', 'legal', 'O rei não tem para onde ir. Ponha alguém na frente.', { bom: 'O bispo entrou na frente. Protegido!' }),
        LAN('wKg1 wPf2 wPg2 wPh2 wRa1 bRe1 bKe8', 'legal', 'Outro jeito é comer quem ataca.', { bom: 'Comeu o atacante!' })] },
      { id: 'mate', nome: 'Xeque-mate', partes: [
        LAN('wRa1 wKg1 bKg8 bPf7 bPg7 bPh7', 'mate', 'Mate é um xeque sem saída. Dê mate em um lance.'),
        LAN('wRa7 wRb1 wKg2 bKh8', 'mate', 'As duas torres juntas. Ache o mate.'),
        LAN('wQa7 wKg6 bKh8', 'mate', 'A dama e o rei trabalham juntos. Ache o mate.'),
        LAN('wQh5 wBc4 wKe1 bKe8 bQd8 bBf8 bPd7 bPe7 bPf7 bRh8 bNg8', 'mate', 'A dama tem um amigo bispo. Onde é o mate?'),
        LAN('wNe5 wKg1 bKh8 bRg8 bPg7 bPh7', 'mate', 'O rei está preso entre os amigos. Ache o mate do cavalo.')] },
      { id: 'promocao', nome: 'Promoção', partes: [
        LAN('wPb7 wKe1 bKh6', 'promove', 'Peão que chega no fim vira outra peça. Avance!', { bom: 'O peão virou uma peça forte!' }),
        LAN('wPg7 wKe1 bRh8 bKa6', 'promoveComendo', 'Coma a torre e promova o peão.', { bom: 'Comeu e promoveu!' })] },
      { id: 'roque', nome: 'Roque', partes: [
        LAN('wKe1 wRa1 wRh1 bKe8', 'roque1', 'Roque: o rei pula duas casas para a torre. Faça o roque do lado curto.', { bom: 'Rei guardado e torre no jogo!' }),
        LAN('wKe1 wRa1 wRh1 bKe8', 'roque2', 'Agora o roque do lado longo.', { bom: 'Roque longo feito!' })] },
      { id: 'valor', nome: 'Quanto vale cada peça', valores: true, partes: [
        LAN('wRd4 wKa1 bNd7 bPg4 bKh8', 'maisvale', 'Olhe a tabela. Coma a peça que vale mais.', { bom: 'Cavalo vale 3. Peão vale só 1.' }),
        { tipo: 'soma', pos: 'wQa1 bRa5 bPe5', fala: 'Coma as duas peças e some os pontos.' },
        { tipo: 'soma', pos: 'wRa1 bNa4 bBe4 bPe2', fala: 'Coma as três peças e some.' },
        LAN('wQd1 wNc3 wKa1 bRd5 bPe6 bPh5 bBg8 bKh8', 'boatroca', 'Troca boa é ganhar mais do que perder. Qual peça vale a pena comer?', { bom: 'Troca boa!' })] },
    ],
  };
  const LICOES = PARTES;

  function posicao(jogo, pos) {
    const t = Array(64).fill(0);
    for (const p of pos.split(' ').filter(Boolean)) {
      const lado = p[0] === 'w' ? 1 : -1;
      if (jogo === 'dama') t[idx(p.slice(-2))] = lado * (p[1] === 'D' ? 2 : 1); else t[idx(p.slice(2))] = lado * LETRAS.indexOf(p[1]);
    }
    return jogo === 'dama' ? { t, vez: 1, quieto: 0 } : { t, vez: 1, roque: (t[4] === 6 ? (t[7] === 4 ? 1 : 0) | (t[0] === 4 ? 2 : 0) : 0), ep: -1, meio: 0 };
  }
  // Estado de uma parte "pega" ou "soma": quem falta pegar.
  const inicio = (jogo, p) => ({ e: posicao(jogo, p.pos), faltam: (p.estrelas || []).map(idx), usados: 0 });
  const acabou = (p, s) => !s.faltam.length && (!(p.comer || p.tipo === 'soma') || !s.e.t.some(v => v < 0));
  // Um lance das claras numa parte "pega": as escuras ficam paradas, mas pegam quem parar ao alcance delas.
  function anda(jogo, p, s, m) {
    const e = { ...REGRAS[jogo].joga(s.e, m), vez: 1 }; let pego = false;
    if (jogo === 'xadrez') pego = atacada(e.t, m.para, -1);
    const faltam = s.faltam.filter(x => !(m.caminho || [m.para]).includes(x));
    return { e, faltam, usados: s.usados + 1, pego };
  }
  function resolve(jogo, p) { // menor número de lances (busca em largura); null = não tem solução
    let fila = [inicio(jogo, p)]; const visto = new Set();
    for (let n = 1; n <= 12 && fila.length; n++) {
      const prox = [];
      for (const s of fila) for (const m of REGRAS[jogo].lances(s.e)) {
        const r = anda(jogo, p, s, m); if (r.pego) continue;
        if (acabou(p, r)) return n;
        const k = r.e.t.join('') + '|' + r.faltam.join(); if (!visto.has(k)) { visto.add(k); prox.push(r); }
      }
      fila = prox;
    }
    return null;
  }
  const limite = (jogo, p) => resolve(jogo, p) + (p.folga === undefined ? 1 : p.folga);
  const somaAlvo = p => posicao('xadrez', p.pos).t.reduce((a, v) => a + (v < 0 ? VALOR[-v] : 0), 0);
  // O lance cumpre a meta da parte?
  function cumpre(jogo, p, e, m) {
    const G = REGRAS[jogo], s = G.joga(e, m);
    switch (p.meta) {
      case 'come': return m.comidas.length > 0;
      case 'vence': return !G.lances(s).length;
      case 'legal': return true;
      case 'xeque': return emXeque(s);
      case 'mate': return emXeque(s) && !G.lances(s).length;
      case 'promove': return !!m.promo;
      case 'promoveComendo': return !!m.promo && m.come >= 0;
      case 'roque1': return m.roque === 1;
      case 'roque2': return m.roque === 2;
      case 'maisvale': return m.come >= 0 && VALOR[-e.t[m.come]] === Math.max(...G.lances(e).filter(x => x.come >= 0).map(x => VALOR[-e.t[x.come]]));
      case 'boatroca': return saldo(e, m) > 0;
    }
    return false;
  }
  // quanto se ganha comendo, contando que a peça pode ser comida de volta
  const saldo = (e, m) => m.come < 0 ? -1 : VALOR[-e.t[m.come]] - (Xadrez.lances(Xadrez.joga(e, m)).some(r => r.para === m.para) ? VALOR[e.t[m.de]] : 0);

  const REGRA = { Dama, Xadrez, atacada, emXeque, monta, escolhe, avaliaLances, LICOES, VALOR, idx, nome, posicao, inicio, anda, acabou, resolve, limite, cumpre, somaAlvo };
  if (typeof module !== 'undefined') { module.exports = REGRA; return; }
  if (typeof document === 'undefined') { raiz.onmessage = x => { const d = x.data; raiz.postMessage({ id: d.id, m: escolhe(d.jogo, d.lances, d.forca, d.tempo) }); }; return; }

  // ================= tela =================
  const SRC = document.currentScript && document.currentScript.src;

  // Peças próprias, silhuetas de tabuleiro (caixa 45x45).
  const BASE = 'M10 40v-3.500l3-2.500h19l3 2.500V40z';
  const FORMA = [null,
    `<path d="M16 34c0-6 4-8 4.500-13h-3v-3.500h2.700a6.800 6.800 0 1 1 4.600 0h2.700V21h-3c.5 5 4.500 7 4.500 13z"/>`,
    `<path d="M13 34c0-8 7-9 9-15l-6 4-4.500 1-2.500-4.500 6-6.500 2-5.500 4 3.500c10 0 15 8 14 23z"/><circle class="tb-olho" cx="17.500" cy="13.800" r="1.500"/><path class="tb-risco" d="M25 11c5 3 7 9 6 17"/>`,
    `<path d="M15 34c1-4 3-4 3-7-7-7-1-15 4.500-19 5.500 4 11.500 12 4.500 19 0 3 2 3 3 7z"/><circle cx="22.500" cy="5.500" r="2.800"/><path class="tb-risco" d="M22.500 14v9M18.500 18.500h8M18 27h9"/>`,
    `<path d="M13 34l1.500-3V18l-3-3V6h5v4h3.500V6h5v4h3.500V6h5v9l-3 3v13l1.500 3z"/><path class="tb-risco" d="M14.500 18h16M14.500 30.500h16"/>`,
    `<path d="M14 34l-6-22 8 9 1-13 5.500 12L28 8l1 13 8-9-6 22z"/><circle cx="7.500" cy="10.500" r="2.800"/><circle cx="17" cy="6.500" r="2.800"/><circle cx="28" cy="6.500" r="2.800"/><circle cx="37.500" cy="10.500" r="2.800"/><path class="tb-risco" d="M14 30q8.500-3 17 0"/>`,
    `<path d="M20.500 2h4v3.500H28v4h-3.500V14h-4V9.500H17v-4h3.500z"/><path d="M13 34C7 28 5 20 10 16c5-3.500 10-1 12.500 3 2.500-4 7.500-6.500 12.500-3 5 4 3 12-3 18z"/><path class="tb-risco" d="M13.500 29.500q9-3 18 0M22.500 19v9"/>`];
  const lado = v => v > 0 ? 'tb-claro' : 'tb-escuro';
  const svgXadrez = v => `<svg viewBox="0 0 45 45" class="tb-peca ${lado(v)}" aria-hidden="true">${FORMA[Math.abs(v)]}<path d="${BASE}"/></svg>`;
  const svgDama = v => `<svg viewBox="0 0 45 45" class="tb-peca tb-pedra ${lado(v)}" aria-hidden="true"><ellipse class="tb-lado" cx="22.500" cy="25" rx="18" ry="16.500"/><circle cx="22.500" cy="21.500" r="17.500"/><circle class="tb-anel" cx="22.500" cy="21.500" r="12"/>${Math.abs(v) === 2 ? '<path class="tb-coroa" d="M13.500 28l-2-13 6.500 5.500 4.500-9 4.500 9 6.500-5.500-2 13z"/>' : ''}</svg>`;
  const ESTRELA = '<svg viewBox="0 0 24 24" class="tb-estrela" aria-hidden="true"><path d="M12 1l3.200 7 7.800.9-5.800 5.200 1.600 7.700L12 18l-6.800 3.800 1.600-7.700L1 8.900 8.800 8z"/></svg>';
  const NOMES = ['', 'Peão', 'Cavalo', 'Bispo', 'Torre', 'Dama', 'Rei'];
  const NINJAS = [['Aprendiz', 'soma', 1, 'Erra bastante'], ['Esperto', 'linha', 2, 'Pensa um pouco'], ['Mestre', 'par', 3, 'Pensa muito']];
  const TITULO = { dama: 'Dama', xadrez: 'Xadrez', mini: 'Mini xadrez' };
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let worker, semWorker = false, pedidos = 0;
  function pensa(jogo, lances, forca, tempo) { // a resposta vem do Worker; sem ele, pensa aqui com menos tempo
    const id = ++pedidos;
    return new Promise(ok => {
      const aqui = () => setTimeout(() => ok(escolhe(jogo, lances, forca, Math.min(tempo, 250))), 60);
      try {
        if (semWorker || !SRC || !window.Worker) return aqui();
        if (!worker) worker = new Worker(SRC);
        const ouve = x => { if (x.data.id !== id) return; worker.removeEventListener('message', ouve); ok(x.data.m); };
        worker.addEventListener('message', ouve);
        worker.onerror = () => { semWorker = true; worker = null; aqui(); };
        worker.postMessage({ id, jogo, lances, forca, tempo });
      } catch (x) { semWorker = true; aqui(); }
    });
  }

  function abre(palco, api, qual) {
    const S = api.som, D = api.dados, jogo = qual === 'dama' ? 'dama' : 'xadrez';
    D.feitas = D.feitas || {}; D.vitorias = D.vitorias || {}; D.partida = D.partida || {};
    const feitas = D.feitas[jogo] = D.feitas[jogo] || {};
    const trilha = LICOES[jogo];
    let vivo = 0; // muda a cada tela: resposta atrasada de uma tela antiga não mexe na nova
    const raizTb = document.createElement('div'); raizTb.className = 'tb tb-' + jogo; palco.innerHTML = ''; palco.append(raizTb);
    const $ = q => raizTb.querySelector(q), $$ = q => [...raizTb.querySelectorAll(q)];
    const existe = v => v === vivo && raizTb.isConnected;
    const depois = (ms, f) => { const v = vivo; setTimeout(() => { if (existe(v)) f(); }, ms); };
    api.volta = () => { if (!raizTb.isConnected || raizTb.dataset.tela === 'menu') return false; menu(); return true; };
    const tela = (nomeTela, titulo, html) => { vivo++; raizTb.dataset.tela = nomeTela; raizTb.innerHTML = html; api.titulo(titulo); };
    const desenha = v => jogo === 'dama' ? svgDama(v) : svgXadrez(v);

    // ---------- menu: trilha de lições e a partida ----------
    function menu() {
      const n = trilha.filter(l => feitas[l.id]).length, amostra = jogo === 'dama' ? 1 : 2;
      const jogar = (j, t, s) => `<button type="button" class="tb-jogar" data-jogar="${j}">${j === 'mini' ? svgXadrez(1) : desenha(amostra)}<span><b>${t}</b><small>${D.partida[j] ? 'Partida esperando você' : s}</small></span></button>`;
      tela('menu', TITULO[jogo], `<div class="tb-rolo">
        <div class="tb-jogos">${jogar(jogo, 'Jogar com o ninja', 'Partida completa')}${jogo === 'xadrez' ? jogar('mini', 'Mini xadrez', 'Só reis e peões') : ''}</div>
        <h2>Lições <em>${n} de ${trilha.length}</em></h2>
        <ol class="tb-trilha">${trilha.map((l, i) => { const ok = feitas[l.id], aberta = ok || i === 0 || feitas[trilha[i - 1].id];
          return `<li><button type="button" class="tb-licao${ok ? ' tb-ok' : ''}${aberta && !ok ? ' tb-vez' : ''}" data-i="${i}" ${aberta ? '' : 'aria-disabled="true"'}><i>${aberta ? i + 1 : api.ico('cadeado')}</i><b>${l.nome}</b>${ok ? api.ico('estrela') : ''}</button></li>`; }).join('')}</ol></div>`);
      $$('.tb-licao').forEach(b => b.onclick = () => { if (b.getAttribute('aria-disabled')) { S.nega(); return; } S.toque(); licao(+b.dataset.i, 0, false); });
      $$('[data-jogar]').forEach(b => b.onclick = () => { S.toque(); preparo(b.dataset.jogar); });
      const vez = $('.tb-vez'); if (vez && n > 2) vez.scrollIntoView({ block: 'nearest' });
    }

    // ---------- o tabuleiro na tela ----------
    function tabuleiro(onde) {
      let h = '';
      for (let r = 7; r >= 0; r--) for (let c = 0; c < 8; c++) {
        const s = r * 8 + c;
        h += `<button type="button" class="tb-casa ${(r + c) % 2 ? 'tb-clara' : 'tb-preta'}" data-s="${s}" aria-label="${nome(s)}">${c === 0 ? `<u class="tb-num">${r + 1}</u>` : ''}${r === 0 ? `<u class="tb-let">${COL[c]}</u>` : ''}</button>`;
      }
      onde.innerHTML = `<div class="tb-grade">${h}</div>`;
      const grade = onde.firstChild, casas = []; for (const b of grade.children) casas[+b.dataset.s] = b;
      const B = { grade, casas, toca: null,
        pinta(t, estrelas = []) {
          casas.forEach((b, s) => {
            const v = t[s], chave = v + (estrelas.includes(s) ? '*' : '');
            if (b.dataset.c === chave) return;
            b.dataset.c = chave; b.querySelectorAll('svg').forEach(x => x.remove());
            if (estrelas.includes(s)) b.insertAdjacentHTML('beforeend', ESTRELA);
            if (v) b.insertAdjacentHTML('beforeend', desenha(v));
            b.setAttribute('aria-label', nome(s) + (v ? ` ${jogo === 'dama' ? (Math.abs(v) === 2 ? 'dama' : 'pedra') : NOMES[Math.abs(v)]} ${v > 0 ? 'clara' : 'escura'}` : ''));
          });
        },
        marca(classe, lista) { casas.forEach((b, s) => b.classList.toggle(classe, lista.includes(s))); },
        limpa() { ['tb-sel', 'tb-pode', 'tb-come', 'tb-dica', 'tb-comida'].forEach(c => B.marca(c, [])); },
        desliza(de, para) { // a peça sai da casa antiga e chega na nova
          const p = casas[para].querySelector('.tb-peca'); if (!p || calmo()) return;
          const a = casas[de].getBoundingClientRect(), z = casas[para].getBoundingClientRect();
          p.animate([{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px)` }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
        },
        treme(s) { const p = casas[s].querySelector('.tb-peca'); if (p && !calmo()) p.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 220 }); },
      };
      // toque em duas casas; arrastar a peça vale o mesmo
      let arrasto = null, ignora = false;
      grade.onclick = x => { const b = x.target.closest('.tb-casa'); if (b && !ignora && B.toca) B.toca(+b.dataset.s); ignora = false; };
      grade.onpointerdown = x => { const b = x.target.closest('.tb-casa'), p = b && b.querySelector('.tb-peca'); ignora = false; arrasto = p ? { s: +b.dataset.s, p, x: x.clientX, y: x.clientY, foi: false } : null; };
      grade.onpointermove = x => {
        if (!arrasto) return; const dx = x.clientX - arrasto.x, dy = x.clientY - arrasto.y;
        if (!arrasto.foi) { if (Math.hypot(dx, dy) < 10) return; arrasto.foi = true; arrasto.p.classList.add('tb-voa'); try { grade.setPointerCapture(x.pointerId); } catch (e) {} if (B.pega) B.pega(arrasto.s); }
        arrasto.p.style.transform = `translate(${dx}px,${dy}px) scale(1.15)`;
      };
      const larga = x => {
        const a = arrasto; arrasto = null; if (!a || !a.foi) return;
        a.p.style.transform = ''; a.p.classList.remove('tb-voa'); ignora = true;
        const alvo = document.elementFromPoint(x.clientX, x.clientY), b = alvo && alvo.closest('.tb-casa');
        if (x.type === 'pointerup' && b && grade.contains(b) && +b.dataset.s !== a.s && B.toca) B.toca(+b.dataset.s);
        setTimeout(() => { ignora = false; }, 0);
      };
      grade.onpointerup = larga; grade.onpointercancel = larga;
      return B;
    }

    // Escolha e movimento: toca a peça, depois a casa. Na captura em sequência, um pulo de cada vez.
    function mexedor(B, opc) { // opc: estado(), lances(e), joga(m), recusa(motivo, s), meu(v)
      let sel = null, passos = [];
      const caminhos = () => opc.lances().filter(m => m.de === sel && passos.every((p, i) => (m.caminho || [m.de, m.para])[i + 1] === p));
      const proximo = m => (m.caminho || [m.de, m.para])[passos.length + 1];
      function mostra() {
        B.limpa(); const e = opc.estado();
        if (!passos.length) B.pinta(e.t, opc.estrelas ? opc.estrelas() : []);
        if (sel === null) return;
        const l = caminhos(), alvos = l.map(proximo);
        B.marca('tb-sel', [passos.length ? passos[passos.length - 1] : sel]);
        B.marca('tb-pode', alvos.filter(s => !e.t[s] || s === sel));
        B.marca('tb-come', [...alvos.filter(s => e.t[s] && s !== sel), ...l.flatMap(m => m.comidas ? [m.comidas[passos.length]] : m.come >= 0 ? [m.come] : [])]);
        if (passos.length) B.marca('tb-comida', l[0].comidas.slice(0, passos.length));
      }
      function escolhe(s) { sel = s; passos = []; S.toque(); mostra(); }
      B.pega = s => { if (opc.travado() || passos.length) return; if (opc.meu(opc.estado().t[s]) && sel !== s && opc.lances().some(m => m.de === s)) escolhe(s); };
      B.toca = s => {
        if (opc.travado()) return;
        const e = opc.estado();
        if (sel !== null) {
          const l = caminhos().filter(m => proximo(m) === s);
          if (l.length) {
            const m = l[0], total = m.caminho ? m.caminho.length - 1 : 1;
            if (passos.length + 1 < total) { // ainda tem pulo: mostra a peça no meio do caminho
              const de = passos.length ? passos[passos.length - 1] : sel, t = e.t.slice(); for (const p of [sel, ...passos]) t[p] = 0; t[s] = e.t[sel];
              passos.push(s); B.pinta(t); mostra(); B.desliza(de, s); S.solta(); opc.recado('Continue: ainda dá para comer.'); return;
            }
            const de = passos.length ? passos[passos.length - 1] : sel; sel = null; passos = []; B.limpa();
            return opc.joga(l, de);
          }
          if (passos.length) { B.treme(passos[passos.length - 1]); S.nega(); return; }
        }
        if (opc.meu(e.t[s])) {
          if (opc.lances().some(m => m.de === s)) return escolhe(s);
          sel = null; mostra(); B.treme(s); S.nega(); opc.recusa(s); return;
        }
        if (sel !== null) { S.nega(); opc.recusa(sel, s); }
      };
      return { mostra, zera() { sel = null; passos = []; B.limpa(); } };
    }
    // por que esse toque não vale (frase curta)
    function motivo(e, s, para) {
      if (jogo === 'dama') {
        const comem = Dama.capturas(e), legais = Dama.lances(e);
        if (comem.length) {
          const meus = comem.filter(m => m.de === s);
          if (meus.length && !legais.some(m => m.de === s)) return `Por aí come ${meus[0].comidas.length}. Por outro caminho come ${legais[0].comidas.length}.`;
          const menor = meus.find(m => para !== undefined && m.caminho[1] === para);
          if (menor && menor.comidas.length < legais[0].comidas.length) return `Por aí come ${menor.comidas.length}. Por outro caminho come ${legais[0].comidas.length}.`;
          if (!meus.length) return 'Tem peça para comer! Comer é obrigatório.';
          return 'Essa come pulando. Toque na casa acesa.';
        }
        return para === undefined ? 'Essa pedra está presa. Escolha outra.' : Math.abs(e.t[s]) > 1 ? 'A dama anda só na diagonal.' : 'A pedra anda uma casa para a frente, na diagonal.';
      }
      const piece = Math.abs(e.t[s]);
      if (emXeque(e)) return 'Seu rei está em xeque. Proteja o rei!';
      if (para === undefined) return 'Essa peça não pode andar agora.';
      if (piece === 6 && atacada(e.t.map((v, i) => i === s ? 0 : v), para, -e.vez)) return 'O rei não pode ir aí: essa casa está atacada.';
      return ['', 'O peão anda reto e come na diagonal.', 'O cavalo anda em L.', 'O bispo anda só na diagonal.', 'A torre anda só em linha reta.', 'A dama anda em linha reta ou diagonal.', 'O rei anda uma casa só.'][piece];
    }

    // promoção: escolhe a peça
    function escolhePeca(lista, fim) {
      const c = document.createElement('div'); c.className = 'tb-escolha';
      c.innerHTML = `<div><p>O peão chegou! Vire:</p><div>${lista.map((m, i) => `<button type="button" data-i="${i}">${svgXadrez(m.promo)}<span>${NOMES[m.promo]} ${VALOR[m.promo]}</span></button>`).join('')}</div></div>`;
      raizTb.append(c); c.onclick = x => { const b = x.target.closest('button'); if (b) { c.remove(); fim(lista[+b.dataset.i]); } };
    }

    // ---------- lição ----------
    function licao(i, k, errou) {
      const L = trilha[i], p = L.partes[k], xad = jogo === 'xadrez';
      tela('licao', `Lição ${i + 1}`, `<div class="tb-cima"><div class="tb-fala">${api.lumi('soma', 1)}<p><b>${L.nome}</b>${p.fala}</p></div></div>
        <div class="tb-mesa"></div>
        <div class="tb-baixo">${L.valores ? `<div class="tb-valores">${[1, 2, 3, 4, 5].map(v => `<span>${svgXadrez(v)}<b>${VALOR[v]}</b></span>`).join('')}</div>` : ''}
          <p class="tb-conta" hidden></p><p class="tb-recado" role="status"></p><div class="tb-acoes"><span class="tb-passo">Parte ${k + 1} de ${L.partes.length}</span><button type="button" class="botao vidro tb-mini" id="tb-recomeca">Recomeçar</button></div></div>`);
      const B = tabuleiro($('.tb-mesa'));
      const recado = (t, c) => { const r = $('.tb-recado'); r.textContent = t; r.className = 'tb-recado ' + (c || ''); };
      const conta = t => { const c = $('.tb-conta'); c.hidden = !t; c.innerHTML = t; };
      let s = inicio(jogo, p), preso = false, comidos = [];
      const max = p.tipo === 'pega' ? limite(jogo, p) : 0;
      const placar = () => { if (p.tipo === 'pega') $('.tb-passo').textContent = `Lances ${s.usados} de ${max}`; };
      $('#tb-recomeca').onclick = () => { S.toque(); licao(i, k, errou); };
      const tropeco = t => { errou = true; S.nega(); recado(t, 'tb-ruim'); };

      function venceu(texto) {
        preso = true; S.vitoria(); B.limpa(); $('.tb-valores')?.remove(); recado(texto || p.bom || 'Muito bem!', 'tb-bom');
        const acoes = $('.tb-acoes'), ultima = k + 1 === L.partes.length;
        let ganhou = 0;
        if (ultima && !feitas[L.id]) { ganhou = errou ? 3 : 5; feitas[L.id] = 1; api.salva(); }
        if (ultima) recado(`${texto || p.bom || 'Muito bem!'} Lição feita!${ganhou ? ` +${ganhou} cristais` : ''}`, 'tb-bom');
        acoes.innerHTML = `<button type="button" class="botao tb-segue">${ultima ? (i + 1 < trilha.length ? 'Próxima lição' : 'Jogar com o ninja') : 'Continuar'} ${api.ico('segue')}</button>`;
        const b = acoes.firstChild; b.onclick = () => { S.toque(); if (!ultima) licao(i, k + 1, errou); else if (i + 1 < trilha.length) licao(i + 1, 0, false); else preparo(jogo); };
        if (ganhou) api.premia(ganhou, b);
      }

      // tocar uma casa
      if (p.tipo === 'toca') {
        B.pinta(s.e.t);
        B.toca = q => {
          if (preso) return;
          if (q === idx(p.casa)) { B.marca('tb-sel', [q]); venceu(); } else { B.marca('tb-dica', [q]); tropeco(`Essa é a casa ${nome(q)}. Procure ${p.casa === 'h1' ? 'o canto de baixo, à direita' : p.casa}.`); }
        };
        return;
      }
      // conta final do valor das peças
      function pergunta() {
        preso = true; B.limpa(); $('.tb-valores')?.remove(); const certo = somaAlvo(p), expr = comidos.join(' + ');
        const ops = [certo - 1, certo, certo + 2].sort(() => Math.random() - .5);
        conta(`${expr} = ?`); recado('Quantos pontos você pegou?');
        let vezes = 0; const acoes = $('.tb-acoes'); acoes.innerHTML = ops.map(v => `<button type="button" class="botao vidro tb-num-b" data-v="${v}">${v}</button>`).join('');
        acoes.onclick = x => {
          const b = x.target.closest('[data-v]'); if (!b) return; const v = +b.dataset.v;
          if (v === certo) { acoes.onclick = null; conta(`${expr} = ${certo}`); venceu(`Isso! ${certo} pontos.`); }
          else { b.disabled = true; api.errou({ q: expr, v, certo }); tropeco(`${v} não. Conte as bolinhas.`); conta(comidos.map(n => `<span class="tb-bolas">${'<i></i>'.repeat(n)}</span>`).join(' + ')); if (++vezes > 1) { acoes.onclick = null; conta(`${expr} = ${certo}`); recado('A soma era essa. Pegue as peças de novo.'); acoes.innerHTML = '<button type="button" class="botao" id="tb-denovo">De novo</button>'; $('#tb-denovo').onclick = () => { S.toque(); licao(i, k, true); }; } }
        };
      }

      const livre = p.tipo === 'pega' || p.tipo === 'soma';
      const M = mexedor(B, {
        estado: () => s.e, lances: () => REGRAS[jogo].lances(s.e), estrelas: () => s.faltam, travado: () => preso,
        meu: v => v > 0, recado,
        recusa: (de, para) => {
          const t = motivo(s.e, de, para);
          // tocar onde a peça não vai não custa o bônus; escolher mal na dama (há o que comer) custa
          if (jogo === 'dama' && Dama.capturas(s.e).length) tropeco(t); else recado(t, 'tb-ruim');
        },
        joga(opcoes, de) {
          const feito = m => {
            const antes = s.e, come = m.come >= 0 ? -antes.t[m.come] : 0;
            if (livre) {
              const r = anda(jogo, p, s, m);
              B.pinta(r.e.t, r.faltam); B.desliza(de, m.para); come || m.comidas && m.comidas.length ? S.impacto(1) : S.solta();
              if (r.faltam.length < s.faltam.length) S.cristal(2);
              if (come) comidos.push(VALOR[come]);
              s = r; placar(); recado('');
              if (p.tipo === 'soma') conta(comidos.join(' + '));
              if (r.pego) { preso = true; B.marca('tb-dica', [m.para]); tropeco('Aí te pegam! Vamos de novo.'); return depois(1400, () => licao(i, k, true)); }
              if (acabou(p, r)) return p.tipo === 'soma' ? pergunta() : venceu();
              if (p.tipo === 'pega' && s.usados >= max) { preso = true; const falta = r.faltam.length + (p.comer ? r.e.t.filter(v => v < 0).length : 0); tropeco(`Acabaram os lances. Faltou ${falta}.`); depois(1600, () => licao(i, k, true)); }
              return;
            }
            const certo = cumpre(jogo, p, antes, m), depoisE = REGRAS[jogo].joga(antes, m);
            preso = true; B.pinta(depoisE.t); B.desliza(de, m.para); m.come >= 0 || (m.comidas && m.comidas.length) ? S.impacto(2) : S.solta();
            if (certo) {
              if (xad && emXeque(depoisE)) B.marca('tb-xeque', [reiDe(depoisE.t, -1)]);
              if (p.meta === 'maisvale') conta(`Você ganhou ${VALOR[come]}`);
              if (p.meta === 'boatroca') conta(`${VALOR[come]} − 3 = ${VALOR[come] - 3}`);
              return venceu(p.meta === 'mate' ? 'Xeque-mate! O rei não tem saída.' : null);
            }
            // lance errado: mostra a resposta do adversário e volta
            let porque = 'Ainda não é esse. Tente de novo.', resposta = null;
            const respostas = xad ? Xadrez.lances(depoisE) : [];
            if (p.meta === 'mate') {
              if (!emXeque(depoisE)) porque = respostas.length ? 'Não deu xeque. Ataque o rei!' : 'O rei ficou sem lance, mas não está em xeque. É empate.';
              else { resposta = respostas.find(r => Math.abs(depoisE.t[r.de]) === 6 && r.come < 0) || respostas[0]; porque = resposta.come >= 0 ? 'Ainda não é mate: podem comer a sua peça.' : Math.abs(depoisE.t[resposta.de]) === 6 ? 'Ainda não é mate: o rei foge.' : 'Ainda não é mate: entram na frente.'; }
            } else if (p.meta === 'xeque') porque = 'Isso não atacou o rei.';
            else if (p.meta === 'maisvale') porque = come ? `${NOMES[come]} vale ${VALOR[come]}. Tem peça que vale mais.` : 'Coma uma peça escura.';
            else if (p.meta === 'boatroca') {
              if (!come) porque = 'Coma uma peça escura.';
              else { const meu = VALOR[antes.t[m.de]]; resposta = respostas.find(r => r.para === m.para); porque = resposta ? `Ganha ${VALOR[come]} e perde ${meu}. Não vale!` : `Ganha só ${VALOR[come]}. Dá para ganhar mais.`; }
            } else if (p.meta === 'vence') porque = 'O outro ainda pode jogar. Pense de novo.';
            else if (p.meta.startsWith('roque')) porque = 'Toque no rei e pule duas casas.';
            errou = true; recado(porque, 'tb-ruim');
            depois(600, () => {
              if (resposta) { B.pinta(Xadrez.joga(depoisE, resposta).t); B.desliza(resposta.de, resposta.para); }
              else S.nega();
              depois(resposta ? 1300 : 700, () => { preso = false; M.mostra(); });
            });
          };
          if (opcoes.length > 1 && opcoes[0].promo) escolhePeca(opcoes, feito); else feito(opcoes[0]);
        },
      });
      M.mostra(); placar();
      if (xad && p.tipo === 'lance' && emXeque(s.e)) B.marca('tb-xeque', [reiDe(s.e.t, 1)]);
    }

    // ---------- partida ----------
    function preparo(j) {
      const g = D.partida[j], v = D.vitorias[j] || [0, 0, 0];
      tela('preparo', TITULO[j], `<div class="tb-rolo tb-preparo">
        ${g ? `<button type="button" class="botao" id="tb-continua">Continuar a partida ${api.ico('segue')}</button>` : ''}
        ${j === 'mini' ? '<p class="tb-regra">Leve um peão até o outro lado para vencer. Xeque-mate também vale.</p>' : ''}
        <h2>Contra quem?</h2>
        ${NINJAS.map(([n, id, f, d], i) => `<button type="button" class="tb-jogar" data-f="${i}">${api.lumi(id, f)}<span><b>Ninja ${n}</b><small>${d}. Vitórias: ${v[i] || 0}</small></span></button>`).join('')}
        <button type="button" class="botao vidro" id="tb-dois">Duas pessoas neste celular</button></div>`);
      const nova = (modo, forca) => { S.toque(); D.partida[j] = { modo, forca, lances: [], dica: 0 }; api.salva(); partida(j); };
      $$('[data-f]').forEach(b => b.onclick = () => nova(1, +b.dataset.f));
      $('#tb-dois').onclick = () => nova(2, 0);
      if (g) $('#tb-continua').onclick = () => { S.toque(); partida(j); };
    }

    function partida(j) {
      const g = D.partida[j], dois = g.modo === 2, ninja = NINJAS[g.forca], xad = j !== 'dama';
      let P = monta(j, g.lances), ocupado = false, fim = null;
      tela('partida', TITULO[j], `<div class="tb-cima"><div class="tb-fala">${dois ? desenha(xad ? 2 : 1) : api.lumi(ninja[1], ninja[2])}<p class="tb-recado" role="status"></p></div><p class="tb-pontos"></p></div>
        <div class="tb-mesa"></div>
        <div class="tb-baixo"><div class="tb-acoes"><button type="button" class="botao vidro tb-mini" id="tb-desfaz">Desfazer</button><button type="button" class="botao vidro tb-mini" id="tb-dica">Dica</button><button type="button" class="botao vidro tb-mini" id="tb-nova">Nova</button></div></div>`);
      const B = tabuleiro($('.tb-mesa'));
      const recado = (t, c) => { const r = $('.tb-recado'); r.textContent = t; r.className = 'tb-recado ' + (c || ''); };
      const meuLado = () => dois ? P.e.vez : 1;
      // quanto cada lado já comeu, escrito como soma
      function pontos() {
        const soma = lado => {
          const v = [];
          P.feitos.forEach((m, i) => { const e = P.estados[i]; if (e.vez !== lado) return; if (xad) { if (m.come >= 0) v.push(VALOR[Math.abs(e.t[m.come])]); } else m.comidas.forEach(() => v.push(1)); });
          const t = v.reduce((a, b) => a + b, 0); return v.length > 5 ? String(t) : v.length > 1 ? `${v.join(' + ')} = ${t}` : String(t);
        };
        $('.tb-pontos').innerHTML = `<span>${dois ? 'Claras' : 'Você'}: <b>${soma(1)}</b></span><span>${dois ? 'Escuras' : 'Ninja'}: <b>${soma(-1)}</b></span>`;
      }
      function estado(aviso) {
        B.pinta(P.e.t); B.marca('tb-ultimo', P.ultimo ? [P.ultimo.de, P.ultimo.para] : []);
        B.marca('tb-xeque', xad && emXeque(P.e) ? [reiDe(P.e.t, P.e.vez)] : []);
        pontos();
        fim = P.G.fim(P.e, P.vistas, j === 'mini');
        $('#tb-desfaz').disabled = !g.lances.length || ocupado; $('#tb-dica').disabled = ocupado || !!fim;
        if (fim) return acabouPartida();
        let t = dois ? `Vez das ${P.e.vez > 0 ? 'claras' : 'escuras'}.` : P.e.vez > 0 ? 'Sua vez.' : `O ninja está pensando...`;
        if (xad && emXeque(P.e)) t = 'Xeque! ' + (dois || P.e.vez > 0 ? 'Proteja o rei.' : 'Você atacou o rei.');
        else if (j === 'dama' && (dois || P.e.vez > 0) && P.G.lances(P.e)[0].comidas.length) t += ' Tem que comer!';
        recado(aviso ? aviso + ' ' + t : t);
      }
      function acabouPartida() {
        B.limpa(); const ganhei = !dois && fim.v === 1;
        const t = fim.v === 0 ? `Empate. ${fim.motivo}` : dois ? `${fim.v > 0 ? 'Claras' : 'Escuras'} vencem! ${fim.motivo}` : ganhei ? `Você venceu! ${fim.motivo}` : `O ninja venceu desta vez. ${fim.motivo} Quer voltar um lance?`;
        recado(t, ganhei ? 'tb-bom' : '');
        if (ganhei && !g.pago) {
          g.pago = 1; const v = D.vitorias[j] = D.vitorias[j] || [0, 0, 0]; v[g.forca]++;
          const n = Math.ceil([5, 8, 12][g.forca] / (g.dica ? 2 : 1)); S.vitoria(); api.premia(n, $('.tb-mesa')); recado(`${t} +${n} cristais.`, 'tb-bom'); api.salva();
        } else if (fim.v && !dois && !ganhei) S.derrota(); else if (dois && fim.v) S.vitoria();
        if (dois || ganhei || fim.v === 0) { D.partida[j] = null; api.salva(); $('#tb-desfaz').disabled = true; }
      }
      function faz(m, de) {
        const come = xad ? (m.come >= 0 ? 1 : 0) : m.comidas.length, era = P.e;
        g.lances.push(P.G.guarda(m)); P = monta(j, g.lances); api.salva();
        M.zera(); estado(m.ep ? 'Comida de passagem: o peão comeu o vizinho que andou duas casas.' : m.roque ? 'Roque!' : (xad ? m.promo : m.vira) ? (xad ? 'Promoção!' : 'Virou dama!') : '');
        B.desliza(de === undefined ? m.de : de, m.para);
        come ? S.impacto(Math.min(come, 4)) : S.solta(); if (m.vira || m.promo) S.poder();
        if (xad && !fim && emXeque(P.e)) S.rebate();
        if (!fim && !dois && era.vez > 0) vezDoNinja();
      }
      function vezDoNinja() {
        ocupado = true; $('#tb-desfaz').disabled = false; $('#tb-dica').disabled = true;
        const v = vivo, n = g.lances.length, desde = Date.now();
        pensa(j, g.lances.slice(), g.forca, 600).then(guardado => setTimeout(() => {
          if (!existe(v) || g.lances.length !== n || !guardado) return;
          const m = P.G.lances(P.e).find(x => P.G.igual(x, guardado)); if (!m) return;
          ocupado = false;
          if (m.caminho && m.caminho.length > 2 && !calmo()) { ocupado = true; let k = 0; const t = P.e.t.slice(); const pulo = () => { if (!existe(v) || g.lances.length !== n) return; if (k < m.caminho.length - 2) { const a = m.caminho[k], b = m.caminho[++k]; t[b] = t[a]; t[a] = 0; B.pinta(t); B.desliza(a, b); S.solta(); setTimeout(pulo, 420); } else { ocupado = false; faz(m, m.caminho[k]); } }; return pulo(); }
          faz(m);
        }, Math.max(0, (calmo() ? 150 : 500) - (Date.now() - desde))));
      }
      const M = mexedor(B, {
        estado: () => P.e, lances: () => P.G.lances(P.e), travado: () => ocupado || !!fim || (!dois && P.e.vez < 0),
        meu: v => v * meuLado() > 0, recado,
        recusa: (de, para) => recado(motivo(P.e, de, para), 'tb-ruim'),
        joga: (opcoes, de) => { if (opcoes.length > 1 && opcoes[0].promo) escolhePeca(opcoes, m => faz(m, de)); else faz(opcoes[0], de); },
      });
      $('#tb-desfaz').onclick = () => {
        if (!g.lances.length) return; S.toque();
        g.lances.pop(); P = monta(j, g.lances);
        if (!dois) while (g.lances.length && P.e.vez < 0) { g.lances.pop(); P = monta(j, g.lances); }
        vivo++; ocupado = false; api.salva(); M.zera(); estado('Voltou.');
        if (!dois && !fim && P.e.vez < 0) vezDoNinja();
      };
      $('#tb-dica').onclick = () => {
        if (ocupado || fim) return; S.toque(); M.zera(); estado(); g.dica = 1; api.salva();
        const v = vivo, n = g.lances.length; $('#tb-dica').disabled = true; recado('Pensando numa dica...');
        pensa(j, g.lances.slice(), 2, 450).then(d => {
          if (!existe(v) || g.lances.length !== n || !d) return;
          $('#tb-dica').disabled = false;
          const m = P.G.lances(P.e).find(x => P.G.igual(x, d)); if (!m) return;
          B.marca('tb-dica', [m.de, ...(m.caminho ? m.caminho.slice(1) : [m.para])]); recado('Que tal essa? Olhe as casas piscando.');
        });
      };
      let certeza = 0;
      $('#tb-nova').onclick = x => { // dois toques, para não perder a partida sem querer
        S.toque(); if (!fim && g.lances.length && !certeza) { certeza = 1; x.currentTarget.textContent = 'Apagar?'; const b = x.currentTarget; depois(2500, () => { certeza = 0; b.textContent = 'Nova'; }); return; }
        D.partida[j] = null; api.salva(); preparo(j);
      };
      estado();
      if (!fim && !dois && P.e.vez < 0) vezDoNinja();
    }

    menu();
  }

  window.Tabuleiro = { abre };
})(typeof self !== 'undefined' ? self : this);
