import { getCurrentPlayer } from '@/app/actions/player'
import { bannerFoto } from '@/lib/devo/perfil-server'

export const dynamic = 'force-dynamic'

/** GET /api/perfil/banner?id=<imagem> → a imagem do banner de alguém, para quem está no jogo. O id muda com a imagem. */
export async function GET(req: Request) {
  if (!(await getCurrentPlayer())) return new Response(null, { status: 401 })
  try {
    const dados = await bannerFoto(new URL(req.url).searchParams.get('id'))
    if (!dados) return new Response(null, { status: 404 })
    // uma hora: imagem tirada pela Mesa não fica guardada nos aparelhos
    return new Response(new Uint8Array(dados), { headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline', 'Cache-Control': 'private, max-age=3600' } })
  } catch (err) {
    console.error('[perfil/banner]', err)
    return new Response(null, { status: 500 })
  }
}
