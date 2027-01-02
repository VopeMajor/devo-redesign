// Teste de servidor dos Visitantes da Casa (vínculos, conversas, presentes, decorações e loja).
// Uso: DATABASE_URL=... DEVO_URL=http://localhost:3322 node scripts/dev/visitantes-test.mjs
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import { chances, DECORACOES, encaixe, lerRegras, nivelDe, NPCS, PRESENTES, REGRAS_PADRAO, somaPontos, sorteia } from '../../lib/devo/visitantes.ts'
import { FALAS, naForma } from '../../lib/devo/visitantes-falas.ts'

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
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))

/* ------------------------------------------------------------- HTTP com cookies (mesmo do salao-test) */
const internalEmail = (name) => `u${Buffer.from(name.toLowerCase(), 'utf8').toString('hex')}@jogador.devo`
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
  faz(action, extra = {}) {
    return this.post('/api/visitantes', { action, ...extra })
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
    await sleep(11_000)
  }
  if (r.status !== 200) throw new Error(`cadastro de ${name} falhou: ${r.status} ${r.text.slice(0, 200)}`)
  const [p] = await q('SELECT id, role FROM players WHERE lower(name) = lower($1)', [name])
  s.id = p.id
  return s
}

const MIN = 60_000
const sfx = Date.now().toString(36)
const convite = async (n, role = 'player') => { const code = `DEVO-VIS${n}-${sfx.toUpperCase().slice(-4)}`; await q("INSERT INTO invite_codes (code, role, note) VALUES ($1, $2, 'teste visitantes')", [code, role]); return code }
const timer = async (id) => Number((await q("SELECT data->>'timerEndsAt' AS t FROM player_saves WHERE player_id = $1", [id]))[0].t)
const karma = async (id) => Number((await q('SELECT karma FROM players WHERE id = $1', [id]))[0].karma)
const pontos = async (id, npc) => Number((await q('SELECT pontos FROM casa_vinculos WHERE player_id = $1 AND npc = $2', [id, npc]))[0]?.pontos ?? 0)
const relogio = (id, horas) => q("UPDATE player_saves SET data = jsonb_set(data, '{timerEndsAt}', to_jsonb($2::bigint)) WHERE player_id = $1", [id, Date.now() + horas * 3600_000])
const REG = { ativo: false, natal: false } // o 'ativo' antigo, ainda gravado no banco, não fecha mais nada
const regras = (v) => q("UPDATE devo_config SET value = $1::jsonb WHERE key = 'visitantes.regras'", [JSON.stringify(v)])
/** Põe um NPC dentro da casa, já numa conversa escolhida. */
const poe = async (id, npc, poss, caminho = []) => {
  await q('INSERT INTO casa_vinculos (player_id, npc) VALUES ($1, $2) ON CONFLICT DO NOTHING', [id, npc])
  await q("INSERT INTO casa_porta (player_id) VALUES ($1) ON CONFLICT DO NOTHING", [id])
  await q("UPDATE casa_porta SET npc = $2, estado = 'dentro', verificado_em = now(), conversa = $3::jsonb WHERE player_id = $1", [id, npc, JSON.stringify({ poss, caminho, fim: poss === null, curta: '…' })])
}
const antes = (await q("SELECT value FROM devo_config WHERE key = 'visitantes.regras'"))[0]?.value

await test('regras puras: chances somam até 100, níveis por classe, limites da ficha', async () => {
  const R = REGRAS_PADRAO, neutro = () => 'indiferente'
  const c = chances(['galo', 'herdeiro'], [], neutro, R)
  assert(c.galo === 25 && c.herdeiro === 40, `chances: ${JSON.stringify(c)}`)
  const x = chances(['galo', 'herdeiro'], ['tabuleiro-de-xadrez'], neutro, R)
  assert(Math.abs(x.herdeiro - 44) < 1e-9 && Math.abs(x.galo - 17.5) < 1e-9, `xadrez: ${JSON.stringify(x)}`)
  const cheio = chances(['galo', 'herdeiro'], DECORACOES.map((d) => d.id), () => 'melhores', R)
  assert(Object.values(cheio).reduce((a, b) => a + b, 0) <= 100.0001, 'passa de 100')
  assert(sorteia(c, 0) === 'galo' && sorteia(c, 0.3) === 'herdeiro' && sorteia(c, 0.65) === null, 'sorteio')
  assert(nivelDe('herdeiro', 25, R) === 'neutro' && nivelDe('galo', 49, R) === 'indiferente' && nivelDe('galo', 50, R) === 'neutro', 'classe D pede o dobro')
  assert(nivelDe('galo', -60, R) === 'desgosto' && nivelDe('galo', somaPontos('galo', -60, -900, R), R) === 'desgosto', 'Galo nunca chega à inimizade')
  assert(nivelDe('herdeiro', somaPontos('herdeiro', 0, -500, R), R) === 'hostil', 'o Herdeiro chega')
  const p = (id) => PRESENTES.find((y) => y.id === id)
  assert(encaixe('galo', p('maca-vermelha')) === 'normal' && encaixe('herdeiro', p('maca-vermelha')) === 'incompativel' && encaixe('herdeiro', p('notas-fiscais')) === 'perfeito' && encaixe('galo', p('notas-fiscais')) === null && encaixe('galo', p('caneta-de-ouro')) === 'normal', 'encaixe dos presentes')
  assert(lerRegras({ precos: { basico: -3 }, negativos: [1, 2, 3] }).precos.basico === R.precos.basico, 'config torta usa o padrão')
  assert(naForma('[Galo encara o jogador.]', 'a') === '[Galo encara a jogadora.]' && naForma('[Galo encara o jogador.]', 'o').includes('o jogador'), 'o jogador / a jogadora')
  for (const f of ['o', 'a']) assert(!/\([ao]\)|\(sua\)|\/sua/.test(naForma(JSON.stringify(FALAS), f)), `sobrou forma dupla em ${f}: ${(naForma(JSON.stringify(FALAS), f).match(/.{12}(\([ao]\)|\(sua\)|\/sua)/) || [])[0]}`)
  assert(naForma('Tsk, bastardo(a). Seu/sua… seu(sua) irmã(o) um(a) perdedor(a)', 'a') === 'Tsk, bastarda. Sua… sua irmã uma perdedora', naForma('Tsk, bastardo(a). Seu/sua… seu(sua) irmã(o) um(a) perdedor(a)', 'a'))
})

await test('migração é idempotente', async () => {
  const sql = readFileSync(join(here, '..', 'visitantes-migration.sql'), 'utf8')
  await db.query(sql)
  await db.query(sql)
})

const A = await signUp(`Vis${sfx}a`, await convite('A'))
const now = Date.now()
await A.post('/api/save', { data: { v: 1, welcomed: true, timerEndsAt: now + 500 * 3600_000, inventory: [], notifications: [], threads: [], tradesCompleted: 0, arcadeUnlocked: true } })
if (!(await q('SELECT 1 FROM player_saves WHERE player_id = $1', [A.id])).length) await q("INSERT INTO player_saves (player_id, data) VALUES ($1, $2::jsonb)", [A.id, JSON.stringify({ v: 1, timerEndsAt: now + 500 * 3600_000 })])

await test('trancado: sem a Casa, e com o sistema desligado para jogador', async () => {
  await regras(REG)
  assert((await A.get('/api/visitantes')).json.liberado === false, 'sem a Casa')
  assert((await A.faz('atender')).status === 403, 'ação sem a Casa')
  await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'galo_casa', 'owner') ON CONFLICT DO NOTHING", [A.id])
  await regras({ fechado: true })
  assert((await A.get('/api/visitantes')).json.liberado === false, 'desligado')
  assert((await A.faz('comprar', { tipo: 'presente', item: 'maca-vermelha', idem: 'compra-0001' })).status === 403, 'loja desligada')
  await regras(REG)
  assert((await A.get('/api/visitantes')).json.liberado === true, 'ligado')
})

await test('visita: o Simon vem primeiro; o Galo espera a cena da história; ninguém antes de 2 horas', async () => {
  const volta = (h) => q("UPDATE casa_porta SET npc = NULL, estado = 'espera', conversa = NULL, verificado_em = now() - make_interval(hours => $2) WHERE player_id = $1", [A.id, h])
  await volta(80)
  assert((await A.get('/api/visitantes')).json.porta === null, 'antes do Simon ninguém bate')
  await q("INSERT INTO casa_visitas (player_id, npc, resultado) VALUES ($1, 'simon', 'atendeu')", [A.id])
  const quem = new Set()
  for (let i = 0; i < 6; i++) { await volta(80); quem.add((await A.get('/api/visitantes')).json.porta?.npc) }
  assert(quem.has('herdeiro') && !quem.has('galo'), `sem a cena do Galo: ${[...quem]}`)
  await q("INSERT INTO dialog_progress (player_id, scene_id, done_at) VALUES ($1, 'galo-casa', now()) ON CONFLICT (player_id, scene_id) DO UPDATE SET done_at = now()", [A.id])
  await volta(1)
  assert((await A.get('/api/visitantes')).json.porta === null, 'antes de 2 horas')
})

await test('conversa: opções sem revelar a resposta, recompensa uma vez, pedido repetido e dois ao mesmo tempo', async () => {
  await poe(A.id, 'galo', 'galo-01')
  const v = (await A.get('/api/visitantes')).json.porta.conversa
  assert(v.opcoes.length === 3 && !JSON.stringify(v).includes('irrespon'), 'resposta vazou')
  assert((await A.faz('encerrar')).status === 409, 'não dá para sair no meio')
  const k0 = await karma(A.id)
  const a = (await A.faz('responder', { n: 0, opcao: 1 })).json
  assert(a.ok && a.porta.conversa.opcoes.length === 3 && !a.porta.conversa.fim, `continuação: ${JSON.stringify(a).slice(0, 200)}`)
  const [b, c] = await Promise.all([A.faz('responder', { n: 1, opcao: 1 }), A.faz('responder', { n: 1, opcao: 1 })])
  assert(b.status === 200 && c.status === 200, `duplo: ${b.status} ${c.status}`)
  assert((await karma(A.id)) === k0 + 40, 'karma uma vez só')
  const p = await pontos(A.id, 'galo')
  assert(p >= 1 && p <= 6, `essência baixa: ${p}`)
  assert((await A.faz('responder', { n: 1, opcao: 2 })).status === 409, 'trocar a resposta')
  assert((await A.faz('encerrar')).json.porta === null, 'despedida')
})

await test('Herdeiro: karma do caos e a Carta de Roubo tira 4 horas sem zerar o pulso', async () => {
  const k0 = await karma(A.id)
  await poe(A.id, 'herdeiro', 'herdeiro-02')
  await A.faz('responder', { n: 0, opcao: 2 })
  assert((await karma(A.id)) === k0 - 50, 'caos 50')
  const t0 = await timer(A.id)
  await poe(A.id, 'herdeiro', 'herdeiro-06')
  const r = (await A.faz('responder', { n: 0, opcao: 1 })).json
  assert(r.timeDeltaMs === -240 * MIN && (await timer(A.id)) === t0 - 240 * MIN, `perdeu ${r.timeDeltaMs / MIN} min`)
  assert(r.efeito.essencia <= -10 && r.efeito.essencia >= -20, `média: ${r.efeito.essencia}`)
  await relogio(A.id, 2)
  await q("DELETE FROM casa_vinculo_log WHERE player_id = $1 AND idem_key LIKE '%herdeiro-06%'", [A.id])
  await poe(A.id, 'herdeiro', 'herdeiro-06')
  await A.faz('responder', { n: 0, opcao: 1 })
  assert((await timer(A.id)) > Date.now() + 30 * MIN, 'o pulso não pode zerar')
  await relogio(A.id, 500)
})

await test('guarda-chuva: só aparece para quem tem; sai uma vez; acordo de 200h derruba o vínculo e não leva o guarda-chuva', async () => {
  await poe(A.id, 'galo', 'galo-07', [1])
  const sem = (await A.get('/api/visitantes')).json.porta.conversa.opcoes
  assert(sem.length === 2 && !sem.some((o) => o.i === 1), 'sem o item a opção some')
  assert((await A.faz('responder', { n: 1, opcao: 1 })).status === 409, 'forçar sem o item')
  await q("SELECT devo_item_grant($1, 'heranca:guarda_chuva', 1, 'teste')", [A.id])
  await poe(A.id, 'galo', 'galo-07', [1, 1, 0])
  const t0 = await timer(A.id)
  const mau = (await A.faz('responder', { n: 3, opcao: 2 })).json
  assert(mau.timeDeltaMs === -600 * MIN && mau.vinculos.find((x) => x.npc === 'galo').nivel === 'desgosto', `200h: ${JSON.stringify(mau.efeito)}`)
  const tem = async () => Number((await q("SELECT quantity FROM player_items WHERE player_id = $1 AND item_key = 'heranca:guarda_chuva'", [A.id]))[0].quantity)
  assert((await tem()) === 1 && (await timer(A.id)) === t0 - 600 * MIN, 'o guarda-chuva fica')
  const B = await signUp(`Vis${sfx}b`, await convite('B'))
  await q("INSERT INTO player_unlocks (player_id, flag, source) VALUES ($1, 'galo_casa', 'owner')", [B.id])
  await q("INSERT INTO player_saves (player_id, data) VALUES ($1, $2::jsonb) ON CONFLICT (player_id) DO UPDATE SET data = EXCLUDED.data", [B.id, JSON.stringify({ v: 1, timerEndsAt: Date.now() + 100 * 3600_000 })])
  await q("SELECT devo_item_grant($1, 'heranca:guarda_chuva', 1, 'teste')", [B.id])
  await poe(B.id, 'galo', 'galo-07', [1, 1])
  const bom = (await B.faz('responder', { n: 2, opcao: 1 })).json
  assert(bom.timeDeltaMs === 80 * 60 * MIN && bom.efeito.deuGuardaChuva, `80h: ${JSON.stringify(bom.efeito)}`)
  assert(Number((await q("SELECT quantity FROM player_items WHERE player_id = $1 AND item_key = 'heranca:guarda_chuva'", [B.id]))[0].quantity) === 0, 'foi para o Galo')
})

await test('loja: cobra uma vez, decoração única, Natal só no evento, Corvo não aparece', async () => {
  const t0 = await timer(A.id)
  const [a, b] = await Promise.all([1, 2].map(() => A.faz('comprar', { tipo: 'presente', item: 'maca-vermelha', idem: 'compra-maca' })))
  assert(a.status === 200 && b.status === 200 && (await timer(A.id)) === t0 - REGRAS_PADRAO.precos.basico * MIN, 'cobrou mais de uma vez')
  assert(b.json.presentes.find((p) => p.id === 'maca-vermelha').tem === 1, 'veio mais de uma')
  assert((await A.faz('comprar', { tipo: 'presente', item: 'arvore-de-natal', idem: 'compra-natal' })).status === 409, 'Natal fora de época')
  assert(!a.json.presentes.some((p) => p.id === 'luneta-de-observacao' || p.q === 'especial'), 'Corvo e Natal escondidos')
  await regras({ ...REG, natal: true })
  assert((await A.faz('comprar', { tipo: 'presente', item: 'arvore-de-natal', idem: 'compra-natal' })).status === 200, 'Natal no evento')
  await regras(REG)
  assert((await A.faz('comprar', { tipo: 'decoracao', item: 'tabuleiro-de-xadrez', idem: 'compra-xadrez' })).status === 200, 'decoração')
  assert((await A.faz('comprar', { tipo: 'decoracao', item: 'tabuleiro-de-xadrez', idem: 'compra-xadrez2' })).status === 409, 'decoração repetida')
  assert((await A.faz('decorar', { decoracao: 'tabuleiro-de-xadrez', posta: true })).json.decoracoes.find((d) => d.id === 'tabuleiro-de-xadrez').posta, 'posta')
  assert((await A.faz('decorar', { decoracao: 'coroa-de-espinhos', posta: true })).status === 409, 'sem ter')
})

await test('Erick nunca visita a Casa', async () => {
  assert(NPCS.erick.fora === true, 'Erick marcado como quem não entra')
  const servidor = readFileSync(join(here, '../../lib/devo/visitantes-server.ts'), 'utf8')
  assert(servidor.includes('!NPCS[n].fora'), 'o sorteio das visitas respeita a marca')
})

await test('presentes: gosto, fora do gosto, valor fixo, favorito +20%, dois por semana', async () => {
  const da = (id, n = 1) => q('SELECT devo_item_grant($1, $2, $3, $4)', [A.id, `presente:${id}`, n, 'teste'])
  const zera = () => q("UPDATE casa_vinculos SET pontos = 0, favorito_semana = NULL WHERE player_id = $1", [A.id])
  await zera()
  await poe(A.id, 'herdeiro', null)
  await da('notas-fiscais'); await da('microfone-dourado'); await da('casquinha-de-sorvete')
  const perf = (await A.faz('presentear', { presente: 'notas-fiscais', idem: 'da-notas' })).json
  assert(perf.encaixe === 'perfeito' && perf.essencia >= 70 && perf.essencia <= 110 && ['o', 'a'].some((f) => FALAS.herdeiro.perfeito.some((x) => naForma(x, f) === perf.fala)), JSON.stringify(perf).slice(0, 160))
  const rep = (await A.faz('presentear', { presente: 'notas-fiscais', idem: 'da-notas' })).json
  assert(rep.ok && rep.essencia === perf.essencia && rep.fala === perf.fala && (await pontos(A.id, 'herdeiro')) === perf.essencia, 'repetido')
  assert((await A.faz('presentear', { presente: 'microfone-dourado', idem: 'da-micro' })).status === 409, 'perfeito de outro')
  const ruim = (await A.faz('presentear', { presente: 'casquinha-de-sorvete', idem: 'da-casq' })).json
  assert(ruim.encaixe === 'incompativel' && ruim.essencia === 0, 'fora do gosto')
  await zera()
  assert((await A.faz('favoritar', { npc: 'herdeiro' })).status === 200, 'favorito')
  await da('arvore-de-natal', 1)
  const fix = (await A.faz('presentear', { presente: 'arvore-de-natal', idem: 'da-arvore' })).json
  assert(fix.essencia === 108, `90 + 20% = 108, veio ${fix.essencia}`)
  assert((await A.faz('favoritar', { npc: 'galo' })).status === 200, 'segundo favorito')
  await q("INSERT INTO casa_vinculos (player_id, npc) VALUES ($1, 'melissa') ON CONFLICT DO NOTHING", [A.id])
  assert((await A.faz('favoritar', { npc: 'melissa' })).status === 409, 'terceiro favorito')
  await A.faz('encerrar')
  assert((await A.faz('presentear', { presente: 'arvore-de-natal', idem: 'da-ninguem' })).status === 409, 'sem ninguém em casa')
})

await test('amizade: cada nível novo entrega uma Essência da Torre, uma vez só; quem não cuida de Torre não entrega', async () => {
  const saldo = async () => Number((await q("SELECT coalesce(sum(quantity), 0) AS n FROM player_items WHERE player_id = $1 AND item_key = 'essencia:galo'", [A.id]))[0].n)
  const por = (npc, n) => q('UPDATE casa_vinculos SET pontos = $3, favorito_semana = NULL WHERE player_id = $1 AND npc = $2', [A.id, npc, n])
  const da = async (idem) => { await q('SELECT devo_item_grant($1, $2, $3, $4)', [A.id, 'presente:microfone-dourado', 1, 'teste']); return (await A.faz('presentear', { presente: 'microfone-dourado', idem })).json }
  await q("INSERT INTO casa_vinculos (player_id, npc) VALUES ($1, 'galo') ON CONFLICT DO NOTHING", [A.id])
  await poe(A.id, 'galo', null)
  // Galo é Classe D: Neutro em 50, Interesse em 100. De 49, um presente perfeito (70 ou mais) passa pelos dois
  await por('galo', 49); const antes = await saldo()
  const r = await da('torre-1')
  assert(r.torre && r.torre.q === 2 && r.torre.torre === 'Torre do Imperador' && (await saldo()) === antes + 2, JSON.stringify([r.torre, antes, await saldo()]))
  await da('torre-1'); assert((await saldo()) === antes + 2, 'pedido repetido não rende outra')
  await por('galo', 49); const de = await da('torre-2')
  assert(!de.torre && (await saldo()) === antes + 2, 'cair e subir de novo não rende outra')
  await A.faz('encerrar'); await poe(A.id, 'herdeiro', null); await por('herdeiro', 0)
  await q('SELECT devo_item_grant($1, $2, $3, $4)', [A.id, 'presente:notas-fiscais', 1, 'teste'])
  const h = (await A.faz('presentear', { presente: 'notas-fiscais', idem: 'torre-h' })).json
  assert(h.essencia >= 70 && !h.torre, 'o Herdeiro não cuida de Torre')
  await A.faz('encerrar')
})

await test('Catedral: o Grande Fragmento atrás da coluna sai uma vez só, e só para quem já conhece a Catedral', async () => {
  const pega = () => A.req('POST', '/api/catedral', { action: 'fragmento' })
  const tem = async () => Number((await q("SELECT COALESCE(SUM(quantity), 0) AS n FROM player_items WHERE player_id = $1 AND item_key = 'grande_fragmento_arcano'", [A.id]))[0].n)
  const antes = await tem()
  assert((await pega()).status === 403, 'sem a Catedral não pega')
  assert((await A.get('/api/catedral')).json.fragmento === false, 'sem a Catedral nem aparece')
  await q("INSERT INTO casa_visitas (player_id, npc, resultado) VALUES ($1, 'catedral', 'atendeu')", [A.id])
  assert((await A.get('/api/catedral')).json.fragmento === true, 'está lá')
  const dois = await Promise.all([pega(), pega()])
  assert(dois.every((r) => r.status === 200) && dois.filter((r) => r.json.novo).length === 1, JSON.stringify(dois.map((r) => r.json)))
  assert((await pega()).json.novo === false, 'de novo não')
  assert((await tem()) === antes + 1, 'um só na mochila')
  assert((await A.get('/api/catedral')).json.fragmento === false, 'sumiu')
})

await test('Caminho Oculto: a fuga não custa nada, a morte tira de 20 a 26 horas uma vez só, e ninguém fica com menos de uma', async () => {
  const faz = (action, x = {}) => A.req('POST', '/api/catedral', { action, ...x })
  const relogio = async () => Number((await q("SELECT (s.data->>'timerEndsAt')::bigint + COALESCE(a.time_pending_ms, 0) AS f FROM player_saves s LEFT JOIN arcade_profiles a ON a.player_id = s.player_id WHERE s.player_id = $1", [A.id]))[0]?.f)
  const poe = (h) => q("UPDATE player_saves SET data = jsonb_set(data, '{timerEndsAt}', to_jsonb($2::bigint)) WHERE player_id = $1", [A.id, Date.now() + h * 3_600_000])
  // quem passa pela cena do padre recebe a carta e não corre de novo (cerise-test): aqui isso é esquecido entre uma travessia e outra
  const livra = () => q("UPDATE casa_visitas SET detalhe = detalhe - 'berco' - 'fugaEm' - 'mao' WHERE player_id = $1 AND npc = 'caminho-oculto'", [A.id])
  await A.get('/api/casa/mapa') // o que estava pendente entra antes de medir
  await poe(60)
  let e = (await A.get('/api/catedral')).json.oculto
  assert(e && !e.visto && !e.berco && !e.livro, JSON.stringify(e))
  assert((await faz('oculto.entra', { idem: 'x' })).status === 400, 'chave curta')
  assert((await faz('oculto.fim', { idem: 'nunca-entrou', como: 'morte' })).status === 409, 'sem entrar não há fim')
  assert((await faz('oculto.livro')).status === 403, 'o livro só depois do Berço')
  // foge
  const t0 = await relogio()
  assert((await faz('oculto.entra', { idem: 'travessia-1' })).status === 200, 'entra')
  assert((await faz('oculto.fim', { idem: 'travessia-1', como: 'voa' })).status === 400, 'fim inválido')
  const f = (await faz('oculto.fim', { idem: 'travessia-1', como: 'fuga' })).json
  assert(f.perdeu === 0 && f.oculto.berco && (await relogio()) === t0, JSON.stringify(f))
  assert((await faz('oculto.fim', { idem: 'travessia-1', como: 'morte' })).json.como === 'fuga', 'o fim não muda depois')
  let m = (await A.get('/api/casa/mapa')).json.sangue
  assert(!m.fresco && !m.mao, 'fugir não suja a casa')
  assert((await faz('oculto.livro')).json.novo === true && (await faz('oculto.livro')).json.novo === false, 'livro uma vez')
  // morre, com o pedido repetido e em dobro
  await livra()
  await faz('oculto.entra', { idem: 'travessia-2' })
  const [a, b] = await Promise.all([faz('oculto.fim', { idem: 'travessia-2', como: 'morte' }), faz('oculto.fim', { idem: 'travessia-2', como: 'morte' })])
  const perdeu = a.json.perdeu
  assert(perdeu >= 1200 && perdeu <= 1560 && b.json.perdeu === perdeu, JSON.stringify([a.json, b.json]))
  assert(Math.abs(t0 - (await relogio()) - perdeu * 60_000) < 1000, 'desconta uma vez')
  assert([a, b].every((r) => r.json.timeDeltaMs === -perdeu * 60_000), 'as duas respostas acertam o relógio da tela')
  m = (await A.get('/api/casa/mapa')).json.sangue
  assert(m.fresco && m.mao, 'cama, pegadas e espelho')
  // limpar: um cômodo de cada vez; a mão no espelho não sai, e morrer de novo suja tudo outra vez
  assert((await faz('oculto.limpa', { onde: 'oficina' })).status === 400, 'cômodo inválido')
  m = (await faz('oculto.limpa', { onde: 'quarto' })).json.sangue
  assert(m.fresco && m.limpo.join() === 'quarto', 'falta a sala')
  await faz('oculto.limpa', { onde: 'sala' })
  m = (await A.get('/api/casa/mapa')).json.sangue
  assert(!m.fresco && m.mao, 'limpo, menos o espelho')
  // sair no meio não encerra: Casa e Catedral sabem onde a pessoa parou, e outra travessia não toma o lugar dela
  await livra()
  await faz('oculto.entra', { idem: 'travessia-5' })
  const casa = async () => (await A.get('/api/casa/mapa')).json.sangue.travessia
  assert((await casa()).ponto === null, 'só a passagem aberta ainda não prende ninguém')
  assert((await faz('oculto.ponto', { idem: 'travessia-5', ponto: '3~T|2|0' })).status === 200, 'guarda o ponto')
  await faz('oculto.ponto', { idem: 'travessia-5', ponto: '2~T|1|0' })
  assert((await casa()).ponto === '3~T|2|0', 'pedido atrasado não volta a cena')
  assert((await faz('oculto.ponto', { idem: 'travessia-5', ponto: '<x>' })).status === 400, 'ponto inválido')
  assert((await faz('oculto.ponto', { idem: 'outra-chave', ponto: '9~T|1|0' })).status === 409, 'ponto de outra travessia')
  const aberta = (await faz('oculto.entra', { idem: 'travessia-6' })).json.oculto.travessia
  assert(aberta.chave === 'travessia-5' && aberta.ponto === '3~T|2|0', JSON.stringify(aberta))
  assert((await A.get('/api/catedral')).json.oculto.travessia.chave === 'travessia-5', 'a Catedral também sabe')
  assert((await faz('oculto.fim', { idem: 'travessia-5', como: 'fuga' })).status === 200 && (await casa()) === null, 'acabou: nada em aberto')
  // com poucas horas, sobra uma
  await poe(5)
  await livra()
  await faz('oculto.entra', { idem: 'travessia-3' })
  await faz('oculto.fim', { idem: 'travessia-3', como: 'morte' })
  assert((await A.get('/api/casa/mapa')).json.sangue.fresco, 'suja de novo')
  const sobra = (await relogio()) - Date.now()
  assert(sobra > 58 * 60_000 && sobra < 62 * 60_000, `sobrou ${sobra}`)
  // com menos de uma hora, nada muda
  await poe(0.5)
  const antes = await relogio()
  await livra()
  await faz('oculto.entra', { idem: 'travessia-4' })
  assert((await faz('oculto.fim', { idem: 'travessia-4', como: 'morte' })).json.perdeu === 0 && (await relogio()) === antes, 'não tira de quem quase não tem')
  // as pegadas somem em três dias; a mão fica
  await q("UPDATE casa_visitas SET detalhe = jsonb_set(detalhe, '{morteEm}', to_jsonb($2::bigint)) WHERE player_id = $1 AND npc = 'caminho-oculto'", [A.id, Date.now() - 3 * 86_400_000 - 1000])
  m = (await A.get('/api/casa/mapa')).json.sangue
  assert(!m.fresco && m.mao, 'só a mão')
  await poe(60)
})

await test('acabaram as conversas: fala curta; entradas inválidas são recusadas', async () => {
  await q('UPDATE casa_vinculos SET vistas = $2 WHERE player_id = $1 AND npc = $3', [A.id, FALAS.herdeiro.possibilidades.map((p) => p.id), 'herdeiro'])
  await q("UPDATE casa_porta SET npc = 'herdeiro', estado = 'espera', conversa = NULL, verificado_em = now() WHERE player_id = $1", [A.id])
  const r = (await A.faz('atender')).json.porta.conversa
  assert(r.fim && FALAS.herdeiro.semDialogo.includes(r.abre[0].t), JSON.stringify(r))
  for (const [ac, x] of [['nada', {}], ['constructor', {}], ['favoritar', { npc: 'constructor' }], ['comprar', { tipo: 'presente', item: 'x', idem: 'abcdef' }], ['comprar', { tipo: 'presente', item: 'maca-vermelha' }]]) assert((await A.faz(ac, x)).status === 400, `${ac} ${JSON.stringify(x)}`)
})

await q("UPDATE devo_config SET value = $1::jsonb WHERE key = 'visitantes.regras'", [JSON.stringify(antes ?? { natal: false })])
console.log(`\nVisitantes: ${passed} ok, ${failures.length} falha(s)${failures.length ? `: ${failures.join(' · ')}` : ''}`)
await db.end()
process.exit(failures.length ? 1 : 0)
