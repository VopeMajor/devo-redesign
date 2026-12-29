/**
 * Visitantes da Casa · falas (Rup, "House Diálogos de NPCS", 26/12/2026). Texto LITERAL: `scripts/dev/visitantes-texto-test.mjs`
 * confere cada linha com o original em docs/redesign/v3/RUP-DIALOGOS-VISITANTES.txt.
 * `q`: 'npc' (fala) · 'n' (narração ou gesto) · 'voce' (pensamento ou fala do jogador).
 */
export type Linha = { q: 'npc' | 'n' | 'voce'; t: string }
export type Efeito = {
  /** + ordem, − caos */
  karma?: number
  /** Essência de Afinidade ganha ('baixa') ou perdida ('media-perde'), ou o valor exato do texto. */
  essencia?: 'baixa' | 'perde-media' | number
  /** Tempo em minutos (+ ganha, − perde). */
  minutos?: number
  /** O guarda-chuva do antigo morador vai para o Galo. */
  daGuardaChuva?: true
  /** O vínculo desce até este nível. */
  ate?: 'desgosto'
}
export type Escolha = { t: string; r: Linha[]; e?: Efeito; segue?: Escolha[]; precisa?: 'guarda-chuva' }
export type Possibilidade = { id: string; abre: Linha[]; escolhas: Escolha[] }
export type Falas = { possibilidades: Possibilidade[]; normal: string[]; perfeito: string[]; incompativel: string[]; semDialogo: string[] }

const g = (t: string): Linha => ({ q: 'npc', t })
const n = (t: string): Linha => ({ q: 'n', t })
const v = (t: string): Linha => ({ q: 'voce', t })
const e = (t: string, r: Linha[], ef?: Efeito, segue?: Escolha[], precisa?: 'guarda-chuva'): Escolha => ({ t, r, ...(ef ? { e: ef } : {}), ...(segue ? { segue } : {}), ...(precisa ? { precisa } : {}) })
const ordem = (karma: number): Efeito => ({ karma, essencia: 'baixa' })
const caos = (karma: number): Efeito => ({ karma: -karma, essencia: 'baixa' })

const GALO: Falas = {
  possibilidades: [
    {
      id: 'galo-01',
      abre: [g('Hum, que foi?'), n('[Galo parece curioso com a aproximação repentina. Ele sempre é amigável, e parecia estar cuidando do seu cabelo agora.]'), v('“O que devo dizer?”')],
      escolhas: [
        e('Perdão. Eu esbarrei em você sem querer… já vou indo.', [g('Ah, foi é?'), g('Tá bom então, bananal. Sai fora.')]),
        e('Eu vim até aqui porque queria te contar algo…', [g('Quê? Olha, eu tenho que te avisar: não sou bom com relacionamentos sérios. Minha ex dizia que eu sou muito irrespon…')], undefined, [
          e('Você não tem vergonha de usar esse corte de cabelo ridículo com essa idade?', [g('Quê?! O meu cabelo está completamente normal! Como você ousa… droga, sai da minha frente!')]),
          e('Como você consegue manter o cabelo assim? É algum tipo de shampoo novo ou só genética?', [g('Haha. Então você notou, pé de caju?'), g('Eu sempre soube que você tinha talento. Continua assim… você tem futuro. Vou te passar o que eu uso.')], ordem(40)),
          e('Você pode ir embora?', [g('Humm… não.')]),
        ]),
        e('Me esqueci.', [g('Você não tem idade pra ter Alzheimer… tem?')]),
      ],
    },
    {
      id: 'galo-02',
      abre: [g('Opa. E aí… [encara tentando pensar] bacalhau…'), n('[Galo se esforçou para usar uma nova palavra. Por que ele sempre faz isso?]')],
      escolhas: [
        e('Haha. Esse nome é muito engraçado.', [g('Eu sei. [pisca]')]),
        e('Você pode parar com esses apelidos estranhos? É desconfortável.', [g('Eh… não, mimizento(a).')]),
        e('Bacalhau… então, você é o quê? Um rabanete?', [g('Você disse R-Rabanete Go-Gostosão?!'), n('[Silêncio estranho]'), g('Você… você é bom.')], ordem(40)),
      ],
    },
    {
      id: 'galo-03',
      abre: [g('Hello, looser. Como estás? Bien?'), n('[Apesar do xingamento, Galo recebe o jogador com um sorriso no rosto. Ele sempre é assim. Será que é fingimento?]')],
      escolhas: [
        e('Você não cansa de ser durão, Galo?', [g('U-Ugh. Então você notou? Estou perdendo o jeito… [mão no rosto]')]),
        e('Sempre sorrindo, hein.', [g('Haha. Faz parte do trabalho ser o melhor.')], ordem(40)),
        e('Que tal eu te mostrar o perdedor?', [g('Isso foi um flerte ou uma ameaça? Eu rejeito!')]),
      ],
    },
    {
      id: 'galo-04',
      abre: [g('Caramba. Eu queria comer alguma coisa…')],
      escolhas: [
        e('Vai comprar.', [g('Pff…')]),
        e('Tipo o quê?', [g('Se eu soubesse, não estaria falando em voz alta de forma cômica e solitária!')]),
        e('Quer que eu prepare?', [g('Hum? Você faria isso por mim? Haha. Vou querer então.')], ordem(40)),
      ],
    },
    {
      id: 'galo-05',
      abre: [n('[Galo parece encarar o jogador. O que será que ele quer?]')],
      escolhas: [
        e('O que tá olhando?', [g('Um xuxu bem acabado.')]),
        e('Perdeu alguma coisa?', [g('Você quer brigar? Porque eu topo.')]),
        e('Algo de bom por aqui?', [g('Talvez. Vou esperar meus hormônios trabalharem pra te dar uma resposta.')], ordem(40)),
      ],
    },
    {
      id: 'galo-06',
      abre: [g('Aí, seu/sua…'), n('[Ele não conseguiu terminar. Será que quer ajuda?]')],
      escolhas: [
        e('Pessoa muito mais bonita do que eu?', [g('Ha! [Silêncio] Não.')]),
        e('Mamute com três olhos?', [g('Credo. Que coisa medonha…')]),
        e('Pé de Caju?', [g('Haha. Isso aí. Seu pé de caju maldito.')], ordem(40)),
      ],
    },
    {
      id: 'galo-07',
      abre: [n('[É o Galo. Vou falar com ele.]')],
      escolhas: [
        e('E aí, Galo.', [g('E aí, Pé de Caju.')]),
        e('Tá fazendo o quê aqui?', [
          g('Eu vi essa casa engraçada e decidi invadir. Daí lembrei que conheço a aberração que mora aqui…'),
          g('Que pena. Eu conhecia, mas não é mais o mesmo cara. Queria que ainda fosse o meu mano monstro quem morasse aqui.'),
        ], undefined, [
          e('Um monstro?', [g('Não dessa forma… enfim, deixa.')]),
          e('Disseram que um cara de amarelo morava aqui antes. Tem até um Guarda-Chuva.', [g('O quê? Você tem ele aí? [Surpresa]'), g('Será que não quer me dar?')], undefined, [
            e('Podemos fazer um acordo.', [g('Verme… o que você quer?')], undefined, [
              e('20h.', [g('Feito.')], { minutos: 20 * 60, daGuardaChuva: true }),
              e('50h.', [g('Que extorsão, hein? Eu vou me lembrar disso, mané.')], { minutos: 50 * 60, essencia: -60, daGuardaChuva: true }),
              e('200h.', [
                g('Claro… que não.'),
                n('[Você é empurrado para trás por uma força superior. A mão de Galo te segura pelo pescoço com um aperto quente]'),
                g('É melhor tomar cuidado comigo. Não vai querer ver o que acontece com quem passa do ponto. Vira frango a passarinho, sacou?'),
              ], { minutos: -10 * 60, ate: 'desgosto' }),
            ]),
            e('Claro. Pode ficar. [Entregar]', [g('Wow. Haha. Obrigado. Você pode ficar com isso como compensação…')], { minutos: 80 * 60, daGuardaChuva: true }),
            e('Não. Ele é meu agora. [Rejeitar]', [g('O egoísmo precede a queda…')], { essencia: -60 }),
          ], 'guarda-chuva'),
          e('Você tá me xingando?', [g('E se eu tiver? Sai fora. Tsk.')]),
        ]),
        e('Quer passar o tempo comigo?', [g('Um convite suspeito. Eu acho que vou recusar… onde fica o nosso sofá?')]),
      ],
    },
    {
      id: 'galo-08',
      abre: [g('…')],
      escolhas: [
        e('Algo de errado?', [g('Tsk. Quem sabe?')]),
        e('O gato comeu sua língua?', [g('O Gato? Aquele desgraçado não conseguiria nem se tentasse.')]),
        e('Ficar calado não combina com você.', [g('Heh… você tem razão. Eu só estava pensando na minha ex. Foi mal.')], ordem(40)),
      ],
    },
    {
      id: 'galo-09',
      abre: [n('[Diga algo]')],
      escolhas: [
        e('Pintinho?', [g('Meu pau! Ah, espera. Não. Apaga isso!')]),
        e('Galão?', [g('H-Hum. Igual gasolina? Haha. Cara, eu sou tão fácil às vezes…')], ordem(40)),
        e('Galo?', [g('Galinha?')]),
      ],
    },
    {
      id: 'galo-10',
      abre: [n('[Galo não para de mexer os pés. Parece que está dançando… mas o quê?]')],
      escolhas: [
        e('Muito bom o seu sapateado.', [g('Mesmo? Eu tô ensaiando pra hoje à noite. Que bom que tá funcionando.')], ordem(40)),
        e('Eu sempre fui fã de capoeira.', [g('Capoeira… espera, capoeira? Você sabe o que é capoeira? Tudo bem que também é uma dança, mas… ah, sai daqui.')]),
        e('Tango é demais.', [g('Se fosse o caso, eu acharia maneiro o seu comentário. Como não é… vaza.')]),
      ],
    },
  ],
  normal: ['Hum? É pra mim? Valeu!', 'Hah… isso parece bom. Vou ficar.', 'Um presente, hein? Continue assim. Você sabe o que faz.'],
  perfeito: ['Você… como é que você sabe? Bom, não importa. Mandou bem!', 'Ah! Era esse o que faltava na minha coleção!', 'Com isso eu serei o novo vocalista daquela banda. Dan Reynolds, prepare sua aposentadoria!'],
  incompativel: ['Você tá me dando isso? Olha, eu vou aceitar, mas não faz isso de novo.', 'Ah… hein?', 'Quero não. Procure um mendigo.'],
  semDialogo: ['Engraçado. Podia jurar que senti um cheiro de frango…', 'Sem tempo, irmã(o).', 'Capaz.'],
}

const HERDEIRO: Falas = {
  possibilidades: [
    {
      id: 'herdeiro-01',
      abre: [g('Tsk. Ter que ver você é sempre tão nojento...'), g('O que quer?')],
      escolhas: [
        e('Estava apenas pensando se você não precisa de um pouco de companhia.', [g('O quê? Só desapareça, seu lixo. Eu não preciso de nada além do seu tempo.')]),
        e('Nada. Apenas olhando.', [g('Então pare. É desconfortável.'), g('Seu olhar me deixa arrepiado. É como ser encarado por um verme enorme...'), g('Totalmente nojento.')]),
        e('Você quer me ajudar com a limpeza?', [g('O-O quê? Quem você pensa que é?'), n('[O Herdeiro parece ajustar os pulsos da blusa.]'), g('Tsk. Essa casa está mesmo imunda. Traga-me sua melhor vassoura, bastardo(a).')], caos(40)),
      ],
    },
    {
      id: 'herdeiro-02',
      abre: [v('[É o Herdeiro. O que ele quer aqui?]'), g('Bastardo(a), então, como vai?'), g('Que tal ser útil uma vez na vida? Posso te dar essa chance.'), g('Apenas fique calado(a) e me deixe entrar sem fazer escândalos.'), g('Quero usar... Uh.'), g('Quero usar o toalete. O daqui é muito bom.')],
      escolhas: [
        e('Você não vai usar o meu banheiro.', [g('Protegendo o que é seu, hum? É uma decisão inteligente... mas com o alvo errado.')]),
        e('O daqui é bom? Quantas vezes você cagou aqui?', [g('Q-Quantas? Eu conhecia o antigo dono! Não te interessa, seu(sua) verme!')]),
        e('Tudo bem. Sinta-se à vontade.', [g('Ótimo. Sua atitude será levada em consideração.')], caos(50)),
      ],
    },
    {
      id: 'herdeiro-03',
      abre: [g('Desculpe-me pelo... incômodo.'), v('[O Herdeiro se desculpou sem motivo aparente. Isso é assustador e nunca aconteceu antes. O que ele tem?]')],
      escolhas: [
        e('Algo de errado?', [g('Não importa. Nada importa.'), g('Porém... [Tosse dramática]'), g('Veja como sou infeliz. Isso não é vida.'), g('Eu sequer tenho alguém para visitar. Não que eu goste de pessoas, mas...'), g('Estou aqui com você.'), g('Não há mais ninguém. Até pensar nisso me deixa triste.'), g('Onde eu falhei?')]),
        e('Você quer comer alguma coisa?', [g('Não há nada que alimente minha alma agora.'), g('Bom, talvez pudim...'), g('Mas nunca comeria nada que viesse de você.')]),
        e('Gosta de novela? Tem uma passando agora.', [g('Que tipo de pedido é esse? Você é nojento(a).'), g('...Você acompanha a das nove?'), n('[O Herdeiro e eu assistimos a um pouco de novela no sofá.]'), n('[Curiosidade: Suspeito que ele gosta um pouco demais de romance.]')], caos(50)),
      ],
    },
    {
      id: 'herdeiro-04',
      abre: [g('Bastardo(a), estou muito feliz. Sabe que dia é hoje?')],
      escolhas: [
        e('Um feriado?', [g('Um feriado? Hah! Não.'), g('Lixo, que motivo eu teria para ficar feliz em um feriado?'), g('Não me compare com aqueles como você.')]),
        e('Dia das... Eh, não.', [g('Você ao menos sabe que está vivo(a)?'), g('Francamente... Saia da minha frente.')]),
        e('Um dia completamente normal.', [g('Exatamente! [Contente demais para algo simples]'), g('Um dia completamente normal, mas, ainda assim, um dia cheio de dádivas.'), g('Hoje é o dia em que recebo o meu salário. O fruto do meu esforço, servindo daquele porco.'), g('Eu me pergunto que dia poderia ser melhor do que este. Hahahahah!')], caos(50)),
      ],
    },
    {
      id: 'herdeiro-05',
      abre: [n('[Suspira pesadamente.]')],
      escolhas: [
        e('O que foi?', [g('Hoje... hoje não. Eu não vou te xingar. Saia.')]),
        e('Que estranho.', [g('O que é estranho?'), g('Talvez todos sejamos.'), g('Mas um dia em que mais impostos são anunciados?'), g('Eu não consigo. Esse é o dia mais triste da minha vida!')], caos(50)),
        e('Assoprando fogo?', [g('Bastardo(a) de merda…')]),
      ],
    },
    {
      id: 'herdeiro-06',
      abre: [v('[Finalmente notei...]'), v('[O cabelo dele é loiro, mas tem uma mecha branca, igual à Coruja. Será que existe alguma ligação?]'), g('O que está olhando? Eu pareço um quadro para você?')],
      escolhas: [
        e('Não estou. Você apenas ficou na minha frente.', [g('Tsk.'), g('Verme. Você não cansa de me irritar? Repugnante.')]),
        e('Sim, um muito feio. Você tem algo a ver com a Coruja?', [
          g('Ah, é mesmo?'),
          g('Parece que compartilhamos de uma opinião semelhante.'),
          n('[O Herdeiro se aproxima devagar. Com um movimento rápido de mão, ele retira minha carteira do bolso, sem que eu perceba até o último instante.]'),
          g('Normalmente não funciona assim e é bastante vulgar, mas você não vai precisar dela.'),
          n('[Uma Carta de Roubo foi usada contra você.]'),
          n('[Você perdeu 4 horas.]'),
          g('Entenda isso como uma lição, verme.'),
        ], { minutos: -4 * 60, essencia: 'perde-media' }),
        e('Esse terno parece caro.', [g('Oh? Vejo que você entende. [Riso baixo]'), g('O que posso dizer? Quanto mais cara a armadura, mais dinheiro você pode conseguir na guerra...'), g('Ah, alguém deveria anotar isso. Talvez poesia até me renda alguma coisa.')], caos(50)),
      ],
    },
    {
      id: 'herdeiro-07',
      abre: [],
      escolhas: [
        e('Clima bom, hein?', [g('Você deve estar maluco(a).')]),
        e('O que acha do inverno?', [g('Um lixo completo.'), g('Todo o meu investimento naquela franquia de picolés cai com o baixo rendimento dessa época do ano.'), g('Quem vai querer sorvete estando com frio?'), g('Tsk. Eu deveria investir em roupas de inverno. Ou talvez… talvez uma cafeteria.')], caos(50)),
        e('Achei dez pratas no chão da rua outro dia.', [g('E você veio exibir? Acha que eu ligo para essa miséria? Saia daqui.'), g('...'), g('Espera. [Checando os bolsos] Será que...?'), g('Ei, seu(sua) desgraçado(a), volte já aqui!')]),
      ],
    },
    {
      id: 'herdeiro-08',
      abre: [v('[O Herdeiro parece entediado. Talvez um pouco de humor ajude.]')],
      escolhas: [
        e('Toc, toc!', [g('Morre.')]),
        e('Quem tá comendo vinte e oito gigas?', [g('Ãhm?')]),
        e('...', [g('Isso... Não, sério? Você realmente ficou calado(a)?'), g('Eu... eu estou emocionado. [Enxuga uma lágrima.]')], caos(50)),
      ],
    },
    {
      id: 'herdeiro-09',
      abre: [g('Ei, bastardo(a). Que tal jogarmos algo?')],
      escolhas: [
        e('Não estou interessado(a).', [g('Você é um(a) covarde. Entendo.')]),
        e('Depende...', [g('Tempo esgotado. Viu? Não pode ficar parado(a) diante de uma oportunidade...'), g('Mentalidade de perdedor(a).')]),
        e('É claro. Por que não?', [g('Heh... Eu não esperava tanta atitude. Pensarei em algo para o futuro, se você sobreviver até lá.')], caos(50)),
      ],
    },
    {
      id: 'herdeiro-10',
      abre: [g('Quantas vezes tenho que dizer?')],
      escolhas: [
        e('O quê?', [g('É, isso responde.')]),
        e('Nenhuma.', [g('Perfeição! Exatamente.'), g('Sabe, a maioria dos vermes não pensa igual a você...'), g('Quando estou fazendo as apresentações do leilão, sempre tem alguém que chora quando o item que estava vendendo não atinge o valor planejado.'), g('Ora. Que culpa eu tenho...'), g('...se o produto deles é lixo?')]),
        e('Todas.', [g('Ah, sim. Então vou repetir isso:'), g('Desapareça, por favor.')], caos(50)),
      ],
    },
  ],
  normal: ['Bem básico. É o que eu esperava vindo de você.', 'O que te fez fazer isso é um mistério.', 'Isso com certeza parece horrível.'],
  perfeito: ['Ba-bastardo(a)! Nem em mil anos e-eu... Oh?!', 'Isso...! É o que eu queria! Como?! Como você sabia?!', 'Eu odeio dizer isso, mas... [Silêncio ensurdecedor] Agradeço pelo presente... verme.'],
  incompativel: ['..............', 'Não. Definitivamente não.', 'Acredito que tenha me confundido com um cão.'],
  semDialogo: ['Não estou interessado.', 'Me deixe em paz.', 'Uma moeda de ouro, duas moedas de ouro…'],
}

/** Só quem tem falas escritas visita. Os outros entram quando o texto deles chegar. */
export const FALAS: Record<string, Falas> = { galo: GALO, herdeiro: HERDEIRO }

/** "bastardo(a)", "seu(sua)", "seu/sua", "irmã(o)" na forma do perfil; e "o jogador" vira "a jogadora". */
export function naForma(t: string, forma: 'o' | 'a' | null): string {
  if (!forma) return t
  return t
    .replace(/(seu)(?:\(sua\)|\/sua)/gi, (_, s: string) => (forma === 'o' ? s : s[0] === 'S' ? 'Sua' : 'sua'))
    .replace(/irmã\(o\)/g, forma === 'o' ? 'irmão' : 'irmã')
    .replace(/\bum\(a\)/g, forma === 'o' ? 'um' : 'uma')
    .replace(/\bo jogador\b/g, forma === 'o' ? 'o jogador' : 'a jogadora')
    .replace(/dor\(a\)/g, forma === 'o' ? 'dor' : 'dora')
    .replace(/o\(a\)/g, forma)
}

/** A escolha no fim de um caminho (índices), ou null se o caminho não existe. */
export function noCaminho(p: Possibilidade, caminho: number[]): Escolha | null {
  let lista: Escolha[] | undefined = p.escolhas
  let atual: Escolha | null = null
  for (const i of caminho) {
    atual = lista?.[i] ?? null
    if (!atual) return null
    lista = atual.segue
  }
  return atual
}
