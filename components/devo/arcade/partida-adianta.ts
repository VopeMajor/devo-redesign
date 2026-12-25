import { V3_PARTIDAS } from '@/lib/devo/v3-quadro'

/** As folhas com que cada partida abre, com a mesma escolha que a página dela faz (public/v3/partida/<jogo>-palco.js, ou o `carrega` de blefe.js). */
const FOLHAS: Record<string, () => string[]> = {
  'ink-run': () => {
    const leve = matchMedia('(max-width:760px),(max-height:500px)').matches ? '-m' : ''
    const onda = innerWidth / innerHeight > 0.9 ? 'onda-pc' : 'onda'
    return [
      ...['gente', 'coisas', onda, 'chao-estudio', 'parede-estudio', 'teto-estudio'].map((n) => `/v3/img-jogos/fu3-${n}${leve}.webp?v=${process.env.V3_VERSAO ?? '1'}`),
      // o papel da abertura e o painel, no endereço que a página usa
      ...['fu3-onda-abre', 'fu3-ta-pula', 'fu3-em-olha', 'fu-b-sair', 'fu-b-faixa', 'fu-b-tinta', 'fu-b-tatu', 'fu-b-ema', 'fu-b-quadro', 'fu-b-truque', 'fu-e-olhos', 'xi-ajustes', 'xi-chat', 'bq-h-mancha', 'bq-h-placa2'].map((n) => `/v3/img-jogos/${n}.webp`),
    ]
  },
  // valendo o oponente é sempre a raposa; o Javali só joga no treino, que não espera em fila
  bluff: () =>
    [
      matchMedia('(orientation:portrait) and (max-width:900px)').matches ? 'bf-mesa-m' : 'bf-mesa',
      ...['calma', 'pisca', 'pensa', 'joga', 'ri', 'pega', 'cheia', 'orgulho'].map((p) => `bf-ra-${p}`),
      ...['tambor', 'bala', 'bala2', 'placa', 'monte', 'lampada', 'cone', 'poca', 'corrente', 'vela', 'fumaca', 'tinta', 'estouro', 'verso', 'papel-v', 'papel-d', 'aro', 'fumo', 'capsula', 'fig-j', 'fig-q', 'fig-k'].map((n) => `bf-${n}`),
      ...['bq-h-placa', 'bq-h-placa2', 'bq-h-mancha', 'bq-h-janela', 'bq-h-sair', 'bq-h-aro', 'xz-t-papel', 'xi-ampulheta', 'xi-ajustes', 'xi-chat'],
    ].map((n) => `/v3/img-jogos/${n}.webp`),
  // o tabuleiro e os exércitos que este aparelho escolheu nos Ajustes da partida
  chess: () => {
    let a: { tab?: string; ex?: string } = {}
    try {
      a = JSON.parse(localStorage.getItem('devo-xadrez') ?? '{}') ?? {}
    } catch {}
    const leve = matchMedia('(max-width:760px),(max-height:500px)').matches ? '-m' : ''
    const ex = (['glass', 'matte'].includes(a.ex ?? '') ? `-${a.ex}` : '') + leve
    const tab = ['classic', 'void'].includes(a.tab ?? '') ? a.tab : 'devo'
    const sala = matchMedia('(max-height:500px) and (min-width:560px)').matches ? 'sala-d' : matchMedia('(max-width:760px)').matches ? 'sala-m' : 'sala'
    return [
      ...[`w${ex}`, `b${ex}`, `tab-${tab}`, `testa-${tab}`, 'fx', sala, 'papel', 'kraft', 'rubro', 'tinta', 'anel', 't-papel', 't-kraft', 't-placa', 't-botao', 't-rubro', 't-tinta', 't-campo'].map((n) => `xz-${n}`),
      ...['x', 'olho', 'cima', 'lances', 'chat', 'ajustes', 'ampulheta', 'bandeira', 'seta'].map((n) => `xi-${n}`),
      ...['fogo', 'choque', 'caveira', 'palmas'].map((n) => `xr-${n}`),
    ].map((n) => `/v3/img-jogos/${n}.webp`)
  },
  'hot-bomb': () => {
    const leve = matchMedia('(max-width:760px),(max-height:500px)').matches ? '-m' : ''
    return [
      ...['gente', 'coisas', 'tampo', 'cena1', 'fundo1'].map((n) => n + leve),
      ...['lado', 'cortina', 'gente-m', 'base', 'base-inv', 'bola', 'pulo', 'pulo2', 'h-co', 'h-ur', 'h-bomba', 'h-bomba5', 'h-bomba4', 'h-luz0', 'h-luz2', 'h-nivel', 'h-sair', 'h-placa', 'h-placa2', 'h-mancha', 'h-janela', 'h-aro', 'h-traco', 'espia-co', 'espia-ur'],
    ]
      .map((n) => `/v3/img-jogos/bq-${n}.webp`)
      .concat(['xi-ajustes', 'xi-chat', 'xi-ampulheta'].map((n) => `/v3/img-jogos/${n}.webp`))
  },
}

const feito = new Set<string>()

/**
 * Baixa a partida enquanto o jogador espera na fila: valendo, o relógio corre no servidor desde que o par se forma,
 * e quem baixasse tudo só então perderia o começo. É só adiantamento: se falhar, a página baixa sozinha.
 */
export function adiantaPartida(jogo: string) {
  const p = Object.hasOwn(V3_PARTIDAS, jogo) ? V3_PARTIDAS[jogo] : null
  if (!p || feito.has(jogo)) return
  feito.add(jogo)
  const falhou = () => feito.delete(jogo)
  for (const u of [...p.css, ...p.js]) fetch(u).then((r) => r.blob()).catch(falhou)
  for (const u of FOLHAS[jogo]?.() ?? []) {
    const i = new Image()
    i.onerror = falhou
    i.src = u
  }
}
