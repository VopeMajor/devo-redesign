# Crítica: 01-casa-rpg-maker (09/12/2026)

## Casa do DEVO: crítica de direção de arte

**Veredito:** os cenários isométricos são bons. Os personagens e a camada de diálogo/interface parecem de outro jogo, e às vezes de três jogos diferentes. Na mesma tela aparecem pixel art falsa gerada por IA em três densidades diferentes, um retrato anime anos 90, o Simon "pixelizado" por redução de resolução e um olho mágico em pintura a óleo. **Refazer os personagens e a interface do campo; ajustar os cenários.**

### 1. Notas
- **Criação do avatar (01–03, 20, 21, 36): 4.** O retrato está deformado e o chibi foi colado por cima dele.
- **Mapa da casa (04, 13, 26, 30): 6.** O cenário merece 7,5; a integração, 4.
- **Andar (13, 14, 18): 4.**
- **Visita (05–12, 33): 3.**
- **Diálogo: 3.**
- **Mesa/confecção (14–16, 31): 5.** É bonita, mas tem outra identidade.
- **Quarto/guarda-roupa (18–23, 35, 36): 4,5.**
- **Viagem (24, 25): 4.**
- **Computador em geral: 3.**

### 2. Defeitos concretos
- **casa-01, 01b, 02, 03:**
  - O chibi está grudado no ombro do retrato e tem os pés cortados pela borda do painel (01b, 21). Na 36 ele fica em cima do jabô.
  - Na aba "Rosto" (02) o chibi aparece de costas, justamente quando o jogador escolhe a cor dos olhos.
  - O fundo é um quarto com caixão que não existe na casa e ainda tem outro acabamento (borrado).
- **Retrato do avatar (01, 20, 36):**
  - O nariz é uma cunha preta comprida saindo do meio dos olhos.
  - A boca é um traço curto e torto.
  - As sardas são carimbos de pontos que não acompanham o volume do rosto.
  - O cabelo assenta na testa como capacete. A 36, com o cabelo rosa, mostra isso bem.
- **Chibi no mapa (04, 13, 26):** tem cerca de 60 px CSS de altura e os olhos têm 2 px. Heterocromia e sardas viram ruído; o batom vira mancha vermelha (03). A 04 pegou o quadro de piscar e o rosto parece fazer careta.
- **Escala do Simon (09, 10, 11, 33):**
  - Na 09 ele está de corpo inteiro, com quatro vezes a altura do avatar, no meio da sala e não na porta.
  - Não tem sombra no chão e os pés somem atrás da caixa de diálogo.
  - Na 10 e na 11 os blocos de pixel medem cerca de 6 px, uma escala diferente da sala.
  - Há um contorno verde em volta da silhueta, sobra do fundo verde de recorte.
- **Caixa de diálogo com três visuais na mesma cena:** porcelana (05, 09), roxo escuro (06) e escuro com borda dourada e o emoji ⚠️ (08).
- **Texto:**
  - Frases chegam cortadas, "tomada com cautela." (06) e "porta." (08), porque o começo se perde na troca de página.
  - Na 07 o parêntese abre e não fecha.
- **Olho mágico (07, 08):** é pintura a óleo, um quarto material diferente, com cerca de 500 px de preto vazio acima.
- **Etiquetas "Mesa" e "Porta" (04, 13, 14):** estão cortadas na borda da tela e cobrem a escada e a mesa. A "Porta" na 14 encosta no avatar.
- **Avisos curtos por cima do que importa:** "Nada mudou" cobre o rosto do retrato (21) e o aviso do guarda-chuva cobre a parede (12).
- **Fundo escurecido das janelas transparente demais:** na 17 e na 24 dá para ler o "Térreo · Sala e oficina" e o "Andares" por trás.
- **Computador (30, 31, 33, 35):**
  - A sala ocupa metade da tela e o avatar tem cerca de 40 px.
  - Os botões de depuração "Teste 1 2 3 🔔" estão visíveis.
  - O painel da mesa cobre o botão "Andares" (31).
  - O PNG do quarto mostra um retângulo de fundo num escuro diferente da página (35).
  - O texto diz "Toque no chão" mesmo no mouse.
- **Celular:** sobram faixas vazias de cerca de 110 px no topo e de cerca de 200 px embaixo da sala (04, 13).
- **Paleta:** o ciano (losangos, seleção, borda dos cartões) não pertence a ametista, mármore negro, porcelana e aço champanhe.

### 3. Por que os personagens parecem "desfigurados"
1. **Não é pixel art de verdade.** As folhas (`estilo-e/chibi/r1f/folha9.png`, `_parados.png`) são imagens de IA de 1536 px com aparência de bloco, reduzidas para 80×96 e exibidas em escala não inteira. Os "pixels" ficam com tamanhos irregulares e o chibi não bate com a sala nem com o Simon.
2. **Montagem em camadas desencontradas.** O corpo é gerado careca e o cabelo à parte ("cabelo em azul puro"), depois encaixado por âncora. O cabelo não segue o crânio em cada vista e em cada quadro, daí o efeito capacete, a franja deslocada na vista de lado (01b) e a nuca em cogumelo (`conferencia.png`, última linha).
3. **Quadros inconsistentes.** Na `folha9.png` a pinta muda de lugar e o tamanho da cabeça e os detalhes do casaco variam de um quadro para outro. Ao andar, o boneco "ferve".
4. **Detalhe demais para o tamanho.** Personalizações pensadas para o busto (sardas, heterocromia, batom) foram forçadas em rostos de 2–3 px.
5. **Três estilos de rosto.** O avatar "estilo E" tem traço grosso de anime anos 90 e é montado em camadas. Galo e Melissa (`public/images/npc/`) têm cel suave e moderno. O Simon é ilustração pixelizada.

### 4. Incoerências com o resto do DEVO
- A home (25) é azul-marinho estrelado, com molduras douradas e fonte sem serifa. A Mesa (15, 16) usa serifa com caixa alta espaçada. A Casa usa fonte pixel em tudo.
- A `SPEC-CASA.md` (topo, 01/11) diz "Fonte pixel não existe", e a `SPEC-AVATAR.md` §2.3 pede "avatar pintado… nada de escala inteira nem pixelated". O que foi construído contradiz as duas. Antes de redesenhar, é preciso fechar a direção por escrito numa linha só.

### 5. Manter e refazer
**Manter:**
- Os cômodos isométricos: paleta roxo/mármore/champanhe, vitrais e glicínias coesos.
- A planta dos andares (17).
- Os retratos de Galo, Melissa e dos outros NPCs, intocados.
- A estrutura da Mesa de Confecção.

**Refazer do zero:** chibis, retrato do avatar, Simon, caixa de diálogo e etiquetas.

**Direção concreta:**
- **Grade fixa:** 1 px de arte = 2 px CSS (6 px de tela com DPR 3), com a cena inteira desenhada num canvas de 195 × ~420 de arte e ampliada por inteiro, `pixelated`. Os cômodos precisam ser reconvertidos para essa grade (redução limpa e retoque) para todo pixel ter o mesmo tamanho.
- **Sprite:** 32×40 de arte, cabeça de cerca de 15 px, proporção cabeça:corpo de 1:1,6. Olhos de 2×2 px, sem sardas nem heterocromia no mapa; esses detalhes ficam no busto.
- **Animação:** 4 direções diagonais (duas desenhadas e duas espelhadas), andar em 4 quadros a cerca de 8 qps, parado em 2 quadros com respiração de 1 px, mais 1 quadro de piscar. Desenhado ou retocado à mão quadro a quadro, com o cabelo pintado por vista e por quadro, não colado.
- **Paleta indexada de cerca de 40 cores**, só das rampas do DEVO. Pele, cabelo e roupa mudam por troca de rampa (4 tons cada), sem tingir gradientes. O ciano sai e o realce vira champanhe.
- **NPCs:** na conversa, busto em estilo visual novel no padrão de Galo e Melissa, com escala suave e sem pixelizar, recorte fixo (topo da cabeça a 8%, queixo a 70%), a base apoiada na caixa e o fade embaixo que eles já têm. No mapa, um sprite 32×40 tirado do retrato, com as mesmas rampas. O Simon precisa ser redesenhado nesse padrão e sem o contorno verde.
- **Busto do avatar:** no mesmo traço suave dos NPCs. Menos opções, todas desenhadas sobre uma única cabeça-base, para o cabelo encaixar.
- **Interface:** um só componente de diálogo e de painel no material gótico do DEVO (linha champanhe de 1 px sobre mármore negro, títulos em serifa), igual à Mesa. A fonte pixel fica fora.
- **Computador:** o cômodo ampliado por inteiro até preencher a altura, com os painéis numa coluna lateral.

**Veredito final: refazer** personagens e diálogo; **ajustar** os cenários.
