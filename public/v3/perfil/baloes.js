/* Balões de mensagem (dono, 28/12/2026: "veja balões de chat do plato e do ragnarok origin"). Corpo liso com forma própria e rabinho,
   desenhado aqui; no canto de cima pousa um personagem e no de baixo um objeto (bal/<k>-a.webp e -b.webp). Tudo em 2D, sem laço.
   Os 16 primeiros são os de borda ornada (GBLA, em emblemas.js), mantidos a pedido do dono; os de bicho começam no 16.
   A ordem é guardada no servidor: balão novo entra sempre no FIM. BAL[k] = [nome, fundo, cor do texto no escuro]. */
const BAL = [['Temporal', '#1a1730', '#efedff'], ['Fogueira', '#2a0f10', '#fff3e6'], ['Firmamento', '#151233', '#f1eeff'], ['Vitral', '#241a14', '#fff7ea'], ['Selo azul', '#0f1b38', '#eaf1ff'], ['Poção', '#0f2110', '#f0ffe6'], ['Sangria', '#26070d', '#ffeef0'], ['Jardim', '#240d14', '#fff1f2'], ['Ferraria', '#1b1c21', '#f2f3f6'], ['Terminal', '#07161f', '#e9fbff'], ['Lapidado', '#2a0814', '#ffeef1'], ['Caco', '#191b26', '#f6f8ff'], ['Mecanismo', '#21170f', '#fff8ea'], ['Sussurro', '#06201f', '#e8fffb'], ['Couro de cobra', '#211708', '#fff6e2'], ['Totalidade', '#120a0a', '#fff3e4'],
  ['Gato da lua', '#22335a', '#eef5ff'], ['Corvo mensageiro', '#2a1822', '#ffeef2'], ['Fantasminha', '#2f2450', '#f6f0ff'], ['Rato da sorte', '#1e3226', '#f2faf0'], ['Coelho das horas', '#47202f', '#fff0f5'], ['Morcego', '#211f3d', '#f1eeff'], ['Sapo coroado', '#17382e', '#ecfff2'], ['Galo da manhã', '#3d2611', '#fff6e2'],
  ['Corvo na chuva', '#1f1a3a', '#efedff'], ['Diabinho', '#34120f', '#fff3e6'], ['Gato na lua', '#171640', '#f1eeff'], ['Coruja de vitral', '#2b2016', '#fff7ea'], ['Carteiro', '#12204a', '#eaf1ff'], ['Sapo boticário', '#2a1540', '#f8efff'], ['Morcego da gota', '#2c0812', '#ffeef0'], ['Coelho jardineiro', '#2a1017', '#fff1f2'], ['Javali ferreiro', '#202127', '#f2f3f6'], ['Monitor', '#081c26', '#e9fbff'], ['Rato do rubi', '#320a1a', '#ffeef1'], ['Gato do espelho', '#1a2130', '#eef4ff'], ['Passarinho de corda', '#2e1c10', '#fff4e4'], ['Fantasma da lanterna', '#10292b', '#eafffb'], ['Cobra de cartola', '#2c220c', '#fff8e2'], ['Raposa do eclipse', '#2c160c', '#fff1e4'],
  // de cantos: quatro peças do mesmo tema em volta de um corpo macio (peças nos moldes das mais procuradas do Discord e do Plato)
  ['Lobo da lua', '#1d2748', '#eef4ff'], ['Asas de fada', '#3a2146', '#fff0fb'], ['Auréola', '#322a20', '#fffaf0'], ['Alcateia', '#0f1830', '#eaf1ff'], ['Rosas negras', '#200a10', '#ffeef0'], ['Sede de sangue', '#2b050b', '#ffeceb'], ['Nunca mais', '#141a2c', '#edf2ff'], ['Raposa da aurora', '#152c38', '#eafffa'],
  ['Gata de laço', '#240f18', '#fff0f3'], ['Coelha de laço', '#43222f', '#fff2f6'], ['Diaba', '#31060f', '#ffeeee'], ['Renda vitoriana', '#19161c', '#f8f3f6'], ['Mãos de osso', '#221d1c', '#fff8ec'], ['Olhos na sombra', '#170f28', '#f4eeff'], ['Valsa', '#1a1c48', '#f1f0ff'], ['Cristaleira', '#1f2c42', '#f0f8ff']];
BAL.length = 40;   // os de cantos (40 em diante) entram quando os desenhos ficarem prontos
const GBL = (() => {
  // forma, linha de fora, linha clara, fundo no tema claro, desenho de dentro
  const R = [
    ['pixel', '#7f9fd8', '#ffffff', '#edf4ff', 'pontos'], ['pixel', '#c22a48', '#ffd9df', '#ffeff1', 'pontos'], ['pixel', '#9c84d6', '#ffffff', '#f5f0ff', 'pontos'], ['pixel', '#6fa27c', '#f0fff2', '#eef8f0', 'pontos'], ['pixel', '#ee93ac', '#ffffff', '#fff0f4', 'pontos'], ['pixel', '#7d6cc0', '#e6e0ff', '#f1eeff', 'pontos'], ['pixel', '#7cc49a', '#f0fff5', '#ecfaf1', 'pontos'], ['pixel', '#e6b552', '#fffbe8', '#fff7e4', 'pontos'],
    // formas lisas, para os balões com personagem
    ['nuvem', '#8b7fe0', '#cfc7ff', '#efecff', 'chuva'], ['chama', '#ee6a24', '#ffc36a', '#fff0e0', 'brasas'], ['placa', '#d9b765', '#fff0c0', '#edf0ff', 'estrelas'], ['arco', '#c98a3c', '#ffe0a0', '#fff2e6', 'losangos'], ['carta', '#5b86e6', '#e9dcc0', '#eaf1ff', 'envelope'], ['redondo', '#9a72d8', '#e0c4ff', '#f5edff', 'bolhas'], ['gotas', '#c81e40', '#ff8a9c', '#ffecee', 'nada'], ['placa', '#d2496a', '#ffc2cc', '#fff0f2', 'galhos'], ['corte', '#8d929c', '#eceff4', '#eff1f4', 'rebites'], ['tela', '#2ea6c4', '#a4f1ff', '#e4f8fc', 'linhas'], ['gema', '#e04a90', '#ffc4de', '#ffeaf4', 'facetas'], ['caco', '#9fb4d0', '#ffffff', '#eff5fc', 'riscos'], ['dentada', '#b98638', '#ffe0a0', '#fff4e0', 'engrenagem'], ['nuvem', '#6fcfc4', '#d6fff8', '#e6faf6', 'nevoa'], ['escama', '#c69a3c', '#ffe6a4', '#fdf4dc', 'escamas'], ['placa', '#e2822c', '#ffe0ac', '#fff1e0', 'raios'],
    // de cantos: no fim, a costura por dentro da borda e se as peças de cima nascem atrás do corpo
    ['macio', '#9fb9ee', '#ffffff', '#eef4ff', 'estrelas', 1, 1], ['macio', '#ee9fd0', '#ffe9f8', '#fff0f9', 'bolhas', 1, 1], ['macio', '#d9b46a', '#fff4d2', '#fffaf0', 'raios', 0, 0], ['macio', '#6f8cc8', '#d8e4ff', '#edf2fc', 'estrelas', 0, 0], ['macio', '#a81f3a', '#ff9db0', '#fff0f2', 'galhos', 0, 0], ['pingo', '#c0142e', '#ff8f98', '#ffeceb', 'nada', 0, 0], ['macio', '#7a8fc4', '#d6e0ff', '#eef2fb', 'riscos', 0, 0], ['macio', '#4cc4b4', '#d0fff4', '#e8fbf7', 'nevoa', 1, 1],
    ['macio', '#c03a5c', '#ffc6d2', '#fff0f3', 'pontos', 1, 1], ['babado', '#ee8fb0', '#ffffff', '#fff1f6', 'pontos', 1, 1], ['macio', '#d8283e', '#ffb0a8', '#ffeeec', 'brasas', 0, 1], ['babado', '#b8a4b4', '#ffffff', '#f7f3f6', 'losangos', 1, 0], ['macio', '#d8c49c', '#fff8e4', '#fbf5ea', 'riscos', 0, 0], ['pingo', '#8d5fe0', '#dcc4ff', '#f4eeff', 'nevoa', 0, 0], ['macio', '#7d86f0', '#dfe0ff', '#f1f0ff', 'bolhas', 1, 0], ['macio', '#8fc4ea', '#ffffff', '#eff7ff', 'facetas', 1, 0]];
  const M = [16, 25, 12, 14], ANTIGOS = 16, CANTOS = 40, acaso = n => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5; return v - Math.floor(v) };
  /* o contorno do corpo; o rabinho sai do lado esquerdo, na altura do nome */
  function forma(f, l, t, r, b) {
    const p = new Path2D(), w = r - l, h = b - t, ry = Math.min(t + 24, b - 8), rab = () => { p.lineTo(l, ry + 4); p.quadraticCurveTo(l - 3, ry - 5, l - 11, ry - 9); p.quadraticCurveTo(l - 4, ry - 10, l, ry - 9) };
    if (f === 'macio' || f === 'babado' || f === 'pingo') {   // corpo de almofada: cantos largos; embaixo reto, em babado ou escorrendo
      const c = Math.min(h / 2, 19); p.moveTo(l + c, t); p.lineTo(r - c, t); p.bezierCurveTo(r - c * .3, t, r, t + c * .3, r, t + c); p.lineTo(r, b - c); p.bezierCurveTo(r, b - c * .3, r - c * .3, b, r - c, b);
      if (f === 'babado') { const n = Math.max(3, Math.round((w - 2 * c) / 13)), s = (w - 2 * c) / n; for (let k = n; k > 0; k--) { const x = l + c + s * k; p.bezierCurveTo(x + 1, b + 8.5, x - s - 1, b + 8.5, x - s, b) } }
      if (f === 'pingo') for (let k = 0, x = r - c - 8; x > l + c + 14; k++, x -= 17 + 12 * acaso(k + 5)) { const e = 3.6 + 2 * acaso(k), d = 5 + 7 * acaso(k + 8); p.lineTo(x + e + 3, b); p.bezierCurveTo(x + e, b, x + e, b + 2, x + e, b + d - e); p.bezierCurveTo(x + e, b + d + 1, x - e, b + d + 1, x - e, b + d - e); p.bezierCurveTo(x - e, b + 2, x - e, b, x - e - 3, b) }
      p.lineTo(l + c, b); p.bezierCurveTo(l + c * .3, b, l, b - c * .3, l, b - c); if (h > 46) rab(); p.lineTo(l, t + c); p.bezierCurveTo(l, t + c * .3, l + c * .3, t, l + c, t);
    } else if (f === 'redondo' || f === 'tela' || f === 'gotas' || f === 'chama' || f === 'arco') {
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
  /* o desenho de dentro: fica embaixo, à direita, e some antes de chegar no texto */
  const DENTRO = {
    nada() {}, pontos(x, l, t, r, b) { for (let j = 0; j < 4; j++) for (let k = 0; k < 9 - j * 2; k++) x.fillRect(r - 12 - k * 9 - (j % 2) * 4.5, b - 11 - j * 6, 3, 3) },
    chuva(x, l, t, r, b) { for (let k = 0; k < 9; k++) { const a = r - 10 - k * 13, c = b - 8 - 16 * acaso(k); x.beginPath(); x.moveTo(a, c - 9); x.lineTo(a - 4, c); x.stroke() } },
    brasas(x, l, t, r, b) { for (let k = 0; k < 13; k++) { const a = r - 8 - 110 * acaso(k), c = b - 6 - 26 * acaso(k + 20), s = 1 + 1.8 * acaso(k + 9); x.beginPath(); x.moveTo(a, c - s * 1.6); x.lineTo(a + s, c); x.lineTo(a, c + s * 1.6); x.lineTo(a - s, c); x.fill() } },
    estrelas(x, l, t, r, b) { const P = [[14, 14], [38, 24], [60, 12], [84, 22], [104, 10]]; x.beginPath(); P.forEach(([a, c], k) => k ? x.lineTo(r - a, b - c) : x.moveTo(r - a, b - c)); x.stroke(); P.forEach(([a, c], k) => { const s = 2.6 + (k % 2) * 1.6; x.beginPath(); for (let q = 0; q < 8; q++) { const g = q * Math.PI / 4, z = q % 2 ? s * .32 : s; x.lineTo(r - a + z * Math.sin(g), b - c - z * Math.cos(g)) } x.fill() }) },
    losangos(x, l, t, r, b) { for (let k = 0; k < 7; k++) for (let j = 0; j < 2; j++) { const a = r - 12 - k * 16 - j * 8, c = b - 8 - j * 9; x.beginPath(); x.moveTo(a, c - 9); x.lineTo(a + 8, c); x.lineTo(a, c + 9); x.lineTo(a - 8, c); x.closePath(); x.stroke() } },
    envelope(x, l, t, r, b) { x.beginPath(); x.moveTo(l, b); x.lineTo(l + (r - l) * .5, b - Math.min(26, (b - t) * .45)); x.lineTo(r, b); x.stroke() },
    bolhas(x, l, t, r, b) { for (let k = 0; k < 9; k++) { const s = 1.8 + 4 * acaso(k + 2); x.beginPath(); x.arc(r - 10 - 100 * acaso(k), b - 8 - 22 * acaso(k + 12), s, 0, 7); x.stroke() } },
    galhos(x, l, t, r, b) { x.beginPath(); x.moveTo(r - 6, b - 8); x.bezierCurveTo(r - 40, b - 22, r - 70, b + 2, r - 112, b - 10); x.stroke(); for (let k = 0; k < 6; k++) { const a = r - 18 - k * 16, c = b - 12 - (k % 2 ? 6 : 0), v = k % 2 ? -1 : 1; x.beginPath(); x.moveTo(a, c); x.quadraticCurveTo(a - 7, c - 7 * v, a - 13, c - 2 * v); x.quadraticCurveTo(a - 6, c + 2 * v, a, c); x.fill() } },
    rebites(x, l, t, r, b) { for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(r - 8 - k * 9, b - 6); x.lineTo(r - 22 - k * 9, b - 24 + k * 2); x.stroke() } },
    linhas(x, l, t, r, b) { for (let y = t + 5; y < b - 3; y += 4) x.fillRect(l + 5, y, r - l - 10, .8) },
    facetas(x, l, t, r, b) { x.beginPath(); x.moveTo(r, b - 30); x.lineTo(r - 28, b - 14); x.lineTo(r - 20, b); x.moveTo(r - 28, b - 14); x.lineTo(r - 74, b - 9); x.lineTo(r - 60, b); x.moveTo(r - 74, b - 9); x.lineTo(r - 116, b); x.stroke() },
    riscos(x, l, t, r, b) { x.beginPath(); x.moveTo(r - 2, b - 22); x.lineTo(r - 24, b - 12); x.lineTo(r - 34, b); x.moveTo(r - 24, b - 12); x.lineTo(r - 52, b - 17); x.lineTo(r - 80, b - 4); x.moveTo(r - 52, b - 17); x.lineTo(r - 60, b - 28); x.stroke() },
    engrenagem(x, l, t, r, b) { for (const [a, c, s, n] of [[r - 26, b - 6, 22, 12], [r - 62, b - 2, 13, 9]]) { x.beginPath(); for (let k = 0; k < n * 4; k++) { const g = k / n / 4 * 6.2832, z = k % 4 < 2 ? s : s * .8; x.lineTo(a + z * Math.cos(g), c + z * Math.sin(g)) } x.closePath(); x.stroke(); x.beginPath(); x.arc(a, c, s * .36, 0, 7); x.stroke() } },
    nevoa(x, l, t, r, b) { for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(r - 6 - k * 10, b - 8 - k * 7); x.bezierCurveTo(r - 34, b - 18 - k * 7, r - 58, b + 2 - k * 7, r - 104 + k * 16, b - 10 - k * 7); x.stroke() } },
    escamas(x, l, t, r, b) { for (let j = 0; j < 4; j++) for (let k = 0; k < 10 - j * 2; k++) { x.beginPath(); x.arc(r - 8 - k * 12 - (j % 2) * 6, b - 6 - j * 7, 7, .15, 2.99); x.stroke() } },
    raios(x, l, t, r, b) { x.beginPath(); for (let k = 0; k < 11; k++) { const g = Math.PI + .12 + k * .14; x.moveTo(r - 8 + 20 * Math.cos(g), b - 2 + 20 * Math.sin(g)); x.lineTo(r - 8 + (k % 2 ? 48 : 70) * Math.cos(g), b - 2 + (k % 2 ? 48 : 70) * Math.sin(g)) } x.stroke(); x.beginPath(); x.arc(r - 8, b - 2, 15, 0, 7); x.stroke() }
  };
  const IM = new Map(), q = typeof window !== 'undefined' && window.DEVO_V ? '?v=' + window.DEVO_V : '';
  const im = (k, l) => { const n = k + l; if (!IM.has(n)) { const i = new Image(); i.pronta = 0; i.vez = new Promise(ok => { i.onload = () => { i.pronta = 1; ok() }; i.onerror = () => ok() }); i.src = `/v3/perfil/bal/${n}.webp${q}`; IM.set(n, i) } return IM.get(n) };
  /* desenha já e, quando o personagem termina de chegar, desenha de novo sozinho */
  function pinta(x, k, t, esc, dn, dia = document.documentElement.classList.contains('claro')) {
    if (k < ANTIGOS) return typeof GBLA === 'function' && (x.setTransform(1, 0, 0, 1, 0, 0), x._bal = '', GBLA(x, k, t, esc)); if (!R[k - ANTIGOS]) return; const c = x.canvas, cl = dia, [f, cor, luz, fundo, de, cost, atras] = R[k - ANTIGOS], cantos = k >= CANTOS, px = f === 'pixel', W = c.width / esc, H = c.height / esc, [ML, MT, MR, MB] = M, l = ML, tp = MT, r = W - MR, b = H - MB, p = forma(f, l, tp, r, b);
    x._bal = [k, c.width, c.height, cl] + ''; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(esc, 0, 0, esc, 0, 0); x.lineJoin = px ? 'miter' : 'round'; x.lineCap = px ? 'butt' : 'round';
    // as quatro peças de canto: as que nascem atrás (orelhas, asas) vão antes do corpo
    const Q = cantos ? ['-a', '-b', '-c', '-d'].map(l => im(k, l)) : [], poe = q => { const i = Q[q]; if (!i.pronta) return; let h = q < 2 ? 30 : 25, w = h * i.naturalWidth / i.naturalHeight; const mx = r - l < 120 ? 28 : 38; if (w > mx) { h *= mx / w; w = mx } x.imageSmoothingQuality = 'high'; x.save(); if (!cl) { x.shadowColor = 'rgba(255,240,222,.6)'; x.shadowBlur = 1.8 * esc } x.drawImage(i, q % 2 ? r - w + (atras && q < 2 ? -9 : 6) : l + (atras && q < 2 ? 9 : -9), q < 2 ? tp + (atras ? 7 : 11) - h : b + 11 - h, w, h); x.restore() };
    if (atras) { poe(0); poe(1) }
    x.save(); x.shadowColor = cl ? 'rgba(60,48,40,.28)' : 'rgba(0,0,0,.5)'; x.shadowBlur = 7 * esc; x.shadowOffsetY = 2.5 * esc; x.fillStyle = cl ? fundo : BAL[k][1]; x.fill(p); x.restore();
    x.save(); x.clip(p); const g = x.createLinearGradient(0, tp, 0, b); if (px) { x.fillStyle = cl ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.07)'; x.fillRect(l, tp, r - l, 7) } else { g.addColorStop(0, cl ? 'rgba(255,255,255,.75)' : luz + '2e'); g.addColorStop(.45, cl ? 'rgba(255,255,255,.2)' : luz + '00'); g.addColorStop(1, cor + (cl ? '2a' : '30')); x.fillStyle = g; x.fillRect(0, 0, W, H) }
    x.globalAlpha = cl ? .38 : .34; x.strokeStyle = x.fillStyle = cor; x.lineWidth = 1.2; if (de === 'linhas') x.globalAlpha *= .5; DENTRO[de](x, l, tp, r, b); x.globalAlpha = 1;
    // duas linhas: a de cor, por dentro da borda, e um fio claro
    x.strokeStyle = luz; x.globalAlpha = cl ? .95 : .5; x.lineWidth = px ? 12 : 10.5; x.stroke(p); x.globalAlpha = 1; x.strokeStyle = cl ? fundo : BAL[k][1]; x.lineWidth = px ? 6 : 8.4; if (!px) x.stroke(p); x.strokeStyle = cor; x.lineWidth = px ? 6 : 5; x.stroke(p); x.restore();
    x.strokeStyle = cl ? 'rgba(40,28,30,.85)' : '#0b0a0d'; x.lineWidth = px ? 1.6 : 1.4; x.stroke(p);
    if (cost && b - tp > 24) { x.save(); const q = forma('macio', l + 7, tp + 7, r - 7, b - 7); x.beginPath(); x.rect(l + 6, tp + 6, r - l - 12, b - tp - 12); x.clip(); x.strokeStyle = cor; x.globalAlpha = cl ? .7 : .6; x.lineWidth = 1.3; x.setLineDash([4.5, 3.6]); x.stroke(q); x.restore() }   // costura
    if (f === 'babado') for (let n = Math.max(3, Math.round((r - l - 38) / 13)), s = (r - l - 38) / n, q = 0; q < n; q++) { x.fillStyle = cl ? 'rgba(60,30,44,.5)' : 'rgba(10,6,10,.6)'; x.beginPath(); x.arc(l + 19 + s * (q + .5), b + 2.6, 1.5, 0, 7); x.fill() }   // furinhos da renda
    if (cantos) { if (!atras) { poe(0); poe(1) } poe(2); poe(3); if (!dn && Q.some(i => !i.pronta)) { const eh = x._bal; Promise.all(Q.map(i => i.vez)).then(() => x._bal === eh && pinta(x, k, t, esc, 1, dia)) } return }
    if (de === 'rebites') for (let a = l + 26; a < r - 40; a += 24) for (const y of [tp + 2.6, b - 2.6]) { x.fillStyle = '#2a2c33'; x.beginPath(); x.arc(a, y, 2.7, 0, 7); x.fill(); x.fillStyle = '#e9edf4'; x.beginPath(); x.arc(a - .5, y - .5, 1.5, 0, 7); x.fill() }   // placa de ferro rebitada
    // o enfeite do canto de baixo e quem pousa em cima
    const A = im(k, '-a'), B = im(k, '-b'); x.imageSmoothingQuality = 'high'; const curto = r - l < 120; if (!cl) { x.shadowColor = 'rgba(255,240,222,.75)'; x.shadowBlur = 2.4 * esc }   // bicho escuro em balão escuro ganha um fio de luz
   
    if (B.pronta) { const h = 21, w = h * B.naturalWidth / B.naturalHeight, z = Math.min(1, 24 / w); x.drawImage(B, l - 13, b - 10 + h * (1 - z) / 2, w * z, h * z) }
    if (A.pronta) { let h = curto ? 27 : 30, w = h * A.naturalWidth / A.naturalHeight; if (w > 42) { h *= 42 / w; w = 42 } x.drawImage(A, r - w + 4, tp + 9 - h, w, h) }
    x.shadowColor = 'transparent';
    if (!dn && !(A.pronta && B.pronta)) { const eh = x._bal; Promise.all([A.vez, B.vez]).then(() => x._bal === eh && pinta(x, k, t, esc, 1, dia)) }
  }
  return pinta;
})();
