import 'server-only'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { pool } from '@/lib/db'
import { can, cargoVisivel, normalizeCargo } from './cargos'
import { mudou } from './config-rev'
import { recordIdFor } from './deadly-votes'
import { RecordError } from './errors'
import { type Queryable, run, txAs, UUID_RE } from './fundacao-db'
import { umaVez } from './mesa-pedidos'
import { loadPessoa, requireActor, requireCan } from './permissoes-server'

/**
 * Moderação de contas (notas do Rup, item 2). A medida fica em conta_medidas (scripts/moderacao-migration.sql):
 * advertência (a pessoa lê e segue jogando), suspensão e banimento (fora do jogo até a data de retorno ou até alguém encerrar).
 * Quem está fora não passa em getCurrentPlayer (app/actions/player.ts), então nenhuma rota do jogo responde a ela.
 * O motivo é da pessoa; a nota interna e quem aplicou ficam só na Mesa.
 */

export type MedidaTipo = 'adv' | 'susp' | 'ban'
/** O que a própria pessoa recebe: nunca a nota nem quem aplicou. */
export type MedidaAviso = { id: string; t: MedidaTipo; ate: string | null; motivo: string; /** Advertências por ler depois desta. */ mais: number }
export type Conta = { player: { id: string; name: string; role: string }; medida: MedidaAviso | null }

const HOJE = "(now() AT TIME ZONE 'America/Sao_Paulo')::date"
const VALE = `m.encerrada_em IS NULL AND CASE WHEN m.tipo = 'adv' THEN m.lida_em IS NULL ELSE m.ate IS NULL OR m.ate > ${HOJE} END`
/** Com mais de uma valendo: a que segura a conta por mais tempo; no empate, a mais pesada. Advertência só depois, a mais antiga primeiro. */
const ORDEM = "(m.tipo = 'adv'), m.ate DESC NULLS FIRST, (m.tipo = 'ban') DESC, m.aplicada_em"

const semBanco = (err: unknown) => (err as { code?: string } | null)?.code === '42P01'
/** Enquanto o banco não tem a tabela, ninguém fica de fora: o jogo segue como antes, e a pergunta volta a cada minuto. */
let semTabelaAte = 0

export async function contaDoUsuario(userId: string): Promise<Conta | null> {
  if (Date.now() >= semTabelaAte) {
    try {
      const [r] = await run<{ id: string; name: string; role: string; mid: string | null; tipo: MedidaTipo; ate: string | null; motivo: string; mais: number }>(
        pool,
        `SELECT p.id, p.name, p.role, x.id AS mid, x.tipo, x.ate, x.motivo, x.mais
           FROM players p LEFT JOIN LATERAL (
             SELECT m.id, m.tipo, to_char(m.ate, 'YYYY-MM-DD') AS ate, m.motivo, (count(*) FILTER (WHERE m.tipo = 'adv') OVER ())::int - 1 AS mais FROM conta_medidas m
              WHERE m.player_id = p.id AND ${VALE} ORDER BY ${ORDEM} LIMIT 1) x ON true
          WHERE p.user_id = $1 LIMIT 1`,
        [userId],
      )
      if (!r) return null
      return { player: { id: r.id, name: r.name, role: r.role }, medida: r.mid ? { id: r.mid, t: r.tipo, ate: r.ate, motivo: r.motivo, mais: r.tipo === 'adv' ? r.mais : 0 } : null }
    } catch (err) {
      if (!semBanco(err)) throw err
      semTabelaAte = Date.now() + 60_000
    }
  }
  const [p] = await run<Conta['player']>(pool, 'SELECT id, name, role FROM players WHERE user_id = $1 LIMIT 1', [userId])
  return p ? { player: p, medida: null } : null
}

/** A conta da sessão, mesmo quando está fora do jogo. Só para a porta de entrada e o aviso; o resto usa getCurrentPlayer. */
export async function contaDaSessao(): Promise<Conta | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    return session?.user ? await contaDoUsuario(session.user.id) : null
  } catch {
    return null
  }
}

/** Suspensão ou banimento valendo: a pessoa está fora do jogo. */
export const foraDoJogo = (c: Conta | null) => !!c?.medida && c.medida.t !== 'adv'

/** "Entendi": a advertência foi lida e não aparece de novo. Repetir não faz nada. */
export async function lerAdvertencia(playerId: string, id: unknown) {
  if (typeof id !== 'string' || !UUID_RE.test(id)) throw new RecordError('Advertência não encontrada.', 404)
  await run(pool, "UPDATE conta_medidas SET lida_em = now() WHERE id = $1 AND player_id = $2 AND tipo = 'adv' AND lida_em IS NULL", [id, playerId])
}

/* ------------------------------------------------------------------ Mesa */

export type MedidaMesa = {
  id: string
  t: MedidaTipo
  ate: string | null
  motivo: string
  nota: string
  por: string
  /** Quem está lendo pode encerrar: quem aplicou ou um Owner. */
  minha: boolean
  em: number
  lida: boolean
  fim: number | null
  fimPor: string
  vale: boolean
}

/** O nome de quem é da Mesa alta não sai para Anfitrião. */
const quem = (owner: boolean, nome: string | null, cargo: string | null) => (!nome ? 'Alguém que saiu do DEVO' : !owner && normalizeCargo(cargo) === 'owner' ? 'Mesa alta' : nome)

export async function medidasDe(atorId: string, playerId: string): Promise<{ medidas?: MedidaMesa[] | null; podeModerar?: boolean }> {
  const ator = await requireActor(atorId)
  // a ficha resumida também serve a quem não modera: aí a Conduta nem vai
  if (!can(ator, 'equipe.ver')) return {}
  const pessoa = await loadPessoa(playerId)
  if (!pessoa) throw new RecordError('Jogador não encontrado.', 404)
  // pelo cargo que esta pessoa enxerga: se a tela dissesse "não pode" só para quem é da Mesa alta, entregaria quem é (aplicar recusa no servidor)
  const podeModerar = can(ator, 'conta.moderar', { pessoa: { ...pessoa, cargo: cargoVisivel(ator, pessoa.cargo) } })
  const propria = pessoa.id === ator.id
  try {
    const rows = await run<{ id: string; tipo: MedidaTipo; ate: string | null; motivo: string; nota: string | null; aplicada_por: string | null; pn: string | null; pr: string | null; aplicada_em: Date; lida_em: Date | null; fn: string | null; fr: string | null; encerrada_em: Date | null; vale: boolean }>(
      pool,
      `SELECT m.id, m.tipo, to_char(m.ate, 'YYYY-MM-DD') AS ate, m.motivo, m.nota, m.aplicada_por, a.name AS pn, a.role AS pr, m.aplicada_em, m.lida_em,
              e.name AS fn, e.role AS fr, m.encerrada_em, (${VALE}) AS vale
         FROM conta_medidas m LEFT JOIN players a ON a.id = m.aplicada_por LEFT JOIN players e ON e.id = m.encerrada_por
        WHERE m.player_id = $1 ORDER BY m.aplicada_em DESC LIMIT 200`,
      [playerId],
    )
    const owner = ator.cargo === 'owner'
    return {
      podeModerar,
      medidas: rows.map((r) => ({
        id: r.id,
        t: r.tipo,
        ate: r.ate,
        motivo: r.motivo,
        nota: propria ? '' : (r.nota ?? ''),
        por: propria ? '' : quem(owner, r.pn, r.pr),
        minha: !propria && (owner || r.aplicada_por === ator.id),
        em: r.aplicada_em.getTime(),
        lida: !!r.lida_em,
        fim: r.encerrada_em?.getTime() ?? null,
        fimPor: r.encerrada_em && !propria ? quem(owner, r.fn, r.fr) : '',
        vale: r.vale,
      })),
    }
  } catch (err) {
    if (semBanco(err)) return { medidas: null, podeModerar }
    throw err
  }
}

/** A medida que aparece ao lado do nome, na lista de jogadores. */
export async function situacoes(ids: string[], q: Queryable = pool): Promise<Record<string, { t: MedidaTipo; ate: string | null }>> {
  if (!ids.length) return {}
  try {
    const rows = await run<{ player_id: string; tipo: MedidaTipo; ate: string | null }>(
      q,
      `SELECT DISTINCT ON (m.player_id) m.player_id, m.tipo, to_char(m.ate, 'YYYY-MM-DD') AS ate FROM conta_medidas m
        WHERE m.player_id = ANY($1::uuid[]) AND ${VALE} ORDER BY m.player_id, ${ORDEM}`,
      [ids],
    )
    return Object.fromEntries(rows.map((r) => [r.player_id, { t: r.tipo, ate: r.ate }]))
  } catch (err) {
    if (semBanco(err)) return {}
    throw err
  }
}

const NOME: Record<MedidaTipo, string> = { adv: 'Advertência', susp: 'Suspensão', ban: 'Banimento' }
const TIPOS: MedidaTipo[] = ['adv', 'susp', 'ban']
const texto = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim() : '')

export async function aplicarMedida(atorId: string, b: Record<string, unknown>) {
  const tipo = TIPOS.find((t) => t === b.tipo)
  if (!tipo) throw new RecordError('Medida inválida.')
  const playerId = typeof b.playerId === 'string' ? b.playerId : ''
  const motivo = texto(b.motivo)
  const nota = texto(b.nota)
  if (motivo.length < 8) throw new RecordError(motivo ? 'O motivo está curto demais.' : 'Escreva o motivo.')
  if (motivo.length > 400) throw new RecordError('O motivo vai até 400 letras.')
  if (nota.length > 600) throw new RecordError('A nota interna vai até 600 letras.')
  const ate = tipo === 'adv' || b.ate === null || b.ate === undefined || b.ate === '' ? null : String(b.ate)
  if (ate && (!/^\d{4}-\d{2}-\d{2}$/.test(ate) || Number.isNaN(Date.parse(`${ate}T12:00:00Z`)) || new Date(`${ate}T12:00:00Z`).toISOString().slice(0, 10) !== ate)) throw new RecordError('Confira a data de retorno.')
  return txAs(atorId, async (c) => {
    const ator = await requireActor(atorId, c)
    const pessoa = await loadPessoa(playerId, c, true)
    if (!pessoa) throw new RecordError('Jogador não encontrado.', 404)
    requireCan(ator, 'conta.moderar', { pessoa }, pessoa.id === ator.id ? 'Você não modera a própria conta.' : 'Você não pode moderar esta conta.')
    if (ate) {
      const [d] = await run<{ ok: boolean }>(c, `SELECT $1::date > ${HOJE} AS ok`, [ate])
      if (!d.ok) throw new RecordError('A data de retorno precisa ser depois de hoje.')
    }
    // banir para sempre pede o Record da pessoa, também aqui
    if (tipo === 'ban' && !ate) {
      const [p] = await run<{ name: string }>(c, 'SELECT name FROM players WHERE id = $1', [playerId])
      if (String(b.record ?? '').trim().toUpperCase() !== recordIdFor(p.name)) throw new RecordError('O Record não confere.')
    }
    return umaVez(c, atorId, b.idem, { playerId, tipo, ate, motivo, nota }, async () => {
      // o que a tela mostrava como valendo: se outra pessoa da equipe aplicou algo nesse meio-tempo, quem está aqui confere antes
      const visto = Array.isArray(b.visto) ? b.visto.map(String) : null
      const outras = visto ? await run<{ tipo: MedidaTipo; ate: string | null }>(c, `SELECT m.tipo, to_char(m.ate, 'DD/MM/YYYY') AS ate FROM conta_medidas m WHERE m.player_id = $1 AND ${VALE} AND NOT (m.id::text = ANY($2)) ORDER BY ${ORDEM} LIMIT 1`, [playerId, visto]) : []
      if (outras.length) throw mudou(`Já há outra medida nesta conta, aplicada agora há pouco: ${NOME[outras[0].tipo]}${outras[0].ate ? ` até ${outras[0].ate}` : outras[0].tipo === 'adv' ? '' : ' sem data de retorno'}. Confira antes de aplicar esta também.`)
      const [m] = await run<{ id: string }>(
        c,
        'INSERT INTO conta_medidas (player_id, tipo, ate, motivo, nota, aplicada_por) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        [playerId, tipo, ate, motivo, nota || null, ator.id],
      )
      await run(c, "INSERT INTO admin_log (actor_id, action, target_id, ref, data) VALUES ($1, 'conta.medida', $2, $3, $4)", [ator.id, playerId, m.id, JSON.stringify({ tipo, ate, motivo })])
      return m.id
    })
  })
}

export async function encerrarMedida(atorId: string, id: unknown) {
  if (typeof id !== 'string' || !UUID_RE.test(id)) throw new RecordError('Medida não encontrada.', 404)
  return txAs(atorId, async (c) => {
    const ator = await requireActor(atorId, c)
    const [m] = await run<{ player_id: string; tipo: MedidaTipo; aplicada_por: string | null; encerrada_em: Date | null; vale: boolean }>(
      c,
      `SELECT m.player_id, m.tipo, m.aplicada_por, m.encerrada_em, (${VALE}) AS vale FROM conta_medidas m WHERE m.id = $1 FOR UPDATE`,
      [id],
    )
    const pessoa = m && (await loadPessoa(m.player_id, c))
    if (!m || !pessoa) throw new RecordError('Medida não encontrada.', 404)
    requireCan(ator, 'conta.moderar', { pessoa }, pessoa.id === ator.id ? 'Você não modera a própria conta.' : 'Você não pode moderar esta conta.')
    if (ator.cargo !== 'owner' && m.aplicada_por !== ator.id) throw new RecordError('Só quem aplicou ou a Mesa alta encerra esta medida.', 403)
    if (!m.vale) throw mudou(m.encerrada_em ? 'Esta medida já foi encerrada.' : m.tipo === 'adv' ? 'A pessoa já leu esta advertência.' : 'O prazo desta medida já terminou.')
    await run(c, 'UPDATE conta_medidas SET encerrada_por = $2, encerrada_em = now() WHERE id = $1', [id, ator.id])
    await run(c, "INSERT INTO admin_log (actor_id, action, target_id, ref, data) VALUES ($1, 'conta.encerrada', $2, $3, $4)", [ator.id, m.player_id, id, JSON.stringify({ tipo: m.tipo })])
  })
}
