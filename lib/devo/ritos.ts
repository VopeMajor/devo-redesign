/**
 * O que as Bênçãos e Maldições do altar fazem (textos do Rup em `catedral.ts`; dono, 30/12: "ajuste isso tb"). Contas puras, sem banco.
 * Repetir a mesma não soma: a segunda começa quando a primeira acaba.
 */
const H = 3_600_000
/** Rituais de antes deste dia ficam como eram: só o registro. */
export const RITOS_DESDE = Date.UTC(2026, 11, 30, 3)

export type Rito = { id: string; resultado: string; em: number }
export type Janela = { ini: number; fim: number }
/** `ate`: acaba nesta hora · `resta`: quantas vezes ainda vale (dias, tentativas ou Deadly Votes, conforme `de`). */
export type EfeitoAtivo = { nome: string; ate?: number; resta?: number; de?: 'dias' | 'tentativas' | 'votos' | 'vitoria' }

export const DURA: Record<string, number> = { 'Bênção do Guerreiro': 24 * H, 'Maldição do Tolo': 24 * H, 'Bênção do Artista': 4 * H }
export const AMIGO_DIAS = 3
export const GOLPISTA_VEZES = 5
export const CHARLATAO_VOTOS = 3

const deNome = (ritos: Rito[], nome: string) => ritos.filter((r) => r.resultado === nome).sort((a, b) => a.em - b.em)

export function janelas(ritos: Rito[], nome: string): Janela[] {
  let fim = 0
  return deNome(ritos, nome).map((r) => {
    const ini = Math.max(r.em, fim)
    fim = ini + DURA[nome]
    return { ini, fim }
  })
}
const dentro = (js: Janela[], t: number) => js.some((j) => t >= j.ini && t < j.fim)

/**
 * O fim do pulso depois de acertar a velocidade da perda entre `de` e `ate` (Guerreiro: metade; Tolo: um quarto a mais).
 * Pulso que zera no caminho para na hora em que zerou.
 */
export function acerta(fim: number, de: number, ate: number, ritos: Rito[]): number {
  const g = janelas(ritos, 'Bênção do Guerreiro')
  const t = janelas(ritos, 'Maldição do Tolo')
  const cortes = [de, ate, ...[...g, ...t].flatMap((j) => [j.ini, j.fim])].filter((x) => x >= de && x <= ate).sort((a, b) => a - b)
  for (let i = 1; i < cortes.length; i++) {
    const [a, b] = [cortes[i - 1], cortes[i]]
    if (b <= a) continue
    if (fim <= a) return fim
    const v = 1 - (dentro(g, a) ? 0.5 : 0) + (dentro(t, a) ? 0.25 : 0)
    const sobra = fim - a - v * (b - a)
    if (sobra <= 0) return Math.round(a + (fim - a) / v)
    fim = Math.round(b + sobra)
  }
  return fim
}

/** Quantas vezes ainda valem, depois de cada ritual dar `vezes` e cada uso gastar uma. */
export function sobram(ritos: Rito[], nome: string, vezes: number, usos: number[]): number {
  const linha = [...deNome(ritos, nome).map((r) => ({ t: r.em, n: vezes })), ...usos.map((t) => ({ t, n: -1 }))].sort((a, b) => a.t - b.t)
  return linha.reduce((s, x) => Math.max(0, s + x.n), 0)
}

/** A chance da oficina agora: Artista +30, Golpista −30, entre 0 e 100. */
export function chanceComRitos(base: number, ritos: Rito[], tentativas: number[], agora: number) {
  const artista = dentro(janelas(ritos, 'Bênção do Artista'), agora)
  const golpista = sobram(ritos, 'Maldição do Golpista', GOLPISTA_VEZES, tentativas) > 0
  return Math.min(100, Math.max(0, base + (artista ? 30 : 0) - (golpista ? 30 : 0)))
}

export type VotoFeito = { em: number; venceu: boolean }
/** Por quanto multiplicar o Tempo ganho num Deadly Vote. `antes`: os outros em que a pessoa esteve, já com resultado. */
export function vezesDoVoto(ritos: Rito[], antes: VotoFeito[], este: VotoFeito) {
  const r = ritos.filter((x) => x.em < este.em)
  const a = antes.filter((x) => x.em < este.em)
  const dobra = este.venceu && sobram(r, 'Bênção do Vidente', 1, a.filter((x) => x.venceu).map((x) => x.em)) > 0
  const corta = sobram(r, 'Maldição do Charlatão', CHARLATAO_VOTOS, a.map((x) => x.em)) > 0
  return (dobra ? 2 : 1) * (corta ? 0.7 : 1)
}

/** Os dias da visita do Amigo (guardados no save, só o servidor mexe): `ini` é o primeiro retorno; `feitos`, os dias em que o NPC já veio. */
export type AmigoDias = Record<string, { ini: string; feitos: string[] }>
const DIA = 86_400_000
const passou = (ini: string, hoje: string) => Math.round((Date.parse(hoje) - Date.parse(ini)) / DIA)
/** O ritual do Amigo que vale hoje (o primeiro que ainda não acabou) e quantos dias restam com o de hoje. */
export function amigoDeHoje(ritos: Rito[], dias: AmigoDias, hoje: string) {
  for (const r of deNome(ritos, 'Bênção do Amigo')) {
    const d = dias[r.id]
    if (!d) return { id: r.id, comecou: false, veioHoje: false, resta: AMIGO_DIAS }
    const p = passou(d.ini, hoje)
    if (p < AMIGO_DIAS) return { id: r.id, comecou: true, veioHoje: d.feitos.includes(hoje), resta: AMIGO_DIAS - p }
  }
  return null
}

export function efeitosAtivos(ritos: Rito[], x: { agora: number; hoje: string; tentativas: number[]; votos: VotoFeito[]; amigo: AmigoDias }): EfeitoAtivo[] {
  const out: EfeitoAtivo[] = []
  for (const nome of Object.keys(DURA)) {
    // as que estão na fila contam juntas: é quando a pessoa fica livre delas
    const fim = janelas(ritos, nome).filter((j) => j.fim > x.agora).at(-1)?.fim
    if (fim) out.push({ nome, ate: fim })
  }
  const a = amigoDeHoje(ritos, x.amigo, x.hoje)
  if (a) out.push({ nome: 'Bênção do Amigo', resta: a.resta, de: 'dias' })
  const conta = (nome: string, vezes: number, usos: number[], de: EfeitoAtivo['de']) => {
    const n = sobram(ritos, nome, vezes, usos)
    if (n) out.push({ nome, resta: n, de })
  }
  conta('Bênção do Vidente', 1, x.votos.filter((v) => v.venceu).map((v) => v.em), 'vitoria')
  conta('Maldição do Golpista', GOLPISTA_VEZES, x.tentativas, 'tentativas')
  conta('Maldição do Charlatão', CHARLATAO_VOTOS, x.votos.map((v) => v.em), 'votos')
  return out
}
