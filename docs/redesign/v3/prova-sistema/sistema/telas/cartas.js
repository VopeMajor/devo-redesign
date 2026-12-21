/* Cartas · o leque */
(function () {
  const { SOM, ICONE } = SIS;
  const ART = id => `../../../../../public/images/cartas/${id}/arte-512.webp`, MINI = id => `../img/cartas-128/${id}.webp`;
  const RN = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', ultra_rara: 'Ultra rara', lendaria: 'Lendária' };
  const PESO_PADRAO = { comum: 1, incomum: 1, rara: 2, ultra_rara: 3, lendaria: 4 };
  let escolhida = 6, filtro = 'todas', naMao = null;

  SIS.telas.cartas = {
    montar(el) {
      const C = window.CARTAS_DADOS || [];
      const conta = r => r === 'todas' ? C.length : C.filter(c => c.r === r).length;
      const filtros = ['todas', 'comum', 'incomum', 'rara', 'ultra_rara'];
      const visivel = i => filtro === 'todas' || C[i].r === filtro;
      el.innerHTML = `
<div class="regua" role="group" aria-label="Filtrar por raridade">${filtros.map(f => `<button data-f="${f}" aria-pressed="${f === filtro}" style="--c:var(--r-${f === 'todas' ? 'rara' : f})">${f === 'todas' ? '' : '<i></i>'}${f === 'todas' ? 'Todas' : RN[f]}<b>${conta(f)}</b></button>`).join('')}<span class="marcador"></span></div>
<div class="vitrine" id="vitrine"><button class="passa e" id="cE" aria-label="Carta anterior">${ICONE.voltar}</button><button class="passa d" id="cD" aria-label="Próxima carta">${ICONE.seta}</button><div class="cartao" id="cartao" role="img"><div class="face"></div><div class="brilho"></div><div class="reflexo"></div><span class="selo-mao" aria-hidden="true">Na mão</span></div></div>
<section class="leitor sis-janela cascata" id="leitor" aria-labelledby="lT"></section>
<div class="leque" id="leque" role="listbox" aria-label="A sua coleção" aria-orientation="horizontal">${C.map((c, i) => `<button role="option" data-i="${i}" aria-label="${c.n}, ${RN[c.r]}" data-r="${c.r}" style="--rc:var(--r-${c.r})"><span class="mini"><span class="mp" aria-hidden="true"></span><span class="ma" style="background-image:url(${MINI(c.id)})"></span><span class="mn" aria-hidden="true">${c.num}</span></span></button>`).join('')}</div>`;
      const cartao = el.querySelector('#cartao'), vitrine = el.querySelector('#vitrine'); let tmVira = null;
      const pesos = n => `<span class="pesos" role="img" aria-label="Peso ${n} de 4">${[1, 2, 3, 4].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
      function pintaCarta(c) {
        cartao.style.setProperty('--rc', `var(--r-${c.r})`); vitrine.style.setProperty('--rc', `var(--r-${c.r})`);
        cartao.querySelector('.face').innerHTML = CARTA_FACE(c, ART(c.id).replace('arte-512', 'arte-768'), RN, c.peso ?? PESO_PADRAO[c.r]); cartao.dataset.r = c.r;
        cartao.setAttribute('aria-label', `Carta ${c.n}, ${RN[c.r]}, ${c.t}`);
        cartao.classList.toggle('na-mao', naMao === escolhida);
      }
      function pintaLeitor(c) {
        const L = el.querySelector('#leitor'), i = escolhida; L.style.setProperty('--rc', `var(--r-${c.r})`);
        L.innerHTML = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span><span class="sis-brasao-f" aria-hidden="true"></span><span class="sis-brasao" aria-hidden="true"></span><header class="cab"><span class="ex" aria-hidden="true">${SIS_ORN.alerta}</span>Ficha da carta<span class="num">Nº ${c.num}</span></header>
<div class="corpo"><div class="rar"><i></i>${RN[c.r]}</div><h2 id="lT">${c.n}</h2>
<div class="attrs"><div><small>Tipo</small><strong>${c.t}</strong></div><div><small>Natureza</small><strong>${c.nat || '—'}</strong></div><div><small>Arquétipo</small><strong>${c.arq || '—'}</strong></div><div><small>Peso</small>${pesos(c.peso ?? PESO_PADRAO[c.r])}</div></div>
<div class="sis-div" aria-hidden="true"></div>
<p class="efeito">${c.ef}</p>${c.det ? `<p class="detalhe" id="lDet">${c.det}</p><button class="ler" id="lerTudo" aria-expanded="false" aria-controls="lDet" hidden>Ler tudo</button>` : c.fl ? `<p class="detalhe"><em>${c.fl}</em></p>` : ''}
<div class="botoes"><button class="bt sim" id="pMao" ${naMao === i ? 'aria-disabled="true"' : ''}><span>${naMao === i ? 'Está na mão' : 'Pôr na mão'}</span></button></div></div>`;
        L.classList.remove('cascata'); void L.offsetWidth; L.classList.add('cascata');
        // texto longo: no computador mostra linhas inteiras e um "Ler tudo"
        const det = L.querySelector('#lDet'), ler = L.querySelector('#lerTudo');
        if (det && ler) { requestAnimationFrame(() => { ler.hidden = det.scrollHeight <= det.clientHeight + 2 });
          ler.onclick = () => { const ab = !det.classList.contains('aberto'); det.classList.toggle('aberto', ab); ler.setAttribute('aria-expanded', ab); ler.textContent = ab ? 'Menos' : 'Ler tudo'; if (ab) { det.tabIndex = 0; det.setAttribute('role', 'region'); det.setAttribute('aria-label', 'Texto completo da carta') } else { det.removeAttribute('tabindex'); det.removeAttribute('role'); det.removeAttribute('aria-label') } SOM.tocar('toque', .6) } }
        L.querySelector('#pMao').onclick = e => {
          if (naMao === i) { SOM.tocar('erro', .5); return }
          const r = e.currentTarget.getBoundingClientRect(); naMao = i; SOM.tocar('confirma'); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 30);
          SIS.toast(`<strong>${c.n}</strong> foi para a mão.`); pintaLeitor(c); pintaCarta(c); arruma(); el.querySelector('#pMao').focus({ preventScroll: true });
        };
      }
      function escolhe(i, som = true) {
        escolhida = i; const c = C[i];
        if (som) SOM.tocar('seleciona', .8);
        clearTimeout(tmVira);
        if (som && !SIS.calmo.matches) { cartao.classList.remove('vira'); void cartao.offsetWidth; cartao.classList.add('vira'); tmVira = setTimeout(() => pintaCarta(C[escolhida]), 240) } else pintaCarta(c);
        pintaLeitor(c); arruma();
      }
      // o leque: cartas em arco, a escolhida sobe
      function arruma() {
        const bs = [...el.querySelectorAll('#leque button')], vs = bs.filter((b, i) => visivel(i)), m = vs.length, cel = innerWidth <= 760;
        const ie = vs.indexOf(bs[escolhida]), jan = Math.min(m, 7), ini = Math.max(0, Math.min(ie - 3, m - jan)), passo = cel ? 44 : 82, giro = cel ? 2.6 : 4.2, curva = cel ? 2 : 3.2, sobe = cel ? 26 : 28;
        bs.forEach((b, i) => { const pos = vs.indexOf(b), k = cel ? pos - (ini + (jan - 1) / 2) : pos - (m - 1) / 2, sel = i === escolhida, vis = visivel(i); b.classList.toggle('longe', cel && (pos < ini || pos >= ini + jan));
          b.setAttribute('aria-selected', sel); b.classList.toggle('some', !vis); b.classList.toggle('mao', naMao === i); b.tabIndex = sel ? 0 : -1;
          if (vis) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true');
          if (vis) b.style.transform = `translateX(calc(-50% + ${k * passo}px)) translateY(${k * k * curva - (sel ? sobe : 0)}px) rotate(${k * giro}deg)`; b.style.zIndex = sel ? 20 : 10 - Math.round(Math.abs(k)); });
      }
      function anda(d) { let j = escolhida; for (let t = 0; t < C.length; t++) { j = (j + d + C.length) % C.length; if (visivel(j)) return j } return escolhida }
      el.querySelectorAll('#leque button').forEach(b => {
        b.onclick = () => { if (!b.classList.contains('some')) escolhe(+b.dataset.i) };
        b.onkeydown = e => {
          let j = null;
          if (e.key === 'ArrowRight') j = anda(1); else if (e.key === 'ArrowLeft') j = anda(-1);
          else if (e.key === 'Home') j = C.findIndex((c, i) => visivel(i)); else if (e.key === 'End') j = C.length - 1 - [...C].reverse().findIndex((c, i) => visivel(C.length - 1 - i));
          if (j !== null && j >= 0) { e.preventDefault(); escolhe(j); el.querySelector(`#leque button[data-i="${j}"]`).focus({ preventScroll: true }) }
        };
      });
      // a régua de raridades
      const regua = el.querySelector('.regua'), marca = el.querySelector('.marcador');
      function poeMarca() { const b = el.querySelector(`.regua button[aria-pressed="true"]`); if (!b) return; marca.style.left = b.offsetLeft + 'px'; marca.style.width = b.offsetWidth + 'px' }
      el.querySelectorAll('.regua button').forEach(b => b.onclick = () => { filtro = b.dataset.f; SOM.tocar('toque'); el.querySelectorAll('.regua button').forEach(x => x.setAttribute('aria-pressed', x === b)); poeMarca();
        if (!visivel(escolhida)) escolhe(C.findIndex((c, i) => visivel(i))); else arruma() });
      const sombraRegua = () => regua.classList.toggle('tem-mais', regua.scrollLeft + regua.clientWidth < regua.scrollWidth - 4);
      regua.addEventListener('scroll', sombraRegua, { passive: true });
      // inclinar a carta com o mouse (no toque o dedo rola a página)
      if (!SIS.calmo.matches) {
        cartao.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = cartao.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; cartao.style.transform = `rotateY(${(x - .5) * 22}deg) rotateX(${(.5 - y) * 18}deg)`; cartao.style.setProperty('--mx', x * 100 + '%'); cartao.style.setProperty('--my', y * 100 + '%') });
        cartao.addEventListener('pointerleave', () => { cartao.style.transform = ''; cartao.style.removeProperty('--mx'); cartao.style.removeProperty('--my') });
      }
      // setas e arrasto na carta grande
      const passa = d => { const j = anda(d); if (j !== escolhida) escolhe(j) };
      el.querySelector('#cE').onclick = () => passa(-1); el.querySelector('#cD').onclick = () => passa(1);
      let px0 = null; const volta = () => { cartao.classList.remove('arrasta'); cartao.style.translate = '0px' };
      cartao.addEventListener('pointerdown', e => { px0 = e.clientX; cartao.classList.add('arrasta'); try { cartao.setPointerCapture(e.pointerId) } catch {} });
      cartao.addEventListener('pointermove', e => { if (px0 === null || (e.pointerType === 'mouse' && !e.buttons)) return; cartao.style.translate = Math.max(-40, Math.min(40, (e.clientX - px0) * .4)) + 'px' });
      cartao.addEventListener('pointerup', e => { const dx = px0 === null ? 0 : e.clientX - px0; px0 = null; volta(); if (Math.abs(dx) > 40) passa(dx < 0 ? 1 : -1) });
      cartao.addEventListener('pointercancel', () => { px0 = null; volta() });
      escolhe(escolhida, false);
      requestAnimationFrame(() => { poeMarca(); sombraRegua() });
      const re = () => { arruma(); poeMarca(); sombraRegua() }; addEventListener('resize', re);
      return () => { removeEventListener('resize', re); clearTimeout(tmVira) };
    }
  };
})();
