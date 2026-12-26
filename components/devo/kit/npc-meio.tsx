'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'
import { useFalaAncora } from './npc-anchor'

/**
 * Retrato de PLANO MÉDIO (abertura e tutorial): cabeça, ombros e tronco, com a caixa de fala cobrindo o corte.
 * Usa as artes de corpo do Sistema (/v3/herdeiro, /v3/melissa, /v3/gente/rato-*), as mesmas do Salão e das chamadas.
 *
 * `topo` e `base` são a janela mostrada (px da arte); `cx` é o meio da cabeça; `alt` é a altura da figura em relação às outras
 * (o rosto fica do mesmo tamanho). Quando falta espaço acima da caixa, a figura NÃO encolhe: ela desce para trás da caixa.
 */
type Arte = { w: number; h: number; topo: number; base: number; cx: number; alt: number; src: (pose: string) => string; poses: readonly string[]; bases?: Record<string, number> }
export const MEIO: Record<string, Arte> = {
  melissa: {
    w: 660, h: 660, topo: 14, base: 600, cx: 324, alt: 1, src: (p) => `/v3/melissa/${p}.webp`,
    poses: ['convite', 'sorriso', 'explica', 'preocupado', 'pensativo', 'confiante', 'surpreso', 'animado', 'apresenta', 'riso', 'timido', 'triste'],
  },
  herdeiro: {
    w: 800, h: 1200, topo: 4, base: 790, cx: 412, alt: 1.06, src: (p) => `/v3/herdeiro/${p}.webp`,
    poses: ['neutro', 'malicia', 'confiante', 'entediado', 'desdem', 'riso', 'sorriso', 'surpreso', 'trama'],
  },
  rato: {
    w: 420, h: 420, topo: 50, base: 418, cx: 232, alt: 0.8, src: (p) => `/v3/gente/rato-${p}.webp`,
    poses: ['sorriso', 'convite', 'malicia', 'apresenta', 'trama', 'desdem', 'segredo', 'confiante', 'surpreso', 'pensativo', 'irritado', 'triste'],
    // esta arte já esmaece embaixo: a janela acaba antes
    bases: { convite: 336 },
  },
}

export function NpcMeio({
  npc,
  pose,
  poses = [],
  fala,
  reserva = 60,
  solta = false,
  alt,
  className,
  outerClassName,
  silhueta = false,
}: {
  npc: string
  pose: string
  /** Expressões que o roteiro usa: ficam montadas e trocam por opacidade. */
  poses?: readonly string[]
  /** Caixa de fala (ou as escolhas): a figura fica em pé atrás dela. */
  fala: HTMLElement | null
  /** Faixa livre no alto (px): a barra de cima. */
  reserva?: number
  /** Atrás das escolhas não há caixa opaca: a base se dissolve. */
  solta?: boolean
  alt?: string
  className?: string
  outerClassName?: string
  /** Só o contorno, enquanto a pessoa se aproxima. */
  silhueta?: boolean | string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const pos = useFalaAncora(fala, ref, reserva)
  const a = MEIO[npc]
  if (!a) return null
  const certa = (p: string) => (a.poses.includes(p) ? p : a.poses[0])
  const atual = certa(pose)
  const lista = Array.from(new Set([...poses.map(certa), atual]))
  const altura = `calc(var(--meio-h) * ${a.alt})`
  // o que passa da faixa livre desce para trás da caixa, sem encolher ninguém
  const baixo = pos ? `min(${pos.bottom - (solta ? 70 : 14)}px, calc(${pos.bottom + pos.espaco}px - ${altura}))` : '0px'
  return (
    <div
      ref={ref}
      role={alt ? 'img' : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      className={cn('en-meio pointer-events-none absolute left-1/2', !pos && fala && 'opacity-0', outerClassName)}
      style={{ bottom: baixo, height: altura, aspectRatio: `${a.w} / ${a.base - a.topo}`, transform: `translateX(${((-a.cx / a.w) * 100).toFixed(2)}%)` }}
    >
      <div className={cn('relative size-full', className)}>
        <div className="en-respira absolute inset-0">
          {lista.map((p) => {
            const base = a.bases?.[p] ?? a.base
            const h = a.base - a.topo
            // janela recortada por clip (sem overflow): os braços abertos passam dos lados sem corte reto
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p}
                src={a.src(p)}
                alt=""
                draggable={false}
                decoding="async"
                className={cn('npc-pose absolute left-0 w-full max-w-none select-none transition-opacity duration-300', p === atual && !silhueta ? 'opacity-100' : 'opacity-0')}
                style={{ height: `${(a.h / h) * 100}%`, top: `${((a.base - base - a.topo) / h) * 100}%`, clipPath: `inset(0 0 ${(((a.h - base) / a.h) * 100).toFixed(2)}% 0)`, ...(solta ? { WebkitMaskImage: solto(a, base), maskImage: solto(a, base) } : null) }}
              />
            )
          })}
          {silhueta && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={a.src(atual)}
              alt=""
              draggable={false}
              className="absolute left-0 w-full max-w-none"
              style={{ height: `${(a.h / (a.base - a.topo)) * 100}%`, top: `${(-a.topo / (a.base - a.topo)) * 100}%`, filter: `brightness(0) ${typeof silhueta === 'string' ? silhueta : ''}` }}
            />
          )}
        </div>
      </div>
    </div>
  )
}

const solto = (a: Arte, base: number) => `linear-gradient(#000 ${(((base - (a.base - a.topo) * 0.34) / a.h) * 100).toFixed(1)}%, transparent ${((base / a.h) * 100).toFixed(1)}%)`

