'use client'

import { useCallback } from 'react'
import { STARTER_APPS, useDevo } from '@/components/devo/state/devo-store'
import { isSistema, SISTEMAS as SISTEMAS_JOGO } from '@/components/devo/progressao/sistemas-ids'
import { useAcesso as useAcessoSistemas } from '@/components/devo/progressao/use-acesso'
import type { AppId } from '@/lib/devo/types'

/** O motivo da trava de um sistema para este jogador (null = pode abrir). O servidor decide; Owner e Anfitrião veem tudo. */
export function useTravaDe() {
  const acesso = useAcessoSistemas()
  return useCallback(
    (id: string): string | null => {
      const s = SISTEMAS_JOGO.find((x) => x.id === id)
      if (!s || !acesso.eu) return null
      return s.flag && acesso.liberado(s.flag) ? null : s.trava
    },
    [acesso],
  )
}

/** Abrir um sistema conta para o progresso: o Galo visita quem explora e entrar na Sala de Trocas é metade do que revela a Sala de Jogos. */
export function useMarcaVisto() {
  const { dispatch } = useDevo()
  return useCallback(
    (id: string, trava: string | null) => {
      if (isSistema(id) && !trava) dispatch({ type: 'SEE_SYSTEM', id })
      if ((STARTER_APPS as string[]).includes(id)) {
        dispatch({ type: 'SEE_APP', appId: id as AppId })
        dispatch({ type: 'READ_APP', appId: id as AppId })
      }
    },
    [dispatch],
  )
}
