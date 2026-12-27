import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { carregaCartas } from '@/lib/devo/cartas-criadas-server'
import { getCharacterName } from '@/lib/devo/character-server'
import { DevoExperience } from '@/components/devo/devo-experience'
import { db } from '@/lib/db'
import { playerSaves } from '@/lib/db/schema'
import { comTempo, contaDaSessao } from '@/lib/devo/moderacao-server'
import { sanitizeSave, type SaveData } from '@/lib/devo/save'
import { chegouAoSistema, v3Aberto } from '@/lib/devo/v3-acesso'

async function loadSave(playerId: string): Promise<SaveData | null> {
  try {
    const [row] = await db.select({ data: playerSaves.data }).from(playerSaves).where(eq(playerSaves.playerId, playerId)).limit(1)
    return row ? await comTempo(playerId, sanitizeSave(row.data)) : null
  } catch {
    return null
  }
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const conta = await contaDaSessao()
  // advertência por ler, suspensão ou banimento: antes de tudo, o aviso (app/conta)
  if (conta?.medida) redirect('/conta')
  const player = conta?.player ?? null
  const [save, characterName] = player ? await Promise.all([loadSave(player.id), getCharacterName(player.id)]) : [null, null]
  // v3 aberto a todos: quem já joga entra direto nele. `?capa` mostra a página inicial (Sair) e `?antigo`, o jogo de antes
  const q = await searchParams
  const aberto = v3Aberto()
  if (aberto && chegouAoSistema(save) && !('capa' in q) && !('antigo' in q)) redirect('/v3')
  return <DevoExperience v3={aberto} cartas={player ? await carregaCartas() : []} conta={player?.id ?? null} initialPlayerName={player?.name ?? null} initialCharacterName={characterName} initialSave={save} />
}
