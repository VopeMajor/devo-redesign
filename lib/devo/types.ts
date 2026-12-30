import type { Humor } from './trade-bots'

/**
 * Raridades das Cartas DEVO, da mais comum para a mais rara: comum < incomum < rara < ultra_rara < lendaria.
 * `unica` (tom de granada) e `promocional` (holográfica) são as duas raridades "secretas" da aula da Coruja:
 * nenhum jogo comum as entrega e ficam fora dos filtros e das recompensas configuráveis (ver RARITIES em cards.ts).
 */
export type Rarity = 'comum' | 'incomum' | 'rara' | 'ultra_rara' | 'lendaria' | 'unica' | 'promocional'

export type CardType = 'Tempo' | 'Ataque' | 'Defesa' | 'Informação' | 'Trapaça'

export type GlyphName =
  | 'hourglass'
  | 'skull'
  | 'shield'
  | 'eye'
  | 'dice'
  | 'key'
  | 'flame'
  | 'swords'
  | 'mask'
  | 'heart'
  | 'crown'
  | 'clock'
  | 'scroll'
  | 'coins'
  | 'door'
  | 'scissors'
  | 'pawn'
  | 'bishop'
  | 'knight'
  | 'rook'
  | 'queen'
  | 'king'
  | 'board'

export type CardDef = {
  id: string
  name: string
  numeral: string
  rarity: Rarity
  type: CardType
  glyph: GlyphName
  effect: string
  flavor: string
  /** Natureza da carta (Usus, Benedictio, Mutatio, Potentia, Dominatio…). Cartas antigas não têm. */
  natureza?: CardNatureza
  /** Arquétipo escrito pelo dono (ex.: "Jogos de Tabuleiro"). Sem ele, vale ARCHETYPE_BY_TYPE[type]. */
  arquetipo?: string
  /** Peso no limite de cartas do Deadly Vote. Sem ele, vale o padrão da raridade (getCardPeso). */
  peso?: number
  /** Descrição detalhada (o texto longo da ficha). O `effect` fica sendo o texto curto "no card". */
  detalhe?: string
  /** Coleção escrita na Mesa (cartas criadas lá). As do código estão em ARCANA_COLLECTIONS. */
  colecao?: string
  /** Só chega por entrega da equipe: fica fora de pacote, check-in e sorteio. */
  semSorteio?: boolean
}

export type CardNatureza = 'Usus' | 'Benedictio' | 'Mutatio' | 'Potentia' | 'Dominatio'

export type OwnedCard = {
  uid: string
  cardId: string
  origin: string
  acquiredAt: number
}

export type AppId = 'record' | 'pulso' | 'mensagens' | 'cartas' | 'trocas' | 'ajustes' | 'jogos' | 'inventario'
  /** Sistemas novos (DIRECAO-3), abertos como app; registro em components/devo/progressao/sistemas.tsx. */
  | 'salao'
  | 'poco'
  | 'torres'
  | 'corporacoes'
  | 'virtudes'
  | 'calendario'
  | 'arcanos'
  | 'casa'

export type NotificationItem = {
  id: string
  appId: AppId
  title: string
  body: string
  createdAt: number
  tone?: 'default' | 'danger'
}

export type ChatMessage = {
  id: string
  from: 'me' | 'system' | string
  text: string
  at: number
}

export type Thread = {
  id: string
  npcId: string
  messages: ChatMessage[]
  unread: number
  typing: boolean
  /** Escolhas de diálogo já feitas; as respostas ficam travadas. */
  answered: string[]
  /** Nome com que o jogador salvou este contato; ausente = o nome do personagem. */
  salvo?: string
}

export type RoomStatus = 'livre' | 'ocupada' | 'sua'

export type Room = {
  id: string
  number: number
  status: RoomStatus
}

export type PartnerPersonality = 'cordial' | 'mentiroso' | 'nervoso' | 'frio'

export type TradePartner = {
  handle: string
  personality: PartnerPersonality
}

export type TradeStage = 'placing' | 'waiting' | 'negotiating' | 'revealing' | 'done' | 'abandoned'

export type TradeSession = {
  roomId: string
  stage: TradeStage
  myCard: OwnedCard | null
  partner: TradePartner | null
  partnerCardId: string | null
  chat: ChatMessage[]
  myAccept: boolean
  partnerAccept: boolean
  partnerTyping: boolean
  /** O quanto o negociante quer fechar; muda com o que você diz (trade-bots.ts). */
  humor: Humor | null
  /** A carta que o servidor entregou quando os dois aceitaram. */
  nova?: OwnedCard
  endReason?: 'completed' | 'partner-left' | 'cancelled'
}

export type Phase = 'landing' | 'intro' | 'os'
