// Teste de servidor das Torres de Ruptura (custo que dobra, chave entregue uma vez, não sobe sem recurso,
// ordem dos andares, trava, oferta do Galo uma vez só, reflexão). Roda no CI depois das capturas, contra o
// Postgres do workflow e o servidor em http://localhost:3000.
// Uso local: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/torres-test.mjs
// Usa os convites DEVO-TORR-TST* do 92-seed-torres.sql (contas de teste). Sai com código 1 se algo falhar.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const here = dirname(fileURLToPath(import.meta.url))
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

/* ------------------------------------------------------------- HTTP com cookies */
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
  async req(method, path, body, extra = {}) {
    const res = await fetch(BASE + path, {
      method,
      headers: { 'content-type': 'application/json', origin: BASE, cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '), ...extra },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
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
}
const email = (name) => `u${Buffer.from(name.toLowerCase(), 'utf8').toString('hex')}@jogador.devo`
async function signUp(name, invite) {
  const s = new Session(name)
  let r
  for (let attempt = 0; attempt < 8; attempt++) {
    r = await s.req('POST', '/api/auth/sign-up/email', { email: email(name), password: 'senha-teste-123', name, username: name, displayUsername: name }, { 'x-devo-invite': invite, 'x-devo-character': encodeURIComponent(name) })
    if (r.status !== 429) break
    await new Promise((ok) => setTimeout(ok, 11_000))
  }
  if (r.status !== 200) {
    // conta já existe (teste rodado de novo no mesmo banco): entra
    const inn = await s.req('POST', '/api/auth/sign-in/username', { username: name, password: 'senha-teste-123' })
    if (inn.status !== 200) throw new Error(`cadastro de ${name} falhou: ${r.status} ${r.text.slice(0, 200)}`)
  }
  const [p] = await q('SELECT id FROM players WHERE lower(name) = lower($1)', [name])
  s.id = p.id
  return s
}
const saldo = async (id, item) => Number((await q('SELECT quantity FROM player_items WHERE player_id = $1 AND item_key = $2', [id, item]))[0]?.quantity ?? 0)
const grant = (id, item, n, tag) => q("SELECT devo_item_grant($1, $2, $3, 'teste', NULL, NULL, $4)", [id, item, n, `torres-test:${tag}:${id}`])
const andares = async (id, torre) => (await q('SELECT floor FROM tower_progress WHERE player_id = $1 AND tower_id = $2 ORDER BY floor', [id, torre])).map((r) => r.floor)

/* ------------------------------------------------------------- 1. Banco */
await test('migração das torres é idempotente', async () => {
  const sql = readFileSync(join(here, '..', 'torres-migration.sql'), 'utf8')
  await db.query(sql)
  await db.query(sql)
})

/* ------------------------------------------------------------- 2. Trava */
const sfx = Date.now().toString(36).slice(-5)
const trancado = await signUp(`TorreT${sfx}`, 'DEVO-TORR-TST2')
const jog = await signUp(`TorreJ${sfx}`, 'DEVO-TORR-TST1')

await test('jogador sem o tutorial vê as torres trancadas, com motivo', async () => {
  const r = await trancado.get('/api/torres')
  assert(r.status === 200 && r.json?.liberado === false && /trancadas/.test(r.json.motivo), `esperado trancado com motivo: ${r.text}`)
})
await test('jogador trancado não sobe andar (403) nem ganha a essência do Galo', async () => {
  await grant(trancado.id, 'essencia:galo', 5, 'trancado')
  const r = await trancado.post('/api/torres', { action: 'subir', torre: 'imperador', andar: 1 })
  assert(r.status === 403, `esperado 403, veio ${r.status}`)
  const f = await trancado.post('/api/torres', { action: 'galo.fa', aceitar: true })
  assert(f.status === 403, `galo.fa trancado: esperado 403, veio ${f.status}`)
  assert((await saldo(trancado.id, 'essencia:galo')) === 5, 'saldo não pode mudar')
})

await test('a lareira só derruba quem já tem a Casa; a queda abre as Torres uma vez e a migração não tranca quem caiu', async () => {
  const sem = await jog.post('/api/torres', { action: 'lareira' })
  assert(sem.status === 403, `sem a Casa: ${sem.status}`)
  await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'galo_casa', 'owner') ON CONFLICT DO NOTHING", [jog.id])
  const rs = await Promise.all([1, 2, 3].map(() => jog.post('/api/torres', { action: 'lareira' })))
  assert(rs.every((r) => r.status === 200) && rs.filter((r) => r.json?.novo).length === 1, `uma queda só: ${rs.map((r) => r.text)}`)
  assert((await jog.get('/api/torres')).json?.liberado === true, 'depois da queda, as Torres abrem')
  const lar = readFileSync(join(here, '..', 'lareira-torres-migration.sql'), 'utf8')
  await db.query(lar); await db.query(lar)
  assert((await jog.get('/api/torres')).json?.liberado === true, 'quem caiu continua com as Torres')
  await q("DELETE FROM player_unlocks WHERE player_id = $1 AND flag = 'torres'", [jog.id])
  assert((await jog.post('/api/torres', { action: 'lareira' })).status === 403, 'trancada pela equipe, a lareira não reabre')
  await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'torres', 'owner') ON CONFLICT DO NOTHING", [jog.id])
})

/* ------------------------------------------------------------- 3. Conteúdo e custos no payload */
let estado
await test('liberado: 1 torre principal, secundárias, 5–8 andares e custo dobrando no payload', async () => {
  const r = await jog.get('/api/torres')
  estado = r.json
  assert(r.status === 200 && estado?.liberado === true, `esperado liberado: ${r.text}`)
  assert(estado.torres.filter((t) => t.tipo === 'principal').length === 1, 'exatamente 1 principal')
  assert(estado.torres.filter((t) => t.tipo === 'secundaria').length >= 2, 'ao menos 2 secundárias')
  for (const t of estado.torres) {
    assert(t.andares.length >= 5 && t.andares.length <= 8, `${t.id}: ${t.andares.length} andares`)
    t.andares.forEach((a, i) => i && assert(a.custo === t.andares[i - 1].custo * 2, `${t.id}: andar ${a.n} custa ${a.custo}, anterior ${t.andares[i - 1].custo}`))
  }
  assert(estado.apresentacao.galoVista === false, 'apresentação ainda não vista')
  assert(estado.torres.every((t) => t.andares.every((a) => (a.estado === 'concluido') === !!a.cena)), 'cena só nos andares concluídos')
})

/* ------------------------------------------------------------- 4. Oferta do Galo */
await test('oferta de fã do Galo entrega 1 essência, uma vez só', async () => {
  const a = await jog.post('/api/torres', { action: 'galo.fa', aceitar: true })
  assert(a.status === 200 && a.json?.concedido === true, `primeira: ${a.text}`)
  const b = await jog.post('/api/torres', { action: 'galo.fa', aceitar: true })
  assert(b.status === 200 && b.json?.concedido === false, `segunda não concede: ${b.text}`)
  const c = await jog.post('/api/torres', { action: 'galo.fa', aceitar: false })
  assert(c.json?.galoFa === true, 'a primeira resposta vale para sempre')
  assert((await saldo(jog.id, 'essencia:galo')) === 1, 'saldo 1 essência do Galo')
})

/* ------------------------------------------------------------- 5. Subir */
const prova = (s, corpo) => s.post('/api/torres', { torre: 'imperador', andar: 1, ...corpo })
const entra = (s = jog) => prova(s, { action: 'prova.entrar' })
const responde = (pergunta, escolha, s = jog) => prova(s, { action: 'prova.responder', pergunta, escolha })
const passaEspera = () => q("UPDATE casa_visitas SET detalhe = jsonb_set(detalhe, '{perdeuEm}', to_jsonb((extract(epoch FROM now()) * 1000)::bigint - 3601000)) WHERE player_id = $1 AND npc = 'prova-imperador-1'", [jog.id])
await test('prova: sem as Torres não entra; sem essência também não; subir direto é recusado sem cobrar', async () => {
  assert((await entra(trancado)).status === 403, 'trancado não entra')
  const r = await jog.post('/api/torres', { action: 'subir', torre: 'imperador', andar: 1 })
  assert(r.status === 409 && /prova/.test(r.json?.error), `subir direto: ${r.text}`)
  await q("SELECT devo_item_consume($1, 'essencia:galo', 1, 'teste')", [jog.id])
  assert((await entra()).status === 409, 'sem essência não entra')
  await grant(jog.id, 'essencia:galo', 1, 'prova')
  assert((await jog.post('/api/torres', { action: 'prova.entrar', torre: 'observatorio', andar: 1 })).status === 400, 'andar sem prova')
})
await test('prova: a primeira entrada traz o Galo e a pergunta sem as respostas; responder fora de ordem é recusado', async () => {
  const r = await entra()
  assert(r.status === 200 && r.json.antes.length === 5 && r.json.velas === 3 && r.json.pergunta.n === 1 && r.json.pergunta.opcoes.length === 5, `entrar: ${r.text.slice(0, 300)}`)
  assert(!/certa|Você errou|resposta/.test(r.text), 'as respostas não podem ir para o navegador')
  assert((await responde(2, 1)).status === 409, 'pergunta 2 antes da 1')
  assert((await responde(1, 9)).status === 400, 'opção que não existe')
})
await test('prova: a primeira resposta vale, sair no meio continua de onde parou, e três erros perdem sem gastar essência', async () => {
  const a = await responde(1, 2)
  assert(a.json?.certa === false && a.json.velas === 2 && a.json.proxima.n === 2 && a.json.fim === null, `1ª: ${a.text}`)
  const b = await responde(1, 1)
  assert(b.json?.opcao === 2 && b.json.certa === false && b.json.velas === 2, `a primeira resposta vale: ${b.text}`)
  const volta = await entra()
  assert(volta.json?.retomada === true && volta.json.velas === 2 && volta.json.pergunta.n === 2 && volta.json.antes.length === 0, `retomada: ${volta.text}`)
  await responde(2, 1)
  const c = await responde(3, 1)
  assert(c.json?.fim === 'perdeu' && c.json.velas === 0 && c.json.final.length === 5 && c.json.torre.andares[0].estado === 'atual', `perdeu: ${c.text}`)
  const d = await responde(3, 5)
  assert(d.json?.fim === 'perdeu', `depois do fim, só repete o que valeu: ${d.text}`)
  assert((await saldo(jog.id, 'essencia:galo')) === 1 && (await saldo(jog.id, 'chave:imperador')) === 0 && (await andares(jog.id, 'imperador')).length === 0, 'perder não gasta nem entrega nada')
})
await test('prova: quem perdeu espera 25 minutos; depois volta direto ao desafio, sem o Galo', async () => {
  const r = await entra()
  assert(r.status === 409 && /Falta/.test(r.json?.error), `espera: ${r.text}`)
  const e = (await jog.get('/api/torres')).json.torres.find((t) => t.id === 'imperador').andares[0].prova
  assert(e.esperaMs > 1_400_000 && e.esperaMs <= 1_500_000 && !e.emCurso && e.rever === null, `estado: ${JSON.stringify(e).slice(0, 200)}`)
  await passaEspera()
  const v = await entra()
  assert(v.status === 200 && v.json.antes.length === 0 && v.json.passos.length === 7 && v.json.velas === 3 && v.json.pergunta.n === 1, `nova tentativa: ${v.text.slice(0, 300)}`)
})
await test('prova: com uma vela acesa vence, paga a essência uma vez, mesmo com pedidos ao mesmo tempo, e ganha a chave', async () => {
  await responde(1, 3)
  await responde(2, 5)
  const rs = await Promise.all([responde(3, 2), responde(3, 2), responde(3, 5)])
  assert(rs.every((r) => r.status === 200 && r.json.fim === 'venceu' && r.json.velas === rs[0].json.velas), `vencer: ${rs.map((r) => r.text.slice(0, 160))}`)
  assert(rs[0].json.torre.andares[0].estado === 'concluido' && rs[0].json.torre.andares[0].prova.rever?.perguntas.length === 3, 'quem venceu pode rever')
  assert((await saldo(jog.id, 'chave:imperador')) === 1 && (await saldo(jog.id, 'essencia:galo')) === 0, 'uma chave, uma essência')
  assert((await entra()).status === 409, 'andar vencido não abre de novo')
})
await test('não repete andar concluído nem pula andar', async () => {
  const r = await jog.post('/api/torres', { action: 'subir', torre: 'imperador', andar: 1 })
  assert(r.status === 409, `repetir: esperado 409, veio ${r.status}`)
  await grant(jog.id, 'essencia:coruja', 100, 'pular')
  const p = await jog.post('/api/torres', { action: 'subir', torre: 'observatorio', andar: 3 })
  assert(p.status === 409 && /ordem/.test(p.json?.error), `pular: ${p.text}`)
  await q("SELECT devo_item_consume($1, 'essencia:coruja', 100, 'teste')", [jog.id])
})
await test('custo dobra a cada andar e a chave da secundária sai uma vez por andar', async () => {
  await grant(jog.id, 'essencia:coruja', 7, 'dobra')
  const gastos = []
  for (const n of [1, 2, 3]) {
    const antes = await saldo(jog.id, 'essencia:coruja')
    const r = await jog.post('/api/torres', { action: 'subir', torre: 'observatorio', andar: n })
    assert(r.status === 200 && r.json?.chavesRecebidas === 1, `andar ${n}: ${r.text}`)
    gastos.push(antes - (await saldo(jog.id, 'essencia:coruja')))
  }
  assert(JSON.stringify(gastos) === '[1,2,4]', `custos pagos ${JSON.stringify(gastos)} (esperado [1,2,4])`)
  assert((await saldo(jog.id, 'chave:observatorio')) === 3, '3 chaves')
  const rep = await jog.post('/api/torres', { action: 'subir', torre: 'observatorio', andar: 2 })
  assert(rep.status === 409, 'repetir andar 2 deve falhar')
  assert((await saldo(jog.id, 'chave:observatorio')) === 3, 'chave não pode sair de novo')
  const [{ n }] = await q("SELECT count(*)::int AS n FROM item_ledger WHERE player_id = $1 AND item_key = 'chave:observatorio' AND delta > 0", [jog.id])
  assert(n === 3, `3 entregas no livro-razão, veio ${n}`)
})
await test('sem essência suficiente não sobe e nada muda', async () => {
  const r = await jog.post('/api/torres', { action: 'subir', torre: 'observatorio', andar: 4 })
  assert(r.status === 409 && /Essências insuficientes/.test(r.json?.error), `esperado 409: ${r.text}`)
  assert(JSON.stringify(await andares(jog.id, 'observatorio')) === '[1,2,3]', 'progresso igual')
  assert((await saldo(jog.id, 'chave:observatorio')) === 3, 'chaves iguais')
})
await test('andar da principal exige chaves: sem a chave não sobe e não cobra essência', async () => {
  await grant(jog.id, 'essencia:campanha', 1, 'p1')
  const ok1 = await jog.post('/api/torres', { action: 'subir', torre: 'campanha', andar: 1 })
  assert(ok1.status === 200 && ok1.json?.chavesRecebidas === 0, `principal andar 1 (sem chave de recompensa): ${ok1.text}`)
  await grant(jog.id, 'essencia:campanha', 2, 'p2')
  const ok2 = await jog.post('/api/torres', { action: 'subir', torre: 'campanha', andar: 2 })
  assert(ok2.status === 200, `andar 2 com 1 chave do Imperador: ${ok2.text}`)
  assert((await saldo(jog.id, 'chave:imperador')) === 1, 'chaves não são gastas por padrão')
  await grant(jog.id, 'essencia:campanha', 4, 'p3')
  const r = await jog.post('/api/torres', { action: 'subir', torre: 'campanha', andar: 3 })
  assert(r.status === 409 && /chaves/.test(r.json?.error), `sem chave do Picadeiro: ${r.text}`)
  assert((await saldo(jog.id, 'essencia:campanha')) === 4, 'essência não pode ser cobrada')
  const e = await jog.get('/api/torres')
  const a3 = e.json.torres.find((t) => t.id === 'campanha').andares[2]
  assert(a3.estado === 'atual' && !a3.podeSubir && a3.faltaChaves === 1, `andar 3 trancado por chave: ${JSON.stringify(a3).slice(0, 200)}`)
  const pri = e.json.torres.find((t) => t.tipo === 'principal')
  assert(pri.id === 'campanha' && pri.npc.id !== 'galo', 'a principal não é do Galo')
})
await test('dois pedidos simultâneos do mesmo andar cobram uma vez só', async () => {
  await grant(jog.id, 'essencia:javali', 10, 'corrida')
  const [a, b] = await Promise.all([
    jog.post('/api/torres', { action: 'subir', torre: 'picadeiro', andar: 1 }),
    jog.post('/api/torres', { action: 'subir', torre: 'picadeiro', andar: 1 }),
  ])
  const oks = [a, b].filter((r) => r.status === 200).length
  assert(oks === 1, `exatamente um 200 (veio ${a.status}/${b.status})`)
  assert((await saldo(jog.id, 'essencia:javali')) === 9, 'cobrou 1 só')
  assert((await saldo(jog.id, 'chave:picadeiro')) === 1, 'uma chave só')
})

/* ------------------------------------------------------------- 6. Apresentação e reflexão */
await test('apresentação vista e reflexão "Anfitrião de quê?" registram uma vez', async () => {
  const pre = await jog.post('/api/torres', { action: 'reflexao', escolha: 4 })
  assert(pre.json?.registrado === false, 'sem apresentação não registra reflexão')
  await jog.post('/api/torres', { action: 'galo.visto' })
  const e = await jog.get('/api/torres')
  assert(e.json.apresentacao.galoVista && e.json.apresentacao.reflexaoPendente, 'reflexão pendente')
  const r1 = await jog.post('/api/torres', { action: 'reflexao', escolha: 4 })
  const r2 = await jog.post('/api/torres', { action: 'reflexao', escolha: 2 })
  assert(r1.json?.registrado === true && r2.json?.registrado === false, `reflexão: ${r1.text} ${r2.text}`)
  const [row] = await q('SELECT reflexao_escolha FROM tower_player WHERE player_id = $1', [jog.id])
  assert(row.reflexao_escolha === 4, 'escolha 4 gravada')
  const inv = await jog.post('/api/torres', { action: 'reflexao', escolha: 9 })
  assert(inv.status === 400, 'escolha inválida → 400')
})

await test('torre ou andar inexistente → erro claro', async () => {
  const a = await jog.post('/api/torres', { action: 'subir', torre: 'nao-existe', andar: 1 })
  const b = await jog.post('/api/torres', { action: 'subir', torre: 'imperador', andar: 99 })
  assert(a.status === 404 && b.status === 400, `${a.status} ${b.status}`)
})

await db.end()
console.log(`\n${passed} ok, ${failures.length} falha(s)`)
if (failures.length) {
  console.log(failures.map((f) => ` - ${f}`).join('\n'))
  process.exit(1)
}
