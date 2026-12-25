'use client'

/** O servidor tropeçou ao abrir a página (o banco não respondeu, por exemplo): a sessão continua, é só tentar de novo. */
export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#0f0e0c] px-6 text-center text-[#ece5d8]">
      <div role="alert" className="flex max-w-sm flex-col items-center gap-5">
        <h1 className="text-[22px] font-semibold">O DEVO não respondeu</h1>
        <p className="text-[16px] leading-relaxed text-[#c9c1b2]">Sua sessão continua aberta. Tente de novo em alguns segundos.</p>
        <button type="button" onClick={() => { reset(); window.location.reload() }} className="min-h-11 rounded-sm border border-[#b9a26a] px-6 text-[16px] text-[#ece5d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3cf98]">
          Tentar de novo
        </button>
      </div>
    </main>
  )
}
