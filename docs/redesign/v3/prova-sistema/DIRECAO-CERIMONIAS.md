# Direção: Cerimônias e "trancado" (tela 12)

**TELA PRONTA APROVADA pelo dono em 24/12 ("1").** Construída em `sistema/telas/cerimonia.js/.css` (peças em `sistema/img-cerimonia/`, feitas por `sistema/prova-ce-arte.html`). As três perguntas do fim seguem sem resposta.
Base no jogo (`origin/redesign`): `components/devo/progressao/cerimonia.tsx`, `progressao/sistemas.tsx` (textos das travas), `arcade/arcade-unlock.tsx`.

## Conceito: "A porta"
Trancado e desbloqueado são o mesmo objeto. Enquanto o sistema está trancado, o jogador vê uma porta gótica de aço com cadeado, dentro da moldura do Sistema. Quando ele libera, o cadeado cai, as folhas giram e a figura do sistema aparece na luz.
Sensação: "eu já bati nesta porta antes, e agora ela abriu".

## Onde aparece
1. **Trancado**: ao tocar num sistema fechado. Porta fechada, nome e motivo da trava.
2. **Um sistema novo**: a porta se abre com uma figura.
3. **Vários de uma vez** (vencer o tutorial): a mesma porta, com todas as figuras no vão.
4. **Sala de Jogos**: a mesma porta, com o texto próprio dela.
As revelações do Poço, das Torres, das cartas e dos Arcanos já foram aprovadas nas telas delas e ficam como estão.

## Textos (todos do jogo atual, literais)
- "Novo sistema desbloqueado" / "Novos sistemas desbloqueados" · "O DEVO se abriu"
- "Um novo ícone apareceu no menu do DEVO." / "Novos ícones apareceram no menu do DEVO. Explore com cuidado."
- "Novo aplicativo desbloqueado" · "Sala de Jogos" · "O sistema liberou uma nova função. Ninguém morre aqui… em teoria."
- "Trancado." + trava: "Vença o Deadly Vote tutorial", "Em breve", "Aguarde a Companhia" · "Toque para continuar"

## Paleta e materiais
As do Sistema: azul-noite, fio de luz, moldura de aço, gemas carmim. Folhas da porta em relevo de folhagem (gravura em aço). Âmbar só no filete da contagem.
Figuras em gravura já existentes: máscara (Salão), dracmas (Poço), torre (Torres), chave (Casa), trombeta (Corporações), calendário, espadas (Sala de Jogos), olho (Arcanos).

## Movimento e som
1. O cadeado treme, a argola salta e ele cai (0,6 s). 2. Uma linha de luz corre pela fresta. 3. As folhas giram para dentro (0,7 s). 4. As figuras surgem em sequência (0,2 s entre elas). 5. O nome entra.
Ao tocar num sistema trancado, o cadeado balança e a porta não cede.
Um toque pula direto para o fim e outro fecha. Movimento reduzido: a porta já aparece aberta, só com esmaecer. Sons do conjunto atual.

## Computador e celular
Celular em pé: porta em cima, texto embaixo, tudo sem rolar. Deitado e computador: porta à esquerda, texto à direita. Com vários sistemas, 2 por 2 no vão.

## Não fazer
Raios dourados girando, carimbo inclinado, faixa diagonal, brasão no topo da moldura, porta em formas geométricas lisas.

## Para levar ao jogo
- O motivo da trava vem do servidor (`motivo` de cada tela), não da tabela do protótipo.
- Owner e Anfitrião: sem cerimônia, só marcar como visto. Gravar `desbloqueiosVistos` para tocar uma vez só.
- A flag `virtudes` libera Virtudes e Arcanos juntos; no v3 as Virtudes ficam no Status: decidir se só Arcanos é anunciado.
- As chamadas da Melissa e da figura ??? esperam a cerimônia acabar.
- Ajustes: opção "não fechar sozinho" (leitor de tela por toque não envia tecla). Testar a fluidez em celular real.
- Com Arcanos trancado, a barra de cima não pode mostrar o Estágio.

## Perguntas ao dono
1. O Início v3 não tem ícones de Salão, Torres, Corporações, Deadly Votes, Sala de Jogos e Igreja; "Um novo ícone apareceu no menu" fica falso para eles.
2. Arcanos trancado: o texto do jogo diz que o tutorial desperta as Virtudes, mas quem abre é ganhar um Arcano.
3. Sala de Jogos antes de liberar: escondida (como hoje) ou com a porta trancada?
