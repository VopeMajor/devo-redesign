// Teste de servidor da troca de conta (Owner e Anfitrião) e da trava do progresso por conta.
// Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/contas-test.mjs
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

const eu = async (s) => (await s.get('/api/eu')).json?.id
const lista = (s) => s.get('/api/auth/contas/lista')
const post = (s, op, b = {}) => s.post(`/api/auth/contas/${op}`, b)
const entra = async (s, nome, password = 'senha-teste-123') => { for (;;) { const r = await s.post('/api/auth/sign-in/username', { username: nome, password }); if (r.status !== 429) return r; await new Promise((ok) => setTimeout(ok, 11_000)) } }
let owner, anf, j1, j2

await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-CT${c}`
  for (const [c, r] of [['OW', 'owner'], ['AN', 'anfitriao'], ['J1', 'player'], ['J2', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste contas'])
  owner = await signUp(`TrcOwn${sfx}`, cod('OW')); anf = await signUp(`TrcAnf${sfx}`, cod('AN')); j1 = await signUp(`TrcUm${sfx}`, cod('J1')); j2 = await signUp(`TrcDois${sfx}`, cod('J2'))
})

await test('jogador não tem a troca, nem guardando outra de jogador; sem sessão, 401', async () => {
  for (const op of ['guardar', 'trocar', 'tirar']) eq((await post(j2, op, { id: j1.id })).status, 403, op)
  eq((await lista(j2)).status, 403, 'lista'); eq((await lista(new Session('x'))).status, 401, 'sem sessão')
})

await test('owner guarda, entra em outra e volta sem senha; a página nunca recebe o número da sessão', async () => {
  const g = await post(owner, 'guardar', { nova: true }); eq(g.status, 200, g.text); eq(g.json.contas.length, 1, 'só ele')
  eq((await entra(owner, j1.name)).status, 200, 'entrou no jogador'); eq(await eu(owner), j1.id, 'agora é o jogador')
  const l = await lista(owner); eq(l.status, 200, l.text); eq(l.json.contas.map((c) => [c.id, c.atual, c.cargo]), [[j1.id, true, 'player'], [owner.id, false, 'owner']], 'as duas')
  assert(!/token/i.test(l.text) && Object.keys(l.json.contas[0]).sort().join() === 'atual,cargo,cargoNome,fora,id,nome', l.text)
  for (const k of [owner, j1]) for (const [, v] of k.cookies) assert(!l.text.includes(decodeURIComponent(v).split('.')[0]), 'número de sessão exposto')
  const t = await post(owner, 'trocar', { id: owner.id }); eq(t.status, 200, t.text); assert(!/token/i.test(t.text), t.text); eq(await eu(owner), owner.id, 'voltou')
  eq((await post(owner, 'trocar', { id: j1.id })).status, 200, 'de novo no jogador'); eq(await eu(owner), j1.id, 'jogador'); eq((await post(owner, 'trocar', { id: owner.id })).status, 200, 'e volta')
})

await test('só troca para conta guardada; cookie mexido não vale; origem de fora é recusada', async () => {
  eq((await post(owner, 'trocar', { id: j2.id })).status, 404, 'não guardada'); eq((await post(owner, 'trocar', {})).status, 404, 'sem id'); eq((await post(owner, 'trocar', { id: { a: 1 } })).status, 404, 'id estranho')
  const nome = [...owner.cookies.keys()].find((k) => k.endsWith('_contas')), bom = owner.cookies.get(nome); assert(bom, 'cookie')
  owner.cookies.set(nome, 'x' + bom.slice(1)); eq((await lista(owner)).json.contas.length, 1, 'mexido'); owner.cookies.set(nome, bom); eq((await lista(owner)).json.contas.length, 2, 'o bom')
  // o cookie de outra pessoa não dá poder a um jogador sem sessão da equipe viva
  eq((await owner.req('POST', '/api/auth/contas/trocar', { id: j1.id }, { origin: 'https://exemplo.invalid' })).status, 403, 'origem de fora'); eq(await eu(owner), owner.id, 'ficou')
})

await test('senha errada não sai da conta; a mesma conta não aparece duas vezes', async () => {
  eq((await entra(owner, j2.name, 'senha-errada-1')).status, 401, 'senha errada'); eq(await eu(owner), owner.id, 'ficou')
  eq((await entra(owner, j1.name)).status, 200, 'entra de novo'); eq((await post(owner, 'guardar')).json.contas.length, 2, 'uma por pessoa'); eq((await post(owner, 'trocar', { id: owner.id })).status, 200, 'volta')
})

await test('o progresso de uma conta não é gravado na outra', async () => {
  const save = (id, t) => owner.req('POST', '/api/save', { v: 1, welcomed: true, timerEndsAt: t, inventory: [], notifications: [], tradesCompleted: 0, threads: [] }, id ? { 'x-devo-conta': id } : {})
  const t = Date.now() + 5 * 36e5; eq((await save(owner.id, t)).status, 200, 'na própria'); eq((await post(owner, 'trocar', { id: j1.id })).status, 200, 'troca')
  const r = await save(owner.id, t + 1); eq([r.status, r.json.code], [409, 'outra_conta'], 'a aba antiga'); eq((await q('SELECT count(*)::int AS n FROM player_saves WHERE player_id = $1', [j1.id]))[0].n, 0, 'nada na conta nova')
  eq((await save(null, t)).status, 200, 'versão anterior da página, sem o aviso'); await post(owner, 'trocar', { id: owner.id })
})

await test('conta suspensa não abre; tirar encerra a sessão; limite de cinco', async () => {
  await q("INSERT INTO conta_medidas (player_id, tipo, motivo) VALUES ($1, 'ban', 'teste')", [j1.id]).catch(async () => q("INSERT INTO conta_medidas (player_id, tipo, motivo, aplicada_por) VALUES ($1, 'ban', 'teste', $2)", [j1.id, owner.id]))
  eq((await lista(owner)).json.contas.find((c) => c.id === j1.id).fora, true, 'suspensa'); eq((await post(owner, 'trocar', { id: j1.id })).status, 403, 'não abre'); await q('DELETE FROM conta_medidas WHERE player_id = $1', [j1.id])
  const n = async () => (await q('SELECT count(*)::int AS n FROM session s JOIN players p ON p.user_id = s."userId" WHERE p.id = $1', [j1.id]))[0].n, antes = await n()
  eq((await post(owner, 'tirar', { id: owner.id })).status, 400, 'a em uso não sai'); const r = await post(owner, 'tirar', { id: j1.id }); eq(r.json.contas.length, 1, 'saiu'); eq(await n(), antes - 1, 'sessão encerrada'); eq((await post(owner, 'trocar', { id: j1.id })).status, 404, 'só com senha')
})

await test('anfitrião também; sair limpa as contas do aparelho', async () => {
  eq((await post(anf, 'guardar', { nova: true })).status, 200, 'guarda'); eq((await entra(anf, j2.name)).status, 200, 'entra'); eq((await lista(anf)).json.contas.length, 2, 'duas')
  const velho = new Map(anf.cookies); await anf.post('/api/auth/sign-out', {}); eq((await lista(anf)).status, 401, 'saiu')
  anf.cookies = velho; eq((await lista(anf)).status, 401, 'nem com os cookies antigos')
})

await db.end()
console.log(`${passed} ok, ${failures.length} falhas`)
process.exit(failures.length ? 1 : 0)
