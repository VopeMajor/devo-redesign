// Teste de servidor da Mesa da equipe do v3: carta de dificuldade e Red Coringa, desfazer uma recompensa entregue
// (item com dívida, Tempo com piso, carta, Arcano) e o relógio do Salão (antecipar, extra, sem hora, fechar, calendário,
// lote aprovado). Cria os próprios convites. Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/mesa-test.mjs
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
const H = 3600_000
const DIA = 24 * H

await test('migração da Mesa é idempotente', async () => {
  const sql = readFileSync(join(here, '..', 'mesa-migration.sql'), 'utf8')
  await db.query(sql)
  await db.query(sql)
})

let owner, anf, dealer, j1, j2
await test('contas', async () => {
  for (const [c, r] of [['OW', 'owner'], ['AN', 'anfitriao'], ['J1', 'player'], ['J2', 'player']]) {
    await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [`DEVO-${sfx.toUpperCase().slice(-4)}-ME${c}`, r, 'teste mesa'])
  }
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-ME${c}`
  owner = await signUp(`MesOwn${sfx}`, cod('OW'))
  anf = await signUp(`MesAnf${sfx}`, cod('AN'))
  const inv = await anf.post('/api/invites', { action: 'create', role: 'dealer' })
  ok200(inv, 'convite de dealer')
  dealer = await signUp(`MesDlr${sfx}`, inv.json.code)
  j1 = await signUp(`MesJoa${sfx}`, cod('J1'))
  j2 = await signUp(`MesJob${sfx}`, cod('J2'))
})
const staff = (s, b) => s.post('/api/staff', b)
const caso = async (s, id) => (await s.get('/api/record?view=staff')).json.votes.find((v) => v.id === id)

/* ---------- carta de dificuldade ---------- */
let voto
await test('dificuldade: nasce com a carta, muda antes da sessão, trava depois', async () => {
  const base = { title: `Mesa ${sfx}`, startsAt: Date.now() + H, admission: 'livre', prizes: [] }
  const r = await dealer.record({ action: 'create', ...base, dif: { v: 'Q', n: 'espadas' } })
  ok200(r, 'criar')
  voto = r.json.id
  eq((await caso(dealer, voto)).dif, { v: 'Q', n: 'espadas', red: false }, 'carta')
  eq((await dealer.record({ action: 'edit', voteId: voto, ...base, dif: { v: '11', n: 'copas' } })).status, 400, 'carta que não existe')
  ok200(await dealer.record({ action: 'edit', voteId: voto, ...base, dif: { v: '7', n: 'copas' } }), 'trocar')
  ok200(await dealer.record({ action: 'edit', voteId: voto, ...base }), 'editar sem mandar a carta')
  eq((await caso(dealer, voto)).dif.v, '7', 'continua a carta')
  eq((await dealer.record({ action: 'red', voteId: voto })).status, 409, 'red antes da sessão')
  ok200(await j1.record({ action: 'join', voteId: voto }), 'inscrição')
  ok200(await dealer.record({ action: 'status', voteId: voto, status: 'em-progresso' }), 'começa')
  eq((await dealer.record({ action: 'edit', voteId: voto, ...base, dif: { v: 'K', n: 'copas' } })).status, 409, 'trocar depois de começar')
  ok200(await dealer.record({ action: 'edit', voteId: voto, ...base, dif: { v: '7', n: 'copas' } }), 'salvar a mesma carta')
  eq((await j1.record({ action: 'red', voteId: voto })).status, 403, 'jogador não revela')
  ok200(await dealer.record({ action: 'red', voteId: voto }), 'red')
  ok200(await dealer.record({ action: 'red', voteId: voto }), 'red de novo não quebra')
  const [log] = await q("SELECT count(*)::int AS n FROM admin_log WHERE action = 'deadly_vote.red_coringa' AND ref = $1", [voto])
  eq(log.n, 1, 'um registro só')
  eq((await j1.get('/api/record')).json.votes.find((v) => v.id === voto).dif, { v: '7', n: 'copas', red: true }, 'o jogador vê')
})

await test('fotos: só a equipe, e só de quem tem', async () => {
  eq((await j1.get('/api/staff?view=pessoas')).status, 403, 'jogador')
  eq((await j1.get(`/api/record/avatar?de=${j2.id}`)).status, 404, 'foto de outro')
  const px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
  await q('UPDATE players SET avatar = $2, avatar_updated_at = now() WHERE id = $1', [j1.id, px])
  const f = await dealer.get('/api/staff?view=pessoas')
  ok200(f, 'pessoas')
  eq([f.json.eu, Object.keys(f.json.fotos), f.json.novatos], [dealer.id, [j1.id], 0], 'o Dealer só vê os inscritos dele')
  const g = await anf.get('/api/staff?view=pessoas')
  assert(g.json.fotos[j1.id] && g.json.novatos >= 1, 'anfitrião: ' + g.text.slice(0, 200))
  eq((await dealer.get(`/api/record/avatar?de=${j1.id}`)).status, 200, 'a foto')
})

/* ---------- desfazer ---------- */
const da = async (rec, para = j1) => {
  const r = await staff(owner, { action: 'recompensa.propor', tipo: 'externa', origem: 'Teste', destinatarioId: para.id, justificativa: 'Teste da mesa', aprovar: true, entregar: true, ...rec })
  ok200(r, 'dar')
  return r.json.id
}
const simula = async (id) => {
  const r = await staff(owner, { action: 'recompensa.desfazer', id, simular: true })
  ok200(r, 'simular')
  return r.json.linhas
}
const saldo = async (item, s = j1) => Number((await q('SELECT quantity FROM player_items WHERE player_id = $1 AND item_key = $2', [s.id, item]))[0]?.quantity ?? 0)

await test('desfazer: só Owner, com motivo, uma vez; o que foi gasto vira dívida e sai do próximo ganho', async () => {
  const id = await da({ recurso: 'item', chave: 'fragmento_arcano', quantidade: 10 })
  eq((await staff(anf, { action: 'recompensa.desfazer', id, simular: true })).status, 403, 'anfitrião')
  eq((await staff(dealer, { action: 'recompensa.desfazer', id, simular: true })).status, 403, 'dealer')
  await q("SELECT devo_item_consume($1, 'fragmento_arcano', 7, 'teste')", [j1.id])
  const l = await simula(id)
  eq(l.map((x) => x.t), ['retira', 'vira'], 'linhas')
  eq(await saldo('fragmento_arcano'), 3, 'simular não mexe')
  eq((await staff(owner, { action: 'recompensa.desfazer', id, conferido: l.map((x) => x.txt), nota: '' })).status, 400, 'sem motivo')
  await q("SELECT devo_item_consume($1, 'fragmento_arcano', 1, 'teste')", [j1.id])
  const velho = await staff(owner, { action: 'recompensa.desfazer', id, conferido: l.map((x) => x.txt), nota: 'motivo' })
  assert(velho.json.mudou && !velho.json.recompensa, 'mudou: ' + velho.text)
  eq(await saldo('fragmento_arcano'), 2, 'nada foi tirado')
  const n = velho.json.linhas
  const r = await staff(owner, { action: 'recompensa.desfazer', id, conferido: n.map((x) => x.txt), dividas: [false, true], nota: 'Enviado por engano' })
  ok200(r, 'desfazer')
  eq(r.json.recompensa.status, 'desfeita', 'estado')
  eq(await saldo('fragmento_arcano'), 0, 'retirou o que havia')
  eq((await staff(owner, { action: 'recompensa.desfazer', id, conferido: [], nota: 'de novo' })).status, 409, 'duas vezes')
  await da({ recurso: 'item', chave: 'fragmento_arcano', quantidade: 5 })
  eq(await saldo('fragmento_arcano'), 0, 'dívida de 8: os 5 saem')
  await da({ recurso: 'item', chave: 'fragmento_arcano', quantidade: 5 })
  eq(await saldo('fragmento_arcano'), 2, 'faltavam 3')
  const [d] = await q('SELECT restante::int AS r, quitada_at IS NOT NULL AS q FROM player_dividas WHERE player_id = $1', [j1.id])
  eq(d, { r: 0, q: true }, 'quitada')
  const lista = (await owner.get('/api/staff?view=recompensas')).json.recompensas.find((x) => x.id === id)
  assert(lista.desfeita?.por && lista.desfeita.motivo === 'Enviado por engano' && lista.desfeita.relatorio.length === 2, 'histórico: ' + JSON.stringify(lista.desfeita))
  const [g] = await q("SELECT count(*)::int AS n FROM admin_log WHERE action = 'recompensa.desfeita' AND ref = $1", [id])
  eq(g.n, 1, 'registro')
})

await test('desfazer Tempo não derruba o pulso abaixo de uma hora', async () => {
  await q('INSERT INTO player_saves (player_id, data) VALUES ($1, $2) ON CONFLICT (player_id) DO UPDATE SET data = EXCLUDED.data', [j2.id, JSON.stringify({ timerEndsAt: Date.now() + 2 * H + 60_000, inventory: [] })])
  const id = await da({ recurso: 'tempo', quantidade: 600 }, j2)
  let l = await simula(id)
  eq(l.map((x) => x.txt), ['10h de tempo'], 'cabe tudo')
  await q('UPDATE arcade_profiles SET time_pending_ms = 0 WHERE player_id = $1', [j2.id]) // como se tivesse gasto
  l = await simula(id)
  eq(l.map((x) => x.t), ['retira', 'nao'], 'só uma parte')
  eq(l[0].txt, '1h de tempo', 'até o piso')
  ok200(await staff(owner, { action: 'recompensa.desfazer', id, conferido: l.map((x) => x.txt), nota: 'motivo' }), 'desfazer')
  const [p] = await q('SELECT time_pending_ms::bigint::text AS v FROM arcade_profiles WHERE player_id = $1', [j2.id])
  eq(p.v, String(-H), 'desconto')
})

await test('desfazer carta: na entrega, no inventário (e o save não a traz de volta) e já fora', async () => {
  const a = await da({ recurso: 'carta', chave: 'xadrez_peao', quantidade: 1 }, j2)
  let l = await simula(a)
  ok200(await staff(owner, { action: 'recompensa.desfazer', id: a, conferido: l.map((x) => x.txt), nota: 'motivo' }), 'antes do resgate')
  const res = await j2.post('/api/eu', { action: 'cartas.resgatar' })
  ok200(res, 'resgatar')
  eq(res.json.cartas.length, 0, 'nada a resgatar')
  const b = await da({ recurso: 'carta', chave: 'xadrez_torre', quantidade: 2 }, j2)
  const c = (await j2.post('/api/eu', { action: 'cartas.resgatar' })).json.cartas
  eq(c.length, 2, 'duas cartas')
  const inv = c.map((x) => ({ uid: `dlv-${x.id}`, cardId: x.cardId, origin: x.origin, acquiredAt: x.createdAt }))
  await q("UPDATE card_deliveries SET claimed_at = now() - interval '1 hour' WHERE player_id = $1", [j2.id])
  await q("UPDATE player_saves SET data = jsonb_set(data, '{inventory}', $2) WHERE player_id = $1", [j2.id, JSON.stringify([inv[0], { uid: 'outra', cardId: 'escudo', origin: 'x', acquiredAt: 1 }])])
  l = await simula(b)
  eq(l.map((x) => x.t), ['retira', 'nao'], 'uma fora')
  ok200(await staff(owner, { action: 'recompensa.desfazer', id: b, conferido: l.map((x) => x.txt), nota: 'motivo' }), 'desfazer')
  const [s] = await q("SELECT data->'inventory' AS i FROM player_saves WHERE player_id = $1", [j2.id])
  eq(s.i.map((x) => x.uid), ['outra'], 'saiu só ela')
})

await test('desfazer Arcano ainda não escolhido apaga a escolha', async () => {
  const id = await da({ recurso: 'arcano', chave: 'mago,forca,sol', quantidade: 1 }, j2)
  const l = await simula(id)
  eq(l.map((x) => x.t), ['retira'], 'linha')
  ok200(await staff(owner, { action: 'recompensa.desfazer', id, conferido: l.map((x) => x.txt), nota: 'motivo' }), 'desfazer')
  eq((await q('SELECT 1 FROM arcano_escolhas WHERE reward_id = $1', [id])).length, 0, 'sem escolha')
})

await test('o banco não deixa desfazer por fora da regra', async () => {
  const id = await da({ recurso: 'item', chave: 'dracma_comum', quantidade: 1 })
  for (const [por, nota] of [[anf.id, 'motivo'], [owner.id, ''], [null, 'motivo']]) {
    const e = await q("UPDATE reward_proposals SET status = 'desfeita', undone_by = $2, undo_note = $3 WHERE id = $1", [id, por, nota]).catch((x) => x)
    assert(/DESFAZER_NAO_PERMITIDO/.test(e?.message ?? ''), `${por} ${nota}: ${e?.message}`)
  }
})

/* ---------- Salão ---------- */
const [guardado] = await q("SELECT value FROM devo_config WHERE key = 'salao.calendario'")
const poe = (v) => q("INSERT INTO devo_config (key, value) VALUES ('salao.calendario', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [JSON.stringify(v)])
const mesa = async (s = owner) => (await s.get('/api/salao?view=avaliacao')).json
const sal = (s, b) => s.post('/api/salao', b)
const perto = (a, b, what, tol = 20_000) => assert(Math.abs(a - b) < tol, `${what}: ${new Date(a).toISOString()} ≠ ${new Date(b).toISOString()}`)
// longe das edições dos outros testes, para não liquidar lote de ninguém
const N0 = 900_000 + Math.floor(Math.random() * 50_000) * 2
const fechadoEm = (n) => ({ ancora: new Date(Date.now() - n * 3 * DIA - 30 * H).toISOString(), intervalo_dias: 3, duracao_horas: 24, forcar: null })
const poeLote = async (s, edicao, min = 60) =>
  (await q("INSERT INTO salao_lotes (seller_id, card_uid, card_id, card_rarity, contrato, taxa_divulgacao, comissao_pct, lance_minimo, incremento, status, edicao) VALUES ($1, $2, 'xadrez_rei', 'lendaria', 'avulso', 20, 15, $4, 5, 'aprovado', $3) RETURNING id", [s.id, `t-${sfx}-${Math.random()}`, edicao, min]))[0].id
const outros = await q("SELECT id, edicao FROM salao_lotes WHERE status = 'aprovado'")
await q("UPDATE salao_lotes SET edicao = 9000000 WHERE status = 'aprovado'")

try {
  await test('lote aprovado: muda de edição e de lance, respeita a lotação, cancela devolvendo', async () => {
    await poe(fechadoEm(N0))
    const id = await poeLote(j1, N0 + 1)
    const m = await mesa(anf)
    eq(m.relogio.corrente.n, N0, 'edição')
    eq(m.aprovados.find((l) => l.id === id)?.edicao, N0 + 1, 'na fila')
    eq((await sal(dealer, { action: 'lote.editar', loteId: id, edicao: N0 + 2 })).status, 403, 'dealer não')
    eq((await sal(anf, { action: 'lote.editar', loteId: id, edicao: N0 })).status, 400, 'edição passada')
    eq((await sal(anf, { action: 'lote.editar', loteId: id, lanceMinimo: 5 })).status, 400, 'lance baixo')
    ok200(await sal(anf, { action: 'lote.editar', loteId: id, edicao: N0 + 2, lanceMinimo: 90 }), 'editar')
    for (let i = 0; i < m.vagas.total; i++) await poeLote(j2, N0 + 3)
    eq((await sal(anf, { action: 'lote.editar', loteId: id, edicao: N0 + 3 })).status, 409, 'lotada')
    ok200(await sal(anf, { action: 'lote.cancelar', loteId: id }), 'cancelar')
    eq((await sal(anf, { action: 'lote.cancelar', loteId: id })).status, 409, 'cancelar de novo')
    const [d] = await q('SELECT count(*)::int AS n FROM card_deliveries WHERE idem_key = $1', [`salao:lote:${id}:devolucao`])
    eq(d.n, 1, 'carta de volta')
  })

  await test('antecipar: a próxima edição abre agora com os lotes dela e as seguintes contam de hoje; fechar encerra', async () => {
    await poe(fechadoEm(N0))
    const id = await poeLote(j1, N0 + 1)
    eq((await sal(dealer, { action: 'relogio.abrir', modo: 'prox' })).status, 403, 'dealer não')
    ok200(await sal(anf, { action: 'relogio.abrir', modo: 'prox' }), 'abrir')
    eq((await sal(anf, { action: 'relogio.abrir', modo: 'extra' })).status, 409, 'já aberto')
    let r = (await mesa()).relogio
    eq([r.aberto, r.corrente.n, r.extra], [true, N0 + 1, false], 'aberta')
    perto(r.fechaEm, Date.now() + DIA, 'fecha')
    perto(r.proxima.inicio, Date.now() + 3 * DIA, 'próxima')
    eq((await sal(anf, { action: 'lote.cancelar', loteId: id })).status, 409, 'em leilão não cancela')
    ok200(await sal(anf, { action: 'relogio.fechar' }), 'anfitrião fecha')
    r = (await mesa()).relogio
    eq([r.aberto, r.corrente.n], [false, N0 + 1], 'fechada')
    perto(r.proxima.inicio, Date.now() + 3 * DIA, 'a próxima não mudou')
    eq((await q('SELECT status FROM salao_lotes WHERE id = $1', [id]))[0].status, 'devolvido', 'sem lance volta')
    eq((await sal(anf, { action: 'relogio.fechar' })).status, 409, 'já fechado')
  })

  await test('extra: abre sem os lotes da fila, não passa da próxima abertura e não mexe no calendário', async () => {
    await poe({ ...fechadoEm(N0), ancora: new Date(Date.now() - N0 * 3 * DIA - 3 * DIA + 5 * H).toISOString() })
    const id = await poeLote(j1, N0 + 1)
    const antes = (await mesa()).relogio.proxima
    ok200(await sal(anf, { action: 'relogio.abrir', modo: 'extra' }), 'extra')
    let r = (await mesa()).relogio
    eq([r.aberto, r.extra, r.corrente.n, r.fechaEm], [true, true, N0, antes.inicio], 'fecha na próxima')
    eq((await q('SELECT status FROM salao_lotes WHERE id = $1', [id]))[0].status, 'aprovado', 'lote espera')
    ok200(await sal(anf, { action: 'relogio.fechar' }), 'fechar')
    r = (await mesa()).relogio
    eq([r.aberto, r.proxima], [false, antes], 'calendário igual')
  })

  await test('sem hora para fechar: só Owner; o calendário espera e a próxima edição leva o número seguinte', async () => {
    const cfg = fechadoEm(N0)
    await poe(cfg)
    const id = await poeLote(j1, N0 + 1)
    eq((await sal(anf, { action: 'relogio.abrir', modo: 'ordem' })).status, 403, 'anfitrião não')
    ok200(await sal(owner, { action: 'relogio.abrir', modo: 'ordem' }), 'ordem')
    // passam dez dias
    const [c] = await q("SELECT value AS v FROM devo_config WHERE key = 'salao.calendario'")
    await poe({ ...c.v, ancora: new Date(Date.parse(c.v.ancora) - 10 * DIA).toISOString() })
    let r = (await mesa()).relogio
    eq([r.aberto, r.corrente.n, r.proxima.n, r.fechaEm], [true, N0, N0 + 1, null], 'parado')
    eq((await q('SELECT status FROM salao_lotes WHERE id = $1', [id]))[0].status, 'aprovado', 'lote espera')
    ok200(await sal(anf, { action: 'relogio.fechar' }), 'anfitrião fecha')
    r = (await mesa()).relogio
    eq([r.aberto, r.corrente.n, r.proxima.n], [false, N0, N0 + 1], 'sem pular número')
    assert(r.proxima.inicio > Date.now() && r.proxima.inicio < Date.now() + 3 * DIA, 'na data do calendário')
    eq((await q('SELECT status, edicao FROM salao_lotes WHERE id = $1', [id]))[0], { status: 'aprovado', edicao: N0 + 1 }, 'lote na edição dele')
  })

  await test('calendário: só Owner e fechado; os lotes acompanham; vale também para daqui a semanas', async () => {
    await poe(fechadoEm(N0))
    const prim = Date.now() + 20 * DIA
    eq((await sal(anf, { action: 'calendario.salvar', primeira: prim, intervalo: 3, duracao: 24 })).status, 403, 'anfitrião não')
    eq((await sal(owner, { action: 'calendario.salvar', primeira: prim, intervalo: 2, duracao: 60 })).status, 400, 'dura mais que o intervalo')
    ok200(await sal(owner, { action: 'calendario.salvar', primeira: prim, intervalo: 2, duracao: 12 }), 'salvar')
    let r = (await mesa()).relogio
    eq([r.aberto, r.corrente.n, r.proxima.n], [false, N0, N0 + 1], 'número seguinte')
    perto(r.proxima.inicio, prim, 'primeira abertura')
    // uma data passada: conta a partir dela, sem abrir de surpresa
    ok200(await sal(owner, { action: 'calendario.salvar', primeira: Date.now() - H, intervalo: 3, duracao: 24 }), 'data passada')
    r = (await mesa()).relogio
    eq([r.aberto, r.corrente.n, r.proxima.n], [false, N0, N0 + 1], 'continua fechado')
    perto(r.proxima.inicio, Date.now() - H + 3 * DIA, 'três dias depois da primeira')
    ok200(await sal(owner, { action: 'relogio.abrir', modo: 'prox' }), 'abrir')
    eq((await sal(owner, { action: 'calendario.salvar', primeira: prim, intervalo: 3, duracao: 24 })).status, 409, 'aberto não muda')
  })

  await test('painel antigo: abrir e soltar pela configuração passa pelas mesmas regras', async () => {
    const cfg = fechadoEm(N0)
    await poe(cfg)
    const def = (forcar) => staff(owner, { action: 'config.definir', key: 'salao.calendario', value: { ancora: cfg.ancora, intervalo_dias: 3, duracao_horas: 24, forcar } })
    ok200(await def('aberto'), 'abrir')
    eq((await mesa()).relogio.extra, true, 'sem lotes')
    ok200(await def(null), 'soltar')
    const r = (await mesa()).relogio
    eq([r.aberto, r.corrente.n, r.proxima.n], [false, N0, N0 + 1], 'fechado')
  })
} finally {
  await q("DELETE FROM salao_lotes WHERE card_uid LIKE $1 AND status = 'aprovado'", [`t-${sfx}-%`])
  for (const o of outros) await q('UPDATE salao_lotes SET edicao = $2 WHERE id = $1', [o.id, o.edicao])
  if (guardado) await poe(guardado.value)
}

await db.end()
console.log(`\nMesa: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
