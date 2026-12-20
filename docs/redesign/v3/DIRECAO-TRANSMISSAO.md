# DEVO v3 — direção "Transmissão" (proposta de 11/12/2026, aguardando o dono)

Origem: o teatro de papel ficou "distante do tema" (dono do DEVO). Referências novas do usuário: TVs de tubo
penduradas, pôster XG "GALA", CRT bege no Blender com chamas azuis, ilustração aerógrafo (monitor + luvas),
Rin cel-shaded em VHS. Pedido: "um pouco de cada elemento". Esboços: `prova-tvs` (não), `prova-ps2` (não),
`prova-y2k` ("quase no caminho"). Guia escrito pelo crítico de arte; itens marcados (proposta) precisam do OK.

## Ideia
O DEVO é um sinal transmitido por máquinas velhas num vazio ultramarino. O Tempo é a força do sinal:
com Tempo, nítido, cromado e com luz; perdendo, vira estática; sem Tempo, vira transparência (xadrez).
O gótico fica no carmim (voto, perigo), no tarô e nos nomes dos NPCs.

## Papel de cada referência
- **TVs e cabos:** cada sistema é uma tela pendurada. Liberado = cabo ligado e imagem; bloqueado = cabo solto e
  estática; fechado (Igreja) = chuvisco com "abre em". Notificação = pulso de luz pelo cabo.
- **XG:** raio = Tempo mudando de mão (liga a origem ao relógio); esfera = a lua, palco das revelações;
  negativo = passado e Arcanos dormentes; cromo = Arcano desperto; HUD só com dado real.
- **CRT bege no Blender:** chama azul = energia arcana e raridade no Poço; cabo de espada = Deadly Vote
  (proposta); interface de editor = a Mesa do Owner/Anfitrião (proposta).
- **Aerógrafo:** a Casa. Piano roll = fila de confecção (comprimento = espera); luvas = mãos do jogador;
  nota virando luz = carta pronta; céu ciano só na Casa.
- **Rin VHS:** conversa com NPC é "gravação" (REC com o Tempo real); linhas de velocidade quando o Tempo
  está abaixo de 1h; xadrez de transparência = quem ficou sem Tempo.

## Paleta (proporção)
`#0A1683` ultramar profundo 40% · `#1D33C4` ultramar 15% · `#4D7BFF` elétrico 5% · `#050A2E` noite 8% ·
`#F3F7FF` luz 6% · `#9AD8F0` ciano (só Casa e Poço) 4% · `#CDD3DE`/`#59637A` prata 10% ·
`#D8CDB3`/`#A3967B` bege plástico 8% · `#8E1B2C` carmim, aceso `#D2283F` 3% · `#F1DE5A` amarelo 1%.
Cada tela tem um material que não é azul (bege, cromo ou carmim). Carmim só onde algo pode ser perdido.
Sem roxo.

## Tipografia
Michroma (logo cromado, títulos, relógio 56–72 px) · Chakra Petch 600 (botões, menu) · IBM Plex Mono
10–11 px maiúsculas (HUD) · VT323 (texto dentro de CRT) · Spectral 17/1.6 (prosa e falas) ·
UnifrakturMaguntia (só nomes de NPC e Arcano).

## Figuras e materiais
- NPCs com as cores próprias (saturação ~75%), recorte prata do lado da esfera, grão 6%, aberração de 1–2 px
  só nas bordas. Nunca duotone azul por cima. Em conversa, tratamento VHS.
- Arcano dormente em negativo azul; desperto em cromo com grão (IA); moldura de tarô em prata.
- A boneca em pixel e a Casa aprovadas vivem dentro de telas CRT (vidro curvo, varredura, fósforo).
- Sem Tempo: silhueta em xadrez (`#F3F7FF`/`#C9D3EA`, casas de 6 px), borda de 1 px elétrica.
- Linhas de varredura só dentro dos monitores (2 px, 12%); grão de filme 5–7% na tela toda;
  na Casa, retícula de revista.

## Movimento
Abrir sistema = liga como CRT (180 ms) · trocar de tela = tracking VHS (200 ms) · Tempo mudou = raio de
120 ms e número rolando · notificação = pulso no cabo (600 ms) · Arcano desperto = reflexo no cromo a cada
5 s · Tempo < 1h = linhas de velocidade · sumiu = desfaz em xadrez (400 ms). Reduzir movimento: cortes secos.

## Telas a desenhar primeiro (celular primeiro; grade de 16 px, 4 colunas, um herói de 45–60% da altura,
HUD em duas tiras finas, nunca sobre o herói)
1. **Início, "Sala dos Sinais":** relógio grande na frente da esfera; abaixo, as telas penduradas por cabos
   (Casa, Arcanos, Igreja, Torres, Deadly Vote); anúncios num letreiro VT323.
2. **Visita de NPC:** ilustração em ~60% da altura com VHS; legenda em Spectral; nome em gótico; REC + Tempo.
3. **Arcano:** figura cromada diante da esfera, raios até o medidor de Estágio 0–VII; grade dos 22.
4. **Casa:** monitor bege mostrando o piano roll da fila; luvas no teclado; céu de aerógrafo.
5. **Poço:** monitor inclinado sobre o mar; chamas azuis pela raridade.
6. **Deadly Vote:** fileira de monitores; o voto como espada cravada (proposta); eliminado vira xadrez.
7. **Perfil:** cartão estilo ficha, boneca em pixel num CRT pequeno, Tempo e Arcanos no HUD.
8. **Torres:** pilha vertical de TVs ligadas por cabo, uma por andar.

## Peças para o pipeline de IA (flux-2-klein; texto nunca vem da IA; 4 sementes por peça)
1. `1999 beige CRT computer monitor, three-quarter view, slightly yellowed ABS plastic, rounded bevels, side vent slits, dark empty glass screen, soft studio product render, subtle film grain, isolated on plain background`
2. `beige CRT monitor floating tilted above a calm ultramarine sea under a pale blue sky, glossy cobalt blue flames curling out of the screen, Y2K 3D album art render, soft bloom, film grain, no text`
3. `stylized cobalt blue flames, glossy airbrushed Y2K flame shapes with white highlights, isolated on pure black background`
4. `chrome liquid-metal statue of [arcano], full body, high contrast silver reflections, heavy film grain, Y2K editorial poster style, deep ultramarine background, cold rim light, no text` (22, mesmo prompt-base)
5. `two hands in glossy blue latex gloves playing a beige computer keyboard, 1990s airbrush magazine illustration, soft gradients, pale cyan background, halftone print grain`
6. `ornate chrome sword hilt and crossguard, vertical, blade cut off, liquid metal reflections, Y2K 3D render, isolated on plain background`
7. `dark room with old CRT televisions hanging from tangled cables at different heights, cold blue light, some screens with static, grainy film photo, shallow depth of field, no people`

## Erros do esboço y2k (não repetir)
Copiou o layout do pôster da XG; duotone total apagou o Galo e os Arcanos; usou só uma referência e meia;
varredura por cima do texto; enfeite sem função (raio no rosto, setas, texto vertical); relógio pequeno e
"DEADLY VOTE" como título; celular vazio e sem grade; sem carmim nem tarô.
