import { getCurrentPlayer } from '@/app/actions/player'
import { RecordError } from '@/lib/devo/errors'
import { ativarPremio, concluirApresentacao, escolherBalde, getPoco, girarManivela, iniciarManivela, inspecionarBalde, lancarMoeda, lancarVarias, itemNaSecao, mesaPremios, removerPremio, salvarPesos, salvarPremio } from '@/lib/devo/poco-server'

export const dynamic = 'force-dynamic'

/**
 * Poço dos Milagres (contrato: docs/redesign/FUNDACAO.md §10). Tudo decidido no servidor; o cliente só mostra.
 * GET  /api/poco → PocoPayload ({ liberado: false, motivo } quando trancado)
 * POST /api/poco { action }:
 *   'apresentacao.concluir'          → { ok, recebeu, saldo }   (Dracma do encapuzado, uma vez só)
 *   'balde.escolher' { balde }       → { ok, balde }
 *   'moeda.lancar' { moeda | gratis } → { ok, aberto }          (consome a moeda / o giro grátis do dia)
 *   'manivela.iniciar' { lento? }    → { ok, params }           (parâmetros do ponteiro, derivados do segredo)
 *   'manivela.girar' { toques, giro? }      → { ok, acertos, maxAcertos } (servidor conta os acertos e sorteia)
 *   'balde.inspecionar'              → { ok, resultado }         (revela o prêmio e o segredo do sorteio)
 * Mesa do Owner (prêmios do pool; só quem pode 'config.editar'; tudo vai para admin_log):
 *   GET  /api/poco?view=premios          → PocoMesaPremios
 *   'premio.salvar' { premio }        → { ok, id }                 (cria ou edita; validado no servidor; premio.rev = o que a tela viu, premio.novo + id = cria uma vez só)
 *   'premio.ativar' { id, ativo }     → { ok, id, ativo }
 *   'premio.remover' { id }           → { ok, id }                 (tira do pool de vez)
 *   'pesos.salvar' { moeda, pesos }   → { ok, moeda, pesos }       (seções de uma moeda; 0 = fora)
 *   'secao.item' { key, noPoco }      → { ok, key, noPoco }        (item dentro de cápsula/essência/estético)
 */

/** Prêmio novo: o número do pedido vira o id, então repetir não cria dois. */
const comNumero = (premio: Record<string, unknown>, idem: unknown) => (premio.novo === true && !premio.id && idem ? { ...premio, id: idem } : premio)

function fail(err: unknown) {
  if (err instanceof RecordError) return Response.json({ ok: false, error: err.message, ...(err.code ? { code: err.code } : {}) }, { status: err.status })
  console.error('[poco]', err)
  return Response.json({ ok: false, error: 'O poço não respondeu. Tente de novo.' }, { status: 500 })
}

export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  try {
    if (new URL(req.url).searchParams.get('view') === 'premios') return Response.json(await mesaPremios(player.id))
    return Response.json(await getPoco(player.id))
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
      case 'apresentacao.concluir':
        return Response.json({ ok: true, ...(await concluirApresentacao(player.id)) })
      case 'balde.escolher':
        return Response.json({ ok: true, ...(await escolherBalde(player.id, body.balde)) })
      case 'moeda.lancar':
        return Response.json({ ok: true, aberto: await lancarMoeda(player.id, { moeda: body.moeda, gratis: body.gratis }) })
      case 'moeda.varias':
        return Response.json({ ok: true, ...(await lancarVarias(player.id, { moeda: body.moeda, vezes: body.vezes })) })
      case 'manivela.iniciar':
        return Response.json({ ok: true, params: await iniciarManivela(player.id, { lento: body.lento }) })
      case 'manivela.girar':
        return Response.json({ ok: true, ...(await girarManivela(player.id, { toques: body.toques, giro: body.giro })) })
      case 'balde.inspecionar':
        return Response.json({ ok: true, resultado: await inspecionarBalde(player.id) })
      case 'premio.salvar':
        return Response.json({ ok: true, ...(await salvarPremio(player.id, comNumero((body.premio ?? {}) as Record<string, unknown>, body.idem))) })
      case 'premio.ativar':
        return Response.json({ ok: true, ...(await ativarPremio(player.id, body.id, body.ativo)) })
      case 'premio.remover':
        return Response.json({ ok: true, ...(await removerPremio(player.id, body.id, body.rev)) })
      case 'pesos.salvar':
        return Response.json({ ok: true, ...(await salvarPesos(player.id, body.moeda, body.pesos, body.rev)) })
      case 'secao.item':
        return Response.json({ ok: true, ...(await itemNaSecao(player.id, body.key, body.noPoco)) })
      default:
        return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
    }
  } catch (err) {
    return fail(err)
  }
}
