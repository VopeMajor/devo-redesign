import { RecordError } from '@/lib/devo/errors'
import { contaDaSessao, foraDoJogo, lerAdvertencia } from '@/lib/devo/moderacao-server'

export const dynamic = 'force-dynamic'

/**
 * A situação da própria conta (moderação), também para quem está fora do jogo.
 * GET  /api/conta → { sessao, fora } · POST { action: 'lida', id } → a advertência foi lida.
 */
export async function GET() {
  const conta = await contaDaSessao()
  return Response.json({ sessao: !!conta, fora: foraDoJogo(conta) }, { headers: { 'cache-control': 'no-store' } })
}

export async function POST(req: Request) {
  const conta = await contaDaSessao()
  if (!conta) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null
  try {
    if (b?.action !== 'lida') return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
    await lerAdvertencia(conta.player.id, b.id)
    return Response.json({ ok: true })
  } catch (err) {
    if (err instanceof RecordError) return Response.json({ ok: false, error: err.message }, { status: err.status })
    console.error('[conta]', err)
    return Response.json({ ok: false, error: 'Não deu para guardar. Tente de novo.' }, { status: 500 })
  }
}
