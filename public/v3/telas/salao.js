/* Salão das Máscaras · o teatro. Regras do jogo (lib/devo/salao*.ts, components/v2/apps/salao*.tsx): contagem de três em três dias, leilões e
   lances em Tempo, Mercado de preço fixo, mural de anúncios, Bandeja, Calendário Devo e a apresentação do Herdeiro (falas literais).
   Quem decide tudo é o servidor (/api/salao): aqui só se mostra o que ele conta (D) e se pede (PONTE.salao), e cada resposta
   já traz o estado novo. */
(function () {
  const { SOM, ICONE, EST, calmo } = SIS, { FALAS, AVISO, CFG, LE, ROT, ST_LOTE, ST_AN } = SALAO, { cru } = PONTE, { bt, vazio, lista, emPaginas, esc, cel } = CD;
  const baixa = matchMedia('(max-width:760px) and (max-height:760px)'), H = 36e5, DIA = 864e5, FOTO = () => document.documentElement.classList.contains('foto');
  const IMG = n => `/v3/img-salao/${n}.webp`, M = n => matchMedia('(max-width:760px)').matches ? n + '-m' : n, ARTE = c => `/images/cartas/${c.id}/arte-256.webp`, ARTEG = c => CARTAS_ART(c.id), LAM = r => IMG('carta-' + r)
  const CAT = {}, indexa = () => CARTAS_DADOS.forEach(c => CAT[c.id] = c); indexa(); PONTE.aoCat.push(indexa);
  const CARTA = id => CAT[id] || { id, n: 'Carta', r: 'comum', ef: '', fl: '', t: '', peso: 1 }, RN = CARTAS_RN, ORD = ['comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional'], serve = c => ORD.indexOf(c.r) >= ORD.indexOf(CFG.minima);
  const T = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? `${h}h` : '') + (h && r ? ' ' : '') + (r || !h ? `${r}min` : '') };
  const N3 = n => String(n).padStart(3, '0'), ED = n => String(n + 1).padStart(2, '0'), liq = (v, com = CFG.comissao) => Math.max(0, Math.floor(v - v * com / 100)), AG = () => Date.now() + (D ? D.dif : 0);
  const br = ms => new Date(ms - 3 * H), D2 = n => String(n).padStart(2, '0'), MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const quando = ms => { const d = br(ms); return `${SEM[d.getUTCDay()].toLowerCase()}, ${d.getUTCDate()} de ${MES[d.getUTCMonth()]}, ${D2(d.getUTCHours())}h${D2(d.getUTCMinutes())}` };
  const partes = ms => { const s = Math.max(0, Math.ceil(ms / 1e3)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60] };
  const emDias = ms => { const n = Math.round((Math.floor((ms - 3 * H) / DIA)) - Math.floor((AG() - 3 * H) / DIA)); return n <= 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `Em ${n} dias` };
    const mini = id => CARTA_FECHADA(CARTA(id), ARTE(CARTA(id)));
  const nCopias = n => n === 1 ? '1 cópia' : n + ' cópias';
  let presas = {};   // cópias já comprometidas numa troca
  const lePresas = async () => { const r = await PONTE.busca('trocas'); if (r.ok) presas = r.d.presas || {} };
  let D = null, foto = '', erro = '', vez = 0, aba = 'leiloes', foco = null; const modo = { mercado: 'venda', anuncios: 'mural' };
  function poeD(p) { vez++; const { agora, ...f } = p; foto = JSON.stringify(f); erro = ''; D = p.liberado ? LE(p) : { trancada: p.motivo } }
  /* true = mudou alguma coisa. Uma leitura que saiu antes de um pedido não apaga o que o pedido trouxe. */
  document.addEventListener('destranca', () => { if (D && D.trancada) { vez++; D = null; foto = erro = '' } });
  async function busca() { const a = foto + erro, v = vez, r = await PONTE.busca('salao'); if (v !== vez) return false; if (r.ok) { const { agora, ...f } = r.d; if (JSON.stringify(f) === foto) { if (r.d.liberado) D.dif = agora - Date.now(); return false } poeD(r.d) } else if (!D) erro = r.erro; return foto + erro !== a }
  SIS.cedo.salao = () => { busca(); lePresas() };
  const TEATRO = aberto => `<div class="sa-teatro ${aberto ? 'aberto' : ''}" aria-hidden="true"><div class="tt-boca"><img class="tt-fundo" src="${IMG(M('fundo'))}" alt=""><img class="tt-luz" src="${IMG(M('facho'))}" alt=""><i class="tt-cort e"><img src="${IMG(M('cortina'))}" alt=""></i><i class="tt-cort d"><img src="${IMG(M('cortina'))}" alt=""></i><i class="tt-som"></i></div><img class="tt-quadro" alt="" fetchpriority="high"><img class="tt-gente" src="${IMG(M('plateia'))}" alt=""><i class="tt-veu"></i><p class="sa-espera">Abrindo as cortinas…</p></div>`;
  /* a boca de cena acompanha a área do palco: cx = centro, area = largura livre, borda = onde começa a janela da direita */
  function geo(TT, { cx, area, borda, desvio }) {
    const c = cel.matches, A = innerHeight, bar = c ? 62 : 68, men = c ? 0 : 84, alto = A - (c ? 128 : 96), alta = c || area / alto < 1.02, B = alta ? [.152, .848, .165] : [.212, .787, .15];
    let fw = alta ? Math.max(area * (c ? 1.1 : 1.06), alto * .6) : Math.min(alto * 1.5, area * .8 / (B[1] - B[0])); if (alta) fw = Math.min(fw, area * 1.24); else if (borda === innerWidth) fw = Math.max(fw, area * 1.03, cx * 2 + 4);
    const top = c ? bar + (A >= 700 || TT.classList.contains('a-espera') ? 18 : -6) : 46, fh = Math.max(fw * (alta ? 1.5 : 1 / 1.5), A - (c ? 66 : 0) - top), cx0 = cx + (alta ? 0 : desvio), bw = fw * (B[1] - B[0]), bt0 = top + fh * B[2];
    const Q = TT.querySelector('.tt-quadro'), src = IMG(alta ? c ? 'quadro-m' : 'quadro-cel' : 'quadro-pc'); if (!Q.src.endsWith(src)) Q.src = src;
    Object.entries({ fx: cx0 - fw / 2, fy: top, fw, fh, fr: Math.max(0, cx0 + fw / 2 - borda), bx: cx0 - bw / 2, by: bt0, bw, bh: A - bt0, ax: men, aw: borda - men + 40 }).forEach(([k, v]) => TT.style.setProperty('--' + k, v + 'px'));
    return { A, bar, bw, bt0, topo: Math.round(top + fh * (alta ? .238 : .222) - bar), desvio: cx0 - cx };
  }
  /* a carta do palco: a frente aprovada, fechada embaixo, com o nome na fita */
  let nP = 0; const CARTA_PALCO = c => { const id = 'cppN' + ++nP; return `<span class="cpp"><img class="a" fetchpriority="high" src="${ARTEG(c)}" alt="" draggable="false"><img class="m" fetchpriority="high" src="${LAM(c.r)}" alt="" draggable="false"><svg viewBox="0 0 850 1445" aria-hidden="true"><path id="${id}" d="M165 1212Q425 1148 685 1212" fill="none"/><text font-size="${cru(c.n).length > 22 ? 38 : cru(c.n).length > 17 ? 46 : 54}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc(c.n)}</textPath></text></svg></span>` };

  SIS.telas.salao = {
    montar(el) {
      const ts = []; let PG = null, soltas = [], P = {}, viva = true, tq = 0, anunciado = -1, S0 = null, aprs = null, ocupado = false;
      const depois = (f, ms) => { const t = setTimeout(() => viva && f(), ms); ts.push(t); return t };
      const porta = (k, texto, tipo, refaz) => {
        CD.estado(el, { titulo: 'Salão das Máscaras', k, texto, tipo, refaz }); if (tipo === 'trancado') return () => {}; el.insertAdjacentHTML('afterbegin', TEATRO(false)); SIS.marca(); el.querySelector('.cd-selo').insertAdjacentHTML('afterend', `<img class="sa-psel" src="${IMG('ic-mascara')}" alt="">`);
        const m = () => { const e = cel.matches ? 0 : 84; geo(el.querySelector('.sa-teatro'), { cx: e + (innerWidth - e) / 2, area: innerWidth - e, borda: innerWidth, desvio: 0 }) }; m(); addEventListener('resize', m); return () => removeEventListener('resize', m);
      };
      if (!D || D.trancada) {
        const solta = D ? porta('Ainda trancado', D.trancada, 'trancado') : erro ? porta('Sem resposta', erro, 'erro', () => { erro = ''; SIS.refaz(true) }) : porta('Um instante', 'Abrindo as cortinas…', 'carregando');
        if (!erro) { const era = D; busca().then(mudou => { if (viva && (mudou || !era && D)) SIS.refaz(true) }) } return () => { viva = false; solta() };
      }
      const equipe = D.owner || D.avalia && PONTE.d.cargo !== 'player';
      /* um pedido por vez: o botão espera, e a resposta já traz o estado novo */
      async function faz(c, b) {
        if (ocupado) { SOM.tocar('erro', .4); aviso('Ainda esperando a resposta anterior.'); return null } ocupado = true; const n = b && (b.querySelector('span') || b), t = n && n.innerHTML; if (n) { b.setAttribute('aria-busy', 'true'); n.textContent = 'Aguarde…' }
        const r = await PONTE.salao(c), era = D; ocupado = false; if (r.d) poeD(r.d); if (n && b.isConnected) { b.removeAttribute('aria-busy'); n.innerHTML = t } if (!r.ok) SOM.tocar('erro', .7); if (r.d && viva) chega(era, c.loteId || true); return r;
      }
      const aviso = (t, mal) => (mal ? SIS.falha : SIS.toast)(t.replace(/(\d+h) (\d+min)/g, '$1\u00a0$2')), $ = s => el.querySelector(s);
      const corrente = (d = D) => d.lotes.filter(l => l.st === 'aprovado' && l.ed === d.n), proxima = () => D.lotes.filter(l => l.st === 'aprovado' && l.ed > D.n), fechados = () => D.fechados;
      const naVista = () => D.aberto ? corrente() : proxima(), minimo = l => l.prox, ativos = () => D.meus.filter(l => ['avaliacao', 'aprovado'].includes(l.st)).length;
      const selo = l => l.meu ? ['Seu lote', 'seu'] : l.lidero ? ['Você lidera', 'lid'] : l.meuLance && l.st === 'aprovado' ? ['Superado', 'sup'] : null, seloH = l => { const s = selo(l); return s ? `<span class="sa-sl ${s[1]}">${s[0]}</span>` : '' };

      /* ================= a casa ================= */
      el.insertAdjacentHTML('beforeend', `
${TEATRO(D.aberto)}
<section class="sa-palco" aria-label="O palco"><div class="sa-cam">
<button type="button" class="sa-cm" id="saCal"><img src="${IMG('ic-calendario')}" alt=""><span>Calendário Devo</span></button>
<button type="button" class="sa-cm her" id="saHer"><i><img src="/v3/herdeiro/v3/rosto.webp" alt=""></i><span>Herdeiro</span></button>
${equipe ? `<button type="button" class="sa-cm eq" id="saEq"><img src="${IMG('ic-mascara')}" alt=""><span>Equipe</span></button>` : ''}</div>
<div class="sa-placar" id="saPl"></div><div class="sa-cena" id="saCe"></div></section>
<div class="sa-abas" id="saAb"></div>
${[['leiloes', 'Leilões'], ['mercado', 'Mercado'], ['anuncios', 'Anúncios'], ['bandeja', 'Bandeja']].map(([id, n]) => `<section class="sa-pn sis-janela p-${id}" id="saP-${id}" aria-labelledby="saT-${id}">${CD.LUZ}<header class="sa-cab"><img src="${IMG('ic-' + id)}" alt=""><h2>${n}</h2></header><div class="corpo" id="saC-${id}"></div></section>`).join('')}`);
      SIS.marca(); const fala = document.createElement('p'); fala.className = 'so-leitor'; fala.setAttribute('role', 'status'); document.body.append(fala); soltas.push(() => fala.remove());
      const TT = $('.sa-teatro'), pn = id => $('#saP-' + id), cx = id => $('#saC-' + id);
      PG = SIS.paginas(el, [[$('.sa-palco'), 'Palco', { ordem: 0 }], [pn('mercado'), 'Mercado', { ordem: 1 }], [pn('anuncios'), 'Anúncios', { ordem: 2 }], [pn('bandeja'), 'Bandeja', { ordem: 3, aviso: !D.avisoLido }]]);

      $('.sa-palco').after($('#saAb'), pn('leiloes'));   // ordem do Tab no computador: palco, abas, painel
      /* ---------- abas do computador (no celular quem manda são as páginas) ---------- */
      const AB = $('#saAb'), IDS = ['leiloes', 'mercado', 'anuncios', 'bandeja'];
      AB.innerHTML = [['leiloes', 'Leilões'], ['mercado', 'Mercado'], ['anuncios', 'Anúncios'], ['bandeja', 'Bandeja']].map(([id, n]) => `<button type="button" role="tab" id="saT-${id}" aria-controls="saP-${id}" data-id="${id}">${n}</button>`).join(''); AB.className = 'sa-abas cd-abas'; AB.setAttribute('role', 'tablist'); AB.setAttribute('aria-label', 'Partes do Salão');
      const vaiAba = (id, som) => { aba = id;[...AB.children].forEach(b => { const s = b.dataset.id === id; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1 }); IDS.forEach(k => { pn(k).classList.toggle('fora-pc', k !== id); if (!cel.matches) pn(k).setAttribute('role', 'tabpanel') }); if (som) { SOM.tocar('troca', .5); const c = cx(id); c.classList.remove('entra'); void c.offsetWidth; c.classList.add('entra'); clearTimeout(c._en); c._en = setTimeout(() => c.classList.remove('entra'), 320) } P[id] && P[id].mede() };
      [...AB.children].forEach((b, i) => { b.onclick = () => { if (b.dataset.id !== aba) vaiAba(b.dataset.id, true) }; b.onkeydown = e => { const j = { ArrowRight: (i + 1) % 4, ArrowLeft: (i + 3) % 4, Home: 0, End: 3 }[e.key]; if (j === undefined) return; e.preventDefault(); vaiAba(IDS[j], true); AB.children[j].focus() } });
      const mudaCel = () => { vaiAba(aba); mede() }; cel.addEventListener('change', mudaCel); soltas.push(() => cel.removeEventListener('change', mudaCel));

      /* ---------- medidas do teatro: a boca de cena acompanha o palco da tela, e o pedestal fica debaixo da carta ---------- */
      function mede() {
        const c = cel.matches, men = c ? 0 : 84, dir = c ? innerWidth : $('.sa-palco').getBoundingClientRect().right, borda = c ? innerWidth : $('.sa-abas').getBoundingClientRect().left, g = geo(TT, { cx: men + (dir - men) / 2, area: borda - men, borda, desvio: 14 }), s = TT.style;
        el.style.setProperty('--boca', g.bw + 'px'); el.style.setProperty('--desvio', g.desvio + 'px'); el.style.setProperty('--topo', g.topo + 'px');
        const k = $('.sa-ped'); let pe = g.A * .66; if (k) { const r = k.getBoundingClientRect(); if (r.height) pe = r.bottom }
        const fdh = Math.max(g.bw / 1.5, (pe - g.bt0) / .822), lh = (pe - g.bt0 + 150) / .803; s.setProperty('--dw', fdh * 1.5 + 'px'); s.setProperty('--dy', pe - g.bt0 - fdh * .822 + 'px'); s.setProperty('--pe', pe - g.bt0 + 'px'); s.setProperty('--lh', lh + 'px'); s.setProperty('--ly', pe - g.bt0 - lh * .878 + 'px');
      }
      const ro = new ResizeObserver(() => { cancelAnimationFrame(tq); tq = requestAnimationFrame(mede) }); ro.observe(el); ro.observe($('#saCe')); soltas.push(() => { ro.disconnect(); cancelAnimationFrame(tq) });

      /* ---------- o placar ---------- */
      const preso = () => D.forcado === 'fechado' && !vitrine;
      function placar() {
        const a = D.aberto && !vitrine, ev = vitrine ? null : D.eventos.find(e => e.fim > AG()); anunciado = -1;
        /* aberto à mão pela equipe: sem hora para fechar, sem contagem */
        if (a && !D.fim) { $('#saPl').innerHTML = '<h2 class="sa-st"><span class="sa-pt"></span>Abertura extraordinária</h2><p class="sa-lb sa-ord">Aberto até segunda ordem</p>'; return }
        const prox = ev && !a ? `<button type="button" class="sa-ev" id="saEv"><b>${ev.titulo}</b><span>${emDias(ev.ini)}</span></button>` : '', liga = () => { const e = $('#saEv'); if (e) e.onclick = () => janela('calendario', ev.ini) };
        /* fechado à mão: as datas não valem até a equipe mandar */
        if (preso()) { $('#saPl').innerHTML = '<h2 class="sa-st"><span class="sa-pt"></span>Fechado</h2><p class="sa-lb sa-ord">Fechado até segunda ordem</p>' + prox; return liga() }
        $('#saPl').innerHTML = `<h2 class="sa-st"><span class="sa-pt"></span>${a ? (D.extra ? 'Aberto · Edição extra' : `Aberto · Edição ${ED(D.n)}`) : 'Fechado'}</h2><p class="sa-lb">${a ? '<span class="fe-l">A edição fecha</span><span class="fe-c">Fecha</span> em' : 'Próxima abertura em'}</p>
<div class="sa-num" role="timer" id="saNu">${['dias', 'horas', 'min', 'seg'].map(x => `<span><b>00</b><small>${x}</small></span>`).join('')}</div><p class="sa-qd">${a ? 'Fecha' : 'Abre'} ${quando(a ? D.fim : D.prox)}<small> · Brasília</small></p>${prox}`;
        liga(); bate();
      }
      function bate() {
        if (virando || preso() || (D.aberto && !vitrine && !D.fim)) return; const alvo = D.aberto && !vitrine ? D.fim : D.prox, r = alvo - AG(); if (r <= 0 && !vitrine && performance.now() - pediu > 2500) { pediu = performance.now(); confere() }
        const p = partes(r), b = el.querySelectorAll('#saNu b'); b.forEach((n, i) => { const t = D2(p[i]); if (n.textContent !== t) n.textContent = t }); const mi = p[0] * 1440 + p[1] * 60 + p[2]; b[0] && b[0].parentElement.classList.toggle('zero', !p[0]);
        if (mi !== anunciado) { anunciado = mi; $('#saNu').setAttribute('aria-label', `${p[0] ? p[0] + ' dias, ' : ''}${p[1]} horas e ${p[2]} minutos`) } $('#saNu').classList.toggle('reta', r < 6e5); $('#saNu').classList.toggle('corre', r < 6e4);
      }
      let pediu = 0; const rel = setInterval(() => viva && bate(), 1000);
      let recados = [], virando = false, vitrine = false; const fila = [], livre = f => S0 || aprs ? fila.push(f) : f(), proximo = () => depois(() => !S0 && !aprs && fila.length && fila.shift()(), 380);
      /* o resultado aparece uma vez só: quem mostra primeiro esvazia a lista */
      const mostraRes = () => livre(() => { const R = recados.splice(0); R.length ? janela('resultado', R) : proximo() });
      /* redesenhar sem perder o foco de quem está no teclado */
      const comFoco = f => { const a = document.activeElement, dentro = el.contains(a), k = dentro ? CD.chave(a) : ''; f(); if (!dentro || (document.activeElement && document.activeElement !== document.body)) return; const n = k && $(k); (n && n.offsetParent ? n : el.querySelector('h1'))?.focus({ preventScroll: true }) };
      function viraJanela() { if (!S0) return ''; const id = S0.id; if (['lance', 'carta', 'comprar', 'equipe'].includes(id)) { S0.fecha(); return id } return '' }
      function abreSalao() {
        viraJanela(); foco = null; TT.classList.add('aberto'); SIS.marca(); SOM.tocar('abre'); el.classList.add('chega'); depois(() => el.classList.remove('chega'), 2100); comFoco(tudo); diz(!D.fim ? 'O Salão abriu, até segunda ordem.' : D.extra ? 'O Salão abriu. Edição extra.' : `O Salão abriu. Edição ${ED(D.n)}.`);
      }
      /* o que aconteceu com os lotes de quem estava aqui quando a edição fechou */
      const resultado = era => corrente(era).forEach(a => { const l = D.lotes.find(x => x.id === a.id), n = `<b>${CARTA(a.c).n}</b>`; if (!l || !['vendido', 'devolvido'].includes(l.st)) return; if (l.venci) recados.push(`${n} é sua, por ${T(l.final)}.`); else if (l.meu) recados.push(l.st === 'vendido' ? `${n} vendida. Você recebeu ${T(l.repasse)}.` : `${n} voltou sem lances.`); else if (a.meuLance) recados.push(`${n} saiu por ${T(l.final)}, para outra pessoa.`) });
      function fechaSalao(era, meu) {
        resultado(era); const teus = recados, qual = viraJanela(), noPalco = corrente(era).find(l => l.num === foco), pago = noPalco && D.lotes.find(l => l.id === noPalco.id)?.st === 'vendido';
        if (meu) { /* a resposta do próprio pedido já conta o que houve */ } else if (qual === 'lance') aviso('A edição fechou. Seu lance não foi enviado.'); else if (qual === 'comprar') aviso('O Salão fechou. A compra não foi feita.');
        let kf = ''; const conta = () => recados.splice(0), vira = () => { virando = false; $('#saCe').inert = false; foco = null; $('#saCe').classList.remove('some'); el.classList.add('chega', 'fechou'); depois(() => el.classList.remove('chega', 'fechou'), 1500); comFoco(tudo); if (kf && document.activeElement === document.body) { const n = $(kf); (n && n.offsetParent ? n : el.querySelector('h1'))?.focus({ preventScroll: true }) } diz('O Salão fechou.'); if (teus.length > 2) depois(mostraRes, 1200); else if (teus.length) depois(() => conta().forEach((t, i) => depois(() => aviso(t), i * 500)), 700) };
        const p = $('.sa-placa'), desce = () => { TT.classList.remove('aberto', 'com-carta'); SIS.marca(); SOM.tocar('fecha') }; if (calmo.matches || !noPalco || !p) { desce(); return vira() }
        const at = document.activeElement; kf = $('#saCe').contains(at) ? CD.chave(at) || 'h1' : ''; virando = true; $('#saCe').inert = true; const k = p.querySelector('.pl-k'); k && (k.querySelector('.sa-sl')?.remove(), k.insertAdjacentHTML('beforeend', `<span class="sa-sl vend">${pago ? 'Vendido' : 'Sem lances'}</span>`)); p.classList.add('bate'); SOM.tocar(pago ? 'confirma' : 'aviso', .8);
        depois(() => { desce(); $('#saCe').classList.add('some') }, 950); depois(vira, 1900);
      }
      /* o estado novo entra sozinho: abre ou fecha as cortinas, conta quem cobriu o lance e repinta só o que mudou */
      function chega(era, meu) {
        if (D.trancada) return SIS.refaz(true); if (virando) return;
        if (era.aberto && !D.aberto) return fechaSalao(era, meu); if (!era.aberto && D.aberto) return abreSalao();
        if (era.aberto && era.n !== D.n) { resultado(era); viraJanela(); foco = null; comFoco(tudo); diz(`O Salão abriu. Edição ${ED(D.n)}.`); if (recados.length) depois(mostraRes, 900); return }
        const mudou = (...k) => k.some(x => JSON.stringify(era[x]) !== JSON.stringify(D[x]));
        comFoco(() => { if (mudou('fim', 'prox', 'extra', 'eventos', 'forcado')) placar(); if (mudou('lotes', 'fechados')) { cena(); leiloes() } if (mudou('ofertas')) mercado(); if (mudou('mural', 'meusAnuncios')) anuncios(); if (mudou('meus', 'lotes')) bandeja() });
        let tocou = false;   // o lote do próprio pedido fica de fora: a resposta dele já explica
        for (const a of corrente(era)) {
          if (meu === a.id) continue;
          const l = corrente().find(x => x.id === a.id); if (!l || l.maior === a.maior) continue; const perdi = a.lidero && !l.lidero;
          if (S0 && S0.arg && S0.arg.id === l.id && ['lance', 'carta'].includes(S0.id)) { const J = S0.J, B = J.querySelector('.co-pl'), f = J.contains(document.activeElement) && document.activeElement.id, v = +J.querySelector('#laV')?.value || 0; S0.arg = l; S0.escreve = f === 'laV'; JN[S0.id](B, l, S0, v); S0.escreve = false; if (S0.id === 'lance') { const e = J.querySelector('#laE'); e.textContent = `${perdi ? 'Cobriram o seu lance agora.' : 'Chegou um lance maior.'} O mínimo subiu. ${e.textContent}`.trim(); if (!perdi) diz('Chegou um lance maior. O mínimo subiu.') } else (f && J.querySelector('#' + f) || J).focus({ preventScroll: true }) }
          if (perdi) { if (!tocou) SOM.tocar('aviso', .8); tocou = true; if (foco === l.num) pulsa('perde'); aviso(`Cobriram o seu lance em <b>${CARTA(l.c).n}</b>. ${T(a.meuLance)} voltaram ao pulso.`) }
        }
      }
      let lendo = false; const confere = async () => { if (document.hidden || ocupado || lendo || !viva) return; lendo = true; const era = D, mudou = await busca(); lendo = false; if (viva && mudou && D !== era) chega(era) };
      const diz = t => { const a = fala; a.textContent = ''; requestAnimationFrame(() => a.textContent = t) };

      /* ---------- a cena: carta no pedestal, placa do lote e a fila (celular) ---------- */
      function cena(ir = 0) {
        if (virando) return; const L = naVista(), C = $('#saCe'), fx = C.querySelector('.sa-fila')?.scrollLeft || 0, velha = ir && !calmo.matches && C.querySelector('.sa-ct')?.cloneNode(true), l = L.find(x => x.num === foco) || (D.aberto ? L[0] : null); foco = l ? l.num : null; TT.classList.toggle('com-carta', !!l && D.aberto); TT.classList.toggle('a-espera', !l && D.aberto);
        const fila = `<div class="sa-fila" role="group" aria-label="${D.aberto ? 'Lotes desta edição' : 'Lotes da próxima edição'}">${L.map(x => `<button type="button" data-lt="${x.num}" ${D.aberto ? `aria-pressed="${x.num === foco}"` : ''} aria-label="Lote ${x.num}, ${CARTA(x.c).n}${selo(x) ? ', ' + selo(x)[0] : ''}">${mini(x.c)}${selo(x) ? `<i class="${selo(x)[1]}"></i>` : ''}</button>`).join('')}${fechados().length || (D.aberto && proxima().length) ? `<button type="button" class="ou" id="saOu"><img src="${IMG('ic-leiloes')}" alt=""><span>Outros lotes</span></button>` : ''}</div>`;
        if (!D.aberto) { C.className = 'sa-cena fech'; C.innerHTML = `<p class="sa-fl">${L.length ? 'Na próxima edição' : 'Nenhum lote aprovado ainda'}</p>` + fila; }
        else if (!l) { C.className = 'sa-cena vaz'; C.innerHTML = `<div class="sa-ped"><img class="sa-cav" src="${IMG(M('cavalete'))}" alt="" draggable="false"></div><div class="sa-placa sis-janela">${CD.LUZ}${vazio('Palco vazio', 'Nenhum lote nesta edição. Os itens aprovados na Bandeja entram na próxima.')}</div>` + fila }
        else {
          const c = CARTA(l.c), s = selo(l); C.className = 'sa-cena com' + (l.lidero ? ' lid' : '');
          C.innerHTML = `<div class="sa-ped"><button type="button" class="sa-ct ${ir ? (ir > 0 ? 'vem-d' : 'vem-e') : ''}" id="saCt" aria-label="Ver ${c.n} de perto">${CARTA_PALCO(c)}</button></div>
<div class="sa-placa sis-janela" data-lote="${l.num}">${CD.LUZ}<div class="pl-n"><p class="pl-k">Lote ${N3(l.num)}${seloH(l)}</p><h3>${c.n}</h3><p class="pl-d"><span class="rr" style="--rc:var(--r-${c.r})">${RN[c.r]}</span> · ${l.meu ? 'sua carta' : 'de ' + esc(l.vend)}</p></div>
<div class="pl-v"><small>${l.maior ? l.lances === 1 ? 'Único lance' : `Maior de ${l.lances} lances` : 'Lance mínimo'}</small><b>${T(l.maior || l.min)}</b></div>${l.meu ? `<p class="pl-m">Você recebe<b>${T(liq(l.maior || l.min, l.com))}</b></p>` : bt('saLa', l.lidero ? 'Aumentar' : 'Dar lance', l.lidero ? '' : 'sim')}</div>` + fila;
          $('#saCt').onclick = () => janela('carta', l); const b = $('#saLa'); if (b) b.onclick = () => janela('lance', l);
        }
        C.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => escolhe(+b.dataset.lt, '#saCe [data-lt="' + b.dataset.lt + '"]')); if ($('#saOu')) $('#saOu').onclick = () => janela('outros'); const Fi = C.querySelector('.sa-fila'); if (Fi) { if (fx) Fi.scrollLeft = fx; const at = Fi.querySelector('[aria-pressed="true"]'); if (at && ir) at.scrollIntoView({ inline: 'nearest', block: 'nearest' }) }
        if (velha && $('.sa-ped')) { velha.removeAttribute('id'); velha.tabIndex = -1; velha.setAttribute('aria-hidden', 'true'); velha.className = 'sa-ct velha ' + (ir > 0 ? 'vai-e' : 'vai-d'); $('.sa-ped').append(velha); depois(() => velha.remove(), 240) } if (!emLote) mede();
      }
      /* a arte grande de cada lote chega antes da troca, para a carta nunca entrar vazia */
      depois(() => navigator.connection?.saveData || naVista().forEach(l => { const c = CARTA(l.c); [ARTEG(c), LAM(c.r)].forEach(u => new Image().src = u) }), 2500);
      function escolhe(num, volta) {
        const L = naVista(), l = L.find(x => x.num === num); if (virando || !l) return; if (!D.aberto) return janela('carta', l); if (num === foco) return; const d = L.findIndex(x => x.num === num) - L.findIndex(x => x.num === foco); foco = num; SOM.tocar('passa', .6); cena(d); leiloes(); const f = volta && $(volta); if (f) f.focus({ preventScroll: true }); diz(`Lote ${num}, ${cru(CARTA(l.c).n)}, no palco.`);
      }

      /* ---------- Leilões (computador) ---------- */
      const itemLote = l => { const c = CARTA(l.c); return `<li><button type="button" class="sa-lt" data-lt="${l.num}" ${D.aberto ? `aria-pressed="${l.num === foco}"` : ''}><span class="mc">${mini(l.c)}</span><span class="tx"><small>Lote ${N3(l.num)}</small><b>${c.n}</b><em>${l.meu ? 'sua carta' : 'de ' + esc(l.vend)}${l.ed > D.n + 1 ? ` · edição ${ED(l.ed)}` : ''}</em></span><span class="vl">${seloH(l)}<b>${T(l.maior || l.min)}</b><small>${l.maior ? (l.lances === 1 ? '1 lance' : l.lances + ' lances') : 'mínimo'}</small></span></button></li>` };
      const itemFim = l => `<li class="sa-fm"><span>${N3(l.num)}</span><b>${CARTA(l.c).n}${l.venci ? '<i class="sa-sl lid">Sua</i>' : l.meu ? '<i class="sa-sl seu">Seu lote</i>' : ''}</b><em>${l.st === 'vendido' ? T(l.final) : 'Sem lances'}</em></li>`;
      function leiloes() {
        const B = cx('leiloes'), L = naVista(), pr = D.aberto ? proxima() : [], fe = fechados(), topo = B.querySelector('.pp-l')?.scrollTop || 0;
        B.innerHTML = `<div class="pp"><ul class="pp-l sa-ls">${L.length ? `<li class="sa-h">${D.aberto ? 'Nesta edição' : 'Na próxima edição'}</li>` + L.map(itemLote).join('') : D.aberto ? (pr.length || fe.length ? '' : `<li>${vazio('Próxima edição', 'Abre ' + quando(D.prox) + '.')}</li>`) : `<li>${vazio('Cortinas fechadas', 'Os lotes aprovados aparecem aqui antes da abertura. Lances só valem com o Salão aberto.')}</li>`}${pr.length ? `<li class="sa-h">Na próxima edição</li>` + pr.map(l => itemLote(l).replace('data-lt', 'data-pr').replace(/aria-pressed="\w+"/, '')).join('') : ''}${fe.length ? `<li class="sa-h">Encerrados</li>` + fe.map(itemFim).join('') : ''}</ul></div>`;
        B.querySelector('.pp-l').scrollTop = topo; B.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => escolhe(+b.dataset.lt, '#saC-leiloes [data-lt="' + b.dataset.lt + '"]')); B.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => janela('carta', D.lotes.find(l => l.num === +b.dataset.pr)));
      }

      /* ---------- Mercado ---------- */
      const troca = (id, a, b, n) => `<div class="sa-tg" role="group" aria-label="Mostrar"><button type="button" data-m="${a[0]}" aria-pressed="${modo[id] === a[0]}">${a[1]}</button><button type="button" data-m="${b[0]}" aria-pressed="${modo[id] === b[0]}">${b[1]}${n ? ` <i>${n}</i>` : ''}</button></div>`;
      const ligaTroca = (id, f) => cx(id).querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (modo[id] === b.dataset.m) return; modo[id] = b.dataset.m; SOM.tocar('troca', .5); P[id] && P[id].solta(); P[id] = null; const pl = cx(id).querySelector('.pp-l'); if (pl) pl.scrollTop = 0; f(); cx(id).querySelector(`[data-m="${b.dataset.m}"]`).focus({ preventScroll: true }) });
      const guardaRol = id => { const y = cx(id).querySelector('.pp-l')?.scrollTop || 0; return () => { const l = cx(id).querySelector('.pp-l'); if (l && y) l.scrollTop = y } }; let ultRet = 0; const repique = () => { const t = performance.now(), r = t - ultRet < 350; if (!r) ultRet = t; return r };
      const pagina = (id, rot) => { const ini = P[id] ? P[id].p() : 0; P[id] && P[id].solta(); P[id] = emPaginas(cx(id), { rot, ini }) };
      function mercado() { const rola = guardaRol('mercado');
        const B = cx('mercado'), venda = D.ofertas.filter(o => !o.meu && !o.comprei && o.st === 'ativa'), minhas = D.ofertas.filter(o => o.meu || o.comprei);
        const it = o => { const c = CARTA(o.c); return `<li class="sa-of"><span class="mc">${mini(o.c)}</span><span class="tx"><b>${c.n}</b><em class="vd"><span class="rr" style="--rc:var(--r-${c.r})">${RN[c.r]}</span><i> · </i><span>${o.meu ? 'sua' : 'de ' + esc(o.vend)}</span></em><strong>${T(o.preco)}</strong></span>${o.st === 'ativa' ? (o.meu ? `<button type="button" class="co-g" data-rt="${o.id}" aria-label="Retirar ${c.n} do Mercado">Retirar</button>` : bt('', 'Comprar', '', `data-cp="${o.id}" ${D.aberto ? '' : 'aria-disabled="true"'} aria-label="Comprar ${c.n} por ${T(o.preco)}"`)) : `<span class="sa-sl ${o.comprei ? 'lid' : 'seu'}">${o.comprei ? 'Comprada' : o.st === 'vendida' ? `Vendida, +${T(o.repasse || 0)}` : 'Retirada'}</span>`}</li>` };
        const L = modo.mercado === 'venda' ? venda : minhas;
        B.innerHTML = troca('mercado', ['venda', 'À venda'], ['minhas', 'Suas'], minhas.filter(o => o.meu && o.st === 'ativa').length) + `<p class="sa-nt">${D.aberto ? 'Preço fixo, pago em Tempo na hora.' : 'As compras voltam quando o Salão abrir.'}</p>` + (L.length ? lista(L.map(it), 'sa-ofs', 'Cartas') : modo.mercado === 'venda' ? vazio('Nenhuma carta à venda', 'Quando alguém puser uma carta no Mercado, ela aparece aqui.') : vazio('Nenhuma negociação', 'As cartas que você vender ou comprar aparecem aqui.')) + `<div class="co-pe">${bt('saVe', 'Vender carta')}</div>`;
        pagina('mercado', 'Página'); rola(); ligaTroca('mercado', mercado); $('#saVe').onclick = () => janela('vender');
        B.querySelectorAll('[data-rt]').forEach(b => b.onclick = async () => { if (repique()) return; const r = await faz({ action: 'mercado.retirar', ofertaId: b.dataset.rt }, b); if (!r) return; if (r.ok) SOM.tocar('fecha', .6); aviso(r.ok ? 'A carta voltou para o seu inventário.' : r.erro, !r.ok); viva && $('#saVe').focus({ preventScroll: true }) });
        B.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { if (!D.aberto) { SOM.tocar('erro', .6); return aviso('As compras só acontecem com o Salão aberto.') } janela('comprar', D.ofertas.find(x => x.id === b.dataset.cp)) });
      }

      /* no celular o texto longo mostra o começo e "Ler tudo" abre o resto: a página nunca esconde letra embaixo de botão */
      const codigo = x => (/CRP-\w{4}-\w{4}/.exec(x) || [''])[0], comCodigo = x => esc(x).replace(/CRP-\w{4}-\w{4}/g, '<span class="cd">$&</span>');
      const cortes = {}; soltas.push(() => Object.values(cortes).forEach(o => o.disconnect()));
      function corta(id, sel) { const B = cx(id), mede = () => {
          const L = B.querySelector('.pp-l'), N = B.querySelector('.pp-n'); if (!B.clientWidth || !L) return; const some = N.hidden; if (cel.matches) N.hidden = false; const alt = L.clientHeight; N.hidden = some;
          // todos os itens dão o mesmo passo juntos: medir um por um refazia a página a cada item
          let ns = [...B.querySelectorAll(sel)].map(n => ({ n, x: n.querySelector('.x'), q: n.hidden })); const todos = ns; ns.forEach(o => { o.n.hidden = false; o.n.style.removeProperty('--lc') }); ns.forEach(o => { o.k = +getComputedStyle(o.x).getPropertyValue('--lc') || 4 });
          while (ns.length) {
            ns.forEach(o => { o.n.style.setProperty('--lc', o.k); o.n.classList.remove('cortado') }); ns.forEach(o => { o.c = o.x.scrollHeight > o.x.clientHeight + 3 }); ns.forEach(o => { if (o.c) o.n.classList.add('cortado') });
            if (!cel.matches) break; ns = ns.filter(o => o.n.offsetHeight > alt && --o.k);
          } todos.forEach(o => { o.n.hidden = o.q })
        }; cortes[id]?.disconnect(); (cortes[id] = new ResizeObserver(mede)).observe(B); queueMicrotask(() => viva && mede()) }

      /* ---------- Anúncios ---------- */
      function anuncios() { const rola = guardaRol('anuncios');
        const B = cx('anuncios'), mural = D.mural, meus = D.meusAnuncios, L = modo.anuncios === 'mural' ? mural : meus;
        const it = a => `<li class="sa-an ${a.tipo}"><p class="k"><span>${ROT[a.tipo]}</span>${codigo(a.x) ? `<span class="cd so-corte">${codigo(a.x)}</span>` : ''}${a.meu ? `<i class="sa-sl ${a.st === 'publicado' ? 'lid' : a.st === 'pendente' ? 'ava' : 'sup'}">${ST_AN[a.st]}</i>` : ''}</p><h3>${esc(a.t)}</h3><p class="x">${comCodigo(a.x)}</p><div class="d"><span>${a.meu && a.tipo !== 'recrutamento' ? 'Você' : esc(a.de)}</span><button type="button" class="co-g so-corte" data-le="${a.id}" aria-label="Ler tudo: ${esc(a.t)}">Ler tudo</button>${a.meu && ['pendente', 'publicado'].includes(a.st) ? `<button type="button" class="co-g" data-ar="${a.id}" aria-label="Retirar o anúncio ${esc(a.t)}">Retirar</button>` : ''}</div></li>`;
        B.innerHTML = troca('anuncios', ['mural', 'Mural'], ['meus', 'Seus'], meus.filter(a => ['pendente', 'publicado'].includes(a.st)).length) + (L.length ? lista(L.map(it), 'sa-ans', 'Anúncios') : modo.anuncios === 'mural' ? vazio('Mural vazio', 'Nenhuma proposta publicada nesta temporada.') : vazio('Nenhum anúncio seu', 'Propostas não têm custo. Propagandas custam ' + T(CFG.propaganda) + '.')) + `<div class="co-pe">${bt('saAn', 'Anunciar')}</div>`;
        corta('anuncios', '.sa-an'); pagina('anuncios', 'Página'); rola(); B.querySelectorAll('[data-le]').forEach(b => b.onclick = () => { const a = [...D.meusAnuncios, ...D.mural].find(x => x.id === b.dataset.le); if (a) janela('ler', { k: ROT[a.tipo], t: a.t, x: comCodigo(a.x) }) }); ligaTroca('anuncios', anuncios); $('#saAn').onclick = () => janela('anunciar');
        B.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => { const a = [...D.meusAnuncios, ...D.mural].find(x => x.id === b.dataset.ar); if (a) a.custo && a.st === 'publicado' ? janela('retirar', a) : tiraAn(a, b) });
      }

      const tiraAn = async (a, b) => { const volta = a.st === 'pendente' ? a.custo || 0 : 0, r = await faz({ action: 'anuncio.retirar', id: a.id }, b); if (!r) return; if (r.ok) SOM.tocar('fecha', .6); aviso(!r.ok ? r.erro : volta ? `Anúncio retirado. ${T(volta)} voltaram ao pulso.` : 'Anúncio retirado.'); viva && $('#saAn').focus({ preventScroll: true }) };

      /* ---------- Bandeja ---------- */
      function bandeja() { const rola = guardaRol('bandeja');
        const B = cx('bandeja'), meus = D.meus, n = ativos(), vagas = Math.max(0, CFG.vagas - CFG.usadas);
        const it = l => { const c = CARTA(l.c); return `<li class="sa-of${l.st === 'recusado' ? ' rec' : ''}"><span class="mc">${mini(l.c)}</span><span class="tx"><small>Lote ${N3(l.num)}${l.st === 'aprovado' ? `, edição ${ED(l.ed)}` : ''}${l.st === 'recusado' ? `<i class="sa-sl sup">${ST_LOTE[l.st]}</i>` : ''}</small><b>${c.n}</b><em class="x">${l.st === 'vendido' ? `Arrematado por ${T(l.final)}. Você recebeu ${T(l.repasse)}` : l.st === 'recusado' ? esc(l.nota || 'A carta e a taxa voltaram para você.') : `Lance mínimo ${T(l.min)}`}</em>${l.st === 'recusado' ? `<button type="button" class="co-g so-corte" data-lr="${l.num}" aria-label="Ler o motivo da recusa de ${c.n}">Ler tudo</button>` : ''}</span><span class="fi">${l.st === 'recusado' ? '' : `<i class="sa-sl ${{ avaliacao: 'ava', aprovado: 'lid', vendido: 'lid', recusado: 'sup' }[l.st] || 'seu'}">${ST_LOTE[l.st]}</i>`}${l.st === 'avaliacao' ? `<button type="button" class="co-g" data-br="${l.num}" aria-label="Retirar ${c.n} da Bandeja">Retirar</button>` : ''}</span></li>` };
        const contrato = `<p class="sa-nt sa-con"><b>${CFG.contrato}</b> · raridade mínima ${RN[CFG.minima]}</p>`, dl = `${contrato}<dl class="sa-dl"><div><dt>Taxa de divulgação</dt><dd>${T(CFG.divulgacao)}</dd></div><div><dt>Comissão na venda</dt><dd>${CFG.comissao}%</dd></div><div><dt>Vagas na próxima</dt><dd>${vagas} de ${CFG.vagas}</dd></div><div><dt>Seus itens</dt><dd>${n} de ${CFG.porJogador}</dd></div></dl>`; B.innerHTML = `${baixa.matches ? '' : dl}<button type="button" class="sa-av" id="saAv"><img src="${IMG('ic-anuncios')}" alt=""><span><small>Aviso do Sistema</small>Anunciar no Salão das Máscaras</span>${D.avisoLido ? '' : '<b class="pg-aviso"></b><span class="so-leitor">não lido</span>'}</button>` + (meus.length ? lista([...(baixa.matches ? [`<li>${dl}</li>`] : []), ...meus.map(it)], 'sa-ofs', 'Seus itens') : vazio('Bandeja vazia', 'Envie uma carta pelo Shuffler. Ela espera a avaliação de um especialista antes de entrar no leilão.')) + `<div class="co-pe">${bt('saEn', 'Enviar pelo Shuffler', n >= CFG.porJogador ? '' : 'sim', n >= CFG.porJogador ? 'aria-disabled="true"' : '')}</div>`;
        corta('bandeja', '.sa-of.rec'); pagina('bandeja', 'Página'); rola(); B.querySelectorAll('[data-lr]').forEach(b => b.onclick = () => { const l = D.meus.find(x => x.num === +b.dataset.lr); if (l) janela('ler', { k: 'Motivo da recusa', t: CARTA(l.c).n, x: esc(l.nota) }) }); $('#saAv').onclick = () => janela('aviso');
        $('#saEn').onclick = () => { if (ativos() >= CFG.porJogador) { SOM.tocar('erro', .6); return aviso(`Você já tem ${CFG.porJogador} itens na Bandeja ou em leilão.`) } janela('enviar') };
        B.querySelectorAll('[data-br]').forEach(b => b.onclick = async () => { if (repique()) return; const l = D.meus.find(x => x.num === +b.dataset.br), r = l && await faz({ action: 'bandeja.retirar', loteId: l.id }, b); if (!r) return; if (r.ok) SOM.tocar('fecha', .6); aviso(r.ok ? 'A carta e a taxa voltaram para você.' : r.erro, !r.ok); viva && $('#saEn').focus({ preventScroll: true }) });
      }
      const mudaB = () => { anuncios(); bandeja() }; baixa.addEventListener('change', mudaB); soltas.push(() => baixa.removeEventListener('change', mudaB));
      let emLote = false;
      function tudo() { emLote = true; placar(); cena(); emLote = false; leiloes(); mercado(); anuncios(); bandeja(); vaiAba(aba); mede() }   // escreve tudo e mede uma vez só

      /* ================= janelas ================= */
      const TIT = { resultado: 'Resultado da edição', retirar: 'Retirar anúncio', lance: 'Dar lance', carta: 'No palco', outros: 'Outros lotes', comprar: 'Comprar no Mercado', vender: 'Vender no Mercado', enviar: 'Enviar à Bandeja', anunciar: 'Anunciar', aviso: 'Anunciar no Salão das Máscaras', calendario: 'Calendário Devo', equipe: 'Equipe' };
      function janela(id, arg) {
        let s = null; const tt = id === 'ler' ? arg.k : id === 'carta' && arg.num !== foco ? 'Lote ' + N3(arg.num) : TIT[id], limpa = () => { s && s(); s = null }, S = CD.sobre({ cls: 'co-veu sa-veu', rotulo: tt, html: `<section class="co-jn sis-janela j-${id}">${CD.LUZ}${CD.cab(tt)}<button type="button" class="co-x" aria-label="Fechar">×</button><div class="corpo co-pl"></div></section>`, aoFechar: () => { limpa(); if (S0 === S) S0 = null; proximo() } });
        S0 = S; Object.assign(S, { id, arg, limpa }); S.J.querySelector('.co-x').onclick = S.fecha; s = JN[id](S.J.querySelector('.co-pl'), arg, S) || null; return S;
      }
      /* campo de Tempo com menos e mais; muda(v) devolve o texto de erro, se houver */
      const campo = (id, rot) => `<div class="sa-cp"><label for="${id}">${rot}</label><div class="st"><button type="button" data-d="-1">−</button><span><input id="${id}" class="co-in" inputmode="numeric" autocomplete="off" aria-describedby="${id}T"><small id="${id}T"></small></span><button type="button" data-d="1">+</button></div><span class="so-leitor" role="status"></span></div>`;
      function ligaCampo(B, id, { val, min, max = CFG.max, passo }, muda) {
        const i = B.querySelector('#' + id), k = i.closest('.sa-cp'), [m, M] = k.querySelectorAll('[data-d]'); let v = val, tv = 0; const conta = () => { clearTimeout(tv); tv = setTimeout(() => { const n = k.querySelector('[role=status]'); if (n) n.textContent = T(v) }, 400) }; m.setAttribute('aria-label', `Diminuir ${passo} minutos`); M.setAttribute('aria-label', `Aumentar ${passo} minutos`);
        const poeV = (n, digita) => { v = Math.min(max, Math.max(digita ? 0 : min, n | 0)); if (!digita) i.value = v; k.querySelector('small').textContent = `minutos · ${T(v)}`; m.setAttribute('aria-disabled', v <= min); M.setAttribute('aria-disabled', v >= max); muda(v) };
        m.onclick = () => { SOM.tocar('toque', .4); poeV(v - passo); conta() }; M.onclick = () => { SOM.tocar('toque', .4); poeV(v + passo); conta() }; i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 5); poeV(+i.value, true) }; i.onblur = () => { i.value = v }; poeV(val); return { v: () => v, poe: n => { poeV(n); conta() }, cru: n => { i.value = n || ''; poeV(n, true) } };
      }
      const conta = L => `<dl class="sa-ct2">${L.map(([a, b, c = '']) => `<div class="${c}"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
      const poeT = (n, t) => { if (n.textContent !== t) n.textContent = t };
      const curto = () => 'Seu pulso precisa ficar com pelo menos ' + T(CFG.reserva) + '.', rasc = { t: '', x: '' };
      const JN = {
        lance(B, l, S, tinha = 0) {
          const c = CARTA(l.c), m = minimo(l); B.innerHTML = `<div class="sa-du"><span class="gr">${CARTA_PALCO(c)}</span><div><p class="pl-k">Lote ${N3(l.num)}${seloH(l)}</p><h3>${c.n}</h3><p class="co-mt">${l.maior ? 'Maior lance' : 'Lance mínimo'} <b>${T(l.maior || l.min)}</b></p>${campo('laV', 'Seu lance')}<div class="sa-at">${[['Mínimo', m, `Mínimo, ${T(m)}`], ['+30', 30, '+30 minutos'], ['+1h', 60, '+1h, uma hora']].map(([t, n, r], i) => `<button type="button" data-s="${n}" data-t="${i ? 1 : 0}" aria-label="${r}">${t}</button>`).join('')}</div></div></div><div id="laC"></div><p class="co-er" id="laE" role="status"></p><p class="sa-nt">Se alguém cobrir o seu lance, ele volta para você.</p><div class="co-bts">${bt('laN', 'Voltar')}${bt('laS', 'Dar lance', 'sim')}</div>`; l = corrente().find(x => x.id === l.id) || l;
          const custo = v => v - (l.lidero ? l.meuLance : 0), erro = v => !D.aberto || l.st !== 'aprovado' || l.ed !== D.n ? 'Esse lote já fechou.' : v < m ? `O lance precisa ser de pelo menos ${T(m)}.` : EST.tempoMin - custo(v) < CFG.reserva ? curto() : '';
          const k = ligaCampo(B, 'laV', { val: Math.max(m, tinha), min: m, passo: l.inc }, v => { const e = erro(v); B.querySelector('#laC').innerHTML = conta([[l.lidero ? 'Sai agora, só a diferença' : 'Sai do pulso agora', T(Math.max(0, custo(v)))], ['Fica no pulso', EST.tempoMin < custo(v) ? 'Não cobre' : T(EST.tempoMin - custo(v)), e ? 'ruim' : '']]); poeT(B.querySelector('#laE'), e); B.querySelector('#laS').setAttribute('aria-disabled', !!e) });
          B.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { SOM.tocar('toque', .4); k.poe(+b.dataset.t ? k.v() + +b.dataset.s : +b.dataset.s) }); B.querySelector('#laN').onclick = S.fecha; if (S.escreve) k.cru(tinha); B.querySelector('#laV').focus({ preventScroll: true });
          B.querySelector('#laS').onclick = async () => {
            if (!S.viva()) return; const v = k.v(); if (erro(v)) return SOM.tocar('erro', .6);
            const r = await faz({ action: 'lance', loteId: l.id, valor: v }, B.querySelector('#laS')); if (!r) return;
            if (!r.ok) { const n = S.viva() && corrente().find(x => x.id === l.id); if (!n) return aviso(r.erro, 1); S.arg = n; JN.lance(B, n, S, v); const e = (l.lidero && !n.lidero ? 'Cobriram o seu lance agora, e o Tempo dele voltou ao pulso. ' : '') + cru(r.erro); B.querySelector('#laE').textContent = e; diz(e); return }
            S.fecha(); SOM.tocar('confirma'); if (viva) { foco = l.num; cena(); leiloes(); depois(() => pulsa('ganha'), 280); $('#saLa')?.focus({ preventScroll: true }) } aviso(`Lance de <b>${T(v)}</b> aceito no lote ${N3(l.num)}.`);
          };
        },
        carta(B, l, S) { const c = CARTA(l.c), pode = D.aberto && l.st === 'aprovado' && l.ed === D.n && !l.meu; B.innerHTML = `<div class="sa-face" aria-hidden="true">${CARTA_FACE(c, ARTEG(c), RN, c.peso)}</div><h3 class="sa-qn">${c.n}</h3><p class="co-p">${esc(c.ef)}</p><p class="co-mt">Lote ${N3(l.num)}, edição ${ED(l.ed)} · ${l.meu ? 'sua carta' : 'de ' + esc(l.vend)}<br>${l.maior ? 'Maior lance' : 'Lance mínimo'} <b>${T(l.maior || l.min)}</b></p>${pode ? `<div class="co-bts">${bt('ctL', l.lidero ? 'Aumentar' : 'Dar lance', 'sim')}</div>` : D.aberto ? '' : '<p class="sa-nt">Os lances só valem com o Salão aberto.</p>'}`; const b = B.querySelector('#ctL'); if (b) b.onclick = () => { if (!S.viva()) return; S.fecha(); depois(() => janela('lance', l), 60) } },
        outros(B, a, S) { const pr = D.aberto ? proxima() : [], fe = fechados(); if (!pr.length && !fe.length) { B.innerHTML = vazio('Nada por aqui', 'Os lotes da próxima edição e os encerrados aparecem aqui.'); return } B.innerHTML = lista([...(pr.length ? ['<li class="sa-h">Na próxima edição</li>', ...pr.map(l => `<li><button type="button" class="sa-fm" data-pr="${l.num}"><span>${N3(l.num)}</span><b>${CARTA(l.c).n}</b><em>mín. ${T(l.min)}</em></button></li>`)] : []), ...(fe.length ? ['<li class="sa-h">Encerrados</li>', ...fe.map(itemFim)] : [])], 'sa-ls', 'Outros lotes'); B.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { if (!S.viva()) return; S.fecha(); depois(() => janela('carta', D.lotes.find(l => l.num === +b.dataset.pr)), 60) }); return emPaginas(B, { cabe: .66 }).solta },
        resultado(B, L, S) { B.innerHTML = `<ul class="sa-res">${L.map(t => `<li>${t}</li>`).join('')}</ul><div class="co-bts">${bt('rsS', 'Entendi', 'sim')}</div>`; B.querySelector('#rsS').onclick = S.fecha; B.querySelector('#rsS').focus({ preventScroll: true }) },
        retirar(B, a, S) { B.innerHTML = `<p class="co-p"><b>${esc(a.t)}</b> sai do mural agora. Os ${T(a.custo)} da propaganda não voltam.</p><div class="co-bts">${bt('rtN', 'Voltar')}${bt('rtS', 'Retirar', 'sim')}</div>`; B.querySelector('#rtN').onclick = S.fecha; B.querySelector('#rtS').onclick = () => { if (!S.viva()) return; S.fecha(); tiraAn(a, el.querySelector(`[data-ar="${a.id}"]`)) }; B.querySelector('#rtN').focus({ preventScroll: true }) },
        comprar(B, o, S) {
          const c = CARTA(o.c), falta = EST.tempoMin - o.preco < CFG.reserva; B.innerHTML = `<div class="sa-du"><span class="gr">${CARTA_PALCO(c)}</span><div><h3>${c.n}</h3><p class="co-mt">${RN[c.r]} · de ${esc(o.vend)}</p><p class="co-p">${esc(c.ef)}</p></div></div><div id="cpC">${conta([['Sai do pulso agora', T(o.preco)], ['Fica no pulso', (EST.tempoMin < o.preco ? 'Não cobre' : T(EST.tempoMin - o.preco)), falta ? 'ruim' : '']])}</div><p class="co-er" role="status">${falta ? curto() : ''}</p><div class="co-bts">${bt('cpN', 'Voltar')}${bt('cpS', 'Comprar', 'sim', 'aria-describedby="cpC"' + (falta ? ' aria-disabled="true"' : ''))}</div>`;
          B.querySelector('#cpN').onclick = S.fecha; B.querySelector('#cpS').onclick = async e => { if (!S.viva()) return; if (falta) return SOM.tocar('erro', .6); const r = await faz({ action: 'mercado.comprar', ofertaId: o.id }, e.currentTarget); if (!r) return; if (!r.ok) { if (S.viva()) { B.querySelector('.co-er').textContent = cru(r.erro); if (!r.rede && !D.ofertas.some(x => x.id === o.id && x.st === 'ativa' && !x.meu)) B.querySelector('#cpS').remove(); B.querySelector('#cpN').focus({ preventScroll: true }) } else aviso(r.erro, 1); return } S.fecha(); SOM.tocar('premio', .8); aviso(`<b>${c.n}</b> foi para o seu inventário.`); viva && $('#saVe').focus({ preventScroll: true }) }; B.querySelector('#cpN').focus({ preventScroll: true });
        },
        vender: (B, a, S) => sai(B, S, false), enviar: (B, a, S) => sai(B, S, true),
        anunciar(B, a, S) {
          let tp = 'proposta', t = rasc.t, x = rasc.x; const pinta = f => {
            const custo = tp === 'propaganda' ? CFG.propaganda : 0; B.innerHTML = `<div class="sa-tp" role="group" aria-label="Tipo de anúncio">${[['proposta', 'Proposta', 'Sem custo'], ['propaganda', 'Propaganda', T(CFG.propaganda)]].map(([k, n, d]) => `<button type="button" data-k="${k}" aria-pressed="${tp === k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div><label for="anT">Título <small id="anTn"></small></label><input class="co-in" id="anT" maxlength="80" autocomplete="off"><label for="anX">Texto <small id="anXn"></small></label><textarea class="co-in" id="anX" maxlength="600" rows="5"></textarea><p class="co-er" id="anE" role="status"></p><p class="sa-nt">A casa avalia antes de publicar no mural. O recrutamento sai da sua Corporação.</p><div class="co-bts">${bt('anN', 'Voltar')}${bt('anS', custo ? `Enviar por ${T(custo)}` : 'Enviar', 'sim')}</div>`;
            const Ti = B.querySelector('#anT'), Te = B.querySelector('#anX'), n = () => { t = rasc.t = Ti.value; x = rasc.x = Te.value; B.querySelector('#anTn').textContent = `${t.length} de 80`; B.querySelector('#anXn').textContent = `${x.length} de 600` }; Ti.value = t; Te.value = x; Ti.oninput = Te.oninput = n; n();
            B.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { tp = b.dataset.k; SOM.tocar('seleciona', .5); pinta(`[data-k="${tp}"]`) }); B.querySelector('#anN').onclick = S.fecha;
            B.querySelector('#anS').onclick = async b => { if (!S.viva()) return; const e = t.trim().length < 3 ? ['O título precisa ter pelo menos 3 letras.', Ti] : x.trim().length < 3 ? ['O texto precisa ter pelo menos 3 letras.', Te] : D.meusAnuncios.filter(a => a.st === 'pendente').length >= 3 ? ['Você já tem 3 anúncios em avaliação.'] : custo && EST.tempoMin - custo < CFG.reserva ? [curto()] : null; if (e) { B.querySelector('#anE').textContent = e[0]; SOM.tocar('erro', .6); e[1] && e[1].focus(); return } modo.anuncios = 'meus'; const r = await faz({ action: 'anuncio.criar', tipo: tp, titulo: t.trim(), texto: x.trim() }, b.currentTarget); if (!r) return; if (!r.ok) { if (S.viva()) B.querySelector('#anE').textContent = cru(r.erro); else aviso(r.erro, 1); return } rasc.t = rasc.x = ''; S.fecha(); SOM.tocar('confirma'); aviso('Enviado. A casa avalia antes de publicar no mural.'); if (viva) { anuncios(); $('#saAn').focus({ preventScroll: true }) } };
            if (f) B.querySelector(f).focus({ preventScroll: true });
          }; pinta('#anT');
        },
        ler(B, a, S) { B.innerHTML = `<h3 class="sa-qn">${esc(a.t)}</h3><div class="sa-lt2" id="lrL"></div><div class="co-bts">${bt('lrS', 'Fechar')}</div>`; const s = CD.leitor(B.querySelector('#lrL'), a.x.split(/\n+/).filter(Boolean).map(p => `<p>${p}</p>`).join(''), a.k); B.querySelector('#lrS').onclick = S.fecha; return s },
        aviso(B, a, S) { const tx = t => esc(PONTE.texto(t)), novo = !D.avisoLido; B.innerHTML = `<div class="sa-lt2" id="avL"></div><div class="co-bts">${bt('avS', 'Entendi', 'sim')}</div>`; const s = CD.leitor(B.querySelector('#avL'), AVISO.map(t => `<p>${tx(t)}</p>`).join(''), 'Aviso do Sistema'); B.querySelector('#avS').onclick = S.fecha; B.querySelector('#avS').focus({ preventScroll: true }); if (novo) { D.avisoLido = true; PONTE.salao({ action: 'aviso.lido' }); $('#saAv .pg-aviso')?.remove(); $('#saAv .so-leitor')?.remove(); el.querySelectorAll('.pg-abas .pg-aviso,.pg-abas .so-leitor').forEach(n => n.remove()) } return s },
        calendario(B, em) {
          const hj = br(AG()), ck = d => d.getUTCFullYear() * 1e4 + d.getUTCMonth() * 100 + d.getUTCDate(), aberturas = []; for (let i = D.aberto && D.fim ? -1 : 0; i < 40 && !preso(); i++) aberturas.push(i < 0 ? D.fim - CFG.duracao * H : D.prox + i * CFG.intervalo * DIA);
          let ano = br(em || AG()).getUTCFullYear(), m = br(em || AG()).getUTCMonth(), dia = br(em || (D.aberto || preso() ? AG() : D.prox)); if (dia.getUTCMonth() !== m) dia = hj;
          const doDia = k => ({ ab: aberturas.filter(a => ck(br(a)) === k), ev: D.eventos.filter(e => ck(br(e.ini)) <= k && ck(br(e.fim)) >= k) });
          const hh = d => `${D2(d.getUTCHours())}h${d.getUTCMinutes() ? D2(d.getUTCMinutes()) : ''}`, ate = a => { const i = br(a), f = br(a + CFG.duracao * H), n = Math.round((Date.UTC(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate()) - Date.UTC(i.getUTCFullYear(), i.getUTCMonth(), i.getUTCDate())) / DIA); return `Das ${hh(i)} até as ${hh(f)} ${n === 0 ? 'do mesmo dia' : n === 1 ? 'do dia seguinte' : `de ${f.getUTCDate()} de ${MES[f.getUTCMonth()]}`}` };
          const pinta = f => {
            const pri = new Date(Date.UTC(ano, m, 1)).getUTCDay(), n = new Date(Date.UTC(ano, m + 1, 0)).getUTCDate(), mn = hj.getUTCFullYear() * 12 + hj.getUTCMonth(), at = ano * 12 + m, x = doDia(ck(dia));
            const linhas = [...x.ab.map(a => `<li><b>Abertura do Salão</b><span>${ate(a)}</span></li>`), ...x.ev.map(e => `<li><b>${e.titulo}</b><span>${e.tipo ? e.tipo + '. ' : ''}${e.d}</span></li>`)];
            B.innerHTML = `<div class="sa-ca"><div><div class="ca-t"><button type="button" class="lt-b" data-v="-1" aria-label="Mês anterior" aria-disabled="${at <= mn}">${ICONE.voltar}</button><h3 aria-live="polite">${MES[m][0].toUpperCase() + MES[m].slice(1)} ${ano}</h3><button type="button" class="lt-b" data-v="1" aria-label="Próximo mês" aria-disabled="${at >= mn + 3}">${ICONE.seta}</button></div><div class="ca-s" aria-hidden="true">${SEM.map(s => `<i>${s[0]}</i>`).join('')}</div><div class="ca-g">${Array.from({ length: n }, (_, i) => { const d = new Date(Date.UTC(ano, m, i + 1)), k = ck(d), y = doDia(k), ab = y.ab.length, ev = y.ev.length; return `<button type="button" data-d="${i + 1}" ${i ? '' : `style="grid-column:${pri + 1}"`} class="${ab ? 'ca-a' : ''} ${ev ? 'ca-e' : ''} ${k === ck(hj) ? 'hj' : ''}" aria-pressed="${k === ck(dia)}" aria-label="${i + 1} de ${MES[m]}${k === ck(hj) ? ', hoje' : ''}${ab ? ', abertura do Salão' : ''}${ev ? ', ' + y.ev[0].titulo : ''}">${i + 1}</button>` }).join('')}</div><p class="ca-l">${preso() ? '' : '<span class="ca-a">Abertura</span>'}<span class="ca-e">Evento</span></p></div>
<div class="ca-d"><h3>${SEM[dia.getUTCDay()]}, ${dia.getUTCDate()} de ${MES[dia.getUTCMonth()]}</h3><ul>${linhas.join('') || '<li><span>Nada marcado.</span></li>'}</ul><p class="sa-nt">${preso() ? 'O Salão está fechado até segunda ordem. ' : ''}Horário de Brasília.</p></div></div>`;
            B.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .4); m += +b.dataset.v; if (m > 11) { m = 0; ano++ } if (m < 0) { m = 11; ano-- } const p = [...aberturas].find(a => br(a).getUTCMonth() === m && br(a).getUTCFullYear() === ano); dia = p ? br(p) : new Date(Date.UTC(ano, m, 1)); SOM.tocar('passa', .5); pinta(`[data-v="${b.dataset.v}"]`) });
            B.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dia = new Date(Date.UTC(ano, m, +b.dataset.d)); SOM.tocar('toque', .5); pinta(`[data-d="${b.dataset.d}"]`) }); if (f) B.querySelector(f)?.focus({ preventScroll: true });
          }; pinta();
        },
        equipe(B, a, S) {
          /* avaliar, abrir e fechar moram na Mesa da equipe; aqui fica a contagem e o caminho */
          const naMesa = a => { S.fecha(); try { sessionStorage.setItem('devo-v3-mesa', 'salao|' + a) } catch {} location.hash = '#mesa' };
          B.innerHTML = `<div id="eqC">${conta([['Itens da Bandeja para avaliar', '…'], ['Anúncios para publicar', '…']])}</div>${D.owner && D.forcado === 'fechado' ? '<p class="co-p">Fechado pela equipe. Só volta a seguir as datas quando você mandar.</p>' : ''}<p class="co-er" id="eqE" role="status"></p><div class="co-bts">${D.owner && D.forcado === 'fechado' ? bt('eqD', 'Seguir as datas') : bt('eqR', 'Relógio')}${bt('eqA', 'Avaliar na Mesa', 'sim')}</div>`;
          PONTE.salao({ action: 'fila' }).then(f => { if (S.viva()) f.ok ? B.querySelector('#eqC').innerHTML = conta([['Itens da Bandeja para avaliar', f.lotes], ['Anúncios para publicar', f.anuncios]]) : B.querySelector('#eqE').textContent = cru(f.erro) });
          B.querySelector('#eqA').onclick = () => naMesa('ba'); if (B.querySelector('#eqR')) B.querySelector('#eqR').onclick = () => naMesa('re');
          if (B.querySelector('#eqD')) B.querySelector('#eqD').onclick = async e => { const r = await faz({ action: 'abertura', forcar: null }, e.currentTarget); if (!r) return; if (!r.ok) return S.viva() ? poeT(B.querySelector('#eqE'), cru(r.erro)) : aviso(r.erro, 1); S.fecha(); aviso('O Salão voltou a seguir as datas.') };
        },
      };
      /* a carta sai do inventário: para a Bandeja (leilão) ou para o Mercado (preço fixo) */
      function sai(B, S, leilao) {
        let qual = null, k = null; const C = Object.fromEntries(PONTE.d.colecao.filter(x => CAT[x.id] && x.n > (presas[x.id] || 0)).map(x => [x.id, x.n - (presas[x.id] || 0)])), ids = Object.keys(C).sort((a, b) => ORD.indexOf(CARTA(b).r) - ORD.indexOf(CARTA(a).r));
        if (!ids.length) { B.innerHTML = vazio('Sem cartas', 'Você não tem cartas no inventário.'); return }
        const pinta = f => {
          const c = qual && CARTA(qual); B.innerHTML = `<div class="co-rol"><ul class="co-ct">${ids.map(i => { const ok = !leilao || serve(CARTA(i)); return `<li><button type="button" data-q="${i}" aria-pressed="${qual === i}" ${ok ? '' : 'aria-disabled="true"'} aria-label="${CARTA(i).n}, ${nCopias(C[i])}${ok ? '' : ', abaixo da raridade mínima'}">${mini(i)}<i>×${C[i]}</i></button></li>` }).join('')}</ul></div><h3 class="sa-qn">${c ? c.n : 'Escolha uma carta'}</h3>${campo('saV', leilao ? 'Lance mínimo' : 'Preço')}<div id="saiC"></div><p class="co-er" id="saiE" role="status"></p><p class="sa-nt">${leilao ? `Raridade mínima: ${RN[CFG.minima].toLowerCase()}. Se o especialista recusar, a carta e a taxa voltam para você.` : 'A carta sai do seu inventário e fica à venda até alguém comprar ou você retirar.'}</p><div class="co-bts">${bt('saN', 'Voltar')}${bt('saS', leilao ? 'Enviar' : 'Pôr à venda', 'sim')}</div>`;
          const min = leilao ? CFG.lanceMin : 1, falta = leilao && EST.tempoMin - CFG.divulgacao < CFG.reserva; k = ligaCampo(B, 'saV', { val: k ? k.v() : 60, min, passo: 10 }, v => { B.querySelector('#saiC').innerHTML = conta(leilao ? [['Sai do pulso agora', T(CFG.divulgacao), falta ? 'ruim' : ''], ['Você recebe no lance mínimo', T(liq(v))]] : [['Comissão na venda', CFG.comissao + '%'], ['Você recebe', T(liq(v))]]); poeT(B.querySelector('#saiE'), v < min ? `O ${leilao ? 'lance mínimo' : 'preço'} precisa ser de pelo menos ${T(min)}.` : falta ? curto() : ''); B.querySelector('#saS').setAttribute('aria-disabled', !qual || falta || v < min) }); 
          B.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .5); B.querySelector('#saiE').textContent = `O Salão só aceita cartas a partir da raridade ${RN[CFG.minima].toLowerCase()}.`; return } const x = B.querySelector('.co-ct').scrollLeft; qual = b.dataset.q; SOM.tocar('seleciona', .5); pinta(`[data-q="${qual}"]`); B.querySelector('.co-ct').scrollLeft = x }); B.querySelector('#saN').onclick = S.fecha;
          B.querySelector('#saS').onclick = async b => {
            if (!S.viva()) return; if (leilao && ativos() >= CFG.porJogador) { B.querySelector('#saiE').textContent = `Você já tem ${CFG.porJogador} itens na Bandeja ou em leilão.`; return } if (k.v() < min) { SOM.tocar('erro', .6); B.querySelector('#saV').focus(); return } if (!qual) { SOM.tocar('erro', .6); B.querySelector('#saiE').textContent = 'Escolha uma carta.'; return } if (!leilao && D.ofertas.filter(o => o.meu && o.st === 'ativa').length >= CFG.porJogador) { SOM.tocar('erro', .6); B.querySelector('#saiE').textContent = `Você já tem ${CFG.porJogador} cartas à venda no Mercado.`; return } const v = k.v(); if (falta) { SOM.tocar('erro', .6); B.querySelector('#saiE').textContent = curto(); return }
            if (!leilao) modo.mercado = 'minhas'; const r = await faz(leilao ? { action: 'bandeja.enviar', carta: qual, lanceMinimo: v } : { action: 'mercado.vender', carta: qual, preco: v }, b.currentTarget); if (!r) return; if (!r.ok) { if (S.viva()) B.querySelector('#saiE').textContent = cru(r.erro); else aviso(r.erro, 1); return }
            S.fecha(); SOM.tocar('confirma'); aviso(leilao ? 'Na Bandeja, em avaliação de especialista.' : 'À venda no Mercado do Salão.'); if (viva) { leilao ? 0 : mercado(); $(leilao ? '#saEn' : '#saVe').focus({ preventScroll: true }) }
          }; if (f) B.querySelector(f)?.focus({ preventScroll: true });
        }; pinta('[data-q]');
      }
      const pulsa = c => { const p = $('.sa-placa'); [p, TT].forEach(n => { if (!n) return; n.classList.remove('ganha', 'perde'); void n.offsetWidth; n.classList.add(c) }); depois(() => [$('.sa-placa'), TT].forEach(n => n && n.classList.remove('ganha', 'perde')), 1100) };

      /* na fala do número enorme, as cortinas se fecham um instante e mostram a contagem da próxima abertura */
      function mostraProx(on) { on = on && D.aberto && !D.trancada; if (on === vitrine || virando) return; vitrine = on; TT.classList.toggle('aberto', !on && D.aberto); el.classList.toggle('vitrine', on); SIS.marca(); placar(); mede() }

      /* ================= o Herdeiro apresenta o Salão ================= */
      function herdeiro(de = 0) {
        if (aprs) return; const antes = aba; let n = de, tm = 0, inteiro = true, pose = '';
        APRESENTA.prepara('herdeiro');
        const S = aprs = CD.sobre({ cls: 'au-veu sa-her', trava: true, rotulo: 'O Herdeiro apresenta o Salão', foco: '#heS', aoFechar: () => { S.limpa(); aprs = null; el.classList.remove('so-teatro', 'so-painel'); mostraProx(false); proximo(); if (!D.apresentado) { D.apresentado = true; PONTE.salao({ action: 'apresentacao.concluir' }) } if (n >= FALAS.length) APRESENTA.mostra('herdeiro'); vaiAba(antes); if (cel.matches) PG.vai(0, false) }, html: `<i class="he-luz" id="heL" aria-hidden="true"></i><button type="button" class="au-pula" id="heP">Pular</button><div class="he-cx" aria-hidden="true"><i class="he-foco"></i><div class="he-fig" id="heG"><img alt=""></div></div><section class="au-caixa sis-janela">${CD.LUZ}<i class="he-ret" aria-hidden="true"><b><img alt=""></b></i><p class="au-nome">Herdeiro</p><p class="au-fala" id="heF" aria-live="polite"></p><div class="au-pe"><span class="he-n" id="heN"></span>${bt('heS', 'Continuar', 'sim')}</div></section>` });
        S.limpa = () => { clearInterval(tm); ro2.disconnect(); removeEventListener('resize', luz) };
        const Q = s => S.J.querySelector(s), Cx = Q('.au-caixa'), ro2 = new ResizeObserver(() => S.J.style.setProperty('--cxh', Cx.offsetHeight + 'px')); ro2.observe(Cx); const marca = t => t.split('**').map((p, i) => i % 2 ? `<strong>${esc(p)}</strong>` : esc(p)).join('');
        const alvo = f => !f ? null : f === 'contador' ? $('#saPl') : pn(f);
        function luz() { const f = FALAS[n] && FALAS[n].foco, a = alvo(f), L = Q('#heL'); S.J.classList.toggle('mostra', !!a); el.classList.toggle('so-teatro', !a); el.classList.toggle('so-painel', !!a && f !== 'contador'); { const TT = document.querySelector('.sa-teatro'), b = TT && TT.querySelector('.tt-boca'); if (b && !TT.style.getPropertyValue('--eixo')) { const r = b.getBoundingClientRect(); TT.style.setProperty('--eixo', Math.round(innerWidth / 2 - r.left - r.width / 2) + 'px'); } } S.J.classList.toggle('conta', f === 'contador'); SIS.marca(); if (!a) { L.style.opacity = 0; S.J.classList.remove('furo'); return } const rs = f === 'contador' ? [...a.querySelectorAll('.sa-st,.sa-lb,.sa-num,.sa-qd')].map(x => x.getBoundingClientRect()) : [a.getBoundingClientRect()], r = { left: Math.min(...rs.map(x => x.left)), top: Math.min(...rs.map(x => x.top)), right: Math.max(...rs.map(x => x.right)), bottom: Math.max(...rs.map(x => x.bottom)) }, g = f !== 'contador' ? 0 : cel.matches ? 5 : 12, b = Math.min(r.bottom + g, innerHeight - 8, cel.matches && f !== 'contador' ? Cx.getBoundingClientRect().top - 10 : 1e4); L.style.cssText = `left:${Math.max(4, r.left - g)}px;top:${r.top - g}px;width:${Math.min(innerWidth - 8, r.right - r.left + 2 * g)}px;height:${b - r.top + g}px;opacity:1`; S.J.classList.add('furo') }
        addEventListener('resize', luz); const F = Q('#heF'), completa = () => { clearInterval(tm); inteiro = true; F.lastChild.innerHTML = marca(FALAS[n].texto) };
        function pinta() {
          if (!S.viva()) return; const s = FALAS[n]; if (!s) return S.fecha(); mostraProx(s.foco === 'contador'); const G = Q('#heG'); G.classList.toggle('perto', n > 4); if (s.foco && s.foco !== 'contador') { cel.matches ? (s.foco !== 'leiloes' ? PG.vai({ mercado: 1, anuncios: 2, bandeja: 3 }[s.foco], false) : PG.vai(0, false)) : vaiAba(s.foco) } else if (s.foco && cel.matches) PG.vai(0, false); requestAnimationFrame(luz);
          if (s.pose !== pose) { pose = s.pose; G.firstChild.src = Q('.he-ret img').src = `/v3/herdeiro/v3/${pose}.webp`; if (n !== de) { G.classList.remove('troca'); void G.offsetWidth; G.classList.add('troca') } const p = FALAS[n + 1]; if (p) new Image().src = `/v3/herdeiro/v3/${p.pose}.webp` }
          Q('#heN').innerHTML = `<span class="so-leitor">Fala </span>${n + 1} de ${FALAS.length}`; Q('#heS span').textContent = n === FALAS.length - 1 ? 'Fechar' : 'Continuar'; const t = s.texto.replace(/\*\*/g, ''); F.innerHTML = '<span class="so-leitor"></span><span aria-hidden="true"></span>'; F.firstChild.textContent = t; if (calmo.matches || FOTO()) return completa();
          inteiro = false; let k = 0; clearInterval(tm); tm = setInterval(() => { k += 2; let f = k; F.lastChild.innerHTML = s.texto.split('**').map((p, i) => { const x = esc(p.slice(0, Math.max(0, f))); f -= p.length; return i % 2 ? `<strong>${x}</strong>` : x }).join(''); if (k >= t.length) completa() }, 24);
        }
        const segue = () => { if (!inteiro) return completa(); n++; SOM.tocar('passa', .4); pinta() }; Q('#heS').onclick = segue; Cx.onclick = e => { if (!e.target.closest('button')) segue() }; if (Q('#heP')) Q('#heP').onclick = S.fecha; S.J._esc = () => Q('#heP') ? S.fecha() : 0; pinta();
      }
      $('#saCal').onclick = () => janela('calendario'); $('#saHer').onclick = () => { SOM.tocar('toque', .6); herdeiro() }; if (equipe) $('#saEq').onclick = () => janela('equipe');
      /* o palco só aparece com a arte e as letras prontas; até lá, "Abrindo as cortinas…" */
      el.classList.add('arte'); tudo();
      let pronto = false; const espera = []; const mostra = () => { if (pronto || !viva) return; pronto = true; el.classList.remove('arte'); espera.forEach(f => f()) }, comArte = f => pronto ? f() : espera.push(f);
      Promise.all([document.fonts?.ready, ...[...el.querySelectorAll('.sa-teatro img,.sa-cam img,.cpp img')].map(i => i.decode().catch(() => { }))]).then(mostra); depois(mostra, 6000);
      document.fonts?.ready.then(() => viva && mede()); depois(mede, 700);
      if (!D.apresentado) comArte(() => depois(() => livre(() => herdeiro()), 1300));
      lePresas(); confere(); const tC = setInterval(() => { if (!document.documentElement.classList.contains('coberto') && !D.trancada && (D.aberto || ++calma % 3 === 0)) confere() }, 15000), calaC = PONTE.ouve('salao', () => { if (!document.documentElement.classList.contains('coberto') && !D.trancada) { confere(); lePresas() } }); let calma = 0; document.addEventListener('ponte-volta', confere); document.addEventListener('ponte-volta', lePresas);
      return () => { viva = false; clearInterval(rel); clearInterval(tC); calaC(); document.removeEventListener('ponte-volta', confere); document.removeEventListener('ponte-volta', lePresas); ts.forEach(clearTimeout); soltas.forEach(f => f()); Object.values(P).forEach(p => p.solta()); PG.solta(); [aprs, S0].forEach(x => { if (x) { x.limpa(); x.v.remove() } }); aprs = S0 = null };
    }
  };
})();
