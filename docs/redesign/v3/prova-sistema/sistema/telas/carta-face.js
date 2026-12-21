/* A face da carta: moldura art nouveau dourada sobre papel creme, borda de papel na cor da raridade.
   Tudo desenhado num quadro de 360×800; os textos ficam em HTML por cima, nas mesmas medidas. */
(function () {
  const W = 360, H = 800;
  const pos = (x, y, w, h) => `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`;
  const PAPEL = { comum: ['#9aa5b5', '#6c7889'], incomum: ['#4fae93', '#2c7a65'], rara: ['#4b8fd6', '#2b5f9e'], ultra_rara: ['#f2a23a', '#d9761c'], lendaria: ['#d64563', '#9c1f3b'] };
  const esp = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // espelha um caminho no eixo do meio (x → 360 − x)
  const par = (d, attrs) => `<path d="${d}" ${attrs}/><path d="${d}" transform="matrix(-1 0 0 1 ${W} 0)" ${attrs}/>`;
  // estrela de n pontas
  const estrela = (cx, cy, n, R, r, rot = -90) => {
    let p = []; for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; p.push((cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1)) }
    return 'M' + p.join('L') + 'Z';
  };

  const ICONES = {
    livro: '<path d="M-15 -8C-9 -11 -4 -10 0 -6C4 -10 9 -11 15 -8V9C9 6 4 7 0 10C-4 7 -9 6 -15 9Z"/><path d="M0 -6V10M-12 -4C-8 -6 -5 -5 -3 -3M-12 0C-8 -2 -5 -1 -3 1M12 -4C8 -6 5 -5 3 -3M12 0C8 -2 5 -1 3 1"/>',
    relogio: '<circle r="10.5"/><circle r="8" stroke-width=".8"/><circle cy="-13.5" r="2.4"/><path d="M0 -6V0L4.5 3"/><path d="M-1.2 -16.5h2.4" stroke-width="1.4"/><g stroke-width=".9"><path d="M0 -8v1.6M8 0h-1.6M0 8v-1.6M-8 0h1.6"/></g>',
    rosa: `<path d="${estrela(0, 0, 4, 14, 3.4)}"/><path d="${estrela(0, 0, 4, 8.5, 2.6, -45)}" stroke-width=".9"/><circle r="2"/><path d="M0 -14V14M-14 0H14" stroke-width=".6"/>`,
    Tempo: '<path d="M-8 -13H8M-8 13H8"/><path d="M-6 -13C-6 -4 5 -2 5.5 0C5 2 -6 4 -6 13M6 -13C6 -4 -5 -2 -5.5 0C-5 2 6 4 6 13"/><path d="M-3 9.5H3L0 6Z" fill="currentColor"/>',
    Defesa: '<path d="M0 -14L12 -9V0C12 7 6 11 0 14C-6 11 -12 7 -12 0V-9Z"/><path d="M0 -9V9M-7 -1H7" stroke-width="1"/>',
    Ataque: '<path d="M-11 11L7 -7"/><path d="M7 -7L12 -12L5 -9.5" /><path d="M-5 1L1 7M-11 11L-13.5 13.5"/>',
    Trapaça: '<path d="M-14 -5C-8 -10 8 -10 14 -5C13 4 7 9 0 6C-7 9 -13 4 -14 -5Z"/><path d="M-9 -2C-7 -4 -4 -4 -3 -2M3 -2C4 -4 7 -4 9 -2"/>',
    'Informação': '<path d="M-14 0C-8 -9 8 -9 14 0C8 9 -8 9 -14 0Z"/><circle r="4.5"/><circle r="1.6" fill="currentColor"/>'
  };
  const icone = (nome, x, y) => `<g transform="translate(${x} ${y})" class="ic">${ICONES[nome] || ICONES.rosa}</g>`;

  // a moldura (o mesmo desenho em toda carta; o papel de fora muda com a raridade)
  function moldura(r) {
    const [p1, p2] = PAPEL[r] || PAPEL.rara;
    const janela = 'M46 498V132C46 94 92 82 132 76C152 73 165 63 180 46C195 63 208 73 228 76C268 82 314 94 314 132V498Z';
    const fora = 'M37 507V130C37 86 88 70 130 64C150 61 162 50 180 30C198 50 210 61 230 64C272 70 323 86 323 130V507';
    return `<svg class="mold" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
<defs>
 <linearGradient id="cfOuro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".28" stop-color="#e7b54c"/><stop offset=".55" stop-color="#9d6812"/><stop offset=".8" stop-color="#f3d27a"/><stop offset="1" stop-color="#8a5a0c"/></linearGradient>
 <linearGradient id="cfOuroV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a0"/><stop offset=".45" stop-color="#d9a23c"/><stop offset="1" stop-color="#8f5d10"/></linearGradient>
 <radialGradient id="cfCreme" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fbf3e0"/><stop offset=".7" stop-color="#f1e3c3"/><stop offset="1" stop-color="#e2cc9f"/></radialGradient>
 <radialGradient id="cfPapel" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="${p1}"/><stop offset="1" stop-color="${p2}"/></radialGradient>
 <linearGradient id="cfFogo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c0263f" stop-opacity="0"/><stop offset=".55" stop-color="#d8423a"/><stop offset="1" stop-color="#f3b13e"/></linearGradient>
 <filter id="cfGrao" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.18"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <filter id="cfSombra" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="1.2" stdDeviation=".8" flood-color="#3b230a" flood-opacity=".55"/></filter>
 <clipPath id="cfJanela"><path d="${janela}"/></clipPath>
</defs>
<rect width="${W}" height="${H}" rx="24" fill="url(#cfPapel)"/>
<rect width="${W}" height="${H}" rx="24" fill="#000" filter="url(#cfGrao)"/>
<rect x="15" y="15" width="330" height="770" rx="16" fill="url(#cfCreme)"/>
<rect x="15" y="15" width="330" height="770" rx="16" fill="#000" filter="url(#cfGrao)" opacity=".35"/>
<rect x="21" y="21" width="318" height="758" rx="12" fill="none" stroke="#b98a3a" stroke-opacity=".55" stroke-width=".8"/>
<g class="arte-g" clip-path="url(#cfJanela)"><rect x="40" y="40" width="280" height="470" fill="#1a1433"/><image class="arte" x="40" y="40" width="280" height="470" preserveAspectRatio="xMidYMid slice"/>
 <rect x="40" y="40" width="280" height="470" fill="none" stroke="#1a0f05" stroke-opacity=".5" stroke-width="10"/></g>
<g filter="url(#cfSombra)">
 ${par('M150 58C126 50 98 52 66 36C70 46 84 54 98 58C82 60 70 58 54 52C70 66 104 70 146 68Z', 'fill="url(#cfFogo)" opacity=".9"')}
 ${par('M152 54C122 44 96 46 70 28C86 50 116 58 150 62Z', 'fill="url(#cfOuro)"')}
 <path d="${fora}" fill="none" stroke="url(#cfOuro)" stroke-width="2.2"/>
 <path d="${janela}" fill="none" stroke="url(#cfOuro)" stroke-width="5.5"/>
 <path d="${janela}" fill="none" stroke="#5a3a0c" stroke-width=".9" transform="translate(180 272) scale(.985 .994) translate(-180 -272)"/>
 ${par('M62 96C46 84 34 80 31 64C29 50 42 44 49 52C55 59 48 66 42 62', 'fill="none" stroke="url(#cfOuro)" stroke-width="2.4" stroke-linecap="round"')}
 ${par('M46 150C30 160 26 178 32 196', 'fill="none" stroke="url(#cfOuro)" stroke-width="1.4" stroke-linecap="round"')}
 ${par('M46 470C34 478 30 492 38 502C44 510 54 506 52 498', 'fill="none" stroke="url(#cfOuro)" stroke-width="2" stroke-linecap="round"')}
 <circle cx="180" cy="46" r="31" fill="#1f1844" stroke="url(#cfOuro)" stroke-width="3.5"/>
 <circle cx="180" cy="46" r="25" fill="none" stroke="url(#cfOuro)" stroke-width="1"/>
 <circle cx="180" cy="46" r="27.8" fill="none" stroke="#f3d27a" stroke-width=".6" stroke-dasharray="1.2 2.4"/>
 <path d="${estrela(180, 46, 4, 23, 5)}" fill="url(#cfOuro)" stroke="#5a3a0c" stroke-width=".6"/>
 <path d="${estrela(180, 46, 4, 14, 3.6, -45)}" fill="url(#cfOuroV)" stroke="#5a3a0c" stroke-width=".5"/>
 <path d="M180 39L184 46L180 53L176 46Z" fill="#e0304f" stroke="#5a0f1f" stroke-width=".6"/><path d="M180 39L184 46L180 45Z" fill="#fff" opacity=".6"/>
 ${[30, 330].map(x => `<path d="${estrela(x, 300, 6, 19, 8)}" fill="url(#cfOuro)" stroke="#5a3a0c" stroke-width=".7"/><path d="${estrela(x, 300, 6, 10, 4.4)}" fill="none" stroke="#5a3a0c" stroke-width=".6"/><circle cx="${x}" cy="300" r="2.2" fill="#e0304f"/>`).join('')}
</g>
<g filter="url(#cfSombra)">
 ${par('M58 512L30 504C22 516 22 536 30 552L58 556', 'fill="url(#cfOuroV)" stroke="#5a3a0c" stroke-width=".8"')}
 ${par('M30 504C16 496 10 512 18 522C24 530 34 524 30 516', 'fill="url(#cfOuro)" stroke="#5a3a0c" stroke-width=".8"')}
 ${par('M58 512L44 522L58 524Z', 'fill="#7a4e0c"')}
 <path d="M58 512Q180 498 302 512V556Q180 542 58 556Z" fill="url(#cfOuroV)" stroke="#5a3a0c" stroke-width="1"/>
 <path d="M64 517Q180 504 296 517M64 551Q180 537 296 551" fill="none" stroke="#fff6cf" stroke-opacity=".7" stroke-width=".8"/>
</g>
<g class="tab" fill="none" stroke="url(#cfOuro)">
 <rect x="44" y="572" width="272" height="194" stroke-width="2"/>
 <rect x="48" y="576" width="264" height="186" stroke-width=".7"/>
 <path d="M44 650H316M44 722H316M134.7 576V650M225.3 576V650M122 650V762" stroke-width="1.1"/>
</g>
${[[44, 572], [316, 572], [44, 650], [316, 650], [44, 722], [316, 722], [44, 766], [316, 766], [134.7, 650], [225.3, 650], [122, 722]].map(([x, y]) => `<path d="${estrela(x, y, 4, 7, 1.8)}" fill="url(#cfOuro)" stroke="#5a3a0c" stroke-width=".4"/>`).join('')}
<g filter="url(#cfSombra)"><circle cx="180" cy="770" r="13" fill="url(#cfCreme)"/><path d="M187 760A12 12 0 1 0 187 780A9 9 0 1 1 187 760Z" fill="url(#cfOuro)" stroke="#5a3a0c" stroke-width=".6"/></g>
<g class="ics" fill="none" stroke="#4a3220" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" color="#4a3220">
 ICONES_AQUI
</g>
</svg>`;
  }

  window.CARTA_FACE = function (c, arte, RN, peso) {
    const svg = moldura(c.r).replace('ICONES_AQUI', icone('livro', 89.3, 612) + icone('relogio', 180, 614) + icone('rosa', 270.7, 612) + icone(c.t, 83, 690));
    const pips = [1, 2, 3, 4].map(k => `<i class="${k <= peso ? 'on' : ''}"></i>`).join('');
    const nota = c.fl ? `“${esp(c.fl)}”` : c.id.startsWith('xadrez_') ? 'Coleção Xadrez' : '';
    return `${svg.replace('class="arte"', `class="arte" href="${arte}"`)}
<div class="cf-t nome" style="${pos(62, 512, 236, 42)}"><span>${esp(c.n)}</span></div>
<div class="cf-t cel" style="${pos(48, 578, 86, 70)}"><small>Arquétipo</small><b>${esp(c.arq || '—')}</b></div>
<div class="cf-t cel" style="${pos(137, 578, 86, 70)}"><small>Natureza</small><b>${esp(c.nat || '—')}</b></div>
<div class="cf-t cel" style="${pos(227, 578, 86, 70)}"><small>Raridade</small><b>${RN[c.r]}</b></div>
<div class="cf-t cel f" style="${pos(48, 652, 74, 68)}"><small>Função</small><b>${esp(c.t)}</b></div>
<div class="cf-t ef" style="${pos(128, 654, 182, 66)}"><p>${esp(c.ef)}</p></div>
<div class="cf-t cel p" style="${pos(48, 724, 74, 40)}"><small>Peso</small><span class="pp">${pips}</span></div>
<div class="cf-t nota" style="${pos(128, 724, 182, 38)}"><p>${nota}</p></div>`;
  };
})();
