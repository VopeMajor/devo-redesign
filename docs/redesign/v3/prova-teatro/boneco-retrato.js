/* DEVO v3 · o retrato em pixel (busto 96×96), desenhado à parte do boneco pequeno, com proporções de retrato:
   rosto mais fino, olhos menores com cílio, pálpebra e brilho, nariz e boca pequenos, sombra da franja na testa.
   Usa as mesmas escolhas (pele, cabelo, corte, olhos, rosto...) e o mesmo cabelo em mechas (boneco-cabelo.js). */
(function () {
  const B = window.BONECO, CAB = window.BONECO_CABELO, N = 96;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mistura = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const BRANCO = [255, 255, 255], AZUL = [156, 206, 240], CARMIM = [214, 58, 74];
  const LUZ = (() => { const v = [-.55, -.6, .58], l = Math.hypot(...v); return v.map(a => a / l) })();

  function poli(p) { // máscara de um polígono
    const m = new Uint8Array(N * N); let y0 = 1e9, y1 = -1e9; p.forEach(q => { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]) });
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(N - 1, Math.ceil(y1)); y++) {
      const yc = y + .5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xa, ya] = p[i], [xb, yb] = p[j]; if ((ya > yc) !== (yb > yc)) xs.push(xa + (yc - ya) * (xb - xa) / (yb - ya)) }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - .5)); x <= Math.min(N - 1, Math.floor(xs[k + 1] - .5)); x++) m[y * N + x] = 1;
    }
    return m;
  }
  const espelha = (p, cx = 48) => p.map(([x, y]) => [2 * cx - x, y]).reverse();

  // formato do rosto: metade direita, do lado da cabeça até o queixo (dx, dy a partir do centro do crânio)
  const QUEIXO = { // queixo curto e delicado: rosto de mocinho
    oval: [[22, 0], [21.8, 5], [20.6, 10], [17.8, 15], [13, 20], [7, 23.6], [0, 24.8]],
    redondo: [[22.4, 0], [22.8, 6], [22.4, 12], [20.6, 17.4], [16.4, 21.6], [9, 23.6], [0, 23.4]],     // bochecha cheia, queixo curto
    fino: [[21, 0], [20.4, 6], [17.6, 12], [13.6, 17.4], [9, 22.4], [4, 26.2], [0, 27.6]],             // lados entram cedo, queixo pontudo
    quadrado: [[22.6, 0], [22.8, 7], [22.6, 13.6], [21.8, 19.4], [16, 23.4], [6, 24.2], [0, 24.2]]     // canto da mandíbula marcado, queixo largo
  };
  // olhos: largura, altura, inclinação do canto de fora (+ sobe), tamanho da íris
  const FORMA = { // olhos grandes, íris alta
    redondo: { w: 13, h: 12, inc: .3, iris: .78 },
    amendoado: { w: 13, h: 10, inc: 1.6, iris: .74 },
    caido: { w: 12.6, h: 11, inc: -1.4, iris: .78 },
    felino: { w: 13, h: 9.6, inc: 2.6, iris: .66, flick: 1 },
    grande: { w: 14, h: 13, inc: .3, iris: .8 },
    estreito: { w: 13, h: 7.4, inc: .9, iris: .64 },
    sonolento: { w: 12.6, h: 11, inc: -.6, iris: .78, palp: .4 },
    tranquilo: { w: 13, h: 10, inc: 0, iris: .76, plano: 1 }
  };

  function retrato(o, est = {}) {
    const pele = B.PELES[o.pele] || B.PELES.clara, cab = B.CABELOS[o.cabelo] || B.CABELOS.castanho;
    const roupa = B.ROUPAS[o.roupa] || B.ROUPAS.casaca, oc = (B.OLHOS[o.corOlho] || B.OLHOS.castanho).map(rgb);
    const sob = B.CABELOS[o.sobrancelhaCor] || cab, ex = B.EXPR[est.expressao] || B.EXPR.neutro, f = FORMA[o.olho] || FORMA.redondo;
    const px = new Uint8ClampedArray(N * N * 4), tag = new Uint8Array(N * N), dono = new Uint8Array(N * N); // tag: 1 cabelo atrás, 2 roupa, 3 pescoço, 4 orelha, 5 rosto, 6 cabelo na frente, 7 traço
    const put = (x, y, c, t = 7) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= N || y >= N) return; const i = y * N + x; px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255; if (t) tag[i] = t };
    const tagEm = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? 0 : tag[Math.round(y) * N + Math.round(x)];
    const bt = (est.resp || 0) >= 1 ? 1 : 0, bh = (est.resp || 0) >= 2 ? 1 : 0;
    const cx = 48, cy = 37 + bh, R = 22;

    /* ---- cabelo (calculado uma vez, desenhado em duas camadas) */
    const cabelo = o.semCabelo ? { tom: new Int8Array(N * N).fill(-1), z: new Float32Array(N * N), laco: [] } : CAB.desenha(o.corte || 'bagunca', { W: N, H: N, cx, cy, rx: R * 1.02, ry: R * .98, ang: 0, franja: .09 }); // semCabelo: só a silhueta do rosto (miniatura do formato) // no retrato a franja termina um pouco antes: a sobrancelha aparece e as expressões leem

    /* ---- rosto: máscara e profundidade (para saber o que o cabelo cobre) */
    const q = QUEIXO[o.rosto] || QUEIXO.oval;
    const arco = []; for (let a = 180; a >= 0; a -= 10) arco.push([cx + Math.cos(a * Math.PI / 180) * R, cy - Math.sin(a * Math.PI / 180) * R]);
    const ladoD = q.map(([dx, dy]) => [cx + dx, cy + dy]), rosto = poli([...arco, ...ladoD.slice(1), ...espelha(ladoD).slice(0, -1)]);
    const zRosto = (x, y) => { const X = (x + .5 - cx) / R, Y = (y + .5 - cy) / R; return Y < .2 ? Math.sqrt(Math.max(0, 1 - X * X - Y * Y)) : Math.max(.55, Math.sqrt(Math.max(0, 1 - X * X * 1.1))) };

    const cab2 = B.CABELOS[o.cabelo2] || cab, modo = cab2 !== cab ? o.mechas : null, ca = i => (modo && CAB.emMecha(cabelo, i, modo) ? cab2 : cab);
    // 1) cabelo de trás
    for (let i = 0; i < N * N; i++) if (cabelo.tom[i] >= 0 && cabelo.z[i] < 0) { put(i % N, (i / N) | 0, ca(i)[cabelo.tom[i]], 1); dono[i] = 1 }

    // 2) roupa
    const yb = 67 + bt;
    const sombraRoupa = (m, r, f) => { for (let i = 0; i < N * N; i++) if (m[i]) { const x = i % N, y = (i / N) | 0; put(x, y, r[f ? f(x, y) : 1], 2); dono[i] = 2 } };
    if ((o.roupa || 'casaca') === 'vestido') {
      const corpo = poli([[42, yb - 1], [36, yb + 1.6], [29.1, yb + 4.6], [23.1, yb + 9], [18.8, yb + 15], [17, yb + 22], [16.2, 96], [79.8, 96], [79, yb + 22], [77.2, yb + 15], [72.9, yb + 9], [66.9, yb + 4.6], [60, yb + 1.6], [54, yb - 1]]);
      sombraRoupa(corpo, roupa.tecido, (x, y) => x > 71 ? 2 : (x < 28 && y < yb + 9 && y - yb < (x - 10) * .5) ? 0 : (x === 24 || x === 72) && y > yb + 14 ? 3 : 1);
      // mangas bufantes
      [[23.9, yb + 10], [72.1, yb + 10]].forEach(([mx, my], k) => { for (let y = my - 7; y <= my + 6; y++) for (let x = mx - 9; x <= mx + 9; x++) { const d = ((x - mx) / 9) ** 2 + ((y - my) / 6.5) ** 2; if (d <= 1) put(x, y, roupa.manga[d > .7 ? 3 : (k ? x > mx + 2 : x > mx + 4) ? 2 : (y < my - 3 && !k) ? 0 : 1], 2) } });
      // gola de renda redonda, com a borda em ondas
      [-1, 1].forEach(s => { for (let y = yb - 1; y <= yb + 8; y++) for (let x = 0; x < N; x++) { const dx = (x - 48) * s; if (dx < 0) continue; const u = (dx - 8) / 12, v = (y - (yb + 1)) / 7; if (dx >= 1 && u * u + v * v <= 1) { const borda = u * u + v * v > .78, onda = (x + y) % 3 === 0; put(x, y, roupa.camisa[borda ? (onda ? 2 : 1) : (s > 0 && dx > 10 ? 1 : 0)], 2) } } });
      // camafeu
      for (let y = yb + 4; y <= yb + 10; y++) for (let x = 45; x <= 51; x++) { const d = ((x - 48) / 3.4) ** 2 + ((y - yb - 7) / 3.6) ** 2; if (d <= 1) put(x, y, d > .55 ? roupa.detalhe[d > .8 ? 2 : 1] : roupa.camisa[x < 48 ? 0 : 1], 2) }
    } else if (o.roupa === 'colete') {
      // camisa branca de mangas fofas, colete escuro aberto em V, laço vermelho
      const corpo = poli([[42, yb], [34.2, yb + 2.4], [26.5, yb + 5.6], [19.6, yb + 10], [15.3, yb + 16], [13.6, yb + 24], [12.7, 96], [83.3, 96], [82.4, yb + 24], [80.7, yb + 16], [76.4, yb + 10], [69.5, yb + 5.6], [61.8, yb + 2.4], [54, yb]]);
      sombraRoupa(corpo, roupa.camisa, (x, y) => x > 74 ? 2 : (x < 30 && y < yb + 10 && y - yb < (x - 8) * .45) ? 0 : ((x === 17 || x === 79) && y > yb + 13) || ((x === 14 || x === 82) && y > yb + 20) ? 2 : 1);
      const painel = [[31.7, yb + 5], [42, yb + 1.4], [47.7, yb + 17], [47.7, 96], [29.9, 96], [28.2, yb + 16]];
      sombraRoupa(poli(painel), roupa.tecido, (x, y) => x < 29 + (y - yb) * .06 ? 0 : x === 46 || x === 47 ? 2 : 1);
      sombraRoupa(poli(espelha(painel)), roupa.tecido, (x, y) => x > 67 - (y - yb) * .06 ? 3 : 2);
      // gola da camisa
      [[[41.5, yb - .5], [46.3, yb + 1], [44, yb + 5]], espelha([[41.5, yb - .5], [46.3, yb + 1], [44, yb + 5]])].forEach((p, k) => sombraRoupa(poli(p), roupa.camisa, () => k ? 1 : 0));
      const laco = roupa.laco;
      [[[42.8, yb + 1], [47.1, yb + 3.6], [43.4, yb + 6.4]], espelha([[42.8, yb + 1], [47.1, yb + 3.6], [43.4, yb + 6.4]])].forEach((p, k) => sombraRoupa(poli(p), laco, (x, y) => k ? 2 : y < yb + 3 ? 0 : 1));
      sombraRoupa(poli([[46.8, yb + 2], [49.4, yb + 2], [49.4, yb + 5.4], [46.8, yb + 5.4]]), laco, () => 1);
      [[44.6, yb + 20], [44.6, yb + 25]].forEach(([x, y]) => { put(x, y, roupa.detalhe[0], 2); put(x + 1, y, roupa.detalhe[1], 2); put(x, y + 1, roupa.detalhe[1], 2); put(x + 1, y + 1, roupa.detalhe[3], 2) });
    } else if (o.roupa === 'sobretudo') {
      // sobretudo de lã: abotoado em duas fileiras; a gola alta e o cachecol vêm depois do pescoço
      const corpo = poli([[42, yb], [34.2, yb + 2.4], [26.5, yb + 5.6], [19.6, yb + 10], [15.3, yb + 16], [13.6, yb + 24], [12.7, 96], [83.3, 96], [82.4, yb + 24], [80.7, yb + 16], [76.4, yb + 10], [69.5, yb + 5.6], [61.8, yb + 2.4], [54, yb]]);
      sombraRoupa(corpo, roupa.tecido, (x, y) => x === 48 && y > yb + 6 ? 3 : (x === 20 || x === 21 || x === 75 || x === 76) && y > yb + 14 ? 3 : x > 72 ? 2 : (x < 32 && y < yb + 9 && y - yb < (x - 8) * .4) ? 0 : 1);
      [[40.3, yb + 13], [54.9, yb + 13], [41.1, yb + 20], [54, yb + 20]].forEach(([x, y]) => { put(x, y, roupa.detalhe[0], 2); put(x + 1, y, roupa.detalhe[1], 2); put(x, y + 1, roupa.detalhe[1], 2); put(x + 1, y + 1, roupa.detalhe[3], 2) });
    } else {
      const corpo = poli([[42, yb], [34.2, yb + 2.4], [26.5, yb + 5.6], [19.6, yb + 10], [15.3, yb + 16], [13.6, yb + 24], [12.7, 96], [83.3, 96], [82.4, yb + 24], [80.7, yb + 16], [76.4, yb + 10], [69.5, yb + 5.6], [61.8, yb + 2.4], [54, yb]]);
      sombraRoupa(corpo, roupa.tecido, (x, y) => (x === 20 || x === 21) && y > yb + 14 ? 3 : (x === 75 || x === 76) && y > yb + 14 ? 3 : x > 72 ? 2 : (x < 32 && y < yb + 9 && y - yb < (x - 8) * .4) ? 0 : 1);
      const v = poli([[42, yb], [54, yb], [48, yb + 15]]); sombraRoupa(v, roupa.camisa, (x, y) => x > 49 ? 1 : 0);
      [-1, 1].forEach(s => { // lapelas
        const l = poli(s < 0 ? [[41.1, yb], [47.7, yb + 15], [45.4, yb + 18], [36, yb + 3]] : espelha([[41.1, yb], [47.7, yb + 15], [45.4, yb + 18], [36, yb + 3]]));
        sombraRoupa(l, roupa.tecido, (x, y) => s < 0 ? (x - 40 > (y - yb) * .5 ? 0 : 2) : 2);
        const g = poli(s < 0 ? [[41.5, yb - .5], [46.3, yb + 1], [44, yb + 5]] : espelha([[41.5, yb - .5], [46.3, yb + 1], [44, yb + 5]])); sombraRoupa(g, roupa.camisa, () => s < 0 ? 0 : 1);
      });
      // laço vermelho
      const laco = roupa.laco;
      [[[42.8, yb + 1], [47.1, yb + 3.6], [43.4, yb + 6.4]], espelha([[42.8, yb + 1], [47.1, yb + 3.6], [43.4, yb + 6.4]])].forEach((p, k) => sombraRoupa(poli(p), laco, (x, y) => k ? 2 : y < yb + 3 ? 0 : 1));
      sombraRoupa(poli([[46.8, yb + 2], [49.4, yb + 2], [49.4, yb + 5.4], [46.8, yb + 5.4]]), laco, () => 1);
      sombraRoupa(poli([[47, yb + 5], [49.2, yb + 5], [51.4, yb + 13], [48.3, yb + 10.6], [45.4, yb + 13]]), laco, (x, y) => x > 48 ? 2 : 1);
      // botão e a corrente do relógio de bolso
      [[38.5, yb + 20], [57.5, yb + 20]].forEach(([x, y]) => { put(x, y, roupa.detalhe[0], 2); put(x + 1, y, roupa.detalhe[1], 2); put(x, y + 1, roupa.detalhe[1], 2); put(x + 1, y + 1, roupa.detalhe[3], 2) });
      [[58.3, yb + 21], [59.2, yb + 22], [60, yb + 22], [60.9, yb + 23], [61.8, yb + 23]].forEach(([x, y]) => put(x, y, roupa.detalhe[2], 2));
    }

    // 3) pescoço (na sombra do queixo)
    const pesc = poli([[43.6, cy + 18], [52.4, cy + 18], [53, yb + 1], [51, yb + 4], [45, yb + 4], [43, yb + 1]]);
    for (let i = 0; i < N * N; i++) if (pesc[i]) { const x = i % N, y = (i / N) | 0; put(x, y, pele[x > 51 ? 3 : 2], 3); dono[i] = 3 }
    if (o.roupa === 'sobretudo') { // gola alta em volta do pescoço e o cachecol carmim
      const g = [[29, yb - 7], [41.4, yb - 4.4], [42.6, yb + 5], [27, yb + 6.4]];
      sombraRoupa(poli(g), roupa.tecido, (x, y) => y < yb - 4 + (x - 29) * .2 ? 0 : 1);
      sombraRoupa(poli(espelha(g)), roupa.tecido, (x, y) => x > 64 ? 3 : 2);
      sombraRoupa(poli([[41.4, yb - 2.6], [54.6, yb - 2.6], [54.2, yb + 3.6], [41.8, yb + 3.6]]), roupa.laco, (x, y) => y === Math.round(yb - 2.6) ? 0 : x > 51 ? 2 : 1);
      sombraRoupa(poli([[44.6, yb + 3], [50.4, yb + 3], [51.6, yb + 16], [47.6, yb + 14.6], [45, yb + 16]]), roupa.laco, (x, y) => x > 49 ? 2 : 1);
    }

    // 4) orelhas
    [[cx - 21.4, -1], [cx + 21.4, 1]].forEach(([ox, s]) => { for (let y = cy + 5; y <= cy + 16; y++) for (let x = Math.floor(ox - 3); x <= Math.ceil(ox + 3); x++) {
      const X = (x + .5 - ox) * s, Y = y + .5 - cy - 10.2, d = (X / 2.8) ** 2 + (Y / (Y > 0 ? 4.6 : 4)) ** 2; if (d > 1 || (x + .5 - cx) * s < 19.2) continue;
      const c = d > .72 && X > -.4 ? 3 : (d > .2 && d < .55 && X > -.9 && Y > -2.6 && Y < 2.4) ? 3 : s > 0 ? 2 : 1; // borda de fora e a dobra em C por dentro
      put(x, y, pele[c], 4) } });

    // 5) rosto: tom de base, sombra limpa na borda longe da vela (3 px) e no queixo, luz pequena na maçã do rosto
    const dirDe = new Int16Array(N).fill(-1), fimDe = new Int16Array(N).fill(-1);
    for (let y = 0; y < N; y++) for (let x = N - 1; x >= 0; x--) if (rosto[y * N + x]) { dirDe[y] = x; break }
    for (let x = 0; x < N; x++) for (let y = N - 1; y >= 0; y--) if (rosto[y * N + x]) { fimDe[x] = y; break }
    for (let i = 0; i < N * N; i++) if (rosto[i]) {
      const x = i % N, y = (i / N) | 0, dd = dirDe[y] - x, db = fimDe[x] - y;
      let t = 1;
      if (dd <= 2 + (y > cy + 8 ? 1 : 0) || (db <= 1 && x > cx - 2) || (db <= 2 && x > cx + 8)) t = 2;
      if (dd <= 0 && y > cy + 4) t = 3;
      put(x, y, pele[t], 5); dono[i] = 5;
    }
    // sombra do queixo no pescoço
    for (let x = 0; x < N; x++) { let fim = -1; for (let y = N - 1; y >= 0; y--) if (rosto[y * N + x]) { fim = y; break } if (fim < 0) continue; for (let k = 1; k <= 3; k++) if (tag[(fim + k) * N + x] === 3) put(x, fim + k, pele[k < 3 ? 3 : 2], 3) }

    // 6) cabelo da frente (o que fica à frente do rosto)
    for (let i = 0; i < N * N; i++) {
      const t = cabelo.tom[i]; if (t < 0 || cabelo.z[i] < 0) continue;
      const x = i % N, y = (i / N) | 0; if ((tag[i] === 5 && cabelo.z[i] < zRosto(x, y) - .06) || (tag[i] === 4 && cabelo.z[i] < .05)) continue; // a orelha só fica na frente do cabelo de trás
      put(x, y, ca(i)[t], 6); dono[i] = 6;
    }
    // laços do cabelo (rabo, maria-chiquinha)
    (cabelo.laco || []).forEach(([lx, ly, lz]) => { if (lz < -.2 && Math.abs(lx - cx) < R * .9) return; const L = B.ROUPAS.casaca.laco; // fita vermelha, maior: de longe tem de ler como laço
      for (let b = 2; b <= 3; b++) for (let a = -4; a <= 4; a++) { const x = Math.round(lx + a), y = Math.round(ly + b); if (tagEm(x, y) === 6) { const i = (y * N + x) * 4; put(x, y, mistura([px[i], px[i + 1], px[i + 2]], cab[4], .55), 6) } } // a sombra do laço no cabelo
      ['AB.....BC', 'ABBB.BBCC', 'ABBBDBBCC', 'ABBB.BCCC', '.AB...BC.', '...BDC...', '..BC.CD..', '..B...D..'].forEach((l, b) => [...l].forEach((ch, a) => { const t = 'ABCD'.indexOf(ch); if (t >= 0) put(lx + a - 4, ly + b - 3, L[t === 3 ? 4 : t], 6) })) });
    // a franja joga sombra na testa (2 px) e o fio de baixo da franja escurece
    for (let y = 1; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x; if (tag[i] !== 5) continue;
      if (tag[i - N] === 6 || (y > 1 && tag[i - 2 * N] === 6 && tag[i - N] === 5 && x % 1 === 0)) { const c = px.slice(i * 4, i * 4 + 3); put(x, y, mistura([...c], pele[3], tag[i - N] === 6 ? .55 : .3), 5) }
    }
    for (let y = 0; y < N - 1; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (tag[i] === 6 && (tag[i + N] === 5 || tag[i + N] === 4)) put(x, y, ca(i)[Math.max(3, cabelo.tom[i])], 6) }

    /* ---- traços do rosto (sobrancelhas por cima da franja, como no anime; o resto por baixo) */
    const pode = (x, y) => tagEm(x, y) === 5 || tagEm(x, y) === 7;
    const tr = (x, y, c) => { if (pode(x, y)) put(x, y, c, 7) };
    const K = [44, 22, 30], dobra = pele[3];
    const piscando = est.piscando, fecha = piscando === 2 || piscando === true, meio = piscando === 1 || ex.olho === 'meio';
    const longos = o.cilios === 'longos', ey = cy + 10, desvio = (ex.olhar || 0) * 1.4;
    // os olhos: desenha o da direita e espelha para o da esquerda (os dois saem iguais); só o brilho e o olhar não espelham
    const olhoPx = (gz, ladoBrilho) => {
      const Lp = [], T = (x, y, c, modo) => Lp.push([Math.round(x), Math.round(y), c, modo]), ox = cx + 10, s = 1;
      const rx = f.w / 2, ry = f.h / 2 + (ex.olho === 'surpresa' ? 1 : 0);
      const cima = x => { const u = (x + .5 - ox) / rx; return ey - ry * Math.pow(Math.max(0, 1 - u * u), f.plano ? .2 : .55) - f.inc * u * s * .6 + (meio ? ry * .8 : 0) + (f.palp ? ry * f.palp : 0) + (ex.sob === 'raiva' ? Math.max(0, -u * s) * 1.6 + .6 : 0) };
      const baixo = x => { const u = (x + .5 - ox) / rx; return ey + ry * .92 * Math.pow(Math.max(0, 1 - u * u), .6) - f.inc * u * s * .3 - (ex.olho === 'sorri' ? 2.4 : 0) };
      if (fecha || ex.olho === 'feliz') {
        for (let x = Math.round(ox - rx); x <= Math.round(ox + rx); x++) { const u = (x + .5 - ox) / rx, y = ex.olho === 'feliz' && !fecha ? ey + 1 - (1 - u * u) * 2.6 : ey + 1 + (1 - u * u) * 1.4 - f.inc * u * s * .4; T(x, y, K); if (u * s > .55) T(x, y + 1, K) }
        if (longos) T(ox + s * (rx + 1), ey + (fecha ? 1 : 0), K);
        return Lp;
      }
      const sur = ex.olho === 'surpresa', irx = f.w * f.iris / 2 * (sur ? .75 : 1), iry = ry * (sur ? .75 : 1.02), icx = ox + s * .3 + gz, icy = ey + (sur ? 0 : .8);
      for (let y = Math.floor(ey - ry - 1); y <= Math.ceil(ey + ry + 1); y++) for (let x = Math.floor(ox - rx); x <= Math.ceil(ox + rx); x++) {
        if (y + .5 < cima(x) || y + .5 > baixo(x)) continue;
        const iu = (x + .5 - icx) / irx, iv = (y + .5 - icy) / iry, dentro = iu * iu + iv * iv <= 1;
        let c = [250, 246, 238];
        if (dentro) { c = iv < -.25 ? oc[0] : iv < .45 ? oc[1] : oc[2]; if (iu * iu + iv * iv > .78 && iv > -.25) c = oc[0]; if (Math.abs(iu) < .3 && Math.abs(iv) < .48) c = [18, 10, 16] }
        else if (y + .5 < cima(x) + 1.6) c = mistura(c, pele[2], .6);
        T(x, y, c);
      }
      // brilhos: o grande do lado da vela, o pequeno do outro lado embaixo
      const bx = Math.round(icx + ladoBrilho * irx * .45 - (ladoBrilho > 0 ? 1 : 0)), by = Math.round(icy - iry * .5);
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => T(bx + a, by + b, BRANCO)); T(Math.round(icx - ladoBrilho * irx * .45), Math.round(icy + iry * .45), mistura(oc[2], BRANCO, .6));
      // cílio de cima
      for (let x = Math.round(ox - rx) - 1; x <= Math.round(ox + rx); x++) {
        const u = (x + .5 - ox) / rx; if (u * s < -.82) continue;
        const y = Math.round(cima(Math.max(ox - rx, Math.min(ox + rx - .01, x)))), g = u * s > .3 ? 3 : u * s < -.6 ? 1 : 2;
        for (let k = 0; k < g; k++) T(x, y - k, K);
      }
      const ax = Math.round(ox + s * (rx + .5)), ay = Math.round(cima(ox + s * (rx - .5)));
      T(ax, ay - 1, K); T(ax, ay, K); T(ax + s, ay - 2, K); if (longos || f.flick) { T(ax + s, ay - 1, K); T(ax + 2 * s, ay - 3, K) }
      if (longos) { T(ax - s, ay - 3, K); T(ax - 3 * s, ay - 3, K) }
      for (let x = Math.round(ox - rx); x <= Math.round(ox + rx); x++) { const u = (x + .5 - ox) / rx; if (ex.olho !== 'sorri' && u * s < .1) continue; T(x, Math.round(baixo(x)) + 1, longos && u * s > .5 ? K : pele[2]) } // linha de baixo clara: o olhar não fica cansado
      return Lp;
    };
    const poeOlho = (Lp, esp) => Lp.forEach(([x, y, c, modo]) => { const X = esp ? 95 - x : x; if (modo === 'dobra') { if (tagEm(X, y) === 5) put(X, y, mistura(px.slice((y * N + X) * 4, (y * N + X) * 4 + 3), dobra, .55), 7) } else tr(X, y, c) });
    poeOlho(olhoPx(desvio, -1), false); poeOlho(olhoPx(-desvio, 1), true);

    // sobrancelhas: arco fino no tom escuro do cabelo, por cima da franja
    const formaSob = o.sobrancelha || 'natural', ys = ey - (f.h / 2) - 4 - (ex.sob === 'surpresa' ? 2 : 0) + (ex.sob === 'raiva' ? 1 : 0);
    const inc = { raiva: 2.6, triste: -2.4 }[ex.sob] || 0, KS = sob[ex.sob === 'raiva' ? 4 : 3];
    [[cx - 10, -1], [cx + 10, 1]].forEach(([ox, s]) => {
      const sobe = ex.sob === 'pensa' && s > 0 ? 2 : 0;
      for (let x = Math.round(ox - 6); x <= Math.round(ox + 6); x++) {
        const u = (x + .5 - ox) / 6, us = u * s; if (us < -.92) continue;
        if (formaSob === 'curta' && (us > .3 || us < -.78)) continue; // curta: só o começo, grosso
        const arco = formaSob === 'reta' ? (us > .6 ? -.4 : 0) : formaSob === 'arqueada' ? Math.max(0, 1 - ((us - .16) / 1.1) ** 2) * 2.2 : Math.max(0, 1 - ((us - .22) / 1.15) ** 2) * (formaSob === 'fina' ? 1.8 : 1.4); // o alto do arco fica do lado de fora: o rosto em paz não parece triste
        const y = Math.round(ys - sobe - arco - inc * us * .5 + (ex.sob === 'raiva' ? 0 : 0));
        const g = formaSob === 'grossa' ? (us < .7 ? 2 : 1) : formaSob === 'curta' ? 2 : formaSob === 'fina' ? 1 : formaSob === 'arqueada' ? (us < .15 && us > -.75 ? 2 : 1) : (us < .2 && us > -.75 ? 2 : 1);
        for (let k = 0; k < g; k++) { // por cima da franja a sobrancelha aparece pela metade, como no anime
          const yy = y + k; if (tagEm(x, yy) === 6) { const i = (yy * N + x) * 4, h = [px[i], px[i + 1], px[i + 2]], claro = h[0] + h[1] + h[2] > 210; if (claro) put(x, yy, mistura(h, sob[4], .5), 6) } else put(x, yy, KS, 7) } // no cabelo escuro a sobrancelha fica por baixo da franja (nada de mancha cor de pele)
      }
    });

    // nariz: sombra do lado de fora da vela e a ponta
    const ny = cy + 16;
    const NARIZ = { pequeno: [[1, -2, 2], [1, -1, 2], [2, 0, 2], [1, 1, 3], [0, 1, 2], [-1, 0, 0]],
      reto: [[1, -6, 4], [1, -5, 4], [1, -4, 4], [1, -3, 2], [1, -2, 2], [1, -1, 2], [2, 0, 2], [1, 1, 3], [0, 1, 2], [-1, 0, 0], [-1, -1, 0]],
      arrebitado: [[1, -1, 2], [2, 0, 2], [2, 1, 3], [1, 1, 3], [-1, 1, 3], [-1, 0, 0], [0, -1, 0], [0, 0, 0], [1, 0, 0]] }[o.nariz] || null;
    (NARIZ || [[1, -2, 2], [1, -1, 2], [2, 0, 2], [1, 1, 3], [0, 1, 2], [-1, 0, 0]]).forEach(([a, b, t]) => tr(cx + a, ny + b, t === 0 ? pele[0] : t === 3 ? pele[3] : t === 4 ? mistura(pele[1], pele[2], .55) : pele[2]));
    // boca
    const rosa = mistura(pele[1], [226, 110, 124], ex.corar >= 1 ? .62 : ex.corar ? .52 : .45);
    const batom = B.batomDe(o);
    const KB = batom ? mistura(batom, [40, 10, 16], .35) : mistura(pele[3], [140, 40, 56], .45), LB = batom || mistura(pele[2], [220, 120, 130], .4), my = cy + 20;
    const BOCA = est.fala ? { 1: ['.KKK.', '..R..'], 2: ['.KKK.', 'KRRRK', 'KRTRK', '.KKK.'] }[est.fala] : ({ // boca pequena de mocinho
      neutro: { natural: ['.KKK.', '..L..'], cheia: ['.KKK.', '..L..'], fina: ['KKKKK'], pequena: ['.KK.'], larga: ['KKKKKKK'] }[B.bocaDe(o)], sorriso: ['K...K', '.KKK.'], riso: ['KKKKK', 'KRRRK', '.KTK.'],
      surpresa: ['.KK.', 'KRRK', 'KRRK', '.KK.'], triste: ['.KKK.', 'K...K'], raiva: ['KKKKK', 'KWWWK', 'KKKKK'],
      pensa: ['...KK', '.KK..'], timido: ['K...K', '.KKK.']
    }[ex.boca] || ['.KKK.']);
    const CB = { K: KB, R: [150, 44, 58], T: [224, 112, 124], W: [250, 246, 238], L: LB };
    BOCA.forEach((l, j) => [...l].forEach((ch, i) => CB[ch] && tr(cx - (l.length >> 1) + i, my + j, CB[ch])));
    // bochechas: pontilhado suave
    [[cx - 13, -1], [cx + 13, 1]].forEach(([bx, s]) => { // bochecha: mancha chapada pequena (sem xadrez)
      const lin = ex.corar ? [[-3, 3, 0], [-3, 3, 1]] : [[-2, 2, 0], [-1, 1, 1]]; // bochecha rosada de 5 px: é ela que deixa o rosto fofo
      lin.forEach(([a, b, dy]) => { for (let x = bx + a; x <= bx + b; x++) tr(x, ey + 8 + dy, rosa) });
      if (ex.corar === 2) for (let k = 0; k < 3; k++) [[0, 0], [1, -1]].forEach(([a, b]) => tr(bx - 3 + k * 3 + a, ey + 9 + b, mistura(rosa, [190, 70, 84], .6))) });
    // marcas
    if (o.sardas) { const S = mistura(pele[2], [150, 74, 40], .42); [[-15, 5], [-13, 4], [-11, 6], [-14, 7], [-9, 5], [-12, 8], [-16, 8]].forEach(([a, b]) => { tr(cx + a, ey + b, S); tr(95 - (cx + a), ey + b + (a % 2 ? 1 : 0), S) }); [[-2, 4], [2, 5], [0, 3]].forEach(([a, b]) => tr(cx + a, ey + b, S)) }
    if (o.pinta) tr(cx + 8, cy + 22, mistura(pele[4], [40, 20, 20], .2));
    if (o.olheiras && !fecha) [[cx - 10, -1], [cx + 10, 1]].forEach(([ox, s]) => { const yy = ey + Math.round(f.h / 2) + 2, c = mistura(pele[2], [118, 98, 120], .22); for (let k = -3; k <= 3; k++) tr(ox + k, yy + (Math.abs(k) === 3 ? -1 : 0), c) }); // um arco fino embaixo do olho
    if (o.cicatriz) for (let k = 0; k <= 5; k++) { const x = Math.round(cx - 16 + k * .6), y = Math.round(ey - 12 + k); if (tagEm(x, y) === 5 || tagEm(x, y) === 7) { put(x, y, mistura(pele[0], [236, 176, 168], .4), 7); if (tagEm(x + 1, y) === 5) put(x + 1, y, pele[3], 7) } } // corta a sobrancelha
    acessorios();
    // sinais
    if (ex.lagrima && !fecha) [[0, 0], [0, 1], [-1, 2], [0, 2], [0, 3]].forEach(([a, b]) => tr(cx - 12 + a, ey + 6 + b, AZUL)); // a lágrima na pele, embaixo do olho
    if (ex.veia) ['.OO.OO.', 'ORO.ORO', 'RRO.ORR', 'OO...OO', 'RRO.ORR', 'ORO.ORO', '.OO.OO.'].forEach((l, j) => [...l].forEach((ch, i) => ch !== '.' && put(cx + 27 + i, cy - 32 + j, ch === 'R' ? CARMIM : [74, 12, 26]))); // a veia de raiva, fora da cabeça, como no mangá

    function acessorios() {
      const ouro = B.ROUPAS.casaca.detalhe;
      const aro = (ox, oy, r, grosso) => { for (let y = oy - r - 2; y <= oy + r + 2; y++) for (let x = ox - r - 2; x <= ox + r + 2; x++) { const d = Math.hypot(x + .5 - ox, y + .5 - oy); if (d > r - .5 && d < r + .5 + (grosso ? .9 : 0)) put(x, y, ouro[x + y < ox + oy - r * .6 ? 0 : d > r + .4 ? 3 : 2], 7) }
        put(ox - Math.round(r * .5), oy - Math.round(r * .5), BRANCO, 7); put(ox - Math.round(r * .5) + 1, oy - Math.round(r * .5) - 1, BRANCO, 7) }; // o brilho no vidro
      if (o.oculos === 'redondos') {
        aro(cx - 10, ey + 1, 7); aro(cx + 10, ey + 1, 7);
        for (let x = cx - 3; x <= cx + 3; x++) put(x, ey - 1 + (Math.abs(x - cx) < 2 ? -1 : 0), ouro[2], 7); // a ponte
        [-1, 1].forEach(s => { for (let k = 0; k < 5; k++) { const x = cx + s * (18 + k), y = ey; if (tagEm(x, y) === 5 || tagEm(x, y) === 4) put(x, y, ouro[3], 7) } }); // as hastes, até a orelha
      }
      if (o.oculos === 'monoculo') {
        aro(cx + 10, ey + 1, 7, true);
        for (let k = 0; k < 16; k++) { const x = Math.round(cx + 16 + Math.sin(k * .22) * 3), y = ey + 8 + k * 2; put(x, y, ouro[k % 2 ? 1 : 3], 7) } // a corrente até a gola
      }
      if (o.brincos === 'perola') [-1, 1].forEach(s => { const x = Math.round(cx + s * 21.4) - (s < 0 ? 1 : 0), y = cy + 18.5; // a gota pendurada abaixo da linha do cabelo, com contorno
        [[0, -1], [1, -1], [-1, 0], [2, 0], [-1, 1], [2, 1], [0, 2], [1, 2]].forEach(([a, b]) => put(x + a, y + b, [61, 47, 18], 7)); put(x, y - 2, ouro[2], 7); put(x + 1, y - 2, ouro[1], 7);
        put(x, y, [255, 252, 246], 7); put(x + 1, y, [240, 226, 218], 7); put(x, y + 1, [236, 220, 212], 7); put(x + 1, y + 1, [212, 192, 186], 7) }); // marfim rosado, um brilho só
      if (o.brincos === 'argola') [-1, 1].forEach(s => { const ox = cx + s * 21.6, oy = cy + 18; for (let y = oy - 3; y <= oy + 3; y++) for (let x = ox - 3; x <= ox + 3; x++) { const d = Math.hypot(x + .5 - ox, y + .5 - oy); if (d > 1.6 && d < 2.7 && y > oy - 2) put(x, y, ouro[y < oy ? 1 : 2], 7) } });
    }

    /* ---- contorno por fora: escuro do lado da sombra, um tom acima do lado da luz */
    const fora = new Uint8ClampedArray(px), rampa = k => k === 1 || k === 6 ? cab : k === 2 ? roupa.tecido : pele;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x; if (tag[i]) continue;
      let k = 0, leve = false;
      for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const xx = x + a, yy = y + b; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const t = tag[yy * N + xx]; if (t) { k = t === 7 ? 5 : t; leve = b === 1 || a === 1; break } }
      if (!k) continue; const c = rampa(k)[leve && k !== 1 && k !== 6 ? 3 : 4]; // o cabelo tem contorno escuro em volta toda
      fora[i * 4] = c[0]; fora[i * 4 + 1] = c[1]; fora[i * 4 + 2] = c[2]; fora[i * 4 + 3] = 255;
    }
    // linha entre rosto e cabelo de trás / roupa: o rosto ganha um contorno fino do lado da sombra
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x; if (tag[i] !== 5) continue;
      if ([tag[i + 1], tag[i + N]].some(t => t === 1 || t === 2 || t === 3) && (x > cx || y > cy + 20)) { fora[i * 4] = pele[4][0]; fora[i * 4 + 1] = pele[4][1]; fora[i * 4 + 2] = pele[4][2] }
      else if ([tag[i - 1]].some(t => t === 1 || t === 0) && x < cx) { const c = mistura(pele[3], pele[4], .3); fora[i * 4] = c[0]; fora[i * 4 + 1] = c[1]; fora[i * 4 + 2] = c[2] }
    }
    return fora;
  }

  B.RETRATO = { N, retrato, QUEIXO, FORMA };
  B.desenhaRetrato = (canvas, o, est = {}) => { canvas.width = N; canvas.height = N; canvas.getContext('2d').putImageData(new ImageData(retrato(o, est), N, N), 0, 0); return canvas };
})();
