/* Poço · o abismo (regras da manivela iguais às do jogo: lib/devo/poco.ts, MANIVELA_PADRAO) */
(function () {
  const { SOM, EST } = SIS;
  const IMG = '../../prova-teatro/img/', PUB = '../../../../../public/images/';
  const M = { max: 5, janelas: [.26, .2, .155, .12, .09], periodos: [1900, 1650, 1450, 1280, 1140], reducao: .08 };
  const CAT = [
    { id: 'lixo', nome: 'Nada de valor', img: null, peso: 46 },
    { id: 'capsula', nome: 'Cápsula do tempo', img: IMG + 'cp-capsula.webp', peso: 20, rc: '--fio' },
    { id: 'fragmento', nome: 'Fragmento de arcano', img: IMG + 'ar-grande-fragmento.webp', peso: 18, rc: '--ouro' },
    { id: 'essencia', nome: 'Essência de afinidade', img: PUB + 'essencias/corvo-256.webp', peso: 10, rc: '--carmim' },
    { id: 'cosmetico', nome: 'Item estético', img: IMG + 'cos-emb-lua.webp', peso: 6, rc: '--fio' },
  ];
  // textos do "lixo" do jogo (POCO_LIXO, provisórios do jogo)
  const LIXO = [['Uma pedra', 'Lisa, fria e profundamente comum. O poço achou que você precisava de uma.'], ['Meia sem par', 'O par está em algum lugar por aí, provavelmente mais feliz.'], ['Boleto vencido', 'Nem o poço quis pagar.'], ['Chave torta', 'Não abre nada. Talvez já tenha aberto, um dia.']];
  const historico = [['Fragmento de arcano', 'ontem', 1], ['Uma pedra', 'ontem', 0], ['Cápsula do tempo', 'há 2 dias', 1]];
  const PEDRA = '<svg class="vazio" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M7 21.5l3.5-7.5 6-3 6.5 2.5 3 7-4 4.5H11z" fill="currentColor" fill-opacity=".14"/><path d="M10.5 14l3 4.5 3-7.5M13.5 18.5l6 1 3-6.5M19.5 19.5l2 5" stroke-width=".9" opacity=".7"/></svg>';

  /* o túnel: cada anel é um círculo deitado em 3D (gira só no próprio plano, na placa de vídeo) */
  function aneis() {
    const N = 9; let h = '';
    for (let k = 0; k < N; k++) {
      const s = Math.pow(.8, k), dy = (1 - s) * 16, op = Math.max(.12, .95 - k * .11), ticks = 48 - k * 3; let tk = '';
      for (let i = 0; i < ticks; i++) { const a = i / ticks * Math.PI * 2, l = i % 4 ? 6 : 12; tk += `M${(200 + Math.cos(a) * 196).toFixed(1)} ${(200 + Math.sin(a) * 196).toFixed(1)}L${(200 + Math.cos(a) * (196 - l)).toFixed(1)} ${(200 + Math.sin(a) * (196 - l)).toFixed(1)}` }
      let pedra = '';
      if (k < 3) for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, b = a + .17; pedra += `M${(200 + Math.cos(a) * 172).toFixed(1)} ${(200 + Math.sin(a) * 172).toFixed(1)}A172 172 0 0 1 ${(200 + Math.cos(b) * 172).toFixed(1)} ${(200 + Math.sin(b) * 172).toFixed(1)}` }
      h += `<div class="anel${k % 2 ? " inv" : ""}${k > 5 ? " fundo" : ""}" style="--s:${s.toFixed(3)};--dy:${dy.toFixed(1)}%;--v:${30 + k * 6}s;--op:${op.toFixed(2)};z-index:${N - k}"><svg viewBox="0 0 400 400" aria-hidden="true">
<circle cx="200" cy="200" r="184" fill="none" stroke="var(--fio)" stroke-opacity="${(.03 + k * .018).toFixed(3)}" stroke-width="26"/>
<circle cx="200" cy="200" r="196" fill="none" stroke="var(--fio)" stroke-width="${k ? 1.6 : 2.4}"/>
<path d="${tk}" stroke="var(--fio)" stroke-width="1.4" fill="none"/>${pedra ? `<path d="${pedra}" stroke="var(--fio)" stroke-width="3" fill="none" opacity=".45"/>` : ''}
${k % 3 === 1 ? '<circle cx="200" cy="200" r="160" fill="none" stroke="var(--fio)" stroke-dasharray="3 9" opacity=".6"/>' : ''}</svg></div>`;
    }
    return h;
  }
  function mostradorSvg(janela, centro) {
    const C = 75, R = 60, arco = (a0, a1, r) => { const p = a => [C + Math.cos(a) * r, C + Math.sin(a) * r], [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}` };
    const a0 = centro - janela * Math.PI, a1 = centro + janela * Math.PI;
    let s = `<circle cx="${C}" cy="${C}" r="${R}" fill="var(--vidro2)" stroke="var(--fio)" stroke-opacity=".35"/><circle cx="${C}" cy="${C}" r="${R - 14}" fill="none" stroke="var(--fio)" stroke-opacity=".18"/>`;
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; s += `<line x1="${C + Math.cos(a) * (R - 6)}" y1="${C + Math.sin(a) * (R - 6)}" x2="${C + Math.cos(a) * (R - 2)}" y2="${C + Math.sin(a) * (R - 2)}" stroke="var(--fio)" stroke-opacity="${i % 5 ? .3 : .7}"/>` }
    s += `<path class="janela" d="${arco(a0, a1, R + 6)}" stroke="var(--ouro)" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<g class="ponteiro"><line x1="${C + R - 18}" y1="${C}" x2="${C + R + 8}" y2="${C}" stroke="var(--carmim)" stroke-width="3" stroke-linecap="round"/><path d="M${C + R + 8} ${C - 5}l5 5-5 5-5-5z" fill="var(--carmim)"/></g>`;
    return s;
  }

  SIS.telas.poco = {
    montar(el) {
      if (EST.girosProva == null) { EST.girosProva = true; const q = new URLSearchParams(location.search).get("giros"); if (q != null) EST.giros = +q }
      el.innerHTML = `
<section class="jan painel fundo-lista cascata" aria-labelledby="fT"><span class="q1"></span><span class="q2"></span>
  <header><span class="losango"></span><span id="fT">O que mora no fundo</span><span class="num">5</span></header>
  <div class="corpo"><ul>${CAT.map(c => `<li data-c="${c.id}">${c.img ? `<img src="${c.img}" alt="" width="34" height="34" loading="lazy">` : PEDRA}<div>${c.nome}<small>${c.id === 'lixo' ? 'some do balde' : 'vai para o inventário'}</small></div></li>`).join('')}</ul>
  <p class="nota">Cada acerto na manivela afasta um pouco do lixo.</p></div></section>
<div class="poco-centro">
  <div class="abismo" id="abismo">${aneis()}
    <svg class="corda" viewBox="0 0 400 400" aria-hidden="true"><path d="M200 -40V236" stroke="var(--fio)" stroke-width="1.4" stroke-dasharray="2 3"/><path d="M190 236h20l-3 12h-14z" fill="var(--vidro2)" stroke="var(--fio)" stroke-width="1.4"/><path d="M188 236q12 -12 24 0" fill="none" stroke="var(--fio)" stroke-width="1"/></svg>
    <div class="garganta"></div><div class="luz-fundo"></div><div class="sobe" id="sobe"></div></div>
  <div class="manivela">
    <div class="mostrador" id="most"><svg viewBox="0 0 150 150" aria-hidden="true" id="mostSvg"></svg><div class="leit"><b id="acertos">0/5</b><small>acertos</small></div></div>
    <ol class="rodadas" aria-hidden="true">${'<li></li>'.repeat(5)}</ol>
    <button class="bt sim" id="girar"><span>Girar a manivela</span></button>
    <p class="dica" id="dica" aria-live="polite">Toque quando o ponteiro passar pelo dourado. Cinco vezes, cada vez mais rápido.</p>
  </div>
</div>
<section class="jan painel giros cascata" aria-labelledby="gT"><span class="q1"></span><span class="q2"></span>
  <header><span class="losango cheio"></span><span id="gT">Sonda</span><span class="num">Prof. 7</span></header>
  <div class="corpo">
  <div class="grande"><b id="nGiros">${EST.giros}</b><span>giros grátis hoje</span></div>
  <p class="regra">O balde desce quando a manivela para. Errar não custa nada, só deixa o fundo mais sujo.</p>
  <h2 class="filete-t">Do fundo, antes</h2><ul class="historico" id="hist"></ul>
  <button class="recarga" id="recarga" hidden>Recarregar giros (só na prova)</button></div></section>`;
      const most = el.querySelector('#mostSvg'), mostEl = el.querySelector('#most'), btn = el.querySelector('#girar'), dica = el.querySelector('#dica'), abismo = el.querySelector('#abismo');
      const calmo = () => SIS.calmo.matches;
      let pausa = false, tmBrilho = null, fase = 'pronto', acertos = 0, rodada = 0, t0 = 0, centro = 0, raf = 0, vivo = true, veuPoco = null, fechando = false;
      const T = new Set(), depois = (f, ms) => { const id = setTimeout(() => { T.delete(id); if (vivo) f() }, ms); T.add(id); return id };
      let pular = null; // durante a descida, tocar de novo (depois de 600 ms) pula a espera
      const jan = r => M.janelas[r] * (calmo() ? 1.5 : 1), per = r => M.periodos[r] * (calmo() ? 1.8 : 1);
      const angEm = ts => { let fr = ((ts - t0) / per(rodada)) % 1; if (calmo()) fr = Math.floor(fr * 16) / 16; return fr * Math.PI * 2 };
      const pintaHist = () => el.querySelector('#hist').innerHTML = historico.slice(0, 4).map(h => `<li class="${h[2] ? 'bom' : ''}"><span>${h[0]}</span><span>${h[1]}</span></li>`).join('');
      const pintaRodadas = () => el.querySelectorAll('.rodadas li').forEach((li, i) => { li.classList.toggle('agora', i === rodada && fase === 'girando'); if (fase === 'pronto') delete li.dataset.r });
      const pintaGiros = () => { el.querySelector('#nGiros').textContent = EST.giros; el.querySelector('#recarga').hidden = EST.giros > 0 };
      pintaHist(); pintaGiros();
      function novaRodada() { centro = Math.random() * Math.PI * 2; most.innerHTML = mostradorSvg(jan(rodada), centro); t0 = performance.now(); pintaRodadas() }
      function laco(t) { if (fase !== 'girando' || !vivo) return; if (pausa) { raf = requestAnimationFrame(laco); return } const p = most.querySelector('.ponteiro'); if (p) p.setAttribute('transform', `rotate(${angEm(t) * 180 / Math.PI} 75 75)`); raf = requestAnimationFrame(laco) }
      most.innerHTML = mostradorSvg(M.janelas[0], -Math.PI / 2);
      function comeca() {
        if (EST.giros <= 0) { SOM.tocar('erro'); dica.textContent = 'Os giros de hoje acabaram. Amanhã tem mais.'; btn.classList.remove('treme'); void btn.offsetWidth; btn.classList.add('treme'); return }
        fase = 'girando'; acertos = 0; rodada = 0; el.querySelectorAll('.rodadas li').forEach(li => delete li.dataset.r); el.querySelector('#acertos').textContent = '0/5'; btn.querySelector('span').textContent = 'Agora!';
        dica.textContent = 'Toque quando o ponteiro passar pelo dourado.'; SOM.tocar('toque'); novaRodada(); raf = requestAnimationFrame(laco);
      }
      function bate(ts) {
        const a = angEm(ts), d = Math.abs(((a - centro) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI), ok = d <= jan(rodada) * Math.PI;
        if (ok) { acertos++; SOM.tocar('acerto', .7, 1 + acertos * .06); const r = mostEl.getBoundingClientRect(); SIS.estoura(r.left + r.width / 2, r.top + r.height / 2, 16) } else SOM.tocar('erro', .6);
        mostEl.classList.remove('acertou', 'errou'); void mostEl.offsetWidth; mostEl.classList.add(ok ? 'acertou' : 'errou'); clearTimeout(tmBrilho); tmBrilho = depois(() => mostEl.classList.remove('acertou', 'errou'), 300);
        el.querySelector('#acertos').textContent = acertos + '/5'; dica.textContent = ok ? `Acerto. ${acertos} de 5.` : `Passou. ${acertos} de 5.`;
        el.querySelectorAll('.rodadas li')[rodada].dataset.r = ok ? 'sim' : 'nao';
        rodada++;
        if (rodada >= M.max) { fase = 'descendo'; cancelAnimationFrame(raf); pintaRodadas(); desce() } else { pausa = true; depois(() => { pausa = false; novaRodada() }, 240) }
      }
      // o toque conta na hora em que o dedo encosta (não quando solta)
      btn.addEventListener('pointerdown', e => { if (fase === 'girando' && !pausa) { e.preventDefault(); bate(e.timeStamp) } else if (fase === 'descendo') pular && pular() });
      abismo.addEventListener('pointerdown', () => pular && pular()); btn.parentElement.addEventListener('keydown', e => { if (fase === 'descendo' && (e.key === 'Enter' || e.key === ' ')) pular && pular() });
      btn.addEventListener('keydown', e => { if (fase === 'descendo' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); pular && pular(); return } if (fase === 'girando' && !pausa && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) bate(e.timeStamp) } });
      btn.addEventListener('click', () => { if (fase === 'pronto') comeca() });
      el.querySelector('#recarga').onclick = () => { EST.giros = 3; pintaGiros(); SOM.tocar('confirma'); dica.textContent = 'Três giros de volta (só nesta prova).'; btn.focus() };
      function sorteia() { const pesos = CAT.map(c => c.id === 'lixo' ? Math.max(4, c.peso * (1 - M.reducao * acertos * 1.6)) : c.peso), tot = pesos.reduce((a, b) => a + b, 0); let x = Math.random() * tot; for (let i = 0; i < CAT.length; i++) { x -= pesos[i]; if (x <= 0) return CAT[i] } return CAT[0] }
      function desce() {
        // o giro é gasto e o prêmio decidido já aqui: trocar de tela no meio não perde nada
        const c = sorteia(), lixo = c.id === 'lixo' ? LIXO[Math.floor(Math.random() * LIXO.length)] : null, qtd = c.id === 'fragmento' ? 3 : 1;
        const titulo = lixo ? lixo[0] : c.nome + (qtd > 1 ? ' ×' + qtd : '');
        EST.giros = Math.max(0, EST.giros - 1); SIS.marca && SIS.marca('poco'); if (c.id === 'fragmento') EST.fragmentos += qtd; historico.unshift([titulo, 'agora', lixo ? 0 : 1]);
        btn.setAttribute('aria-disabled', 'true'); btn.querySelector('span').textContent = 'Descendo…'; dica.textContent = `${acertos} de 5. O balde desce.`;
        SOM.tocar('desce'); abismo.classList.add('desce');
        const anis = abismo.getAnimations({ subtree: true }).filter(a => a.animationName === 'anel'); if (!calmo()) anis.forEach(a => a.updatePlaybackRate(9));
        const sobe = el.querySelector('#sobe');
        SIS.pendente = () => SIS.toast(`Do fundo do Poço: <strong>${titulo}</strong>`);
        const t0 = performance.now(); let feito = false;
        const sobeJa = () => {
          if (feito) return; feito = true; pular = null; clearTimeout(idDesce);
          anis.forEach(a => a.updatePlaybackRate(1)); abismo.classList.remove('desce');
          if (c.img) { sobe.style.setProperty('--rc', SIS.cor(c.rc)); sobe.innerHTML = `<img src="${c.img}" alt="">`; sobe.classList.remove('vem'); void sobe.offsetWidth; sobe.classList.add('vem'); SOM.tocar(c.id === 'essencia' || c.id === 'fragmento' ? 'raro' : 'salto', .8) }
          depois(() => { SIS.pendente = null; mostra(c, lixo, titulo) }, c.img && !calmo() ? 900 : 150);
        };
        const idDesce = depois(sobeJa, calmo() ? 300 : 1500);
        pular = () => { if (performance.now() - t0 > 600) sobeJa() };
        dica.textContent = `${acertos} de 5. O balde desce. Toque ou aperte Enter para puxar.`;
      }
      function mostra(c, lixo, titulo) {
        pintaGiros(); pintaHist();
        el.querySelectorAll('.fundo-lista li').forEach(li => li.classList.toggle('saiu', li.dataset.c === c.id));
        const v = document.createElement('div'); v.className = 'veu'; veuPoco = v; fechando = false;
        v.innerHTML = `<section class="jan aviso resultado" role="alertdialog" aria-modal="true" aria-labelledby="pT" aria-describedby="pD" style="--rc:${c.rc ? SIS.cor(c.rc) : 'var(--texto3)'}" hidden><span class="q1"></span><span class="q2"></span>
<header><span class="losango cheio"></span>Do fundo do Poço<span class="num">${acertos}/5</span></header>
<div class="corpo">${c.img ? `<img class="item" src="${c.img}" alt="">` : PEDRA.replace('class="vazio"', 'class="item"')}<div class="cat">${c.id === 'lixo' ? 'Nada de valor' : c.id === 'fragmento' || c.id === 'essencia' ? 'Raro' : 'Achado'}</div><h2 id="pT">${titulo}</h2><p id="pD">${lixo ? lixo[1] : 'Foi para o inventário.'}</p>
<div class="botoes"><button class="bt sim" id="pOk"><span>${lixo ? 'Jogar fora' : 'Guardar'}</span></button></div></div></section>`;
        document.body.append(v); const j = v.querySelector('.jan'); SIS.abrir(j, lixo ? 'fecha' : 'premio', !lixo);
        v.querySelector('#pOk').focus({ preventScroll: true });
        if (!lixo) depois(() => { SIS.estoura(innerWidth / 2, innerHeight / 2 - 40, 60, c.rc ? SIS.cor(c.rc) : undefined); SOM.tocar('brilho', .6) }, 380);
        const fecha = () => { if (fechando) return; fechando = true; SIS.fechar(j, () => { v.remove(); veuPoco = null; if (!vivo) return; el.querySelector('#sobe').classList.remove('vem'); fase = 'pronto'; rodada = 0; pintaRodadas(); btn.removeAttribute('aria-disabled'); btn.querySelector('span').textContent = 'Girar a manivela'; dica.textContent = EST.giros ? 'Toque quando o ponteiro passar pelo dourado.' : 'Os giros de hoje acabaram. Amanhã tem mais.'; btn.focus({ preventScroll: true }) }) };
        v.querySelector('#pOk').onclick = () => { SOM.tocar(lixo ? 'toque' : 'confirma'); fecha() };
        v.addEventListener('click', e => { if (e.target === v) fecha() });
        v.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); fecha() } if (e.key === 'Tab') { e.preventDefault(); v.querySelector('#pOk').focus() } });
      }
      return () => { vivo = false; T.forEach(clearTimeout); cancelAnimationFrame(raf); veuPoco?.remove(); if (SIS.pendente) { SIS.pendente(); SIS.pendente = null } };
    }
  };
})();
