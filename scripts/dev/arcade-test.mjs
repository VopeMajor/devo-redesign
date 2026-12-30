// Teste de servidor da Sala de Jogos (arcade). Roda no CI depois das capturas, contra o Postgres do workflow e o
// servidor em http://localhost:3000 → arcade-test.log.
// Uso local: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/arcade-test.mjs
// Cobre: inscrição em evento (sem 500; duas ao mesmo tempo entram; lista cheia recusa), partida casual curta não rende
// Tempo nem pontos, partida casual longa rende +3 min e pontos, Blefe sem seed e sem a mão adversária, Fuga da
// Tinta refeita no servidor (quem a tinta pega perde; a corrida do outro nunca sai), aposta em confronto decidido recusada e aposta cobrada uma
// vez, fechamento do evento termina a sala abandonada (45 s) e acerta o confronto e as apostas uma vez, melhor placar
// da semana ignora o treino.
// O servidor não tranca a API da Sala de Jogos: o que a revela é `arcadeUnlocked` no save (lib/devo/progresso-server.ts),
// e o save das contas de teste já vem com ele.
import pg from 'pg'
import { semeia } from './semeia-save.mjs'

const BASE = process.env.DEVO_URL ?? 'http://localhost:3000'
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })

let passed = 0
const failures = []
async function test(name, fn) {
  try {
    await fn()
    passed++
    console.log(`ok   ${name}`)
  } catch (err) {
    failures.push(name)
    console.log(`FAIL ${name}\n     ${err?.stack ?? err}`)
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}
const q = async (text, params) => (await db.query(text, params)).rows
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))

/* ------------------------------------------------------------- HTTP com cookies (mesmo do salao-test) */
const internalEmail = (name) => `u${Buffer.from(name.toLowerCase(), 'utf8').toString('hex')}@jogador.devo`
class Session {
  constructor(name) {
    this.name = name
    this.cookies = new Map()
  }
  store(res) {
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const [pair] = c.split(';')
      const i = pair.indexOf('=')
      this.cookies.set(pair.slice(0, i).trim(), pair.slice(i + 1))
    }
  }
  headers(extra = {}) {
    return { 'content-type': 'application/json', origin: BASE, cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '), ...extra }
  }
  async req(method, path, body, extra) {
    const res = await fetch(BASE + path, { method, headers: this.headers(extra), body: body === undefined ? undefined : JSON.stringify(body) })
    this.store(res)
    const text = await res.text()
    let json = null
    try {
      json = JSON.parse(text)
    } catch {}
    return { status: res.status, json, text }
  }
  get(path) {
    return this.req('GET', path)
  }
  post(path, body) {
    return this.req('POST', path, body)
  }
  arcade(action, extra = {}) {
    return this.post('/api/arcade', { action, ...extra })
  }
  view(name) {
    return this.get(`/api/arcade?view=${name}`)
  }
}
async function signUp(name, invite) {
  const s = new Session(name)
  let r
  for (let attempt = 0; attempt < 8; attempt++) {
    r = await s.req(
      'POST',
      '/api/auth/sign-up/email',
      { email: internalEmail(name), password: 'senha-teste-123', name, username: name, displayUsername: name },
      { 'x-devo-invite': invite, 'x-devo-character': encodeURIComponent(name) },
    )
    if (r.status !== 429) break
    await sleep(11_000)
  }
  if (r.status !== 200) throw new Error(`cadastro de ${name} falhou: ${r.status} ${r.text.slice(0, 200)}`)
  const [p] = await q('SELECT id, name FROM players WHERE lower(name) = lower($1)', [name])
  s.id = p.id
  s.name = p.name
  return s
}

/* ------------------------------------------------------------- Fuga da Tinta: as mesmas regras do aparelho e do servidor */
await import('../../public/v3/telas/fuga-regras.js')
const FUGA = globalThis.fugaRegras
/** Uma corrida bem jogada até o passo `ate` (sem truques): troca de trilha, pula e desliza na hora certa. Com `frascos`, vai atrás deles e para no passo em que usa Borrão ou Casca. */
function corrida(semente, lado, ate, frascos = false) {
  const fita = []
  let truque = null
  const J = FUGA.jogo({ semente, eu: lado, robo: false, rede: true, so: lado, emite: (n, d) => n === 'truque' && (truque = d.q) })
  const p = J.P[lado]
  const faz = (c) => (fita.push([J.n, c]), FUGA.CMD[c](J, lado))
  while (J.n < ate && !p.pega) {
    if (J.fase === 'corre') {
      const x = J.xDe(p)
      const vem = J.OB.filter((o) => o.x > x && o.x - x < 14).sort((m, n) => m.x - n.x)
      const fila = vem.filter((o) => o.x - vem[0].x < 1)
      const em = (t) => fila.find((o) => o.tr === t)
      const falta = fila.length ? (fila[0].x - x) / J.v : 9
      if (em(p.tr)?.tipo === 'm' && falta < 0.55 && Math.abs(p.px - p.tr) < 0.1) faz([1, -1].find((d) => Math.abs(p.tr + d) < 2 && em(p.tr + d)?.tipo !== 'm') === 1 ? 'r' : 'l')
      const fr = frascos && J.FR.filter((f) => !f.q[lado] && f.x > x + 2 && f.x - x < 12).sort((m, n) => m.x - n.x)[0]
      if (fr && fr.tr !== p.tr && Math.abs(p.px - p.tr) < 0.1 && falta > 0.7) {
        const d = Math.sign(fr.tr - p.tr)
        if (!J.OB.some((o) => o.tipo === 'm' && o.tr === p.tr + d && o.x > x - 1 && o.x - x < 6)) faz(d > 0 ? 'r' : 'l')
      }
      if (frascos && p.truque) {
        faz('t')
        if (truque === 'borrao' || truque === 'casca') return { fita, n: J.n, p, pega: p.pega, truque }
      }
      const o = em(p.tr)
      if (o && o.tipo !== 'm' && !o.feito && falta < (o.alto ? 0.16 : 0.3)) {
        o.feito = true
        if (o.alto) (faz('d'), faz('s'))
        else faz('p')
      }
    }
    J.passo(FUGA.PASSO)
  }
  return { fita, n: J.n, p, pega: p.pega, truque }
}

/* ------------------------------------------------------------- utilidades de banco */
const MIN = 60_000
const sfx = Date.now().toString(36)
const SFX = sfx.toUpperCase()
const now = Date.now()
const timer = async (id) => Number((await q("SELECT (data->>'timerEndsAt')::bigint AS t FROM player_saves WHERE player_id = $1", [id]))[0]?.t ?? 0)
const pendente = async (id) => Number((await q('SELECT time_pending_ms AS v FROM arcade_profiles WHERE player_id = $1', [id]))[0]?.v ?? 0)
/** Tempo total do jogador: o que já está no save + o que está no livro-caixa da Sala de Jogos esperando entrega. */
const tempoTotal = async (id) => (await timer(id)) + (await pendente(id))
const sala = async (id) => (await q('SELECT * FROM arcade_rooms WHERE id = $1', [id]))[0]
const save = (horas = 50) => ({
  v: 1,
  welcomed: true,
  timerEndsAt: now + horas * 3600_000,
  inventory: [],
  notifications: [],
  threads: [],
  tradesCompleted: 0,
  arcadeUnlocked: true,
})

/** Evento criado direto no banco; os tempos são em segundos a partir de agora (negativo = passado). */
async function criarEvento({ game = 'ink-run', opens, closes, starts, ends, max = 8, locked = false, reward = { score: 50 } }) {
  const [e] = await q(
    `INSERT INTO arcade_events (game_id, label, registration_opens_at, registration_closes_at, starts_at, ends_at, max_players, reward, locked_at)
     VALUES ($1, $2, now() + ($3::int * interval '1 second'), now() + ($4::int * interval '1 second'),
             now() + ($5::int * interval '1 second'), now() + ($6::int * interval '1 second'), $7, $8::jsonb, CASE WHEN $9::boolean THEN now() END)
     RETURNING id`,
    [game, `arcade-test ${sfx}`, opens, closes, starts, ends, max, JSON.stringify(reward), locked],
  )
  return e.id
}
const cancelarEvento = (id) => q('UPDATE arcade_events SET cancelled = true WHERE id = $1', [id]).catch(() => {})

/** Junta dois jogadores numa sala casual pela fila (o primeiro fica no lado "a"). */
async function parear(a, b, gameId) {
  // salas de espera esquecidas por outros testes/capturas não podem roubar o par
  await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE status = 'waiting' AND mode = 'casual' AND game_id = $1", [gameId])
  const ra = await a.arcade('queue', { gameId })
  assert(ra.status === 200 && ra.json?.status === 'waiting' && ra.json.side === 'a', `fila de ${a.name}: ${ra.status} ${ra.text.slice(0, 300)}`)
  const rb = await b.arcade('queue', { gameId })
  assert(rb.status === 200 && rb.json?.status === 'active' && rb.json.side === 'b' && rb.json.id === ra.json.id, `fila de ${b.name}: ${rb.status} ${rb.text.slice(0, 300)}`)
  return { roomId: ra.json.id, viewA: ra.json, viewB: rb.json }
}
/** Recua o início da partida (pula a contagem regressiva e simula partida em andamento há `seg` segundos). */
const iniciadaHa = (roomId, seg) => q("UPDATE arcade_rooms SET started_at = now() - ($2::int * interval '1 second') WHERE id = $1", [roomId, seg])

/* ------------------------------------------------------------- contas */
// P e Q disputam um confronto de evento com apostas: conta de teste (is_test) não aceita aposta, então elas nascem
// comuns e viram conta de teste no fim (para não aparecerem em rankings depois).
const CONTAS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'p', 'q', 'x', 'y', 't']
await q(
  `INSERT INTO invite_codes (code, role, note, is_test)
   SELECT c, 'player', 'arcade-test', NOT (c LIKE '%-P' OR c LIKE '%-Q') FROM unnest($1::text[]) AS c
   ON CONFLICT (code) DO NOTHING`,
  [CONTAS.map((k) => `DEVO-AT-${SFX}-${k.toUpperCase()}`)],
)
const S = {}
await test('cadastro das contas de teste (save com a Sala de Jogos revelada)', async () => {
  for (const k of CONTAS) {
    S[k] = await signUp(`Arc${sfx}${k}`, `DEVO-AT-${SFX}-${k.toUpperCase()}`)
    const r = await semeia(db, S[k], save())
    assert(r.status === 200, `save de ${k}: ${r.status}`)
  }
  // a conta e o personagem têm nomes diferentes: só o do personagem pode sair (P e Q têm personagens de mesmo nome)
  for (const k of CONTAS) await q('UPDATE players SET character_name = $2 WHERE id = $1', [S[k].id, k === 'p' || k === 'q' ? `Gemeo ${sfx}` : `Persona ${k}`])
  const [{ n }] = await q("SELECT count(*)::int AS n FROM player_saves WHERE player_id = ANY($1) AND (data->>'arcadeUnlocked')::boolean", [CONTAS.map((k) => S[k].id)])
  assert(n === CONTAS.length, `todas com arcadeUnlocked (veio ${n})`)
  const d = await S.a.view('dashboard')
  assert(d.status === 200 && d.json?.me?.id === S.a.id, `dashboard: ${d.status} ${d.text.slice(0, 200)}`)
})
if (CONTAS.some((k) => !S[k])) {
  console.log('\nsem contas, abortando')
  await db.end()
  process.exit(1)
}
const { a: A, b: B, c: C, d: D, e: E, f: F, g: G, h: H, p: P, q: Q, x: X, y: Y, t: T } = S

/* ------------------------------------------------------------- Inscrição */
await test('inscrição em evento: duas ao mesmo tempo entram (sem 500); com a lista cheia a terceira é recusada', async () => {
  const ev = await criarEvento({ opens: -3600, closes: 3600, starts: 7200, ends: 10800, max: 2 })
  try {
    const [x, y] = await Promise.all([X.arcade('register', { eventId: ev }), Y.arcade('register', { eventId: ev })])
    assert(x.status === 200 && x.json?.ok === true, `inscrição de X: ${x.status} ${x.text.slice(0, 200)}`)
    assert(y.status === 200 && y.json?.ok === true, `inscrição de Y: ${y.status} ${y.text.slice(0, 200)}`)
    const rows = await q('SELECT player_id FROM arcade_entries WHERE event_id = $1', [ev])
    assert(rows.length === 2 && rows.some((r) => r.player_id === X.id) && rows.some((r) => r.player_id === Y.id), `2 inscritos (veio ${rows.length})`)
    const t = await T.arcade('register', { eventId: ev })
    assert(t.status === 400 && /cheia/i.test(t.json?.error ?? ''), `lista cheia deveria ser 400 (veio ${t.status} ${t.text.slice(0, 200)})`)
    const [{ n }] = await q('SELECT count(*)::int AS n FROM arcade_entries WHERE event_id = $1', [ev])
    assert(n === 2, `continua com 2 inscritos (veio ${n})`)
    const v = await X.get(`/api/arcade?view=event&id=${ev}`)
    assert(v.status === 200 && v.json?.event?.joined === true && v.json.event.entries === 2, `visão do evento: ${v.status} ${v.text.slice(0, 200)}`)
  } finally {
    await cancelarEvento(ev)
  }
})

/* ------------------------------------------------------------- Partidas casuais */
await test('casual curta (desistência com 5 s de jogo): vencedor sem Tempo e com 0 ponto de ranking', async () => {
  const { roomId } = await parear(A, B, 'ink-run')
  await iniciadaHa(roomId, 5) // Fuga da Tinta: minDurationSec = 10
  const b0 = await tempoTotal(B.id)
  const r = await A.arcade('room', { roomId, act: { type: 'resign' } })
  assert(r.status === 200 && r.json?.status === 'finished', `desistência: ${r.status} ${r.text.slice(0, 300)}`)
  assert(r.json.finish && r.json.finish.result === 'loss', `quem desistiu perdeu (${JSON.stringify(r.json.finish)})`)
  const room = await sala(roomId)
  assert(room.status === 'finished' && room.result?.winner === 'b', `sala: ${room.status} ${JSON.stringify(room.result?.winner)}`)
  assert(room.result.b.timeGainMin === 0 && room.result.b.awarded === 0, `vencedor da curta: ${JSON.stringify(room.result.b)}`)
  const [m] = await q("SELECT result, points FROM arcade_matches WHERE player_id = $1 AND mode = 'casual' ORDER BY finished_at DESC LIMIT 1", [B.id])
  assert(m && m.result === 'win' && m.points === 0, `partida do vencedor no histórico com 0 ponto (${JSON.stringify(m)})`)
  const [w] = await q('SELECT coalesce(sum(score), 0)::int AS score, coalesce(sum(wins), 0)::int AS wins FROM arcade_week_scores WHERE player_id = $1', [B.id])
  assert(w.score === 0 && w.wins === 0, `semana do vencedor sem pontos nem vitória (${JSON.stringify(w)})`)
  const vb = await B.arcade('room', { roomId })
  assert(vb.status === 200 && vb.json?.finish?.timeGainMin === 0 && vb.json.finish.awarded === 0, `fim visto pelo vencedor: ${vb.text.slice(0, 300)}`)
  assert((await tempoTotal(B.id)) === b0, `Tempo do vencedor intacto (delta ${((await tempoTotal(B.id)) - b0) / MIN} min)`)
})

await test('casual longa terminada por desistência: vencedor ganha +3 min de Tempo (uma vez) e pontos', async () => {
  const { roomId } = await parear(C, D, 'ink-run')
  await iniciadaHa(roomId, 30) // > 10 s (minDurationSec)
  const d0 = await tempoTotal(D.id)
  const p0 = await pendente(D.id)
  const c0 = await tempoTotal(C.id)
  const r = await C.arcade('room', { roomId, act: { type: 'resign' } })
  assert(r.status === 200 && r.json?.status === 'finished', `desistência: ${r.status} ${r.text.slice(0, 300)}`)
  const room = await sala(roomId)
  assert(room.result?.winner === 'b' && room.result.reason === 'desistência', `sala: ${JSON.stringify({ w: room.result?.winner, r: room.result?.reason })}`)
  assert(room.result.b.timeGainMin === 3 && room.result.b.awarded > 0, `vencedor: ${JSON.stringify(room.result.b)}`)
  assert(room.result.a.timeGainMin === 0, `perdedor sem Tempo: ${JSON.stringify(room.result.a)}`)
  assert((await pendente(D.id)) - p0 === 3 * MIN, `+3 min no livro-caixa do vencedor (veio ${((await pendente(D.id)) - p0) / MIN})`)
  const vd = await D.arcade('room', { roomId })
  assert(vd.status === 200 && vd.json?.finish?.timeGainMin === 3 && vd.json.finish.awarded > 0, `fim visto pelo vencedor: ${vd.text.slice(0, 300)}`)
  assert(vd.json.finish.timeDeltaMs === p0 + 3 * MIN, `+3 min entregues ao save na resposta (veio ${vd.json.finish.timeDeltaMs})`)
  // consultas repetidas não pagam de novo
  await Promise.all([D.arcade('room', { roomId }), D.view('dashboard'), D.view('bets')])
  assert((await tempoTotal(D.id)) - d0 === 3 * MIN, `vencedor recebeu 3 min uma vez (veio ${((await tempoTotal(D.id)) - d0) / MIN})`)
  assert((await tempoTotal(C.id)) === c0, 'perdedor não ganhou Tempo')
  const [m] = await q("SELECT result, points FROM arcade_matches WHERE player_id = $1 AND mode = 'casual' ORDER BY finished_at DESC LIMIT 1", [D.id])
  assert(m && m.result === 'win' && m.points === room.result.b.awarded && m.points > 0, `pontos no histórico (${JSON.stringify(m)})`)
  const [w] = await q('SELECT coalesce(sum(score), 0)::int AS score, coalesce(sum(wins), 0)::int AS wins FROM arcade_week_scores WHERE player_id = $1', [D.id])
  assert(w.score === m.points && w.wins === 1, `semana do vencedor (${JSON.stringify(w)})`)
})

/* ------------------------------------------------------------- Blefe */
await test('Blefe: a sala enviada a cada jogador tem seed 0 e não contém a mão adversária', async () => {
  const { roomId, viewB } = await parear(E, F, 'bluff')
  try {
    const room = await sala(roomId)
    const hands = room.state?.hands
    assert(hands && hands.a?.length === 26 && hands.b?.length === 26, 'o servidor guarda as duas mãos')
    const checar = (v, lado, quem) => {
      assert(v.seed === 0, `${quem}: seed deveria ser 0 (veio ${v.seed})`)
      assert(v.side === lado, `${quem}: lado ${v.side}`)
      assert(v.state && !('hands' in v.state) && !('pile' in v.state), `${quem}: estado bruto vazou (${Object.keys(v.state ?? {}).join(',')})`)
      assert(!JSON.stringify(v).includes('"hands"'), `${quem}: "hands" na resposta`)
      const meus = (v.state.me ?? []).map((c) => c.id).sort((x, y) => x - y)
      const esperado = hands[lado].map((c) => c.id).sort((x, y) => x - y)
      assert(JSON.stringify(meus) === JSON.stringify(esperado), `${quem}: a própria mão confere com o servidor`)
      const adv = new Set(hands[lado === 'a' ? 'b' : 'a'].map((c) => c.id))
      assert(!meus.some((id) => adv.has(id)), `${quem}: carta adversária na resposta`)
      assert(v.state.oppN === 26, `${quem}: só a contagem da mão adversária (veio ${v.state.oppN})`)
      assert(!v.state.last || !('cards' in v.state.last), `${quem}: cartas da última jogada vazaram`)
    }
    checar(viewB, 'b', 'F ao entrar')
    const ve = await E.arcade('room', { roomId })
    assert(ve.status === 200, `consulta de E: ${ve.status} ${ve.text.slice(0, 200)}`)
    checar(ve.json, 'a', 'E na consulta')
    await iniciadaHa(roomId, 3)
    const vf = await F.arcade('room', { roomId })
    assert(vf.status === 200, `consulta de F: ${vf.status}`)
    checar(vf.json, 'b', 'F em jogo')
  } finally {
    await E.arcade('leave', { roomId })
  }
})

await test('Blefe: quem perde a disputa leva a mesa inteira, e o mesmo pedido mandado de novo não joga duas vezes', async () => {
  const { roomId } = await parear(E, F, 'bluff')
  try {
    await iniciadaHa(roomId, 3)
    // o relógio da primeira vez fica no estado: sem isto as jogadas seriam cedo demais
    await q(`UPDATE arcade_rooms SET state = state || jsonb_build_object('turnAt', $2::bigint, 'holdUntil', $2::bigint) WHERE id = $1`, [roomId, Date.now() - 2000])
    const quem = (l) => (l === 'a' ? E : F)
    let r = await sala(roomId)
    // oito jogadas de uma carta, sempre a que não é a pedida: a mesa passa de seis cartas e a última é mentira
    let ultima = null
    for (let i = 0; i < 8; i++) {
      const s = r.state
      const act = { type: 'bplay', ids: [s.hands[s.turn].find((c) => c.r !== s.rk).id], seq: s.seq }
      ultima = { lado: s.turn, act }
      const v = await quem(s.turn).arcade('room', { roomId, act })
      assert(v.status === 200 && v.json.state.ev?.seq === i + 1 && v.json.state.pileN === i + 1, `jogada ${i + 1}: ${v.text.slice(0, 200)}`)
      assert(v.json.state.hist.length === Math.min(6, i + 1), `histórico curto (${v.json.state.hist.length})`)
      r = await sala(roomId)
    }
    const outra = await quem(ultima.lado).arcade('room', { roomId, act: ultima.act })
    assert(outra.json.state.ev.seq === 8 && outra.json.state.pileN === 8, 'o pedido repetido não conta')
    const s = r.state
    const antes = { ...s.hands }
    const velho = await quem(s.turn).arcade('room', { roomId, act: { type: 'bcall', seq: 3 } })
    assert(velho.json.state.ev.seq === 8, 'chamada com lance velho não vale')
    const c = await quem(s.turn).arcade('room', { roomId, act: { type: 'bcall', seq: 8 } })
    const ev = c.json.state.ev
    assert(ev.t === 'call' && !ev.truth && ev.loser === ultima.lado && ev.taken === 8 && !('burned' in ev), `revelação: ${JSON.stringify(ev)}`)
    const d = (await sala(roomId)).state
    assert(d.hands[ultima.lado].length === antes[ultima.lado].length + 8 && d.pile.length === 0, `a mesa inteira foi para quem mentiu (${d.hands[ultima.lado].length})`)
    assert(d.hands.a.length + d.hands.b.length === 52, 'nenhuma carta queima')
    assert(d.bul[s.turn] === 3, 'quem acertou fica com a bala')
  } finally {
    await E.arcade('leave', { roomId })
  }
})

/* ------------------------------------------------------------- Bomba Quente */
await test('Bomba Quente: o começo da rodada não muda quando a bomba passa, e o encosto vale pela posição de quem o fez', async () => {
  const { roomId } = await parear(E, F, 'hot-bomb')
  try {
    await iniciadaHa(roomId, 5)
    const t0 = Date.now() - 5000
    const antes = (await sala(roomId)).state
    assert(antes.comeca === antes.passAt && antes.comeca > Date.now(), `a sala nasce com o começo da rodada (${JSON.stringify(antes)})`)
    await q(`UPDATE arcade_rooms SET state = state || jsonb_build_object('passAt', $2::bigint, 'comeca', $2::bigint, 'explodeAt', $3::bigint) WHERE id = $1`, [roomId, t0, Date.now() + 60_000])
    const quem = (l) => (l === 'a' ? E : F)
    const dono = antes.holder
    const outro = dono === 'a' ? 'b' : 'a'
    await quem(dono).arcade('room', { roomId, act: { type: 'pos', x: 6, y: 0, h: 0 } })
    await quem(outro).arcade('room', { roomId, act: { type: 'pos', x: 0, y: 0, h: 0 } })
    let v = await quem(dono).arcade('room', { roomId, act: { type: 'tag', x: 6, y: 0 } })
    assert(v.json.state.holder === dono, 'longe demais não passa')
    v = await quem(outro).arcade('room', { roomId, act: { type: 'tag', x: 6, y: 0 } })
    assert(v.json.state.holder === dono, 'quem não tem a bomba não passa')
    v = await quem(dono).arcade('room', { roomId, act: { type: 'tag', x: 1, y: 0, em: Date.now() - 3500 } })
    assert(v.json.state.holder === dono, 'pedido preso na rede por mais de 3 s não passa')
    v = await quem(dono).arcade('room', { roomId, act: { type: 'tag', x: 1, y: 0, em: Date.now() - 2000 } })
    assert(v.json.state.holder === outro && v.json.state.passes[dono] === 1, `encostou e passou (${JSON.stringify(v.json.state)})`)
    assert(v.json.state.comeca === t0 && v.json.state.passAt > t0, 'o começo da rodada fica; só a hora do passe muda')
    v = await quem(outro).arcade('room', { roomId, act: { type: 'tag', x: 1, y: 0 } })
    assert(v.json.state.holder === outro, 'não devolve na mesma hora')
    // o pavio acaba: o ponto é de quem não estava com ela, e a rodada seguinte nasce com o começo dela
    await q(`UPDATE arcade_rooms SET state = state || jsonb_build_object('explodeAt', $2::bigint) WHERE id = $1`, [roomId, Date.now() - 10])
    v = await E.arcade('room', { roomId })
    assert(v.json.state.phase === 'boom' && v.json.state.wins[dono] === 1, 'explodiu na mão do outro')
    await q(`UPDATE arcade_rooms SET state = state || jsonb_build_object('boomAt', $2::bigint) WHERE id = $1`, [roomId, Date.now() - 2700])
    v = await E.arcade('room', { roomId })
    assert(v.json.state.round === 2 && v.json.state.comeca === v.json.state.passAt && v.json.state.comeca > Date.now(), 'rodada 2 com o próprio começo')
  } finally {
    await E.arcade('leave', { roomId })
  }
})

/* ------------------------------------------------------------- Living Chess */
await test('Living Chess: o mesmo lance mandado de novo não conta duas vezes, e a posição repetida três vezes empata', async () => {
  const { roomId } = await parear(E, F, 'chess')
  try {
    await iniciadaHa(roomId, 5)
    const lance = async (l, from, to, seq) => (await (l === 'a' ? E : F).arcade('room', { roomId, act: { type: 'move', from, to, seq } })).json
    let v = await lance('b', 'g8', 'f6', 0)
    assert(v.state.moves.length === 0, 'as pretas não começam')
    v = await lance('a', 'g1', 'f3', 0)
    assert(v.state.moves.join() === 'g1f3', `o lance entra (${v.state.moves})`)
    v = await lance('b', 'g8', 'f6', 0)
    assert(v.state.moves.length === 1, 'lance pensado sobre outra posição não vale')
    v = await lance('b', 'g8', 'f6', 1)
    v = await lance('a', 'g1', 'f3', 0)
    assert(v.state.moves.length === 2, 'repetido não conta')
    const volta = [['a', 'f3', 'g1'], ['b', 'f6', 'g8'], ['a', 'g1', 'f3'], ['b', 'g8', 'f6'], ['a', 'f3', 'g1']]
    for (const [i, [l, de, para]] of volta.entries()) v = await lance(l, de, para, 2 + i)
    assert(v.status === 'active' && v.state.moves.length === 7, `ainda não repetiu três vezes (${v.status}, ${v.state.moves})`)
    v = await lance('b', 'f6', 'g8', 7)
    assert(v.status === 'finished' && v.result.mine.result === 'draw', `empata por repetição (${JSON.stringify(v.result)})`)
  } finally {
    await E.arcade('leave', { roomId })
  }
})

/* ------------------------------------------------------------- Fuga da Tinta */
await test('Fuga da Tinta: o servidor refaz a corrida, quem a tinta pega perde e a corrida do outro não sai', async () => {
  const { roomId, viewB } = await parear(G, H, 'ink-run')
  try {
    assert(viewB.state && !('fita' in viewB.state) && viewB.state.tem === 0, `quem entra não recebe fita nenhuma: ${JSON.stringify(viewB.state)}`)
    const { seed } = await sala(roomId)
    // G corre bem; H fica parado (tropeça em tudo) e a tinta o pega antes
    const parado = FUGA.refaz({ semente: seed, lado: 'b', fita: [], ate: 200 * 120 })
    assert(parado.pega, 'quem não faz nada é pego')
    const boa = corrida(seed, 'a', parado.n + 60)
    assert(!boa.pega, `quem desvia passa do ponto em que o outro cai (${parado.n})`)
    const seg = Math.ceil((boa.n - 360) / 120) + 1
    await iniciadaHa(roomId, seg)
    const meio = Math.floor(boa.fita.length / 2)
    const manda = (de, ate, n, pega = false) => ({ type: 'fuga', de, n, fita: boa.fita.slice(de, ate), vivo: [boa.p.L, boa.p.tr, boa.p.tropecos], pega })
    // primeiro pedaço, e depois tudo de novo: o repetido não conta duas vezes
    const r1 = await G.arcade('room', { roomId, act: manda(0, meio, boa.fita[meio][0]) })
    assert(r1.status === 200 && r1.json.state.tem === meio, `primeiro pedaço: ${r1.status} ${JSON.stringify(r1.json?.state ?? r1.text).slice(0, 200)}`)
    // um pedaço que pula comandos não entra
    const furo = await G.arcade('room', { roomId, act: manda(meio + 2, boa.fita.length, boa.n) })
    assert(furo.json.state.tem === meio, `pedaço com furo recusado (tem ${furo.json.state.tem})`)
    const r2 = await G.arcade('room', { roomId, act: manda(0, boa.fita.length, boa.n) })
    assert(r2.status === 200 && r2.json.status === 'active' && r2.json.state.tem === boa.fita.length, `fita inteira: ${JSON.stringify(r2.json?.state).slice(0, 200)}`)
    // quem recarregou pede a própria corrida de volta; a do outro continua escondida
    const volta = await G.arcade('room', { roomId, act: { type: 'fuga', de: 0, n: 0, fita: [], vivo: [12, -1, 0], volta: true } })
    assert(JSON.stringify(volta.json.state.fita) === JSON.stringify(boa.fita) && volta.json.state.ate === boa.n, 'a própria fita volta inteira')
    // H jura que está longe da tinta, mas a conta do servidor diz outra coisa
    const h = await H.arcade('room', { roomId, act: { type: 'fuga', de: 0, n: boa.n, fita: [], vivo: [15, 0, 0], pega: false } })
    assert(h.status === 200 && h.json.status === 'finished' && h.json.finish?.result === 'loss', `H perde: ${h.status} ${JSON.stringify(h.json?.finish)}`)
    assert(!JSON.stringify(h.json).includes('"fita"'), 'a corrida do outro não vai na resposta')
    const room = await sala(roomId)
    assert(room.result?.winner === 'a' && room.result.reason === 'tinta', `sala: ${JSON.stringify({ w: room.result?.winner, r: room.result?.reason })}`)
    const conta = FUGA.refaz({ semente: seed, lado: 'a', fita: boa.fita, ate: boa.n })
    assert(room.result.a.score === conta.pontos + 600, `placar do vencedor = corrida refeita + 600 (veio ${room.result.a.score}, conta ${conta.pontos})`)
    assert(room.result.b.score === parado.pontos, `placar de quem caiu (veio ${room.result.b.score})`)
    const vg = await G.arcade('room', { roomId })
    assert(vg.json.finish?.result === 'win', `G venceu: ${JSON.stringify(vg.json.finish)}`)
  } finally {
    await G.arcade('leave', { roomId })
  }
})

await test('Fuga da Tinta: quem some corre sem comandos e perde; os dois sumidos também terminam', async () => {
  const { roomId } = await parear(G, H, 'ink-run')
  const { seed } = await sala(roomId)
  const caiB = FUGA.refaz({ semente: seed, lado: 'b', fita: [], ate: 200 * 120 })
  const boa = corrida(seed, 'a', caiB.n + 60)
  // G ainda corre e H não manda nada: ninguém caiu na conta de G, então só o abandono (45 s) decide
  await iniciadaHa(roomId, 40)
  await G.arcade('room', { roomId, act: { type: 'fuga', de: 0, n: boa.n, fita: boa.fita, vivo: [8, 0, 0], pega: false } })
  await q("UPDATE arcade_rooms SET started_at = now() - interval '60 seconds', b_seen = now() - interval '50 seconds' WHERE id = $1", [roomId])
  const g = await G.arcade('room', { roomId })
  assert(g.json.status === 'finished' && g.json.finish?.result === 'win' && g.json.result?.reason === 'abandono', `abandono: ${JSON.stringify({ s: g.json.status, f: g.json.finish?.result, r: g.json.result?.reason })}`)
  // agora ninguém responde: a tinta decide pela mesma pista
  const dois = await parear(G, H, 'ink-run')
  const s2 = (await sala(dois.roomId)).seed
  const [a2, b2] = ['a', 'b'].map((lado) => FUGA.refaz({ semente: s2, lado, fita: [], ate: 200 * 120 }).n)
  await q("UPDATE arcade_rooms SET started_at = now() - interval '3 minutes', a_seen = now() - interval '90 seconds', b_seen = now() - interval '90 seconds' WHERE id = $1", [dois.roomId])
  await H.arcade('room', { roomId: dois.roomId })
  const fim = await sala(dois.roomId)
  const espera = Math.abs(a2 - b2) <= 2 ? null : a2 > b2 ? 'a' : 'b'
  assert(fim.status === 'finished', `terminou (veio ${fim.status})`)
  assert(fim.result.reason === 'abandono' || (fim.result.winner ?? null) === espera, `vencedor ${fim.result.winner} por ${fim.result.reason} (esperado ${espera})`)
})

await test('Fuga da Tinta: o truque chega ao outro na consulta seguinte, mesmo mandado no próprio passo', async () => {
  for (let vez = 0; vez < 12; vez++) {
    const { roomId } = await parear(G, H, 'ink-run')
    try {
      const { seed } = await sala(roomId)
      const c = corrida(seed, 'a', 40 * 120, true)
      // só serve a pista em que saiu Borrão ou Casca antes de alguém cair
      const parado = FUGA.refaz({ semente: seed, lado: 'b', fita: [], ate: 200 * 120 })
      if (c.pega || !['borrao', 'casca'].includes(c.truque) || c.n > parado.n - 120) continue
      assert(c.fita.at(-1)[0] === c.n && c.fita.at(-1)[1] === 't', 'o truque é o último comando, no último passo')
      await iniciadaHa(roomId, Math.ceil((c.n - 360) / 120) + 1)
      const g = await G.arcade('room', { roomId, act: { type: 'fuga', de: 0, n: c.n, fita: c.fita, vivo: [12, 0, 0], pega: false } })
      assert(g.status === 200 && g.json.state.tem === c.fita.length, `fita aceita: ${g.status} ${g.text.slice(0, 200)}`)
      const h = await H.arcade('room', { roomId })
      assert(h.json.state.chega.at(-1) === c.truque, `chegou ${JSON.stringify(h.json.state.chega)}, esperado ${c.truque}`)
      return
    } finally {
      await G.arcade('leave', { roomId })
    }
  }
  throw new Error('nenhuma das 12 pistas deu Borrão ou Casca a tempo')
})

await test('Fuga da Tinta: sair depois de ser pego não é desistência; o resultado sai quando se souber do outro', async () => {
  const { roomId } = await parear(G, H, 'ink-run')
  const { seed } = await sala(roomId)
  const parado = FUGA.refaz({ semente: seed, lado: 'b', fita: [], ate: 200 * 120 })
  await iniciadaHa(roomId, Math.ceil((parado.n - 360) / 120) + 1)
  await H.arcade('room', { roomId, act: { type: 'fuga', de: 0, n: parado.n, fita: [], vivo: [0, 0, 3], pega: true } })
  const antes = await sala(roomId)
  assert(antes.status === 'active' && antes.state.pega.b > 0, `H foi pego e a sala espera G: ${antes.status} ${JSON.stringify(antes.state.pega)}`)
  const sai = await H.arcade('leave', { roomId })
  assert(sai.status === 200 && sai.json.status === 'active', `H saiu e a sala segue aberta (${sai.json?.status})`)
  const boa = corrida(seed, 'a', parado.n + 60)
  await iniciadaHa(roomId, Math.ceil((boa.n - 360) / 120) + 1)
  const g = await G.arcade('room', { roomId, act: { type: 'fuga', de: 0, n: boa.n, fita: boa.fita, vivo: [boa.p.L, boa.p.tr, 0], pega: false } })
  assert(g.json.status === 'finished' && g.json.finish?.result === 'win' && g.json.result?.reason === 'tinta', `fim: ${JSON.stringify({ s: g.json.status, f: g.json.finish?.result, r: g.json.result?.reason })}`)
})

await test('Fuga da Tinta: pego, saiu, e o oponente sumiu: o painel acerta a corrida e "Jogar" abre outra sala', async () => {
  const { roomId } = await parear(G, H, 'ink-run')
  const { seed } = await sala(roomId)
  // G vai bem até um pouco antes de H cair, e não responde mais
  const parado = FUGA.refaz({ semente: seed, lado: 'b', fita: [], ate: 200 * 120 })
  const boa = corrida(seed, 'a', parado.n - 60)
  await iniciadaHa(roomId, Math.ceil((parado.n - 360) / 120) + 1)
  await G.arcade('room', { roomId, act: { type: 'fuga', de: 0, n: boa.n, fita: boa.fita, vivo: [10, 0, 0], pega: false } })
  await H.arcade('room', { roomId, act: { type: 'fuga', de: 0, n: parado.n, fita: [], vivo: [0, 0, 3], pega: true } })
  await H.arcade('leave', { roomId })
  assert((await sala(roomId)).status === 'active', 'a sala ainda espera G')
  // antes do prazo, "Jogar" não devolve a corrida que já acabou para H
  const cedo = await H.arcade('queue', { gameId: 'bluff' })
  assert(cedo.json.id !== roomId && cedo.json.status === 'waiting', `fila nova enquanto espera: ${cedo.json.id === roomId ? 'a sala velha' : cedo.json.status}`)
  await H.arcade('leave', { roomId: cedo.json.id })
  assert((await sala(roomId)).status === 'active', 'a fila nova não cancelou a corrida')
  await iniciadaHa(roomId, Math.ceil((parado.n - 360) / 120) + 60)
  const antes = await tempoTotal(H.id)
  const painel = await H.view('dashboard')
  const fim = await sala(roomId)
  assert(fim.status === 'finished' && fim.result.reason === 'tinta', `o painel acertou a corrida: ${fim.status} ${fim.result?.reason}`)
  assert(painel.json.recent[0]?.id && painel.json.recent[0].result === fim.result.b.result, `e já mostra o resultado: ${JSON.stringify(painel.json.recent[0])}`)
  assert((await tempoTotal(H.id)) - antes <= 3 * MIN, 'Tempo no máximo uma vez')
  const nova = await H.arcade('queue', { gameId: 'bluff' })
  assert(nova.json.status === 'waiting' && nova.json.id !== roomId, 'sala nova')
  await H.arcade('leave', { roomId: nova.json.id })
})

await test('Memory Rush saiu da casa: a API não abre fila nem treino dele', async () => {
  const f = await G.arcade('queue', { gameId: 'memory-rush' })
  const t = await G.arcade('tutorial', { gameId: 'memory-rush' })
  assert(f.status === 400 && t.status === 400, `fila ${f.status}, treino ${t.status}`)
})

/* ------------------------------------------------------------- Apostas */
await test('apostas: confronto já decidido recusa; aposta cobrada uma vez (repetida e simultânea)', async () => {
  const ev = await criarEvento({ opens: -7200, closes: -3600, starts: -600, ends: 7200, locked: true })
  try {
    const [d1] = await q('INSERT INTO arcade_duels (event_id, slot, a_name, b_name, a_rating, b_rating) VALUES ($1, 1, $2, $3, 1000, 1000) RETURNING id', [ev, `Ana${sfx}`, `Bia${sfx}`])
    const [d2] = await q(
      'INSERT INTO arcade_duels (event_id, slot, a_name, b_name, a_rating, b_rating, winner_name, resolved_at) VALUES ($1, 2, $2, $3, 1000, 1000, $2, now()) RETURNING id',
      [ev, `Cid${sfx}`, `Duda${sfx}`],
    )
    const x0 = await tempoTotal(X.id)
    const ok = await X.arcade('bet', { duelId: d1.id, pick: `Ana${sfx}`, amount: 10 })
    assert(ok.status === 200 && ok.json?.ok === true && ok.json.timeDeltaMs === -10 * MIN, `aposta: ${ok.status} ${ok.text.slice(0, 200)}`)
    assert(x0 - (await tempoTotal(X.id)) === 10 * MIN, `cobrou 10 min (veio ${(x0 - (await tempoTotal(X.id))) / MIN})`)
    const de = await X.arcade('bet', { duelId: d1.id, pick: `Bia${sfx}`, amount: 10 })
    assert(de.status === 400, `segunda aposta no mesmo confronto deveria ser 400 (veio ${de.status})`)
    assert(x0 - (await tempoTotal(X.id)) === 10 * MIN, 'a segunda aposta recusada não cobrou')
    const y0 = await tempoTotal(Y.id)
    const [u, v] = await Promise.all([
      Y.arcade('bet', { duelId: d1.id, pick: `Bia${sfx}`, amount: 15 }),
      Y.arcade('bet', { duelId: d1.id, pick: `Bia${sfx}`, amount: 15 }),
    ])
    assert([u, v].filter((z) => z.status === 200).length === 1, `uma aposta simultânea só (${u.status}/${v.status})`)
    assert(y0 - (await tempoTotal(Y.id)) === 15 * MIN, `cobrou 15 min uma vez (veio ${(y0 - (await tempoTotal(Y.id))) / MIN})`)
    const [{ n }] = await q('SELECT count(*)::int AS n FROM arcade_bets WHERE duel_id = $1', [d1.id])
    assert(n === 2, `2 apostas no confronto (veio ${n})`)
    const x1 = await tempoTotal(X.id)
    const fim = await X.arcade('bet', { duelId: d2.id, pick: `Cid${sfx}`, amount: 10 })
    assert(fim.status === 400 && /terminou/.test(fim.json?.error ?? ''), `confronto decidido deveria ser 400 (veio ${fim.status} ${fim.text.slice(0, 200)})`)
    assert((await tempoTotal(X.id)) === x1, 'aposta recusada não cobrou')
    const [{ m }] = await q('SELECT count(*)::int AS m FROM arcade_bets WHERE duel_id = $1', [d2.id])
    assert(m === 0, 'nenhuma aposta gravada no confronto decidido')
  } finally {
    await cancelarEvento(ev)
  }
})

/* ------------------------------------------------------------- Só o nome do personagem é público */
const vaza = (texto) => CONTAS.filter((k) => texto.includes(S[k].name))
await test('nome da conta não sai: sala, painel, ranking, chat e apostas mostram só o personagem', async () => {
  const { roomId, viewB } = await parear(A, B, 'chess')
  assert(viewB.me.name === 'Persona b' && viewB.opponent.name === 'Persona a', `sala: ${JSON.stringify([viewB.me, viewB.opponent])}`)
  await A.arcade('chat', { channel: `room:${roomId}`, body: 'oi' })
  await A.arcade('leave', { roomId })
  const ev = await criarEvento({ opens: -7200, closes: -3600, starts: -600, ends: 7200, locked: true })
  try {
    const [duel] = await q('INSERT INTO arcade_duels (event_id, slot, a_name, b_name, a_rating, b_rating) VALUES ($1, 1, $2, $3, 1000, 1000) RETURNING id', [ev, P.name, Q.name])
    const board = await X.view('bets')
    assert(board.text.includes(`Gemeo ${sfx} II`), 'personagens de mesmo nome se distinguem no confronto')
    const r = await X.arcade('bet', { duelId: duel.id, pick: `Gemeo ${sfx} II`, amount: 10 })
    assert(r.status === 200, `aposta pelo nome do personagem: ${r.status} ${r.text.slice(0, 200)}`)
    const [g] = await q('SELECT pick_name FROM arcade_bets WHERE duel_id = $1', [duel.id])
    assert(g.pick_name === Q.name, `a aposta caiu em quem foi escolhido (${g.pick_name})`)
    for (const v of ['/api/arcade?view=dashboard', '/api/arcade?view=bets', '/api/arcade?view=stats', `/api/arcade?view=event&id=${ev}`, '/api/arcade?view=chat&channel=lobby', '/api/ranking', '/api/record']) {
      const t = await X.get(v)
      assert(!vaza(t.text).length, `${v} mostra o nome da conta de: ${vaza(t.text)}`)
    }
  } finally {
    await cancelarEvento(ev)
  }
})
await test('na Mesa, o Dealer não recebe o nome da conta; o Anfitrião recebe', async () => {
  try {
    await q("UPDATE players SET role = 'anfitriao' WHERE id = $1", [Y.id])
    await q("UPDATE players SET role = 'dealer', supervisor_id = $2 WHERE id = $1", [T.id, Y.id])
    for (const v of ['/api/staff?view=pessoas', '/api/staff?view=recompensas', '/api/record?view=staff']) {
      const t = await T.get(v)
      assert(t.status === 200, `${v}: ${t.status} ${t.text.slice(0, 160)}`)
      assert(!vaza(t.text.replaceAll(T.name, '')).length, `${v} mostra ao Dealer a conta de: ${vaza(t.text)}`)
    }
    const lista = await T.get(`/api/staff?view=jogadores&q=${encodeURIComponent(P.name)}`)
    assert(lista.status === 403 || !vaza(lista.text).length, `a lista de jogadores mostra ao Dealer: ${lista.text.slice(0, 200)}`)
    await q("UPDATE players SET role = 'anfitriao', supervisor_id = NULL WHERE id = $1", [T.id])
    const t = await T.get(`/api/staff?view=jogadores&q=${encodeURIComponent(P.name)}`)
    assert(t.text.includes(P.name) && (await T.get('/api/staff?view=pessoas')).text.includes(`Gemeo ${sfx}`), `o Anfitrião vê a conta e o personagem: ${t.status} ${t.text.slice(0, 300)}`)
  } finally {
    await q("UPDATE players SET role = 'player', supervisor_id = NULL WHERE id = ANY($1)", [[T.id, Y.id]])
  }
})

/* ------------------------------------------------------------- Quem cai não segura o outro */
const caiHa = (roomId, lado, seg) => q(`UPDATE arcade_rooms SET ${lado}_seen = now() - ($2::int * interval '1 second') WHERE id = $1`, [roomId, seg])
await test('queda: o outro é avisado, com o prazo, e o aviso some quando a pessoa volta', async () => {
  const { roomId } = await parear(C, D, 'chess')
  try {
    await iniciadaHa(roomId, 60)
    await caiHa(roomId, 'a', 10)
    let v = await D.arcade('room', { roomId })
    assert(v.json.status === 'active' && v.json.oppFora > 30_000 && v.json.oppFora <= 35_000, `faltam uns 35 s (${v.json.oppFora})`)
    await C.arcade('room', { roomId })
    v = await D.arcade('room', { roomId })
    assert(v.json.oppFora === null, `voltou (${v.json.oppFora})`)
    await caiHa(roomId, 'a', 46)
    v = await D.arcade('room', { roomId })
    assert(v.json.status === 'finished' && v.json.finish.result === 'win', `vitória de quem ficou (${v.json.status})`)
  } finally {
    await D.arcade('leave', { roomId })
  }
})
await test('queda no Blefe: a vez de quem caiu passa em segundos; a de quem está presente espera os 25 s', async () => {
  const { roomId } = await parear(E, F, 'bluff')
  try {
    await iniciadaHa(roomId, 60)
    await q("UPDATE arcade_rooms SET state = state || jsonb_build_object('turn', 'a', 'turnAt', $2::bigint, 'holdUntil', $2::bigint) WHERE id = $1", [roomId, Date.now() - 6000])
    await caiHa(roomId, 'a', 1)
    let v = await F.arcade('room', { roomId })
    assert(v.json.state.turn === 'a', 'presente há 1 s: ainda é a vez dele')
    await caiHa(roomId, 'a', 8)
    v = await F.arcade('room', { roomId })
    assert(v.json.state.turn === 'b' && v.json.status === 'active', `a mesa andou (${v.json.state.turn})`)
  } finally {
    await F.arcade('leave', { roomId })
  }
})
await test('queda na Bomba Quente: quem caiu corre sozinho, e dá para passar a bomba mesmo sem posição dele', async () => {
  const { roomId } = await parear(G, H, 'hot-bomb')
  const rodada = (dono) => q("UPDATE arcade_rooms SET a_live = NULL, state = state || jsonb_build_object('holder', $2::text, 'passAt', $3::bigint, 'comeca', $3::bigint, 'explodeAt', $4::bigint) WHERE id = $1", [roomId, dono, Date.now() - 5000, Date.now() + 60_000])
  try {
    await iniciadaHa(roomId, 60)
    await caiHa(roomId, 'a', 1)
    await rodada('b')
    let v = await H.arcade('room', { roomId, act: { type: 'tag', x: -4, y: 3 } })
    assert(v.json.state.holder === 'a', 'passou a quem ainda não tinha mandado posição')
    await caiHa(roomId, 'a', 6)
    const onde = []
    for (let i = 0; i < 40 && (await sala(roomId)).state.holder === 'a'; i++) {
      v = await H.arcade('room', { roomId, act: { type: 'pos', x: 4, y: 3, h: 0 } })
      onde.push(v.json.oppLive)
      await sleep(120)
    }
    assert(onde.some((o) => o && o.x > -3), `correu atrás (${JSON.stringify(onde.at(-1))})`)
    assert((await sala(roomId)).state.holder === 'b', 'e devolveu a bomba')
    // sem a bomba, foge e nunca sai da plataforma
    for (let i = 0; i < 12; i++) {
      v = await H.arcade('room', { roomId, act: { type: 'pos', x: v.json.oppLive.x, y: v.json.oppLive.y, h: 0 } })
      assert(Math.hypot(v.json.oppLive.x, v.json.oppLive.y) <= 9.01, 'dentro da plataforma')
      await sleep(100)
    }
  } finally {
    await H.arcade('leave', { roomId })
  }
})
await test('queda no meio de um pedido: a sala trancada se solta sozinha em 3 s', async () => {
  const { roomId } = await parear(A, B, 'chess')
  const preso = await db.connect()
  preso.on('error', () => {})
  try {
    await preso.query("BEGIN; SET LOCAL idle_in_transaction_session_timeout = '3s'")
    await preso.query('SELECT 1 FROM arcade_rooms WHERE id = $1 FOR UPDATE', [roomId])
    const t = Date.now()
    const v = await B.arcade('room', { roomId })
    assert(v.status === 200 && Date.now() - t < 6000, `respondeu em ${Date.now() - t} ms (${v.status})`)
  } finally {
    preso.release(new Error('solta'))
    await B.arcade('leave', { roomId })
  }
})

/* ------------------------------------------------------------- Fechamento do evento */
await test('fechamento do evento: sala abandonada (> 45 s) termina, confronto e apostas acertados uma vez', async () => {
  const ev = await criarEvento({ game: 'chess', opens: -7200, closes: -3600, starts: -600, ends: 3600, locked: true, reward: { score: 50 } })
  try {
    await q('INSERT INTO arcade_entries (event_id, name, player_id, rating) VALUES ($1, $2, $3, 1000), ($1, $4, $5, 1000)', [ev, P.name, P.id, Q.name, Q.id])
    const [duel] = await q('INSERT INTO arcade_duels (event_id, slot, a_name, b_name, a_rating, b_rating) VALUES ($1, 1, $2, $3, 1000, 1000) RETURNING id', [ev, P.name, Q.name])
    const bx = await X.arcade('bet', { duelId: duel.id, pick: P.name, amount: 20 })
    const by = await Y.arcade('bet', { duelId: duel.id, pick: Q.name, amount: 20 })
    assert(bx.status === 200 && by.status === 200, `apostas: ${bx.status} ${bx.text.slice(0, 150)} / ${by.status} ${by.text.slice(0, 150)}`)
    const jp = await P.arcade('duel', { eventId: ev })
    assert(jp.status === 200 && jp.json?.status === 'waiting', `P entra: ${jp.status} ${jp.text.slice(0, 200)}`)
    const jq = await Q.arcade('duel', { eventId: ev })
    assert(jq.status === 200 && jq.json?.status === 'active' && jq.json.id === jp.json.id, `Q entra: ${jq.status} ${jq.text.slice(0, 200)}`)
    const roomId = jp.json.id
    const x0 = await tempoTotal(X.id)
    const y0 = await tempoTotal(Y.id)

    // evento encerrado, mas os dois vistos há 30 s: ainda não é abandono (janela de 45 s)
    await q("UPDATE arcade_events SET ends_at = now() - interval '1 minute' WHERE id = $1", [ev])
    await q(
      "UPDATE arcade_rooms SET started_at = now() - interval '2 minutes', a_seen = now() - interval '30 seconds', b_seen = now() - interval '30 seconds' WHERE id = $1",
      [roomId],
    )
    const g1 = await Y.view('bets')
    assert(g1.status === 200, `bets: ${g1.status} ${g1.text.slice(0, 200)}`)
    let room = await sala(roomId)
    assert(room.status === 'active', `30 s sem consulta ainda não encerra a sala (veio ${room.status})`)
    const [e1] = await q('SELECT resolved_at FROM arcade_events WHERE id = $1', [ev])
    assert(!e1.resolved_at, 'evento continua aberto enquanto a sala está em jogo')

    // agora os dois sumiram há 60 s
    await q("UPDATE arcade_rooms SET a_seen = now() - interval '60 seconds', b_seen = now() - interval '60 seconds' WHERE id = $1", [roomId])
    const gs = await Promise.all([X.view('bets'), Y.view('dashboard'), P.view('dashboard')])
    assert(gs.every((g) => g.status === 200), `consultas: ${gs.map((g) => g.status).join('/')}`)
    room = await sala(roomId)
    assert(room.status === 'finished' && room.result?.reason === 'abandono', `sala encerrada por abandono (veio ${room.status} ${room.result?.reason})`)
    const [d] = await q('SELECT winner_name FROM arcade_duels WHERE id = $1', [duel.id])
    assert(d.winner_name === P.name || d.winner_name === Q.name, `confronto decidido (veio ${d.winner_name})`)
    const esperado = room.result.winner === 'a' ? room.a_name : room.b_name
    assert(d.winner_name === esperado, `vencedor do confronto = vencedor da sala (${d.winner_name} × ${esperado})`)
    const [e2] = await q('SELECT resolved_at FROM arcade_events WHERE id = $1', [ev])
    assert(e2.resolved_at, 'evento resolvido')
    const bets = await q('SELECT player_id, pick_name, amount, odds, status, payout, floor(amount * odds)::int AS esperado FROM arcade_bets WHERE duel_id = $1', [duel.id])
    assert(bets.length === 2, `2 apostas (veio ${bets.length})`)
    for (const b of bets) {
      if (b.pick_name === d.winner_name) {
        assert(b.status === 'won' && b.payout === b.esperado && b.payout > 0, `aposta vencedora: ${JSON.stringify(b)}`)
      } else {
        assert(b.status === 'lost' && b.payout === 0, `aposta perdedora: ${JSON.stringify(b)}`)
      }
    }
    // mais consultas (inclusive simultâneas) não pagam de novo
    await Promise.all([X.view('bets'), Y.view('bets'), X.view('dashboard'), Y.view('dashboard')])
    const ganhador = bets.find((b) => b.status === 'won')
    const delta = { [X.id]: (await tempoTotal(X.id)) - x0, [Y.id]: (await tempoTotal(Y.id)) - y0 }
    assert(delta[ganhador.player_id] === ganhador.payout * MIN, `prêmio pago uma vez (${delta[ganhador.player_id] / MIN} min × ${ganhador.payout})`)
    const perdedor = bets.find((b) => b.status === 'lost')
    assert(delta[perdedor.player_id] === 0, `quem perdeu a aposta não recebe (${delta[perdedor.player_id] / MIN} min)`)
    const [{ n }] = await q("SELECT count(*)::int AS n FROM arcade_matches WHERE duel_id = $1 AND mode = 'evento'", [duel.id])
    assert(n === 2, `uma partida registrada por lado (veio ${n})`)
  } finally {
    await cancelarEvento(ev)
  }
})

await test('fechamento do evento: duelo que ninguém jogou (decidido pelo rating) devolve as apostas, uma vez, e o Tempo volta', async () => {
  const ev = await criarEvento({ opens: -7200, closes: -3600, starts: -600, ends: 3600, locked: true })
  try {
    const [duel] = await q('INSERT INTO arcade_duels (event_id, slot, a_name, b_name, a_rating, b_rating) VALUES ($1, 1, $2, $3, 1200, 1000) RETURNING id', [ev, `Eva${sfx}`, `Fabi${sfx}`])
    const x0 = await tempoTotal(X.id)
    const y0 = await tempoTotal(Y.id)
    const bx = await X.arcade('bet', { duelId: duel.id, pick: `Eva${sfx}`, amount: 20 })
    const by = await Y.arcade('bet', { duelId: duel.id, pick: `Fabi${sfx}`, amount: 30 })
    assert(bx.status === 200 && by.status === 200, `apostas: ${bx.status} ${bx.text.slice(0, 150)} / ${by.status} ${by.text.slice(0, 150)}`)
    assert(x0 - (await tempoTotal(X.id)) === 20 * MIN && y0 - (await tempoTotal(Y.id)) === 30 * MIN, 'as apostas foram cobradas')
    const ganho = async (id) => Number((await q('SELECT coalesce(sum(ms), 0) AS v FROM tempo_ganhos WHERE player_id = $1', [id]).catch(() => [{ v: 0 }]))[0].v)
    const g0 = await ganho(X.id)

    // o evento acabou sem ninguém abrir a sala do confronto
    await q("UPDATE arcade_events SET ends_at = now() - interval '1 minute' WHERE id = $1", [ev])
    const gs = await Promise.all([X.view('bets'), Y.view('bets'), X.view('dashboard')])
    assert(gs.every((g) => g.status === 200), `consultas: ${gs.map((g) => g.status).join('/')}`)
    const [d] = await q('SELECT winner_name FROM arcade_duels WHERE id = $1', [duel.id])
    assert(d.winner_name === `Eva${sfx}`, `o confronto ganha dono pelo rating (veio ${d.winner_name})`)
    const bets = await q('SELECT player_id, amount, status, payout FROM arcade_bets WHERE duel_id = $1', [duel.id])
    assert(bets.length === 2 && bets.every((b) => b.status === 'returned' && b.payout === b.amount), `as duas apostas voltaram: ${JSON.stringify(bets)}`)
    assert((await tempoTotal(X.id)) === x0, `quem apostou no "vencedor" recebe só o que apostou (${((await tempoTotal(X.id)) - x0) / MIN} min)`)
    assert((await tempoTotal(Y.id)) === y0, `quem apostou no outro também recebe de volta (${((await tempoTotal(Y.id)) - y0) / MIN} min)`)
    assert((await ganho(X.id)) === g0, 'devolução não conta como Tempo ganho no Ranking')

    // mais consultas (inclusive simultâneas) não devolvem de novo
    const again = await Promise.all([X.view('bets'), Y.view('bets'), X.view('dashboard'), Y.view('dashboard')])
    assert((await tempoTotal(X.id)) === x0 && (await tempoTotal(Y.id)) === y0, 'devolvido uma vez só')
    const meu = again[0].json.history?.find((h) => h.amount === 20 && h.status === 'returned')
    assert(meu && meu.payout === 20, `o bilhete aparece como devolvido no painel: ${JSON.stringify(again[0].json.history?.slice(0, 3))}`)
    const [e2] = await q('SELECT resolved_at FROM arcade_events WHERE id = $1', [ev])
    assert(e2.resolved_at, 'evento resolvido')
  } finally {
    await cancelarEvento(ev)
  }
})

await test('apostas: com a partida do confronto em andamento a aposta é recusada sem cobrar', async () => {
  // qualquer sala que tenha sobrado de P e Q sai do caminho
  await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE status IN ('waiting', 'active') AND (a_id = ANY($1) OR b_id = ANY($1))", [[P.id, Q.id]])
  const ev = await criarEvento({ game: 'chess', opens: -7200, closes: -3600, starts: -600, ends: 3600, locked: true, reward: { score: 50 } })
  let roomId
  try {
    await q('INSERT INTO arcade_entries (event_id, name, player_id, rating) VALUES ($1, $2, $3, 1000), ($1, $4, $5, 1000)', [ev, P.name, P.id, Q.name, Q.id])
    const [duel] = await q('INSERT INTO arcade_duels (event_id, slot, a_name, b_name, a_rating, b_rating) VALUES ($1, 1, $2, $3, 1000, 1000) RETURNING id', [ev, P.name, Q.name])
    const jp = await P.arcade('duel', { eventId: ev })
    assert(jp.status === 200 && jp.json?.status === 'waiting', `P entra: ${jp.status} ${jp.text.slice(0, 200)}`)
    roomId = jp.json.id
    // um só esperando: a partida não começou, a aposta ainda vale
    const x0 = await tempoTotal(X.id)
    const antes = await X.arcade('bet', { duelId: duel.id, pick: P.name, amount: 10 })
    assert(antes.status === 200 && x0 - (await tempoTotal(X.id)) === 10 * MIN, `aposta antes do início: ${antes.status} ${antes.text.slice(0, 200)}`)
    const jq = await Q.arcade('duel', { eventId: ev })
    assert(jq.status === 200 && jq.json?.status === 'active' && jq.json.id === roomId, `Q entra: ${jq.status} ${jq.text.slice(0, 200)}`)
    const y0 = await tempoTotal(Y.id)
    const tarde = await Y.arcade('bet', { duelId: duel.id, pick: Q.name, amount: 10 })
    assert(tarde.status === 400 && /já começou/.test(tarde.json?.error ?? ''), `aposta com a sala em jogo deveria ser 400 (veio ${tarde.status} ${tarde.text.slice(0, 200)})`)
    assert((await tempoTotal(Y.id)) === y0, 'a aposta recusada não cobrou')
    const [{ n }] = await q('SELECT count(*)::int AS n FROM arcade_bets WHERE duel_id = $1', [duel.id])
    assert(n === 1, `só a aposta feita antes do início (veio ${n})`)
  } finally {
    if (roomId) await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE id = $1 AND status IN ('waiting', 'active')", [roomId]).catch(() => {})
    await cancelarEvento(ev)
  }
})

/* ------------------------------------------------------------- Melhor placar da semana */
await test('melhor placar da semana no painel ignora o treino', async () => {
  const st = await T.arcade('tutorial', { gameId: 'ink-run' })
  assert(st.status === 200 && st.json?.matchId && st.json.mode === 'treino', `treino: ${st.status} ${st.text.slice(0, 200)}`)
  const fin = await T.arcade('finish', { matchId: st.json.matchId, result: 'win', score: 999999 })
  assert(fin.status === 200 && fin.json?.ok === true, `fim do treino: ${fin.status} ${fin.text.slice(0, 200)}`)
  const [m] = await q('SELECT mode, score FROM arcade_matches WHERE id = $1', [st.json.matchId])
  assert(m.mode === 'treino' && m.score === 2500, `treino gravado com o teto (${JSON.stringify(m)})`)
  let d = await T.view('dashboard')
  assert(d.status === 200, `dashboard: ${d.status}`)
  assert(!d.json.me.best['ink-run'], `treino não vira melhor placar (veio ${d.json.me.best['ink-run']})`)
  assert(d.json.rankings['ink-run'].bestWeek === 0, `nem melhor semana (veio ${d.json.rankings['ink-run'].bestWeek})`)
  await q(
    `INSERT INTO arcade_matches (player_id, game_id, mode, opponent_name, opponent_rating, seed, started_at, finished_at, result, score, stats, points)
     VALUES ($1, 'ink-run', 'casual', 'Rival', 1000, 1, now() - interval '2 minutes', now(), 'win', 120, '{}'::jsonb, 64)`,
    [T.id],
  )
  d = await T.view('dashboard')
  assert(d.json.me.best['ink-run'] === 120, `melhor placar = a partida casual (veio ${d.json.me.best['ink-run']})`)
  assert(d.json.rankings['ink-run'].bestWeek === 64, `melhor semana = pontos da casual (veio ${d.json.rankings['ink-run'].bestWeek})`)
})

/* ------------------------------------------------------------- fim */
await q('UPDATE players SET is_test = true WHERE id = ANY($1)', [[P.id, Q.id]]).catch(() => {})
await db.end()
console.log(`\n${passed} ok, ${failures.length} falha(s)`)
if (failures.length) {
  console.log(failures.map((f) => `- ${f}`).join('\n'))
  process.exit(1)
}
