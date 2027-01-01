'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { playSfx } from '@/lib/devo/audio'
import { cn } from '@/lib/utils'
import { GlyphArrow, GlyphDiamond, toRoman } from '../kit/glyphs'
import { SoundToggle } from '../shared/sound-toggle'

/**
 * Peças de visual novel do DEVO (prólogo e tutorial): máquina de escrever com pausas de pontuação,
 * caixa de diálogo com placa do falante, indicador de avanço, escolhas em tiras e barra superior.
 * Candidatas ao kit (ver relatório da área ENTRADA).
 */

/** Pausa extra depois de pontuação: o texto "respira" como fala, não como impressora. */
function pauseAfter(ch: string | undefined) {
  if (!ch) return 0
  if (ch === '…') return 320
  if ('.!?'.includes(ch)) return 220
  if (',;:'.includes(ch)) return 110
  return 0
}

/** O estado da fala na tela: só "terminou de escrever". Quem escreve letra por letra é o `Digitando`. */
export function useTypewriter(text: string) {
  const [pronto, setPronto] = useState<string | null>(null)
  const done = !text || pronto === text
  const finish = useCallback(() => setPronto(text), [text])
  return { done, finish }
}

/**
 * A máquina de escrever. Só ESTE pedacinho se redesenha a cada letra: a cena, o retrato e a caixa ficam quietos
 * (antes a tela inteira era refeita 36 vezes por segundo). O texto que falta já ocupa o lugar dele, invisível: a caixa
 * nasce do tamanho final e nada pula enquanto a pessoa lê.
 */
export function Digitando({
  text,
  done,
  onDone,
  charMs = 28,
  cursor = 'bg-dv-porcelain',
  rico,
}: {
  text: string
  done: boolean
  onDone: () => void
  charMs?: number
  /** Cor do cursor. */
  cursor?: string
  /** Texto com marcas: desenha as primeiras `n` letras (o texto sem marcas é o `text`). */
  rico?: (n: number) => ReactNode
}) {
  const [state, setState] = useState({ text, shown: 0 })
  const shown = done ? text.length : state.text === text ? state.shown : 0
  const marca = useRef<HTMLSpanElement>(null)
  const fim = useRef(onDone)
  useEffect(() => {
    fim.current = onDone
  })
  useEffect(() => {
    if (done) return
    if (shown >= text.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fim.current()
      return
    }
    const prev = text[shown - 1]
    const next = text[shown]
    const id = window.setTimeout(
      () => {
        setState({ text, shown: shown + 1 })
        if (shown % 3 === 0 && next !== ' ') playSfx('type')
      },
      charMs + (next === ' ' ? pauseAfter(prev) : 0),
    )
    return () => window.clearTimeout(id)
  }, [shown, done, text, charMs])
  // fala mais alta que a caixa: o rolo acompanha a linha que está sendo escrita
  useEffect(() => {
    const m = marca.current
    const rolo = m?.closest('.devo-scroll')
    if (!m || !rolo || done || rolo.scrollHeight <= rolo.clientHeight + 2) return
    const falta = m.getBoundingClientRect().bottom + 6 - rolo.getBoundingClientRect().bottom
    if (shown < 2 || Math.abs(falta) > 8) rolo.scrollTop += falta
  }, [shown, done])
  const risco = !done && <span ref={marca} aria-hidden="true" className={cn('absolute ml-0.5 mt-1 inline-block h-4 w-[2px] animate-dv-blink', cursor)} />
  if (rico)
    return (
      <span className="grid">
        <span aria-hidden="true" className="invisible col-start-1 row-start-1">
          {rico(text.length)}
        </span>
        <span className="col-start-1 row-start-1">
          {rico(shown)}
          {risco}
        </span>
      </span>
    )
  return (
    <>
      {text.slice(0, shown)}
      {risco}
      {!done && (
        <span aria-hidden="true" className="invisible">
          {text.slice(shown)}
        </span>
      )}
    </>
  )
}

export type PlateTone = 'cobalt' | 'gold' | 'void' | 'system'

/**
 * Placa do falante: negra com filete de aço e o nome em porcelana — a mesma para todos (rodada 2 ›
 * correção 6). O tom só muda o detalhe: a voz "???" tem o nome em aço; o sistema ganha um losango
 * ametista pequeno (o único acento frio da placa).
 */
const PLATE_NAME: Record<PlateTone, string> = {
  cobalt: 'text-dv-porcelain',
  gold: 'text-dv-porcelain',
  void: 'text-dv-gold-bright',
  system: 'text-dv-porcelain',
}

/** Placa do falante: paralelogramo inclinado que entra com corte a cada troca de falante. */
export function SpeakerPlate({ name, title, tone = 'cobalt', avatar }: { name: string; title?: string; tone?: PlateTone; avatar?: ReactNode }) {
  return (
    // Uma linha só, em qualquer largura: a placa não passa da caixa e o epíteto encurta com reticências
    // (antes quebrava em duas linhas a 360 px e cobria a primeira linha da fala).
    <span className="absolute -top-[22px] left-3 z-10 flex max-w-[calc(100%-1.5rem)] items-end gap-2" aria-hidden="true">
      {avatar && <span className="relative -mb-2 block w-12 shrink-0">{avatar}</span>}
      <span className="en-plate-in relative flex min-w-0 items-center bg-[linear-gradient(100deg,var(--dv-ink),var(--dv-ink-2)_55%,var(--dv-ink-3))] px-5 py-1.5 shadow-[4px_4px_0_rgba(0,0,0,0.55),inset_0_0_0_1px_rgba(186,176,159,0.5)]">
        {/* filete de aço: topo aceso, base em sombra */}
        <span className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,#6b6357,#ece5d8_40%,#bab09f_70%,#6b6357)]" />
        <span className="absolute inset-y-0 left-0 w-[3px] bg-[linear-gradient(180deg,#ece5d8,#bab09f_50%,#6b6357)]" />
        <span className="flex min-w-0 skew-x-[14deg] items-center gap-2.5 whitespace-nowrap">
          {tone === 'system' && <span className="size-1.5 shrink-0 rotate-45 bg-dv-amethyst shadow-[0_0_6px_rgb(var(--dv-amethyst-rgb)/0.8)]" />}
          <span className={cn('shrink-0 font-display text-[15px] font-semibold uppercase tracking-[0.18em]', PLATE_NAME[tone])}>{name}</span>
          {title && <span className="min-w-0 pr-1 font-body text-[13px] italic max-[359px]:hidden text-dv-text-3 max-sm:line-clamp-2 max-sm:whitespace-normal max-sm:text-balance max-sm:text-[11px] max-sm:leading-[1.05] sm:truncate">{title}</span>}
        </span>
      </span>
    </span>
  )
}

/** Indicador de avanço: losango que respira e seta que quica. Some enquanto o texto ainda escreve. */
export function AdvanceIndicator({ visible, label, tone = 'cobalt' }: { visible: boolean; label?: string; tone?: 'cobalt' | 'paper' | 'gold' }) {
  const color = tone === 'paper' ? 'text-dv-paper-ink' : tone === 'gold' ? 'text-dv-gold-bright' : 'text-dv-text-2'
  return (
    <span aria-hidden="true" className={cn('flex items-center gap-2 transition-opacity duration-[220ms]', visible ? 'opacity-100' : 'opacity-0', color)}>
      {label && <span className="dv-label text-[10px]">{label}</span>}
      <span className="en-bob relative grid size-4 place-items-center">
        <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">
          <path d="M2 5 L8 12 L14 5 Z" />
        </svg>
      </span>
    </span>
  )
}

/** Fundo de caixa de diálogo: ink com filete (gold/cobalt) e chanfro diagonal. */
/**
 * Rolo do texto da fala: falas longas não fazem a caixa crescer por cima da cena (no celular ela cobria o
 * retrato, o título e os painéis). Altura limitada; o texto rola por dentro e fica ancorado na última linha
 * enquanto é digitado (coluna invertida: a rolagem nasce no fim).
 */
export function FalaRolo({ children, className, como = 'span' }: { children: ReactNode; className?: string; como?: 'span' | 'div' }) {
  const Caixa = como
  return (
    <Caixa className={cn('devo-scroll flex max-h-[min(32dvh,15rem)] flex-col-reverse overflow-y-auto overscroll-contain', className)}>
      <Caixa className="block">{children}</Caixa>
    </Caixa>
  )
}

export function DialogueShell({
  tone = 'gold',
  className,
  children,
  style,
}: {
  tone?: 'gold' | 'cobalt' | 'neutral'
  className?: string
  children: ReactNode
  style?: CSSProperties
}) {
  // Filete de aço champanhe (todas as caixas: uma linguagem só). `cobalt` mantém o aço com um
  // toque de ametista no canto; `neutral` é só a linha cinza.
  const line =
    tone === 'neutral'
      ? 'bg-dv-line-strong'
      : tone === 'cobalt'
        ? 'bg-[linear-gradient(135deg,#ece5d8,#6b6357_30%,#bab09f_62%,#5f584d_88%,var(--dv-amethyst))]'
        : 'bg-[linear-gradient(135deg,#ece5d8,#6b6357_30%,#bab09f_62%,#5f584d)]'
  return (
    <span className={cn('relative block', className)} style={{ '--dv-cut': '16px', ...style } as CSSProperties}>
      <span aria-hidden="true" className={cn('dv-cut-diag absolute inset-0', line)} />
      {/* vidro negro OPACO (sem backdrop-blur: no meio de uma transição ele deixava a caixa bege e borrada) */}
      <span
        aria-hidden="true"
        className="dv-cut-diag absolute inset-px bg-[linear-gradient(180deg,var(--dv-ink-3),var(--dv-ink-2)_45%,var(--dv-ink))]"
        style={{ '--dv-cut': '15.6px' } as CSSProperties}
      />
      <span aria-hidden="true" className="absolute inset-x-[12%] top-px h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <span className="relative block">{children}</span>
    </span>
  )
}

/**
 * Escolha como tira: índice romano de impacto, texto em serifa, entra em cascata pela direita.
 * Estados: hover/foco (o filete acende e o texto avança), pressionado, ação (itálico + selo).
 * A tira é reta e NÃO se mexe com o cursor em cima: se ela anda, o cursor cai fora na beirada e a borda fica piscando.
 */
export function ChoiceStrip({
  index,
  label,
  onClick,
  muted = false,
  action = false,
  delay = 0,
  marcada,
}: {
  /** Opção que só marca (a confirmação vem num botão à parte). */
  marcada?: boolean
  index: number
  label: string
  onClick: () => void
  muted?: boolean
  action?: boolean
  delay?: number
}) {
  return (
    <div className="animate-dv-slide-left" style={{ animationDelay: `${delay}ms` }}>
    <button
      type="button"
      role={marcada === undefined ? undefined : 'radio'}
      aria-checked={marcada}
      onClick={onClick}
      onMouseEnter={() => playSfx('hover')}
      style={{ '--dv-cut': '12px' } as CSSProperties}
      className={cn(
        'group dv-focus relative isolate flex min-h-12 w-full items-stretch text-left active:brightness-125',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'dv-cut-diag absolute inset-0 -z-10 transition-colors duration-[220ms]',
          muted ? 'bg-dv-line-strong' : marcada ? 'bg-[linear-gradient(100deg,#ece5d8,#bab09f_50%,#6b6357)]' : 'bg-[linear-gradient(100deg,color-mix(in_oklab,var(--dv-porcelain)_45%,transparent),color-mix(in_oklab,var(--dv-porcelain)_15%,transparent))] group-hover:bg-[linear-gradient(100deg,#ece5d8,#bab09f_50%,#6b6357)] group-focus-visible:bg-[linear-gradient(100deg,#ece5d8,#bab09f_50%,#6b6357)]',
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'dv-cut-diag absolute inset-px -z-10 overflow-hidden transition-colors duration-[220ms]',
          muted ? 'bg-dv-ink' : 'bg-[linear-gradient(90deg,var(--dv-ink-3),var(--dv-ink-2)_40%,var(--dv-ink))] group-hover:bg-[linear-gradient(90deg,var(--dv-ink-4),var(--dv-ink-2)_60%)] group-hover:shadow-[inset_3px_0_0_var(--dv-amethyst)] group-focus-visible:shadow-[inset_3px_0_0_var(--dv-amethyst)]',
        )}
        style={{ '--dv-cut': '11.6px' } as CSSProperties}
      />
      <span
        aria-hidden="true"
        className={cn(
          marcada && 'text-dv-gold-bright',
          'flex w-12 shrink-0 items-center justify-center font-impact text-[22px] font-semibold leading-none -skew-x-[8deg] transition-colors',
          muted ? 'text-dv-text-3' : 'text-dv-gold group-hover:text-dv-gold-bright',
        )}
      >
        {muted ? <GlyphArrow className="size-5 skew-x-[8deg]" /> : marcada ? <GlyphDiamond className="size-4 skew-x-[8deg] text-dv-amethyst" filled /> : toRoman(index + 1)}
      </span>
      <span aria-hidden="true" className="my-2.5 w-px bg-dv-line-strong" />
      <span
        className={cn(
          'flex flex-1 items-center gap-2 py-2.5 pl-3.5 pr-4 font-body text-[16px] leading-snug transition-transform duration-[220ms] ease-out group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:translate-none motion-reduce:transition-none',
          muted ? 'font-display text-[13px] uppercase tracking-[0.24em] text-dv-text-2' : 'text-dv-text',
          action && 'italic text-dv-gold-bright',
        )}
      >
        {action && <span className="dv-label shrink-0 border border-dv-gold/50 px-1.5 py-0.5 text-[10px] not-italic text-dv-gold">Ação</span>}
        {label}
      </span>
    </button>
    </div>
  )
}

/** Cabeçalho das escolhas: quem fala + linha. */
export function ChoiceHeader({ children }: { children: ReactNode }) {
  return (
    <p className="dv-label animate-dv-fade flex items-center gap-2 text-[10px] text-dv-text-2">
      <GlyphDiamond className="size-2.5 text-dv-amethyst" filled />
      {children}
      <span className="h-px flex-1 bg-gradient-to-r from-dv-line-strong to-transparent" aria-hidden="true" />
    </p>
  )
}

/** Barra superior da encenação: capítulo à esquerda; som e "pular" à direita (discretos, ≥44px). */
export function VnTopBar({ chapter, skipLabel, onSkip }: { chapter: ReactNode; skipLabel: string; onSkip: () => void }) {
  return (
    <div className="dv-safe-top pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between bg-gradient-to-b from-black/70 to-transparent px-4 pb-8 [@media(max-height:520px)]:from-black/90 [@media(max-height:520px)]:via-black/70">
      <div className="pointer-events-auto min-w-0 flex-1 overflow-hidden pr-2 pt-3">{chapter}</div>
      <div className="pointer-events-auto flex shrink-0 items-center">
        <SoundToggle compact className="min-h-11 min-w-11 justify-center text-dv-text-2 hover:text-dv-text" />
        <button
          type="button"
          onClick={() => {
            playSfx('whoosh')
            onSkip()
          }}
          className="dv-focus group flex min-h-11 items-center gap-2 whitespace-nowrap px-2 font-mono text-[11px] uppercase tracking-[0.18em] text-dv-text-2 transition-colors hover:text-dv-text max-[359px]:px-1 max-[359px]:tracking-[0.04em]"
        >
          {skipLabel}
          <GlyphArrow className="size-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  )
}
