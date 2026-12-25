// Teste de servidor da Casa inteira (Mesa da equipe do v3, só o Owner): ajustes com limites e marca do que a tela viu,
// "Provisório" por pedaço, prêmios do check-in, receitas, anúncios, Registro em palavras, e as mesmas travas no Poço e nos cosméticos.
// Devolve no fim cada configuração que mexeu. Uso: DATABASE_URL=... DEVO_URL=http://localhost:3000 node scripts/dev/casa-inteira-test.mjs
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

const CHAVES = ['confeccao.regras', 'confeccao.receitas', 'calendario.checkin.ciclo', 'home.anuncios', 'mesa.partes', 'poco.manivela', 'poco.probabilidades', 'corporacoes.codigo_regras', 'virtudes.fontes', 'narrativa.melissa_corporacoes.multa_min', 'cosmeticos.raridades']
const antes = await q('SELECT * FROM devo_config WHERE key = ANY($1)', [CHAVES])

let owner, anf, dealer, j1
const ci = (s, b) => s.post('/api/casa-inteira', b)
const le = async () => { const r = await owner.get('/api/casa-inteira'); ok200(r, 'ler'); return r.json }
const aj = async (k) => (await le()).ajustes.find((a) => a.k === k)
const vals = (a) => a.campos.map((c) => c.v)
const cfg = async (k) => (await q('SELECT value, provisional FROM devo_config WHERE key = $1', [k]))[0]
const salva = (a, v, x = {}) => ci(owner, { action: 'ajuste.salvar', k: a.k, v, prov: a.prov, rev: a.rev, ...x })
const reg = async (t) => { const r = await owner.get(`/api/casa-inteira?view=registro&assunto=${t}`); ok200(r, 'registro'); return r.json.linhas }

await test('contas', async () => {
  const cod = (c) => `DEVO-${sfx.toUpperCase().slice(-4)}-CI${c}`
  for (const [c, r] of [['OW', 'owner'], ['AN', 'anfitriao'], ['J1', 'player']]) await q('INSERT INTO invite_codes (code, role, note, is_test) VALUES ($1, $2, $3, true)', [cod(c), r, 'teste casa'])
  owner = await signUp(`CasOwn${sfx}`, cod('OW'))
  anf = await signUp(`CasAnf${sfx}`, cod('AN'))
  j1 = await signUp(`CasJoa${sfx}`, cod('J1'))
  const inv = await anf.post('/api/invites', { action: 'create', role: 'dealer', note: `mesa ${sfx}` })
  ok200(inv, 'convite')
  dealer = await signUp(`CasDlr${sfx}`, inv.json.code)
})

await test('só o Owner lê e grava', async () => {
  for (const s of [anf, dealer, j1]) {
    eq((await s.get('/api/casa-inteira')).status, 403, 'ler')
    eq((await s.get('/api/casa-inteira?view=registro')).status, 403, 'registro')
    eq((await ci(s, { action: 'anuncio.salvar', novo: true, id: randomUUID(), titulo: 'x', texto: '' })).status, 403, 'gravar')
    eq((await s.get(`/api/cosmeticos?view=posse&jogador=${j1.id}`)).status, 403, 'posse')
  }
  eq((await fetch(BASE + '/api/casa-inteira')).status, 401, 'sem sessão')
})

await test('ler e gravar sem mudar nada devolve exatamente o que o jogo usa', async () => {
  const d = await le()
  assert(d.ajustes.length >= 24, `ajustes: ${d.ajustes.length}`)
  for (const a of d.ajustes) {
    const r = await salva(a, vals(a))
    ok200(r, a.k); eq(r.json.mudou, 0, a.k)
  }
})

await test('cada ajuste aceita os próprios valores e muda o valor certo', async () => {
  // muda um campo de cada ajuste, confere a releitura e volta
  for (const a of (await le()).ajustes) {
    const v = structuredClone(vals(a)), c = a.campos[0]
    if (!c) continue
    const troca = c.t === 'sim' ? !v[0] : c.t === 'op' ? c.l.find(([k]) => k !== v[0])[0] : c.t === 'tx' ? `${v[0]} b` : c.t === 'par' ? [c.cor ? '#123456' : v[0][0] === c.min ? c.min + 1 : c.min, ...v[0].slice(1)] : v[0] === c.min ? c.min + 1 : c.min
    const era = structuredClone(v); v[0] = troca
    const linha = await Promise.all((await q("SELECT key, value, provisional FROM devo_config WHERE key <> 'mesa.partes'")).map((r) => [r.key, JSON.stringify(r.value), r.provisional]))
    ok200(await salva(a, v), `${a.k} muda`)
    const b = await aj(a.k); eq(b.campos[0].v, troca, `${a.k} relido`); eq(b.campos.slice(1).map((x) => x.v), era.slice(1), `${a.k}: o resto fica`)
    ok200(await salva(b, era), `${a.k} volta`)
    eq(vals(await aj(a.k)), era, `${a.k} voltou`)
    for (const [k, val, prov] of linha) { const n = await cfg(k); eq(n.provisional, prov, `${k} provisório`); if (k.startsWith('confeccao') || k.startsWith('salao') || k.startsWith('narrativa')) eq(n.value, JSON.parse(val), `${k} intacto`) }
  }
})

await test('limites: recusa o que o leitor do jogo cortaria', async () => {
  const t = async (k, muda) => { const a = await aj(k), v = structuredClone(vals(a)); muda(v); const r = await salva(a, v); eq(r.status, 400, `${k} ${r.text}`); return r.json.error }
  await t('confeccao.espacos', (v) => { v[0] = 7 })
  await t('confeccao.raridade', (v) => { v[1][0] = -1 })
  await t('confeccao.raridade', (v) => { v[1][0] = 1.5 })
  await t('poco.manivela.geral', (v) => { v[0] = 0 })
  await t('poco.manivela.ritmo', (v) => { v[0][1] = 0.1 })
  await t('poco.quantidades', (v) => { v[0] = [3, 2] })
  await t('poco.raridade_pesos', (v) => v.fill(0))
  await t('salao.contratos', (v) => { v[0][1] = 101 })
  await t('cosmeticos.raridades', (v) => { v[0][0] = 'red' })
  await t('virtudes.fontes.virtude', (v) => { v[0] = 'sorte' })
  assert((await t('corporacoes.codigo_regras', (v) => { v[1] = '  ' })).includes('Artigo I'), 'diz qual artigo')
  const a = await aj('salao.anuncios'); eq((await salva(a, [1])).status, 400, 'faltou campo')
  eq((await ci(owner, { action: 'ajuste.salvar', k: 'arcanos.estagios_base0', v: [], prov: false })).status, 400, 'chave de fora')
})

await test('duas pessoas: a segunda é avisada e nada é gravado por cima', async () => {
  const a = await aj('confeccao.experimento')
  ok200(await salva(a, [77, a.campos[1].v, a.campos[2].v]), 'primeira')
  const r = await salva(a, [a.campos[0].v, 99, a.campos[2].v]); eq([r.status, r.json.code], [409, 'mudou'], 'segunda')
  const b = await aj('confeccao.experimento'); eq([b.campos[0].v, b.campos[1].v], [77, a.campos[1].v], 'valor')
  // dois ao mesmo tempo: só um entra
  const dois = await Promise.all([salva(b, [10, 20, 30]), salva(b, [11, 21, 31])]); eq(dois.map((x) => x.status).sort(), [200, 409], 'ao mesmo tempo')
  // outro pedaço da mesma chave não esbarra
  const e = await aj('confeccao.espacos'), c = await aj('confeccao.experimento'); ok200(await salva(c, vals(a)), 'experimento'); ok200(await salva(e, [2, ...vals(e).slice(1)]), 'espaços'); ok200(await salva(await aj('confeccao.espacos'), vals(e)), 'volta')
})

await test('Provisório por pedaço: decidir um não decide os irmãos', async () => {
  await q("DELETE FROM devo_config WHERE key = 'mesa.partes'"); await q("UPDATE devo_config SET provisional = true WHERE key = 'confeccao.regras'")
  const a = await aj('confeccao.espacos'); eq(a.prov, true, 'começa')
  const r = await salva(a, vals(a), { prov: false }); ok200(r, 'definir'); eq(r.json.mudou, 0, 'nenhum valor')
  const l = (await le()).ajustes.filter((x) => x.k.startsWith('confeccao.')); eq(l.map((x) => [x.k.split('.')[1], x.prov]), [['raridade', true], ['experimento', true], ['espacos', false], ['aprimorar', true]], 'pedaços')
  eq((await cfg('confeccao.regras')).provisional, true, 'a chave ainda espera')
  for (const k of ['raridade', 'experimento', 'aprimorar']) { const x = await aj(`confeccao.${k}`); ok200(await salva(x, vals(x), { prov: false }), k) }
  eq((await cfg('confeccao.regras')).provisional, false, 'agora tudo decidido')
  const linha = (await reg('cfg'))[0]; assert(linha.x.includes('definitivo'), linha.x)
})

await test('formatos do banco: porcentagem, segundos, multa negativa, artigos e memory-rush', async () => {
  const m = await aj('poco.manivela.geral'); ok200(await salva(m, [3, 7.5, 1.4, 8.5]), 'manivela'); const v = (await cfg('poco.manivela')).value; eq([v.max_acertos, v.reducao_lixo_por_acerto, v.fator_lento, v.rodada_max_ms], [3, 0.075, 1.4, 8500], 'manivela'); assert(Array.isArray(v.janelas), 'o ritmo fica')
  const mu = await aj('narrativa.melissa_corporacoes'); ok200(await salva(mu, [45]), 'multa'); eq((await cfg('narrativa.melissa_corporacoes.multa_min')).value, -45, 'multa sai do pulso')
  const c = await aj('corporacoes.codigo_regras'); ok200(await salva(c, ['Código', 'Primeiro.', 'Segundo.', 'Terceiro.', 'Quarto.']), 'código'); eq((await cfg('corporacoes.codigo_regras')).value.artigos, ['I. Primeiro.', 'II. Segundo.', 'III. Terceiro.', 'IV. Quarto.'], 'numeração')
  eq((await aj('corporacoes.codigo_regras')).campos.map((x) => x.v), ['Código', 'Primeiro.', 'Segundo.', 'Terceiro.', 'Quarto.'], 'relido sem número')
  const f = await aj('virtudes.fontes.jogos'); ok200(await salva(f, [[4, 2, 1], [5, 2, 1], [3, 2, 1], [3, 2, 1]]), 'fontes'); const j = (await cfg('virtudes.fontes')).value; eq([j.jogos['ink-run'].vitoria, j.jogos['ink-run'].virtude, j.jogos.chess.vitoria], [5, 'ouros', 4], 'Fuga'); assert(j.deadly_vote, 'o Deadly Vote fica')
  const x = (await reg('cfg')).find((l) => l.para === 'Multa da Melissa'); assert(/Multa: .* para 45 min\./.test(x.x), x?.x)
})

await test('prêmios do check-in', async () => {
  const { ciclo } = await le(), n = structuredClone(ciclo.premios); n[0] = { tipo: 'tempo', minutos: 45 }
  const sv = (premios, rev) => ci(owner, { action: 'ciclo.salvar', premios, rev })
  ok200(await sv(n, ciclo.rev), 'salvar'); eq((await le()).ciclo.premios[0], n[0], 'relido')
  eq((await sv(ciclo.premios, ciclo.rev)).json.code, 'mudou', 'marca velha')
  const r2 = (await le()).ciclo.rev
  for (const ruim of [{ tipo: 'pp', quantidade: 5000 }, { tipo: 'item', item: 'nao-existe', quantidade: 1 }, null]) eq((await sv([ruim, ...n.slice(1)], r2)).status, 400, JSON.stringify(ruim))
  eq((await sv(n.slice(1), r2)).status, 400, 'dias a menos')
  assert((await reg('cfg'))[0].x.includes('45 min de Tempo'), 'registro'); ok200(await sv(ciclo.premios, r2), 'volta')
})

await test('Registro das regras do check-in diz a escolha', async () => {
  const [antes] = await q("SELECT value, provisional FROM devo_config WHERE key = 'calendario.checkin.regras'")
  const manda = (b) => owner.post('/api/calendario', { action: 'regras', ppVirtudePadrao: 'paus', ...b })
  ok200(await manda({ falta: 'pausa', ppVirtude: 'arcano' }), 'regras'); eq((await reg('cal'))[0].x, 'Faltar só pausa a sequência. P.P. na Virtude do Arcano.', 'arcano')
  ok200(await manda({ falta: 'reinicia', ppVirtude: 'ouros' }), 'regras'); eq((await reg('cal'))[0].x, 'Faltar recomeça a sequência. P.P. em Ouros.', 'ouros')
  if (antes) await q("UPDATE devo_config SET value = $1, provisional = $2 WHERE key = 'calendario.checkin.regras'", [JSON.stringify(antes.value), antes.provisional])
})
await test('receitas: criar uma vez só, sem combinação repetida, marca e apagar', async () => {
  const id = randomUUID(), r = { action: 'receita.salvar', id, novo: true, materiais: ['rei-copas', 'rei-copas'], resultado: '', minutos: 60, espera: 120, ativa: true }
  const cs = (await owner.get('/api/poco?view=premios')).json.cartas; r.materiais = [cs[0].id, cs[1].id, cs[1].id]; r.resultado = cs[2].id
  ok200(await ci(owner, r), 'criar'); eq((await ci(owner, r)).json.mudou, 0, 'repetido')
  eq((await le()).receitas.filter((x) => x.id === id).length, 1, 'uma')
  const dup = await ci(owner, { ...r, id: randomUUID(), materiais: [cs[1].id, cs[0].id, cs[1].id] }); eq(dup.status, 409, 'mesma combinação'); assert(!dup.json.code, 'não é disputa')
  const { rev } = (await le()).receitas.find((x) => x.id === id), ed = { ...r, novo: undefined, minutos: 90, rev }
  ok200(await ci(owner, ed), 'editar'); eq((await ci(owner, { ...ed, minutos: 70 })).json.code, 'mudou', 'marca velha')
  eq((await ci(owner, { ...ed, materiais: [cs[0].id] })).status, 400, 'uma carta só'); eq((await ci(owner, { ...ed, espera: 99999 })).status, 400, 'espera')
  eq((await ci(owner, { action: 'receita.apagar', id, rev })).json.code, 'mudou', 'apagar com marca velha')
  const r3 = (await le()).receitas.find((x) => x.id === id).rev; ok200(await ci(owner, { action: 'receita.apagar', id, rev: r3 }), 'apagar'); eq((await ci(owner, { action: 'receita.apagar', id, rev: r3 })).json.mudou, 0, 'apagar de novo')
  eq((await reg('cfg')).slice(0, 3).map((l) => l.a), ['Receita apagada', 'Receita alterada', 'Receita criada'], 'registro')
})

await test('anúncios: ordem, limite, data e o quadro do jogador', async () => {
  await q("DELETE FROM devo_config WHERE key = 'home.anuncios'")
  const sv = (x) => ci(owner, { action: 'anuncio.salvar', novo: true, id: randomUUID(), titulo: 'Aviso', texto: '', app: null, ate: null, ...x }), ids = Array.from({ length: 9 }, () => randomUUID())
  ok200(await sv({ id: ids[0], titulo: 'Primeiro' }), '1'); ok200(await sv({ id: ids[1], titulo: 'Segundo', app: 'casa' }), '2'); ok200(await sv({ id: ids[1], titulo: 'Segundo', app: 'casa' }), 'repetido')
  eq((await le()).anuncios.map((a) => a.titulo), ['Segundo', 'Primeiro'], 'o novo entra na frente')
  const a = (await le()).anuncios[1]; ok200(await sv({ ...a, novo: undefined, pos: 0 }), 'mover'); eq((await le()).anuncios.map((x) => x.titulo), ['Primeiro', 'Segundo'], 'ordem')
  eq((await sv({ ate: '2020-01-01' })).status, 400, 'data passada'); eq((await sv({ titulo: ' ' })).status, 400, 'sem título'); eq((await sv({ app: 'mesa' })).status, 400, 'app de fora')
  for (const id of ids.slice(2, 8)) ok200(await sv({ id }), 'encher'); eq((await sv({ id: ids[8] })).status, 409, 'nono')
  const v = await j1.get('/api/anuncios'); eq(v.json.anuncios[6].titulo, 'Primeiro', 'o jogador vê na mesma ordem')
  const b = (await le()).anuncios[7]; eq((await ci(owner, { action: 'anuncio.tirar', id: b.id, rev: 'velha' })).json.code, 'mudou', 'marca'); ok200(await ci(owner, { action: 'anuncio.tirar', id: b.id, rev: b.rev }), 'tirar'); ok200(await ci(owner, { action: 'anuncio.tirar', id: b.id, rev: b.rev }), 'tirar de novo')
})

await test('Poço: prêmio criado uma vez, marca, liga e desliga, pesos por Dracma', async () => {
  const id = randomUUID(), p = { id, novo: true, tipo: 'tempo', minutos: 90, quantidade: 1, raridade: 'comum', peso: 2.5, moedas: ['dracma_comum'], estoque: 4, ativo: true }, sv = (premio) => owner.post('/api/poco', { action: 'premio.salvar', premio })
  const m = async () => (await owner.get('/api/poco?view=premios')).json, um = async () => (await m()).premios.find((x) => x.id === id)
  ok200(await sv(p), 'criar'); eq((await sv(p)).json.id, id, 'repetido'); eq((await m()).premios.filter((x) => x.id === id).length, 1, 'um só')
  const { rev } = await um(); await q('UPDATE poco_premios SET entregues = 1 WHERE id = $1', [id]); eq((await um()).rev, rev, 'entregar não muda a marca')
  ok200(await sv({ ...p, novo: undefined, rev, peso: 3 }), 'editar'); eq((await sv({ ...p, novo: undefined, rev, peso: 4 })).json.code, 'mudou', 'marca velha')
  const lg = (ativo) => owner.post('/api/poco', { action: 'premio.ativar', id, ativo }); ok200(await lg(false), 'desligar'); ok200(await lg(false), 'de novo'); eq((await reg('poc')).filter((l) => l.a === 'Prêmio do Poço desligado' && l.para.includes('1.5h')).length >= 1, true, 'registro com o nome')
  eq((await owner.post('/api/poco', { action: 'premio.remover', id, rev })).json.code, 'mudou', 'remover com marca velha'); ok200(await owner.post('/api/poco', { action: 'premio.remover', id, rev: (await um()).rev }), 'remover')
  const d = await m(), era = d.probabilidades.dracma_comum, sp = (pesos, rv) => owner.post('/api/poco', { action: 'pesos.salvar', moeda: 'dracma_comum', pesos, rev: rv })
  ok200(await sp({ ...era, lixo: era.lixo + 1 }, d.revs.dracma_comum), 'pesos'); eq((await sp(era, d.revs.dracma_comum)).json.code, 'mudou', 'pesos com marca velha'); eq((await m()).revs.dracma_rara, d.revs.dracma_rara, 'as outras Dracmas ficam')
  const l = (await reg('poc'))[0]; assert(l.x.startsWith('Nada de valor: '), l.x); ok200(await sp(era, (await m()).revs.dracma_comum), 'volta')
})

await test('cosméticos: código único, marca, categoria presa e posse', async () => {
  const key = `cosmetico:casa-${sfx}`, item = { key, novo: true, name: 'Prova', description: '', categoria: 'emblema', rarity: 'raro', asset: 'img:/images/cosmeticos/rosa-sangue/emblema', animado: false, poco: false, origem: 'evento', ordem: 5, active: true }
  const sv = (i) => owner.post('/api/cosmeticos', { action: 'admin.salvar', item: i }), um = async (k = key) => (await owner.get('/api/cosmeticos?view=admin')).json.itens.find((x) => x.key === k)
  ok200(await sv(item), 'criar'); ok200(await sv(item), 'repetido'); eq((await sv({ ...item, name: 'Outro' })).json.code, 'mudou', 'código já usado')
  const { rev } = await um(); ok200(await sv({ ...item, novo: undefined, rev, ordem: 6 }), 'editar'); eq((await sv({ ...item, novo: undefined, rev })).json.code, 'mudou', 'marca velha')
  const nome = (await owner.get('/api/cosmeticos?view=admin')).json.itens.find((x) => x.nome); const rn = await sv({ ...nome, categoria: 'emblema' }); eq(rn.status, 400, `estilo do nome não vira emblema: ${rn.text}`)
  const dar = (action, x = {}) => owner.post('/api/cosmeticos', { action, playerId: j1.id, key, motivo: 'teste casa', ...x })
  ok200(await dar('admin.conceder'), 'conceder'); ok200(await dar('admin.conceder'), 'de novo'); eq((await reg('cos')).filter((l) => l.a === 'Cosmético concedido' && l.para === j1.name).length, 1, 'uma linha no Registro')
  ok200(await j1.post('/api/cosmeticos', { action: 'equipar', slot: 'emblema', key }), 'equipar')
  const p = (await owner.get(`/api/cosmeticos?view=posse&jogador=${j1.id}`)).json; assert(p.tem.includes(key) && p.usa.includes(key), JSON.stringify(p))
  eq((await sv({ ...item, novo: undefined, categoria: 'moldura_mini' })).status, 409, 'em uso, a categoria não muda')
  const h = (await owner.get(`/api/cosmeticos?view=historico&jogador=${j1.id}`)).json.historico[0]; eq([h.item, h.nota], [key, 'teste casa'], 'histórico com o motivo')
  ok200(await dar('admin.revogar'), 'revogar'); eq((await dar('admin.revogar')).status, 409, 'já não tem'); eq((await owner.get(`/api/cosmeticos?view=posse&jogador=${j1.id}`)).json, { jogador: j1.id, tem: [], usa: [] }, 'saiu do perfil')
  await q('DELETE FROM item_ledger WHERE item_key = $1', [key]); await q('DELETE FROM player_items WHERE item_key = $1', [key]); await q('DELETE FROM item_defs WHERE key = $1', [key])
})

await test('Registro: todo assunto responde em palavras, sem chave nem código de convite', async () => {
  for (const t of ['', 'rec', 'car', 'vin', 'lib', 'dv', 'sal', 'cos', 'poc', 'cfg', 'vir', 'cal', 'cor', 'con']) {
    const l = await reg(t); assert(l.length <= 80, 'até 80')
    for (const x of l) { const s = `${x.a} ${x.para} ${x.x}`; assert(!/undefined|null|NaN|\[object|[0-9a-f]{8}-[0-9a-f]{4}|cosmetico:|dracma_|DEVO-[A-Z0-9]{4}/.test(s) && x.a !== 'Mudança da equipe', `${t}: ${s}`) }
  }
  const c = (await reg('con')).find((x) => x.para === `mesa ${sfx}`); assert(c, 'convite no Registro'); eq([c.a, c.q, c.para], ['Convite gerado', anf.name, `mesa ${sfx}`], 'convite')
  eq((await owner.get('/api/casa-inteira?view=registro&assunto=x')).status, 400, 'assunto de fora')
})

await q('DELETE FROM devo_config WHERE key = ANY($1)', [CHAVES])
for (const r of antes) await q('INSERT INTO devo_config (key, value, provisional, updated_by, updated_at) VALUES ($1, $2, $3, $4, $5)', [r.key, JSON.stringify(r.value), r.provisional, r.updated_by, r.updated_at])
await db.end()
console.log(`\nCasa inteira: ${passed} ok, ${failures.length} falha(s)${failures.length ? ': ' + failures.join(' | ') : ''}`)
process.exit(failures.length ? 1 : 0)
