/** Os arquivos do quadro do Sistema v3 (public/v3), na ordem do protótipo. A versão vem do conteúdo deles (next.config.mjs). */
const V = process.env.V3_VERSAO ?? '1'
const css = ['base', 'telas/inicio', 'telas/moldura', 'telas/ornamentos', 'telas/calendario', 'telas/ajustes', 'telas/avisos', 'telas/anuncios', 'telas/carta-face', 'telas/cartas', 'telas/status', 'telas/mensagens', 'telas/votos', 'telas/trocas', 'telas/chave-g', 'telas/inventario', 'telas/arcanos', 'telas/poco', 'telas/casa', 'telas/torres', 'telas/oficina', 'telas/desktop']
const js = ['ponte', 'base', 'telas/inicio', 'orn', 'anima', 'retratos', 'telas/carta-face', 'telas/compendio', 'telas/aula-coruja', 'telas/votos', 'telas/trocas', 'telas/status', 'telas/mensagens', 'telas/cartas', 'telas/arcanos', 'telas/poco', 'telas/torres', 'telas/casa-dados', 'telas/oficina', 'telas/casa', 'telas/inventario', 'telas/calendario', 'telas/ajustes', 'telas/avisos', 'telas/anuncios', 'telas/desktop']

export const V3_CSS = css.map((f) => `/v3/${f}.css?v=${V}`)
export const V3_JS = js.map((f) => `/v3/${f}.js?v=${V}`)
export const V3_FONTES = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600;700&family=Noto+Serif:ital,wght@0,500;0,700;1,500;1,700&display=swap'
