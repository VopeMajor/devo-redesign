// Teste de servidor das cartas criadas na Mesa: quem pode, rascunho e carta no jogo, envio repetido, duas pessoas na mesma carta, foto,
// sorteios, prêmio e inventário com a carta nova, e o jogo com a tabela ainda ausente.
// Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/cartas-test.mjs (a última parte renomeia uma tabela: nunca no banco publicado)
import { randomUUID } from 'node:crypto'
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

const JPG = 'data:image/jpeg;base64,' + Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(300, 7)]).toString('base64')
const JPG2 = 'data:image/jpeg;base64,' + Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(300, 9)]).toString('base64')
const carta = (x = {}) => ({ nome: `Prova ${sfx}`, raridade: 'rara', tipo: 'Ataque', natureza: 'Usus', arquetipo: 'Tolo', peso: 2, efeito: 'Um efeito <b>&"', frase: '', detalhe: '', colecao: 'Prova', sorteio: true, ...x })
const salva = (s, x) => s.post('/api/cartas', { action: 'carta.salvar', ...x })
const mesa = async (s, id) => (await s.get('/api/cartas?view=mesa')).json.criadas.find((c) => c.id === id)
const jogo = async (s, id) => (await s.get('/api/cartas')).json.cartas.find((c) => c.id === id)
const img = (s, id) => fetch(`${BASE}/images/cartas/${id}/arte-512.webp`, { headers: s.headers() })

let owner, anf, dealer, j1, id
await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-CT${c}`
  for (const [c, r] of [['OW', 'owner'], ['AN', 'anfitriao'], ['J1', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste cartas'])
  owner = await signUp(`CtaOwn${sfx}`, cod('OW')); anf = await signUp(`CtaAnf${sfx}`, cod('AN')); j1 = await signUp(`CtaJoa${sfx}`, cod('J1'))
  const inv = await anf.post('/api/invites', { action: 'create', role: 'dealer', note: `cartas ${sfx}` }); ok200(inv, 'convite'); dealer = await signUp(`CtaDlr${sfx}`, inv.json.code)
})

await test('só Owner e Anfitrião', async () => {
  eq((await fetch(BASE + '/api/cartas')).status, 401, 'sem sessão')
  for (const s of [dealer, j1]) { eq((await s.get('/api/cartas?view=mesa')).status, 403, 'ver a Mesa'); eq((await salva(s, { ...carta(), novo: true, idem: randomUUID() })).status, 403, 'criar'); ok200(await s.get('/api/cartas'), 'as do jogo') }
  for (const s of [owner, anf]) ok200(await s.get('/api/cartas?view=mesa'), 'Mesa')
})

await test('criar: campos conferidos, repetir não duplica e o rascunho só a equipe vê', async () => {
  for (const x of [{ nome: ' ' }, { nome: 'x'.repeat(27) }, { raridade: 'azul' }, { tipo: 'Magia' }, { natureza: 'Nada' }, { peso: 0 }, { peso: 6 }, { peso: 1.5 }, { efeito: 'x'.repeat(131) }, { frase: 'x'.repeat(81) }, { foto: 'data:image/png;base64,AAAA' }, { foto: 'data:image/jpeg;base64,' + Buffer.alloc(300).toString('base64') }]) eq((await salva(anf, { ...carta(x), novo: true, idem: randomUUID() })).status, 400, JSON.stringify(x).slice(0, 60))
  eq((await salva(anf, { ...carta(), novo: true })).status, 400, 'sem número do pedido')
  const idem = randomUUID(), [a, b] = await Promise.all([salva(anf, { ...carta(), novo: true, idem }), salva(anf, { ...carta(), novo: true, idem })]); ok200(a, 'criar'); ok200(b, 'repetido'); eq(a.json.id, b.json.id, 'a mesma carta'); id = a.json.id
  const m = await mesa(owner, id); eq([m.noJogo, m.rev, m.por, m.efeito], [false, '1', anf.name, 'Um efeito <b>&"'], 'rascunho'); eq(await jogo(j1, id), undefined, 'jogador não vê')
})

await test('pôr no jogo exige foto e efeito; a foto do rascunho é só da equipe', async () => {
  eq((await salva(anf, { ...carta(), id, rev: '1', publicar: true })).status, 400, 'sem foto'); eq((await salva(anf, { ...carta({ efeito: '' }), id, rev: '1', foto: JPG, publicar: true })).status, 400, 'sem efeito')
  ok200(await salva(anf, { ...carta(), id, rev: '1', foto: JPG }), 'foto'); eq([(await img(anf, id)).status, (await img(j1, id)).status, (await fetch(`${BASE}/images/cartas/${id}/arte-512.webp`)).status], [200, 404, 401], 'foto do rascunho')
  const r = await salva(owner, { ...carta(), id, rev: '1', nome: 'Outra' }); eq([r.status, r.json.code], [409, 'mudou'], 'marca velha')
  ok200(await salva(owner, { ...carta(), id, rev: '2', publicar: true }), 'no jogo'); const c = await jogo(j1, id); eq([c.nome, c.raridade, c.peso, c.colecao], [`Prova ${sfx}`, 'rara', 2, 'Prova'], 'jogador vê'); assert(!('rev' in c) && !('por' in c), 'sem dados da Mesa')
  const f = await img(j1, id); eq([f.status, f.headers.get('content-type')], [200, 'image/jpeg'], 'foto no jogo'); eq((await fetch(`${BASE}/images/cartas/${id}/arte-512.webp`, { headers: { ...j1.headers(), 'if-none-match': f.headers.get('etag') } })).status, 304, 'sem baixar de novo')
})

await test('a miniatura vai nas listas; sem ela, a foto inteira', async () => {
  const peso = async (n) => (await (await fetch(`${BASE}/images/cartas/${id}/arte-${n}.webp`, { headers: j1.headers() })).arrayBuffer()).byteLength
  eq([await peso(256), await peso(512)], [304, 304], 'sem miniatura'); const m = await mesa(owner, id), MINI = 'data:image/jpeg;base64,' + Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(120, 5)]).toString('base64')
  eq((await salva(owner, { ...carta({ peso: 3 }), id, rev: m.rev, foto: JPG, mini: 'data:image/png;base64,AAAA' })).status, 400, 'miniatura estranha')
  ok200(await salva(owner, { ...carta({ peso: 3 }), id, rev: m.rev, foto: JPG, mini: MINI }), 'com miniatura'); eq([await peso(256), await peso(512)], [124, 304], 'cada uma no seu tamanho')
})

await test('a carta nova vira prêmio, chega ao inventário e fica no save', async () => {
  // as cartas só entram no personagem que já existe: sem save, o prêmio espera
  eq((await j1.post('/api/eu', { action: 'cartas.resgatar' })).json.cartas, [], 'sem personagem, nada entra'); ok200(await semeia(db, j1, { v: 1, welcomed: true, timerEndsAt: Date.now() + 50 * 36e5, inventory: [], notifications: [], threads: [], tradesCompleted: 0, arcadeUnlocked: true }), 'personagem')
  const r = await owner.post('/api/staff', { action: 'recompensa.propor', tipo: 'externa', origem: 'Teste', destinatarioId: j1.id, justificativa: 'Teste das cartas', aprovar: true, entregar: true, recurso: 'carta', chave: id, quantidade: 1 }); ok200(r, 'dar a carta')
  const cs = (await j1.post('/api/eu', { action: 'cartas.resgatar' })).json.cartas; assert(cs.some((c) => c.cardId === id), `resgate: ${JSON.stringify(cs)}`)
  const x = cs.find((c) => c.cardId === id), inv = [{ uid: `dlv-${x.id}`, cardId: id, origin: 'teste', acquiredAt: Date.now() }]
  ok200(await semeia(db, j1, { v: 1, welcomed: true, timerEndsAt: Date.now() + 50 * 36e5, inventory: inv, notifications: [], threads: [], tradesCompleted: 0, arcadeUnlocked: true }), 'save'); const [s] = await q("SELECT data->'inventory' AS i FROM player_saves WHERE player_id = $1", [j1.id]); assert(s.i.some((c) => c.cardId === id), 'ficou no save')
})

await test('mudar no jogo: vale para todos; não apaga; sair dos sorteios; foto trocada solta a antiga', async () => {
  let m = await mesa(owner, id); eq((await owner.post('/api/cartas', { action: 'carta.apagar', id, rev: m.rev })).status, 409, 'não apaga'); eq((await salva(owner, { ...carta(), id, rev: m.rev, foto: null })).status, 400, 'não fica sem foto')
  const velha = m.foto; ok200(await salva(anf, { ...carta({ nome: 'Nome novo', sorteio: false }), id, rev: m.rev, foto: JPG2 }), 'mudar'); m = await mesa(owner, id); eq([m.noJogo, m.sorteio, m.nome], [true, false, 'Nome novo'], 'continua no jogo'); eq((await jogo(j1, id)).nome, 'Nome novo', 'jogador vê a nova'); eq((await q('SELECT 1 FROM carta_fotos WHERE id = $1', [velha])).length, 0, 'foto antiga saiu')
  eq((await salva(anf, { ...carta({ nome: 'Nome novo', sorteio: false }), id, rev: m.rev })).json.mudou, 0, 'sem mudança')
  const l = (await owner.get('/api/casa-inteira?view=registro&assunto=cfg')).json.linhas.filter((x) => /Carta/.test(x.a ?? x.titulo ?? JSON.stringify(x))); assert(l.length >= 3, `Registro: ${l.length}`)
})

await test('Única: só existe uma; ela e a Promocional ficam fora de sorteio, Poço e receita', async () => {
  const criar = async (x) => { const r = await salva(owner, { ...carta(x), foto: JPG, publicar: true, novo: true, idem: randomUUID() }); ok200(r, 'criar'); return r.json.id }
  const da = (chave, quantidade = 1, para = j1) => owner.post('/api/staff', { action: 'recompensa.propor', tipo: 'externa', origem: 'Teste', destinatarioId: para.id, justificativa: 'Teste das cartas', aprovar: true, entregar: true, recurso: 'carta', chave, quantidade })
  const u = await criar({ nome: `Uma ${sfx}`, raridade: 'unica' }), p = await criar({ nome: `Promo ${sfx}`, raridade: 'promocional' }), r = await criar({ nome: `Rara ${sfx}` })
  eq([(await mesa(owner, u)).sorteio, (await mesa(owner, p)).sorteio, (await mesa(owner, r)).sorteio], [false, false, true], 'sorteio')
  eq((await da(u, 2)).status, 409, 'duas de uma vez')
  const par = (await Promise.all([da(u), da(u)])).map((x) => x.status).sort(); eq(par, [200, 409], 'duas entregas ao mesmo tempo')
  const de = await da(u); eq([de.status, /Única/.test(de.json?.error ?? '')], [409, true], 'já entregue')
  ok200(await da(p, 2), 'Promocional pode repetir'); ok200(await da(r, 2), 'Rara pode repetir')
  eq((await owner.post('/api/casa-inteira', { action: 'receita.salvar', novo: true, id: `prova_${sfx}`.toLowerCase().replace(/[^a-z0-9_]/g, ''), materiais: ['escudo', 'escudo'], resultado: p, minutos: 60, espera: 60 })).status !== 200, true, 'receita')
  let m = await mesa(owner, r); const v = await salva(owner, { ...carta({ nome: `Rara ${sfx}`, raridade: 'unica' }), id: r, rev: m.rev }); eq(v.status, 409, 'entregue duas vezes não vira Única')
  await q('DELETE FROM card_deliveries WHERE card_id = ANY($1)', [[u, p, r]]); await q('DELETE FROM reward_proposals WHERE resource_key = ANY($1)', [[u, p, r]]); await q('DELETE FROM cartas_criadas WHERE id = ANY($1)', [[u, p, r]])
})

await test('apagar rascunho', async () => {
  const r = await salva(anf, { ...carta({ nome: 'Some' }), foto: JPG2, novo: true, idem: randomUUID() }), k = r.json.id; eq((await j1.post('/api/cartas', { action: 'carta.apagar', id: k, rev: '1' })).status, 403, 'jogador'); eq((await owner.post('/api/cartas', { action: 'carta.apagar', id: k, rev: '9' })).status, 409, 'marca errada'); ok200(await owner.post('/api/cartas', { action: 'carta.apagar', id: k, rev: '1' }), 'apagar'); eq(await mesa(owner, k), undefined, 'sumiu'); eq((await img(anf, id)).status, 200, 'a foto usada por outra carta fica')
})

await test('banco sem a tabela: o jogo segue, a Mesa avisa e a carta seguinte aparece na hora', async () => {
  await q('ALTER TABLE cartas_criadas RENAME TO cartas_criadas_fora')
  try { ok200(await j1.get('/api/eu'), 'dados da pessoa'); ok200(await j1.get('/api/cartas'), 'cartas'); const r = await owner.get('/api/cartas?view=mesa'); eq([r.status, r.json?.code], [503, 'banco_desatualizado'], 'aviso') } finally { await q('ALTER TABLE cartas_criadas_fora RENAME TO cartas_criadas') }
  const r = await salva(owner, { ...carta({ nome: 'Depois do aviso' }), foto: JPG, publicar: true, novo: true, idem: randomUUID() }); ok200(r, 'criar depois do aviso'); eq((await jogo(j1, r.json.id))?.nome, 'Depois do aviso', 'aparece na hora')
  await q('DELETE FROM cartas_criadas WHERE id = $1', [r.json.id])
})

await q('DELETE FROM cartas_criadas WHERE id = $1', [id])
await db.end()
console.log(`\nCartas: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
