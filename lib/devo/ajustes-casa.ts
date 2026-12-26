/**
 * Ajustes da Casa inteira (Mesa da equipe, só o Owner): cada chave de `devo_config` com nome, limites e campos de gente.
 * Arquivo PURO. Os limites são os mesmos que os leitores do jogo aplicam (casa, Poço, Salão, Corporações, Virtudes…): o que
 * a Mesa aceita é exatamente o que o jogo usa. Quem lê e grava é `casa-inteira-server.ts`.
 *
 * Um ajuste pode ser um pedaço de uma chave (`confeccao.regras` vira quatro) ou juntar duas chaves (a visita do Galo).
 */
import { lerRegras } from './confeccao'
import { gravaValores, KARMA_MAX, lerValores } from './conflito'
import { RARIDADE_PADRAO } from './cosmeticos'
import { FLAGS_LIVRES_PADRAO, ITEM_RARITY_LABEL, type ItemRarity, isUnlockFlag, UNLOCK_FLAGS, UNLOCK_LABEL } from './progresso'

export type Campo =
  | { t: 'num' | 'min'; n: string; v: number; min: number; max: number; un?: string; dec?: number }
  | { t: 'sim'; n: string; v: boolean }
  | { t: 'op'; n: string; v: string; l: [string, string][] }
  | { t: 'tx'; n: string; v: string; max: number; um?: number }
  | { t: 'par'; n: string; v: (number | string)[]; min: number; max: number; dec?: number; ord?: number; cor?: number }

type Vals = Record<string, unknown>
export type AjusteDef = {
  k: string
  area: 'confeccao' | 'poco' | 'calendario' | 'virtudes' | 'salao' | 'corporacoes' | 'historias' | 'entrada' | 'cosmeticos' | 'conflito'
  chaves: string[]
  n: string
  nota: string
  cab?: string[]
  /** Os números da linha são minutos: a tela mostra também em horas. */
  min?: boolean
  /** Na segunda coluna vale porcentagem (até 100). */
  pct?: boolean
  /** Ao menos um precisa ser maior que zero. */
  soma?: boolean
  /** Lista de artigos: o primeiro campo é o título, os outros entram e saem. */
  lista?: boolean
  ler: (v: Vals) => Campo[]
  /** Valor novo de cada chave, a partir do que está lá agora e dos campos já conferidos. */
  grava: (v: Vals, x: unknown[]) => Vals
}

const obj = (v: unknown): Vals => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Vals) : {})
const inteiro = (v: unknown, d: number, min: number, max: number) => {
  const n = v === null || v === undefined || v === '' ? Number.NaN : Math.floor(Number(v))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d
}
const real = (v: unknown, d: number, min: number, max: number) => {
  const n = v === null || v === undefined || v === '' ? Number.NaN : Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d
}
/** Arredonda sem deixar rabo de ponto flutuante (0,1 + 0,2). */
const casas = (n: number, c: number) => Number(n.toFixed(c))

const num = (n: string, v: number, min: number, max: number, x: { un?: string; dec?: number } = {}): Campo => ({ t: 'num', n, v, min, max, ...x })
const minu = (n: string, v: number, min: number, max: number): Campo => ({ t: 'min', n, v, min, max })
const sim = (n: string, v: boolean): Campo => ({ t: 'sim', n, v })
const op = (n: string, v: string, l: [string, string][]): Campo => ({ t: 'op', n, v, l })
const par = (n: string, v: (number | string)[], max: number, x: { min?: number; dec?: number; ord?: number; cor?: number } = {}): Campo => ({ t: 'par', n, v, max, min: 0, ...x })

const MES = 30 * 24 * 60
const VIRTUDES: [string, string][] = [['paus', 'Paus'], ['copas', 'Copas'], ['ouros', 'Ouros'], ['espadas', 'Espadas'], ['tacas', 'Taças'], ['escudos', 'Escudos']]
const MOEDAS: [string, string][] = [['dracma_comum', 'Dracma Comum'], ['dracma_incomum', 'Dracma Incomum'], ['dracma_rara', 'Dracma Rara']]
const RARIDADES_CARTA: [string, string][] = [['comum', 'Comum'], ['incomum', 'Incomum'], ['rara', 'Rara'], ['ultra_rara', 'Ultra Rara'], ['lendaria', 'Lendária']]
const RARIDADES_ITEM = Object.entries(ITEM_RARITY_LABEL) as [ItemRarity, string][]
const JOGOS: [string, string, string][] = [['chess', 'Living Chess', 'ouros'], ['ink-run', 'Fuga da Tinta', 'ouros'], ['hot-bomb', 'Bomba Quente', 'espadas'], ['bluff', 'Blefe', 'escudos']]
const MANIVELA = { max_acertos: 5, reducao: 0.08, janelas: [0.26, 0.2, 0.155, 0.12, 0.09], periodos: [1900, 1650, 1450, 1280, 1140], lento: 1.6, rodada: 9000 }
const PESOS_RARIDADE: Record<ItemRarity, number> = { comum: 50, incomum: 30, raro: 14, epico: 5, lendario: 1, arcano: 0 }

const PROVISORIO = /^\[PROVISÓRIO\]\s*/
const semMarca = (v: unknown) => String(v ?? '').replace(PROVISORIO, '')
export const romano = (n: number) => ([[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as [number, string][]).reduce((o, [v, r]) => { while (n >= v) { o += r; n -= v } return o }, '')
const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))

const fonteDoJogo = (v: unknown, jogo: string, virtude: string) => {
  const j = obj(obj(v).jogos)
  const f = obj(j[jogo] ?? (jogo === 'ink-run' ? j['memory-rush'] : undefined))
  return { virtude: VIRTUDES.some(([k]) => k === f.virtude) ? String(f.virtude) : virtude, vitoria: inteiro(f.vitoria, 3, 0, 999), empate: inteiro(f.empate, 2, 0, 999), derrota: inteiro(f.derrota, 1, 0, 999) }
}
const comJogos = (v: unknown, muda: (f: ReturnType<typeof fonteDoJogo>, i: number) => object) => ({
  ...obj(v),
  jogos: { ...obj(obj(v).jogos), ...Object.fromEntries(JOGOS.map(([k, , d], i) => { const f = fonteDoJogo(v, k, d); return [k, { ...f, ...muda(f, i) }] })) },
})

const CONTRATOS: [string, string, number, number][] = [['avulso', 'Avulso', 20, 15], ['patrono', 'Patrono', 10, 10], ['mecenas', 'Mecenas', 5, 5]]
const PERFIL: [string, string][] = [['registro_desde', 'Data de registro'], ['deadly_votes', 'Deadly Votes'], ['cartas', 'Cartas'], ['aparencia', 'Aparência']]

export const AJUSTES: AjusteDef[] = [
  /* ---------------------------------------------------------------- Confecção */
  {
    k: 'confeccao.raridade', area: 'confeccao', chaves: ['confeccao.regras'], n: 'Tempo e espera', nota: 'O Tempo sai do pulso na hora. A espera é até a carta ficar pronta.', cab: ['Fabricar', 'Tempo (min)', 'Espera (min)'], min: true,
    ler: (v) => { const r = lerRegras(v['confeccao.regras']).raridade; return ([['incomum', 'Incomum'], ['rara', 'Rara'], ['ultra_rara', 'Ultra Rara'], ['lendaria', 'Lendária']] as const).map(([k, n]) => par(n, [r[k].minutos, r[k].espera], MES)) },
    grava: (v, x) => ({ 'confeccao.regras': { ...lerRegras(v['confeccao.regras']), raridade: Object.fromEntries(['incomum', 'rara', 'ultra_rara', 'lendaria'].map((k, i) => [k, { minutos: (x[i] as number[])[0], espera: (x[i] as number[])[1] }])) } }),
  },
  {
    k: 'confeccao.experimento', area: 'confeccao', chaves: ['confeccao.regras'], n: 'Combinação e reserva', nota: 'A reserva é o Tempo que o pulso precisa manter depois de pagar.',
    ler: (v) => { const r = lerRegras(v['confeccao.regras']); return [minu('Tempo sem receita', r.experimento.minutos, 0, MES), minu('Espera sem receita', r.experimento.espera, 0, MES), minu('Reserva do pulso', r.reserva, 0, 1440)] },
    grava: (v, x) => ({ 'confeccao.regras': { ...lerRegras(v['confeccao.regras']), experimento: { minutos: x[0], espera: x[1] }, reserva: x[2] } }),
  },
  {
    k: 'confeccao.espacos', area: 'confeccao', chaves: ['confeccao.regras'], n: 'Espaços da mesa', nota: 'Quantas fabricações cabem ao mesmo tempo em cada nível.',
    ler: (v) => lerRegras(v['confeccao.regras']).espacos.map((e, i) => num(`Nível ${i + 1}`, e, 1, 6)),
    grava: (v, x) => ({ 'confeccao.regras': { ...lerRegras(v['confeccao.regras']), espacos: x } }),
  },
  {
    k: 'confeccao.aprimorar', area: 'confeccao', chaves: ['confeccao.regras'], n: 'Aprimorar a mesa', nota: 'Tempo cobrado uma vez para subir a mesa de nível.',
    ler: (v) => lerRegras(v['confeccao.regras']).aprimorar.map((m, i) => minu(`Até o nível ${i + 2}`, m, 0, MES)),
    grava: (v, x) => ({ 'confeccao.regras': { ...lerRegras(v['confeccao.regras']), aprimorar: x } }),
  },
  /* ---------------------------------------------------------------- Poço */
  {
    k: 'poco.giro_gratis_diario', area: 'poco', chaves: ['poco.giro_gratis_diario'], n: 'Giro grátis do dia', nota: 'Todo jogador ganha estes giros uma vez por dia.',
    ler: (v) => { const o = obj(v['poco.giro_gratis_diario']); return [op('Dracma', MOEDAS.some(([k]) => k === o.categoria) ? String(o.categoria) : 'dracma_comum', MOEDAS), num('Giros por dia', inteiro(o.quantidade, 1, 0, 20), 0, 20)] },
    grava: (v, x) => ({ 'poco.giro_gratis_diario': { ...obj(v['poco.giro_gratis_diario']), categoria: x[0], quantidade: x[1] } }),
  },
  {
    k: 'poco.manivela.geral', area: 'poco', chaves: ['poco.manivela'], n: 'Manivela', nota: 'Cada acerto encolhe só a parte sem valor do sorteio.',
    ler: (v) => {
      const o = obj(v['poco.manivela'])
      return [
        num('Acertos possíveis', inteiro(o.max_acertos, MANIVELA.max_acertos, 1, 5), 1, 5),
        num('Cada acerto tira do lixo', casas(real(o.reducao_lixo_por_acerto, MANIVELA.reducao, 0, 0.2) * 100, 1), 0.1, 20, { un: '%', dec: 1 }),
        num('Modo lento', casas(real(o.fator_lento, MANIVELA.lento, 1, 4), 1), 1, 4, { un: 'vezes', dec: 1 }),
        num('Duração da rodada', casas(real(o.rodada_max_ms, MANIVELA.rodada, 3000, 60000) / 1000, 1), 3, 60, { un: 's', dec: 1 }),
      ]
    },
    grava: (v, x) => ({ 'poco.manivela': { ...obj(v['poco.manivela']), max_acertos: x[0], reducao_lixo_por_acerto: casas(Number(x[1]) / 100, 4), fator_lento: x[2], rodada_max_ms: Math.round(Number(x[3]) * 1000) } }),
  },
  {
    k: 'poco.manivela.ritmo', area: 'poco', chaves: ['poco.manivela'], n: 'Ritmo da manivela', nota: 'A área de acerto encolhe e o ponteiro acelera a cada acerto.', cab: ['Tentativa', 'Área (%)', 'Volta (s)'],
    ler: (v) => {
      const o = obj(v['poco.manivela'])
      const j = Array.isArray(o.janelas) ? o.janelas : []
      const p = Array.isArray(o.periodos_ms) ? o.periodos_ms : []
      return MANIVELA.janelas.map((d, i) => par(`${i + 1}º acerto`, [casas(real(j[i], d, 0.001, 0.8) * 100, 2), casas(real(p[i], MANIVELA.periodos[i], 400, 60000) / 1000, 2)], 80, { dec: 2, min: 0.4 }))
    },
    grava: (v, x) => ({ 'poco.manivela': { ...obj(v['poco.manivela']), janelas: x.map((l) => casas((l as number[])[0] / 100, 4)), periodos_ms: x.map((l) => Math.round((l as number[])[1] * 1000)) } }),
  },
  {
    k: 'poco.quantidades', area: 'poco', chaves: ['poco.quantidades'], n: 'Quanto vem no balde', nota: 'Antes do bônus do balde de cada jogador.', cab: ['Achado', 'Mínimo', 'Máximo'],
    ler: (v) => {
      const o = obj(v['poco.quantidades'])
      const faixa = (k: string, d: [number, number]) => { const f = Array.isArray(o[k]) ? (o[k] as unknown[]) : d; const a = inteiro(f[0], d[0], 1, 99); return [a, Math.max(a, inteiro(f[1], a, 1, 99))] }
      return [par('Fragmentos', faixa('fragmento', [1, 2]), 99, { min: 1, ord: 1 }), par('Essências', faixa('essencia', [1, 3]), 99, { min: 1, ord: 1 })]
    },
    grava: (v, x) => ({ 'poco.quantidades': { ...obj(v['poco.quantidades']), fragmento: x[0], essencia: x[1] } }),
  },
  {
    k: 'poco.raridade_pesos', area: 'poco', chaves: ['poco.raridade_pesos'], n: 'Raridade do item estético', nota: 'Peso de cada raridade quando sai um item estético. Zero nunca sai.', soma: true,
    ler: (v) => { const o = obj(v['poco.raridade_pesos']); return RARIDADES_ITEM.map(([k, n]) => num(n, casas(real(o[k], PESOS_RARIDADE[k], 0, 1e6), 2), 0, 1e6, { dec: 2 })) },
    grava: (v, x) => ({ 'poco.raridade_pesos': { ...obj(v['poco.raridade_pesos']), ...Object.fromEntries(RARIDADES_ITEM.map(([k], i) => [k, x[i]])) } }),
  },
  /* ---------------------------------------------------------------- Virtudes */
  {
    k: 'virtudes.fontes.jogos', area: 'virtudes', chaves: ['virtudes.fontes'], n: 'P.P. por partida', nota: 'O que cada partida da Sala de Jogos rende.', cab: ['Jogo', 'Vitória', 'Empate', 'Derrota'],
    ler: (v) => JOGOS.map(([k, n, d]) => { const f = fonteDoJogo(v['virtudes.fontes'], k, d); return par(n, [f.vitoria, f.empate, f.derrota], 999) }),
    grava: (v, x) => ({ 'virtudes.fontes': comJogos(v['virtudes.fontes'], (_, i) => { const [vitoria, empate, derrota] = x[i] as number[]; return { vitoria, empate, derrota } }) }),
  },
  {
    k: 'virtudes.fontes.virtude', area: 'virtudes', chaves: ['virtudes.fontes'], n: 'Virtude de cada jogo', nota: 'Para onde vão os P.P. da partida.',
    ler: (v) => JOGOS.map(([k, n, d]) => op(n, fonteDoJogo(v['virtudes.fontes'], k, d).virtude, VIRTUDES)),
    grava: (v, x) => ({ 'virtudes.fontes': comJogos(v['virtudes.fontes'], (_, i) => ({ virtude: x[i] })) }),
  },
  {
    k: 'virtudes.fontes.deadly_vote', area: 'virtudes', chaves: ['virtudes.fontes'], n: 'P.P. no Deadly Vote', nota: 'Quem sobrevive recebe os três.',
    ler: (v) => {
      const f = obj(v['virtudes.fontes']).deadly_vote
      const dv = f && typeof f === 'object' ? obj(f) : { participacao: { paus: 2 }, sobreviveu: { tacas: 2, paus: 1 } }
      const p = obj(dv.participacao), s = obj(dv.sobreviveu)
      return [num('Participar, em Paus', inteiro(p.paus, 0, 0, 999), 0, 999), num('Sobreviver, em Taças', inteiro(s.tacas, 0, 0, 999), 0, 999), num('Sobreviver, em Paus', inteiro(s.paus, 0, 0, 999), 0, 999)]
    },
    grava: (v, x) => {
      const o = obj(v['virtudes.fontes']), dv = obj(o.deadly_vote)
      return { 'virtudes.fontes': { ...comJogos(o, () => ({})), deadly_vote: { ...dv, participacao: { ...obj(dv.participacao), paus: x[0] }, sobreviveu: { ...obj(dv.sobreviveu), tacas: x[1], paus: x[2] } } } }
    },
  },
  {
    k: 'virtudes.evolucao', area: 'virtudes', chaves: ['virtudes.evolucao'], n: 'Evolução', nota: 'Os Fragmentos valem quando a equipe sobe o Estágio pela Mesa. O preço de quem evolui sozinho não muda aqui.',
    ler: (v) => { const o = obj(v['virtudes.evolucao']); return [num('Peso do esforço', Math.round(real(o.peso_direcao, 0.35, 0, 1) * 100), 0, 100, { un: '%' }), num('Fragmentos pela Mesa', inteiro(o.fragmentos, 0, 0, 9999), 0, 9999)] },
    grava: (v, x) => ({ 'virtudes.evolucao': { ...obj(v['virtudes.evolucao']), peso_direcao: casas(Number(x[0]) / 100, 2), fragmentos: x[1] } }),
  },
  /* ---------------------------------------------------------------- Salão */
  {
    k: 'salao.bandeja', area: 'salao', chaves: ['salao.bandeja'], n: 'Bandeja e lances', nota: 'Lance e aumento valem para os próximos lotes. O resto vale na hora.',
    ler: (v) => {
      const o = obj(v['salao.bandeja'])
      return [
        op('Raridade mínima', RARIDADES_CARTA.some(([k]) => k === o.raridade_minima) ? String(o.raridade_minima) : 'incomum', RARIDADES_CARTA),
        num('Vagas por edição', inteiro(o.vagas_por_edicao, 12, 1, 200), 1, 200), num('Lotes por jogador', inteiro(o.max_por_jogador, 3, 1, 50), 1, 50),
        minu('Lance mínimo', inteiro(o.lance_minimo, 30, 1, 10000), 1, 10000), minu('Aumento de cada lance', inteiro(o.incremento, 10, 1, 1000), 1, 1000), minu('Reserva do pulso', inteiro(o.reserva_min, 30, 0, 1440), 0, 1440),
      ]
    },
    grava: (v, x) => ({ 'salao.bandeja': { ...obj(v['salao.bandeja']), raridade_minima: x[0], vagas_por_edicao: x[1], max_por_jogador: x[2], lance_minimo: x[3], incremento: x[4], reserva_min: x[5] } }),
  },
  {
    k: 'salao.contratos', area: 'salao', chaves: ['salao.contratos'], n: 'Contratos', nota: 'A divulgação volta para o jogador se o lote for recusado.', cab: ['Contrato', 'Divulgar (min)', 'Comissão (%)'], pct: true,
    ler: (v) => { const o = obj(v['salao.contratos']); return CONTRATOS.map(([k, n, d, c]) => { const x = obj(o[k]); return par(String(x.nome || n).replace(/^Contrato (d[eoa] )?/, ''), [inteiro(x.divulgacao, d, 0, 1440), inteiro(x.comissao_pct, c, 0, 100)], 1440) }) },
    grava: (v, x) => { const o = obj(v['salao.contratos']); return { 'salao.contratos': { ...o, ...Object.fromEntries(CONTRATOS.map(([k, n], i) => [k, { nome: `Contrato ${n}`, ordem: i + 1, ...obj(o[k]), divulgacao: (x[i] as number[])[0], comissao_pct: (x[i] as number[])[1] }])) } } },
  },
  {
    k: 'salao.anuncios', area: 'salao', chaves: ['salao.anuncios'], n: 'Mural', nota: 'Propostas não têm custo.',
    ler: (v) => { const o = obj(v['salao.anuncios']); return [minu('Custo da propaganda', inteiro(o.custo_propaganda, 60, 0, 10000), 0, 10000), num('Dias no mural', inteiro(o.duracao_dias, 9, 1, 60), 1, 60)] },
    grava: (v, x) => ({ 'salao.anuncios': { ...obj(v['salao.anuncios']), custo_propaganda: x[0], duracao_dias: x[1] } }),
  },
  /* ---------------------------------------------------------------- Corporações */
  {
    k: 'corporacoes.criacao', area: 'corporacoes', chaves: ['corporacoes.criacao'], n: 'Fundar uma Corporação', nota: 'O que a pessoa paga e precisa ter.',
    ler: (v) => {
      const o = obj(v['corporacoes.criacao']), r = obj(o.requisitos)
      return [
        minu('Custo', inteiro(o.custo_minutos, 360, 0, 4320), 0, 4320), minu('Reserva do pulso', inteiro(o.reserva_minutos, 120, 0, 4320), 0, 4320), num('Máximo de membros', inteiro(o.max_membros, 12, 2, 200), 2, 200),
        num('Deadly Votes sobrevividos', inteiro(r.deadly_votes_sobrevividos, 1, 0, 999), 0, 999), num('Dias de registro', inteiro(r.dias_de_registro, 0, 0, 3650), 0, 3650), num('Cartas no inventário', inteiro(r.cartas_minimas, 3, 0, 999), 0, 999),
        sim('Devolver o Tempo se o pedido for recusado', o.devolver_se_recusada !== false),
      ]
    },
    grava: (v, x) => {
      const o = obj(v['corporacoes.criacao'])
      return { 'corporacoes.criacao': { ...o, custo_minutos: x[0], reserva_minutos: x[1], max_membros: x[2], requisitos: { ...obj(o.requisitos), deadly_votes_sobrevividos: x[3], dias_de_registro: x[4], cartas_minimas: x[5] }, devolver_se_recusada: x[6] } }
    },
  },
  {
    k: 'corporacoes.transferencia', area: 'corporacoes', chaves: ['corporacoes.transferencia'], n: 'Cartas entre membros', nota: 'A conta do dia zera à meia-noite, no horário de Brasília.',
    ler: (v) => [num('Cartas por dia', inteiro(obj(v['corporacoes.transferencia']).por_dia, 5, 0, 100), 0, 100)],
    grava: (v, x) => ({ 'corporacoes.transferencia': { ...obj(v['corporacoes.transferencia']), por_dia: x[0] } }),
  },
  {
    k: 'corporacoes.perfil_visivel', area: 'corporacoes', chaves: ['corporacoes.perfil_visivel'], n: 'Perfil do candidato', nota: 'O que o líder e o vice veem num pedido de entrada. O nome do personagem aparece sempre.',
    ler: (v) => { const l = Array.isArray(v['corporacoes.perfil_visivel']) ? (v['corporacoes.perfil_visivel'] as unknown[]) : ['registro_desde', 'deadly_votes', 'cartas']; return PERFIL.map(([k, n]) => sim(n, l.includes(k))) },
    grava: (_, x) => ({ 'corporacoes.perfil_visivel': ['personagem', ...PERFIL.filter((_p, i) => x[i]).map(([k]) => k)] }),
  },
  {
    k: 'corporacoes.codigo_regras', area: 'corporacoes', chaves: ['corporacoes.codigo_regras'], n: 'Código da Companhia', nota: 'O texto que toda Corporação lê.', lista: true,
    ler: (v) => {
      const o = obj(v['corporacoes.codigo_regras'])
      const art = Array.isArray(o.artigos) ? (o.artigos as unknown[]).filter((a): a is string => typeof a === 'string').slice(0, 30) : []
      return [{ t: 'tx', n: 'Título', v: typeof o.titulo === 'string' ? o.titulo : 'Código da Companhia de Despertados', max: 60, um: 1 }, ...art.map((a, i): Campo => ({ t: 'tx', n: `Artigo ${romano(i + 1)}`, v: semMarca(a).replace(/^[IVXLCDM]+\.\s+/, ''), max: 300 }))]
    },
    grava: (v, x) => ({ 'corporacoes.codigo_regras': { ...obj(v['corporacoes.codigo_regras']), titulo: x[0], artigos: x.slice(1).map((t, i) => `${romano(i + 1)}. ${t}`) } }),
  },
  {
    k: 'corporacoes.jogos_coletivos', area: 'corporacoes', chaves: ['corporacoes.jogos_coletivos'], n: 'Jogos coletivos', nota: 'Aparecem como "em breve".',
    ler: (v) => jogosColetivos(v).flatMap((j): Campo[] => [{ t: 'tx', n: String(j.titulo), v: semMarca(j.descricao), max: 200 }, num('Mínimo de membros', inteiro(j.min_membros, 2, 1, 99), 1, 99)]),
    grava: (v, x) => ({ 'corporacoes.jogos_coletivos': jogosColetivos(v).map((j, i) => ({ ...j, descricao: x[i * 2], min_membros: x[i * 2 + 1] })) }),
  },
  /* ---------------------------------------------------------------- Casa e histórias */
  {
    k: 'narrativa.galo_casa', area: 'historias', chaves: ['narrativa.galo_casa.explorar_min', 'narrativa.galo_casa.tempo_min'], n: 'Visita do Galo', nota: 'A primeira noite na Casa, que abre no fim da carona do Xisto.',
    ler: (v) => [num('Aplicativos abertos antes', inteiro(v['narrativa.galo_casa.explorar_min'], 2, 0, 9), 0, 9), minu('Tempo na resposta "Galo…?"', inteiro(v['narrativa.galo_casa.tempo_min'], 60, 0, 1440), 0, 1440)],
    grava: (_, x) => ({ 'narrativa.galo_casa.explorar_min': x[0], 'narrativa.galo_casa.tempo_min': x[1] }),
  },
  {
    /* no banco a multa é negativa: é Tempo que sai do pulso */
    k: 'narrativa.melissa_corporacoes', area: 'historias', chaves: ['narrativa.melissa_corporacoes.multa_min'], n: 'Multa da Melissa', nota: 'Sai do pulso de quem pergunta pelas Necro-Corporações.',
    ler: (v) => [minu('Multa', Math.abs(inteiro(v['narrativa.melissa_corporacoes.multa_min'], -90, -1440, 1440)), 0, 1440)],
    grava: (_, x) => ({ 'narrativa.melissa_corporacoes.multa_min': x[0] === 0 ? 0 : -Number(x[0]) }),
  },
  /* ---------------------------------------------------------------- Entrada no jogo */
  {
    k: 'convites.cota_inicial', area: 'entrada', chaves: ['convites.cota_inicial'], n: 'Convites de cada jogador', nota: 'Quantos cada conta nova recebe. Não renova.',
    ler: (v) => [num('Convites', inteiro(v['convites.cota_inicial'], 1, 0, 50), 0, 50)],
    grava: (_, x) => ({ 'convites.cota_inicial': x[0] }),
  },
  {
    k: 'desbloqueio.livres', area: 'entrada', chaves: ['desbloqueio.livres'], n: 'Abertos desde o começo', nota: 'Sem marca, o aplicativo só abre depois do tutorial ou da história dele.',
    ler: (v) => { const l = v['desbloqueio.livres'] === undefined ? FLAGS_LIVRES_PADRAO : Array.isArray(v['desbloqueio.livres']) ? (v['desbloqueio.livres'] as unknown[]) : []; return UNLOCK_FLAGS.map((k) => sim(k === 'galo_casa' ? 'Casa (visita do Galo)' : UNLOCK_LABEL[k], l.includes(k))) },
    grava: (v, x) => ({ 'desbloqueio.livres': [...UNLOCK_FLAGS.filter((_k, i) => x[i]), ...(Array.isArray(v['desbloqueio.livres']) ? (v['desbloqueio.livres'] as unknown[]).filter((k) => !isUnlockFlag(k)) : [])] }),
  },
  /* ---------------------------------------------------------------- Conflito */
  {
    k: 'conflito.karma.dv', area: 'conflito', chaves: ['conflito.karma'], n: 'Karma no Deadly Vote', nota: 'Quem sobrevive ganha os dois. Vale para os resultados aplicados daqui em diante.',
    ler: (v) => { const { dv } = lerValores(v['conflito.karma']); return [num('Participar', dv.participar, 0, KARMA_MAX), num('Sobreviver', dv.sobreviver, 0, KARMA_MAX)] },
    grava: (v, x) => ({ 'conflito.karma': gravaValores({ ...lerValores(v['conflito.karma']), dv: { participar: x[0] as number, sobreviver: x[1] as number } }) }),
  },
  {
    k: 'conflito.karma.jogos', area: 'conflito', chaves: ['conflito.karma'], n: 'Karma por partida', nota: 'Só partidas contra outras pessoas. O limite soma todos os jogos do dia.',
    ler: (v) => { const { jogo } = lerValores(v['conflito.karma']); return [num('Vitória', jogo.vitoria, 0, 1000), num('Empate', jogo.empate, 0, 1000), num('Derrota', jogo.derrota, 0, 1000), num('Limite por dia', jogo.limite, 0, KARMA_MAX)] },
    grava: (v, x) => ({ 'conflito.karma': gravaValores({ ...lerValores(v['conflito.karma']), jogo: { vitoria: x[0] as number, empate: x[1] as number, derrota: x[2] as number, limite: x[3] as number } }) }),
  },
  {
    k: 'conflito.karma.missoes', area: 'conflito', chaves: ['conflito.karma'], n: 'Missões da semana', nota: 'Contam de segunda a domingo. Com Karma zero, a missão some da tela.',
    ler: (v) => { const { missoes: m } = lerValores(v['conflito.karma']); return [num('Partidas', m.partidas.alvo, 1, 100), num('Karma pelas partidas', m.partidas.karma, 0, KARMA_MAX), num('Dias de presença', m.presenca.alvo, 1, 7), num('Karma pela presença', m.presenca.karma, 0, KARMA_MAX), num('Deadly Votes', m.voto.alvo, 1, 7), num('Karma pelos votos', m.voto.karma, 0, KARMA_MAX)] },
    grava: (v, x) => { const n = x as number[]; return { 'conflito.karma': gravaValores({ ...lerValores(v['conflito.karma']), missoes: { partidas: { alvo: n[0], karma: n[1] }, presenca: { alvo: n[2], karma: n[3] }, voto: { alvo: n[4], karma: n[5] } } }) } },
  },
  {
    k: 'conflito.karma.campeao', area: 'conflito', chaves: ['conflito.karma'], n: 'Moldura de Campeão', nota: 'Quanto tempo a moldura fica com o lado que chegou primeiro ao último Marco.',
    ler: (v) => [num('Validade', lerValores(v['conflito.karma']).campeaoDias, 1, 366, { un: 'dias' })],
    grava: (v, x) => ({ 'conflito.karma': gravaValores({ ...lerValores(v['conflito.karma']), campeaoDias: x[0] as number }) }),
  },
  /* ---------------------------------------------------------------- Cosméticos */
  {
    k: 'cosmeticos.raridades', area: 'cosmeticos', chaves: ['cosmeticos.raridades'], n: 'Cor das raridades', nota: 'Por enquanto, muda só a coleção de cosméticos do site atual.', cab: ['Raridade', 'Cor', 'Brilho (%)'],
    ler: (v) => { const o = obj(v['cosmeticos.raridades']); return RARIDADES_ITEM.map(([k, n]) => { const c = visual(o, k); return par(n, [c.cor, c.forca], 100, { cor: 1 }) }) },
    grava: (v, x) => {
      const o = obj(v['cosmeticos.raridades'])
      return { 'cosmeticos.raridades': { ...o, ...Object.fromEntries(RARIDADES_ITEM.map(([k, n], i) => { const a = visual(o, k), [cor, forca] = x[i] as [string, number]; const luz = cor === a.cor ? a.luz : rgb(cor); return [k, { label: n, ...obj(o[k]), cor, brilho: `rgba(${luz.join(',')},${casas(forca / 100, 2)})` }] })) } }
    },
  },
]

function jogosColetivos(v: Vals) {
  return (Array.isArray(v['corporacoes.jogos_coletivos']) ? (v['corporacoes.jogos_coletivos'] as Vals[]) : []).filter((j) => j && typeof j.id === 'string' && typeof j.titulo === 'string').slice(0, 12)
}

/** Cor e força do brilho de uma raridade (o brilho é guardado como rgba, às vezes de outra cor que a do nome). */
function visual(o: Vals, k: ItemRarity) {
  const c = obj(o[k]), d = RARIDADE_PADRAO[k]
  const cor = /^#[0-9a-f]{6}$/i.test(String(c.cor)) ? String(c.cor).toLowerCase() : d.cor
  const m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(String(c.brilho ?? d.brilho))
  return { cor, luz: m ? [m[1], m[2], m[3]].map(Number) : rgb(cor), forca: m ? Math.round(Math.min(1, m[4] === undefined ? 1 : Number(m[4])) * 100) : 0 }
}

/** Chaves cortadas em pedaços: o "Provisório" de cada pedaço fica à parte, em `mesa.partes`. */
export const irmaos = (d: AjusteDef) => AJUSTES.filter((a) => a.chaves.some((k) => d.chaves.includes(k)))
export const PARTES = 'mesa.partes'
export const CICLO = 'calendario.checkin.ciclo'

/* ------------------------------------------------------------------ Conferir e contar o que mudou */

const pt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
export const horas = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`)

/** Recusa (com o motivo) o que passa dos limites; devolve os valores prontos para gravar, na ordem dos campos. */
export function confereCampos(d: AjusteDef, campos: Campo[], raw: unknown): { ok: true; v: unknown[] } | { ok: false; erro: string } {
  const nao = (erro: string) => ({ ok: false as const, erro })
  if (!Array.isArray(raw)) return nao('Valores inválidos.')
  if (d.lista ? raw.length < 1 || raw.length > 31 : raw.length !== campos.length) return nao('Este ajuste mudou de formato. Feche e abra de novo.')
  const numero = (x: unknown, c: { n: string; min: number; max: number; dec?: number }, max = c.max) => {
    if (typeof x !== 'number' || !Number.isFinite(x) || x < c.min || x > max || (!c.dec && !Number.isInteger(x))) return null
    return c.dec ? casas(x, c.dec) : x
  }
  const v: unknown[] = []
  for (let i = 0; i < raw.length; i++) {
    const x = raw[i]
    const c: Campo = campos[d.lista ? Math.min(i, 1) : i] ?? { t: 'tx', n: '', v: '', max: 300 }
    if (c.t === 'tx') {
      const n = d.lista && i ? `Artigo ${romano(i)}` : c.n
      const t = typeof x === 'string' ? x.replace(/\s+/g, ' ').trim() : ''
      if (!t) return nao(`Escreva o texto de ${n}.`)
      if (t.length > c.max) return nao(`${n}: use até ${c.max} letras.`)
      v.push(t)
    } else if (c.t === 'sim') v.push(x === true)
    else if (c.t === 'op') {
      if (!c.l.some(([k]) => k === x)) return nao(`${c.n}: opção desconhecida.`)
      v.push(x)
    } else if (c.t === 'par') {
      if (!Array.isArray(x) || x.length !== c.v.length) return nao(`${c.n}: valor inválido.`)
      const l: (number | string)[] = []
      for (let k = 0; k < x.length; k++) {
        if (c.cor && !k) {
          if (!/^#[0-9a-f]{6}$/i.test(String(x[0]))) return nao(`${c.n}: cor inválida.`)
          l.push(String(x[0]).toLowerCase())
          continue
        }
        const max = d.pct && k === 1 ? 100 : c.max
        const n = numero(x[k], c, max)
        if (n === null) return nao(`${c.n}: use de ${pt(c.min)} a ${pt(max)}.`)
        l.push(n)
      }
      if (c.ord && l[0] > l[1]) return nao(`${c.n}: o mínimo não pode passar do máximo.`)
      v.push(l)
    } else {
      const n = numero(x, c)
      if (n === null) return nao(`${c.n}: use de ${pt(c.min)} a ${pt(c.max)}.`)
      v.push(n)
    }
  }
  if (d.soma && !v.some((x) => Number(x) > 0)) return nao('Deixe ao menos uma raridade com peso.')
  return { ok: true, v }
}

const mostra = (d: AjusteDef, c: Campo, v: unknown): string => {
  if (c.t === 'par') return (v as (number | string)[]).map((x, i) => (typeof x === 'string' ? x : d.min ? horas(x) : c.cor && i ? `${pt(x)}%` : pt(x))).join(d.min ? ' e ' : ' · ')
  if (c.t === 'min') return horas(Number(v))
  if (c.t === 'sim') return v ? 'Sim' : 'Não'
  if (c.t === 'op') return c.l.find(([k]) => k === v)?.[1] ?? String(v)
  if (c.t === 'num') return `${pt(Number(v))}${c.un ? (c.un === '%' ? '%' : ` ${c.un}`) : ''}`
  return String(v)
}

/** O que mudou, em frases curtas ("Rara: 1h30 e 3h para 2h e 3h"). Texto longo diz só que mudou. */
export function oQueMudou(d: AjusteDef, campos: Campo[], v: unknown[]): string[] {
  if (d.lista) {
    const antes = campos.map((c) => String(c.v))
    const n = (i: number) => (i ? `Artigo ${romano(i)}` : 'Título')
    return [...v.flatMap((t, i) => (i >= antes.length ? [`${n(i)} incluído`] : t !== antes[i] ? [`${n(i)} mudou`] : [])), ...antes.slice(v.length).map((_, i) => `${n(v.length + i)} retirado`)]
  }
  return campos.flatMap((c, i) => (JSON.stringify(c.v) === JSON.stringify(v[i]) ? [] : [c.t === 'tx' ? `${c.n} mudou` : `${c.n}: ${mostra(d, c, c.v)} para ${mostra(d, c, v[i])}`]))
}
