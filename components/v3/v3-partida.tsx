'use client'

import { useEffect, useRef } from 'react'
import { arcadePost, type GameOutcome, type Guardado, leaveRoom, type MatchFinish, type MatchStart, type RoomPoll } from '@/lib/devo/arcade/client'
import type { GameId } from '@/lib/devo/arcade/games'
import { setArcadeAmbienceMuffled } from '@/lib/devo/audio'
import { liveChannelFor } from '@/lib/devo/arcade/reactions'
import { LiveMatchProvider } from '@/components/devo/arcade/live-match'
import { GAME_COMPONENTS } from '@/components/devo/arcade/game-loader'
import { MiniProfileHost } from '@/components/devo/arcade/mini-profile'
import { contaFim, type FimDePartida } from './partida-fim'

/**
 * A partida, por cima do Sistema: o jogo por dentro ainda é o da versão atual. A sala no servidor é quem decide o fim;
 * aqui só se monta o jogo, se avisa quem saiu e se entrega o resultado à tela que chamou.
 */
export default function V3Partida({ start, settings, onTempo, onFim }: { start: MatchStart; settings: Record<string, string>; onTempo: (ms: number) => void; onFim: (f: FimDePartida) => void }) {
  const Jogo = GAME_COMPONENTS[start.gameId as GameId]
  const acabou = useRef(false)
  const vivo = useRef(false)
  const tempo = useRef(onTempo)
  tempo.current = onTempo

  useEffect(() => {
    vivo.current = true
    setArcadeAmbienceMuffled(true)
    return () => {
      vivo.current = false
      setArcadeAmbienceMuffled(false)
      // a página trocou com a partida em curso: sai da sala em vez de deixar o abandono decidir
      window.setTimeout(() => {
        if (vivo.current || acabou.current || !start.roomId) return
        acabou.current = true
        leaveRoom(start.roomId).catch(() => {})
      })
    }
  }, [start])

  const fim = async (o: GameOutcome) => {
    if (acabou.current) return
    acabou.current = true
    if (o.finish) {
      if (o.finish.timeDeltaMs) onTempo(o.finish.timeDeltaMs)
      return onFim(contaFim(o.finish, o.oppScore, start.mode))
    }
    // treino: não vale nada, só fica registrado
    const manda = () => arcadePost<MatchFinish>({ action: 'finish', matchId: start.matchId, result: o.result, score: o.score, stats: o.stats })
    try {
      const f = await manda().catch((e: Error) => {
        if (e.name !== 'TypeError') throw e
        return manda()
      })
      onFim(contaFim(f, o.oppScore, start.mode))
    } catch (e) {
      // a primeira resposta se perdeu, mas o treino já estava registrado
      if (/já registrado/.test((e as Error).message)) return onFim({ tipo: 'fim', r: o.result, sc: o.score, so: o.oppScore, pts: 0, ganho: 0, bonus: 0, semana: 0, pos: null, curta: false })
      onFim({ tipo: 'falha' })
    }
  }

  const sai = (guardado?: Guardado) => {
    if (acabou.current) return
    acabou.current = true
    if (guardado) return onFim({ tipo: 'saiu', guardado })
    // o que estava para receber vem junto com a resposta de quem sai
    if (start.roomId) leaveRoom(start.roomId).then((r: RoomPoll) => r.finish?.timeDeltaMs && tempo.current(r.finish.timeDeltaMs)).catch(() => {})
    onFim({ tipo: 'saiu' })
  }

  return (
    <MiniProfileHost>
      <LiveMatchProvider channel={liveChannelFor(start)}>
        <Jogo start={start} settings={settings} onFinish={fim} onQuit={sai} />
      </LiveMatchProvider>
    </MiniProfileHost>
  )
}
