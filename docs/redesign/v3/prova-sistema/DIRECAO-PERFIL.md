# DEVO v3 · Perfil e cosméticos (direção de arte)

Pedidos do dono:
- 20/12: "a foto de perfil pode ser personalizável depois? além disso os cosméticos precisam de revisão dps".
- 21/12: "1. quero cosméticos variados como o discord. tenho licenças então pode replicar alguns".
- 21/12: "2". Ficam os 6 tipos de hoje, com arte nova e mais variada, sem tipos novos.

Esta direção segue a do Sistema (`DIRECAO-SISTEMA.md`): mesmos tokens, fontes, moldura de aço e regras do celular sem rolar.

## Conceito

O Perfil é **o seu registro no Sistema**: um cartão vertical, como o perfil do Discord. Nele o jogador se vê como os outros o veem: a foto com a moldura, o nome com o estilo, o emblema, a borda e um balão de exemplo.

Os cosméticos são **relíquias que o Sistema reconhece**. Cada uma tem um pequeno ritual de movimento:
- um anel que gira;
- uma chama que respira;
- uma pena que cai;
- o Galo que espia por cima da foto.

O que o jogador deve sentir: "isto é meu e os outros vão ver". É vaidade de colecionador, no tom do Discord, mas dentro do mundo gótico do DEVO.

## Os 6 tipos e a variedade

Ficam as quantidades de hoje: 11 molduras do avatar, 11 do miniperfil, 14 emblemas, 10 balões, 13 estilos de nome e 7 bordas, num total de 66.

A variedade vem de **coleções temáticas**, como as lojas do Discord. Cada coleção tem peças de vários tipos que combinam entre si.

| coleção | clima | exemplos de peça |
|---|---|---|
| **Sistema** | linhas de luz, HUD, SAO | anel de dados girando; nome com varredura; balão de janela |
| **Relógio** | engrenagens, ponteiros, badaladas | ponteiros correndo em volta da foto; emblema de ampulheta virando |
| **Bichos da Casa** | Galo, Coruja, Javali, Rato (chibis) | o Galo espiando em cima da foto; penas da Coruja caindo; o Rato no canto do balão |
| **Igreja** | vitral, velas, sinos | moldura de vitral que acende; chama de vela no nome |
| **Arcanos** | tarô, estrelas, ouro | lâmina girando atrás da foto; nome dourado com estrela |
| **Sangue e espinhos** | rosas, carmim, espinhos | coroa de espinhos com rosa que abre; balão com gota |
| **Névoa** | fantasma, lua, neblina | névoa que passa pela moldura; nome que some e volta |
| **Festas** | Natal, eventos do Calendário | guirlanda com neve; emblema de presente |

Quando houver data especial ou parceria, entram outras coleções.

**Raridade aparece no material:**
- Comum: fio de aço, parado ou com um brilho só.
- Rara: aço com detalhe colorido e um movimento.
- Épica: várias camadas e dois movimentos.
- Lendária e Arcano: ilustrada, com personagem ou partícula e movimento contínuo e suave.

## Como as peças são feitas

- **Molduras e bordas** são camadas em SVG (aço, fio, gemas) mais uma camada ilustrada quando for personagem, como o Galo ou a Coruja. A camada ilustrada usa a arte normal, não pixel; os chibis ilustrados já aprovados servem de base.
- **Emblemas** são ícones com camadas e ornamento, nada de traço simples (pedido do dono em 17/12).
- **Estilo do nome** é texto vivo com gradiente, contorno, brilho, partícula ou varredura. Continua lendo bem nos dois temas.
- **Balão de chat** tem a borda desenhada e um enfeite num canto (orelha, pena, gota, engrenagem). O texto fica sempre sobre um fundo liso.
- **Animação:** só CSS e SVG, sem vídeo nem GIF. Pausa fora da tela e com "reduzir movimento"; nesse caso fica a pose mais bonita, parada.

## Composição da tela Perfil

**Computador:** três colunas.
1. **Cartão do jogador**, o ponto focal, à esquerda:
   - a borda do perfil é a capa do topo;
   - a foto grande com a moldura;
   - o nome com o estilo e o emblema;
   - o ID.Record;
   - um balão de exemplo;
   - os números (Ranking, Vitórias, Deadly Votes);
   - o botão "Trocar foto" fica junto da foto.
2. **Coleção** no meio:
   - abas Molduras · Emblemas · Balões · Nome · Bordas;
   - grade de relíquias, com filtro por coleção;
   - as bloqueadas aparecem em silhueta com cadeado;
   - ao tocar numa peça, ela aparece **no cartão** na hora (prévia), e o detalhe mostra origem, raridade, "Como obteve" e Equipar.
3. **Diário e Convites** à direita, em abas: as cápsulas do Poço e a cota de convites.

**Celular:** sem rolar. São páginas para o lado: **Cartão · Coleção · Diário · Convites**.
- Na Coleção, a prévia é um mini-cartão no topo da página.
- A foto abre o editor (arrastar, pinça, régua de zoom de 1x a 4x, Redefinir, Salvar) numa janela do Sistema.

**Avisos do Gerente:** saem do Perfil e vão para a central de avisos já aprovada (Alerta crítico / Diretriz / Lembrete).

## Movimento

1. **Equipar:** a peça sai da grade, voa até o cartão e encaixa com um clique metálico e um brilho de 1 volta. Dura 450 ms.
2. **Prévia:** a peça aparece no cartão com fade e um leve zoom de 0,96 → 1, em 220 ms. Ao sair da prévia, o cartão volta ao que está equipado.
3. **Repouso das peças:** cada peça tem um laço de 3 a 8 s. No máximo 3 peças animadas ao mesmo tempo na tela; as da grade só animam ao passar o mouse ou com foco.
4. **Desbloqueio (vindo do Poço ou de evento):** a silhueta se acende de baixo para cima na cor da raridade.
5. **Reduzir movimento:** sem voo, sem laços; troca direta.

## Proibido

- Copiar peças do Discord. Fica o formato e a graça, com arte própria.
- Molduras de geometria simples (círculo com contorno e só isso); isso foi reprovado várias vezes.
- Brilho neon genérico em tudo. O brilho é da raridade, não de enfeite.
- Pixel art nas peças. O pixel é só da Casa e das Torres.
- Peças que cubram o rosto da foto ou deixem o nome ilegível.
- Animação em todas as peças da grade ao mesmo tempo.

## Decisões minhas (o dono não pediu; pode mudar)

- As coleções temáticas e os nomes delas.
- O Perfil vira uma tela própria. Hoje ele está dentro do Record.
- Os avisos do Gerente vão para a central de avisos.
- A prévia aparece no próprio cartão do jogador.
- Antes de construir, uma prancha com 1 peça de cada tipo em 3 coleções (Sistema, Bichos da Casa, Igreja) para o dono aprovar o nível.

## Correção do dono (21/12) — estilo das decorações do Discord

- Prancha 1 (vetor simples) reprovada: "muito simples". Prancha 2 (molduras ilustradas grossas) reprovada:
  "a arte não combina com o sistema e tem um que o gato cobre tudo. novamente, emule o estilo do discord."
- Regra nova, tirada da loja do Discord: a decoração é **leve**. Aro fino + 1 a 3 enfeites na borda
  (asas em cima, um objeto pendurado num canto, orelhas, um ramo). A foto fica **sempre inteira à vista**;
  nada passa da borda para dentro do rosto. A decoração ocupa no máximo 1,2× o tamanho da foto.
- Traço: vetor com sombra em dois tons (cel-shading), contorno escuro limpo, brilho de ponta e um halo
  ciano do Sistema. Cores do Sistema: aço, azul-noite, ciano; carmim e ouro só como acento.
- Montagem: o aro fino é desenhado em código (aço + brilho ciano); os enfeites são figuras recortadas
  do pipeline (`v3d-*`) que se mexem sozinhas (asas batem, relógio balança, chama tremula).

## Reprovado pelo dono (24/12): asas no Flux

- Teste único no Flux (asas de aço em volta da foto, traço de adesivo com contorno grosso): "péssimo não quero nada assim".
- Não usar o Flux para as peças do Perfil nem repetir asas nesse traço.
