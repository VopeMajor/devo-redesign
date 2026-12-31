/* Sala de Jogos · a mesa. O painel, as apostas e o registro vêm do servidor (/api/arcade, pela ponte): partida livre em fila,
   tutorial, agenda da semana, ranking e patentes, apostas em Tempo, resultado, miniperfil e a apresentação do Javali. A partida abre
   por cima do Sistema (components/v3/v3-partida.tsx) e devolve como acabou. */
(function () {
  const { SOM, ICONE, EST, calmo } = SIS, { GAMES, PATENTES, FALAS, LINHAS, FIM, AGENDA, REGRA, APOSTA, PREMIOS, CRITICO, ORDEM, ART, status, patente, LE, AG } = JOGOS, { cru } = PONTE, { bt, vazio, lista, emPaginas, cel } = CD;
  const esc = s => PONTE.limpa(cru(s)), D_ = 864e5, FOTO = () => document.documentElement.classList.contains('foto');
  const IMG = n => `/v3/img-jogos/nt-${n}.webp`, JAV = n => IMG('jo-' + n), OBJ = g => IMG(ART[g]), CARTA = g => IMG('c-' + ART[g]), CARTAP = g => IMG('c-' + ART[g] + (cel.matches ? '-m' : ''));   // no telefone o cartaz da lista aparece com 80 px
  const T = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? `${h}h` : '') + (h && r ? ' ' : '') + (r || !h ? `${r}min` : '') };
  const PT = n => n.toLocaleString('pt-BR'), ODD = o => o.toFixed(2).replace('.', ',') + '×', N3 = n => String(n).padStart(3, '0'), D2 = n => String(n).padStart(2, '0');
  const fmt = (ms, o) => new Date(ms).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', ...o }), hora = ms => { const [h, m] = fmt(ms, { hour: '2-digit', minute: '2-digit' }).split(':'); return +h + 'h' + (m === '00' ? '' : m) };
  const chaveDia = ms => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }), semDia = ms => fmt(ms, { weekday: 'long' }).replace('-feira', ''), Mai = s => s[0].toUpperCase() + s.slice(1);
  const quando = ms => { const k = chaveDia(ms); return (k === chaveDia(AG()) ? 'Hoje' : k === chaveDia(AG() + D_) ? 'Amanhã' : Mai(semDia(ms))) + ', ' + hora(ms) };
  const falta = ms => { const s = Math.max(0, Math.ceil(ms / 1e3)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; return d ? `${d}d ${h}h` : h ? `${h}h ${D2(m)}min` : m ? `${m}min ${D2(s % 60)}s` : `${s}s` };
  const relogio = s => D2(Math.floor(s / 60)) + ':' + D2(s % 60);
  const tx = t => PONTE.texto(t), txc = t => cru(PONTE.texto(t));
  const ini = (n, eu) => `<i class="co-ini ${eu ? 'eu' : ''}" aria-hidden="true">${esc(([...cru(n)][0] || '?').toLocaleUpperCase('pt-BR'))}</i>`;
  const ROT = { UPCOMING: 'Em breve', REGISTRATION: 'Inscrições abertas', LOCKED: 'Apostas abertas', LIVE: 'Ao vivo', FINISHED: 'Encerrada', CANCELLED: 'Cancelada' };
  const CARA = { chess: 'pensativo', bluff: 'trama', 'ink-run': 'neutro', 'hot-bomb': 'riso' };
  /* centro do rosto em cada expressão: lib/devo/npc-rostos.json */
  const ROSTO = { neutro: [612, 375], convite: [499, 358], riso: [599, 388], entediado: [605, 357], surpreso: [531, 332], sombrio: [588, 343] }, medalha = n => `<i class="jo-jv" aria-hidden="true"><img src="${JAV(n)}" alt="" style="left:${(50 - ROSTO[n][0] / 5.2).toFixed(1)}%;top:${(50 - ROSTO[n][1] / 5.2).toFixed(1)}%"></i>`;
  let D = null, foto = '', erro = '', vez = 0;
  const fechada = () => PONTE.d.ocultas.includes('jogos');
  const fotoDe = p => JSON.stringify([p.d, p.b, p.c], (k, v) => k === 'serverNow' || k === 'timeDeltaMs' ? undefined : v);
  function poeD(p) { vez++; foto = fotoDe(p); erro = ''; D = LE(p) }
  /* true = mudou alguma coisa. Uma leitura que saiu antes de um pedido não apaga o que o pedido trouxe. */
  async function busca() { const a = foto + erro, v = vez, r = await PONTE.busca('sala'); if (v !== vez) return false; if (r.ok) { if (fotoDe(r.d) === foto) return false; poeD(r.d) } else if (!D) erro = r.erro; return foto + erro !== a }
  const nomeEv = e => e.label || GAMES[e.g].name, conta = L => `<dl class="sa-ct2">${L.map(([a, b, c = '']) => `<div class="${c}"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const board = () => D.geral, boardDe = g => D.boards[g], minhaPos = () => D.eu.pos;
  const MESA = () => IMG('bj-mesa' + (cel.matches ? '-m' : '')), SALA = () => IMG('sala' + (document.documentElement.dataset.tema === 'claro' ? '-c' : '') + (cel.matches ? '-m' : ''));
  const CENA = () => `<div class="jo-cena" aria-hidden="true"><div class="cn-sala"></div><i class="cn-nv"></i><img class="cn-jav" src="${JAV('sombrio')}" alt=""><i class="cn-chao"></i><div class="cn-mesa"></div><img class="cn-mao" alt=""><i class="cn-marca"></i><p class="jo-espera">Embaralhando…</p></div>`;
  /* o nome na placa da cartela: a mesma quebra em qualquer tela; o F é de outra letra porque o desta fecha e lê como P */
  const placaDe = g => { const n = GAMES[g].name; return g === 'ink-run' ? '<s><i>F</i>uga da</s> Tinta' : n.includes(' ') ? n.replace(' ', '<br>') : n };
  /* centro do corpo em cada expressão, na folha de 1080 */
  const EIXO = { convite: 560, sombrio: 548 };
  /* a cena inteira sai de duas medidas: a linha do corrimão (t) e a escala (u). Prancha: 1440×900 com t 312 e u 1; celular 390×844 com t 274 */
  function geo(C, { cx, t, u, desvia }) {
    const c = cel.matches, W = innerWidth, x = cx - (desvia || 0), kj = (c ? .228 : .455) * u, km = (c ? .72 : .74) * u, w0 = c ? 1000 : 2700, L = c ? 1024 : 2376, tampo = c ? 756 : 519, eixo = c ? 488 : 1175, ks = Math.max((c ? .56 : .95) * u, (t + 6) / tampo);
    const v = { sl: x - eixo * ks, st: t - tampo * ks - (c ? 8 : 0), sw: L * ks, sh: (c ? 952 : 635) * ks, jw: 1080 * kj, jl: x - 540 * kj, kj, jt: t + (c ? 38 : 56) * u - 868 * kj, mw: w0 * km, ml: x - w0 / 2 * km, mt: t - (c ? 20 : 30) * km, mh: 900 * km, cx, t };
    Object.entries(v).forEach(([a, b]) => C.style.setProperty('--' + a, a === 'kj' ? b : b.toFixed(1) + 'px')); return v;
  }

  SIS.telas.jogos = {
    montar(el) {
      const ts = [], soltas = [], P = {}; let pedeCara = 0, viva = true, jogando = false, novo = null, novoB = null, aba = 'mesa', S0 = null, apr = null, PG = null, sel = ORDEM[0], diaSel = null, rk = 'geral', modoAp = 'duelos', assina = '', tq = 0, ocupado = false;
      const falaDele = () => `“${txc(LINHAS[nl]).split(' ').map(w => { const d = document.createElement('i'); d.textContent = w; return w.includes('-') ? `<u>${d.innerHTML}</u>` : d.innerHTML }).join(' ')}”`; let nl = new Date().getDate() % LINHAS.length;
      const depois = (f, ms) => { const t = setTimeout(() => viva && f(), ms); ts.push(t); return t }, $ = s => el.querySelector(s), aviso = (t, mal) => (mal ? SIS.falha : SIS.toast)(t);
      const porta = (k, texto, tipo, refaz) => { CD.estado(el, { titulo: 'Sala de Jogos', k, texto, tipo, refaz }); if (tipo === 'trancado') return () => {}; el.insertAdjacentHTML('afterbegin', CENA()); $('.cd-selo').insertAdjacentHTML('afterend', `<img class="jo-psel" src="${IMG('i-mesa')}" alt="">`); const m = () => { const e = cel.matches ? 0 : 84, a = innerWidth - e; { const u = Math.min(1.3, innerHeight / (cel.matches ? 760 : 820)); geo($('.jo-cena'), { cx: e + a / 2, t: innerHeight * .44, u }) } }; m(); addEventListener('resize', m); el.classList.add('porta'); return () => { removeEventListener('resize', m); el.classList.remove('porta') } };
      if (fechada()) { const solta = porta('Ainda trancado', 'A Sala de Jogos abre depois que você visitar todos os aplicativos iniciais.', 'trancado'), ve = () => { if (viva && !fechada()) SIS.refaz(true) }; document.addEventListener('ponte', ve); return () => { viva = false; document.removeEventListener('ponte', ve); solta() } }
      if (!D) {
        const solta = erro ? porta('Sem resposta', erro, 'erro', () => { erro = ''; SIS.refaz(true) }) : porta('Um instante', 'Embaralhando…', 'carregando');
        if (!erro) busca().then(mudou => { if (viva && mudou) SIS.refaz(true) }); return () => { viva = false; solta() };
      }
      /* um pedido por vez: o botão espera, e a resposta já traz o estado novo */
      async function faz(c, b) {
        if (ocupado) { SOM.tocar('erro', .4); aviso('Ainda esperando a resposta anterior.'); return null } ocupado = true; const n = b && (b.querySelector('span') || b), t = n && n.innerHTML; if (n) { b.setAttribute('aria-busy', 'true'); n.textContent = 'Aguarde…' }
        const r = await PONTE.jogos(c), era = D; ocupado = false; if (r.d) poeD(r.d); if (n && b.isConnected) { b.removeAttribute('aria-busy'); n.innerHTML = t } if (!r.ok) SOM.tocar('erro', .7); if (r.d && viva) chega(era, true); return r;
      }

      const ativos = () => D.ev.filter(e => !['FINISHED', 'CANCELLED'].includes(status(e))), proximo = () => D.ev.find(e => status(e) === 'LIVE') || ativos()[0] || null, doJogo = g => ativos().find(e => e.g === g);
      const duelos = () => D.ev.filter(e => ['LOCKED', 'LIVE'].includes(status(e))).flatMap(e => e.duelos.filter(d => !d.venceu).map(d => ({ d, e }))), decididos = () => D.ev.filter(e => ['LOCKED', 'LIVE'].includes(status(e)) || status(e) === 'FINISHED' && AG() - e.fim < 2 * D_).reverse().flatMap(e => e.duelos.filter(d => d.venceu).map(d => ({ d, e }))), meuDuelo = e => e.duelos.find(d => d.l.some(x => x.eu)), acha = id => { for (const e of D.ev) { const d = e.duelos.find(d => d.id === id); if (d) return { d, e } } };
      const selo = e => { const s = status(e), eu = e.eu && ['REGISTRATION', 'LOCKED'].includes(s); return `<span class="jo-sl ${eu ? 'eu' : s.toLowerCase()}">${eu ? tx('Inscrit{o|a}') : ROT[s]}</span>` };
      /* quem não joga o evento aposta nele; a partida livre fica só no "Jogar" da placa */
      const acao = e => { const s = status(e), d = meuDuelo(e); return s === 'LIVE' && e.eu ? d && d.venceu ? [d.l.some(x => x.nome === 'Sem oponente') ? 'Sem oponente' : 'Você já jogou', ''] : ['Jogar agora', 'joga'] : e.eu ? [tx('Inscrit{o|a}'), ''] : s === 'REGISTRATION' ? e.vagas >= e.max ? ['Lista cheia', ''] : ['Inscrever-se', 'inscreve'] : ['Apostar', 'aposta'] };
      const btEv = e => { const [t, a] = acao(e); return bt('', t, a === 'joga' ? 'sim' : a ? 'azul' : '', a ? `data-ev="${a}" data-id="${e.id}"` : `aria-disabled="true" data-ev="nada" data-id="${e.id}"`) };
      const rotAte = e => { const s = status(e); return s === 'UPCOMING' ? ['Inscrições em', e.abre] : s === 'REGISTRATION' ? ['Fecha em', e.fecha] : s === 'LOCKED' ? ['Começa em', e.ini] : null };
      const barra = e => `<span class="jo-vg" role="img" aria-label="${e.vagas} de ${e.max} jogadores"><i style="width:${Math.round(e.vagas / e.max * 100)}%"></i></span>`;

      /* ================= a casa ================= */
      el.insertAdjacentHTML('beforeend', `
${CENA()}
<section class="jo-mesa" aria-label="A mesa de jogo">
<dl class="jo-top" id="joTop"></dl>
<button type="button" class="jo-fala" id="joFala"><b>Javali</b><span id="joFt"></span><i>Ouvir a apresentação</i></button><svg class="jo-bico" id="joBi" aria-hidden="true"><path/></svg>
<div class="jo-objs" role="group" aria-label="Escolha o jogo" id="joOb">${ORDEM.map(g => `<button type="button" class="jo-o" data-g="${g}" aria-label="${GAMES[g].name}"><i aria-hidden="true"></i><span class="ctl"><img src="${CARTAP(g)}" alt="" draggable="false"><b aria-hidden="true">${placaDe(g)}</b></span></button>`).join('')}</div>
<section class="jo-placa sis-janela" id="joPl" aria-label="Jogo escolhido"></section>
<div class="jo-faixa" id="joFx"></div></section>
<div class="cd-abas jo-abas" id="joAb" role="tablist" aria-label="Partes da Sala"></div>
${[['mesa', 'Na sala'], ['agenda', 'Agenda'], ['ranking', 'Ranking'], ['apostas', 'Apostas']].map(([id, n]) => `<section class="jo-pn sis-janela p-${id}" id="joP-${id}" aria-label="${n}">${CD.LUZ}<div class="corpo" id="joC-${id}"></div></section>`).join('')}`);
      const fala = document.createElement('p'); fala.className = 'so-leitor'; fala.setAttribute('role', 'status'); document.body.append(fala); soltas.push(() => fala.remove()); const diz = t => { fala.textContent = ''; setTimeout(() => fala.textContent = t, 60) };
      const C = $('.jo-cena'), pn = id => $('#joP-' + id), cx = id => $('#joC-' + id);
      PG = SIS.paginas(el, [[$('.jo-mesa'), 'Mesa', { ordem: 0 }], [pn('agenda'), 'Agenda', { ordem: 1 }], [pn('ranking'), 'Ranking', { ordem: 2 }], [pn('apostas'), 'Apostas', { ordem: 3 }]]);
      $('.jo-mesa').after($('#joAb'), pn('mesa'));
      const AB = $('#joAb'), IDS = ['mesa', 'agenda', 'ranking', 'apostas'];
      AB.innerHTML = [['mesa', 'Mesa'], ['agenda', 'Agenda'], ['ranking', 'Ranking'], ['apostas', 'Apostas']].map(([id, n]) => `<button type="button" role="tab" id="joT-${id}" aria-controls="joP-${id}" data-id="${id}">${n}</button>`).join('');
      const entra = c => { c.classList.remove('entra'); void c.offsetWidth; c.classList.add('entra'); clearTimeout(c._en); c._en = setTimeout(() => c.classList.remove('entra'), 320) };
      const vaiAba = (id, som) => { aba = id;[...AB.children].forEach(b => { const s = b.dataset.id === id; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1 }); IDS.forEach(k => { pn(k).classList.toggle('fora-pc', k !== id); if (!cel.matches) { pn(k).setAttribute('role', 'tabpanel'); pn(k).setAttribute('aria-labelledby', 'joT-' + k) } }); if (som) { SOM.tocar('troca', .5); entra(cx(id)) } P[id] && P[id].mede('fica') };
      const irPara = id => cel.matches ? (SOM.tocar('troca', .5), PG.vai(IDS.indexOf(id))) : (vaiAba(id, true), AB.children[IDS.indexOf(id)].focus({ preventScroll: true }));
      [...AB.children].forEach((b, i) => { b.onclick = () => { if (b.dataset.id !== aba) vaiAba(b.dataset.id, true) }; b.onkeydown = e => { const j = { ArrowRight: (i + 1) % 4, ArrowLeft: (i + 3) % 4, Home: 0, End: 3 }[e.key]; if (j === undefined) return; e.preventDefault(); vaiAba(IDS[j], true); AB.children[j].focus() } });
      const mudaCel = () => { vaiAba(aba); tudo(); mede() }; cel.addEventListener('change', mudaCel); soltas.push(() => cel.removeEventListener('change', mudaCel));

      /* ---------- medidas: a placa manda. As cartelas pousam logo acima dela, e o corrimão e o Javali sobem a partir daí ---------- */
      let naFila = null;
      function mede() {
        const c = cel.matches, M = $('.jo-mesa'), r = M.getBoundingClientRect(); if (!r.width) return; const zz = c ? r.width / M.offsetWidth : 1, men = c ? 0 : 84, borda = c ? innerWidth : $('.jo-abas').getBoundingClientRect().left - 40, area = borda - men, mx = c ? innerWidth / 2 : men + area / 2;
        const tp = $('#joTop').getBoundingClientRect(), plR = $('#joPl').getBoundingClientRect(), pl = plR.top - (new DOMMatrix(getComputedStyle($('#joPl')).transform).m42 || 0), estreita = !c && area < 480, topo = c ? (tp.height ? tp.bottom : r.top) + 4 : estreita && innerHeight > innerWidth ? tp.bottom + 6 : 64, vao = Math.max(90, pl - topo), F = $('#joFala'); el.classList.toggle('baixa', !c && vao < 230); const falada = !!F.offsetWidth;
        const u = c ? Math.max(.48, Math.min(1.45, vao / 304, area / 330)) : Math.max(.5, Math.min(1.35, vao / 595, area / (estreita ? 330 : 760))), k = c ? Math.max(.8, Math.min(1.3, vao / 304, area / 390)) : Math.max(.53, Math.min(1.35, vao / 595, area / (estreita ? 570 : 800)));
        const H = (c ? 116 : 198) * k, h = (c ? 97 : 158) * k, sl = c ? Math.min(area / 4.26, 91.5 * k * 1.12) : Math.min(area / 4.1, 172 * k), pe = pl - (c ? 11 : 24 * Math.min(1, k)), dv = c && innerWidth < 400 && u < .85 ? 78 : 58, t = pl - Math.max((c ? 182 : estreita ? innerHeight > innerWidth ? 272 : 290 : 347) * u, H + (c ? 24 : 60) * u);
        geo(C, { cx: mx, t, u, desvia: c && falada ? dv * u : 0 }); C.style.setProperty('--mc', sl * 2000 / 172 + 'px'); C.style.setProperty('--mk', pe - (c ? 11 : 20) * k + 'px');
        const O = $('#joOb'), o = O.getBoundingClientRect(); O.style.setProperty('--H', H / zz + 'px'); O.style.setProperty('--h', h / zz + 'px'); O.style.setProperty('--q', (h / H).toFixed(4)); O.style.setProperty('--ph', (c ? 33 : 42) * Math.max(c ? .94 : .8, Math.min(k, 1.25)) / zz + 'px'); O.style.setProperty('--fs', Math.min(estreita ? sl * .156 : 99, (c ? 13.4 : 17) * Math.max(c ? .94 : .78, Math.min(k, 1.25))) / zz + 'px');
        ORDEM.forEach((g, i) => { const b = $(`.jo-o[data-g="${g}"]`), on = g === sel, x = mx + (i - 2) * sl, y = pe; b.classList.toggle('centro', on); b.setAttribute('aria-pressed', on); Object.assign(b.style, { left: (x - o.left) / zz + 'px', top: (y - H - o.top) / zz + 'px', width: sl / zz + 'px', height: H / zz + 'px' }) });
        /* o balão sai da boca dele */
        $('#joBi').style.display = 'none'; if (falada) { F.style.left = c ? '' : '0px'; F.style.maxWidth = c || estreita && innerHeight > innerWidth ? '' : Math.max(area < 620 ? 180 : 262, Math.min(310, borda - (area < 620 ? 18 : 26) - mx - 224 * u)) + 'px'; const alto = estreita, Bi = $('#joBi'), boca = { x: mx - (c ? dv * u : 0) + (c ? 18 : 34) * u, y: t - (c ? 88 : 172) * u }, fy = c ? topo + 5 : alto ? topo + 2 : Math.max(74, t - 216 * u); if (!c) F.style.left = (alto ? 14 : Math.max(r.left + 14, Math.min(borda - F.offsetWidth - (area < 620 ? 18 : 30), boca.x + 190 * u)) - r.left) + 'px'; F.style.top = (fy - r.top) / zz + 'px'; const f = F.getBoundingClientRect(), bw = Math.max(14, Math.min(c ? 26 : 32, (f.left - boca.x) * .8)), bh = c ? 20 : 30, by = Math.min(f.height - bh * .6 - 8, c ? 26 : 46); if (alto) { const x = boca.x - 26 * u; Bi.style.display = ''; Object.assign(Bi.style, { left: (x - r.left) / zz + 'px', top: (f.bottom - 1 - r.top) / zz + 'px', width: '26px', height: '20px' }); Bi.setAttribute('viewBox', '0 0 26 20'); Bi.firstChild.setAttribute('d', 'M4 -1Q9 10 13 20Q15 8 24 -1'); ; } else {
          Bi.style.display = f.left < boca.x ? 'none' : ''; Object.assign(Bi.style, { left: (f.left - bw + 1 - r.left) / zz + 'px', top: (f.top + by - r.top) / zz + 'px', width: bw / zz + 'px', height: bh / zz + 'px' }); Bi.setAttribute('viewBox', `0 0 ${bw} ${bh}`); Bi.firstChild.setAttribute('d', `M${bw + 1} 0Q${bw * .5} ${bh * .42} 0 ${bh}Q${bw * .6} ${bh * .72} ${bw + 1} ${c ? 15 : 24}`) } }
        olhos(); naFila && naFila(); apr && apr.poe && apr.poe();
      }
      /* os olhos no fundo da sala: cada par que ficaria cortado pela borda ou por trás de uma janela se apaga (centro x, centro y, em % da sala) */
      const OLHOS = { pc: [[2.96, 51.6], [32.5, 51.6], [70.8, 61.8], [76, 69.2], [93.3, 61.8], [14.1, 67.5, 5.8, 23, 1], [21.4, 67.5, 5.8, 23, 1]], cel: [[10.1, 28.4], [86.6, 66.4]] };
      function olhos() {
        const c = cel.matches, s = $('.cn-sala'), L = parseFloat(C.style.getPropertyValue('--sl')), T = parseFloat(C.style.getPropertyValue('--st')), w = parseFloat(C.style.getPropertyValue('--sw')), h = parseFloat(C.style.getPropertyValue('--sh')), LW = c ? 10 : 3.4, LH = c ? 6.4 : 7.6, g = c ? 16 : 40, cx = q => [...el.querySelectorAll(q)].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()), J = cx(c ? '.pg-abas,.jo-top' : '.jo-pn,.jo-abas,.jo-top'), F = cx('.jo-fala'), bate = (x, y, R, lw, lh) => R.some(r => x + w * lw / 200 + g > r.left && x - w * lw / 200 - g < r.right && y + h * lh / 200 + g > r.top && y - h * lh / 200 - g < r.bottom);
        s.innerHTML = (c ? [0] : [-1, 0, 1]).flatMap(k => OLHOS[c ? 'cel' : 'pc'].map(([ox, oy, lw = LW, lh = LH, vela]) => { const px = k ? k * 100 + 100 - ox : ox, x = L + w * px / 100, y = T + h * oy / 100, corta = x - w * lw / 200 < (c || vela ? 4 : 92) || x + w * lw / 200 > innerWidth - 4, fixo = corta || !vela && bate(x, y, J, lw, lh); return x + w * lw / 200 < 0 || x - w * lw / 200 > innerWidth || !fixo && (vela || !bate(x, y, F, lw, lh)) ? '' : `<i class="cn-olhos${fixo ? '' : ' f'}" style="left:${px - lw / 2}%;top:${oy - lh / 2}%;width:${lw}%;height:${lh}%"></i>` })).join('');
      }
      const ro = new ResizeObserver(() => { cancelAnimationFrame(tq); tq = requestAnimationFrame(mede) }); ro.observe(el); ro.observe($('#joPl')); ro.observe($('.jo-mesa')); addEventListener('resize', mede); soltas.push(() => { ro.disconnect(); cancelAnimationFrame(tq); removeEventListener('resize', mede) });
      const cara = n => { const j = $('.cn-jav'), src = JAV(n); if (j.getAttribute('src') === src) { pedeCara++; return } const i = new Image(), meu = ++pedeCara; i.src = src; const p = () => { if (!viva || meu !== pedeCara) return; j.src = src; veste(n); j.classList.remove('troca'); void j.offsetWidth; j.classList.add('troca') }; i.decode().then(p, p) }, veste = n => { C.style.setProperty('--ex', (540 - (EIXO[n] || 540)) + ''); C.dataset.pose = n; const m = $('.cn-mao'); if (n === 'convite' && !m.getAttribute('src')) m.src = JAV(n) }; veste('sombrio');

      /* escolher um jogo: a cartela dele se levanta da mesa */
      function escolhe(g, mudo) {
        if (g === sel) { SOM.tocar('toque', .4); $('#joJo').classList.remove('chama'); void $('#joJo').offsetWidth; $('#joJo').classList.add('chama'); return }
        sel = g; placa(); mede(); if (!mudo) SOM.tocar('seleciona', .6); cara(CARA[g]);
        if (!calmo.matches && !FOTO()) { const b = $('.jo-o.centro .ctl'); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); entra($('#joPl')) }
      }
      $('#joOb').onclick = e => { const b = e.target.closest('[data-g]'); if (b) escolhe(b.dataset.g) };

      /* ---------- em cima, a placa e a faixa ---------- */
      function topo() { const p = minhaPos(); $('#joTop').innerHTML = `<div><dt>Pontos</dt><dd>${PT(D.eu.pts)}</dd></div><div><dt>Posição</dt><dd>${p ? '#' + p : '—'}</dd></div><div><dt><i>Ranking </i>zera em</dt><dd data-ate="${D.zera}">${falta(D.zera - AG())}</dd></div>` }
      function placa() {
        const g = GAMES[sel], e = doJogo(sel); $('#joPl').innerHTML = `${CD.LUZ}<div class="pl-a"><div class="pl-n"><h2>${g.name}</h2><p>${g.tagline}</p></div><dl><div class="jg"><dt>Jogadores</dt><dd>${g.players}</dd></div><div><dt>Duração</dt><dd>${sel === 'chess' ? '10 min cada' : `~${Math.round(g.durationSec / 60)} min`}</dd></div><div><dt>Melhor</dt><dd>${D.eu.melhor[sel] ? PT(D.eu.melhor[sel]) : '—'}</dd></div></dl></div>
<p class="pl-e">${e ? `<button type="button" class="co-g" data-det="${e.id}">Evento: ${quando(e.ini).replace(/^./, c => c.toLowerCase())}</button>${selo(e)}` : 'Nenhum evento esta semana'}</p>
<div class="pl-b">${bt('joRe', 'Regras')}${bt('joTu', 'Tutorial') + bt('joJo', 'Jogar', 'sim')}</div>`;
        $('#joRe').onclick = () => janela('regras', sel); $('#joTu').onclick = () => { if (jogando) return; if (largando) return aviso('Encerrando a busca…'); SOM.tocar('confirma', .7); JAVALIS[sel] ? janela('treino', sel) : comeca(sel, 'treino') }; $('#joJo').onclick = () => fila(sel, 'casual');
      }
      function faixa() {
        const e = proximo(), F = $('#joFx');
        if (D.premio) { F.innerHTML = `<div class="fx-p"><img src="${IMG('i-ranking')}" alt=""><span><small>Prêmio da semana</small><b>Ficou em #${D.premio.pos}</b></span>${bt('', 'Resgatar', 'azul', 'data-premio')}</div><button type="button" class="fx-s so" id="joSala" aria-label="Na sala"><img src="${IMG('i-falas')}" alt=""></button>`; $('#joSala').onclick = () => janela('sala'); return }
        const ao = e && status(e) === 'LIVE'; F.innerHTML = `${e ? `<button type="button" class="fx-e" data-det="${e.id}"><img src="${OBJ(e.g)}" alt=""><span><small>${ao ? 'Agora' : 'Próxima partida'}</small><b>${nomeEv(e)}</b></span><em>${ao ? (e.eu ? 'Jogar<u> agora</u>' : 'Ao vivo') : `<i data-ate="${e.ini}">${falta(e.ini - AG())}</i>`}</em></button>` : '<p class="fx-v">Nenhuma partida programada nesta semana.</p>'}<button type="button" class="fx-s" id="joSala"><img src="${IMG('i-falas')}" alt=""><span>Na sala</span></button>`; $('#joSala').onclick = () => janela('sala');
      }
      async function resgata(b) { const r = await faz({ action: 'resgatar' }, b); if (!r || !viva) return; if (!r.ok) return aviso(r.erro, 1); SOM.tocar('premio'); if (document.activeElement === document.body) (cel.matches ? $('.fx-e') : cx('mesa').firstChild)?.focus({ preventScroll: true }); aviso(`Recompensa da semana: +${r.horas}h de Tempo.`) }

      /* ---------- peças ---------- */
      const cab = (ic, t, mais) => `<h3 class="jo-h"><img src="${IMG(ic)}" alt=""><span>${t}</span>${mais ? `<button type="button" class="co-g" data-ir="${mais[1]}">${mais[0]}</button>` : ''}</h3>`;
      const cartaz = (e, det = true) => { const s = status(e), a = rotAte(e), ao = s === 'LIVE'; return `<article class="jo-ev ${s.toLowerCase()}"><div class="ev-a"><img src="${OBJ(e.g)}" alt=""><div><p class="k">${selo(e)}<span>Nº ${N3(e.n)}</span></p><h4 ${det ? '' : 'aria-level="3"'}>${nomeEv(e)}</h4><p>${e.label ? GAMES[e.g].name + ' · ' : ''}${quando(e.ini)}</p></div></div>
<dl><div><dt>${ao ? 'Agora' : a ? a[0] : 'Situação'}</dt><dd ${a ? `data-ate="${a[1]}"` : ''}>${ao ? 'Em jogo' : a ? falta(a[1] - AG()) : s === 'UPCOMING' ? 'Inscrições em breve' : ROT[s]}</dd></div><div><dt>Por vitória</dt><dd>+${e.score} pts${e.h ? `<small>+${e.h}h</small>` : ''}</dd></div><div><dt>Jogadores</dt><dd>${e.vagas}/${e.max}</dd></div></dl>${barra(e)}
<div class="ev-b">${det ? bt('', 'Detalhes', '', `data-det="${e.id}"`) : ''}${['FINISHED', 'CANCELLED', 'UPCOMING'].includes(s) ? '' : btEv(e)}</div></article>` };
      const naPropria = e => e.eu || e.duelos.some(d => d.l.some(x => x.eu));
      const nAp = n => n === 1 ? '1 aposta' : `${n} apostas`;
      const duelo = ({ d, e }, titulo = true) => { const fim = status(e) === 'FINISHED' || d.venceu, trava = d.meu || fim || naPropria(e); return `<article class="jo-du ${d.venceu ? 'fechado' : ''}">${titulo ? `<p class="k"><b>${GAMES[e.g].name}</b><span>Duelo ${d.k}</span>${d.venceu ? '<span class="jo-sl">Decidido</span>' : status(e) === 'LIVE' ? selo(e) : ''}</p>` : ''}<div class="du-l">${d.l.map((s, i) => `<button type="button" data-ap="${d.id}" data-l="${i}" ${trava ? 'aria-disabled="true"' : ''} class="${d.venceu === s.nome ? 'venceu' : ''} ${d.meu && d.meu.em === s.nome ? 'meu' : ''}" aria-label="${trava ? '' : 'Apostar em '}${s.eu ? 'você' : esc(s.nome)}, ${d.venceu ? d.venceu === s.nome ? 'venceu' : 'perdeu' : 'paga ' + ODD(s.odd)}, ${s.vit} ${s.vit === 1 ? 'vitória' : 'vitórias'}, ${s.pct}% das apostas${d.meu && d.meu.em === s.nome ? ', sua aposta' : ''}">${ini(s.nome, s.eu)}<span><b>${s.eu ? 'Você' : esc(s.nome)}</b><small>${s.vit} ${s.vit === 1 ? 'vitória' : 'vitórias'}</small></span><em>${d.venceu === s.nome ? 'Venceu' : ODD(s.odd)}</em></button>`).join(`<img src="${IMG('i-duelo')}" alt="">`)}</div>
<div class="du-b" aria-hidden="true"><i style="width:${d.l[0].pct}%"></i></div><p class="du-p" aria-hidden="true"><span>${d.l[0].pct}% · ${nAp(d.l[0].ap)}</span><span>${nAp(d.l[1].ap)} · ${d.l[1].pct}%</span></p>${d.meu ? `<p class="du-m ${d.meu.em && novo === d.id ? 'novo' : ''}">Você apostou <b>${T(d.meu.v)}</b> em ${esc(d.meu.em)} · ${d.meu.st === 'aberta' ? 'aguardando' : d.meu.st === 'ganhou' ? 'ganhou ' + T(d.meu.pago) : 'perdeu'}</p>` : naPropria(e) && !d.venceu ? `<p class="du-m">${d.l.some(x => x.eu) ? 'Você joga esta partida e não aposta nela.' : 'Você está neste evento e não aposta nele.'}</p>` : ''}</article>` };
      const RES0 = { win: 'Vitória', draw: 'Empate', loss: 'Derrota' }, RES = RES0, recentes = () => D.recentes.map(r => `<li class="jo-re ${r.r}"><b>${r.g === 'bluff' && r.r === 'draw' ? '2º lugar' : RES[r.r]}</b><span>${GAMES[r.g].name}<small>contra ${esc(r.o)}${r.treino ? ' · treino' : ''}</small></span><em>${PT(r.s)}</em></li>`), registro = () => D.registro.map(([n, t, h, pid]) => `<li class="jo-fl">${pid ? `<button type="button" class="co-g" data-pf="${pid}" aria-label="Ver perfil de ${esc(n)}">${esc(n)}</button>` : `<b class="co-g">${esc(n)}</b>`}<time>${hora(h)}</time><p>${esc(t)}</p></li>`);
      const linhaRk = (r, sub, h) => `<li class="jo-rk ${r.p.eu ? 'eu' : ''}"><b>${r.pos || '—'}</b>${ini(r.p.nome, r.p.eu)}<button type="button" data-pf="${r.p.pid}" aria-label="${r.pos ? r.pos + 'º lugar, ' : ''}${r.p.eu ? 'você' : esc(r.p.nome)}, ${PT(r.pts)} pontos. Ver perfil"><span>${r.p.eu ? 'Você' : esc(r.p.nome)}</span><small>${sub}${h && r.p.hoje[rk] ? ` · +${r.p.hoje[rk]} hoje` : ''}</small></button><em>${PT(r.pts)}</em></li>`;

      /* ---------- Mesa (computador) ---------- */
      function pMesa() {
        if (cel.matches) return cx('mesa').replaceChildren();
        const e = proximo(), ds = duelos(), b = board(), p = minhaPos(), tres = b.slice(0, 3), eu = b.find(r => r.p.eu), c = cx('mesa'), y = c.firstChild ? c.firstChild.scrollTop : 0;
        c.innerHTML = `<div class="jo-rola" tabindex="0" role="region" aria-label="Na sala">
${D.premio ? `<div class="jo-pr"><img src="${IMG('i-ranking')}" alt=""><p><b>Recompensa da semana</b>Você terminou a semana passada em <strong>#${D.premio.pos}</strong>.<u> Há uma recompensa esperando.</u></p>${bt('', 'Resgatar', 'azul', 'data-premio')}</div>` : ''}
${cab('i-agenda', e && status(e) === 'LIVE' ? 'Acontecendo agora' : 'Próxima partida', ['Agenda', 'agenda'])}${e ? cartaz(e) : '<p class="jo-vz">Nenhuma partida programada nesta semana. A mesa descansa — por enquanto.</p>'}
${cab('i-aposta', 'Confronto em destaque', ['Apostas', 'apostas'])}${ds.length ? duelo(ds[0]) + (ds.length > 1 ? `<h4 class="jo-h4">Apostas em andamento</h4><ul class="jo-an">${ds.slice(1, 4).map(({ d, e }) => `<li><button type="button" data-ap="${d.id}" data-l="-1"><span>${esc(d.l[0].eu ? 'Você' : d.l[0].nome)} <i>×</i> ${esc(d.l[1].eu ? 'Você' : d.l[1].nome)}</span><small>${GAMES[e.g].name}</small><em>${d.meu ? 'Apostado' : ODD(d.l[0].odd) + ' · ' + ODD(d.l[1].odd)}</em></button></li>`).join('')}</ul>` : '') : '<p class="jo-vz">Nenhum confronto aberto para apostas. Quando uma partida fechar as inscrições, os duelos aparecem aqui.</p>'}
${cab('i-ranking', 'Ranking da semana', ['Ver tudo', 'ranking'])}${b.length ? `<ol class="jo-l">${[...tres, ...(eu && p > 3 ? [eu] : [])].map(r => linhaRk(r, `${r.p.vit} ${r.p.vit === 1 ? 'vitória' : 'vitórias'}`)).join('')}</ol>` : '<p class="jo-vz">Ninguém pontuou nesta semana ainda.</p>'}
${cab('i-mesa', 'Suas últimas partidas')}${D.recentes.length ? `<ul class="jo-l">${recentes().slice(0, 6).join('')}</ul>` : '<p class="jo-vz">Nenhuma partida ainda.</p>'}
${cab('i-falas', 'Registro das partidas')}${D.registro.length ? `<ul class="jo-l">${registro().join('')}</ul>` : '<p class="jo-vz">Nenhuma fala nas partidas recentes.</p>'}<p class="sa-nt">O chat abre dentro de cada partida. Aqui fica o registro do que foi dito nas salas.</p></div>`; c.firstChild.scrollTop = y; const R = c.firstChild, ve = () => c.classList.toggle('mais', R.scrollHeight - R.clientHeight - R.scrollTop > 12); R.addEventListener('scroll', ve, { passive: true }); ve();
      }
      /* ---------- Agenda ---------- */
      function pAgenda() {
        const hoje = chaveDia(AG()), dias = Array.from({ length: 7 }, (_, i) => { const ms = D.sem + i * D_ + 12 * 36e5, k = chaveDia(ms); return { k, ms, ev: D.ev.filter(e => chaveDia(e.ini) === k) } }); if (!diaSel || !dias.some(d => d.k === diaSel)) diaSel = hoje; const d = dias.find(d => d.k === diaSel), c = cx('agenda'), y = c.querySelector('.pp-l') ? c.querySelector('.pp-l').scrollTop : 0; const ini = P.agenda && P.agenda.dia === diaSel ? P.agenda.p() : 0; P.agenda?.solta();
        c.innerHTML = `${cab('i-agenda', 'Semana')}<div class="jo-dias" role="group" aria-label="Dias da semana">${dias.map(x => { const at = x.ev.filter(e => status(e) !== 'CANCELLED').length; return `<button type="button" data-dia="${x.k}" aria-pressed="${x.k === diaSel}" class="${x.k === hoje ? 'hj' : ''} ${x.k < hoje ? 'foi' : ''} ${x.ev.some(e => status(e) === 'LIVE') ? 'vivo' : ''}" aria-label="${Mai(semDia(x.ms))}, dia ${fmt(x.ms, { day: 'numeric' })}${x.k === hoje ? ', hoje' : ''}, ${at ? at + (at > 1 ? ' partidas' : ' partida') : 'folga'}"><small>${semDia(x.ms).slice(0, 3)}</small><b>${fmt(x.ms, { day: 'numeric' })}</b><i>${'<s></s>'.repeat(Math.min(3, at))}</i></button>` }).join('')}</div>
<p class="jo-dt">${diaSel === hoje ? 'Hoje · ' : ''}${semDia(d.ms)}, ${fmt(d.ms, { day: 'numeric', month: 'long' })}</p>
${d.ev.length ? lista(d.ev.map(e => `<li>${cartaz(e, 'dia')}</li>`), 'jo-evs', 'Partidas do dia') : `<div class="co-vz"><b>Folga</b><p>${D.ev.length ? 'A mesa descansa neste dia.' : 'Nenhuma partida programada nesta semana.'}</p></div>`}
<div class="jo-sm"><img src="${IMG('i-ranking')}" alt=""><p>Prêmio da semana, para o 1º do ranking<b>+${PREMIOS[0][1]}h de Tempo</b></p>${bt('', 'Ver ranking', '', 'data-ir="ranking"')}</div><p class="jo-cs"><b>Javali</b> “${AGENDA}”</p>`; P.agenda = Object.assign(emPaginas(c, { rot: 'Partida', ini }), { dia: diaSel }); if (y) c.querySelector('.pp-l').scrollTop = y;
      }
      /* ---------- Ranking ---------- */
      const podio = b => `<div class="jo-pod"><ol aria-label="Pódio">${[1, 0, 2].map(i => b[i]).map((r, i) => r ? `<li class="p${r.pos}">${ini(r.p.nome, r.p.eu)}<button type="button" data-pf="${r.p.pid}" aria-label="${r.pos}º lugar, ${r.p.eu ? 'você' : esc(r.p.nome)}, ${PT(r.pts)} pontos. Ver perfil"><b>${r.p.eu ? 'Você' : esc(r.p.nome)}</b><span>${PT(r.pts)}</span></button></li>` : `<li class="p${[2, 1, 3][i]} vz"></li>`).join('')}</ol><img src="${IMG('podio')}" alt=""><i aria-hidden="true">2</i><i aria-hidden="true">1</i><i aria-hidden="true">3</i></div>`;
      function pRank() {
        const c = cx('ranking'), y = c.querySelector('.pp-l') ? c.querySelector('.pp-l').scrollTop : 0, geral = rk === 'geral', b = geral ? board() : boardDe(rk), eu = b.find(r => r.p.eu), pts = geral ? 0 : D.eu.pg[rk], n = patente(pts), px = PATENTES[n + 1], mx = geral ? 0 : Math.max(D.eu.semanaMax[rk], pts), iniRk = P.ranking ? P.ranking.p() : 0; P.ranking?.solta();
        const soLista = cel.matches ? !geral || innerHeight < 731 : innerHeight < 761, itens = b.slice(soLista ? 0 : 3, 10).filter(r => !(geral && r.p.eu)).map(r => linhaRk(r, geral ? `${r.p.vit} ${r.p.vit === 1 ? 'vitória' : 'vitórias'} · ${PATENTES[patente(r.pts)].name}` : PATENTES[patente(r.pts)].name, !geral)); const presa = geral; if (eu && eu.pos > 10 && !presa) itens.push(linhaRk(eu, geral ? `${eu.p.vit} ${eu.p.vit === 1 ? 'vitória' : 'vitórias'}` : PATENTES[n].name, !geral)); if (!eu && geral && !presa) itens.push(linhaRk({ p: D.eu, pos: 0, pts: D.eu.pts }, D.eu.pts ? 'Fora do ranking' : 'Sem pontos ainda'));
        c.innerHTML = `<div class="jo-js" role="group" aria-label="Ranking por jogo"><button type="button" data-rk="geral" aria-pressed="${geral}"><img src="${IMG('i-ranking')}" alt=""><span>Geral</span></button>${ORDEM.map(g => `<button type="button" data-rk="${g}" aria-pressed="${rk === g}"><img src="${OBJ(g)}" alt=""><span>${GAMES[g].name}</span></button>`).join('')}</div>
${geral ? '' : `<section class="jo-pt" aria-label="Sua patente"><img src="${IMG('pat-' + n)}" alt=""><div><h3>${PATENTES[n].name}</h3><p>${PT(pts)} pontos${eu ? ` · #${eu.pos}` : ''}</p><span class="jo-vg" role="progressbar" aria-label="Progresso da patente" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${px ? Math.round((pts - PATENTES[n].min) / (px.min - PATENTES[n].min) * 100) : 100}"><i style="width:${px ? Math.round((pts - PATENTES[n].min) / (px.min - PATENTES[n].min) * 100) : 100}%"></i></span><p>${px ? `Faltam ${PT(px.min - pts)} para ${px.name}` : 'Patente máxima'}</p><p>Maior título: <b>${mx ? PATENTES[patente(mx)].name : '—'}</b></p></div></section>`}
${b.length ? (soLista ? '' : podio(b)) + lista(itens, 'jo-l', 'Ranking') + (presa && !(eu && eu.pos < 4 && !soLista) ? `<ol class="jo-l jo-eu" aria-label="Você no ranking">${linhaRk(eu || { p: D.eu, pos: 0, pts: D.eu.pts }, eu ? `${eu.p.vit} ${eu.p.vit === 1 ? 'vitória' : 'vitórias'}` : D.eu.pts ? 'Fora do ranking' : 'Sem pontos ainda')}</ol>` : '') : `<div class="co-vz"><b>Mesa vazia</b><p>${geral ? 'Ninguém pontuou nesta semana ainda.' : `Ninguém pontuou em ${GAMES[rk].name} nesta semana. A mesa está esperando.`}</p></div>`}
<div class="jo-rp"><p>${D.eu.part >= D.minimo ? 'Você já concorre aos prêmios.' : 'Partidas para os prêmios'}&ensp;<wbr><u><span aria-hidden="true">${Array.from({ length: D.minimo }, (_, i) => `<i class="${i < D.eu.part ? 'on' : ''}"></i>`).join('')}</span><b>${Math.min(D.eu.part, D.minimo)}/${D.minimo}</b></u></p>${bt('', geral ? 'Prêmios' : 'Patentes', '', `data-jn="${geral ? 'premios' : 'patentes'}"`)}</div>`;
        P.ranking = Object.assign(emPaginas(c, { ini: P.rkDe === rk ? iniRk : 0 }), {}); P.rkDe = rk; if (y && c.querySelector('.pp-l')) c.querySelector('.pp-l').scrollTop = y;
      }
      /* ---------- Apostas ---------- */
      function pApostas() {
        const c = cx('apostas'), y = c.querySelector('.pp-l') ? c.querySelector('.pp-l').scrollTop : 0, ds = duelos(), dec = decididos(), fech = D.ev.filter(e => status(e) === 'FINISHED' && !dec.some(x => x.e === e)), n = D.bilhetes.filter(b => b.st === 'aberta').length, iniAp = P.apostas ? P.apostas.p() : 0; P.apostas?.solta();
        c.innerHTML = `${cab('i-aposta', 'Livro de apostas')}<div class="sa-tg" role="group" aria-label="O que mostrar"><button type="button" data-ma="duelos" aria-pressed="${modoAp === 'duelos'}">Confrontos</button><button type="button" data-ma="bilhetes" aria-pressed="${modoAp === 'bilhetes'}">Seus bilhetes${n ? ` <i>${n}</i>` : ''}</button></div>
${modoAp === 'duelos' ? (ds.length || dec.length || fech.length ? lista([...(ds.length ? ds.map(x => `<li>${duelo(x)}</li>`) : ['<li class="jo-vz">Nenhum confronto aberto para apostas agora. Volte quando uma partida fechar as inscrições.</li>']), ...dec.map(x => `<li>${duelo(x)}</li>`), ...(fech.length ? [`<li class="jo-lf"><h4 class="jo-h4">Livros fechados</h4>${fech.map(e => `<p><img src="${OBJ(e.g)}" alt="">${nomeEv(e)}<span>Nº ${N3(e.n)}</span></p>`).join('')}</li>`] : [])], 'jo-dus', 'Confrontos') : `<div class="co-vz"><b>Livro fechado</b><p>Nenhum confronto aberto para apostas agora. Volte quando uma partida fechar as inscrições.</p></div>`)
            : D.bilhetes.length ? lista(D.bilhetes.map(b => `<li class="jo-bi ${b.st} ${b.id === novoB ? 'novo' : ''}"><img src="${IMG('bilhete')}" alt=""><div><small>${b.rot}</small><b>${esc(b.em)}</b></div><p><small>${T(b.v)}</small><b>${b.st === 'ganhou' ? '+' + T(b.pago) : b.st === 'perdeu' ? 'Perdeu' : b.st === 'voltou' ? 'Devolvida' : 'Aberta'}</b></p></li>`), 'jo-bis', 'Seus bilhetes') : '<div class="co-vz"><b>Sem bilhetes</b><p>Nenhum bilhete ainda. A casa está de olho.</p></div>'}
<p class="sa-nt">Ganhou, o prêmio volta multiplicado. Perdeu, o valor some do seu pulso. Guarde sempre ${T(APOSTA.reserva)}.</p>`; P.apostas = emPaginas(c, { ini: P.apDe === modoAp ? iniAp : 0 }); P.apDe = modoAp; if (y && c.querySelector('.pp-l')) c.querySelector('.pp-l').scrollTop = y; if (modoAp === 'bilhetes') novoB = null;
      }
      const tudo = () => { assina = D.ev.map(e => status(e)).join(); topo(); placa(); faixa(); pMesa(); pAgenda(); pRank(); pApostas(); el.classList.toggle('critico', EST.tempoMin <= CRITICO); mede() };
      const comFoco = f => { const a = document.activeElement, dentro = el.contains(a), k = dentro ? CD.chave(a) : ''; f(); if (!dentro || (document.activeElement && document.activeElement !== document.body)) return; const n = k && $(k); (n && n.offsetParent ? n : $('h1'))?.focus({ preventScroll: true }) };
      const naTroca = f => { f(); PG.encaixa && requestAnimationFrame(PG.encaixa) };

      /* cliques das listas, num lugar só */
      el.addEventListener('click', ev => {
        const b = ev.target.closest('button'); if (!b) return; const d = b.dataset, barrado = b.getAttribute('aria-disabled') === 'true';
        if (d.det) janela('evento', d.det); else if (d.ir) { if (d.ir === 'ranking' && rk !== 'geral') { rk = 'geral'; pRank() } irPara(d.ir) } else if ('premio' in d) resgata(b); else if (d.pf) SIS.perfil(cru(d.pf)); else if (d.jn) janela(d.jn);
        else if (d.ev) fazEv(D.ev.find(e => e.id === d.id), d.ev, b);
        else if (d.dia) { diaSel = d.dia; SOM.tocar('toque', .5); naTroca(pAgenda); cx('agenda').querySelector(`[data-dia="${diaSel}"]`).focus({ preventScroll: true }) }
        else if (d.rk) { rk = d.rk; SOM.tocar('toque', .5); naTroca(pRank); cx('ranking').querySelector(`[data-rk="${rk}"]`).focus({ preventScroll: true }) }
        else if (d.ma) { modoAp = d.ma; SOM.tocar('toque', .5); naTroca(pApostas); cx('apostas').querySelector(`[data-ma="${modoAp}"]`).focus({ preventScroll: true }) }
        else if (d.ap) { const x = acha(d.ap); if (barrado || x.d.meu || naPropria(x.e)) { SOM.tocar('erro', .4); aviso(x.d.meu ? 'Você já apostou nesse confronto.' : naPropria(x.e) ? 'Participantes não podem apostar na própria partida.' : 'Esse confronto já terminou.'); return } janela('aposta', { id: d.ap, l: +d.l }) }
      });
      async function fazEv(e, a, b) {
        if (a === 'inscreve') {
          if (status(e) !== 'REGISTRATION') return aviso('As inscrições não estão abertas.'); const r = await faz({ action: 'inscrever', id: e.id }, b); if (!r || !viva) return; if (!r.ok) return aviso(r.erro, 1);
          SOM.tocar('confirma'); aviso(`Inscrição feita: ${nomeEv(e)}, ${quando(e.ini).toLowerCase()}.`); return true
        }
        if (a === 'joga') return fila(e.g, 'evento', e.id); if (a === 'aposta') { modoAp = 'duelos'; P.apDe = ''; pApostas(); return irPara('apostas') }
        SOM.tocar('erro', .4); aviso(e.eu ? status(e) === 'LIVE' ? 'Seu confronto já foi decidido.' : 'Você já está na lista.' : 'A lista já está cheia.');
      }

      /* ================= janelas ================= */
      const TIT = { regras: 'Regras', evento: 'Partida', perfil: 'Perfil', premios: 'Prêmios da semana', patentes: 'Patentes', aposta: 'Apostar Tempo', sala: 'Na sala', treino: 'Treino' };
      function janela(id, arg) {
        let s = null; const limpa = () => { s && s(); s = null }, S = CD.sobre({ cls: 'co-veu sa-veu jo-veu', rotulo: TIT[id], html: `<section class="co-jn sis-janela j-${id}">${CD.LUZ}${CD.cab(id === 'patentes' ? `Patentes · ${GAMES[rk] ? GAMES[rk].name : ''}` : TIT[id])}<button type="button" class="co-x" aria-label="Fechar">×</button><div class="corpo co-pl"></div></section>`, aoFechar: () => { limpa(); if (S0 === S) S0 = null } });
        S0 = S; Object.assign(S, { id, arg, limpa }); S.J.querySelector('.co-x').onclick = S.fecha; const B = S.J.querySelector('.co-pl'); s = JN[id](B, arg, S) || null;
        B.addEventListener('click', e => { const p = e.target.closest('[data-pf]'); if (p) SIS.perfil(cru(p.dataset.pf)) }); return S;
      }
      /* os três Javalis do treino (aprovados pelo dono em 31/12): a força de cada um está em lib/devo/arcade/server.ts */
      const JAVALIS = { 'ink-run': 1, 'hot-bomb': 1 }, NIVEL = [['Sonolento', 'sono', ['Erra bastante.', 'Bom para aprender.']], ['Desperto', 'desperto', ['Joga sério', 'e erra pouco.']], ['Faminto', 'faminto', ['Quase não erra.', 'Boa sorte.']]];
      const JN = {
        treino(B, g, S) {
          const v = D.eu.javalis[g]; B.innerHTML = `<h2 class="jv-t">Contra qual Javali?</h2><div class="jv-l">${NIVEL.map(([n, c, t], i) => `<button type="button" class="jv n${i}" data-nv="${i}"><span class="jv-q"><picture><source media="(max-height:560px) and (orientation:landscape)" srcset="${IMG('jv-' + c + '-d')}"><source media="(max-width:760px) and (orientation:portrait)" srcset="${IMG('jv-' + c + '-m')}"><img src="${IMG('jv-' + c)}" alt=""></picture></span><span class="jv-p"><b>${n}</b><span>${t.join(' <br>')}</span><em class="${v[i] ? 'ok' : ''}">${v[i] ? `Vencido ${v[i] === 1 ? '1 vez' : PT(v[i]) + ' vezes'}` : 'Ainda não vencido'}</em></span></button>`).join('')}</div><p class="jv-f">Treino: sem custo, sem ranking, sem Tempo.</p>`;
          B.querySelectorAll('[data-nv]').forEach(b => b.onclick = () => { if (jogando) return; S.fecha(); SOM.tocar('confirma', .7); comeca(g, 'treino', null, null, +b.dataset.nv) });
        },
        regras(B, g) { const G = GAMES[g]; B.innerHTML = `<div class="jo-rg"><img src="${OBJ(g)}" alt=""><div><h3>${G.name}</h3><p class="co-p">${G.description}</p></div></div><h4 class="jo-h4" aria-level="3">Como se joga</h4><ul class="jo-ul">${G.rules.map(r => `<li>${r}</li>`).join('')}</ul><h4 class="jo-h4" aria-level="3">Pontuação</h4><ul class="jo-ul pts">${G.scoring.map(r => `<li>${r}</li>`).join('')}</ul>` },
        evento(B, id, S) {
          let lista = null, falhou = false, vi = '';
          const pinta = () => {
            const e = D.ev.find(x => x.id === id); if (!e) return S.fecha();
            B.innerHTML = `${cartaz(e, false)}<h4 class="jo-h4" aria-level="3">Regras</h4>${e.regras ? `<p class="co-p">${e.regras}</p>` : ''}<ul class="jo-ul">${GAMES[e.g].rules.map(r => `<li>${r}</li>`).join('')}</ul><h4 class="jo-h4" aria-level="3">Participantes</h4>${lista ? lista.length ? `<ul class="jo-par">${lista.map(p => `<li>${ini(p.name, p.isMe)}${p.pid ? `<button type="button" class="co-g" data-pf="${p.pid}" aria-label="Ver perfil de ${esc(p.name)}">${p.isMe ? 'Você' : esc(p.name)}</button>` : `<span>${esc(p.name)}</span>`}<small class="${p.state.split(' ')[0]}">${p.state}</small></li>`).join('')}</ul>` : '<p class="co-p">Ninguém ainda.</p>' : `<p class="co-p" role="status">${falhou ? 'A lista não chegou.' : 'Lendo a lista…'}</p>${falhou ? bt('evT', 'Tentar de novo') : ''}`}`; { const t = B.querySelector('#evT'); if (t) t.onclick = () => { falhou = false; mostra(); le() } }
            B.querySelectorAll('[data-ev]').forEach(b => b.onclick = async () => { const a = b.dataset.ev; if (a === 'inscreve') { const ok = await fazEv(e, a, b); if (S.viva()) { S.repinta(); if (ok) S.J.querySelector('.co-x').focus({ preventScroll: true }) } } else if (a === 'nada') fazEv(e, a); else { S.fecha(); fazEv(e, a) } });
          };
          const le = async () => { const r = await PONTE.jogos({ action: 'evento', id }); if (!S.viva()) return; falhou = !r.ok; if (r.ok) lista = r.d.entries; mostra(); if (falhou) diz('A lista não chegou.') }, mostra = () => { const y = B.scrollTop, a = document.activeElement, k = B.contains(a) && (a.dataset.pf ? `[data-pf="${a.dataset.pf}"]` : a.dataset.ev ? '[data-ev]' : ''); pinta(); B.scrollTop = y; if (k) B.querySelector(k)?.focus({ preventScroll: true }); if (S.viva() && document.activeElement === document.body) S.J.querySelector('.co-x').focus({ preventScroll: true }) };
          S.repinta = () => { const e = D.ev.find(x => x.id === id), n = e && [status(e), e.vagas, e.eu, e.duelos.map(d => d.venceu)].join(); mostra(); if (n !== vi) { vi = n; le() } }; S.repinta();
        },
        premios(B) { B.innerHTML = `<p class="co-p">No fim da semana, os melhores do ranking geral recebem Tempo. O ranking zera toda segunda. Resgate a recompensa na semana seguinte, ou ela se perde.</p>${conta(PREMIOS.map(([a, h]) => [a, `+${h}h de Tempo`]))}<h4 class="jo-h4" aria-level="3">Para concorrer</h4><p class="co-p">Mínimo de ${D.minimo} partidas online na semana. Você: ${D.eu.part} de ${D.minimo}.</p><h4 class="jo-h4" aria-level="3">Pontos</h4><p class="co-p">${REGRA.casual} ${REGRA.evento}</p>` },
        patentes(B) { const n = patente(D.eu.pg[rk] || 0); B.innerHTML = `<ol class="jo-pts">${PATENTES.map((p, i) => `<li class="${i < n ? 'foi' : i === n ? 'on' : ''}" ${i === n ? 'aria-current="step"' : ''}><img src="${IMG('pat-' + i)}" alt=""><b>${p.name}</b><small>${i ? PT(p.min) + ' pontos' : 'Início'}</small></li>`).join('')}</ol><p class="co-p">Título permanente: a patente zera toda semana, mas o maior título alcançado fica no seu perfil.</p>` },
        sala(B, _, S) { let m = 'rec', p = null; const pinta = () => { p && p.solta(); B.innerHTML = `<div class="sa-tg" role="group" aria-label="O que mostrar"><button type="button" data-m="rec" aria-pressed="${m === 'rec'}">Suas partidas</button><button type="button" data-m="reg" aria-pressed="${m === 'reg'}">Registro</button></div>${m === 'rec' ? D.recentes.length ? lista(recentes(), 'jo-l', 'Suas últimas partidas') : vazio('Mesa limpa', 'Nenhuma partida ainda.') : D.registro.length ? lista(registro(), 'jo-l', 'Registro das partidas') : vazio('Silêncio', 'Nenhuma fala nas partidas recentes.')}<p class="sa-nt">${m === 'reg' ? 'O chat abre dentro de cada partida. Aqui fica o registro do que foi dito nas salas.' : ''}</p>${bt('saJ', 'Ouvir o Javali')}`; B.querySelector('#saJ').onclick = () => { S.fecha(); SOM.tocar('toque', .6); javali() }; p = emPaginas(B); B.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = b.dataset.m; SOM.tocar('toque', .5); pinta(); B.querySelector(`[data-m="${m}"]`).focus({ preventScroll: true }) }) }; pinta(); return () => p && p.solta() },
        aposta(B, x, S) {
          let { d, e } = acha(x.id), l = x.l, indo = false, v = APOSTA.valores.filter(v => v <= 15 && EST.tempoMin - v >= APOSTA.reserva).pop() || 5; const pode = v => EST.tempoMin - v >= APOSTA.reserva;
          B.innerHTML = `<p class="co-p">${tx('Escolha o lado e quanto do seu relógio está dispost{o|a} a arriscar.')}</p><div class="ap-c"></div><p class="co-er" role="status"></p><p class="sa-nt ap-av">O Tempo apostado sai do seu pulso na hora.</p><div class="co-bts">${bt('apN', 'Cancelar')}${bt('apS', 'Apostar', 'sim')}</div>`; const X = B.querySelector('.ap-c'), Er = B.querySelector('.co-er'), Ok = B.querySelector('#apS'), er = t => { Er.textContent = ''; setTimeout(() => { if (Er.isConnected) Er.textContent = t }, 40) }, RESERVA = `Você precisa manter ao menos ${T(APOSTA.reserva)} no relógio.`, vale = () => ['LOCKED', 'LIVE'].includes(status(e)) && !d.venceu && !d.meu, FECHOU = () => d.meu ? 'Você já apostou nesse confronto.' : 'As apostas não estão abertas para essa partida.';
          const pinta = f => {
            const s = d.l[l], tot = s ? Math.floor(v * s.odd) : 0; X.innerHTML = `<div class="ap-l" role="radiogroup" aria-label="Lado">${d.l.map((s, i) => `<button type="button" role="radio" aria-checked="${i === l}" tabindex="${i === Math.max(0, l) ? 0 : -1}" data-s="${i}">${ini(s.nome)}<b>${esc(s.nome)}</b><em>${ODD(s.odd)}</em></button>`).join('')}</div><h4 class="jo-h4" aria-level="3">Quanto do seu Tempo</h4><div class="ap-v" role="radiogroup" aria-label="Valor">${APOSTA.valores.map(n => `<button type="button" role="radio" aria-checked="${n === v}" tabindex="${n === v ? 0 : -1}" data-v="${n}" ${pode(n) ? '' : 'aria-disabled="true"'}>${T(n)}</button>`).join('')}</div>
${conta([['Seu Tempo agora', T(EST.tempoMin)], ['Depois da aposta', T(Math.max(0, EST.tempoMin - v)), pode(v) ? '' : 'ruim'], [s ? `Se ${esc(s.nome)} vencer, voltam` : 'Se vencer, voltam', s ? `${T(tot)}<small>lucro de ${T(tot - v)}</small>` : '—', 'bom'], ['Se perder', '−' + T(v), 'ruim']])}`; Ok.querySelector('span').textContent = 'Apostar ' + T(v); Ok.setAttribute('aria-disabled', !(pode(v) && s)); if (!f || pode(v)) Er.textContent = pode(v) ? '' : RESERVA;
            const erra = () => { SOM.tocar('erro', .5); er(RESERVA) };
            const L = (sel, at, vai) => { const bs = [...X.querySelectorAll(sel)]; bs.forEach((b, i) => { b.onclick = () => vai(+b.dataset[at], b); b.onkeydown = ev => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!k) return; ev.preventDefault(); const ok = bs.filter(b => b.getAttribute('aria-disabled') !== 'true'), n = ok[(ok.indexOf(b) + k + ok.length) % ok.length]; if (n) vai(+n.dataset[at], n) } }) };
            L('[data-s]', 's', n => { l = n; SOM.tocar('toque', .5); pinta(`[data-s="${n}"]`) }); L('[data-v]', 'v', (n, b) => { if (b.getAttribute('aria-disabled') === 'true') return erra(); v = n; SOM.tocar('toque', .5); pinta(`[data-v="${n}"]`) }); B.querySelector('#apN').onclick = S.fecha;
            B.querySelector('#apS').onclick = async () => {
              if (!S.viva() || indo) return; if (!pode(v)) return erra(); if (!d.l[l]) { SOM.tocar('erro', .5); return er('Escolha um lado primeiro.') } if (!vale()) { SOM.tocar('erro', .5); return er(FECHOU()) }
              const s = d.l[l], val = v; indo = true; const r = await faz({ action: 'apostar', duelo: d.id, em: cru(s.nome), minutos: val, odd: s.odd }, Ok); indo = false; if (!r || !viva) return;
              if (!r.ok) { if (S.viva()) { S.repinta(true); er(r.erro) } else aviso(r.erro, 1); return }
              novo = d.id; novoB = D.bilhetes[0]?.id; if (S.viva()) S.fecha(); comFoco(() => { pApostas(); pMesa() }); novo = null; SOM.tocar('confirma'); aviso(`Aposta feita: ${T(val)} em ${esc(s.nome)}, paga ${ODD(r.odd)}.`);
            };
            if (f) B.querySelector(f)?.focus({ preventScroll: true });
          }; pinta();
          /* a cotação anda enquanto a janela está aberta: a lida vai junto e o servidor recusa, sem cobrar, se ela tiver piorado */
          S.repinta = sem => { if (indo) return; const n = acha(x.id); if (!n) return S.fecha(); const antes = d.l.map(s => s.odd).join(); ({ d, e } = n); const a = document.activeElement, k = X.contains(a) ? a.dataset.s !== undefined ? `[data-s="${a.dataset.s}"]` : `[data-v="${a.dataset.v}"]` : ''; pinta(); if (k) X.querySelector(k)?.focus({ preventScroll: true }); if (!sem) !vale() ? er(FECHOU()) : antes !== d.l.map(s => s.odd).join() && (er('A cotação mudou.'), indo = true, setTimeout(() => { indo = false }, 500)) };
          (X.querySelector('[data-s][aria-checked="true"]') || X.querySelector('[data-s]')).focus({ preventScroll: true });
        },
      };
      /* ================= a fila: quem pareia é o servidor ================= */
      const focaMesa = () => setTimeout(() => { if (viva && !S0 && (document.activeElement === document.body || !document.activeElement)) $('#joJo')?.focus({ preventScroll: true }) }, 40);
      /* numa janela ao lado, jogar abre a Sala na tela principal e a fila começa lá */
      const naPrincipal = (f, ...a) => { if (!SIS.naJanela) return false; SIS.principal('jogos', { f, a }); return true };
      let largando = null;
      const larga = todo => largando = PONTE.jogos({ action: 'largar', todo }).finally(() => largando = null);
      function fila(g, modo, ev) {
        if (naPrincipal('fila', g, modo, ev)) return;
        if (S0 || jogando) return; const t0 = Date.now(), mesa3 = g === 'bluff' && modo !== 'evento', T1 = modo === 'evento' ? 'Aguardando seu adversário' : mesa3 ? 'Esperando mais jogadores' : 'Procurando oponente', X1 = modo === 'evento' ? 'A partida começa assim que o outro jogador da chave entrar.' : mesa3 ? 'A mesa abre com três jogadores.' : 'Você será pareado com outro jogador real que estiver na fila.', pag = cel.matches ? [...el.querySelectorAll('.pg-abas button')].findIndex(b => b.getAttribute('aria-selected') === 'true') : -1; let tm = 0, t1 = 0, t2 = 0, achado = null, some = false, entrou = false;
        PONTE.jogos({ action: 'preparar', jogo: g }); SOM.tocar('confirma', .7); if (pag > 0) PG.vai(0, false); if (g !== sel) comFoco(() => escolhe(g, true)); mede(); el.classList.add('apaga'); cara('trama');
        const vai = () => { if (entrou) return; entrou = true; clearTimeout(t2); const de = $('.jo-o.centro .ctl').getBoundingClientRect(); if (S.viva()) { SOM.cala(40); S.fecha(); SOM.cala(0) } comeca(achado.jogo && GAMES[achado.jogo] ? achado.jogo : g, achado.modo || modo, achado.op, de) };
        /* cancelou, mas o servidor já tinha pareado: a partida vale, então o que estiver aberto dá lugar a ela */
        const mesmaHora = r => { aviso('Seu oponente chegou na mesma hora.'); if (S0) S0.fecha(); if (apr) apr.fecha(); achado = r; vai() };
        const volta = () => { cara('entediado'); if (pag > 0) PG.vai(pag, false) };
        const S = S0 = CD.sobre({ cls: 'jo-veu jo-fila', trava: true, rotulo: T1, foco: '#fiC', aoFechar: () => {
          S.limpa(); S0 = null; naFila = null; el.classList.remove('apaga', 'achou-luz'); if (achado) return vai(); if (some || !viva) return volta();
          volta(); if (modo === 'evento') aviso('Você saiu da espera. O confronto continua aberto até o fim do evento.'); else diz('Busca cancelada.'); larga().then(r => { if (viva && r.st === 'active') mesmaHora(r) }) },
          html: `<i class="fi-v" aria-hidden="true"></i><i class="fi-v a" aria-hidden="true"></i><i class="fi-h" aria-hidden="true"></i><div class="fi"><div class="fi-o"><img src="${CARTA(g)}" alt=""></div><p class="fi-g">${GAMES[g].name}</p><h2 id="fiT">${T1}</h2><b class="fi-r" id="fiR" role="timer">00:00</b><p class="fi-x" id="fiX">${X1}</p>${bt('fiC', 'Cancelar')}<span class="so-leitor" role="status" id="fiS"></span></div>` });
        /* a cartela fica onde está, no feltro; o véu abre em volta dela */
        const poe = naFila = () => { const o = $('.jo-o.centro .ctl'); if (!o || !S.J.isConnected) return; const O = $('.jo-o.centro').getBoundingClientRect(), z = O.width / $('.jo-o.centro').offsetWidth || 1, h = o.offsetHeight * z, sobe = cel.matches ? 0 : Math.min(26, innerHeight * .028), M = new DOMMatrix(getComputedStyle($('.jo-o.centro')).transform), jaSubiu = M.m42 || 0, meu = O.left + O.width / 2 - (M.m41 || 0), meio = parseFloat(C.style.getPropertyValue('--ml')) + parseFloat(C.style.getPropertyValue('--mw')) / 2 + (cel.matches ? innerWidth / 2 - parseFloat(C.style.getPropertyValue('--ml')) - parseFloat(C.style.getPropertyValue('--mw')) / 2 : 0); el.style.setProperty('--fsobe', -sobe + 'px'); el.style.setProperty('--fvai', meio - meu + 'px'); Object.entries({ fx: meio, fy: O.bottom - jaSubiu - sobe, fh: h, fw: o.offsetWidth * z }).forEach(([k, v]) => S.v.style.setProperty('--' + k, v.toFixed(1) + 'px')) }; poe();
        const Q = x => S.J.querySelector(x); S.limpa = () => { clearInterval(tm); clearTimeout(t1); clearTimeout(t2) }; Q('#fiC').onclick = S.fecha; S.J._esc = () => { if (!achado) S.fecha() }; tm = setInterval(() => { const r = Q('#fiR'); if (r) r.textContent = relogio(Math.floor((Date.now() - t0) / 1e3)) }, 500);
        const sai = (t, som) => { some = true; S.fecha(); if (som) SOM.tocar('erro', .6); aviso(t); confere() };
        /* Blefe: quantos já sentaram e quanto falta para a mesa fechar; com dois, o Javali senta como terceiro */
        const daFila = r => { const f = r.fila, s = t => Math.max(1, Math.ceil((t - r.agora) / 1e3)); return !f ? X1 : f.n >= f.min ? `${f.n} de ${f.max} à mesa. Começa em ${s(f.comecaEm)} s, se o quarto não chegar.` : f.javaliEm ? `${f.n} de ${f.min} à mesa. Se ninguém mais chegar, o Javali senta em ${s(f.javaliEm)} s.` : `${f.n} de ${f.min} à mesa. ${X1}` }; let sentados = 0;
        async function pergunta(primeira) {
          if (largando) await largando; if (!S.viva()) return;
          const r = await PONTE.jogos(primeira ? modo === 'evento' ? { action: 'duelo', id: ev } : { action: 'fila', jogo: g } : { action: 'espera' });
          if (!S.viva()) { if (primeira && r.ok && !achado) larga(!viva).then(x => { if (viva && x.st === 'active') mesmaHora(x) }); return }
          if (!r.ok && (primeira || !r.rede)) return sai(r.erro, true);
          if (r.ok && r.st === 'active') return achou(r);
          if (r.ok && r.st !== 'waiting') { some = true; S.fecha(); confere(); return r.fim ? resultado(g, modo, r.op || '', r.fim) : aviso(modo === 'evento' ? 'Seu confronto já foi decidido.' : 'A busca terminou sem oponente. Tente de novo.') }
          const x = r.ok ? daFila(r) : 'Conexão perdida, tentando de novo…', n = Q('#fiX'); if (n.textContent !== x) { n.textContent = x; if (!r.ok) Q('#fiS').textContent = x; else if (r.fila && r.fila.n !== sentados) { sentados = r.fila.n; Q('#fiS').textContent = x } } t1 = setTimeout(pergunta, 1000);
        }
        function achou(r) {
          achado = r; const n = r.op || 'Oponente', folga = r.falta == null ? 1700 : Math.max(500, Math.min(1700, r.falta - 3200 - VIRADA - 150)); SOM.tocar('aviso', .7); clearInterval(tm); S.v.classList.add('achou'); el.classList.add('achou-luz'); cara('convite'); if (r.seats && r.seats.length > 2) { const jv = r.seats.some(x => x.bot); S.J.setAttribute('aria-label', 'Mesa completa'); Q('#fiT').textContent = 'Mesa completa'; Q('#fiS').textContent = `Mesa completa: você, ${cru(n)}. Sincronizando.`; Q('#fiR').outerHTML = `<p class="fi-x">Com você: ${esc(n)}.${jv ? ' O Javali sentou à mesa.' : ''}</p>`; Q('#fiX').textContent = 'Sincronizando…'; Q('#fiC').style.visibility = 'hidden'; S.J.focus({ preventScroll: true }); t2 = setTimeout(vai, folga); return }
          S.J.setAttribute('aria-label', 'Oponente encontrado'); Q('#fiT').textContent = 'Oponente encontrado'; Q('#fiS').textContent = `Oponente encontrado: ${cru(n)}. Sincronizando.`;
          Q('#fiR').outerHTML = `<p class="fi-n">${ini(D.eu.nome, true)}<b>Você</b><img src="${IMG('i-duelo')}" alt=""><b>${esc(n)}</b>${ini(n)}</p>`; Q('#fiX').textContent = 'Sincronizando…'; Q('#fiC').style.visibility = 'hidden'; S.J.focus({ preventScroll: true }); t2 = setTimeout(vai, folga);
        }
        pergunta(true);
      }

      /* ================= a partida: a virada aqui, o jogo por cima (components/v3/v3-partida.tsx) e o resultado de volta ================= */
      const VIRADA = 1150;
      async function comeca(g, modo, op, de, nv = 0) {
        if (naPrincipal('comeca', g, modo, null, null, nv)) return; if (jogando || S0) return; jogando = SIS.segura = true;
        const treino = modo === 'treino', demo = treino && g === 'chess', f = document.createElement('div'), F = document.activeElement; de = de || $('.jo-o.centro .ctl').getBoundingClientRect(); f.className = 'jo-virada' + (treino ? ' t' : '');
        f.innerHTML = `<img class="vi-o" src="${CARTA(g)}" alt=""><img class="pa-sl" src="${SALA()}" alt=""><img class="pa-fd" src="${MESA()}" alt=""><b><i></i><span>${demo ? 'Demonstração' : treino ? 'Treinando' : 'Valendo Tempo'}</span><i></i></b>`; f.setAttribute('aria-hidden', 'true'); document.body.append(f); const tarda = setTimeout(() => { f.querySelector('span').textContent = 'Abrindo a partida…'; diz('Abrindo a partida…') }, 3500); diz(`${f.querySelector('span').textContent}. Abrindo ${GAMES[g].name}.`);
        /* o Voltar do aparelho não sai da Sala enquanto a partida abre: a camada se recoloca */
        let solta = null; const segura = () => { solta = SIS.camada(() => { if (jogando && viva) segura() }) }; segura(); soltas.push(() => { clearTimeout(tarda); jogando = false; solta && solta() }); soltas.push(() => f.remove()); SIS.inerte(true); setTimeout(() => { if (jogando) SIS.inerte(true) }, 340); SOM.tocar(treino ? 'troca' : 'salto', treino ? .8 : .7);
        /* o mesmo objeto sai da mesa e pousa no meio, em cima da faixa */
        const im = f.firstChild, asp = (im.naturalWidth || de.width || 5) / (im.naturalHeight || de.height || 4), h = Math.min(innerHeight * .36, 300, innerWidth * .7 / asp), para = { left: innerWidth / 2 - h * asp / 2, top: innerHeight * .46 - h, width: h * asp, height: h };
        Object.assign(im.style, { left: para.left + 'px', top: para.top + 'px', width: para.width + 'px', height: para.height + 'px' }); f.style.setProperty('--fb', innerHeight * .46 + 22 + 'px'); f.style.setProperty('--fx', innerWidth / 2 + 'px');
        if (!calmo.matches && de.width) im.animate([{ transform: `translate(${de.left + de.width / 2 - para.left - para.width / 2}px,${de.top + de.height / 2 - para.top - para.height / 2}px) scale(${de.height / para.height})` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.9,.2,1)' });
        if (treino) PONTE.jogos({ action: 'preparar', jogo: g });
        const [ok] = await Promise.all([treino ? PONTE.jogos({ action: 'treino', jogo: g, nivel: nv }) : { ok: true }, new Promise(r => setTimeout(r, VIRADA))]), abriu = () => clearTimeout(tarda), fechou = () => f.classList.add('fim'), r = ok.ok ? await PONTE.jogos({ action: 'jogar', abriu, fechou }) : ok; clearTimeout(tarda); if (r.ok) f.classList.add('fim');
        /* voltou da partida: os números novos chegam antes da janela do resultado, se não demorarem */
        if (r.ok && r.tipo === 'fim' && !treino) { const era = D; await Promise.race([busca().then(m => m && viva && chega(era, true)), new Promise(r => setTimeout(r, 1500))]) }
        jogando = SIS.segura = false; solta && solta(); depois(confere, r.tipo === 'saiu' ? 1200 : 60); SIS.inerte(false); f.classList.add('sai'); setTimeout(() => f.remove(), 320); if (!viva) return; if (F && F.isConnected) F.focus({ preventScroll: true }); focaMesa();
        if (!r.ok) { SOM.tocar('erro', .7); return aviso(r.erro, 1) }
        if (r.tipo === 'saiu') { if (r.guardado === true) { aviso('O resultado entra quando a corrida terminar.'); depois(confere, 10000) } else if (!treino && !r.guardado) { cara('desdem'); aviso('Você desistiu da partida. Conta como derrota.') } return }
        if (r.tipo === 'fim' && demo) return fimDemo(g); if (r.tipo === 'fim' && treino && r.r === 'win' && D.eu.javalis[g]) D.eu.javalis[g][nv]++; resultado(g, modo, op || (treino && JAVALIS[g] ? 'Javali ' + NIVEL[nv][0] : 'Javali'), r, nv);
      }

      /* ================= o resultado, com os números do servidor ================= */
      function fimDemo(g) {
        cara('convite'); const S = S0 = CD.sobre({ cls: 'jo-veu jo-res treino', trava: true, foco: '#reV', rotulo: 'Demonstração concluída', aoFechar: () => { S0 = null; focaMesa() }, html: `<section class="sis-janela re re-f">${CD.LUZ}<img class="re-a" src="${IMG('fim-draw')}" alt=""><div class="re-c"><p class="re-k">${GAMES[g].name}</p><h2>Demonstração concluída</h2><p class="re-j">${medalha('convite')}<span><b>Javali</b>“${tx(FIM.treino)}”</span></p><div class="co-bts">${bt('reR', 'Rever')}${bt('reV', 'Voltar à mesa', 'azul')}</div></div></section>` });
        S.limpa = () => { }; S.J.querySelector('#reV').onclick = S.fecha; S.J.querySelector('#reR').onclick = () => { S.fecha(); comeca(g, 'treino') }; SOM.tocar('aviso', .8);
      }
      function resultado(g, modo, op, R, nv = 0) {
        const G = GAMES[g], falha = R.tipo === 'falha', treino = modo === 'treino', { r, sc, so, pts, ganho, bonus, semana, pos, curta } = R, win = r === 'win', m3 = g === 'bluff', RES = m3 ? { ...RES0, draw: '2º lugar' } : RES0, custa = r === 'loss' && !treino, fr = falha ? 'surpreso' : treino ? 'convite' : win ? 'riso' : custa ? 'sombrio' : 'entediado'; cara(fr);
        const S = S0 = CD.sobre({ cls: 'jo-veu jo-res ' + (falha ? 'falha' : r) + (treino ? ' treino' : ''), trava: true, foco: '#reV', rotulo: falha ? 'A partida não pôde ser registrada' : `Resultado: ${RES[r]}`, aoFechar: () => { S.limpa(); S0 = null; focaMesa() },
          html: falha ? `<section class="sis-janela re re-f">${CD.LUZ}<img class="re-a" src="${IMG('fim-draw')}" alt=""><div class="re-c"><h2>A partida não pôde ser registrada</h2><p class="co-p">A Sala não respondeu a tempo.</p>${bt('reV', 'Voltar', 'azul')}</div></section>` :
            `<section class="sis-janela re">${CD.LUZ}<img class="re-a" src="${IMG('fim-' + r)}" alt=""><div class="re-c"><p class="re-k">${G.name} · contra ${esc(m3 && treino ? 'Javali e Raposa' : op)}</p><h2>${RES[r]}</h2>${treino ? '<p class="re-tr">Treino · sem custo, sem ranking, sem Tempo</p>' : ''}<dl class="re-p"><div>${ini(D.eu.nome, true)}<dt>Seu placar</dt><dd>${PT(sc)}</dd></div><div>${treino ? medalha('neutro') : ini(op)}<dt>${m3 ? 'Melhor adversário' : treino ? 'Javali' : esc(op)}</dt><dd>${PT(so)}</dd></div></dl><dl class="re-d"><div><dt>Pontos ganhos</dt><dd id="reP">${treino ? '—' : '+' + PT(pts)}</dd></div><div class="t"><dt>Tempo ganho</dt><dd>${treino ? '—' : ganho ? '+' + T(ganho) : '0min'}</dd></div><div><dt>Na semana</dt><dd>${PT(treino ? D.eu.pts : semana)}</dd></div><div><dt>Posição</dt><dd>${(treino ? minhaPos() : pos) ? '#' + (treino ? minhaPos() : pos) : '—'}</dd></div></dl><p class="re-n">${curta ? 'Partida curta demais não rende pontos nem Tempo.' : REGRA[treino ? 'treino' : modo] + (bonus ? ` Inclui +${PT(bonus)} de bônus.` : '')}</p><p class="re-j">${medalha(fr)}<span><b>Javali</b>“${tx(FIM[treino ? 'treino' : m3 && r === 'draw' ? 'win' : r])}”</span></p>${modo === 'evento' ? bt('reV', 'Voltar à mesa', 'azul') : `<div class="co-bts">${bt('reV', 'Voltar à mesa', 'azul')}${bt('reN', 'Jogar de novo', 'sim')}</div>`}</div></section>` });
        S.J.querySelector('.re-c').id = 'reC'; S.J.setAttribute('aria-describedby', 'reC'); let raf = 0; S.limpa = () => cancelAnimationFrame(raf); const nasceu = Date.now(); S.J.querySelector('#reV').onclick = () => { if (Date.now() - nasceu > 500) S.fecha() };
        const outra = S.J.querySelector('#reN'); if (outra) outra.onclick = () => { if (Date.now() - nasceu <= 500) return; S.fecha(); treino ? comeca(g, 'treino', null, null, nv) : fila(g, modo) };   // partida livre e treino: outra do mesmo jogo, sem passar pela mesa
        if (falha) return SOM.tocar('erro'); SOM.tocar(win ? 'premio' : custa ? 'desce' : 'aviso', .8);
        const p = S.J.querySelector('#reP'); if (pts && !calmo.matches && !FOTO()) { const t0 = performance.now(), sobe = t => { const k = Math.min(1, Math.max(0, (t - t0 - 350) / 700)); p.textContent = '+' + PT(Math.round(pts * (1 - (1 - k) ** 3))); if (k < 1 && S.viva()) raf = requestAnimationFrame(sobe) }; raf = requestAnimationFrame(sobe) }
      }
      /* ================= o que mudou no servidor ================= */
      function chega(era, meu) {
        comFoco(tudo); if (S0 && S0.repinta && !meu) S0.repinta(); let som = '';
        /* apostas acertadas quando o confronto se decide: o Tempo já entrou no pulso com a leitura */
        for (const b of D.bilhetes) {
          const a = era && era.bilhetes.find(x => x.id === b.id); if (!a || a.st !== 'aberta' || b.st === 'aberta') continue;
          if (b.st === 'ganhou') { som = 'premio'; aviso(`${esc(b.em)} venceu. Sua aposta rendeu ${T(b.pago)}.`) } else if (b.st === 'voltou') { som = som || 'confirma'; aviso(`O confronto de ${esc(b.em)} não foi jogado. Sua aposta de ${T(b.v)} voltou.`) } else { som = som || 'desce'; aviso(`${esc(b.em)} perdeu. O Tempo apostado sumiu do seu pulso.`) }
        }
        if (som) SOM.tocar(som, .7);
      }
      let lendo = false; const confere = async () => { if (document.hidden || ocupado || lendo || jogando || !viva) return; lendo = true; const era = D, mudou = await busca(); lendo = false; if (viva && !jogando && mudou && D !== era) chega(era) };
      const rel = setInterval(() => { if (!viva || document.hidden || jogando) return; const ag = AG(); el.querySelectorAll('[data-ate]').forEach(n => { const t = falta(+n.dataset.ate - ag); if (n.textContent !== t) n.textContent = t }); if (D.ev.map(e => status(e)).join() !== assina) { comFoco(tudo); if (S0 && S0.repinta) S0.repinta(); depois(confere, 1200) } else if (ag >= D.zera && ag % 10000 < 1000) confere() }, 1000);
      const tC = setInterval(() => { if (!document.documentElement.classList.contains('coberto')) confere() }, 25000), calaC = PONTE.ouve('jogos', () => document.documentElement.classList.contains('coberto') || confere()); document.addEventListener('ponte-volta', confere); soltas.push(() => { clearInterval(tC); calaC(); document.removeEventListener('ponte-volta', confere) });
      const noTempo = () => el.classList.toggle('critico', EST.tempoMin <= CRITICO); document.addEventListener('tempo', noTempo); soltas.push(() => document.removeEventListener('tempo', noTempo));

      /* ================= o Javali apresenta a Sala: fala da própria cadeira ================= */
      function javali() {
        if (apr || S0 || jogando) return; let n = 0, tm = 0, inteiro = true; const antes = aba, dele = C.dataset.pose; el.classList.add('apresenta'); if (cel.matches) PG.vai(0, false);
        APRESENTA.prepara('javali');
        const S = apr = CD.sobre({ cls: 'au-veu jo-apr', trava: true, rotulo: 'O Javali apresenta a Sala de Jogos', foco: '#jvS', aoFechar: () => { S.limpa(); apr = null; el.classList.remove('apresenta', 'cobre', 'v-jogos', 'v-tutorial', 'v-chat'); if (!PONTE.d.javali) PONTE.jogos({ action: 'javali' }); if (n >= FALAS.length) APRESENTA.mostra('javali'); vaiAba(antes); cara(dele); nl = (nl + 1) % LINHAS.length; $('#joFt').innerHTML = falaDele(); depois(() => { if (document.activeElement === document.body) ($('#joFala').offsetWidth ? $('#joFala') : $('#joJo')).focus({ preventScroll: true }) }, 380) }, html: `<i class="he-luz" id="jvL" aria-hidden="true"></i><section class="au-caixa sis-janela">${CD.LUZ}<p class="au-nome">Javali</p><p class="au-fala" id="jvF" aria-live="polite"></p><div class="au-pe"><span class="he-n" id="jvN"></span><button type="button" class="au-pula" id="jvP">Pular</button>${bt('jvS', 'Continuar', 'azul')}</div></section>` });
        const Q = s => S.J.querySelector(s), Cx = Q('.au-caixa'), ro2 = new ResizeObserver(() => { el.style.setProperty('--cxh', Cx.offsetHeight + 'px'); S.poe() }); ro2.observe(Cx); S.limpa = () => { clearInterval(tm); ro2.disconnect(); removeEventListener('resize', luz) };
        /* a caixa ocupa o lugar exato da placa (que some); quando a fala aponta para um botão dela, a placa sobe por cima da caixa */
        S.poe = () => {
          const c = cel.matches, v = FALAS[n] && FALAS[n].visual, P = $('#joPl'), r = P.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(P).transform).m42 || 0, X = $('#joFx').getBoundingClientRect(), N = $('.pg-pontos') || document.querySelector('.t-jogos .pg-pontos'), nb = N ? N.getBoundingClientRect().bottom : 0, h = Cx.offsetHeight, base = r.top - m, fim = r.bottom - m, chao = c ? Math.max(fim, nb) : fim, J = S.J.style;
          /* no celular a caixa desce até onde a tela deixa livre; na fala do Chat ela para antes da faixa, que fica onde está */
          const topo = v === 'tutorial' ? chao - h : Math.min(base, (c && v === 'chat' && X.height ? X.top - 8 : chao) - h), sobe = v === 'tutorial' ? Math.max(0, fim - topo + 10) : 0;
          J.setProperty('--cl', r.left + 'px'); J.setProperty('--ct', topo + 'px'); J.setProperty('--cw', r.width + 'px'); J.setProperty('--ch2', r.height + 'px'); el.style.setProperty('--sobe', sobe + 'px'); el.classList.toggle('cobre', v === 'tutorial' || topo < base - 6);
        };
        const alvo = v => !v ? null : v === 'tempo' ? document.querySelector('.barra .eu') : v === 'jogos' ? [...el.querySelectorAll('.jo-o .ctl')] : v === 'tutorial' ? $('#joTu') : v === 'chat' ? cel.matches ? $('#joSala') : pn('mesa') : cel.matches ? el.querySelectorAll('.pg-abas button')[IDS.indexOf(v)] : pn(v);
        function luz() { const v = FALAS[n] && FALAS[n].visual, a = alvo(v), L = Q('#jvL'); S.J.classList.toggle('furo', !!a); if (!a) { L.style.opacity = 0; return } const rs = (Array.isArray(a) ? a : [a]).map(x => x.getBoundingClientRect()), g = Array.isArray(a) ? 6 : 3, l = Math.min(...rs.map(r => r.left)) - g, t = Math.min(...rs.map(r => r.top)) - g, r = Math.max(...rs.map(r => r.right)) + g, b = Math.max(...rs.map(r => r.bottom)) + g, x = Math.max(4, l), y = Math.max(4, t); L.style.cssText = `left:${x}px;top:${y}px;width:${Math.min(innerWidth - 4, r) - x}px;height:${Math.min(innerHeight - 8, b) - y}px;opacity:1` }
        addEventListener('resize', luz); const F = Q('#jvF'), completa = () => { clearInterval(tm); inteiro = true; F.lastChild.textContent = txc(FALAS[n].text) }; S.poe();
        function pinta() {
          if (!S.viva()) return; const s = FALAS[n]; if (!s) return S.fecha(); const v = s.visual; el.classList.toggle('v-jogos', v === 'jogos'); el.classList.toggle('v-tutorial', v === 'tutorial'); el.classList.toggle('v-chat', v === 'chat'); if (!cel.matches) vaiAba(['agenda', 'ranking', 'apostas'].includes(v) ? v : 'mesa'); if (v === 'chat' && !cel.matches) { const r = cx('mesa').firstChild; r.scrollTop = r.scrollHeight } S.poe(); cara(s.frame); const px = FALAS[n + 1]; if (px) new Image().src = JAV(px.frame); requestAnimationFrame(luz); depois(luz, 380);
          Q('#jvN').innerHTML = `<span class="so-leitor">Fala </span>${n + 1} de ${FALAS.length}`; Q('#jvP').hidden = n === FALAS.length - 1; Q('#jvS span').textContent = n === FALAS.length - 1 ? 'Puxar a cadeira' : 'Continuar'; const t = txc(s.text); F.innerHTML = '<span class="so-leitor"></span><span aria-hidden="true"></span>'; F.firstChild.textContent = t; if (calmo.matches || FOTO()) return completa(); inteiro = false; let k = 0; clearInterval(tm); tm = setInterval(() => { k += 2; F.lastChild.textContent = t.slice(0, k); if (k >= t.length) completa() }, 24);
        }
        const segue = () => { if (!inteiro) return completa(); n++; SOM.tocar('passa', .4); pinta() }; Q('#jvS').onclick = segue; Q('#jvP').onclick = S.fecha; Cx.onclick = e => { if (!e.target.closest('button')) segue() }; pinta();
      }
      $('#joFala').onclick = () => { SOM.tocar('toque', .6); javali() }; $('#joFt').innerHTML = falaDele();

      /* a mesa só aparece com a cena, as cartelas e as letras prontas; até lá, "Embaralhando…" */
      const pega = u => { const i = new Image(); i.src = u; return i };
      el.classList.add('arte'); vaiAba('mesa'); tudo(); let pronto = false; const espera = [], mostra = () => { if (pronto || !viva) return; pronto = true; mede(); el.classList.remove('arte'); espera.forEach(f => f()) }, comArte = f => pronto ? f() : espera.push(f);
      Promise.all([document.fonts?.ready, ...[pega(SALA()), pega(MESA()), ...el.querySelectorAll('.cn-jav,.jo-o img')].map(i => i.decode().catch(() => { }))]).then(mostra); depois(mostra, 2500); depois(mede, 700);
      const pedido = () => { const p = SIS.pedido; if (!p || p.k !== 'jogos') return false; SIS.pedido = null; comArte(() => depois(() => { const g = p.a[0]; if (g !== sel) escolhe(g, true); depois(() => (p.f === 'fila' ? fila : comeca)(...p.a), 500) }, 350)); return true };
      document.addEventListener('pedido', pedido); soltas.push(() => document.removeEventListener('pedido', pedido));
      if (!pedido() && !PONTE.d.javali && !SIS.naJanela) comArte(() => depois(() => javali(), 900));
      confere(); if (!SIS.naJanela) { PONTE.jogos({ action: 'som', on: true }); soltas.push(() => PONTE.jogos({ action: 'som' })) }
      return () => { viva = false; if (S0 && S0.v.classList.contains('jo-fila')) larga(true); clearInterval(rel); ts.forEach(clearTimeout); soltas.forEach(f => f()); Object.values(P).forEach(p => p && p.solta && p.solta()); PG.solta();[apr, S0].forEach(x => { if (x) { x.limpa && x.limpa(); x.v.remove() } }); apr = S0 = null };
    }
  };
})();
