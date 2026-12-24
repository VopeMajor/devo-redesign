# DEVO v3 — Sala de Trocas (direção, 21/12/2026)

Tela 5 da fila. É interface de Sistema (janelas em aço, tema escuro e claro); não é RPG Maker
(pixel só em Casa, Igreja e Torres).

## O que a tela faz hoje (nada pode se perder)
- **Corredor:** 8 salas numeradas (livre, ocupada, sua), contagem "N de 8 salas livres" e régua do corredor.
  Sem cartas (ou com todas no Salão das Máscaras), as portas ficam trancadas e um aviso explica o porquê.
- **Protocolo:** 6 regras (texto atual em `lib/devo/trade-rooms.ts`) e a frase "Uma troca às cegas é um teste
  de caráter." — O Herdeiro (literal).
- **Sala:** regra da casa "Mesma raridade · às cegas até a revelação"; mesa com "Espaço do outro" e "Seu espaço";
  escolher a carta (as cartas presas no Salão aparecem trancadas); esperar; negociar; Aceitar; as duas cartas viram
  juntas; "Você recebeu" + selo "Troca final"; sair antes de aceitar devolve as cartas; o outro pode fugir.
- **Canal:** chat livre, 4 frases prontas, "digitando…", canal fechado sem parceiro.

## Conceito
Uma ala do Sistema com portas numeradas: cada sala é uma placa de aço com uma luz de estado. Dentro, uma mesa
de negociação às cegas: duas cartas viradas, frente a frente, e o canal ao lado. O jogador deve sentir
desconfiança e suspense até as duas cartas virarem ao mesmo tempo.

## Computador
1. **Corredor:** janela grande com as 8 portas em 4×2. Cada porta: placa de aço chanfrada, número romano gravado,
   uma fresta de luz embaixo (ciano = livre, carmim = sua, apagada = ocupada), legenda curta ("Mesa vazia",
   "Em negociação", "Sua carta espera"). Ao lado, a janela **Protocolo** com as 6 regras em romanos e a frase do Herdeiro.
2. **Sala:** três janelas — **Mesa** no centro (regra da casa no topo, carta do outro em cima, a sua embaixo, Aceitar),
   **Canal** à direita, **Suas cartas** embaixo (fileira de cartas para pôr na mesa).

## Celular (cabe inteiro, só se arrasta para o lado)
- Corredor: páginas **Portas · Protocolo** (as 8 portas em 2×4 cabem na tela).
- Sala: páginas **Mesa · Canal**; enquanto escolhe a carta, a fileira "Suas cartas" ocupa a parte de baixo da Mesa.
  Mensagem nova no Canal acende um ponto na aba.

## Movimento e som
- Portas livres: a fresta de luz respira devagar. Ao entrar: a porta se abre em duas metades e a janela da sala se
  desdobra (padrão das outras telas, som "abre").
- Pôr a carta: ela desliza virada para baixo até o seu espaço. Outro jogador entra: a cadeira dele acende.
- Revelação: tela escurece um instante, linha ciano corta a mesa e as **duas cartas viram juntas** (0,6 s),
  depois o selo "Troca final" bate. Sem movimento reduzido: troca direto, sem giro.
- Fuga do outro: a carta dele some e a sua volta com aviso no Canal.

## Não fazer
- Nada de ilustração grossa por cima das janelas; nada de rolar no celular; nada de brasão.
