/* PRÉVIA (não é a tela): Início com o NPC no centro. Só para o dono ver antes de construir. */
(function () {
  const { ICONE, EST } = SIS, O = window.SIS_ORN || {};
  const el = document.querySelector('.miolo .tela'); if (!el) return;
  el.classList.add('pv-npc');
  const F = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const FB = F + '<span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span>';
  // círculo de invocação atrás do NPC
  let c = '<svg class="circ" viewBox="0 0 600 600" aria-hidden="true"><defs><radialGradient id="pvHalo"><stop offset="0" stop-color="var(--fio)" stop-opacity=".34"/><stop offset=".55" stop-color="var(--fio2)" stop-opacity=".1"/><stop offset="1" stop-color="var(--fio2)" stop-opacity="0"/></radialGradient></defs><circle cx="300" cy="300" r="300" fill="url(#pvHalo)"/>';
  c += '<g fill="none" stroke="var(--fio)"><circle cx="300" cy="300" r="282" stroke-opacity=".5" stroke-width="1.4"/><circle cx="300" cy="300" r="272" stroke-opacity=".35" stroke-dasharray="2 6"/><circle cx="300" cy="300" r="236" stroke-opacity=".45"/><circle cx="300" cy="300" r="228" stroke-opacity=".25" stroke-width="6"/><circle cx="300" cy="300" r="170" stroke-opacity=".3"/>';
  c += '<path d="M300 64L504 418H96z M300 536L96 182H504z" stroke-opacity=".22"/></g><g class="gira">';
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, x = 300 + Math.cos(a) * 254, y = 300 + Math.sin(a) * 254; c += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 10 + 90)})" stroke="var(--fio)" stroke-opacity=".55" fill="none"><path d="M0 -6V6${i % 3 ? 'M-3 -2L3 2' : 'M-4 -6L4 -6M-3 4L3 6'}"/></g>` }
  c += '</g>';
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = 300 + Math.cos(a) * 282, y = 300 + Math.sin(a) * 282; c += `<path d="M${x} ${y - 7}l6 7-6 7-6-7z" fill="${i % 2 ? 'var(--fio)' : 'var(--carmim)'}"/>` }
  c += '</svg>';
  // relógio do Tempo: medalhão de metal com gemas
  const L = 2 * Math.PI * 70, f = EST.tempoMin / EST.tempoMax;
  let r = '<svg class="rel" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="pvMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fbff"/><stop offset=".35" stop-color="#7fb9de"/><stop offset=".6" stop-color="#2d5e8c"/><stop offset="1" stop-color="#bfe6ff"/></linearGradient><radialGradient id="pvVid" cx=".5" cy=".4"><stop offset="0" stop-color="#123a66"/><stop offset="1" stop-color="#030b1a"/></radialGradient></defs>';
  r += '<circle cx="100" cy="100" r="96" fill="#06101f"/><circle cx="100" cy="100" r="92" fill="none" stroke="url(#pvMet)" stroke-width="9"/><circle cx="100" cy="100" r="86" fill="url(#pvVid)" stroke="#06101f" stroke-width="2"/>';
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, l = i % 5 ? 3 : 7; r += `<line x1="${100 + Math.cos(a) * 82}" y1="${100 + Math.sin(a) * 82}" x2="${100 + Math.cos(a) * (82 - l)}" y2="${100 + Math.sin(a) * (82 - l)}" stroke="var(--fio)" stroke-opacity="${i % 5 ? .35 : .8}"/>` }
  r += `<circle cx="100" cy="100" r="70" fill="none" stroke="var(--fio-fraco)" stroke-width="7"/><circle cx="100" cy="100" r="70" fill="none" stroke="var(--fio)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${L * f} ${L}" transform="rotate(-90 100 100)" style="filter:drop-shadow(0 0 4px var(--fio))"/>`;
  [0, 90, 180, 270].forEach(d => { const a = (d - 90) * Math.PI / 180, x = 100 + Math.cos(a) * 92, y = 100 + Math.sin(a) * 92; r += `<path d="M${x} ${y - 8}l6 8-6 8-6-8z" fill="var(--carmim)" stroke="#2a0710" stroke-width=".8"/><path d="M${x} ${y - 8}l6 8-6-1z" fill="#fff" opacity=".55"/>` });
  r += '</svg>';
  const MIS = [
    ['visita', 'Receber a visita do Galo', 'Urgente · na porta', 'casa', 1],
    ['poco', 'Giros grátis no Poço', `${EST.giros} de hoje`, 'poco'],
    ['carta', 'Escolher a carta da mão', 'Cartas · 8 na coleção', 'cartas'],
    ['estagio', 'Subir a Força ao Estágio III', 'Arcanos · faltam Fragmentos', 'arcanos'],
  ];
  el.innerHTML = `
<section class="palco" aria-label="Quem está com você">
  ${c}
  <img class="npc" src="/public/images/npc/galo/sorriso.webp" alt="O Galo">
  <div class="tempo-med"><div class="rel-w">${r}<div class="rel-t"><small>Tempo no pulso</small><b>${String(Math.floor(EST.tempoMin / 60)).padStart(2, '0')}:${String(EST.tempoMin % 60).padStart(2, '0')}</b><small class="m">−1h a cada 6h</small></div></div></div>
  <div class="fala sis-janela">${F}
    <div class="nome"><span>O Galo</span><i>na porta da Casa</i></div>
    <p>O Galo está na porta da Casa.</p>
    <div class="acoes"><button class="bt">Depois</button><button class="bt sim">Atender</button></div>
  </div>
</section>
<aside class="lado">
  <section class="missoes sis-janela">${FB}
    <header class="cab"><span class="ex">${ICONE.inicio || ''}</span>Missões<span class="num">Hoje</span></header>
    <ol>${MIS.map(m => `<li class="${m[4] ? 'quente' : ''}"><button><span class="ic">${ICONE[m[3]] || ''}</span><span class="tx">${m[1]}<small>${m[2]}</small></span><span class="seta">›</span></button></li>`).join('')}</ol>
  </section>
  <section class="reg sis-janela">${F}
    <header class="cab">Registro</header>
    <ol class="log">
      <li class="quente"><time>agora</time>O Galo está na porta da Casa.</li>
      <li><time>09:12</time>Deadly Vote: o Tempo caiu <span class="menos">−2h</span>.</li>
      <li><time>08:40</time>Você recebeu <b>1 Fragmento de arcano</b>.</li>
    </ol>
  </section>
</aside>`;
})();
