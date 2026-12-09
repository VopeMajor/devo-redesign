# Crítica: 06-record-cartas (09/12/2026)

**Veredito: AJUSTAR o conteúdo e o fluxo, REFAZER a carta e o sistema visual.** A arte pintada (peças de xadrez, portas, eventos do Calendário) é boa. O problema é que hoje convivem quatro projetos diferentes:
- (A) o kit3 escuro, com sans Barlow e botões em pílula (`cap\v2-*`);
- (B) o arquivo de papel com Cormorant, Plex Mono e katakana (`cap-torres\2*`, e também as abas Diário e Mesa do v2);
- (C) o Calendário em bege com laranja;
- (D) a moldura barroca dourada do Record.

Nenhum deles segue a BIBLIA §4 (Bodoni/Cinzel/EB Garamond). O kit3 parece um template de painel escuro.

## 1. Notas (v2 / versão antiga quando há)
- Record: 5,5 / 6,5
- Cartas: 4,5 / 6
- Trocas: 6 / 7
- Inventário: 5
- Mensagens: 5 / 6,5
- Pulso: 6 / 7,5
- Ranking: sem captura v2 válida (`v2-03-ranking-cel/pc.jpg` mostram as Torres com o Galo). Antiga: 6
- Calendário: 5,5
- Ajustes: 4,5 / 6

## 2. Defeitos concretos

**A carta (o mais grave)**
- `v2-10-cartas-cel.jpg`, `trocas-2-cel`, `inventario-cel`: a metade de baixo da carta é uma grade de 6 células vazias, só com ícones de 8 px. Parece um formulário em branco.
  - Causa: `components/devo/shared/carta-tarot.tsx:376`, `hidden … @min-[190px]:inline`. Abaixo de 190 px de largura o texto some.
  - No PC (`cartas-pc.jpg`) o texto aparece, mas com uns 5 px, ilegível.
- Natureza e frase "No card" disputam a mesma célula (`carta-tarot.tsx:381`, `frase ? frase : card.natureza`). Toda carta da Bastião que tiver "No card" perde a Natureza na face.
- Em `23-cartas-detalhe.jpg`, a Natureza ("Potentia") aparece em itálico minúsculo numa célula vazia, e o rótulo "ARQUÉTIPO" encosta no filete de cima da célula.
- Raridade só se nota pelo halo colorido de fora. A moldura é igual em Comum e em Ultra Rara.
- Peso é um "4" escondido num canto.
- Rito e Cântico não aparecem nem na face nem no verso.
- Numeração contraditória: "Nº VII" e "№ 007 · 06/07" na mesma tela (`cartas-3-cel`). O dono usa "01/21".
- `cartas-3` e `cartas-4` são idênticas: as abas Descrição/Rito/Peso nunca aparecem preenchidas nas capturas.
- Rainha, Rei e Peão têm a mesma composição (peça central, nuvens, castelo, tabuleiro). Em miniatura não dá para distinguir.
- O Escudo de Papelão parece um render 3D chapado sobre fundo vazio, outro estilo.

**Record**
- `record-pc.jpg`: "Trocar foto" (cerca de 255 px) e "Tirar foto" (cerca de 85 px) estão empilhados com larguras diferentes.
- Moldura em ouro brilhante. A BIBLIA diz "ouro só na Lendária".
- `record-2/3-cel`: a barra de abas fixa é translúcida e deixa ver o "her" do botão "Escolher" por baixo.
- O nome "Sentinela" tem brilho rosa-neon, que não está na paleta.
- `record-8/9-cel`: as abas Diário e Mesa colam o componente antigo de papel (CAIXA ALTA serifada, ディーラー) dentro da casca nova.

**Trocas**
- `trocas-2-cel`: as estrelas de raridade quebram na vertical (4 estrelas empilhadas) e os nomes ficam desalinhados.
- Os espaços vazios são retângulos tracejados deitados, sem forma de carta.
- `trocas-pc`: portas de 60 px soltas numa caixa enorme, com cerca de 200 px vazios embaixo.
- Cores fora do sistema: azul "Corredor B", verde "Livre" e vermelho em "Ocupada".

**Mensagens**
- Ciano em todo lugar (pontos, cargos, selo de não lida, reticências), cor fora da paleta.
- Barra da conversa em cobalto chapado, quando a BIBLIA reserva o cobalto para Record e Melissa.
- O Rato muda de retrato pintado (`mensagens-1`) para pixel (`mensagens-3`) na mesma conversa.
- Espaçamento quebrado dentro das palavras: "co isa", "t ipo", "cont ato".

**Calendário**
- Laranja P5 nas abas e no botão, contra a regra de "Persona sem vermelho".
- `calendario-cel`: manchas brancas borradas em x≈60/y≈520 e x≈720/y≈900.
- "Presença marcada" (PC) em caixa verde.
- Abas com espaçamento exagerado: "M e l i s s a".

**Pulso**
- Disco central azul chapado, sem material.
- Numeração 72/12/24/36 em posições de relógio, o que confunde.
- Cerca de 230 px vazios no pé.
- A versão antiga (`21-pulso.jpg`), com romanos, mármore e régua de reserva, é melhor.

**Ajustes**
- "Como liberar" fica solto fora da linha de Notificações.
- "Ligado" é um botão, não um interruptor.
- É uma lista genérica.

**Ranking (versão antiga, `31-jogos-ranking.jpg`)**
- "145:22:5" cortado, com um "6" fantasma.
- Avatares padrão (bonequinho cinza) dentro de molduras ricas, com cara de provisório.

**Inventário**
- Repete a grade de Cartas sem acrescentar nada.
- `inventario-pc`: o card de pacote tem texto de 6 px.
- A janela corta o título "Mapa do De…".

## 3. Coerência
Cada tela escolhe a própria cor de destaque: ciano (Mensagens), laranja (Calendário), azul e verde (Trocas), dourado brilhante (Record). Os títulos estão em Barlow em vez de Bodoni. A carta é a mesma peça em todas as telas, mas em nenhuma vira o objeto-herói (BIBLIA §2): ela é sempre só uma miniatura de grade.

## 4. O que manter e o que refazer

**Manter**
- As pinturas.
- As portas góticas das Trocas.
- O verso da carta (losangos + sigilo).
- O fluxo das Trocas às cegas.
- O holofote da ficha (`cartas-3-cel`).
- O peso em barras na ficha.
- A ficha de texto do verso antigo (`23-cartas-detalhe-verso.jpg`): EB Garamond legível, Natureza/Arquétipo/Peso/Moldura em duas colunas.

**Refazer a carta: conceito "Relicário de Peso"** (proporção de tarô 11:19, não 9:20)
- **Topo:** no lugar do relógio, um medalhão de Natureza com 6 sigilos próprios (Usus, Mutatio, Potentia, Animus, Dominatio, Arcanum), sempre visível, em aço champanhe. Diferenciar por forma, não por 6 cores novas.
- **Arte** em sangria total, com a placa do nome em Bodoni 900 itálico numa faixa diagonal de −8° sobre o terço de baixo.
- **Borda direita:** um "contrapeso" com 1 a 7 entalhes acesos e o número em Oswald. O Peso fica legível em qualquer tamanho.
- **Raridade pelo material da moldura**, além da cor:
  - pedra (Comum)
  - jade fosco (Incomum)
  - safira (Rara)
  - orquídea com reflexo holográfico (Ultra Rara)
  - ouro velho com foil animado (Lendária)
  - gema facetada na crista, com letra C/I/R/U/L
- **Base:** uma lâmina de porcelana com a frase "No card" em EB Garamond itálico (mínimo de 13,5 px na ficha) e, abaixo, "BASTIÃO · 01/21 · Record Homenagem" em Plex Mono.
- **Verso** com sentido: Rito de Gestos com silhueta do gesto + Cântico em papel.
- **Modo miniatura** (abaixo de 190 px): só arte + medalhão + gema + contrapeso. Nada de grade vazia.
- Repintar o Escudo e variar o enquadramento das peças de xadrez (Rei em contre-plongée, Peão pequeno no tabuleiro vasto, Rainha em movimento).

**Sistema**
- Escolher **uma** linguagem. Recomendo levar para a casca v2 o que a versão antiga já tinha de bom: tipografia, mármore com textura, cantos chanfrados, botões com rótulo em Cinzel.
- Tirar ciano, laranja, verde e azul fora da paleta. Estado = gema + palavra.
- Arquivos: `components/devo/shared/carta-tarot.tsx`, protótipo em `docs/redesign/v2/kit3/os-cartas.js`, `os-trocas.js`, `os-ajustes.js`.

**Veredito final: refazer a carta e unificar o sistema; ajustar Trocas, Pulso e Record; refazer Ajustes e Mensagens com a linguagem única.**
