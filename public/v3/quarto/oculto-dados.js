/* DEVO v3 · o Caminho Oculto: textos do Rup (Guia 2; aprovado pelo dono em 31/12/2026, que pediu os acertos: sempre "você", tudo no presente). Lido por oculto-cena.js.
   Só a formatação muda, como em igreja-dados.js: os colchetes da narração viram itálico.
   n = narração · j = você fala · g = a criatura fala · e = aviso do Sistema · esc = escolha · palco = o que acontece na cena */
window.OCULTO_TXT = (() => {
  const TRANSFORMA = [
    { esc: ['Padre Erick, é você?', 'O que foi? Essa é uma área proibida?', 'Eu estou perdid{o|a}. Pode me ajudar?'] },
    { palco: 'quieto', n: 'Mas o sacerdote não responde.' },
    { n: 'Muito pelo contrário...' },
    { palco: 'prato', n: 'Ele solta o prato no chão, fazendo a vela se apagar em meio a faíscas irregulares.' },
    { palco: 'abraca', n: 'Na sequência, reúne as mãos próximas à barriga, abraçando a si próprio enquanto a coluna se curva para a frente.' },
    { n: 'Ele parece tremer de dor. Muita dor.' },
    { n: 'E, no segundo seguinte, o corpo dele começa...' },
    { palco: 'estremece', n: '...a estremecer.' },
    { palco: 'contorce', n: 'Carne, ossos e entranhas: tudo no sacerdote parece se contorcer ao mesmo tempo.' },
    { palco: 'costelas', n: 'Das costas dele, saltam quatro costelas, como espinhos laminados.' },
    { palco: 'alonga', n: 'Seus braços e pernas se alongam de maneira anormal, fazendo com que a cabeça e as costas colidam com o teto.' },
    { palco: 'chao', n: 'Suas mãos alcançam o chão, apenas para rachá-lo sob o peso do próprio corpo.' },
    { palco: 'derrete', n: 'E o rosto, antes tranquilo, começa a derreter como lava, revelando uma face vermelha e disforme.' },
    { palco: 'olhos', n: 'Uma face de aparência quase animalesca, cuja única característica preservada são os olhos esbugalhados, repletos de algo nefasto.' },
    { n: 'Instintivamente, você sabe.' },
    { n: 'Só existem duas opções nesta situação.' },
    { esc: [
      { t: 'Correr. [Viver]', acao: true, resp: [{ fim: 'corre' }] },
      { t: 'Ficar. [Morrer]', acao: true, resp: [
        { palco: 'besta', n: 'O sacerdote... Não. O monstro que está ali é completamente diferente de qualquer outra coisa que você já tenha visto em um Deadly Vote.' },
        { n: 'A cada respiração, emana a mais temível sensação de morte e um desejo insaciável por violência.' },
        { palco: 'pulsa', n: 'O mundo parece se tornar mais vermelho, pulsante e quente.' },
        { n: 'Então, da forma mais inesperada, aquela besta fala:' },
        { palco: 'agua', g: 'Água... Água... Água...' },
        { palco: 'erro', e: 'Erro.' },
        { fim: 'morre' },
      ] },
    ] },
  ];
  const TRAVESSIA = [
    { palco: 'entra', j: 'Hum?' },
    { j: 'O que é...?' },
    { palco: 'muda', n: 'Repentinamente, o ambiente parece mudar.' },
    { palco: 'estreita', n: 'As paredes de pedra ficam cada vez mais estreitas, e o número de velas começa a diminuir.' },
    { palco: 'para', n: 'Em algum momento, você percebe que há algo errado. Não é seguro aqui.', espera: true },
    { esc: [
      { t: 'Eu deveria voltar. [Ir embora]', acao: true, resp: [
        { palco: 'volta', n: 'Ao tentar virar para trás, você percebe que alguém vem em passos calmos e silenciosos.' },
        { n: 'À medida que se aproxima, aquela pessoa revela ser o sacerdote.' },
        { palco: 'perto', n: 'Ele segura um pratinho de prata com uma vela acesa em uma das mãos. Seu semblante é indiferente demais para ser considerado ocasional.' },
        { palco: 'encara', n: 'O sacerdote parece estranho. Como se houvesse algo por trás de seus olhos. Algo que observa você.', espera: true },
      ] },
      { t: 'Acho que vou continuar. [Continuar o caminho]', acao: true, resp: [
        { palco: 'segue', n: 'Você continua caminhando por mais alguns metros, sem encontrar sinais de ameaça.' },
        { palco: 'escada', n: 'Ao alcançar o ponto mais distante do caminho, nota o início de uma escadaria que desce para algum lugar.' },
        { n: 'Seria uma catacumba?' },
        { palco: 'congela', n: 'Mas, antes que consiga descobrir ou sequer caminhar até ela, seu corpo congela. O coração dispara.' },
        { palco: 'alguem', n: 'Há alguém por perto. Muito perto.' },
        { palco: 'perto', espera: true },
      ] },
    ] },
    ...TRANSFORMA,
  ];
  // quem já chegou ao Berço conhece o caminho: só as frases que marcam cada virada, sem as outras
  const linha = p => { for (const l of [TRAVESSIA, TRAVESSIA[5].esc[0].resp]) { const q = l.find(x => x.palco === p); if (q) return q } };
  const REPETE = [linha('entra'), linha('muda'), { palco: 'estreita' }, { palco: 'para', espera: true }, linha('volta'), { palco: 'perto', espera: true }, { palco: 'quieto' }, linha('prato'), { palco: 'abraca' }, linha('costelas'), linha('alonga'), { palco: 'chao' }, { palco: 'derrete' }, linha('olhos'), ...TRANSFORMA.slice(-2)];
  const NEVOA = [
    { n: 'Ela emana a mesma sensação da criatura de antes, embora de maneira mais branda.' },
    { n: 'Não há como fugir por ali agora.' },
  ];
  const LUGAR = [{ n: 'Trata-se de algum tipo de ponto ritualístico da Ordem Ortodoxa. Provavelmente abandonado... ou simplesmente utilizado por poucas pessoas.' }];
  const ACHOU = [{ j: 'Isso?!' }, { j: 'Essa língua é...' }];
  const PILHA = 'Parece que esse é o único livro que restou. Todos os outros foram queimados.', SEM_VOLTA = 'Não há como fugir por ali agora.';
  /* o livro. Os rituais ainda não acontecem: faltam as regras do Rup (o que se gasta, o que se ganha e o desenho de cada símbolo) */
  const CAPA = 'Rituais Proibidos e Suas Transformações';
  const PAGINAS = [
    { id: 'radiancia', n: 'Radiância', t: 'Alimente algo maior utilizando algumas de suas Cartas.', v: 'Cartas', alt: 'Desenho: alguém enorme comendo, sem olhos. Os dentes são cartas em branco, e uma pessoa pequena oferece mais uma.' },
    { id: 'ressurreicao', n: 'Ressurreição', t: 'Transforme um núcleo adquirido em um Núcleo\u00a0Corrompido.', v: 'núcleo', alt: 'Desenho: uma pessoa abraçada a um cavalo. A pessoa não tem cabeça; a do cavalo paira sobre a gola vazia. Na mão dela, um núcleo atravessado por uma lasca preta.' },
    { id: 'incorporacao', n: 'Incorporação', t: 'Absorva parte da força daqueles que se foram.', v: 'força', alt: 'Desenho: a metade superior do corpo de um homem de pé. Sob o chão, quatro mortos de cabeça para baixo; os pedaços que faltam neles estão no corpo do homem.' },
    { id: 'ego', n: 'Ego', t: 'Perca todo o seu tempo de uma única vez.', alt: 'A parte da página que mostraria o desenho foi arrancada. Um rosto sorridente aparece desenhado em um dos cantos restantes.', v: 'tempo' },
    { id: 'divinacao', n: 'Divinação', t: 'Adquira o conhecimento perdido.', v: 'conhecimento', alt: 'Desenho: duas mulheres abraçadas, rosto com rosto. Algo passa da boca da que já se foi para a que está viva e cria raiz dentro dela.' },
  ];
  return { TRAVESSIA, REPETE, NEVOA, LUGAR, ACHOU, PILHA, SEM_VOLTA, CAPA, PAGINAS };
})();
