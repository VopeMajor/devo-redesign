/* DEVO v3 · o boneco em pixel, montado em camadas (o mesmo molde para o jogador e para os NPCs).
   Tudo é desenhado no tamanho nativo (64×96) e ampliado sem suavizar. O retrato (80×80) sai das mesmas peças. */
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
    preto: R(['#5d6478', '#262833', '#191b24', '#111219', '#050508']),
    castanho_escuro: R(['#a87a60', '#573829', '#3e261d', '#2a1813', '#120a08']),
    castanho: R(['#cf9a72', '#87583d', '#633c29', '#43271b', '#1e100a']),
    ruivo: R(['#f8ae76', '#c8562d', '#983b20', '#6b2817', '#30100a']),
    cobre: R(['#f7c99e', '#cb8251', '#9e5c35', '#6f3d23', '#341a0e']),
    mel: R(['#fdecbc', '#e2b96e', '#bb8d4a', '#8b6333', '#3e2a14']),
    platinado: R(['#fffaee', '#eadcc0', '#bfac88', '#857356', '#3a3128']),
    cinza: R(['#e6e6ec', '#a0a0ac', '#777684', '#555461', '#24232c']),
    azul_noite: R(['#86a0d2', '#36497a', '#263557', '#18223a', '#090d18']),
    carmim: R(['#ee7f8b', '#a02437', '#781928', '#53101c', '#25060b']),
    vinho: R(['#b9707a', '#6a2230', '#4a1822', '#30101a', '#14060a']),
    rosa_antigo: R(['#fbdde0', '#db9ea7', '#ba7681', '#8f535e', '#42232a']),
    loiro: R(['#fff1b8', '#e8c45e', '#c29a3c', '#8f6c25', '#3f2c0c']),
    branco: R(['#ffffff', '#e4e2ea', '#c2bfcc', '#9491a2', '#3c3a48']),
    musgo: R(['#a9c08c', '#4f6a3c', '#38502c', '#26381e', '#0e170a']),
    gelo: R(['#eef8ff', '#aecfe6', '#84a9c6', '#5a7a9a', '#1e2e40'])
  };
  const OLHOS = {
    castanho: ['#2a160e', '#6e3c1f', '#b27240'], mel: ['#3a220c', '#9e6620', '#e6b052'],
    verde: ['#0f2a1c', '#2f6c46', '#7fc08e'], azul: ['#0e1b38', '#2d5899', '#82b0e6'],
    cinza: ['#1e2228', '#5d6672', '#aeb8c3'], preto: ['#0b0a10', '#2c2a36', '#626074'],
    vermelho: ['#2a0a10', '#921c2e', '#e6606c'], dourado: ['#2e2108', '#ac852f', '#f4d880'],
    avela: ['#2a1c0c', '#7a5a24', '#c0a456'], jade: ['#0a2a26', '#1f7a6a', '#7fd6c0'], safira: ['#0a1230', '#1e3c8c', '#6a94e6'], prata: ['#262a30', '#8a929c', '#e2e7ee']
  };
  const ROUPAS = {
    casaca: {
      nome: 'Casaca',
      tecido: R(['#56638a', '#2a3352', '#1d243c', '#13182a', '#06070d']), manga: R(['#64729c', '#323d60', '#222a46', '#151b2e', '#06070d']),
      camisa: R(['#fffbf2', '#efe6d0', '#d2c6a8', '#aa9d7e', '#4d4433']),
      detalhe: R(['#fff3cc', '#e6d3a0', '#bb9e5e', '#8c7239', '#3d2f12']), calca: R(['#62626f', '#383843', '#282830', '#1a1a20', '#09090c']),
      sapato: R(['#5a4641', '#231917', '#170f0e', '#0d0908', '#030202']), laco: R(['#da5464', '#931d2e', '#6c1322', '#4a0d17', '#1e0408'])
    },
    vestido: {
      nome: 'Vestido',
      tecido: R(['#b24a58', '#7c1f2f', '#5a1522', '#3d0d17', '#150307']), manga: R(['#bd5664', '#862636', '#621a27', '#42101a', '#150307']),
      camisa: R(['#fffbf2', '#efe6d0', '#d2c6a8', '#aa9d7e', '#4d4433']),
      detalhe: R(['#fff3cc', '#e6d3a0', '#bb9e5e', '#8c7239', '#3d2f12']), calca: R(['#4a4a58', '#24242e', '#191920', '#111116', '#060608']),
      sapato: R(['#5a4641', '#231917', '#170f0e', '#0d0908', '#030202']), laco: R(['#4e5670', '#1e2334', '#151926', '#0d1019', '#040508'])
    },
    colete: {
      nome: 'Colete',
      tecido: R(['#5e4a3e', '#33261f', '#251b16', '#18110d', '#070403']), manga: R(['#fffbf2', '#efe6d0', '#d2c6a8', '#aa9d7e', '#4d4433']),
      camisa: R(['#fffbf2', '#efe6d0', '#d2c6a8', '#aa9d7e', '#4d4433']),
      detalhe: R(['#fff3cc', '#e6d3a0', '#bb9e5e', '#8c7239', '#3d2f12']), calca: R(['#5c5a66', '#34323c', '#25242c', '#18171d', '#08080a']),
      sapato: R(['#5a4641', '#231917', '#170f0e', '#0d0908', '#030202']), laco: R(['#da5464', '#931d2e', '#6c1322', '#4a0d17', '#1e0408'])
    },
    sobretudo: {
      nome: 'Sobretudo',
      tecido: R(['#6e5b52', '#3e322d', '#2d2421', '#1d1715', '#070505']), manga: R(['#7a665c', '#463933', '#332925', '#211a17', '#070505']), // preto quente (castanho de lã): não se funde no cabelo preto nem no fundo azul
      camisa: R(['#fffbf2', '#efe6d0', '#d2c6a8', '#aa9d7e', '#4d4433']),
      detalhe: R(['#fff3cc', '#e6d3a0', '#bb9e5e', '#8c7239', '#3d2f12']), calca: R(['#4a4a58', '#24242e', '#191920', '#111116', '#060608']),
      sapato: R(['#5a4641', '#231917', '#170f0e', '#0d0908', '#030202']), laco: R(['#da5464', '#931d2e', '#6c1322', '#4a0d17', '#1e0408'])
    }
  };
  // escolhas que não são cor nem corte (o criador mostra todas)
  const SOB_FORMAS = ['natural', 'fina', 'grossa', 'reta', 'arqueada', 'curta'], NARIZES = ['pequeno', 'reto', 'arrebitado'], BOCAS = ['natural', 'cheia', 'fina', 'pequena', 'larga'];
  const BATONS = { nenhum: null, rosa: [214, 100, 120], coral: [226, 112, 92], carmim: [176, 36, 56], vinho: [124, 30, 48] };
  const batomDe = o => BATONS[o.batom] || (BATONS[o.boca] && !BOCAS.includes(o.boca) ? BATONS[o.boca] : null); // aceita o formato antigo (batom guardado em "boca")
  const bocaDe = o => BOCAS.includes(o.boca) ? o.boca : 'natural';
  const corSob = o => CABELOS[o.sobrancelhaCor] || CABELOS[o.cabelo] || CABELOS.castanho;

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
  const corta = (m, f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x] && !f(...INV(x, y))) m[y * W + x] = 0; return m };
  const move = (m, dx, dy) => { if (!dx && !dy) return m; const o = nova(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x] && dentro(x + dx, y + dy)) o[(y + dy) * W + x + dx] = 1; return o };
  const espelhaP = p => p.map(([x, y]) => [64 - x, y]);
  const espX = p => [64 - p[0], p[1]];
  // membros: segmentos com largura (ombro→cotovelo→pulso, quadril→joelho→tornozelo) e juntas redondas
  const seg = (a, b, w0, w1) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]] };
  const membro = (segs, juntas = []) => { const m = nova(); segs.forEach(s => poli(m, s.map(T))); juntas.forEach(([x, y, r]) => { const [a, b] = T([x, y]); elipse(m, a, b, r * KX, r * KX) }); return m };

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
    // linhas internas: tom escuro da própria rampa (não preto), mais suaves dentro do mesmo grupo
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
      const c = linha[i] === 1 ? p.r[p.linhaTom ?? 3] : linha[i] === 2 ? p.r[Math.max(2, tom[i] + 1)] : p.r[tom[i]];
      px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255;
    }
    // contorno de fora seletivo: do lado da luz (cima/esquerda) um tom escuro da rampa; do lado da sombra, o contorno
    const fora = new Uint8ClampedArray(px);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (dono[i] >= 0) continue;
      let k = -1, leve = false;
      for (const [ox, oy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { if (dentro(x + ox, y + oy) && dono[(y + oy) * W + x + ox] >= 0) { k = dono[(y + oy) * W + x + ox]; leve = oy === 1 || ox === 1; break } }
      if (k < 0) continue; const c = partes[k].r[leve ? 3 : 4];
      fora[i * 4] = c[0]; fora[i * 4 + 1] = c[1]; fora[i * 4 + 2] = c[2]; fora[i * 4 + 3] = 255;
    }
    return { px: fora, dono, partes };
  }
  // vão escuro de 1 px onde o braço encosta na casaca (a silhueta não vira um bloco)
  function vao(r) {
    const { px, dono, partes } = r, eh = (k, n) => k >= 0 && (partes[k].nome || '').startsWith(n);
    for (let y = 0; y < H; y++) for (let x = 1; x < W - 1; x++) { const k = dono[y * W + x]; if (!eh(k, 'tronco')) continue;
      if (eh(dono[y * W + x - 1], 'braco') || eh(dono[y * W + x + 1], 'braco')) { const i = (y * W + x) * 4; px[i] = 7; px[i + 1] = 9; px[i + 2] = 15; px[i + 3] = 255 } }
  }
  // aro de luz da vela: acende a borda de cima/esquerda das partes escolhidas
  function aro(r, grupos, cor, t, soEsquerda) {
    const { px, dono, partes } = r;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = dono[y * W + x]; if (k < 0) continue; const p = partes[k]; if (!grupos.includes(p.grupo || p.nome)) continue;
      const esq = x === 0 || dono[y * W + x - 1] < 0, cima = y === 0 || dono[(y - 1) * W + x] < 0;
      if (!(esq || (!soEsquerda && cima))) continue;
      const c = mistura(p.r[0], cor, t), i = (y * W + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
    }
  }

  /* ---------- o cabelo em mechas (boneco-cabelo.js) por cima/por baixo do corpo já pintado */
  function poeCabelo(r, o, v, pele, cab) {
    const C = window.BONECO_CABELO; if (!C) return;
    const h = C.desenha(o.corte || 'bagunca', { W, H, mapaY: C.mapaBoneco, ...v }), { px, dono, partes } = r;
    const ehCab = k => k >= 0 && /^(cabeca|orelha)/.test(partes[k].nome), ehPele = k => k >= 0 && partes[k].grupo === 'pele';
    const zc = (x, y) => { const X = (x + .5 - v.cx) / v.rx, Y = (y + .5 - v.cy) / v.ry, q = 1 - X * X - Y * Y; return q > 0 ? Math.sqrt(q) : .8 };
    const tem = new Uint8Array(W * H), cor = (i, c) => { px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255 };
    const cab2 = CABELOS[o.cabelo2] || cab, modo = cab2 !== cab ? o.mechas : null, ca = i => (modo && C.emMecha(h, i, modo) ? cab2 : cab); // mechas de duas cores
    for (let i = 0; i < W * H; i++) {
      const t = h.tom[i]; if (t < 0) continue; const x = i % W, y = (i / W) | 0, opaco = px[i * 4 + 3] > 0;
      if (h.z[i] < 0) { if (!opaco) { cor(i, ca(i)[t]); tem[i] = 1 } continue }          // atrás do corpo: só onde está vazio
      if (ehCab(dono[i]) && (/^orelha/.test(partes[dono[i]].nome) ? h.z[i] <= 0 : h.z[i] < zc(x, y) - .06)) continue; // atrás da cabeça (a orelha só aparece onde nenhuma mecha passa na frente)
      cor(i, ca(i)[t]); tem[i] = 1;
    }
    // rede de segurança: o couro cabeludo nunca aparece. Cabeça descoberta acima da testa, ou um furo entre mechas, vira cabelo escuro
    const topo = v.cy - v.ry * .48;
    for (let volta = 0; volta < 2; volta++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (tem[i] || !ehCab(dono[i]) || /^orelha/.test(partes[dono[i]].nome)) continue;
      const furo = (tem[i - 1] && tem[i + 1]) || (tem[i - W] && tem[i + W]);
      if (y < topo || furo) { cor(i, ca(i)[2]); tem[i] = 1 }
    }
    // laços do cabelo
    (h.laco || []).forEach(([lx, ly, lz]) => { if (lz < -.2 && Math.abs(lx - v.cx) < v.rx * .9) return; const L = ROUPAS.casaca.laco; // fita do cabelo sempre vermelha: lê como laço em qualquer cor de cabelo
      ['AA.BB', 'ABDBB', 'A.D.B'].forEach((l, b) => [...l].forEach((ch, a) => { const k = { A: 0, B: 2, D: 4 }[ch]; if (k === undefined) return; const x = Math.round(lx + a - 2), y = Math.round(ly + b - 1); if (x >= 0 && y >= 0 && x < W && y < H) { cor(y * W + x, L[k]); tem[y * W + x] = 1 } })) }); // dois laços e o nó
    // a franja: fio escuro embaixo e sombra de 1 px na testa
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (tem[i] && !tem[i + W] && ehPele(dono[i + W])) { cor(i, cab[3]); cor(i + W, pele[2]) } }
    // cabelo claro: fio de 1 px no tom escuro onde o cabelo encosta na pele do rosto, para o rosto não se fundir no cabelo
    if (cab[1][0] * .3 + cab[1][1] * .59 + cab[1][2] * .11 > 170)
      for (let y = 0; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, rosto = k => k >= 0 && /^cabeca/.test(partes[k].nome); if (tem[i] && (rosto(dono[i - 1]) && !tem[i - 1] || rosto(dono[i + 1]) && !tem[i + 1])) cor(i, ca(i)[3]) } // só o rosto (a orelha por baixo do cabelo não ganha anel)
    // cabelo escuro ganha um fio de luz de 1 px na borda de cima e da direita (a vela por trás): não some no fundo azul
    if (cab[2][0] * .3 + cab[2][1] * .59 + cab[2][2] * .11 < 60) {
      const borda = [];
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!tem[i]) continue;
        if ((!px[(i + 1) * 4 + 3] && !tem[i + 1]) || (!px[(i - W) * 4 + 3] && !tem[i - W])) borda.push(i) }
      borda.forEach(i => cor(i, mistura(cab[1], [239, 230, 208], .12)));
    }
    // contorno por fora do cabelo
    const fora = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (px[i * 4 + 3]) continue;
      for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const xx = x + a, yy = y + b; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; if (tem[yy * W + xx]) { fora.push([i, 4]); break } } }
    fora.forEach(([i, k]) => cor(i, cab[k]));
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

  /* olhos (7×9): desenho do olho esquerdo da tela, canto de fora à esquerda; o direito é espelhado.
     K cílio, D íris escura, I íris, L luz da íris, W brilho, S branco do olho, k cílio de baixo */
  const OLHO = { // olhos grandes de mocinho (8×10): íris alta, brilho grande em cima, cílio grosso no canto de fora
    redondo: ['..KKKK..', '.KKKKKKK', 'KKDDDDDK', '.DDWWDDS', '.DDWWIDS', '.DIIIIII', '.DIILLII', '..ILLLI.', '...kkk..', '........'],
    amendoado: ['........', 'KKKKKK..', '.KKDDDKK', '.DDWWDDS', '.DDWWIIS', '.DIIIIII', '..ILLLI.', '...kk...', '........', '........'],
    caido: ['........', '..KKKKK.', '.KKDDDKK', 'KKDWWDDS', 'K.DWWIDS', '.DIIIIII', '.DIILLI.', '..ILLI..', '...kk...', '........'],
    felino: ['K.......', '.KKKKKKK', '..KDDDDK', '..DWWDDS', '..DWWIIS', '..IIIIII', '...ILLI.', '....kk..', '........', '........'],
    grande: ['.KKKKKK.', 'KKKKKKKK', 'K.DDDDDK', '.DDWWDDS', '.DDWWIDS', '.DIIIIII', '.DIILLII', '.DILLLII', '..ILLLI.', '...kkk..'],
    estreito: ['........', '........', 'KKKKKKKK', '.KDDDDDK', '.DDWWIIS', '..ILLLI.', '...kkk..', '........', '........', '........'],
    sonolento: ['........', '........', '.KKKKKK.', 'KKKKKKKK', '.DDDDDDS', '.DDWIIIS', '..ILLLI.', '...kkk..', '........', '........'],
    tranquilo: ['........', 'KKKKKKKK', '.KDDDDDK', '.DDWWDDS', '.DDWWIIS', '.DIIIIII', '..ILLLI.', '...kkk..', '........', '........']
  };
  // sobrancelha parada, conforme o formato (as expressões usam os desenhos de SOBR)
  const SOB_PARADA = { natural: ['..KKKK.'], fina: ['..KKK..'], grossa: ['.KKKKK.', '..KKK..'], reta: ['.KKKKK.'], arqueada: ['..KKK..', '.K...K.'], curta: ['...KK..'] };
  const meio = a => { const i = a.findIndex(l => /D/.test(l)); const o = a.map(l => l); o[i] = o[i].replace(/[^.]/g, 'K'); for (let j = 0; j < i; j++) o[j] = '.'.repeat(o[j].length); return o };
  const sorri = a => { const o = a.slice(), k = o.findIndex(l => /k/.test(l)); if (k > 0) { o[k - 1] = o[k]; o[k] = '.'.repeat(o[k].length) } return o };
  const IRIS = /[DILW]/;
  const olhar = (a, d) => a.map(l => { const c = [...l], o = [...l]; c.forEach((ch, i) => { if (IRIS.test(ch)) o[i] = 'S' }); c.forEach((ch, i) => { const j = i + d; if (IRIS.test(ch) && j >= 0 && j < c.length && !/[.Kk]/.test(c[j])) o[j] = ch }); return o.join('') });
  const SURPRESA = ['..KKKK..', '.KKKKKK.', 'KSSSSSSK', '.SSDDDSS', '.SSDWDSS', '.SSDIDSS', '.SSSLSSS', '..SSSS..', '...kk...', '........'];
  const FECHADO = { feliz: ['........', '........', '........', '..KKKK..', '.K....K.', 'K......K', '........', '........', '........', '........'], calmo: ['........', '........', '........', '........', '........', '.KKKKKK.', 'KK..kk..', '........', '........', '........'] };
  const SOBR = {
    neutro: ['.KKKKK.', 'K......'], plano: ['.KKKKK.'], raiva: ['KK.....', '..KKK..', '.....KK'], triste: ['.....KK', '..KKK..', 'KK.....'],
    surpresa: ['..KKK..', '.K...K.', 'K......']
  };
  const BOCA = { // boca pequena de mocinho
    neutro: ['KK'], sorriso: ['K..K', '.KK.'], riso: ['KKKK', 'KRRK', '.KK.'], surpresa: ['.KK.', 'KRRK', '.KK.'],
    triste: ['.KK.', 'K..K'], raiva: ['KKKK', 'KWWK', 'KKKK'], pensa: ['..KK'], timido: ['K..K', '.KK.']
  };
  const FALA = { 1: ['KKK', '.R.'], 2: ['.KK.', 'KRRK', '.KK.'] };
  const EXPR = {
    neutro: { olho: 'aberto', sob: 'neutro', boca: 'neutro' },
    sorriso: { olho: 'sorri', sob: 'neutro', boca: 'sorriso', corar: .5 },
    riso: { olho: 'feliz', sob: 'surpresa', boca: 'riso', sobY: -1 },
    surpresa: { olho: 'surpresa', sob: 'surpresa', boca: 'surpresa', sobY: -1 },
    triste: { olho: 'meio', sob: 'triste', boca: 'triste', lagrima: 1 },
    raiva: { olho: 'meio', sob: 'raiva', boca: 'raiva', sobY: 1, veia: 1 },
    pensativo: { olho: 'aberto', sob: 'pensa', boca: 'pensa', olhar: -2 },
    timido: { olho: 'aberto', sob: 'neutro', boca: 'timido', corar: 2, olhar: 2 }
  };
  // sinais de cabeça inteira (lidos mesmo no boneco pequeno)
  const VEIA = ['.R.R.', 'RR.RR', '.....', 'RR.RR', '.R.R.'], GOTA = ['..B', '.BB', 'BWB', 'BBB', '.B.'];
  const AZUL = [156, 206, 240], BRANCO = [255, 255, 255], CARMIM = [214, 58, 74];

  /* ---------- rosto */
  const QUEIXO = { // queixo curto e pontudo: rosto de mocinho
    redondo: [[16.8, 29], [17.4, 35.4], [19.8, 40], [23.8, 43.4], [28.6, 44.9], [35.4, 44.9], [40.2, 43.4], [44.2, 40], [46.6, 35.4], [47.2, 29]],
    oval: [[16.8, 29], [17.8, 35.2], [20.8, 40], [25, 43.6], [29.8, 45.4], [34.2, 45.4], [39, 43.6], [43.2, 40], [46.2, 35.2], [47.2, 29]],
    fino: [[16.8, 29], [18.4, 34.8], [21.8, 39.6], [26.2, 43.4], [30.6, 46], [33.4, 46], [37.8, 43.4], [42.2, 39.6], [45.6, 34.8], [47.2, 29]],
    quadrado: [[16.8, 29], [17.1, 37], [18.8, 41.2], [22.6, 43.8], [27.4, 44.9], [36.6, 44.9], [41.4, 43.8], [45.2, 41.2], [46.9, 37], [47.2, 29]]
  };
  const cabeca = rosto => poli(E(32, 28, 15.5, 14.6), (QUEIXO[rosto] || QUEIXO.redondo).map(T));

  /* ---------- cabelos: poucas mechas grandes, de larguras diferentes, cada uma com o seu volume */
  const mecha = (a, b, ponta, curva = 0) => { const mx = (a[0] + ponta[0]) / 2 + curva, my = (a[1] + ponta[1]) / 2; return [a, b, [(b[0] + ponta[0]) / 2 + curva, (b[1] + ponta[1]) / 2], ponta, [mx, my]] };
  // franja em tufos: bordas X, pontas Y (as pontas ficam acima das sobrancelhas)
  function tufos(X, Y, inclina = 0, cy = 25.6, ry = 14.6, rx = 17.6) {
    const topo = x => cy - ry * Math.sqrt(Math.max(0, 1 - ((x - 32) / rx) ** 2)) + 1.4;
    return X.slice(0, -1).map((x0, i) => { const x1 = X[i + 1], ty = Y[i], xm = (x0 + x1) / 2; return P([[x0, topo(x0)], [xm, topo(xm) - .6], [x1, topo(x1)], [x1 + inclina * .4, ty - 1.4], [xm + .4 + inclina, ty + .4], [x0 + inclina * .4, ty - 1.4]]) });
  }
  // fatias verticais de uma máscara (mechas de trás), com as divisas abrindo para fora
  const fatias = (pts, divisas, y0) => { const X = [-99, ...divisas, 999]; return X.slice(0, -1).map((a, i) => { const b = X[i + 1]; return corta(P(pts), (x, y) => { const k = (y - y0) * .05; return x >= a + (a - 32) * k * .2 && x < b + (b - 32) * k * .2 }) }) };
  const CORTES = {
    bagunca: {
      nome: 'Repicado',
      lado() {
        const cap = corta(E(34.4, 25.6, 17.2, 14.4), (x, y) => y < 25);
        const nuca = P([[30, 16], [48, 18.6], [51.4, 30], [50, 39], [46.4, 45], [42, 42.6], [39, 46], [36.4, 38]]);
        const m = [mecha([17, 20], [23, 16], [16.6, 32.6], -1.4), mecha([21, 16], [30, 14], [23.4, 27.6], -1.2), mecha([28, 14], [36, 14], [30.6, 27], -1), mecha([44, 26], [50.6, 28], [47.4, 42], 1)];
        return [{ nome: 'cab', m: cap, z: 0 }, { nome: 'cabN', m: nuca, z: .5 }, { nome: 'cabTopo', m: P([[30, 13.6], [36, 12.8], [41, 9], [38.6, 14]]), z: .6 }, ...m.map((p, i) => ({ nome: 'cab' + i, m: P(p), z: 1 + i % 2 * .5 }))];
      },
      costas() {
        const cap = poli(E(32, 26.6, 17.2, 15.2), [[15.4, 28], [48.6, 28], [47.4, 40], [42, 44], [32, 45.4], [22, 44], [16.6, 40]].map(T));
        const m = [mecha([15, 28], [23, 28], [17.6, 44.6], -1), mecha([21, 30], [30, 30], [25, 46.4], 0), mecha([29, 30], [36, 30], [32.4, 47.6], 0), mecha([35, 30], [44, 30], [40, 46], .4), mecha([42, 28], [49, 28], [46.4, 44.6], 1)];
        return [{ nome: 'cab', m: cap, z: 0 }, { nome: 'cabTopo', m: P([[29, 13], [35, 12.4], [38.6, 7.8], [36.4, 13]]), z: .5 }, ...m.map((p, i) => ({ nome: 'cab' + i, m: P(p), z: 1 + i % 2 * .5 }))];
      },
      frente() {
        const cap = corta(E(32, 25.6, 17.2, 14), (x, y) => y < 24);
        const m = [mecha([14.6, 19], [20, 17], [17, 37.6], -1), mecha([16.4, 16], [23.4, 14.6], [21.2, 28.2], -1.2), mecha([21.6, 14], [27.4, 13.6], [25, 26.4], -.8), mecha([26.4, 13.4], [36, 13.6], [32.4, 26.4], .6), mecha([34.6, 14], [39.6, 15], [38.4, 26.2], 1), mecha([38.6, 16], [47.4, 17.6], [43.6, 28.4], 1.2), mecha([43.6, 19], [49.4, 19.6], [46.8, 37.6], 1)];
        const topo = P([[27, 13.6], [33.5, 12.6], [37.8, 8.6], [36.6, 13.2]]);
        return [{ nome: 'cab', m: cap, z: 0 }, { nome: 'cabTopo', m: topo, z: .5 }, ...m.map((p, i) => ({ nome: 'cab' + i, m: P(p), z: 1 + (i === 3 ? 2 : i % 2) }))];
      }
    },
    bob: {
      nome: 'Chanel',
      lado() {
        const cap = corta(E(34.4, 25.6, 17.4, 14.6), (x, y) => y < 25);
        const franja = P([[17.4, 19], [30, 16], [30, 26.8], [26, 25.8], [22.6, 27.2], [19.4, 26], [17, 27]]);
        const pts = [[27, 17], [40, 14.6], [46.6, 17.4], [50.6, 23.6], [51.6, 33], [50.4, 41.4], [46.8, 46], [41, 47], [35, 46], [32.2, 41.6], [31.4, 33], [30, 26]];
        return [{ nome: 'cab', m: cap, z: 0 }, ...fatias(pts, [37, 44], 24).map((m, i) => ({ nome: 'cabL' + i, m, z: 1 + (i % 2) * .4 })), { nome: 'cabF', m: franja, z: 2 }];
      },
      costas() {
        const pts = [[14.2, 24], [49.8, 24], [50.8, 36], [49.4, 43], [45.6, 46.4], [32, 47.2], [18.4, 46.4], [14.6, 43], [13.2, 36]];
        return [{ nome: 'cab', m: E(32, 26.2, 17.8, 15), z: 0 }, ...fatias(pts, [21.4, 28.6, 37.2, 43], 24).map((m, i) => ({ nome: 'cabC' + i, m, z: 1 + (i % 2) * .4 }))];
      },
      frente() {
        const cap = corta(E(32, 25.6, 17.6, 14.6), (x, y) => y < 25);
        const l1 = [[13.8, 24], [17, 19], [21.4, 20], [22, 40], [20.8, 44.2], [17.6, 46], [14.8, 44.6], [13.4, 36]];
        return [{ nome: 'cab', m: cap, z: 0 }, ...tufos([16.4, 21.8, 25.2, 31.8, 35.4, 42.2, 47.6], [26.2, 25.6, 26.4, 25.8, 26.4, 26]).map((m, i) => ({ nome: 'cabF' + i, m, z: 2 + (i % 2) * .4 })), { nome: 'cabL0', m: P(l1), z: 1 }, { nome: 'cabL1', m: P(espelhaP(l1)), z: 1 }];
      },
      atras() { return P([[14.4, 24], [49.6, 24], [50.4, 40], [48.6, 45.6], [15.4, 45.6], [13.6, 40]]) }
    },
    longo: {
      nome: 'Longo',
      lado() {
        const cap = corta(E(34.4, 25.6, 17.4, 14.6), (x, y) => y < 25);
        const franja = P([[17.4, 20], [30, 15.6], [31, 25.6], [27, 24.4], [24.4, 29], [21, 26.4], [17.6, 31]]);
        const pts = [[28, 18], [49.4, 21], [52, 50], [50, 66], [45, 72], [39, 66], [35, 52], [32.6, 40], [30.6, 27]];
        return [{ nome: 'cab', m: cap, z: 0 }, ...fatias(pts, [37.6, 44.4], 24).map((m, i) => ({ nome: 'cabL' + i, m, z: 1 + (i % 2) * .4 })), { nome: 'cabF', m: franja, z: 2 }];
      },
      costas() {
        const pts = [[14.6, 24], [49.4, 24], [52.2, 53], [49.6, 69], [44, 74.4], [38, 72], [32, 75], [26, 72], [20, 74.4], [14.4, 69], [11.8, 53]];
        return [{ nome: 'cab', m: E(32, 26.2, 17.8, 15), z: 0 }, ...fatias(pts, [20.6, 27.4, 36.6, 43.4], 24).map((m, i) => ({ nome: 'cabC' + i, m, z: 1 + (i % 2) * .4 }))];
      },
      frente() {
        const cap = corta(E(32, 25.6, 17.6, 14.6), (x, y) => y < 25);
        const l1 = [[14.2, 22], [20.4, 21], [21.2, 50], [16.8, 58.6], [13.2, 48]];
        return [{ nome: 'cab', m: cap, z: 0 }, ...tufos([16.6, 21, 26.4, 31, 34.6, 40.4, 45.8], [29.6, 26.2, 25.6, 27.4, 26, 28.2], -1.2).map((m, i) => ({ nome: 'cabF' + i, m, z: 2 + (i % 2) * .4 })), { nome: 'cabL0', m: P(l1), z: 1 }, { nome: 'cabL1', m: P(espelhaP(l1)), z: 1 }];
      },
      atras() { return P([[14.6, 24], [49.4, 24], [52.2, 53], [49.6, 69], [44, 74.4], [32, 71.4], [20, 74.4], [14.4, 69], [11.8, 53]]) }
    }
  };
  // faixa de brilho em arco (a "auréola" do cabelo), interrompida pelas divisas das mechas
  const brilho = (x, y, t) => {
    const d = ((x + .5 - 30) / 13.6) ** 2 + ((y + .5 - 21.2) / 8.2) ** 2;
    return t <= 1 && d > .7 && d < 1 && y < 25 && (x + y) % 9 < 7 ? 0 : t;
  };

  /* ---------- o andar de frente (e de costas): toque → descida → passagem, e o outro pé
     pe[k] = [desce (vem para a câmera), sobe], braco[k] = balanço (positivo: para a frente), ginga = quadril */
  // pé: [vem para a câmera, sobe]. O pé apoiado recua 2 px por quadro (o passo do boneco na vertical): não escorrega.
  // O pé que sobe sobe no máximo 2 px; o outro pé está 3 quadros atrás.
  const PE_F = [[2, 0], [0, 0], [-2, 0], [-3, 1], [0, 2], [1, 1]];
  const CORPO = [1, 0, 0, 1, 0, 0];      // no contato as pernas abrem e o quadril baixa 1 px; nunca pula mais que 1 px
  const GINGA = [0, -1, -1, 0, 1, 1];    // o quadril fica sobre o pé que carrega o peso
  const BRACO = [-3, -1.5, 1.5, 3, 1.5, -1.5]; // braço contra a perna do mesmo lado
  const ANDAR_F = PE_F.map((a, i) => ({ pe: [a, PE_F[(i + 3) % 6]], corpo: CORPO[i], ginga: GINGA[i], braco: [BRACO[i], -BRACO[i]] }));
  /* de lado (olhando para a esquerda): cada pé [x, sobe, dobra do joelho, calcanhar]; o pé de longe vai 3 quadros atrás.
     o pé apoiado recua 4 px por quadro, igual ao passo do boneco no chão: nada escorrega */
  const PE_L = [[-6, 0, 0, 0], [-2, 0, 1.4, 0], [2, 0, .4, 0], [6, 0, .8, 2.4], [1, 2, 3, 0], [-4, 3, 2.4, 0]];
  const BRACO_L = [4.5, 2.5, -2, -4.5, -2.5, 2]; // positivo: para trás
  const ANDAR_L = PE_L.map((a, i) => ({ p: [a, PE_L[(i + 3) % 6]], corpo: CORPO[i], braco: BRACO_L[i] }));
  const PASSO = 4; // px de chão por quadro

  /* corpo → cabeça → pontas do cabelo, cada um um quadro depois do outro: é o que dá peso à cabeça grande.
     bt: o tronco (quadril e saia); rb: o peito sobe na respiração; bh: a cabeça. O cabelo vai SEMPRE com a cabeça;
     só as pontas que pendem atrasam (vento). */
  // o quadro logo depois de parar: meio caminho entre o passo e o parado (os pés não pulam 5 px de uma vez)
  const PARADO_L = pf => pf ? [1.2, -1.2] : [-1.2, 1.2]; // x de cada pé parado de lado (pf: o pé de longe ficou na frente)
  function meioPasso(a, pf) {
    if (a.pe) return { pe: a.pe.map(([dy, sob]) => [dy * .5, sob * .5]), corpo: 0, ginga: 0, braco: a.braco.map(b => b * .5) };
    const alvo = PARADO_L(pf);
    return { p: a.p.map(([x, sob, dob, sa], k) => [(x + alvo[k]) * .5, sob * .5, dob * .5, sa * .5]), corpo: 0, braco: a.braco * .5 };
  }
  function quadros(tab, est) {
    const n = est.quadro || 0, q = est.andando ? tab[n % 6] : est.recupera ? meioPasso(tab[n % 6], est.peFrente) : null, qa = est.andando ? tab[(n + 5) % 6] : null;
    const rp = est.resp || 0, rb = rp >= 1 ? 1 : 0;
    const bt = q ? q.corpo : 0, bh = (qa ? qa.corpo : 0) - (rp >= 2 ? 1 : 0);
    return { q, bt, rb, bh, bc: bh };
  }
  const VENTO_F = [.6, .6, 0, -.6, -.6, 0], VENTO_Y = [0, -.93, .93, 0, -.93, .93];
  function vento(est, lado) {
    if (est.vento !== undefined) return [est.vento, est.ventoY || 0];
    if (!est.andando) return [0, 0];
    const n = (est.quadro || 0) % 6, k = est.inicio ? .5 : 1; // no primeiro passo o cabelo só começa a ir para trás
    return [(lado ? .6 : VENTO_F[n]) * k, VENTO_Y[n] * k];
  }

  /* ---------- proporção jovem: cabeça grande, ombros estreitos (15 px), pernas finas com vão, pés pequenos.
     As roupas são de mocinho e mocinha góticos: casaco curto, vestido acima do joelho com anágua e meias, colete com calção. */
  const PERNA = { casaca: 'calca', sobretudo: 'calca', colete: 'curta', vestido: 'meia' };
  const OMBRO = [[24.8, 51.2], [27.4, 48.6], [36.6, 48.6], [39.2, 51.2]];
  function frente(o, est) {
    const pele = PELES[o.pele] || PELES.clara, cab = CABELOS[o.cabelo] || CABELOS.castanho, roupa = ROUPAS[o.roupa] || ROUPAS.casaca;
    const { q, bt, rb, bh, bc } = quadros(ANDAR_F, est), sx = q ? q.ginga : 0;
    const partes = [], U = m => move(m, sx, bt), UB = m => move(m, sx, bt - rb), UH = m => move(m, sx, bh);
    const tipo = ROUPAS[o.roupa] ? o.roupa : 'casaca', vest = tipo === 'vestido', colete = tipo === 'colete', sobre = tipo === 'sobretudo', pernaT = PERNA[tipo];
    // a barra da saia fica onde o quadril estava (um quadro atrás) e levanta do lado do pé que sobe
    const qa = est.andando ? ANDAR_F[((est.quadro || 0) + 5) % 6] : null, hd = qa ? qa.ginga - q.ginga : 0;
    const sobeE = q && q.pe[0][1] >= 2, sobeD = q && q.pe[1][1] >= 2;
    const T = pts => pts.map(([x, y]) => y >= 69 ? [x + hd, y - ((x < 30 && sobeE) || (x > 34 && sobeD) ? 1 : 0)] : [x, y < 56 ? y - rb : y]);
    // pernas: a que sobe dobra o joelho (canela na sombra) e o sapato mostra a sola
    [29.4, 34.6].forEach((hx, k) => {
      const [dy, sob] = q ? q.pe[k] : [0, 0], py = 88.6 + dy - sob, lg = dy > 0 ? .4 : 0, joelho = Math.round(78.4 + dy * .5 - sob * .6);
      const perna = P([[hx - 2.5, 65], [hx + 2.5, 65], [hx + 1.9 + lg, py], [hx - 1.9 - lg, py]]);
      const luzP = { dx: 2, dy: 3, f: (x, y, t) => sob >= 2 && y > joelho ? Math.max(t, 2) : t };
      if (pernaT === 'calca') partes.push({ nome: 'perna' + k, grupo: 'perna', m: perna, r: roupa.calca, z: 2, luz: luzP });
      else {
        const corteY = joelho + 1; // a meia sobe até logo abaixo do joelho
        partes.push({ nome: 'coxa' + k, grupo: 'perna', m: corta(perna.slice(), (x, y) => y < corteY), r: pele, z: 2, luz: { dx: 2, dy: 3, alto: false } });
        partes.push({ nome: 'meia' + k, grupo: 'perna', m: corta(perna, (x, y) => y >= corteY), r: vest ? roupa.camisa : roupa.calca, z: 2.1, luz: luzP });
      }
      const sola = sob >= 3 ? 1.6 : 0;
      partes.push({ nome: 'sap' + k, grupo: 'sap', m: P([[hx - 2.8 - lg, py - 1], [hx + 2.8 + lg, py - 1], [hx + 3.6 + lg, py + 1.4], [hx + 3.4 + lg, py + 4.2 - sola], [hx - 3.4 - lg, py + 4.2 - sola], [hx - 3.6 - lg, py + 1.4]]), r: roupa.sapato, z: 3,
        luz: { dx: 2, dy: 2, f: (x, y, t) => sob >= 2 && y >= py + 2.4 - sola ? 3 : t } });
    });
    const MEIO = x => x + sx;
    if (vest) {
      // corpete justo, saia rodada acima do joelho com pregas, anágua de renda aparecendo embaixo
      const prega = (x0, y0, t) => { const x = x0 - sx, y = y0 - bt; if (y > 61 && y < 73 && [26.6, 29.6, 34.4, 37.4].some(c => x === Math.round(c + (c - 32) * (y - 61) * .055))) return Math.min(3, t + 1); return t };
      partes.push({ nome: 'tronco', m: U(P(T([[25.2, 51.2], [27.4, 48.6], [36.6, 48.6], [38.8, 51.2], [38.2, 59.6], [44.4, 72.6], [32, 73.8], [19.6, 72.6], [25.8, 59.6]]))), r: roupa.tecido, z: 5, luz: { dx: 3, dy: 3, f: prega } });
      partes.push({ nome: 'anagua', grupo: 'anagua', m: U(P(T([[20, 71.6], [44, 71.6], [44.8, 74.4], [32, 75.6], [19.2, 74.4]]))), r: roupa.camisa, z: 4.9,
        luz: { dx: 1, dy: 1, alto: false, f: (x, y, t) => (y - bt >= 74 && (x - sx) % 2 === 0) ? 2 : t } });
      partes.push({ nome: 'faixa', grupo: 'laco', m: U(P([[25.6, 58.4], [38.4, 58.4], [38.3, 60.4], [25.7, 60.4]])), r: roupa.laco, z: 5.5, luz: { dx: 1, dy: 1, alto: false } });
      const g0 = [[27.2, 48.2], [32, 48.6], [31.8, 52.4], [28.6, 53], [26.6, 51]];
      partes.push({ nome: 'gola0', grupo: 'gola', m: UB(P(g0)), r: roupa.camisa, z: 6.8, luz: { alto: false, dx: 1, dy: 1 } });
      partes.push({ nome: 'gola1', grupo: 'gola', m: UB(P(espelhaP(g0))), r: roupa.camisa, z: 6.8, luz: { alto: false, dx: 1, dy: 1 } });
    } else if (colete) {
      // camisa branca, colete escuro abotoado no meio, calção até o joelho
      partes.push({ nome: 'tronco', m: U(P(T([...OMBRO, [39.4, 60], [39.4, 66], [24.6, 66], [24.6, 60]]))), r: roupa.camisa, z: 5, luz: { dx: 3, dy: 3, alto: false } });
      partes.push({ nome: 'quadril', grupo: 'calcao', m: U(P([[24.2, 63.6], [39.8, 63.6], [40.8, 73.4], [33, 73.4], [32, 69.6], [31, 73.4], [23.2, 73.4]])), r: roupa.calca, z: 4.9, luz: { dx: 2, dy: 2 } });
      const v0 = [[26.4, 49.6], [29.2, 49.4], [32, 56.4], [32, 66.6], [24.8, 66], [24.7, 56]];
      partes.push({ nome: 'col0', grupo: 'col', m: U(P(T(v0))), r: roupa.tecido, z: 6, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'col1', grupo: 'col', m: U(P(T(espelhaP(v0)))), r: roupa.tecido, z: 6, luz: { dx: 2, dy: 2 } });
    } else if (sobre) {
      // casaco comprido e justo, com capinha nos ombros e a gola alta
      partes.push({ nome: 'quadril', grupo: 'perna', m: U(P([[24.4, 63], [39.6, 63], [39.8, 70], [24.2, 70]])), r: roupa.calca, z: 4.8, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'tronco', m: U(P(T([...OMBRO, [39.6, 60], [43, 79.6], [34, 80.2], [32, 74], [30, 80.2], [21, 79.6], [24.4, 60]]))), r: roupa.tecido, z: 5,
        luz: { dx: 3, dy: 3, f: (x0, y0, t) => { const x = x0 - sx, y = y0 - bt; if (y === 61) return 3; return (y > 62 && x === 32) ? 3 : t } } });
      partes.push({ nome: 'capa', grupo: 'capa', m: UB(P([[24.2, 50.4], [27.2, 47.8], [36.8, 47.8], [39.8, 50.4], [41.6, 57], [32, 58.4], [22.4, 57]])), r: roupa.tecido, z: 8.6, luz: { dx: 2, dy: 2 } });
      const g0 = [[27.6, 45.4], [31.4, 46.4], [31.6, 50], [27.2, 50.4]];
      partes.push({ nome: 'gola0', grupo: 'gola', m: UB(P(g0)), r: roupa.tecido, z: 9.5, luz: { dx: 1, dy: 1 } });
      partes.push({ nome: 'gola1', grupo: 'gola', m: UB(P(espelhaP(g0))), r: roupa.tecido, z: 9.5, luz: { dx: 1, dy: 1 } });
      partes.push({ nome: 'laco0', grupo: 'laco', m: UB(P([[30.2, 48], [33.8, 48], [34.4, 52.6], [32, 51.4], [29.6, 52.6]])), r: roupa.laco, z: 9.6, luz: { dx: 1, dy: 1, alto: false } });
    } else {
      // casaco curto de abotoar, camisa branca e gravata-borboleta carmim, calça justa
      partes.push({ nome: 'quadril', grupo: 'perna', m: U(P([[24.4, 63], [39.6, 63], [39.8, 70], [24.2, 70]])), r: roupa.calca, z: 4.8, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'tronco', m: U(P(T([...OMBRO, [39.4, 59], [41.2, 68.4], [33, 69.2], [32, 66], [31, 69.2], [22.8, 68.4], [24.6, 59]]))), r: roupa.tecido, z: 5,
        luz: { dx: 3, dy: 3, f: (x0, y0, t) => { const x = x0 - sx, y = y0 - bt; return (x === 32 && y > 56) ? 3 : t } } });
      partes.push({ nome: 'camisa', m: U(P(T([[28.6, 48.6], [35.4, 48.6], [32, 56]]))), r: roupa.camisa, z: 6, luz: { dx: 2, dy: 3, alto: false } });
      const lapela = [[28.4, 48.8], [31.8, 55.6], [30.8, 58], [26.4, 51.6]];
      partes.push({ nome: 'lap0', grupo: 'lap', m: U(P(T(lapela))), r: roupa.tecido, z: 6.5, luz: { dx: 1, dy: 1 } });
      partes.push({ nome: 'lap1', grupo: 'lap', m: U(P(T(espelhaP(lapela)))), r: roupa.tecido, z: 6.5, luz: { dx: 1, dy: 1 } });
    }
    if (!vest && !sobre) { // gola da camisa e a gravata-borboleta
      const golaE = [[28.2, 48.2], [31.4, 48.8], [29.8, 51.6]];
      partes.push({ nome: 'gola0', grupo: 'gola', m: UB(P(golaE)), r: roupa.camisa, z: 6.8, luz: { alto: false, dx: 1, dy: 1 } });
      partes.push({ nome: 'gola1', grupo: 'gola', m: UB(P(espelhaP(golaE))), r: roupa.camisa, z: 6.8, luz: { alto: false, dx: 1, dy: 1 } });
      const lacoE = [[28.4, 49.4], [31.6, 50.6], [28.6, 52.4]];
      partes.push({ nome: 'laco0', grupo: 'laco', m: UB(P(lacoE)), r: roupa.laco, z: 7, luz: { dx: 1, dy: 1, alto: false } });
      partes.push({ nome: 'laco1', grupo: 'laco', m: UB(P(espelhaP(lacoE))), r: roupa.laco, z: 7, luz: { dx: 1, dy: 1, alto: false } });
    }
    // braços finos: ombro, cotovelo, pulso; para a frente a mão desce e entra, para trás sobe e sai
    [0, 1].forEach(k => {
      // para a frente a mão desce um pouco e entra na frente da saia; para trás sobe, sai e some atrás do corpo
      const b = q ? q.braco[k] : 0, f = k ? espX : (p => p), atras = b <= -1.5, zb = atras ? 4.95 : 8; // o ombro fica sempre na frente; só o antebraço vai para trás
      const om = f([26.2, 51.4]), co = f([25 + Math.max(0, b) * .3, 57.8 + (b > 0 ? b * .25 : b * .45)]), pu = f([25.5 + b * .45, 63.2 + (b > 0 ? b * .35 : b * .7)]);
      partes.push({ nome: 'braco' + k, grupo: 'braco', m: UB(membro([seg(om, co, 4.4, 3.8)], [[co[0], co[1], 1.9], [om[0], om[1], 2.2]])), r: roupa.manga, z: 8, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'ante' + k, grupo: 'braco', m: UB(membro([seg(co, pu, 3.8, 3.4)], [[co[0], co[1], 1.9]])), r: roupa.manga, z: zb, luz: { dx: 2, dy: 2 } });
      if (vest) partes.push({ nome: 'bufo' + k, grupo: 'braco', m: UB(E(f([26, 51.6])[0], 51.6, 3.1, 2.6)), r: roupa.manga, z: 8.1, luz: { dx: 1, dy: 2 } });
      partes.push({ nome: 'punho' + k, grupo: 'braco', m: UB(membro([seg([pu[0], pu[1] - 1.2], [pu[0], pu[1] + .4], 3.8, 3.8)])), r: roupa.camisa, z: zb + .2, luz: { alto: false, dx: 1, dy: 1 } });
      partes.push({ nome: 'mao' + k, grupo: 'pele', m: UB(E(pu[0] + (k ? -.1 : .1), pu[1] + 2.2, 1.9, 2.2)), r: pele, z: zb - .2, luz: { dx: 1, dy: 2, alto: false } });
    });
    // pescoço fino, orelhas, cabeça (a cabeça respira um tempo depois dos ombros)
    partes.push({ nome: 'pescoco', grupo: 'pele', m: UB(P([[29.7, 43], [34.3, 43], [34.3, 50], [29.7, 50]])), r: pele, z: 9, luz: { dx: 2, dy: 9, alto: false } });
    [17.3, 64 - 17.3].forEach((x, k) => partes.push({ nome: 'orelha' + k, grupo: 'pele', m: UH(E(x, 34.4, 1.4, 2.3)), r: pele, z: 9.5, luz: { dx: 1, dy: 1, alto: false } }));
    partes.push({ nome: 'cabeca', grupo: 'pele', m: UH(cabeca(o.rosto)), r: pele, z: 10, luz: { dx: 3, dy: 2, alto: false } });
    const r = pinta(partes, [['cabeca', 0, 2, ['pele', 'gola']], ['laco', 0, 1, ['camisa']], ['capa', 0, 1, ['braco']]]);
    vao(r);
    { const [vx, vy] = vento(est); poeCabelo(r, o, { cx: 32 + sx, cy: 27.6 + bc, rx: 15.8, ry: 14.8, ang: 0, vento: vx, ventoY: vy }, pele, cab) }
    rostoFrente(r.px, o, est, bh, pele, sx);
    const ouro = roupa.detalhe;
    if (vest) { // o camafeu na gola e a tira da sapatilha
      carimbo(r.px, 31 + sx, 52 + bt - rb, ['OO', 'LS'], { L: roupa.camisa[0], O: ouro[1], S: ouro[3] });
      return r.px;
    }
    if (colete) { [58, 61, 64].forEach(y => carimbo(r.px, 31 + sx, y + bt, ['LO'], { L: ouro[0], O: ouro[2] })); return r.px } // os botões do colete
    if (sobre) { [[29, 62], [34, 62], [29, 67], [34, 67]].forEach(([x, y]) => carimbo(r.px, x + sx, y + bt, ['O'], { O: ouro[1] })); return r.px }
    [[30, 59], [33, 59], [30, 63], [33, 63]].forEach(([x, y]) => carimbo(r.px, x + sx, y + bt, ['O'], { O: ouro[1] }));
    // a corrente do relógio de bolso: o Tempo no peito
    carimbo(r.px, 34 + sx, 61 + bt, ['O...', '.OO.', '...L'], { O: ouro[2], L: ouro[0] });
    return r.px;
  }

  /* ---------- de lado (olhando para a esquerda; a direita é o espelho) */
  function sapatoL(fx, fy, sa) { return P([[fx - 4.4, fy - 4.2], [fx + 2.4, fy - 4.2 - sa * .4], [fx + 2.8, fy + .3 - sa], [fx - 4.8, fy + .3], [fx - 5.2, fy - 1.6]]) }
  function lado(o, est) {
    const pele = PELES[o.pele] || PELES.clara, cab = CABELOS[o.cabelo] || CABELOS.castanho, roupa = ROUPAS[o.roupa] || ROUPAS.casaca;
    const { q, bt, rb, bh, bc } = quadros(ANDAR_L, est);
    const partes = [], U = m => move(m, 0, bt), UB = m => move(m, 0, bt - rb), UH = m => move(m, 0, bh);
    // a barra de trás arrasta 1 px; a da frente sobe com o joelho que vem
    const nq = (est.quadro || 0) % 6, joelhoF = q && (nq === 4 || nq === 5);
    const T = pts => pts.map(([x, y]) => y >= 69 ? (x > 34 && q ? [x + 1, y] : x < 30 && joelhoF ? [x - 1, y - 1] : [x, y]) : [x, y < 56 ? y - rb : y]);
    const tipo = ROUPAS[o.roupa] ? o.roupa : 'casaca', pernaT = PERNA[tipo];
    const escuro = r => r.map((c, i) => i < 4 ? mistura(c, r[4], .28) : c);
    [0, 1].forEach(k => {
      const [dx, sob, dob, sa] = q ? q.p[k] : [PARADO_L(est.peFrente)[k], 0, 0, 0], longe = k === 1;
      const fy = 92.8 - sob, quadril = [32 + dx * .15, 66.6 + bt * .5], tor = [32 + dx, fy - 3.6];
      const jo = [(quadril[0] + tor[0]) / 2 - dob, (quadril[1] + tor[1]) / 2];
      const perna = membro([seg(quadril, jo, 5, 4.2), seg(jo, tor, 4.2, 3.6)], [[jo[0], jo[1], 2.1]]), z = longe ? 1.5 : 2.5, rr = r => longe ? escuro(r) : r;
      if (pernaT === 'calca') partes.push({ nome: 'perna' + k, grupo: 'perna', m: perna, r: rr(roupa.calca), z, luz: { dx: 2, dy: 3 } });
      else {
        const corteY = Math.round(jo[1]) + 1;
        partes.push({ nome: 'coxa' + k, grupo: 'perna', m: corta(perna.slice(), (x, y) => y < corteY), r: rr(pele), z, luz: { dx: 2, dy: 3, alto: false } });
        partes.push({ nome: 'meia' + k, grupo: 'perna', m: corta(perna, (x, y) => y >= corteY), r: rr(tipo === 'vestido' ? roupa.camisa : roupa.calca), z: z + .05, luz: { dx: 2, dy: 3 } });
      }
      partes.push({ nome: 'sap' + k, grupo: 'sap', m: sapatoL(32 + dx, fy, sa), r: rr(roupa.sapato), z: z + .1, luz: { dx: 2, dy: 2 } });
    });
    if (tipo === 'colete') {
      partes.push({ nome: 'tronco', m: U(P(T([[27.6, 51], [29.6, 48.6], [35.4, 48.6], [37.4, 51.2], [37.6, 66], [27, 66]]))), r: roupa.camisa, z: 5, luz: { dx: 3, dy: 3, alto: false } });
      partes.push({ nome: 'quadril', grupo: 'calcao', m: U(P([[26.6, 63.6], [37.8, 63.6], [39, 73.4], [26, 73.4]])), r: roupa.calca, z: 4.9, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'col0', grupo: 'col', m: U(P(T([[29.4, 50.4], [35.4, 48.8], [37.4, 51.2], [37.6, 66.4], [27.2, 66.4], [27.6, 58]]))), r: roupa.tecido, z: 6, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'laco0', grupo: 'laco', m: UB(P([[27.4, 49.4], [30.2, 50], [29.6, 53.4], [27.8, 52.4]])), r: roupa.laco, z: 7, luz: { alto: false, dx: 1, dy: 1 } });
    } else if (tipo === 'sobretudo') {
      partes.push({ nome: 'tronco', m: U(P(T([[27.6, 51], [29.6, 48.6], [35.4, 48.6], [37.4, 51.2], [37.8, 60], [41.6, 79.8], [24.6, 79.8], [27, 60]]))), r: roupa.tecido, z: 5,
        luz: { dx: 3, dy: 3, f: (x, y, t) => y === 61 + bt && x > 27 ? 3 : t } });
      partes.push({ nome: 'capa', grupo: 'capa', m: UB(P([[26.8, 50.4], [29.6, 47.8], [35.6, 47.8], [38.4, 50.6], [39.6, 57.4], [26, 57.4]])), r: roupa.tecido, z: 8.6, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'gola0', grupo: 'gola', m: UB(P([[28, 45.4], [32.6, 46], [32.8, 50], [27.6, 50.4]])), r: roupa.tecido, z: 9.5, luz: { dx: 1, dy: 1 } });
      partes.push({ nome: 'laco0', grupo: 'laco', m: UB(P([[27, 47.6], [29.2, 47.6], [29.4, 51.6], [26.8, 51.6]])), r: roupa.laco, z: 9.6, luz: { dx: 1, dy: 1, alto: false } });
    } else if (tipo === 'vestido') {
      partes.push({ nome: 'tronco', m: U(P(T([[28, 51], [29.8, 48.6], [35.2, 48.6], [37, 51.2], [36.6, 59.6], [41.8, 72.8], [22.6, 72.8], [27.6, 59.6]]))), r: roupa.tecido, z: 5,
        luz: { dx: 3, dy: 3, f: (x, y, t) => (y > 61 + bt && (x === 29 || x === 34)) ? Math.min(3, t + 1) : t } });
      partes.push({ nome: 'anagua', grupo: 'anagua', m: U(P(T([[23, 71.8], [41.6, 71.8], [42.2, 74.6], [22.2, 74.6]]))), r: roupa.camisa, z: 4.9, luz: { dx: 1, dy: 1, alto: false, f: (x, y, t) => (y - bt >= 74 && x % 2 === 0) ? 2 : t } });
      partes.push({ nome: 'faixa', grupo: 'laco', m: U(P([[27.8, 58.4], [36.8, 58.4], [36.7, 60.4], [27.7, 60.4]])), r: roupa.laco, z: 5.5, luz: { dx: 1, dy: 1, alto: false } });
      partes.push({ nome: 'lacoC', grupo: 'laco', m: U(P([[36, 56.4], [40.4, 55.4], [39.6, 59.4], [41.2 + (q ? 1 : 0), 63.4 + (q ? Math.round(VENTO_Y[(est.quadro || 0) % 6]) : 0)], [37.6 + (q ? 1 : 0), 62], [36.2, 60.4]])), r: roupa.laco, z: 5.6, luz: { dx: 1, dy: 1 } }); // o laço grande nas costas
      partes.push({ nome: 'gola0', grupo: 'gola', m: UB(P([[27.6, 48.4], [32.6, 48.6], [31.8, 52], [27.8, 52.4]])), r: roupa.camisa, z: 6.8, luz: { alto: false, dx: 1, dy: 1 } });
    } else {
      partes.push({ nome: 'quadril', grupo: 'perna', m: U(P([[27, 63], [37.6, 63], [37.8, 70], [26.8, 70]])), r: roupa.calca, z: 4.8, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'tronco', m: U(P(T([[27.6, 51], [29.6, 48.6], [35.4, 48.6], [37.4, 51.2], [37.6, 59], [39, 68.4], [26, 68.4], [27, 59]]))), r: roupa.tecido, z: 5,
        luz: { dx: 3, dy: 3, f: (x, y, t) => (x === 35 && y > 60 + bt) ? 3 : t } });
      partes.push({ nome: 'camisa', m: U(P(T([[27.6, 48.6], [30.4, 48.6], [28.2, 54.4]]))), r: roupa.camisa, z: 6, luz: { alto: false, dx: 1, dy: 2 } });
      partes.push({ nome: 'laco0', grupo: 'laco', m: UB(P([[27, 49.4], [30, 50], [29.4, 53.4], [27.4, 52.4]])), r: roupa.laco, z: 7, luz: { alto: false, dx: 1, dy: 1 } });
    }
    // braços: o de perto balança contra a perna de perto; o de longe, escuro, por trás do tronco
    const s = q ? q.braco : 0;
    [[1, -s], [0, s]].forEach(([longe, b]) => {
      const ox = longe ? 1.8 : 0, om = [32.2 + ox, 51.4], co = [32.2 + ox + b * .45, 57.6 - Math.abs(b) * .1], pu = [32.2 + ox + b + (b < 0 ? b * .3 : 0), 63.2 - Math.abs(b) * .35 - (b < 0 ? 1 : 0)];
      const z = longe ? 4 : 8, rr = r => longe ? escuro(r) : r;
      partes.push({ nome: 'braco' + longe, grupo: 'braco', m: UB(membro([seg(om, co, 4.4, 3.8), seg(co, pu, 3.8, 3.4)], [[co[0], co[1], 1.9], [om[0], om[1], 2.2]])), r: rr(roupa.manga), z, luz: { dx: 2, dy: 2 } });
      if (tipo === 'vestido' && !longe) partes.push({ nome: 'bufo' + longe, grupo: 'braco', m: UB(E(32.2, 51.8, 3, 2.6)), r: rr(roupa.manga), z: z + .1, luz: { dx: 1, dy: 2 } });
      partes.push({ nome: 'punho' + longe, grupo: 'braco', m: UB(membro([seg([pu[0], pu[1] - 1.2], [pu[0], pu[1] + .4], 3.8, 3.8)])), r: rr(roupa.camisa), z: z + .2, luz: { alto: false, dx: 1, dy: 1 } });
      partes.push({ nome: 'mao' + longe, grupo: 'pele', m: UB(E(pu[0] + (b < 0 ? -.5 : .2), pu[1] + 2.2, 1.9, 2.2)), r: rr(pele), z: z - .2, luz: { dx: 1, dy: 2, alto: false } });
    });
    partes.push({ nome: 'pescoco', grupo: 'pele', m: UB(P([[29.6, 43], [34, 43], [34, 50], [29.6, 50]])), r: pele, z: 9, luz: { dx: 2, dy: 9, alto: false } });
    // perfil: crânio mais longo atrás, queixo curto, nariz pequeno arrebitado
    const cb = poli(poli(E(32.8, 28, 14.6, 14.6), [[18.8, 29], [19.4, 35.6], [21.8, 40.4], [25.6, 43.6], [30.4, 44.8], [36.6, 42.6], [41, 36], [42, 29]]), [[18.8, 34.4], [17.4, 36.4], [17.8, 37.2], [19.4, 37.6]]);
    elipse(cb, 35.6, 27.2, 14.6, 13.8);
    corta(cb, (x, y) => !(x <= 18 && y >= 29 && y <= 31));
    partes.push({ nome: 'cabeca', grupo: 'pele', m: UH(cb), r: pele, z: 10, luz: { dx: 3, dy: 2, alto: false } });
    partes.push({ nome: 'orelha', grupo: 'pele', m: UH(E(38.2, 34, 2.2, 3)), r: pele, z: 10.5, luz: { dx: 1, dy: 1, alto: false } });
    const r = pinta(partes, [['cabeca', 0, 2, ['pele', 'gola']], ['capa', 0, 1, ['braco']]]);
    { const [vx, vy] = vento(est, true); poeCabelo(r, o, { cx: 36.4, cy: 27.4 + bc, rx: 14.2, ry: 14.8, ang: -80, vento: vx, ventoY: vy }, pele, cab) }
    const ex = EXPR[est.expressao] || EXPR.neutro, oc = (OLHOS[o.corOlho] || OLHOS.castanho).map(rgb);
    const cores = { K: [28, 18, 30], D: oc[0], I: oc[1], L: oc[2], W: BRANCO, S: [250, 246, 238], k: pele[3] };
    const pisca = est.piscando === 2 || est.piscando === true;
    // o olho de perfil: mais estreito, a íris encostada na frente, o cílio saindo para a frente
    const olhoL = pisca || ex.olho === 'feliz' ? ['.....', '.....', '.....', '.....', '.....', 'KKKK.', 'K....', '.....', '.....']
      : ex.olho === 'meio' || est.piscando === 1 ? ['.....', '.....', '.....', 'KKKKK', 'DWWDS', 'DIIDS', 'ILLI.', '.kk..', '.....'] : ['.KKK.', 'KKKKK', 'KDDDK', 'DWWDS', 'DWIDS', 'IIIIS', 'ILLI.', '.kk..', '.....'];
    carimbo(r.px, 19, 29 + bh, olhoL, cores);
    const sob = ex.sob === 'raiva' ? ['KK...', '..KKK'] : ex.sob === 'triste' ? ['...KK', 'KKK..'] : ['.KKK.'];
    carimbo(r.px, 19, 26 + bh + (ex.sobY || 0), sob, { K: mistura(corSob(o)[2], corSob(o)[3], .4) });
    { const ouro = ROUPAS.casaca.detalhe, A = { O: ouro[2], W: [255, 255, 255] };
      if (o.oculos === 'redondos' || o.oculos === 'monoculo') { carimbo(r.px, 18, 30 + bh, ['.OOOO', 'O.W..', 'O....', 'O....', '.OOOO'], A); if (o.oculos === 'redondos') carimbo(r.px, 23, 31 + bh, ['OOOOOOOOOOOOO'], A) }
      brincos(r.px, o, [[37, 37 + bh]]) }
    const fala = est.fala ? (est.fala === 2 ? ['KK', 'RK'] : ['KK']) : null;
    carimbo(r.px, 20, 41 + bh, fala || (ex.boca === 'riso' || ex.boca === 'surpresa' ? ['KK', 'RK'] : ex.boca === 'sorriso' ? ['K.', '.K'] : ex.boca === 'triste' || ex.boca === 'raiva' ? ['.K', 'K.'] : ['K']), { K: mistura(pele[3], [140, 40, 56], .45), R: [170, 58, 70] });
    carimbo(r.px, 21, 38 + bh, ex.corar ? ['PPP'] : ['PP'], { P: mistura(pele[1], [232, 120, 132], ex.corar ? .55 : .35) });
    sinais(r.px, ex, 0, bh);
    return r.px;
  }
  function costas(o, est) {
    const pele = PELES[o.pele] || PELES.clara, cab = CABELOS[o.cabelo] || CABELOS.castanho, roupa = ROUPAS[o.roupa] || ROUPAS.casaca;
    const { q, bt, rb, bh, bc } = quadros(ANDAR_F, est), sx = q ? -q.ginga : 0;
    const partes = [], U = m => move(m, sx, bt), UB = m => move(m, sx, bt - rb), UH = m => move(m, sx, bh);
    const qa = est.andando ? ANDAR_F[((est.quadro || 0) + 5) % 6] : null, hd = qa ? -(qa.ginga - q.ginga) : 0;
    const sobeE = q && q.pe[1][1] >= 2, sobeD = q && q.pe[0][1] >= 2;
    const T = pts => pts.map(([x, y]) => y >= 69 ? [x + hd, y - ((x < 30 && sobeE) || (x > 34 && sobeD) ? 1 : 0)] : [x, y < 56 ? y - rb : y]);
    const tipo = ROUPAS[o.roupa] ? o.roupa : 'casaca', vest = tipo === 'vestido', colete = tipo === 'colete', sobre = tipo === 'sobretudo', pernaT = PERNA[tipo];
    [29.4, 34.6].forEach((hx, k) => {
      const [dy0, sob] = q ? q.pe[1 - k] : [0, 0], dy = -dy0, py = 88.6 + dy - sob, sola = sob >= 2 ? 1.6 : 0, joelho = Math.round(78.4 + dy * .5);
      const perna = P([[hx - 2.5, 65], [hx + 2.5, 65], [hx + 1.9, py], [hx - 1.9, py]]);
      if (pernaT === 'calca') partes.push({ nome: 'perna' + k, grupo: 'perna', m: perna, r: roupa.calca, z: 2, luz: { dx: 2, dy: 3 } });
      else {
        partes.push({ nome: 'coxa' + k, grupo: 'perna', m: corta(perna.slice(), (x, y) => y < joelho + 1), r: pele, z: 2, luz: { dx: 2, dy: 3, alto: false } });
        partes.push({ nome: 'meia' + k, grupo: 'perna', m: corta(perna, (x, y) => y >= joelho + 1), r: vest ? roupa.camisa : roupa.calca, z: 2.1, luz: { dx: 2, dy: 3 } });
      }
      partes.push({ nome: 'sap' + k, grupo: 'sap', m: P([[hx - 2.8, py - 1], [hx + 2.8, py - 1], [hx + 3.2, py + 4.2 - sola], [hx - 3.4, py + 4.2 - sola]]), r: roupa.sapato, z: 3, luz: { dx: 2, dy: 2, f: (x, y, t) => sola && y >= py + 2 ? 3 : t } });
    });
    if (colete) {
      partes.push({ nome: 'tronco', m: U(P(T([...OMBRO, [39.4, 60], [39.4, 66], [24.6, 66], [24.6, 60]]))), r: roupa.camisa, z: 4.9, luz: { dx: 3, dy: 3, alto: false } });
      partes.push({ nome: 'quadril', grupo: 'calcao', m: U(P([[24.2, 63.6], [39.8, 63.6], [40.8, 73.4], [33, 73.4], [32, 69.6], [31, 73.4], [23.2, 73.4]])), r: roupa.calca, z: 4.8, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'col0', grupo: 'col', m: U(P(T([[25.4, 50.4], [38.6, 50.4], [39.4, 66.4], [24.6, 66.4]]))), r: roupa.tecido, z: 5, luz: { dx: 3, dy: 3, f: (x, y, t) => (y === 60 + bt && x > 26 && x < 38) ? 0 : t } });
    } else if (sobre) {
      partes.push({ nome: 'tronco', m: U(P(T([...OMBRO, [39.6, 60], [43, 79.6], [21, 79.6], [24.4, 60]]))), r: roupa.tecido, z: 5,
        luz: { dx: 3, dy: 3, f: (x, y, t) => (x === 32 + sx && y > 64 + bt) ? 3 : y === 61 + bt ? 3 : t } });
      partes.push({ nome: 'capa', grupo: 'capa', m: UB(P([[24.2, 50.4], [27.2, 47.8], [36.8, 47.8], [39.8, 50.4], [41.6, 57], [22.4, 57]])), r: roupa.tecido, z: 8.6, luz: { dx: 2, dy: 2 } });
    } else if (vest) {
      partes.push({ nome: 'tronco', m: U(P(T([[25.2, 51.2], [27.4, 48.6], [36.6, 48.6], [38.8, 51.2], [38.2, 59.6], [44.4, 72.6], [32, 73.8], [19.6, 72.6], [25.8, 59.6]]))), r: roupa.tecido, z: 5,
        luz: { dx: 3, dy: 3, f: (x, y, t) => (y > 61 + bt && [26, 32, 38].some(c => x === c + sx)) ? Math.min(3, t + 1) : t } });
      partes.push({ nome: 'anagua', grupo: 'anagua', m: U(P(T([[20, 71.6], [44, 71.6], [44.8, 74.4], [32, 75.6], [19.2, 74.4]]))), r: roupa.camisa, z: 4.9, luz: { dx: 1, dy: 1, alto: false, f: (x, y, t) => (y - bt >= 74 && (x - sx) % 2 === 0) ? 2 : t } });
      partes.push({ nome: 'faixa', grupo: 'laco', m: U(P([[25.6, 58.4], [38.4, 58.4], [38.3, 60.4], [25.7, 60.4]])), r: roupa.laco, z: 5.5, luz: { dx: 1, dy: 1, alto: false } });
    } else {
      partes.push({ nome: 'quadril', grupo: 'perna', m: U(P([[24.4, 63], [39.6, 63], [39.8, 70], [24.2, 70]])), r: roupa.calca, z: 4.8, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'tronco', m: U(P(T([...OMBRO, [39.4, 59], [41.2, 68.4], [22.8, 68.4], [24.6, 59]]))), r: roupa.tecido, z: 5,
        luz: { dx: 3, dy: 3, f: (x, y, t) => (x === 32 + sx && y > 60 + bt) ? 3 : t } });
    }
    partes.push({ nome: 'golaC', m: UB(P(sobre ? [[27, 45], [37, 45], [38, 50.6], [26, 50.6]] : [[27.6, 47.8], [36.4, 47.8], [37.6, 51], [26.4, 51]])), r: vest || colete ? roupa.camisa : roupa.tecido, z: sobre ? 9.6 : 5.5, luz: { dx: 2, dy: 2 } });
    [0, 1].forEach(k => {
      // de costas o braço que vai para a frente some atrás do corpo; o que vai para trás aparece por cima
      const b = q ? q.braco[1 - k] : 0, f = k ? espX : (p => p), zb = b >= 1.5 ? 4.95 : 8;
      const om = f([26.2, 51.4]), co = f([25 + Math.max(0, -b) * .3, 57.8 - (b < 0 ? b * .25 : b * .45)]), pu = f([25.5 - b * .45, 63.2 - (b < 0 ? b * .35 : b * .7)]);
      partes.push({ nome: 'braco' + k, grupo: 'braco', m: UB(membro([seg(om, co, 4.4, 3.8)], [[co[0], co[1], 1.9], [om[0], om[1], 2.2]])), r: roupa.manga, z: 8, luz: { dx: 2, dy: 2 } });
      partes.push({ nome: 'ante' + k, grupo: 'braco', m: UB(membro([seg(co, pu, 3.8, 3.4)], [[co[0], co[1], 1.9]])), r: roupa.manga, z: zb, luz: { dx: 2, dy: 2 } });
      if (vest) partes.push({ nome: 'bufo' + k, grupo: 'braco', m: UB(E(f([26, 51.6])[0], 51.6, 3.1, 2.6)), r: roupa.manga, z: 8.1, luz: { dx: 1, dy: 2 } });
      partes.push({ nome: 'mao' + k, grupo: 'pele', m: UB(E(pu[0], pu[1] + 2.2, 1.9, 2.2)), r: pele, z: zb - .2, luz: { dx: 1, dy: 2, alto: false } });
    });
    partes.push({ nome: 'pescoco', grupo: 'pele', m: UB(P([[29.7, 41], [34.3, 41], [34.3, 50], [29.7, 50]])), r: pele, z: 4.8, luz: { dx: 2, dy: 3, alto: false } });
    [17.3, 64 - 17.3].forEach((x, k) => partes.push({ nome: 'orelha' + k, grupo: 'pele', m: UH(E(x, 34.4, 1.4, 2.3)), r: pele, z: 9.5, luz: { dx: 1, dy: 1, alto: false } }));
    partes.push({ nome: 'cabeca', grupo: 'forro', m: UH(E(32, 30, 15.4, 14.4)), r: [cab[1], cab[2], cab[3], cab[3], cab[4]], z: 10, luz: { dx: 3, dy: 2, alto: false } });
    const r = pinta(partes, [['capa', 0, 1, ['braco']]]);
    vao(r);
    const ouro = roupa.detalhe; // o laço e os botões ficam por baixo do cabelo comprido
    if (vest) { const L = roupa.laco, cl = { A: L[0], B: L[1], C: L[2] }, fy = q ? Math.round(VENTO_Y[(est.quadro || 0) % 6]) : 0, fx = q ? hd : 0;
      carimbo(r.px, 28 + sx, 56 + bt - rb, ['AB..BA', 'BBCCBB', 'AB..BA', '..CC..'], cl); carimbo(r.px, 28 + sx + fx, 60 + bt - rb, ['.BC.CB'], cl); carimbo(r.px, 28 + sx + fx + (fy < 0 ? 1 : fy > 0 ? -1 : 0), 61 + bt - rb, ['.B...B'], cl) } // o laço grande nas costas
    else if (!colete && !sobre) [[29, 61], [34, 61]].forEach(([x, y]) => carimbo(r.px, x + sx, y + bt, ['O'], { O: ouro[1] }));
    { const [vx, vy] = vento(est); poeCabelo(r, o, { cx: 32 + sx, cy: 28.6 + bc, rx: 15.8, ry: 15, ang: 180, vento: -vx, ventoY: vy }, pele, cab) }
    if (o.brincos) brincos(r.px, o, [[17 + sx, 38 + bh], [46 + sx, 38 + bh]]);
    return r.px;
  }

  // óculos redondos de aro dourado, monóculo com corrente, brincos de pérola ou argola
  function acessoriosFrente(px, o, X, y0) {
    const ouro = ROUPAS.casaca.detalhe, A = { O: ouro[2], L: ouro[0], W: [255, 255, 255] };
    const aro = ['.OOOOOO.', 'O.W....O', 'O......O', 'O......O', 'O......O', '.OOOOOO.'];
    if (o.oculos === 'redondos') { carimbo(px, X(20), y0 + 1, aro, A); carimbo(px, X(36), y0 + 1, aro, A, true); carimbo(px, X(28), y0 + 2, ['LOOOOOOO'.slice(0, 8)], A); carimbo(px, X(18), y0 + 2, ['OO'], A); carimbo(px, X(44), y0 + 2, ['OO'], A) }
    if (o.oculos === 'monoculo') { carimbo(px, X(36), y0 + 1, aro, A, true); carimbo(px, X(43), y0 + 6, ['O.', '.O', '.O', 'O.', 'O.', '.O', '.O', 'O.', 'O.', '.O', '.O', '.L'], A) }
    brincos(px, o, [[X(17), 38 + (y0 - 30)], [X(46), 38 + (y0 - 30)]]);
  }
  function brincos(px, o, pts) {
    const ouro = ROUPAS.casaca.detalhe;
    if (o.brincos === 'perola') pts.forEach(([x, y]) => carimbo(px, x, y, ['G', 'P', 'D'], { G: ouro[2], P: [250, 240, 232], D: [120, 96, 70] }));
    if (o.brincos === 'argola') pts.forEach(([x, y]) => carimbo(px, x - 1, y, ['.O', 'O.', 'O.', '.O'], { O: ouro[1] }));
  }
  function sinais(px, ex, sx, bh) {
    if (ex.veia) carimbo(px, 45 + sx, 9 + bh, VEIA, { R: CARMIM });
    if (ex.gota) carimbo(px, 47 + sx, 20 + bh, GOTA, { B: AZUL, W: BRANCO });
  }
  function rostoFrente(px, o, est, bh, pele, sx) {
    const ex = EXPR[est.expressao] || EXPR.neutro, oc = (OLHOS[o.corOlho] || OLHOS.castanho).map(rgb);
    const cab = corSob(o);
    const base = OLHO[o.olho] || OLHO.redondo, X = v => v + sx;
    const cores = { K: [28, 18, 30], D: oc[0], I: oc[1], L: oc[2], W: BRANCO, S: [250, 246, 238], k: pele[3] };
    const pisca = est.piscando === 2 || est.piscando === true;
    let d = pisca ? FECHADO.calmo : ex.olho === 'feliz' ? FECHADO.feliz : ex.olho === 'surpresa' ? SURPRESA : ex.olho === 'meio' || est.piscando === 1 ? meio(base) : ex.olho === 'sorri' ? sorri(base) : base;
    const dl = ex.olhar && !pisca ? olhar(d, ex.olhar) : d, dr = ex.olhar && !pisca ? olhar(d, -ex.olhar) : d;
    const y0 = 29 + bh;
    carimbo(px, X(20), y0, dl, cores); carimbo(px, X(36), y0, dr, cores, true);
    // sobrancelhas no tom mais escuro do cabelo, por cima da franja (que agora termina acima delas)
    const cs = { K: ex.sob === 'raiva' ? cab[3] : mistura(cab[2], cab[3], o.sobrancelha === 'grossa' ? .7 : .35) }, yb = 26 + bh + (ex.sobY || 0);
    if (ex.sob === 'pensa') { carimbo(px, X(21), yb, SOBR.neutro, cs); carimbo(px, X(36), yb - 2, SOBR.surpresa, cs, true) }
    else { const sb = ex.sob === 'neutro' ? SOB_PARADA[o.sobrancelha] || SOBR.plano : SOBR[ex.sob] || SOBR.neutro, ys = yb - (sb.length > 2 || (ex.sob === 'neutro' && sb.length > 1 && o.sobrancelha === 'arqueada') ? 1 : 0); carimbo(px, X(21), ys, sb, cs); carimbo(px, X(36), ys, sb, cs, true) }
    const NZ = mistura(pele[1], pele[2], .7);
    if (o.nariz === 'reto') carimbo(px, X(32), 39 + bh, ['N', 'N'], { N: NZ });
    else if (o.nariz === 'arrebitado') carimbo(px, X(31), 39 + bh, ['L.', '.N'], { L: pele[0], N: NZ });
    else carimbo(px, X(32), 40 + bh, ['N'], { N: NZ });
    // marcas: sardas, pinta, olheiras, cicatriz
    if (o.olheiras) { const c = { O: mistura(pele[2], [96, 84, 112], .3) }; carimbo(px, X(23), 38 + bh, ['OOO'], c); carimbo(px, X(38), 38 + bh, ['OOO'], c) }
    if (o.sardas) { const c = { S: mistura(pele[2], [150, 74, 40], .35) }; carimbo(px, X(19), 39 + bh, ['S.S.', '..S.'], c); carimbo(px, X(41), 39 + bh, ['.S.S', '.S..'], c); carimbo(px, X(31), 38 + bh, ['S.S'], c) }
    const rosa = mistura(pele[1], [232, 120, 132], ex.corar >= 1 ? .6 : ex.corar ? .45 : .32);
    if (ex.corar === 2) { const H = { P: rosa, Q: [215, 122, 122] }; carimbo(px, X(19), 39 + bh, ['PQPQP', 'QPQP.'], H); carimbo(px, X(40), 39 + bh, ['PQPQP', '.QPQP'], H) }
    else { carimbo(px, X(20), 39 + bh, ex.corar ? ['PPPP', '.PP.'] : ['.PPP'], { P: rosa }); carimbo(px, X(40), 39 + bh, ex.corar ? ['PPPP', '.PP.'] : ['PPP.'], { P: rosa }) }
    const BOCA_PARADA = { natural: ['KK'], cheia: ['KK', 'LL'], fina: ['KKK'], pequena: ['K'], larga: ['KKKK'] };
    const bc = est.fala ? FALA[est.fala] : ex.boca === 'neutro' ? BOCA_PARADA[bocaDe(o)] : BOCA[ex.boca] || BOCA.neutro, w = bc[0].length;
    const batom = batomDe(o);
    carimbo(px, X(32 - Math.floor(w / 2)), 42 + bh, bc, { K: batom ? mistura(batom, [40, 10, 16], .3) : mistura(pele[3], [140, 40, 56], .4), L: batom || mistura(pele[2], [220, 110, 120], .45), R: [170, 58, 70], T: [228, 120, 130], W: [250, 246, 238] });
    if (o.pinta) carimbo(px, X(37), 43 + bh, ['P'], { P: mistura(pele[4], pele[2], .35) });
    if (o.cicatriz) carimbo(px, X(22), 25 + bh, ['C..', '.C.', '..C', '..C'], { C: mistura(pele[0], [255, 230, 220], .3) });
    acessoriosFrente(px, o, X, 30 + bh);
    if (batom && !est.fala && bocaDe(o) !== 'cheia' && (ex.boca === 'neutro' || ex.boca === 'pensa' || ex.boca === 'sorriso')) carimbo(px, X(31), 43 + bh + (ex.boca === 'sorriso' ? 1 : 0), ['BB'], { B: batom }); // o lábio de baixo pintado
    if (ex.lagrima && !pisca) carimbo(px, X(22), 38 + bh, ['B', 'B'], { B: AZUL });
    sinais(px, ex, sx, bh);
  }

  /* ---------- o retrato: busto de perto (80×80), com ombros, luz de vela à esquerda e olhos desenhados por medida */
  const RW = 80, RH = 80, RK = 1.3;
  const FORMA = { redondo: { w: 11, h: 12, inc: 0, iris: .42 }, amendoado: { w: 12, h: 10, inc: -1.4, iris: .4 }, caido: { w: 11, h: 11, inc: 1.6, iris: .42, palpebra: 2 }, felino: { w: 12, h: 10, inc: -2.6, iris: .34 } };
  function ponha(px, x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= RW || y >= RH) return; const k = (y * RW + x) * 4; px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = 255 }
  function olhoRetrato(px, cx, cy, s, f, ex, oc, pele, piscando, desvio) {
    const rx = f.w / 2, ry = f.h / 2, K = [26, 16, 28], S = [250, 246, 238];
    const fecha = piscando === 2 || piscando === true, meioF = piscando === 1 || ex.olho === 'meio';
    const desce = meioF ? Math.round(f.h * .36) + (f.palpebra || 0) : (f.palpebra || 0);
    const topo = x => cy - ry + desce + f.inc * ((x - cx) * -s) / rx + (ex.sob === 'raiva' ? ((x - cx) * s < 0 ? 0 : 1.4) : 0);
    const fundo = ex.olho === 'sorri' ? cy + ry * .45 : Infinity;
    if (fecha || ex.olho === 'feliz') {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x + .5 - cx) / rx; if (Math.abs(u) > 1) continue;
        const y = ex.olho === 'feliz' && !fecha ? cy + 1 - Math.sqrt(1 - u * u) * ry * .55 : cy + 2 + u * u * 1.5;
        ponha(px, x, y, K); ponha(px, x, y + 1, K);
      }
      return;
    }
    const sur = ex.olho === 'surpresa', irx = f.w * f.iris * (sur ? .72 : 1), iry = ry * (sur ? .62 : .92), icx = cx + s * .6 + desvio, icy = cy + (sur ? 0 : 1);
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
      const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry;
      if (!(u * u + v * v <= 1 && y + .5 >= topo(x + .5) && y + .5 < fundo)) continue;
      const iu = (x + .5 - icx) / irx, iv = (y + .5 - icy) / iry;
      let c = S;
      if (iu * iu + iv * iv <= 1) {
        c = iv < -.3 ? oc[0] : iv < .4 ? oc[1] : oc[2];            // faixa escura em cima, luz embaixo
        if (iu * iu + iv * iv > .8) c = oc[0];                       // aro da íris
        if (Math.abs(iu) < .26 && iv > -.6 && iv < .3) c = [20, 12, 18]; // pupila
      }
      if (y + .5 < topo(x + .5) + 2) c = mistura(c, pele[3], .5);   // sombra da pálpebra, 2 px
      ponha(px, x, y, c);
    }
    // brilhos: um de 2×2 em cima, um de 1 px embaixo
    const bx = Math.round(icx - irx * .4), byy = Math.round(icy - iry * .5);
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => ponha(px, bx + a, byy + b, BRANCO));
    ponha(px, Math.round(icx + irx * .4), Math.round(icy + iry * .5), BRANCO);
    // cílios: linha grossa na pálpebra, mais grossa no canto de fora, com "asa"
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const u = (x + .5 - cx) / rx; if (Math.abs(u) > 1.05) continue;
      const curva = cy - Math.sqrt(Math.max(0, 1 - u * u)) * ry, yt = Math.round(Math.max(curva, topo(x + .5)));
      const grosso = (x - cx) * s > 0 ? 3 : 2;
      for (let k = 1; k <= grosso; k++) ponha(px, x, yt - k + 1, K);
    }
    const xa = Math.round(cx + s * (rx + 1)), ya = Math.round(topo(cx + s * rx)); // a asa fica no canto de fora
    ponha(px, xa, ya, K); ponha(px, xa + s, ya + 1, K); ponha(px, xa, ya + 1, K);
    // pálpebra de baixo: no sorriso sobe e corta o olho; senão, só o canto de fora
    if (ex.olho === 'sorri') for (let x = Math.round(cx - rx * .9); x <= Math.round(cx + rx * .9); x++) { const u = (x + .5 - cx) / rx; ponha(px, x, Math.round(fundo - u * u * 1.4), pele[4]) }
    else for (let x = Math.round(cx - rx * .9); x <= Math.round(cx + rx * .9); x++) { if ((x - cx) * s < -1) continue; const u = (x + .5 - cx) / rx; ponha(px, x, Math.round(cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry), pele[3]) }
  }
  function rostoRetrato(px, o, est, bh, pele) {
    const ex = EXPR[est.expressao] || EXPR.neutro, oc = (OLHOS[o.corOlho] || OLHOS.castanho).map(rgb), f = FORMA[o.olho] || FORMA.redondo;
    const cab = CABELOS[o.sobrancelha || o.cabelo] || CABELOS.castanho, K = ex.sob === 'raiva' ? cab[4] : cab[3];
    const [ex0, ey] = T([24.4, 34.8]), [ex1] = T([39.6, 34.8]), y = ey + bh, desvio = (ex.olhar || 0) * 1.6;
    olhoRetrato(px, ex0, y, -1, f, ex, oc, pele, est.piscando, desvio); olhoRetrato(px, ex1, y, 1, f, ex, oc, pele, est.piscando, desvio);
    // sobrancelhas: arco de 2 px no tom mais escuro do cabelo, com a inclinação da expressão
    const inc = { raiva: 3, triste: -2.6 }[ex.sob] || 0;
    const base = y - f.h / 2 - 6 - (ex.sob === 'surpresa' ? 2 : 0) + (ex.sob === 'raiva' ? 3 : 0); // 3 px de pele entre sobrancelha e cílios
    [[ex0, -1], [ex1, 1]].forEach(([cx, s]) => {
      const sobe = ex.sob === 'pensa' && s > 0 ? 2 : 0;
      for (let x = Math.round(cx - 6); x <= Math.round(cx + 6); x++) {
        if (ex.sob === 'neutro' && (x - cx) * s < -4.5) continue; // pontas de dentro afastadas do nariz
        const u = (x + .5 - cx) / 6, yb = Math.round(base - sobe - (1 - u * u) * (ex.sob === 'neutro' ? .5 : 1.6) - inc * u * s);
        const grosso = ex.sob === 'neutro' ? (Math.abs(x - cx) < 3 ? 2 : 1) : (x - cx) * s < 2 ? 2 : 1; for (let k = 0; k < grosso; k++) ponha(px, x, yb + k, K);
      }
    });
    // nariz com sombra de 2 px, bochechas, boca
    const [nx, ny] = T([32.8, 39.6]); ponha(px, nx, ny + bh, pele[2]); ponha(px, nx, ny + 1 + bh, pele[3]); ponha(px, nx - 1, ny + 1 + bh, pele[2]); ponha(px, nx + 1, ny + bh, pele[2]);
    const rosa = mistura(pele[1], [232, 120, 132], ex.corar >= 1 ? .6 : ex.corar ? .45 : .28);
    [T([21.8, 40.6]), T([42.2, 40.6])].forEach(([cx, cy]) => { for (let x = cx - 3; x <= cx + 3; x++) { ponha(px, x, cy + bh, rosa); if (ex.corar && Math.round(x) % 2) ponha(px, x, cy + 1 + bh, rosa) }
      if (ex.corar === 2) for (let k = 0; k < 3; k++) { const hx = Math.round(cx) - 3 + k * 3; [[0, 0], [1, -1], [2, -2]].forEach(([a, b]) => ponha(px, hx + a, cy + 1 + b + bh, [215, 122, 122])) } });
    const FALA_R = { 1: ['.KKKKK.', '..KRK..'], 2: ['..KKK..', '.KRRRK.', '.KRTRK.', '..KKK..'] };
    const bc = est.fala ? FALA_R[est.fala] : { neutro: ['.KKKKK.'], sorriso: ['K.....K', '.K...K.', '..KKK..'], riso: ['KKKKKKK', 'KRRRRRK', '.KRTRK.', '..KKK..'], surpresa: ['.KKK.', 'KRRRK', 'KRRRK', '.KKK.'], triste: ['..KKK..', '.K...K.', 'K.....K'], raiva: ['KKKKKKK', 'KWWWWWK', 'KKKKKKK'], pensa: ['....KKK', '..KK...'], timido: ['.K...K.', '..KKK..'] }[ex.boca] || ['.KKKKK.'];
    const cores = { K: pele[4], R: [160, 52, 66], T: [226, 116, 128], W: [250, 246, 238] }, [mx, my] = T([32, 43.4]);
    bc.forEach((l, j) => [...l].forEach((ch, i) => cores[ch] && ponha(px, Math.round(mx) - (l.length >> 1) + i, my + j + bh, cores[ch])));
    if (ex.lagrima && !est.piscando) { const lx = ex0 - 4, ly = y + f.h / 2; [[0, 0], [0, 1], [-1, 2], [0, 2], [0, 3]].forEach(([a, b]) => ponha(px, lx + a, ly + b, AZUL)); ponha(px, lx, ly + 1, BRANCO) }
    if (ex.veia) { const [vx, vy] = T([47, 12]); VEIA.forEach((l, j) => [...l].forEach((ch, i) => ch === 'R' && ponha(px, vx + i, vy + j + bh, CARMIM))) }
    if (ex.gota) { const [gx, gy] = T([47.6, 22]); ['..B.', '.BBB', 'BWBB', 'BBBB', '.BB.'].forEach((l, j) => [...l].forEach((ch, i) => ch !== '.' && ponha(px, gx + i, gy + j + bh, ch === 'W' ? BRANCO : AZUL))) }
  }
  function retrato(o, est = {}) {
    const g = [W, H, TX, KX];
    W = RW; H = RH; KX = RK;
    TX = Object.assign(([x, y]) => [(x - 32) * RK + 40, (y - 28) * RK + 31], { inv: (x, y) => [(x - 40) / RK + 32, (y - 31) / RK + 28] });
    try { return frente(o, { ...est, andando: false }, true) } finally { [W, H, TX, KX] = g }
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
  window.BONECO = { W: 64, H: 96, RW, RH, PASSO, PE_L, PE_F, desenha, desenhaRetrato, quadro, PELES, CABELOS, OLHOS, ROUPAS, EXPR, CORTES, OLHO_FORMAS: Object.keys(OLHO), ROSTOS: Object.keys(QUEIXO), SOB_FORMAS, NARIZES, BOCAS, BATONS, batomDe, bocaDe, corSob };
})();
