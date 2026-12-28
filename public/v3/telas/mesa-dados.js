/* Mesa da equipe · o que vem do servidor, no formato que as telas usam (mesa.js, mesa-fichas.js, mesa-secoes.js).
   Quem decide é o servidor (record-server.ts, recompensas-server.ts, salao-server.ts…). As listas e os casos são sempre os
   mesmos objetos: uma leitura nova só troca o conteúdo, então uma janela aberta continua valendo.
   Os textos chegam crus: toda tela da Mesa passa o que escreve por esc(). */
(function () {
  const cru = PONTE.cru, H = 36e5, D = 24 * H, D2 = n => String(n).padStart(2, '0'), DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const CARTAS = [], CT = {}, RN = PONTE.cat.raridades, indexa = () => { CARTAS.splice(0, CARTAS.length, ...PONTE.cat.cartas.map(c => ({ id: c.id, n: cru(c.n), r: c.r, peso: c.peso }))); CARTAS.forEach(c => CT[c.id] = c) }; indexa(); PONTE.aoCat.push(indexa);
  const ARCANOS = 'louco:O Louco|mago:O Mago|sacerdotisa:A Sacerdotisa|imperatriz:A Imperatriz|imperador:O Imperador|hierofante:O Hierofante|enamorados:Os Enamorados|carro:O Carro|justica:A Justiça|eremita:O Eremita|fortuna:A Roda da Fortuna|forca:A Força|enforcado:O Enforcado|morte:A Morte|temperanca:A Temperança|diabo:O Diabo|torre:A Torre|estrela:A Estrela|lua:A Lua|sol:O Sol|julgamento:O Julgamento|mundo:O Mundo'.split('|').map((t, i) => [...t.split(':'), ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'][i]]);
  const Z = 'https://chat.whatsapp.com/', ALTA = 'Mesa alta';
  const JOGOS = { geral: ['Ranking geral', 'jogos/ic-ranking'], chess: ['Living Chess', 'jogos/em-xadrez'], 'ink-run': ['Fuga da Tinta', 'jogos/em-fuga'], 'hot-bomb': ['Bomba Quente', 'jogos/em-bomba'], bluff: ['Blefe', 'jogos/em-blefe'] };
  const TIPO_REC = { evento: 'Evento', externa: 'Externa', semanal: 'Semanal' }, TIPO_AN = { proposta: 'Proposta', propaganda: 'Propaganda', recrutamento: 'Recrutamento' }, TIPO_EV = { especial: 'Especial', quinzenal: 'Quinzenal', teatro: 'Teatro' };
  const dia = ms => { const t = new Date(ms); return `${D2(t.getDate())}/${D2(t.getMonth() + 1)}` }, hora = ms => { const t = new Date(ms), m = t.getMinutes(); return `${t.getHours()}h${m ? D2(m) : ''}` }, data = ms => `${DIA[new Date(ms).getDay()]} ${dia(ms)}, ${hora(ms)}`;
  const iso = ms => { const t = new Date(ms); return [`${t.getFullYear()}-${D2(t.getMonth() + 1)}-${D2(t.getDate())}`, `${D2(t.getHours())}:${D2(t.getMinutes())}`] };
  const min = m => `${Math.floor(m / 60) ? Math.floor(m / 60) + 'h' : ''}${m % 60 || !m ? (m >= 60 ? D2(m % 60) : m % 60 + ' min') : ''}`;

  /* pessoas: as telas usam um número por pessoa; aqui ele vira o jogador de verdade */
  const G = [], UID = [], ONDE = new Map(); let fotos = {}, perso = {}, comArcano = new Set();
  const pid = (id, nome) => { const k = id || '?' + nome; let i = ONDE.get(k); if (i === undefined) { i = G.length; ONDE.set(k, i); G.push(['', null]); UID.push(id || null) } if (nome) G[i][0] = nome; G[i][2] = id && perso[id] || ''; G[i][1] = id && fotos[id] ? `/api/record/avatar?de=${id}&v=${fotos[id]}` : null; return i };

  /* troca o conteúdo sem trocar os objetos */
  const junta = (arr, novos, k = 'id') => { const velhos = new Map(arr.map(x => [x[k], x])); arr.splice(0, arr.length, ...novos.map(n => { const v = velhos.get(n[k]); if (!v) return n; for (const c of Object.keys(v)) if (!(c in n)) delete v[c]; return Object.assign(v, n) })) };
  const premio = p => ({ r: p.recurso, k: p.chave ?? null, q: p.quantidade, rot: p.label || '' }), pedePremio = p => ({ recurso: p.r, chave: p.k || null, quantidade: p.q, label: p.rot || null });
  const CASOS = [], RECS = [], SEM = [], AUT = [], ANFS = [], LOTES = [], ANUN = [], FUND = [], EVS = [], ITENS = [], TEM_ARCANO = [], REL = { cada: 3, dur: 24, vagas: 0, minima: '', lmin: 30, aberto: false, n: 0, prox: 0, fim: null, mao: null, extra: false, anc: 0, usadas: {} };
  let eu = '', semana = '', autorizado = [], anfId = {};

  const M = window.MESA = {
    CARGO: 'dealer', G, UID, CARTAS, CT, ITENS, ARCANOS, TEM_ARCANO, JOGOS, AUT, ANFS, REL, EVS, RECS, LOTES, ANUN, FUND, SEM, NOVATOS: 0, H, D, PARECER: {}, semCarta: false, pronta: false,
    CRIT: { top1: '1º lugar', top3: 'Top 3', top10: 'Top 10', participacao: '5 partidas ou mais' },
    pessoa: i => ({ id: i, nome: G[i][0], foto: G[i][1] }),
    /* quem é: o nome do personagem em destaque e o da conta embaixo, menor. Se forem iguais, só um */
    chama: x => G[x.id]?.[2] || x.nome, conta: x => G[x.id]?.[2] ? x.nome : '', acheQ: x => `${x.nome} ${G[x.id]?.[2] || ''}`,
    quemE: (x, tag = 'b') => { const e = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`), c = M.conta(x); return `<${tag}>${e(M.chama(x))}</${tag}>${c ? `<small class="me-ct"><span class="so-leitor">Conta: </span>${e(c)}</small>` : ''}` }, casos: () => CASOS,
    /* o que a Supervisão acrescenta (mesa-sup-dados.js): a busca de cada lista e a pessoa que está aberta */
    pid, junta, q: {}, alvo: '', get UIDEU() { return eu }, temArc: (id, sim) => sim ? comArcano.add(id) : comArcano.delete(id),
    get TITULO() { return { dealer: ['Dealer', 'Operação · seus Deadly Votes e propostas'], anfitriao: ['Anfitrião', 'Supervisão · Dealers, eventos e aprovações'], owner: ['Sigilo', 'Mesa alta · casa inteira'] }[M.CARGO] },
    get SECOES() {
      return [['Operação', [['casos', 'Casos', 'mesa/ic-duelo'], ['recompensas', 'Recompensas', 'mesa/loja-pacote-reliquias'], ['semanais', 'Semanais', 'mesa/ic-agenda'], ['salao', 'Salão', 'mesa/fig-mascara']]],
        ['Supervisão', [['virtudes', 'Virtudes', 'mesa/fig-estrela'], ['corporacoes', 'Corporações', 'mesa/ic-recrutar'], ['calendario', 'Calendário', 'mesa/ic-calendario'], ['equipe', 'Equipe', 'mesa/fig-coroa'], ['jogadores', 'Jogadores', 'mesa/credencial'], ['convites', 'Convites', 'mesa/lacre'], ['atendimento', 'Atendimento', 'mesa/ic-bandeja'], ['cartas', 'Cartas', 'mesa/costas']]],
        ['Casa inteira', [['cosmeticos', 'Cosméticos', 'mesa/p-moldura'], ['poco', 'Poço', 'mesa/p-dracma'], ['casa', 'Casa', 'mesa/fig-chave'], ['anuncios', 'Anúncios', 'mesa/ic-anuncios'], ['registro', 'Registro', 'mesa/ic-regras'], ['ajustes', 'Ajustes', 'mesa/fig-relogio']]]].slice(0, { dealer: 1, anfitriao: 2, owner: 3 }[M.CARGO]);
    },
    ST: { convocado: 'Convocado', 'em-progresso': 'Em andamento', concluido: 'Encerrado', cancelado: 'Cancelado', falha: 'Falha' },
    DEC: { premio: 'Recebe prêmio', morreu: 'Morreu', ausente: 'Não compareceu', outro: 'Outro' },
    NAIPE: { espadas: 'Espadas', copas: 'Copas', ouros: 'Ouros', paus: 'Paus' }, VALOR: { A: 'Ás', 2: 'Dois', 3: 'Três', 4: 'Quatro', 5: 'Cinco', 6: 'Seis', 7: 'Sete', 8: 'Oito', 9: 'Nove', 10: 'Dez', J: 'Valete', Q: 'Rainha', K: 'Rei' },
    dif: d => !d ? 'Sem carta' : d.red ? 'Red Coringa' : d.v === 'C' ? 'Coringa' : `${M.VALOR[d.v]} de ${M.NAIPE[d.n]}`,
    link: s => { const m = /(?:^|\s|https?:\/\/)chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9]{10,40})(?![A-Za-z0-9])/i.exec(s.trim()); return m ? Z + m[1] : null },
    ED: n => String(n).padStart(3, '0'), min, data, ini: c => [c.dt, c.hr],
    figP: p => p.r === 'carta' && CT[p.k] ? 'carta/mini-' + CT[p.k].r : p.r === 'item' ? 'mesa/' + ({ moeda: 'p-dracma', fragmento: 'p-fragmento', essencia: 'p-essencia', capsula: 'p-capsula', chave: 'fig-chave', cosmetico: 'p-moldura', outro: 'fig-coroa' }[ITENS.find(i => i[0] === p.k)?.[1]] || 'loja-pacote-reliquias') : ({ tempo: 'mesa/p-tempo', carta: 'mesa/verso', convite: 'mesa/lacre', arcano: 'mesa/fig-estrela' })[p.r],
    txtP(p) {
      if (p.r === 'tempo') { const h = Math.floor(p.q / 60), m = p.q % 60; return `${h ? h + ' h' : ''}${h && m ? ' ' : ''}${m || !h ? m + ' min' : ''} de tempo` }
      if (p.r === 'convite') return p.q === 1 ? '1 convite' : `${p.q} convites`;
      if (p.r === 'carta') return `${p.q > 1 ? p.q + ' × ' : ''}Carta ${CT[p.k]?.n || p.k || ''}`;
      if (p.r === 'arcano') { const n = (p.k || '').split(',').map(k => ARCANOS.find(a => a[0] === k)?.[1].replace(/^(O|A|Os) /, '')); return `Arcano à escolha: ${n[0]}, ${n[1]} ou ${n[2]}` }
      return `${p.q} × ${ITENS.find(i => i[0] === p.k)?.[2] || p.k || ''}`;
    },
    levou(x) { const n = x.lev.map(k => CT[k]?.n || k), z = n.filter(t => t.endsWith(' do Xadrez')).map(t => t.replace(' do Xadrez', '')), o = n.filter(t => !t.endsWith(' do Xadrez')); return !n.length ? 'nenhuma carta' : [...o, ...(z.length ? [(z.length > 1 ? z.slice(0, -1).join(', ') + ' e ' + z.at(-1) : z[0]) + ' do Xadrez'] : [])].join(' · ') },
    aceitos: c => c.ins.filter(x => x.a === 'aceita'),
    /* o servidor barra acima das vagas; recusar apaga a decisão */
    admite(c, x, a) { if (a === 'aceita' && c.vagas && M.aceitos(c).filter(y => y !== x).length >= c.vagas) return 'As vagas deste Deadly Vote já foram preenchidas.'; return '' },
    /* a geral vai para quem recebe prêmio ou "Outro"; as individuais somam. Quem já tem Arcano é pulado no prêmio de Arcano */
    lote: c => M.aceitos(c).filter(x => x.d === 'premio' || x.d === 'outro').flatMap(x => [...c.premios.map(p => [x, p, 0]), ...x.premios.map(p => [x, p, 1])]).filter(([x, p]) => p.r !== 'arcano' || !TEM_ARCANO.includes(x.id)),
    /* semanas dos jogos: de segunda a domingo; a semana atual quem diz é o servidor */
    SM: d => { const t = new Date(semana + 'T12:00'); t.setDate(t.getDate() + d * 7); return iso(+t)[0] },
    semTxt: s => { if (!s) return 'qualquer semana'; const m = /\d{4}-\d\d-\d\d/.exec(s); if (!m) return s; s = m[0]; const a = new Date(s + 'T12:00'), b = new Date(+a + 6 * D), f = t => `${D2(t.getDate())}/${D2(t.getMonth() + 1)}`; return `${a.getMonth() === b.getMonth() ? D2(a.getDate()) : f(a)} a ${f(b)}` },
    semanaOk: s => M.CARGO === 'owner' || autorizado.some(r => r === null || r === s), podeSem: a => a.podeAprovar, acabou: a => a.sem < M.SM(0),
    ini2: n => REL.prox + (n - REL.n - 1) * REL.cada * D, usadas: n => REL.usadas[n] || 0, vaga() { let n = REL.n + 1; while (M.usadas(n) >= REL.vagas) n++; return n },
    /* quantas decisões esperam por quem está olhando (o painel "Todas as telas" mostra o número); null = ainda não leu */
    esperam: () => { if (!M.pronta) return null; const sac = M.sup.SAC.filter(c => !c.encerrado && !c.respondido).length; const pen = l => l.filter(x => x.st === 'pendente').length; return sac + M.RECS.filter(r => ['pendente', 'aprovada'].includes(r.st) && r.podeAprovar).length + pen(FUND) + CASOS.reduce((n, c) => n + (c.aplicado ? 0 : +(c.st === 'concluido' && M.aceitos(c).length > 0) + (['cancelado', 'falha'].includes(c.st) ? 0 : c.ins.filter(x => x.a === 'pendente').length)), 0) + pen(LOTES) + pen(ANUN) + SEM.filter(a => a.podeAprovar && (['sugerida', 'proposta'].includes(a.st) || a.st === 'aprovada' && M.acabou(a))).length },
    corpoCaso: g => ({ title: g.tit, location: g.local || null, arc: g.arco || null, briefing: g.desc || null, startsAt: +new Date(`${g.dt}T${g.hr}`), maxParticipants: g.vagas || null, pesoMaximo: g.peso || null, admission: g.adm, prizes: g.premios.map(pedePremio), ...(g.dif && !M.semCarta ? { dif: g.dif.v === 'C' ? { v: 'C', n: null } : { v: g.dif.v, n: g.dif.n } } : {}) }),
    pedePremio, anfId: n => anfId[n],
    /* o que está na tela na hora de aplicar: vai junto, para o servidor recusar se outra pessoa mudou alguma coisa */
    visto: c => ({ premios: c.premios.map(pedePremio), pessoas: M.aceitos(c).map(x => ({ id: UID[x.id], d: x.d, nota: x.nota, por: x.por || null, premios: x.premios.map(pedePremio) })), espera: c.ins.filter(x => x.a === 'pendente').map(x => UID[x.id]) }),
  };

  /* ---------- do servidor para as telas ---------- */
  const soSemana = r => r && (/\d{4}-\d\d-\d\d/.exec(r)?.[0] || r);   // a autorização guarda "Semana AAAA-MM-DD"; vazia = qualquer semana
  const POE = {
    pessoas(d) { eu = d.eu; fotos = d.fotos; perso = d.personagens || {}; comArcano = new Set(d.comArcano); autorizado = d.semanas.map(soSemana); M.NOVATOS = d.novatos; M.QUEM = d.nome; M.EU = d.nome; UID.forEach((id, i) => id && pid(id, G[i][0])) },
    itens(d) { ITENS.splice(0, ITENS.length, ...d.itens.map(i => [i.key, i.kind, i.name, i.active])) },
    jogadores(d) { d.jogadores.forEach(j => pid(j.id, j.name)) },
    equipe(d) { anfId = {}; ANFS.splice(0, ANFS.length, ...d.equipe.filter(p => p.cargo === 'anfitriao').map(p => { anfId[p.name] = p.id; return p.name })) },
    casos(d) {
      M.semCarta = !!d.semCarta; const de = new Map(CASOS.map(c => [c.id, c.ins]));
      const novos = d.votes.map(v => {
        const [dt, hr] = iso(v.startsAt), ins = de.get(v.id) || [];
        junta(ins, v.entries.map(e => { const lev = e.cartas.map(c => c.cardId); return { id: pid(e.playerId, e.name), nome: e.name, foto: G[pid(e.playerId)][1], karma: e.karma, a: e.admission, d: e.decision, nota: e.note || '', por: e.eliminadoPor || '', lev, peso: lev.reduce((s, k) => s + (CT[k]?.peso ?? 1), 0), premios: e.prizes.map(premio) } }));
        return { id: v.id, n: v.number, tit: v.title || '', arco: v.arc || '', quando: data(v.startsAt), dt, hr, local: v.location || '', st: v.status, premios: v.prizes.map(premio), dealer: v.creator || ALTA, vagas: v.maxParticipants, peso: v.pesoMaximo, adm: v.admission, dif: v.dif, grupo: v.groupUrl || '', desc: v.briefing || '', tutorial: v.isTutorial, aplicado: v.appliedAt ? `${dia(v.appliedAt)}, ${hora(v.appliedAt)}` : '', entregues: v.rewards.entregue, aguardam: v.rewards.pendente + v.rewards.aprovada, rejeitadas: v.rewards.rejeitada, desfeitas: v.rewards.desfeita, ins };
      }), olhava = M.olha && M.olha(); junta(CASOS, novos); if (olhava) M.olha(olhava);   // a ordem muda quando um caso fecha: a mesa continua no mesmo caso
    },
    recompensas(d) {
      junta(RECS, d.recompensas.map(r => { const p = { r: r.recurso, k: r.chave, q: r.quantidade }; return { id: r.id, tipo: TIPO_REC[r.tipo], para: pid(r.destinatarioId, r.destinatario), tit: M.txtP(p), fig: M.figP(p), origem: r.origem.replace('Deadly Vote #', 'Deadly Vote № ').replace(/^Semana (?=\d{4}-\d\d-\d\d$)(.+)/, (_, s) => 'Semana de ' + M.semTxt(s)), por: r.propostoPorNome || ALTA, meu: r.propostoPor === eu, just: r.justificativa, st: r.status, em: r.criadaEm, quando: dia(r.criadaEm), aut: r.autorizadoPorNome || (r.autorizadoPor ? ALTA : ''), nota: r.nota || '', rev: r.revisao, podeAprovar: r.podeAprovar, ...(r.desfeita ? { des: { por: r.desfeita.por || ALTA, quando: dia(r.desfeita.em), motivo: r.desfeita.motivo, rel: r.desfeita.relatorio.join(' · ') } } : {}) } }));
    },
    planos(d) {
      semana = d.semanas.atual; junta(AUT, d.autorizacoes.map(a => ({ id: a.id, quem: a.nome, sem: soSemana(a.ref) })));
      junta(SEM, d.planos.map(a => ({ id: a.id, jogo: JOGOS[a.jogo] ? a.jogo : a.jogo === 'memory-rush' ? 'ink-run' : 'geral', crit: a.criterio, v: { r: a.recurso, k: a.chave, q: a.quantidade, rot: '' }, nota: a.nota || '', por: a.propostoPorNome || ALTA, meu: a.propostoPor === eu, sem: a.semana, st: a.status, rev: a.revisao, em: a.criadoEm, podeAprovar: a.podeAprovar, podeEditar: a.podeEditar, ...(a.aprovadoPorNome ? { apr: a.aprovadoPorNome } : {}), ...(a.status === 'distribuida' ? { n: a.distribuidos } : {}) })));
    },
    salao(d) {
      const r = d.relogio, c = d.calendario, b = d.bandeja, L = st => l => { CT[l.cardId] ??= { id: l.cardId, n: l.cardId, r: l.raridade, peso: 1 }; return { id: l.id, num: l.numero, c: l.cardId, quem: pid(l.vendedorId, l.vendedor), min: l.lanceMinimo, st, ed: l.edicao } };
      Object.assign(REL, { cada: c.intervalo_dias, dur: c.duracao_horas, vagas: d.vagas.total, minima: cru(RN[b.raridade_minima] || ''), lmin: b.lance_minimo, aberto: r.aberto, n: r.corrente.n, prox: r.proxima.inicio, fim: r.fechaEm, mao: r.aberto && !r.fechaEm ? 'aberto' : null, preso: r.forcado === 'fechado', extra: r.aberto && r.extra && !!r.fechaEm, anc: c.primeira ? Date.parse(c.primeira) : r.proxima.inicio, usadas: d.usadas });
      junta(LOTES, [...d.lotes.map(L('pendente')), ...d.aprovados.map(L('aprovado'))]);
      junta(ANUN, d.anuncios.map(a => ({ id: a.id, tipo: TIPO_AN[a.tipo], quem: a.corporacao ? pid(null, a.corporacao) : pid(a.autorId, a.autor || 'Alguém'), tit: a.titulo, txt: a.texto, pago: a.custo ? min(a.custo) : '', st: 'pendente' })));
      junta(EVS, d.eventos.map(e => ({ id: e.id, tipo: TIPO_EV[e.tipo], tit: e.titulo, ini: e.inicio, fim: e.fim, dest: e.destaques, desc: e.descricao })));
    },
    corporacoes(d) { junta(FUND, d.pendentes.map(p => ({ id: p.id, nome: p.nome, quem: pid(p.fundadorId, p.fundador), pago: min(p.custo), req: p.requisitos.length ? `Requisitos cumpridos: ${p.requisitos.filter(x => x.ok).length} de ${p.requisitos.length}` : '', st: 'pendente' }))) },
  };
  const ORDEM = ['pessoas', 'itens', 'jogadores', 'equipe', 'casos', 'planos', 'recompensas', 'salao', 'corporacoes', 'virtudes', 'calendario', 'convites', 'sac', 'jogador', 'catalogo', 'historico', 'posse', 'poco', 'casa', 'temporadas', 'registro', 'cartas'], NOME = { cartas: 'Cartas', sac: 'Atendimento', temporadas: 'Temporadas', catalogo: 'Cosméticos', historico: 'Histórico', posse: 'Cosméticos da pessoa', poco: 'Poço', casa: 'Casa inteira', registro: 'Registro', virtudes: 'Virtudes', calendario: 'Calendário', convites: 'Convites', jogador: 'Jogador', pessoas: 'Pessoas', itens: 'Itens', jogadores: 'Jogadores', equipe: 'Equipe', casos: 'Casos', planos: 'Semanais', recompensas: 'Recompensas', salao: 'Salão', corporacoes: 'Corporações' };
  M.POE = POE; const poe = (r, a = {}) => { for (const k of ORDEM) if (r.d[k]) POE[k](r.d[k], a); TEM_ARCANO.splice(0, TEM_ARCANO.length, ...UID.flatMap((id, i) => id && comArcano.has(id) ? [i] : [])) };

  /* ---------- ler e pedir: uma leitura nunca apaga um pedido que ainda está a caminho ---------- */
  let vers = 0, pend = 0, fila = Promise.resolve(); const quietos = [], calmou = () => new Promise(r => pend ? quietos.push(r) : r()), entra = () => { vers++; pend++ }, sai = () => { vers++; if (!--pend) quietos.splice(0).forEach(f => f()) };
  const viva = () => ['casos', 'pessoas', 'planos', 'recompensas', 'salao', ...(M.CARGO === 'dealer' ? [] : ['corporacoes', 'sac'])];
  /* FALTA: partes que não vieram na última leitura. A Mesa avisa, e toda leitura as pede de novo.
     `aceita`: se quem olha abriu uma janela ou pôs o dedo num botão enquanto a leitura vinha, ela é jogada fora e nada muda */
  const FALTA = M.FALTA = new Set(), SO = ['sac', 'virtudes', 'calendario', 'convites', 'jogador', 'catalogo', 'historico', 'posse', 'poco', 'casa', 'temporadas', 'registro', 'cartas'], leu =   /* SO: partes lidas só com a seção aberta; se falharem, quem avisa é a seção */
 (l, partes) => l.ok && partes.every(k => k in l.d); M.NOME = NOME;
  M.le = async (partes = viva(), aceita, alvo = M.alvo) => { for (let i = 0; i < 4; i++) { await calmou(); const v = vers, a = { q: M.q.jogadores || '', qv: M.q.virtudes || '', idv: M.alvoV || '', id: alvo, assunto: M.assunto || '' }, r = await PONTE.mesa({ le: [...new Set([...partes, ...FALTA])], ...a, tudo: M.CARGO === 'owner' }); if (v !== vers) continue; if (aceita && !aceita()) return { ok: false, adiada: true, d: {}, falhas: {} }; poe(r, a); Object.keys(r.d).forEach(k => FALTA.delete(k)); Object.keys(r.falhas).forEach(k => SO.includes(k) || FALTA.add(k)); return r } return { ok: false, d: {}, falhas: {} } };
  M.abre = async () => {
    const cargo = PONTE.d.cargo; if (!['dealer', 'anfitriao', 'owner'].includes(cargo)) return { ok: false, erro: 'Esta tela é da equipe.' }; if (cargo !== M.CARGO) { M.pronta = false; M.larga?.() } M.CARGO = cargo;
    const r = await M.le([...viva(), 'itens', ...(cargo === 'dealer' ? [] : ['jogadores']), ...(cargo === 'owner' ? ['equipe'] : [])]), f = Object.keys(r.falhas || {});
    if (!r.ok || r.falhas.casos || r.falhas.pessoas || r.falhas.planos) return { ok: false, erro: r.falhas?.casos || r.falhas?.pessoas || r.falhas?.planos || 'Sem resposta do servidor. Confira a conexão.' };
    M.pronta = true; return { ok: true, faltou: f.map(k => NOME[k]) };
  };
  M.busca = async q => { const r = await PONTE.mesa({ le: ['jogadores'], q }); if (r.d.jogadores) POE.jogadores(r.d.jogadores, { q }); return !r.falhas.jogadores };
  /* pede e espera a resposta. Se ela se perder, `confere` olha a Mesa relida para saber se o pedido entrou */
  const RELE = { sac: ['sac'], cartas: ['cartas'], conflito: ['temporadas'], record: ['casos', 'recompensas'], staff: ['recompensas', 'casos', 'pessoas', 'planos'], cosmeticos: ['planos', 'recompensas'], salao: ['salao'], corporacoes: ['corporacoes'], virtudes: ['virtudes'], calendario: ['calendario'], invites: ['convites'], 'cargo.definir': ['equipe', 'jogadores'], 'dealer.transferir': ['equipe', 'jogadores'], 'desbloqueio.definir': ['jogador'], 'medida.aplicar': ['jogador', 'jogadores'], 'medida.encerrar': ['jogador', 'jogadores'], 'horas.dar': ['jogador'], perfil: ['jogador'], poco: ['poco'], 'secao.item': ['catalogo', 'poco'], 'casa-inteira': ['casa'], 'admin.salvar': ['itens', 'catalogo'], 'admin.conceder': ['catalogo', 'historico', 'posse'], 'admin.revogar': ['catalogo', 'historico', 'posse'] }, rele = (onde, c) => { const l = RELE[c.action] || RELE[onde]; return M.alvo && c.action === 'cargo.definir' ? [...l, 'jogador'] : l };
  M.faz = async (onde, corpo, confere) => {
    await fila; entra(); let r; try { r = await PONTE.mesa({ onde, ...corpo }) } catch { r = { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' } } finally { sai() }
    const pt = rele(onde, corpo), lido = leu(await M.le(pt), pt);
    const achou = r.rede && lido && confere?.(); if (r.rede) r = achou ? { ok: true, ja: true, achou } : { ...r, erro: lido && confere ? 'A resposta se perdeu e nada mudou. Tente de novo.' : r.erro }; else if (r.ok && !lido) r.velho = true;   // entrou, mas a Mesa ainda mostra o de antes
    return r;
  };
  /* um formulário que cria alguma coisa: o mesmo número vai em todas as tentativas, então o servidor nunca cria duas vezes.
     E, depois de uma resposta perdida, só envia de novo se conseguir olhar a Mesa e não achar lá o que já tinha pedido.
     Se o formulário mudou nesse meio-tempo e o pedido antigo entrou, diz qual foi (`diz`) e espera a pessoa confirmar o novo */
  M.novo = () => {
    let idem = crypto.randomUUID(), duvidas = []; const outro = () => { idem = crypto.randomUUID(); duvidas = [] };
    return Object.assign(async (onde, corpo, confere, diz) => {
      const txt = JSON.stringify([onde, corpo]);
      if (duvidas.length) {
        if (!leu(await M.le(rele(onde, corpo)), rele(onde, corpo))) return { ok: false, rede: true, erro: 'Ainda não deu para conferir se o pedido anterior entrou. Espere a conexão voltar e tente de novo.' };
        for (const d of duvidas) { const achou = d.confere(); if (!achou) continue; if (d.txt === txt) return { ok: true, ja: true, achou }; outro(); return { ok: false, erro: `O pedido anterior já entrou: ${d.diz}. Para enviar este também, confirme de novo.` } }
      }
      const r = await M.faz(onde, { ...corpo, idem }, confere); if (r.rede) duvidas.push({ txt, confere, diz }); else if (!r.ok && r.erro.startsWith('O pedido anterior já entrou')) outro(); return r;
    }, { duvida: () => duvidas.length > 0, id: () => idem });
  };
  /* gravar por cima de uma regra: vai junto a marca do que a pessoa viu (`f.rev`). Se outra gravou antes, o servidor recusa;
     a tela diz isso (`aoMudar` pode trocar a frase, se a coisa nem existe mais), passa a valer a marca nova, e gravar de novo é uma escolha. Se o que está lá já é o que se pediu, entrou */
  M.comRev = (f, agora, frase = 'Outra pessoa mudou isto enquanto você editava. Se gravar de novo, vale o que está aqui.', poe = (c, rev) => ({ ...c, rev }), aoMudar) => async (onde, corpo, confere) => {
    const r = await M.faz(onde, poe(corpo, f.rev), confere); if (r.ok || !r.mudou) return r;
    f.rev = agora(); return confere?.() ? { ok: true, ja: true } : { ok: false, erro: aoMudar?.(r) || frase };
  };
  /* o que se desfaz com outro toque (cadeiras, estado): a tela muda na hora e volta atrás se o servidor recusar */
  const CERTO = new WeakMap(), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  M.muda = (onde, corpo, alvos, novo, o = {}) => {
    for (const x of alvos) { let s = CERTO.get(x); if (!s) CERTO.set(x, s = { n: 0, v: {} }); for (const k in novo) if (!(k in s.v)) s.v[k] = x[k]; s.n++; Object.assign(x, novo) }
    entra(); return fila = fila.then(async () => {
      let r; try { r = await PONTE.mesa({ onde, ...corpo }) } catch { r = { ok: false, rede: true, erro: 'Sem resposta do servidor. Confira a conexão.' } }
      for (const x of alvos) { const s = CERTO.get(x); if (r.ok) Object.assign(s.v, novo); if (!--s.n) { Object.assign(x, s.v); CERTO.delete(x) } }   // no fim, fica o último valor que o servidor confirmou
      sai(); if (!r.ok) perdeu(rele(onde, corpo), r, () => alvos.every(x => Object.keys(novo).every(k => igual(x[k], novo[k]))), corpo.action === 'desbloqueio.definir' ? { ...o, alvo: corpo.playerId } : o); return r;
    }).catch(() => ({ ok: false }));
  };
  /* recusou ou se perdeu: a Mesa se relê, para mostrar o que vale de verdade, e diz o que não foi gravado */
  const perdeu = async (partes, r, chegou, o) => { const diz = () => { o.perdeu?.(); M.falhou?.([o.quem, r.erro].filter(Boolean).join(' ')) }; if (!r.rede) diz(); const l = await M.le(partes, undefined, o.alvo); if (r.rede && !(leu(l, partes) && chegou())) diz(); M.refez?.() };
  M.assenta = () => fila;
  M.simula = async r => { const x = await PONTE.mesa({ onde: 'staff', action: 'recompensa.desfazer', id: r.id, simular: true }); return x.ok ? { ok: true, l: linhas(x.linhas) } : x };
  const linhas = l => l.map(x => ({ t: x.t, txt: x.txt, q: x.q || '', div: x.t === 'vira' ? 1 : 0 }));
  M.desfaz = async (r, l, nota) => { const x = await M.faz('staff', { action: 'recompensa.desfazer', id: r.id, nota, conferido: l.map(y => y.txt), dividas: l.map(y => !!y.div) }, () => r.st === 'desfeita'); return x.ok && x.mudou ? { ok: true, mudou: true, l: linhas(x.linhas) } : x };
})();
