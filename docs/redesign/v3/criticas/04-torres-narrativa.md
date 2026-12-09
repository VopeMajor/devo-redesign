# Crítica: 04-torres-narrativa (09/12/2026)

## Veredito: **refazer** a linguagem de narrativa e o interior das Torres. **Ajustar** o mapa. **Manter** os retratos.

Os retratos são a melhor arte do conjunto, mas cada tela os encena de um jeito. Contei pelo menos cinco caixas de diálogo diferentes: VN com placa inclinada (Galo e Melissa), narrador com colchetes, Coruja com aba branca e botão branco, Javali com moldura e nome em fonte condensada, e o modal "[TORRE DE RUPTURA]". O resultado parece quatro projetos costurados. A Torre por dentro contraria a própria BIBLIA (§9 e §10): ela pede "escada pintada vista de cima, óculo, lanterna", e o que aparece é a escada em vetor cinza que a própria BIBLIA lista como defeito resolvido.

Sobre os "desfigurados": nestas capturas não aparece nenhum sprite em pixel nas Torres. Não consigo julgar essa queixa a partir delas.

## 1. Notas
- Mapa (t20, t25): **6**
- Torre por dentro (t21, t24, t40, t45, t47): **4**
- Ficha do andar (t22, t43): **5**
- VN nas Torres (t10, t11, t11b, t12, t23): **3**
- Revelações (t13b, t14, t23a, t46): **6**
- Galo "Karma" (n-14 a n-28): **5**
- Cartões de destino (n-23 a n-25): **4**
- Melissa holograma (n-30 a n-35): **6**
- Coruja (26-*) e Javali (27-*): **5** e **5**

## 2. Defeitos concretos
1. **A cena do andar é a mesma da abertura.** t23 ("Salão do Trono") repete o céu, a torre vista de fora, as lanternas e a mesma expressão de t10. Ninguém entra na torre. Nenhum andar tem cenário próprio.
2. **Cena deslocada para a esquerda.** Em t11b e t12 o palco inteiro anda uns 38 px: a lanterna e a borda da caixa saem da tela e sobra uma faixa preta à direita. Parece um tremor (shake) que não volta ao lugar, ou um transform preso.
3. **Retrato fantasma** (t12): o Galo fica semitransparente sobre o piso xadrez, e o quadriculado aparece através do rosto. Isso desfigura o personagem. Sprite inativo deve escurecer, nunca ficar transparente.
4. **Recorte reto da célula do sprite** (n-16, n-20): a manga vermelha do Galo termina numa linha vertical perfeita, por volta de x=628. É a borda da folha 4×3 aparecendo.
5. **A cabeça muda de altura a cada expressão.** O topo do cabelo fica em y≈760 (n-17), ≈830 (n-18), ≈890 (n-20) e ≈1060 (n-27). Em n-27 ele afunda atrás do aviso de contato. Falta uma âncora fixa no queixo (o CLAUDE.md fala em y=508 na tela do sprite, e isso não está sendo respeitado no palco).
6. **O quarto muda de lugar** (n-14 → n-16): o relógio redondo vira relógio de pêndulo, o cabideiro some, surge um quadro e a porta muda de ângulo. O fundo de porta aberta é outro cômodo, e isso quebra a continuidade.
7. **Sem luz de cena no retrato.** O Galo é cel claro e chapado dentro de um quarto escuro e quente (n-20), e na frente de uma torre noturna (t10). Não há recorte de luz de 1–2 px nem sombra, e a BIBLIA §7 exige as duas coisas. Ele parece colado na cena.
8. **Mapa** (t20, t25): as linhas dos rótulos não apontam para as torres. "IMPERADOR" leva a um pedestal vazio, "RUPTURA" ao chão, "PICADEIRO" a uma lanterna. "IMPERADOR" e "OBSERVATÓRIO" são cortados nas bordas. Em 360 px (t20@360x740) "IMPERADOR" encosta em "RUPTURA", e a fila de essências termina em "JAV". Concluir um andar não muda nada na pintura.
9. **Torre por dentro:** o andar III fica cortado sob a máscara do topo ("III ANDAR PROVISÓRIO" pela metade, em t21, t40, t45 e t47). A palavra "PROVISÓRIO" aparece para o jogador em todos os andares, junto de "Placeholder:" (t43) e "[PROVISÓRIO] Diálogo… não escrito pelo dono" (t23). As cinco torres usam a mesma escada, os mesmos três nós e a mesma gaiola. A identidade de cada torre fica só no fundo a 20%.
10. **Holograma da Melissa** (n-32, n-34): o facho de luz desce do alto, mas o emissor é uma placa pequena embaixo. Ela some na cintura antes de tocar a placa. Entre o emissor e a caixa sobram ~330 px mortos. No texto circular, "CANALCOMPANHIA" está grudado (emenda do anel sem separador). O contorno do cabelo tem serrilhado de ampliação (também em 03-melissa-3).
11. **Linha do destino** (n-23, n-25): é um gráfico de painel de controle colado no meio do quarto. "CAOS" fica embaixo do brilho do marcador, e "EQUILÍBRIO" fica sob um ponto solto.
12. **Coruja** (26-coruja-promocionais): o retrato fica escondido atrás do painel da aula e aparece só como fantasma entre dois retângulos. **Javali** (27-javali-1): o nome "JAVALI" usa uma fonte condensada que não aparece em nenhuma outra tela, e o busto é cortado reto pela prateleira.

## 3. Os retratos estão bem usados?
Não. A arte é boa e coerente (Galo, Coruja e Melissa são do mesmo estilo de anime), mas é tratada como figurinha: transparência, recorte de célula, altura flutuante e nenhuma luz. Como integrar:
- **Um palco único de VN** para Torres, Karma, Melissa, Coruja e Javali: fundo pintado → arco gótico de filete duplo → retrato maior que o arco, saindo por cima (BIBLIA §5) → primeiro plano desfocado → caixa.
- **Âncora fixa:** queixo numa linha fixa, a ~62% da altura da tela; o busto termina num degradê de 120 px que funde com a caixa, nunca num corte reto.
- **Luz por cena:** filtro de cor e recorte de 1–2 px na cor da fonte (âmbar no quarto, ametista na Torre), mais uma sombra macia atrás do ombro.
- **Falante versus ouvinte:** quem não fala fica com brightness 0.55 e 8 px mais baixo, nunca com opacidade.
- **A Melissa holograma** pode continuar como exceção dentro do mesmo palco: troca o arco pelo cone do emissor, com o facho saindo da placa para cima.

## 4. Manter e refazer
**Manter:**
- os retratos e as expressões;
- o quarto pintado de n-21 (iluminação muito boa);
- o frasco-galo de t14, que é o melhor objeto-herói do conjunto;
- o selo de t46;
- a ideia da gaiola com o Anfitrião.

**Refazer:**
- **Uma caixa só:** placa de nome inclinada mais caixa chanfrada de n-18, com uma variante para narração (itálico centralizado, sem placa) e outra para pensamento ("PENSA"). Aposentar a aba branca da Coruja, o nome condensado do Javali e o modal com cantoneiras. Escolhas sempre como em n-17.
- **Andar = cena interior pintada.** Salão do Trono, Galeria, Poleiro, um por andar. Enquanto a arte não existe, usar um cenário genérico de interior da torre, nunca a torre vista de fora.
- **Torre por dentro:** a pintura da escada vista de cima com óculo, como a BIBLIA pede, e uma cor de luz por torre. Tirar todo texto "provisório" da interface do jogador e deixar só um aviso discreto para o Anfitrião.
- **Mapa:** rótulos presos ao pé de cada torre (posição calculada, sem fio longo), sem corte nas bordas em 360 px, e a torre acende quando o jogador avança.
- **Linha do destino:** virar um objeto do mundo (pêndulo ou balança sobre a mesa) em vez de um gráfico em painel.
