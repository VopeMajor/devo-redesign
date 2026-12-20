# DEVO v3 · O Sistema (direção de arte)

O dono escolheu em 17/12/2026 a **opção 2, "só o sistema"** (`opcao-2-sistema.html`). As palavras dele:

> opção 2. que tenha modo dark e light. ainda terá o rpg maker independente isso. mas tem que clicar em cima. eu tenho licença de vários sfx de jogos então pode usar livremente o que encontrar no navegador. passe pelos críticos. não quero o mesmo para telas diferentes. me retorne quando for pelo menos 9,5. o rpg maker tbm. não gostei dos chibis. procure chibi pixel art no pinterest e os use de referência

A barra é **9,5** nos críticos, no computador e no celular, tanto no sistema quanto no RPG Maker.

## Conceito

O Tempo no pulso projeta uma interface: o **Sistema**, do jeito das janelas de status de Sword Art Online e dos manhwas de sistema (Solo Leveling).

- É frio e exato.
- Só fala com você quando algo muda.
- O DEVO é sombrio, e o Sistema é a única coisa limpa num mundo gótico. Ele ganha o gótico nos detalhes: títulos em serifa itálica, numerais romanos, losangos e filetes de ourivesaria.

O que se quer sentir: "isto aqui me vigia e me mede". Não é um painel de app; é um aparelho que só existe dentro do jogo.

## Os dois temas (o jogador escolhe; o padrão segue o aparelho)

### Escuro: "noite"

| token | hex | papel | proporção |
|---|---|---|---|
| `--fundo` | `#040814` → `#0b1d48` (radial) | o vazio | 60% |
| `--vidro` | `rgba(16,34,70,.62)` + blur 14px | janelas | 25% |
| `--fio` | `#8fe3ff` | contornos, cantos, ícones ativos | 5% |
| `--texto` | `#e9f7ff` | texto principal (contraste 15:1) | — |
| `--texto2` | `#a9bfdc` | rótulos (7:1) | — |
| `--carmim` | `#ff3b5c` | urgência, perigo, o "agora" | 3% |
| `--ouro` | `#ffc05a` | recompensas, raridade | 2% |

### Claro: "névoa"

É o menu branco de SAO, com vidro perolado sobre a névoa.

| token | hex | papel |
|---|---|---|
| `--fundo` | `#dfe7f1` → `#f7f9fc` | névoa clara com grade azul a 12% |
| `--vidro` | `rgba(255,255,255,.72)` + blur | janelas |
| `--fio` | `#1f7fc4` | contornos (mais escuro, para dar contraste) |
| `--texto` | `#101c33` | 15:1 |
| `--texto2` | `#3f5577` | 7:1 |
| `--carmim` | `#d01c42` | 5:1 sobre o branco |
| `--ouro` | `#9a6a08` | 4,6:1 |

O claro **não é o escuro invertido**: as sombras viram azul-acinzentadas, o brilho vira reflexo branco e as linhas de varredura somem.

## Tipografia

- **Chakra Petch** (400/600/700) é a voz do Sistema: rótulos em caixa-alta com espaçamento de .22 a .4em, números tabulares.
- **Noto Serif itálica** é usada só em nomes próprios e títulos de tela (o "gótico").
- Escala: 11 / 13 / 15 / 19 / 26 / 40 / 64. O corpo de texto nunca fica abaixo de 13 no celular.

## Materiais

- **Janela:** chanfro de 14 px nos cantos opostos, cantoneiras de 18 px no fio, faixa de cabeçalho com losango, filete interno de 1 px.
- **Ícones:** traço de 1,7 px; nada de ícone de banco.
- **Pixel art:** só nos chibis e no RPG Maker. A interface não é pixel.

## Cada tela tem o seu desenho

O pedido é explícito: não usar o mesmo molde em telas diferentes. A moldura (barra de cima e menu) é a mesma; o miolo de cada tela é outro.

| tela | metáfora | composição | ponto focal |
|---|---|---|---|
| **Início** | o núcleo | radial: o relógio do Tempo no centro, avisos e presenças orbitando | o arco do Tempo |
| **Status** | a ficha | o chibi do jogador em pixel sobre um pedestal de luz à esquerda, com espaços de equipamento ligados por linhas-guia; à direita, o hexágono das 6 Virtudes | o chibi |
| **Cartas** | o leque | uma carta grande inclinável em 3D no centro e a mão em leque embaixo; o filtro de raridade como uma régua | a carta escolhida |
| **Arcanos** | a roda | os 22 Arcanos num arco de roda; o escolhido no centro e a escada de Estágios 0–VII ao lado | a lâmina do centro |
| **Poço** | o abismo | anéis concêntricos que descem como um túnel e a manivela; a revelação sobe do fundo | o fundo do poço |
| **Casa** | a planta | a planta azul da casa em corte (Sala, Oficina, Quarto); clicar num cômodo abre o RPG Maker | o cômodo onde está a visita |

## Movimento (VFX)

1. **Abrir janela:** uma linha de luz horizontal cresce do centro e a janela se abre na vertical, com brilho de 3 → 1. Dura 420 ms, `cubic-bezier(.2,.9,.2,1)`.
2. **Trocar de tela:** o miolo sai numa varredura (clip-path) para cima e o novo entra de baixo, com os painéis em cascata de 60 ms. Dura 520 ms.
3. **Recompensa:** estouro de partículas na cor da raridade e o número subindo.
4. **Repouso:** um brilho atravessa o vidro a cada ~6 s, a poeira de luz sobe e o anel do relógio gira (60 s por volta).
5. **Entrar no RPG Maker ("link"):** anéis brancos se fecham num ponto, um clarão, e a casa em pixel aparece.

Com movimento reduzido: sem varredura, sem partículas, sem giro; tudo vira fade de 150 ms.

## Som (SFX)

Os arquivos estão em `sons/` e vêm de pacotes de uso livre do OpenGameArt:

- Kenney, CC0: "51 UI sound effects" e "63 Digital sound effects";
- Hi-Tech Button SFX Pack III, CC0;
- "UI Sci-Fi SFXs Confirm Pack Vol 1", OGA-BY 4.0 (vai nos créditos);
- "shimmer", CC-BY 3.0 (vai nos créditos).

Uso:

- passar o mouse → `passa`;
- tocar → `toque`;
- abrir ou fechar janela → `abre` / `fecha`;
- trocar de tela → `troca`;
- aviso → `aviso`;
- receber → `confirma` + `premio`;
- trocar o tema → `tema`;
- entrar na Casa → `link`;
- descer o Poço → `desce`;
- abrir as Cartas → `baralho`;
- ambiente (desligado por padrão) → `ambiente`.

O som tem botão próprio na barra e guarda a escolha.

## Computador e celular

**Computador:**

- menu redondo vertical à esquerda (SAO);
- barra de cima com nome, nível, Tempo, tema, som e avisos;
- o miolo usa a largura toda, com a composição própria de cada tela.

**Celular:**

- menu embaixo, com 6 bolas e alvo de 44 px ou mais;
- barra de cima compacta;
- cada tela reorganiza a composição de verdade, sem empilhar o desktop:
  - a roda dos Arcanos vira um arco que se arrasta;
  - o leque das Cartas fica embaixo do polegar;
  - o Status vira o chibi em cima e a ficha embaixo.

## Não fazer

- Repetir o mesmo grid de cartões em telas diferentes.
- Roxo.
- Bege.
- Neon arco-íris.
- Glow em tudo: o brilho vai só no fio e no que está ativo.
- Ícones de banco.
- Texto inventado para NPC: falas só do dono ou do Rup.
- Lorem ipsum: os dados vêm do jogo (cartas de `lib/devo/cards.ts`, Arcanos de `public/images/arcanos`, Poço de `lib/devo/poco.ts`).

## RPG Maker (Casa)

Continua sendo a Casa em corte isométrico (`../prova-teatro/casa-iso.html`). Agora se entra **clicando** num cômodo na tela Casa do Sistema.

Lá dentro, a barra do Sistema (no mesmo tema) fica por cima, com o botão "Sair para o Sistema".

Os chibis foram refeitos com base no Pinterest ("chibi pixel art", referências em `refs-chibi/`):

- cabeça grande (perto de 55% da altura);
- corpo curto;
- olhos altos com brilho de 1 px;
- contorno colorido (sel-out), não preto;
- paleta curta;
- roupa gótica.
