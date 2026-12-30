// Teste de servidor do Evento de Conflito e do Ranking da Temporada: temporada, lado e troca, Karma (casos, jogos, missões), apuração,
// loja com estoque do mundo, Marcos, fidelidade, contagem das cinco categorias e o jogo com as tabelas ainda ausentes.
// Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/conflito-test.mjs
// Apaga e cria temporadas e renomeia tabelas por um instante: rodar sozinho, nunca no banco publicado.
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

let owner, anf, dealer, a, b, c, d, t1
const con = async (s) => { const r = await s.get('/api/conflito'); ok200(r, `conflito de ${s.name}`); return r.json }
const faz = (s, action, x = {}) => s.post('/api/conflito', { action, ...x })
const rank = async (s) => { const r = await s.get('/api/ranking'); ok200(r, 'ranking'); return r.json }
const dia = (n) => new Date(Date.now() - 3 * 36e5 + n * 864e5).toISOString().slice(0, 10)
const hojeSab = new Date(Date.now() - 3 * 36e5).getUTCDay() === 6
const idem = () => randomUUID()
/** Karma posto direto no livro, há `dias` dias (para simular semanas). */
const poe = (p, lado, delta, dias = 0, t = t1) => q("INSERT INTO conflito_karma (temporada_id, player_id, lado, delta, motivo, idem_key, criado_em) VALUES ($1, $2, $3, $4, 'teste', $5, now() - ($6::int * interval '1 day'))", [t, p.id, lado, delta, `teste:${randomUUID()}`, dias])
const muda = (id, ini, fim) => q('UPDATE temporadas SET inicio = $2, fim = $3 WHERE id = $1', [id, dia(ini), dia(fim)])
const item = async (p, k) => Number((await q('SELECT quantity FROM player_items WHERE player_id = $1 AND item_key = $2', [p.id, k]))[0]?.quantity ?? 0)
const pend = async (p) => Number((await q("SELECT time_pending_ms + coalesce((SELECT (data->>'timerEndsAt')::bigint FROM player_saves s WHERE s.player_id = $1), 0) AS v FROM arcade_profiles WHERE player_id = $1", [p.id]))[0]?.v ?? 0)

await test('contas', async () => {
  const cod = (x) => `DEVO-${sfx.toUpperCase().slice(-4)}-CF${x}`
  for (const [x, r] of [['OW', 'owner'], ['AN', 'anfitriao'], ['JA', 'player'], ['JB', 'player'], ['JC', 'player'], ['JD', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, $4)', [cod(x), r, 'teste conflito', r !== 'player'])
  owner = await signUp(`CflOwn${sfx}`, cod('OW')); anf = await signUp(`CflAnf${sfx}`, cod('AN')); a = await signUp(`CflA${sfx}`, cod('JA')); b = await signUp(`CflB${sfx}`, cod('JB')); c = await signUp(`CflC${sfx}`, cod('JC')); d = await signUp(`CflD${sfx}`, cod('JD'))
  const inv = await anf.post('/api/invites', { action: 'create', role: 'dealer', note: `cfl ${sfx}` }); ok200(inv, 'convite'); dealer = await signUp(`CflDlr${sfx}`, inv.json.code)
  for (const s of [a, b, c, d]) ok200(await semeia(db, s, { v: 1, welcomed: true, timerEndsAt: Date.now() + 50 * 36e5, inventory: [], notifications: [], threads: [], tradesCompleted: 0, arcadeUnlocked: true }), 'save')
  await q('DELETE FROM temporadas')
  // uma rodada anterior pode ter deixado o servidor achando que faltam as tabelas: ele pergunta de novo a cada minuto
  for (let i = 0; i < 65 && (await b.get('/api/conflito')).status !== 200; i++) await new Promise((ok) => setTimeout(ok, 1000))
})
if (!d || !dealer) { console.log('sem contas, abortando'); await db.end(); process.exit(1) }

await test('sem temporada: as telas dizem isso, e nada se escolhe nem se compra', async () => {
  eq((await con(a)).temporada, null, 'conflito'); eq((await rank(a)).temporada, null, 'ranking'); eq((await fetch(BASE + '/api/conflito')).status, 401, 'sem sessão'); eq((await fetch(BASE + '/api/ranking')).status, 401, 'sem sessão')
  for (const r of [await faz(a, 'lado', { lado: 'ordem' }), await faz(a, 'comprar', { item: 'chiclete-azul', idem: idem() }), await faz(a, 'resgatar', { marco: 1 })]) eq(r.status, 409, r.text)
})

await test('Mesa: só o Owner abre a temporada; datas com limites; a troca de datas pede a versão vista', async () => {
  for (const s of [anf, dealer, a]) { eq((await faz(s, 'temporada.salvar', { inicio: dia(0), fim: dia(40) })).status, 403, s.name); eq((await s.get('/api/conflito?view=mesa')).status, 403, s.name) }
  for (const [x, m] of [[{ inicio: dia(-1), fim: dia(30) }, 400], [{ inicio: dia(0), fim: dia(3) }, 400], [{ inicio: dia(5), fim: dia(1) }, 400], [{ inicio: '2027-02-30', fim: dia(90) }, 400], [{ inicio: dia(0), fim: dia(500) }, 400], [{ fim: dia(30) }, 400]]) eq((await faz(owner, 'temporada.salvar', x)).status, m, JSON.stringify(x))
  const r = await faz(owner, 'temporada.salvar', { inicio: dia(0), fim: dia(40) }); ok200(r, 'abrir'); t1 = r.json.id; eq(r.json.numero, 1, 'número'); eq((await faz(owner, 'temporada.salvar', { inicio: dia(0), fim: dia(40) })).json.id, t1, 'pedido repetido')
  eq((await faz(owner, 'temporada.salvar', { inicio: dia(30), fim: dia(70) })).status, 409, 'sobreposta')
  const f = await faz(owner, 'temporada.salvar', { inicio: dia(41), fim: dia(80) }); ok200(f, 'a seguinte'); const l = (await owner.get('/api/conflito?view=mesa')).json.temporadas; eq(l.map((x) => x.numero), [2, 1], 'lista')
  eq((await faz(owner, 'temporada.salvar', { id: t1, rev: 'velha', inicio: dia(0), fim: dia(39) })).json.code, 'mudou', 'versão velha'); eq((await faz(owner, 'temporada.salvar', { id: t1, rev: l[1].rev, inicio: dia(1), fim: dia(39) })).status, 409, 'o começo não muda'); ok200(await faz(owner, 'temporada.salvar', { id: t1, rev: l[1].rev, inicio: dia(0), fim: dia(39) }), 'o fim muda')
  eq((await faz(owner, 'temporada.apagar', { id: t1, rev: 'x' })).status, 409, 'versão'); ok200(await faz(owner, 'temporada.apagar', { id: f.json.id, rev: l[0].rev }), 'desmarcar'); const u = (await owner.get('/api/conflito?view=mesa')).json.temporadas; eq((await faz(owner, 'temporada.apagar', { id: t1, rev: u[0].rev })).status, 409, 'já começou')
})

await test('sem lado nada aparece do placar, e ninguém acumula', async () => {
  await poe(b, 'companhia', 12000, 0); const x = await con(a); eq([x.lado, x.placar, x.feitos, x.karma, x.vendidos], [null, null, 0, 0, {}], 'sem lado'); eq(x.temporada.numero, 1, 'temporada')
  ok200(await a.post('/api/calendario', { action: 'checkin' }), 'presença'); eq((await con(a)).karma, 0, 'nada antes de escolher'); await q("DELETE FROM conflito_karma WHERE motivo = 'teste'")
})

await test('escolher: uma vez; pedido repetido não quebra; escolher outro sem confirmar a troca é recusado', async () => {
  const rs = await Promise.all([faz(a, 'lado', { lado: 'companhia' }), faz(a, 'lado', { lado: 'companhia' })]); for (const r of rs) ok200(r, 'escolher')
  ok200(await faz(b, 'lado', { lado: 'ordem' }), 'b'); ok200(await faz(c, 'lado', { lado: 'companhia' }), 'c'); eq((await faz(d, 'lado', { lado: 'igreja' })).status, 400, 'lado desconhecido')
  const x = await con(a); eq([x.lado, x.ant, x.feitas, x.trocou, x.pen], ['companhia', null, 0, false, 0], 'estado'); eq((await faz(a, 'lado', { lado: 'ordem' })).status, 409, 'sem de'); eq(Object.keys(x.vendidos).length, 6, 'a loja do lado')
})

let voto
await test('Deadly Vote: participar rende 100, sobreviver mais 200, faltar nada; e a missão do voto', async () => {
  // já passaram do tutorial (antes dele o jogador só vê e entra em casos tutoriais)
  for (const s of [a, b, c, d]) await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'diario', 'teste') ON CONFLICT DO NOTHING", [s.id])
  const r = await dealer.record({ action: 'create', title: `Caso Conflito ${sfx}`, startsAt: Date.now() + 36e5, admission: 'automatica', prizes: [{ recurso: 'tempo', quantidade: 120 }] }); ok200(r, 'criar'); voto = r.json.id
  for (const s of [a, b, c, d]) ok200(await s.record({ action: 'join', voteId: voto }), 'entrar'); await q("UPDATE deadly_vote_entries SET admission = 'aceita' WHERE vote_id = $1", [voto]); ok200(await dealer.record({ action: 'status', voteId: voto, status: 'concluido' }), 'concluir')
  const dec = (p, decision, x = {}) => dealer.record({ action: 'decision', voteId: voto, playerId: p.id, decision, ...x })
  ok200(await dec(a, 'premio'), 'a'); ok200(await dec(d, 'ausente'), 'd'); ok200(await dec(c, 'premio'), 'c')
  // quem eliminou: só com "Morreu", nunca a própria pessoa, e só quem está no caso
  eq((await dec(b, 'morreu', { eliminadoPor: b.id })).status, 400, 'a própria pessoa'); eq((await dec(b, 'premio', { eliminadoPor: a.id })).status, 400, 'sem morte'); eq((await dec(b, 'morreu', { eliminadoPor: anf.id })).status, 409, 'fora do caso'); eq((await q('SELECT decision FROM deadly_vote_entries WHERE vote_id = $1 AND player_id = $2', [voto, b.id]))[0].decision, null, 'nada gravado')
  ok200(await dec(b, 'morreu', { eliminadoPor: a.id }), 'b por a'); const board = (await dealer.get('/api/record?view=staff')).json.votes.find((v) => v.id === voto); eq(board.entries.find((e) => e.playerId === b.id).eliminadoPor, a.id, 'a Mesa lê'); ok200(await dec(b, 'outro', { note: 'nota' }), 'muda'); eq((await q('SELECT eliminado_por FROM deadly_vote_entries WHERE vote_id = $1 AND player_id = $2', [voto, b.id]))[0].eliminado_por, null, 'some com a morte'); ok200(await dec(b, 'morreu', { eliminadoPor: a.id }), 'de novo')
  // tirar do caso quem eliminou apaga a marca
  const adm = (admission) => dealer.record({ action: 'admission', voteId: voto, playerId: a.id, admission }); ok200(await adm('recusada'), 'recusa'); eq((await q('SELECT eliminado_por FROM deadly_vote_entries WHERE vote_id = $1 AND player_id = $2', [voto, b.id]))[0].eliminado_por, null, 'quem saiu do caso não eliminou'); ok200(await adm('aceita'), 'aceita de novo'); ok200(await dec(a, 'premio'), 'a de novo'); ok200(await dec(b, 'morreu', { eliminadoPor: a.id }), 'e a marca')
  assert(!(await b.get('/api/record')).text.includes('eliminadoPor'), 'o participante não recebe quem o eliminou')
  const visto = { premios: board.prizes.map((p) => ({ recurso: p.recurso, chave: p.chave, quantidade: p.quantidade, label: p.label })), pessoas: [[a, 'premio'], [b, 'morreu', a.id], [c, 'premio'], [d, 'ausente']].map(([p, x, por]) => ({ id: p.id, d: x, nota: '', premios: [], por })), espera: [] }
  eq((await dealer.record({ action: 'apply', voteId: voto, visto: { ...visto, pessoas: visto.pessoas.map((p) => ({ ...p, por: null })) } })).status, 409, 'aplicar sem ter visto quem eliminou')
  const ap = await dealer.record({ action: 'apply', voteId: voto, visto }); ok200(ap, 'aplicar'); ok200(await dealer.record({ action: 'apply', voteId: voto }), 'aplicar de novo não soma')
  eq([(await con(a)).karma, (await con(b)).karma, (await con(c)).karma], [400, 200, 400], 'Karma: 100 + 200 + missão 100; 100 + missão 100'); eq((await con(d)).karma, 0, 'faltou e não tem lado'); eq((await con(a)).missoes, { partidas: 0, presenca: 1, voto: 1 }, 'missões')
})

await test('jogos: a partida que valeu rende, com limite por dia; a curta não', async () => {
  const joga = async (seg) => {
    await q("UPDATE arcade_rooms SET status = 'cancelled' WHERE status = 'waiting' AND mode = 'casual' AND game_id = 'ink-run'")
    const ra = await a.post('/api/arcade', { action: 'queue', gameId: 'ink-run' }); ok200(ra, 'fila a'); const rb = await b.post('/api/arcade', { action: 'queue', gameId: 'ink-run' }); ok200(rb, 'fila b'); eq(rb.json.id, ra.json.id, 'mesma sala')
    await q("UPDATE arcade_rooms SET started_at = now() - ($2::int * interval '1 second') WHERE id = $1", [ra.json.id, seg]); ok200(await b.post('/api/arcade', { action: 'room', roomId: ra.json.id, act: { type: 'resign' } }), 'desiste')
  }
  await joga(5); eq((await con(a)).karma, 400, 'curta'); await joga(60); eq([(await con(a)).karma, (await con(b)).karma], [415, 205], 'vitória 15, derrota 5')
  await q("INSERT INTO conflito_karma (temporada_id, player_id, lado, delta, motivo, idem_key) VALUES ($1, $2, 'companhia', 40, 'jogo', $3)", [t1, a.id, `teste:${sfx}`]); await joga(60); eq((await con(a)).karma, 460, 'só os 5 que cabiam no limite de 60'); await joga(60); eq((await con(a)).karma, 460, 'limite do dia'); eq((await con(a)).missoes.partidas, 3, 'as partidas seguem contando na missão')
  await q("UPDATE arcade_matches SET points = 1 WHERE player_id = $1", [a.id]); const [{ n }] = await q("SELECT count(*)::int AS n FROM arcade_matches WHERE player_id = $1 AND mode = 'casual'", [a.id]); await joga(60); eq((await con(a)).karma, n + 1 >= 5 ? 560 : 460, 'missão das partidas, uma vez'); eq((await con(a)).karma, n + 1 >= 5 ? 560 : 460, 'e só uma')
})

await test('placar: fora do sábado ninguém recebe o número, nem na loja nem nos Marcos', async () => {
  await poe(c, 'companhia', 16000, 9); await q("UPDATE temporadas SET inicio = $2 WHERE id = $1", [t1, dia(-20)]); await poe(c, 'companhia', 7000, 0)
  const x = await con(a); eq(x.feitos, 2, 'Marcos até a última apuração'); eq(x.aberta, hojeSab, 'aberta'); if (hojeSab) eq(x.placar.companhia >= 16000 && x.placar.companhia < 23000, true, 'total até a virada do sábado'); else { eq(x.placar, null, 'oculto'); assert(!JSON.stringify(x).includes('23') || !JSON.stringify(x).includes('16000'), 'sem o número') }
  eq((await con(d)).placar, null, 'sem lado nunca, antes do fim')
})

await test('Marcos: a pessoa resgata uma vez, só os alcançados e só quem contribuiu', async () => {
  const antes = await pend(a), d0 = await item(a, 'dracma_comum'); eq((await faz(a, 'resgatar', { marco: 3 })).status, 409, 'ainda não'); eq((await faz(a, 'resgatar', { marco: 9 })).status, 400, 'não existe'); eq((await faz(d, 'resgatar', { marco: 1 })).status, 409, 'sem lado')
  const rs = await Promise.all([1, 1, 2].map((marco) => faz(a, 'resgatar', { marco }))); for (const r of rs) ok200(r, 'resgatar'); eq((await pend(a)) - antes, 100 * 36e5, '+100 h, uma vez'); eq([(await item(a, 'dracma_comum')) - d0, await item(a, 'pacote:xadrez')], [10, 1], 'Marco 2'); eq((await con(a)).pegos, [1, 2], 'marcados')
  const dn = await faz(a, 'resgatar', { marco: 1 }); eq([dn.json.ja, dn.json.tempoMs, dn.json.timeDeltaMs ?? 0], [true, 100 * 36e5, 0], 'a repetição diz quanto Tempo o pedido deu'); eq((await faz(a, 'resgatar', { marco: 2 })).json.tempoMs, 0, 'sem Tempo no Marco 2'); eq((await pend(a)) - antes, 100 * 36e5, 'sem dar de novo')
  ok200(await faz(d, 'lado', { lado: 'companhia' }), 'd entra'); eq((await faz(d, 'resgatar', { marco: 1 })).status, 409, 'sem contribuir'); await poe(d, 'companhia', 5); eq((await faz(d, 'resgatar', { marco: 1 })).status, 409, 'uma derrota não basta'); await poe(d, 'companhia', 95); ok200(await faz(d, 'resgatar', { marco: 1 }), 'contribuiu com o piso')
})

await test('loja: preço, estoque do mundo, permanente uma vez, Tempo na hora e pedido repetido', async () => {
  eq((await faz(a, 'comprar', { item: 'pastilha-carmesim', idem: idem() })).status, 404, 'item do outro lado'); eq((await faz(a, 'comprar', { item: 'chiclete-azul' })).status, 400, 'sem número'); const k0 = (await con(a)).karma, p0 = await pend(a), i = idem()
  const rs = await Promise.all([1, 2].map(() => faz(a, 'comprar', { item: 'chiclete-azul', idem: i }))); for (const r of rs) ok200(r, 'comprar'); eq((await con(a)).karma, k0 - 75, 'cobrou uma vez'); eq((await pend(a)) - p0, 2 * 36e5, '+2 h'); eq((await faz(a, 'comprar', { item: 'moldura-companhia', idem: idem() })).status, 409, 'sem saldo')
  await poe(a, 'companhia', 9000); const m = await Promise.all([1, 2].map(() => faz(a, 'comprar', { item: 'moldura-companhia', idem: idem() }))); eq(m.map((r) => r.status).sort(), [200, 409], 'permanente só uma vez'); eq(await item(a, 'cosmetico:moldura-companhia'), 1, 'na coleção'); ok200(await a.post('/api/cosmeticos', { action: 'equipar', slot: 'moldura_avatar', key: 'cosmetico:moldura-companhia' }), 'dá para usar')
  for (let n = 0; n < 5; n++) await q("INSERT INTO conflito_compras (temporada_id, player_id, item, preco, idem_key) VALUES ($1, $2, 'fragmento-companhia', 0, $3)", [t1, c.id, `teste:${randomUUID()}`]); await poe(c, 'companhia', 5000); const f = await Promise.all([faz(a, 'comprar', { item: 'fragmento-companhia', idem: idem() }), faz(c, 'comprar', { item: 'fragmento-companhia', idem: idem() })]); eq(f.map((r) => r.status).sort(), [200, 409], 'o último do mundo sai para uma pessoa só'); eq((await con(d)).vendidos['fragmento-companhia'], 6, 'todos veem o esgotado')
  ok200(await faz(a, 'comprar', { item: 'pacote-companhia', idem: idem() }), 'pacote'); const ab = await a.post('/api/casa', { action: 'pacote.abrir', pacote: 'companhia', idem: idem() }); assert(ab.status === 200 || ab.status === 403, `abrir: ${ab.status} ${ab.text.slice(0, 200)}`)
})

await test('trocar: metade do Karma ganho na temporada, uma vez, e o que já foi somado fica com o lado antigo', async () => {
  const x = await con(b); eq(x.pen, Math.floor(x.karma / 2), 'penalidade à vista'); eq((await faz(b, 'lado', { lado: 'companhia', de: 'ordem', pen: 1 })).json.code, 'mudou', 'valor velho'); const r = await faz(b, 'lado', { lado: 'companhia', de: 'ordem', pen: x.pen }); ok200(r, 'trocar'); const y = await con(b); eq([y.lado, y.karma, y.trocou, y.pen, y.feitas], ['companhia', x.karma - x.pen, true, 0, 0], 'depois'); eq((await faz(b, 'lado', { lado: 'ordem', de: 'companhia', pen: 0 })).status, 409, 'só uma vez')
  const [{ n }] = await q("SELECT coalesce(sum(delta), 0)::int AS n FROM conflito_karma WHERE player_id = $1 AND lado = 'ordem' AND conta", [b.id]); eq(n, x.karma, 'a Ordem fica com o que recebeu'); eq((await faz(b, 'resgatar', { marco: 1 })).status, 409, 'no lado novo, precisa contribuir de novo')
  const k = await con(a); const g = await faz(a, 'lado', { lado: 'ordem', de: 'companhia', pen: k.pen }); ok200(g, 'quem já gastou'); eq((await con(a)).karma, k.karma - k.pen, 'pode ficar negativo')
})

await test('Ranking: as cinco categorias, sem prêmio, com desempate de quem chegou primeiro', async () => {
  const r = await rank(a), l = (k) => r.listas[k].l.map(([p, v]) => [r.pessoas[p].nome, v]); const de = (k, s) => l(k).find((x) => x[0] === s.name)?.[1]
  eq([de('votos', a), de('votos', c), de('votos', b)], [1, 1, undefined], 'votos'); eq([de('mortes', b), de('eliminacoes', a)], [1, 1], 'morte e eliminação'); assert(r.listas.votos.eu.pos >= 1 && r.pessoas[a.id].eu, 'eu'); eq(r.pessoas[a.id].rec.length > 6, true, 'Record')
  // Tempo: 100 h do Marco + 2 h da loja + 3 min por vitória (as 2 h do caso ainda esperam aprovação)
  eq(de('tempo', a), 102, 'Tempo ganho em horas'); eq((await q('SELECT 1 FROM tempo_ganhos WHERE player_id = $1 AND ms < 0', [a.id])).length, 0, 'nada negativo')
  await q("INSERT INTO card_deliveries (player_id, card_id, origin, idem_key, created_at) SELECT $1, 'xadrez_peao', 'Teste', 'cfl:' || $2 || ':a:' || g, now() - interval '1 hour' FROM generate_series(1, 3) g", [c.id, sfx]); await q("INSERT INTO card_deliveries (player_id, card_id, origin, idem_key) SELECT $1, 'xadrez_peao', 'Teste', 'cfl:' || $2 || ':b:' || g FROM generate_series(1, 3) g", [d.id, sfx]); await q("INSERT INTO card_deliveries (player_id, card_id, origin, idem_key) VALUES ($1, 'xadrez_peao', 'Volta', $2), ($1, 'xadrez_peao', 'Volta', $3), ($1, 'xadrez_peao', 'Corp', $4)", [d.id, `salao:lote:${sfx}:devolucao`, `confeccao:${sfx}:volta:0`, `corp:transf:${sfx}`])
  const s = await rank(d), n = s.listas.cartas.l.map(([p]) => p); eq([s.pessoas[c.id].r[1][1], s.pessoas[d.id].r[1][1]], [3, 3], 'cartas que só voltaram não contam'); assert(n.indexOf(c.id) < n.indexOf(d.id), 'empate: quem chegou primeiro fica na frente'); eq(s.listas.cartas.eu.falta >= 1, true, 'quanto falta')
  await q('UPDATE players SET is_test = true WHERE id = $1', [c.id]); eq((await rank(d)).pessoas[c.id], undefined, 'conta de teste fica fora'); await q('UPDATE players SET is_test = false WHERE id = $1', [c.id])
})

let t2
await test('fim: o resultado aparece para todos, a Moldura vai só ao lado que chegou primeiro, e nada mais soma', async () => {
  await poe(c, 'companhia', 41000, 3); await poe(c, 'ordem', 50000, 2); await muda(t1, -40, -1); const x = await con(d); eq([x.temporada.encerrada, x.aberta, x.placar.ordem >= 50000, x.campeao, x.feitos], [true, true, true, 'companhia', 5], 'fim'); eq((await faz(d, 'lado', { lado: 'ordem', de: 'companhia', pen: x.pen })).status, 409, 'sem troca')
  eq((await faz(d, 'resgatar', { marco: 5 })).status, 409, 'Marco 5 pede 600 de Karma próprio'); await poe(d, 'companhia', 500)
  const r = await faz(d, 'resgatar', { marco: 5 }); ok200(r, 'Marco 5'); eq(r.json.recebeu.length, 3, 'moldura, Tempo e carta'); const [m] = await q("SELECT extract(day FROM expires_at - now())::int AS n FROM player_items WHERE player_id = $1 AND item_key = 'cosmetico:moldura-campeao'", [d.id]); assert(m && m.n >= 59 && m.n <= 60, `prazo: ${JSON.stringify(m)}`)
  await poe(a, 'ordem', 600); const o = await faz(a, 'resgatar', { marco: 5 }); ok200(o, 'o outro lado'); eq(o.json.recebeu.length, 2, 'sem a Moldura'); const k = (await con(d)).karma; await q("DELETE FROM calendario_checkins WHERE player_id = $1", [d.id]); await d.post('/api/calendario', { action: 'checkin' }); eq((await con(d)).karma, k, 'nada soma'); eq((await rank(d)).temporada.encerrada, true, 'ranking final')
  ok200(await faz(owner, 'temporada.salvar', { inicio: dia(0), fim: dia(30) }), 'a segunda'); t2 = (await q('SELECT id FROM temporadas WHERE numero = 2'))[0].id
})

await test('temporada nova: escolhe de novo, o Karma fica na carteira, e a fidelidade conta as completas', async () => {
  const x = await con(d); eq([x.temporada.numero, x.lado, x.ant, x.feitas, x.placar], [2, null, 'companhia', 1, null], 'nova'); assert(x.karma > 0, 'a carteira continua'); eq(x.pegos, [], 'Marcos recomeçam'); eq([(await con(a)).ant, (await con(a)).feitas], ['ordem', 0], 'a temporada da troca não conta')
  // o Início sabe da temporada, e os Marcos da anterior ainda se recebem, uma vez cada
  eq((await d.get('/api/eu')).json.temporada, { numero: 2, encerrada: false, lado: null }, 'o Início'); eq([x.atrasados.numero, x.atrasados.lado, x.atrasados.marcos.includes(5)], [1, 'companhia', false], 'prêmios da anterior'); const m = x.atrasados.marcos.at(-1), v = await faz(d, 'resgatar', { marco: m, numero: 1 }); ok200(v, 'receber depois'); assert(v.json.recebeu.length > 0, 'recebeu'); assert(!((await con(d)).atrasados?.marcos ?? []).includes(m), 'saiu da lista'); eq((await faz(d, 'resgatar', { marco: m, numero: 7 })).status >= 400, true, 'temporada que não existe'); eq((await faz(d, 'resgatar', { marco: 1 })).status >= 400, true, 'a nova ainda não alcançou')
  ok200(await faz(d, 'lado', { lado: 'companhia' }), 'mesmo lado'); eq([(await con(d)).feitas, (await con(d)).pen], [1, 0], 'uma completa'); ok200(await faz(a, 'lado', { lado: 'companhia' }), 'outro lado, sem penalidade no começo'); await poe(d, 'companhia', 101, 0, t2); eq((await con(d)).pen, 50, 'metade só do que ganhou nesta')
  const ids = []; for (const n of [3, 4]) ids.push((await q('INSERT INTO temporadas (numero, inicio, fim) VALUES ($1, $2, $3) RETURNING id', [n, dia(100 + n * 10), dia(105 + n * 10)]))[0].id); await muda(t1, -90, -70); await muda(t2, -60, -50); await muda(ids[0], -40, -30); await muda(ids[1], 0, 20); await q("INSERT INTO conflito_lados (temporada_id, player_id, lado) VALUES ($1, $3, 'companhia'), ($2, $3, 'companhia')", [...ids, d.id]); await poe(d, 'companhia', 500, 0, ids[1]); eq([(await con(d)).feitas, (await con(d)).pen], [3, 0], 'três completas: troca sem penalidade')
})

await test('valores estranhos na configuração não derrubam nada', async () => {
  const [era] = await q("SELECT value FROM devo_config WHERE key = 'conflito.karma'"); try { for (const v of ['"x"', '{"dv": 3, "jogo": {"vitoria": "muito", "limite": -4}}', 'null']) { await q("UPDATE devo_config SET value = $1::jsonb WHERE key = 'conflito.karma'", [v]); ok200(await d.get('/api/conflito'), v) } } finally { await q("UPDATE devo_config SET value = $1 WHERE key = 'conflito.karma'", [JSON.stringify(era.value)]) }
})

await q("UPDATE players SET is_test = true WHERE id = ANY($1)", [[a, b, c, d].map((s) => s.id)])
await q('DELETE FROM temporadas')

await db.end()
console.log(`\nConflito e Ranking: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
