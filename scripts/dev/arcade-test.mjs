// Teste de servidor da Sala de Jogos (arcade). Roda no CI depois das capturas, contra o Postgres do workflow e o
// servidor em http://localhost:3000 → arcade-test.log.
// Uso local: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/arcade-test.mjs
// Cobre: inscrição em evento (sem 500; duas ao mesmo tempo entram; lista cheia recusa), partida casual curta não rende
// Tempo nem pontos, partida casual longa rende +3 min e pontos, Blefe em mesa de três (fila de 3/4, Javali com dois, só o
// próximo acusa, eliminação até sobrar um, queda, pagamento dos três lugares, visão sem cartas alheias, fora dos eventos), Fuga da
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

/* ------------------------------------------------------------- Blefe: mesa de três (máximo quatro) */
const estado = async (roomId) => (await sala(roomId)).state
const poe = (roomId, obj) => q('UPDATE arcade_rooms SET state = state || $2::jsonb WHERE id = $1', [roomId, JSON.stringify(obj)])
/** Passa a contagem e a revelação: a vez de agora já pode jogar. */
const solta = (roomId, extra = {}) => poe(roomId, { turnAt: Date.now() - 2000, holdUntil: Date.now() - 2000, ...extra })
/** Senta os jogadores, um por vez, numa mesa nova. Devolve a sala e quem ficou em cada assento. */
async function sentar(...quem) {
  await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE status = 'waiting' AND mode = 'casual' AND game_id = 'bluff'")
  const de = {}
  let ultima
  for (const [i, p] of quem.entries()) {
    ultima = await p.arcade('queue', { gameId: 'bluff' })
    assert(ultima.status === 200 && ultima.json.side === 'abcd'[i], `fila de ${p.name}: ${ultima.status} ${ultima.text.slice(0, 200)}`)
    assert(i === 0 || ultima.json.id === de.id, `${p.name} sentou em outra mesa`)
    de.id = ultima.json.id
    de['abcd'[i]] = p
  }
  return { roomId: de.id, de, ultima: ultima.json }
}
/** Mesa de três já em jogo: pula a espera pelo quarto, a contagem e põe a vez no assento "a". */
async function mesaDeTres(x, y, z) {
  const m = await sentar(x, y, z)
  assert(m.ultima.status === 'waiting' && m.ultima.fila.n === 3 && m.ultima.fila.comecaEm > m.ultima.serverNow, `com três a mesa espera um pouco pelo quarto: ${JSON.stringify(m.ultima.fila)}`)
  await q("UPDATE arcade_rooms SET state = jsonb_set(state, '{fila,t3}', to_jsonb($2::bigint)) WHERE id = $1", [m.roomId, Date.now() - 9000])
  const v = await x.arcade('room', { roomId: m.roomId })
  assert(v.json.status === 'active' && v.json.seats.length === 3, `a mesa de três começou: ${v.json.status} ${v.json.seats?.length}`)
  await iniciadaHa(m.roomId, 60)
  await solta(m.roomId, { turn: 'a' })
  return m
}
/** Quem está na vez joga uma carta. `verdade`: a mesa passa a pedir o valor dela antes. */
async function jogaCarta(m, verdade) {
  let s = await estado(m.roomId)
  const mao = s.hands[s.turn]
  const carta = verdade ? mao[0] : (mao.find((c) => c.r !== s.rk) ?? mao[0])
  if (verdade) await poe(m.roomId, { rk: carta.r })
  const v = await m.de[s.turn].arcade('room', { roomId: m.roomId, act: { type: 'bplay', ids: [carta.id], seq: s.seq } })
  assert(v.status === 200 && v.json.state.seq === s.seq + 1, `jogada de ${s.turn}: ${v.text.slice(0, 200)}`)
  return v.json
}
const chama = (m, lado, seq) => m.de[lado].arcade('room', { roomId: m.roomId, act: { type: 'bcall', seq } })
const largaMesa = async (m) => {
  for (const k of 'abcd') if (m.de[k]) await m.de[k].arcade('leave', { roomId: m.roomId }).catch(() => {})
}
/** Nada do que só o servidor sabe pode estar na resposta de um assento. */
function semCartasAlheias(v, lado, bruto, quem) {
  const txt = JSON.stringify(v)
  assert(v.seed === 0, `${quem}: seed deveria ser 0 (veio ${v.seed})`)
  assert(v.side === lado, `${quem}: assento ${v.side}`)
  assert(v.state && !('hands' in v.state) && !('pile' in v.state) && !('mesa' in v.state), `${quem}: estado bruto vazou (${Object.keys(v.state ?? {}).join(',')})`)
  assert(!txt.includes('"hands"') && !txt.includes('"pile"') && !txt.includes('"dealt"'), `${quem}: campo do servidor na resposta`)
  const ids = (h) => h.map((c) => c.id).sort((x, y) => x - y)
  assert(JSON.stringify(ids(v.state.me)) === JSON.stringify(ids(bruto.hands[lado])), `${quem}: a própria mão confere com o servidor`)
  for (const s of v.state.seats) {
    assert(JSON.stringify(Object.keys(s).sort()) === JSON.stringify(['bul', 'calls', 'hits', 'n', 'out', 'side']), `${quem}: assento com campo a mais (${Object.keys(s)})`)
    assert(s.n === bruto.hands[s.side].length, `${quem}: contagem da mão de ${s.side}`)
  }
  assert(!v.state.last || !('cards' in v.state.last), `${quem}: cartas da última jogada vazaram`)
  // as únicas cartas além da própria mão são as de uma jogada contestada, que a mesa inteira vê virar
  const reveladas = v.state.hist.filter((e) => e.t === 'call').flatMap((e) => e.cards.map((c) => c.id))
  const vistas = [...txt.matchAll(/\{"id":(\d+),"r":\d+,"s":\d+\}/g)].map((x) => Number(x[1]))
  const minhas = new Set(ids(v.state.me))
  assert(vistas.every((id) => minhas.has(id) || reveladas.includes(id)), `${quem}: carta alheia na resposta`)
}

await test('Blefe: a fila espera três; com quatro começa na hora; cada um só recebe a própria mão e o personagem dos outros', async () => {
  const m = await sentar(E, F, G)
  try {
    assert(m.ultima.status === 'waiting' && m.ultima.fila.n === 3 && m.ultima.fila.min === 3 && m.ultima.fila.max === 4, `três esperam o quarto: ${JSON.stringify(m.ultima.fila)}`)
    assert(m.ultima.fila.comecaEm - m.ultima.serverNow > 5000 && m.ultima.fila.javaliEm === null, `prazo da espera: ${JSON.stringify(m.ultima.fila)}`)
    const dois = await E.arcade('room', { roomId: m.roomId })
    assert(dois.json.status === 'waiting' && dois.json.seats.length === 3 && JSON.stringify(dois.json.state) === '{}', `quem espera vê a roda e nenhum estado: ${dois.text.slice(0, 200)}`)
    const quarto = await H.arcade('queue', { gameId: 'bluff' })
    m.de.d = H
    assert(quarto.json.id === m.roomId && quarto.json.status === 'active' && quarto.json.side === 'd', `com quatro começa na hora: ${quarto.json.status} ${quarto.json.side}`)
    const bruto = await estado(m.roomId)
    assert(['a', 'b', 'c', 'd'].every((k) => bruto.hands[k].length === 13), 'treze cartas para cada um dos quatro')
    semCartasAlheias(quarto.json, 'd', bruto, 'H ao sentar')
    for (const k of 'abc') {
      const v = await m.de[k].arcade('room', { roomId: m.roomId })
      semCartasAlheias(v.json, k, bruto, `${k} na consulta`)
      const nomes = v.json.seats.map((s) => s.name)
      assert(JSON.stringify(nomes) === JSON.stringify(['Persona e', 'Persona f', 'Persona g', 'Persona h']), `só personagens na roda: ${nomes}`)
      const contas = CONTAS.filter((c) => v.text.includes(S[c].name))
      assert(!contas.length, `nome de conta na mesa: ${contas}`)
      assert(v.json.seats.filter((s) => s.eu).length === 1 && v.json.seats.find((s) => s.eu).side === k, 'o próprio assento vem marcado')
    }
    // quem pede "Jogar" de novo volta para a mesma mesa
    const volta = await F.arcade('queue', { gameId: 'bluff' })
    assert(volta.json.id === m.roomId && volta.json.side === 'b', 'jogar de novo devolve a mesa em andamento')
  } finally {
    await largaMesa(m)
  }
})

await test('Blefe: dois na fila esperam; depois de um tempo o Javali senta como terceiro e joga a vez dele', async () => {
  const m = await sentar(E, F)
  try {
    assert(m.ultima.status === 'waiting' && m.ultima.fila.n === 2 && m.ultima.fila.javaliEm - m.ultima.serverNow > 15_000, `dois esperam: ${JSON.stringify(m.ultima.fila)}`)
    let v = await E.arcade('room', { roomId: m.roomId })
    assert(v.json.status === 'waiting', 'antes do prazo, nada de máquina')
    await q("UPDATE arcade_rooms SET state = jsonb_set(state, '{fila,t2}', to_jsonb($2::bigint)) WHERE id = $1", [m.roomId, Date.now() - 21_000])
    v = await F.arcade('room', { roomId: m.roomId })
    assert(v.json.status === 'active' && v.json.seats.length === 3, `a mesa começou com três: ${v.json.status}`)
    const j = v.json.seats[2]
    assert(j.bot === true && j.npc === 'javali' && j.name === null && j.pid === null, `o terceiro é o Javali: ${JSON.stringify(j)}`)
    const r = await sala(m.roomId)
    assert(r.a_id === E.id && r.b_id === F.id && r.state.mesa[2].id === null, 'a máquina não ocupa conta de ninguém')
    // a vez do Javali: ele joga sozinho, dentro das regras, alguns segundos depois
    await iniciadaHa(m.roomId, 3)
    await solta(m.roomId, { turn: 'c', turnAt: Date.now() - 8000, holdUntil: Date.now() - 8000 })
    v = await E.arcade('room', { roomId: m.roomId })
    const ev = v.json.state.ev
    assert(ev?.t === 'play' && ev.side === 'c' && ev.n >= 1 && ev.n <= 4 && !ev.auto, `o Javali jogou: ${JSON.stringify(ev)}`)
    assert(v.json.state.turn === 'a' && v.json.state.next === 'b', `a vez seguiu a roda: ${v.json.state.turn}`)
    semCartasAlheias(v.json, 'a', await estado(m.roomId), 'E com o Javali')
    // partida curta demais: quem desiste perde e ninguém recebe nada; a mesa segue para quem ficou
    const e0 = await tempoTotal(E.id)
    const sai = await E.arcade('leave', { roomId: m.roomId })
    assert(sai.json.saiu === true && sai.json.status === 'active' && sai.json.finish?.result === 'loss' && sai.json.result.mine.awarded === 0, `E desistiu: ${JSON.stringify([sai.json.status, sai.json.finish?.result, sai.json.result?.mine?.awarded])}`)
    v = await F.arcade('room', { roomId: m.roomId })
    assert(v.json.status === 'active' && v.json.seats[0].side === 'a' && v.json.state.seats[0].out === 'desistência' && v.json.finish === null, 'F continua jogando contra o Javali')
    const fim = await F.arcade('leave', { roomId: m.roomId })
    assert(fim.json.status === 'finished' && fim.json.result.winner === 'c' && fim.json.finish.result === 'loss', `sem ninguém, o Javali fica com a mesa: ${fim.json.status} ${fim.json.result?.winner}`)
    assert(fim.json.result.places.map((p) => p.side).join('') === 'cba', `colocação: ${JSON.stringify(fim.json.result.places)}`)
    assert((await tempoTotal(E.id)) === e0, 'partida curta não rende Tempo')
    const [{ n }] = await q('SELECT count(*)::int AS n FROM arcade_matches WHERE seed = $1 AND game_id = $2', [r.seed, 'bluff'])
    assert(n === 2, `só os dois jogadores têm partida anotada (veio ${n})`)
  } finally {
    await largaMesa(m)
  }
})

await test('Blefe: mesa de três até sobrar um; só o próximo acusa; três balas perdidas tiram da mesa; vitória, segundo e derrota pagos', async () => {
  const m = await mesaDeTres(A, B, C)
  try {
    const antes = { a: await tempoTotal(A.id), b: await tempoTotal(B.id), c: await tempoTotal(C.id) }
    const [w0] = await q('SELECT coalesce(sum(wins), 0)::int AS n FROM arcade_week_scores WHERE player_id = ANY($1)', [[A.id, B.id, C.id]])
    // "c" duvida três vezes de jogadas verdadeiras de "b"
    for (let i = 1; i <= 3; i++) {
      await jogaCarta(m, true)
      const jb = await jogaCarta(m, true)
      assert(jb.state.turn === 'c' && jb.state.last.side === 'b', `depois de b, a vez é de c (${jb.state.turn})`)
      // "a" não é o próximo: a acusação dele não vale
      const fura = await chama(m, 'a', jb.state.seq)
      assert(fura.json.state.seq === jb.state.seq && fura.json.state.last?.side === 'b', 'quem não é o próximo não acusa')
      const c = await chama(m, 'c', jb.state.seq)
      const ev = c.json.state.hist.find((e) => e.t === 'call' && e.seq === jb.state.seq + 1)
      assert(ev && ev.truth && ev.caller === 'c' && ev.liar === 'b' && ev.loser === 'c' && ev.left === 3 - i, `acusação ${i}: ${JSON.stringify(ev)}`)
      semCartasAlheias(c.json, 'c', await estado(m.roomId), `c depois da acusação ${i}`)
      if (i < 3) {
        assert(c.json.saiu === false && c.json.state.turn === 'c' && c.json.state.seats[2].bul === 3 - i, `c segue com ${3 - i} bala(s)`)
        await solta(m.roomId)
        await jogaCarta(m, false)
      } else {
        const sai = c.json.state.ev
        assert(sai.t === 'out' && sai.side === 'c' && sai.why === 'balas' && sai.seq === ev.seq + 1, `a terceira bala tira da mesa: ${JSON.stringify(sai)}`)
        assert(c.json.saiu === true && c.json.status === 'active' && c.json.state.me.length === 0, `c saiu e a mesa continua (${c.json.status})`)
        assert(c.json.finish?.result === 'loss' && c.json.result.mine.result === 'loss' && c.json.result.places === null, `c já tem a derrota: ${JSON.stringify(c.json.finish)}`)
        assert(c.json.state.turn === 'a' && c.json.state.winner === null, `a vez passa para o próximo de pé (${c.json.state.turn})`)
      }
    }
    // quem saiu pode entrar noutra fila; a mesa antiga não o chama de volta
    const outra = await C.arcade('queue', { gameId: 'bluff' })
    assert(outra.json.id !== m.roomId && outra.json.status === 'waiting', `C abre outra fila: ${outra.json.id === m.roomId ? 'a mesma mesa' : outra.json.status}`)
    await C.arcade('leave', { roomId: outra.json.id })
    const olha = await C.arcade('room', { roomId: m.roomId })
    assert(olha.status === 200 && olha.json.saiu === true && olha.json.state.me.length === 0, 'quem saiu ainda pode ver a mesa, sem cartas')
    // agora "b" duvida três vezes de "a": a roda pula o assento vazio
    await solta(m.roomId)
    let ultimo
    for (let i = 1; i <= 3; i++) {
      const ja = await jogaCarta(m, true)
      assert(ja.state.turn === 'b' && ja.state.seats[2].out === 'balas', `a roda pula c (${ja.state.turn})`)
      ultimo = await chama(m, 'b', ja.state.seq)
      if (i < 3) {
        await solta(m.roomId)
        const jb = await jogaCarta(m, false)
        assert(jb.state.turn === 'a', `de b a vez volta para a (${jb.state.turn})`)
      }
    }
    const fb = ultimo.json
    assert(fb.status === 'finished' && fb.result.winner === 'a' && fb.result.reason === 'último de pé', `fim: ${fb.status} ${fb.result?.winner} ${fb.result?.reason}`)
    assert(fb.result.places.map((p) => `${p.side}:${p.result}`).join(' ') === 'a:win b:draw c:loss', `colocação: ${JSON.stringify(fb.result.places)}`)
    assert(fb.finish.result === 'draw' && fb.finish.timeGainMin === 1, `o segundo recebe o que era o empate: ${JSON.stringify(fb.finish)}`)
    const fa = (await A.arcade('room', { roomId: m.roomId })).json
    assert(fa.finish.result === 'win' && fa.finish.timeGainMin === 3 && fa.state.winner === 'a' && fa.state.places.join('') === 'abc', `o último de pé vence: ${JSON.stringify(fa.finish)}`)
    const ganho = { a: (await tempoTotal(A.id)) - antes.a, b: (await tempoTotal(B.id)) - antes.b, c: (await tempoTotal(C.id)) - antes.c }
    assert(ganho.a === 3 * MIN && ganho.b === MIN && ganho.c === 0, `Tempo: ${JSON.stringify(ganho)}`)
    const { seed } = await sala(m.roomId)
    const partidas = await q("SELECT player_id, result, points FROM arcade_matches WHERE seed = $1 AND game_id = 'bluff' AND mode = 'casual'", [seed])
    const de = (p) => partidas.find((x) => x.player_id === p.id)
    assert(partidas.length === 3 && de(A).result === 'win' && de(B).result === 'draw' && de(C).result === 'loss', `histórico: ${JSON.stringify(partidas)}`)
    assert(de(A).points > de(B).points && de(B).points > 0 && de(C).points > 0, `pontos de ranking: ${JSON.stringify(partidas.map((x) => x.points))}`)
    const [w1] = await q('SELECT coalesce(sum(wins), 0)::int AS n FROM arcade_week_scores WHERE player_id = ANY($1)', [[A.id, B.id, C.id]])
    assert(w1.n - w0.n === 1, `no ranking, vitória só para o último de pé (veio ${w1.n - w0.n})`)
    // consultar de novo não paga de novo
    await A.arcade('room', { roomId: m.roomId })
    await B.arcade('leave', { roomId: m.roomId })
    assert((await tempoTotal(A.id)) - antes.a === 3 * MIN && (await tempoTotal(B.id)) - antes.b === MIN, 'pagamento uma vez só')
  } finally {
    await largaMesa(m)
  }
})

await test('Blefe: quem perde a disputa leva a mesa inteira, o pedido repetido não joga duas vezes, e mão vazia aceita encerra a partida', async () => {
  const m = await mesaDeTres(E, F, G)
  try {
    // seis jogadas de uma carta que não é a pedida: a última é mentira
    let v
    let ultima
    for (let i = 0; i < 6; i++) {
      const s = await estado(m.roomId)
      ultima = { lado: s.turn, act: { type: 'bplay', ids: [(s.hands[s.turn].find((c) => c.r !== s.rk) ?? s.hands[s.turn][0]).id], seq: s.seq } }
      v = await m.de[s.turn].arcade('room', { roomId: m.roomId, act: ultima.act })
      assert(v.json.state.seq === i + 1 && v.json.state.pileN === i + 1 && v.json.state.hist.length === i + 1, `jogada ${i + 1}: ${v.text.slice(0, 160)}`)
    }
    const outra = await m.de[ultima.lado].arcade('room', { roomId: m.roomId, act: ultima.act })
    assert(outra.json.state.seq === 6 && outra.json.state.pileN === 6, 'o pedido repetido não conta')
    const s = await estado(m.roomId)
    assert(ultima.lado === 'c' && s.turn === 'a', 'a roda deu duas voltas')
    const velho = await chama(m, 'a', 3)
    assert(velho.json.state.seq === 6, 'chamada com lance velho não vale')
    const c = await chama(m, 'a', 6)
    const ev = c.json.state.ev
    assert(ev.t === 'call' && !ev.truth && ev.loser === 'c' && ev.taken === 6 && ev.bullet === 'back', `revelação: ${JSON.stringify(ev)}`)
    let d = await estado(m.roomId)
    assert(d.hands.c.length === s.hands.c.length + 6 && d.pile.length === 0 && d.bul.a === 3, `a mesa inteira foi para quem mentiu (${d.hands.c.length})`)
    assert(d.hands.a.length + d.hands.b.length + d.hands.c.length === 52, 'nenhuma carta queima')
    // "a" fica com uma carta só, joga e esvazia a mão; "b", o próximo, aceita
    await solta(m.roomId, { hands: { ...d.hands, a: d.hands.a.slice(0, 1) } })
    const ja = await jogaCarta(m, true)
    assert(ja.state.seats[0].n === 0 && ja.state.turn === 'b' && ja.state.winner === null, 'mão vazia ainda depende do próximo')
    const furo = await m.de.c.arcade('room', { roomId: m.roomId, act: { type: 'bpass', seq: ja.state.seq } })
    assert(furo.json.status === 'active', 'só o próximo aceita ou duvida')
    const fim = await m.de.b.arcade('room', { roomId: m.roomId, act: { type: 'bpass', seq: ja.state.seq } })
    assert(fim.json.status === 'finished' && fim.json.result.winner === 'a' && fim.json.result.reason === 'blefe aceito', `fim: ${fim.json.status} ${fim.json.result?.reason}`)
    d = await estado(m.roomId)
    const segundo = d.hands.b.length <= d.hands.c.length ? 'b' : 'c'
    assert(fim.json.result.places[1].side === segundo && fim.json.result.places[1].result === 'draw' && fim.json.result.places[2].result === 'loss', `segundo = a menor mão: ${JSON.stringify(fim.json.result.places)}`)
  } finally {
    await largaMesa(m)
  }
})

await test('Blefe: sala de dois criada antes das mesas (casual ou de evento) continua até o fim, sem prêmio de segundo', async () => {
  // o estado como o servidor antigo gravava: só os assentos a e b, sem a lista da mesa
  const cartas = Array.from({ length: 52 }, (_, i) => ({ id: i, r: i % 13, s: Math.floor(i / 13) }))
  const par = (v) => ({ a: v, b: v })
  const velho = { hands: { a: cartas.filter((c) => c.id % 2 === 0), b: cartas.filter((c) => c.id % 2 === 1) }, pile: [], last: null, turn: 'a', rk: 0, bul: par(3), turnAt: Date.now() - 2000, holdUntil: Date.now() - 2000, seq: 0, ev: null, winner: null, calls: par(0), hits: par(0), caught: par(0) }
  const [r] = await q(
    `INSERT INTO arcade_rooms (game_id, mode, seed, status, a_id, a_name, a_rating, b_id, b_name, b_rating, b_seen, started_at, state)
     VALUES ('bluff', 'casual', 4242, 'active', $1, $2, 1000, $3, $4, 1000, now(), now() - interval '60 seconds', $5::jsonb) RETURNING id`,
    [G.id, G.name, H.id, H.name, JSON.stringify(velho)],
  )
  const m = { roomId: r.id, de: { a: G, b: H } }
  try {
    const v = await G.arcade('room', { roomId: r.id })
    assert(v.status === 200 && v.json.seats.length === 2 && v.json.state.seats.length === 2 && v.json.state.me.length === 26, `a sala antiga abre como mesa de dois: ${v.text.slice(0, 200)}`)
    semCartasAlheias(v.json, 'a', await estado(r.id), 'G na sala antiga')
    const j = await jogaCarta(m, true)
    assert(j.state.turn === 'b', 'a vez alterna entre os dois')
    const volta = await H.arcade('queue', { gameId: 'chess' })
    assert(volta.json.id === r.id && volta.json.side === 'b', '"Jogar" devolve a sala antiga a quem está nela')
    const fim = await H.arcade('leave', { roomId: r.id })
    assert(fim.json.status === 'finished' && fim.json.finish.result === 'loss' && fim.json.result.winner === 'a', `desistência: ${fim.json.status} ${fim.json.finish?.result}`)
    const g = await G.arcade('room', { roomId: r.id })
    assert(g.json.finish.result === 'win' && g.json.result.places.map((p) => p.result).join() === 'win,loss', `em sala de dois não há segundo premiado: ${JSON.stringify(g.json.result.places)}`)
  } finally {
    await largaMesa(m)
  }
})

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
    // quem está longe e diz que está encostado não passa: não dá tempo de ter corrido até lá
    // (a posição entra direto no banco, na hora: numa máquina lenta os pedidos acima dariam tempo de correr de verdade)
    await q(`UPDATE arcade_rooms SET ${dono}_live = $2 WHERE id = $1`, [roomId, { x: 8.5, y: 0, h: 0, t: Date.now() }])
    v = await quem(dono).arcade('room', { roomId, act: { type: 'tag', x: 0, y: 0 } })
    assert(v.json.state.holder === dono, 'salto não passa a bomba')
    await sleep(700)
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
await test('queda no Blefe: o servidor joga a vez de quem caiu e o tira da mesa; soluço de rede não tira; a partida dos outros segue', async () => {
  const m = await mesaDeTres(E, F, G)
  const visto = (lado, seg) => (lado === 'c' ? q("UPDATE arcade_rooms SET a_live = coalesce(a_live, '{}'::jsonb) || jsonb_build_object('c', $2::bigint) WHERE id = $1", [m.roomId, Date.now() - seg * 1000]) : caiHa(m.roomId, lado, seg))
  try {
    // presente: a vez de "a" espera os 25 s
    await solta(m.roomId, { turn: 'a', turnAt: Date.now() - 6000, holdUntil: Date.now() - 6000 })
    let v = await F.arcade('room', { roomId: m.roomId })
    assert(v.json.state.turn === 'a' && v.json.seats[0].fora === null, 'presente: ainda é a vez dele')
    // soluço de 8 s: o servidor joga a vez, mas ele continua na mesa
    await visto('a', 8)
    v = await F.arcade('room', { roomId: m.roomId })
    assert(v.json.state.ev.t === 'play' && v.json.state.ev.auto && v.json.state.turn === 'b' && v.json.state.seats[0].out === null, `soluço: ${JSON.stringify(v.json.state.ev)}`)
    assert(v.json.seats[0].fora > 30_000, `os outros são avisados da queda (${v.json.seats[0].fora})`)
    await E.arcade('room', { roomId: m.roomId })
    // "c" cai de vez (assento que não tem coluna na tabela): na vez dele o servidor joga e ele sai
    await jogaCarta(m, false)
    await visto('c', 20)
    await solta(m.roomId, { turnAt: Date.now() - 6000, holdUntil: Date.now() - 6000 })
    v = await E.arcade('room', { roomId: m.roomId })
    const [joga, sai] = v.json.state.hist.slice(-2)
    assert(joga.t === 'play' && joga.side === 'c' && joga.auto && sai.t === 'out' && sai.side === 'c' && sai.why === 'queda', `jogou por ele e tirou: ${JSON.stringify([joga, sai])}`)
    assert(v.json.status === 'active' && v.json.state.turn === 'a' && v.json.state.last === null && v.json.state.pileN > 0, `a mesa segue com dois (${v.json.state.turn})`)
    const volta = await G.arcade('room', { roomId: m.roomId })
    assert(volta.json.saiu === true && volta.json.finish?.result === 'loss', 'quem caiu encontra a derrota ao voltar')
    // fora da vez, quem some por 45 s também sai; sobrando um, ele vence, e quem caiu não leva o prêmio do segundo
    await jogaCarta(m, false)
    await visto('a', 46)
    v = await F.arcade('room', { roomId: m.roomId })
    assert(v.json.status === 'finished' && v.json.result.winner === 'b' && v.json.finish.result === 'win', `quem ficou vence: ${v.json.status} ${v.json.result?.winner}`)
    assert(v.json.result.places.map((p) => `${p.side}:${p.result}`).join(' ') === 'b:win a:loss c:loss', `quem caiu não é premiado: ${JSON.stringify(v.json.result.places)}`)
  } finally {
    await largaMesa(m)
  }
})
await test('Blefe fora dos eventos e das apostas: evento antigo é cancelado, a aposta volta inteira e nada novo é aceito', async () => {
  const ev = await criarEvento({ game: 'bluff', opens: -7200, closes: -3600, starts: -600, ends: 7200, locked: true })
  const aberto = await criarEvento({ game: 'bluff', opens: -60, closes: 3600, starts: 7200, ends: 9000 })
  try {
    const [duel] = await q('INSERT INTO arcade_duels (event_id, slot, a_name, b_name, a_rating, b_rating) VALUES ($1, 1, $2, $3, 1000, 1000) RETURNING id', [ev, P.name, Q.name])
    await q("INSERT INTO arcade_bets (duel_id, player_id, pick_name, amount, odds) VALUES ($1, $2, $3, 30, 1.8)", [duel.id, X.id, P.name])
    const x0 = await tempoTotal(X.id)
    const nova = await Y.arcade('bet', { duelId: duel.id, pick: P.name, amount: 10 })
    assert(nova.status === 400 && /saiu/.test(nova.json.error), `aposta nova recusada: ${nova.status} ${nova.text.slice(0, 120)}`)
    const insc = await Y.arcade('register', { eventId: aberto })
    assert(insc.status === 400 && /saiu/.test(insc.json.error), `inscrição recusada: ${insc.status} ${insc.text.slice(0, 120)}`)
    const entra = await P.arcade('duel', { eventId: ev })
    assert(entra.status === 400, `ninguém começa confronto de Blefe: ${entra.status} ${entra.text.slice(0, 120)}`)
    const painel = await X.view('dashboard')
    assert(painel.status === 200 && !painel.json.events.some((e) => e.id === ev || e.id === aberto), 'os eventos de Blefe somem da agenda')
    const [e] = await q('SELECT cancelled, resolved_at FROM arcade_events WHERE id = $1', [ev])
    const [b] = await q('SELECT status, payout FROM arcade_bets WHERE duel_id = $1', [duel.id])
    assert(e.cancelled && e.resolved_at && b.status === 'returned' && b.payout === 30, `cancelado e devolvido: ${JSON.stringify([e, b])}`)
    assert((await tempoTotal(X.id)) - x0 === 30 * MIN, `os 30 min voltaram (veio ${((await tempoTotal(X.id)) - x0) / MIN})`)
    await X.view('bets')
    assert((await tempoTotal(X.id)) - x0 === 30 * MIN, 'devolução uma vez só')
  } finally {
    await cancelarEvento(ev)
    await cancelarEvento(aberto)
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

/* ------------------------------------------------------------- Os três Javalis do treino */
await test('treino: cada Javali tem a sua força, nível inventado vira o Sonolento, e só vitória conta no cartaz dele', async () => {
  const antes = (await T.view('dashboard')).json.me.javalis['hot-bomb'] ?? [0, 0, 0]
  for (const [nivel, forca, result] of [[0, 1000, 'win'], [1, 1400, 'loss'], [2, 1800, 'win'], [9, 1000, 'loss'], ['x', 1000, 'loss']]) {
    const s = await T.arcade('tutorial', { gameId: 'hot-bomb', nivel })
    assert(s.status === 200 && s.json.opponent.rating === forca, `nível ${nivel}: ${s.status} força ${s.json?.opponent?.rating}`)
    const f = await T.arcade('finish', { matchId: s.json.matchId, result, score: 100 })
    assert(f.status === 200 && f.json.awarded === 0 && f.json.timeGainMin === 0, `treino não paga nada: ${f.text.slice(0, 160)}`)
  }
  const depois = (await T.view('dashboard')).json.me.javalis['hot-bomb']
  assert(depois.map((n, i) => n - antes[i]).join() === '1,0,1', `vitórias por Javali: ${antes} → ${depois}`)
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
