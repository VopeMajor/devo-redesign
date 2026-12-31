'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { GameProps, Guardado, RoomPoll } from '@/lib/devo/arcade/client'
import { isMuted } from '@/lib/devo/audio'
import { GAMES } from '@/lib/devo/arcade/games'
import { liveChannelFor } from '@/lib/devo/arcade/reactions'
import { useDevo } from '../state/devo-store'
import { useDeadlyVotes } from '../system/use-deadly-votes'
import { useBackHandler } from '../use-back-handler'
import { roomOutcome, startOffset } from './use-room'

/** O que a página da partida (public/v3/partida/partida.js) encontra aqui fora. */
type Ponte = {
  partida: { jogo: string; treino: boolean; oponente: string; pid?: string; /** treino: qual dos três Javalis */ forca?: number; lado: 'a' | 'b'; semente: number; largada: number; desvio: number; sala?: string; canal: string; som: boolean; /** o que a pessoa já escolheu na conta (tabuleiro, exércitos, gráficos) */ ajustes: Record<string, string>; /** a própria foto, se tiver */ foto: string | null }
  /** a página ficou de pé */
  pronto: () => void
  /** o servidor entregou Tempo nesta resposta: entra já. Ele zera o pendente ao entregar, então toda resposta conta, até a atrasada */
  credita: (ms: number) => void
  acaba: (r: RoomPoll | null, treino?: { result: 'win' | 'loss' | 'draw'; score: number; oppScore: number; stats: Record<string, number> }) => void
  /** `guardado`: não é desistência, o resultado ainda vai sair; `fechada`: a sala deixou de existir */
  sai: (guardado?: Guardado) => void
  /** a página põe aqui o que fazer quando o voltar do aparelho é apertado */
  volta?: () => void
}

const ESPERA_MS = 15_000

/**
 * A partida com o visual novo, numa página só dela por cima da Sala (a mesma no visual antigo e no Sistema v3).
 * Ela fala direto com `/api/arcade`; daqui só recebe quem joga e devolve o resultado.
 */
export function PartidaQuadro({ start, settings, onFinish, onQuit }: GameProps) {
  const { dispatch } = useDevo()
  const { record } = useDeadlyVotes()
  const conta = useRef({ ajustes: settings, foto: null as string | null })
  conta.current = { ajustes: settings, foto: record?.avatarVersion ? `/api/record/avatar?v=${record.avatarVersion}` : null }
  const quadro = useRef<HTMLIFrameElement>(null)
  const ponte = useRef<Ponte | null>(null)
  const [estado, setEstado] = useState<'abre' | 'pronto' | 'falhou'>('abre')
  const [vez, setVez] = useState(0)
  const [demora, setDemora] = useState(false)
  const fora = useRef({ onFinish, onQuit })
  fora.current = { onFinish, onQuit }

  // a ponte existe antes de a página carregar: o `src` só entra no efeito
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    const p: Ponte = {
      partida: {
        jogo: start.gameId,
        treino: !start.roomId,
        oponente: start.opponent.name,
        pid: start.opponent.pid,
        forca: start.opponent.rating,
        lado: start.side ?? 'a',
        semente: start.seed,
        largada: start.startedAt,
        desvio: startOffset(start),
        sala: start.roomId,
        canal: liveChannelFor(start),
        som: !isMuted(),
        ...conta.current,
      },
      pronto: () => {
        setEstado('pronto')
        quadro.current?.contentWindow?.focus()
      },
      credita: (ms) => dispatch({ type: 'ADD_TIME', ms }),
      acaba: (r, treino) => {
        if (!r) return fora.current.onFinish({ ...treino!, bonus: 0, bonusLabel: '' })
        const o = roomOutcome(r)
        fora.current.onFinish({ ...o, finish: o.finish && { ...o.finish, timeDeltaMs: 0 } })
      },
      sai: (guardado) => fora.current.onQuit(guardado),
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
    const d = window.setTimeout(() => setDemora(true), 5000)
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(d)
      setDemora(false)
    }
  }, [estado, vez])

  useBackHandler(true, () => ponte.current?.volta?.())
  const denovo = useCallback(() => {
    setVez((v) => v + 1)
    setEstado('abre')
  }, [])

  // no v3 a cortina da Sala continua à vista enquanto a página abre (components/v3/v3.css)
  const fundo = estado === 'abre' ? 'partida-abrindo bg-[#100f0d]' : 'bg-[#100f0d]'
  return (
    <div className={`relative h-full w-full overflow-hidden ${fundo}`}>
      {src && estado !== 'falhou' && (
        <iframe
          key={vez}
          ref={quadro}
          src={src}
          title={`Partida de ${GAMES[start.gameId]?.name ?? start.gameId}`}
          allow="autoplay"
          className="absolute inset-0 h-full w-full border-0"
          style={{ visibility: estado === 'pronto' ? 'visible' : 'hidden' }}
        />
      )}
      {estado === 'abre' && (
        <div data-carregando="" className="absolute inset-0 grid place-content-center justify-items-center gap-5 bg-[#100f0d] p-6 text-center text-[17px] font-semibold text-[#f6ecce]">
          <p role="status">Abrindo a partida…</p>
          {demora && start.roomId && <p>Desistir agora conta como derrota.</p>}
          {demora && (
            <button type="button" onClick={() => onQuit()} className="min-h-12 rounded-md border-2 border-[#f6ecce] bg-[#100f0d] px-6 text-[16px] font-bold">
              {start.roomId ? 'Desistir da partida' : 'Sair'}
            </button>
          )}
        </div>
      )}
      {estado === 'falhou' && (
        <div role="alertdialog" aria-label="A partida não abriu" className="absolute inset-0 grid place-content-center justify-items-center gap-5 p-6 text-center text-[#f6ecce]">
          <p className="text-[19px] font-semibold">A partida não abriu. Verifique a conexão.{start.roomId && ' Desistir agora conta como derrota.'}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" autoFocus onClick={denovo} className="min-h-12 rounded-md bg-[#f6ecce] px-6 text-[16px] font-bold text-[#100f0d]">
              Tentar de novo
            </button>
            <button type="button" onClick={() => onQuit()} className="min-h-12 rounded-md border-2 border-[#f6ecce] px-6 text-[16px] font-bold">
              {start.roomId ? 'Desistir' : 'Sair'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
