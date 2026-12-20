/* DEVO v3 · o boneco em pixel, montado em camadas (o mesmo molde para o jogador e para os NPCs).
   Tudo é desenhado no tamanho nativo (64×96) e ampliado sem suavizar. */
(function () {
  let W = 64, H = 96, TX = null, KX = 1; // TX: leva as medidas do boneco para o retrato
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const R = a => a.map(rgb); // rampa: [luz, base, sombra, fundo, contorno]

  const PELES = {
    porcelana: R(['#fff3ec', '#f8dfd2', '#e8bcab', '#cc9384', '#6e3d3a']),
    clara: R(['#ffecdf', '#f6d2b6', '#e2ab8d', '#c1836b', '#683a2d']),
    rosada: R(['#ffe8df', '#f3c8b9', '#de9f91', '#ba756e', '#5e2e32']),
    oliva: R(['#f8e1c2', '#e4c096', '#c69a6e', '#9e7451', '#523524']),
    dourada: R(['#f5d3a6', '#ddae7c', '#bb8954', '#91643a', '#4a2c18']),
    morena: R(['#ddad84', '#bf8658', '#9a643e', '#72462a', '#3a2014']),
    escura: R(['#bb8a64', '#915f3d', '#6e4329', '#502d1a', '#26130a']),
    retinta: R(['#94684c', '#6e462f', '#52301e', '#381e12', '#180a05'])
  };
  const CABELOS = {
    preto: R(['#6e6e86', '#302f3f', '#22202e', '#17151f', '#07060c']),
    castanho_escuro: R(['#966a52', '#4e3127', '#38221b', '#261612', '#120a08']),
    castanho: R(['#c48d66', '#80533a', '#603a28', '#42261a', '#1e100a']),
    ruivo: R(['#f6a46a', '#c8562d', '#983b20', '#6b2817', '#30100a']),
    cobre: R(['#f5c193', '#cb8251', '#9e5c35', '#6f3d23', '#341a0e']),
    mel: R(['#fde8b0', '#e2b96e', '#bb8d4a', '#8b6333', '#3e2a14']),
    platinado: R(['#ffffff', '#ece7de', '#cbc2b2', '#9e9485', '#4a4239']),
    cinza: R(['#dedee4', '#a0a0ac', '#777684', '#555461', '#24232c']),
    azul_noite: R(['#7790c2', '#31446f', '#233250', '#172037', '#090d18']),
    carmim: R(['#e6727e', '#a02437', '#781928', '#53101c', '#25060b']),
    vinho: R(['#ad6276', '#5e2333', '#441825', '#2f1019', '#14060a']),
    rosa_antigo: R(['#f8d6d9', '#db9ea7', '#ba7681', '#8f535e', '#42232a'])
  };
  const OLHOS = {
    castanho: ['#2a160e', '#6e3c1f', '#b27240'], mel: ['#3a220c', '#9e6620', '#e6b052'],
    verde: ['#0f2a1c', '#2f6c46', '#7fc08e'], azul: ['#0e1b38', '#2d5899', '#82b0e6'],
    cinza: ['#1e2228', '#5d6672', '#aeb8c3'], preto: ['#0b0a10', '#2c2a36', '#626074'],
    vermelho: ['#2a0a10', '#921c2e', '#e6606c'], dourado: ['#2e2108', '#ac852f', '#f4d880']
  };
  const ROUPAS = {
    casaca: {
      tecido: R(['#56638a', '#2a3352', '#1d243c', '#13182a', '#06070d']), camisa: R(['#fffbf2', '#efe6d0', '#d2c6a8', '#aa9d7e', '#4d4433']),
      detalhe: R(['#fff3cc', '#e6d3a0', '#bb9e5e', '#8c7239', '#3d2f12']), calca: R(['#62626f', '#383843', '#282830', '#1a1a20', '#09090c']),
      sapato: R(['#5a4641', '#231917', '#170f0e', '#0d0908', '#030202']), laco: R(['#da5464', '#931d2e', '#6c1322', '#4a0d17', '#1e0408'])
    }
  };

  /* ---------- máscaras */
  const nova = () => new Uint8Array(W * H);
  const dentro = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const pega = (m, x, y) => dentro(x, y) && m[y * W + x] === 1;
  function elipse(m, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++)
      if (dentro(x, y) && ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) m[y * W + x] = 1;
    return m;
  }
  function poli(m, p) {
    let y0 = Infinity, y1 = -Infinity; p.forEach(q => { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]) });
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, Math.ceil(y1)); y++) {
      const yc = y + .5, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xa, ya] = p[i], [xb, yb] = p[j];
        if ((ya > yc) !== (yb > yc)) xs.push(xa + (yc - ya) * (xb - xa) / (yb - ya));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - .5)); x <= Math.min(W - 1, Math.floor(xs[k + 1] - .5)); x++) m[y * W + x] = 1;
    }
    return m;
  }
  const T = q => TX ? TX(q) : q;
  const P = p => poli(nova(), p.map(T)), E = (cx, cy, rx, ry) => { const [x, y] = T([cx, cy]); return elipse(nova(), x, y, rx * KX, ry * KX) };
  const INV = (x, y) => TX ? TX.inv(x, y) : [x, y];
  const corta = (m, f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x] && !f(x, y)) m[y * W + x] = 0; return m };
  const move = (m, dx, dy) => { if (!dx && !dy) return m; const o = nova(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x] && dentro(x + dx, y + dy)) o[(y + dy) * W + x + dx] = 1; return o };
  const espelhaP = p => p.map(([x, y]) => [64 - x, y]);

  /* ---------- pintura: cada parte tem máscara, rampa e altura (z) */
  function pinta(partes, sombras) {
    const dono = new Int16Array(W * H).fill(-1), tom = new Int8Array(W * H);
    partes.forEach((p, i) => p.i = i);
    [...partes].sort((a, b) => a.z - b.z).forEach(p => {
      const m = p.m, s = p.luz || {}, dx = s.dx ?? 2, dy = s.dy ?? 2;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!m[y * W + x]) continue;
        let t = 1;
        if (!pega(m, x + dx, y) || !pega(m, x, y + dy)) t = 2;
        if (s.fundo !== false && !pega(m, x + 1, y) && !pega(m, x, y + 1)) t = 3;
        if (s.alto !== false && t === 1 && (!pega(m, x - 1, y) || !pega(m, x, y - 1)) && pega(m, x + 1, y + 1) && pega(m, x + 2, y + 2)) t = 0;
        if (s.f) t = s.f(x, y, t);
        dono[y * W + x] = p.i; tom[y * W + x] = t;
      }
    });
    (sombras || []).forEach(([de, dx, dy, em]) => {
      const cs = partes.filter(p => p.nome === de || p.grupo === de); if (!cs.length) return;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = dono[y * W + x]; if (k < 0) continue; const alvo = partes[k];
        if (em && !em.includes(alvo.grupo || alvo.nome)) continue;
        if (cs.some(c => c !== alvo && c.z > alvo.z && pega(c.m, x - dx, y - dy) && !pega(c.m, x, y))) tom[y * W + x] = Math.max(tom[y * W + x], 2);
      }
    });
    const linha = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = dono[y * W + x]; if (k < 0) continue; const a = partes[k]; if (a.semLinha) continue;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = dentro(x + ox, y + oy) ? dono[(y + oy) * W + x + ox] : -1;
        if (n < 0 || n === k) continue; const b = partes[n];
        if (b.z < a.z && !(a.liga && a.liga.includes(b.grupo || b.nome))) { linha[y * W + x] = a.grupo && a.grupo === b.grupo ? 2 : 1; break }
      }
    }
    const px = new Uint8ClampedArray(W * H * 4);
    for (let i = 0; i < W * H; i++) {
      const k = dono[i]; if (k < 0) continue; const p = partes[k];
      const c = linha[i] === 1 ? p.r[p.linhaTom ?? 4] : linha[i] === 2 ? p.r[Math.max(2, tom[i] + 1)] : p.r[tom[i]];
      px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255;
    }
    const fora = new Uint8ClampedArray(px);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (dono[i] >= 0) continue;
      let k = -1;
      for (const [ox, oy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { if (dentro(x + ox, y + oy) && dono[(y + oy) * W + x + ox] >= 0) { k = dono[(y + oy) * W + x + ox]; break } }
      if (k < 0) continue; const c = partes[k].r[4];
      fora[i * 4] = c[0]; fora[i * 4 + 1] = c[1]; fora[i * 4 + 2] = c[2]; fora[i * 4 + 3] = 255;
    }
    return { px: fora, dono, partes };
  }

  /* ---------- carimbos por letra */
  function carimbo(px, x0, y0, linhas, cores, esp = false) {
    linhas.forEach((l, j) => [...l].forEach((ch, i) => {
      const c = cores[ch]; if (!c) return;
      const x = esp ? x0 + (l.length - 1 - i) : x0 + i, y = y0 + j; if (!dentro(x, y)) return;
      const k = (y * W + x) * 4; px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = 255;
    }));
  }
  const mistura = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  /* olhos (7×8): desenho do olho esquerdo da tela, canto de fora à esquerda; o direito é espelhado.
     K cílio, D íris escura, I íris, L luz da íris, W brilho, S branco do olho, k cílio de baixo */
  const OLHO = {
    redondo: ['..KKKK.', '.KKKKKK', 'KKDDDDK', '.DWWDDS', '.DWDIDS', '.IIIIIS', '.ILLLIS', '..LLWL.', '..kkk..'],
    amendoado: ['....KKK', '..KKKKK', 'KKKDDDK', '.KDWWDS', '.DDWIDS', '.IIIIIS', '..LLLWS', '...kk..', '.......'],
    caido: ['.......', '...KKKK', '.KKKKKK', 'KKDDDDK', '.DWWDDS', '.DWIIDS', '.IILLIS', '..LLWL.', '..kkk..'],
    felino: ['....KKK', '..KKKKK', 'KKKDDKK', '.KDWDDS', '.DDWDIS', '.IIDIIS', '..LLLS.', '...kk..', '.......']
  };
  const meio = a => { const i = a.findIndex(l => /D/.test(l)); const o = a.map(l => l); o[i] = o[i].replace(/[^.]/g, 'K'); for (let j = 0; j < i; j++) o[j] = '.'.repeat(7); return o };
  const SURPRESA = ['..KKKK.', '.KKKKKK', 'KKSSSSK', '.SSDDSS', '.SDWDSS', '.SDIDSS', '.SSLSSS', '..SSS..', '..kkk..'];
  const FECHADO = { feliz: ['.......', '.......', '.......', '..KKK..', '.K...K.', 'K.....K', '.......', '.......', '.......'], calmo: ['.......', '.......', '.......', '.......', '.......', '.KKKKKK', 'KK.kk..', '.......', '.......'] };
  const SOBR = {
    neutro: ['.KKKKK.', 'K......'], raiva: ['KK.....', '..KKK..', '.....KK'], triste: ['.....KK', '..KKK..', 'KK.....'],
    surpresa: ['..KKK..', '.K...K.', 'K......'], pensa: ['KKKKKK.', '.......']
  };
  const BOCA = {
    neutro: ['.KKK.'], sorriso: ['K...K', '.KKK.'], riso: ['KKKKK', 'KRRRK', '.KTK.'], surpresa: ['.KK.', 'KRRK', '.KK.'],
    triste: ['.KKK.', 'K...K'], pensa: ['...KK', '.....'], timido: ['.K.K.', 'K.K.K']
  };
  const EXPR = {
    neutro: { olho: 'aberto', sob: 'neutro', boca: 'neutro' },
    sorriso: { olho: 'aberto', sob: 'neutro', boca: 'sorriso' },
    riso: { olho: 'feliz', sob: 'neutro', boca: 'riso' },
    surpresa: { olho: 'surpresa', sob: 'surpresa', boca: 'surpresa', sobY: -1 },
    triste: { olho: 'meio', sob: 'triste', boca: 'triste' },
    raiva: { olho: 'meio', sob: 'raiva', boca: 'triste' },
    pensativo: { olho: 'meio', sob: 'pensa', boca: 'pensa' },
    timido: { olho: 'meio', sob: 'triste', boca: 'timido', corar: 1 }
  };

  /* ---------- rosto */
  const QUEIXO = {
    redondo: [[16.8, 29], [17.6, 37], [22, 42.8], [27.6, 45.6], [36.4, 45.6], [42, 42.8], [46.4, 37], [47.2, 29]],
    oval: [[16.8, 29], [18.4, 38.4], [23.4, 44.2], [29, 46.8], [35, 46.8], [40.6, 44.2], [45.6, 38.4], [47.2, 29]],
    fino: [[16.8, 29], [18.8, 38], [24.4, 44], [30.4, 47.4], [33.6, 47.4], [39.6, 44], [45.2, 38], [47.2, 29]],
    quadrado: [[16.8, 29], [17.2, 39.2], [20.4, 43.8], [26.4, 45.8], [37.6, 45.8], [43.6, 43.8], [46.8, 39.2], [47.2, 29]]
  };
  const cabeca = rosto => poli(E(32, 28, 15.5, 14.6), (QUEIXO[rosto] || QUEIXO.redondo).map(T));

  /* ---------- cabelos de frente */
  const mecha = (a, b, ponta, curva = 0) => { const mx = (a[0] + ponta[0]) / 2 + curva, my = (a[1] + ponta[1]) / 2; return [a, b, [(b[0] + ponta[0]) / 2 + curva, (b[1] + ponta[1]) / 2], ponta, [mx, my]] };
  const CORTES = {
    bagunca: {
      nome: 'Repicado',
      lado() {
        const cap = corta(E(33.4, 25.6, 16.6, 14.2), (x, y) => y < 25);
        const nuca = P([[30, 16], [47, 19], [50, 30], [48.6, 39], [45.4, 44.6], [41.4, 42.6], [38.6, 45.4], [36.4, 38]]);
        const m = [mecha([17, 20], [23, 16], [16.6, 33.6], -1.4), mecha([21, 16], [29, 14], [22.6, 31], -1.2), mecha([27, 14], [35, 14], [29.6, 29.6], -1)];
        return [{ nome: 'cab', m: cap, z: 0 }, { nome: 'cabN', m: nuca, z: .5 }, { nome: 'cabTopo', m: P([[30, 13.6], [36, 12.8], [41, 9], [38.6, 14]]), z: .6 }, ...m.map((p, i) => ({ nome: 'cab' + i, m: P(p), z: 1 + i % 2 }))];
      },
      costas() {
        const cap = poli(E(32, 26.6, 17.2, 15.2), [[15.4, 28], [48.6, 28], [47.4, 40], [42, 44], [32, 45.4], [22, 44], [16.6, 40]]);
        const m = [mecha([15, 30], [22, 30], [17.6, 44.6], -1), mecha([20, 32], [28, 32], [24.4, 46], 0), mecha([27, 32], [37, 32], [32, 47.2], 0), mecha([36, 32], [44, 32], [39.6, 46], 0), mecha([42, 30], [49, 30], [46.4, 44.6], 1)];
        return [{ nome: 'cab', m: cap, z: 0, f: risca }, { nome: 'cabTopo', m: P([[29, 13], [35, 12.4], [38.6, 7.8], [36.4, 13]]), z: .5 }, ...m.map((p, i) => ({ nome: 'cab' + i, m: P(p), z: 1 + i % 2 }))];
      },
      frente() {
        const cap = corta(E(32, 25.6, 17.2, 14), (x, y) => y < 24);
        const m = [mecha([14.6, 19], [20.5, 17], [17.2, 38], -1), mecha([16, 16], [24.5, 14.5], [20.6, 33], -1.2), mecha([21.5, 14], [29.5, 13.6], [25.4, 31.6], -.8), mecha([27, 13.4], [35.5, 13.6], [32.6, 34], .6), mecha([33, 14], [41.5, 15], [38.8, 31.2], 1), mecha([39, 16], [47.5, 17.6], [44.4, 33], 1.2), mecha([43.6, 19], [49.4, 19.6], [46.8, 38], 1)];
        const topo = P([[27, 13.6], [33.5, 12.6], [37.8, 8.6], [36.6, 13.2]]);
        return [{ nome: 'cab', m: cap, z: 0 }, { nome: 'cabTopo', m: topo, z: .5 }, ...m.map((p, i) => ({ nome: 'cab' + i, m: P(p), z: 1 + (i === 3 ? 2 : i % 2) }))];
      }
    },
    bob: {
      nome: 'Chanel',
      lado() {
        const cap = corta(E(33.6, 25.6, 17, 14.6), (x, y) => y < 25);
        const franja = P([[17.4, 19], [30, 16], [30, 28.4], [26, 27.4], [22.6, 28.8], [19.4, 27.4], [17, 28.4]]);
        const lado = P([[27, 17], [40, 14.6], [46.6, 17.4], [50.4, 23.6], [51.2, 33], [50, 41.4], [46.4, 45.8], [40.6, 46.8], [35, 45.8], [32.2, 41.6], [31.4, 33], [30, 26]]);
        return [{ nome: 'cab', m: cap, z: 0, f: risca }, { nome: 'cabL', m: lado, z: 1, f: (x, y, t) => (x === 37 || x === 43 || x === 48) && y > 28 && y < 45 ? 3 : t }, { nome: 'cabF', m: franja, z: 2, f: risca }];
      },
      costas() { return [{ nome: 'cab', m: E(32, 26.2, 17.8, 15), z: 0, f: risca }, { nome: 'cabC', m: P([[14.2, 24], [49.8, 24], [50.8, 36], [49.4, 43], [45.6, 46.4], [32, 47.2], [18.4, 46.4], [14.6, 43], [13.2, 36]]), z: 1, f: (x, y, t) => (x % 6 === 2) && y > 30 && y < 45 ? 3 : t }] },
      frente() {
        const cap = corta(E(32, 25.6, 17.6, 14.6), (x, y) => y < 25);
        const franja = P([[16.4, 22], [19.6, 15], [26, 11.4], [32, 10.6], [38, 11.4], [44.4, 15], [47.6, 22], [47.6, 26.6], [44.2, 28], [41.2, 26.8], [38, 28.6], [34.6, 27.2], [31.2, 28.8], [27.6, 27.2], [24.2, 28.6], [20.6, 27.2], [16.4, 28]]);
        const fios = (x, y, t) => (x === 24 || x === 31 || x === 38 || x === 44) && y > 20 && y < 27 ? 3 : t;
        const l1 = [[13.8, 24], [17, 19], [21.4, 20], [22, 40], [20.8, 44.2], [17.6, 46], [14.8, 44.6], [13.4, 36]];
        return [{ nome: 'cab', m: cap, z: 0, f: risca }, { nome: 'cabF', m: franja, z: 2, f: (x, y, t) => risca(x, y, fios(x, y, t)) }, { nome: 'cabL0', m: P(l1), z: 1 }, { nome: 'cabL1', m: P(espelhaP(l1)), z: 1 }];
      },
      atras() { return P([[14.4, 24], [49.6, 24], [50.4, 40], [48.6, 45.6], [15.4, 45.6], [13.6, 40]]) }
    },
    longo: {
      nome: 'Longo',
      lado() {
        const cap = corta(E(33.6, 25.6, 17, 14.6), (x, y) => y < 25);
        const franja = P([[17.4, 20], [30, 15.6], [31, 26], [27, 24.6], [24.4, 31], [21, 27], [17.6, 33]]);
        const lado = P([[28, 18], [49.4, 21], [51.6, 50], [49.6, 66], [44.6, 72], [39, 66], [35, 52], [32.6, 40], [30.6, 27]]);
        return [{ nome: 'cab', m: cap, z: 0, f: risca }, { nome: 'cabL', m: lado, z: 1, f: (x, y, t) => (x === 40 || x === 46) && y > 34 && y < 66 ? 3 : t }, { nome: 'cabF', m: franja, z: 2 }];
      },
      costas() { return [{ nome: 'cab', m: E(32, 26.2, 17.8, 15), z: 0, f: risca }, { nome: 'cabC', m: P([[14.6, 24], [49.4, 24], [52.2, 53], [49.6, 69], [44, 74.4], [38, 72], [32, 75], [26, 72], [20, 74.4], [14.4, 69], [11.8, 53]]), z: 1, f: (x, y, t) => (x % 6 === 2) && y > 30 && y < 70 ? 3 : t }] },
      frente() {
        const cap = corta(E(32, 25.6, 17.6, 14.6), (x, y) => y < 25);
        const franja = P([[16.6, 22], [20.4, 15], [27, 11.4], [33, 10.8], [39, 12], [44.4, 15.4], [45.8, 20], [45.4, 28.4], [41, 26.4], [36.8, 30.4], [33.2, 24.6], [28.6, 31.4], [23.2, 26.6], [17.6, 32]]);
        const l1 = [[14.2, 22], [20.4, 21], [21.2, 50], [16.8, 58.6], [13.2, 48]];
        return [{ nome: 'cab', m: cap, z: 0, f: risca }, { nome: 'cabF', m: franja, z: 2, f: risca }, { nome: 'cabL0', m: P(l1), z: 1 }, { nome: 'cabL1', m: P(espelhaP(l1)), z: 1 }];
      },
      atras() { return P([[14.6, 24], [49.4, 24], [52.2, 53], [49.6, 69], [44, 74.4], [32, 71.4], [20, 74.4], [14.4, 69], [11.8, 53]]) }
    }
  };
  const risca = (x, y, t) => { const a = Math.atan2(y - 30, x - 32), k = Math.round((a + Math.PI) / (Math.PI / 9)); return t === 1 && y < 24 && y > 12 && Math.abs((a + Math.PI) - k * Math.PI / 9) < .045 ? 2 : t };
  const brilho = (x, y, t) => {
    const d = ((x + .5 - 30) / 13.4) ** 2 + ((y + .5 - 21.5) / 8) ** 2;
    return t <= 1 && d > .7 && d < 1 && y < 25 && (x + 1) % 7 < 4 ? 0 : t;
  };

  /* ---------- o andar de frente: pés [dx, sobe] e braços (balanço), corpo (desce) */
  const ANDAR_F = [
    { pe: [[0, 0], [0, 3]], corpo: 0, braco: [2, -1] },
    { pe: [[0, 0], [0, 1]], corpo: 1, braco: [1, 0] },
    { pe: [[0, 0], [0, 0]], corpo: 0, braco: [0, 1] },
    { pe: [[0, 3], [0, 0]], corpo: 0, braco: [-1, 2] },
    { pe: [[0, 1], [0, 0]], corpo: 1, braco: [0, 1] },
    { pe: [[0, 0], [0, 0]], corpo: 0, braco: [1, 0] }
  ];

  function frente(o, est, retrato) {
    const pele = PELES[o.pele] || PELES.clara, cab = CABELOS[o.cabelo] || CABELOS.castanho, roupa = ROUPAS[o.roupa] || ROUPAS.casaca;
    const q = est.andando ? ANDAR_F[est.quadro % 6] : null, by = (q ? q.corpo : 0) + (est.resp || 0);
    const partes = [], U = m => move(m, 0, by);
    // pernas e sapatos
    if (!retrato) [[25, 31], [33, 39]].forEach(([a, b], k) => {
      const sob = q ? q.pe[k][1] : 0;
      partes.push({ nome: 'perna' + k, grupo: 'perna', m: P([[a, 72], [b, 72], [b - .6, 88 - sob], [a + .4, 88 - sob]]), r: roupa.calca, z: 2, luz: { dx: 2, dy: 3, f: (x, y, t) => x === (k ? a + 1 : b - 2) && y > 76 && y < 86 - sob && t === 1 ? 2 : t } });
      partes.push({ nome: 'sap' + k, grupo: 'sap', m: P([[a - 1, 86.4 - sob], [b + .4, 86.4 - sob], [b + 1.4, 90 - sob], [b + 1, 93.4 - sob], [a - 1.4, 93.4 - sob], [a - 1.6, 90 - sob]]), r: roupa.sapato, z: 3, luz: { dx: 2, dy: 2 } });
    });
    const corte = CORTES[o.corte] || CORTES.bagunca;
    if (corte.atras) partes.push({ nome: 'cabT', grupo: 'cabT', m: U(corte.atras()), r: cab, z: 1, luz: { dx: 3, dy: 3, alto: false } });
    // tronco (casaca) com abas
    const dobra = (x0, y0, t) => { const [x, y] = INV(x0, y0).map(Math.round); return dobra0(x, y, t) }, dobra0 = (x, y, t) => ((x === 26 || x === 38) && y > 63 && y < 74 && t === 1) ? 2 : (x === 32 && y > 64 ? 3 : t);
    partes.push({ nome: 'tronco', m: U(P([[21, 51], [24.5, 48.6], [39.5, 48.6], [43, 51], [43.4, 62], [45.6, 75.4], [18.4, 75.4], [20.6, 62]])), r: roupa.tecido, z: 5, luz: { dx: 3, dy: 3, f: dobra } });
    partes.push({ nome: 'camisa', m: U(P([[27.6, 48.6], [36.4, 48.6], [32, 58]])), r: roupa.camisa, z: 6, luz: { dx: 2, dy: 3, alto: false } });
    const lapela = [[27.4, 48.8], [31.4, 57.8], [30, 60.6], [24.8, 51.6]];
    partes.push({ nome: 'lap0', grupo: 'lap', m: U(P(lapela)), r: roupa.tecido, z: 6.5, luz: { dx: 1, dy: 1 } });
    partes.push({ nome: 'lap1', grupo: 'lap', m: U(P(espelhaP(lapela))), r: roupa.tecido, z: 6.5, luz: { dx: 1, dy: 1 } });
    const golaE = [[27.4, 48.4], [31.2, 48.8], [29.6, 52.6]];
    partes.push({ nome: 'gola0', grupo: 'gola', m: U(P(golaE)), r: roupa.camisa, z: 6.8, luz: { alto: false, dx: 1, dy: 1 } });
    partes.push({ nome: 'gola1', grupo: 'gola', m: U(P(espelhaP(golaE))), r: roupa.camisa, z: 6.8, luz: { alto: false, dx: 1, dy: 1 } });
    const lacoE = [[28, 49.4], [31.6, 50.8], [28.2, 52.8]];
    partes.push({ nome: 'laco0', grupo: 'laco', m: U(P(lacoE)), r: roupa.laco, z: 7, luz: { dx: 1, dy: 1, alto: false } });
    partes.push({ nome: 'laco1', grupo: 'laco', m: U(P(espelhaP(lacoE))), r: roupa.laco, z: 7, luz: { dx: 1, dy: 1, alto: false } });
    partes.push({ nome: 'laco2', grupo: 'laco', m: U(P([[30.8, 50.6], [33.2, 50.6], [34.4, 56], [32, 54.4], [29.6, 56]])), r: roupa.laco, z: 7.2, luz: { dx: 1, dy: 2, alto: false } });
    // braços
    if (!retrato) [0, 1].forEach(k => {
      const b = q ? q.braco[k] : 0, pts = [[21.2, 50.4], [25.6, 51], [25, 67 + b], [20.4, 67 + b], [20, 56]];
      const bp = k ? espelhaP(pts) : pts;
      partes.push({ nome: 'braco' + k, grupo: 'braco', m: U(P(bp)), r: roupa.tecido, z: 8, luz: { dx: 2, dy: 2 } });
      const punho = [[20.2, 65.4 + b], [25.2, 65.4 + b], [25, 67.4 + b], [20.3, 67.4 + b]];
      partes.push({ nome: 'punho' + k, grupo: 'braco', m: U(P(k ? espelhaP(punho) : punho)), r: roupa.camisa, z: 8.2, luz: { alto: false, dx: 1, dy: 1 } });
      partes.push({ nome: 'mao' + k, grupo: 'pele', m: U(E(k ? W - 22.6 : 22.6, 69.6 + b, 2.7, 2.9)), r: pele, z: 7.8, luz: { dx: 1, dy: 2, alto: false } });
    });
    // pescoço, orelhas, cabeça
    partes.push({ nome: 'pescoco', grupo: 'pele', m: U(P([[28.2, 43], [35.8, 43], [35.8, 50.4], [28.2, 50.4]])), r: pele, z: 9, luz: { dx: 2, dy: 9, alto: false } });
    [16.6, 64 - 16.6].forEach((x, k) => partes.push({ nome: 'orelha' + k, grupo: 'pele', m: U(E(x, 34.6, 2.1, 3.1)), r: pele, z: 9.5, luz: { dx: 1, dy: 1, alto: false } }));
    partes.push({ nome: 'cabeca', grupo: 'pele', m: U(cabeca(o.rosto)), r: pele, z: 10, luz: { dx: 3, dy: 2, alto: false } });
    corte.frente().forEach(p => partes.push({ ...p, grupo: 'cab', m: U(p.m), r: cab, z: 20 + p.z, luz: { dx: 2, dy: 2, f: (x, y, t) => { const [a, b] = INV(x, y - by); return brilho(Math.round(a), Math.round(b), p.f ? p.f(Math.round(a), Math.round(b), t) : t) } } }));
    const r = pinta(partes, [['cab', retrato ? 2 : 1, retrato ? 3 : 2, ['pele']], ['cabeca', 0, retrato ? 3 : 2, ['pele', 'gola']], ['laco', 0, 1, ['camisa']]]);
    if (retrato) { rostoRetrato(r.px, o, est, by, pele); return r.px }
    rostoFrente(r.px, o, est, by, pele);
    const ouro = roupa.detalhe;
    [[27, 61], [36, 61], [27, 66], [36, 66]].forEach(([x, y]) => carimbo(r.px, x, y + by, ['LO', 'OS'], { L: ouro[0], O: ouro[1], S: ouro[3] }));
    return r.px;
  }

  /* ---------- de lado (olhando para a esquerda; a direita é o espelho) */
  const ANDAR_L = [
    { pe: [[-6, 0], [6, 0]], corpo: 0, braco: 4 },
    { pe: [[-4, 0], [4, 0]], corpo: 1, braco: 2 },
    { pe: [[-1, 0], [1, 3]], corpo: 0, braco: 0 },
    { pe: [[6, 0], [-6, 0]], corpo: 0, braco: -4 },
    { pe: [[4, 0], [-4, 0]], corpo: 1, braco: -2 },
    { pe: [[1, 3], [-1, 0]], corpo: 0, braco: 0 }
  ];
  function perna(hx, fx, fy) { return P([[hx - 3.2, 71], [hx + 3.2, 71], [fx + 2.8, fy - 5], [fx - 2.6, fy - 5]]) }
  function sapatoL(fx, fy) { return P([[fx - 5.6, fy - 5.6], [fx + 3, fy - 5.6], [fx + 3.2, fy + .4], [fx - 6.2, fy + .4], [fx - 6.6, fy - 2]]) }
  function lado(o, est) {
    const pele = PELES[o.pele] || PELES.clara, cab = CABELOS[o.cabelo] || CABELOS.castanho, roupa = ROUPAS[o.roupa] || ROUPAS.casaca;
    const q = est.andando ? ANDAR_L[est.quadro % 6] : null, by = (q ? q.corpo : 0) + (est.resp || 0);
    const partes = [], U = m => move(m, 0, by), corte = CORTES[o.corte] || CORTES.bagunca;
    const escuro = r => r.map((c, i) => i < 4 ? mistura(c, r[4], .28) : c);
    [0, 1].forEach(k => {
      const [dx, sob] = q ? q.pe[k] : [k ? 1 : -1, 0], fx = 32 + dx, fy = 93.4 - sob, longe = k === 1;
      partes.push({ nome: 'perna' + k, grupo: 'perna', m: perna(32 + dx * .2, fx, fy), r: longe ? escuro(roupa.calca) : roupa.calca, z: longe ? 1.5 : 2.5, luz: { dx: 2, dy: 3 } });
      partes.push({ nome: 'sap' + k, grupo: 'sap', m: sapatoL(fx, fy), r: longe ? escuro(roupa.sapato) : roupa.sapato, z: longe ? 1.6 : 2.6, luz: { dx: 2, dy: 2 } });
    });
    partes.push({ nome: 'tronco', m: U(P([[25.4, 51], [28.6, 48.6], [37.4, 48.6], [40, 51.4], [40.4, 62], [42.4, 75.4], [22.6, 75.4], [24, 62]])), r: roupa.tecido, z: 5, luz: { dx: 3, dy: 3, f: (x, y, t) => x === 33 && y > 62 ? 3 : t } });
    partes.push({ nome: 'camisa', m: U(P([[25.6, 48.6], [29.6, 48.6], [26.4, 56]])), r: roupa.camisa, z: 6, luz: { alto: false, dx: 1, dy: 2 } });
    partes.push({ nome: 'laco0', grupo: 'laco', m: U(P([[24.6, 49.6], [28.4, 50.2], [27.6, 54.8], [25.2, 53.4]])), r: roupa.laco, z: 7, luz: { alto: false, dx: 1, dy: 1 } });
    const b = q ? q.braco : 0;
    partes.push({ nome: 'braco', grupo: 'braco', m: U(P([[29.2, 50.4], [35, 50.8], [34.4 - b * .4, 66.6], [29 - b, 66.6], [28.6, 56]])), r: roupa.tecido, z: 8, luz: { dx: 2, dy: 2 } });
    partes.push({ nome: 'punho', grupo: 'braco', m: U(P([[29 - b, 65.2], [34.4 - b * .4, 65.2], [34.3 - b * .4, 67.2], [29 - b, 67.2]])), r: roupa.camisa, z: 8.2, luz: { alto: false, dx: 1, dy: 1 } });
    partes.push({ nome: 'mao', grupo: 'pele', m: U(E(31.6 - b * .8, 69.4, 2.6, 2.9)), r: pele, z: 7.8, luz: { dx: 1, dy: 2, alto: false } });
    partes.push({ nome: 'pescoco', grupo: 'pele', m: U(P([[28.6, 43], [36, 43], [36, 50.4], [28.6, 50.4]])), r: pele, z: 9, luz: { dx: 2, dy: 9, alto: false } });
    const cb = poli(poli(E(32.8, 28, 14.6, 14.6), [[18.8, 29], [18.6, 36], [20.8, 41.6], [25.2, 45.4], [31, 46.2], [37, 43.4], [41, 36], [42, 29]]), [[19, 35.4], [16.6, 39.4], [19.4, 40.4]]);
    partes.push({ nome: 'cabeca', grupo: 'pele', m: U(cb), r: pele, z: 10, luz: { dx: 3, dy: 2, alto: false } });
    partes.push({ nome: 'orelha', grupo: 'pele', m: U(E(37, 34.6, 2.4, 3.2)), r: pele, z: 10.5, luz: { dx: 1, dy: 1, alto: false } });
    if (corte.lado) corte.lado().forEach(p => partes.push({ ...p, grupo: 'cab', m: U(p.m), r: cab, z: 20 + p.z, luz: { dx: 2, dy: 2, f: (x, y, t) => brilho(x - 2, y - by, p.f ? p.f(x, y - by, t) : t) } }));
    if (o.corte === 'longo' || o.corte === 'bob') { /* o cabelo comprido de lado já cobre a orelha */ }
    const r = pinta(partes, [['cab', 1, 2, ['pele']], ['cabeca', 0, 2, ['pele', 'gola']]]);
    const ex = EXPR[est.expressao] || EXPR.neutro, oc = (OLHOS[o.corOlho] || OLHOS.castanho).map(rgb);
    const cores = { K: [28, 18, 30], D: oc[0], I: oc[1], L: oc[2], W: [255, 255, 255], S: [250, 246, 238], k: pele[3] };
    const olhoL = est.piscando || ex.olho === 'feliz' ? ['.....', '.....', '.....', '.....', '.....', 'KKKK.', '.....', '.....', '.....']
      : ex.olho === 'meio' ? ['.....', '.....', 'KKKKK', 'DWWDS', 'DWIDS', 'IIIIS', 'ILLI.', '.LW..', 'kk...'] : ['..KKK', '.KKKK', 'KKDDK', 'DWWDS', 'DWIDS', 'IIIIS', 'ILLI.', '.LW..', 'kk...'];
    carimbo(r.px, 20, 30 + by, olhoL, cores);
    carimbo(r.px, 20, 26 + by + (ex.sobY || 0), ['.KKKK', 'K....'], { K: (CABELOS[o.cabelo] || CABELOS.castanho)[3] });
    carimbo(r.px, 21, 43 + by, ex.boca === 'riso' || ex.boca === 'surpresa' ? ['KK', 'RK'] : ex.boca === 'sorriso' ? ['K.', '.K'] : ['KK'], { K: pele[4], R: [170, 58, 70] });
    carimbo(r.px, 22, 40 + by, ['PP'], { P: mistura(pele[1], [232, 120, 132], .35) });
    return r.px;
  }
  function costas(o, est) {
    const pele = PELES[o.pele] || PELES.clara, cab = CABELOS[o.cabelo] || CABELOS.castanho, roupa = ROUPAS[o.roupa] || ROUPAS.casaca;
    const q = est.andando ? ANDAR_F[est.quadro % 6] : null, by = (q ? q.corpo : 0) + (est.resp || 0);
    const partes = [], U = m => move(m, 0, by), corte = CORTES[o.corte] || CORTES.bagunca;
    [[25, 31], [33, 39]].forEach(([a, b], k) => {
      const sob = q ? q.pe[1 - k][1] : 0;
      partes.push({ nome: 'perna' + k, grupo: 'perna', m: P([[a, 72], [b, 72], [b - .6, 88 - sob], [a + .4, 88 - sob]]), r: roupa.calca, z: 2, luz: { dx: 2, dy: 3 } });
      partes.push({ nome: 'sap' + k, grupo: 'sap', m: P([[a - 1, 86.4 - sob], [b + .4, 86.4 - sob], [b + 1, 93.4 - sob], [a - 1.4, 93.4 - sob]]), r: roupa.sapato, z: 3, luz: { dx: 2, dy: 2 } });
    });
    partes.push({ nome: 'tronco', m: U(P([[21, 51], [24.5, 48.6], [39.5, 48.6], [43, 51], [43.4, 62], [45.6, 75.4], [18.4, 75.4], [20.6, 62]])), r: roupa.tecido, z: 5, luz: { dx: 3, dy: 3, f: (x, y, t) => (x === 32 && y > 62) || (y === 62 && x > 24 && x < 40) ? 3 : t } });
    [0, 1].forEach(k => {
      const b = q ? q.braco[1 - k] : 0, pts = [[21.2, 50.4], [25.6, 51], [25, 67 + b], [20.4, 67 + b], [20, 56]];
      partes.push({ nome: 'braco' + k, grupo: 'braco', m: U(P(k ? espelhaP(pts) : pts)), r: roupa.tecido, z: 8, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'mao' + k, grupo: 'pele', m: U(E(k ? W - 22.6 : 22.6, 69.6 + b, 2.7, 2.9)), r: pele, z: 7.8, luz: { dx: 1, dy: 2, alto: false } });
    });
    partes.push({ nome: 'pescoco', grupo: 'pele', m: U(P([[28.2, 41], [35.8, 41], [35.8, 50.4], [28.2, 50.4]])), r: pele, z: 9, luz: { dx: 2, dy: 3, alto: false } });
    [16.6, W - 16.6].forEach((x, k) => partes.push({ nome: 'orelha' + k, grupo: 'pele', m: U(E(x, 34.6, 2.1, 3.1)), r: pele, z: 9.5, luz: { dx: 1, dy: 1, alto: false } }));
    partes.push({ nome: 'cabeca', grupo: 'pele', m: U(E(32, 30, 15.4, 15)), r: pele, z: 10, luz: { dx: 3, dy: 2, alto: false } });
    (corte.costas ? corte.costas() : []).forEach(p => partes.push({ ...p, grupo: 'cab', m: U(p.m), r: cab, z: 20 + p.z, luz: { dx: 2, dy: 2, f: (x, y, t) => brilho(x, y + 2 - by, p.f ? p.f(x, y - by, t) : t) } }));
    const r = pinta(partes, [['cab', 0, 2, ['pele', 'tronco']]]);
    return r.px;
  }

  function rostoFrente(px, o, est, by, pele) {
    const ex = EXPR[est.expressao] || EXPR.neutro, oc = (OLHOS[o.corOlho] || OLHOS.castanho).map(rgb);
    const cab = CABELOS[o.sobrancelha || o.cabelo] || CABELOS.castanho;
    const base = OLHO[o.olho] || OLHO.redondo;
    const cores = { K: [28, 18, 30], D: oc[0], I: oc[1], L: oc[2], W: [255, 255, 255], S: [250, 246, 238], k: pele[3] };
    const desenho = est.piscando ? FECHADO.calmo : ex.olho === 'feliz' ? FECHADO.feliz : ex.olho === 'surpresa' ? SURPRESA : ex.olho === 'meio' ? meio(base) : base;
    const y0 = 30 + by;
    carimbo(px, 21, y0, desenho, cores); carimbo(px, 36, y0, desenho, cores, true);
    const sb = SOBR[ex.sob] || SOBR.neutro, cs = { K: cab[3] }, ys = 26 + by + (ex.sobY || 0) - (sb.length > 2 ? 1 : 0);
    carimbo(px, 21, ys, sb, cs); carimbo(px, 36, ys, sb, cs, true);
    carimbo(px, 32, 40 + by, ['N'], { N: pele[2] });
    const rosa = mistura(pele[1], [232, 120, 132], .35);
    carimbo(px, 20, 40 + by, ['.PPP'], { P: rosa }); carimbo(px, 40, 40 + by, ['PPP.'], { P: rosa });
    if (ex.corar) { const fort = mistura(pele[1], [232, 110, 124], .6); carimbo(px, 20, 40 + by, ['PPPP', '.PP.'], { P: fort }); carimbo(px, 40, 40 + by, ['PPPP', '.PP.'], { P: fort }) }
    const bc = BOCA[ex.boca] || BOCA.neutro, w = bc[0].length;
    carimbo(px, 32 - Math.floor(w / 2), 43 + by, bc, { K: pele[4], R: [170, 58, 70], T: [228, 120, 130] });
  }

  /* ---------- o retrato: o mesmo boneco de perto (80×80), com olhos desenhados por medida */
  const RW = 80, RH = 80, RK = 1.5;
  const FORMA = { redondo: { w: 11, h: 13, inc: 0, iris: .4 }, amendoado: { w: 12, h: 11, inc: -1.4, iris: .38 }, caido: { w: 11, h: 11, inc: 1.6, iris: .4, palpebra: 2 }, felino: { w: 12, h: 10, inc: -2.6, iris: .32 } };
  function ponha(px, x, y, c) { if (x < 0 || y < 0 || x >= RW || y >= RH) return; const k = (y * RW + x) * 4; px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = 255 }
  function olhoRetrato(px, cx, cy, lado, f, ex, oc, pele, piscando) {
    const rx = f.w / 2, ry = f.h / 2, K = [26, 16, 28], S = [250, 246, 238];
    const s = lado; // -1 olho da esquerda da tela (canto de fora à esquerda), 1 da direita
    const desce = ex.olho === 'meio' ? Math.round(f.h * .36) + (f.palpebra || 0) : (f.palpebra || 0);
    const topo = x => cy - ry + desce + f.inc * ((x - cx) * -s) / rx; // canto de fora mais alto quando inc < 0
    if (piscando || ex.olho === 'feliz') {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x + .5 - cx) / rx; if (Math.abs(u) > 1) continue;
        const y = ex.olho === 'feliz' ? Math.round(cy + 1 - Math.sqrt(1 - u * u) * ry * .55) : Math.round(cy + 2 + u * u * 1.5);
        ponha(px, x, y, K); ponha(px, x, y + 1, K);
      }
      return;
    }
    const irx = f.w * f.iris * (ex.olho === 'surpresa' ? .72 : 1), iry = ry * (ex.olho === 'surpresa' ? .62 : .92), icx = cx + s * .6, icy = cy + (ex.olho === 'surpresa' ? 0 : 1);
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
      const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry, dentroOlho = u * u + v * v <= 1 && y + .5 >= topo(x + .5);
      if (!dentroOlho) continue;
      const iu = (x + .5 - icx) / irx, iv = (y + .5 - icy) / iry;
      let c = S;
      if (iu * iu + iv * iv <= 1) { c = iv < -.25 ? oc[0] : iv < .45 ? oc[1] : oc[2]; if (iu * iu + iv * iv > .82) c = oc[0]; if (Math.abs(iu) < .28 && iv > -.55 && iv < .2) c = oc[0] }
      if (y + .5 < topo(x + .5) + 1.6) c = mistura(c, pele[3], .5); // sombra da pálpebra
      ponha(px, x, y, c);
    }
    // brilhos
    ponha(px, Math.round(icx - irx * .35), Math.round(icy - iry * .45), [255, 255, 255]); ponha(px, Math.round(icx - irx * .35) + 1, Math.round(icy - iry * .45), [255, 255, 255]);
    ponha(px, Math.round(icx - irx * .35), Math.round(icy - iry * .45) + 1, [255, 255, 255]); ponha(px, Math.round(icx + irx * .4), Math.round(icy + iry * .45), [255, 255, 255]);
    // cílios: linha grossa na pálpebra, mais grossa no canto de fora, com "asa"
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const u = (x + .5 - cx) / rx; if (Math.abs(u) > 1.05) continue;
      const curva = cy - Math.sqrt(Math.max(0, 1 - u * u)) * ry, yt = Math.round(Math.max(curva, topo(x + .5)));
      const fora = (x - cx) * s < 0, grosso = fora ? 3 : 2;
      for (let k = 1; k <= grosso; k++) ponha(px, x, yt - k + 1, K);
    }
    const xa = Math.round(cx - s * (rx + 1)), ya = Math.round(topo(cx - s * rx));
    ponha(px, xa, ya, K); ponha(px, xa - s, ya + 1, K); ponha(px, xa, ya + 1, K);
    // cílio de baixo, só no canto de fora
    for (let x = Math.round(cx - rx * .9); x <= Math.round(cx + rx * .9); x++) { if ((x - cx) * s > 1) continue; const u = (x + .5 - cx) / rx; ponha(px, x, Math.round(cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry), pele[3]) }
  }
  function rostoRetrato(px, o, est, by, pele) {
    const ex = EXPR[est.expressao] || EXPR.neutro, oc = (OLHOS[o.corOlho] || OLHOS.castanho).map(rgb), f = FORMA[o.olho] || FORMA.redondo;
    const cab = CABELOS[o.sobrancelha || o.cabelo] || CABELOS.castanho;
    const y = 46 + by;
    olhoRetrato(px, 28.5, y, -1, f, ex, oc, pele, est.piscando); olhoRetrato(px, 51.5, y, 1, f, ex, oc, pele, est.piscando);
    // sobrancelhas: arco de 2 px, inclinado pela expressão
    const inc = { raiva: 2.2, triste: -2, surpresa: 0, pensa: 0, neutro: 0 }[ex.sob] ?? 0, sobe = (ex.sobY ? 2 : 0) + (ex.sob === 'surpresa' ? 1 : 0);
    [[28.5, -1], [51.5, 1]].forEach(([cx, s]) => {
      for (let x = Math.round(cx - 6); x <= Math.round(cx + 6); x++) {
        const u = (x + .5 - cx) / 6, yb = Math.round(y - f.h / 2 - 5 - sobe - (1 - u * u) * 1.6 + inc * u * s * -1);
        const grosso = (x - cx) * s < 2 ? 2 : 1; for (let k = 0; k < grosso; k++) ponha(px, x, yb + k, cab[3]);
      }
      if (ex.sob === 'pensa' && s > 0) for (let x = Math.round(cx - 6); x <= Math.round(cx + 6); x++) ponha(px, x, Math.round(y - f.h / 2 - 7), cab[3]);
    });
    // nariz, bochechas, boca
    ponha(px, 41, y + 9, pele[2]); ponha(px, 41, y + 10, pele[3]); ponha(px, 40, y + 10, pele[2]);
    const rosa = mistura(pele[1], [232, 120, 132], ex.corar ? .6 : .3);
    for (const cx of [26, 54]) for (let x = cx - 3; x <= cx + 3; x++) { ponha(px, x, y + 8, rosa); if (ex.corar && x % 2) ponha(px, x, y + 9, rosa) }
    const bc = { neutro: ['.KKKKK.'], sorriso: ['K.....K', '.K...K.', '..KKK..'], riso: ['KKKKKKK', 'KRRRRRK', '.KRTRK.', '..KKK..'], surpresa: ['.KKK.', 'KRRRK', 'KRRRK', '.KKK.'], triste: ['..KKK..', '.K...K.', 'K.....K'], pensa: ['....KKK', '..KK...'], timido: ['.K.K.K.', 'K.K.K.K'] }[ex.boca] || ['.KKKKK.'];
    const cores = { K: pele[4], R: [160, 52, 66], T: [226, 116, 128] };
    bc.forEach((l, j) => [...l].forEach((ch, i) => cores[ch] && ponha(px, 40 - (l.length >> 1) + i, y + 13 + j, cores[ch])));
  }
  function retrato(o, est = {}) {
    const g = [W, H, TX, KX];
    W = RW; H = RH; KX = RK;
    TX = Object.assign(([x, y]) => [(x - 32) * RK + 40, (y - 28) * RK + 38], { inv: (x, y) => [(x - 40) / RK + 32, (y - 38) / RK + 28] });
    try { return frente(o, est, true) } finally { [W, H, TX, KX] = g }
  }
  function espelhaPx(px) { const o = new Uint8ClampedArray(px.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) o[(y * W + x) * 4 + c] = px[(y * W + W - 1 - x) * 4 + c]; return o }
  /* dir: 0 frente, 1 esquerda, 2 direita, 3 costas */
  function quadro(o, est = {}) { const d = est.dir || 0; return d === 0 ? frente(o, est) : d === 3 ? costas(o, est) : d === 1 ? lado(o, est) : espelhaPx(lado(o, est)) }
  function desenha(canvas, o, est = {}) {
    canvas.width = W; canvas.height = H;
    canvas.getContext('2d').putImageData(new ImageData(quadro(o, est), W, H), 0, 0);
    return canvas;
  }
  function desenhaRetrato(canvas, o, est = {}) { canvas.width = RW; canvas.height = RH; canvas.getContext('2d').putImageData(new ImageData(retrato(o, est), RW, RH), 0, 0); return canvas }
  window.BONECO = { W: 64, H: 96, RW, RH, desenha, desenhaRetrato, quadro, PELES, CABELOS, OLHOS, ROUPAS, EXPR, CORTES, OLHO_FORMAS: Object.keys(OLHO), ROSTOS: Object.keys(QUEIXO) };
})();
