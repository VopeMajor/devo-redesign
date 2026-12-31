import 'server-only'
import { personagemSql } from './nomes-server'
import { pool } from '@/lib/db'
import { recordIdFor } from './deadly-votes'
import { run } from './fundacao-db'
import { inicioDoDia, type Temporada, temporadaVista } from './temporada-server'

/**
 * Ranking da Temporada (notas do Rup, item 4). Tudo contado do que o jogo registra, dentro dos dias da temporada:
 * sem prêmio, sem conta de teste. Empate: fica na frente quem chegou primeiro ao número.
 */
export const CATEGORIAS = ['votos', 'cartas', 'tempo', 'mortes', 'eliminacoes'] as const
export type Categoria = (typeof CATEGORIAS)[number]
const MAX = 50

const NO_PERIODO = (col: string) => `${col} >= $1 AND ${col} < $2`
/** Resultado de caso: vale o dia em que foi aplicado aos perfis. */
const CASO = `FROM deadly_vote_entries e JOIN deadly_votes v ON v.id = e.vote_id
  WHERE e.admission = 'aceita' AND v.results_applied_at IS NOT NULL AND ${NO_PERIODO('v.results_applied_at')}`
const CONTAS: Record<Categoria, string> = {
  votos: `SELECT e.player_id AS pid, count(*)::bigint AS v, max(v.results_applied_at) AS em ${CASO} AND e.outcome = 'sobreviveu' GROUP BY 1`,
  mortes: `SELECT e.player_id AS pid, count(*)::bigint AS v, max(v.results_applied_at) AS em ${CASO} AND e.outcome = 'eliminado' GROUP BY 1`,
  eliminacoes: `SELECT e.eliminado_por AS pid, count(*)::bigint AS v, max(v.results_applied_at) AS em ${CASO} AND e.outcome = 'eliminado' AND e.eliminado_por IS NOT NULL AND e.eliminado_por <> e.player_id GROUP BY 1`,
  // carta que só voltou para a dona (leilão sem lance, oferta retirada, combinação sem efeito), passou dentro da Corporação veio no lugar de outra (Sala de Trocas) ou é a metade que a Oficina devolve não é aquisição
  cartas: `SELECT d.player_id AS pid, count(*)::bigint AS v, max(d.created_at) AS em FROM card_deliveries d
     WHERE ${NO_PERIODO('d.created_at')} AND to_jsonb(d)->>'revoked_at' IS NULL
       AND coalesce(d.idem_key, '') NOT LIKE '%:devolucao' AND coalesce(d.idem_key, '') NOT LIKE '%:volta:%' AND coalesce(d.idem_key, '') NOT LIKE 'confeccao:%:metade:%' AND coalesce(d.idem_key, '') NOT LIKE 'corp:transf:%' AND coalesce(d.idem_key, '') NOT LIKE 'troca:%'
     GROUP BY 1`,
  tempo: `SELECT g.player_id AS pid, sum(g.ms)::bigint AS v, max(g.ultimo_em) AS em FROM tempo_ganhos g
     WHERE ${NO_PERIODO(inicioDoDia('g.dia'))} GROUP BY 1`,
}

type Linha = { pid: string; nome: string; v: number }
async function tabela(cat: Categoria, t: Temporada): Promise<Linha[]> {
  // o Tempo é mostrado em horas cheias: quem ainda não fez uma hora não aparece
  const rows = await run<{ pid: string; nome: string | null; v: string }>(
    pool,
    `SELECT x.pid, ${personagemSql()} AS nome, x.v FROM (${CONTAS[cat]}) x JOIN players p ON p.id = x.pid
      WHERE NOT p.is_test AND x.v >= ${cat === 'tempo' ? 3_600_000 : 1} ORDER BY x.v DESC, x.em, x.pid`,
    [new Date(t.comeca), new Date(t.acaba)],
  )
  return rows.map((r) => ({ pid: r.pid, nome: r.nome ?? 'Sem nome', v: cat === 'tempo' ? Math.floor(Number(r.v) / 3_600_000) : Number(r.v) }))
}

export async function getRanking(playerId: string) {
  const t = await temporadaVista()
  const agora = Date.now()
  if (!t) {
    const [p] = await run<{ inicio: Date | null }>(pool, `SELECT min(${inicioDoDia('inicio')}) AS inicio FROM temporadas`)
    return { temporada: null, agora, proxima: p.inicio?.getTime() ?? null }
  }
  const todas = await Promise.all(CATEGORIAS.map((c) => tabela(c, t)))
  // o miniperfil mostra a pessoa nas cinco categorias; por isso cada nome da lista leva as posições dela
  const pos = todas.map((l) => new Map(l.map((x, i) => [x.pid, [i + 1, x.v] as [number, number]])))
  const pessoas: Record<string, { nome: string; rec: string; eu: boolean; foto: number | null; r: ([number, number] | null)[] }> = {}
  const poe = (x: { pid: string; nome: string }) => {
    pessoas[x.pid] ??= { nome: x.nome, rec: recordIdFor(x.nome), eu: x.pid === playerId, foto: null, r: pos.map((m) => m.get(x.pid) ?? null) }
  }
  const listas = Object.fromEntries(
    CATEGORIAS.map((c, i) => {
      const l = todas[i]
      const topo = l.slice(0, MAX)
      const k = l.findIndex((x) => x.pid === playerId)
      const meu = k >= 0 ? l[k] : null
      for (const x of topo) poe(x)
      if (meu) poe(meu)
      const acima = k > 0 ? l.slice(0, k).findLast((x) => x.v > meu!.v) : undefined
      return [c, { l: topo.map((x) => [x.pid, x.v]), eu: meu && { pos: k + 1, v: meu.v, falta: acima ? acima.v - meu.v : k > 0 ? 1 : 0, alvo: acima ? l.indexOf(acima) + 1 : k > 0 ? k : 0 } }]
    }),
  )
  // a própria pessoa sempre vem, mesmo sem registro: a placa dela mostra a foto
  if (!pessoas[playerId]) {
    const [p] = await run<{ nome: string | null }>(pool, `SELECT ${personagemSql()} AS nome FROM players p WHERE p.id = $1`, [playerId])
    poe({ pid: playerId, nome: p?.nome ?? 'Sem nome' })
  }
  const fotos = await run<{ id: string; em: Date | null }>(pool, 'SELECT id, avatar_updated_at AS em FROM players WHERE id = ANY($1) AND avatar IS NOT NULL', [Object.keys(pessoas)])
  for (const f of fotos) pessoas[f.id].foto = f.em?.getTime() ?? 1
  return { temporada: { numero: t.numero, comeca: t.comeca, acaba: t.acaba, encerrada: t.encerrada }, proxima: null, agora, listas, pessoas }
}
