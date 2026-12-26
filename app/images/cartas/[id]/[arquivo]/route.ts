import { getCurrentPlayer } from '@/app/actions/player'
import { fotoDaCarta } from '@/lib/devo/cartas-criadas-server'

export const dynamic = 'force-dynamic'

/**
 * A arte de uma carta criada na Mesa, no mesmo endereço das cartas do código (/images/cartas/<id>/arte-<largura>.webp): nenhuma tela
 * precisa saber a diferença. As do código são arquivos de verdade e nem chegam aqui. A foto pode mudar, então o aparelho pergunta de novo a cada 5 min.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string; arquivo: string }> }) {
  const { id, arquivo } = await params
  if (!/^arte-\d{3,4}\.webp$/.test(arquivo)) return new Response(null, { status: 404 })
  const player = await getCurrentPlayer()
  if (!player) return new Response(null, { status: 401 })
  try {
    const mini = arquivo === 'arte-256.webp'
    const f = await fotoDaCarta(player.id, id, mini)
    if (!f) return new Response(null, { status: 404 })
    const marca = `"${f.foto}${mini ? '-256' : ''}"`
    const cabecalhos = { ETag: marca, 'Cache-Control': 'private, max-age=300, stale-while-revalidate=86400' }
    if (req.headers.get('if-none-match')?.includes(marca)) return new Response(null, { status: 304, headers: cabecalhos })
    const dados = await f.dados()
    if (!dados) return new Response(null, { status: 404 })
    return new Response(new Uint8Array(dados), { headers: { ...cabecalhos, 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline' } })
  } catch (err) {
    console.error('[cartas/foto]', err)
    return new Response(null, { status: 500 })
  }
}
