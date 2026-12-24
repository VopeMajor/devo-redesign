/* Salão das Máscaras · o teatro. Regras do jogo (lib/devo/salao*.ts, components/v2/apps/salao*.tsx): contagem de três em três dias, leilões e
   lances em Tempo, Mercado de preço fixo, mural de anúncios, Bandeja, Calendário Devo e a apresentação do Herdeiro (falas literais).
   Prova: ?salao=fechado|aberto|abrindo|fechando|extra|vazio|nada|disputa|cheia|trancado|carregando|erro · ?herdeiro=<n> · ?semherdeiro */
(function () {
  const { SOM, ICONE, EST, calmo } = SIS, { FALAS, AVISO, CFG, DADOS, ROT, ST_LOTE, ST_AN } = SALAO, { bt, vazio, lista, emPaginas, esc, cel } = CD;
  const q = new URLSearchParams(location.search), baixa = matchMedia('(max-width:760px) and (max-height:600px)'), H = 36e5, DIA = 864e5, FOTO = () => document.documentElement.classList.contains('foto');
  const IMG = n => `img-salao/${n}.webp`, ARTE = c => `../../../../../public/images/cartas/${c.art || c.id}/arte-256.webp`, ARTEG = c => CARTAS_ART(c.id);
  const CARTA = id => CARTAS_DADOS.find(c => c.id === id), RN = CARTAS_RN, ORD = ['comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica'], serve = c => c.r === 'promo' || ORD.indexOf(c.r) >= ORD.indexOf(CFG.minima);
  const T = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? `${h}h` : '') + (h && r ? ' ' : '') + (r || !h ? `${r}min` : '') };
  const PESO = { comum: 1, incomum: 1, rara: 2, ultra_rara: 3, lendaria: 4 };
  const N3 = n => String(n).padStart(3, '0'), ED = n => String(n + 1).padStart(2, '0'), liq = v => Math.floor(v - v * CFG.comissao / 100);
  const br = ms => new Date(ms - 3 * H), D2 = n => String(n).padStart(2, '0'), MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const quando = ms => { const d = br(ms); return `${SEM[d.getUTCDay()].toLowerCase()}, ${d.getUTCDate()} de ${MES[d.getUTCMonth()]}, ${D2(d.getUTCHours())}h${D2(d.getUTCMinutes())}` };
  const partes = ms => { const s = Math.max(0, Math.ceil(ms / 1e3)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60] };
  const emDias = ms => { const n = Math.round((Math.floor((ms - 3 * H) / DIA)) - Math.floor((Date.now() - 3 * H) / DIA)); return n <= 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `Em ${n} dias` };
  const ler = k => { try { return localStorage.getItem(k) === '1' } catch { return false } }, guarda = k => { try { localStorage.setItem(k, '1') } catch { } };
  const equipe = ['owner', 'anfitriao'].includes(EST.papel);
  const mini = id => CARTA_MINI(CARTA(id), ARTE(CARTA(id)));
  const nCopias = n => n === 1 ? '1 cópia' : n + ' cópias';
  let D = null;
  const TEATRO = aberto => `<div class="sa-teatro ${aberto ? 'aberto' : ''}" aria-hidden="true"><div class="tt-boca"><img class="tt-fundo" src="${IMG('fundo')}" alt=""><img class="tt-luz" src="${IMG('facho')}" alt=""><i class="tt-cort e"></i><i class="tt-cort d"></i><i class="tt-som"></i></div><img class="tt-quadro" alt="" fetchpriority="high"><img class="tt-gente" src="${IMG('plateia')}" alt=""><i class="tt-veu"></i><p class="sa-espera">Abrindo as cortinas…</p></div>`;
  /* a boca de cena acompanha a área do palco: cx = centro, area = largura livre, borda = onde começa a janela da direita */
  function geo(TT, { cx, area, borda, desvio }) {
    const c = cel.matches, A = innerHeight, bar = c ? 62 : 68, men = c ? 0 : 84, alto = A - (c ? 128 : 96), alta = c || area / alto < 1.02, B = alta ? [.152, .848, .165] : [.212, .787, .15];
    let fw = alta ? Math.max(area * (c ? 1.1 : 1.06), alto * .6) : Math.min(alto * 1.5, area * .8 / (B[1] - B[0])); if (alta) fw = Math.min(fw, area * 1.24); else if (borda === innerWidth) fw = Math.max(fw, area * 1.03, cx * 2 + 4);
    const top = c ? bar - 6 : 46, fh = Math.max(fw * (alta ? 1.5 : 1 / 1.5), A - (c ? 66 : 0) - top), cx0 = cx + (alta ? 0 : desvio), bw = fw * (B[1] - B[0]), bt0 = top + fh * B[2];
    const Q = TT.querySelector('.tt-quadro'), src = IMG(alta ? 'quadro-cel' : 'quadro-pc'); if (!Q.src.endsWith(src)) Q.src = src;
    Object.entries({ fx: cx0 - fw / 2, fy: top, fw, fh, fr: Math.max(0, cx0 + fw / 2 - borda), bx: cx0 - bw / 2, by: bt0, bw, bh: A - bt0, ax: men, aw: borda - men + 40 }).forEach(([k, v]) => TT.style.setProperty('--' + k, v + 'px'));
    return { A, bar, bw, bt0, topo: Math.round(top + fh * (alta ? .238 : .222) - bar), desvio: cx0 - cx };
  }
  /* a carta do palco: a frente aprovada, fechada embaixo, com o nome na fita */
  let nP = 0; const CARTA_PALCO = c => { const id = 'cppN' + ++nP; return `<span class="cpp"><img class="a" fetchpriority="high" src="${ARTEG(c)}" alt="" draggable="false"><img class="m" fetchpriority="high" src="${IMG('carta-' + c.r)}" alt="" draggable="false"><svg viewBox="0 0 850 1445" aria-hidden="true"><path id="${id}" d="M165 1212Q425 1148 685 1212" fill="none"/><text font-size="${c.n.length > 22 ? 38 : c.n.length > 17 ? 46 : 54}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc(c.n)}</textPath></text></svg></span>` };

  SIS.telas.salao = {
    montar(el) {
      const est = q.get('salao') || 'aberto', ts = []; let PG = null, soltas = [], P = {}, foco = null, aba = 'leiloes', viva = true, tq = 0, anunciado = -1, modo = { mercado: 'venda', anuncios: 'mural' }, S0 = null, aprs = null;
      const depois = (f, ms) => { const t = setTimeout(() => viva && f(), ms); ts.push(t); return t };
      const porta = (k, texto, tipo, refaz) => {
        CD.estado(el, { titulo: 'Salão das Máscaras', k, texto, tipo, refaz }); el.insertAdjacentHTML('afterbegin', TEATRO(false)); if (tipo !== 'trancado') el.querySelector('.cd-selo').insertAdjacentHTML('afterend', `<img class="sa-psel" src="${IMG('ic-mascara')}" alt="">`);
        const m = () => { const e = cel.matches ? 0 : 84; geo(el.querySelector('.sa-teatro'), { cx: e + (innerWidth - e) / 2, area: innerWidth - e, borda: innerWidth, desvio: 0 }) }; m(); addEventListener('resize', m); return () => removeEventListener('resize', m);
      };
      if (est === 'trancado') return CER.trancado(el, 'salao');
      if (est === 'carregando') return porta('Um instante', 'Abrindo as cortinas…', 'carregando');
      if (est === 'erro' && !D) { let fim = porta('Sem resposta', 'O Salão não respondeu.', 'erro', () => { fim(); el.className = 'tela t-salao';[...el.children].forEach(n => n.tagName !== 'H1' && n.remove()); D = DADOS('aberto'); fim = SIS.telas.salao.montar(el); el.querySelector('h1')?.focus({ preventScroll: true }) }); return () => fim && fim() }
      if (!D) D = DADOS(est);
      const paga = min => { if (EST.tempoMin - min < CFG.reserva) return false; SIS.ganhaTempo(-min); return true };
      const aviso = t => SIS.toast(t.replace(/(\d+h) (\d+min)/g, '$1\u00a0$2')), $ = s => el.querySelector(s), inv = () => CASA.E.cartas, poe = (id, n) => { const C = inv(); C[id] = (C[id] || 0) + n; if (C[id] <= 0) delete C[id] };
      const corrente = () => D.extra ? [] : D.lotes.filter(l => l.st === 'aprovado' && l.ed === D.n), proxima = () => D.lotes.filter(l => l.st === 'aprovado' && l.ed === D.n + 1), fechados = () => D.lotes.filter(l => ['vendido', 'devolvido'].includes(l.st) && l.ed !== null);
      const naVista = () => D.aberto ? corrente() : proxima(), minimo = l => l.maior ? l.maior + CFG.incremento : l.min, ativos = () => D.lotes.filter(l => l.meu && ['avaliacao', 'aprovado'].includes(l.st)).length;
      const selo = l => l.meu ? ['Seu lote', 'seu'] : l.lidero ? ['Você lidera', 'lid'] : l.meuLance ? ['Superado', 'sup'] : null, seloH = l => { const s = selo(l); return s ? `<span class="sa-sl ${s[1]}">${s[0]}</span>` : '' };

      /* ================= a casa ================= */
      el.insertAdjacentHTML('beforeend', `
${TEATRO(D.aberto)}
<section class="sa-palco" aria-label="O palco"><div class="sa-cam">
<button type="button" class="sa-cm" id="saCal"><img src="${IMG('ic-calendario')}" alt=""><span>Calendário Devo</span></button>
<button type="button" class="sa-cm her" id="saHer"><i><img src="herdeiro/rosto.webp" alt=""></i><span>O Herdeiro</span></button>
${equipe ? `<button type="button" class="sa-cm eq" id="saEq"><img src="${IMG('ic-mascara')}" alt=""><span>Equipe</span></button>` : ''}</div>
<div class="sa-placar" id="saPl"></div><div class="sa-cena" id="saCe"></div></section>
<div class="sa-abas" id="saAb"></div>
${[['leiloes', 'Leilões'], ['mercado', 'Mercado'], ['anuncios', 'Anúncios'], ['bandeja', 'Bandeja']].map(([id, n]) => `<section class="sa-pn sis-janela p-${id}" id="saP-${id}" aria-labelledby="saT-${id}">${CD.LUZ}<header class="sa-cab"><img src="${IMG('ic-' + id)}" alt=""><h2>${n}</h2></header><div class="corpo" id="saC-${id}"></div></section>`).join('')}`);
      const fala = document.createElement('p'); fala.className = 'so-leitor'; fala.setAttribute('role', 'status'); document.body.append(fala); soltas.push(() => fala.remove());
      const TT = $('.sa-teatro'), pn = id => $('#saP-' + id), cx = id => $('#saC-' + id);
      PG = SIS.paginas(el, [[$('.sa-palco'), 'Palco', { ordem: 0 }], [pn('mercado'), 'Mercado', { ordem: 1 }], [pn('anuncios'), 'Anúncios', { ordem: 2 }], [pn('bandeja'), 'Bandeja', { ordem: 3, aviso: !ler('devo-salao-aviso') }]]);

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
      function placar() {
        const a = D.aberto && !vitrine, ev = vitrine ? null : D.eventos[0];
        /* aberto à mão pela equipe: sem hora para fechar, sem contagem */
        if (a && !D.fim) { $('#saPl').innerHTML = '<h2 class="sa-st"><span class="sa-pt"></span>Abertura extraordinária</h2><p class="sa-lb sa-ord">Aberto até segunda ordem</p>'; return }
        $('#saPl').innerHTML = `<h2 class="sa-st"><span class="sa-pt"></span>${a ? (D.extra ? 'Aberto · Edição extra' : `Aberto · Edição ${ED(D.n)}`) : 'Fechado'}</h2><p class="sa-lb">${a ? '<span class="fe-l">A edição fecha</span><span class="fe-c">Fecha</span> em' : 'Próxima abertura em'}</p>
<div class="sa-num" role="timer" id="saNu">${['dias', 'horas', 'min', 'seg'].map(x => `<span><b>00</b><small>${x}</small></span>`).join('')}</div><p class="sa-qd">${a ? 'Fecha' : 'Abre'} ${quando(a ? D.fim : D.prox)}<small> · Brasília</small></p>${ev && !a ? `<button type="button" class="sa-ev" id="saEv"><b>${ev.titulo}</b><span>${emDias(ev.ini)}</span></button>` : ''}`;
        const e = $('#saEv'); if (e) e.onclick = () => janela('calendario', D.eventos[0].ini); bate();
      }
      function bate() {
        if (virando) return; if (D.aberto && !vitrine && !D.fim) return D.prox <= Date.now() ? abreSalao() : 0; const alvo = D.aberto && !vitrine ? D.fim : D.prox, r = alvo - Date.now(); if (r <= 0) return vitrine ? 0 : D.aberto ? fechaSalao() : abreSalao();
        const p = partes(r), b = el.querySelectorAll('#saNu b'); b.forEach((n, i) => { const t = D2(p[i]); if (n.textContent !== t) n.textContent = t }); const mi = p[0] * 1440 + p[1] * 60 + p[2]; b[0] && b[0].parentElement.classList.toggle('zero', !p[0]);
        if (mi !== anunciado) { anunciado = mi; $('#saNu').setAttribute('aria-label', `${p[0] ? p[0] + ' dias, ' : ''}${p[1]} horas e ${p[2]} minutos`) } $('#saNu').classList.toggle('reta', r < 6e5); $('#saNu').classList.toggle('corre', r < 6e4);
      }
      const rel = setInterval(() => viva && bate(), 1000);
      let virando = false, vitrine = false; const fila = [], livre = f => S0 || aprs ? fila.push(f) : f(), proximo = () => depois(() => !S0 && !aprs && fila.length && fila.shift()(), 380);
      /* o resultado aparece uma vez só: quem mostra primeiro esvazia a lista */
      const mostraRes = () => livre(() => { const R = (D.recados || []).splice(0); R.length ? janela('resultado', R) : proximo() });
      /* redesenhar sem perder o foco de quem está no teclado */
      const comFoco = f => { const a = document.activeElement, dentro = el.contains(a), k = dentro ? CD.chave(a) : ''; f(); if (!dentro || (document.activeElement && document.activeElement !== document.body)) return; const n = k && $(k); (n && n.offsetParent ? n : el.querySelector('h1'))?.focus({ preventScroll: true }) };
      function viraJanela() { if (!S0) return ''; const id = S0.id; if (['lance', 'carta', 'comprar', 'equipe'].includes(id)) { S0.fecha(); return id } return '' }
      function abreSalao(aMao) {
        viraJanela(); D.aberto = true; if (aMao) { D.extra = true; D.fim = null } else { D.extra = false; D.n++; D.fim = Date.now() + CFG.duracao * H; D.prox = D.fim + 2 * DIA } foco = null; TT.classList.add('aberto'); SOM.tocar('abre'); el.classList.add('chega'); depois(() => el.classList.remove('chega'), 2100); comFoco(tudo); diz(aMao ? 'O Salão abriu, até segunda ordem.' : `O Salão abriu. Edição ${ED(D.n)}.`);
      }
      function fechaSalao() {
        const teus = D.recados = [], era = viraJanela(), L = corrente(), noPalco = L.find(l => l.num === foco); L.forEach(l => { const n = `<b>${CARTA(l.c).n}</b>`; if (l.maior) { Object.assign(l, { st: 'vendido', final: l.maior, repasse: liq(l.maior), venci: l.lidero }); if (l.lidero) { poe(l.c, 1); teus.push(`${n} é sua, por ${T(l.final)}.`) } else if (l.meuLance) teus.push(`${n} saiu por ${T(l.final)}, para outra pessoa.`); if (l.meu) { SIS.ganhaTempo(l.repasse); teus.push(`${n} vendida. Você recebeu ${T(l.repasse)}.`) } } else { l.st = 'devolvido'; if (l.meu) { poe(l.c, 1); teus.push(`${n} voltou sem lances.`) } } });
        D.aberto = false; D.extra = false; if (D.prox < Date.now() + H) D.prox = Date.now() + 2 * DIA;
        if (era === 'lance') aviso('A edição fechou. Seu lance não foi enviado.'); else if (era === 'comprar') aviso('O Salão fechou. A compra não foi feita.');
        let kf = ''; const conta = () => D.recados.splice(0), vira = () => { virando = false; $('#saCe').inert = false; foco = null; $('#saCe').classList.remove('some'); el.classList.add('chega', 'fechou'); depois(() => el.classList.remove('chega', 'fechou'), 1500); comFoco(tudo); if (kf && document.activeElement === document.body) { const n = $(kf); (n && n.offsetParent ? n : el.querySelector('h1'))?.focus({ preventScroll: true }) } diz('O Salão fechou.'); if (teus.length > 2) depois(mostraRes, 1200); else if (teus.length) depois(() => conta().forEach((t, i) => depois(() => aviso(t), i * 500)), 700) };
        const p = $('.sa-placa'), desce = () => { TT.classList.remove('aberto', 'com-carta'); SOM.tocar('fecha') }; if (calmo.matches || !noPalco || !p) { desce(); return vira() }
        const at = document.activeElement; kf = $('#saCe').contains(at) ? CD.chave(at) || 'h1' : ''; virando = true; $('#saCe').inert = true; const k = p.querySelector('.pl-k'); k && (k.querySelector('.sa-sl')?.remove(), k.insertAdjacentHTML('beforeend', `<span class="sa-sl vend">${noPalco.maior ? 'Vendido' : 'Sem lances'}</span>`)); p.classList.add('bate'); SOM.tocar(noPalco.maior ? 'confirma' : 'aviso', .8);
        depois(() => { desce(); $('#saCe').classList.add('some') }, 950); depois(vira, 1900);
      }
      const diz = t => { const a = fala; a.textContent = ''; requestAnimationFrame(() => a.textContent = t) };

      /* ---------- a cena: carta no pedestal, placa do lote e a fila (celular) ---------- */
      function cena(ir = 0) {
        if (virando) return; const L = naVista(), C = $('#saCe'), fx = C.querySelector('.sa-fila')?.scrollLeft || 0, velha = ir && !calmo.matches && C.querySelector('.sa-ct')?.cloneNode(true), l = L.find(x => x.num === foco) || (D.aberto ? L[0] : null); foco = l ? l.num : null; TT.classList.toggle('com-carta', !!l && D.aberto);
        const fila = `<div class="sa-fila" role="group" aria-label="${D.aberto ? 'Lotes desta edição' : 'Lotes da próxima edição'}">${L.map(x => `<button type="button" data-lt="${x.num}" ${D.aberto ? `aria-pressed="${x.num === foco}"` : ''} aria-label="Lote ${x.num}, ${CARTA(x.c).n}${selo(x) ? ', ' + selo(x)[0] : ''}">${mini(x.c)}${selo(x) ? `<i class="${selo(x)[1]}"></i>` : ''}</button>`).join('')}${fechados().length || (D.aberto && proxima().length) ? `<button type="button" class="ou" id="saOu"><img src="${IMG('ic-leiloes')}" alt=""><span>Outros lotes</span></button>` : ''}</div>`;
        if (!D.aberto) { C.className = 'sa-cena fech'; C.innerHTML = `<p class="sa-fl">${L.length ? 'Na próxima edição' : 'Nenhum lote aprovado ainda'}</p>` + fila; }
        else if (!l) { C.className = 'sa-cena vaz'; C.innerHTML = `<div class="sa-ped"></div><div class="sa-placa sis-janela">${CD.LUZ}${vazio('Palco vazio', 'Nenhum lote nesta edição. Os itens aprovados na Bandeja entram na próxima.')}</div>` + fila }
        else {
          const c = CARTA(l.c), s = selo(l); C.className = 'sa-cena com' + (l.lidero ? ' lid' : '');
          C.innerHTML = `<div class="sa-ped"><button type="button" class="sa-ct ${ir ? (ir > 0 ? 'vem-d' : 'vem-e') : ''}" id="saCt" aria-label="Ver ${c.n} de perto">${CARTA_PALCO(c)}</button></div>
<div class="sa-placa sis-janela" data-lote="${l.num}">${CD.LUZ}<div class="pl-n"><p class="pl-k">Lote ${N3(l.num)}${seloH(l)}</p><h3>${c.n}</h3><p class="pl-d"><span class="rr" style="--rc:var(--r-${c.r})">${RN[c.r]}</span> · ${l.meu ? 'sua carta' : 'de ' + esc(l.vend)}</p></div>
<div class="pl-v"><small>${l.maior ? l.lances === 1 ? 'Único lance' : `Maior de ${l.lances} lances` : 'Lance mínimo'}</small><b>${T(l.maior || l.min)}</b></div>${l.meu ? `<p class="pl-m">Você recebe<b>${T(liq(l.maior || l.min))}</b></p>` : bt('saLa', l.lidero ? 'Aumentar' : 'Dar lance', l.lidero ? '' : 'sim')}</div>` + fila;
          $('#saCt').onclick = () => janela('carta', l); const b = $('#saLa'); if (b) b.onclick = () => janela('lance', l);
        }
        C.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => escolhe(+b.dataset.lt, '#saCe [data-lt="' + b.dataset.lt + '"]')); if ($('#saOu')) $('#saOu').onclick = () => janela('outros'); const Fi = C.querySelector('.sa-fila'); if (Fi) { Fi.scrollLeft = fx; const at = Fi.querySelector('[aria-pressed="true"]'); if (at && ir) at.scrollIntoView({ inline: 'nearest', block: 'nearest' }) }
        if (velha && $('.sa-ped')) { velha.removeAttribute('id'); velha.tabIndex = -1; velha.setAttribute('aria-hidden', 'true'); velha.className = 'sa-ct velha ' + (ir > 0 ? 'vai-e' : 'vai-d'); $('.sa-ped').append(velha); depois(() => velha.remove(), 240) } mede();
      }
      /* a arte grande de cada lote chega antes da troca, para a carta nunca entrar vazia */
      depois(() => navigator.connection?.saveData || naVista().forEach(l => { const c = CARTA(l.c); [ARTEG(c), IMG('carta-' + c.r)].forEach(u => new Image().src = u) }), 2500);
      function escolhe(num, volta) {
        const L = naVista(), l = L.find(x => x.num === num); if (virando) return; if (!D.aberto) return janela('carta', l); if (num === foco) return; const d = L.findIndex(x => x.num === num) - L.findIndex(x => x.num === foco); foco = num; SOM.tocar('passa', .6); cena(d); leiloes(); const f = volta && $(volta); if (f) f.focus({ preventScroll: true }); diz(`Lote ${num}, ${CARTA(l.c).n}, no palco.`);
      }

      /* ---------- Leilões (computador) ---------- */
      const itemLote = l => { const c = CARTA(l.c); return `<li><button type="button" class="sa-lt" data-lt="${l.num}" ${D.aberto ? `aria-pressed="${l.num === foco}"` : ''}><span class="mc">${mini(l.c)}</span><span class="tx"><small>Lote ${N3(l.num)}</small><b>${c.n}</b><em>${l.meu ? 'sua carta' : 'de ' + esc(l.vend)}</em></span><span class="vl">${seloH(l)}<b>${T(l.maior || l.min)}</b><small>${l.maior ? (l.lances === 1 ? '1 lance' : l.lances + ' lances') : 'mínimo'}</small></span></button></li>` };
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
        const it = o => { const c = CARTA(o.c); return `<li class="sa-of"><span class="mc">${mini(o.c)}</span><span class="tx"><b>${c.n}</b><em><span class="rr" style="--rc:var(--r-${c.r})">${RN[c.r]}</span> · ${o.meu ? 'sua' : 'de ' + esc(o.vend)}</em><strong>${T(o.preco)}</strong></span>${o.st === 'ativa' ? (o.meu ? `<button type="button" class="co-g" data-rt="${o.id}" aria-label="Retirar ${c.n} do Mercado">Retirar</button>` : bt('', 'Comprar', '', `data-cp="${o.id}" ${D.aberto ? '' : 'aria-disabled="true"'} aria-label="Comprar ${c.n} por ${T(o.preco)}"`)) : `<span class="sa-sl ${o.comprei ? 'lid' : 'seu'}">${o.comprei ? 'Comprada' : o.st === 'vendida' ? `Vendida, +${T(o.repasse)}` : 'Retirada'}</span>`}</li>` };
        const L = modo.mercado === 'venda' ? venda : minhas;
        B.innerHTML = troca('mercado', ['venda', 'À venda'], ['minhas', 'Suas'], minhas.filter(o => o.meu && o.st === 'ativa').length) + `<p class="sa-nt">${D.aberto ? 'Preço fixo, pago em Tempo na hora.' : 'As compras voltam quando o Salão abrir.'}</p>` + (L.length ? lista(L.map(it), 'sa-ofs', 'Cartas') : modo.mercado === 'venda' ? vazio('Nenhuma carta à venda', 'Quando alguém puser uma carta no Mercado, ela aparece aqui.') : vazio('Nenhuma negociação', 'As cartas que você vender ou comprar aparecem aqui.')) + `<div class="co-pe">${bt('saVe', 'Vender carta')}</div>`;
        pagina('mercado', 'Página'); rola(); ligaTroca('mercado', mercado); $('#saVe').onclick = () => janela('vender');
        B.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { if (repique()) return; const o = D.ofertas.find(x => x.id === b.dataset.rt); o.st = 'retirada'; poe(o.c, 1); SOM.tocar('fecha', .6); mercado(); aviso('A carta voltou para o seu inventário.'); $('#saVe').focus({ preventScroll: true }) });
        B.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { if (!D.aberto) { SOM.tocar('erro', .6); return aviso('As compras só acontecem com o Salão aberto.') } janela('comprar', D.ofertas.find(x => x.id === b.dataset.cp)) });
      }

      /* ---------- Anúncios ---------- */
      function anuncios() { const rola = guardaRol('anuncios');
        const B = cx('anuncios'), mural = D.anuncios.filter(a => a.st === 'publicado').sort((a, b) => (b.tipo === 'recrutamento') - (a.tipo === 'recrutamento')), meus = D.anuncios.filter(a => a.meu), L = modo.anuncios === 'mural' ? mural : meus;
        const parte = a => { const m = a.x.length / 2, f = [...a.x.matchAll(/[.!?] /g)].map(x => x.index + 2).sort((x, y) => Math.abs(x - m) - Math.abs(y - m))[0] || a.x.lastIndexOf(' ', m) + 1; return [{ ...a, x: a.x.slice(0, f), meio: true }, { ...a, x: a.x.slice(f), cont: true }] };
        const it = a => `<li class="sa-an ${a.tipo}"><p class="k"><span>${ROT[a.tipo]}${a.cont ? ', continuação' : ''}</span>${a.meu ? `<i class="sa-sl ${a.st === 'publicado' ? 'lid' : a.st === 'pendente' ? 'ava' : 'sup'}">${ST_AN[a.st]}</i>` : ''}</p>${a.cont ? '' : `<h3>${esc(a.t)}</h3>`}<p class="x">${esc(a.x).replace(/CRP-\w{4}-\w{4}/g, "<span class=\"cd\">$&</span>")}</p>${a.meio ? '</li>' : `<p class="d">${a.meu ? 'Você' : esc(a.de)}${a.meu && ['pendente', 'publicado'].includes(a.st) ? `<button type="button" class="co-g" data-ar="${a.id}">Retirar</button>` : ''}</p></li>`}`;
        B.innerHTML = troca('anuncios', ['mural', 'Mural'], ['meus', 'Seus'], meus.filter(a => ['pendente', 'publicado'].includes(a.st)).length) + (L.length ? lista(L.flatMap(a => baixa.matches && a.x.length > 90 ? parte(a).map(it) : it(a)), 'sa-ans', 'Anúncios') : modo.anuncios === 'mural' ? vazio('Mural vazio', 'Nenhuma proposta publicada nesta temporada.') : vazio('Nenhum anúncio seu', 'Propostas não têm custo. Propagandas custam ' + T(CFG.propaganda) + '.')) + `<div class="co-pe">${bt('saAn', 'Anunciar')}</div>`;
        pagina('anuncios', 'Página'); rola(); ligaTroca('anuncios', anuncios); $('#saAn').onclick = () => janela('anunciar');
        B.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => { const a = D.anuncios.find(x => x.id === b.dataset.ar); a.custo && a.st === 'publicado' ? janela('retirar', a) : tiraAn(a) });
      }

      const tiraAn = a => { const volta = a.st === 'pendente' ? a.custo || 0 : 0; a.st = 'retirado'; if (volta) SIS.ganhaTempo(volta); SOM.tocar('fecha', .6); anuncios(); aviso(volta ? `Anúncio retirado. ${T(volta)} voltaram ao pulso.` : 'Anúncio retirado.'); $('#saAn').focus({ preventScroll: true }) };

      /* ---------- Bandeja ---------- */
      function bandeja() { const rola = guardaRol('bandeja');
        const B = cx('bandeja'), meus = D.lotes.filter(l => l.meu), n = ativos(), vagas = CFG.vagas - proxima().length;
        const it = l => { const c = CARTA(l.c); return `<li class="sa-of"><span class="mc">${mini(l.c)}</span><span class="tx"><small>Lote ${N3(l.num)}${l.st === 'aprovado' ? `, edição ${ED(l.ed)}` : ''}</small><b>${c.n}</b><em>${l.st === 'vendido' ? `Arrematado por ${T(l.final)}. Você recebeu ${T(l.repasse)}` : l.st === 'recusado' ? esc(l.nota || 'A carta e a taxa voltaram para você.') : `Lance mínimo ${T(l.min)}`}</em></span><span class="fi"><i class="sa-sl ${{ avaliacao: 'ava', aprovado: 'lid', vendido: 'lid', recusado: 'sup' }[l.st] || 'seu'}">${ST_LOTE[l.st]}</i>${l.st === 'avaliacao' ? `<button type="button" class="co-g" data-br="${l.num}" aria-label="Retirar ${c.n} da Bandeja">Retirar</button>` : ''}</span></li>` };
        const contrato = `<p class="sa-nt sa-con"><b>${CFG.contrato}</b> · raridade mínima ${RN[CFG.minima]}</p>`, dl = `${contrato}<dl class="sa-dl"><div><dt>Taxa de divulgação</dt><dd>${T(CFG.divulgacao)}</dd></div><div><dt>Comissão na venda</dt><dd>${CFG.comissao}%</dd></div><div><dt>Vagas na próxima</dt><dd>${vagas} de ${CFG.vagas}</dd></div><div><dt>Seus itens</dt><dd>${n} de ${CFG.porJogador}</dd></div></dl>`; B.innerHTML = `${baixa.matches ? '' : dl}<button type="button" class="sa-av" id="saAv"><img src="${IMG('ic-anuncios')}" alt=""><span><small>Aviso do Sistema</small>Anunciar no Salão das Máscaras</span>${ler('devo-salao-aviso') ? '' : '<b class="pg-aviso"></b><span class="so-leitor">não lido</span>'}</button>` + (meus.length ? lista([...(baixa.matches ? [`<li>${dl}</li>`] : []), ...meus.map(it)], 'sa-ofs', 'Seus itens') : vazio('Bandeja vazia', 'Envie uma carta pelo Shuffler. Ela espera a avaliação de um especialista antes de entrar no leilão.')) + `<div class="co-pe">${bt('saEn', 'Enviar pelo Shuffler', n >= CFG.porJogador ? '' : 'sim', n >= CFG.porJogador ? 'aria-disabled="true"' : '')}</div>`;
        pagina('bandeja', 'Página'); rola(); $('#saAv').onclick = () => janela('aviso');
        $('#saEn').onclick = () => { if (ativos() >= CFG.porJogador) { SOM.tocar('erro', .6); return aviso(`Você já tem ${CFG.porJogador} itens na Bandeja ou em leilão.`) } janela('enviar') };
        B.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { if (repique()) return; const l = D.lotes.find(x => x.num === +b.dataset.br); l.st = 'retirado'; poe(l.c, 1); SIS.ganhaTempo(CFG.divulgacao); D.lotes = D.lotes.filter(x => x !== l); SOM.tocar('fecha', .6); bandeja(); aviso('A carta e a taxa voltaram para você.'); $('#saEn').focus({ preventScroll: true }) });
      }
      const mudaB = () => { anuncios(); bandeja() }; baixa.addEventListener('change', mudaB); soltas.push(() => baixa.removeEventListener('change', mudaB));
      function tudo() { placar(); cena(); leiloes(); mercado(); anuncios(); bandeja(); vaiAba(aba) }

      /* ================= janelas ================= */
      const TIT = { resultado: 'Resultado da edição', retirar: 'Retirar anúncio', lance: 'Dar lance', carta: 'No palco', outros: 'Outros lotes', comprar: 'Comprar no Mercado', vender: 'Vender no Mercado', enviar: 'Enviar à Bandeja', anunciar: 'Anunciar', aviso: 'Anunciar no Salão das Máscaras', calendario: 'Calendário Devo', equipe: 'Equipe' };
      function janela(id, arg) {
        let s = null; const tt = id === 'carta' && arg.num !== foco ? 'Lote ' + N3(arg.num) : TIT[id], limpa = () => { s && s(); s = null }, S = CD.sobre({ cls: 'co-veu sa-veu', rotulo: tt, html: `<section class="co-jn sis-janela j-${id}">${CD.LUZ}${CD.cab(tt)}<button type="button" class="co-x" aria-label="Fechar">×</button><div class="corpo co-pl"></div></section>`, aoFechar: () => { limpa(); if (S0 === S) S0 = null; proximo() } });
        S0 = S; Object.assign(S, { id, arg, limpa }); S.J.querySelector('.co-x').onclick = S.fecha; s = JN[id](S.J.querySelector('.co-pl'), arg, S) || null; return S;
      }
      /* campo de Tempo com menos e mais; muda(v) devolve o texto de erro, se houver */
      const campo = (id, rot) => `<div class="sa-cp"><label for="${id}">${rot}</label><div class="st"><button type="button" data-d="-1">−</button><span><input id="${id}" class="co-in" inputmode="numeric" autocomplete="off" aria-describedby="${id}T"><small id="${id}T"></small></span><button type="button" data-d="1">+</button></div></div>`;
      function ligaCampo(B, id, { val, min, max = CFG.max, passo }, muda) {
        const i = B.querySelector('#' + id), k = i.closest('.sa-cp'), [m, M] = k.querySelectorAll('[data-d]'); let v = val; m.setAttribute('aria-label', `Diminuir ${passo} minutos`); M.setAttribute('aria-label', `Aumentar ${passo} minutos`);
        const poeV = (n, digita) => { v = Math.min(max, Math.max(digita ? 0 : min, n | 0)); if (!digita) i.value = v; k.querySelector('small').textContent = `minutos · ${T(v)}`; m.setAttribute('aria-disabled', v <= min); M.setAttribute('aria-disabled', v >= max); muda(v) };
        m.onclick = () => { SOM.tocar('toque', .4); poeV(v - passo) }; M.onclick = () => { SOM.tocar('toque', .4); poeV(v + passo) }; i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 5); poeV(+i.value, true) }; i.onblur = () => { i.value = v }; poeV(val); return { v: () => v, poe: n => poeV(n) };
      }
      const conta = L => `<dl class="sa-ct2">${L.map(([a, b, c = '']) => `<div class="${c}"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
      const curto = 'Seu pulso precisa ficar com pelo menos ' + T(CFG.reserva) + '.';
      const JN = {
        lance(B, l, S) {
          const c = CARTA(l.c), m = minimo(l); B.innerHTML = `<div class="sa-du"><span class="gr">${CARTA_PALCO(c)}</span><div><p class="pl-k">Lote ${N3(l.num)}${seloH(l)}</p><h3>${c.n}</h3><p class="co-mt">${l.maior ? 'Maior lance' : 'Lance mínimo'} <b>${T(l.maior || l.min)}</b></p>${campo('laV', 'Seu lance')}<div class="sa-at">${[['Mínimo', m], ['+30', 30], ['+1h', 60]].map(([t, n], i) => `<button type="button" data-s="${n}" data-t="${i ? 1 : 0}">${t}</button>`).join('')}</div></div></div><div id="laC"></div><p class="co-er" id="laE" role="status"></p><p class="sa-nt">Se alguém cobrir o seu lance, ele volta para você.</p><div class="co-bts">${bt('laN', 'Voltar')}${bt('laS', 'Dar lance', 'sim')}</div>`;
          const custo = v => v - (l.lidero ? l.meuLance : 0), erro = v => !D.aberto || l.st !== 'aprovado' || l.ed !== D.n ? 'Esse lote já fechou.' : v < m ? `O lance precisa ser de pelo menos ${T(m)}.` : EST.tempoMin - custo(v) < CFG.reserva ? curto : '';
          const k = ligaCampo(B, 'laV', { val: m, min: m, passo: CFG.incremento }, v => { const e = erro(v); B.querySelector('#laC').innerHTML = conta([[l.lidero ? 'Sai agora, só a diferença' : 'Sai do pulso agora', T(Math.max(0, custo(v)))], ['Fica no pulso', EST.tempoMin < custo(v) ? 'Não cobre' : T(EST.tempoMin - custo(v)), e ? 'ruim' : '']]); B.querySelector('#laE').textContent = e; B.querySelector('#laS').setAttribute('aria-disabled', !!e) });
          B.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { SOM.tocar('toque', .4); k.poe(+b.dataset.t ? k.v() + +b.dataset.s : +b.dataset.s) }); B.querySelector('#laN').onclick = S.fecha; B.querySelector('#laV').focus({ preventScroll: true });
          B.querySelector('#laS').onclick = () => {
            if (!S.viva()) return; const v = k.v(); if (erro(v) || !paga(custo(v))) return SOM.tocar('erro', .6); Object.assign(l, { maior: v, meuLance: v, lidero: true, lances: l.lances + 1 }); S.fecha(); SOM.tocar('confirma'); foco = l.num; cena(); leiloes(); depois(() => pulsa('ganha'), 280); aviso(`Lance de <b>${T(v)}</b> aceito no lote ${N3(l.num)}.`); $('#saLa')?.focus({ preventScroll: true });
            if (est === 'disputa') depois(() => { if (!l.lidero || l.st !== 'aprovado' || !D.aberto) return; l.maior = v + CFG.incremento * 2; l.lances++; l.lidero = false; SIS.ganhaTempo(v); SOM.tocar('aviso', .8); comFoco(() => { cena(); leiloes() }); if (S0 && S0.arg === l && ['lance', 'carta'].includes(S0.id)) { const J = S0.J, B = J.querySelector('.co-pl'), f = J.contains(document.activeElement) && document.activeElement.id; JN[S0.id](B, l, S0); if (S0.id === 'lance') { const e = J.querySelector('#laE'); e.textContent = `Cobriram o seu lance agora. O mínimo subiu. ${e.textContent}`.trim() } else (f && J.querySelector('#' + f) || J).focus({ preventScroll: true }) } if (foco === l.num) pulsa('perde'); aviso(`Cobriram o seu lance em <b>${CARTA(l.c).n}</b>. ${T(v)} voltaram ao pulso.`) }, 3500);
          };
        },
        carta(B, l, S) { const c = CARTA(l.c), pode = D.aberto && l.st === 'aprovado' && l.ed === D.n && !l.meu && !D.extra; B.innerHTML = `<div class="sa-face" aria-hidden="true">${CARTA_FACE(c, ARTEG(c), RN, c.peso ?? PESO[c.r])}</div><h3 class="sa-qn">${c.n}</h3><p class="co-p">${esc(c.ef)}</p><p class="co-mt">Lote ${N3(l.num)}, edição ${ED(l.ed)} · ${l.meu ? 'sua carta' : 'de ' + esc(l.vend)}<br>${l.maior ? 'Maior lance' : 'Lance mínimo'} <b>${T(l.maior || l.min)}</b></p>${pode ? `<div class="co-bts">${bt('ctL', l.lidero ? 'Aumentar' : 'Dar lance', 'sim')}</div>` : D.aberto ? '' : '<p class="sa-nt">Os lances só valem com o Salão aberto.</p>'}`; const b = B.querySelector('#ctL'); if (b) b.onclick = () => { if (!S.viva()) return; S.fecha(); depois(() => janela('lance', l), 60) } },
        outros(B, a, S) { const pr = D.aberto ? proxima() : [], fe = fechados(); if (!pr.length && !fe.length) { B.innerHTML = vazio('Nada por aqui', 'Os lotes da próxima edição e os encerrados aparecem aqui.'); return } B.innerHTML = lista([...(pr.length ? ['<li class="sa-h">Na próxima edição</li>', ...pr.map(l => `<li><button type="button" class="sa-fm" data-pr="${l.num}"><span>${N3(l.num)}</span><b>${CARTA(l.c).n}</b><em>mín. ${T(l.min)}</em></button></li>`)] : []), ...(fe.length ? ['<li class="sa-h">Encerrados</li>', ...fe.map(itemFim)] : [])], 'sa-ls', 'Outros lotes'); B.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { if (!S.viva()) return; S.fecha(); depois(() => janela('carta', D.lotes.find(l => l.num === +b.dataset.pr)), 60) }); return emPaginas(B).solta },
        resultado(B, L, S) { B.innerHTML = `<ul class="sa-res">${L.map(t => `<li>${t}</li>`).join('')}</ul><div class="co-bts">${bt('rsS', 'Entendi', 'sim')}</div>`; B.querySelector('#rsS').onclick = S.fecha; B.querySelector('#rsS').focus({ preventScroll: true }) },
        retirar(B, a, S) { B.innerHTML = `<p class="co-p"><b>${esc(a.t)}</b> sai do mural agora. Os ${T(a.custo)} da propaganda não voltam.</p><div class="co-bts">${bt('rtN', 'Voltar')}${bt('rtS', 'Retirar', 'sim')}</div>`; B.querySelector('#rtN').onclick = S.fecha; B.querySelector('#rtS').onclick = () => { if (!S.viva()) return; S.fecha(); tiraAn(a) }; B.querySelector('#rtN').focus({ preventScroll: true }) },
        comprar(B, o, S) {
          const c = CARTA(o.c), falta = EST.tempoMin - o.preco < CFG.reserva; B.innerHTML = `<div class="sa-du"><span class="gr">${CARTA_PALCO(c)}</span><div><h3>${c.n}</h3><p class="co-mt">${RN[c.r]} · de ${esc(o.vend)}</p><p class="co-p">${esc(c.ef)}</p></div></div>${conta([['Sai do pulso agora', T(o.preco)], ['Fica no pulso', (EST.tempoMin < o.preco ? 'Não cobre' : T(EST.tempoMin - o.preco)), falta ? 'ruim' : '']])}<p class="co-er" role="status">${falta ? curto : ''}</p><div class="co-bts">${bt('cpN', 'Voltar')}${bt('cpS', 'Comprar', 'sim', falta ? 'aria-disabled="true"' : '')}</div>`;
          B.querySelector('#cpN').onclick = S.fecha; B.querySelector('#cpS').onclick = () => { if (!S.viva() || !D.aberto || o.st !== 'ativa') return; if (!paga(o.preco)) return SOM.tocar('erro', .6); Object.assign(o, { st: 'vendida', comprei: true }); poe(o.c, 1); S.fecha(); SOM.tocar('premio', .8); mercado(); aviso(`<b>${c.n}</b> foi para o seu inventário.`); $('#saVe').focus({ preventScroll: true }) }; B.querySelector('#cpS').focus({ preventScroll: true });
        },
        vender: (B, a, S) => sai(B, S, false), enviar: (B, a, S) => sai(B, S, true),
        anunciar(B, a, S) {
          let tp = 'proposta', t = '', x = ''; const pinta = f => {
            const custo = tp === 'propaganda' ? CFG.propaganda : 0; B.innerHTML = `<div class="sa-tp" role="group" aria-label="Tipo de anúncio">${[['proposta', 'Proposta', 'Sem custo'], ['propaganda', 'Propaganda', T(CFG.propaganda)]].map(([k, n, d]) => `<button type="button" data-k="${k}" aria-pressed="${tp === k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div><label for="anT">Título <small id="anTn"></small></label><input class="co-in" id="anT" maxlength="80" autocomplete="off"><label for="anX">Texto <small id="anXn"></small></label><textarea class="co-in" id="anX" maxlength="600" rows="5"></textarea><p class="co-er" id="anE" role="status"></p><p class="sa-nt">A casa avalia antes de publicar no mural. O recrutamento sai da sua Corporação.</p><div class="co-bts">${bt('anN', 'Voltar')}${bt('anS', custo ? `Enviar por ${T(custo)}` : 'Enviar', 'sim')}</div>`;
            const Ti = B.querySelector('#anT'), Te = B.querySelector('#anX'), n = () => { t = Ti.value; x = Te.value; B.querySelector('#anTn').textContent = `${t.length} de 80`; B.querySelector('#anXn').textContent = `${x.length} de 600` }; Ti.value = t; Te.value = x; Ti.oninput = Te.oninput = n; n();
            B.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { tp = b.dataset.k; SOM.tocar('seleciona', .5); pinta(`[data-k="${tp}"]`) }); B.querySelector('#anN').onclick = S.fecha;
            B.querySelector('#anS').onclick = () => { if (!S.viva()) return; const e = t.trim().length < 3 ? ['O título precisa ter pelo menos 3 letras.', Ti] : x.trim().length < 3 ? ['O texto precisa ter pelo menos 3 letras.', Te] : D.anuncios.filter(a => a.meu && a.st === 'pendente').length >= 3 ? ['Você já tem 3 anúncios em avaliação.'] : custo && !paga(custo) ? [curto] : null; if (e) { B.querySelector('#anE').textContent = e[0]; SOM.tocar('erro', .6); e[1] && e[1].focus(); return } D.anuncios.unshift({ id: 'n' + Date.now(), tipo: tp, t: t.trim(), x: x.trim(), meu: true, st: 'pendente', custo }); modo.anuncios = 'meus'; S.fecha(); SOM.tocar('confirma'); anuncios(); aviso('Enviado. A casa avalia antes de publicar no mural.'); $('#saAn').focus({ preventScroll: true }) };
            if (f) B.querySelector(f).focus({ preventScroll: true });
          }; pinta('#anT');
        },
        aviso(B, a, S) { const g = window.BONECO_EU && BONECO_EU.rosto === 'menina', tx = t => t.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (m, o, f) => g ? f : o), novo = !ler('devo-salao-aviso'); B.innerHTML = `<div class="sa-lt2" id="avL"></div><div class="co-bts">${bt('avS', 'Entendi', 'sim')}</div>`; const s = CD.leitor(B.querySelector('#avL'), AVISO.map(t => `<p>${tx(t)}</p>`).join(''), 'Aviso do Sistema'); B.querySelector('#avS').onclick = S.fecha; B.querySelector('#avS').focus({ preventScroll: true }); if (novo) { guarda('devo-salao-aviso'); $('#saAv .pg-aviso')?.remove(); $('#saAv .so-leitor')?.remove(); el.querySelectorAll('.pg-abas .pg-aviso,.pg-abas .so-leitor').forEach(n => n.remove()) } return s },
        calendario(B, em) {
          const hj = br(Date.now()), ck = d => d.getUTCFullYear() * 1e4 + d.getUTCMonth() * 100 + d.getUTCDate(), aberturas = []; for (let i = D.aberto && D.fim ? -1 : 0; i < 40; i++) aberturas.push(i < 0 ? (D.fim ? D.fim - CFG.duracao * H : Date.now()) : D.prox + i * CFG.intervalo * DIA);
          let ano = br(em || Date.now()).getUTCFullYear(), m = br(em || Date.now()).getUTCMonth(), dia = br(em || (D.aberto ? Date.now() : D.prox)); if (dia.getUTCMonth() !== m) dia = hj;
          const doDia = k => ({ ab: aberturas.filter(a => ck(br(a)) === k), ev: D.eventos.filter(e => ck(br(e.ini)) <= k && ck(br(e.fim)) >= k) });
          const pinta = f => {
            const pri = new Date(Date.UTC(ano, m, 1)).getUTCDay(), n = new Date(Date.UTC(ano, m + 1, 0)).getUTCDate(), mn = hj.getUTCFullYear() * 12 + hj.getUTCMonth(), at = ano * 12 + m, x = doDia(ck(dia));
            const linhas = [...x.ab.map(a => `<li><b>Abertura do Salão</b><span>Das ${D2(br(a).getUTCHours())}h até as ${D2(br(a).getUTCHours())}h do dia seguinte</span></li>`), ...x.ev.map(e => `<li><b>${e.titulo}</b><span>${e.tipo === 'Teatro' ? 'Teatro. ' : ''}${e.d}</span></li>`)];
            B.innerHTML = `<div class="sa-ca"><div><div class="ca-t"><button type="button" class="lt-b" data-v="-1" aria-label="Mês anterior" aria-disabled="${at <= mn}">${ICONE.voltar}</button><h3 aria-live="polite">${MES[m][0].toUpperCase() + MES[m].slice(1)} ${ano}</h3><button type="button" class="lt-b" data-v="1" aria-label="Próximo mês" aria-disabled="${at >= mn + 3}">${ICONE.seta}</button></div><div class="ca-s" aria-hidden="true">${SEM.map(s => `<i>${s[0]}</i>`).join('')}</div><div class="ca-g">${Array.from({ length: n }, (_, i) => { const d = new Date(Date.UTC(ano, m, i + 1)), k = ck(d), y = doDia(k), ab = y.ab.length, ev = y.ev.length; return `<button type="button" data-d="${i + 1}" ${i ? '' : `style="grid-column:${pri + 1}"`} class="${ab ? 'ca-a' : ''} ${ev ? 'ca-e' : ''} ${k === ck(hj) ? 'hj' : ''}" aria-pressed="${k === ck(dia)}" aria-label="${i + 1} de ${MES[m]}${k === ck(hj) ? ', hoje' : ''}${ab ? ', abertura do Salão' : ''}${ev ? ', ' + y.ev[0].titulo : ''}">${i + 1}</button>` }).join('')}</div><p class="ca-l"><span class="ca-a">Abertura</span><span class="ca-e">Evento</span></p></div>
<div class="ca-d"><h3>${SEM[dia.getUTCDay()]}, ${dia.getUTCDate()} de ${MES[dia.getUTCMonth()]}</h3><ul>${linhas.join('') || '<li><span>Nada marcado.</span></li>'}</ul><p class="sa-nt">Horário de Brasília.</p></div></div>`;
            B.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') return SOM.tocar('erro', .4); m += +b.dataset.v; if (m > 11) { m = 0; ano++ } if (m < 0) { m = 11; ano-- } const p = [...aberturas].find(a => br(a).getUTCMonth() === m && br(a).getUTCFullYear() === ano); dia = p ? br(p) : new Date(Date.UTC(ano, m, 1)); SOM.tocar('passa', .5); pinta(`[data-v="${b.dataset.v}"]`) });
            B.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dia = new Date(Date.UTC(ano, m, +b.dataset.d)); SOM.tocar('toque', .5); pinta(`[data-d="${b.dataset.d}"]`) }); if (f) B.querySelector(f)?.focus({ preventScroll: true });
          }; pinta();
        },
        equipe(B, a, S) { const L = D.lotes.filter(l => l.st === 'avaliacao').length, A = D.anuncios.filter(x => x.st === 'pendente').length; B.innerHTML = `${conta([['Itens da Bandeja para avaliar', L], ['Anúncios para publicar', A]])}<p class="co-p">${D.aberto ? (D.fim ? 'Os lotes desta edição encerram agora.' : 'O Salão fecha agora.') : 'O Salão abre agora, até segunda ordem.'}</p><div class="co-bts">${bt('eqN', 'Voltar')}${bt('eqS', D.aberto ? 'Fechar agora' : 'Abrir agora', 'sim')}</div>`; B.querySelector('#eqN').onclick = S.fecha; const era = D.aberto; B.querySelector('#eqS').onclick = () => { if (!S.viva()) return; S.fecha(); depois(() => { if (D.aberto === era && !virando) era ? fechaSalao() : abreSalao(true) }, 320) } },
      };
      /* a carta sai do inventário: para a Bandeja (leilão) ou para o Mercado (preço fixo) */
      function sai(B, S, leilao) {
        let qual = null, k = null; const C = inv(), ids = Object.keys(C).filter(i => C[i] > 0 && CARTA(i)).sort((a, b) => ORD.indexOf(CARTA(b).r) - ORD.indexOf(CARTA(a).r));
        if (!ids.length) { B.innerHTML = vazio('Sem cartas', 'Você não tem cartas no inventário.'); return }
        const pinta = f => {
          const c = qual && CARTA(qual); B.innerHTML = `<div class="co-rol"><ul class="co-ct">${ids.map(i => { const ok = !leilao || serve(CARTA(i)); return `<li><button type="button" data-q="${i}" aria-pressed="${qual === i}" ${ok ? '' : 'aria-disabled="true"'} aria-label="${CARTA(i).n}, ${nCopias(C[i])}${ok ? '' : ', abaixo da raridade mínima'}">${mini(i)}<i>×${C[i]}</i></button></li>` }).join('')}</ul></div><h3 class="sa-qn">${c ? c.n : 'Escolha uma carta'}</h3>${campo('saV', leilao ? 'Lance mínimo' : 'Preço')}<div id="saiC"></div><p class="co-er" id="saiE" role="status"></p><p class="sa-nt">${leilao ? `Raridade mínima: ${RN[CFG.minima].toLowerCase()}. Se o especialista recusar, a carta e a taxa voltam para você.` : 'A carta sai do seu inventário e fica à venda até alguém comprar ou você retirar.'}</p><div class="co-bts">${bt('saN', 'Voltar')}${bt('saS', leilao ? 'Enviar' : 'Pôr à venda', 'sim')}</div>`;
          const min = leilao ? CFG.lanceMin : 1, falta = leilao && EST.tempoMin - CFG.divulgacao < CFG.reserva; k = ligaCampo(B, 'saV', { val: k ? k.v() : 60, min, passo: 10 }, v => { B.querySelector('#saiC').innerHTML = conta(leilao ? [['Sai do pulso agora', T(CFG.divulgacao), falta ? 'ruim' : ''], ['Você recebe no lance mínimo', T(liq(v))]] : [['Comissão na venda', CFG.comissao + '%'], ['Você recebe', T(liq(v))]]); B.querySelector('#saiE').textContent = v < min ? `O ${leilao ? 'lance mínimo' : 'preço'} precisa ser de pelo menos ${T(min)}.` : falta ? curto : ''; B.querySelector('#saS').setAttribute('aria-disabled', !qual || falta || v < min) }); 
          B.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .5); B.querySelector('#saiE').textContent = `O Salão só aceita cartas a partir da raridade ${RN[CFG.minima].toLowerCase()}.`; return } const x = B.querySelector('.co-ct').scrollLeft; qual = b.dataset.q; SOM.tocar('seleciona', .5); pinta(`[data-q="${qual}"]`); B.querySelector('.co-ct').scrollLeft = x }); B.querySelector('#saN').onclick = S.fecha;
          B.querySelector('#saS').onclick = () => {
            if (!S.viva()) return; if (leilao && ativos() >= CFG.porJogador) { B.querySelector('#saiE').textContent = `Você já tem ${CFG.porJogador} itens na Bandeja ou em leilão.`; return } if (k.v() < min) { SOM.tocar('erro', .6); B.querySelector('#saV').focus(); return } if (!qual) { SOM.tocar('erro', .6); B.querySelector('#saiE').textContent = 'Escolha uma carta.'; return } if (!leilao && D.ofertas.filter(o => o.meu && o.st === 'ativa').length >= CFG.porJogador) { SOM.tocar('erro', .6); B.querySelector('#saiE').textContent = `Você já tem ${CFG.porJogador} cartas à venda no Mercado.`; return } const v = k.v(); if (leilao && !paga(CFG.divulgacao)) { SOM.tocar('erro', .6); B.querySelector('#saiE').textContent = curto; return } poe(qual, -1);
            if (leilao) { D.lotes.unshift({ num: Math.max(47, ...D.lotes.map(l => l.num)) + 1, c: qual, meu: true, st: 'avaliacao', ed: null, min: v, maior: null, lances: 0 }) } else { D.ofertas.unshift({ id: 'n' + Date.now(), c: qual, meu: true, preco: v, st: 'ativa' }); modo.mercado = 'minhas' }
            S.fecha(); SOM.tocar('confirma'); leilao ? bandeja() : mercado(); aviso(leilao ? 'Na Bandeja, em avaliação de especialista.' : 'À venda no Mercado do Salão.'); $(leilao ? '#saEn' : '#saVe').focus({ preventScroll: true });
          }; if (f) B.querySelector(f)?.focus({ preventScroll: true });
        }; pinta('[data-q]');
      }
      const pulsa = c => { const p = $('.sa-placa'); [p, TT].forEach(n => { if (!n) return; n.classList.remove('ganha', 'perde'); void n.offsetWidth; n.classList.add(c) }); depois(() => [$('.sa-placa'), TT].forEach(n => n && n.classList.remove('ganha', 'perde')), 1100) };

      /* na fala do número enorme, as cortinas se fecham um instante e mostram a contagem da próxima abertura */
      function mostraProx(on) { on = on && D.aberto; if (on === vitrine || virando) return; vitrine = on; TT.classList.toggle('aberto', !on && D.aberto); el.classList.toggle('vitrine', on); placar(); mede() }

      /* ================= o Herdeiro apresenta o Salão ================= */
      function herdeiro(de = 0) {
        if (aprs) return; const antes = aba; let n = de, tm = 0, inteiro = true, pose = '';
        const S = aprs = CD.sobre({ cls: 'au-veu sa-her', trava: true, rotulo: 'O Herdeiro apresenta o Salão', foco: '#heS', aoFechar: () => { S.limpa(); aprs = null; mostraProx(false); proximo(); guarda('devo-salao-herdeiro'); vaiAba(antes); if (cel.matches) PG.vai(0, false) }, html: `<i class="he-luz" id="heL" aria-hidden="true"></i><button type="button" class="au-pula" id="heP">Pular</button><div class="he-cx" aria-hidden="true"><div class="he-fig" id="heG"><img alt=""></div></div><section class="au-caixa sis-janela">${CD.LUZ}<p class="au-nome">Herdeiro</p><p class="au-fala" id="heF" aria-live="polite"></p><div class="au-pe"><span class="he-n" id="heN"></span>${bt('heS', 'Continuar', 'sim')}</div></section>` });
        S.limpa = () => { clearInterval(tm); ro2.disconnect(); removeEventListener('resize', luz) };
        const Q = s => S.J.querySelector(s), Cx = Q('.au-caixa'), ro2 = new ResizeObserver(() => S.J.style.setProperty('--cxh', Cx.offsetHeight + 'px')); ro2.observe(Cx); const marca = t => t.split('**').map((p, i) => i % 2 ? `<strong>${esc(p)}</strong>` : esc(p)).join('');
        const alvo = f => !f ? null : f === 'contador' ? $('#saPl') : cel.matches ? el.querySelectorAll('.pg-abas button')[{ leiloes: 0, mercado: 1, anuncios: 2, bandeja: 3 }[f]] : pn(f);
        function luz() { const f = FALAS[n] && FALAS[n].foco, a = alvo(f), L = Q('#heL'); S.J.classList.toggle('mostra', !!a); S.J.classList.toggle('conta', f === 'contador'); if (!a) { L.style.opacity = 0; S.J.classList.remove('furo'); return } const rs = f === 'contador' ? [...a.querySelectorAll('.sa-st,.sa-lb,.sa-num,.sa-qd')].map(x => x.getBoundingClientRect()) : [a.getBoundingClientRect()], r = { left: Math.min(...rs.map(x => x.left)), top: Math.min(...rs.map(x => x.top)), right: Math.max(...rs.map(x => x.right)), bottom: Math.max(...rs.map(x => x.bottom)) }, g = cel.matches ? 5 : f === 'contador' ? 12 : 2, b = Math.min(r.bottom + g, innerHeight - 8); L.style.cssText = `left:${Math.max(4, r.left - g)}px;top:${r.top - g}px;width:${Math.min(innerWidth - 8, r.right - r.left + 2 * g)}px;height:${b - r.top + g}px;opacity:1`; S.J.classList.add('furo') }
        addEventListener('resize', luz); const F = Q('#heF'), completa = () => { clearInterval(tm); inteiro = true; F.lastChild.innerHTML = marca(FALAS[n].texto) };
        function pinta() {
          if (!S.viva()) return; const s = FALAS[n]; if (!s) return S.fecha(); mostraProx(s.foco === 'contador'); const G = Q('#heG'); G.classList.toggle('perto', n > 4); if (s.foco && s.foco !== 'contador') { cel.matches ? (s.foco !== 'leiloes' ? PG.vai({ mercado: 1, anuncios: 2, bandeja: 3 }[s.foco], false) : PG.vai(0, false)) : vaiAba(s.foco) } else if (s.foco && cel.matches) PG.vai(0, false); requestAnimationFrame(luz);
          if (s.pose !== pose) { pose = s.pose; G.firstChild.src = `herdeiro/${pose}.webp`; if (n !== de) { G.classList.remove('troca'); void G.offsetWidth; G.classList.add('troca') } const p = FALAS[n + 1]; if (p) new Image().src = `herdeiro/${p.pose}.webp` }
          Q('#heN').innerHTML = `<span class="so-leitor">Fala </span>${n + 1} de ${FALAS.length}`; Q('#heS span').textContent = n === FALAS.length - 1 ? 'Fechar' : 'Continuar'; const t = s.texto.replace(/\*\*/g, ''); F.innerHTML = '<span class="so-leitor"></span><span aria-hidden="true"></span>'; F.firstChild.textContent = t; if (calmo.matches || FOTO()) return completa();
          inteiro = false; let k = 0; clearInterval(tm); tm = setInterval(() => { k += 2; let f = k; F.lastChild.innerHTML = s.texto.split('**').map((p, i) => { const x = esc(p.slice(0, Math.max(0, f))); f -= p.length; return i % 2 ? `<strong>${x}</strong>` : x }).join(''); if (k >= t.length) completa() }, 24);
        }
        const segue = () => { if (!inteiro) return completa(); n++; SOM.tocar('passa', .4); pinta() }; Q('#heS').onclick = segue; Cx.onclick = e => { if (!e.target.closest('button')) segue() }; if (Q('#heP')) Q('#heP').onclick = S.fecha; S.J._esc = () => Q('#heP') ? S.fecha() : 0; pinta();
      }
      $('#saCal').onclick = () => janela('calendario'); $('#saHer').onclick = () => { SOM.tocar('toque', .6); herdeiro() }; if (equipe) $('#saEq').onclick = () => janela('equipe');
      /* o palco só aparece com a arte e as letras prontas; até lá, "Abrindo as cortinas…" */
      el.classList.add('arte'); tudo();
      const cort = new Image(); cort.src = IMG('cortina'); let pronto = false; const espera = []; const mostra = () => { if (pronto || !viva) return; pronto = true; el.classList.remove('arte'); espera.forEach(f => f()) }, comArte = f => pronto ? f() : espera.push(f);
      Promise.all([document.fonts?.ready, ...[...el.querySelectorAll('.sa-teatro img,.sa-cam img,.cpp img'), cort].map(i => i.decode().catch(() => { }))]).then(mostra); depois(mostra, 6000);
      document.fonts?.ready.then(() => viva && mede()); depois(mede, 700);
      if (D.recados && D.recados.length && !virando) depois(mostraRes, 900);
      if (q.has('aba')) vaiAba(q.get('aba')); if (q.has('herdeiro')) comArte(() => depois(() => herdeiro(+q.get('herdeiro') || 0), 600)); else if (!q.has('semherdeiro') && !ler('devo-salao-herdeiro')) comArte(() => depois(() => livre(() => herdeiro()), 1300));
      return () => { viva = false; clearInterval(rel); ts.forEach(clearTimeout); soltas.forEach(f => f()); Object.values(P).forEach(p => p.solta()); PG.solta(); [aprs, S0].forEach(x => { if (x) { x.limpa(); x.v.remove() } }); aprs = S0 = null };
    }
  };
})();
