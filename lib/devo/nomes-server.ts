import 'server-only'
import { pool } from '@/lib/db'
import { normalizeCargo, seesAllSystems } from './cargos'

/**
 * O nome da conta não é público: só Anfitrião e Owner o veem, e na Mesa (dono, 29/12/2026).
 * Para todos os outros, e em toda tela do jogo, vale o nome do personagem.
 */
export const SEM_NOME = 'Sem nome'
/** Em SQL, para a tabela players com este apelido. */
export const personagemSql = (t = 'p') => `coalesce(nullif(btrim(coalesce(${t}.character_name, '')), ''), '${SEM_NOME}')`

const VALE_MS = 60_000
const guardados = new Map<string, { n: string | null; ate: number }>()

/** Conta → personagem. Quem não é conta de ninguém (Javali, "Mesa alta") fica fora do mapa. */
async function personagens(contas: string[]): Promise<Map<string, string>> {
  const agora = Date.now()
  const faltam = contas.filter((c) => (guardados.get(c)?.ate ?? 0) < agora)
  if (faltam.length) {
    const { rows } = await pool.query<{ conta: string; n: string }>(`SELECT p.name AS conta, ${personagemSql()} AS n FROM players p WHERE p.name = ANY($1::text[])`, [faltam])
    const achou = new Map(rows.map((r) => [r.conta, r.n]))
    if (guardados.size > 5000) guardados.clear()
    for (const c of faltam) guardados.set(c, { n: achou.get(c) ?? null, ate: agora + VALE_MS })
  }
  const out = new Map<string, string>()
  for (const c of contas) {
    const n = guardados.get(c)?.n
    if (n) out.set(c, n)
  }
  return out
}

/** Num confronto os dois podem ter personagens de mesmo nome: o segundo leva "II", para a aposta saber em quem é. */
const doPar = (a: string, b: string, m: Map<string, string>): [string, string] => {
  const x = m.get(a) ?? a
  const y = m.get(b) ?? b
  return [x, x === y && a !== b ? `${y} II` : y]
}

const SALA = new Set(['name', 'author', 'winner', 'pick', 'opponent', 'opponentName'])
const MESA = new Set(['name', 'nome', 'creator', 'destinatario', 'propostoPorNome', 'autorizadoPorNome', 'aprovadoPorNome', 'por', 'actor'])

type Obj = Record<string, unknown>
function junta(v: unknown, chaves: Set<string>, em: Set<string>) {
  if (Array.isArray(v)) for (const x of v) junta(x, chaves, em)
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v as Obj)) typeof x === 'string' ? chaves.has(k) && x && em.add(x) : junta(x, chaves, em)
}
function troca(v: unknown, chaves: Set<string>, m: Map<string, string>): unknown {
  if (Array.isArray(v)) return v.map((x) => troca(x, chaves, m))
  if (!v || typeof v !== 'object') return v
  const o = v as Obj
  const s = o.sides as { name?: unknown }[] | undefined
  if (Array.isArray(s) && s.length === 2 && typeof s[0]?.name === 'string' && typeof s[1]?.name === 'string') {
    const [x, y] = doPar(s[0].name, s[1].name, m)
    m = new Map(m).set(s[0].name, x).set(s[1].name, y)
  }
  return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, typeof x === 'string' ? (chaves.has(k) ? (m.get(x) ?? x) : x) : troca(x, chaves, m)]))
}
async function traduz<T>(dado: T, chaves: Set<string>): Promise<T> {
  const vistos = new Set<string>()
  junta(dado, chaves, vistos)
  return vistos.size ? (troca(dado, chaves, await personagens([...vistos])) as T) : dado
}

/** Sala de Jogos: por dentro as tabelas usam a conta (é única); daqui para fora só sai o personagem. */
export const nomesDaSala = <T>(dado: T) => traduz(dado, SALA)

/** A aposta chega com o nome que a tela mostrou; volta à conta gravada no confronto. */
export async function contaDaAposta(duelId: string, escolha: string): Promise<string> {
  if (!/^[0-9a-f-]{36}$/i.test(duelId)) return escolha
  const { rows } = await pool.query<{ a: string; b: string }>('SELECT a_name AS a, b_name AS b FROM arcade_duels WHERE id = $1', [duelId])
  if (!rows[0]) return escolha
  const { a, b } = rows[0]
  const [x, y] = doPar(a, b, await personagens([a, b]))
  return escolha === x ? a : escolha === y ? b : escolha
}

/** O que a Mesa manda ao Dealer: sem os nomes de conta. Anfitrião e Owner recebem tudo como está. */
export async function nomesDaMesa<T>(quem: string, dado: T): Promise<T> {
  const { rows } = await pool.query<{ role: string }>('SELECT role FROM players WHERE id = $1', [quem])
  if (seesAllSystems(normalizeCargo(rows[0]?.role))) return dado
  return traduz(dado, MESA)
}
