/* A carta (moldura pintada aprovada em 22/12): arte na janela, nome na fita, quadro com os dados.
   CARTA_FACE(c, arte, RN, peso) → a frente; CARTA_COSTAS(r) → o verso; CARTA_MINI(c, arte, r) → a lâmina pequena (sem quadro). Tudo mede pela largura (cqw). */
(function () {
  const B = new URL('../img-carta/', document.currentScript.src).href, esc = s => String(s), M = r => ['comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional'].includes(r) ? r : 'comum';   // os textos já chegam limpos (PONTE.cat)
  const IC = {
    livro: '<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2z" fill="#fff6dc"/><path d="M12 7v13M6 8.500c1.500 0 2.500.4 3.500 1M6 12c1.500 0 2.500.4 3.500 1M18 8.500c-1.500 0-2.500.4-3.500 1M18 12c-1.500 0-2.500.4-3.500 1M3 5v13"/>',
    relogio: '<circle cx="12" cy="14" r="7.800" fill="#fff6dc"/><path d="M12 9.500V14l3 2M12 6V4M9.800 3.200h4.400M12 7.600v.8M12 19.600v.8M5.600 14h.8M17.600 14h.8M18 6.500l1.500 1.500"/>',
    rosa: '<path d="M6 6l3.500 3M18 6l-3.500 3M6 18l3.500-3M18 18l-3.500-3"/><path d="M12 1.500l2 8.500 8.500 2-8.500 2-2 8.500-2-8.500L1.500 12l8.500-2z" fill="#f0c558"/><path d="M12 1.500V12h10.500M12 22.500V12H1.500" opacity=".55"/>',
    Tempo: '<path d="M7.500 2.500c0 6 3.600 6.500 3.600 9.500s-3.600 3.500-3.600 9.500h9c0-6-3.600-6.500-3.600-9.500s3.600-3.500 3.600-9.500z" fill="#fff6dc"/><path d="M6 2.500h12M6 21.500h12"/><path d="M9.400 6.500h5.200L12 10zM9 20.500c.6-2 1.800-3 3-3.600 1.200.6 2.400 1.600 3 3.600z" fill="#c98a22" stroke="none"/>',
    Defesa: '<path d="M12 2l8 3v6c0 5-3.500 8.500-8 11-4.500-2.500-8-6-8-11V5z" fill="#fff6dc"/><path d="M12 2v20c4.500-2.500 8-6 8-11V5z" fill="#d9ae55" stroke="none" opacity=".7"/><path d="M12 5.500v13M7 10h10"/>',
    Ataque: '<path d="M8 16L18.500 5.500 21 3l-1 4L9.500 17.500z" fill="#fff6dc"/><path d="M6.500 12.500l5 5M8.500 15.500L4 20M3 19l2 2M18.500 5.500L9 15"/>',
    'Trapaça': '<path d="M2 8c5-4 15-4 20 0-1 8-5 11-10 8C7 19 3 16 2 8z" fill="#fff6dc"/><path d="M5.500 10.500c1.500-1.600 3.500-1.600 4.500.2-1.500 1.200-3.200 1.200-4.500-.2zM18.500 10.500c-1.500-1.600-3.500-1.600-4.500.2 1.500 1.200 3.200 1.200 4.500-.2z" fill="#7a3b12"/>',
    'Informação': '<path d="M2 12c5-7 15-7 20 0-5 7-15 7-20 0z" fill="#fff6dc"/><circle cx="12" cy="12" r="3.700" fill="#d9a23c"/><circle cx="12" cy="12" r="1.300" fill="#3c2410" stroke="none"/><path d="M12 3.200V1.500M5.500 5L4.300 3.600M18.500 5l1.200-1.400"/>'
  };
  const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n] || IC.rosa}</svg>`;
  const z = (x0, y0, x1, y1, cls, h) => `<div class="cp-z ${cls}" style="left:${(x0 / 8.5).toFixed(2)}%;top:${(y0 / 18.5).toFixed(2)}%;width:${((x1 - x0) / 8.5).toFixed(2)}%;height:${((y1 - y0) / 18.5).toFixed(2)}%">${h}</div>`;
  const cel = (x0, y0, x1, y1, rot, i, v) => z(x0, y0, x1, y1, PONTE.cru(String(v)).length > 18 ? 'cel dl' : 'cel', `<small>${rot}</small>${ic(i)}<b>${esc(v)}</b>`);
  let n = 0;
  window.CARTA_ARQ = c => c.arq;
  window.CARTA_COSTAS = (r = 'nada') => `<img class="cp-costas" src="${B}verso-${r === 'nada' ? r : M(r)}.webp" alt="" draggable="false">`;
  window.CARTA_MINI = (c, arte, r) => arte ? `<span class="cp-mini"><img class="a" src="${arte}" alt="" loading="lazy" decoding="async" draggable="false"><img class="m" src="${B}mini-${M(r || c.r)}.webp" alt="" draggable="false"></span>` : `<span class="cp-mini costas"><img class="m" src="${B}verso-nada-m.webp" alt="" draggable="false"></span>`;
  window.CARTA_FECHADA = (c, arte) => arte ? `<span class="cp-mini fechada"><img class="a" src="${arte}" alt="" loading="lazy" decoding="async" draggable="false"><img class="m" src="${B}fechada-${M(c.r)}.webp" alt="" draggable="false"></span>` : CARTA_MINI(c, arte);
  window.CARTA_FACE = function (c, arte, RN, peso) {
    const id = 'cpF' + (++n), t = PONTE.cru(c.ef).length, fs = t < 60 ? 3.35 : t < 85 ? 3 : t < 106 ? 2.75 : 2.45, tf = PONTE.cru(c.fl || '').length, max = Math.max(4, peso);
    return `<div class="cp"><img class="cp-arte" src="${arte}" alt="" draggable="false"><img class="cp-mold" src="${B}face-${M(c.r)}.webp" alt="" draggable="false">
<svg class="cp-nome" viewBox="0 0 850 1850" aria-hidden="true"><path id="${id}" d="M165 1212Q425 1148 685 1212" fill="none"/><text font-size="${PONTE.cru(c.n).length > 22 ? 38 : PONTE.cru(c.n).length > 17 ? 46 : 52}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc(c.n)}</textPath></text></svg>
${cel(86, 1360, 304, 1474, 'Arquétipo', 'livro', CARTA_ARQ(c))}${cel(318, 1360, 534, 1474, 'Natureza', 'relogio', c.nat || '—')}${cel(546, 1360, 764, 1474, 'Raridade', 'rosa', RN[c.r])}
${cel(86, 1490, 234, 1602, 'Função', c.t, c.t)}${z(262, 1488, 754, 1604, 'ef', `<p style="font-size:${fs}cqw">${esc(c.ef)}</p>`)}
${z(86, 1614, 234, 1722, 'cel', `<small>Peso</small><span class="pp">${Array.from({ length: max }, (_, k) => `<i class="${k < peso ? 'on' : ''}"></i>`).join('')}</span>`)}${z(262, 1614, 754, 1712, 'nota', `<p${tf > 52 ? ' style="font-size:2.45cqw"' : ''}>${c.fl ? `“${esc(c.fl)}”` : c.col ? 'Coleção ' + c.col : ''}</p>`)}</div>`;
  };
})();
