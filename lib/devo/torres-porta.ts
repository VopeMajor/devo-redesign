/** O mapa das Torres do v3 abre a torre em pixel direto por dentro. Vale por alguns segundos; sair da torre volta ao mapa do Sistema. */
let pedido: { torre: string; em: number } | null = null
/** `torre` = id da torre, ou 'galo' para rever a apresentação do Galo na Torre do Imperador. */
export const pedeTorre = (torre: string) => {
  pedido = { torre, em: Date.now() }
}
export const portaDaTorre = () => (pedido && Date.now() - pedido.em < 15000 ? pedido.torre || null : null)
/** Evento de janela: saiu da torre que o v3 abriu. */
export const SAIU_DA_TORRE = 'devo-torre-saiu'
