/* As bordas do cartão em camadas (da 16 em diante; as antigas continuam em bordas-2.js) (dono, 01/01/2027: "uma forma de deixar as molduras mais interessantes"): trilho duplo, o que se enrola nele,
   a peça de cima e a de baixo com pingentes. A arte tem 1024×1536 e cresce com a largura do cartão, sem esticar: o que alonga a lateral é o
   próprio desenho repetido entre duas alturas iguais (e, d). Corte e medidas: docs/redesign/v3/molduras-camadas/leva-b.py
   r: meio do trilho [esquerda, direita, cima, baixo]; p: o que balança [caixa, pivô, graus, fase]; g: o gesto; b: estrelas que acendem */
window.BNOVA = (() => {
  const T = /*MEDIDAS*/{ 16: {r: [83, 940, 125, 1306], e: [566, 890], d: [497, 755], p: [[80, 1338, 138, 1452, 109, 1336, 4, 0], [882, 1338, 942, 1452, 910, 1336, 4, 1.7], [541, 1352, 618, 1532, 577, 1350, 5, 0.8]], g: 'bate'}, 17: {r: [84, 940, 120, 1308], e: [906, 1114], d: [381, 791], p: [[368, 1368, 436, 1512, 424, 1364, 6, 0], [594, 1368, 664, 1532, 603, 1364, 6, 1.3]], g: 'petala'}, 18: {r: [82, 944, 129, 1303], e: [561, 733], d: [935, 1109], p: [[488, 1452, 536, 1532, 512, 1446, 0, 0]], g: 'fogo'}, 19: {r: [82, 939, 126, 1302], e: [659, 873], d: [896, 1118], p: [[394, 1338, 430, 1432, 411, 1336, 5, 0], [590, 1338, 626, 1432, 607, 1336, 5, 1.9]], g: 'raio'}, 20: {r: [84, 938, 126, 1332], e: [843, 1077], d: [642, 834], p: [[124, 176, 162, 272, 142, 172, 5, 0.4], [354, 1358, 386, 1452, 370, 1354, 5, 0], [636, 1358, 670, 1452, 652, 1354, 5, 1.5], [484, 1428, 542, 1528, 512, 1424, 3.5, 0.9]], g: 'astro', b: [[875, 118, 46], [780, 135, 26], [835, 168, 24], [512, 110, 34], [205, 1257, 24], [120, 1238, 22]]}, 21: {r: [84, 938, 126, 1293], e: [799, 1019], d: [621, 939], p: [[354, 1322, 390, 1436, 371, 1318, 5, 0], [634, 1322, 674, 1436, 652, 1318, 5, 1.6]], g: 'corre'} }/*FIM*/, AL = 1536, LA = 1024, Y0 = 330, Y1 = 1170, XE = 232, XD = 792, I = {};
  const img = n => I[n] ||= (() => { const i = new Image(); i.src = `/v3/perfil/bn-${n}.webp`; i.vez = i.decode().then(() => i.ok = 1).catch(() => { delete I[n]; return 0 }); return i })();
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  const f = {
    tem: k => k in T,
    folhas: k => ['', 'm', 'l'].map(s => `/v3/perfil/bn-${k}${s}.webp`),
    // quanto a borda passa do cartão de largura w, em px da tela: [escala, esquerda, cima, direita, baixo]
    sobra: (k, w) => { const [l, r, t, b] = T[k].r, s = w / (r - l); return [s, l * s, t * s, (LA - r) * s, (AL - b) * s] },
  };
  // a lateral de altura `alvo` (px da arte): quantas vezes o trecho repete e quanto sobra para ajustar
  const conta = (a, b, alvo) => { const S = b - a, base = Y1 - Y0 - S, n0 = Math.max(0, Math.floor((alvo - base) / S)), e = n => Math.abs(Math.log(alvo / (base + n * S))); return e(n0) <= e(n0 + 1) ? n0 : n0 + 1 };
  // monta a borda inteira numa tela de W×H px; q = tamanho da folha em relação à arte (a luz vem na metade)
  const monta = (i, k, W, H, q) => {
    const m = T[k], z = W / LA, alt = H / z, o = tela(W, H), x = o.getContext('2d'); x.imageSmoothingQuality = 'high';
    // reduz primeiro e corta depois, em pixel inteiro: sem fio claro nas emendas
    const rw = W, rh = Math.round(AL * z), R = tela(rw, rh), g = R.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, rw, rh); const n = v => Math.round(v * z), pe = H - (rh - n(Y1)), topo = n(Y0);
    x.drawImage(R, 0, 0, rw, topo, 0, 0, rw, topo); x.drawImage(R, 0, n(Y1), rw, rh - n(Y1), 0, pe, rw, rh - n(Y1));
    for (const [[a, b], x0, x1] of [[m.e, 0, n(XE)], [m.d, n(XD), rw]]) {
      const r = conta(a, b, (pe - topo) / z), P = [[topo, n(a)], ...Array(r).fill([n(a), n(b)]), [n(b), n(Y1)]], tot = P.reduce((s, p) => s + p[1] - p[0], 0), e = (pe - topo) / tot; let y = 0;
      for (const [u, v] of P) { const d0 = topo + Math.round(y * e), d1 = topo + Math.round((y + v - u) * e); if (v > u && d1 > d0) x.drawImage(R, x0, u, x1 - x0, v - u, x0, d0, x1 - x0, d1 - d0); y += v - u }
    }
    return o;
  };
  /* ponto: o que guarda o desenho pronto entre um quadro e outro. Devolve 1 quando desenhou, 0 enquanto a arte não chegou */
  f.poe = (x, k, t, parado, depois) => {
    const c = x.canvas, W = c.width, H = c.height, m = T[k], eh = [k, W, H] + '', a = img(k + ''), b = img(k + 'm'), l = img(k + 'l');
    if (!a.ok || !b.ok || !l.ok) { if (x.bn !== 'vem' + k) { x.bn = 'vem' + k; x.clearRect(0, 0, W, H); Promise.all([a.vez, b.vez, l.vez]).then(r => { if (x.bn === 'vem' + k) { x.bn = ''; r.every(Boolean) && depois && depois() } }) } return 0 }
    if (x.bn !== eh) { x.bn = eh; x.fixo = monta(a, k, W, H, 1); x.luz = parado ? null : monta(l, k, W, H, .5); x.sol = 0 }
    if (parado && x.sol === 1) return 1; x.sol = parado ? 1 : 0;
    const z = W / LA, desce = H - AL * z, w = t * Math.PI * 2, Y = y => y * z + (y > 760 ? desce : 0);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.drawImage(x.fixo, 0, 0); x.globalCompositeOperation = 'source-over'; x.imageSmoothingQuality = 'high';
    // os pingentes: cada um no seu tempo, como se alguém tivesse passado
    for (const [x0, y0, x1, y1, px, py, gr, fa] of m.p) {
      const an = parado ? 0 : gr * Math.PI / 180 * (Math.sin(w / 3.6 + fa) * .7 + Math.sin(w / 2.3 + fa * 2.1) * .3), es = !parado && m.g === 'fogo' ? 1 + .05 * Math.sin(w / 1.9) + .03 * Math.sin(w / .83) : 1;
      x.setTransform(Math.cos(an) * z, Math.sin(an) * z, -Math.sin(an) * z * es, Math.cos(an) * z * es, px * z, Y(py)); x.drawImage(b, x0, y0, x1 - x0, y1 - y0, x0 - px, y0 - py, x1 - x0, y1 - y0);
    }
    x.setTransform(1, 0, 0, 1, 0, 0); if (parado || !x.luz) return 1;
    x.globalCompositeOperation = 'lighter';
    if (m.g === 'pulso') { x.globalAlpha = .1 + .26 * Math.pow(.5 + .5 * Math.sin(w / 4.4), 2); x.drawImage(x.luz, 0, 0) }
    // o coração preso: duas batidas e um descanso
    else if (m.g === 'bate') { const u = t % 1.9, b = (c, s) => Math.exp(-Math.pow((u - c) / s, 2)); B = Math.min(1, b(.22, .1) + .7 * b(.54, .12)); x.globalAlpha = .05 + .4 * B; x.drawImage(x.luz, 0, 0);
      // ele incha a partir do próprio meio e acende por dentro
      if (B > .02) { const s = 1 + .06 * B, X = 512 * z, V = 112 * z; x.save(); x.beginPath(); x.ellipse(X, V, 104 * z, 108 * z, 0, 0, 7); x.clip(); x.setTransform(s, 0, 0, s, X * (1 - s), V * (1 - s)); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(x.fixo, X - 130 * z, 0, 260 * z, 240 * z, X - 130 * z, 0, 260 * z, 240 * z); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7 * B; x.drawImage(x.luz, 0, 0); x.restore(); const g = x.createRadialGradient(X, V, 0, X, V, 106 * z); g.addColorStop(0, 'rgba(235,20,50,.34)'); g.addColorStop(.5, 'rgba(200,10,40,.16)'); g.addColorStop(1, 'rgba(200,0,40,0)'); x.globalAlpha = B; x.fillStyle = g; x.fillRect(X - 150 * z, 0, 300 * z, V + 150 * z) } }
    // as rosas soltam pétalas, que descem por fora do trilho
    else if (m.g === 'petala') { x.globalAlpha = .1 + .1 * Math.sin(w / 5.3); x.drawImage(x.luz, 0, 0); x.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 8; i++) { const r = (i * .618 + .13) % 1, d = 7 + r * 4, n = t / d + r * 5, u = n % 1, v = Math.floor(n), [ox, oy, sai] = [[128, 130, -1], [905, 150, 1], [110, 1190, -1]][(i + v) % 3], q = Math.sin(u * 9 + i * 2), X = (ox + sai * 52 * Math.min(1, u * 3) + q * 17) * z, V = Y(oy) + u * (oy > 760 ? 320 : 620) * z, T = (16 + r * 8) * z, a = Math.min(1, u * 8, (1 - u) * 3.5);
        x.save(); x.globalAlpha = a; x.translate(X, V); x.rotate(q * .9 + u * 3 + i); x.scale(1, .45 + .5 * Math.abs(Math.cos(u * 7 + i))); const g = x.createLinearGradient(-T, -T, T, T); g.addColorStop(0, '#d8405a'); g.addColorStop(.5, '#8a1c2e'); g.addColorStop(1, '#34101a'); x.fillStyle = g; x.beginPath(); x.moveTo(0, -T); x.bezierCurveTo(T * 1.1, -T * .8, T * .9, T * .7, T * .1, T); x.bezierCurveTo(-T * .8, T * .7, -T * 1.1, -T * .5, 0, -T); x.fill(); x.strokeStyle = 'rgba(240,190,196,.45)'; x.lineWidth = Math.max(.6, z); x.beginPath(); x.moveTo(0, -T * .8); x.quadraticCurveTo(T * .25, 0, T * .06, T * .8); x.stroke(); x.restore() } }
    // o sangue corre: a luz desce do rubi de cima até o de baixo
    else if (m.g === 'corre') { x.globalAlpha = .07; x.drawImage(x.luz, 0, 0); const u = (t % 5.2) / 3.6, N = 48, P = Math.ceil(H / N); if (u < 1.15) for (let i = 0; i < N; i++) { const y = i * P, d = (y / H - u) / (i / N < u ? .2 : .05), a = .8 * Math.exp(-d * d); if (a > .03) { x.globalAlpha = Math.min(1, a * 1.25); x.drawImage(x.luz, 0, y, W, Math.min(P, H - y), 0, y, W, Math.min(P, H - y)) } }
      // pelas laterais descem duas gotas de sangue, com o fio atrás
      for (let i = 0; i < 2; i++) { const uu = u - i * .13; if (uu < 0 || uu > 1) continue; const X = m.r[i] * z, V = (m.r[2] + 60) * z + uu * (H - (m.r[2] + 60) * z - 250 * z), R = 15 * z, L = 230 * z, a = Math.min(1, uu * 9, (1 - uu) * 9), g = x.createLinearGradient(0, V - L, 0, V); g.addColorStop(0, 'rgba(120,0,20,0)'); g.addColorStop(.7, 'rgba(138,8,26,.9)'); g.addColorStop(1, '#a80f24'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.moveTo(X, V - L); x.quadraticCurveTo(X + R * .35, V - R * 2.4, X + R, V); x.arc(X, V, R, 0, Math.PI); x.quadraticCurveTo(X - R * .35, V - R * 2.4, X, V - L); x.fill(); x.fillStyle = 'rgba(255,214,218,.9)'; x.beginPath(); x.ellipse(X - R * .35, V - R * .1, R * .2, R * .42, .3, 0, 7); x.fill(); x.globalCompositeOperation = 'lighter'; const h = x.createRadialGradient(X, V, 0, X, V, R * 2); h.addColorStop(0, 'rgba(230,20,40,.3)'); h.addColorStop(1, 'rgba(200,0,20,0)'); x.fillStyle = h; x.fillRect(X - R * 2, V - R * 2, R * 4, R * 4) } }
    else if (m.g === 'astro') { x.globalAlpha = .12 + .12 * Math.sin(w / 5); x.drawImage(x.luz, 0, 0);
      // um planeta dá a volta na esfera: passa pela frente e some atrás dela
      { const a = w / 7, c0 = Math.cos(a) * 104, s0 = Math.sin(a) * 30, X = (512 + c0 * .94 + s0 * .34) * z, V = (110 - c0 * .34 + s0 * .94) * z, fr = Math.sin(a), R = (17 + 4 * fr) * z; for (let j = 7; j; j--) { const q = a - j * .085, c1 = Math.cos(q) * 104, s1 = Math.sin(q) * 30; if (Math.sin(q) < -.25 && Math.abs(c1) < 84) continue; x.globalAlpha = .34 * (1 - j / 8); x.fillStyle = '#a9c4ff'; x.beginPath(); x.arc((512 + c1 * .94 + s1 * .34) * z, (110 - c1 * .34 + s1 * .94) * z, R * (.62 - j * .06), 0, 7); x.fill() } if (fr > -.25 || Math.abs(c0) > 84) { x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, .55 + (fr + .3)); const g = x.createRadialGradient(X - R * .4, V - R * .4, R * .1, X, V, R); g.addColorStop(0, '#cfe0ff'); g.addColorStop(.35, '#5573b8'); g.addColorStop(1, '#141d3d'); x.fillStyle = g; x.beginPath(); x.arc(X, V, R, 0, 7); x.fill(); x.strokeStyle = '#d8b063'; x.lineWidth = Math.max(.8, 1.6 * z); x.beginPath(); x.ellipse(X, V, R * 1.75, R * .5, -.35, .15, Math.PI - .15); x.stroke(); x.globalCompositeOperation = 'lighter' } }
      (m.b || []).forEach(([bx, by, r], i) => { const q = Math.pow(Math.max(0, Math.sin(w / 4.8 + i * 1.9)), 6); if (q < .03) return; const X = bx * z, V = Y(by), R = r * z * (1 + .5 * q); x.globalAlpha = q; const g = x.createRadialGradient(X, V, 0, X, V, R); g.addColorStop(0, 'rgba(255,246,218,.95)'); g.addColorStop(.16, 'rgba(255,226,160,.5)'); g.addColorStop(1, 'rgba(255,200,110,0)'); x.fillStyle = g; x.fillRect(X - R, V - R, R * 2, R * 2); x.fillStyle = 'rgba(255,250,232,.9)'; x.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, d = j % 2 ? R * .07 : R * 1.25; x.lineTo(X + Math.sin(a) * d, V - Math.cos(a) * d) } x.fill() }) }
    else if (m.g === 'raio') { const u = t % 4.6, q = u < .7 ? Math.max(Math.exp(-u * 13), u > .16 ? .75 * Math.exp(-(u - .16) * 9) : 0) : 0; x.globalAlpha = Math.min(1, .08 + .05 * Math.sin(w / 2.7) + q * .9); x.drawImage(x.luz, 0, 0) }
    else if (m.g === 'fogo') {
      // a chama dança: a luz dela sobe e escorrega em duas velocidades; e saem brasas do alto e dos cantos
      for (const [v, a, d] of [[1.3, .2, 2.2], [.77, .16, -1.7]]) { x.globalAlpha = a * (.75 + .25 * Math.sin(w / v * 1.7)); x.drawImage(x.luz, Math.round(Math.sin(w / v) * d * z * 2), -Math.round(Math.abs(Math.sin(w / v / 2)) * 5 * z)) }
      for (let i = 0; i < 9; i++) { const r = (i * .618) % 1, d = 3 + r * 2, u = (t / d + r * 7) % 1, X = ([512, 430, 595, 925, 100, 910, 95, 960, 60][i] + Math.sin(u * 7 + i) * 14) * z, V = Y([60, 110, 110, 90, 90, 1200, 1210, 700, 760][i]) - u * 74 * z, R = (3.2 - 1.8 * u) * z * 1.5, a = Math.sin(Math.PI * u); x.globalAlpha = a; x.fillStyle = u < .5 ? '#ffc35a' : '#ff6a24'; x.beginPath(); x.arc(X, V, R, 0, 7); x.fill(); x.globalAlpha = a * .25; x.beginPath(); x.arc(X, V, R * 2.6, 0, 7); x.fill() }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return 1;
  };
  return f;
})();
