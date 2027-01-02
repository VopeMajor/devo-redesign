import { CARGOS, type CargoPublico } from './cargos'
import type { Brasao } from './corporacoes'

/**
 * O mini perfil (dono, 28/12/2026): sem raridade e sem trava, tudo de graça. Só o banner precisa ser aberto:
 * 5 vitórias em Deadly Vote (eram 10; mudou em 29/12), ou quando o Owner ou um Anfitrião concede.
 * A arte e os nomes das peças ficam em public/v3/perfil; aqui só o que o servidor confere.
 */
export const BANNER_VITORIAS = 5

/** Quantas peças há de cada tipo (o número da peça é a posição dela nas listas de public/v3/perfil/pecas.js: só se acrescenta no fim). */
export const PECAS_PERFIL = { molduras: 88, bordas: 48, nome: 18, emblemas: 26, baloes: 89 } as const
export type PecaPerfil = keyof typeof PECAS_PERFIL
/** Banners prontos; -1 = sem banner, -2 = a imagem que a pessoa enviou. */
export const BANNERS_PERFIL = 8

export const TEXTOS_PERFIL = { recado: 80, pronomes: 24, sobre: 300 } as const
export const MOSTRA_PERFIL = ['corp', 'arcano', 'jogo', 'desde'] as const

export type CartaoPerfil = {
  pecas: Record<PecaPerfil, number>
  banner: number
  /** Por banner: tingir com a cor da pessoa e a altura da imagem (0 a 100). */
  tinge: Record<string, boolean>
  pos: Record<string, number>
  cor: [string, string]
  recado: string
  pronomes: string
  sobre: string
  /** A faixa do Spotify que toca para quem abre o perfil ('' = sem música). */
  musica: string
  /** As cartas que a pessoa pôs em destaque, embaixo no cartão: ids, na ordem dela. */
  destaques: string[]
  ver: Record<(typeof MOSTRA_PERFIL)[number], boolean>
  /** O cargo que o Owner escolheu mostrar. Nunca sai para outra pessoa: o que vale em público é PerfilPublico.cargo. */
  cargo?: CargoPublico
}

export const CARTAO_PADRAO: CartaoPerfil = {
  pecas: { molduras: -1, bordas: -1, nome: -1, emblemas: -1, baloes: -1 },
  banner: -1,
  tinge: {},
  pos: {},
  cor: ['#7d1519', '#2c0608'],
  recado: '',
  pronomes: '',
  sobre: '',
  musica: '',
  destaques: [],
  // o Arcano começa escondido: quem quiser mostra
  ver: { corp: true, arcano: false, jogo: true, desde: true },
}

const inteiro = (v: unknown, min: number, max: number, padrao: number) => (typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : padrao)
const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
/** Sem caracteres de controle, sem os que invertem ou escondem texto e sem meio emoji (o banco recusa a metade solta). */
const limpo = (v: unknown, max: number, linhas = 1) => {
  if (typeof v !== 'string') return ''
  const t = v.replace(/\r\n?/g, '\n').replace(/\p{Cs}/gu, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '')
  const l = t.split('\n').map((x) => x.trimEnd())
  return [...(linhas === 1 ? l.join(' ') : [...l.slice(0, linhas - 1), l.slice(linhas - 1).join(' ')].join('\n')).replace(/^\n+|\s+$/g, '')].slice(0, max).join('')
}

/** Nível de conta que libera a música do perfil (dono, 01/01/2027). O sistema de XP ainda não existe: ver `musicaAberta` no servidor. */
export const MUSICA_NIVEL = 10
/** A faixa dentro de um link do Spotify, ou o próprio código dela. Álbum, playlist e link encurtado não servem: null. */
export function faixaDe(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const m = /^(?:https:\/\/open\.spotify\.com\/(?:intl-[a-z-]{2,6}\/)?(?:embed\/)?track\/|spotify:track:)?([0-9A-Za-z]{22})(?:[?#].*)?$/.exec(v.trim())
  return m ? m[1] : null
}

/** Quantas cartas cabem em destaque no cartão. */
export const MAX_DESTAQUES = 3

/** Lê o que veio do banco ou do aparelho e devolve um cartão sempre válido. */
export function lerCartao(v: unknown): CartaoPerfil {
  const d = obj(v), p = obj(d.pecas), t = obj(d.tinge), o = obj(d.pos), ver = obj(d.ver), cor = Array.isArray(d.cor) ? d.cor : []
  const chaves = ['-2', ...Array.from({ length: BANNERS_PERFIL }, (_, i) => String(i))]
  const hex = (c: unknown, padrao: string) => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : padrao)
  return {
    pecas: Object.fromEntries(Object.entries(PECAS_PERFIL).map(([k, n]) => [k, inteiro(p[k], 0, n - 1, -1)])) as CartaoPerfil['pecas'],
    banner: inteiro(d.banner, -2, BANNERS_PERFIL - 1, -1),
    tinge: Object.fromEntries(chaves.filter((k) => typeof t[k] === 'boolean').map((k) => [k, t[k] as boolean])),
    pos: Object.fromEntries(chaves.filter((k) => inteiro(o[k], 0, 100, -1) >= 0).map((k) => [k, o[k] as number])),
    cor: [hex(cor[0], CARTAO_PADRAO.cor[0]), hex(cor[1], CARTAO_PADRAO.cor[1])],
    recado: limpo(d.recado, TEXTOS_PERFIL.recado),
    pronomes: limpo(d.pronomes, TEXTOS_PERFIL.pronomes),
    sobre: limpo(d.sobre, TEXTOS_PERFIL.sobre, 10),
    musica: faixaDe(d.musica) ?? '',
    destaques: [...new Set((Array.isArray(d.destaques) ? d.destaques : []).filter((x): x is string => typeof x === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(x)))].slice(0, MAX_DESTAQUES),
    ver: Object.fromEntries(MOSTRA_PERFIL.map((k) => [k, typeof ver[k] === 'boolean' ? ver[k] : CARTAO_PADRAO.ver[k]])) as CartaoPerfil['ver'],
    ...((CARGOS as unknown[]).includes(d.cargo) ? { cargo: d.cargo as CargoPublico } : {}),
  }
}

export type PerfilPublico = {
  id: string
  /** Só o nome do personagem: o da conta não sai daqui (pedido do dono, 28/12/2026). */
  nome: string
  cargo: CargoPublico
  foto: string | null
  cartao: CartaoPerfil
  bannerFoto: string | null
  /** A imagem que a pessoa pôs na Bio. */
  bioFoto: string | null
  corp: { nome: string; brasao: Brasao; necro: boolean } | null
  arcano: { numero: string; nome: string; chave: string } | null
  desde: number | null
  eu: boolean
}
export type MeuPerfil = PerfilPublico & {
  /** O banner está aberto? `vitorias` de `precisa`; `concedido` pela equipe. */
  banner: { aberto: boolean; vitorias: number; precisa: number; concedido: boolean }
  /** Só o Owner escolhe que cargo mostrar. */
  escolheCargo: boolean
  /** A conta já pode pôr uma música no perfil? */
  musicaAberta: boolean
  /** A imagem da Bio já pode ser enviada? (falso até o banco ter a tabela) */
  bioAberta: boolean
}
/** O que aparece ao lado do nome numa conversa. */
export type VisualPerfil = { id: string; pecas: CartaoPerfil['pecas']; foto: string | null }
export type CartaoNaMesa = { aberto: boolean; vitorias: number; precisa: number; concedido: { por: string | null; em: number } | null; foto: string | null; imagem: string | null; bioFoto: string | null; recado: string; sobre: string; pronomes: string; musica: string; podeMexer: boolean }
