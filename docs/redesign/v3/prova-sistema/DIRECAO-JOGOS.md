# Direção: Sala de Jogos (tela 11), APROVADA pelo dono em 23/12

Interface de Sistema (janelas em aço, tema escuro e claro). Não é RPG Maker.
Conferido em `origin/redesign` (`components/devo/apps/jogos-app.tsx`, `components/devo/arcade/*`, `lib/devo/arcade/*`), no v2
(`kit3/os-jogos.js`) e na branch não publicada `origin/v2/jogos-visual`.

## Conceito
Você está sentado à mesa e o Javali está do outro lado. Os quatro jogos são objetos em cima do feltro, sob uma lâmpada
baixa; escolher um jogo é puxar o objeto para a luz. O jogador deve sentir que foi convidado e que a casa está de olho nele.
Difere das outras telas: a mesa é o menu e o Javali está sempre do outro lado dela, também no celular. Agenda, Ranking e Apostas
são listas, dentro da janela.

## Paleta
Azul-noite 55% · aço 25% · feltro verde-garrafa 15% · âmbar 5%, só na luz da lâmpada. Rubi só no botão principal e no que
custa Tempo; exceção: com o Tempo crítico a luz da sala fica rubi. Tema claro: a mesma sala de dia, janelas brancas, feltro mais suave.

## Tipografia
A do Sistema: serifada em títulos, falas e números grandes; Chakra em rótulos e valores.

## Arte (gravura em aço, pelo Codex, nunca desenhada em código)
Camadas separadas: sala ao fundo com o relógio, Javali (as 12 expressões que já existem, sem redesenhar), mesa, e os quatro
objetos soltos: cavalos de xadrez (Living Chess), bomba (Bomba Quente), revólver com cartas (Blefe), cartas com ampulheta
(Memory Rush). O Javali fica atrás da mesa, coberto da cintura para baixo.

## Computador
- **Centro e esquerda, a mesa:** o objeto escolhido fica na luz, grande; os outros três ficam em volta, na penumbra. Embaixo
  dele, a placa do jogo: nome, frase, 2 jogadores, duração, seu melhor placar, próximo evento e os botões Jogar, Tutorial e
  Regras.
- **Em cima:** Pontos, Posição e "Ranking zera em".
- **Direita:** janela com abas Mesa · Agenda · Ranking · Apostas. A aba Mesa traz, nesta ordem: recompensa da semana (só quando
  houver), próxima partida, confronto em destaque e até 3 outras apostas em andamento, resumo do ranking (os três primeiros e
  você), suas últimas partidas e o registro das falas.

## Celular, sem rolar para baixo
Páginas lado a lado: Mesa · Agenda · Ranking · Apostas.
- **Mesa:** no alto, uma linha com Pontos, Posição e "Ranking zera em"; o Javali atrás da mesa, menor; um objeto grande na luz e os
  outros três numa fileira, um toque troca; a placa do jogo com Jogar, Tutorial e Regras. Embaixo, a faixa da próxima partida, que abre a
  janela dela. A recompensa a resgatar toma o lugar dessa faixa até ser resgatada; a próxima partida continua na Agenda.
- **O resto da Mesa:** um botão "Na sala" abre uma janela em páginas para o lado: últimas partidas e registro das falas.
- **Apostas:** começa pelo confronto em destaque, depois os outros. **Ranking:** começa pelo resumo com o pódio e você.
- Listas longas viram páginas.

## Funções que ficam
- **Partida livre:** fila contra outro jogador real, com tempo de espera e Cancelar. **Tutorial:** treino contra o Javali, sem
  ranking e sem Tempo; no Living Chess é uma demonstração em que o Javali joga os dois lados e explica. **Regras** e pontuação de cada jogo.
- **Agenda:** a semana inteira, hoje em destaque, vagas, inscrição, detalhes com regras e participantes; estados Em breve,
  Inscrições abertas, Apostas abertas, Ao vivo e Encerrada; prêmio de cada evento. Inscrito com o evento ao vivo vê "Jogar agora", aqui e na próxima partida. Situação de cada participante:
  inscrito, na disputa, venceu, eliminado.
- **Ranking:** geral e por jogo, pódio, lista, sua posição mesmo fora do top 10; as seis patentes, progresso e maior título;
  regulamento e as 5 partidas mínimas na semana; resgatar a recompensa da semana anterior.
- **Apostas:** só em Tempo, nos valores 5min, 15min, 30min, 1h, 2h e 4h, com 30min de reserva no pulso; dois lados com odd, porcentagem e apostadores; um
  bilhete por confronto; quem joga o evento não aposta nele; livros fechados e histórico de bilhetes.
  A janela de apostar mostra Seu Tempo agora, Depois da aposta, Se vencer e Se perder, e confirma o valor.
- **Miniperfil:** abre pelo nome no chat e no registro, como hoje, e também no ranking. Em participantes e apostas o servidor não
  manda quem é o jogador; na passagem ao jogo dá para incluir. Mostra posição, pontos, vitórias, Deadly Votes, borda, melhor jogo e vitrine.
- **Resultado:** placar dos dois lados, pontos de ranking, Tempo ganho, pontos na semana, posição e a frase da casa. "A partida não pôde ser registrada" quando o envio falha.
- **Dentro da partida (moldura comum dos quatro jogos):** seu lado e o do oponente, relógio, X que pede confirmação quando vale
  Tempo ("Conta como derrota."), chat ao vivo com 8 reações, mensagens que passam por cima do jogo, aviso de conexão perdida e
  "Oponente encontrado… Sincronizando".
- **Apresentação do Javali:** as 12 falas literais na primeira visita, com o que ele cita acendendo na tela, com Pular; dá para rever.
- **Voltar do aparelho:** na fila, cancela a busca; na partida, não sai sozinho; no resultado, volta à Sala.
- Música do cassino que abafa durante a partida (fica para a passagem ao jogo, com o som do Sistema na prova).

## Os quatro jogos por dentro
Decisão do dono em 23/12 (opção 2): primeiro a tela da Sala, com a moldura comum das partidas; depois o visual de cada jogo é
refeito, um por um, cada um com direção própria e aprovação. As regras e as funções das partidas não mudam. Base na passagem:
`origin/v2/jogos-visual`, que nunca foi publicada.

## Movimento e som
- Escolher um jogo: o objeto desliza para a luz, a lâmpada balança de leve e o Javali muda de expressão.
- Jogar: a luz se apaga em volta e sobra o objeto; é a fila, com o tempo de espera. Oponente encontrado: a luz volta com os dois
  nomes. Faixa "Valendo Tempo" ou "Treinando" ao entrar.
- Aposta feita: o bilhete bate uma vez e o Tempo desce no pulso. Vitória: o número sobe. Derrota: a luz esfria.
- Movimento reduzido: tudo troca direto. Sons: os do Sistema já aprovados.

## Estados
jogo sem evento na semana (o Blefe não está na agenda padrão); evento cancelado; Tempo crítico (a luz fica rubi); partida não
registrada; trancada (a Sala abre depois que o jogador visitou todos os apps iniciais; Owner e Anfitrião entram sempre); primeira visita; semana sem partidas; evento em cada um dos cinco estados; lista cheia; inscrito;
fila casual e fila de evento; oponente encontrado; partida; desistência; conexão perdida; resultado (vitória, empate, derrota,
treino, partida curta que não rende); recompensa a resgatar; ranking vazio; sem confrontos para apostar; pulso curto para apostar;
aposta recusada; chat vazio; carregando; erro.

## Não fazer
- Objetos, mesa ou lâmpada desenhados em código; brasão em cima de janela; dourado de cassino por toda parte; fichas de dinheiro
  (ninguém aposta dinheiro aqui).
- Rolar para baixo no celular; texto sobre a arte sem fundo que garanta a leitura.
- Falas novas para o Javali: só as que o jogo já tem (12 da apresentação, 3 da casa, 1 da Agenda, 4 de resultado e as da
  demonstração do xadrez), copiadas palavra por palavra.

## Pontos do jogo atual que a tela precisa tratar com verdade
- O ranking só entrega Tempo hoje (12h, 8h e 5h para os três primeiros; 2h até o 10º; 1h até o 50º). Pontos de Virtude,
  Fragmentos e Cartas estão previstos no código mas não são entregues: a tela mostra só o Tempo.
- O regulamento escrito fala em "top 3", mas o servidor paga até o 50º. A tela mostra a tabela que é paga.
- Quem vence por ausência do oponente não recebe prêmio. Fica anotado para a passagem ao jogo.

## Fica fora desta tela
A revelação "Novo aplicativo desbloqueado" vai na tela 12, Cerimônias. A agenda da semana vem fixa do banco; hoje não existe tela
para a equipe editar.

## Regras acertadas na 1ª rodada de críticos (23/12)
- A partida é sempre à noite: sala escura e moldura em aço nos dois temas. O tema claro vale para a sala, as janelas e o resultado.
- Na fila, o objeto do jogo continua no feltro, debaixo da lâmpada; o resto apaga. Ao achar oponente, a luz volta.
- Botão rubi só para jogar e confirmar aposta; "Apostar" num evento é azul. Quem está no evento não aposta nele.
- O Voltar do aparelho cancela a fila, pergunta na partida e fecha o resultado.

## Para quando levar ao jogo
- Testar em aparelho: dois "Voltar" seguidos na partida sem tocar na tela. O aviso de conexão salta ao abrir ou fechar o chat no computador (usar o mesmo transform do objeto).
- Janela de apostar do jogo atual arredonda o prêmio para cima; o servidor corta para baixo. Usar o corte.
- Primeiro duelo aparece como "Duelo 2" no jogo atual; quem tem 0 vitórias mostra 5 (conta indireta).
- `sala-m` e `mesa-m` podem ser mais comprimidas.
