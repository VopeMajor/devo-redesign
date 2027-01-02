import { getCurrentPlayer } from '@/app/actions/player'
import { caosPrimeiraVisita, fimPrimeiraVisita, fragmentoEscondido, getCatedral, orar, ritual } from '@/lib/devo/catedral-server'
import { getRetorno, passoRetorno } from '@/lib/devo/cerise-server'
import { RecordError } from '@/lib/devo/errors'
import { entraOculto, fimOculto, limpaOculto, livroOculto, pontoOculto } from '@/lib/devo/oculto-server'

export const dynamic = 'force-dynamic'

/**
 * Catedral de Damasco (DEVO v2), destino do "Sair de casa".
 * GET  /api/catedral → CatedralPayload ({ liberado: false, motivo } sem a Casa)
 * POST /api/catedral { action }:
 *   'visita.fim' { fim: 'altar'|'casa', escolhas? } → { descoberta, caos, oferendas }
 *   'visita.caos' → { caos } (o Karma da escolha "este lugar era especial", na hora em que a cena mostra)
 *   'fragmento' → { novo } (o Grande Fragmento Arcano atrás da coluna: um por jogador)
 *   'ritual' { oferenda, idem, forca? } → { oferenda, resultado, restam } (forca: só a equipe, para testar)
 *   'orar' { prece: 'saude'|'estab'|'rel', idem, forca? } → { prece, atendida, ganho, viraMs, timeDeltaMs } (uma por dia de Brasília)
 *   'oculto.entra' { idem } · 'oculto.ponto' { idem, ponto } · 'oculto.fim' { idem, como: 'morte'|'fuga' } → { como, perdeu, timeDeltaMs } · 'oculto.limpa' { onde: 'quarto'|'sala' } · 'oculto.livro'
 *   'retorno' { passo: 'avisado'|'leu'|'marco'|'fim', marco? } → { retorno } (O Retorno à Catedral)
 * GET  /api/catedral?retorno → { retorno } (só isso: o aviso de que a Catedral reabriu)
 */

function fail(err: unknown) {
  if (err instanceof RecordError) return Response.json({ ok: false, error: err.message }, { status: err.status })
  console.error('[catedral]', err)
  const code = (err as { code?: string } | null)?.code
  if (code === '42703' || code === '42P01' || code === '42883') {
    return Response.json({ ok: false, error: 'O jogo está recebendo uma atualização. Tente de novo daqui a pouco.', code: 'banco_desatualizado' }, { status: 503 })
  }
  return Response.json({ ok: false, error: 'A Catedral não respondeu. Tente de novo.' }, { status: 500 })
}

export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  try {
    if (new URL(req.url).searchParams.has('retorno')) return Response.json({ retorno: await getRetorno(player.id) })
    return Response.json(await getCatedral(player.id))
  } catch (err) {
    return fail(err)
  }
}

export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>
  try {
    switch (body.action) {
      case 'visita.fim':
        return Response.json({ ok: true, ...(await fimPrimeiraVisita(player.id, body)) })
      case 'visita.caos':
        return Response.json({ ok: true, ...(await caosPrimeiraVisita(player.id)) })
      case 'fragmento':
        return Response.json({ ok: true, ...(await fragmentoEscondido(player.id)) })
      case 'ritual':
        return Response.json({ ok: true, ...(await ritual(player.id, body)) })
      case 'orar':
        return Response.json({ ok: true, ...(await orar(player.id, body)) })
      case 'oculto.entra':
        return Response.json({ ok: true, ...(await entraOculto(player.id, body)) })
      case 'oculto.ponto':
        return Response.json({ ok: true, ...(await pontoOculto(player.id, body)) })
      case 'oculto.fim':
        return Response.json({ ok: true, ...(await fimOculto(player.id, body)) })
      case 'oculto.limpa':
        return Response.json({ ok: true, ...(await limpaOculto(player.id, body)) })
      case 'oculto.livro':
        return Response.json({ ok: true, ...(await livroOculto(player.id)) })
      case 'retorno':
        return Response.json({ ok: true, ...(await passoRetorno(player.id, body)) })
      default:
        return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
    }
  } catch (err) {
    return fail(err)
  }
}
