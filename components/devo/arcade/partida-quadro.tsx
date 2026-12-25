'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { GameProps, RoomPoll } from '@/lib/devo/arcade/client'
import { isMuted } from '@/lib/devo/audio'
import { liveChannelFor } from '@/lib/devo/arcade/reactions'
import { useDevo } from '../state/devo-store'
import { useBackHandler } from '../use-back-handler'
import { roomOutcome, startOffset } from './use-room'

/** O que a página da partida (public/v3/partida/partida.js) encontra aqui fora. */
type Ponte = {
  partida: { jogo: string; treino: boolean; oponente: string; pid?: string; lado: 'a' | 'b'; semente: number; largada: number; desvio: number; sala?: string; canal: string; som: boolean }
  /** a página ficou de pé */
  pronto: () => void
  /** o servidor fechou a sala: o Tempo entra já, sem esperar o jogador ler o placar */
  fechou: (r: RoomPoll) => void
  acaba: (r: RoomPoll | null, treino?: { result: 'win' | 'loss' | 'draw'; score: number; oppScore: number; stats: Record<string, number> }) => void
  sai: () => void
  /** a página põe aqui o que fazer quando o voltar do aparelho é apertado */
  volta?: () => void
}

const ESPERA_MS = 15_000

/**
 * A partida com o visual novo, numa página só dela por cima da Sala (a mesma no visual antigo e no Sistema v3).
 * Ela fala direto com `/api/arcade`; daqui só recebe quem joga e devolve o resultado.
 */
export function PartidaQuadro({ start, onFinish, onQuit }: GameProps) {
  const { dispatch } = useDevo()
  const quadro = useRef<HTMLIFrameElement>(null)
  const ponte = useRef<Ponte | null>(null)
  const [estado, setEstado] = useState<'abre' | 'pronto' | 'falhou'>('abre')
  const [vez, setVez] = useState(0)
  const fora = useRef({ onFinish, onQuit })
  fora.current = { onFinish, onQuit }
  const pago = useRef(false)

  // a ponte existe antes de a página carregar: o `src` só entra no efeito
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    const credita = (r: RoomPoll) => {
      if (pago.current || !r.finish) return
      pago.current = true
      if (r.finish.timeDeltaMs) dispatch({ type: 'ADD_TIME', ms: r.finish.timeDeltaMs })
    }
    const p: Ponte = {
      partida: {
        jogo: start.gameId,
        treino: !start.roomId,
        oponente: start.opponent.name,
        pid: start.opponent.pid,
        lado: start.side ?? 'a',
        semente: start.seed,
        largada: start.startedAt,
        desvio: startOffset(start),
        sala: start.roomId,
        canal: liveChannelFor(start),
        som: !isMuted(),
      },
      pronto: () => {
        setEstado('pronto')
        quadro.current?.contentWindow?.focus()
      },
      fechou: credita,
      acaba: (r, treino) => {
        if (!r) return fora.current.onFinish({ ...treino!, bonus: 0, bonusLabel: '' })
        credita(r)
        const o = roomOutcome(r)
        fora.current.onFinish({ ...o, finish: o.finish && { ...o.finish, timeDeltaMs: 0 } })
      },
      sai: () => fora.current.onQuit(),
    }
    ponte.current = p
    ;(window as unknown as { DEVO_PARTIDA?: Ponte }).DEVO_PARTIDA = p
    setSrc(`/v3/partida?jogo=${start.gameId}`)
    return () => {
      const w = window as unknown as { DEVO_PARTIDA?: Ponte }
      if (w.DEVO_PARTIDA === p) delete w.DEVO_PARTIDA
    }
  }, [start, dispatch])

  useEffect(() => {
    if (estado !== 'abre') return
    const t = window.setTimeout(() => setEstado('falhou'), ESPERA_MS)
    return () => window.clearTimeout(t)
  }, [estado, vez])

  useBackHandler(true, () => ponte.current?.volta?.())
  const denovo = useCallback(() => {
    setVez((v) => v + 1)
    setEstado('abre')
  }, [])

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#100f0d]">
      {src && estado !== 'falhou' && (
        <iframe
          key={vez}
          ref={quadro}
          src={src}
          title="Partida"
          allow="autoplay"
          className="absolute inset-0 h-full w-full border-0"
          style={{ visibility: estado === 'pronto' ? 'visible' : 'hidden' }}
        />
      )}
      {estado === 'abre' && (
        <p data-carregando="" role="status" className="absolute inset-0 grid place-items-center text-[17px] font-semibold text-[#f6ecce]">
          Abrindo a partida…
        </p>
      )}
      {estado === 'falhou' && (
        <div role="alertdialog" aria-label="A partida não abriu" className="absolute inset-0 grid place-content-center justify-items-center gap-5 p-6 text-center text-[#f6ecce]">
          <p className="text-[19px] font-semibold">A partida não abriu. Verifique a conexão.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" autoFocus onClick={denovo} className="min-h-12 rounded-md bg-[#f6ecce] px-6 text-[16px] font-bold text-[#100f0d]">
              Tentar de novo
            </button>
            <button type="button" onClick={onQuit} className="min-h-12 rounded-md border-2 border-[#f6ecce] px-6 text-[16px] font-bold">
              {start.roomId ? 'Desistir' : 'Sair'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
