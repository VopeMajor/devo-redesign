/* DEVO v3 · "Uma visita no meio da noite" (o Galo vem à sua casa) — encenada na sala em pixel.
   Texto LITERAL do dono, o mesmo do jogo: lib/devo/dialogo/cenas/galo-casa.ts (fonte: docs/redesign/v3/VISITA-GALO-dono.md, 28/12).
   Só formatação: n = narração · j = você fala · p = você pensa · g = o Galo fala (nome: como aparece na caixa)
   e = aviso do Sistema · sis = janela do Sistema · esc = escolha (resp = o que vem depois daquela opção)
   destino = a linha do destino (neutro, ambos, seu, ordem, caos; null tira) · palco = o que acontece na sala.
   {o|a} = marcador de gênero do jogo (vale o do perfil). id e efeito = o nome do passo no servidor, que guarda a escolha e entrega. {tempo} = o tempo que o Galo transfere. */
window.VISITA_NOITE = (() => {
  const A = 'Anfitrião';
  const passos = [
    { palco: 'breu' },
    { n: 'Relações são complicadas.' },
    { n: 'É difícil saber quando alguém gosta ou não de você.' },
    { n: 'Que bom que, no seu caso, você sempre sabe.' },
    { n: '…' },
    { palco: 'chega', n: 'Som de porta se abrindo.' },
    { palco: 'portaAtras', j: 'Finalmente em casa.' },
    { n: 'É, sem sombra de dúvidas...' },
    { id: 'casa', esc: ['Uma boa casa.', 'Qualquer coisa.', 'Um cativeiro. Completamente.'] },
    { n: 'Ainda que você não se lembre de tudo, algumas memórias daquele lugar começam a parecer cada vez mais naturais.' },
    { id: 'relaxar', esc: ['Talvez eu possa relaxar agora que tudo passou.', 'Ainda não posso baixar a guarda. Tenho muita coisa em que pensar.', '...'] },
    { palco: 'senta', n: 'Talvez, depois de remoer os próprios pensamentos por algumas horas, você finalmente comece a sentir sono.' },
    { palco: 'escurece', n: 'Mesmo que ainda não tenha se deitado, a exaustão é grande demais para permitir que continue acordado.' },
    { palco: 'sonho', n: 'Sonhos confusos começam a invadir sua mente.' },
    { n: 'Um pesadelo parece estar prestes a surgir...' },
    { n: 'Só que...' },
    { palco: 'campainha', n: 'No meio da noite, a campainha toca.' },
    { p: 'Que estranho. Alguém veio me visitar?' },
    { p: 'O que eu faço?' },
    { id: 'porta', esc: [{ t: 'Ir abrir a porta.', acao: true }, { t: 'Ignorar.', acao: true }, 'Vá embora!'] },   // acao = um gesto, não uma fala
    { n: 'Independentemente do que eu pretendesse fazer, nada disso importou.' },
    { palco: 'galoEntra', n: 'A porta se abriu sozinha. E, junto dela, surgiu a figura de um homem ruivo, trajando um terno.' },
    { palco: 'revela', n: 'Um Anfitrião havia aparecido.', espera: true },
    { palco: 'galoChega', g: 'E aí, pé de caju! Lembra de mim?', pose: 'malicia', nome: A },
    { id: 'lembra', esc: [
      { t: 'Não...', resp: [{ g: 'É mais burr{o|a} do que eu esperava!', pose: 'riso', nome: A }] },
      { t: 'Wilson?', resp: [{ g: 'Adoro aquela bola, mas não.', pose: 'desdem', nome: A }] },
      { t: 'Galo...?', resp: [{ g: 'Bingo! Aí, sim! Pirulito!', pose: 'sorriso' }, { n: 'O Galo transferiu {tempo} de tempo para você.' }, { ganhou: true, palco: 'tempo', e: 'Tempo recebido · +{tempo}', cartao: { icone: 'tempo', rot: 'Tempo recebido', grande: '+{tempo}' } }] },   // o selo do jogo (cena-dialogo.tsx)
      { t: 'Cláudio...?', resp: [{ g: 'Nada mal, mas não.', pose: 'entediado', nome: A }] },
    ] },
    { g: 'Aqui é o Galo. Tipo Galo Capone! Cheguei pra fazer você pirar de novo, sacou?', pose: 'confiante' },
    { g: 'Dessa vez, eu vim ensinar uma coisa. Mas não é pra você.', pose: 'piscadela' },
    { id: 'para-quem', esc: ['Não é para mim?', 'Não sei se entendi.', 'Outra pessoa...?'] },
    { g: 'Shhh... Cala a boquinha. Já vai começar. Deixa o mano ou a mana aí se concentrar.', pose: 'malicia' },
    { palco: 'luzPisca', n: 'A luz pisca.' },
    { sis: { titulo: 'Sistema de Karma', pars: [
      'O Karma representa as consequências das ações de um indivíduo sobre o mundo, como uma espécie de ressonância moral. No mundo comum, há quem acredite em sua existência e quem a considere mera superstição. Para um Record, entretanto, o Karma é uma força objetivamente difícil de ignorar, pois existem evidências claras de que ele realmente existe.',
      'O Karma está intimamente ligado ao personagem e pode ser adquirido por meio de diálogos, decisões importantes e escolhas realizadas ao longo de uma narrativa — mesmo quando o próprio personagem desconhece sua existência ou a verdadeira dimensão de suas ações.',
      'Cada vínculo estabelecido e cada decisão tomada podem alterar o curso do destino, afetando tanto os relacionamentos quanto a maneira como o mundo percebe aquele que age.',
    ] } },
    { destino: 'neutro', n: 'Seu Karma é representado pela Linha do Destino.' },
    { destino: 'ambos', n: 'Nenhum dos lados é inteiramente bom ou mau.' },
    { destino: 'seu', n: 'Você começa com zero de Karma, o que representa um estado neutro.' },
    { destino: 'ordem', n: 'A Linha do Destino sobe conforme seu personagem se aproxima do lado da Ordem.' },
    { destino: 'caos', n: 'E desce conforme ele se aproxima do Caos, podendo alcançar valores negativos.' },
    { destino: 'ambos', n: 'Diferentes possibilidades aguardam aqueles que alcançam níveis significativos de Karma positivo ou negativo.' },
    { destino: null, g: 'Em suma, pé de caju, isso só significa que você deve pensar bem antes de decidir como vai agir daqui pra frente. Afinal, sempre tem alguém anotando suas boas ações...', pose: 'confiante' },
    { g: 'É como se o Papai Noel estivesse de olho em você. Só que de verdade. Sacou?', pose: 'piscadela' },
    { id: 'papai-noel', esc: ['Você não disse literalmente nada.', '...'] },
    { g: 'Quem precisa saber, sabe.', pose: 'confiante' },
    { palco: 'galoInvade', n: 'Com um sorriso radiante e o andar de quem se considera dono do que pisa, ele começa a invadir a casa como se tivesse sido convidado.' },
    { palco: 'galoCozinha', n: 'Pelo visto, o Galo está indo até a cozinha procurar alguma coisa para comer.' },
    { p: 'Eu deveria tirar uma dúvida importante antes que ele vá embora, como esses sempre fazem...' },
    { p: 'Mas qual?' },
    { id: 'duvida', esc: [
      { t: 'O que significa Capone?', resp: [{ palco: 'galoVolta', g: 'Não me lembro. Inventei agora...', pose: 'entediado' }] },
      { t: 'Por que Galo?', resp: [{ palco: 'galoVolta', g: 'Longa história, xuxu. Mas digamos que eu sou o melhor, sacou?', pose: 'confiante' }] },
      { t: 'Você come minhocas?', resp: [{ palco: 'galoVolta', g: 'Tô de jejum.', pose: 'desdem' }] },
      { t: 'Você sempre aparece, fica dizendo que tem alguém ouvindo e nunca explica nada. Eu nunca vejo ninguém. Quem é?', resp: [{ palco: 'galoVolta', n: 'O Galo ignora você.' }] },
      { t: 'Pode me ajudar de alguma forma?', resp: [{ palco: 'galoVolta', g: 'Ajuda isso, ajuda aquilo... Sempre a mesma coisa! E eu aqui, achando que você podia ser diferente... Que chatice.', pose: 'irritado' }] },
    ] },
    { p: 'Esse cara nunca diz algo útil?' },
    { g: 'Escuta, pé de caju.', pose: 'malicia' },
    { palco: 'lata', n: 'Ele está segurando uma lata de bebida.' },
    { g: 'Vou te passar meu contato. Pode me ligar sempre que se sentir incapaz ou sozinh{o|a}. Eu sou bom tanto na terapia quanto no romance.', pose: 'piscadela' },
    { id: 'contato', esc: ['Agradeço.', 'Dispenso.', 'Eu não nado por essas águas...'] },
    { g: 'Hahaha! Você não tem lá muita opção...', pose: 'riso' },
    { id: 'opcao', esc: ['...', 'Perdão?', 'Uau.', 'Por mim tudo bem.'] },
    { g: 'Eh, tô indo!', pose: 'sorriso' },
    { efeito: 'contato-galo', e: 'Novo contato em Mensagens · O Galo', cartao: { icone: 'msg', rot: 'Novo contato · Mensagens', grande: 'O Galo' } },
    { palco: 'galoPorta', n: 'O Galo caminha até a porta.' },
    { g: 'Sabe onde me encontrar, não é? Olhe para o céu. Adeus.', pose: 'confiante', espera: true },
    { palco: 'portaFecha', n: 'A porta se fecha.' },
    { n: '…' },
    { p: 'Pelo menos ele se despediu' },
  ];
  return { cena: 'galo-casa', titulo: 'Uma visita no meio da noite', passos };
})();
