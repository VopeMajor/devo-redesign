/* DEVO v3 · O Retorno à Catedral (Rup, Guia 3): falas LITERAIS, lidas por retorno.js. Chaves {o|a} seguem o gênero do personagem; X é o nome dele.
   n = narração · p = você pensa · g = alguém fala (quem; nome: como aparece; longe: só a voz) · e = aviso do Sistema · palco = o que acontece.
   Várias respostas à mesma escolha: sai uma, por sorteio; só as explicações do Erick vêm em ordem. adulto = a pessoa declarou 18 anos ou mais:
   sem isso, as falas insinuantes (marcadas com A) não aparecem, e nada entra no lugar delas. */
window.RETORNO_TXT = (() => {
  const Q = '???';
  const NAO = 'Visitar a Catedral agora não parece ser uma boa ideia.';
  const PLACA = 'Por motivos de força maior, a Catedral não estará funcionando por tempo indeterminado.';
  const carta = nome => ({
    abre: `{Prezado|Prezada}, ${nome}.`,
    corpo: [
      'Lamentamos o terrível mal-entendido que a atitude de nosso Bispo Erick Zorak possa ter causado na última semana. Gostaríamos de ressaltar que tal comportamento não é admissível dentro de nossos domínios e que essa situação poderá ser resolvida rapidamente com sua vinda à Catedral.',
      'Já conversamos com o Bispo e tomamos as devidas medidas disciplinares.',
      'Por favor, desejamos resolver o assunto brevemente. Compareça o mais rápido possível.',
    ],
    ass: 'Ass.: Alta Cúpula, Ordem Ortodoxa',
  });
  function roteiro(nome, adulto) {
    const A = (...l) => adulto ? l : [], um = l => l[Math.floor(Math.random() * l.length)];
    const c = (g, pose = 'sorriso', x = {}) => ({ g, quem: 'cerise', nome: 'Cerise', pose, ...x }), z = (g, pose = 'neutro', x = {}) => ({ g, quem: 'erick', nome: 'Erick Zorak', pose, ...x });
    const CHEGA = [
      { p: '“A igreja parece ter sido fechada depois do que aconteceu comigo...”' },
      { p: '“Mas isso já faz alguns dias. Onde estará o sacerdote?”' },
      { p: '“E quem me enviou aquela carta, nesse caso?”' },
      { palco: 'surge', n: 'Ao olhar para a esquerda, eu percebo.' },
      { n: 'Há uma pessoa se aproximando de mim, sem sequer tentar passar despercebida.' },
      { palco: 'figura', n: 'É uma mulher de cabelos cor de vinho-púrpura, presos em um rabo de cavalo, com algumas mechas soltas e pontas verdes emoldurando o rosto.', espera: true },
      { n: 'Ela veste um terno mandarim rosa com botões verdes, um chapéu no estilo fedora e carrega uma maleta de couro de crocodilo na mão esquerda, que não parece pesar pouco.' },
      { n: 'No pescoço, há uma tatuagem de cobra que se estende até a orelha esquerda.' },
      { n: 'Sua pele é branco-rosada, os cílios são longos e os lábios estão cobertos por um batom suave.' },
      { n: 'Há ainda três pintas no canto da bochecha direita, perfeitamente alinhadas em um belo triângulo.' },
      { n: 'Qualquer um poderia dizer que ela é extremamente bonita e digna de ser modelo. Ainda mais por ser tão alta quanto um homem europeu de estatura média.' },
      { n: 'Ou talvez aquilo fosse culpa dos saltos altos amarelos, que em nada combinavam com o restante da roupa.' },
      { n: 'Mesmo sem conseguir enxergar seus olhos, soube que ela representava perigo. Um tipo muito diferente daquele ao qual estava acostumad{o|a}.' },
      ...A({ n: 'Um perigo atraente.' }),
      { palco: 'para', ...c('Olá. É uma honra finalmente poder te conhecer. Eu sou Cerise. Cerise do Espectro.', 'sorriso', { nome: Q }), espera: true },
      { esc: [
        { t: 'Espectro?', resp: [um([c('Sim. Esse é o nome do meu Clã. Eu sou um Legado.'), c('Você não sabe o que significa?', 'surpresa'), c('[Ri docemente.]', 'riso'), c('Então você ainda tem muito o que aprender, docinho.')])] },
        { t: 'Não quero comprar nada.', resp: [c('Vai se arrepender de ter dito isso.', 'ameaca')] },
        { t: '[Apresentar-se]', acao: true, resp: [um([c('Bom, bom. Essa é uma ótima forma de falar.'), c('Você tem muita presença. Eu gosto disso.')])] },
      ] },
    ];
    const AMEACA = [
      { marco: 1, ...c('Meu bem, que tal conversarmos em outro lugar?') },
      { n: 'Embora ela pareça apenas amigável, existe algo naquela atmosfera que torna a ideia desconfortável. Ou até assustadora.' },
      { palco: 'bruce', n: 'Quando olho um pouco mais além dela...' },
      { n: 'Entendi agora.' },
      { n: 'Percebo que existe alguém parado no fim da calçada.' },
      { n: 'É um homem vestindo um chapéu verde e um terno zoot branco e comprido, com botões escuros. Um homem tão alto que sua cabeça quase alcança um dos letreiros das lojas.' },
      { n: 'Nunca vi ninguém tão monstruoso e imponente. E sequer consigo enxergar seu rosto devido à sombra projetada pelo chapéu.' },
      { palco: 'fumaca', n: 'Só consigo notar a fumaça que escapa de sua boca, onde repousa um charuto.' },
      { palco: 'volta', ...c('Oh?', 'surpresa') },
      c('O que foi?', 'surpresa'),
      c('Ficou com medo? [Sorri.]'),
      { esc: [
        ...['Talvez.', 'Um pouquinho.'].map(t => ({ t, resp: [um([c('Não tenha medo, docinho.'), c('Aquele é o Bruce. Ele é um amigo. Tem um bom coração.')])] })),
        { t: 'Medo? Do quê?', resp: [um([c('Haha. Entendi...', 'riso'), c('Que bom saber. Você é corajos{o|a}, então.'), ...A(c('Eu adoro isso. É tão viril.'))])] },
      ] },
      { esc: ['Isso está estranho.', 'Foi mal. Tenho mais o que fazer.', 'O que você quer?'] },
      c('Ah...', 'suspiro'),
      c('Acho que você não entendeu.', 'contrariada'),
      c('Certo. Vou mudar um pouco a abordagem.', 'ameaca'),
      { palco: 'perto', n: 'Cerise se aproxima um passo.' },
      { n: 'Sentir o aroma doce de seu perfume invadir minhas narinas é inevitável.' },
      ...A({ n: 'Ela está muito perto. Sua respiração aquece minha orelha, sem qualquer pudor.' }, { n: 'Mas, quando abre a boca para falar...' }, { n: 'As indecências que tem a dizer não são nada agradáveis.' }),
      { palco: 'arma', n: 'Há um estalo instantâneo.' },
      { n: 'Ao olhar para baixo, consigo enxergar o cano de uma arma pressionado contra meu abdômen.' },
      c('Você vem comigo, favorit{o|a} D\'Eles.', 'ameaca'),
      c('Eu, você e o Bruce. Vai ser muito divertido, não acha?' + (adulto ? ' Uma aventura a três.' : '')),
      ...A(c('Me diz: já teve esse tipo de experiência?')),
      { esc: [
        ...A({ t: 'Sua puta!', resp: [um([c('Calminha aí, docinho.', 'ameaca'), c('Economize as palavras...', 'ameaca'), c('Não vai querer ficar sem criatividade na hora H. É uma chatice ficar repetindo sempre a mesma coisa.')])] }),
        { t: 'Uma arma não pode matar um Record.', resp: [um([c('Uma arma, não. Mas um Artefato? Vai dormir tempo o bastante para morrer sem se regenerar.', 'ameaca'), c('Eu não tentaria a sorte se tivesse menos de duzentas horas no seu lugar.', 'ameaca'), c('Minha "Helena" já cuidou de muitos que pensavam dessa forma ignorante. Você seria apenas mais um nome na minha lista tatuada, docinho.')])] },
        { t: 'Você me enganou!', resp: [um([c('Desculpe, mas o que você pensou que ia acontecer?', 'riso'), ...A(c('Bom, se você se comportar direitinho, talvez ainda possamos nos divertir.'))])] },
      ] },
      c('Então, o que acha?'),
      ...A(c('Pode ser sua última chance de ficar a sós com uma mulher. Eu posso até pedir para o Bruce sair quando começarmos. [Ri.]', 'riso')),
      { esc: ['Okay, tô dentro.', 'Foda-se. Não vou fazer o que você quer se não me falar primeiro.', 'Me erra. Está se achando demais.'].map(t => ({ t, acao: true })) },   // é interrompido antes de conseguir falar
    ];
    const CORVO = [
      { marco: 2, palco: 'voz', g: 'Não será dessa vez, Cerise.', quem: 'erick', nome: Q, longe: true },
      { n: 'A voz que escuto é familiar.' },
      { n: 'Ela vem de trás. É a voz de um homem. Mas não, não pode ser.' },
      { palco: 'vira', n: 'Esse homem é...' },
      { ...c('Que azar... [Ri.] Olá, corvo.', 'riso'), espera: true },
      { esc: [
        { t: 'Você!', resp: [z(`Olá, ${nome}.`)] },
        { t: 'Como voltou ao normal?', resp: [z('...', 'suspiro')] },
        { t: 'Você é mesmo o Erick?', resp: [z('Pergunta complicada. Falamos sobre isso depois.', 'suspiro')] },
      ] },
      z('Embora eu tenha muito pelo que me desculpar, preciso avisar à senhorita do Espectro que o uso da violência não é admissível nos limites da Catedral.', 'observando'),
      c('Limites da Catedral? [Ri esporadicamente.] Querido, nós estamos na rua. Me dá um desconto...', 'riso'),
      z('Este bairro está dentro dos limites da Catedral. Enquanto eu for seu protetor, essa atitude será condenada.', 'decepcionado'),
      c('...', 'contrariada'),
      c('Ah, sério?', 'contrariada'),
      z('Você entendeu? Avise também ao seu capanga.', 'observando'),
      { palco: 'guarda', ...c('Hey, entendi. Não precisa repetir. Eu já entendi.', 'contrariada') },
      { palco: 'encara', n: 'Cerise se vira na minha direção. Ela sorri exatamente como antes.' },
      c('Docinho, o que acha de vir comigo mesmo assim? Por vontade própria. Prometo que vai—'),
      z('Talvez outro dia, Lady Espectro.', 'observando'),
      c('Droga, corvo. Não responda por {ele|ela}. {O garoto|A garota} tem língua, sabia?', 'contrariada'),
      z('Cerise, estou avisando: é melhor não me testar. Ando muito... agitado.', 'decepcionado'),
      c('Bom, bom. [Suspira.] Então tudo bem.', 'suspiro'),
      { palco: 'chapeu', ...c('Só não confunda isso com um adeus, docinho. É apenas um até logo.') },
      z('...', 'observando'),
      c('Nos vemos por aí. Os dois.' + (adulto ? ' Com ou sem roupa.' : '')),
    ];
    const perguntas = [
      { t: 'O que ela quer?', r: ['Difícil dizer. Provavelmente tem algo a ver com sua afinidade espiritual.', 'Antes que pergunte: quanto menos souber sobre isso, melhor será para você. Se seu talento for realmente tão alto quanto estão suspeitando, Cerise será o menor dos seus problemas.'] },
      { t: 'Ela usou as palavras Clã e Legado. O que isso significa?', r: ['Você deve saber que a Ordem Ortodoxa é a combinação de uma série de famílias de renome e pequenas organizações do passado que ruíram, em sua maioria, com o passar dos séculos e o avanço contínuo da Companhia.', 'No passado, esses Clãs eram alguns dos grupos mais poderosos que controlavam o mundo pelas sombras. Hoje, unem suas forças apenas para não serem devorados pela Companhia de Despertados.', 'O Clã do Espectro Fantasma é apenas um dos muitos clãs e famílias do passado. E, mesmo quando comparado a outros que ainda existem, não lhes restou muito.', 'Cerise, uma Legado, é provavelmente o último membro útil do Clã do Espectro Fantasma.', 'E "Legado" é como chamam os membros dessas famílias que conseguiram se tornar Records. As diferenças são mínimas.'] },
      { t: 'O que posso fazer para lidar com isso?', r: ['Por enquanto, apenas viva normalmente. Caso ela se torne agressiva, tente agradá-la. Tempo, Cartas, favores... Tudo isso pode evitar problemas maiores. Não vai querer mais gente atrás de você.'] },
    ];
    const menu = l => ({ esc: l.map(q => { const resto = l.filter(o => o !== q); return { t: q.t, resp: [...q.r.map((g, i) => z(g, i % 2 ? 'observando' : 'neutro')), ...(resto.length ? [menu(resto)] : [])] } }) });
    const BISPO = [
      { marco: 3, palco: 'vaiEmbora', n: '…' },
      { n: 'Parece que Cerise decidiu ir embora com Bruce, seu "capanga".' },
      { palco: 'sos', n: 'De alguma forma, fui salv{o|a} pelo Bispo...' },
      { n: 'Mas será que {salvo|salva} é mesmo a palavra certa?' },
      { esc: [
        { t: 'Obrigad{o|a}. Eu te devo uma.', resp: [z('Eu apenas estou pagando pelos meus atos.')] },
        { t: 'Essa foi por pouco.', resp: [z('Sim. Você nem imagina a sorte que teve por eu ter vindo justamente hoje.')] },
        { t: 'Eu não pedi a sua ajuda.', resp: [z('E nem precisa.', 'sorriso')] },
      ] },
      z('Escute, mesmo que ela tenha ido embora agora, isso não significa que você estará livre dos tentáculos dela.', 'observando'),
      z('Cerise é uma mulher perigosa. Ela pode te localizar em qualquer lugar, bastando sentir seu cheiro uma única vez. É como um cão farejador.', 'observando'),
      z('Acha que ela chegou perto o bastante para fazer isso?', 'interessado'),
      { esc: ['Não.', 'Talvez. [Tosse.]', 'Sim.'] },
      z('Seja como for, isso muda tudo. Ela aparecerá cedo ou tarde... Mas duvido que te mate. Prepare-se.', 'suspiro'),
      { n: 'Todas essas dúvidas podem ser esclarecidas.' },
      menu(perguntas),
      { esc: ['Então estou ferrad{o|a}.', 'Vai me proteger?', 'Eu lido com isso sozinh{o|a}.'] },
      z('Mesmo se não for o caso: Eu lamento, mas não posso cuidar de você além disso. Só consigo te proteger quando estiver na Catedral. Além disso, estará sob o domínio de outros... E, falando principalmente da Ordem Ortodoxa, muitos tentarão te matar.', 'suspiro'),
      { n: '…' },
      z('O problema daquele dia...', 'suspiro'),
      { esc: ['...', 'Não precisa falar.', 'Você quase me matou.'] },
      z('Irei falar.'),
      z('Não posso simplesmente colocar a culpa nisso, mas, quanto mais você avançar neste mundo sombrio, mais segredos serão revelados a você e mais arriscadas as coisas se tornarão.', 'observando'),
      z('Fiz muitos votos para proteger os segredos da Ordem Ortodoxa, e você acabou descobrindo um deles.', 'decepcionado'),
      z('É incontrolável. Sou obrigado a tentar te matar nessas situações. Fiz um voto. Sou um servo. Então, não confie em mim. Nem em ninguém.', 'decepcionado'),
      z('Posso apenas dizer que, como você escapou daquela vez, agora tem minha bênção para utilizar o Berço Ritualístico.', 'convite'),
      z('Só esteja ciente de que tudo isso vai muito além do que você imagina.', 'observando'),
      { palco: 'portoes', n: 'Logo após explicar tudo, o Bispo se despede e caminha em direção aos portões da Catedral.' },
      { n: 'É um pouco frustrante que algumas coisas continuem sem resposta...' },
      { p: '“Mas pelo menos estou segur{o|a}. Por enquanto.”' },
      { palco: 'salva', e: 'Berço Ritualístico desbloqueado.', cartao: { icone: 'igreja', rot: 'Notificação', grande: 'Berço Ritualístico desbloqueado.' } },
      { n: 'Agora é possível visitar o templo e suas catacumbas normalmente.' },
      { n: 'Contanto que não saia dos limites do Berço Ritualístico e da Catedral comum, o Bispo Erick não tentará te matar.' },
      { e: 'Você conheceu um novo NPC.', cartao: { icone: 'vinculo', rot: 'Notificação', grande: 'Você conheceu um novo NPC.' } },
      { e: 'Você conheceu Cerise do Espectro, a Última Filha dos Cintilantes.', cartao: { icone: 'vinculo', rot: 'Notificação', grande: 'Você conheceu Cerise do Espectro, a Última Filha dos Cintilantes.' } },
    ];
    return [CHEGA, AMEACA, CORVO, BISPO];   // um pedaço por marco: sair no meio volta ao começo do pedaço
  }
  return { NAO, PLACA, carta, roteiro };
})();
