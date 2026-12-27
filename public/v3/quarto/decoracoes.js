/* DEVO v3 · as decorações do antiquário na sala em pixel: cada uma tem o seu lugar. Quem escolhe é a pessoa, na loja do telefone.
   Arte e medidas: prova-sistema/visitas-arte/pix (faz.py e mao.py). As de chão ocupam espaço e entram na ordem de quem passa. */
window.DECORA = (() => {
  // [x, y] do desenho na sala; `base`: até onde vai no chão; `bloq`: o que não se atravessa
  const D = {
    prateleira: { p: [313, 91] }, telefone: { p: [289, 112] }, 'chao-poltrona': { p: [383, 192] },
    'mascara-de-porcelana': { p: [178, 33] }, 'relogio-de-parede': { p: [287, 30] }, 'cruz-de-madeira': { p: [93, 47] }, 'replica-de-espada': { p: [321, 29] },
    'vaso-de-flores-artificiais': { p: [122, 95] }, 'coroa-de-espinhos': { p: [318, 76], prat: true }, 'incensario-de-bronze': { p: [360, 63], prat: true },
    'estatua-de-orangotango': { p: [102, 133], base: 188, bloq: [108, 174, 154, 189] },
    'tabuleiro-de-xadrez': { p: [50, 227] },
    'poltrona-de-veludo': { p: [375, 179], base: 270 },
    'televisao-de-tubo': { p: [430, 260], base: 327, bloq: [436, 306, 496, 328] },
    'maquina-de-fliperama': { p: [138, 226], base: 327, bloq: [142, 306, 186, 328] },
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
    'incensario-de-bronze': (g, t) => { for (let k = 0; k < 5; k++) { const u = (t / 3800 + k / 5) % 1, y = 70 - u * 30, x = 372 + Math.sin(u * 7 + k * 2 + t / 1500) * (1.5 + u * 5); g.fillStyle = `rgba(236,214,196,${(.3 * (1 - u)).toFixed(3)})`; g.fillRect(Math.round(x), Math.round(y), u > .5 ? 3 : 2, 2) } },
    'poltrona-de-veludo': (g, t, v) => { const n = v ? Math.sin(t / 900) * .02 : 0; halo(g, 436, 198, 44, '255,170,80', .2 + n); halo(g, 440, 262, 30, '255,150,70', .1 + n) },
    // chuvisco e a faixa que desce; o clarão frio do tubo cai no assoalho à frente
    'televisao-de-tubo': (g, t, v) => {
      if (v) {
        const q = Math.floor(t / 90); for (let k = 0; k < 44; k++) { const x = 443 + Math.floor(acaso(q * 1.3 + k) * 28), y = 289 + Math.floor(acaso(q * 2.1 + k * 1.9) * 21), c = 70 + acaso(q + k * 3.7) * 170 | 0; g.fillStyle = `rgba(${c},${c + 6},${c},.5)`; g.fillRect(x, y, 2, 1) }
        const y = 288 + (t / 80 | 0) % 23; g.fillStyle = 'rgba(240,248,240,.2)'; g.fillRect(443, y, 30, 2);
        if (acaso(Math.floor(t / 2600)) > .72 && t % 2600 < 190) { g.fillStyle = 'rgba(8,12,12,.75)'; g.fillRect(442, 288, 32, 23) }   // a interferência sem explicação
      }
      const f = v ? acaso(Math.floor(t / 130)) * .06 : 0; halo(g, 457, 300, 34, '150,190,200', .16 + f); halo(g, 460, 326, 30, '130,170,190', .1 + f);
    },
    // a fileira marcha, o canhão atira e o letreiro oscila como lâmpada velha
    'maquina-de-fliperama': (g, t, v) => {
      const k = v ? Math.floor(t / 520) : 0; g.fillStyle = '#081310'; g.fillRect(153, 255, 21, 24);
      ['#d8b766', '#9fc9a8', '#c97a56'].forEach((cor, l) => { g.fillStyle = cor; for (let i = 0; i < 4; i++) { const x = 154 + i * 5 + k % 2, y = 257 + l * 4; g.fillRect(x, y, 3, 1); g.fillRect(x + (k + l) % 2 * 2, y + 1, 1, 1); g.fillRect(x + 1, y + 1, 1, 1) } });
      g.fillStyle = '#7fae8c'; for (const x of [155, 162, 169]) g.fillRect(x, 272, 3, 2); const n = v ? Math.abs((t / 120 | 0) % 32 - 16) : 8; g.fillStyle = '#e8e0c0'; g.fillRect(154 + n, 277, 3, 1); g.fillRect(155 + n, 276, 1, 1);
      if (v) { const u = (t / 45 | 0) % 14; g.fillStyle = '#fff2c8'; g.fillRect(163, 275 - u, 1, 1) }
      const f = v && acaso(Math.floor(t / 110)) > .93 ? .1 : 0; halo(g, 164, 238, 34, '255,180,90', .22 - f); halo(g, 163, 268, 24, '130,220,180', .1);
    },
  };
  return {
    postas, carrega: () => postas().forEach(pega),
    bloq: () => postas().filter(id => D[id].bloq).map(id => D[id].bloq),
    // parede e mesas primeiro; as de chão entram na fila de quem está mais embaixo na tela
    parede(g, t, vivo) { for (const id of postas()) if (!D[id].base) { poe(g, id); if (vivo && VIDA[id] && pronta(id)) VIDA[id](g, t, vivo) } },
    fila: (g, t, vivo) => postas().filter(id => D[id].base).map(id => ({ y: D[id].base, f: () => { poe(g, id); if (VIDA[id] && pronta(id)) VIDA[id](g, t, vivo) } })),
    tem: id => postas().includes(id),
    // o móvel antigo que a decoração substitui não volta a ser desenhado por cima de quem passa
    some: r => r[0] < 438 && postas().includes('poltrona-de-veludo'),
    chave: () => postas().filter(pronta).join(),
  };
})();
