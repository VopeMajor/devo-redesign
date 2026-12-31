import 'server-only'
import { pool } from '@/lib/db'
import { RecordError } from './errors'
import { type Queryable, run, semTabela, txAs, UUID_RE } from './fundacao-db'
import { anotaTempo } from './temporada-server'
import type { CardDelivery, InventoryItem, ItemKind, ItemRarity } from './progresso'

/**
 * Inventário genérico (item_defs + player_items + item_ledger). As regras de saldo vivem no banco
 * (devo_item_grant / devo_item_consume): transacionais, idempotentes por `idem` e nunca negativas.
 * Passe o cliente de uma transação (`txAs`) para combinar com outras mudanças atomicamente.
 */
export type ItemOp = {
  playerId: string
  /** Chave do catálogo: 'dracma_comum', 'essencia:galo', 'chave:<torre>', 'capsula:<id>', 'cosmetico:<id>'… */
  item: string
  quantidade: number
  /** Motivo curto: 'poco', 'torre', 'recompensa', 'dialogo', 'cota_inicial', 'convite_gerado'… */
  motivo: string
  ref?: string | null
  atorId?: string | null
  /** Mesma chave = mesma operação (não repete). Ex.: `poco:giro:<id>`, `torre:<torre>:andar:3:<player>`. */
  idem?: string | null
}

function args(op: ItemOp) {
  if (!UUID_RE.test(op.playerId)) throw new RecordError('Jogador inválido.')
  const qty = Math.floor(Number(op.quantidade))
  if (!Number.isFinite(qty) || qty <= 0) throw new RecordError('Quantidade inválida.')
  return [op.playerId, op.item, qty, op.motivo.slice(0, 60), op.ref ?? null, op.atorId ?? null, op.idem ?? null]
}

/** Concede itens. Devolve o saldo final. Item único (cosmético, cápsula) fica com quantidade 1. */
export async function grantItem(op: ItemOp, q: Queryable = pool): Promise<number> {
  const [r] = await run<{ v: string }>(q, 'SELECT devo_item_grant($1, $2, $3, $4, $5, $6, $7) AS v', args(op))
  return Number(r.v)
}

/** Consome itens. Sem saldo → RecordError 409 "Saldo insuficiente." e nada muda. Devolve o saldo final. */
export async function consumeItem(op: ItemOp, q: Queryable = pool): Promise<number> {
  const [r] = await run<{ v: string }>(q, 'SELECT devo_item_consume($1, $2, $3, $4, $5, $6, $7) AS v', args(op))
  return Number(r.v)
}

export async function itemBalance(playerId: string, item: string, q: Queryable = pool): Promise<number> {
  const [r] = await run<{ quantity: string }>(q, 'SELECT quantity FROM player_items WHERE player_id = $1 AND item_key = $2', [playerId, item])
  return Number(r?.quantity ?? 0)
}

/** Inventário do jogador (só itens com quantidade > 0), opcionalmente filtrado por tipo. */
export async function readInventory(playerId: string, kinds?: ItemKind[], q: Queryable = pool): Promise<InventoryItem[]> {
  const rows = await run<{
    key: string
    kind: ItemKind
    name: string
    description: string | null
    rarity: ItemRarity
    quantity: string
    source: string | null
    first_at: Date
    meta: Record<string, unknown>
  }>(
    q,
    `SELECT d.key, d.kind, d.name, d.description, d.rarity, i.quantity, i.source, i.first_at, d.meta
       FROM player_items i JOIN item_defs d ON d.key = i.item_key
      WHERE i.player_id = $1 AND i.quantity > 0 AND ($2::text[] IS NULL OR d.kind = ANY($2))
      ORDER BY d.kind, d.rarity, d.name`,
    [playerId, kinds?.length ? kinds : null],
  )
  return rows.map((r) => ({
    key: r.key,
    kind: r.kind,
    name: r.name,
    description: r.description,
    rarity: r.rarity,
    quantity: Number(r.quantity),
    source: r.source,
    firstAt: r.first_at.getTime(),
    meta: r.meta ?? {},
  }))
}

/** Catálogo (para Poço, Torres, Cosméticos, painel do Owner). */
export async function listItemDefs(kind?: ItemKind, q: Queryable = pool) {
  return run<{ key: string; kind: ItemKind; name: string; description: string | null; rarity: ItemRarity; stackable: boolean; meta: Record<string, unknown>; active: boolean }>(
    q,
    'SELECT key, kind, name, description, rarity, stackable, meta, active FROM item_defs WHERE ($1::text IS NULL OR kind = $1) ORDER BY kind, key',
    [kind ?? null],
  )
}

/** Cria ou atualiza um item do catálogo (chame só depois de `requireCan(ator, 'catalogo.editar')`). */
export async function upsertItemDef(
  def: { key: string; kind: ItemKind; name: string; description?: string | null; rarity?: ItemRarity; stackable?: boolean; meta?: Record<string, unknown>; active?: boolean },
  q: Queryable = pool,
) {
  await run(
    q,
    `INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta, active)
     VALUES ($1, $2, $3, $4, coalesce($5, 'comum'), coalesce($6, true), coalesce($7::jsonb, '{}'::jsonb), coalesce($8, true))
     ON CONFLICT (key) DO UPDATE SET kind = EXCLUDED.kind, name = EXCLUDED.name, description = EXCLUDED.description,
       rarity = EXCLUDED.rarity, stackable = EXCLUDED.stackable, meta = EXCLUDED.meta, active = EXCLUDED.active`,
    [def.key, def.kind, def.name, def.description ?? null, def.rarity ?? null, def.stackable ?? null, def.meta ? JSON.stringify(def.meta) : null, def.active ?? null],
  )
}

/* Cartas: vivem no save do cliente. O servidor deposita aqui; o cliente resgata e põe no próprio inventário. */

export async function deliverCard(
  input: { playerId: string; cardId: string; origem: string; ref?: string | null; idem?: string | null },
  q: Queryable = pool,
): Promise<boolean> {
  const rows = await run(
    q,
    `INSERT INTO card_deliveries (player_id, card_id, origin, ref, idem_key) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (idem_key) DO NOTHING RETURNING id`,
    [input.playerId, input.cardId.slice(0, 80), input.origem.slice(0, 120), input.ref ?? null, input.idem ?? null],
  )
  return rows.length > 0
}

/** A raridade de uma carta feita na Mesa, lida do banco (as originais nunca são Únicas nem Promocionais). */
async function raridadeCriada(cardId: string, q: Queryable) {
  if (!cardId.startsWith('criada-')) return null
  const [r] = await run<{ nome: string; raridade: string }>(q, 'SELECT nome, raridade FROM cartas_criadas WHERE id = $1', [cardId])
  return r ?? null
}

/** Quantas entregas desta carta valem (as desfeitas não contam). */
export const entregasDaCarta = async (cardId: string, q: Queryable) =>
  Number((await run<{ n: string }>(q, "SELECT count(*) AS n FROM card_deliveries d WHERE card_id = $1 AND to_jsonb(d)->>'revoked_at' IS NULL", [cardId]))[0]?.n ?? 0)

/**
 * De uma carta Única existe só uma: por que ela não pode ser entregue agora (null = pode). Vale para cópias novas; troca, Salão e
 * Corporação só mudam a carta de mão. A trava é a mesma de quem edita a carta: duas entregas ao mesmo tempo não passam.
 */
export async function impedeUnica(cardId: string, quantidade: number, q: Queryable): Promise<string | null> {
  if (!cardId.startsWith('criada-')) return null
  await run(q, 'SELECT pg_advisory_xact_lock(hashtext($1))', [`carta:${cardId}`])
  const c = await raridadeCriada(cardId, q)
  if (c?.raridade !== 'unica') return null
  if (quantidade > 1) return `"${c.nome}" é uma carta Única: só existe uma.`
  return (await entregasDaCarta(cardId, q)) ? `"${c.nome}" é uma carta Única e já foi entregue.` : null
}

/** Única e Promocional só chegam pela equipe: nem o Poço nem as receitas podem dar. */
export async function recusaSoDaEquipe(cardId: string, q: Queryable) {
  const c = await raridadeCriada(cardId, q)
  if (c?.raridade === 'unica' || c?.raridade === 'promocional') throw new RecordError(`"${c.nome}" é ${c.raridade === 'unica' ? 'Única' : 'Promocional'}: só a equipe entrega, em Recompensas.`)
}

export async function pendingCardCount(playerId: string, q: Queryable = pool) {
  const [r] = await run<{ n: string }>(q, "SELECT count(*) AS n FROM card_deliveries d WHERE player_id = $1 AND claimed_at IS NULL AND to_jsonb(d)->>'revoked_at' IS NULL", [playerId])
  return Number(r?.n ?? 0)
}

/** Marca as entregas pendentes como resgatadas e as devolve (o cliente adiciona ao save). Atômico. */
export async function claimCards(playerId: string): Promise<CardDelivery[]> {
  const rows = await txAs(null, async (c) => {
    // sem save ainda (cadastro no meio), a entrega espera
    if (!(await run(c, 'SELECT 1 FROM player_saves WHERE player_id = $1 FOR UPDATE', [playerId])).length) return []
    const novas = await run<{ id: string; card_id: string; origin: string; created_at: Date }>(
      c,
      `UPDATE card_deliveries SET claimed_at = now()
        WHERE id IN (SELECT id FROM card_deliveries d WHERE player_id = $1 AND claimed_at IS NULL AND to_jsonb(d)->>'revoked_at' IS NULL ORDER BY created_at LIMIT 50 FOR UPDATE SKIP LOCKED)
        RETURNING id, card_id, origin, created_at`,
      [playerId],
    )
    if (novas.length) {
      // o servidor é quem guarda as cartas: entram no save na mesma hora, e o aparelho só acompanha
      const cartas = novas.map((r) => ({ uid: `dlv-${r.id}`, cardId: r.card_id, origin: r.origin, acquiredAt: r.created_at.getTime() }))
      await run(c, "UPDATE player_saves SET data = jsonb_set(data, '{inventory}', $2::jsonb || coalesce(data->'inventory', '[]'::jsonb)), updated_at = now() WHERE player_id = $1", [playerId, JSON.stringify(cartas)])
    }
    return novas
  })
  return rows.map((r) => ({ id: r.id, cardId: r.card_id, origin: r.origin, createdAt: r.created_at.getTime() }))
}

/** Cartas de recompensas desfeitas: o save não aceita de volta (o uid no save é `dlv-<entrega>`). Banco antigo: nenhuma. */
export async function uidsRevogados(playerId: string, q: Queryable = pool): Promise<Set<string>> {
  const rows = await run<{ id: string }>(q, 'SELECT id FROM card_deliveries WHERE player_id = $1 AND revoked_at IS NOT NULL', [playerId]).catch(semTabela)
  return new Set(rows.map((r) => `dlv-${r.id}`))
}

/** O Tempo da pessoa está parado porque a conta está fora do jogo (devolvido na volta). Banco sem a tabela ou a coluna: ninguém está. */
export async function pulsoParado(playerId: string, q: Queryable = pool) {
  const [t] = await run<{ tem: boolean }>(q, "SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'conta_medidas' AND column_name = 'tempo_em') AS tem")
  if (!t.tem) return false
  // vale também a medida que já acabou e cujo Tempo ainda não voltou: a volta soma sozinha o que correu
  return (await run(q, "SELECT 1 FROM conta_medidas WHERE player_id = $1 AND tipo <> 'adv' AND tempo_em IS NULL LIMIT 1", [playerId])).length > 0
}

/**
 * Pulso zerado há horas: o crédito somaria a um fim que já passou e sumiria. Repõe o atraso, para o que vem a seguir contar
 * de agora. Devolve se estava zerado. Todo crédito passa por aqui (`creditMinutes`, `creditTime`); não é ganho para o Ranking.
 */
export async function religaPulso(playerId: string, q: Queryable) {
  if (await pulsoParado(playerId, q)) return false
  await run(q, 'INSERT INTO arcade_profiles (player_id) VALUES ($1) ON CONFLICT DO NOTHING', [playerId])
  const [a] = await run<{ pend: string }>(q, 'SELECT time_pending_ms AS pend FROM arcade_profiles WHERE player_id = $1 FOR UPDATE', [playerId])
  const [s] = await run<{ fim: string | null }>(q, "SELECT data->>'timerEndsAt' AS fim FROM player_saves WHERE player_id = $1", [playerId])
  const atraso = s?.fim ? Date.now() - Number(s.fim) - Number(a?.pend ?? 0) : 0
  if (!(atraso > 0)) return false
  await run(q, 'UPDATE arcade_profiles SET time_pending_ms = time_pending_ms + $2 WHERE player_id = $1', [playerId, Math.round(atraso)])
  return true
}

/**
 * Crédito de Tempo (minutos) pelo mesmo livro-caixa da Sala de Jogos (arcade_profiles.time_pending_ms).
 * `ganho`: quantos desses minutos são ganho de verdade, para o Ranking (devolução = 0; prêmio desfeito = negativo).
 */
export async function creditMinutes(playerId: string, minutes: number, q: Queryable = pool, ganho = Math.max(0, minutes)) {
  const ms = Math.round(minutes * 60_000)
  if (!ms) return
  if (ms > 0) await religaPulso(playerId, q)
  await run(q, 'INSERT INTO arcade_profiles (player_id) VALUES ($1) ON CONFLICT DO NOTHING', [playerId])
  await run(q, 'UPDATE arcade_profiles SET time_pending_ms = time_pending_ms + $2 WHERE player_id = $1', [playerId, ms])
  await anotaTempo(q, playerId, ganho * 60_000)
}
