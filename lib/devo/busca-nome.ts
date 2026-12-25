/** Busca por nome igual à da tela: sem acento, sem caixa, e com os símbolos do nome valendo como estão ("joao_1"). */
const DE = 'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ'
const PARA = 'aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn'

/** A coluna, em SQL, do jeito que a busca compara. */
export const nomeSql = (coluna: string) => `lower(translate(${coluna}, '${DE}', '${PARA}'))`

/** O termo digitado, pronto para o LIKE (vazio = sem busca). */
export const termoBusca = (busca: unknown) =>
  (typeof busca === 'string' ? busca.trim().slice(0, 40) : '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\\%_]/g, '\\$&')
