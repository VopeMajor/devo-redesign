# Direção: os jogos por dentro em desenho animado de tinta, APROVADA PELO DONO (23/12)

Pedido do dono: "não gostei. na verdade quero que os jogos tenham o estilo de bendy in the ink machine no sentido de parecer
cartoon desenhado." Substitui o visual de `DIRECAO-LIVING-CHESS.md` (gravura e estátuas: reprovado). As **funções** listadas lá
continuam valendo. O estilo serve para os quatro jogos; o primeiro é o Living Chess.

## Conceito
Quando a partida começa, a mesa do Javali vira um desenho animado antigo e assombrado, feito a tinta em papel velho. O jogador deve
sentir que entrou num desenho que se mexe sozinho: engraçado e meio ameaçador.

## O que vem de Bendy, e o que não vem
Vem: preto e sépia, contorno de pincel, cenário 3D que parece desenhado, tinta que escorre.
Não vem: nenhum personagem, símbolo, nome ou cenário do jogo. Tudo aqui é próprio do DEVO.

## Paleta
Papel `#e8d3a2` e creme `#f6e9c8` 40% · tinta `#14100c` 35% · sépias `#6b4a26` e `#a87b43` 22% · vermelho seco `#a3271f` 3%, só em
captura possível, xeque e relógio no fim. Sem azul e sem aço dentro do jogo. Texto: tinta no papel, ou creme na tinta.

## Tipografia
Letra pintada de cartela de cinema mudo só em títulos curtos ("Xeque", nome do jogo) e nos relógios. Nomes, lances e chat ficam em
letra comum, fácil de ler, com 14px ou mais.

## Traço e textura
Contorno grosso por fora e fino por dentro, irregular. Manchas chapadas de preto. Papel com grão. Janelas e botões também são papel
recortado com borda de pincel, para a interface pertencer ao desenho.

## Living Chess
- Dois exércitos: **Papel** (creme) e **Tinta** (preto). As peças são personagens: peão escudeiro, torre de portão falante, cavalo de
  pescoço de mola, bispo de mitra sorridente, dama altiva, rei pesado de coroa torta.
- **2.5D**: personagens desenhados, tabuleiro em perspectiva, vista da mesa e vista de cima.
- Casa possível: pingo de tinta. Captura possível: estrela vermelha. As marcas têm formas diferentes, não só cor.

## Como construir as peças (2.5D)
Dono, ao aprovar: "foque em otimizar pra celular! pode ser 2.5D ou 2D se necessário". Escolha: **2.5D**. Peças desenhadas (várias
poses por personagem) de pé sobre um tabuleiro em perspectiva. Sem Blender e sem motor 3D. No lugar de girar a mesa livremente:
**vista da mesa** e **vista de cima** (casas maiores para o dedo), e virar o lado.

## Movimento
- Personagens a 12 quadros por segundo, como desenho antigo; câmera, toque e relógio continuam lisos.
- **Lance:** a peça agacha, estica e pousa amassando.
- **Captura:** a vencida estoura em tinta e vira poça, que seca e some. 1,1 a 1,6s.
- **Xeque-mate:** o rei derrete e a imagem fecha em círculo, como fim de desenho.
- **Entrada na partida:** a tinta escorre da tela da Sala e vira papel.
- **Movimento reduzido:** a peça troca de casa direto, sem estouro, sem tremor de traço e sem fechamento em círculo.

## Computador e celular
Mesma organização de antes. No computador, tabuleiro no centro e lances e chat numa folha à direita. No celular tudo cabe sem rolar,
com o tabuleiro na largura toda; lances, chat e ajustes abrem em folha.

## Os outros três
Bomba Quente, Blefe e Memory Rush usam o mesmo papel, tinta e traço, cada um com direção e aprovação próprias.

## Não fazer
Render liso, brilho, degradê de aerógrafo, gravura, vetor limpo; copiar personagens; tinta tapando o tabuleiro; filme velho piscando
por cima do texto.

## Decisões minhas, para o dono confirmar
1. A tela da Sala de Jogos (menu), já aprovada, continua em gravura; o desenho começa ao entrar na partida. 2. O xadrez continua em 3D
com aparência de desenho. 3. O Javali ganha versão desenhada para aparecer nos jogos, com as falas atuais. 4. Os ajustes de tabuleiro
e exército continuam, redesenhados: a lista nova será mostrada antes de trocar os nomes.
