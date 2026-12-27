/**
 * O salão do relógio da abertura e do tutorial: o MESMO quadro da cena 3D, guardado como imagem (já com a luz, a vinheta e
 * o tom de mármore). A cena 3D rodando atrás das falas custava dez vezes mais que todo o resto da abertura junto e travava
 * celulares e computadores simples. A câmera ainda respira devagar (só transform, sem custo).
 */
export function SalaoRelogio({ arte }: { arte: 'salao' | 'voz' }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#070708]">
      <div className="en-cam-far absolute -inset-[2%]">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={`/images/prologue/${arte}-cel.webp`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/images/prologue/${arte}-pc.webp`} alt="" decoding="async" className="size-full object-cover" />
        </picture>
      </div>
    </div>
  )
}
