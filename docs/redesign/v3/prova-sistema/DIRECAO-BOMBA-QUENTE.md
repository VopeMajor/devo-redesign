# Direção: Bomba Quente em desenho animado (APROVADA PELO DONO, 23/12: "pode construir")

Pedido do dono: "mas o bomba quente sim tem que ser pelo menos 2.5D e em outra paleta de cores". O traço é o de
`DIRECAO-JOGOS-TINTA.md` (aprovado); a paleta e o cenário são só deste jogo.

## Conceito
O circo do Javali, de madrugada. A arena é um tambor gigante equilibrado numa bola, e por isso o chão inclina. O jogador deve
sentir pressa e riso nervoso: a bomba está com ele e o pavio está acabando.

## Paleta: os primeiros desenhos em duas cores
Petróleo `#0f3b40`, `#1f6b6a`, `#3a958c` 50% (noite e chão) · brasa `#e2592a` e `#f08a3c` 22% (urso, barras, luz da bomba) ·
creme `#f7ead0` 15% (coelho, papel, letras) · tinta `#12100f` 12% (contorno, bomba) · amarelo da faísca `#ffd23f` 1%.
O sépia do xadrez não entra. Texto: tinta no creme, ou creme na tinta.

## 2.5D
- **Em 3D:** tambor, barras, almofadas e bola, com pintura à mão por cima e contorno de tinta. O tambor inclina de verdade.
- **Desenhado:** coelho, urso, bomba, fumaça e estouro, em várias poses, a 12 quadros por segundo, de pé no tambor.
- **Câmera:** mostra o tambor inteiro e chega perto quando os dois se aproximam. Sem giro.

## Personagens (dono: "personagens menores e mais fofos")
Filhotes de cabeça grande e corpo pequeno, com cerca de 1/8 da largura do tambor.
- **Coelho** (creme): SEMPRE duas orelhas, bem separadas, e um dentão da frente visível em todas as poses. Laço preto, sem roupa.
- **Urso** (brasa): redondinho, cachecol petróleo grande demais para ele.
- **Bomba** (tinta): "um sorrisinho do mal", sem pés. A primeira carinha (olhos cortados e presa) foi reprovada; opções em `capturas/bq0/bomba-opcoes.png`. Dono escolheu, das opções: 6 com pavio longo, 5 pela metade, 4 quase explodindo.
- Um anel de tinta marca quem está com ela, e uma seta marca você. Cor nunca é o único sinal.

## Cenário dinâmico (pedido do dono)
Cada explosão muda o lugar: 1 circo · 2 parque de diversões, com a lona arrancada · 3 ladeira, com o tambor rolando · 4 céu ao
amanhecer, preso em balões · 5 (se houver 2 x 2) o mesmo céu, em tempestade. O fundo tem camadas que se movem com a inclinação, e a plateia
segue a bomba com os olhos. Regras, tamanho do tambor e obstáculos nunca mudam.

## O que o jogo tem, e continua
- Vence quem faz 3 pontos. O pavio dura de 14 a 24 s, sorteado, e o tempo exato não aparece.
- Encostar passa a bomba, com 0,9 s de espera entre passes. Passe nos últimos 2 s: "CLUTCH".
- Andar, pular, 2 barras giratórias, 5 almofadas que empurram, pilar no centro, chão que inclina e o marcador de nível.
- Eventos: TERREMOTO!, CHUVA DE BOLAS!, BARRAS TURBO!, CONTROLES INVERTIDOS!, FOGOS DE ARTIFÍCIO!, CHÃO INSTÁVEL! (este existe
  no código, mas nunca é sorteado; a versão v2 já corrigia). Avisos: 3-2-1, VAI!, BUUUM!, O CHÃO ESTÁ CEDENDO!
- **Controles invertidos em toda rodada** (dono: "quero que independente da fase tenha aleatoriamente um momento dos controles
  inverterem"): uma vez por rodada, em hora sorteada, por 4 s, para os dois ao mesmo tempo. Sai do sorteio comum de eventos, para não
  repetir. A hora vem da semente da sala, igual nos dois aparelhos, e sempre cabe antes do menor pavio (entre 4 e 9 s de rodada).
  O aviso aparece grande e as setas do analógico viram ao contrário enquanto durar.
- Treino contra a máquina, sala online, espera do oponente, confirmação ao sair, abandono, queda de conexão, resultado.

## Movimento
- **Com a bomba:** corre de braços para cima, suando; no fim, treme.
- **Passe:** a bomba salta de uma cabeça para a outra, com estalo de tinta, e os dois são empurrados.
- **BUUUM!:** o boneco vira fuligem, só com os olhos, e voa; anel de fumaça e cor invertida por um instante curto, sem piscar.
- **Fim:** a cortina do circo fecha e quem venceu espia por ela.
- **Movimento reduzido:** sem tremor, sem inversão de cor e sem zoom; o chão ainda inclina, porque é regra.

## Computador e celular
- **Celular deitado** (pedido do dono: "no celular será na horizontal, então coloque o botão de analógico otimizado e um para o
  polegar usar de pulo"): tambor no centro, analógico no polegar esquerdo e pulo no direito. O analógico nasce onde o dedo toca, na
  metade esquerda; o pulo aceita toque em toda a metade direita. Com o aparelho em pé, a tela gira sozinha, como hoje.
- **Computador:** tambor no centro, WASD ou setas e espaço.
- Meta: 60 quadros por segundo em celular médio, com nitidez que se ajusta sozinha, como no xadrez.

## Não fazer
Sépia, roxo, neon, brilho, plástico liso, pixel, mármore, personagem parecido com algum já existente, texto dentro da arte.

## Quadros de prova (23/12, segunda rodada)
`capturas/bq0/`: `bq-cel1` a `bq-cel4` (celular deitado: circo, parque, ladeira, céu), `bq-pc` e `personagens.png`. Vale a folha dos
personagens: coelho com UM dentão e DUAS orelhas. No jogo são sempre 2 barras e 5 almofadas. Montagem em `sistema/prova-bomba.html`.
Reprovados: personagens altos (`model.png`) e o coelho de short e sapatos (`gera-bq-coelho`), parecido com personagem famoso.

## Construída e APROVADA PELO DONO (23/12)
Arquivos: `sistema/telas/bomba.js` (partida), `bomba-regras.js`, `bomba-palco.js` (desenho), `bomba.css`, `bomba-atlas.js` (gerado por
`jogos-arte/recorta-bomba.py`). Fotos: `prova-sistema/capturas/bq5/`. Críticos: arte 9,5, movimento 9,5, acesso e peso 9,5. O supervisor
pediu cinco ajustes, todos feitos e testados; não houve segunda leitura dele. 82 conferências de toque sem falha. Sem teste em celular real.

Decidido pelo dono: coelho de olhos pretos cheios é o definitivo; uma só folha de desenho por personagem (mesmo rosto e corpo em toda
pose); caras da bomba em sequência 6, 5, 4 conforme o pavio queima.

### O que o dono decidiu ao aprovar
Escolheu "Aprovo, e as barras só derrubam depois do VAI!". Feito: na contagem as barras ficam paradas, longe dos dois, e ganham
velocidade em 0,6 s depois do "VAI!" (`bomba-regras.js`). Em 902 rodadas simuladas, ninguém foi derrubado nem empurrado na contagem.
Ficam como estavam, por ele ter aprovado sem mudar: CHÃO INSTÁVEL! no sorteio; reações Palmas, De olho, Choro e Coroa; chat e perfil
dentro da partida.

### Ao levar para o jogo real
- Barras paradas na contagem: mudar também em `hot-bomb.tsx`.
- **Guardar no servidor o início da rodada separado do último passe.** Hoje `passAt` (`rooms.ts`) muda a cada passe e o cliente conta
  eventos, inclinação e pavio por ele: online, a inversão poderia nunca chegar e a bomba voltaria à primeira cara.
- "Entendi" segura até 9 s na primeira vez; o servidor começa em 4 s sem esperar.
- Queda de conexão: não congelar, seguir o relógio do servidor.
- O servidor precisa aceitar as reações novas (`reactions.ts`).
- Trazer de volta a tela cheia com trava deitada no Android.
- Som e qualidade vêm da conta do jogador. Tirar a fala e a reação de prova do Nyx e o `window.__bq`.
- Chat: usar o mesmo nome nos quatro jogos (o real é "Chat da partida"; xadrez e bomba dizem "Chat da mesa").
- Living Chess: sair antes da contagem não pergunta (`xadrez.js`, `!contou`); no real, sala ativa sempre pergunta.
