# Direção: Salão das Máscaras (tela 10), aprovada pelo dono em 22/12 (palco em gravura em aço)

Interface de Sistema (janelas em aço, tema escuro e claro). Não é RPG Maker.
Regras e textos conferidos em `origin/redesign` (`lib/devo/salao*.ts`, `components/v2/apps/salao*.tsx`) e no v2 (`kit3/os-salao.js`).

## Conceito
Um teatro que só acende uma vez a cada três dias. O palco é o fundo da tela inteira: fechado, cortinas cerradas, luz fria
e o número enorme da contagem; aberto, cortinas afastadas, plateia mascarada e a carta em leilão sob o foco de luz.
O jogador deve sentir expectativa quando está fechado e pressa quando está aberto.

## Paleta
Azul-noite 55% · aço 25% · rubi das cortinas 15% · luz âmbar 5%, só no foco do palco e só com o Salão aberto.
Tema claro: o mesmo palco em dia pálido, janelas brancas, cortina rubi mais suave.

## Tipografia
A mesma do Sistema: serifada nos títulos e no número da contagem, Chakra nos rótulos e valores em Tempo.

## O palco (arte pintada pelo Codex, nunca desenhada em código)
Camadas separadas: fundo do palco, cortina esquerda, cortina direita, arco com a máscara, plateia. Assim as cortinas abrem de
verdade. Estilo escolhido pelo dono: gravura em aço (`salao-arte/prova-a.png`). A pintura (`prova-b.png`) fica arquivada.

## Computador
- Alto e centro: o arco do palco com o número enorme (dias, horas, minutos, segundos) e "Próxima abertura em" ou "A edição
  fecha em", com a data de Brasília. Aberto, a carta do lote escolhido fica no palco, com lance, quem lidera e Dar lance.
- Direita: janela com abas Leilões · Mercado · Anúncios · Bandeja.
- Esquerda, discretos: Calendário Devo, O Herdeiro (rever a apresentação) e o próximo evento.

## Celular, sem rolar
Páginas lado a lado: Palco · Mercado · Anúncios · Bandeja. No Palco: contagem, carta em foco e a fila de lotes embaixo, que
passa para o lado. Lista longa vira páginas.

## Funções que ficam
- **Leilões:** lotes da edição, próxima edição em vitrine, encerrados; lance mínimo, maior lance e quantos; selos Seu lote,
  Você lidera e Superado.
- **Dar lance:** incremento, o que sai do pulso agora, reserva mínima no pulso; lance coberto volta.
- **Mercado:** preço fixo; pôr à venda a qualquer hora, comprar só com o Salão aberto; retirar; suas negociações.
- **Anúncios:** mural com Proposta (sem custo), Propaganda (custa Tempo) e Recrutamento (vem de Corporações); seus anúncios.
- **Bandeja:** raridade mínima, taxa, comissão do contrato, vagas, limite por jogador, enviar pelo Shuffler, retirar em
  avaliação, motivo da recusa, quanto você recebeu; o aviso "Anunciar no Salão das Máscaras".
- **Calendário Devo:** aberturas e eventos quinzenais, especiais e de teatro, no mesmo Calendário já aprovado.

## Apresentação do Herdeiro
18 falas literais, na primeira visita, em corpo inteiro na primeira aparição e de perto depois. Ele fala no camarote e o que
ele cita (contagem, Mercado, Anúncios, Bandeja, Leilões) acende na tela. Pular sempre visível (mudado nos críticos: são 18 falas, e sem ele a primeira visita não tinha saída).
Aparência conferida com `refs/npc-oc/herdeiro.png`: loiro com mecha branca, óculos, casaco vinho, broche rubi.

## Movimento e som
- Abrir: as cortinas se afastam, a luz desce e o número muda para o fechamento.
- Lance aceito: o valor sobe na placa e o foco pulsa uma vez. Superado: o foco esfria e o selo muda.
- Vendido: a placa bate uma vez. Trocar de lote: a carta sai de lado e a outra entra.
- Movimento reduzido: tudo troca direto. Sons: os do Sistema já aprovados.

## Estados
Trancado; primeira visita; fechado; aberto; aberto sem lotes; abertura extraordinária; lance coberto; pulso curto para o
lance; Mercado vazio; mural vazio; Bandeja vazia; Bandeja cheia; carta abaixo da raridade; anúncio em avaliação ou
recusado; carregando; erro de conexão.

## Não fazer
- Palco ou máscara desenhados em código; brasão em cima de janela; dourado por toda parte.
- Rolar para baixo no celular; texto sobre o palco sem fundo que garanta a leitura; aviso de "provisório" para o jogador.

## Fica fora desta tela
Avaliar Bandeja, publicar anúncios, abrir e fechar o Salão, taxas e calendário: vão na tela 13, Mesa, com um atalho
"Equipe" aqui para Anfitrião e Owner. O dono pediu em 05/11 que essas ações existam no próprio Salão: o atalho abre a
janela por cima do Salão, sem sair dele.
