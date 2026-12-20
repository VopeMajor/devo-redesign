/* DEVO v3 · as conversas com o Galo na sala.
   Texto LITERAL do dono: docs/redesign/v3/dono/GALO-dialogos-dono.md ("Possibilidade 01" a "10").
   Só formatação: cada linha vira um passo — g (o Galo fala), j (você fala), n (narração, o que vinha entre colchetes
   numa linha só), e (aviso do Sistema: os efeitos entre colchetes), vai (segue para a continuação).
   Colchetes no meio de uma fala ("[pisca]") ficam como estão: a caixa mostra como rubrica, sem a boca mexer.
   As escolhas do jogador são ditas por você antes da resposta do Galo. Nesta prova os efeitos só aparecem; nada é salvo. */
window.GALO_CONVERSAS = (() => {
  const EF = '+40 Karma Positivo | Essência de Afinidade do Galo: Baixa';
  const C = {
    p01: {
      abre: [{ g: 'Hum, que foi?' }, { n: 'Galo parece curioso com a aproximação repentina. Ele sempre é amigável, e parecia estar cuidando do seu cabelo agora.' }, { j: '“O que devo dizer?”' }],
      escolhas: ['Perdão. Eu esbarrei em você sem querer… já vou indo.', 'Eu vim até aqui porque queria te contar algo…', 'Me esqueci.'],
      resp: [
        [{ g: 'Ah, foi é?' }, { g: 'Tá bom então, bananal. Sai fora.' }],
        [{ g: 'Quê? Olha, eu tenho que te avisar: não sou bom com relacionamentos sérios. Minha ex dizia que eu sou muito irrespon…' }, { vai: 'p01cabelo' }],
        [{ g: 'Você não tem idade pra ter Alzheimer… tem?' }],
      ],
    },
    p01cabelo: {
      escolhas: ['Você não tem vergonha de usar esse corte de cabelo ridículo com essa idade?', 'Como você consegue manter o cabelo assim? É algum tipo de shampoo novo ou só genética?', 'Você pode ir embora?'],
      resp: [
        [{ g: 'Quê?! O meu cabelo está completamente normal! Como você ousa… verme, sai da minha frente!' }],
        [{ g: 'Haha. Então você notou, pé de caju?' }, { g: 'Eu sempre soube que seus olhos não eram ruins. Continua assim… você tem futuro. Vou te passar o que eu uso.' }, { e: EF }],
        [{ g: 'Humm… não.' }],
      ],
    },
    p02: {
      abre: [{ g: 'Opa. E aí… [encara tentando pensar] bacalhau…' }, { n: 'Galo se esforçou para usar uma nova palavra. Por que ele sempre faz isso?' }],
      escolhas: ['Haha. Esse nome é muito engraçado.', 'Você pode parar com esses apelidos estranhos? É desconfortável.', 'Bacalhau… então, você é o quê? Um rabanete?'],
      resp: [
        [{ g: 'Eu sei. [pisca]' }],
        [{ g: 'Eh… não, mimizento(a).' }],
        [{ g: 'Você disse R-Rabanete Go-Gostosão?!' }, { n: 'Silêncio estranho' }, { g: 'Você… você é bom.' }, { e: EF }],
      ],
    },
    p03: {
      abre: [{ g: 'Hello, looser. Como estás? Bien?' }, { n: 'Apesar do xingamento, Galo recebe o jogador com um sorriso no rosto. Ele sempre é assim. Será que é fingimento?' }],
      escolhas: ['Você não cansa de ser durão, Galo?', 'Sempre sorrindo, hein.', 'Que tal eu te mostrar o perdedor?'],
      resp: [
        [{ g: 'U-Ugh. Então você notou? Estou perdendo o jeito… [mão no rosto]' }],
        [{ g: 'Haha. Faz parte do trabalho ser o melhor.' }, { e: EF }],
        [{ g: 'Isso foi um flerte ou uma ameaça? Eu rejeito!' }],
      ],
    },
    p04: {
      abre: [{ g: 'Caramba. Eu queria comer alguma coisa…' }],
      escolhas: ['Vai comprar.', 'Tipo o quê?', 'Quer que eu prepare?'],
      resp: [
        [{ g: 'Pff…' }],
        [{ g: 'Se eu soubesse, não estaria falando em voz alta de forma cômica e solitária!' }],
        [{ g: 'Hum? Você faria isso por mim? Haha. Vou querer então.' }, { e: EF }],
      ],
    },
    p05: {
      abre: [{ n: 'Galo parece encarar o jogador. O que será que ele quer?' }],
      escolhas: ['O que tá olhando?', 'Perdeu alguma coisa?', 'Algo de bom por aqui?'],
      resp: [
        [{ g: 'Um xuxu bem acabado.' }],
        [{ g: 'Você quer brigar? Porque eu topo.' }],
        [{ g: 'Talvez. Vou esperar meus hormônios trabalharem pra te dar uma resposta.' }, { e: EF }],
      ],
    },
    p06: {
      abre: [{ g: 'Aí, seu/sua…' }, { n: 'Ele não conseguiu terminar. Será que quer ajuda?' }],
      escolhas: ['Pessoa muito mais bonita do que eu?', 'Mamute com três olhos?', 'Pé de Caju?'],
      resp: [
        [{ g: 'Ha! [Silêncio] Não.' }],
        [{ g: 'Credo. Que coisa medonha…' }],
        [{ g: 'Haha. Isso aí. Seu pé de caju maldito.' }, { e: EF }],
      ],
    },
    p07: {
      abre: [{ n: 'É o Galo. Vou falar com ele.' }],
      escolhas: ['E aí, Galo.', 'Tá fazendo o quê aqui?', 'Quer passar o tempo comigo?'],
      resp: [
        [{ g: 'E aí, Pé de Caju.' }],
        [{ g: 'Eu vi essa casa engraçada e decidi invadir. Daí lembrei que conheço a aberração que mora aqui…' }, { g: 'Que pena. Eu conhecia, mas não é mais o mesmo cara. Queria que ainda fosse o meu mano monstro quem morasse aqui.' }, { vai: 'p07morador' }],
        [{ g: 'Um convite suspeito. Eu acho que vou recusar… onde fica o nosso sofá?' }],
      ],
    },
    p07morador: {
      escolhas: ['Um monstro?', 'Disseram que um cara de amarelo morava aqui antes. Tem até um Guarda-Chuva.', 'Você tá me xingando?'],
      resp: [
        [{ g: 'Não dessa forma… enfim, deixa.' }],
        [{ g: 'O quê? Você tem ele aí? [Surpresa]' }, { g: 'Será que não quer me dar?' }, { vai: 'p07guarda' }],
        [{ g: 'E se eu tiver? Sai fora. Tsk.' }],
      ],
    },
    p07guarda: {
      escolhas: ['Podemos fazer um acordo.', 'Claro. Pode ficar. [Entregar]', 'Não. Ele é meu agora. [Rejeitar]'],
      resp: [
        [{ g: 'Verme… o que você quer?' }, { vai: 'p07acordo' }],
        [{ g: 'Wow. Haha. Obrigado. Você pode ficar com isso como compensação…' }, { e: 'Você recebeu +80h' }],
        [{ g: 'O egoísmo precede a queda…' }, { e: 'Você prejudicou seu relacionamento com o Galo | -60 Essências no medidor de Afinidade' }],
      ],
    },
    p07acordo: {
      escolhas: ['20h.', '50h.', '200h.'],
      resp: [
        [{ g: 'Feito.' }, { e: 'Você transferiu o inventário para Galo' }],
        [{ g: 'Que extorsão, hein? Eu vou me lembrar disso, mané.' }, { e: '+50h' }, { e: 'Você prejudicou seu relacionamento com o Galo | -60 Essências' }],
        [{ g: 'Claro… que não.' }, { n: 'Você é empurrado para trás por uma força superior. A mão de Galo te segura pelo pescoço com um aperto quente' }, { g: 'É melhor tomar cuidado comigo. Não vai querer ver o que acontece com quem passa do ponto. Vira frango a passarinho, sacou?' }, { e: 'Você apagou | 10h foram perdidas enquanto estava inconsciente | Relacionamento com Galo: Desgosto' }],
      ],
    },
    p08: {
      abre: [{ g: '…' }],
      escolhas: ['Algo de errado?', 'O gato comeu sua língua?', 'Ficar calado não combina com você.'],
      resp: [
        [{ g: 'Tsk. Quem sabe?' }],
        [{ g: 'O Gato? Aquele desgraçado não conseguiria nem se tentasse.' }],
        [{ g: 'Heh… você tem razão. Eu só estava pensando na minha ex. Foi mal.' }, { e: EF }],
      ],
    },
    p09: {
      abre: [{ n: 'Diga algo' }],
      escolhas: ['Pintinho?', 'Galão?', 'Galo?'],
      resp: [
        [{ g: 'Meu pau! Ah, espera. Não. Apaga isso!' }],
        [{ g: 'H-Hum. Igual gasolina? Haha. Cara, eu sou tão fácil às vezes…' }, { e: EF }],
        [{ g: 'Galinha?' }],
      ],
    },
    p10: {
      abre: [{ n: 'Galo não para de mexer os pés. Parece que está dançando… mas o quê?' }],
      escolhas: ['Muito bom o seu sapateado.', 'Eu sempre fui fã de capoeira.', 'Tango é demais.'],
      resp: [
        [{ g: 'Mesmo? Eu tô ensaiando pra hoje à noite. Que bom que tá funcionando.' }, { e: EF }],
        [{ g: 'Capoeira… espera, capoeira? Você sabe o que é capoeira? Tudo bem que também é uma dança, mas… ah, sai daqui.' }],
        [{ g: 'Se fosse o caso, eu acharia maneiro o seu comentário. Como não é… vaza.' }],
      ],
    },
  };
  const inicios = ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09', 'p10'];
  return { C, inicios };
})();
