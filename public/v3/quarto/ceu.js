/* DEVO v3 · a janela da Casa aberta para a noite: o céu inteiro em pixel, a cidade embaixo e você no parapeito, de costas.
   Pedido do Rup (27/12). A fala é dele, palavra por palavra. Tudo desenhado aqui, na escala do boneco. */
window.CEU = (() => {
  const { calmo, SOM } = SIS, FALA = '“O céu é tão brilhante. Ser como uma estrela deve ser incrível”';
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
  const sorte = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  // ruído macio, para a nuvem de estrelas
  const TAB = (r => Array.from({ length: 4096 }, () => r()))(sorte(41)), pt = (x, y) => TAB[(y & 63) << 6 | x & 63];
  const macio = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (pt(i, j) * (1 - a) + pt(i + 1, j) * a) * (1 - b) + (pt(i, j + 1) * (1 - a) + pt(i + 1, j + 1) * a) * b };
  const nuvem = (x, y) => macio(x, y) * .5 + macio(x * 2.1 + 9, y * 2.1) * .28 + macio(x * 4.3, y * 4.3 + 5) * .15 + macio(x * 8.7, y * 8.7) * .07;
  const NOITE = [[7, 8, 22], [10, 12, 32], [14, 17, 44], [20, 23, 56], [29, 30, 68], [42, 39, 79], [60, 50, 88], [84, 63, 94]];
  const LEITE = [[34, 34, 74], [52, 48, 96], [78, 68, 118], [112, 96, 142], [156, 136, 168], [206, 188, 196]];
  const ESTRELA = [[255, 250, 235], [206, 220, 255], [255, 220, 176], [226, 206, 255]];

  /* as horas: o céu de cima ao horizonte, o astro, as nuvens (de sombra a luz), as três fileiras da cidade (parede, aresta, telhado, telha) e a luz em quem olha */
  const HORAS = {
    noite: { ceu: NOITE, astro: 'lua', brilho: [255, 224, 176], ar: { luz: [.2, .2, .36], longe: [66, 58, 102], faz: [.6, .32, .06], fio: [112, 104, 158] }, nevoa: ['rgba(74,62,102,.5)', 'rgba(52,46,84,.5)'], fumo: '150,140,176', acesas: 1, parede: [1, 1, 1], corpo: [[14, 10, 34, .62], [24, 20, 56, .42], [150, 140, 190, .2]], diz: 'Um céu cheio de estrelas sobre os telhados da cidade, com a lua' },
    amanhecer: { ceu: [[46, 48, 92], [72, 64, 114], [108, 84, 134], [152, 108, 144], [198, 134, 144], [230, 164, 142], [246, 198, 150], [253, 226, 176]], astro: 'sol', x: .24, y: .8, r: .85, sol: ['#fffef4', '#fffbe2', '#fff6cc'], brilho: [255, 206, 140], nuvens: [[86, 72, 120], [128, 92, 136], [178, 116, 142], [226, 154, 146], [252, 200, 164], [255, 232, 196]], leves: .34, semente: 212, fileiras: [[.7, .1, 4, 1.1], [.47, .17, 2, 2], [.2, .22, 1, 3.2]],
      ar: { luz: [.52, .42, .62], longe: [214, 158, 164], faz: [.62, .32, .06], fio: [255, 190, 158] }, nevoa: ['rgba(244,190,164,.62)', 'rgba(196,140,150,.55)'], fumo: '236,196,186', acesas: .35, parede: [1.16, 1.06, 1.06], corpo: [[30, 16, 40, .46], [70, 34, 60, .26], [255, 190, 140, .28]], diz: 'O sol nascendo atrás dos telhados da cidade, com nuvens rosadas', estrelas: 9 },
    dia: { ceu: [[60, 104, 158], [76, 122, 172], [96, 142, 186], [120, 162, 198], [146, 182, 208], [172, 200, 216], [198, 216, 220], [220, 228, 218]], astro: 'sol', x: .22, y: .2, r: .62, sol: ['#ffffff', '#fffef2', '#fff8d8'], brilho: [255, 246, 214], nuvens: [[122, 146, 184], [154, 174, 204], [190, 204, 222], [220, 228, 234], [242, 244, 242], [255, 254, 246]], leves: .16, semente: 61, fileiras: [[.72, .1, 4, 1.1], [.52, .19, 2, 2], [.3, .3, 1, 3.2]],
      ar: { luz: [.88, .92, 1], longe: [186, 206, 220], faz: [.6, .32, .06], fio: [255, 247, 226] }, nevoa: ['rgba(198,214,220,.55)', 'rgba(160,176,192,.42)'], fumo: '232,236,238', acesas: 0, parede: [1.34, 1.3, 1.26], corpo: [[20, 24, 48, .26], [40, 44, 70, .1], [255, 250, 226, .24]], diz: 'O céu claro do dia sobre os telhados da cidade, com nuvens altas', aves: 5 },
    entardecer: { ceu: [[44, 32, 78], [74, 42, 94], [118, 54, 100], [168, 70, 92], [210, 94, 76], [236, 130, 68], [248, 170, 82], [254, 208, 124]], astro: 'sol', x: .74, y: .8, yo: .68, r: .98, sol: ['#fffdf0', '#fff6d0', '#ffedaa'], brilho: [255, 168, 88], nuvens: [[62, 36, 80], [96, 46, 90], [146, 62, 92], [204, 90, 80], [246, 146, 82], [255, 206, 126]], leves: .42, semente: 407, fileiras: [[.66, .1, 4, 1.1], [.42, .15, 2, 2], [.18, .2, 1, 3.2]],
      ar: { luz: [.56, .36, .46], longe: [214, 112, 94], faz: [.58, .3, .05], fio: [255, 168, 98] }, nevoa: ['rgba(246,150,94,.55)', 'rgba(178,86,86,.5)'], fumo: '222,150,140', acesas: .8, parede: [1.16, 1, .94], corpo: [[26, 10, 34, .5], [70, 26, 50, .3], [255, 160, 90, .3]], diz: 'O sol se pondo atrás dos telhados da cidade, com nuvens em brasa', aves: 3, voo: .6, estrelas: 4 },
  };
  const NOME = h => h >= 5 && h < 7 ? 'amanhecer' : h >= 7 && h < 17 ? 'dia' : h >= 17 && h < 19 ? 'entardecer' : 'noite';
  // a hora de Brasília, a mesma do Calendário
  const RELOGIO = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), momento = () => RELOGIO.format(new Date()).split(':').map(Number), agora = () => NOME(momento()[0]);

  /* o céu com sol: o degradê, a claridade em volta do sol e os fiapos altos de nuvem */
  function ceuClaro(W, H, hz, T, lx, ly) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, r = sorte(7), vivas = [], al = Math.max(W, hz);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const b = BAYER[(y & 3) << 2 | x & 3], i = (y * W + x) * 4, perto = Math.exp(-Math.hypot((x - lx) * .8, (y - ly) * 1.5) / (al * .2)), q = lim(y / hz) ** 1.25 * 6.8 + (nuvem(x / 60, y / 26) - .5) * .9 + perto * 2.2;
      let k = T.ceu[lim(Math.round(q + b), 0, 7) | 0]; const f = nuvem(x / 34 + T.semente * .37, y / 5.5 + x / 70 + T.semente * .61), m = (f - (.72 - T.leves * .5)) * 13 * lim((hz * .82 - y) / (hz * .3)) * lim(y / (hz * .1));
      if (m + b > .5) { const n = T.nuvens[Math.min(5, (T.leves > .2 ? 3 : 4) + (m + b > 1.6 ? 1 : 0))]; k = k.map((v, j) => Math.round(v + (n[j] - v) * .62)) }
      d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    for (let n = 0; n < (T.estrelas || 0); n++) vivas.push({ x: 6 + r() * (W - 12) | 0, y: 4 + r() * hz * .22 | 0, t: 1, e: ESTRELA[0], f: r() * 6.3, v: 1400 + r() * 1700 });
    return { c, vivas };
  }
  /* um cúmulo: bolas empilhadas sobre a base chata, cada ponto aceso conforme a face que olha para o sol */
  function cumulo(L, A, T, dx, dy, s) {
    const c = document.createElement('canvas'); c.width = L; c.height = A; const g = c.getContext('2d'), im = g.createImageData(L, A), d = im.data, r = sorte(s), bolas = [], n = 6 + L / 15 | 0;
    for (let k = 0; k < n; k++) { const u = (k + .2 + r() * .6) / n * 2 - 1, alto = (1 - u * u) ** .8 * (.5 + r() * .52), R = A * (.14 + .22 * alto * (.7 + r() * .4)); bolas.push([L / 2 + u * (L / 2 - R - 1), A - 3 - R * (.5 + r() * .35), R]); for (let y = A - 2 - R * 1.4; y > A - A * alto * .9 + R * .7; y -= R * .7) bolas.push([L / 2 + u * (L / 2 - R - 2) * .86 + (r() - .5) * R, y, R * (.72 + r() * .3)]) }
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
      const rasga = (nuvem(x / 5 + s, y / 4 + s) - .5) * (1.1 + Math.abs(x / L * 2 - 1) * 1.1); let z = -1, nx = 0, ny = 0; for (const [X, Y, R] of bolas) { const a = (x - X) / R, b = (y - Y) / R, q = 1 + rasga - a * a - b * b; if (q <= 0) continue; const h = Math.sqrt(q) * R + (Y - A) * .12; if (h > z) { z = h; nx = a; ny = b } }
      if (z < 0 && nx === 0 && ny === 0 || y > A - 3 - nuvem(x / 9 + s, 3) * A * .16) continue; const b = BAYER[(y & 3) << 2 | x & 3], base = lim((y - A * .5) / (A * .42)), gx = x / L * 2 - 1, gy = y / A * 2 - 1.1, k = 3 + ((nx * .35 + gx * .65) * dx + (ny * .4 + gy * .8) * dy) * 2.5 * (1 - base * .8) - base * 2.3 + (nuvem(x / 11 + s, y / 4) - .5) * (1.6 + base * 1.8), p = T.nuvens[lim(Math.round(k + b * .8), 0, 5) | 0], i = (y * L + x) * 4;
      d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }
  // as nuvens da janela: as de longe miúdas e baixas, as de perto grandes; cada fileira anda no seu passo
  function nuvens(W, hz, T, lx, ly) {
    const r = sorte(T.semente), l = [], q = Math.max(1, W / 210); T.fileiras.forEach(([y, a, n, v], f) => { for (let k = 0; k < Math.round(n * q); k++) { const A = Math.round(hz * a * (.72 + r() * .5)), L = Math.round(A * (2.3 + r() * 1.3)), x = (k + r() * .6) / Math.round(n * q) * (W + 60) - 30, Y = Math.round(hz * (y + (r() - .5) * .12)), m = Math.hypot(lx - x - L / 2, ly - Y) || 1; l.push({ c: cumulo(L, A, T, (lx - x - L / 2) / m, (ly - Y) / m, T.semente + f * 10 + k), x, y: Y - (A >> 1), L, v }) } }); return l;
  }
  function sol(R, T) {
    const n = R * 2 + 1, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = Math.hypot(x - R, y - R) / R; if (q > 1) continue; g.fillStyle = T.sol[lim(Math.round(q * q * 2.3 + BAYER[(y & 3) << 2 | x & 3] * .8), 0, 2) | 0]; g.fillRect(x, y, 1, 1) } return c;
  }

  /* o céu: o degradê pontilhado, o rio de estrelas atravessado, a poeira escura no meio dele */
  function ceu(W, H, hz) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, r = sorte(7), vivas = [];
    const dx = Math.cos(-1.02), dy = Math.sin(-1.02), px = W * .54, py = hz * .5, larg = Math.min(W, hz) * .2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const b = BAYER[(y & 3) << 2 | x & 3], i = (y * W + x) * 4, q = lim(y / hz) ** 1.7 * 6.6 + (nuvem(x / 46, y / 30) - .5) * 1.1;
      let k = NOITE[lim(Math.round(q + b), 0, 7) | 0];
      const u = (x - px) * -dy + (y - py) * dx + (nuvem(x / 60 + 3, y / 60) - .5) * larg * 1.5, corpo = Math.exp(-(u * u) / (larg * larg)), n = corpo < .08 ? 0 : nuvem(x / 22, y / 22 + 40), fenda = corpo < .08 ? 0 : Math.exp(-((u - larg * .12) ** 2) / (larg * larg * .035)) * lim((nuvem(x / 17 + 20, y / 17) - .3) * 2.6);
      const m = corpo * (.35 + n * 1.25) * (1 - fenda * .85) * lim((hz - y) / (hz * .4)) * 6.4 - 1.5;
      if (m + b > 0) k = LEITE[lim(Math.round(m + b), 0, 5) | 0];
      // as estrelas miúdas: mais juntas dentro do rio
      const s = r(); if (y < hz && s < .006 + corpo * .03 * (1 - fenda * .7)) { const e = ESTRELA[r() * 4 | 0], f = .35 + r() * .55; k = k.map((v, j) => Math.round(v + (e[j] - v) * f)) }
      d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // as grandes, que piscam: afastadas umas das outras
    for (let t = 0; t < 900 && vivas.length < 16 + W * hz / 3600; t++) { const x = 3 + r() * (W - 6) | 0, y = 3 + r() * (hz * .86) | 0; if (vivas.every(v => Math.hypot(v.x - x, v.y - y) > 17)) vivas.push({ x, y, t: r() < .16 ? 3 : r() < .45 ? 2 : 1, e: ESTRELA[r() * 4 | 0], f: r() * 6.3, v: 900 + r() * 1700 }) }
    return { c, vivas };
  }
  /* a mesma lua fina que se vê da sala e do quarto, acesa por baixo à direita; o resto dela mal se percebe */
  function lua(R) {
    const n = R * 2 + 1, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), T = ['#fff6dc', '#f4e2b8', '#dcc394', '#a98f78', '#5d5470'];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (x - R) / R, b = (y - R) / R, q = a * a + b * b; if (q > 1) continue; const f = Math.hypot(a + .36, b + .34) - .98, m = nuvem(x / 6 + 11, y / 6) > .54 ? .07 : 0, mar = Math.hypot(a + .32, b + .3) < .27 || Math.hypot(a - .12, b + .42) < .17 || Math.hypot(a + .4, b - .28) < .2, p = BAYER[(y & 3) << 2 | x & 3]; if (f < 0) { g.fillStyle = mar ? '#211f3c' : '#272443'; g.fillRect(x, y, 1, 1); continue } const k = f * 1.5 - m + p * .12; g.fillStyle = T[k > .38 ? 0 : k > .2 ? 1 : k > .09 ? 2 : 3]; g.fillRect(x, y, 1, 1) }
    return c;
  }
  /* a cidade: casas, sobrados e torres de materiais diferentes em três distâncias, com a catedral ao fundo. A cor de cada
     ponto sai do material, da face (virada ou não para a luz) e do ar da hora; a névoa separa uma fileira da outra */
  const MAT = { pedra: [152, 144, 146], ocre: [178, 150, 116], tijolo: [150, 92, 78], azulada: [128, 136, 154], creme: [194, 180, 156], rosada: [174, 132, 122], telha: [138, 66, 56], ardosia: [84, 90, 114], cobre: [88, 130, 118], parda: [112, 78, 64], madeira: [80, 52, 44], verde: [74, 96, 84], vidro: [70, 82, 112], cal: [214, 204, 186], ferro: [58, 52, 62], breu: [40, 38, 62], lume: [255, 206, 128] };
  const FACE = [.5, .7, .87, 1.06, 1.3];
  function cidade(W, H, hz, lx, T) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = sorte(T.rua || 23), luzes = [], fumo = [], relogios = [], dono = new Int8Array(W * H).fill(-1), A = T.ar, memo = {}; let vez = 0, f = 0, D = 0, rj = sorte(9);   // rj: o sorteio miúdo de cada prédio (janelas, manchas), à parte, para a cidade ser a mesma em toda hora
    const cor = (m, n) => memo[m + n + f] || (memo[m + n + f] = 'rgb(' + (m === 'lume' ? MAT.lume : m === 'fio' ? A.fio.map((v, i) => v * (1 - A.faz[f] * .6) + A.longe[i] * A.faz[f] * .6) : MAT[m].map((v, i) => Math.min(255, v * FACE[n] * A.luz[i]) * (1 - A.faz[f]) + A.longe[i] * A.faz[f])).map(Math.round) + ')');
    // cada prédio marca o que cobre: luz ou fumaça de trás não aparece por cima de prédio da frente
    const R = (x, y, w, h, m, n = 2) => { x = Math.round(x); y = Math.round(y); if (w < 1 || h < 1) return; g.fillStyle = cor(m, n); g.fillRect(x, y, w, h); for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) dono.fill(vez, j * W + Math.max(0, Math.min(W, x)), j * W + Math.max(0, Math.min(W, x + w))) };
    const livre = ([x, y, w, h], v) => { for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) if (dono[j * W + i] > v) return false; return true };
    const um = (...l) => l[r() * l.length | 0], sol = (x, w, k = 1) => D ? x + w - k : x, sombra = (x, w, k = 1) => D ? x : x + w - k;   // a beira que olha para a luz e a que foge dela
    function janela(x, y, w, h, m, arco, chance, veneziana) {
      const s = rj(), acesa = s < chance * T.acesas, q = rj();
      if (f) { R(x - 1, y - 1, w + 2, 1, m === 'cal' || m === 'creme' ? 'pedra' : 'cal', 3); R(x - 1, y, 1, h, m, 1); R(x + w, y, 1, h, m, 3) }
      R(x, y, w, h, 'vidro', T.sol && f ? 1 : 0); if (f && T.sol) { R(x, y, w, 1, 'vidro', 0); if (q < .45) R(x + (w > 2 ? 1 : 0), y + 1, 1, h - 2, 'vidro', 4) } if (arco && w > 2) { R(x, y, 1, 1, m, 2); R(x + w - 1, y, 1, 1, m, 2) }
      if (f) { R(x - 1, y + h, w + 2, 1, 'cal', 3); R(x - 1, y + h + 1, w + 2, 1, m, 1) }
      if (f === 2 && veneziana) { R(x - 2, y, 1, h, veneziana, 2); R(x + w + 1, y, 1, h, veneziana, 2) }
      if (acesa) luzes.push([x, y + (arco && w > 2 ? 1 : 0), w, h - (arco && w > 2 ? 1 : 0), q, vez]);
    }
    function parede(x, y, w, m) {
      const h = H - y; R(x, y, w, h, m, 2); const k = Math.max(1, Math.round(w * .16)); R(sombra(x, w, k), y, k, h, m, 1); if (f) R(sombra(x, w), y, 1, h, m, 0);
      if (f) { for (let n = 0; n < w * Math.min(h, 60) / (m === 'tijolo' ? 13 : 26); n++) R(x + 1 + rj() * (w - 4), y + 2 + rj() * Math.min(h, 60), 1 + rj() * 2 | 0, 1, m, rj() < .6 ? 1 : 3); if (m === 'pedra' || m === 'azulada') for (let j = y + 3; j < H; j += 5) { R(x, j, 2, 2, m, 3); R(x + w - 2, j + 2, 2, 2, m, D ? 3 : 1) } }
      R(sol(x, w), y, 1, h, 'fio'); R(x, y, w, 1, m, 0); if (f) R(x, y + 1, w, 1, m, 1);
    }
    function andares(x, y, w, m) {
      const fh = [7, 10, 12][f], passo = [5, 7, 9][f], jw = f === 0 ? 1 : f === 1 ? 2 : 3, jh = [3, 4, 6][f], n = Math.max(1, (w - 3) / passo | 0), x0 = x + (w - (n * passo - (passo - jw)) >> 1), arco = r() < .4, ven = r() < .5 ? um('verde', 'madeira', 'ardosia') : null; let k = 0;
      for (let j = y + [3, 4, 5][f]; j < H + 2; j += fh, k++) { for (let i = 0; i < n; i++) if (rj() > .05 && (f < 2 || j + jh < H)) janela(x0 + i * passo, j, jw, jh, m, arco && k < 2, j < hz + 40 ? .3 : .12, ven); if (f && k % 2 === 0) { R(x, j + jh + 2, w, 1, m, 3); R(x, j + jh + 3, w, 1, m, 1) } }
      if (f === 2 && r() < .45 && y + 5 + fh + jh + 2 < H) { const j = y + 5 + fh, i = r() * n | 0, bx = x0 + i * passo - 3; R(bx, j + jh, jw + 6, 1, 'ferro', 1); for (let q = 0; q < jw + 6; q += 2) R(bx + q, j + jh - 3, 1, 3, 'ferro', 1); R(bx, j + jh - 3, jw + 6, 1, 'ferro', 2) }   // a sacada de ferro
    }
    function chamine(x, y, h) { const w = f ? 4 : 2; R(x, y - h, w, h + 5, 'tijolo', 2); R(sombra(x, w, w >> 1), y - h, w >> 1, h + 5, 'tijolo', 1); if (f) { for (let j = y - h + 2; j < y + 4; j += 2) R(x + (j & 2 ? 0 : 2), j, 1, 1, 'tijolo', 1); R(x - 1, y - h, w + 2, 1, 'pedra', 3); R(x, y - h - 2, 1, 2, 'telha', 2); R(x + w - 1, y - h - 2, 1, 2, 'telha', 1); if (r() < .55) fumo.push([x + 1, y - h - 2, r(), vez]) } R(sol(x, w), y - h + 1, 1, h, 'fio') }
    // a água do telhado vista de frente: fiadas de telha, cumeeira e o beiral com sombra
    function agua(x, y, w, h, recuo, m) {
      for (let k = 0; k < h; k++) { const q = Math.round(recuo(k / h)), X = x - 1 + q, l = w + 2 - q * 2; if (l < 2) break; const z = Math.max(1, l * .2 | 0); R(X, y - k, l, 1, m, 2); R(sombra(X, l, z), y - k, z, 1, m, 1); if (f && k % 3 === 1) for (let i = X + (k % 2 ? 1 : 3); i < X + l - 1; i += 4) R(i, y - k, 2, 1, m, 1); else if (f && k % 3 === 2) for (let i = X + (k % 2 ? 2 : 0); i < X + l - 1; i += 4) R(i, y - k, 1, 1, m, 3); R(sol(X, l), y - k, 1, 1, 'fio'); if (k === h - 1) R(X, y - k, l, 1, 'fio') }
      R(x - 1, y, w + 2, 1, m, 0);
    }
    function mansarda(x, y, m, t) { const w = 7; R(x, y - 5, w, 6, m, 2); R(sombra(x, w, 2), y - 5, 2, 6, m, 1); for (let k = 0; k < 4; k++) R(x - 1 + k, y - 6 - k, w + 2 - k * 2, 1, t, k ? 3 : 1); R(sol(x - 1, w + 2), y - 6, 1, 1, 'fio'); janela(x + 2, y - 4, 3, 4, m, true, .4) }
    // o frontão: a parede sobe até a ponta, com a beira do telhado dos dois lados (ou em degraus)
    function frontao(x, y, w, h, m, t, degrau) {
      for (let k = 0; k < h; k++) { const q = degrau ? Math.min(w / 2 - 2, Math.floor(k / 4) * Math.max(2, Math.round(w / 2 / (h / 4)))) : f ? w / 2 * k / h : k, X = Math.round(x + q), l = Math.round(w - q * 2), z = Math.max(1, l * (f ? .16 : .42) | 0); if (l < 1) break; R(X, y - k, l, 1, m, 2); R(sombra(X, l, z), y - k, z, 1, m, 1); if (degrau) { if (k % 4 === 3) R(X - 1, y - k - 1, l + 2, 1, 'cal', 3); R(sol(X, l), y - k, 1, 1, 'fio') } else { const e = f ? 2 : 1; R(X - e, y - k, e, 1, t, D ? 1 : 3); R(X + l, y - k, e, 1, t, D ? 3 : 1); R(D ? X + l + e - 1 : X - e, y - k, 1, 1, 'fio') } }
      if (!f && w > 9) R(x + (w >> 1) - 1, y - 3, 2, 3, 'vidro', 0);
      if (f && w > 13) { const cx = x + (w >> 1) - 1; if (h > 13) janela(cx - (f > 1 ? 1 : 0), y - (h * .45 | 0), f > 1 ? 3 : 2, f > 1 ? 5 : 3, m, true, .45); }
    }
    // o enxaimel: duas vigas inteiras, um esteio entre cada par de janelas e a mão-francesa nos cantos
    function enxaimel(x, y, w, h) { const n = Math.max(1, (w - 3) / 9 | 0), x0 = x + (w - (n * 9 - 6) >> 1); R(x + 1, y, w - 2, h, 'cal', 2); R(sombra(x, w, 3), y, 3, h, 'cal', 1); for (const i of [x, x + w - 2]) R(i, y, 2, h, 'madeira', i === x ? 2 : 1); for (let i = 0; i < n - 1; i++) R(x0 + i * 9 + 5, y, 2, h, 'madeira', 2); for (let k = 0; k < 3; k++) { R(x + 2 + k, y + 4 - k, 1, 2, 'madeira', 2); R(x + w - 3 - k, y + 4 - k, 1, 2, 'madeira', 1) } R(x, y, w, 2, 'madeira', 2); R(x, y + h - 1, w, 2, 'madeira', 1) }
    // a flecha: um lado claro, outro escuro, com pontas nas quinas e a cruz
    function flecha(x, y, w, h, m) {
      const cx = x + (w - 1) / 2; if (!T.sol) m = 'breu'; for (let k = 0; k < h; k++) { const l = Math.max(1, Math.round((w + 2) * (1 - k / h) ** 1.25)), X = Math.round(cx - (l - 1) / 2), z = l >> 1; R(X, y - k, l, 1, m, 3); R(sombra(X, l, z), y - k, z, 1, m, 1); if (f && k % 4 === 2 && l > 3) R(X + 1, y - k, l - 2, 1, m, 1); if (f && k % 5 === 4 && l > 2) { R(X - 1, y - k, 1, 1, m, 3); R(X + l, y - k, 1, 1, m, 1) } if (l > 2 && (T.sol || k < h / 2)) R(sol(X, l), y - k, 1, 1, 'fio'); else if (l < 3) R(X, y - k, l, 1, 'ferro', 1) }
      const q = Math.round(cx); R(q, y - h - 5, 1, 6, 'ferro', 1); R(q - 1, y - h - 3, 3, 1, 'ferro', 1); if (f) for (const i of [x - 1, x + w]) { R(i, y - 5, 1, 6, 'pedra', i === sol(x - 1, w + 2) ? 4 : 1); R(i, y - 6, 1, 1, 'pedra', 3) }
    }
    function torre(x, y, w, alto, m, t, relogio) {
      R(x, y, w, H - y, m, 2); R(sombra(x, w, w / 3 | 0), y, w / 3 | 0, H - y, m, 1); R(sol(x, w), y, 1, H - y, 'fio'); for (let j = y + 13; j < H; j += 14) { R(x - 1, j, w + 2, 1, m, 4); R(x - 1, j + 1, w + 2, 1, m, 0) } R(x - 1, y, w + 2, 1, m, 4); R(x - 1, y + 1, w + 2, 1, m, 0);
      const a = Math.max(2, w >> 2), v = w >= 9 ? [x + 2, x + w - 2 - a] : [x + (w - a >> 1)]; for (const i of v) { R(i, y + 4, a, 7, 'ferro', 0); if (f) { R(i, y + 3, a, 1, m, 4); for (let j = y + 6; j < y + 11; j += 2) R(i, j, a, 1, 'madeira', 1) } { const s = rj(), q = rj(); if (s < .5 * T.acesas) luzes.push([i, y + 5, a, 5, q, vez]) } }
      if (relogio && w > 8) { const cx = x + (w >> 1), cy = y + 20; for (let j = -4; j < 5; j++) for (let i = -4; i < 5; i++) { const q = i * i + j * j; if (q < 19) R(cx + i, cy + j, 1, 1, q > 11 ? 'ferro' : T.acesas ? 'lume' : 'cal', q > 11 ? 2 : 3) } relogios.push([cx, cy, cor('ferro', 0), vez]) }
      flecha(x, y - 1, w, alto, t);
    }
    // a catedral, acima dos telhados do meio: duas torres, a rosácea e o corpo com arcobotantes
    function catedral(cx, y) {
      const m = 'pedra', n = 26; D = cx < lx ? 1 : 0; R(cx - 38, y + 16, 76, H, m, 2); R(sombra(cx - 38, 76, 26), y + 16, 26, H, m, 1); for (let i = cx - 38; i < cx + 38; i += 8) { R(i, y + 13, 2, 40, m, 3); R(i, y + 10, 1, 3, m, 4) } agua(cx - 37, y + 16, 74, 11, u => u * 7, 'ardosia');
      frontao(cx - 13, y + 10, n, 17, m, 'ardosia'); parede(cx - 13, y + 10, n, m); for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) { const q = Math.hypot(i, j); if (q < 5.6) R(cx + i, y + 17 + j, 1, 1, q > 4.4 ? m : 'vidro', q > 4.4 ? 4 : q < 1.2 || Math.abs(i) === Math.abs(j) || !i || !j ? 0 : (i + j) & 1 ? 3 : 2) } if (T.acesas) for (const [i, j] of [[-3, -1], [2, -1], [-1, -3], [-1, 2]]) luzes.push([cx + i, y + 17 + j, 2, 2, .3, vez]);
      torre(cx - 24, y - 4, 11, 27, m, 'ardosia'); torre(cx + 13, y - 4, 11, 27, m, 'ardosia', true);
    }
    const nevoa = k => { const chao = hz + [2, 17][k]; for (let y = chao - 16; y < chao + 6; y++) for (let x = 0; x < W; x++) if ((y - chao + 16) / 22 * .55 > BAYER[(y & 3) << 2 | x & 3] + .47) { g.fillStyle = T.nevoa[k]; g.fillRect(x, y, 1, 1) } };
    const CX = Math.round(W * (W > 260 ? .673 : .733));
    for (f = 0; f < 3; f++) {
      vez = f * 2; const chao = hz + [2, 17, 38][f]; let x = -5 - r() * 7, ant = '', desdeTorre = 1, topo = 0, fimX = -99;
      if (f === 1) { vez = 1; catedral(CX, hz - 35); vez = 2 }
      while (x < W + 4) {
        const w = Math.round([11, 19, 27][f] + r() * [8, 12, 17][f]), X = Math.round(x), diante = f && X < CX + [0, 27, 15][f] && X + w > CX - [0, 27, 15][f], h = Math.round([9, 13, 17][f] + r() * [9, 13, 17][f] * (diante ? .12 : 1)), y = Math.round(chao - h), m = um(...['pedra', 'ocre', 'tijolo', 'azulada', 'creme', 'rosada'].filter(v => v !== ant)), t = um('telha', 'telha', 'ardosia', 'parda', 'ardosia'), q = r(); D = X + w / 2 < lx ? 1 : 0; ant = m; desdeTorre++; rj = sorte(r() * 1e9 | 0);
        // a junta: abaixo do telhado mais baixo dos dois vizinhos não bate sol, só fica a emenda escura
        const junta = yy => { if (fimX > X - 4) { const j = Math.max(topo, yy) + 1; R(fimX - 1, j, X - fimX + 1, H, m, 0); R(X, j, 1, H, m, 1) } topo = yy };
        if (q < .16 && desdeTorre > 3 && !diante) { const tw = [7, 9, 13][f]; desdeTorre = 0; torre(X, y - [5, 7, 8][f], tw, [13, 19, 27][f], um('pedra', 'azulada', 'tijolo'), um('ardosia', 'cobre', 'ardosia'), f === 2 || r() < .4); junta(y - [5, 7, 8][f]); fimX = X + tw; x += tw; continue }
        if (q < .56 || diante && f === 1) {   // a cumeeira corre de lado: a água inteira de frente, com mansardas
          const th = Math.round([6, 10, 14][f] + r() * [3, 5, 6][f]), rec = w * (.1 + r() * .16); if (r() < .8 && !diante) chamine(X + 3 + (w - 10) * (r() < .5 ? .1 : .85), y - th + 2, 5); parede(X, y, w, m); andares(X, y, w, m); const curva = r() < .35; agua(X, y, w, th, curva ? u => rec * 1.3 * u ** 2.2 : u => rec * u, t); if (f === 2) { const n = w > 34 ? 2 : 1; for (let i = 0; i < n; i++) mansarda(Math.round(X + w * (i + .5) / n - 3.5), y - 3, m, t) } else if (f) janela(X + (w >> 1) - 1, y - 6, 2, 3, t, false, .4); if (curva && f) for (let i = X + rec * 1.3 + 1; i < X + w - rec * 1.3; i += 2) R(i, y - th - 2, 1, 2, 'ferro', 1), R(i, y - th - 1, 2, 1, 'ferro', 1);
        } else {   // o oitão virado para a rua, liso, em degraus ou de enxaimel
          const th = Math.min(diante ? 20 : 99, f ? Math.round(w * (.52 + r() * .28)) : w >> 1), deg = f && r() < .38; if (r() < .7 && !diante) chamine(X + (r() < .5 ? 2 : w - 7), y - (th * .3 | 0), 7); frontao(X, y, w, th, m, t, deg); parede(X, y, w, m); if (f === 2 && !deg && r() < .5) enxaimel(X, y + 1, w, 13); andares(X, y, w, m);
        }
        const beco = r() < .22 ? 2 : 0; junta(y); if (beco) R(X + w, y + 3, beco + 1, H, m, 0); fimX = X + w; x += w + beco;
      }
      if (f < 2) nevoa(f);
    }
    return { c, relogios: relogios.filter(([x, y, , v]) => livre([x - 3, y - 3, 7, 7], v)), luzes: luzes.filter(l => livre(l, l[5])), fumo: fumo.filter(([x, y, , v]) => livre([x - 3, y - 18, 11, 18], v)) };
  }
  /* o caixilho da janela visto de perto (redondo no quarto, em ogiva na sala), a parede em volta e o parapeito */
  function moldura(W, H, peito, ogiva, T) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, r = sorte(5);
    const F = [[16, 7, 8], [122, 62, 30], [168, 92, 42], [108, 50, 27], [82, 36, 22], [70, 30, 20], [92, 42, 24], [54, 22, 17], [20, 9, 9]], cx = (W - 1) / 2, cy = peito * .5, rx = W * .53, ry = peito * .56, e = 3.1;
    const aw = W * .5 - 7, ys = peito * .64, ah = ys - 5;
    // a flor-de-lis do papel de parede, a mesma dos cômodos
    const LIS = ['...#...', '..###..', '..###..', '#..#..#', '##.#.##', '.#####.', '...#...', '..###..', '...#...'], lis = (x, y) => { const l = Math.floor(y / 17), a = ((x + (l & 1) * 10) % 20 + 20) % 20, b = ((y % 17) + 17) % 17; return a < 7 && b < 9 && LIS[b][a] === '#' };
    const dist = (x, y) => { if (ogiva) { const u = Math.abs(x - cx) / aw; if (y >= ys) return (u - 1) * aw; const q = 1.732 * (ys - y) / ah, h = Math.hypot(u + 1, q); return (h - 2) * h / Math.hypot((u + 1) / aw, 1.732 * q / ah) } const a = Math.abs(x - cx) / rx, b = Math.abs(y - cy) / ry, k = (a ** e + b ** e) ** (1 / e); return (k - 1) * Math.min(rx, ry) };
    for (let y = 0; y < peito; y++) for (let x = 0; x < W; x++) {
      const k = dist(x, y); if (k < 0) continue; const i = (y * W + x) * 4, n = (nuvem(x / 3, y / 13) - .5) * 26; let p = F[Math.min(8, k * .8 | 0)];
      if (k > 11) p = lis(x, y) ? [40 + n * .4, 11, 16] : [58 + n * .5, 19 + n * .2, 25 + n * .2]; else if (k > 1.3) p = [p[0] + n, p[1] + n * .55, p[2] + n * .35];
      const sombra = y < cy ? 1 : .86, [lr, lg, lb] = T.parede; d[i] = p[0] * sombra * lr; d[i + 1] = p[1] * sombra * lg; d[i + 2] = p[2] * sombra * lb; d[i + 3] = 255;
    }
    for (let y = peito; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, k = y - peito, n = (nuvem(x / 16, y / 2.2) - .5) * 34 + (r() - .5) * 4; let p = k === 0 ? [206, 178, 170] : k === 1 ? [158, 92, 62] : k < 11 ? [112 - k * 2.6 + n, 52 - k * 1.3 + n * .55, 32 - k * .7 + n * .35] : k === 11 ? [150, 78, 40] : k < 14 ? [22, 9, 9] : [60 + n * .8 - Math.min(24, k * .5), 25 + n * .4 - Math.min(9, k * .2), 19 + n * .3];
      d[i] = p[0] * T.parede[0]; d[i + 1] = p[1] * T.parede[1]; d[i + 2] = p[2] * T.parede[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }

  function abre({ folha, fecha, comodo, hora = agora(), horas }) {
    const T = HORAS[hora], deNoite = hora === 'noite', hm = horas || momento();   // céu e relógios ficam na hora em que a janela abriu
    const ogiva = comodo === 'sala';   // a janela da sala termina em ponta; a do quarto é redonda
    const v = document.createElement('div'); v.className = 'ceu-j'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'O céu pela janela'); v.setAttribute('aria-describedby', deNoite ? 'ceuCv ceuFala' : 'ceuCv');
    v.innerHTML = `<canvas id="ceuCv" role="img" aria-label="${T.diz}"></canvas><div class="ceu-cx${deNoite ? '' : ' so'}">${deNoite ? `<p id="ceuFala">${FALA}</p>` : ''}<button type="button" class="ceu-b">Sair da janela</button></div>`;
    document.body.append(v); document.body.classList.add('janela'); const cv = v.querySelector('canvas'), g = cv.getContext('2d'), fora = ['#palco', '.barra-q', '#ctl', '#atalhos'].map(q => document.querySelector(q)).filter(Boolean); fora.forEach(n => { n.inert = true });
    let W, H, P, BT, C, L, D, M, B, N = [], hz, vw = 0, vh = 0, tR = 0, aberto = 0, lx, ly, fim = false, id = 0, ult = 0; const t0 = performance.now();
    function mede() {
      const w = vw = v.clientWidth, h = vh = v.clientHeight, s = Math.max(2, Math.round(Math.min(w / 200, h / 205))); W = Math.ceil(w / s); H = Math.ceil(h / s); cv.width = W; cv.height = H; cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
      const cx = Math.ceil(v.querySelector('.ceu-cx').offsetHeight / s); P = H - Math.max(30, cx + 16); BT = Math.ceil((v.querySelector('.ceu-cx').getBoundingClientRect().top - v.getBoundingClientRect().top) / s) + 1; hz = Math.round(P * .8); lx = Math.round(W * (ogiva ? .34 : .25)); ly = Math.round(hz * (ogiva ? .36 : .2)); if (!deNoite) { const m = ogiva ? .5 + (T.x - .5) * .72 : T.x; lx = Math.round(W * m); ly = Math.round(hz * (ogiva && T.y < .5 ? T.y + .16 : ogiva && T.yo || T.y)) } const R = Math.round(Math.min(W, P) * .075 * (T.r || 1)); C = deNoite ? ceu(W, P, hz) : ceuClaro(W, P, hz, T, lx, ly); L = deNoite ? lua(R) : sol(R, T); N = deNoite ? [] : nuvens(W, hz, T, lx, ly); D = cidade(W, P, hz, lx, T); M = moldura(W, H, P, ogiva, T);
    }
    function pinta(agora) {
      const t = agora - t0, vivo = !calmo.matches; g.drawImage(C.c, 0, 0);
      const R = L.width >> 1; g.globalCompositeOperation = 'lighter'; for (const [q, a] of deNoite ? [[5.2, .07], [2.7, .13]] : [[9, .16], [4.6, .22], [2.2, .3]]) { const h = g.createRadialGradient(lx, ly, 0, lx, ly, R * q); h.addColorStop(0, `rgba(${T.brilho},${a})`); h.addColorStop(1, `rgba(${T.brilho},0)`); g.fillStyle = h; g.fillRect(lx - R * q, ly - R * q, R * q * 2, R * q * 2) } g.globalCompositeOperation = 'source-over'; g.drawImage(L, lx - R, ly - R);
      for (const s of C.vivas) {
        if (Math.hypot(s.x - lx, s.y - ly) < R * 1.8) continue; const k = vivo ? .62 + .38 * Math.sin(t / s.v * 3 + s.f) : .85, cor = a => `rgba(${s.e},${a.toFixed(2)})`; g.fillStyle = cor(k); g.fillRect(s.x, s.y, 1, 1); if (s.t > 1) { g.fillStyle = cor(k * .62); g.fillRect(s.x - 1, s.y, 3, 1); g.fillRect(s.x, s.y - 1, 1, 3); g.fillStyle = cor(1); g.fillRect(s.x, s.y, 1, 1) } if (s.t > 2) { g.fillStyle = cor(k * .3); g.fillRect(s.x - 4, s.y, 9, 1); g.fillRect(s.x, s.y - 4, 1, 9) }
      }
      for (const n of N) { const vao = W + n.L + 20, x = ((n.x + n.L + (vivo ? t / 1000 * n.v * .5 : 0)) % vao + vao) % vao - n.L; g.drawImage(n.c, Math.round(x), n.y) }
      // aves ao longe, batendo asa
      for (let k = 0; k < (T.aves || 0); k++) { const u = ((vivo ? t / 46000 : 0) + .36) % 1, a = Math.round(W * (1.1 - u * 1.2) + Math.abs(k - 2) * 7), y = Math.round(hz * (T.voo || .4) + (k - 2) * 4 - u * hz * .12 + Math.sin(t / 900 + k) * 1.2), asa = vivo ? Math.sin(t / 170 + k * 1.7) > 0 : k & 1; g.fillStyle = deNoite ? '#000' : 'rgba(38,28,52,.82)'; g.fillRect(a, y, 1, 1); if (asa) { g.fillRect(a - 2, y - 1, 2, 1); g.fillRect(a + 1, y - 1, 2, 1) } else { g.fillRect(a - 2, y + 1, 1, 1); g.fillRect(a - 1, y, 3, 1); g.fillRect(a + 2, y + 1, 1, 1) } }
      // uma estrela cadente de vez em quando
      if (vivo && deNoite) { const n = Math.floor((t + 5200) / 7400), k = ((t + 5200) % 7400) / 620; if (k < 1) { const r = sorte(n * 91 + 3), x0 = W * (.12 + r() * .5), y0 = hz * (.08 + r() * .3), c = Math.min(W, hz) * .42; for (let q = 0; q < 16; q++) { const e = k - q * .017; if (e < 0) break; g.fillStyle = `rgba(255,248,230,${((1 - q / 16) * Math.sin(Math.PI * k)).toFixed(2)})`; g.fillRect(Math.round(x0 + c * e), Math.round(y0 + c * .46 * e), q < 2 ? 2 : 1, 1) } } }
      g.drawImage(D.c, 0, 0);
      for (const [x, y, w, h, f] of D.luzes) { const k = vivo && f > .8 ? .75 + .25 * Math.sin(t / 300 + f * 40) : 1; g.fillStyle = `rgba(255,${176 + (f * 40 | 0)},92,${(k * .92).toFixed(2)})`; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,150,60,.13)'; g.fillRect(x - 1, y - 1, w + 2, h + 2) }
      // os relógios das torres marcam a hora de Brasília: o ponteiro grande em doze posições, o pequeno na hora
      if (D.relogios.length) { const [h, m] = hm, pt = (x, y, a, l) => { for (let k = 0; k <= l; k++) g.fillRect(x + Math.round(Math.sin(a) * k), y - Math.round(Math.cos(a) * k), 1, 1) }; for (const [x, y, q] of D.relogios) { g.fillStyle = q; pt(x, y, Math.round(m / 5) * Math.PI / 6, 3); pt(x, y, Math.round((h % 12) + m / 60) * Math.PI / 6, 2) } }
      for (const [x, y, f] of D.fumo) for (let k = 0; k < 6; k++) { const u = ((vivo ? t / 5200 : .4) + k / 6 + f) % 1; g.fillStyle = `rgba(${T.fumo},${(.26 * (1 - u)).toFixed(2)})`; g.fillRect(Math.round(x + Math.sin(u * 5 + f * 9) * 2 + u * 7), Math.round(y - 2 - u * 17), u > .4 ? 3 : 2, 2) }
      g.drawImage(M, 0, 0);
      // você, de costas, encostado no parapeito: a lua pega no lado esquerdo do cabelo
      if (folha) { const x = (W >> 1) - 40, y = P - 57, s = vivo && Math.sin(t / 1600) > .2 ? 1 : 0; if (!B) { const b = B = document.createElement('canvas'); b.width = 80; b.height = 96; const z = b.getContext('2d'); z.drawImage(folha, 320, 288, 80, 96, 0, 0, 80, 96); z.globalCompositeOperation = 'source-atop'; const e = lx < W / 2, q = z.createLinearGradient(e ? 58 : 22, 0, e ? 22 : 58, 0); [0, .7, 1].forEach((p, k) => q.addColorStop(p, `rgba(${T.corpo[k]})`)); z.fillStyle = q; z.fillRect(0, 0, 80, 96) } g.drawImage(B, 0, 0, 80, 68, x, y + s, 80, 68); const l = Math.min(28, BT - y - 68); if (l > 0) g.drawImage(B, 0, 68, 80, l, x, y + 68, 80, l) }
    }
    const roda = a => { if (fim) return; if (a - ult > 66) { ult = a; pinta(a) } if (!calmo.matches) id = requestAnimationFrame(roda) };
    const sai = () => { if (fim) return; fim = true; cancelAnimationFrame(id); clearTimeout(tR); solta(); removeEventListener('resize', torna); document.removeEventListener('keydown', tk, true); SOM.tocar('fecha', .4); v.classList.remove('on'); setTimeout(() => v.remove(), calmo.matches ? 0 : 320); document.body.classList.remove('janela'); fora.forEach(n => { n.inert = false }); fecha() };
    const torna = () => { clearTimeout(tR); tR = setTimeout(() => { if (v.clientWidth === vw && v.clientHeight === vh) return; mede(); pinta(performance.now()) }, 150) }, tk = e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); else if (['Escape', 'e', 'E'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) sai() } else if (e.key === 'Tab') { e.preventDefault(); b.focus() } }, solta = SIS.camada(sai), b = v.querySelector('button');
    addEventListener('resize', torna); document.addEventListener('keydown', tk, true); b.onclick = e => { if (e.detail && performance.now() - aberto < 400) return; sai() };   // o segundo toque de um toque duplo não fecha
    SOM.tocar('abre', .4); void v.offsetWidth; v.classList.add('on'); aberto = performance.now(); b.focus({ preventScroll: true });
    // primeiro a janela responde ao toque; a paisagem é montada dois quadros depois
    id = requestAnimationFrame(() => { id = requestAnimationFrame(a => { mede(); pinta(a); if (!calmo.matches) id = requestAnimationFrame(roda) }) });
  }

  /* as janelas pequenas, dentro dos cômodos: a arte de fundo é a da noite; nas outras horas o vidro (e só ele) recebe o céu
     da hora, atrás dos caixilhos, das velas e das árvores, e a claridade entra no cômodo */
  // e: quanto do ponto é vidro; vela: o que fica na frente dele; facho: o sol no chão (de x0 a x1, de y0 a y1)
  const lamina = (x, y, c) => { const d = Math.abs(x - c); return y < 127 && y > 49 && d <= 6 && (y >= 61 || d <= 6.4 * ((y - 49) / 12) ** .62) };
  const VIDROS = {
    quarto: { q: [218, 33, 293, 107], raio: 60, claro: .95, fim: 1.04, sol: { amanhecer: [.2, .74], dia: [.24, .24], entardecer: [.74, .74] }, nuvens: [[.62, .16, 46], [.02, .86, 32], [.5, .44, 36]], facho: { x0: 218, x1: 294, y0: 160, y1: 224, abre: 5, forca: .3, oval: true },
      e: (x, y, r, v, b) => Math.hypot(x - 255, y - 69.5) < 37.5 && !(x > 252 && x < 257) && !(y > 65 && y < 70) && (b > r - 2 || x > 256 && x < 260 && r < 60 && Math.abs(y - 69.5) < 34 || r * .3 + v * .59 + b * .11 > 120 || x > 262 && x < 279 && y > 43 && y < 60) },
    sala: { q: [28, 34, 164, 128], c: [146, 81], raio: 46, claro: .86, fim: 1.3, sol: { amanhecer: [.8, .6], dia: [.8, .3], entardecer: [.8, .56] }, nuvens: [[.86, .22, 26], [.7, .62, 26], [.84, .8, 26], [.06, .08, 30]], facho: { x0: 134, x1: 160, y0: 178, y1: 226, abre: 6, forca: .2 },   // o vidro em leque da porta também
      e: (x, y, r, v, b) => x < 120 || y < 49 ? b > r + 8 : (lamina(x, y, 137) || lamina(x, y, 155)) && !(y > 76 && y < 81) && !(y > 101 && y < 104),
      vela: (x, y, r, v) => x > 151 && y > 94 && (r > 160 || r > 60 && v < r * .29) },
    oficina: { q: [254, 60, 298, 107], raio: 44, claro: .92, fim: 1.04, sol: { amanhecer: [.24, .5], dia: [.24, .24], entardecer: [.76, .46] }, nuvens: [[.6, .12, 24], [.05, .4, 22]], mata: { amanhecer: ['#7a5f7e', '#3b3050'], dia: ['#7f9f93', '#3a5a50'], entardecer: ['#94505a', '#40233c'] },
      e: (x, y, r, v, b) => (x > 254 && x < 273 || x > 277 && x < 297) && (y > 60 && y < 82 || y > 84 && y < 107) && b > r - 6, arvore: (x, y, r, v, b) => y > 84 && b < 50 },
  };
  const FACHO = { amanhecer: ['255,176,128', .5, 1], dia: ['255,206,136', .34, .8], entardecer: ['255,146,72', -.5, 1] };   // a cor, a inclinação e o comprimento
  const casa = (() => {
    let V = null, FD, SW, SH, hora = 'noite', visto = -1e9, arte = null, raio = null;
    const liso = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t) };
    // o sol que entra: um losango que foge do sol, com a sombra do caixilho no meio
    function chao() {
      raio = null; const F = V.facho; if (!F) return; const [cor, inc, comp] = FACHO[hora], q = cor.split(',').map(Number), y1 = Math.round(F.y0 + (F.y1 - F.y0) * comp), c = document.createElement('canvas'); c.width = SW; c.height = SH; const g = c.getContext('2d'), im = g.createImageData(SW, SH), d = im.data, m = (F.x0 + F.x1) / 2;
      for (let y = F.y0 - 3; y < y1 + 5; y++) for (let x = 0; x < SW; x++) {
        const t = lim((y - F.y0) / (y1 - F.y0)), dx = (y - F.y0) * inc * (F.oval ? .62 : 1), meia = (F.x1 - F.x0) / 2 + F.abre * t, a = (x - m - dx) / meia, b = t * 2 - 1, pontilho = (BAYER[(y & 3) << 2 | x & 3]) * 2.6,   // a janela redonda deita uma oval; a alta, um losango
          k = F.oval ? liso(-2, 6, (1 - Math.hypot(a, b)) * (y1 - F.y0) / 2 + pontilho) * (y >= F.y0 && y <= y1 ? 1 : 0) : liso(-3, 4, meia - Math.abs(x - m - dx)) * liso(-3, 5, Math.min(y - F.y0, (y1 - y) * 1.2)); if (k <= 0) continue;
        const g1 = F.oval ? 2.2 : 1, cruz = 1 - .8 * (1 - liso(g1, g1 + 1.6, Math.abs(x - m - dx))) - .8 * (1 - liso(g1 * .8, g1 + 1.4, Math.abs(t - (F.oval ? .5 : .46)) * (y1 - F.y0))), i = (y * SW + x) * 4; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255 * F.forca * k * Math.max(.2, cruz) * (1 - t * (F.oval ? .3 : .45));
      }
      g.putImageData(im, 0, 0); raio = c;
    }
    function monta() {
      arte = raio = null; if (!V || hora === 'noite') return; const T = HORAS[hora], [x0, y0, x1, y1] = V.q, W = x1 - x0, H = y1 - y0, [sx, sy] = V.sol[hora], lx = Math.round(W * sx), ly = Math.round(H * sy), R = hora === 'dia' ? 4 : 5; chao();
      const c = ceuClaro(W, H, H * V.fim, T, lx, ly).c, g = c.getContext('2d', { willReadFrequently: true }); g.globalCompositeOperation = 'lighter'; const h = g.createRadialGradient(lx, ly, 0, lx, ly, R * 5); h.addColorStop(0, `rgba(${T.brilho},.5)`); h.addColorStop(1, `rgba(${T.brilho},0)`); g.fillStyle = h; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.drawImage(sol(R, T), lx - R, ly - R);
      V.nuvens.forEach(([u, v, L], n) => { const A = Math.max(6, Math.round(L * .36)), m = Math.hypot(lx - W * u, ly - H * v) || 1; g.drawImage(cumulo(L, A, T, (lx - W * u) / m, (ly - H * v) / m, T.semente + n), Math.round(W * u), Math.round(H * v)) });
      const im = g.getImageData(0, 0, W, H), d = im.data, mata = V.mata && V.mata[hora].map(q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16))), px = (X, Y, f) => { const k = (Y * SW + X) * 4; return !!f && f(X, Y, FD[k], FD[k + 1], FD[k + 2]) };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const X = x + x0, Y = y + y0, i = (y * W + x) * 4; if (!px(X, Y, V.e) || px(X, Y, V.vela)) { d[i + 3] = 0; continue }
        if (V.vela && (px(X - 1, Y, V.vela) || px(X + 1, Y, V.vela) || px(X, Y - 1, V.vela) || px(X, Y + 1, V.vela))) { d[i] = 34; d[i + 1] = 14; d[i + 2] = 16; continue }   // o contorno escuro da vela contra o céu
        if (mata && px(X, Y, V.arvore)) [d[i], d[i + 1], d[i + 2]] = mata[1]; else if (mata && Y > 84 && Y > 90 + Math.abs((X + 5) % 9 - 4) * 1.6 + (X / 9 & 1) * 3) [d[i], d[i + 1], d[i + 2]] = mata[0];   // dois planos de pinheiros
        else { d[i] *= V.claro; d[i + 1] *= V.claro; d[i + 2] *= V.claro }
      }
      g.putImageData(im, 0, 0); arte = c;
    }
    function ve() { const t = performance.now(); if (t - visto < 5000) return; visto = t; const h = CEU.agora(); if (h !== hora) { hora = h; monta() } }
    return {
      prepara(cid, fd, sw, sh) { V = VIDROS[cid] || null; FD = fd; SW = sw; SH = sh; hora = CEU.agora(); visto = performance.now(); monta() },
      // o vidro, a claridade em volta dele e o sol no chão; por baixo de quem anda no cômodo
      pinta(g) {
        ve(); if (!arte) return; const [x0, y0, x1, y1] = V.q, T = HORAS[hora], [x, y] = V.c || [(x0 + x1) / 2, (y0 + y1) / 2], R = V.raio * 1.5; g.drawImage(arte, x0, y0);
        g.globalCompositeOperation = 'lighter'; const h = g.createRadialGradient(x, y, V.raio * .4, x, y, R); h.addColorStop(0, `rgba(${T.brilho},.15)`); h.addColorStop(1, `rgba(${T.brilho},0)`); g.fillStyle = h; g.fillRect(x - R, y - R, R * 2, R * 2); if (raio) g.drawImage(raio, 0, 0); g.globalCompositeOperation = 'source-over';
      },
      get noite() { return hora === 'noite' },
    };
  })();
  return { abre, agora, HORAS, casa };
})();
