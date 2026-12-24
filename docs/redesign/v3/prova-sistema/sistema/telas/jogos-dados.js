/* Sala de Jogos · dados. GAMES, PATENTES e as falas do Javali vêm do jogo (lib/devo/arcade/games.ts, javali-intro.tsx, mesa.tsx, sala-match.tsx,
   sala-tabs.tsx) palavra por palavra. Os jogadores e as partidas são exemplos da prova. */
(function () {
const GAMES={
  'ink-run': {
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
  },
  chess: {
    id: 'chess',
    name: 'Living Chess',
    tagline: 'Cada captura é um combate.',
    description: 'Xadrez rápido com exércitos vivos: soldados, guardiões, cavaleiros e magos lutam a cada captura. 10 minutos de relógio por jogador, que só corre na própria vez.',
    players: 2,
    durationSec: 70,
    minDurationSec: 8,
    maxScore: 3000,
    rules: ['10 minutos de relógio por jogador; ele só corre na sua vez e para quando você joga.', 'Peão que chega ao fim vira Dama, Torre, Bispo ou Cavalo, à sua escolha.', 'Tempo zerado é derrota.'],
    scoring: ['Vitória: +600', 'Captura: + valor da peça x10', 'Tempo restante vira bônus'],
  },
  'hot-bomb': {
    id: 'hot-bomb',
    name: 'Bomba Quente',
    tagline: 'Passe adiante. Ou exploda.',
    description: 'Dois jogadores, uma bomba. Passe-a para o outro antes que ela exploda! Quem estiver com ela quando estourar perde o ponto.',
    players: 2,
    durationSec: 120,
    minDurationSec: 14,
    maxScore: 2500,
    rules: ['Vence quem fizer 3 pontos.', 'Encoste no oponente para passar a bomba.', 'Quem estiver com ela quando estourar perde o ponto.', 'Pule, desvie das barras e aguente os eventos caóticos.'],
    scoring: ['Rodada vencida: +300', 'Passe: +20', 'Passe nos últimos 2s: CLUTCH +100'],
  },
  bluff: {
    id: 'bluff',
    name: 'Blefe',
    tagline: 'Quem mente melhor sobrevive.',
    description: 'Cartas viradas, um valor por vez e três balas para desmascarar o oponente. Minta, duvide e esvazie a mão primeiro.',
    players: 2,
    durationSec: 300,
    minDurationSec: 20,
    maxScore: 3000,
    rules: [
      'A mesa pede A, 2, 3… até K, e recomeça.',
      'Jogue de 1 a 4 cartas viradas como o valor da vez. Pode mentir.',
      'Chamar blefe gasta uma bala; acertou, ela volta.',
      'Quem perde a disputa recolhe todas as cartas da mesa.',
      '25 segundos por turno.',
    ],
    scoring: ['Vitória: +600', 'Blefe desmascarado: +150', 'Bala guardada: +80', 'Carta descartada: +10'],
  },
};
const PATENTES=[
  { name: 'Aprendiz', min: 0 },
  { name: 'Iniciado', min: 100 },
  { name: 'Adepto', min: 250 },
  { name: 'Veterano', min: 500 },
  { name: 'Mestre', min: 800 },
  { name: 'Grão-mestre', min: 1200 },
];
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
const APOSTA = { valores: [5, 15, 30, 60, 120, 240], reserva: 30 }, MINIMO = 5, PREMIOS = [['1º', 12], ['2º', 8], ['3º', 5], ['4º ao 10º', 2], ['11º ao 50º', 1]], CRITICO = 360;
const REACOES = [['gg', 'GG'], ['fogo', 'Fogo'], ['caveira', 'Caveira'], ['kkk', 'Risada'], ['choque', 'Choque'], ['coracao', 'Coração'], ['f', 'F'], ['rato', 'Rato']];
const ORDEM = ['chess', 'bluff', 'ink-run', 'hot-bomb'], ART = { chess: 'cavalos', bluff: 'revolver', 'ink-run': 'tinteiro', 'hot-bomb': 'bomba' };
const D_ = 864e5, H = 36e5, MI = 6e4, O = -3 * H;
const semana = (now = Date.now()) => { const l = new Date(now + O), b = (l.getUTCDay() + 6) % 7; return Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate() - b) - O };
const status = (e, now = Date.now()) => e.cancelada ? 'CANCELLED' : now < e.abre ? 'UPCOMING' : now < e.fecha ? 'REGISTRATION' : now < e.ini ? 'LOCKED' : now < e.fim ? 'LIVE' : 'FINISHED';
const patente = p => { let i = 0; while (i + 1 < PATENTES.length && p >= PATENTES[i + 1].min) i++; return i };
function DADOS(est) {
  const now = Date.now(), sem = semana(now), dia = Math.floor((now - sem) / D_);
  const grade = [['ink-run', 400], ['chess', 500], ['hot-bomb', 450], ['ink-run', 400], ['chess', 500], ['hot-bomb', 450], ['ink-run', 900, 'Evento especial', 'Pontuação em dobro. Só um sobrevive ao topo.']];
  const E = (n, g, score, ini, x = {}) => ({ id: 'ev' + n, n, g, score, ini, abre: ini - D_, fecha: ini - 30 * MI, fim: ini + H, max: 8, vagas: 5, eu: false, label: null, regras: null, duelos: [], ...x });
  let ev = grade.map(([g, sc, label, regras], i) => { const ini = sem + i * D_ + (i === 6 ? 19 : 20) * H; return E(101 + i, g, sc, ini, { label: label || null, regras: regras || null, max: i === 6 ? 12 : 8, fim: ini + (i === 6 ? 90 : 60) * MI, vagas: i < dia ? 8 : now >= ini - D_ ? 3 : 0 }) });
  /* a porcentagem sai da contagem de apostas; a odd, dela (lib/devo/arcade/server.ts) */
  const VIT = { Corvo: 14, 'Ísis': 11, Nyx: 8, 'Lírio': 7, Matheus: 5, Velada: 4, Fosca: 1, Hugo: 1, Jinta: 2 };
  const duelo = (id, k, a, na, b, nb, venceu = null, meu = null) => ({ id, k, venceu, meu, l: [[a, na], [b, nb]].map(([nome, ap]) => { const c = ap / (na + nb); return { nome, ap, pct: a === nome ? Math.round(c * 100) : 100 - Math.round(na / (na + nb) * 100), vit: VIT[nome], eu: nome === 'Jinta', odd: Math.max(1.05, Math.round(.92 / c * 100) / 100) } }) });
  const hoje = ev[dia], abertas = est === 'abertas' || est === 'cheia';
  /* a prova mostra a partida de hoje com as apostas abertas e outras duas com a inscrição aberta */
  Object.assign(hoje, abertas ? { ini: now + 4 * H + 12 * MI, abre: now - H, fecha: now + 3 * H + 42 * MI, vagas: est === 'cheia' ? 8 : 6 } : est === 'vivo' ? { ini: now - 5 * MI, abre: now - D_, fecha: now - 35 * MI, eu: true, vagas: 8 } : { ini: now + 20 * MI, abre: now - D_, fecha: now - MI, vagas: 8 }); hoje.fim = hoje.ini + 90 * MI;
  if (hoje.max < hoje.vagas) hoje.vagas = hoje.max;
  if (!abertas) hoje.duelos = [duelo('d1', 0, 'Corvo', 9, 'Ísis', 5), duelo('d2', 1, 'Nyx', 3, 'Lírio', 4), duelo('d3', 2, 'Matheus', 2, 'Velada', 6), est === 'vivo' ? duelo('d4', 3, 'Jinta', 3, 'Fosca', 3) : duelo('d4', 3, 'Fosca', 3, 'Hugo', 2)];
  if (!abertas) { const fimDia = sem + (dia + 1) * D_ - MI, a = Math.min(now + 3 * H, fimDia - MI), b = Math.min(now + 5 * H, fimDia); ev.push(E(108, 'chess', 500, a, { vagas: 5, fecha: Math.max(a - 30 * MI, now + 20 * MI), ini: Math.max(a, now + 50 * MI) }), E(109, 'bluff', 600, b, { vagas: 2, fecha: Math.max(b - 30 * MI, now + 40 * MI), ini: Math.max(b, now + 70 * MI) })) }
  const bi = (e, k, em, v, st, pago) => ({ rot: `${e.label || GAMES[e.g].name} Nº ${String(e.n).padStart(3, '0')} · duelo ${k}`, em, v, st, pago }), semana0 = [{ g: 'ink-run', n: 100 }, { g: 'hot-bomb', n: 99 }], [u1, u2] = [ev[dia - 1] || semana0[0], ev[dia - 2] || semana0[dia ? 0 : 1]];
  const b1 = bi(u1, 1, 'Ísis', 15, 'ganhou', 27), b2 = bi(u2, 2, 'Nyx', 30, 'perdeu', 0);
  if (dia > 0) u1.duelos = [duelo('o1', 0, 'Ísis', 3, 'Nyx', 3, 'Ísis', { em: 'Ísis', v: 15, st: 'ganhou', pago: 27 }), duelo('o2', 1, 'Corvo', 6, 'Lírio', 2, 'Corvo'), duelo('o3', 2, 'Matheus', 3, 'Velada', 4, 'Velada'), duelo('o4', 3, 'Fosca', 2, 'Hugo', 2, 'Hugo')];
  if (dia > 1) u2.duelos = [duelo('q1', 0, 'Corvo', 7, 'Matheus', 2, 'Corvo'), duelo('q2', 1, 'Nyx', 4, 'Ísis', 5, 'Ísis', { em: 'Nyx', v: 30, st: 'perdeu', pago: 0 }), duelo('q3', 2, 'Lírio', 3, 'Hugo', 1, 'Lírio'), duelo('q4', 3, 'Velada', 4, 'Fosca', 1, 'Velada')];
  if (dia > 0) ev[dia - 1].cancelada = est === 'cancelada'; if (est === 'cancelada' && !dia) ev[1].cancelada = true; ev.forEach(e => { if (e.cancelada) e.duelos = [] });
  ev.sort((a, b) => a.ini - b.ini); if (est === 'vazia') ev = [];
  const pg = (t, k) => ORDEM.reduce((o, g, i) => (o[g] = Math.round(t * [.4, .3, .2, .1][(i + k) % 4]), o), {}), jog = ([nome, pts, vit, part, dv], k) => ({ nome, pts, vit, part, dv, pg: pg(pts, k), hoje: ORDEM.reduce((o, g, i) => (o[g] = Math.round(pg(pts, k)[g] * [.12, 0, .2, .08, 0][(i + k) % 5]), o), {}) });
  const lista = [['Corvo', 1840, 14, 17, [9, 8, 1]], ['Ísis', 1510, 11, 15, [7, 7, 0]], ['Nyx', 1205, 8, 12, [6, 5, 1]], ['Lírio', 980, 7, 11, [5, 4, 1]], ['Matheus', 760, 5, 9, [4, 3, 1]], ['Velada', 615, 4, 8, [8, 8, 0]], ['Fosca', 205, 1, 5, [2, 1, 1]], ['Hugo', 190, 1, 4, [3, 2, 1]], ['Moira', 160, 1, 3, [3, 3, 0]], ['Bento', 120, 0, 3, [1, 1, 0]], ['Ana', 90, 0, 2, [2, 1, 1]]].map(jog);
  /* quem jogou um evento leva o placar dele mais o bônus (vitória) ou mais 50 */
  [u1, u2].forEach(e => (e.duelos || []).forEach(d => d.l.forEach(x => { const k = lista.findIndex(p => p.nome === x.nome), p = lista[k], v = d.venceu === x.nome, q = v ? 860 - k * 40 + e.score : 390 - k * 30 + 50; p.pg[e.g] += q; p.pts += q }))); lista.forEach(p => { ORDEM.forEach(g => { if (p.pg[g] < 10) p.pg[g] = 0; if (p.hoje[g] < 10) p.hoje[g] = 0 }); p.pts = ORDEM.reduce((t, g) => t + p.pg[g], 0) }); lista.sort((a, b) => b.pts - a.pts);
  const eu = { nome: 'Jinta', eu: true, pts: est === 'fora' ? 60 : est === 'semrank' ? 0 : 420, vit: est === 'fora' || est === 'semrank' ? 0 : 2, part: est === 'semrank' ? 0 : est === 'fora' ? 1 : 3, dv: [2, 2, 0], hoje: est === 'fora' || est === 'semrank' ? {} : { 'ink-run': 230 }, pg: { 'ink-run': 230, chess: 70, 'hot-bomb': 120, bluff: 0 }, melhor: { 'ink-run': 950, chess: 300, 'hot-bomb': 400, bluff: 0 }, semanaMax: { 'ink-run': 820, chess: 260, 'hot-bomb': 120, bluff: 0 } }; if (est === 'fora') { eu.pg = { chess: 60, 'ink-run': 0, 'hot-bomb': 0, bluff: 0 }; eu.melhor = { ...eu.pg, chess: 250 } } if (est === 'semrank') { eu.pg = { chess: 0, 'ink-run': 0, 'hot-bomb': 0, bluff: 0 }; eu.melhor = { ...eu.pg }; eu.semanaMax = { ...eu.pg } }
  return { sem, zera: sem + 7 * D_, ev, eu, jog: est === 'semrank' ? [] : lista, inscritos: ['Corvo', 'Ísis', 'Nyx', 'Lírio', 'Matheus', 'Velada', 'Fosca', 'Hugo'], premio: est === 'premio' ? { pos: 7 } : null,
    recentes: est === 'semrank' ? [] : est === 'fora' ? [{ r: 'loss', g: 'chess', o: 'Corvo', s: 250 }] : [{ r: 'win', g: 'ink-run', o: 'Nyx', s: 950 }, { r: 'win', g: 'hot-bomb', o: 'Lírio', s: 400 }, { r: 'loss', g: 'chess', o: 'Corvo', s: 300 }],
    bilhetes: est === 'semrank' ? [] : est === 'cancelada' && dia ? [b2] : [b1, b2],
    registro: est === 'semrank' ? [] : [['Fosca', 'alguém viu o placar do Corvo? isso não é humano'], ['Ísis', 'apostei tudo no azarão. de novo.'], ['Nyx', 'o relógio do xadrez devia ser crime'], ['Lírio', 'essa bomba explodiu na MINHA mão no 0.1'], ['Velada', 'o Javali tá observando...'], ['Matheus', 'apostei 2 horas do meu Tempo. sem arrependimentos.']].map(([n, t], i) => [n, t, now - [4, 11, 26, 41, 62, 83][i] * MI]) };
}
window.JOGOS = { GAMES, PATENTES, FALAS: JAVALI_FALAS, LINHAS: JAVALI_LINHAS, FIM: JAVALI_FIM, AGENDA: JAVALI_AGENDA, REGRA, APOSTA, MINIMO, PREMIOS, CRITICO, REACOES, ORDEM, ART, status, patente, DADOS };
})();
