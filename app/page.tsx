import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { getCharacterName } from '@/lib/devo/character-server'
import { DevoExperience } from '@/components/devo/devo-experience'
import { db } from '@/lib/db'
import { playerSaves } from '@/lib/db/schema'
import { comTempo, contaDaSessao } from '@/lib/devo/moderacao-server'
import { sanitizeSave, type SaveData } from '@/lib/devo/save'

async function loadSave(playerId: string): Promise<SaveData | null> {
  try {
    const [row] = await db.select({ data: playerSaves.data }).from(playerSaves).where(eq(playerSaves.playerId, playerId)).limit(1)
    return row ? await comTempo(playerId, sanitizeSave(row.data)) : null
  } catch {
    return null
  }
}

export default async function Page() {
  const conta = await contaDaSessao()
  // advertência por ler, suspensão ou banimento: antes de tudo, o aviso (app/conta)
  if (conta?.medida) redirect('/conta')
  const player = conta?.player ?? null
  const [save, characterName] = player ? await Promise.all([loadSave(player.id), getCharacterName(player.id)]) : [null, null]
  return <DevoExperience initialPlayerName={player?.name ?? null} initialCharacterName={characterName} initialSave={save} />
}
