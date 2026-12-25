import { getCurrentPlayer } from '@/app/actions/player'
import { apagarReceita, lerCasaInteira, lerRegistro, salvarAjuste, salvarAnuncio, salvarCiclo, salvarReceita, tirarAnuncio } from '@/lib/devo/casa-inteira-server'
import { RecordError } from '@/lib/devo/errors'

export const dynamic = 'force-dynamic'

/**
 * Casa inteira, na Mesa da equipe (só o Owner: 'config.editar').
 * GET  /api/casa-inteira                    → { hoje, ajustes, ciclo, receitas, anuncios, quadro } (cada item com a sua `rev`)
 * GET  ?view=registro&assunto=rec|car|…     → { assunto, linhas } (80 ações mais recentes, em palavras)
 * POST { action }:
 *   'ajuste.salvar' { k, v, prov, rev } · 'ciclo.salvar' { premios, rev }
 *   'receita.salvar' { id, novo?, rev?, materiais, resultado, minutos, espera, ativa } · 'receita.apagar' { id, rev }
 *   'anuncio.salvar' { id, novo?, rev?, titulo, texto, app, ate, pos? } · 'anuncio.tirar' { id, rev }
 * 409 com code 'mudou': outra pessoa gravou antes; nada foi alterado.
 */

function fail(err: unknown) {
  if (err instanceof RecordError) return Response.json({ ok: false, error: err.message, ...(err.code ? { code: err.code } : {}) }, { status: err.status })
  console.error('[casa-inteira]', err)
  const code = (err as { code?: string } | null)?.code
  if (code === '42703' || code === '42P01' || code === '42883') return Response.json({ ok: false, error: 'O banco de dados está desatualizado. Rode scripts/devo-banco-novo.sql.', code: 'banco_desatualizado' }, { status: 503 })
  return Response.json({ ok: false, error: 'A Mesa não respondeu. Tente de novo.' }, { status: 500 })
}

export async function GET(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const p = new URL(req.url).searchParams
  try {
    return Response.json(p.get('view') === 'registro' ? await lerRegistro(player.id, p.get('assunto') || null) : await lerCasaInteira(player.id))
  } catch (err) {
    return fail(err)
  }
}

export async function POST(req: Request) {
  const player = await getCurrentPlayer()
  if (!player) return Response.json({ ok: false, error: 'Sessão ausente.' }, { status: 401 })
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>
  // item novo: o número do pedido vira o id, então repetir não cria dois
  if (b.novo === true && !b.id) b.id = b.idem
  const faz: Record<string, () => Promise<object>> = {
    'ajuste.salvar': () => salvarAjuste(player.id, b),
    'ciclo.salvar': () => salvarCiclo(player.id, b),
    'receita.salvar': () => salvarReceita(player.id, b),
    'receita.apagar': () => apagarReceita(player.id, b.id, b.rev),
    'anuncio.salvar': () => salvarAnuncio(player.id, b),
    'anuncio.tirar': () => tirarAnuncio(player.id, b.id, b.rev),
  }
  const f = Object.hasOwn(faz, String(b.action)) ? faz[String(b.action)] : null
  if (!f) return Response.json({ ok: false, error: 'Ação desconhecida.' }, { status: 400 })
  try {
    return Response.json({ ok: true, ...(await f()) })
  } catch (err) {
    return fail(err)
  }
}
