// Teste de servidor do encontro com Trevor: portas, ordem das fases, resposta única, descanso e sorte da equipe.
// Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/trevor-test.mjs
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
const passo = (s, b) => s.post('/api/casa/mapa', { action: 'visita.trevor', ...b })
const mapa = async (s) => { const r = await s.get('/api/casa/mapa'); ok200(r, 'mapa'); return r.json.trevor }
const guarda = async (s) => (await q("SELECT resultado, detalhe FROM casa_visitas WHERE player_id = $1 AND npc = 'trevor'", [s.id]))[0]
const nega = (r, st, what) => assert(r.status === st, `${what}: esperava ${st}, veio ${r.status} ${r.text.slice(0, 160)}`)
const abreCasa = async (s) => {
  await q("INSERT INTO player_unlocks (player_id, flag, source) SELECT $1, f, 'owner' FROM unnest(ARRAY['galo_casa']) f ON CONFLICT DO NOTHING", [s.id])
}
const simon = (s) => q("INSERT INTO casa_visitas (player_id, npc, resultado, detalhe) VALUES ($1, 'simon', 'atendeu', '{}'::jsonb) ON CONFLICT (player_id, npc) DO UPDATE SET resultado = 'atendeu'", [s.id])

await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-TV${c}`
  for (const [c, r] of [['OW', 'owner'], ['J1', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste trevor'])
  o = await signUp(`TrvOwn${sfx}`, cod('OW'))
  p = await signUp(`TrvJog${sfx}`, cod('J1'))
})
await test('Casa fechada e sem o Simon: nada acontece', async () => {
  nega(await passo(p, { passo: 'solto' }), 403, 'casa fechada')
  await abreCasa(p)
  nega(await passo(p, { passo: 'solto' }), 403, 'sem o Simon')
  assert(!(await guarda(p)), 'não podia guardar nada')
})
await test('quem ignora ou corre só ouve de novo depois do descanso', async () => {
  await simon(p)
  nega(await passo(p, { passo: 'ouviu', fim: 'x' }), 400, 'fim inválido')
  const r = await passo(p, { passo: 'ouviu', fim: 'ignorou' }); ok200(r, 'ouviu')
  eq(r.json.trevor.pode, false, 'pode logo depois')
  eq((await guarda(p)).resultado, 'ignorou', 'resultado')
  await q("UPDATE casa_visitas SET detalhe = jsonb_build_object('ouviuEm', 1) WHERE player_id = $1 AND npc = 'trevor'", [p.id])
  const m = await mapa(p); if (m) assert(m.chance > 0 && m.chance < 1, `a sorte do jogador: ${m.chance}`)
})
await test('as fases só andam na ordem', async () => {
  for (const b of [{ passo: 'preso' }, { passo: 'karma', opcao: 0 }, { passo: 'medo', opcao: 2 }, { passo: 'fim' }]) nega(await passo(p, b), 409, b.passo)
  ok200(await passo(p, { passo: 'solto' }), 'solto')
  nega(await passo(p, { passo: 'preso' }), 409, 'prender sem corda')
  ok200(await passo(p, { passo: 'corda' }), 'corda')
  const r = await passo(p, { passo: 'preso' }); ok200(r, 'preso')
  eq([r.json.trevor.fase, r.json.trevor.corda], ['preso', true], 'fase')
  ok200(await passo(p, { passo: 'solto' }), 'solto de novo'); eq((await guarda(p)).detalhe.fase, 'preso', 'não volta atrás')
})
await test('a primeira resposta vale e não paga duas vezes', async () => {
  nega(await passo(p, { passo: 'karma', opcao: 7 }), 400, 'opção inválida')
  nega(await passo(p, { passo: 'fim' }), 409, 'fim antes das respostas')
  const pede = () => passo(p, { passo: 'karma', opcao: 0 })
  const rs = await Promise.all([pede(), pede(), pede()]); rs.forEach((r) => { ok200(r, 'karma'); eq(r.json.opcao, 0, 'opção') })
  eq((await passo(p, { passo: 'karma', opcao: 1 })).json.opcao, 0, 'a segunda resposta não troca')
  const k = await q("SELECT count(*)::int n, sum(delta)::int d FROM karma_log WHERE player_id = $1 AND idem_key LIKE '%trevor:karma:%'", [p.id])
  eq(k[0], { n: 1, d: 40 }, 'um só lançamento')
})
await test('a essência só vem com a resposta certa, e o fim fecha a cena', async () => {
  ok200(await passo(p, { passo: 'medo', opcao: 2 }), 'medo'); ok200(await passo(p, { passo: 'medo', opcao: 0 }), 'medo repetido')
  const r = await passo(p, { passo: 'fim' }); ok200(r, 'fim'); eq([r.json.trevor.fase, r.json.trevor.pode], ['fim', false], 'fim')
  const g = await guarda(p); eq([g.resultado, g.detalhe.medo, g.detalhe.essencia], ['atendeu', 2, true], 'guardado')
  ok200(await passo(p, { passo: 'fim' }), 'fim de novo')
})
await test('a equipe vê a cena sem depender da sorte', async () => {
  await simon(o); const m = await mapa(o); assert(m, 'sem trevor no mapa'); eq(m.chance, 1, 'chance da equipe')
})
for (const s of [p, o]) if (s) await q('DELETE FROM casa_visitas WHERE player_id = $1', [s.id])
await db.end()
console.log(`\n${passed} ok, ${failures.length} falhas${failures.length ? ': ' + failures.join(', ') : ''}`)
process.exit(failures.length ? 1 : 0)
