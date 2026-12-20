/* DEVO v3 · o chibi em pixel (referências: Pinterest "chibi pixel art", em prova-sistema/refs-chibi).
   Cabeça enorme, corpo curto, olhos altos com brilho, contorno na cor do próprio material (sel-out).
   Desenhado em escala de mundo: 64×96, pés na linha 94, centro em x 32 (o mesmo encaixe do boneco antigo).
   Expõe a mesma interface que window.BONECO (boneco.js), para a Casa e o criador do espelho. */
(function () {
  const W = 64, H = 96, RW = 96, RH = 96;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const R = a => a.map(rgb); // rampa: [luz, base, sombra, fundo, contorno]

  const PELES = {
    porcelana: R(['#fff6f0', '#fbe3d6', '#efc2b2', '#d49a8a', '#9a5a52']),
    clara: R(['#fff1e4', '#f8d8bf', '#e8b496', '#c98b70', '#8e523f']),
    rosada: R(['#ffeee6', '#f6cfc0', '#e4a597', '#c27b72', '#874a48']),
    oliva: R(['#fbe7cc', '#e8c59c', '#cb9f72', '#a37754', '#6c4630']),
    dourada: R(['#f8d9b0', '#e0b282', '#c08c58', '#94663d', '#5e3b20']),
    morena: R(['#e4b48c', '#c48c5e', '#a06a42', '#784a2c', '#4a2a18']),
    escura: R(['#c4926a', '#9a6642', '#76482c', '#56321e', '#34190c']),
    retinta: R(['#a0725a', '#784e36', '#5a3624', '#3e2416', '#22110a'])
  };
  const CABELOS = {
    preto: R(['#6e7590', '#2c2f3e', '#1e2030', '#151622', '#0d0d16']),
    castanho_escuro: R(['#b08468', '#5e3e2e', '#442b21', '#2e1c16', '#1a0f0b']),
    castanho: R(['#d8a47a', '#8e5e42', '#6a422e', '#4a2c1f', '#2a160e']),
    ruivo: R(['#ffb884', '#cc5c32', '#9c4024', '#6e2c1a', '#3e140c']),
    cobre: R(['#fbd1a6', '#cf8856', '#a2603a', '#744228', '#421f10']),
    mel: R(['#fff0c4', '#e6be74', '#bf914e', '#8f6736', '#4e3418']),
    platinado: R(['#ffffff', '#efe4cc', '#c8b694', '#8f7d5e', '#4a3f30']),
    cinza: R(['#f0f0f4', '#a8a8b4', '#7e7d8a', '#5b5a68', '#2e2d38']),
    azul_noite: R(['#94aee0', '#3c5084', '#2a3a60', '#1b2642', '#0e1426']),
    carmim: R(['#ff8e9a', '#a8283c', '#7e1b2c', '#56121e', '#2e070e']),
    vinho: R(['#c27a84', '#702634', '#4e1a26', '#33111b', '#1c070d']),
    rosa_antigo: R(['#ffe6ea', '#e2a6ae', '#c07e88', '#955a64', '#4e2a32']),
    loiro: R(['#fff6c4', '#eccb64', '#c6a03e', '#937028', '#4a3410']),
    branco: R(['#ffffff', '#eae8f0', '#c8c5d2', '#9a97a8', '#4a4858']),
    musgo: R(['#b2c894', '#567242', '#3e5730', '#2a3d22', '#142010']),
    gelo: R(['#f2faff', '#b4d4ea', '#8aaecb', '#60809f', '#263a52']),
    acaju: R(['#e0866a', '#9a3c28', '#74291c', '#501a12', '#2c0c08'])
  };
  const OLHOS = {
    castanho: ['#2a160e', '#6e3c1f', '#c4864e'], mel: ['#3a220c', '#9e6620', '#f0c060'],
    verde: ['#0f2a1c', '#2f6c46', '#8ad49a'], azul: ['#0e1b38', '#2d5899', '#8cbcf0'],
    cinza: ['#1e2228', '#5d6672', '#bcc6d2'], preto: ['#0b0a10', '#2c2a36', '#6e6c82'],
    vermelho: ['#2a0a10', '#a01e32', '#f07080'], dourado: ['#2e2108', '#b08a30', '#ffe08a'],
    avela: ['#2a1c0c', '#7a5a24', '#ccb062'], jade: ['#0a2a26', '#1f7a6a', '#86e0c8'], safira: ['#0a1230', '#1e3c8c', '#76a0f0'], prata: ['#262a30', '#8a929c', '#eef2f8']
  };
  const BRANCA = R(['#ffffff', '#f7f8fc', '#dcdfe9', '#aeb3c4', '#5c6174']);
  const OURO = R(['#fff4cc', '#ecc874', '#bf9440', '#8e6a28', '#4e3812']);
  const VINHO = R(['#c2566a', '#7a1c30', '#5a1324', '#3e0c18', '#22050c']);
  const PRETO = R(['#5c6380', '#2b2e3e', '#1e202c', '#15161f', '#0a0a10']);
  const ROUPAS = {
    // o padrão é gótico: casaca preta, capinha vinho de borda dourada, jabô de renda e botões de ouro
    casaca: {
      nome: 'Casaca',
      tecido: PRETO, manga: R(['#646b88', '#313446', '#222432', '#181922', '#0a0a10']),
      camisa: BRANCA, detalhe: OURO, capa: VINHO,
      calca: R(['#555a70', '#2a2c3a', '#1e1f2a', '#15161e', '#0b0b11']), sapato: R(['#8a4250', '#3e1420', '#2c0e17', '#1e0910', '#120508']),
      laco: VINHO
    },
    vestido: {
      nome: 'Vestido gótico',
      tecido: R(['#5e6482', '#2a2d3d', '#1d1f2b', '#14151e', '#09090f']), manga: R(['#666c8a', '#303344', '#212331', '#171822', '#09090f']),
      camisa: BRANCA, detalhe: OURO, capa: VINHO,
      calca: R(['#4c4c60', '#26263a', '#1c1c2c', '#141420', '#0c0c16']), sapato: R(['#8a4250', '#3e1420', '#2c0e17', '#1e0910', '#120508']),
      laco: VINHO
    },
    colete: {
      nome: 'Colete',
      // colete vinho de botões de ouro sobre a camisa de mangas bufantes, com jabô (nada de uniforme de escola)
      tecido: R(['#a84458', '#6a1828', '#521220', '#3a0c16', '#20050b']), manga: BRANCA,
      camisa: BRANCA, detalhe: OURO,
      calca: PRETO, sapato: R(['#8a4250', '#3e1420', '#2c0e17', '#1e0910', '#120508']),
      laco: VINHO
    },
    jaqueta: {
      nome: 'Sobrecasaca',
      // a do Galo no retrato: preta de gola alta, aberta sobre a camisa vermelho-escura, com o broche de ouro no peito
      tecido: PRETO, manga: R(['#646b88', '#313446', '#222432', '#181922', '#0a0a10']),
      camisa: R(['#d0605c', '#962a2e', '#741e24', '#521419', '#2e0a0e']), detalhe: OURO,
      calca: R(['#555a70', '#2a2c3a', '#1e1f2a', '#15161e', '#0b0b11']), sapato: R(['#6a4a40', '#2e1c16', '#22140f', '#170d0a', '#0e0806']),
      laco: R(['#d0605c', '#962a2e', '#741e24', '#521419', '#2e0a0e'])
    },
    sobretudo: {
      nome: 'Sobretudo',
      tecido: R(['#6a7290', '#363b50', '#282c3d', '#1d202d', '#10121a']), manga: R(['#727a98', '#3c4157', '#2c3042', '#202331', '#10121a']),
      camisa: BRANCA, detalhe: R(['#fff4cc', '#ecc874', '#bf9440', '#8e6a28', '#4e3812']),
      calca: R(['#4a4a58', '#2a2a36', '#1e1e28', '#15151c', '#0c0c12']), sapato: R(['#6a524a', '#36281f', '#281d17', '#1b1410', '#100b08']),
      laco: R(['#ff8494', '#cc2a44', '#981c32', '#6e1224', '#480a18'])
    }
  };
  const SOB_FORMAS = ['natural', 'fina', 'grossa', 'reta', 'arqueada', 'curta'], NARIZES = ['pequeno'], BOCAS = ['natural', 'pequena', 'gato', 'larga'];
  const BATONS = { nenhum: null, rosa: [226, 112, 134], coral: [236, 124, 100], carmim: [190, 36, 60], vinho: [136, 30, 52] };
  const batomDe = o => BATONS[o.batom] || null;
  const bocaDe = o => BOCAS.includes(o.boca) ? o.boca : 'natural';
  const corSob = o => CABELOS[o.sobrancelhaCor] || CABELOS[o.cabelo] || CABELOS.castanho;
  const EXPR = {
    neutro: { olho: 'aberto', boca: null },
    sorriso: { olho: 'sorri', boca: 'sorriso', corar: 1 },
    riso: { olho: 'feliz', boca: 'riso', corar: 1 },
    surpresa: { olho: 'surpresa', boca: 'o' },
    triste: { olho: 'triste', boca: 'triste', lagrima: 1 },
    raiva: { olho: 'raiva', boca: 'raiva', veia: 1 },
    pensativo: { olho: 'aberto', boca: 'pensa', olhar: -1 },
    timido: { olho: 'aberto', boca: 'timido', corar: 2, olhar: 1 }
  };
  const ROSTOS = ['redondo', 'oval', 'fino', 'quadrado'];
  const OLHO_FORMAS = ['redondo', 'grande', 'amendoado', 'felino', 'sonolento'];

  /* ---------- a tela de trabalho: material, tom, camada e "decalque" (traço pintado em cima, sem contorno) ---------- */
  const PELE = 1, CAB = 2, CAB2 = 3, TEC = 4, MANGA = 5, CAMISA = 6, DET = 7, CALCA = 8, SAP = 9, LACO = 10,
    BRANCO = 11, IRIS = 12, CILIO = 13, BOCA = 14, ROSA = 15, BRILHO = 16, METAL = 17, SOB = 18, LAGRIMA = 19, VEIA = 20, PEROLA = 21, CAPA = 22;
  const Z = { TRAS: 1, PERNA: 2, SAP: 3, CORPO: 4, GOLA: 5, BRACO: 6, CAPA: 7, CRANIO: 8, ROSTO: 9, DECAL: 10, FRANJA: 11, FRENTE: 12 };
  let M, S, L, D, soVazio = false, OX = 0; // soVazio: o cabelo de trás só pinta onde ainda não há nada (nunca por cima do corpo); OX: desvio da cabeça no passo
  function novo() { M = new Uint8Array(W * H); S = new Uint8Array(W * H); L = new Uint8Array(W * H); D = new Uint8Array(W * H) }
  function p(x, y, m, s, z, d = 0) { x = Math.round(x + OX); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (soVazio && M[i]) return; M[i] = m; S[i] = s; L[i] = z; D[i] = d }
  const mat = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : M[y * W + x];
  const zDe = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : L[y * W + x];
  function tom(x, y, s) { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (M[i]) S[i] = s }
  function ell(cx, cy, rx, ry, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v <= 1) f(x, y, u, v)
    }
  }
  // uma mecha: do segmento de cima [xa, xb] na linha y0 até a ponta (xt, yt), com curva lateral
  function mecha(xa, xb, y0, xt, yt, curva, z, m = CAB, sh = 1, taper = .42) {
    const n = Math.max(1, yt - y0);
    for (let y = Math.round(y0); y <= Math.round(yt); y++) {
      // a mecha fica cheia até a metade e só então afina para a ponta
      const t = (y - y0) / n, k = Math.pow(Math.max(0, (t - taper) / (1 - taper)), 1.1), cv = curva * Math.sin(Math.PI * t);
      const a = xa + (xt - xa) * k + cv, b = xb + (xt - xb) * k + cv;
      const x0 = Math.round(Math.min(a, b)), x1 = Math.max(x0, Math.round(Math.max(a, b) - 1));
      for (let x = x0; x <= x1; x++) p(x, y, m, x === x1 && x1 > x0 + 1 && t > .38 ? 2 : (t > .9 && sh === 1 ? 2 : sh), z)
    }
  }
  const espelhaX = x => 63 - x;

  /* ---------- olhos (5×7, olho da esquerda da tela; o da direita é o espelho, com o brilho do mesmo lado) ---------- */
  // K cílio · A íris escura · B íris · C íris clara · W brilho · w branco · v branco na sombra
  // olhos de chibi: íris escura e alta com brilho em cima à esquerda; quase sem branco (como nas referências)
  // 6×9: cílio grosso em cima, brilho 2×2 no alto, um segundo brilho de 1 px embaixo do lado oposto, um branco no canto de fora
  const OLHO = {
    aberto: ['.KKKK.', 'KKAAKK', 'KAWWAA', 'wAWWBA', 'wABBBA', '.ABBBA', '.ABBWA', '.ACCCA', '..AA..'],
    grande: ['.KKKK.', 'KKAAKK', 'KAWWWA', 'wAWWBA', 'wAWBBA', 'wABBBA', '.ABBWA', '.ACCCA', '..AAA.'],
    amendoado: ['......', 'KKKKKK', 'KAWWAA', 'wAWWBA', 'wABBBA', '.ABBBA', '.ABBWA', '.ACCCA', '..AA..'], // o olho grande com a pálpebra de cima reta (olhar firme), os mesmos dois brilhos
    meio: ['.....', '.....', 'KKKKK', 'AWWAA', 'AWABA', 'ABBBA', 'ACCWA', '.ACA.'],
    fechado: ['......', '......', '......', '......', '......', 'KKKKKK', '.K..K.', '......', '......'],
    quase: ['......', '......', '......', '......', 'KKKKKK', 'wABBBA', '.ACCA.', '......', '......'],
    sorri: ['......', '......', '......', '......', '.KKKK.', 'K....K', '......', '......', '......'],
    feliz: ['......', '......', '......', '.KKKK.', 'KK..KK', 'K....K', '......', '......', '......'],
    // olho arregalado: o mesmo olho 6×9 e a mesma íris (4×6, dois brilhos); só aparece mais branco em volta
    surpresa: ['.KKKK.', 'KwwwwK', 'wAAAAw', 'wAWWBw', 'wAWBBw', 'wABBBw', 'wABBWw', 'wACCAw', '.vvvv.'],
    triste: ['......', '....KK', 'KKKKAA', 'AWWAAA', 'AWWBBA', 'ABBBBA', 'ABBBWA', '.ACCA.', '..AA..'],
    raiva: ['......', 'KK....', 'KAKK..', 'AWWAKK', 'AWWBBA', 'ABBBBA', 'ABBBWA', '.ACCA.', '..AA..']
  };
  function olhoGlifo(nome, forma) {
    let g = OLHO[nome] || OLHO.aberto;
    if (nome === 'aberto' && forma === 'grande') g = OLHO.grande;
    else if (nome === 'aberto' && forma === 'amendoado') g = OLHO.amendoado;
    else if (nome === 'aberto' && forma === 'sonolento') g = OLHO.meio;
    else if (nome === 'aberto' && forma === 'felino') g = ['K.....', '.KKKKK', 'AWWKBA', 'AWWKBA', 'wABKBA', '.ABKWA', '.ACKCA', '..AA..', '......'];
    return g
  }
  function olhoPinta(g, x0, y0, espelho, olhar, z) {
    const h = g.length, w = g[0].length, iris = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      // o espelho inverte o desenho, mas o brilho continua do lado da luz (em cima, à esquerda)
      let ch = g[j][espelho ? w - 1 - i : i];
      if (espelho && ch === 'W') ch = 'B'; if (espelho && g[j][i] === 'W' && 'AB'.includes(ch)) ch = 'W';
      const x = x0 + i, y = y0 + j;
      if (ch === '.') continue;
      if (ch === 'K') p(x, y, CILIO, 1, z, 1);
      else if (ch === 'w') p(x, y, BRANCO, 1, z, 1);
      else if (ch === 'v') p(x, y, BRANCO, 2, z, 1);
      else { p(x, y, BRANCO, 1, z, 1); iris.push([x, y, ch]) }
    }
    // a íris (e o brilho) andam juntos quando o olhar vai para o lado, sem sair do olho
    iris.forEach(([x, y, ch]) => { const xi = Math.max(x0, Math.min(x0 + w - 1, x + (ch === 'W' ? 0 : olhar))); p(ch === 'W' ? x + olhar : xi, y, ch === 'W' ? BRILHO : IRIS, ch === 'A' ? 2 : ch === 'B' ? 1 : 0, z, 1) });
  }
  const BOCA_G = {
    natural: ['MM'], pequena: ['M'], gato: ['M.M.M', '.M.M.'], larga: ['MMMM'],
    sorriso: ['M..M', '.MM.'], riso: ['MMMM', 'MTTM', '.MM.'], o: ['.MM.', 'MTTM', '.MM.'], triste: ['.MM.', 'M..M'],
    raiva: ['MMMM', 'MDDM', 'MMMM'], pensa: ['.MM'], timido: ['.M.M', 'M.M.'],
    fala1: ['.MM.', 'MTTM', '.MM.'], fala2: ['MMMM', 'MTTM', 'MTTM', '.MM.']
  };
  function bocaPinta(g, cx, y0, z) {
    const w = g[0].length, x0 = Math.round(cx - w / 2);
    g.forEach((l, j) => [...l].forEach((ch, i) => {
      if (ch === 'M') p(x0 + i, y0 + j, BOCA, 2, z, 1); else if (ch === 'T') p(x0 + i, y0 + j, BOCA, 1, z, 1); else if (ch === 'D') p(x0 + i, y0 + j, BRANCO, 1, z, 1)
    }))
  }

  /* ---------- cortes: franja (mechas da testa), mechas do lado, massa de trás e enfeites ---------- */
  // franja: [xa, xb, xt, yt, curva] saindo da linha 33 da cabeça; lados: idem saindo da 42
  const CORTES = {
    bagunca: {
      nome: 'Repicado', lado: 60, nuca: 63,
      franja: [[13, 21, 13, 49, -1], [18, 27, 22, 52, -1], [25, 32, 28, 49, 0], [30, 37, 33, 53, 0], [35, 42, 39, 50, 1], [40, 48, 45, 52, 1], [45, 52, 50, 48, 1]],
      topete: 1
    },
    curto: {
      nome: 'Liso curto', lado: 61, nuca: 64,
      franja: [[12, 20, 14, 50, 0], [18, 26, 22, 51, 0], [24, 32, 28, 50, 0], [31, 39, 35, 51, 0], [37, 45, 41, 50, 0], [43, 52, 49, 51, 0]]
    },
    chanel: {
      nome: 'Chanel', lado: 69, nuca: 67, chanel: 1,
      franja: [[12, 21, 16, 51, 0], [19, 28, 24, 51, 0], [26, 34, 30, 51, 0], [32, 40, 36, 51, 0], [38, 46, 42, 51, 0], [44, 52, 48, 51, 0]]
    },
    longo: {
      nome: 'Longo', lado: 74, nuca: 80, longo: 1,
      franja: [[12, 21, 16, 51, 0], [19, 28, 24, 51, 0], [26, 34, 30, 51, 0], [32, 40, 36, 51, 0], [38, 46, 42, 51, 0], [44, 52, 48, 51, 0]]
    },
    rabo: {
      nome: 'Rabo de cavalo', lado: 58, nuca: 62, rabo: 1,
      franja: [[12, 22, 12, 50, -1], [19, 29, 18, 52, -1], [27, 36, 26, 50, -1], [33, 43, 33, 49, -1], [40, 52, 42, 47, -1]]
    },
    tranca: {
      nome: 'Cachos góticos', lado: 60, nuca: 64, cachos: 1, laco: 1,
      franja: [[12, 21, 16, 51, 0], [19, 28, 24, 51, 0], [26, 34, 30, 51, 0], [32, 40, 36, 51, 0], [38, 46, 42, 51, 0], [44, 52, 48, 51, 0]]
    },
    espetado: {
      nome: 'Espetado', lado: 55, nuca: 61,
      franja: [[12, 22, 14, 46, -1], [19, 30, 22, 48, 0], [28, 39, 36, 55, 1], [37, 46, 42, 47, 1], [44, 52, 49, 46, 1]],
      espetos: [[17, 6, 12, 28], [24, 7, 19, 19], [31, 7, 30, 15], [39, 7, 42, 18], [46, 6, 51, 26]],
      espetosL: [[22, 7, 18, 22], [30, 7, 31, 15], [38, 7, 44, 18], [45, 7, 53, 25], [49, 5, 56, 35]]
    },
    coque: {
      nome: 'Coque', lado: 57, nuca: 60, coque: 1,
      franja: [[12, 21, 14, 49, -1], [19, 29, 22, 51, 0], [27, 37, 31, 48, 0], [35, 45, 40, 51, 1], [43, 52, 49, 49, 1]]
    }
  };
  const MECHAS = { nenhuma: 'Sem mechas', pontas: 'Pontas', mecha: 'Uma mecha', metade: 'Metade' };

  // o brilho do cabelo: um arco ("anel de anjo") quebrado pelas mechas
  function brilhoCab(cx, cy, rx, ry, x0, x1, hy) {
    for (let x = Math.max(x0, 15); x <= Math.min(x1, 46); x++) {
      if ((x - 15) % 6 === 5) continue; // a faixa quebra entre as mechas
      let y = 18; while (y < 50 + hy && M[y * W + x] !== CAB && M[y * W + x] !== CAB2) y++;
      if (y >= 50 + hy) continue;
      const u = (x + .5 - cx) / rx, d = 3 + Math.round(u * u * 2), g = Math.abs(u) < .55 ? 2 : 1;
      for (let k = 0; k < g; k++) { const i = (y + d + k) * W + x; if ((M[i] === CAB || M[i] === CAB2) && S[i] !== 2) S[i] = 0 }
    }
  }
  // cachos em espiral (Cachos góticos): faixas arredondadas que se alternam
  function cacho(cx, y0, y1, z, lado) {
    // cacho em espiral: voltas inclinadas, cada uma com luz em cima e sombra embaixo
    const n = y1 - y0;
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / n, r = (5.4 - 2.2 * t) * (t > .9 ? 1 - (t - .9) * 5 : 1);
      if (r < .6) { p(cx, y, CAB, 2, z); continue }
      const a = Math.round(cx - r), b = Math.round(cx + r - 1);
      for (let x = a; x <= b; x++) {
        const f = ((y - y0) + (x - cx) * .55 * lado + 60) % 6;
        const s = f < 1 ? 3 : f < 2 ? (x < cx + lado ? 0 : 1) : f > 4.4 ? 2 : (x > cx + 1 ? 2 : 1);
        p(x, y, CAB, s, z)
      }
    }
  }
  // espetos de cabelo para cima (base dentro do crânio, ponta para fora)
  function espetos(lista, hy, z) {
    lista.forEach(([xb, hw, xt, yt]) => {
      const y0 = 40 + hy, n = y0 - (yt + hy);
      for (let y = y0; y >= yt + hy; y--) {
        const t = (y0 - y) / n, k = Math.pow(Math.max(0, (t - .3) / .7), .9), a = xb - hw + (xt - (xb - hw)) * k, b = xb + hw + (xt - (xb + hw)) * k;
        for (let x = Math.round(Math.min(a, b)); x <= Math.round(Math.max(a, b)); x++) p(x, y, CAB, x >= Math.round(Math.max(a, b)) - 1 && t > .3 ? 2 : (x <= Math.round(Math.min(a, b)) && t > .4 ? 0 : 1), z)
      }
    })
  }
  // tira a franja que passaria do contorno do crânio (o topo fica redondo)
  function aparaFranja(cx, cy, rx, ry) {
    for (let y = 0; y < cy; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (L[i] !== Z.FRANJA) continue;
      const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v > 1) { M[i] = 0; L[i] = 0 }
    }
  }
  function lacoGrande(cx, y0, z) { // o laço da cabeça (Cachos góticos)
    const G = ['LL......LL', 'LLL....LLL', 'LLLL..LLLL', 'LLLLkkLLLL', 'LLLL..LLLL', 'LLL....LLL', '.L......L.'];
    G.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === 'L') p(cx - 5 + i, y0 + j, LACO, (i === 0 || i === 9) ? 2 : j < 2 ? 0 : 1, z); else if (ch === 'k') p(cx - 5 + i, y0 + j, LACO, 2, z) }))
  }

  /* ---------- rosto: largura por linha ---------- */
  function rostoLinhas(forma) {
    const cy = 55, ry = 14.6, rx = forma === 'fino' ? 16.2 : 17, out = {};
    for (let y = 41; y <= 69; y++) {
      const v = (y + .5 - cy) / ry; if (Math.abs(v) > 1) continue; let hw = rx * Math.sqrt(1 - v * v);
      if (y >= 63) { if (forma === 'fino') hw -= (y - 62) * .9; else if (forma === 'oval') hw -= (y - 62) * .45; else if (forma === 'quadrado') hw = Math.max(hw, 17 - (y - 63) * 1.3) }
      if (hw > 1) out[y] = Math.round(hw)
    }
    if (forma === 'oval' || forma === 'fino') out[70] = 3;
    return out
  }

  /* ---------- corpo: roupa por linha (meia-largura a partir do centro 32) ---------- */
  function corpoFrente(o, F, costas) {
    const r = o.roupa in ROUPAS ? o.roupa : 'casaca', by = F.by, q = F.q;
    const ladoL = F.pL, ladoR = F.pR; // altura que cada pé sobe
    // pernas e sapatos
    const meia = r === 'vestido';
    [[27, ladoL], [33, ladoR]].forEach(([x0, lift], k) => {
      const yTopo = (r === 'vestido' ? 84 : 78) + by, yFim = 89 - lift;
      for (let y = yTopo; y <= yFim; y++) for (let x = x0; x < x0 + 4; x++) p(x, y, CALCA, (k === 0 ? x === x0 + 3 : x === x0) ? 2 : 1, Z.PERNA);
      const bota = r === 'sobretudo', sy = 90 - lift, sx = x0 - 1;
      if (bota) for (let y = 86 + by; y < sy; y++) for (let x = x0; x < x0 + 4; x++) p(x, y, SAP, x === x0 + (k ? 0 : 3) ? 2 : 1, Z.SAP);
      for (let x = sx + 1; x < sx + 5; x++) p(x, sy, SAP, 1, Z.SAP);
      for (let y = sy + 1; y <= 94 - lift; y++) for (let x = sx; x < sx + 6; x++) p(x, y, SAP, costas ? 2 : (y === sy + 1 && x === sx + 1 ? 0 : 1), Z.SAP);
      if (meia && !costas) { p(sx + 2, sy, SAP, 2, Z.SAP); p(sx + 3, sy, SAP, 2, Z.SAP); p(sx + 2, sy + 1, DET, 1, Z.SAP); } // a fivela da boneca
    });
    // tronco
    const T = [];
    if (r === 'vestido') {
      const hw = { 69: 6, 70: 8, 71: 9, 72: 9, 73: 9, 74: 9, 75: 8, 76: 8 };
      for (let y = 69; y <= 76; y++) T.push([y, hw[y]]);
      const SINO = [10, 11, 12, 13, 13, 14, 14, 14, 14, 14, 14]; // a saia abre logo abaixo da cintura e cai reta (sino, não triângulo)
      for (let y = 77; y <= 87; y++) T.push([y, SINO[y - 77]]);
    } else if (r === 'sobretudo') {
      const hw = { 69: 7, 70: 9, 71: 10, 72: 10, 73: 10, 74: 10, 75: 10, 76: 10, 77: 10, 78: 10 };
      for (let y = 69; y <= 78; y++) T.push([y, hw[y]]);
      for (let y = 79; y <= 87; y++) T.push([y, 10 + Math.round((y - 78) * .3)]);
    } else {
      const hw = { 69: 7, 70: 9, 71: 10, 72: 10, 73: 10, 74: 10, 75: 10, 76: 9, 77: 9, 78: 9, 79: 9 };
      for (let y = 69; y <= 79; y++) T.push([y, hw[y]]);
      if (r === 'casaca') for (let y = 80; y <= 84; y++) T.push([y, 10]);
      if (r === 'jaqueta') for (let y = 80; y <= 84; y++) T.push([y, 10]);
      if (r === 'colete') { for (let y = 79; y <= 81; y++) for (let x = 23; x <= 40; x++) p(x, y + by, CALCA, x > 37 ? 2 : 1, Z.PERNA) }
    }
    T.forEach(([y, hw]) => {
      const yy = y + by;
      for (let x = 32 - hw; x <= 31 + hw; x++) {
        if ((r === 'casaca' || r === 'jaqueta') && y >= 80) { const gap = y - 79; if (x >= 32 - gap && x <= 31 + gap) continue } // a abertura da casaca
        let s = 1; if (x >= 30 + hw) s = 2; else if (x <= 33 - hw && y <= 73) s = 0;
        if (r === 'vestido' && y >= 77 && (x - 32 + 40) % 4 === 0 && y > 78) s = 2; // as pregas da saia
        if (r === 'vestido' && y >= 77 && y === 77) s = x > 36 ? 2 : 1;
        p(x, yy, TEC, s, Z.CORPO)
      }
    });
    if (r === 'vestido') for (let x = 32 - 14; x <= 31 + 14; x++) { const y = 87 + by; if (mat(x, y) === TEC) p(x, y, CAMISA, (x % 2) ? 1 : 2, Z.CORPO); if (x % 2 === 0 && mat(x, y - 1) === TEC) p(x, y - 1, CAMISA, 2, Z.CORPO) } // a renda da barra
    if (costas) {
      if (r === 'casaca') for (let y = 74; y <= 79; y++) p(32, y + by, TEC, 2, Z.CORPO);
      if (r === 'vestido') { [[30, 71], [33, 71], [31, 72], [32, 72]].forEach(([x, y]) => p(x, y + by, LACO, 1, Z.GOLA)); for (let y = 73; y <= 77; y++) p(31 + (y % 2), y + by, LACO, 2, Z.GOLA) } // o laço de trás
      if (r === 'sobretudo') for (let x = 23; x <= 40; x++) p(x, 78 + by, LACO, x > 37 ? 2 : 1, Z.GOLA);
      return
    }
    // gola, laço, botões
    if (r === 'casaca') {
      for (let x = 29; x <= 34; x++) p(x, 69 + by, CAMISA, x >= 32 ? 2 : 1, Z.GOLA); // o colarinho alto
      ['..CC..', '.CCcC.', 'CCccCC', '.CcCc.', 'CCcCCc', '.CccC.', 'CcCCcC', '.c..c.'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== '.') p(29 + i, 71 + j + by, CAMISA, ch === 'c' ? 2 : i < 3 ? 0 : 1, Z.GOLA) })); // o jabô de renda, em babados
      [[27, 78], [36, 78], [27, 80], [36, 80]].forEach(([x, y]) => p(x, y + by, DET, 0, Z.GOLA)); // botões de ouro
    } else if (r === 'vestido') {
      ['CCCCCCCCCCCC', 'CCCCC..CCCCC', '.CCC....CCC.'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch === 'C') p(26 + i, 69 + j + by, CAMISA, i > 8 ? 2 : 1, Z.GOLA) }));
      ['LL..LL', 'LLkkLL', 'L.LL.L', '..LL..'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== '.') p(29 + i, 70 + j + by, LACO, ch === 'k' ? 2 : 1, Z.GOLA) }));
      [[31, 74], [31, 76], [31, 78]].forEach(([x, y]) => { p(x, y + by, DET, 0, Z.GOLA); p(x + 1, y + by, DET, 2, Z.GOLA) }); // botões de ouro
    } else if (r === 'jaqueta') {
      // a camisa vermelho-escura aberta no peito (o colarinho por cima da gola), sem gravata
      [[69, 5], [70, 5], [71, 4], [72, 3], [73, 2]].forEach(([y, w]) => { for (let x = 32 - w; x <= 31 + w; x++) p(x, y + by, CAMISA, x >= 33 ? 2 : 1, Z.GOLA) });
      [[29, 69], [30, 69], [31, 69], [32, 69], [33, 69], [34, 69], [30, 70], [31, 70], [32, 70], [33, 70], [31, 71], [32, 71]].forEach(([x, y]) => p(x, y + by, PELE, y === 69 ? 2 : 1, Z.GOLA)); // o peito à mostra
      [[27, 69], [28, 70], [29, 71], [36, 69], [35, 70], [34, 71]].forEach(([x, y]) => p(x, y + by, CAMISA, 0, Z.GOLA)); // as pontas do colarinho
      [[25, 68], [26, 68], [26, 69], [25, 69], [38, 68], [37, 68], [37, 69], [38, 69]].forEach(([x, y]) => p(x, y + by, TEC, 0, Z.GOLA)); // a gola alta, em pé
      for (let y = 72; y <= 79; y++) { p(29 + (y > 73 ? 0 : 1), y + by, TEC, 3, Z.GOLA); p(34 - (y > 73 ? 0 : 1), y + by, TEC, 3, Z.GOLA) } // as bordas da sobrecasaca aberta
      p(26, 74 + by, DET, 0, Z.GOLA); p(27, 74 + by, DET, 1, Z.GOLA); p(26, 75 + by, DET, 2, Z.GOLA); p(27, 75 + by, DET, 3, Z.GOLA); // o broche de ouro
      [[36, 77], [36, 79]].forEach(([x, y]) => p(x, y + by, DET, 1, Z.GOLA));
    } else if (r === 'colete') {
      [[69, 4], [70, 4], [71, 3], [72, 3], [73, 2], [74, 2], [75, 1]].forEach(([y, w]) => { for (let x = 32 - w; x <= 31 + w; x++) p(x, y + by, CAMISA, x >= 32 ? 2 : 1, Z.GOLA) });
      ['.CC.', 'CcCC', 'CCcC', '.CcC', 'CCcC', '.cC.'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== '.') p(30 + i, 70 + j + by, CAMISA, ch === 'c' ? 2 : i < 2 ? 0 : 1, Z.GOLA) })); // o jabô
      [[29, 76], [29, 78], [34, 76], [34, 78]].forEach(([x, y]) => p(x, y + by, DET, 0, Z.GOLA)); // botões de ouro
      for (let y = 75; y <= 78; y++) { p(31, y + by, TEC, 3, Z.GOLA); p(32, y + by, TEC, 3, Z.GOLA) } // a abotoadura do colete
    } else {
      [[69, 6], [70, 5], [71, 3]].forEach(([y, w]) => { for (let x = 32 - w; x <= 31 + w; x++) if (Math.abs(x - 31.5) > 1.5) p(x, y + by, TEC, 0, Z.GOLA) });
      [[29, 73], [34, 73], [29, 76], [34, 76]].forEach(([x, y]) => p(x, y + by, DET, 1, Z.GOLA));
      for (let x = 23; x <= 40; x++) p(x, 79 + by, LACO, x > 37 ? 2 : 1, Z.GOLA);
      p(31, 79 + by, DET, 0, Z.GOLA); p(32, 79 + by, DET, 1, Z.GOLA);
    }
  }
  function bracosFrente(o, F, costas) {
    const r = o.roupa in ROUPAS ? o.roupa : 'casaca', by = F.by, temCapa = r === 'casaca' || r === 'vestido';
    [[0, F.aL], [1, F.aR]].forEach(([k, dy]) => {
      const x0 = k ? 41 : 19, mx = k ? 1 : -1;
      for (let y = 70; y <= 78; y++) {
        const yy = y + by + dy, xa = x0 + (y < 72 ? (k ? -1 : 1) : 0);
        if (temCapa && yy < 74 + by) continue;
        for (let x = xa; x < xa + 4; x++) {
          const cuff = y === 78 && r !== 'colete';
          p(x, yy, cuff ? CAMISA : MANGA, (x === (k ? xa + 3 : xa)) ? (costas ? 1 : (k ? 2 : 0)) : (x === (k ? xa : xa + 3) ? 2 : 1), Z.BRACO)
        }
      }
      // a mão
      const hy = 79 + by + dy;
      ['.PP.', 'PPPP', '.PP.'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch === 'P') p(x0 + i, hy + j, PELE, (k ? i === 3 : i === 0) && j === 1 ? 2 : 1, Z.BRACO) }));
      void mx
    });
    if (temCapa) capinha(by, costas);
  }
  // a capinha curta nos ombros: vinho, ombros redondos, cai mais sobre os braços; barra de ouro e festonado embaixo;
  // de frente abre sobre o jabô e fecha num broche de ouro com pedra vinho
  function capinha(by, costas) {
    for (let x = 17; x <= 46; x++) {
      const dx = Math.abs(x - 31.5), top = 70 + (dx > 9.5) + (dx > 11.5) + (dx > 13), bot = 76 + (dx > 7.5) + (dx > 11.5);
      for (let y = top; y <= bot; y++) {
        const yy = y + by, abre = !costas && y >= 71 && dx < .5 + (y - 70) * .75;
        if (abre) continue;
        if (y === bot) { if ((x + 63) % 3) p(x, yy, CAPA, 2, Z.CAPA); continue } // o festonado (vira o contorno)
        if (y === bot - 1) { p(x, yy, DET, x < 20 ? 0 : x > 43 ? 2 : (x % 3 === 0 ? 0 : 1), Z.CAPA); continue } // a barra de ouro
        const beira = !costas && y >= 71 && dx < 1.5 + (y - 70) * .75; // a espessura do pano na abertura
        let s = 1;
        if (x <= 18 || (y === top && x < 38)) s = 0; else if (x >= 45 || beira) s = 2;
        else if ((x === 24 || x === 39) && y >= top + 2) s = 2; else if ((x === 21 || x === 42) && y >= top + 3) s = 2;
        else if (costas && (x === 31 || x === 32) && y >= 72) s = 2;
        p(x, yy, CAPA, s, Z.CAPA)
      }
    }
    if (!costas) { p(31, 70 + by, DET, 0, Z.CAPA); p(32, 70 + by, DET, 1, Z.CAPA); p(31, 71 + by, LACO, 0, Z.CAPA); p(32, 71 + by, LACO, 2, Z.CAPA) }
  }
  /* ---------- cabeça de frente ---------- */
  function cabecaFrente(o, est, F) {
    const hy = F.hy, C = CORTES[o.corte] || CORTES.bagunca, semCab = o.semCabelo, semFranja = o.semFranja || semCab;
    const ex = EXPR[est.expressao] || EXPR.neutro;
    // massa de trás (atrás do corpo)
    if (!semCab) {
      soVazio = true;
      if (C.longo) for (let y = 50; y <= C.nuca; y++) { const t = (y - 50) / (C.nuca - 50), hw = 21.5 - t * 3.5 - (y > C.nuca - 3 ? (y - C.nuca + 3) * 1.5 : 0); for (let x = Math.round(32 - hw); x <= Math.round(31 + hw); x++) { if (y > 68 && x >= 28 && x <= 35) continue; p(x, y + hy, CAB, x < 16 || x > 47 ? 2 : (x + y) % 5 === 0 ? 2 : 3, Z.TRAS) } }
      if (C.chanel) for (let y = 52; y <= 68; y++) for (let x = 12; x <= 51; x++) p(x, y + hy, CAB, 2, Z.TRAS);
      if (C.rabo) mecha(40, 53, 36 + hy, 57, 78 + hy, 4, Z.TRAS, CAB, 2, .25);
      soVazio = false;
      if (C.coque) ell(32, 28 + hy, 7, 5.5, (x, y, u, v) => p(x, y, CAB, v < -.3 && u < .2 ? 0 : u > .4 ? 2 : 1, Z.CRANIO));
    }
    // crânio
    ell(32, 47 + hy, 20.6, 19, (x, y, u, v) => p(x, y, CAB, u * .75 + v * .55 > .62 ? 2 : 1, Z.CRANIO));
    if (semCab) ell(32, 47 + hy, 18, 16.6, (x, y) => { if (y < 46 + hy) p(x, y, CAB, 1, Z.CRANIO) });
    // rosto
    const RL = rostoLinhas(o.rosto);
    for (const y in RL) { const hw = RL[y], yy = +y + hy; for (let x = 32 - hw; x <= 31 + hw; x++) p(x, yy, PELE, x >= 29 + hw && +y > 57 ? 2 : 1, Z.ROSTO) }
    // marcas
    if (o.olheiras) for (const x of [21, 22, 23, 24, 25, 38, 39, 40, 41, 42]) p(x, 59 + hy, PELE, 2, Z.DECAL, 1);
    if (o.sardas) [[18, 60], [20, 61], [22, 60], [45, 60], [43, 61], [41, 60]].forEach(([x, y]) => p(x, y + hy, PELE, 3, Z.DECAL, 1));
    if (o.pinta) p(41, 63 + hy, CILIO, 2, Z.DECAL, 1);
    if (o.cicatriz) [[44, 56], [45, 57], [43, 57], [44, 58], [45, 59]].forEach(([x, y]) => p(x, y + hy, PELE, 3, Z.DECAL, 1));
    // bochechas
    const cor = ex.corar || 0, bl = cor >= 2 ? 3 : 2;
    for (let j = 0; j < bl; j++) for (const x0 of [18, 42]) for (let i = 0; i < 4; i++) { if ((i + j) % 2 && cor < 2 && j) continue; p(x0 + i, 60 + j + hy, ROSA, cor >= 2 && (i + j) % 3 === 0 ? 0 : 1, Z.DECAL, 1) }
    // sobrancelhas (ficam debaixo da franja na maioria dos cortes)
    sobrancelhas(o, est, hy, ex);
    // olhos
    const pis = est.piscando || 0;
    let nome = ex.olho; if (pis === 1 && !/sorri|feliz/.test(nome)) nome = 'quase'; if (pis === 2 && !/sorri|feliz/.test(nome)) nome = 'fechado';
    const g = olhoGlifo(nome, o.olho), gw = g[0].length, ox = gw === 6 ? 20 : 21, oy = 51 + hy, olhar = ex.olhar || 0;
    olhoPinta(g, ox, oy, false, olhar, Z.DECAL); olhoPinta(g, 38, oy, true, olhar, Z.DECAL);
    const ce = ox - 1, cd = 38 + gw; // o risquinho do cílio, para fora de cada olho
    if (/aberto|surpresa|triste|raiva/.test(nome)) { p(ce, oy + 1, CILIO, 1, Z.DECAL, 1); p(cd, oy + 1, CILIO, 1, Z.DECAL, 1); if (o.cilios === 'longos') { p(ce - 1, oy, CILIO, 1, Z.DECAL, 1); p(cd + 1, oy, CILIO, 1, Z.DECAL, 1); p(ce, oy + 3, CILIO, 2, Z.DECAL, 1); p(cd, oy + 3, CILIO, 2, Z.DECAL, 1) } }
    if (ex.lagrima) { p(21, 60 + hy, LAGRIMA, 0, Z.DECAL, 1); p(21, 61 + hy, LAGRIMA, 1, Z.DECAL, 1); p(21, 62 + hy, LAGRIMA, 1, Z.DECAL, 1) }
    // boca
    const fala = est.fala || 0;
    const bg = fala === 1 ? BOCA_G.fala1 : fala === 2 ? BOCA_G.fala2 : ex.boca ? BOCA_G[ex.boca] : BOCA_G[bocaDe(o)];
    bocaPinta(bg, ex.boca === 'pensa' ? 33 : 32, 63 + hy - (bg.length > 2 ? 1 : 0), Z.DECAL);
    if (semCab) return;
    // franja e mechas do lado
    if (C.espetos) espetos(C.espetos, hy, Z.CRANIO);
    // a franja para logo acima dos olhos (só a mecha longa do Espetado cruza um olho)
    if (!semFranja) C.franja.forEach(([a, b, xt, yt, cv]) => mecha(a, b, 33 + hy, xt, (yt > 52 ? yt : Math.min(yt - 1, 50)) + hy, cv, Z.FRANJA, CAB, 1, .66));
    else for (let x = 14; x <= 49; x++) for (let y = 33 + hy; y <= 41 + hy; y++) if (mat(x, y) === CAB) p(x, y, CAB, 1, Z.FRANJA);
    aparaFranja(32, 47 + hy, 21.4, 19.8);
    if (C.chanel) { mecha(10, 18, 40 + hy, 15, C.lado + hy, -1, Z.FRANJA); mecha(45, 53, 40 + hy, 48, C.lado + hy, 1, Z.FRANJA) }
    else if (C.longo) { mecha(11, 17, 42 + hy, 14, C.lado + hy, 0, Z.FRANJA); mecha(46, 52, 42 + hy, 49, C.lado + hy, 0, Z.FRANJA) }
    else { mecha(11, 17, 42 + hy, 14, C.lado + hy, -1, Z.FRANJA); mecha(46, 52, 42 + hy, 49, C.lado + hy, 1, Z.FRANJA) }
    if (C.pontas) C.pontas.forEach(([a, b, y0, xt, yt]) => mecha(a, b, y0 + hy, xt, yt + hy, 0, Z.FRANJA));
    if (C.topete) { [[33, 27], [34, 26], [35, 26], [36, 27], [36, 28], [32, 28]].forEach(([x, y]) => p(x, y + hy, CAB, 1, Z.FRANJA)) }
    if (C.rabo) { for (let y = 34; y <= 37; y++) for (let x = 45; x <= 47; x++) p(x, y + hy, LACO, y === 34 ? 0 : 1, Z.FRANJA) }
    if (C.cachos) { cacho(10, 48 + hy, 84 + hy, Z.FRENTE, 1); cacho(53, 48 + hy, 84 + hy, Z.FRENTE, -1); lacoGrande(32, 25 + hy, Z.FRENTE) }
    brilhoCab(29, 41 + hy, 17, 12, 12, 52, hy);
    acessorios(o, hy, 'frente');
  }
  function sobrancelhas(o, est, hy, ex) {
    const f = o.sobrancelha || 'natural', y = 49 + hy + (ex.olho === 'surpresa' ? -1 : 0);
    const Fm = { natural: [[21, 0], [22, 0], [23, 0], [24, 0]], fina: [[22, 0], [23, 0], [24, 0]], grossa: [[21, 0], [22, 0], [23, 0], [24, 0], [22, 1], [23, 1], [24, 1]],
      reta: [[21, 0], [22, 0], [23, 0], [24, 0], [25, 0]], arqueada: [[21, 1], [22, 0], [23, 0], [24, 1]], curta: [[23, 0], [24, 0]] }[f] || [];
    Fm.forEach(([x, dy]) => { let yy = y + dy; if (ex.olho === 'raiva') yy += x >= 23 ? 1 : 0; if (ex.olho === 'triste') yy -= x >= 23 ? 1 : 0; p(x, yy, SOB, 3, Z.DECAL, 1); p(63 - x, yy, SOB, 3, Z.DECAL, 1) })
  }
  function acessorios(o, hy, vista) {
    if (vista === 'frente') {
      if (o.oculos === 'redondos' || o.oculos === 'monoculo') {
        const aros = o.oculos === 'redondos' ? [23, 40] : [40];
        aros.forEach(cx => { for (let a = 0; a < 28; a++) { const t = a / 28 * Math.PI * 2, x = Math.round(cx + Math.cos(t) * 4.2 - .5), y = Math.round(55 + hy + Math.sin(t) * 4.6 - .5); if (mat(x, y) !== IRIS && mat(x, y) !== BRILHO) p(x, y, METAL, Math.sin(t) < -.3 ? 0 : 2, Z.FRENTE, 1) } });
        if (o.oculos === 'redondos') { p(31, 54 + hy, METAL, 1, Z.FRENTE, 1); p(32, 54 + hy, METAL, 1, Z.FRENTE, 1) }
        else for (let k = 0; k < 6; k++) p(45 + (k > 2 ? 1 : 0), 59 + hy + k, METAL, k % 2 ? 2 : 1, Z.FRENTE, 1);
      }
      if (o.brincos === 'perola') { p(15, 63 + hy, PEROLA, 0, Z.FRENTE); p(48, 63 + hy, PEROLA, 0, Z.FRENTE) }
      if (o.brincos === 'argola') [[14, 63], [15, 64], [14, 65], [49, 63], [48, 64], [49, 65]].forEach(([x, y]) => p(x, y + hy, METAL, 1, Z.FRENTE));
    }
  }

  /* ---------- cabeça de lado (olhando para a esquerda) ---------- */
  function cabecaLado(o, est, F) {
    const hy = F.hy, C = CORTES[o.corte] || CORTES.bagunca, ex = EXPR[est.expressao] || EXPR.neutro, semCab = o.semCabelo;
    const v = est.vento || 0;
    if (!semCab) {
      soVazio = true;
      if (C.longo) for (let y = 46; y <= C.nuca; y++) { const t = (y - 46) / (C.nuca - 46), x0 = Math.round(36 + t * 3 + v), x1 = Math.round(52 - t * 6 + v * (1 + t)); for (let x = x0; x <= x1; x++) p(x, y + hy, CAB, x > x1 - 2 ? 3 : 2, Z.TRAS) }
      soVazio = false;
      if (C.coque) ell(46, 32 + hy, 6.5, 6, (x, y, u, vv) => p(x, y, CAB, vv < -.3 && u < .2 ? 0 : u > .4 ? 2 : 1, Z.CRANIO));
    }
    ell(33, 47 + hy, 19.5, 19, (x, y, u, vv) => p(x, y, CAB, u * .75 + vv * .55 > .58 ? 2 : 1, Z.CRANIO));
    // rosto de perfil: a bochecha para a esquerda; a nuca fica no cabelo
    for (let y = 42; y <= 69; y++) { const vv = (y + .5 - 55) / 14.6; if (Math.abs(vv) > 1) continue; const hw = 15.4 * Math.sqrt(1 - vv * vv) - (y >= 64 ? (y - 63) * .7 : 0); const x0 = Math.round(29 - hw), x1 = Math.min(39, Math.round(29 + hw)); for (let x = x0; x <= x1; x++) p(x, y + hy, PELE, x > 34 && y > 58 ? 2 : 1, Z.ROSTO) }
    p(13, 58 + hy, PELE, 1, Z.ROSTO); p(13, 59 + hy, PELE, 2, Z.ROSTO); // o narizinho de perfil
    // traços
    const cor = ex.corar || 0;
    for (let i = 0; i < 4; i++) for (let j = 0; j < (cor >= 2 ? 3 : 2); j++) if (!((i + j) % 2 && cor < 2 && j)) p(20 + i, 60 + j + hy, ROSA, 1, Z.DECAL, 1);
    const pis = est.piscando || 0;
    let nome = ex.olho; if (pis === 1 && !/sorri|feliz/.test(nome)) nome = 'quase'; if (pis === 2 && !/sorri|feliz/.test(nome)) nome = 'fechado';
    const g = olhoGlifo(nome, o.olho).map(l => l.slice(1)), oy = 51 + hy;
    olhoPinta(g, 16, oy, false, Math.min(0, ex.olhar || 0), Z.DECAL);
    if (/aberto|surpresa|triste|raiva/.test(nome)) p(16 + g[0].length, oy + 1, CILIO, 1, Z.DECAL, 1);
    const fala = est.fala || 0, bg = fala ? ['M', 'T'].slice(0, fala + 0) : ex.boca === 'riso' || ex.boca === 'o' ? ['MM', 'TM'] : ex.boca === 'sorriso' ? ['M.', '.M'] : ['MM'];
    bg.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === 'M') p(16 + i, 63 + j + hy, BOCA, 2, Z.DECAL, 1); else if (ch === 'T') p(16 + i, 63 + j + hy, BOCA, 1, Z.DECAL, 1) }));
    if (ex.lagrima) { p(18, 60 + hy, LAGRIMA, 0, Z.DECAL, 1); p(18, 61 + hy, LAGRIMA, 1, Z.DECAL, 1) }
    if (semCab) return;
    // franja de perfil e cabelo de trás da orelha
    const fr = C.rabo ? [[14, 24, 11, 50, -1], [20, 31, 17, 52, -1]] : [[13, 22, 13, 50 + (C.longo || C.chanel || C.cachos ? 1 : 0), -1], [19, 29, 19, 52, -1], [26, 35, 26, 50, -1]];
    if (C.espetosL) espetos(C.espetosL, hy, Z.CRANIO);
    fr.forEach(([a, b, xt, yt, cv]) => mecha(a, b, 33 + hy, xt, Math.min(yt - 1, 50) + hy, cv, Z.FRANJA, CAB, 1, .62));
    aparaFranja(33 + OX, 47 + hy, 20.3, 19.8);
    const ladoY = C.chanel ? 69 : C.longo ? 74 : C.lado;
    mecha(34, 44, 40 + hy, 37 + Math.round(v), ladoY + hy, -1, Z.FRANJA);
    mecha(40, 52, 40 + hy, 47 + Math.round(v), (C.chanel ? 68 : C.longo ? 70 : C.nuca) + hy, 1, Z.FRANJA);
    if (C.cachos) { soVazio = true; cacho(45, 48 + hy, 84 + hy, Z.TRAS, 1); soVazio = false; lacoGrande(32, 25 + hy, Z.FRENTE) } // a trança cai atrás da orelha (só onde está vazio: atrás do rosto e do corpo)
    if (C.topete) [[30, 27], [31, 26], [32, 26], [33, 27], [29, 28]].forEach(([x, y]) => p(x, y + hy, CAB, 1, Z.FRANJA));
    if (C.rabo) { mecha(46, 55, 37 + hy, 58 + Math.round(v * 2), 76 + hy, 3, Z.FRENTE, CAB, 1, .3); for (let y = 35; y <= 39; y++) for (let x = 47; x <= 50; x++) p(x, y + hy, LACO, y === 35 ? 0 : x === 50 ? 2 : 1, Z.FRENTE) }
    brilhoCab(30, 41 + hy, 16, 12, 12, 52, hy);
    if (o.oculos === 'redondos' || o.oculos === 'monoculo') { for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2, x = Math.round(18 + Math.cos(t) * 3.4 - .5), y = Math.round(55 + hy + Math.sin(t) * 4.4 - .5); if (mat(x, y) !== IRIS && mat(x, y) !== BRILHO) p(x, y, METAL, Math.sin(t) < -.3 ? 0 : 2, Z.FRENTE, 1) } for (let x = 22; x <= 34; x++) p(x, 54 + hy, METAL, 2, Z.FRENTE, 1) }
    if (o.brincos === 'perola') p(36, 62 + hy, PEROLA, 0, Z.FRENTE); if (o.brincos === 'argola') [[36, 62], [35, 63], [36, 64]].forEach(([x, y]) => p(x, y + hy, METAL, 1, Z.FRENTE));
  }
  /* ---------- corpo de lado ---------- */
  // o passo de lado: [x do pé, quanto sobe] para o pé A; o pé B vai meio ciclo atrás
  const PASSO_L = [[-5, 0], [-2, 0], [1, 0], [3, 0], [0, 2], [-4, 1]]; // apoio de -5 a +3, o balanço no ar
  function corpoLado(o, est, F) {
    const r = o.roupa in ROUPAS ? o.roupa : 'casaca', by = F.by, q = F.q, anda = F.anda;
    let pes = anda ? [PASSO_L[q], PASSO_L[(q + 3) % 6]] : [[F.pf ? -1 : 0, 0], [F.pf ? 1 : 0, 0]];
    // sem "X": a perna de trás fica sempre atrás do quadril (só sobe e desce) e o pé da frente não passa de +3
    pes = [[Math.min(3, pes[0][0]), pes[0][1]], [Math.max(0, pes[1][0]), pes[1][1]]];
    // perna de trás (B) mais escura, perna da frente (A)
    [[1, Z.PERNA - 1], [0, Z.PERNA]].forEach(([k, z]) => {
      const [fx, lift] = pes[k], quadril = 31 + (k ? 2 : 0), yTopo = (r === 'vestido' ? 84 : 78) + by, yFim = 89 - lift;
      for (let y = yTopo; y <= yFim; y++) { const t = (y - yTopo) / Math.max(1, yFim - yTopo), x0 = Math.round(quadril - 2 + fx * t); for (let x = x0; x < x0 + 4; x++) { const cruza = !k && (x === x0 || x === x0 + 3) && mat(x, y) === CALCA; p(x, y, CALCA, k ? (x === x0 || x === x0 + 3 ? 4 : 3) : cruza ? 4 : (x === x0 + 3 ? 2 : 1), z) } }
      const sx = Math.round(quadril - 2 + fx), sy = 90 - lift;
      if (r === 'sobretudo') for (let y = 86 + by; y < sy; y++) for (let x = sx; x < sx + 4; x++) p(x, y, SAP, k ? 3 : 1, z + 1);
      for (let x = sx; x < sx + 4; x++) p(x, sy, SAP, k ? 3 : 1, z + 1);
      for (let y = sy + 1; y <= 94 - lift; y++) for (let x = sx - 2; x < sx + 4; x++) p(x, y, SAP, k ? 3 : (y === sy + 1 && x === sx - 1 ? 0 : 1), z + 1)
    });
    // tronco de perfil: 18 px de largura (de 23 a 40), para a cabeça grande não virar pirulito
    const T = [];
    if (r === 'vestido') { for (let y = 69; y <= 76; y++) T.push([y, y < 71 ? 24 : 23, 40]); const SINO = [1, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4]; for (let y = 77; y <= 87; y++) { const k = SINO[y - 77]; T.push([y, 23 - k, 40 + k]) } }
    else if (r === 'sobretudo') { for (let y = 69; y <= 78; y++) T.push([y, y < 71 ? 24 : 23, 40]); for (let y = 79; y <= 87; y++) T.push([y, 23 - Math.round((y - 78) * .2), 41 + Math.round((y - 78) * .4)]) }
    else { for (let y = 69; y <= 79; y++) T.push([y, y < 71 ? 24 : 23, 40]); if (r === 'casaca') for (let y = 80; y <= 85; y++) T.push([y, 32 + (y > 82 ? 1 : 0), 41]); /* a cauda da casaca cai reta, atrás */ if (r === 'jaqueta') for (let y = 80; y <= 84; y++) T.push([y, 25 + (y - 80) * 2, 41]) /* a sobrecasaca abre na frente e desce atrás */ }
    T.forEach(([y, a, b]) => { for (let x = a; x <= b; x++) p(x, y + by, TEC, x >= b - 1 ? 2 : x <= a && y < 74 ? 0 : (r === 'vestido' && y > 78 && (x + 40) % 4 === 0 ? 2 : 1), Z.CORPO) });
    // o pescoço na sombra, logo abaixo do queixo (2 px)
    for (let y = 69; y <= 71; y++) for (let x = 27; x <= 32; x++) p(x, y + by, PELE, y === 69 ? 3 : x > 30 ? 3 : 2, Z.GOLA);
    if (r === 'colete') for (let y = 79; y <= 81; y++) for (let x = 24; x <= 39; x++) p(x, y + by, CALCA, x > 36 ? 2 : 1, Z.PERNA);
    if (r === 'vestido') { for (let x = 16; x <= 47; x++) { const y = 87 + by; if (mat(x, y) === TEC) p(x, y, CAMISA, x % 2 ? 1 : 2, Z.CORPO) } for (let y = 70; y <= 72; y++) for (let x = 23; x <= 27; x++) if (mat(x, y + by) === TEC || x < 25) p(x, y + by, CAMISA, x === 23 ? 2 : 1, Z.GOLA); p(23, 73 + by, LACO, 1, Z.GOLA); p(24, 73 + by, LACO, 1, Z.GOLA); p(23, 74 + by, LACO, 2, Z.GOLA); [75, 77].forEach(y => p(25, y + by, DET, 0, Z.GOLA)) }
    else if (r === 'casaca') { p(25, 69 + by, CAMISA, 1, Z.GOLA); p(26, 69 + by, CAMISA, 1, Z.GOLA); ['.CC', 'CcC', 'cCC', 'CcC', '.Cc'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== '.') p(25 + i, 70 + j + by, CAMISA, ch === 'c' ? 2 : 1, Z.GOLA) })); [[25, 77], [25, 79]].forEach(([x, y]) => p(x, y + by, DET, 0, Z.GOLA)) } // o jabô de renda, dentro da linha do peito
    else if (r === 'colete') { ['.CC', 'CcC', 'cCC', '.Cc'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== '.') p(25 + i, 70 + j + by, CAMISA, ch === 'c' ? 2 : 1, Z.GOLA) })); [75, 77].forEach(y => p(25, y + by, DET, 0, Z.GOLA)) }
    else if (r === 'jaqueta') { for (let y = 70; y <= 74; y++) p(24 + (y > 71 ? 1 : 0), y + by, CAMISA, 1, Z.GOLA); for (let y = 67; y <= 70; y++) p(33 + (y < 69 ? 1 : 0), y + by, TEC, 0, Z.GOLA); p(25, 76 + by, DET, 0, Z.GOLA) } // a gola alta em pé atrás do pescoço e o broche
    else { for (let y = 69; y <= 71; y++) for (let x = 23; x <= 26; x++) p(x, y + by, TEC, 0, Z.GOLA); for (let x = 24; x <= 40; x++) p(x, 79 + by, LACO, x > 37 ? 2 : 1, Z.GOLA) }
    // o braço de perto balança ao contrário da perna de perto
    const bal = anda ? [3, 1, -1, -3, -1, 1][q] : 0, capa = r === 'casaca' || r === 'vestido';
    for (let y = 70; y <= 78; y++) { if (capa && y < 74) continue; const t = (y - 70) / 8, x0 = Math.round(30 + bal * t); for (let x = x0; x < x0 + 4; x++) p(x, y + by, y === 78 ? (capa ? DET : r === 'colete' ? CAMISA : MANGA) : MANGA, y === 78 && capa ? 2 : x === x0 + 3 ? 2 : x === x0 ? 0 : 1, Z.BRACO) }
    const hx = 30 + bal;['.PP.', 'PPPP', '.PP.'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch === 'P') p(hx + i, 79 + by + j, PELE, i === 3 ? 2 : 1, Z.BRACO) }));
    // a capinha de lado: um sino curvo. O topo é redondo sobre o ombro; a barra de ouro e o festonado acompanham a curva
    // (sobem na frente e descem atrás) e atrás ela cai 3 px além das costas
    if (capa) { const X0 = 22, TOPO = [76, 75, 74, 73, 73, 72, 72, 71, 71, 71, 71, 71, 71, 72, 72, 72, 73, 73, 74, 75, 76, 77], FIM = [76, 77, 77, 77, 78, 78, 78, 78, 78, 78, 78, 78, 79, 79, 79, 79, 80, 80, 80, 81, 81, 81];
      TOPO.forEach((top, i) => { const x = X0 + i, bot = FIM[i]; for (let y = top; y <= bot; y++) { const yy = y + by;
        if (y === bot) { if ((x + 64) % 3) p(x, yy, CAPA, 2, Z.CAPA); continue } // o festonado
        if (y === bot - 1) { p(x, yy, DET, i < 3 ? 0 : i > 17 ? 2 : (x % 3 === 0 ? 0 : 1), Z.CAPA); continue } // a barra de ouro, na curva
        const s = y === top ? (i < 14 ? 0 : 1) : y === top + 1 && i < 10 ? 0 : i >= 17 ? 2 : (i === 9 || i === 14) && y > top + 1 ? 2 : 1;
        p(x, yy, CAPA, s, Z.CAPA) } });
      p(26, 74 + by, DET, 0, Z.CAPA); p(26, 75 + by, LACO, 0, Z.CAPA) } // o fecho de ouro com a pedra, na frente
  }
  /* ---------- cabeça de costas ---------- */
  function cabecaCostas(o, est, F) {
    const hy = F.hy, C = CORTES[o.corte] || CORTES.bagunca, v = est.vento || 0;
    ell(32, 47 + hy, 20.6, 19, (x, y, u, vv) => p(x, y, CAB, u * .75 + vv * .55 > .62 ? 2 : 1, Z.FRANJA));
    if (o.semCabelo) return;
    // a nuca: pontas por baixo
    const ny = C.chanel ? 68 : C.longo ? C.nuca : Math.max(C.nuca + 4, 68);
    if (C.longo) for (let y = 60; y <= ny; y++) { const t = (y - 60) / (ny - 60), hw = 20 - t * 4 - (y > ny - 3 ? (y - ny + 3) * 1.6 : 0); for (let x = Math.round(32 - hw + v); x <= Math.round(31 + hw + v); x++) p(x, y + hy, CAB, (x - 32 + 40) % 6 === 0 ? 2 : x > 40 ? 2 : 1, Z.FRENTE) }
    else if (C.chanel) for (let y = 60; y <= 68; y++) for (let x = 12; x <= 51; x++) p(x, y + hy, CAB, (x + 40) % 6 === 0 ? 2 : x > 44 ? 2 : 1, Z.FRANJA);
    else { [[13, 21, 16, ny - 4], [19, 27, 23, ny - 1], [25, 33, 29, ny], [31, 39, 35, ny], [37, 45, 41, ny - 1], [43, 51, 48, ny - 4]].forEach(([a, b, xt, yt]) => mecha(a, b, 52 + hy, xt, yt + hy, 0, Z.FRANJA, CAB, 1, .5)) }
    // as linhas das mechas, saindo do redemoinho
    [[19, -1], [27, 0], [37, 0], [45, 1]].forEach(([xb, k]) => { for (let y = 47; y <= ny - 2; y++) { const t = (y - 36) / (ny - 36), x = Math.round(32 + (xb - 32) * Math.min(1, t * 1.25)); const i = (y + hy) * W + x; if (M[i] === CAB && (y + x) % 7 !== 0) S[i] = 2 } })
    if (C.rabo) { mecha(26, 38, 40 + hy, 32 + Math.round(v * 2), 80 + hy, 1, Z.FRENTE, CAB, 1, .3); for (let y = 37; y <= 40; y++) for (let x = 29; x <= 34; x++) p(x, y + hy, LACO, y === 37 ? 0 : x === 34 ? 2 : 1, Z.FRENTE) }
    if (C.coque) ell(32, 34 + hy, 7, 6, (x, y, u, vv) => p(x, y, CAB, vv < -.3 && u < .2 ? 0 : u > .4 ? 2 : 1, Z.FRENTE));
    if (C.cachos) { cacho(10, 48 + hy, 84 + hy, Z.FRENTE, 1); cacho(53, 48 + hy, 84 + hy, Z.FRENTE, -1); lacoGrande(32, 25 + hy, Z.FRENTE) }
    if (C.topete) [[33, 27], [34, 26], [35, 26], [36, 27], [32, 28]].forEach(([x, y]) => p(x, y + hy, CAB, 1, Z.FRENTE));
    if (C.espetos) espetos(C.espetos.map(([a, b, c, d]) => [63 - a, b, 63 - c, d]), hy, Z.FRANJA);
    brilhoCab(32, 40 + hy, 18, 12, 12, 52, hy);
  }

  /* ---------- poses ---------- */
  function poseDe(est) {
    const d = est.dir || 0, q = ((est.quadro || 0) % 6 + 6) % 6;
    const anda = !!(est.andando || (est.recupera && (q === 1 || q === 2 || q === 4 || q === 5)));
    const resp = est.resp || 0;
    const by = anda ? [0, -1, 0, 0, -1, 0][q] : 0;
    // a cabeça vai um pouco além do corpo no passo (sobe 2 px na passagem e demora a descer)
    const hy = by + (anda ? [0, -1, -1, 0, -1, -1][q] : 0) + (resp === 2 ? 1 : 0) + (est.ventoY > .5 && !anda ? 1 : 0);
    const F = { d, q, anda, by, hy, pf: est.peFrente || 0 };
    F.pL = anda ? [0, 2, 1, 0, 0, 0][q] : 0; F.pR = anda ? [0, 0, 0, 0, 2, 1][q] : 0;
    F.aL = anda ? [1, 2, 1, -1, -2, -1][q] : (resp === 2 ? 1 : 0); F.aR = anda ? [-1, -2, -1, 1, 2, 1][q] : (resp === 2 ? 1 : 0);
    return F
  }
  function desenhaBuffer(o, est) {
    novo(); const F = poseDe(est);
    if (F.d === 0) { cabecaTras(o, est, F); corpoFrente(o, F, false); bracosFrente(o, F, false); cabecaFrente(o, est, F) }
    else if (F.d === 3) { corpoFrente(o, F, true); bracosFrente(o, F, true); cabecaCostas(o, est, F);
      // a nuca entre o cabelo e a gola: só onde ficou vazio (a cabeça e a roupa continuam por cima)
      soVazio = true; for (let y = 58 + F.hy; y <= 69 + F.by; y++) for (let x = 28; x <= 35; x++) p(x, y, PELE, y < 66 + F.hy ? 3 : 2, Z.GOLA); soVazio = false }
    else { corpoLado(o, est, F); OX = F.anda ? -1 : 0; cabecaLado(o, est, F); OX = 0 }
    LADO = F.d === 1 || F.d === 2; // de perfil, a luz fria de recorte entra no compor
    mechas(o);
    return F
  }
  function cabecaTras() { }
  // mechas de outra cor
  function mechas(o) {
    const m = o.mechas; if (!m || m === 'nenhuma' || !o.cabelo2) return;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (M[i] !== CAB) continue;
      let sim = false;
      if (m === 'metade') sim = x >= 32;
      else if (m === 'pontas') sim = mat(x, y + 4) !== CAB && mat(x, y + 4) !== CAB2 && y > 44;
      else if (m === 'mecha') sim = L[i] >= Z.FRANJA && x >= 19 && x <= 27 && y > 34;
      if (sim) M[i] = CAB2
    }
  }

  /* ---------- da tela de trabalho para cores: contorno na cor do material (sel-out) ---------- */
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  function paleta(o) {
    const pele = PELES[o.pele] || PELES.clara, cab = CABELOS[o.cabelo] || CABELOS.castanho, cab2 = CABELOS[o.cabelo2] || cab;
    const roupa = ROUPAS[o.roupa] || ROUPAS.casaca, olho = (OLHOS[o.corOlho] || OLHOS.castanho).map(rgb), bat = batomDe(o);
    const T = [];
    T[PELE] = pele; T[CAB] = cab; T[CAB2] = cab2; T[TEC] = roupa.tecido; T[MANGA] = roupa.manga; T[CAMISA] = roupa.camisa; T[DET] = roupa.detalhe;
    T[CALCA] = roupa.calca; T[SAP] = roupa.sapato; T[LACO] = roupa.laco; T[BRANCO] = BRANCA; T[CAPA] = roupa.capa || roupa.tecido;
    T[IRIS] = [olho[2], olho[1], olho[0], olho[0], olho[0]];
    T[CILIO] = [mix(cab[4], [60, 24, 34], .5), mix(cab[4], [40, 14, 22], .6), mix(cab[4], [30, 10, 16], .7), [24, 8, 12], [16, 4, 8]];
    const bb = bat ? [mix(bat, [255, 255, 255], .3), bat, mix(bat, [0, 0, 0], .3), mix(bat, [0, 0, 0], .5), mix(bat, [0, 0, 0], .7)] : [[242, 160, 160], [204, 96, 104], mix(pele[4], [120, 30, 44], .55), [80, 26, 36], [50, 14, 22]];
    T[BOCA] = bb;
    T[ROSA] = [mix(pele[1], [255, 120, 140], .55), mix(pele[1], [255, 120, 140], .4), mix(pele[2], [230, 90, 110], .4), pele[3], pele[4]];
    T[BRILHO] = R(['#ffffff', '#ffffff', '#f0f4ff', '#d0d8f0', '#8090b0']);
    T[METAL] = R(['#fff4cc', '#e6c874', '#b8913f', '#8a6a28', '#4a3612']);
    T[SOB] = corSob(o); T[LAGRIMA] = R(['#e8f8ff', '#9ad0f4', '#5a9ad0', '#3a6ea0', '#1e3c60']);
    T[VEIA] = R(['#ff8a96', '#d83a50', '#a0283a', '#701a28', '#400a14']);
    T[PEROLA] = R(['#ffffff', '#f2eef6', '#cfc8da', '#a69eb4', '#5e5670']);
    return T
  }
  // a luz fria de recorte (#6f86b8): 1 px por dentro do contorno, nas costas e na nuca, só de perfil
  let LADO = false; const FRIO = [0x6f, 0x86, 0xb8];
  function recorte(x, y, m) {
    if (!LADO || x < 30) return false;
    const costas = (m === TEC || m === MANGA) && y >= 68 && y <= 88, nuca = (m === CAB || m === CAB2) && y >= 54 && y <= 72;
    return (costas || nuca) && !!mat(x + 1, y) && !mat(x + 2, y);
  }
  function compor(o) {
    const T = paleta(o), out = new Uint8ClampedArray(W * H * 4), S2 = S.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, m = M[i]; if (!m) continue;
      if (D[i]) continue;
      const z = L[i], viz = [[x, y - 1, 'c'], [x - 1, y, 'e'], [x + 1, y, 'd'], [x, y + 1, 'b']];
      let fora = '', atras = false, sobPele = false;
      for (const [vx, vy, k] of viz) {
        const vm = mat(vx, vy); if (!vm) { fora += k; continue }
        const vi = vy * W + vx; if (D[vi]) continue;
        if (L[vi] < z && vm !== m && !(m === CAB2 && vm === CAB) && !(m === CAB && vm === CAB2)) atras = true;
        if (z === Z.FRENTE && L[vi] < z && (m === CAB || m === CAB2)) atras = true;
        if (k === 'c' && m === PELE && (vm === CAB || vm === CAB2) && L[vi] > z) sobPele = true;
      }
      if (fora) S2[i] = /[db]/.test(fora) ? 4 : 3;
      else if (atras) S2[i] = Math.max(S2[i], 3);
      else if (sobPele) S2[i] = 2;
    }
    for (let i = 0; i < W * H; i++) { const m = M[i]; if (!m) continue; const c = recorte(i % W, (i / W) | 0, m) ? FRIO : (T[m] || T[PELE])[Math.min(4, S2[i])]; out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = 255 }
    return out
  }
  function espelha(px) { const o = new Uint8ClampedArray(px.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = (y * W + x) * 4, b = (y * W + (W - 1 - x)) * 4; o[b] = px[a]; o[b + 1] = px[a + 1]; o[b + 2] = px[a + 2]; o[b + 3] = px[a + 3] } return o }
  function quadro(o, est = {}) { const d = est.dir || 0; desenhaBuffer(o, { ...est, dir: d === 2 ? 1 : d }); const px = compor(o); return d === 2 ? espelha(px) : px }
  function desenha(canvas, o, est = {}) { canvas.width = W; canvas.height = H; canvas.getContext('2d').putImageData(new ImageData(quadro(o, est), W, H), 0, 0); return canvas }
  // o retrato: o chibi de frente, do peito para cima, com a cabeça no centro (x 48) — sem ampliar, no mesmo pixel do boneco
  const RX = 16, RY = -11;
  function desenhaRetrato(canvas, o, est = {}) {
    canvas.width = RW; canvas.height = RH; const g = canvas.getContext('2d'); g.clearRect(0, 0, RW, RH);
    const t = document.createElement('canvas'); desenha(t, o, { ...est, dir: 0, andando: false, quadro: 0 }); g.drawImage(t, RX, RY); return canvas
  }
  const PASSO = 4; // 4 px por quadro de lado: a 46 px/s dá 87 ms por quadro, o mesmo ritmo de frente e de costas
  const PE_L = PASSO_L.map(([x, l]) => [x * .3, l, 0, 0]);
  const PE_F = PASSO_L.map(() => [0, 1]);
  window.BONECO = { W, H, RW, RH, RX, RY, PASSO, PE_L, PE_F, desenha, desenhaRetrato, quadro, PELES, CABELOS, OLHOS, ROUPAS, EXPR, CORTES, OLHO_FORMAS, ROSTOS, SOB_FORMAS, NARIZES, BOCAS, BATONS, batomDe, bocaDe, corSob, CHIBI: true };
  window.BONECO_CABELO = { CORTES, MECHAS, nomes: Object.keys(CORTES) };
})();
