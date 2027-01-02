import { getCurrentPlayer } from '@/app/actions/player'
import { imagemBio } from '@/lib/devo/perfil-server'

export const dynamic = 'force-dynamic'

/** GET /api/perfil/imagem?id=<imagem> → a imagem da Bio de alguém, para quem está no jogo. O id muda com a imagem. */
export async function GET(req: Request) {
  if (!(await getCurrentPlayer())) return new Response(null, { status: 401 })
  try {
    const dados = await imagemBio(new URL(req.url).searchParams.get('id'))
    if (!dados) return new Response(null, { status: 404 })
    // uma hora: imagem tirada pela Mesa não fica guardada nos aparelhos
    return new Response(new Uint8Array(dados), { headers: { 'Content-Type': dados[0] === 0x89 ? 'image/png' : 'image/webp', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline', 'Cache-Control': 'private, max-age=3600' } })
  } catch (err) {
    console.error('[perfil/imagem]', err)
    return new Response(null, { status: 500 })
  }
}
