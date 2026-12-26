import 'server-only'
import { createHash } from 'node:crypto'
import { pool } from '@/lib/db'
import { getCollections, registraCartas } from './cards'
import { can } from './cargos'
import { CARTA_LIMITES, CARTA_NATUREZAS, CARTA_TIPOS, type CartaCriada, CRIADA_RE } from './cartas-criadas'
import { mudou } from './config-rev'
import { RecordError } from './errors'
import { type Queryable, run, txAs, UUID_RE } from './fundacao-db'
import { loadActor, requireActor, requireCan } from './permissoes-server'
import type { CardNatureza, CardType, Rarity } from './types'

/**
 * Cartas criadas na Mesa (Owner e Anfitrião). A carta nasce rascunho; quando entra no jogo passa a valer em tudo o que lê `CARDS`:
 * coleção, prêmios, trocas, pacotes. Quem já está no jogo não sai mais; muda de texto, de foto e de sorteio.
 */

const CAMPOS = 'id, nome, raridade, tipo, natureza, arquetipo, peso, efeito, frase, detalhe, colecao, sorteio'
const FOTO_MAX = 400_000
const MINI_MAX = 60_000
const FRESCA_MS = 10_000
const semTabela = (err: unknown) => (err as { code?: string } | null)?.code === '42P01'

let lidaEm = 0
let naoAntes = 0
/** As cartas no jogo, para o aparelho de quem joga. */
let noJogo: CartaCriada[] = []

/**
 * Põe as cartas criadas no catálogo deste servidor. Vem junto com a sessão (moderacao-server.ts), antes de qualquer regra que olhe
 * uma carta; lê o banco no máximo a cada 10 s. Banco sem a tabela ou fora do ar: fica valendo a última lista.
 */
export async function carregaCartas(agora = false): Promise<CartaCriada[]> {
  const t = Date.now()
  if (agora ? t < naoAntes : t - lidaEm < FRESCA_MS || t < naoAntes) return noJogo
  try {
    const lista = await run<CartaCriada>(pool, `SELECT ${CAMPOS} FROM cartas_criadas WHERE publicada_em IS NOT NULL ORDER BY publicada_em, id`)
    noJogo = lista
    lidaEm = t
    registraCartas(lista)
  } catch (err) {
    if (semTabela(err)) naoAntes = t + 60_000
    else console.error('[cartas] lista não veio', err)
  }
  return noJogo
}

/* ------------------------------------------------------------------ Mesa */

type Linha = CartaCriada & { foto: string | null; rev: number; publicada_em: Date | null; mudada_em: Date; por: string | null }
export type CartaMesa = CartaCriada & { foto: string | null; rev: string; noJogo: boolean; por: string; em: number }

const paraMesa = ({ publicada_em, mudada_em, por, rev, ...c }: Linha): CartaMesa => ({ ...c, rev: String(rev), noJogo: !!publicada_em, por: por ?? '', em: +(publicada_em ?? mudada_em) })

export async function lerCartasMesa(atorId: string): Promise<{ criadas: CartaMesa[]; colecoes: string[]; limites: typeof CARTA_LIMITES }> {
  requireCan(await requireActor(atorId), 'carta.criar', undefined, 'Só Owner e Anfitrião fazem cartas.')
  const rows = await run<Linha>(
    pool,
    `SELECT ${CAMPOS.split(', ').map((k) => `c.${k}`).join(', ')}, c.foto, c.rev, c.publicada_em, c.mudada_em, p.name AS por
       FROM cartas_criadas c LEFT JOIN players p ON p.id = c.criada_por ORDER BY c.publicada_em NULLS FIRST, c.criada_em DESC`,
  )
  return { criadas: rows.map(paraMesa), colecoes: [...new Set([...getCollections().map((c) => c.name), ...rows.flatMap((r) => (r.colecao ? [r.colecao] : []))])], limites: CARTA_LIMITES }
}

const linha = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '')
function campo(v: unknown, nome: string, max: number) {
  const t = linha(v)
  if (t.length > max) throw new RecordError(`${nome}: até ${max} letras cabem na carta.`)
  return t
}
/** A foto chega como data URL JPEG, já recortada no aparelho. `undefined` = não mexer. */
function lerJpeg(v: unknown, max: number): Buffer {
  const m = typeof v === 'string' && v.length < max * 1.4 ? /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(v) : null
  const dados = m && Buffer.from(m[1], 'base64')
  if (!dados || dados.length < 100 || dados[0] !== 0xff || dados[1] !== 0xd8 || dados[2] !== 0xff) throw new RecordError('Essa foto não serve. Tente outra imagem.')
  if (dados.length > max) throw new RecordError('Foto grande demais. Tente outra imagem.', 413)
  return dados
}
function lerFoto(v: unknown, mini: unknown): { id: string; dados: Buffer; mini: Buffer | null } | null | undefined {
  if (v === undefined) return undefined
  if (v === null || v === '') return null
  const dados = lerJpeg(v, FOTO_MAX)
  return { id: createHash('sha256').update(dados).digest('hex').slice(0, 32), dados, mini: mini ? lerJpeg(mini, MINI_MAX) : null }
}
const RARIDADES: Rarity[] = ['comum', 'incomum', 'rara', 'ultra_rara', 'lendaria', 'unica', 'promocional']

/** Só a equipe entrega: nunca saem em sorteio, no Poço nem numa receita. */
const SO_DA_EQUIPE: Rarity[] = ['unica', 'promocional']

function lerCarta(b: Record<string, unknown>): Omit<CartaCriada, 'id'> {
  const nome = campo(b.nome, 'Nome', CARTA_LIMITES.nome)
  if (!nome) throw new RecordError('Escreva o nome da carta.')
  if (!RARIDADES.includes(b.raridade as Rarity)) throw new RecordError('Escolha a raridade.')
  if (!CARTA_TIPOS.includes(b.tipo as CardType)) throw new RecordError('Escolha a função.')
  if (b.natureza && !CARTA_NATUREZAS.includes(b.natureza as CardNatureza)) throw new RecordError('Essa natureza não existe.')
  if (typeof b.peso !== 'number' || !Number.isInteger(b.peso) || b.peso < 1 || b.peso > CARTA_LIMITES.peso) throw new RecordError(`O peso vai de 1 a ${CARTA_LIMITES.peso}.`)
  const detalhe = typeof b.detalhe === 'string' ? b.detalhe.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim() : ''
  if (detalhe.length > CARTA_LIMITES.detalhe) throw new RecordError(`Descrição: até ${CARTA_LIMITES.detalhe} letras.`)
  const colecao = campo(b.colecao, 'Coleção', CARTA_LIMITES.colecao)
  return {
    nome, detalhe,
    raridade: b.raridade as Rarity,
    tipo: b.tipo as CardType,
    natureza: (b.natureza as CardNatureza) || null,
    arquetipo: campo(b.arquetipo, 'Arquétipo', CARTA_LIMITES.arquetipo) || null,
    peso: b.peso,
    efeito: campo(b.efeito, 'Efeito', CARTA_LIMITES.efeito),
    frase: campo(b.frase, 'Frase', CARTA_LIMITES.frase),
    colecao: colecao && colecao !== 'Compêndio' ? colecao : null,
    sorteio: b.sorteio !== false && !SO_DA_EQUIPE.includes(b.raridade as Rarity),
  }
}

const falta = (c: Omit<CartaCriada, 'id'>, foto: string | null) => {
  if (!foto) throw new RecordError('Falta a foto da carta.')
  if (!c.efeito) throw new RecordError('Falta o efeito da carta.')
}
const anota = (c: Queryable, atorId: string, action: string, ref: string, data: object) => run(c, 'INSERT INTO admin_log (actor_id, action, ref, data) VALUES ($1, $2, $3, $4)', [atorId, action, ref, JSON.stringify(data)])
const NOMES: Record<string, string> = { nome: 'Nome', raridade: 'Raridade', tipo: 'Função', natureza: 'Natureza', arquetipo: 'Arquétipo', peso: 'Peso', efeito: 'Efeito', frase: 'Frase', detalhe: 'Descrição', colecao: 'Coleção', sorteio: 'Sorteios' }

/**
 * Cria ou muda uma carta. `publicar` = já entra no jogo. O id de uma carta nova é o número do pedido (`idem`): repetir não cria duas.
 * `rev` = a marca do que estava na tela; se outra pessoa gravou antes, volta 409 'mudou'.
 */
export async function salvarCarta(atorId: string, b: Record<string, unknown>) {
  const nova = b.novo === true
  const id = nova ? (typeof b.idem === 'string' && UUID_RE.test(b.idem) ? `criada-${b.idem.replace(/-/g, '').toLowerCase()}` : '') : String(b.id ?? '')
  if (!CRIADA_RE.test(id)) throw new RecordError('Carta inválida.')
  const x = lerCarta(b)
  const fotoNova = lerFoto(b.foto, b.mini)
  const publicar = b.publicar === true
  const r = await txAs(atorId, async (c) => {
    const ator = await requireActor(atorId, c)
    requireCan(ator, 'carta.criar', undefined, 'Só Owner e Anfitrião fazem cartas.')
    await run(c, 'SELECT pg_advisory_xact_lock(hashtext($1))', [`carta:${id}`])
    const [a] = await run<Linha>(c, `SELECT ${CAMPOS}, foto, rev, publicada_em FROM cartas_criadas WHERE id = $1`, [id])
    const foto = fotoNova === undefined ? (a?.foto ?? null) : (fotoNova?.id ?? null)
    const muda = a ? (Object.keys(NOMES) as (keyof typeof x)[]).filter((k) => a[k] !== x[k]) : []
    const mudouFoto = !!a && a.foto !== foto
    const entra = publicar && !a?.publicada_em
    if (a && !muda.length && !mudouFoto && !entra) return { id, mudou: 0 }
    if (nova ? !!a : !a) throw mudou(a ? undefined : 'Outra pessoa apagou esta carta.')
    if (a && b.rev !== String(a.rev)) throw mudou()
    if (publicar || a?.publicada_em) falta(x, foto)
    if (a && a.raridade !== x.raridade && SO_DA_EQUIPE.includes(x.raridade)) await podeSerDaEquipe(c, id, x.raridade)
    if (fotoNova) await run(c, 'INSERT INTO carta_fotos (id, dados, mini, enviada_por) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO UPDATE SET mini = COALESCE(carta_fotos.mini, EXCLUDED.mini)', [fotoNova.id, fotoNova.dados, fotoNova.mini, ator.id])
    const v = [id, x.nome, x.raridade, x.tipo, x.natureza, x.arquetipo, x.peso, x.efeito, x.frase, x.detalhe, x.colecao, x.sorteio, foto]
    if (!a) await run(c, `INSERT INTO cartas_criadas (${CAMPOS}, foto, criada_por, publicada_em) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, CASE WHEN $15 THEN clock_timestamp() END)`, [...v, ator.id, publicar])
    else
      await run(
        c,
        `UPDATE cartas_criadas SET nome = $2, raridade = $3, tipo = $4, natureza = $5, arquetipo = $6, peso = $7, efeito = $8, frase = $9, detalhe = $10, colecao = $11, sorteio = $12, foto = $13,
                rev = rev + 1, mudada_em = now(), publicada_em = CASE WHEN $14 THEN COALESCE(publicada_em, clock_timestamp()) ELSE publicada_em END WHERE id = $1`,
        [...v, publicar],
      )
    if (mudouFoto && a.foto) await soltaFoto(c, a.foto)
    await anota(c, ator.id, entra ? 'carta.no_jogo' : a ? 'carta.alterada' : 'carta.criada', id, { nome: x.nome, mudou: [...muda.map((k) => NOMES[k]), ...(mudouFoto ? ['Foto'] : [])] })
    return { id, mudou: 1 }
  })
  naoAntes = 0 // gravou: a tabela existe
  if (r.mudou) await carregaCartas(true)
  return r
}

/** Uma carta que já está no jogo só vira Única ou Promocional se nada mais a der. */
async function podeSerDaEquipe(c: Queryable, id: string, r: Rarity) {
  // só na hora: estes três também leem as cartas, e um ciclo no topo do arquivo derruba a página inicial
  const [{ lerReceitas }, { entregasDaCarta }, { getConfig }] = await Promise.all([import('./confeccao'), import('./inventario-server'), import('./progresso-server')])
  const nome = r === 'unica' ? 'Única' : 'Promocional'
  const [p] = await run(c, 'SELECT 1 FROM poco_premios WHERE card_id = $1 AND ativo LIMIT 1', [id])
  if (p) throw new RecordError(`Esta carta é prêmio do Poço. Desligue o prêmio antes de mudar para ${nome}.`, 409)
  if (lerReceitas((await getConfig('confeccao.receitas', c))?.value).some((x) => x.resultado === id)) throw new RecordError(`Uma receita da Casa faz esta carta. Mude a receita antes de passar para ${nome}.`, 409)
  if (r === 'unica' && (await entregasDaCarta(id, c)) > 1) throw new RecordError('Esta carta já foi entregue mais de uma vez: não pode virar Única.', 409)
}

/** Apaga a foto que nenhuma carta usa mais. */
const soltaFoto = (c: Queryable, id: string) => run(c, 'DELETE FROM carta_fotos f WHERE f.id = $1 AND NOT EXISTS (SELECT 1 FROM cartas_criadas x WHERE x.foto = f.id)', [id])

/** Só rascunho se apaga: uma carta no jogo pode estar na mão de alguém. */
export async function apagarCarta(atorId: string, idRaw: unknown, rev: unknown) {
  const id = String(idRaw ?? '')
  if (!CRIADA_RE.test(id)) throw new RecordError('Carta inválida.')
  return txAs(atorId, async (c) => {
    const ator = await requireActor(atorId, c)
    requireCan(ator, 'carta.criar', undefined, 'Só Owner e Anfitrião fazem cartas.')
    await run(c, 'SELECT pg_advisory_xact_lock(hashtext($1))', [`carta:${id}`])
    const [a] = await run<Linha>(c, `SELECT ${CAMPOS}, foto, rev, publicada_em FROM cartas_criadas WHERE id = $1`, [id])
    if (!a) return { mudou: 0 }
    if (a.publicada_em) throw new RecordError('Esta carta já está no jogo e não sai mais. Dá para mudar o que está escrito ou tirá-la dos sorteios.', 409)
    if (rev !== String(a.rev)) throw mudou()
    await run(c, 'DELETE FROM cartas_criadas WHERE id = $1', [id])
    if (a.foto) await soltaFoto(c, a.foto)
    await anota(c, ator.id, 'carta.apagada', id, { nome: a.nome })
    return { mudou: 1 }
  })
}

/** A foto de uma carta (`mini` = a de 256 px, se houver). De rascunho, só para quem faz cartas. */
export async function fotoDaCarta(playerId: string, id: string, mini = false): Promise<{ foto: string; dados: () => Promise<Buffer | null> } | null> {
  if (!CRIADA_RE.test(id)) return null
  const [r] = await run<{ foto: string | null; no_jogo: boolean }>(pool, 'SELECT foto, publicada_em IS NOT NULL AS no_jogo FROM cartas_criadas WHERE id = $1', [id])
  if (!r?.foto || (!r.no_jogo && !can(await loadActor(playerId), 'carta.criar'))) return null
  const foto = r.foto
  return { foto, dados: async () => (await run<{ dados: Buffer }>(pool, `SELECT ${mini ? 'COALESCE(mini, dados)' : 'dados'} AS dados FROM carta_fotos WHERE id = $1`, [foto]))[0]?.dados ?? null }
}
