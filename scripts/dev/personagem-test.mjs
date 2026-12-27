// Teste de servidor do personagem (peças por Tempo, Poço ou evento), do tema da conta, das apresentações e da foto dos anúncios.
// Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/personagem-test.mjs
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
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

const antes = await q("SELECT * FROM devo_config WHERE key = 'home.anuncios'")
let owner, j1
const H = 3_600_000
const mapa = (s, b) => s.post('/api/casa/mapa', b)
const pecas = async (s) => { const r = await s.get('/api/casa/mapa'); ok200(r, 'mapa'); return Object.fromEntries(r.json.pecas.map((p) => [p.id, p])) }
const relogio = async (s) => Number((await q("SELECT data->>'timerEndsAt' AS t FROM player_saves WHERE player_id = $1", [s.id]))[0].t)
const poeHoras = (s, h) => q(`INSERT INTO player_saves (player_id, data) VALUES ($1, jsonb_build_object('timerEndsAt', $2::bigint)) ON CONFLICT (player_id) DO UPDATE SET data = player_saves.data || EXCLUDED.data`, [s.id, Date.now() + h * H])
const B = { corte: 'curto', cor: 'preto', rosto: 'menino', pele: 'clara', olhos: 'castanho', barba: 'sem', detalhes: [], roupa: 'uniforme' }

await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-PS${c}`
  for (const [c, r] of [['OW', 'owner'], ['J1', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste personagem'])
  owner = await signUp(`PerOwn${sfx}`, cod('OW'))
  j1 = await signUp(`PerJoa${sfx}`, cod('J1'))
  await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'galo_casa', 'owner') ON CONFLICT DO NOTHING", [j1.id])
  await poeHoras(j1, 20)
})

await test('peças: as vinte e oito no catálogo, com imagem servida, e nenhuma de quem acabou de chegar', async () => {
  const p = await pecas(j1); eq(Object.keys(p).length, 28, 'vinte e oito'); assert(Object.values(p).every((x) => !x.tem && !x.fora), JSON.stringify(p))
  for (const id of Object.keys(p)) for (const t of [96, 256]) eq((await fetch(`${BASE}/images/cosmeticos/personagem/${id}-${t}.webp`)).status, 200, `${id} ${t}`)
  eq(Object.values(await pecas(owner)).every((x) => x.tem), true, 'o Owner usa todas')
  eq((await q("SELECT key FROM item_defs WHERE key LIKE 'cosmetico:personagem-%' AND meta->>'poco' = 'true'")).length, 4, 'quatro no Poço')
})

await test('peças: andar fechado não vende; Poço e evento não se compram; desconhecida não existe', async () => {
  eq((await mapa(j1, { action: 'peca.desbloquear', peca: 'laco', idem: randomUUID() })).status, 403, 'andar fechado')
  await q("INSERT INTO confeccao_tentativas (player_id, minutos, chance, nivel_mesa, pronta_em, materiais, modo, idem_key) SELECT $1, 1, 0, 1, now(), '[]', modo, $2 FROM (SELECT coalesce((SELECT modo FROM confeccao_tentativas LIMIT 1), 'livre') AS modo) m", [j1.id, randomUUID()])
  for (const p of ['rosa', 'coroa']) eq((await mapa(j1, { action: 'peca.desbloquear', peca: p, idem: randomUUID() })).status, 403, p)
  eq((await mapa(j1, { action: 'peca.desbloquear', peca: 'oculos', idem: randomUUID() })).status, 400, 'livre não é peça')
})

await test('peças: paga uma vez, mesmo com pedido repetido ou dois ao mesmo tempo', async () => {
  const t0 = await relogio(j1), idem = randomUUID(), pede = (i) => mapa(j1, { action: 'peca.desbloquear', peca: 'laco', idem: i })
  const [a, b] = await Promise.all([pede(idem), pede(idem)]); ok200(a, 'um'); ok200(b, 'outro'); eq(t0 - (await relogio(j1)), 2 * H, 'duas horas, uma vez')
  const c = await pede(randomUUID()); ok200(c, 'de novo'); eq(c.json.minutos, 0, 'já é dele'); eq(t0 - (await relogio(j1)), 2 * H, 'nada mais')
  eq((await pecas(j1)).laco.tem, true, 'guardada')
  await poeHoras(j1, 1); eq((await mapa(j1, { action: 'peca.desbloquear', peca: 'coques', idem: randomUUID() })).status, 409, 'sem Tempo'); eq((await pecas(j1)).coques.tem, false, 'não entregou'); await poeHoras(j1, 20)
})

await test('personagem: peça trancada não se grava; a comprada sim; as opções novas voltam iguais', async () => {
  const salva = (x) => mapa(j1, { action: 'boneco.salvar', boneco: { ...B, ...x }, idem: randomUUID() })
  eq((await salva({ corte: 'moicano' })).status, 403, 'moicano'); eq((await salva({ acess: ['coroa'] })).status, 403, 'coroa'); eq((await salva({ corte: 'volumoso' })).status, 403, 'volumoso'); for (const m of ['pontas', 'raiz', 'metade', 'frente']) eq((await salva({ mecha: m, cor2: 'rosa' })).status, 403, `mecha ${m}`)
  const p0 = await relogio(j1); for (const p of ['volumoso', 'mecha-pontas']) ok200(await mapa(j1, { action: 'peca.desbloquear', peca: p, idem: randomUUID() }), p); eq(p0 - (await relogio(j1)), 5 * H, 'penteado de quatro horas e mecha de uma')
  const r = await salva({ corte: 'tranc' }); eq(r.status, 400, 'penteado desconhecido')
  const novo = { corte: 'volumoso', olhar: 'felino', mecha: 'pontas', cor2: 'rosa', tinta: 'noite', acess: ['laco'] }
  ok200(await salva(novo), 'gravar'); const v = (await j1.get('/api/casa/mapa')).json.boneco
  for (const [k, x] of Object.entries(novo)) eq(v[k], x, k)
  // a cor da mecha é livre; outra mecha é outra peça; quem já usa continua usando
  eq((await salva({ ...novo, mecha: 'raiz' })).status, 403, 'outra mecha')
  await q("DELETE FROM player_items WHERE player_id = $1 AND item_key LIKE '%volumoso'", [j1.id]); ok200(await salva({ ...novo, cor2: 'azul' }), 'só a cor'); await q('UPDATE casa_aparencia SET aparencia = $2 WHERE player_id = $1', [j1.id, JSON.stringify({ v3: { boneco: v, espelho: true } })])
  const sql = readFileSync(new URL('../penteados-migration.sql', import.meta.url), 'utf8'); await db.query(sql); await db.query(sql)
  eq((await pecas(j1)).volumoso.tem, true, 'a atualização do banco devolve o que a pessoa já usava'); await poeHoras(j1, 20)
  const t0 = await relogio(j1); ok200(await salva({ ...novo, acess: [] }), 'tirar acessório'); eq(await relogio(j1), t0, 'acessório é grátis')
  const u = await salva({ ...novo, acess: [], corte: 'curto' }); ok200(u, 'trocar cabelo'); eq(t0 - (await relogio(j1)), H, 'o espelho custa uma hora depois da primeira')
})

await test('tema: claro para quem chega; a escolha fica na conta, quantas vezes mudar', async () => {
  const pag = async (s) => { const r = await s.get('/v3/quadro'); eq(r.status, 200, 'página'); return r.text }
  assert((await pag(j1)).includes('data-tema="claro"'), 'claro de início')
  for (const t of ['escuro', 'claro', 'escuro']) { ok200(await j1.post('/api/conta', { action: 'tema', tema: t }), t); assert((await pag(j1)).includes(`c="${t}"`), `conta manda: ${t}`) }
  eq((await j1.post('/api/conta', { action: 'tema', tema: 'roxo' })).status, 400, 'tema de fora'); eq((await new Session('x').post('/api/conta', { action: 'tema', tema: 'claro' })).status, 401, 'sem conta')
  ok200(await j1.post('/api/conta', { action: 'apresentado', quem: 'simon' }), 'apresentado'); ok200(await j1.post('/api/conta', { action: 'apresentado', quem: 'simon' }), 'repetido')
  assert((await pag(j1)).includes('window.APRESENTADOS=["simon"]'), 'uma vez só'); eq((await j1.post('/api/conta', { action: 'apresentado', quem: 'x' })).status, 400, 'desconhecido')
  // todo personagem com apresentação (public/v3/apresenta.js) fica lembrado na conta
  const elenco = [...(await (await fetch(BASE + '/v3/apresenta.js')).text()).matchAll(/^ {4}(\w+): \{ nome:/gm)].map((m) => m[1]); assert(elenco.length >= 9 && elenco.includes('xisto'), 'elenco lido')
  for (const quem of elenco) ok200(await j1.post('/api/conta', { action: 'apresentado', quem }), quem)
  const lembrados = await pag(j1); for (const quem of elenco) assert(lembrados.match(/window\.APRESENTADOS=(\[.*?\])/)[1].includes(`"${quem}"`), `${quem} lembrado`)
})

await test('anúncio com foto: só o Owner envia, o jogador vê, e a foto sai junto com o anúncio', async () => {
  await q("DELETE FROM devo_config WHERE key = 'home.anuncios'")
  const jpg = (n) => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(`${sfx}`.repeat(n))]), url = (b, t = 'jpeg') => `data:image/${t};base64,${b.toString('base64')}`, bytes = jpg(60)
  const id = randomUUID(), sv = (x, s = owner) => s.post('/api/casa-inteira', { action: 'anuncio.salvar', id, titulo: 'Com foto', texto: '', ...x })
  eq((await sv({ novo: true, foto: url(bytes) }, j1)).status, 403, 'jogador não envia')
  eq((await sv({ novo: true, foto: url(Buffer.from('<script>'.repeat(40))) })).status, 400, 'não é foto'); eq((await sv({ novo: true, foto: url(bytes, 'svg+xml') })).status, 400, 'só jpeg'); assert((await sv({ novo: true, foto: url(jpg(80_000)) })).status >= 400, 'grande demais')
  ok200(await sv({ novo: true, foto: url(bytes) }), 'publicar')
  const v = (await j1.get('/api/anuncios')).json.anuncios.find((a) => a.titulo === 'Com foto'); assert(v?.arte, JSON.stringify(v))
  const f = await fetch(BASE + v.arte, { headers: j1.headers() }); eq([f.status, f.headers.get('content-type')], [200, 'image/jpeg'], 'foto'); assert(Buffer.from(await f.arrayBuffer()).equals(bytes), 'a mesma foto')
  eq((await fetch(BASE + v.arte)).status, 401, 'de fora não vê')
  const a = (await owner.get('/api/casa-inteira')).json.anuncios.find((x) => x.id === id); ok200(await sv({ titulo: 'Outro nome', rev: a.rev }), 'só o título')
  const b = (await owner.get('/api/casa-inteira')).json.anuncios.find((x) => x.id === id); eq(b.foto, a.foto, 'a foto fica')
  ok200(await owner.post('/api/casa-inteira', { action: 'anuncio.tirar', id, rev: b.rev }), 'tirar'); eq((await fetch(BASE + v.arte, { headers: j1.headers() })).status, 404, 'a foto saiu')
})

await q("DELETE FROM devo_config WHERE key = 'home.anuncios'")
for (const r of antes) await q('INSERT INTO devo_config (key, value, provisional, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5)', [r.key, JSON.stringify(r.value), r.provisional, r.updated_by, r.updated_at])
await db.end()
console.log(`\nPersonagem: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
