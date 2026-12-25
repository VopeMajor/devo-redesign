import { getCurrentPlayer } from '@/app/actions/player'
import { comprar, escolherLado, getConflito, resgatarMarco } from '@/lib/devo/conflito-server'
import { RecordError } from '@/lib/devo/errors'
import { apagarTemporada, listarTemporadas, salvarTemporada } from '@/lib/devo/temporada-server'

export const dynamic = 'force-dynamic'

/**
 * Evento de Conflito. Tudo decidido no servidor; o placar só sai no sábado ou no fim da temporada.
 * GET  /api/conflito            → o lado, o Karma, os Marcos e a loja de quem pede
 * GET  /api/conflito?view=mesa  → temporadas (só o Owner)
 * POST /api/conflito { action }:
 *   'lado' { lado, de?, pen? } · 'comprar' { item, idem } · 'resgatar' { marco }
 *   Owner: 'temporada.salvar' { id?, rev?, inicio, fim } · 'temporada.apagar' { id, rev }
 */
function fail(err: unknown) {
  if (err instanceof RecordError) return Response.json({ ok: false, error: err.message, ...(err.code ? { code: err.code } : {}) }, { status: err.status })
  const code = (err as { code?: string } | null)?.code
  if (code === '42703' || code === '42P01' || code === '42883')
    return Response.json({ ok: false, error: 'O banco de dados está desatualizado. Peça ao dono para rodar scripts/devo-banco-novo.sql.', code: 'banco_desatualizado' }, { status: 503 })
  console.error('[conflito]', err)
  return Response.json({ ok: false, error: 'O Conflito não respondeu. Tente de novo.' }, { status: 500 })
}

export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  try {
    if (new URL(req.url).searchParams.get('view') === 'mesa') return Response.json(await listarTemporadas(player.id))
    return Response.json(await getConflito(player.id))
  } catch (err) {
    return fail(err)
  }
}

export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>
  const ok = (v: object) => Response.json({ ok: true, ...v })
  try {
    switch (b.action) {
      case 'lado':
        return ok(await escolherLado(player.id, b))
      case 'comprar':
        return ok(await comprar(player.id, b))
      case 'resgatar':
        return ok(await resgatarMarco(player.id, b))
      case 'temporada.salvar':
        return ok(await salvarTemporada(player.id, b))
      case 'temporada.apagar':
        return ok(await apagarTemporada(player.id, b.id, b.rev))
      default:
        return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
    }
  } catch (err) {
    return fail(err)
  }
}
