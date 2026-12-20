/* Início · o núcleo */
(function () {
  const { SOM, EST, ICONE } = SIS;
  let FEITAS = []; try { FEITAS = JSON.parse(sessionStorage.getItem('devo-sis-feitas') || '[]') } catch {}
  SIS.marca = id => { if (!FEITAS.includes(id)) { FEITAS.push(id); try { sessionStorage.setItem('devo-sis-feitas', JSON.stringify(FEITAS)) } catch {} } };
  const MISSOES = [
    { id: 'visita', ang: 300, t: 'Receber a visita do Galo', s: 'Urgente · na porta', quente: true, vai: 'aviso' },
    { id: 'poco', ang: 240, t: 'Giros grátis no Poço', s: '', vai: 'poco' },
    { id: 'carta', ang: 208, t: 'Escolher a carta da mão', s: 'Cartas · 8 na coleção', vai: 'cartas' },
    { id: 'estagio', ang: 332, t: 'Subir a Força ao Estágio III', s: 'Arcanos · faltam Fragmentos', vai: 'arcanos' },
  ];
  let avisoVisto = false;

  function anel(f) {
    const C = 200, L = 2 * Math.PI * 140; let s = '<defs><filter id="nb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>';
    s += `<circle cx="${C}" cy="${C}" r="186" fill="none" stroke="var(--fio)" stroke-opacity=".28" stroke-dasharray="2 7"/>`;
    s += '<g class="gira2">'; for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2, l = i % 10 ? 4 : 9; s += `<line x1="${C + Math.cos(a) * 166}" y1="${C + Math.sin(a) * 166}" x2="${C + Math.cos(a) * (166 + l)}" y2="${C + Math.sin(a) * (166 + l)}" stroke="var(--fio)" stroke-opacity="${i % 10 ? .3 : .75}"/>` } s += '</g>';
    s += '<g class="gira">'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; s += `<path d="M${C + Math.cos(a) * 156} ${C + Math.sin(a) * 156}l4 -4l4 4l-4 4z" fill="var(--fio)" opacity=".6" transform="rotate(${i * 60 + 90} ${C + Math.cos(a) * 156 + 4} ${C + Math.sin(a) * 156})"/>` } s += `<circle cx="${C}" cy="${C}" r="156" fill="none" stroke="var(--fio)" stroke-opacity=".14"/></g>`;
    s += `<circle cx="${C}" cy="${C}" r="140" fill="none" stroke="var(--fio-fraco)" stroke-width="12"/>`;
    s += `<circle class="arco-brilho" cx="${C}" cy="${C}" r="140" fill="none" stroke="var(--fio)" stroke-width="12" stroke-dasharray="${L * f} ${L}" transform="rotate(-90 ${C} ${C})" filter="url(#nb)" opacity=".55"/>`;
    s += `<circle class="arco" cx="${C}" cy="${C}" r="140" fill="none" stroke="var(--fio)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L * f} ${L}" transform="rotate(-90 ${C} ${C})"/>`;
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 - Math.PI / 2, r1 = i % 6 ? 120 : 116; s += `<line x1="${C + Math.cos(a) * r1}" y1="${C + Math.sin(a) * r1}" x2="${C + Math.cos(a) * 127}" y2="${C + Math.sin(a) * 127}" stroke="${i < f * 24 ? 'var(--texto)' : 'var(--texto3)'}" stroke-opacity="${i < f * 24 ? .9 : .45}" stroke-width="${i % 6 ? 1.2 : 2.4}"/>` }
    const a = f * Math.PI * 2 - Math.PI / 2; s += `<circle class="ponta" cx="${C + Math.cos(a) * 140}" cy="${C + Math.sin(a) * 140}" r="7" fill="var(--carmim)" stroke="#fff" stroke-width="2"/>`;
    s += `<circle cx="${C}" cy="${C}" r="104" fill="none" stroke="var(--fio)" stroke-opacity=".22"/>`;
    return s;
  }

  SIS.telas.inicio = {
    montar(el) {
      MISSOES[1].s = `${EST.giros} de hoje`;
      const f = EST.tempoMin / EST.tempoMax;
      el.innerHTML = `

<div class="nucleo" id="nucleo">
  ${(() => { const A = anel(f), m = [...A.matchAll(/<g class="(gira2?)">([\s\S]*?)<\/g>/g)]; let base = A; m.forEach(x => { base = base.replace(x[0], '') }); return `<svg class="anel" viewBox="0 0 400 400" aria-hidden="true">${base}</svg>` + m.map(x => `<svg class="anel ${x[1]}" viewBox="0 0 400 400" aria-hidden="true">${x[2]}</svg>`).join('') })()}
  <div class="leitura"><div class="k">Tempo no pulso</div><div class="h" id="nH">${String(Math.floor(EST.tempoMin / 60)).padStart(2, '0')}:${String(EST.tempoMin % 60).padStart(2, '0')}</div><div class="s">horas restantes · <b>−1h a cada 6h</b></div></div>
  ${MISSOES.map(m => { const a = (m.ang - 90) * Math.PI / 180, x = 50 + Math.cos(a) * 46.5, y = 50 + Math.sin(a) * 46.5; return `<div class="no ${m.ang < 180 ? 'dir' : 'esq'} ${m.quente ? 'quente' : ''} ${FEITAS.includes(m.id) ? 'feito' : ''}" style="left:${x}%;top:${y}%"><button data-m="${m.id}" aria-label="${m.t}"><i></i></button><span class="tag"><strong>${m.t}</strong><small>${m.s}</small></span></div>` }).join('')}
</div>
<aside class="presenca cascata" aria-label="Presença">
  <h2 class="filete-t">Presença</h2>
  <div class="galo"><div class="hex" role="img" aria-label="O Galo"><div></div></div>
    <div><b>O Galo</b><small>espera na porta da Casa</small><span class="estado">NA PORTA</span></div></div>
  <div class="botoes"><button class="bt sim" id="irCasa"><span>Ir à Casa</span></button></div>
  <p class="hoje"><strong>${EST.giros} ${EST.giros === 1 ? "giro grátis" : "giros grátis"}</strong> no Poço hoje · <strong>${EST.avisos}</strong> avisos novos</p>
  <ul class="orbita-lista" aria-label="Missões">${MISSOES.map((m, i) => `<li class="${m.quente ? 'quente' : ''}${FEITAS.includes(m.id) ? ' feito' : ''}"><button data-i="${i}" data-som-passa><i></i><span>${m.t}<small>${m.s}</small></span></button></li>`).join('')}</ul>
</aside>
<aside class="registro cascata" aria-label="Registro do Sistema">
  <h2 class="filete-t">Registro</h2>
  <ol class="log">
    <li class="quente"><time>agora</time>O Galo está na porta da Casa.</li>
    <li><time>09:12</time>Deadly Vote: o Tempo caiu <span class="menos">−2h</span>.</li>
    <li><time>08:40</time>Você recebeu <b>1 Fragmento de arcano</b>.</li>
    <li><time>ontem</time>A Força chegou ao <b>Estágio II</b>.</li>
    <li><time>ontem</time>Carta nova na coleção: <b>Rainha do Xadrez</b>.</li>
  </ol>
  <details class="creditos"><summary>Créditos dos sons</summary>Kenney (CC0) · Hi-Tech Button Pack (CC0) · PM Sci-Fi Confirm (OGA-BY 4.0) · shimmer (CC-BY 3.0)</details>
</aside>`;
      // o arco do Tempo cresce ao entrar
      if (!SIS.calmo.matches) el.querySelectorAll('.arco,.arco-brilho').forEach(c => { const d = c.getAttribute('stroke-dasharray').split(' '); c.style.strokeDasharray = `0 ${d[1]}`; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = 'stroke-dasharray 1.3s cubic-bezier(.2,.9,.2,1)'; c.style.strokeDasharray = d.join(' ') })) });
      const irA = m => { if (m === 'aviso') return mostraAviso(); location.hash = '#' + m };
      // o Poço só conta como feito depois de um giro (o próprio Poço avisa)
      const marca = id => { if (id !== 'poco') SIS.marca(id) };
      el.querySelectorAll('.no button').forEach(b => b.onclick = () => { SOM.tocar('seleciona', .8); marca(b.dataset.m); irA(MISSOES.find(m => m.id === b.dataset.m).vai) });
      el.querySelectorAll('.no .tag').forEach(t => t.onclick = () => t.previousElementSibling.click());
      el.querySelectorAll('.orbita-lista button').forEach(b => b.onclick = () => { SOM.tocar('seleciona', .8); marca(MISSOES[+b.dataset.i].id); irA(MISSOES[+b.dataset.i].vai) });
      el.querySelector('#irCasa').onclick = () => { SOM.tocar('confirma'); location.hash = '#casa' };
      // o Galo da moldura é o sprite aprovado, piscando e respirando no motor único (sem ele, fica o retrato pintado)
      const retrato = window.SIS_RETRATO && SIS_RETRATO(el.querySelector('.galo .hex>div'), 'galo');
      let tm = null;
      const semAviso = new URLSearchParams(location.search).has('semaviso');
      if (SIS.pedeAviso) { SIS.pedeAviso = false; tm = setTimeout(mostraAviso, 450) } else if (!avisoVisto && !semAviso) tm = setTimeout(mostraAviso, 900);
      const sino = () => mostraAviso(); document.addEventListener('sino', sino);
      // no computador, o título da barra fica no eixo do relógio (só nesta tela)
      const tit = document.querySelector('.barra .titulo'), nuc = el.querySelector('#nucleo');
      const eixo = () => { if (!tit || !nuc) return; if (innerWidth > 760) { const r = nuc.getBoundingClientRect(); tit.style.left = (r.left + r.width / 2) + 'px' } else tit.style.left = '' };
      requestAnimationFrame(eixo); addEventListener('resize', eixo);
      return () => { if (retrato) retrato.palco.solta(); clearTimeout(tm); removeEventListener('resize', eixo); if (tit) tit.style.left = ''; document.removeEventListener('sino', sino); document.querySelector('.veu')?.remove() };
    }
  };

  function mostraAviso() {
    if (document.querySelector('.veu')) return; avisoVisto = true;
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<section class="jan aviso" role="alertdialog" aria-modal="true" aria-labelledby="avT" aria-describedby="avD" hidden>
  <span class="q1"></span><span class="q2"></span>
  <header><span class="losango cheio"></span>Aviso do Sistema<span class="num">#014</span></header>
  <div class="corpo">
    <h2 id="avT">Visita</h2>
    <p class="grande" id="avD">O <b>Galo</b> bateu à porta da Casa.</p>
    <div class="linha"><span>Missão</span><strong>Receber a visita</strong></div>
    <div class="linha"><span>Prazo</span><strong>antes de o Tempo acabar</strong></div>
    <div class="linha"><span>Recompensa</span><strong class="ouro">+2h no pulso · 1 Fragmento</strong></div>
    <div class="botoes"><button class="bt" id="avDepois"><span>Depois</span></button><button class="bt sim" id="avAtender"><span>Atender</span></button></div>
  </div></section>`;
    document.body.append(v);
    const j = v.querySelector('.jan'); SIS.abrir(j, 'aviso', true);
    const anterior = document.activeElement; v.querySelector('#avAtender').focus({ preventScroll: true });
    let fechando = false;
    const fecha = depois => { if (fechando) return; fechando = true; SIS.fechar(j, () => { v.remove(); anterior && anterior.focus && anterior.focus({ preventScroll: true }); depois && depois() }) };
    v.querySelector('#avDepois').onclick = () => fecha(() => SIS.toast('A visita ficou para <strong>depois</strong>.'));
    v.querySelector('#avAtender').onclick = e => { if (fechando) return; const r = e.currentTarget.getBoundingClientRect(); SOM.tocar('confirma'); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 40); SIS.toast('Missão aceita: <strong>Receber a visita</strong>'); fecha(() => { location.hash = '#casa' }) };
    v.addEventListener('keydown', e => { if (e.key === 'Escape') v.querySelector('#avDepois').click(); if (e.key === 'Tab') { const b = [...v.querySelectorAll('button')]; const i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus() } });
    v.addEventListener('click', e => { if (e.target === v) v.querySelector('#avDepois').click() });
  }
})();
