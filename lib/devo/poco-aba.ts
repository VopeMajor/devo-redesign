/** Quem abre o Poço por fora (o v3) pode pedir que ele já chegue na cena da neblina ou em "Suas moedas". Vale por alguns segundos. */
export type PocoAba = 'cena' | 'moedas'
let pedido: { aba: PocoAba; em: number } | null = null
export const pedePoco = (aba: PocoAba) => {
  pedido = { aba, em: Date.now() }
}
export const abaDoPoco = () => (pedido && Date.now() - pedido.em < 15000 ? pedido.aba : null)
export const pocoAberto = () => {
  pedido = null
}
