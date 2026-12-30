import 'server-only'
import { createHmac } from 'node:crypto'
import type { PoolClient } from 'pg'
import { pool } from '@/lib/db'
import { KIT_INICIAL, ORIGEM_KIT, semKitAntigo, trocaveisPor } from './cards'
import { uidsNaConfeccao } from './casa-server'
import { uidsTransferidos } from './corporacoes-server'
import { RecordError } from './errors'
import { run, txAs } from './fundacao-db'
import { uidsRevogados } from './inventario-server'
import { PULSE_START_MS } from './pulse'
import { uidsNoSalao } from './salao-server'
import type { SaveData } from './save'
import type { OwnedCard } from './types'

/**
 * O que é do servidor dentro do save (dono, 30/12: "valide isso"). O aparelho manda o progresso inteiro, mas o Tempo e as cartas
 * que valem são os que já estão guardados: só mudam pelo que o servidor credita, cobra, entrega ou recolhe. Um pedido forjado
 * não dá horas nem cartas. Quem ainda não chegou ao Sistema (prólogo) recebe no máximo as 72 horas e a Carta Inicial.
 */

/** Marcas que só o servidor escreve (ritos-server.ts). */
const DO_SERVIDOR = ['ritosAte', 'amigo'] as const
type Guardado = Partial<SaveData> & Partial<Record<(typeof DO_SERVIDOR)[number], unknown>>

const ehKit = (c: OwnedCard) => c.origin === ORIGEM_KIT && KIT_INICIAL.includes(c.cardId)
const refTroca = (uid: string) => `troca:${uid}`

/** Uma carta resgatada há pouco que o save guardado ainda não tem (aberto antes desta versão, ou o resgate sem save). */
async function resgatadas(c: PoolClient, playerId: string, novas: OwnedCard[]): Promise<OwnedCard[]> {
  const ids = novas.map((x) => /^dlv-([0-9a-f-]{36})$/.exec(x.uid)?.[1]).filter((x): x is string => !!x).slice(0, 300)
  if (!ids.length) return []
  const rows = await run<{ id: string; card_id: string; origin: string; created_at: Date }>(
    c,
    "SELECT id, card_id, origin, created_at FROM card_deliveries d WHERE player_id = $1 AND id = ANY($2::uuid[]) AND claimed_at > now() - interval '1 day' AND to_jsonb(d)->>'revoked_at' IS NULL",
    [playerId, ids],
  )
  if (!rows.length) return []
  // o que saiu da mão por outra porta não volta
  const saiu = [
    ...(await uidsNoSalao(playerId)),
    ...(await uidsTransferidos(playerId)),
    ...(await uidsNaConfeccao(playerId)),
    ...(await uidsRevogados(playerId, c)),
    ...(await run<{ ref: string }>(c, "SELECT ref FROM card_deliveries WHERE player_id = $1 AND ref LIKE 'troca:%'", [playerId])).map((r) => r.ref.slice(6)),
  ]
  const fora = new Set(saiu)
  return rows.map((r) => ({ uid: `dlv-${r.id}`, cardId: r.card_id, origin: r.origin, acquiredAt: r.created_at.getTime() })).filter((x) => !fora.has(x.uid))
}

export async function gravaSave(playerId: string, data: SaveData) {
  await txAs(null, async (c) => {
    const [linha] = await run<{ data: Guardado | null }>(c, 'SELECT data FROM player_saves WHERE player_id = $1 FOR UPDATE', [playerId])
    const antes = linha?.data ?? {}
    const jogando = antes.welcomed === true
    const fim = Number(antes.timerEndsAt) || 0
    const teto = Date.now() + PULSE_START_MS
    data.timerEndsAt = jogando && fim ? fim : Math.min(data.timerEndsAt || teto, Math.max(fim, teto))
    if (jogando) {
      data.welcomed = true
      data.tradesCompleted = Math.max(0, Math.floor(Number(antes.tradesCompleted) || 0))
    } else data.tradesCompleted = 0

    const tinha = semKitAntigo(Array.isArray(antes.inventory) ? antes.inventory : [])
    const uids = new Set(tinha.map((x) => x.uid))
    const novas = data.inventory.filter((x) => !uids.has(x.uid))
    const kit = !jogando && !tinha.some(ehKit) ? novas.filter(ehKit).slice(0, 1) : []
    // devolver a Carta Inicial à Melissa é escolha do prólogo, feita no aparelho
    const devolveu = data.devolveuCartas === true && antes.devolveuCartas !== true && !data.inventory.some(ehKit)
    data.inventory = [...(await resgatadas(c, playerId, novas)), ...kit, ...(devolveu ? tinha.filter((x) => !ehKit(x)) : tinha)]

    const doServidor = Object.fromEntries(DO_SERVIDOR.flatMap((k) => (antes[k] === undefined ? [] : [[k, antes[k]]])))
    await run(
      c,
      'INSERT INTO player_saves (player_id, data) VALUES ($1, $2::jsonb) ON CONFLICT (player_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()',
      [playerId, JSON.stringify({ ...data, ...doServidor })],
    )
  })
}

/**
 * A carta que o negociante traz para esta carta, hoje. Sai de uma conta com a chave do servidor: o aparelho não escolhe nem
 * sorteia de novo entrando e saindo da sala. Muda a cada dia.
 */
function daMesa(playerId: string, uid: string, cardId: string, dia: number) {
  const podem = trocaveisPor(cardId)
  if (!podem.length) return null
  const n = createHmac('sha256', process.env.BETTER_AUTH_SECRET ?? 'devo').update(`troca:${playerId}:${uid}:${dia}`).digest().readUInt32BE(0)
  return podem[n % podem.length].id
}
const DIA_MS = 86_400_000
const hoje = () => Math.floor(Date.now() / DIA_MS)
/** Só logo depois da virada a carta de ontem ainda pode estar na mesa; fora disso, aceitá-la deixaria escolher entre duas. */
const VIRADA_MS = 15 * 60_000

/** O negociante sentou: a carta que ele põe virada na mesa. */
export async function ofertaDaTroca(playerId: string, uid: string): Promise<string> {
  const [s] = await run<{ id: string | null }>(pool, "SELECT x->>'cardId' AS id FROM player_saves, jsonb_array_elements(data->'inventory') x WHERE player_id = $1 AND x->>'uid' = $2 LIMIT 1", [playerId, uid])
  if (!s?.id) throw new RecordError('Esta carta não está mais com você.', 409)
  const id = daMesa(playerId, uid, s.id, hoje())
  if (!id) throw new RecordError('Não existe outra carta desta raridade para trocar.', 409)
  return id
}

/**
 * Sala de Trocas: fecha a troca. A carta da pessoa sai do save e a da mesa entra, na mesma transação. `dele` é a carta que estava
 * virada na mesa; só vale se foi a que o servidor pôs lá (hoje ou, nos 15 minutos depois da virada do dia, ontem). Repetir o pedido devolve a mesma carta.
 */
export async function fechaTroca(playerId: string, input: { uid?: unknown; dele?: unknown }): Promise<OwnedCard> {
  const uid = typeof input.uid === 'string' ? input.uid.slice(0, 80) : ''
  if (!uid) throw new RecordError('Carta inválida.')
  return txAs(playerId, async (c) => {
    const [s] = await run<{ inv: OwnedCard[] | null }>(c, "SELECT data->'inventory' AS inv FROM player_saves WHERE player_id = $1 FOR UPDATE", [playerId])
    const idem = `troca:${playerId}:${uid}`
    const [ja] = await run<{ id: string; card_id: string; origin: string; created_at: Date }>(c, 'SELECT id, card_id, origin, created_at FROM card_deliveries WHERE idem_key = $1', [idem])
    if (ja) return { uid: `dlv-${ja.id}`, cardId: ja.card_id, origin: ja.origin, acquiredAt: ja.created_at.getTime() }
    const inv = Array.isArray(s?.inv) ? s.inv : []
    const minha = inv.find((x) => x.uid === uid)
    if (!minha) throw new RecordError('Esta carta não está mais com você.', 409)
    const naMesa = [hoje(), ...(Date.now() % DIA_MS < VIRADA_MS ? [hoje() - 1] : [])].map((d) => daMesa(playerId, uid, minha.cardId, d))
    const cardId = naMesa.find((x) => x === input.dele) ?? naMesa[0]
    if (!cardId) throw new RecordError('Não existe outra carta desta raridade para trocar.', 409)
    const [d] = await run<{ id: string; created_at: Date }>(
      c,
      'INSERT INTO card_deliveries (player_id, card_id, origin, ref, idem_key, claimed_at) VALUES ($1, $2, $3, $4, $5, now()) RETURNING id, created_at',
      [playerId, cardId, 'Sala de Trocas', refTroca(uid), idem],
    )
    const nova: OwnedCard = { uid: `dlv-${d.id}`, cardId, origin: 'Sala de Trocas', acquiredAt: d.created_at.getTime() }
    await run(
      c,
      `UPDATE player_saves SET data = data || jsonb_build_object('inventory', $2::jsonb, 'tradesCompleted', coalesce((data->>'tradesCompleted')::int, 0) + 1), updated_at = now() WHERE player_id = $1`,
      [playerId, JSON.stringify([nova, ...inv.filter((x) => x.uid !== uid)])],
    )
    return nova
  })
}
