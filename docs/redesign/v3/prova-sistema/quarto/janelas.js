/* DEVO v3 · as janelas do Sistema no Quarto: o Espelho (corpo, rosto e cabelo) e o Guarda-roupa (roupas).
   Desenhos diferentes de propósito: o espelho é um oval com camadas ao lado; o guarda-roupa é um cabide. */
window.JAN = (() => {
  const { SOM, calmo, ICONE, fmtTempo } = SIS;
  const $ = (s, r = document) => r.querySelector(s);
  const celular = () => innerWidth <= 760;
  const NOMES = {
    pele: { clara: 'Tom 1', pessego: 'Tom 2', dourada: 'Tom 3', morena: 'Tom 4', jambo: 'Tom 5', retinta: 'Tom 6' },   // pedido do dono: tons numerados
    cor: { castanho: 'Castanho', preto: 'Preto', platinado: 'Platinado', ruivo: 'Ruivo', vinho: 'Vinho' },
    olhos: { castanho: 'Castanho', vermelho: 'Vermelho', azul: 'Azul', verde: 'Verde', ambar: 'Âmbar', cinza: 'Cinza', violeta: 'Violeta' },
    corte: { curto: 'Curto', raspado: 'Raspado', lateral: 'Lateral', coque: 'Coque', rabo: 'Rabo', espetado: 'Espetado', chiquinhas: 'Chiquinhas', cacheado: 'Cacheado', chanel: 'Chanel', lobo: 'Lobo', longo: 'Longo', ondulado: 'Ondulado', tranca: 'Trança' },
    rosto: { menino: 'Rosto I', menina: 'Rosto II' },
    barba: { sem: 'Sem barba', 'barba-rala': 'Rala', cavanhaque: 'Cavanhaque', 'barba-cheia': 'Cheia' },
    detalhes: { sardas: 'Sardas', pinta: 'Pinta', olheiras: 'Olheiras' },
    roupa: { uniforme: 'Uniforme', casual: 'Casual gótico', social: 'Social' },
  };
  // o que cada camada mostra na miniatura (recorte do quadro parado de frente, em px do quadro 80×96) e o zoom
  const CAMADAS = [
    { id: 'pele', nome: 'Pele', num: 'I', corte: [26, 22, 30, 26], z: 3 },
    { id: 'rosto', nome: 'Rosto', num: 'II', corte: [28, 28, 26, 18], z: 4 },
    { id: 'olhos', nome: 'Olhos', num: 'III', corte: [30, 32, 22, 10], z: 5 },
    { id: 'corte', nome: 'Cabelo', num: 'IV', corte: [16, 4, 48, 48], z: 2 },
    { id: 'cor', nome: 'Cor do cabelo', num: 'V', corte: [18, 6, 44, 40], z: 2 },
    { id: 'barba', nome: 'Barba', num: 'VI', corte: [28, 34, 26, 14], z: 4 },
    { id: 'detalhes', nome: 'Detalhes', num: 'VII', corte: [28, 32, 26, 14], z: 4, varios: true },
  ];
  const CUSTO = 60;   // minutos de Tempo (provisório)

  /* ---------- miniaturas e boneco ---------- */
  const cache = new Map();   // folhas inteiras pintadas: poucas (o boneco grande), as mais velhas saem
  async function sheet(ap) { const k = JSON.stringify(ap); if (!cache.has(k)) { cache.set(k, BONECO.pinta(ap)); if (cache.size > 6) cache.delete(cache.keys().next().value) } return cache.get(k) }
  const frente = ap => BONECO.pinta(ap, [0, 4]);   // só o quadro parado de frente (miniaturas)
  function limpa(ap) { cache.clear(); BONECO.solta([ap]) }
  function corte(img, r, col, [x, y, w, h], z, cv) {
    cv = cv || document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'); const d = new ImageData(w, h);
    for (let j = 0; j < h; j++) { const o = ((r * 96 + y + j) * img.width + col * 80 + x) * 4; d.data.set(img.data.subarray(o, o + w * 4), j * w * 4) }
    c.putImageData(d, 0, 0); if (z) { cv.style.width = w * z + 'px'; cv.style.height = h * z + 'px' } return cv;
  }
  function quadro(img, r, col, cv) { return corte(img, r, col, [0, 0, 80, 96], 0, cv) }
  // a folha pintada vira canvas para o motor recortar os quadros (piscar, respirar, passo)
  function emCanvas(im) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').putImageData(im, 0, 0); return c }
  function poe(cv, a) { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); ANIMA.recorta(g, a, 0, 0) }

  /* ---------- véu e foco ---------- */
  let voltaFoco = null;
  function abreVeu(html, cls) {
    voltaFoco = document.activeElement;
    const v = document.createElement('div'); v.className = 'veu veu-q'; v.innerHTML = html;
    document.body.append(v); ['#palco', '.barra-q', '#ctl'].forEach(q => { const n = $(q); if (n) n.inert = true });
    const j = v.firstElementChild; SIS.abrir(j, 'abre');
    return v;
  }
  function fechaVeu(v, ctx) {
    const j = v.firstElementChild; SIS.fechar(j, () => { v.remove(); ['#palco', '.barra-q', '#ctl'].forEach(q => { const n = $(q); if (n) n.inert = false }); ctx.fecha(); voltaFoco && voltaFoco.focus && voltaFoco.focus({ preventScroll: true }) });
  }
  // tremida de "não" sem atraso (a .treme do Sistema espera a abertura terminar)
  // quem abriu pelo teclado cai direto na aba/roupa; com mouse ou dedo o foco fica na janela (sem contorno de foco à toa)
  let viaTeclado = false;
  addEventListener('keydown', () => { viaTeclado = true }, true); addEventListener('pointerdown', () => { viaTeclado = false }, true);
  function focoInicial(J, alvo) { if (viaTeclado && alvo) alvo.focus({ preventScroll: true }); else { J.tabIndex = -1; J.focus({ preventScroll: true }) } }
  // o aviso também é lido de dentro da janela (o leitor ignora regiões ao vivo fora de um diálogo modal)
  function avisa(J, html) {
    SIS.toast(html);
    let p = J.querySelector('.aviso-le'); if (!p) { p = document.createElement('p'); p.className = 'so-leitor aviso-le'; p.setAttribute('aria-live', 'assertive'); J.append(p) }
    p.textContent = ''; const t = html.replace(/<[^>]+>/g, ''); requestAnimationFrame(() => { p.textContent = t });
  }
  const LINHA_ROUPA = { uniforme: 'Camisa, colete e a gravata vermelha.', casual: 'Moletom ameixa com capuz e calça grafite.', social: 'Colete vinho e camisa pérola de manga dobrada.' };
  function nega(J) { J.classList.remove('abre', 'treme', 'nega-jan'); void J.offsetWidth; J.classList.add('nega-jan'); setTimeout(() => J.classList.remove('nega-jan'), 600) }
  const cantos = '<span class="q1"></span><span class="q2"></span>';
  const xis = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  /* deslizar para cima e para baixo escolhe (celular): a opção que para no meio fica escolhida */
  const TOPO = 6;   // no celular, a opção escolhida fica na faixa logo no alto da lista
  function deslize(lista, escolhe, aoTravar) {
    let t = null, dedo = false;
    const toque = () => { dedo = true }; lista.addEventListener('touchstart', toque, { passive: true }); lista.addEventListener('wheel', toque, { passive: true }); lista.addEventListener('pointerdown', toque);
    lista.addEventListener('scroll', () => {
      if (!celular() || !dedo) return; clearTimeout(t);
      t = setTimeout(() => {
        const r = lista.getBoundingClientRect(), alvo = r.top + TOPO; let melhor = null, md = 1e9;
        lista.querySelectorAll('[role=option]').forEach(o => { const q = o.getBoundingClientRect(), d = Math.abs(q.top - alvo); if (d < md) { md = d; melhor = o } });
        dedo = false;
        if (melhor && melhor.dataset.trava) { centra(lista, melhor, true); if (aoTravar) aoTravar(melhor); return }   // trancada: a faixa para nela (o requisito fica à vista), sem escolher nada
        if (melhor && melhor.getAttribute('aria-selected') !== 'true') escolhe(melhor.dataset.v, false);
        if (melhor) centra(lista, melhor, true);
      }, 120);
    }, { passive: true });
  }
  function centra(lista, el, liso) {
    if (!el) return;
    if (celular()) {
      lista.style.paddingTop = TOPO + 'px'; lista.style.paddingBottom = Math.max(0, lista.clientHeight - el.offsetHeight - TOPO) + 'px';
      const pai = lista.parentElement.getAttribute('role') === 'tabpanel' ? lista.parentElement.parentElement : lista.parentElement; pai.style.setProperty('--fy', lista.offsetTop + TOPO + 'px'); pai.style.setProperty('--fh', el.offsetHeight + 'px');
      lista.scrollTo({ top: el.offsetTop - TOPO, behavior: liso && !calmo.matches ? 'smooth' : 'auto' });
    } else { const r = lista.getBoundingClientRect(), q = el.getBoundingClientRect(); if (q.top < r.top || q.bottom > r.bottom) lista.scrollTop += q.top - r.top - (r.height - q.height) / 2 }
  }
  function setas(lista, escolhe, horizontal) {
    lista.addEventListener('keydown', e => {
      const ops = [...lista.querySelectorAll('[role=option]')], i = ops.indexOf(document.activeElement); if (i < 0) return;
      const cols = celular() ? 1 : Math.max(1, getComputedStyle(lista).gridTemplateColumns.split(' ').length);
      const passo = { ArrowDown: cols, ArrowRight: 1, ArrowUp: -cols, ArrowLeft: -1, Home: -1e3, End: 1e3 }[e.key];
      if (passo) { e.preventDefault(); const n = ops[Math.max(0, Math.min(ops.length - 1, i + passo))]; n.focus(); centra(lista, n, true) }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolhe(document.activeElement.dataset.v, true) }
    });
  }

  /* ============ o ESPELHO ============ */
  function espelho(ctx) {
    const antes = { ...ctx.ap, detalhes: [...(ctx.ap.detalhes || [])].sort() };
    let ap = { ...antes, detalhes: [...antes.detalhes] }, aba = 'pele', vista = 0, girando = !calmo.matches, ultGiro = 0;
    const custa = ctx.usado ? CUSTO : 0;
    const v = abreVeu(`<section class="jan espelho" role="dialog" aria-modal="true" aria-labelledby="espNome" aria-describedby="espT" hidden>${cantos}
<header><span class="losango cheio"></span><span id="espNome">Espelho</span><span class="sep">·</span><span class="sub">o reflexo</span><button class="x" id="espX" aria-label="Fechar o espelho sem gravar">${xis}</button></header>
<div class="corpo">
  <figure class="oval" aria-label="Você no espelho">
    <svg class="moldura-oval" viewBox="0 0 300 380" aria-hidden="true"><defs><radialGradient id="vidroEsp" cx="50%" cy="38%" r="65%"><stop offset="0" class="v0"/><stop offset="1" class="v1"/></radialGradient></defs>
      <ellipse cx="150" cy="196" rx="128" ry="164" fill="url(#vidroEsp)"/>
      <ellipse class="o1" cx="150" cy="196" rx="132" ry="168"/><ellipse class="o2" cx="150" cy="196" rx="141" ry="177"/>
      <path class="o1" d="M150 8 l10 14 -10 14 -10 -14z M150 384 l7 -10 -7 -10 -7 10z"/><circle class="o3" cx="150" cy="22" r="3"/>
      <path class="o2" d="M18 196 h-12 M282 196 h12 M40 80 l-10 -8 M260 80 l10 -8 M40 312 l-10 8 M260 312 l10 8"/>
      <g class="escala">${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.283; return `<line x1="${150 + Math.cos(a) * 141}" y1="${196 + Math.sin(a) * 177}" x2="${150 + Math.cos(a) * (i % 6 ? 136 : 130)}" y2="${196 + Math.sin(a) * (i % 6 ? 172 : 166)}"/>` }).join('')}</g>
    </svg>
    <canvas id="espBon" width="80" height="96"></canvas>
    <i class="brilho-vidro" aria-hidden="true"></i>
    <div class="giro"><button class="bt-giro" id="espEsq" aria-label="Girar para a esquerda">${ICONE.voltar}</button><span id="espVista" aria-hidden="true">De frente</span><span class="so-leitor" id="espVistaLe" aria-live="polite"></span><button class="bt-giro" id="espDir" aria-label="Girar para a direita">${ICONE.seta}</button></div>
  </figure>
  <div class="painel">
    <h2 id="espT"><small>Camada</small><span id="espCam">Pele</span></h2>
    <div class="camadas" role="tablist" aria-label="Camadas">${CAMADAS.map(c => `<button role="tab" id="tab-${c.id}" data-a="${c.id}" aria-controls="espPainel"><span class="n">${c.num}</span><span class="t">${c.nome}</span></button>`).join('')}</div>
    <div role="tabpanel" id="espPainel" aria-labelledby="tab-pele"><div class="opcoes" id="espOp" role="listbox" aria-labelledby="espCam"></div></div>
    <p class="dica-desl" aria-hidden="true">Deslize para cima ou para baixo</p>
  </div>
</div>
<footer><div class="custo" id="espCusto"></div><div class="botoes"><button class="bt" id="espVolta"><span>Desfazer</span></button><button class="bt sim" id="espOk"><span>Gravar</span></button></div></footer>
</section>`);
    const J = v.firstElementChild, bon = $('#espBon', J), lista = $('#espOp', J);
    const VISTAS = [0, 2, 3, 1], NV = ['De frente', 'Direita', 'De costas', 'Esquerda'];
    const E = ANIMA.ator({ nome: 'Reflexo', cintura: 68, sombra: false, x: 40, y: ANIMA.PE, dir: 0 });   // pisca e respira como no Quarto
    let pedido = 0; async function redesenha() { const n = ++pedido, im = await sheet(ap); if (n !== pedido) return; E.folha = emCanvas(im); desenhaBon() }
    function desenhaBon() { if (E.dir !== VISTAS[vista]) E.olha(VISTAS[vista]); ANIMA.atualiza(E, 0, performance.now()); if (E.folha) poe(bon, E) }
    let tmMeio = 0;
    function gira(d, user = true) { vista = (vista + d + 4) % 4; if (!calmo.matches) { E.movido = true; E.dist = ANIMA.TEMPO.passo; clearTimeout(tmMeio); tmMeio = setTimeout(() => { E.movido = false; E.dist = 0; desenhaBon() }, ANIMA.TEMPO.meioPasso) }   // meio passo ao virar, como no Status
      const rot = $('#espVista', J); if (user) { girando = false; SOM.tocar('passa', .5); $('#espVistaLe', J).textContent = 'Reflexo: ' + NV[vista] } rot.textContent = NV[vista]; desenhaBon() }
    $('#espEsq', J).onclick = () => gira(-1); $('#espDir', J).onclick = () => gira(1);
    // arrastar o boneco também gira
    let arrasto = null; bon.addEventListener('pointerdown', e => { arrasto = e.clientX; bon.setPointerCapture(e.pointerId) });
    bon.addEventListener('pointermove', e => { if (arrasto === null) return; const d = e.clientX - arrasto; if (Math.abs(d) > 40) { gira(d > 0 ? 1 : -1); arrasto = e.clientX } });
    bon.addEventListener('pointerup', () => { arrasto = null }); bon.addEventListener('pointercancel', () => { arrasto = null });
    let vivo = true;
    let t0 = 0; const tiraE = ANIMA.relogio((dt, t) => {   // o relógio único: para com a aba escondida
      if (!vivo) { clearTimeout(tmMeio); tiraE(); return } if (!t0) { t0 = t; ultGiro = t }   // gira sozinho a cada 1,6 s até a pessoa mexer
      if (girando && !celularParado() && t - ultGiro > ANIMA.TEMPO.giroAuto) { ultGiro = t; gira(1, false) }
      if (ANIMA.atualiza(E, dt, t) && E.folha) poe(bon, E);
    }, () => !vivo || !calmo.matches);   // com "reduzir movimento" o reflexo fica parado: o laço dorme
    function celularParado() { return document.hidden }

    function mudou() { return JSON.stringify(ap) !== JSON.stringify(antes) }
    function pintaRodape() {
      const m = mudou();
      const falta = custa && ctx.tempo < custa;
      $('#espCusto', J).innerHTML = falta ? `<span class="k">Custo · 1h de Tempo</span><b class="carmim">Falta Tempo</b><small>Você tem ${fmtTempo(ctx.tempo)}</small>` : custa ? `<span class="k">Custo</span><b class="carmim">−1h de Tempo</b><small>Você tem ${fmtTempo(ctx.tempo)}</small>` : `<span class="k">Primeira vez</span><b class="ouro">Grátis</b><small>Depois, cada mudança custa 1h de Tempo</small>`;
      $('#espOk', J).disabled = !m || falta; $('#espVolta', J).disabled = !m;
    }
    async function pintaAba(liso) {
      const c = CAMADAS.find(x => x.id === aba);
      J.querySelectorAll('[role=tab]').forEach(b => { const s = b.dataset.a === aba; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1 }); $('#espPainel', J).setAttribute('aria-labelledby', 'tab-' + aba);
      $('#espCam', J).textContent = c.nome; lista.setAttribute('aria-multiselectable', c.varios ? 'true' : 'false');
      const M = BONECO.META, vals = { pele: Object.keys(M.peles), cor: Object.keys(M.cores), olhos: Object.keys(M.olhos), corte: M.cortes, rosto: M.rostos, barba: M.barbas, detalhes: ['sardas', 'pinta', 'olheiras'] }[aba];
      const sel = x => c.varios ? ap.detalhes.includes(x) : ap[aba] === x;
      lista.dataset.aba = aba; lista.style.setProperty('--cols', { 2: 2, 3: 3, 4: 4, 5: 5, 6: 3 }[vals.length] || 4);
      lista.innerHTML = vals.map(x => `<div role="option" tabindex="-1" data-v="${x}" aria-selected="${sel(x)}"><span class="mini"></span><span class="nome">${NOMES[aba][x]}</span>${aba === 'cor' || aba === 'olhos' || aba === 'pele' ? `<i class="amostra" style="--c:rgb(${(aba === 'pele' ? M.peles[x] : aba === 'cor' ? M.cores[x][3] : M.olhos[x][1]).join(',')})"></i>` : ''}</div>`).join('');
      const atual = lista.querySelector('[aria-selected=true]') || lista.firstElementChild; atual.tabIndex = 0;
      requestAnimationFrame(() => centra(lista, atual, false));
      // miniaturas: cada opção aplicada sobre o que você já escolheu
      const minhaAba = aba;
      await Promise.all([...lista.children].map(async el => {
        const x = el.dataset.v; const ap2 = { ...ap, detalhes: [...ap.detalhes] };
        if (c.varios) ap2.detalhes = [x]; else ap2[aba] = x;
        const im = await frente(ap2); if (aba !== minhaAba || !el.isConnected) return;
        el.querySelector('.mini').append(corte(im, 0, 0, c.corte, c.z));
      }));
      if (aba !== minhaAba) return;
      centra(lista, lista.querySelector('[aria-selected=true]') || lista.firstElementChild, false);
    }
    function escolhe(x, comSom = true) {
      const c = CAMADAS.find(y => y.id === aba); girando = false;
      if (c.varios) { const i = ap.detalhes.indexOf(x); if (i >= 0) ap.detalhes.splice(i, 1); else ap.detalhes.push(x); ap.detalhes.sort() } else { if (ap[aba] === x) return; ap[aba] = x }
      lista.querySelectorAll('[role=option]').forEach(o => { const s = c.varios ? ap.detalhes.includes(o.dataset.v) : o.dataset.v === x; o.setAttribute('aria-selected', s); o.tabIndex = o.dataset.v === x ? 0 : -1 });
      SOM.tocar('seleciona', comSom ? .7 : .35); onda(); redesenha(); pintaRodape();
      // trocar o rosto, o cabelo ou a barba muda as miniaturas das outras camadas: refaz só quando trocar de aba
    }
    function onda() { const o = $('.oval', J); o.classList.remove('onda'); void o.offsetWidth; o.classList.add('onda') }
    lista.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (!o) return; o.focus({ preventScroll: true }); escolhe(o.dataset.v); if (celular() && !o.dataset.trava) centra(lista, o, true) });
    setas(lista, escolhe); deslize(lista, (x) => { if (aba !== 'detalhes') escolhe(x, false) });
    const abas = [...J.querySelectorAll('[role=tab]')];
    abas.forEach((b, i) => {
      b.onclick = () => { if (aba === b.dataset.a) return; aba = b.dataset.a; if (girando || vista) { girando = false; if (vista) { vista = 0; $('#espVista', J).textContent = NV[0]; desenhaBon() } } SOM.tocar('troca', .5); b.focus({ preventScroll: true }); pintaAba(); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo.matches ? 'auto' : 'smooth' }) };
      b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; const n = d ? abas[(i + d + abas.length) % abas.length] : e.key === 'Home' ? abas[0] : e.key === 'End' ? abas[abas.length - 1] : e.key === 'ArrowDown' ? null : undefined; if (n) { e.preventDefault(); n.focus(); n.click() } else if (n === null) { e.preventDefault(); (lista.querySelector('[tabindex="0"]') || lista.firstElementChild).focus() } };
    });
    $('#espVolta', J).onclick = () => { ap = { ...antes, detalhes: [...antes.detalhes] }; SOM.tocar('troca', .5); pintaAba(); redesenha(); pintaRodape() };
    let gravando = false;
    const sair = () => { if (gravando || !vivo) return; vivo = false; removeEventListener('keydown', esc); fechaVeu(v, ctx); setTimeout(() => limpa(ctx.atual ? ctx.atual() : ctx.ap), 400) };
    $('#espX', J).onclick = sair;
    let avisou = 0; const segura = () => { SOM.tocar('erro', .4); nega(J); avisa(J, 'Grave ou desfaça antes de sair. O <strong>X</strong>' + (SIS.fino.matches ? ' (ou Esc de novo)' : '') + ' fecha sem gravar.'); avisou = performance.now() };
    function esc(e) { if (e.key === 'Escape') { e.preventDefault(); if (gravando) return; if (mudou() && performance.now() - avisou > 2500) segura(); else sair() } }
    addEventListener('keydown', esc);
    const aberto = performance.now();
    v.addEventListener('pointerdown', e => { if (e.target !== v || performance.now() - aberto < 300) return; if (gravando) return; if (mudou()) { segura(); return } sair() });
    $('#espOk', J).onclick = async () => {
      if (!mudou() || gravando) return;
      if (custa && ctx.tempo < custa) { SOM.tocar('erro'); avisa(J, 'Falta Tempo: o espelho custa <strong>1h</strong>.'); return }
      gravando = true; $('#espOk', J).disabled = true; $('#espVolta', J).disabled = true; $('#espOk span', J).textContent = 'Gravando…'; J.setAttribute('aria-busy', 'true'); $('.corpo', J).inert = true;
      SOM.tocar('confirma'); setTimeout(() => SOM.tocar('premio', .6), 160);
      try { await ctx.aplica(ap, custa) } catch { gravando = false; $('.corpo', J).inert = false; $('#espOk span', J).textContent = 'Gravar'; J.removeAttribute('aria-busy'); $('#espOk', J).disabled = false; $('#espVolta', J).disabled = false; SOM.tocar('erro'); avisa(J, 'Não deu para gravar agora. Tente de novo.'); return }
      J.removeAttribute('aria-busy'); ctx.aviso = custa ? 'Aparência gravada, menos 1h de Tempo.' : 'Aparência gravada. Primeira vez, grátis.';
      avisa(J, custa ? 'Aparência gravada · <strong>−1h de Tempo</strong>' : 'Aparência gravada · <strong>primeira vez, grátis</strong>');
      gravando = false; sair();
    };
    pintaRodape(); redesenha(); pintaAba();
    setTimeout(() => focoInicial(J, abas.find(b => b.dataset.a === aba) || abas[0]), 60);
  }

  /* ============ o GUARDA-ROUPA ============ */
  const TRANCADAS = [
    { id: 't1', req: 'Guardar 24h de Tempo', prog: [12.7, 24] },
    { id: 't2', req: 'Um Arcano no Estágio III', prog: [2, 3] },
    { id: 't3', req: 'Vencer 5 Deadly Votes', prog: [1, 5] },
  ];
  function guarda(ctx) {
    let ap = { ...ctx.ap }, sel = ap.roupa;
    const ROUPAS = BONECO.META.roupas;
    const v = abreVeu(`<section class="jan guarda" role="dialog" aria-modal="true" aria-labelledby="grNome" aria-describedby="grT" hidden>${cantos}
<header><span class="losango cheio"></span><span id="grNome">Guarda-roupa</span><span class="sep">·</span><span class="sub">o armário</span><button class="x" id="grX" aria-label="Fechar o guarda-roupa">${xis}</button></header>
<div class="corpo">
  <div class="provador">
    <div class="pedestal" aria-hidden="true"><canvas id="grBon" width="80" height="96"></canvas><i class="aro"></i><i class="aro a2"></i></div>
    <div class="ficha"><small id="grEst">Vestindo agora</small><h2 id="grT">Uniforme</h2><p class="lin" id="grLin"></p></div>
  </div>
  <div class="cabide">
    <div class="trilho" aria-hidden="true"><i></i></div>
    <div class="ganchos" id="grOp" role="listbox" aria-label="Roupas">
      ${ROUPAS.map(r => `<div role="option" tabindex="-1" data-v="${r}"><i class="gancho" aria-hidden="true"></i><span class="cab"><canvas width="80" height="96"></canvas></span><span class="nome">${NOMES.roupa[r]}</span><span class="estado"></span><small class="desc">${LINHA_ROUPA[r]}</small></div>`).join('')}
      <div class="trilho t2" aria-hidden="true"><i></i></div>
      ${TRANCADAS.map(t => `<div role="option" tabindex="-1" data-v="${t.id}" data-trava="1" aria-disabled="true" aria-label="Trancada. ${t.req.replace(/<[^>]+>/g, '')}. Progresso ${String(t.prog[0]).replace('.', ',')} de ${t.prog[1]}"><i class="gancho" aria-hidden="true"></i><span class="cab trancada"><canvas width="80" height="96"></canvas><span class="cad">${ICONE.cadeado}</span></span><span class="nome">Trancada</span><span class="req">${t.req}</span><span class="barra-req" aria-hidden="true" style="--p:${Math.round(t.prog[0] / t.prog[1] * 100)}%"><i></i></span></div>`).join('')}
    </div>
    <p class="dica-desl" aria-hidden="true">Deslize para ver as roupas</p>
  </div>
</div>
<footer><div class="custo"><span class="k">Trocar de roupa</span><b class="ouro">Sempre grátis</b><small>Roupas novas chegam com Tempo ou cumprindo requisitos (provisórios)</small></div><div class="botoes"><button class="bt sim" id="grOk"><span>Vestir</span></button></div></footer>
</section>`);
    const J = v.firstElementChild, lista = $('#grOp', J), bon = $('#grBon', J);
    const G = ANIMA.ator({ nome: 'Provador', cintura: 68, sombra: false, x: 40, y: ANIMA.PE, dir: 0 });   // anda no lugar sobre o pedestal
    let vivo = true;
    (async () => {
      for (const el of lista.querySelectorAll('[role=option]')) {
        if (!vivo) return;
        const cv = el.querySelector('canvas');
        if (el.dataset.trava) {   // a silhueta: o corpo sem detalhe, na cor do fio
          const im = await frente({ ...ap, detalhes: [] }); cv.getContext('2d').putImageData(im, 0, 0);
          const c = cv.getContext('2d'); c.globalCompositeOperation = 'source-in'; c.fillStyle = getComputedStyle(J).getPropertyValue('--silhueta') || '#1a2a48'; c.fillRect(0, 0, 80, 96);
        } else cv.getContext('2d').putImageData(await frente({ ...ap, roupa: el.dataset.v }), 0, 0);
      }
    })();
    let pedido = 0; async function prova() { const n = ++pedido, im = await sheet({ ...ap, roupa: sel }); if (n === pedido) { G.folha = emCanvas(im); ANIMA.atualiza(G, 0, performance.now()); poe(bon, G) } }   // desenha já: com "reduzir movimento" o laço pode estar dormindo
    const tiraG = ANIMA.relogio((dt, t) => {
      if (!vivo) { tiraG(); return }
      G.movido = !calmo.matches; G.dist = G.movido ? G.dist + ANIMA.TEMPO.vel * dt : 0;   // o mesmo passo do Quarto; parado com "reduzir movimento"
      if (ANIMA.atualiza(G, dt, t) && G.folha) poe(bon, G);
    }, () => !vivo || !calmo.matches);   // com "reduzir movimento" fica parado: nada a animar
    function pinta() {
      lista.querySelectorAll('[role=option]').forEach(o => { const s = o.dataset.v === sel; o.setAttribute('aria-selected', s); o.tabIndex = s ? 0 : -1; const e = o.querySelector('.estado'); if (e) e.textContent = o.dataset.v === ap.roupa ? 'Vestida' : ''; o.classList.toggle('vestida', o.dataset.v === ap.roupa) });
      $('#grT', J).textContent = NOMES.roupa[sel];
      $('#grEst', J).textContent = sel === ap.roupa ? 'Vestindo agora' : 'Provando';
      $('#grLin', J).textContent = LINHA_ROUPA[sel];
      $('#grOk', J).disabled = sel === ap.roupa;
      prova();
    }
    function escolhe(x, comSom = true) {
      const o = lista.querySelector(`[data-v="${x}"]`);
      if (o.dataset.trava) { if (comSom) { SOM.tocar('erro', .5); o.classList.remove('nega'); void o.offsetWidth; o.classList.add('nega') } return }
      if (sel === x) return; sel = x; SOM.tocar('seleciona', comSom ? .7 : .35);
      const p = $('.pedestal', J); p.classList.remove('troca'); void p.offsetWidth; p.classList.add('troca'); pinta();
    }
    lista.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (!o) return; o.focus({ preventScroll: true }); escolhe(o.dataset.v); if (celular() && !o.dataset.trava) centra(lista, o, true) });
    setas(lista, escolhe, true); deslize(lista, x => escolhe(x, false), () => { if (sel !== ap.roupa) { sel = ap.roupa; pinta() } });   // parou numa trancada: nada fica "em prova"
    let vestindo = false;
    const sair = () => { if (vestindo || !vivo) return; vivo = false; removeEventListener('keydown', esc); fechaVeu(v, ctx); setTimeout(() => limpa(ctx.atual ? ctx.atual() : ctx.ap), 400) };
    $('#grX', J).onclick = sair;
    let avisou = 0; const segura = () => { SOM.tocar('erro', .4); nega(J); avisa(J, 'Vista ou feche no <strong>X</strong>' + (SIS.fino.matches ? ' (ou Esc de novo)' : '') + ': a roupa em prova não foi vestida.'); avisou = performance.now() };
    function esc(e) { if (e.key === 'Escape') { e.preventDefault(); if (sel !== ap.roupa && performance.now() - avisou > 2500) segura(); else sair() } }
    addEventListener('keydown', esc);
    const aberto = performance.now();
    v.addEventListener('pointerdown', e => { if (e.target !== v || performance.now() - aberto < 300) return; if (sel !== ap.roupa) { segura(); return } sair() });
    $('#grOk', J).onclick = async () => {
      if (sel === ap.roupa || vestindo) return; vestindo = true; $('#grOk', J).disabled = true; $('#grOk span', J).textContent = 'Trocando…'; J.setAttribute('aria-busy', 'true'); const corpoG = $('.corpo', J); if (corpoG) corpoG.inert = true; const nomeVestido = NOMES.roupa[sel]; SOM.tocar('confirma'); const antes = ap.roupa; ap.roupa = sel;
      try { await ctx.aplica(ap, 0) } catch { ap.roupa = antes; if (corpoG) corpoG.inert = false; vestindo = false; $('#grOk span', J).textContent = 'Vestir'; J.removeAttribute('aria-busy'); $('#grOk', J).disabled = false; SOM.tocar('erro'); avisa(J, 'Não deu para vestir agora. Tente de novo.'); return }
      J.removeAttribute('aria-busy'); ctx.aviso = `Vestiu: ${nomeVestido}.`;
      avisa(J, `Vestiu: <strong>${nomeVestido}</strong>`); vestindo = false; sair();
    };
    pinta(); requestAnimationFrame(() => centra(lista, lista.querySelector('[aria-selected=true]'), false));
    setTimeout(() => focoInicial(J, lista.querySelector('[aria-selected=true]') || lista.firstElementChild), 60);
  }
  return { espelho, guarda };
})();
