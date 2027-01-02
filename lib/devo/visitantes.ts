/**
 * Visitantes e Relacionamentos (Rup, 26/12/2026): regras puras. Texto e números LITERAIS de
 * docs/redesign/v3/RUP-VISITANTES-RELACIONAMENTOS.txt; o que o texto deixa em aberto está em REGRAS_PADRAO e é PROVISÓRIO.
 */
export type Traco = 'Divertido' | 'Reservado' | 'Ordeiro' | 'Caótico' | 'Maligno' | 'Bondoso' | 'Religioso' | 'Misterioso' | 'Combatente' | 'Inteligente' | 'Modernista' | 'Ortodoxo'
export type Classe = 'E' | 'D' | 'C' | 'B' | 'A' | 'S'
export type Qualidade = 'basico' | 'regular' | 'premium' | 'perfeito' | 'especial'

/** Multiplicador das Essências e chance por verificação (§9 e §10). A e S: sem multiplicador no texto ainda. */
export const CLASSES: Record<Classe, { vezes: number | null; chance: number }> = {
  E: { vezes: 1, chance: 40 }, D: { vezes: 2, chance: 25 }, C: { vezes: 4, chance: 10 }, B: { vezes: 8, chance: 3 }, A: { vezes: null, chance: 0 }, S: { vezes: null, chance: 0 },
}

export type Npc = { nome: string; classe: Classe; tracos: Traco[]; amizade?: boolean; inimizade?: boolean; namoro?: boolean; oculto?: true; fora?: true }
/** §11. Traços e limites só de quem já tem ficha. O Corvo fica oculto até a história revelar. `fora`: nunca visita a Casa (dono, 02/01/2027). */
export const NPCS: Record<string, Npc> = {
  rato: { nome: 'Rato', classe: 'D', tracos: [] },
  herdeiro: { nome: 'Herdeiro', classe: 'E', tracos: ['Reservado', 'Inteligente'], amizade: true, inimizade: true, namoro: true },
  galo: { nome: 'Galo', classe: 'D', tracos: ['Ordeiro', 'Divertido', 'Combatente'], amizade: true, inimizade: false, namoro: true },
  coruja: { nome: 'Coruja', classe: 'C', tracos: [] },
  javali: { nome: 'Javali', classe: 'D', tracos: [] },
  erick: { nome: 'Erick Zorak', classe: 'E', tracos: [], fora: true },
  melissa: { nome: 'Melissa', classe: 'E', tracos: [] },
  corvo: { nome: 'Corvo', classe: 'B', tracos: [], oculto: true },
  simon: { nome: 'Simon', classe: 'E', tracos: [] },
}

export type NivelId = 'hostil' | 'inimizade' | 'desgosto' | 'indiferente' | 'neutro' | 'interesse' | 'amigavel' | 'melhores'
/** §5 (Classe E). Os negativos não têm número no texto: ver REGRAS_PADRAO.negativos. */
export const NIVEIS: { id: NivelId; nome: string; em: number }[] = [
  { id: 'indiferente', nome: 'Indiferente', em: 0 },
  { id: 'neutro', nome: 'Neutro', em: 25 },
  { id: 'interesse', nome: 'Interesse', em: 50 },
  { id: 'amigavel', nome: 'Amigável', em: 100 },
  { id: 'melhores', nome: 'Melhores Amigos', em: 200 },
]
export const NEGATIVOS = ['desgosto', 'inimizade', 'hostil'] as const
export const NIVEL_NOME: Record<NivelId, string> = { ...(Object.fromEntries(NIVEIS.map((n) => [n.id, n.nome])) as Record<NivelId, string>), desgosto: 'Desgosto', inimizade: 'Inimizade', hostil: 'Hostil' }

/** Essências por presente (§ Presentes). Especial tem valor fixo no próprio item. */
export const GANHO: Record<Exclude<Qualidade, 'especial'>, [number, number]> = { basico: [1, 6], regular: [10, 20], premium: [30, 50], perfeito: [70, 110] }
export const FAVORITO = { extra: 20, porSemana: 2 }
export const CICLO_MIN = 120

export type Regras = {
  /** Aberto a todos desde 27/12/2026 (pedido do dono). `fechado: true` em devo_config volta a deixar só a equipe. */
  ativo: boolean
  natal: boolean
  /** Preços em minutos do pulso. */
  precos: Record<Qualidade | 'decoracao', number>
  /** Limiares negativos da Classe E (Desgosto, Inimizade, Hostil); a classe multiplica como nos positivos. */
  negativos: [number, number, number]
  /** Essência "baixa/pequena" e "média" das conversas. */
  baixa: [number, number]
  media: [number, number]
  /** Quanto o vínculo aumenta a chance de visita, em %. */
  frequencia: { interesse: number; amigavel: number; melhores: number }
}
/** PROVISÓRIO: o texto não traz estes números. O Owner muda em devo_config `visitantes.regras`. */
export const REGRAS_PADRAO: Regras = {
  ativo: true, natal: false,
  precos: { basico: 30, regular: 120, premium: 360, perfeito: 720, especial: 240, decoracao: 600 },
  negativos: [-25, -50, -100],
  baixa: [1, 6], media: [10, 20],
  frequencia: { interesse: 10, amigavel: 25, melhores: 40 },
}
const ehObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const dentro = (v: unknown, p: number, min: number, max: number) => (typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : p)
const faixa = (v: unknown, p: [number, number]): [number, number] => (Array.isArray(v) && v.length === 2 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= 1000) && v[0] <= v[1] ? [v[0], v[1]] : p)
/** Lê a configuração; o que faltar ou vier errado usa o padrão. */
export function lerRegras(v: unknown): Regras {
  const o = ehObj(v) ? v : {}, d = REGRAS_PADRAO
  const pr = ehObj(o.precos) ? o.precos : {}, fr = ehObj(o.frequencia) ? o.frequencia : {}
  const ng = Array.isArray(o.negativos) && o.negativos.length === 3 && o.negativos.every((x) => Number.isInteger(x) && x < 0) && o.negativos[0] > o.negativos[1] && o.negativos[1] > o.negativos[2]
  return {
    ativo: o.fechado !== true, natal: o.natal === true,
    precos: Object.fromEntries(Object.entries(d.precos).map(([k, p]) => [k, dentro(pr[k], p, 1, 43_200)])) as Regras['precos'],
    negativos: ng ? (o.negativos as Regras['negativos']) : d.negativos,
    baixa: faixa(o.baixa, d.baixa), media: faixa(o.media, d.media),
    frequencia: { interesse: dentro(fr.interesse, d.frequencia.interesse, 0, 300), amigavel: dentro(fr.amigavel, d.frequencia.amigavel, 0, 300), melhores: dentro(fr.melhores, d.frequencia.melhores, 0, 300) },
  }
}

const vezes = (npc: string) => CLASSES[NPCS[npc].classe].vezes ?? 1
/** O nível para uma quantidade de Essências, já com a dificuldade da classe. */
export function nivelDe(npc: string, pontos: number, r: Regras): NivelId {
  const k = vezes(npc)
  for (let i = 2; i >= 0; i--) if (pontos <= r.negativos[i] * k) return NEGATIVOS[i]
  let id: NivelId = 'indiferente'
  for (const n of NIVEIS) if (pontos >= n.em * k) id = n.id
  return id
}
/** Quanto falta para o próximo nível positivo (null no último). */
export function proximo(npc: string, pontos: number) {
  const n = NIVEIS.find((x) => x.em * vezes(npc) > pontos)
  return n ? { id: n.id, nome: n.nome, em: n.em * vezes(npc) } : null
}
/** As contas do colar, da mais hostil à mais alta, com as Essências de cada uma (sem as que a ficha não permite). */
export function escala(npc: string, r: Regras) {
  const neg = NEGATIVOS.map((id, i) => ({ id: id as NivelId, em: r.negativos[i] * vezes(npc) })).reverse()
  return [...(NPCS[npc].inimizade === false ? neg.slice(-1) : neg), ...NIVEIS.map((n) => ({ id: n.id, em: n.em * vezes(npc) }))]
}
/** Soma e respeita a ficha: quem não pode ter inimizade para no Desgosto. */
export function somaPontos(npc: string, pontos: number, delta: number, r: Regras) {
  const k = vezes(npc)
  let p = pontos + delta
  if (NPCS[npc].inimizade === false) p = Math.max(p, r.negativos[1] * k + 1)
  return Math.max(-100_000, Math.min(100_000, p))
}
export const limiarDesgosto = (npc: string, r: Regras) => r.negativos[0] * vezes(npc)

/**
 * Chance (%) de cada NPC em uma verificação. A chance da classe é dividida entre os NPCs dela; decorações somam ou tiram
 * pelos traços e o vínculo aumenta. O que faltar para 100 é "ninguém".
 */
export function chances(npcs: string[], decoracoes: string[], nivel: (npc: string) => NivelId, r: Regras): Record<string, number> {
  const out: Record<string, number> = {}
  for (const id of npcs) {
    const n = NPCS[id]
    const irmaos = npcs.filter((x) => NPCS[x].classe === n.classe).length
    let mod = 0
    for (const d of DECORACOES) if (decoracoes.includes(d.id)) { if (n.tracos.includes(d.atrai[0])) mod += d.atrai[1]; if (n.tracos.includes(d.afasta[0])) mod -= d.afasta[1] }
    const nv = nivel(id)
    mod += nv === 'interesse' ? r.frequencia.interesse : nv === 'amigavel' ? r.frequencia.amigavel : nv === 'melhores' ? r.frequencia.melhores : 0
    out[id] = Math.max(0, (CLASSES[n.classe].chance / irmaos) * (1 + mod / 100))
  }
  const soma = Object.values(out).reduce((a, b) => a + b, 0)
  if (soma > 100) for (const k in out) out[k] = (out[k] / soma) * 100
  return out
}
/** `x` de 0 a 1 → quem aparece, ou null. */
export function sorteia(ch: Record<string, number>, x: number): string | null {
  let a = x * 100
  for (const [k, c] of Object.entries(ch)) { if (a < c) return k; a -= c }
  return null
}

export type Encaixe = 'normal' | 'perfeito' | 'incompativel'
/** Como o NPC recebe o presente. Perfeito de outra pessoa não pode ser entregue (null). */
export function encaixe(npc: string, p: Presente): Encaixe | null {
  if (p.q === 'perfeito') return p.para === npc ? 'perfeito' : null
  if (p.q === 'premium' || p.q === 'especial') return 'normal'
  return p.traco && NPCS[npc].tracos.includes(p.traco) ? 'normal' : 'incompativel'
}

export type Decoracao = { id: string; nome: string; desc: string; atrai: [Traco, number]; afasta: [Traco, number] }
export const DECORACOES: Decoracao[] = [
  { id: 'estatua-de-orangotango', nome: 'Estátua de Orangotango', desc: 'Uma estátua dourada com o formato de um orangotango segurando um microfone.', atrai: ['Divertido', 20], afasta: ['Reservado', 20] },
  { id: 'tabuleiro-de-xadrez', nome: 'Tabuleiro de Xadrez', desc: 'Um velho tabuleiro de xadrez, inesperadamente encontrado sem nenhuma peça faltando.', atrai: ['Inteligente', 10], afasta: ['Divertido', 30] },
  { id: 'poltrona-de-veludo', nome: 'Poltrona de Veludo', desc: 'Uma poltrona extremamente confortável, acompanhada de uma pequena luminária de leitura.', atrai: ['Reservado', 20], afasta: ['Combatente', 15] },
  { id: 'relogio-de-parede', nome: 'Relógio de Parede', desc: 'Um relógio antigo que parece funcionar perfeitamente, embora seus ponteiros ocasionalmente se movimentem na direção errada.', atrai: ['Ordeiro', 20], afasta: ['Caótico', 15] },
  { id: 'mascara-de-porcelana', nome: 'Máscara de Porcelana', desc: 'Uma máscara branca de expressão sorridente. É difícil dizer se ela foi feita para decorar uma parede ou para esconder o rosto de alguém.', atrai: ['Misterioso', 20], afasta: ['Bondoso', 15] },
  { id: 'vaso-de-flores-artificiais', nome: 'Vaso de Flores Artificiais', desc: 'Um arranjo de flores coloridas que nunca murcham, nunca precisam de água e, aparentemente, nunca deveriam ter sido fabricadas.', atrai: ['Bondoso', 20], afasta: ['Maligno', 15] },
  { id: 'cruz-de-madeira', nome: 'Cruz de Madeira', desc: 'Um objeto religioso de aparência bastante antiga, com inscrições desgastadas pelo tempo.', atrai: ['Religioso', 20], afasta: ['Modernista', 15] },
  { id: 'coroa-de-espinhos', nome: 'Coroa de Espinhos', desc: 'Uma peça decorativa feita com galhos retorcidos e pequenos espinhos metálicos. Sua aparência é desagradável, mas existe algo curiosamente fascinante nela.', atrai: ['Maligno', 20], afasta: ['Bondoso', 15] },
  { id: 'replica-de-espada', nome: 'Réplica de Espada', desc: 'Uma espada antiga, aparentemente utilizada em alguma guerra esquecida. Não possui fio, mas ainda parece bastante intimidadora.', atrai: ['Combatente', 20], afasta: ['Reservado', 15] },
  { id: 'televisao-de-tubo', nome: 'Televisão de Tubo', desc: 'Um aparelho televisivo antigo que ainda funciona, embora ocasionalmente apresente interferências sem qualquer explicação.', atrai: ['Modernista', 20], afasta: ['Ortodoxo', 15] },
  { id: 'incensario-de-bronze', nome: 'Incensário de Bronze', desc: 'Um pequeno recipiente ornamentado, utilizado para queimar incensos durante cerimônias antigas. A fumaça que produz parece permanecer no ambiente por mais tempo do que deveria.', atrai: ['Ortodoxo', 20], afasta: ['Modernista', 15] },
  { id: 'maquina-de-fliperama', nome: 'Máquina de Fliperama', desc: 'Uma máquina de jogos bastante colorida, com botões gastos e uma tela que ainda exibe pontuações de jogadores desconhecidos.', atrai: ['Caótico', 20], afasta: ['Ordeiro', 15] },
]

export type Presente = { id: string; nome: string; q: Qualidade; desc: string; traco?: Traco; para?: string; fixo?: number }
export const PRESENTES: Presente[] = [
  { id: 'casquinha-de-sorvete', nome: 'Casquinha de Sorvete', q: 'basico', desc: 'Uma casquinha deliciosa de sorvete sabor chocolate. Está um pouco derretida, mas ainda parece bastante apetitosa.', traco: 'Divertido' },
  { id: 'maca-vermelha', nome: 'Maçã Vermelha', q: 'basico', desc: 'Uma maçã vermelha e brilhante. Não parece possuir nada de especial, mas está bastante fresca.', traco: 'Ordeiro' },
  { id: 'cartao-de-aniversario', nome: 'Cartão de Aniversário', q: 'basico', desc: 'Um pequeno cartão colorido, acompanhado de uma mensagem genérica de felicitações.', traco: 'Bondoso' },
  { id: 'chaveiro-de-borracha', nome: 'Chaveiro de Borracha', q: 'basico', desc: 'Um chaveiro barato em formato de animal. A pintura está um pouco desgastada.', traco: 'Divertido' },
  { id: 'vela-aromatica', nome: 'Vela Aromática', q: 'basico', desc: 'Uma pequena vela perfumada. Seu aroma é suave e agradável.', traco: 'Reservado' },
  { id: 'pacote-de-biscoitos', nome: 'Pacote de Biscoitos', q: 'basico', desc: 'Um pacote de biscoitos amanteigados. A embalagem não é muito bonita, mas o conteúdo parece delicioso.', traco: 'Bondoso' },
  { id: 'pedra-polida', nome: 'Pedra Polida', q: 'basico', desc: 'Uma pedra cuidadosamente polida, com uma aparência curiosamente agradável. Não possui qualquer utilidade aparente.', traco: 'Misterioso' },
  { id: 'revista-antiga', nome: 'Revista Antiga', q: 'basico', desc: 'Uma revista de algumas décadas atrás. Suas páginas estão amareladas, mas ainda podem ser lidas.', traco: 'Ortodoxo' },
  { id: 'torta-de-morango', nome: 'Torta de Morango', q: 'regular', desc: 'Uma torta de morango recém-preparada, coberta por uma generosa camada de frutas frescas.', traco: 'Bondoso' },
  { id: 'buque-de-flores', nome: 'Buquê de Flores', q: 'regular', desc: 'Um pequeno arranjo de flores cuidadosamente selecionadas e amarradas com uma fita de cetim.', traco: 'Bondoso' },
  { id: 'livro-de-capa-dura', nome: 'Livro de Capa Dura', q: 'regular', desc: 'Um livro de capa dura, com páginas bem conservadas e uma encadernação elegante. Seu conteúdo parece bastante interessante.', traco: 'Inteligente' },
  { id: 'caixa-de-chocolates', nome: 'Caixa de Chocolates', q: 'regular', desc: 'Uma caixa de chocolates finos, cuidadosamente organizados em pequenos compartimentos.', traco: 'Bondoso' },
  { id: 'relogio-de-bolso', nome: 'Relógio de Bolso', q: 'regular', desc: 'Um relógio de bolso antigo, com acabamento metálico e ponteiros delicadamente trabalhados. Continua funcionando perfeitamente.', traco: 'Ordeiro' },
  { id: 'jogo-de-tabuleiro', nome: 'Jogo de Tabuleiro', q: 'regular', desc: 'Um jogo de tabuleiro completo, acompanhado de suas peças e instruções. Promete algumas horas de entretenimento.', traco: 'Inteligente' },
  { id: 'incenso-artesanal', nome: 'Incenso Artesanal', q: 'regular', desc: 'Um conjunto de incensos produzidos artesanalmente. Seu aroma é intenso e permanece no ambiente por bastante tempo.', traco: 'Religioso' },
  { id: 'camera-fotografica-usada', nome: 'Câmera Fotográfica Usada', q: 'regular', desc: 'Uma câmera fotográfica antiga, mas ainda funcional. Possui algumas marcas de uso e um charme peculiar.', traco: 'Modernista' },
  { id: 'caneta-de-ouro', nome: 'Caneta de Ouro', q: 'premium', desc: 'Uma caneta elegante, revestida em ouro e acompanhada de um estojo de veludo. Sua escrita é tão suave quanto sua aparência sugere.' },
  { id: 'relogio-suico', nome: 'Relógio Suíço', q: 'premium', desc: 'Um relógio de fabricação suíça, com mecanismos de precisão e acabamento impecável. Uma peça de qualidade excepcional.' },
  { id: 'perfume-importado', nome: 'Perfume Importado', q: 'premium', desc: 'Uma fragrância importada, cuidadosamente produzida e armazenada em um frasco de vidro trabalhado.' },
  { id: 'caixa-de-trufas', nome: 'Caixa de Trufas', q: 'premium', desc: 'Uma caixa luxuosa contendo trufas de chocolate artesanal, preparadas com ingredientes selecionados.' },
  { id: 'canivete-de-colecionador', nome: 'Canivete de Colecionador', q: 'premium', desc: 'Uma peça de coleção com acabamento refinado, cabo ornamentado e estojo próprio. Mais um objeto de admiração do que uma ferramenta de uso cotidiano.' },
  { id: 'notas-fiscais', nome: 'Notas Fiscais', q: 'perfeito', desc: 'Um conjunto de notas fiscais encontradas em um mercado recentemente demolido. Algumas estão amassadas, outras apresentam marcas de umidade, mas os registros continuam legíveis.', para: 'herdeiro' },
  { id: 'queijo-chique', nome: 'Queijo Chique', q: 'perfeito', desc: 'Um queijo importado de qualidade excepcional, cuidadosamente embalado em papel especial. Seu aroma é bastante intenso, mas sua aparência é digna de uma mesa sofisticada.', para: 'rato' },
  { id: 'microfone-dourado', nome: 'Microfone Dourado', q: 'perfeito', desc: 'Um microfone decorativo com acabamento dourado. Não funciona, mas possui uma aparência extravagante e impossível de ignorar.', para: 'galo' },
  { id: 'fotos-antigas', nome: 'Fotos Antigas', q: 'perfeito', desc: 'Um pequeno álbum contendo fotografias antigas, algumas delas desbotadas pelo tempo. As imagens retratam lugares, pessoas e acontecimentos de épocas desconhecidas.', para: 'coruja' },
  { id: 'luneta-de-observacao', nome: 'Luneta de Observação', q: 'perfeito', desc: 'Uma pequena luneta de metal, acompanhada de uma base ajustável. Permite observar detalhes distantes com surpreendente clareza.', para: 'corvo' },
  { id: 'medalha-de-caca', nome: 'Medalha de Caça', q: 'perfeito', desc: 'Uma medalha antiga, feita de metal escurecido e ornamentada com a figura de um javali. Possui uma aparência rústica e imponente.', para: 'javali' },
  { id: 'incensario-episcopal', nome: 'Incensário Episcopal', q: 'perfeito', desc: 'Um incensário de prata, com detalhes religiosos cuidadosamente entalhados. Seu acabamento remete aos antigos objetos utilizados em cerimônias eclesiásticas.', para: 'erick' },
  { id: 'melissa-de-brinquedo', nome: 'Melissa de Brinquedo', q: 'perfeito', desc: 'Uma pequena boneca de brinquedo que representa Melissa. Seu vestido foi reproduzido com bastante cuidado, embora o resultado seja um pouco estranho.', para: 'melissa' },
  { id: 'manga-yaoi-adulto', nome: 'Mangá Yaoi (Adulto)', q: 'perfeito', desc: 'Um volume de mangá yaoi destinado ao público adulto, com uma história romântica de temática BL. A edição possui uma capa bastante chamativa e acabamento de colecionador.', para: 'simon' },
  { id: 'arvore-de-natal', nome: 'Árvore de Natal', q: 'especial', desc: 'Uma árvore de Natal brilhante, enfeitada com pequenas luzes coloridas e uma estrela pontiaguda em seu topo.', fixo: 90 },
  { id: 'bengala-doce', nome: 'Bengala Doce', q: 'especial', desc: 'Uma bengala açucarada, tradicionalmente vermelha e branca. É um doce bastante popular durante as festividades natalinas.', fixo: 20 },
  { id: 'biscoitos-de-gengibre', nome: 'Biscoitos de Gengibre', q: 'especial', desc: 'Pequenos biscoitos de gengibre preparados em formatos natalinos. Alguns possuem rostinhos desenhados com cobertura açucarada.', fixo: 35 },
  { id: 'meia-natalina', nome: 'Meia Natalina', q: 'especial', desc: 'Uma meia vermelha e verde, decorada com pequenos desenhos de flocos de neve. Parece ter sido costurada à mão.', fixo: 45 },
  { id: 'globo-de-neve', nome: 'Globo de Neve', q: 'especial', desc: 'Um pequeno globo de vidro contendo uma representação de uma vila coberta de neve. Ao agitá-lo, pequenos flocos brancos começam a dançar em seu interior.', fixo: 60 },
  { id: 'caixa-de-presentes', nome: 'Caixa de Presentes', q: 'especial', desc: 'Uma caixa cuidadosamente embrulhada em papel vermelho, amarrada com uma fita dourada. Seu conteúdo é desconhecido, mas a embalagem é bastante convidativa.', fixo: 75 },
  { id: 'boneco-de-neve', nome: 'Boneco de Neve', q: 'especial', desc: 'Um pequeno boneco de neve decorativo, feito de porcelana e acompanhado de um cachecol vermelho. Seu sorriso parece estranhamente permanente.', fixo: 80 },
  { id: 'estrela-de-natal', nome: 'Estrela de Natal', q: 'especial', desc: 'Uma estrela dourada de decoração, com pequenas pedras brilhantes incrustadas em sua superfície. Pode ser utilizada para enfeitar árvores ou outros ambientes.', fixo: 100 },
  { id: 'guirlanda-festiva', nome: 'Guirlanda Festiva', q: 'especial', desc: 'Uma guirlanda artesanal composta por ramos artificiais, pequenas bolas vermelhas e uma fita dourada. Um enfeite tradicional para receber visitantes.', fixo: 55 },
  { id: 'sino-de-natal', nome: 'Sino de Natal', q: 'especial', desc: 'Um pequeno sino de bronze, decorado com uma fita vermelha. Seu som é delicado e pode ser ouvido mesmo à distância.', fixo: 25 },
]
