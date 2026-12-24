/* Anúncios no Início: uma faixa pequena acima do painel, só quando há anúncio (dono, 24/12).
   A lista é a mesma da Mesa › Anúncios (MESA.casa.quadro): os escritos pela equipe e os eventos dos próximos 14 dias. */
(function () {
  const { SOM } = SIS, AR = new URL('../../../../../public/images/calendario/', document.baseURI).href, IR = { record: 'votos' };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M4.5 9.5L7 12l-2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"/></svg>';
  const nomeApp = k => (MESA.casa.APPS.find(a => a[0] === k) || [])[1];

  SIS.faixaAnuncios = el => {
    const L = window.MESA?.casa?.quadro?.() || []; if (!L.length) return null;
    const holo = el.querySelector('.holo'), f = document.createElement('div'); let i = 0, tempo = null, deu = 0;
    f.className = 'anu'; f.setAttribute('role', 'region'); f.setAttribute('aria-label', 'Anúncios');
    f.innerHTML = `<button type="button" class="anu-b" aria-haspopup="dialog"><i aria-hidden="true"></i><span class="anu-t"></span></button>${L.length > 1 ? `<button type="button" class="anu-p" aria-label="Próximo anúncio"><b></b>${seta}</button>` : ''}<span class="so-leitor" role="status"></span>`;
    const bt = f.querySelector('.anu-b'), tx = f.querySelector('.anu-t'), pr = f.querySelector('.anu-p');
    const pinta = () => { const a = L[i]; f.querySelector('i').innerHTML = `<img src="${a.arte ? `${AR}${a.arte}-256.webp` : MESA.casa.figAnuncio(a)}" alt=""${a.arte ? ' class="ch"' : ''}>`; tx.innerHTML = `<small>${esc(a.k)}</small><b>${esc(a.t)}</b>`; if (pr) { pr.querySelector('b').textContent = `${i + 1}/${L.length}`; pr.setAttribute('aria-label', `${i + 1}/${L.length}, próximo anúncio`) } };
    const vai = n => { i = (n + L.length) % L.length; pinta(); if (!SIS.calmo.matches) [f.querySelector('i'), tx].forEach(n => n.animate([{ opacity: 0, transform: 'translateX(10px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.9,.2,1)' })); const px = L[(i + 1) % L.length]; if (px.arte) new Image().src = `${AR}${px.arte}-256.webp` };
    /* passa sozinha só uma volta; tocar ou focar a faixa para de vez */
    const para = () => { clearInterval(tempo); tempo = null };
    /* conta só o tempo livre: qualquer bloqueio zera os 7 s */
    let livre = 0; if (L.length > 1 && !SIS.calmo.matches) tempo = setInterval(() => { if (document.hidden || f.matches(':hover') || document.querySelector('.veu') || el.classList.contains('antes')) { livre = 0; return } if (++livre < 7) return; livre = 0; vai(i + 1); if (++deu >= L.length) para() }, 1000);
    f.addEventListener('pointerdown', para); f.addEventListener('focusin', para);
    if (pr) pr.onclick = () => { vai(i + 1); SOM.tocar('passa', .5); f.querySelector('[role=status]').textContent = `${i + 1} de ${L.length}: ${L[i].t}` };
    bt.onclick = () => janela(L, i, n => { i = n; pinta() }, bt);
    pinta(); holo.prepend(f); holo.classList.add('com-anu');
    return para;
  };

  /* o anúncio inteiro */
  function janela(L, i, volta, origem) {
    if (document.querySelector('.veu')) return;
    const v = document.createElement('div'); v.className = 'veu'; let fechando = false; const nasceu = performance.now();
    v.innerHTML = `<section class="jan aviso anu-j sis-janela" role="dialog" aria-modal="true" aria-labelledby="anT" aria-describedby="anQ" tabindex="-1" hidden><span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><h2 id="anT">Anúncios</h2><article class="ks-qd" id="anQ" aria-live="polite"></article>${L.length > 1 ? `<div class="anu-pg"><button type="button" class="vt" aria-label="Anterior">${seta}</button><b></b><button type="button" class="fr" aria-label="Próximo">${seta}</button></div>` : ''}<div class="botoes"></div></section>`;
    const j = v.querySelector('.jan'), q = v.querySelector('.ks-qd');
    const pinta = () => { const a = L[i], n = nomeApp(a.app); q.style.cssText = a.arte ? `--i:url(${AR}${a.arte}-512.webp)` : ''; q.innerHTML = `${a.arte ? '' : `<img src="${MESA.casa.figAnuncio(a)}" alt="">`}<small>${esc(a.k)}</small><h3>${esc(a.t)}</h3><p>${esc(a.x)}</p>${L.length > 1 ? `<i class="so-leitor">${i + 1} de ${L.length}</i>` : ''}`; const pg = v.querySelector('.anu-pg b'); if (pg) pg.textContent = `${i + 1} / ${L.length}`; v.querySelector('.botoes').innerHTML = `<button type="button" class="bt" data-f><span>Fechar</span></button>${n ? `<button type="button" class="bt sim" data-ir><span>Abrir ${esc(n)}</span></button>` : ''}` };
    const adianta = () => { const n = L[(i + 1) % L.length]; if (n.arte) new Image().src = `${AR}${n.arte}-512.webp` };
    const passa = d => { i = (i + d + L.length) % L.length; pinta(); adianta(); SOM.tocar('passa', .5) };
    const fecha = depois => { if (fechando) return; fechando = true; removeEventListener('hashchange', some); SIS.fechar(j, () => { v.remove(); volta(i); if (origem.isConnected) origem.focus({ preventScroll: true }); depois && depois() }) };
    const some = () => { fechando = true; v.remove(); SIS.inerte?.(false) };
    v.onclick = e => { if (e.detail && performance.now() - nasceu < 450) return; if (e.target === v) return fecha(); const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('vt')) passa(-1); else if (b.classList.contains('fr')) passa(1); else if ('f' in b.dataset) fecha(); else if ('ir' in b.dataset) { SOM.tocar('confirma'); const k = L[i].app; fecha(() => { location.hash = '#' + (IR[k] || k) }) } };
    v.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); fecha() } if (e.key === 'Tab') { const b = [...v.querySelectorAll('button')], k = b.indexOf(document.activeElement); e.preventDefault(); b[k < 0 ? (e.shiftKey ? b.length - 1 : 0) : (k + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus() } };
    addEventListener('hashchange', some); pinta(); adianta(); document.body.append(v); SIS.abrir(j, 'abre'); j.focus({ preventScroll: true });
  }
})();
