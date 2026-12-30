import { CARDS, getCard } from './cards'
import type { PartnerPersonality, TradePartner } from './types'

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]

const LINES: Record<PartnerPersonality, { opening: string[]; ask: string[]; pressure: string[]; generic: string[]; accept: string[]; leave: string[] }> = {
  cordial: {
    opening: ['Oi. Primeira troca? A minha também, mais ou menos.', 'Boa noite. Vamos tentar fazer isso de forma justa?'],
    ask: ['Sem revelar demais: é uma carta de {type}.', 'Posso dizer que é do tipo {type}. O resto, só no final.'],
    pressure: ['Se você aceitar, eu aceito também. Prometo.', 'Sem pressa. Mas o meu pulso não espera muito.'],
    generic: ['Entendo.', 'Faz sentido.', 'Justo.', 'Também estou com medo, se serve de consolo.'],
    accept: ['Aceitei. Boa sorte para nós dois.'],
    leave: ['Desculpa. Mudei de ideia.'],
  },
  mentiroso: {
    opening: ['Você deu sorte. Minha carta é das boas.', 'Ah, finalmente alguém. Tenho algo que você vai amar.'],
    ask: ['É de {fake}. Confia.', 'Uma carta de {fake}. Das raras dentro da raridade, sabe?'],
    pressure: ['Aceita logo, antes que eu desista.', 'Já me ofereceram mais. Decide.'],
    generic: ['Claro, claro.', 'Hahaha. Você é engraçad{o|a}.', 'Eu juro.', 'Todo mundo diz isso.'],
    accept: ['Pronto, aceitei. Sua vez.'],
    leave: ['Hm. Pensando bem, não.'],
  },
  nervoso: {
    opening: ['O-oi. Isso é seguro? Alguém disse que isso é seguro.', 'Eu só preciso de horas. Por favor, seja honest{o|a}.'],
    ask: ['Eu… não sei se posso dizer. Talvez {type}?', 'É… acho que é de {type}. Não lembro direito.'],
    pressure: ['Por favor, aceita. Meu pulso está piscando.', 'Eu não aguento mais esperar.'],
    generic: ['Tá bom… tá bom.', 'Você acha mesmo?', 'Desculpa.', 'Eu ouvi um barulho no corredor.'],
    accept: ['Aceitei! Não me faça me arrepender.'],
    leave: ['Não, não, não. Não consigo. Desculpa.'],
  },
  frio: {
    opening: ['Fale pouco.', 'Não vim conversar.'],
    ask: ['Irrelevante.', 'Você vai saber quando aceitar.'],
    pressure: ['Aceite ou saia.', 'Tempo é vida. Não gaste o meu.'],
    generic: ['Hm.', 'Não.', 'Continue.', '…'],
    accept: ['Aceito.'],
    leave: ['Perda de tempo.'],
  },
}

export function makePartner(): TradePartner {
  const personality = pick<PartnerPersonality>(['cordial', 'mentiroso', 'nervoso', 'frio'])
  return { handle: `Negociante #${String(Math.floor(Math.random() * 9000) + 1000)}`, personality }
}

/** O que cada um sente quando você fala assim com ele. Vai de −1 a 1; a primeira vez pesa inteira, a segunda metade, depois nada. */
type Tom = 'gentil' | 'pergunta' | 'pressa' | 'duvida' | 'grosso'
const PESO: Record<PartnerPersonality, Record<Tom, number>> = {
  cordial: { gentil: 0.16, pergunta: 0.08, pressa: -0.14, duvida: 0.04, grosso: -0.4 },
  mentiroso: { gentil: 0.08, pergunta: -0.1, pressa: -0.06, duvida: 0.16, grosso: -0.18 },
  nervoso: { gentil: 0.24, pergunta: 0.04, pressa: -0.22, duvida: -0.16, grosso: -0.45 },
  frio: { gentil: -0.08, pergunta: -0.08, pressa: 0.24, duvida: -0.18, grosso: -0.12 },
}
const COMECA: Record<PartnerPersonality, number> = { cordial: 0.66, mentiroso: 0.6, nervoso: 0.45, frio: 0.55 }

export function tomDe(message: string): Tom | null {
  const t = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (/\b(idiota|burr[oa]|lix[oa]|otari[oa]|imbecil|merda|droga|cala|trouxa|ladr[ao]o?|mentiros[oa]|golpista|odeio)\b/.test(t)) return 'grosso'
  if (/(calma|sem pressa|por favor|obrigad|desculp|just[oa]|honest|prometo|confia|tranquil|com cuidado|boa sorte|bom dia|boa tarde|boa noite|\boi\b|\bola\b|entendo)/.test(t)) return 'gentil'
  if (/(nao sei|talvez|sera|medo|duvida|hum|hmm|pensar)/.test(t)) return 'duvida'
  if (/(aceit|fecha|agora|logo|rapido|anda|decide|bora|vamos)/.test(t)) return 'pressa'
  if (/(\?|qual|carta|tipo|raridade|mostra|revela|quem)/.test(t)) return 'pergunta'
  return null
}

export type Humor = { vontade: number; ouviu: Tom[] }
export const humorInicial = (p: TradePartner): Humor => ({ vontade: COMECA[p.personality] + (Math.random() - 0.5) * 0.2, ouviu: [] })

/** A sua mensagem muda a vontade dele de aceitar. */
export function escuta(p: TradePartner, h: Humor, message: string): Humor {
  const tom = tomDe(message)
  if (!tom) return h
  const vezes = h.ouviu.filter((x) => x === tom).length
  // grosseria pesa sempre
  const peso = tom === 'grosso' || !vezes ? 1 : vezes === 1 ? 0.5 : 0
  return { vontade: Math.min(0.97, Math.max(0.03, h.vontade + PESO[p.personality][tom] * peso)), ouviu: [...h.ouviu, tom] }
}

/** Na hora de decidir: quanto mais convencido, mais provável que aceite. */
export const aceita = (h: Humor) => Math.random() < h.vontade
/** Como ele está, para quem joga ler a conversa. */
export const humorDito = (h: Humor) => (h.vontade >= 0.75 ? 'Quase convencido' : h.vontade <= 0.4 ? 'Desconfiado' : 'Indeciso')

function fill(line: string, partnerCardId: string) {
  const real = getCard(partnerCardId).type
  const fake = pick(CARDS.map((c) => c.type).filter((t) => t !== real))
  return line.replace('{type}', real).replace('{fake}', fake)
}

export function partnerLine(
  partner: TradePartner,
  partnerCardId: string,
  kind: 'opening' | 'accept' | 'leave',
): string {
  return fill(pick(LINES[partner.personality][kind]), partnerCardId)
}

export function partnerReply(partner: TradePartner, partnerCardId: string, message: string): string {
  const text = message.toLowerCase()
  const pool = LINES[partner.personality]
  if (/(qual|carta|o que|tipo|raridade|mostra|revela)/.test(text)) return fill(pick(pool.ask), partnerCardId)
  if (/(aceit|troca|fecha|confia|agora|logo)/.test(text)) return fill(pick(pool.pressure), partnerCardId)
  return fill(pick(pool.generic), partnerCardId)
}
