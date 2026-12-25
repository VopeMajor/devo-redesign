import { getCurrentPlayer } from '@/app/actions/player'
import { RecordError } from '@/lib/devo/errors'
import { getRanking } from '@/lib/devo/ranking-server'

export const dynamic = 'force-dynamic'

/** Ranking da Temporada: as cinco categorias, até 50 nomes em cada, e a posição de quem pede. */
export async function GET() {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  try {
    return Response.json(await getRanking(player.id))
  } catch (err) {
    if (err instanceof RecordError) return Response.json({ ok: false, error: err.message }, { status: err.status })
    const code = (err as { code?: string } | null)?.code
    if (code === '42703' || code === '42P01' || code === '42883')
      return Response.json({ ok: false, error: 'O banco de dados está desatualizado. Peça ao dono para rodar scripts/devo-banco-novo.sql.', code: 'banco_desatualizado' }, { status: 503 })
    console.error('[ranking]', err)
    return Response.json({ ok: false, error: 'O Ranking não respondeu. Tente de novo.' }, { status: 500 })
  }
}
