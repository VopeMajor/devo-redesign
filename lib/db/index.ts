import { getCloudflareContext } from '@opennextjs/cloudflare'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

/**
 * Conexão com o Postgres (Neon) em dois mundos:
 *
 * - Cloudflare Workers (produção via OpenNext): um Worker não pode reaproveitar sockets entre
 *   requisições ("Cannot perform I/O on behalf of a different request"). Por isso cada requisição
 *   ganha o próprio Pool, guardado num WeakMap pela `ctx` da requisição. Dentro dela a conexão é reaproveitada:
 *   abrir uma por consulta (`maxUses: 1`) fazia cada consulta da partida custar quatro apertos de mão com o Neon,
 *   e a Sala pergunta várias vezes por segundo. No fim da requisição o Worker fecha o que ficou aberto. Com o
 *   Hyperdrive (binding `HYPERDRIVE`) as conexões ficam quentes; sem ele, cai para `DATABASE_URL` direto.
 * - Node (`next dev`, `next start` do CI de capturas, qualquer host fora da Cloudflare): um Pool
 *   global comum lendo `DATABASE_URL`, como sempre foi.
 *
 * `pool` e `db` continuam exportados com a mesma cara de antes (better-auth, `pool.query`,
 * `pool.connect()` para transações e drizzle seguem iguais): são fachadas que, a cada acesso,
 * resolvem o Pool certo para o contexto atual.
 */

type Db = NodePgDatabase<typeof schema>
type Conn = { pool: Pool; db: Db }
type DevoEnv = { HYPERDRIVE?: { connectionString: string }; DATABASE_URL?: string }

const perRequest = new WeakMap<object, Conn>()
let nodeConn: Conn | null = null

/** Contexto da Cloudflare da requisição atual, ou `null` fora do Worker (Node, build, dev). */
function cloudflareRequest(): { env: DevoEnv; ctx: object } | null {
  try {
    const { env, ctx } = getCloudflareContext()
    return ctx ? { env: env as DevoEnv, ctx: ctx as object } : null
  } catch {
    return null
  }
}

/** Conexão parada que o banco fechou: sem ouvinte, o erro derrubaria a requisição inteira. */
const aviso = (e: Error) => console.error('[db] conexão parada caiu:', e.message)

function current(): Conn {
  const cf = cloudflareRequest()
  if (cf) {
    let conn = perRequest.get(cf.ctx)
    if (!conn) {
      const connectionString = cf.env.HYPERDRIVE?.connectionString ?? cf.env.DATABASE_URL ?? process.env.DATABASE_URL
      // o Worker aceita 6 conexões por requisição: 5 deixam folga, e quem não responde em 4 s vira erro (e nova tentativa)
      const pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 4000 })
      pool.on('error', aviso)
      conn = { pool, db: drizzle(pool, { schema }) }
      perRequest.set(cf.ctx, conn)
    }
    return conn
  }
  if (!nodeConn) {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL })
    pool.on('error', aviso)
    nodeConn = { pool, db: drizzle(pool, { schema }) }
  }
  return nodeConn
}

/** Pool da requisição atual (Worker) ou o global (Node). */
export function getPool(): Pool {
  return current().pool
}

/** Drizzle da requisição atual (Worker) ou o global (Node). */
export function getDb(): Db {
  return current().db
}

/**
 * Fachada que repassa cada acesso ao objeto real do contexto atual. O alvo herda do protótipo
 * certo para que `instanceof Pool` e `'connect' in pool` (é assim que o better-auth/Kysely
 * reconhece um pool do `pg`) continuem verdadeiros sem abrir conexão ao carregar o módulo.
 */
function facade<T extends object>(proto: object, resolve: () => T): T {
  return new Proxy(Object.create(proto) as T, {
    get(_target, prop) {
      const real = resolve()
      const value = Reflect.get(real, prop, real)
      return typeof value === 'function' ? value.bind(real) : value
    },
    has(target, prop) {
      return prop in target || prop in resolve()
    },
    set(_target, prop, value) {
      return Reflect.set(resolve(), prop, value)
    },
  })
}

/**
 * Leva o trabalho até o fim mesmo que o aparelho de quem pediu caia: sem isto o Worker para no meio, e a transação
 * aberta deixa a linha da sala trancada para o outro jogador.
 */
export function ateOFim<T>(p: Promise<T>): Promise<T> {
  const ctx = cloudflareRequest()?.ctx as { waitUntil?: (p: Promise<unknown>) => void } | undefined
  ctx?.waitUntil?.(p.catch(() => {}))
  return p
}

export const pool: Pool = facade<Pool>(Pool.prototype, getPool)
export const db: Db = facade<Db>(Object.prototype, getDb)
