import 'server-only'
import { createHash } from 'node:crypto'
import { pool } from '@/lib/db'
import { RecordError } from './errors'
import { type Queryable, run } from './fundacao-db'

/**
 * Duas pessoas na mesma regra: a Mesa manda de volta a marca (`rev`) do que estava na tela. Se alguém gravou nesse
 * meio-tempo, a marca não bate e o pedido volta com `code: 'mudou'`, sem gravar nada. `parte` = só um pedaço do valor
 * (o texto de um Arcano), para quem mexe em outro pedaço não esbarrar.
 */
const marca = (valor: string | null, provisorio: boolean | null) => createHash('sha1').update(`${valor ?? ''}|${provisorio ?? ''}`).digest('hex').slice(0, 12)

export const mudou = (texto = 'Outra pessoa mudou isto enquanto a sua tela estava aberta.') => new RecordError(texto, 409, 'mudou')

type Linha = { key: string; value: string | null; provisional: boolean | null }

/** Marcas de várias configurações; a que ainda não existe no banco tem a marca do vazio. */
export async function revsDe(keys: string[], q: Queryable = pool): Promise<Record<string, string>> {
  const rows = await run<Linha>(q, 'SELECT key, value::text AS value, provisional FROM devo_config WHERE key = ANY($1)', [keys]).catch(() => [] as Linha[])
  return Object.fromEntries(keys.map((k) => { const r = rows.find((x) => x.key === k); return [k, marca(r?.value ?? null, r?.provisional ?? null)] }))
}

/** Marcas de cada pedaço de uma configuração em objeto. */
export async function revsDasPartes(key: string, partes: readonly string[], q: Queryable = pool): Promise<Record<string, string>> {
  const rows = await run<{ k: string; v: string }>(q, 'SELECT e.key AS k, e.value::text AS v FROM devo_config d, jsonb_each(d.value) e WHERE d.key = $1', [key]).catch(() => [])
  return Object.fromEntries(partes.map((p) => [p, marca(rows.find((r) => r.k === p)?.v ?? null, null)]))
}

/** Dentro da transação que vai gravar: trava a configuração e recusa se a marca não bate. Sem `rev` (painel antigo), segue. */
export async function confereRev(c: Queryable, key: string, rev: unknown, parte?: string) {
  await run(c, 'SELECT pg_advisory_xact_lock(hashtext($1))', [`devo_config:${key}`])
  if (typeof rev !== 'string' || !rev) return
  const agora = parte ? (await revsDasPartes(key, [parte], c))[parte] : (await revsDe([key], c))[key]
  if (agora !== rev) throw mudou()
}
