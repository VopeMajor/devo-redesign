# DEVO v3 — fila das telas que faltam desenhar

Decisão do dono em 21/12/2026: desenhar no v3 TODAS as telas que faltam, uma por vez e com aprovação, e só depois
passar o v3 inteiro para o jogo (Next.js) e perguntar "Posso publicar?". Nenhuma função do jogo pode se perder.
Levantamento feito na branch `redesign` (o que cada tela faz hoje).

## Já desenhadas (aprovadas)
Início · Mensagens · Status (inclui Pulso, ficha do Record, roda das Virtudes e Pontos de Potencial) · Poço.
Aprovada em 23/12: Sala de Jogos. Em andamento: refazer os 4 jogos por dentro, um por um, cada um com direção e aprovação: Living Chess (APROVADO em 23/12), Bomba Quente (APROVADA em 23/12), Blefe (APROVADO em 23/12). Memory Rush SAI: no lugar entra a corrida **Fuga da Tinta** (dono escolheu em 23/12; direção em `DIRECAO-FUGA-DA-TINTA.md`, jogo APROVADO em 23/12).

## Ordem proposta
| # | Tela | Tamanho | O que entra |
|---|------|---------|-------------|
| 1 | Deadly Votes (APROVADA 21/12) | média | quadro de convocações, detalhe, inscrever/sair, escolher cartas com peso máximo, histórico |
| 2 | Calendário (APROVADA 21/12) | média | mês, eventos do dia, próximos eventos, check-in de evento, revelação do prêmio |
| 3 | Inventário, Ajustes e avisos (APROVADA 21/12) | pequenas | filtros por tipo, "Abrir na Casa"; som, app, sessão; central de avisos e avisos que aparecem sozinhos |
| 4 | Perfil e cosméticos (EM ESPERA: arte das decorações) | média | foto (arrastar, zoom), Coleção de cosméticos (5 categorias, equipar, prévia), Diário, Convites, avisos do Gerente |
| 5 | Sala de Trocas (APROVADA 21/12) | média | corredor de portas, sala às cegas, revelação, chat de frases prontas |
| 6 | Torres (APROVADA 22/12, gravura em aço) | média | mapa, torre, ficha do andar, subir, rever cena (pixel/RPG Maker) |
| 7 | Casa: Confecção, Pacotes, Receitas, Histórico (APROVADA 22/12) | média | dentro da oficina em pixel |
| 8 | Cartas e Arcanos (APROVADA 22/12) | média | Card Shuffler, Adquirir carta, mapa dos 22, galeria, escolha inicial; sem rolar no celular |
| 9 | Corporações (APROVADA 22/12) | grande | chat e papel de parede da Corporação, entrar por código, fundar com brasão, membros, pedidos, cartas, recrutar |
| 10 | Salão das Máscaras (APROVADA 23/12) | grande | relógio, Leilões, Mercado, Anúncios, Bandeja, Calendário Devo |
| 11 | Sala de Jogos e os 4 jogos (APROVADA 23/12) | grande | Mesa, Agenda, Ranking, Apostas, fila, resultado, chat ao vivo, miniperfil, moldura dos 4 minijogos |
| 11b | Igreja (Catedral de Damasco) (APROVADA 23/12) | grande | RPG Maker por dentro; Orar, quatro oferendas, bênçãos e maldições, diálogo da Ordem e do Erick (base: `kit3/catedral.html`, `components/v2/catedral`) |
| 11c | Evento de Conflito (Companhia x Ordem) (APROVADA 23/12) | grande | Conheça, Marcos, Loja de Karma, trocar de lado (base: `kit3/os-conflito.js`) |
| 11d | Ranking da Temporada (refeito na estética principal; APROVADA 23/12) | média | cinco categorias, pódio, lista, sua posição (base: `kit3/os-ranking.js`) |
| 12 | Cerimônias, revelações e "trancado" **APROVADA 24/12** | média | um padrão só para desbloqueios |
| 13 | Mesa da equipe (direção "A mesa do Dealer" aprovada 24/12; parte 1 Mesa+Decidir+Seções APROVADA 24/12; parte 2 formulários APROVADA 24/12; parte 3, 16 seções em três lotes: lote 1 (Casos, Recompensas, Semanais, Salão) APROVADO 24/12, Anfitrião também fecha o Salão; lote 2 (Virtudes, Corporações, Calendário, Equipe, Jogadores, Convites) APROVADO 24/12; lote 3 (Cosméticos, Poço, Casa, Anúncios, Registro, Ajustes) APROVADO 24/12; Anúncios aparecem numa faixa pequena no Início, só quando há anúncio (feita e APROVADA em 24/12)) | grande | dealer, anfitrião e owner (16 seções) |
| 14 | Desktop (**APROVADA pelo dono em 24/12**: `DIRECAO-DESKTOP.md`) | média | janelas e ícones no computador |

Detalhes menores que entram junto da tela mais próxima: Poço (escolher balde, vários lançamentos, prova sha256,
probabilidades do Owner), Virtudes (listas e histórico de metamorfoses), Mensagens ("Jogadores" trancado).

## Decisões gerais de 21/12
- Moldura das janelas no escuro em **aço** (prata fria, sem brilho azul); **sem brasão** em cima de nenhuma janela.
- Ao entrar numa tela, as janelas se desdobram (linha no meio → largura → altura, 0,4 s, em cascata) com o som "abre" baixo.
- Calendário: check-in diário completo no Calendário e no Início (estado compartilhado); o Tempo **não tem limite**
  (24h não é teto; o anel da barra fica cheio e o número continua subindo).

## Correção de 22/12
O levantamento de 21/12 olhou só o jogo antigo e esqueceu Igreja, Evento de Conflito e Ranking (feitos no v2). Entraram como 11b, 11c e 11d.
Antes de desenhar cada tela, conferir também `docs/redesign/v2/kit3/os-*.js` e `origin/redesign`.

Dúvidas abertas de todas as telas, numeradas: `PERGUNTAS-DONO.md` (24/12).
