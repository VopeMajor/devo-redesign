/* Brasão das Corporações em gravura de aço: camadas pintadas (img-corp/), montadas por máscara. Nada é desenhado aqui.
   ordem: ornamento → campo (cor + damasco gravado, recortado pela forma) → aro → figura → rachadura (Necro). */
(function () {
  const B = new URL('../img-corp/', document.currentScript.src).href;
  const { CORES } = CORP, M = window.BRASAO_META || {};
  const inicial = n => { const p = String(n || '').trim().split(/\s+/).filter(x => x.length > 2); return ((p[0] || String(n || '').trim())[0] || '?').toLocaleUpperCase('pt-BR') };
  const letra = c => { const l = String(c || 'C').normalize('NFD')[0].toUpperCase(); return /[A-Z]/.test(l) ? l : 'C' };
  const faixas = {   // a segunda cor por cima da primeira
    partido: 'linear-gradient(90deg,transparent 50%,#000 50%)', cortado: 'linear-gradient(transparent 50%,#000 50%)',
    quartelado: 'conic-gradient(#000 25%,transparent 0 50%,#000 0 75%,transparent 0)', banda: 'linear-gradient(45deg,transparent 39%,#000 39% 61%,transparent 61%)',
    faixa: 'linear-gradient(transparent 38%,#000 38% 62%,transparent 62%)', chaveirao: 'conic-gradient(from 137deg at 50% 30%,#000 86deg,transparent 0)' };
  const metal = c => `linear-gradient(150deg,${c[1]},${c[2]} 45%,${c[3]})`;
  window.BRASAO = function (b, { necro = false, alt = '', cls = '' } = {}) {
    const f = b.forma || 'escudo', m = M[f] || { cx: 50, cy: 50, s: 46, x: 20, y: 15, w: 60, h: 70 }, c1 = CORES[b.cor] || CORES.aco, div = b.divisao || 'pleno', c2 = CORES[b.cor2] || c1;
    const fig = b.simbolo && b.simbolo !== 'inicial' ? `fig-${b.simbolo}` : `let-${letra(b.inicial)}`, orn = b.ornamento && b.ornamento !== 'nenhum', url = n => `url(${B}${n}.webp)`;
    return `<span class="brs ${cls}${orn ? ' com-orn' : ''}${necro ? ' necro' : ''}" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'} style="--bf:${url('campo-' + f)};--bx:${m.x}%;--by:${m.y}%;--bw:${m.w}%;--bh:${m.h}%;--fx:${m.cx}%;--fy:${m.cy}%;--fs:${m.s}%">
${orn ? `<img class="br-o" src="${B}orn-${b.ornamento}.webp" alt="" draggable="false">` : ''}<span class="br-e"><span class="br-c"><i style="background:${metal(c1)}"></i>${div !== 'pleno' ? `<i class="d2" style="background:${metal(c2)};-webkit-mask-image:${faixas[div]};mask-image:${faixas[div]}"></i>` : ''}<i class="dm" style="background-image:${url('damasco')}"></i></span><img class="br-a" src="${B}aro-${f}.webp" alt="" draggable="false">${b.simbolo === 'nada' ? '' : `<img class="br-f" src="${B}${fig}.webp" alt="" draggable="false">`}${necro ? `<img class="br-r" src="${B}racha.webp" alt="" draggable="false">` : ''}</span></span>`;
  };
  window.BRASAO.inicial = inicial;
  window.BRASAO.vazio = () => `<span class="brs br-vz" aria-hidden="true"><span class="br-e"><img class="br-a" src="${B}aro-escudo.webp" alt="" draggable="false"></span></span>`;
})();
