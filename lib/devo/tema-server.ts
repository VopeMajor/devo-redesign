import 'server-only'
import { pool } from '@/lib/db'
import { lerAnuncios } from './anuncios'
import { RecordError } from './errors'
import { run } from './fundacao-db'
import { getConfig } from './progresso-server'

/**
 * O tema do Sistema (dono, 25/12: "o tema padrão seja o claro. mas se alguém alterar, seja quantas vezes for, fique travado a
 * decisão da conta"). A escolha mora na conta (player_prefs) e vale em qualquer aparelho; sem escolha, claro.
 */
export type Tema = 'claro' | 'escuro' | 'aparelho'
const TEMAS: readonly unknown[] = ['claro', 'escuro', 'aparelho']

export async function temaDaConta(playerId: string): Promise<Tema | null | undefined> {
  try {
    const [r] = await run<{ tema: Tema | null }>(pool, 'SELECT tema FROM player_prefs WHERE player_id = $1', [playerId])
    return r?.tema ?? null
  } catch {
    return undefined // não deu para saber: vale o que o aparelho guardou, e nada sobe para a conta
  }
}

const APRESENTAVEIS: readonly unknown[] = ['galo', 'simon', 'erick', 'javali', 'rato', 'coruja', 'melissa', 'herdeiro', 'xisto', 'trevor', 'cerise', 'telas', 'guia'] // 'guia': o do botão "Todas as telas" (telas/guia-telas.js); 'telas': a marca antiga, que se gastava sem o guia aparecer

const AVISO_RE = /^an:[a-z0-9-]{1,40}$/ // 'an:<id>': o anúncio que já se abriu sozinho para esta conta (telas/anuncios.js)

/** O personagem já se apresentou a esta pessoa (public/v3/apresenta.js): não entra de novo. */
export async function guardarApresentado(playerId: string, quem: unknown) {
  if (typeof quem === 'string' && AVISO_RE.test(quem)) return guardarAnuncioVisto(playerId, quem)
  if (!APRESENTAVEIS.includes(quem)) throw new RecordError('Personagem desconhecido.')
  await run(
    pool,
    `INSERT INTO player_prefs (player_id, apresentados) VALUES ($1, ARRAY[$2::text]) ON CONFLICT (player_id) DO UPDATE
       SET apresentados = CASE WHEN $2 = ANY(player_prefs.apresentados) THEN player_prefs.apresentados ELSE player_prefs.apresentados || $2::text END`,
    [playerId, quem],
  )
}

/** Só guarda o que ainda está no quadro; o que saiu dele deixa a lista. */
async function guardarAnuncioVisto(playerId: string, marca: string) {
  const noQuadro = lerAnuncios((await getConfig('home.anuncios'))?.value).map((a) => `an:${a.id}`)
  if (!noQuadro.includes(marca)) return
  await run(
    pool,
    `INSERT INTO player_prefs (player_id, apresentados) VALUES ($1, ARRAY[$2::text]) ON CONFLICT (player_id) DO UPDATE
       SET apresentados = ARRAY(SELECT q FROM unnest(player_prefs.apresentados) q WHERE q <> $2 AND (q NOT LIKE 'an:%' OR q = ANY($3::text[]))) || $2::text`,
    [playerId, marca, noQuadro],
  )
}

/** Vai na página junto do tema: quem já se apresentou nesta conta. */
export async function scriptDosApresentados(playerId: string) {
  let l: string[] = []
  try {
    const [r] = await run<{ apresentados: string[] }>(pool, 'SELECT apresentados FROM player_prefs WHERE player_id = $1', [playerId])
    l = (r?.apresentados ?? []).filter((q) => APRESENTAVEIS.includes(q) || AVISO_RE.test(q))
  } catch {
    // sem a atualização do banco, vale o que o aparelho lembra
  }
  return `;window.DE_QUEM=${JSON.stringify(playerId.replace(/[^a-zA-Z0-9-]/g, ''))};window.APRESENTADOS=${JSON.stringify(l)}`
}

export async function guardarTema(playerId: string, tema: unknown) {
  if (!TEMAS.includes(tema)) throw new RecordError('Tema desconhecido.')
  await run(pool, 'INSERT INTO player_prefs (player_id, tema) VALUES ($1, $2) ON CONFLICT (player_id) DO UPDATE SET tema = EXCLUDED.tema, atualizada_em = now()', [playerId, tema])
}

/**
 * O pedaço que roda antes de pintar a página, para o tema não piscar. A conta manda; sem escolha na conta, vale a que este
 * aparelho guardou para a mesma pessoa (ou de antes de existir a escolha na conta), e a base.js a leva para a conta.
 */
export function scriptDoTema(playerId: string, tema: Tema | null | undefined) {
  const de = JSON.stringify(playerId.replace(/[^a-zA-Z0-9-]/g, ''))
  return `try{if(new URLSearchParams(location.search).has('foto'))document.documentElement.classList.add('foto')}catch(e){}(function(){var K='devo-sis-tema',D=K+'-de',de=${de},c=${JSON.stringify(tema)},t=null,f;try{var q=localStorage.getItem(D);f=(localStorage.getItem(K+'-falta')||'').split('|');t=(f[0]===de?f[1]:null)||c||(!q||q===de?localStorage.getItem(K):null);if(t)localStorage.setItem(K,t);else localStorage.removeItem(K);localStorage.setItem(D,de)}catch(e){t=c}window.TEMA_CONTA=c;if(t==='aparelho')t=matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro';document.documentElement.dataset.tema=t==='escuro'?'escuro':'claro'})()`
}
