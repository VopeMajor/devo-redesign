import 'server-only'
import { randomUUID } from 'node:crypto'
import { pool } from '@/lib/db'
import { drainTime } from './arcade/server'
import { type Boneco, bonecoInicial, ESPELHO_MINUTOS, itemDaPeca, lerBoneco, mudouNaRoupa, mudouNoEspelho, PECAS, type Peca, pecasUsadas } from './casa-boneco'
import { APARENCIA_PADRAO, type CasaEtapa, type CasaMapaPayload, lerAparencia, mesmaAparencia, TROCA_MINUTOS, type VisitaResultado } from './casa-aparencia'
import { contaFabricacoes, debitar, reservaDoTempo } from './casa-server'
import { seesAllSystems } from './cargos'
import { RecordError } from './errors'
import { type Queryable, run, txAs } from './fundacao-db'
import { grantItem } from './inventario-server'
import { getSangue } from './oculto-server'
import { requireActor } from './permissoes-server'
import { hasUnlock } from './progresso-server'
import { getRetorno } from './cerise-server'
import { getTrevor } from './trevor-server'

/**
 * Casa em RPG Maker (DEVO v2) — servidor do mapa: aparência do avatar e visitas na porta.
 * A Confecção e os Pacotes continuam em casa-server.ts (/api/casa); o mapa só mostra a mesa e abre a mesma tela.
 *
 * Aparência: a primeira é grátis; cada troca depois custa TROCA_MINUTOS do pulso (com a reserva da Confecção), na
 * mesma transação que grava a nova. Igual à anterior → nada muda e nada é cobrado.
 * Visitas: o Simon bate até ser atendido; quem fica com o guarda-chuva recebe o item `heranca:guarda_chuva`.
 */

const MOTIVO_TRANCADO = 'Vença o Deadly Vote do tutorial e siga na carona até a sua casa.'
const ITEM_GUARDA_CHUVA = 'heranca:guarda_chuva'

async function liberada(playerId: string) {
  if (!(await hasUnlock(playerId, 'galo_casa'))) throw new RecordError(MOTIVO_TRANCADO, 403)
}

export async function getCasaMapa(playerId: string): Promise<CasaMapaPayload & { timeDeltaMs?: number }> {
  if (!(await hasUnlock(playerId, 'galo_casa'))) return { liberado: false, motivo: MOTIVO_TRANCADO }
  const [ator, ap, fab, simon, timeDeltaMs, reserva, donas, lareira, sangue, trevor, retorno] = await Promise.all([
    requireActor(playerId),
    run<{ aparencia: unknown }>(pool, 'SELECT aparencia FROM casa_aparencia WHERE player_id = $1', [playerId]),
    contaFabricacoes(playerId),
    run<{ resultado: VisitaResultado; detalhe: Record<string, unknown> }>(pool, "SELECT resultado, detalhe FROM casa_visitas WHERE player_id = $1 AND npc = 'simon'", [
      playerId,
    ]),
    drainTime(playerId),
    reservaDoTempo(),
    pecasDaPessoa(playerId),
    run(pool, "SELECT 1 FROM casa_visitas WHERE player_id = $1 AND npc = 'lareira'", [playerId]),
    getSangue(playerId),
    getTrevor(playerId),
    getRetorno(playerId),
  ])
  const equipe = seesAllSystems(ator.cargo)
  const etapa: CasaEtapa = equipe || fab.total > 0 ? 3 : 2
  const aparencia = lerAparencia(ap[0]?.aparencia)
  const s = simon[0] ?? null
  return {
    liberado: true,
    aparencia,
    etapa,
    andamento: fab.andamento,
    // o Simon é sempre o primeiro; enquanto não for atendido, volta a bater (só depois da aparência criada)
    visita: aparencia && s?.resultado !== 'atendeu' ? 'simon' : null,
    simon: s ? { resultado: s.resultado, detalhe: s.detalhe ?? {} } : null,
    trocaMinutos: TROCA_MINUTOS,
    lareira: lareira.length > 0,
    sangue,
    retorno,
    trevor: trevor(s?.resultado === 'atendeu' && etapa >= 3, equipe),
    equipe,
    ...lerV3(ap[0]?.aparencia),
    reserva,
    // `fora`: ainda não está no catálogo (banco sem a atualização) → a tela não mostra
    pecas: PECAS.map((p) => ({ ...p, tem: equipe || donas.get(p.id) === true, fora: !donas.has(p.id) })),
    timeDeltaMs,
  }
}

/** As peças do personagem que estão no catálogo → se a pessoa já tem. */
async function pecasDaPessoa(playerId: string, q: Queryable = pool): Promise<Map<string, boolean>> {
  const rows = await run<{ key: string; tem: boolean }>(
    q,
    `SELECT d.key, EXISTS (SELECT 1 FROM player_items i WHERE i.player_id = $1 AND i.item_key = d.key AND i.quantity > 0) AS tem
       FROM item_defs d WHERE d.active AND d.key = ANY($2)`,
    [playerId, PECAS.map((p) => itemDaPeca(p.id))],
  )
  return new Map(rows.map((r) => [r.key.replace('cosmetico:personagem-', ''), r.tem]))
}

/**
 * Paga o Tempo de uma peça e guarda para sempre. Já é da pessoa → nada é cobrado. Repetir o mesmo pedido devolve o
 * mesmo desconto (a tela pode não ter recebido a primeira resposta), sem cobrar de novo.
 */
export async function desbloquearPeca(playerId: string, input: { peca?: unknown; idem?: unknown }) {
  const p: Peca | undefined = PECAS.find((x) => x.id === input.peca)
  if (!p) throw new RecordError('Peça desconhecida.')
  await liberada(playerId)
  const idem = `peca:${playerId}:${idemDe(input.idem)}`
  return txAs(playerId, async (c) => {
    // um pedido por vez para a mesma pessoa
    await run(c, 'SELECT 1 FROM players WHERE id = $1 FOR UPDATE', [playerId])
    const [ja] = await run<{ minutos: number }>(c, 'SELECT minutos FROM casa_aparencia_trocas WHERE idem_key = $1', [idem])
    if (ja) return { peca: p.id, minutos: ja.minutos, timeDeltaMs: -ja.minutos * 60_000 }
    const tem = (await pecasDaPessoa(playerId, c)).get(p.id)
    if (tem) return { peca: p.id, minutos: 0, timeDeltaMs: 0 }
    if (tem === undefined) throw new RecordError('Esta peça ainda não está disponível.', 409)
    if (p.via !== 'tempo' || !p.minutos) throw new RecordError(p.via === 'poco' ? 'Esta peça só sai no Poço dos Milagres.' : 'Esta peça só vem de evento.', 403)
    const ator = await requireActor(playerId, c)
    const { total } = await contaFabricacoes(playerId, c)
    if (!seesAllSystems(ator.cargo) && total === 0) throw new RecordError('O espelho e o guarda-roupa ficam no andar dos quartos, que ainda está fechado.', 403)
    const timeDeltaMs = await debitar(c, playerId, p.minutos, await reservaDoTempo(c))
    await run(c, 'INSERT INTO casa_aparencia_trocas (player_id, antes, depois, minutos, idem_key) VALUES ($1, $2::jsonb, $3::jsonb, $4, $5)', [playerId, '{}', JSON.stringify({ peca: p.id }), p.minutos, idem])
    await grantItem({ playerId, item: itemDaPeca(p.id), quantidade: 1, motivo: 'casa', ref: 'peca', idem }, c)
    return { peca: p.id, minutos: p.minutos, timeDeltaMs }
  })
}

/** O boneco do v3 mora ao lado da aparência antiga, na chave `v3` do mesmo registro. */
function lerV3(v: unknown): { boneco: Boneco | null; espelhoUsado: boolean } {
  const x = (v as { v3?: { boneco?: unknown; espelho?: unknown } } | null | undefined)?.v3
  return { boneco: lerBoneco(x?.boneco), espelhoUsado: x?.espelho === true }
}

const idemDe = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9_-]{6,64}$/.test(v) ? v : randomUUID())

/**
 * Salva a aparência. Sem aparência ainda → grátis (criação). Com aparência → troca do guarda-roupa: só no andar dos
 * quartos (etapa 3), custa TROCA_MINUTOS; igual à atual → { mudou: false }, nada cobrado.
 */
export async function salvarAparencia(playerId: string, input: { aparencia?: unknown; idem?: unknown }) {
  const nova = lerAparencia(input.aparencia)
  if (!nova) throw new RecordError('Aparência inválida.')
  await liberada(playerId)
  const idem = `aparencia:${playerId}:${idemDe(input.idem)}`
  return txAs(playerId, async (c) => {
    const [ja] = await run<{ id: string }>(c, 'SELECT id FROM casa_aparencia_trocas WHERE idem_key = $1', [idem])
    if (ja) throw new RecordError('Esta troca já foi feita.', 409)
    const [atual] = await run<{ aparencia: unknown }>(c, 'SELECT aparencia FROM casa_aparencia WHERE player_id = $1 FOR UPDATE', [playerId])
    const antes = atual ? lerAparencia(atual.aparencia) : null
    if (!atual) {
      await run(c, 'INSERT INTO casa_aparencia (player_id, aparencia) VALUES ($1, $2::jsonb) ON CONFLICT (player_id) DO NOTHING', [playerId, JSON.stringify(nova)])
      return { aparencia: nova, mudou: true, primeira: true, timeDeltaMs: 0 }
    }
    if (antes && mesmaAparencia(antes, nova)) return { aparencia: antes, mudou: false, primeira: false, timeDeltaMs: 0 }
    const ator = await requireActor(playerId, c)
    const { total } = await contaFabricacoes(playerId, c)
    if (!seesAllSystems(ator.cargo) && total === 0) throw new RecordError('O guarda-roupa fica no andar dos quartos, que ainda está fechado.', 403)
    const timeDeltaMs = await debitar(c, playerId, TROCA_MINUTOS, await reservaDoTempo(c))
    await run(c, 'INSERT INTO casa_aparencia_trocas (player_id, antes, depois, minutos, idem_key) VALUES ($1, $2::jsonb, $3::jsonb, $4, $5)', [
      playerId,
      JSON.stringify(antes ?? atual.aparencia),
      JSON.stringify(nova),
      TROCA_MINUTOS,
      idem,
    ])
    // o boneco do v3 (chave `v3`) fica como estava
    await run(c, "UPDATE casa_aparencia SET aparencia = $2::jsonb || CASE WHEN aparencia ? 'v3' THEN jsonb_build_object('v3', aparencia->'v3') ELSE '{}'::jsonb END, trocas = trocas + 1, atualizada_em = now() WHERE player_id = $1", [playerId, JSON.stringify(nova)])
    return { aparencia: nova, mudou: true, primeira: false, timeDeltaMs }
  })
}

/**
 * Salva o boneco do v3. Mexeu em algo do espelho → grátis na primeira vez, depois ESPELHO_MINUTOS do pulso; só a roupa →
 * sempre grátis. Igual ao atual → nada muda. Repetir o mesmo pedido (idem) devolve o que ficou, sem cobrar de novo.
 */
export async function salvarBoneco(playerId: string, input: { boneco?: unknown; idem?: unknown; genero?: unknown }) {
  const novo = lerBoneco(input.boneco)
  if (!novo) throw new RecordError('Aparência inválida.')
  await liberada(playerId)
  const idem = `boneco:${playerId}:${idemDe(input.idem)}`
  return txAs(playerId, async (c) => {
    // a linha existe antes da trava: dois pedidos ao mesmo tempo não ganham duas primeiras vezes
    await run(c, "INSERT INTO casa_aparencia (player_id, aparencia) VALUES ($1, $2::jsonb || '{\"v3\": {}}'::jsonb) ON CONFLICT (player_id) DO NOTHING", [playerId, JSON.stringify(APARENCIA_PADRAO)])
    const [linha] = await run<{ aparencia: unknown }>(c, 'SELECT aparencia FROM casa_aparencia WHERE player_id = $1 FOR UPDATE', [playerId])
    const { boneco, espelhoUsado } = lerV3(linha.aparencia)
    const [ja] = await run<{ minutos: number }>(c, 'SELECT minutos FROM casa_aparencia_trocas WHERE idem_key = $1', [idem])
    // o mesmo pedido de novo: a primeira resposta se perdeu, então o relógio da tela ainda não descontou
    if (ja && boneco) return { boneco, espelhoUsado, mudou: true, minutos: ja.minutos, timeDeltaMs: -ja.minutos * 60_000 }
    // sem boneco salvo, o de partida é o que a tela mostra (o avatar antigo ou o gênero do perfil)
    const nasceuAgora = !!(linha.aparencia as { v3?: object }).v3 && !boneco
    const antes = boneco ?? bonecoInicial(nasceuAgora ? null : lerAparencia(linha.aparencia), typeof input.genero === 'string' ? input.genero : null)
    const espelho = mudouNoEspelho(antes, novo)
    if (!espelho && !mudouNaRoupa(antes, novo)) {
      if (nasceuAgora) await run(c, 'DELETE FROM casa_aparencia WHERE player_id = $1', [playerId])
      return { boneco: antes, espelhoUsado, mudou: false, minutos: 0, timeDeltaMs: 0 }
    }
    const ator = await requireActor(playerId, c)
    const { total } = await contaFabricacoes(playerId, c)
    if (!seesAllSystems(ator.cargo) && total === 0) throw new RecordError('O espelho e o guarda-roupa ficam no andar dos quartos, que ainda está fechado.', 403)
    // o que a pessoa já veste continua dela; peça trancada nova só entra se foi desbloqueada
    const usava = pecasUsadas(antes)
    const novas = pecasUsadas(novo).filter((x) => !usava.includes(x))
    if (novas.length && !seesAllSystems(ator.cargo)) {
      const donas = await pecasDaPessoa(playerId, c)
      if (novas.some((x) => !donas.get(x))) throw new RecordError('Desbloqueie a peça antes de usar.', 403)
    }
    const minutos = espelho && espelhoUsado ? ESPELHO_MINUTOS : 0
    const timeDeltaMs = minutos ? await debitar(c, playerId, minutos, await reservaDoTempo(c)) : 0
    await run(c, 'INSERT INTO casa_aparencia_trocas (player_id, antes, depois, minutos, idem_key) VALUES ($1, $2::jsonb, $3::jsonb, $4, $5)', [playerId, JSON.stringify(antes), JSON.stringify(novo), minutos, idem])
    await run(c, "UPDATE casa_aparencia SET aparencia = aparencia || jsonb_build_object('v3', $2::jsonb), atualizada_em = now() WHERE player_id = $1", [playerId, JSON.stringify({ boneco: novo, espelho: espelhoUsado || espelho })])
    return { boneco: novo, espelhoUsado: espelhoUsado || espelho, mudou: true, minutos, timeDeltaMs }
  })
}

/**
 * Fim da visita do Simon. `fim`: 'atendeu' | 'ignorou'; `guardaChuva`: 'ficou' | 'deu' (só quando atendeu e ele
 * entrou na casa). Depois de atendida, a visita não muda mais (o guarda-chuva sai uma vez só, por idem).
 */
export async function fimVisitaSimon(playerId: string, input: { fim?: unknown; guardaChuva?: unknown; escolhas?: unknown }) {
  const fim = input.fim === 'atendeu' || input.fim === 'ignorou' ? input.fim : null
  if (!fim) throw new RecordError('Visita inválida.')
  const guardaChuva = input.guardaChuva === 'ficou' || input.guardaChuva === 'deu' ? input.guardaChuva : null
  const escolhas = Array.isArray(input.escolhas) ? input.escolhas.filter((e): e is string => typeof e === 'string' && /^[a-z]{1,20}$/.test(e)).slice(0, 30) : []
  await liberada(playerId)
  return txAs(playerId, async (c) => {
    const [ja] = await run<{ resultado: VisitaResultado; detalhe: Record<string, unknown> }>(
      c,
      "SELECT resultado, detalhe FROM casa_visitas WHERE player_id = $1 AND npc = 'simon' FOR UPDATE",
      [playerId],
    )
    if (ja?.resultado === 'atendeu') return { resultado: ja.resultado, detalhe: ja.detalhe, guardaChuva: ja.detalhe?.guardaChuva === 'ficou' && guardaChuva === 'ficou' }   // pedido repetido: a mesma resposta
    const detalhe: Record<string, unknown> = { ...(guardaChuva ? { guardaChuva } : {}), ...(escolhas.length ? { escolhas } : {}) }
    await run(
      c,
      `INSERT INTO casa_visitas (player_id, npc, resultado, detalhe) VALUES ($1, 'simon', $2, $3::jsonb)
       ON CONFLICT (player_id, npc) DO UPDATE SET resultado = EXCLUDED.resultado, detalhe = EXCLUDED.detalhe,
         vezes = casa_visitas.vezes + 1, ultima_em = now()`,
      [playerId, fim, JSON.stringify(detalhe)],
    )
    let ganhou = false
    if (fim === 'atendeu' && guardaChuva === 'ficou') {
      await grantItem({ playerId, item: ITEM_GUARDA_CHUVA, quantidade: 1, motivo: 'visita', ref: 'simon', idem: `visita:simon:guarda-chuva:${playerId}` }, c)
      ganhou = true
    }
    return { resultado: fim, detalhe, guardaChuva: ganhou }
  })
}
