'use client'

import { useEffect } from 'react'

/**
 * Suspensão ou banimento com o jogo aberto: o servidor já não responde a nenhuma rota (401). Na primeira recusa, esta guarda
 * pergunta se foi isso e leva ao aviso. Sem perguntas de tempo em tempo: as próprias telas já conversam com o servidor.
 */
export function GuardaConta() {
  useEffect(() => {
    const antes = window.fetch
    let em = 0
    const guarda: typeof fetch = async (...a) => {
      const r = await antes(...a)
      if (r.status === 401 && Date.now() - em > 10_000) {
        const url = new URL(typeof a[0] === 'string' ? a[0] : a[0] instanceof URL ? a[0].href : a[0].url, window.location.href)
        if (url.origin === window.location.origin && url.pathname.startsWith('/api/') && !url.pathname.startsWith('/api/auth')) {
          em = Date.now()
          antes('/api/conta')
            .then((x) => (x.ok ? x.json() : null))
            .then((x: { fora?: boolean } | null) => x?.fora && window.location.replace(window.location.pathname.startsWith('/v3') ? '/conta?v=3' : '/conta'))
            .catch(() => {})
        }
      }
      return r
    }
    window.fetch = guarda
    return () => {
      if (window.fetch === guarda) window.fetch = antes
    }
  }, [])
  return null
}
