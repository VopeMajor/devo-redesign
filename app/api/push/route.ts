import { and, eq, sql } from 'drizzle-orm'
import { getCurrentPlayer } from '@/app/actions/player'
import { db } from '@/lib/db'
import { pushSubscriptions } from '@/lib/db/schema'
import { getVapidKeys } from '@/lib/push'

/** Só os serviços de aviso dos navegadores: o servidor manda pedidos a estes endereços. */
const SERVICOS = /^(fcm\.googleapis\.com|android\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/
const servico = (u: string) => {
  try {
    const x = new URL(u)
    return x.protocol === 'https:' && !x.port && !x.username && SERVICOS.test(x.hostname)
  } catch {
    return false
  }
}
/** Aparelhos por jogador: passando disso, sai o mais antigo. */
const APARELHOS = 10

export async function GET() {
  const { publicKey } = await getVapidKeys()
  return Response.json({ publicKey })
}

type SubscriptionBody = { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }

export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false }, { status: 401 })

  const body = (await req.json().catch(() => null)) as SubscriptionBody | null
  const endpoint = body?.endpoint
  const p256dh = body?.keys?.p256dh
  const auth = body?.keys?.auth
  if (typeof endpoint !== 'string' || endpoint.length > 1000 || !servico(endpoint)) {
    return Response.json({ ok: false }, { status: 400 })
  }
  if (typeof p256dh !== 'string' || typeof auth !== 'string' || p256dh.length > 200 || auth.length > 100) {
    return Response.json({ ok: false }, { status: 400 })
  }

  await db
    .insert(pushSubscriptions)
    .values({ endpoint, playerId: player.id, p256dh, auth })
    .onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: { playerId: player.id, p256dh, auth } })
  await db.execute(sql`DELETE FROM push_subscriptions WHERE player_id = ${player.id} AND endpoint <> ${endpoint} AND endpoint NOT IN
    (SELECT endpoint FROM push_subscriptions WHERE player_id = ${player.id} ORDER BY created_at DESC LIMIT ${APARELHOS})`)

  return Response.json({ ok: true })
}

export async function DELETE(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false }, { status: 401 })
  const body = (await req.json().catch(() => null)) as SubscriptionBody | null
  if (typeof body?.endpoint !== 'string') return Response.json({ ok: false }, { status: 400 })
  await db.delete(pushSubscriptions).where(and(eq(pushSubscriptions.endpoint, body.endpoint), eq(pushSubscriptions.playerId, player.id)))
  return Response.json({ ok: true })
}
