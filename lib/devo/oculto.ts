/**
 * O Caminho Oculto (Rup, Guia 2; aprovado pelo dono em 31/12/2026): a passagem na beira da nave da Catedral, a criatura e o
 * Berço Ritualístico. Quem é alcançado acorda na própria cama com menos Tempo. Os cinco rituais do livro ainda não funcionam.
 */

/** Quantas horas se perdem (sorteadas pelo servidor, em minutos inteiros). */
export const OCULTO_PERDE_H = [20, 26] as const
/** Ninguém acorda com menos que isto: quem tinha menos horas fica com uma. */
export const OCULTO_SOBRA_MIN = 60
/** Por quantos dias as pegadas e a cama ficam sujas (a marca no espelho não sai). */
export const OCULTO_SANGUE_DIAS = 3

export type OcultoEstado = {
  /** já viu o Erick acender a vela (a cena da primeira travessia) */
  visto: boolean
  /** já chegou vivo ao Berço */
  berco: boolean
  /** já abriu o livro */
  livro: boolean
}

/** O que ficou na Casa depois da última vez. */
export type Sangue = { fresco: boolean; mao: boolean }
