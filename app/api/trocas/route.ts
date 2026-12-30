import { getCurrentPlayer } from '@/app/actions/player'
import { RecordError } from '@/lib/devo/errors'
import { uidsNoSalao } from '@/lib/devo/salao-server'
import { fechaTroca } from '@/lib/devo/save-server'

/**
 * Sala de Trocas — cartas que não podem ir à mesa: as entregues ao Salão das Máscaras (Bandeja ou Mercado).
 * O cliente bloqueia esses uids na mão; o /api/save já os descarta do inventário.
 */
export async function GET() {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, presas: [] }, { status: 401 })
  const presas = await uidsNoSalao(player.id)
  return Response.json({ ok: true, presas: [...presas] }, { headers: { 'cache-control': 'no-store' } })
}

/** Os dois aceitaram: { uid: a carta que a pessoa pôs na mesa, dele: a que estava virada do outro lado } → { ok, carta }. */
export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const body = ((await req.json().catch(() => null)) ?? {}) as { uid?: unknown; dele?: unknown }
  try {
    return Response.json({ ok: true, carta: await fechaTroca(player.id, body) })
  } catch (err) {
    if (err instanceof RecordError) return Response.json({ ok: false, error: err.message }, { status: err.status })
    console.error('[trocas]', err)
    return Response.json({ ok: false, error: 'A mesa não respondeu.' }, { status: 500 })
  }
}
