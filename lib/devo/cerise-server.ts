import 'server-only'
import { pool } from '@/lib/db'
import { normalizeCargo, seesAllSystems } from './cargos'
import { RETORNO_FECHADA_MIN, RETORNO_IDADE, type RetornoEstado, type RetornoFase } from './cerise'
import { RecordError } from './errors'
import { type Queryable, run, txAs } from './fundacao-db'

/**
 * O Retorno à Catedral, servidor. O estado mora em casa_visitas (npc 'cerise', detalhe jsonb), sem tabela nova; o começo vem da
 * travessia ('caminho-oculto', oculto-server.ts): quem já passou pela cena do padre, tendo escapado (berco) ou morrido ali (mao). Tudo só anda para a frente, e repetir não muda nada.
 */
const NPC = 'cerise'
type Detalhe = { avisado?: boolean; leu?: boolean; marco?: number; fim?: boolean }
type Linha = { oculto: { berco?: boolean; mao?: boolean; fugaEm?: number } | null; d: Detalhe | null; idade: string | null; role: string | null }

async function le(playerId: string, q: Queryable = pool) {
  const [r] = await run<Linha>(
    q,
    `SELECT (SELECT detalhe FROM casa_visitas WHERE player_id = $1 AND npc = 'caminho-oculto') AS oculto,
            (SELECT detalhe FROM casa_visitas WHERE player_id = $1 AND npc = '${NPC}') AS d,
            (SELECT data->'profile'->>'age' FROM player_saves WHERE player_id = $1) AS idade,
            (SELECT role FROM players WHERE id = $1) AS role`,
    [playerId],
  )
  return r
}

function estado(r: Linha): RetornoEstado {
  const d = r.d ?? {}
  // quem escapou antes de este capítulo existir não tem a hora da fuga: para essas pessoas a Catedral já reabriu
  // (e a equipe não espera: Owner e Anfitrião entram em tudo)
  const abreMs = r.oculto?.fugaEm && !seesAllSystems(normalizeCargo(r.role)) ? Math.max(0, r.oculto.fugaEm + RETORNO_FECHADA_MIN * 60_000 - Date.now()) : 0
  const fase: RetornoFase = d.fim ? 'fim' : !(r.oculto?.berco || r.oculto?.mao) ? '' : abreMs ? 'fechada' : 'carta'
  const idade = Number(r.idade)
  return { fase, abreMs: fase === 'fechada' ? abreMs : 0, avisado: !!d.avisado, leu: !!d.leu, marco: d.marco ?? 0, adulto: Number.isFinite(idade) && idade >= RETORNO_IDADE }
}

export const getRetorno = async (playerId: string, q: Queryable = pool) => estado(await le(playerId, q))

export async function passoRetorno(playerId: string, input: { passo?: unknown; marco?: unknown }) {
  return txAs(playerId, async (c) => {
    await run(c, 'SELECT 1 FROM players WHERE id = $1 FOR UPDATE', [playerId])
    const r = await le(playerId, c)
    const e = estado(r)
    if (e.fase === 'fim') return { retorno: e }
    if (e.fase !== 'carta') throw new RecordError('Visitar a Catedral agora não parece ser uma boa ideia.', 409)
    const d: Detalhe = { ...r.d }
    switch (input.passo) {
      case 'avisado':
        d.avisado = true
        break
      case 'leu':
        d.avisado = d.leu = true
        break
      case 'marco':
        if (input.marco !== 1 && input.marco !== 2 && input.marco !== 3) throw new RecordError('Passo inválido.')
        d.marco = Math.max(d.marco ?? 0, input.marco)
        break
      case 'fim':
        if ((d.marco ?? 0) < 3) throw new RecordError('A conversa ainda não terminou.', 409)
        d.fim = true
        break
      default:
        throw new RecordError('Passo inválido.')
    }
    if (JSON.stringify(d) !== JSON.stringify(r.d ?? {}))
      await run(
        c,
        `INSERT INTO casa_visitas (player_id, npc, resultado, detalhe) VALUES ($1, $2, $3, $4::jsonb)
         ON CONFLICT (player_id, npc) DO UPDATE SET resultado = EXCLUDED.resultado, detalhe = EXCLUDED.detalhe, ultima_em = now()`,
        [playerId, NPC, d.fim ? 'atendeu' : 'ignorou', JSON.stringify(d)],
      )
    return { retorno: estado({ ...r, d }) }
  })
}
