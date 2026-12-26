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
  // já passaram do tutorial (antes dele o jogador só vê e entra em casos tutoriais)
  for (const s of [j1, j2]) await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'diario', 'teste') ON CONFLICT DO NOTHING", [s.id])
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

/* ---------- repetir um pedido e aprovar o que mudou ---------- */
await test('o mesmo número de pedido nunca cria duas vezes', async () => {
  const saldo = async () => (await q("SELECT coalesce(sum(quantity), 0)::int AS n FROM reward_proposals WHERE recipient_id = $1 AND justification = $2 AND status = 'entregue'", [j2.id, `idem ${sfx}`]))[0].n
  const idem = `teste-${sfx}`
  const b = { action: 'recompensa.propor', tipo: 'externa', origem: 'Teste', destinatarioId: j2.id, recurso: 'tempo', chave: null, quantidade: 5, justificativa: `idem ${sfx}`, aprovar: true, entregar: true, idem }
  const rs = await Promise.all([staff(owner, b), staff(owner, b), staff(owner, b)]) // três ao mesmo tempo
  rs.forEach((r) => ok200(r, 'conceder'))
  eq(new Set(rs.map((r) => r.json.id)).size, 1, 'a mesma recompensa')
  eq((await staff(owner, b)).json.id, rs[0].json.id, 'e depois também')
  eq(await saldo(), 5, 'entregue uma vez')
  ok200(await staff(anf, { ...b, tipo: 'evento', aprovar: false, entregar: false }), 'o número é de cada pessoa')
  const c = { action: 'create', title: `Idem ${sfx}`, startsAt: Date.now() + H, admission: 'livre', prizes: [], idem: `caso-${sfx}` }
  eq((await dealer.record(c)).json.id, (await dealer.record(c)).json.id, 'um caso só')
  const e = { action: 'evento.salvar', tipo: 'especial', titulo: `Idem ${sfx}`, descricao: '', inicio: Date.now() + DIA, destaques: [], idem: `evento-${sfx}` }
  const [e1, e2] = [await owner.post('/api/salao', e), await owner.post('/api/salao', e)]
  ok200(e1, 'evento')
  eq(e1.json.id, e2.json.id, 'um evento só')
  await owner.post('/api/salao', { action: 'evento.remover', id: e1.json.id })
  // o mesmo número com outro conteúdo não finge que entrou
  const troca = await staff(owner, { ...b, destinatarioId: j1.id })
  eq(troca.status, 409, 'outra pessoa, mesmo número')
  assert(/O pedido anterior já entrou/.test(troca.json.error), 'diz o porquê: ' + troca.json.error)
  eq((await staff(owner, { ...b, entregar: false })).status, 409, 'outra forma de entregar')
  // um pedido que falhou não gasta o número: corrigir e enviar de novo funciona
  const ruim = `ruim-${sfx}`
  eq((await dealer.record({ ...c, title: '', idem: ruim })).status, 400, 'sem título')
  ok200(await dealer.record({ ...c, title: `Idem2 ${sfx}`, idem: ruim }), 'corrigido')
})

await test('aprovar uma versão que mudou é recusado', async () => {
  const seg = new Date(Date.now() - 3 * H); seg.setUTCDate(seg.getUTCDate() - ((seg.getUTCDay() + 6) % 7))
  const plano = { action: 'plano.criar', semana: seg.toISOString().slice(0, 10), jogo: 'chess', criterio: 'top1', recurso: 'tempo', chave: null, quantidade: 5, nota: '', idem: `plano-${sfx}` }
  const [p1, p2] = [await anf.post('/api/cosmeticos', plano), await anf.post('/api/cosmeticos', plano)]
  ok200(p1, 'plano')
  eq(p1.json.id, p2.json.id, 'um plano só')
  const id = p1.json.id
  ok200(await anf.post('/api/cosmeticos', { ...plano, action: 'plano.editar', id, quantidade: 9 }), 'editar')
  eq((await owner.post('/api/cosmeticos', { action: 'plano.aprovar', id, rev: 0 })).status, 409, 'plano mudou')
  ok200(await owner.post('/api/cosmeticos', { action: 'plano.aprovar', id, rev: 1 }), 'com a versão certa')
  ok200(await owner.post('/api/cosmeticos', { action: 'plano.cancelar', id }), 'cancelar')
  const r = await staff(anf, { action: 'recompensa.propor', tipo: 'externa', origem: 'Teste', destinatarioId: j2.id, recurso: 'tempo', chave: null, quantidade: 5, justificativa: 'versão' })
  ok200(await staff(anf, { action: 'recompensa.editar', id: r.json.id, quantidade: 50 }), 'editar recompensa')
  eq((await staff(owner, { action: 'recompensa.aprovar', id: r.json.id, rev: 1, entregar: true })).status, 409, 'recompensa mudou')
  eq((await staff(owner, { action: 'recompensa.rejeitar', id: r.json.id, rev: 1 })).status, 409, 'recusar também confere')
  ok200(await staff(owner, { action: 'recompensa.rejeitar', id: r.json.id, rev: 2 }), 'com a versão certa')
})

await test('salvar a ficha e aplicar o resultado conferem o que a pessoa estava vendo', async () => {
  const ficha = { title: `Visto ${sfx}`, location: null, arc: null, briefing: null, startsAt: Date.now() + H, maxParticipants: null, pesoMaximo: null, admission: 'livre', prizes: [{ recurso: 'tempo', chave: null, quantidade: 30, label: null }] }
  const id = (await dealer.record({ action: 'create', ...ficha })).json.id
  ok200(await dealer.record({ action: 'edit', voteId: id, ...ficha, location: 'Salão', visto: ficha }), 'nada mudou')
  eq((await owner.record({ action: 'edit', voteId: id, ...ficha, visto: ficha })).status, 409, 'o local mudou')
  ok200(await owner.record({ action: 'edit', voteId: id, ...ficha, location: 'Salão', visto: { ...ficha, location: ' Salão ' } }), 'com a ficha certa')
  const local = { ...ficha, location: 'Salão' }
  ok200(await owner.record({ action: 'edit', voteId: id, ...local, dif: { v: '7', n: 'copas' }, visto: { ...local, dif: null } }), 'põe a carta')
  eq((await dealer.record({ action: 'edit', voteId: id, ...local, dif: { v: '2', n: 'paus' }, visto: { ...local, dif: null } })).status, 409, 'a carta mudou')
  for (const j of [j1, j2]) ok200(await j.record({ action: 'join', voteId: id, cartas: [] }), 'entrar')
  ok200(await dealer.record({ action: 'status', voteId: id, status: 'concluido' }), 'encerrar')
  ok200(await dealer.record({ action: 'decision', voteId: id, playerId: '*', decision: 'morreu' }), 'todos')
  ok200(await dealer.record({ action: 'decision', voteId: id, playerId: j1.id, decision: 'outro', note: 'fugiu  pela   janela' }), 'nota')
  ok200(await dealer.record({ action: 'entryPrizes', voteId: id, playerId: j1.id, prizes: [{ recurso: 'tempo', chave: null, quantidade: 5, label: 'extra' }] }), 'individual')
  const extra = [{ recurso: 'tempo', chave: null, quantidade: 5, label: 'extra' }]
  const visto = { premios: ficha.prizes, espera: [], pessoas: [{ id: j2.id, d: 'morreu', nota: '', premios: [] }, { id: j1.id, d: 'outro', nota: 'fugiu pela janela', premios: extra }] }
  const ap = (v) => dealer.record({ action: 'apply', voteId: id, visto: v })
  const com = (i, x) => ({ ...visto, pessoas: visto.pessoas.map((p, k) => (k === i ? { ...p, ...x } : p)) })
  eq((await ap(com(0, { d: 'premio' }))).status, 409, 'outra decisão')
  eq((await ap(com(1, { premios: [] }))).status, 409, 'sem o individual')
  eq((await ap({ ...visto, premios: [] })).status, 409, 'sem o prêmio do caso')
  eq((await ap({ ...visto, espera: [j2.id] })).status, 409, 'alguém em análise')
  eq((await caso(dealer, id)).appliedAt, null, 'nada foi aplicado')
  const r = await ap(visto)
  ok200(r, 'aplicar')
  eq(r.json.aplicou, true, 'aplicou')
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
  eq(l.map((x) => x.t), ['retira', 'nao'], 'linha')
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

/* ---------- Supervisão: Virtudes, Calendário, Convites e equipe ---------- */
await test('evolução de Estágio: diz o Arcano, recusa a tela velha, e o Potencial não entra em dobro', async () => {
  const vir = (s, b) => s.post('/api/virtudes', b)
  const ver = async () => (await owner.get('/api/virtudes?view=mesa&q=' + encodeURIComponent(j2.name))).json.jogadores.find((p) => p.id === j2.id)
  ok200(await vir(owner, { action: 'arcano', playerId: j2.id, arcano: 'forca' }), 'arcano')
  const b = { action: 'potencial', playerId: j2.id, virtude: 'copas', quantidade: 400, motivo: 'teste', idem: `pp-${sfx}` }
  const [r1, r2] = await Promise.all([vir(owner, b), vir(owner, b)])
  ok200(r1, 'potencial'); ok200(r2, 'repetido')
  eq((await ver()).pp.copas, r1.json.aplicado, 'uma vez só')
  eq((await vir(owner, { ...b, quantidade: 3 })).status, 409, 'mesmo número, outra quantia')
  const v = await ver(), de = v.arcanos.find((x) => x.key === 'forca').estagio
  if (v.total >= v.minimo) {
    ok200(await vir(anf, { action: 'evoluir', playerId: j2.id, arcano: 'forca', de }), 'evoluir')
    const n = await ver()
    eq([n.evolucoes[0].arcano, n.evolucoes[0].de, n.evolucoes[0].para], ['forca', de, de + 1], 'o histórico diz qual Arcano')
  }
  eq((await vir(anf, { action: 'evoluir', playerId: j2.id, arcano: 'forca', de: de + 5 })).status, 409, 'tela velha')
})

await test('Calendário e convites: um de cada, e o nome do Owner não aparece a quem não é Owner', async () => {
  const cal = (s, b) => s.post('/api/calendario', b), ver = async (s) => (await s.get('/api/calendario?view=mesa')).json.eventos
  const e = { action: 'evento.salvar', titulo: `Sup ${sfx}`, descricao: '', inicio: '2031-02-03', fim: '2031-02-03', anual: false, enfase: 'folga', arte: null, idem: `cal-${sfx}` }
  const [e1, e2] = await Promise.all([cal(owner, e), cal(owner, e)])
  ok200(e1, 'evento'); eq(e1.json.id, e2.json.id, 'um evento só')
  eq((await ver(owner)).find((x) => x.id === e1.json.id).autor, owner.name, 'o Owner vê')
  eq((await ver(anf)).find((x) => x.id === e1.json.id).autor, null, 'o Anfitrião não')
  ok200(await cal(owner, { action: 'evento.remover', id: e1.json.id }), 'remover')
  const c = { action: 'create', role: 'dealer', note: `sup ${sfx}`, supervisorId: anf.id, idem: `conv-${sfx}` }
  const [c1, c2] = await Promise.all([owner.post('/api/invites', c), owner.post('/api/invites', c)])
  ok200(c1, 'convite'); eq(c1.json.code, c2.json.code, 'um código só')
  const l = (await owner.get('/api/invites')).json.invites.filter((i) => i.note === `sup ${sfx}`)
  eq([l.length, l[0].supervisor], [1, anf.name], 'com quem vai supervisionar')
  ok200(await owner.post('/api/invites', { action: 'revoke', code: c1.json.code }), 'cancelar')
})

await test('equipe: contagens, tempo de supervisão, busca pelo Record e troca de cargo', async () => {
  const eqp = (await owner.get('/api/staff?view=equipe')).json.equipe, d = eqp.find((p) => p.id === dealer.id)
  const [n] = await q("SELECT count(*)::int AS casos, (count(*) FILTER (WHERE results_applied_at IS NULL AND status NOT IN ('cancelado', 'falha')))::int AS abertos FROM deadly_votes WHERE created_by = $1", [dealer.id])
  eq([d.casos, d.abertos], [n.casos, n.abertos], 'casos do Dealer')
  eq([d.supervisorId, d.historico.at(-1).nome, d.historico.at(-1).ate], [anf.id, anf.name, null], 'supervisão de hoje')
  assert((await anf.get('/api/staff?view=equipe')).json.equipe.every((p) => p.supervisorId === anf.id), 'o Anfitrião só vê os seus')
  const eu = (await owner.get('/api/staff?view=jogadores&q=' + encodeURIComponent(j1.name))).json.jogadores.find((p) => p.id === j1.id)
  assert((await owner.get('/api/staff?view=jogadores&q=' + encodeURIComponent(eu.record))).json.jogadores.some((p) => p.id === j1.id), 'pelo Record ' + eu.record)
  const r = await staff(owner, { action: 'cargo.definir', playerId: anf.id, cargo: 'player' })
  eq(r.status, 409, 'Anfitrião com Dealers')
  assert(/transfira os Dealers/.test(r.json.error), r.json.error)
})

await test('semana autorizada: o Anfitrião aprova e distribui aquela semana, e só ela', async () => {
  const sem = (await owner.get('/api/cosmeticos?view=planos')).json.semanas, ref = `Semana ${sem.atual}`
  const plano = (semana, nota) => anf.post('/api/cosmeticos', { action: 'plano.criar', semana, jogo: 'chess', criterio: 'top1', recurso: 'tempo', chave: null, quantidade: 5, nota })
  const a = await plano(sem.atual, `aut ${sfx}`), b = await plano(sem.proxima, `aut ${sfx}`)
  ok200(a, 'plano'); ok200(b, 'outro plano')
  const rec = { action: 'recompensa.propor', tipo: 'semanal', origem: ref, destinatarioId: j2.id, recurso: 'tempo', chave: null, quantidade: 5, justificativa: `semanal ${sfx}` }
  const r = await staff(anf, rec); ok200(r, 'propor semanal')
  eq((await staff(anf, { action: 'recompensa.aprovar', id: r.json.id, entregar: true })).status, 403, 'sem autorização')
  eq((await anf.post('/api/cosmeticos', { action: 'plano.aprovar', id: a.json.id })).status, 403, 'plano sem autorização')
  ok200(await staff(owner, { action: 'autorizacao.conceder', granteeId: anf.id, escopo: 'recompensa.semanal', ref, expiresAt: null }), 'autorizar')
  const lista = async () => (await anf.get('/api/staff?view=recompensas')).json.recompensas.find((x) => x.id === r.json.id)
  eq((await lista()).podeAprovar, true, 'aparece em Decidir')
  ok200(await staff(anf, { action: 'recompensa.aprovar', id: r.json.id, entregar: true }), 'aprova a recompensa')
  ok200(await anf.post('/api/cosmeticos', { action: 'plano.aprovar', id: a.json.id }), 'aprova o plano')
  ok200(await anf.post('/api/cosmeticos', { action: 'plano.distribuir', id: a.json.id }), 'distribui')
  eq((await anf.post('/api/cosmeticos', { action: 'plano.aprovar', id: b.json.id })).status, 403, 'a outra semana não')
})

await test('o nome do Owner não chega ao Dealer nem ao Anfitrião pelas recompensas, planos e casos', async () => {
  const p = await staff(dealer, { action: 'recompensa.propor', tipo: 'evento', voteId: voto, destinatarioId: j1.id, recurso: 'tempo', chave: null, quantidade: 5, justificativa: `nome ${sfx}` })
  ok200(p, 'propor'); ok200(await staff(owner, { action: 'recompensa.aprovar', id: p.json.id, entregar: true }), 'o Owner aprova')
  ok200(await staff(owner, { action: 'recompensa.desfazer', id: p.json.id, simular: true }), 'simular')
  const { semanas } = (await owner.get('/api/cosmeticos?view=planos')).json
  ok200(await owner.post('/api/cosmeticos', { action: 'plano.criar', semana: semanas.proxima, jogo: 'bluff', criterio: 'top1', recurso: 'tempo', chave: null, quantidade: 5, nota: `nome ${sfx}`, aprovar: true }), 'plano do Owner')
  for (const s of [dealer, anf]) for (const v of ['/api/staff?view=recompensas', '/api/cosmeticos?view=planos', '/api/record?view=staff']) {
    const t = await s.get(v); eq(t.status, 200, v)
    assert(!t.text.includes(owner.name), `${s.name} vê o nome do Owner em ${v}`)
    if (!v.includes('record')) assert(!t.text.includes(owner.id), `nem o número dele em ${v}`)
  }
  const vi = async (s) => (await s.get('/api/staff?view=recompensas')).json.recompensas.find((x) => x.id === p.json.id)
  eq([(await vi(dealer)).autorizadoPorNome, (await vi(owner)).autorizadoPorNome], ['Mesa alta', owner.name], 'quem autorizou')
})

await test('anúncio pago chega à fila da equipe com o que custou', async () => {
  const [a] = await q("INSERT INTO salao_anuncios (autor_id, tipo, titulo, texto, custo, status) VALUES ($1, 'propaganda', $2, 'texto do teste', 90, 'pendente') RETURNING id", [j1.id, `Pago ${sfx}`])
  eq((await dealer.get('/api/salao?view=avaliacao')).json.anuncios.find((x) => x.id === a.id)?.custo, 90, 'custo')
  await q('DELETE FROM salao_anuncios WHERE id = $1', [a.id])
})

await db.end()
console.log(`\nMesa: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
