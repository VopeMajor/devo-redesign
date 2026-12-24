# Direção: Mesa da equipe (tela 13)

**DIREÇÃO APROVADA pelo dono em 24/12 ("1"). Em construção, por partes.** Inventário completo do que existe hoje: `INVENTARIO-MESA.md` (nada dali pode sumir).
Base: `origin/redesign:components/devo/system/staff-desk.tsx` e painéis; v2: `kit3/os-mesa.js`, `os-moderacao.js`, `os-baralho.js`.

## Conceito: "A mesa do Dealer"
O Sistema projeta uma mesa redonda. Cada Deadly Vote é uma mesa posta: a carta de dificuldade no centro e uma cadeira por vaga. Conduzir o caso é tocar nas cadeiras: aceitar quem chegou, abrir a sessão, marcar o destino de cada um.
Sensação: autoridade calma. Quem comanda vê a mesa inteira de uma vez.

## Três páginas (no celular, arrasta para o lado; nada rola para baixo)
1. **Mesa**: o caso em cima da mesa. Setas passam de um caso a outro. Cadeira acesa = aceito; âmbar = em análise; vazia = vaga; carmim apagada = morreu.
2. **Decidir**: uma fila única com tudo o que espera a pessoa (inscrições, resultados, recompensas, lotes e anúncios do Salão, fundações, planos semanais). Uma decisão por vez, filtro por tipo.
3. **Seções**: as 16, em três grupos (Operação, Supervisão, Casa inteira), só as do cargo. Cada uma abre a sua janela.
No computador: mesa à esquerda; Decidir e Seções numa janela à direita.

## O caso na mesa, por estado
- **Convocado**: tocar numa cadeira âmbar mostra a pessoa, as cartas e o peso, Aceitar / Recusar. Link do grupo e Editar ficha à mão.
- **Em andamento**: mesa acesa; trocar link, Red Coringa (segurar para revelar).
- **Encerrado**: tocar numa cadeira dá Recebe prêmio / Morreu / Não compareceu / Outro (com nota). "Prêmio para todos" preenche quem falta. "Aplicar aos perfis" só acende com todos decididos e se confirma segurando.
- **Aplicado**: a mesa vira ata.
- Mais de 12 vagas: a mesa pagina de 12 em 12. Vagas livres: as cadeiras seguem os inscritos.

## Regras de segurança
O que não tem volta se confirma segurando 1,5 s (ou, por teclado e leitor de tela, com um segundo botão): aplicar, entregar, conceder, distribuir, revogar convite, apagar receita, cancelar caso, mudar cargo. O texto diz o que vai acontecer. O erro aparece junto do que foi tocado.
A palavra "Owner" não aparece no topo (vaza em captura): "Mesa alta · casa inteira", como hoje.

## O que entra do v2
Tipo Tutorial, dificuldade por carta de baralho e Red Coringa, moderação (advertência, suspensão, banimento), alerta de novatos esperando Tutorial, desfazer recompensa entregue (só Owner).

## Paleta, materiais e movimento
As do Sistema: azul-noite, aço gravado, fio de luz; âmbar só para "espera você"; carmim para morte e para a ação principal. Tampo em gravura (medalhão e damasco).
As cadeiras se acendem em volta (0,05 s entre elas); ao aceitar, a luz corre da cadeira ao centro; morte apaga o retrato e risca o aro; aplicar vira a carta. Movimento reduzido: só esmaecer.

## Não fazer
Tabela de painel administrativo, lista de cartões iguais, faixa de 16 abas, JSON à mostra, feltro verde de cassino.

## Ordem de construção
Mesa e Decidir; formulários (convocar, recompensa); depois as seções em três lotes, um por grupo.

## Ainda falta para as próximas partes
- **Parte 2 (formulários):** CONSTRUÍDA (24/12, notas 9,5 / 9,5 / 9,5 / supervisor 9,6) e APROVADA pelo dono em 24/12. Convocar, Editar ficha, Propor/Conceder, prêmio individual, propostas do Dealer, rascunho guardado, falha sem gravar.
- **Parte 3 (seções):** alerta de novatos esperando Tutorial, requisitos das Fundações um a um, moderação, desfazer recompensa entregue (só Owner), histórico de recompensas.
- **No porte:** esconder o nome de quem é Owner para quem não pode vê-lo ("por X"); autorização semanal do Anfitrião vem do servidor; motivo e parecer gravados; TalkBack, VoiceOver e aparelho de verdade.
- **Contas do servidor no porte:** a ata também mostra recompensas aprovadas e rejeitadas do caso; quem já tem Arcano é pulado no prêmio "Arcano"; contar o que o servidor devolver.
- **Formulários no porte:** autorização semanal vale por semana (só dizer "nesta semana" se for a semana autorizada); repetir o botão Voltar do Android em "Nova recompensa"; TalkBack nos dois toques de Conceder.

## Parte 3, lote 1: Operação (Casos, Recompensas com desfazer, Semanais, Salão)

- Código em `sistema/telas/mesa-secoes.js`: uma janela por seção, com altura fixa e vistas empilhadas (lista → detalhe). Voltar, Esc e a seta sobem um nível.
- Ícones dos jogos: o personagem de cada um (`img-jogos/em-*.webp`); Ranking geral mantém o louro gravado.
- **Casos**: Abertos, Fechados, Tutoriais; tocar leva à mesa. Aviso "3 novatos esperam" só para quem pode criar Tutorial.
- **Recompensas**: "Desfazer envio" só para Owner, com a simulação do que volta, Reverter × Registrar dívida e motivo obrigatório.
- **Semanais**: criar, editar, aprovar, distribuir, cancelar; autorizações por semana (Owner). Participação = 5 partidas ou mais.
- **Salão**: Bandeja, Anúncios, Edições, Relógio, Calendário e Eventos. Fechar vale para Anfitrião e Owner (dono, 24/12: "anfitrião tbm"); Sem hora para fechar, Calendário e Eventos são só do Owner.

### Falta no servidor (para a passagem ao jogo)
- Desfazer recompensa entregue (simulação e dívida); editar e cancelar lote pela equipe; "antecipar" e "edição extra"; contagem de novatos.
- Permitir ao Anfitrião fechar o Salão (hoje e na SPEC, só o Owner).
- Fechar segue a SPEC (`fimAntecipado`): encerra só a edição aberta e a próxima abre na data; por isso o botão "Seguir o calendário" saiu (fechar já volta a ele). Hoje o fechamento forçado deixa o Salão fechado e `liquidar()` devolve lotes que não foram a leilão.
- "Sem hora para fechar" pausa o calendário; hoje ele continua contando.
- Lotes aprovados acompanharem a edição ao salvar o calendário; hoje mudar a âncora renumera as edições e pode encerrar lotes. A primeira abertura futura começa na edição 001.
- `ink-run` (Fuga da Tinta) no lugar de `memory-rush`; Bomba Quente é `hot-bomb` no servidor (na prova, `bomb`).
- Autorização para "qualquer semana" existe no jogo e precisa caber na lista.
- A edição de plano semanal existe no servidor, sem botão no jogo atual.

### Dúvidas para o dono (não travam)
Prazo para desfazer; mensagem a quem perde o prêmio; piso do pulso ao desfazer; "padrão de três dias" (a cada 3 dias ou aberto por 3 dias); intervalo mínimo entre aberturas; texto do aviso a quem vende.

## Parte 3, lote 2: Supervisão (Virtudes, Corporações, Calendário, Equipe, Jogadores, Convites)
Arquivos: `telas/mesa-supervisao.js`, `mesa-sup.css`, `mesa-sup-dados.js`, `sancao.js`; artes `img-mesa/tacas`, `escudos`, `sn-adv`, `sn-susp`, `sn-ban`.
- **Virtudes:** ficha (Virtudes, Arcanos, Evoluções), evoluir sem custo, lançar P.P. (só a Mesa alta), trocar o Arcano original; regras (afinidade, limites, textos).
- **Corporações:** fundações com requisitos e parecer; oficial ou Necro (reversível); global provisório.
- **Calendário:** eventos com datas, imagem e presentes próprios; check-in diário e suas regras.
- **Equipe:** Dealers e Anfitriões, transferir, devolver. Anfitrião com Dealers só muda de cargo depois de transferi-los.
- **Jogadores:** ficha, acessos, conduta. Nova medida em três telas: o quê, por quê, o que a pessoa vai ver. Banir para sempre pede o Record.
- **Convites:** uso único, copiar, revogar, conta de teste.
- **Aviso a quem recebe a medida:** `?sancao=adv|susp|ban|banp`.
- As abas de uma janela têm a mesma altura (`iguala` em `mesa-secoes.js`).

### Falta no servidor (lote 2)
- Toda a moderação: gravar a medida, tirar do jogo na hora, bloquear a entrada, liberar na data de retorno, guardar "advertência lida", histórico com quem aplicou e quem encerrou. A nota interna nunca vai ao jogador.
- Com mais de uma medida valendo, aparece a que segura a conta por mais tempo (no empate, a mais pesada), na Mesa e no aviso.
- Barrar a mudança de cargo de Anfitrião que ainda tem Dealers.
- Esconder de Anfitriões o nome de quem é da Mesa alta ("por Jinta" no Calendário, nas evoluções e nas medidas).
- Miniatura menor dos Arcanos para as listas (hoje a de 256 px aparece a 34).

### Dúvidas para o dono (lote 2, não travam)
- Anfitrião pode banir para sempre ou só advertir e suspender? (na prova, pode)
- Quem encerra a medida de quem? (na prova, Anfitrião encerra só o que aplicou)
- A pessoa punida tem como contestar? (na prova, só "Sair da conta")
- Alguém da Mesa alta pode punir outra pessoa da Mesa alta? (na prova, pode)
- O que acontece com os casos abertos de um Dealer suspenso ou banido?

## Parte 3, lote 3: Casa inteira (Cosméticos, Poço, Casa, Anúncios, Registro, Ajustes)
Só a Mesa alta (Owner) vê. Arquivos: `telas/mesa-casa.js`, `mesa-casa.css`, `mesa-casa-dados.js`.
- **Cosméticos:** catálogo real (66, de `cosmeticos-migration.sql`), conceder ou revogar numa tela só (vira "Revogar" quando a pessoa já tem), histórico; criar e editar em quatro abas (Texto, Tipo, Arte, Uso). Nome e borda são desenhados pelo jogo: a categoria não muda.
- **Poço:** o que sai em cada Dracma com a chance pronta (soma sempre 100%), pesos com antes e depois, itens de cada seção (vale na hora nas três Dracmas), prêmios da casa. Nenhum prêmio é salvo sem passar por "Antes e depois".
- **Casa:** as quatro regras da Confecção e as receitas. A lista de receitas nasce vazia: nenhuma foi inventada.
- **Anúncios:** até 8, com data opcional; "Como aparece" mostra o quadro com os eventos do Calendário.
- **Registro:** as 80 ações mais recentes; só leitura. O que se faz nas outras seções entra nele.
- **Ajustes:** `devo_config` em campos com nome comum, por assunto; aba dos provisórios; "Valor definitivo".
- Exemplos (não são dados reais): quem tem cada cosmético, o histórico, os dois anúncios e as linhas do Registro.

### Falta no servidor (lote 3)
- Nome legível para as ações do registro que hoje saem só com o código; campos amigáveis para a configuração (hoje é texto JSON).
- `virtudes.fontes`: Fuga da Tinta (`ink-run`) no lugar de `memory-rush`; multa da Melissa em 90 min.
- Barrar receita com as mesmas cartas de outra; guardar a posição dos anúncios.
- Travar a categoria de nome, borda e balão desenhado por cores na edição.
- Selo "Provisório" por parte: a Confecção tem quatro selos aqui e um só no jogo; manivela e fontes de P.P. também foram divididas.
- Registro de ajustes com o valor antigo e o novo; barrar no servidor o que passa do limite, em vez de cortar calado.
- Arte enviada em SVG precisa ser limpa ou convertida em WebP (segurança e movimento reduzido). Endereço de arte conferido antes de salvar.
- Imagem enviada: mostrar por `URL.createObjectURL` e guardar só o índice nos botões (400 KB em texto pesa no celular); ao abrir um endereço, redesenhar só a grade.
- Anúncio com identidade própria (o rascunho não pode depender da posição na lista).

### Onde os anúncios aparecem (respondido pelo dono em 24/12)
- "uma faixa pequena no Início, que só aparece quando há anúncio". Feita em `telas/anuncios.js`; a lista é a mesma de Mesa › Anúncios (`MESA.casa.quadro`).
- No servidor: buscar a lista de novo com a tela aberta (o jogo faz isso a cada 10 minutos), tirar o anúncio removido e esconder a faixa se a lista esvaziar.
