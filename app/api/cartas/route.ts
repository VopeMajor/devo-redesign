import { getCurrentPlayer } from '@/app/actions/player'
import { apagarCarta, carregaCartas, lerCartasMesa, salvarCarta } from '@/lib/devo/cartas-criadas-server'
import { RecordError } from '@/lib/devo/errors'

export const dynamic = 'force-dynamic'

/**
 * Cartas criadas na Mesa ('carta.criar': Owner e Anfitrião).
 * GET  /api/cartas           → { cartas } (as que estão no jogo, para quem está jogando)
 * GET  /api/cartas?view=mesa → { criadas, colecoes, limites } (com os rascunhos e a `rev` de cada uma)
 * POST { action }: 'carta.salvar' { id, rev | novo + idem, nome, raridade, tipo, …, foto?, publicar? } · 'carta.apagar' { id, rev }
 * 409 com code 'mudou': outra pessoa gravou antes; nada foi alterado.
 */
function fail(err: unknown) {
  if (err instanceof RecordError) return Response.json({ ok: false, error: err.message, ...(err.code ? { code: err.code } : {}) }, { status: err.status })
  console.error('[cartas]', err)
  const code = (err as { code?: string } | null)?.code
  if (code === '42703' || code === '42P01' || code === '42883') return Response.json({ ok: false, error: 'O banco de dados está desatualizado. Rode scripts/devo-banco-novo.sql.', code: 'banco_desatualizado' }, { status: 503 })
  return Response.json({ ok: false, error: 'A Mesa não respondeu. Tente de novo.' }, { status: 500 })
}

export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  try {
    return Response.json(new URL(req.url).searchParams.get('view') === 'mesa' ? await lerCartasMesa(player.id) : { cartas: await carregaCartas(true) })
  } catch (err) {
    return fail(err)
  }
}

export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>
  try {
    if (b.action === 'carta.salvar') return Response.json({ ok: true, ...(await salvarCarta(player.id, b)) })
    if (b.action === 'carta.apagar') return Response.json({ ok: true, ...(await apagarCarta(player.id, b.id, b.rev)) })
    return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
  } catch (err) {
    return fail(err)
  }
}
