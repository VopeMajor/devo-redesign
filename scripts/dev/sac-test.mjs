// Teste de servidor do Atendimento (SAC) e do Karma do caso: quem pode o quê, envio repetido, limites, o que cada um vê e o jogo
// com a tabela ainda ausente. Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/sac-test.mjs
// A última parte renomeia uma tabela por um instante: rodar sozinho, nunca no banco publicado.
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

let owner, anf, anf2, dealer, j1, j2
const sac = (s, b) => s.post('/api/sac', b)
const abre = (s, x = {}) => sac(s, { action: 'abrir', tipo: 'duvida', assunto: 'Como funciona', texto: 'Uma pergunta <b>&"x"', idem: randomUUID(), ...x })
const le = async (s, id) => (await s.get(`/api/sac?id=${id}`)).json
const novas = async (s) => (await s.get('/api/eu')).json.sac
const karma = (s, voteId, p, delta, x = {}) => s.record({ action: 'karma', voteId, playerId: p.id, delta, motivo: 'Motivo do teste', idem: randomUUID(), ...x })
const saldo = async (p) => (await q('SELECT karma FROM players WHERE id = $1', [p.id]))[0].karma

await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-SA${c}`
  for (const [c, r] of [['OW', 'owner'], ['AN', 'anfitriao'], ['A2', 'anfitriao'], ['J1', 'player'], ['J2', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste sac'])
  owner = await signUp(`SacOwn${sfx}`, cod('OW')); anf = await signUp(`SacAnf${sfx}`, cod('AN')); anf2 = await signUp(`SacAnd${sfx}`, cod('A2')); j1 = await signUp(`SacJoa${sfx}`, cod('J1')); j2 = await signUp(`SacJob${sfx}`, cod('J2'))
  const inv = await anf.post('/api/invites', { action: 'create', role: 'dealer', note: `sac ${sfx}` }); ok200(inv, 'convite'); dealer = await signUp(`SacDlr${sfx}`, inv.json.code)
})

let id
await test('abrir: o mesmo envio não duplica, e os campos são conferidos', async () => {
  eq((await fetch(BASE + '/api/sac')).status, 401, 'sem sessão')
  for (const x of [{ tipo: 'outro' }, { assunto: ' a ' }, { texto: ' ' }, { idem: undefined }]) eq((await abre(j1, x)).status, 400, JSON.stringify(x))
  const idem = randomUUID(), [a, b] = await Promise.all([abre(j1, { idem }), abre(j1, { idem })]); ok200(a, 'abrir'); ok200(b, 'repetido'); eq(a.json.id, b.json.id, 'mesmo pedido'); id = a.json.id
  eq((await abre(j1, { idem, texto: 'mudou' })).status, 409, 'mesmo número com outro texto'); eq((await j1.get('/api/sac')).json.chamados.length, 1, 'um só'); eq((await le(j1, id)).falas.length, 1, 'uma mensagem')
})

await test('ninguém lê nem escreve no pedido de outra pessoa', async () => {
  eq((await j2.get(`/api/sac?id=${id}`)).status, 404, 'ler'); eq((await sac(j2, { action: 'escrever', id, texto: 'oi', idem: randomUUID() })).status, 404, 'escrever')
  for (const s of [j1, dealer]) { eq((await s.get('/api/sac?view=mesa')).status, 403, 'mesa'); eq((await s.get(`/api/sac?view=mesa&id=${id}`)).status, 403, 'conversa'); eq((await sac(s, { action: 'responder', id, texto: 'oi', idem: randomUUID() })).status, 403, 'responder'); eq((await sac(s, { action: 'encerrar', id })).status, 403, 'encerrar') }
})

await test('a equipe responde: a pessoa vê "Equipe", sem nome nem id; o aviso some ao ler', async () => {
  const l = (await anf.get('/api/sac?view=mesa')).json.chamados.find((c) => c.id === id); eq([l.nome, l.respondido, l.encerrado], [j1.name, false, false], 'na fila'); eq(await novas(j1), 0, 'nada novo')
  const idem = randomUUID(); for (let i = 0; i < 2; i++) ok200(await sac(owner, { action: 'responder', id, texto: 'Primeira resposta', idem }), 'responder')
  ok200(await sac(anf, { action: 'responder', id, texto: 'Segunda resposta', idem: randomUUID() }), 'responder')
  eq(await novas(j1), 1, 'um pedido com resposta nova'); const c = await le(j1, id), t = JSON.stringify(c); eq(c.falas.map((f) => f.equipe), [false, true, true], 'falas'); for (const s of [owner, anf]) assert(!t.includes(s.name) && !t.includes(s.id), 'sem nome nem id da equipe')
  await sac(j1, { action: 'lido', id, ate: c.falas[1].em - 60_000 }); eq(await novas(j1), 1, 'ler o começo não conta'); await sac(j2, { action: 'lido', id, ate: Date.now() }); eq(await novas(j1), 1, 'outra pessoa não marca'); ok200(await sac(j1, { action: 'lido', id, ate: c.falas.at(-1).em }), 'lido'); eq(await novas(j1), 0, 'lido')
  const m = (await anf.get(`/api/sac?view=mesa&id=${id}`)).json.falas; eq(m.map((f) => f.quem), [j1.name, null, anf.name], 'Anfitrião não vê o nome da Mesa alta'); eq((await owner.get(`/api/sac?view=mesa&id=${id}`)).json.falas[1].quem, owner.name, 'o Owner vê')
})

await test('encerrar, reabrir e continuar', async () => {
  ok200(await sac(j1, { action: 'escrever', id, texto: 'Obrigado', idem: randomUUID() }), 'escrever'); eq((await anf.get('/api/sac?view=mesa')).json.chamados.find((c) => c.id === id).respondido, false, 'volta a esperar')
  ok200(await sac(anf, { action: 'encerrar', id }), 'encerrar'); eq((await sac(j1, { action: 'escrever', id, texto: 'mais', idem: randomUUID() })).status, 409, 'encerrado'); eq((await sac(anf, { action: 'responder', id, texto: 'mais', idem: randomUUID() })).status, 409, 'responder encerrado')
  ok200(await sac(owner, { action: 'reabrir', id }), 'reabrir'); ok200(await sac(j1, { action: 'escrever', id, texto: 'mais', idem: randomUUID() }), 'reaberto')
  const l = (await owner.get('/api/casa-inteira?view=registro&assunto=mod')).json.linhas.filter((x) => x.para === j1.name).map((x) => x.a); eq(l.slice(0, 2), ['Pedido reaberto', 'Pedido encerrado'], 'no Registro')
})

const JPG = 'data:image/jpeg;base64,' + Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(400, 7)]).toString('base64')
await test('foto: só a pessoa e quem atende veem; formato, tamanho e repetição', async () => {
  const idem = randomUUID(), manda = (x = {}) => sac(j1, { action: 'escrever', id, texto: '', foto: JPG, idem, ...x }); ok200(await manda(), 'só a foto'); ok200(await manda(), 'repetida'); eq((await manda({ foto: JPG.replace('BwcH', 'BgcH') })).status, 409, 'mesmo número com outra foto')
  const c = await le(j1, id), f = c.falas.at(-1); eq([f.foto, f.texto, c.falas.filter((x) => x.foto).length], [true, '', 1], 'uma só'); const ve = async (s, m = f.id) => (await fetch(`${BASE}/api/sac/foto?m=${m}`, { headers: s.headers() }))
  const r = await ve(j1); eq([r.status, r.headers.get('content-type'), (await r.arrayBuffer()).byteLength], [200, 'image/jpeg', 404], 'a pessoa'); eq((await ve(anf)).status, 200, 'Anfitrião'); eq((await ve(owner)).status, 200, 'Owner'); for (const s of [j2, dealer]) eq((await ve(s)).status, 403, `${s.name} não vê`); eq((await ve(j1, randomUUID())).status, 404, 'não existe'); eq((await fetch(`${BASE}/api/sac/foto?m=${f.id}`)).status, 401, 'sem sessão')
  for (const [x, st] of [['data:image/svg+xml;base64,PHN2Zz4=', 400], ['data:image/jpeg;base64,' + Buffer.alloc(300, 1).toString('base64'), 400], ['data:image/jpeg;base64,' + Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(400_000)]).toString('base64'), 413], ['data:image/jpeg;base64,' + 'A'.repeat(700_000), 400]]) eq((await manda({ foto: x, idem: randomUUID() })).status, st, x.slice(0, 40))
  for (let i = 0; i < 5; i++) ok200(await manda({ idem: randomUUID() }), 'mais fotos'); eq((await manda({ idem: randomUUID() })).status, 429, 'sétima na hora'); eq((await anf.get(`/api/sac?view=mesa&id=${id}`)).json.falas.at(-1).foto, true, 'a Mesa sabe da foto')
})

await test('limites: cinco pedidos abertos e vinte mensagens por hora', async () => {
  for (let i = 0; i < 5; i++) ok200(await abre(j2), 'abrir'); eq((await abre(j2)).status, 409, 'sexto'); const c = (await j2.get('/api/sac')).json.chamados[0].id
  for (let i = 0; i < 15; i++) ok200(await sac(j2, { action: 'escrever', id: c, texto: `m ${i}`, idem: randomUUID() }), 'escrever'); eq((await sac(j2, { action: 'escrever', id: c, texto: 'demais', idem: randomUUID() })).status, 429, 'vigésima primeira')
})

await test('Karma do caso: só depois de aplicar, só a quem participou, só Owner e Anfitrião do caso', async () => {
  const cria = await anf.record({ action: 'create', title: `Sac ${sfx}`, startsAt: Date.now() + 36e5, admission: 'aberta' }); ok200(cria, 'criar'); const v = cria.json.id; await q("INSERT INTO deadly_vote_entries (vote_id, player_id, admission) VALUES ($1, $2, 'aceita') ON CONFLICT DO NOTHING", [v, j1.id])
  eq((await karma(anf, v, j1, 50)).status, 409, 'antes de aplicar'); await q("UPDATE deadly_votes SET status = 'concluido', results_applied_at = now() WHERE id = $1", [v])
  const a = await saldo(j1), idem = randomUUID(); await Promise.all([karma(anf, v, j1, 50, { idem }), karma(anf, v, j1, 50, { idem })]); eq(await saldo(j1), a + 50, 'uma vez só'); eq((await karma(anf, v, j1, 100, { idem })).status, 409, 'mesmo número, outro valor')
  ok200(await karma(owner, v, j1, -200), 'Owner tira'); eq(await saldo(j1), a - 150, 'saldo'); ok200(await karma(owner, v, j1, 999), 'três dígitos'); ok200(await karma(owner, v, j1, -999), 'e de volta')
  for (const d of [0, 1000, -1000, 1.5, 'x']) eq((await karma(anf, v, j1, d)).status, 400, `valor ${d}`); eq((await karma(anf, v, j2, 50)).status, 404, 'quem não participou'); for (const s of [dealer, j1, anf2]) eq((await karma(s, v, j1, 50)).status, 403, `${s.name} não pode`); eq(await saldo(j1), a - 150, 'nada mudou')
  eq((await anf.get('/api/record?view=staff')).json.votes.find((x) => x.id === v).entries[0].karma, -150, 'a Mesa mostra o que já foi dado'); eq((await anf.post('/api/staff', { action: 'karma.ajustar', playerId: j1.id, delta: 5, motivo: 'x' })).status, 403, 'o ajuste livre segue só do Owner')
  // o Dealer que conduz o próprio caso não recebe o valor
  const d = await dealer.record({ action: 'create', title: `SacD ${sfx}`, startsAt: Date.now() + 36e5, admission: 'aberta' }); ok200(d, 'caso do Dealer'); await q("INSERT INTO deadly_vote_entries (vote_id, player_id, admission) VALUES ($1, $2, 'aceita')", [d.json.id, j1.id]); await q("UPDATE deadly_votes SET status = 'concluido', results_applied_at = now() WHERE id = $1", [d.json.id])
  eq((await dealer.get('/api/record?view=staff')).json.votes.find((x) => x.id === d.json.id).entries[0].karma, null, 'Dealer'); eq((await karma(dealer, d.json.id, j1, 10)).status, 403, 'Dealer não dá'); ok200(await karma(anf, d.json.id, j1, 10), 'o Anfitrião dele dá')
  const r = (await owner.get('/api/casa-inteira?view=registro&assunto=dv')).json.linhas.find((x) => x.para === j1.name && x.x.includes('200 de Karma')); assert(r?.x.includes('para o Caos'), `Registro: ${r?.x}`)
})

await test('banco sem a tabela: o jogo segue e o atendimento avisa', async () => {
  await q('ALTER TABLE sac_chamados RENAME TO sac_chamados_fora')
  try { eq(await novas(j1), 0, 'dados da pessoa'); const r = await j1.get('/api/sac'); eq([r.status, r.json?.code], [503, 'banco_desatualizado'], 'aviso') } finally { await q('ALTER TABLE sac_chamados_fora RENAME TO sac_chamados') }
})

await db.end()
console.log(`\nAtendimento: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
