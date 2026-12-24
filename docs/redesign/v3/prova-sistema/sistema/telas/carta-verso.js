/* O verso da carta (o mesmo desenho da Sala de Trocas), com a gema na cor da raridade (--rc). */
(function () {
  const roseta = (() => { let s = ''; for (let k = 0; k < 12; k++) s += `<ellipse cx="45" cy="68" rx="25" ry="9" transform="rotate(${k * 15} 45 68)"/>`; return s })();
  const canto = 'M9 22C9 14 14 9 22 9M9 16c3 0 5-2 5-5M13 26c0-6 3-9 9-9M16 9c0 3 2 5 5 5';
  const VERSO = `<svg class="verso" viewBox="0 0 90 136" aria-hidden="true" focusable="false"><defs>
<linearGradient id="cvV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#21437a"/><stop offset=".5" stop-color="#0a1731"/><stop offset="1" stop-color="#16305c"/></linearGradient>
<linearGradient id="cvB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".4" stop-color="#8d99ac"/><stop offset=".7" stop-color="#3e4a5d"/><stop offset="1" stop-color="#d4dce7"/></linearGradient>
<radialGradient id="cvG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" style="stop-color:var(--rc,#ff5c7a)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--rc,#c0163a) 45%,#04070f)"/></radialGradient>
<pattern id="cvL" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H6M0 0V6" stroke="#9fc6ff" stroke-opacity=".1" stroke-width=".6"/></pattern></defs>
<rect x="1" y="1" width="88" height="134" rx="6" fill="url(#cvV)" stroke="url(#cvB)" stroke-width="2.4"/>
<rect x="5" y="5" width="80" height="126" rx="3.5" fill="url(#cvL)" stroke="url(#cvB)" stroke-width=".9"/>
<rect x="7.5" y="7.5" width="75" height="121" rx="2.5" fill="none" stroke="#d6e2f2" stroke-opacity=".35" stroke-width=".5" stroke-dasharray="1.2 1.6"/>
<g fill="none" stroke="url(#cvB)" stroke-width="1" stroke-linecap="round"><path d="${canto}"/><path d="${canto}" transform="matrix(-1 0 0 1 90 0)"/><path d="${canto}" transform="matrix(1 0 0 -1 0 136)"/><path d="${canto}" transform="matrix(-1 0 0 -1 90 136)"/></g>
<g fill="none" style="stroke:var(--rc,#8fe3ff)" stroke-opacity=".5" stroke-width=".45">${roseta}</g>
<circle cx="45" cy="68" r="27" fill="none" stroke="url(#cvB)" stroke-width="1"/><circle cx="45" cy="68" r="23.5" fill="none" stroke="#d6e2f2" stroke-opacity=".4" stroke-width=".5"/>
<path d="M45 22v-8M45 114v8" stroke="url(#cvB)" stroke-width="1.2"/><path d="M45 11l2.4 3-2.4 3-2.4-3zM45 119l2.4 3-2.4 3-2.4-3z" fill="url(#cvB)"/>
<path d="M45 49l12 19-12 19-12-19z" fill="#0a1222" stroke="url(#cvB)" stroke-width="1.6"/>
<path d="M45 53l9 15-9 15-9-15z" fill="url(#cvG)"/><path d="M45 53l9 15H36z" fill="#fff" fill-opacity=".18"/><path d="M45 53l-4 15 4 15M45 53l4 15-4 15" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".5"/>
<path d="M40 60l3 4" stroke="#fff" stroke-opacity=".85" stroke-width="1.2" stroke-linecap="round"/></svg>`;
  let n = 0;
  window.CARTA_VERSO = () => { n++; return VERSO.replace(/\bcv([VBGL])\b/g, `cv$1${n}`) };   // cada cópia com os seus degradês: a cor da gema é a da carta
})();
