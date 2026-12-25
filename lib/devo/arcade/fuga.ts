import '../../../public/v3/telas/fuga-regras.js'
import type { Side } from './games'

/**
 * Fuga da Tinta no servidor. As regras são as mesmas do aparelho (public/v3/telas/fuga-regras.js, arquivo único).
 * Cada aparelho corre só o seu corredor e manda a fita de comandos (`[passo, comando]`, 120 passos por segundo); aqui a corrida
 * é refeita com a mesma semente para valer: é esta conta que diz quem a tinta pegou, quando, e quantos pontos deu.
 * Queda de conexão não para a corrida: quem volta manda o que correu, e quem some por tempo demais corre sem comando nenhum.
 */

type Pair<T> = { a: T; b: T }
type Fita = [number, string][]
type Refeita = { n: number; pega: boolean; L: number; usados: [number, string][]; pontos: number; stats: Record<string, number> }
const X = (globalThis as unknown as { fugaRegras: { refaz: (o: { semente: number; lado: Side; fita: Fita; ate: number }) => Refeita; LMAX: number } }).fugaRegras

export type FugaState = {
  fita: Pair<Fita>
  /** até que passo cada lado já contou o que fez */
  ate: Pair<number>
  /** até que passo o servidor já refez a corrida */
  visto: Pair<number>
  /** passo em que a tinta pegou */
  pega: Pair<number>
  /** truques já reconhecidos de cada lado */
  usados: Pair<number>
  /** truques a caminho de cada lado: o aparelho põe na própria corrida quando recebe */
  chega: Pair<string[]>
  /** o que o outro vê: distância até a tinta, trilha e tropeços */
  vivo: Pair<[number, number, number]>
}

/** Passos por segundo da corrida e quantos passos o 3-2-1 ocupa antes da largada. */
export const FUGA_HZ = 120
const CONTA_PASSOS = 3 * FUGA_HZ
/** Quem já foi pego espera no máximo isto pela notícia do outro. */
const ESPERA_PASSOS = 8 * FUGA_HZ
const FOLGA_PASSOS = FUGA_HZ
const CONFERE_PASSOS = 6 * FUGA_HZ
const FITA_MAX = 6000
const COMANDOS = new Set(['l', 'r', 'p', 'd', 's', 't', 'B', 'C'])
const other = (s: Side): Side => (s === 'a' ? 'b' : 'a')

export function fugaNew(): FugaState {
  return {
    fita: { a: [], b: [] },
    ate: { a: 0, b: 0 },
    visto: { a: 0, b: 0 },
    pega: { a: 0, b: 0 },
    usados: { a: 0, b: 0 },
    chega: { a: [], b: [] },
    vivo: { a: [12, -1, 0], b: [12, 1, 0] },
  }
}

/** Passo em que a corrida está agora, pelo relógio do servidor (`start` = a largada). */
export const fugaPasso = (start: number, now: number) => Math.max(0, CONTA_PASSOS + Math.round(((now - start) * FUGA_HZ) / 1000))

const refaz = (s: FugaState, seed: number, lado: Side, ate: number) => X.refaz({ semente: seed, lado, fita: s.fita[lado], ate })

/** `volta`: o aparelho recarregou no meio da corrida e pede a própria fita para refazer o caminho. */
export type FugaAct = { type: 'fuga'; de: number; n: number; fita: Fita; vivo: [number, number, number]; pega: boolean; volta: boolean }

export function parseFuga(a: Record<string, unknown>): FugaAct {
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
  const fita = (Array.isArray(a.fita) ? a.fita : [])
    .filter((x): x is [number, string] => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 0 && COMANDOS.has(x[1] as string))
    .slice(0, 600)
    .map(([n, c]) => [n, c] as [number, string])
  const v = Array.isArray(a.vivo) ? a.vivo : []
  return {
    type: 'fuga',
    de: Math.max(0, Math.floor(num(a.de))),
    n: Math.max(0, Math.floor(num(a.n))),
    fita,
    vivo: [Math.min(X.LMAX, Math.max(0, num(v[0]))), Math.sign(num(v[1])), Math.max(0, Math.floor(num(v[2])))],
    pega: a.pega === true,
    volta: a.volta === true,
  }
}

/** Recebe um pedaço da corrida de um lado. O que já chegou é ignorado, então pode vir repetido depois de uma resposta perdida. */
export function fugaRecebe(s: FugaState, seed: number, lado: Side, act: FugaAct, start: number, now: number) {
  if (s.pega[lado]) return
  const fita = s.fita[lado]
  const agora = fugaPasso(start, now)
  const n = Math.min(act.n, agora + FOLGA_PASSOS)
  if (act.de > fita.length) return // falta um pedaço no meio: o aparelho manda de novo a partir do que o servidor tem
  for (const [k, c] of act.fita.slice(fita.length - act.de)) {
    // o passado já contado não muda, e ninguém corre à frente do relógio
    if (k < s.ate[lado] || k > n || fita.length >= FITA_MAX) break
    if (fita.length && k < fita[fita.length - 1][0]) break
    fita.push([k, c])
  }
  if (n < s.ate[lado]) return
  s.ate[lado] = n
  s.vivo[lado] = act.vivo
  const usou = act.fita.some(([, c]) => c === 't')
  if (!usou && !act.pega && n - s.visto[lado] < CONFERE_PASSOS) return
  const r = refaz(s, seed, lado, n)
  s.visto[lado] = n
  for (const [, q] of r.usados.slice(s.usados[lado])) s.chega[other(lado)].push(q)
  s.usados[lado] = Math.max(s.usados[lado], r.usados.length)
  if (r.pega) s.pega[lado] = r.n
}

/** Os dois foram pegos: vence quem durou mais (a dois passos de distância, a tinta pegou os dois juntos). */
const porUltimo = (s: FugaState): Side | null => (Math.abs(s.pega.a - s.pega.b) <= 2 ? null : s.pega.a > s.pega.b ? 'a' : 'b')

/** Já dá para dizer quem perdeu? `undefined` = ainda não; `null` = a tinta pegou os dois juntos. */
export function fugaDecide(s: FugaState, seed: number, start: number, now: number): Side | null | undefined {
  const { a, b } = s.pega
  if (a && b) return porUltimo(s)
  if (!a && !b) return undefined
  const caiu: Side = a ? 'a' : 'b'
  const outro = other(caiu)
  if (s.ate[outro] < s.pega[caiu]) {
    if (fugaPasso(start, now) < s.pega[caiu] + ESPERA_PASSOS) return undefined
    const r = refaz(s, seed, outro, s.pega[caiu])
    if (r.pega) {
      s.pega[outro] = r.n
      return porUltimo(s)
    }
  }
  return outro
}

/** Os dois sumiram e a corrida já teria acabado: refaz sem comandos até a tinta pegar. */
export function fugaEncerra(s: FugaState, seed: number): Side | null {
  for (const l of ['a', 'b'] as Side[]) if (!s.pega[l]) s.pega[l] = refaz(s, seed, l, 600 * FUGA_HZ).n
  return porUltimo(s)
}

export function fugaScore(s: FugaState, seed: number, lado: Side) {
  const r = refaz(s, seed, lado, s.pega[lado] || s.ate[lado])
  return { score: r.pontos, stats: { limpos: r.stats.limpos, frascos: r.stats.frascos, truques: r.stats.truques, tropecos: r.stats.tropecos, segundos: Math.max(0, Math.round((r.n - CONTA_PASSOS) / FUGA_HZ)) } }
}

/** O que o aparelho de um lado recebe: nunca a fita do outro. */
export function fugaView(s: FugaState, lado: Side, volta = false) {
  const o = other(lado)
  return { tem: s.fita[lado].length, chega: s.chega[lado], usou: s.usados[o], outro: s.vivo[o], pega: { eu: s.pega[lado], outro: s.pega[o] }, ...(volta ? { fita: s.fita[lado], ate: s.ate[lado] } : {}) }
}
export type FugaView = ReturnType<typeof fugaView>
