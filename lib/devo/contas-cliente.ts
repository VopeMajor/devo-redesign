import { authClient } from '@/lib/auth-client'
import { seguraSave } from '@/components/devo/state/devo-store'

/** As contas deste aparelho (lib/auth-contas.ts). A marca só diz que vale a pena perguntar; quem decide é o servidor. */
const MARCA = 'devo-contas'
export type ContaDoAparelho = { id: string; nome: string; cargo: string; cargoNome: string; atual: boolean; fora: boolean }
type Resposta = { ok: true; contas?: ContaDoAparelho[]; max?: number; nome?: string } | { ok: false; erro: string; status?: number }

export const temContas = () => {
  try {
    return localStorage.getItem(MARCA) === '1'
  } catch {
    return false
  }
}
export const marcaContas = (sim: boolean) => {
  try {
    if (sim) localStorage.setItem(MARCA, '1')
    else localStorage.removeItem(MARCA)
  } catch {}
}

async function pede(op: string, corpo?: object): Promise<Resposta> {
  try {
    const r = await fetch(`/api/auth/contas/${op}`, {
      ...(corpo ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) } : { cache: 'no-store' as const }),
      signal: AbortSignal.timeout?.(15000),
    })
    const j = await r.json().catch(() => null)
    if (r.ok && j) {
      if (Array.isArray(j.contas)) marcaContas(j.contas.length > 1)
      return { ok: true, ...j }
    }
    if (r.status === 403 && op === 'lista') marcaContas(false)
    return { ok: false, status: r.status, erro: r.status === 401 ? 'A sua sessão terminou. Entre de novo.' : typeof j?.message === 'string' && j.message ? j.message : 'O servidor não respondeu. Tente de novo.' }
  } catch {
    return { ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' }
  }
}

/** Nada desta conta pode ficar para a próxima: o que a aba lembrava some e a página abre de novo. */
export function abreOutra() {
  try {
    for (const k of ['devo-sis-comecou', 'devo-sis-aviso', 'devo-dk-janelas', 'devo-v3-tela']) sessionStorage.removeItem(k)
  } catch {}
  window.location.assign('/v3')
}

export const listaContas = () => pede('lista')
export const tiraConta = (id: string) => pede('tirar', { id })

/** `salva`: grava o progresso da conta de agora. Depois disso nada mais é salvo até a página abrir de novo na outra. */
type Salva = () => Promise<{ ok: boolean } | null>
const NAO_SALVOU = { ok: false as const, erro: 'O progresso desta conta não foi salvo, então nada mudou. Tente de novo.' }

/** A resposta se perdeu no caminho: só o servidor sabe se a troca aconteceu. */
const contaDeAgora = async () => {
  const l = await pede('lista')
  return l.ok ? l.contas?.find((c) => c.atual) : undefined
}

export async function trocaConta(id: string, salva?: Salva): Promise<Resposta> {
  if (salva && !(await salva())?.ok) return NAO_SALVOU
  seguraSave(true)
  let r = await pede('trocar', { id })
  if (!r.ok && !r.status && (await contaDeAgora())?.id === id) r = { ok: true }
  if (r.ok) marcaContas(true)
  else seguraSave(false)
  return r
}

export async function entraConta(nome: string, senha: string, salva?: Salva): Promise<Resposta> {
  const antes = await pede('guardar', { nova: true })
  if (!antes.ok) return antes
  const volta = antes.contas?.find((c) => c.atual)?.id
  if (salva && !(await salva())?.ok) return NAO_SALVOU
  seguraSave(true)
  const falhou = (erro: string): Resposta => {
    seguraSave(false)
    return { ok: false, erro }
  }
  try {
    const { error } = await authClient.signIn.username({ username: nome.trim().replace(/\s+/g, ' '), password: senha, fetchOptions: { signal: AbortSignal.timeout?.(15000) } })
    if (error && !error.status) throw error
    if (error) return falhou(error.status === 429 ? 'Muitas tentativas. Espere um minuto e tente de novo.' : error.status >= 500 ? 'O servidor não respondeu. Tente de novo.' : 'Nome ou senha incorretos.')
  } catch {
    const agora = await contaDeAgora()
    if (!agora || agora.id === volta) return falhou('Sem resposta do servidor. Confira a conexão.')
  }
  const depois = await pede('guardar', {})
  marcaContas(true)
  // conta suspensa não tem como voltar de lá: fica na de antes
  if (depois.ok && depois.contas?.find((c) => c.atual)?.fora && volta && (await pede('trocar', { id: volta })).ok) return falhou('Essa conta está suspensa.')
  return { ok: true, nome }
}
