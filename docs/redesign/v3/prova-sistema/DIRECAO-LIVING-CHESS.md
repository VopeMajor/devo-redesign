# Direção: Living Chess por dentro (jogo 1 de 4), VISUAL REPROVADO PELO DONO (23/12). O visual novo está em DIRECAO-JOGOS-TINTA.md; a lista de funções continua valendo

Entra na moldura de partida da Sala de Jogos (aprovada em 23/12). Regras e funções não mudam.
Conferido em `origin/v2/jogos-visual` (`quick-chess.tsx`, `chess/living-board.tsx`) e nas capturas dessa branch.
Fala do dono que continua valendo: "no xadrez mantém 3D,  mas melhore o desempenho".

## Conceito
Duas cortes de pedra, Marfim e Ônix, acordam em cima da mesa do Javali. O jogador deve sentir que mexe em estátuas vivas e que
cada captura é um golpe, não uma troca de lugar.

## Referências
- **`refs/ref-xadrez-marmore.png`** (do dono): tabuleiro baixo, mármore branco e preto com veios, espadas cravadas em volta, brasão
  de coroa gravado na pedra. Fica: as espadas, os veios, a coroa gravada. Não levar: o fundo branco e o acabamento de foto.
- **Cavalos da Sala** (`img-jogos/cavalos.webp`, aprovados): cavalo claro e cavalo escuro, armadura gótica, traço de buril. É o
  molde das 12 peças. Não levar: os dois entrelaçados.
- **Versão atual**: boa leitura do tabuleiro no celular. Não levar: fundo quase preto sem lugar, plástico liso nas peças, letras em pixel.

## Paleta
Aço e noite 45% (`#070f22`, `#1b2a45`) · pedra clara `#e6e3dc` e pedra escura `#23262e` 35% · feltro verde `#12291f` 12% · âmbar da
lâmpada `#d9a24a` 6% · azul do Sistema `#8fdcff` só nas casas possíveis · rubi `#d61f3f` só em captura possível, xeque e relógio no fim.

## Tipografia
A do Sistema: serifada nos nomes, relógios e "Xeque"; Chakra em lances e rótulos. Relógio 28px no celular, 34px no computador.

## Cena (3D de verdade)
- Tabuleiro de pedra numa moldura de aço gótico, em cima do feltro, debaixo da lâmpada. Quatro espadas cravadas em volta. A sala e o
  relógio ficam atrás, no escuro.
- As doze peças são esculturas novas da mesma família dos cavalos: peão com elmo, torre como torre de catedral, bispo com mitra, dama e
  rei com coroas diferentes. Cada tipo se reconhece pela silhueta, mesmo pequeno.
- O traço de gravura é aplicado na própria pedra: a hachura aparece na sombra e some na luz. Continua dando para girar a mesa.
- **Desempenho:** a cena só redesenha quando algo se move, e desce de qualidade sozinha em aparelho fraco, como hoje.

## Computador
Tabuleiro no centro, grande. O oponente em cima e você embaixo, cada um com rosto, nome, corte, pontos capturados e **o seu próprio
relógio**. À direita, a janela com Lances e Chat.

## Celular, sem rolar
De cima para baixo: barra fina (X, Espectador, Lances, Chat, Ajustes), oponente com relógio, tabuleiro na largura toda, você com
relógio, reações e Desistir. Lances, Chat e Ajustes abrem em janela, com páginas para o lado.

## Funções que ficam
- 10 minutos por jogador, só corre na vez de cada um; contagem 3, 2, 1, JÁ; aviso de quem é a vez.
- Tocar na peça acende as casas possíveis; captura possível com outra marca, além da cor; último lance marcado; rei em xeque marcado.
- Roque, en passant, promoção com escolha de Dama, Torre, Bispo ou Cavalo e Cancelar.
- Girar a mesa (volta sozinha), aproximar, resetar câmera, modo espectador, lista de lances, chat e reações.
- Ajustes: três tabuleiros (Mármore, Porcelana, Ônix), três exércitos (Mármore, Vidro, Aço champanhe), gráficos e som. Ficam gravados.
- Desistir com confirmação; conexão perdida; tabuleiro refeito ao voltar.
- Fim: motivo, lances, capturas, tempo, melhor captura e score; depois o resultado da Sala.
- **Tutorial:** a demonstração do Javali nos dois lados, com a abertura e as 7 falas atuais palavra por palavra, e Rever.

## Movimento e som
- **Lance:** a peça levanta, desliza e pousa com peso (0,6 a 1s). O cavalo salta.
- **Captura:** cada peça golpeia do seu jeito (torre esmaga, cavalo avança, bispo e dama atingem de longe) e a outra se parte em
  pedaços de pedra. 1,1 a 1,6s, como hoje.
- **Dama abatida e xeque-mate:** uma faixa de gravura atravessa a tela com a peça que venceu, por 0,8s, junto com o golpe, sem travar o lance.
- **Mate:** o rei tomba, a lâmpada baixa e sobra ele na luz.
- **Movimento reduzido:** a peça troca de casa direto, sem faixa e sem estilhaço. Sons do Sistema.

## Não fazer
Peças lisas ou de formas simples; brilho colorido em volta de tudo; números ou letras em pixel; tapar o tabuleiro com avisos; texto novo para o Javali.

## Decisões minhas, para o dono confirmar
1. Peças esculpidas de novo, no lugar das atuais. 2. Faixa de gravura na dama abatida e no mate. 3. O Javali aparece só no tutorial:
atrás do tabuleiro ele atrapalharia a leitura das peças escuras. 4. A frase "quem cai assim perde Tempo" fica como está até ele decidir a regra da derrota.
