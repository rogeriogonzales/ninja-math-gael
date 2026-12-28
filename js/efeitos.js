// Luz, faísca e impacto numa tela por cima do jogo. Só anima enquanto há partícula viva.
(function () {
  const tela = document.getElementById('luzes'), c = tela.getContext('2d'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, viva = false, antes = 0; const P = [], A = [];
  const mede = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = Math.max(innerHeight, document.body.clientHeight); tela.width = W * d; tela.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
  addEventListener('resize', mede); mede();
  const centro = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; };
  const acorda = () => { if (!viva) { viva = true; antes = performance.now(); requestAnimationFrame(quadro); } };
  const solta = o => { if (P.length < 520) P.push({ vx: 0, vy: 0, g: 0, atrito: .97, r: 3, vida: .6, t: 0, cor: '#fff', ...o }); acorda(); };

  function quadro(agora) {
    const dt = Math.max(0, Math.min(.1, (agora - antes) / 1000)); // o 1º quadro pode vir com hora anterior antes = agora;
    c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    for (let i = A.length; i--;) if (A[i](dt) === false) A.splice(i, 1);
    for (let i = P.length; i--;) {
      const p = P[i]; p.t += dt; if (p.t >= p.vida) { P.splice(i, 1); continue; }
      p.vx *= p.atrito; p.vy = p.vy * p.atrito + p.g * dt; const x0 = p.x, y0 = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
      const k = 1 - p.t / p.vida; c.globalAlpha = k; c.strokeStyle = c.fillStyle = p.cor;
      if (p.risco) { c.lineWidth = p.r * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 - p.vx * .025, y0 - p.vy * .025); c.lineTo(p.x, p.y); c.stroke(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.r * k, 0, 7); c.fill(); c.globalAlpha = k * .22; c.beginPath(); c.arc(p.x, p.y, p.r * k * 3, 0, 7); c.fill(); }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (P.length || A.length) requestAnimationFrame(quadro); else { viva = false; c.clearRect(0, 0, W, H); }
  }
  const sorteia = cores => cores[Math.floor(Math.random() * cores.length)];

  const Fx = { mede,
    calmo, centro,
    limpa() { P.length = A.length = 0; document.querySelectorAll('.salto').forEach(e => e.remove()); },
    explode(x, y, cores, n = 30, forca = 420) {
      for (let i = 0; i < (calmo ? 8 : n); i++) { const a = Math.random() * 6.283, v = forca * (.25 + Math.random()); solta({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 5, vida: .35 + Math.random() * .55, cor: sorteia(cores), risco: i % 2, atrito: .93, g: 260 }); }
    },
    anel(x, y, cor, ate = 170, dur = .45) { if (A.length > 12) return; let t = 0; A.push(dt => { t += dt; const k = t / dur; if (k >= 1) return false; c.globalAlpha = 1 - k; c.strokeStyle = cor; c.lineWidth = 14 * (1 - k); c.beginPath(); c.arc(x, y, ate * (1 - (1 - k) ** 3), 0, 7); c.stroke(); }); acorda(); },
    // Energia convergindo para um ponto, antes do golpe.
    suga(x, y, cores, n = 26, raio = 110) { for (let i = 0; i < (calmo ? 6 : n); i++) { const a = Math.random() * 6.283, d = raio * (.6 + Math.random() * .6), vida = .22 + Math.random() * .16; solta({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d / vida, vy: -Math.sin(a) * d / vida, atrito: 1, r: 4, vida, cor: sorteia(cores) }); } },
    // n projéteis de luz em curva; resolve quando o último chega.
    tiro(de, para, cores, n = 3, dur = .34) {
      return new Promise(fim => {
        let vivos = n;
        for (let i = 0; i < n; i++) {
          let t = -i * .07; const lado = (i % 2 ? 1 : -1) * (40 + i * 26), mx = (de.x + para.x) / 2 + lado, my = (de.y + para.y) / 2;
          A.push(dt => {
            t += dt; if (t < 0) return; const k = Math.min(1, t / dur), e = k * k, u = 1 - e, x = u * u * de.x + 2 * u * e * mx + e * e * para.x, y = u * u * de.y + 2 * u * e * my + e * e * para.y;
            c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.globalAlpha = .5; c.fillStyle = cores[0]; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill();
            for (let j = 0; j < 2; j++) solta({ x, y, vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90, r: 6, vida: .3, cor: sorteia(cores) });
            if (k >= 1) { if (!--vivos) fim(); return false; }
          });
        }
        acorda(); setTimeout(fim, (dur + n * .07) * 1000 + 400); // aba parada não trava o duelo
      });
    },
    raio(de, para, cor, dur = .3) { if (A.length > 12) return; let t = 0; A.push(dt => { t += dt; const k = t / dur; if (k >= 1) return false; c.lineCap = 'round'; for (const [l, a, q] of [[34, .25, cor], [16, .6, cor], [6, 1, '#fff']]) { c.globalAlpha = a * (1 - k); c.strokeStyle = q; c.lineWidth = l * (1 - k * .5); c.beginPath(); c.moveTo(de.x, de.y); c.lineTo(para.x, para.y); c.stroke(); } }); acorda(); },
    chuva(cores, n = 60) { for (let i = 0; i < (calmo ? 10 : n); i++) solta({ x: Math.random() * W, y: H + 10, vx: (Math.random() - .5) * 80, vy: -(300 + Math.random() * 620), atrito: .985, r: 3 + Math.random() * 4, vida: 1 + Math.random() * 1.2, cor: sorteia(cores), g: 120 }); },
    treme(el, forca = 9) { if (calmo || !el.animate) return; const f = forca; el.animate([[0, 0], [-f, f * .5], [f, -f * .4], [-f * .6, -f * .5], [f * .4, f * .3], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: 300 }); },
    texto(x, y, t, classe = '') { const e = document.createElement('b'); e.className = 'salto ' + classe; e.textContent = t; e.style.left = Math.max(50, Math.min(W - 50, x)) + 'px'; e.style.top = y + 'px'; document.body.append(e); setTimeout(() => e.remove(), 950); },
  };
  window.Fx = Fx;
})();
