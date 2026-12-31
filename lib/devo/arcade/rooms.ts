import { Chess } from 'chess.js'
import type { PoolClient } from 'pg'
import { type FugaAct, type FugaState, type FugaView, fugaDecide, fugaEncerra, fugaNew, fugaRecebe, fugaScore, fugaView, parseFuga } from './fuga'
import { type GameId, GAMES, isGameId, rng, type Side } from './games'
import {
  BLUFF_IDLE_OUT,
  type BluffState,
  type BluffView,
  type Seat,
  SEATS,
  bluffAlive,
  bluffBot,
  bluffCall,
  bluffIsOut,
  bluffLeave,
  bluffNew,
  bluffPass,
  bluffPlaces,
  bluffPlay,
  bluffScore,
  bluffTimeout,
  bluffView,
} from './bluff'
import { ArcadeError, finishViewFor, getEvent, playerRating, q, recordMatchResult, settleDuel, tx } from './server'

type Player = { id: string; name: string }
type Pair<T> = { a: T; b: T }

/** Do par formado ao começo: dá tempo de ler com quem se joga, da cortina e do jogo carregar antes do 3-2-1. */
const COUNTDOWN_MS = 6500
/** Quem precisa de mais tempo entre formar a sala e valer: a Fuga mostra os comandos, o Blefe as regras, e os dois ainda contam 3, 2, 1. */
const LARGADA_MS: Partial<Record<GameId, number>> = { chess: 10_000, 'ink-run': 10_000, bluff: 13_000, 'hot-bomb': 12_000 }
const ABANDON_MS = 45_000 // celular bloqueado ou outra aba por alguns segundos não vira derrota
/** Sem notícia há este tempo, o jogador caiu: a partida joga por ele até voltar ou até o prazo de abandono, e o outro não fica parado. */
const FORA_MS = 5000
const BLEFE_FORA_MS = 2500
const WAIT_FRESH_MS = 12_000
/** Relógio total por jogador (10 min). Só corre na vez de quem joga; para quando ele faz o lance. */
const CHESS_MOVE_MS = 600_000
/** Tolerância para a animação do lance e a latência antes de cair o tempo. */
const CHESS_GRACE_MS = 2500

export type ChessState = {
  fen: string
  moves: string[]
  clock: Pair<number>
  turnAt: number
  captures: Pair<number>
  last?: { from: string; to: string; captured?: string; by: Side }
}

export type BombState = {
  round: number
  holder: Side
  explodeAt: number
  phase: 'play' | 'boom'
  boomAt: number
  passAt: number
  /** início da rodada: as barras e os eventos saem dele nos dois aparelhos (sala de antes desta versão não tem) */
  comeca?: number
  wins: Pair<number>
  score: Pair<number>
  passes: Pair<number>
  clutch: Pair<number>
}

type RoomRow = {
  id: string
  game_id: GameId
  mode: 'casual' | 'evento'
  duel_id: string | null
  seed: number
  status: 'waiting' | 'active' | 'finished' | 'cancelled'
  a_id: string
  a_name: string
  a_rating: number
  a_seen: Date
  a_live: Record<string, number> | null
  b_id: string | null
  b_name: string | null
  b_rating: number | null
  b_seen: Date | null
  b_live: Record<string, number> | null
  started_at: Date | null
  state: Record<string, unknown>
  result: Record<Side, RoomSideResult> & { winner: Side | null; reason: string } | null
  /** Só nesta resposta: quem voltou à Fuga da Tinta pediu a própria corrida para refazê-la no aparelho. */
  devolve?: boolean
}

type RoomSideResult = Awaited<ReturnType<typeof recordMatchResult>> & { oppScore: number; stats: Record<string, number> }

const other = (s: Side): Side => (s === 'a' ? 'b' : 'a')
const zero = (): Pair<number> => ({ a: 0, b: 0 })
const PIECE_VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

function initialState(gameId: GameId, seed: number, startAt: number): Record<string, unknown> {
  if (gameId === 'ink-run') return fugaNew()
  if (gameId === 'chess') {
    const s: ChessState = { fen: new Chess().fen(), moves: [], clock: { a: CHESS_MOVE_MS, b: CHESS_MOVE_MS }, turnAt: startAt, captures: zero() }
    return s
  }
  if (gameId === 'bluff') return bluffNew(seed, startAt) as unknown as Record<string, unknown>
  const s: BombState = {
    round: 1,
    holder: bombFirst(seed, 1),
    explodeAt: startAt + bombFuse(seed, 1),
    phase: 'play',
    boomAt: 0,
    passAt: startAt,
    comeca: startAt,
    wins: zero(),
    score: zero(),
    passes: zero(),
    clutch: zero(),
  }
  return s
}

function bombFuse(seed: number, round: number) {
  return Math.round((BOMB_FUSE_MIN + rng(seed + round * 131)() * BOMB_FUSE_SPAN) * 1000)
}

function bombFirst(seed: number, round: number): Side {
  return rng(seed + round * 71)() < 0.5 ? 'a' : 'b'
}

/** A plataforma tem raio 9: posição de fora dela volta para a beira. */
function naPlataforma(x: number, y: number) {
  const len = Math.hypot(x, y)
  const k = len > 9 ? 9 / len : 1
  return { x: x * k, y: y * k }
}

export const BOMB_FUSE_MIN = 14
export const BOMB_FUSE_SPAN = 10
export const BOMB_POINTS_TO_WIN = 3
export const BOMB_COUNTDOWN_MS = 3200
export const BOMB_BOOM_MS = 2600
export const BOMB_PASS_COOLDOWN_MS = 900

async function myRating(c: PoolClient, playerId: string) {
  const [r] = await q<{ n: number }>(
    "SELECT count(*)::int AS n FROM arcade_matches WHERE player_id = $1 AND result = 'win' AND mode <> 'treino'",
    [playerId],
    c,
  )
  return playerRating(r?.n ?? 0)
}

function sideOf(room: RoomRow, playerId: string): Side {
  if (room.a_id === playerId) return 'a'
  if (room.b_id === playerId) return 'b'
  throw new ArcadeError('Você não está nesta sala.', 403)
}

async function lockRoom(c: PoolClient, id: string) {
  const [room] = await q<RoomRow>('SELECT * FROM arcade_rooms WHERE id = $1 FOR UPDATE', [id], c)
  if (!room) throw new ArcadeError('Sala não encontrada.', 404)
  return room
}

async function saveState(c: PoolClient, room: RoomRow) {
  await q('UPDATE arcade_rooms SET state = $2, updated_at = now() WHERE id = $1', [room.id, room.state], c)
}

/* ---------- fechamento ---------- */

function sideScores(room: RoomRow): Pair<{ score: number; stats: Record<string, number> }> {
  const meta = GAMES[room.game_id]
  const cap = (n: number) => Math.max(0, Math.min(meta.maxScore, Math.round(n)))
  if (room.game_id === 'ink-run') {
    const pack = (x: Side) => {
      const r = fugaScore(room.state as FugaState, room.seed, x)
      return { score: cap(r.score), stats: r.stats }
    }
    return { a: pack('a'), b: pack('b') }
  }
  if (room.game_id === 'chess') {
    const s = room.state as ChessState
    const pack = (x: Side) => ({ score: cap(s.captures[x] * 10 + Math.max(0, s.clock[x]) / 2000), stats: { captures: s.captures[x], moves: Math.ceil(s.moves.length / 2) } })
    return { a: pack('a'), b: pack('b') }
  }
  const s = room.state as BombState
  const pack = (x: Side) => ({ score: cap(s.score[x]), stats: { passes: s.passes[x], clutch: s.clutch[x], roundsWon: s.wins[x], roundsLost: s.wins[other(x)] } })
  return { a: pack('a'), b: pack('b') }
}

async function finalize(c: PoolClient, room: RoomRow, winner: Side | null, reason: string) {
  if (room.status !== 'active' || !room.b_id || !room.b_name || !room.started_at) return
  const scores = sideScores(room)
  if (winner && (room.game_id === 'chess' || room.game_id === 'ink-run')) scores[winner].score = Math.min(GAMES[room.game_id].maxScore, scores[winner].score + 600)
  const out = {} as Record<Side, RoomSideResult>
  for (const s of ['a', 'b'] as Side[]) {
    const res = winner === null ? 'draw' : winner === s ? 'win' : 'loss'
    const r = await recordMatchResult(c, {
      playerId: s === 'a' ? room.a_id : room.b_id,
      gameId: room.game_id,
      mode: room.mode,
      duelId: room.duel_id,
      opponentName: s === 'a' ? room.b_name : room.a_name,
      opponentRating: (s === 'a' ? room.b_rating : room.a_rating) ?? 1000,
      seed: room.seed,
      startedAt: room.started_at,
      result: res,
      score: scores[s].score,
      stats: scores[s].stats,
    })
    out[s] = { ...r, oppScore: scores[other(s)].score, stats: scores[s].stats }
  }
  if (room.duel_id) {
    const champ = winner ?? (scores.a.score >= scores.b.score ? 'a' : 'b')
    await settleDuel(c, room.duel_id, champ === 'a' ? room.a_name : room.b_name)
  }
  room.status = 'finished'
  room.result = { ...out, winner, reason }
  await q("UPDATE arcade_rooms SET status = 'finished', state = $2, result = $3, updated_at = now() WHERE id = $1", [room.id, room.state, room.result], c)
}

/* ---------- relógio do servidor ---------- */

/**
 * Fechamento do evento (server.ts): roda o relógio de uma sala em jogo mesmo sem nenhum dos dois consultando,
 * para que abandono e tempo esgotado terminem a partida e as apostas do confronto sejam acertadas.
 */
export async function closeAbandonedRoom(c: PoolClient, id: string) {
  const room = await lockRoom(c, id)
  // sala de um jogo que saiu da casa: não há mais relógio que a termine
  if (!isGameId(room.game_id)) return void (await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE id = $1", [id], c))
  await tick(c, room, Date.now())
}

/** Acerta as partidas casuais que o jogador deixou para trás: se o oponente também sumiu, ninguém mais roda o relógio delas. */
export async function acertaSalas(playerId: string) {
  const abertas = await q<{ id: string }>(`SELECT id FROM arcade_rooms WHERE (a_id = $1 OR b_id = $1 OR ${NA_MESA}) AND status = 'active' AND mode = 'casual' AND started_at < now()`, [playerId])
  for (const r of abertas) {
    // uma sala estragada não pode derrubar o painel do jogador
    await tx((c) => closeAbandonedRoom(c, r.id)).catch((e) => console.error('[arcade] sala não acertada', r.id, e))
  }
}

/** Há quanto tempo não se sabe deste lado (0 antes da largada). */
function semNoticia(room: RoomRow, s: Side, now: number) {
  const start = room.started_at?.getTime() ?? now
  return Math.max(0, now - Math.max((s === 'a' ? room.a_seen : room.b_seen)?.getTime() ?? start, start))
}

/** Onde cada um nasce na plataforma (public/v3/telas/bomba-regras.js) e os obstáculos dela. */
const BOMBA_NASCE = { a: { x: -4, y: 3 }, b: { x: 4, y: 3 } }
const BOMBA_POSTES = [{ x: 0, y: 0, r: 1.3 }, ...[0, 1, 2, 3, 4].map((i) => ({ x: Math.cos((i / 5) * 6.283 + 0.3) * 5.6, y: Math.sin((i / 5) * 6.283 + 0.3) * 5.6, r: 1.2 }))]
const ondeEsta = (room: RoomRow, s: Side) => (s === 'a' ? room.a_live : room.b_live) ?? { ...BOMBA_NASCE[s], h: 0, t: 0 }

/** Bomba Quente: quem caiu corre sozinho. Com a bomba, vai atrás do outro e passa ao encostar; sem ela, foge. */
async function pilotoDaBomba(c: PoolClient, room: RoomRow, s: BombState, side: Side, now: number) {
  if (s.phase !== 'play' || now < (s.comeca ?? s.passAt)) return
  const p = ondeEsta(room, side)
  const o = ondeEsta(room, other(side))
  const dt = p.t ? Math.min(0.4, (now - p.t) / 1000) : 0.1
  if (dt < 0.08) return
  let vx = o.x - p.x
  let vy = o.y - p.y
  const d = Math.hypot(vx, vy) || 0.01
  const caca = s.holder === side
  if (!caca) {
    // foge em curva, puxado para o meio perto da beira
    const beira = Math.hypot(p.x, p.y) / 9
    ;[vx, vy] = [-vx / d + (vy / d) * 0.7 - p.x * 0.18 * beira, -vy / d - (vx / d) * 0.7 - p.y * 0.18 * beira]
  }
  const m = Math.hypot(vx, vy) || 1
  const passo = Math.min((caca ? 4.9 : 4.2) * dt, caca ? Math.max(0, d - 0.9) : 9)
  let q = naPlataforma(p.x + (vx / m) * passo, p.y + (vy / m) * passo)
  for (const b of BOMBA_POSTES) {
    const e = Math.hypot(q.x - b.x, q.y - b.y)
    // contorna: sai do poste já de lado, para não ficar empurrando
    if (e < b.r && e > 0) {
      const g = Math.atan2(q.y - b.y, q.x - b.x) + 0.25
      q = naPlataforma(b.x + Math.cos(g) * b.r, b.y + Math.sin(g) * b.r)
    }
  }
  const live = { ...q, h: 0, t: now }
  if (side === 'a') room.a_live = live
  else room.b_live = live
  await guardaPos(c, room.id, side, live)
  if (caca && Math.hypot(o.x - q.x, o.y - q.y) < 1.3 && now >= s.passAt + BOMB_PASS_COOLDOWN_MS + 600 && now < s.explodeAt) {
    passaBomba(s, side, now)
    await saveState(c, room)
  }
}
/** Ninguém salta: o ponto que o aparelho manda só anda, desde a última posição, o que dá para correr no tempo que passou (com folga para a rede). */
function ateOnde(room: RoomRow, side: Side, x: number, y: number, now: number) {
  const p = ondeEsta(room, side)
  const s = room.state as BombState
  const quer = naPlataforma(x, y)
  const d = Math.hypot(quer.x - p.x, quer.y - p.y)
  const desde = p.t || s.comeca || s.passAt
  const pode = 2.5 + (10 * Math.max(0, now - desde)) / 1000
  return d <= pode ? quer : { x: p.x + ((quer.x - p.x) * pode) / d, y: p.y + ((quer.y - p.y) * pode) / d }
}
const guardaPos = (c: PoolClient, id: string, side: Side, live: Record<string, number>) => q(`UPDATE arcade_rooms SET ${side}_live = $2 WHERE id = $1`, [id, live], c)

function passaBomba(s: BombState, side: Side, now: number) {
  s.holder = other(side)
  s.passAt = now
  s.passes[side] += 1
  s.score[side] += 20
  if (s.explodeAt - now < 2000) {
    s.clutch[side] += 1
    s.score[side] += 100
  }
}

async function tick(c: PoolClient, room: RoomRow, now: number) {
  if (room.game_id === 'bluff') return tickMesa(c, room, now)
  if (room.status !== 'active' || !room.started_at) return
  const start = room.started_at.getTime()
  if (now < start) return

  const seenA = room.a_seen.getTime()
  const seenB = room.b_seen?.getTime() ?? start
  if (room.game_id === 'ink-run') {
    const s = room.state as FugaState
    // a corrida decide primeiro: quem sumiu corre sem comando, e a tinta costuma chegar antes do prazo de abandono
    const quem = fugaDecide(s, room.seed, start, now)
    if (quem !== undefined) return finalize(c, room, quem, 'tinta')
    if (now - Math.max(seenA, start) > ABANDON_MS && now - Math.max(seenB, start) > ABANDON_MS) return finalize(c, room, fugaEncerra(s, room.seed), 'tinta')
  }
  if (now - Math.max(seenA, start) > ABANDON_MS) return finalize(c, room, 'b', 'abandono')
  if (now - Math.max(seenB, start) > ABANDON_MS) return finalize(c, room, 'a', 'abandono')
  if (room.game_id === 'ink-run') return
  if (room.game_id === 'chess') {
    const s = room.state as ChessState
    const turn: Side = new Chess(s.fen).turn() === 'w' ? 'a' : 'b'
    if (now - s.turnAt >= s.clock[turn] + CHESS_GRACE_MS) {
      s.clock[turn] = 0
      return finalize(c, room, other(turn), 'tempo')
    }
    return
  }
  const s = room.state as BombState
  for (const x of ['a', 'b'] as Side[]) if (semNoticia(room, x, now) > FORA_MS) await pilotoDaBomba(c, room, s, x, now)
  if (s.phase === 'play' && now >= s.explodeAt) {
    const winner = other(s.holder)
    s.phase = 'boom'
    s.boomAt = now
    s.wins[winner] += 1
    s.score[winner] += 300
    await saveState(c, room)
    return
  }
  if (s.phase === 'boom' && now >= s.boomAt + BOMB_BOOM_MS) {
    if (s.wins.a >= BOMB_POINTS_TO_WIN || s.wins.b >= BOMB_POINTS_TO_WIN) return finalize(c, room, s.wins.a > s.wins.b ? 'a' : 'b', 'rodadas')
    s.round += 1
    s.holder = bombFirst(room.seed, s.round)
    s.phase = 'play'
    s.passAt = now + BOMB_COUNTDOWN_MS
    s.comeca = s.passAt
    s.explodeAt = s.passAt + bombFuse(room.seed, s.round)
    room.a_live = null
    room.b_live = null
    await q('UPDATE arcade_rooms SET state = $2, a_live = NULL, b_live = NULL, updated_at = now() WHERE id = $1', [room.id, room.state], c)
  }
}

/* ---------- ações dos jogos ---------- */

type Action =
  | FugaAct
  /** `seq`: quantos lances o jogador via ao jogar. Mandado de novo, o mesmo lance não conta duas vezes. */
  | { type: 'move'; from: string; to: string; promotion?: string; seq?: number }
  | { type: 'resign' }
  | { type: 'pos'; x: number; y: number; h: number }
  /** `x`, `y`: onde eu estava ao encostar (`em`: quando); a posição guardada pode ser de antes do último passo. */
  | { type: 'tag'; x?: number; y?: number; em?: number }
  /** `seq`: o último lance que o jogador viu. O mesmo pedido mandado de novo não vale para a vez seguinte. */
  | { type: 'bplay'; ids: number[]; seq?: number }
  | { type: 'bcall'; seq?: number }
  | { type: 'bpass'; seq?: number }

function parseAction(raw: unknown): Action {
  const a = (raw ?? {}) as Record<string, unknown>
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN)
  const sq = (v: unknown) => (typeof v === 'string' && /^[a-h][1-8]$/.test(v) ? v : '')
  switch (a.type) {
    case 'fuga':
      return parseFuga(a)
    case 'move':
      return { type: 'move', from: sq(a.from), to: sq(a.to), promotion: typeof a.promotion === 'string' && /^[qrbn]$/.test(a.promotion) ? a.promotion : 'q', seq: Number.isInteger(a.seq) ? (a.seq as number) : undefined }
    case 'resign':
      return { type: 'resign' }
    case 'pos':
      return { type: 'pos', x: num(a.x), y: num(a.y), h: num(a.h) }
    case 'tag':
      return { type: 'tag', x: num(a.x), y: num(a.y), em: num(a.em) }
    case 'bplay':
      return {
        type: 'bplay',
        ids: Array.isArray(a.ids) ? a.ids.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < 52).slice(0, 4) : [],
        seq: Number.isInteger(a.seq) ? (a.seq as number) : undefined,
      }
    case 'bcall':
    case 'bpass':
      return { type: a.type, seq: Number.isInteger(a.seq) ? (a.seq as number) : undefined }
    default:
      throw new ArcadeError('Ação inválida.')
  }
}

async function applyAction(c: PoolClient, room: RoomRow, side: Side, action: Action, now: number) {
  if (room.status !== 'active' || !room.started_at || now < room.started_at.getTime()) return
  if (action.type === 'resign') return finalize(c, room, other(side), 'desistência')

  if (room.game_id === 'ink-run') {
    if (action.type !== 'fuga') return
    const s = room.state as FugaState
    fugaRecebe(s, room.seed, side, action, room.started_at.getTime(), now)
    const quem = fugaDecide(s, room.seed, room.started_at.getTime(), now)
    if (quem !== undefined) return finalize(c, room, quem, 'tinta')
    return saveState(c, room)
  }

  if (room.game_id === 'chess') {
    if (action.type !== 'move' || !action.from || !action.to) return
    const s = room.state as ChessState
    if (action.seq !== undefined && action.seq !== s.moves.length) return
    // Refeito lance por lance: só com a partida inteira o xadrez sabe da posição repetida três vezes.
    const game = new Chess()
    for (const lan of s.moves) game.move({ from: lan.slice(0, 2), to: lan.slice(2, 4), promotion: lan[4] })
    const turn: Side = game.turn() === 'w' ? 'a' : 'b'
    // Quem manda `seq` confere o tabuleiro pela resposta: recusar em silêncio devolve a posição certa.
    if (turn !== side && action.seq !== undefined) return
    if (turn !== side) throw new ArcadeError('Não é a sua vez.')
    const spent = now - s.turnAt
    if (spent >= s.clock[side] + CHESS_GRACE_MS) {
      s.clock[side] = 0
      return finalize(c, room, other(side), 'tempo')
    }
    let mv
    try {
      mv = game.move({ from: action.from, to: action.to, promotion: action.promotion })
    } catch {
      if (action.seq !== undefined) return
      throw new ArcadeError('Lance ilegal.')
    }
    // Relógio de partida: desconta só o tempo gasto neste lance; o do oponente fica como estava.
    s.clock[side] = Math.max(0, s.clock[side] - spent)
    s.turnAt = now
    s.fen = game.fen()
    s.moves.push(mv.lan)
    if (mv.captured) s.captures[side] += PIECE_VALUE[mv.captured] ?? 0
    s.last = { from: mv.from, to: mv.to, captured: mv.captured, by: side }
    if (game.isCheckmate()) return finalize(c, room, side, 'xeque-mate')
    if (game.isGameOver()) return finalize(c, room, null, 'empate')
    return saveState(c, room)
  }

  // o Blefe tem a mesa dele (ageNaMesa)
  if (room.game_id === 'bluff') return

  const s = room.state as BombState
  if (action.type === 'pos') {
    if (!Number.isFinite(action.x) || !Number.isFinite(action.y)) return
    const live = { ...ateOnde(room, side, action.x, action.y, now), h: Number.isFinite(action.h) ? Math.min(6, Math.max(0, action.h)) : 0, t: now }
    if (side === 'a') room.a_live = live
    else room.b_live = live
    await guardaPos(c, room.id, side, live)
    return
  }
  if (action.type === 'tag') {
    if (s.phase !== 'play' || s.holder !== side || now < s.passAt + BOMB_PASS_COOLDOWN_MS || now >= s.explodeAt) return
    // Pedido que ficou preso na rede não passa a bomba depois que os dois já se separaram.
    if (Number.isFinite(action.em) && now - action.em! > 3000) return
    // Tolerância maior que o toque visual (1.1) para absorver a latência do polling.
    const eu = Number.isFinite(action.x) && Number.isFinite(action.y) ? ateOnde(room, side, action.x!, action.y!, now) : ondeEsta(room, side)
    // quem caiu antes de mandar a primeira posição continua onde nasceu: dá para passar a bomba a ele
    const ele = ondeEsta(room, other(side))
    const d = Math.hypot(eu.x - ele.x, eu.y - ele.y)
    if (d > 2.8) return
    passaBomba(s, side, now)
    return saveState(c, room)
  }
}

/* ---------- visão para o cliente ---------- */

/** No Blefe o estado bruto tem a mão adversária, e na Fuga a corrida inteira do outro: só a visão filtrada sai do servidor. */
function estadoPara(room: RoomRow, side: Side): Record<string, unknown> {
  // o Blefe só sai pela visão da mesa (visaoMesa): por aqui, nada
  if (room.game_id === 'bluff') return {}
  if (room.game_id === 'ink-run' && (room.state as { fita?: unknown })?.fita) return fugaView(room.state as FugaState, side, room.devolve) satisfies FugaView
  return room.state
}

function view(room: RoomRow, side: Side, now: number) {
  const opp = other(side)
  const fora = room.status === 'active' ? semNoticia(room, opp, now) : 0
  return {
    id: room.id,
    status: room.status,
    gameId: room.game_id,
    mode: room.mode,
    // No Blefe a seed recria o baralho e mostraria a mão adversária; online o cliente não precisa dela.
    seed: room.game_id === 'bluff' ? 0 : room.seed,
    side,
    me: side === 'a' ? { name: room.a_name, rating: room.a_rating } : { name: room.b_name ?? '', rating: room.b_rating ?? 1000 },
    // o pid abre o perfil público (o mesmo do ranking e do chat)
    opponent: room.b_id ? (opp === 'a' ? { name: room.a_name, rating: room.a_rating, pid: room.a_id } : { name: room.b_name ?? '', rating: room.b_rating ?? 1000, pid: room.b_id }) : null,
    startedAt: room.started_at?.getTime() ?? null,
    serverNow: now,
    state: estadoPara(room, side),
    /** o outro caiu: quanto falta (ms) para a vitória por abandono; null enquanto ele está */
    oppFora: fora > FORA_MS ? Math.max(0, ABANDON_MS - fora) : null,
    oppLive: opp === 'a' ? room.a_live : room.b_live,
    result: room.result
      ? { winner: room.result.winner, reason: room.result.reason, mine: room.result[side], oppScore: room.result[side]?.oppScore ?? 0 }
      : null,
  }
}

export type RoomView = ReturnType<typeof view>

/* ---------- API ---------- */

async function lockQueue(c: PoolClient, gameId: GameId) {
  await q('SELECT pg_advisory_xact_lock(hashtext($1))', [`arcade-queue:${gameId}`], c)
}

async function findOpponentRoom(c: PoolClient, gameId: GameId, playerId: string) {
  const [open] = await q<RoomRow>(
    `SELECT * FROM arcade_rooms WHERE status = 'waiting' AND mode = 'casual' AND game_id = $1 AND a_id <> $2
     AND a_seen > now() - ($3::int * interval '1 millisecond') ORDER BY created_at LIMIT 1 FOR UPDATE`,
    [gameId, playerId, WAIT_FRESH_MS],
    c,
  )
  return open ?? null
}

async function matchWaitingRoom(player: Player, roomId: string, gameId: GameId) {
  return tx(async (c) => {
    await lockQueue(c, gameId)
    const mine = await lockRoom(c, roomId)
    if (mine.status !== 'waiting') return null
    await q('UPDATE arcade_rooms SET a_seen = now() WHERE id = $1', [mine.id], c)
    const open = await findOpponentRoom(c, mine.game_id, player.id)
    if (!open) return null
    await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE id = $1", [mine.id], c)
    return joinRoom(c, open, player, await myRating(c, player.id))
  })
}

export async function queueCasual(player: Player, gameId: GameId) {
  if (GAMES[gameId].status === 'em-breve') throw new ArcadeError('Este jogo ainda não está disponível.')
  return tx(async (c) => {
    await lockQueue(c, gameId)
    const [mine] = await q<RoomRow>(
      `SELECT * FROM arcade_rooms WHERE (a_id = $1 OR b_id = $1 OR ${NA_MESA}) AND NOT ${SAIU_DA_MESA}
       AND status IN ('waiting','active') AND mode = 'casual' ORDER BY created_at DESC LIMIT 1`,
      [player.id],
      c,
    )
    if (mine?.game_id === 'bluff') {
      const volta = await voltaParaMesa(c, mine.id, player, gameId)
      if (volta) return volta
    } else if (mine?.status === 'active' && isGameId(mine.game_id)) {
      // o oponente pode ter sumido e ninguém mais consultar a sala: ela se acerta antes de dizer se a partida continua
      const room = await lockRoom(c, mine.id)
      await tick(c, room, Date.now())
      const side = sideOf(room, player.id)
      const pego = room.game_id === 'ink-run' && (room.state as FugaState).pega[side] > 0
      if (room.status === 'active' && !pego) return view(room, side, Date.now())
    } else if (mine) await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE id = $1", [mine.id], c)
    await q(
      "UPDATE arcade_rooms SET status = 'cancelled' WHERE status = 'waiting' AND mode = 'casual' AND a_seen < now() - interval '2 minutes'",
      [],
      c,
    )

    const rating = await myRating(c, player.id)
    if (gameId === 'bluff') return sentaNaMesa(c, player, rating)
    const open = await findOpponentRoom(c, gameId, player.id)
    if (open) return joinRoom(c, open, player, rating)
    const seed = Math.floor(Math.random() * 2 ** 31)
    const [room] = await q<RoomRow>(
      'INSERT INTO arcade_rooms (game_id, mode, seed, a_id, a_name, a_rating) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [gameId, 'casual', seed, player.id, player.name, rating],
      c,
    )
    return view(room, 'a', Date.now())
  })
}

async function joinRoom(c: PoolClient, room: RoomRow, player: Player, rating: number) {
  const startAt = Date.now() + (LARGADA_MS[room.game_id] ?? COUNTDOWN_MS)
  const state = initialState(room.game_id, room.seed, startAt)
  const [joined] = await q<RoomRow>(
    `UPDATE arcade_rooms SET status = 'active', b_id = $2, b_name = $3, b_rating = $4, b_seen = now(),
     started_at = to_timestamp($5::double precision / 1000), state = $6, updated_at = now() WHERE id = $1 RETURNING *`,
    [room.id, player.id, player.name, rating, startAt, state],
    c,
  )
  return view(joined, 'b', Date.now())
}

export async function joinDuel(player: Player, eventId: string) {
  const data = await getEvent(player, eventId)
  if (data.event.status !== 'LIVE') throw new ArcadeError('A partida ainda não está ao vivo.')
  const duel = data.myDuel
  if (!duel) throw new ArcadeError('Você não está nessa chave.')
  if (duel.winner) throw new ArcadeError('Seu confronto já foi decidido.')
  // o Blefe saiu dos eventos: só continua o confronto que já estava em jogo
  if (data.event.gameId === 'bluff') return duelDeBlefe(player, duel.id)
  return tx(async (c) => {
    const rating = await myRating(c, player.id)
    await q(
      `INSERT INTO arcade_rooms (game_id, mode, duel_id, seed, a_id, a_name, a_rating)
       VALUES ($1,'evento',$2,$3,$4,$5,$6) ON CONFLICT (duel_id) DO NOTHING`,
      [data.event.gameId, duel.id, Math.floor(Math.random() * 2 ** 31), player.id, player.name, rating],
      c,
    )
    const [room] = await q<RoomRow>('SELECT * FROM arcade_rooms WHERE duel_id = $1 FOR UPDATE', [duel.id], c)
    if (room.status === 'finished' || room.status === 'cancelled') throw new ArcadeError('Seu confronto já foi decidido.')
    if (room.a_id === player.id || room.b_id === player.id) {
      await q(`UPDATE arcade_rooms SET ${room.a_id === player.id ? 'a' : 'b'}_seen = now() WHERE id = $1`, [room.id], c)
      return view(room, sideOf(room, player.id), Date.now())
    }
    // quem esperava saiu: a partida não começa sem ele. Quem chegou agora toma o lugar na espera
    if (room.status === 'waiting' && Date.now() - room.a_seen.getTime() > WAIT_FRESH_MS) {
      const [troca] = await q<RoomRow>('UPDATE arcade_rooms SET a_id = $2, a_name = $3, a_rating = $4, a_seen = now(), updated_at = now() WHERE id = $1 RETURNING *', [room.id, player.id, player.name, rating], c)
      return view(troca, 'a', Date.now())
    }
    return joinRoom(c, room, player, rating)
  })
}

/**
 * Trava a sala e marca o jogador como presente num único comando (o UPDATE já segura a linha),
 * em vez de SELECT ... FOR UPDATE seguido de UPDATE: um vaivém a menos com o banco a cada consulta.
 */
async function touchRoom(c: PoolClient, id: string, playerId: string) {
  const [room] = await q<RoomRow>(
    `UPDATE arcade_rooms SET
       a_seen = CASE WHEN a_id = $2 THEN now() ELSE a_seen END,
       b_seen = CASE WHEN b_id = $2 THEN now() ELSE b_seen END
     WHERE id = $1 RETURNING *`,
    [id, playerId],
    c,
  )
  if (!room) throw new ArcadeError('Sala não encontrada.', 404)
  return room
}

export async function pollRoom(player: Player, roomId: string, rawAction?: unknown) {
  const action = rawAction ? parseAction(rawAction) : null
  const out = await tx(async (c) => {
    const room = await touchRoom(c, roomId, player.id)
    if (room.game_id === 'bluff') return { mesa: room.status === 'waiting' ? null : { room, seat: await consultaMesa(c, room, player, action, Date.now()), now: Date.now() } }
    const side = sideOf(room, player.id)
    const now = Date.now()
    if (side === 'a') room.a_seen = new Date(now)
    else room.b_seen = new Date(now)
    await tick(c, room, now)
    if (action) await applyAction(c, room, side, action, now)
    if (action?.type === 'fuga' && action.volta) room.devolve = true
    return { room, side, now }
  })
  if ('mesa' in out) return out.mesa ? comFimDaMesa(player, out.mesa.room, out.mesa.seat, out.mesa.now) : esperaMesa(player, roomId)
  // Só a sala casual ainda à espera do próprio dono procura adversário (as ativas pulam este passo).
  if (out.room.status === 'waiting' && out.room.mode === 'casual' && out.room.a_id === player.id) {
    const matched = await matchWaitingRoom(player, roomId, out.room.game_id)
    if (matched) return { ...matched, finish: null }
  }
  return withFinish(player, out.room, out.side, out.now)
}

/** `soEspera`: cancelar a busca. Se o adversário entrou no mesmo instante, a partida segue em vez de virar derrota. */
export async function leaveRoom(player: Player, roomId: string, soEspera = false) {
  const out = await tx(async (c) => {
    const room = await lockRoom(c, roomId)
    if (room.game_id === 'bluff') return { room, seat: await saiDaMesa(c, room, player, soEspera), now: Date.now(), mesa: true as const }
    const side = sideOf(room, player.id)
    if (room.status === 'waiting') {
      if (room.mode === 'casual') await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE id = $1", [room.id], c)
      // no evento a sala fica (quem esperou vence se ninguém vier), mas marcada como vazia
      else await q('UPDATE arcade_rooms SET a_seen = to_timestamp(0) WHERE id = $1', [room.id], c)
      room.status = room.mode === 'casual' ? 'cancelled' : room.status
    } else if (room.status === 'active' && !soEspera) {
      // na Fuga, quem a tinta já pegou não desiste mais: o resultado sai quando se souber do outro
      if (room.game_id === 'ink-run') await tick(c, room, Date.now())
      const espera = room.game_id === 'ink-run' && (room.state as FugaState).pega[side] > 0
      if (room.status === 'active' && !espera) await finalize(c, room, other(side), 'desistência')
    }
    return { room, side, now: Date.now() }
  })
  if ('mesa' in out) return out.seat ? comFimDaMesa(player, out.room, out.seat, out.now) : foraDaFila(player, out.room, out.now)
  return withFinish(player, out.room, out.side, out.now)
}

async function withFinish(player: Player, room: RoomRow, side: Side, now: number) {
  const v = view(room, side, now)
  if (room.status !== 'finished' || !room.result) return { ...v, finish: null }
  const mine = room.result[side]
  const finish = await finishViewFor(player, {
    awarded: mine.awarded,
    score: mine.score,
    result: mine.result,
    timeGainMin: mine.timeGainMin,
    reward: mine.reward,
  })
  return { ...v, finish }
}

/** O formato das salas de dois. O Blefe responde com `MesaPoll` (mais abaixo), que a tela dele conhece. */
export type RoomPoll = Awaited<ReturnType<typeof withFinish>>

/* ====================================================================================================================
 * Blefe: mesa de três (máximo quatro). Direção do dono em 30/12/2026.
 *
 * A tabela de salas só tem dois jogadores (a_* e b_*). A mesa inteira mora no `state`:
 *   - `state.mesa`: os assentos na ordem da roda (a, b, c, d). Os dois primeiros repetem a_* e b_*; o Javali, quando
 *     senta, é sempre o último e não é conta de ninguém (`id` nulo);
 *   - `state.fila`: só na espera. Quando cada um deu notícia e desde quando há dois e três sentados;
 *   - `state.saiu`: contas que já saíram da mesa (derrota anotada); elas podem entrar noutra fila;
 *   - a presença dos assentos c e d, com a partida em jogo, fica em `a_live` (que o Blefe não usava): `{ c: ms, d: ms }`.
 * O resto do `state` é o do motor (bluff.ts). Nada disso pede mudança no banco.
 * ==================================================================================================================== */

const BLEFE_MIN = 3
const BLEFE_MAX = 4
/** Com três sentados, a mesa espera este tanto por um quarto antes de começar. */
const BLEFE_ESPERA_QUARTO_MS = 8000
/** Com só dois sentados há este tempo, o Javali senta como terceiro e a partida começa. */
const BLEFE_ESPERA_JAVALI_MS = 20_000
/** Quem está sem dar notícia há mais que isto sai da mesa depois que o servidor joga a vez dele. Menos que isto é soluço de rede. */
const BLEFE_QUEDA_MS = 12_000
/** Quanto o Javali demora para jogar (ms depois de a vez começar), entre o mínimo e o mínimo + a folga. */
const JAVALI_PAUSA_MS = 2200
const JAVALI_FOLGA_MS = 2600
const JAVALI_NOME = 'Javali'

type MesaSeat = { id: string | null; name: string; rating: number; bot?: boolean }
type Fila = { t2: number | null; t3: number | null; seen: Record<string, number> }
type MesaState = BluffState & { mesa: MesaSeat[]; fila?: Fila; saiu?: string[] }
type MesaResult = Partial<Record<Seat, RoomSideResult>> & { winner: Seat | null; reason: string; places?: Seat[] }

/** Em SQL: a conta $1 está sentada nesta mesa de Blefe (qualquer assento). */
const NA_MESA = "(game_id = 'bluff' AND state->'mesa' @> jsonb_build_array(jsonb_build_object('id', $1::text)))"
/** Em SQL: a conta $1 já saiu desta mesa (a partida dos outros continua, mas não é mais a dela). */
const SAIU_DA_MESA = "(game_id = 'bluff' AND coalesce(state->'saiu', '[]'::jsonb) @> to_jsonb($1::text))"

const estadoDaMesa = (room: RoomRow) => room.state as unknown as MesaState
const resultadoDaMesa = (room: RoomRow) => room.result as unknown as MesaResult | null

/** Os assentos. Sala de antes das mesas (só a_* e b_*) ganha a lista na primeira vez em que é tocada. */
function mesaDe(room: RoomRow): MesaSeat[] {
  const st = estadoDaMesa(room)
  if (!Array.isArray(st.mesa)) {
    st.mesa = [{ id: room.a_id, name: room.a_name, rating: room.a_rating }]
    if (room.b_id) st.mesa.push({ id: room.b_id, name: room.b_name ?? '', rating: room.b_rating ?? 1000 })
  }
  return st.mesa
}

function filaDe(room: RoomRow): Fila {
  const st = estadoDaMesa(room)
  if (!st.fila) st.fila = { t2: null, t3: null, seen: { [room.a_id]: room.a_seen.getTime() } }
  return st.fila
}

function assentoDe(room: RoomRow, playerId: string): Seat | null {
  const i = mesaDe(room).findIndex((m) => m.id === playerId)
  return i < 0 ? null : SEATS[i]
}

/** A visão é sempre a do assento de quem pede: sem assento, não há visão. */
function meuAssento(room: RoomRow, playerId: string): Seat {
  const seat = assentoDe(room, playerId)
  if (!seat) throw new ArcadeError('Você não está nesta sala.', 403)
  return seat
}

const ehMaquina = (room: RoomRow, x: Seat) => !!mesaDe(room)[SEATS.indexOf(x)]?.bot

/** Há quanto tempo não se sabe deste assento (0 antes da largada e para o Javali). */
function semNoticiaNaMesa(room: RoomRow, x: Seat, now: number) {
  if (ehMaquina(room, x)) return 0
  const start = room.started_at?.getTime() ?? now
  const visto = x === 'a' ? room.a_seen.getTime() : x === 'b' ? (room.b_seen?.getTime() ?? start) : (room.a_live?.[x] ?? start)
  return Math.max(0, now - Math.max(visto, start))
}

/* ---------- a fila ---------- */

/** Tira quem sumiu da espera, conta os relógios da fila e começa a partida quando é hora. Sempre grava a sala. */
async function andaFila(c: PoolClient, room: RoomRow, now: number) {
  const st = estadoDaMesa(room)
  const fila = filaDe(room)
  st.mesa = mesaDe(room).filter((m) => m.id && now - (fila.seen[m.id] ?? 0) <= WAIT_FRESH_MS)
  const n = st.mesa.length
  if (!n) {
    room.status = 'cancelled'
    return void (await q("UPDATE arcade_rooms SET status = 'cancelled', state = $2, updated_at = now() WHERE id = $1", [room.id, room.state], c))
  }
  fila.seen = Object.fromEntries(st.mesa.map((m) => [m.id as string, fila.seen[m.id as string]]))
  fila.t2 = n >= 2 ? (fila.t2 ?? now) : null
  fila.t3 = n >= BLEFE_MIN ? (fila.t3 ?? now) : null
  const cheia = n >= BLEFE_MAX || (n === BLEFE_MIN && now - (fila.t3 ?? now) >= BLEFE_ESPERA_QUARTO_MS)
  if (cheia || (n === 2 && now - (fila.t2 ?? now) >= BLEFE_ESPERA_JAVALI_MS)) return comecaMesa(c, room, now)
  // o primeiro da roda é o dono da sala nas colunas; a_seen dá a idade da sala para a limpeza das esperas esquecidas
  const dono = st.mesa[0]
  const [salva] = await q<RoomRow>('UPDATE arcade_rooms SET state = $2, a_id = $3, a_name = $4, a_rating = $5, a_seen = now(), updated_at = now() WHERE id = $1 RETURNING *', [room.id, room.state, dono.id, dono.name, dono.rating], c)
  Object.assign(room, salva)
}

async function comecaMesa(c: PoolClient, room: RoomRow, now: number) {
  const mesa = [...mesaDe(room)]
  // dois não fazem uma mesa: o Javali completa
  if (mesa.length < BLEFE_MIN) mesa.push({ id: null, name: JAVALI_NOME, rating: 1000, bot: true })
  const startAt = now + (LARGADA_MS.bluff ?? COUNTDOWN_MS)
  const state: MesaState = { ...bluffNew(room.seed, startAt, mesa.length), mesa, saiu: [] }
  const [a, b] = mesa
  const [ativa] = await q<RoomRow>(
    `UPDATE arcade_rooms SET status = 'active', a_id = $2, a_name = $3, a_rating = $4, a_seen = now(), b_id = $5, b_name = $6, b_rating = $7, b_seen = now(),
       a_live = $8, b_live = NULL, started_at = to_timestamp($9::double precision / 1000), state = $10, result = NULL, updated_at = now() WHERE id = $1 RETURNING *`,
    [room.id, a.id, a.name, a.rating, b.id, b.name, b.rating, { c: now, d: now }, startAt, state],
    c,
  )
  Object.assign(room, ativa)
}

/** Senta na primeira mesa aberta; sem nenhuma, abre uma. Com quatro a partida começa na hora. */
async function sentaNaMesa(c: PoolClient, player: Player, rating: number, menos?: string) {
  const now = Date.now()
  const [aberta] = await q<RoomRow>(
    `SELECT * FROM arcade_rooms WHERE status = 'waiting' AND mode = 'casual' AND game_id = 'bluff' AND id::text <> $2
     AND a_seen > now() - ($1::int * interval '1 millisecond') ORDER BY created_at LIMIT 1 FOR UPDATE`,
    [WAIT_FRESH_MS, menos ?? ''],
    c,
  )
  if (aberta) {
    if (!assentoDe(aberta, player.id)) mesaDe(aberta).push({ id: player.id, name: player.name, rating })
    filaDe(aberta).seen[player.id] = now
    await andaFila(c, aberta, now)
    return comoSala(visaoMesa(aberta, meuAssento(aberta, player.id), now))
  }
  if (menos) return null
  const state = { mesa: [{ id: player.id, name: player.name, rating }], fila: { t2: null, t3: null, seen: { [player.id]: now } } }
  const [room] = await q<RoomRow>(
    'INSERT INTO arcade_rooms (game_id, mode, seed, a_id, a_name, a_rating, state) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    ['bluff', 'casual', Math.floor(Math.random() * 2 ** 31), player.id, player.name, rating, state],
    c,
  )
  return comoSala(visaoMesa(room, 'a', now))
}

/** "Jogar" de quem já está numa mesa: volta para ela. Se pediu outro jogo estando na espera do Blefe, deixa a espera. */
async function voltaParaMesa(c: PoolClient, roomId: string, player: Player, pedido: GameId) {
  const room = await lockRoom(c, roomId)
  const now = Date.now()
  const seat = assentoDe(room, player.id)
  if (!seat) return null
  if (room.status === 'active') {
    await tickMesa(c, room, now)
    return room.status === 'active' && !resultadoDaMesa(room)?.[seat] ? comoSala(visaoMesa(room, seat, now)) : null
  }
  if (room.status !== 'waiting') return null
  if (pedido !== 'bluff') {
    await saiDaFila(c, room, player.id, now)
    return null
  }
  filaDe(room).seen[player.id] = now
  await andaFila(c, room, now)
  return comoSala(visaoMesa(room, meuAssento(room, player.id), now))
}

async function saiDaFila(c: PoolClient, room: RoomRow, playerId: string, now: number) {
  estadoDaMesa(room).mesa = mesaDe(room).filter((m) => m.id !== playerId)
  await andaFila(c, room, now)
}

/** Consulta de quem espera: dá notícia, junta mesas que ficaram separadas e começa a partida quando é hora. */
async function esperaMesa(player: Player, roomId: string): Promise<RoomPoll> {
  const out = await tx(async (c) => {
    // a fila antes da sala, na mesma ordem de queueCasual
    await lockQueue(c, 'bluff')
    const room = await lockRoom(c, roomId)
    const now = Date.now()
    const seat = assentoDe(room, player.id)
    if (room.status !== 'waiting') {
      if (!seat) throw new ArcadeError('Você não está nesta sala.', 403)
      return { room, seat, now }
    }
    // quem ficou um tempo sem dar notícia perdeu o lugar: senta de novo se a mesa ainda espera
    if (!seat) mesaDe(room).push({ id: player.id, name: player.name, rating: await myRating(c, player.id) })
    filaDe(room).seen[player.id] = now
    if (mesaDe(room).length === 1) {
      // sozinho numa mesa enquanto há outra aberta: vai para ela
      const outra = await sentaNaMesa(c, player, mesaDe(room)[0].rating, room.id)
      if (outra) {
        await q("UPDATE arcade_rooms SET status = 'cancelled', updated_at = now() WHERE id = $1", [room.id], c)
        return { pronta: outra }
      }
    }
    await andaFila(c, room, now)
    return { room, seat: meuAssento(room, player.id), now }
  })
  if ('pronta' in out) return { ...out.pronta, finish: null } as RoomPoll
  return comFimDaMesa(player, out.room, out.seat, out.now)
}

/* ---------- a partida ---------- */

/** A conta e a gravação de quem já tem o lugar decidido; com a partida decidida, fecha a sala. Sempre grava o estado. */
async function acertaMesa(c: PoolClient, room: RoomRow) {
  const s = estadoDaMesa(room)
  const mesa = mesaDe(room)
  if (!room.started_at) return
  const res: MesaResult = resultadoDaMesa(room) ?? { winner: null, reason: '' }
  const fim = s.winner !== null
  const lugares = bluffPlaces(s)
  const cap = (n: number) => Math.max(0, Math.min(GAMES.bluff.maxScore, Math.round(n)))
  const pontos = (x: Seat) => cap(bluffScore(s, x).score)
  const dono = (x: Seat) => mesa[SEATS.indexOf(x)]
  const anota = async (x: Seat, result: 'win' | 'loss' | 'draw') => {
    const eu = dono(x)
    if (!eu?.id || res[x]) return
    // o adversário que fica no histórico: o mais bem colocado dos outros
    const outro = lugares.find((y) => y !== x) ?? x
    const r = await recordMatchResult(c, {
      playerId: eu.id,
      gameId: 'bluff',
      mode: room.mode,
      duelId: room.duel_id,
      opponentName: dono(outro)?.name ?? JAVALI_NOME,
      opponentRating: dono(outro)?.rating ?? 1000,
      seed: room.seed,
      startedAt: room.started_at as Date,
      result,
      score: pontos(x),
      stats: bluffScore(s, x).stats,
    })
    res[x] = { ...r, oppScore: pontos(outro), stats: bluffScore(s, x).stats }
  }
  // só o último de pé vence; o segundo recebe o que era o empate, se perdeu as balas jogando (não desistiu nem caiu) e a
  // mesa tinha pelo menos três; os demais, derrota. Quem sai com a partida ainda em jogo já sabe que não é o segundo.
  const premio = (x: Seat): 'win' | 'loss' | 'draw' => {
    if (!fim) return 'loss'
    if (lugares[0] === x) return 'win'
    const porque = s.out?.find((o) => o.side === x)?.why
    return lugares[1] === x && mesa.length >= BLEFE_MIN && (!porque || porque === 'balas') ? 'draw' : 'loss'
  }
  for (const o of s.out ?? []) await anota(o.side, premio(o.side))
  if (fim) {
    for (const x of bluffAlive(s)) await anota(x, premio(x))
    if (room.duel_id && s.winner) await settleDuel(c, room.duel_id, dono(s.winner)?.name ?? '')
    res.winner = s.winner
    res.places = lugares
    res.reason = s.ev?.t === 'pass' ? 'blefe aceito' : s.ev?.t === 'call' ? 'mão vazia' : 'último de pé'
    room.status = 'finished'
  }
  s.saiu = (s.out ?? []).map((o) => dono(o.side)?.id).filter((id): id is string => !!id)
  room.result = res as unknown as RoomRow['result']
  await q('UPDATE arcade_rooms SET status = $2, state = $3, result = $4, updated_at = now() WHERE id = $1', [room.id, room.status, room.state, room.result], c)
}

/**
 * O relógio da mesa: tira quem abandonou, joga pelo Javali e por quem deixou o tempo acabar. Quem caiu tem a vez jogada
 * logo (os outros não esperam os 25 s) e, se continua sem dar notícia, sai da mesa; a partida dos outros segue.
 */
async function tickMesa(c: PoolClient, room: RoomRow, now: number) {
  if (room.status !== 'active' || !room.started_at) return
  if (now < room.started_at.getTime()) return
  const s = estadoDaMesa(room)
  mesaDe(room)
  if (!s.hands) return
  let mexeu = false
  for (let i = 0; i < 12 && s.winner === null; i++) {
    const sumiu = bluffAlive(s).find((x) => semNoticiaNaMesa(room, x, now) > ABANDON_MS)
    if (sumiu) {
      bluffLeave(s, sumiu, 'queda', now)
      mexeu = true
      continue
    }
    const vez = s.turn
    if (ehMaquina(room, vez)) {
      const r = rng(room.seed + s.seq * 7919 + 17)
      const em = Math.max(s.turnAt, s.holdUntil) + JAVALI_PAUSA_MS + Math.round(r() * JAVALI_FOLGA_MS)
      if (now >= em && bluffBot(s, vez, now, r)) {
        mexeu = true
        continue
      }
      // se por algum motivo ele não jogar, o tempo da vez joga por ele como por qualquer um
      if (!bluffTimeout(s, now)) break
      mexeu = true
      continue
    }
    const fora = semNoticiaNaMesa(room, vez, now)
    if (!bluffTimeout(s, now, fora > FORA_MS ? BLEFE_FORA_MS : undefined)) break
    mexeu = true
    if (s.winner !== null || bluffIsOut(s, vez)) continue
    if (fora > BLEFE_QUEDA_MS) bluffLeave(s, vez, 'queda', now)
    else if (fora <= FORA_MS && (s.idle?.[vez] ?? 0) >= BLUFF_IDLE_OUT) bluffLeave(s, vez, 'tempo', now)
  }
  if (mexeu) await acertaMesa(c, room)
}

async function ageNaMesa(c: PoolClient, room: RoomRow, seat: Seat, action: Action, now: number) {
  if (room.status !== 'active' || !room.started_at || now < room.started_at.getTime()) return
  const s = estadoDaMesa(room)
  if (!s.hands || s.winner !== null || bluffIsOut(s, seat)) return
  if (action.type === 'resign') {
    if (bluffLeave(s, seat, 'desistência', now)) await acertaMesa(c, room)
    return
  }
  if (action.type !== 'bplay' && action.type !== 'bcall' && action.type !== 'bpass') return
  if (action.seq !== undefined && action.seq !== s.seq) return
  const ok = action.type === 'bplay' ? bluffPlay(s, seat, action.ids, now) : action.type === 'bcall' ? bluffCall(s, seat, now) : bluffPass(s, seat, now)
  if (ok) await acertaMesa(c, room)
}

/** Consulta de quem está na mesa (dentro da transação que já marcou a_seen ou b_seen). Devolve o assento. */
async function consultaMesa(c: PoolClient, room: RoomRow, player: Player, action: Action | null, now: number): Promise<Seat> {
  const seat = assentoDe(room, player.id)
  if (!seat) throw new ArcadeError('Você não está nesta sala.', 403)
  if (room.status !== 'active') return seat
  if (seat === 'a') room.a_seen = new Date(now)
  else if (seat === 'b') room.b_seen = new Date(now)
  else {
    room.a_live = { ...room.a_live, [seat]: now }
    await q("UPDATE arcade_rooms SET a_live = coalesce(a_live, '{}'::jsonb) || jsonb_build_object($2::text, $3::bigint) WHERE id = $1", [room.id, seat, now], c)
  }
  await tickMesa(c, room, now)
  if (action) await ageNaMesa(c, room, seat, action, now)
  return seat
}

/** Sair: na espera, deixa a fila; em jogo, desiste (e só ele sai: a partida dos outros continua). */
async function saiDaMesa(c: PoolClient, room: RoomRow, player: Player, soEspera: boolean): Promise<Seat | null> {
  const seat = meuAssento(room, player.id)
  const now = Date.now()
  if (room.status === 'waiting') {
    // a sala segue aberta para os outros (ou até começa sem ele): quem saiu não recebe mais a visão dela
    await saiDaFila(c, room, player.id, now)
    return null
  } else if (room.status === 'active' && !soEspera) {
    await tickMesa(c, room, now)
    // vale também durante a contagem da largada, como nas salas de dois
    const s = estadoDaMesa(room)
    if (room.status === 'active' && s.hands && bluffLeave(s, seat, 'desistência', now)) await acertaMesa(c, room)
  }
  return seat
}

/** Confronto de evento de Blefe criado antes de o jogo sair dos eventos: quem já estava jogando termina; ninguém começa. */
async function duelDeBlefe(player: Player, duelId: string): Promise<RoomPoll> {
  const out = await tx(async (c) => {
    const [room] = await q<RoomRow>("SELECT * FROM arcade_rooms WHERE duel_id = $1 AND status = 'active' FOR UPDATE", [duelId], c)
    const seat = room ? assentoDe(room, player.id) : null
    if (!room || !seat) throw new ArcadeError('O Blefe saiu dos eventos. Jogue na partida livre.')
    const now = Date.now()
    await q(`UPDATE arcade_rooms SET ${seat === 'a' ? 'a' : 'b'}_seen = now() WHERE id = $1`, [room.id], c)
    if (seat === 'a') room.a_seen = new Date(now)
    else room.b_seen = new Date(now)
    return { room, seat, now }
  })
  return comFimDaMesa(player, out.room, out.seat, out.now)
}

/* ---------- o que a tela recebe ---------- */

/**
 * A visão de um assento. Dos outros: nome do personagem (a rota troca a conta por ele), contagem de cartas e balas.
 * Nunca a mão de ninguém, as cartas da pilha nem a semente (ela refaz o baralho).
 */
function visaoMesa(room: RoomRow, seat: Seat, now: number) {
  const mesa = mesaDe(room)
  const st = estadoDaMesa(room)
  const emJogo = !!st.hands
  const res = resultadoDaMesa(room)
  const eu = mesa[SEATS.indexOf(seat)]
  const outro = mesa.find((m, i) => SEATS[i] !== seat && m)
  const fila = room.status === 'waiting' ? filaDe(room) : null
  const n = mesa.length
  const jogo: BluffView | Record<string, never> = emJogo ? bluffView(st, seat) : {}
  return {
    id: room.id,
    status: room.status,
    gameId: room.game_id,
    mode: room.mode,
    seed: 0,
    side: seat,
    me: { name: eu?.name ?? '', rating: eu?.rating ?? 1000 },
    /** O primeiro dos outros, no formato das salas de dois (a ponte da tela antiga lê `opponent.name`). Use `seats`. */
    opponent: outro && room.status !== 'waiting' ? (outro.bot ? { name: JAVALI_NOME, rating: outro.rating, pid: null } : { name: outro.name, rating: outro.rating, pid: outro.id }) : null,
    /** A roda, na ordem da vez. `name` é o do personagem; a máquina vem sem nome e com `npc`. */
    seats: mesa.map((m, i) => {
      const x = SEATS[i]
      const sem = room.status === 'active' && x !== seat && emJogo && !bluffIsOut(st, x) ? semNoticiaNaMesa(room, x, now) : 0
      return {
        side: x,
        eu: x === seat,
        name: m.bot ? null : m.name,
        npc: m.bot ? 'javali' : null,
        pid: m.bot ? null : m.id,
        rating: m.rating,
        bot: !!m.bot,
        /** caiu: quanto falta (ms) para sair da mesa por abandono; null enquanto está */
        fora: sem > FORA_MS ? Math.max(0, ABANDON_MS - sem) : null,
      }
    }),
    /** Só na espera. */
    fila: fila
      ? {
          n,
          min: BLEFE_MIN,
          max: BLEFE_MAX,
          /** com três: quando a mesa fecha sem o quarto */
          comecaEm: n >= BLEFE_MIN && fila.t3 !== null ? fila.t3 + BLEFE_ESPERA_QUARTO_MS : null,
          /** com dois: quando o Javali senta */
          javaliEm: n === 2 && fila.t2 !== null ? fila.t2 + BLEFE_ESPERA_JAVALI_MS : null,
        }
      : null,
    startedAt: room.started_at?.getTime() ?? null,
    serverNow: now,
    state: jogo,
    oppFora: null,
    oppLive: null,
    /** O meu assento já saiu da mesa (a sala pode continuar `active` para os outros). */
    saiu: emJogo && bluffIsOut(st, seat),
    /** Assim que o meu lugar está decidido, mesmo com a mesa ainda em jogo. `places` só no fim. */
    result: res?.[seat]
      ? {
          winner: res.winner,
          reason: res.reason,
          mine: res[seat] as RoomSideResult,
          oppScore: res[seat]?.oppScore ?? 0,
          places: res.places
            ? res.places.map((x, i) => ({
                side: x,
                place: i + 1,
                result: mesa[SEATS.indexOf(x)]?.bot ? (i === 0 ? 'win' : 'loss') : (res[x]?.result ?? 'loss'),
                score: mesa[SEATS.indexOf(x)]?.bot ? Math.min(GAMES.bluff.maxScore, bluffScore(st, x).score) : (res[x]?.score ?? 0),
              }))
            : null,
        }
      : null,
  }
}

export type MesaView = ReturnType<typeof visaoMesa>
export type MesaPoll = MesaView & { finish: Awaited<ReturnType<typeof finishViewFor>> | null }

/** Resposta de quem deixou a espera: para ele a sala acabou, mesmo que continue aberta para os outros. */
function foraDaFila(player: Player, room: RoomRow, now: number): RoomPoll {
  const v = { id: room.id, status: 'cancelled', gameId: room.game_id, mode: room.mode, seed: 0, side: 'a', me: { name: player.name, rating: 1000 }, opponent: null, seats: [], fila: null, startedAt: null, serverNow: now, state: {}, oppFora: null, oppLive: null, saiu: false, result: null, finish: null }
  return v as unknown as RoomPoll
}

/** A API responde as salas de dois e as mesas pelo mesmo caminho; os tipos das telas antigas seguem os das salas de dois. */
const comoSala = (v: MesaView) => v as unknown as RoomView

async function comFimDaMesa(player: Player, room: RoomRow, seat: Seat, now: number): Promise<RoomPoll> {
  const v = visaoMesa(room, seat, now)
  const mine = resultadoDaMesa(room)?.[seat]
  const finish = mine ? await finishViewFor(player, { awarded: mine.awarded, score: mine.score, result: mine.result, timeGainMin: mine.timeGainMin, reward: mine.reward }) : null
  const poll: MesaPoll = { ...v, finish }
  return poll as unknown as RoomPoll
}
