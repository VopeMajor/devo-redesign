# Crítica: 03-home-navegacao (09/12/2026)

## Veredito geral
As peças de arte do v2 têm qualidade: ícones pintados, a moldura relicário do Record e o mostrador do Pulso. A casca em volta delas é de site. A fonte é uma sans genérica em tudo, contra a BIBLIA §4, que pede Bodoni/Cinzel/Garamond. O celular usa janelas com botão de minimizar e barra de tarefas, uma metáfora de sistema operacional de computador. A grade tem 19 ícones de mesmo peso e o carrossel corta ícones na borda. Convivem três famílias de ícones e três modelos de navegação (v2, legado do celular, legado do computador). Não parece o menu de um jogo, parece um painel.

## 1. Notas
- v2-01-inicio-cel: **5** | v2-01-inicio-pc: **5**
- v2-02-mapa (carrossel e lado): **4** | v2-02-mapa-360x640: **3**
- v2-04-avisos-cel/pc: **2,5**
- v2-05-jogador (cerimônia): **6** | v2-05-jogador-pc (bloqueados): **4,5**
- Janelas v2-03: pulso **6,5**, cartas **6,5**, record **6**, mensagens **5**, torres **5**
- 30-jogos-mesa (sozinha 7; dentro do v2): **2**
- Legado: 10-home **6**, 10-home-tela-2 **4,5**, n-01-home-trancado **3,5**, 10-home-critico **7,5**, 10-home-avisos-lista **7**, 11-transicao **7,5**, 90-desktop-landing **7,5**, 92-desktop-os **5,5**, 92-desktop-janelas **6**, 93-desktop-perfil **3**, n-04 poço **7**, n-05 cartão **6,5**

## 2. Defeitos concretos (do mais grave ao menos)
1. **Sem hierarquia no mapa** (v2-01, v2-02). São 19 destinos com o mesmo tamanho. Os importantes (Jogos, Casa, Poço) pesam o mesmo que Ajustes e Ranking. O zigue-zague faz os rótulos e os filetes caírem em alturas diferentes (Pulso, Casa e Inventário descem ~46 px).
2. **Carrossel que corta** (v2-02-mapa-cel, 360x640). Poço, Máscaras e Jogos aparecem cortados na borda direita: "Poç", "Másca", "Jog". O "Arraste para explorar" também aparece no computador (v2-01-inicio-pc), onde Virtudes, Arcanos, Mesa e Ajustes ficam escondidos e só se chega a eles arrastando com o mouse.
3. **Três famílias de ícones para o mesmo sistema.**
   - No mapa, os ícones são pintados: ilhas flutuantes em Record, Casa, Torres e Poço, objetos soltos em Máscaras e Trocas, medalhão chapado em Conflito, mostrador que enche o disco em Ranking.
   - A cerimônia (v2-05-jogador-cel) usa emblemas brancos de linha.
   - O legado (10-home) usa outros emblemas.
   - Até dentro do mapa a escala varia: Conflito enche o aro com vermelho e azul saturados, a máscara transborda o disco e Trocas não tem base.
4. **Casca de sistema operacional no celular** (v2-03-*, v2-04). O "–" de minimizar e o chip bege "Pulso"/"Mensagens" na barra de baixo parecem Android. O cabeçalho "DEVO · SISTEMA" se repete em toda janela. No computador (v2-04-avisos-pc), a janela Avisos fica por cima de Torres e deixa a caixa de diálogo cortada aparecendo embaixo.
5. **Tela vazia** (v2-04-avisos-cel). Um aviso de uma linha num painel de 1.300 px.
6. **Fonte e cor fora da bíblia.**
   - A sans genérica está em todas as telas do v2.
   - Mensagens usa ciano (#5cd) e Pulso tem disco cobalto chapado: as duas cores ficam fora da paleta.
   - A bolinha rosa de "Acontecendo agora" parece um botão provisório.
   - O ouro do Record conflita com a regra "ouro só para Lendária".
7. **Redundância no topo da home** (v2-01). "Noite dos Arcanos" aparece duas vezes: em Próximo evento e em Acontecendo agora. A miniatura do evento é um recorte de 80×40 boiando num bloco roxo.
   - O Tempo, que deveria ser o objeto principal da tela (BIBLIA §1), é só uma pílula de texto.
   - A barra de baixo é uma régua decorativa sem função e ocupa ~110 px.
8. **Truncamentos em 360 px** (v2-02-mapa-360x640): "Tempo no puls", "CHECK-IN DIÁ…", "PRÓXIMO EVEN…". O aviso que desce do topo (v2-02-mapa-390x844) cobre a crista do Record e corta o "RECORD".
9. **Bloqueados** (v2-05-jogador-pc, n-01). O cadeado tem ~12 px e "EM BREVE" está em ~8 px, abaixo do mínimo de 10 px da BIBLIA. Para o jogador novo, a Tela II do legado vira um muro de 7 cadeados.
10. **Janela legada** (30-jogos-mesa). Ela tem barra de status falsa (hora, sinal, bateria) dentro do celular de verdade, outro Tempo, outra fonte e outro preto. Fica como um app diferente dentro do app.
11. **Legado no computador**: há três modelos de navegação.
   - 92-desktop-os: área de trabalho com "clique duplo".
   - 93-desktop-perfil: cabeçalho de papel branco com japonês e barra de abas embaixo.
   - O celular: páginas mais doca.
   - Na 10-home, "Sala de Jogos" fica sozinha numa segunda linha e deixa um buraco de 400 px.

## 3. Arquitetura de navegação
Do jeito que está, não funciona. São 19 entradas soltas, e a regra é "cada sistema novo ganha um ícone". Jogos de referência (Genshin, HSR, Arknights) mostram na home de 4 a 6 destinos e deixam o resto um nível abaixo. Proposta:

- **Topo fixo**: o Tempo como relógio 2.5D (tocar abre o Pulso), o retrato do jogador (tocar abre Record, Aparência e Ajustes) e o sino de Avisos.
- **Home**: o avatar em cena, um único banner de evento (abre o Calendário), check-in e um botão principal "Jogar agora" ligado ao evento ao vivo.
- **Doca com 5 lugares**:
  - **Jogar**: Sala de Jogos/Mesa, Deadly Vote, Torres, Conflito, Ranking.
  - **Coleção**: Cartas, Inventário, Arcanos, Virtudes, Máscaras.
  - **Casa**, no centro: a porta gótica, que leva ao Mundo (BIBLIA §2).
  - **Poço**: o gacha merece porta própria.
  - **Cidade**: Mensagens, Trocas, Corporações, Salão das Máscaras.
- Cada grupo abre como tela cheia com sub-abas em placas diagonais (estilo Persona), sem janelas. O computador usa a mesma estrutura, com a doca vertical à esquerda.

## 4. Manter e refazer
**Manter:**
- Os ícones pintados como matéria-prima, refeitos num padrão único: objeto sobre base de mármore dentro do aro de aço, mesma luz vindo de cima à esquerda, saturação contida.
- A moldura relicário do Record e o mostrador do Pulso.
- A cerimônia de desbloqueio, trocando os emblemas pelos ícones pintados e sem cortar o carimbo "LIBERADO".
- O estado crítico em rubi (10-home-critico).
- A transição em diagonal (11-transicao).
- A capa do computador (90-desktop-landing).

**Refazer:**
- A casca: tirar minimizar e barra de tarefas no celular; aplicar a fonte da bíblia.
- O mapa: trocar a grade de 19 pela doca de 5 com grupos.
- A home: um banner de evento só e o Tempo como objeto principal.
- O Avisos: fazer como lista agrupada por sistema, no padrão da 10-home-avisos-lista.
- A Sala de Jogos: portar para a casca nova sem a barra de status falsa.
- O computador: aposentar a área de trabalho com clique duplo.

**Veredito: REFAZER a casca e a navegação. MANTER e unificar as peças de arte.**

Capturas: `C:\Users\blake\AppData\Local\Temp\claude\7c1b9ae035c398c1\b43edac3-fbe5-4915-aa6e-f94c7106d31e\scratchpad\cap\` e `C:\Users\blake\AppData\Local\Temp\claude\7c1b9ae035c398c1\b43edac3-fbe5-4915-aa6e-f94c7106d31e\scratchpad\cap-torres\`. Bíblia: `C:\Users\blake\devo-redesign\docs\redesign\v2\BIBLIA.md`.
