# Crítica: 09-cosmeticos-equipe (09/12/2026)

## Veredito geral: ajustar a arte e refazer o sistema de raridade

Peça por peça, os cosméticos pintados (lote 2) estão num nível bom: Asas do Crepúsculo, Banquete do Javali, Catedral e Coração da Condessa já parecem objeto. O problema é a raridade, que não se lê. Existem duas escadas de material que se contradizem (cartas e cosméticos), a coleção mostra a raridade só num filete de 3 px e, nas telas reais (chat, ranking), três gerações de arte aparecem lado a lado. As telas de equipe estão claras na estrutura, mas têm cortes e uma sobreposição grave no catálogo admin.

## 1. Notas

| Tela / grupo | Nota |
|---|---|
| Arte das molduras e emblemas do lote 2 (cos-l2-*) | 6,5 |
| Balões (cos-l2-20, cos-04) | 5,5 |
| Coleção no Record (cos-12, cos-13, cos-19, cos-16) | 5 |
| Aplicação no chat e no ranking (cos-30, 42-mesa-registro, cos-41) | 4,5 |
| Galeria e página de estilo (cos-00, cos-06, 80-*) | 6 (os ícones de 80-estilo-emblemas, 8,5) |
| Raridades das cartas (85-*) | 5 |
| Perfil (86-*) | 6 |
| Staff e Mesa (60–63) | 6,5 |
| Admin catálogo (cos-53) | 3,5 |

## 2. Defeitos concretos

1. **A raridade não se lê pelo material.**
   - **cos-13 / cos-l2-30:** a raridade de cada card é só uma faixa de 3 px no topo (dourada, rosa, lilás, cinza). Os bloqueados viram todos o mesmo cinza escuro com um cadeado em cima da janela. Não dá para distinguir um Épico de um Lendário. A placa pintada por raridade (SPEC §2.1) não aparece em lugar nenhum.
   - **cos-l2-11:** a Última Badalada (Arcano) continua um aro de prata com estrelas e brilho roxo. Não é a torre de cristal da SPEC e se lê como Raro.
   - Das 11 molduras, 9 ainda são "janela redonda + enfeite" (Relógio, Pacto, Olho, Fortuna, Relicário, Herança…). É justamente o que o texto do dono proíbe.
2. **Duas escadas de raridade que brigam entre si.**
   - Nas cartas (85-raridades-2/3), Ultra Rara = ametista e Lendária = ametista também. Os dois cards ficam quase iguais: mesmo halo lilás, só muda a intensidade. Promocional também puxa para lilás.
   - Nos cosméticos, Lendário = ouro velho e Arcano = cristal ametista. Quem vê os dois sistemas aprende duas regras opostas.
   - Bônus: 5 das 7 cartas usam o mesmo céu pastel com castelo da Disney, e a grade de atributos aparece vazia (ícones e células em branco), com cara de placeholder.
3. **O chat mistura três gerações de arte** (cos-30, 42-mesa-registro).
   - Lírio tem balão vetorial lilás com losangos, Corvo tem moldura de prata pintada e pesada, Nyx tem retângulo dourado com losangos.
   - Os avatares dentro das molduras são o ícone genérico de pessoa (Lírio, Corvo, Nyx). Parece inacabado.
   - Os nomes "NYX" em pixel verde-neon e "Sentinela" rosa com contorno branco (efeito adesivo) fogem da paleta, coisa que a própria SPEC §3.5 já condena.
4. **Balões com ornamento maior que o texto** (cos-l2-20).
   - No "Eu topo.", as rosas, as moedas e os sigilos ocupam duas vezes a área do texto.
   - O ornamento fica nas pontas laterais, e não "só nos dois cantos de cima" (SPEC §3.4).
   - Mesa do Destino (Épico) e Correspondência (Raro) usam ouro, contra a regra "ouro só no Lendário".
5. **Ranking (cos-41):** cada linha usa um tratamento de avatar diferente. Mordomo tem a moldura pintada inteira em ~60 px, Rival tem um octógono com "R", Veterano tem um quadrado heráldico. O nível Lista (só o aro com a forma da raridade, SPEC §2.2) não foi aplicado.
6. **Emblema ao lado do nome em 18 px** (cos-11, cos-12): o Coração da Condessa vira uma mancha marrom. A versão em traço prometida para menos de 32 px não está no app.
7. **Cortes de texto e de layout.**
   - cos-12: as abas "MOLDURAS"/"EMBLEMAS" encostam na borda e "MINIPERFIL · QUADRADA" está cortado à esquerda.
   - cos-13: todos os nomes truncados ("ASAS DO CREP…", "HERANÇA DE …").
   - 86-perfil-00: a aba "VOTES" é cortada por uma lasca vermelha.
   - 86-perfil-04: "RESERVADO" sobrepõe os chifres da máscara, e o cadeado quadrado colide com os ícones.
8. **Admin (cos-53):** as miniaturas dos balões vazam da caixa e cobrem o começo do nome ("rrespondência Real", "fissão Carmesim", "os do Arcano", "timo Suspiro"). É erro de recorte/overflow no item da lista.
9. **Staff.**
   - 62-anfitriao-aprovacoes: os placeholders cortados ("Jogador, item ou mot", "Todos os tip") parecem quebrados.
   - 63-staff-owner-equipe: a fileira de abas sangra pela direita ("COI").
   - Num mesmo card convivem quatro famílias de letra: Cormorant em caixa alta, mono, uma sans de sistema em "2 × Dracma Comum"/"Corvo"/"QA_Teste" (61) e serifa itálica.
   - Os kanjis decorativos (報酬, 組, 招待状) não acrescentam nada a uma ferramenta de trabalho.
10. **Galeria (cos-00 / cos-06):** o texto ainda diz "Desenhados em SVG", e o lote 1 vetorial (molduras quadradas, emblemas chapados) aparece na mesma página que o lote 2 pintado. Além disso, cos-89-ia-poco-asas-revelacao capturou a tela Sistemas, não a revelação: a revelação ficou sem prova visual.

## 3. Coerência com o resto do DEVO

- A interface geral (papel frio + tinta preta + ametista, ícones de traço champanhe em 80-estilo-emblemas) é coesa e autoral.
- Os cosméticos pintados têm luz e volume de "jogo gacha" saturado (ouro brilhante, vermelho-rubi) e ficam fora de tom ao lado do papel frio da Coleção (cos-12: card escuro saturado sobre fundo de papel claro).
- As cartas pastel cor-de-rosa (85) são uma terceira linguagem, mais "livro infantil" do que gótico.
- No perfil (86-perfil-00), a gaiola de traço fino é linda e é a cara do DEVO. Os cosméticos deveriam conversar com ela.

## 4. O que manter e o que refazer

**Manter:**
- Asas do Crepúsculo, Banquete do Javali, Catedral Esquecida e Coração da Condessa, como padrão de acabamento.
- O sistema de ícones de traço (80-estilo-emblemas).
- A gaiola do Record File (86-perfil-00).
- A estrutura da Mesa da equipe (63-staff-owner-mesa): números grandes e ações claras.

**Refazer / ajustar:**
1. **Uma escada só de raridade** para cartas e cosméticos (fonte única em `RARIDADE_PADRAO`/BIBLIA §3). Lendário = ouro velho nos dois sistemas; ametista só para Ultra/Arcano; Única = granada.
2. **Placa pintada por raridade** atrás de cada card da Coleção e nos bloqueados: placa dessaturada mais a peça em silhueta, no lugar do cadeado sobre a janela. Cortar o filete de 3 px.
3. **Refazer a Badalada** em cristal (já está na SPEC). Refazer Relógio, Pacto, Olho e Herança com silhueta própria, fora do círculo.
4. **Chat:** usar só a moldura mini de verdade com o retrato real (nunca o ícone de pessoa) e só balões do lote 2. Aposentar os vetoriais com losangos. No "Eu topo.", reduzir o ornamento a ≤40% da altura do texto.
5. **Ranking e listas:** aro de nível Lista em código para todos, por forma.
6. **Traço do emblema** para menos de 32 px ao lado do nome.
7. **Admin:** prender a miniatura dentro da caixa (`overflow:hidden` / `object-fit:contain` no item do catálogo).
8. **Staff:** uma sans só para dados, sem kanji, abas que quebram linha ou rolam com fade (sem cortar), placeholders curtos ("Buscar", "Tipo").
9. **Galeria:** tirar o lote 1 e o texto "SVG".

**Veredito:** manter a arte do lote 2, ajustar a aplicação e as telas de equipe, e refazer o sistema de raridade (placa + escada única) e as molduras ainda redondas.

As capturas estão em `C:\Users\blake\AppData\Local\Temp\claude\7c1b9ae035c398c1\b43edac3-fbe5-4915-aa6e-f94c7106d31e\scratchpad\cap-torres\`. A referência das regras é `C:\Users\blake\devo-redesign\docs\redesign\v2\SPEC-COSMETICOS.md`.
