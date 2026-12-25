/* Salão das Máscaras: regras do jogo (lib/devo/salao.ts), falas literais do Herdeiro (lib/devo/salao-herdeiro.ts) e dados de exemplo.
   Tudo o mais vem do servidor. */
(function () {
const HERDEIRO_FALAS=[
  { id: 'h01', texto: 'Hm? É você?', pose: 'surpreso' },
  { id: 'h02', texto: 'Pelo visto, sobreviveu tempo o bastante para chegar até aqui...', pose: 'desdem' },
  { id: 'h03', texto: 'Isso é uma surpresa.', pose: 'entediado' },
  { id: 'h04', texto: 'Um ativo de baixo rendimento como você... Foi sorte? Ou será que usou algum método interessante?', pose: 'malicia' },
  { id: 'h05', texto: 'Bem. Sorte ou não, já não importa. Uma vez que chegou até aqui, vou lhe dar alguns conselhos. Só desta vez.', pose: 'confiante' },
  { id: 'h06', texto: 'Este é o **Salão das Máscaras**.', pose: 'sorriso' },
  { id: 'h07', texto: 'Diferentemente de todas as outras funcionalidades do Devo que você já conheceu, é aqui que reside o verdadeiro potencial deste lugar!', pose: 'riso' },
  { id: 'h08', texto: 'O salão funciona como uma espécie de ponto de encontro para os diversos mercados do nosso submundo. Isso sem falar no entretenimento, é claro.', pose: 'confiante' },
  { id: 'h09', texto: 'Aqui, você pode comprar cartas de outros jogadores, vender as suas próprias e até descobrir propostas anunciadas por outros pagantes.', pose: 'malicia', foco: 'mercado' },
  { id: 'h10', texto: 'Há de tudo um pouco. Até para mim, é difícil enumerar tantas possibilidades!', pose: 'riso', foco: 'anuncios' },
  { id: 'h11', texto: 'Em suma... O Salão das Máscaras é uma atração bastante conhecida, disponível uma vez a cada três dias. E aquele número enorme bem ali? Ele representa a contagem até a próxima abertura.', pose: 'sorriso', foco: 'contador' },
  { id: 'h12', texto: 'Mas não se deixe enganar.', pose: 'trama' },
  { id: 'h13', texto: 'Embora existam outras atividades, os leilões continuam sendo a principal atração. Os itens que você deseja colocar à venda podem ser enviados para a aba chamada **Bandeja**, por meio do seu Shuffler. Depois disso, ficam à espera da avaliação de um especialista.', pose: 'confiante', foco: 'bandeja' },
  { id: 'h14', texto: 'Naturalmente, as cartas precisam atender a um requisito mínimo de raridade. E, como praticamente tudo por aqui, as transações são realizadas usando Tempo.', pose: 'entediado' },
  { id: 'h15', texto: 'Caso seus itens sejam aprovados para o leilão, eles serão recolhidos automaticamente e incluídos na próxima edição, desde que ainda existam vagas disponíveis.', pose: 'neutro', foco: 'leiloes' },
  { id: 'h16', texto: 'E, se algum idiota decidir comprá-los, sua parte será transferida para você logo em seguida.', pose: 'desdem' },
  { id: 'h17', texto: 'Quanto às taxas? Bem, elas variam de acordo com o seu tipo de contrato. Se conseguir prosperar por aqui, os custos certamente diminuirão.', pose: 'malicia' },
  { id: 'h18', texto: 'Agora vá. Faça volume nesta plateia... Mas nunca se esqueça: o único maestro sou eu.', pose: 'trama' },
];
const AVISO_ANUNCIAR=[
  'Uma vez a cada três dias, o Salão das Máscaras entra em atividade regular.',
  'Você pode aproveitar os intervalos entre esses dias para enviar os itens que deseja colocar em leilão.',
  'A maioria dos itens — exceto as propagandas — não exige um custo inicial além da taxa de divulgação.',
  'Fique atent{o|a} aos eventos especiais do leilão!',
  'Eventos quinzenais e especiais oferecem oportunidades de obter cartas comemorativas, essências de afinidade raras e fragmentos arcanos, assistir a peças de teatro e muito mais.',
  'Consulte as datas disponíveis no Calendário Devo.',
];
/* o que o servidor contou (SalaoPayload, lib/devo/salao.ts) no formato da tela. CFG guarda as regras do momento. */
const H = 36e5, D = 864e5, CFG = {};
const EV = { quinzenal: 'Quinzenal', especial: 'Especial', teatro: 'Teatro' };
function LE(p) {
  const r = p.relogio, b = p.bandeja, c = p.contrato, vistos = new Set();
  Object.assign(CFG, { reserva: b.reserva_min, minima: b.raridade_minima, vagas: p.vagas.total, usadas: p.vagas.usadas, porJogador: b.max_por_jogador, lanceMin: b.lance_minimo, incremento: b.incremento, max: 10000, propaganda: p.custoPropaganda, contrato: c.nome, divulgacao: c.divulgacao, comissao: c.comissaoPct, intervalo: Math.max(1, Math.round((r.proxima.inicio - r.corrente.inicio) / D)), duracao: (r.corrente.fim - r.corrente.inicio) / H });
  const uma = l => !vistos.has(l.id) && vistos.add(l.id);
  const L = l => ({ id: l.id, num: l.numero, c: l.cardId, vend: l.vendedor, meu: l.meu, st: l.status, ed: l.edicao, min: l.lanceMinimo, prox: l.proximoLance, inc: l.incremento, maior: l.maiorLance, lances: l.lances, lidero: l.lidero, meuLance: l.meuLance, final: l.valorFinal, repasse: l.repasse, venci: l.venci, com: l.comissaoPct, taxa: l.taxaDivulgacao, nota: l.nota });
  const O = o => ({ id: o.id, c: o.cardId, vend: o.vendedor, meu: o.meu, comprei: o.comprei, preco: o.preco, st: o.status, repasse: o.repasse });
  const A = a => ({ id: a.id, tipo: a.tipo, t: a.titulo, x: a.texto, de: a.corporacao || a.autor || 'Alguém', meu: a.meu, st: a.status, custo: a.custo });
  return {
    aberto: r.aberto, n: r.corrente.n, extra: r.aberto && (r.extra || !r.fechaEm), fim: r.fechaEm, prox: r.proxima.inicio, forcado: r.forcado, dif: p.agora - Date.now(),
    apresentado: p.apresentado, avisoLido: p.avisoAnunciar, avalia: p.especialista, owner: p.owner,
    fechados: p.encerrados.map(L), lotes: [...p.leiloes, ...p.proximos, ...p.encerrados, ...p.meusLotes].filter(uma).map(L), meus: p.meusLotes.filter(l => l.status !== 'retirado').map(L),
    ofertas: [...p.mercado, ...p.minhasOfertas].filter(uma).map(O), mural: p.anuncios.map(A), meusAnuncios: p.meusAnuncios.map(A),
    eventos: p.eventos.map(e => ({ id: e.id, tipo: EV[e.tipo] || '', titulo: e.titulo, ini: e.inicio, fim: e.fim, d: [e.descricao, e.destaques.join(' · ')].filter(Boolean).join(' ') })),
  };
}
const ROT = { proposta: 'Proposta', propaganda: 'Propaganda', recrutamento: 'Recrutamento' };
const ST_LOTE = { avaliacao: 'Em avaliação', aprovado: 'Aprovado', recusado: 'Recusado', retirado: 'Retirado', vendido: 'Vendido', devolvido: 'Devolvido sem lances' }, ST_AN = { pendente: 'Em avaliação', publicado: 'No mural', recusado: 'Recusado', retirado: 'Retirado' };
window.SALAO = { FALAS: HERDEIRO_FALAS, AVISO: AVISO_ANUNCIAR, CFG, LE, ROT, ST_LOTE, ST_AN };
})();
