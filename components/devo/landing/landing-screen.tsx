'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { playSfx, preloadStart } from '@/lib/devo/audio'
import { enterFullscreen } from '@/lib/devo/fullscreen'
import { formatDuration } from '../hooks'
import { Button } from '../kit/button'
import { EntradaButton } from './entrada-button'
import { ScreenFrame } from '../kit/frame'
import { GlyphHourglass } from '../kit/glyphs'
import { SceneBackdrop, type SceneFocus } from '../kit/scene'
import { TimeDigits } from '../kit/time'
import { Divider, Kicker } from '../kit/typography'
import { SoundToggle } from '../shared/sound-toggle'
import { cn } from '@/lib/utils'
import { playerText } from '@/lib/devo/player-name'

const START_MS = 72 * 3600 * 1000
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Tela inicial — prova da identidade "Tribunal do Relógio".
 * O astrolábio 3D (preset `sigil`) é posicionado exatamente atrás do bloco `hero`, medido em tempo real.
 * Funções preservadas: Começar (sempre pede convite), Continuar, Sair, som, dica "toque para ouvir".
 */
export function LandingScreen({
  playerName,
  gender,
  canContinue,
  onStart,
  onContinue,
  onSignOut,
  fimDoTempo,
  outraConta,
  onOutraConta,
  trocandoConta,
  erroOutraConta,
  veiled = false,
}: {
  playerName: string | null
  /** Gênero do perfil (concordância da saudação). */
  gender?: string
  canContinue: boolean
  /** Uma camada (acesso) está aberta por cima: o conteúdo recua e só a cena fica. */
  veiled?: boolean
  onStart: () => void
  onContinue: () => void
  onSignOut?: () => void
  /** Quando o Tempo da conta acaba; sem conta, a capa mostra as 72 horas paradas. */
  fimDoTempo?: number
  /** Outra conta guardada neste aparelho (Owner e Anfitrião): voltar a ela sem digitar a senha. */
  outraConta?: string
  onOutraConta?: () => void
  trocandoConta?: boolean
  erroOutraConta?: string
}) {
  const [awake, setAwake] = useState(false)
  const [resta, setResta] = useState(START_MS)
  const mainRef = useRef<HTMLElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  // Estimativa para a primeira pintura (SSR) no celular; corrigida pela medição após hidratar.
  const [focus, setFocus] = useState<SceneFocus | undefined>({ x: 0.5, y: 0.25, size: 0.84 })

  useEffect(() => {
    preloadStart()
    const wake = () => setAwake(true)
    window.addEventListener('pointerdown', wake, { once: true })
    window.addEventListener('keydown', wake, { once: true })
    return () => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [])

  useEffect(() => {
    if (!fimDoTempo) return setResta(START_MS)
    const conta = () => setResta(Math.max(0, fimDoTempo - Date.now()))
    conta()
    const id = window.setInterval(conta, 1000)
    return () => window.clearInterval(id)
  }, [fimDoTempo])

  // Mede o hero para centralizar o astrolábio 3D (e o desenho de fallback) nele.
  useIso(() => {
    const main = mainRef.current
    const hero = heroRef.current
    if (!main || !hero) return
    const measure = () => {
      const m = main.getBoundingClientRect()
      const h = hero.getBoundingClientRect()
      if (!m.width || !m.height) return
      const d = Math.min(h.width * 0.94, h.height * 1.02)
      setFocus({
        x: (h.left - m.left + h.width / 2) / m.width,
        y: (h.top - m.top + h.height / 2) / m.height,
        size: d / Math.min(m.width, m.height),
      })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(main)
    ro.observe(hero)
    return () => ro.disconnect()
  }, [])

  return (
    <main ref={mainRef} className="en-root relative flex min-h-dvh flex-col overflow-hidden bg-dv-ink text-dv-text lg:h-dvh">
      <SceneBackdrop preset="sigil" intensity={0.9} focus={focus} dim={veiled ? 0.18 : 0.08} />
      {/* Paleta do mármore: a noite do astrolábio vira grafite (a cena perde quase toda a cor) e sobra
          só um halo violeta discreto atrás do sigilo — atmosfera, não fundo. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#808080] opacity-[0.82] mix-blend-saturation" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(${Math.round((focus?.size ?? 0.84) * 38)}vmin ${Math.round((focus?.size ?? 0.84) * 30)}vmin at ${((focus?.x ?? 0.5) * 100).toFixed(1)}% ${((focus?.y ?? 0.25) * 100).toFixed(1)}%, rgb(var(--dv-violet-rgb) / 0.16), transparent 70%)`,
        }}
      />
      <ScreenFrame tone="gold" className={cn('transition-opacity duration-[360ms]', veiled && 'opacity-0')} />

      {/* Barra superior: identidade do sistema + som */}
      <header inert={veiled} className={cn('dv-safe-top relative z-20 flex items-center justify-between px-7 pt-3 transition-opacity duration-[360ms]', veiled && 'pointer-events-none opacity-0')}>
        <p className="dv-label animate-dv-fade text-[11px] text-dv-text-2">
          Devo<span className="text-dv-gold">.System</span>
        </p>
        <SoundToggle compact className="-mr-2 min-h-11 min-w-11 justify-center text-dv-gold/80 hover:text-dv-gold-bright" />
      </header>

      <div
        // Com o documento de acesso aberto por cima, o conteúdo recua e só a cena fica (continuidade).
        inert={veiled}
        aria-hidden={veiled || undefined}
        className={cn(
          'relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-7 pb-[max(env(safe-area-inset-bottom),1.25rem)] transition-[opacity,transform,filter] duration-[360ms] ease-[var(--dv-ease-in)] lg:flex-row lg:gap-16 lg:px-16',
          veiled && 'pointer-events-none translate-y-4 opacity-0 blur-[2px]',
        )}
      >
        {/* Hero: o astrolábio 3D fica atrás deste bloco. */}
        <div ref={heroRef} className="relative flex min-h-[210px] [@media(max-width:1023px)_and_(max-height:760px)]:min-h-[88px] w-full flex-1 items-end justify-center lg:h-full lg:min-h-0 lg:items-center">
          <span className="sr-only">Símbolo do Deadly Vote: estrela de quatro pontas atravessada por uma órbita, dentro de um astrolábio</span>
        </div>

        <section className="flex w-full max-w-sm shrink-0 flex-col items-center text-center lg:max-w-md">
          {/* 0–200ms: kicker */}
          <Kicker tone="gold" className="animate-dv-fade justify-center [animation-delay:60ms]">
            A verdade é um voto
          </Kicker>

          {/* 150–500ms: título-marca em dois cortes + faixa cobalto + brilho que atravessa */}
          <h1 className="relative mt-3 flex flex-col items-center">
            <span className="animate-dv-cut-in block font-serif text-[62px] [@media(max-width:1023px)_and_(max-height:690px)]:text-[50px] font-medium uppercase leading-[0.84] tracking-[0.02em] text-dv-text [animation-delay:150ms] [text-shadow:0_4px_30px_color-mix(in_oklab,var(--dv-ink)_90%,transparent)] lg:text-[96px]">
              Deadly{' '}
            </span>
            <span className="relative block overflow-visible">
              {/* veio de mármore cinza atrás de "VOTE" (era faixa índigo) */}
              <span
                aria-hidden="true"
                className="en-band-in absolute -inset-x-8 bottom-[22%] top-[44%] [animation-delay:300ms] [mask-image:linear-gradient(90deg,transparent,#000_20%,#000_80%,transparent)]"
              >
                <span className="dv-marble-dark absolute inset-0 opacity-90" />
                <span className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--dv-champagne)_30%,var(--dv-champagne-strong)_50%,var(--dv-champagne)_70%,transparent)] opacity-70" />
              </span>
              <span className="animate-dv-cut-in relative block font-serif text-[62px] [@media(max-width:1023px)_and_(max-height:690px)]:text-[50px] font-medium uppercase leading-[0.84] tracking-[0.02em] text-dv-text [animation-delay:230ms] [text-shadow:0_4px_30px_color-mix(in_oklab,var(--dv-ink)_70%,transparent)] lg:text-[96px]">
                Vote
              </span>
            </span>
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <span className="en-sweep absolute inset-y-0 left-0 w-1/4 bg-[linear-gradient(90deg,transparent,color-mix(in_oklab,var(--dv-gold-bright)_35%,transparent),transparent)] mix-blend-screen [animation-delay:520ms]" />
            </span>
            <span className="animate-dv-fade mt-3 flex items-center gap-3 font-sans text-[13px] font-medium uppercase tracking-[0.62em] text-dv-champagne [animation-delay:380ms]">
              <span aria-hidden="true" className="size-[5px] rotate-45 bg-dv-amethyst shadow-[0_0_8px_rgb(var(--dv-amethyst-rgb)/0.9)]" />
              <span className="translate-x-[0.31em]">Record System</span>
              <span aria-hidden="true" className="size-[5px] rotate-45 bg-dv-amethyst shadow-[0_0_8px_rgb(var(--dv-amethyst-rgb)/0.9)]" />
            </span>
            <span lang="ja" className="animate-dv-fade mt-1 block text-[11px] tracking-[0.3em] text-dv-text-3 [animation-delay:420ms] [@media(max-width:1023px)_and_(max-height:690px)]:hidden">
              デッドリーボート・記録
            </span>
          </h1>

          {/* 300ms+: conteúdo */}
          <p className="animate-dv-rise mt-3 text-balance font-serif text-[18px] italic leading-snug text-dv-text-2 [animation-delay:440ms]">
            O tempo é a vida. O jogo é a única fonte dela.
          </p>

          {playerName && (
            <p className="animate-dv-fade mt-2.5 whitespace-nowrap text-[11px] uppercase tracking-[0.12em] text-dv-text-3 [animation-delay:460ms] lg:tracking-[0.3em] [@media(max-width:1023px)_and_(max-height:760px)]:mt-0">
              {playerText('{Bem-vindo|Bem-vinda}', { gender })} de volta, <span className="relative -top-px inline-block max-w-[38vw] truncate align-middle leading-none text-dv-text lg:max-w-60">{playerName}</span>
              {onSignOut && (
                <>
                  {' · '}
                  <button type="button" onClick={onSignOut} className="dv-focus inline-flex min-h-11 items-center px-1 text-dv-text-3 underline-offset-4 hover:text-dv-text hover:underline">
                    Sair
                  </button>
                </>
              )}
            </p>
          )}
          {outraConta && (
            <button type="button" onClick={onOutraConta} aria-disabled={trocandoConta || undefined} className="dv-focus animate-dv-fade -mt-2 inline-flex min-h-11 max-w-full items-center px-2 text-[13px] text-dv-text-2 underline decoration-dv-line-strong underline-offset-4 hover:text-dv-text">
              {trocandoConta ? 'Entrando…' : `Entrar como ${outraConta}`}
            </button>
          )}
          <p role="alert" className="text-[13px] text-dv-text-2 empty:hidden">
            {erroOutraConta}
          </p>

          {/* Relógio do pulso: 72h — "bilhete" com filetes dourados que se abrem do centro. */}
          <div className="animate-dv-rise relative isolate mt-4 [@media(max-width:1023px)_and_(max-height:760px)]:mt-2 flex items-center gap-3 px-5 py-2 [animation-delay:500ms]">
            <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,transparent,color-mix(in_oklab,var(--dv-ink-2)_85%,transparent)_18%,color-mix(in_oklab,var(--dv-ink-2)_85%,transparent)_82%,transparent)]" />
            <span aria-hidden="true" className="en-rule-in absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--dv-champagne)_20%,var(--dv-champagne-strong)_50%,var(--dv-champagne)_80%,transparent)] opacity-80 [animation-delay:540ms]" />
            <span aria-hidden="true" className="en-rule-in absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,var(--dv-champagne)_20%,var(--dv-champagne-strong)_50%,var(--dv-champagne)_80%,transparent)] opacity-80 [animation-delay:600ms]" />
            <span aria-hidden="true" className="absolute -inset-x-6 -inset-y-3 -z-10 bg-[radial-gradient(closest-side,rgb(var(--dv-amethyst-rgb)/0.22),transparent)]" />
            <GlyphHourglass className="relative size-5 text-dv-gold" />
            <span className="dv-label relative text-[10px] text-dv-text-3">Pulso</span>
            <TimeDigits value={formatDuration(resta)} size="md" tone="champagne" label="Tempo no pulso" className="relative" />
          </div>

          {/* Ações por último. Só opacidade (sem transform): estáveis para toque e para o roteiro de captura. */}
          <div className="mt-5 [@media(max-width:1023px)_and_(max-height:760px)]:mt-3.5 flex w-full flex-col gap-3">
            <div className="animate-dv-fade [animation-delay:560ms]">
              <EntradaButton
                tone="porcelain"
                size="lg"
                block
                onMouseEnter={() => awake && playSfx('hover')}
                onClick={() => {
                  playSfx('whoosh')
                  enterFullscreen()
                  onStart()
                }}
              >
                Começar
              </EntradaButton>
            </div>
            <div className="animate-dv-fade [animation-delay:620ms]">
              <Button
                variant="secondary"
                size="lg"
                block
                disabled={!canContinue}
                onMouseEnter={() => awake && canContinue && playSfx('hover')}
                onClick={() => {
                  playSfx('click')
                  enterFullscreen()
                  onContinue()
                }}
              >
                Continuar
              </Button>
            </div>
          </div>

          <div className="animate-dv-fade mt-4 [@media(max-width:1023px)_and_(max-height:760px)]:hidden w-full max-w-[220px] [animation-delay:680ms]">
            <Divider variant="clock" tone="gold" className="opacity-70" />
          </div>
          <p className="dv-label animate-dv-fade mt-2 h-4 text-[10px] tracking-[0.2em] text-dv-text-3 [animation-delay:700ms]" aria-live="polite">
            {awake ? '' : 'Toque em qualquer lugar para ouvir'}
          </p>
        </section>
      </div>
    </main>
  )
}
