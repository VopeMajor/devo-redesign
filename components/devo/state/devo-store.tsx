'use client'

import { showSystemNotification } from '@/lib/devo/pwa'

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { semKitAntigo, starterInventory } from '@/lib/devo/cards'
import { escuta, humorInicial } from '@/lib/devo/trade-bots'
import { EMPTY_PROFILE, appearanceChangesFor, appearanceOf, changeAppearanceIn, type Appearance, type PlayerProfile } from '@/lib/devo/appearances'
import { PULSE_START_HOURS } from '@/lib/devo/pulse'
import type { SaveData, StoryProgress } from '@/lib/devo/save'
import type {
  AppId,
  ChatMessage,
  NotificationItem,
  OwnedCard,
  Phase,
  Room,
  Thread,
  TradePartner,
  TradeSession,
} from '@/lib/devo/types'

const START_HOURS = PULSE_START_HOURS

export type DevoState = {
  phase: Phase
  /** Nome da conta (login). */
  playerName: string | null
  /** Nome do personagem: como os NPCs e as telas tratam o jogador (DIRECAO-2 §5). */
  characterName: string | null
  /** Perfil do prólogo (idade, gênero, segunda aparência, trocas restantes). */
  profile: PlayerProfile
  hasSession: boolean
  welcomed: boolean
  timerEndsAt: number
  inventory: OwnedCard[]
  notifications: NotificationItem[]
  toasts: NotificationItem[]
  unread: Partial<Record<AppId, number>>
  threads: Thread[]
  rooms: Room[]
  trade: TradeSession | null
  tradesCompleted: number
  arcadeUnlocked: boolean
  /** Apps iniciais já visitados. A Sala de Jogos pede 'trocas' aqui e a aula da Coruja (`owlMet`). */
  seenApps: AppId[]
  arcadeReveal: boolean
  /** A Coruja já se apresentou no app de Cartas. */
  owlMet: boolean
  /** O Javali já apresentou a Sala de Jogos. */
  javaliMet: boolean
  /** Onde parou na encenação inicial; null depois de chegar ao sistema. */
  story: StoryProgress | null
  /** Narrativa: sistemas novos já abertos pelo jogador (ordem do dono: explorar → visita do Galo). */
  sistemasVistos: string[]
  /** Narrativa: desbloqueios já celebrados (cerimônia de desbloqueio mostrada). */
  desbloqueiosVistos: string[]
  /** Prólogo: devolveu (true) ou ficou (false) com as Cartas Iniciais da Melissa; undefined = save de antes do campo. */
  devolveuCartas?: boolean
}

type Action =
  | { type: 'OWL_MET' }
  | { type: 'JAVALI_MET' }
  | { type: 'SEE_APP'; appId: AppId }
  | { type: 'UNLOCK_ARCADE' }
  | { type: 'ADD_TIME'; ms: number }
  /** Cartas que o servidor tirou do save (Salão das Máscaras: Bandeja, Mercado). */
  | { type: 'CARDS_REMOVE'; uids: string[] }
  /** Cartas entregues pelo servidor (card_deliveries resgatadas). Uid repetido é ignorado. */
  | { type: 'CARDS_ADD'; cards: OwnedCard[] }
  | { type: 'ARCADE_REVEAL_DONE' }
  | { type: 'SET_PHASE'; phase: Phase }
  | { type: 'START_SESSION' }
  | { type: 'RETURN_STARTER_CARDS' }
  | { type: 'KEEP_STARTER_CARDS' }
  | { type: 'STORY'; story: StoryProgress | null }
  | { type: 'ADD_CONTACT'; npcId: string; text?: string }
  | { type: 'SEE_SYSTEM'; id: string }
  | { type: 'CELEBRATE_UNLOCKS'; flags: string[] }
  | { type: 'SET_PLAYER'; name: string }
  | { type: 'SET_CHARACTER'; name: string }
  | { type: 'SET_PROFILE'; patch: Partial<PlayerProfile> }
  | { type: 'CHANGE_APPEARANCE'; appearance: Appearance }
  | { type: 'MARK_WELCOMED' }
  | { type: 'NOTIFY'; item: NotificationItem }
  | { type: 'DISMISS_TOAST'; id: string }
  | { type: 'CLEAR_NOTIFICATIONS' }
  | { type: 'READ_APP'; appId: AppId }
  | { type: 'THREAD_MESSAGE'; threadId: string; message: ChatMessage; countUnread: boolean }
  | { type: 'THREAD_TYPING'; threadId: string; typing: boolean }
  | { type: 'THREAD_READ'; threadId: string }
  | { type: 'THREAD_ANSWER'; threadId: string; choiceId: string }
  | { type: 'CONTACT_NAME'; threadId: string; name?: string }
  | { type: 'ROOMS_SHUFFLE' }
  | { type: 'TRADE_ENTER'; roomId: string }
  | { type: 'TRADE_PLACE'; uid: string }
  | { type: 'TRADE_PARTNER_JOIN'; partner: TradePartner; partnerCardId: string }
  | { type: 'TRADE_CHAT'; message: ChatMessage }
  | { type: 'TRADE_PARTNER_TYPING'; typing: boolean }
  | { type: 'TRADE_ACCEPT' }
  | { type: 'TRADE_PARTNER_ACCEPT' }
  | { type: 'TRADE_REVEAL'; carta: OwnedCard }
  | { type: 'TRADE_COMPLETE' }
  | { type: 'TRADE_PARTNER_LEAVE' }
  | { type: 'TRADE_CANCEL' }
  | { type: 'TRADE_EXIT' }
  | { type: 'TRADE_VOLTA'; trade: TradeSession }

function initialRooms(): Room[] {
  // Oito salas iguais (Direção 3 §8): só muda quem está dentro.
  return Array.from({ length: 8 }, (_, i) => ({
    id: `sala-${i + 1}`,
    number: i + 1,
    status: [1, 4, 6].includes(i) ? 'ocupada' : 'livre',
  }))
}

function initialThreads(): Thread[] {
  return [
    { id: 't-herdeiro', npcId: 'herdeiro', messages: [], unread: 0, typing: false, answered: [] },
    { id: 't-rato', npcId: 'rato', messages: [], unread: 0, typing: false, answered: [] },
    { id: 't-desconhecido', npcId: 'desconhecido', messages: [], unread: 0, typing: false, answered: [] },
    { id: 't-coruja', npcId: 'coruja', messages: [], unread: 0, typing: false, answered: [] },
  ]
}

function freshState(phase: Phase = 'landing', playerName: string | null = null, characterName: string | null = null): DevoState {
  return {
    phase,
    playerName,
    characterName,
    profile: { ...EMPTY_PROFILE },
    hasSession: false,
    welcomed: false,
    timerEndsAt: Date.now() + START_HOURS * 3600 * 1000,
    inventory: starterInventory(),
    notifications: [],
    toasts: [],
    unread: {},
    threads: initialThreads(),
    rooms: initialRooms(),
    trade: null,
    tradesCompleted: 0,
    arcadeUnlocked: false,
    seenApps: [],
    arcadeReveal: false,
    owlMet: false,
    javaliMet: false,
    story: null,
    sistemasVistos: [],
    desbloqueiosVistos: [],
  }
}

export const STARTER_APPS: AppId[] = ['pulso', 'mensagens', 'cartas', 'trocas', 'ajustes']

function updateTrade(state: DevoState, patch: Partial<TradeSession>): DevoState {
  if (!state.trade) return state
  return { ...state, trade: { ...state.trade, ...patch } }
}

function setRoomStatus(rooms: Room[], roomId: string, status: Room['status']) {
  return rooms.map((r) => (r.id === roomId ? { ...r, status } : r))
}

function reducer(state: DevoState, action: Action): DevoState {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.phase }
    case 'START_SESSION':
      return { ...freshState('intro', state.playerName, state.characterName), hasSession: true, story: { part: 'prologue', index: 0 } }
    case 'RETURN_STARTER_CARDS':
      // Escolha do prólogo: devolve à Melissa o kit inicial (o jogador começa sem cartas).
      return { ...state, inventory: [], devolveuCartas: true }
    case 'KEEP_STARTER_CARDS':
      return state.devolveuCartas === false ? state : { ...state, devolveuCartas: false }
    case 'STORY':
      return { ...state, story: action.story }
    case 'ADD_CONTACT': {
      // Narrativa: um NPC passa a existir em Mensagens (ex.: o Galo ao fim da visita). Idempotente.
      const id = `t-${action.npcId}`
      if (state.threads.some((t) => t.id === id)) return state
      const message = { id: nextId('m'), from: 'system', text: action.text ?? 'Contato salvo.', at: Date.now() }
      return { ...state, threads: [...state.threads, { id, npcId: action.npcId, messages: [message], unread: 1, typing: false, answered: [] }] }
    }
    case 'SEE_SYSTEM':
      if (state.sistemasVistos.includes(action.id)) return state
      return { ...state, sistemasVistos: [...state.sistemasVistos, action.id] }
    case 'CELEBRATE_UNLOCKS': {
      const add = action.flags.filter((f) => !state.desbloqueiosVistos.includes(f))
      return add.length ? { ...state, desbloqueiosVistos: [...state.desbloqueiosVistos, ...add] } : state
    }
    case 'SET_PLAYER':
      return { ...state, playerName: action.name }
    case 'SET_CHARACTER':
      return { ...state, characterName: action.name.trim() || state.characterName }
    case 'SET_PROFILE':
      return { ...state, profile: { ...state.profile, ...action.patch } }
    case 'CHANGE_APPEARANCE': {
      // Troca "por afinidade": uma vez para cada aparência (2D/3D e real) depois da escolha do prólogo.
      const profile = changeAppearanceIn(state.profile, action.appearance)
      return profile ? { ...state, profile } : state
    }
    case 'MARK_WELCOMED':
      return { ...state, welcomed: true, story: null }
    case 'OWL_MET':
      return state.owlMet ? state : { ...state, owlMet: true }
    case 'JAVALI_MET':
      return state.javaliMet ? state : { ...state, javaliMet: true }
    case 'SEE_APP':
      if (state.seenApps.includes(action.appId)) return state
      return { ...state, seenApps: [...state.seenApps, action.appId] }
    case 'UNLOCK_ARCADE':
      if (state.arcadeUnlocked) return state
      return { ...state, arcadeUnlocked: true, arcadeReveal: true, desbloqueiosVistos: marcou(state.desbloqueiosVistos, SALA_ABRIU) }
    case 'ADD_TIME':
      if (!action.ms) return state
      return { ...state, timerEndsAt: state.timerEndsAt + action.ms }
    case 'CARDS_REMOVE': {
      const out = new Set(action.uids)
      if (!state.inventory.some((c) => out.has(c.uid))) return state
      return { ...state, inventory: state.inventory.filter((c) => !out.has(c.uid)) }
    }
    case 'CARDS_ADD': {
      const have = new Set(state.inventory.map((c) => c.uid))
      const novas = action.cards.filter((c) => !have.has(c.uid))
      if (!novas.length) return state
      return { ...state, inventory: [...novas, ...state.inventory] }
    }
    case 'ARCADE_REVEAL_DONE':
      return { ...state, arcadeReveal: false, desbloqueiosVistos: marcou(state.desbloqueiosVistos, SALA_VISTA) }
    case 'NOTIFY':
      return {
        ...state,
        notifications: [action.item, ...state.notifications].slice(0, 30),
        toasts: [...state.toasts, action.item].slice(-3),
        unread: { ...state.unread, [action.item.appId]: (state.unread[action.item.appId] ?? 0) + 1 },
      }
    case 'DISMISS_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) }
    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notifications: [], toasts: [] }
    case 'READ_APP':
      if (!state.unread[action.appId]) return state
      return { ...state, unread: { ...state.unread, [action.appId]: 0 } }
    case 'THREAD_MESSAGE':
      return {
        ...state,
        threads: state.threads.map((t) =>
          t.id === action.threadId
            ? { ...t, typing: false, messages: [...t.messages, action.message], unread: t.unread + (action.countUnread ? 1 : 0) }
            : t,
        ),
      }
    case 'THREAD_TYPING':
      return { ...state, threads: state.threads.map((t) => (t.id === action.threadId ? { ...t, typing: action.typing } : t)) }
    case 'THREAD_READ':
      return { ...state, threads: state.threads.map((t) => (t.id === action.threadId ? { ...t, unread: 0 } : t)) }
    case 'CONTACT_NAME':
      return { ...state, threads: state.threads.map((t) => (t.id === action.threadId ? { ...t, salvo: action.name } : t)) }
    case 'THREAD_ANSWER':
      return {
        ...state,
        threads: state.threads.map((t) =>
          t.id === action.threadId && !t.answered.includes(action.choiceId) ? { ...t, answered: [...t.answered, action.choiceId] } : t,
        ),
      }
    case 'ROOMS_SHUFFLE': {
      const candidates = state.rooms.filter((r) => r.status !== 'sua')
      if (!candidates.length) return state
      const target = candidates[Math.floor(Math.random() * candidates.length)]
      return { ...state, rooms: setRoomStatus(state.rooms, target.id, target.status === 'livre' ? 'ocupada' : 'livre') }
    }
    case 'TRADE_ENTER':
      if (state.trade) return state
      return {
        ...state,
        rooms: setRoomStatus(state.rooms, action.roomId, 'sua'),
        trade: {
          roomId: action.roomId,
          stage: 'placing',
          myCard: null,
          partner: null,
          partnerCardId: null,
          chat: [],
          myAccept: false,
          partnerAccept: false,
          partnerTyping: false,
          humor: null,
        },
      }
    // a página recarregou no meio da conversa: a mesa volta como estava, se a carta ainda for da pessoa
    case 'TRADE_VOLTA': {
      const t = action.trade, carta = t.myCard && state.inventory.find((c) => c.uid === t.myCard!.uid)
      if (state.trade || !state.rooms.some((r) => r.id === t.roomId) || (t.myCard && !carta)) return state
      return {
        ...state,
        rooms: setRoomStatus(state.rooms, t.roomId, 'sua'),
        inventory: carta ? state.inventory.filter((c) => c.uid !== carta.uid) : state.inventory,
        trade: { ...t, myCard: carta || null, partnerTyping: false },
      }
    }
    case 'TRADE_PLACE': {
      const card = state.inventory.find((c) => c.uid === action.uid)
      if (!card || !state.trade || state.trade.stage !== 'placing') return state
      return {
        ...state,
        inventory: state.inventory.filter((c) => c.uid !== action.uid),
        trade: { ...state.trade, myCard: card, stage: 'waiting' },
      }
    }
    case 'TRADE_PARTNER_JOIN':
      if (state.trade?.stage !== 'waiting') return state
      return updateTrade(state, { stage: 'negotiating', partner: action.partner, partnerCardId: action.partnerCardId, humor: humorInicial(action.partner) })
    case 'TRADE_CHAT':
      if (state.trade?.stage !== 'negotiating') return state
      return updateTrade(state, {
        chat: [...state.trade.chat, action.message],
        partnerTyping: false,
        ...(action.message.from === 'me' && state.trade.partner && state.trade.humor ? { humor: escuta(state.trade.partner, state.trade.humor, action.message.text) } : {}),
      })
    case 'TRADE_PARTNER_TYPING':
      return updateTrade(state, { partnerTyping: action.typing })
    case 'TRADE_ACCEPT':
      if (state.trade?.stage !== 'negotiating') return state
      return updateTrade(state, { myAccept: true })
    case 'TRADE_PARTNER_ACCEPT':
      if (state.trade?.stage !== 'negotiating') return state
      return updateTrade(state, { partnerAccept: true })
    case 'TRADE_REVEAL':
      if (state.trade?.stage !== 'negotiating') return state
      return updateTrade(state, { stage: 'revealing', partnerCardId: action.carta.cardId, nova: action.carta })
    case 'TRADE_COMPLETE': {
      const t = state.trade
      if (!t || t.stage !== 'revealing' || !t.nova) return state
      return {
        ...state,
        tradesCompleted: state.tradesCompleted + 1,
        inventory: [t.nova, ...state.inventory.filter((c) => c.uid !== t.nova!.uid)],
        trade: { ...t, stage: 'done', endReason: 'completed' },
      }
    }
    case 'TRADE_PARTNER_LEAVE':
    case 'TRADE_CANCEL': {
      const t = state.trade
      // Depois que os dois aceitaram (revelação), a troca está confirmada: ninguém desfaz.
      if (!t || t.stage === 'done' || t.stage === 'abandoned' || t.stage === 'revealing') return state
      // Saída antes da confirmação: cada carta volta ao dono.
      return {
        ...state,
        inventory: t.myCard ? [t.myCard, ...state.inventory] : state.inventory,
        trade: { ...t, stage: 'abandoned', partnerTyping: false, endReason: action.type === 'TRADE_CANCEL' ? 'cancelled' : 'partner-left' },
      }
    }
    case 'TRADE_EXIT': {
      const t = state.trade
      if (!t) return state
      const restored = t.stage !== 'done' && t.stage !== 'abandoned' && t.myCard ? [t.myCard, ...state.inventory] : state.inventory
      return { ...state, inventory: restored, rooms: setRoomStatus(state.rooms, t.roomId, 'livre'), trade: null }
    }
  }
}

type DevoContextValue = {
  state: DevoState
  dispatch: React.Dispatch<Action>
  notify: (item: Omit<NotificationItem, 'id' | 'createdAt'>) => void
  /** Reinicia a sessão (cartas → kit inicial, pulso → 72h) e grava no servidor na hora. */
  /** Troca de aparência por afinidade (1 vez para cada aparência, 2D/3D e real, depois do prólogo). */
  changeAppearance: (appearance: Omit<Appearance, 'chosenAt'>) => boolean
}

/** Como os NPCs e as telas chamam o jogador: nome do personagem; a conta só como reserva. */
export function callName(state: Pick<DevoState, 'characterName' | 'playerName'>) {
  return state.characterName || state.playerName
}

const DevoContext = createContext<DevoContextValue | null>(null)

let idCounter = 0
export function nextId(prefix = 'id') {
  idCounter += 1
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`
}

/** Marcas da revelação da Sala de Jogos dentro de `desbloqueiosVistos` (vão no save). */
const SALA_ABRIU = 'jogos-abriu'
const SALA_VISTA = 'jogos-visto'
const marcou = (lista: string[], marca: string) => (lista.includes(marca) ? lista : [...lista, marca])

function hydrate(playerName: string | null, save: SaveData | null, characterName: string | null = null): DevoState {
  const base = freshState('landing', playerName, characterName ?? save?.characterName ?? null)
  if (!save || !playerName) return base
  const savedThreads = new Map(save.threads.map((t) => [t.id, t]))
  return {
    ...base,
    hasSession: true,
    profile: save.profile ?? base.profile,
    welcomed: save.welcomed,
    timerEndsAt: save.timerEndsAt || base.timerEndsAt,
    inventory: semKitAntigo(save.inventory),
    notifications: save.notifications,
    tradesCompleted: save.tradesCompleted,
    arcadeUnlocked: !!save.arcadeUnlocked,
    // recarregou antes de ver a Sala abrir: a revelação ainda toca (quem abriu antes desta marca não vê nada de novo)
    arcadeReveal: !!save.desbloqueiosVistos?.includes(SALA_ABRIU) && !save.desbloqueiosVistos.includes(SALA_VISTA),
    owlMet: !!save.owlMet,
    javaliMet: !!save.javaliMet,
    story: save.welcomed ? null : (save.story ?? null),
    seenApps: (save.seenApps ?? []).filter((a): a is AppId => STARTER_APPS.includes(a as AppId)),
    sistemasVistos: save.sistemasVistos ?? [],
    desbloqueiosVistos: save.desbloqueiosVistos ?? [],
    devolveuCartas: save.devolveuCartas,
    threads: [
      ...base.threads.map((t) => {
        const s = savedThreads.get(t.id)
        return s ? { ...t, messages: s.messages, unread: s.unread, answered: s.answered, salvo: s.salvo } : t
      }),
      // Contatos ganhos na narrativa (ex.: t-galo) não estão na lista inicial.
      ...save.threads
        .filter((s) => !base.threads.some((t) => t.id === s.id) && /^t-[a-z0-9-]+$/.test(s.id))
        .map((s) => ({ id: s.id, npcId: s.id.slice(2), messages: s.messages, unread: s.unread, typing: false, answered: s.answered, salvo: s.salvo })),
    ],
  }
}

function toSave(state: DevoState): SaveData {
  const t = state.trade
  const cardOnTable = t && t.stage !== 'done' && t.stage !== 'abandoned' ? t.myCard : null
  return {
    v: 1,
    welcomed: state.welcomed,
    timerEndsAt: state.timerEndsAt,
    inventory: cardOnTable ? [cardOnTable, ...state.inventory] : state.inventory,
    notifications: state.notifications,
    tradesCompleted: state.tradesCompleted,
    arcadeUnlocked: state.arcadeUnlocked,
    seenApps: state.seenApps,
    owlMet: state.owlMet,
    javaliMet: state.javaliMet,
    characterName: state.characterName ?? undefined,
    profile: state.profile,
    story: state.story ?? undefined,
    sistemasVistos: state.sistemasVistos,
    desbloqueiosVistos: state.desbloqueiosVistos,
    devolveuCartas: state.devolveuCartas,
    threads: state.threads.map((th) => ({ id: th.id, messages: th.messages, unread: th.unread, answered: th.answered, salvo: th.salvo })),
  }
}

/**
 * De quem é o progresso desta página. Vai junto no salvamento: se a conta do aparelho mudou (trocar de conta, outra aba),
 * o servidor recusa em vez de gravar o progresso de uma pessoa na conta de outra, e a página abre de novo na conta certa.
 */
let contaDoSave: string | null = null
let segurado = false
/** Durante a troca de conta nada é salvo: o cookie já pode ser o da outra. */
export const seguraSave = (sim: boolean) => {
  segurado = sim
}

export function postSave(state: DevoState, prazo?: number) {
  if (segurado) return Promise.resolve(null)
  return fetch('/api/save', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(contaDoSave ? { 'x-devo-conta': contaDoSave } : {}) },
    body: JSON.stringify(toSave(state)),
    keepalive: true,
    signal: prazo ? AbortSignal.timeout?.(prazo) : undefined,
  })
    .then((r) => {
      if (r.status === 409 && !segurado) {
        segurado = true
        window.location.reload()
      }
      return r
    })
    .catch(() => null)
}

/** A mesa de troca sobrevive a uma recarga da página: fica nesta aba por até dez minutos. Depois que os dois aceitam, quem manda é o servidor. */
const MESA_K = 'devo-mesa-troca'
function useMesaGuardada(state: DevoState, dispatch: React.Dispatch<Action>, conta: string | null) {
  const pronta = state.hasSession && !!conta, leu = useRef(false), { trade } = state
  useEffect(() => {
    if (!pronta) return
    try {
      if (!leu.current) {
        leu.current = true
        const g = JSON.parse(sessionStorage.getItem(MESA_K) || 'null') as { de: string; em: number; trade: TradeSession } | null
        if (g && g.de === conta && Date.now() - g.em < 600_000) return dispatch({ type: 'TRADE_VOLTA', trade: g.trade })
      }
      const vale = trade && ['waiting', 'negotiating'].includes(trade.stage) && !(trade.myAccept && trade.partnerAccept)
      if (vale) sessionStorage.setItem(MESA_K, JSON.stringify({ de: conta, em: Date.now(), trade }))
      else sessionStorage.removeItem(MESA_K)
    } catch {}
  }, [pronta, conta, trade, dispatch])
}

/** Grava o progresso no servidor pouco depois de cada mudança e ao sair da página. */
function useAutosave(state: DevoState) {
  const latest = useRef(state)
  latest.current = state
  const enabled = state.hasSession && !!state.playerName
  const { welcomed, timerEndsAt, inventory, notifications, threads, tradesCompleted, trade, arcadeUnlocked, seenApps, owlMet, javaliMet, characterName, profile, story, sistemasVistos, desbloqueiosVistos, devolveuCartas } = state

  useEffect(() => {
    if (!enabled) return
    const id = window.setTimeout(() => postSave(latest.current), 1200)
    return () => window.clearTimeout(id)
  }, [enabled, welcomed, timerEndsAt, inventory, notifications, threads, tradesCompleted, trade?.myCard, arcadeUnlocked, seenApps, owlMet, javaliMet, characterName, profile, story?.part, story?.index, sistemasVistos, desbloqueiosVistos, devolveuCartas])

  useEffect(() => {
    if (!enabled) return
    const flush = () => {
      if (document.visibilityState === 'hidden') postSave(latest.current)
    }
    document.addEventListener('visibilitychange', flush)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', flush)
      window.removeEventListener('pagehide', flush)
    }
  }, [enabled])
}

export function DevoProvider({
  children,
  conta = null,
  initialPlayerName = null,
  initialCharacterName = null,
  initialSave = null,
}: {
  children: ReactNode
  /** O id de quem abriu a página (servidor). Nulo em quem ainda vai se registrar. */
  conta?: string | null
  initialPlayerName?: string | null
  initialCharacterName?: string | null
  initialSave?: SaveData | null
}) {
  useState(() => {
    if (typeof window !== 'undefined') contaDoSave = conta
  })
  const [state, dispatch] = useReducer(reducer, undefined, () => hydrate(initialPlayerName, initialSave, initialCharacterName))
  useAutosave(state)
  useMesaGuardada(state, dispatch, conta)
  const notify = useCallback<DevoContextValue['notify']>((item) => {
    dispatch({ type: 'NOTIFY', item: { ...item, id: nextId('n'), createdAt: Date.now() } })
    showSystemNotification(item.title, item.body)
  }, [])
  const stateRef = useRef(state)
  stateRef.current = state
  /** Troca de aparência por afinidade (1 vez para cada tipo). Retorna false se não houver troca disponível. Tela: Record/perfil. */
  const changeAppearance = useCallback((appearance: Omit<Appearance, 'chosenAt'>) => {
    const p = stateRef.current.profile
    if (!appearanceOf(p, appearance.kind) || appearanceChangesFor(p, appearance.kind) <= 0) return false
    dispatch({ type: 'CHANGE_APPEARANCE', appearance: { ...appearance, chosenAt: Date.now() } })
    return true
  }, [])
  const value = useMemo(() => ({ state, dispatch, notify, changeAppearance }), [state, notify, changeAppearance])
  return <DevoContext.Provider value={value}>{children}</DevoContext.Provider>
}

export function useDevo() {
  const ctx = useContext(DevoContext)
  if (!ctx) throw new Error('useDevo deve ser usado dentro de DevoProvider')
  return ctx
}
