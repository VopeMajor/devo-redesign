# Animação global dos personagens: análise e plano (19/12/2026)

Pedido do dono: `dono/PEDIDO-ANIMACAO-GLOBAL.md`. Nesta etapa entra só a análise e o plano. Nada no código muda antes da aprovação.

## O que existe hoje

- **Cinco animações feitas à parte**, cada uma com seus próprios tempos:
  - Quarto: `quarto/cena.js`.
  - Espelho e guarda-roupa: `quarto/janelas.js`.
  - Status do Sistema: `sistema/telas/status.js`.
  - Motor de NPC do v2: `v2/kit3/npc-chibi.js`, que o v3 não usa.
- **Dois bonecos do jogador que não combinam:**
  - O Quarto usa o sprite aprovado: folha de 8×4 com quadros de 80×96, save em `devo-quarto`.
  - O Sistema (Status e rosto na barra) ainda carrega o chibi antigo desenhado por código (`prova-teatro/chibi.js`), com outro save (`v3t-boneco`).
  - Resultado: o jogador aparece com duas caras diferentes.
- **NPCs:** no v3 nenhum se mexe. O Galo do Início é uma imagem parada.
- **Tempos:**
  - piscar: entre 110 e 840 ms conforme a tela;
  - intervalo entre piscadas: de 2,2 s a 7,5 s;
  - velocidade de andar: 48 ou 58 px/s.
- **Problemas comuns:**
  - O piscar ignora o "reduzir movimento" no Quarto, no Espelho e no Status.
  - Nenhum laço para quando o personagem sai da tela.
  - Os quadros de fala do jogador existem e nunca são usados.

## O que os desenhos permitem (folha 8×4, 80×96)

Cada linha é uma direção: frente, esquerda, direita e costas. As colunas são:

| Colunas | Quadro |
|---|---|
| 0–3 | andar |
| 4 | parado |
| 5 | boca aberta |
| 6 | olhos fechados |
| 7 | olhos fechados com a boca aberta |

| Animação | Dá para fazer? | Como |
|---|---|---|
| Parado (respirar) | Sim | Cabeça e tronco descem 1 px e os pés ficam no chão: a figura é cortada na cintura, nada de "imagem balançando". |
| Piscar | Sim | Coluna 6. Intervalo variado, com uma piscada dupla de vez em quando. De costas não pisca. |
| Andar | Sim | Colunas 0–3. O passo acompanha a distância percorrida, então o pé não escorrega. |
| Falar | Sim | Colunas 5 e 7 alternadas no ritmo das sílabas do texto. Para nas pausas (vírgula, ponto). |
| Entrar e sair | Sim | Anda pela rota até a porta ou a escada, que é o que já existe na subida do Quarto. |
| Reação, expressões | **Não** | Não há quadros desenhados. Fica para quando houver arte. Não invento movimento sem desenho. |
| Correr | **Não** | Não há quadros. |

Personagens que têm a folha pronta:

- jogador (as 312 combinações);
- Galo (três versões);
- Coruja;
- Melissa;
- Erick;
- Simon;
- Javali;
- Rato.

O Carteiro ainda não tem folha. O Rato não tem a fonte de piscar, mas a folha dele já traz o olho fechado.

## Proposta: um motor só (`sistema/anima.js`)

1. **Laço único.** Um só relógio para todos os personagens da tela.
   - Para quando a aba fica escondida ou o personagem sai da tela.
   - Só redesenha o personagem cujo quadro mudou.
2. **Tempos e curvas iguais para todos**, numa tabela só:
   - andar: 140 ms por quadro;
   - piscar: 120 ms, a cada 2,5 a 6 s, com 15% de chance de piscada dupla;
   - respirar: ciclo de cerca de 3,2 s, com 1 px de descida;
   - boca: cerca de 110 ms por sílaba;
   - aceleração e frenagem curtas ao andar.
3. **Personalidade por personagem**, só em configuração:
   - quão rápido anda;
   - de quanto em quanto tempo pisca;
   - quanto respira;
   - ritmo da fala;
   - para que lado fica virado quando está parado.

   Exemplo: o Galo pisca devagar e fala pausado, e o Rato pisca rápido e anda ligeiro.
4. **Personagem novo = uma linha de configuração** apontando a folha. O motor cuida do resto.
5. **"Reduzir movimento":**
   - sem respirar e sem piscar;
   - andar e falar continuam, porque respondem ao jogador, mas sem os efeitos de brilho.
6. **Celular:** desenho em canvas, folhas carregadas só uma vez e no máximo 6 folhas do jogador na memória, como já acontece no Quarto.

## Ordem de trabalho

1. **Protótipo:** uma página de prova com o jogador e o Galo lado a lado, usando o mesmo motor.
   - Botões: parado, andar, falar (com uma fala que já existe no jogo) e entrar/sair.
   - Mesmos tempos para os dois, personalidades diferentes.
2. **Validar** com os três críticos (nota mínima de 9,5) e o supervisor. Depois mando um vídeo curto ou prints para você aprovar.
3. **Sistema:** passar o Quarto, o Espelho, o Guarda-roupa e o Status para o motor.
   - O Status passa a usar o sprite aprovado e o mesmo save do Quarto, e o chibi antigo sai.
4. **Integrar os NPCs:** o Galo no Início e na Casa; os outros quando as telas deles forem feitas.
5. **Testar** no celular e no computador, com e sem "reduzir movimento".

Nada muda na aparência dos personagens e nenhuma função é removida.
