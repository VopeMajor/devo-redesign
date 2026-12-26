import { getCurrentPlayer } from '@/app/actions/player'
import { fotoDoAnuncio } from '@/lib/devo/anuncios-server'

export const dynamic = 'force-dynamic'

/** GET /api/anuncios/foto?id=<conteúdo> → a foto de um anúncio do Início, para quem está no jogo. O id muda com a foto. */
export async function GET(req: Request) {
  if (!(await getCurrentPlayer())) return new Response(null, { status: 401 })
  try {
    const dados = await fotoDoAnuncio(new URL(req.url).searchParams.get('id'))
    if (!dados) return new Response(null, { status: 404 })
    return new Response(new Uint8Array(dados), {
      headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline', 'Cache-Control': 'private, max-age=31536000, immutable' },
    })
  } catch (err) {
    console.error('[anuncios/foto]', err)
    return new Response(null, { status: 500 })
  }
}
