/** Quem abre as Virtudes por fora (o v3) pode pedir que elas já cheguem na aba Mesa. Vale por alguns segundos. */
let pedido = 0
export const pedeMesa = () => {
  pedido = Date.now()
}
export const querMesa = () => Date.now() - pedido < 15000
export const mesaAberta = () => {
  pedido = 0
}
