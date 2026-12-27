import 'server-only'
import { pool } from '@/lib/db'
import { type Ator, autorVisivel, can } from './cargos'
import { RecordError } from './errors'
import { run, txAs, UUID_RE } from './fundacao-db'
import { creditMinutes, pulsoParado, religaPulso } from './inventario-server'
import { umaVez } from './mesa-pedidos'
import { loadPessoa, requireActor, requireCan } from './permissoes-server'

/**
 * Horas dadas na mão pela Mesa (pedido do dono, 27/12): Owner e Anfitrião dão Tempo a qualquer pessoa, também a quem está
 * com o pulso zerado, sempre com o motivo. Quem estava zerado volta a contar de agora; o motivo fica no Registro.
 */

/** Trava contra erro de digitação: 30 dias de uma vez. */
const MAX_MIN = 30 * 24 * 60

export async function darHoras(atorId: string, b: Record<string, unknown>) {
  const playerId = typeof b.playerId === 'string' ? b.playerId : ''
  const minutos = Number(b.minutos)
  const motivo = typeof b.motivo === 'string' ? b.motivo.replace(/\s+/g, ' ').trim() : ''
  if (!UUID_RE.test(playerId)) throw new RecordError('Jogador não encontrado.', 404)
  if (!Number.isInteger(minutos) || minutos < 1) throw new RecordError('Diga quanto Tempo dar.')
  if (minutos > MAX_MIN) throw new RecordError('De uma vez, dá para dar até 720 horas.')
  if (motivo.length < 8) throw new RecordError(motivo ? 'O motivo está curto demais.' : 'Escreva o motivo.')
  if (motivo.length > 400) throw new RecordError('O motivo vai até 400 letras.')
  return txAs(atorId, async (c) => {
    const ator = await requireActor(atorId, c)
    requireCan(ator, 'horas.dar', undefined, 'Só Owner e Anfitrião dão horas.')
    if (!(await loadPessoa(playerId, c, true))) throw new RecordError('Jogador não encontrado.', 404)
    return umaVez(c, atorId, b.idem, { playerId, minutos, motivo }, async () => {
      if (await pulsoParado(playerId, c)) throw new RecordError('Esta conta está fora do jogo e o Tempo dela está parado. Encerre a medida antes de dar horas.', 409)
      const zerado = await religaPulso(playerId, c)
      await creditMinutes(playerId, minutos, c)
      const [l] = await run<{ id: string }>(c, "INSERT INTO admin_log (actor_id, action, target_id, data) VALUES ($1, 'horas.dadas', $2, $3) RETURNING id", [ator.id, playerId, JSON.stringify({ minutos, motivo, zerado })])
      return String(l.id)
    })
  })
}

export type PulsoFicha = { fim: number | null; parado: boolean; dar: boolean; ultima: { min: number; motivo: string; em: number; por: string | null } | null }

/** O pulso na ficha do jogador: quando acaba (com o que ainda vai entrar) e as últimas horas dadas na mão. */
export async function pulsoDe(ator: Ator, playerId: string): Promise<PulsoFicha> {
  const [[s], parado, [u]] = await Promise.all([
    run<{ fim: string | null }>(pool, "SELECT (s.data->>'timerEndsAt')::numeric + COALESCE(a.time_pending_ms, 0) AS fim FROM player_saves s LEFT JOIN arcade_profiles a ON a.player_id = s.player_id WHERE s.player_id = $1", [playerId]),
    pulsoParado(playerId, pool),
    run<{ at: Date; ator: string | null; data: { minutos?: number; motivo?: string }; name: string | null; role: string | null }>(pool, "SELECT l.at, l.actor_id AS ator, l.data, p.name, p.role FROM admin_log l LEFT JOIN players p ON p.id = l.actor_id WHERE l.target_id = $1 AND l.action = 'horas.dadas' ORDER BY l.at DESC LIMIT 1", [playerId]),
  ])
  return {
    fim: s?.fim ? Number(s.fim) : null,
    parado,
    dar: can(ator, 'horas.dar'),
    ultima: u ? { min: Number(u.data.minutos ?? 0), motivo: String(u.data.motivo ?? ''), em: u.at.getTime(), por: autorVisivel(ator, u.ator, u.name, u.role).nome } : null,
  }
}
