// Teste de servidor d'O Retorno à Catedral: espera depois da fuga, ordem dos passos, idade, equipe sem espera e catacumba travada.
// Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/cerise-test.mjs
import { randomUUID } from 'node:crypto'
import pg from 'pg'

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

function internalEmail(name) {
  return `u${Buffer.from(name.toLowerCase(), 'utf8').toString('hex')}@jogador.devo`
}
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
  record(body) {
    return this.post('/api/record', body)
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
    await new Promise((ok) => setTimeout(ok, 11_000))
  }
  if (r.status !== 200) throw new Error(`cadastro de ${name} falhou: ${r.status} ${r.text.slice(0, 200)}`)
  const [p] = await q('SELECT id, role, supervisor_id FROM players WHERE lower(name) = lower($1)', [name])
  s.id = p.id
  s.role = p.role
  return s
}
const ok200 = (r, what) => assert(r.status === 200, `${what}: ${r.status} ${r.text.slice(0, 300)}`)
const eq = (a, b, what) => assert(JSON.stringify(a) === JSON.stringify(b), `${what}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`)
const sfx = Date.now().toString(36).slice(-6)

let p, o
const post = (s, b) => s.post('/api/catedral', b)
const passo = (s, b) => post(s, { action: 'retorno', ...b })
const le = async (s) => { const r = await s.get('/api/catedral?retorno'); ok200(r, 'retorno'); return r.json.retorno }
const nega = (r, st, what) => assert(r.status === st, `${what}: esperava ${st}, veio ${r.status} ${r.text.slice(0, 160)}`)
const abre = (s) => q("INSERT INTO player_unlocks (player_id, flag, source) SELECT $1, f, 'owner' FROM unnest(ARRAY['galo_casa']) f ON CONFLICT DO NOTHING", [s.id])
const oculto = (s, d) => q("INSERT INTO casa_visitas (player_id, npc, resultado, detalhe) VALUES ($1, 'caminho-oculto', 'ignorou', $2::jsonb) ON CONFLICT (player_id, npc) DO UPDATE SET detalhe = EXCLUDED.detalhe", [s.id, JSON.stringify(d)])
const visitou = (s) => q("INSERT INTO casa_visitas (player_id, npc, resultado, detalhe) VALUES ($1, 'catedral', 'atendeu', '{}'::jsonb) ON CONFLICT (player_id, npc) DO UPDATE SET resultado = 'atendeu'", [s.id])
const idade = (s, n) => q("INSERT INTO player_saves (player_id, data) VALUES ($1, $2::jsonb) ON CONFLICT (player_id) DO UPDATE SET data = EXCLUDED.data", [s.id, JSON.stringify(n === null ? { profile: {} } : { profile: { age: n } })])

await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-CR${c}`
  for (const [c, r] of [['OW', 'owner'], ['J1', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste cerise'])
  o = await signUp(`CerOwn${sfx}`, cod('OW'))
  p = await signUp(`CerJog${sfx}`, cod('J1'))
  await abre(p); await abre(o); await visitou(p)
})
await test('quem ainda não escapou não tem carta nem cena', async () => {
  eq((await le(p)).fase, '', 'fase'); nega(await passo(p, { passo: 'leu' }), 409, 'ler sem ter escapado')
})
await test('a primeira fuga traz a carta na hora', async () => {
  const a = randomUUID(), b = randomUUID()
  ok200(await post(p, { action: 'oculto.entra', idem: a }), 'entra'); ok200(await post(p, { action: 'oculto.fim', idem: a, como: 'fuga' }), 'fuga')
  const r = await le(p); eq(r.fase, 'carta', 'fase'); eq(r.abreMs, 0, 'sem espera na fase de testes')
  nega(await post(p, { action: 'oculto.entra', idem: b }), 409, 'catacumba com a carta por abrir')
})
await test('quem morreu na cena do padre também recebe a carta; quem só começou, não', async () => {
  await oculto(p, { visto: true, travessia: 'x' }); eq((await le(p)).fase, '', 'no meio da cena')
  await oculto(p, { visto: true, mao: true, morteEm: Date.now() })
  nega(await post(p, { action: 'oculto.livro' }), 403, 'o livro antes do fim')
  eq((await le(p)).fase, 'carta', 'fase')
  for (const [b, st] of [[{ passo: 'fim' }, 409], [{ passo: 'x' }, 400], [{ passo: 'marco', marco: 9 }, 400]]) nega(await passo(p, b), st, JSON.stringify(b))
  ok200(await passo(p, { passo: 'leu' }), 'leu'); ok200(await passo(p, { passo: 'marco', marco: 2 }), 'marco 2')
  eq((await passo(p, { passo: 'marco', marco: 1 })).json.retorno.marco, 2, 'não volta atrás')
})
await test('só quem declarou 18 anos ou mais ouve tudo', async () => {
  for (const [n, v] of [[null, false], [17, false], [18, true]]) { await idade(p, n); eq((await le(p)).adulto, v, `idade ${n}`) }
})
await test('o fim vale uma vez e fica', async () => {
  ok200(await passo(p, { passo: 'marco', marco: 3 }), 'marco 3')
  for (const r of await Promise.all([1, 2, 3].map(() => passo(p, { passo: 'fim' })))) { ok200(r, 'fim'); eq(r.json.retorno.fase, 'fim', 'fase') }
  eq((await q("SELECT count(*)::int n FROM casa_visitas WHERE player_id = $1 AND npc = 'cerise'", [p.id]))[0].n, 1, 'uma linha')
  nega(await post(p, { action: 'oculto.entra', idem: randomUUID() }), 409, 'não há mais do que correr')
  ok200(await post(p, { action: 'oculto.livro' }), 'o livro abre para quem não chegou correndo')
})
await test('a equipe entra na hora', async () => {
  await oculto(o, { visto: true, berco: true, fugaEm: Date.now() }); eq((await le(o)).fase, 'carta', 'fase da equipe')
})
for (const s of [p, o]) if (s) await q('DELETE FROM casa_visitas WHERE player_id = $1', [s.id])
await db.end()
console.log(`\n${passed} ok, ${failures.length} falhas${failures.length ? ': ' + failures.join(', ') : ''}`)
process.exit(failures.length ? 1 : 0)
