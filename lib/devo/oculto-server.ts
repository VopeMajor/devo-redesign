import 'server-only'
import { randomInt } from 'node:crypto'
import { pool } from '@/lib/db'
import { drainTime } from './arcade/server'
import { RecordError } from './errors'
import { getRetorno } from './cerise-server'
import { type Queryable, run, txAs } from './fundacao-db'
import { creditMinutes } from './inventario-server'
import { OCULTO_COMODOS, OCULTO_PERDE_H, OCULTO_SANGUE_DIAS, OCULTO_SOBRA_MIN, type OcultoEstado, type OcultoParada, type Sangue } from './oculto'
import { hasUnlock } from './progresso-server'

/**
 * O Caminho Oculto, servidor. O estado mora em casa_visitas (npc 'caminho-oculto', detalhe jsonb), sem tabela nova.
 * Cada travessia tem a chave que a tela cria: o fim dela (morrer ou escapar) só vale uma vez, e o pedido repetido devolve o
 * mesmo resultado. Quanto Tempo se perde é sorteado aqui.
 */

const NPC = 'caminho-oculto'
type Fim = { chave: string; como: 'morte' | 'fuga'; perdeu: number }
type Detalhe = { visto?: boolean; berco?: boolean; livro?: boolean; mao?: boolean; morteEm?: number; limpo?: string[]; fugaEm?: number; travessia?: string; ponto?: string; fim?: Fim }

const chaveDe = (v: unknown) => {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{6,64}$/.test(v)) throw new RecordError('Travessia inválida.')
  return v
}

async function le(playerId: string, q: Queryable = pool): Promise<Detalhe> {
  const [r] = await run<{ detalhe: Detalhe }>(q, 'SELECT detalhe FROM casa_visitas WHERE player_id = $1 AND npc = $2', [playerId, NPC])
  return r?.detalhe ?? {}
}

const guarda = (c: Queryable, playerId: string, d: Detalhe, nova = false) =>
  run(
    c,
    `INSERT INTO casa_visitas (player_id, npc, resultado, detalhe) VALUES ($1, $2, 'atendeu', $3::jsonb)
     ON CONFLICT (player_id, npc) DO UPDATE SET detalhe = EXCLUDED.detalhe, vezes = casa_visitas.vezes + $4, ultima_em = now()`,
    [playerId, NPC, JSON.stringify(d), nova ? 1 : 0],
  )

const parada = (d: Detalhe): OcultoParada => (d.travessia ? { chave: d.travessia, ponto: d.ponto ?? null } : null)
const estado = (d: Detalhe): OcultoEstado => ({ visto: !!d.visto, berco: !!d.berco, livro: !!d.livro, travessia: parada(d) })

export const getOculto = async (playerId: string) => estado(await le(playerId))

/** A cama e o chão sujos por alguns dias; a mão no espelho, para sempre. */
export async function getSangue(playerId: string): Promise<Sangue> {
  const d = await le(playerId)
  return sangueDe(d)
}
const sangueDe = (d: Detalhe): Sangue => {
  const limpo = d.limpo ?? []
  const novo = !!d.morteEm && Date.now() - d.morteEm < OCULTO_SANGUE_DIAS * 86_400_000
  return { fresco: novo && !OCULTO_COMODOS.every((c) => limpo.includes(c)), limpo, mao: !!d.mao, travessia: parada(d) }
}

/** Lava o sangue de um cômodo da Casa (dono, 02/01/2027). A marca de mão no espelho não sai: é do texto do Rup. */
export async function limpaOculto(playerId: string, input: { onde?: unknown }) {
  const onde = OCULTO_COMODOS.find((c) => c === input.onde)
  if (!onde) throw new RecordError('Cômodo inválido.')
  return txAs(playerId, async (c) => {
    await trava(c, playerId)
    const d = await le(playerId, c)
    if (!d.morteEm) throw new RecordError('Não há nada para limpar.', 409)
    const novo: Detalhe = { ...d, limpo: [...new Set([...(d.limpo ?? []), onde])] }
    await guarda(c, playerId, novo)
    return { sangue: sangueDe(novo) }
  })
}

/** Só quem já terminou a primeira visita à Catedral acha a passagem. */
async function podeEntrar(playerId: string, c: Queryable) {
  if (!(await hasUnlock(playerId, 'galo_casa'))) throw new RecordError('Você ainda não tem para onde voltar.', 403)
  const [v] = await run<{ resultado: string }>(c, "SELECT resultado FROM casa_visitas WHERE player_id = $1 AND npc = 'catedral'", [playerId])
  if (v?.resultado !== 'atendeu') throw new RecordError('A Catedral ainda não foi descoberta.', 403)
}

const trava = (c: Queryable, playerId: string) => run(c, 'SELECT 1 FROM players WHERE id = $1 FOR UPDATE', [playerId])

/** Atravessou a beira da nave. */
export async function entraOculto(playerId: string, input: { idem?: unknown; viu?: unknown }) {
  const chave = chaveDe(input.idem)
  return txAs(playerId, async (c) => {
    await trava(c, playerId)
    await podeEntrar(playerId, c)
    const d = await le(playerId, c)
    // depois da cena do padre: fechada, com a cena da calçada por vir, ou livre (e aí não há mais do que correr)
    if (!d.travessia && (await getRetorno(playerId, c)).fase) throw new RecordError('Visitar a Catedral agora não parece ser uma boa ideia.', 409)
    // uma travessia deixada no meio não se troca por outra: a tela retoma a que está aberta
    if (d.ponto && d.travessia && d.travessia !== chave) return { oculto: estado(d) }
    // a cena da vela só conta como vista quando a passagem abriu de verdade
    const visto = !!d.visto || input.viu === true
    if ((d.travessia !== chave && d.fim?.chave !== chave) || visto !== !!d.visto)
      await guarda(c, playerId, { ...d, visto, ...(d.fim?.chave === chave ? {} : { travessia: chave }) }, true)
    return { oculto: { ...estado(d), visto, travessia: d.fim?.chave === chave ? null : { chave, ponto: d.travessia === chave ? (d.ponto ?? null) : null } } }
  })
}

/** Onde a pessoa está na travessia: sair (ou fechar a página) não encerra nada, a cena continua daqui. */
export async function pontoOculto(playerId: string, input: { idem?: unknown; ponto?: unknown }) {
  const chave = chaveDe(input.idem)
  const ponto = input.ponto
  if (typeof ponto !== 'string' || !/^\d{1,6}~[A-Za-z0-9.|-]{1,60}$/.test(ponto)) throw new RecordError('Ponto inválido.')
  return txAs(playerId, async (c) => {
    await trava(c, playerId)
    const d = await le(playerId, c)
    if (d.travessia !== chave) throw new RecordError('Essa travessia já acabou.', 409)
    // os pedidos podem chegar fora de ordem: só anda para a frente
    if (parseInt(ponto, 10) > parseInt(d.ponto ?? '-1', 10)) await guarda(c, playerId, { ...d, ponto })
    return {}
  })
}

/** O fim da travessia. 'fuga': chegou à escadaria. 'morte': acorda em casa com 20 a 26 horas a menos, nunca com menos de uma. */
export async function fimOculto(playerId: string, input: { idem?: unknown; como?: unknown }) {
  const chave = chaveDe(input.idem)
  const como = input.como === 'morte' || input.como === 'fuga' ? input.como : null
  if (!como) throw new RecordError('Fim inválido.')
  const { fim, repetida, d } = await txAs(playerId, async (c) => {
    await trava(c, playerId)
    const d = await le(playerId, c)
    if (d.fim?.chave === chave) return { fim: d.fim, repetida: true, d }
    if (d.travessia !== chave) throw new RecordError('Essa travessia já acabou.', 409)
    let perdeu = 0
    if (como === 'morte') {
      await run(c, 'INSERT INTO arcade_profiles (player_id) VALUES ($1) ON CONFLICT DO NOTHING', [playerId])
      const [s] = await run<{ fim: string | null; falta: string | null }>(
        c,
        `SELECT s.data->>'timerEndsAt' AS fim, a.time_pending_ms AS falta FROM player_saves s
           LEFT JOIN arcade_profiles a ON a.player_id = s.player_id WHERE s.player_id = $1 FOR UPDATE OF s`,
        [playerId],
      )
      const resta = s?.fim ? Math.floor((Number(s.fim) + Number(s.falta ?? 0) - Date.now()) / 60_000) : 0
      const [de, ate] = OCULTO_PERDE_H
      perdeu = Math.max(0, Math.min(randomInt(de * 60, ate * 60 + 1), resta - OCULTO_SOBRA_MIN))
      if (perdeu) await creditMinutes(playerId, -perdeu, c)
    }
    const fim: Fim = { chave, como, perdeu }
    const novo: Detalhe = { ...d, travessia: undefined, ponto: undefined, fim, ...(como === 'fuga' ? { berco: true, ...(d.berco ? {} : { fugaEm: Date.now() }) } : { morteEm: Date.now(), mao: true, limpo: undefined }) }
    await guarda(c, playerId, novo)
    return { fim, repetida: false, d: novo }
  })
  // a resposta perdida: outra tela pode ter aplicado o desconto, e o relógio desta ainda não sabe
  const veio = fim.perdeu ? await drainTime(playerId) : 0
  const timeDeltaMs = repetida && fim.perdeu ? Math.min(veio, -fim.perdeu * 60_000) : veio
  return { como: fim.como, perdeu: fim.perdeu, oculto: estado(d), timeDeltaMs, veioMs: veio, repetida }
}

/** Abriu o livro do altar pela primeira vez (quem chegou ao Berço, correndo ou depois de O Retorno à Catedral). */
export async function livroOculto(playerId: string) {
  return txAs(playerId, async (c) => {
    await trava(c, playerId)
    const d = await le(playerId, c)
    if (!d.berco && (await getRetorno(playerId, c)).fase !== 'fim') throw new RecordError('Você ainda não encontrou o livro.', 403)
    if (!d.livro) await guarda(c, playerId, { ...d, livro: true })
    return { oculto: { ...estado(d), livro: true }, novo: !d.livro }
  })
}
