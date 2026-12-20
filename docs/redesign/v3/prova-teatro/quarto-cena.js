/* DEVO v3 — o Quarto (andar de cima), pintado em pixel por código.
   Um cômodo de 300×140: a escada que desce para a Sala, o guarda-roupa, a janela com a lua, o relógio de parede,
   a cama de dossel, o criado-mudo com a vela e a penteadeira com o espelho oval (que abre o criador).
   A luz é feita no fim, pixel a pixel: velas quentes à direita, lua fria à esquerda, o resto na penumbra azul. */
(function () {
  const RW = 306, RH = 160, PAREDE = 94, S = 20, P0 = PAREDE - S; // S: o quanto a parede cresceu (os móveis são desenhados nas coordenadas antigas, descidos S)
  const MAD = ['#0c0806', '#1a100a', '#2b1a12', '#3a2418', '#4e3020', '#6e4a34', '#8a5e42'];
  const OURO = ['#3d2f12', '#8c7239', '#bb9e5e', '#e6d3a0', '#fff3cc'];
  const CAR = ['#1e060b', '#4a0d17', '#6c1322', '#8e1b2c', '#b02a3e', '#c43a4c'];
  const MAR = ['#5e574a', '#8f8672', '#bfb39a', '#dcd0b4', '#efe6d0', '#fffbf2'];
  const NOI = ['#07090f', '#0f1626', '#151d33', '#1d2744', '#263252', '#34436a', '#4e5f90'];
  const TINTA = '#07090f';
  // fontes de luz (x, y, raio, força): as três velas e a lua
  const VELAS = [[251, 61], [266, 61], [295, 61]];
  const LUA = [121, 40];

  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') };
  const novo = () => { const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; return cv };
  const pincel = c => {
    const r = (x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(x, y, w, h) };
    const p = (x, y, cor) => r(x, y, 1, 1, cor);
    const elipse = (cx, cy, rx, ry, f) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2; if (d <= 1) f(x, y, d) } };
    return { r, p, elipse };
  };

  /* ---------------- a parede: damasco azul-noite, friso dourado e lambri ---------------- */
  // o damasco: um ramo de 12×16 (botão, caule, dois pares de folhas), em contraste baixo; um em cada três com o botão vinho
  const RAMO = ['.....bb.....', '....bBBb....', '.....bb.....', '......s.....', '..ll..s.ll..', '.lLLl.slLLl.', '..ll.s..ll..', '.....s......', '...l.s.l....', '..lLlslLl...', '...l.s.l....', '.....s......', '....s.......'];
  function damasco(r, w, y0, y1) {
    for (let j = 0, y = y0; y < y1; y += 16, j++) for (let i = 0, x = (j % 2) * 6 - 6; x < w; x += 12, i++) {
      const vinho = (i + j) % 3 === 0, C = { b: vinho ? '#30161f' : '#1b2541', B: vinho ? '#4a1a26' : '#222e50', s: '#18213b', l: '#1a2340', L: '#202b4a' };
      RAMO.forEach((l, dy) => { if (y + dy < y1) [...l].forEach((ch, dx) => { if (C[ch]) r(x + dx, y + dy, 1, 1, C[ch]) }) });
    }
  }
  function parede(c) {
    const { r } = pincel(c);
    r(0, 0, RW, PAREDE - 20, NOI[2]);
    damasco(r, RW, 9, PAREDE - 24);
    // cornija: viga escura com dentículos dourados e uma sombra embaixo
    r(0, 0, RW, 5, '#0b0f1c'); r(0, 5, RW, 1, MAD[3]); r(0, 6, RW, 1, OURO[1]); r(0, 7, RW, 1, '#0b0f1c');
    for (let x = 0; x < RW; x += 6) { r(x + 2, 2, 3, 2, MAD[3]); r(x + 2, 2, 3, 1, MAD[5]) }
    for (let x = 0; x < RW; x += 2) r(x, 8, 1, 1, '#111829');
    // lambri de madeira escura com almofadas
    c.save(); c.translate(0, S);
    r(0, 54, RW, 20, '#1d1512');
    for (let x = -6; x < RW; x += 24) { r(x, 54, 1, 20, '#120c0a'); r(x + 1, 54, 1, 20, '#2b201b'); r(x + 5, 58, 15, 12, '#241a16'); r(x + 5, 58, 15, 1, '#33261f'); r(x + 5, 58, 1, 12, '#2e221c'); r(x + 5, 69, 15, 1, '#120c0a'); r(x + 19, 58, 1, 12, '#140e0c') }
    r(0, 53, RW, 1, OURO[1]); r(0, 52, RW, 1, OURO[3]); r(0, 51, RW, 1, '#0b0f1c'); r(0, 73, RW, 1, '#0c0807'); r(0, 72, RW, 1, '#3a2b22');
    c.restore();
  }

  /* ---------------- o assoalho: tábuas longas, com veios ---------------- */
  function assoalho(c) {
    const { r } = pincel(c);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = PAREDE, row = 0; y < RH; y += 5, row++) {
      r(0, y, RW, 5, row % 2 ? '#4a3022' : '#4e3224'); r(0, y, RW, 1, '#57392a'); r(0, y + 4, RW, 1, '#33211a');
      let x = -Math.floor(rnd() * 60);
      while (x < RW) { const w = 52 + Math.floor(rnd() * 40); r(x + w, y, 1, 5, '#22160f'); r(x + w + 1, y + 1, 1, 3, '#5a3c2c'); for (let g = 0; g < 2; g++) { const gx = x + 6 + Math.floor(rnd() * (w - 18)); r(gx, y + 2, 6 + Math.floor(rnd() * 9), 1, '#41291e') } x += w + 1 }
    }
    r(0, PAREDE, RW, 2, 'rgba(0,0,0,.4)');
  }
  const sombraChao = (c, cx, cy, rx, ry, a = .45) => { c.fillStyle = `rgba(7,9,15,${a})`; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill() };

  /* ---------------- a escada que desce para a Sala (luz da lareira lá embaixo) ---------------- */
  function escada(c) {
    const { r, p } = pincel(c);
    const x0 = 9, x1 = 35, topo = -10, mx = (x0 + x1) / 2, raio = (x1 - x0) / 2;
    // vão em arco: degraus que descem, cada vez mais escuros; no fundo, o brilho alaranjado da Sala
    for (let y = topo; y < P0 + 1; y++) for (let x = x0; x < x1; x++) {
      const ax = (x + .5 - mx) / raio, ya = topo + raio * .9 - raio * .9 * Math.sqrt(Math.max(0, 1 - ax * ax)); if (y < ya) continue;
      const k = Math.floor((P0 + 1 - y) / 5), f = (P0 + 1 - y) % 5, longe = Math.min(1, k / 9);
      let cor = f === 4 ? MAD[5] : f === 0 ? MAD[1] : MAD[3];
      if (f === 4 && x > x1 - 7) cor = MAD[4];
      cor = mix(cor, '#05040a', Math.min(.92, longe * 1.05));
      if (k <= 3) { const g = Math.max(0, 1 - Math.abs(x + .5 - mx) / raio) * (4 - k) / 4; if (g > .2 && ((x + y) % 2 || g > .45)) cor = mix(cor, '#a8562a', Math.min(.5, g * .55)) } // a luz da Sala sobe pelo vão
      p(x, y, cor);
    }
    // corrimão que desce em diagonal e o pilar com a bola dourada
    for (let k = 0; k < 18; k++) { const x = x1 - 6 + Math.round(k * .15), y = P0 - 18 - k * 2; if (y > topo + 6) { p(x, y, mix(MAD[4], '#05040a', k / 20)); p(x + 1, y, mix(MAD[2], '#05040a', k / 20)) } }
    r(x1 - 6, P0 - 20, 3, 21, MAD[3]); r(x1 - 6, P0 - 20, 1, 21, MAD[5]); r(x1 - 4, P0 - 20, 1, 21, MAD[1]);
    r(x1 - 7, P0 - 23, 5, 3, OURO[2]); r(x1 - 6, P0 - 24, 3, 1, OURO[3]); p(x1 - 6, P0 - 23, OURO[4]);
    // moldura de madeira com aduelas e a pedra-chave dourada
    for (let y = topo - 3; y < P0; y++) for (let x = x0 - 4; x < x1 + 4; x++) {
      const ax = (x + .5 - mx) / (raio + 4), ya = topo - 3 + (raio + 4) * .9 - (raio + 4) * .9 * Math.sqrt(Math.max(0, 1 - ax * ax));
      const bx = (x + .5 - mx) / raio, yb = topo + raio * .9 - raio * .9 * Math.sqrt(Math.max(0, 1 - bx * bx));
      const dentro = x >= x0 && x < x1 && y >= yb; if (y < ya || dentro) continue;
      const borda = y < ya + 1 || x === x0 - 4 || x === x1 + 3;
      p(x, y, borda ? TINTA : x < mx ? (x === x0 - 3 ? MAD[5] : MAD[3]) : (x === x1 + 2 ? MAD[2] : MAD[3]));
    }
    for (let x = x0 - 1; x <= x1; x++) { const bx = (x + .5 - mx) / raio, yb = Math.round(topo + raio * .9 - raio * .9 * Math.sqrt(Math.max(0, 1 - bx * bx))); p(x, yb - 1, OURO[1]) }
    r(mx - 2, topo - 4, 4, 5, OURO[2]); r(mx - 2, topo - 4, 4, 1, OURO[3]); r(mx - 1, topo - 3, 2, 1, OURO[4]); r(mx - 2, topo, 4, 1, OURO[0]);
    r(x0 - 4, P0 - 1, x1 - x0 + 8, 2, MAD[4]); r(x0 - 4, P0 - 1, x1 - x0 + 8, 1, MAD[6]);
  }

  /* ---------------- o guarda-roupa (com uma manga carmim presa na porta) ---------------- */
  function armario(c) {
    const { r, p } = pincel(c);
    const x0 = 44, x1 = 93, y0 = -6, y1 = 82;
    sombraChao(c, (x0 + x1) / 2, 88, 30, 3.5);
    // corpo
    r(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2, TINTA); r(x0, y0, x1 - x0, y1 - y0, MAD[3]); r(x0, y0, 1, y1 - y0, MAD[5]); r(x1 - 1, y0, 1, y1 - y0, MAD[2]);
    // cornija com a rosa entalhada no meio
    r(x0 - 4, y0 - 5, x1 - x0 + 8, 5, TINTA); r(x0 - 3, y0 - 4, x1 - x0 + 6, 3, MAD[4]); r(x0 - 3, y0 - 4, x1 - x0 + 6, 1, MAD[6]); r(x0 - 3, y0 - 2, x1 - x0 + 6, 1, OURO[1]);
    const cx = (x0 + x1) >> 1;
    r(cx - 8, y0 - 9, 17, 4, TINTA); r(cx - 7, y0 - 8, 15, 3, MAD[4]); r(cx - 7, y0 - 8, 15, 1, MAD[6]);
    r(cx - 2, y0 - 12, 5, 4, CAR[3]); r(cx - 1, y0 - 13, 3, 1, CAR[5]); p(cx, y0 - 11, CAR[1]); p(cx + 2, y0 - 12, CAR[5]); r(cx - 5, y0 - 10, 3, 1, '#2f4a2a'); r(cx + 3, y0 - 10, 3, 1, '#2f4a2a');
    // duas portas com almofadas em arco (encaixe escuro em cima e à esquerda, luz embaixo e à direita)
    [[x0 + 2, cx - 1], [cx + 1, x1 - 2]].forEach(([a, b], k) => {
      r(a, y0 + 2, b - a, y1 - y0 - 6, MAD[4]); r(a, y0 + 2, b - a, 1, MAD[6]); r(a, y0 + 2, 1, y1 - y0 - 6, MAD[5]); r(b - 1, y0 + 2, 1, y1 - y0 - 6, MAD[2]); r(a, y1 - 5, b - a, 1, MAD[1]);
      const almofada = (ya, yb, arco) => {
        for (let y = ya; y < yb; y++) for (let x = a + 3; x < b - 3; x++) {
          const u = (x + .5 - (a + b) / 2) / ((b - a - 6) / 2); if (arco && y < ya + 5 - 5 * Math.sqrt(Math.max(0, 1 - u * u))) continue;
          const topoArco = arco ? Math.round(ya + 5 - 5 * Math.sqrt(Math.max(0, 1 - u * u))) : ya;
          p(x, y, y === topoArco || x === a + 3 ? MAD[1] : y === yb - 1 || x === b - 4 ? MAD[5] : MAD[3]);
        }
      };
      almofada(y0 + 6, y0 + 34, true); almofada(y0 + 38, y1 - 9, false);
      // losango entalhado na almofada de cima
      const lx = (a + b) >> 1, ly = y0 + 21; for (let d = -3; d <= 3; d++) { const w = 3 - Math.abs(d); p(lx - w, ly + d, MAD[1]); p(lx + w, ly + d, MAD[5]) }
    });
    r(cx - 1, y0 + 2, 2, y1 - y0 - 6, TINTA);
    // fechadura e puxadores dourados
    r(cx - 3, y0 + 34, 2, 4, OURO[2]); r(cx + 1, y0 + 34, 2, 4, OURO[2]); p(cx - 3, y0 + 34, OURO[4]); p(cx + 1, y0 + 34, OURO[4]); p(cx - 2, y0 + 37, OURO[0]); p(cx + 2, y0 + 37, OURO[0]);
    // a manga carmim presa na fresta, com o punho de renda
    [[0, 0, 2], [1, 0, 3], [0, 1, 3], [1, 1, 3], [0, 2, 3], [1, 2, 4], [0, 3, 2], [1, 3, 3], [1, 4, 2], [2, 4, 3], [1, 5, 2], [2, 5, 3], [2, 6, 2], [3, 6, 2]].forEach(([dx, dy, t]) => p(cx + dx, y0 + 46 + dy, CAR[t]));
    p(cx + 2, y0 + 53, MAR[4]); p(cx + 3, y0 + 53, MAR[3]); p(cx + 3, y0 + 54, MAR[4]); p(cx + 4, y0 + 54, MAR[2]);
    // rodapé e pés de bola
    r(x0 - 2, y1 - 2, x1 - x0 + 4, 4, TINTA); r(x0 - 1, y1 - 1, x1 - x0 + 2, 2, MAD[4]); r(x0 - 1, y1 - 1, x1 - x0 + 2, 1, MAD[6]);
    [x0, x1 - 5].forEach(x => { r(x, y1 + 2, 5, 4, TINTA); r(x + 1, y1 + 2, 3, 3, MAD[3]); p(x + 1, y1 + 2, MAD[5]) });
  }

  /* ---------------- a janela em arco com a lua (as cortinas mexem: ficam em camadas à parte) ---------------- */
  function janela(c) {
    const { r, p } = pincel(c);
    const x0 = 107, x1 = 135, topo = -1, base = 49, mx = (x0 + x1) / 2, rr = (x1 - x0) / 2;
    const arco = x => { const u = (x + .5 - mx) / rr; return topo + rr - rr * Math.sqrt(Math.max(0, 1 - u * u)) };
    r(x0 - 4, topo - 3, x1 - x0 + 8, base - topo + 6, TINTA);
    for (let y = topo - 2; y < base + 2; y++) for (let x = x0 - 3; x < x1 + 3; x++) { const u = (x + .5 - mx) / (rr + 3), ya = topo - 2 + (rr + 3) - (rr + 3) * Math.sqrt(Math.max(0, 1 - u * u)); if (y >= ya) p(x, y, x < mx ? MAD[4] : MAD[3]) }
    for (let y = topo; y < base; y++) for (let x = x0; x < x1; x++) {
      if (y < arco(x)) continue;
      const k = (y - topo) / (base - topo); p(x, y, k < .35 ? '#1f3158' : k < .7 ? '#283e6b' : '#30497c');
    }
    // lua cheia com sombras e estrelas
    [[0, 0, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1], [1, 1, 2, 2, 1, 1], [1, 1, 2, 1, 1, 1], [0, 1, 1, 1, 1, 1], [0, 0, 1, 1, 1, 0]].forEach((l, y) => l.forEach((v, x) => v && p(x0 + 17 + x, topo + 6 + y, v === 2 ? '#c9c2ae' : '#f4ecd4')));
    [[4, 12], [8, 7], [22, 25], [5, 30], [13, 20], [24, 33]].forEach(([a, b]) => p(x0 + a, topo + b, '#9fb6e6'));
    p(x0 + 8, topo + 6, '#e3ecff'); p(x0 + 7, topo + 7, '#6f86b8'); p(x0 + 9, topo + 7, '#6f86b8'); p(x0 + 8, topo + 8, '#6f86b8');
    // grade de chumbo: travessas e um vitral carmim/dourado no arco
    r(mx - 1, topo, 2, base - topo, TINTA); r(x0, topo + 18, x1 - x0, 2, TINTA); r(x0, topo + 31, x1 - x0, 1, TINTA);
    for (let x = x0; x < x1; x++) { const ya = Math.ceil(arco(x)); if (ya < topo + 9) { p(x, topo + 9, TINTA); for (let y = ya; y < topo + 9; y++) p(x, y, (x + y) % 5 === 0 ? TINTA : x < mx ? (y < topo + 5 ? '#8e1b2c' : '#6c1322') : (y < topo + 5 ? '#bb9e5e' : '#8c7239')) } }
    for (let x = x0; x < x1; x++) p(x, Math.ceil(arco(x)), TINTA);
    // peitoril
    r(x0 - 6, base, x1 - x0 + 12, 4, TINTA); r(x0 - 5, base, x1 - x0 + 10, 2, MAD[5]); r(x0 - 5, base, x1 - x0 + 10, 1, OURO[3]); r(x0 - 5, base + 2, x1 - x0 + 10, 1, MAD[2]);
    // um vaso com uma rosa no peitoril
    r(x0 + 2, base - 5, 4, 5, NOI[4]); r(x0 + 3, base - 6, 2, 1, OURO[1]); p(x0 + 2, base - 5, NOI[6]); r(x0 + 3, base - 10, 1, 4, '#2f4a2a'); r(x0 + 2, base - 13, 3, 3, CAR[3]); p(x0 + 3, base - 13, CAR[5]); p(x0 + 4, base - 11, CAR[1]); p(x0 + 4, base - 8, '#2f4a2a');
  }
  // a luz fria da janela no chão, com a sombra da grade (feita depois da luz, por cima do assoalho)
  function luzJanela(c) {
    const { r } = pincel(c);
    for (let y = PAREDE + 1; y < RH - 12; y++) {
      const k = (y - PAREDE - 1) / 53, x0 = 108 + k * 30, x1 = 134 + k * 44, m = (x0 + x1) / 2;
      for (let x = Math.round(x0); x < x1; x++) { if (Math.abs(x - m) < 1.2 || Math.abs(y - (PAREDE + 22)) < 1) continue; if (((x + y) & 1) && k > .35) continue; c.globalAlpha = .2 * (1 - k * .7); r(x, y, 1, 1, '#a9c0ee') }
    }
    c.globalAlpha = 1;
  }

  /* cortinas carmim com bandô de franja dourada; fase 0..3 balança só a barra */
  function cortinas(fase) {
    const cv = novo(), c = cv.getContext('2d'), { r, p } = pincel(c), T = -12;
    c.translate(0, S);
    const bal = [0, 1, 0, -1][fase];
    // varão dourado com ponteiras
    r(96, 5 + T, 51, 2, OURO[2]); r(96, 5 + T, 51, 1, OURO[3]); r(94, 4 + T, 3, 4, OURO[1]); r(146, 4 + T, 3, 4, OURO[1]); p(95, 4 + T, OURO[4]); p(147, 4 + T, OURO[4]);
    const lado = (xa, dir) => {
      // de cima até a abraçadeira (y 40) o pano cai reto; depois abre em sino e balança
      for (let y = 7 + T; y < 72; y++) {
        const preso = y < 40 ? 0 : (y - 40) / 32, larg = y < 40 ? 8 - Math.round((y - 7 - T) / (33 - T) * 3) : 5 + Math.round(preso * 6);
        const off = y > 44 ? Math.round(bal * (y - 44) / 28) : 0, x = dir > 0 ? xa + off : xa - larg + 1 + off;
        for (let i = 0; i < larg; i++) {
          const dobra = (i + (dir > 0 ? 0 : 1)) % 3, borda = i === 0 || i === larg - 1;
          p(x + i, y, borda ? CAR[1] : dobra === 0 ? CAR[2] : dobra === 1 ? CAR[3] : CAR[4]);
        }
        if (y === 71) for (let i = 0; i < larg; i++) p(x + i, y, (i % 2) ? OURO[2] : OURO[1]);
      }
      // abraçadeira dourada
      const ax = dir > 0 ? xa : xa - 5; r(ax - 1, 39, 7, 2, OURO[2]); r(ax - 1, 39, 7, 1, OURO[3]); p(ax + (dir > 0 ? 6 : -2), 41, OURO[2]); p(ax + (dir > 0 ? 6 : -2), 42, OURO[1]);
    };
    lado(97, 1); lado(145, -1);
    // bandô em festões com franja
    for (let x = 96; x < 147; x++) {
      const u = ((x - 96) % 17) / 17, h = 4 + Math.round(Math.sin(u * Math.PI) * 4);
      const y7 = 7 + T;
      for (let y = y7; y < y7 + h; y++) p(x, y, y === y7 ? CAR[5] : y < y7 + h - 1 ? ((x + y) % 4 === 0 ? CAR[4] : CAR[3]) : CAR[1]);
      p(x, y7 + h, x % 2 ? OURO[3] : OURO[1]); if (x % 2) p(x, y7 + 1 + h, OURO[1]);
    }
    return cv;
  }

  /* ---------------- relógio de parede (o ponteiro anda) ---------------- */
  const RELOGIO = [204, 28]; // na parede, por cima da cama, entre as cortinas do dossel
  function relogio(c) {
    const { r, p, elipse } = pincel(c);
    const [cx, cy] = RELOGIO;
    r(cx - 1, cy - 10, 2, 4, OURO[1]); p(cx, cy - 11, OURO[3]);
    elipse(cx, cy, 6.6, 6.6, (x, y, d) => p(x, y, d > .7 ? (x + y < cx + cy ? OURO[3] : OURO[1]) : d > .56 ? MAD[2] : MAR[2]));
    elipse(cx, cy, 6.6, 6.6, (x, y, d) => { if (d > .88) p(x, y, TINTA) });
    [[0, -4], [4, 0], [0, 4], [-4, 0]].forEach(([a, b]) => p(cx + a, cy + b, MAD[1]));
    r(cx - 1, cy - 7, 2, 1, OURO[2]);
  }

  /* ---------------- a cama de dossel, de lado contra a parede ---------------- */
  function cama(c) {
    const { r, p } = pincel(c);
    const x0 = 158, x1 = 238;
    sombraChao(c, (x0 + x1) / 2, 90, 44, 4, .5);
    // cabeceira alta com arco e rosa dourada
    r(x0 + 2, 24, 10, 64, TINTA); r(x0 + 3, 25, 8, 62, MAD[3]); r(x0 + 3, 25, 1, 62, MAD[5]); r(x0 + 10, 25, 1, 62, MAD[1]);
    r(x0 + 5, 30, 4, 24, MAD[2]); r(x0 + 5, 30, 4, 1, MAD[1]); r(x0 + 8, 30, 1, 24, MAD[5]); p(x0 + 6, 41, OURO[2]); p(x0 + 7, 41, OURO[3]); p(x0 + 6, 42, OURO[1]);
    // pés da cama (pé de cabra)
    [[x0 + 3, 1], [x1 - 9, -1]].forEach(([x]) => { r(x, 82, 6, 8, TINTA); r(x + 1, 82, 4, 7, MAD[3]); p(x + 1, 82, MAD[5]); r(x, 89, 6, 1, OURO[1]) });
    // estrado e colchão
    r(x0 + 6, 76, x1 - x0 - 12, 8, TINTA); r(x0 + 7, 77, x1 - x0 - 14, 6, MAD[3]); r(x0 + 7, 77, x1 - x0 - 14, 1, MAD[5]); r(x0 + 7, 82, x1 - x0 - 14, 1, MAD[1]);
    for (let x = x0 + 12; x < x1 - 10; x += 12) { r(x, 79, 6, 2, MAD[2]); p(x + 2, 79, OURO[1]) }
    // lençol de cima (o tampo, visto de cima) e o lençol que dobra sobre a colcha
    r(x0 + 10, 55, x1 - x0 - 18, 8, TINTA); r(x0 + 11, 56, x1 - x0 - 20, 6, MAR[3]); r(x0 + 11, 56, x1 - x0 - 20, 1, MAR[4]);
    // travesseiros fofos, encostados na cabeceira: miolo estufado, costura no meio e a ponta que cai
    [[x0 + 11, 53, 17, 0], [x0 + 23, 56, 11, 1]].forEach(([x, y, w, sombra]) => { // o de trás fica na sombra (não brilha atrás da cabeça)
      const h = 10;
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
        const u = (xx + .5 - w / 2) / (w / 2), v = (yy + .5 - h / 2) / (h / 2);
        const d = Math.abs(u) ** 2.6 + Math.abs(v) ** 2.2 * (1 + .35 * Math.abs(u) ** 3); if (d > 1) continue;
        let cor = MAR[Math.max(0, (v < -.55 ? 4 : v - u * .3 < -.1 ? 3 : v - u * .3 < .5 ? 2 : 1) - sombra)];
        if (v > .62) cor = MAR[0];
        p(x + xx, y + yy, cor);
      }
      for (let yy = -1; yy <= h; yy++) for (let xx = -1; xx <= w; xx++) {
        const u = (xx + .5 - w / 2) / (w / 2), v = (yy + .5 - h / 2) / (h / 2), d = Math.abs(u) ** 2.6 + Math.abs(v) ** 2.2 * (1 + .35 * Math.abs(u) ** 3);
        if (d > 1 && d < 1.9) { const a = c.getImageData(x + xx, y + yy, 1, 1).data; if (a[0] + a[1] + a[2] < 380) p(x + xx, y + yy, TINTA) }
      }
      r(x + 4, y + 3, w - 8, 1, MAR[3]); // a costura
    });
    // colcha carmim acolchoada em losangos, caindo pela frente com barra dourada
    const cx0 = x0 + 34, cx1 = x1 - 8;
    for (let y = 58; y < 80; y++) for (let x = cx0 - (y > 62 ? 2 : 0); x < cx1 + (y > 62 ? 1 : 0); x++) {
      const topo = y < 63, borda = x === cx0 - (y > 62 ? 2 : 0) || x === cx1 + (y > 62 ? 0 : -1);
      let cor = topo ? CAR[4] : CAR[3];
      const lx = (x + y) % 8, ly = (x - y + 64) % 8;
      if (!topo && (lx === 0 || ly === 0)) cor = CAR[2];
      if (!topo && lx === 4 && ly === 4) cor = OURO[2];
      if (topo && (x % 6 === 0)) cor = CAR[5];
      if (y === 62) cor = CAR[2];
      if (y >= 77) cor = y === 79 ? OURO[1] : (x % 2 ? OURO[3] : OURO[2]);
      if (borda) cor = CAR[1];
      p(x, y, cor);
    }
    for (let x = cx0 - 2; x < cx1 + 1; x += 2) p(x, 80, OURO[1]);
    // o lençol dobrado por cima da colcha
    r(cx0 - 4, 57, 6, 6, MAR[4]); r(cx0 - 4, 57, 6, 1, MAR[5]); r(cx0 + 1, 57, 1, 6, MAR[2]); r(cx0 - 3, 63, 5, 9, MAR[3]); r(cx0 - 3, 63, 1, 9, MAR[4]); r(cx0 + 1, 63, 1, 9, MAR[1]); r(cx0 - 1, 64, 1, 7, MAR[2]); r(cx0 - 3, 72, 5, 1, MAR[1]); p(cx0 - 2, 72, MAR[2]);
    // uma carta esquecida em cima da colcha
    r(x1 - 30, 56, 5, 4, MAR[5]); r(x1 - 30, 59, 5, 1, MAR[2]); p(x1 - 28, 57, CAR[3]); p(x1 - 28, 58, CAR[3]);
    // peseira mais baixa
    r(x1 - 10, 50, 7, 38, TINTA); r(x1 - 9, 51, 5, 36, MAD[3]); r(x1 - 9, 51, 1, 36, MAD[5]); r(x1 - 5, 51, 1, 36, MAD[1]); r(x1 - 10, 49, 7, 2, OURO[2]); r(x1 - 10, 49, 7, 1, OURO[3]);
    // colunas torneadas com bolas douradas
    [x0, x1 - 4].forEach(x => {
      r(x - 1, 6, 6, 84, TINTA);
      for (let y = 7; y < 89; y++) { const anel = y % 9 === 0, w = anel ? 4 : 3, xx = x + (anel ? 0 : 1) - 0; r(xx, y, w, 1, MAD[3]); p(xx, y, anel ? MAD[6] : MAD[5]); p(xx + w - 1, y, MAD[1]) }
      r(x - 1, 2, 6, 4, OURO[1]); r(x, 1, 4, 5, OURO[2]); r(x, 1, 2, 2, OURO[4]); p(x + 3, 4, OURO[0]);
    });
    // dossel: viga e sanefa carmim com franja; cortinas presas nas colunas
    r(x0 - 2, 6, x1 - x0 + 4, 4, TINTA); r(x0 - 1, 7, x1 - x0 + 2, 2, MAD[4]); r(x0 - 1, 7, x1 - x0 + 2, 1, MAD[6]);
    for (let x = x0 + 4; x < x1 - 4; x++) {
      const u = ((x - x0 - 4) % 18) / 18, h = 5 + Math.round(Math.sin(u * Math.PI) * 4);
      for (let y = 10; y < 10 + h; y++) p(x, y, y === 10 ? CAR[5] : (x + y) % 4 === 0 ? CAR[4] : CAR[3]);
      p(x, 10 + h, CAR[1]); p(x, 11 + h, x % 2 ? OURO[3] : OURO[1]);
    }
    [[x0 + 4, 1], [x1 - 5, -1]].forEach(([xa, dir]) => {
      for (let y = 10; y < 70; y++) {
        const amarra = Math.abs(y - 36) < 2, larg = amarra ? 3 : y < 36 ? 5 - Math.round((y - 10) / 26 * 2) : 3 + Math.round(Math.min(1, (y - 36) / 30) * 4);
        for (let i = 0; i < larg; i++) { const x = dir > 0 ? xa + i : xa - i; p(x, y, i === larg - 1 ? CAR[1] : (i + y) % 3 === 0 ? CAR[2] : i % 2 ? CAR[4] : CAR[3]) }
      }
      r(dir > 0 ? xa - 1 : xa - 3, 35, 5, 2, OURO[2]); p(dir > 0 ? xa + 3 : xa - 3, 37, OURO[1]);
    });
  }

  /* ---------------- criado-mudo com a vela e os livros ---------------- */
  function criado(c) {
    const { r, p } = pincel(c);
    const x0 = 242, x1 = 260;
    sombraChao(c, (x0 + x1) / 2, 89, 11, 2.5);
    r(x0 - 1, 57, x1 - x0 + 2, 4, TINTA); r(x0, 57, x1 - x0, 2, MAD[5]); r(x0, 57, x1 - x0, 1, MAD[6]); r(x0, 59, x1 - x0, 1, MAD[2]);
    r(x0 + 1, 61, x1 - x0 - 2, 20, TINTA); r(x0 + 2, 61, x1 - x0 - 4, 19, MAD[3]); r(x0 + 2, 61, 1, 19, MAD[5]);
    r(x0 + 3, 64, x1 - x0 - 6, 6, MAD[4]); r(x0 + 3, 64, x1 - x0 - 6, 1, MAD[6]); r(x0 + 3, 69, x1 - x0 - 6, 1, MAD[2]); r((x0 + x1) / 2 - 1, 66, 2, 2, OURO[3]);
    r(x0 + 2, 80, 2, 9, MAD[2]); r(x1 - 4, 80, 2, 9, MAD[2]); p(x0 + 2, 80, MAD[5]);
    // livros e o castiçal de latão com a vela
    r(x0 + 1, 53, 7, 2, CAR[3]); r(x0 + 1, 53, 7, 1, CAR[4]); r(x0 + 2, 55, 7, 2, NOI[4]); r(x0 + 2, 55, 7, 1, NOI[6]); p(x0 + 8, 54, MAR[3]); p(x0 + 8, 56, MAR[3]);
    const vx = VELAS[0][0];
    r(vx - 3, 55, 7, 2, OURO[1]); r(vx - 3, 55, 7, 1, OURO[3]); r(vx - 1, 53, 3, 2, OURO[2]); r(vx - 1, 44, 3, 9, MAR[4]); r(vx + 1, 44, 1, 9, MAR[2]); p(vx - 1, 44, MAR[5]); p(vx - 1, 47, MAR[5]); p(vx - 1, 48, MAR[3]);
    r(vx + 4, 54, 2, 1, OURO[2]); p(vx + 5, 53, OURO[2]);
  }

  /* ---------------- a penteadeira com o espelho oval, as velas e os frascos ---------------- */
  const ESPELHO = { cx: 280.5, cy: 50, rx: 10.5, ry: 15 };
  function penteadeira(c) {
    const { r, p, elipse } = pincel(c);
    const x0 = 263, x1 = 298, E = { ...ESPELHO, cy: ESPELHO.cy - S };
    sombraChao(c, (x0 + x1) / 2, 90, 20, 3);
    // banqueta acolchoada encostada
    r(271, 79, 19, 2, TINTA); r(270, 81, 21, 4, TINTA); r(271, 80, 19, 4, CAR[3]); r(271, 80, 19, 1, CAR[5]); for (let x = 272; x < 290; x += 3) p(x, 82, CAR[2]); r(271, 84, 19, 1, OURO[1]);
    [272, 287].forEach(x => { r(x, 85, 2, 6, MAD[2]); p(x, 85, MAD[5]) });
    // tampo, gaveta e pernas curvas
    r(x0 - 2, 56, x1 - x0 + 4, 4, TINTA); r(x0 - 1, 56, x1 - x0 + 2, 2, MAD[5]); r(x0 - 1, 56, x1 - x0 + 2, 1, MAD[6]); r(x0 - 1, 58, x1 - x0 + 2, 1, MAD[2]);
    r(x0, 60, x1 - x0, 9, TINTA); r(x0 + 1, 60, x1 - x0 - 2, 8, MAD[3]); r(x0 + 1, 60, x1 - x0 - 2, 1, MAD[1]);
    r(x0 + 4, 62, x1 - x0 - 8, 5, MAD[4]); r(x0 + 4, 62, x1 - x0 - 8, 1, MAD[6]); r(x0 + 4, 66, x1 - x0 - 8, 1, MAD[2]); r((x0 + x1) / 2 - 1, 63, 3, 2, OURO[3]); p((x0 + x1) / 2, 63, OURO[4]);
    for (let y = 0; y < 21; y++) { const o = Math.round(Math.sin(y / 20 * Math.PI) * 2); r(x0 + 1 - o, 68 + y, 3, 1, TINTA); p(x0 + 2 - o, 68 + y, MAD[4]); r(x1 - 4 + o, 68 + y, 3, 1, TINTA); p(x1 - 3 + o, 68 + y, MAD[3]) }
    // espelho: moldura dourada com crista, vidro azul com reflexos (o reflexo do boneco é desenhado ao vivo)
    elipse(E.cx, E.cy, E.rx + 3, E.ry + 3, (x, y, d) => p(x, y, d > .88 ? TINTA : x + y < E.cx + E.cy - 6 ? OURO[3] : x + y < E.cx + E.cy + 8 ? OURO[2] : OURO[1]));
    elipse(E.cx, E.cy, E.rx + 1, E.ry + 1, (x, y) => p(x, y, OURO[0]));
    elipse(E.cx, E.cy, E.rx, E.ry, (x, y, d) => p(x, y, d > .8 ? '#1b2440' : '#24304f'));
    for (let k = 0; k < 9; k++) { p(Math.round(E.cx - 6 + k * .5), Math.round(E.cy - 9 + k), '#56658f'); if (k < 5) p(Math.round(E.cx - 4 + k * .5), Math.round(E.cy - 10 + k), '#3e4c74') }
    r(E.cx - 3, E.cy - E.ry - 7, 6, 4, OURO[2]); r(E.cx - 2, E.cy - E.ry - 8, 4, 1, OURO[3]); p(E.cx - 1, E.cy - E.ry - 7, OURO[4]); r(E.cx - 5, E.cy - E.ry - 5, 2, 2, OURO[1]); r(E.cx + 3, E.cy - E.ry - 5, 2, 2, OURO[1]); p(E.cx - .5, E.cy - E.ry - 6, CAR[3]); p(E.cx + .5, E.cy - E.ry - 6, CAR[3]);
    r(E.cx - 2, E.cy + E.ry + 2, 4, 9, MAD[3]); r(E.cx - 2, E.cy + E.ry + 2, 1, 9, MAD[5]); r(E.cx - 5, E.cy + E.ry + 10, 10, 2, MAD[4]); r(E.cx - 5, E.cy + E.ry + 10, 10, 1, MAD[6]);
    // castiçais e velas nas duas pontas
    VELAS.slice(1).forEach(([vx]) => { r(vx - 2, 54, 5, 2, OURO[1]); r(vx - 2, 54, 5, 1, OURO[3]); r(vx, 48, 1, 6, OURO[2]); r(vx - 1, 47, 3, 1, OURO[2]); r(vx - 1, 44, 3, 3, MAR[4]); p(vx + 1, 45, MAR[2]); p(vx - 1, 44, MAR[5]) });
    // frascos de perfume, porta-joias e o pente
    r(268, 50, 3, 6, CAR[3]); p(268, 50, CAR[5]); p(268, 51, CAR[5]); r(269, 48, 1, 2, MAR[4]); r(272, 52, 3, 4, NOI[5]); p(272, 52, NOI[6]); p(273, 51, OURO[3]);
    r(287, 51, 6, 5, TINTA); r(288, 51, 4, 4, CAR[2]); r(287, 51, 6, 1, OURO[2]); p(289, 53, OURO[3]); p(292, 52, CAR[4]);
    for (let x = 276; x < 284; x++) p(x, 55, x % 2 ? MAR[3] : MAR[1]);
  }

  /* ---------------- tapete ---------------- */
  function tapete(c) {
    const { r } = pincel(c);
    const tx = 90, ty = 100 + S, tw = 136, th = 32;
    r(tx, ty, tw, th, '#1e060b'); r(tx + 2, ty + 2, tw - 4, th - 4, '#5a1020'); r(tx + 4, ty + 4, tw - 8, th - 8, '#4a0d17');
    for (let x = tx + 4; x < tx + tw - 4; x++) { if (x % 4 < 2) { r(x, ty + 4, 1, 1, '#a08544'); r(x, ty + th - 5, 1, 1, '#a08544') } else { r(x, ty + 5, 1, 1, '#6b5428'); r(x, ty + th - 6, 1, 1, '#6b5428') } }
    for (let y = ty + 4; y < ty + th - 4; y++) { if (y % 4 < 2) { r(tx + 4, y, 1, 1, '#a08544'); r(tx + tw - 5, y, 1, 1, '#a08544') } else { r(tx + 5, y, 1, 1, '#6b5428'); r(tx + tw - 6, y, 1, 1, '#6b5428') } }
    for (let y = ty + 8; y < ty + th - 8; y += 4) for (let x = tx + 10 + (y % 8 ? 2 : 0); x < tx + tw - 10; x += 4) r(x, y, 1, 1, '#5a1020');
    const cx = tx + tw / 2, cy = ty + th / 2;
    for (let k = -9; k <= 9; k++) { const a = 9 - Math.abs(k); r(cx + k, cy - Math.round(a * .55), 1, 1, '#a08544'); r(cx + k, cy + Math.round(a * .55), 1, 1, '#a08544') }
    r(cx - 1, cy - 1, 3, 3, '#a08544'); r(cx, cy, 1, 1, '#5a1020');
    [[tx + 7, ty + 7], [tx + tw - 9, ty + 7], [tx + 7, ty + th - 9], [tx + tw - 9, ty + th - 9]].forEach(([a, b]) => { r(a, b, 2, 2, '#a08544'); r(a - 1, b + 1, 4, 1, '#6b5428') });
    for (let y = ty + 1; y < ty + th - 1; y += 2) { r(tx - 2, y, 2, 1, '#8f8672'); r(tx + tw, y, 2, 1, '#8f8672') }
  }

  /* ---------------- a luz: penumbra azul, velas quentes, lua fria (em faixas, com pontilhado na borda) ---------------- */
  const FAIXAS = [[.6, .64, .8], [.8, .74, .7], [1, .88, .74], [1.16, 1, .8]];
  const QUENTE = [0, .14, .36, .58]; // quanto a cor do pixel vira a cor da chama em cada faixa
  function nivel(x, y) {
    let L = 0; VELAS.forEach(([vx, vy]) => { const d = Math.hypot((x - vx) * .9, y - vy); L += Math.max(0, 1 - d / 96) ** 1.5 });
    if (y > PAREDE) VELAS.forEach(([vx]) => { const d = Math.hypot((x - vx) / 34, (y - PAREDE - 12) / 10); L += Math.max(0, 1 - d) * .45 }); // a poça de luz no assoalho
    return Math.min(1, L);
  }
  function faixa(x, y) {
    const L = nivel(x, y), lim = [.12, .3, .52]; let b = 0;
    for (let i = 0; i < 3; i++) { if (L > lim[i] + .025) b = i + 1; else if (L > lim[i] - .025) { b = (x + y) % 2 ? i + 1 : i; break } else break }
    return b;
  }
  function iluminar(cv) {
    const c = cv.getContext('2d'), im = c.getImageData(0, 0, RW, RH), d = im.data;
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const i = (y * RW + x) * 4; if (!d[i + 3]) continue;
      const f = FAIXAS[faixa(x, y)];
      // a lua clareia de leve o canto da janela, puxando para o azul
      const dl = Math.hypot(x - LUA[0], (y - LUA[1]) * .8), lua = dl < 44 ? (dl < 30 || (x + y) % 2 ? .14 : .07) : 0;
      const b = faixa(x, y), w = QUENTE[b];
      let R = d[i] * f[0] * (1 + lua * .3), G = d[i + 1] * f[1] * (1 + lua * .5), Bl = d[i + 2] * f[2] * (1 + lua);
      if (w) { const l = R * .3 + G * .59 + Bl * .11, wv = w * (1 - Math.min(1, l / 255) * .6); // o que já é claro (lençol, marfim) não vira amarelo
        R += (l * 1.5 - R) * wv; G += (l * 1.02 - G) * wv; Bl += (l * .6 - Bl) * wv }
      const tom = v => v > 196 ? 196 + (v - 196) * .35 : v; // os claros do cenário param abaixo da chama: a vela continua sendo o ponto mais claro
      d[i] = tom(R); d[i + 1] = tom(G); d[i + 2] = tom(Bl);
    }
    c.putImageData(im, 0, 0);
  }

  /* ---------------- montagem ---------------- */
  function fundo() {
    const cv = novo(), c = cv.getContext('2d', { willReadFrequently: true });
    parede(c); assoalho(c); tapete(c);
    c.save(); c.translate(0, S); escada(c); janela(c); relogio(c); armario(c); c.restore();
    // a cama vem espelhada: a cabeceira fica junto do criado-mudo e da vela
    const tc = novo(), gc = tc.getContext('2d', { willReadFrequently: true }); cama(gc);
    c.save(); c.translate(396, 0); c.scale(-1, 1); c.drawImage(tc, 0, S); c.restore();
    c.save(); c.translate(0, S); criado(c); penteadeira(c); c.restore();
    bau(c); corte(c, 0, RH);
    iluminar(cv);
    luzJanela(c);
    // cantos escuros
    const g = c.createRadialGradient(RW * .55, RH * .55, 40, RW * .55, RH * .55, 210); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, 0, RW, RH);
    return cv;
  }
  const CORTINAS = [0, 1, 2, 3].map(f => { const cv = cortinas(f); iluminar(cv); return cv });

  /* o baú ao pé da cama: o único móvel fora da parede (dá chão e profundidade ao quarto) */
  function bau(c) {
    const { r, p } = pincel(c), x0 = 144, x1 = 172, yb = 130, yt = 119;
    sombraChao(c, (x0 + x1) / 2, yb + 1, 16, 3, .55);
    r(x0 - 1, yt - 1, x1 - x0 + 2, yb - yt + 2, TINTA);
    r(x0, yt + 4, x1 - x0, yb - yt - 4, MAD[3]); r(x0, yt + 4, x1 - x0, 1, MAD[1]); r(x0, yb - 1, x1 - x0, 1, MAD[1]); r(x0, yt + 4, 1, yb - yt - 4, MAD[5]);
    for (let x = x0 + 3; x < x1 - 2; x += 5) r(x, yt + 6, 1, yb - yt - 8, MAD[2]); // as tábuas
    // tampa abaulada
    for (let x = x0; x < x1; x++) { const u = (x + .5 - (x0 + x1) / 2) / ((x1 - x0) / 2), h = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2); r(x, yt + 2 - h, 1, 2 + h, MAD[4]); p(x, yt + 2 - h, MAD[6]); p(x, yt - 1 - h, TINTA); p(x, yt + 3, TINTA) }
    // cintas e cantoneiras douradas, a fechadura
    [x0 + 5, x1 - 7].forEach(x => { r(x, yt - 1, 2, yb - yt + 1, OURO[1]); r(x, yt - 1, 1, yb - yt + 1, OURO[2]) });
    const mx = (x0 + x1) >> 1; r(mx - 2, yt + 3, 4, 5, OURO[2]); r(mx - 2, yt + 3, 4, 1, OURO[3]); p(mx - 1, yt + 5, TINTA); p(mx - 1, yt + 6, TINTA);
    // uma echarpe carmim esquecida por cima
    [[3, 0, 3], [4, 0, 4], [5, 0, 4], [6, 0, 3], [7, 1, 3], [8, 1, 4], [8, 2, 3], [9, 3, 2], [9, 4, 3], [10, 5, 2]].forEach(([dx, dy, t]) => p(x0 + dx, yt - 1 + dy, CAR[t]));
  }
  /* o corte da casa de bonecas: a laje de nanquim nas bordas laterais */
  function corte(c, y0, h) { const { r } = pincel(c); [[0, 1], [RW - 3, -1]].forEach(([x, s]) => { r(x, y0, 3, h, TINTA); r(s > 0 ? x + 2 : x, y0, 1, h, MAD[4]) }) }

  // halo das velas: anéis somados à luz, mais claro perto da chama, some em pontilhado (dois tamanhos)
  // halo em anéis: miolo cheio, um anel mais fraco e só a borda em pontilhado que rareia (sem pontos nos eixos, que desenhavam um quadrado)
  function halo(d, sd, x, y, eixo) {
    if (d < 3 + sd) return 'rgba(255,200,120,.4)';
    if (d < 5 + sd) return 'rgba(255,165,80,.2)';
    if (d < 7 + sd && !eixo) { const q = .5 - (d - 5 - sd) / 2 * .38; if (((x * 7 + y * 13) % 16) / 16 < q) return 'rgba(255,150,60,.16)' }
    return null;
  }
  const HALOS = [0, 1].map(sd => {
    const h = document.createElement('canvas'); h.width = h.height = 64; const g = h.getContext('2d');
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 31.5, y - 31.5), eixo = Math.abs(x - 31.5) < 1 || Math.abs(y - 31.5) < 1;
      const cor = halo(d, sd, x, y, eixo); if (cor) { g.fillStyle = cor; g.fillRect(x, y, 1, 1) } }
    return h;
  });

  /* objetos vivos: chamas (4 quadros, cada vela no seu tempo), halos, cortinas, ponteiro do relógio, seta da escada */
  const chamas = VELAS.map(() => ({ q: 0, t: 0, h: 0 }));
  function vivo(ctx, t, c, calmo) {
    const fase = calmo ? 0 : Math.floor(t / 696) % 4; // múltiplo da batida de 87 ms do boneco
    ctx.drawImage(CORTINAS[fase], -c, 0);
    // ponteiro dos segundos dá um tique por segundo; o dos minutos fica parado (é noite funda)
    const rx = RELOGIO[0], ry = RELOGIO[1] + S, seg = calmo ? 0 : Math.floor(t / 5000) % 12, ang = seg / 12 * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = MAD[0]; ctx.fillRect(rx - c, ry - 3, 1, 3); ctx.fillRect(rx - c - 2, ry, 2, 1);
    ctx.fillStyle = CAR[3]; for (let k = 1; k <= 3; k++) ctx.fillRect(Math.round(rx - c + Math.cos(ang) * k), Math.round(ry + Math.sin(ang) * k), 1, 1);
    ctx.fillStyle = OURO[3]; ctx.fillRect(rx - c, ry, 1, 1);
    // velas: o halo soma luz (modo "lighter"), a chama por cima
    ctx.globalCompositeOperation = 'lighter';
    VELAS.forEach(([vx, vy], i) => { const ch = chamas[i]; if (!calmo && t > ch.t) { ch.q = Math.floor(Math.random() * 4); ch.t = t + 87 + Math.random() * 120; if (t > (ch.th || 0)) { ch.h = Math.random() < .5 ? 0 : 1; ch.th = t + 400 + Math.random() * 300 } } ctx.drawImage(HALOS[ch.h], vx - c + .5 - 32, vy - 32) });
    ctx.globalCompositeOperation = 'source-over';
    VELAS.forEach(([vx, vy], i) => {
      const q = chamas[i].q, x = vx - c, top = vy - 4;
      ctx.fillStyle = '#ffb85a'; ctx.fillRect(x - 1 + (q === 2 ? 1 : 0), top + 1 + (q % 2), 2 + (q === 1 ? 1 : 0), 3 - (q % 2));
      ctx.fillStyle = '#ffd27a'; ctx.fillRect(x + (q > 1 ? 0 : -1) + (q === 3 ? 1 : 0), top + (q === 3 ? 1 : 0), 1, 2);
      ctx.fillStyle = '#fff6d8'; ctx.fillRect(x - (q > 1 ? 1 : 0), top + 2, 1, 2);
    });
  }

  /* ---------------- a casa em corte (só no celular, onde sobra altura): o sótão em cima, a Sala embaixo ----------------
     Só a parte junto do quarto aparece (cerca de 30 px de cada faixa): é ali que fica o que importa. */
  const BANDA = 90;
  const laje = (r, y, madeiraEmCima) => { // a laje de nanquim com a madeira de um lado e o forro do outro
    if (madeiraEmCima) { r(0, y, RW, 2, MAD[4]); r(0, y, RW, 1, MAD[6]); r(0, y + 2, RW, 6, TINTA); r(0, y + 8, RW, 2, '#2a2420'); r(0, y + 8, RW, 1, '#3d352d') }
    else { r(0, y, RW, 2, MAD[4]); r(0, y + 1, RW, 1, MAD[2]); r(0, y + 2, RW, 6, TINTA); r(0, y + 8, RW, 2, '#3a2a22'); r(0, y + 9, RW, 1, OURO[1]) }
  };
  function corteCima() {
    const cv = document.createElement('canvas'); cv.width = RW; cv.height = BANDA; const c = cv.getContext('2d'), { r, p } = pincel(c);
    r(0, 0, RW, BANDA, '#050609');
    // o sótão: tábuas na parede do fundo, o telhado descendo nos dois cantos
    for (let x = 0; x < RW; x++) { const k = x % 9; r(x, 30, 1, 50, k === 0 ? '#07060a' : k === 1 ? '#1a120d' : (x >> 3) % 2 ? '#120c09' : '#100a08') }
    const telha = x => 30 + Math.floor(Math.max(0, Math.abs(x - 153) - 60) / 2);
    for (let x = 0; x < RW; x++) { const y = Math.round(telha(x)); r(x, 0, 1, y, '#050609'); r(x, y, 1, 3, MAD[3]); p(x, y, MAD[5]); p(x, y + 3, TINTA) }
    for (let x = 18; x < RW; x += 34) { const y = Math.round(telha(x)); r(x, y + 3, 3, 80 - y - 3, '#1a100a'); r(x, y + 3, 1, 80 - y - 3, MAD[3]) } // os pilares do telhado
    // o óculo com a lua e o feixe no pó
    const ox = 238, oy = 67;
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, y); if (d < 8.4) p(ox + x, oy + y, d > 7.2 ? TINTA : d > 6 ? MAD[4] : (x === 0 || y === 0) ? TINTA : y < 0 ? '#243a66' : '#1f3158') }
    p(ox + 3, oy - 3, '#f4ecd4'); p(ox + 4, oy - 3, '#c9c2ae'); p(ox + 3, oy - 2, '#e6dfca'); p(ox - 3, oy - 4, '#9fb6e6'); p(ox + 2, oy + 3, '#9fb6e6');
    // o que se guarda lá em cima: dois baús, um quadro virado, uma cadeira de balanço
    [[262, 70, 18, 10], [58, 71, 15, 9]].forEach(([x, y, w, h]) => { r(x - 1, y - 2, w + 2, h + 2, TINTA); r(x, y, w, h, MAD[2]); r(x, y - 1, w, 2, MAD[3]); r(x, y - 1, w, 1, MAD[5]); r(x + 3, y - 1, 1, h + 1, OURO[0]); r(x + w - 4, y - 1, 1, h + 1, OURO[0]); r((x + w / 2) | 0, y + 1, 2, 3, OURO[1]) });
    // um espelho de pé coberto por um lençol (o pano cai em dobras; só o pé de madeira aparece)
    const LX = 205; // o óculo fica à direita: só a borda do pano daquele lado pega a lua
    for (let y = 59; y < 78; y++) { const w = 5 + Math.round((y - 56) * .32), x0 = LX - w; for (let x = x0; x <= LX + w; x++) { const e = x === x0 || x === LX + w || y === 59, dob = (x - x0 + (y >> 2)) % 5 === 0; p(x, y, e ? TINTA : x === LX + w - 1 ? '#5a5448' : dob ? '#28251f' : (x < LX ? '#3e3a33' : '#302d27')) } }
    r(199, 78, 2, 2, MAD[3]); r(210, 78, 2, 2, MAD[3]);
    for (let k = 0; k < 9; k++) { p(120 + k, 79 - Math.round(Math.sin(k / 8 * Math.PI) * 1.5), MAD[3]) } r(122, 66, 1, 12, MAD[3]); r(127, 66, 1, 12, MAD[3]); r(122, 66, 6, 1, MAD[4]); r(122, 71, 6, 2, MAD[3]);
    // o piso do sótão é o teto do quarto
    laje(r, 80, true);
    corte(c, 0, BANDA);
    return cv;
  }
  function corteBaixo() {
    const cv = document.createElement('canvas'); cv.width = RW; cv.height = BANDA; const c = cv.getContext('2d'), { r, p } = pincel(c);
    laje(r, 0, false);
    if (window.SALA) { // a Sala de verdade, lá embaixo: o alto dela (o lustre, o retrato, a escada subindo), mais escura
      c.drawImage(window.SALA.fundo, 0, 0, RW, BANDA - 10, 0, 10, RW, BANDA - 10); c.fillStyle = 'rgba(5,6,9,.38)'; c.fillRect(0, 10, RW, BANDA - 10);
      r(0, 10, RW, 1, OURO[1]); corte(c, 0, BANDA); return cv;
    }
    // a Sala lá embaixo: papel de parede vinho no escuro, o lustre aceso esquentando o meio
    const LX = 232, LY = 22;
    const im = c.createImageData(RW, BANDA - 10), d = im.data;
    for (let y = 0; y < BANDA - 10; y++) for (let x = 0; x < RW; x++) {
      const Y = y + 10, k = Math.max(0, 1 - Math.hypot((x - LX) * .55, (Y - LY) * 1.1) / 46), dam = ((x + (Y >> 3) * 4) % 12 < 2 && Y % 8 < 5) || ((x + 6 + (Y >> 3) * 4) % 12 === 6 && Y % 8 === 2);
      const t = k > .55 ? 3 : k > .3 ? ((x + Y) % 2 ? 3 : 2) : k > .14 ? 2 : k > .06 && (x + Y) % 2 ? 2 : 1;
      const cor = [[0, 0, 0], [24, 13, 12], [44, 22, 16], [66, 34, 22]][t], dd = dam ? (t > 1 ? 14 : 8) : 0, i = (y * RW + x) * 4;
      d[i] = cor[0] + dd; d[i + 1] = cor[1] + dd * .4; d[i + 2] = cor[2] + dd * .3; d[i + 3] = 255;
    }
    c.putImageData(im, 0, 10);
    r(0, 10, RW, 1, OURO[1]); for (let x = 1; x < RW; x += 4) p(x, 11, OURO[0]); // a moldura dourada do forro
    // a lareira (o tampo de pedra e a brasa embaixo), o encosto do sofá e um retrato na parede
    r(96, 30, 52, 4, '#2c2620'); r(96, 30, 52, 1, '#4a4136'); r(100, 34, 44, 3, '#1c1814'); for (let x = 104; x < 140; x++) if (x % 2) p(x, 37, '#5a2a10');
    for (let x = 176; x < 218; x++) { const u = (x - 197) / 21, top = 27 + Math.round(Math.abs(u) ** 3 * -2 + 1); p(x, top - 1, TINTA); r(x, top, 1, 37 - top, CAR[1]); p(x, top, CAR[3]) } // o encosto em curva
    for (let x = 180; x < 214; x += 5) for (const y of [30, 33]) { p(x + (y === 33 ? 2 : 0), y, CAR[0]); p(x + 1 + (y === 33 ? 2 : 0), y, CAR[2]) } // capitonê: botões afundados
    [[172, 1], [218, -1]].forEach(([x, s]) => { r(x, 30, 4, 7, CAR[1]); r(x + (s > 0 ? 0 : 1), 28, 3, 2, CAR[2]); p(x + (s > 0 ? 1 : 2), 28, CAR[4]); r(x, 37, 4, 1, TINTA); p(x + (s > 0 ? 0 : 3), 30, CAR[3]) }); // os braços enrolados
    r(266, 12, 24, 20, OURO[1]); r(267, 13, 22, 18, OURO[0]); r(268, 14, 20, 16, '#120d0a'); p(266, 12, OURO[3]); p(289, 12, OURO[2]);
    // o retrato: uma senhora de preto, o rosto pego pela luz do lustre (que vem da esquerda)
    r(273, 24, 10, 6, '#1e1412'); r(271, 27, 14, 3, '#1e1412'); r(276, 23, 4, 1, MAR[1]);
    r(275, 17, 5, 6, '#2a1c16'); r(276, 18, 3, 4, '#8a6a52'); r(276, 18, 2, 2, '#b08a6a'); p(278, 21, '#5a4234'); r(274, 16, 7, 2, '#1a1210'); p(274, 18, '#1a1210');
    // o lustre aceso: corrente, braços de latão, quatro velas
    for (let y = 10; y < LY - 3; y++) p(LX, y, y % 2 ? OURO[1] : OURO[0]);
    r(LX - 11, LY, 23, 2, OURO[1]); r(LX - 11, LY, 23, 1, OURO[2]); r(LX - 2, LY + 2, 5, 3, OURO[1]); p(LX, LY + 5, OURO[2]); r(LX - 1, LY - 3, 3, 3, OURO[1]);
    [-11, -5, 5, 11].forEach(dx => { const x = LX + dx; r(x - 1, LY - 1, 3, 1, OURO[2]); r(x, LY - 4, 1, 3, MAR[3]); p(x, LY - 5, '#ffb85a'); p(x, LY - 6, '#fff6d8'); [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1], [-1, 1], [1, 1], [-3, -1], [3, -1]].forEach(([a, b], k) => { if (k < 7 || (x & 1)) p(x + a, LY - 5 + b, k < 3 ? '#7a3a1c' : '#5a2a14') }) });
    corte(c, 0, BANDA);
    return cv;
  }

  // o que dá para usar: área de toque (em pixels do quarto), onde o boneco para e o que acontece
  const OBJETOS = [
    { id: 'penteadeira', nome: 'Penteadeira', perto: 'da penteadeira', x: 260, y: 28, w: 40, h: 86, ponto: [280, 128], usa: true },
    { id: 'escada', nome: 'Escada para a Sala', perto: 'da escada', x: 4, y: 4, w: 36, h: 108, ponto: [22, 128], porta: 'sala' },
    { id: 'armario', nome: 'Guarda-roupa', perto: 'do guarda-roupa', x: 39, y: 0, w: 58, h: 112, ponto: [68, 128], usa: true },
    { id: 'janela', nome: 'Janela', perto: 'da janela', x: 98, y: 12, w: 48, h: 80, ponto: [121, 128] },
    { id: 'relogio', nome: 'Relógio', perto: 'do relógio', x: 196, y: 37, w: 17, h: 18, ponto: [204, 128] },
    { id: 'bau', nome: 'Baú', perto: 'do baú', x: 142, y: 112, w: 32, h: 20, ponto: [158, 138] },
    { id: 'cama', nome: 'Cama', perto: 'da cama', x: 155, y: 20, w: 85, h: 94, ponto: [214, 128] },
    { id: 'criado', nome: 'Vela', perto: 'da vela', x: 241, y: 54, w: 20, h: 58, ponto: [251, 128] }
  ];

  let cima = null, baixo = null;
  /* o fundo do espelho (criador): a mesma parede, o tampo da penteadeira sob o oval com duas velas, o assoalho sob o espelho de pé.
     L (em pixels desta escala): ox, ow (o oval), ob (base do oval), chao (onde o espelho de pé se apoia). */
  function cenaEspelho(w, h, L) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }), { r, p } = pincel(c);
    const chao = L.chao, lam = Math.min(chao - 10, L.ob + 4) - 14;
    r(0, 0, w, lam, NOI[2]); damasco(r, w, 2 + ((lam - 2) % 16), lam - 3);
    r(0, lam - 3, w, 1, '#0b0f1c'); r(0, lam - 2, w, 1, OURO[3]); r(0, lam - 1, w, 1, OURO[1]);
    if (L.cornija && lam > 60) { r(0, 0, w, 5, '#0b0f1c'); r(0, 5, w, 1, MAD[3]); r(0, 6, w, 1, OURO[1]); r(0, 7, w, 1, '#0b0f1c'); for (let x = 0; x < w; x += 6) { r(x + 2, 2, 3, 2, MAD[3]); r(x + 2, 2, 3, 1, MAD[5]) } } // a cornija, quando a parede é alta
    r(0, lam, w, chao - lam, '#1d1512');
    for (let x = -6; x < w; x += 24) { const hh = chao - lam - 8; r(x, lam, 1, chao - lam, '#120c0a'); r(x + 1, lam, 1, chao - lam, '#2b201b'); if (hh > 3) { r(x + 5, lam + 4, 15, hh, '#241a16'); r(x + 5, lam + 4, 15, 1, '#33261f'); r(x + 5, lam + 4, 1, hh, '#2e221c'); r(x + 5, lam + 3 + hh, 15, 1, '#120c0a') } }
    r(0, chao - 2, w, 1, '#3a2b22'); r(0, chao - 1, w, 1, '#0c0807');
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = chao, row = 0; y < h; y += 5, row++) { r(0, y, w, 5, row % 2 ? '#4a3022' : '#4e3224'); r(0, y, w, 1, '#57392a'); r(0, y + 4, w, 1, '#33211a'); let x = -Math.floor(rnd() * 60); while (x < w) { const pw = 52 + Math.floor(rnd() * 40); r(x + pw, y, 1, 5, '#22160f'); r(x + pw + 1, y + 1, 1, 3, '#5a3c2c'); x += pw + 1 } }
    r(0, chao, w, 2, 'rgba(0,0,0,.4)');
    // a penteadeira: o tampo sob o oval, a gaveta, as pernas torneadas até o chão
    const x0 = L.ox - 12, x1 = L.psX !== undefined && L.psX < L.ox + L.ow + 12 ? L.psX + 10 : L.ox + L.ow + 12, top = L.ob - 2, gav = top + 4; // o tampo passa por trás do espelho de pé (que está mais à frente)
    if (L.psX !== undefined) { const sx = L.psX + L.psW / 2; for (let y = 0; y < 3; y++) for (let x = -16 + y * 2; x <= 16 - y * 2; x++) if ((x + y) % 2 === 0 || Math.abs(x) < 10) p(sx + x, chao - 1 + y, 'rgba(0,0,0,.5)') }
    r(x0 - 1, top - 1, x1 - x0 + 2, 5, TINTA); r(x0, top, x1 - x0, 3, MAD[4]); r(x0, top, x1 - x0, 1, MAD[6]); r(x0, top + 2, x1 - x0, 1, MAD[2]);
    if (gav + 7 < chao) { r(x0 + 2, gav, x1 - x0 - 4, 7, TINTA); r(x0 + 3, gav, x1 - x0 - 6, 6, MAD[4]); r(x0 + 3, gav, x1 - x0 - 6, 1, MAD[6]); r(x0 + 3, gav + 5, x1 - x0 - 6, 1, OURO[1]); [1 / 3, 2 / 3].forEach(f => { const m = Math.round(L.ox + L.ow * f); r(m - 1, gav + 2, 3, 2, OURO[3]); p(m - 1, gav + 2, OURO[4]); p(m, gav + 4, TINTA) }) }
    [L.ox + Math.round(8 * L.ow / 80), L.ox + L.ow - 3 - Math.round(8 * L.ow / 80)].forEach(x => { for (let y = gav + 7; y < chao + 2; y++) { const tor = (y - gav) % 6 === 0; r(x - (tor ? 1 : 0), y, 3 + (tor ? 2 : 0), 1, TINTA); r(x, y, 3, 1, tor ? MAD[5] : MAD[3]); p(x, y, MAD[5]) } });
    // as duas velas nos castiçais, dos lados do oval
    const s0 = L.ow / 80, dv = Math.round((L.cornija ? 1 : 3) * s0), velas = [[L.ox + dv, top - 1], [L.ox + L.ow - 1 - dv, top - 1]]; // no celular a vela entra um pouco atrás da moldura, longe da borda da tela // nos cantos livres sob o oval
    velas.forEach(([vx, vy]) => { r(vx - 3, vy - 1, 7, 2, TINTA); r(vx - 2, vy - 1, 5, 1, OURO[2]); r(vx - 1, vy - 4, 3, 3, OURO[1]); p(vx - 1, vy - 4, OURO[3]); r(vx - 2, vy - 5, 5, 1, OURO[2]); r(vx - 1, vy - 13, 3, 8, MAR[3]); r(vx - 1, vy - 13, 1, 8, MAR[4]); p(vx + 1, vy - 9, MAR[2]); p(vx, vy - 14, TINTA) });
    // a luz: tudo no escuro, as velas esquentam em faixas (pontilhado na borda), como no quarto
    const im = c.getImageData(0, 0, w, h), d = im.data, BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let l = 0; velas.forEach(([vx, vy]) => { const dd = Math.hypot((x - vx) * .8, y - vy + 16); l += Math.max(0, 1 - dd / 70) ** 1.4 }); l = Math.min(1, l);
      const b = Math.min(3, Math.floor(l * 4 + BY[y & 3][x & 3] / 16 - .3)), F = [[.42, .42, .52], [.62, .58, .6], [.86, .76, .7], [1.06, .92, .78]][Math.max(0, b)], i = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) { const v = d[i + k] * F[k]; d[i + k] = v > 196 ? 196 + (v - 196) * .35 : v }
    }
    c.putImageData(im, 0, 0);
    // as chamas (por cima da luz) e um halo pequeno e quente
    velas.forEach(([vx, vy]) => { const fy = vy - 18; c.globalCompositeOperation = 'lighter'; for (let yy = -7; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) { const cor = halo(Math.hypot(xx, yy), 0, xx + 8, yy + 8, xx === 0 || yy === 0); if (cor) { c.fillStyle = cor; c.fillRect(vx + xx, fy + 2 + yy, 1, 1) } } c.globalCompositeOperation = 'source-over';
      r(vx - 1, fy + 1, 3, 3, '#ffb85a'); r(vx, fy, 1, 2, '#ffd27a'); p(vx, fy + 2, '#fff6d8') });
    return cv;
  }

  window.QUARTO = { RW, RH, PAREDE, BANDA, get CIMA() { return cima || (cima = corteCima()) }, get BAIXO() { return baixo || (baixo = corteBaixo()) },
    CHAO: [14, 290, 128, 154], cenaEspelho, ESPELHO, VELAS, OBJETOS, fundo: fundo(), vivo, faixa, FAIXAS };
})();
