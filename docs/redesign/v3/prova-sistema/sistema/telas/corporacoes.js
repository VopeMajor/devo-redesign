/* Corporações · o registro. Funções do jogo (lib/devo/corporacoes*.ts, components/v2/apps/corporacoes*.tsx), todas aqui:
   entrar por código, pedido, convites, fundar, redesenhar o brasão, lema, chat, membros e cargos, convidar, pedidos, transferir carta,
   recrutar no Salão, papel de parede, rivais, jogos coletivos, código da Companhia, sair e a chamada da Melissa.
   Prova: ?corp=sem|pedido|analise|recusada|membro|vice|lider|necro|cheia|calada|trancada|carregando|erro · ?chamada abre a Melissa · ?papel=<id> */
(function () {
  const { SOM, ICONE, EST, calmo } = SIS, { CFG, REGRAS, JOGOS, FORMAS, CORES, DIVISOES, FIGURAS, ORNATOS, CARGO, ALFABETO, CENA, LIVRES, PAPEIS } = CORP;
  const q = new URLSearchParams(location.search), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const H = 36e5, DIA = 864e5, igual = (a, b) => a.trim().toLocaleLowerCase('pt-BR') === b.trim().toLocaleLowerCase('pt-BR');
  const dia = ms => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'short', year: 'numeric' }).format(ms).replace(/\./g, '').replace(/ de /g, ' ');
  const mes = ms => dia(ms).replace(/^\d+ /, '');
  const RE = new RegExp(`^CRP-[${ALFABETO}]{4}-[${ALFABETO}]{4}$`), casas = t => { const s = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return (s.startsWith('CRP') ? s.slice(3) : s).slice(0, 8) };
  const PAREDE = id => id && (id.startsWith('data:') ? id : `../../../v2/kit3/art/os/papeis/${id}.webp`);
  const bt = (id, t, c = '', x = '') => `<button type="button" class="bt ${c}" ${id ? `id="${id}"` : ''} ${x}><span>${t}</span></button>`;
  const vazio = (t, p) => `<div class="co-vz"><b>${t}</b><p>${p}</p></div>`;
  const inicialDe = n => `<i class="co-ini" aria-hidden="true">${esc(n[0].toLocaleUpperCase('pt-BR'))}</i>`;
  const ONDE = { biblioteca: '6%', porto: '9%', salao: '14%', telhados: '14%', floresta: '14%', abismo: '4%' };   // no celular, o trecho que conta o lugar
  const cel = matchMedia('(max-width:760px)');
  const CARTA = id => window.CARTAS_DADOS.find(c => c.id === id);

  /* ---------- a prova: Corporações e Records de exemplo ---------- */
  function dados() {
    const ag = Date.now(), est = q.get('corp') || 'sem';
    const rp = { id: 'rp', nome: 'Ordem do Relógio Partido', lema: 'Quem para o relógio escolhe a hora.', codigo: 'CRP-RK7M-4XVD', cl: 'oficial', brasao: { forma: 'escudo', cor: 'cobalto', cor2: 'onix', divisao: 'quartelado', simbolo: 'relogio', ornamento: 'louros', inicial: 'O' }, rivais: ['cc'], papel: q.get('papel') || 'biblioteca',
      membros: [['nyx', 'Nyx', 'lider', 90], ['lirio', 'Lírio', 'vice', 60], ['fosca', 'Fosca', 'membro', 21], ['corvo', 'Corvo', 'membro', 4]].map(([id, n, c, d]) => ({ id, n, c, em: ag - d * DIA })) };
    const cc = { id: 'cc', nome: 'Colégio das Cinzas', lema: 'O que queima não volta a pedir.', codigo: 'CRP-N3CR-6RAV', cl: 'necro', brasao: { forma: 'cruz', cor: 'vinho', cor2: null, divisao: 'pleno', simbolo: 'mascara', ornamento: 'correntes', inicial: 'C' }, rivais: ['rp'], papel: 'abismo',
      membros: [['isis', 'Ísis', 'lider', 120], ['moira', 'Moira', 'vice', 80], ['hugo', 'Hugo', 'membro', 45]].map(([id, n, c, d]) => ({ id, n, c, em: ag - d * DIA })) };
    const va = { id: 'va', nome: 'Vigília de Aço', lema: null, codigo: 'CRP-VE7A-DA94', cl: 'oficial', global: true, brasao: { forma: 'torre', cor: 'aco', cor2: null, divisao: 'pleno', simbolo: 'chave', ornamento: 'espadas', inicial: 'V' }, rivais: [], papel: null,
      membros: [['bento', 'Bento', 'lider', 200], ['ana', 'Ana', 'membro', 40]].map(([id, n, c, d]) => ({ id, n, c, em: ag - d * DIA })) };
    const D = { corps: [rp, cc, va], minha: null, pedido: null, pendente: null, recusada: null, convites: [], pedidos: [], enviados: [], transf: [], hoje: 0, anunciou: false, dv: est === 'novato' ? 0 : 2, chat: [] };
    const entra = (c, cargo) => { if (cargo === 'lider') { c.membros[0].c = 'vice'; c.membros[1].c = 'membro' } c.membros.push({ id: 'eu', n: EST.nome, c: cargo, em: ag - 12 * DIA, eu: true }); D.minha = c };
    if (est === 'membro' || est === 'vice') entra(rp, est); if (['lider', 'cheia', 'calada'].includes(est)) entra(rp, 'lider'); if (est === 'necro') entra(cc, 'membro');
    if (est === 'cheia') ['Isolda', 'Tarso', 'Vésper', 'Caio', 'Lume', 'Dara', 'Orfeu'].forEach((n, i) => rp.membros.push({ id: 'x' + i, n, c: 'membro', em: ag - (i + 2) * DIA }));
    if (est === 'sem' || est === 'recusada') D.convites = [{ id: 'v1', corp: va, de: 'Bento', direto: true }, { id: 'v2', corp: rp, de: 'Corvo', direto: false }];
    if (est === 'riscos') D.convites = [{ id: 'v3', corp: cc, de: 'Hugo', direto: true }];
    if (est === 'pedido') D.pedido = { corp: rp, origem: 'codigo', em: ag - 3 * H };
    if (est === 'analise') D.pendente = { nome: 'Casa do Ponteiro Quebrado', lema: 'Nenhuma hora é emprestada.', brasao: { forma: 'relogio', cor: 'ametista', cor2: null, divisao: 'pleno', simbolo: 'corvo', ornamento: 'asas', inicial: 'C' }, custo: CFG.custo };
    if (est === 'recusada') D.recusada = { nome: 'Liga dos Sem Relógio', nota: 'O nome imita o de uma Corporação já registrada.' };
    if (D.minha) {
      D.pedidos = [{ id: 'q1', origem: 'codigo', em: ag - 5 * H, n: 'Matheus', desde: ag - 34 * DIA, dv: [4, 2], cartas: 11, ap: 'Grifo de Bronze · Armadura' }, { id: 'q2', origem: 'convite', por: 'Fosca', em: ag - 29 * H, n: 'Velada', desde: ag - 120 * DIA, dv: [9, 7], cartas: 27, ap: null }];
      D.enviados = [{ id: 'e1', para: 'Tiago', de: 'Fosca' }]; D.transf = [{ c: 'xadrez_bispo', de: 'Lírio', para: 'Fosca', em: ag - DIA }, { c: 'escudo', de: 'Nyx', para: 'Corvo', em: ag - 3 * DIA }];
      if (est !== 'calada') D.chat = est === 'necro' ? [['isis', 'A Companhia mandou outro aviso.', '20:41'], ['hugo', 'Mais um para a gaveta.', '20:43']].map(x => ({ de: x[0], t: x[1], h: x[2] })) :
        [['lirio', 'Alguém vai no Deadly Vote de hoje à noite?', '21:04'], ['fosca', 'Eu vou. Preciso de horas.', '21:06'], ['corvo', 'Tenho duas cartas repetidas da coleção Xadrez, se alguém quiser.', '21:11'], ['lirio', 'Manda uma pra mim pela aba Cartas.', '21:12'], ['nyx', 'Quem for hoje, avisa antes de entrar. Ninguém vai sozinho.', '21:15'], ['corvo', 'Combinado.', '21:15']].map(x => ({ de: x[0], t: x[1], h: x[2] }));
    }
    return D;
  }
  SIS.convites = () => (D || (D = dados())).minha ? 0 : D.convites.length;
  let D = null;   // vive enquanto a página está aberta

  /* no celular nada rola para baixo: a lista vira páginas que cabem na caixa; no computador rola dentro da janela.
     doFim: as últimas primeiro (chat). Devolve { mede, solta }. */
  function emPaginas(cx, { doFim = false, rot = 'Página', ini = 0 } = {}) {
    const L = cx.querySelector('.pp-l'), N = cx.querySelector('.pp-n'); if (!L || !N) return { mede() { }, p: () => 0, solta() { } };
    let pags = [], p = ini; const its = () => [...L.children];
    N.innerHTML = `<button type="button" class="lt-b" aria-label="${doFim ? 'Mensagens anteriores' : rot + ' anterior'}">${ICONE.voltar}</button><span class="lt-p" aria-live="polite"></span><button type="button" class="lt-b" aria-label="${doFim ? 'Mensagens mais recentes' : 'Próxima ' + rot.toLowerCase()}">${ICONE.seta}</button>`;
    const [A, , Z] = N.children;
    const poe = () => { its().forEach((n, i) => n.hidden = pags.length > 1 && !(i >= pags[p][0] && i <= pags[p][1])); N.hidden = pags.length < 2; N.children[1].textContent = `${p + 1} / ${pags.length}`; A.setAttribute('aria-disabled', p === 0); Z.setAttribute('aria-disabled', p === pags.length - 1) };
    const mede = ir => {
      its().forEach(n => n.hidden = false); N.hidden = true;
      if (!cel.matches) { pags = []; if (L.scrollHeight > L.clientHeight + 4) L.tabIndex = 0; else L.removeAttribute('tabindex'); if (doFim) L.scrollTop = L.scrollHeight; return }
      const gap = parseFloat(getComputedStyle(L).rowGap) || 0, hs = its().map(n => n.offsetHeight), corta = alt => { const r = []; let a = 0, s = 0; const seq = doFim ? [...hs.keys()].reverse() : [...hs.keys()]; let ini = seq[0]; seq.forEach((i, k) => { const h = hs[i] + (s ? gap : 0); if (s && s + h > alt) { r.push([ini, seq[k - 1]]); ini = i; s = hs[i] } else s += h }); if (hs.length) r.push([ini, seq[seq.length - 1]]); return doFim ? r.map(([x, y]) => [y, x]).reverse() : r };
      const alt = L.clientHeight; if (!alt || !hs.length) return; pags = corta(alt); if (pags.length > 1) { N.hidden = false; pags = getComputedStyle(N).display === 'none' ? [[0, hs.length - 1]] : corta(L.clientHeight) }
      p = ir === 'fim' || (doFim && ir !== 'fica') ? pags.length - 1 : Math.min(p, pags.length - 1); poe();
    };
    A.onclick = () => { if (p) { p--; SOM.tocar('passa', .5); poe() } }; Z.onclick = () => { if (p < pags.length - 1) { p++; SOM.tocar('passa', .5); poe() } };
    let lg = 0, al = 0; const ro = new ResizeObserver(() => { const w = cx.clientWidth, h = cx.clientHeight; if (w === lg && h === al) return; lg = w; al = h; requestAnimationFrame(() => mede('fica')) }); ro.observe(cx);
    const muda = () => mede('fica'); cel.addEventListener('change', muda); mede();
    return { mede, p: () => p, solta() { ro.disconnect(); cel.removeEventListener('change', muda) } };
  }
  const lista = (itens, cls = '', rot = '') => `<div class="pp"><ul class="pp-l ${cls}" ${rot ? `aria-label="${rot}"` : ''}>${itens.join('')}</ul><div class="pp-n lt-n" hidden></div></div>`;

  Object.assign(CD, { bt, vazio, lista, emPaginas, esc, cel });   // o Salão das Máscaras usa as mesmas peças
  SIS.telas.corporacoes = {
    montar(el) {
      const T = [], depois = (f, ms) => { const t = setTimeout(f, ms); T.push(t); return t }; let PG = null, sP = null, soltas = [], codigo = '', previa = null, aba = 'membros', viva = true;
      const limpaPartes = () => { soltas.forEach(f => f()); soltas = []; PG && PG.solta(); PG = null };
      const est = q.get('corp'), eu = () => D.minha.membros.find(p => p.eu), decide = () => ['lider', 'vice'].includes(eu().c), lider = () => eu().c === 'lider', necro = c => c && c.cl === 'necro';
      const gasta = min => { if (EST.tempoMin - min < CFG.reserva) return false; SIS.ganhaTempo(-min); return true };
      const diz = t => { const a = el.querySelector('#coFala'); if (a) { a.textContent = ''; requestAnimationFrame(() => a.textContent = t) } };
      const aviso = t => SIS.toast(t);   // o aviso já é lido em voz alta
      if (est === 'trancada') return CER.trancado(el, 'corporacoes');
      if (est === 'carregando') { CD.estado(el, { titulo: 'Corporações', k: 'Um instante', texto: 'Consultando a Companhia…', tipo: 'carregando' }); return () => { } }
      if (est === 'erro') { CD.estado(el, { titulo: 'Corporações', k: 'Sem resposta', texto: 'A Companhia não respondeu.', tipo: 'erro', refaz: () => { el.className = 'tela t-corporacoes'; D = dados(); tudo() } }); return () => { viva = false; limpaPartes() } }
      if (!D) D = dados();

      /* ---------- o fundo: papel de parede da Corporação ---------- */
      function parede(novo) {
        let f = el.querySelector('.co-parede'); const id = D.minha && D.minha.papel;
        const C = el.querySelector('.co-ch'); if (C) { C.querySelector('.co-pi')?.remove(); if (id) C.insertAdjacentHTML('afterbegin', `<div class="co-pi${novo ? ' nv' : ''}" aria-hidden="true"><i style="background-image:url('${PAREDE(id)}');--px:${ONDE[id] || '50%'}"></i></div>`) }
        if (!id) { if (f && novo) { f.classList.add('vai'); depois(() => f.remove(), 420) } else f && f.remove(); el.classList.remove('com-parede'); return }
        el.classList.add('com-parede'); const n = document.createElement('div'); n.className = 'co-parede' + (novo ? ' chega' : ''); n.setAttribute('aria-hidden', 'true'); n.innerHTML = '<i></i>'; n.firstChild.style.cssText = `background-image:url("${PAREDE(id)}");--px:${ONDE[id] || '50%'}`; el.prepend(n); if (f) { n.before(f); depois(() => f.remove(), novo ? 900 : 0) }
      }
      const H1 = '<h1 class="so-leitor" tabindex="-1">Corporações · O registro</h1><p class="so-leitor" id="coFala" role="status"></p>';
      function tudo(o = {}) {
        limpaPartes(); const pag = o.pag ?? 0; el.classList.remove('com-paginas', 'dentro', 'fora'); el.innerHTML = H1;
        D.minha ? dentro() : fora(); parede(o.novo); if (pag) PG.vai(pag, false); if (o.foco) { const f = el.querySelector(o.foco); if (f) { const g = f.offsetParent || !f.dataset.g ? f : el.querySelector('#coCv2') || f; if (!g.matches('button,input,a,textarea,[tabindex]')) g.tabIndex = -1; g.focus({ preventScroll: true }) } }
      }

      /* ================= sem Corporação ================= */
      function fora() {
        el.classList.add('fora');
        el.insertAdjacentHTML('beforeend', `
<section class="co-conv sis-janela" aria-labelledby="coT1">${CD.LUZ}${CD.cab('Convites', D.convites.length ? String(D.convites.length).padStart(2, '0') : '', 'coT1')}<div class="corpo" id="coCv"></div></section>
<section class="co-reg" aria-label="Entrar numa Corporação"><div class="co-lugar" id="coLg"></div><div class="co-term" id="coTm"></div></section>
<section class="co-fund sis-janela" aria-labelledby="coT3">${CD.LUZ}${CD.cab('Fundar', '', 'coT3')}<div class="corpo" id="coFd"></div></section>`);
        const [a, b, c] = el.querySelectorAll('section'); PG = SIS.paginas(el, [[a, 'Convites', { ordem: 1, aviso: !!D.convites.length }], [b, 'Código', { ordem: 0 }], [c, 'Fundar', { ordem: 2 }]]);
        convites(); registro(); fundar();
      }
      function convites() {
        const B = el.querySelector('#coCv');
        B.innerHTML = D.convites.length ? lista(D.convites.map(v => `<li class="co-cvt"><span class="mb">${BRASAO(v.corp.brasao, { necro: necro(v.corp) })}</span><div><b>${esc(v.corp.nome)}</b><small>${esc(v.de)} convidou você</small>${necro(v.corp) ? '<em class="nc">Necro-Corporação</em>' : ''}<em>${v.direto ? 'Entrada direta' : 'Passa pelo líder'}</em></div><div class="co-duo">${bt('', 'Aceitar', 'sim', `data-vs="${v.id}" aria-label="Aceitar o convite de ${esc(v.corp.nome)}"`)}${bt('', 'Recusar', '', `data-vn="${v.id}" aria-label="Recusar o convite de ${esc(v.corp.nome)}"`)}</div></li>`), 'co-cvs', 'Convites recebidos') : vazio('Nenhum convite', 'Quando um Record chamar você para a Corporação dele, o convite aparece aqui.');
        const p = emPaginas(B); soltas.push(p.solta);
        B.querySelectorAll('[data-vs]').forEach(b => b.onclick = () => { const v = D.convites.find(x => x.id === b.dataset.vs); necro(v.corp) ? janela('risco', { c: v.corp, vai: () => aceita(v) }) : aceita(v) });
        const aceita = v => { D.convites = D.convites.filter(x => x !== v); if (v.direto) entra(v.corp); else { D.pedido = { corp: v.corp, origem: 'convite', em: Date.now() }; SOM.tocar('confirma'); aviso('O convite virou um pedido para o líder ou o vice-líder.'); previa = null; tudo({ foco: '#coCn' }) } };
        B.querySelectorAll('[data-vn]').forEach(b => b.onclick = () => { D.convites = D.convites.filter(x => x.id !== b.dataset.vn); SOM.tocar('fecha', .6); tudo({ pag: cel.matches ? 1 : 0, foco: '#coT1' }) });
      }
      function entra(c) {
        c.membros.push({ id: 'eu', n: EST.nome, c: 'membro', em: Date.now(), eu: true }); Object.assign(D, { minha: c, pedido: null, convites: [], pedidos: [], enviados: [], transf: [], chat: [], hoje: 0 }); previa = null; aba = 'membros';
        SOM.tocar('premio'); tudo({ novo: true, foco: 'h1' }); el.classList.add('chegou'); depois(() => el.classList.remove('chegou'), 1500); aviso(`Você agora faz parte de <b>${esc(c.nome)}</b>.`);
      }
      const selo = c => `<span class="co-selo ${necro(c) ? 'n' : ''}">${necro(c) ? 'Necro-Corporação' : 'Corporação oficial'}</span>${c.global ? '<span class="co-selo">Global</span>' : ''}`;
      function registro(erro) {
        const L = el.querySelector('#coLg'), B = el.querySelector('#coTm'), c = D.pedido ? D.pedido.corp : previa;
        L.parentElement.classList.toggle('previa', !!previa && !D.pedido); L.className = 'co-lugar' + (c ? D.pedido ? ' espera' : ' achou' : ''); L.innerHTML = `<span class="aro" aria-hidden="true"></span>${c ? BRASAO(c.brasao, { necro: necro(c), alt: `Brasão de ${esc(c.nome)}` }) : BRASAO.vazio()}`;
        if (D.pedido) {
          B.innerHTML = `<p class="co-k">Pedido enviado</p><h2>${esc(c.nome)}</h2><p class="co-p">${D.pedido.origem === 'convite' ? 'Por convite' : 'Pelo código'}, em ${dia(D.pedido.em)}. O líder ou o vice-líder ainda vai aprovar a sua entrada.</p><div class="co-bts">${bt('coCn', 'Cancelar pedido')}</div>`;
          B.querySelector('#coCn').onclick = () => { D.pedido = null; SOM.tocar('fecha', .6); aviso('Pedido cancelado.'); tudo({ foco: '#coIn' }) }; return;
        }
        if (previa) {
          B.innerHTML = `${selo(c)}<h2 tabindex="-1">${esc(c.nome)}</h2>${c.lema ? `<p class="co-lema">“${esc(c.lema)}”</p>` : ''}<p class="co-mt">${c.membros.length} ${c.membros.length === 1 ? 'membro' : 'membros'} · ${c.codigo}</p>
${necro(c) ? '<p class="co-al" role="alert">A Companhia de Despertados classificou esta Corporação como terrorista. Entrar numa Necro-Corporação é por sua conta e risco.</p>' : ''}<p class="co-p">Quem lidera verá o nome do seu personagem, desde quando você está no DEVO, seus Deadly Votes, quantas cartas tem e a sua segunda aparência.</p><div class="co-bts">${bt('coVt', 'Voltar')}${bt('coEn', 'Enviar pedido', 'sim')}</div>`;
          B.querySelector('#coVt').onclick = () => { previa = null; SOM.tocar('fecha', .5); registro(); B.querySelector('#coIn')?.focus() };
          B.querySelector('#coEn').onclick = () => { D.pedido = { corp: c, origem: 'codigo', em: Date.now() }; previa = null; codigo = ''; SOM.tocar('confirma'); aviso('Pedido enviado.'); tudo({ foco: '#coCn' }) };
          B.querySelector('h2').focus({ preventScroll: true }); return;
        }
        const tr = !!D.pendente;
        B.innerHTML = `<h2>Código de identificação</h2><p class="co-p" id="coDc">${tr ? 'Enquanto a sua fundação estiver em análise, não é possível pedir entrada em outra Corporação.' : 'Peça o código a quem já é membro. O líder ou o vice-líder aprova a sua entrada.'}</p>
<form id="coFm" autocomplete="off"><div class="co-cod${tr ? ' tr' : ''}"><span aria-hidden="true">CRP</span><span class="cs" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i style="--i:${i}"></i>`).join('')}<u></u>${[4, 5, 6, 7].map(i => `<i style="--i:${i}"></i>`).join('')}</span><input id="coIn" aria-label="Código de identificação, oito letras e números" aria-describedby="coEr" inputmode="text" autocapitalize="characters" spellcheck="false" maxlength="16" value="${esc(codigo)}" ${tr ? 'disabled' : ''}></div><p class="co-er" id="coEr" role="alert">${erro || ''}</p><div class="co-bts">${bt('coCs', 'Consultar', 'sim', tr ? 'aria-disabled="true"' : '').replace('type="button"', 'type="submit"')}</div></form>
<button type="button" class="co-mel" id="coMel"><i><img src="melissa/confiante.webp" alt=""></i><span><b>Chamar a Companhia</b><small>Melissa explica as Corporações</small></span></button>`;
        const I = B.querySelector('#coIn'), cs = [...B.querySelectorAll('.cs i')], Er = B.querySelector('#coEr'), Bt = B.querySelector('#coCs');
        const pinta = () => { cs.forEach((n, i) => { n.textContent = codigo[i] || ''; n.classList.toggle('on', !!codigo[i]); n.classList.toggle('aq', i === Math.min(codigo.length, 7)) }); Bt.setAttribute('aria-disabled', codigo.length < 8 || tr) };
        I.oninput = () => { const a = codigo.length; codigo = casas(I.value); I.value = codigo; if (codigo.length > a) SOM.tocar('passa', .35, 1 + codigo.length * .04); Er.textContent = ''; I.removeAttribute('aria-invalid'); B.querySelector('.co-cod').classList.remove('ruim'); pinta() };
        I.onfocus = () => { const n = I.value.length; I.setSelectionRange(n, n) }; I.onpaste = e => { e.preventDefault(); I.value = casas(e.clipboardData.getData('text')); codigo = ''; I.oninput() };
        const recusa = t => { Er.textContent = t; I.setAttribute('aria-invalid', 'true'); SOM.tocar('erro', .7); const c = B.querySelector('.co-cod'); c.classList.remove('ruim'); void c.offsetWidth; c.classList.add('ruim'); I.focus() };
        B.querySelector('#coFm').onsubmit = e => {
          e.preventDefault(); if (tr) return; if (I.disabled) return; const cd = `CRP-${codigo.slice(0, 4)}-${codigo.slice(4)}`; if (!RE.test(cd)) return recusa('Código inválido. O formato é CRP-XXXX-XXXX.');
          const c = D.corps.find(x => x.codigo === cd); if (!c) return recusa('Nenhuma Corporação ativa com esse código.');
          B.querySelector('.co-cod').classList.add('certo'); I.disabled = true; SOM.tocar('confirma'); depois(() => { if (!viva || !B.isConnected || D.minha || D.pedido) return; previa = c; SOM.tocar('abre', .8); registro() }, calmo.matches ? 0 : 620);
        };
        B.querySelector('#coMel').onclick = () => chamada(); pinta();
      }
      const reqs = () => [['Deadly Votes sobrevividos', D.dv, CFG.dvExigido], ['Cartas no inventário', Object.values(CASA.E.cartas).reduce((a, b) => a + b, 0), CFG.cartasExigidas]], atende = () => reqs().every(r => r[1] >= r[2]);
      function fundar() {
        const B = el.querySelector('#coFd'), p = D.pendente;
        if (p) {
          B.innerHTML = `<div class="co-an"><span class="gb">${BRASAO(p.brasao, { alt: `Brasão de ${esc(p.nome)}` })}</span><p class="co-k">Em análise</p><h3>${esc(p.nome)}</h3>${p.lema ? `<p class="co-lema">“${esc(p.lema)}”</p>` : ''}<p class="co-p">A Companhia está avaliando o seu perfil. Você pagou ${SIS.fmtTempo(p.custo)}. Se ela recusar, o Tempo volta.</p>${bt('coDs', 'Desistir')}</div>`;
          B.querySelector('#coDs').onclick = () => { SIS.ganhaTempo(p.custo); D.pendente = null; SOM.tocar('fecha', .7); aviso('Fundação retirada. O Tempo voltou para o seu pulso.'); tudo({ pag: cel.matches ? 2 : 0, foco: '#coFu' }) }; return;
        }
        const r = D.recusada, ok = atende() && !D.pedido;
        B.innerHTML = `<div class="co-fd">${r ? `<p class="co-al">A Companhia recusou “${esc(r.nome)}”. ${esc(r.nota)} O Tempo foi devolvido.</p>` : '<p class="co-p">Crie a sua Corporação. A Companhia de Despertados avalia o pedido antes de registrar.</p>'}
<h3>O seu perfil</h3><ul class="co-rq">${reqs().map(([n, a, x]) => `<li class="${a >= x ? 'ok' : ''}"><i aria-hidden="true">${a >= x ? '✓' : ''}</i><span>${n}</span><b>${a >= x ? 'Cumprido' : `${a} de ${x}`}</b></li>`).join('')}</ul>
<dl class="co-cs"><div><dt>Custo</dt><dd>${SIS.fmtTempo(CFG.custo)}</dd></div><div><dt>Membros</dt><dd>até ${CFG.maxMembros}</dd></div></dl>
${ok ? '' : `<p class="co-p co-nt">${D.pedido ? 'Cancele o seu pedido de entrada para poder fundar.' : 'Seu perfil ainda não atende a todos os requisitos.'}</p>`}${bt('coFu', 'Criar brasão', 'sim', ok ? '' : 'aria-disabled="true"')}</div>`;
        B.querySelector('#coFu').onclick = () => ok ? oficina() : SOM.tocar('erro', .6);
      }

      /* ================= a mesa do brasão: fundar e redesenhar ================= */
      function oficina(corp) {
        const b = corp ? { ...corp.brasao } : { forma: 'escudo', cor: 'cobalto', cor2: null, divisao: 'pleno', simbolo: 'inicial', ornamento: 'nenhum', inicial: 'C', ...(D.esboco ? D.esboco.b : {}) }; let nome = corp ? corp.nome : D.esboco ? D.esboco.nome : '', lema = corp ? '' : D.esboco ? D.esboco.lema : '', op = 'forma';
        const S = CD.sobre({ cls: 'co-veu', trava: true, rotulo: corp ? 'Redesenhar o brasão' : 'Fundar Corporação', foco: cel.matches || corp ? null : '#ofN', html: `<section class="co-of sis-janela${corp ? ' redes' : ''}">${CD.LUZ}${CD.cab(corp ? 'Redesenhar o brasão' : 'Fundar Corporação')}<button type="button" class="co-x" id="ofX" aria-label="Fechar">×</button><div class="corpo">
<div class="of-v"><div class="of-b" id="ofB"></div><b class="of-n" id="ofNm"></b><p class="co-lema" id="ofLm"></p></div><div class="of-e">
${corp ? '' : `<div class="of-t" id="ofPs" role="group" aria-label="Etapas">${['Nome', 'Brasão', 'Pagar'].map((t, i) => `<button type="button" data-p="${i}">${t}</button>`).join('')}</div><div class="of-c" data-p="0"><label for="ofN">Nome da Corporação</label><input class="co-in" id="ofN" maxlength="40" placeholder="De 3 a 40 letras" autocomplete="off" value="${esc(nome)}"><label for="ofL">Lema <small>opcional</small></label><input class="co-in" id="ofL" maxlength="90" placeholder="Uma frase para o brasão" autocomplete="off" value="${esc(lema)}"></div>`}
<div class="of-m" data-p="1"><div id="ofA"></div><div class="of-o" id="ofO"></div></div>
<div class="of-g" data-p="2">${corp ? '' : `<dl class="co-cs"><div><dt>Custo</dt><dd>${SIS.fmtTempo(CFG.custo)}</dd></div><div><dt>Fica no pulso</dt><dd>${SIS.fmtTempo(Math.max(0, EST.tempoMin - CFG.custo))}</dd></div></dl><p class="co-p">Se a Companhia recusar, o Tempo volta.</p>`}<p class="co-er" id="ofE" role="alert"></p><div class="co-bts">${bt('ofC', corp ? 'Cancelar' : 'Voltar')}${bt('ofP', corp ? 'Salvar brasão' : 'Pagar e enviar', 'sim')}</div></div>${corp ? '' : `<div class="co-bts of-s">${bt('ofV', 'Voltar')}${bt('ofK', 'Continuar', 'sim')}</div>`}</div></div></section>` });
        const Q = s => S.J.querySelector(s), J = S.J.firstElementChild; let passo = 0;
        const mostra = () => { if (!corp) D.esboco = { b: { ...b }, nome, lema }; b.inicial = BRASAO.inicial(nome || 'Corporação'); Q('#ofB').innerHTML = BRASAO(b, { alt: 'Prévia do brasão' }); Q('#ofNm').textContent = nome.trim() || 'Sem nome'; Q('#ofNm').classList.toggle('sn', !nome.trim()); Q('#ofLm').textContent = lema.trim() ? `“${lema.trim()}”` : corp && corp.lema ? `“${corp.lema}”` : ''; if (!corp) Q('#ofP').setAttribute('aria-disabled', nome.trim().length < 3) };
        const vai = p => { passo = p; J.dataset.passo = p; S.J.querySelectorAll('#ofPs button').forEach((x, i) => { i === p ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); x.classList.toggle('foi', i < p) }) };
        const grade = (l, atual, monta, campo) => `<div class="of-gr" role="group">${l.map(([id, n]) => `<button type="button" data-k="${campo}" data-v="${id}" aria-pressed="${atual === id}"><span class="mb">${BRASAO(monta(id))}</span><small>${n}</small></button>`).join('')}</div>`;
        const cores = (campo, atual, t) => `<p class="of-r">${t}<b>${CORES[atual] ? CORES[atual][0] : ''}</b></p><div class="of-cr" role="group" aria-label="${t}">${Object.entries(CORES).map(([k, c]) => `<button type="button" data-k="${campo}" data-v="${k}" aria-pressed="${atual === k}" aria-label="${c[0]}"><span class="mb">${BRASAO({ forma: b.forma, cor: k, simbolo: 'nada' })}</span></button>`).join('')}</div>`;
        const seg = () => b.cor2 || Object.keys(CORES).find(c => c !== b.cor), limpo = { ...b, ornamento: 'nenhum' };
        function opcoes(foco) {
          const O = Q('#ofO'), base = { ...b, ornamento: 'nenhum' };
          O.innerHTML = op === 'forma' ? grade(FORMAS, b.forma, id => ({ ...base, forma: id }), 'forma') : op === 'cor' ? cores('cor', b.cor, 'Cor do campo') + (b.divisao !== 'pleno' ? cores('cor2', seg(), 'Segunda cor') : '<p class="co-p co-nt">A segunda cor aparece quando o campo é dividido.</p>')
            : op === 'campo' ? grade(DIVISOES, b.divisao, id => ({ ...base, simbolo: 'nada', divisao: id, cor2: seg() }), 'divisao') : op === 'figura' ? grade(FIGURAS, b.simbolo, id => ({ ...base, simbolo: id }), 'simbolo') : grade(ORNATOS, b.ornamento, id => ({ ...b, ornamento: id }), 'ornamento');
          O.querySelectorAll('button').forEach(x => x.onclick = () => { const { k, v } = x.dataset; b[k] = v; if (k === 'divisao') b.cor2 = v === 'pleno' ? null : seg(); if (b.divisao !== 'pleno' && b.cor2 === b.cor) b.cor2 = Object.keys(CORES).find(c => c !== b.cor); SOM.tocar('toque', .6); mostra(); Q('#ofB').firstElementChild.classList.add('muda'); if (k === 'cor' || k === 'cor2') opcoes([k, v]); else O.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)) });
          if (foco) O.querySelector(`[data-k="${foco[0]}"][data-v="${foco[1]}"]`)?.focus({ preventScroll: true });
        }
        CD.abas(Q('#ofA'), Q('#ofO'), [['forma', 'Forma'], ['cor', 'Cor'], ['campo', 'Campo'], ['figura', 'Figura'], ['orn', 'Ornamento']], 'forma', id => { op = J.dataset.op = id; opcoes() });
        if (!corp) { Q('#ofN').oninput = e => { nome = e.target.value; Q('#ofE').textContent = ''; mostra() }; Q('#ofL').oninput = e => { lema = e.target.value; mostra() }; S.J.querySelectorAll('#ofPs button').forEach((x, i) => x.onclick = () => { SOM.tocar('troca', .5); vai(i) }) }
        if (!corp) { Q('#ofV').onclick = () => passo ? (SOM.tocar('troca', .5), vai(passo - 1)) : S.fecha(); Q('#ofK').onclick = () => { if (!passo && nome.trim().length < 3) { SOM.tocar('erro', .6); Q('#ofN').focus(); return aviso('Dê um nome de pelo menos 3 letras.') } SOM.tocar('troca', .5); vai(passo + 1); (passo === 2 ? Q('#ofP') : Q('#ofK')).focus({ preventScroll: true }) } }
        vai(corp ? 1 : 0); mostra(); Q('#ofX').onclick = S.fecha; Q('#ofC').onclick = () => { if (!corp && cel.matches && passo) return vai(passo - 1); S.fecha() };
        Q('#ofP').onclick = () => {
          const er = t => { Q('#ofE').textContent = t; SOM.tocar('erro', .7) }; if (corp) { corp.brasao = { ...b }; S.fecha(); SOM.tocar('confirma'); aviso('Brasão salvo.'); tudo({ foco: '#coRd' }); return }
          const n = nome.trim(); if (n.length < 3) return er('Dê um nome de pelo menos 3 letras.'); if (D.corps.some(c => igual(c.nome, n))) return er('Já existe uma Corporação com esse nome.');
          if (!gasta(CFG.custo)) return er(`Tempo insuficiente. O pulso precisa manter pelo menos ${SIS.fmtTempo(CFG.reserva)} depois de pagar.`);
          D.pendente = { nome: n, lema: lema.trim() || null, brasao: { ...b }, custo: CFG.custo }; D.recusada = null; D.esboco = null; S.fecha(); SOM.tocar('premio'); aviso(`<b>${esc(n)}</b> foi para análise.`); tudo({ pag: cel.matches ? 2 : 0, foco: '#coDs' });
        };
      }

      /* ================= com Corporação ================= */
      function dentro() {
        const m = D.minha, me = eu(), nPed = decide() ? D.pedidos.length : 0; el.classList.add('dentro'); el.classList.toggle('necro', necro(m)); el.classList.toggle('racha', necro(m) && !D.rachou); D.rachou = necro(m); if (!decide() && aba === 'pedidos') aba = 'membros';
        el.insertAdjacentHTML('beforeend', `
<section class="co-fi sis-janela" aria-labelledby="coNm">${CD.LUZ}<div class="corpo"><div class="gb">${BRASAO(m.brasao, { necro: necro(m), alt: `Brasão de ${esc(m.nome)}` })}</div>${selo(m)}<h2 id="coNm">${esc(m.nome)}</h2><div class="co-lm">${m.lema ? `<p class="co-lema">“${esc(m.lema)}”</p>` : ''}</div>
<p class="co-mt"><b>${CARGO[me.c]}</b> · <span class="co-qt">${m.membros.length}</span> de ${CFG.maxMembros} membros</p>${necro(m) ? '<p class="co-al">A Companhia classificou esta Corporação como terrorista por violar o código de regras.</p>' : ''}
<div class="co-id"><small>Código de identificação</small><b>${m.codigo}</b><button type="button" id="coCp">Copiar</button></div>${lider() ? `<div class="co-lk"><button type="button" id="coLe">${m.lema ? 'Trocar o lema' : 'Pôr um lema'}</button><button type="button" id="coRd">Redesenhar o brasão</button></div>` : ''}</div></section>
<section class="co-ch${lider() ? ' lid' : ''} sis-janela" aria-labelledby="coT2">${CD.LUZ}${CD.cab('Chat', '', 'coT2')}${lider() ? `<button type="button" class="co-pa" id="coPa">Papel de parede</button>` : ''}<div class="corpo" id="coCh"></div></section>
<section class="co-pn sis-janela" aria-label="Gestão da Corporação">${CD.LUZ}<div class="corpo"><div id="coAb"></div><div class="co-pl" id="coPl"></div></div></section>
<section class="co-ms sis-janela" aria-labelledby="coT4">${CD.LUZ}${CD.cab('Mais', '', 'coT4')}<div class="corpo"></div></section>`);
        const [a, b, c, d] = el.querySelectorAll('section'); PG = SIS.paginas(el, [[a, 'Brasão'], [b, 'Chat'], [c, 'Membros'], [d, 'Mais', { aviso: !!nPed }]]);
        el.querySelector('#coCp').onclick = async e => { const x = e.currentTarget; try { await navigator.clipboard.writeText(m.codigo) } catch { SOM.tocar('erro', .6); const g = document.createRange(); g.selectNodeContents(x.previousElementSibling); const l = getSelection(); l.removeAllRanges(); l.addRange(g); return aviso('O navegador não deixou copiar. O código ficou selecionado.') } x.textContent = 'Copiado'; SOM.tocar('confirma', .6); diz('Código copiado.'); depois(() => { if (x.isConnected) x.textContent = 'Copiar' }, 1800) };
        if (lider()) { el.querySelector('#coLe').onclick = lemaEd; el.querySelector('#coRd').onclick = () => oficina(m); el.querySelector('#coPa').onclick = () => janela('parede') }
        chat();
        const defs = [['membros', 'Membros'], ...(decide() ? [['pedidos', `Pedidos${nPed ? ` <b class="n">${nPed}</b>` : ''}`]] : []), ['cartas', 'Cartas'], ['recrutar', 'Recrutar'], ['mais', 'Mais']];
        sP = null; const Pl = el.querySelector('#coPl'); soltas.push(() => sP && sP());
        const pinta = id => { sP && sP(); aba = id; sP = P[id](Pl) || null };
        const arma = () => { if (cel.matches) { sP && sP(); el.querySelector('#coAb').innerHTML = ''; sP = P.membros(Pl) || null } else CD.abas(el.querySelector('#coAb'), Pl, defs, aba, pinta) };
        cel.addEventListener('change', arma); soltas.push(() => cel.removeEventListener('change', arma)); arma(); P.mais(d.querySelector('.corpo'), true);
      }
      /* no celular (e o papel de parede no computador) cada parte abre numa janela por cima */
      const TIT = { pedidos: 'Pedidos de entrada', cartas: 'Transferir carta', recrutar: 'Recrutar', parede: 'Papel de parede', rivais: 'Corporações rivais', jogos: 'Jogos coletivos', regras: 'Código da Companhia', sair: 'Sair da Corporação', risco: 'Necro-Corporação', gerir: 'Gerir membro', convidar: 'Convidar um Record' };
      function janela(id, arg) {
        let s = null; const S = CD.sobre({ cls: 'co-veu', rotulo: TIT[id], html: `<section class="co-jn sis-janela j-${id}">${CD.LUZ}${CD.cab(TIT[id])}<button type="button" class="co-x" aria-label="Fechar">×</button><div class="corpo co-pl"></div></section>`, aoFechar: () => { s && s(); S && S.solta && S.solta(); if (S && S.sujo) { const k = [...el.querySelectorAll('.pg-abas button')].findIndex(x => x.getAttribute('aria-selected') === 'true'); setTimeout(() => tudo({ pag: Math.max(0, k), foco: '.co-ms [data-j=pedidos]' }), 0) } } });
        S.J.querySelector('.co-x').onclick = S.fecha; s = P[id](S.J.querySelector('.co-pl'), arg, S) || null; soltas.push(() => { if (S.viva()) S.v.remove(), SIS.inerte(false) }); return S;
      }
      function lemaEd() {
        const B = el.querySelector('.co-lm'), m = D.minha; el.querySelector('#coLe').disabled = true; B.innerHTML = `<form class="co-lf"><input class="co-in" maxlength="90" aria-label="Lema da Corporação" placeholder="Uma frase para o brasão" value="${esc(m.lema || '')}" autocomplete="off"><div><button type="submit">Salvar</button><button type="button">Cancelar</button></div></form>`;
        const I = B.querySelector('input'), F = B.firstElementChild, volta = () => tudo({ foco: '#coLe' }); I.focus(); F.onsubmit = e => { e.preventDefault(); m.lema = I.value.trim() || null; SOM.tocar('confirma', .7); volta() }; F.querySelector('[type=button]').onclick = volta; F.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); volta() } };
      }

      /* ---------- chat ---------- */
      function chat() {
        const B = el.querySelector('#coCh'), m = D.minha, fala = c => { const p = c.eu ? eu() : m.membros.find(x => x.id === c.de) || { n: 'Record', c: 'membro' }; return `<li class="co-msg${c.eu ? ' eu' : ''}">${c.eu ? '' : inicialDe(p.n)}<div>${c.eu ? '<span class="so-leitor">Você: </span>' : `<b>${esc(p.n)}${p.c !== 'membro' ? ` <small>${CARGO[p.c]}</small>` : ''}</b>`}<p>${esc(c.t)}</p><time>${c.h}</time></div></li>` };
        B.innerHTML = `<div class="pp co-fl"><ul class="pp-l" aria-label="Mensagens" ${cel.matches ? '' : 'tabindex="0"'}>${D.chat.map(fala).join('')}</ul>${D.chat.length ? '' : vazio('Ninguém falou ainda', 'A primeira mensagem pode ser a sua.')}<div class="pp-n lt-n" hidden></div></div><form class="co-ev" autocomplete="off"><input class="co-in" maxlength="300" value="${esc(D.msg || '')}" aria-label="Mensagem para a Corporação" placeholder="Escreva uma mensagem"><button type="submit" aria-label="Enviar" aria-disabled="true">${ICONE.seta}</button></form><p class="co-er" role="alert"></p><p class="co-er cta" aria-hidden="true"></p>`;
        const F = B.querySelector('form'), I = F.querySelector('input'), E = F.querySelector('button'), Er = B.querySelector('.co-er'), Ct = B.querySelector('.cta'), L = B.querySelector('.pp-l'), pp = emPaginas(B.querySelector('.pp'), { doFim: true }); soltas.push(pp.solta); let ult = 0; if (D.msg) E.setAttribute('aria-disabled', 'false');
        I.oninput = () => { D.msg = I.value; E.setAttribute('aria-disabled', !I.value.trim()); const f = 300 - I.value.length; Er.textContent = ''; Ct.textContent = f <= 20 ? `${f} letras restantes` : ''; if (f === 20 || !f) diz(`${f} letras restantes.`) };
        F.onsubmit = e => { e.preventDefault(); const t = I.value.trim(); if (!t) return; if (Date.now() - ult < 1500) { Er.textContent = 'Espere um instante antes de mandar outra mensagem.'; SOM.tocar('erro', .5); return } ult = Date.now(); const d = new Date(), c = { eu: true, t, h: d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }; D.chat.push(c); D.chat = D.chat.slice(-60); B.querySelector('.co-vz')?.remove(); L.insertAdjacentHTML('beforeend', fala(c)); L.lastElementChild.classList.add('nova'); while (L.children.length > 60) L.firstElementChild.remove(); I.value = ''; I.oninput(); SOM.tocar('link', .6); diz('Mensagem enviada.'); pp.mede('fim'); I.focus() };
      }

      /* ---------- as partes: servem à janela da direita e às janelas do celular ---------- */
      const refaz = (id, S, foco) => { if (S && S.viva && S.viva()) S.fecha(); const pg = cel.matches ? [...el.querySelectorAll('.pg-abas button')].findIndex(x => x.getAttribute('aria-selected') === 'true') : 0; tudo({ pag: Math.max(0, pg), foco }) };
      const P = {
        membros(B) {
          const m = D.minha, ord = { lider: 0, vice: 1, membro: 2 };
          B.innerHTML = lista([...m.membros].sort((a, b) => ord[a.c] - ord[b.c]).map(p => `<li class="co-mb c-${p.c}">${inicialDe(p.n)}<div><b>${esc(p.n)}${p.eu ? ' <small>você</small>' : ''}</b><small>${CARGO[p.c]} · desde ${mes(p.em)}</small></div>${lider() && !p.eu ? `<button type="button" class="co-g" data-g="${p.id}" aria-label="Gerir ${esc(p.n)}">Gerir</button>` : ''}</li>`), 'co-mbs', 'Membros') + `<div class="co-pe">${bt('coCv2', 'Convidar', '', m.membros.length >= CFG.maxMembros ? 'aria-disabled="true"' : '')}</div>`;
          const p = emPaginas(B.querySelector('.pp')); B.querySelectorAll('[data-g]').forEach(b => b.onclick = () => janela('gerir', b.dataset.g)); B.querySelector('#coCv2').onclick = () => m.membros.length >= CFG.maxMembros ? (SOM.tocar('erro', .6), aviso(`A Corporação já tem ${CFG.maxMembros} membros.`)) : janela('convidar'); return p.solta;
        },
        gerir(B, id, S) {
          const m = D.minha, p = m.membros.find(x => x.id === id);
          const base = () => { B.innerHTML = `<div class="co-qm">${inicialDe(p.n)}<div><b>${esc(p.n)}</b><small>${CARGO[p.c]} · desde ${dia(p.em)}</small></div></div><div class="co-pil">${bt('g1', p.c === 'membro' ? 'Tornar vice-líder' : 'Tornar membro')}${bt('g2', 'Passar a liderança')}${bt('g3', 'Remover', 'perigo')}</div>`;
            B.querySelector('#g1').onclick = () => { p.c = p.c === 'membro' ? 'vice' : 'membro'; SOM.tocar('confirma'); aviso(`${esc(p.n)} agora é ${CARGO[p.c].toLowerCase()}.`); refaz('membros', S, `[data-g="${p.id}"]`) };
            B.querySelector('#g2').onclick = () => certeza(`Passar a liderança para ${esc(p.n)}?`, 'Você vira vice-líder e só a nova liderança pode devolver o cargo.', 'Passar', () => { eu().c = 'vice'; p.c = 'lider'; aviso(`${esc(p.n)} agora lidera a Corporação.`) });
            B.querySelector('#g3').onclick = () => certeza(`Remover ${esc(p.n)}?`, 'Para voltar, será preciso um novo pedido ou convite.', 'Remover', () => { m.membros = m.membros.filter(x => x !== p); aviso(`${esc(p.n)} saiu da Corporação.`) }) };
          const certeza = (t, x, ok, f) => { B.innerHTML = `<h3>${t}</h3><p class="co-p" id="gT">${x}</p><div class="co-bts">${bt('gN', 'Voltar', '', 'aria-describedby="gT"')}${bt('gS', ok, 'sim')}</div>`; B.querySelector('#gN').onclick = () => { base(); B.querySelector('button').focus() }; B.querySelector('#gS').onclick = () => { SOM.tocar('confirma'); f(); refaz('membros', S, '#coCv2') }; B.querySelector('#gN').focus() };
          base();
        },
        convidar(B, _, S) {
          const m = D.minha, pinta = (er = '', ok = '') => {
            B.innerHTML = `<form id="cvF" autocomplete="off"><label for="cvN">Nome do personagem</label><div class="co-jn2"><input class="co-in" id="cvN" maxlength="40">${bt('cvB', 'Convidar', 'sim', 'aria-disabled="true"').replace('type="button"', 'type="submit"')}</div><p class="co-er${ok ? ' ok' : ''}" role="alert">${er || ok}</p></form>${decide() ? '' : '<p class="co-p">O seu convite passa pelo líder ou pelo vice-líder antes da entrada.</p>'}<h3>Convites enviados</h3>${D.enviados.length ? lista(D.enviados.map(v => `<li class="co-mb">${inicialDe(v.para)}<div><b>${esc(v.para)}</b><small>por ${esc(v.de)}</small></div>${v.de === EST.nome || decide() ? `<button type="button" class="co-g" data-c="${v.id}" aria-label="Cancelar o convite de ${esc(v.para)}">Cancelar</button>` : ''}</li>`), 'co-mbs') : '<p class="co-p">Nenhum convite esperando resposta.</p>'}`;
            const I = B.querySelector('#cvN'), pp = B.querySelector('.pp') && emPaginas(B.querySelector('.pp')); pp && soltas.push(pp.solta); I.oninput = () => B.querySelector('#cvB').setAttribute('aria-disabled', I.value.trim().length < 2); if (!cel.matches || er || ok) I.focus();
            B.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { D.enviados = D.enviados.filter(v => v.id !== b.dataset.c); SOM.tocar('fecha', .6); pinta('', 'Convite cancelado.') });
            B.querySelector('#cvF').onsubmit = e => { e.preventDefault(); const n = I.value.trim(); if (n.length < 2) return; const ruim = t => { SOM.tocar('erro', .7); pinta(t); B.querySelector('#cvN').value = n; B.querySelector('#cvN').oninput() };
              if (igual(n, EST.nome) || m.membros.some(p => igual(p.n, n))) return ruim('Esse Record já faz parte desta Corporação.'); if (D.corps.some(c => c.membros.some(p => igual(p.n, n)))) return ruim('Esse Record já faz parte de uma Corporação.');
              const a = LIVRES.find(x => igual(x, n)); if (!a) return ruim('Nenhum Record encontrado com esse nome.'); if (D.enviados.some(v => v.para === a)) return ruim('Esse Record já tem um convite pendente desta Corporação.');
              D.enviados.push({ id: 'e' + Date.now(), para: a, de: EST.nome }); SOM.tocar('confirma'); pinta('', `Convite enviado para ${esc(a)}.`) };
          }; pinta();
        },
        pedidos(B, _, S) {
          B.innerHTML = D.pedidos.length ? lista(D.pedidos.map(p => `<li class="co-pd"><div class="co-qm">${inicialDe(p.n)}<div><b>${esc(p.n)}</b><small>${p.origem === 'convite' ? `Convite de ${esc(p.por)}` : 'Pelo código'} · ${dia(p.em)}</small></div></div><dl><div><dt>No DEVO desde</dt><dd>${dia(p.desde)}</dd></div><div><dt>Deadly Votes</dt><dd>${p.dv[0]}, sobreviveu a ${p.dv[1]}</dd></div><div><dt>Cartas</dt><dd>${p.cartas}</dd></div><div><dt>Segunda aparência</dt><dd>${p.ap ? esc(p.ap) : 'Não tem'}</dd></div></dl><div class="co-duo">${bt('', 'Aprovar', 'sim', `data-s="${p.id}" aria-label="Aprovar ${esc(p.n)}"`)}${bt('', 'Recusar', '', `data-n="${p.id}" aria-label="Recusar ${esc(p.n)}"`)}</div></li>`), 'co-pds', 'Pedidos de entrada') : vazio('Nenhum pedido', 'Quando alguém usar o código da Corporação, o pedido aparece aqui.');
          const pp = emPaginas(B.querySelector('.pp') || B), age = (id, sim) => {
            const p = D.pedidos.find(x => x.id === id), m = D.minha; if (sim && m.membros.length >= CFG.maxMembros) { SOM.tocar('erro', .7); return aviso(`A Corporação já tem ${CFG.maxMembros} membros.`) } D.pedidos = D.pedidos.filter(x => x !== p);
            if (sim) { m.membros.push({ id: 'm' + Date.now(), n: p.n, c: 'membro', em: Date.now() }); SOM.tocar('confirma'); aviso(`<b>${esc(p.n)}</b> entrou na Corporação.`) } else { SOM.tocar('fecha', .6); aviso(`O pedido de ${esc(p.n)} foi recusado.`) }
            pp.solta(); const n = D.pedidos.length, tb = el.querySelector('#coPl-pedidos'), q = el.querySelector('.co-qt'); if (tb) tb.innerHTML = `Pedidos${n ? ` <b class="n">${n}</b>` : ''}`; if (q) q.textContent = m.membros.length;
            const novo = P.pedidos(B, _, S); if (S) { S.sujo = true; S.solta = novo } else sP = novo; const f = B.querySelector('[data-s]') || B.querySelector('.co-vz'); if (f) { if (!f.matches('button')) f.tabIndex = -1; f.focus({ preventScroll: true }) }
          };
          B.querySelectorAll('[data-s]').forEach(b => b.onclick = () => age(b.dataset.s, true)); B.querySelectorAll('[data-n]').forEach(b => b.onclick = () => age(b.dataset.n, false)); return pp.solta;
        },
        cartas(B, _, S) {
          let para = null, qual = null, conf = false; const outros = D.minha.membros.filter(p => !p.eu), C = CASA.E.cartas, PRESA = 'xadrez_rainha', resta = () => Math.max(0, CFG.porDia - D.hoje);
          const pinta = foco => {
            const rol = B.querySelector('.co-rol')?.scrollTop || 0, lado = B.querySelector('.co-ct')?.scrollLeft || 0, lp = B.querySelector('.co-pq')?.scrollLeft || 0, ids = Object.keys(C).filter(id => C[id] > 0), c = qual && CARTA(qual), d = outros.find(p => p.id === para);
            B.innerHTML = !outros.length ? vazio('Ninguém para receber', 'As cartas só circulam entre membros.') : !ids.length ? vazio('Sem cartas', 'Você não tem cartas para transferir.') : `<div class="co-rol"><p class="of-r">Qual carta<b>${resta()} de ${CFG.porDia} hoje</b></p><ul class="co-ct">${ids.map(id => `<li><button type="button" data-q="${id}" aria-pressed="${qual === id}" ${id === PRESA ? 'aria-disabled="true"' : ''} aria-label="${CARTA(id).n}, ${C[id]} ${C[id] === 1 ? 'cópia' : 'cópias'}${id === PRESA ? ', presa no Salão das Máscaras' : ''}">${CARTA_MINI(CARTA(id), `../../../../../public/images/cartas/${CARTA(id).art || id}/arte-256.webp`)}<i>${id === PRESA ? ICONE.cadeado : '×' + C[id]}</i></button></li>`).join('')}</ul>
<p class="of-r">Para quem</p><div class="co-pq" role="group" aria-label="Para quem">${outros.map(p => `<button type="button" data-p="${p.id}" aria-pressed="${para === p.id}">${esc(p.n)}</button>`).join('')}</div>
<div class="co-ut"><p class="of-r">Últimas transferências</p>${D.transf.slice(0, 3).map(t => `<p><b>${CARTA(t.c).n}</b><small>${esc(t.de)} para ${esc(t.para)} · ${dia(t.em).replace(/ \d+$/, '')}</small></p>`).join('') || '<p>Nada ainda.</p>'}</div></div>
<p class="co-ru" id="ctR" aria-live="polite">${c && d ? `<b>${c.n}</b> vai para <b>${esc(d.n)}</b>${conf ? '. A carta sai do seu inventário na hora.' : ''}` : c ? 'Escolha um membro' : 'Escolha uma carta'}</p><div class="co-bts">${conf ? bt('ctN', 'Voltar') : ''}${bt('ctT', conf ? 'Confirmar' : 'Transferir', 'sim', 'aria-describedby="ctR" ' + (!c || !d || !resta() ? 'aria-disabled="true"' : ''))}</div>`;
            B.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (b.dataset.q === PRESA) { SOM.tocar('erro', .6); return aviso('Essa carta está presa no Salão das Máscaras.') } qual = qual === b.dataset.q ? null : b.dataset.q; conf = false; SOM.tocar('toque', .6); pinta(`[data-q="${b.dataset.q}"]`) }); B.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { para = b.dataset.p; conf = false; SOM.tocar('toque', .6); pinta(`[data-p="${para}"]`) });
            const t = B.querySelector('#ctT'); if (t) t.onclick = () => { if (t.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .6); if (!resta()) aviso(`Limite de ${CFG.porDia} transferências por dia atingido.`); return } if (!conf) { conf = true; return pinta('#ctT') } C[qual]--; if (!C[qual]) delete C[qual]; D.hoje++; D.transf.unshift({ c: qual, de: EST.nome, para: d.n, em: Date.now() }); SOM.tocar('confirma'); aviso(`<b>${c.n}</b> foi para ${esc(d.n)}.`); qual = null; conf = false; pinta('[data-q]') }; const n = B.querySelector('#ctN'); if (n) n.onclick = () => { conf = false; pinta('#ctT') };
            const R = B.querySelector('.co-rol'); if (R) { const F = B.querySelector('.co-ct'), v = () => F.classList.toggle('tem', F.scrollWidth - F.clientWidth - F.scrollLeft > 6); F.onscroll = v; if (ids.length > 8) F.classList.add('tem', 'mt'); requestAnimationFrame(v); R.scrollTop = rol; B.querySelector('.co-ct').scrollLeft = lado; B.querySelector('.co-pq').scrollLeft = lp } if (foco) B.querySelector(foco)?.focus({ preventScroll: true });
          }; pinta();
        },
        recrutar(B, _, S) {
          if (!decide()) { B.innerHTML = vazio('Só líder e vice-líder', 'Eles publicam o anúncio no Salão das Máscaras. Você pode convidar Records em Membros.'); return }
          if (D.anunciou) { B.innerHTML = vazio('Anúncio publicado', 'Já está no Salão das Máscaras, com o código da Corporação. Amanhã você pode publicar outro.'); return }
          B.innerHTML = `<form class="co-rc" autocomplete="off"><p class="co-p">O anúncio vai para o Salão das Máscaras com o código ${D.minha.codigo}. Um por dia.</p><label for="rcT">Título</label><input class="co-in" id="rcT" maxlength="80" placeholder="Quem vocês procuram"><label for="rcX">Texto</label><textarea class="co-in" id="rcX" maxlength="480" rows="5" placeholder="O que oferecem e o que esperam"></textarea><div class="co-bts">${bt('rcB', 'Publicar', 'sim', 'aria-disabled="true"').replace('type="button"', 'type="submit"')}</div></form>`;
          const t = B.querySelector('#rcT'), x = B.querySelector('#rcX'), ok = () => t.value.trim().length > 2 && x.value.trim().length > 2, pinta = () => { D.anuncio = [t.value, x.value]; B.querySelector('#rcB').setAttribute('aria-disabled', !ok()) }; if (D.anuncio) [t.value, x.value] = D.anuncio; t.oninput = x.oninput = pinta; pinta();
          B.querySelector('form').onsubmit = e => { e.preventDefault(); if (!ok()) return SOM.tocar('erro', .6); D.anunciou = true; D.anuncio = null; SOM.tocar('confirma'); aviso('Anúncio publicado no Salão das Máscaras.'); if (S) return S.fecha(); P.recrutar(B); const z = B.querySelector('.co-vz'); z.tabIndex = -1; z.focus({ preventScroll: true }) };
        },
        parede(B, _, S) {
          const m = D.minha; let sel = m.papel, prop = sel && sel.startsWith('data:') ? sel : null; const nome = () => !sel ? 'Fundo do Sistema' : sel.startsWith('data:') ? 'Imagem do aparelho' : PAPEIS.find(p => p[0] === sel)[1];
          const pinta = foco => {
            B.innerHTML = `<div class="pa-v">${sel ? `<i style="background-image:url('${PAREDE(sel)}')"></i>` : ''}<b>${nome()}</b>${sel === m.papel ? '<small>Em uso</small>' : ''}</div><div class="pa-g" role="group" aria-label="Papéis de parede">${PAPEIS.map(([id, n]) => `<button type="button" data-w="${id}" aria-pressed="${sel === id}" aria-label="${n}"><i style="background-image:url('${PAREDE(id)}')"></i><small>${n.split(' ')[0]}</small></button>`).join('')}<button type="button" class="tx" data-w="" aria-pressed="${!sel}">Fundo do Sistema</button><button type="button" class="tx" id="paA" aria-pressed="${!!sel && sel.startsWith('data:')}" ${prop ? `style="background-image:url('${prop}')"` : ''}><span>Do aparelho</span></button><input type="file" id="paF" accept="image/jpeg,image/png,image/webp" hidden></div><p class="co-er" role="alert" id="paE"></p><div class="co-bts">${bt('paN', 'Cancelar')}${bt('paS', 'Usar este', 'sim', sel === m.papel ? 'aria-disabled="true"' : '')}</div>`;
            B.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { sel = b.dataset.w || null; SOM.tocar('toque', .6); pinta(`[data-w="${b.dataset.w}"]`) }); const F = B.querySelector('#paF'); B.querySelector('#paA').onclick = () => F.click();
            F.onchange = () => { const f = F.files[0]; if (!f) return; const im = new Image(), u = URL.createObjectURL(f), er = () => { B.querySelector('#paE').textContent = 'Esse arquivo não é uma imagem que dê para usar. Tente JPEG, PNG ou WebP.'; URL.revokeObjectURL(u) }; im.onerror = er; im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); sel = prop = cv.toDataURL('image/jpeg', .82); SOM.tocar('confirma', .7); pinta('#paA') }; im.src = u };
            B.querySelector('#paN').onclick = S.fecha; B.querySelector('#paS').onclick = () => { if (sel === m.papel) return; m.papel = sel; S.fecha(); SOM.tocar('tema', .7); parede(true); aviso('Papel de parede trocado para todos os membros.') }; if (foco) B.querySelector(foco)?.focus({ preventScroll: true });
          }; pinta();
        },
        risco(B, { c, vai }, S) { B.innerHTML = `<h3>${esc(c.nome)}</h3><p class="co-al" id="rkT">A Companhia de Despertados classificou esta Corporação como terrorista. Entrar numa Necro-Corporação é por sua conta e risco.</p><div class="co-bts">${bt('rkN', 'Voltar', '', 'aria-describedby="rkT"')}${bt('rkS', 'Aceitar convite', 'sim')}</div>`; B.querySelector('#rkN').onclick = S.fecha; B.querySelector('#rkS').onclick = () => { S.fecha(); vai() }; B.querySelector('#rkN').focus() },
        rivais(B) { const r = D.minha.rivais.map(id => D.corps.find(c => c.id === id)); B.innerHTML = r.length ? `<ul class="co-rv">${r.map(c => `<li><span class="mb">${BRASAO(c.brasao, { necro: necro(c) })}</span><div><b>${esc(c.nome)}</b><small>${necro(c) ? 'Necro-Corporação' : 'Corporação oficial'}</small></div></li>`).join('')}</ul>` : vazio('Nenhuma rivalidade registrada', 'Tome cuidado com as Corporações Rivais e com as Corporações Globais.') },
        jogos(B) { const n = D.minha.membros.length; B.innerHTML = `<ul class="co-jg">${JOGOS.map(j => `<li><b>${j.titulo}</b><em>Em breve</em><p>${j.d}</p><small>${n >= j.min ? 'Vocês já têm membros suficientes' : j.min - n === 1 ? 'Falta 1 membro' : `Faltam ${j.min - n} membros`} (mínimo de ${j.min})</small></li>`).join('')}</ul>` },
        regras(B) { B.innerHTML = '<div class="co-rg"></div>'; return CD.leitor(B.firstElementChild, REGRAS.artigos.map(a => { const [n, ...r] = a.split('. '); return `<p class="junto"><b>${n}.</b> ${r.join('. ')}</p>` }).join('') + '<p class="junto">Quando essas regras são violadas, a Corporação passa a ser classificada como terrorista: uma Necro-Corporação.</p>', REGRAS.titulo) },
        sair(B, _, S) {
          const m = D.minha, so = m.membros.length < 2, tr = lider() && !so; B.innerHTML = `<h3>Sair desta Corporação?</h3><p class="co-p" id="srT">${tr ? 'Passe a liderança para outro membro antes de sair.' : so ? 'Você é o último membro: ao sair, a Corporação se dissolve e o código deixa de valer.' : 'Você perde o chat, as trocas entre membros e os jogos coletivos. Para voltar, precisará de um novo pedido.'}</p><div class="co-bts">${bt('srN', 'Ficar', '', 'aria-describedby="srT"')}${tr ? '' : bt('srS', 'Sair', 'sim')}</div>`;
          B.querySelector('#srN').onclick = S.fecha; B.querySelector('#srN').focus(); const s = B.querySelector('#srS'); if (s) s.onclick = () => { m.membros = m.membros.filter(p => !p.eu); if (so) D.corps = D.corps.filter(c => c !== m); Object.assign(D, { minha: null, pedidos: [], enviados: [], chat: [], transf: [], msg: '', anuncio: null, anunciou: false }); S.fecha(); SOM.tocar('fecha'); el.classList.remove('necro'); tudo({ foco: 'h1' }); aviso('Você saiu da Corporação.') };
        },
        mais(B, todos) {
          const n = decide() ? D.pedidos.length : 0, it = [...(todos ? [...(decide() ? [['pedidos', 'Pedidos', n ? `${n} esperando resposta` : 'Nenhum agora', n]] : []), ['cartas', 'Cartas', 'Transferir para um membro'], ['recrutar', 'Recrutar', 'Anunciar no Salão das Máscaras'], ...(lider() ? [['parede', 'Papel de parede', 'O fundo de todos os membros']] : [])] : []), ['rivais', 'Rivais', D.minha.rivais.length ? `${D.minha.rivais.length} ${D.minha.rivais.length === 1 ? 'registrada' : 'registradas'}` : 'Nenhuma registrada'], ['jogos', 'Jogos coletivos', 'Em breve'], ['regras', 'Código da Companhia', 'As regras de toda Corporação'], ['melissa', 'Chamar a Companhia', 'Melissa explica as Corporações'], ['sair', 'Sair da Corporação', '']];
          B.innerHTML = `<ul class="co-mais" style="--l:${Math.ceil((it.length - 1) / 2)}">${it.map(([id, t, s, k]) => `<li><button type="button" data-j="${id}"><i class="ic" aria-hidden="true"><img src="${id === 'melissa' ? 'melissa/confiante' : 'img-corp/ic-' + id}.webp" alt=""></i><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${k ? `<b class="n">${k}</b>` : ''}${ICONE.seta}</button></li>`).join('')}</ul>`;
          B.querySelectorAll('[data-j]').forEach(b => b.onclick = () => b.dataset.j === 'melissa' ? chamada() : janela(b.dataset.j));
        },
      };

      /* ================= a chamada da Melissa ================= */
      let naChamada = false;
      function chamada() {
        if (naChamada) return; naChamada = true; let vista = false; try { vista = localStorage.getItem('devo-corp-melissa') === '1' } catch { } let cobrou = vista;
        const gen = (window.BONECO_EU && BONECO_EU.rosto === 'menina') ? 'a' : 'o', tx = t => t.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (m, o, a) => gen === 'a' ? a : o);
        const marca = t => { let r = '', k = 0; esc(t).split('*').forEach((p, i) => r += i % 2 ? `<strong>${p}</strong>` : p); return r }, fila = [...CENA]; let n = 0, tm = 0, inteiro = true, fig = false, pose = '';
        const S = CD.sobre({ cls: 'au-veu co-cham', trava: true, rotulo: 'Chamada da Companhia de Despertados', foco: '#mlS', aoFechar: () => { clearInterval(tm); naChamada = false; try { localStorage.setItem('devo-corp-melissa', '1') } catch { } }, html: `<div class="ml-fx" aria-hidden="true"></div><p class="ml-k">Companhia de Despertados</p>${vista || EST.papel !== 'jogador' ? '<button type="button" class="au-pula" id="mlP">Pular</button>' : ''}<div class="ml-fig" id="mlG" aria-hidden="true"><img alt=""><i></i></div><section class="au-caixa sis-janela">${CD.LUZ}<p class="au-nome" id="mlN"></p><p class="au-fala" id="mlF" aria-live="polite"></p><div class="ml-esc" id="mlE"></div><div class="au-pe">${bt('mlS', 'Continuar', 'sim')}</div></section>` });
        const Q = s => S.J.querySelector(s), Cx = Q('.au-caixa'), ro = new ResizeObserver(() => S.J.style.setProperty('--cxh', Cx.offsetHeight + 'px')); ro.observe(Cx);
        S.J._esc = () => Q('#mlP') ? S.fecha() : 0; const fim = () => { ro.disconnect(); S.fecha() };
        const completa = () => { clearInterval(tm); inteiro = true; const s = fila[n]; const F = Q('#mlF'); if (!F.children[1]) quadro(tx(s.n || s.t)); F.lastChild.innerHTML = marca(tx(s.n || s.t)) }, quadro = t => { const F = Q('#mlF'); F.innerHTML = '<span class="so-leitor"></span><span aria-hidden="true"></span>'; F.firstChild.textContent = t.replace(/\*/g, '') };
        const pinta = () => {
          const s = fila[n]; if (!s) return fim(); const E = Q('#mlE'); E.innerHTML = ''; Q('#mlS').hidden = !!s.esc; Cx.classList.toggle('narra', !!s.n);
          if (s.esc) { Q('#mlN').textContent = 'Você'; Q('#mlF').textContent = ''; E.innerHTML = s.esc.map(([t], i) => `<button type="button" data-i="${i}">${t}</button>`).join(''); E.querySelectorAll('button').forEach(b => b.onclick = () => { SOM.tocar('seleciona', .7); fila.splice(n + 1, 0, ...s.esc[+b.dataset.i][1]); n++; pinta(); if (fila[n]) Q('#mlS').focus({ preventScroll: true }) }); E.firstElementChild.focus({ preventScroll: true }); return }
          const G = Q('#mlG'); if (s.holo === 'materializa') { fig = true; pose = 'sorriso'; G.firstElementChild.src = 'melissa/sorriso.webp'; G.className = 'ml-fig liga'; SOM.tocar('abre', .8) } if (s.holo === 'encerra') { G.className = 'ml-fig desliga'; SOM.tocar('fecha', .8) }
          if (s.p && s.p !== pose) { pose = s.p; G.firstElementChild.src = `melissa/${pose}.webp`; G.classList.remove('troca'); void G.offsetWidth; G.classList.add('troca') }
          if (s.multa && !cobrou) { cobrou = true; SIS.ganhaTempo(-Math.min(CFG.multa, EST.tempoMin)); try { localStorage.setItem('devo-corp-melissa', '1') } catch { } SOM.tocar('erro', .8); SIS.toast(`− ${SIS.fmtTempo(CFG.multa)}`) }
          Q('#mlN').textContent = s.p ? 'Melissa' : ''; Q('#mlS span').textContent = n === fila.length - 1 ? 'Fechar' : 'Continuar'; const t = tx(s.n || s.t), puro = t.replace(/\*/g, ''); quadro(t); { const px = fila.slice(n + 1).flatMap(x => x.p || (x.esc || []).map(e => (e[1][0] || {}).p)).filter(p => p && p !== pose)[0]; if (px) new Image().src = `melissa/${px}.webp` } if (calmo.matches || document.documentElement.classList.contains('foto')) return completa();
          inteiro = false; const F = Q('#mlF'); let k = 0; clearInterval(tm); tm = setInterval(() => { k += 2; let r = '', falta = k; t.split('*').forEach((p, i) => { if (falta <= 0) return; const x = esc(p.slice(0, falta)); falta -= p.length; r += i % 2 ? `<strong>${x}</strong>` : x }); F.lastChild.innerHTML = r; if (k >= puro.length) completa() }, 24);
        };
        const segue = () => { if (!inteiro) return completa(); n++; SOM.tocar('passa', .4); pinta() };
        Q('#mlS').onclick = segue; if (Q('#mlP')) Q('#mlP').onclick = fim; pinta(); return S;
      }

      tudo();
      let vista = false; try { vista = localStorage.getItem('devo-corp-melissa') === '1' } catch { }
      if (q.has('chamada') || (!vista && !q.has('semaviso') && !q.has('foto'))) depois(() => { const S = chamada(), salto = +q.get('chamada') || 0; for (let i = 0; i < salto && S; i++) { const e = S.J.querySelector('.ml-esc button'); if (e) e.click(); else { S.J.querySelector('#mlS').click(); if (!calmo.matches && !document.documentElement.classList.contains('foto')) S.J.querySelector('#mlS').click() } } }, 500);
      return () => { viva = false; T.forEach(clearTimeout); limpaPartes() };
    }
  };
})();
