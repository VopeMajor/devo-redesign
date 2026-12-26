# Direção da abertura nova (DEVO v3) — ARQUIVADA

Estado: em 26/12/2026 o dono viu as três primeiras cenas novas e preferiu a abertura antiga ("eu gosto de como estava
antes de te pedir. mas queria que a animação do chão após a tesoura fosse melhor. faça isso somente"). O jogo usa a
abertura antiga com o chão refeito (`components/devo/intro/theater-fall.tsx`). O código das cenas novas está guardado em
`docs/redesign/v3/abertura-guardada/`. Não retomar sem o dono pedir.

## Regras do dono

- Fica subjetivo qual dos irmãos voltou ("é pra ficar subjetivo qual dos irmãos que ficou"). Nenhum quadro pode
  dar pista: laço, cabelo, vestido, boina, short, altura, lado da mão ou qual pulso tem o fio.
- O texto da abertura não muda uma palavra (`lib/devo/prologue-script.ts`).
- As cores das chamas são as de sempre: `#9E0F2A`, `#FF4F12`, `#FFB52E`, `#FFE066`.
- No celular tudo cabe em pé, sem rolar; a caixa de texto cobre o quarto de baixo.

## A ideia

O elo entre os irmãos são as mãos dadas. O mundo deles é de papel, e a tesoura corta esse mundo: o corte vira a fenda.
Caem os dois; sobram dois recortes vazios de mãos dadas. No fim vemos pelos olhos de quem voltou, sem saber quem é.
Nada de fio, corda ou laço ligando os dois.

## Cenas

| # | Trecho | Plano |
|---|---|---|
| 1 | escuro | uma fresta de luz na cortina fechada |
| 2 | boato | a cortina abre; a câmera atravessa o pano e entra na floresta |
| 3 | irmãos | plano aberto andando com eles, de mãos dadas |
| 4 | menino | plano médio de baixo; ele puxa a mão para a frente |
| 5 | menina | detalhe da mão que segura firme, depois o rosto |
| 6 | mãos dadas | contra um sol enorme; o muro e as espadas ficam apagados pela luz |
| 7 | presságio 1 | close das mãos; a sombra das lâminas cruza; silêncio |
| 8 | presságio 2 | a câmera recua: era um teatrinho, e a mão gigante entra com a tesoura |
| 9 | tropeço | três cortes: lâmina no papel do chão, o corte corre até os pés, as mãos escapam; 0,4 s de silêncio |
| 10 | queda | de cima: ficam dois recortes vazios; os dois giram, trocam de lado e viram pontos iguais |
| 11 | abismo 1 | escuro; o baque só no som; aparas de papel caem devagar |
| 12 | abismo 2 | duas mãos idênticas, sem manga, quase se tocando |
| 13 | Morte 1 | de baixo: a silhueta tapa a luz; só a fita vermelha acesa |
| 14 | Morte 2 | a luz a alcança: rosto, relógio e a mão oferecida |
| 15 | Morte 3 | o relógio: dois ponteiros viram um, dois reflexos se juntam |
| 16 | fogo | duas chamas iguais se trançam três vezes, e só uma brasa sai |
| 17 | volta 1 | a beira da fenda; uma mão com fuligem agarra o papel |
| 18 | volta 2 | pelos olhos de quem voltou: as duas mãos vazias e os dois recortes em chamas |
| 19 | escuro | as pálpebras fecham |

## Movimento

- Cortes de verdade entre planos, nunca tudo deslizando na mesma tela. Duração total perto de 80 s.
- Personagens a 12 quadros por segundo, com malha de ossos sobre as pinturas; cabelo, saia e capa atrasam o gesto.
- Braços pintados no lugar dos vetoriais. Close redesenhado quando a pintura passar de 2,5 vezes o tamanho.
- Três silêncios; sons presos ao relógio da animação; nenhum clique de menu dentro da cena.
- Com movimento reduzido: um quadro-chave parado por cena.

## Traço e luz

Linha marrom `#2E1C14`, hachura, papel velho. Uma fonte de luz visível por cena. Preto nunca chapado.

## Ordem de construção

1. Motor com cortes.
2. Cenas 8, 9 e 18 em rascunho animado, para o dono ver.
3. As demais cenas, som e versão de movimento reduzido.
4. Críticos (nota 9,5 ou mais), celular e computador, testes e pedido de publicação.

Amostras: `docs/redesign/v3/abertura-amostras/`.
