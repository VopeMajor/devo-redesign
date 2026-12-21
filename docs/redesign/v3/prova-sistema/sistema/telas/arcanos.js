/* Arcanos · a roda */
(function () {
  const { SOM, EST, ICONE } = SIS;
  const PUB = '../../../../../public/images/arcanos/', MINI = '../img/arc-128/';
  // os 22 na ordem do jogo (Justiça = VIII, Força = XI, decisão do dono)
  const AR = [['louco', 'O Louco'], ['mago', 'O Mago'], ['sacerdotisa', 'A Sacerdotisa'], ['imperatriz', 'A Imperatriz'], ['imperador', 'O Imperador'], ['hierofante', 'O Hierofante'], ['enamorados', 'Os Enamorados'], ['carro', 'O Carro'], ['justica', 'A Justiça'], ['eremita', 'O Eremita'], ['fortuna', 'A Roda da Fortuna'], ['forca', 'A Força'], ['enforcado', 'O Enforcado'], ['morte', 'A Morte'], ['temperanca', 'A Temperança'], ['diabo', 'O Diabo'], ['torre', 'A Torre'], ['estrela', 'A Estrela'], ['lua', 'A Lua'], ['sol', 'O Sol'], ['julgamento', 'O Julgamento'], ['mundo', 'O Mundo']];
  const NUM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  const CUSTO = [0, 25, 50, 100, 200, 400, 800, 1600];
  const SEUS = { forca: 2, estrela: 0 }; // prova: o jogador tem dois
  let sel = 11, giroAcum = -11 * 360 / 22;

  SIS.telas.arcanos = {
    montar(el) {
      const n = AR.length, T = new Set(), depois = (f, ms) => { const id = setTimeout(() => { T.delete(id); f() }, ms); T.add(id); return id };
      el.innerHTML = `
<div class="ar-info cascata" id="arInfo"></div>
<div class="roda-zona">
  <div class="roda-recorte"><div class="roda-caixa" id="roda">
    <svg class="aro" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="196" fill="none" stroke="var(--fio)" stroke-opacity=".25"/>
      <circle cx="200" cy="200" r="122" fill="none" stroke="var(--fio)" stroke-opacity=".3" stroke-dasharray="1 5"/>
      <path d="M200 4 l8 13 h-16z" fill="var(--carmim)"/>
    </svg>
    <svg class="aro gira" viewBox="0 0 400 400" aria-hidden="true">${Array.from({ length: 88 }, (_, i) => { const a = i / 88 * Math.PI * 2, r1 = i % 4 ? 188 : 181; return `<line x1="${(200 + Math.cos(a) * r1).toFixed(1)}" y1="${(200 + Math.sin(a) * r1).toFixed(1)}" x2="${(200 + Math.cos(a) * 194).toFixed(1)}" y2="${(200 + Math.sin(a) * 194).toFixed(1)}" stroke="var(--fio)" stroke-opacity="${i % 4 ? .25 : .6}"/>` }).join('')}</svg>
    <div class="giro" id="giro" role="listbox" aria-label="Os 22 Arcanos" aria-orientation="horizontal">${AR.map(([k, nm], i) => `<button class="lamina ${k in SEUS ? 'seu' : 'velado'}" role="option" data-i="${i}" aria-label="${NUM[i]}, ${nm}${k in SEUS ? '' : ', velado'}" style="--a:${i * 360 / n}deg"><span style="background-image:url(${MINI}${k}.webp)"></span><b aria-hidden="true">${NUM[i]}</b></button>`).join('')}</div>
  </div></div>
  <div class="centro-ar" id="centroAr" aria-hidden="true"><div class="face"><div class="dentro"></div></div><div class="sigilo"></div><div class="rot"></div></div>
  <div class="roda-legenda" aria-hidden="true"><span><i class="e"></i>Escolhido</span><span><i></i>Seu</span></div>
  <div class="setas"><button id="arE" aria-label="Arcano anterior">${ICONE.voltar}</button><button id="arD" aria-label="Próximo Arcano">${ICONE.seta}</button></div>
</div>
<section class="escada sis-janela cascata" id="escada" aria-labelledby="eT"></section>
<p class="so-leitor" id="arAnuncio" aria-live="polite"></p>`;
      const roda = el.querySelector('#roda'), giro = el.querySelector('#giro');
      let confirma = false, armouEm = 0, tmConfirma = null, ja512 = false, tm512 = null, tmAnuncio = null;
      function raio() { roda.style.setProperty('--raio', (roda.clientWidth * .395) + 'px') }
      function gira() {
        giro.style.transform = `rotate(${giroAcum}deg)`;
        // o número de cada lâmina fica sempre de pé: na metade de baixo da tela ele vira 180°
        giro.querySelectorAll('.lamina').forEach(l => { const a = (((+l.dataset.i * 360 / n + giroAcum) % 360) + 360) % 360; l.querySelector('b').classList.toggle('vira', a > 90 && a < 270) });
      }
      const est = () => SEUS[AR[sel][0]] ?? 0, seu = () => AR[sel][0] in SEUS;
      function pintaCentro(troca) {
        const [k, nm] = AR[sel], C = el.querySelector('#centroAr'); C.classList.toggle('velado', !seu());
        const pin = () => {
          const d = C.querySelector('.dentro'); d.style.backgroundImage = `url(${MINI}${k}.webp)`; C.querySelector('.rot').textContent = nm;
          C.querySelector('.sigilo').innerHTML = seu() ? '' : `<img src="${PUB}${k}/sigilo-128.webp" alt="">`;
          clearTimeout(tm512); const espera = ja512 ? 260 : 0; ja512 = true; tm512 = depois(() => { const im = new Image(); im.onload = () => { if (AR[sel][0] === k) d.style.backgroundImage = `url(${im.src})` }; im.src = `../img/arc-512/${k}.webp` }, espera);
        };
        if (troca && !SIS.calmo.matches) { C.classList.remove('troca'); void C.offsetWidth; C.classList.add('troca'); depois(pin, 240) } else pin();
      }
      function pintaInfo() {
        const [, nm] = AR[sel], I = el.querySelector('#arInfo');
        I.innerHTML = `<div class="k">Arcano maior</div><div class="num" aria-hidden="true">${NUM[sel]}</div><h2>${nm}</h2>
<span class="selo ${seu() ? 'seu' : 'velado'}" id="arSelo">${seu() ? `Seu · Estágio ${NUM[est()] || '0'}` : `${ICONE.cadeado.replace('<svg', '<svg width="16" height="16"')} Velado`}</span>
<div class="sis-div" aria-hidden="true"></div>
<p>${seu() ? 'Os Estágios se pagam com Fragmentos. Cada um custa o dobro do anterior.' : 'Ainda não é seu. Um Arcano chega como prêmio, com o aval de um Anfitrião.'}</p>
<div class="contagem"><b>${Object.keys(SEUS).length}</b> de 22 · <b id="arFrag">${EST.fragmentos}</b> Fragmentos</div>`;
        I.classList.remove('cascata'); void I.offsetWidth; I.classList.add('cascata');
      }
      function montaEscada() {
        const E = el.querySelector('#escada');
        E.innerHTML = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span><header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span><span id="eT">Estágios</span><span class="num">${NUM[sel]}</span></header>
<div class="corpo"><ol class="degraus">${CUSTO.map((c, i) => `<li><b>${i ? NUM[i] : '0'}</b><span>${i === 0 ? 'Essência' : c + ' Fragmentos'}</span></li>`).join('')}</ol>
<div class="custo" id="arCusto"></div><div class="botoes"><button class="bt sim" id="evolui"><span>Evoluir</span></button></div></div>`;
        E.querySelector('#evolui').onclick = evoluir; atualizaEscada();
      }
      function atualizaEscada() {
        const E = el.querySelector('#escada'), e = est(), s = seu(), prox = e + 1, ol = E.querySelector('.degraus');
        ol.style.setProperty('--feito', s ? (e / 7).toFixed(3) : '0');
        ol.querySelectorAll('li').forEach((li, i) => { li.className = !s ? '' : i < e ? 'feito' : i === e ? 'agora' : i === prox ? 'prox' : '' ; if (i === e && s) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current') });
        const custo = E.querySelector('#arCusto'), bt = E.querySelector('#evolui'), bts = E.querySelector('.botoes');
        confirma = false; clearTimeout(tmConfirma);
        if (!s || prox > 7) { custo.textContent = s ? 'Estágio máximo.' : 'Velado: não dá para evoluir.'; bts.hidden = true; return }
        bts.hidden = false;
        custo.innerHTML = `Próximo: Estágio <b>${NUM[prox]}</b> por <b>${CUSTO[prox]}</b> Fragmentos`;
        const falta = CUSTO[prox] - EST.fragmentos;
        if (falta > 0) bt.setAttribute('aria-disabled', 'true'); else bt.removeAttribute('aria-disabled');
        bt.querySelector('span').textContent = 'Evoluir';
      }
      function treme(b) { b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme') }
      function evoluir(ev) {
        const bt = ev.currentTarget, k = AR[sel][0], nm = AR[sel][1], prox = est() + 1, custo = CUSTO[prox];
        if (bt.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .6); treme(bt); bt.querySelector('span').textContent = `Faltam ${custo - EST.fragmentos} Fragmentos`; el.querySelector('#arAnuncio').textContent = `Faltam ${custo - EST.fragmentos} Fragmentos para o Estágio ${NUM[prox]}.`; clearTimeout(tmConfirma); tmConfirma = depois(() => bt.querySelector('span').textContent = 'Evoluir', 1800); return }
        if (confirma && performance.now() - armouEm < 450) return;
        if (!confirma) { confirma = true; armouEm = performance.now(); SOM.tocar('seleciona', .8); bt.querySelector('span').textContent = `Confirmar · ${custo}`; el.querySelector('#arAnuncio').textContent = `Toque de novo para pagar ${custo} Fragmentos.`; treme(bt); clearTimeout(tmConfirma); tmConfirma = depois(() => { confirma = false; bt.querySelector('span').textContent = 'Evoluir' }, 3200); return }
        const r = bt.getBoundingClientRect(), de = EST.fragmentos; EST.fragmentos -= custo; SEUS[k] = prox;
        SOM.tocar('sobe'); depois(() => SOM.tocar('premio'), 180); SIS.raios(r.left + r.width / 2, r.top, SIS.cor('--ouro')); SIS.estoura(r.left + r.width / 2, r.top, 50);
        SIS.toast(`${nm} chegou ao <strong>Estágio ${NUM[prox]}</strong>`); el.querySelector('#arAnuncio').textContent = `${nm} chegou ao Estágio ${NUM[prox]}.`;
        // o número desce sem saltar
        const f = el.querySelector('#arFrag'), t0 = performance.now(), anda = t => { const p = Math.min(1, (t - t0) / 600); f.textContent = Math.round(de - custo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(anda) }; requestAnimationFrame(anda);
        el.querySelector('#arSelo').textContent = `Seu · Estágio ${NUM[prox]}`;
        atualizaEscada(); bt.focus({ preventScroll: true });
      }
      function pinta(troca) {
        giro.querySelectorAll('.lamina').forEach(l => { const s = +l.dataset.i === sel; l.setAttribute('aria-selected', s); l.tabIndex = s ? 0 : -1 });
        pintaCentro(troca); pintaInfo(); montaEscada();
      }
      function anuncia() { clearTimeout(tmAnuncio); tmAnuncio = depois(() => { el.querySelector('#arAnuncio').textContent = `${NUM[sel]}, ${AR[sel][1]}${seu() ? `, seu, Estágio ${NUM[est()] || '0'}` : ', velado'}` }, 450) }
      function vai(i, som = true, leve = false) {
        const d = ((i - sel) % n + n + n / 2) % n - n / 2; // o caminho mais curto
        sel = (i + n) % n; giroAcum -= d * 360 / n; gira();
        if (leve) { giro.querySelectorAll('.lamina').forEach(l => { const s = +l.dataset.i === sel; l.setAttribute('aria-selected', s); l.tabIndex = s ? 0 : -1 }); const C = el.querySelector('#centroAr'); C.querySelector('.rot').textContent = AR[sel][1]; C.querySelector('.dentro').style.backgroundImage = `url(${MINI}${AR[sel][0]}.webp)`; C.classList.toggle('velado', !seu()); return }
        if (som) SOM.tocar('rolar', .8); pinta(true);
      }
      let x0 = null, s0 = 0, arr = false;
      giro.querySelectorAll('.lamina').forEach(l => l.onclick = () => { if (!arr) { vai(+l.dataset.i); anuncia() } });
      el.querySelector('#arE').onclick = () => { vai(sel - 1); anuncia() }; el.querySelector('#arD').onclick = () => { vai(sel + 1); anuncia() };
      roda.addEventListener('keydown', e => {
        const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (m) { e.preventDefault(); vai(sel + m); giro.querySelector(`[data-i="${sel}"]`).focus() }
        if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); vai(e.key === 'Home' ? 0 : n - 1); giro.querySelector(`[data-i="${sel}"]`).focus() }
      });
      // arrastar a roda (dedo ou mouse); rolagem vertical continua livre
      roda.addEventListener('pointerdown', e => { x0 = e.clientX; s0 = sel; arr = false });
      roda.addEventListener('pointermove', e => { if (x0 === null) return; if (!e.buttons && e.pointerType === 'mouse') return solta(); if (!arr && Math.abs(e.clientX - x0) > 8) { arr = true; giro.style.transition = 'transform .15s'; try { roda.setPointerCapture(e.pointerId) } catch {} } if (arr) { const d = Math.round((x0 - e.clientX) / 40); if (s0 + d !== sel) { vai(s0 + d, false, true); SOM.tocar('passa', .35) } } });
      const solta = () => { if (arr) { giro.style.transition = ''; if (sel !== s0) { SOM.tocar('rolar', .8); pinta(true) } anuncia() } x0 = null; depois(() => { arr = false }, 0) };
      roda.addEventListener('pointerup', solta); roda.addEventListener('pointercancel', solta);
      raio(); giro.style.transition = 'none'; gira(); requestAnimationFrame(() => giro.style.transition = ''); pinta(false);
      const ro = new ResizeObserver(raio); ro.observe(roda);
      return () => { ro.disconnect(); T.forEach(clearTimeout) };
    }
  };
})();
