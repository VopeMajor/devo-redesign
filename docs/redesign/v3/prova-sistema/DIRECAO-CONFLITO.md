# Direção: Evento de Conflito (tela 11c)

Situação: APROVADA pelo dono em 23/12 ("1"). Interface de Sistema (não é RPG Maker). Prévia: `sistema/prova-conflito.html?v=escolha|marcos|loja`.
Textos literais do Rup: `docs/redesign/v2/NOTAS-RUP-02-11.md`, item 8. Funções de partida: `docs/redesign/v2/kit3/os-conflito.js`.

## Conceito: "A fenda"
O Devo está partido ao meio: de um lado a cidadela da Companhia, do outro a catedral da Ordem, e a ampulheta da temporada na fenda.
O jogador encara as duas figuras e escolhe. Depois da escolha, a câmera vai para o lado dele e a tela inteira muda de cor.
O que se quer sentir: que escolher um lado tem peso.

## Paleta
Azul-noite 55%, prata do traço 25%, a cor do lado 15% (azul-aço da Companhia, rubi e ouro velho da Ordem), âmbar 5% nas velas e no Karma.
Tema claro: janelas brancas do Sistema; a gravura continua noturna atrás.

## Arte
Gravura em aço, como Torres e Salão. Feita com `conflito-arte/gravura.py` sobre as pinturas já aprovadas no v2 (cenário, agente, ocultista).
Objetos (selo, placas, velas, itens da loja) são os do v2, já no mesmo traço do Inventário.

## Telas
1. **Escolher:** as duas figuras, a ampulheta, tempo que falta. Tocar num lado abre a leitura com o texto inteiro do Rup e "Apoiar". Sem lado, prêmios e pontuação ficam ocultos (regra do Rup).
2. **Marcos:** placar selado com a próxima apuração; no sábado o selo quebra e os números aparecem. Cinco Marcos: placas de aço que acendem na Companhia, velas na Ordem. Tocar num Marco mostra meta e prêmios.
   Os Marcos acesos seguem a última apuração, para não entregar o placar escondido.
3. **Loja de Karma:** seis itens de cada lado, preço, quanto resta no mundo, esgotado; confirmar mostra o Karma antes e depois.
4. **Conheça:** os textos das duas organizações e a troca de lado.

## Celular, sem rolar
A figura ocupa o alto e a janela fica embaixo, com as três abas. Texto longo do Conheça vira páginas para o lado.

## Movimento e som
- Escolher: a figura do outro lado apaga, a câmera desliza até o seu lado e a cor da tela muda.
- Apuração: o selo racha e os números contam até o valor. Marco alcançado: a placa ou a vela acende.
- Compra: o item brilha e o Karma desce. Movimento reduzido: troca direta. Sons do Sistema já aprovados.

## Trocar de lado
Aviso com o texto literal do Rup, as três temporadas de fidelidade marcadas e "Tem certeza de que deseja trocar de lado?".

## Estados
Sem lado; com lado; selado; apuração aberta; Marco alcançado; item esgotado; Karma insuficiente; saldo negativo; fim da temporada; carregando; erro.

## Não fazer
Mostrar prêmio ou placar antes da escolha; inventar cena de Marco, valor de penalidade ou fala; brasão em cima da janela; rolar no celular.

## Decisões do dono e do Rup que faltam (não travam o desenho)
- Quanto Karma se perde ao trocar de lado (o texto só diz que pode haver penalidade e que o saldo pode ficar negativo).
- Se o "Karma individual" da Loja é o mesmo Karma de Ordem e Caos do jogo ou um saldo só do evento, e como ele é ganho.
- As cenas de cada Marco ainda não foram escritas.
