import { scriptDosApresentados, scriptDoTema, temaDaConta } from '@/lib/devo/tema-server'
import { getCurrentPlayer } from '@/app/actions/player'
import { podeVerV3 } from '@/lib/devo/v3-acesso'
import { V3_CENA_CSS, V3_CENA_JS, V3_FONTES } from '@/lib/devo/v3-quadro'

export const dynamic = 'force-dynamic'

/**
 * A cena em pixel do DEVO v3 (os cômodos da Casa), num quadro por cima do Sistema (components/v3/v3-app.tsx). `?c=` diz o
 * cômodo e `?visita` começa a visita da noite. Fica atrás do login e do cargo como a página /v3.
 */

const HTML = (tema: string) => `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>DEVO · A Casa</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${V3_FONTES.replace(/&/g, '&amp;')}">
${V3_CENA_CSS.map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
<script>window.DEVO_V='${process.env.V3_PAGINA ?? ''}';${tema}</script>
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
  <button class="correr" id="correr" aria-pressed="false" aria-label="Correr"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="f" d="M17 8.5h12.5l-.6 14.2c.3 3.1 2.3 4.9 5.4 6.1l6 2.3c2.3.9 3.6 2.6 3.7 5.2v2.2H17.6l-1.9-2.4c.9-7.300 1.500-14.900 1.300-27.600z"/><path d="M17 8.500h12.500l-.6 14.200c.3 3.100 2.300 4.900 5.400 6.100l6 2.300c2.300.9 3.600 2.600 3.700 5.200v2.200H17.600l-1.900-2.400c.9-7.300 1.500-14.900 1.300-27.600zM16.700 12.600h12.700M28.800 21.500l-4.300 1M29.700 25.200l-4.100 1.500M32 28.300l-3.500 2.400M15.700 36.100h28M20 38.500v2.700h5.500v-2.700M31.500 38.500v1.800H44v-1.800M37.500 30.200c-.7 2.300-.6 4.100.2 5.900"/><path class="f" d="M16.500 17.400C11.500 12.800 7 11.300 2.500 11.600c1.600 1.600 3 2.500 4.700 3.200-1.300.3-2.500.3-3.800 0 1.500 2 3.100 3.200 5.200 3.900-1.100.5-2.200.6-3.300.5 2.200 2.900 5.900 4.400 10.800 4.500z"/><path d="M16.500 17.400C11.500 12.800 7 11.300 2.500 11.600c1.600 1.600 3 2.500 4.700 3.200-1.300.3-2.500.3-3.800 0 1.500 2 3.100 3.200 5.200 3.900-1.100.5-2.200.6-3.300.5 2.200 2.900 5.900 4.400 10.800 4.500M7.200 14.800c3 .5 6 2 9 4.400M8.600 18.700c2.500.2 5 1.100 7.600 2.700"/></svg><span>Correr</span></button>
  <button class="acao" id="acao" disabled><span id="acaoTxt">Examinar</span></button>
</nav>
<div class="dica-teclas" id="dicaTeclas" aria-hidden="true"><b>Setas</b> ou <b>WASD</b> andam · <b>Shift</b> corre · <b>E</b> usa o que está perto · ou clique no que quiser usar</div>
<div class="toasts" id="toasts" aria-live="polite"></div>
${V3_CENA_JS.map((f) => `<script src="${f}"></script>`).join('\n')}
</body>
</html>`

export async function GET() {
  const player = await getCurrentPlayer()
  if (!player || !podeVerV3(player.role)) return new Response('Não encontrado.', { status: 404 })
  const [daConta, apresentados] = await Promise.all([temaDaConta(player.id), scriptDosApresentados(player.id)])
  const tema = scriptDoTema(player.id, daConta) + apresentados
  return new Response(HTML(tema), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'SAMEORIGIN' } })
}
