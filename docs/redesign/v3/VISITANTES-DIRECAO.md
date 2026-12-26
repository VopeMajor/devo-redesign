# Visitantes e Relacionamentos: validação e direção das telas (26/12/2026)

Texto do Rup: `RUP-VISITANTES-RELACIONAMENTOS.txt` e `RUP-DIALOGOS-VISITANTES.txt` (literais). Servidor pronto e DESLIGADO
(`visitantes.regras` → `ativo: false`): `lib/devo/visitantes.ts`, `visitantes-falas.ts`, `visitantes-server.ts`, `/api/visitantes`.

## O que falta no texto
1. Fichas (traços, gênero, limites) e falas de Rato, Coruja, Javali, Erick, Melissa, Corvo e Simon. Só visita quem tem falas.
2. Preços da loja (presentes e decorações) e se se paga com Tempo.
3. Barra do Amor: quantas Essências por estágio, quais são os "presentes românticos" e as falas românticas.
4. Números dos vínculos negativos (o texto só diz "abaixo de zero").
5. Quanto vale a Essência "Baixa", "Pequena" e a "Diminuição Média".
6. O limite de Melhores Amigos usa "nível da conta", que não existe no jogo.
7. Telefone: como se consegue o número de cada NPC e a chance de ele aceitar o convite; o que o morador faz na Casa.
8. O que a Inimizade e o Hostil fazem na prática (penalidades, perseguição).
9. Multiplicador das classes A e S (ninguém é A ou S hoje).

## O que não bate
- §3 diz que Neutro é o nível inicial; a tabela do §5 começa em Indiferente (0). Vale a tabela.
- Galo 08, 09 e 10 dizem "Karma Positivo"; o resto diz "Karma Ordeiro". Tratado como o mesmo.
- Galo 07, acordo de 20h: o aviso só diz que o item foi entregue. Entendido como +20h.
- Herdeiro 04 "servindo daquele porco": o dono disse que ele é o Dealer do Rato. Pode ser só xingamento. Mantido.
- "looser" e "xuxu": mantidos como estão.
- O presente do Corvo fica escondido, para manter o mistério.

## Como foi resolvido (PROVISÓRIO, muda em `visitantes.regras`)
- Verificação de 2 em 2 horas: a chance da classe é dividida entre os NPCs dela; o que sobra é "ninguém".
- Básico 30 min, Regular 2h, Premium 6h, Perfeito 12h, Natal 4h, decoração 10h.
- Baixa/Pequena = 1 a 6; Média = 10 a 20. Desgosto −25, Inimizade −50, Hostil −100 (vezes a classe).
- Presente fora do gosto é aceito e não vale Essência. Cada conversa vale uma vez; depois, só as falas curtas.
- O Simon continua o primeiro; o Galo só visita depois da cena dele. Perder Tempo em conversa nunca zera o pulso.

## Direção das telas
- **Visita:** acontece na sala em pixel da Casa, como a do Simon: campainha, olho mágico, porta, chibi entrando. Falas na caixa
  com o retrato normal na expressão da fala. Na primeira vez, a apresentação. Ganhos aparecem como aviso do Sistema.
- **Telefone (Vínculos):** aparelho antigo de disco gravado em aço sobre a mesinha da sala. Abre uma agenda de couro com um
  cartão por NPC: retrato, classe, traços e a barra de Essências, com os níveis como contas de um colar. A barra cresce para a
  direita (afinidade) ou para a esquerda (hostilidade). A estrela de favorito fica no canto.
- **Loja:** vitrine de antiquário: prateleiras de madeira escura, cada objeto gravado e colorido à mão, etiqueta amarrada com
  o preço. Duas portas: Presentes e Decorações. No celular, uma prateleira por página, passando para o lado.
- **Decorações na sala:** cada uma vira um objeto em pixel com lugar fixo na sala.
- **Arte:** 40 presentes e 12 decorações em gravura, mais 12 objetos em pixel. Nada de ícone simples.
- **Movimento:** campainha que balança, disco do telefone girando, etiqueta que oscila, conta do colar acendendo ao subir de nível.
