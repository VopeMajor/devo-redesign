import type { UnlockFlag } from '@/lib/devo/progresso'
import { EmblemArcanos, EmblemCalendario, EmblemCasa, EmblemCorporacoes, EmblemMascaras, EmblemPoco, EmblemTorres, EmblemVirtudes, type EmblemComponent } from '../kit/emblems'

/**
 * A lista dos sistemas (ids, nomes, travas e emblemas), SEM as telas: quem só precisa saber quais existem (o v3, a
 * narrativa, as travas) importa daqui e não carrega as telas antigas. As telas ficam em `sistemas.tsx`.
 */
export type SistemaId = 'calendario' | 'salao' | 'poco' | 'torres' | 'corporacoes' | 'virtudes' | 'arcanos' | 'casa'

export type SistemaDef = {
  id: SistemaId
  nome: string
  curto: string
  subtitulo: string
  /** Flag da Fundação que libera; `null` = ainda sem sistema (sempre "em breve"). */
  flag: UnlockFlag | null
  /** Motivo mostrado no ícone trancado. */
  trava: string
  emblem: EmblemComponent
  /** Janela no desktop (padrão 860×620). */
  janela?: { w: number; h: number }
  /**
   * Liberado para todos desde o início (`desbloqueio.livres` no servidor): sem cerimônia de desbloqueio e fora da
   * contagem de "sistemas novos explorados" da visita do Galo.
   */
  inicial?: boolean
}

const TUTORIAL = 'Vença o Deadly Vote tutorial'

export const SISTEMAS: SistemaDef[] = [
  { id: 'calendario', nome: 'Calendário', curto: 'Calendário', subtitulo: 'Eventos e check-in diário', flag: 'calendario', trava: 'Em breve', emblem: EmblemCalendario, janela: { w: 460, h: 820 }, inicial: true },
  { id: 'salao', nome: 'Salão das Máscaras', curto: 'Máscaras', subtitulo: 'Leilões, mercado e anúncios', flag: 'salao_mascaras', trava: TUTORIAL, emblem: EmblemMascaras, janela: { w: 480, h: 840 } },
  { id: 'poco', nome: 'Poço dos Milagres', curto: 'Poço', subtitulo: 'Moedas, manivela e balde', flag: 'poco', trava: TUTORIAL, emblem: EmblemPoco, janela: { w: 460, h: 820 } },
  { id: 'torres', nome: 'Torres de Ruptura', curto: 'Torres', subtitulo: 'Andares, essências e chaves', flag: 'torres', trava: 'As Torres de Ruptura ainda estão trancadas.', emblem: EmblemTorres, janela: { w: 480, h: 820 } },
  { id: 'corporacoes', nome: 'Corporações', curto: 'Corpo­rações', subtitulo: 'Companhia de Despertados', flag: 'corporacoes', trava: 'Aguarde a Companhia', emblem: EmblemCorporacoes },
  { id: 'virtudes', nome: 'Virtudes', curto: 'Virtudes', subtitulo: 'Pontos de potencial', flag: 'virtudes', trava: 'Em breve', emblem: EmblemVirtudes, janela: { w: 460, h: 820 } },
  // Arcanos: tela própria (dono, 17/10), mesma regra das Virtudes (a flag e o payload /api/virtudes são os mesmos).
  { id: 'arcanos', nome: 'Arcanos', curto: 'Arcanos', subtitulo: 'Os vinte e dois', flag: 'virtudes', trava: 'Em breve', emblem: EmblemArcanos, janela: { w: 460, h: 820 } },
  // Casa (dono, 22/10): Confecção de Cartas e Pacotes. Abre com o tutorial (mesma flag da visita do Galo à casa).
  { id: 'casa', nome: 'Casa', curto: 'Casa', subtitulo: 'Confecção de Cartas e Pacotes', flag: 'galo_casa', trava: TUTORIAL, emblem: EmblemCasa, janela: { w: 480, h: 840 } },
]

export const SISTEMA_IDS = SISTEMAS.map((s) => s.id) as SistemaId[]
export const isSistema = (id: string): id is SistemaId => (SISTEMA_IDS as string[]).includes(id)
export const getSistema = (id: SistemaId) => SISTEMAS.find((s) => s.id === id)!
