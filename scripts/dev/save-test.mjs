// Teste do que é do servidor no save: Tempo e cartas forjados não entram; crédito, resgate, cobrança e troca de verdade entram; e as
// Bênçãos e Maldições do altar valem (lib/devo/save-server.ts, ritos-server.ts).
// Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/save-test.mjs
import { acerta, amigoDeHoje, chanceComRitos, janelas, sobram, vezesDoVoto } from '../../lib/devo/ritos.ts'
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

const H = 3_600_000
const perto = (a, b, tol, what) => assert(Math.abs(a - b) <= tol, `${what}: ${a} longe de ${b} (${Math.round((a - b) / 1000)} s)`)

await test('contas dos ritos: Guerreiro, Tolo, fila, zerar no caminho', async () => {
  const G = 'Bênção do Guerreiro', T = 'Maldição do Tolo', r = (resultado, em, id = String(em)) => ({ id, resultado, em })
  eq(acerta(100 * H, 0, 24 * H, [r(G, 0)]), 112 * H, 'metade da perda em 24 h devolve 12 h')
  eq(acerta(100 * H, 0, 24 * H, [r(T, 0)]), 94 * H, 'um quarto a mais tira 6 h')
  eq(acerta(100 * H, 0, 48 * H, [r(G, 0)]), 112 * H, 'depois das 24 h não conta mais')
  eq(acerta(100 * H, 0, 24 * H, [r(G, 0), r(T, 0)]), 106 * H, 'as duas juntas')
  eq(acerta(10 * H, 0, 24 * H, [r(T, 0)]), 8 * H, 'zera na hora certa')
  eq(acerta(5 * H, 6 * H, 24 * H, [r(G, 0)]), 5 * H, 'pulso já zerado não volta')
  eq(acerta(acerta(100 * H, 0, 7 * H, [r(G, 0)]), 7 * H, 24 * H, [r(G, 0)]), 112 * H, 'em pedaços dá o mesmo')
  eq(janelas([r(G, 0), r(G, 5 * H)], G), [{ ini: 0, fim: 24 * H }, { ini: 24 * H, fim: 48 * H }], 'repetir entra na fila')
})
await test('contas dos ritos: oficina, Deadly Vote e Amigo', async () => {
  const r = (resultado, em) => ({ id: String(em), resultado, em }), A = 'Bênção do Artista', G = 'Maldição do Golpista', V = 'Bênção do Vidente', C = 'Maldição do Charlatão'
  eq([chanceComRitos(50, [r(A, 0)], [], H), chanceComRitos(95, [r(A, 0)], [], H), chanceComRitos(50, [r(A, 0)], [], 5 * H)], [80, 100, 50], 'Artista por 4 h')
  eq([chanceComRitos(50, [r(G, 0)], [1, 2, 3, 4], H), chanceComRitos(50, [r(G, 0)], [1, 2, 3, 4, 5], H)], [20, 50], 'Golpista em 5 tentativas')
  eq(sobram([r(G, 10)], G, 5, [1, 2, 3]), 5, 'o que veio antes não gasta')
  const v = (em, venceu) => ({ em, venceu })
  eq([vezesDoVoto([r(V, 0)], [], v(5, true)), vezesDoVoto([r(V, 0)], [v(3, false)], v(5, true)), vezesDoVoto([r(V, 0)], [v(3, true)], v(5, true)), vezesDoVoto([r(V, 0)], [], v(5, false))], [2, 2, 1, 1], 'Vidente: a próxima vitória')
  eq([vezesDoVoto([r(C, 0)], [v(1, false), v(2, true)], v(5, true)), vezesDoVoto([r(C, 0)], [v(1, true), v(2, true), v(3, true)], v(5, true)), vezesDoVoto([r(V, 0), r(C, 0)], [], v(5, true))], [0.7, 1, 1.4], 'Charlatão: três')
  const B = [{ id: 'x', resultado: 'Bênção do Amigo', em: 0 }]
  eq([amigoDeHoje(B, {}, '2027-01-01').resta, amigoDeHoje(B, { x: { ini: '2027-01-01', feitos: ['2027-01-01'] } }, '2027-01-01').veioHoje, amigoDeHoje(B, { x: { ini: '2027-01-01', feitos: [] } }, '2027-01-03').resta, amigoDeHoje(B, { x: { ini: '2027-01-01', feitos: [] } }, '2027-01-04')], [3, true, 1, null], 'três dias seguidos')
})

let j, k, owner
const fim = async (id) => Number((await q("SELECT data->>'timerEndsAt' AS t FROM player_saves WHERE player_id = $1", [id]))[0]?.t)
const inv = async (id) => (await q("SELECT data->'inventory' AS i FROM player_saves WHERE player_id = $1", [id]))[0]?.i ?? []
const carta = (uid, cardId = 'escudo', origin = 'Teste') => ({ uid, cardId, origin, acquiredAt: 1 })
const corpo = (x = {}) => ({ v: 1, welcomed: true, timerEndsAt: Date.now() + 50 * H, inventory: [], notifications: [], threads: [], tradesCompleted: 0, ...x })
const rito = (id, nome, ha = 0) => q("INSERT INTO catedral_rituais (player_id, oferenda, resultado, em, idem_key) VALUES ($1, 'arroz', $2, now() - make_interval(secs => $3), gen_random_uuid()::text)", [id, nome, ha])
const limpaRitos = (id) => q('DELETE FROM catedral_rituais WHERE player_id = $1', [id])

await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-SV${c}`
  for (const [c, r] of [['OW', 'owner'], ['J1', 'player'], ['J2', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste save'])
  owner = await signUp(`SavOwn${sfx}`, cod('OW')); j = await signUp(`SavJoa${sfx}`, cod('J1')); k = await signUp(`SavKai${sfx}`, cod('J2'))
})

await test('primeiro save: no máximo 72 horas e só a Carta Inicial', async () => {
  ok200(await j.post('/api/save', corpo({ welcomed: false, timerEndsAt: Date.now() + 9999 * H, inventory: [carta('f1', 'xadrez_rainha'), carta('kit', 'escudo', 'Kit inicial'), carta('kit2', 'escudo', 'Kit inicial')] })), 'save')
  perto(await fim(j.id), Date.now() + 72 * H, 60_000, 'Tempo'); eq((await inv(j.id)).map((c) => c.uid), ['kit'], 'cartas')
})
await test('devolver a Carta Inicial no prólogo continua valendo', async () => {
  ok200(await k.post('/api/save', corpo({ welcomed: false, inventory: [carta('kit', 'escudo', 'Kit inicial')] })), 'kit'); eq((await inv(k.id)).length, 1, 'tem')
  ok200(await k.post('/api/save', corpo({ welcomed: false, devolveuCartas: true, inventory: [] })), 'devolve'); eq((await inv(k.id)).length, 0, 'devolveu')
})
await test('no jogo: horas, cartas e trocas forjadas não entram; mandar menos também não tira', async () => {
  ok200(await j.post('/api/save', corpo({ inventory: [] })), 'chegou'); const t = await fim(j.id)
  ok200(await j.post('/api/save', corpo({ timerEndsAt: Date.now() + 9999 * H, tradesCompleted: 500, inventory: [carta('f1', 'xadrez_rainha'), carta('kit3', 'escudo', 'Kit inicial'), carta(`dlv-${randomUUID()}`, 'xadrez_rainha')], ritosAte: 1, amigo: { a: 1 } })), 'forja')
  eq(await fim(j.id), t, 'Tempo'); eq((await inv(j.id)).map((c) => c.uid), ['kit'], 'cartas')
  const [d] = await q("SELECT data->>'tradesCompleted' AS n, data ? 'ritosAte' AS r, data ? 'amigo' AS a, data->>'welcomed' AS w FROM player_saves WHERE player_id = $1", [j.id]); eq([d.n, d.r, d.a, d.w], ['0', false, false, 'true'], 'o resto')
  ok200(await j.post('/api/save', corpo({ welcomed: false, timerEndsAt: Date.now() + 72 * H, inventory: [] })), 'voltar ao prólogo'); eq(await fim(j.id), t, 'não ganha 72 h de novo'); eq((await inv(j.id)).length, 1, 'nem perde')
})
await test('crédito e carta entregues pelo servidor entram, uma vez só', async () => {
  const t = await fim(j.id)
  await q('INSERT INTO arcade_profiles (player_id) VALUES ($1) ON CONFLICT DO NOTHING', [j.id]); await q('UPDATE arcade_profiles SET time_pending_ms = $2 WHERE player_id = $1', [j.id, 2 * H])
  const a = await j.post('/api/eu', { action: 'tempo.resgatar' }); eq([a.json.timeDeltaMs, a.json.chegou], [2 * H, 2 * H], 'horas'); eq(await fim(j.id), t + 2 * H, 'no save')
  eq((await j.post('/api/eu', { action: 'tempo.resgatar' })).json.timeDeltaMs, 0, 'de novo, nada')
  await q("INSERT INTO card_deliveries (player_id, card_id, origin, idem_key) VALUES ($1, 'xadrez_bispo', 'Teste', $2)", [j.id, `sv-${sfx}`])
  const c = await j.post('/api/eu', { action: 'cartas.resgatar' }); eq(c.json.cartas.length, 1, 'carta'); const uid = `dlv-${c.json.cartas[0].id}`
  eq((await inv(j.id)).map((x) => x.uid), [uid, 'kit'], 'no save'); ok200(await j.post('/api/save', corpo({ inventory: [carta(uid, 'xadrez_bispo')] })), 'save'); eq((await inv(j.id)).filter((x) => x.uid === uid).length, 1, 'não duplica')
})
await test('conta sem save: a entrega e as horas esperam', async () => {
  const antes = (await q('DELETE FROM player_saves WHERE player_id = $1 RETURNING data', [k.id]))[0].data
  await q('INSERT INTO arcade_profiles (player_id) VALUES ($1) ON CONFLICT DO NOTHING', [k.id]); await q('UPDATE arcade_profiles SET time_pending_ms = $2 WHERE player_id = $1', [k.id, H])
  await q("INSERT INTO card_deliveries (player_id, card_id, origin, idem_key) VALUES ($1, 'xadrez_bispo', 'Teste', $2)", [k.id, `sv-k-${sfx}`])
  eq([(await k.post('/api/eu', { action: 'tempo.resgatar' })).json.timeDeltaMs, (await k.post('/api/eu', { action: 'cartas.resgatar' })).json.cartas.length], [0, 0], 'esperam')
  await q('INSERT INTO player_saves (player_id, data) VALUES ($1, $2)', [k.id, JSON.stringify({ ...antes, welcomed: true })])
  eq([(await k.post('/api/eu', { action: 'tempo.resgatar' })).json.timeDeltaMs, (await k.post('/api/eu', { action: 'cartas.resgatar' })).json.cartas.length], [H, 1], 'chegam depois')
})
await test('troca: sai uma, entra uma da mesma raridade, uma vez só', async () => {
  const minha = (await inv(j.id)).find((c) => c.cardId === 'xadrez_bispo').uid
  eq((await j.post('/api/trocas', { uid: 'nao-tenho', dele: 'xadrez_rainha' })).status, 409, 'carta que não tenho')
  const pede = () => j.post('/api/trocas', { uid: minha, dele: 'xadrez_rainha' }), [a, b] = await Promise.all([pede(), pede()]); ok200(a, 'troca'); ok200(b, 'repetida'); eq(a.json.carta.uid, b.json.carta.uid, 'a mesma carta')
  const i = await inv(j.id); eq([i.length, i.some((c) => c.uid === minha), i.some((c) => c.uid === a.json.carta.uid)], [2, false, true], 'no save'); assert(a.json.carta.cardId !== 'xadrez_rainha', 'não vale pedir outra raridade')
  eq((await q("SELECT data->>'tradesCompleted' AS n FROM player_saves WHERE player_id = $1", [j.id]))[0].n, '1', 'conta')
  ok200(await j.post('/api/save', corpo({ inventory: [carta(minha, 'xadrez_bispo'), a.json.carta] })), 'save velho'); eq((await inv(j.id)).some((c) => c.uid === minha), false, 'a trocada não volta')
  eq((await j.post('/api/eu', { action: 'cartas.resgatar' })).json.cartas.length, 0, 'não chega de novo como entrega')
})
await test('Guerreiro e Tolo mexem no pulso, sem aviso de horas recebidas', async () => {
  const t = await fim(j.id); await rito(j.id, 'Bênção do Guerreiro', 2 * 3600)
  const a = await j.post('/api/eu', { action: 'tempo.resgatar' }); perto(a.json.timeDeltaMs, H, 5000, 'devolve metade de 2 h'); eq(a.json.chegou, 0, 'sem aviso'); perto(await fim(j.id), t + H, 5000, 'no save')
  assert((await j.post('/api/eu', { action: 'tempo.resgatar' })).json.timeDeltaMs < 5000, 'não devolve duas vezes')
  const e = (await j.get('/api/eu')).json.efeitos; assert(e.length === 1 && e[0].nome === 'Bênção do Guerreiro' && e[0].ate > Date.now() + 21 * H, `mostra: ${JSON.stringify(e)}`)
  ok200(await j.post('/api/save', corpo()), 'save'); assert((await j.post('/api/eu', { action: 'tempo.resgatar' })).json.timeDeltaMs < 5000, 'salvar não zera a marca')
  await limpaRitos(j.id); await q("UPDATE player_saves SET data = data - 'ritosAte' WHERE player_id = $1", [j.id]); await rito(j.id, 'Maldição do Tolo', 4 * 3600)
  perto((await j.post('/api/eu', { action: 'tempo.resgatar' })).json.timeDeltaMs, -H, 5000, 'tira um quarto de 4 h'); await limpaRitos(j.id)
})
await test('Artista e Golpista mudam a chance da oficina', async () => {
  await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'galo_casa', 'owner') ON CONFLICT DO NOTHING", [j.id])
  const chance = async () => (await j.get('/api/casa')).json.mesa.chance; eq(await chance(), 50, 'normal'); await rito(j.id, 'Bênção do Artista'); eq(await chance(), 80, 'Artista'); await limpaRitos(j.id)
  await rito(j.id, 'Maldição do Golpista'); eq(await chance(), 20, 'Golpista')
  await q("UPDATE player_saves SET data = data || jsonb_build_object('inventory', $2::jsonb) WHERE player_id = $1", [j.id, JSON.stringify([0, 1, 2, 3, 4].map((i) => carta(`m${i}`)))])
  const r = await j.post('/api/casa', { action: 'confeccao.iniciar', modo: 'raridade', alvo: 'incomum', uids: ['m0', 'm1', 'm2', 'm3', 'm4'], idem: `sv-${sfx}-1` }); ok200(r, 'fabricar')
  eq((await q('SELECT chance FROM confeccao_tentativas WHERE player_id = $1', [j.id]))[0].chance, 20, 'gravada na tentativa'); eq((await j.get('/api/eu')).json.efeitos[0]?.resta, 4, 'gastou uma'); await limpaRitos(j.id)
})
await test('Amigo traz o favorito à porta, uma vez por dia', async () => {
  await q("INSERT INTO casa_vinculos (player_id, npc, pontos) VALUES ($1, 'herdeiro', 200), ($1, 'coruja', 400)", [k.id]); await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'galo_casa', 'owner') ON CONFLICT DO NOTHING", [k.id])
  await q("INSERT INTO casa_visitas (player_id, npc, resultado) VALUES ($1, 'simon', 'atendeu') ON CONFLICT DO NOTHING", [k.id]); ok200(await k.get('/api/visitantes'), 'antes')
  await q("UPDATE casa_porta SET npc = NULL, estado = 'espera', verificado_em = now() WHERE player_id = $1", [k.id]); eq((await k.get('/api/visitantes')).json.porta, null, 'ninguém')
  await rito(k.id, 'Bênção do Amigo'); eq((await k.get('/api/visitantes')).json.porta?.npc, 'herdeiro', 'o mais próximo dos que visitam')
  await q("UPDATE casa_porta SET npc = NULL, verificado_em = now() WHERE player_id = $1", [k.id]); eq((await k.get('/api/visitantes')).json.porta, null, 'não volta no mesmo dia')
  eq((await k.get('/api/eu')).json.efeitos, [{ nome: 'Bênção do Amigo', resta: 3, de: 'dias' }], 'na tela')
})
await test('Alcoólatra tira 5% do vínculo com o favorito, uma vez', async () => {
  await q("INSERT INTO casa_vinculos (player_id, npc, pontos) VALUES ($1, 'coruja', 200)", [owner.id]); await q("INSERT INTO casa_visitas (player_id, npc, resultado) VALUES ($1, 'catedral', 'atendeu') ON CONFLICT DO NOTHING", [owner.id]); await q("INSERT INTO player_items (player_id, item_key, quantity) VALUES ($1, 'oferenda:arroz', 2) ON CONFLICT (player_id, item_key) DO UPDATE SET quantity = 2", [owner.id])
  const faz = () => owner.post('/api/catedral', { action: 'ritual', oferenda: 'arroz', idem: `sv-rito-${sfx}`, forca: 2 }), r = await faz(); ok200(r, 'ritual'); eq(r.json.resultado, 'Maldição do Alcoólatra', 'forçado'); ok200(await faz(), 'repetido')
  eq((await q("SELECT pontos FROM casa_vinculos WHERE player_id = $1 AND npc = 'coruja'", [owner.id]))[0].pontos, 190, 'vínculo')
})
await test('Vidente dobra e Charlatão corta o Tempo do Deadly Vote; desfazer tira o que entrou', async () => {
  const col = (await q("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'deadly_votes'")).map((x) => x.c); void col
  const novo = async (n) => { const [v] = await q("INSERT INTO deadly_votes (title, starts_at) VALUES ($1, now()) RETURNING id", [`Prova ${sfx} ${n}`]); await q("INSERT INTO deadly_vote_entries (vote_id, player_id, admission, decision) VALUES ($1, $2, 'aceita', 'premio')", [v.id, k.id]); return v.id }
  const da = async (voteId) => { const r = await owner.post('/api/staff', { action: 'recompensa.propor', tipo: 'evento', voteId, origem: 'Teste', destinatarioId: k.id, recurso: 'tempo', quantidade: 60, justificativa: 'Teste dos ritos aqui.', aprovar: true, entregar: true }); ok200(r, 'recompensa'); return r.json.id }
  const pend = async () => Number((await q('SELECT time_pending_ms AS p FROM arcade_profiles WHERE player_id = $1', [k.id]))[0].p), zera = () => q('UPDATE arcade_profiles SET time_pending_ms = 0 WHERE player_id = $1', [k.id])
  await limpaRitos(k.id); await rito(k.id, 'Bênção do Vidente', 60); await zera()
  const v1 = await novo(1), id = await da(v1); eq(await pend(), 2 * H, 'dobrou')
  const d = await owner.post('/api/staff', { action: 'recompensa.desfazer', id, simular: true, motivo: 'Teste dos ritos.' }); assert(/2h/.test(d.text), `desfazer mostra 2h: ${d.text.slice(0, 200)}`)
  await q('UPDATE deadly_votes SET results_applied_at = now() WHERE id = $1', [v1]).catch(async () => q("UPDATE deadly_votes SET status = 'concluido', results_applied_at = now() WHERE id = $1", [v1]))
  await zera(); await rito(k.id, 'Maldição do Charlatão'); await da(await novo(2)); eq(await pend(), 0.7 * H, 'Vidente já gasto, Charlatão corta 30%')
})

await db.end()
console.log(`\nSave: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
