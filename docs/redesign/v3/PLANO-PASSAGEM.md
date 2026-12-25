# Passagem do v3 para o jogo

Dono, 24/12/2026: "1. e se der certo já publique" (salvar o protótipo e começar a passagem; publicar se funcionar).
Protótipo aprovado: branch `ccr-a1dc3a06-5krin1`, `docs/redesign/v3/prova-sistema/`. Dúvidas abertas: `PERGUNTAS-DONO.md` (lá).

## Como funciona
- O Sistema v3 é o próprio protótipo, em `public/v3/`, dentro de um quadro da mesma origem. O CSS dele não encosta no do jogo.
- `components/v3/v3-app.tsx` monta o jogo (save, relógio, narrativa) e oferece a **ponte** (`window.DEVO_PONTE`): estado do
  jogador, travas, avisos, leitura e escrita nas APIs. Regras, prêmios e permissões continuam no servidor.
- `public/v3/ponte.js` é o lado de dentro. **Todo texto que vem do servidor passa por `limpa()`** antes de chegar às telas,
  porque elas montam HTML com texto: nome ou mensagem de jogador nunca pode virar código. Para editar um texto, `cru()`.
- Tela ainda não ligada abre a versão atual (v2) por cima. Nenhuma função se perde no caminho.
- `/v3` é só de Owner e Anfitrião até tudo estar ligado, como foi o `/v2`. Depois vira o sistema de todos.

## Etapas
1. Base: moldura, Início, avisos, anúncios, Ajustes, Calendário, Todas as telas e janelas ao lado.
2. Status (com Pulso e Virtudes), Mensagens, Cartas, Arcanos, Inventário.
3. Deadly Votes, Sala de Trocas, Poço, Torres.
4. Casa (planta, oficina, quarto e sala) e Igreja.
5. Corporações e Salão das Máscaras.
6. Sala de Jogos e os quatro jogos (a Fuga da Tinta entra no lugar do Memory Rush: migração).
7. Cerimônias e Mesa da equipe. Cerimônias e telas trancadas no ar em 25/12/2026 às 04h52 (arte 9,5; interação 9,5; acessibilidade 9,5; supervisor 9,7); a Mesa é a próxima.
8. O que ainda não existe no servidor: Conflito, Ranking, moderação. Dependem das respostas do dono.
9. Perfil (espera a arte) e a troca para todos os jogadores.

Cada etapa: ligar, testar no jogo local com banco de teste, conferir tipos e build, publicar.

## Etapa 2: Status, Mensagens, Cartas, Arcanos e Inventário (publicada em 24/12/2026, só para a equipe)

Críticos 9,5 / 9,5 / 9,5 e supervisor 9,6. O Perfil ainda é o Record atual (`#perfil` abre por cima). Ficou para depois:
descrição de cada figurinha, mandar ao quadro só o que mudou (`estado` vai inteiro), arte pintada do Grande Fragmento,
frases da Aula da Coruja montadas do catálogo quando entrar coleção nova.

## Etapa 3: Deadly Votes, Sala de Trocas, Poço e Torres (publicada em 24/12/2026, só para a equipe)

Três críticos 9,5 e supervisor 9,5 / 9,6 / 9,5 / 9,6. Sem mudança no banco. No Poço, os toques da manivela ficam guardados até o
servidor confirmar, e o pedido leva o número do giro (o servidor recusa se for outro). Ficou para depois: o interior das Torres e
a cena da neblina no Poço ainda abrem na versão atual por cima; botão "Ponteiro lento" no Poço (muda o jogo, decisão do dono);
dizer nas Torres que o custo dobra e como conseguir essências; buscar o Tempo ganho no Poço logo após o prêmio.

## Etapa 4: Casa, Catedral e interior das Torres (no ar em 24/12, 21h41)

- **Casa:** planta com a rosa dos ventos e oficina no Sistema; sala, quarto e oficina para andar, espelho (boneco novo), guarda-roupa
  e a Visita da noite. As roupas de exemplo trancadas do protótipo saíram (não existem no jogo). A visita do Simon acontece
  na sala nova. A edição das receitas ainda abre na versão atual (vem com a Mesa da equipe, etapa 7).
- **Catedral:** primeira visita com o texto do Rup, prece diária (40% de chance; +1h, 2 Dracmas ou 1 Essência; uma por dia) e as
  oferendas. **Banco:** `scripts/catedral-prece-migration.sql` (tabela `catedral_preces`); sem ela as preces aparecem como "Em breve".
- **Torres por dentro:** patamar, ficha dos andares, subida, recompensa e a apresentação do Galo (texto literal de
  `lib/devo/torres/galo.ts`). O "Selo do andar" do protótipo não vira recompensa, porque não existe no jogo.
- **Falta decidir ou ligar:** bênçãos e maldições só ficam anotadas, ainda sem efeito no jogo; "NPCs mais próximos" na prece = quem
  mais deu Essências (empate: Galo, Coruja, Javali, Corvo); a cena da neblina do Poço segue na versão atual.

## Etapa 5: Corporações e Salão das Máscaras (no ar em 24/12, 22h55)

- **Corporações:** as duas portas (de fora e de dentro), oficina do brasão, chat, membros, pedidos, transferência de cartas, convites e a
  chamada da Melissa (cabelo curto). Sem mudança no banco.
- **Salão:** palco com a contagem, lances, Mercado, Anúncios, Bandeja, Calendário Devo e a apresentação do Herdeiro (texto literal).
  Resposta perdida na rede não cobra duas vezes.
- **Ainda na versão atual até a etapa 7:** avaliar a Bandeja e os anúncios, editar calendário, eventos e contratos.
- **Antes de abrir para todos:** trocar a cena antiga `melissa-corporacoes` do NarrativaHost; esconder "Painel da equipe" para Dealer.

## Etapa 6: Sala de Jogos (25/12, 01h06), Fuga da Tinta (02h17), Blefe (03h11), Bomba Quente (03h41) e Living Chess (04h12), no ar

- **Sala:** banca do Javali com as quatro cartelas, eventos, apostas, ranking e resultado. Só para a equipe.
- **Fuga da Tinta:** no lugar do Memory Rush nos dois visuais, então vale para **todos os jogadores**. O servidor refaz a corrida pela
  semente e pelos comandos. A partida abre numa página só dela (`/v3/partida?jogo=`), por `components/devo/arcade/partida-quadro.tsx`
  e `public/v3/partida/`. **Banco:** `scripts/fuga-migration.sql` só troca dados (agenda, eventos e planos abertos); sem ele o
  servidor já lê Memory Rush como Fuga.
- **Quem sai ou some:** a tinta que já pegou alguém não vira desistência, e o painel acerta a corrida que ninguém mais consulta.
- **Ficou para depois:** "Voltar à partida" na Sala depois de recarregar a página; visual da espera longa e da tela "A partida não abriu";
  conferir se quem recebeu Borrão ou Casca aplicou o truque.
- **Blefe:** mesa de tinta com a raposa; quem perde a disputa leva a mesa inteira, sem limite de cartas. Para todos os jogadores.
- **Bomba Quente:** circo em 2.5D, coelho e urso, controles invertidos uma vez por rodada. Para todos os jogadores. A bomba só passa
  quando o servidor confirma. Som desligado e qualidade salvos na conta pelo jogo antigo não são lidos: a escolha fica no aparelho.
- **Living Chess:** mesa de tinta em 2.5D, capturas encenadas, vista de cima, empate por posição repetida três vezes. Para todos os jogadores.
  Tabuleiro, exércitos e gráficos ficam na conta. Saíram do jogo antigo: o 3D, o fundo sonoro da partida e o girar/aproximar.
  As imagens antigas em `public/images/chess/` não são mais usadas.

## Antes de abrir para todos os jogadores
- Feito: cadeado e motivo nas telas trancadas (`telas/cerimonia.js`).
- A cerimônia de desbloqueio (`narrativa-host.tsx`, `cerimonia`) precisa contar em `coberto` e na entrada de histórico do
  `v3-app.tsx`, como a cena já conta. Owner e Anfitrião não a veem; jogador comum veria.
- Prêmio do check-in: a carta ganha aparece com nome, função e arte; a carta desenhada inteira vem com a etapa das Cartas.
- Testar o botão voltar no app instalado (o voltar se rearma 1,5 s depois da saída).
- Feito (25/12): as fontes que a página não usa não são mais pré-carregadas (26 arquivos viraram 6).
- Conferir com leitor de tela (NVDA, TalkBack, VoiceOver) e com o botão voltar num Android de verdade.
- No ar (25/12): conversas da Melissa (Calendário e Corporações) e da figura sem nome no
  visual do Sistema (`telas/chamada.js`), com a Melissa aprovada, traço limpo e botão para rever.
- Pronto (25/12): a chave que abre o v3 para todos fica em `lib/devo/v3-acesso.ts` (`ABERTO`). Ligada em 25/12 com o OK do dono ("É pra publicar pra todos").
- Decidido pelo dono (25/12): capa, login, prólogo e tutorial ficam como estão, e o Sistema troca o azul pela paleta da abertura
  (grafite, porcelana e champanhe). Raridades, lados do Conflito, brasões, partidas e personagens guardam as cores deles.
- Pronto no computador de testes (25/12): a trilha toca no Começar do v3 e a cortesia do Anfitrião (instalar o app e notificações)
  aparece uma vez depois do tutorial (`telas/oferta.js`).
