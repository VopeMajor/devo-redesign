/* Sala de Jogos · dados. Os jogos, as patentes e as regras vêm do jogo (lib/devo/arcade/games.ts, pela ponte); as falas do
   Javali são as de javali-intro.tsx, mesa.tsx, sala-match.tsx e sala-tabs.tsx, palavra por palavra. LE() põe o que o
   servidor manda (painel, apostas e registro) no formato que a tela desenha. */
(function () {
/* O Memory Rush saiu da Sala (o dono, 24/12): aqui ele não aparece mais. No lugar dele fica a Fuga da Tinta, com os textos
   aprovados; enquanto o servidor não a conhece ela só mostra as regras, e abre sozinha quando chegar em games.ts. */
const GAMES = { ...PONTE.cat.jogos }, PATENTES = PONTE.cat.patentes; delete GAMES['memory-rush'];
const FUGA = {
  id: 'ink-run',
  name: 'Fuga da Tinta',
  tagline: 'A tinta vem atrás. Só um escapa.',
  description: 'Os dois correm pela mesma pista com a tinta logo atrás. Troque de trilha, pule, deslize e não tropece: quem ela pegar primeiro perde.',
  players: 2,
  durationSec: 120,
  minDurationSec: 10,
  maxScore: 2500,
  rules: [
    'Pule o que está no chão e deslize por baixo do que está pendurado.',
    'O que fecha a trilha inteira só se evita trocando de trilha.',
    'Cada tropeço deixa a tinta chegar mais perto.',
    'Nove frascos enchem um truque, que sai por sorteio.',
    'Borrão mancha a tela do outro. Casca põe um obstáculo na trilha dele. Fôlego afasta você da tinta.',
    'A corrida acelera até a tinta pegar alguém. Quem ela pegar primeiro perde.',
  ],
  scoring: ['Obstáculo limpo: +5', 'Frasco: +7', 'Truque usado: +50', 'Vitória: +600'],
};
if (!GAMES['ink-run']) GAMES['ink-run'] = { ...FUGA, breve: true };
const JAVALI_FALAS=[
  { text: 'Ora, ora! Um rosto novo na minha mesa. Entre, entre, querid{o|a}. {Bem-vindo|Bem-vinda} à Sala de Jogos!', frame: 'convite' },
  { text: 'Eu sou o Javali, anfitrião desta casa. Ninguém joga aqui sem antes ouvir as regras da casa. E as regras da casa sou eu.', frame: 'trama' },
  { text: 'Primeiro, o mais importante: aqui ninguém aposta dinheiro. Aposta-se Tempo. O seu relógio, lá em cima, é tudo o que você tem.', frame: 'explica', visual: 'tempo' },
  { text: 'Ganhe e ele cresce. Perca... bem, digamos que ele encolhe. Quando zera, a festa acaba para você. Simples, não?', frame: 'sombrio' },
  { text: 'Na Mesa ficam os jogos. Cada um com seu adversário de carne e osso.', frame: 'neutro', visual: 'jogos' },
  { text: 'Insegur{o|a}? Não se acanhe. Todo jogo tem um Tutorial. Treine à vontade, que lá a casa não cobra nada.', frame: 'riso', visual: 'tutorial' },
  { text: 'Na Agenda você encontra as partidas marcadas e os torneios. Inscreva-se a tempo, porque eu não espero ninguém.', frame: 'desdem', visual: 'agenda' },
  { text: 'Cada vitória rende pontos. Pontos sobem sua Patente e sua posição no Ranking.', frame: 'explica', visual: 'ranking' },
  { text: 'Toda semana o Ranking zera. Os melhores colocados levam prêmios antes do reset. Fique de olho no relógio do Reset.', frame: 'pensativo' },
  { text: 'Prefere assistir? Nas Apostas você aposta Tempo em quem vai vencer as partidas dos outros. Lucro sem suar a camisa.', frame: 'trama', visual: 'apostas' },
  { text: 'E no Chat você conversa com os outros Records da sala. Provoque, negocie, faça amigos. Ou inimigos. Eu adoro os dois.', frame: 'riso', visual: 'chat' },
  { text: 'Isso é tudo, querid{o|a}. Puxe uma cadeira e lembre-se: a casa sempre agradece.', frame: 'neutro' },
];
const JAVALI_LINHAS=[
  'Aqui ninguém morre... normalmente.',
  'Aqui ninguém aposta dinheiro. Aposta-se Tempo.',
  'Jogue, aposte, suba no ranking. A casa agradece.',
];

/* sala-match.tsx: a frase da casa no resultado; sala-tabs.tsx: a frase da Agenda */
const JAVALI_FIM = { treino: 'Treino é por conta da casa. A próxima, querid{o|a}, vale Tempo.', win: 'A casa agradece o espetáculo.', loss: 'O relógio cobra. A casa só observa.', draw: 'Empate não paga a casa. Tente de novo.' };
const JAVALI_AGENDA = 'Aqui ninguém aposta dinheiro. Aposta-se Tempo. Muito mais divertido.';
const REGRA = { casual: 'Pontos de ranking = 20% do placar (até 250) + 40 por vitória, 20 por empate ou 10 por derrota.', evento: 'Em evento, pontos de ranking = placar + bônus do evento.', treino: 'Treino contra o bot não vale ranking nem Tempo.' };
const APOSTA = { valores: [5, 15, 30, 60, 120, 240], reserva: 30 }, PREMIOS = [['1º', 12], ['2º', 8], ['3º', 5], ['4º ao 10º', 2], ['11º ao 50º', 1]], CRITICO = 360;
const ORDEM = ['chess', 'bluff', 'ink-run', 'hot-bomb'], ART = { chess: 'cavalos', bluff: 'revolver', 'ink-run': 'tinteiro', 'hot-bomb': 'bomba' };
let dif = 0;   // o relógio que vale é o do servidor
const AG = () => Date.now() + dif;
const status = (e, now = AG()) => e.cancelada ? 'CANCELLED' : now < e.abre ? 'UPCOMING' : now < e.fecha ? 'REGISTRATION' : now < e.ini ? 'LOCKED' : now < e.fim ? 'LIVE' : 'FINISHED';
const patente = p => { let i = 0; while (i + 1 < PATENTES.length && p >= PATENTES[i + 1].min) i++; return i };
const ST = { open: 'aberta', won: 'ganhou', lost: 'perdeu' };
const duelo = x => ({ id: x.id, k: x.slot, venceu: x.winner, l: x.sides.map(s => ({ nome: s.name, pid: s.pid, ap: s.bettors, pct: s.pct, vit: s.wins, eu: s.isMe, odd: s.odds })), meu: x.myBet && { em: x.myBet.pick, v: x.myBet.amount, odd: x.myBet.odds, st: ST[x.myBet.status] || 'aberta', pago: x.myBet.payout } });
function LE({ d, b, c }) {
  dif = d.serverNow - Date.now();
  const due = Object.fromEntries(b.events.map(e => [e.id, e.duels.map(duelo)])), por = f => Object.fromEntries(ORDEM.map(g => [g, f(g)])), R = g => d.rankings[g] || { rows: [], me: null, bestWeek: 0 };
  const ev = d.events.map(e => ({ id: e.id, n: e.number, g: e.gameId, score: e.reward.score || 0, h: e.reward.hours || 0, ini: e.startsAt, abre: e.registrationOpensAt, fecha: e.registrationClosesAt, fim: e.endsAt, max: e.maxPlayers, vagas: e.entries, eu: e.joined, label: e.label, regras: e.rules, cancelada: e.status === 'CANCELLED', duelos: due[e.id] || [] })).filter(e => GAMES[e.g]).sort((x, y) => x.ini - y.ini);
  const m = d.me, eu = { nome: m.name, pid: m.id, eu: true, pts: m.score, vit: m.wins, part: m.games, pos: m.rank, pg: por(g => R(g).me ? R(g).me.points : 0), hoje: por(g => R(g).me ? R(g).me.today : 0), semanaMax: por(g => R(g).bestWeek), melhor: por(g => m.best[g] || 0) };
  const linha = (r, g) => ({ pos: r.rank, pts: g ? r.points : r.score, p: r.isMe ? eu : { nome: r.name, pid: r.pid, vit: r.wins, hoje: g ? { [g]: r.today } : {} } });
  return {
    sem: d.week.resetsAt - 7 * 864e5, zera: d.week.resetsAt, minimo: d.minWeekGames, ev, eu,
    geral: d.leaderboard.filter(r => r.score > 0).map(r => linha(r)),
    boards: por(g => { const L = R(g).rows.map(r => linha(r, g)); if (R(g).me && !L.some(r => r.p.eu)) L.push(linha(R(g).me, g)); return L }),
    premio: d.claim ? { pos: d.claim.rank, h: d.claim.reward.hours || 0 } : null,
    recentes: d.recent.filter(r => GAMES[r.gameId]).map(r => ({ r: r.result, g: r.gameId, o: r.opponent.replace(' (tutorial)', ''), s: r.score, treino: r.mode === 'treino' })),
    bilhetes: b.history.map(h => ({ id: h.id, rot: h.label.replace(/ #(\d+)-(\d+)$/, ' Nº $1 · duelo $2'), em: h.pick, v: h.amount, odd: h.odds, st: ST[h.status] || 'aberta', pago: h.payout })),
    registro: c.filter(x => x.pid || !/Memory Rush/.test(x.t)).reverse().map(x => [x.de, x.t, x.em, x.pid]),
  };
}
window.JOGOS = { GAMES, PATENTES, FALAS: JAVALI_FALAS, LINHAS: JAVALI_LINHAS, FIM: JAVALI_FIM, AGENDA: JAVALI_AGENDA, REGRA, APOSTA, PREMIOS, CRITICO, ORDEM, ART, status, patente, LE, AG };
})();
