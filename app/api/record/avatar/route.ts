import { getCurrentPlayer } from '@/app/actions/player'
import { getAvatar, getAvatarParaEquipe } from '@/lib/devo/record-server'

export const dynamic = 'force-dynamic'

/** A própria foto; `?de=<jogador>` só para a equipe (rostos na Mesa). */
export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return new Response(null, { status: 401 })
  const de = new URL(req.url).searchParams.get('de')
  const img = await (de ? getAvatarParaEquipe(player.id, de) : getAvatar(player.id)).catch(() => null)
  if (!img) return new Response(null, { status: 404 })
  return new Response(new Uint8Array(img.body), {
    headers: { 'Content-Type': img.type, 'Cache-Control': 'private, max-age=31536000, immutable' },
  })
}
