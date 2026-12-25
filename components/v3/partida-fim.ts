import type { Guardado, MatchFinish } from '@/lib/devo/arcade/client'

/** Como a partida acabou, do jeito que a Sala de Jogos do quadro conta (public/v3/telas/jogos.js). */
export type FimDePartida =
  | { tipo: 'fim'; r: 'win' | 'loss' | 'draw'; sc: number; so: number; pts: number; ganho: number; bonus: number; semana: number; pos: number | null; curta: boolean }
  | { tipo: 'saiu' | 'falha'; guardado?: Guardado }

export function contaFim(f: MatchFinish, so: number, modo: string): FimDePartida {
  return { tipo: 'fim', r: f.result, sc: f.score, so, pts: f.awarded, ganho: f.timeGainMin, bonus: f.reward?.score ?? 0, semana: f.weekScore, pos: f.rank, curta: modo === 'casual' && !f.awarded }
}
