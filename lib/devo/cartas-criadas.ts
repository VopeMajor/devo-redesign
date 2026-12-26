import type { CardDef, CardNatureza, CardType, GlyphName, Rarity } from './types'

/**
 * Cartas criadas na Mesa (dono, 26/12: "uma opção pra Anfitrião e Owner fazer as cartas"). Arquivo PURO: limites, ids e a passagem
 * da linha do banco para a carta do jogo. O registro que junta estas cartas às do código está em cards.ts (`registraCartas`).
 */
export const CRIADA_RE = /^criada-[a-f0-9]{32}$/
export const ehCriada = (id: string) => CRIADA_RE.test(id)

/** O que cabe na moldura, medido na carta pequena do celular (public/v3/telas/carta-face.js). */
export const CARTA_LIMITES = { nome: 26, efeito: 130, frase: 80, arquetipo: 22, colecao: 24, detalhe: 3000, peso: 5 } as const
export const CARTA_TIPOS: CardType[] = ['Ataque', 'Defesa', 'Tempo', 'Informação', 'Trapaça']
export const CARTA_NATUREZAS: CardNatureza[] = ['Usus', 'Benedictio', 'Mutatio', 'Potentia', 'Dominatio']

/** Uma carta criada, como ela viaja do servidor para o aparelho. */
export type CartaCriada = {
  id: string
  nome: string
  raridade: Rarity
  tipo: CardType
  natureza: CardNatureza | null
  arquetipo: string | null
  peso: number
  efeito: string
  frase: string
  detalhe: string
  colecao: string | null
  /** Pode sair em pacote, check-in e outros sorteios da raridade dela. */
  sorteio: boolean
}

const GLIFO: Record<CardType, GlyphName> = { Ataque: 'swords', Defesa: 'shield', Tempo: 'hourglass', Informação: 'eye', Trapaça: 'mask' }
const ROMANOS: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
export const romano = (n: number) => ROMANOS.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v } return s }, '')

export function paraCarta(c: CartaCriada, lugar: number): CardDef {
  return {
    id: c.id, name: c.nome, numeral: romano(lugar), rarity: c.raridade, type: c.tipo, glyph: GLIFO[c.tipo], effect: c.efeito, flavor: c.frase, peso: c.peso,
    ...(c.natureza ? { natureza: c.natureza } : {}),
    ...(c.arquetipo ? { arquetipo: c.arquetipo } : {}),
    ...(c.detalhe ? { detalhe: c.detalhe } : {}),
    ...(c.colecao ? { colecao: c.colecao } : {}),
    ...(c.sorteio ? {} : { semSorteio: true }),
  }
}
