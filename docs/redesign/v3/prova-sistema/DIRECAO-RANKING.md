# Direção: Ranking da Temporada (tela 11d)

Situação: TELA PRONTA APROVADA pelo dono em 23/12 ("1"). Prévia: `sistema/prova-ranking-sistema.html?cat=mortes&lista#ranking`.
A 1ª versão (relógio e autômatos em gravura) chegou a ser aprovada, mas o dono pediu ao começar a construção: "na verdade não, deixa mais na estética principal". Não usar a cena de gravura nem os autômatos.
Textos literais do Rup: `docs/redesign/v2/NOTAS-RUP-02-11.md`, item 4 (os cinco nomes das categorias).

## Conceito: "A projeção dos três"
O Sistema projeta as fichas dos três primeiros sobre plataformas de luz, como o pedestal do Status. Em volta, o anel da temporada: cada traço é um dia, os acesos já passaram.

## Paleta e peças
As do Sistema: azul-noite, fio de luz, moldura de aço, gemas em carmim, medalhões cromados. Âmbar só no valor do primeiro e na sua posição.
Ícones novos no traço dos outros: ampulheta, crânio, espada.

## Tela
- **Pódio:** fichas com a foto do jogador (sem foto, o ícone padrão), nome, valor e medalhão com a posição.
- **Categorias:** cinco medalhões; a escolhida acende em carmim. O nome do Rup aparece inteiro embaixo.
- **Lista:** do 4º ao 50º, em páginas; a barra compara com o primeiro. Empate divide a posição (`=`). Tocar abre o miniperfil.
- **Você:** posição, valor e quanto falta para subir; no pódio; sem registro; fora dos 50.
- **Mortes:** fotos em preto e branco com faixa de luto no canto. Nenhuma piada escrita.

## Celular, sem rolar
Duas páginas lado a lado, como Status e Deadly Votes: Pódio e Lista. A sua posição fica nas duas.

## Movimento e som
Entrada: as plataformas acendem e as fichas sobem na luz, terceiro, segundo e primeiro. Trocar de categoria: a projeção falha por um instante e volta com os novos.
O anel gira devagar. Movimento reduzido: troca direta. Sons do Sistema já aprovados.

## Estados
Temporada aberta; encerrada; categoria vazia; menos de três jogadores; empate; carregando; erro.

## Decisões que faltam (não travam o desenho)
Se há prêmio no fim; se a temporada é a mesma do Conflito. No jogo real o ranking ainda não existe: contagem e fechamento são do servidor.
