/* DEVO v3 · Simon, o Carteiro: a primeira visita da Casa — encenada na sala em pixel.
   Texto LITERAL do Rup, o mesmo do jogo: components/v2/casa/visita-simon.ts (docs/redesign/v2/NOTAS-RUP-02-11.md, itens 6 e 7).
   Só formatação, como na visita da noite: o que lá vinha entre colchetes é narração (n) ou gesto (acao).
   op = o nome de cada resposta no servidor · so: 'o' = só quando a forma do perfil é a masculina (igual ao jogo) · longe = fala de fora da casa. */
window.VISITA_SIMON = (() => {
  const adeus = [
    { g: 'Agora estou indo embora. A mala já está lá fora. Vou te deixar. Te deixar… 🎶 Goodbye ❣️', pose: 'cantando' },
    { palco: 'simonSai', n: 'Fecho a porta.' },
    { n: 'Ele foi embora.' },
    { g: 'Te deixar... 🎶 [Muito baixo]', pose: 'cantando', longe: true },
    { j: 'Com certeza ele foi.' },
  ];
  const passos = [
    { palco: 'toca', n: 'Som de campainha' },
    { n: 'Tem alguém na porta.' },
    { j: 'Eu devo ir?' },
    { sis: { rot: 'Aviso', titulo: 'Sistema', pars: ['Sempre que sua campainha tocar ou você ouvir alguém batendo à porta, significa que há alguém esperando do lado de fora. Essa pessoa pode ser um NPC amigável, hostil ou simplesmente alguém em busca de informações. As possibilidades são praticamente infinitas, mas atender ou não é uma decisão inteiramente sua — e que deve ser tomada com cautela.'] } },
    { id: 'porta', esc: [
      { op: 'ignorar', t: 'Ignorar', acao: true, resp: [{ palco: 'toca', n: 'Depois de alguma insistência, a figura desconhecida parece ter ido embora.' }, { fim: 'ignorou' }] },
      { op: 'abrir', t: 'Abrir a porta', acao: true },
    ] },
    { palco: 'olho', n: 'Você se aproxima da porta e olha pelo olho mágico. A lente parece um tanto suja, tornando a imagem borrada, mas ainda é possível distinguir a presença de alguém do outro lado.' },
    { sis: { rot: '⚠️ Aviso', titulo: 'Sistema', pars: ['Sempre que receber uma visita e decidir atendê-la, você terá a oportunidade de observar o visitante pelo olho mágico da porta. Isso pode fornecer algumas pistas sobre quem está do outro lado, mas será necessário ter conhecimento suficiente para interpretá-las.'] } },
    { palco: 'simonPorta', n: 'A porta é aberta gradualmente.' },
    { n: 'Revelando uma figura surpreendentemente baixa, vestida com o uniforme de um carteiro.' },
    { n: 'Não. De uma carteira?' },
    { g: 'Olá! Você é {o novo morador|a nova moradora}, certo? Eu sou Simon, seu carteiro mais pontual!', pose: 'animado', espera: true },
    { so: 'o', g: 'E que pontual eu sou…', pose: 'malicia' },
    { g: 'Bem, aqui é o X, certo? Deve ser mesmo. É uma ótima casa... Você tem tanta sorte. Estou com inveja disso.', pose: 'sorriso' },
    { g: 'Já fazia algum tempo que eu sentia falta de entregar coisas por aqui. Que demais! Vamos ser bons amigos, que tal?', pose: 'animado' },
    { id: 'quem', esc: [
      { op: 'normal', t: 'Você é um carteiro normal ou...?', resp: [{ g: 'Haha! Calma. Eu sei da sua condição, mas não tenho relação nenhuma com essas coisas, não. Só conte comigo se o assunto for correspondências ou entregas, belê?', pose: 'nervoso' }] },
      { op: 'antigo', t: 'O que aconteceu com o antigo morador?', resp: [{ g: 'H-Hum... Eles não te contaram? Eu até poderia dizer, mas... Ah, tudo tem um preço.', pose: 'nervoso' }] },
    ] },
    { sis: { rot: 'Aviso', titulo: 'Sistema', pars: ['Simon pode oferecer informações em troca de uma quantia de tempo.', 'Aceitar ou não suas condições é uma escolha sua. As informações que ele fornece não são exatamente essenciais, portanto, não há problema algum em ignorá-lo sempre que desejar. Ainda assim, conhecer alguns detalhes interessantes pode fazer a diferença para aqueles que gostam de aproveitar todas as oportunidades.'] } },
    { id: 'preco', esc: [
      { op: 'quanto', t: 'Quanto você quer?', resp: [
        { g: 'Essa primeira vai ser por conta da casa! Que tal? Em troca, escolha sempre os meus serviços antes dos da concorrência...', pose: 'malicia' },
        { g: 'O antigo morador era um homem alto que vivia usando roupas amarelas. Acho que ele comentou uma vez que gostava de pintar quadros e porcelanato. É uma pena que aquele balde enorme tenha caído na cabeça dele durante seus serviços valorosos.', pose: 'sorriso' },
        { g: 'Dizem que o balde era tão pesado que o impacto parecia até um tiro de escopeta na nuca. E isso vindo de um colega da Companhia, quando ele menos esperava! Coitado... Imagine se esse tivesse sido mesmo o caso? Eu é que não gostaria de morrer assassinado pela própria Corporação que tanto me alimentou...', pose: 'malicia' },
      ] },
      { op: 'nao', t: 'Não, {obrigado|obrigada}.', resp: [{ g: 'H-Hein?! Tsk. Que pena...', pose: 'irritado' }] },
    ] },
    { g: 'Bom, esqueça isso. Quem sabe ele não deixou alguma coisa útil por aqui? Talvez até tenha virado um fantasma que assombra a casa... Tente dar uma conferida depois. Ou quer uma ajudinha?', pose: 'sorriso' },
    { n: 'Simon parece interessado em entrar na casa para procurar pertences do antigo morador. Permitir que um estranho entre pode ser arriscado.' },
    { j: '“O que devo fazer?”' },
    { id: 'entrar', esc: [
      { op: 'frieza', t: 'Não é uma boa ideia.', resp: [{ g: 'Uau. Que frieza!', pose: 'surpreso' }] },
      { op: 'entra', t: 'Você é bem-vindo. Entre.', resp: [
        { g: 'Tá, tá. Eu vou embora, entã... Hein? Sério mesmo?', pose: 'surpreso' },
        { g: 'Haha! Então tá! Vamos lá!', pose: 'animado' },
        { palco: 'simonEntra', n: 'Simon entra na casa com passos silenciosos, suas perninhas mal fazendo barulho pelo chão. Ele parece bastante interessado e começa a vasculhar todos os armários, inclusive aqueles que pedi expressamente para não mexer...' },
        { palco: 'simonVolta', g: 'Bom... Terminamos. Eu tentei. [Suspiro]', pose: 'decepcionado', espera: true },
        { n: 'Simon olha para mim da entrada. Parece um tanto decepcionado com o resultado pouco satisfatório da nossa investigação.' },
        { g: 'Aquele maldito deixou apenas um guarda-chuva... Isso é tão triste!', pose: 'decepcionado' },
        { g: 'Bem, agora ele é seu. Use como bem entender. Ainda é uma herança, talvez... Será que isso lhe concede algum valor?', pose: 'sorriso' },
        { g: 'Se não quiser, que tal me dar?', pose: 'malicia' },
        { id: 'guarda', esc: [
          { op: 'deu', t: 'Oferecer o guarda-chuva', acao: true, resp: [{ g: 'Woow. Obrigadinho…', pose: 'animado' }] },
          { op: 'ficou', t: 'Ficar com o guarda-chuva', acao: true, resp: [{ g: 'Acho que não.', pose: 'irritado' }] },
        ] },
      ] },
    ] },
    ...adeus,
  ];
  return { quem: 'simon', nome: 'Simon', titulo: 'Simon, o carteiro', passos };
})();
