import 'server-only'
import { randomInt } from 'node:crypto'
import type { PoolClient } from 'pg'
import { pool } from '@/lib/db'
import { drainTime } from './arcade/server'
import { seesAllSystems } from './cargos'
import { debitar, reservaDoTempo } from './casa-server'
import { RecordError } from './errors'
import { type Queryable, run, txAs } from './fundacao-db'
import { consumeItem, creditMinutes, grantItem, itemBalance } from './inventario-server'
import { requireActor } from './permissoes-server'
import { adjustKarma, getConfig, hasUnlock } from './progresso-server'
import { amigoDeHoje } from './ritos'
import { amigoDias, hojeBR, ritosDe } from './ritos-server'
import { chances, CICLO_MIN, type Classe, CLASSES, type Decoracao, DECORACOES, encaixe, FAVORITO, GANHO, lerRegras, limiarDesgosto, nivelDe, NIVEIS, NIVEL_NOME, NPCS, type Presente, PRESENTES, type Regras, somaPontos, sorteia } from './visitantes'
import { genderForm } from './player-name'
import { type Escolha, type Efeito, FALAS, type Linha, naForma, noCaminho } from './visitantes-falas'
import { poseCurta, poseDe } from './visitantes-poses'

/**
 * Visitantes da Casa (Rup, 26/12/2026). Tudo decidido no servidor: quem bate, as conversas, os presentes e o vínculo.
 *
 * Verificação a cada 2 horas, feita quando a pessoa abre a Casa: refaz as que passaram; quem aparece depois toma o lugar
 * de quem ainda esperava. Quem já entrou não é trocado. O Simon continua sendo o primeiro de todos (casa-mapa-server).
 * Cada possibilidade de conversa vale uma vez; quando acabam, o NPC só tem as falas curtas ("Sem diálogo disponível").
 * Um pedido por vez por pessoa (a linha de `players` fica travada) e toda recompensa sai com `idem`.
 */

const GUARDA_CHUVA = 'heranca:guarda_chuva'
const chaveP = (id: string) => `presente:${id}`
const chaveD = (id: string) => `decoracao:${id}`
/** Janelas antigas demais não mudam o resultado: só a última visita fica. */
const MAX_JANELAS = 48

type Conversa = { poss: string | null; caminho: number[]; fim: boolean; curta?: string; ultimo?: Awaited<ReturnType<typeof aplica>> | null }
type Porta = { npc: string | null; estado: 'espera' | 'dentro'; conversa: Conversa | null; verificado_em: Date; chegou_em: Date | null }
type Vinculo = { npc: string; pontos: number; vistas: string[]; favorito: boolean }

const um = <T,>(l: T[]) => l[randomInt(l.length)]
const entre = ([a, b]: [number, number]) => randomInt(a, b + 1)
const idemDe = (v: unknown) => {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{6,64}$/.test(v)) throw new RecordError('Pedido sem identificação.')
  return v
}

async function regrasDe(q: Queryable = pool) {
  return lerRegras((await getConfig('visitantes.regras', q))?.value)
}

/** Confere a Casa e o sistema; trava a pessoa. */
async function abre(c: PoolClient, playerId: string) {
  if (!(await hasUnlock(playerId, 'galo_casa', c))) throw new RecordError('A Casa ainda está fechada.', 403)
  const [ator, regras] = [await requireActor(playerId, c), await regrasDe(c)]
  const equipe = seesAllSystems(ator.cargo)
  if (!regras.ativo && !equipe) throw new RecordError('Ninguém está visitando a Casa ainda.', 403)
  await run(c, 'SELECT 1 FROM players WHERE id = $1 FOR UPDATE', [playerId])
  return { regras, equipe }
}

async function vinculos(playerId: string, q: Queryable): Promise<Map<string, Vinculo>> {
  const rows = await run<Vinculo>(
    q,
    `SELECT npc, pontos, vistas, coalesce(favorito_semana = date_trunc('week', now() AT TIME ZONE 'America/Sao_Paulo')::date, false) AS favorito
       FROM casa_vinculos WHERE player_id = $1`,
    [playerId],
  )
  return new Map(rows.map((r) => [r.npc, r]))
}

const decoracoesDe = async (playerId: string, q: Queryable) => (await run<{ item: string }>(q, 'SELECT item FROM casa_decoracoes WHERE player_id = $1', [playerId])).map((r) => r.item)
const saldos = async (playerId: string, q: Queryable) =>
  new Map((await run<{ item_key: string; quantity: string }>(q, "SELECT item_key, quantity FROM player_items WHERE player_id = $1 AND quantity > 0 AND (item_key LIKE 'presente:%' OR item_key LIKE 'decoracao:%' OR item_key = $2)", [playerId, GUARDA_CHUVA])).map((r) => [r.item_key, Number(r.quantity)]))

/** Quem pode bater: tem falas, não é segredo e, no caso do Galo, já fez a primeira visita da história. */
async function podemVir(playerId: string, q: Queryable) {
  const [p] = await run<{ simon: boolean; galo: boolean }>(
    q,
    `SELECT EXISTS (SELECT 1 FROM casa_visitas WHERE player_id = $1 AND npc = 'simon' AND resultado = 'atendeu') AS simon,
            EXISTS (SELECT 1 FROM dialog_progress WHERE player_id = $1 AND scene_id = 'galo-casa' AND done_at IS NOT NULL) AS galo`,
    [playerId],
  )
  if (!p.simon) return []
  return Object.keys(FALAS).filter((n) => !NPCS[n].oculto && !NPCS[n].fora && (n !== 'galo' || p.galo))
}

/** Faz as verificações que venceram e devolve a porta como está agora. */
async function verifica(c: PoolClient, playerId: string, regras: Regras): Promise<Porta> {
  await run(c, 'INSERT INTO casa_porta (player_id) VALUES ($1) ON CONFLICT DO NOTHING', [playerId])
  const [porta] = await run<Porta>(c, 'SELECT npc, estado, conversa, verificado_em, chegou_em FROM casa_porta WHERE player_id = $1 FOR UPDATE', [playerId])
  const passo = CICLO_MIN * 60_000
  const janelas = Math.floor((Date.now() - porta.verificado_em.getTime()) / passo)
  if (janelas < 1) return porta
  const ate = new Date(porta.verificado_em.getTime() + janelas * passo)
  if (!porta.npc || porta.estado === 'espera') {
    const [npcs, vs, decos] = [await podemVir(playerId, c), await vinculos(playerId, c), await decoracoesDe(playerId, c)]
    const ch = chances(npcs, decos, (n) => nivelDe(n, vs.get(n)?.pontos ?? 0, regras), regras)
    // a última visita sorteada é a que fica: olha de trás para a frente
    for (let i = 0; i < Math.min(janelas, MAX_JANELAS); i++) {
      const quem = sorteia(ch, randomInt(1_000_000) / 1_000_000)
      if (!quem) continue
      porta.npc = quem
      porta.estado = 'espera'
      porta.conversa = null
      porta.chegou_em = new Date(ate.getTime() - i * passo)
      break
    }
  }
  porta.verificado_em = ate
  await run(c, 'UPDATE casa_porta SET npc = $2, estado = $3, conversa = $4::jsonb, verificado_em = $5, chegou_em = $6 WHERE player_id = $1', [playerId, porta.npc, porta.estado, porta.conversa ? JSON.stringify(porta.conversa) : null, ate, porta.chegou_em])
  return porta
}

/** O favorito de quem importa agora: o da semana com mais vínculo; sem escolha, o NPC mais próximo. */
const favoritoDe = (vs: Map<string, Vinculo>, pode: (npc: string) => boolean) =>
  [...vs.values()].filter((v) => pode(v.npc) && (v.favorito || v.pontos > 0)).sort((a, b) => Number(b.favorito) - Number(a.favorito) || b.pontos - a.pontos)[0]?.npc ?? null

/** Bênção do Amigo: o favorito bate à porta em três dias seguidos, a partir do primeiro retorno para casa. Quem já entrou não é trocado. */
async function trazAmigo(c: PoolClient, playerId: string, porta: Porta): Promise<Porta> {
  const ritos = await ritosDe(playerId, c)
  if (!ritos.some((r) => r.resultado === 'Bênção do Amigo') || (porta.npc && porta.estado !== 'espera')) return porta
  const [dias, hoje] = [await amigoDias(playerId, c), hojeBR()]
  const a = amigoDeHoje(ritos, dias, hoje)
  if (!a || a.veioHoje) return porta
  const npcs = await podemVir(playerId, c)
  if (!npcs.length) return porta
  // só bate quem já tem visita escrita; sem vínculo com nenhum deles, qualquer um dos que podem vir
  const npc = favoritoDe(await vinculos(playerId, c), (n) => npcs.includes(n)) ?? um(npcs)
  const d = dias[a.id] ?? { ini: hoje, feitos: [] }
  const [ok] = await run(c, "UPDATE player_saves SET data = jsonb_set(data, '{amigo}', $2::jsonb) WHERE player_id = $1 RETURNING 1 AS ok", [playerId, JSON.stringify({ ...dias, [a.id]: { ini: d.ini, feitos: [...d.feitos, hoje] } })])
  if (!ok) return porta
  if (porta.npc !== npc) Object.assign(porta, { npc, estado: 'espera', conversa: null, chegou_em: new Date() })
  await run(c, "UPDATE casa_porta SET npc = $2, estado = 'espera', conversa = NULL, chegou_em = $3 WHERE player_id = $1", [playerId, porta.npc, porta.chegou_em])
  return porta
}

/** Maldição do Alcoólatra: 5% do vínculo com o favorito vai embora na hora. Sem vínculo, não há o que perder. */
export async function perdeAfinidade(c: PoolClient, playerId: string, idem: string) {
  const vs = await vinculos(playerId, c)
  const npc = favoritoDe(vs, (n) => (vs.get(n)?.pontos ?? 0) > 0)
  if (npc) await mudaVinculo(c, playerId, npc, -Math.max(1, Math.round(vs.get(npc)!.pontos * 0.05)), 'maldicao', idem, await regrasDe(c))
}

const opcoes = (l: Escolha[] | undefined, temGuardaChuva: boolean) => (l ?? []).map((x, i) => ({ i, t: x.t, ...(x.precisa && !temGuardaChuva ? { fora: true } : {}) })).filter((x) => !('fora' in x))

/** O que a tela mostra da conversa (as respostas ainda não escolhidas não saem do servidor). */
function vistaConversa(npc: string, cv: Conversa | null, tem: boolean, forma: 'o' | 'a' | null) {
  if (!cv) return null
  const p = FALAS[npc].possibilidades.find((x) => x.id === cv.poss)
  const nf = (t: string) => naForma(t, forma)
  if (!p) return { n: 0, abre: [{ q: 'npc' as const, t: nf(cv.curta ?? ''), pose: poseCurta(npc, 'semDialogo') }], feitas: [], opcoes: [], fim: true }
  const linhas = (l: Linha[]) => l.map((x) => ({ q: x.q, t: nf(x.t), ...(x.q === 'npc' ? { pose: poseDe(FALAS[npc], p.id, x.t) } : {}) }))
  const feitas = cv.caminho.map((_, i) => { const e = noCaminho(p, cv.caminho.slice(0, i + 1))!; return { t: nf(e.t), r: linhas(e.r) } })
  const lista = cv.caminho.length ? noCaminho(p, cv.caminho)?.segue : p.escolhas
  return { n: cv.caminho.length, abre: linhas(p.abre), feitas, opcoes: cv.fim ? [] : opcoes(lista, tem).map((x) => ({ ...x, t: nf(x.t) })), fim: cv.fim }
}

/** A forma do perfil, para "bastardo(a)" e "seu/sua". Quem não disse segue a regra das outras falas (player-name.ts): nunca aparecem as duas formas. */
async function formaDe(c: PoolClient, playerId: string): Promise<'o' | 'a'> {
  const [s] = await run<{ g: string | null }>(c, "SELECT data->'profile'->>'gender' AS g FROM player_saves WHERE player_id = $1", [playerId])
  return genderForm(s?.g) === 'f' ? 'a' : 'o'
}

/** Traços, próximo nível e o que cada um aceita (amizade, namoro) são segredo: não saem do servidor (dono, 27/12). */
function vistaVinculo(npc: string, v: Vinculo | undefined, r: Regras) {
  const pontos = v?.pontos ?? 0
  const nivel = nivelDe(npc, pontos, r)
  return { npc, nome: NPCS[npc].nome, classe: NPCS[npc].classe, pontos, nivel, nivelNome: NIVEL_NOME[nivel], favorito: v?.favorito ?? false }
}

async function vista(c: PoolClient, playerId: string, porta: Porta, regras: Regras) {
  const forma = await formaDe(c, playerId)
  const [vs, decos, tem] = [await vinculos(playerId, c), await decoracoesDe(playerId, c), await saldos(playerId, c)]
  const loja = (p: Presente) => (p.q !== 'especial' || regras.natal) && !(p.para && NPCS[p.para].oculto)
  return {
    ativo: regras.ativo,
    porta: porta.npc
      ? { npc: porta.npc, nome: NPCS[porta.npc].nome, estado: porta.estado, desde: porta.chegou_em?.getTime() ?? null, conversa: vistaConversa(porta.npc, porta.conversa, (tem.get(GUARDA_CHUVA) ?? 0) > 0, forma) }
      : null,
    proxima: porta.verificado_em.getTime() + CICLO_MIN * 60_000,
    // sempre na ordem do elenco: favoritar não pode embaralhar a agenda
    vinculos: Object.keys(NPCS).filter((n) => vs.has(n) && !NPCS[n].oculto).map((n) => vistaVinculo(n, vs.get(n), regras)),
    classes: (Object.keys(CLASSES) as Classe[]).map((id) => ({ id, ...CLASSES[id] })),
    favoritos: { usados: [...vs.values()].filter((v) => v.favorito).length, max: FAVORITO.porSemana, extra: FAVORITO.extra },
    // o que a pessoa já tem aparece mesmo fora de época
    presentes: PRESENTES.filter((p) => loja(p) || tem.has(chaveP(p.id))).map((p) => ({ ...p, preco: regras.precos[p.q], venda: loja(p), tem: tem.get(chaveP(p.id)) ?? 0 })),
    decoracoes: DECORACOES.map((d) => ({ ...d, preco: regras.precos.decoracao, tem: tem.has(chaveD(d.id)), posta: decos.includes(d.id) })),
  }
}

export async function getVisitantes(playerId: string) {
  if (!(await hasUnlock(playerId, 'galo_casa'))) return { liberado: false as const }
  const [ator, regras] = await Promise.all([requireActor(playerId), regrasDe()])
  if (!regras.ativo && !seesAllSystems(ator.cargo)) return { liberado: false as const }
  return txAs(playerId, async (c) => {
    const { regras: r } = await abre(c, playerId)
    return { liberado: true as const, ...(await vista(c, playerId, await trazAmigo(c, playerId, await verifica(c, playerId, r)), r)) }
  })
}

/** Quem cuida de uma Torre entrega Essência dela quando a amizade sobe (dono, 01/01/2027). */
const TORRE_DE: Record<string, string> = { galo: 'Torre do Imperador', coruja: 'Torre do Observatório', javali: 'Torre do Picadeiro' }
type Entrega = { q: number; torre: string }

/** Uma Essência da Torre por nível de amizade alcançado. Cada nível paga uma vez só: cair e subir de novo não rende outra. */
async function essenciaDaTorre(c: PoolClient, playerId: string, npc: string, antes: number, depois: number, r: Regras): Promise<Entrega | null> {
  const torre = TORRE_DE[npc]
  if (!torre || depois <= antes) return null
  const ordem = (p: number) => NIVEIS.findIndex((n) => n.id === nivelDe(npc, p, r))
  const item = `essencia:${npc}`, tinha = await itemBalance(playerId, item, c)
  let saldo = tinha
  for (let i = Math.max(0, ordem(antes)) + 1; i <= ordem(depois); i++) saldo = await grantItem({ playerId, item, quantidade: 1, motivo: 'vinculo', ref: npc, idem: `vinculo:${playerId}:${npc}:${NIVEIS[i].id}` }, c)
  return saldo > tinha ? { q: saldo - tinha, torre } : null
}

/** Muda o vínculo uma vez por `idem`. Devolve o que mudou de verdade e a Essência da Torre, se um nível novo rendeu uma. */
async function mudaVinculo(c: PoolClient, playerId: string, npc: string, delta: number, motivo: string, idem: string, r: Regras, ate?: 'desgosto') {
  await run(c, 'INSERT INTO casa_vinculos (player_id, npc) VALUES ($1, $2) ON CONFLICT DO NOTHING', [playerId, npc])
  const [{ pontos }] = await run<{ pontos: number }>(c, 'SELECT pontos FROM casa_vinculos WHERE player_id = $1 AND npc = $2 FOR UPDATE', [playerId, npc])
  let depois = somaPontos(npc, pontos, delta, r)
  if (ate) depois = Math.min(depois, limiarDesgosto(npc, r))
  if (depois === pontos) return { delta: 0, torre: null }
  const [novo] = await run<{ id: string }>(c, 'INSERT INTO casa_vinculo_log (player_id, npc, delta, saldo, motivo, idem_key) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (idem_key) DO NOTHING RETURNING id', [playerId, npc, depois - pontos, depois, motivo, idem])
  if (!novo) return { delta: 0, torre: null }
  await run(c, 'UPDATE casa_vinculos SET pontos = $3, atualizado_em = now() WHERE player_id = $1 AND npc = $2', [playerId, npc, depois])
  return { delta: depois - pontos, torre: await essenciaDaTorre(c, playerId, npc, pontos, depois, r) }
}

/** No Desgosto o esforço dobra (metade do ganho); favorito soma 20%. */
function ganho(base: number, npc: string, v: Vinculo | undefined, r: Regras) {
  let x = base
  if (v?.favorito) x *= 1 + FAVORITO.extra / 100
  if (nivelDe(npc, v?.pontos ?? 0, r) === 'desgosto') x /= 2
  return Math.max(1, Math.round(x))
}

async function aplica(c: PoolClient, playerId: string, npc: string, e: Efeito, idem: string, r: Regras) {
  const out: { karma?: number; essencia?: number; minutos?: number; nivel?: string; deuGuardaChuva?: true; torre?: Entrega } = {}
  const v = (await vinculos(playerId, c)).get(npc)
  if (e.daGuardaChuva) {
    await consumeItem({ playerId, item: GUARDA_CHUVA, quantidade: 1, motivo: 'visita', ref: npc, idem: `${idem}:guarda-chuva` }, c)
    out.deuGuardaChuva = true
  }
  if (e.karma) {
    await adjustKarma({ playerId, delta: e.karma, motivo: 'visita', ref: npc, idem: `${idem}:karma` }, c)
    out.karma = e.karma
  }
  if (e.essencia !== undefined || e.ate) {
    const d = e.essencia === 'baixa' ? ganho(entre(r.baixa), npc, v, r) : e.essencia === 'perde-media' ? -entre(r.media) : (e.essencia ?? 0)
    const m = await mudaVinculo(c, playerId, npc, d, 'conversa', `${idem}:vinculo`, r, e.ate)
    out.essencia = m.delta
    if (m.torre) out.torre = m.torre
  }
  if (e.minutos) {
    let m = e.minutos
    if (m < 0) {
      // perder Tempo numa conversa nunca zera o pulso: para na reserva
      const [s] = await run<{ t: string | null }>(c, "SELECT data->>'timerEndsAt' AS t FROM player_saves WHERE player_id = $1", [playerId])
      const sobra = s?.t ? Math.floor((Number(s.t) - Date.now()) / 60_000) - (await reservaDoTempo(c)) : 0
      m = -Math.min(-m, Math.max(0, sobra))
    }
    if (m) await creditMinutes(playerId, m, c)
    out.minutos = m
  }
  return out
}

async function comTempo<T extends object>(playerId: string, r: T) {
  return { ...r, timeDeltaMs: await drainTime(playerId) }
}

const grava = (c: PoolClient, playerId: string, p: Porta) =>
  run(c, 'UPDATE casa_porta SET npc = $2, estado = $3, conversa = $4::jsonb, chegou_em = $5 WHERE player_id = $1', [playerId, p.npc, p.estado, p.conversa ? JSON.stringify(p.conversa) : null, p.chegou_em])

/** Abre a porta: sorteia uma conversa ainda não vista. Repetir devolve a mesma. */
export async function atender(playerId: string, input: { npc?: unknown } = {}) {
  return txAs(playerId, async (c) => {
    const { regras } = await abre(c, playerId)
    const porta = await verifica(c, playerId, regras)
    if (!porta.npc) throw new RecordError('Não há ninguém na porta.', 409)
    // quem a pessoa viu pelo olho mágico pode ter dado lugar a outra visita
    if (input.npc && input.npc !== porta.npc) throw new RecordError('A visita foi embora e outra chegou. Atenda a porta de novo.', 409)
    if (porta.estado === 'espera') {
      const f = FALAS[porta.npc], vistas = (await vinculos(playerId, c)).get(porta.npc)?.vistas ?? []
      const livres = f.possibilidades.filter((p) => !vistas.includes(p.id))
      porta.estado = 'dentro'
      porta.conversa = livres.length ? { poss: um(livres).id, caminho: [], fim: false } : { poss: null, caminho: [], fim: true, curta: um(f.semDialogo) }
      await run(c, 'INSERT INTO casa_vinculos (player_id, npc) VALUES ($1, $2) ON CONFLICT DO NOTHING', [playerId, porta.npc])
      await grava(c, playerId, porta)
    }
    return vista(c, playerId, porta, regras)
  })
}

/** Responde na conversa. `n` = quantas respostas já foram dadas: um pedido repetido não vale duas vezes. */
export async function responder(playerId: string, input: { n?: unknown; opcao?: unknown }) {
  const r = await txAs(playerId, async (c) => {
    const { regras } = await abre(c, playerId)
    const porta = await verifica(c, playerId, regras)
    const cv = porta.conversa, npc = porta.npc
    const p = npc && porta.estado === 'dentro' && cv ? FALAS[npc].possibilidades.find((x) => x.id === cv.poss) : undefined
    if (!npc || !cv || !p) throw new RecordError('A conversa já acabou.', 409)
    const n = Number(input.n), op = Number(input.opcao)
    if (!Number.isInteger(n) || !Number.isInteger(op) || n < 0 || op < 0) throw new RecordError('Resposta inválida.')
    if (n < cv.caminho.length && cv.caminho[n] === op)
      // pedido repetido: não vale de novo, mas quem perdeu a resposta ainda precisa saber o que ganhou ou perdeu
      return { ...(await vista(c, playerId, porta, regras)), efeito: n === cv.caminho.length - 1 ? (cv.ultimo ?? null) : null }
    if (n !== cv.caminho.length || cv.fim) throw new RecordError('A conversa já passou daí.', 409)
    const e = noCaminho(p, [...cv.caminho, op])
    if (!e) throw new RecordError('Resposta inválida.')
    if (e.precisa && !((await saldos(playerId, c)).get(GUARDA_CHUVA) ?? 0)) throw new RecordError('Você não tem o guarda-chuva.', 409)
    cv.caminho.push(op)
    cv.fim = !e.segue
    const efeito = e.e ? await aplica(c, playerId, npc, e.e, `visita:${playerId}:${p.id}`, regras) : null
    cv.ultimo = efeito
    if (cv.fim) await run(c, 'UPDATE casa_vinculos SET vistas = array_append(vistas, $3) WHERE player_id = $1 AND npc = $2 AND NOT ($3 = ANY(vistas))', [playerId, npc, p.id])
    await grava(c, playerId, porta)
    return { ...(await vista(c, playerId, porta, regras)), efeito }
  })
  return comTempo(playerId, r)
}

/** Ignora quem espera ou se despede de quem entrou (só depois da conversa). */
export async function encerrar(playerId: string) {
  return txAs(playerId, async (c) => {
    const { regras } = await abre(c, playerId)
    const porta = await verifica(c, playerId, regras)
    if (porta.estado === 'dentro' && porta.conversa && !porta.conversa.fim) throw new RecordError('Termine a conversa primeiro.', 409)
    Object.assign(porta, { npc: null, estado: 'espera', conversa: null, chegou_em: null })
    await grava(c, playerId, porta)
    return vista(c, playerId, porta, regras)
  })
}

/** Entrega um presente a quem está dentro da Casa. */
export async function presentear(playerId: string, input: { presente?: unknown; idem?: unknown }) {
  const p = PRESENTES.find((x) => x.id === input.presente)
  if (!p) throw new RecordError('Presente desconhecido.')
  const idem = `presente:${playerId}:${idemDe(input.idem)}`
  return txAs(playerId, async (c) => {
    const { regras } = await abre(c, playerId)
    const porta = await verifica(c, playerId, regras)
    const [ja] = await run<{ fala: string; delta: number; encaixe: string }>(c, 'SELECT fala, delta, encaixe FROM casa_presentes WHERE idem_key = $1', [idem])
    if (ja) return { ...(await vista(c, playerId, porta, regras)), fala: naForma(ja.fala, await formaDe(c, playerId)), pose: porta.npc ? poseCurta(porta.npc, ja.encaixe as 'normal') : undefined, essencia: ja.delta, encaixe: ja.encaixe }
    if (!porta.npc || porta.estado !== 'dentro') throw new RecordError('Só dá para presentear quem está na sua casa.', 409)
    const npc = porta.npc, como = encaixe(npc, p)
    if (!como) throw new RecordError('Este presente foi feito para outra pessoa.', 409)
    await consumeItem({ playerId, item: chaveP(p.id), quantidade: 1, motivo: 'presente', ref: npc, idem }, c)
    const v = (await vinculos(playerId, c)).get(npc)
    // fora do gosto da pessoa: ela aceita, mas não vale Essência
    const base = como === 'incompativel' ? 0 : p.q === 'especial' ? p.fixo! : entre(GANHO[p.q])
    const { delta, torre } = base ? await mudaVinculo(c, playerId, npc, ganho(base, npc, v, regras), 'presente', `${idem}:vinculo`, regras) : { delta: 0, torre: null }
    const fala = um(FALAS[npc][como])
    await run(c, 'INSERT INTO casa_presentes (player_id, npc, presente, encaixe, delta, fala, idem_key) VALUES ($1, $2, $3, $4, $5, $6, $7)', [playerId, npc, p.id, como, delta, fala, idem])
    return { ...(await vista(c, playerId, porta, regras)), fala: naForma(fala, await formaDe(c, playerId)), pose: poseCurta(npc, como), essencia: delta, encaixe: como, ...(torre ? { torre } : {}) }
  })
}

/** Compra um presente ou uma decoração com o Tempo do pulso. */
export async function comprar(playerId: string, input: { tipo?: unknown; item?: unknown; idem?: unknown }) {
  const p = input.tipo === 'presente' ? PRESENTES.find((x) => x.id === input.item) : undefined
  const d: Decoracao | undefined = input.tipo === 'decoracao' ? DECORACOES.find((x) => x.id === input.item) : undefined
  if (!p && !d) throw new RecordError('Item desconhecido.')
  const idem = `loja-casa:${playerId}:${idemDe(input.idem)}`
  return txAs(playerId, async (c) => {
    const { regras } = await abre(c, playerId)
    const porta = await verifica(c, playerId, regras)
    const chave = p ? chaveP(p.id) : chaveD(d!.id)
    const [ja] = await run<{ minutos: number }>(c, 'SELECT minutos FROM casa_compras WHERE idem_key = $1', [idem])
    if (ja) return { ...(await vista(c, playerId, porta, regras)), minutos: ja.minutos, timeDeltaMs: -ja.minutos * 60_000 }
    if (p?.q === 'especial' && !regras.natal) throw new RecordError('Este presente só é vendido no evento de Natal.', 409)
    if (p?.para && NPCS[p.para].oculto) throw new RecordError('Item desconhecido.')
    if (d && (await saldos(playerId, c)).has(chave)) throw new RecordError('Você já tem esta decoração.', 409)
    const minutos = p ? regras.precos[p.q] : regras.precos.decoracao
    const timeDeltaMs = await debitar(c, playerId, minutos, await reservaDoTempo(c))
    await run(c, 'INSERT INTO casa_compras (player_id, item, minutos, idem_key) VALUES ($1, $2, $3, $4)', [playerId, chave, minutos, idem])
    await grantItem({ playerId, item: chave, quantidade: 1, motivo: 'loja_casa', idem }, c)
    return { ...(await vista(c, playerId, porta, regras)), minutos, timeDeltaMs }
  })
}

export async function decorar(playerId: string, input: { decoracao?: unknown; posta?: unknown }) {
  const d = DECORACOES.find((x) => x.id === input.decoracao)
  if (!d) throw new RecordError('Decoração desconhecida.')
  return txAs(playerId, async (c) => {
    const { regras } = await abre(c, playerId)
    // o que já passou é sorteado com a casa como estava
    const porta = await verifica(c, playerId, regras)
    if (!(await saldos(playerId, c)).has(chaveD(d.id))) throw new RecordError('Você ainda não tem esta decoração.', 409)
    if (input.posta === true) await run(c, 'INSERT INTO casa_decoracoes (player_id, item) VALUES ($1, $2) ON CONFLICT DO NOTHING', [playerId, d.id])
    else await run(c, 'DELETE FROM casa_decoracoes WHERE player_id = $1 AND item = $2', [playerId, d.id])
    return vista(c, playerId, porta, regras)
  })
}

/** Favorita por esta semana (segunda a domingo, horário de Brasília). Não dá para trocar antes da próxima. */
export async function favoritar(playerId: string, input: { npc?: unknown }) {
  const npc = typeof input.npc === 'string' && Object.hasOwn(NPCS, input.npc) ? input.npc : null
  if (!npc) throw new RecordError('NPC desconhecido.')
  return txAs(playerId, async (c) => {
    const { regras } = await abre(c, playerId)
    const porta = await verifica(c, playerId, regras)
    const vs = await vinculos(playerId, c)
    if (!vs.has(npc)) throw new RecordError('Vocês ainda não se conhecem.', 409)
    if (!vs.get(npc)!.favorito) {
      if ([...vs.values()].filter((v) => v.favorito).length >= FAVORITO.porSemana) throw new RecordError('Você já escolheu dois favoritos nesta semana.', 409)
      await run(c, "UPDATE casa_vinculos SET favorito_semana = date_trunc('week', now() AT TIME ZONE 'America/Sao_Paulo')::date WHERE player_id = $1 AND npc = $2", [playerId, npc])
    }
    return vista(c, playerId, porta, regras)
  })
}
