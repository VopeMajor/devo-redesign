/* DEVO v3 — a Sala (térreo), pintada em pixel por código, no mesmo molde do Quarto.
   Um cômodo de 306×160: a escada que sobe para o Quarto, a porta de entrada (o Galo entra por ela), o relógio de pé,
   a lareira acesa com o retrato da senhora, o sofá capitonê sob o lustre e a passagem para a cozinha.
   A luz é feita no fim, pixel a pixel: o fogo manda no meio, o lustre esquenta o sofá, a cozinha brilha no arco
   e a lua entra fria pela bandeira da porta. */
(function () {
  const RW = 306, RH = 160, PAREDE = 94;
  const MAD = ['#0c0806', '#1a100a', '#2b1a12', '#3a2418', '#4e3020', '#6e4a34', '#8a5e42'];
  const OURO = ['#3d2f12', '#8c7239', '#bb9e5e', '#e6d3a0', '#fff3cc'];
  const CAR = ['#1e060b', '#4a0d17', '#6c1322', '#8e1b2c', '#b02a3e', '#c43a4c'];
  const MAR = ['#5e574a', '#8f8672', '#bfb39a', '#dcd0b4', '#efe6d0', '#fffbf2'];
  const NOI = ['#07090f', '#0f1626', '#151d33', '#1d2744', '#263252', '#34436a', '#4e5f90'];
  const PED = ['#14110f', '#24201c', '#363029', '#4a4238', '#625849', '#7d7260', '#9a8e78']; // a pedra da lareira
  const TINTA = '#07090f';
  // fontes de luz: o fogo, as velas do consolo, as do lustre, a boca da cozinha; a lua pela bandeira
  const FOGO = [177, 80];
  const VELAS = [[151, 36], [203, 36]];
  const LUSTRE = [242, 22], VELAS_L = [-12, -6, 0, 6, 12].map(d => [242 + d, d === 0 ? 13 : Math.abs(d) === 6 ? 15 : 17]);
  const COZ = [285, 72];
  const LUA = [103, 22];

  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') };
  const novo = (w = RW, h = RH) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv };
  const pincel = c => {
    const r = (x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(x, y, w, h) };
    const p = (x, y, cor) => r(x, y, 1, 1, cor);
    const elipse = (cx, cy, rx, ry, f) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2; if (d <= 1) f(x, y, d) } };
    return { r, p, elipse };
  };
  const sombraChao = (c, cx, cy, rx, ry, a = .45) => { c.fillStyle = `rgba(7,9,15,${a})`; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill() };

  /* ---------------- a parede: papel vinho com lírios, friso dourado e lambri ---------------- */
  // o lírio: 11×15, em contraste baixo; um em cada quatro com o miolo dourado gasto
  const LIRIO = ['.....b.....', '....bBb....', '...bBBBb...', '..b.bBb.b..', '.bB..s..Bb.', '..bb.s.bb..', '.....s.....', '..l..s..l..', '.lLl.s.lLl.', '..ll.s.ll..', '....lsl....', '.....s.....', '....s.s....', '...s...s...', '..s.....s..'];
  function papel(r, w, y0, y1) {
    for (let j = 0, y = y0; y < y1; y += 17, j++) for (let i = 0, x = (j % 2) * 7 - 7; x < w; x += 14, i++) {
      const ouro = (i + j * 2) % 4 === 0, C = { b: '#40161f', B: ouro ? '#5a3d22' : '#4c1a25', s: '#361219', l: '#3a141c', L: '#431821' };
      LIRIO.forEach((l, dy) => { if (y + dy < y1) [...l].forEach((ch, dx) => { if (C[ch]) r(x + dx, y + dy, 1, 1, C[ch]) }) });
    }
  }
  function parede(c) {
    const { r } = pincel(c);
    r(0, 0, RW, 74, '#2c0f16');
    // listras finas do papel (dão o ritmo vertical de sala de visitas)
    for (let x = 3; x < RW; x += 14) r(x, 9, 1, 64, '#33121a');
    papel(r, RW, 10, 70);
    // cornija com dentículos dourados (a mesma do Quarto: a casa é uma só)
    r(0, 0, RW, 5, '#0b0f1c'); r(0, 5, RW, 1, MAD[3]); r(0, 6, RW, 1, OURO[1]); r(0, 7, RW, 1, '#0b0f1c');
    for (let x = 0; x < RW; x += 6) { r(x + 2, 2, 3, 2, MAD[3]); r(x + 2, 2, 3, 1, MAD[5]) }
    for (let x = 0; x < RW; x += 2) r(x, 8, 1, 1, '#1a0a0e');
    // friso dourado e lambri com almofadas
    r(0, 74, RW, 20, '#1d1512');
    for (let x = -6; x < RW; x += 24) { r(x, 74, 1, 20, '#120c0a'); r(x + 1, 74, 1, 20, '#2b201b'); r(x + 5, 78, 15, 12, '#241a16'); r(x + 5, 78, 15, 1, '#33261f'); r(x + 5, 78, 1, 12, '#2e221c'); r(x + 5, 89, 15, 1, '#120c0a'); r(x + 19, 78, 1, 12, '#140e0c') }
    r(0, 73, RW, 1, OURO[1]); r(0, 72, RW, 1, OURO[3]); r(0, 71, RW, 1, '#0b0f1c'); r(0, 93, RW, 1, '#0c0807'); r(0, 92, RW, 1, '#3a2b22');
  }

  /* ---------------- o assoalho: taco em espinha de peixe ---------------- */
  function assoalho(c) {
    const { p, r } = pincel(c);
    const TONS = ['#4b3123', '#4e3224', '#503425', '#4a3022'];
    for (let y = PAREDE; y < RH; y++) for (let x = 0; x < RW; x++) {
      const col = Math.floor(x / 8), u = x % 8, s = col % 2 ? u : 7 - u, k = y + (s >> 1), id = Math.floor(k / 4) * 7 + col * 3;
      let cor = TONS[(id % 4 + 4) % 4];
      if (k % 4 === 0) cor = mix(cor, '#33211a', .6); else if (k % 4 === 1) cor = mix(cor, '#6a4a36', .18);
      if (u === 0) cor = mix(cor, '#22160f', .7);
      if ((x * 13 + y * 7) % 23 === 0 && u > 1 && k % 4 > 1) cor = '#41291e'; // veio
      p(x, y, cor);
    }
    r(0, PAREDE, RW, 2, 'rgba(0,0,0,.4)');
  }

  /* ---------------- a escada que sobe para o Quarto (encostada na parede, de lado) ---------------- */
  const ESC = { x0: 6, x1: 77, degraus: 16 }; // do chão (à direita) até o forro (à esquerda)
  function escada(c) {
    const { r, p } = pincel(c);
    const n = ESC.degraus, run = (ESC.x1 - ESC.x0) / n, alt = (PAREDE - 6) / n;
    // o vão de baixo da escada: almofadas e uma portinha em arco (o armário de vassouras)
    for (let k = 0; k < n; k++) {
      const xa = Math.round(ESC.x1 - (k + 1) * run), xb = Math.round(ESC.x1 - k * run), yt = Math.round(PAREDE - (k + 1) * alt);
      r(xa, yt + 5, xb - xa, PAREDE - yt - 5, '#22160f');
    }
    const px0 = 44, px1 = 60; // a portinha
    for (let y = 70; y < PAREDE; y++) for (let x = px0; x < px1; x++) { const u = (x + .5 - (px0 + px1) / 2) / ((px1 - px0) / 2), ya = 70 + 6 - 6 * Math.sqrt(Math.max(0, 1 - u * u)); if (y < ya) continue; const e = y < ya + 1 || x === px0 || x === px1 - 1; p(x, y, e ? TINTA : x < px0 + 2 ? MAD[4] : (x - px0) % 5 === 0 ? MAD[2] : MAD[3]) }
    r(px1 - 4, 84, 2, 2, OURO[2]); p(px1 - 4, 84, OURO[4]);
    // degraus: espelho escuro, piso com quina clara, um friso de tapete carmim no meio (a passadeira)
    for (let k = 0; k < n; k++) {
      const xa = Math.round(ESC.x1 - (k + 1) * run), xb = Math.round(ESC.x1 - k * run) + 1, yt = Math.round(PAREDE - (k + 1) * alt), yb = Math.round(PAREDE - k * alt);
      r(xa - 1, yt - 1, xb - xa + 2, 2, TINTA);
      r(xa, yt, xb - xa, 2, MAD[5]); r(xa, yt, xb - xa, 1, MAD[6]);
      r(xa, yt + 2, xb - xa, yb - yt - 2, MAD[2]); r(xa, yb - 1, xb - xa, 1, MAD[1]);
      // a passadeira carmim desce pelo meio do degrau, presa por uma vareta dourada
      r(xa + 1, yt, Math.max(1, xb - xa - 2), 1, CAR[4]); r(xa + 1, yt + 1, Math.max(1, xb - xa - 2), yb - yt - 1, CAR[2]); r(xa + 1, yt + 1, 1, yb - yt - 1, CAR[3]);
      r(xa, yb - 1, xb - xa, 1, OURO[1]);
    }
    // a lateral (a viga que segura os degraus), em diagonal
    for (let x = ESC.x0; x <= ESC.x1 + 1; x++) { const y = Math.round(PAREDE + 4 - (ESC.x1 + 1 - x) / run * alt); for (let k = 0; k < 4; k++) if (y + k < PAREDE) p(x, y + k, k === 0 ? MAD[5] : k === 3 ? TINTA : MAD[3]) }
    // corrimão: corre paralelo aos degraus, com balaústres torneados a cada dois degraus
    const corr = x => PAREDE - 22 - (ESC.x1 - 2 - x) / run * alt;
    for (let k = 1; k < n; k += 2) {
      const x = Math.round(ESC.x1 - (k + .5) * run), yt = Math.round(PAREDE - (k + 1) * alt), yc = Math.round(corr(x));
      for (let y = yc + 2; y < yt; y++) { const tor = (y - yc) % 6 === 3; p(x, y, tor ? MAD[6] : MAD[4]); if (tor) { p(x - 1, y, TINTA); p(x + 1, y, MAD[2]) } }
    }
    for (let x = ESC.x0 + 2; x <= ESC.x1 - 1; x++) { const y = Math.round(corr(x)); if (y < 8) continue; p(x, y - 1, TINTA); p(x, y, MAD[6]); p(x, y + 1, MAD[4]); p(x, y + 2, TINTA) }
    // o pilar do começo com a bola dourada (o mesmo do Quarto)
    const nx = ESC.x1 - 1, ny = PAREDE - 26;
    r(nx - 2, ny, 6, PAREDE - ny, TINTA); r(nx - 1, ny + 1, 4, PAREDE - ny - 1, MAD[3]); r(nx - 1, ny + 1, 1, PAREDE - ny - 1, MAD[5]); r(nx + 2, ny + 1, 1, PAREDE - ny - 1, MAD[1]);
    for (let y = ny + 6; y < PAREDE; y += 7) { r(nx - 2, y, 6, 1, MAD[5]); r(nx - 2, y + 1, 6, 1, MAD[1]) }
    r(nx - 2, ny - 4, 6, 4, OURO[1]); r(nx - 1, ny - 5, 4, 5, OURO[2]); r(nx - 1, ny - 5, 2, 2, OURO[4]); p(nx + 2, ny - 2, OURO[0]);
    // lá em cima a escada some no forro: o vão do andar de cima, com a luz das velas do Quarto
    for (let y = 0; y < 10; y++) for (let x = ESC.x0; x < ESC.x0 + 26; x++) { const g = Math.max(0, 1 - Math.abs(x - ESC.x0 - 13) / 14) * (1 - y / 12); p(x, y, y === 9 ? TINTA : g > .5 && (x + y) % 2 ? '#3a1e12' : g > .3 ? '#24120c' : '#100806') }
    r(ESC.x0 - 1, 9, 28, 1, OURO[1]);
  }

  /* ---------------- a porta de entrada: duas folhas em arco, bandeira de vitral, aldrava de latão ---------------- */
  const PORTA = { x0: 89, x1: 117, topo: 14 };
  function porta(c) {
    const { r, p } = pincel(c);
    const { x0, x1, topo } = PORTA, mx = (x0 + x1) / 2, rr = (x1 - x0) / 2, base = PAREDE;
    const arco = (x, R, t) => { const u = (x + .5 - mx) / R; return Math.abs(u) > 1 ? 1e9 : t + R - R * Math.sqrt(1 - u * u) };
    // alizar de madeira com aduelas e a pedra-chave dourada
    for (let y = topo - 6; y < base; y++) for (let x = x0 - 6; x < x1 + 6; x++) {
      if (y < arco(x, rr + 6, topo - 6)) continue; const dentro = x >= x0 && x < x1 && y >= arco(x, rr, topo); if (dentro) continue;
      const borda = y < arco(x, rr + 6, topo - 6) + 1 || x === x0 - 6 || x === x1 + 5;
      p(x, y, borda ? TINTA : x < mx ? (x === x0 - 5 ? MAD[6] : MAD[4]) : (x === x1 + 4 ? MAD[2] : MAD[3]));
    }
    for (let x = x0 - 2; x < x1 + 2; x++) { const y = Math.round(arco(x, rr + 2, topo - 2)); if (y < 1e8) p(x, y, OURO[1]) }
    r(mx - 3, topo - 8, 6, 6, OURO[2]); r(mx - 3, topo - 8, 6, 1, OURO[3]); r(mx - 2, topo - 6, 2, 2, OURO[4]); r(mx - 3, topo - 3, 6, 1, OURO[0]);
    // a bandeira: meia-lua de vidro com o vitral em leque (carmim e ouro) e a noite atrás
    const yb = topo + rr; // onde o arco vira reto: ali começa a madeira
    for (let y = topo; y < yb; y++) for (let x = x0; x < x1; x++) {
      if (y < arco(x, rr, topo)) continue;
      const ang = Math.atan2(yb - y, x + .5 - mx), raio = Math.hypot(x + .5 - mx, yb - y), fat = Math.floor((ang / Math.PI) * 7);
      const chumbo = Math.abs(((ang / Math.PI) * 7) - Math.round((ang / Math.PI) * 7)) < .09 * (6 / Math.max(2, raio)) || Math.abs(raio - 6) < .6;
      let cor = raio < 6 ? (raio < 3 ? OURO[2] : '#0f1626') : fat % 2 ? (y < yb - 9 ? '#8e1b2c' : '#6c1322') : (y < yb - 9 ? '#a08544' : '#7a6434');
      if (chumbo) cor = TINTA;
      p(x, y, cor);
    }
    r(x0, yb, x1 - x0, 2, TINTA); r(x0, yb + 2, x1 - x0, 1, OURO[1]);
    // as duas folhas: almofadas altas e baixas, encaixe escuro em cima e à esquerda
    [[x0, Math.floor(mx)], [Math.ceil(mx), x1]].forEach(([a, b], k) => {
      r(a, yb + 3, b - a, base - yb - 3, MAD[3]); r(a, yb + 3, 1, base - yb - 3, MAD[5]); r(b - 1, yb + 3, 1, base - yb - 3, MAD[1]);
      const almofada = (ya, yz) => { for (let y = ya; y < yz; y++) for (let x = a + 3; x < b - 3; x++) p(x, y, y === ya || x === a + 3 ? MAD[1] : y === yz - 1 || x === b - 4 ? MAD[5] : MAD[4]) };
      almofada(yb + 6, yb + 34); almofada(yb + 38, base - 6);
      // um losango de latão no meio da almofada de cima
      const lx = (a + b) >> 1, ly = yb + 20; for (let d = -2; d <= 2; d++) { const w = 2 - Math.abs(d); p(lx - w, ly + d, OURO[1]); p(lx + w, ly + d, OURO[2]) } p(lx, ly, OURO[3]);
    });
    r(Math.floor(mx) - 1, yb + 3, 2, base - yb - 3, TINTA);
    // a aldrava (argola com a cabeça de leão estilizada), a fechadura e as dobradiças
    const ax = Math.floor(mx) + 4, ay = yb + 38;
    r(ax - 1, ay - 3, 4, 3, OURO[2]); p(ax, ay - 3, OURO[4]); p(ax + 1, ay - 2, OURO[0]);
    [[-1, 0], [3, 0], [-1, 1], [3, 1], [0, 2], [2, 2], [1, 3]].forEach(([dx, dy]) => p(ax + dx, ay + dy, OURO[2])); p(ax - 1, ay, OURO[3]);
    r(Math.floor(mx) - 4, ay + 4, 2, 3, OURO[1]); p(Math.floor(mx) - 4, ay + 4, OURO[3]); p(Math.floor(mx) - 3, ay + 6, TINTA);
    [yb + 8, base - 12].forEach(y => { r(x0, y, 3, 2, OURO[1]); r(x1 - 3, y, 3, 2, OURO[1]) });
    // soleira de pedra
    r(x0 - 6, base - 2, x1 - x0 + 12, 2, PED[4]); r(x0 - 6, base - 2, x1 - x0 + 12, 1, PED[5]);
  }
  // o capacho na frente da porta (no chão)
  function capacho(c) {
    const { r, p } = pincel(c), x0 = 90, x1 = 116, y0 = 98, y1 = 104;
    r(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2, TINTA);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) p(x, y, y === y0 || y === y1 - 1 || x === x0 || x === x1 - 1 ? '#3a2416' : (x + y) % 3 === 0 ? '#5a3c22' : '#4e331c');
    r(x0 + 3, y0 + 2, x1 - x0 - 6, 1, CAR[2]); r(x0 + 3, y1 - 3, x1 - x0 - 6, 1, CAR[2]);
  }

  /* ---------------- o relógio de pé (o Tempo da casa): caixa alta, mostrador, pêndulo atrás do vidro ---------------- */
  const RELOGIO = { x0: 127, x1: 140, cx: 133, cy: 30, py: 50 };
  function relogio(c) {
    const { r, p, elipse } = pincel(c);
    const { x0, x1 } = RELOGIO, cx = RELOGIO.cx, cy = RELOGIO.cy;
    sombraChao(c, (x0 + x1) / 2, PAREDE + 1, 9, 2);
    // capitel em arco com a pinha dourada
    r(x0 - 2, 14, x1 - x0 + 4, 4, TINTA); r(x0 - 1, 15, x1 - x0 + 2, 2, MAD[4]); r(x0 - 1, 15, x1 - x0 + 2, 1, MAD[6]);
    for (let x = x0; x < x1; x++) { const u = (x + .5 - (x0 + x1) / 2) / ((x1 - x0) / 2), h = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 4); r(x, 14 - h, 1, h, MAD[3]); p(x, 14 - h, MAD[5]); p(x, 13 - h, TINTA) }
    r(cx - 1, 6, 3, 3, OURO[2]); p(cx, 5, OURO[3]); p(cx - 1, 6, OURO[4]);
    // a cabeça com o mostrador
    r(x0 - 1, 18, x1 - x0 + 2, 22, TINTA); r(x0, 19, x1 - x0, 20, MAD[3]); r(x0, 19, 1, 20, MAD[5]); r(x1 - 1, 19, 1, 20, MAD[1]);
    elipse(cx + .5, cy, 5.6, 5.6, (x, y, d) => p(x, y, d > .74 ? (x + y < cx + cy ? OURO[2] : OURO[1]) : y > cy + 2 ? '#bfae84' : '#d6c596'));
    elipse(cx + .5, cy, 5.6, 5.6, (x, y, d) => { if (d > .9) p(x, y, TINTA) });
    [[0, -4], [4, 0], [0, 4], [-4, 0]].forEach(([a, b]) => p(cx + a, cy + b, MAD[1]));
    // a cintura (mais estreita), com a portinha de vidro do pêndulo
    r(x0, 40, x1 - x0, 3, TINTA); r(x0 + 1, 40, x1 - x0 - 2, 1, OURO[1]);
    r(x0 + 1, 43, x1 - x0 - 2, 38, TINTA); r(x0 + 2, 43, x1 - x0 - 4, 37, MAD[3]); r(x0 + 2, 43, 1, 37, MAD[5]);
    r(x0 + 3, 46, x1 - x0 - 6, 30, '#120c0a'); r(x0 + 3, 46, x1 - x0 - 6, 1, MAD[1]); // o vidro escuro
    p(x0 + 4, 48, '#3e4c74'); p(x0 + 4, 49, '#2a3456'); p(x0 + 5, 47, '#3e4c74');
    // a base, com pés de garra
    r(x0 - 2, 80, x1 - x0 + 4, 12, TINTA); r(x0 - 1, 81, x1 - x0 + 2, 10, MAD[3]); r(x0 - 1, 81, x1 - x0 + 2, 1, MAD[6]); r(x0 - 1, 81, 1, 10, MAD[5]);
    r(x0 + 2, 84, x1 - x0 - 4, 5, MAD[4]); r(x0 + 2, 84, x1 - x0 - 4, 1, MAD[2]); p(cx, 86, OURO[2]);
    [x0 - 2, x1 - 1].forEach(x => { r(x, 91, 3, 3, TINTA); p(x + 1, 91, OURO[1]) });
  }

  /* ---------------- a lareira de pedra, o consolo e o retrato da senhora ---------------- */
  const LAR = { x0: 148, x1: 207, boca: [161, 194, 60, 92] };
  function lareira(c) {
    const { r, p } = pincel(c);
    const { x0, x1 } = LAR, [bx0, bx1, by0, by1] = LAR.boca, mx = (bx0 + bx1) / 2;
    sombraChao(c, (x0 + x1) / 2, PAREDE + 2, 34, 3, .5);
    // o retrato: moldura dourada larga, a senhora de preto com o rosto pego pelo fogo
    const fx0 = 159, fx1 = 196, fy0 = 10, fy1 = 46;
    r(fx0 - 1, fy0 - 1, fx1 - fx0 + 2, fy1 - fy0 + 2, TINTA);
    for (let y = fy0; y < fy1; y++) for (let x = fx0; x < fx1; x++) {
      const b = Math.min(x - fx0, fx1 - 1 - x, y - fy0, fy1 - 1 - y); if (b > 3) continue;
      p(x, y, b === 0 ? OURO[1] : b === 1 ? ((x + y) % 3 ? OURO[3] : OURO[2]) : b === 2 ? OURO[2] : OURO[0]);
    }
    [[fx0, fy0], [fx1 - 4, fy0], [fx0, fy1 - 4], [fx1 - 4, fy1 - 4]].forEach(([a, b]) => { r(a, b, 4, 4, OURO[2]); p(a + 1, b + 1, OURO[4]); p(a + 2, b + 2, OURO[1]) });
    const qx0 = fx0 + 4, qx1 = fx1 - 4, qy0 = fy0 + 4, qy1 = fy1 - 4;
    for (let y = qy0; y < qy1; y++) for (let x = qx0; x < qx1; x++) { const g = Math.hypot(x - (qx0 + 12), y - (qy0 + 8)) / 30; p(x, y, mix('#26322c', '#0b0f0e', Math.min(1, g))) } // o fundo do óleo, mais claro atrás da cabeça
    // a senhora: busto de três quartos, vestido preto de gola alta com renda, cabelo escuro partido ao meio e preso,
    // o rosto claro pego pelo fogo (luz de baixo, da esquerda), lábios carmim, pérolas e um camafeu
    const sx = Math.round((qx0 + qx1) / 2), hy = qy0 + 5; // hy: topo da cabeça
    const PEL = ['#4a3028', '#8a6450', '#b89276', '#d8b496', '#ecd2b4'];
    // ombros e o vestido, que se abre embaixo
    for (let y = hy + 19; y < qy1; y++) { const w = Math.min(14, 4 + (y - hy - 19) * 1.5); for (let x = Math.round(sx - w); x < sx + w; x++) p(x, y, (x + y) % 6 === 0 ? '#1c1418' : x < sx - w + 2 ? '#2a2026' : '#120c10') }
    // a gola alta de renda
    r(sx - 3, hy + 15, 6, 5, '#120c10'); for (let x = sx - 3; x < sx + 3; x++) { p(x, hy + 15, (x & 1) ? '#3a3036' : '#241c22'); p(x, hy + 19, (x & 1) ? '#3a3036' : '#241c22') }
    r(sx - 2, hy + 14, 4, 1, PEL[1]); // o pescoço que aparece
    // pérolas em dois fios e o camafeu
    for (let k = -5; k <= 5; k++) { if (k & 1) p(sx + k, hy + 21 + Math.round(k * k * .06), MAR[4]); if (Math.abs(k) < 4 && !(k & 1)) p(sx + k, hy + 23 + Math.round(k * k * .1), MAR[3]) }
    r(sx - 1, hy + 25, 3, 3, OURO[1]); p(sx, hy + 26, MAR[4]);
    // o rosto oval (8×11), mais claro do lado do fogo
    for (let y = 0; y < 11; y++) for (let x = 0; x < 8; x++) { const u = (x + .5 - 4) / 4, v = (y + .5 - 5) / 5.5, d = u * u + v * v * (v > 0 ? 1.25 : 1); if (d > 1) continue; p(sx - 4 + x, hy + 3 + y, d > .8 ? PEL[1] : u < -.2 ? PEL[4] : u < .35 ? PEL[3] : PEL[2]) }
    // o cabelo: risca no meio, dois bandôs fofos que emolduram o rosto e o coque redondo atrás (de três quartos, à direita)
    const CAB = ['#120a08', '#1e1410', '#3a2418'];
    for (let y = -1; y < 13; y++) for (let x = -6; x < 6; x++) {
      const u = (x + .5) / 6, v = (y + 1.5 - 5) / 6.5, fora = u * u + v * v * 1.1 > 1; if (fora) continue;
      const rosto = y > 2 && Math.abs(x + .5) < 3.6 && !(y < 5 && Math.abs(x + .5) > 2.5); if (rosto) continue;
      p(sx + x, hy + 1 + y, x === -1 && y < 3 ? CAB[2] : (x < -2 && y < 6 && (x + y) % 3 === 0) ? CAB[2] : (x + y) % 4 === 0 ? CAB[1] : CAB[0]);
    }
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 8) p(sx + 6 + x, hy + 2 + y, x + y < -1 ? CAB[2] : CAB[(x * y + 9) % 2]);
    p(sx + 5, hy - 1, OURO[3]); p(sx + 6, hy - 1, OURO[2]); // um grampo dourado no coque
    // olhos, sobrancelhas, nariz e boca (pequenos e calmos)
    p(sx - 2, hy + 7, '#1e1410'); p(sx + 1, hy + 7, '#1e1410'); p(sx - 3, hy + 6, PEL[1]); p(sx + 2, hy + 6, PEL[1]);
    p(sx - 2, hy + 8, PEL[2]); p(sx, hy + 9, PEL[1]); p(sx - 1, hy + 11, CAR[3]); p(sx, hy + 11, CAR[4]); p(sx, hy + 12, PEL[2]);
    // o consolo (a prateleira) com a moldura em degraus
    r(x0 - 3, 48, x1 - x0 + 6, 6, TINTA); r(x0 - 2, 48, x1 - x0 + 4, 2, PED[5]); r(x0 - 2, 48, x1 - x0 + 4, 1, PED[6]); r(x0 - 2, 50, x1 - x0 + 4, 1, PED[2]);
    r(x0 - 1, 51, x1 - x0 + 2, 2, PED[4]); r(x0 - 1, 52, x1 - x0 + 2, 1, PED[2]);
    // o friso de cima da boca, com a rosa entalhada no meio
    r(x0, 53, x1 - x0, 7, PED[3]); r(x0, 53, x1 - x0, 1, PED[5]); r(x0, 59, x1 - x0, 1, PED[1]);
    for (let x = x0 + 3; x < x1 - 3; x += 4) { p(x, 56, PED[2]); p(x + 1, 56, PED[5]) }
    r(mx - 3, 54, 7, 5, PED[4]); r(mx - 2, 55, 5, 3, CAR[2]); p(mx - 1, 55, CAR[4]); p(mx, 56, CAR[5]); p(mx + 1, 57, CAR[1]);
    // os pilares laterais: blocos de pedra com juntas
    [[x0, bx0], [bx1, x1]].forEach(([a, b], k) => {
      r(a - 1, 60, b - a + 1, PAREDE - 60, TINTA);
      for (let y = 60; y < PAREDE; y++) for (let x = a; x < b; x++) {
        const fila = Math.floor((y - 60) / 6), junta = (y - 60) % 6 === 5 || (x - a + (fila % 2) * 3) % 7 === 6;
        p(x, y, junta ? PED[1] : x === a ? PED[5] : x === b - 1 ? PED[2] : (x * 7 + y * 3) % 11 === 0 ? PED[4] : PED[3]);
      }
      r(a, 60, b - a, 1, PED[5]);
    });
    // a boca: arco escuro de fuligem, tijolos ao fundo, a grelha de ferro com as toras (o fogo é desenhado vivo)
    for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) {
      const u = (x + .5 - mx) / ((bx1 - bx0) / 2), ya = by0 + 5 - 5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y < ya) { p(x, y, PED[3]); continue }
      const fundo = (y - by0) % 4 === 3 || (x + Math.floor((y - by0) / 4) * 3) % 8 === 0;
      const prof = Math.max(0, 1 - Math.abs(u) * 1.1);
      p(x, y, fundo ? '#120806' : mix('#2a1410', '#08040a', Math.min(1, (1 - prof) * .8 + (y < by0 + 10 ? .3 : 0))));
    }
    for (let x = bx0; x < bx1; x++) { const u = (x + .5 - mx) / ((bx1 - bx0) / 2), ya = Math.round(by0 + 5 - 5 * Math.sqrt(Math.max(0, 1 - u * u))); p(x, ya, TINTA) }
    r(bx0 + 4, by1 - 6, bx1 - bx0 - 8, 1, '#1a1a1e'); for (let x = bx0 + 5; x < bx1 - 4; x += 3) r(x, by1 - 6, 1, 6, '#1a1a1e'); // a grelha
    [[bx0 + 6, by1 - 9, 20], [bx0 + 11, by1 - 12, 16]].forEach(([x, y, w]) => { r(x, y, w, 3, '#2a1a10'); r(x, y, w, 1, '#4a2e1a'); p(x, y + 1, '#6a3a1a'); p(x + w - 1, y + 1, '#6a3a1a') }); // as toras
    // a lareira se apoia num degrau de pedra que avança no chão
    r(x0 - 6, PAREDE, x1 - x0 + 12, 6, TINTA); r(x0 - 5, PAREDE, x1 - x0 + 10, 5, PED[3]); r(x0 - 5, PAREDE, x1 - x0 + 10, 1, PED[5]); r(x0 - 5, PAREDE + 4, x1 - x0 + 10, 1, PED[1]);
    for (let x = x0 + 2; x < x1; x += 11) r(x, PAREDE + 1, 1, 3, PED[2]);
    // o guarda-fogo de latão (a grade baixa na frente da boca) e o atiçador encostado
    for (let x = bx0 - 2; x < bx1 + 2; x++) { p(x, PAREDE - 1, OURO[1]); if ((x - bx0) % 3 === 0) { p(x, PAREDE - 3, OURO[2]); p(x, PAREDE - 2, OURO[1]) } }
    r(bx0 - 2, PAREDE - 4, bx1 - bx0 + 4, 1, OURO[2]);
    for (let y = 64; y < PAREDE; y++) p(x1 + 3, y, y < 67 ? OURO[3] : '#2a2a30'); r(x1 + 2, 64, 3, 1, OURO[2]);
    // no consolo: castiçais nas pontas, o relógio de mesa e um vaso com rosas
    VELAS.forEach(([vx, vy]) => { r(vx - 2, 46, 5, 2, OURO[1]); r(vx - 2, 46, 5, 1, OURO[3]); r(vx, 41, 1, 5, OURO[2]); r(vx - 1, 40, 3, 1, OURO[2]); r(vx - 1, vy + 2, 3, 38 - vy, MAR[4]); p(vx + 1, vy + 3, MAR[2]); p(vx - 1, vy + 2, MAR[5]) });
    r(163, 40, 9, 8, TINTA); r(164, 41, 7, 6, NOI[4]); r(164, 41, 7, 1, NOI[6]); r(165, 42, 5, 4, MAR[3]); p(167, 43, TINTA); p(167, 44, CAR[3]); r(162, 47, 11, 1, OURO[1]); // o relógio de mesa
    r(185, 42, 5, 6, NOI[4]); p(185, 42, NOI[6]); r(186, 41, 3, 1, OURO[1]); r(186, 37, 1, 4, '#2f4a2a'); r(188, 38, 1, 3, '#2f4a2a');
    r(184, 34, 3, 3, CAR[3]); p(185, 34, CAR[5]); r(188, 35, 3, 3, CAR[2]); p(189, 35, CAR[4]); p(190, 37, CAR[1]); // duas rosas
  }

  /* ---------------- o sofá capitonê sob o lustre, com a mesinha ---------------- */
  const SOFA = { x0: 214, x1: 271 };
  function sofa(c) {
    const { r, p } = pincel(c);
    const { x0, x1 } = SOFA, cx = (x0 + x1) / 2;
    sombraChao(c, cx, PAREDE + 1, 31, 3, .6); r(x0 + 2, PAREDE - 1, x1 - x0 - 4, 1, 'rgba(7,9,15,.5)');
    // o encosto: curva de camelo, capitonê com botões afundados e o friso de madeira em cima
    const topo = x => 62 - Math.round(Math.max(0, 1 - Math.abs((x - cx) / 14)) ** 1.5 * 6);
    for (let x = x0 + 4; x < x1 - 4; x++) {
      const t = topo(x);
      p(x, t - 2, TINTA); p(x, t - 1, MAD[5]); p(x, t, MAD[3]);
      for (let y = t + 1; y < 80; y++) {
        const lx = (x - x0 + (Math.floor((y - 64) / 5) % 2) * 3) % 6, ly = (y - 64) % 5;
        let cor = y < t + 3 ? CAR[4] : CAR[3];
        if (y >= 64 && ly === 0 && lx === 0) cor = CAR[0];
        else if (y >= 64 && ((ly === 0 && (lx === 1 || lx === 5)) || (lx === 0 && (ly === 1 || ly === 4)))) cor = CAR[2];
        else if (y >= 64 && ly === 2 && lx === 3) cor = CAR[5];
        p(x, y, cor);
      }
    }
    // o assento (almofadas) e a saia com franja dourada
    r(x0 + 4, 79, x1 - x0 - 8, 1, TINTA);
    for (let x = x0 + 4; x < x1 - 4; x++) { const div = Math.abs(x - cx) < .6; r(x, 80, 1, 5, div ? CAR[1] : CAR[4]); p(x, 80, div ? CAR[2] : CAR[5]); p(x, 84, CAR[2]) }
    r(x0 + 3, 85, x1 - x0 - 6, 4, CAR[2]); r(x0 + 3, 85, x1 - x0 - 6, 1, CAR[3]);
    for (let x = x0 + 3; x < x1 - 3; x++) { p(x, 89, x % 2 ? OURO[3] : OURO[1]); if (x % 2) p(x, 90, OURO[1]) }
    // os braços enrolados
    [[x0, 1], [x1 - 7, -1]].forEach(([x, s]) => {
      r(x, 68, 7, 21, TINTA); r(x + 1, 69, 5, 19, CAR[3]); r(x + (s > 0 ? 1 : 5), 69, 1, 19, CAR[5]); r(x + (s > 0 ? 5 : 1), 69, 1, 19, CAR[1]);
      r(x - 1, 66, 9, 5, TINTA); r(x, 67, 7, 3, CAR[4]); r(x, 67, 7, 1, CAR[5]); r(x + 2, 68, 3, 1, CAR[2]); p(x + 3, 68, CAR[1]); // o rolo
      r(x + 1, 87, 5, 1, OURO[1]);
    });
    // pés torneados
    [x0 + 2, x0 + 20, x1 - 22, x1 - 5].forEach(x => { r(x, 90, 3, 4, TINTA); p(x + 1, 90, MAD[5]); p(x + 1, 91, MAD[4]); p(x + 1, 92, OURO[1]) });
    // duas almofadas soltas: uma de veludo azul-noite com borla, outra marfim bordada
    const almof = (ax, ay, w, h, C, borla) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5 - w / 2) / (w / 2), v = (y + .5 - h / 2) / (h / 2), d = Math.abs(u) ** 2.4 + Math.abs(v) ** 2.4; if (d > 1) continue; p(ax + x, ay + y, d > .7 ? C[0] : v - u * .3 < -.2 ? C[3] : v < .4 ? C[2] : C[1]) }
      if (borla) { p(ax - 1, ay + h - 2, OURO[2]); p(ax - 1, ay + h - 1, OURO[1]); p(ax + w, ay + 1, OURO[2]) }
    };
    almof(x0 + 7, 70, 12, 10, [TINTA, CAR[1], CAR[3], CAR[5]], true); p(x0 + 12, 75, OURO[2]);
    almof(x1 - 19, 71, 10, 9, [MAR[0], MAR[2], MAR[3], MAR[4]], false);
  }
  // a mesinha de centro, no tapete, com as cartas abertas em leque e a xícara
  function mesinha(c) {
    const { r, p, elipse } = pincel(c), cx = 240, cy = 116;
    sombraChao(c, cx, cy + 9, 19, 3.5, .5);
    [[cx - 13, 1], [cx + 11, -1]].forEach(([x]) => { r(x, cy + 1, 3, 9, TINTA); p(x + 1, cy + 1, MAD[5]); p(x + 1, cy + 2, MAD[4]); r(x + 1, cy + 3, 1, 6, MAD[3]); p(x + 1, cy + 9, OURO[1]) });
    elipse(cx, cy, 17, 4.6, (x, y, d) => p(x, y, d > .8 ? TINTA : y < cy - 1 ? MAD[5] : MAD[4]));
    for (let x = cx - 15; x <= cx + 15; x++) p(x, cy + 4, MAD[2]);
    r(cx - 15, cy + 5, 31, 1, TINTA);
    // as cartas: cinco em leque, marfim com o naipe carmim
    const CARTA = [['.TTT.', 'TMMMT', 'TMNMT', 'TMMMT', '.TTT.'], ['..TT.', '.TMMT', 'TMNMT', 'TMMT.', '.TT..'], ['.TT..', 'TMMT.', 'TMNMT', '.TMMT', '..TT.']]; // reta, inclinada para a esquerda e para a direita
    [[-10, -1, 1], [-7, -3, 1], [-4, -4, 0], [-1, -3, 2], [2, -1, 2]].forEach(([dx, dy, f], k) => CARTA[f].forEach((l, j) => [...l].forEach((ch, i) => { const cor = { T: TINTA, M: j < 2 ? MAR[5] : MAR[4], N: k === 2 ? OURO[1] : CAR[3] }[ch]; if (cor) p(cx + dx + i - 2, cy + dy + j - 3, cor) })));
    // a xícara com o pires
    r(cx + 7, cy, 8, 1, TINTA); r(cx + 7, cy - 1, 8, 1, MAR[2]); p(cx + 7, cy - 1, MAR[3]); // o pires
    r(cx + 8, cy - 5, 6, 4, TINTA); r(cx + 9, cy - 5, 4, 4, MAR[4]); p(cx + 9, cy - 4, MAR[5]); r(cx + 9, cy - 5, 4, 1, '#3a1e12'); r(cx + 13, cy - 4, 2, 2, TINTA); p(cx + 13, cy - 4, MAR[3]); // a xícara com a asa
  }

  /* ---------------- o lustre de latão, preso no forro ---------------- */
  function lustre(c) {
    const { r, p } = pincel(c);
    const [lx, ly] = LUSTRE;
    for (let y = 8; y < ly - 6; y++) p(lx, y, y % 2 ? OURO[1] : OURO[0]);
    r(lx - 2, 8, 5, 2, OURO[1]); r(lx - 1, ly - 7, 3, 3, OURO[2]); p(lx - 1, ly - 7, OURO[4]);
    // o corpo em gota e os braços curvos
    r(lx - 1, ly - 4, 3, 9, OURO[1]); p(lx - 1, ly - 3, OURO[3]); r(lx - 2, ly + 1, 5, 2, OURO[2]); p(lx, ly + 5, OURO[2]); p(lx, ly + 6, CAR[3]); // uma gota de vidro carmim
    VELAS_L.forEach(([vx, vy]) => {
      const s = Math.sign(vx - lx); if (s) for (let x = lx; x !== vx; x += s) { const k = Math.abs(x - lx) / Math.abs(vx - lx), y = Math.round(ly + 2 - Math.sin(k * Math.PI) * 2 + (vy - (ly - 5)) * k * k); p(x, y, OURO[1]); p(x, y + 1, OURO[0]) }
      r(vx - 1, vy + 3, 3, 1, OURO[2]); r(vx, vy + 1, 1, 2, MAR[4]); // copinho e vela curta
      [[0, 4], [-1, 5], [1, 5]].forEach(([a, b]) => p(vx + a, vy + b, '#7a2a30')); // pingentes de vidro
    });
  }

  /* ---------------- a passagem para a cozinha: arco aberto, luz quente, panelas de cobre ---------------- */
  const COZINHA = { x0: 272, x1: 298, topo: 22 };
  function cozinha(c) {
    const { r, p } = pincel(c);
    const { x0, x1, topo } = COZINHA, mx = (x0 + x1) / 2, rr = (x1 - x0) / 2;
    const arco = (x, R, t) => { const u = (x + .5 - mx) / R; return Math.abs(u) > 1 ? 1e9 : t + R * .8 - R * .8 * Math.sqrt(1 - u * u) };
    // lá dentro: parede de azulejo, prateleira com potes, panelas penduradas, o fogão aceso embaixo, chão xadrez
    for (let y = topo; y < PAREDE; y++) for (let x = x0; x < x1; x++) {
      if (y < arco(x, rr, topo)) continue;
      const az = (x - x0) % 5 === 0 || (y - topo) % 5 === 0;
      p(x, y, az ? '#5a3a22' : (Math.floor((x - x0) / 5) + Math.floor((y - topo) / 5)) % 2 ? '#7a5434' : '#6e4a2e');
    }
    r(x0, 46, x1 - x0, 2, MAD[4]); r(x0, 46, x1 - x0, 1, MAD[6]); // a prateleira
    [[x0 + 2, 4, '#3a5a4a'], [x0 + 7, 5, MAR[2]], [x0 + 13, 3, '#6c3a1a'], [x0 + 18, 5, '#2a4272']].forEach(([x, h, cor]) => { r(x, 46 - h, 4, h, cor); r(x, 46 - h, 4, 1, mix(cor, '#ffffff', .25)); r(x + 1, 45 - h, 2, 1, MAD[2]) });
    // as panelas de cobre penduradas na barra
    r(x0 + 1, 32, x1 - x0 - 2, 1, '#2a2a30');
    [[x0 + 4, 7], [x0 + 12, 9], [x0 + 20, 6]].forEach(([x, w]) => { p(x + (w >> 1), 33, '#2a2a30'); for (let y = 0; y < w * .7; y++) { const ww = Math.round(w * Math.sqrt(1 - (y / (w * .7)) ** 2)), xx = x + ((w - ww) >> 1); r(xx, 35 + y, ww, 1, y === 0 ? '#e8a060' : '#b8682e'); p(xx, 35 + y, '#e8a060'); p(xx + ww - 1, 35 + y, '#6a3216') } r(x + w, 36, 2, 1, '#6a3216') });
    // o fogão de ferro com a porta da fornalha em brasa
    r(x0 + 3, 66, x1 - x0 - 6, 18, '#1a1a1e'); r(x0 + 3, 66, 1, 18, '#3a3a42'); r(x0 + 2, 64, x1 - x0 - 4, 2, '#4a4a54'); r(x0 + 2, 64, x1 - x0 - 4, 1, '#6a6a74'); // o corpo e a chapa
    r(x0 + 6, 57, 9, 7, '#8a4a22'); r(x0 + 6, 57, 9, 1, '#e8a060'); r(x0 + 5, 57, 11, 1, '#b8682e'); r(x0 + 7, 58, 7, 1, '#2a1a10'); r(x0 + 16, 59, 3, 1, '#6a3216'); // a panela de cobre em cima
    for (let k = 0; k < 3; k++) p(x0 + 8 + k * 2, 55 - (k % 2), '#8a8a94'); // um fio de vapor
    r(x0 + 6, 72, 8, 7, '#0a0808'); r(x0 + 6, 72, 8, 1, '#4a4a54'); for (let x = x0 + 7; x < x0 + 13; x++) p(x, 77, x % 2 ? '#e07a2a' : '#ffb85a'); for (let x = x0 + 7; x < x0 + 13; x += 2) p(x, 76, '#a8401a'); // a portinha com a brasa
    r(x1 - 9, 70, 3, 3, '#3a3a42'); p(x1 - 8, 71, OURO[1]); r(x0 + 4, 84, 2, 2, '#1a1a1e'); r(x1 - 6, 84, 2, 2, '#1a1a1e');
    for (let y = 86; y < PAREDE; y++) for (let x = x0; x < x1; x++) p(x, y, (Math.floor((x - x0 + (y - 86)) / 4) + Math.floor((y - 86) / 2)) % 2 ? '#8a7a62' : '#2a221c'); // o chão xadrez que aparece
    // o arco de madeira com a pedra-chave, por cima de tudo
    for (let y = topo - 4; y < PAREDE; y++) for (let x = x0 - 4; x < x1 + 4; x++) {
      if (y < arco(x, rr + 4, topo - 4)) continue; if (x >= x0 && x < x1 && y >= arco(x, rr, topo)) continue;
      const borda = y < arco(x, rr + 4, topo - 4) + 1 || x === x0 - 4 || x === x1 + 3;
      p(x, y, borda ? TINTA : x < mx ? (x === x0 - 3 ? MAD[6] : MAD[4]) : (x === x1 + 2 ? MAD[2] : MAD[3]));
    }
    for (let x = x0; x < x1; x++) { const y = Math.ceil(arco(x, rr, topo)); if (y < 1e8) p(x, y, '#1a0e08') }
    r(mx - 2, topo - 6, 4, 5, OURO[2]); r(mx - 2, topo - 6, 4, 1, OURO[3]); p(mx - 1, topo - 4, OURO[4]);
  }

  /* ---------------- o tapete persa na frente da lareira e do sofá ---------------- */
  function tapete(c) {
    const { r } = pincel(c);
    const tx = 140, ty = 106, tw = 134, th = 40;
    r(tx, ty, tw, th, '#0d0f1c'); r(tx + 2, ty + 2, tw - 4, th - 4, CAR[2]); r(tx + 4, ty + 4, tw - 8, th - 8, '#1a2240');
    // a barra: carmim com uma corrente de losangos dourados
    for (let x = tx + 2; x < tx + tw - 2; x++) { const k = (x - tx) % 6; if (k === 0 || k === 3) { r(x, ty + 3, 1, 1, '#a08544'); r(x, ty + th - 4, 1, 1, '#a08544') } else if (k === 1 || k === 2) { r(x, ty + 2, 1, 1, '#6b5428'); r(x, ty + th - 3, 1, 1, '#6b5428') } }
    for (let y = ty + 2; y < ty + th - 2; y++) { const k = (y - ty) % 6; if (k === 0 || k === 3) { r(tx + 3, y, 1, 1, '#a08544'); r(tx + tw - 4, y, 1, 1, '#a08544') } }
    // o campo azul com o medalhão central e os cantos
    for (let y = ty + 8; y < ty + th - 8; y += 4) for (let x = tx + 10 + (y % 8 ? 2 : 0); x < tx + tw - 10; x += 4) r(x, y, 1, 1, '#243056');
    const cx = tx + tw / 2, cy = ty + th / 2;
    for (let k = -14; k <= 14; k++) { const a = 14 - Math.abs(k), h = Math.round(a * .6); r(cx + k, cy - h, 1, 1, '#a08544'); r(cx + k, cy + h, 1, 1, '#a08544'); if (a > 3) { r(cx + k, cy - h + 1, 1, 2 * h - 1, CAR[2]) } }
    for (let k = -8; k <= 8; k++) { const a = 8 - Math.abs(k), h = Math.round(a * .6); r(cx + k, cy - h, 1, 1, '#d8c48a'); r(cx + k, cy + h, 1, 1, '#d8c48a') }
    r(cx - 1, cy - 1, 3, 3, '#a08544'); r(cx, cy, 1, 1, CAR[4]);
    [[tx + 8, ty + 7], [tx + tw - 12, ty + 7], [tx + 8, ty + th - 10], [tx + tw - 12, ty + th - 10]].forEach(([a, b]) => { r(a, b, 4, 3, CAR[3]); r(a + 1, b + 1, 2, 1, '#a08544') });
    for (let y = ty + 1; y < ty + th - 1; y += 2) { r(tx - 2, y, 2, 1, '#8f8672'); r(tx + tw, y, 2, 1, '#8f8672') }
  }

  /* ---------------- a luz: o fogo manda; velas, lustre e cozinha ajudam; a lua esfria a porta ---------------- */
  const FAIXAS = [[.6, .64, .8], [.8, .74, .7], [1, .88, .74], [1.16, 1, .8]];
  const QUENTE = [0, .14, .36, .58];
  function nivel(x, y) {
    let L = 0;
    { const d = Math.hypot((x - FOGO[0]) * .8, (y - FOGO[1]) * 1.05); L += Math.max(0, 1 - d / 118) ** 1.35 * 1.15 }
    VELAS.forEach(([vx, vy]) => { const d = Math.hypot((x - vx) * .9, y - vy); L += Math.max(0, 1 - d / 52) ** 1.6 * .7 });
    { const d = Math.hypot((x - LUSTRE[0]) * .75, y - LUSTRE[1] - 6); L += Math.max(0, 1 - d / 84) ** 1.5 * .55 }
    { const d = Math.hypot((x - COZ[0]) * 1.2, (y - COZ[1]) * .8); L += Math.max(0, 1 - d / 46) ** 1.2 * (x > COZINHA.x0 - 1 && x < COZINHA.x1 && y > COZINHA.topo ? .7 : .4) }
    if (y > PAREDE) { const d = Math.hypot((x - FOGO[0]) / 70, (y - PAREDE - 10) / 22); L += Math.max(0, 1 - d) * .9 } // a poça de luz do fogo no chão
    return Math.min(1, L);
  }
  function faixa(x, y) {
    const L = nivel(x, y), lim = [.12, .3, .52]; let b = 0;
    for (let i = 0; i < 3; i++) { if (L > lim[i] + .025) b = i + 1; else if (L > lim[i] - .025) { b = (x + y) % 2 ? i + 1 : i; break } else break }
    return b;
  }
  function iluminar(cv) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, im = c.getImageData(0, 0, w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (!d[i + 3]) continue;
      const b = faixa(x, y), f = FAIXAS[b], wv0 = QUENTE[b];
      const dl = Math.hypot(x - LUA[0], (y - LUA[1]) * .8), lua = dl < 30 ? (dl < 18 || (x + y) % 2 ? .16 : .08) : 0;
      let R = d[i] * f[0] * (1 + lua * .3), G = d[i + 1] * f[1] * (1 + lua * .5), Bl = d[i + 2] * f[2] * (1 + lua);
      if (wv0) { const l = R * .3 + G * .59 + Bl * .11, wv = wv0 * (1 - Math.min(1, l / 255) * .6); R += (l * 1.5 - R) * wv; G += (l * 1.02 - G) * wv; Bl += (l * .6 - Bl) * wv }
      const tom = v => v > 196 ? 196 + (v - 196) * .35 : v;
      d[i] = tom(R); d[i + 1] = tom(G); d[i + 2] = tom(Bl);
    }
    c.putImageData(im, 0, 0);
  }
  // a lua que entra pela bandeira deixa um leque frio no chão, na frente da porta
  function luzLua(c) {
    const { r } = pincel(c), mx = 110;
    for (let y = PAREDE + 1; y < PAREDE + 26; y++) {
      const k = (y - PAREDE - 1) / 25, x0 = mx - 6 - k * 10, x1 = mx + 6 + k * 10;
      for (let x = Math.round(x0); x < x1; x++) { if (((x + y) & 1) && k > .4) continue; if (Math.abs(x - mx) < .8) continue; c.globalAlpha = .16 * (1 - k * .8); r(x, y, 1, 1, '#a9c0ee') }
    }
    c.globalAlpha = 1;
  }

  /* ---------------- montagem ---------------- */
  function corte(c, y0, h) { const { r } = pincel(c); [[0, 1], [RW - 3, -1]].forEach(([x, s]) => { r(x, y0, 3, h, TINTA); r(s > 0 ? x + 2 : x, y0, 1, h, MAD[4]) }) }
  function fundo() {
    const cv = novo(), c = cv.getContext('2d', { willReadFrequently: true });
    parede(c); assoalho(c); tapete(c); capacho(c);
    escada(c); porta(c); relogio(c); lareira(c); lustre(c); cozinha(c); c.save(); c.translate(0, 9); sofa(c); c.restore(); mesinha(c);
    corte(c, 0, RH);
    iluminar(cv);
    const g = c.createRadialGradient(RW * .55, RH * .55, 40, RW * .55, RH * .55, 210); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.65)'); c.fillStyle = g; c.fillRect(0, 0, RW, RH);
    return cv;
  }

  /* ---------------- o que vive: o fogo (6 quadros sorteados), as chamas das velas, o pêndulo, o ponteiro ---------------- */
  function halo(d, sd, x, y, eixo) {
    if (d < 3 + sd) return 'rgba(255,200,120,.4)';
    if (d < 5 + sd) return 'rgba(255,165,80,.2)';
    if (d < 7 + sd && !eixo) { const q = .5 - (d - 5 - sd) / 2 * .38; if (((x * 7 + y * 13) % 16) / 16 < q) return 'rgba(255,150,60,.16)' }
    return null;
  }
  const HALOS = [0, 1].map(sd => {
    const h = novo(64, 64), g = h.getContext('2d');
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 31.5, y - 31.5), eixo = Math.abs(x - 31.5) < 1 || Math.abs(y - 31.5) < 1; const cor = halo(d, sd, x, y, eixo); if (cor) { g.fillStyle = cor; g.fillRect(x, y, 1, 1) } }
    return h;
  });
  // o brilho do fogo: anéis grandes e fracos, somados; dois tamanhos para a respiração da chama
  const BRASA = [0, 1].map(sd => {
    const h = novo(120, 80), g = h.getContext('2d'), im = g.createImageData(120, 80), d = im.data;
    const pinta = (i, R, G, B, a) => { d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = Math.round(a * 255) };
    for (let y = 0; y < 80; y++) for (let x = 0; x < 120; x++) {
      const dd = Math.hypot((x - 59.5) * .62, y - 49.5), lim = 26 + sd * 3;
      if (dd > lim) continue; const k = 1 - dd / lim, q = ((x * 7 + y * 13) % 16) / 16, i = (y * 120 + x) * 4;
      if (k > .55) pinta(i, 255, 150, 70, .13); else if (k > .25) pinta(i, 255, 130, 50, .09); else if (q < k * 2.2) pinta(i, 255, 120, 40, .07);
    }
    g.putImageData(im, 0, 0); return h;
  });
  // as labaredas: um ciclo de 6 quadros em ordem. Cada língua cresce e encolhe no seu tempo (fase própria), balança 1 px,
  // e quando chega no alto a ponta se solta e sobe; as fagulhas nascem na ponta e sobem 2 px por quadro. A brasa de baixo é fixa.
  const [bx0, bx1, by0, by1] = LAR.boca, FW = bx1 - bx0, FH = by1 - by0, NQ = 6;
  const CORES_F = ['#6a1a08', '#a8401a', '#e07a2a', '#ffb85a', '#ffd27a', '#fff6d8'];
  // [posição, altura, meia-largura na base, fase, inclinação]: duas línguas altas e diferentes, o resto baixo
  const LINGUAS_DEF = [[.46, 19, 4.6, 0, -2], [.64, 13, 3.6, 3, 2.5], [.3, 7, 3.4, 1, -1.5], [.25, 4, 2.2, 4, -.5], [.8, 6, 2.8, 4, 1.5]]; // dois tufos baixos (à esquerda um duplo, à direita um só), com vão escuro entre eles
  function labareda(f, ciclo) {
    const cv = novo(FW, FH), g = cv.getContext('2d'), base = FH - 9, calor = new Float32Array(FW * FH), alturas = [];
    const ponha = (x, y, v) => { if (x < 0 || x >= FW || y < 0 || y >= FH) return; const i = y * FW + x; if (v > calor[i]) calor[i] = v };
    LINGUAS_DEF.forEach(([px, h, w, fase, inc], k) => {
      const ph = ((f + fase + ciclo * 2) % NQ) / NQ, hh = h * (.78 + .22 * Math.sin(ph * Math.PI * 2)), lean = inc * (1 + .3 * Math.sin(ph * Math.PI * 2 + 1)) * (ciclo ? -1 : 1) * .7;
      const cx = px * FW + ((f + k) % 3 === 0 ? .5 : 0); alturas.push(hh);
      for (let y = 0; y < hh + 1; y++) {
        const k2 = y / hh, wy = Math.max(.5, w * (1 - k2 ** 1.25)), c0 = cx + lean * k2 * k2;
        for (let x = Math.floor(c0 - wy - 1); x <= Math.ceil(c0 + wy + 1); x++) { const d = Math.abs(x + .5 - c0) / wy; if (d < 1) ponha(x, base - y, (1 - d) * (1 - k2 * .75)) }
      }
      // a ponta que se solta no alto do ciclo e sobe
      const solta = (f + fase + ciclo * 2) % NQ; if (h > 10 && solta >= 3) { const y = Math.round(base - hh - 3 - (solta - 3) * 2), x = Math.round(cx + lean); ponha(x, y, solta === 5 ? .12 : .3); if (solta === 3) ponha(x, y + 1, .3) }
    });
    for (let x = 0; x < FW; x++) { const u = Math.abs(x + .5 - FW / 2) / (FW / 2); if (u > .85) continue; for (let y = 0; y < 2; y++) ponha(x, base - y, Math.max(0, (1 - u * u) * .32 - y * .14)) } // o leito de brasa, baixo e liso: nos 15% de cada lado, só a brasa das toras
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const v = calor[y * FW + x]; if (v <= .02) continue; const alto = base - y;
      const t = v > .62 && alto < 9 ? 5 : v > .5 ? 4 : v > .36 ? 3 : v > .22 ? 2 : v > .1 ? 1 : 0;
      if (t === 0 && (alto > 2 || (x + y) % 2)) continue; // o vermelho-escuro só no pé, sem franja de pontas
      g.fillStyle = CORES_F[t]; g.fillRect(x, y, 1, 1);
    }
    // duas fagulhas: nascem na ponta das duas línguas altas e sobem 2 px por quadro durante 3 quadros
    [[0, 0], [1, 3]].forEach(([k, nasce]) => { const idade = (f - nasce + NQ) % NQ; if (idade > 2) return; const [px, h, , , inc] = LINGUAS_DEF[k]; g.fillStyle = idade ? '#ffb85a' : '#ffd27a'; g.fillRect(Math.round(px * FW + inc * .7 + idade * Math.sign(inc) * .5), Math.round(base - h - 6 - idade * 2), 1, 1) });
    // as toras na frente da base, cruzadas, recortando a brasa
    const tora = (xa, xb, y0, inc, claro) => { for (let x = xa; x < xb; x++) { const y = y0 + Math.round((x - xa) * inc); g.fillStyle = '#07090f'; g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 3, 1, 1); g.fillStyle = claro ? '#4a2a16' : '#3a2010'; g.fillRect(x, y, 1, 3); g.fillStyle = (x % 4 === 0) ? '#e07a2a' : claro ? '#6a3c1e' : '#55301a'; g.fillRect(x, y, 1, 1) } g.fillStyle = '#8a5a34'; g.fillRect(inc < 0 ? xb - 1 : xa, y0 + (inc < 0 ? Math.round((xb - 1 - xa) * inc) : 0) + 1, 1, 1) }; // casca escura, brasa no alto, o corte claro na ponta
    tora(3, FW - 9, base + 2, -.12, false); tora(9, FW - 2, base, .1, true);
    const media = alturas.reduce((a, b) => a + b, 0) / alturas.length;
    return { cv, media };
  }
  // a brasa da base, fixa (dois tons que trocam devagar)
  const BRASAS = [0, 1].map(v => { const cv = novo(FW, 3), g = cv.getContext('2d'); for (let x = 4; x < FW - 4; x++) { g.fillStyle = (x + v * 2) % 3 ? '#e07a2a' : '#ffb85a'; g.fillRect(x, 0, 1, 1); if ((x * 3 + v) % 5 === 0) { g.fillStyle = '#a8401a'; g.fillRect(x, 1, 1, 1) } } return cv });
  const LINGUAS = [0, 1].map(ciclo => { const q = []; for (let f = 0; f < NQ; f++) q.push(labareda(f, ciclo)); const m = q.reduce((a, b) => a + b.media, 0) / NQ; q.forEach(e => e.alto = e.media > m ? 1 : 0); return q });
  const fogo = { f: 0, ciclo: 0, t: 0, b: 0, tb: 0 };
  const chamas = [0, 1, 2, 3].map(() => ({ q: 0, t: 0, h: 0, th: 0 })); // as 2 velas do consolo e o lustre em 2 grupos que mudam juntos
  const GRUPO = [0, 1, 2, 3, 2, 3, 2]; // a que grupo pertence cada chama (consolo: 0 e 1; lustre: 2 e 3 alternados)
  // o bafo quente da cozinha: só dentro do arco, em dois degraus de força
  const BAFO = [.03, .06].map(a => { const { x0, x1, topo } = COZINHA, w = x1 - x0, h = PAREDE - topo, cv = novo(w, h), g = cv.getContext('2d'), mx = w / 2, rr = w / 2;
    g.fillStyle = `rgba(255,140,60,${a})`; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5 - mx) / rr; if (y >= rr * .8 - rr * .8 * Math.sqrt(Math.max(0, 1 - u * u))) g.fillRect(x, y, 1, 1) } return cv });
  function chama(ctx, x, top, q) {
    ctx.fillStyle = '#ffb85a'; ctx.fillRect(x - 1 + (q === 2 ? 1 : 0), top + 1 + (q % 2), 2 + (q === 1 ? 1 : 0), 3 - (q % 2));
    ctx.fillStyle = '#ffd27a'; ctx.fillRect(x + (q > 1 ? 0 : -1) + (q === 3 ? 1 : 0), top + (q === 3 ? 1 : 0), 1, 2);
    ctx.fillStyle = '#fff6d8'; ctx.fillRect(x - (q > 1 ? 1 : 0), top + 2, 1, 2);
  }
  function vivo(ctx, t, c, calmo) {
    // o fogo avança no ciclo (cada quadro dura 1 ou 2 batidas de 87 ms); no fim do ciclo pode trocar de ciclo
    if (!calmo && t > fogo.t) { fogo.f++; if (fogo.f >= NQ) { fogo.f = 0; if (Math.random() < .5) fogo.ciclo = 1 - fogo.ciclo } fogo.t = t + (Math.random() < .6 ? 87 : 174) }
    if (!calmo && t > fogo.tb) { fogo.b = 1 - fogo.b; fogo.tb = t + 87 * (2 + Math.floor(Math.random() * 3)) }
    const Fq = LINGUAS[calmo ? 0 : fogo.ciclo][calmo ? 0 : fogo.f];
    ctx.drawImage(Fq.cv, bx0 - c, by0); ctx.drawImage(BRASAS[calmo ? 0 : fogo.b], bx0 - c, by1 - 8);
    // o pêndulo: vai e volta em 8 posições (um segundo e meio por ida e volta)
    const PEND = [0, 1, 2, 2, 1, 0, -1, -2, -2, -1], pf = calmo ? 0 : PEND[Math.floor(t / 174) % PEND.length], px = RELOGIO.cx - c;
    for (let y = 46; y < 68; y++) { const off = Math.round(pf * (y - 46) / 22); ctx.fillStyle = y % 3 ? '#8c7239' : '#bb9e5e'; ctx.fillRect(px + off, y, 1, 1) }
    ctx.fillStyle = '#8c7239'; ctx.fillRect(px + pf - 2, 68, 5, 4); ctx.fillStyle = '#e6d3a0'; ctx.fillRect(px + pf - 1, 68, 3, 1); ctx.fillStyle = '#fff3cc'; ctx.fillRect(px + pf - 1, 69, 1, 1); ctx.fillStyle = '#3d2f12'; ctx.fillRect(px + pf - 2, 71, 5, 1);
    // os ponteiros do relógio de pé marcam a hora de verdade (o Tempo da casa): o das horas e o dos minutos
    const agora = new Date(), mn = agora.getMinutes(), hr = agora.getHours() % 12 + mn / 60, rx = RELOGIO.cx - c, ry = RELOGIO.cy;
    const ponteiro = (ang, n, cor) => { ctx.fillStyle = cor; for (let k = 1; k <= n; k++) ctx.fillRect(Math.round(rx + Math.cos(ang) * k), Math.round(ry + Math.sin(ang) * k), 1, 1) };
    ponteiro(hr / 12 * Math.PI * 2 - Math.PI / 2, 2, '#0c0806'); ponteiro(mn / 60 * Math.PI * 2 - Math.PI / 2, 3, CAR[3]);
    ctx.fillStyle = OURO[3]; ctx.fillRect(rx, ry, 1, 1);
    // a luz que soma: o brilho do fogo pulsa, as velas têm halo
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(BRASA[calmo ? 0 : Fq.alto], FOGO[0] - c - 60, FOGO[1] - 50); // o brilho acompanha a altura das chamas
    const todas = VELAS.concat(VELAS_L);
    chamas.forEach(ch => { if (!calmo && t > ch.t) { ch.q = Math.random() < .6 ? 0 : 1 + Math.floor(Math.random() * 3); ch.t = t + 87 * (2 + Math.floor(Math.random() * 5)); if (t > ch.th) { ch.h = Math.random() < .5 ? 0 : 1; ch.th = t + 87 * (5 + Math.floor(Math.random() * 4)) } } });
    todas.forEach(([vx, vy], i) => ctx.drawImage(HALOS[i < 2 ? chamas[i].h : 0], vx - c + .5 - 32, vy - 32));
    // a boca da cozinha respira devagar (o fogão de lá)
    { const k = calmo ? 0 : [0, 1, 2, 1][Math.floor(t / 696) % 4]; if (k) ctx.drawImage(BAFO[k - 1], COZINHA.x0 - c, COZINHA.topo) } // a boca da cozinha respira em 4 degraus de 8 batidas
    ctx.globalCompositeOperation = 'source-over';
    todas.forEach(([vx, vy], i) => chama(ctx, vx - c, vy - (i < 2 ? 4 : 2), calmo ? 0 : chamas[GRUPO[i]].q));
  }

  /* ---------------- a casa em corte (no celular, onde sobra altura): o Quarto em cima, o porão embaixo ---------------- */
  const BANDA = 90;
  const laje = (r, y, madeiraEmCima) => {
    if (madeiraEmCima) { r(0, y, RW, 2, MAD[4]); r(0, y, RW, 1, MAD[6]); r(0, y + 2, RW, 6, TINTA); r(0, y + 8, RW, 2, '#2a2420'); r(0, y + 8, RW, 1, '#3d352d') }
    else { r(0, y, RW, 2, MAD[4]); r(0, y + 1, RW, 1, MAD[2]); r(0, y + 2, RW, 6, TINTA); r(0, y + 8, RW, 2, '#3a2a22'); r(0, y + 9, RW, 1, OURO[1]) }
  };
  const apaga = (cv, k) => { const g = cv.getContext('2d'); g.fillStyle = `rgba(5,6,9,${k})`; g.fillRect(0, 0, cv.width, cv.height) };
  function corteCima() { // o pé do Quarto lá em cima (o assoalho, os pés da cama, o baú), mais escuro
    const cv = novo(RW, BANDA), c = cv.getContext('2d'), { r } = pincel(c);
    r(0, 0, RW, BANDA, '#050609');
    if (window.QUARTO) c.drawImage(window.QUARTO.fundo, 0, RH - 80, RW, 80, 0, 0, RW, 80);
    apaga(cv, .38); laje(r, 80, true); corte(c, 0, BANDA);
    return cv;
  }
  function corteBaixo() { // o porão: pedra, barris, garrafas, a grade por onde entra um fio de lua
    const cv = novo(RW, BANDA), c = cv.getContext('2d'), { r, p } = pincel(c);
    laje(r, 0, false);
    for (let y = 10; y < BANDA; y++) for (let x = 0; x < RW; x++) {
      const fila = Math.floor((y - 10) / 7), junta = (y - 10) % 7 === 6 || (x + (fila % 2) * 6) % 13 === 12;
      p(x, y, junta ? '#0a0908' : (x * 5 + y * 3) % 17 === 0 ? '#1e1b18' : '#16130f');
    }
    // a grade de ventilação com o fio de lua
    r(58, 14, 16, 7, TINTA); for (let x = 59; x < 73; x++) p(x, 15 + (x % 3 ? 0 : 1), '#1f3158'); for (let x = 60; x < 73; x += 3) r(x, 14, 1, 7, '#2a2a30');
    for (let y = 21; y < 60; y++) { const w = 8 + (y - 21) * .3; for (let x = Math.round(66 - w / 2 + (y - 21) * .4); x < 66 + w / 2 + (y - 21) * .4; x++) if ((x + y) % 3 === 0) p(x, y, 'rgba(120,150,210,.12)') }
    // barris deitados, a adega de garrafas, uma prateleira de compotas
    [[104, 22, 18], [124, 22, 18], [114, 12, 0]].filter(b => b[2]).forEach(([x, y, d]) => { for (let yy = 0; yy < d; yy++) for (let xx = 0; xx < d; xx++) { const u = (xx + .5) / d * 2 - 1, v = (yy + .5) / d * 2 - 1, dd = u * u + v * v; if (dd > 1) continue; p(x + xx, y + yy, dd > .8 ? TINTA : Math.abs(u) > .55 && Math.abs(u) < .65 ? '#2a2a30' : v < -.3 ? MAD[4] : MAD[3]) } p(x + (d >> 1), y + (d >> 1), MAD[1]) });
    for (let y = 14; y < 80; y += 8) { r(200, y, 46, 1, MAD[3]); for (let x = 202; x < 244; x += 4) { r(x, y + 2, 3, 5, (x + y) % 3 ? '#1a2a1e' : '#2a1018'); p(x + 1, y + 2, '#4a6a52') } }
    r(262, 24, 32, 2, MAD[4]); [[264, '#6c3a1a'], [270, '#8a6a2a'], [276, '#3a5a2a'], [282, '#6c1322'], [288, '#8a6a2a']].forEach(([x, cor]) => { r(x, 17, 4, 7, cor); r(x, 17, 4, 1, MAD[2]); p(x + 1, 19, mix(cor, '#ffffff', .3)) });
    // teias nos cantos de cima
    [[4, 1], [RW - 4, -1]].forEach(([x, s]) => { for (let k = 0; k < 9; k++) { p(x + s * k, 10 + k, '#3a3a40'); p(x + s * Math.round(k * .5), 10 + k, '#2a2a30') } for (let k = 0; k < 7; k++) p(x + s * (k + 1), 14 + Math.round(k * .3), '#2a2a30') });
    // a luz fraquinha: só perto da grade e um tom geral muito baixo
    apaga(cv, .25); corte(c, 0, BANDA);
    return cv;
  }

  // o que dá para usar: área de toque (em pixels da Sala), onde o boneco para e o que acontece
  const OBJETOS = [
    { id: 'escada', nome: 'Escada para o Quarto', perto: 'da escada', x: 4, y: 4, w: 76, h: 92, ponto: [66, 128], porta: 'quarto' },
    { id: 'porta', nome: 'Porta de entrada', perto: 'da porta', x: 83, y: 6, w: 40, h: 98, ponto: [103, 128] },
    { id: 'relogio', nome: 'Relógio de pé', perto: 'do relógio', x: 126, y: 4, w: 15, h: 90, ponto: [134, 128] },
    { id: 'lareira', nome: 'Lareira', perto: 'da lareira', x: 146, y: 48, w: 64, h: 52, ponto: [178, 128] },
    { id: 'retrato', nome: 'Retrato', perto: 'do retrato', x: 158, y: 8, w: 40, h: 40, ponto: [178, 128] },
    { id: 'sofa', nome: 'Sofá', perto: 'do sofá', x: 212, y: 62, w: 55, h: 42, ponto: [240, 132] },
    { id: 'mesinha', nome: 'Cartas na mesinha', perto: 'da mesinha', x: 221, y: 108, w: 38, h: 18, ponto: [240, 134] },
    { id: 'cozinha', nome: 'Passagem para a cozinha', perto: 'da cozinha', x: 267, y: 14, w: 36, h: 84, ponto: [285, 128] }
  ];
  let cima = null, baixo = null, pintado = null; // a Sala só é pintada quando alguém precisa dela (a visita, ou a faixa de baixo do Quarto no celular)

  window.SALA = { RW, RH, PAREDE, BANDA, get CIMA() { return cima || (cima = corteCima()) }, get BAIXO() { return baixo || (baixo = corteBaixo()) },
    CHAO: [14, 290, 128, 154], VELAS, OBJETOS, get fundo() { return pintado || (pintado = fundo()) }, vivo, faixa, FAIXAS, PORTA, COZINHA, QUADROS_FOGO: LINGUAS, BOCA: LAR.boca }; // QUADROS_FOGO: só para a folha de conferência
})();
