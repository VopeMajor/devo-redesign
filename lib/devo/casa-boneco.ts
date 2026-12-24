/**
 * O boneco da Casa no DEVO v3 (o que anda pelos cômodos e aparece no Status). Compartilhado entre cliente e servidor.
 * Regra do dono (v3): o espelho muda corpo, rosto e cabelo, com a primeira vez grátis e depois 1 hora de Tempo; o
 * guarda-roupa troca só a roupa e é sempre grátis. Os desenhos estão em public/v3/boneco.
 */
export type Boneco = { corte: string; cor: string; rosto: string; pele: string; olhos: string; barba: string; detalhes: string[]; roupa: string }

export const BONECO_CATALOGO = {
  corte: ['curto', 'raspado', 'lateral', 'coque', 'rabo', 'espetado', 'chiquinhas', 'cacheado', 'chanel', 'lobo', 'longo', 'ondulado', 'tranca'],
  cor: ['castanho', 'preto', 'platinado', 'ruivo', 'vinho'],
  rosto: ['menino', 'menina'],
  pele: ['clara', 'pessego', 'dourada', 'morena', 'jambo', 'retinta'],
  olhos: ['castanho', 'vermelho', 'azul', 'verde', 'ambar', 'cinza', 'violeta'],
  barba: ['sem', 'barba-rala', 'cavanhaque', 'barba-cheia'],
  roupa: ['uniforme', 'casual', 'social'],
} as const
const DETALHES = ['olheiras', 'pinta', 'sardas']
const PARTES = Object.keys(BONECO_CATALOGO) as (keyof typeof BONECO_CATALOGO)[]

export const BONECO_PADRAO: Boneco = { corte: 'curto', cor: 'castanho', rosto: 'menino', pele: 'clara', olhos: 'castanho', barba: 'sem', detalhes: [], roupa: 'uniforme' }

/** Minutos de cada mudança no espelho, depois da primeira. */
export const ESPELHO_MINUTOS = 60

/** Lê um boneco vindo de fora. Qualquer parte fora do catálogo → null. */
export function lerBoneco(v: unknown): Boneco | null {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>
  const out = { detalhes: [] as string[] } as unknown as Boneco
  for (const k of PARTES) {
    if (typeof o[k] !== 'string' || !(BONECO_CATALOGO[k] as readonly string[]).includes(o[k])) return null
    out[k] = o[k]
  }
  if (!Array.isArray(o.detalhes) || o.detalhes.some((d) => !DETALHES.includes(d))) return null
  out.detalhes = DETALHES.filter((d) => (o.detalhes as string[]).includes(d))
  return out
}

/** O espelho mudou alguma coisa? (a roupa é do guarda-roupa) */
export const mudouNoEspelho = (a: Boneco, b: Boneco) => PARTES.some((k) => k !== 'roupa' && a[k] !== b[k]) || a.detalhes.join() !== b.detalhes.join()

/** De quem já tinha o avatar da versão anterior: o boneco começa parecido com ele. */
const COR_ANTIGA = ['preto', 'preto', 'castanho', 'castanho', 'castanho', 'platinado', 'platinado', 'platinado', 'platinado', 'ruivo', 'vinho', 'vinho', 'ruivo', 'vinho', 'preto', 'platinado', 'preto', 'castanho']
const OLHO_ANTIGO = ['violeta', 'ambar', 'castanho', 'castanho', 'ambar', 'verde', 'azul', 'azul', 'cinza', 'vermelho', 'violeta', 'cinza']
const PELE_ANTIGA = ['clara', 'clara', 'pessego', 'dourada', 'morena', 'jambo', 'jambo', 'retinta', 'retinta', 'retinta']

/** O boneco de quem ainda não passou pelo espelho. */
export function bonecoInicial(antiga: { corpo: number; corCabelo: number; corOlhos: number; pele: number } | null, genero?: string | null): Boneco {
  const ela = antiga ? !antiga.corpo : genero === 'Feminino'
  return {
    ...BONECO_PADRAO,
    ...(ela ? { rosto: 'menina', corte: 'longo' } : {}),
    ...(antiga ? { cor: COR_ANTIGA[antiga.corCabelo] ?? 'castanho', olhos: OLHO_ANTIGO[antiga.corOlhos] ?? 'castanho', pele: PELE_ANTIGA[antiga.pele] ?? 'clara' } : {}),
  }
}
