import { getCurrentPlayer } from '@/app/actions/player'
import { pool } from '@/lib/db'
import { isStaff, normalizeCargo } from '@/lib/devo/cargos'

export const dynamic = 'force-dynamic'

/**
 * GET /api/sinais → { s: [[id, assunto]…] }: o que mudou nos últimos 20 segundos e interessa a quem pergunta (dono, 28/12: "mais real
 * time"). Só o assunto, nunca o conteúdo: quem recebe relê a tela pela rota dela. O jogo guarda os ids que já viu, então um sinal
 * gravado por uma transação mais demorada não se perde. Os gatilhos estão em scripts/tempo-real-migration.sql.
 */
export async function GET() {
  const eu = await getCurrentPlayer().catch(() => null)
  if (!eu) return Response.json({ error: 'Sessão ausente.' }, { status: 401 })
  try {
    const { rows } = await pool.query<{ id: string; topico: string }>(
      `SELECT id, topico FROM sinais
        WHERE em > clock_timestamp() - interval '20 seconds'
          AND (topico <> 'mesa' OR $2)
          AND (alvo IS NULL OR alvo = $1 OR ($2 AND topico = 'sac') OR (topico = 'chat' AND alvo IN (SELECT corporacao_id FROM corporacao_membros WHERE player_id = $1)))
        ORDER BY id DESC LIMIT 200`,
      [eu.id, isStaff(normalizeCargo(eu.role))],
    )
    return Response.json({ s: rows.map((r) => [Number(r.id), r.topico]) }, { headers: { 'cache-control': 'no-store' } })
  } catch (err) {
    // banco ainda sem a tabela: cada tela continua conferindo sozinha, como antes
    if ((err as { code?: string }).code === '42P01') return Response.json({ s: [], falta: true })
    console.error('[sinais]', err)
    return Response.json({ error: 'Sem resposta.' }, { status: 500 })
  }
}
