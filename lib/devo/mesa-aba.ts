/** Quem abre a Mesa da equipe por fora (o v3) pode pedir que ela já chegue numa seção. Vale por alguns segundos. */
let pedido = { secao: '', em: 0 }
export const pedeSecaoMesa = (secao: string) => {
  pedido = { secao, em: Date.now() }
}
export const querSecaoMesa = () => (Date.now() - pedido.em < 15000 ? pedido.secao : '')
/** O mesmo para o Record: o mini perfil do v3 leva ao Diário e aos Convites, que continuam lá. */
let aba = { nome: '', em: 0 }
export const pedeAbaRecord = (nome: string) => {
  aba = { nome, em: Date.now() }
}
export const querAbaRecord = () => (Date.now() - aba.em < 15000 ? aba.nome : '')
