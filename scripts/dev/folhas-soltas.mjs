/**
 * Folhas soltas do Sistema v3 (desempenho, 30/12). As folhas grandes (Oficina, Jogos, Poço, Mesa…) só valem nas telas delas
 * (mapa em lib/devo/v3-quadro.ts), mas algumas regras têm classes que outras telas também escrevem (.fic, .g, .rc…).
 * Este script separa essas regras em public/v3/telas/<folha>-solta.css, que vale sempre e entra logo ANTES da folha de origem:
 * a ordem da cascata não muda e, com a folha de origem ligada, a cópia não tem efeito.
 *   node scripts/dev/folhas-soltas.mjs            gera
 *   node scripts/dev/folhas-soltas.mjs --confere  só confere (sai com 1 se estiver velha)
 * Rode de novo depois de mexer num destes .css ou de usar uma classe deles em outra tela.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const V3 = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'v3')
/** os .js que só a equipe recebe (V3_SO_EQUIPE em lib/devo/v3-quadro.ts) */
const EQUIPE = /^(mesa|sancao)/
/** folha → arquivos .js que são dela (os que só rodam com ela ligada) */
const ORIGENS = {
  arcanos: ['arcanos'], poco: ['poco', 'poco-agua', 'neblina'], oficina: ['oficina'], jogos: ['jogos', 'jogos-dados'],
  mesa: EQUIPE, 'mesa-sup': EQUIPE, sancao: EQUIPE, 'mesa-casa': EQUIPE, 'mesa-cartas': EQUIPE,
}
const TELAS = ['inicio', 'status', 'votos', 'mensagens', 'calendario', 'cartas', 'arcanos', 'poco', 'inventario', 'trocas', 'corporacoes', 'casa', 'torres', 'jogos', 'salao', 'conflito', 'ranking', 'oficina', 'ajustes', 'mesa']
/** classes de estrutura, que toda tela tem: contam como usadas */
const ESTRUT = new Set(['tela', 'entra', 'sai', 'com-paginas', 'aperta', 'pg', 'pg-trilho', 'pg-abas', 'sis-janela', 'jan', 'veu', 'bt', 'sim', 'corpo', 'cab', 'botoes', 'barra', 'menu', 'miolo', 'fundo', 'chao', 'toast', 'toasts', 'cascata', 'abre', 'sis-luz', 'sis-orn', 'sis-gm', 'sis-div', 'nome', 'eu', 'acoes', 'titulo'])

const lista = (d) => readdirSync(join(V3, d)).filter((f) => f.endsWith('.js')).map((f) => [f.slice(0, -3), join(V3, d, f)])
const js = [...lista('.'), ['gente', join(V3, 'perfil', 'gente.js')], ...lista('telas').filter(([n]) => !/^(bomba|fuga|blefe|chess)/.test(n))]
const palavras = (f) => {
  const s = new Set()
  for (const m of readFileSync(f, 'utf8').matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/gs)) for (const k of m[2].match(/[a-zA-Z_][\w-]*/g) || []) s.add(k)
  return s
}
const PAL = js.map(([n, f]) => [n, palavras(f)])

/** quebra o css em blocos: { cab, dentro (regras) ou corpo (declarações) } */
function blocos(t) {
  const o = []
  let i = 0
  while (i < t.length) {
    const a = t.indexOf('{', i)
    if (a < 0) break
    let n = 1
    let j = a + 1
    for (; j < t.length && n; j++) n += t[j] === '{' ? 1 : t[j] === '}' ? -1 : 0
    o.push([t.slice(i, a).trim(), t.slice(a + 1, j - 1)])
    i = j
  }
  return o
}
function partes(s) {
  const o = []
  let n = 0
  let a = ''
  for (const c of s) {
    if (c === '(' || c === '[') n++
    if (c === ')' || c === ']') n--
    if (c === ',' && !n) { o.push(a.trim()); a = '' } else a += c
  }
  return [...o, a.trim()]
}
/** a parte do seletor pode casar com algo que este .js escreve? Dentro de :is()/:where() basta uma das opções. */
function serve(sel, P, tela) {
  const s = sel.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')
  const grupos = []
  const fora = s.replace(/:(?:is|where)\(((?:[^()]|\([^()]*\))*)\)/g, (_, x) => (grupos.push(partes(x)), ' '))
  const ok = (x) => {
    for (const [, k] of x.matchAll(/data-tela[~^*]?=["']?([\w-]+)/g)) if (tela && k !== tela) return false
    for (const [, k] of x.matchAll(/[.#](-?[a-zA-Z_][\w-]*)/g)) {
      if (/^t-/.test(k) && TELAS.includes(k.slice(2))) { if (tela && k !== 't-' + tela) return false; if (!tela) return false; continue }
      if (ESTRUT.has(k)) continue
      if (!P.has(k)) return false
    }
    return true
  }
  if (!ok(fora)) return false
  for (const g of grupos) if (!g.some((x) => ok(x))) return false
  return true
}

let velha = false
for (const [folha, donos] of Object.entries(ORIGENS)) {
  const css = readFileSync(join(V3, 'telas', folha + '.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const alheios = PAL.filter(([n]) => !(donos instanceof RegExp ? donos.test(n) : donos.includes(n)))
  const usa = (sel) => alheios.some(([n, P]) => serve(sel, P, TELAS.includes(n) ? n : ''))
  const quadros = new Map()
  let total = 0
  let ficam = 0
  const filtra = (t) => blocos(t).map(([cab, corpo]) => {
    if (/^@(-webkit-)?keyframes/.test(cab)) { quadros.set(cab.split(/\s+/)[1], `${cab}{${corpo}}`); return '' }
    if (/^@(media|supports|container|layer)/.test(cab)) { const d = filtra(corpo); return d && `${cab}{\n${d}\n}` }
    if (cab.startsWith('@')) return `${cab}{${corpo}}`
    if (corpo.includes('{')) throw new Error(`${folha}.css: regra aninhada em ${cab}`)
    total++
    // cores e medidas na raiz valem para qualquer tela
    const p = partes(cab).filter((s) => usa(s) || (/^(:root|html|body)(\[[^\]]*\])?$/.test(s)))
    if (p.length) ficam++
    return p.length ? `${p.join(',')}{${corpo.trim()}}` : ''
  }).filter(Boolean).join('\n')
  const regras = filtra(css)
  const usados = [...quadros].filter(([n]) => new RegExp(`[\\s:,]${n}(?![\\w-])`).test(regras)).map(([, q]) => q)
  const saida = `/* GERADO por scripts/dev/folhas-soltas.mjs a partir de ${folha}.css: as regras que outras telas também usam. Não edite aqui. */\n${[regras, ...usados].filter(Boolean).join('\n')}\n`
  const alvo = join(V3, 'telas', folha + '-solta.css')
  const antes = existsSync(alvo) ? readFileSync(alvo, 'utf8') : ''
  if (antes !== saida) velha = true
  if (!process.argv.includes('--confere')) writeFileSync(alvo, saida)
  console.log(folha.padEnd(12), `${ficam} de ${total} regras`, `${(saida.length / 1024).toFixed(1)} de ${(css.length / 1024).toFixed(1)} kB`, `quadros ${usados.length}`)
}
if (process.argv.includes('--confere') && velha) { console.error('Folhas soltas velhas: rode node scripts/dev/folhas-soltas.mjs'); process.exit(1) }
