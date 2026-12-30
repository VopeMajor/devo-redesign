import { rng } from './games'

/**
 * Motor puro do Blefe valendo, para mesas de 2 a 4 assentos (o padrão é 3; a de 2 só existe em sala antiga).
 * O estado completo só existe no servidor; cada jogador recebe `bluffView`, que nunca contém a mão dos outros nem as
 * cartas da pilha. A tela e o treino contra a máquina são de public/v3 (partida/blefe.js e telas/blefe-regras.js).
 *
 * Regras da mesa (BLEFE3.md, dono, 30/12/2026):
 * - a vez anda em círculo, na ordem dos assentos, pulando quem saiu;
 * - só quem está na vez (o próximo de quem acabou de jogar) pode chamar blefe;
 * - chamar e errar custa uma bala; quem perde as três sai da mesa e as cartas dele saem do jogo;
 * - a partida acaba quando sobra um, ou quando alguém esvazia a mão e o próximo aceita (ou duvida e erra).
 */

export const BLUFF_BULLETS = 3
export const BLUFF_TURN_MS = 25_000
/** Tolerância de latência antes do servidor jogar no lugar de quem estourou o tempo. */
export const BLUFF_GRACE_MS = 1500
/** Quantas vezes seguidas alguém presente pode deixar o tempo acabar antes de sair da mesa. */
export const BLUFF_IDLE_OUT = 2
/** Quantos lances ficam guardados para a tela (uma jogada pode gerar dois: a revelação e a saída de alguém). */
const HIST = 8

export type Seat = 'a' | 'b' | 'c' | 'd'
export const SEATS: Seat[] = ['a', 'b', 'c', 'd']
export type BluffCard = { id: number; r: number; s: number }
/** Um valor por assento. Só existem as chaves dos assentos da mesa. */
type Per<T> = Record<Seat, T>
/** Por que alguém saiu da mesa. */
export type BluffOutWhy = 'balas' | 'queda' | 'tempo' | 'desistência'

export type BluffEvent =
  | { seq: number; t: 'play'; side: Seat; n: number; rank: number; auto?: boolean }
  | {
      seq: number
      t: 'call'
      caller: Seat
      liar: Seat
      truth: boolean
      cards: BluffCard[]
      rank: number
      loser: Seat
      taken: number
      bullet: 'lost' | 'back'
      left: number
    }
  | { seq: number; t: 'pass'; side: Seat; auto?: boolean }
  /** Alguém saiu da mesa. `cards`: quantas cartas saíram do jogo com ele. */
  | { seq: number; t: 'out'; side: Seat; why: BluffOutWhy; cards: number }

export type BluffState = {
  hands: Per<BluffCard[]>
  pile: BluffCard[]
  last: { side: Seat; n: number; rank: number; cards: BluffCard[] } | null
  turn: Seat
  rk: number
  bul: Per<number>
  /** Início do turno atual (relógio do servidor). */
  turnAt: number
  /** Ações ficam travadas até a revelação terminar. */
  holdUntil: number
  seq: number
  ev: BluffEvent | null
  /** Os últimos lances, para quem reabre a partida ou volta de uma queda saber o que perdeu. Falta nas salas antigas. */
  hist?: BluffEvent[]
  winner: Seat | null
  calls: Per<number>
  hits: Per<number>
  caught: Per<number>
  /** Assentos em volta da mesa, na ordem da vez. Falta nas salas de dois de antes das mesas. */
  order?: Seat[]
  /** Quem saiu, na ordem em que saiu. `cards`: a mão que tinha ao sair (para a pontuação). */
  out?: { side: Seat; why: BluffOutWhy; cards: number }[]
  /** Vezes seguidas em que o tempo acabou com a pessoa presente. */
  idle?: Partial<Per<number>>
  /** Cartas que cada um recebeu ao começo. */
  dealt?: Per<number>
}

export const bluffSeats = (s: BluffState): Seat[] => s.order ?? ['a', 'b']
export const bluffIsOut = (s: BluffState, side: Seat) => !!s.out?.some((o) => o.side === side)
export const bluffAlive = (s: BluffState): Seat[] => bluffSeats(s).filter((x) => !bluffIsOut(s, x))

/** O próximo da roda depois de `side`, pulando quem saiu. */
export function bluffNext(s: BluffState, side: Seat): Seat {
  const o = bluffSeats(s)
  const i = o.indexOf(side)
  for (let k = 1; k <= o.length; k++) {
    const x = o[(i + k) % o.length]
    if (!bluffIsOut(s, x)) return x
  }
  return side
}

function anota(s: BluffState, ev: BluffEvent) {
  s.ev = ev
  s.hist = [...(s.hist ?? []), ev].slice(-HIST)
}

export function bluffRevealMs(n: number) {
  return Math.round((n * 0.6 + 0.95 + 2.8) * 1000)
}

function sortHand(h: BluffCard[]) {
  return h.slice().sort((x, y) => x.r - y.r || x.s - y.s)
}

const per = <T>(seats: Seat[], f: (x: Seat) => T) => Object.fromEntries(seats.map((x) => [x, f(x)])) as Per<T>

/** `n` assentos (2 a 4). O baralho inteiro é distribuído em roda: com três, 18, 17 e 17. */
export function bluffNew(seed: number, startAt: number, n = 2): BluffState {
  const seats = SEATS.slice(0, Math.max(2, Math.min(4, n)))
  const r = rng(seed ^ 0x51ed27)
  const deck: BluffCard[] = []
  for (let s = 0; s < 4; s++) for (let k = 0; k < 13; k++) deck.push({ id: s * 13 + k, r: k, s })
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  const hands = per<BluffCard[]>(seats, () => [])
  deck.forEach((c, i) => hands[seats[i % seats.length]].push(c))
  return {
    hands: per(seats, (x) => sortHand(hands[x])),
    pile: [],
    last: null,
    turn: seats[Math.floor(r() * seats.length)],
    rk: 0,
    bul: per(seats, () => BLUFF_BULLETS),
    turnAt: startAt,
    holdUntil: startAt,
    seq: 0,
    ev: null,
    hist: [],
    winner: null,
    calls: per(seats, () => 0),
    hits: per(seats, () => 0),
    caught: per(seats, () => 0),
    order: seats,
    out: [],
    idle: {},
    dealt: per(seats, (x) => hands[x].length),
  }
}

/** Quem jogou por último esvaziou a mão: agora o próximo só pode chamar blefe ou deixá-lo vencer. */
export function bluffPending(s: BluffState) {
  return !!s.last && !bluffIsOut(s, s.last.side) && s.hands[s.last.side].length === 0
}

export function bluffCanAct(s: BluffState, side: Seat, now: number) {
  return s.winner === null && s.turn === side && !bluffIsOut(s, side) && now >= s.holdUntil
}

export function bluffPlay(s: BluffState, side: Seat, ids: number[], now: number, auto = false) {
  if (!bluffCanAct(s, side, now) || bluffPending(s)) return false
  if (!ids.length || ids.length > 4 || new Set(ids).size !== ids.length) return false
  const hand = s.hands[side]
  const cards = ids.map((id) => hand.find((c) => c.id === id))
  if (cards.some((c) => !c)) return false
  const picked = cards as BluffCard[]
  s.hands[side] = hand.filter((c) => !ids.includes(c.id))
  s.pile = s.pile.concat(picked)
  s.last = { side, n: picked.length, rank: s.rk, cards: picked }
  anota(s, { seq: ++s.seq, t: 'play', side, n: picked.length, rank: s.rk, auto })
  s.rk = (s.rk + 1) % 13
  s.turn = bluffNext(s, side)
  s.turnAt = now
  if (!auto) s.idle = { ...s.idle, [side]: 0 }
  return true
}

/** Tira alguém da mesa. A mão dele sai do jogo; a jogada dele que estava na mesa não pode mais ser contestada. */
function sai(s: BluffState, side: Seat, why: BluffOutWhy, now: number) {
  const cards = s.hands[side].length
  s.out = [...(s.out ?? []), { side, why, cards }]
  s.hands[side] = []
  if (s.last?.side === side) s.last = null
  anota(s, { seq: ++s.seq, t: 'out', side, why, cards })
  const vivos = bluffAlive(s)
  if (vivos.length <= 1) s.winner = vivos[0] ?? side
  else if (s.turn === side) {
    s.turn = bluffNext(s, side)
    s.turnAt = Math.max(now, s.holdUntil)
  }
}

/** Só chama quem está na vez: é sempre o próximo de quem acabou de jogar. */
export function bluffCall(s: BluffState, side: Seat, now: number) {
  if (!bluffCanAct(s, side, now) || !s.last || s.last.side === side || s.bul[side] < 1) return false
  const L = s.last
  const truth = L.cards.every((c) => c.r === L.rank)
  s.calls[side] += 1
  if (truth) s.bul[side] -= 1
  else {
    s.hits[side] += 1
    s.caught[L.side] += 1
  }
  const loser = truth ? side : L.side
  // a mesa inteira vai para quem perdeu a disputa
  const taken = s.pile
  s.hands[loser] = sortHand(s.hands[loser].concat(taken))
  s.pile = []
  anota(s, {
    seq: ++s.seq,
    t: 'call',
    caller: side,
    liar: L.side,
    truth,
    cards: L.cards,
    rank: L.rank,
    loser,
    taken: taken.length,
    bullet: truth ? 'lost' : 'back',
    left: s.bul[side],
  })
  s.last = null
  s.holdUntil = now + bluffRevealMs(L.cards.length)
  s.turnAt = s.holdUntil
  s.idle = { ...s.idle, [side]: 0 }
  if (truth && s.hands[L.side].length === 0) s.winner = L.side
  // a terceira bala perdida tira da mesa (em sala de dois, o outro vence)
  else if (truth && s.bul[side] < 1) sai(s, side, 'balas', now)
  return true
}

export function bluffPass(s: BluffState, side: Seat, now: number, auto = false) {
  if (!bluffCanAct(s, side, now) || !s.last || !bluffPending(s)) return false
  s.winner = s.last.side
  anota(s, { seq: ++s.seq, t: 'pass', side, auto })
  return true
}

/** Desistência, queda ou tempo estourado demais: sai da mesa em qualquer momento, na vez ou fora dela. */
export function bluffLeave(s: BluffState, side: Seat, why: BluffOutWhy, now: number) {
  if (s.winner !== null || !bluffSeats(s).includes(side) || bluffIsOut(s, side)) return false
  sai(s, side, why, now)
  return true
}

/** Jogada automática quando o tempo do turno acaba: descarta uma carta (a verdadeira, se tiver). */
/** `prazo` menor: quem caiu não faz os outros esperarem os 25 s da vez. */
export function bluffTimeout(s: BluffState, now: number, prazo = BLUFF_TURN_MS) {
  if (s.winner !== null || now < Math.max(s.turnAt, s.holdUntil) + prazo + BLUFF_GRACE_MS) return false
  const side = s.turn
  const at = Math.max(s.turnAt, s.holdUntil) + prazo
  if (bluffPending(s)) return bluffPass(s, side, at, true)
  const hand = s.hands[side]
  const pick = hand.find((c) => c.r === s.rk) ?? farthest(hand, s.rk)[0]
  if (!pick || !bluffPlay(s, side, [pick.id], Math.max(at, s.holdUntil), true)) return false
  s.idle = { ...s.idle, [side]: (s.idle?.[side] ?? 0) + 1 }
  return true
}

function farthest(hand: BluffCard[], rk: number) {
  return hand.slice().sort((x, y) => ((y.r - rk + 13) % 13) - ((x.r - rk + 13) % 13))
}

/**
 * O Javali da mesa valendo (senta quando só há dois na fila). Joga simples e quase sempre honesto: põe as cartas pedidas
 * que tem; sem nenhuma, mente com uma ou duas. Duvida quando a conta não fecha e, às vezes, de jogadas grandes.
 */
export function bluffBot(s: BluffState, side: Seat, now: number, rand: () => number) {
  if (!bluffCanAct(s, side, now)) return false
  const L = s.last
  const hand = s.hands[side]
  if (L && L.side !== side) {
    const meus = hand.filter((c) => c.r === L.rank).length
    const fim = bluffPending(s)
    let p = meus + L.n > 4 ? 1 : fim ? 0.6 : [0, 0.03, 0.08, 0.2, 0.35][L.n]
    if (p < 1 && s.bul[side] === 1) p *= 0.35
    if (s.bul[side] > 0 && rand() < p) return bluffCall(s, side, now)
    if (fim) return bluffPass(s, side, now)
  }
  const own = hand.filter((c) => c.r === s.rk)
  let pick = own.slice(0, 4)
  const resto = farthest(hand.filter((c) => !pick.includes(c)), s.rk)
  if (!pick.length) pick = resto.slice(0, rand() < 0.2 ? 2 : 1)
  else if (pick.length < 4 && resto.length && rand() < 0.1) pick = pick.concat(resto[0])
  return bluffPlay(s, side, pick.map((c) => c.id), now)
}

/**
 * Colocação de todos, do primeiro ao último. Quem está de pé fica à frente de quem saiu (mão menor primeiro, depois mais
 * balas, depois a ordem da roda a partir do vencedor); quem saiu vem na ordem inversa da saída.
 */
export function bluffPlaces(s: BluffState): Seat[] {
  const o = bluffSeats(s)
  const de = s.winner ? o.indexOf(s.winner) : 0
  const roda = (x: Seat) => (o.indexOf(x) - de + o.length) % o.length
  const vivos = bluffAlive(s).sort(
    (x, y) => Number(y === s.winner) - Number(x === s.winner) || s.hands[x].length - s.hands[y].length || s.bul[y] - s.bul[x] || roda(x) - roda(y),
  )
  return [...vivos, ...(s.out ?? []).map((x) => x.side).reverse()]
}

/** O que cada assento pode ver. Das mãos alheias e da pilha, só a contagem; `me` de quem saiu vem vazio. */
export function bluffView(s: BluffState, side: Seat) {
  const o = bluffSeats(s)
  return {
    me: s.hands[side] ?? [],
    /** A roda inteira, na ordem da vez (inclui o próprio jogador). */
    seats: o.map((x) => ({
      side: x,
      n: s.hands[x].length,
      bul: s.bul[x],
      out: s.out?.find((q) => q.side === x)?.why ?? null,
      calls: s.calls[x],
      hits: s.hits[x],
    })),
    pileN: s.pile.length,
    last: s.last ? { side: s.last.side, n: s.last.n, rank: s.last.rank } : null,
    turn: s.turn,
    /** Quem joga depois de quem está na vez: é ele quem poderá duvidar da próxima jogada. */
    next: bluffNext(s, s.turn),
    rk: s.rk,
    turnAt: s.turnAt,
    holdUntil: s.holdUntil,
    seq: s.seq,
    ev: s.ev,
    hist: s.hist ?? [],
    winner: s.winner,
    /** Só com a partida decidida: a colocação de todos. */
    places: s.winner ? bluffPlaces(s) : null,
  }
}

export type BluffView = ReturnType<typeof bluffView>

export function bluffScore(s: BluffState, side: Seat) {
  const fora = s.out?.find((x) => x.side === side)
  const cardsLeft = fora ? fora.cards : s.hands[side].length
  // a parte da mesa que coube a cada um (26 na sala de dois)
  const discarded = Math.max(0, (s.dealt?.[side] ?? 26) - cardsLeft)
  const score = s.hits[side] * 150 + s.bul[side] * 80 + discarded * 10 + (s.winner === side ? 600 : 0)
  return {
    score,
    stats: {
      calls: s.calls[side],
      hits: s.hits[side],
      caught: s.caught[side],
      cardsLeft,
      bulletsLeft: s.bul[side],
    },
  }
}
