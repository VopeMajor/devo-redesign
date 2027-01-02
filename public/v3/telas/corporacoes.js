/* Corporações · o registro: entrar por código, pedido, convites, fundar, redesenhar o brasão, lema, chat, membros e cargos,
   convidar, pedidos, transferir carta, recrutar no Salão, papel de parede, rivais, jogos coletivos, código da Companhia, sair e
   a chamada da Melissa. Quem decide tudo é o servidor (/api/corporacoes): aqui só se mostra o que ele conta (D) e se pede
   (PONTE.corp), e cada resposta já traz o estado novo. O papel da equipe (aprovar, classificar) fica na Mesa. */
(function () {
  const { SOM, ICONE, EST, calmo } = SIS, { FORMAS, CORES, DIVISOES, FIGURAS, ORNATOS, CARGO, ALFABETO, PAPEIS } = CORP, { cru } = PONTE;
  // o que vem do servidor já chega limpo; o que se digita aqui passa por esc() (limpar duas vezes dá no mesmo)
  const esc = s => PONTE.limpa(cru(s));
  const dia = ms => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'short', year: 'numeric' }).format(ms).replace(/\./g, '').replace(/ de /g, ' ');
  const mes = ms => dia(ms).replace(/^\d+ /, '');
  const RE = new RegExp(`^CRP-[${ALFABETO}]{4}-[${ALFABETO}]{4}$`), casas = t => { const s = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return (s.startsWith('CRP') ? s.slice(3) : s).slice(0, 8) };
  const PAREDE = id => id && (id.startsWith('data:') ? id : id.startsWith('img:') ? `/api/corporacoes/papel?v=${id.slice(4)}` : `/v2/art/os/papeis/${id}.webp`), doAparelho = id => /^(data|img):/.test(id || '');
  const bt = (id, t, c = '', x = '') => `<button type="button" class="bt ${c}" ${id ? `id="${id}"` : ''} ${x}><span>${t}</span></button>`;
  const AMPLIA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 4h6v6M10 20H4v-6"/><path d="m20 4-6.5 6.5M4 20l6.5-6.5" stroke-width="1.2"/><path d="m12 10.2 1.8 1.8-1.8 1.8-1.8-1.8z" fill="#ff3b5c" stroke="none"/></svg>';
  const vazio = (t, p) => `<div class="co-vz"><b>${t}</b><p>${p}</p></div>`;
  const inicialDe = n => `<i class="co-ini" aria-hidden="true">${esc((cru(n)[0] || '?').toLocaleUpperCase('pt-BR'))}</i>`;
  const ONDE = { biblioteca: '6%', porto: '9%', salao: '14%', telhados: '14%', floresta: '14%', abismo: '4%' };   // no celular, o trecho que conta o lugar
  const cel = matchMedia('(max-width:760px)');
  const CARTAS = {}, indexa = () => PONTE.cat.cartas.forEach(c => CARTAS[c.id] = c); indexa(); PONTE.aoCat.push(indexa);
  const CARTA = id => CARTAS[id] || { id, n: 'Carta' };

  /* ---------- o que o servidor contou, no formato da tela ---------- */
  let D = null, erro = '', foto = '', vez = 0, rachou = null, aba = 'membros';
  const rasc = {};   // o que ficou escrito e não foi mandado: mensagem, anúncio, brasão em desenho
  const corpDe = c => c && { id: c.id, nome: c.nome, lema: c.lema, codigo: c.codigo, cl: c.classificacao, global: c.escopo === 'global', brasao: c.brasao, n: c.membros };
  function poeD(p) {
    vez++; const { agora, ...f } = p; foto = JSON.stringify(f); erro = ''; if (!p.liberado) return D = { trancada: p.motivo };
    const m = p.minha, k = p.criacao, chat = D && D.minha && m && D.minha.id === m.id ? D.chat : null;
    D = {
      minha: m && { ...corpDe(m), papel: !m.papel ? null : m.papel.tipo === 'padrao' ? m.papel.id : 'img:' + m.papel.versao, rivais: m.rivais, anunciou: m.anunciouHoje, membros: m.membrosLista.map(x => ({ id: x.id, n: x.personagem, c: x.cargo, em: x.entrouAt, eu: x.eu })) },
      pedido: p.pedido && { id: p.pedido.id, corp: corpDe(p.pedido.corporacao), origem: p.pedido.origem, em: p.pedido.createdAt },
      convites: p.convites.map(v => ({ id: v.id, corp: corpDe(v.corporacao), de: v.de || 'Alguém', direto: v.direto })),
      custo: k.custo, reserva: k.reserva, max: k.maxMembros, reqs: k.requisitos, atende: k.atende, devolve: k.devolve, pendente: k.pendente, recusada: k.recusada,
      pedidos: m ? m.pedidos.map(x => ({ id: x.id, origem: x.origem, por: x.convidadoPor || 'um membro', em: x.createdAt, n: x.perfil.personagem, desde: x.perfil.registroDesde, dv: x.perfil.deadlyVotes, cartas: x.perfil.cartas, ap: x.perfil.aparencia })) : [],
      enviados: m ? m.convitesEnviados.map(v => ({ id: v.id, para: v.para || 'Record', de: v.de || 'um membro' })) : [],
      transf: m ? m.transferencias.map(t => ({ c: t.cardId, de: t.de || 'Record', para: t.para || 'Record', em: t.createdAt })) : [], hoje: m ? m.transferenciasHoje : 0, porDia: m ? m.transferenciasPorDia : 0,
      presas: p.presas || {}, regras: p.regras, jogos: p.jogos.lista, ve: p.perfilVisivel, apresentado: p.apresentado, pula: p.podePular, cenaVista: p.cenaVista, chat,
    };
  }
  /* true = mudou alguma coisa. Uma leitura que saiu antes de um pedido não apaga o que o pedido trouxe. */
  document.addEventListener('destranca', () => { if (D && D.trancada) { vez++; D = null; foto = erro = '' } });
  async function busca() { const a = foto + erro, v = vez, r = await PONTE.busca('corporacoes'); if (v !== vez) return foto + erro !== a; if (r.ok) poeD(r.d); else if (!D) erro = r.erro; return foto + erro !== a }
  SIS.cedo.corporacoes = so => { if (!so || !D) busca() };

  /* no celular nada rola para baixo: a lista vira páginas que cabem na caixa; no computador rola dentro da janela.
     doFim: as últimas primeiro (chat). rola: arrasta para cima e para baixo também no celular (pedido do dono, só o chat). Devolve { mede, solta }. */
  let FILA = null; const juntas = m => {
    if (FILA) return FILA.push(m); FILA = [m];
    queueMicrotask(() => queueMicrotask(() => { const f = FILA.filter(m => m.viva()); FILA = null; if (f.length) for (let k = 0; k < f[0].passos.length; k++) f.forEach(m => m.passos[k]()) }));   // depois de tudo o que já esperava a vez (o corte dos textos vem antes)
  };
  function emPaginas(cx, { doFim = false, rot = 'Página', ini = 0, cabe = 0, rola = false } = {}) {
    const L = cx.querySelector('.pp-l'), N = cx.querySelector('.pp-n'); if (!L || !N) return { mede() { }, p: () => 0, solta() { } };
    let pags = [], p = ini; const its = () => [...L.children];
    /* cabe: na janela do celular a caixa tem a altura da lista, até esse pedaço da tela */
    if (cabe && cel.matches) { const pp = L.closest('.pp'), g = parseFloat(getComputedStyle(L).rowGap) || 0; pp.style.flex = 'none'; pp.style.height = 'auto'; L.style.flex = 'none'; const h = its().reduce((s, n) => s + n.offsetHeight + g, 4 - g), m = innerHeight * cabe; L.style.flex = ''; pp.style.height = Math.min(h, m) + 'px' }
    N.innerHTML = `<button type="button" class="lt-b" aria-label="${doFim ? 'Mensagens anteriores' : rot + ' anterior'}">${ICONE.voltar}</button><span class="lt-p" aria-live="polite"></span><button type="button" class="lt-b" aria-label="${doFim ? 'Mensagens mais recentes' : 'Próxima ' + rot.toLowerCase()}">${ICONE.seta}</button>`;
    const [A, , Z] = N.children;
    const poe = () => { its().forEach((n, i) => n.hidden = pags.length > 1 && !(i >= pags[p][0] && i <= pags[p][1])); N.hidden = pags.length < 2; N.children[1].textContent = `${p + 1} / ${pags.length}`; A.setAttribute('aria-disabled', p === 0); Z.setAttribute('aria-disabled', p === pags.length - 1) };
    /* a medida em passos (escreve, lê, escreve, lê, escreve): na abertura todas as listas da tela dão o mesmo passo juntas, e o navegador só refaz a página uma vez por passo */
    let hs = [], gap = 0, fim = false; const corta = alt => { const r = []; let s = 0; const seq = doFim ? [...hs.keys()].reverse() : [...hs.keys()]; let ini = seq[0]; seq.forEach((i, k) => { const h = hs[i] + (s ? gap : 0); if (s && s + h > alt) { r.push([ini, seq[k - 1]]); ini = i; s = hs[i] } else s += h }); if (hs.length) r.push([ini, seq[seq.length - 1]]); return doFim ? r.map(([x, y]) => [y, x]).reverse() : r };
    const passos = [
      () => { fim = false; its().forEach(n => n.hidden = false); N.hidden = true },
      ir => {
        lg = cx.clientWidth; al = cx.clientHeight;
        if (!cel.matches || rola) { fim = true; pags = []; if (L.scrollHeight > L.clientHeight + 4) L.tabIndex = 0; else L.removeAttribute('tabindex'); if (doFim && ir !== 'fica') L.scrollTop = L.scrollHeight; return }
        gap = parseFloat(getComputedStyle(L).rowGap) || 0; hs = its().map(n => n.offsetHeight); const alt = L.clientHeight; if (!alt || !hs.length) { fim = true; return } pags = corta(alt);
      },
      () => { if (!fim && pags.length > 1) N.hidden = false },
      () => { if (!fim && pags.length > 1) pags = getComputedStyle(N).display === 'none' ? [[0, hs.length - 1]] : corta(L.clientHeight) },
      ir => { if (fim) return; p = ir === 'fim' || (doFim && ir !== 'fica') ? pags.length - 1 : Math.min(p, pags.length - 1); poe() },
    ];
    let lg = 0, al = 0; const mede = ir => passos.forEach(f => f(ir));
    A.onclick = () => { if (p) { p--; SOM.tocar('passa', .5); poe() } }; Z.onclick = () => { if (p < pags.length - 1) { p++; SOM.tocar('passa', .5); poe() } };
    const ro = new ResizeObserver(() => { const w = cx.clientWidth, h = cx.clientHeight; if (w === lg && h === al) return; requestAnimationFrame(() => mede('fica')) }); ro.observe(cx);
    const muda = () => mede('fica'); cel.addEventListener('change', muda);
    /* a 1ª medida espera as outras caixas da tela serem escritas (ainda antes de aparecer): medir uma por uma refazia a página inteira a cada caixa e travava a abertura */
    let largou = false; if (doFim || cabe) mede(); else juntas({ passos, viva: () => !largou });
    return { mede, p: () => p, noFim: () => cel.matches && !rola ? !pags.length || p === pags.length - 1 : L.scrollHeight - L.clientHeight - L.scrollTop < 40, solta() { largou = true; ro.disconnect(); cel.removeEventListener('change', muda) } };
  }
  const lista = (itens, cls = '', rot = '') => `<div class="pp"><ul class="pp-l ${cls}" ${rot ? `aria-label="${rot}"` : ''}>${itens.join('')}</ul><div class="pp-n lt-n" hidden></div></div>`;

  Object.assign(CD, { bt, vazio, lista, emPaginas, esc, cel });   // o Salão das Máscaras usa as mesmas peças
  SIS.telas.corporacoes = {
    montar(el) {
      const T = [], depois = (f, ms) => { const t = setTimeout(f, ms); T.push(t); return t }; let PG = null, sP = null, soltas = [], codigo = '', previa = null, viva = true;
      if (!D || D.trancada) {
        CD.estado(el, { titulo: 'Corporações', ...(erro ? { k: 'Sem resposta', texto: erro, tipo: 'erro', refaz: () => { erro = ''; SIS.refaz(true) } } : D ? { k: 'Ainda trancado', texto: D.trancada, tipo: 'trancado' } : { k: 'Um instante', texto: 'Consultando a Companhia…', tipo: 'carregando' }) });
        if (!erro) busca().then(mudou => { if (viva && mudou) SIS.refaz(true) }); return () => { viva = false };
      }
      const limpaPartes = () => { soltas.forEach(f => f()); soltas = []; PG && PG.solta(); PG = null };
      const eu = () => D.minha.membros.find(p => p.eu), decide = () => ['lider', 'vice'].includes(eu().c), lider = () => eu().c === 'lider', necro = c => c && c.cl === 'necro';
      /* um pedido por vez: o botão espera, e a resposta já traz o estado novo */
      let ocupado = false;
      async function faz(c, b) {
        if (ocupado) { SOM.tocar('erro', .4); aviso('Ainda esperando a resposta anterior.'); return null } ocupado = true; const n = b && (b.querySelector('span') || b), t = n && n.innerHTML; if (n) { b.setAttribute('aria-busy', 'true'); n.textContent = 'Aguarde…' }
        const r = await PONTE.corp(c); ocupado = false; if (r.d) poeD(r.d); if (n && b.isConnected) { b.removeAttribute('aria-busy'); n.innerHTML = t } if (!r.ok) SOM.tocar('erro', .7); if (viva && r.d && !r.ok && tela && tela.m && !D.minha) mostra(tela.m); return r;
      }
      const diz = t => { const a = el.querySelector('#coFala'); if (a) { a.textContent = ''; requestAnimationFrame(() => a.textContent = t) } };
      const aviso = (t, mal) => (mal ? SIS.falha : SIS.toast)(t);   // o aviso já é lido em voz alta
      /* ---------- o fundo: papel de parede da Corporação ---------- */
      function parede(novo) {
        let f = el.querySelector('.co-parede'); const id = D.minha && D.minha.papel;
        const C = el.querySelector('.co-ch'); if (C) { C.querySelector('.co-pi')?.remove(); if (id) C.insertAdjacentHTML('afterbegin', `<div class="co-pi${novo ? ' nv' : ''}${doAparelho(id) ? ' foto' : ''}" aria-hidden="true"><i style="background-image:url('${PAREDE(id)}');--px:${ONDE[id] || '50%'}"></i></div>`) }
        if (!id) { if (f && novo) { f.classList.add('vai'); depois(() => f.remove(), 420) } else f && f.remove(); el.classList.remove('com-parede'); return }
        el.classList.add('com-parede'); const n = document.createElement('div'); n.className = 'co-parede' + (novo ? ' chega' : '') + (doAparelho(id) ? ' foto' : ''); n.setAttribute('aria-hidden', 'true'); n.innerHTML = '<i></i>'; n.firstChild.style.cssText = `background-image:url("${PAREDE(id)}");--px:${ONDE[id] || '50%'}`; el.prepend(n); if (f) { n.before(f); depois(() => f.remove(), novo ? 900 : 0) }
      }
      const H1 = '<h1 class="so-leitor" tabindex="-1">Corporações · O registro</h1><p class="so-leitor" id="coFala" role="status"></p>';
      // Enter segurado não confirma nada: a pergunta e o sim ficam no mesmo lugar
      el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat && e.target.closest('button')) e.preventDefault() }, true);
      const pgAtual = () => cel.matches ? Math.max(0, [...el.querySelectorAll('.pg-abas button')].findIndex(x => x.getAttribute('aria-selected') === 'true')) : 0;
      let tela = null;   // o que está desenhado agora: a leitura compara com isto, e não com a última resposta
      function tudo(o = {}) { clearTimeout(tVez);
        tela = { foto, m: D.minha };
        limpaPartes(); const pag = o.pag ?? 0; el.classList.remove('com-paginas', 'dentro', 'fora'); el.innerHTML = H1;
        D.minha ? dentro() : fora(); parede(o.novo); if (pag || cel.matches) PG.vai(pag, false); if (o.foco) { const f = el.querySelector(o.foco); if (f) { const g = f.offsetParent || !f.dataset.g ? f : el.querySelector('#coCv2') || f; if (!g.matches('button,input,a,textarea,[tabindex]')) g.tabIndex = -1; g.focus({ preventScroll: true }) } }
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
        B.querySelectorAll('[data-vs]').forEach(b => b.onclick = () => { const v = D.convites.find(x => x.id === b.dataset.vs); if (!v) return; necro(v.corp) ? janela('risco', { c: v.corp, vai: () => aceita(v, el.querySelector(`[data-vs="${v.id}"]`)) }) : aceita(v, b) });
        const aceita = async (v, b) => { const r = await faz({ action: 'convite.responder', id: v.id, aceitar: true }, b); if (!r) return; if (!r.ok) { aviso(r.erro, 1); return viva && tudo({ pag: cel.matches ? 1 : 0, foco: '#coT1' }) } previa = null; if (D.minha) return viva ? entra() : aviso(`Você agora faz parte de <b>${esc(D.minha.nome)}</b>.`); SOM.tocar('confirma'); aviso('O convite virou um pedido para o líder ou o vice-líder.'); viva && tudo({ foco: '#coCn' }) };
        B.querySelectorAll('[data-vn]').forEach(b => b.onclick = async () => { const r = await faz({ action: 'convite.responder', id: b.dataset.vn, aceitar: false }, b); if (!r) return; r.ok ? SOM.tocar('fecha', .6) : aviso(r.erro, 1); viva && tudo({ pag: cel.matches ? 1 : 0, foco: '#coT1' }) });
      }
      function entra() {
        const c = D.minha; previa = null; aba = 'membros';
        SOM.tocar('premio'); tudo({ novo: true, foco: 'h1' }); el.classList.add('chegou'); depois(() => el.classList.remove('chegou'), 1500); aviso(`Você agora faz parte de <b>${esc(c.nome)}</b>.`);
      }
      const selo = c => `<span class="co-selo ${necro(c) ? 'n' : ''}">${necro(c) ? 'Necro-Corporação' : 'Corporação oficial'}</span>${c.global ? '<span class="co-selo">Global</span>' : ''}`;
      const VE = { registro_desde: 'desde quando você está no DEVO', deadly_votes: 'seus Deadly Votes', cartas: 'quantas cartas tem', aparencia: 'a sua segunda aparência' };
      const oQueVe = () => { const l = ['o nome do seu personagem', ...Object.keys(VE).filter(k => D.ve.includes(k)).map(k => VE[k])]; return l.length < 2 ? l[0] : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` };
      function registro(erro) {
        const L = el.querySelector('#coLg'), B = el.querySelector('#coTm'), c = D.pedido ? D.pedido.corp : previa;
        L.parentElement.classList.toggle('previa', !!previa && !D.pedido); L.className = 'co-lugar' + (c ? D.pedido ? ' espera' : ' achou' : ''); L.innerHTML = `<span class="aro" aria-hidden="true"></span>${c ? BRASAO(c.brasao, { necro: necro(c), alt: `Brasão de ${esc(c.nome)}` }) : BRASAO.vazio()}`;
        if (D.pedido) {
          B.innerHTML = `<p class="co-k">Pedido enviado</p><h2>${esc(c.nome)}</h2><p class="co-p">${D.pedido.origem === 'convite' ? 'Por convite' : 'Pelo código'}, em ${dia(D.pedido.em)}. O líder ou o vice-líder ainda vai aprovar a sua entrada.</p><div class="co-bts">${bt('coCn', 'Cancelar pedido')}</div>`;
          B.querySelector('#coCn').onclick = async e => { const r = await faz({ action: 'pedido.cancelar', id: D.pedido.id }, e.currentTarget); if (!r) return; r.ok ? SOM.tocar('fecha', .6) : 0; aviso(r.ok ? 'Pedido cancelado.' : r.erro, !r.ok); viva && tudo({ foco: '#coIn' }) }; return;
        }
        if (previa) {
          B.innerHTML = `${selo(c)}<h2 tabindex="-1">${esc(c.nome)}</h2>${c.lema ? `<p class="co-lema">“${esc(c.lema)}”</p>` : ''}<p class="co-mt">${c.n} ${c.n === 1 ? 'membro' : 'membros'} · ${c.codigo}</p>
${necro(c) ? '<p class="co-al" role="alert">A Companhia de Despertados classificou esta Corporação como terrorista. Entrar numa Necro-Corporação é por sua conta e risco.</p>' : ''}<p class="co-p">Quem lidera verá ${oQueVe()}.</p><div class="co-bts">${bt('coVt', 'Voltar')}${bt('coEn', 'Enviar pedido', 'sim')}</div>`;
          B.querySelector('#coVt').onclick = () => { previa = null; SOM.tocar('fecha', .5); registro(); B.querySelector('#coIn')?.focus() };
          B.querySelector('#coEn').onclick = async e => { const r = await faz({ action: 'entrar', codigo: c.codigo }, e.currentTarget); if (!r) return; previa = null; if (r.ok) { codigo = ''; SOM.tocar('confirma') } aviso(r.ok ? 'Pedido enviado.' : r.erro, !r.ok); viva && tudo({ foco: r.ok ? '#coCn' : '#coIn' }) };
          B.querySelector('h2').focus({ preventScroll: true }); return;
        }
        const tr = !!D.pendente;
        B.innerHTML = `<h2>Código de identificação</h2><p class="co-p" id="coDc">${tr ? 'Enquanto a sua fundação estiver em análise, não é possível pedir entrada em outra Corporação.' : 'Peça o código a quem já é membro. O líder ou o vice-líder aprova a sua entrada.'}</p>
<form id="coFm" autocomplete="off"><div class="co-cod${tr ? ' tr' : ''}"><span aria-hidden="true">CRP</span><span class="cs" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i style="--i:${i}"></i>`).join('')}<u></u>${[4, 5, 6, 7].map(i => `<i style="--i:${i}"></i>`).join('')}</span><input id="coIn" aria-label="Código de identificação, oito letras e números" aria-describedby="coDc coEr" inputmode="text" autocapitalize="characters" spellcheck="false" maxlength="16" value="${esc(codigo)}" ${tr ? 'disabled' : ''}></div><p class="co-er" id="coEr" role="alert">${erro || ''}</p><div class="co-bts">${bt('coCs', 'Consultar', 'sim', tr ? 'aria-disabled="true"' : '').replace('type="button"', 'type="submit"')}</div></form>
<button type="button" class="co-mel" id="coMel"><i><img src="/v3/melissa/confiante.webp" alt=""></i><span><b>Chamar a Companhia</b><small>Melissa explica as Corporações</small></span></button><button type="button" class="co-g co-cdg" id="coRg">Código da Companhia</button>`;
        const I = B.querySelector('#coIn'), cs = [...B.querySelectorAll('.cs i')], Er = B.querySelector('#coEr'), Bt = B.querySelector('#coCs');
        const pinta = () => { cs.forEach((n, i) => { n.textContent = codigo[i] || ''; n.classList.toggle('on', !!codigo[i]); n.classList.toggle('aq', i === Math.min(codigo.length, 7)) }); Bt.setAttribute('aria-disabled', codigo.length < 8 || tr) };
        I.oninput = () => { const a = codigo.length; codigo = casas(I.value); I.value = codigo; if (codigo.length > a) SOM.tocar('passa', .35, 1 + codigo.length * .04); Er.textContent = ''; I.removeAttribute('aria-invalid'); B.querySelector('.co-cod').classList.remove('ruim'); pinta() };
        I.onfocus = () => { const n = I.value.length; I.setSelectionRange(n, n) }; I.onpaste = e => { e.preventDefault(); I.value = casas(e.clipboardData.getData('text')); codigo = ''; I.oninput() };
        const recusa = t => { Er.textContent = cru(t); I.setAttribute('aria-invalid', 'true'); SOM.tocar('erro', .7); const c = B.querySelector('.co-cod'); c.classList.remove('ruim'); void c.offsetWidth; c.classList.add('ruim'); I.focus() };
        B.querySelector('#coFm').onsubmit = async e => {
          e.preventDefault(); if (tr) return; if (I.disabled) return; const cd = `CRP-${codigo.slice(0, 4)}-${codigo.slice(4)}`; if (!RE.test(cd)) return recusa('Código inválido. O formato é CRP-XXXX-XXXX.');
          const r = await faz({ action: 'previa', codigo: cd }, Bt); if (!r || !viva || !B.isConnected || !I.isConnected) return; if (!r.ok) return recusa(r.erro);
          B.querySelector('.co-cod').classList.add('certo'); I.disabled = true; SOM.tocar('confirma'); depois(() => { if (!viva || !B.isConnected || D.minha || D.pedido) return; previa = corpDe(r.corporacao); SOM.tocar('abre', .8); registro() }, calmo.matches ? 0 : 620);
        };
        B.querySelector('#coMel').onclick = () => chamada(); B.querySelector('#coRg').onclick = () => janela('regras'); pinta();
      }
      function fundar() {
        const B = el.querySelector('#coFd'), p = D.pendente;
        if (p) {
          B.innerHTML = `<div class="co-an"><span class="gb">${BRASAO(p.brasao, { alt: `Brasão de ${esc(p.nome)}` })}</span><p class="co-k">Em análise</p><h3>${esc(p.nome)}</h3>${p.lema ? `<p class="co-lema">“${esc(p.lema)}”</p>` : ''}<p class="co-p">A Companhia está avaliando o seu perfil. Você pagou ${SIS.fmtTempo(p.custo)}.${D.devolve ? ' Se ela recusar, o Tempo volta.' : ''}</p>${bt('coDs', 'Desistir')}</div>`;
          B.querySelector('#coDs').onclick = async e => { const r = await faz({ action: 'fundacao.cancelar' }, e.currentTarget); if (!r) return; if (r.ok) { rasc.esboco = { b: { ...p.brasao }, nome: cru(p.nome), lema: cru(p.lema || '') }; SIS.ganhaTempo(); SOM.tocar('fecha', .7) } aviso(r.ok ? 'Fundação retirada. O Tempo voltou para o seu pulso.' : r.erro, !r.ok); viva && tudo({ pag: cel.matches ? 2 : 0, foco: '#coFu' }) }; return;
        }
        const r = D.recusada, ok = D.atende && !D.pedido, nota = r && r.nota ? ` ${esc(r.nota)}${/[.!?…]$/.test(r.nota) ? '' : '.'}` : '';
        B.innerHTML = `<div class="co-fd">${r ? `<p class="co-al">A Companhia recusou “${esc(r.nome)}”.${nota}${r.devolvido ? ' O Tempo foi devolvido.' : ''}</p>` : '<p class="co-p">Crie a sua Corporação. A Companhia de Despertados avalia o pedido antes de registrar.</p>'}
${D.reqs.length ? `<h3>O seu perfil</h3><ul class="co-rq">${D.reqs.map(q => `<li class="${q.ok ? 'ok' : ''}"><i aria-hidden="true">${q.ok ? '✓' : ''}</i><span>${q.rotulo}</span><b>${q.ok ? 'Cumprido' : `${q.atual} de ${q.exigido}`}</b></li>`).join('')}</ul>` : ''}
<dl class="co-cs"><div><dt>Custo</dt><dd>${SIS.fmtTempo(D.custo)}</dd></div><div><dt>Membros</dt><dd>até ${D.max}</dd></div></dl>
${ok ? '' : `<p class="co-p co-nt">${D.pedido ? 'Cancele o seu pedido de entrada para poder fundar.' : 'Seu perfil ainda não atende a todos os requisitos.'}</p>`}${bt('coFu', 'Criar brasão', 'sim', ok ? '' : 'aria-disabled="true"')}</div>`;
        B.querySelector('#coFu').onclick = () => ok ? oficina() : SOM.tocar('erro', .6);
      }

      /* ================= a mesa do brasão: fundar e redesenhar ================= */
      function oficina(corp) {
        const b = corp ? { cor2: null, divisao: 'pleno', simbolo: 'inicial', ornamento: 'nenhum', ...corp.brasao } : { forma: 'escudo', cor: 'cobalto', cor2: null, divisao: 'pleno', simbolo: 'inicial', ornamento: 'nenhum', inicial: 'C', ...(rasc.esboco ? rasc.esboco.b : {}) }; let nome = corp ? corp.nome : rasc.esboco ? rasc.esboco.nome : '', lema = corp ? '' : rasc.esboco ? rasc.esboco.lema : '', op = 'forma';
        const S = CD.sobre({ cls: 'co-veu', trava: true, rotulo: corp ? 'Redesenhar o brasão' : 'Fundar Corporação', foco: cel.matches || corp ? null : '#ofN', html: `<section class="co-of sis-janela${corp ? ' redes' : ''}">${CD.LUZ}${CD.cab(corp ? 'Redesenhar o brasão' : 'Fundar Corporação')}<button type="button" class="co-x" id="ofX" aria-label="Fechar">×</button><div class="corpo">
<div class="of-v"><div class="of-b" id="ofB"></div><b class="of-n" id="ofNm"></b><p class="co-lema" id="ofLm"></p></div><div class="of-e">
${corp ? '' : `<div class="of-t" id="ofPs" role="group" aria-label="Etapas">${['Nome', 'Brasão', 'Pagar'].map((t, i) => `<button type="button" data-p="${i}">${t}</button>`).join('')}</div><div class="of-c" data-p="0"><label for="ofN">Nome da Corporação</label><input class="co-in" id="ofN" maxlength="40" placeholder="De 3 a 40 letras" autocomplete="off" value="${esc(nome)}"><label for="ofL">Lema <small>opcional</small></label><input class="co-in" id="ofL" maxlength="90" placeholder="Uma frase para o brasão" autocomplete="off" value="${esc(lema)}"></div>`}
<div class="of-m" data-p="1"><div id="ofA"></div><div class="of-o" id="ofO"></div></div>
<div class="of-g" data-p="2">${corp ? '' : `<dl class="co-cs"><div><dt>Custo</dt><dd>${SIS.fmtTempo(D.custo)}</dd></div><div><dt>Fica no pulso</dt><dd>${SIS.fmtTempo(Math.max(0, EST.tempoMin - D.custo))}</dd></div></dl><p class="co-p">O pulso precisa manter pelo menos ${SIS.fmtTempo(D.reserva)}.${D.devolve ? ' Se a Companhia recusar, o Tempo volta.' : ''}</p>`}<p class="co-er" id="ofE" role="alert"></p><div class="co-bts">${bt('ofC', corp ? 'Cancelar' : 'Voltar')}${bt('ofP', corp ? 'Salvar brasão' : 'Pagar e enviar', 'sim')}</div></div>${corp ? '' : `<div class="co-bts of-s">${bt('ofV', 'Voltar')}${bt('ofK', 'Continuar', 'sim')}</div>`}</div></div></section>` });
        const Q = s => S.J.querySelector(s), J = S.J.firstElementChild; let passo = 0, t2 = 0;
        const mostra = () => { if (!corp) rasc.esboco = { b: { ...b }, nome, lema }; b.inicial = BRASAO.inicial(nome || 'Corporação'); Q('#ofB').innerHTML = BRASAO(b, { alt: 'Prévia do brasão' }); Q('#ofNm').textContent = nome.trim() || 'Sem nome'; Q('#ofNm').classList.toggle('sn', !nome.trim()); Q('#ofLm').textContent = lema.trim() ? `“${lema.trim()}”` : corp && corp.lema ? `“${cru(corp.lema)}”` : ''; if (!corp) Q('#ofP').setAttribute('aria-disabled', nome.trim().length < 3) };
        const vai = p => { passo = p; if (p === 2) t2 = performance.now(); J.dataset.passo = p; S.J.querySelectorAll('#ofPs button').forEach((x, i) => { i === p ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); x.classList.toggle('foi', i < p) }); if (p === 1 && Q('#ofO').children.length) opcoes() };
        const grade = (l, atual, monta, campo) => `<div class="of-gr" role="group" aria-label="${{ forma: 'Forma', divisao: 'Campo', simbolo: 'Figura', ornamento: 'Ornamento' }[campo]}">${l.map(([id, n]) => `<button type="button" data-k="${campo}" data-v="${id}" aria-pressed="${atual === id}"><span class="mb">${BRASAO(monta(id))}</span><small>${n}</small></button>`).join('')}</div>`;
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
        if (!corp) { Q('#ofV').onclick = () => passo ? (SOM.tocar('troca', .5), vai(passo - 1)) : S.fecha(); Q('#ofK').onclick = () => { if (!passo && nome.trim().length < 3) { SOM.tocar('erro', .6); Q('#ofN').focus(); return aviso('Dê um nome de pelo menos 3 letras.') } SOM.tocar('troca', .5); vai(passo + 1); (passo === 2 ? Q('#ofC') : Q('#ofK')).focus({ preventScroll: true }) } }
        vai(corp ? 1 : 0); mostra(); Q('#ofX').onclick = S.fecha; Q('#ofC').onclick = () => { if (!corp && cel.matches && passo) { vai(passo - 1); return Q('#ofK').focus({ preventScroll: true }) } S.fecha() };
        Q('#ofP').onclick = async e => {
          if (performance.now() - t2 < 500) return;   // "Continuar" fica no mesmo lugar: o segundo toque não paga
          const er = t => { if (!S.viva()) return aviso(t); Q('#ofE').textContent = cru(t); SOM.tocar('erro', .7) }, { forma, cor, cor2, divisao, simbolo, ornamento } = b, bras = { forma, cor, cor2, divisao, simbolo, ornamento }, bP = e.currentTarget;
          if (corp) { const r = await faz({ action: 'brasao.editar', ...bras }, bP); if (!r) return; if (!r.ok) return er(r.erro); if (S.viva()) S.fecha(); SOM.tocar('confirma'); aviso('Brasão salvo.'); return viva && tudo({ foco: '#coRd' }) }
          const n = nome.trim(); if (n.length < 3) return er('Dê um nome de pelo menos 3 letras.');
          if (EST.tempoMin - D.custo < D.reserva) return er(`Tempo insuficiente. O pulso precisa manter pelo menos ${SIS.fmtTempo(D.reserva)} depois de pagar.`);
          const r = await faz({ action: 'fundar', nome: n, lema: lema.trim(), ...bras }, bP); if (!r) return; if (!r.ok) return er(r.erro);
          rasc.esboco = null; if (S.viva()) S.fecha(); SIS.ganhaTempo(); SOM.tocar('premio'); aviso(`<b>${esc(n)}</b> foi para análise.`); viva && tudo({ pag: cel.matches ? 2 : 0, foco: '#coT3' });
        };
      }

      /* ================= com Corporação ================= */
      function dentro() {
        const m = D.minha, me = eu(), nPed = decide() ? D.pedidos.length : 0; el.classList.add('dentro'); el.classList.toggle('necro', necro(m)); el.classList.toggle('racha', necro(m) && rachou !== m.id); rachou = necro(m) ? m.id : null; if (!decide() && aba === 'pedidos') aba = 'membros';
        el.insertAdjacentHTML('beforeend', `
<section class="co-fi sis-janela" aria-labelledby="coNm">${CD.LUZ}<div class="corpo"><div class="gb">${BRASAO(m.brasao, { necro: necro(m), alt: `Brasão de ${esc(m.nome)}` })}</div>${selo(m)}<h2 id="coNm">${esc(m.nome)}</h2><div class="co-lm">${m.lema ? `<p class="co-lema">“${esc(m.lema)}”</p>` : ''}</div>
<p class="co-mt"><b>${CARGO[me.c]}</b> · <span class="co-qt">${m.membros.length}</span> de ${D.max} membros</p>${necro(m) ? '<p class="co-al">A Companhia classificou esta Corporação como terrorista por violar o código de regras.</p>' : ''}
<div class="co-id"><small>Código de identificação</small><b>${m.codigo}</b><button type="button" id="coCp">Copiar</button></div>${lider() ? `<div class="co-lk"><button type="button" id="coLe">${m.lema ? 'Trocar o lema' : 'Pôr um lema'}</button><button type="button" id="coRd">Redesenhar o brasão</button></div>` : ''}</div></section>
<section class="co-ch${lider() ? ' lid' : ''} sis-janela" aria-labelledby="coT2">${CD.LUZ}${CD.cab('Chat', '', 'coT2')}<button type="button" class="co-amp" id="coAmp" aria-label="Ampliar a conversa">${AMPLIA}</button>${lider() ? `<button type="button" class="co-pa" id="coPa">Papel de parede</button>` : ''}<div class="corpo" id="coCh"></div></section>
<section class="co-pn sis-janela" aria-label="Gestão da Corporação">${CD.LUZ}<div class="corpo"><div id="coAb"></div><div class="co-pl" id="coPl"></div></div></section>
<section class="co-ms sis-janela" aria-labelledby="coT4">${CD.LUZ}${CD.cab('Mais', '', 'coT4')}<div class="corpo"></div></section>`);
        const [a, b, c, d] = el.querySelectorAll('section'); PG = SIS.paginas(el, [[a, 'Brasão'], [b, 'Chat'], [c, 'Membros'], [d, 'Mais', { aviso: !!nPed }]]);
        el.querySelector('#coCp').onclick = async e => { const x = e.currentTarget; try { await navigator.clipboard.writeText(m.codigo) } catch { SOM.tocar('erro', .6); const g = document.createRange(); g.selectNodeContents(x.previousElementSibling); const l = getSelection(); l.removeAllRanges(); l.addRange(g); return aviso('O navegador não deixou copiar. O código ficou selecionado.') } x.textContent = 'Copiado'; SOM.tocar('confirma', .6); diz('Código copiado.'); depois(() => { if (x.isConnected) x.textContent = 'Copiar' }, 1800) };
        if (lider()) { el.querySelector('#coLe').onclick = lemaEd; el.querySelector('#coRd').onclick = () => oficina(m); el.querySelector('#coPa').onclick = () => janela('parede') }
        chat(); el.querySelector('#coAmp').onclick = ampliaChat;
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
        const B = el.querySelector('.co-lm'), m = D.minha; el.querySelector('#coLe').hidden = true; B.innerHTML = `<form class="co-lf"><input class="co-in" maxlength="90" aria-label="Lema da Corporação" placeholder="Uma frase para o brasão" value="${esc(m.lema || '')}" autocomplete="off"><div><button type="submit">Salvar</button><button type="button">Cancelar</button></div>${m.lema ? '<small>Salvar em branco tira o lema.</small>' : ''}</form>`;
        const I = B.querySelector('input'), F = B.firstElementChild, volta = () => tudo({ foco: '#coLe' }); I.focus(); F.onsubmit = async e => { e.preventDefault(); const r = await faz({ action: 'lema.editar', lema: I.value.trim() }, F.querySelector('[type=submit]')); if (!r) return; if (!r.ok) return aviso(r.erro, 1); SOM.tocar('confirma', .7); viva && volta() }; F.querySelector('[type=button]').onclick = volta; F.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); volta() } };
      }

      /* ---------- chat: as últimas 60; a conversa chega sozinha enquanto a tela está aberta ---------- */
      const AVIAO = '<svg viewBox="0 0 26 26" aria-hidden="true"><defs><linearGradient id="avA" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff6e2"/><stop offset=".55" stop-color="#ecd0a2"/><stop offset="1" stop-color="#b98c58"/></linearGradient><linearGradient id="avB" x1="1" y1="0" x2=".2" y2="1"><stop stop-color="#f7e3bf"/><stop offset="1" stop-color="#9d7142"/></linearGradient></defs><path d="M23.6 3.100 2.500 12.400l7.300 2.900z" fill="url(#avA)"/><path d="M23.600 3.100 9.800 15.300l.7 6.900 3.300-4.800z" fill="#7e5632"/><path d="M23.600 3.100 13 16.600l6.500 4.100z" fill="url(#avB)"/><path d="M23.600 3.100 2.500 12.400l7.300 2.900.7 6.900 3.300-4.800 5.700 3.300z" fill="none" stroke="#3a1710" stroke-opacity=".5" stroke-width=".5" stroke-linejoin="round"/></svg>';   // o botão de enviar da conversa aberta
      let ouveChat = 0, soltaChat = null, manda = false, fechaMn = null, repapel = null;
      function ampliaChat() {
        const id = D.minha.papel, m = D.minha, VV = parent.visualViewport; let X = null;
        const S = CD.sobre({ cls: 'co-veu co-chx dentro' + (id ? ' com-parede' : ''), rotulo: 'Conversa da Corporação', foco: '.co-volta', html: `<section class="co-jn co-ch co-cheia">${id ? `<div class="co-pi${doAparelho(id) ? ' foto' : ''}" aria-hidden="true"><i style="background-image:url('${PAREDE(id)}');--px:${ONDE[id] || '50%'}"></i></div>` : ''}<header class="co-chc"><button type="button" class="co-volta" aria-label="Voltar">${ICONE.voltar}</button><span class="co-cbr" aria-hidden="true">${BRASAO(m.brasao, { necro: necro(m) })}</span><div class="co-cnm"><h2>${esc(m.nome)}</h2><p>${m.membros.map(p => p.eu ? 'você' : esc(p.n)).join(', ')}</p></div><button type="button" class="co-tres" aria-label="Opções da conversa" aria-haspopup="menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.3 2.3L12 7.600 9.700 5.300zM12 9.700l2.300 2.300-2.300 2.300-2.300-2.300zM12 16.400l2.300 2.300L12 21l-2.300-2.300z"/></svg></button></header><p class="so-leitor" role="status"></p><div class="corpo"></div></section>`,
          aoFechar: () => { repapel = null; fechaMn && fechaMn(); VV?.removeEventListener('resize', cabe); VV?.removeEventListener('scroll', cabe); X && X(); if (viva && D.minha && el.querySelector('#coCh')) chat() } });
        S.J.querySelector('.co-volta').onclick = S.fecha; X = chat(S.J.querySelector('.corpo'), S.J.querySelector('[role=status]'));
        /* os três pontos: o que a pessoa muda em si mesma nesta conversa (dono, 01/01/2027); o papel de parede, só quem lidera */
        const Tr = S.J.querySelector('.co-tres'), vai = aba => () => SIS.perfil('', aba), OPC = [['Balão de chat', vai('baloes')], ['Letra do nome', vai('nome')], ['Moldura da foto', vai('molduras')], ['Emblema', vai('emblemas')], ['Ver o meu perfil', () => SIS.perfil()], ...(lider() ? [['Papel de parede<small class="td">Muda para todos os membros</small>', () => janela('parede')]] : [])];
        const abreMn = () => { SIS.pfPerto();   // dali se abre o perfil: a página e os dados já vêm vindo
          const M = document.createElement('div'); M.className = 'co-mn'; M.innerHTML = `<ul role="menu" aria-label="Opções da conversa">${OPC.map(([n], i) => `<li role="none"><button type="button" role="menuitem" tabindex="-1" data-o="${i}">${n}</button></li>`).join('')}</ul>`; S.J.querySelector('.co-cheia').append(M); Tr.setAttribute('aria-expanded', 'true'); SOM.tocar('toque', .6);
          const bs = [...M.querySelectorAll('button')]; let solta = null; fechaMn = foco => { fechaMn = null; solta && solta(); M.remove(); Tr.setAttribute('aria-expanded', 'false'); if (foco) Tr.focus({ preventScroll: true }) }; solta = SIS.camada(() => { solta = null; fechaMn && fechaMn(true) }); bs[0].focus({ preventScroll: true });
          M.onclick = e => { const b = e.target.closest('[data-o]'); fechaMn(true); if (b) PONTE.depois(OPC[b.dataset.o][1]) };
          M.onkeydown = e => { const i = bs.indexOf(document.activeElement), n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: bs.length - 1 }[e.key]; if (n !== undefined) { e.preventDefault(); bs[(n + bs.length) % bs.length].focus() } else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); fechaMn(true) } };
        };
        Tr.onclick = () => fechaMn ? fechaMn(true) : abreMn();
        repapel = () => { const id = D.minha && D.minha.papel, V = S.J.closest('.co-veu'); if (!V) return; V.querySelector('.co-pi')?.remove(); V.classList.toggle('com-parede', !!id); if (id) V.querySelector('.co-cheia').insertAdjacentHTML('afterbegin', `<div class="co-pi${doAparelho(id) ? ' foto' : ''}" aria-hidden="true"><i style="background-image:url('${PAREDE(id)}');--px:${ONDE[id] || '50%'}"></i></div>`) };
        // com o teclado aberto, a conversa ocupa o pedaço de tela que sobra e continua no fim
        function cabe() {
          const V = S.J.closest('.co-veu'), L = S.J.querySelector('.pp-l'); if (!V || !L || !S.viva()) return; const k = parent.innerWidth / innerWidth || 1, tc = VV.scale < 1.05 && VV.height < parent.innerHeight - 90, fim = L.scrollHeight - L.scrollTop - L.clientHeight < 140;
          V.style.inset = tc ? `${VV.offsetTop / k}px 0 auto 0` : ''; V.style.height = tc ? VV.height / k + 'px' : ''; V.classList.toggle('co-tc', tc); if (fim) L.scrollTop = L.scrollHeight;
        }
        VV?.addEventListener('resize', cabe); VV?.addEventListener('scroll', cabe);
      }
      function chat(B = el.querySelector('#coCh'), fala2 = null) {
        soltaChat && soltaChat(); soltaChat = null;
        const amplo = !!fala2, diz = t => { const a = fala2 || el.querySelector('#coFala'); if (a) { a.textContent = ''; requestAnimationFrame(() => a.textContent = t) } }, hora = ms => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }).format(ms), fala = c => `<li class="co-msg${c.eu ? ' eu' : ''}" data-m="${c.id}" data-de="${c.deId || ''}" data-em="${+new Date(c.em)}">${c.eu ? '' : !c.deId ? inicialDe(c.de) : `<button type="button" class="co-pfb" data-pf="${c.deId}" aria-label="Ver o perfil de ${esc(c.de)}">${SIS.gente.face(c.deId, inicialDe(c.de))}</button>`}<div>${c.eu ? '<span class="so-leitor">Você: </span>' : `<b><span class="gn">${SIS.gente.nome(c.deId, esc(c.de))}</span>${c.cargo && c.cargo !== 'membro' ? ` <small>${CARGO[c.cargo]}</small>` : ''}</b>`}<p>${esc(c.texto)}</p><time datetime="${new Date(c.em).toISOString()}">${hora(c.em)}</time></div></li>`;
        const nada = () => D.chat ? D.chat.length ? '' : vazio('Ninguém falou ainda', 'A primeira mensagem pode ser a sua.') : vazio('Um instante', 'Abrindo a conversa…');
        B.innerHTML = `<div class="pp co-fl"><ul class="pp-l" aria-label="Mensagens" tabindex="0">${amplo ? '<li class="co-ant"><button type="button" class="co-g">Mensagens anteriores</button></li>' : ''}${(D.chat || []).map(fala).join('')}</ul>${nada()}<button type="button" class="co-fim" hidden>${ICONE.voltar}<span class="so-leitor">Ir para o fim</span></button><div class="pp-n lt-n" hidden></div></div><form class="co-ev" autocomplete="off"><input class="co-in" maxlength="300" value="${esc(rasc.msg || '')}" aria-label="Mensagem para a Corporação" placeholder="Escreva uma mensagem"><button type="submit" aria-label="Enviar" aria-disabled="true">${amplo ? AVIAO : ICONE.seta}</button></form><p class="co-er" id="${amplo ? 'coErA' : 'coErC'}" role="alert"></p><p class="co-er cta" aria-hidden="true"></p>`;
        const F = B.querySelector('form'), I = F.querySelector('input'), E = F.querySelector('button'), Er = B.querySelector('.co-er'), Ct = B.querySelector('.cta'), L = B.querySelector('.pp-l'), pp = emPaginas(B.querySelector('.pp'), { doFim: true, rola: true }), Fim = B.querySelector('.co-fim'), Ant = B.querySelector('.co-ant'); let solto = false; soltaChat = () => { if (solto) return; solto = true; pp.solta() }; const fora = soltaChat; soltas.push(fora); if (rasc.msg) E.setAttribute('aria-disabled', 'false');
        // quem subiu para ler ganha um atalho de volta; na conversa ampliada, chegar ao topo traz as mais antigas
        const noFim = () => { const f = pp.noFim(); if (f) { Fim.children[1].textContent = 'Ir para o fim'; Fim.classList.remove('tem') } Fim.hidden = f }; Fim.onclick = () => { L.scrollTo({ top: L.scrollHeight, behavior: SIS.calmo.matches ? 'auto' : 'smooth' }); L.focus({ preventScroll: true }) };
        let busca1 = false, acabou = false; const anteriores = async () => {
          const p1 = L.querySelector('.co-msg'); if (busca1 || acabou || !p1) return; busca1 = true; const b = Ant.firstElementChild; b.setAttribute('aria-busy', 'true'); b.textContent = 'Buscando…'; const r = await PONTE.corp({ action: 'chat.listar', antes: p1.dataset.m }); busca1 = false; if (solto || !B.isConnected) return; b.removeAttribute('aria-busy');
          if (!r.ok) { b.textContent = 'Não veio. Tentar de novo'; diz(cru(r.erro)); return }
          const h = L.scrollHeight, t = L.scrollTop, foco = document.activeElement === b; Ant.insertAdjacentHTML('afterend', r.mensagens.map(fala).join('')); if (r.mais) b.textContent = 'Mensagens anteriores'; else { acabou = true; Ant.innerHTML = '<small>A conversa começa aqui.</small>'; if (foco) L.focus({ preventScroll: true }) } L.scrollTop = t + L.scrollHeight - h; diz(r.mensagens.length ? `${r.mensagens.length} mensagens anteriores.` : 'Não há mensagens anteriores.')
        };
        if (Ant) Ant.firstElementChild.onclick = anteriores;
        const ponta = () => { if (!L.isConnected || amplo) return; const y = L.getBoundingClientRect().top + 62, some = new Set(); for (let m = L.querySelector('.co-msg'); m; m = m.nextElementSibling) { if (!m.classList.contains('co-msg')) continue; if (m.getBoundingClientRect().bottom < y) some.add(m); else break } for (const m of L.querySelectorAll('.co-msg')) if (m.classList.contains('ponta') !== some.has(m)) m.classList.toggle('ponta') }; requestAnimationFrame(() => requestAnimationFrame(ponta)); setTimeout(ponta, 900);   // sobrou só o fim de um balão embaixo do título: ele some
        let subiu = false; L.addEventListener('scroll', () => { noFim(); ponta(); if (!Ant) return; if (L.scrollTop > 160) subiu = true; else if (subiu && L.scrollTop < 60 && !/Tentar/.test(Ant.textContent)) { subiu = false; anteriores() } }, { passive: true });
        // só entra o que é novo: quem está lendo as antigas não perde o lugar
        /* cada mensagem com o visual que a pessoa escolheu no mini perfil */
        /* como no WhatsApp (dono, 01/01/2027): falas seguidas da mesma pessoa, no mesmo dia, ficam juntas, só a primeira com foto, nome e pontinha;
           a data sai do balão e vira uma marca entre um dia e outro */
        const diaTxt = ms => { const d = dia(ms); return d === dia(Date.now()) ? 'Hoje' : d === dia(Date.now() - 864e5) ? 'Ontem' : new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: 'numeric', month: 'long', ...(d.slice(-4) === dia(Date.now()).slice(-4) ? {} : { year: 'numeric' }) }).format(ms) };
        const junta = () => {
          let a = null, D1 = ''; for (const x of L.querySelectorAll('.co-dia')) x.remove();
          for (const x of L.querySelectorAll('.co-msg')) {
            const d = dia(+x.dataset.em), novo = d !== D1, seg = !novo && !!a && !!x.dataset.de && a.dataset.de === x.dataset.de, era = x.classList.contains('seg'); if (novo) { D1 = d; x.insertAdjacentHTML('beforebegin', `<li class="co-dia"><span>${diaTxt(+x.dataset.em)}</span></li>`) }
            if (era !== seg) { x.classList.toggle('seg', seg); SIS.gente.muda(x.querySelector(':scope>div')) } a = x
          }
        };
        const veste = () => { junta(); for (const x of L.querySelectorAll('.co-msg')) agarra.observe(x); const ms = [...L.querySelectorAll('.co-msg[data-de]')].filter(x => x.dataset.de), poe = () => { if (!L.isConnected) return; const fim = pp.noFim(); for (const x of ms) { if (x._ves) continue; const id = x.dataset.de; if (!SIS.gente.tem(id)) continue; x._ves = 1; const b = x.querySelector('.co-pfb'), g = x.querySelector('.gn'); if (b) b.innerHTML = SIS.gente.face(id, g ? inicialDe(g.textContent) : b.textContent.trim()); if (g) g.innerHTML = SIS.gente.nome(id, esc(cru(g.textContent))); SIS.gente.balao(id, x.querySelector(':scope>div')) } pp.mede(fim ? 'fim' : 'fica'); if (fim) setTimeout(() => document.fonts.ready.then(() => !solto && L.isConnected && L.scrollHeight - L.scrollTop - L.clientHeight < 140 && pp.mede('fim')), 420) }; poe(); SIS.gente.pega(ms.map(x => x.dataset.de)).then(ok => ok && poe()) };
        /* a conversa abre no fim e fica no fim: cada balão que cresce ao ser pintado empurra a rolagem junto, até a pessoa subir */
        let preso = true, hT = 0, hC = 0; const agarra = new ResizeObserver(() => { hT = L.scrollHeight; hC = L.clientHeight; if (preso && !solto && L.isConnected) { L.scrollTop = hT; noFim() } }); agarra.observe(L); soltas.push(() => agarra.disconnect());
        L.addEventListener('scroll', () => { if (L.scrollHeight === hT && L.clientHeight === hC) preso = pp.noFim(); else { hT = L.scrollHeight; hC = L.clientHeight } }, { passive: true });
        L.addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (b) SIS.perfil(b.dataset.pf) }); veste();
        const deNovo = () => { if (!L.isConnected) return document.removeEventListener('gente', deNovo); L.querySelectorAll('.co-msg[data-de]').forEach(x => { x._ves = 0; const b = x.querySelector(':scope>div'), f = x.querySelector('.co-pfb'), g = x.querySelector('.gn'); if (b) SIS.gente.tira(b); if (g) g.innerHTML = esc(cru(g.querySelector('.nm')?.dataset.n || g.textContent)); if (f && g) f.innerHTML = inicialDe(g.textContent) }); veste() }; document.addEventListener('gente', deNovo);
        const chega = (l, minha) => {
          const id = D.minha && D.minha.id, tinha = new Set((D.chat || []).map(c => c.id)), novas = l.filter(c => !tinha.has(c.id)), estreia = !D.chat, fim = pp.noFim(); if (!id || (!novas.length && !estreia)) return; D.chat = [...(D.chat || []), ...novas].sort((a, b) => a.em - b.em).slice(-60);
          B.querySelector('.co-vz')?.remove(); if (!D.chat.length) return L.insertAdjacentHTML('afterend', nada()); novas.forEach(c => { L.insertAdjacentHTML('beforeend', fala(c)); if (!estreia) L.lastElementChild.classList.add('nova') }); if (!amplo && fim) { const l = L.querySelectorAll('.co-msg'); for (let i = 0; i < l.length - 60; i++) l[i].remove() } pp.mede(estreia || minha || fim ? 'fim' : 'fica'); veste(); noFim(); if (!estreia && !minha && !fim) { Fim.children[1].textContent = 'Mensagens novas: ir para o fim'; Fim.classList.add('tem') }
          const deles = novas.filter(c => !c.eu); if (!estreia && deles.length) { SOM.tocar('link', .45); diz(deles.length === 1 ? `${cru(deles[0].de)}: ${cru(deles[0].texto)}` : `${deles.length} mensagens novas.`) }
        };
        const ouve = async () => { if (!viva || solto || !B.isConnected || document.hidden || document.documentElement.classList.contains('coberto')) return; const r = await PONTE.corp({ action: 'chat.listar' }); if (!viva || solto || !B.isConnected) return; if (r.ok) { Er.dataset.r && (Er.textContent = '', delete Er.dataset.r); chega(r.mensagens) } else if (!D.chat) { const poe = (n, t) => { if (n && n.textContent !== t) n.textContent = t }; poe(Er, cru(r.erro)); Er.dataset.r = 1; poe(B.querySelector('.co-vz p'), 'A conversa não abriu. Tentando de novo…') } };
        if (ouveChat) ouveChat(); const semSinal = setInterval(ouve, 20000), solto1 = PONTE.ouve('chat', ouve); ouveChat = () => { clearInterval(semSinal); solto1(); ouveChat = 0 }; ouve();
        I.oninput = () => { rasc.msg = I.value; E.setAttribute('aria-disabled', manda || !I.value.trim()); const f = 300 - I.value.length; Er.textContent = ''; I.removeAttribute('aria-invalid'); I.removeAttribute('aria-describedby'); Ct.textContent = f <= 20 ? `${f} letras restantes` : ''; if (f === 20 || !f) diz(`${f} letras restantes.`) };
        F.onsubmit = async e => { e.preventDefault(); const t = I.value.trim(); if (!t || manda) return; manda = true; E.setAttribute('aria-disabled', 'true'); E.setAttribute('aria-busy', 'true'); const r = await PONTE.corp({ action: 'chat.enviar', texto: t }); manda = false; E.removeAttribute('aria-busy');
          if (r.ok && rasc.msg && rasc.msg.trim() === t) rasc.msg = ''; if (!viva) return r.ok ? 0 : aviso(r.erro, 1); if (!B.isConnected || solto) { const O = [...document.querySelectorAll('.co-ch .co-in')].pop(); if (O) { if (r.ok && O.value.trim() === t) O.value = ''; O.dispatchEvent(new Event('input')) } return r.ok ? 0 : aviso(r.erro, 1) } if (!r.ok) { E.setAttribute('aria-disabled', !I.value.trim()); Er.textContent = cru(r.erro); I.setAttribute('aria-invalid', 'true'); I.setAttribute('aria-describedby', Er.id); return SOM.tocar('erro', .5) } if (I.value.trim() === t) I.value = ''; I.oninput(); chega([r.mensagem], true); SOM.tocar('link', .6); diz('Mensagem enviada.'); if (!cel.matches) I.focus({ preventScroll: true }) };
        noFim(); return fora;
      }

      /* ---------- as partes: servem à janela da direita e às janelas do celular ---------- */
      const refaz = (id, S, foco) => { if (S && S.viva && S.viva()) S.fecha(); const pg = cel.matches ? [...el.querySelectorAll('.pg-abas button')].findIndex(x => x.getAttribute('aria-selected') === 'true') : 0; tudo({ pag: Math.max(0, pg), foco }) };
      const P = {
        membros(B) {
          const m = D.minha, ord = { lider: 0, vice: 1, membro: 2 };
          B.innerHTML = lista([...m.membros].sort((a, b) => ord[a.c] - ord[b.c]).map(p => `<li class="co-mb c-${p.c}"><button type="button" class="co-pfb" data-pf="${p.id}" aria-label="Ver o perfil de ${esc(p.n)}">${SIS.gente.face(p.id, inicialDe(p.n))}<div><b>${SIS.gente.nome(p.id, esc(p.n))}${p.eu ? ' <small>você</small>' : ''}</b><small>${CARGO[p.c]} · desde ${mes(p.em)}</small></div></button>${lider() && !p.eu ? `<button type="button" class="co-g" data-g="${p.id}" aria-label="Gerir ${esc(p.n)}">Gerir</button>` : ''}</li>`), 'co-mbs', 'Membros') + `<div class="co-pe">${bt('coCv2', 'Convidar', '', m.membros.length >= D.max ? 'aria-disabled="true"' : '')}</div>`;
          const p = emPaginas(B.querySelector('.pp')); B.onclick = e => { const b = e.target.closest('[data-pf]'); if (b) SIS.perfil(b.dataset.pf) }; const vesteM = outra => SIS.gente.pega(m.membros.map(x => x.id)).then(ok => { if ((ok || outra) && B.isConnected) m.membros.forEach(x => { const b = B.querySelector(`[data-pf="${x.id}"]`); if (!b) return; const f = b.querySelector('.co-ini'), n = b.querySelector('b'); f.outerHTML = SIS.gente.face(x.id, inicialDe(x.n)); n.innerHTML = SIS.gente.nome(x.id, esc(x.n)) + (x.eu ? ' <small>você</small>' : '') }) }); vesteM(); const uma = B.firstElementChild, deNovo = () => { if (!uma.isConnected) return document.removeEventListener('gente', deNovo); vesteM(true) }; document.addEventListener('gente', deNovo); B.querySelectorAll('[data-g]').forEach(b => b.onclick = () => janela('gerir', b.dataset.g)); B.querySelector('#coCv2').onclick = () => m.membros.length >= D.max ? (SOM.tocar('erro', .6), aviso(`A Corporação já tem ${D.max} membros.`)) : janela('convidar'); return p.solta;
        },
        gerir(B, id, S) {
          const m = D.minha, p = m.membros.find(x => x.id === id);
          const base = () => { B.innerHTML = `<div class="co-qm">${inicialDe(p.n)}<div><b>${esc(p.n)}</b><small>${CARGO[p.c]} · desde ${dia(p.em)}</small></div></div><div class="co-pil">${bt('g1', p.c === 'membro' ? 'Tornar vice-líder' : 'Tornar membro')}${bt('g2', 'Passar a liderança')}${bt('g3', 'Remover', 'perigo')}</div>`;
            const manda = async (c, b, txt) => { const r = await faz(c, b); if (!r) return; if (r.ok) SOM.tocar('confirma'); aviso(r.ok ? txt : r.erro, !r.ok); if (viva) refaz('membros', S, D.minha && D.minha.membros.some(x => x.id === p.id) && lider() ? `[data-g="${p.id}"]` : '#coCv2'); else if (S.viva()) S.fecha() };
            B.querySelector('#g1').onclick = e => { const c = p.c === 'membro' ? 'vice' : 'membro'; manda({ action: 'membro.cargo', playerId: p.id, cargo: c }, e.currentTarget, `${esc(p.n)} agora é ${CARGO[c].toLowerCase()}.`) };
            B.querySelector('#g2').onclick = () => certeza(`Passar a liderança para ${esc(p.n)}?`, 'Você vira vice-líder e só a nova liderança pode devolver o cargo.', 'Passar', b => manda({ action: 'lideranca.passar', playerId: p.id }, b, `${esc(p.n)} agora lidera a Corporação.`));
            B.querySelector('#g3').onclick = () => certeza(`Remover ${esc(p.n)}?`, 'Para voltar, será preciso um novo pedido ou convite.', 'Remover', b => manda({ action: 'membro.remover', playerId: p.id }, b, `${esc(p.n)} saiu da Corporação.`)) };
          const certeza = (t, x, ok, f) => { B.innerHTML = `<h3>${t}</h3><p class="co-p" id="gT">${x}</p><div class="co-bts">${bt('gN', 'Voltar', '', 'aria-describedby="gT"')}${bt('gS', ok, 'sim')}</div>`; B.querySelector('#gN').onclick = () => { base(); B.querySelector('button').focus() }; const t0 = performance.now(); B.querySelector('#gS').onclick = e => { if (performance.now() - t0 > 450) f(e.currentTarget) }; B.querySelector('#gN').focus() };
          base();
        },
        convidar(B, _, S) {
          const m = D.minha, pinta = (er = '', ok = '') => {
            B.innerHTML = `<form id="cvF" autocomplete="off"><label for="cvN">Nome do personagem</label><div class="co-jn2"><input class="co-in" id="cvN" maxlength="40">${bt('cvB', 'Convidar', 'sim', 'aria-disabled="true"').replace('type="button"', 'type="submit"')}</div><p class="co-er${ok ? ' ok' : ''}" role="alert">${er || ok}</p></form>${decide() ? '' : '<p class="co-p">O seu convite passa pelo líder ou pelo vice-líder antes da entrada.</p>'}<h3>Convites enviados</h3>${D.enviados.length ? lista(D.enviados.map(v => `<li class="co-mb">${inicialDe(v.para)}<div><b>${esc(v.para)}</b><small>por ${esc(v.de)}</small></div>${v.de === eu().n || decide() ? `<button type="button" class="co-g" data-c="${v.id}" aria-label="Cancelar o convite de ${esc(v.para)}">Cancelar</button>` : ''}</li>`), 'co-mbs') : '<p class="co-p">Nenhum convite esperando resposta.</p>'}`;
            const I = B.querySelector('#cvN'), pp = B.querySelector('.pp') && emPaginas(B.querySelector('.pp')); pp && soltas.push(pp.solta); I.oninput = () => B.querySelector('#cvB').setAttribute('aria-disabled', I.value.trim().length < 2); if (!cel.matches || er || ok) I.focus();
            B.querySelectorAll('[data-c]').forEach(b => b.onclick = async () => { const r = await faz({ action: 'convite.cancelar', id: b.dataset.c }, b); if (!r) return; if (r.ok) SOM.tocar('fecha', .6); if (!D.minha) { S.fecha(); return aviso(r.erro, 1) } if (S.viva()) r.ok ? pinta('', 'Convite cancelado.') : pinta(r.erro) });
            B.querySelector('#cvF').onsubmit = async e => { e.preventDefault(); const n = I.value.trim(); if (n.length < 2) return; const r = await faz({ action: 'convite.enviar', nome: n }, B.querySelector('#cvB')); if (!r) return; if (!D.minha) S.fecha(); if (!S.viva()) return aviso(r.ok ? 'Convite enviado.' : r.erro, !r.ok);
              if (r.ok) { SOM.tocar('confirma'); return pinta('', `Convite enviado para ${esc(n)}.`) } pinta(r.erro); B.querySelector('#cvN').value = n; B.querySelector('#cvN').oninput() };
          }; pinta();
        },
        pedidos(B, _, S) {
          B.innerHTML = D.pedidos.length ? lista(D.pedidos.map(p => `<li class="co-pd"><div class="co-qm">${inicialDe(p.n)}<div><b>${esc(p.n)}</b><small>${p.origem === 'convite' ? `Convite de ${esc(p.por)}` : 'Pelo código'} · ${dia(p.em)}</small></div></div><dl>${p.desde ? `<div><dt>No DEVO desde</dt><dd>${dia(p.desde)}</dd></div>` : ''}${p.dv ? `<div><dt>Deadly Votes</dt><dd>${p.dv.participou}, sobreviveu a ${p.dv.sobreviveu}</dd></div>` : ''}${p.cartas === undefined ? '' : `<div><dt>Cartas</dt><dd>${p.cartas}</dd></div>`}${p.ap === undefined ? '' : `<div><dt>Segunda aparência</dt><dd>${p.ap ? `${esc(p.ap.nome)} · ${esc(p.ap.tipo)}` : 'Não tem'}</dd></div>`}</dl><div class="co-duo">${bt('', 'Aprovar', 'sim', `data-s="${p.id}" aria-label="Aprovar ${esc(p.n)}"`)}${bt('', 'Recusar', '', `data-n="${p.id}" aria-label="Recusar ${esc(p.n)}"`)}</div></li>`), 'co-pds', 'Pedidos de entrada') : vazio('Nenhum pedido', 'Quando alguém usar o código da Corporação, o pedido aparece aqui.');
          const pp = emPaginas(B.querySelector('.pp') || B, { cabe: S ? .7 : 0 }), age = async (id, sim, b) => {
            const p = D.pedidos.find(x => x.id === id); if (!p) return; if (sim && D.minha.membros.length >= D.max) { SOM.tocar('erro', .7); return aviso(`A Corporação já tem ${D.max} membros.`) }
            const r = await faz({ action: 'pedido.decidir', id, decisao: sim ? 'aprovar' : 'recusar' }, b); if (!r) return; if (r.ok) SOM.tocar(sim ? 'confirma' : 'fecha', sim ? 1 : .6); aviso(!r.ok ? r.erro : sim ? `<b>${esc(p.n)}</b> entrou na Corporação.` : `O pedido de ${esc(p.n)} foi recusado.`);
            const m = D.minha; if (!viva) return; if (!m || !decide()) { if (S && S.viva()) S.fecha(); return tudo() } if (!B.isConnected || (S && !S.viva())) return mostra(m);
            pp.solta(); const n = D.pedidos.length, tb = el.querySelector('#coPl-pedidos'), q = el.querySelector('.co-qt'); if (tb) tb.innerHTML = `Pedidos${n ? ` <b class="n">${n}</b>` : ''}`; if (q) q.textContent = m.membros.length;
            /* trocou de aba enquanto esperava: o painel agora é de outra parte */
            if (!S && aba !== 'pedidos') { if (aba === 'membros' && !B.contains(document.activeElement)) { sP && sP(); sP = P.membros(B) || null } return }
            const novo = P.pedidos(B, _, S); if (S) { S.sujo = true; S.solta = novo } else sP = novo; const f = B.querySelector('[data-s]') || B.querySelector('.co-vz'); if (f) { if (!f.matches('button')) f.tabIndex = -1; f.focus({ preventScroll: true }) }
          };
          B.querySelectorAll('[data-s]').forEach(b => b.onclick = () => age(b.dataset.s, true, b)); B.querySelectorAll('[data-n]').forEach(b => b.onclick = () => age(b.dataset.n, false, b)); return pp.solta;
        },
        cartas(B, _, S) {
          let para = null, qual = null, conf = 0; const outros = D.minha.membros.filter(p => !p.eu), resta = () => Math.max(0, D.porDia - D.hoje);
          const pinta = foco => {
            const rol = B.querySelector('.co-rol')?.scrollTop || 0, lado = B.querySelector('.co-ct')?.scrollLeft || 0, lp = B.querySelector('.co-pq')?.scrollLeft || 0, C = Object.fromEntries(PONTE.d.colecao.filter(x => CARTAS[x.id]).map(x => [x.id, x.n])), presa = id => (D.presas[id] || 0) >= C[id], ids = Object.keys(C), c = qual && CARTA(qual), d = outros.find(p => p.id === para);
            B.innerHTML = !outros.length ? vazio('Ninguém para receber', 'As cartas só circulam entre membros.') : !ids.length ? vazio('Sem cartas', 'Você não tem cartas para transferir.') : `<div class="co-rol"><p class="of-r">Qual carta<b>${resta()} de ${D.porDia} hoje</b></p><ul class="co-ct">${ids.map(id => `<li><button type="button" data-q="${id}" aria-pressed="${qual === id}" ${presa(id) ? 'aria-disabled="true"' : ''} aria-label="${CARTA(id).n}, ${C[id]} ${C[id] === 1 ? 'cópia' : 'cópias'}${presa(id) ? ', presa no Salão das Máscaras' : ''}">${CARTA_FECHADA(CARTA(id), `/images/cartas/${id}/arte-256.webp`)}<i>${presa(id) ? ICONE.cadeado : '×' + C[id]}</i></button></li>`).join('')}</ul>
<p class="of-r">Para quem</p><div class="co-pq" role="group" aria-label="Para quem">${outros.map(p => `<button type="button" data-p="${p.id}" aria-pressed="${para === p.id}">${esc(p.n)}</button>`).join('')}</div>
<div class="co-ut"><p class="of-r">Últimas transferências</p>${D.transf.slice(0, cel.matches ? 3 : 12).map(t => `<p><b>${CARTA(t.c).n}</b><small>${esc(t.de)} para ${esc(t.para)} · ${dia(t.em).replace(/ \d+$/, '')}</small></p>`).join('') || '<p>Nada ainda.</p>'}</div></div>
<p class="co-ru" id="ctR" aria-live="polite">${c && d ? `<b>${c.n}</b> vai para <b>${esc(d.n)}</b>${conf ? '. A carta sai do seu inventário na hora.' : ''}` : c ? 'Escolha um membro' : 'Escolha uma carta'}</p><div class="co-bts">${conf ? bt('ctN', 'Voltar') : ''}${bt('ctT', conf ? 'Confirmar' : 'Transferir', 'sim', 'aria-describedby="ctR" ' + (!c || !d || !resta() ? 'aria-disabled="true"' : ''))}</div>`;
            B.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (presa(b.dataset.q)) { SOM.tocar('erro', .6); return aviso('Essa carta está presa no Salão das Máscaras.') } qual = qual === b.dataset.q ? null : b.dataset.q; conf = 0; SOM.tocar('toque', .6); pinta(`[data-q="${b.dataset.q}"]`) }); B.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { para = b.dataset.p; conf = 0; SOM.tocar('toque', .6); pinta(`[data-p="${para}"]`) });
            const t = B.querySelector('#ctT'); if (t) t.onclick = async () => { if (t.getAttribute('aria-disabled') === 'true') { SOM.tocar('erro', .6); if (!resta()) aviso(`Limite de ${D.porDia} transferências por dia atingido.`); return } if (!conf) { conf = performance.now(); return pinta('#ctT') } if (performance.now() - conf < 450) return; const foi = qual, r = await faz({ action: 'carta.transferir', carta: foi, para }, t); if (!r) return; if (r.ok) { SOM.tocar('confirma'); aviso(`<b>${c.n}</b> foi para ${esc(d.n)}.`); if (qual === foi) qual = null } else aviso(r.erro, 1); conf = 0; if (!D.minha && S && S.viva()) return S.fecha(); if (viva && D.minha && B.querySelector('.co-rol') && (S || aba === 'cartas' || cel.matches)) pinta(t.isConnected || !B.contains(document.activeElement) ? r.ok ? '[data-q]' : '#ctT' : qual ? `[data-q="${qual}"]` : '[data-q]') }; const n = B.querySelector('#ctN'); if (n) n.onclick = () => { conf = 0; pinta('#ctT') };
            const R = B.querySelector('.co-rol'); if (R) { const F = B.querySelector('.co-ct'), v = () => F.classList.toggle('tem', F.scrollWidth - F.clientWidth - F.scrollLeft > 6); F.onscroll = v; if (ids.length > 8) F.classList.add('tem', 'mt'); requestAnimationFrame(v); R.scrollTop = rol; B.querySelector('.co-ct').scrollLeft = lado; B.querySelector('.co-pq').scrollLeft = lp } if (foco) B.querySelector(foco)?.focus({ preventScroll: true });
          }; pinta();
        },
        recrutar(B, _, S) {
          if (!decide()) { B.innerHTML = vazio('Só líder e vice-líder', 'Eles publicam o anúncio no Salão das Máscaras. Você pode convidar Records em Membros.'); return }
          if (D.minha.anunciou) { B.innerHTML = vazio('Anúncio publicado', 'Já está no Salão das Máscaras, com o código da Corporação. Amanhã você pode publicar outro.'); return }
          B.innerHTML = `<form class="co-rc" autocomplete="off"><p class="co-p">O anúncio vai para o Salão das Máscaras com o código ${D.minha.codigo}. Um por dia.</p><label for="rcT">Título</label><input class="co-in" id="rcT" maxlength="80" placeholder="Quem vocês procuram"><label for="rcX">Texto</label><textarea class="co-in" id="rcX" maxlength="480" rows="5" placeholder="O que oferecem e o que esperam"></textarea><div class="co-bts">${bt('rcB', 'Publicar', 'sim', 'aria-disabled="true"').replace('type="button"', 'type="submit"')}</div></form>`;
          const t = B.querySelector('#rcT'), x = B.querySelector('#rcX'), ok = () => t.value.trim().length > 2 && x.value.trim().length > 2, pinta = () => { rasc.anuncio = [t.value, x.value]; B.querySelector('#rcB').setAttribute('aria-disabled', !ok()) }; if (rasc.anuncio) [t.value, x.value] = rasc.anuncio; t.oninput = x.oninput = pinta; pinta();
          B.querySelector('form').onsubmit = async e => { e.preventDefault(); if (!ok()) return SOM.tocar('erro', .6); const r = await faz({ action: 'recrutamento.publicar', titulo: t.value.trim(), texto: x.value.trim() }, B.querySelector('#rcB')); if (!r) return; if (r.ok) { rasc.anuncio = null; SOM.tocar('confirma') } aviso(r.ok ? 'Anúncio publicado no Salão das Máscaras.' : r.erro, !r.ok); if (!viva || !B.isConnected || (!r.ok && !(D.minha && D.minha.anunciou))) return; if (S) return S.fecha(); if (!e.target.isConnected) return; P.recrutar(B); const z = B.querySelector('.co-vz'); if (z) { z.tabIndex = -1; z.focus({ preventScroll: true }) } };
        },
        parede(B, _, S) {
          const m = D.minha; let sel = m.papel, prop = doAparelho(sel) ? sel : null; const nome = () => !sel ? 'Fundo do Sistema' : doAparelho(sel) ? 'Imagem do aparelho' : PAPEIS.find(p => p[0] === sel)[1];
          const pinta = foco => {
            B.innerHTML = `<div class="pa-v${sel ? '' : ' pad'}">${sel ? `<i${doAparelho(sel) ? ' class="foto"' : ''} style="background-image:url('${PAREDE(sel)}')"></i>` : ''}<b>${nome()}</b>${sel === m.papel ? '<small>Em uso</small>' : ''}</div><div class="pa-g" role="group" aria-label="Papéis de parede">${PAPEIS.map(([id, n]) => `<button type="button" data-w="${id}" aria-pressed="${sel === id}" aria-label="${n}"><i style="background-image:url('${PAREDE(id)}')"></i><small>${n.split(' ')[0]}</small></button>`).join('')}<button type="button" class="tx" data-w="" aria-pressed="${!sel}">Fundo do Sistema</button><button type="button" class="tx" id="paA" aria-pressed="${doAparelho(sel)}" ${prop ? `style="background-image:url('${PAREDE(prop)}')"` : ''}><span>Do aparelho</span></button><input type="file" id="paF" accept="image/*" hidden></div><p class="co-er" role="alert" id="paE"></p><div class="co-bts">${bt('paN', 'Cancelar')}${bt('paS', 'Usar este', 'sim', sel === m.papel ? 'aria-disabled="true"' : '')}</div>`;
            B.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { sel = b.dataset.w || null; SOM.tocar('toque', .6); pinta(`[data-w="${b.dataset.w}"]`) }); const F = B.querySelector('#paF'); B.querySelector('#paA').onclick = () => F.click();
            let lendo = 0; F.onchange = async () => { if (!F.files[0]) return; let im; const n = ++lendo, diz = t => { if (B.contains(F)) B.querySelector('#paE').textContent = t }, tm = setTimeout(() => diz('Preparando a imagem…'), 400); try { im = await IMAGEM.pega(F) } catch (e) { if (n === lendo) diz(e.message); return } finally { clearTimeout(tm) } if (n !== lendo || !im || !B.contains(F)) return; const k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); const c2 = cv.getContext('2d'); c2.fillStyle = '#17171a'; c2.fillRect(0, 0, cv.width, cv.height); c2.drawImage(im, 0, 0, cv.width, cv.height); for (const qual of [.82, .7, .55, .4]) { sel = prop = cv.toDataURL('image/jpeg', qual); if (prop.length < 1.15e6) break } SOM.tocar('confirma', .7); pinta('#paA') };
            B.querySelector('#paN').onclick = S.fecha; B.querySelector('#paS').onclick = async e => { if (sel === m.papel) return; B.querySelector('#paN span').textContent = 'Fechar'; const ap = doAparelho(sel), r = await faz({ action: 'papel.definir', papel: ap ? 'imagem' : sel, ...(ap ? { imagem: sel } : {}) }, e.currentTarget); if (!r) return; if (!r.ok) { if (S.viva()) B.querySelector('#paE').textContent = cru(r.erro); else aviso(r.erro, 1); return } if (S.viva()) S.fecha(); SOM.tocar('tema', .7); viva && parede(true); repapel && repapel(); aviso('Papel de parede trocado para todos os membros.') }; if (foco) B.querySelector(foco)?.focus({ preventScroll: true });
          }; pinta();
        },
        risco(B, { c, vai }, S) { B.innerHTML = `<h3>${esc(c.nome)}</h3><p class="co-al" id="rkT">A Companhia de Despertados classificou esta Corporação como terrorista. Entrar numa Necro-Corporação é por sua conta e risco.</p><div class="co-bts">${bt('rkN', 'Voltar', '', 'aria-describedby="rkT"')}${bt('rkS', 'Aceitar convite', 'sim')}</div>`; B.querySelector('#rkN').onclick = S.fecha; B.querySelector('#rkS').onclick = () => { S.fecha(); vai() }; B.querySelector('#rkN').focus() },
        rivais(B) { const r = D.minha.rivais.map(c => ({ ...c, cl: c.classificacao })); B.innerHTML = r.length ? `<ul class="co-rv">${r.map(c => `<li><span class="mb">${BRASAO(c.brasao, { necro: necro(c) })}</span><div><b>${esc(c.nome)}</b><small>${necro(c) ? 'Necro-Corporação' : 'Corporação oficial'}</small></div></li>`).join('')}</ul>` : vazio('Nenhuma rivalidade registrada', 'Tome cuidado com as Corporações Rivais e com as Corporações Globais.') },
        jogos(B) { const n = D.minha.membros.length; B.innerHTML = `<ul class="co-jg">${D.jogos.map(j => `<li><b>${esc(j.titulo)}</b><em>Em breve</em><p>${esc(j.descricao.replace(/^\[PROVISÓRIO\] */, ''))}</p><small>${n >= j.minMembros ? 'Vocês já têm membros suficientes' : j.minMembros - n === 1 ? 'Falta 1 membro' : `Faltam ${j.minMembros - n} membros`} (mínimo de ${j.minMembros})</small></li>`).join('')}</ul>`; if (!D.jogos.length) B.innerHTML = vazio('Em breve', 'Ainda não há jogos coletivos.') },
        regras(B) { B.innerHTML = '<div class="co-rg"></div>'; return CD.leitor(B.firstElementChild, D.regras.artigos.map(a => a.replace(/^\[PROVISÓRIO\] */, '')).map(a => { const [, n, r] = /^([IVXLCDM]+)\. (.*)$/s.exec(a) || [, '', a]; return `<p class="junto">${n ? `<b>${n}.</b> ` : ''}${esc(r)}</p>` }).join('') + '<p class="junto">Quando essas regras são violadas, a Corporação passa a ser classificada como terrorista: uma Necro-Corporação.</p>', esc(D.regras.titulo)) },
        sair(B, _, S) {
          const m = D.minha, so = m.membros.length < 2, tr = lider() && !so; B.innerHTML = `<h3>Sair desta Corporação?</h3><p class="co-p" id="srT">${tr ? 'Passe a liderança para outro membro antes de sair.' : so ? 'Você é o último membro: ao sair, a Corporação se dissolve e o código deixa de valer.' : 'Você perde o chat, as trocas entre membros e os jogos coletivos. Para voltar, precisará de um novo pedido.'}</p><div class="co-bts">${bt('srN', 'Ficar', '', 'aria-describedby="srT"')}${tr ? '' : bt('srS', 'Sair', 'sim')}</div>`;
          B.querySelector('#srN').onclick = S.fecha; B.querySelector('#srN').focus(); const s = B.querySelector('#srS'); if (s) s.onclick = async () => { const r = await faz({ action: 'sair' }, s); if (!r) return; if (!r.ok) { aviso(r.erro, 1); if (S.viva()) S.fecha(); return viva && tudo({ foco: 'h1' }) } rasc.msg = ''; rasc.anuncio = null; if (S.viva()) S.fecha(); if (!viva) return aviso('Você saiu da Corporação.'); SOM.tocar('fecha'); el.classList.remove('necro'); tudo({ foco: 'h1' }); aviso('Você saiu da Corporação.') };
        },
        mais(B, todos) {
          const n = decide() ? D.pedidos.length : 0, it = [...(todos ? [...(decide() ? [['pedidos', 'Pedidos', n ? `${n} esperando resposta` : 'Nenhum agora', n]] : []), ['cartas', 'Cartas', 'Transferir para um membro'], ['recrutar', 'Recrutar', 'Anunciar no Salão das Máscaras'], ...(lider() ? [['parede', 'Papel de parede', 'O fundo de todos os membros']] : [])] : []), ['rivais', 'Rivais', D.minha.rivais.length ? `${D.minha.rivais.length} ${D.minha.rivais.length === 1 ? 'registrada' : 'registradas'}` : 'Nenhuma registrada'], ['jogos', 'Jogos coletivos', 'Em breve'], ['regras', 'Código da Companhia', 'As regras de toda Corporação'], ['melissa', 'Chamar a Companhia', 'Melissa explica as Corporações'], ['sair', 'Sair da Corporação', '']];
          B.innerHTML = `<ul class="co-mais" style="--l:${Math.ceil((it.length - 1) / 2)}">${it.map(([id, t, s, k]) => `<li><button type="button" data-j="${id}"><i class="ic" aria-hidden="true"><img src="/v3/${id === 'melissa' ? 'melissa/confiante' : 'img-corp/ic-' + id}.webp" alt=""></i><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${k ? `<b class="n">${k}</b>` : ''}${ICONE.seta}</button></li>`).join('')}</ul>`;
          B.querySelectorAll('[data-j]').forEach(b => b.onclick = () => b.dataset.j === 'melissa' ? chamada() : janela(b.dataset.j));
        },
      };

      /* ================= a chamada da Melissa ================= */
      // quem desenha é a chamada do Sistema (chamada.js), com o texto da própria cena; a mesma que o jogo faz tocar sozinha
      const CHAMADA = 'melissa-corporacoes', naChamada = () => PONTE.d.chamada === CHAMADA;
      function chamada() { if (!naChamada() && !PONTE.chama(CHAMADA, true)) aviso('A Companhia não atendeu. Tente de novo.') }
      const ouviu = e => { if (e.detail.id !== CHAMADA) return; if (e.detail.fim) D.cenaVista = true; if (e.detail.fim || D.pula) vista() }; document.addEventListener('chamada-fim', ouviu);

      // a chamada foi vista: o servidor guarda, e quem a ouviu inteira fica com a cena concluída
      function vista() { if (!D.apresentado) { D.apresentado = D.pula = true; PONTE.corp({ action: 'apresentacao.concluir' }) } }

      /* o que mudou no servidor (um pedido aprovado, um convite novo) entra sozinho, sem tirar o que o jogador está fazendo */
      const saiu = () => tela.m && (!D.minha || D.minha.id !== tela.m.id);   // carta marcada e lema em rascunho só seguram a tela de quem ainda é da Corporação
      const naVez = () => !document.hidden && !ocupado && (saiu() || !el.querySelector('.co-lf,#coPl .co-ct [aria-pressed="true"]')) && !naChamada() && !document.querySelector('.veu') && !(el.contains(document.activeElement) && document.activeElement.matches('input,textarea') && (document.activeElement.value || document.activeElement.matches('.co-in'))) && (saiu() || !(l => l && l.offsetParent && l.scrollHeight - l.scrollTop - l.clientHeight > 60)(el.querySelector('.co-fl .pp-l')));
      let tVez = 0; const mostra = antes => { clearTimeout(tVez); if (!viva) return; if (!naVez()) { tVez = setTimeout(mostra, 1200, antes); return }
        const m = D.minha, f = document.activeElement, foco = el.contains(f) && CD.chave ? CD.chave(f) : ''; if (m && m.id !== antes.id) return entra(); tudo({ pag: pgAtual(), foco }); if (antes.id && !m) aviso(`Você não faz mais parte de <b>${esc(antes.nome)}</b>.`) };
      const confere = async () => { if (document.hidden || ocupado || naChamada()) return; await busca(); if (!viva) return; if (D.trancada) return SIS.refaz(true); if (tela.foto !== foto) mostra(tela.m || {}) };
      tudo(); confere(); const tC = setInterval(() => document.documentElement.classList.contains('coberto') || confere(), 45000), calaC = PONTE.ouve('corporacoes', () => document.documentElement.classList.contains('coberto') || confere()); document.addEventListener('ponte-volta', confere);
      const toca = n => viva && (naChamada() || PONTE.chama(CHAMADA, true) || (n && depois(() => toca(n - 1), 1500)));   // na primeira visita ela toca sozinha; se o jogo ainda carrega, tenta de novo em silêncio
      if (!D.apresentado) D.cenaVista ? vista() : depois(() => toca(4), 500);
      return () => { viva = false; T.forEach(clearTimeout); clearTimeout(tVez); clearInterval(tC); calaC(); if (ouveChat) ouveChat(); document.removeEventListener('ponte-volta', confere); document.removeEventListener('chamada-fim', ouviu); limpaPartes() };
    }
  };
})();
