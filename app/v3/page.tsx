import { eq } from 'drizzle-orm'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { V3App } from '@/components/v3/v3-app'
import { db } from '@/lib/db'
import { playerSaves } from '@/lib/db/schema'
import { chegouAoSistema, podeVerV3, v3Aberto } from '@/lib/devo/v3-acesso'
import { carregaCartas } from '@/lib/devo/cartas-criadas-server'
import { getCharacterName } from '@/lib/devo/character-server'
import { comTempo, contaDaSessao } from '@/lib/devo/moderacao-server'
import { temaDaConta } from '@/lib/devo/tema-server'
import { sanitizeSave, type SaveData } from '@/lib/devo/save'
import { isStaff, normalizeCargo } from '@/lib/devo/cargos'
import { soDaEquipe, V3_CSS, V3_FONTES, V3_JS } from '@/lib/devo/v3-quadro'

/**
 * DEVO v3 (dono, 24/12/2026: "se der certo já publique"): o Sistema aprovado no protótipo
 * (docs/redesign/v3/prova-sistema), sobre o mesmo login, banco e regras do jogo. Aberto a todos em 25/12/2026
 * (lib/devo/v3-acesso.ts); o jogo anterior ainda abre em /?antigo. Plano: docs/redesign/v3/PLANO-PASSAGEM.md.
 */
export const metadata: Metadata = { title: 'DEVO', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

async function loadSave(playerId: string): Promise<SaveData | null> {
  try {
    const [row] = await db.select({ data: playerSaves.data }).from(playerSaves).where(eq(playerSaves.playerId, playerId)).limit(1)
    return row ? await comTempo(playerId, sanitizeSave(row.data)) : null
  } catch {
    return null
  }
}

export default async function V3Page() {
  const conta = await contaDaSessao()
  if (conta?.medida) redirect('/conta?v=3')
  const player = conta?.player
  if (!player || !podeVerV3(player.role)) redirect('/')
  const [save, characterName, tema, cartas] = await Promise.all([loadSave(player.id), getCharacterName(player.id), temaDaConta(player.id), carregaCartas()])
  // com o v3 aberto a todos, quem ainda não fez o prólogo e o tutorial começa por eles
  if (v3Aberto() && !chegouAoSistema(save)) redirect('/')
  const equipe = isStaff(normalizeCargo(player.role))
  return (
    <>
      {/* o quadro só entra depois das primeiras respostas do servidor: os arquivos dele já vêm vindo enquanto isso */}
      <link rel="stylesheet" href={V3_FONTES} />
      {V3_CSS.filter((f) => equipe || !soDaEquipe(f)).map((f) => (
        <link key={f} rel="prefetch" as="style" href={f} />
      ))}
      {V3_JS.filter((f) => equipe || !soDaEquipe(f)).map((f) => (
        <link key={f} rel="prefetch" as="script" href={f} />
      ))}
      <V3App capa={v3Aberto()} tema={tema} cartas={cartas} conta={player.id} initialPlayerName={player.name} initialCharacterName={characterName} initialSave={save} />
    </>
  )
}
