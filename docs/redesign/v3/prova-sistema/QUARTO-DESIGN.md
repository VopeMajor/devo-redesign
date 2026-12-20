# DEVO v3 · O Quarto (design aprovado em 18/12/2026)

## Por quê
O jogador precisa de um lugar dentro da Casa (RPG Maker) para mudar a aparência e a roupa. A personalização do
jogador esguio foi aprovada em 18/12 (`jogador-esguio/compor.py`). O dono quer que ela valha em todo lugar, como no
Amor Doce: as imagens de encontro com o jogador mostram o que ele escolheu (pele, cabelo, roupa…).

## Decisões do dono (18/12)
- O criador abre como **janela do Sistema** (estilo SAO) por cima do Quarto em pixel, ao clicar no espelho (opção 1).
- **Guarda-roupa à parte**, com janela própria. "algumas roupas específicas desbloqueiam com tempo (que é a moeda do
  jogo) ou cumprindo requisitos. mas já existem as iniciais".
- **3 roupas iniciais**, sem trava de gênero: Uniforme (o atual), Casual gótico (moletom escuro com capuz + calça),
  Social (colete + camisa de manga dobrada).
- Espelho: 1ª vez grátis, depois custa Tempo (provisório: 1h). Trocar de roupa: sempre grátis.
- O NPC visitante pode subir ao Quarto.

## Metas / não-metas / anti-metas
- Meta: Quarto jogável (andar, clicar no espelho e no guarda-roupa), janelas do Sistema nos temas escuro e claro,
  computador e celular (no celular, troca de opção deslizando para cima e para baixo).
- Não-meta agora: imagens de encontro (CGs) em camadas; roupas desbloqueáveis além das 3 iniciais (só a vitrine
  trancada com o requisito); levar ao Next.js.
- Anti-meta: tela de configurações genérica; molde de janela repetido entre espelho e guarda-roupa; boneco que não
  bate com o sprite aprovado; qualquer coisa do kit3.

## Abordagens (decisão minha, o dono falou do resultado)
1. **Montar o boneco no navegador por camadas (escolhida):** exportar do `compor.py` as peças (corpo por roupa,
   cabelo por corte em tons, máscaras de pele/olho) e tingir em JS. Cabe toda combinação; a mesma ideia serve para as CGs.
2. Pré-gerar todas as folhas: milhares de PNGs (14 cortes × 5 cores × 6 peles × 7 olhos × barbas × roupas). Descartada.
3. Pedir ao servidor cada combinação: depende de back-end na prova. Descartada.

## Ordem
1. Roupas Casual e Social em pixel, 4 direções, andar/fala/piscar (crítico + supervisor próprios, depois o dono).
2. Sótão em pixel no traço dos sprites aprovados.
3. Janelas do espelho e do guarda-roupa + andar no quarto.
4. Críticos de arte, movimento e acessibilidade ≥ 9,5 nas duas telas; prints e som para o dono.

## Fica com quem constrói
Medidas do sótão, layout exato das janelas (seguindo `DIRECAO-SISTEMA.md`), sons do Sistema já usados nas provas.
