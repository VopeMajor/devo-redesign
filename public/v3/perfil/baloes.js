/* Balões de mensagem (dono, 28/12/2026: "veja balões de chat do plato e do ragnarok origin"). Corpo liso com forma própria e rabinho,
   desenhado aqui; no canto de cima pousa um personagem e no de baixo um objeto (bal/<k>-a.webp e -b.webp). Tudo em 2D, sem laço.
   Os 16 primeiros foram refeitos a tinta em 29/12/2026 (dono: "cara de ia"), com os mesmos nomes; os de bicho começam no 16.
   A ordem é guardada no servidor: balão novo entra sempre no FIM. BAL[k] = [nome, fundo, cor do texto no escuro]. */
const BAL = [['Temporal', '#1a1730', '#efedff'], ['Fogueira', '#2a0f10', '#fff3e6'], ['Firmamento', '#151233', '#f1eeff'], ['Vitral', '#241a14', '#fff7ea'], ['Selo azul', '#0f1b38', '#eaf1ff'], ['Poção', '#0f2110', '#f0ffe6'], ['Sangria', '#26070d', '#ffeef0'], ['Jardim', '#240d14', '#fff1f2'], ['Ferraria', '#1b1c21', '#f2f3f6'], ['Terminal', '#07161f', '#e9fbff'], ['Lapidado', '#2a0814', '#ffeef1'], ['Caco', '#191b26', '#f6f8ff'], ['Mecanismo', '#21170f', '#fff8ea'], ['Sussurro', '#06201f', '#e8fffb'], ['Couro de cobra', '#211708', '#fff6e2'], ['Totalidade', '#120a0a', '#fff3e4'],
  ['Gato da lua', '#22335a', '#eef5ff'], ['Corvo mensageiro', '#2a1822', '#ffeef2'], ['Fantasminha', '#2f2450', '#f6f0ff'], ['Rato da sorte', '#1e3226', '#f2faf0'], ['Coelho das horas', '#47202f', '#fff0f5'], ['Morcego', '#211f3d', '#f1eeff'], ['Sapo coroado', '#17382e', '#ecfff2'], ['Galo da manhã', '#3d2611', '#fff6e2'],
  ['Corvo na chuva', '#1f1a3a', '#efedff'], ['Diabinho', '#34120f', '#fff3e6'], ['Gato na lua', '#171640', '#f1eeff'], ['Coruja de vitral', '#2b2016', '#fff7ea'], ['Carteiro', '#12204a', '#eaf1ff'], ['Sapo boticário', '#2a1540', '#f8efff'], ['Morcego da gota', '#2c0812', '#ffeef0'], ['Coelho jardineiro', '#2a1017', '#fff1f2'], ['Javali ferreiro', '#202127', '#f2f3f6'], ['Monitor', '#081c26', '#e9fbff'], ['Rato do rubi', '#320a1a', '#ffeef1'], ['Gato do espelho', '#1a2130', '#eef4ff'], ['Passarinho de corda', '#2e1c10', '#fff4e4'], ['Fantasma da lanterna', '#10292b', '#eafffb'], ['Cobra de cartola', '#2c220c', '#fff8e2'], ['Raposa do eclipse', '#2c160c', '#fff1e4'],
  // desenhados inteiros, numa peça só (nos moldes dos mais procurados do Discord e do Plato)
  ['Lobo da lua', '#1d2748', '#eef4ff'], ['Asas de fada', '#3a2146', '#fff0fb'], ['Auréola', '#322a20', '#fffaf0'], ['Alcateia', '#0f1830', '#eaf1ff'], ['Rosas negras', '#200a10', '#ffeef0'], ['Sede de sangue', '#2b050b', '#ffeceb'], ['Nunca mais', '#1b1522', '#f3edf8'], ['Raposa da aurora', '#152c38', '#eafffa'],
  ['Gata de laço', '#240f18', '#fff0f3'], ['Coelha de laço', '#43222f', '#fff2f6'], ['Diaba', '#31060f', '#ffeeee'], ['Renda vitoriana', '#19161c', '#f8f3f6'], ['Mãos de osso', '#221d1c', '#fff8ec'], ['Olhos na sombra', '#170f28', '#f4eeff'], ['Valsa', '#181a34', '#f1f0ff'], ['Cristaleira', '#1f2c42', '#f0f8ff']];
const GBL = (() => {
  // forma, linha de fora, linha clara, fundo no tema claro, desenho de dentro
  const R = [
    ['pixel', '#7f9fd8', '#ffffff', '#edf4ff', 'pontos'], ['pixel', '#c22a48', '#ffd9df', '#ffeff1', 'pontos'], ['pixel', '#9c84d6', '#ffffff', '#f5f0ff', 'pontos'], ['pixel', '#6fa27c', '#f0fff2', '#eef8f0', 'pontos'], ['pixel', '#ee93ac', '#ffffff', '#fff0f4', 'pontos'], ['pixel', '#7d6cc0', '#e6e0ff', '#f1eeff', 'pontos'], ['pixel', '#7cc49a', '#f0fff5', '#ecfaf1', 'pontos'], ['pixel', '#e6b552', '#fffbe8', '#fff7e4', 'pontos'],
    // formas lisas, para os balões com personagem
    ['nuvem', '#8b7fe0', '#cfc7ff', '#efecff', 'chuva'], ['chama', '#ee6a24', '#ffc36a', '#fff0e0', 'brasas'], ['placa', '#d9b765', '#fff0c0', '#edf0ff', 'estrelas'], ['arco', '#c98a3c', '#ffe0a0', '#fff2e6', 'losangos'], ['carta', '#5b86e6', '#e9dcc0', '#eaf1ff', 'envelope'], ['redondo', '#9a72d8', '#e0c4ff', '#f5edff', 'bolhas'], ['gotas', '#c81e40', '#ff8a9c', '#ffecee', 'nada'], ['placa', '#d2496a', '#ffc2cc', '#fff0f2', 'galhos'], ['corte', '#8d929c', '#eceff4', '#eff1f4', 'rebites'], ['tela', '#2ea6c4', '#a4f1ff', '#e4f8fc', 'linhas'], ['gema', '#e04a90', '#ffc4de', '#ffeaf4', 'facetas'], ['caco', '#9fb4d0', '#ffffff', '#eff5fc', 'riscos'], ['dentada', '#b98638', '#ffe0a0', '#fff4e0', 'engrenagem'], ['nuvem', '#6fcfc4', '#d6fff8', '#e6faf6', 'nevoa'], ['escama', '#c69a3c', '#ffe6a4', '#fdf4dc', 'escamas'], ['placa', '#e2822c', '#ffe0ac', '#fff1e0', 'raios']];
  const M = [16, 25, 12, 14], ANTIGOS = 16,
    acaso = n => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5; return v - Math.floor(v) };
  /* o contorno do corpo; o rabinho sai do lado esquerdo, na altura do nome */
  function forma(f, l, t, r, b) {
    const p = new Path2D(), w = r - l, h = b - t, ry = Math.min(t + 24, b - 8), rab = () => { p.lineTo(l, ry + 4); p.quadraticCurveTo(l - 3, ry - 5, l - 11, ry - 9); p.quadraticCurveTo(l - 4, ry - 10, l, ry - 9) };
    if (f === 'redondo' || f === 'tela' || f === 'gotas' || f === 'chama' || f === 'arco') {
      const c = Math.min(h / 2, f === 'redondo' ? 17 : f === 'tela' ? 11 : 12); p.moveTo(l + c, t); p.lineTo(r - c, t); p.quadraticCurveTo(r, t, r, t + c); p.lineTo(r, b - c); p.quadraticCurveTo(r, b, r - c, b);
      if (f === 'gotas') { const g = [[r - 26, 10, 5], [r - 40, 5, 4], [r - 58, 12, 5.5], [r - 78, 4, 4]]; for (const [x, d, e] of g) if (x > l + 34) { p.lineTo(x + e, b); p.bezierCurveTo(x + e * .5, b + 1, x + e, b + d - 1, x, b + d); p.bezierCurveTo(x - e, b + d - 1, x - e * .5, b + 1, x - e, b) } }
      if (f === 'chama') for (let x = r - 20, k = 0; x > l + 34; x -= 15, k++) { const d = 3 + 4 * acaso(k + 3); p.lineTo(x + 6, b); p.quadraticCurveTo(x + 3, b + 1, x + 1.5, b + d); p.quadraticCurveTo(x - 1, b + 2, x - 6, b) }
      p.lineTo(l + c, b); p.quadraticCurveTo(l, b, l, b - c); rab(); p.lineTo(l, t + c); p.quadraticCurveTo(l, t, l + c, t);
    } else if (f === 'placa') {
      const c = 9; p.moveTo(l + c, t); p.lineTo(r - c, t); p.quadraticCurveTo(r - c, t + c, r, t + c); p.lineTo(r, b - c); p.quadraticCurveTo(r - c, b - c, r - c, b); p.lineTo(l + c, b); p.quadraticCurveTo(l + c, b - c, l, b - c); rab(); p.lineTo(l, t + c); p.quadraticCurveTo(l + c, t + c, l + c, t);
    } else if (f === 'dentada') {   // roda dentada: dentes retos em cima e embaixo
      const c = 9, n = Math.max(4, Math.round((w - 2 * c) / 15)), s = (w - 2 * c) / n, d = 3.6; p.moveTo(l + c, t);
      for (let k = 0; k < n; k++) { const x = l + c + s * k; p.lineTo(x + s * .24, t); p.lineTo(x + s * .34, t - d); p.lineTo(x + s * .66, t - d); p.lineTo(x + s * .76, t) } p.lineTo(r - c, t); p.lineTo(r, t + c); p.lineTo(r, b - c); p.lineTo(r - c, b);
      for (let k = n; k > 0; k--) { const x = l + c + s * k; p.lineTo(x - s * .24, b); p.lineTo(x - s * .34, b + d); p.lineTo(x - s * .66, b + d); p.lineTo(x - s * .76, b) } p.lineTo(l + c, b); p.lineTo(l, b - c); rab(); p.lineTo(l, t + c); p.closePath();
    } else if (f === 'escama') {   // couro: a barra de baixo termina em escamas
      const c = 13, n = Math.max(4, Math.round((w - 2 * c) / 14)), s = (w - 2 * c) / n; p.moveTo(l + c, t); p.lineTo(r - c, t); p.quadraticCurveTo(r, t, r, t + c); p.lineTo(r, b - c); p.quadraticCurveTo(r, b, r - c, b);
      for (let k = n; k > 0; k--) { const x = l + c + s * k; p.bezierCurveTo(x, b + 5, x - s * .3, b + 6.5, x - s * .5, b + 7.5); p.bezierCurveTo(x - s * .7, b + 6.5, x - s, b + 5, x - s, b) } p.quadraticCurveTo(l, b, l, b - c); rab(); p.lineTo(l, t + c); p.quadraticCurveTo(l, t, l + c, t);
    } else if (f === 'corte' || f === 'gema') {
      const c = f === 'gema' ? Math.min(15, h / 3) : 9; p.moveTo(l + c, t); p.lineTo(r - c, t); p.lineTo(r, t + c); p.lineTo(r, b - c); p.lineTo(r - c, b); p.lineTo(l + c, b); p.lineTo(l, b - c); rab(); p.lineTo(l, t + Math.min(c, 11)); p.closePath();
    } else if (f === 'caco') {
      p.moveTo(l + 5, t + 1); p.lineTo(l + w * .46, t - 1); p.lineTo(r - 9, t + 1); p.lineTo(r + 1, t + h * .4); p.lineTo(r - 4, b - 6); p.lineTo(r - 17, b + 1); p.lineTo(l + w * .4, b - 1); p.lineTo(l + 12, b + 2); p.lineTo(l, b - 7); rab(); p.closePath();
    } else if (f === 'carta') {
      const c = 3; p.moveTo(l + c, t); const n = Math.round(w / 9), s = (w - 2 * c) / n; for (let k = 0; k < n; k++) p.quadraticCurveTo(l + c + s * (k + .5), t + 2.4, l + c + s * (k + 1), t); p.lineTo(r, t + c); p.lineTo(r, b - c); p.lineTo(r - c, b); for (let k = n; k > 0; k--) p.quadraticCurveTo(l + c + s * (k - .5), b - 2.4, l + c + s * (k - 1), b); p.lineTo(l, b - c); rab(); p.closePath();
    } else if (f === 'nuvem') {
      const nx = Math.max(3, Math.round(w / 27)), ny = Math.max(1, Math.round(h / 25)), sx = (w - 16) / nx, sy = (h - 16) / ny; p.moveTo(l + 8, t + 2);
      for (let k = 0; k < nx; k++) { const x = l + 8 + sx * k; p.bezierCurveTo(x + sx * .12, t - 5 - 2 * acaso(k), x + sx * .88, t - 5 - 2 * acaso(k), x + sx, t + 2) } p.bezierCurveTo(r + 3, t, r + 3, t + 8, r - 2, t + 9);
      for (let k = 0; k < ny; k++) { const y = t + 8 + sy * k; p.bezierCurveTo(r + 5, y + sy * .12, r + 5, y + sy * .88, r - 2, y + sy) } p.bezierCurveTo(r + 3, b - 6, r + 2, b, r - 8, b - 2);
      for (let k = nx; k > 0; k--) { const x = l + 8 + sx * k; p.bezierCurveTo(x - sx * .12, b + 5, x - sx * .88, b + 5, x - sx, b - 2) } p.bezierCurveTo(l - 2, b, l - 3, b - 6, l, b - 9); rab(); p.lineTo(l, t + 10); p.bezierCurveTo(l - 3, t + 6, l - 1, t + 1, l + 8, t + 2);
    } else {   // pixel: cantos e rabinho em degraus
      const u = 3; p.moveTo(l + 2 * u, t); p.lineTo(r - 2 * u, t); p.lineTo(r - 2 * u, t + u); p.lineTo(r - u, t + u); p.lineTo(r - u, t + 2 * u); p.lineTo(r, t + 2 * u); p.lineTo(r, b - 2 * u); p.lineTo(r - u, b - 2 * u); p.lineTo(r - u, b - u); p.lineTo(r - 2 * u, b - u); p.lineTo(r - 2 * u, b); p.lineTo(l + 2 * u, b); p.lineTo(l + 2 * u, b - u); p.lineTo(l + u, b - u); p.lineTo(l + u, b - 2 * u); p.lineTo(l, b - 2 * u);
      const y = Math.min(t + 27, b - 6); p.lineTo(l, y); p.lineTo(l - u, y); p.lineTo(l - u, y - u); p.lineTo(l - 2 * u, y - u); p.lineTo(l - 2 * u, y - 2 * u); p.lineTo(l - 3 * u, y - 2 * u); p.lineTo(l - 3 * u, y - 3 * u); p.lineTo(l, y - 3 * u); p.lineTo(l, t + 2 * u); p.lineTo(l + u, t + 2 * u); p.lineTo(l + u, t + u); p.lineTo(l + 2 * u, t + u);
    }
    p.closePath(); return p;
  }
  /* o desenho de dentro: só o Monitor tem (as linhas da tela). Nos outros, nada passa por trás do texto */
  const DENTRO = {
    linhas(x, l, t, r, b) { for (let y = t + 5; y < b - 3; y += 4) x.fillRect(l + 5, y, r - l - 10, .8) }
  };
  /* onde cada bicho apoia: [início e fim dos pés, linha dos pés] em fração da arte; o último é de quem espia por trás da borda.
     O objeto, só onde conta algo: 'pe' fica de pé ao lado dele; o número é a altura */
  const PES = { 16: [.08, .92, 1], 17: [.38, .7, 1], 18: [.1, .99, .86], 19: [.12, .73, 1], 20: [.11, .94, 1], 21: [.2, .8, 1, 1], 22: [0, .99, 1], 23: [.38, .74, 1], 24: [.11, .75, 1], 25: [.31, .76, .92], 26: [.1, .6, .87], 27: [.07, .75, 1], 28: [.3, .99, 1], 29: [.01, .96, 1], 30: [0, .99, .87], 31: [0, .86, 1], 32: [0, .92, 1], 33: [.12, .55, .95], 34: [.19, .96, 1], 35: [.29, .93, 1], 36: [.11, .7, 1], 37: [0, .99, .87], 38: [0, .99, 1], 39: [0, .92, .95] },
    OBJ = { 27: ['pe', 16], 29: ['pe', 14], 38: ['pe', 11] };
  const IM = new Map(), q = typeof window !== 'undefined' && window.DEVO_V ? '?v=' + window.DEVO_V : '';
  const im = (k, l) => { const n = k + l; if (!IM.has(n)) { const i = new Image(); i.pronta = 0; i.vez = new Promise(ok => { i.onload = () => { i.pronta = 1; ok(1) }; i.onerror = () => { IM.delete(n); ok(0) } }); i.src = `/v3/perfil/bal/${n}.webp${q}`; IM.set(n, i) } return IM.get(n) };
  /* balões desenhados inteiros, numa peça só (dono, 28/12: "o balão do fogo está mt feio"; "mal encaixadas"): bal/in-<k>.webp tem o desenho em cima e a
     máscara do miolo embaixo; os cantos ficam do tamanho certo e só o trecho liso da borda estica.
     [borda: esquerda, cima, direita, baixo; onde começa o liso: esquerda, cima, direita, baixo; escala; folga à esquerda e à direita; cor da borda; luz; fundo no claro; contorno e brilho da borda] */
  const INT = {
    15: [49.6, 110, 591.8, 349.9, 97, 149.9, 471.2, 304.5, 0.244, 16, 12, '#322d2b', '#efe2cc', '#faf2e4', '#000000', '#e6b141'],
    9: [39.5, 107.5, 605.6, 356.6, 76.4, 144.1, 462.8, 313.7, 0.234, 16, 12, '#b09a83', '#efe2cc', '#ecf5f5', '#000000', '#bca78d'],
    4: [50.8, 103.7, 593.5, 345.7, 79, 143.2, 501.1, 285.6, 0.222, 16, 12, '#fcda99', '#efe2cc', '#eef2fb', '#000000', '#fce5af'],
    3: [42, 109.6, 606.1, 356.2, 73.1, 140.3, 495.6, 326.8, 0.24, 16, 12, '#3b3232', '#efe2cc', '#fbf4e8', '#000000', '#e8aa4d'],
    0: [49.1, 111.7, 590.9, 346.1, 81.1, 210.4, 478.8, 311.2, 0.24, 16, 12, '#664f61', '#efe2cc', '#f1eff8', '#000000', '#fbe6be'],
    11: [49.6, 110, 594.7, 347.3, 117.6, 144.1, 473.3, 315.8, 0.235, 16, 12, '#8b7e7a', '#efe2cc', '#f2f3f7', '#000000', '#fef1d1'],
    10: [47, 110.5, 598.1, 350.3, 94.9, 152, 491, 312.1, 0.231, 16, 12, '#473c46', '#efe2cc', '#fbecee', '#000000', '#4c444c'],
    2: [41.6, 142.4, 597.2, 363.3, 94.5, 172.2, 472.5, 305.8, 0.184, 16, 12, '#080e3a', '#efe2cc', '#eef0fa', '#000000', '#fdedc1'],
    8: [28.6, 108.8, 550.2, 354.9, 86.9, 206.6, 396.5, 305.3, 0.3, 16, 27.3, '#534c4e', '#efe2cc', '#f1f1f2', '#000000', '#998b7f'],
    12: [41.6, 109.6, 577.9, 348.2, 77.7, 211.3, 475, 317.1, 0.245, 16, 14, '#906215', '#efe2cc', '#fbf3e4', '#000000', '#fcf1c2'],
    7: [49.1, 101.6, 580, 344.8, 132.3, 175.1, 459.1, 312.1, 0.276, 16, 14.1, '#8b512c', '#efe2cc', '#fcf0ee', '#000000', '#8c522d'],
    13: [48.7, 105.8, 595.1, 359.5, 114.2, 187.3, 438.5, 301.1, 0.284, 16, 12, '#405d65', '#efe2cc', '#eaf6f4', '#030403', '#90beb0'],
    5: [44.9, 107.9, 601.4, 348.6, 81.5, 179.3, 392.3, 313.7, 0.214, 16, 12, '#686358', '#efe2cc', '#f2f6e8', '#020000', '#f2daac'],
    14: [47.9, 110.5, 596.8, 350.3, 81.5, 149.1, 420.4, 315.8, 0.259, 16, 12, '#8f391f', '#efe2cc', '#faf2e2', '#030000', '#fce2b2'],
    6: [50.4, 110, 597.7, 346.9, 82.7, 145.7, 431.8, 316.3, 0.235, 16, 12, '#817c76', '#efe2cc', '#fdeeec', '#0a0808', '#fae5c1'], 1: [47, 95.8, 595.6, 339.4, 169.3, 130.6, 525.4, 299.5, 0.286, 16, 12, '#352f27', '#ffb06a', '#fff1e2', '#020000', '#f36e00'], 40: [45.8, 98.3, 598.1, 326.8, 157.9, 132.7, 487.6, 229.7, 0.3, 16, 12.2, '#a2d6fd', '#ffffff', '#eef4ff', '#012477', '#fdfeff'],
    41: [60.9, 123.1, 584.2, 352.8, 127.3, 157.5, 517.4, 321.3, 0.221, 16, 12, '#fe7ac0', '#ffd9f2', '#fff0f9', '#7c011b', '#fee7f6'], 42: [45.8, 106.7, 599.3, 353.6, 119.7, 145.7, 525.8, 306.6, 0.3, 16, 12, '#fedc5a', '#fff0c4', '#fffaf0', '#460400', '#fefefd'],
    43: [40.3, 102.5, 602.7, 341.9, 196.6, 132.3, 478.4, 312.1, 0.283, 16, 12, '#3b4d77', '#b4ccff', '#edf2fc', '#000003', '#7991b5'], 44: [42.4, 98.7, 596, 345.2, 191.1, 149.1, 545.2, 291.9, 0.3, 16, 12, '#630019', '#ff9fb0', '#fdf0f2', '#000000', '#b40736'],
    45: [37, 103.3, 608.2, 318.8, 100.4, 153.7, 544.3, 271.3, 0.3, 16, 12, '#ba0104', '#ff8f98', '#ffeceb', '#0b0800', '#fe4d58'], 46: [57.5, 116.8, 582.1, 332.2, 160, 168, 496.9, 288.1, 0.277, 16, 12, '#553e77', '#cdb8e8', '#f3eff6', '#000000', '#c7b5dc'],
    47: [52.5, 100.4, 577.1, 332.6, 155.4, 140.3, 481.3, 238.1, 0.287, 16, 12, '#02a0b7', '#b8fff0', '#e8fbf7', '#011632', '#abfafc'], 48: [46.2, 100, 598.5, 369.2, 176.4, 153.3, 467.9, 290.2, 0.277, 16, 12, '#bd0115', '#ffc0cc', '#fff0f3', '#2a0001', '#f25572'],
    49: [48.7, 120.1, 572, 369.2, 128.5, 167.2, 488.5, 287.7, 0.232, 16, 12.3, '#fdb7ce', '#ffffff', '#fff1f6', '#56132a', '#f5d9e5'], 50: [63, 103.3, 579.2, 346.1, 128.9, 144.5, 510.7, 286.9, 0.283, 16, 13.5, '#26071b', '#ff7a6e', '#ffeeec', '#000000', '#5c5c5c'],
    51: [60.1, 97.9, 584.2, 356.2, 140.3, 147.4, 504, 317.9, 0.3, 16, 12, '#312b36', '#d5d3dc', '#f7f3f6', '#000000', '#c0bac4'], 52: [56.3, 111.3, 589.3, 344, 166.3, 152, 478.4, 308.7, 0.3, 16, 12, '#f7dfbf', '#fff4dc', '#fbf5ea', '#0a0100', '#fefcef'],
    53: [35.3, 120.1, 608.6, 358.3, 151.2, 163, 522.9, 309.5, 0.246, 16, 12, '#62245d', '#d9b4f0', '#f6effb', '#000000', '#65265d'], 54: [54.2, 120.5, 590.5, 332.2, 172.2, 147.8, 512.4, 305.3, 0.247, 16, 12, '#2f45a8', '#b9c2ff', '#f0f1ff', '#000100', '#8aa0e0'],
    55: [54.6, 115.9, 590.5, 347.8, 160.9, 151.2, 526.3, 312.1, 0.243, 16, 12, '#8fd6fb', '#ffffff', '#eff7ff', '#01085b', '#fefefe'] };
  // largura da borda de cada um, em pontos da imagem: o bico sai com a mesma grossura
  const LADO = { 0: 18, 2: 15, 3: 16, 4: 18, 5: 22, 6: 18, 7: 19, 8: 20, 9: 26, 10: 19, 11: 18, 12: 20, 13: 22, 14: 22, 15: 19, 40: 15, 41: 15, 42: 16, 43: 12, 44: 10, 45: 16, 46: 15, 47: 13, 48: 16, 49: 17, 50: 15, 51: 13, 52: 15, 53: 19, 54: 14, 55: 19 };
  let TA = null, TB = null; const tela = (c, w, h) => { c ||= document.createElement('canvas').getContext('2d'); c.canvas.width = w; c.canvas.height = h; return c };
  function inteiro(x, k, t, esc, dn, dia) {
    const c = x.canvas, i = im('in-' + k, ''), W = c.width / esc, H = c.height / esc, [e, cm, d, bx, ce, cc, cd, cb, s0, ml, mr, cor, luz, claro, fio, brilho] = INT[k], cl = dia, l = ml, tp = M[1], r = W - mr, b = H - M[3]; x._bal = [k, c.width, c.height, cl] + ''; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    const au = k === 42 ? im('halo', '') : null; if (!i.pronta || au && !au.pronta) { if (!dn) { const eh = x._bal; pinta.espera(k).then(() => x._bal === eh && pinta(x, k, t, esc, 1, dia)) } return }
    const w = i.naturalWidth, h = i.naturalHeight / 2, s = Math.min(s0, (r - l) / (ce - e + d - cd + 8), (b - tp) / (cc - cm + bx - cb + 4));
    // colunas e linhas: canto, trecho liso, canto. Os números são da imagem; os outros, da tela
    const X = [0, ce, cd, w], Y = [0, cc, cb, h], U = [l - e * s, l + (ce - e) * s, r - (d - cd) * s, r + (w - d) * s].map(v => Math.round(v * esc)), V = [tp - cm * s, tp + (cc - cm) * s, b - (bx - cb) * s, b + (h - bx) * s].map(v => Math.round(v * esc));
    const nove = (g, y0) => { g.imageSmoothingQuality = 'high'; for (let a = 0; a < 3; a++) for (let q = 0; q < 3; q++) { const f = a === 1 ? 1 : 0, j = q === 1 ? 1 : 0; g.drawImage(i, X[a] + f, y0 + Y[q] + j, X[a + 1] - X[a] - 2 * f, Y[q + 1] - Y[q] - 2 * j, U[a], V[q], U[a + 1] - U[a], V[q + 1] - V[q]) } };
    TA = tela(TA, c.width, c.height); nove(TA, h); TA.globalCompositeOperation = 'source-in'; TA.fillStyle = cl ? claro : BAL[k][1]; TA.fillRect(0, 0, c.width, c.height); TA.globalCompositeOperation = 'source-atop'; const g = TA.createLinearGradient(0, tp * esc, 0, b * esc); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cl ? 'rgba(60,40,30,.05)' : 'rgba(0,0,0,.28)');   // fundo chapado, sem brilho de vidro
    TA.fillStyle = g; TA.fillRect(0, 0, c.width, c.height); TA.globalCompositeOperation = 'source-over';
    TB = tela(TB, c.width, c.height); const ry = tp + 25, B = TB; nove(B, 0); if (au) { const c = Math.min(32, U[2] / esc - U[1] / esc - 6), q = c * au.naturalHeight / au.naturalWidth; if (c > 14) { B.imageSmoothingQuality = 'high'; B.drawImage(au, ((l + r) / 2 - c / 2) * esc, (tp + 2.2 - q) * esc, c * esc, q * esc) } }   // a auréola fica no meio da borda e nunca estica
    // menos na Fogueira, o bico é a própria moldura que dobra para fora, sem emenda; o fundo do balão vai até a ponta
    if (b - tp > 36 && k !== 1) { const e = (LADO[k] || 17.2) * s, f = l + e + 1.3 * s, m = l + e / 2, y = ry + 2, linha = (C, q) => { C.moveTo(m, y + 9.5); C.bezierCurveTo(m - .4, y + 3.5, l - 5, y - 2.5, l - 10.5 + q, y - 5.6); C.bezierCurveTo(l - 6, y - 6.8, m - 2, y - 7, m, y - 10) }; B.setTransform(esc, 0, 0, esc, 0, 0); B.lineJoin = 'round'; B.lineCap = 'butt';
      B.globalCompositeOperation = 'destination-out'; B.fillRect(l - 1.5, y - 8.6, f - l + 2.2, 17); B.globalCompositeOperation = 'source-over';
      TA.save(); TA.setTransform(esc, 0, 0, esc, 0, 0); TA.beginPath(); linha(TA, 1); TA.lineTo(f + 3, y - 10); TA.lineTo(f + 3, y + 9.5); TA.closePath(); TA.globalCompositeOperation = 'destination-over'; TA.fillStyle = cl ? claro : BAL[k][1]; TA.fill(); TA.restore();
      for (const [c, w] of [[fio, e], [cor, e * .6], [brilho, e * .21]]) { B.beginPath(); linha(B, 0); B.strokeStyle = c; B.lineWidth = w; B.stroke() } B.setTransform(1, 0, 0, 1, 0, 0) }
    else if (b - tp > 36) { const f = l + Math.max(1.8, 7.4 * s); B.setTransform(esc, 0, 0, esc, 0, 0); B.beginPath(); B.moveTo(l + .5, ry + 6.5); B.bezierCurveTo(l - 1, ry - 1, l - 5, ry - 6.5, l - 10.5, ry - 8.5); B.bezierCurveTo(l - 6, ry - 10.5, l - 2, ry - 11, l + .5, ry - 12.5); B.strokeStyle = fio; B.lineWidth = 2; B.lineJoin = B.lineCap = 'round'; B.stroke(); B.lineTo(f, ry - 12.5); B.lineTo(f, ry + 6.5); B.closePath(); B.fillStyle = cor; B.fill(); B.beginPath(); B.moveTo(f - .6, ry - 9.6); B.bezierCurveTo(l - 2, ry - 9.4, l - 5, ry - 8.9, l - 8, ry - 8.3); B.strokeStyle = brilho; B.lineWidth = 1.1; B.stroke(); B.setTransform(1, 0, 0, 1, 0, 0) }   // o rabinho nasce da própria borda
    x.save(); x.shadowColor = cl ? 'rgba(60,48,40,.28)' : 'rgba(0,0,0,.5)'; x.shadowBlur = 7 * esc; x.shadowOffsetY = 2.5 * esc; x.drawImage(TA.canvas, 0, 0); x.restore();
    x.save(); if (!cl && k < ANTIGOS && k !== 1) { x.shadowColor = luz; for (let g = 0; g < 8; g++) { x.shadowOffsetX = Math.cos(g * .7854) * .8 * esc; x.shadowOffsetY = Math.sin(g * .7854) * .8 * esc; x.drawImage(B.canvas, 0, 0) } x.shadowColor = 'transparent'; x.drawImage(TA.canvas, 0, 0) }   // filete nítido e só por fora: o miolo cobre o de dentro
    else if (!cl) { x.shadowColor = luz + ([40, 41, 49, 55].includes(k) ? '5c' : 'c0'); x.shadowBlur = 2 * esc; if ([6, 43, 44, 46, 51, 54].includes(k)) { x.shadowColor = luz; x.drawImage(B.canvas, 0, 0) } } x.drawImage(B.canvas, 0, 0); x.restore();   // os de traço escuro levam o fio de luz em dobro
  }
  /* desenha já e, quando o personagem termina de chegar, desenha de novo sozinho */
  function pinta(x, k, t, esc, dn, dia = document.documentElement.classList.contains('claro')) {
    if (INT[k]) return inteiro(x, k, t, esc, dn, dia); if (!R[k - ANTIGOS]) return; const c = x.canvas, cl = dia, [f, cor, luz, fundo, de] = R[k - ANTIGOS], px = f === 'pixel', W = c.width / esc, H = c.height / esc, [ML, MT, MR, MB] = M, l = ML, tp = MT, r = W - MR, b = H - MB, p = forma(f, l, tp, r, b);
    x._bal = [k, c.width, c.height, cl] + ''; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(esc, 0, 0, esc, 0, 0); x.lineJoin = px ? 'miter' : 'round'; x.lineCap = px ? 'butt' : 'round';
    // bicho e objeto apoiados na borda, na parte reta (dono, 28/12: "mal encaixadas"): nada mais fica em cima da quina nem do rabinho
    const A = im(k, '-a'), B = im(k, '-b'), solo = tp + (f === 'nuvem' ? -2 : f === 'dentada' ? 0 : f === 'caco' ? 2 : 1), curto = r - l < 150, luzes = () => { x.imageSmoothingQuality = 'high'; if (!cl) { x.shadowColor = k === 24 ? '#cdb8ff' : 'rgba(255,240,222,.75)'; x.shadowBlur = (k === 24 ? 3.4 : 2.4) * esc } }; let onde = null, obj = null;
    if (A && A.pronta) { const [i0, i1, pe, espia] = PES[k]; let h = (espia ? 27 : f === 'nuvem' ? 21.500 : 24.5) / pe, w = h * A.naturalWidth / A.naturalHeight; if (w > 42) { h *= 42 / w; w = 42 } const a = Math.min(r - 13 - i1 * w, r + 1 - w); onde = [a, solo - h * pe + (espia ? .5 : 0), w, h, a + i0 * w, a + i1 * w, espia] }
    if (B && B.pronta && OBJ[k] && onde && !curto) { const [m, h] = OBJ[k], w = h * B.naturalWidth / B.naturalHeight; obj = [m, onde[0] - w - 4, solo - h, w, h] }
    const atrasDele = () => { x.save(); luzes(); if (onde && onde[6]) x.drawImage(A, ...onde.slice(0, 4)); x.restore() }; atrasDele();
    x.save(); x.shadowColor = cl ? 'rgba(60,48,40,.28)' : 'rgba(0,0,0,.5)'; x.shadowBlur = 7 * esc; x.shadowOffsetY = 2.5 * esc; x.fillStyle = cl ? fundo : BAL[k][1]; x.fill(p); x.restore();
    x.save(); x.clip(p); const g = x.createLinearGradient(0, tp, 0, b); if (px) { x.fillStyle = cl ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.07)'; x.fillRect(l, tp, r - l, 7) } else { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cl ? 'rgba(60,40,30,.06)' : 'rgba(0,0,0,.26)'); x.fillStyle = g; x.fillRect(0, 0, W, H) }
    x.globalAlpha = cl ? .38 : .34; x.strokeStyle = x.fillStyle = cor; x.lineWidth = 1.2; x.globalAlpha *= .5; if (DENTRO[de]) DENTRO[de](x, l, tp, r, b);
     x.globalAlpha = 1;
    // duas linhas: a de cor, por dentro da borda, e um fio claro
    x.strokeStyle = luz; x.globalAlpha = cl ? .95 : .5; x.lineWidth = px ? 12 : 10.5; x.stroke(p); x.globalAlpha = 1; x.strokeStyle = cl ? fundo : BAL[k][1]; x.lineWidth = px ? 6 : 8.4; if (!px) x.stroke(p); x.strokeStyle = cor; x.lineWidth = px ? 6 : 5; x.stroke(p); x.restore();
    x.strokeStyle = cl ? 'rgba(40,28,30,.85)' : '#0b0a0d'; x.lineWidth = px ? 1.6 : 1.4; x.stroke(p);
    if (de === 'rebites') for (let a = l + 26; a < r - 40; a += 24) for (const y of [tp + 2.6, b - 2.6]) { x.fillStyle = '#2a2c33'; x.beginPath(); x.arc(a, y, 2.7, 0, 7); x.fill(); x.fillStyle = '#e9edf4'; x.beginPath(); x.arc(a - .5, y - .5, 1.5, 0, 7); x.fill() }   // placa de ferro rebitada
    // a sombra de quem está de pé cai na borda; depois, eles
    const pisa = (a, c) => { x.save(); x.clip(p); x.fillStyle = cl ? 'rgba(40,20,30,.42)' : 'rgba(0,0,0,.6)'; x.beginPath(); x.roundRect(a + 2, solo - .5, Math.max(4, c - a - 4), 2, 1); x.fill(); x.restore() };
    if (obj) pisa(obj[1] + 1, obj[1] + obj[3] - 1); if (onde && !onde[6]) pisa(onde[4], onde[5]);
    // o fio de luz não passa por baixo dos pés: ali o bicho encosta na borda
    const solta = (I, q, pes) => { x.save(); if (pes && !cl) { x.save(); x.beginPath(); x.rect(0, 0, W, solo - 2.5); x.clip(); luzes(); x.drawImage(I, ...q); if ([24, 32, 35].includes(k)) { x.drawImage(I, ...q); x.drawImage(I, ...q) }; x.restore() } else if (!pes) luzes(); x.imageSmoothingQuality = 'high'; x.drawImage(I, ...q); x.restore() };
    if (obj) solta(B, obj.slice(1), true);
    if (onde && !onde[6]) solta(A, onde.slice(0, 4), true); if (onde && onde[6]) for (const g of [.36, .56]) { const X = onde[0] + onde[2] * g; x.fillStyle = '#2b2350'; x.fillRect(X, solo - 1.5, 4.5, 2.5); x.fillRect(X, solo + 1, 1.2, 1.6); x.fillRect(X + 3.3, solo + 1, 1.2, 1.6) }
    if (!dn && !(A.pronta && B.pronta)) { const eh = x._bal; Promise.all([A.vez, B.vez]).then(() => x._bal === eh && pinta(x, k, t, esc, 1, dia)) }
  }
  pinta.alto = k => k >= 0;   // quem tem figura saindo por cima da borda pede mais folga
  pinta.espera = k => !INT[k] ? Promise.resolve(1) : k === 42 ? Promise.all([im('in-42', '').vez, im('halo', '').vez]).then(l => l.every(Boolean)) : im('in-' + k, '').vez;   // o chat só tira o balão comum quando o desenho chegou
  return pinta;
})();
