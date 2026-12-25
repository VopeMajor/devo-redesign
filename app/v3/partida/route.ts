import { getCurrentPlayer } from '@/app/actions/player'
import { V3_PARTIDAS } from '@/lib/devo/v3-quadro'

export const dynamic = 'force-dynamic'

/**
 * Uma partida da Sala de Jogos com o visual do DEVO v3, numa página só dela (`?jogo=`). Quem monta é
 * components/devo/arcade/partida-quadro.tsx, no visual novo e no antigo: por isso vale para todo jogador com login, não só para a
 * equipe. Aberta fora do jogo, volta para a página do jogador.
 */
const pagina = (jogo: (typeof V3_PARTIDAS)[string]) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>DEVO · ${jogo.nome}</title>
<script>if(parent===window)location.replace('/')</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${jogo.fontes.replace(/&/g, '&amp;')}" media="print" onload="this.media='all'">
${jogo.css.map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
</head>
<body>
<main id="mesa" tabindex="-1" aria-label="${jogo.nome}"></main>
${jogo.js.map((f) => `<script src="${f}"></script>`).join('\n')}
</body>
</html>`

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('jogo') ?? ''
  const jogo = Object.hasOwn(V3_PARTIDAS, id) ? V3_PARTIDAS[id] : null
  if (!jogo || !(await getCurrentPlayer())) return new Response('Não encontrado.', { status: 404 })
  return new Response(pagina(jogo), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'SAMEORIGIN' } })
}
