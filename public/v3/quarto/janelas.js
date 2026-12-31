/* DEVO v3 · as janelas do Sistema no Quarto: o Espelho (corpo, rosto e cabelo) e o Guarda-roupa (roupas).
   Desenhos diferentes de propósito: o espelho é um oval com camadas ao lado; o guarda-roupa é um cabide. */
window.JAN = (() => {
  const { SOM, calmo, ICONE, fmtTempo } = SIS;
  const $ = (s, r = document) => r.querySelector(s);
  const celular = () => innerWidth <= 760;
  const NOMES = {
    pele: { clara: 'Tom 1', pessego: 'Tom 2', dourada: 'Tom 3', morena: 'Tom 4', jambo: 'Tom 5', retinta: 'Tom 6' },   // pedido do dono: tons numerados
    cor: { castanho: 'Castanho', preto: 'Preto', platinado: 'Platinado', ruivo: 'Ruivo', vinho: 'Vinho', loiro: 'Loiro', cobre: 'Cobre', carmim: 'Carmim', rosa: 'Rosa', lilas: 'Lilás', azul: 'Azul', verde: 'Verde', grafite: 'Grafite', branco: 'Branco' },
    olhos: { castanho: 'Castanho', vermelho: 'Vermelho', azul: 'Azul', verde: 'Verde', ambar: 'Âmbar', cinza: 'Cinza', violeta: 'Violeta', rosa: 'Rosa', turquesa: 'Turquesa', laranja: 'Laranja', preto: 'Preto', branco: 'Branco' },
    corte: { curto: 'Curto', raspado: 'Raspado', lateral: 'Lateral', coque: 'Coque', rabo: 'Rabo', espetado: 'Espetado', chiquinhas: 'Chiquinhas', cacheado: 'Cacheado', chanel: 'Chanel', lobo: 'Lobo', longo: 'Longo', ondulado: 'Ondulado', tranca: 'Trança', medio: 'Médio', 'meio-preso': 'Meio preso', coques: 'Coques', 'lobo-longo': 'Lobo longo', 'rabo-lado': 'Rabo lateral', volumoso: 'Volumoso', 'cachos-longos': 'Cachos longos', trancas: 'Tranças', moicano: 'Moicano' },
    rosto: { menino: 'Rosto I', menina: 'Rosto II', sereno: 'Sereno', felino: 'Felino', redondo: 'Redondo', severo: 'Severo', gentil: 'Gentil', sorriso: 'Sorriso', vazio: 'Vazio', dama: 'Dama' },
    barba: { sem: 'Sem barba', 'barba-rala': 'Rala', cavanhaque: 'Cavanhaque', 'barba-cheia': 'Cheia' },
    detalhes: { sardas: 'Sardas', pinta: 'Pinta', olheiras: 'Olheiras', corado: 'Corado', cicatriz: 'Cicatriz', curativo: 'Curativo', batom: 'Batom', lagrima: 'Lágrima' },
    mecha: { sem: 'Sem mecha', pontas: 'Pontas', raiz: 'Raiz', metade: 'Metade', frente: 'Frente' },
    tinta: { original: 'Original', vinho: 'Vinho', noite: 'Noite', musgo: 'Musgo', ametista: 'Ametista', cinza: 'Cinza', terra: 'Terra', marfim: 'Marfim' },
    acess: { oculos: 'Óculos', escuros: 'Lentes escuras', 'tapa-olho': 'Tapa-olho', mascara: 'Meia máscara', brincos: 'Brincos', presilhas: 'Presilhas', laco: 'Laço', rosa: 'Rosa', cartola: 'Cartola', chifres: 'Chifres', coroa: 'Coroa' },
    sobr: { serena: 'Serena', firme: 'Firme', reta: 'Reta', arqueada: 'Arqueada', marcante: 'Marcante', fina: 'Fina' },
    altura: { baixa: 'Baixa', media: 'Média', alta: 'Alta' },
    roupa: { uniforme: 'Uniforme', casual: 'Casual gótico', social: 'Social' },
  };
  // o que cada camada mostra na miniatura (recorte do quadro parado de frente, em px do quadro 80×96) e o zoom
  const M = () => BONECO.META, igualA = k => (ap, x) => ap[k] === x, troca = k => (ap, x) => ({ ...ap, [k]: x });
  const sem = (ap, ...ks) => { const n = { ...ap }; ks.forEach(k => delete n[k]); return n }, rgb = c => c.join(',');
  const LUGAR = { oculos: 0, escuros: 0, 'tapa-olho': 0, mascara: 0, brincos: 1, presilhas: 2, laco: 2, rosa: 2, cartola: 2, chifres: 2, coroa: 2 }, ACESS = Object.keys(LUGAR);
  const LADOS = ['rosto', 'orelhas', 'cabeça'];
  const CAMADAS = [
    { id: 'pele', nome: 'Pele', num: 'I', corte: [26, 22, 30, 26], z: 3, vals: () => Object.keys(M().peles), tem: igualA('pele'), poe: troca('pele'), cor: x => rgb(M().peles[x]) },
    { id: 'rosto', nome: 'Rosto', num: 'II', corte: [28, 28, 26, 18], z: 4, vals: () => [...M().rostos, ...Object.keys(M().camadas.rosto)], tem: (ap, x) => (ap.olhar || ap.rosto) === x, poe: (ap, x) => M().rostos.includes(x) ? { ...sem(ap, 'olhar'), rosto: x } : { ...ap, olhar: x } },
    { id: 'olhos', nome: 'Olhos', num: 'III', corte: [30, 32, 22, 10], z: 5, vals: () => Object.keys(M().olhos), tem: igualA('olhos'), poe: (ap, x) => ap.olho2 === x ? { ...sem(ap, 'olho2'), olhos: x } : { ...ap, olhos: x }, cor: x => rgb(M().olhos[x][1]) },
    { id: 'olho2', nome: 'Segundo olho', aba: '2º olho', num: 'IV', corte: [30, 32, 22, 10], z: 5, nomes: 'olhos', vals: ap => ['igual', ...Object.keys(M().olhos).filter(x => x !== ap.olhos)], tem: (ap, x) => (ap.olho2 || 'igual') === x, poe: (ap, x) => x === 'igual' ? sem(ap, 'olho2') : { ...ap, olho2: x }, cor: x => M().olhos[x] && rgb(M().olhos[x][1]) },
    { id: 'corte', nome: 'Cabelo', num: 'V', corte: [16, 4, 48, 48], z: 2, vals: () => M().cortes, tem: igualA('corte'), poe: troca('corte') },
    { id: 'cor', nome: 'Cor do cabelo', aba: 'Cor', num: 'VI', corte: [18, 6, 44, 40], z: 2, vals: () => Object.keys(M().cores), tem: igualA('cor'), poe: (ap, x) => ap.cor2 === x ? { ...sem(ap, 'mecha', 'cor2'), cor: x } : { ...ap, cor: x }, cor: x => rgb(M().cores[x][3]) },
    { id: 'mecha', nome: 'Mecha', num: 'VII', corte: [16, 4, 48, 48], z: 2, vals: () => ['sem', 'pontas', 'raiz', 'metade', 'frente'], tem: (ap, x) => (ap.mecha || 'sem') === x, poe: (ap, x) => x === 'sem' ? sem(ap, 'mecha', 'cor2') : { ...ap, mecha: x, cor2: ap.cor2 || (ap.cor === 'loiro' ? 'vinho' : 'loiro') } },
    { id: 'cor2', nome: 'Cor da mecha', aba: 'Cor da mecha', num: 'VIII', corte: [18, 6, 44, 40], z: 2, nomes: 'cor', vals: ap => Object.keys(M().cores).filter(x => x !== ap.cor), tem: igualA('cor2'), poe: (ap, x) => ({ ...ap, mecha: ap.mecha || 'pontas', cor2: x }), cor: x => rgb(M().cores[x][3]) },
    { id: 'barba', nome: 'Barba', num: 'IX', corte: [28, 34, 26, 14], z: 4, vals: () => M().barbas, tem: igualA('barba'), poe: troca('barba') },
    { id: 'detalhes', nome: 'Detalhes', num: 'X', corte: [28, 32, 26, 14], z: 4, varios: true, vals: () => ['sardas', 'pinta', 'olheiras', ...Object.keys(M().camadas.det)], tem: (ap, x) => ap.detalhes.includes(x), poe: (ap, x) => ({ ...ap, detalhes: ap.detalhes.includes(x) ? ap.detalhes.filter(d => d !== x) : [...ap.detalhes, x].sort() }), so: (ap, x) => ({ ...ap, detalhes: [x] }) },
    { id: 'sobr', nome: 'Sobrancelha', num: 'XI', corte: [290, 290, 188, 94], z: .3, desenho: true, vals: () => Object.keys(RETRATO.SOBR), tem: (ap, x) => (ap.sobr || (RETRATO.sexoDe(ap, PONTE.d.genero) === 'f' ? 'serena' : 'firme')) === x, poe: troca('sobr') },
    { id: 'altura', nome: 'Altura', num: 'XII', corte: [12, 2, 58, 94], z: 1, vals: () => ['baixa', 'media', 'alta'], tem: (ap, x) => (ap.altura || 'alta') === x, poe: (ap, x) => x === 'alta' ? sem(ap, 'altura') : { ...ap, altura: x } },
  ];
  const ARMARIO = [
    { id: 'tinta', nome: 'Cor da roupa', corte: [20, 42, 40, 44], z: 2, vals: () => ['original', ...Object.keys(M().camadas.tintas)], tem: (ap, x) => (ap.tinta || 'original') === x, poe: (ap, x) => x === 'original' ? sem(ap, 'tinta') : { ...ap, tinta: x }, cor: x => M().camadas.tintas[x] && rgb(M().camadas.tintas[x][2]) },
    { id: 'acess', nome: 'Acessórios', corte: [18, 10, 46, 40], z: 2, varios: true, vals: () => ACESS, tem: (ap, x) => (ap.acess || []).includes(x), poe: (ap, x) => { const tinha = (ap.acess || []).includes(x), fica = (ap.acess || []).filter(a => a !== x && (tinha || LUGAR[a] !== LUGAR[x])), l = ACESS.filter(a => fica.includes(a) || (a === x && !tinha)); return l.length ? { ...ap, acess: l } : sem(ap, 'acess') }, so: (ap, x) => ({ ...ap, acess: [x] }) },
  ];
  const CHAVES = ['corte', 'cor', 'rosto', 'pele', 'olhos', 'barba', 'detalhes', 'roupa', 'olhar', 'olho2', 'mecha', 'cor2', 'tinta', 'acess', 'altura', 'sobr'], marca = ap => JSON.stringify(CHAVES.map(k => ap[k] ?? null)), copia = ap => ({ ...ap, detalhes: [...(ap.detalhes || [])].sort() });

  /* ---------- peças trancadas: dá para provar; para gravar, precisa ser sua ---------- */
  const CAD = '<svg class="cad" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.200 11V8a4.800 4.800 0 0 1 9.600 0v3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.500 10.500h15v7.200L12 22.500l-7.500-4.800z" fill="currentColor"/><path d="M12 13.200l1.700 1.900-1 .9.700 3h-2.800l.7-3-1-.9z" fill="var(--vidro2)"/></svg>';
  const usadas = ap => [ap.corte, ...(ap.mecha ? ['mecha-' + ap.mecha] : []), ...(ap.acess || [])], VIA = { poco: ['No Poço', 'Só sai no Poço dos Milagres'], evento: ['Em evento', 'Só vem de evento'] };
  const pecaDe = (c, x) => c.id === 'corte' || c.id === 'acess' ? x : c.id === 'mecha' ? 'mecha-' + x : '';   // a cor Rosa e o acessório Rosa têm o mesmo nome
  const trancada = (ctx, x, antes) => ctx.pecas.find(p => p.id === x && !p.tem && !usadas(antes).includes(x));
  const presaEm = (ctx, ap, antes) => usadas(ap).map(x => trancada(ctx, x, antes)).find(Boolean) || null;
  const horas = m => fmtTempo(m).replace(/ 00min$/, ''), preco = p => p.via === 'tempo' ? horas(p.minutos) : VIA[p.via][0], nomePeca = x => NOMES.corte[x] || NOMES.acess[x] || `Mecha · ${NOMES.mecha[x.slice(6)]}`;
  function custoPeca(ctx, p) {
    if (p.via !== 'tempo') return { falta: true, html: `<span class="k">${nomePeca(p.id)}</span><b class="trc">${CAD}${VIA[p.via][0]}</b><small>${VIA[p.via][1]}. Dá para provar, não para gravar.</small>` };
    const falta = ctx.tempo() - p.minutos <= ctx.reserva;
    return { falta, html: `<span class="k">${nomePeca(p.id)} · fica para sempre</span><b class="carmim">${falta ? `Falta Tempo · ${horas(p.minutos)}` : `−${horas(p.minutos)} de Tempo`}</b><small>Você tem ${fmtTempo(ctx.tempo())}${falta && ctx.reserva ? `; é preciso ficar com ${fmtTempo(ctx.reserva)}` : ''}</small>` };
  }

  const poeHtml = (n, h) => { if (n._h !== h) { n._h = h; n.innerHTML = h } };   // o leitor de tela só ouve quando o texto muda
  /* as opções de uma aba, com a miniatura de cada uma sobre o que a pessoa já escolheu. `vale()` diz se a aba ainda é esta */
  async function pintaOpcoes(lista, c, ap, antes, ctx, vale) {
    lista.setAttribute('aria-multiselectable', c.varios ? 'true' : 'false'); lista.dataset.aba = c.id;
    const nomes = NOMES[c.nomes || c.id], vals = c.vals(ap).filter(x => { const p = trancada(ctx, pecaDe(c, x), antes); return !p || !p.fora });
    lista.style.setProperty('--cols', { 2: 2, 3: 3, 4: 4, 5: 5, 6: 3 }[vals.length] || 4);
    lista.innerHTML = vals.map(x => { const p = trancada(ctx, pecaDe(c, x), antes), k = c.cor && c.cor(x); return `<div role="option" tabindex="-1" data-v="${x}" aria-selected="${c.tem(ap, x)}"${p ? ' class="presa"' : ''}><span class="mini"></span><span class="nome">${nomes[x] || 'Igual ao outro'}</span>${p ? `<span class="tr">${CAD}<span class="so-leitor">Trancado: </span><span${p.via === 'tempo' ? '' : ' class="onde"'}>${preco(p)}</span></span>` : ''}${k ? `<i class="amostra" style="--c:rgb(${k})"></i>` : ''}</div>` }).join('');
    const alvo = () => lista.querySelector('[aria-selected=true]') || lista.firstElementChild; alvo().tabIndex = 0;
    requestAnimationFrame(() => { arruma(lista); centra(lista, alvo(), false) });
    await Promise.all([...lista.children].map(async el => {
      const im = c.desenho ? await RETRATO.testa(ap, PONTE.d.genero, el.dataset.v, c.corte).catch(() => null) : await frente((c.so || c.poe)(c.id === 'altura' ? ap : sem(ap, 'altura'), el.dataset.v)); if (!vale() || !el.isConnected || !im) return;
      if (c.desenho) { im.className = 'liso'; el.querySelector('.mini').append(im); return }
      el.querySelector('.mini').append(corte(im, 0, 0, c.corte, c.z));
    }));
    if (!vale()) return;
    arruma(lista); centra(lista, alvo(), false);
  }
  const marcaOpcoes = (lista, c, ap, x) => lista.querySelectorAll('[role=option]').forEach(o => { o.setAttribute('aria-selected', c.tem(ap, o.dataset.v)); o.tabIndex = o.dataset.v === x ? 0 : -1 });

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

  /* celular (em pé ou deitado): as opções andam para o lado, em uma ou duas fileiras que cabem inteiras na altura.
     No computador, a grade termina numa fileira inteira e só rola quando há mais. */
  const faixa = matchMedia('(max-width:760px),(max-height:560px)');
  function arruma(lista) {
    const n = lista.children.length, dica = lista.closest('.jan').querySelector('.dica-desl');
    if (faixa.matches) {
      const lin = n > 6 && lista.clientHeight >= 318 ? 3 : n > 4 && lista.clientHeight >= 176 ? 2 : 1; lista.style.setProperty('--lin', lin); lista.dataset.lin = lin; lista.style.maxHeight = '';
      lista.classList.toggle('cabe', Math.ceil(n / lin) <= 3); if (dica) dica.hidden = lista.scrollWidth <= lista.clientWidth + 4; return;
    }
    lista.classList.remove('cabe'); if (dica) dica.hidden = true;
    const o = lista.firstElementChild; if (!o || !o.offsetHeight) return;
    const h = o.offsetHeight + 10; lista.style.maxHeight = Math.max(1, Math.floor((388 + 2) / h)) * h - 10 + 8 + 'px';   // 8 = a folga de dentro
  }
  function centra(lista, el, liso) {
    if (!el) return; const modo = liso && !calmo.matches ? 'smooth' : 'auto';
    if (faixa.matches) lista.scrollTo({ left: el.offsetLeft - (lista.clientWidth - el.offsetWidth) / 2, behavior: modo });
    else { const r = lista.getBoundingClientRect(), q = el.getBoundingClientRect(); if (q.top < r.top || q.bottom > r.bottom) lista.scrollTop += q.top - r.top - (r.height - q.height) / 2 }
  }
  function setas(lista, escolhe, horizontal) {
    lista.addEventListener('keydown', e => {
      const ops = [...lista.querySelectorAll('[role=option]')], i = ops.indexOf(document.activeElement); if (i < 0) return;
      const lado = faixa.matches && lista.dataset.lin, cols = lado ? 1 : Math.max(1, getComputedStyle(lista).gridTemplateColumns.split(' ').length), ao = lado ? +lado : 1;
      const passo = { ArrowDown: cols, ArrowRight: ao, ArrowUp: -cols, ArrowLeft: -ao, Home: -1e3, End: 1e3 }[e.key];
      if (passo) { e.preventDefault(); const n = ops[Math.max(0, Math.min(ops.length - 1, i + passo))]; n.focus(); centra(lista, n, true) }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) escolhe(document.activeElement.dataset.v, true) }
    });
  }

  /* ============ o ESPELHO ============ */
  function espelho(ctx) {
    const antes = copia(ctx.ap);
    let ap = copia(antes), aba = 'pele', vista = 0, girando = !calmo.matches, ultGiro = 0;
    const custa = ctx.usado ? ctx.custo : 0;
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
    <button type="button" class="esp-ret" id="espRet" aria-label="Como você aparece nas conversas. Ver de perto" hidden></button>
    <i class="brilho-vidro" aria-hidden="true"></i>
    <div class="giro"><button class="bt-giro" id="espEsq" aria-label="Girar para a esquerda">${ICONE.voltar}</button><span id="espVista" aria-hidden="true">De frente</span><span class="so-leitor" id="espVistaLe" aria-live="polite"></span><button class="bt-giro" id="espDir" aria-label="Girar para a direita">${ICONE.seta}</button></div>
  </figure>
  <div class="painel">
    <h2 id="espT"><small>Camada</small><span id="espCam">Pele</span></h2>
    <div class="camadas" role="tablist" aria-label="Camadas">${CAMADAS.map(c => `<button role="tab" id="tab-${c.id}" data-a="${c.id}" aria-controls="espPainel"><span class="n">${c.num}</span><span class="t">${c.aba || c.nome}</span></button>`).join('')}</div>
    <div role="tabpanel" id="espPainel" aria-labelledby="tab-pele"><div class="opcoes" id="espOp" role="listbox" aria-labelledby="espCam"></div></div>
    <p class="dica-desl" aria-hidden="true">Deslize para o lado</p>
  </div>
</div>
<footer><div class="custo" id="espCusto" role="status"></div><div class="botoes"><button class="bt" id="espVolta"><span>Desfazer</span></button><button class="bt sim" id="espOk"><span>Gravar</span></button></div></footer>
</section>`); OCULTO.noVidro(document.querySelector('.espelho .oval'));
    const J = v.firstElementChild, bon = $('#espBon', J), lista = $('#espOp', J);
    const VISTAS = [0, 2, 3, 1], NV = ['De frente', 'Direita', 'De costas', 'Esquerda'];
    const E = ANIMA.ator({ nome: 'Reflexo', contato: 1, cintura: 68, sombra: false, x: 40, y: ANIMA.PE, dir: 0 });   // pisca e respira como no Quarto
    let pedido = 0; const ret = $('#espRet', J); ret.onclick = () => { girando = false; RETRATO.amplia(ap, PONTE.d.genero) };
    async function retrato() { const n = pedido; if (ret.firstChild) await new Promise(ok => setTimeout(ok, 160)); if (n !== pedido) return; const s = await RETRATO.de(ap, PONTE.d.genero); if (n !== pedido || !ret.isConnected) return; ret.hidden = !s; if (s) { const i = new Image(); i.alt = ''; i.src = s; await i.decode().catch(() => {}); if (n === pedido) ret.replaceChildren(i) } }
    async function redesenha() { const n = ++pedido; retrato(); const im = await sheet(ap); if (n !== pedido) return; E.folha = emCanvas(im); desenhaBon() }
    function desenhaBon() { if (E.dir !== VISTAS[vista]) E.olha(VISTAS[vista]); ANIMA.atualiza(E, 0, performance.now()); if (E.folha) poe(bon, E) }
    let tmMeio = 0;
    function gira(d, user = true) { vista = (vista + d + 4) % 4; if (!calmo.matches) { E.movido = true; E.dist = 0; clearTimeout(tmMeio); tmMeio = setTimeout(() => { E.movido = false; E.dist = 0; desenhaBon() }, ANIMA.TEMPO.meioPasso) }   // meio passo ao virar, como no Status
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

    function mudou() { return marca(ap) !== marca(antes) }
    function pintaRodape() {
      const m = mudou(), presa = presaEm(ctx, ap, antes); $('#espVolta', J).disabled = !m; $('#espOk span', J).textContent = presa ? 'Desbloquear' : 'Gravar';
      if (presa) { const q = custoPeca(ctx, presa); poeHtml($('#espCusto', J), q.html); $('#espOk', J).disabled = q.falta; return }
      const falta = custa && ctx.tempo() - custa <= ctx.reserva, tem = `<small>Você tem ${fmtTempo(ctx.tempo())}${falta && ctx.reserva ? `; é preciso ficar com ${fmtTempo(ctx.reserva)}` : ''}</small>`;
      poeHtml($('#espCusto', J), falta ? `<span class="k">Custo · 1h de Tempo</span><b class="carmim">Falta Tempo</b>${tem}` : custa ? `<span class="k">Custo</span><b class="carmim">−1h de Tempo</b>${tem}` : `<span class="k">Primeira vez</span><b class="ouro">Grátis</b><small>Depois, cada mudança custa 1h de Tempo</small>`);
      $('#espOk', J).disabled = !m || falta;
    }
    async function pintaAba(liso) {
      const c = CAMADAS.find(x => x.id === aba);
      J.querySelectorAll('[role=tab]').forEach(b => { const s = b.dataset.a === aba; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1 }); $('#espPainel', J).setAttribute('aria-labelledby', 'tab-' + aba);
      $('#espCam', J).textContent = c.nome;
      const minha = aba; await pintaOpcoes(lista, c, ap, antes, ctx, () => aba === minha && vivo);
    }
    function escolhe(x, comSom = true) {
      const c = CAMADAS.find(y => y.id === aba); girando = false;
      if (!c.varios && c.tem(ap, x)) return; ap = c.poe(ap, x);
      marcaOpcoes(lista, c, ap, x);
      SOM.tocar('seleciona', comSom ? .7 : .35); onda(); redesenha(); pintaRodape();
      // trocar o rosto, o cabelo ou a barba muda as miniaturas das outras camadas: refaz só quando trocar de aba
    }
    function onda() { const o = $('.oval', J); o.classList.remove('onda'); void o.offsetWidth; o.classList.add('onda') }
    lista.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (!o) return; o.focus({ preventScroll: true }); escolhe(o.dataset.v); if (!o.dataset.trava) centra(lista, o, true) });
    setas(lista, escolhe); const RL = new ResizeObserver(() => arruma(lista)); RL.observe(lista.parentElement);
    const abas = [...J.querySelectorAll('[role=tab]')];
    abas.forEach((b, i) => {
      b.onclick = () => { if (aba === b.dataset.a) return; aba = b.dataset.a; if (girando || vista) { girando = false; if (vista) { vista = 0; $('#espVista', J).textContent = NV[0]; desenhaBon() } } SOM.tocar('troca', .5); b.focus({ preventScroll: true }); pintaAba(); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo.matches ? 'auto' : 'smooth' }) };
      b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; const n = d ? abas[(i + d + abas.length) % abas.length] : e.key === 'Home' ? abas[0] : e.key === 'End' ? abas[abas.length - 1] : e.key === 'ArrowDown' ? null : undefined; if (n) { e.preventDefault(); n.focus(); n.click() } else if (n === null) { e.preventDefault(); (lista.querySelector('[tabindex="0"]') || lista.firstElementChild).focus() } };
    });
    $('#espVolta', J).onclick = () => { ap = copia(antes); SOM.tocar('troca', .5); pintaAba(); redesenha(); pintaRodape() };
    let gravando = false;
    const sair = () => { if (gravando || !vivo) return; vivo = false; removeEventListener('keydown', esc); soltaV(); fechaVeu(v, ctx); setTimeout(() => limpa(ctx.atual ? ctx.atual() : ctx.ap), 400) };
    $('#espX', J).onclick = sair;
    let avisou = 0; const segura = () => { SOM.tocar('erro', .4); nega(J); avisa(J, 'Grave ou desfaça antes de sair. O <strong>X</strong>' + (SIS.fino.matches ? ' (ou Esc de novo)' : '') + ' fecha sem gravar.'); avisou = performance.now() };
    function esc(e) { if (e.key === 'Escape') { e.preventDefault(); if (gravando || e.repeat) return; if (mudou() && performance.now() - avisou > 2500) segura(); else sair() } }
    addEventListener('keydown', esc);
    const aberto = performance.now();
    let soltaV = SIS.camada(aoVoltar);
    function aoVoltar() { const presa = gravando; if (presa || (mudou() && performance.now() - avisou > 2500)) { if (!presa) segura(); soltaV = SIS.camada(aoVoltar) } else sair() }
    v.addEventListener('pointerdown', e => { if (e.target !== v || performance.now() - aberto < 300) return; if (gravando) return; if (mudou()) { segura(); return } sair() });
    $('#espOk', J).onclick = async () => {
      if (!mudou() || gravando) return;
      const presa = presaEm(ctx, ap, antes); if (presa) { gravando = true; await compra(J, ctx, presa, '#espOk'); gravando = false; pintaRodape(); marcaLivre(lista, presa.id); return }
      if (custa && ctx.tempo() - custa <= ctx.reserva) { SOM.tocar('erro'); avisa(J, 'Falta Tempo: o espelho custa <strong>1h</strong>.'); return }
      gravando = true; $('#espOk', J).disabled = true; $('#espVolta', J).disabled = true; $('#espOk span', J).textContent = 'Gravando…'; J.setAttribute('aria-busy', 'true'); $('.corpo', J).inert = true;
      SOM.tocar('confirma');
      let r; try { r = await ctx.aplica(ap) } catch (e) { gravando = false; $('.corpo', J).inert = false; $('#espOk span', J).textContent = 'Gravar'; J.removeAttribute('aria-busy'); $('#espOk', J).disabled = false; $('#espVolta', J).disabled = false; SOM.tocar('erro'); avisa(J, e.message || 'Não deu para gravar agora. Tente de novo.'); pintaRodape(); $('#espOk', J).focus({ preventScroll: true }); return }
      J.removeAttribute('aria-busy'); SOM.tocar('premio', .6); ctx.aviso = r.minutos ? 'Aparência gravada, menos 1h de Tempo.' : 'Aparência gravada. Primeira vez, grátis.';
      avisa(J, r.minutos ? 'Aparência gravada · <strong>−1h de Tempo</strong>' : 'Aparência gravada · <strong>primeira vez, grátis</strong>');
      gravando = false; sair();
    };
    pintaRodape(); redesenha(); pintaAba();
    setTimeout(() => focoInicial(J, abas.find(b => b.dataset.a === aba) || abas[0]), 60);
  }

  /* paga a peça sem sair da janela: ela fica da pessoa na hora, ainda por gravar */
  async function compra(J, ctx, p, bt) {
    const b = $(bt, J), corpo = $('.corpo', J); if (p.via !== 'tempo') return;
    b.disabled = true; $('span', b).textContent = 'Desbloqueando…'; J.setAttribute('aria-busy', 'true'); corpo.inert = true; SOM.tocar('confirma');
    try { await ctx.peca(p); SOM.tocar('premio', .6); avisa(J, `<strong>${nomePeca(p.id)}</strong> é seu para sempre · −${horas(p.minutos)} de Tempo`) }
    catch (e) { SOM.tocar('erro'); avisa(J, e.message || 'Não deu para desbloquear agora. Tente de novo.') }
    corpo.inert = false; J.removeAttribute('aria-busy'); requestAnimationFrame(() => { if (!b.disabled) b.focus({ preventScroll: true }) });
  }
  function marcaLivre(lista, x) { const o = lista.querySelector(`[data-v="${x.replace(/^mecha-/, '')}"].presa`); if (o && !lista._ctx) { const t = o.querySelector('.tr'); o.classList.remove('presa'); o.classList.add('livre'); t && t.remove() } }

  /* ============ o GUARDA-ROUPA ============ */
  function guarda(ctx) {
    const antes = copia(ctx.ap); let ap = copia(antes), aba = 'roupa';
    const ABAS = [{ id: 'roupa', nome: 'Roupa' }, ...ARMARIO], mudou = () => marca(ap) !== marca(antes);
    const ROUPAS = BONECO.META.roupas;
    const v = abreVeu(`<section class="jan guarda" role="dialog" aria-modal="true" aria-labelledby="grNome" aria-describedby="grT" hidden>${cantos}
<header><span class="losango cheio"></span><span id="grNome">Guarda-roupa</span><span class="sep">·</span><span class="sub">o armário</span><button class="x" id="grX" aria-label="Fechar o guarda-roupa">${xis}</button></header>
<div class="corpo">
  <div class="provador">
    <div class="pedestal" aria-hidden="true"><canvas id="grBon" width="80" height="96"></canvas><i class="aro"></i><i class="aro a2"></i></div>
    <div class="ficha"><small id="grEst">Vestindo agora</small><h2 id="grT">Uniforme</h2><p class="lin" id="grLin"></p></div>
  </div>
  <div class="cabide" data-aba="roupa">
    <div class="camadas tres" role="tablist" aria-label="O que trocar">${ABAS.map((c, i) => `<button role="tab" id="gtab-${c.id}" data-a="${c.id}" aria-controls="grPainel"><span class="n">${['I', 'II', 'III'][i]}</span><span class="t">${c.nome}</span></button>`).join('')}</div>
    <div role="tabpanel" id="grPainel" aria-labelledby="gtab-roupa">
    <div class="trilho" aria-hidden="true"><i></i></div>
    <div class="ganchos" id="grOp" role="listbox" aria-label="Roupas">
      ${ROUPAS.map(r => `<div role="option" tabindex="-1" data-v="${r}"><i class="gancho" aria-hidden="true"></i><span class="cab"><canvas width="80" height="96"></canvas></span><span class="nome">${NOMES.roupa[r]}</span><span class="estado"></span><small class="desc">${LINHA_ROUPA[r]}</small></div>`).join('')}
    </div>
    <div class="opcoes" id="grMais" role="listbox" hidden></div>
    <p class="dica-desl" aria-hidden="true" hidden>Deslize para o lado</p>
    </div>
  </div>
</div>
<footer><div class="custo" id="grCusto" role="status"></div><div class="botoes"><button class="bt sim" id="grOk"><span>Vestir</span></button></div></footer>
</section>`);
    const J = v.firstElementChild, lista = $('#grOp', J), mais = $('#grMais', J), bon = $('#grBon', J);
    const G = ANIMA.ator({ nome: 'Provador', contato: 1, cintura: 68, sombra: false, x: 40, y: ANIMA.PE, dir: 0 });   // anda no lugar sobre o pedestal
    let vivo = true;
    // as três roupas com a cor e os acessórios escolhidos: refeitas ao voltar para a aba
    let feita = ''; async function pintaRoupas() {
      const k = marca({ ...ap, roupa: '' }); if (k === feita) return; feita = k;
      for (const el of lista.querySelectorAll('[role=option]')) { const im = await frente({ ...ap, roupa: el.dataset.v }); if (!vivo || k !== feita) return; el.querySelector('canvas').getContext('2d').putImageData(im, 0, 0) }
    }
    const abas = [...J.querySelectorAll('[role=tab]')];
    function pintaAba() {
      const c = ABAS.find(x => x.id === aba), r = aba === 'roupa'; $('.cabide', J).dataset.aba = aba;
      abas.forEach(b => { const s = b.dataset.a === aba; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1 }); $('#grPainel', J).setAttribute('aria-labelledby', 'gtab-' + aba);
      lista.hidden = $('.trilho', J).hidden = !r; mais.hidden = r; mais.setAttribute('aria-label', c.nome); if (r) { $('.dica-desl', J).hidden = true; pintaRoupas(); return }
      const minha = aba; pintaOpcoes(mais, c, ap, antes, ctx, () => aba === minha && vivo);
    }
    abas.forEach((b, i) => {
      b.onclick = () => { if (aba === b.dataset.a) return; aba = b.dataset.a; SOM.tocar('troca', .5); b.focus({ preventScroll: true }); pintaAba() };
      b.onkeydown = e => { const n = { ArrowRight: abas[(i + 1) % 3], ArrowLeft: abas[(i + 2) % 3], Home: abas[0], End: abas[2] }[e.key]; if (n) { e.preventDefault(); n.focus(); n.click() } else if (e.key === 'ArrowDown') { e.preventDefault(); ((aba === 'roupa' ? lista : mais).querySelector('[tabindex="0"]')).focus() } };
    });
    let pedido = 0; async function prova() { const n = ++pedido, im = await sheet(ap); if (n === pedido) { G.folha = emCanvas(im); ANIMA.atualiza(G, 0, performance.now()); poe(bon, G) } }   // desenha já: com "reduzir movimento" o laço pode estar dormindo
    const tiraG = ANIMA.relogio((dt, t) => {
      if (!vivo) { tiraG(); return }
      G.movido = !calmo.matches; G.dist = G.movido ? G.dist + ANIMA.TEMPO.vel * dt : 0;   // o mesmo passo do Quarto; parado com "reduzir movimento"
      if (ANIMA.atualiza(G, dt, t) && G.folha) poe(bon, G);
    }, () => !vivo || !calmo.matches);   // com "reduzir movimento" fica parado: nada a animar
    const lin = () => { const t = [ap.tinta && `Cor: ${NOMES.tinta[ap.tinta].toLowerCase()}`, ...(ap.acess || []).map(x => NOMES.acess[x])].filter(Boolean); return t.length ? t.join(' · ') : LINHA_ROUPA[ap.roupa] };
    function pinta() {
      const m = mudou(), presa = presaEm(ctx, ap, antes);
      lista.querySelectorAll('[role=option]').forEach(o => { const v = o.dataset.v, s = v === ap.roupa; o.setAttribute('aria-selected', s); o.tabIndex = s ? 0 : -1; o.querySelector('.estado').textContent = v === antes.roupa ? 'Vestida' : ''; o.classList.toggle('vestida', v === antes.roupa) });
      $('#grT', J).textContent = NOMES.roupa[ap.roupa]; $('#grEst', J).textContent = m ? 'Provando' : 'Vestindo agora'; $('#grLin', J).textContent = lin();
      const q = presa && custoPeca(ctx, presa); poeHtml($('#grCusto', J), q ? q.html : '<span class="k">Roupa, cor e acessórios</span><b class="ouro">Troca grátis</b><small>Um acessório no rosto, um na orelha, um na cabeça</small>');
      $('#grOk span', J).textContent = presa ? 'Desbloquear' : 'Vestir'; $('#grOk', J).disabled = !m || !!(q && q.falta);
      prova();
    }
    function escolhe(x, comSom = true) {
      const c = ABAS.find(y => y.id === aba);
      if (aba === 'roupa') { if (ap.roupa === x) return; ap = { ...ap, roupa: x } } else { if (!c.varios && c.tem(ap, x)) return; ap = c.poe(ap, x); marcaOpcoes(mais, c, ap, x) }
      SOM.tocar('seleciona', comSom ? .7 : .35);
      const p = $('.pedestal', J); p.classList.remove('troca'); void p.offsetWidth; p.classList.add('troca'); pinta();
    }
    for (const l of [lista, mais]) {
      l.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (!o) return; o.focus({ preventScroll: true }); escolhe(o.dataset.v); centra(l, o, true) });
      setas(l, escolhe, true);
    }
    const RL = new ResizeObserver(() => { if (!mais.hidden) arruma(mais) }); RL.observe(mais.parentElement);
    let vestindo = false;
    const sair = () => { if (vestindo || !vivo) return; vivo = false; removeEventListener('keydown', esc); soltaV(); fechaVeu(v, ctx); setTimeout(() => limpa(ctx.atual ? ctx.atual() : ctx.ap), 400) };
    $('#grX', J).onclick = sair;
    let avisou = 0; const segura = () => { SOM.tocar('erro', .4); nega(J); avisa(J, 'Vista ou feche no <strong>X</strong>' + (SIS.fino.matches ? ' (ou Esc de novo)' : '') + ': o que está em prova não foi vestido.'); avisou = performance.now() };
    function esc(e) { if (e.key === 'Escape') { e.preventDefault(); if (e.repeat || vestindo) return; if (mudou() && performance.now() - avisou > 2500) segura(); else sair() } }
    addEventListener('keydown', esc);
    const aberto = performance.now();
    let soltaV = SIS.camada(aoVoltar);
    function aoVoltar() { const presa = vestindo; if (presa || (mudou() && performance.now() - avisou > 2500)) { if (!presa) segura(); soltaV = SIS.camada(aoVoltar) } else sair() }
    v.addEventListener('pointerdown', e => { if (e.target !== v || performance.now() - aberto < 300) return; if (vestindo) return; if (mudou()) { segura(); return } sair() });
    $('#grOk', J).onclick = async () => {
      if (!mudou() || vestindo) return; vestindo = true;
      const presa = presaEm(ctx, ap, antes); if (presa) { await compra(J, ctx, presa, '#grOk'); vestindo = false; pinta(); marcaLivre(mais, presa.id); return }
      $('#grOk', J).disabled = true; $('#grOk span', J).textContent = 'Trocando…'; J.setAttribute('aria-busy', 'true'); const corpoG = $('.corpo', J); corpoG.inert = true; const soVisual = ap.roupa === antes.roupa, nomeVestido = NOMES.roupa[ap.roupa]; SOM.tocar('confirma');
      try { await ctx.aplica(ap) } catch (e) { if (corpoG) corpoG.inert = false; vestindo = false; $('#grOk span', J).textContent = 'Vestir'; J.removeAttribute('aria-busy'); $('#grOk', J).disabled = false; SOM.tocar('erro'); avisa(J, e.message || 'Não deu para vestir agora. Tente de novo.'); $('#grOk', J).focus({ preventScroll: true }); return }
      J.removeAttribute('aria-busy'); ctx.aviso = soVisual ? 'Visual trocado.' : `Vestiu: ${nomeVestido}.`;
      avisa(J, soVisual ? '<strong>Visual trocado</strong>' : `Vestiu: <strong>${nomeVestido}</strong>`); vestindo = false; sair();
    };
    pinta(); pintaAba(); requestAnimationFrame(() => centra(lista, lista.querySelector('[aria-selected=true]'), false));
    setTimeout(() => focoInicial(J, lista.querySelector('[aria-selected=true]') || lista.firstElementChild), 60);
  }
  return { espelho, guarda };
})();
