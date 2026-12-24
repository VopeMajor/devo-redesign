# Inventário da "Mesa da equipe" (origin/redesign, só leitura)

Abreviações: SD=components/devo/system/staff-desk.tsx, DB=dealer-board.tsx, SR=staff-rewards.tsx, ST=staff-team.tsx, SU=staff-ui.tsx (mesma pasta); RS=lib/devo/record-server.ts. D=Dealer, A=Anfitrião, O=Owner. **[2T]** = confirmação em dois toques (o 1º arma e mostra o rótulo de confirmação + "Voltar", SU:107). **[1T]** = executa direto.
`components/devo/arcade/mesa.tsx` é a Sala de Jogos do jogador (usada por jogos-app): ignorada.

## 1. Navegação
- **v2 (padrão do jogo; o antigo só com a opção "antigo", devo-experience.tsx:187):** ícone "Mesa / Painel da equipe" no mapa, só para cargo ≠ jogador (v2-app.tsx:81, 443). Ele abre o **Record**, cuja aba inicial é "Record"; ainda é preciso tocar em "Mesa" (v2-app.tsx:87; v2/apps/record.tsx:55). Abas: Record · Deadly Votes (· n) · Convites · Diário · Mesa.
- **Antigo:** Record → Record File · Deadly Votes · Diário · Mesa (jogador vê "Convites" no lugar).
- **A Mesa é o mesmo componente nos dois** (`StaffDesk`); no v2 vem dentro de `<Legado>`.
- **Topo:** "Mesa da equipe"; título "Dealer", "Anfitrião" ou "Sigilo" (nunca escrever Owner: vaza em captura, SD:53). Linhas: "Operação · seus Deadly Votes e propostas" / "Supervisão · Dealers, eventos e aprovações" / "Mesa alta · casa inteira".
- **4 blocos clicáveis:** Casos abertos; Inscrições em análise; Resultados a aplicar (os três levam a Casos); Recompensas a aprovar (A/O) ou Propostas pendentes (D). Sem dados: "—". Erro: "Parte da mesa não respondeu · tente de novo em instantes".
- **Faixa horizontal de seções (abre em Casos), na ordem (SD:44):**
  - D: Casos, Recompensas, Semanais, Salão.
  - A: + Virtudes, Corporações, Calendário, Equipe, Jogadores, Convites.
  - O: + Cosméticos, Poço, Casa, Anúncios, Registro, Ajustes.
- Contadores: Casos (análise + resultados a aplicar), Recompensas (A/O), Salão, Corporações.
- Escopo: D vê os próprios casos; A os seus e os dos seus Dealers; O todos (30 no máximo, RS:269).

## 2. Seções

### Casos ("Mesa do Dealer") — D/A/O
Texto: "Convoque a edição, aceite os inscritos e conduza o caso. Depois de encerrado, decida o destino de cada participante antes de aplicar aos perfis." Vazio: "Nenhum caso na mesa".

**"Convocar"/"Fechar"** abre a ficha:
- Título* (2–60); Local (80); Data* e Horário* (padrão: daqui a 24 h, hora cheia); Arco (60); Vagas (3 dígitos, vazio "Livre"); Peso máximo de cartas (2 dígitos, vazio "Sem limite").
- Inscrições: "Aprovar cada um" (padrão) ou "Livre".
- Link do grupo (WhatsApp), 200, "pode vir depois", só chat.whatsapp.com. Descrição (600).
- "Recompensa geral" ("privadas: só a equipe vê"; "Vai para todos os participantes que não morrerem…"), até 8.
- Checkbox "Deadly Vote tutorial" (A/O, só na criação): "Quem receber prêmio desbloqueia Salão, Poço, Torres e Diário".
- Botão "Convocar" [1T]; o caso aparece na hora aos jogadores.

**Editor de recompensas (compartilhado, SU:186–402):** "Adicionar recompensa" → Recurso: Item do inventário / Tempo de vida / Carta / Convite / Arcano. Item: filtro por tipo + busca + seletor. Tempo em minutos (padrão 60). Arcano: "Três Arcanos à escolha", diferentes, só para quem não tem Arcano. Quantidade (6 dígitos); Rótulo (60). "Incluir recompensa"/"Cancelar"; "−" remove.

**Cartão do caso:** nº, título, arco, data, local, estado, "x/y aceitos", "n em análise", "Decidir resultado", "Tutorial", "por Fulano" (A/O), sobreviventes/eliminados. Fica aberto sozinho se em andamento ou com pendência.
- **"Editar ficha"**: some depois de aplicado, cancelado ou falha. Não edita link nem tutorial. "Salvar ficha"/"Cancelar".
- **Estado do caso** [1T, sem confirmação]: Convocado → Em andamento → Encerrado; "Interromper": Cancelado / Falha. Pode voltar atrás livremente até aplicar; depois "selado: resultado aplicado" (DB:811; servidor RS:519).
- **Grupo do WhatsApp**: "Salvar link", "Trocar", "Remover" [1T]. Dica: "aparece quando começar" / "visível aos inscritos" / "caso fechado". Aviso em andamento sem link: "Os inscritos estão esperando o link para entrar no grupo." Editável mesmo com o caso fechado.
- **Inscrições · n** (antes de encerrar): Aceitar, Recusar, Reconsiderar (volta a pendente) [1T]. Com limite de peso, mostra cartas levadas e "peso x/y". Servidor barra acima das vagas. Recusar apaga a decisão já tomada (RS:565). Cancelado/falha: somente leitura.
- **Registrar resultados · n** (Encerrado):
  - Por aceito: Recebe prêmio / Morreu / Não compareceu / Outro (nota obrigatória, 200, "O que aconteceu?" + "Salvar"). Tocar de novo desfaz.
  - "Prêmio para todos" [1T]: só quem ainda não tem decisão.
  - "Recompensas individuais" por pessoa (várias, até 8), salvas a cada mudança.
  - "n / total decididos", barra colorida, "Faltam n decisões".
  - **"Aplicar aos perfis"** [2T: "Confirmar aplicação"] **IRREVERSÍVEL, uma vez** (RS:631): grava sobreviveu/eliminado, rejeita quem ficou em análise, dá P.P., cria propostas. A/O: aprovadas e entregues na hora; D: vão ao Anfitrião. O texto da tela muda conforme esse caso.
  - Depois: "Resultado aplicado · data", contagem entregue/aguardando/aprovada/rejeitada, ata com notas.
- **Regra a preservar:** "Outro" também recebe a geral e as individuais; só Morreu e Não compareceu ficam sem (RS:661).

### Recompensas — D/A/O
- Texto próprio por cargo (SR:82–86).
- **"Propor recompensa"**: Tipo: D só Evento; A/O Evento/Externa/Semanal (padrão: A Externa, O Evento). Deadly Vote (obrigatório para D; exclui cancelados). "Evento de origem" (120) sem caso. Destinatário: aceitos do caso ou busca de jogador (8 resultados). Recurso. Justificativa* (3–500). O: "Aprovar e entregar agora" (marcado por padrão; o botão vira **"Conceder"**, [1T], irreversível). Demais: "Enviar proposta".
- Busca "Jogador, item ou motivo" + tipo, "x de y · limpar filtro".
- **"Aguardando sua decisão"** (A/O): **"Aprovar e entregar" [1T, irreversível]**; "Rejeitar" → motivo opcional (300) → "Confirmar rejeição"/"Voltar". Vazio: "Nada esperando aprovação."
- **"Aprovadas · falta entregar"**: "Entregar" [1T, irreversível].
- **"Suas propostas"** (D) / **"Em andamento"**: "Cancelar" [2T "Cancelar proposta"].
- **Histórico · n** (recolhido, 30). Cartão: destinatário, recurso, estado, tipo, revisão, origem, justificativa, quem propôs/autorizou, nota.
- Permissões: Externa só O aprova; Semanal, A só com autorização da semana; Evento, A só os seus e de seus Dealers. Atualiza a cada 30 s.

### Semanais — D/A/O (cosmeticos/semanais.tsx)
- Botão: "Criar plano" (O) / "Propor plano" (A) / "Sugerir premiação" (D). Campos: Semana (Atual/Próxima); Jogo (Ranking geral, Xadrez, Memory Rush, Bomba Quente, Blefe); Quem recebe (1º lugar, Top 3, Top 10, Mínimo de partidas na semana); recurso; Nota (300). Enviar: "Criar e aprovar" + "Só criar" (O), "Propor" (A), "Sugerir" (D), "Fechar".
- Plano: "Aprovar"/"Rejeitar" [1T]; **"Distribuir aos vencedores" [2T "Distribuir agora"], uma vez, irreversível**; "Cancelar" [1T] (autor ou O, se ainda não aprovado). Estados: Sugestão, Aguardando aprovação, Aprovada, Rejeitada, Distribuída, Cancelada.
- O: "Autorizações de Anfitrião": Anfitrião + semana → "Autorizar para a semana"; "Revogar" [1T; erro ignorado em silêncio].
- Vazio: "Nenhum plano ainda".

### Salão — D/A/O (salao-mesa.tsx)
- "Raridade mínima X · vagas da próxima edição n/total".
- **Bandeja em avaliação**: carta, lote, raridade, vendedor, lance mínimo; "Parecer (opcional)" (240); "Aprovar" (próxima edição com vaga) / "Recusar" (devolve carta e taxa) [1T, sem desfazer]. Vazio "Bandeja limpa".
- **Anúncios pendentes**: tipo, autor, valor pago, título, texto; "Publicar"/"Recusar" [1T]. Vazio "Mural em dia".

### Virtudes — A/O (virtudes-mesa.tsx)
- Busca de jogador. Linha: nome (teste), Arcano, Estágio, despertados, Fragmentos/Grandes, P.P./teto. "Detalhes": tabela Virtude/P.P./Atributo/Afinidade, Arcanos com custo do próximo, Evoluções.
- **Arcano original**: seletor que grava ao mudar [1T, delicado, :245].
- **Lançar P.P.** (só O): Virtude (padrão Paus) + quantidade (padrão 5; servidor >0 a 1000) → "Lançar" [1T].
- **"Evoluir Estágio (sem custo)"** [2T com nome e Estágio], sem desfazer na tela; máximo VII; escolhe qual Arcano se houver mais de um.
- Só O:
  - **Tabela de afinidade**: 22 Arcanos × 6 Virtudes, posições 1–6 sem repetir; "!" abre a divergência + "Conferido com o dono"; "Valores finais (o dono confirmou tudo)"; "Gravar tabela".
  - **Limites por Estágio**: Mínimo (ref.), Teto; "Mais um Estágio"; "Gravar limites" (sempre provisório).
  - **Textos dos Arcanos**: frase breve 260, descrição 3000, fisiologia 4000, 8 Estágios (nome 40, linha 300, texto 9000); "Texto final"; "Gravar texto"; "Voltar ao rascunho" [2T, apaga a versão editada].

### Corporações — A/O
- **Fundações em análise**: brasão, fundador, nome, lema, pago, requisitos ✓/✗ atual/exigido, Parecer (240); "Aprovar fundação" (gera código, fundador vira líder) / "Recusar" (devolve o Tempo) [1T, sem desfazer]. "Fila vazia".
- **Status legal**: "Classificar como Necro" ⇄ "Reconhecer como oficial"; "Marcar como global" ⇄ "Marcar como local" [1T, reversíveis]. Mostra código, membros, líder.

### Calendário — A/O
- "Hoje · data · n check-ins diários". **"Novo evento"/"Editar"**: Nome* 2–60, Descrição 240, Início*, Fim (servidor: até 32 dias), Destaque ("Fique atento" padrão / "Dia de folga" / "Programado"), "Repete todo ano neste dia", Arte (/images/… ou https). Só O: "Check-in próprio nestas datas": título 60 e até 10 resgates (PP, Fragmentos, Dracmas Comuns/Incomuns, Tempo, Carta por raridade; o 1º nasce PP 50), "Tirar resgate n", "Mais uma recompensa". "Criar evento"/"Salvar evento"/"Cancelar".
- "Remover" [2T "Remover evento"; na tela sem volta, no banco fica marcado como removido]. Evento com check-in: "só o Owner edita".
- **Check-in diário**: ciclo de 7 dias só leitura ("Para mudar: Ajustes › calendario.checkin.ciclo"). O: falta (Pausa/Reinicia), destino dos PP (Virtude do Arcano ou fixa), padrão sem Arcano; "Confirmar regras". A só lê.

### Equipe — A/O
- O: Anfitriões com seus Dealers; "Transferir para" → "Transferir" [1T]. A: seus Dealers; "Devolver a Jogador" [2T "Devolver {nome} a Jogador"].
- Dealer: nome, desde, casos, abertos. Aviso: propostas antigas guardam o supervisor da época.

### Jogadores — A/O
- "Buscar pelo nome"; linha com cargo, Teste, DV. Ficha: Cartas, Fragmentos, Arcano/Estágio, P.P., casos/sobreviveu/eliminado.
- O: 8 interruptores "Liberado/Trancado" [1T]: Salão, Poço, Torres, Diário, Corporações, Virtudes, Visita do Galo, Calendário; travados se a pessoa é A/O ("equipe vê tudo liberado").
- **"Mudar cargo"** → "Salvar cargo" [1T, delicado, ST:237]: O: qualquer cargo, com Supervisor se Dealer ("Eu mesmo"), nunca o próprio; A: Jogador → Dealer (só sob ele).

### Convites — A/O (invite-panel.tsx)
- Papel (A: Jogador/Dealer; O: todos), Nota (60), "Conta de teste" (O: "Fora de ranking, apostas e prêmios"), "Gerar". Novo código com copiar. Lista: Usado/Disponível, papel, Teste, quem usou, criador (O), nota; copiar; revogar (lixeira) **[1T, sem confirmação, irreversível]**. Uso único.

### Cosméticos — O
- **Catálogo**: "Novo cosmético"; tocar na linha edita. Chave (`cosmetico:…`, fixa depois), Nome 60, Descrição 300, Categoria (6), Raridade (6), Origem (6), Ordem (4 dígitos, padrão 500), Asset (arte da casa, URL https ou arquivo SVG/PNG/WebP até 400 KB), "Disponível", "Pode sair no Poço", "Tem animação"; prévia; "Salvar"/"Cancelar". Sem excluir: só desativar.
- **Conceder**: Jogador (12), Cosmético, Motivo (120); "Conceder" [1T]; "Revogar" [2T "Revogar mesmo"] tira do inventário e desequipa.
- **Histórico**: + / −, item → jogador, motivo, autor, data.

### Poço — O (poco-mesa.tsx)
- Escolha da Dracma. **Seções** (Nada de valor, Cápsula do tempo, Fragmento de arcano, Essência de afinidade, Item estético): Peso, %, "Remover"/"Repor" (peso 0 = fora), "Itens" → "Tirar"/"Pôr" [1T, grava na hora]. Pesos só gravam em "Salvar seções"; "Desfazer".
- **Suas recompensas nesta Dracma**: "Alterar", "Desligar"/"Ligar" [1T], "Remover" **[2T "Remover de vez", apaga do banco]**, "Adicionar recompensa".
- Formulário: Tipo (Item do catálogo/Carta/Tempo/Prêmio lixo); Tempo 1–10080 min; Nome 60; Descrição 240; imagem até 400 KB (lixo); Raridade; Peso >0 (padrão 5); Quantidade 1–999; Estoque (vazio = sem limite); Moedas (nenhuma = todas); "Ativo (entra no sorteio)"; "Adicionar ao poço"/"Salvar alterações".
- **Tabela de chances Antes/Depois**, calculada antes de salvar.

### Casa — O
- **Regras da Confecção**: Tempo e Espera por raridade (Incomum, Rara, Ultra Rara, Lendária) e para combinação sem receita; espaços níveis 1–6; custo de aprimorar 2–6; Reserva do pulso. "Salvar como definitivo"/"Salvar provisório".
- **Receitas**: "Desligar/Ligar"; **"Apagar" [1T, sem confirmação, irreversível, casa-mesa.tsx:153]**. Nova: identificador, Materiais 2–20 ("Pôr"; tocar tira), Resultado, Tempo (60), Espera (120), "Criar receita". Não há editar.

### Anúncios — O
- Até 8: Título 60, Texto 160, Abre (Nada + 10 apps), Até (opcional). "Novo anúncio", "Remover" (só local), **"Salvar" grava a lista inteira**; sem aviso de alterações não salvas. Eventos dos próximos 14 dias entram sozinhos.

### Registro — O
- Filtros: Tudo, Recompensas, Cargos, Vínculos, Desbloqueios, Deadly Votes, Configuração. 80 últimos: ação, autor → alvo, detalhe, data. Só leitura. Ações de Calendário, Poço e Corporações aparecem com a chave crua e sem filtro (ST:412).

### Ajustes — O
- "Poço dos Milagres": pesos por moeda (inteiros, 4 dígitos), %, "Ainda provisório", "Salvar probabilidades". **Mesma configuração da seção Poço** (que aceita decimais).
- Demais chaves: JSON cru em uma linha + "Salvar" [1T, delicado]; selo "Provisório"/"Definido". É o único lugar para `calendario.checkin.ciclo`, `corporacoes.*` e outras.

## 3. Fluxo do Dealer num Deadly Vote
1. Record → Mesa → Casos (já aberta) → "Convocar" → ficha → "Convocar".
2. Acompanhar "n em análise"; conferir cartas/peso; Aceitar/Recusar. **Mais frequente.** A lista não se atualiza por tempo; ao que vi, só ao voltar o foco à janela ou após uma ação.
3. Colar o link do grupo → "Salvar link".
4. Na hora: Estado → "Em andamento" (o link aparece aos aceitos).
5. Durante: aceitar atrasados, trocar link, "Editar ficha".
6. Fim: "Encerrado" (ou Cancelado/Falha).
7. "Prêmio para todos" e corrigir as exceções (Morreu, Não compareceu, Outro + nota); recompensas individuais.
8. "Aplicar aos perfis" → "Confirmar aplicação".
9. Recompensas → "Suas propostas" até o Anfitrião aprovar. Se A/O aplicou, já foi entregue.

A decisão só abre depois de "Encerrado" (RS:603): durante a partida não há onde anotar quem morreu.

## 4. v2 × antigo
**Só no v2:**
- **Salão, para A/O** (Dealer não vê): seções "Para avaliar" (Bandeja, botão "Aceitar") e "Para publicar" (Anúncios), selo "Equipe"; "Painel da equipe" com Fila / **Edições** (lotes aprovados por edição, só leitura) / **Relógio** (Estado, Fecha, Próxima abertura).
- **Só O:** "Abrir agora"/"Fechar agora" com confirmação ("Os lotes desta edição encerram agora: com lance, vão para quem lidera; sem lance, voltam ao vendedor."; fechar é irreversível para os lotes), "Seguir o calendário", "Calendário completo" (salao-equipe.tsx:163, 312). O antigo só tem isso como seletor "Abertura manual".
- **Atalhos com os mesmos painéis:** Virtudes › Mesa; Corporações › "Painel da equipe".
- Aba "Convites" também para a equipe (duplica a seção). O Dealer vê "Gerar convite", mas o servidor recusa: "Dealers não geram convites."

**Nos dois, fora da Mesa (O):**
- Salão › Calendário Devo › "Ajustes do Owner": âncora, a cada 1–60 dias, aberto por 1–720 h, abertura manual, "Salvar calendário"; novo evento do Salão (Título, Especial/Quinzenal/Teatro, Destaques, Início, Fim), "Remover evento" [1T].
- Poço › "Suas moedas": "Owner · probabilidades", "Salvar como provisório" (terceiro editor da mesma configuração).

**Só no antigo:** não encontrei função de equipe exclusiva; as 16 seções existem só como tela antiga, sem desenho v2.

**Existe no servidor, sem botão:** editar proposta; editar plano semanal; histórico de uma proposta; histórico de supervisão; ajustar Karma; conceder/retirar item avulso; editar catálogo de itens; nota ao aprovar; justificativa ao classificar Corporação; supervisor no convite de Dealer; filtro do registro por pessoa.

## Problemas atuais a não copiar
- "Rótulo" aparece em Propor recompensa e em Semanais, mas não é enviado (SR:401; semanais.tsx:197).
- Semanais oferece "Arcano", que o servidor recusa ("Recurso inválido", cosmeticos-server.ts:397).
- Erros de Casos aparecem no topo do painel, longe do cartão tocado (DB:127).
- Sem confirmação, apesar do peso: Cancelado/Falha, "Aprovar e entregar", "Conceder", revogar convite, "Apagar" receita, mudar cargo, trocar Arcano, recusar lote/fundação.

Li o código; não abri o jogo rodando.
