/* Salão das Máscaras: regras do jogo (lib/devo/salao.ts), falas literais do Herdeiro (lib/devo/salao-herdeiro.ts) e dados de exemplo.
   Records, anúncios e lotes são exemplos da prova. */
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
const H = 36e5, D = 864e5;
const CFG = { reserva: 30, minima: 'incomum', vagas: 12, porJogador: 3, lanceMin: 30, incremento: 10, max: 10000, propaganda: 60, contrato: 'Contrato Avulso', divulgacao: 20, comissao: 15, intervalo: 3, duracao: 24 };
const EVENTOS = dd => [
  { id: 'v1', tipo: 'Quinzenal', titulo: 'Gala Quinzenal das Máscaras', ini: dd(5), fim: dd(6), d: 'Cartas comemorativas e essências de afinidade raras.' },
  { id: 'v2', tipo: 'Teatro', titulo: 'Noite de Teatro', ini: dd(11), fim: dd(11.2), d: 'Uma peça no palco do Salão, antes dos lances.' },
];
function DADOS(est) {
  const ag = Date.now(), aberto = !['fechado', 'abrindo', 'nada'].includes(est), n = 22, L = (num, c, vend, st, ed, min, x = {}) => ({ num, c, vend, meu: !vend, st, ed, min, maior: null, lances: 0, lidero: false, meuLance: null, final: null, repasse: null, venci: false, nota: null, ...x });
  const as20 = min => { const t = ag + min, d = Math.floor((t - 3 * H) / D) * D + 23 * H; return d >= t ? d : d + D };
  const fim = est === 'fechando' ? ag + 8e3 : as20(2 * H), prox = est === 'abrindo' ? ag + 8e3 : as20(D + 2 * H), foco = aberto ? n : n + 1;
  const cheio = !['vazio', 'nada'].includes(est), on = aberto && !['extra', 'ordem'].includes(est);
  return {
    aberto, n, extra: ['extra', 'ordem'].includes(est), fim: est === 'ordem' ? null : fim, prox: aberto ? fim + 2 * D : prox,
    lotes: cheio ? [
      L(41, 'xadrez_tabuleiro', 'Ísis', 'aprovado', foco, 180, on ? { maior: 320, lances: 5, meuLance: 300 } : {}), L(42, 'xadrez_rei', 'Lírio', 'aprovado', foco, 90, on ? { maior: 130, lances: 3, lidero: true, meuLance: 130 } : {}),
      L(43, 'xadrez_rainha', null, 'aprovado', foco, 120, on ? { maior: 150, lances: 2 } : {}), L(44, 'xadrez_torre', 'Nyx', 'aprovado', foco, 60), L(45, 'xadrez_cavalo', 'Corvo', 'aprovado', foco, 45, on ? { maior: 55, lances: 1 } : {}),
      L(48, 'xadrez_bispo', 'Moira', 'aprovado', foco + 1, 40),
      L(36, 'xadrez_tabuleiro', null, 'vendido', n - 1, 120, { final: 300, repasse: 255, maior: 300, lances: 4 }), L(37, 'xadrez_peao', 'Nyx', 'devolvido', n - 1, 30), L(38, 'xadrez_cavalo', 'Hugo', 'vendido', n - 1, 60, { final: 95, venci: true }), L(39, 'xadrez_bispo', 'Fosca', 'vendido', n - 1, 40, { final: 70 }),
      L(46, 'xadrez_peao', null, 'avaliacao', null, 30), L(35, 'xadrez_torre', null, 'recusado', null, 400, { nota: 'O lance mínimo está acima do que essa carta costuma alcançar.' }),
      ...(est === 'cheia' ? [L(49, 'xadrez_bispo', null, 'avaliacao', null, 40)] : []),
    ] : [],
    ofertas: cheio ? [
      { id: 'o1', c: 'xadrez_rei', vend: 'Ísis', preco: 180, st: 'ativa' }, { id: 'o2', c: 'escudo', vend: 'Nyx', preco: 25, st: 'ativa' }, { id: 'o3', c: 'xadrez_torre', vend: 'Lírio', preco: 70, st: 'ativa' }, { id: 'o4', c: 'xadrez_tabuleiro', vend: 'Bento', preco: 900, st: 'ativa' }, { id: 'o5', c: 'xadrez_cavalo', vend: 'Fosca', preco: 65, st: 'ativa' },
      { id: 'm1', c: 'xadrez_peao', meu: true, preco: 40, st: 'ativa' }, { id: 'm2', c: 'escudo', meu: true, preco: 30, st: 'vendida', repasse: 25 }, { id: 'm3', c: 'xadrez_bispo', vend: 'Hugo', comprei: true, preco: 60, st: 'vendida' },
    ] : [],
    anuncios: cheio ? [
      { id: 'a1', tipo: 'recrutamento', t: 'Procuramos jogadores de nervos firmes', x: 'Duas vagas abertas para quem sobreviveu ao primeiro voto. Reuniões depois de cada edição do Salão. Código de identificação: CRP-RK7M-4XVD', de: 'Ordem do Relógio Partido', st: 'publicado' },
      { id: 'a2', tipo: 'propaganda', t: 'Coroas, só as verdadeiras', x: 'Compro e vendo cartas lendárias. Pago em Tempo, sem pressa e sem perguntas.', de: 'Ísis', st: 'publicado' },
      { id: 'a3', tipo: 'proposta', t: 'Troco informação por Tempo', x: 'Sei quem vai estar no próximo Deadly Vote. Proposta séria, procure-me no Salão.', de: 'Velada', st: 'publicado' },
      { id: 'a5', tipo: 'proposta', t: 'Procuro a Torre do Xadrez', x: 'Falta uma para fechar a coleção. Aceito troca por duas cópias do Bispo ou pago em Tempo.', de: 'Matheus', st: 'publicado' },
      { id: 'a4', tipo: 'proposta', t: 'Vendo duas cópias do Cavalo', x: 'Preço a combinar depois da próxima edição.', meu: true, st: 'pendente', custo: 0 },
    ] : [],
    eventos: est === 'nada' ? [] : EVENTOS(x => ag + x * D),
  };
}
const ROT = { proposta: 'Proposta', propaganda: 'Propaganda', recrutamento: 'Recrutamento' };
const ST_LOTE = { avaliacao: 'Em avaliação', aprovado: 'Aprovado', recusado: 'Recusado', retirado: 'Retirado', vendido: 'Vendido', devolvido: 'Devolvido sem lances' }, ST_AN = { pendente: 'Em avaliação', publicado: 'No mural', recusado: 'Recusado', retirado: 'Retirado' };
window.SALAO = { FALAS: HERDEIRO_FALAS, AVISO: AVISO_ANUNCIAR, CFG, DADOS, ROT, ST_LOTE, ST_AN };
})();
