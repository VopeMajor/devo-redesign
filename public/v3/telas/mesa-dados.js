/* Mesa da equipe · dados da prova e regras (o que o servidor decide no jogo: record-server.ts, recompensas-server.ts, salao-server.ts).
   Prova: ?cargo=dealer|anfitriao|owner */
(function () {
  const q = new URLSearchParams(location.search), CARGO = ['dealer', 'anfitriao', 'owner'].includes(q.get('cargo')) ? q.get('cargo') : 'owner';
  const G = [['Dante Moura', 1], ['Ester Vaz', 2], ['Vicente Rocha', 3], ['Lia Sombra', 4], ['Iara K.', 5], ['Tomé', 6], ['Corvina', 7], ['Teodoro', 8], ['Fausto', 9], ['Zuri', 10], ['Abel R.', 11], ['Mara Lins', 12], ['Nina'], ['Caio'], ['Bento'], ['Sol'], ['Rafa Dias'], ['Luz']];
  const e = (i, a, x = {}) => ({ id: i, nome: G[i][0], foto: G[i][1] ? `img-mesa/r${G[i][1]}.webp` : null, a, d: null, nota: '', lev: [], premios: [], ...x });
  const POR = { dealer: 'Corvo', anfitriao: 'Garça' };
  const L = t => t.split(' ').map(k => k === 'escudo' ? k : 'xadrez_' + k), CT = Object.fromEntries((window.CARTAS_DADOS || []).map(c => [c.id, c]));
  const it = (k, q) => ({ r: 'item', k, q, rot: '' });
  const AR = 'louco:O Louco|mago:O Mago|sacerdotisa:A Sacerdotisa|imperatriz:A Imperatriz|imperador:O Imperador|hierofante:O Hierofante|enamorados:Os Enamorados|carro:O Carro|justica:A Justiça|eremita:O Eremita|fortuna:A Roda da Fortuna|forca:A Força|enforcado:O Enforcado|morte:A Morte|temperanca:A Temperança|diabo:O Diabo|torre:A Torre|estrela:A Estrela|lua:A Lua|sol:O Sol|julgamento:O Julgamento|mundo:O Mundo'.split('|').map((t, i) => [...t.split(':'), ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'][i]]);
  const Z = 'https://chat.whatsapp.com/';
  const CASOS = [
    { n: 518, tit: 'Helena Varga', arco: '', quando: 'Ter 22/12, 21h', local: 'Átrio do relógio', st: 'convocado', premios: [it('fragmento_arcano', 40), it('pacote:iniciante', 1)], dealer: 'Corvo', vagas: 12, peso: 20, adm: 'aprovacao', dif: { v: 'Q', n: 'espadas' }, grupo: '', desc: '', ins: [e(0, 'aceita', { lev: L('torre rainha rei') }), e(1, 'aceita', { lev: L('rainha tabuleiro torre bispo cavalo') }), e(2, 'pendente', { lev: L('torre rainha bispo cavalo') }), e(3, 'aceita', { lev: L('bispo cavalo') }), e(4, 'aceita', { lev: L('tabuleiro rainha torre peao') }), e(5, 'pendente', { lev: L('escudo') }), e(6, 'aceita', { lev: L('rei bispo cavalo') }), e(7, 'pendente', { lev: L('torre peao') }), e(8, 'aceita'), e(13, 'recusada', { lev: L('escudo peao') })] },
    { n: 517, tit: 'Valsa do Relógio Parado', arco: '', quando: 'Dom 20/12, 20h', local: 'Salão das Máscaras', st: 'em-progresso', premios: [it('fragmento_arcano', 25)], dealer: 'Corvo', vagas: 16, peso: 12, adm: 'livre', dif: { v: '7', n: 'copas' }, grupo: '', desc: '', ins: Array.from({ length: 15 }, (_, i) => e(i, 'aceita', { lev: L(['torre peao', 'escudo', 'rainha bispo rei', 'tabuleiro cavalo'][i % 4]) })) },
    { n: 516, tit: '', arco: '', quando: 'Sex 18/12, 21h', local: 'Torre Norte', st: 'concluido', premios: [it('fragmento_arcano', 30)], dealer: 'Lince', vagas: 12, peso: null, adm: 'livre', dif: { v: 'K', n: 'ouros' }, grupo: Z + 'exemplo516', desc: '', ins: [e(0, 'aceita', { d: 'premio' }), e(1, 'aceita', { d: 'premio' }), e(2, 'aceita', { d: 'morreu' }), e(3, 'aceita', { d: 'premio' }), e(4, 'aceita'), e(5, 'aceita', { d: 'ausente' }), e(6, 'aceita', { d: 'morreu' }), e(7, 'aceita', { d: 'premio' }), e(8, 'aceita'), e(9, 'aceita', { d: 'premio' }), e(10, 'aceita'), e(11, 'aceita', { d: 'premio' })] },
    { n: 515, tit: '', arco: '', quando: 'Qua 16/12, 21h', local: '', st: 'cancelado', premios: [], dealer: 'Lince', vagas: 8, peso: null, adm: 'aprovacao', dif: { v: '3', n: 'paus' }, grupo: '', desc: '', ins: [e(4, 'aceita'), e(9, 'pendente'), e(12, 'aceita')] },
    { n: 512, tit: 'Voto de Iniciação', arco: 'Prólogo', quando: 'Ter 08/12, 21h', local: 'Átrio do relógio', st: 'concluido', premios: [it('fragmento_arcano', 20), { r: 'arcano', k: 'mago,forca,sol', q: 1, rot: 'Escolha inicial' }], dealer: 'Corvo', vagas: 12, peso: null, adm: 'aprovacao', tutorial: true, dif: { v: 'A', n: 'copas' }, grupo: Z + 'exemplo512', desc: '', aplicado: '08/12, 23:40', entregues: 15, ins: Array.from({ length: 12 }, (_, i) => e(i, 'aceita', { d: [2, 6, 10].includes(i) ? 'morreu' : 'premio' })) },
  ];
  const RECS = [
    { id: 'r1', tipo: 'Evento', para: 0, tit: '+3 horas de Tempo', fig: 'mesa/p-tempo', origem: '№ 516', por: 'Dealer Lince', just: 'Sobreviveu e salvou dois inscritos na última rodada.', st: 'pendente' },
    { id: 'r2', tipo: 'Externa', para: 11, tit: '1 Grande Fragmento Arcano', fig: 'mesa/p-fragmento', origem: 'Fora de evento', por: 'Anfitrião Garça', just: 'Desenhou o mapa usado no caso.', st: 'pendente', so: 'owner' },
    { id: 'r3', tipo: 'Evento', para: 3, tit: '1 convite', fig: 'mesa/lacre', origem: '№ 512', por: 'Dealer Corvo', just: 'Ajudou quem estava começando.', st: 'aprovada' },
    { id: 'h1', tipo: 'Evento', para: 3, tit: '20 × Fragmento de Arcano', fig: 'mesa/p-fragmento', origem: '№ 512', por: 'Dealer Corvo', just: 'Resultado do caso: recebe prêmio.', st: 'entregue', quando: '08/12', aut: 'Anfitrião Garça', sim: [{ t: 'retira', txt: '12 dos 20 Fragmentos de Arcano' }, { t: 'vira', txt: '8 viraram o Estágio I do Arcano', rev: 'Volta um Estágio', q: '8 Fragmentos' }] },
    { id: 'h2', tipo: 'Semanal', para: 9, tit: '2 h de tempo', fig: 'mesa/p-tempo', origem: 'Semana de 7/12 · Sala de Jogos', por: 'Anfitrião Garça', just: 'Recompensa semanal · Blefe · 1º lugar', st: 'entregue', quando: '14/12', aut: 'Jinta' },
    { id: 'h5', tipo: 'Externa', para: 10, tit: 'Carta Bispo do Xadrez', fig: 'mesa/verso', origem: 'Fora de evento', por: 'Anfitrião Garça', just: 'Achou um erro nas regras do caso.', st: 'entregue', quando: '05/12', aut: 'Jinta', sim: [{ t: 'nao', txt: 'A carta já foi vendida no Salão' }] },
    { id: 'h3', tipo: 'Evento', para: 6, tit: '1 convite', fig: 'mesa/lacre', origem: '№ 509', por: 'Dealer Corvo', just: 'Trouxe duas pessoas para o caso.', st: 'rejeitada', quando: '02/12', aut: 'Anfitrião Garça', nota: 'Os convites deste mês acabaram.' },
    { id: 'h4', tipo: 'Externa', para: 2, tit: 'Carta Peão do Xadrez', fig: 'mesa/verso', origem: 'Fora de evento', por: 'Anfitrião Garça', just: 'Ajudou a revisar as regras.', st: 'cancelada', quando: '30/11' },
    ...(CARGO === 'dealer' ? [{ id: 'd1', tipo: 'Evento', para: 7, tit: '1 h de tempo', fig: 'mesa/p-tempo', origem: '№ 512', por: 'Dealer Corvo', just: 'Conduziu a votação final.', st: 'pendente', quando: '10/12' }] : []),
  ];
  /* semanas dos jogos: de segunda a domingo (Brasília) */
  const SM = d => { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - (t.getDay() + 6) % 7 + d * 7); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}` };
  const DM = t => `${t.getDate()}/${String(t.getMonth() + 1).padStart(2, '0')}`, semTxt = s => { const a = new Date(s + 'T12:00'), b = new Date(+a + 6 * 864e5); return `${a.getMonth() === b.getMonth() ? a.getDate() : DM(a)} a ${DM(b)}` };
  const JOGOS = { geral: ['Ranking geral', 'jogos/ic-ranking'], chess: ['Living Chess', 'jogos/em-xadrez'], 'ink-run': ['Fuga da Tinta', 'jogos/em-fuga'], bomb: ['Bomba Quente', 'jogos/em-bomba'], bluff: ['Blefe', 'jogos/em-blefe'] }, CRIT = { top1: '1º lugar', top3: 'Top 3', top10: 'Top 10', participacao: '5 partidas ou mais' };
  const SEM = [
    { id: 's1', jogo: 'bluff', crit: 'top3', v: { r: 'tempo', k: null, q: 120 }, nota: '', por: 'Anfitrião Garça', sem: SM(-1), st: 'proposta', rev: 1 },
    { id: 's3', jogo: 'chess', crit: 'participacao', v: { r: 'carta', k: 'xadrez_peao', q: 1 }, nota: 'Semana do torneio de xadrez.', por: 'Dealer Corvo', sem: SM(0), st: 'sugerida', rev: 1 },
    { id: 's2', jogo: 'geral', crit: 'top1', v: { r: 'item', k: 'fragmento_arcano', q: 10 }, nota: '', por: 'Jinta', sem: SM(0), st: 'aprovada', apr: 'Jinta', rev: 2 },
    { id: 's4', jogo: 'bluff', crit: 'top1', v: { r: 'tempo', k: null, q: 120 }, nota: '', por: 'Anfitrião Garça', sem: SM(-2), st: 'distribuida', apr: 'Jinta', dist: 'Jinta', n: 1, rev: 1 },
    { id: 's5', jogo: 'ink-run', crit: 'top1', v: { r: 'convite', k: null, q: 1 }, nota: '', por: 'Dealer Corvo', sem: SM(-2), st: 'rejeitada', rev: 1 },
  ], AUT = [{ quem: 'Garça', sem: SM(-1) }], ANFS = ['Garça', 'Mirante'];
  /* Salão: lotes, anúncios, relógio e eventos (exemplos da prova) */
  const LOTES = [
    { id: 'l1', num: 47, c: 'xadrez_rei', quem: 6, min: 120, st: 'pendente' }, { id: 'l2', num: 46, c: 'xadrez_peao', quem: 2, min: 30, st: 'pendente' },
    { id: 'l3', num: 44, c: 'xadrez_torre', quem: 4, min: 60, st: 'aprovado', ed: 23 }, { id: 'l4', num: 45, c: 'xadrez_cavalo', quem: 10, min: 45, st: 'aprovado', ed: 23 }, { id: 'l5', num: 41, c: 'xadrez_tabuleiro', quem: 1, min: 180, st: 'aprovado', ed: 23 }, { id: 'l6', num: 48, c: 'xadrez_bispo', quem: 10, min: 40, st: 'aprovado', ed: 24 },
  ];
  const ANUN = [{ id: 'a1', tipo: 'Proposta', quem: 9, tit: 'Procuro a carta Torre', txt: 'Troco por duas Raras.', pago: '', st: 'pendente' }, { id: 'a2', tipo: 'Propaganda', quem: 1, tit: 'Coroas, só as verdadeiras', txt: 'Compro e vendo cartas lendárias. Pago em Tempo, sem pressa e sem perguntas.', pago: '1h', st: 'pendente' }];
  const FUND = [{ id: 'f1', nome: 'Casa da Meia-Noite', quem: 8, pago: '24h', req: 'Requisitos cumpridos: 4 de 4', st: 'pendente' }];
  const H = 36e5, D = 24 * H, as20 = d => { const t = new Date(); t.setDate(t.getDate() + d); t.setHours(20, 0, 0, 0); return +t };
  const REL = { cada: 3, dur: 24, vagas: 12, minima: 'Incomum', aberto: q.get('salao') === 'aberto', n: 22, prox: as20(q.get('salao') === 'aberto' ? 3 : 1), fim: q.get('salao') === 'aberto' ? as20(1) : null, mao: null, extra: false };
  const EVS = [{ id: 'v1', tipo: 'Quinzenal', tit: 'Gala Quinzenal das Máscaras', ini: as20(5), fim: as20(6), dest: ['Cartas comemorativas', 'Essências de afinidade'] }, { id: 'v2', tipo: 'Teatro', tit: 'Noite de Teatro', ini: as20(11), fim: as20(11) + 3 * H, dest: [] }];
  CASOS.forEach(c => c.ins.forEach(x => x.peso = x.lev.reduce((s, k) => s + (CT[k].peso ?? { comum: 1, incomum: 1, rara: 2, ultra_rara: 3, lendaria: 4 }[CT[k].r]), 0)));
  window.MESA = {
    CARGO, G, ARCANOS: AR, TEM_ARCANO: [0, 3, 9], EU: { dealer: 'Dealer Corvo', anfitriao: 'Anfitrião Garça', owner: 'Jinta' }[CARGO], QUEM: { ...POR, owner: 'Jinta' }[CARGO],
    hoje: () => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    ini(c) { if (c.dt) return [c.dt, c.hr]; const m = /(\d+)\/(\d+), (\d+)h(\d*)/.exec(c.quando); return [`2026-${m[2]}-${m[1]}`, `${m[3].padStart(2, '0')}:${m[4] || '00'}`] },
    figP: p => p.r === 'carta' && p.k ? 'carta/mini-' + CT[p.k].r : p.r === 'item' ? 'mesa/' + ({ moeda: 'p-dracma', fragmento: 'p-fragmento', essencia: 'p-fragmento', chave: 'fig-chave', cosmetico: 'p-moldura', outro: 'fig-coroa' }[window.MESA_ITENS.find(i => i[0] === p.k)?.[1]] || 'loja-pacote-reliquias') : ({ tempo: 'mesa/p-tempo', carta: 'mesa/verso', convite: 'mesa/lacre', arcano: 'mesa/fig-estrela' })[p.r],
    txtP(p) {
      if (p.r === 'tempo') { const h = Math.floor(p.q / 60), m = p.q % 60; return `${h ? h + ' h' : ''}${h && m ? ' ' : ''}${m || !h ? m + ' min' : ''} de tempo` }
      if (p.r === 'convite') return p.q === 1 ? '1 convite' : `${p.q} convites`;
      if (p.r === 'carta') return `${p.q > 1 ? p.q + ' × ' : ''}Carta ${CT[p.k]?.n || ''}`;
      if (p.r === 'arcano') { const n = p.k.split(',').map(k => AR.find(a => a[0] === k)?.[1].replace(/^(O|A|Os) /, '')); return `Arcano à escolha: ${n[0]}, ${n[1]} ou ${n[2]}` }
      return `${p.q} × ${window.MESA_ITENS.find(i => i[0] === p.k)?.[2] || ''}`;
    },
    CT, JOGOS, CRIT, SM, semTxt, AUT, ANFS, REL, EVS, NOVATOS: 3, H, D,
    ED: n => String(n).padStart(3, '0'), min: m => `${Math.floor(m / 60) ? Math.floor(m / 60) + 'h' : ''}${m % 60 ? (m >= 60 ? String(m % 60).padStart(2, '0') : m % 60 + ' min') : ''}`,
    data: ms => { const t = new Date(ms), m = t.getMinutes(); return `${['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][t.getDay()]} ${String(t.getDate()).padStart(2, '0')}/${String(t.getMonth() + 1).padStart(2, '0')}, ${t.getHours()}h${m ? String(m).padStart(2, '0') : ''}` },
    /* prêmio semanal: a Mesa alta sempre decide; o Anfitrião, só com autorização da semana do plano */
    podeSem: a => CARGO === 'owner' || CARGO === 'anfitriao' && AUT.some(x => x.quem === POR.anfitriao && x.sem === a.sem), acabou: a => a.sem < SM(0),
    distribui(a) { const n = { top1: 1, top3: 3, top10: 10, participacao: 7 }[a.crit], l = [9, 0, 4, 1, 7, 3, 10, 5, 2, 8].slice(0, n); l.forEach((p, i) => RECS.unshift({ id: `${a.id}-${i}`, tipo: 'Semanal', para: p, tit: this.txtP(a.v), fig: this.figP(a.v), origem: `Semana de ${semTxt(a.sem)} · Sala de Jogos`, por: this.EU, just: `Recompensa semanal · ${JOGOS[a.jogo][0]} · ${CRIT[a.crit]}`, st: 'entregue', quando: this.hoje(), aut: this.EU })); a.st = 'distribuida'; a.dist = this.EU; a.n = l.length; return a.n },
    /* Salão: o lote aprovado entra na primeira edição com vaga */
    ini2: n => REL.prox + (n - REL.n - 1) * REL.cada * D, usadas: n => LOTES.filter(l => l.st === 'aprovado' && l.ed === n).length,
    vaga() { let n = REL.n + 1; while (this.usadas(n) >= REL.vagas) n++; return n }, aprova(l) { l.ed = this.vaga(); l.st = 'aprovado'; return l.ed },
    /* o servidor calcula antes o que ainda dá para retirar de uma recompensa entregue */
    simula: r => (r.sim || [{ t: 'retira', txt: r.tit }]).map(x => ({ ...x })), desfaz(r, l, motivo) { const f = l.map(x => x.t === 'retira' ? `${x.txt}: retirado` : x.t === 'nao' ? `${x.txt}: não voltou` : x.div ? `${x.q}: dívida` : `${x.q}: revertidos`); r.st = 'desfeita'; r.des = { por: this.EU, quando: this.hoje(), motivo, rel: f.join(' · ') } },
    RECS, LOTES, ANUN, FUND, SEM, pessoa: i => ({ nome: G[i][0], foto: G[i][1] ? `img-mesa/r${G[i][1]}.webp` : null }),
    NUMS: () => CASOS.map(c => c.n),
    casos: () => CASOS.filter(c => CARGO !== 'dealer' || c.dealer === POR.dealer),
    TITULO: { dealer: ['Dealer', 'Operação · seus Deadly Votes e propostas'], anfitriao: ['Anfitrião', 'Supervisão · Dealers, eventos e aprovações'], owner: ['Sigilo', 'Mesa alta · casa inteira'] }[CARGO],
    ST: { convocado: 'Convocado', 'em-progresso': 'Em andamento', concluido: 'Encerrado', cancelado: 'Cancelado', falha: 'Falha' },
    DEC: { premio: 'Recebe prêmio', morreu: 'Morreu', ausente: 'Não compareceu', outro: 'Outro' },
    NAIPE: { espadas: 'Espadas', copas: 'Copas', ouros: 'Ouros', paus: 'Paus' }, VALOR: { A: 'Ás', 2: 'Dois', 3: 'Três', 4: 'Quatro', 5: 'Cinco', 6: 'Seis', 7: 'Sete', 8: 'Oito', 9: 'Nove', 10: 'Dez', J: 'Valete', Q: 'Rainha', K: 'Rei' },
    dif(d) { return !d ? '' : d.red ? 'Red Coringa' : d.v === 'C' ? 'Coringa' : `${this.VALOR[d.v]} de ${this.NAIPE[d.n]}` },
    link: s => { const m = /^(?:https:\/\/)?chat\.whatsapp\.com\/([A-Za-z0-9]{6,40})\/?$/.exec(s.trim()); return m ? Z + m[1] : null },
    PARECER: {},
    levou(x) { const n = x.lev.map(k => CT[k].n), z = n.filter(t => t.endsWith(' do Xadrez')).map(t => t.replace(' do Xadrez', '')), o = n.filter(t => !t.endsWith(' do Xadrez')); return !n.length ? 'nenhuma carta' : [...o, ...(z.length ? [(z.length > 1 ? z.slice(0, -1).join(', ') + ' e ' + z.at(-1) : z[0]) + ' do Xadrez'] : [])].join(' · ') },
    aceitos: c => c.ins.filter(x => x.a === 'aceita'),
    /* aceitar: o servidor barra acima das vagas; recusar apaga a decisão */
    admite(c, x, a) { if (a === 'aceita' && c.vagas && this.aceitos(c).filter(y => y !== x).length >= c.vagas) return 'As vagas deste Deadly Vote já foram preenchidas.'; x.a = a; if (a !== 'aceita') { x.d = null; x.nota = '' } return '' },
    recebe: c => MESA.aceitos(c).filter(x => x.d === 'premio' || x.d === 'outro').length,
    /* a geral vai para quem recebe prêmio ou "Outro"; as individuais somam. Quem já tem Arcano é pulado no prêmio de Arcano */
    lote(c) { return this.aceitos(c).filter(x => x.d === 'premio' || x.d === 'outro').flatMap(x => [...c.premios.map(p => [x, p, 0]), ...x.premios.map(p => [x, p, 1])]).filter(([x, p]) => p.r !== 'arcano' || !this.TEM_ARCANO.includes(x.id)) },
    aplica(c) {
      const l = this.lote(c), dea = CARGO === 'dealer'; c.ins.forEach(x => { if (x.a === 'pendente') x.a = 'recusada' }); c.aplicado = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      l.forEach(([x, p, i], k) => RECS.unshift({ id: `c${c.n}-${k}`, tipo: 'Evento', para: x.id, tit: this.txtP(p), fig: this.figP(p), origem: '№ ' + c.n, por: this.EU, just: `${i ? 'Recompensa individual do caso' : 'Resultado do caso: recebe prêmio'}${p.rot ? ` (${p.rot})` : ''}${x.nota ? ` · ${x.nota}` : ''}.`, st: dea ? 'pendente' : 'entregue', quando: this.hoje(), aut: dea ? '' : this.EU }));
      if (l.length) c[dea ? 'aguardam' : 'entregues'] = l.length;
    },
    SECOES: [['Operação', [['casos', 'Casos', 'mesa/ic-duelo'], ['recompensas', 'Recompensas', 'mesa/loja-pacote-reliquias'], ['semanais', 'Semanais', 'mesa/ic-agenda'], ['salao', 'Salão', 'mesa/fig-mascara']]],
      ['Supervisão', [['virtudes', 'Virtudes', 'mesa/fig-estrela'], ['corporacoes', 'Corporações', 'mesa/ic-recrutar'], ['calendario', 'Calendário', 'mesa/ic-calendario'], ['equipe', 'Equipe', 'mesa/fig-coroa'], ['jogadores', 'Jogadores', 'mesa/credencial'], ['convites', 'Convites', 'mesa/lacre']]],
      ['Casa inteira', [['cosmeticos', 'Cosméticos', 'mesa/p-moldura'], ['poco', 'Poço', 'mesa/p-dracma'], ['casa', 'Casa', 'mesa/fig-chave'], ['anuncios', 'Anúncios', 'mesa/ic-anuncios'], ['registro', 'Registro', 'mesa/ic-regras'], ['ajustes', 'Ajustes', 'mesa/fig-relogio']]]].slice(0, { dealer: 1, anfitriao: 2, owner: 3 }[CARGO]),
  };
})();
