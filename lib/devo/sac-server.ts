import 'server-only'
import type { PoolClient } from 'pg'
import { pool } from '@/lib/db'
import { sendPushToPlayer } from '@/lib/push'
import { cargoVisivel, normalizeCargo } from './cargos'
import { RecordError } from './errors'
import { type Queryable, run, txAs, UUID_RE } from './fundacao-db'
import { requireActor, requireCan } from './permissoes-server'

/**
 * Atendimento (SAC). A pessoa abre um pedido e conversa com a equipe; Owner e Anfitrião respondem pela Mesa.
 * Tabelas em scripts/sac-migration.sql. Quem responde aparece para a pessoa só como "Equipe": nunca o nome nem o id.
 */

export const SAC_TIPOS = ['duvida', 'problema', 'denuncia', 'sugestao'] as const
export type SacTipo = (typeof SAC_TIPOS)[number]
export type SacFala = { id: string; em: number; texto: string; equipe: boolean; /** Tem foto anexada (GET /api/sac/foto?m=<id>). */ foto: boolean; /** Só na Mesa: quem da equipe escreveu (null = Mesa alta). */ quem?: string | null }
export type SacChamado = { id: string; tipo: SacTipo; assunto: string; em: number; mexido: number; encerrado: boolean; /** A equipe já respondeu e a vez é da pessoa. */ respondido: boolean; novo: boolean }
export type SacChamadoMesa = Omit<SacChamado, 'novo'> & { playerId: string; nome: string }

const ABERTOS_MAX = 5
const FALAS_HORA = 20
const FOTOS_HORA = 6
const FOTO_MAX = 400_000
export const SAC_TEXTO_MAX = 1000
const ASSUNTO_MAX = 60

const limpo = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
function lerTexto(v: unknown, comFoto = false) {
  const t = limpo(v, SAC_TEXTO_MAX)
  if (t.length < 2 && !comFoto) throw new RecordError('Escreva a mensagem.')
  return t
}
/** A foto chega como data URL JPEG, já reduzida no aparelho (o que também tira o local onde foi feita). */
function lerFoto(v: unknown): Buffer | null {
  if (v === undefined || v === null || v === '') return null
  const m = typeof v === 'string' && v.length < FOTO_MAX * 1.4 ? /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(v) : null
  if (!m) throw new RecordError('Essa foto não serve. Tente outra imagem.')
  const b = Buffer.from(m[1], 'base64')
  if (b.length > FOTO_MAX) throw new RecordError('Foto grande demais. Tente outra imagem.', 413)
  if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) throw new RecordError('O arquivo não é uma imagem válida.')
  return b
}
function lerIdem(v: unknown) {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{6,64}$/.test(v)) throw new RecordError('Dados inválidos.')
  return v
}
function lerId(v: unknown) {
  if (typeof v !== 'string' || !UUID_RE.test(v)) throw new RecordError('Pedido não encontrado.', 404)
  return v
}

type Linha = { id: string; tipo: SacTipo; assunto: string; criado_em: Date; fala_em: Date; resposta_em: Date | null; lido_em: Date | null; encerrado_em: Date | null }
const COLUNAS = 'c.id, c.tipo, c.assunto, c.criado_em, c.fala_em, c.resposta_em, c.lido_em, c.encerrado_em'
const base = (r: Linha) => ({
  id: r.id,
  tipo: r.tipo,
  assunto: r.assunto,
  em: +r.criado_em,
  mexido: Math.max(+r.fala_em, +(r.resposta_em ?? 0)),
  encerrado: !!r.encerrado_em,
  respondido: !!r.resposta_em && +r.resposta_em >= +r.fala_em,
})
const NOVO = 'c.resposta_em IS NOT NULL AND (c.lido_em IS NULL OR c.resposta_em > c.lido_em)'

/** Respostas da equipe ainda não lidas. Banco sem a tabela: zero, sem derrubar quem chamou. */
export async function sacNovas(playerId: string): Promise<number> {
  const r = await pool.query<{ n: number }>(`SELECT count(*)::int AS n FROM sac_chamados c WHERE c.player_id = $1 AND ${NOVO}`, [playerId]).catch(() => null)
  return r?.rows[0]?.n ?? 0
}

export async function sacMeus(playerId: string): Promise<{ chamados: SacChamado[] }> {
  const l = await run<Linha>(pool, `SELECT ${COLUNAS} FROM sac_chamados c WHERE c.player_id = $1 ORDER BY (c.encerrado_em IS NULL) DESC, GREATEST(c.fala_em, c.resposta_em) DESC LIMIT 40`, [playerId])
  return { chamados: l.map((r) => ({ ...base(r), novo: !!r.resposta_em && (!r.lido_em || +r.resposta_em > +r.lido_em) })) }
}

async function falas(q: Queryable, id: string) {
  return run<{ id: string; em: Date; texto: string; da_equipe: boolean; foto: boolean; nome: string | null; cargo: string | null }>(
    q,
    `SELECT * FROM (SELECT m.id, m.em, m.texto, m.da_equipe, EXISTS (SELECT 1 FROM sac_fotos f WHERE f.mensagem_id = m.id) AS foto, p.name AS nome, p.role AS cargo
       FROM sac_mensagens m LEFT JOIN players p ON p.id = m.autor_id
      WHERE m.chamado_id = $1 ORDER BY m.em DESC LIMIT 200) x ORDER BY x.em`,
    [id],
  )
}

export async function sacConversa(playerId: string, idRaw: unknown): Promise<{ chamado: SacChamado; falas: SacFala[] }> {
  const id = lerId(idRaw)
  const [r] = await run<Linha>(pool, `SELECT ${COLUNAS} FROM sac_chamados c WHERE c.id = $1 AND c.player_id = $2`, [id, playerId])
  if (!r) throw new RecordError('Pedido não encontrado.', 404)
  const l = await falas(pool, id)
  return { chamado: { ...base(r), novo: !!r.resposta_em && (!r.lido_em || +r.resposta_em > +r.lido_em) }, falas: l.map((m) => ({ id: m.id, em: +m.em, texto: m.texto, equipe: m.da_equipe, foto: m.foto })) }
}

/** `ate` = a hora da última fala que a pessoa viu: uma resposta que chegou depois continua como nova. */
export async function sacLido(playerId: string, idRaw: unknown, ate: unknown) {
  const t = Number(ate)
  if (!Number.isFinite(t) || t <= 0 || t > 8e15) throw new RecordError('Dados inválidos.')
  // a hora viaja em milissegundos e o banco guarda microssegundos: fecha o milissegundo inteiro
  await run(pool, "UPDATE sac_chamados SET lido_em = GREATEST(lido_em, LEAST(to_timestamp($3::float8 / 1000) + interval '1 millisecond', now())) WHERE id = $1 AND player_id = $2", [lerId(idRaw), playerId, t])
}

/** O mesmo envio de novo devolve o que já foi gravado. */
async function jaFoi(c: PoolClient, autorId: string, idem: string, texto: string, foto: Buffer | null = null) {
  await run(c, 'SELECT pg_advisory_xact_lock(hashtext($1))', [`devo-sac:${autorId}`])
  const [m] = await run<{ chamado_id: string; texto: string; dados: Buffer | null }>(c, 'SELECT m.chamado_id, m.texto, f.dados FROM sac_mensagens m LEFT JOIN sac_fotos f ON f.mensagem_id = m.id WHERE m.autor_id = $1 AND m.idem = $2', [autorId, idem])
  if (m && (m.texto !== texto || !!m.dados !== !!foto || (foto && m.dados && !foto.equals(m.dados)))) throw new RecordError('O pedido anterior já entrou, como estava antes da mudança. Para enviar este também, confirme de novo.', 409)
  return m?.chamado_id ?? null
}
async function semExagero(c: PoolClient, playerId: string, comFoto: boolean) {
  const [n] = await run<{ n: number }>(c, "SELECT count(*)::int AS n FROM sac_mensagens WHERE autor_id = $1 AND NOT da_equipe AND em > now() - interval '1 hour'", [playerId])
  if (n.n >= FALAS_HORA) throw new RecordError('Muitas mensagens em pouco tempo. Espere um pouco para escrever de novo.', 429)
  if (!comFoto) return
  const [f] = await run<{ n: number }>(c, "SELECT count(*)::int AS n FROM sac_mensagens m JOIN sac_fotos f ON f.mensagem_id = m.id WHERE m.autor_id = $1 AND m.em > now() - interval '1 hour'", [playerId])
  if (f.n >= FOTOS_HORA) throw new RecordError('Muitas fotos em pouco tempo. Mande só o texto ou espere um pouco.', 429)
}
async function grava(c: PoolClient, id: string, autorId: string, equipe: boolean, texto: string, idem: string, foto: Buffer | null = null) {
  const [m] = await run<{ id: string }>(c, 'INSERT INTO sac_mensagens (chamado_id, autor_id, da_equipe, texto, idem) VALUES ($1, $2, $3, $4, $5) RETURNING id', [id, autorId, equipe, texto, idem])
  if (foto) await run(c, 'INSERT INTO sac_fotos (mensagem_id, dados) VALUES ($1, $2)', [m.id, foto])
}

/** A foto de uma mensagem: só quem abriu o pedido ou quem atende. Para os outros, é como se não existisse. */
export async function sacFoto(playerId: string, idRaw: unknown): Promise<Buffer> {
  const [r] = await run<{ player_id: string; dados: Buffer }>(pool, 'SELECT c.player_id, f.dados FROM sac_fotos f JOIN sac_mensagens m ON m.id = f.mensagem_id JOIN sac_chamados c ON c.id = m.chamado_id WHERE f.mensagem_id = $1', [lerId(idRaw)])
  if (!r) throw new RecordError('Foto não encontrada.', 404)
  if (r.player_id !== playerId) requireCan(await requireActor(playerId), 'sac.atender', undefined, 'Foto não encontrada.')
  return r.dados
}

export async function sacAbrir(playerId: string, b: Record<string, unknown>) {
  const tipo = SAC_TIPOS.find((t) => t === b.tipo)
  if (!tipo) throw new RecordError('Escolha o motivo.')
  const assunto = limpo(b.assunto, ASSUNTO_MAX).replace(/\s+/g, ' ')
  if (assunto.length < 3) throw new RecordError('Dê um assunto ao pedido.')
  const foto = lerFoto(b.foto)
  const texto = lerTexto(b.texto, !!foto)
  const idem = lerIdem(b.idem)
  const r = await txAs(playerId, async (c) => {
    const ja = await jaFoi(c, playerId, idem, texto, foto)
    if (ja) return { id: ja, avisar: [] as string[] }
    const [n] = await run<{ n: number }>(c, 'SELECT count(*)::int AS n FROM sac_chamados WHERE player_id = $1 AND encerrado_em IS NULL', [playerId])
    if (n.n >= ABERTOS_MAX) throw new RecordError(`Você já tem ${ABERTOS_MAX} pedidos abertos. Continue por um deles.`, 409)
    await semExagero(c, playerId, !!foto)
    const [x] = await run<{ id: string }>(c, 'INSERT INTO sac_chamados (player_id, tipo, assunto) VALUES ($1, $2, $3) RETURNING id', [playerId, tipo, assunto])
    await grava(c, x.id, playerId, false, texto, idem, foto)
    const eq = await run<{ id: string }>(c, "SELECT id FROM players WHERE role IN ('owner', 'anfitriao') AND id <> $1", [playerId])
    return { id: x.id, avisar: eq.map((p) => p.id) }
  })
  await Promise.all(r.avisar.map((id) => sendPushToPlayer(id, { title: 'Atendimento', body: 'Há um pedido novo na Mesa.', tag: 'sac-mesa', url: '/' }).catch(() => 0)))
  return r.id
}

export async function sacEscrever(playerId: string, idRaw: unknown, textoRaw: unknown, idemRaw: unknown, fotoRaw?: unknown) {
  const id = lerId(idRaw)
  const foto = lerFoto(fotoRaw)
  const texto = lerTexto(textoRaw, !!foto)
  const idem = lerIdem(idemRaw)
  await txAs(playerId, async (c) => {
    if (await jaFoi(c, playerId, idem, texto, foto)) return
    const [r] = await run<{ encerrado_em: Date | null }>(c, 'SELECT encerrado_em FROM sac_chamados WHERE id = $1 AND player_id = $2 FOR UPDATE', [id, playerId])
    if (!r) throw new RecordError('Pedido não encontrado.', 404)
    if (r.encerrado_em) throw new RecordError('Este pedido foi encerrado. Abra outro para continuar.', 409)
    await semExagero(c, playerId, !!foto)
    await grava(c, id, playerId, false, texto, idem, foto)
    await run(c, 'UPDATE sac_chamados SET fala_em = clock_timestamp() WHERE id = $1', [id])
  })
}

/* ------------------------------------------------------------------ Mesa */

const RECUSA = 'Só Owner e Anfitrião atendem os pedidos.'

export async function sacMesa(atorId: string): Promise<{ chamados: SacChamadoMesa[] }> {
  requireCan(await requireActor(atorId), 'sac.atender', undefined, RECUSA)
  // quem espera há mais tempo vem primeiro; os encerrados, só os últimos
  const l = await run<Linha & { player_id: string; nome: string }>(
    pool,
    `(SELECT ${COLUNAS}, c.player_id, p.name AS nome FROM sac_chamados c JOIN players p ON p.id = c.player_id WHERE c.encerrado_em IS NULL
       ORDER BY (c.resposta_em IS NULL OR c.resposta_em < c.fala_em) DESC, c.fala_em LIMIT 200)
     UNION ALL
     (SELECT ${COLUNAS}, c.player_id, p.name AS nome FROM sac_chamados c JOIN players p ON p.id = c.player_id WHERE c.encerrado_em IS NOT NULL ORDER BY c.encerrado_em DESC LIMIT 60)`,
  )
  return { chamados: l.map((r) => ({ ...base(r), playerId: r.player_id, nome: r.nome })) }
}

export async function sacMesaConversa(atorId: string, idRaw: unknown): Promise<{ id: string; falas: SacFala[] }> {
  const ator = await requireActor(atorId)
  requireCan(ator, 'sac.atender', undefined, RECUSA)
  const id = lerId(idRaw)
  const l = await falas(pool, id)
  if (!l.length) throw new RecordError('Pedido não encontrado.', 404)
  // Owner só aparece com nome para quem pode ver Owner
  const some = (cargo: string | null) => cargoVisivel(ator, cargo) === 'player' && normalizeCargo(cargo) === 'owner'
  return { id, falas: l.map((m) => ({ id: m.id, em: +m.em, texto: m.texto, equipe: m.da_equipe, foto: m.foto, quem: m.da_equipe ? (some(m.cargo) ? null : m.nome) : m.nome })) }
}

async function travado(c: PoolClient, id: string) {
  const [r] = await run<{ player_id: string; assunto: string; encerrado_em: Date | null }>(c, 'SELECT player_id, assunto, encerrado_em FROM sac_chamados WHERE id = $1 FOR UPDATE', [id])
  if (!r) throw new RecordError('Pedido não encontrado.', 404)
  return r
}
const anota = (c: PoolClient, atorId: string, acao: string, alvo: string, dados: unknown) =>
  run(c, 'INSERT INTO admin_log (actor_id, action, target_id, data) VALUES ($1, $2, $3, $4)', [atorId, acao, alvo, JSON.stringify(dados)])

export async function sacResponder(atorId: string, idRaw: unknown, textoRaw: unknown, idemRaw: unknown) {
  const id = lerId(idRaw)
  const texto = lerTexto(textoRaw)
  const idem = lerIdem(idemRaw)
  const para = await txAs(atorId, async (c) => {
    const ator = await requireActor(atorId, c)
    requireCan(ator, 'sac.atender', undefined, RECUSA)
    if (await jaFoi(c, ator.id, idem, texto)) return null
    const r = await travado(c, id)
    if (r.encerrado_em) throw new RecordError('Este pedido já foi encerrado. Reabra para responder.', 409)
    await grava(c, id, ator.id, true, texto, idem)
    // a mesma hora da mensagem: a pessoa lê até a última fala que viu, e uma hora mais nova deixaria o aviso aceso para sempre
    await run(c, 'UPDATE sac_chamados SET resposta_em = (SELECT max(em) FROM sac_mensagens WHERE chamado_id = $1 AND da_equipe) WHERE id = $1', [id])
    await anota(c, ator.id, 'sac.respondido', r.player_id, { chamado: id, assunto: r.assunto })
    return r
  })
  if (para) await sendPushToPlayer(para.player_id, { title: 'Atendimento', body: `A equipe respondeu: ${para.assunto}`, tag: `sac-${id}`, url: '/' }).catch(() => 0)
}

export async function sacEncerrar(atorId: string, idRaw: unknown, encerra: boolean) {
  const id = lerId(idRaw)
  await txAs(atorId, async (c) => {
    const ator = await requireActor(atorId, c)
    requireCan(ator, 'sac.atender', undefined, RECUSA)
    const r = await travado(c, id)
    if (!!r.encerrado_em === encerra) return
    await run(c, 'UPDATE sac_chamados SET encerrado_em = CASE WHEN $2 THEN now() END, encerrado_por = CASE WHEN $2 THEN $3::uuid END WHERE id = $1', [id, encerra, ator.id])
    await anota(c, ator.id, encerra ? 'sac.encerrado' : 'sac.reaberto', r.player_id, { chamado: id, assunto: r.assunto })
  })
}
