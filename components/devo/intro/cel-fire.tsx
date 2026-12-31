import { cn } from '@/lib/utils'

/** Uma faixa de fogo: a folha tem três quadros empilhados e desliza um por vez (só transform, nada é redesenhado). */
function Faixa({ className, atraso = '0s' }: { className?: string; atraso?: string }) {
  return (
    <div className={cn('absolute bottom-0 left-1/2 aspect-[1360/294] overflow-hidden', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/prologue/fogo.webp"
        alt=""
        draggable={false}
        className="block h-[300%] w-full max-w-none animate-[pr-fogo_0.39s_steps(3)_infinite] motion-reduce:animate-none"
        style={{ animationDelay: atraso }}
      />
    </div>
  )
}

/**
 * Chamas pintadas como célula de anime (contorno de tinta, três tons, três quadros), em dois planos: o de trás maior e
 * mais escuro, o da frente aceso. Fonte: docs/redesign/v3/art-pass-31-12/fogo.
 * Cores: as ORIGINAIS (vermelho, laranja, âmbar, amarelo), pedidas pelo dono (DIRECAO-3 §9, 16/10):
 * "as chamas da cutscene inicial devem ser da mesma cor de antes".
 */
export function CelFire({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden', className)}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_90%_at_50%_100%,rgba(255,90,20,0.45),transparent_70%)]" />
      <Faixa className="h-[max(72%,27vw)] -translate-x-1/2 translate-y-[4%] -scale-x-100 brightness-[.62]" atraso="-0.2s" />
      <Faixa className="h-[max(50%,24vw)] -translate-x-1/2 translate-y-[22%] max-sm:-translate-x-[58%] max-sm:translate-y-[8%]" />
    </div>
  )
}
