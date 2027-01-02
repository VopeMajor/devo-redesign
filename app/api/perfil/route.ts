import { getCurrentPlayer } from '@/app/actions/player'
import { RecordError } from '@/lib/devo/errors'
import { concederBanner, enviarBanner, enviarImagemBio, getPerfil, limparCartao, salvarCartao, visuaisDe } from '@/lib/devo/perfil-server'

export const dynamic = 'force-dynamic'

/**
 * O mini perfil.
 * GET  /api/perfil            → MeuPerfil;  ?pid= → PerfilPublico;  ?visuais=<id,id…> → { visuais }
 * POST { action: 'salvar', muda } → { ok, cartao };  'banner.enviar' { imagem: data URL JPEG } → { ok, cartao, bannerFoto }
 *      'bio.imagem' { imagem: data URL PNG ou WebP, ou null para tirar } → { ok, bioFoto }
 * POST (Owner, Anfitrião) 'banner.conceder' { playerId, on };  'limpar' { playerId, oQue: ('foto' | 'imagem' | 'recado' | 'pronomes' | 'sobre')[] }
 */
function fail(err: unknown) {
  if (err instanceof RecordError) return Response.json({ ok: false, error: err.message }, { status: err.status })
  const code = (err as { code?: string } | null)?.code
  if (code === '42703' || code === '42P01' || code === '42883') return Response.json({ ok: false, error: 'O mini perfil ainda não abriu. Falta uma atualização do banco de dados.', code: 'banco_desatualizado' }, { status: 503 })
  console.error('[perfil]', err)
  return Response.json({ ok: false, error: 'O perfil não respondeu. Tente de novo.' }, { status: 500 })
}

export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const q = new URL(req.url).searchParams
  try {
    const v = q.get('visuais')
    if (v !== null) return Response.json({ visuais: await visuaisDe(v.split(',')) })
    return Response.json(await getPerfil(player.id, q.get('pid') || player.id))
  } catch (err) {
    return fail(err)
  }
}

export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>
  try {
    switch (b.action) {
      case 'salvar':
        return Response.json({ ok: true, cartao: await salvarCartao(player.id, b.muda) })
      case 'banner.enviar':
        return Response.json({ ok: true, ...(await enviarBanner(player.id, b.imagem)) })
      case 'bio.imagem':
        return Response.json({ ok: true, ...(await enviarImagemBio(player.id, b.imagem ?? null)) })
      case 'banner.conceder':
        await concederBanner(player.id, b.playerId, b.on === true)
        break
      case 'limpar':
        await limparCartao(player.id, b.playerId, b.oQue)
        break
      default:
        return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
    }
    return Response.json({ ok: true })
  } catch (err) {
    return fail(err)
  }
}
