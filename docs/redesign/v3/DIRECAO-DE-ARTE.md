# DEVO v3: direção de arte

Versão de 09/12/2026. Rascunho para o dono aprovar. Substitui a `docs/redesign/v2/BIBLIA.md` para tudo o que for
feito no v3. Os relatórios dos críticos que motivaram esta direção estão em `docs/redesign/v3/criticas/`.

## 0. O que o dono pediu (palavras dele)

- "que ele sinta toda essa imersão. desde a cutscene até o sistema em si. é algo único no mundo de rpg. e que cada
  vez mais ele se fascine"
- "faça o caminho 2, mas pra essas áreas com rpg maker faça tela com o caminho 3."
- "gere novas artes e direcionamento. pq como pode ver as telas destoam entre si. pesquise referências no pinterest
  e que utilize de artes e pngs. não recicle quase nada do que já existe. não faça quase nada com o formato
  geométrico padrão seu"
- "mas é pra ficar bonito e bem feito mesmo, sem poupar recursos. mas a parte de rpg maker fica pra casa, igreja e
  Torres mesmo."
- Fica: a aparência dos NPCs e as cartas.

## 1. Conceito

**O Relicário do Tempo.** O Tempo no pulso do jogador é um relógio-relicário gótico, e o DEVO inteiro mora dentro
dele. Abrir a tampa, girar o aro, puxar o papel de dentro da caixa e olhar pelo vidro são os gestos do jogo. Fora
do relógio fica o mundo: a cidade de noite, a Casa, a Igreja e as Torres.

**O que o jogador deve sentir:** que está segurando um objeto antigo, caro e vivo, que guarda mais do que mostra.
Cada vez que abre o relógio, ele descobre uma câmara nova lá dentro.

**Por que funciona para o pedido:** a cutscene termina com o jogador olhando para o pulso, e a interface começa ali,
sem trocar de mundo. O que destoava (sistema "de computador" × cenas pintadas) vira uma coisa só: o sistema é um
objeto pintado do mesmo jeito que as cenas.

## 2. As duas camadas

| Camada | O que é | Como o jogador chega |
|---|---|---|
| **Relógio** (caminho 2) | Todos os sistemas: Record, Cartas, Poço, Virtudes, Arcanos, Mesa, Sala de Jogos, Corporações, Trocas, Calendário, Mensagens | Sempre: tocar no relógio |
| **Mundo** (caminho 3 + RPG Maker) | Cidade pintada de noite → fachada da Casa, da Igreja ou das Torres → interior em RPG Maker | Pela estação "Mundo" do relógio, ou quando a história leva |

### 2.1 Relógio
- **Fechado:** o relicário no pulso, com a tampa gravada (lua segurando uma ampulheta). Mostra só o Tempo.
- **Aberto:** o mostrador é um céu noturno em esmalte. No aro há **doze cartuchos gravados, um para cada hora**.
  Cada cartucho é uma estação do jogo, escrita em numeral romano gravado, com o emblema do sistema ao lado.
  Girar o aro passa de estação em estação, com um clique por hora.
- **Câmara:** ao escolher uma estação, a câmera atravessa o vidro e o mostrador vira uma janela redonda para uma
  pequena cena pintada (o Poço numa praça, o altar dos Arcanos…). Em volta da janela aparece o mecanismo do
  relógio: engrenagens, rubis, pontes gravadas.
- **Papel:** o que precisa de espaço (listas do Record, coleção de Cartas, regras, Cântico) sai do relógio numa
  tira de papel cor de osso, puxada por uma fenda da caixa. Isso resolve o aperto da tela redonda sem inventar um
  painel quadrado.
- **Fundo do relógio:** virar o relógio mostra o mecanismo inteiro, desenhado como a nave de uma catedral. É ali
  que moram as **Virtudes** (o mecanismo de quem o jogador é).

**Proposta minha, para o dono confirmar:** quais sistemas ficam em quais horas. Doze lugares obrigam a juntar o que
hoje são 17 ícones, como o crítico do conceito pediu. Uma divisão possível:
I Record · II Cartas · III Poço · IV Arcanos · V Mesa e Salão · VI Sala de Jogos · VII Corporações · VIII Trocas ·
IX Calendário · X Mensagens · XI Equipe e Cosméticos · XII Mundo. As Virtudes ficam no fundo do relógio.

### 2.2 Mundo
- **Cidade (caminho 3):** uma rua gótica de noite, em pé para o celular. Os lugares são tocáveis e se acendem com a
  história: a Casa à esquerda, a Igreja no alto da rua e as Torres flutuando no céu. Os NPCs aparecem nas portas.
- **Fachada:** tocar num lugar leva à frente dele, pintada em tela cheia (porta da Casa, escadaria da Igreja,
  portão das Torres).
- **Interior em RPG Maker:** só dentro da Casa, da Igreja e das Torres. O avatar anda em pixel art.
- **O relógio continua no pulso** no canto da tela, fechado, mostrando o Tempo. Tocar nele abre o sistema por cima
  da cena, sem sair do lugar.

## 3. Paleta

| Token | Cor | Papel | Quanto |
|---|---|---|---|
| `noite` | `#141127` | Esmalte do mostrador, fundo geral | 55% |
| `veu` | `#251d45` | Esmalte claro, sombras coloridas, fundo das câmaras | 15% |
| `prata-negra` | `#2c2a31` | Metal enegrecido da caixa e do aro | 10% |
| `gravura` | `#8d8a94` | Linhas gravadas no metal escuro | (traço) |
| `dourado` | `#cdb68a` | Ponteiros, filetes, numerais, bordas de papel | 8% |
| `ametista` | `#8f76d6` | Joia, foco, seleção, o que é "agora" | 5% |
| `osso` | `#ece3cf` | Papel, texto principal | (texto) |
| `sangue` | `#8e1c26` | Selo de cera, alerta, Deadly Vote, eliminação | 2% |
| `vela` | `#f0b866` | Luz quente, só dentro das cenas pintadas | (luz) |

Pares de texto: `osso` sobre `noite` (≈15:1) para o corpo, `dourado` sobre `noite` (≈9:1) para os rótulos.
`ametista` sobre `noite` (≈5:1) só em sinal ou texto grande. A cor de assinatura de cada NPC só aparece na
placa do nome dele e quando ele está em cena.

## 4. Tipografia

| Papel | Fonte | Uso |
|---|---|---|
| Gravação | Cinzel 600, caixa alta, espaçamento 0,12em | Numerais romanos, nome das estações, botões, rótulos |
| Título | Cormorant Garamond 600 itálico | Nome do NPC, título da câmara, nome de carta, nome de lugar |
| Texto e diálogo | EB Garamond 400/500 | Falas (22 px no celular, 26 px no computador), descrições, Cântico |
| Tempo | Cormorant Garamond 600 com algarismos tabulares | A contagem do Tempo |

- **Saem:** Bodoni em diagonal (era do caminho 1, recusado), Oswald, IBM Plex Mono, qualquer fonte sem serifa.
- Escala: 13 · 16 · 22 · 32 · 48 px. Nada abaixo de 13 px.
- Texto nunca fica inclinado. A única coisa que gira é o aro do relógio, com o texto acompanhando o cartucho.

## 5. Composição

- **Celular (principal):** o relógio ocupa a largura da tela, com o centro do mostrador a 42% da altura. A tira de
  papel sai por baixo e ocupa até 55% da altura, deixando o relógio visível em cima.
- **Computador:** o relógio fica grande à esquerda e o papel desenrola à direita. A cena do mundo ocupa o fundo
  inteiro.
- **Foco por tela:** sempre uma coisa só, ou o mostrador, ou a câmara, ou o papel. O resto escurece.
- **Profundidade:** três planos. Na frente, o vidro e os reflexos. No meio, o mostrador ou a cena. Atrás, as
  engrenagens ou o céu.
- **Retratos de NPC:** sempre dentro de uma moldura pintada (medalhão do relógio ou arco de pedra na cena), com a
  luz da cena. Nunca soltos como figurinha.
- **Cartas:** continuam como estão, mas mostradas sobre papel ou veludo, com sombra e luz da câmara.

## 6. Materiais e textura (arte e interface iguais)

- **Pintura:** guache e nanquim com gravura fina, como uma gravura antiga de relojoaria colorida à mão. Vale para
  as cenas, o relógio, as peças e os emblemas.
- **Metal:** prata enegrecida com gravura em ramos de espinho e mariposas, e dourado champanhe só nos ponteiros e
  nos filetes.
- **Esmalte:** azul-violeta noturno com guilhoché por baixo, lua e estrelas pintadas.
- **Papel:** cor de osso, com fibra e bordas um pouco gastas, e selo de cera vermelho-sangue.
- **Vidro:** um reflexo curvo pintado por cima do mostrador, numa camada própria.
- **Toda peça de interface é arte em PNG** (placas, cartuchos, ponteiros, coroa, corrente, selos, etiquetas).
  CSS só posiciona, anima e escreve o texto.

## 7. Movimento

| Gesto | Como é | Tempo | Sem animação (redução de movimento) |
|---|---|---|---|
| Abrir a tampa | A tampa gira na dobradiça em 3D e assenta com um pequeno quique de mola; som de trava | 520 ms | Troca direta com fade de 150 ms |
| Girar o aro | Um clique por hora; arrastar com inércia e trava em cada cartucho | 160 ms por hora | Toque direto no cartucho |
| Atravessar o vidro | A câmera entra pelo mostrador, as engrenagens passam desfocadas e a câmara se abre | 700 ms | Fade de 200 ms |
| Puxar o papel | A tira desliza pela fenda com uma leve curva e assenta | 450 ms | Aparece sem deslizar |
| Ocioso | Só o ponteiro dos segundos (em tiques) e uma respiração lenta do luar no esmalte | contínuo | Ponteiro parado |

- Curva padrão: `cubic-bezier(.2,.8,.2,1)`, com mola leve só na tampa e no aro.
- **Nunca se move:** o texto, os numerais e a moldura do papel.

## 8. Mundo em RPG Maker (Casa, Igreja, Torres)

- **Mapas:** pixel art com nível de detalhe 16-bit+, vista de três quartos de cima, com luz de vela e janela
  (refs: o salão de biblioteca e o quarto gótico roxo da pesquisa).
- **Bonecos:** proporção de cerca de 3 cabeças (não cabeção), quadro de 48×64 px desenhado na resolução real e
  mostrado em escala inteira (2× ou 3×) com `image-rendering: pixelated`.
- **Paleta limitada** de cerca de 32 cores tiradas desta paleta, para o pixel conversar com a pintura.
- **Por que os bonecos atuais saíram desfigurados:** eram imagens de IA reduzidas, não pixel art. Na nova versão, a IA
  só serve de estudo. Cada quadro do boneco é desenhado pixel a pixel, e a animação de andar tem 4 quadros por
  direção, com o mesmo contorno em todos.

## 9. O que fica e o que sai

- **Fica:** a aparência dos NPCs (retratos e expressões) e as cartas (conteúdo e arte).
- **Sai e é refeito:** a home com ícones, os painéis, as molduras, os emblemas, a cidade, as fachadas, o relógio,
  os bonecos e os mapas do RPG Maker.

## 10. Não fazer

- Retângulo de cantos arredondados como cartão, lista de cartões sobre fundo escuro.
- Degradê de CSS no lugar de pintura; brilho espalhado (só a joia e o mostrador brilham).
- Ícones chapados, emoji, ícones de biblioteca.
- Formas geométricas puras desenhadas em código como se fossem arte (losangos, faixas em diagonal, círculos lisos).
- Render 3D com cara de plástico.
- Misturar estilos: pixel só dentro da Casa, da Igreja e das Torres. Fora delas, tudo é guache e gravura.
- Texto de bastidor à vista do jogador ("provisório", "placeholder").

## 11. Referências (Pinterest, conta do dono, 09/12/2026)

As imagens não entram no repositório, que é público: ficam só como estudo. Buscas usadas e o que levar de cada uma:

| Busca | O que levar | O que não levar |
|---|---|---|
| ornate pocket watch illustration dark fantasy | O relógio como objeto-herói com fumaça e corrente; gravura densa | A foto de produto e o ouro amarelo demais |
| pocket watch movement mechanism illustration engraving | Linha de gravura sobre papel; o mecanismo aberto como ornamento | O desenho a lápis cinza sem cor |
| art nouveau clock illustration mucha | A menina sentada dentro do relógio (um mundo dentro do mostrador); o mostrador celeste com anjo | O rosa pastel e as flores de cartão de aniversário |
| astronomical clock dial illustration night sky gold | O mostrador que vira céu; a varanda diante de um relógio gigante | O azul neon e o brilho digital |
| gothic game ui ornate menu clock | Seleção de fase em escada espiral, monocromática com um losango dourado; o título com relógio de "Hide and Seek" | A tela de ajustes vermelha com cara de site |
| fantasy game ui radial menu ornate | A interface de celular em arco com filete dourado fino e um relógio no topo; a barra de numerais romanos num semicírculo | A roda de ouro e madeira genérica de jogo de celular |
| reverse 1999 ui design | Papel, tinta e luz de época; o vazio usado com elegância | O painel azul "estilo HSR" que os críticos condenaram |
| gothic town night anime background painting | A rua roxa ao luar com lampiões; a cidade-castelo azul vista de cima | Os personagens e as cenas de outros jogos |
| hd-2d town octopath traveler art | Luz de vela e profundidade de campo sobre o pixel | Copiar o 3D do HD-2D |
| rpg maker parallax map gothic mansion pixel art | O salão-biblioteca com escada e o quarto gótico roxo: detalhe, luz e paleta fechada | Mapas pequenos e lisos de RPG Maker padrão |
| pixel art rpg character sprite gothic walk cycle | Proporção de 3 cabeças, contorno limpo, roupa legível (a bruxa e a figura de chifres) | O cabeção chibi |

## 12. Artes de prova (primeiro lote)

Pedidos em `infra/arte` → `arte/pedidos/v3-*.json`, saída em `arte-saida/v3-*`:
`v3-relicario-fechado`, `v3-relicario-aberto`, `v3-camara-poco`, `v3-mecanismo`, `v3-cidade-noite`,
`v3-igreja-fachada`, `v3-pecas-ui`. Servem para o dono aprovar o estilo antes de qualquer tela.

## 13. Decisões que tomei e o dono precisa confirmar

1. As estações do relógio em doze horas (lista na §2.1) e as Virtudes no fundo do relógio.
2. As fontes (saem Bodoni em diagonal, Oswald e Plex Mono).
3. O papel que sai do relógio para as telas grandes.
4. Os bonecos do RPG Maker em 48×64, desenhados pixel a pixel.
