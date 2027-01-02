/** Os arquivos do quadro do Sistema v3 (public/v3), na ordem do protótipo. A versão vem do conteúdo deles (next.config.mjs). */
const V = process.env.V3_VERSAO ?? '1'
const css = ['base', 'vira-pagina', 'apresenta', 'espera/espera', 'telas/inicio', 'telas/moldura', 'telas/ornamentos', 'telas/calendario', 'telas/ajustes', 'telas/avisos', 'telas/anuncios', 'telas/carta-face', 'telas/cartas', 'telas/status', 'telas/mensagens', 'telas/votos', 'telas/trocas', 'telas/chave-g', 'telas/inventario', 'telas/arcanos-solta', 'telas/arcanos', 'telas/poco-solta', 'telas/poco', 'telas/casa', 'telas/torres', 'telas/oficina-solta', 'telas/oficina', 'telas/brasao', 'telas/corporacoes', 'perfil/gente', 'perfil/molde', 'telas/salao', 'telas/jogos-solta', 'telas/jogos', 'telas/conflito', 'telas/ranking', 'telas/mesa-solta', 'telas/mesa', 'telas/mesa-sup-solta', 'telas/mesa-sup', 'telas/atendimento', 'telas/contas', 'telas/sancao-solta', 'telas/sancao', 'telas/mesa-casa-solta', 'telas/mesa-casa', 'telas/mesa-cartas-solta', 'telas/mesa-cartas', 'telas/desktop', 'telas/guia-telas', 'telas/cerimonia', 'telas/chamada', 'telas/neblina', 'telas/oferta', 'telas/telinha']
const js = ['ponte', 'letras', 'imagem', 'base', 'vira-pagina', 'apresenta', 'telas/inicio', 'orn', 'anima', 'boneco', 'retrato2d', 'retratos', 'telas/carta-face', 'telas/compendio', 'telas/aula-coruja', 'telas/votos', 'telas/trocas', 'telas/status', 'telas/mensagens', 'telas/cartas', 'telas/arcanos', 'telas/neblina', 'telas/poco-agua', 'telas/poco', 'telas/torres-dados', 'telas/torres', 'telas/casa-dados', 'telas/oficina', 'telas/casa', 'telas/inventario', 'telas/calendario', 'telas/ajustes', 'telas/atendimento', 'telas/contas', 'telas/avisos', 'telas/anuncios', 'telas/corp-dados', 'telas/brasao-meta', 'telas/brasao', 'perfil/gente', 'telas/corporacoes', 'telas/salao-dados', 'telas/salao', 'telas/jogos-dados', 'telas/jogos', 'telas/conflito-dados', 'telas/conflito', 'telas/ranking-dados', 'telas/ranking', 'telas/mesa-dados', 'telas/mesa-sup-dados', 'telas/mesa-casa-dados', 'telas/mesa-fichas', 'telas/mesa-secoes', 'telas/sancao', 'telas/mesa-supervisao', 'telas/mesa-atende', 'telas/mesa-casa', 'telas/mesa-cartas', 'telas/mesa', 'telas/desktop', 'telas/guia-telas', 'telas/cerimonia', 'telas/chamada', 'telas/oferta']

/** A cena em pixel (app/v3/cena): os cômodos da Casa, a Catedral e o interior das torres, para andar. */
const cenaCss = ['base', 'vira-pagina', 'apresenta', 'espera/espera', 'quarto/quarto', 'telas/moldura', 'quarto/vinculos', 'quarto/torre', 'telas/chave-g', 'quarto/igreja', 'telas/oficina', 'telas/carta-face', 'quarto/oculto', 'quarto/retorno']
const cenaJs = ['letras', 'ponte', 'base', 'vira-pagina', 'apresenta', 'boneco', 'retrato2d', 'anima', 'quarto/janelas', 'quarto/ceu', 'quarto/queda', 'quarto/alcapao', 'quarto/teto', 'quarto/retorno-dados', 'quarto/comodos', 'telas/torres-dados', 'quarto/trono', 'quarto/torre-cena', 'quarto/igreja-dados', 'quarto/igreja-cena', 'quarto/oculto-dados', 'quarto/oculto-cena', 'quarto/visita-noite', 'quarto/visita-simon', 'quarto/visitantes', 'quarto/vinculos', 'quarto/decoracoes', 'quarto/manias', 'quarto/conversa', 'quarto/trevor', 'quarto/retorno', 'telas/carta-face', 'telas/compendio', 'telas/inventario', 'telas/casa-dados', 'telas/oficina', 'quarto/cena']

const noCss = (f: string) => `/v3/${f}.css?v=${V}`
const noJs = (f: string) => `/v3/${f}.js?v=${V}`
export const V3_CSS = css.map(noCss)

/**
 * Folhas por tela (revisão de desempenho, 30/12). O quadro baixa as 41 folhas, mas com todas valendo cada tela aberta refazia o
 * estilo contra as regras de todas as outras. Aqui fica o mapa único: tela → folhas que ela usa ALÉM das comuns. Uma folha que
 * não aparece em nenhuma lista vale sempre (as comuns, as janelas que abrem de qualquer lugar e qualquer folha nova que alguém
 * esqueça de pôr aqui). O <link> continua na mesma posição, então a ordem da cascata não muda; quem liga e desliga é
 * public/v3/base.js (vai), pelo `media`.
 * As dependências cruzadas foram medidas no navegador (estilo calculado de cada nó, com e sem a folha) e conferidas pelas classes
 * que cada telas/*.js escreve: o Início usa o selo de Votos e peças do Calendário; Poço e Trocas usam janelas de Votos; Trocas usa
 * o losango de raridade do Salão; Salão e Jogos usam peças das Corporações; a Casa usa a passagem das Torres.
 * As folhas `-solta` são geradas (scripts/dev/folhas-soltas.mjs): as poucas regras de uma folha grande que outras telas também usam
 * (.fic, .g, .rc, o nome na barra em tela estreita…). Valem sempre e vêm logo antes da folha de origem, na mesma ordem da cascata.
 * Ficam comuns de propósito `telas/casa` (.legenda do Calendário, .link) e `telas/cartas` (janelas .cd-* e o compêndio).
 * Na dúvida, tire a folha das listas: ela volta a valer sempre.
 * `V3_FOLHAS_POR_TELA = false` desliga tudo de uma vez; /v3?folhas=todas faz o mesmo só para quem abre.
 */
export const V3_FOLHAS_POR_TELA = true
const T = (...f: string[]) => f.map((x) => `telas/${x}`)
const folhasDaTela: Record<string, string[]> = {
  inicio: T('votos', 'calendario'),
  status: T('status'),
  votos: T('votos'),
  mensagens: T('mensagens'),
  calendario: T('calendario'),
  arcanos: T('arcanos'),
  inventario: T('inventario'),
  oficina: T('oficina', 'inventario'),
  poco: T('poco', 'neblina', 'votos', 'corporacoes'),
  trocas: T('trocas', 'votos', 'salao'),
  corporacoes: [...T('corporacoes', 'salao'), 'perfil/gente', 'perfil/molde'],
  casa: T('torres'),
  torres: T('torres'),
  jogos: [...T('jogos', 'corporacoes', 'salao'), 'perfil/gente', 'perfil/molde'],
  salao: [...T('salao', 'corporacoes'), 'perfil/gente', 'perfil/molde'],
  conflito: T('conflito'),
  ranking: T('ranking', 'conflito'),
  ajustes: T('ajustes', 'contas'),
  mesa: T('mesa', 'mesa-sup', 'sancao', 'mesa-casa', 'mesa-cartas'),
  // a chamada da Melissa abre por cima de qualquer tela e usa peças das Corporações (base.js liga enquanto PONTE.d.chamada existir)
  '@chamada': T('corporacoes'),
}
const porTela = new Set(Object.values(folhasDaTela).flat())
/** Cada folha do quadro e as telas em que ela vale ('' = sempre). A Mesa (só equipe) usa peças de quase todas: liga tudo. */
export const V3_FOLHAS = css.map((f) => ({
  href: noCss(f),
  telas: V3_FOLHAS_POR_TELA && porTela.has(f) ? [...new Set([...Object.keys(folhasDaTela).filter((t) => folhasDaTela[t].includes(f)), 'mesa'])].join(' ') : '',
}))
export const V3_JS = js.map(noJs)

/**
 * O que é só da Mesa da equipe: quem joga não baixa (eram 27% do código). `telas/mesa-dados` fica para todos: os Deadly Votes e o
 * painel de telas leem dele. Quem ganha um cargo com o jogo aberto recarrega o quadro ao abrir a Mesa (public/v3/base.js, vai).
 */
export const soDaEquipe = (href: string) => /\/telas\/(mesa(?!-dados)[a-z-]*|sancao)\.(css|js)/.test(href) && !href.includes('-solta.')
export const V3_CENA_CSS = cenaCss.map(noCss)
export const V3_CENA_JS = cenaJs.map(noJs)
/** O aviso de advertência, suspensão ou banimento (app/conta): só a janela, sem o Sistema. */
export const V3_CONTA_CSS = ['base', 'telas/moldura', 'telas/ornamentos', 'telas/cartas', 'telas/mesa', 'telas/sancao'].map(noCss)
export const V3_CONTA_JS = ['telas/sancao'].map(noJs)
export const V3_FONTES = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600;700&family=Noto+Serif:ital,wght@0,500;0,700;1,500;1,700&family=Ribeye&family=Galindo&display=swap'

/** As partidas da Sala de Jogos (app/v3/partida): cada jogo baixa só o que é dele. `papel`: usa os papéis, o chat e os ajustes comuns. */
const partida = (nome: string, arquivos: string[], fontes: string, papel = true) => ({
  nome,
  fontes: `https://fonts.googleapis.com/css2?${fontes}&display=swap`,
  css: ['partida/partida', ...(papel ? ['partida/papel'] : []), ...arquivos.slice(-1)].map(noCss),
  js: ['letras', 'partida/partida', ...arquivos].map(noJs),
})
export const V3_PARTIDAS: Record<string, ReturnType<typeof partida>> = {
  'ink-run': partida('Fuga da Tinta', ['telas/fuga-regras', 'partida/fuga-atlas', 'partida/fuga-palco', 'partida/fuga'], 'family=Alegreya+Sans:wght@500;700;800&family=Ribeye'),
  bluff: partida('Blefe', ['telas/blefe-regras', 'partida/blefe'], 'family=Alegreya+Sans:wght@500;700;800&family=Ribeye', false),
  chess: partida('Living Chess', ['telas/chess', 'partida/xadrez'], 'family=Alegreya+Sans:wght@500;700;800&family=Ribeye', false),
  'hot-bomb': partida('Bomba Quente', ['telas/bomba-regras', 'telas/bomba-atlas', 'telas/bomba-gente', 'telas/bomba-palco', 'partida/bomba'], 'family=Alegreya+Sans:wght@500;700;800&family=Ribeye', false),
}

/** O mini perfil (app/v3/perfil). */
export const V3_PERFIL = {
  fontes: V3_FONTES,
  css: ['base', 'telas/moldura', 'telas/brasao', 'telas/carta-face', 'perfil/nomes', 'perfil/perfil', 'perfil/jogo', 'perfil/cartao', 'perfil/papeis', 'perfil/gente', 'perfil/molde'].map(noCss),
  js: ['letras', 'imagem', 'telas/corp-dados', 'telas/brasao-meta', 'telas/brasao', 'perfil/luz', 'perfil/vivas', 'perfil/bordas', 'perfil/bordas-2', 'perfil/bordas-3', 'perfil/emblemas', 'perfil/baloes-lista', 'perfil/molde', 'perfil/gente', 'perfil/papeis', 'perfil/perfil'].map(noJs),
}
