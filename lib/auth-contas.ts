import type { BetterAuthPlugin } from 'better-auth'
import { APIError, createAuthEndpoint, createAuthMiddleware, sessionMiddleware } from 'better-auth/api'
import { expireCookie, setSessionCookie } from 'better-auth/cookies'
import { pool } from './db'
import { CARGO_LABEL, normalizeCargo, seesAllSystems } from './devo/cargos'

/**
 * Trocar de conta sem digitar a senha de novo (dono, 27/12: "owner e anfitrião tem a opção trocar de conta nas
 * configurações"). Não é entrar na conta dos outros: só aparecem as contas em que a pessoa já entrou, com senha, neste
 * aparelho. As sessões delas ficam num cookie assinado que a página não lê; o navegador só recebe nome e cargo.
 * Vale quando a conta de agora, ou uma das guardadas no aparelho, é de Owner ou Anfitrião (para dar para voltar).
 */
const MAX = 5

type Ctx = Parameters<typeof setSessionCookie>[0]
type Sessao = { session: { token: string; expiresAt: Date }; user: { id: string } }
type Conta = { sessao: Sessao; id: string; nome: string; cargo: ReturnType<typeof normalizeCargo>; fora: boolean }

const nomeDo = (ctx: Ctx) => `${ctx.context.authCookies.sessionToken.name}_contas`

/** Os números de sessão guardados no aparelho (assinados: ninguém põe um que não seja dele). */
async function guardados(ctx: Ctx) {
  const v = await ctx.getSignedCookie(nomeDo(ctx), ctx.context.secret)
  return typeof v === 'string' ? v.split('.').filter(Boolean).slice(0, MAX) : []
}

/** As contas do aparelho com sessão valendo, a de agora primeiro, uma por pessoa. */
async function contas(ctx: Ctx, atual: Sessao): Promise<Conta[]> {
  const tokens = (await guardados(ctx)).filter((t) => t !== atual.session.token)
  const lidas = tokens.length ? ((await ctx.context.internalAdapter.findSessions(tokens, { onlyActiveSessions: true })) as Sessao[]) : []
  // na ordem em que foram guardadas
  const outras = tokens.flatMap((t) => lidas.find((s) => s?.session.token === t) ?? [])
  const todas: Sessao[] = []
  for (const s of [atual, ...outras]) if (new Date(s.session.expiresAt) > new Date() && !todas.some((x) => x.user.id === s.user.id)) todas.push(s)
  const { rows } = await pool.query<{ id: string; user_id: string; name: string; role: string }>('SELECT id, user_id, name, role FROM players WHERE user_id = ANY($1::text[])', [todas.map((s) => s.user.id)])
  const suspensas = await pool
    .query<{ player_id: string }>("SELECT player_id FROM conta_medidas WHERE player_id = ANY($1::uuid[]) AND tipo <> 'adv' AND encerrada_em IS NULL AND (ate IS NULL OR ate > (now() AT TIME ZONE 'America/Sao_Paulo')::date)", [rows.map((r) => r.id)])
    .then((r) => new Set(r.rows.map((x) => x.player_id)))
    .catch(() => new Set<string>())
  return todas.flatMap((sessao) => {
    const p = rows.find((r) => r.user_id === sessao.user.id)
    return p ? [{ sessao, id: p.id, nome: p.name, cargo: normalizeCargo(p.role), fora: suspensas.has(p.id) }] : []
  })
}

/** As contas do aparelho, ou 403 quando nenhuma é da equipe. */
async function permitidas(ctx: Ctx, atual: Sessao) {
  const cs = await contas(ctx, atual)
  if (!cs.some((c) => seesAllSystems(c.cargo))) throw new APIError('FORBIDDEN', { message: 'A troca de conta é só para Owner e Anfitrião.' })
  return cs
}
const guarda = (ctx: Ctx, cs: Conta[]) => ctx.setSignedCookie(nomeDo(ctx), cs.map((c) => c.sessao.session.token).join('.'), ctx.context.secret, ctx.context.authCookies.sessionToken.attributes)
const vista = (cs: Conta[], atual: string) => cs.map((c) => ({ id: c.id, nome: c.nome, cargo: c.cargo, cargoNome: CARGO_LABEL[c.cargo], atual: c.id === atual, fora: c.fora }))
const alvoDe = (ctx: Ctx, cs: Conta[]) => {
  const alvo = cs.find((c) => c.id === (ctx.body as { id?: unknown } | undefined)?.id)
  if (!alvo) throw new APIError('NOT_FOUND', { message: 'Essa conta não está mais guardada neste aparelho. Entre nela com a senha.' })
  return alvo
}
const sessaoDe = (ctx: Ctx) => ctx.context.session as unknown as Sessao

export const contasDoAparelho = () =>
  ({
    id: 'devo-contas',
    endpoints: {
      listaContas: createAuthEndpoint('/contas/lista', { method: 'GET', use: [sessionMiddleware], requireHeaders: true }, async (ctx) => {
        const cs = await permitidas(ctx, sessaoDe(ctx))
        return ctx.json({ contas: vista(cs, cs[0].id), max: MAX })
      }),
      /** Guarda a conta de agora no aparelho. `nova`: a pessoa vai entrar com mais uma, então precisa haver lugar. */
      guardaConta: createAuthEndpoint('/contas/guardar', { method: 'POST', use: [sessionMiddleware], requireHeaders: true }, async (ctx) => {
        const cs = await permitidas(ctx, sessaoDe(ctx))
        if ((ctx.body as { nova?: unknown } | undefined)?.nova && cs.length >= MAX) throw new APIError('CONFLICT', { message: `Este aparelho já guarda ${MAX} contas. Tire uma para entrar com outra.` })
        await guarda(ctx, cs)
        return ctx.json({ contas: vista(cs, cs[0].id), max: MAX })
      }),
      trocaConta: createAuthEndpoint('/contas/trocar', { method: 'POST', use: [sessionMiddleware], requireHeaders: true }, async (ctx) => {
        const cs = await permitidas(ctx, sessaoDe(ctx))
        const alvo = alvoDe(ctx, cs)
        if (alvo.fora) throw new APIError('FORBIDDEN', { message: 'Essa conta está suspensa.' })
        await guarda(ctx, cs)
        await setSessionCookie(ctx, alvo.sessao as unknown as Parameters<typeof setSessionCookie>[1])
        return ctx.json({ nome: alvo.nome })
      }),
      /** Esquece uma conta neste aparelho: a sessão dela acaba e, para voltar, só com a senha. */
      tiraConta: createAuthEndpoint('/contas/tirar', { method: 'POST', use: [sessionMiddleware], requireHeaders: true }, async (ctx) => {
        const cs = await permitidas(ctx, sessaoDe(ctx))
        const alvo = alvoDe(ctx, cs)
        if (alvo === cs[0]) throw new APIError('BAD_REQUEST', { message: 'Esta é a conta em uso.' })
        await ctx.context.internalAdapter.deleteSession(alvo.sessao.session.token)
        const ficam = cs.filter((c) => c !== alvo)
        await guarda(ctx, ficam)
        return ctx.json({ contas: vista(ficam, cs[0].id), max: MAX })
      }),
    },
    hooks: {
      after: [
        {
          // "Sair" vale para o aparelho inteiro: as contas guardadas saem junto
          matcher: (c) => c.path === '/sign-out',
          handler: createAuthMiddleware(async (ctx) => {
            const tokens = await guardados(ctx as unknown as Ctx)
            if (!tokens.length) return
            await ctx.context.internalAdapter.deleteSessions(tokens)
            expireCookie(ctx as unknown as Ctx, { name: nomeDo(ctx as unknown as Ctx), attributes: ctx.context.authCookies.sessionToken.attributes })
          }),
        },
      ],
    },
  }) satisfies BetterAuthPlugin
