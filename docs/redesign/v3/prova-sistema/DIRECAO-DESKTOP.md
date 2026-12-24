# Tela 14 — Versão de computador (direção APROVADA pelo dono em 24/12, com as janelas)

## O que já existe
Todas as telas aprovadas já têm desenho próprio em 1440×900. Levantamento de 24/12 (19 telas fotografadas).

## O que falta (comparado ao computador do jogo; a referência certa é `components/v2/v2-app.tsx`)
1. **Chegar a todas as telas.** A barra lateral só tem 8. O jogo atual mostra todas as liberadas na área de trabalho.
2. **Mais de uma tela aberta.** O jogo atual tem janelas: arrastar, minimizar, aumentar, fechar e barra das abertas.
3. **Monitor grande.** Em 2560×1440, Início e Inventário ficam pequenos e as Mensagens ficam largas demais.
4. **Relógio** com a hora de verdade, que existe na barra de cima do jogo atual.

## Proposta
- **Todas as telas:** botão novo no fim da barra lateral (e Ctrl K). Abre um painel com tudo em quatro grupos: Você, Companhia, Lugares, Sistema. Cada tela com ícone, uma linha de situação e losango vermelho quando há aviso. Tem busca. Só aparece o que está liberado; a Mesa, só para a equipe.
- **Janelas ao lado:** a tela principal continua inteira, como aprovada. Por cima dela, outras telas abrem em janelas pequenas, com o desenho do celular. Arrastar pela barra, minimizar, aumentar (vira a tela principal) e fechar. As abertas ficam numa barra embaixo, que só existe quando há janela.
- **Não abrem em janela:** jogos em partida, Casa e Igreja por dentro, cerimônias.
- **Monitor grande:** o conjunto cresce junto a partir de 1700 px de largura, com teto na largura das conversas.
- **Teclado:** Ctrl K abre o painel, setas e Enter escolhem, Esc fecha o que estiver na frente.

## Sem mudar
O desenho das telas aprovadas, o Início e a barra de cima (só entra a hora).

Prévia: `sistema/prova-desktop.js` (só para foto).

## Como ficou (24/12/2026)

- **Todas as telas** (a partir de 761 px): botão no pé da coluna da esquerda (no Início só ele aparece, no mesmo lugar) ou
  `Ctrl K`. Busca com foco pronto, setas, `Enter` abre, `Shift Enter` ou `Shift` + clique abre ao lado, `Esc` limpa a
  busca e depois fecha. Trancadas e a Mesa (para quem não é da equipe) não aparecem. Tela já aberta ao lado: acende a janela.
- **Janelas ao lado** (a partir de 1100 px): até quatro, 400 px, com o desenho do celular. Nascem no primeiro lugar livre.
  Passar de lado, minimizar, minimizar todas, aumentar (vira a tela principal) e fechar; clique duplo no título também
  aumenta. A barra de baixo traz, minimiza e restaura. Ficam guardadas ao recarregar e na ida e volta da Casa, das Torres e
  da Igreja. Somem durante partida, fila, cerimônia e no círculo Começar.
- Tentar a quinta: um aviso pede para fechar uma, e nada muda de lugar.
- A mesma tela nunca fica em janela e na principal ao mesmo tempo.
- **Vão para a tela principal** mesmo pedidos de uma janela: jogar uma partida, a Oficina (com a aba e o pacote escolhidos)
  e as travessias para a Casa por dentro, as torres e a Igreja.
- **Tela baixa** (menos de 860 px de altura, comum em notebook): a janela usa a altura toda e cobre o alto; por isso hora,
  tema, som e sino se repetem na barra de baixo. O conteúdo encolhe no máximo até 92%.
- **Monitor grande** (a partir de 1700 px): `palco.html` amplia o conjunto inteiro, sem borrar.
- **Hora e data** no alto, a partir de 1100 px. A hora é a de verdade; a data é a da prova (21/12), igual à do Calendário.
- Medido com quatro janelas abertas neste computador: 48 → 39 quadros por segundo; minimizadas não gastam animação e, ao
  recarregar, só carregam quando são abertas. Partida de xadrez com quatro janelas guardadas: 60 quadros, igual a sem janelas.

### Referência certa e o que mudou de propósito
O computador que o jogo abre hoje é `components/v2/v2-app.tsx` (o `desktop-shell.tsx` só abre com `?antigo`). Diferenças:
largura fixa de 400 px, sem puxar pelo canto; aumentar troca a tela principal em vez de maximizar e voltar ao tamanho;
limite de quatro janelas; janelas a partir de 1100 px, e não 900.

## Para levar ao jogo

- A janela precisa do desenho de celular pelo tamanho dela, não o do navegador: rota própria em quadro, ou regras por
  recipiente (`@container`). Um só estado do jogador para todas: no protótipo só tema, som, Tempo e avisos se atualizam
  entre janelas; check-in, giros, trocas e o resto são por janela.
- **Abrir em janela conta como abrir**: marca os avisos da tela como lidos (`READ_APP`), conta para liberar a Sala de Jogos
  (`SEE_APP`) e para a visita do Galo (`SEE_SYSTEM`).
- Caminhos com pedido (pacote, aba da Oficina, partida) levam o pedido junto entre janela e tela principal.
- **Aumentar mantém o estado** (conversa, aba, rascunho). No protótipo a tela recomeça.
- Frases e avisos do painel vêm do servidor, com a mesma conta que cada tela mostra: a da Mesa muda por cargo, a de
  Mensagens é a de não lidas (`unread`), separada do total do sino. O losango da Casa some depois da visita recebida.
- Tranca e cargo são conferidos no servidor, também ao abrir pelo endereço, e valem para janela já guardada.
- `Esc` e o voltar do aparelho fecham primeiro a camada de dentro da tela, que pode recusar; o voltar do navegador não muda a
  tela principal por causa de algo aberto numa janela. Uma partida por vez, mesmo com duas abas.
- Telas com contagem param quando a janela está minimizada (o quadro não sabe sozinho que está escondido).
- A ampliação em monitor grande deve ser feita na raiz do Sistema; `zoom` no `html` quebra as medidas em `vh`.
- Só prova, não vai: `papel`, `cargo`, `trancado`, `sempalco`, `foto`, `janela`, a data fixa, as frases fixas e a troca de
  página para `palco.html`.
