# DEVO v3 — Torres de Ruptura (direção, 21/12/2026)

Tela 6 da fila. Regra do dono: "a parte de rpg maker fica pra casa, igreja e Torres mesmo" (09/12) e "RPG Maker ao
clicar" (17/12). Então: **fora** da torre é Sistema (janelas em aço, escuro e claro); **dentro** da torre é RPG Maker
em pixel, no mesmo motor do Quarto (`quarto/cena.js`, `anima.js`), com o NPC atrás da caixa de diálogo.

## O que as Torres fazem hoje (nada pode se perder)
- **Trancado:** "Vença o Deadly Vote do tutorial para abrir as Torres de Ruptura." (mapa em cinza, cadeado).
- **Apresentação do Galo** (1ª vez, texto literal em `lib/devo/torres/galo.ts`): escolhas, quadros "Torre de Ruptura",
  "Sobre as Torres de Ruptura", "Essência de Afinidade", oferta de fã (Recusar/Aceitar = 1 Essência do Galo, uma vez só).
  Owner e Anfitrião têm "Pular".
- **Mapa:** 4 torres — Torre da Ruptura (principal, 7 andares), Imperador (Galo, 5), Observatório (Coruja, 5),
  Picadeiro (Javali, 6); fila de recursos (essências e chaves de cada torre); "Andares: X de N".
- **Torre:** cabeçalho (principal/secundária · tema), NPC e título, retrato na gaiola, Essências/Chaves, X/N; um nó por
  andar: vencido, atual (pronto ou com cadeado), trancado. "Sair da torre".
- **Ficha do andar:** "Andar {romano} · {torre}", resumo, "Em destaque: {NPC}", essência x/custo ("Andar II: o dobro do
  anterior."), chaves x/y ("Basta ter as chaves; elas não são gastas."), Recompensa. Botão "Subir ao andar {romano}".
  Faltas: "Falta 1 essência" / "Faltam N essências" / "Faltam chaves" / "Requer o andar {romano}". Em ordem.
- **Cena do andar** (VN) e **Rever cena** nos andares vencidos ("O andar já foi vencido"). A Ruptura aparece sem rosto.
- **Revelação:** ativação → suspense → revelação; chave ("Guardada no seu inventário. Abre andares da torre principal.")
  ou selo "Andar {n} vencido"; "Pular" e "Continuar".
- **Reflexão "Anfitrião de quê?"** (5 opções, só a 1ª resposta conta), ao sair da aba pela 1ª vez depois do Galo.
- Custo = custoBase × 2^(n−1); secundárias dão 1 chave da torre por andar; a principal exige chaves das outras.

## Conceito
Quatro torres suspensas no céu noturno da cidade, cada uma com uma cor de luz própria (Imperador ouro, Observatório
ciano, Picadeiro carmim, Ruptura branco-violeta). O Sistema mostra o mapa e as fichas como um painel de leitura de
alvos; ao entrar, a câmera "cai" para dentro e vira RPG Maker: um patamar de escada em espiral, em pixel, com o
Anfitrião da torre esperando. O jogador deve sentir que sobe algo perigoso e antigo, um andar por vez.

## Computador
1. **Mapa das Torres** (Sistema): janela larga com o céu e as 4 torres ilustradas (arte que já existe em
   `public/images/torres`), cada uma com rótulo preso ao pé, anel de progresso X/N e janelas que acendem por andar
   vencido. Ao lado, janela **Recursos**: essências e chaves de cada torre (cristais desenhados, não ícones simples).
2. **Dentro da torre** (RPG Maker, tela cheia da área do Sistema): patamar em pixel 16-bit+, vista de três quartos,
   escada em espiral subindo para fora do quadro, vela e janela para o céu na cor da torre. O avatar do jogador anda
   (clique/toque no chão); o NPC fica no patamar. Cada andar é uma porta/arco na escada: vencido (aceso, "Rever
   cena"), atual (luz pulsando), trancado (corrente). No topo, faixa de Sistema fina com nome da torre, X/N,
   Essências e Chaves, e "Sair da torre".
3. **Ficha do andar** (janela de Sistema por cima do pixel): tudo da ficha atual + "Subir ao andar {romano}".
4. **Cena do andar:** VN no padrão já aprovado (NPC de perto atrás da caixa, corpo inteiro só na 1ª aparição).
5. **Revelação:** cerimônia de Sistema (mesmo padrão que vai ser a tela 12), com a chave ou o selo do andar.

## Celular (cabe inteiro, só se arrasta para o lado)
- Mapa: páginas **Torres · Recursos**; as 4 torres lado a lado em escala menor (sem rolar para baixo).
- Dentro da torre: o patamar em pixel ocupa a tela; a ficha do andar sobe como painel de baixo, sem cobrir o NPC.

## Movimento e som
Entrada: as janelas desdobram (padrão). Tocar numa torre: ela acende na cor dela, a câmera mergulha e o pixel aparece
com um corte em íris. Subir: o avatar anda até a porta do andar, a porta acende, cena. Ao vencer: a janela da torre
no mapa acende (visível na volta). Sons do Sistema já aprovados; dentro da torre, passos e vela baixinhos.

## Pixel que precisa ser feito
- Patamar de escada para cada torre (4 variações de cor/ornamento sobre a mesma planta), no padrão do Quarto aprovado.
- Os chibis do Galo, Coruja e Javali e o avatar do jogador já existem (kit3/chibi-novo); a Ruptura fica sem rosto.

## Não fazer
- Nada de "provisório" na tela (os textos dos andares hoje são provisórios no conteúdo: mostrar só o que é do jogo).
- Pixel fora da torre; ícones de traço simples; brasão em cima de janela.
