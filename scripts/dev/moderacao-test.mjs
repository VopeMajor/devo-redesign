// Teste de servidor da moderação de contas: advertência, suspensão e banimento, quem pode o quê, a porta de entrada, o aviso,
// o Registro e o jogo com a tabela ainda ausente. Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/moderacao-test.mjs
// A última parte renomeia a tabela por um instante: rodar sozinho, nunca no banco publicado.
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

let owner, own2, anf, anf2, dealer, dealer2, j1, j2
const REC = (nome) => { let h = 2166136261; const s = nome.toLowerCase(); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } const n = h >>> 0, L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; return `DV-${L[n % 24]}${String((n >>> 5) % 1000).padStart(3, '0')}-${L[(n >>> 15) % 24]}` }
const dia = (n) => new Date(Date.now() - 3 * 36e5 + n * 864e5).toISOString().slice(0, 10)
const aplica = (s, p, x = {}) => s.post('/api/staff', { action: 'medida.aplicar', playerId: p.id, tipo: 'adv', motivo: 'Motivo do teste.', nota: 'Segredo da equipe.', idem: randomUUID(), ...x })
const encerra = (s, id) => s.post('/api/staff', { action: 'medida.encerrar', id })
const ficha = async (s, p) => { const r = await s.get(`/api/staff?view=jogador&id=${p.id}`); ok200(r, 'ficha'); return r.json }
const pagina = async (s, path, onde) => { const r = await fetch(BASE + path, { headers: s.headers(), redirect: 'manual' }); return { status: r.status, para: (r.headers.get('location') ?? '').replace(BASE, ''), html: await r.text() } }
const conta = async (s) => (await s.get('/api/conta')).json
const joga = async (s) => (await s.get('/api/calendario')).status
const limpa = (p) => q('DELETE FROM conta_medidas WHERE player_id = $1', [p.id])

await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-MO${c}`
  for (const [c, r] of [['OW', 'owner'], ['O2', 'owner'], ['AN', 'anfitriao'], ['A2', 'anfitriao'], ['J1', 'player'], ['J2', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste moderacao'])
  owner = await signUp(`ModOwn${sfx}`, cod('OW')); own2 = await signUp(`ModOwd${sfx}`, cod('O2')); anf = await signUp(`ModAnf${sfx}`, cod('AN')); anf2 = await signUp(`ModAnd${sfx}`, cod('A2')); j1 = await signUp(`ModJoa${sfx}`, cod('J1')); j2 = await signUp(`ModJob${sfx}`, cod('J2'))
  for (const [a, n] of [[anf, 'Dlr'], [anf2, 'Dld']]) { const inv = await a.post('/api/invites', { action: 'create', role: 'dealer', note: `mod ${n} ${sfx}` }); ok200(inv, 'convite'); const d = await signUp(`Mod${n}${sfx}`, inv.json.code); if (n === 'Dlr') dealer = d; else dealer2 = d }
  // uma rodada anterior pode ter deixado o servidor achando que falta a tabela: ele pergunta de novo a cada minuto
  ok200(await aplica(owner, j2, { tipo: 'susp' }), 'suspender'); for (let i = 0; i < 65 && !(await conta(j2)).fora; i++) await new Promise((ok) => setTimeout(ok, 1000)); eq((await conta(j2)).fora, true, 'o servidor viu a tabela'); await limpa(j2)
})

await test('sem sessão: a conta diz que não há sessão, e o aviso volta ao início', async () => {
  eq(await (await fetch(BASE + '/api/conta')).json(), { sessao: false, fora: false }, 'conta'); eq((await fetch(BASE + '/api/conta', { method: 'POST', body: '{}' })).status, 401, 'ler sem sessão')
  const r = await fetch(BASE + '/conta', { redirect: 'manual' }); eq([r.status, r.headers.get('location')], [307, '/'], 'aviso')
})

await test('quem pode: Owner a todos menos a si; Anfitrião a Jogadores e aos seus Dealers; Dealer e Jogador a ninguém', async () => {
  for (const [s, p, st] of [[dealer, j1, 403], [j1, j2, 403], [anf, dealer2, 403], [anf, anf2, 403], [anf, owner, 403], [anf, anf, 403], [owner, owner, 403], [anf, j1, 200], [anf, dealer, 200], [owner, own2, 200], [owner, anf, 200]]) { const r = await aplica(s, p); eq(r.status, st, `${s.name} em ${p.name}: ${r.text}`) }
  eq([(await ficha(anf, j1)).podeModerar, (await ficha(anf, dealer)).podeModerar, (await ficha(owner, owner)).podeModerar], [true, true, false], 'a ficha diz quem pode'); eq((await ficha(anf, dealer2)).podeModerar, false, 'Dealer de outra supervisão')
  const d = (await dealer.get(`/api/staff?view=jogador&id=${j1.id}`)).json; assert(!('medidas' in d) && !('podeModerar' in d), 'Dealer não recebe a Conduta')
  const eu = await ficha(anf, anf), t = JSON.stringify(eu.medidas); assert(eu.medidas.length === 1 && !t.includes('Segredo') && !eu.medidas[0].por && !eu.medidas[0].minha, `a própria ficha não traz nota nem quem aplicou: ${t}`)
  eq((await ficha(anf, own2)).podeModerar, true, 'a ficha não entrega quem é da Mesa alta'); eq((await aplica(anf, own2)).status, 403, 'mas aplicar é recusado')
  for (const p of [j1, dealer, own2, anf]) await limpa(p)
})

await test('limites: motivo, nota, data e Record', async () => {
  for (const [x, m] of [[{ motivo: '' }, 'Escreva o motivo.'], [{ motivo: 'curto' }, 'O motivo está curto demais.'], [{ motivo: 'x'.repeat(401) }, 'O motivo vai até 400 letras.'], [{ nota: 'x'.repeat(601) }, 'A nota interna vai até 600 letras.'], [{ tipo: 'multa' }, 'Medida inválida.'], [{ tipo: 'susp', ate: '2027-02-30' }, 'Confira a data de retorno.'], [{ tipo: 'susp', ate: 'amanhã' }, 'Confira a data de retorno.'], [{ tipo: 'susp', ate: dia(0) }, 'A data de retorno precisa ser depois de hoje.'], [{ tipo: 'ban' }, 'O Record não confere.'], [{ tipo: 'ban', record: 'DV-A000-A' }, 'O Record não confere.']]) { const r = await aplica(owner, j1, x); eq([r.status, r.json?.error], [400, m], JSON.stringify(x).slice(0, 60)) }
  eq((await aplica(owner, { id: randomUUID() })).status, 404, 'quem não existe'); eq((await ficha(owner, j1)).medidas, [], 'nada gravado')
})

await test('advertência: aparece uma vez ao entrar, não tira do jogo, e uma por vez', async () => {
  ok200(await aplica(anf, j1, { motivo: 'Primeiro motivo <b>&"x"</b>.' }), 'um'); ok200(await aplica(owner, j1, { motivo: 'Segundo motivo aqui.', ate: dia(5) }), 'dois')
  eq((await conta(j1)).fora, false, 'segue no jogo'); eq(await joga(j1), 200, 'as rotas respondem')
  const a = await pagina(j1, '/'); eq([a.status, a.para], [307, '/conta'], 'a entrada leva ao aviso')
  for (const t of ['Primeiro motivo', 'Segundo motivo']) {
    const p = await pagina(j1, '/conta'); eq(p.status, 200, 'aviso'); assert(p.html.includes(t), `esperava ${t}`); assert(!p.html.includes('Segredo') && !p.html.includes(anf.name) && !p.html.includes(owner.name) && !p.html.includes('<b>&'), 'sem nota, sem nome da equipe e sem código solto')
    const id = p.html.match(/"id":"([0-9a-f-]{36})"/)[1]; ok200(await j2.post('/api/conta', { action: 'lida', id }), 'de outra pessoa não faz nada'); eq((await pagina(j1, '/conta')).status, 200, 'continua'); ok200(await j1.post('/api/conta', { action: 'lida', id }), 'lida'); ok200(await j1.post('/api/conta', { action: 'lida', id }), 'de novo')
  }
  eq((await pagina(j1, '/conta')).para, '/', 'acabou'); eq((await pagina(j1, '/')).status, 200, 'entra')
  const m = (await ficha(anf, j1)).medidas; eq(m.map((x) => [x.t, x.ate, x.lida, x.vale]), [['adv', null, true, false], ['adv', null, true, false]], 'histórico'); eq(m[0].por, 'Mesa alta', 'Anfitrião não vê o nome do Owner'); eq((await encerra(owner, m[0].id)).status, 409, 'lida não se encerra')
  await limpa(j1)
})

await test('suspensão: sai na hora de todas as rotas, vê data e motivo, volta quando encerram', async () => {
  const r = await aplica(anf, j1, { tipo: 'susp', ate: dia(3) }); ok200(r, 'suspender'); assert(r.json.id, 'devolve o id')
  eq(await conta(j1), { sessao: true, fora: true }, 'conta')
  for (const p of ['/api/arcade', '/api/calendario', '/api/casa', '/api/poco', '/api/record']) eq((await j1.get(p)).status, 401, p)
  for (const [de, para] of [['/', '/conta'], ['/v3', '/conta?v=3']]) eq((await pagina(j1, de)).para, para, de)
  const p = await pagina(j1, '/conta?v=3'); assert(p.html.includes(`"ate":"${dia(3)}"`) && p.html.includes('"volta":"/v3"') && p.html.includes('Conta suspensa'), 'aviso'); assert(!p.html.includes('Segredo'), 'sem a nota')
  eq((await j1.post('/api/conta', { action: 'lida', id: r.json.id })).status, 200, 'ler não solta'); eq((await conta(j1)).fora, true, 'continua fora')
  const l = (await owner.get(`/api/staff?view=jogadores&q=${j1.name}`)).json.jogadores; eq(l.find((x) => x.id === j1.id).medida, { t: 'susp', ate: dia(3) }, 'na lista')
  eq((await encerra(anf2, r.json.id)).status, 403, 'outro Anfitrião não encerra'); eq((await encerra(dealer, r.json.id)).status, 403, 'Dealer não encerra'); eq((await encerra(anf, randomUUID())).status, 404, 'medida que não existe')
  ok200(await encerra(anf, r.json.id), 'encerrar'); eq((await encerra(owner, r.json.id)).status, 409, 'já encerrada'); eq(await joga(j1), 200, 'voltou'); eq((await pagina(j1, '/')).status, 200, 'entra')
  await limpa(j1)
})

await test('a data de retorno solta sozinha, e com várias aparece a que segura por mais tempo', async () => {
  const a = await aplica(owner, j1, { tipo: 'susp', ate: dia(5) }), b = await aplica(owner, j1, { tipo: 'ban', ate: dia(2) }); ok200(a, 'a'); ok200(b, 'b'); ok200(await aplica(owner, j1), 'advertência'); assert((await pagina(j1, '/conta')).html.includes(a.json.id), 'a mais longa')
  ok200(await aplica(owner, j1, { tipo: 'ban', ate: dia(5) }), 'empate'); assert((await pagina(j1, '/conta')).html.includes('Conta banida'), 'no empate, a mais pesada')
  const s = await aplica(owner, j1, { tipo: 'susp' }); ok200(s, 'sem data'); assert((await pagina(j1, '/conta')).html.includes(s.json.id), 'sem data segura mais')
  await q("UPDATE conta_medidas SET ate = (now() AT TIME ZONE 'America/Sao_Paulo')::date WHERE player_id = $1 AND tipo <> 'adv'", [j1.id]); eq((await conta(j1)).fora, false, 'no dia do retorno, volta'); eq((await encerra(owner, a.json.id)).status, 409, 'prazo terminado'); eq((await pagina(j1, '/')).para, '/conta', 'agora lê a advertência')
  await limpa(j1)
})

await test('duas pessoas da equipe ao mesmo tempo: a segunda confere antes, e repetir o próprio pedido não esbarra nele', async () => {
  const idem = randomUUID(), a = await aplica(owner, j1, { tipo: 'susp', ate: dia(6), visto: [], idem }); ok200(a, 'a'); ok200(await aplica(owner, j1, { tipo: 'susp', ate: dia(6), visto: [], idem }), 'o mesmo pedido')
  const b = await aplica(anf, j1, { visto: [] }); eq([b.status, b.json?.code], [409, 'mudou'], 'b'); assert(b.json.error.includes('Suspensão até') && !b.json.error.includes(owner.name), b.json.error); ok200(await aplica(anf, j1, { visto: [a.json.id] }), 'depois de conferir'); await limpa(j1)
  for (const m of ['Uma advertência aqui.', 'Outra advertência aqui.']) ok200(await aplica(owner, j1, { motivo: m }), m); assert((await pagina(j1, '/conta')).html.includes('"mais":1'), 'diz que há outra'); await limpa(j1)
})

await test('o Tempo para na suspensão: volta o que correu, uma vez só, e medidas sobrepostas não somam em dobro', async () => {
  const fim = async () => Number((await q("SELECT (s.data->>'timerEndsAt')::bigint + coalesce(a.time_pending_ms, 0) AS v FROM player_saves s LEFT JOIN arcade_profiles a ON a.player_id = s.player_id WHERE s.player_id = $1", [j1.id]))[0].v)
  await q(`INSERT INTO player_saves (player_id, data) VALUES ($1, '{}') ON CONFLICT DO NOTHING`, [j1.id]); await q(`UPDATE player_saves SET data = data || jsonb_build_object('timerEndsAt', $2::bigint) WHERE player_id = $1`, [j1.id, Date.now() + 5 * 36e5])
  await limpa(j1); const antes = await fim(), a = await aplica(owner, j1, { tipo: 'susp', ate: dia(3) }), b = await aplica(owner, j1, { tipo: 'susp' }); ok200(a, 'a'); ok200(b, 'b')
  // 10 h fora ao todo: de 10 a 4 h atrás e de 6 h atrás até agora
  await q("UPDATE conta_medidas SET aplicada_em = now() - interval '10 hours', encerrada_em = now() - interval '4 hours' WHERE id = $1", [a.json.id]); await q("UPDATE conta_medidas SET aplicada_em = now() - interval '6 hours' WHERE id = $1", [b.json.id])
  eq((await conta(j1)).fora, true, 'ainda fora'); eq(await fim(), antes, 'fora, nada muda'); ok200(await encerra(owner, b.json.id), 'encerrar')
  await Promise.all([1, 2, 3, 4].map(() => joga(j1))); const h = ((await fim()) - antes) / 36e5; assert(Math.abs(h - 10) < 0.02, `esperava 10 h, veio ${h}`)
  await joga(j1); await pagina(j1, '/'); assert(Math.abs(((await fim()) - antes) / 36e5 - 10) < 0.02, 'não soma de novo'); await limpa(j1)
})

await test('banimento sem data pede o Record; a resposta perdida não aplica duas vezes', async () => {
  const idem = randomUUID(), x = { tipo: 'ban', record: REC(j2.name).toLowerCase(), idem }, a = await aplica(owner, j2, x), b = await aplica(owner, j2, x); ok200(a, 'banir'); ok200(b, 'de novo'); eq(b.json.id, a.json.id, 'a mesma'); eq((await ficha(owner, j2)).medidas.length, 1, 'uma só')
  const s = new Session(j2.name); const r = await s.req('POST', '/api/auth/sign-in/email', { email: internalEmail(j2.name), password: 'senha-teste-123' }); if (r.status === 200) { eq((await conta(s)).fora, true, 'entrar de novo não solta'); eq(await joga(s), 401, 'nem libera as rotas') }
  const o = await j2.post('/api/auth/sign-out', {}); ok200(o, 'sair da conta funciona'); await limpa(j2)
})

await test('equipe suspensa perde a Mesa na hora', async () => {
  const r = await aplica(anf, dealer, { tipo: 'susp', ate: dia(1) }); ok200(r, 'suspender o Dealer'); eq((await dealer.get('/api/staff?view=jogadores')).status, 401, 'Mesa'); ok200(await encerra(anf, r.json.id), 'encerrar'); eq((await joga(dealer)), 200, 'volta')
  const t = await aplica(owner, anf, { tipo: 'susp' }); ok200(t, 'suspender o Anfitrião'); eq((await aplica(anf, j1)).status, 401, 'não modera'); ok200(await encerra(owner, t.json.id), 'encerrar'); await limpa(dealer); await limpa(anf)
})

await test('Registro: em palavras, com motivo e sem a nota', async () => {
  const r = await aplica(owner, j1, { tipo: 'susp', ate: dia(4), motivo: 'Ofendeu outra pessoa' }); ok200(await encerra(owner, r.json.id), 'encerrar')
  const l = (await owner.get('/api/casa-inteira?view=registro&assunto=mod')).json.linhas.filter((x) => x.para === j1.name); const [d, m] = [dia(4).slice(8), dia(4).slice(5, 7)]
  eq(l.slice(0, 2).map((x) => x.a), ['Medida encerrada', 'Medida aplicada'], 'títulos'); assert(l[1].x.includes('Suspensão até') && l[1].x.includes('Ofendeu outra pessoa.') && l[1].x.includes(d), l[1].x); assert(!JSON.stringify(l).includes('Segredo'), 'sem a nota'); void m; await limpa(j1)
})

await test('banco da primeira versão, sem a coluna do Tempo: a moderação vale', async () => {
  await q('ALTER TABLE conta_medidas RENAME COLUMN tempo_em TO tempo_em_x')
  try { ok200(await aplica(owner, j1, { tipo: 'susp', ate: dia(2) }), 'aplica'); eq((await conta(j1)).fora, true, 'fora'); await limpa(j1); eq(await joga(j1), 200, 'volta') } finally { await q('ALTER TABLE conta_medidas RENAME COLUMN tempo_em_x TO tempo_em') }
})

await test('banco sem a tabela: ninguém fica de fora, a Conduta avisa e aplicar pede a atualização', async () => {
  await q('ALTER TABLE conta_medidas RENAME TO conta_medidas_fora')
  try {
    eq(await joga(j1), 200, 'o jogo segue'); eq((await conta(j1)).fora, false, 'conta'); eq((await pagina(j1, '/')).status, 200, 'entra'); eq((await ficha(owner, j1)).medidas, null, 'Conduta'); ok200(await owner.get('/api/staff?view=jogadores'), 'lista')
    const r = await aplica(owner, j1); eq([r.status, r.json?.code], [503, 'banco_desatualizado'], 'aplicar')
  } finally { await q('ALTER TABLE conta_medidas_fora RENAME TO conta_medidas') }
})

await db.end()
console.log(`\nModeração: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
