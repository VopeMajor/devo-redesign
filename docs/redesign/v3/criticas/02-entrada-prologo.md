# Crítica: 02-entrada-prologo (09/12/2026)

**Veredito: refazer a abertura (landing, cadastro, transições e prólogo) e ajustar o tutorial.** Abri as 116 capturas.

Em uns cinco minutos o jogador passa por nove linguagens visuais diferentes:
- relógio quase pixel na landing;
- ficha de papel no cadastro;
- sigilo vetorial no prólogo;
- livro infantil pastel em "O Rumor";
- colagem em meio-tom na mão com tesoura;
- cartum de traço no esqueleto, com chamas de clip-art;
- nanquim na "Antiga Voz";
- anime cel na Melissa, sobre caverna de nanquim;
- relógio de engrenagens no tutorial.

Cada peça tem alguma qualidade, mas juntas não parecem de um projeto só. A impressão de "ideia sobre ideia" vem daí.

**1. Notas**
| Tela | Nota |
|---|---|
| 01 landing | 6 |
| 02 convite e cadastro | 5,5 |
| Transições (Despertando, Inicializando) | 5 |
| Prólogo atos I a III | 5 |
| Ato IV (Melissa, gênero, aparência) | 4,5 |
| 04 tutorial | 7,5 |
| Pedido de instalar (pwa) | 6,5 |
| 05 Sala de Jogos | 5 |
| **Entrada inteira** | **5,5** |

**2. Defeitos concretos**
- **01-landing:** "DEADLY VOTE" está numa serifa fina reta. A Bíblia pede Bodoni Moda 900 itálico e uma diagonal por tela, e aqui tudo é centrado e empilhado. O relógio tem traço em degraus (pixel fora da Casa e das Torres, o que a Bíblia proíbe). O nome que manda é "Deadly Vote", mas o jogo se chama DEVO: só aparece "DEVO.SYSTEM" em 9 px. O subtítulo em japonês é ruído. "Continuar" tem o mesmo peso que "Começar". "Toque em qualquer lugar para ouvir" disputa atenção com os botões.
- **02-acesso-cadastro / 02-acesso-preenchido:** há três fontes nos campos (Garamond, IBM Plex Sans e Plex Mono). O Plex Sans nem está na Bíblia. O campo "Confirme a senha" some sob um degradê dentro do cartão. O botão desativado é uma mancha cinza que parece quebrada. É um formulário de site vestido de papel.
- **03-prologo-00, 06, 07, 09:** a mesma cena do sigilo aparece quatro vezes, e duas caixas trazem só "…" e "[…]". O ritmo cai.
- **03-queda-1-golpe:** a mão em meio-tom tem corte reto no punho e parece colada.
- **03-prologo-03 / queda-4:** a "fenda" é uma linha vermelha em zigue-zague, chapada.
- **03-prologo-05:** as chamas são triângulos laranja e amarelos fora da paleta e cobrem o personagem.
- **03-prologo-10 a 22 (Melissa):**
  - O retrato ocupa só o quarto de baixo. Uns 60% da tela ficam de parede vazia, quando a Bíblia pede "retrato maior que tudo".
  - Ela pula de altura entre as falas (o topo da cabeça vai de y≈750 a y≈1000) porque está presa à altura da caixa.
  - O contorno do cabelo é serrilhado (sprite ampliado).
  - Não há luz da tocha sobre ela, e o azul saturado parece adesivo sobre a caverna cinza.
- **03-prologo-13, prologo-aparencia, 06-genero-aparencia-real:**
  - O painel de escolha corta o rosto da Melissa na altura dos olhos.
  - "Seleção automática" fica uns 25 px acima do rótulo "Nome da aparência".
  - O aviso "ESCOLHIDA DA LISTA · TOQUE DE NOVO PARA SORTEAR OUTRA" quebra em duas linhas, com sobra no fim.
- **03-prologo-12@360x740:** a fala do Sistema tem 9 linhas no celular de 360 px (7 no desktop). A Bíblia diz até 3.
- **04-transicao-sistema:** uma tela branca de papel entre o prólogo escuro e o tutorial escuro. O clarão incomoda, e já é a segunda tela de carregamento, com outro material.
- **04-tutorial-00:**
  - O Herdeiro aparece duas vezes (busto e medalhão); nas etapas seguintes o busto some.
  - O canto de cima usa algarismos romanos (III, V…) e a caixa mostra "03/18": são dois contadores. No prólogo, esse mesmo canto marca o ato.
- **04-tutorial-02@360x740:** o título aparece cortado em "Herdeiro A…" e há um vão de uns 90 px acima do aviso de sistema.
- **04-tutorial-02 e 07:** aviso de sistema, placa do nome e caixa se empilham colados.
- **04-tutorial-07 e 05-sala-de-jogos-revelacao:** "KABUM!" e "SALA DE JOGOS" usam sans condensada grossa. A Bíblia reserva Oswald para números. Com raios de sol e selo "LIBERADO", parece miniatura de vídeo.
- **04-tutorial-fim:** o primeiro acesso diz "Bem-vindo de volta".

**3. Parece jogo?**
Do prólogo em diante, sim (ficção visual e tutorial guiado). A porta de entrada ainda parece site: uma página inicial centrada, depois login e senha, depois tela de "carregando". Para parecer jogo instalável, faltam:
- uma tela-título com arte-chave (Melissa, Herdeiro e Rato numa composição pintada) e o logo DEVO desenhado como peça;
- um "toque para começar" que já liga o som;
- um menu de jogo (Novo jogo, Continuar, Opções, Créditos) e a versão no rodapé;
- uma tela única de abertura com a marca;
- o cadastro dentro da ficção (a Melissa pede o nome e a senha na caverna, por exemplo), não antes da história.

**4. Incoerências com o resto do DEVO**
- A home tem mármore com veios e moldura relicário; na entrada o fundo é preto liso.
- Há cinco relógios diferentes: pixel na landing, sigilo, mostrador do "Despertando", engrenagens e o "FIG. XI".
- Fontes fora do sistema: Plex Sans e sans condensada grossa.
- O título é "Deadly Vote" na entrada e "DEVO" no sistema.
- Rubi e laranja aparecem fora de alerta (chamas e fenda).

**5. Manter**
- A aparência da Melissa e as expressões dela. Refazer só o enquadramento: busto grande, preso ao chão e não à caixa, com luz da tocha.
- Os painéis "FIG." com grade e cantos em cruz do tutorial e as etapas "1 / Escolha uma sala". É a melhor linguagem da entrada.
- O Rato (pintura e o texto "Uma última cortesia").
- O selo "REGISTRO" e a ideia da Companhia de Despertados como ficção do cadastro.
- O Tempo correndo (71:59:56) já na primeira tela.

**5. Refazer**
- **Uma linguagem só para o prólogo:** pintura gótica escura com a paleta da Bíblia. "O Rumor" pode guardar o tom de livro infantil, mas pintado com a mesma mão e virando sombra.
- **Um relógio-herói só,** em 2.5D, usado na landing, nas transições, no tutorial e na home.
- **Uma transição só** (o relógio "acordando"), sem a tela branca.
- **Falas de no máximo 3 linhas.** As explicações longas vão para um painel "FIG.", não para a caixa de fala.
- **Escolhas que não cobrem o rosto:** o retrato sobe ou sai de lado quando o painel abre.
- **Contador:** manter só o "NN/18".
- **Títulos de impacto** ("KABUM!", "Sala de Jogos") em Bodoni 900 itálico recortado, como a Bíblia manda para cut-ins.

Referências: `C:\Users\blake\devo-redesign\docs\redesign\v2\BIBLIA.md` (§1 regra de ouro, §4 tipografia, §9 orçamento do celular, §10 VN).
