# A Casa em pixel: direção de arte e plano (v3, 10/12/2026)

Pedido do dono, que substitui a primeira versão:

> "animação amadora. faça muito mais grandes. design genérico também. npcs devem ser mais bem trabalhados. e deve ter o quarto, que é onde você pode customizar depois (a primeira vez é de graça) e também onde seu npc visitante pode ir. coloque opções de pele, rosto, sobrancelha, cabelo, olho, expressões, etc"

Decisão do dono: o retrato do jogador é **em pixel**, montado com as mesmas peças do boneco.
Referências que valem: `docs/redesign/v2/refs/ref-01..06`, que mostram diálogo com retrato emoldurado, cômodos isométricos detalhados e a casa gótica em corte.

## Conceito
A Casa é uma **casa de bonecas gótica em corte**: cada cômodo é visto de perto, como um palco sem a quarta parede.
Quem joga deve sentir que entrou na sua própria casa, viva e cheia de objetos com história, e não num mapa de jogo genérico.

## O que muda em relação à versão reprovada
| Antes | Agora |
|---|---|
| A casa inteira numa tela, com bonecos pequenos | **Um cômodo por tela, de perto.** O boneco ocupa cerca de 1/3 da altura do celular. Portas e escada levam de um cômodo a outro, com transição (escurece e abre). |
| Bonecos de IA, cada imagem diferente | **Bonecos desenhados peça por peça** (pixel em camadas), com o mesmo molde para o jogador e para os NPCs. |
| Andar com "pulinho" | **Animação quadro a quadro.** Andar com 6 quadros em 4 direções; parado com respiração e piscada; boca mexendo na fala; gestos próprios de cada NPC. |
| Cenário de IA com cara de diorama | Cenários pintados em pixel com **objetos do DEVO**: relógios, rosas, cartas, lua, vitrais, dourado gasto. Pedidos com as refs 04–06 como guia de acabamento. |

## Cômodos
1. **Sala:** a porta de entrada (o Galo entra por ela), a lareira, o sofá e a passagem para a cozinha (o Galo vai até ela no diálogo).
2. **Oficina:** mesa de confecção, baú (pacotes), atril (Livro de Receitas) e caderno (histórico).
3. **Quarto (novo), no andar de cima:**
   - **Penteadeira com espelho:** abre o criador de personagem. A primeira vez é grátis; depois custa Tempo (valor provisório, como os custos da Casa).
   - Cama, guarda-roupa e janela.
   - O **NPC visitante pode subir** até o quarto com você.

## Criador de personagem (no espelho)
- O retrato grande em pixel fica no centro e muda na hora. O boneco de corpo inteiro gira ao lado.
- **Opções:**
  - Pele: 8 tons.
  - Formato do rosto: 4.
  - Olhos: 8 formatos e 12 cores.
  - Sobrancelhas: 6 formatos (cor do cabelo ou outra).
  - Nariz: 3. Boca: 5.
  - Cabelo: 12 cortes e 16 cores, com mechas de duas cores.
  - Marcas: sardas, pinta, olheiras, cicatriz.
  - Roupa: 4 conjuntos para começar. Acessórios: óculos, brincos.
  - Tratamento: o/a, como o jogo já usa no texto.
- **Expressões:** neutro, sorriso, riso, surpresa, tristeza, raiva, pensativo, tímido. Você vê cada uma no criador, e elas aparecem sozinhas nos diálogos.
- **Botões:** "Aleatório", "Desfazer" e "Pronto".

## Paleta (a mesma do v3)
| Cor | Código | Uso |
|---|---|---|
| Azul-noite | `#0f1626` | Sombras e paredes |
| Preto de nanquim | `#07090f` | Contorno |
| Marfim | `#efe6d0` | Luz e papel |
| Dourado champanhe | `#e6d3a0` | Metais e realces |
| Carmim | `#8e1b2c` | Tecidos e acentos |

- Madeira quente só nos móveis.
- Luz de vela como ponto focal de cada cômodo.

## Movimento
- **Andar:** 6 quadros, a cerca de 10 quadros por segundo.
- **Parado:** respira em 4 quadros e pisca a cada 3–5 s.
- **Fala:** boca em 3 quadros.
- **Virar:** passa pela diagonal.
- **Trocar de cômodo:** escurece em 0,35 s e abre já no outro cômodo.
- **Objetos vivos:** chama da vela e da lareira em 4 quadros, cortina, ponteiro do relógio.
- Com "reduzir movimento" ligado: sem a transição escura e sem os objetos vivos; o andar continua.

## Celular e computador
- **Celular:** um cômodo enche a tela. Toca-se no chão para andar e no objeto para usar. Setas aparecem nas portas.
- **Computador:** o mesmo cômodo maior e centralizado. Os painéis abrem à direita, como hoje.

## O que NÃO fazer
- Bonecos desproporcionais ("desfigurados").
- "Pulinho" no lugar de passo.
- Cenário que pareça pacote pronto.
- Roxo.
- Geometria chapada de CSS.

## Etapas (cada uma mostrada ao dono antes da próxima)
1. **Prova do boneco:** molde base, 3 tons de pele, 3 cabelos, olhos e expressões, mais o andar completo, num quarto simples de teste.
2. **Quarto + criador completo** (primeira vez grátis).
3. **Sala, cozinha (passagem) e oficina** novos. A visita do Galo é refeita com o Galo no mesmo molde e com gestos próprios.
4. **O visitante subindo ao quarto**, com testes, prints e publicação na prova.

As falas novas que essas cenas pedirem vêm do dono ou do Rup. Até lá, só entram os textos que já existem.

## Adendo de 11/12: a casa em corte isométrico (pedido do dono)

O dono preferiu o formato da casa anterior (`img/px/terreo.webp`): cada cômodo é uma caixa de casa de bonecas vista de cima,
em 3/4, com as duas paredes do fundo de pé e a frente cortada. A cor roxa e a arte daquela casa **não** voltam.
Ele escolheu a opção 1: o andar inteiro no computador; no celular, a câmera chega perto do cômodo onde a boneca está.
O andar de cima é o Quarto.

- **Forma:** três caixas iguais (300 px de largura, piso em losango 2:1, paredes de 160 px). Térreo: Sala à esquerda e Oficina
  à direita, lado a lado. O Quarto fica em cima das duas, como uma pirâmide de caixas: os cantos do piso dele pousam no alto
  das paredes de baixo. O corte mostra a espessura das paredes e da laje (madeira escura com friso dourado).
- **Escala:** a boneca (96 px) tem pouco mais da metade da altura da parede. Computador: escala 2, o andar inteiro cabe.
  Celular: escala 2, a câmera segue a boneca dentro do cômodo e desliza até o outro quando ela troca.
- **Sala:** papel vinho com lírios dourados, chão de mármore marfim e nanquim, lareira de pedra acesa, relógio de pé, sofá
  carmim, janela com a lua, a escada que sobe para o Quarto, a porta da rua (por onde o Galo vai entrar) e a boca da cozinha.
- **Oficina:** madeira escura, estantes com frascos e livros, a mesa da Confecção com cartas e vela, o atril, o baú.
- **Quarto (sótão):** a cama, a penteadeira com o espelho (abre o criador), o guarda-roupa, a janela redonda e o alto da escada.
- **Luz:** pintada pixel a pixel por posição no espaço (fogo, velas, lua), em faixas com pontilhado nas transições, sombra
  de contato embaixo de cada móvel. A boneca recebe o tom da luz de onde está.
- **Andar:** a boneca anda na tela em linhas retas (de lado na horizontal, de frente ou de costas na vertical), desvia dos
  móveis, passa por trás deles (o móvel cobre o corpo) e por na frente.
- **Trocar:** Sala e Oficina se ligam por uma passagem nos cantos que se encostam; a escada sobe, a câmera sobe junto.
  Com "reduzir movimento", a câmera pula em vez de deslizar.
