/** Quem abre a Mesa da equipe por fora (o v3) pode pedir que ela já chegue numa seção. Vale por alguns segundos. */
let pedido = { secao: '', em: 0 }
export const pedeSecaoMesa = (secao: string) => {
  pedido = { secao, em: Date.now() }
}
export const querSecaoMesa = () => (Date.now() - pedido.em < 15000 ? pedido.secao : '')
