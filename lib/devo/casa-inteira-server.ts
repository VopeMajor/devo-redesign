import 'server-only'
import { createHash } from 'node:crypto'
import type { PoolClient } from 'pg'
import { pool } from '@/lib/db'
import { AJUSTES, type AjusteDef, type Campo, CICLO, confereCampos, horas, irmaos, oQueMudou, PARTES } from './ajustes-casa'
import { ANUNCIO_APPS, ANUNCIO_LIMITES, type AnuncioConfig, lerAnuncios } from './anuncios'
import { getAnuncios } from './anuncios-server'
import type { Recompensa } from './calendario'
import { CICLO_PADRAO, recompensaValida } from './calendario-server'
import { CARDS } from './cards'
import { recusaSoDaEquipe } from './inventario-server'
import { CARGO_LABEL, normalizeCargo } from './cargos'
import { chaveMateriais, lerReceitas, nomeCarta, type Receita } from './confeccao'
import { mudou } from './config-rev'
import { SLOT_LABEL } from './cosmeticos'
import { RecordError } from './errors'
import { type Queryable, run, txAs, UUID_RE } from './fundacao-db'
import { requireActor, requireCan } from './permissoes-server'
import { ITEM_RARITY_LABEL, isUnlockFlag, UNLOCK_LABEL } from './progresso'
import { arcanoInfo, isArcano } from './virtudes'

/**
 * Casa inteira (Mesa da equipe, só o Owner): ajustes do jogo, receitas da Confecção, anúncios do Início e o Registro.
 * Cada item é gravado sozinho e leva a marca (`rev`) do que estava na tela: se outra pessoa gravou antes, volta 409
 * `code: 'mudou'` e nada muda. Item novo leva o id feito na tela, então um pedido repetido não cria dois.
 */

const marca = (v: unknown) => createHash('sha1').update(JSON.stringify(v) ?? '').digest('hex').slice(0, 12)
const RECEITAS = 'confeccao.receitas'
const ANUNCIOS = 'home.anuncios'
const FOTO_MAX = 400_000

type Linha = { key: string; value: unknown; provisional: boolean }

async function dono(atorId: string, q: Queryable = pool) {
  const ator = await requireActor(atorId, q)
  requireCan(ator, 'config.editar', undefined, 'Só a Mesa alta mexe na casa inteira.')
  return ator
}

/** Trava as chaves (sempre na mesma ordem, para dois pedidos não se prenderem) e lê o que está lá. */
async function abre(c: PoolClient, chaves: string[]) {
  for (const k of [...new Set(chaves)].sort()) await run(c, 'SELECT pg_advisory_xact_lock(hashtext($1))', [`devo_config:${k}`])
  return le(chaves, c)
}
async function le(chaves: string[], q: Queryable = pool) {
  const rows = await run<Linha>(q, 'SELECT key, value, provisional FROM devo_config WHERE key = ANY($1)', [chaves])
  return new Map(rows.map((r) => [r.key, r]))
}
async function grava(c: PoolClient, atorId: string, key: string, value: unknown, provisional: boolean) {
  await run(
    c,
    `INSERT INTO devo_config (key, value, provisional, updated_by, updated_at) VALUES ($1, $2, $3, $4, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, provisional = EXCLUDED.provisional, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [key, JSON.stringify(value), provisional, atorId],
  )
}
const anota = (c: Queryable, atorId: string, action: string, ref: string, data: object) =>
  run(c, 'INSERT INTO admin_log (actor_id, action, ref, data) VALUES ($1, $2, $3, $4)', [atorId, action, ref, JSON.stringify(data)])

/* ------------------------------------------------------------------ Ajustes */

const vals = (m: Map<string, Linha>, chaves: string[]) => Object.fromEntries(chaves.filter((k) => m.has(k)).map((k) => [k, m.get(k)!.value]))
const partes = (m: Map<string, Linha>) => { const v = m.get(PARTES)?.value; return (v && typeof v === 'object' ? v : {}) as Record<string, boolean> }

/** Provisório = ainda espera a decisão do dono. Um pedaço de uma chave dividida pode já estar decidido antes dos outros. */
function provisorio(d: AjusteDef, m: Map<string, Linha>) {
  return d.chaves.some((k) => m.get(k)?.provisional ?? true) && (irmaos(d).length < 2 || (partes(m)[d.k] ?? true))
}
const revAjuste = (campos: Campo[], prov: boolean) => marca([campos.map((c) => c.v), prov])

const cicloDe = (v: unknown): Recompensa[] => { const l = Array.isArray(v) ? v.map(recompensaValida) : []; return l.length && l.every(Boolean) ? (l as Recompensa[]).slice(0, 14) : CICLO_PADRAO }

export async function lerCasaInteira(atorId: string) {
  await dono(atorId)
  const m = await le([...AJUSTES.flatMap((a) => a.chaves), PARTES, CICLO, RECEITAS, ANUNCIOS])
  const quadro = await getAnuncios(atorId)
  const [{ hoje }] = await run<{ hoje: string }>(pool, HOJE)
  const ciclo = cicloDe(m.get(CICLO)?.value)
  return {
    hoje,
    ajustes: AJUSTES.map((d) => {
      const campos = d.ler(vals(m, d.chaves))
      const prov = provisorio(d, m)
      return { k: d.k, area: d.area, n: d.n, nota: d.nota, cab: d.cab, min: d.min, pct: d.pct, soma: d.soma, lista: d.lista, campos, prov, rev: revAjuste(campos, prov) }
    }),
    ciclo: { premios: ciclo, rev: marca(ciclo) },
    receitas: lerReceitas(m.get(RECEITAS)?.value).map(verReceita),
    anuncios: lerAnuncios(m.get(ANUNCIOS)?.value).map(verAnuncio),
    quadro: quadro.anuncios,
  }
}
const HOJE = "SELECT to_char((now() AT TIME ZONE 'America/Sao_Paulo')::date, 'YYYY-MM-DD') AS hoje"

export async function salvarAjuste(atorId: string, b: Record<string, unknown>) {
  const d = AJUSTES.find((a) => a.k === b.k)
  if (!d) throw new RecordError('Ajuste desconhecido.')
  return txAs(atorId, async (c) => {
    const ator = await dono(atorId, c)
    const grupo = irmaos(d)
    const m = await abre(c, [...d.chaves, ...(grupo.length > 1 ? [PARTES] : [])])
    const v = vals(m, d.chaves)
    const campos = d.ler(v)
    const era = provisorio(d, m)
    if (b.rev !== revAjuste(campos, era)) throw mudou()
    const r = confereCampos(d, campos, b.v)
    if (!r.ok) throw new RecordError(r.erro)
    const prov = b.prov === true
    const mu = oQueMudou(d, campos, r.v)
    if (!mu.length && prov === era) return { mudou: 0 }
    const novo = mu.length ? d.grava(v, r.v) : v
    let linhaProv = prov
    if (grupo.length > 1) {
      const p = { ...partes(m), ...Object.fromEntries(grupo.map((a) => [a.k, a === d ? prov : provisorio(a, m)])) }
      linhaProv = grupo.some((a) => p[a.k])
      await grava(c, ator.id, PARTES, p, false)
    }
    for (const k of d.chaves) await grava(c, ator.id, k, novo[k] ?? v[k] ?? null, linhaProv)
    await anota(c, ator.id, 'config.alterada', d.k, { nome: d.n, mudou: [...mu, ...(prov === era ? [] : [`Agora é ${prov ? 'provisório' : 'definitivo'}`])], antes: v, value: novo, provisional: linhaProv })
    return { mudou: mu.length }
  })
}

export async function salvarCiclo(atorId: string, b: Record<string, unknown>) {
  return txAs(atorId, async (c) => {
    const ator = await dono(atorId, c)
    const m = await abre(c, [CICLO])
    const antes = cicloDe(m.get(CICLO)?.value)
    if (b.rev !== marca(antes)) throw mudou()
    const lista = Array.isArray(b.premios) ? b.premios.map(recompensaValida) : []
    if (lista.length !== antes.length) throw new RecordError('O ciclo precisa ter os mesmos dias.')
    const ruim = lista.findIndex((x) => !x)
    if (ruim >= 0) throw new RecordError(`Dia ${ruim + 1}: prêmio inválido.`)
    const novo = lista as Recompensa[]
    const itens = [...new Set([...novo, ...antes].flatMap((x) => (x.tipo === 'item' ? [x.item] : [])))]
    const nomes = new Map((await run<{ key: string; name: string; active: boolean }>(c, "SELECT key, name, active FROM item_defs WHERE key = ANY($1) AND kind <> 'convite'", [itens])).map((r) => [r.key, r.name]))
    novo.forEach((x, i) => { if (x.tipo === 'item' && !nomes.has(x.item)) throw new RecordError(`Dia ${i + 1}: esse item não existe no catálogo.`) })
    const diz = (x: Recompensa) => (x.tipo === 'pp' ? `${x.quantidade} P.P.` : x.tipo === 'tempo' ? `${horas(x.minutos)} de Tempo` : x.tipo === 'carta' ? `Carta ${CARTA_RAR[x.raridade] ?? x.raridade}` : `${x.quantidade} × ${nomes.get(x.item) ?? x.item}`)
    const mu = novo.flatMap((x, i) => (JSON.stringify(x) === JSON.stringify(antes[i]) ? [] : [`Dia ${i + 1}: ${diz(antes[i])} para ${diz(x)}`]))
    if (!mu.length) return { mudou: 0 }
    await grava(c, ator.id, CICLO, novo, false)
    await anota(c, ator.id, 'config.alterada', CICLO, { nome: 'Prêmios do check-in', mudou: mu, antes: { [CICLO]: antes }, value: { [CICLO]: novo }, provisional: false })
    return { mudou: mu.length }
  })
}

/* ------------------------------------------------------------------ Receitas */

const CARTA_RAR: Record<string, string> = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', ultra_rara: 'Ultra Rara', lendaria: 'Lendária' }
const ID_RE = /^[a-z0-9-]{8,40}$/
const verReceita = (r: Receita) => ({ ...r, rev: marca([chaveMateriais(r.materiais), r.resultado, r.minutos, r.espera, r.ativa]) })
const MES = 30 * 24 * 60
const minutos = (v: unknown, o: string) => {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > MES) throw new RecordError(`${o}: use de 0 a 43.200 minutos.`)
  return v
}

export async function salvarReceita(atorId: string, b: Record<string, unknown>) {
  const id = typeof b.id === 'string' && /^[a-z0-9_-]{2,40}$/.test(b.id) ? b.id : ''
  if (!id || (b.novo === true && !ID_RE.test(id))) throw new RecordError('Receita inválida.')
  const materiais = Array.isArray(b.materiais) ? b.materiais.map(String) : []
  const existe = (k: string) => CARDS.some((x) => x.id === k)
  if (materiais.length < 2) throw new RecordError('Escolha ao menos duas cartas.')
  if (materiais.length > 20) throw new RecordError('Uma receita leva até 20 cartas.')
  if (!materiais.every(existe)) throw new RecordError('Carta desconhecida nos materiais.')
  if (typeof b.resultado !== 'string' || !existe(b.resultado)) throw new RecordError('Escolha a carta que sai.')
  const nova: Receita = { id, materiais, resultado: b.resultado, minutos: minutos(b.minutos, 'Tempo'), espera: minutos(b.espera, 'Espera'), ativa: b.ativa !== false }
  return txAs(atorId, async (c) => {
    const ator = await dono(atorId, c)
    const lista = lerReceitas((await abre(c, [RECEITAS])).get(RECEITAS)?.value)
    const i = lista.findIndex((r) => r.id === id)
    if (i >= 0 && verReceita(lista[i]).rev === verReceita(nova).rev) return { id, mudou: 0 }
    if (b.novo === true ? i >= 0 : i < 0 || b.rev !== verReceita(lista[i]).rev) throw mudou(i < 0 ? 'Outra pessoa apagou esta receita.' : undefined)
    if (nova.ativa) await recusaSoDaEquipe(nova.resultado, c)
    if (lista.some((r) => r.id !== id && chaveMateriais(r.materiais) === chaveMateriais(materiais))) throw new RecordError('Já existe uma receita com estas cartas.', 409)
    const antes = lista[i]
    if (antes) lista[i] = nova
    else lista.push(nova)
    await grava(c, ator.id, RECEITAS, lista, false)
    const mu = antes
      ? [chaveMateriais(antes.materiais) !== chaveMateriais(materiais) && 'Materiais trocados', antes.resultado !== nova.resultado && `Resultado: ${nomeCarta(antes.resultado)} para ${nomeCarta(nova.resultado)}`, antes.minutos !== nova.minutos && `Tempo: ${horas(antes.minutos)} para ${horas(nova.minutos)}`, antes.espera !== nova.espera && `Espera: ${horas(antes.espera)} para ${horas(nova.espera)}`, antes.ativa !== nova.ativa && (nova.ativa ? 'Ligada' : 'Desligada')].filter(Boolean)
      : [`${materiais.length} cartas`, `Tempo de ${horas(nova.minutos)} e espera de ${horas(nova.espera)}`, ...(nova.ativa ? [] : ['Desligada'])]
    await anota(c, ator.id, antes ? 'config.receita.alterada' : 'config.receita.criada', id, { nome: nomeCarta(nova.resultado), mudou: mu, receita: nova })
    return { id, mudou: 1 }
  })
}

export async function apagarReceita(atorId: string, idRaw: unknown, rev: unknown) {
  return txAs(atorId, async (c) => {
    const ator = await dono(atorId, c)
    const lista = lerReceitas((await abre(c, [RECEITAS])).get(RECEITAS)?.value)
    const r = lista.find((x) => x.id === idRaw)
    if (!r) return { mudou: 0 }
    if (rev !== verReceita(r).rev) throw mudou()
    await grava(c, ator.id, RECEITAS, lista.filter((x) => x !== r), false)
    await anota(c, ator.id, 'config.receita.apagada', r.id, { nome: nomeCarta(r.resultado), receita: r })
    return { mudou: 1 }
  })
}

/* ------------------------------------------------------------------ Anúncios do Início */

const verAnuncio = (a: AnuncioConfig) => ({ ...a, rev: marca([a.titulo, a.texto, a.app, a.ate, ...(a.foto ? [a.foto] : [])]) })
const texto = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '')
/** A foto chega como data URL JPEG, já reduzida no aparelho (o que também tira o local onde foi feita). `undefined` = não mexer. */
function lerFoto(v: unknown): { id: string; dados: Buffer } | null | undefined {
  if (v === undefined) return undefined
  if (v === null || v === '') return null
  const m = typeof v === 'string' && v.length < FOTO_MAX * 1.4 ? /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(v) : null
  const dados = m && Buffer.from(m[1], 'base64')
  if (!dados || dados.length < 100 || dados[0] !== 0xff || dados[1] !== 0xd8 || dados[2] !== 0xff) throw new RecordError('Essa foto não serve. Tente outra imagem.')
  if (dados.length > FOTO_MAX) throw new RecordError('Foto grande demais. Tente outra imagem.', 413)
  return { id: createHash('sha256').update(dados).digest('hex').slice(0, 32), dados }
}
const dataBr = (d: string) => d.split('-').reverse().slice(0, 2).join('/')

export async function salvarAnuncio(atorId: string, b: Record<string, unknown>) {
  const id = typeof b.id === 'string' && /^[a-z0-9-]{1,40}$/.test(b.id) ? b.id : ''
  if (!id || (b.novo === true && !ID_RE.test(id))) throw new RecordError('Anúncio inválido.')
  const titulo = texto(b.titulo), corpo = texto(b.texto)
  if (!titulo) throw new RecordError('Escreva o título.')
  if (titulo.length > ANUNCIO_LIMITES.titulo || corpo.length > ANUNCIO_LIMITES.texto) throw new RecordError('Texto longo demais para o quadro.')
  const app = b.app ? ANUNCIO_APPS.find(([k]) => k === b.app)?.[0] : null
  if (app === undefined) throw new RecordError('Esse aplicativo não abre pelo anúncio.')
  const ate = b.ate ? String(b.ate) : null
  if (ate && (!/^\d{4}-\d{2}-\d{2}$/.test(ate) || Number.isNaN(Date.parse(`${ate}T12:00:00Z`)))) throw new RecordError('Data inválida.')
  const foto = lerFoto(b.foto)
  return txAs(atorId, async (c) => {
    const ator = await dono(atorId, c)
    const lista = lerAnuncios((await abre(c, [ANUNCIOS])).get(ANUNCIOS)?.value)
    const i = lista.findIndex((a) => a.id === id)
    const antes = lista[i]
    const novo: AnuncioConfig = { id, titulo, texto: corpo, app, ate, foto: foto === undefined ? (antes?.foto ?? null) : (foto?.id ?? null) }
    const pos = typeof b.pos === 'number' && Number.isInteger(b.pos) ? Math.max(0, Math.min(b.pos, antes ? lista.length - 1 : lista.length)) : antes ? i : 0
    const igual = !!antes && verAnuncio(antes).rev === verAnuncio(novo).rev
    if (igual && (b.novo === true || pos === i)) return { id, mudou: 0 }
    if (b.novo === true ? !!antes : !antes || b.rev !== verAnuncio(antes).rev) throw mudou(antes ? undefined : 'Outra pessoa removeu este anúncio.')
    if (!antes && lista.length >= ANUNCIO_LIMITES.max) throw new RecordError(`O limite é de ${ANUNCIO_LIMITES.max} anúncios. Remova um para publicar outro.`, 409)
    const [{ hoje }] = await run<{ hoje: string }>(c, HOJE)
    if (ate && ate < hoje && ate !== antes?.ate) throw new RecordError('Essa data já passou.')
    if (antes) lista.splice(i, 1)
    lista.splice(pos, 0, novo)
    if (foto) await run(c, 'INSERT INTO anuncio_fotos (id, dados, enviada_por) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING', [foto.id, foto.dados, ator.id])
    await grava(c, ator.id, ANUNCIOS, lista, false)
    if (antes?.foto && antes.foto !== novo.foto) await soltaFoto(c, antes.foto, lista)
    await anota(c, ator.id, antes ? 'config.anuncio.alterado' : 'config.anuncio.publicado', id, { nome: titulo, mudou: [...(ate ? [`Até ${dataBr(ate)}`] : []), ...((antes?.foto ?? null) !== novo.foto ? [novo.foto ? 'Foto nova' : 'Sem foto'] : []), ...(antes && pos !== i ? [`Lugar: ${i + 1}º para ${pos + 1}º`] : [])], anuncio: novo })
    return { id, mudou: 1 }
  })
}

/** Apaga a foto que nenhum anúncio usa mais. */
async function soltaFoto(c: Queryable, id: string, lista: AnuncioConfig[]) {
  if (!lista.some((x) => x.foto === id)) await run(c, 'DELETE FROM anuncio_fotos WHERE id = $1', [id])
}

export async function tirarAnuncio(atorId: string, idRaw: unknown, rev: unknown) {
  return txAs(atorId, async (c) => {
    const ator = await dono(atorId, c)
    const lista = lerAnuncios((await abre(c, [ANUNCIOS])).get(ANUNCIOS)?.value)
    const a = lista.find((x) => x.id === idRaw)
    if (!a) return { mudou: 0 }
    if (rev !== verAnuncio(a).rev) throw mudou()
    const ficam = lista.filter((x) => x !== a)
    await grava(c, ator.id, ANUNCIOS, ficam, false)
    if (a.foto) await soltaFoto(c, a.foto, ficam)
    await anota(c, ator.id, 'config.anuncio.removido', a.id, { nome: a.titulo, anuncio: a })
    return { mudou: 1 }
  })
}

/* ------------------------------------------------------------------ Registro: o que a equipe fez, em palavras */

/** Assunto → começos de ação em `admin_log`. */
const ASSUNTO: Record<string, string[]> = {
  rec: ['recompensa.', 'item.', 'horas.'], car: ['cargo.', 'autorizacao.'], mod: ['conta.', 'sac.'], vin: ['dealer.'], lib: ['desbloqueio.'], dv: ['deadly_vote.', 'karma.'], sal: ['salao.'], cos: ['cosmetico.'],
  poc: ['poco.'], cfg: ['config.', 'catalogo.', 'carta.'], vir: ['virtudes.'], cal: ['calendario.'], cor: ['corporacao.'], con: ['convite.'], tem: ['temporada.'],
}
const TITULO: Record<string, string> = {
  'recompensa.entregue': 'Recompensa entregue', 'recompensa.desfeita': 'Recompensa desfeita', 'recompensa.rito': 'Tempo mudado pelo altar', 'item.conceder': 'Item entregue', 'item.retirar': 'Item retirado',
  'conta.medida': 'Medida aplicada', 'conta.encerrada': 'Medida encerrada', 'sac.respondido': 'Pedido respondido', 'sac.encerrado': 'Pedido encerrado', 'sac.reaberto': 'Pedido reaberto', 'cargo.alterado': 'Cargo alterado', 'autorizacao.concedida': 'Autorização concedida', 'autorizacao.revogada': 'Autorização retirada', 'dealer.supervisor': 'Dealer transferido',
  'desbloqueio.liberado': 'Sistema liberado', 'desbloqueio.revogado': 'Sistema trancado', 'deadly_vote.resultado': 'Resultado aplicado', 'deadly_vote.red_coringa': 'Red Coringa', 'karma.ajustado': 'Karma ajustado', 'horas.dadas': 'Horas dadas',
  'salao.lote.aprovado': 'Lote aprovado', 'salao.lote.editado': 'Lote alterado', 'salao.lote.cancelado': 'Lote cancelado', 'salao.aberto': 'Salão aberto', 'salao.fechado': 'Salão fechado', 'salao.calendario': 'Calendário do Salão alterado', 'salao.relogio': 'Relógio do Salão alterado',
  'cosmetico.concedido': 'Cosmético concedido', 'cosmetico.revogado': 'Cosmético revogado', 'cosmetico.item': 'Cosmético salvo', 'cosmetico.asset': 'Arte enviada', 'cosmetico.removido': 'Cosmético retirado', 'cosmetico.item_removido': 'Cosmético fora do catálogo',
  'poco.premio.criado': 'Prêmio do Poço incluído', 'poco.premio.editado': 'Prêmio do Poço alterado', 'poco.premio.ativado': 'Prêmio do Poço ligado', 'poco.premio.desativado': 'Prêmio do Poço desligado', 'poco.premio.removido': 'Prêmio do Poço removido', 'poco.pesos': 'Pesos do Poço alterados', 'poco.secao.item_incluido': 'Item posto no Poço', 'poco.secao.item_removido': 'Item tirado do Poço',
  'config.alterada': 'Configuração alterada', 'config.receita.criada': 'Receita criada', 'config.receita.alterada': 'Receita alterada', 'config.receita.apagada': 'Receita apagada', 'config.anuncio.publicado': 'Anúncio publicado', 'config.anuncio.alterado': 'Anúncio alterado', 'config.anuncio.removido': 'Anúncio removido', 'catalogo.item': 'Item do catálogo salvo',
  'virtudes.arcano': 'Arcano definido', 'virtudes.potencial': 'P.P. ajustados', 'virtudes.evolucao': 'Virtudes evoluídas', 'virtudes.arcano_despertado': 'Arcano despertado', 'virtudes.arcano_escolhido': 'Arcano escolhido', 'virtudes.arcano_texto': 'Texto de Arcano editado',
  'calendario.evento.criado': 'Evento criado', 'calendario.evento.editado': 'Evento alterado', 'calendario.evento.removido': 'Evento removido', 'calendario.regras': 'Regras do check-in alteradas',
  'corporacao.aprovada': 'Corporação aprovada', 'corporacao.recusada': 'Corporação recusada', 'corporacao.classificada': 'Corporação classificada', 'convite.gerado': 'Convite gerado', 'convite.revogado': 'Convite revogado',
  'carta.criada': 'Carta criada', 'carta.alterada': 'Carta alterada', 'carta.no_jogo': 'Carta posta no jogo', 'carta.apagada': 'Rascunho de carta apagado',
  'temporada.salva': 'Temporada salva', 'temporada.apagada': 'Temporada desmarcada',
}
const CHAVE: Record<string, string> = {
  'virtudes.afinidades': 'Afinidades dos Arcanos', 'virtudes.estagios': 'Limites por Estágio', 'virtudes.arcanos': 'Textos dos Arcanos', 'salao.calendario': 'Calendário do Salão', 'calendario.checkin.regras': 'Regras do check-in',
  'poco.probabilidades': 'Pesos do Poço', 'poco.manivela': 'Manivela', 'confeccao.regras': 'Regras da Confecção', 'virtudes.fontes': 'Fontes de P.P.', [CICLO]: 'Prêmios do check-in', [RECEITAS]: 'Receitas', [ANUNCIOS]: 'Anúncios do Início',
}
const MEDIDA: Record<string, string> = { adv: 'Advertência', susp: 'Suspensão', ban: 'Banimento' }
const VIRT: Record<string, string> = { paus: 'Paus', copas: 'Copas', ouros: 'Ouros', espadas: 'Espadas', tacas: 'Taças', escudos: 'Escudos' }
const MOEDA: Record<string, string> = { dracma_comum: 'Dracma Comum', dracma_incomum: 'Dracma Incomum', dracma_rara: 'Dracma Rara' }
const SECAO: Record<string, string> = { lixo: 'Nada de valor', capsula: 'Cápsula do tempo', fragmento: 'Fragmento Arcano', essencia: 'Essência de afinidade', cosmetico: 'Item estético' }
const ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

type LogRow = { id: string; at: Date; actor: string | null; action: string; target_id: string | null; target: string | null; ref: string | null; data: Record<string, unknown> | null }

export async function lerRegistro(atorId: string, assunto: string | null) {
  await dono(atorId)
  const pre = assunto ? ASSUNTO[assunto] : null
  if (assunto && !pre) throw new RecordError('Assunto desconhecido.')
  // o valor inteiro de uma configuração não vai para a tela: só o que mudou
  const rows = await run<LogRow>(
    pool,
    `SELECT l.id, l.at, a.name AS actor, l.action, l.target_id, t.name AS target, l.ref, l.data - 'value' - 'antes' - 'definicao' AS data
       FROM admin_log l LEFT JOIN players a ON a.id = l.actor_id LEFT JOIN players t ON t.id = l.target_id
      WHERE ($1::text[] IS NULL OR l.action LIKE ANY ($1)) ORDER BY l.at DESC, l.id DESC LIMIT 80`,
    [pre ? pre.map((p) => `${p}%`) : null],
  )
  const uuids = new Set<string>(), chaves = new Set<string>()
  const guarda = (v: unknown) => { if (typeof v === 'string') (UUID_RE.test(v) ? uuids : chaves).add(v) }
  for (const r of rows) [r.ref, r.data?.de, r.data?.para, r.data?.key, r.data?.item, r.data?.itemKey].forEach(guarda)
  const ids = [...uuids]
  const [itens, pessoas, votos, premios, lotes] = await Promise.all([
    run<{ k: string; n: string; c: string | null }>(pool, "SELECT key AS k, name AS n, meta->>'categoria' AS c FROM item_defs WHERE key = ANY($1)", [[...chaves]]),
    run<{ k: string; n: string }>(pool, 'SELECT id::text AS k, name AS n FROM players WHERE id = ANY($1::uuid[])', [ids]),
    run<{ k: string; n: string }>(pool, 'SELECT id::text AS k, number::text AS n FROM deadly_votes WHERE id = ANY($1::uuid[])', [ids]),
    run<{ k: string; n: string }>(pool, 'SELECT id::text AS k, nome AS n FROM poco_premios WHERE id = ANY($1::uuid[])', [ids]).catch(() => []),
    run<{ k: string; n: string; num: number }>(pool, 'SELECT id::text AS k, card_id AS n, numero AS num FROM salao_lotes WHERE id = ANY($1::uuid[])', [ids]).catch(() => []),
  ])
  const nome = (l: { k: string; n: string }[], k: unknown) => l.find((x) => x.k === k)?.n
  const item = (k: unknown) => nome(itens, k) ?? (typeof k === 'string' ? k.replace(/^[a-z]+:/, '').replace(/[-_]/g, ' ') : 'Item')
  const arcano = (k: unknown) => (isArcano(k) ? arcanoInfo(k).titulo : 'Arcano')
  const cargo = (k: unknown) => CARGO_LABEL[normalizeCargo(k as string)]
  const frase = (l: unknown) => (Array.isArray(l) && l.length ? `${l.join('. ')}.` : '')
  const recurso = (d: Record<string, unknown>) => {
    const q = Number(d.quantity ?? 1)
    if (d.resource === 'tempo') return `${horas(q)} de Tempo`
    if (d.resource === 'carta') return `${q > 1 ? `${q} × ` : ''}${nomeCarta(String(d.key))}`
    if (d.resource === 'convite') return q === 1 ? '1 convite' : `${q} convites`
    if (d.resource === 'arcano') return 'Arcano à escolha'
    return `${q} × ${item(d.key)}`
  }
  const diz = (r: LogRow): [string, string] => {
    const d = r.data ?? {}, quem = r.target ?? (r.target_id ? 'Alguém que saiu do DEVO' : '')
    const f = (k: string) => (typeof d[k] === 'string' ? (d[k] as string).trim() : '')
    const motivo = f('motivo') ? `Motivo: ${f('motivo')}.` : ''
    const caso = nome(votos, r.ref) ? `Deadly Vote № ${nome(votos, r.ref)}` : 'Deadly Vote'
    switch (r.action) {
      case 'recompensa.entregue': return [quem, `${recurso(d)}. ${f('origin').replace('Deadly Vote #', 'Deadly Vote № ')}.`]
      case 'recompensa.desfeita': return [quem, `${recurso(d)}. ${f('nota') ? `Motivo: ${f('nota')}. ` : ''}${frase(d.relatorio)}`]
      case 'item.conceder': case 'item.retirar': return [quem, `${Number(d.quantidade ?? 1)} × ${item(d.item)}. ${motivo}`]
      case 'cargo.alterado': return [quem, `De ${cargo(d.de)} para ${cargo(d.para)}.`]
      case 'autorizacao.concedida': return [quem, `Aprovar prêmios semanais${/^Semana (\d{4}-\d{2}-\d{2})/.test(f('ref')) ? `, semana de ${dataBr(f('ref').slice(7, 17))}` : ', qualquer semana'}.`]
      case 'dealer.supervisor': return [quem, `De ${nome(pessoas, d.de) ?? 'ninguém'} para ${nome(pessoas, d.para) ?? 'ninguém'}.`]
      case 'desbloqueio.liberado': case 'desbloqueio.revogado': return [quem, `${isUnlockFlag(d.flag) ? UNLOCK_LABEL[d.flag].replace(' (narrativa)', '') : 'Sistema'}.`]
      case 'deadly_vote.resultado': { const x = (d.decisoes ?? {}) as Record<string, number>, n = (k: string, um: string, v: string) => (x[k] ? [`${x[k]} ${x[k] === 1 ? um : v}`] : []); return [caso, frase([[...n('premio', 'recebeu prêmio', 'receberam prêmio'), ...n('morreu', 'morreu', 'morreram'), ...n('ausente', 'não compareceu', 'não compareceram'), ...n('outro', 'com outro desfecho', 'com outro desfecho')].join(', ')].filter(Boolean))] }
      case 'deadly_vote.red_coringa': return [caso, 'A dificuldade mudou para Red Coringa.']
      case 'karma.ajustado': { const n = Number(d.delta ?? 0); return [quem, `${d.caso ? `Deadly Vote № ${Number(d.caso)}. ${Math.abs(n)} de Karma para ${n < 0 ? 'o Caos' : 'a Ordem'}.` : `${n < 0 ? 'Menos' : 'Mais'} ${Math.abs(n)} de Karma.`} ${motivo}`] }
      case 'horas.dadas': return [quem, `Mais ${horas(Number(d.minutos ?? 0))}${d.zerado ? ', com o pulso zerado' : ''}. ${motivo}`]
      case 'sac.respondido': case 'sac.encerrado': case 'sac.reaberto': return [quem, f('assunto') ? `Assunto: ${f('assunto')}.` : '']
      case 'salao.lote.aprovado': case 'salao.lote.editado': case 'salao.lote.cancelado': {
        const l = lotes.find((x) => x.k === r.ref), de = (d.de ?? {}) as Record<string, number>, pa = (d.para ?? {}) as Record<string, number>
        const x = r.action === 'salao.lote.editado' ? [de.edicao !== pa.edicao && `Edição: ${de.edicao} para ${pa.edicao}`, de.lanceMinimo !== pa.lanceMinimo && `Lance mínimo: ${horas(de.lanceMinimo)} para ${horas(pa.lanceMinimo)}`].filter(Boolean) : d.edicao ? [`Edição ${d.edicao}`] : []
        return [l ? nomeCarta(l.n) : quem, `${frase(x)}${quem ? ` Lote de ${quem}.` : ''}`]
      }
      case 'cosmetico.concedido': case 'cosmetico.revogado': return [quem, `${item(r.ref)}. ${motivo}`]
      case 'cosmetico.removido': return [quem, motivo]
      case 'cosmetico.item': { const s = SLOT_LABEL[d.categoria as keyof typeof SLOT_LABEL], rr = ITEM_RARITY_LABEL[d.rarity as keyof typeof ITEM_RARITY_LABEL]; return [f('name') || item(r.ref), frase([[s, rr?.toLowerCase(), d.active === false ? 'inativo' : ''].filter(Boolean).join(', ')])] }
      case 'cosmetico.asset': return ['', `Imagem de ${Math.max(1, Math.round(Number(d.bytes ?? 0) / 1000))} KB.`]
      case 'cosmetico.item_removido': return [item(r.ref), motivo]
      case 'poco.premio.criado': case 'poco.premio.editado': case 'poco.premio.ativado': case 'poco.premio.desativado': case 'poco.premio.removido': {
        const m = Array.isArray(d.moedas) ? (d.moedas as string[]) : null
        return [f('nome') || nome(premios, r.ref) || 'Prêmio que já saiu', d.peso === undefined ? '' : `Peso ${Number(d.peso).toLocaleString('pt-BR')}. ${m?.length ? m.map((k) => MOEDA[k] ?? k).join(' e ') : 'Nas três Dracmas'}.${d.ativo === false ? ' Desligado.' : ''}`]
      }
      case 'poco.pesos': { const era = d.era as Record<string, number> | undefined, n = (x: unknown) => Number(x ?? 0).toLocaleString('pt-BR'); return [MOEDA[r.ref ?? ''] ?? 'Dracma', frase(era ? Object.entries(SECAO).flatMap(([k, t]) => (Number(era[k] ?? 0) === Number(d[k] ?? 0) ? [] : [`${t}: ${n(era[k])} para ${n(d[k])}`])) : []) || frase(Object.entries(SECAO).flatMap(([k, n]) => (typeof d[k] === 'number' ? [`${n}: ${(d[k] as number).toLocaleString('pt-BR')}`] : [])))] }
      case 'poco.secao.item_incluido': case 'poco.secao.item_removido': return [item(r.ref), '']
      case 'config.alterada': { const a = AJUSTES.find((x) => x.k === r.ref || x.chaves.includes(r.ref ?? '')); return [f('nome') || CHAVE[r.ref ?? ''] || a?.n || r.ref || '', frase(d.mudou)] }
      case 'config.receita.criada': case 'config.receita.alterada': case 'config.receita.apagada': case 'config.anuncio.publicado': case 'config.anuncio.alterado': case 'config.anuncio.removido': return [f('nome'), frase(d.mudou)]
      case 'catalogo.item': return [f('name') || item(d.key), '']
      case 'virtudes.arcano': return [quem, d.arcano ? `${arcano(d.arcano)}.` : 'Sem Arcano.']
      case 'virtudes.potencial': return [quem, `${Number(d.aplicado ?? 0)} P.P. em ${VIRT[f('virtude')] ?? 'Virtude'}.`]
      case 'virtudes.evolucao': return [quem, `${arcano(d.arcano)}, do Estágio ${ROM[Number(d.de)] ?? d.de} ao ${ROM[Number(d.para)] ?? d.para}.`]
      case 'virtudes.arcano_despertado': return [quem, `${arcano(d.arcano)}, com o Grande Fragmento Arcano.`]
      case 'virtudes.arcano_escolhido': return [quem, `${arcano(d.arcano)}. ${f('origem').replace('Deadly Vote #', 'Deadly Vote № ')}${f('origem') ? '.' : ''}`]
      case 'virtudes.arcano_texto': return [arcano(r.ref), d.restaurado ? 'O texto original voltou.' : '']
      case 'calendario.evento.criado': case 'calendario.evento.editado': case 'calendario.evento.removido': return [f('titulo'), f('inicio') ? `${dataBr(f('inicio'))}${f('fim') && f('fim') !== f('inicio') ? ` a ${dataBr(f('fim'))}` : ''}.` : '']
      case 'conta.medida': return [quem, `${MEDIDA[f('tipo')] ?? 'Medida'}${f('ate') ? ` até ${dataBr(f('ate'))}` : d.tipo === 'adv' ? '' : ' por tempo indeterminado'}. ${f('motivo')}${/[.!?…]$/.test(f('motivo')) ? '' : '.'}`]
      case 'recompensa.rito': return [quem, `${Number(d.vezes) > 1 ? 'A Bênção do Vidente aumentou' : 'A Maldição do Charlatão diminuiu'} o prêmio: entraram ${Number(d.minutos ?? 0).toLocaleString('pt-BR')} minutos.`]
      case 'conta.encerrada': return [quem, `${MEDIDA[f('tipo')] ?? 'Medida'}.`]
      case 'calendario.regras': return ['', `${d.falta === 'reinicia' ? 'Faltar recomeça a sequência' : 'Faltar só pausa a sequência'}. P.P. ${d.pp_virtude === 'arcano' ? 'na Virtude do Arcano' : `em ${VIRT[f('pp_virtude')] ?? 'Virtude'}`}.`]
      case 'corporacao.aprovada': case 'corporacao.recusada': case 'corporacao.classificada': return [f('nome'), frase([r.action.endsWith('classificada') ? { oficial: 'Oficial', necro: 'Necro-Corporação' }[f('classificacao')] ?? f('classificacao') : '', r.action.endsWith('recusada') && d.devolvido ? 'O Tempo pago voltou' : '', f('nota') ? `Parecer: ${f('nota')}` : '', quem ? `Fundada por ${quem}` : ''].filter(Boolean))]
      case 'convite.gerado': case 'convite.revogado': return [f('nota'), frase([`Para ${cargo(d.papel)}`, d.teste ? 'Conta de teste' : ''].filter(Boolean))]
      case 'temporada.salva': case 'temporada.apagada': {
        const era = d.antes as { inicio: string; fim: string } | null | undefined
        return [`Temporada ${Number(d.numero ?? 0)}`, `${dataBr(f('inicio'))} a ${dataBr(f('fim'))}.${era ? ` Antes: ${dataBr(era.inicio)} a ${dataBr(era.fim)}.` : ''}`]
      }
      default: return [quem, motivo]
    }
  }
  return {
    assunto: assunto ?? '',
    linhas: rows.map((r) => {
      const [para, x] = diz(r)
      const t = Object.keys(ASSUNTO).find((k) => ASSUNTO[k].some((p) => r.action.startsWith(p))) ?? 'cfg'
      return { id: String(r.id), em: r.at.getTime(), t, a: TITULO[r.action] ?? 'Mudança da equipe', q: r.actor ?? 'Sistema', para, x: x.replace(/\s+/g, ' ').replace(/\.\./g, '.').trim() }
    }),
  }
}
