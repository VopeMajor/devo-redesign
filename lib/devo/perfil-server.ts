import 'server-only'
import { pool } from '@/lib/db'
import { arcanoInfo, isArcano } from './virtudes'
import { autorVisivel, normalizeCargo, publicCargo, seesAllSystems } from './cargos'
import { brasaoDe } from './corporacoes-server'
import { cartaExiste } from './cards'
import { RecordError } from './errors'
import { type Queryable, run, txAs } from './fundacao-db'
import { consumeItem, itemBalance } from './inventario-server'
import { BANNER_VITORIAS, type CartaoNaMesa, CARTAO_PADRAO, type CartaoPerfil, lerCartao, MAX_DESTAQUES, type MeuPerfil, MUSICA_NIVEL, type PerfilPublico, type VisualPerfil } from './perfil'
import { requireActor } from './permissoes-server'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const JPEG_RE = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/
const MAX_BANNER = 400_000
/** O banner como recompensa: quem tem este item no inventário pode usar o banner. */
const ITEM_BANNER = 'cosmetico:perfil-banner'
let bannerNoCatalogo = false
/** Põe o item no catálogo (bancos que já existiam): a Mesa o oferece ao propor uma recompensa. */
export async function garanteItemBanner() {
  if (bannerNoCatalogo) return
  await run(
    pool,
    `INSERT INTO item_defs (key, kind, name, description, rarity, stackable, meta)
     VALUES ($1, 'cosmetico', 'Banner do mini perfil', 'Libera o banner do mini perfil. Escolha a imagem no Perfil, em Coleção.', 'raro', false, '{"categoria":"perfil","origem":"evento"}'::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    [ITEM_BANNER],
  )
  bannerNoCatalogo = true
}
const urlBanner = (id: string | null) => (id ? `/api/perfil/banner?id=${id}` : null)
const urlFoto = (id: string, em: Date | null, tem: boolean) => (tem ? `/api/arcade?view=avatar&pid=${id}&v=${em?.getTime() ?? 1}` : null)

const vitoriasDe = async (id: string, c: Queryable = pool) =>
  Number((await run<{ n: string }>(c, "SELECT count(*) AS n FROM deadly_vote_entries WHERE player_id = $1 AND outcome = 'sobreviveu'", [id]))[0]?.n ?? 0)

/** O banner só vale com 5 vitórias, com a concessão da equipe (direta ou como recompensa) ou para quem tem tudo liberado (Owner e Anfitrião). */
async function bannerDe(id: string, role: string, daEquipe: boolean, c: Queryable = pool) {
  const vitorias = await vitoriasDe(id, c)
  const concedido = daEquipe || (await itemBalance(id, ITEM_BANNER, c)) > 0
  return { aberto: concedido || vitorias >= BANNER_VITORIAS || seesAllSystems(normalizeCargo(role)), vitorias, precisa: BANNER_VITORIAS, concedido }
}

/**
 * A música do perfil abre no nível 10 da conta. O sistema de XP ainda não existe; até lá, só quem tem tudo liberado (Owner e
 * Anfitrião) usa. Quando a conta tiver nível, ele entra aqui: `|| nivel >= MUSICA_NIVEL`.
 */
const musicaAberta = (role: string) => seesAllSystems(normalizeCargo(role))

/** Das cartas pedidas, as que a pessoa ainda tem (vendida, trocada ou usada, ela sai do cartão sozinha). */
const asQueTem = async (id: string, cartas: string[], c: Queryable = pool) => {
  if (!cartas.length) return []
  const r = await run<{ carta: string }>(c, "SELECT DISTINCT e->>'cardId' AS carta FROM player_saves, jsonb_array_elements(coalesce(data->'inventory', '[]'::jsonb)) e WHERE player_id = $1 AND e->>'cardId' = ANY($2)", [id, cartas])
  const tem = new Set(r.map((x) => x.carta))
  return cartas.filter((x) => tem.has(x) && cartaExiste(x))
}

const urlBio = (id?: string | null) => (id ? `/api/perfil/imagem?id=${id}` : null)
/** A imagem da Bio: o endereço, null sem imagem, ou undefined enquanto o banco não tem a tabela. */
async function bioDe(id: string): Promise<string | null | undefined> {
  try {
    return urlBio((await run<{ id: string }>(pool, 'SELECT id FROM perfil_imagens WHERE player_id = $1', [id]))[0]?.id)
  } catch (e) {
    if ((e as { code?: string })?.code === '42P01') return undefined
    throw e
  }
}

export async function getPerfil(euId: string, pid: string): Promise<PerfilPublico | MeuPerfil> {
  if (!UUID_RE.test(pid)) throw new RecordError('Jogador inválido.')
  const [p] = await run<{ id: string; personagem: string | null; role: string; arcano: string | null; created_at: Date; avatar_updated_at: Date | null; tem_foto: boolean; dados: unknown; banner_em: Date | null; banner_id: string | null; corp: (Parameters<typeof brasaoDe>[0] & { necro: boolean }) | null }>(
    pool,
    `SELECT p.id, nullif(btrim(coalesce(p.character_name, '')), '') AS personagem, p.role, p.arcano, p.created_at, p.avatar_updated_at, p.avatar IS NOT NULL AS tem_foto,
            c.dados, c.banner_em, b.id AS banner_id,
            (SELECT json_build_object('nome', k.nome, 'necro', k.classificacao = 'necro', 'brasao_forma', k.brasao_forma, 'brasao_cor', k.brasao_cor, 'brasao_cor2', k.brasao_cor2,
                    'brasao_divisao', k.brasao_divisao, 'brasao_simbolo', k.brasao_simbolo, 'brasao_ornamento', k.brasao_ornamento) FROM corporacao_membros m JOIN corporacoes k ON k.id = m.corporacao_id AND k.status = 'ativa' WHERE m.player_id = p.id) AS corp
       FROM players p
       LEFT JOIN perfil_cartoes c ON c.player_id = p.id
       LEFT JOIN perfil_banners b ON b.player_id = p.id
      WHERE p.id = $1`,
    [pid],
  )
  if (!p) throw new RecordError('Jogador não encontrado.', 404)
  const eu = p.id === euId
  const cartao = lerCartao(p.dados ?? CARTAO_PADRAO)
  const banner = await bannerDe(p.id, p.role, !!p.banner_em)
  if (cartao.banner === -2 && !p.banner_id) cartao.banner = -1
  if (!eu && !banner.aberto) cartao.banner = -1
  if (!musicaAberta(p.role)) cartao.musica = ''
  const [bio, tem] = await Promise.all([bioDe(p.id), asQueTem(p.id, cartao.destaques)])
  cartao.destaques = tem
  const a = isArcano(p.arcano) ? arcanoInfo(p.arcano) : null
  const ve = (k: keyof CartaoPerfil['ver']) => eu || cartao.ver[k]
  const cargo = publicCargo(p.role, cartao.cargo)
  delete cartao.cargo
  return {
    id: p.id,
    nome: p.personagem ?? 'Sem nome',
    cargo,
    foto: urlFoto(p.id, p.avatar_updated_at, p.tem_foto),
    cartao,
    bannerFoto: eu || cartao.banner === -2 ? urlBanner(p.banner_id) : null,
    bioFoto: bio ?? null,
    corp: ve('corp') && p.corp ? { nome: p.corp.nome, brasao: brasaoDe(p.corp), necro: p.corp.necro } : null,
    arcano: a && ve('arcano') ? { numero: a.numeral, nome: a.titulo.replace(/^Arcano d(?:a|o|as|os|e) /, ''), chave: p.arcano! } : null,
    desde: ve('desde') ? p.created_at.getTime() : null,
    eu,
    ...(eu ? { banner, escolheCargo: normalizeCargo(p.role) === 'owner', musicaAberta: musicaAberta(p.role), bioAberta: bio !== undefined } : {}),
  }
}

/** As peças em uso de várias pessoas (nomes, molduras, emblemas e balões nas conversas). */
export async function visuaisDe(ids: string[]): Promise<VisualPerfil[]> {
  const l = [...new Set(ids.filter((i) => UUID_RE.test(i)))].slice(0, 60)
  if (!l.length) return []
  const r = await run<{ id: string; dados: unknown; em: Date | null; tem: boolean }>(
    pool,
    'SELECT p.id, c.dados, p.avatar_updated_at AS em, p.avatar IS NOT NULL AS tem FROM players p LEFT JOIN perfil_cartoes c ON c.player_id = p.id WHERE p.id = ANY($1)',
    [l],
  )
  return r.map((x) => ({ id: x.id, pecas: lerCartao(x.dados).pecas, foto: urlFoto(x.id, x.em, x.tem) }))
}

const grava = (c: Queryable, id: string, dados: CartaoPerfil) =>
  run(c, 'INSERT INTO perfil_cartoes (player_id, dados) VALUES ($1, $2) ON CONFLICT (player_id) DO UPDATE SET dados = EXCLUDED.dados, atualizado_em = now()', [id, JSON.stringify(dados)])

/** Guarda só o que veio (as outras partes ficam como estão). */
export async function salvarCartao(id: string, muda: unknown) {
  const m = muda && typeof muda === 'object' && !Array.isArray(muda) ? (muda as Record<string, unknown>) : null
  if (!m) throw new RecordError('Nada para guardar.')
  return txAs(id, async (c) => {
    await run(c, 'INSERT INTO perfil_cartoes (player_id) VALUES ($1) ON CONFLICT DO NOTHING', [id])
    const [r] = await run<{ dados: unknown; banner_em: Date | null; role: string; banner_id: string | null }>(
      c,
      'SELECT k.dados, k.banner_em, p.role, (SELECT b.id FROM perfil_banners b WHERE b.player_id = k.player_id) AS banner_id FROM perfil_cartoes k JOIN players p ON p.id = k.player_id WHERE k.player_id = $1 FOR UPDATE OF k',
      [id],
    )
    const era = lerCartao(r.dados)
    const junta = (k: 'pecas' | 'tinge' | 'pos' | 'ver') => ({ ...era[k], ...(m[k] && typeof m[k] === 'object' ? (m[k] as object) : {}) })
    const novo = lerCartao({ ...era, ...m, pecas: junta('pecas'), tinge: junta('tinge'), pos: junta('pos'), ver: junta('ver') })
    if (normalizeCargo(r.role) !== 'owner') delete novo.cargo
    if (typeof m.musica === 'string' && m.musica.trim()) {
      if (!musicaAberta(r.role)) throw new RecordError(`A música abre no nível ${MUSICA_NIVEL} da conta.`, 403)
      if (!novo.musica) throw new RecordError('Use o link de uma música do Spotify, do botão Compartilhar.')
    }
    if (Array.isArray(m.destaques)) {
      const tem = await asQueTem(id, novo.destaques, c)
      if (tem.length !== m.destaques.length) throw new RecordError(m.destaques.length > MAX_DESTAQUES ? `Cabem até ${MAX_DESTAQUES} cartas.` : 'Essa carta não está mais com você.')
    }
    if (novo.banner !== -1 && novo.banner !== era.banner) {
      if (!(await bannerDe(id, r.role, !!r.banner_em, c)).aberto) throw new RecordError(`O banner abre com ${BANNER_VITORIAS} vitórias em Deadly Vote.`, 403)
      if (novo.banner === -2 && !r.banner_id) throw new RecordError('Envie a imagem primeiro.')
    }
    await grava(c, id, novo)
    return novo
  })
}

/** A imagem do banner aparece na hora para todos; a Mesa pode tirar. */
export async function enviarBanner(id: string, dataUrl: unknown) {
  const m = typeof dataUrl === 'string' && dataUrl.length < MAX_BANNER * 1.4 ? JPEG_RE.exec(dataUrl) : null
  const dados = m ? Buffer.from(m[1], 'base64') : null
  if (!dados || dados.length < 100 || dados[0] !== 0xff || dados[1] !== 0xd8 || dados[2] !== 0xff) throw new RecordError('Não deu para usar esse arquivo. Escolha PNG, JPG ou WebP.')
  if (dados.length > MAX_BANNER) throw new RecordError('A imagem ficou grande demais. Escolha outra.', 413)
  return txAs(id, async (c) => {
    await run(c, 'INSERT INTO perfil_cartoes (player_id) VALUES ($1) ON CONFLICT DO NOTHING', [id])
    const [r] = await run<{ dados: unknown; banner_em: Date | null; role: string }>(c, 'SELECT k.dados, k.banner_em, p.role FROM perfil_cartoes k JOIN players p ON p.id = k.player_id WHERE k.player_id = $1 FOR UPDATE OF k', [id])
    if (!(await bannerDe(id, r.role, !!r.banner_em, c)).aberto) throw new RecordError(`O banner abre com ${BANNER_VITORIAS} vitórias em Deadly Vote.`, 403)
    const [b] = await run<{ id: string }>(c, 'INSERT INTO perfil_banners (player_id, dados) VALUES ($1, $2) ON CONFLICT (player_id) DO UPDATE SET dados = EXCLUDED.dados, id = gen_random_uuid(), em = now() RETURNING id', [id, dados])
    const cartao = { ...lerCartao(r.dados), banner: -2 }
    await grava(c, id, cartao)
    return { cartao, bannerFoto: urlBanner(b.id) }
  })
}

export async function bannerFoto(id: unknown): Promise<Buffer | null> {
  if (typeof id !== 'string' || !UUID_RE.test(id)) return null
  return (await run<{ dados: Buffer }>(pool, 'SELECT dados FROM perfil_banners WHERE id = $1', [id]))[0]?.dados ?? null
}

const IMAGEM_RE = /^data:image\/(?:png|webp);base64,([A-Za-z0-9+/]+={0,2})$/
/** O PNG da Bio (dono, 02/01/2027). `null` tira. Aparece na hora para todos; a Mesa pode tirar. */
export async function enviarImagemBio(id: string, dataUrl: unknown) {
  if (dataUrl === null) {
    await txAs(id, (c) => run(c, 'DELETE FROM perfil_imagens WHERE player_id = $1', [id]))
    return { bioFoto: null }
  }
  const m = typeof dataUrl === 'string' && dataUrl.length < MAX_BANNER * 1.4 ? IMAGEM_RE.exec(dataUrl) : null
  const dados = m ? Buffer.from(m[1], 'base64') : null
  const png = dados?.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  const webp = dados?.toString('latin1', 0, 4) === 'RIFF' && dados.toString('latin1', 8, 12) === 'WEBP'
  if (!dados || dados.length < 60 || !(png || webp)) throw new RecordError('Não deu para usar esse arquivo. Escolha PNG, JPG ou WebP.')
  if (dados.length > MAX_BANNER) throw new RecordError('A imagem ficou grande demais. Escolha outra.', 413)
  return txAs(id, async (c) => {
    const [b] = await run<{ id: string }>(c, 'INSERT INTO perfil_imagens (player_id, dados) VALUES ($1, $2) ON CONFLICT (player_id) DO UPDATE SET dados = EXCLUDED.dados, id = gen_random_uuid(), em = now() RETURNING id', [id, dados])
    return { bioFoto: urlBio(b.id) }
  })
}

export async function imagemBio(id: unknown): Promise<Buffer | null> {
  if (typeof id !== 'string' || !UUID_RE.test(id)) return null
  return (await run<{ dados: Buffer }>(pool, 'SELECT dados FROM perfil_imagens WHERE id = $1', [id]))[0]?.dados ?? null
}

/* ---------- a Mesa ---------- */
const daMesaAlta = async (atorId: string, c: Queryable = pool) => {
  const ator = await requireActor(atorId, c)
  if (!seesAllSystems(ator.cargo)) throw new RecordError('Só o Owner e os Anfitriões mexem no mini perfil de alguém.', 403)
  return ator
}

/** O mini perfil de alguém, na ficha do jogador. Sem a migração: null. */
export async function cartaoNaMesa(atorId: string, pid: string): Promise<CartaoNaMesa | null> {
  const ator = await requireActor(atorId)
  try {
    const [r] = await run<{ role: string; foto_em: Date | null; dados: unknown; banner_em: Date | null; por_id: string | null; por: string | null; por_role: string | null; banner_id: string | null }>(
      pool,
      `SELECT p.role, CASE WHEN p.avatar IS NOT NULL THEN coalesce(p.avatar_updated_at, p.created_at) END AS foto_em, c.dados, c.banner_em, a.id AS por_id, a.name AS por, a.role AS por_role, b.id AS banner_id
         FROM players p LEFT JOIN perfil_cartoes c ON c.player_id = p.id LEFT JOIN players a ON a.id = c.banner_por LEFT JOIN perfil_banners b ON b.player_id = p.id WHERE p.id = $1`,
      [pid],
    )
    if (!r) return null
    const { aberto, vitorias, precisa, concedido: porItem } = await bannerDe(pid, r.role, !!r.banner_em)
    const { recado, sobre, pronomes, musica } = lerCartao(r.dados)
    return { aberto, vitorias, precisa, concedido: r.banner_em ? { por: autorVisivel(ator, r.por_id, r.por, r.por_role).nome, em: r.banner_em.getTime() } : porItem ? { por: null, em: 0 } : null, foto: r.foto_em ? `/api/arcade?view=avatar&pid=${pid}&v=${r.foto_em.getTime()}` : null, imagem: urlBanner(r.banner_id), bioFoto: (await bioDe(pid)) ?? null, recado, sobre, pronomes, musica, podeMexer: seesAllSystems(ator.cargo) }
  } catch (e) {
    if (['42P01', '42703'].includes((e as { code?: string })?.code ?? '')) return null
    throw e
  }
}

export async function concederBanner(atorId: string, pid: unknown, on: boolean) {
  await daMesaAlta(atorId)
  if (typeof pid !== 'string' || !UUID_RE.test(pid)) throw new RecordError('Jogador inválido.')
  await txAs(atorId, async (c) => {
    if (!(await run(c, 'SELECT 1 FROM players WHERE id = $1', [pid])).length) throw new RecordError('Jogador não encontrado.', 404)
    await run(
      c,
      `INSERT INTO perfil_cartoes (player_id, banner_por, banner_em) VALUES ($1, $2, $3)
       ON CONFLICT (player_id) DO UPDATE SET banner_por = EXCLUDED.banner_por, banner_em = EXCLUDED.banner_em`,
      [pid, on ? atorId : null, on ? new Date() : null],
    )
    const tem = on ? 0 : await itemBalance(pid, ITEM_BANNER, c)
    if (tem > 0) await consumeItem({ playerId: pid, item: ITEM_BANNER, quantidade: tem, motivo: 'banner_recolhido', atorId }, c)
    await run(c, 'INSERT INTO admin_log (actor_id, action, target_id, data) VALUES ($1, $2, $3, $4)', [atorId, on ? 'perfil.banner.concedido' : 'perfil.banner.recolhido', pid, '{}'])
  })
}

/** O que a Mesa pode tirar do perfil de alguém; 'imagem' é a do banner, 'bioFoto' a da Bio. */
const RETIRA = ['foto', 'imagem', 'bioFoto', 'recado', 'pronomes', 'sobre', 'musica'] as const
/** Tira do ar só o que foi escolhido (dono, 28/12). 'textos', das versões abertas de antes, vale pelos três textos. */
export async function limparCartao(atorId: string, pid: unknown, oQue: unknown) {
  await daMesaAlta(atorId)
  const pedido = oQue === 'textos' ? ['recado', 'pronomes', 'sobre'] : Array.isArray(oQue) ? oQue : [oQue], sai = RETIRA.filter((k) => pedido.includes(k))
  if (typeof pid !== 'string' || !UUID_RE.test(pid) || !sai.length || pedido.some((k) => !RETIRA.includes(k as (typeof RETIRA)[number]))) throw new RecordError('Escolha o que retirar.')
  await txAs(atorId, async (c) => {
    if (!(await run(c, 'SELECT 1 FROM players WHERE id = $1', [pid])).length) throw new RecordError('Jogador não encontrado.', 404)
    if (sai.includes('foto')) await run(c, 'UPDATE players SET avatar = NULL, avatar_updated_at = now() WHERE id = $1 AND avatar IS NOT NULL', [pid])
    if (sai.includes('imagem')) await run(c, 'DELETE FROM perfil_banners WHERE player_id = $1', [pid])
    if (sai.includes('bioFoto')) await run(c, 'DELETE FROM perfil_imagens WHERE player_id = $1', [pid])
    const [r] = await run<{ dados: unknown }>(c, 'SELECT dados FROM perfil_cartoes WHERE player_id = $1 FOR UPDATE', [pid]), textos: Record<string, string> = {}
    if (r) {
      const novo = lerCartao(r.dados)
      if (sai.includes('imagem') && novo.banner === -2) novo.banner = -1
      for (const k of ['recado', 'pronomes', 'sobre', 'musica'] as const) if (sai.includes(k)) [textos[k], novo[k]] = [novo[k], '']
      await grava(c, pid, novo)
    }
    await run(c, 'INSERT INTO admin_log (actor_id, action, target_id, data) VALUES ($1, $2, $3, $4)', [atorId, 'perfil.retirado', pid, JSON.stringify({ sai, ...textos })])
  })
}
