'use client'

import { useEffect, useRef } from 'react'
import type { StageId } from '@/lib/devo/prologue-script'
import { cn } from '@/lib/utils'
import { cena, LENTAS, medir, type Pose, type Quadro } from './cenas'
import { carregar, desenhar, soltar, type Arte } from './desenho'

export const CENAS_TEATRO: StageId[] = ['rumor', 'kids', 'boy', 'girl', 'hands', 'omen', 'trip', 'fall', 'abyss', 'death', 'fire', 'rise']
const ALT: Partial<Record<StageId, string | [string, string]>> = {
  rumor: 'Um teatro de papel: a cortina se abre sobre uma floresta ensolarada',
  kids: 'Duas crianças de papel entram andando no palco',
  boy: 'O irmão caçula, de boina e roupa de marinheiro, dá um passo à frente',
  girl: 'A irmã, de laços vermelhos e vestido azul, estende o braço para o irmão',
  hands: 'Os dois irmãos de mãos dadas',
  omen: ['A cena perde a cor; uma sombra em forma de tesoura cresce no fundo', 'Uma mão com uma tesoura desce sobre as crianças'],
  trip: 'A tesoura golpeia o palco e o chão racha',
  fall: 'As crianças caem pela fenda',
  abyss: 'As duas crianças no fundo de um abismo escuro',
  death: 'A Morte, de cartola e relógio de bolso, estende a mão',
  fire: 'Fogo nasce na mão da Morte e toma a cena',
  rise: ['Duas mãos pequenas agarram a beira do abismo', 'Uma silhueta pequena sobe pela beira, se levanta e ergue a cabeça'],
}
/** O que se vê na cena, para o leitor de tela. */
export const altDaCena = (s: StageId, passo: number) => { const a = ALT[s]; return Array.isArray(a) ? a[Math.min(passo, 1)] : a }

/** O teatro de papel da abertura: um só laço de animação; toda troca de cena parte da pose em que o boneco está. */
export function TeatroPapel({ stage, passo, on }: { stage: StageId; passo: number; on: boolean }) {
  const tela = useRef<HTMLCanvasElement>(null)
  const alvo = useRef({ stage, passo, on })
  useEffect(() => { alvo.current = { stage, passo, on } }, [stage, passo, on])

  useEffect(() => {
    const c = tela.current
    const x = c?.getContext('2d', { alpha: false })
    if (!c || !x) return
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)')
    let arte: Arte | null = null, q: Quadro = medir(1, 1), raf = 0, antes = 0, T = 0, t = 0, vivo = true
    let chave = '', atual: Pose | null = null, de: Pose | null = null, sujo = true, lento = 0, muito = 0, escala = 2, mudou = true, foto: HTMLCanvasElement | null = null
    const medirTela = () => {
      const W = c.clientWidth, H = c.clientHeight
      if (!W || !H) return
      const d = Math.min(window.devicePixelRatio || 1, escala)
      c.width = Math.round(W * d); c.height = Math.round(H * d); q = { ...medir(W, H), d }; sujo = true
    }
    // só avisa: a tela muda de tamanho no começo do próximo quadro, junto com o desenho (sem piscar preto)
    const obs = new ResizeObserver(() => { mudou = true })
    obs.observe(c)
    const quadro = (agora: number) => {
      raf = requestAnimationFrame(quadro)
      const cru = Math.max(0, agora - antes), dt = Math.min(0.05, cru / 1000); antes = agora
      const { stage: s, passo: n, on: ligado } = alvo.current
      if (!arte || !ligado) return
      if (mudou) { mudou = false; medirTela(); foto = null }
      // aparelho fraco: baixa a definição antes de perder a fluidez
      // (30 quadros por segundo certinhos são economia de bateria, não lentidão: aí para em 1,5)
      if (cru < 200 && !document.hidden) {
        if (cru > 20) lento++; else if (lento > 0) lento -= 0.5
        if (cru > 40) muito++; else if (muito > 0) muito -= 0.5
        if (lento > 40 && escala > 1.5) { escala = 1.5; lento = 0; medirTela() } else if (muito > 40 && escala > 1) { escala = 1; muito = 0; medirTela() }
      }
      const k = `${s}:${n}`
      if (k !== chave) {
        de = chave ? atual : null; t = 0; sujo = true
        // modo calmo: nada desliza; a imagem de antes some sobre a pose final
        if (calmo.matches) { de = null; if (chave) { foto = document.createElement('canvas'); foto.width = c.width; foto.height = c.height; foto.getContext('2d')?.drawImage(c, 0, 0) } }
        chave = k
      }
      t += dt
      // parado muito tempo na mesma fala, o palco descansa
      T += dt * Math.max(0, Math.min(1, (32 - t) / 4))
      const parado = calmo.matches
      // (depois do descanso, nem redesenha: poupa bateria)
      if (!sujo && (t > 32 || (parado && t > 0.4))) return
      const p = cena(s, n, parado ? 60 : t, q)
      if (de) {
        const rapido = Math.min(1, t / 0.24), devagar = Math.min(1, t / 0.75), e1 = 1 - (1 - rapido) ** 3, e2 = 1 - (1 - devagar) ** 3
        for (const j in p) { const i = j as keyof Pose, e = LENTAS.includes(i) ? e2 : e1; if (de[i] !== p[i]) p[i] = de[i] + (p[i] - de[i]) * e }
        if (devagar >= 1) de = null
      }
      if (parado) p.treme = p.clarao = p.queda = 0
      atual = p
      const d = c.width / q.W
      x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'
      x.save()
      desenhar(x, arte, p, q, parado ? 0 : T)
      x.restore()
      if (foto) { const f = t / 0.2; if (parado && f < 1) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1 - f; x.drawImage(foto, 0, 0); x.globalAlpha = 1 } else foto = null }
      sujo = parado && t <= 0.4
    }
    void carregar().then((a) => { if (!vivo) return; arte = a; antes = performance.now(); raf = requestAnimationFrame(quadro) })
    return () => { vivo = false; cancelAnimationFrame(raf); obs.disconnect(); soltar() }
  }, [])

  return (
    <canvas
      ref={tela}
      role="img"
      aria-label={altDaCena(stage, passo)}
      aria-hidden={on ? undefined : true}
      data-teatro={`${stage}:${passo}`}
      className={cn('absolute inset-0 size-full transition-opacity duration-500 motion-reduce:duration-200', on ? 'opacity-100' : 'pointer-events-none opacity-0')}
    />
  )
}
