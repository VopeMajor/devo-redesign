# Crítica: 08-sala-de-jogos (09/12/2026)

## Sala de Jogos: crítica de direção de arte (celular, versão nova × publicada)

**Veredito: ajustar o lobby e refazer as telas dentro dos jogos.** As telas de fora dos jogos (mesa, apostas, fila, Javali, resultado) estão coerentes com o DEVO. Quando o jogador entra numa partida, o produto vira outro: pixel, fonte sans arredondada, feltro verde, ouro amarelo e botões em pílula. A BÍBLIA (§1) diz "sem pixel fora da Casa e das Torres", e a Sala de Jogos é Sistema. A versão nova piorou o Living Chess, cuja moldura publicada era gótica e boa.

### 1. Notas (publicada → nova)
- Mesa (30-jogos-mesa*): 7 → 7, não mudou.
- Agenda (31-jogos-agenda*): 6,5 → 6.
- Apostas (31-jogos-apostas*): 7,5 → 7,5. É a melhor tela da sala.
- Ranking (31-jogos-ranking*): 6 (só existe a nova).
- Fila (33-jogos-fila*): 8 → 8.
- Javali (34-javali-*): 7,5 → 7,5.
- Tutorial Blefe: 7 → 4.
- Tutorial Bomba: 6,5 → 3,5.
- Tutorial Xadrez: 7,5 → 5.
- Tutorial Memory: 6 → 4.
- Partidas novas: Memory 4,5, Blefe 4,5, Xadrez 5,5. A tela de fim da demonstração do xadrez fica com 3.
- Resultado "Vitória": 7.
- Bomba em jogo: **não dá para avaliar.** `40-partida-bomba-quente-a1/a2` mostram o resultado de "LIVING CHESS · VS RIVAL". Ou a captura falhou ou a tela de resultado da partida anterior fica presa; vale conferir.

### 2. Defeitos concretos, do mais grave ao menos grave

1. **Duas linguagens visuais.**
   - O lobby usa Cinzel, Garamond itálico, Oswald nos números, mono nos rótulos, filete champanhe e cantos cortados.
   - Os jogos novos usam Barlow, caixas arredondadas azul-petróleo, borda amarela (#c9a84a, não o champanhe #c9bda6) e números de contagem em pixel (`32-tutorial-blefe-a`, `32-tutorial-memory-rush-a`).
   - Exemplo direto: o cabeçalho do xadrez publicado ("LIVING CHESS / DEMONSTRAÇÃO · #248", com ícones de linha) virou "Living Chess" em sans bold dentro de 5 caixas arredondadas.
   - Origem provável: `docs/redesign/v2/kit3/os-blefe.js`, `os-memory.js`, `os-bomba.js`, `art-src/xadrez-3d-entrada.tsx`.
2. **Painéis transparentes em cima de texto.** Em `41-xadrez-config` e `41-xadrez-historico`, "Tabuleiro" fica por cima de "Javali · pretas" e "Exércitos" por cima da fala do Javali. Não dá para ler. O painel precisa de fundo opaco (mármore negro a 96%) e de uma sombra que o separe do resto.
3. **O Javali aparece em partida contra outra pessoa.** Em `40-partida-blefe-a1` o adversário é "Rival" e em `b2` é "Veterano", mas quem está sentado à mesa é o sprite do Javali. No online, o lugar do outro lado precisa mostrar o avatar ou retrato do rival. O Javali fica como crupiê, ao fundo ou de lado.
4. **Dois Javalis diferentes.** O retrato ilustrado (`34-javali-0`, fim de partida) não se parece com o sprite em pixel borrado do Blefe, onde o rosto vira mancha (`32-tutorial-blefe-b`). Use o retrato ilustrado em todo lugar.
5. **Paleta fora do sistema.**
   - Feltro verde de bilhar no Memory e no Blefe, e ouro amarelo saturado: nenhum dos dois está na BÍBLIA.
   - O par encontrado no Memory fica cinza (`40-partida-memory-rush-b3`) e parece desativado, não prêmio.
   - Troque o verde por veludo ametista profundo ou mármore negro, e marque o par com borda champanhe e brilho ametista.
6. **Tutoriais sem conteúdo ou sem leitura.**
   - Memory b/c: passam 9 s e nenhuma carta vira, nada é ensinado. A publicada pelo menos mostrava "JAVALI ERROU · −50".
   - Bomba a/b/c: as três capturas são iguais.
   - O texto da Bomba fica direto sobre a arena em pixel, sem véu escuro.
   - No topo aparecem pílulas cortadas ("Você · Coelho").
   - O botão "PULA" vaza por baixo do texto.
   - "Sair" aparece como link azul sublinhado e "Jogar" como pílula com um círculo de rádio. Parece componente padrão.
7. **Fim da demonstração do xadrez (`41-xadrez-fim`).** Título em fonte pixel, botões em pílula "○ Voltar à mesa" e "Rever". Deve usar o mesmo modelo de `40-…-a1` (faixa diagonal, selo, botão de aço).
8. **Textos cortados.** "Sua vez · 1…" e "Veterano ·…" no Blefe, "Vete…" e "Você está a 100 …" no Memory, "RANKING ZERA EM 73:49:1▌" com o último dígito cortado (`31-jogos-ranking`), "GRÃO-MEST…". Encurte o texto ou passe para duas linhas.
9. **Estados que se contradizem.**
   - Agenda: "ENCERRADA" junto com o botão principal "ENTRAR NA FILA" (`31-jogos-agenda`).
   - Mesa: "JOGAR ONLINE" com a partida a 2h58 de começar e 4/4 vagas ocupadas.
   - Apostas: "50% do público" com "0 apostadores", e as mesmas odds 1,57×/2,22× nos dois duelos. Parece dado de exemplo.
10. **Composição dos jogos.**
   - Xadrez: 150 px vazios entre o tabuleiro e a placa de baixo, e as torres das colunas a e h cortadas na borda (`32-tutorial-living-chess-c`).
   - Memory: ~270 px de feltro vazio acima da grade e ~200 px abaixo.
   - Blefe: mão de 26 cartas em duas fileiras, só com o canto de cada carta, e "vale)." sozinho na segunda linha.
11. **Reações em emoji** (🔥💀👑🌙) no xadrez. A própria VALIDACAO já apontava isso como defeito. Troque por glifos de linha champanhe ou sigilos.
12. **Lobby, detalhes.**
   - Uma barra atravessa "DUELO DA CASA" e parece texto riscado.
   - Prêmio "+2h de Tempo" em Garamond, enquanto os outros números usam Oswald.
   - Um círculo "IV" sobra cortado na borda direita da agenda (`31-jogos-agenda-scroll`).
   - Avatares vazios com silhueta padrão no pódio.
   - Cartas e fichas da cena do Javali são quadrados cinza lisos, cara de esboço.

### 3. Manter e refazer

**Manter:**
- A folha de aposta (`31-jogos-apostas-folha`): conta clara (agora / depois / se vencer / se perder), mármore branco contra preto e rubi só no botão de risco.
- A fila com radar e o ícone de cada jogo no centro.
- A tela de resultado com faixa diagonal, selo "VITÓRIA" e fala do Javali.
- O 3D do xadrez com o relógio ao fundo.
- O cronômetro do Blefe que fica rubi nos últimos segundos: é retorno visual bom.

**Refazer, com direção concreta:**
- **Uma moldura só para os quatro jogos.**
  - Barra de cima no padrão do xadrez publicado: Cinzel em caixa alta, subtítulo mono, ícones de linha e caixas de canto cortado com filete champanhe.
  - Placas de jogador com retrato em medalhão.
  - Botões de aço com texto preto.
  - Tudo isso vale para Memory, Blefe, Bomba e xadrez.
- **Mesa de jogo em mármore negro ou veludo ametista**, não feltro verde.
  - Cartas do Memory e do Blefe na face de porcelana com moldura relicário, sem pixel.
  - Símbolos do DEVO no Memory (sigilo, losango, relógio, máscara), não naipes genéricos.
- **Javali ilustrado, reagindo com as expressões dele**, como crupiê. O adversário real aparece com o próprio avatar.
- **Tutoriais em 3 passos que acontecem de fato**: uma carta vira, um par aparece, um erro mostra o "−50". O texto vai em caixa de VN com véu escuro, nunca solto sobre a arena.
- **Bomba:** se o pixel ficar, só dentro do canvas da arena, cercado pela moldura gótica. Recapturar a partida para avaliar.
- **Painéis de config e histórico** opacos, em português ("Som ligado").

Se o dono decidiu de propósito que os jogos são pixel, isso precisa entrar por escrito na BÍBLIA. Hoje as telas novas contrariam a regra escrita.
