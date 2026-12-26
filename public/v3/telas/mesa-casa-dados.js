/* Mesa da equipe · o que a Casa inteira lê do servidor (só o Owner): cosméticos, Poço, ajustes, receitas, anúncios e Registro.
   Vem de /api/cosmeticos, /api/poco e /api/casa-inteira (pela ponte) e segue mesa-dados.js: cada linha é sempre o mesmo objeto,
   com a marca (`rev`) do que foi lido. Os textos chegam crus: a tela passa tudo por esc(). */
(function () {
  const M = window.MESA, Z = M.sup, { junta } = M, PO = '/images/poco/', COSI = '/images/cosmeticos/';
  const DE = { moldura_avatar: 'moldura', moldura_mini: 'mini', emblema: 'emblema', balao: 'balao', efeito: 'efeito', borda: 'borda' }, PARA = Object.fromEntries(Object.entries(DE).map(([a, b]) => [b, a]));
  const MOTIVO = { poco: 'Poço dos Milagres', recompensa: 'Recompensa aprovada', deadly_vote: 'Deadly Vote', owner: 'Concessão da casa', seed: 'Concessão da casa', semanal: 'Recompensa semanal', owner_revogou: 'Revogado pela Mesa' };
  const MOE = [['dracma_comum', 'Dracma Comum'], ['dracma_incomum', 'Dracma Incomum'], ['dracma_rara', 'Dracma Rara']];
  const SEC = [['lixo', 'Nada de valor', 'Some no balde', PO + 'lixo-chave_torta.webp'], ['capsula', 'Cápsula do tempo', 'Vai para o Diário', PO + 'capsula.webp'], ['fragmento', 'Fragmento Arcano', '', PO + 'fragmento.webp'], ['essencia', 'Essência de afinidade', '', PO + 'essencia.webp'], ['cosmetico', 'Item estético', 'Pela raridade', COSI + 'rosa-sangue/emblema-256.webp']];
  const LIXO = [['chave_torta', 'Chave torta'], ['boleto', 'Boleto'], ['chiclete', 'Chiclete'], ['curativo', 'Curativo'], ['dente', 'Dente'], ['meia', 'Meia'], ['pedra', 'Pedra'], ['tampa', 'Tampa'], ['tampao', 'Tampão'], ['agua_suja', 'Água suja'], ['nada', 'Nada']].map(([k, n]) => [PO + `lixo-${k}.webp`, n]);
  const CIC = { k: 'calendario.checkin.ciclo', n: 'Prêmios do check-in', nota: 'Os sete dias do ciclo diário.', ciclo: [], prov: false, rev: '' }, TMP = { k: 'conflito.temporadas', n: 'Temporadas', temp: true };
  /* [nome, figura, atalhos para outras seções, área dos ajustes] */
  const ONDE = [['Poço dos Milagres', 'mesa/p-dracma', [['poco', 'Chances de cada Dracma', 'Seções e prêmios da casa']], 'poco'], ['Calendário', 'mesa/ic-calendario', [['calendario', 'Eventos e regras do check-in', 'Datas, faltas e Virtude']], 'calendario'], ['Virtudes', 'mesa/fig-chave', [['virtudes', 'Afinidades, limites e textos', 'Regras de cada Arcano']], 'virtudes'], ['Salão das Máscaras', 'mesa/fig-mascara', [['salao', 'Aberturas e eventos', 'Calendário do Salão']], 'salao'], ['Corporações', 'mesa/fig-coroa', [], 'corporacoes'], ['Casa e histórias', 'mesa/fig-relogio', [['casa', 'Confecção de cartas', 'Tempo, espaços e receitas']], 'historias'], ['Entrada no jogo', 'mesa/lacre', [['convites', 'Convites', 'Códigos criados pela equipe'], ['anuncios', 'Anúncios', 'Avisos do Início']], 'entrada'], ['Cosméticos', 'mesa/p-moldura', [['cosmeticos', 'Catálogo', 'Criar, editar e conceder']], 'cosmeticos'], ['Conflito e Ranking', 'mesa/fig-estrela', [], 'conflito']];
  const nomeI = k => M.ITENS.find(i => i[0] === k)?.[2] || k, AJ = [];
  const arteDe = c => { const i = c.imagem; if (i?.base) { const t = i.tamanhos.includes(256) ? 256 : i.tamanhos.at(-1); return `${i.base}-${t}.webp` } return /^(https:|\/api\/)/.test(c.asset) ? c.asset : '' };

  const C = M.casa = {
    COS: [], MOV: [], POSSE: {}, PESOS: {}, REVP: {}, PREMIOS: [], DENTRO: { capsula: [], essencia: [] }, RECEITAS: [], ANUN: [], QUADRO: [], REGS: {}, CASA: [], AREAS: ONDE.map(([n, f, l]) => [n, f, l.map(([ir, n, s]) => ({ ir, n, s }))]), HOJE: Z.HOJE, PARA, SEC, LIXO, MOE, AJ, CIC, TMP, TEMPS: [],
    SLOT: { moldura: 'Moldura do avatar', mini: 'Moldura do miniperfil', emblema: 'Emblema principal', balao: 'Balão de chat', efeito: 'Estilo do nome', borda: 'Borda do perfil' }, CURTO: { moldura: 'Moldura', mini: 'Miniperfil', emblema: 'Emblema', balao: 'Balão', efeito: 'Nome', borda: 'Borda' },
    RARC: { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário', arcano: 'Arcano' }, CORR: { comum: '#a9a8a4', incomum: '#c9c4b6', raro: '#e6e5e1', epico: '#e79fac', lendario: '#ecd9a6', arcano: '#c9c0f4' },
    ORIG: { poco: 'Poço dos Milagres', semanal: 'Recompensa semanal', deadly_vote: 'Deadly Vote', evento: 'Evento especial', exclusivo: 'Concessão da casa', anfitriao: 'Insígnia dos Anfitriões' }, CHANCE: [50, 60, 70, 80, 90, 95],
    APPS: [['calendario', 'Calendário'], ['casa', 'Casa'], ['jogos', 'Sala de Jogos'], ['salao', 'Salão das Máscaras'], ['poco', 'Poço dos Milagres'], ['torres', 'Torres de Ruptura'], ['record', 'Deadly Votes'], ['cartas', 'Cartas'], ['arcanos', 'Arcanos'], ['corporacoes', 'Corporações']],
    TIPOS: { rec: 'Recompensas', car: 'Cargos', mod: 'Conduta', vin: 'Vínculos', lib: 'Desbloqueios', dv: 'Deadly Votes', sal: 'Salão', cos: 'Cosméticos', poc: 'Poço', cfg: 'Regras', vir: 'Virtudes', cal: 'Calendário', cor: 'Corporações', con: 'Convites', tem: 'Temporadas' },
    /* chances de uma Dracma em décimos de por cento; a sobra vai para as maiores frações, e a soma dá sempre 1000 */
    vale: (p, m) => p.on && !p.ia && (!p.moedas.length || p.moedas.includes(m)) && (p.est == null || p.dados < p.est),
    tabela(m, pesos = C.PESOS[m], premios = C.PREMIOS) { const l = [...SEC.filter(s => pesos[s[0]] > 0).map(s => ({ id: s[0], n: s[1], peso: pesos[s[0]], sec: s })), ...premios.filter(p => C.vale(p, m)).map(p => ({ id: p.id, n: C.nomeP(p), peso: p.peso, pr: p }))], t = l.reduce((x, y) => x + y.peso, 0); l.forEach(x => { x.cru = x.peso / t * 1000; x.c = Math.floor(x.cru) }); const falta = 1000 - l.reduce((x, y) => x + y.c, 0); [...l].sort((x, y) => (y.cru - y.c) - (x.cru - x.c)).slice(0, falta).forEach(x => x.c++); return l },
    nomeP: p => p.nome || (p.tipo === 'carta' ? M.CT[p.k]?.n || p.k : p.tipo === 'tempo' ? C.tempoP(p) : nomeI(p.k) || 'Prêmio'),
    /* o servidor entrega minutos × quantidade; aqui o total vai no próprio Tempo */
    tempoP: p => `${p.qt > 1 ? p.qt + ' × ' : ''}${M.txtP({ r: 'tempo', q: p.q })}`,
    figAnuncio: a => `/v3/img-mesa/${{ calendario: 'ic-calendario', salao: 'fig-mascara', poco: 'p-dracma', cartas: 'verso', arcanos: 'verso' }[a.app] || 'ic-anuncios'}.webp`,
  };
  const larga = M.larga; M.larga = () => { larga?.(); M.assunto = ''; C.POSSE = {}; C.REGS = {}; for (const k of ['COS', 'MOV', 'PREMIOS', 'RECEITAS', 'ANUN', 'QUADRO', 'CASA', 'TEMPS']) C[k].length = 0; AJ.length = 0 };

  const P = M.POE, poe = (k, f) => { P[k] = (d, a) => { f(d, a || {}); Z.leu[k] = true } };
  poe('catalogo', d => junta(C.COS, d.itens.map(c => ({ k: c.key, n: c.name, d: c.description || '', r: c.rarity, c: DE[c.categoria], an: c.animado, po: c.poco, o: c.origem, or: c.ordem, arte: arteDe(c), as: c.asset, e: c.nome || c.borda || c.balaoProv || 0, au: c.automatico, on: c.active, donos: c.donos, usando: c.equipados, rev: c.rev })), 'k'));
  poe('historico', d => C.MOV.splice(0, C.MOV.length, ...d.historico.map(x => ({ s: x.delta > 0 ? 1 : -1, c: x.item, nome: x.itemNome, j: Z.gente(x.jogadorId, x.jogador).id, q: x.ator || 'Sistema', m: x.nota || MOTIVO[x.motivo] || 'Sem motivo escrito', em: x.at }))));
  poe('posse', d => { C.POSSE[d.jogador] = { tem: new Set(d.tem), usa: new Set(d.usa) } });
  poe('poco', d => {
    for (const [m] of MOE) { const p = d.probabilidades[m] || {}; C.PESOS[m] = Object.fromEntries(SEC.map(s => [s[0], +p[s[0]] || 0])); C.REVP[m] = d.revs[m] }
    junta(C.PREMIOS, d.premios.map(p => {
      const nomeAuto = p.tipo === 'carta' ? `Carta: ${M.CT[p.cardId]?.n}` : p.tipo === 'tempo' ? `+${p.minutos >= 60 ? `${Math.round(p.minutos / 6) / 10}h` : `${p.minutos}min`} de Tempo` : p.tipo === 'item' ? nomeI(p.itemKey) : '', mo = MOE.map(m => m[0]).filter(m => p.moedas.includes(m)), tot = p.minutos * p.quantidade, cabe = tot <= 10080;
      return { id: p.id, tipo: p.tipo, k: p.itemKey || p.cardId || null, nome: p.nome === nomeAuto ? '' : p.nome, desc: p.descricao || '', img: p.imagem || '', r: p.raridade, peso: p.peso, q: p.tipo === 'tempo' ? cabe ? tot : p.minutos : p.quantidade, qt: p.tipo === 'tempo' && !cabe ? p.quantidade : 1, ia: p.itemAtivo === false, est: p.estoque, dados: p.entregues, moedas: mo.length === MOE.length ? [] : mo, on: p.ativo, rev: p.rev };
    }));
    for (const k of ['capsula', 'essencia']) junta(C.DENTRO[k], d.secoes[k].map(i => ({ k: i.key, n: i.nome, r: i.raridade, on: i.noPoco })), 'k');
  });
  poe('casa', d => {
    C.HOJE = d.hoje; junta(AJ, d.ajustes.map(a => ({ ...a, campos: a.campos.map((c, i) => ({ ...c, c: 'c' + i })) })), 'k');
    Object.assign(CIC, { ciclo: d.ciclo.premios.map(Z.deRec), rev: d.ciclo.rev });
    C.CASA.splice(0, C.CASA.length, ...AJ.filter(a => a.area === 'confeccao')); ONDE.forEach(([, , l, area], i) => C.AREAS[i][2] = [...l.map(([ir, n, s]) => ({ ir, n, s })), ...(area === 'calendario' ? [CIC] : area === 'conflito' ? [TMP] : []), ...AJ.filter(a => a.area === area)]);
    junta(C.RECEITAS, d.receitas.map(r => ({ id: r.id, mat: r.materiais, res: r.resultado, t: r.minutos, e: r.espera, on: r.ativa, rev: r.rev })));
    junta(C.ANUN, d.anuncios.map(a => ({ id: a.id, t: a.titulo, x: a.texto, app: a.app || '', ate: a.ate || '', foto: a.foto || '', rev: a.rev })));
    C.QUADRO.splice(0, C.QUADRO.length, ...d.quadro.map(a => ({ k: a.kicker, t: a.titulo, x: a.texto, app: a.app || '', arte: a.arte || '' })));
  });
  poe('temporadas', d => { C.HOJE = d.hoje; junta(C.TEMPS, d.temporadas.map(t => ({ id: t.id, n: t.numero, ini: t.inicio, fim: t.fim, st: t.encerrada ? 'fim' : t.inicio <= d.hoje ? 'on' : 'vem', gente: t.afiliados, karma: t.karma, rev: t.rev }))) });
  poe('registro', d => { C.REGS[d.assunto || ''] = d.linhas.map(l => ({ ...l, em: +new Date(l.em) })) });
})();
