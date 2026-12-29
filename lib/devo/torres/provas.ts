import 'server-only'
import type { Prova } from './tipos'

/**
 * As provas das torres, por id (`prova` do andar em conteudo.json). Ficam só no servidor: as respostas certas não vão
 * para o navegador. Texto LITERAL do Rup (documento "Torre do Imperador, primeiro andar", 27/12/2026): não mudar palavra.
 * `voz` é o "???": quem fala no escuro.
 */
export const PROVAS: Record<string, Prova> = {
  trono: {
    esperaMin: 25,
    antes: [
      { tipo: 'fala', texto: 'É admirável que esteja tentando se conectar comigo.', pose: 'confiante' },
      { tipo: 'fala', texto: 'Sabe, você não tem ideia do tamanho da honra, {garoto|garota}.', pose: 'malicia' },
      { tipo: 'fala', texto: 'Mas aqui vai uma dica importante para quando subir a escadaria e entrar no meu mundo dos sonhos pela primeira vez.', pose: 'neutro' },
      { tipo: 'fala', texto: '[Aponta para si] Não existe ninguém mais fantástico, incrível e poderoso do que o capitão. Vulgo, eu. Entendeu?', pose: 'confiante' },
      { tipo: 'fala', texto: 'Boa sorte. Vê se volta, tá?', pose: 'piscadela' },
    ],
    capitulo: 'Capítulo número 01: O Salão do Trono',
    entrada: [
      { tipo: 'narra', texto: 'Escuridão' },
      { tipo: 'narra', texto: 'Não há nada aqui além da escuridão.' },
      { tipo: 'narra', texto: 'Mesmo que o Galo esteja sempre tão cheio de si, sua torre não passa de trevas em uma escadaria sem fim...' },
      { tipo: 'narra', texto: 'A Torre do Imperador. O que encontrarei no fim dela?' },
      { tipo: 'narra', texto: 'Ou o que me encontrará antes disso?' },
      { tipo: 'fala', quem: 'voz', texto: 'Oh...', palco: 'horas' },
      { tipo: 'fala', quem: 'voz', texto: 'Quem vem lá? É um humano, certo?' },
      { tipo: 'narra', texto: 'É uma voz que ressoa na escuridão, carregada de notas aveludadas como as de um poeta.' },
      { tipo: 'fala', quem: 'voz', texto: 'Você, de olhos tão incomuns, possui tudo aquilo que espero conseguir novamente. Com seus olhos, poderei escapar dessa prisão...' },
      { tipo: 'fala', quem: 'voz', texto: 'Proponho um acordo com você. E dele não poderá fugir.' },
      { tipo: 'fala', quem: 'voz', texto: 'Você tem três chances. Ou talvez eu não seja justo e simplesmente tome tudo para mim.' },
    ],
    desafio: [
      { tipo: 'fala', quem: 'voz', texto: 'Então, como vai ser?' },
      { tipo: 'fala', quem: 'voz', texto: 'Quer vencer?' },
      { tipo: 'narra', texto: 'Três velas negras se acendem diante de mim, com chamas esverdeadas.', palco: 'acende' },
      { tipo: 'narra', texto: 'Elas estão enfileiradas a poucos metros, sobre uma bandeja fina de prata.' },
      { tipo: 'narra', texto: 'Não vejo o dono da voz, mas sinto que ele se encontra em meio à escuridão, alguns passos à frente.' },
      { tipo: 'narra', texto: 'É de lá que vem sua voz rugosa.' },
      { tipo: 'narra', texto: 'Encarando-me com os olhos de uma fera invisível.' },
    ],
    perguntas: [
      {
        certa: 1,
        passos: [
          { tipo: 'fala', quem: 'voz', texto: 'Legado. Riqueza. Orgulho. Autoridade. Prestígio.' },
          { tipo: 'fala', quem: 'voz', texto: 'Qual dessas palavras define o verdadeiro monarca?' },
        ],
        opcoes: [
          {
            texto: 'Bom, isso seria o Legado.',
            resposta: [
              {
                tipo: 'fala',
                quem: 'voz',
                texto: 'Sim. Então você sabe. O Legado é o que forma todos os reis, imperadores e nobres menores. Sem ele, todos seriam apenas homens, sem herança alguma e vivendo apenas por si próprios. O Legado é o que muda isso, independentemente do status social.',
              },
            ],
          },
          { texto: 'Deve ser a Riqueza.', resposta: [{ tipo: 'fala', quem: 'voz', texto: 'Você errou. [Uma vela se apaga.]' }] },
          { texto: 'O Orgulho, sem sombra de dúvidas.', resposta: [{ tipo: 'fala', quem: 'voz', texto: 'Você errou. [Uma vela se apaga.]' }] },
          { texto: 'Autoridade. Não há nada mais importante.', resposta: [{ tipo: 'fala', quem: 'voz', texto: 'Você errou. [Uma vela se apaga.]' }] },
          { texto: 'Prestígio é o que move as pessoas.', resposta: [{ tipo: 'fala', quem: 'voz', texto: 'Você errou. [Uma vela se apaga.]' }] },
        ],
      },
      {
        certa: 5,
        passos: [
          { tipo: 'fala', quem: 'voz', texto: 'Mas quer saber de uma curiosidade?' },
          { tipo: 'fala', quem: 'voz', texto: 'Já houve um homem cujo sonho era forte o bastante para ir além do Legado.' },
          { tipo: 'fala', quem: 'voz', texto: 'Aquele que criou o primeiro Legado de sua família e se tornou o que chamaríamos de pioneiro.' },
          { tipo: 'fala', quem: 'voz', texto: 'Um homem cuja história oficial esqueceu e que agora considera uma fantasia...' },
          { tipo: 'fala', quem: 'voz', texto: 'Você o conhece?' },
        ],
        opcoes: [
          { texto: 'Não. Eu não o conheço.', resposta: [{ tipo: 'fala', quem: 'voz', texto: 'Não me admira. [Apaga uma vela.]' }] },
          {
            texto: 'Seria... um Anfitrião?',
            resposta: [
              { tipo: 'fala', quem: 'voz', texto: 'Um Anfitrião, sim, dentre outras coisas. Muitas coisas. Mas, ainda assim, nada disso. Nada disso mesmo. [Apaga uma vela.]' },
            ],
          },
          {
            texto: 'Talvez seja você.',
            resposta: [
              {
                tipo: 'fala',
                quem: 'voz',
                texto: 'Eu? Eu não poderia. Não sou mais do que uma memória vazia. Um fragmento daquilo que os homens viveram e que agora já não vivem mais. [Apaga uma vela.]',
              },
            ],
          },
          {
            texto: 'Eu. Acho que isso combina comigo.',
            resposta: [
              {
                tipo: 'fala',
                quem: 'voz',
                texto: 'Ah, o orgulho. Doce orgulho. Venenoso como uma serpente, mas tão lindo quanto suas escamas. Ele poderá ser sua lâmina, mas somente para derramar o próprio sangue e a própria carne. [Apaga uma vela.]',
              },
            ],
          },
          { texto: 'Ninguém.', resposta: [{ tipo: 'fala', quem: 'voz', texto: 'Sabedoria é uma qualidade inesperada em tão pouca idade. E indigna da maioria dos homens.' }] },
        ],
      },
      {
        certa: 5,
        passos: [
          { tipo: 'fala', quem: 'voz', texto: 'Parece que chegamos à melhor parte.' },
          { tipo: 'fala', quem: 'voz', texto: 'Complete a frase:' },
          { tipo: 'fala', quem: 'voz', texto: '“Encarei um espelho antigo…”' },
          { tipo: 'narra', texto: 'De onde isso vem?' },
          { tipo: 'narra', texto: 'O que lhe vem na mente é…' },
        ],
        opcoes: [
          {
            texto: 'O que vi não passava de ilusão.',
            resposta: [
              { tipo: 'fala', quem: 'voz', texto: 'Bom. Muito bom.' },
              { tipo: 'fala', quem: 'voz', texto: 'Pena que as poesias da vida são lindas... mas não servem para a morte. [Apaga uma vela.]' },
            ],
          },
          {
            texto: 'Era flor, rosa, coral. Mil coisas em uma só.',
            resposta: [
              { tipo: 'fala', quem: 'voz', texto: 'Bom. Muito bom.' },
              { tipo: 'fala', quem: 'voz', texto: 'Pena que as poesias da vida são lindas... mas não servem para a morte. [Apaga uma vela.]' },
            ],
          },
          {
            texto: 'Vi meu rosto de quando era {menino|menina}. Feliz, mas distante.',
            resposta: [
              { tipo: 'fala', quem: 'voz', texto: 'Bom. Muito bom.' },
              { tipo: 'fala', quem: 'voz', texto: 'Pena que as poesias da vida são lindas... mas não servem para a morte. [Apaga uma vela.]' },
            ],
          },
          {
            texto: 'Só enxerguei sombras presas ao corpo.',
            resposta: [
              { tipo: 'fala', quem: 'voz', texto: 'Bom. Muito bom.' },
              { tipo: 'fala', quem: 'voz', texto: 'Pena que as poesias da vida são lindas... mas não servem para a morte. [Apaga uma vela.]' },
            ],
          },
          { texto: 'Sem reflexo, somente uma casca.', resposta: [{ tipo: 'fala', quem: 'voz', texto: 'Então você sacrifica a parte interna para salvar a externa...' }] },
        ],
      },
    ],
    semVelas: [
      { tipo: 'narra', texto: 'Quando a última delas se apagou, não restou mais nada naquele salão além da escuridão pura, como antes.', palco: 'breu' },
      { tipo: 'narra', texto: 'E então...' },
      {
        tipo: 'narra',
        texto: 'Finalmente, dois pontos se acenderam na escuridão. Eram os olhos de um demônio, que me encarava com uma silhueta maior do que a de qualquer homem que eu já havia visto.',
        palco: 'olhos',
      },
      { tipo: 'narra', texto: 'Não demorou muito para que eu entendesse.' },
      { tipo: 'narra', texto: 'Aquele foi o meu fim.', palco: 'fim' },
    ],
    comVelas: [
      { tipo: 'narra', texto: 'Talvez eu tenha vacilado por um momento, mas ainda havia algo aceso na bandeja.' },
      { tipo: 'narra', texto: 'Aquele duelo, do qual pouco pude compreender, havia sido vencido por mim.' },
      { tipo: 'narra', texto: 'O que vai acontecer agora?' },
      { tipo: 'fala', quem: 'voz', texto: 'Vejo que você conseguiu triunfar.' },
      { tipo: 'fala', quem: 'voz', texto: 'Nunca me perdoarei pelo código que um dia escolhi seguir. Naquela época, ser justo parecia a coisa certa.' },
      { tipo: 'fala', quem: 'voz', texto: 'Continue seu caminho, Viajante. Não permita que nada neste mundo sombrio retire essa estranha vontade que {o|a} move.' },
      { tipo: 'fala', quem: 'voz', texto: 'E até logo. Quando nos encontrarmos novamente, eu e você não seremos os mesmos.' },
    ],
  },
}
