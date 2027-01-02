/**
 * O Retorno à Catedral (Rup, Guia 3): depois da cena do padre no Caminho Oculto, a Catedral fecha por um tempo; quando reabre, chega uma
 * carta, e na calçada a pessoa conhece Cerise do Espectro. No fim, o Berço Ritualístico passa a ser visitado normalmente.
 */

/** Por quanto tempo a Catedral fica fechada. Na versão final são sete dias (168 * 60); na fase de testes, sem espera (dono, 02/01/2027). */
export const RETORNO_FECHADA_MIN = 0
/** Abaixo desta idade (ou sem idade declarada) as falas insinuantes da cena não aparecem. */
export const RETORNO_IDADE = 18

/** '' = nada ainda · 'fechada' = esperando · 'carta' = reabriu, a cena ainda não aconteceu · 'fim' = já aconteceu */
export type RetornoFase = '' | 'fechada' | 'carta' | 'fim'
export type RetornoEstado = {
  fase: RetornoFase
  /** quanto falta para reabrir (só na fase 'fechada') */
  abreMs: number
  /** o aviso de que reabriu já foi mostrado */
  avisado: boolean
  /** a carta já foi aberta */
  leu: boolean
  /** até onde a cena chegou: 1 Cerise se apresentou, 2 Erick interrompeu, 3 ela foi embora */
  marco: number
  /** a pessoa declarou 18 anos ou mais */
  adulto: boolean
}
