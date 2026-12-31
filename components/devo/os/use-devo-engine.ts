'use client'

import { useEffect } from 'react'
import { getCard } from '@/lib/devo/cards'
import { partnerCardFor } from '@/lib/devo/trade-rooms'
import { getNpc } from '@/lib/devo/npcs'
import { withName } from '@/lib/devo/player-name'
import { aceita, makePartner, partnerLine } from '@/lib/devo/trade-bots'
import { playSfx } from '@/lib/devo/audio'
import type { OwnedCard } from '@/lib/devo/types'
import { callName, nextId, useDevo } from '../state/devo-store'

type Welcome = { delay: number; threadId: string; npcId: string; text: string }

/**
 * Avisos de boas-vindas (área ENTRADA, rodada 2): começam depois que o herói da home termina de entrar
 * e ficam espaçados mais que a vida do toast (5,2s) — um aviso por vez, nunca empilhados sobre o cartão.
 */
// Depois de o cartão "Tempo restante" terminar de entrar (fronteira noite → papel + entrada da home).
const WELCOME_PULSE_MS = 4600
const WELCOME: Welcome[] = [
  { delay: 8400, threadId: 't-herdeiro', npcId: 'herdeiro', text: 'Já li o seu perfil, {nome}. Decepcionante. Não me envie mensagens desnecessárias.' },
  { delay: 14200, threadId: 't-rato', npcId: 'rato', text: '{Bem-vindo|Bem-vinda} ao DEVO, {nome}! Seu pulso marca 72 horas. Gaste com sabedoria. Ou não! Hihihi.' },
  { delay: 20000, threadId: 't-rato', npcId: 'rato', text: 'Dica do Anfitrião: a Sala de Trocas está aberta. Leve uma carta. Volte com outra. Talvez.' },
  { delay: 26000, threadId: 't-desconhecido', npcId: 'desconhecido', text: 'Não confie no Rato.' },
]

/** A pessoa está olhando para a Sala de Trocas: a mesa já mostra tudo, então não vira aviso. */
const mesaAVista = () => {
  if (document.hidden) return false
  try {
    return sessionStorage.getItem('devo-v3-tela') === 'trocas'
  } catch {
    return false
  }
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

/** Comportamentos do mundo: mensagens de boas-vindas, salas e jogadores da Sala de Trocas. */
export function useDevoEngine() {
  const { state, dispatch, notify } = useDevo()
  const { trade } = state
  const stage = trade?.stage
  const myAccept = trade?.myAccept
  const partnerAccept = trade?.partnerAccept
  // enquanto vocês conversam, ele não decide sozinho; depois que os dois aceitam, mais nada mexe
  const falas = myAccept && partnerAccept ? 0 : (trade?.chat.length ?? 0)

  useEffect(() => {
    if (state.welcomed) return
    dispatch({ type: 'MARK_WELCOMED' })
    const timers: number[] = []
    timers.push(
      window.setTimeout(() => notify({ appId: 'pulso', title: 'Pulso sincronizado', body: '72:00:00 restantes. O relógio começou.' }), WELCOME_PULSE_MS),
    )
    for (const w of WELCOME) {
      const text = withName(w.text, callName(state), state.profile.gender)
      timers.push(window.setTimeout(() => dispatch({ type: 'THREAD_TYPING', threadId: w.threadId, typing: true }), w.delay - 1300))
      timers.push(
        window.setTimeout(() => {
          dispatch({ type: 'THREAD_MESSAGE', threadId: w.threadId, countUnread: true, message: { id: nextId('m'), from: w.npcId, text, at: Date.now() } })
          notify({ appId: 'mensagens', title: getNpc(w.npcId).name, body: text })
          playSfx('notify')
        }, w.delay),
      )
    }
    return () => timers.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const owlChatEmpty = !state.threads.find((t) => t.id === 't-coruja')?.messages.length
  useEffect(() => {
    if (!state.owlMet || !owlChatEmpty) return
    const lines = ['Olá, sou eu, mais uma vez, Coruja.', 'Esqueci de te avisar uma coisa. Sou bastante esquecida.']
    const timers: number[] = []
    let delay = 9000
    lines.forEach((text, i) => {
      timers.push(window.setTimeout(() => dispatch({ type: 'THREAD_TYPING', threadId: 't-coruja', typing: true }), delay - 1400))
      timers.push(
        window.setTimeout(() => {
          dispatch({ type: 'THREAD_MESSAGE', threadId: 't-coruja', countUnread: true, message: { id: nextId('m'), from: 'coruja', text, at: Date.now() } })
          if (i === 0) notify({ appId: 'mensagens', title: 'Coruja entrou em contato', body: text })
          playSfx('notify')
        }, delay),
      )
      delay += 2600
    })
    return () => timers.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.owlMet])

  useEffect(() => {
    const id = window.setInterval(() => dispatch({ type: 'ROOMS_SHUFFLE' }), 11000)
    return () => window.clearInterval(id)
  }, [dispatch])


  useEffect(() => {
    if (stage !== 'waiting' || !trade?.myCard) return
    const minha = trade.myCard.uid
    const timers: number[] = []
    let saiu = false
    // a carta do negociante vem do servidor; ela é pedida logo, para já estar aqui quando ele sentar
    const pede = () => fetch(`/api/trocas?uid=${encodeURIComponent(minha)}`, { signal: AbortSignal.timeout?.(12_000) }).then((r) => r.json() as Promise<{ ok: boolean; dele?: string; error?: string }>)
    const oferta = pede().catch(pede).catch(() => null)
    timers.push(
      window.setTimeout(async () => {
        const o = await oferta
        if (saiu) return
        if (!o?.ok || !o.dele) {
          dispatch({ type: 'TRADE_CANCEL' })
          notify({ appId: 'pulso', title: 'Ninguém sentou à mesa', body: o?.error ?? 'A mesa não respondeu. Sua carta voltou para você.' })
          return playSfx('error')
        }
        const partner = makePartner()
        const card = { id: o.dele }
        dispatch({ type: 'TRADE_PARTNER_JOIN', partner, partnerCardId: card.id })
        if (!mesaAVista()) notify({ appId: 'trocas', title: `${partner.handle} sentou à mesa`, body: `${partner.handle} entrou na sua sala e colocou uma carta na mesa.` })
        playSfx('notify')
      }, rand(3200, 6500)),
    )
    return () => {
      saiu = true
      timers.forEach((t) => window.clearTimeout(t))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  // a primeira fala dele: tem efeito próprio, porque sentar à mesa muda a fase e encerra os temporizadores da espera
  useEffect(() => {
    if (stage !== 'negotiating' || !trade?.partner || !trade.partnerCardId || trade.chat.some((m) => m.from !== 'me')) return
    const { partner, partnerCardId } = trade
    const digita = window.setTimeout(() => dispatch({ type: 'TRADE_PARTNER_TYPING', typing: true }), 700)
    const fala = window.setTimeout(() => {
      dispatch({ type: 'TRADE_CHAT', message: { id: nextId('tc'), from: partner.handle, text: withName(partnerLine(partner, partnerCardId, 'opening'), callName(state), state.profile.gender), at: Date.now() } })
    }, 2200)
    return () => {
      window.clearTimeout(digita)
      window.clearTimeout(fala)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  useEffect(() => {
    if (stage !== 'negotiating' || !trade?.partner || !trade.partnerCardId) return
    const { partner, partnerCardId } = trade
    const say = (kind: 'accept' | 'leave') => {
      dispatch({ type: 'TRADE_CHAT', message: { id: nextId('tc'), from: partner.handle, text: withName(partnerLine(partner, partnerCardId, kind), callName(state), state.profile.gender), at: Date.now() } })
    }
    const leave = () => {
      say('leave')
      dispatch({ type: 'TRADE_PARTNER_LEAVE' })
      if (!mesaAVista()) notify({ appId: 'trocas', title: `${partner.handle} saiu da mesa`, body: `${partner.handle} abandonou a sala. Sua carta voltou para você.` })
      playSfx('error')
    }
    const decide = () => {
      if (!trade.humor || !aceita(trade.humor)) return leave()
      say('accept')
      dispatch({ type: 'TRADE_PARTNER_ACCEPT' })
      playSfx('confirm')
    }
    // a troca acontece no servidor; as cartas só viram com a resposta dele
    const fecha = async () => {
      const pede = async () => {
        const r = await fetch('/api/trocas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uid: trade.myCard?.uid, dele: partnerCardId }), signal: AbortSignal.timeout?.(12_000) })
        return (await r.json()) as { ok: boolean; carta?: OwnedCard; error?: string }
      }
      // sem resposta: pergunta de novo (repetir devolve a mesma carta)
      const j = await pede().catch(pede).catch(() => null)
      if (j?.ok && j.carta) return dispatch({ type: 'TRADE_REVEAL', carta: j.carta })
      dispatch({ type: 'TRADE_CANCEL' })
      notify({ appId: 'pulso', title: 'A troca não fechou', body: j?.error ?? 'A mesa não respondeu. Sua carta voltou para você.' })
      playSfx('error')
    }
    let timer: number
    if (myAccept && partnerAccept) {
      timer = window.setTimeout(fecha, 900)
    } else if (myAccept) {
      timer = window.setTimeout(() => {
        decide()
      }, rand(1800, 4200))
    } else if (!partnerAccept) {
      timer = window.setTimeout(() => {
        decide()
      }, rand(16000, 26000))
    }
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, myAccept, partnerAccept, falas])

  useEffect(() => {
    if (stage !== 'revealing') return
    playSfx('reveal')
    const t = window.setTimeout(() => {
      dispatch({ type: 'TRADE_COMPLETE' })
      if (trade?.partnerCardId) {
        notify({ appId: 'cartas', title: 'Nova carta', body: `${getCard(trade.partnerCardId).name} foi adicionada ao seu inventário.` })
      }
    }, 2600)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])
}
