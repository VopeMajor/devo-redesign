import 'server-only'
import type { PoolClient } from 'pg'
import { pool } from '@/lib/db'
import { drainTime } from './arcade/server'
import { randomCardOfRarity } from './cards'
import { FIDELIDADE, isLado, type Lado, LADO_NOME, lerValores, LOJA, METAS, type Missao, PISO_MARCO, MISSOES, penalidade, premiosDoMarco, type ValoresKarma } from './conflito'
import { RecordError } from './errors'
import { type Queryable, run, txAs } from './fundacao-db'
import { creditMinutes, deliverCard, grantItem } from './inventario-server'
import { getConfig } from './progresso-server'
import { HOJE_BR, inicioDoDia, type Temporada, temporadaEncerrada, temporadaVista, temTemporada } from './temporada-server'

/**
 * Evento de Conflito. O servidor guarda o lado, o Karma e o estoque; o placar só sai daqui no sábado (ou no fim da
 * temporada) e nunca vai para o aparelho fora disso. O número do sábado é o total até a virada da sexta para o sábado.
 */

const valores = async (q: Queryable = pool): Promise<ValoresKarma> => lerValores((await getConfig('conflito.karma', q))?.value)
/** Segunda-feira da semana de hoje, em Brasília (a mesma semana da Sala de Jogos). */
const SEGUNDA = `date_trunc('week', ${HOJE_BR}::timestamp)::date`

/* ------------------------------------------------------------------ Ganhar Karma */

/** Soma Karma a quem tem lado na temporada de hoje. Quem não escolheu não acumula. Devolve quanto entrou. */
async function soma(c: Queryable, playerId: string, pontos: number, motivo: string, ref: string | null, idem: string) {
  if (pontos <= 0) return 0
  const r = await run<{ delta: number }>(
    c,
    `INSERT INTO conflito_karma (temporada_id, player_id, lado, delta, motivo, ref, idem_key)
     SELECT l.temporada_id, l.player_id, l.lado, $2, $3, $4, $5
       FROM conflito_lados l JOIN temporadas t ON t.id = l.temporada_id
      WHERE l.player_id = $1 AND ${HOJE_BR} BETWEEN t.inicio AND t.fim
     ON CONFLICT (idem_key) DO NOTHING RETURNING delta`,
    [playerId, pontos, motivo, ref, idem],
  )
  return r[0]?.delta ?? 0
}

/** O Karma nunca derruba quem chamou (o fim de uma partida, o resultado de um caso, a presença do dia). */
async function semDerrubar(c: PoolClient, f: () => Promise<unknown>) {
  if (!(await temTemporada(c))) return
  await c.query('SAVEPOINT devo_karma')
  try {
    await f()
    await c.query('RELEASE SAVEPOINT devo_karma')
  } catch (err) {
    await c.query('ROLLBACK TO SAVEPOINT devo_karma')
    console.error('[conflito] karma', err)
  }
}

/** Partida entre jogadores que valeu (nem treino, nem curta demais). Há um limite por dia. */
export async function karmaDaPartida(c: PoolClient, r: { playerId: string; result: 'win' | 'loss' | 'draw'; matchRef: string }) {
  await semDerrubar(c, async () => {
    const v = await valores(c)
    // a mesma pessoa em duas partidas ao mesmo tempo não passa do limite
    await run(c, "SELECT pg_advisory_xact_lock(hashtext('devo:karma:' || $1))", [r.playerId])
    const [h] = await run<{ n: number }>(c, `SELECT coalesce(sum(delta), 0)::int AS n FROM conflito_karma WHERE player_id = $1 AND motivo = 'jogo' AND criado_em >= ${inicioDoDia(HOJE_BR)}`, [r.playerId])
    const p = r.result === 'win' ? v.jogo.vitoria : r.result === 'draw' ? v.jogo.empate : v.jogo.derrota
    await soma(c, r.playerId, Math.min(p, v.jogo.limite - h.n), 'jogo', r.matchRef, `jogo:${r.matchRef}:${r.playerId}`)
    await acertaMissoes(c, r.playerId, v)
  })
}

/** Resultado de um Deadly Vote aplicado: participar rende; sobreviver rende mais. */
export async function karmaDoVoto(c: PoolClient, voteId: string, entries: { player_id: string; decision: string | null }[]) {
  await semDerrubar(c, async () => {
    const v = await valores(c)
    for (const e of [...entries].sort((a, b) => (a.player_id < b.player_id ? -1 : 1))) {
      if (!e.decision || e.decision === 'ausente') continue
      await soma(c, e.player_id, v.dv.participar, 'dv.participar', voteId, `dv:${voteId}:${e.player_id}:participar`)
      if (e.decision === 'premio') await soma(c, e.player_id, v.dv.sobreviver, 'dv.sobreviver', voteId, `dv:${voteId}:${e.player_id}:sobreviver`)
      await acertaMissoes(c, e.player_id, v)
    }
  })
}

export const karmaDaPresenca = (c: PoolClient, playerId: string) => semDerrubar(c, async () => acertaMissoes(c, playerId, await valores(c)))

/** Missões da semana (segunda a domingo): contadas do que o jogo já registra, a partir do começo da temporada. */
async function andamento(q: Queryable, playerId: string): Promise<Record<Missao, number>> {
  const desde = `(SELECT GREATEST(${SEGUNDA}, max(inicio)) FROM temporadas WHERE ${HOJE_BR} BETWEEN inicio AND fim)`
  const [r] = await run<Record<Missao, number>>(
    q,
    `WITH s AS (SELECT ${desde} AS dia)
     SELECT (SELECT count(*)::int FROM arcade_matches m, s WHERE m.player_id = $1 AND m.mode <> 'treino' AND m.points > 0 AND m.finished_at >= ${inicioDoDia('s.dia')}) AS partidas,
            (SELECT count(*)::int FROM calendario_checkins k, s WHERE k.player_id = $1 AND k.tipo = 'diario' AND k.dia >= s.dia) AS presenca,
            (SELECT count(*)::int FROM deadly_vote_entries e JOIN deadly_votes v ON v.id = e.vote_id, s
              WHERE e.player_id = $1 AND e.admission = 'aceita' AND e.decision IS NOT NULL AND e.decision <> 'ausente' AND v.results_applied_at IS NOT NULL
                AND v.results_applied_at >= ${inicioDoDia('s.dia')}) AS voto`,
    [playerId],
  )
  return r
}
async function acertaMissoes(q: Queryable, playerId: string, v: ValoresKarma) {
  const a = await andamento(q, playerId)
  const [{ semana }] = await run<{ semana: string }>(q, `SELECT to_char(${SEGUNDA}, 'YYYY-MM-DD') AS semana`)
  for (const k of MISSOES) if (a[k] >= v.missoes[k].alvo) await soma(q, playerId, v.missoes[k].karma, 'missao', k, `missao:${semana}:${k}:${playerId}`)
  return a
}

/* ------------------------------------------------------------------ O que a pessoa vê */

type Momento = { sabado: boolean; corte: Date }
/** O corte da apuração: a última virada para o sábado ou, com a temporada encerrada, o fim dela. */
async function momento(q: Queryable, t: Temporada): Promise<Momento> {
  const [r] = await run<{ sabado: boolean; corte: Date }>(
    q,
    `SELECT extract(dow FROM ${HOJE_BR}) = 6 AS sabado, ${inicioDoDia(`(${HOJE_BR} - ((extract(dow FROM ${HOJE_BR})::int + 1) % 7))`)} AS corte`,
  )
  return t.encerrada ? { sabado: r.sabado, corte: new Date(t.acaba) } : r
}
async function placar(q: Queryable, t: Temporada, corte: Date): Promise<Record<Lado, number>> {
  const rows = await run<{ lado: Lado; n: number }>(
    q,
    `SELECT k.lado, sum(k.delta)::int AS n FROM conflito_karma k JOIN players p ON p.id = k.player_id
      WHERE k.temporada_id = $1 AND k.conta AND NOT p.is_test AND k.criado_em < $2 GROUP BY k.lado`,
    [t.id, corte],
  )
  return { companhia: rows.find((r) => r.lado === 'companhia')?.n ?? 0, ordem: rows.find((r) => r.lado === 'ordem')?.n ?? 0 }
}
/** O lado que chegou primeiro à última meta: a hora em que a soma, na ordem em que o Karma entrou, passou dela. */
async function campeao(q: Queryable, t: Temporada, corte: Date, p: Record<Lado, number>): Promise<Lado | null> {
  const meta = METAS[METAS.length - 1]
  if (p.companhia < meta && p.ordem < meta) return null
  const [r] = await run<{ lado: Lado }>(
    q,
    `SELECT lado FROM (
       SELECT k.lado, k.criado_em, k.id, sum(k.delta) OVER (PARTITION BY k.lado ORDER BY k.criado_em, k.id) AS s
         FROM conflito_karma k JOIN players p ON p.id = k.player_id
        WHERE k.temporada_id = $1 AND k.conta AND NOT p.is_test AND k.criado_em < $2) x
      WHERE s >= $3 ORDER BY criado_em, id LIMIT 1`,
    [t.id, corte, meta],
  )
  return r?.lado ?? null
}

type Vinculo = { lado: Lado | null; trocou: boolean; ant: Lado | null; feitas: number }
/** O lado desta temporada, o da anterior e quantas temporadas seguidas já se completaram com ele. */
async function vinculo(q: Queryable, playerId: string, t: Temporada): Promise<Vinculo> {
  const rows = await run<{ numero: number; lado: Lado; trocou_em: Date | null }>(
    q,
    'SELECT t.numero, l.lado, l.trocou_em FROM conflito_lados l JOIN temporadas t ON t.id = l.temporada_id WHERE l.player_id = $1 AND t.numero <= $2 ORDER BY t.numero DESC',
    [playerId, t.numero],
  )
  const agora = rows.find((r) => r.numero === t.numero)
  const antes = rows.filter((r) => r.numero < t.numero)
  const ant = antes[0]?.lado ?? null
  const lado = agora?.lado ?? ant
  let feitas = 0
  if (agora && t.encerrada && !agora.trocou_em) feitas = 1
  if (!agora?.trocou_em) {
    let n = t.numero - 1
    for (const r of antes) {
      if (r.numero !== n || r.lado !== lado) break
      // a temporada em que a pessoa mudou de lado não conta inteira
      if (r.trocou_em) break
      feitas++
      n--
    }
  }
  return { lado: agora?.lado ?? null, trocou: !!agora?.trocou_em, ant, feitas: Math.min(FIDELIDADE, feitas) }
}
async function saldo(q: Queryable, playerId: string, t: Temporada) {
  const [r] = await run<{ saldo: number; ganho: number; dele: number }>(
    q,
    `SELECT coalesce(sum(k.delta), 0)::int AS saldo,
            coalesce(sum(k.delta) FILTER (WHERE k.conta AND k.temporada_id = $2), 0)::int AS ganho,
            coalesce(sum(k.delta) FILTER (WHERE k.conta AND k.temporada_id = $2 AND k.lado = l.lado), 0)::int AS dele
       FROM conflito_karma k LEFT JOIN conflito_lados l ON l.player_id = k.player_id AND l.temporada_id = $2
      WHERE k.player_id = $1`,
    [playerId, t.id],
  )
  return r
}

/** Marcos da temporada que acabou de passar e que a pessoa ainda não recebeu: a chegada da nova não apaga o prêmio. */
async function atrasados(playerId: string, atual: Temporada) {
  const t = await temporadaEncerrada(pool, atual.numero - 1)
  if (!t) return null
  const { lado } = await vinculo(pool, playerId, t)
  if (!lado || (await saldo(pool, playerId, t)).dele <= 0) return null
  const p = await placar(pool, t, new Date(t.acaba))
  const pegos = await run<{ marco: number }>(pool, 'SELECT marco FROM conflito_resgates WHERE temporada_id = $1 AND player_id = $2', [t.id, playerId])
  const marcos = METAS.flatMap((x, i) => (p[lado] >= x && !pegos.some((g) => g.marco === i + 1) ? [i + 1] : []))
  return marcos.length ? { numero: t.numero, lado, marcos } : null
}

export async function getConflito(playerId: string) {
  const t = await temporadaVista()
  const agora = Date.now()
  if (!t) {
    const [p] = await run<{ inicio: Date | null }>(pool, `SELECT min(${inicioDoDia('inicio')}) AS inicio FROM temporadas`)
    return { temporada: null, agora, proxima: p.inicio?.getTime() ?? null }
  }
  const v = await valores()
  const vi = await vinculo(pool, playerId, t)
  const missoes = !t.encerrada && vi.lado ? await acertaMissoes(pool, playerId, v) : null
  const m = await momento(pool, t)
  const [p, s, vendas, minhas, pegos, [prox]] = await Promise.all([
    placar(pool, t, m.corte),
    saldo(pool, playerId, t),
    run<{ item: string; n: number }>(pool, 'SELECT item, count(*)::int AS n FROM conflito_compras WHERE temporada_id = $1 GROUP BY item', [t.id]),
    run<{ item: string; n: number }>(pool, 'SELECT item, count(*)::int AS n FROM conflito_compras WHERE player_id = $1 GROUP BY item', [playerId]),
    run<{ marco: number }>(pool, 'SELECT marco FROM conflito_resgates WHERE temporada_id = $1 AND player_id = $2 ORDER BY marco', [t.id, playerId]),
    run<{ inicio: Date | null }>(pool, `SELECT ${inicioDoDia('inicio')} AS inicio FROM temporadas WHERE inicio > ${HOJE_BR} ORDER BY inicio LIMIT 1`),
  ])
  const aberta = t.encerrada || m.sabado
  const feitos = vi.lado ? METAS.filter((x) => p[vi.lado!] >= x).length : 0
  const mostra = t.encerrada || (aberta && !!vi.lado)
  const loja = vi.lado ? LOJA[vi.lado] : []
  const conta = (l: { item: string; n: number }[], id: string) => l.find((x) => x.item === id)?.n ?? 0
  return {
    temporada: { numero: t.numero, comeca: t.comeca, acaba: t.acaba, encerrada: t.encerrada },
    proxima: prox?.inicio?.getTime() ?? null,
    agora,
    lado: vi.lado,
    ant: vi.ant,
    feitas: vi.feitas,
    trocou: vi.trocou,
    pen: vi.lado && !vi.trocou ? penalidade(s.ganho, vi.feitas) : 0,
    karma: s.saldo,
    contribuiu: s.dele > 0,
    /** Só no sábado, para quem tem lado, ou para todos no fim. */
    placar: mostra ? p : null,
    aberta,
    feitos,
    campeao: vi.lado && feitos === METAS.length ? await campeao(pool, t, m.corte, p) : null,
    vendidos: Object.fromEntries(loja.map((x) => [x.id, conta(vendas, x.id)])),
    compras: Object.fromEntries(loja.map((x) => [x.id, conta(minhas, x.id)])),
    pegos: pegos.map((x) => x.marco),
    atrasados: await atrasados(playerId, t),
    valores: v,
    missoes,
  }
}

/* ------------------------------------------------------------------ Escolher e trocar */

const SEM_TEMPORADA = 'Não há temporada aberta agora.'
async function aberta(c: Queryable) {
  const t = await temporadaVista(c)
  if (!t) throw new RecordError(SEM_TEMPORADA, 409)
  if (t.encerrada) throw new RecordError('A temporada já terminou.', 409)
  return t
}
/** Uma ação do Conflito por vez para a mesma pessoa (escolha, troca, compra e resgate mexem no mesmo saldo). */
const minhaVez = (c: PoolClient, playerId: string) => run(c, "SELECT pg_advisory_xact_lock(hashtext('devo:karma:' || $1))", [playerId])

/** Escolhe o lado ou troca de lado. `de` e `pen` são o que a pessoa viu ao confirmar: se mudou, nada acontece. */
export async function escolherLado(playerId: string, b: { lado?: unknown; de?: unknown; pen?: unknown }) {
  if (!isLado(b.lado)) throw new RecordError('Lado desconhecido.')
  const novo = b.lado
  return txAs(playerId, async (c) => {
    await minhaVez(c, playerId)
    const t = await aberta(c)
    const vi = await vinculo(c, playerId, t)
    if (vi.lado === novo) return { lado: novo, pen: 0, ja: true }
    if (!vi.lado) {
      await run(c, 'INSERT INTO conflito_lados (temporada_id, player_id, lado) VALUES ($1, $2, $3)', [t.id, playerId, novo])
      return { lado: novo, pen: 0 }
    }
    if (b.de !== vi.lado) throw new RecordError('Você já tem um lado nesta temporada.', 409)
    if (vi.trocou) throw new RecordError('Você já trocou de lado nesta temporada.', 409)
    const pen = penalidade((await saldo(c, playerId, t)).ganho, vi.feitas)
    if (Number(b.pen) !== pen) throw new RecordError('O seu Karma mudou agora há pouco. Confira de novo antes de trocar.', 409, 'mudou')
    if (pen) await run(c, "INSERT INTO conflito_karma (temporada_id, player_id, lado, delta, conta, motivo, idem_key) VALUES ($1, $2, $3, $4, false, 'troca', $5)", [t.id, playerId, vi.lado, -pen, `troca:${t.id}:${playerId}`])
    await run(c, 'UPDATE conflito_lados SET lado = $3, trocou_em = now() WHERE temporada_id = $1 AND player_id = $2', [t.id, playerId, novo])
    return { lado: novo, pen }
  })
}

/* ------------------------------------------------------------------ Loja e Marcos */

const idemDe = (v: unknown) => {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{6,64}$/.test(v)) throw new RecordError('Pedido inválido. Atualize a página.')
  return v
}
/** Tempo que aquele pedido deu: vai na repetição, para o pulso não perder o que a primeira resposta levava. */
const tempoDaLoja = (item: string) => {
  const x = [...LOJA.companhia, ...LOJA.ordem].find((m) => m.id === item)
  return x && 'minutos' in x.da ? x.da.minutos * 60_000 : 0
}
const comTempo = async (playerId: string) => (await drainTime(playerId).catch(() => 0)) || undefined

export async function comprar(playerId: string, b: { item?: unknown; idem?: unknown }) {
  const idem = `loja:${playerId}:${idemDe(b.idem)}`
  const out = await txAs(playerId, async (c) => {
    await minhaVez(c, playerId)
    const [ja] = await run<{ item: string }>(c, 'SELECT item FROM conflito_compras WHERE idem_key = $1', [idem])
    if (ja) return { item: ja.item, ja: true, tempoMs: tempoDaLoja(ja.item) }
    const t = await temporadaVista(c)
    if (!t) throw new RecordError(SEM_TEMPORADA, 409)
    const { lado } = await vinculo(c, playerId, t)
    if (!lado) throw new RecordError('Escolha um lado para usar a Loja de Karma.', 409)
    const x = LOJA[lado].find((m) => m.id === b.item)
    if (!x) throw new RecordError('Este item não está na loja do seu lado.', 404)
    await run(c, "SELECT pg_advisory_xact_lock(hashtext('devo:loja:' || $1))", [x.id])
    if (x.unico && (await run(c, 'SELECT 1 FROM conflito_compras WHERE player_id = $1 AND item = $2', [playerId, x.id])).length) throw new RecordError('Você já tem este item.', 409)
    const [{ n }] = await run<{ n: number }>(c, 'SELECT count(*)::int AS n FROM conflito_compras WHERE temporada_id = $1 AND item = $2', [t.id, x.id])
    if (n >= x.limite) throw new RecordError('Este item acabou no mundo inteiro.', 409)
    const s = await saldo(c, playerId, t)
    if (s.saldo < x.preco) throw new RecordError(`Faltam ${(x.preco - s.saldo).toLocaleString('pt-BR')} de Karma.`, 409)
    await run(c, 'INSERT INTO conflito_compras (temporada_id, player_id, item, preco, idem_key) VALUES ($1, $2, $3, $4, $5)', [t.id, playerId, x.id, x.preco, idem])
    await run(c, "INSERT INTO conflito_karma (temporada_id, player_id, lado, delta, conta, motivo, ref, idem_key) VALUES ($1, $2, $3, $4, false, 'loja', $5, $6)", [t.id, playerId, lado, -x.preco, x.id, idem])
    if ('minutos' in x.da) await creditMinutes(playerId, x.da.minutos, c)
    else await grantItem({ playerId, item: x.da.item, quantidade: 1, motivo: 'conflito.loja', ref: x.id, idem }, c)
    return { item: x.id }
  })
  return { ...out, timeDeltaMs: await comTempo(playerId) }
}

export async function resgatarMarco(playerId: string, b: { marco?: unknown; numero?: unknown }) {
  const n = Number(b.marco)
  if (!Number.isInteger(n) || n < 1 || n > METAS.length) throw new RecordError('Marco desconhecido.')
  const out = await txAs(playerId, async (c) => {
    await minhaVez(c, playerId)
    const vista = await temporadaVista(c)
    // a anterior também vale: quem não abriu a tela antes de a nova começar não perde o prêmio
    const t = vista && b.numero === vista.numero - 1 ? await temporadaEncerrada(c, vista.numero - 1) : vista
    if (!t || (b.numero !== undefined && b.numero !== t.numero)) throw new RecordError(t ? 'Os prêmios desta temporada não estão mais disponíveis.' : SEM_TEMPORADA, 409)
    const [ja] = await run<{ entregue: string[]; lado: Lado }>(c, 'SELECT entregue, lado FROM conflito_resgates WHERE temporada_id = $1 AND player_id = $2 AND marco = $3', [t.id, playerId, n])
    if (ja) return { marco: n, recebeu: ja.entregue, ja: true, tempoMs: premiosDoMarco(ja.lado)[n - 1].reduce((s, x) => s + (x.t === 'tempo' ? x.minutos * 60_000 : 0), 0) }
    const { lado } = await vinculo(c, playerId, t)
    if (!lado) throw new RecordError('Escolha um lado para receber os prêmios dos Marcos.', 409)
    const m = await momento(c, t)
    const p = await placar(c, t, m.corte)
    if (p[lado] < METAS[n - 1]) throw new RecordError('O seu lado ainda não alcançou este Marco.', 409)
    const meu = (await saldo(c, playerId, t)).dele
    if (meu < PISO_MARCO[n - 1]) throw new RecordError(`Este Marco pede ${PISO_MARCO[n - 1]} de Karma seu para a ${LADO_NOME[lado]} nesta temporada. Você tem ${Math.max(0, meu)}.`, 409)
    const idem = `marco:${t.id}:${n}:${playerId}`
    const recebeu: string[] = []
    for (const [i, x] of premiosDoMarco(lado)[n - 1].entries()) {
      if (x.t === 'tempo') {
        await creditMinutes(playerId, x.minutos, c)
        recebeu.push(`+${x.minutos / 60} horas de Tempo`)
      } else if (x.t === 'carta') {
        const k = randomCardOfRarity(x.raridade)
        await deliverCard({ playerId, cardId: k.id, origem: `Evento de Conflito · Marco ${n}`, ref: t.id, idem: `${idem}:${i}` }, c)
        recebeu.push(`Carta ${k.name}`)
      } else if (x.t === 'item') {
        await grantItem({ playerId, item: x.item, quantidade: x.q, motivo: 'conflito.marco', ref: t.id, idem: `${idem}:${i}` }, c)
        recebeu.push(x.q > 1 ? `${x.q} ${x.nome}` : x.nome)
      } else if ((await campeao(c, t, m.corte, p)) === lado) {
        const v = await valores(c)
        const [tem] = await run(c, 'SELECT 1 FROM player_items WHERE player_id = $1 AND item_key = $2 AND quantity > 0', [playerId, x.item])
        // peça única e com prazo: quem já teve em outra temporada ganha o prazo de novo
        if (!tem) await grantItem({ playerId, item: x.item, quantidade: 1, motivo: 'conflito.marco', ref: t.id, idem: `${idem}:${i}` }, c)
        await run(c, "UPDATE player_items SET expires_at = now() + make_interval(days => $3) WHERE player_id = $1 AND item_key = $2", [playerId, x.item, v.campeaoDias])
        recebeu.push(x.nome)
      }
    }
    await run(c, 'INSERT INTO conflito_resgates (temporada_id, player_id, marco, lado, entregue) VALUES ($1, $2, $3, $4, $5)', [t.id, playerId, n, lado, JSON.stringify(recebeu)])
    return { marco: n, recebeu }
  })
  return { ...out, timeDeltaMs: await comTempo(playerId) }
}
