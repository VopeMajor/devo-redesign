# Crítica: 05-poco-salao-corporacoes (09/12/2026)

## Poço, Salão das Máscaras e Corporações: avaliação de direção de arte

**Veredito: REFAZER a camada visual das três áreas.** As pinturas de cenário e a lógica dos fluxos podem ficar. Hoje as três funcionam como o mesmo aplicativo, mas não parecem o mesmo jogo. Cada uma tem uma pintura bonita presa dentro de uma janela de painel genérica: azul-marinho, botões arredondados cor de areia e um sans único. A Bíblia pede "gótico ametista, mármore negro" e menus no estilo Persona, e quase nada disso aparece. A versão anterior (`cap-torres`) tinha acabamento melhor em tipografia e molduras. Em vários pontos a versão publicada regrediu.

### 1. Notas
- **Poço: 4/10.** A pintura do poço vale 8. A revelação vale 2.
- **Salão das Máscaras: 5/10.**
- **Corporações: 3,5/10.**
- **Coerência entre as três: 3/10.**

### 2. Defeitos concretos

**Poço**
- **A revelação não existe como momento** (`v2-10-poco-16-cel`, `-17-cel`). O cenário some. Entra um cartão azul arredondado, com uma miniatura de uns 190 px, "Incomum" numa palavra cor de areia, um botão "Guardar" só de contorno e uma linha "Texto provisório" à vista do jogador. Metade da tela fica vazia em cima e embaixo. As capturas 16 e 17 são idênticas, então não aparece nenhuma etapa de crescendo. Na versão antiga também não havia escala por raridade: `poco-22`, `22a` e `22d` mostram o mesmo quadro.
- **Os três comandos parecem um painel administrativo** (`poco-9`, `-12`, `-15`). São três caixas iguais com ícones em pixel art (moeda, engrenagem, balde) sobre uma pintura em alta resolução, e o estado ativo é só um preenchimento chapado. A versão antiga (`cap-torres/poco-11-tela`) tinha placas recortadas com legendas MOEDA, GIRAR e BALDE, bem superiores.
- **O minijogo regrediu** (`poco-13`). Virou uma barra plana com um bloco cor de areia e uma pílula gigante "Puxar". Antes era um mostrador com ponteiro (`poco-16-minigame`).
- **O letreiro de prêmios é uma linha de log** ("Matheus · Essência de Afinidade do Galo"), sem raridade e sem cor. O dono pediu uma faixa com prêmio e raridade, e a fita ornamental antiga com "RARO" atendia.
- **A cor está fora do sistema.** A água do poço é ciano-turquesa, e a Bíblia não tem essa cor.
- **No computador** (`poco-pc`) o gacha fica numa janela de 560 px por cima do mapa da home, sem nada de cinematográfico.

**Salão das Máscaras**
- **O controle da equipe aparece na área principal do jogador** (`salao-1`): "EQUIPE · Abrir agora" numa caixa com tracejado dourado, que parece rascunho. Os selos "Calendário Devo" e "Herdeiro" estão colados nos cantos da pintura e cobrem os balcões.
- **A barra fixa "Painel da equipe" come cerca de 100 px e corta conteúdo.** No `salao-1` o lote fica cortado e no `salao-8` o anúncio. As abas fixas deixam o texto aparecer por trás: em `salao-12` dá para ver "PARA AVALIAR" fantasma, e "Lote Nº 007" está cortado.
- **Valores dos lotes** (`salao-2`): "Rara   de Nyx" tem espaço duplo e nenhuma pedra ou cor de raridade. Há um buraco de cerca de 160 px entre o nome do lote e o "Lance mínimo". Os encerrados estão fora de ordem (003, 002, 001, 004, 005) e os tempos não têm o ícone de ampulheta.
- **"O Aceitar", "O Publicar", "O Abrir agora"**: o anel vazio na frente do texto parece um botão de opção ou um carregamento.
- **Vender no Mercado** (`salao-6`): uma grade de cartas sem nome, sem preço e sem raridade, com metade da tela vazia. O Relógio do painel (`salao-21`) fica 70% vazio.
- **O Herdeiro em pixel ampliado** (`salao-24`) tem serrilhado visível na lapela, sobre um teatro pintado em alta resolução. O retrato em alta e a placa "O HERDEIRO · Maestro do Salão" da versão antiga (`salao-04`) eram muito melhores.

**Corporações**
- **Três sistemas visuais na mesma área.** O casco é azul-marinho com sans. O Painel da equipe (`v2-11-corp-11`) é um cartão de porcelana com serifa, letra monoespaçada, kanji "結社/審査" e "ARCHIVE / RECORD SYSTEM" na vertical. A abertura (`corporacoes-cel`, `-2`) é pixel art com a Melissa em anime de alta resolução e linhas de tela de TV.
- **Três caixas de diálogo diferentes:** azul-marinho no Poço, creme na Melissa e preta com contorno cobalto no primeiro quadro das Corporações.
- **O brasão é pixel art sobre um salão pintado** (`v2-11-corp`), e o "O" dentro dele parece um zero ou um marcador provisório. O nome da guilda, com uns 64 px, é o maior texto das três áreas, maior que qualquer prêmio.
- **Membros** (`corp-3`): avatares de letra (S, C, Í, M), botões "…" vazios de 88 px com as reticências encostadas à esquerda, e três estilos diferentes de etiqueta de cargo. A aba "Recruta…" aparece cortada.
- **Chat** (`corp-2`, `-9`): todas as falas ficam à direita, em marrom, sem nome e sem avatar, então não dá para saber quem fala. A frase "Escolha um papel de parede na aba Parede" ocupa o topo. O campo de digitar não aparece, porque a barra fixa está no lugar dele.
- **Fundar** (`corporacoes-8`): o requisito com 0/1 tem um retângulo preto vazio e o de 6/3 (já cumprido) uma barra cheia, sem medidor de verdade. O espaçamento entre letras está quebrado em "Ofic i a l o u Necro-Corporação" e "Despert ados".

### 3. Parecem do mesmo jogo?
**Não.** O que une as três é só a janela "DEVO · SISTEMA" e as abas em pílula.
- **Pinturas:** cada área tem a sua família. O Poço é fantasia azul e turquesa, o Salão é anime carmesim, as Corporações são gótico azul com pixel por cima.
- **Personagens:** o Herdeiro é pixel e a Melissa é alta resolução.
- **Tipografia:** muda entre o casco e o Painel.
- **Cor:** a ametista quase não aparece.

### 4. Manter e refazer

**Manter**
1. As pinturas do poço frontal (`poco-9`) e do teatro (`salao-1`) como peças principais em tela cheia.
2. O contador grande do Salão (`salao-1`), que é um foco claro.
3. Do `cap-torres`: as placas recortadas, a moldura em arco da revelação, a fita do letreiro e a placa de nome do Herdeiro. Usar como base do kit novo.

**Refazer, com direção concreta**
- **Um kit único para as três áreas.** Mármore negro, ametista, champanhe e aço. Serifa em caixa alta para títulos, letra monoespaçada para números. Botões em placa chanfrada. Sem janela no celular: cena em tela cheia com placa de título ornamental. Cor própria de cada área só na luz da cena, com a água do poço em ametista.
- **Revelação do Poço em 4 tempos, dentro da cena.**
  1. O balde sobe na pintura.
  2. Uma coluna de luz com a cor da raridade da Bíblia: safira #7f9fe0, orquídea #b98bd6, ouro #d9b86a.
  3. O item sai do balde ocupando pelo menos 60% da largura, com moldura própria da categoria (carta, emblema, moldura aplicada no avatar).
  4. Ficha com pedras de raridade e botão "Pular".
  
  O lixo cai com poeira e um aviso de que não vai para o inventário. Tirar "Texto provisório" e "Selo do sorteio" da tela do jogador.
- **Minijogo** na própria roda da manivela pintada, com a janela de acerto marcada no aro.
- **Salão:** levar tudo que é da equipe para o Painel. O Painel vira um ícone com contador no cabeçalho, e não uma barra fixa. Fundo opaco nas abas fixas. Cada lote ganha pedra de raridade, valor com ampulheta e a placa "Dar lance". O Mercado mostra nome e preço em cada carta. O Herdeiro volta ao retrato em alta resolução.
- **Corporações:**
  - Brasão redesenhado em metal pintado, com monograma em serifa.
  - Membros com medalhões de avatar.
  - Chat com os dois lados, nome, avatar e campo de digitar fixo embaixo.
  - Painel da equipe refeito no kit, sem kanji.
  - Medidores de requisito de verdade.
  - Correção do espaçamento entre letras.
- **Personagens:** uma regra só para as cenas de diálogo. Retrato em alta resolução e uma única caixa de diálogo para todo o jogo.

As capturas estão em `C:\Users\blake\AppData\Local\Temp\claude\7c1b9ae035c398c1\b43edac3-fbe5-4915-aa6e-f94c7106d31e\scratchpad\cap\` (versão publicada) e `...\scratchpad\cap-torres\` (versão anterior).
