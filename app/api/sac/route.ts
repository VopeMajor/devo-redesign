import { getCurrentPlayer } from '@/app/actions/player'
import { RecordError } from '@/lib/devo/errors'
import { sacAbrir, sacConversa, sacEncerrar, sacEscrever, sacLido, sacMesa, sacMesaConversa, sacMeus, sacResponder } from '@/lib/devo/sac-server'

export const dynamic = 'force-dynamic'

/**
 * Atendimento (SAC).
 * GET  /api/sac                    → { chamados } da própria pessoa;  ?id= → { chamado, falas }
 * GET  /api/sac?view=mesa          → { chamados } de todos (Owner, Anfitrião);  &id= → { id, falas }
 * `foto` (opcional em abrir e escrever) = data URL JPEG; a conversa diz `foto: true` e a imagem vem de /api/sac/foto?m=
 * POST { action: 'abrir', tipo, assunto, texto, idem } → { ok, id }; 'escrever' { id, texto, idem }; 'lido' { id, ate }
 * POST (equipe) 'responder' { id, texto, idem }; 'encerrar' { id }; 'reabrir' { id }
 */
function fail(err: unknown) {
  if (err instanceof RecordError) return Response.json({ ok: false, error: err.message }, { status: err.status })
  console.error('[sac]', err)
  const code = (err as { code?: string } | null)?.code
  if (code === '42703' || code === '42P01' || code === '42883') return Response.json({ ok: false, error: 'O atendimento ainda não abriu. Falta uma atualização do banco de dados.', code: 'banco_desatualizado' }, { status: 503 })
  return Response.json({ ok: false, error: 'O atendimento não respondeu. Tente de novo.' }, { status: 500 })
}

export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const p = new URL(req.url).searchParams
  const id = p.get('id')
  try {
    if (p.get('view') === 'mesa') return Response.json(id ? await sacMesaConversa(player.id, id) : await sacMesa(player.id))
    return Response.json(id ? await sacConversa(player.id, id) : await sacMeus(player.id))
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
      case 'abrir':
        return Response.json({ ok: true, id: await sacAbrir(player.id, b) })
      case 'escrever':
        await sacEscrever(player.id, b.id, b.texto, b.idem, b.foto)
        break
      case 'lido':
        await sacLido(player.id, b.id, b.ate)
        break
      case 'responder':
        await sacResponder(player.id, b.id, b.texto, b.idem)
        break
      case 'encerrar':
      case 'reabrir':
        await sacEncerrar(player.id, b.id, b.action === 'encerrar')
        break
      default:
        return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
    }
    return Response.json({ ok: true })
  } catch (err) {
    return fail(err)
  }
}
