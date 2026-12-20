# DEVO v3: inventário do que o dono pediu

Feito em 18/12/2026, enquanto o dono dormia. Ele pediu: "se oriente. Valide o que já pedi antes e procure ferramentas e o que for preciso pra melhorar sua entrega".

**Fontes:**
- a conversa desta sessão (mensagens do dono de 09/12 a 18/12);
- as notas de memória;
- `docs/redesign/v3/` (direções, críticas e textos do dono);
- `docs/redesign/v2/PEDIDO-V2-dono.md`;
- os dois `CLAUDE.md`.

As horas estão em horário de Brasília. Quando não deu para confirmar alguma coisa, está escrito **"não confirmado"**.

Revisado por um supervisor em 18/12 (madrugada), com as frases conferidas na conversa. Várias mensagens do dono chegaram "no meio" do meu trabalho e não aparecem como mensagem comum; elas também foram conferidas.

Aqui "o dono" é quem fala comigo (assina Jinta). Ele também decide junto com a staff do DEVO: "conversei com o dono do devo" (11/12) e "conversei com outras pessoas da staff" (11/12).

> **Atenção:** todo o trabalho do v3 (`docs/redesign/v3/prova-*`, `DIRECAO-DE-ARTE.md`, `METODO-QUALIDADE.md`, `dono/PEDIDO-ANIMACAO-GLOBAL.md` e o resto) **ainda não está no git**. O `git status` mostra tudo como arquivo novo, fora de commit. Só os 5 textos do dono de 09/12 e as críticas de 09/12 estão salvos (commits `2c7e8fe5` e `e5b4171c`).

---

## 1. Regras e padrões do dono

### Padrão de qualidade

| Regra | Palavras do dono / fonte |
|---|---|
| Qualidade e estética valem mais que pressa | "não precisa me entregar rápido contanto que me entregue bem feito" (18/12 00:49); "prioridade qualidade a tempo" (17/12 20:01); "priorizo qualidade e estética à pressa" (v2, `PEDIDO-V2-dono.md`) |
| Nada genérico, nada simples, nada de geometria padrão | "não faça quase nada com o formato geométrico padrão seu, sabe que meu padrão de arte é alto e não gosto de coisas genéricas" (09/12); "depois ajuste os ícones e outras coisas pois estão mt simples" (17/12). Memória: `icones-nada-simples.md` |
| Fazer bonito "sem poupar recursos" | "é pra ficar bonito e bem feito mesmo, sem poupar recursos" (09/12). `DIRECAO-DE-ARTE.md` §0 |
| Críticos com nota mínima de 9,5 (antes era 9) | "passe pelos críticos... me retorne quando for pelo menos 9,5. o rpg maker tbm" (17/12). Antes: "Só me retorne se os críticos derem pelo menos 9" (09/12). `prova-sistema/DIRECAO-SISTEMA.md` |
| Nota do crítico **não** substitui o gosto do dono | Coruja: o crítico levou a 9,5 e o dono preferiu a primeira versão: "deixe assim mesmo" (17/12). Memória: `chibis-v3-tamanhos.md`, `devo-v3-estetica-cromo.md` |
| Comparar lado a lado com a arte e com as referências antes de mostrar | "meu deus claro que não. compare lado a lado" (18/12 00:36); "seja mais criterioso" (17/12 23:27) |
| Uma coisa por vez, com cuidado, antes de seguir | "faça casa parte de um personagem com cuidado antes de seguir para o próximo" (17/12); "forte em qualidade, não quantidade" (17/12). v2: "uma tela por vez" |
| Validar com subagente quando o problema se repete | "rode um subagente para validar esses problemas" (18/12 00:49) |
| **Um crítico E um supervisor para CADA parte** (cada sprite, cada tipo de quadro, cada tela, cada conserto), nunca um avaliador geral. Nada chega ao dono antes dos dois. Ver o que faz sentido, não só o literal | "sempre coloque pelo menos um crítico e um supervisor para CADA parte, não um geral, para evitar me dar o resultado final ruim. tem que ver o que faz sentido e não seguir só de forma literal." (18/12 01:44). Memória: `critico-e-supervisor-por-parte.md`; `METODO-QUALIDADE.md` §2 |
| Quadros de animação (falar, piscar, andar) também passam pelos críticos, não só o boneco parado | Nasceu da reclamação do piscar (18/12 01:42). `METODO-QUALIDADE.md` §1 |
| Quando ele aponta um defeito num personagem, procurar o mesmo defeito nos outros | "inclusive do carteiro" (18/12 01:42); regra do supervisor |
| Procurar ferramentas para entregar melhor | "procure ferramentas e o que for preciso pra melhorar sua entrega" (18/12 01:41); "use ferramentas no github, meu pinterest, o que precisar" (11/12) |
| Não reciclar | "não recicle quase nada do que já existe" (09/12); "como eu disse, não recicle as coisas. a direção de arte é outra agr" (09/12) |
| Quando ele aponta um exemplo, copiar o exemplo primeiro | "olha o seu próprio exemplo do caminho 2" (09/12). Memória: `devo-v3-estetica-cromo.md` |
| O DEVO é sombrio | "lembrando que o devo é um jogo sombrio" (v2, 02/11). Memória: `devo-v2-metodo.md` |
| Proibido na interface do Sistema: roxo, bege, neon arco-íris, brilho em tudo e ícone de banco | `DIRECAO-SISTEMA.md` ("Não fazer"). Bege: "ele não gosta de bege" (memória `devo-v2-metodo.md`) |
| Prints de computador **e** de celular em toda mudança visual (e som, se houver) | `C:\Users\blake\.claude\CLAUDE.md`, passo 7 |

### Como trabalhar

| Regra | Fonte |
|---|---|
| Método: brainstorming (uma pergunta por vez), depois direção de arte aprovada, construir em etapas no navegador, críticos (arte, movimento, acessibilidade) no computador e no celular, conferir celular e movimento, polimento final e prints | `C:\Users\blake\.claude\CLAUDE.md` |
| Toda pergunta também vai escrita no fim da mensagem, porque ele usa o Remote Control | "estou pelo remote control então pergunte aqui também". Memória: `perguntar-tambem-na-mensagem.md` |
| Para escolhas de gosto, mostrar 3 opções bem diferentes e numeradas | Rosto do Galo, que ele escolheu como "Rosto 2" (17/12). Memória: `chibis-v3-tamanhos.md` |
| Quando o crítico mudar alguma coisa, mostrar o antes e o depois e não descartar a versão que o dono já elogiou | Memória: `chibis-v3-tamanhos.md` |
| Perguntar "Posso publicar?" antes de cada publicação | `C:\Users\blake\.claude\CLAUDE.md` |
| Repositório público: nenhum segredo em arquivo. Não ler `.env*`, `.dev.vars`, `ACESSOS.txt` nem `.chave-gemini`. Não digitar senhas | Os dois `CLAUDE.md` |
| Falas de NPC só do dono ou do Rup, sempre literais. Nada de texto inventado | `devo-redesign/CLAUDE.md`; memória `rup-escritor.md`; `DIRECAO-SISTEMA.md` |
| Rodar coisas demoradas em segundo plano (a máquina é lenta). Depois de medir com o Edge, encerrar os processos que sobrarem | `C:\Users\blake\.claude\CLAUDE.md`; memória `medir-com-edge-sem-sobras.md` |
| SFX de jogos achados no navegador estão liberados | "eu tenho licença de vários sfx de jogos então pode usar livremente o que encontrar no navegador" (17/12) |

### Regras fixas de conteúdo

| Regra | Fonte |
|---|---|
| Ficam: a aparência dos NPCs e as cartas | "uma das poucas coisas que quero que mantenha com certeza é a aparência dos npcs" e "mantenha as cartas tbm" (09/12) |
| Ficam as artes antigas dos 22 Arcanos | "deixe os arcanos antigos mesmo" (10/12) |
| A Melissa é a de cabelo curto do kit3 v2 | "não é essa melissa!!", "você havia feito uma lindinha de cabelo curto", "é a arte meu bem, não quero essa" (10/12). Memória: `melissa-cabelo-curto.md` |
| O olho da Melissa é roxo | "olho dela é roxo" (17/12 20:01). Isso vence a regra "sem roxo" da interface, porque vale só para ela |
| Nas cenas, o NPC fica atrás da caixa de diálogo; corpo inteiro só na primeira vez | "o npc não precisa aparecer inteiro acima da caixa de diálogo, no máximo só má primeira vez" (10/12) |
| RPG Maker só na Casa, na Igreja e nas Torres | "a parte de rpg maker fica pra casa, igreja e Torres mesmo" (09/12) |
| A Casa é RPG Maker em pixel art, com um quarto onde se personaliza o boneco (a 1ª vez é grátis) e aonde o NPC visitante pode ir | "a casa é um rpg maker em pixel art" e "deve ter o quarto..." (10/12) |
| Sem trava de gênero na personalização | "não há genderlock, mas quero ver tudo" (10/12) |
| No celular, a troca de opção é deslizando para cima e para baixo | "quero que seja deslizando no mobile, não indo para o lado" (09/12). Foi dito para o pagode; **não confirmado** se ainda vale no Sistema |

---

## 2. Pedidos

Legenda de status:
- ✅ **feito e aprovado**
- 🟡 **feito, aguardando aprovação**
- ⏳ **pendente**
- ⛔ **abandonado ou substituído**

### 2.1 Direção geral do v3

| Data | Palavras do dono | O que significa | Status | Evidência |
|---|---|---|---|---|
| 09/12 12:15 | "Valide todo o devo. coloque um crítico/diretor especialista em cada tela" | Validar o jogo inteiro com um crítico por área | ✅ feito (10 relatórios, notas 4–6) | `v3/criticas/00-RESUMO.md` |
| 09/12 | "o rpg maker principalmente tem muitos defeitos, nos personagens desfigurados" | Refazer os bonecos da Casa | ⏳ em andamento: a base dos NPCs foi decidida em 18/12 | `criticas/01-casa-rpg-maker.md` |
| 09/12 13:30 | "que ele sinta toda essa imersão. desde a cutscene até o sistema em si" | O objetivo do v3 é imersão total | vale sempre | `DIRECAO-DE-ARTE.md` §0 |
| 09/12 | "faça o caminho 2, mas pra essas áreas com rpg maker faça tela com o caminho 3" | Relógio com cidade pintada | ⛔ substituído (relógio, tech e teatro) | `v3/caminhos/`, `DIRECAO-DE-ARTE.md` |
| 09/12 | "detestei esses fundos e cenários. não se prenda a estética antiga" | Largar o roxo e o guache gótico | ✅ incorporado | memória `devo-v3-estetica-cromo.md` |
| 09/12 | "algo SEMELHANTE ao ominitrix... meio tech cyber" / "azul, champagne e preto" | Aparelho tech | ⛔ "odiei" e depois "esqueça essa linha tech" | `prova-aparelho/`, `prova-relogio/`, `tres-formas/`, `prova-horizonte/` |
| 09/12 21:19 | "faça á seu modo, esqueça essa linha tech. entenda o devo e gere as coisas" | Teatro de papel (conto de fadas gótico) | ⛔ aprovado na hora ("Sim, siga") e depois substituído | `prova-teatro/` |
| 11/12 07:17 | "fica um pouco distante do tema... procure por PlayStation 2 core" | Esboços Y2K, PS2 e TVs | ⛔ arquivado | `prova-y2k/`, `prova-ps2/`, `prova-tvs/`, `prova-transmissao/` (o Início foi aprovado: "Aprovo, pode seguir") |
| 11/12 07:52 | "isso tá muito realista e feio/desfigurado. faça com cod mesmo" | As artes de IA (Flux) foram reprovadas para as telas | ⛔ fase encerrada | `DIRECAO-TRANSMISSAO.md` |
| 11/12 14:08 | "conversei com outras pessoas da staff. siga com o teatro mesmo" | Voltar ao teatro e à Casa iso | ⛔ substituído em 17/12 | `prova-teatro/casa-iso.html` (críticos 9 / 9,2 / 9; o dono nunca respondeu) |
| 17/12 13:12 | "queremos uma interface estilo sword art online e esses manwhas e animes de sistemas. vfx e sfx também" | **Direção atual:** interface de "Sistema" | ✅ direção aceita | `prova-sistema/DIRECAO-SISTEMA.md` |
| 17/12 13:15 | "me gere artes de como seriam as duas opções" | Duas provas para comparar | ✅ | `prova-sistema/opcao-1-mundo.html`, `opcao-2-sistema.html`, `capturas/opcao-*` |
| 17/12 13:29 | "opção 2. que tenha modo dark e light" | Só o sistema, com tema claro e escuro | 🟡 6 telas feitas nos 2 temas, críticos ≥9,5 (rodada 6, 17/12 14:49). Os prints finais **provavelmente nunca foram mostrados**: eu disse que mandaria junto com o RPG Maker, e logo depois o assunto virou os chibis | `prova-sistema/sistema/index.html`, `sistema/telas/*`, `capturas/sistema-r6/` |
| 17/12 13:29 | "não quero o mesmo para telas diferentes" | Cada tela com seu próprio desenho | 🟡 feito nas 6 telas | `DIRECAO-SISTEMA.md` (tabela "Cada tela tem o seu desenho") |
| 17/12 13:29 | "ainda terá o rpg maker independente isso. mas tem que clicar em cima" | Entrar na Casa clicando nela, a partir do Sistema | 🟡 feito na tela Casa (botão "Entrar") | `sistema/telas/casa.js`, `sistema/chibi-ponte.js` |
| 17/12 13:29 | "me retorne quando for pelo menos 9,5. o rpg maker tbm" | O RPG Maker também precisa de 9,5 | ⏳ a última nota de arte do RPG foi **9,2** (chibi 9,0). Depois disso os chibis foram reprovados | transcrição de 17/12 15:01; `prova-teatro/capturas-chibi-r4/` |
| 17/12 13:29 | "eu tenho licença de vários sfx" | Pôr sons | 🟡 feito (pacotes CC0 / CC-BY do OpenGameArt) | `prova-sistema/sons/` |
| 17/12 13:51 | "depois ajuste os ícones e outras coisas pois estão mt simples" | Ícones e detalhes em camadas e com ornamento | 🟡 refeitos e aprovados pelos críticos; o dono **não confirmou** | memória `icones-nada-simples.md`; `sistema/base.css` |

### 2.2 Telas e cenas (era do teatro, de 09/12 a 11/12, hoje substituídas)

Os pedidos abaixo foram feitos para o teatro. A direção mudou, mas a **intenção** de vários deles provavelmente continua valendo (ver a seção 4).

| Data | Palavras do dono | O que significa | Status | Evidência |
|---|---|---|---|---|
| 09/12 22:40 | "não gosto dessas máscaras. A parte das cartas também. e a estátua está muito pra cima" | Sem máscaras; Cartas não podem parecer baralho comum | ⛔ teatro substituído | memória `devo-v3-estetica-cromo.md` |
| 09/12 23:46 | "esse poço ta mt generico" | O Poço precisa ter cara de DEVO, não de sítio | ⛔ / a intenção continua | idem |
| 10/12 00:34 | "a animação do balde subindo está incoerente" | Animação do Poço | ⛔ | — |
| 10/12 02:27 | "a tela dos deadly, achei a carta meio poluída" | Papel com texto pede moldura quieta | ⛔ / a intenção continua | memória `devo-v3-estetica-cromo.md` |
| 10/12 02:39 | "no devo existem cosméticos, incluindo borda de perfil, emblema e balão de chat. ajuste isso também." | Mostrar os cosméticos (borda, emblema, balão) | ⏳ **parece esquecido no Sistema.** Ali só existe o espaço "Cosmético / Moldura do relógio" no Status | `sistema/telas/status.js` |
| 10/12 17:04 | "tem elementos mal enquadrados (calendário)... a igreja tá mal encaixada" | Enquadramento do Calendário e da Igreja | ⛔ teatro | `prova-teatro/` |
| 10/12 17:23 | "pescoço dela tá estranho" (Melissa) | Corte do pescoço | ⛔ teatro | memória `melissa-cabelo-curto.md` |
| 11/12 06:12 | "o formato da casa anterior era melhor... quero o andar de cima, que é o quarto" | Casa em corte com o Quarto em cima | 🟡 Casa iso feita; o dono nunca respondeu | `prova-teatro/casa-iso.html`, `capturas-casa-iso/r6/` |
| 11/12 06:50 | "essa casa tá muito escura" | Casa mais clara | **não confirmado** se foi resolvido | `prova-teatro/casa-iso.js` |

### 2.3 Casa em RPG Maker, boneco e personalização

| Data | Palavras do dono | O que significa | Status | Evidência |
|---|---|---|---|---|
| 10/12 18:06 | "a casa é um rpg maker em pixel art" | Casa em pixel | 🟡 Casa iso com Quarto e Sala | `prova-teatro/quarto.html`, `sala-cena.js`, `casa-iso.html` |
| 10/12 18:41 | "animação amadora. faça muito mais grandes. design genérico também. npcs devem ser mais bem trabalhados" | Bonecos maiores e animação quadro a quadro | ⛔ aquela versão foi reprovada | memória `casa-pixel-quarto.md` |
| 10/12 18:41 | "deve ter o quarto... (a primeira vez é de graça)... onde seu npc visitante pode ir. coloque opções de pele, rosto, sobrancelha, cabelo, olho, expressões" | Quarto com criador de personagem | ✅ Quarto e criador aprovados em 11/12 ("sim"). Com os chibis novos, o criador **terá de ser refeito** | `prova-teatro/quarto.html`, `CASA-PIXEL-DIRECAO.md` |
| 10/12 19:55 | "tenha senso do cabelo e rosto dele... me mostre as opções femininas" | Opções femininas, sem trava de gênero | ✅ na época | memória `casa-pixel-quarto.md` |
| 11/12 01:28 | "aparencia está feia. quero algo mais jovem, como as referencias que passei" | Boneca jovem, no estilo das refs 01–03 | ✅ aprovada ("sim") e ⛔ substituída pelos chibis de 17/12 | `prova-teatro/capturas-jovem/` |
| 11/12 | Sala | Sala do térreo | 🟡 críticos 9/9/9; o dono nunca respondeu | `prova-teatro/sala-cena.js` |
| 17/12 13:29 | "não gostei dos chibis. procure chibi pixel art no pinterest" | Chibis novos com base no Pinterest | ✅ refs baixadas | `prova-sistema/refs-chibi/` |
| 17/12 15:04 | "não é pra fazer em cima do que já tem e sim refazer a risca das referências" | Refazer do zero | ⛔ versão "motor em camadas" reprovada | `chibi-novo/motor.py`, `boneca.py`, `npcs.py` |
| 17/12 15:35 | "jogador padrão até que está ok... o galo é maior, a coruja do msm tamanho... não se esqueça que vai ter personalização tbm" | Tamanhos diferentes por NPC e personalização obrigatória | ⏳ a personalização ainda não está pronta no estilo novo dos NPCs | memória `chibis-v3-tamanhos.md` |
| 17/12 17:49 | "cabeças achatadas, o galo está horrível. você tinha tido um pequeno acerto e estragou" | Voltar ao menino v1 | ✅ | `chibi-novo/v1.png`, `gen.py` |
| 17/12 18:11 | "siga nessa linha" | Seguir o traço do menino v1 | ⛔ para os NPCs (ver 18/12). **Para o jogador: não confirmado** | `chibi-novo/linha1.py` |
| 17/12 18:19 | "não precisa seguir a risca. quero rostos diferentes" | Rostos variados para o jogador | ✅ 5 olhos e 6 bocas | `chibi-novo/rosto.py`, `rostos-v1.png` |
| 17/12 18:30–18:36 | "faça mais cabelos... forte em qualidade, não quantidade"; "mais 'masculinos' de preferência"; "falta tbm coisas adicionais como barba, blush, olho fechado" | Mais cabelos masculinos e extras do rosto | ✅ o dono seguiu ("pode ir pra coruja"). São 14 cabelos, barbas, blush e olhos fechados | `chibi-novo/cortes2.py`, `masc.py`, `extras-v1.png`, `personalizacao-v2.png` |
| 17/12 | (jogador) | Jogador chibi grande | ✅ aprovado em 17/12. ⚠ Ficou no estilo "cabeção", e os NPCs agora seguem a estatura esguia do kit3. **18/12: dono decidiu "jogador esguio também" e "não quero do kit3, não quero os últimos que fez"**: depois corrigiu: "quero os últimos que fez mas ADAPTADOS" → o jogador v3 (`chibi-novo/jogador.py`, rostos e cortes) adaptado à estatura esguia dos NPCs; nada do kit3 | `chibi-novo/jogador.py`, `jogador-v1.png` |

### 2.4 NPCs (sprites)

| Data | Palavras do dono | O que significa | Status | Evidência |
|---|---|---|---|---|
| 17/12 18:42 | "vai gostei. ela é tão bonita. se inspire nesse rosto" / "deixe o mais fiel possível, mas na paleta dela" | Coruja com o rosto da ref da menina gótica | ✅ v1 aprovada ("deixe assim mesmo"). ⛔ Depois substituída pela Coruja do kit3 (18/12) | `chibi-novo/coruja.py`, `coruja_v5.py` |
| 17/12 19:19–19:37 | "ele tá HORRÍVEL"; "n gostei do formato do rosto dele"; "e ele é maior"; "Rosto 2"; "Aprovado" | Galo em pixel à mão | ✅ aprovado e depois ⛔ substituído (18/12) | `chibi-novo/galo.py`, `galo_v1.py`, `galo_v2.py` |
| 17/12 20:01–22:15 | "olho dela é roxo. não gostei do cabelo e ea roupa"; "ajuste a roupa"; "2. esse não é o penteado dela" | Melissa em pixel à mão (roupa 2, chanel em cogumelo) | ⛔ substituída | `chibi-novo/melissa*.py` |
| 17/12 22:52–22:53 | "os npcs em geral não estão me agradando." / "estão parecendo bonequinhos, menos bonitos que as artes. gere primeiro uma versão chibi deles e depois o pixel" | Chibi ilustrado primeiro, pixel depois | ⛔ substituído (18/12 00:54) | `prova-sistema/chibi-ilustrado/` |
| 17/12 23:27 | "melissa tem o olho meio puxado, o galo tbm é estreito. seja mais criterioso" | Olhos fiéis à arte | regra que continua valendo | memória `chibis-v3-tamanhos.md` |
| 17/12 23:44 | "esse exemplo aqui que vc fez. quero que os npcs sejam assim (em questão de estatura)" | Estatura dos sprites do kit3 v2 | ✅ regra adotada | `chibi-ilustrado/referencia-sprites-v2.png`, `v2/kit3/art/npc-chibi/coruja.png` |
| 18/12 00:36 | "compare lado a lado. e pode deixar o galo só um pouco maior, não muito" | Galo só um pouco maior (vale mais que os "+40%" de 17/12) | ✅ | `npc-sprites/galo-proporcao.png` |
| 18/12 00:49 | "chibi não é só diminuir o tamanho... rode um subagente para validar" | Construir a proporção, não só encolher | ✅ regra; as medidas estão na memória | memória `chibis-v3-tamanhos.md` |
| 18/12 00:54 | "veja, esses não estão ruins, só o galo que precisa de ajuste fino. e falta o rato" | Os sprites do kit3 v2 viram a base: Coruja, Galo, Melissa, Javali, Padre (Erick) e Carteiro (Simon) | ✅ decisão | `v2/kit3/art/npc-chibi/{coruja,galo,melissa,javali,erick,simon}.png` |
| 18/12 00:55 | "o galo é mais carismático, e tem que arrumar o corte dele" | Corte vinho com undercut e sorriso confiante | ✅ (ver a linha seguinte) | `npc-sprites/galo3.png` |
| 18/12 01:22 | "galo tá cabeçudo. ajuste uniformemente não apenas diminua" | Refazer o corpo inteiro (cabeça ≈0,32 da altura) | ✅ aprovado às 01:41 | `npc-sprites/galo3.png`, `galo-antes-depois.png`, `fatiar.py` |
| 18/12 00:54 | "falta o rato" | Sprite novo do Rato | ✅ aprovado às 01:41 | `npc-sprites/rato.png`, `rato-andar.png` |
| 18/12 01:33 | "ajuste o olho do carteiro" / "o problema é que uma íris parece maior que a outra" | Íris iguais | ✅ aprovado às 01:41 | `npc-sprites/simon.png`, `olhos_carteiro.py`, `carteiro-antes-depois.png` |
| 18/12 01:41 | "aprovo os três." | Galo, Rato e Carteiro aprovados | ✅ | `npc-sprites/` |
| 18/12 | (pergunta minha) Carteiro: olho cinza na arte e castanho-alaranjado no sprite; marquinha vermelha de boca no perfil ao falar | Detalhes que eu apontei | ⏳ **não confirmado.** Ele aprovou sem comentar esses dois pontos | transcrição de 18/12 01:35 |
| 18/12 | Quadros de falar do Galo e do Rato | Prometidos "depois da aprovação" | 🟡 feitos (01:42); ainda **não mostrados** ao dono e ainda sem crítico e supervisor próprios | `npc-sprites/rato-fala.png`, `galo-rosto-quadros.png` |
| 18/12 01:42 | "não gosto desses riscos no olho quando o personagem pisca, inclusive do carteiro" | Olho fechado como **curva suave**, não um risco reto. Vale para **todos** os NPCs (Galo, Rato, Carteiro, Coruja, Melissa, Javali, Padre) | ✅ **pronto, falta o dono ver.** Arco ◡ em Galo, Carteiro, Coruja, Javali e Padre; Melissa já tinha curva; o Rato não pisca (olhos costurados). 5 rodadas de crítico e supervisor separados até passar 9,5 | `npc-sprites/piscar-todos.png`, `piscar-elenco.png`, `piscar-todos.gif`, scripts `piscar_*.py` |
| 18/12 | (cuidado) | O conserto do piscar regravou `galo3.png` e `simon.png`, que o dono aprovou às 01:41. Os quadros parados e de andar têm de continuar **idênticos** aos aprovados; só os quadros de piscar podem mudar | ✅ conferido pelo supervisor: só os quadros de piscar mudaram | cópias aprovadas: `npc-sprites/galo3-antes-piscar.png`, `simon-antes-piscar.png` |
| — | Corvo e Herdeiro | São NPCs do jogo, mas não têm sprite no kit3 v2 | ⏳ pendente (não foram citados desde 17/12) | existem em `public/images/npc/corvo` e `herdeiro`; faltam em `v2/kit3/art/npc-chibi/` |
| — | Melissa no estilo kit3 | Usar `melissa.png` do kit3 como base | ✅ base decidida; **não confirmado** se precisa de ajuste (olho roxo e puxado) | `v2/kit3/art/npc-chibi/melissa.png` |

### 2.5 Textos do dono e de conteúdo (09/12)

| Data | Palavras do dono | O que significa | Status | Evidência |
|---|---|---|---|---|
| 09/12 | "mantenha as cartas tbm. e essas" (com coleções coladas) | Guardar os textos literais das coleções, Virtudes, habilidades e diálogos do Galo | ✅ guardados (commit `2c7e8fe5`) | `v3/dono/*.md` |
| 09/12 | (lacunas apontadas pelos críticos) | Faltam: tabelas de Virtudes, listas de Paus, Ouros, Copas e Taças, Força IV e VII, numeração da Enchanted Shimmer, "condicional secreta", ficha do Galo | ⏳ **depende do dono** | `criticas/00-RESUMO.md` ("Lacunas") |
| 17/12 | (pergunta minha) Texto de 13 móveis da Casa, que hoje dizem só "Você está perto…" | Falas para os móveis | ⏳ **depende do dono** | transcrição de 17/12 14:51 |
| 17/12 | (pergunta minha) A frase "O relógio da lareira marca 14h47." (não é dele) | Manter ou tirar | ⏳ **não confirmado** | transcrição de 17/12 14:49 |
| 09/12 | Três links do Google Docs | Não abriram (sem acesso) | ⏳ | `criticas/00-RESUMO.md` |

### 2.6 Sistema único de animação dos personagens (18/12)

| Data | Palavras do dono | O que significa | Status | Evidência |
|---|---|---|---|---|
| 18/12 01:46 | "quando, e somente quando terminar o que pedi faça essa parte posteriormente. tenha em mente que é genérico e peguei da ia. extraia o que faz sentido e aplique." (com um texto longo colado) | Um sistema só de animação para todos os personagens (parado, piscar, andar, falar, reação, entrada e saída), com personalidade por personagem. **Primeiro passo: só a análise e o plano, e esperar a aprovação** antes de mexer no código | ⏳ **esperando.** Só começa depois que os sprites e o piscar estiverem fechados | `dono/PEDIDO-ANIMACAO-GLOBAL.md` (resumo; o texto original está na conversa) |

---

## 3. Reprovações e o que aprendemos

| Quando | O que foi reprovado | Palavras dele | Lição |
|---|---|---|---|
| 09/12 | Fundos góticos roxos em guache | "detestei esses fundos e cenários" | Não voltar à estética antiga |
| 09/12 | Peças fora da lanterna e pagode distante e vazio | "não gostei como está agora, saindo do objeto"; "tudo está meio distante da tela, falta preenchimento" | Cena próxima e cheia; o fundo com acabamento de peça |
| 09/12 | Pagode com mundo de xadrez | "muito poluído" | Cheio, mas sem poluir |
| 09/12 | Aparelho 3D feito por código | "odiei" / "o relógio está feio, os icones simples, fundo sem vida" | Forma procedural não chega na riqueza que ele quer |
| 09/12 | Telas em fatias, em vez do exemplo dele | "olha o seu próprio exemplo do caminho 2" | Reproduzir o exemplo que ele aponta antes de inventar |
| 09/12 | Arte que reaproveitava material antigo | "não recicle as coisas" | Nada reaproveitado, nem em prova |
| 09/12 | Relógio literal e forma Horizonte | "não quero um literal relógio"; "esqueça essa linha tech" | Não ficar preso a um conceito; entender o DEVO |
| 09/12 e 10/12 | Máscaras, cartas de baralho comum, poço de sítio, carta do Deadly poluída | "não gosto dessas máscaras"; "esse poço ta mt generico"; "meio poluída" | Cada peça com cara de DEVO; papel com texto pede moldura quieta |
| 10/12 | Melissa de cabelo comprido | "não é essa melissa!!" | Melissa = bob platinado do kit3 v2 |
| 10/12 | NPC inteiro acima da caixa | "no máximo só má primeira vez" | Enquadrar perto, atrás da caixa |
| 10/12 | 1ª Casa em pixel (sprites de IA) | "animação amadora... design genérico" | Bonecos maiores, animação quadro a quadro, caprichados |
| 10/12 | Cabelo e rosto do boneco | "não! tenha senso do cabelo e rosto dele, estão péssimos" | Rosto e cabelo são o centro do boneco |
| 11/12 | Boneca mais velha | "aparencia está feia. quero algo mais jovem" | Seguir as refs jovens (01–03) |
| 11/12 | Casa escura | "essa casa tá muito escura" | Cuidar da luz |
| 11/12 | Artes de IA (Flux) para as telas | "isso tá muito realista e feio/desfigurado" | O Flux sai realista e deformado; usar código ou outro gerador |
| 17/12 | Ícones de traço fino | "estão mt simples" | Ícones em camadas e com ornamento |
| 17/12 | Chibi antigo e "motor em camadas" | "cabeças achatadas, o galo está horrível. você tinha tido um pequeno acerto e estragou invés de melhorar" | Não piorar o que ele já elogiou; geometria automática achata as cabeças |
| 17/12 | Coruja "melhorada" pelo crítico | preferiu a v1: "deixe assim mesmo" | A nota do crítico não vale mais que o gosto dele |
| 17/12 | Galo pixel v1 | "ele tá HORRÍVEL" / "n gostei do formato do rosto dele" | Rosto fino e oval; mostrar opções numeradas |
| 17/12 | Melissa pixel | "olho dela é roxo"; "esse não é o penteado dela" | Conferir cor e penteado na arte oficial |
| 17/12 | NPCs pixel à mão em geral | "estão parecendo bonequinhos, menos bonitos que as artes" | Pixel feito à mão não chegou na beleza das artes |
| 17/12 | Chibis ilustrados do Flux | "melissa tem o olho meio puxado, o galo tbm é estreito. seja mais criterioso" | O Flux faz olho redondo genérico; o Codex image_gen copiou melhor |
| 18/12 | Chibis com rosto exagerado | "meu deus claro que não. compare lado a lado" | Conferir rosto por rosto com a arte antes de mostrar |
| 18/12 | Proporção "adulto encolhido" | "chibi não é só diminuir o tamanho" | Construir a proporção (cabeça ≈0,32–0,38 da altura, sem pescoço, pernas retas) |
| 18/12 | Galo cabeçudo (cabeça 0,39) | "ajuste uniformemente não apenas diminua" | Medir cabeça/altura de cada NPC antes de mostrar; homem adulto ≈0,32 |
| 18/12 | Íris do Carteiro diferentes | "uma íris parece maior que a outra" | Conferir simetria pixel a pixel |
| 18/12 | Olho fechado como risco reto, ao piscar | "não gosto desses riscos no olho quando o personagem pisca, inclusive do carteiro" | O piscar era feito por fórmula e ninguém olhou. Todo quadro de animação passa por crítico e supervisor, em todos os NPCs |
| 18/12 | O dia todo | "está me dando entregas muito abaixo do padrão" / "antes eu não corrigia tanto" | Conferir antes de mostrar, validar com subagente e não entregar com pressa |

---

## 4. Próximos passos prováveis

A ordem é a que o dono parece querer. Tudo depende da aprovação dele.

1. **Responder ao pedido de orientação.** Ele pediu "procure ferramentas". Mostrar o que vai mudar na entrega:
   - Codex image_gen para os chibis;
   - um subagente de proporção que mede antes de mostrar;
   - comparação lado a lado com a arte em toda entrega;
   - um crítico e um supervisor para cada parte (`METODO-QUALIDADE.md`);
   - o plugin SpriteCook só com autorização dele, porque precisa de conta externa.
2. **Fechar os sprites dos NPCs na base do kit3** (cada parte com o próprio crítico e o próprio supervisor):
   - **piscar com olho em curva, não em risco, em todos os NPCs** (✅ aprovado em 18/12), conferindo que os quadros já aprovados do Galo e do Carteiro não mudaram;
   - mostrar os quadros de falar do Galo e do Rato (já feitos), com GIF;
   - perguntar sobre o olho do Carteiro (cinza ou castanho) e a marquinha de boca no perfil;
   - conferir a Melissa do kit3 (olho roxo e puxado) e a Coruja do kit3;
   - fazer **Corvo e Herdeiro**, que não têm sprite;
   - depois disso, e só depois: a **análise e o plano** do sistema único de animação (seção 2.6), sem mexer no código até ele aprovar.
3. **Decidir o jogador:** o chibi aprovado em 17/12 é "cabeção", e os NPCs agora são esguios. Perguntar se o jogador segue a estatura do kit3. Em seguida, refazer a **personalização** (pele, rosto, sobrancelha, cabelo, olhos, expressões, barba, blush; sem trava de gênero; 1ª vez grátis no Quarto).
4. **Pôr os chibis novos na Casa em RPG Maker** e levar os críticos de arte e de interação até **9,5**. A última nota de arte foi 9,2. Depois disso vem a visita do NPC na Sala e no Quarto, com as falas literais do Galo.
5. **Mostrar ao dono o Sistema** (6 telas, claro e escuro, computador e celular, prints de `capturas/sistema-r6/` e sons) e pedir a aprovação dele. Os críticos já passaram de 9,5, mas **não está confirmado** que ele viu.
6. **Telas do Sistema que faltam** (cada uma com desenho próprio): Torres, Igreja, Record e Deadly Vote, Virtudes, Mesa, Sala de Jogos, Corporações, Trocas, Calendário, Mensagens, Perfil e **Cosméticos** (borda de perfil, emblema e balão de chat, pedidos em 10/12).
7. **Igreja e Torres em RPG Maker**, com o NPC atrás da caixa de diálogo.
8. **Textos que faltam do dono:**
   - 13 móveis;
   - a frase da lareira;
   - as lacunas das Virtudes, da Força, das coleções e do Galo.
9. **Salvar no git** o trabalho do v3, que hoje está todo fora de commit, depois de perguntar.
10. **Mais tarde:** levar o v3 ao jogo (Next.js) e publicar, sempre perguntando "Posso publicar?".

Pendências antigas do jogo publicado, que não são do v3 mas seguem em aberto (`devo-redesign/CLAUDE.md`, 22/10):
- prêmio "Arcano" (narrador, Anfitrião e jogador);
- Força sem o Estágio IV;
- molde de Xadrez sem visual;
- `cookieCache`, que depende do dono.

## 18/12 (manhã): jogador esguio

- Base do jogador esguio (menino e menina) pronta em `prova-sistema/jogador-esguio/` (jogador-m.png, jogador-f.png,
  formato dos NPCs 80x96). Design do jogador-v1 adaptado à estatura da família; nada do kit3.
  Crítico: 7,8/8,2 → 8,6/8,9 → 9,1/9,2 → **9,5/9,5**. Supervisor: GO (refazível do zero:
  `python -I -B fatiar.py m4 f3; python -B passo.py; python -B nuca.py; python -B retoque.py; python -B pranchas.py`).
  Decisão: o andar de lado com o calcanhar na frente segue o do Carteiro e do Galo aprovados.
  ✅ **aprovado pelo dono em 18/12** ("aprovo"). Agora: piscar em ◡ e fala (colunas 5–7), personalização em camadas, e só então o plano da animação global.
- Piscar (◡) e fala do jogador: colunas 5–7 por `prova-sistema/jogador-esguio/rosto.py` (rodar depois do retoque.py).
  Crítico 9,5 (menino) / 9,6 (menina); supervisor GO. ✅ **aprovado pelo dono em 18/12**.
- Prova da personalização em camadas (18/12, pedido "1"): cabeça padrão = a do menino aprovado; careca (`cabeca.py`),
  cortes gerados com cabelo azul e recortados (`cortes.py`, `cortes/<nome>/`), 6 tons por cor (castanho, preto,
  platinado, ruivo, vinho), rosto "menina" levado para a cabeça padrão (`rostos.py`), montagem `compor.py`,
  pranchas `pranchas_pers.py` → prova-personalizacao.png, prova-cores.png, prova-andar.gif.
  Crítico 7,0 → 8,6 → 9,2 → 8,8 → **9,5** (curto, longo, chanel); supervisor GO. O rabo de cavalo ficou de fora
  (3 gerações sem passar). ✅ APROVADA pelo dono em 18/12 ("aprovo, pode seguir") → conjunto completo.
