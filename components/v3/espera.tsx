'use client'

import '@/public/v3/espera/espera.css'
import './espera.css'
import { Noto_Serif } from 'next/font/google'
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react'

/**
 * A espera do Sistema: o mostrador de aço gravado (o mesmo metal das molduras) gira enquanto as coisas chegam e a íris se abre
 * quando ficam prontas. Uma miniatura embutida no estilo aparece na hora; a arte inteira (public/v3/espera) entra por cima assim que baixa.
 * O "Começar" do quadro usa os mesmos anéis, no mesmo lugar e tamanho (public/v3/telas/inicio.js).
 */
export type TemaEspera = 'escuro' | 'claro' | 'aparelho'
/** abre: esperando · parou: não respondeu · abriu: a íris abre e o "Começar" está logo atrás · solto: abre e some · some: só esmaece (chegou depois da falha) */
export type FaseEspera = 'abre' | 'parou' | 'abriu' | 'solto' | 'some'

const arq = (n: string, t: string, e: string) => `/v3/espera/${n}-${t}.${e}`
// a letra vem do próprio site, já pedida com a página: a frase não troca de desenho no meio da espera
const letra = Noto_Serif({ subsets: ['latin'], weight: '500', style: 'italic', display: 'swap' })

function Arte({ n, tema }: { n: string; tema: TemaEspera }) {
  const t = tema === 'escuro' ? 'escuro' : 'claro'
  return (
    <picture>
      {tema === 'aparelho' && <source media="(prefers-color-scheme: dark)" type="image/avif" srcSet={arq(n, 'escuro', 'avif')} />}
      {tema === 'aparelho' && <source media="(prefers-color-scheme: dark)" type="image/webp" srcSet={arq(n, 'escuro', 'webp')} />}
      <source type="image/avif" srcSet={arq(n, t, 'avif')} />
      <img src={arq(n, t, 'webp')} alt="" decoding="async" fetchPriority="high" draggable={false} />
    </picture>
  )
}

export function Mostrador({ tema }: { tema: TemaEspera }) {
  const caixa = useRef<HTMLDivElement>(null)
  const [inteira, setInteira] = useState(false)
  // a luz, a batida e a íris que respira só começam com a arte toda no lugar
  useEffect(() => {
    let vivo = true
    const imgs = [...(caixa.current?.querySelectorAll('img') ?? [])]
    void Promise.allSettled(imgs.map((i) => i.decode())).then((r) => vivo && /abre|parou/.test(caixa.current?.closest<HTMLElement>('.v3-espera')?.dataset.fase ?? '') && r.every((x) => x.status === 'fulfilled') && setInteira(true))
    return () => {
      vivo = false
    }
  }, [tema])
  return (
    <div className="es-d" ref={caixa} data-arte={inteira ? '' : undefined} aria-hidden="true">
      <i className="es-c" />
      <i className="es-v" />
      <span className="es-a">
        <Arte n="aro" tema={tema} />
      </span>
      <span className="es-l" data-giro="">
        <Arte n="luas" tema={tema} />
      </span>
      <i className="es-luz" />
      <span className="es-i">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <span key={k} style={{ '--k': k } as React.CSSProperties}>
            <Arte n="lamina" tema={tema} />
          </span>
        ))}
      </span>
      <span className="es-e" data-giro="">
        <Arte n="engrenagem" tema={tema} />
      </span>
      <span className="es-m">
        <Arte n="miolo" tema={tema} />
      </span>
      <i className="es-b" />
      <i className="es-p" />
    </div>
  )
}

/** A espera inteira: fundo, mostrador, o que está abrindo e, quando não abre, as saídas. */
export function Espera({ tema = 'escuro', fase = 'abre', texto, menor, z = 1, children, ref, role = 'status', className, ...r }: { tema?: TemaEspera; fase?: FaseEspera; texto: ReactNode; menor?: boolean; z?: number; ref?: Ref<HTMLDivElement> } & HTMLAttributes<HTMLDivElement>) {
  const saindo = fase === 'abriu' || fase === 'solto' || fase === 'some'
  return (
    <div {...r} ref={ref} className={`v3-espera ${tema}${menor ? ' menor' : ''}${className ? ` ${className}` : ''}`} data-fase={fase} role={role === 'status' ? undefined : role} aria-hidden={saindo || undefined} inert={saindo || undefined} style={{ '--z': z, ...r.style } as React.CSSProperties}>
      <i className="es-f" aria-hidden="true" />
      <Mostrador tema={tema} />
      <div className="es-t">
        <p role={role === 'status' ? 'status' : undefined} style={letra.style}>{texto}</p>
        {children}
      </div>
    </div>
  )
}
