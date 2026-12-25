import { contaDaSessao } from '@/lib/devo/moderacao-server'
import { V3_CONTA_CSS, V3_CONTA_JS, V3_FONTES } from '@/lib/devo/v3-quadro'

export const dynamic = 'force-dynamic'

/**
 * O aviso de advertência, suspensão ou banimento. A página inicial e a /v3 mandam para cá quem tem medida valendo; é uma página
 * só dela, sem nada do jogo atrás. Sem medida, volta ao jogo. `?v=3`: voltar para a /v3 depois de ler.
 */
export async function GET(req: Request) {
  const conta = await contaDaSessao()
  const volta = new URL(req.url).searchParams.get('v') === '3' ? '/v3' : '/'
  if (!conta?.medida) return new Response(null, { status: 307, headers: { location: volta, 'cache-control': 'no-store' } })
  const { id, t, ate, motivo, mais, parado } = conta.medida
  const dado = JSON.stringify({ s: { id, t, ate, motivo, mais, parado }, nome: conta.player.name, volta }).replace(/</g, '\\u003c')
  const limpo = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const titulo = { adv: 'Advertência', susp: 'Conta suspensa', ban: 'Conta banida' }[t]
  const html = `<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${titulo} · DEVO</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${V3_FONTES.replace(/&/g, '&amp;')}" media="print" onload="this.media='all'">
${V3_CONTA_CSS.map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
<script>try{const t=localStorage.getItem('devo-sis-tema');document.documentElement.dataset.tema=t==='claro'||t==='escuro'?t:matchMedia('(prefers-color-scheme: light)').matches?'claro':'escuro'}catch(e){}</script>
</head>
<body>
<!-- se a janela não carregar em alguns segundos, o essencial aparece assim -->
<main id="snReserva" class="sn-res"><h1>${titulo}</h1>${ate ? `<p>Retorno: ${ate.split('-').reverse().join('/')}</p>` : ''}<p>${limpo(motivo)}</p><p><a href="">Tentar de novo</a></p></main>
<script type="application/json" id="sancao">${dado}</script>
${V3_CONTA_JS.map((f) => `<script src="${f}"></script>`).join('\n')}
</body>
</html>`
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY' } })
}
