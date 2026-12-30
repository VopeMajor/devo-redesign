/**
 * Evento de Conflito (notas do Rup, item 8). Arquivo PURO: lados, Marcos, Loja de Karma e a leitura dos valores da Mesa.
 * Os textos que a pessoa lê ficam em public/v3/telas/conflito-dados.js; aqui ficam metas, preços e o que cada coisa entrega.
 */
export type Lado = 'companhia' | 'ordem'
export const LADOS: Lado[] = ['companhia', 'ordem']
export const isLado = (v: unknown): v is Lado => v === 'companhia' || v === 'ordem'
export const LADO_NOME: Record<Lado, string> = { companhia: 'Companhia de Despertados', ordem: 'Ordem Ortodoxa' }

/** Total de Karma do lado (somado por todos os afiliados) que alcança cada Marco. */
export const METAS = [10_000, 15_000, 20_000, 30_000, 40_000]
/** Karma que a própria pessoa precisa ter ganho para o seu lado na temporada para receber cada Marco: o prêmio é do lado, mas não de quem só passou. */
export const PISO_MARCO = [100, 200, 300, 450, 600]

export type Entrega =
  | { t: 'item'; item: string; q: number; nome: string }
  | { t: 'tempo'; minutos: number }
  | { t: 'carta'; raridade: 'rara' }
  /** Só para o lado que chegou primeiro à meta. */
  | { t: 'campeao'; item: string; nome: string }

export const premiosDoMarco = (lado: Lado): Entrega[][] => [
  [{ t: 'tempo', minutos: 100 * 60 }],
  [{ t: 'item', item: 'dracma_comum', q: 10, nome: 'Dracmas Comuns' }, { t: 'item', item: 'pacote:xadrez', q: 1, nome: 'Pacote Raro' }],
  [{ t: 'item', item: lado === 'ordem' ? 'pacote:reliquias' : 'pacote:companhia', q: 1, nome: 'Pacote Especial' }, { t: 'item', item: 'musica:interface', q: 1, nome: 'Música de Interface' }],
  [{ t: 'item', item: 'fragmento_arcano', q: 20, nome: 'Fragmentos Arcanos' }],
  [{ t: 'campeao', item: 'cosmetico:moldura-campeao', nome: 'Moldura de Campeão' }, { t: 'tempo', minutos: 150 * 60 }, { t: 'carta', raridade: 'rara' }],
]

export type Mercadoria = { id: string; limite: number; preco: number; unico?: boolean; da: { item: string } | { minutos: number } }
export const LOJA: Record<Lado, Mercadoria[]> = {
  companhia: [
    { id: 'melissa-brinquedo', limite: 25, preco: 700, da: { item: 'presente:melissa-brinquedo' } },
    { id: 'chiclete-azul', limite: 200, preco: 75, da: { minutos: 120 } },
    { id: 'pacote-companhia', limite: 40, preco: 1100, da: { item: 'pacote:companhia' } },
    { id: 'moldura-companhia', limite: 8, preco: 2000, unico: true, da: { item: 'cosmetico:moldura-companhia' } },
    { id: 'decoracao-patinho', limite: 12, preco: 1600, da: { item: 'decoracao:patinho' } },
    { id: 'fragmento-companhia', limite: 6, preco: 2500, da: { item: 'grande_fragmento_arcano' } },
  ],
  ordem: [
    { id: 'amuleto-melissa', limite: 25, preco: 700, da: { item: 'presente:amuleto-melissa' } },
    { id: 'pastilha-carmesim', limite: 200, preco: 75, da: { minutos: 120 } },
    { id: 'pacote-reliquias', limite: 40, preco: 1100, da: { item: 'pacote:reliquias' } },
    { id: 'selo-ordem', limite: 8, preco: 2000, unico: true, da: { item: 'cosmetico:emblema-selo-ordem' } },
    { id: 'decoracao-corvo', limite: 12, preco: 1600, da: { item: 'decoracao:corvo' } },
    { id: 'fragmento-ordem', limite: 6, preco: 2500, da: { item: 'grande_fragmento_arcano' } },
  ],
}

/** Temporadas seguidas com o mesmo lado que livram da penalidade. */
export const FIDELIDADE = 3

export const MISSOES = ['partidas', 'presenca', 'voto'] as const
export type Missao = (typeof MISSOES)[number]
export type ValoresKarma = {
  dv: { participar: number; sobreviver: number }
  jogo: { vitoria: number; empate: number; derrota: number; limite: number }
  missoes: Record<Missao, { alvo: number; karma: number }>
  campeaoDias: number
}
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
const int = (v: unknown, d: number, min: number, max: number) => {
  const n = v === null || v === undefined || v === '' ? Number.NaN : Math.floor(Number(v))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d
}
export const KARMA_MAX = 10_000
/** Lê `conflito.karma` com limites: um valor estranho na configuração vira o padrão, nunca derruba o jogo. */
export function lerValores(v: unknown): ValoresKarma {
  const o = obj(v)
  const dv = obj(o.dv)
  const j = obj(o.jogo)
  const m = obj(o.missoes)
  const mi = (k: Missao, alvo: number, max: number) => ({ alvo: int(obj(m[k]).alvo, alvo, 1, max), karma: int(obj(m[k]).karma, 100, 0, KARMA_MAX) })
  return {
    dv: { participar: int(dv.participar, 100, 0, KARMA_MAX), sobreviver: int(dv.sobreviver, 200, 0, KARMA_MAX) },
    jogo: { vitoria: int(j.vitoria, 15, 0, 1000), empate: int(j.empate, 10, 0, 1000), derrota: int(j.derrota, 5, 0, 1000), limite: int(j.limite, 60, 0, KARMA_MAX) },
    missoes: { partidas: mi('partidas', 5, 100), presenca: mi('presenca', 5, 7), voto: mi('voto', 1, 7) },
    campeaoDias: int(o.campeao_dias, 60, 1, 366),
  }
}
export const gravaValores = (v: ValoresKarma) => ({ dv: v.dv, jogo: v.jogo, missoes: v.missoes, campeao_dias: v.campeaoDias })

/** Quanto se perde ao trocar de lado no meio da temporada: metade do Karma ganho nela, a não ser com a fidelidade cumprida. */
export const penalidade = (ganho: number, feitas: number) => (feitas >= FIDELIDADE ? 0 : Math.floor(Math.max(0, ganho) / 2))
