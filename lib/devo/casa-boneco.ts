/**
 * O boneco da Casa no DEVO v3 (o que anda pelos cômodos e aparece no Status). Compartilhado entre cliente e servidor.
 * Regra do dono (v3): o espelho muda corpo, rosto e cabelo, com a primeira vez grátis e depois 1 hora de Tempo; o
 * guarda-roupa troca só a roupa e é sempre grátis. Os desenhos estão em public/v3/boneco.
 */
export type Boneco = {
  corte: string; cor: string; rosto: string; pele: string; olhos: string; barba: string; detalhes: string[]; roupa: string
  /** As opções de 25/12 só existem no registro quando escolhidas: um boneco antigo continua igual, byte a byte. */
  olhar?: string; olho2?: string; mecha?: string; cor2?: string; tinta?: string; acess?: string[]
  /** Estatura (dono, 28/12: baixa, média e alta; a alta é a do Simon). Sem nada = alta, a de todos até aqui. */
  altura?: string
  /** Sobrancelha: só aparece no retrato desenhado (no pixel ela não cabe). Sem nada = serena na moça, firme no rapaz. */
  sobr?: string
}

export const BONECO_CATALOGO = {
  corte: ['curto', 'raspado', 'lateral', 'coque', 'rabo', 'espetado', 'chiquinhas', 'cacheado', 'chanel', 'lobo', 'longo', 'ondulado', 'tranca', 'medio', 'meio-preso', 'coques', 'lobo-longo', 'rabo-lado', 'volumoso', 'cachos-longos', 'trancas', 'moicano'],
  cor: ['castanho', 'preto', 'platinado', 'ruivo', 'vinho', 'loiro', 'cobre', 'carmim', 'rosa', 'lilas', 'azul', 'verde', 'grafite', 'branco'],
  rosto: ['menino', 'menina'],
  pele: ['clara', 'pessego', 'dourada', 'morena', 'jambo', 'retinta'],
  olhos: ['castanho', 'vermelho', 'azul', 'verde', 'ambar', 'cinza', 'violeta', 'rosa', 'turquesa', 'laranja', 'preto', 'branco'],
  barba: ['sem', 'barba-rala', 'cavanhaque', 'barba-cheia'],
  roupa: ['uniforme', 'casual', 'social'],
} as const
const DETALHES = ['olheiras', 'pinta', 'sardas', 'corado', 'cicatriz', 'curativo', 'batom', 'lagrima']
const OLHARES = ['sereno', 'felino', 'redondo', 'severo', 'gentil', 'sorriso', 'vazio', 'dama']
const MECHAS = ['pontas', 'raiz', 'metade', 'frente']
const ALTURAS = ['baixa', 'media']
const SOBRANCELHAS = ['serena', 'firme', 'reta', 'arqueada', 'marcante', 'fina']
const TINTAS = ['vinho', 'noite', 'musgo', 'ametista', 'cinza', 'terra', 'marfim']
/** Onde cada acessório fica: no máximo um por lugar. */
export const ACESSORIOS: Record<string, 'rosto' | 'cabeca' | 'orelhas'> = {
  oculos: 'rosto', escuros: 'rosto', 'tapa-olho': 'rosto', mascara: 'rosto',
  brincos: 'orelhas',
  presilhas: 'cabeca', laco: 'cabeca', rosa: 'cabeca', cartola: 'cabeca', chifres: 'cabeca', coroa: 'cabeca',
}

/**
 * Peças trancadas (dono, 25/12: "só podem ser desbloqueados com tempo ou no poço ou no evento"; 27/12: "que apenas
 * alguns penteados sejam gratuitos. mechas são todas pagas, mas custam menos"). Livres: curto, raspado, lateral, médio,
 * longo e rabo (curto e longo são os de quem chega: não podem ser trancados). A cor da mecha é livre. Cada uma é um item
 * `cosmetico:personagem-<id>`, comprada uma vez e guardada para sempre. `minutos` = preço no pulso.
 */
export type Peca = { id: string; via: 'tempo' | 'poco' | 'evento'; minutos?: number }
export const PECAS: Peca[] = [
  ...['coque', 'espetado', 'chiquinhas', 'chanel', 'ondulado', 'tranca'].map((id): Peca => ({ id, via: 'tempo', minutos: 120 })),
  ...['cacheado', 'lobo', 'meio-preso', 'coques', 'rabo-lado', 'volumoso', 'cachos-longos', 'trancas'].map((id): Peca => ({ id, via: 'tempo', minutos: 240 })),
  ...MECHAS.map((m): Peca => ({ id: `mecha-${m}`, via: 'tempo', minutos: 60 })),
  { id: 'laco', via: 'tempo', minutos: 120 },
  { id: 'escuros', via: 'tempo', minutos: 120 },
  { id: 'tapa-olho', via: 'tempo', minutos: 120 },
  { id: 'lobo-longo', via: 'poco' },
  { id: 'rosa', via: 'poco' },
  { id: 'cartola', via: 'poco' },
  { id: 'mascara', via: 'poco' },
  { id: 'moicano', via: 'evento' },
  { id: 'chifres', via: 'evento' },
  { id: 'coroa', via: 'evento' },
]
export const itemDaPeca = (id: string) => `cosmetico:personagem-${id}`
/** As peças trancadas que este boneco usa. */
export const pecasUsadas = (b: Boneco) => PECAS.filter((p) => b.corte === p.id || (!!b.mecha && p.id === `mecha-${b.mecha}`) || !!b.acess?.includes(p.id)).map((p) => p.id)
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
  for (const [k, l] of [['olhar', OLHARES], ['olho2', BONECO_CATALOGO.olhos], ['mecha', MECHAS], ['cor2', BONECO_CATALOGO.cor], ['tinta', TINTAS], ['altura', ALTURAS], ['sobr', SOBRANCELHAS]] as const) {
    if (o[k] === undefined) continue
    if (typeof o[k] !== 'string' || !(l as readonly string[]).includes(o[k])) return null
    out[k] = o[k]
  }
  if (!out.mecha !== !out.cor2) return null
  if (out.olho2 === out.olhos) delete out.olho2
  if (out.cor2 === out.cor) { delete out.mecha; delete out.cor2 }
  if (o.acess !== undefined) {
    if (!Array.isArray(o.acess) || o.acess.some((a) => typeof a !== 'string' || !Object.hasOwn(ACESSORIOS, a))) return null
    const acess = Object.keys(ACESSORIOS).filter((a) => (o.acess as string[]).includes(a))
    if (new Set(acess.map((a) => ACESSORIOS[a])).size !== acess.length) return null
    if (acess.length) out.acess = acess
  }
  return out
}

/** O espelho mudou alguma coisa? (roupa, cor da roupa e acessórios são do guarda-roupa) */
export const mudouNoEspelho = (a: Boneco, b: Boneco) =>
  PARTES.some((k) => k !== 'roupa' && a[k] !== b[k]) || a.detalhes.join() !== b.detalhes.join() || (['olhar', 'olho2', 'mecha', 'cor2', 'altura', 'sobr'] as const).some((k) => a[k] !== b[k])
export const mudouNaRoupa = (a: Boneco, b: Boneco) => a.roupa !== b.roupa || a.tinta !== b.tinta || (a.acess ?? []).join() !== (b.acess ?? []).join()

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
