'use client'

import { useEffect, useRef } from 'react'

const PASSO = 2500
/** Ninguém mexe há dois minutos: pergunta mais devagar. */
const PASSO_PARADO = 7000
const PARADO_MS = 120_000
const SEM_BANCO = 5 * 60_000
/** Mais tempo que isto sem perguntar (aba escondida, celular dormindo): os sinais do meio já passaram, então relê tudo. */
const LACUNA = 15_000
export const TODOS = ['votos', 'corporacoes', 'salao', 'jogos', 'calendario', 'config', 'conflito', 'mesa', 'gente', 'eu', 'tempo', 'sac', 'chat']

/** Pergunta por sinais novos (/api/sinais) com a página à vista e entrega os assuntos que mudaram, sem repetir. */
export function useSinais(aoMudar: (assuntos: Set<string>) => void) {
  const f = useRef(aoMudar)
  f.current = aoMudar
  useEffect(() => {
    let vivo = true
    let t = 0
    let indo = false
    let ultima = 0
    let toque = Date.now()
    const vistos = new Map<number, number>()
    const marca = (ms: number) => {
      window.clearTimeout(t)
      if (vivo) t = window.setTimeout(pergunta, ms)
    }
    async function pergunta() {
      if (!vivo || indo || document.hidden) return
      indo = true
      let espera = Date.now() - toque > PARADO_MS ? PASSO_PARADO : PASSO
      const corte = new AbortController()
      const limite = window.setTimeout(() => corte.abort(), 8000)
      try {
        const r = await fetch('/api/sinais', { cache: 'no-store', signal: corte.signal })
        const j = (await r.json().catch(() => null)) as { s?: [number, string][]; falta?: boolean } | null
        if (!r.ok || !j?.s) espera = r.status === 401 ? 60_000 : 12_000
        else if (j.falta) espera = SEM_BANCO
        else {
          const agora = Date.now()
          const novos = j.s.filter(([id]) => !vistos.has(id))
          for (const [id] of novos) vistos.set(id, agora)
          for (const [id, em] of vistos) if (agora - em > 60_000) vistos.delete(id)
          const lacuna = ultima > 0 && agora - ultima > LACUNA
          const primeira = !ultima
          ultima = agora
          const assuntos = new Set(lacuna ? TODOS : novos.map(([, a]) => a))
          if (vivo && !primeira && assuntos.size) f.current(assuntos)
        }
      } catch {
        espera = 12_000
      } finally {
        window.clearTimeout(limite)
        indo = false
        if (!document.hidden) marca(espera)
      }
    }
    const visivel = () => {
      if (document.hidden) return window.clearTimeout(t)
      toque = Date.now()
      marca(50)
    }
    /** O quadro avisa que alguém mexeu (os toques acontecem dentro dele). */
    const mexeu = () => {
      const estava = Date.now() - toque > PARADO_MS
      toque = Date.now()
      if (estava) marca(50)
    }
    marca(1500)
    document.addEventListener('visibilitychange', visivel)
    window.addEventListener('online', visivel)
    window.addEventListener('devo-mexeu', mexeu)
    window.addEventListener('pointerdown', mexeu, true)
    window.addEventListener('keydown', mexeu, true)
    return () => {
      vivo = false
      window.clearTimeout(t)
      document.removeEventListener('visibilitychange', visivel)
      window.removeEventListener('online', visivel)
      window.removeEventListener('devo-mexeu', mexeu)
      window.removeEventListener('pointerdown', mexeu, true)
      window.removeEventListener('keydown', mexeu, true)
    }
  }, [])
}
