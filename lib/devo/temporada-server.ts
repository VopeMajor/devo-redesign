import 'server-only'
import type { PoolClient } from 'pg'
import { pool } from '@/lib/db'
import { mudou } from './config-rev'
import { RecordError } from './errors'
import { type Queryable, run, txAs, UUID_RE } from './fundacao-db'
import { requireActor, requireCan } from './permissoes-server'

/** A Temporada: vale para o Evento de Conflito e para o Ranking. Dias no horário de Brasília, os dois inclusos. */
export type Temporada = { id: string; numero: number; inicio: string; fim: string; comeca: number; acaba: number; encerrada: boolean }

const BR = "'America/Sao_Paulo'"
export const HOJE_BR = `(now() AT TIME ZONE ${BR})::date`
/** O instante em que o dia (coluna date) começa em Brasília. */
export const inicioDoDia = (col: string) => `(${col}::timestamp AT TIME ZONE ${BR})`

const COLS = `t.id, t.numero, to_char(t.inicio, 'YYYY-MM-DD') AS inicio, to_char(t.fim, 'YYYY-MM-DD') AS fim,
  ${inicioDoDia('t.inicio')} AS comeca, ${inicioDoDia('(t.fim + 1)')} AS acaba, t.fim < ${HOJE_BR} AS encerrada`
type Row = { id: string; numero: number; inicio: string; fim: string; comeca: Date; acaba: Date; encerrada: boolean }
const ver = (r: Row): Temporada => ({ ...r, comeca: r.comeca.getTime(), acaba: r.acaba.getTime() })

let pronto = false
let olhado = 0
/** O banco já tem as tabelas da temporada (scripts/conflito-migration.sql)? Quem credita Tempo e Karma pergunta antes, para nunca derrubar quem chamou. */
export async function temTemporada(q: Queryable = pool): Promise<boolean> {
  if (pronto) return true
  if (Date.now() - olhado < 60_000) return false
  const [r] = await run<{ t: boolean }>(q, "SELECT to_regclass('tempo_ganhos') IS NOT NULL AND to_regclass('conflito_karma') IS NOT NULL AS t")
  pronto = r.t
  olhado = Date.now()
  return pronto
}

/** A temporada que está valendo ou, entre uma e outra, a última que terminou. */
export async function temporadaVista(q: Queryable = pool): Promise<Temporada | null> {
  const [r] = await run<Row>(q, `SELECT ${COLS} FROM temporadas t WHERE t.inicio <= ${HOJE_BR} ORDER BY t.numero DESC LIMIT 1`)
  return r ? ver(r) : null
}

/** O que o Início mostra: a temporada e o lado da pessoa. Sem as tabelas, nada. */
export async function resumoDaTemporada(playerId: string): Promise<{ numero: number; encerrada: boolean; lado: 'companhia' | 'ordem' | null } | null> {
  if (!(await temTemporada())) return null
  const t = await temporadaVista()
  if (!t) return null
  const [l] = await run<{ lado: 'companhia' | 'ordem' }>(pool, 'SELECT lado FROM conflito_lados WHERE temporada_id = $1 AND player_id = $2', [t.id, playerId])
  return { numero: t.numero, encerrada: t.encerrada, lado: l?.lado ?? null }
}

/** A temporada já encerrada de número `n`. */
export async function temporadaEncerrada(q: Queryable, n: number): Promise<Temporada | null> {
  const [r] = await run<Row>(q, `SELECT ${COLS} FROM temporadas t WHERE t.numero = $1 AND t.fim < ${HOJE_BR}`, [n])
  return r ? ver(r) : null
}

/** Soma ao Tempo ganho no dia (Ranking). Negativo só quando um prêmio é desfeito. */
export async function anotaTempo(q: Queryable, playerId: string, ms: number) {
  const v = Math.round(ms)
  if (!v || !(await temTemporada(q))) return
  await run(
    q,
    `INSERT INTO tempo_ganhos (player_id, dia, ms) VALUES ($1, ${HOJE_BR}, $2)
     ON CONFLICT (player_id, dia) DO UPDATE SET ms = tempo_ganhos.ms + EXCLUDED.ms, ultimo_em = CASE WHEN EXCLUDED.ms > 0 THEN now() ELSE tempo_ganhos.ultimo_em END`,
    [playerId, v],
  )
}

/* ------------------------------------------------------------------ Mesa (só o Owner) */

const DIA_RE = /^\d{4}-\d{2}-\d{2}$/
const dia = (v: unknown) => {
  const s = typeof v === 'string' && DIA_RE.test(v) ? v : ''
  if (!s || new Date(`${s}T12:00:00Z`).toISOString().slice(0, 10) !== s) throw new RecordError('Data inválida.')
  return s
}
const rev = (t: { inicio: string; fim: string }) => `${t.inicio}.${t.fim}`
const dias = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1

async function dono(atorId: string, q: Queryable) {
  const ator = await requireActor(atorId, q)
  requireCan(ator, 'config.editar', undefined, 'Só a Mesa alta mexe na temporada.')
  return ator
}

export type TemporadaMesa = Temporada & { rev: string; afiliados: { companhia: number; ordem: number }; karma: { companhia: number; ordem: number } }

export async function listarTemporadas(atorId: string): Promise<{ hoje: string; temporadas: TemporadaMesa[] }> {
  await dono(atorId, pool)
  const [{ hoje }] = await run<{ hoje: string }>(pool, `SELECT to_char(${HOJE_BR}, 'YYYY-MM-DD') AS hoje`)
  const rows = await run<Row & { ac: number; ao: number; kc: number; ko: number }>(
    pool,
    `SELECT ${COLS},
       (SELECT count(*)::int FROM conflito_lados l WHERE l.temporada_id = t.id AND l.lado = 'companhia') AS ac,
       (SELECT count(*)::int FROM conflito_lados l WHERE l.temporada_id = t.id AND l.lado = 'ordem') AS ao,
       (SELECT coalesce(sum(k.delta), 0)::int FROM conflito_karma k JOIN players p ON p.id = k.player_id WHERE k.temporada_id = t.id AND k.conta AND k.lado = 'companhia' AND NOT p.is_test) AS kc,
       (SELECT coalesce(sum(k.delta), 0)::int FROM conflito_karma k JOIN players p ON p.id = k.player_id WHERE k.temporada_id = t.id AND k.conta AND k.lado = 'ordem' AND NOT p.is_test) AS ko
     FROM temporadas t ORDER BY t.numero DESC LIMIT 24`,
  )
  return { hoje, temporadas: rows.map(({ ac, ao, kc, ko, ...r }) => ({ ...ver(r), rev: rev(r), afiliados: { companhia: ac, ordem: ao }, karma: { companhia: kc, ordem: ko } })) }
}

/**
 * Abre a próxima temporada ou muda as datas de uma que ainda não terminou. O começo não muda depois que ela começou
 * (o Karma e o Ranking já estão contando); o fim pode andar, de hoje em diante.
 */
export async function salvarTemporada(atorId: string, b: Record<string, unknown>) {
  const inicio = dia(b.inicio)
  const fim = dia(b.fim)
  if (fim < inicio) throw new RecordError('O fim precisa vir depois do começo.')
  const n = dias(inicio, fim)
  if (n < 7) throw new RecordError('A temporada precisa durar ao menos 7 dias.')
  if (n > 366) throw new RecordError('A temporada pode durar no máximo um ano.')
  const id = b.id ? String(b.id) : null
  if (id && !UUID_RE.test(id)) throw new RecordError('Temporada inválida.')
  return txAs(atorId, async (c: PoolClient) => {
    const ator = await dono(atorId, c)
    await run(c, "SELECT pg_advisory_xact_lock(hashtext('devo:temporadas'))")
    const [{ hoje }] = await run<{ hoje: string }>(c, `SELECT to_char(${HOJE_BR}, 'YYYY-MM-DD') AS hoje`)
    const todas = await run<Row>(c, `SELECT ${COLS} FROM temporadas t ORDER BY t.numero`)
    const era = id ? todas.find((t) => t.id === id) : null
    if (id && !era) throw new RecordError('Temporada não encontrada.', 404)
    if (era) {
      if (era.inicio === inicio && era.fim === fim) return { id: era.id, numero: era.numero }
      if (b.rev !== rev(era)) throw mudou()
      if (era.encerrada) throw new RecordError('Esta temporada já terminou.', 409)
      if (era.inicio <= hoje && inicio !== era.inicio) throw new RecordError('A temporada já começou: só o fim pode mudar.', 409)
    } else {
      // pedido repetido (a resposta se perdeu): a mesma temporada, com as mesmas datas, já está lá
      const igual = todas.find((t) => t.inicio === inicio && t.fim === fim)
      if (igual) return { id: igual.id, numero: igual.numero }
    }
    if (fim < hoje) throw new RecordError('O fim não pode ser um dia que já passou.')
    if ((!era || era.inicio !== inicio) && inicio < hoje) throw new RecordError('O começo não pode ser um dia que já passou.')
    const outra = todas.find((t) => t.id !== id && inicio <= t.fim && t.inicio <= fim)
    if (outra) throw new RecordError(`Estes dias já são da Temporada ${outra.numero}.`, 409)
    const depois = todas.find((t) => t.id !== id && t.numero > (era?.numero ?? 0) && t.inicio < inicio)
    if (era && depois) throw new RecordError(`A Temporada ${depois.numero} começa antes destes dias.`, 409)
    if (!era && todas.some((t) => t.inicio > inicio)) throw new RecordError('Já existe uma temporada marcada para depois destes dias.', 409)
    const [t] = era
      ? await run<{ id: string; numero: number }>(c, 'UPDATE temporadas SET inicio = $2, fim = $3 WHERE id = $1 RETURNING id, numero', [era.id, inicio, fim])
      : await run<{ id: string; numero: number }>(c, 'INSERT INTO temporadas (numero, inicio, fim, criada_por) VALUES ($1, $2, $3, $4) RETURNING id, numero', [(todas.at(-1)?.numero ?? 0) + 1, inicio, fim, ator.id])
    await run(c, "INSERT INTO admin_log (actor_id, action, ref, data) VALUES ($1, 'temporada.salva', $2, $3)", [ator.id, t.id, JSON.stringify({ numero: t.numero, inicio, fim, antes: era ? { inicio: era.inicio, fim: era.fim } : null })])
    return t
  })
}

/** Desmarca uma temporada que ainda não começou. */
export async function apagarTemporada(atorId: string, id: unknown, visto: unknown) {
  if (typeof id !== 'string' || !UUID_RE.test(id)) throw new RecordError('Temporada inválida.')
  return txAs(atorId, async (c) => {
    const ator = await dono(atorId, c)
    await run(c, "SELECT pg_advisory_xact_lock(hashtext('devo:temporadas'))")
    const [t] = await run<Row & { comecou: boolean; ultima: boolean }>(c, `SELECT ${COLS}, t.inicio <= ${HOJE_BR} AS comecou, NOT EXISTS (SELECT 1 FROM temporadas o WHERE o.numero > t.numero) AS ultima FROM temporadas t WHERE t.id = $1`, [id])
    if (!t) return { ok: true }
    if (visto !== rev(t)) throw mudou()
    if (t.comecou) throw new RecordError('A temporada já começou e não pode ser desmarcada.', 409)
    if (!t.ultima) throw new RecordError('Desmarque primeiro a temporada seguinte.', 409)
    await run(c, 'DELETE FROM temporadas WHERE id = $1', [id])
    await run(c, "INSERT INTO admin_log (actor_id, action, ref, data) VALUES ($1, 'temporada.apagada', $2, $3)", [ator.id, id, JSON.stringify({ numero: t.numero, inicio: t.inicio, fim: t.fim })])
    return { ok: true }
  })
}
