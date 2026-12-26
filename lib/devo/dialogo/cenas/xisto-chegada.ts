/**
 * Primeiro contato com Vico Xisto, na saída do tutorial: a carona até a casa nova.
 * Texto LITERAL do Rup: docs/redesign/v3/NOTAS-RUP-XISTO.md (parte 13). Só formatação: escolhas, respostas, efeitos,
 * palco, o nome do jogador no lugar do "X" e o marcador de gênero `{o|a}`.
 */
import { escolha, eu, fala, narra, opcao, pensa, sistema, som } from '../autor'
import type { Cena } from '../formato'

/** Antes de dizer o nome, a placa mostra ???. */
const quem = (texto: string, expressao?: string) => fala('xisto', texto, { expressao, nome: '???' })
const xisto = (texto: string, expressao?: string, extra: Parameters<typeof fala>[2] = {}) => fala('xisto', texto, { expressao, ...extra })

export const CENA_XISTO_CHEGADA: Cena = {
  id: 'xisto-chegada',
  titulo: 'Primeiro contato',
  capitulo: 'Companhia de Despertados',
  cenario: 'saida',
  condicao: 'saiu-do-tutorial',
  /** As chaves: a Casa abre aqui. */
  aoConcluir: [{ tipo: 'flag', flag: 'galo_casa' }],
  elenco: { xisto: { nome: 'Vico Xisto', npc: 'xisto', titulo: 'Associado da Companhia' } },
  passos: [
    narra('Após concluir o tutorial, pensei que finalmente poderia voltar para casa e descansar.'),
    narra('Entretanto, logo na saída, sou recebido por um homem misterioso. Ele veste um terno preto de executivo, acompanhado de uma gravata azul.', { palco: { npc: 'xisto', expressao: 'neutro' }, som: 'passos' }),
    narra('Tanto seus cabelos escuros quanto as profundas olheiras abaixo de seus olhos me causam uma estranha sensação de desconforto.', { palco: { plano: 'perto' } }),
    narra('Mas, dentre todas as suas características particularmente incômodas, foi sua pele — a mais pálida que já vi — aquilo que mais me perturbou.'),
    narra('Não parecia haver uma única gota de sangue circulando naquele corpo.'),
    narra('É quase como um vampiro.'),
    quem('Olá, {sr.|sra.} {nome}. Como foi o seu teste?', 'cortes'),
    escolha('teste', [
      opcao('Você é da Companhia?', [quem('Sim. Sou um dos funcionários da Companhia de Despertados. Trabalho como motorista.', 'neutro')]),
      opcao('Eu sobrevivi... O que você acha?', [quem('Certo. Sobreviver é importante.', 'neutro')]),
      opcao('Péssimo...', [quem('Entendo...', 'baixo')]),
    ]),
    escolha('comigo', ['E o que você quer comigo?', 'Legal. Posso ir embora agora?', 'Por favor, explique-se melhor.']),
    quem('Por enquanto, saiba apenas que sou o funcionário encarregado de cuidar {do senhor|da senhorita}. A partir de agora, oferecerei todo o suporte necessário para sua adaptação.', 'cortes'),
    escolha('cuidar', [
      opcao('Cuidar de mim?', [quem('Por favor, entenda que não estou aqui para machucá-l{o|a} ou lhe causar qualquer mal. Meu único objetivo é servi-l{o|a} da melhor maneira possível, especialmente durante esta conturbada transição.', 'cortes')]),
      opcao('Eu não preciso dos cuidados de ninguém. Saia da minha frente.', [quem('Por favor, entenda que não estou aqui para machucá-l{o|a} ou lhe causar qualquer mal. Meu único objetivo é servi-l{o|a} da melhor maneira possível, especialmente durante esta conturbada transição.', 'cortes')]),
      opcao('Agradeço por isso.', [quem('Hum... Que bom que compreende. Isso torna a transição um pouco mais tranquila.', 'brando')]),
    ]),
    escolha('transicao', [
      opcao('Então, eu tenho um empregado doméstico agora?', [quem('De certa forma... Embora seja apenas temporário. É assim que {o senhor|a senhorita} me enxerga?', 'confuso')]),
      opcao('Transição?', [quem('Minha função é levá-l{o|a} de carro até sua nova acomodação. Seus pertences mais importantes, tanto antigos quanto novos, incluindo suas roupas, já estão no veículo. O restante foi confiscado ou simplesmente não poderá ser transportado.', 'neutro')]),
      opcao('Isso... Eu não sou muito chegad{o|a} em BL.', [quem('O que é BL? [Ele parece genuinamente confuso com a pergunta.]', 'confuso')]),
    ]),
    pensa('Parece que a Companhia deu um fim nas minhas coisas.'),
    pensa('E agora querem que eu me mude, abandonando tudo o que conhecia.'),
    pensa('Será que me consideram uma ameaça?'),
    quem('Sei que {o senhor|a senhorita} não perguntou, mas pode me chamar de Xisto. Eu me chamo Vico Xisto. Agora, por favor, entre no carro. Temos um prazo a cumprir.', 'cortes'),
    escolha('carro', [
      opcao('Tudo bem. Eu confio em vocês.', [xisto('Agradeço por sua compreensão.', 'brando')], { efeitos: [{ tipo: 'karma', delta: 100 }], ir: 'viagem' }),
      opcao('Eu não quero.', [xisto('Eu entendo...', 'baixo'), narra('Silêncio prolongado.'), xisto('Infelizmente, recusar não é uma opção. Por favor, entre.', 'severo')], { ir: 'viagem' }),
      opcao('Claro... [Correr]', [
        narra('Quando tento correr na direção oposta à de Xisto, ele sequer demonstra intenção de me perseguir.'),
        narra('Pelo contrário, ele permanece exatamente onde está, apenas me observando enquanto me afasto. Sua silhueta fica cada vez menor, até quase desaparecer.', { palco: { plano: 'some' } }),
        narra('…', { palco: { npc: null } }),
      ]),
    ]),

    // Perseguição de Xisto
    narra('Corro para dentro da floresta, onde a escuridão é mais densa. Talvez, se conseguir me esconder entre aquelas árvores, não serei encontrado por aquelas pessoas.', { palco: { cenario: 'floresta', npc: null }, som: 'passos' }),
    narra('Corro por tanto tempo que meus pulmões começam a arder e minhas pernas perdem gradualmente as forças.'),
    narra('Quando finalmente avisto a rodovia que tanto desejava alcançar e atravesso a última fileira de árvores, deparo-me com algo terrivelmente familiar.'),
    narra('Um carro de luxo preto está parado no meio da estrada, com os faróis acesos.', { palco: { cenario: 'estrada' }, fx: 'revela' }),
    narra('Uma limusine.'),
    narra('No meio da noite.'),
    narra('Estava me esperando.'),
    som('Clak.', 'porta'),
    narra('A porta se abre lentamente, como se alguém tivesse decidido me conceder todo o tempo necessário para entrar.', { palco: { cenario: 'estrada-aberta' } }),
    narra('É naquele instante que finalmente compreendo...'),
    narra('Não poderia escapar tão facilmente daquelas pessoas. Não importava o quanto tentasse.'),
    narra('…', { fx: 'escurece' }),

    // Viagem com Xisto
    narra('Durante a viagem com Xisto, ele permanece em silêncio. Ignora-me durante boa parte do percurso e não demonstra qualquer interesse em iniciar uma conversa.', { id: 'viagem', palco: { cenario: 'limusine', npc: null } }),
    narra('Como estamos dentro de uma limusine, sequer conseguimos nos enxergar com facilidade.'),
    narra('O único momento em que Xisto se dirige a mim é quando me entrega uma carta da Companhia de Despertados, contendo explicações sobre minha situação atual.'),
    narra('A carta diz:'),
    sistema('Carta da Companhia de Despertados', [
      'Querido Record,',
      'Você agora não é muito diferente de um fantasma.',
      'As pessoas que um dia amou acreditam que você morreu ou desapareceu para sempre.',
      'E, embora talvez ainda não tenha compreendido, isso não aconteceu hoje.',
      'Se procurar o suficiente, encontrará registros oficiais que comprovam sua morte há pelo menos quatro anos.',
      'Não há retorno.',
      'Lamentamos informar que, para sua própria segurança e para o bem daqueles que fizeram parte de sua antiga vida, você não poderá mais visitar, procurar ou estabelecer contato com qualquer pessoa relacionada à sua identidade anterior.',
      'Para aliviar sua consciência, saiba que a Companhia de Despertados oferece assistência a todos os seres humanos e animais que anteriormente estivessem sob sua responsabilidade. Também nos encarregaremos de quitar eventuais dívidas vinculadas à sua antiga identidade.',
      'Daqui em diante, você viverá uma nova vida.',
      'Com o mesmo nome, mas sendo outra pessoa.',
      'Entretanto, não fique triste.',
      'Imagine quantas possibilidades estão diante de você. Quantas pessoas recebem uma oportunidade tão extraordinária de recomeçar?',
      'A Companhia de Despertados estará sempre disposta a oferecer assistência. Continuaremos acompanhando sua situação e observando suas atividades, garantindo que sua segurança seja preservada.',
      'Desejamos uma excelente nova vida.',
      'Assinado,',
      'Equipe Jurídica, ACD, da Companhia de Despertados de Damasco.',
    ], { id: 'carta' }),
    pensa('Parece que, depois de sobreviver àquele inferno, não posso mais voltar para minha antiga casa.'),
    pensa('E agora, serei praticamente outra pessoa. Alguém completamente diferente de quem costumava ser.'),
    pensa('Isso é...'),
    escolha('nova-vida', [
      opcao('Uma pena.', [], { efeitos: [{ tipo: 'karma', delta: 100 }] }),
      opcao('Uma maravilha.', [], { efeitos: [{ tipo: 'karma', delta: -100 }] }),
    ]),
    narra('…', { fx: 'escurece' }),
    xisto('{Senhor|Senhorita}, chegamos.', 'neutro'),
    narra('Depois de muitas horas de viagem, finalmente escuto sua voz.'),
    narra('Ao abrir a porta calmamente, deparo-me com o que parece ser um casarão antigo.', { palco: { cenario: 'casarao', npc: null }, som: 'porta' }),
    narra('É tão grande quanto uma pousada e possui uma arquitetura que parece valorizar uma estética europeia bastante peculiar.'),
    eu('Pensei que fosse algum tipo de engano... Mas esta é mesmo a casa?'),
    xisto('Por favor, saia do veículo. Seus pertences já foram acomodados na residência.', 'cortes'),
    escolha('casarao', ['Quanto é o aluguel?', 'Isso é para mim?', 'Eu odiei essa casa.']),
    xisto('A residência é financiada pela Companhia de Despertados. Portanto, não há motivos para se preocupar com despesas.', 'neutro'),
    xisto('Daqui em diante, {o senhor|a senhorita} terá um pouco mais de independência. Recomendo que tome cuidado com suas decisões.', 'severo'),
    xisto('Gradualmente, perceberá que esta cidade não é exatamente normal.', 'severo'),
    xisto('Ocasionalmente, virei até aqui para verificar se está tudo bem.', 'neutro'),
    xisto('Meu número de telefone já está anotado na agenda ao lado do telefone fixo.', 'neutro'),
    xisto('Mais uma vez, recomendo que tome cuidado. Nós nos veremos em breve.', 'severo'),
    xisto('Adeus.', 'cortes'),
    narra('…', { palco: { npc: null }, fx: 'escurece' }),
    pensa('Finalmente, na minha nova casa.', { palco: { cenario: 'hall' } }),
    pensa('De agora em diante, tenho a sensação de que estarei sendo vigiad{o|a} por aquelas pessoas.', { palco: { cenario: 'casa-noite' } }),
    pensa('O que será da minha vida daqui para frente?', { palco: { cenario: 'hall' } }),
    pensa('Bem... Talvez eu devesse explorar um pouco.'),
  ],
}
