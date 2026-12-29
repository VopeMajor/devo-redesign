import { Chess } from 'chess.js'
import type { PoolClient } from 'pg'
import { type FugaAct, type FugaState, type FugaView, fugaDecide, fugaEncerra, fugaNew, fugaRecebe, fugaScore, fugaView, parseFuga } from './fuga'
import { type GameId, GAMES, isGameId, rng, type Side } from './games'
import { type BluffState, bluffCall, bluffNew, bluffPass, bluffPlay, bluffScore, bluffTimeout, bluffView } from './bluff'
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
  if (room.game_id === 'bluff') {
    const s = room.state as unknown as BluffState
    const pack = (x: Side) => {
      const r = bluffScore(s, x)
      return { score: cap(r.score), stats: r.stats }
    }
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
  const abertas = await q<{ id: string }>("SELECT id FROM arcade_rooms WHERE (a_id = $1 OR b_id = $1) AND status = 'active' AND mode = 'casual' AND started_at < now()", [playerId])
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
  if (room.game_id === 'bluff') {
    const s = room.state as unknown as BluffState
    if (!bluffTimeout(s, now, semNoticia(room, s.turn, now) > FORA_MS ? BLEFE_FORA_MS : undefined)) return
    if (s.winner) return finalize(c, room, s.winner, 'tempo')
    return saveState(c, room)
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

  if (room.game_id === 'bluff') {
    if (action.type !== 'bplay' && action.type !== 'bcall' && action.type !== 'bpass') return
    const s = room.state as unknown as BluffState
    if (action.seq !== undefined && action.seq !== s.seq) return
    const ok =
      action.type === 'bplay' ? bluffPlay(s, side, action.ids, now) : action.type === 'bcall' ? bluffCall(s, side, now) : bluffPass(s, side, now)
    if (!ok) return
    if (s.winner) return finalize(c, room, s.winner, action.type === 'bcall' ? 'mão vazia' : 'blefe aceito')
    return saveState(c, room)
  }

  const s = room.state as BombState
  if (action.type === 'pos') {
    if (!Number.isFinite(action.x) || !Number.isFinite(action.y)) return
    const live = { ...naPlataforma(action.x, action.y), h: Number.isFinite(action.h) ? Math.min(6, Math.max(0, action.h)) : 0, t: now }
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
    const eu = Number.isFinite(action.x) && Number.isFinite(action.y) ? naPlataforma(action.x!, action.y!) : ondeEsta(room, side)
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
  if (room.game_id === 'bluff' && (room.state as { hands?: unknown })?.hands) return bluffView(room.state as unknown as BluffState, side) as unknown as Record<string, unknown>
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
      "SELECT * FROM arcade_rooms WHERE (a_id = $1 OR b_id = $1) AND status IN ('waiting','active') AND mode = 'casual' ORDER BY created_at DESC LIMIT 1",
      [player.id],
      c,
    )
    if (mine?.status === 'active' && isGameId(mine.game_id)) {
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
    const side = sideOf(room, player.id)
    const now = Date.now()
    if (side === 'a') room.a_seen = new Date(now)
    else room.b_seen = new Date(now)
    await tick(c, room, now)
    if (action) await applyAction(c, room, side, action, now)
    if (action?.type === 'fuga' && action.volta) room.devolve = true
    return { room, side, now }
  })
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

export type RoomPoll = Awaited<ReturnType<typeof pollRoom>>
