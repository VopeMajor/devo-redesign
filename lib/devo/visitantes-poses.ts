import type { Escolha, Falas } from './visitantes-falas'

/**
 * A expressão do retrato em cada fala dos visitantes. Uma por fala do NPC, na ordem do texto: a abertura e, em cada
 * resposta, as falas dela e o que vem depois. `scripts/dev/visitantes-texto-test.mjs` confere que nenhuma sobra nem falta.
 */
const POSES: Record<string, string> = {
  'galo-01': 'entediado neutro desdem timido irritado riso confiante entediado desdem',
  'galo-02': 'sorriso piscadela malicia surpreso confiante',
  'galo-03': 'sorriso timido confiante surpreso',
  'galo-04': 'entediado desdem irritado riso',
  'galo-05': 'malicia confiante piscadela',
  'galo-06': 'neutro desdem surpreso riso',
  'galo-07': 'sorriso malicia sombrio sombrio surpreso timido irritado confiante irritado sombrio sombrio riso desdem irritado malicia',
  'galo-08': 'sombrio entediado irritado sorriso',
  'galo-09': 'surpreso timido neutro',
  'galo-10': 'sorriso desdem entediado',
  'herdeiro-01': 'desdem entediado desdem entediado desdem desdem surpreso entediado',
  'herdeiro-02': 'malicia trama confiante surpreso neutro desdem surpreso confiante',
  'herdeiro-03': 'entediado entediado neutro entediado desdem neutro entediado surpreso entediado neutro desdem desdem surpreso',
  'herdeiro-04': 'riso desdem desdem desdem desdem entediado riso sorriso malicia riso',
  'herdeiro-05': 'entediado neutro entediado surpreso surpreso desdem',
  'herdeiro-06': 'desdem desdem desdem malicia trama trama confiante sorriso confiante malicia',
  'herdeiro-07': 'desdem desdem entediado entediado trama desdem neutro surpreso desdem',
  'herdeiro-08': 'desdem surpreso surpreso sorriso',
  'herdeiro-09': 'malicia desdem confiante desdem trama',
  'herdeiro-10': 'entediado desdem riso confiante neutro malicia malicia entediado sorriso',
}
/** As falas curtas de cada NPC: presente dentro do gosto, o perfeito, fora do gosto, e quando não há mais conversa nova. */
const CURTAS: Record<string, Record<'normal' | 'perfeito' | 'incompativel' | 'semDialogo', string>> = {
  galo: { normal: 'sorriso', perfeito: 'riso', incompativel: 'desdem', semDialogo: 'entediado' },
  herdeiro: { normal: 'desdem', perfeito: 'surpreso', incompativel: 'entediado', semDialogo: 'entediado' },
}
export const poseCurta = (npc: string, tipo: 'normal' | 'perfeito' | 'incompativel' | 'semDialogo') => CURTAS[npc]?.[tipo]

/** Percorre as falas do NPC de uma possibilidade, na ordem das POSES. */
export function falasDe(f: Falas, id: string): string[] {
  const p = f.possibilidades.find((x) => x.id === id)!
  const out: string[] = p.abre.filter((l) => l.q === 'npc').map((l) => l.t)
  const desce = (l: Escolha[]) => l.forEach((e) => { out.push(...e.r.filter((x) => x.q === 'npc').map((x) => x.t)); if (e.segue) desce(e.segue) })
  desce(p.escolhas)
  return out
}
export const posesDe = (id: string) => (POSES[id] ?? '').split(' ').filter(Boolean)

const mapas = new Map<string, Map<string, string>>()
/** A expressão de uma fala (pelo texto, dentro da possibilidade). */
export function poseDe(f: Falas, id: string, t: string) {
  let m = mapas.get(id)
  if (!m) { const ps = posesDe(id); mapas.set(id, (m = new Map(falasDe(f, id).map((x, i) => [x, ps[i]])))) }
  return m.get(t)
}
