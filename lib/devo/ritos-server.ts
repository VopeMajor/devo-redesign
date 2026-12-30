import 'server-only'
import { pool } from '@/lib/db'
import { type Queryable, run, txAs } from './fundacao-db'
import { pulsoParado } from './inventario-server'
import { acerta, type AmigoDias, chanceComRitos, type EfeitoAtivo, efeitosAtivos, janelas, type Rito, RITOS_DESDE, vezesDoVoto, type VotoFeito } from './ritos'

/** Bênçãos e Maldições (servidor): lê os rituais já registrados (catedral_rituais) e aplica em quem os recebeu. Sem tabela nova. */

export async function ritosDe(playerId: string, q: Queryable = pool): Promise<Rito[]> {
  const rows = await run<{ id: string; resultado: string; em: Date }>(q, "SELECT id, resultado, em FROM catedral_rituais WHERE player_id = $1 AND resultado <> 'Nada' AND em >= $2 ORDER BY em, id", [playerId, new Date(RITOS_DESDE)])
  return rows.map((r) => ({ id: String(r.id), resultado: r.resultado, em: r.em.getTime() }))
}

const tentativasDe = async (playerId: string, q: Queryable) =>
  (await run<{ em: Date }>(q, "SELECT criada_em AS em FROM confeccao_tentativas WHERE player_id = $1 AND modo <> 'experimento' AND criada_em >= $2", [playerId, new Date(RITOS_DESDE)])).map((r) => r.em.getTime())

/** Os Deadly Votes com resultado aplicado em que a pessoa esteve. */
const votosDe = async (playerId: string, q: Queryable, menos: string | null = null): Promise<VotoFeito[]> =>
  (
    await run<{ em: Date; decision: string | null }>(
      q,
      `SELECT v.results_applied_at AS em, e.decision FROM deadly_vote_entries e JOIN deadly_votes v ON v.id = e.vote_id
        WHERE e.player_id = $1 AND e.admission = 'aceita' AND coalesce(e.decision, '') <> 'ausente' AND v.results_applied_at >= $2 AND ($3::uuid IS NULL OR v.id <> $3::uuid)`,
      [playerId, new Date(RITOS_DESDE), menos],
    )
  ).map((r) => ({ em: r.em.getTime(), venceu: r.decision === 'premio' }))

/**
 * Guerreiro e Tolo: acerta o pulso pelo que correu desde a última vez (`ritosAte`, no save; só o servidor escreve). Devolve
 * quanto o fim andou, para o relógio da tela acompanhar.
 */
export async function acertaPulso(playerId: string): Promise<number> {
  const ritos = (await ritosDe(playerId)).filter((r) => r.resultado === 'Bênção do Guerreiro' || r.resultado === 'Maldição do Tolo')
  if (!ritos.length) return 0
  const js = [...janelas(ritos, 'Bênção do Guerreiro'), ...janelas(ritos, 'Maldição do Tolo')]
  return txAs(null, async (c) => {
    const [s] = await run<{ fim: string | null; ate: string | null }>(c, "SELECT data->>'timerEndsAt' AS fim, data->>'ritosAte' AS ate FROM player_saves WHERE player_id = $1 FOR UPDATE", [playerId])
    if (!s?.fim) return 0
    const agora = Date.now()
    const de = Math.max(Number(s.ate ?? 0), Math.min(...js.map((j) => j.ini)))
    if (!js.some((j) => j.fim > de && j.ini < agora)) return 0
    // conta fora do jogo: o Tempo já volta inteiro na volta
    const parado = await pulsoParado(playerId, c)
    const fim = Math.round(Number(s.fim))
    const novo = parado ? fim : acerta(fim, de, agora, ritos)
    await run(c, "UPDATE player_saves SET data = data || jsonb_build_object('timerEndsAt', $2::bigint, 'ritosAte', $3::bigint) WHERE player_id = $1", [playerId, novo, agora])
    return novo - fim
  })
}

/** Artista e Golpista: a chance desta pessoa na oficina, agora. */
export async function chanceNaOficina(playerId: string, base: number, q: Queryable = pool) {
  const ritos = await ritosDe(playerId, q)
  return ritos.length ? chanceComRitos(base, ritos, await tentativasDe(playerId, q), Date.now()) : base
}

/** Vidente e Charlatão: por quanto multiplicar o Tempo que este Deadly Vote dá. */
export async function vezesNoVoto(playerId: string, voteId: string, q: Queryable) {
  const ritos = await ritosDe(playerId, q)
  if (!ritos.length) return 1
  const [v] = await run<{ em: Date | null; decision: string | null }>(q, 'SELECT v.results_applied_at AS em, e.decision FROM deadly_votes v JOIN deadly_vote_entries e ON e.vote_id = v.id AND e.player_id = $2 WHERE v.id = $1', [voteId, playerId])
  if (!v) return 1
  return vezesDoVoto(ritos, await votosDe(playerId, q, voteId), { em: v.em?.getTime() ?? Date.now(), venceu: v.decision === 'premio' })
}

/** O dia de hoje em Brasília (AAAA-MM-DD). */
export const hojeBR = () => new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 10)

export async function amigoDias(playerId: string, q: Queryable = pool): Promise<AmigoDias> {
  const [s] = await run<{ a: AmigoDias | null }>(q, "SELECT data->'amigo' AS a FROM player_saves WHERE player_id = $1", [playerId])
  return s?.a ?? {}
}

/** O que está valendo agora, para a tela de Status. */
export async function efeitosDe(playerId: string): Promise<EfeitoAtivo[]> {
  const ritos = await ritosDe(playerId)
  if (!ritos.length) return []
  const [tentativas, votos, amigo] = await Promise.all([tentativasDe(playerId, pool), votosDe(playerId, pool), amigoDias(playerId)])
  return efeitosAtivos(ritos, { agora: Date.now(), hoje: hojeBR(), tentativas, votos, amigo })
}
