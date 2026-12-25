import 'server-only'
import { createHash } from 'node:crypto'
import type { PoolClient } from 'pg'
import { RecordError } from './errors'
import { run } from './fundacao-db'

/**
 * Cria uma vez só: o mesmo número de pedido (`idem`), da mesma pessoa, devolve o id que já existe em vez de criar outro.
 * `corpo` é o que foi pedido: se o mesmo número voltar com outro conteúdo, o primeiro já valeu e este é recusado (409),
 * para ninguém achar que o segundo entrou. Dentro da transação de quem chama; dois envios ao mesmo tempo esperam um pelo outro na chave da tabela.
 * Sem número, ou com o banco ainda sem a tabela (scripts/mesa-migration.sql), cria como antes.
 */
export async function umaVez(c: PoolClient, atorId: string, idem: unknown, corpo: unknown, cria: () => Promise<string>): Promise<string> {
  if (typeof idem !== 'string' || !/^[A-Za-z0-9_-]{6,64}$/.test(idem)) return cria()
  const conteudo = createHash('md5').update(JSON.stringify(corpo, (k, v) => (k === 'idem' ? undefined : v))).digest('hex')
  const [t] = await run<{ tem: boolean }>(c, "SELECT to_regclass('mesa_pedidos') IS NOT NULL AS tem")
  if (!t.tem) return cria()
  const [novo] = await run(c, 'INSERT INTO mesa_pedidos (ator_id, idem, conteudo) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING idem', [atorId, idem, conteudo])
  if (!novo) {
    const [ja] = await run<{ criou: string; conteudo: string | null }>(c, 'SELECT criou, conteudo FROM mesa_pedidos WHERE ator_id = $1 AND idem = $2', [atorId, idem])
    if (ja.conteudo && ja.conteudo !== conteudo) throw new RecordError('O pedido anterior já entrou, como estava antes da mudança. Para enviar este também, confirme de novo.', 409)
    return ja.criou
  }
  const id = await cria()
  await run(c, 'UPDATE mesa_pedidos SET criou = $3 WHERE ator_id = $1 AND idem = $2', [atorId, idem, id])
  return id
}

/** Quem aprova ou recusa diz qual versão viu: se a proposta mudou nesse meio-tempo, não vale. */
export function mesmaVersao(vista: unknown, atual: number, o: string) {
  if (typeof vista === 'number' && vista !== atual) throw new RecordError(`${o} mudou agora há pouco. Confira de novo antes de decidir.`, 409)
}
