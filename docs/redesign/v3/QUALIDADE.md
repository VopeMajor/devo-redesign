# DEVO · documento central de qualidade (30/12/2026)

Fonte única para quem constrói ou revisa o DEVO. Nasceu da revisão geral de 30/12 (nove especialistas independentes).
Decisões do dono valem acima deste documento; as mais recentes estão nas memórias do projeto e em `PERGUNTAS-DONO.md`.

## 1. O jogo (resumo de design)

- **O que é:** RPG textual de sobrevivência. O jogo principal (Deadly Vote) acontece no grupo de WhatsApp; o site é o
  "Sistema" do mundo: pulso, cartas, casa, torres, jogos, mensagens.
- **Recurso central:** o Tempo no pulso. É vida e moeda. Não tem teto.
- **Ciclo:** entrar → ver o pulso e a convocação → check-in, prece, Poço → jogos e Casa → voltar ao grupo.
- **Fase atual:** testes. Tempo zerado ainda não tem consequência; morte e travas reais vêm depois (regras a combinar).
- **Segredos de propósito:** Sala de Jogos escondida, informações de NPC ocultas, pistas no cenário. Não "consertar".
- **Texto:** falas e história são do dono e do Rup, literais. Ninguém inventa fala, nome ou receita.

## 2. Direção de arte

- **Sistema:** janelas em aço gravado, sem brasão; tema claro (padrão) e escuro; grafite, porcelana, champanhe e rubi.
- **Pixel (RPG Maker):** só dentro de Casa, Igreja e Torres. **Medalhões e retratos nas janelas do Sistema são ilustrados.**
- **Jogos:** cartoon de tinta, personagens próprios.
- **Acabamento:** "simples" é falta de luz, volume e material, nunca falta de elementos. Não colar enfeite por cima.
- **Nada de:** cara de painel de empresa, brilho e degradê como muleta, geometria pura, traço genérico de gerador.
- **Lógica real:** todo desenho precisa fazer sentido no mundo (apoio, sombra, função).

## 3. Padrões de interface

| Regra | Valor |
|---|---|
| Texto mínimo no celular (tamanho final, já com a redução da página) | 11 px |
| Área de toque | 44 px |
| Contraste de texto | 4,5:1 ou mais |
| Celular em pé | tudo cabe sem rolar; páginas laterais (exceções: chat da companhia e atendimento) |
| Computador 1366×720 | a ação principal de cada tela aparece sem rolar |
| Aba ativa | uma só aparência em todas as telas |
| Avisos | três tipos: ganho (ouro), informação (aço), erro (rubi, fica 8 s ou até tocar) |
| Estado vazio | diz o que falta **e** onde conseguir (menos o que é segredo) |
| Nomes | em público só o personagem; conta só para Anfitrião ou acima, na Mesa |

## 4. Movimento

- Tempos: toque 80 ms · curto 160 ms · médio 260 ms · janela 420 ms · cena 900 ms.
- Entrada com `--ease`; saída mais rápida que a entrada.
- Resposta ao comando em até 100 ms, mesmo quando o servidor decide: primeiro um sinal local, depois a confirmação.
- Animação nunca é trava de regra: tocar adianta.
- Só `transform`, `opacity`, `clip-path` e `filter`. Laços param fora da tela. Movimento reduzido em tudo.
- Motor único: `public/v3/anima.js`. `@keyframes` com nome único (as folhas dividem uma página).

## 5. Som

- Paleta escolhida pelo dono (não trocar). Sem som ao passar o cursor.
- Volume por tipo: toque 0,5 · navegação 0,5 · confirmação 0,7 · recusa 0,5 · prêmio 1,0, com tabela de ganho por arquivo.
- `premio` só quando algo entra na conta. Momento grande pede silêncio antes.
- O som para com a aba escondida. Nada toca em dobro.

## 6. Arquitetura

- O servidor é dono de Tempo, cartas, itens, sorteios e resultados. O aparelho pede; nunca decide.
- Todo crédito de Tempo passa por `creditMinutes` / `creditTime` (religam o pulso zerado). Toda cobrança trava o save.
- Toda ação que gasta ou entrega tem chave única (repetir o pedido não repete o efeito) e roda em transação.
- Permissão conferida dentro da função do servidor, não só na rota.
- Migração nova: `scripts/<nome>-migration.sql` + lista em `gerar-banco-novo.sh`, `local-db.mjs` e `capturas.yml`.
- Texto de jogador sempre escapado antes de virar HTML.
- Imagem publicada que muda ganha nome novo.

## 7. Orçamento de desempenho (celular 4× mais lento, 360×730)

| Medida | Limite |
|---|---|
| Maior tarefa ao abrir uma tela | 200 ms (meta), 400 ms (teto) |
| Tela firme depois do toque | 550 ms |
| Jogos | 60 quadros por segundo; script por quadro até 4 ms |
| Elementos por tela | até 1.000 |
| Balão animado | até 0,5 ms por quadro |

Medir antes e depois com `abre.mjs` e `metr.mjs` (scripts de medida da sessão). Número sem medida não entra em relatório.

## 8. Pronto de verdade (Definition of Done)

1. Funciona no jogo de testes local, com conta de jogador **e** de equipe.
2. Tipos sem erro, build limpo e as 18 suítes sem falha.
3. Foto no celular (3×) e no computador, tema claro e escuro, conferida a olho.
4. Mudança visual: críticos com 9,5 ou mais.
5. Mudança no que vale Tempo ou carta: teste automático cobrindo o caso e a repetição do pedido.
6. Medida de desempenho igual ou melhor que antes.
7. O dono viu as fotos e deu um OK novo para publicar. Banco: arquivo enviado e rodado por ele antes.

## 9. Classificação dos sistemas (30/12)

| Sistema | Decisão | Por quê |
|---|---|---|
| Moldura do Sistema, temas, ícones | PRESERVAR | identidade própria e aprovada |
| Poço (sorteio conferível) | PRESERVAR | honesto e seguro |
| Livro de itens e entregas com chave única | PRESERVAR | não paga em dobro |
| Saída e reconexão das partidas | PRESERVAR | caso raro bem tratado |
| Início, menu do celular, avisos | REFINAR | convocação escondida, letra de 8,5 px, erro com cara de prêmio |
| Telas no computador baixo | REFINAR | botão principal fora da vista |
| Status sem personagem, Oficina vazia, Mensagens vazia | REFINAR | vazio sem intenção |
| Som (mistura e sinais) | REFINAR | volumes invertidos; Tempo mudo |
| Fuga, Bomba, Xadrez (resposta ao toque) | REFINAR | passos desiguais, contato sem sinal |
| Crédito de Tempo | REFATORAR (feito na Onda 1) | ganho sumia com o pulso zerado |
| Sala de Trocas (quem escolhe a carta) | REFATORAR (feito na Onda 1) | o aparelho escolhia |
| Apostas | REFATORAR | pagavam duelo não jogado (corrigido); cotação a decidir com o dono |
| Blefe | REDESENHAR a regra do baralho | a mentira é calculável (decisão do dono) |
| Economia do Tempo, Arcanos, Oficina, Torres | REDESENHAR os números | não fecham (decisão do dono) |
| Jogo antigo (`/?antigo`, `components/v2`) | REMOVER por etapas | duas interfaces para a mesma conta |
