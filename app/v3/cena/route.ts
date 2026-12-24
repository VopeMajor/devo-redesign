import { getCurrentPlayer } from '@/app/actions/player'
import { normalizeCargo, seesAllSystems } from '@/lib/devo/cargos'
import { V3_CENA_CSS, V3_CENA_JS, V3_FONTES } from '@/lib/devo/v3-quadro'

export const dynamic = 'force-dynamic'

/**
 * A cena em pixel do DEVO v3 (os cômodos da Casa), num quadro por cima do Sistema (components/v3/v3-app.tsx). `?c=` diz o
 * cômodo e `?visita` começa a visita da noite. Fica atrás do login e do cargo como a página /v3.
 */
const TEMA = `try{if(new URLSearchParams(location.search).has('foto'))document.documentElement.classList.add('foto');const t=localStorage.getItem('devo-sis-tema');document.documentElement.dataset.tema=t==='claro'||t==='escuro'?t:matchMedia('(prefers-color-scheme: light)').matches?'claro':'escuro'}catch(e){}`

const HTML = `<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>DEVO · A Casa</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${V3_FONTES.replace(/&/g, '&amp;')}">
${V3_CENA_CSS.map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
<script>${TEMA}</script>
</head>
<body class="quarto">
<header class="barra-q">
  <button type="button" class="sair" id="sair" aria-label="Sair para o Sistema"><span class="ic-sair" id="icSair"></span><span class="rot">Sistema</span></button>
  <h1 class="onde"><span class="k"></span> <span class="n"></span></h1>
  <div class="acoes">
    <div class="tempo-q" id="tempoQ" role="img"><span>Tempo</span><strong id="tempoTxt"></strong></div>
    <button id="btTema" aria-label="Trocar o tema"></button>
    <button id="btSom" aria-label="Som"></button>
  </div>
</header>
<main class="palco" id="palco">
  <div class="mundo" id="mundo">
    <canvas id="cena" role="application" aria-roledescription="cena" aria-describedby="cenaAjuda"></canvas>
    <div class="marcas" id="marcas"></div>
  </div>
  <p class="so-leitor" id="ondeEstou" aria-live="polite"></p>
  <p class="so-leitor" id="cenaAjuda"></p>
  <nav class="atalhos" id="atalhos" aria-label="Ir direto"></nav>
</main>
<nav class="ctl" id="ctl" aria-label="Controles">
  <div class="cruz" role="group" aria-label="Andar">
    <button data-d="cima" aria-label="Andar para cima"><i></i></button>
    <button data-d="esq" aria-label="Andar para a esquerda"><i></i></button>
    <button data-d="dir" aria-label="Andar para a direita"><i></i></button>
    <button data-d="baixo" aria-label="Andar para baixo"><i></i></button>
  </div>
  <button class="acao" id="acao" disabled><span id="acaoTxt">Examinar</span></button>
</nav>
<div class="dica-teclas" id="dicaTeclas" aria-hidden="true"><b>Setas</b> ou <b>WASD</b> andam · <b>E</b> examina · ou clique no chão</div>
<div class="toasts" id="toasts" aria-live="polite"></div>
${V3_CENA_JS.map((f) => `<script src="${f}"></script>`).join('\n')}
</body>
</html>`

export async function GET() {
  const player = await getCurrentPlayer()
  if (!player || !seesAllSystems(normalizeCargo(player.role))) return new Response('Não encontrado.', { status: 404 })
  return new Response(HTML, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'SAMEORIGIN' } })
}
