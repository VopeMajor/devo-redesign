# Direção: Blefe por dentro, APROVADA pelo dono em 23/12

Vale `DIRECAO-JOGOS-TINTA.md` (desenho animado antigo a tinta, personagens próprios, celular em primeiro lugar).

## Conceito
Uma mesa clandestina depois da meia-noite, dentro de um desenho animado antigo. Você de um lado, alguém que mente muito bem do outro.
O jogador deve ficar desconfiado e se divertir com isso.

## Paleta (só do Blefe)
Vinho `#3a1019`, `#6e1f2c` e `#a33a3f` 45% · creme `#f6e6c6` 25% · tinta `#14100f` 20% · mostarda `#d9a441` 10% (lâmpada, balas, valor
da vez). Diferente do sépia do xadrez e do petróleo da Bomba. Naipes: tinta e vermelho `#b3262e`, sempre no papel creme.

## Quem está na mesa
- **Treino:** o Javali, com o mesmo desenho do Living Chess.
- **Online:** a Raposa, personagem nova: trapaceira charmosa, ardilosa, nem bebê nem vilã. Rosto que afina no queixo, pálpebra pesada,
  sorriso torto, um dentinho só (à esquerda de quem vê), patas de ponta preta, chapéu-coco torto e colete vinho.
  **Sempre de frente, olhando para o jogador**, que está sentado do outro lado da mesa.
  Traço dos outros jogos: contorno preto grosso e liso, cor chapada, sem pelo riscado.
  Correções do dono em 23/12: 1ª "não está no mesmo estilo dos outros jogos"; 2ª "tá olhando pro lado, o jogador estará de frente";
  3ª "não precisa ser fofo. raposas são ardilosas. faça ele médio".
  Modelo: `jogos-arte/gera-bf-raposa3b/folha-certa.png` (acertos à mão em `jogos-arte/acerta-raposa.py`).
- Cenário com pincel e textura, personagem liso. A Raposa é sempre peça solta sobre a mesa vazia (`gera-bf-mesa2-cel` e
  `gera-bf-mesa2-pc`), nunca redesenhada dentro do cenário.
- O Javali do treino também precisa de uma versão de frente.
- **A cara nunca entrega a mentira.** Ela só reage ao que os dois já sabem: vez, quantidade de cartas, revelação, balas.
- Ninguém aponta arma para ninguém. O tiro acerta a carta duvidada.

## Mesa (2.5D)
Mesa redonda em perspectiva, lâmpada baixa balançando, fumaça desenhada, vultos no escuro. No centro a pilha de cartas viradas, que
cresce torta. Ao lado, a **placa do valor da vez** (A, 2, 3… K), a informação mais importante, grande.
As balas são 3, num tambor desenhado: o seu perto da mão, o do oponente perto dele.

## A mão no celular (o ponto mais difícil)
São 26 cartas no começo e podem passar disso. No jogo de hoje elas ficam espremidas, com cerca de 25 px visíveis para o dedo.
Proposta: **as cartas se juntam por valor**, até 13 montinhos em duas fileiras, todos com pelo menos 44 px. Um toque levanta uma carta
do montinho, outro toque levanta mais uma; depois da última, volta a zero. Todas as cartas continuam visíveis pela ponta, com naipe.
O montinho do valor da vez ganha marca de tinta. "Marcar os 7" continua.
Celular **em pé**, para usar com uma mão. Nada rola.

## Computador
Mesma mesa, mais larga. Mão em leque numa fileira só, também por valor. Teclado: setas e Espaço escolhem, Enter joga, B chama blefe.

## Momentos
- **Distribuir:** as cartas voam e batem na mesa, uma por uma, em 1,2 s.
- **Jogar:** as cartas deslizam viradas até a pilha. O balão diz "Nyx jogou 2 × 7".
- **É blefe!:** a luz fecha na jogada, o tambor gira, as cartas duvidadas viram uma a uma.
  - Mentira: a carta estoura em tinta, "Blefe!", a bala volta ao tambor.
  - Verdade: "Era verdade", a bala vira fumaça.
- **Castigo:** TODAS as cartas da mesa voam para quem perdeu (dono, 23/12: "tire esse limite de 6 cartas. são todas da mesa que foram declaradas"). Nada queima.
- **Última carta:** a mesa escurece e só restam "É blefe!" e "Deixar vencer".
- **Movimento reduzido:** as cartas trocam de lugar direto, sem tremor, sem clarão e sem luz balançando.

## Nada se perde
Regras do jogo real sem mudança: 25 s por turno, 1 a 4 cartas, 3 balas, castigo com a mesa inteira (mudança do dono), jogada automática no fim do tempo, última
jogada, últimas 3 linhas do registro, contagem de cartas e da pilha, "quase lá", 3-2-1, espera do oponente, queda de conexão,
desistência (também na espera), resultado. Chat, reações e perfil como nos outros dois jogos. Textos do jogo entram como estão.

## Não fazer
Sépia, petróleo, roxo, neon, cassino brilhante, plástico liso; mesa que tape as cartas; personagem parecido com algum já existente;
texto dentro da arte.

## Provas
`capturas/bf0/`: `prova-cel.png`, `prova-blefe.png`, `prova-pc.png`, `personagens.png`. Página: `sistema/prova-blefe.html` (`?m=1` = revelação).

## Ao levar para o jogo real
- **Sem limite de 6 cartas:** em `lib/devo/arcade/bluff.ts`, tirar `BLUFF_CAP` e `burned` (quem perde leva a pilha inteira) e trocar a regra em `GAMES.bluff.rules` e os textos "queimadas" em `components/devo/arcade/games/bluff.tsx`. Medido em 3.000 partidas da máquina: duração típica 2min45 (antes 1min58), 90% abaixo de 6min03, todas terminam.
- O oponente e a sala vêm do servidor; na prova é a máquina.
- **Início:** o servidor começa 4 s após o pareamento e já conta o primeiro turno; a abertura (cortina, regras, 3-2-1, distribuir) leva mais. Dar mais tempo no servidor ou encurtar a abertura online.
- **Queda de conexão:** na prova o relógio congela; no jogo segue a hora do servidor. Na volta, mostrar o que foi jogado sozinho.
- **Dados que o servidor não manda:** mão do oponente, cartas da jogada e semente do baralho. Placar final vem do resultado da sala; as próprias cartas escolhidas ficam guardadas no aparelho para o voo.
- **Fim:** o servidor avisa "terminou" junto com a última revelação; esperar a revelação acabar antes da folha final.
- **Desistência do oponente:** o servidor manda separado de abandono: "O oponente desistiu da partida." Tratar também sala cancelada e partida que não pôde ser registrada.
- **Voltar a uma partida em andamento:** abrir no ponto atual, sem regras nem distribuição.
- **Teto de 3.000 pontos:** sem o limite de 6 dá para passar (3 em 3.000 partidas; maior 3.410). Decidir se o teto sobe ou se a folha também corta.
- **Reações:** Palmas, De olho, Choro e Coroa precisam entrar em `reactions.ts` (o servidor só aceita gg, fogo, caveira, kkk, choque, coração, f e rato).
- **Chat:** um nome só nos quatro jogos, carregar mensagens anteriores, tratar erro e limite de envio.
- **Limpeza:** tirar fala e reação automáticas do oponente, `?bf=`, `forja` e `window.__bf`. Som e vibração vêm da conta.
- **Teste:** `scripts/dev/arcade-test.mjs` deve conferir que quem perde leva a pilha inteira.
