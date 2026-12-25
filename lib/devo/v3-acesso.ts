import { normalizeCargo, seesAllSystems } from './cargos'

/**
 * Quem vê o DEVO v3. É o único lugar que decide isso: a página /v3, o quadro, a cena em pixel e a página inicial perguntam aqui.
 * Abrir para todos os jogadores = trocar `false` por `true` (só com o OK do dono). `DEVO_V3_ABERTO=1` liga só no teste local.
 */
const ABERTO = false
export const v3Aberto = () => ABERTO || process.env.DEVO_V3_ABERTO === '1'
export const podeVerV3 = (cargo: unknown) => v3Aberto() || seesAllSystems(normalizeCargo(cargo))

/** Já passou pelo prólogo e pelo tutorial (ou terminou agora: o Sistema dá as boas-vindas). Antes disso, a entrada é a página inicial. */
export const chegouAoSistema = (save: { welcomed: boolean; story?: unknown } | null) => !!save && (save.welcomed || !save.story)
