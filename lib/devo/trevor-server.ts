import 'server-only'
import { pool } from '@/lib/db'
import type { TrevorEstado } from './casa-aparencia'
import { RecordError } from './errors'
import { type Queryable, run, txAs } from './fundacao-db'
import { adjustKarma, hasUnlock } from './progresso-server'

/**
 * O encontro com Trevor (Rup, guia 3). O estado mora em casa_visitas (npc 'trevor', detalhe jsonb), sem tabela nova.
 * Quem já conversou com o Simon pode ouvir um barulho ao subir para o quarto; ignorar ou correr adia, e ele volta outro dia.
 * As fases só andam para a frente e a primeira resposta é a que vale: repetir o pedido não muda nada nem paga de novo.
 */
const NPC = 'trevor'
/** Provisório (o texto diz "X momentos"): uma em cada quatro subidas; depois de ignorar ou correr, só 20 horas depois. */
const CHANCE = 0.25
const DESCANSO_MS = 20 * 3_600_000
const KARMA = 40

type Detalhe = { fase?: 'solto' | 'preso' | 'fim'; corda?: boolean; ouviuEm?: number; karma?: number; medo?: number; essencia?: boolean }

async function le(playerId: string, q: Queryable = pool): Promise<Detalhe> {
  const [r] = await run<{ detalhe: Detalhe }>(q, 'SELECT detalhe FROM casa_visitas WHERE player_id = $1 AND npc = $2', [playerId, NPC])
  return r?.detalhe ?? {}
}

const estado = (d: Detalhe, liberado: boolean, equipe = false): TrevorEstado => ({
  pode: liberado && !d.fase && (!d.ouviuEm || Date.now() - d.ouviuEm > DESCANSO_MS),
  // a equipe não depende da sorte para ver a cena
  chance: equipe ? 1 : CHANCE,
  fase: d.fase ?? '',
  corda: !!d.corda,
})

export async function getTrevor(playerId: string) {
  const d = await le(playerId)
  return (liberado: boolean, equipe: boolean) => estado(d, liberado, equipe)
}

const opcaoDe = (v: unknown) => {
  if (v !== 0 && v !== 1 && v !== 2) throw new RecordError('Resposta inválida.')
  return v
}

export async function passoTrevor(playerId: string, input: { passo?: unknown; fim?: unknown; opcao?: unknown }): Promise<{ trevor: TrevorEstado; opcao?: number }> {
  if (!(await hasUnlock(playerId, 'galo_casa'))) throw new RecordError('A Casa ainda está fechada.', 403)
  return txAs(playerId, async (c) => {
    await run(c, 'SELECT 1 FROM players WHERE id = $1 FOR UPDATE', [playerId])
    const [s] = await run<{ resultado: string }>(c, "SELECT resultado FROM casa_visitas WHERE player_id = $1 AND npc = 'simon'", [playerId])
    if (s?.resultado !== 'atendeu') throw new RecordError('Ainda não há ninguém no quarto.', 403)
    const d = await le(playerId, c)
    const antes = JSON.stringify(d)
    let opcao: number | undefined
    const exige = (f: Detalhe['fase']) => {
      if (d.fase !== f) throw new RecordError('O encontro não está nesse ponto.', 409)
    }
    switch (input.passo) {
      case 'ouviu':
        if (input.fim !== 'ignorou' && input.fim !== 'correu') throw new RecordError('Passo inválido.')
        if (!d.fase) d.ouviuEm = Date.now()
        break
      case 'solto':
        d.fase ??= 'solto'
        break
      case 'corda':
        if (!d.fase) exige('solto')
        d.corda = true
        break
      case 'preso':
        if (d.fase === 'preso' || d.fase === 'fim') break
        exige('solto')
        if (!d.corda) throw new RecordError('Falta com o que prender.', 409)
        d.fase = 'preso'
        break
      case 'karma':
        exige('preso')
        d.karma ??= opcaoDe(input.opcao)
        opcao = d.karma
        if (opcao < 2) await adjustKarma({ playerId, delta: opcao === 0 ? KARMA : -KARMA, motivo: 'trevor', ref: NPC, idem: `trevor:karma:${playerId}` }, c)
        break
      case 'medo':
        exige('preso')
        d.medo ??= opcaoDe(input.opcao)
        opcao = d.medo
        // a Pequena Essência de Afinidade com Trevor ainda não é um item: fica anotada aqui até as regras dela existirem
        if (opcao === 2) d.essencia = true
        break
      case 'fim':
        if (d.fase === 'fim') break
        exige('preso')
        if (d.karma === undefined || d.medo === undefined) throw new RecordError('A conversa ainda não terminou.', 409)
        d.fase = 'fim'
        break
      default:
        throw new RecordError('Passo inválido.')
    }
    if (JSON.stringify(d) !== antes)
      await run(
        c,
        `INSERT INTO casa_visitas (player_id, npc, resultado, detalhe) VALUES ($1, $2, $3, $4::jsonb)
         ON CONFLICT (player_id, npc) DO UPDATE SET resultado = EXCLUDED.resultado, detalhe = EXCLUDED.detalhe, ultima_em = now()`,
        [playerId, NPC, d.fase ? 'atendeu' : 'ignorou', JSON.stringify(d)],
      )
    return { trevor: estado(d, true), ...(opcao === undefined ? {} : { opcao }) }
  })
}
