import { getCurrentPlayer } from '@/app/actions/player'
import { RecordError } from '@/lib/devo/errors'
import { sacFoto } from '@/lib/devo/sac-server'

export const dynamic = 'force-dynamic'

/** GET /api/sac/foto?m=<mensagem> → a foto anexada, só para quem abriu o pedido e para quem atende. Não muda nunca. */
export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return new Response(null, { status: 401 })
  try {
    const dados = await sacFoto(player.id, new URL(req.url).searchParams.get('m'))
    return new Response(new Uint8Array(dados), {
      headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline', 'Cache-Control': 'private, max-age=31536000, immutable' },
    })
  } catch (err) {
    if (err instanceof RecordError) return new Response(null, { status: err.status })
    console.error('[sac/foto]', err)
    return new Response(null, { status: 500 })
  }
}
