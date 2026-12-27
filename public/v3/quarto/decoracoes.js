/* DEVO v3 · as decorações do antiquário na sala em pixel: cada uma tem o seu lugar. Quem escolhe é a pessoa, na loja do telefone.
   Arte e medidas: prova-sistema/visitas-arte/pix (faz.py e mao.py). As de chão ocupam espaço e entram na ordem de quem passa. */
window.DECORA = (() => {
  // [x, y] do desenho na sala; `base`: até onde vai no chão; `bloq`: o que não se atravessa
  const D = {
    prateleira: { p: [313, 90] }, telefone: { p: [289, 112] }, 'chao-poltrona': { p: [383, 192] },
    'mascara-de-porcelana': { p: [175, 33] }, 'relogio-de-parede': { p: [287, 30] }, 'cruz-de-madeira': { p: [90, 47] }, 'replica-de-espada': { p: [326, 32] },
    'vaso-de-flores-artificiais': { p: [125, 95] }, 'coroa-de-espinhos': { p: [318, 76], prat: true }, 'incensario-de-bronze': { p: [360, 63], prat: true },
    'estatua-de-orangotango': { p: [455, 256], base: 329, bloq: [461, 314, 503, 330] },   // no pedestal, no canto
    'tabuleiro-de-xadrez': { p: [50, 227] },
    'poltrona-de-veludo': { p: [366, 208], base: 318, bloq: [372, 296, 434, 320] },        // de lado, virada para a TV
    'televisao-de-tubo': { p: [196, 275], base: 338, bloq: [208, 320, 270, 341] },        // de costas, junto da quarta parede
    'maquina-de-fliperama': { p: [80, 106], base: 187, bloq: [90, 172, 132, 188] },       // entre a porta e a janela
  };
  const img = {}, pega = id => img[id] ||= Object.assign(new Image(), { src: `/v3/quarto/decoracoes/${id}.webp` });
  const pronta = id => { const i = pega(id); return i.complete && i.naturalWidth ? i : null };
  const postas = () => { const d = VISITANTES.D; if (!d) return []; const l = d.decoracoes.filter(x => x.posta && D[x.id]).map(x => x.id); return [...(l.some(id => D[id].prat) ? ['prateleira'] : []), ...(l.includes('poltrona-de-veludo') ? ['chao-poltrona'] : []), 'telefone', ...l] };
  const poe = (g, id) => { const i = pronta(id); if (i) g.drawImage(i, D[id].p[0], D[id].p[1]) };
  const halo = (g, x, y, r, cor, a) => { g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${cor},${a.toFixed(3)})`); q.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over' };
  const acaso = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s) };
  /* o que se mexe em cada uma (com movimento reduzido, a imagem parada basta) */
  const VIDA = {
    'relogio-de-parede': (g, t) => { const a = Math.sin(t / 480) * .34, x = 301.5 + Math.sin(a) * 15, y = 58 + Math.cos(a) * 12; g.fillStyle = '#2a0f0c'; g.fillRect(293, 62, 17, 13); g.fillStyle = '#8a5a26'; for (let k = 4; k < 12; k += 1) g.fillRect(Math.round(301 + Math.sin(a) * k), 58 + k, 1, 1); g.fillStyle = '#c98a3a'; g.fillRect(Math.round(x) - 2, Math.round(y), 4, 4); g.fillStyle = '#ffdf96'; g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 1, 1) },
    'incensario-de-bronze': (g, t) => { for (let k = 0; k < 5; k++) { const u = (t / 3800 + k / 5) % 1, y = 76 - u * 15, x = 372 + Math.sin(u * 6 + k * 2 + t / 1500) * (1.5 + u * 4); g.fillStyle = `rgba(236,214,196,${(.3 * (1 - u)).toFixed(3)})`; g.fillRect(Math.round(x), Math.round(y), u > .5 ? 3 : 2, 2) } },
    'poltrona-de-veludo': (g, t, v) => { const n = v ? Math.sin(t / 900) * .02 : 0; halo(g, 377, 222, 42, '255,170,80', .18 + n); halo(g, 380, 270, 30, '255,150,70', .09 + n) },
    // de costas para quem joga: a imagem não se vê, só o clarão frio que ela joga no tapete
    'televisao-de-tubo': (g, t, v) => {
      const q = Math.floor(t / 130), c = v && acaso(Math.floor(t / 2600)) > .72 && t % 2600 < 190 ? 0 : 1, f = (v ? acaso(q) * .07 : .03) * c;   // de vez em quando a imagem cai e o clarão some
      halo(g, 238, 280, 54, '150,190,205', .2 * c + f); halo(g, 250, 262, 34, '130,170,190', .07 * c + f * .6);
      if (c) { g.fillStyle = `rgba(176,206,214,${(.3 + f * 2).toFixed(3)})`; g.fillRect(212, 288, 52, 1) }   // o fio de luz no tampo
    },
    // a fileira marcha, o canhão atira e o letreiro oscila como lâmpada velha
    'maquina-de-fliperama': (g, t, v) => {
      const X = 106, Y = 130, k = v ? Math.floor(t / 520) : 0; g.fillStyle = '#081310'; g.fillRect(X, Y, 14, 16);
      ['#a98f52', '#7a9a82', '#9c6148'].forEach((cor, l) => { g.fillStyle = cor; for (let i = 0; i < 4; i++) { const x = X + 1 + i * 3 + k % 2, y = Y + 1 + l * 3; g.fillRect(x, y, 2, 1); g.fillRect(x + (k + l) % 2, y + 1, 1, 1) } });
      g.fillStyle = '#7fae8c'; for (const x of [1, 6, 11]) g.fillRect(X + x, Y + 12, 2, 1); const n = v ? Math.abs((t / 130 | 0) % 20 - 10) : 5; g.fillStyle = '#e8e0c0'; g.fillRect(X + 1 + n, Y + 15, 2, 1);
      if (v) { const u = (t / 60 | 0) % 11; g.fillStyle = '#fff2c8'; g.fillRect(X + 7, Y + 14 - u, 1, 1) }
      const f = v && acaso(Math.floor(t / 110)) > .93 ? .1 : 0; halo(g, 115, 116, 28, '255,180,90', .1 - f * .6); halo(g, 113, 138, 18, '130,220,180', .05);
    },
  };
  return {
    postas, carrega: () => postas().forEach(pega),
    bloq: () => postas().filter(id => D[id].bloq).map(id => D[id].bloq),
    // parede e mesas primeiro; as de chão entram na fila de quem está mais embaixo na tela
    parede(g, t, vivo) { for (const id of postas()) if (!D[id].base) { poe(g, id); if (vivo && VIDA[id] && pronta(id)) VIDA[id](g, t, vivo) } },
    fila: (g, t, vivo, P) => postas().filter(id => D[id].base).map(id => ({ y: D[id].base, f: () => { const [x, y] = D[id].p, i = pronta(id), some = P && i && id === 'poltrona-de-veludo' && P.y < D[id].base && P.y > y + 50 && P.x > x + 4 && P.x < x + i.width - 6; g.globalAlpha = some ? .55 : 1; poe(g, id); g.globalAlpha = 1;   // quem passa atrás da poltrona continua à vista
      if (VIDA[id] && pronta(id)) VIDA[id](g, t, vivo) } })),
    tem: id => postas().includes(id),
    // o móvel antigo que a decoração substitui não volta a ser desenhado por cima de quem passa
    some: r => r[0] < 438 && postas().includes('poltrona-de-veludo'),
    chave: () => postas().filter(pronta).join(),
  };
})();
