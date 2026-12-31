import { scriptDosApresentados, scriptDoTema, temaDaConta } from '@/lib/devo/tema-server'
import { getCurrentPlayer } from '@/app/actions/player'
import { podeVerV3 } from '@/lib/devo/v3-acesso'
import { isStaff, normalizeCargo } from '@/lib/devo/cargos'
import { soDaEquipe, V3_FOLHAS, V3_FONTES, V3_JS } from '@/lib/devo/v3-quadro'

export const dynamic = 'force-dynamic'

/**
 * O documento do Sistema v3 (o quadro dentro de components/v3/v3-app.tsx). Os arquivos são os do protótipo aprovado,
 * em public/v3; este HTML só os junta, na ordem do protótipo. Fica atrás do login e do cargo como a página /v3.
 * As folhas com data-tela só valem nas telas listadas (mapa em lib/devo/v3-quadro.ts); todas são baixadas aqui, valendo, e
 * public/v3/base.js desliga as que não são da tela da vez antes da primeira pintura: se ele falhar, fica como era, tudo ligado.
 */

const HTML = (tema: string, equipe: boolean) => `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>DEVO · Sistema</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${V3_FONTES.replace(/&/g, '&amp;')}">
${V3_FOLHAS.filter((f) => equipe || !soDaEquipe(f.href)).map((f) => `<link rel="stylesheet" href="${f.href}"${f.telas ? ` data-tela="${f.telas}"` : ''}>`).join('\n')}
<script>window.DEVO_V='${process.env.V3_PAGINA ?? ''}';${tema}</script>
</head>
<body>
${V3_JS.filter((f) => equipe || !soDaEquipe(f)).map((f) => `<script src="${f}"></script>`).join('\n')}
<script>SIS.montar()</script>
</body>
</html>`

export async function GET() {
  const player = await getCurrentPlayer()
  if (!player || !podeVerV3(player.role)) return new Response('Não encontrado.', { status: 404 })
  const [daConta, apresentados] = await Promise.all([temaDaConta(player.id), scriptDosApresentados(player.id)])
  const tema = scriptDoTema(player.id, daConta) + apresentados
  return new Response(HTML(tema, isStaff(normalizeCargo(player.role))), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'SAMEORIGIN' } })
}
