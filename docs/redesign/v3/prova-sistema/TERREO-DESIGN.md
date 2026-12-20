# DEVO v3 · Sala e oficina no motor (design curto, 19/12/2026)

## Por quê
A animação global foi aprovada no Quarto, no Status, no Início e na Casa. Mas a sala e a oficina ainda abrem a cena
antiga (`prova-teatro/casa-iso.html`), com os chibis antigos: o jogador vê dois "eus" diferentes na mesma Casa.
O dono pediu (19/12, opção 1) para refazer os dois cômodos com o motor novo.

## Decisão do dono
**Dois cômodos separados, do tamanho do Quarto (512×341 na arte), ligados pela passagem.** A troca de cômodo é uma
passagem rápida de tela, como a escada.

## Metas
- Sala e oficina em pixel, câmera de frente RPG Maker, mesma família da arte do sótão aprovado.
- O jogador anda com a folha aprovada (`devo-quarto`) e o motor único (`sistema/anima.js`).
- O Galo fica na sala, de visita, com a folha `npc-sprites/galo3.png`: parado, respira e pisca (sem falas: as falas
  são do dono); vira para o jogador quando ele chega perto e examina.
- Nenhuma função some. Do `casa-iso.html` de hoje:
  - Sala: lareira (o relógio diz a hora de verdade), porta da rua (volta ao Sistema), escada (sobe ao Quarto),
    passagem (oficina), Galo ("O Galo está esperando."), sofá, mesinha do candelabro.
  - Oficina: mesa da Confecção ("A Confecção abre pelo Sistema." + link), estante dos frascos, livros, baú, atril,
    caixote de cartões em branco, passagem (sala).
- A escada do Quarto desce para a sala nova; a planta do Sistema abre os cômodos novos; "Sair" volta à planta.
- Escuro e claro, computador e celular, com e sem "reduzir movimento"; críticos ≥ 9,5 + supervisor antes do dono.

## Não-metas
- A visita do Galo com diálogo (texto literal em `lib/devo/dialogo/cenas/galo-casa.ts`): fica para quando o Galo
  falar nos diálogos (pendente da animação global).
- Abrir a Confecção dentro da cena (continua pelo Sistema, como hoje).
- Cozinha.

## Abordagens (código)
1. **Uma cena só, guiada por dados (escolhida):** o `quarto/cena.js` vira genérico e cada cômodo é uma ficha
   (`quarto/comodos.js`: arte, bordas, móveis que bloqueiam, objetos, velas, efeitos próprios, entradas e saídas).
   O Quarto aprovado fica igual (mesma ficha, mesmos números). Página única: `quarto/index.html?c=sala|oficina|quarto`.
2. Copiar o `cena.js` para cada cômodo: três cópias para manter iguais. Descartada.
3. Um mapa grande do térreo: o dono escolheu cômodos separados. Descartada.

## Arte
Mesmo caminho do sótão: Codex image_gen com o sótão aprovado como referência de estilo e a escala do jogador
(`terreo/<versao>/PROMPT.md`), redução para a grade 3×3 com `sotao/pixelar.py`, retoques à mão se precisar.

## Fica com quem constrói
Medidas de colisão, pontos de chegada, posição do Galo, as luzes de cada cômodo (lareira, velas, luar).
