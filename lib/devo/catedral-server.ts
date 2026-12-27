import 'server-only'
import { randomInt, randomUUID } from 'node:crypto'
import { pool } from '@/lib/db'
import { drainTime } from './arcade/server'
import { seesAllSystems } from './cargos'
import {
  type CatedralPayload,
  itemDaOferenda,
  OFERENDAS,
  OFERENDAS_INICIAIS,
  type OferendaId,
  PRECE_CHANCE,
  PRECE_DRACMAS,
  PRECE_MINUTOS,
  PRECE_NPCS,
  type PreceDia,
  type PreceFeita,
  type PreceGanho,
  type PreceId,
  PRECES,
  type RitualResultado,
} from './catedral'
import { RecordError } from './errors'
import { type Queryable, run, txAs } from './fundacao-db'
import { consumeItem, creditMinutes, grantItem } from './inventario-server'
import { requireActor } from './permissoes-server'
import { adjustKarma, hasUnlock } from './progresso-server'
import { ITEM_GRANDE_FRAGMENTO } from './virtudes'

/**
 * Catedral de Damasco (DEVO v2) — servidor. Destino do "Sair de casa": quem tem a Casa chega até ela.
 * A primeira visita (o diálogo da Ordem) termina com a Catedral descoberta (casa_visitas, npc 'catedral'); a escolha
 * "Senti que este lugar era especial" dá +100 Karma de Caos (o jogo tem um Karma só: caos é negativo), uma vez.
 * As oferendas são itens do inventário; o sorteio do ritual é feito aqui, com as probabilidades do Rup. A prece também: uma
 * por dia de Brasília (catedral_preces), atendida em 40% das vezes.
 */

const MOTIVO_TRANCADO = 'Vença o Deadly Vote do tutorial e siga na carona até a sua casa.'
const OFERENDA_IDS = OFERENDAS.map((o) => o.id)
const ehOferenda = (v: unknown): v is OferendaId => typeof v === 'string' && (OFERENDA_IDS as string[]).includes(v)

async function temCasa(playerId: string) {
  if (!(await hasUnlock(playerId, 'galo_casa'))) throw new RecordError(MOTIVO_TRANCADO, 403)
}

async function descoberta(playerId: string, q: Queryable = pool) {
  const [v] = await run<{ resultado: string }>(q, "SELECT resultado FROM casa_visitas WHERE player_id = $1 AND npc = 'catedral'", [playerId])
  return v?.resultado === 'atendeu'
}

async function oferendas(playerId: string, q: Queryable = pool): Promise<Record<OferendaId, number>> {
  const rows = await run<{ item_key: string; quantity: string }>(q, "SELECT item_key, quantity FROM player_items WHERE player_id = $1 AND item_key LIKE 'oferenda:%'", [playerId])
  const r = Object.fromEntries(OFERENDA_IDS.map((id) => [id, 0])) as Record<OferendaId, number>
  for (const x of rows) {
    const id = x.item_key.slice('oferenda:'.length)
    if (ehOferenda(id)) r[id] = Number(x.quantity)
  }
  return r
}

const CHAVE_FRAGMENTO = 'catedral:fragmento-escondido:'
const idemFragmento = (playerId: string) => CHAVE_FRAGMENTO + playerId
/** Algum jogador já o achou? Owner, Anfitrião e contas de teste olham sem tirá-lo dos jogadores. */
const alguemPegou = async (q: Queryable = pool) =>
  (
    await run(
      q,
      `SELECT 1 FROM players p JOIN item_ledger l ON l.idem_key = $1 || p.id::text
       WHERE NOT p.is_test AND p.role NOT IN ('owner', 'anfitriao', 'admin') LIMIT 1`,
      [CHAVE_FRAGMENTO],
    )
  ).length > 0
const jaPegou = async (playerId: string, q: Queryable = pool) => (await run(q, 'SELECT 1 FROM item_ledger WHERE idem_key = $1', [idemFragmento(playerId)])).length > 0

/** O Grande Fragmento Arcano escondido atrás da coluna (Rup, 27/12/2026). Regra do dono: há um só, e fica com o primeiro que o achar. */
export async function fragmentoEscondido(playerId: string) {
  await temCasa(playerId)
  return txAs(playerId, async (c) => {
    await run(c, 'SELECT 1 FROM players WHERE id = $1 FOR UPDATE', [playerId])
    if (!(await descoberta(playerId, c))) throw new RecordError('A Catedral ainda não foi descoberta.', 403)
    if (await jaPegou(playerId, c)) return { novo: false }
    await run(c, "SELECT pg_advisory_xact_lock(hashtext('catedral:fragmento'))")
    if (await alguemPegou(c)) return { novo: false, levado: true }
    await grantItem({ playerId, item: ITEM_GRANDE_FRAGMENTO, quantidade: 1, motivo: 'catedral', ref: 'atras-da-coluna', idem: idemFragmento(playerId) }, c)
    return { novo: true }
  })
}

export async function getCatedral(playerId: string): Promise<CatedralPayload> {
  if (!(await hasUnlock(playerId, 'galo_casa'))) return { liberado: false, motivo: MOTIVO_TRANCADO }
  const [ator, foi, inv, prece, [r], [k], pegou, levado] = await Promise.all([
    requireActor(playerId),
    descoberta(playerId),
    oferendas(playerId),
    preceDoDia(playerId).catch((e) => {
      if ((e as { code?: string } | null)?.code === '42P01') return null // o dono ainda não rodou o banco: o resto da Catedral segue
      throw e
    }),
    run<{ oferenda: OferendaId; resultado: string; idem_key: string }>(pool, 'SELECT oferenda, resultado, idem_key FROM catedral_rituais WHERE player_id = $1 ORDER BY em DESC, id DESC LIMIT 1', [playerId]),
    run<{ n: number }>(pool, 'SELECT 1 AS n FROM karma_log WHERE idem_key = $1', [`catedral:caos:${playerId}`]),
    jaPegou(playerId),
    alguemPegou(),
  ])
  return {
    liberado: true,
    eu: playerId.slice(0, 8),
    descoberta: foi,
    caos: !!k,
    oferendas: inv,
    fragmento: foi && !pegou && !levado,
    equipe: seesAllSystems(ator.cargo),
    prece,
    ritual: r ? { oferenda: r.oferenda, resultado: r.resultado, chave: r.idem_key.slice(r.idem_key.lastIndexOf(':') + 1) } : null,
  }
}

const karmaDeCaos = (playerId: string, c: Queryable) => adjustKarma({ playerId, delta: -100, motivo: 'catedral', ref: 'primeira-visita:e3', idem: `catedral:caos:${playerId}` }, c)

/** "Senti que este lugar era especial": o Karma de Caos entra quando a cena mostra o cartão. Uma vez por jogador, na 1ª visita. */
export async function caosPrimeiraVisita(playerId: string) {
  await temCasa(playerId)
  if (await descoberta(playerId)) return { caos: false }
  await txAs(playerId, (c) => karmaDeCaos(playerId, c))
  return { caos: true }
}

/**
 * Fim da primeira visita. `fim`: 'altar' (foi até o fim: a Catedral fica descoberta) · 'casa' (deixou para outro dia).
 * `escolhas`: os nós do diálogo, para o Karma de Caos. Tudo uma vez só (idem por jogador).
 */
export async function fimPrimeiraVisita(playerId: string, input: { fim?: unknown; escolhas?: unknown }) {
  const fim = input.fim === 'altar' || input.fim === 'casa' ? input.fim : null
  if (!fim) throw new RecordError('Visita inválida.')
  const escolhas = Array.isArray(input.escolhas) ? input.escolhas.filter((e): e is string => typeof e === 'string' && /^[a-z0-9]{1,12}$/.test(e)).slice(0, 30) : []
  await temCasa(playerId)
  return txAs(playerId, async (c) => {
    const [ja] = await run<{ resultado: string }>(c, "SELECT resultado FROM casa_visitas WHERE player_id = $1 AND npc = 'catedral' FOR UPDATE", [playerId])
    if (ja?.resultado === 'atendeu') return { descoberta: true, caos: false, oferendas: await oferendas(playerId, c) }
    const resultado = fim === 'altar' ? 'atendeu' : 'ignorou'
    await run(
      c,
      `INSERT INTO casa_visitas (player_id, npc, resultado, detalhe) VALUES ($1, 'catedral', $2, $3::jsonb)
       ON CONFLICT (player_id, npc) DO UPDATE SET resultado = EXCLUDED.resultado, detalhe = EXCLUDED.detalhe,
         vezes = casa_visitas.vezes + 1, ultima_em = now()`,
      [playerId, resultado, JSON.stringify(escolhas.length ? { escolhas } : {})],
    )
    let caos = false
    if (fim === 'altar') {
      if (escolhas.includes('e3')) {
        await karmaDeCaos(playerId, c)
        caos = true
      }
      for (const [id, n] of Object.entries(OFERENDAS_INICIAIS) as [OferendaId, number][]) {
        await grantItem({ playerId, item: itemDaOferenda(id), quantidade: n, motivo: 'catedral', ref: 'primeira-visita', idem: `catedral:oferendas-iniciais:${id}:${playerId}` }, c)
      }
    }
    return { descoberta: fim === 'altar', caos, oferendas: await oferendas(playerId, c) }
  })
}

const idemDe = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9_-]{6,64}$/.test(v) ? v : randomUUID())

/** Queima uma oferenda no altar e sorteia o resultado. A equipe pode forçar o resultado (índice) para testar. */
export async function ritual(playerId: string, input: { oferenda?: unknown; idem?: unknown; forca?: unknown }): Promise<RitualResultado> {
  if (!ehOferenda(input.oferenda)) throw new RecordError('Oferenda inválida.')
  const of = OFERENDAS.find((o) => o.id === input.oferenda)!
  await temCasa(playerId)
  const idem = `catedral:ritual:${playerId}:${idemDe(input.idem)}`
  return txAs(playerId, async (c) => {
    if (!(await descoberta(playerId, c))) throw new RecordError('Você ainda não conhece o caminho até o altar.', 403)
    const [ja] = await run<{ resultado: string }>(c, 'SELECT resultado FROM catedral_rituais WHERE idem_key = $1', [idem])
    if (ja) return { oferenda: of.id, resultado: ja.resultado, restam: (await oferendas(playerId, c))[of.id] }
    const restam = await consumeItem({ playerId, item: itemDaOferenda(of.id), quantidade: 1, motivo: 'catedral', ref: 'ritual', idem }, c)
    let forcado = false
    let resultado = 'Nada'
    const f = Number(input.forca)
    if (Number.isInteger(f) && f >= 0 && f < of.resultados.length && seesAllSystems((await requireActor(playerId, c)).cargo)) {
      resultado = of.resultados[f][0]
      forcado = true
    } else {
      let x = randomInt(100)
      for (const [nome, p] of of.resultados) {
        if (x < p) {
          resultado = nome
          break
        }
        x -= p
      }
    }
    await run(c, 'INSERT INTO catedral_rituais (player_id, oferenda, resultado, forcado, idem_key) VALUES ($1, $2, $3, $4, $5)', [playerId, of.id, resultado, forcado, idem])
    return { oferenda: of.id, resultado, restam }
  })
}

/* ---------- a prece ---------- */

const HOJE = "(now() AT TIME ZONE 'America/Sao_Paulo')::date"
type LinhaPrece = { prece: PreceId; atendida: boolean; ganho: PreceGanho }
const feita = (r: LinhaPrece): PreceFeita => ({ prece: r.prece, atendida: r.atendida, ganho: r.ganho })

async function preceDoDia(playerId: string): Promise<PreceDia> {
  const [r] = await run<LinhaPrece & { vira: string }>(
    pool,
    `SELECT p.prece, p.atendida, p.ganho,
            extract(epoch FROM ((${HOJE} + 1)::timestamp AT TIME ZONE 'America/Sao_Paulo') - now()) * 1000 AS vira
     FROM (SELECT 1) u LEFT JOIN catedral_preces p ON p.player_id = $1 AND p.dia = ${HOJE}`,
    [playerId],
  )
  return { hoje: r.prece ? feita(r) : null, viraMs: Math.max(0, Math.ceil(Number(r.vira))) }
}

/**
 * Os três NPCs mais próximos. O jogo ainda não mede vínculo: vale de quem o jogador mais recebeu Essências até hoje (fora as
 * das próprias preces); no empate, a ordem de PRECE_NPCS.
 */
async function maisProximos(playerId: string, q: Queryable) {
  const chaves = PRECE_NPCS.map((n) => `essencia:${n}`)
  const rows = await run<{ item_key: string; n: string }>(
    q,
    "SELECT item_key, sum(delta) AS n FROM item_ledger WHERE player_id = $1 AND item_key = ANY($2) AND delta > 0 AND reason <> 'catedral' GROUP BY item_key",
    [playerId, chaves],
  )
  const n = new Map(rows.map((r) => [r.item_key, Number(r.n)]))
  return [...chaves].sort((a, b) => (n.get(b) ?? 0) - (n.get(a) ?? 0)).slice(0, 3)
}

/** Ora no altar: uma vez por dia de Brasília. A equipe pode forçar (`forca` 1 = atendida, 0 = sem resposta) para testar. */
export async function orar(playerId: string, input: { prece?: unknown; idem?: unknown; forca?: unknown }): Promise<PreceFeita & { viraMs: number; timeDeltaMs: number }> {
  const prece = PRECES.find((p) => p === input.prece)
  if (!prece) throw new RecordError('Prece inválida.')
  await temCasa(playerId)
  const idem = `catedral:prece:${playerId}:${idemDe(input.idem)}`
  const { r, repetida } = await txAs(playerId, async (c) => {
    if (!(await descoberta(playerId, c))) throw new RecordError('Você ainda não conhece o caminho até o altar.', 403)
    const f = input.forca === 0 || input.forca === 1 ? input.forca : null
    const forcado = f !== null && seesAllSystems((await requireActor(playerId, c)).cargo)
    const atendida = forcado ? f === 1 : randomInt(100) < PRECE_CHANCE
    // a linha do dia nasce antes do prêmio: dois pedidos ao mesmo tempo nunca rendem duas vezes
    const [nova] = await run<{ id: string }>(
      c,
      `INSERT INTO catedral_preces (player_id, dia, prece, atendida, forcado, idem_key) VALUES ($1, ${HOJE}, $2, $3, $4, $5)
       ON CONFLICT DO NOTHING RETURNING id`,
      [playerId, prece, atendida, forcado, idem],
    )
    if (!nova) {
      const [ja] = await run<LinhaPrece>(c, 'SELECT prece, atendida, ganho FROM catedral_preces WHERE idem_key = $1', [idem])
      if (!ja) throw new RecordError('Você já orou hoje.', 409)
      return { r: feita(ja), repetida: true }
    }
    const ganho: PreceGanho = {}
    if (atendida && prece === 'saude') {
      await creditMinutes(playerId, PRECE_MINUTOS, c)
      ganho.minutos = PRECE_MINUTOS
    } else if (atendida) {
      const item = prece === 'estab' ? 'dracma_comum' : (await maisProximos(playerId, c))[randomInt(3)]
      const quantidade = prece === 'estab' ? PRECE_DRACMAS : 1
      await grantItem({ playerId, item, quantidade, motivo: 'catedral', ref: `prece:${prece}`, idem }, c)
      const [d] = await run<{ name: string }>(c, 'SELECT name FROM item_defs WHERE key = $1', [item])
      Object.assign(ganho, { item, nome: d?.name ?? item, quantidade })
    }
    if (atendida) await run(c, 'UPDATE catedral_preces SET ganho = $2::jsonb WHERE id = $1', [nova.id, JSON.stringify(ganho)])
    return { r: { prece, atendida, ganho }, repetida: false }
  })
  // o pedido só se repete quando a resposta se perdeu no caminho: o relógio da tela ainda não somou esta hora
  const veio = r.ganho.minutos ? await drainTime(playerId) : 0
  const timeDeltaMs = repetida && r.ganho.minutos ? Math.max(veio, r.ganho.minutos * 60_000) : veio
  return { ...r, viraMs: (await preceDoDia(playerId)).viraMs, timeDeltaMs }
}
