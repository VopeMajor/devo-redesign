/* DEVO v3 · o telefone da sala (a agenda dos vínculos), o antiquário (presentes e decorações) e a entrega de um presente.
   Os dados vêm de VISITANTES.D; comprar, favoritar, decorar e presentear passam pelo servidor, que confere tudo. */
window.VINCULOS = (() => {
  const { SOM, calmo, EST } = SIS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const esc = t => PONTE.cru(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), CEL = '(max-width:760px) and (min-height:561px),(max-width:559px)', cel = () => matchMedia(CEL).matches, deitado = () => matchMedia('(min-width:560px) and (max-height:560px)').matches, porFolha = () => cel() || deitado() ? 1 : 2;
  const horas = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') + 'min' : ''}`;
  const FUNDO = ['#palco', '.barra-q', '#ctl'], XIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M12 9.500l2.500 2.500-2.500 2.500L9.500 12z" fill="currentColor"/></svg>';
  const MOLDURA = '<i class="sis-luz" aria-hidden="true"><i class="sis-orn"></i></i><i class="sis-gm tl" aria-hidden="true"></i><i class="sis-gm tr" aria-hidden="true"></i><i class="sis-gm bl" aria-hidden="true"></i><i class="sis-gm br" aria-hidden="true"></i>';

  /* a janela: título, corpo e o jeito de fechar (X, Esc, Voltar do aparelho e toque fora) */
  function janela(cls, titulo, sub, corpo, aoFechar) {
    const volta = document.activeElement, v = document.createElement('div'); v.className = 'veu veu-q';
    v.innerHTML = `<section class="jan sis-janela ${cls}" role="dialog" aria-modal="true" aria-labelledby="vcNome" tabindex="-1" hidden>${MOLDURA}<header><span class="losango cheio"></span><span id="vcNome">${titulo}</span><span class="sep">·</span><span class="sub">${sub}</span><button class="x" aria-label="Fechar">${XIS}</button></header><div class="corpo">${corpo}</div><p class="so-leitor" role="status"></p></section>`;
    document.body.append(v); FUNDO.forEach(q => { const n = $(q); if (n) n.inert = true }); const J = v.firstElementChild, t0 = performance.now(); SIS.abrir(J, 'abre'); J.focus({ preventScroll: true });
    let viva = true, ocupada = false, quer = false, solta = SIS.camada(() => fecha());
    const tecla = e => { if (e.key === 'Escape' && !e.repeat) { e.preventDefault(); fecha() } else if (e.key === 'Tab') { const f = $$('button:not(:disabled),[tabindex="0"]', J).filter(b => b.offsetWidth && !b.closest('[inert]')), a = document.activeElement; if (!f.length) return; if (e.shiftKey ? a === f[0] || a === J : a === f[f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus() } } };
    function fecha(r) { if (!viva) return; if (ocupada) { quer = true; return }   // compra ou entrega no ar: fecha assim que o servidor responder
      viva = false; removeEventListener('keydown', tecla); solta(); SIS.fechar(J, () => { v.remove(); FUNDO.forEach(q => { const n = $(q); if (n) n.inert = false }); volta && volta.focus && volta.focus({ preventScroll: true }); aoFechar(r) }) }
    addEventListener('keydown', tecla); $('.x', J).onclick = () => fecha(); v.addEventListener('pointerdown', e => { if (e.target === v && performance.now() - t0 > 300) fecha() });
    return { J, fecha, diz: t => { const n = $('[role=status]', J); n.textContent = ''; setTimeout(() => { n.textContent = t }, 60) }, get viva() { return viva }, prende() { ocupada = true }, pronto(r) { ocupada = false; fecha(r) }, solta() { ocupada = false; if (quer) fecha(); return viva } };
  }
  const erro = (W, t) => { SOM.tocar('erro', .4); SIS.toast(esc(t), 'vinculos') };   // o aviso já é lido pelo leitor de tela

  /* folhas que passam para o lado: arrastar, setas ou os pontos. `aoMudar(i)` avisa a folha da vez */
  function folhas(raiz, n, aoMudar, ini = 0) {
    const tr = $('.vc-trilho', raiz), pts = $('.vc-pontos', raiz), [a, b] = [$('.vc-seta.a', raiz), $('.vc-seta.b', raiz)]; let i = -1, alvo = ini;
    pts.innerHTML = n > 1 ? Array.from({ length: n }, (_, k) => `<i${k === ini ? ' class="on"' : ''}></i>`).join('') : ''; raiz.classList.toggle('uma', n < 2);
    const pinta = k => { if (k === i) return; i = k; $$('i', pts).forEach((p, j) => p.classList.toggle('on', j === k)); const f = document.activeElement; if (k === 0 && f === a && n > 1) { b.disabled = false; b.focus({ preventScroll: true }) } if (k >= n - 1 && f === b && n > 1) { a.disabled = false; a.focus({ preventScroll: true }) } a.disabled = k === 0; b.disabled = k >= n - 1; [...tr.children].forEach((f, j) => { f.inert = j !== k }); aoMudar && aoMudar(k) };
    const vai = k => { alvo = k = Math.max(0, Math.min(n - 1, k)); clearTimeout(vai.t); vai.t = setTimeout(() => { alvo = i }, 700); tr.scrollTo({ left: k * tr.clientWidth, behavior: calmo.matches ? 'instant' : 'smooth' }); if (calmo.matches) pinta(k) };
    tr.onscroll = () => { if (!tr.clientWidth) return; clearTimeout(vai.t); vai.t = setTimeout(() => { alvo = i }, 160); pinta(Math.max(0, Math.min(n - 1, Math.round(tr.scrollLeft / tr.clientWidth)))) };
    a.onclick = () => { SOM.tocar('toque', .4); vai(alvo - 1) }; b.onclick = () => { SOM.tocar('toque', .4); vai(alvo + 1) };
    tr.scrollTo({ left: ini * tr.clientWidth, behavior: 'instant' }); pinta(Math.min(ini, n - 1)); return { vai, get i() { return i } };
  }
  const SETA = (l, r) => `<button class="vc-seta ${l}" aria-label="${r}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${l === 'a' ? 'M15.500 4L8 12l7.500 8' : 'M8.500 4L16 12l-7.500 8'}" fill="none" stroke="currentColor" stroke-width="2"/><path d="${l === 'a' ? 'M18.500 12l-2-2.500-2 2.500 2 2.500z' : 'M5.500 12l2-2.500 2 2.500-2 2.500z'}" fill="currentColor"/></svg></button>`;

  /* ---------- o colar: uma conta por nível. O centro é Indiferente; à direita a afinidade, à esquerda a hostilidade ---------- */
  function colar(v) {
    const E = v.escala, n = E.length, c = E.findIndex(x => x.id === 'indiferente'), meu = E.findIndex(x => x.id === v.nivel);
    const X = k => 18 + 264 * k / (n - 1), Y = x => 20 + 36 * (1 - ((x - 150) / 132) ** 2);
    // até onde a corrente acende: entre a conta de agora e a próxima, na proporção das Essências
    const x0 = X(c); let x1 = x0; const em = k => E[k].em; if (v.pontos > 0) { x1 = X(n - 1); for (let k = c; k < n - 1; k++) if (v.pontos < em(k + 1)) { x1 = X(k) + (X(k + 1) - X(k)) * (v.pontos - em(k)) / (em(k + 1) - em(k)); break } } else if (v.pontos < 0) { x1 = X(0); for (let k = c; k > 0; k--) if (v.pontos > em(k - 1)) { x1 = X(k) + (X(k - 1) - X(k)) * (v.pontos - em(k)) / (em(k - 1) - em(k)); break } }
    const arco = (a, b) => { const p = []; for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; p.push(`${x.toFixed(1)} ${Y(x).toFixed(1)}`) } return 'M' + p.join('L') };
    const oct = (x, y, r, g = 22.5) => Array.from({ length: 8 }, (_, i) => { const a = (g + i * 45) * Math.PI / 180; return [+(x + Math.cos(a) * r).toFixed(2), +(y + Math.sin(a) * r).toFixed(2)] });
    const P = l => 'M' + l.map(p => p.join(' ')).join('L') + 'z';
    // cada nível é uma pedra lapidada no engaste de latão: rubi na afinidade, ônix em estrela na hostilidade, marfim no centro
    const conta = k => {
      const x = X(k), y = Y(x), on = k === c || (k > c ? k <= meu : k >= meu), neg = k < c, r = k === meu ? 13 : k === c ? 10.5 : 9.5, fora = oct(x, y, r), mesa = oct(x, y, r * .56);
      const lado = i => P([fora[i], fora[(i + 1) % 8], mesa[(i + 1) % 8], mesa[i]]), garra = [45, 135, 225, 315].map(a => { const q = a * Math.PI / 180; return `<circle class="gr" cx="${(x + Math.cos(q) * (r + 1.2)).toFixed(1)}" cy="${(y + Math.sin(q) * (r + 1.2)).toFixed(1)}" r="1.900"/>` }).join('');
      const pontas = Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 * Math.PI / 180, q = i % 2 ? r * .62 : r * (i % 4 ? 1.12 : 1.5); return [+(x + Math.cos(a) * q).toFixed(2), +(y + Math.sin(a) * q).toFixed(2)] });
      const pedra = neg ? `<path class="f" d="${P(pontas)}"/><path class="e" d="M${pontas[4]}L${x} ${y}L${pontas[2]}L${pontas[3]}zM${pontas[0]}L${x} ${y}L${pontas[14]}L${pontas[15]}zM${pontas[12]}L${x} ${y}L${pontas[10]}L${pontas[11]}zM${pontas[8]}L${x} ${y}L${pontas[6]}L${pontas[7]}z"/><circle class="gr" cx="${x}" cy="${y}" r="2.200"/>`
        : `<path class="eng" d="${P(oct(x, y, r + 2.4))}"/><path class="f" d="${P(fora)}"/><path class="e" d="${lado(0)}${lado(1)}${lado(2)}"/><path class="l" d="${lado(4)}${lado(5)}"/><path class="g" d="${fora.map((p, i) => `M${p.join(' ')}L${mesa[i].join(' ')}`).join('')}${P(mesa)}"/><path class="b" d="M${mesa[5]}L${mesa[4]}L${(x - r * .1).toFixed(1)} ${(y - r * .12).toFixed(1)}z"/>${garra}`;
      return `<g class="ct${on ? ' on' : ''}${neg ? ' neg' : ''}${k === c ? ' meio' : ''}${k === meu ? ' meu' : ''}" style="--i:${Math.abs(k - c)}"><ellipse class="s" cx="${x + 1}" cy="${y + 2.6}" rx="${r + 2}" ry="${r + 1.500}"/>${pedra}${k === meu ? `<path class="p" d="M${x - 5} ${y + r + 4}h10l2.500 3.500-7.500 10-7.500-10z"/><path class="p2" d="M${x - 7.5} ${y + r + 7.5}h15M${x - 2.5} ${y + r + 7.5}l2.500 10 2.500-10-2.500-3.500z"/>` : ''}</g>`;
    };
    // continhas de latão enfiadas entre as pedras
    let grao = ''; for (let k = 0; k < n - 1; k++) for (const u of [.36, .5, .64]) { const x = X(k) + (X(k + 1) - X(k)) * u; grao += `<circle class="gr" cx="${x.toFixed(1)}" cy="${Y(x).toFixed(1)}" r="${u === .5 ? 2.6 : 1.7}"/>` }
    return `<svg class="colar" viewBox="0 0 300 98" aria-hidden="true"><path class="fio" d="${arco(X(0), X(n - 1))}"/>${x1 !== x0 ? `<path class="vivo${x1 < x0 ? ' neg' : ''}" pathLength="1" d="${arco(x0, x1)}"/>` : ''}${grao}${E.map((_, k) => k).sort((a, b) => (a === meu) - (b === meu)).map(conta).join('')}</svg>`;
  }
  const retrato = q => q === 'herdeiro' ? '/v3/herdeiro/v2/neutro.webp' : `/v3/gente/${q}-neutro.webp`;
  const ESTRELA = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="e1" d="M20 2.500l4.700 11.300 12.300 1-9.400 8 2.900 12L20 28.300 9.500 34.800l2.900-12-9.400-8 12.300-1z"/><path class="e2" d="M20 8.500l2.900 7.400 8 .7-6.100 5.200 1.900 7.800L20 25.400zM20 8.500v16.900"/><path class="e3" d="M12 17.500l3-.4M13.500 21l2.500-1.200M13.500 28l2-4"/></svg>';
  const frase = v => v.pontos < 0 ? `${v.pontos} Essências` : `${v.pontos} ${v.pontos === 1 ? 'Essência' : 'Essências'}`;
  function cartao(v) {
    const n = esc(v.nome), falta = v.proximo && v.proximo.em - v.pontos;
    return `<article class="vc-cartao" data-npc="${v.npc}" aria-label="${n}"><div class="vc-topo"><figure><img class="r-${v.npc}" src="${retrato(v.npc)}" alt="" draggable="false"></figure><div><h3>${n}</h3><p class="cls">Classe <b>${v.classe}</b></p><p class="tr">${v.tracos.map(t => `<span>${esc(t)}</span>`).join('')}</p></div>
      <button class="vc-fav" aria-pressed="${v.favorito}" aria-label="Favorito da semana: ${n}">${ESTRELA}</button></div>
      ${colar(v)}<p class="nv"><b>${esc(v.nivelNome)}</b><span>${frase(v)}</span></p><p class="vc-falta">${v.pontos >= 0 && v.proximo ? `${falta === 1 ? 'Falta 1 Essência' : `Faltam ${falta} Essências`} para ${esc(v.proximo.nome)}` : v.pontos < 0 ? 'A relação azedou. Presentes ainda ajudam.' : 'O vínculo mais alto.'}</p></article>`;
  }

  /* ---------- o telefone ---------- */
  function telefone({ fecha }) {
    let abrir = null; const D = () => VISITANTES.D;
    const W = janela('vc-tel', 'Telefone', 'vínculos', `<aside class="vc-lado"><div class="vc-fone" aria-hidden="true"><img src="/v3/quarto/img/tel-corpo.webp" alt="" draggable="false"><img class="disco" src="/v3/quarto/img/tel-disco.webp" alt="" draggable="false"></div><p class="vc-favs"></p><button class="vc-visita"><small>Presentes e decorações</small><b>Antiquário</b><i>Ligar para a loja</i></button></aside><div class="vc-livro"><div class="vc-trilho"></div>${SETA('a', 'Página anterior')}${SETA('b', 'Próxima página')}<div class="vc-pontos" aria-hidden="true"></div></div>`, () => { removeEventListener('resize', refaz); abrir ? abrir() : fecha() });
    const J = W.J, livro = $('.vc-livro', J); let F = null, modo = null;
    function pinta() {
      const vs = D() ? D().vinculos : [], f = D() ? D().favoritos : { usados: 0, max: 2, extra: 20 }, por = porFolha(), gr = []; for (let i = 0; i < vs.length; i += por) gr.push(vs.slice(i, i + por)); if (!gr.length) gr.push([]);
      const ini = F ? Math.min(F.i, gr.length - 1) : 0; modo = por; livro.classList.toggle('pe', por === 1);
      $('.vc-trilho', J).innerHTML = gr.map((g, k) => `<div class="vc-folha">${g.length ? g.map(cartao).join('') : '<div class="vc-vazio"><b>Nenhum nome anotado</b><p>Quem visitar a sua Casa entra nesta agenda.</p></div>'}${por === 2 && g.length < 2 ? `<div class="vc-vazio">${g.length ? '<i aria-hidden="true"></i><p>Espaço para o próximo nome.</p>' : ''}</div>` : ''}</div>`).join('');
      $('.vc-favs', J).innerHTML = `<b>${f.usados} de ${f.max}</b> favoritos da semana<small>+${f.extra}% de Essências</small>`;
      $$('.vc-fav', J).forEach(b => b.onclick = () => favorita(b)); F = folhas(livro, gr.length, k => { if (F) W.diz(gr[k].map(v => PONTE.cru(v.nome)).join(' e ')) }, ini);
    }
    async function favorita(b) {
      const q = b.closest('[data-npc]').dataset.npc, v = VISITANTES.vinculo(q), f = D().favoritos; if (b.dataset.vai) return;
      if (v.favorito) return erro(W, `${v.nome} já é favorito até o fim da semana.`); if (f.usados >= f.max) return erro(W, `Os ${f.max} favoritos desta semana já foram escolhidos.`);
      // vale a semana inteira e não se desfaz: pede um segundo toque
      if (b.dataset.certeza && performance.now() - b.dataset.certeza < 350) return;   // um clique duplo não confirma
      if (!b.dataset.certeza) { const t = `Toque de novo para confirmar: ${v.nome} fica favorito até o fim da semana.`; b.dataset.certeza = performance.now(); b.classList.add('certeza'); setTimeout(() => { delete b.dataset.certeza; b.classList.remove('certeza') }, 6000); SOM.tocar('toque', .4); return SIS.toast(esc(t), 'vinculos') }
      b.dataset.vai = 1; const r = await VISITANTES.pede('favoritar', { npc: q }); delete b.dataset.vai; if (!r.ok) return erro(W, r.erro); if (!W.viva) return;
      SOM.tocar('confirma', .6); pinta(); const n = $(`[data-npc="${q}"] .vc-fav`, J); n.classList.add('nova'); n.focus({ preventScroll: true }); W.diz(`${v.nome} agora é favorito.`);
    }
    pinta(); function refaz() { if (W.viva && porFolha() !== modo) pinta() } addEventListener('resize', refaz);
    let disco = 0; const vaiLoja = () => { if (!W.viva) return; abrir = () => loja({ fecha }); W.fecha() };
    $('.vc-visita', J).onclick = () => { if (disco) return; const d = $('.vc-fone', J); SOM.tocar('toque', .6); if (calmo.matches) return vaiLoja(); d.classList.add('disca'); disco = setTimeout(vaiLoja, 1050) };
  }

  /* ---------- a estante, usada pela loja e pela entrega de um presente ---------- */
  const GR = [['basico', 'Básicos', 4], ['regular', 'Regulares', 4], ['premium', 'Premium', 3], ['perfeito', 'Perfeitos', 4], ['especial', 'Natalinos', 5]], quem = q => VISITANTES.artigo(q);
  // no celular, duas tábuas por folha com três peças em cada (oito viram duas folhas de quatro, para nada ficar miúdo)
  function paginasDe(lista, nome, cols) { const baixo = matchMedia('(max-width:760px) and (max-height:720px)').matches, c = cel() ? (!baixo && (lista.length === 7 || lista.length === 8) ? 2 : 3) : deitado() ? 3 : cols, por = baixo || deitado() ? c : lista.length === 10 && cel() ? 5 : c * 2, out = []; for (let i = 0; i < lista.length; i += por) out.push({ nome: lista.length > por ? `${nome} ${['I', 'II', 'III', 'IV', 'V', 'VI'][i / por]}` : nome, cols: c, itens: lista.slice(i, i + por) }); return out }
  const objeto = (x, dar) => `<button class="lj-obj" data-id="${x.id}" aria-pressed="false" aria-label="${esc(x.nome)}, ${dar ? `você tem ${x.tem}` : x.tem === true ? 'é sua' : horas(x.preco) + ' de Tempo'}"><img src="/v3/objetos/${x.id}.webp" alt="" draggable="false" loading="lazy"><span class="lj-et"><i></i><b>${dar ? `×${x.tem}` : x.tem === true ? (x.posta ? 'Na sala' : 'Sua') : horas(x.preco)}</b></span>${!dar && typeof x.tem === 'number' && x.tem ? `<em>×${x.tem}</em>` : ''}</button>`;
  const prateleiras = (p, dar) => { let h = ''; for (let i = 0; i < p.itens.length; i += p.cols) h += `<div class="lj-prat" style="--c:${p.cols}">${p.itens.slice(i, i + p.cols).map(x => objeto(x, dar)).join('')}</div>`; return `<div class="vc-folha" role="group" aria-label="${esc(p.nome)}" style="--l:${Math.ceil(p.itens.length / p.cols)}">${h}</div>` };
  const ESTANTE = topo => `<div class="lj-movel"><img class="lj-corn" src="/v3/quarto/img/loja-cornija.webp" alt="" draggable="false">${topo}<div class="lj-vitrine"><div class="lj-placa"><b></b></div><div class="vc-trilho"></div>${SETA('a', 'Prateleira anterior')}${SETA('b', 'Próxima prateleira')}<div class="vc-pontos" aria-hidden="true"></div></div><img class="lj-pes" src="/v3/quarto/img/loja-rodape.webp" alt="" draggable="false"></div><aside class="lj-ficha"></aside>`;
  const paraQuem = x => x.atrai ? `<li class="mais">Atrai quem é ${esc(x.atrai[0])}<b>+${x.atrai[1]}%</b></li><li class="menos">Afasta quem é ${esc(x.afasta[0])}<b>−${x.afasta[1]}%</b></li>` : x.q === 'perfeito' ? `<li class="mais">Feito para ${esc(quem(x.para))}</li>` : x.traco ? `<li class="mais">Agrada quem é ${esc(x.traco)}</li>` : x.fixo ? `<li class="mais">Agrada a todos<b>+${x.fixo} Essências</b></li>` : '<li class="mais">Agrada a todos</li>';

  function estante(W, { grupos, dar, acao }) {
    const J = W.J, vit = $('.lj-vitrine', J), ficha = $('.lj-ficha', J); let pg = [], sel = null, F = null;
    const acha = () => pg.flatMap(p => p.itens).find(x => x.id === sel);
    function mostra(anima) {
      const x = acha(); $$('.lj-obj', J).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === sel)); if (!x) { ficha.innerHTML = ''; return }
      ficha.innerHTML = `<div class="lj-luz${anima ? ' nova' : ''}" aria-hidden="true"><img src="/v3/objetos/${x.id}.webp" alt="" draggable="false"></div><div class="lj-txt"><h3>${esc(x.nome)}</h3><p>${esc(x.desc)}</p><ul>${paraQuem(x)}</ul></div><div class="lj-pe"></div>`; acao($('.lj-pe', ficha), x, { mostra, pinta });
    }
    function pinta(ini = F ? F.i : 0) {
      pg = grupos().flatMap(([n, l, c]) => paginasDe(l, n, c)); if (!acha()) sel = null; $('.vc-trilho', J).innerHTML = pg.map(p => prateleiras(p, dar)).join('');
      $$('.lj-obj', J).forEach(b => b.onclick = () => { if (sel === b.dataset.id) return; sel = b.dataset.id; SOM.tocar('toque', .4); mostra(true); W.diz(`${$('.lj-txt h3', ficha).textContent}. ${$('.lj-txt p', ficha).textContent} ${$$('.lj-txt li', ficha).map(l => l.textContent.replace(/([+−])/, ', $1')).join('. ')}`) });
      F = folhas(vit, pg.length, k => { $('.lj-placa b', J).textContent = pg[k] ? pg[k].nome : ''; if (F && pg[k]) W.diz(`${pg[k].nome}: ${pg[k].itens.map(x => PONTE.cru(x.nome)).join(', ')}`); if (pg[k] && !pg[k].itens.some(x => x.id === sel)) { sel = pg[k].itens[0].id; mostra(true) } }, Math.min(ini, Math.max(0, pg.length - 1))); mostra();
    }
    const qual = () => cel() ? (matchMedia('(max-width:760px) and (max-height:720px)').matches ? 3 : 1) : deitado() ? 2 : 0; let modo = qual(); const re = () => { if (W.viva && qual() !== modo) { modo = qual(); pinta(0) } }; addEventListener('resize', re); pinta(0);
    return { pinta, mostra, zera() { sel = null; pinta(0) }, solta: () => removeEventListener('resize', re) };
  }

  /* ---------- o antiquário ---------- */
  function loja({ fecha }) {
    let porta = 'presentes', E = null, vai = false; const D = () => VISITANTES.D;
    const W = janela('vc-loja', 'Antiquário', 'a loja', ESTANTE('<div class="lj-portas" role="tablist" aria-label="Portas da loja"><button role="tab" id="lj-aba-p" aria-controls="lj-vit" data-p="presentes" aria-selected="true">Presentes</button><button role="tab" id="lj-aba-d" aria-controls="lj-vit" data-p="decoracoes" aria-selected="false">Decorações</button></div>'), () => { E.solta(); fecha() });
    const grupos = () => porta === 'presentes' ? GR.map(([q, n, c]) => [n, D().presentes.filter(p => p.q === q && p.venda), c]).filter(g => g[1].length) : [['Decorações', D().decoracoes, 3]];
    const acao = (pe, x, { mostra, pinta }) => {
      const deco = porta === 'decoracoes', tem = deco ? x.tem : 0, pobre = EST.tempoMin <= x.preco;
      pe.innerHTML = tem ? `<span class="k">${x.posta ? 'Está na sala' : 'Guardada'}</span><button class="bt sim">${x.posta ? 'Guardar' : 'Pôr na sala'}</button>` : `<span class="k">${pobre ? 'Falta Tempo' : 'Preço'}<b>${horas(x.preco)}</b></span><button class="bt sim"${pobre ? ' disabled' : ''}>Comprar</button>`;
      const b = $('.bt', pe); b.onclick = async () => {
        if (vai) return; vai = true; W.prende(); b.disabled = true;
        const r = tem ? await VISITANTES.pede('decorar', { decoracao: x.id, posta: !x.posta }) : await VISITANTES.pede('comprar', { tipo: deco ? 'decoracao' : 'presente', item: x.id, idem: x.idem ||= crypto.randomUUID() });
        vai = false; if (r.ok && deco) dispatchEvent(new Event('decoracoes')); if (!r.ok) erro(W, r.erro); if (!W.solta()) return; if (!r.ok) { b.disabled = false; b.focus({ preventScroll: true }); return }
        SOM.tocar(tem ? 'toque' : 'confirma', .6); pinta(); SIS.pintaTempo && SIS.pintaTempo();
        const o = $(`.lj-obj[data-id="${x.id}"]`, W.J); if (o && !calmo.matches) { o.classList.add('foi'); setTimeout(() => o.classList.remove('foi'), 900) } const nb = $('.lj-pe .bt:not(:disabled)', W.J) || o; nb && nb.focus({ preventScroll: true });
        W.diz(tem ? (x.posta ? `${x.nome}: guardada.` : `${x.nome}: na sala.`) : `${x.nome}: ${deco ? 'comprada' : 'comprado'}. Menos ${horas(x.preco)} de Tempo.`);
      };
    };
    E = estante(W, { grupos, acao }); const abas = $$('.lj-portas button', W.J);
    const vit = $('.lj-vitrine', W.J); vit.id = 'lj-vit'; vit.setAttribute('role', 'tabpanel'); vit.setAttribute('aria-labelledby', 'lj-aba-p');
    abas.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.onclick = () => { if (porta === b.dataset.p) return; porta = b.dataset.p; SOM.tocar('toque', .5); abas.forEach(o => { o.setAttribute('aria-selected', o === b); o.tabIndex = o === b ? 0 : -1 }); const v = vit; v.setAttribute('aria-labelledby', b.id); v.classList.remove('lj-troca'); void v.offsetWidth; v.classList.add('lj-troca'); E.zera() }; b.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); const o = abas[1 - i]; o.focus(); o.click() } } });
  }

  /* ---------- entregar um presente a quem está de visita ---------- */
  function presentes(npc, { fecha }) {
    const meus = () => VISITANTES.D.presentes.filter(p => p.tem > 0); let depois = null, vai = false;
    if (!meus().length) { const W = janela('vc-loja vc-nada', 'Presente', `para ${esc(quem(npc))}`, '<div class="vc-sem"><img src="/v3/objetos/caixa-de-presentes.webp" alt="" draggable="false"><b>Você não tem presentes</b><p>O Antiquário vende presentes para todos os gostos.</p><button class="bt sim">Ir ao Antiquário</button></div>', () => depois ? depois() : fecha(null)); $('.bt', W.J).onclick = () => { depois = () => loja({ fecha: () => meus().length ? presentes(npc, { fecha }) : fecha(null) }); W.fecha() }; return }
    let E = null; const W = janela(`vc-loja vc-dar${meus().length <= (cel() ? 3 : 4) ? ' poucos' : ''}`, 'Presente', `para ${esc(quem(npc))}`, ESTANTE(''), r => { E.solta(); fecha(r || null) });
    E = estante(W, { dar: true, grupos: () => [['Os seus presentes', meus(), 4]], acao: (pe, x) => {
      const outro = x.q === 'perfeito' && x.para !== npc; pe.innerHTML = `<span class="k">${outro ? 'É de outra pessoa' : 'Você tem'}<b>${outro ? '' : x.tem}</b></span><button class="bt sim"${outro ? ' disabled' : ''}>Entregar</button>`;
      const b = $('.bt', pe); b.onclick = async () => { if (vai) return; vai = true; W.prende(); b.disabled = true; const antes = VISITANTES.vinculo(npc), r = await VISITANTES.pede('presentear', { presente: x.id, idem: x.idem ||= crypto.randomUUID() }); vai = false; if (r.ok) return W.pronto(VISITANTES.agradece(npc, r, antes)); erro(W, r.erro); if (!W.solta()) return; b.disabled = false; b.focus({ preventScroll: true }) };
    } });
  }
  return { telefone, loja, presentes };
})();
