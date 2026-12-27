/* DEVO v3 · "Uma visita no meio da noite" (o Galo vem à sua casa) — encenada na sala em pixel.
   Texto LITERAL do dono, o mesmo do jogo: lib/devo/dialogo/cenas/galo-casa.ts (fonte: docs/redesign/DIALOGOS-galo-salao.md).
   Só formatação: n = narração · j = você fala · p = você pensa · g = o Galo fala (nome: como aparece na caixa)
   e = aviso do Sistema · sis = janela do Sistema · esc = escolha (resp = o que vem depois daquela opção)
   destino = a linha do destino (neutro, ambos, seu, ordem, caos; null tira) · palco = o que acontece na sala.
   {o|a} = marcador de gênero do jogo (vale o do perfil). id e efeito = o nome do passo no servidor, que guarda a escolha e entrega. {tempo} = o tempo que o Galo transfere. */
window.VISITA_NOITE = (() => {
  const A = 'Anfitrião';
  const passos = [
    { palco: 'breu' },
    { n: 'Relações são complicadas' },
    { n: 'É difícil saber quando uma pessoa gosta ou não de alguém' },
    { n: 'Que bom que, no seu caso, você sempre sabe' },
    { n: '…' },
    { palco: 'chega', n: 'Som de porta abrindo' },
    { palco: 'portaAtras', j: 'Finalmente em casa.' },
    { j: 'Esse é o endereço que encontrei entre os meus pertences.' },
    { j: 'É, sem sombra de dúvidas…' },
    { id: 'casa', esc: ['Uma boa casa', 'Um apartamento adequado', 'Um cativeiro, completamente'] },
    { n: 'Ainda que você não se lembre de tudo, algumas memórias daquele lugar começam a se tornar cada vez mais naturais' },
    { id: 'relaxar', esc: ['Talvez eu possa relaxar agora que tudo passou.', 'Ainda não posso me desconcentrar. Estou pensativ{o|a}.', '…'] },
    { palco: 'senta', n: 'Talvez, depois de remoer os pensamentos por algumas horas, você finalmente comece a sentir sono' },
    { palco: 'escurece', n: 'Mesmo se não tiver deitado, a exaustão é grande demais para simplesmente continuar' },
    { palco: 'sonho', n: 'Sonhos confusos invadem sua mente' },
    { n: 'Um pesadelo parece querer chegar…' },
    { n: 'Só que…' },
    { palco: 'campainha', n: 'No meio da noite, a campainha toca' },
    { p: 'Que estranho. Alguém veio me visitar?' },
    { p: 'O que eu faço?' },
    { id: 'porta', esc: [{ t: 'Ir abrir a porta', acao: true }, { t: 'Ignorar', acao: true }, 'Vá embora'] },   // acao = um gesto, não uma fala
    { n: 'Independente do que eu pretendesse fazer, nada importou' },
    { palco: 'galoEntra', n: 'A porta se abriu sozinha. E com ela veio o surgimento da figura de um homem ruivo de terno' },
    { palco: 'revela', n: 'Um Anfitrião apareceu', espera: true },
    { palco: 'galoChega', g: 'E aí, pé de caju. Lembra de mim?', pose: 'malicia', nome: A },
    { id: 'lembra', esc: [
      { t: 'Não…', resp: [{ g: 'É mais burr{o|a} do que eu esperava!', pose: 'riso', nome: A }] },
      { t: 'Wilson?', resp: [{ g: 'Adoro aquela bola, mas não.', pose: 'desdem', nome: A }] },
      { t: 'Galo…?', resp: [{ g: 'Bingo! Aí sim. Pirulito!', pose: 'sorriso' }, { n: 'Galo transferiu {tempo} de tempo para você' }, { ganhou: true, palco: 'tempo', e: 'Tempo recebido · +{tempo}', cartao: { icone: 'tempo', rot: 'Tempo recebido', grande: '+{tempo}' } }] },   // o selo do jogo (cena-dialogo.tsx)
      { t: 'Cláudio…?', resp: [{ g: 'Nada mal, mas não.', pose: 'entediado', nome: A }] },
    ] },
    { g: 'Aqui é o Galo. Tipo Galo Capone. Cheguei pra fazer pirar de novo, sacou?', pose: 'confiante' },
    { g: 'Dessa vez eu vim ensinar, mas não é para você.', pose: 'piscadela' },
    { id: 'para-quem', esc: ['Não é para mim?', 'Não sei se entendi.', 'Outra pessoa…'] },
    { g: 'Shh… Cala a boquinha. Já vai começar. Deixa o "mano" ou a "mana" aí se concentrar.', pose: 'malicia' },
    { palco: 'luzPisca', n: 'A luz pisca' },
    { sis: { titulo: 'Sistema de Karma', pars: [
      'Karma é a consequência das ações de alguém impactando o próprio mundo como uma ressonância moral. No mundo comum, existe quem acredita nele e quem não. Já para um Record, karma é uma força objetivamente difícil de ignorar, pois demonstra sinais claros de que realmente existe.',
      'O karma parece estar intensamente ligado ao personagem. Ele pode ser adquirido por meio de diálogos e decisões importantes tomadas no decorrer de uma narrativa — mesmo que o personagem pessoal não saiba da sua existência ou do peso de suas ações.',
      'Cada laço e escolha feita sempre mudam o destino, afetando tanto relacionamentos quanto a impressão do mundo sobre quem age.',
    ] } },
    { destino: 'neutro', n: 'Seu karma é medido pela linha do destino' },
    { destino: 'ambos', n: 'Nenhum lado é puramente bom ou mal' },
    { destino: 'seu', n: 'Você começa com zero de karma, o que significa neutro' },
    { destino: 'ordem', n: 'A linha do destino sobe conforme seu personagem se direciona ao lado da ordem' },
    { destino: 'caos', n: 'E desce — podendo até ficar negativo — quando se move rumo ao caos' },
    { destino: 'ambos', n: 'Diferentes possibilidades aguardam aqueles que alcançam níveis relevantes de karma positivo e negativo' },
    { destino: null, g: 'Em suma, pé de caju, só significa que você deve pensar bem em como quer agir daqui em diante. Já que sempre vai ter alguém anotando suas boas ações… É como se o Papai Noel tivesse de olho, mas de verdade. Sacou?', pose: 'piscadela' },
    { id: 'papai-noel', esc: ['Você não disse literalmente nada.', '…'] },
    { g: 'Quem precisa saber, sabe.', pose: 'confiante' },
    { palco: 'galoInvade', n: 'Com um sorriso brilhante e andar de dono do mundo, ele começa a invadir a casa' },
    { palco: 'galoCozinha', n: 'Parece que o Galo vai até a cozinha buscar algo para comer' },
    { p: 'Eu deveria tirar uma dúvida importante antes que ele se vá como sempre fazem…' },
    { p: 'Mas qual?' },
    { id: 'duvida', esc: [
      { t: 'O que significa Capone?', resp: [{ palco: 'galoVolta', g: 'Não me lembro. Inventei agora…', pose: 'entediado' }] },
      { t: 'Por que Galo?', resp: [{ palco: 'galoVolta', g: 'Longa história, xuxu. Mas digamos que eu sou o melhor, sacou?', pose: 'confiante' }] },
      { t: 'Você come minhocas?', resp: [{ palco: 'galoVolta', g: 'Tô de jejum.', pose: 'desdem' }] },
      { t: 'Você sempre aparece e fica calado dizendo que tem alguém ouvindo, mas nunca vejo. Quem é?', resp: [{ palco: 'galoVolta', n: 'O Galo te ignora' }] },
      { t: 'Pode me ajudar de alguma forma?', resp: [{ palco: 'galoVolta', g: 'Ajuda isso, ajuda aquilo. Sempre a mesma coisa. E eu achando que você podia ser diferente… Chatice.', pose: 'irritado' }] },
    ] },
    { g: 'Escuta, Pé de Caju. [Ele tem uma lata de bebida na mão] Eu vou te dar o meu contato. Você pode ligar sempre que se sentir incapaz ou na solidão. Eu sou tanto na terapia quanto no romance.', pose: 'piscadela' },
    { id: 'contato', esc: ['Agradeço.', 'Dispenso.', 'Eu não nado por essas águas…'] },
    { g: 'Haha. Você não tem muita opção… Bem, tô indo.', pose: 'riso' },
    { efeito: 'contato-galo', e: 'Novo contato em Mensagens · O Galo', cartao: { icone: 'msg', rot: 'Novo contato · Mensagens', grande: 'O Galo' } },
    { palco: 'galoPorta', n: 'O Galo vai até a porta' },
    { g: 'Sabe onde me encontrar.', pose: 'confiante', espera: true },
    { palco: 'portaFecha', n: 'A porta se fecha' },
    { n: '…' },
    { p: 'Pelo menos ele se despediu.' },
  ];
  return { cena: 'galo-casa', titulo: 'Uma visita no meio da noite', passos };
})();
