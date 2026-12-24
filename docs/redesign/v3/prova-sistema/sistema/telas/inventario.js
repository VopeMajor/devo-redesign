/* Inventário · a mochila. Funções do jogo (components/devo/apps/inventario-app.tsx, lib/devo/inventario-server.ts):
   tudo o que o jogador tem num lugar só — cartas (com cópias) e itens (pacotes, essências, chaves, fragmentos, moedas,
   cápsulas, cosméticos, outros), filtros por tipo, resumo, e daqui ele vai para onde o item é usado.
   Nomes e textos dos itens são os do jogo (scripts/devo-banco-novo.sql, lib/devo/pacotes.ts); as quantidades são da prova. */
(function () {
  const { SOM, ICONE } = SIS;
  const IMG = '../../../../../public/images/';
  const POCO = (n, px = 128) => `${IMG}poco/itens/${n}-${px}.webp`;
  const MINI = id => `../img/cartas-128/${id}.webp`, ARTE_C = id => `${IMG}cartas/${id}/arte-512.webp`;
  const LUZ = '<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>';
  const esp = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // raridades: itens (comum…arcano) e cartas (comum…lendária) na mesma régua de cor
  const RI = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário', arcano: 'Arcano' };
  const RC = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', ultra_rara: 'Ultra rara', lendaria: 'Lendária' };
  const COR = { comum: 'comum', incomum: 'incomum', raro: 'raro', rara: 'raro', epico: 'epico', ultra_rara: 'lendario', lendario: 'lendario', lendaria: 'arcano', arcano: 'arcano' };
  const ORDEM_R = { comum: 0, incomum: 1, raro: 2, rara: 2, epico: 3, ultra_rara: 3, lendario: 4, lendaria: 5, arcano: 5 };

  // a chave gravada das Torres (torres-dados.js + chave-g.css)
  const CHAVE = id => TORRES.CHAVE(TORRES.POR[id], true);

  const C = window.CARTAS_DADOS || [];
  const CARTAS = C.map(c => ({ id: 'carta:' + c.id, tipo: 'carta', nome: c.n, r: c.r, qtd: 0, img: MINI(c.id), arte: ARTE_C(c.id), desc: c.ef, extra: c.t, carta: c }))
    .sort((a, b) => ORDEM_R[b.r] - ORDEM_R[a.r]);
  const IG = id => { try { return ((JSON.parse(localStorage.getItem('v3-igreja') || '{}').of || {})[id] | 0) } catch { return 0 } };   // as oferendas da Catedral
  const ITENS = [
    { id: 'pacote:xadrez', tipo: 'pacote', nome: 'Pacote Raro: Coleção de Xadrez', r: 'raro', qtd: 1, img: `${IMG}pacotes/xadrez/arte-384.webp`, desc: 'Um pacote dedicado a cartas inspiradas no xadrez. Elegante, estratégico e genial — uma coleção digna de quem sabe jogar muito além do tabuleiro.', novo: true },
    { id: 'pacote:intermediario', tipo: 'pacote', nome: 'Pacote Intermediário', r: 'raro', qtd: 1, img: `${IMG}pacotes/intermediario/arte-384.webp`, desc: 'Nove cartas com uma rara garantida, chance de raras extras e, muito de vez em quando, uma ultra-rara.' },
    { id: 'pacote:iniciante', tipo: 'pacote', nome: 'Pacote Iniciante', r: 'comum', qtd: 2, img: `${IMG}pacotes/iniciante/arte-384.webp`, desc: 'Cinco cartas para começar a montar o baralho, com a chance de uma incomum e, às vezes, uma rara a mais.' },
    { id: 'pacote:presente', tipo: 'pacote', nome: 'Presente', r: 'incomum', qtd: 1, img: `${IMG}pacotes/presente/arte-384.webp`, desc: 'Um embrulho que o poço devolveu. Só abrindo para saber o que tem dentro.' },
    { id: 'essencia:galo', tipo: 'essencia', nome: 'Essência de Afinidade do Galo', r: 'incomum', qtd: TORRES.E.ess.imperador, img: `${IMG}essencias/galo-128.webp`, desc: 'Essência do Galo, Anfitrião do Arcano do Imperador. Abre andares das torres ligadas a ele.' },
    { id: 'essencia:coruja', tipo: 'essencia', nome: 'Essência de Afinidade da Coruja', r: 'incomum', qtd: TORRES.E.ess.observatorio, img: `${IMG}essencias/coruja-128.webp`, desc: 'Abre andares da Torre do Observatório.' },
    { id: 'essencia:javali', tipo: 'essencia', nome: 'Essência de Afinidade do Javali', r: 'incomum', qtd: TORRES.E.ess.picadeiro, img: `${IMG}essencias/javali-128.webp`, desc: 'Abre andares da Torre do Picadeiro.' },
    { id: 'essencia:corvo', tipo: 'essencia', nome: 'Essência de Afinidade do Corvo', r: 'incomum', qtd: 1, img: `${IMG}essencias/corvo-128.webp`, desc: 'Do Corvo, o Anfitrião encapuzado do Poço. O uso ainda vai ser revelado.', novo: true },
    { id: 'essencia:campanha', tipo: 'essencia', nome: 'Essência da Ruptura', r: 'incomum', qtd: TORRES.E.ess.campanha, img: `${IMG}essencias/campanha-128.webp`, desc: 'Abre andares da torre principal.' },
    { id: 'chave:imperador', tipo: 'chave', nome: 'Chave do Imperador', r: 'incomum', qtd: TORRES.chaves('imperador'), svg: CHAVE('imperador'), desc: 'Entregue a cada andar vencido da Torre do Imperador (do Galo). Abre andares da torre principal.' },
    { id: 'chave:observatorio', tipo: 'chave', nome: 'Chave do Observatório', r: 'incomum', qtd: TORRES.chaves('observatorio'), svg: CHAVE('observatorio'), desc: 'Entregue a cada andar vencido da Torre do Observatório. Abre andares da torre principal.' },
    { id: 'chave:picadeiro', tipo: 'chave', nome: 'Chave do Picadeiro', r: 'incomum', qtd: TORRES.chaves('picadeiro'), svg: CHAVE('picadeiro'), desc: 'Entregue a cada andar vencido da Torre do Picadeiro. Abre andares da torre principal.' },
    { id: 'fragmento_arcano', tipo: 'fragmento', nome: 'Fragmento de Arcano', r: 'raro', qtd: SIS.EST.fragmentos, img: POCO('fragmento'), desc: 'Lasca de um Arcano. Usada na evolução de Estágio.' },
    { id: 'dracma_rara', tipo: 'moeda', nome: 'Dracma Rara', r: 'raro', qtd: 1, img: POCO('dracma-rara'), desc: 'Moeda rara do Poço.' },
    { id: 'dracma_incomum', tipo: 'moeda', nome: 'Dracma Incomum', r: 'incomum', qtd: 4, img: POCO('dracma-incomum'), desc: 'Moeda antiga entregue por uma figura encapuzada. Abre uma categoria especial do Poço.' },
    { id: 'oferenda:arroz', tipo: 'outro', nome: 'Arroz Branco', r: 'comum', qtd: IG('arroz'), img: '../igreja-arte/of-arroz.png', desc: 'Arroz fresquinho, ainda dentro do pacote. Despeje-o sobre si mesmo para atrair boa sorte.', leva: null, onde: 'Usado no altar da Catedral.' },
    { id: 'oferenda:tambor', tipo: 'outro', nome: 'Tambor Antigo', r: 'comum', qtd: IG('tambor'), img: '../igreja-arte/of-tambor.png', desc: 'Um antigo tambor tribal. Bata nele com força até que se quebre, atraindo energias poderosas.', leva: null, onde: 'Usado no altar da Catedral.' },
    { id: 'oferenda:flauta', tipo: 'outro', nome: 'Flauta de Osso', r: 'comum', qtd: IG('flauta'), img: '../igreja-arte/of-flauta.png', desc: 'Uma flauta confeccionada com os ossos de alguém. Toque uma melodia de olhos fechados e aguarde para descobrir o que os espíritos reservaram para você.', leva: null, onde: 'Usada no altar da Catedral.' },
    { id: 'oferenda:mascara', tipo: 'outro', nome: 'Máscara Xamã', r: 'comum', qtd: IG('mascara'), img: '../igreja-arte/of-mascara.png', desc: 'A antiga máscara de madeira de um mestre da feitiçaria. Dance enquanto a utiliza e, antes de quebrá-la, pronuncie seu nome em voz alta para tornar possível o impossível.', leva: null, onde: 'Usada no altar da Catedral.' },
    { id: 'dracma_comum', tipo: 'moeda', nome: 'Dracma Comum', r: 'comum', qtd: 12 + (() => { try { return (JSON.parse(localStorage.getItem('v3-igreja') || '{}').dracmas | 0) } catch { return 0 } })(), img: POCO('dracma-comum'), desc: 'Moeda do sorteio base do Poço dos Milagres.' },
    { id: 'capsula:003', tipo: 'capsula', nome: 'Cápsula do Tempo III', r: 'raro', qtd: 1, img: POCO('capsula'), desc: 'Uma cápsula selada que o Poço devolveu. O conteúdo fica no Diário.' },
    { id: 'cosmetico:moldura-asas-coruja', tipo: 'cosmetico', nome: 'Asas da Coruja', r: 'raro', qtd: 1, img: `${IMG}cosmeticos/asas-coruja/moldura-96.webp`, desc: 'Penas de prata abertas sob uma lua crescente. Quem vigia à noite também é vigiado.', extra: 'Moldura de perfil' },
    { id: 'cosmetico:emblema-coroa-partida', tipo: 'cosmetico', nome: 'Coroa Partida', r: 'epico', qtd: 1, img: `${IMG}cosmeticos/coroa-partida/emblema-96.webp`, desc: 'As duas metades de uma coroa que não voltou a se fechar.', extra: 'Emblema' },
    { id: 'cosmetico:emblema-rosa-sangue', tipo: 'cosmetico', nome: 'Rosa de Sangue', r: 'raro', qtd: 1, img: `${IMG}cosmeticos/rosa-sangue/emblema-96.webp`, desc: 'Uma rosa que ainda pinga. Ninguém pergunta de quem.', extra: 'Emblema' },
    { id: 'cosmetico:emblema-ampulheta-dourada', tipo: 'cosmetico', nome: 'Ampulheta Dourada', r: 'incomum', qtd: 1, img: `${IMG}cosmeticos/ampulheta-dourada/emblema-96.webp`, desc: 'A areia corre devagar para quem tem tempo de sobra.', extra: 'Emblema' },
    { id: 'balde:ferro', tipo: 'outro', nome: 'Balde de ferro batido', r: 'incomum', qtd: 1, img: POCO('balde-ferro'), desc: 'Pesado e honesto. Volta do fundo com um pouco mais do que levou.', extra: 'Balde do Poço' },
    { id: 'balde:madeira', tipo: 'outro', nome: 'Balde de madeira desgastado', r: 'comum', qtd: 1, img: POCO('balde-madeira'), desc: 'O balde de todo iniciante. Trágico, rachado e sem qualquer efeito sobre a coleta.', extra: 'Balde do Poço' },
  ];
  // o que foi comprado na Loja de Karma (Evento de Conflito); chiclete e pastilha são usados na hora
  const CONF_TIPO = { 'pacote-companhia': 'pacote', 'pacote-reliquias': 'pacote', 'fragmento-companhia': 'fragmento', 'fragmento-ordem': 'fragmento', 'moldura-companhia': 'cosmetico', 'selo-ordem': 'cosmetico' };
  for (const L of Object.values(CONFLITO.LADOS)) for (const [id, nome, , desc] of L.loja) if (!/chiclete|pastilha/.test(id)) { const tipo = CONF_TIPO[id] || 'outro'; ITENS.push({ id: 'conflito:' + id, conf: id, tipo, nome, r: 'comum', qtd: 0, img: `img-conflito/loja-${id}.webp`, desc, leva: tipo === 'fragmento' ? ['arcanos', 'Ver em Arcanos'] : null, onde: { outro: /decoracao/.test(id) ? 'Decoração da Casa.' : 'Presente para um NPC.', cosmetico: 'Equipa-se no Perfil.', pacote: 'Pacote do Evento de Conflito. Ainda não pode ser aberto.', fragmento: 'Desperta outro Arcano.' }[tipo] }) }
  // cartas, pacotes e o que saiu deles vêm da Casa (oficina-dados.js): os números são os mesmos nas duas telas
  const BASE = new Map(ITENS.map(i => [i.id, i.qtd]));
  const junta = () => {
    CARTAS.forEach(i => { i.qtd = CASA.E.cartas[i.carta.id] || 0 });
    ITENS.forEach(i => { i.qtd = i.conf ? CONFLITO.tenho(i.conf) : i.tipo === 'pacote' ? CASA.E.pacotes[i.id.slice(7)] || 0 : BASE.get(i.id) + (CASA.E.itens[i.id] || 0) });
    return [...CARTAS, ...ITENS].filter(i => i.qtd);   // o que está em zero não aparece
  };
  let TODOS = junta(); SIS.espacos = () => junta().length;

  // tipos (a ordem do jogo) com o rótulo, o retrato do filtro e para onde o item leva
  const TIPOS = [
    ['carta', 'Cartas', MINI('xadrez_rainha')], ['pacote', 'Pacotes', `${IMG}pacotes/presente/arte-384.webp`], ['essencia', 'Essências', `${IMG}essencias/galo-128.webp`],
    ['chave', 'Chaves', null], ['fragmento', 'Fragmentos', POCO('fragmento', 64)], ['moeda', 'Moedas', POCO('dracma-comum', 64)],
    ['capsula', 'Cápsulas', POCO('capsula', 64)], ['cosmetico', 'Cosméticos', `${IMG}cosmeticos/rosa-sangue/emblema-96.webp`], ['outro', 'Outros', POCO('balde-madeira', 64)],
  ].filter(([k]) => TODOS.some(i => i.tipo === k));
  const ROT = Object.fromEntries(TIPOS.map(t => [t[0], t[1]]));
  const SING = { carta: 'Carta', pacote: 'Pacote', essencia: 'Essência', chave: 'Chave', fragmento: 'Fragmento', moeda: 'Moeda', capsula: 'Cápsula', cosmetico: 'Cosmético', outro: 'Item' };
  const LEVA = { carta: ['cartas', 'Ver em Cartas'], pacote: ['oficina', 'Abrir na Casa'], fragmento: ['arcanos', 'Evoluir em Arcanos'], moeda: ['poco', 'Usar no Poço'], outro: ['poco', 'Escolher no Poço'] };
  const ONDE = { essencia: 'Usada nas Torres.', chave: 'Usada nas Torres.', capsula: 'O conteúdo fica no Diário, no Perfil.', cosmetico: 'Equipa-se no Perfil.' };
  const GRADE_TUDO = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 5h9v9H5zM18 5h9v9h-9zM5 18h9v9H5zM18 18h9v9h-9z"/><path d="M22.5 7.5l2.5 2.5-2.5 2.5-2.5-2.5z" fill="var(--carmim)" stroke="none"/></svg>';
  const MOCHILA = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M8 12.5c0-4 3.6-7 8-7s8 3 8 7V27H8z" fill="currentColor" fill-opacity=".18"/><path d="M12 5.8V4.4a4 4 0 0 1 8 0v1.4"/><path d="M8 16h16M12.5 16v4h7v-4"/><path d="M4.6 15.5v9h3.4M27.4 15.5v9H24" stroke-width="1.4"/><path d="M16 17.4l1.4 1.4-1.4 1.4-1.4-1.4z" fill="var(--carmim)" stroke="none"/></svg>';

  let repete = false, filtro = 'tudo', escolhido = TODOS[0] ? TODOS.find(i => i.novo)?.id || TODOS[0].id : null, pagina = 0;

  SIS.telas.inventario = {
    montar(el) {
      TODOS = junta(); if (!TODOS.some(i => i.id === escolhido)) escolhido = TODOS[0] ? TODOS[0].id : null;
      const cel = matchMedia('(max-width:760px)'), baixo = matchMedia('(max-width:760px) and (max-height:720px)'), alta = matchMedia('(min-height:656px)');
      const colunas = () => { const g = el.querySelector('#ivGrade'); return g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 8 };
      // no celular, menos fileiras em vez de encolher a tela (os alvos de toque ficam com 44 px)
      const porPagina = () => { const c = colunas(); return c * (cel.matches ? (baixo.matches && !(SIS.naJanela && alta.matches) ? 2 : 4) : c >= 8 ? 4 : 5) };
      const lista = () => TODOS.filter(i => filtro === 'tudo' || i.tipo === filtro);
      const nCartas = CARTAS.reduce((s, i) => s + i.qtd, 0), nItens = ITENS.reduce((s, i) => s + i.qtd, 0);
      // no espaço, a imagem pequena; no visor do Detalhe, a de 256 (nítida em tela de alta densidade)
      const grandeDe = i => i.tipo === 'pacote' ? i.img : i.img.replace(/-(64|96|128)\.webp$/, '-256.webp');
      const retrato = (i, cls = '') => i.svg ? `<span class="art ${cls}">${i.svg}</span>` : `<span class="art ${cls}${i.tipo === 'carta' ? ' carta' : ''}"><img src="${cls === 'grande' ? grandeDe(i) : i.img}" alt="" decoding="async"></span>`;
      const qtdTxt = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n);

      el.innerHTML = `
<section class="iv-mochila sis-janela" id="ivMochila" aria-labelledby="ivT">${LUZ}
  <header class="cab"><span class="ex">${MOCHILA}</span><h2 id="ivT">Inventário</h2><span class="num" id="ivN"></span></header>
  <dl class="iv-resumo">
    <div><dt>Cartas</dt><dd><b>${nCartas}</b><small>${CARTAS.length} tipos</small></dd></div>
    <div><dt>Itens</dt><dd><b>${nItens}</b><small>${TODOS.length - CARTAS.length} tipos</small></dd></div>
    <div class="espaco"><dt>Espaços</dt><dd><b>${TODOS.length}</b><small>ocupados</small></dd></div>
  </dl>
  <div class="iv-filtros" role="radiogroup" aria-label="Filtrar o inventário">
    <button type="button" role="radio" data-f="tudo"><span class="fi">${GRADE_TUDO}</span><span class="fr">Tudo</span><b>${TODOS.length}</b></button>
    ${TIPOS.map(([k, nome, img]) => { const n = TODOS.filter(i => i.tipo === k).length; return `<button type="button" role="radio" data-f="${k}"><span class="fi${k === 'carta' ? ' carta' : ''}">${img ? `<img src="${img}" alt="" decoding="async">` : CHAVE('imperador')}</span><span class="fr">${nome}</span><b>${n}</b></button>` }).join('')}
  </div>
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
        el.querySelector('#ivFN').innerHTML = `<span>${filtro === 'tudo' ? 'Tudo' : ROT[filtro]}</span><i>${lista().length} ${lista().length === 1 ? 'espaço' : 'espaços'}</i>`;
      };
      const pintaGrade = (dir) => {
        const L = lista(), pp = porPagina(), paginas = Math.max(1, Math.ceil(L.length / pp));
        pagina = Math.min(pagina, paginas - 1);
        const fatia = L.slice(pagina * pp, pagina * pp + pp);
        let h = fatia.map((i, k) => `<li role="option" id="iv-${k}" data-id="${esp(i.id)}" class="slot r-${COR[i.r]}${i.novo ? ' novo' : ''}" aria-setsize="${L.length}" aria-posinset="${pagina * pp + k + 1}" aria-selected="${i.id === escolhido}" tabindex="${i.id === escolhido ? 0 : -1}" aria-label="${esp(i.nome)}${i.conf ? '' : ', ' + (i.tipo === 'carta' ? RC[i.r] : RI[i.r])}, ${i.qtd} ${i.qtd === 1 ? 'unidade' : 'unidades'}${i.novo ? ', novo' : ''}">${retrato(i)}${i.qtd > 1 ? `<b class="qtd" aria-hidden="true">${qtdTxt(i.qtd)}</b>` : ''}${i.novo ? '<i class="novo-gm" aria-hidden="true"></i>' : ''}</li>`).join('');
        for (let k = fatia.length; k < pp; k++) h += '<li class="slot vazio" aria-hidden="true"></li>';
        grade.innerHTML = h;
        if (!fatia.some(i => i.id === escolhido) && grade.querySelector('.slot:not(.vazio)')) grade.querySelector('.slot:not(.vazio)').tabIndex = 0;
        // página nova desliza para o lado; filtro novo só aparece (não é "próxima página")
        if (dir && !SIS.calmo.matches) { grade.classList.remove('vemD', 'vemE', 'vemF'); void grade.offsetWidth; grade.classList.add(dir === 'f' ? 'vemF' : dir > 0 ? 'vemD' : 'vemE') }
        el.querySelector('#ivPag').hidden = paginas < 2;
        el.querySelector("#ivPagN").innerHTML = `<span class="so-leitor">Página </span><b>${pagina + 1}</b><span aria-hidden="true">/ ${paginas}</span><span class="so-leitor"> de ${paginas}</span>`;
        el.querySelector('#ivAnt').setAttribute('aria-disabled', pagina === 0); el.querySelector('#ivPro').setAttribute('aria-disabled', pagina >= paginas - 1);
        el.querySelector('#ivN').textContent = `${TODOS.length} espaços`;
      };
      const pintaDetalhe = (anima) => {
        const i = TODOS.find(x => x.id === escolhido), box = el.querySelector('#ivDC'), sec = el.querySelector('#ivDet');
        if (!i) { box.innerHTML = '<p class="vazio">Toque num espaço para ver o item.</p>'; return }
        const leva = i.conf ? i.leva : i.onde ? null : LEVA[i.tipo], rot = i.conf ? '' : i.tipo === 'carta' ? RC[i.r] : RI[i.r];
        sec.className = sec.className.replace(/\br-\S+/g, '').trim() + ' r-' + COR[i.r];
        box.innerHTML = `
  <div class="visor${i.tipo === 'carta' ? ' de-carta' : ''}" aria-hidden="true"><i class="an a1"></i><i class="an a2"></i><i class="an a3"></i>${i.tipo === 'carta' ? `<span class="art carta"><img src="${i.arte}" alt="" decoding="async"></span>` : retrato(i, 'grande')}</div>
  <p class="tipo"><span>${SING[i.tipo]}${i.extra && i.tipo !== 'carta' ? ' · ' + esp(i.extra) : ''}${i.tipo === 'carta' ? ' · ' + esp(i.extra) : ''}</span></p>
  <h3 class="nome">${esp(i.nome)}</h3>
  <p class="linha-r"><span class="rar">${rot ? `<i></i>${rot}` : ''}</span><span class="qtd-g"><small>Quantidade</small><b>×${i.qtd}</b></span></p>
  <div class="sis-div" aria-hidden="true"></div>
  <p class="desc">${esp(i.desc)}</p>
  ${(i.onde || ONDE[i.tipo]) ? `<p class="onde">${(i.onde || ONDE[i.tipo])}</p>` : ''}
  ${leva ? `<div class="acao"><a class="bt sim" href="#${leva[0]}"><span>${leva[1]}</span></a></div>` : ''}`;
        box.querySelector('.acao a')?.addEventListener('click', () => { if (i.tipo === 'pacote') OFICINA.pede({ aba: 'pacotes', pacote: i.id.slice(7) }) });
        if (anima && !SIS.calmo.matches) { box.classList.remove('troca'); void box.offsetWidth; box.classList.add('troca') }
      };
      const escolhe = (id, foco) => {
        if (!id) return; const mudou = id !== escolhido; escolhido = id;
        const it = TODOS.find(x => x.id === id); if (it && it.novo) it.novo = false;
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
      return () => { clearTimeout(tVolta); PG.solta(); [cel, baixo, alta, meio].forEach(m => m.removeEventListener('change', re)) };
    }
  };
})();
