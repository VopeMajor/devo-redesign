/* Mesa da equipe · o que a Supervisão lê do servidor: pessoas, Virtudes, Corporações, Calendário, Equipe e convites.
   Vem de /api/virtudes, /api/corporacoes, /api/calendario, /api/staff e /api/invites (pela ponte) e segue mesa-dados.js: cada
   pessoa é sempre o mesmo objeto, então uma janela aberta continua valendo quando a Mesa se relê. */
(function () {
  const M = window.MESA, { pid, junta } = M, D2 = n => String(n).padStart(2, '0');
  const VS = ['paus', 'copas', 'ouros', 'espadas', 'tacas', 'escudos'], zero = () => Object.fromEntries(VS.map(v => [v, 0]));
  const isoDe = ms => { const t = new Date(ms); return `${t.getFullYear()}-${D2(t.getMonth() + 1)}-${D2(t.getDate())}` }, MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], mesDe = ms => { const t = new Date(ms); return `${MES[t.getMonth()]} ${t.getFullYear()}` };
  const FLAGS = { salao_mascaras: 'Salão das Máscaras', poco: 'Poço dos Milagres', torres: 'Torres de Ruptura', diario: 'Diário', corporacoes: 'Corporações', virtudes: 'Virtudes', galo_casa: 'Visita do Galo (narrativa)', calendario: 'Grandioso Calendário Devo' };

  /* uma ficha por pessoa, com o mesmo número que o resto da Mesa usa */
  const JOG = [], ACHA = new Map();
  const pes = i => { let j = ACHA.get(i); if (!j) { j = { id: i, get uid() { return M.UID[i] }, get nome() { return M.G[i][0] }, get foto() { return M.G[i][1] }, cargo: 'player', teste: false, dvs: 0, rec: '', sup: null, frag: 0, gr: 0, arc: [], e: 0, teto: 0, pp: zero(), at: zero(), evo: [], casos: 0, abertos: 0, hist: [], desde: '', ficha: null, livres: null }; ACHA.set(i, j); JOG.push(j) } return j };
  const gente = (id, nome) => pes(pid(id, nome));
  /* listas na ordem do servidor. Uma busca só acrescenta quem ainda não tinha aparecido; a leitura sem busca é a que vale */
  const lista = (base, extra, novos, q) => { if (!q) { base.splice(0, base.length, ...novos); extra.splice(0, extra.length, ...extra.filter(j => !base.includes(j))) } else for (const j of novos) if (!base.includes(j) && !extra.includes(j)) extra.push(j) };

  /* recompensas do check-in: as seis que a tela edita e, sem mexer, qualquer outro item que já esteja no evento */
  const ITEM = { fragmento_arcano: 'frag', dracma_comum: 'dra', dracma_incomum: 'dra2' }, DITEM = Object.fromEntries(Object.entries(ITEM).map(([a, b]) => [b, a]));
  const deRec = r => r.tipo === 'pp' ? { t: 'pp', q: r.quantidade } : r.tipo === 'tempo' ? { t: 'tempo', q: r.minutos } : r.tipo === 'carta' ? { t: 'carta', q: 1, r: r.raridade } : ITEM[r.item] ? { t: ITEM[r.item], q: r.quantidade } : { t: 'item', k: r.item, q: r.quantidade };
  const pedeRec = r => r.t === 'pp' ? { tipo: 'pp', quantidade: r.q } : r.t === 'tempo' ? { tipo: 'tempo', minutos: r.q } : r.t === 'carta' ? { tipo: 'carta', raridade: r.r || 'comum' } : { tipo: 'item', item: DITEM[r.t] || r.k, quantidade: r.q };
  const ICONE = { pp: 'pp', fragmento: 'frag', tempo: 'tempo', dracma_comum: 'dra', dracma_incomum: 'dra2', carta: 'carta', item: 'item' }, ARTE = /^\/images\/calendario\/(natal|carnaval|halloween)-\d+\.webp$/;

  /* com mais de uma medida valendo, aparece a que segura a conta por mais tempo; no empate, a mais pesada (a mesma ordem do servidor) */
  const PESO = { ban: 3, susp: 2, adv: 1 }, situ = (j, menos) => (j.san || []).filter(s => s !== menos && s.vale).sort((a, b) => (a.t === 'adv') - (b.t === 'adv') || (b.ate || '9').localeCompare(a.ate || '9') || PESO[b.t] - PESO[a.t])[0];

  const Z = M.sup = {
    situ,
    JOG, de: i => ACHA.get(+i), gente, FLAGS, VS, isoDe, mesDe, leu: {}, LV: [], XV: [], LJ: [], XJ: [], EQ: [], CORPS: [], CAL: [], CICLO: [], INV: [], SAC: [], PODE: [], REGRAS: { falta: 'pausa', virt: 'arcano', pad: 'paus', prov: true }, CKHOJE: 0, HOJE: isoDe(Date.now()),
    VN: { paus: 'Paus', copas: 'Copas', ouros: 'Ouros', espadas: 'Espadas', tacas: 'Taças', escudos: 'Escudos' }, AF: ['Excelente', 'Favorecida', 'Regular', 'Regular', 'Difícil', 'Deficiente'], CN: { player: 'Jogador', dealer: 'Dealer', anfitriao: 'Anfitrião', owner: 'Mesa alta' }, CUSTO: [0, 25, 50, 100, 200, 400, 800, 1600], ROM: ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'],
    CFG: null, ORDEM: {}, NOTAS: {}, MULT: [], LIM: [], TX: {}, FINAIS: { afin: false, lim: false }, CUSTA: 0,
    get EU() { return pid(M.UIDEU) }, soma: o => VS.reduce((s, v) => s + (o[v] || 0), 0), orig: j => j.arc.find(a => a.o), arcDe: (j, k) => j.arc.find(a => a.k === k),
    deRec, pedeRec, pedeArte: a => !a ? null : a.includes('/') ? a : `/images/calendario/${a}-512.webp`, arteDe: (a, n) => a.includes('/') ? a.replace(/[<>"]/g, '') : `/images/calendario/${a}-${n}.webp`,
    /* a tabela de afinidade inteira, com um só Arcano mudado: é assim que o servidor grava */
    tabela(k, ordem, ok) { const c = Z.CFG.afinidades, d = c.divergencias?.[k]; return { ...c, ordem: { ...c.ordem, [k]: Object.fromEntries(ordem.map((v, i) => [v, i + 1])) }, divergencias: d ? { ...c.divergencias, [k]: { ...d, confirmar: d.confirmar || !ok, confirmado: ok } } : c.divergencias } },
    /* a ordem original de quem tem divergência no texto do dono: as frases de DIF falam dela */
    BASE: { imperador: 'escudos,tacas,espadas,paus,copas,ouros', lua: 'ouros,escudos,tacas,espadas,copas,paus', imperatriz: 'tacas,escudos,copas,ouros,espadas,paus', diabo: 'copas,tacas,escudos,espadas,ouros,paus', morte: 'tacas,ouros,espadas,escudos,copas,paus', sol: 'copas,escudos,espadas,paus,ouros,tacas', mundo: 'escudos,tacas,ouros,paus,espadas,copas', julgamento: 'espadas,copas,paus,escudos,tacas,ouros' },
    DIF: { imperador: ['Ouros 2º (×0,25), Taças 6º (×0,015), Paus e Copas empatados em ×0,10', 'Taças 2º, Paus 4º, Copas 5º, Ouros 6º'], lua: ['Paus 5º e Copas 6º. Aparece duas vezes: numa delas, Taças 2º e Escudos 3º', 'Copas 5º, Paus 6º'], imperatriz: ['Escudos ×0,50, Taças ×0,25', 'Taças 1º, Escudos 2º'], diabo: ['Paus ×0,05, Ouros ×0,015', 'Ouros 5º, Paus 6º'], morte: ['O exemplo da introdução dá Copas ×0,15, Ouros e Espadas ×0,10, Escudos ×0,05', 'A tabela, igual à lista completa'], sol: ['Escudos 2º, Espadas 3º, Taças 6º', 'A lista: a tabela foi cortada depois de Ouros'], mundo: ['Os símbolos de Paus e Copas contradizem os números', 'Os números: Paus ×0,10, Copas ×0,015'], julgamento: ['Os símbolos não batem com os números', 'Os números da lista'] },
  };
  M.larga = () => { Z.leu = {}; M.q = {}; M.alvo = M.alvoV = ''; for (const k of ['LV', 'XV', 'LJ', 'XJ', 'EQ', 'CORPS', 'CAL', 'INV', 'SAC']) Z[k].length = 0 };

  const P = M.POE, junto = (k, f) => { const antes = P[k]; P[k] = (d, a) => { antes?.(d, a); f(d, a || {}); Z.leu[k] = true } };
  junto('jogadores', (d, a) => lista(Z.LJ, Z.XJ, d.jogadores.map(p => { const j = gente(p.id, p.name); j.cargo = p.cargo; j.teste = p.isTest; j.dvs = p.deadlyVotes; j.rec = p.record; j.sit = p.medida || null; if (p.cargo !== 'dealer') j.sup = null; else if (p.supervisorId) j.sup = p.supervisorId; return j }), a.q));
  junto('equipe', d => {
    const novos = d.equipe.map(p => { const j = gente(p.id, p.name); j.cargo = p.cargo; j.sup = p.supervisorId; j.supNome = p.supervisorName || ''; j.casos = p.casos; j.abertos = p.abertos; j.desde = mesDe(p.desde); j.hist = p.historico.map(h => [h.nome || 'Mesa alta', h.ate ? `${mesDe(h.de)} a ${mesDe(h.ate)}` : 'desde ' + mesDe(h.de)]); return j });
    for (const j of Z.EQ) if (!novos.includes(j)) { /* o Anfitrião só vê os seus: quem some pode ter ido para outra supervisão */ if (M.CARGO === 'owner') j.cargo = 'player'; j.sup = null } Z.EQ.splice(0, Z.EQ.length, ...novos);
  });
  junto('jogador', d => { const j = gente(d.id, d.name); j.cartao = d.cartao || null; if (d.cartao) M.G[j.id][1] = d.cartao.foto; j.cargo = d.cargo; j.desde = mesDe(d.desde); if (d.medidas !== undefined) { j.san = d.medidas && d.medidas.map(m => ({ ...m, em: isoDe(m.em), fim: m.fim ? isoDe(m.fim) : '' })); j.mod = !!d.podeModerar; const s = j.san && situ(j); j.sit = s ? { t: s.t, ate: s.ate } : null } j.pulso = d.pulso ? { ...d.pulso, ultima: d.pulso.ultima && { ...d.pulso.ultima, em: isoDe(d.pulso.ultima.em) } } : null; j.ficha = { cartas: d.cartas, frag: d.fragmentos, arcano: d.arcano, e: d.estagio, pp: d.pontosPotencial, dv: [d.deadlyVotes.total, d.deadlyVotes.sobreviveu, d.deadlyVotes.eliminado] }; if (d.completo) { const l = j.livres ||= {}; for (const k in FLAGS) l[k] = d.completo.desbloqueios.includes(k); j.todos = d.completo.livres || [] } });
  junto('virtudes', (d, a) => {
    lista(Z.LV, Z.XV, d.jogadores.map(p => {
      const j = gente(p.id, p.nome); j.teste = p.isTest; j.frag = p.fragmentos; j.gr = p.grandesFragmentos; j.e = p.estagio; j.teto = p.teto; j.pp = { ...zero(), ...p.pp }; j.at = { ...zero(), ...p.nivel };
      j.arc = p.arcanos.map(x => ({ k: x.key, e: x.estagio, o: x.original, de: x.origem })).sort((x, y) => y.o - x.o); j.evo = p.evolucoes.map(x => ({ k: x.arcano, de: x.de, para: x.para, n: x.total, g: x.ganhos || {}, em: isoDe(x.at), por: x.por === 'Equipe' ? 'Mesa alta' : x.por || '' })); M.temArc(p.id, j.arc.length > 0); return j;
    }), a.idv || a.qv);
    const c = Z.CFG = d.config; Z.REV = c.revs || {}; Z.ORDEM = Object.fromEntries(Object.entries(c.afinidades.ordem).map(([k, o]) => [k, [...VS].sort((x, y) => o[x] - o[y])])); Z.MULT = c.afinidades.escala; Z.FINAIS = { afin: !c.afinidadesProvisorio, lim: !c.estagiosProvisorio }; Z.LIM = c.estagios.padrao.map(l => [l.minimo, l.teto]); Z.CUSTA = Math.max(0, Math.floor(+c.evolucao.fragmentos || 0));
    /* 1 = espera a conferência do dono; 0 = só uma observação */
    Z.NOTAS = Object.fromEntries(Object.entries(c.afinidades.divergencias || {}).map(([k, n]) => [k, [n.confirmar && !n.confirmado ? 1 : 0, n.nota, !!n.confirmado]])); Z.TX = c.arcanos || {};
  });
  const br = c => ({ id: c.id, nome: c.nome, lema: c.lema || '', cod: c.codigo || '', b: { ...c.brasao, inicial: c.brasao?.inicial || c.nome } });
  junto('corporacoes', d => {
    d.pendentes.forEach(p => { const f = M.FUND.find(x => x.id === p.id); if (f) Object.assign(f, br(p), { rs: p.requisitos }) });
    junta(Z.CORPS, d.ativas.map(c => ({ ...br(c), cl: c.classificacao, nota: c.classificacaoNota || '', global: c.escopo === 'global', n: c.membros, lider: c.lider || 'sem líder' })));
  });
  junto('calendario', d => {
    junta(Z.CAL, d.eventos.map(e => ({ id: e.id, tit: e.titulo, desc: e.descricao || '', ini: e.inicio, fim: e.fim, enf: e.enfase, anual: e.anual, arte: ARTE.exec(e.arte || '')?.[1] || e.arte || '', por: e.autor || 'Mesa alta', em: e.atualizadoEm, ck: e.checkin ? { tit: e.checkin.titulo, rs: e.checkin.recompensas.map(deRec) } : null })));
    Z.CICLO = d.ciclo.map(r => [r.rotulo.replace(/ Pontos de Potencial$/, ' P.P.').replace(/ Arcanos?$/, ''), ICONE[r.icone] || 'item']); Object.assign(Z.REGRAS, { falta: d.regras.falta, virt: d.regras.ppVirtude, pad: d.regras.ppVirtudePadrao, prov: d.regras.provisorio, rev: d.regras.rev }); Z.HOJE = d.hoje; Z.CKHOJE = d.checkinsHoje;
  });
  junto('sac', d => junta(Z.SAC, d.chamados));
  junto('convites', d => { Z.PODE = d.canGrant; Z.CORTE = !!d.corte; junta(Z.INV, d.invites.map(i => ({ cod: i.code, papel: i.role, nota: i.note || '', por: i.createdBy || '', sup: i.supervisor || '', teste: i.isTest, em: isoDe(Date.parse(i.createdAt)), quem: i.usedBy || '', usado: i.usedAt ? isoDe(Date.parse(i.usedAt)) : '' })), 'cod') });
})();
