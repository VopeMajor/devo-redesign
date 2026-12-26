import { getCurrentPlayer } from '@/app/actions/player'
import { RecordError } from '@/lib/devo/errors'
import { atender, comprar, decorar, encerrar, favoritar, getVisitantes, presentear, responder } from '@/lib/devo/visitantes-server'

export const dynamic = 'force-dynamic'

/**
 * Visitantes da Casa. Tudo decidido no servidor (lib/devo/visitantes-server.ts).
 * GET  /api/visitantes → porta, conversa, vínculos, presentes e decorações ({ liberado: false } enquanto está fechado)
 * POST { action }: 'atender' · 'responder' { n, opcao } · 'encerrar' · 'presentear' { presente, idem } ·
 *   'comprar' { tipo: 'presente'|'decoracao', item, idem } · 'decorar' { decoracao, posta } · 'favoritar' { npc }
 */
function fail(err: unknown) {
  if (err instanceof RecordError) return Response.json({ ok: false, error: err.message }, { status: err.status })
  console.error('[visitantes]', err)
  const code = (err as { code?: string } | null)?.code
  if (code === '42703' || code === '42P01' || code === '42883') {
    return Response.json({ ok: false, error: 'O jogo está recebendo uma atualização. Tente de novo daqui a pouco.', code: 'banco_desatualizado' }, { status: 503 })
  }
  return Response.json({ ok: false, error: 'A casa não respondeu. Tente de novo.' }, { status: 500 })
}

const ACOES: Record<string, (id: string, b: Record<string, unknown>) => Promise<object>> = { atender, responder, encerrar, presentear, comprar, decorar, favoritar }

export async function GET() {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  try {
    return Response.json(await getVisitantes(player.id))
  } catch (err) {
    return fail(err)
  }
}

export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>
  const faz = typeof body.action === 'string' && Object.hasOwn(ACOES, body.action) ? ACOES[body.action] : null
  if (!faz) return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
  try {
    return Response.json({ ok: true, ...(await faz(player.id, body)) })
  } catch (err) {
    return fail(err)
  }
}
