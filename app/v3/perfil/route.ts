import { getCurrentPlayer } from '@/app/actions/player'
import { V3_PERFIL } from '@/lib/devo/v3-quadro'

export const dynamic = 'force-dynamic'

/**
 * O mini perfil, numa página só dela por cima do Sistema: sem `?pid=`, o cartão da própria pessoa e as peças; com ele, o cartão de
 * outra pessoa. Quem abre é public/v3/base.js (SIS.perfil): com `?guarda` a página fica pronta e escondida, à espera do toque, e quem
 * abre entrega por fora o que já se sabe (foto, nome, aba e a resposta adiantada). Por isso ela não muda com a pessoa nem com a aba.
 */
const pagina = (tema: string, pid: boolean) => `<!doctype html>
<html lang="pt-BR" data-tema="${tema}" class="${tema}${pid ? ' alheio' : ''}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>DEVO · Perfil</title>
<script>if(parent===window)location.replace('/')</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${V3_PERFIL.fontes.replace(/&/g, '&amp;')}" media="print" onload="this.media='all'">
${V3_PERFIL.css.map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
</head>
<body>
${pid ? '' : '<div class="fundo"><div class="chao"><i></i></div></div>'}
<main class="pf" id="pf" aria-label="Perfil"></main>
${V3_PERFIL.js.map((f) => `<script src="${f}"></script>`).join('\n')}
</body>
</html>`

export async function GET(req: Request) {
  if (!(await getCurrentPlayer())) return new Response('Não encontrado.', { status: 404 })
  const q = new URL(req.url).searchParams
  return new Response(pagina(q.get('tema') === 'escuro' ? 'escuro' : 'claro', q.has('pid')), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'SAMEORIGIN' } })
}
