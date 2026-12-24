import { getCurrentPlayer } from '@/app/actions/player'
import { normalizeCargo, seesAllSystems } from '@/lib/devo/cargos'
import { V3_CSS, V3_FONTES, V3_JS } from '@/lib/devo/v3-quadro'

export const dynamic = 'force-dynamic'

/**
 * O documento do Sistema v3 (o quadro dentro de components/v3/v3-app.tsx). Os arquivos são os do protótipo aprovado,
 * em public/v3; este HTML só os junta, na ordem do protótipo. Fica atrás do login e do cargo como a página /v3.
 */
/** O tema entra antes de pintar, para não piscar; `?foto` congela as animações no fim (só para capturas). */
const TEMA = `try{if(new URLSearchParams(location.search).has('foto'))document.documentElement.classList.add('foto');const t=localStorage.getItem('devo-sis-tema');document.documentElement.dataset.tema=t==='claro'||t==='escuro'?t:matchMedia('(prefers-color-scheme: light)').matches?'claro':'escuro'}catch(e){}`

const HTML = `<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>DEVO · Sistema</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${V3_FONTES.replace(/&/g, '&amp;')}">
${V3_CSS.map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
<script>${TEMA}</script>
</head>
<body>
${V3_JS.map((f) => `<script src="${f}"></script>`).join('\n')}
<script>SIS.montar()</script>
</body>
</html>`

export async function GET() {
  const player = await getCurrentPlayer()
  if (!player || !seesAllSystems(normalizeCargo(player.role))) return new Response('Não encontrado.', { status: 404 })
  return new Response(HTML, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'SAMEORIGIN' } })
}
