/* Inventário · a mochila: cartas (save do jogo) e itens (/api/eu?parte=inventario, pela ponte) num lugar só, com filtros por
   tipo, resumo, e daqui ele vai para onde o item é usado. Nomes e descrições são os do catálogo do jogo. */
(function () {
  const { SOM, ICONE } = SIS, K = PONTE.cat;
  const POCO = (n, px = 128) => `/images/poco/itens/${n}-${px}.webp`, MINI = id => `/images/cartas/${id}/arte-256.webp`, ARTE_C = id => `/images/cartas/${id}/arte-512.webp`;
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const esp = s => String(s ?? '');   // os textos já chegam limpos pela ponte
  let VISTO = 0; try { VISTO = +localStorage.getItem('devo-v3-inventario') || 0 } catch {}

  // raridades: itens (comum…arcano) e cartas (comum…lendária) na mesma régua de cor
  const RI = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário', arcano: 'Arcano' };
  const RC = K.raridades;
  const COR = { comum: 'comum', incomum: 'incomum', raro: 'raro', rara: 'raro', epico: 'epico', ultra_rara: 'lendario', lendario: 'lendario', lendaria: 'arcano', unica: 'arcano', promocional: 'arcano', arcano: 'arcano' };
  const ORDEM_R = { comum: 0, incomum: 1, raro: 2, rara: 2, epico: 3, ultra_rara: 3, lendario: 4, lendaria: 5, unica: 6, promocional: 7, arcano: 5 };

  // a chave gravada das Torres (chave-g.css); torre nova, sem gravura, usa a do Imperador
  const CORES = { imperador: '#f5c451', observatorio: '#7fdcff', picadeiro: '#ff5c7a' };
  const CHAVE = id => { const k = CORES[id] ? id : 'imperador'; return `<span class="chg grande" data-k="${k}" style="--cor:${CORES[k]}" aria-hidden="true"><i class="co"></i><i class="ti"></i></span>` };
  window.CHAVE_G = CHAVE;
  const JOIA = `<span class="iv-joia" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M32 5l19 14v26L32 59 13 45V19z" fill="currentColor" fill-opacity=".14" stroke-width="2.4"/><path d="M32 14l11.5 8.5v19L32 50l-11.5-8.500v-19z" fill="currentColor" fill-opacity=".2" stroke-width="1.6"/><path d="M32 5v9M51 19l-7.500 3.500M51 45l-7.500-3.500M32 59v-9M13 45l7.500-3.500M13 19l7.500 3.500M20.500 22.500L32 28l11.500-5.500M32 28v22" stroke-width="1.3" opacity=".75"/><path d="M25 26.500l4 2v9" stroke="#fff" stroke-width="1.8" opacity=".7"/></svg></span>`;

  const CARTA = {}, indexa = () => K.cartas.forEach(c => CARTA[c.id] = c); indexa(); PONTE.aoCat.push(indexa);
  let ITENS = null, erro = '', vistos = new Set();   // ITENS null = ainda não chegou
  SIS.cedo.inventario = so => { if (!so || !ITENS) PONTE.busca('inventario').then(r => { if (!ITENS && r.ok) ITENS = r.d }) };
  const juntaCartas = () => PONTE.d.colecao.map(p => { const c = CARTA[p.id]; return { id: 'carta:' + c.id, tipo: 'carta', nome: c.n, r: c.r, qtd: p.n, img: MINI(c.id), arte: ARTE_C(c.id), desc: c.ef, extra: c.t, carta: c } }).sort((a, b) => ORDEM_R[b.r] - ORDEM_R[a.r]);
  const juntaItens = () => (ITENS || []).map(i => ({ ...i, img: i.img && PONTE.arte(i.img) })).map(i => ({ ...i, svg: i.tipo === 'chave' ? CHAVE(i.id.slice(6)) : i.img ? null : JOIA, novo: VISTO && i.em > VISTO && !vistos.has(i.id) }));
  const junta = () => [...juntaCartas(), ...juntaItens()];
  let TODOS = [];

  // tipos (a ordem do jogo) com o rótulo, o retrato do filtro e para onde o item leva
  const TIPO = [
    ['carta', 'Cartas', MINI('xadrez_rainha')], ['pacote', 'Pacotes', '/v3/img-inv/pacote-presente.webp'], ['essencia', 'Essências', '/images/essencias/galo-128.webp'],
    ['chave', 'Chaves', null], ['fragmento', 'Fragmentos', POCO('fragmento', 64)], ['moeda', 'Moedas', POCO('dracma-comum', 64)],
    ['capsula', 'Cápsulas', POCO('capsula', 64)], ['cosmetico', 'Cosméticos', '/images/cosmeticos/rosa-sangue/emblema-96.webp'], ['outro', 'Outros', POCO('balde-madeira', 64)],
  ], ROT = Object.fromEntries(TIPO.map(t => [t[0], t[1]]));
  const SING = { carta: 'Carta', pacote: 'Pacote', essencia: 'Essência', chave: 'Chave', fragmento: 'Fragmento', moeda: 'Moeda', capsula: 'Cápsula', cosmetico: 'Cosmético', outro: 'Item' };
  const LEVA = { carta: ['cartas', 'Ver em Cartas'], pacote: ['oficina', 'Abrir na Casa'], fragmento: ['arcanos', 'Evoluir em Arcanos'], moeda: ['poco', 'Usar no Poço'], capsula: ['perfil', 'Abrir o Perfil'], cosmetico: ['perfil', 'Abrir o Perfil'] };
  const ONDE = { essencia: 'Usada nas Torres.', chave: 'Usada nas Torres.', capsula: 'O conteúdo fica no Diário, no Perfil.', cosmetico: 'Equipa-se no Perfil.', moeda: 'Use no Poço dos Milagres.', fragmento: 'Gaste na tela Arcanos para subir de Estágio.' };
  const GRADE_TUDO = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 5h9v9H5zM18 5h9v9h-9zM5 18h9v9H5zM18 18h9v9h-9z"/><path d="M22.5 7.5l2.5 2.5-2.5 2.5-2.5-2.5z" fill="var(--carmim)" stroke="none"/></svg>';
  const MOCHILA = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M8 12.5c0-4 3.6-7 8-7s8 3 8 7V27H8z" fill="currentColor" fill-opacity=".18"/><path d="M12 5.8V4.4a4 4 0 0 1 8 0v1.4"/><path d="M8 16h16M12.5 16v4h7v-4"/><path d="M4.6 15.5v9h3.4M27.4 15.5v9H24" stroke-width="1.4"/><path d="M16 17.4l1.4 1.4-1.4 1.4-1.4-1.4z" fill="var(--carmim)" stroke="none"/></svg>';

  let repete = false, filtro = 'tudo', escolhido = null, pagina = 0;

  SIS.telas.inventario = {
    assina: () => JSON.stringify([PONTE.d.colecao, PONTE.d.fragmentos]),
    montar(el) {
      let vivo = true; TODOS = junta(); if (!TODOS.some(i => i.id === escolhido)) escolhido = TODOS[0] ? (TODOS.find(i => i.novo) || TODOS[0]).id : null;
      const CARTAS = TODOS.filter(i => i.tipo === 'carta'), TIPOS = TIPO.filter(([k]) => TODOS.some(i => i.tipo === k)); if (filtro !== 'tudo' && !TIPOS.some(t => t[0] === filtro)) filtro = 'tudo';
      const cel = matchMedia('(max-width:760px)'), baixo = matchMedia('(max-width:760px) and (max-height:720px)'), alta = matchMedia('(min-height:656px)');
      const colunas = () => { const g = el.querySelector('#ivGrade'); return g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 8 };
      // no celular, menos fileiras em vez de encolher a tela (os alvos de toque ficam com 44 px)
      const porPagina = () => { const c = colunas(); return c * (cel.matches ? (baixo.matches && !(SIS.naJanela && alta.matches) ? 2 : 4) : c >= 8 ? 4 : 5) };
      const lista = () => TODOS.filter(i => filtro === 'tudo' || i.tipo === filtro);
      const nCartas = CARTAS.reduce((s, i) => s + i.qtd, 0), nItens = (ITENS || []).reduce((s, i) => s + i.qtd, 0);
      // no espaço, a imagem pequena; no visor do Detalhe, a de 256 (nítida em tela de alta densidade)
      const grandeDe = i => i.tipo === 'pacote' || i.tipo === 'cosmetico' ? i.img : i.img.replace(/-(64|96|128)\.webp$/, '-256.webp');
      const retrato = (i, cls = '') => i.svg ? `<span class="art ${cls}">${i.svg}</span>` : `<span class="art ${cls}${i.tipo === 'carta' ? ' carta' : ''}"><img src="${cls === 'grande' ? grandeDe(i) : i.img}" alt="" decoding="async"></span>`;
      const qtdTxt = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n);

      el.innerHTML = `
<section class="iv-mochila sis-janela" id="ivMochila" aria-labelledby="ivT">${LUZ}
  <header class="cab"><span class="ex">${MOCHILA}</span><h2 id="ivT">Inventário</h2><span class="num" id="ivN"></span></header>
  <dl class="iv-resumo">
    <div><dt>Cartas</dt><dd><b>${nCartas}</b><small>${CARTAS.length} ${CARTAS.length === 1 ? 'tipo' : 'tipos'}</small></dd></div>
    <div><dt>Itens</dt><dd><b>${ITENS ? nItens : '…'}</b><small>${ITENS ? `${ITENS.length} ${ITENS.length === 1 ? 'tipo' : 'tipos'}` : ''}</small></dd></div>
    <div class="espaco"><dt>Espaços</dt><dd><b>${TODOS.length}</b><small>ocupados</small></dd></div>
  </dl>
  <div class="iv-filtros" role="radiogroup" aria-label="Filtrar o inventário">
    <button type="button" role="radio" data-f="tudo"><span class="fi">${GRADE_TUDO}</span><span class="fr">Tudo</span><b>${TODOS.length}</b></button>
    ${TIPOS.map(([k, nome, img]) => { const n = TODOS.filter(i => i.tipo === k).length; return `<button type="button" role="radio" data-f="${k}"><span class="fi${k === 'carta' ? ' carta' : ''}">${img ? `<img src="${img}" alt="" decoding="async">` : CHAVE('imperador')}</span><span class="fr">${nome}</span><b>${n}</b></button>` }).join('')}
  </div>
  ${erro ? `<p class="iv-erro" role="alert">${erro} <button type="button" id="ivRefaz">Tentar de novo</button></p>` : ''}
  <p class="iv-filtro-nome" id="ivFN" aria-hidden="true"></p>
  <div class="iv-bandeja">
    <ul class="iv-grade" id="ivGrade" role="listbox" aria-labelledby="ivT"></ul>
  </div>
  <div class="iv-pag" id="ivPag">
    <button type="button" class="seta" id="ivAnt" aria-label="Página anterior">${ICONE.voltar}</button>
    <p id="ivPagN" aria-live="polite" aria-atomic="true"></p>
    <button type="button" class="seta" id="ivPro" aria-label="Próxima página">${ICONE.seta}</button>
  </div>
</section>
<section class="iv-detalhe sis-janela" id="ivDet" aria-labelledby="ivDT">${LUZ}
  <header class="cab"><h2 id="ivDT">Detalhe</h2></header>
  <div class="corpo" id="ivDC"></div>
</section>`;
      const PG = SIS.paginas(el, [[el.querySelector('#ivMochila'), 'Mochila'], [el.querySelector('#ivDet'), 'Detalhe']]);
      const grade = el.querySelector('#ivGrade');

      const pintaFiltros = () => {
        el.querySelectorAll('.iv-filtros button').forEach(b => { const on = b.dataset.f === filtro; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; b.setAttribute('aria-label', `${b.dataset.f === 'tudo' ? 'Tudo' : ROT[b.dataset.f]}, ${b.querySelector('b').textContent} ${b.querySelector('b').textContent === '1' ? 'espaço' : 'espaços'}`) });
        el.querySelector('#ivFN').classList.toggle('tudo', filtro === 'tudo'); el.querySelector('#ivFN').innerHTML = `<span>${filtro === 'tudo' ? 'Tudo' : ROT[filtro]}</span><i>${lista().length} ${lista().length === 1 ? 'espaço' : 'espaços'}</i>`;
      };
      const pintaGrade = (dir) => {
        const L = lista(), pp = porPagina(), paginas = Math.max(1, Math.ceil(L.length / pp));
        pagina = Math.min(pagina, paginas - 1);
        const fatia = L.slice(pagina * pp, pagina * pp + pp);
        let h = fatia.map((i, k) => `<li role="option" id="iv-${k}" data-id="${esp(i.id)}" class="slot r-${COR[i.r]}${i.novo ? ' novo' : ''}" aria-setsize="${L.length}" aria-posinset="${pagina * pp + k + 1}" aria-selected="${i.id === escolhido}" tabindex="${i.id === escolhido ? 0 : -1}" aria-label="${esp(i.nome)}, ${i.tipo === 'carta' ? RC[i.r] : RI[i.r]}, ${i.qtd} ${i.qtd === 1 ? 'unidade' : 'unidades'}${i.novo ? ', novo' : ''}">${retrato(i)}${i.qtd > 1 ? `<b class="qtd" aria-hidden="true">${qtdTxt(i.qtd)}</b>` : ''}${i.novo ? '<i class="novo-gm" aria-hidden="true"></i>' : ''}</li>`).join('');
        for (let k = fatia.length; k < pp; k++) h += '<li class="slot vazio" aria-hidden="true"></li>';
        grade.innerHTML = h;
        if (!fatia.some(i => i.id === escolhido) && grade.querySelector('.slot:not(.vazio)')) grade.querySelector('.slot:not(.vazio)').tabIndex = 0;
        // página nova desliza para o lado; filtro novo só aparece (não é "próxima página")
        if (dir && !SIS.calmo.matches) { grade.classList.remove('vemD', 'vemE', 'vemF'); void grade.offsetWidth; grade.classList.add(dir === 'f' ? 'vemF' : dir > 0 ? 'vemD' : 'vemE') }
        el.querySelector('#ivPag').hidden = paginas < 2;
        el.querySelector("#ivPagN").innerHTML = `<span class="so-leitor">Página </span><b>${pagina + 1}</b><span aria-hidden="true">/ ${paginas}</span><span class="so-leitor"> de ${paginas}</span>`;
        el.querySelector('#ivAnt').setAttribute('aria-disabled', pagina === 0); el.querySelector('#ivPro').setAttribute('aria-disabled', pagina >= paginas - 1);
        el.querySelector('#ivN').textContent = `${TODOS.length} ${TODOS.length === 1 ? 'espaço' : 'espaços'}`;
      };
      const pintaDetalhe = (anima) => {
        const i = TODOS.find(x => x.id === escolhido), box = el.querySelector('#ivDC'), sec = el.querySelector('#ivDet');
        if (!i) { box.innerHTML = `<p class="vazio">${ITENS ? 'Nenhum item ainda. Itens chegam do Poço, das Torres, dos Deadly Votes e dos prêmios da casa.' : 'Abrindo o inventário…'}</p>`; return }
        const leva = i.id.startsWith('balde:') ? ['poco', 'Escolher no Poço'] : i.id === 'grande_fragmento_arcano' ? ['arcanos', 'Ver em Arcanos'] : LEVA[i.tipo], rot = i.tipo === 'carta' ? RC[i.r] : RI[i.r];
        sec.className = sec.className.replace(/\br-\S+/g, '').trim() + ' r-' + COR[i.r];
        box.innerHTML = `
  <div class="visor${i.tipo === 'carta' ? ' de-carta' : ''}" aria-hidden="true"><i class="an a1"></i><i class="an a2"></i><i class="an a3"></i>${i.tipo === 'carta' ? `<span class="art carta"><img src="${i.arte}" alt="" decoding="async"></span>` : retrato(i, 'grande')}</div>
  <p class="tipo"><span>${SING[i.tipo]}${i.extra && i.tipo !== 'carta' ? ' · ' + esp(i.extra) : ''}${i.tipo === 'carta' ? ' · ' + esp(i.extra) : ''}</span></p>
  <h3 class="nome">${esp(i.nome)}</h3>
  <p class="linha-r"><span class="rar">${rot ? `<i></i>${rot}` : ''}</span><span class="qtd-g"><small>Quantidade</small><b>×${i.qtd}</b></span></p>
  <div class="sis-div" aria-hidden="true"></div>
  <p class="desc">${esp(i.desc)}</p>
  ${ONDE[i.tipo] ? `<p class="onde">${ONDE[i.tipo]}</p>` : ''}
  ${leva ? `<div class="acao"><a class="bt sim" href="#${leva[0]}"><span>${leva[1]}</span></a></div>` : ''}`;
        box.querySelector('.acao a')?.addEventListener('click', () => { if (i.carta) SIS.cartaPedida = i.carta.id; if (i.tipo === 'pacote') { OFICINA.pede({ aba: 'pacotes', pacote: i.id.slice(7) }); document.dispatchEvent(new CustomEvent('pedido')) } });
        if (anima && !SIS.calmo.matches) { box.classList.remove('troca'); void box.offsetWidth; box.classList.add('troca') }
      };
      const escolhe = (id, foco) => {
        if (!id) return; const mudou = id !== escolhido; escolhido = id;
        const it = TODOS.find(x => x.id === id); if (it && it.novo) { it.novo = false; vistos.add(id) }
        grade.querySelectorAll('.slot:not(.vazio)').forEach(s => { const on = s.dataset.id === id; s.setAttribute('aria-selected', on); s.tabIndex = on ? 0 : -1; if (on) { s.classList.remove('novo'); s.querySelector('.novo-gm')?.remove() } });
        // segurar a seta não metralha: sem som nem cascata enquanto a tecla repete
        if (mudou) { if (!repete) SOM.tocar('seleciona', .55); pintaDetalhe(!repete) }
        if (foco) grade.querySelector(`.slot[data-id="${CSS.escape(id)}"]`)?.focus();
      };

      // filtros
      el.querySelectorAll('.iv-filtros button').forEach((b, n, todos) => {
        b.onclick = () => {
          if (b.dataset.f === filtro) return; filtro = b.dataset.f; SOM.tocar('toque', .6); pintaFiltros();
          // a grade abre na página do item escolhido; se ele não está no filtro, escolhe o primeiro
          const L = lista(), k = L.findIndex(i => i.id === escolhido); pagina = k < 0 ? 0 : Math.floor(k / porPagina());
          pintaGrade('f'); if (L.length && k < 0) escolhe(L[0].id);
        };
        b.onkeydown = e => { const t = [...todos], k = t.indexOf(b), n2 = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, Home: 0, End: t.length - 1 }[e.key]; if (n2 === undefined) return; e.preventDefault(); const alvo = t[(n2 + t.length) % t.length]; alvo.focus(); alvo.click() };
      });
      // grade: toque escolhe; no celular o toque já leva ao Detalhe
      grade.addEventListener('click', e => { const s = e.target.closest('.slot:not(.vazio)'); if (!s) return; escolhe(s.dataset.id); if (cel.matches) PG.vai(1) });
      grade.addEventListener('keydown', e => {
        const ss = [...grade.querySelectorAll('.slot:not(.vazio)')], k = ss.indexOf(document.activeElement); if (k < 0) return;
        repete = e.repeat;
        const cols = colunas();
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cel.matches) PG.vai(1); return }
        const n = { ArrowRight: k + 1, ArrowLeft: k - 1, ArrowDown: k + cols, ArrowUp: k - cols, Home: 0, End: ss.length - 1 }[e.key];
        if (n === undefined) return; e.preventDefault();
        if (n >= ss.length && e.key === 'ArrowRight' && pagina < Math.ceil(lista().length / porPagina()) - 1) { pagina++; pintaGrade(1); escolhe(grade.querySelector('.slot:not(.vazio)').dataset.id, true); return }
        if (n < 0 && e.key === 'ArrowLeft' && pagina > 0) { pagina--; pintaGrade(-1); const u = [...grade.querySelectorAll('.slot:not(.vazio)')].pop(); escolhe(u.dataset.id, true); return }
        if (ss[n]) escolhe(ss[n].dataset.id, true);
      });
      // ao soltar a seta depois de segurar, o Detalhe faz a cascata uma vez
      grade.addEventListener('pointerdown', () => { repete = false });
      grade.addEventListener('keyup', e => { if (repete) { repete = false; pintaDetalhe(true); SOM.tocar('seleciona', .55) } });
      // voltar do Detalhe para a Mochila (celular): o foco volta ao espaço escolhido
      let tVolta = 0; el.querySelector('.pg-abas button')?.addEventListener('click', () => { if (cel.matches) { clearTimeout(tVolta); tVolta = setTimeout(() => grade.querySelector('.slot[aria-selected="true"]')?.focus({ preventScroll: true }), 360) } });
      const muda = d => { const tot = Math.ceil(lista().length / porPagina()); const p = pagina + d; if (p < 0 || p >= tot) return; pagina = p; SOM.tocar('troca', .5); pintaGrade(d) };
      el.querySelector('#ivAnt').onclick = () => muda(-1); el.querySelector('#ivPro').onclick = () => muda(1);
      el.querySelector('#ivDC').addEventListener('click', e => { if (e.target.closest('a.bt')) SOM.tocar('link', .7) });

      const meio = matchMedia('(min-width:761px) and (max-width:1180px)');
      const re = () => { pintaGrade(); PG.encaixa() };
      [cel, baixo, alta, meio].forEach(m => m.addEventListener('change', re));
      pintaFiltros(); pintaGrade(); pintaDetalhe();
      if (erro) { const b = el.querySelector('#ivRefaz'); b.onclick = () => { SOM.tocar('toque'); erro = ''; SIS.refaz(true) } }
      else confere();
      function confere() { const antes = JSON.stringify(ITENS); PONTE.busca('inventario').then(r => { if (r.ok) ITENS = r.d; else if (!ITENS) erro = r.erro; if (vivo && JSON.stringify(ITENS) + erro !== antes) SIS.refaz(true) }) }
      document.addEventListener('ponte-volta', confere);
      return () => { vivo = false; document.removeEventListener('ponte-volta', confere); try { localStorage.setItem('devo-v3-inventario', Date.now()) } catch {} clearTimeout(tVolta); PG.solta(); [cel, baixo, alta, meio].forEach(m => m.removeEventListener('change', re)) };
    }
  };
})();
