# Direção: Corporações (tela 9), aprovada pelo dono em 22/12 (brasão em gravura em aço)

Interface de Sistema (janelas em aço, tema escuro e claro). Não é RPG Maker.
Regras e textos conferidos em `origin/redesign` (`lib/devo/corporacoes*.ts`) e na tela aprovada no v2 (`kit3/os-corp.js`).

## Conceito
O registro oficial das Corporações. Sem Corporação, o jogador está diante de um registro vazio, com um lugar aberto
para um brasão. Com Corporação, o brasão ocupa esse lugar e o papel de parede do líder toma o fundo da tela inteira.
O jogador deve sentir: primeiro, que está de fora; depois, que pertence a algum lugar.

## O brasão
Peça central da tela. Pintado em camadas pelo Codex (nunca desenhado em código): forma, campo, figura e ornamento.
- Todas as opções atuais ficam: 12 formas, 12 cores, 7 divisões, 13 figuras (a inicial é uma), 6 ornamentos.
- A arte é pintada em tom neutro e a cor é aplicada por cima, para as combinações funcionarem sem pintar cada uma.
- Necro-Corporação: o brasão racha e a fenda acende em rubi. Mesmo brasão, nenhuma moldura diferente.
- Estilo escolhido pelo dono: gravura em aço (`corp-arte/gera-b`). O outro, `gera-a` (aço e esmalte), fica arquivado.

## Sem Corporação
**Computador**, três partes:
- Centro: o lugar do brasão, vazio, e embaixo o campo do código `CRP-XXXX-XXXX`, com oito casas que acendem ao digitar.
- Esquerda: Convites recebidos, com o brasão de cada uma, "entrada direta" ou "passa pelo líder", Aceitar e Recusar.
- Direita: Fundar, com os requisitos do perfil, o custo em Tempo e o botão.
Consultar o código mostra o brasão da Corporação encontrada no lugar vazio, com nome, lema, membros, o aviso do que o líder
verá do perfil e Enviar pedido. Pedido enviado: o brasão fica apagado no lugar até a resposta, com Cancelar pedido.

**Celular, sem rolar:** Código · Convites · Fundar.

## Fundar
Janela própria: brasão grande de um lado, escolhas do outro, em abas (Forma · Cor · Campo · Figura · Ornamento).
Nome, lema opcional, custo, o que sobra no pulso e Pagar e enviar. Depois: Em análise, com Desistir (o Tempo volta).
Recusada: mostra o motivo e que o Tempo voltou. O líder usa a mesma janela para redesenhar o brasão.
No celular são passos lado a lado: Nome · Brasão · Pagar.

## Com Corporação
**Computador:**
- Esquerda: brasão grande, nome, lema, cargo, membros (4/12), Oficial ou Necro-Corporação, código com Copiar.
- Centro: o Chat, a maior área, com o papel de parede aparecendo por trás.
- Direita: abas Membros · Pedidos · Cartas · Recrutar, e Parede só para o líder.

**Celular, sem rolar:** Corporação · Chat · Membros · Mais. Em Mais: Pedidos, Cartas, Recrutar, Parede, Rivais, Jogos
coletivos, Código da Companhia e Sair. Lista longa passa para o lado, em páginas.

Funções que ficam:
- **Chat:** últimas 60 mensagens, até 300 letras, limite de ritmo com aviso.
- **Membros:** cargos, tornar vice, passar liderança, remover, convidar pelo nome, cancelar convite.
- **Pedidos** (líder e vice): só as partes permitidas do perfil, Aprovar e Recusar.
- **Cartas:** escolher carta e membro, 5 por dia, as presas no Salão trancadas, últimas transferências.
- **Recrutar** (líder e vice): um anúncio por dia no Salão das Máscaras, com o código.
- **Parede** (só o líder): seis padrões, imagem do aparelho ou fundo do sistema, com prévia antes de trocar.
- **Rivais, Jogos coletivos (Em breve) e Código da Companhia.**
- **Sair:** o líder precisa passar a liderança; o último membro dissolve a Corporação.

## Chamada da Melissa
Na primeira visita, em holograma dentro do Sistema. Uma Melissa só em todas as telas (dono, 22/12): corte chanel com franja
reta, rosa azul e broche de olho, a mesma do chibi (`sistema/melissa/`, 12 expressões). Texto literal, as duas
escolhas e as respostas. Botão "Companhia" para rever; ao rever, não cobra Tempo de novo.
Perguntar pela Necro-Corporação tira 1h30, como manda `REFINAMENTO-4-dono.md` (o jogo hoje tira 30 minutos).

## Movimento e som
- Código certo: as oito casas acendem em sequência e o brasão se forma no lugar vazio.
- Entrar numa Corporação: o brasão ganha cor e o papel de parede se abre a partir dele.
- Virar Necro: a rachadura corre uma vez e a luz rubi fica acesa.
- Trocar a parede: o fundo novo passa por cima do antigo, sem piscar.
- Movimento reduzido: tudo troca direto. Sons: os do Sistema já aprovados.

## Estados
Trancada; primeira visita; sem Corporação; código inválido ou inexistente; pedido enviado; convite; em análise; recusada;
membro; vice; líder; Necro; cheia (12); sem cartas; sem mensagens; erro de conexão.

## Não fazer
- Brasão geométrico ou desenhado em código; brasão em cima da moldura das janelas.
- Três caixas de diálogo diferentes (crítica de 09/12); aviso de "provisório" para o jogador.
- Rolar para baixo no celular; texto sobre o papel de parede sem fundo que garanta a leitura.

## Fica fora desta tela
- Painel da equipe (aprovar fundação, classificar, rivalidade): vai na tela 13, Mesa.
- Doação de horas, Guerra, Cessar-Fogo e Alianças: ainda sem regras fechadas pelo dono.
