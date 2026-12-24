# DEVO v3 — Casa: Confecção, Pacotes, Receitas e Histórico (direção, 22/12/2026)

Tela 7 da fila. Regra do dono: RPG Maker só em Casa, Igreja e Torres, "ao clicar"; o resto é Sistema.
A oficina em pixel já está aprovada (19/12) e não muda. Hoje a mesa dela só diz "A Confecção abre pelo Sistema.".

## O que a Casa faz hoje (nada pode se perder)
Fonte: `components/devo/casa/casa-app.tsx`, `lib/devo/confeccao.ts`, `lib/devo/pacotes.ts`.
- **Trancada:** porta trancada com o motivo. Também: carregando ("Abrindo a porta…") e erro ("Tentar de novo").
- **Mesa:** nível 1 a 6, chance (50/60/70/80/90/95%), espaços em uso, aprimorar com custo e confirmação; nível máximo.
- **Em andamento:** uma linha por fabricação, contagem regressiva, barra, nº de cartas, chance; "Pronta".
- **Nova fabricação por raridade:** Incomum (5 comuns), Rara (10 incomuns), Ultra-Rara (15 raras), Lendária (20
  ultra-raras); quantas o jogador tem; "Escolher para mim" (gasta primeiro as repetidas).
- **Nova fabricação por combinação:** de 2 a 20 cartas; avisa quando é receita do livro e em que carta vira; avisa que
  receita desconhecida tem custo próprio. Sem receita: gasta o Tempo e as cartas voltam.
- Tempo, espera e chance antes de levar; confirmação "Sacrificar estas cartas?"; "Mesa ocupada".
- **Como funciona:** texto do dono, literal, inteiro.
- **Livro de Receitas:** suas e da Corporação; resultado, materiais, Tempo, espera, quem descobriu; vazio.
- **Histórico:** materiais, desejada, resultado (Sucesso, Falhou, Nada aconteceu), recompensa, data, custo, nível da mesa.
- **Pacotes:** Xadrez, Iniciante, Intermediário, Presente; quantidade, texto, Centro de informações (chances), abrir,
  revelação de carta, várias cartas ou item; sem pacote: de onde eles vêm.
- Regras e receitas do Owner ficam na Mesa da equipe (tela 13), não aqui.

## Conceito
**A oficina é o menu.** Cada função mora num objeto que já está na pintura. O jogador anda até ele e o Sistema abre a
janela por cima, com a oficina escurecida e a vela acesa atrás.

| Objeto | Abre |
|--------|------|
| Mesa | Confecção |
| Baú | Pacotes |
| Livro no atril | Livro de Receitas |
| Gaveteiro | Histórico (cada tentativa é uma ficha arquivada) |

Estante, livros, frascos e caixote continuam só decoração. Quem não quer andar tem dois atalhos: na planta da Casa, a
ficha da oficina ganha os quatro botões; dentro da janela, as quatro abas trocam direto. "Abrir na Casa", no
Inventário, cai no baú com aquele pacote já na frente.

## Computador
1. **Confecção:** à esquerda, a **bancada**, vista de cima, com um berço para cada carta pedida (5, 10, 15 ou 20) em
   volta da **prensa**, com a carta desejada de costas, na cor da raridade. À direita, as suas cartas em grade: um toque
   põe na bancada, outro toque nela tira. Embaixo, uma linha só: Tempo, espera, chance e "Levar à mesa".
   Em cima: nível da mesa, chance grande, espaços (cada um mostra a contagem do que está fazendo) e "Aprimorar".
2. **Pacotes:** os quatro envelopes de pé, o escolhido maior; ao lado, texto, chances e "Abrir pacote".
3. **Receitas:** livro aberto de duas páginas: índice à esquerda; à direita, os materiais somados até a carta que sai,
   e "Levar à bancada" (novo: já põe na bancada as cartas que você tem).
4. **Histórico:** gavetas à esquerda (Todas, Sucesso, Falhou, Nada aconteceu); fichas à direita.

## Celular (cabe inteiro, só se arrasta para o lado)
- Quatro abas: Confecção · Pacotes · Receitas · Histórico.
- Confecção: bancada em cima, suas cartas embaixo em páginas de arrastar para o lado, botão fixo no pé.
  Nível, espaços e "Aprimorar" ficam numa faixa fina que abre a ficha da mesa.
- Livro: uma página por vez. Histórico: poucas fichas por página, arrastando para o lado.
- "Como funciona" vira páginas curtas, com o texto literal.

## Movimento e som
- **Levar à mesa:** as cartas deslizam para a prensa, ela desce, a luz da raridade escapa pelas frestas e a contagem começa.
- **Resultado (novo; hoje só chega um aviso):** a prensa abre. Sucesso: a carta vira. Falha: as cartas viram cinza e a
  vela quase apaga. Nada aconteceu: as cartas voltam às mãos.
- **Receita nova:** a pena escreve a linha no livro.
- **Pacote:** arrastar a tira para rasgar, ou o botão; cartas viradas uma a uma, a melhor por último; "Pular".
- Na oficina em pixel, a mesa brilha enquanto trabalha e mostra "Pronta" quando termina.
- Sons do Sistema já aprovados. Com "reduzir movimento", tudo vira troca direta.

## Arte que precisa ser feita
- Gravura em aço (a técnica aprovada nas Torres): prensa, tampo da bancada, moldura do livro, frente das gavetas.
- As cartas e os envelopes usam a arte que já existe.

## Não fazer
- Lista de linhas com botões − e +; ícone de traço simples; brasão; a palavra "provisório" na tela.
- Inventar receitas, nomes ou falas.

## Depende do dono (não trava o desenho)
- Custos e esperas atuais são provisórios. O conteúdo do Presente também. O Molde de Xadrez ainda não tem arte.
- As receitas do jogo: na prova, uma receita de exemplo só para mostrar a tela, avisada a ele.
