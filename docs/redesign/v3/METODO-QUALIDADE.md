# Método de qualidade do DEVO v3 (escrito em 18/12/2026, depois de um dia de muitas correções)

O dono disse: "antes eu não corrigia tanto. quero que atenda meus padrões que eu sei que você entrega."
Este método existe para que os erros abaixo não cheguem mais até ele.

## 1. O que deu errado hoje (e a regra que nasceu de cada erro)

| Erro que chegou ao dono | Por que passou | Regra |
|---|---|---|
| Galo "cabeçudo" (cabeça = 39% da altura) | Comparei o Galo só com o Galo antigo, não com os outros homens adultos (Javali 30%, Padre 23%) | Medir **cabeça ÷ altura** e **ombro ÷ altura** de todo sprite novo contra a família inteira, por tipo (homem adulto, mulher, criança) |
| Corrigi o tamanho da cabeça e passei do ponto (23%) | Pedi um número ao gerador sem uma referência visual | Dar ao gerador **os dois extremos** ("grande demais" e "pequeno demais") e pedir o meio. Gerar 2 variações em paralelo |
| Íris do Carteiro de tamanhos diferentes | Ninguém conferiu a simetria do rosto pixel a pixel | Ampliar o rosto em grade (8×) e comparar o olho esquerdo com o direito, coluna por coluna |
| Olho fechado como um risco reto | O piscar era feito por fórmula e nunca foi olhado por um crítico | Todo quadro de animação (falar, piscar, andar) também passa por crítico e supervisor, não só o quadro parado |
| Rato com cara de mascote e fundo verde vazando | O primeiro pedido não citava a família de sprites como referência | Todo pedido ao gerador leva **um NPC aprovado como referência de estilo**. Fundo magenta quando o personagem tem verde |
| Pele do Galo "ajustada" que ficou manchada | Mexi em algo que ninguém pediu | Melhorias opcionais só entram se ficarem claramente melhores no lado a lado. Senão, desfazer |

## 2. Crítico e supervisor por parte (regra do dono, 18/12)

"sempre coloque pelo menos um crítico e um supervisor para CADA parte, não um geral … tem que ver o que faz sentido e não seguir só de forma literal."

- **Parte** = cada personagem, cada tipo de quadro (parado, andar, falar, piscar), cada tela e cada conserto.
- **Crítico** (`art-direction-critic`): dá a nota da qualidade, com medidas. Só passa com **9,5 ou mais**.
- **Supervisor** (um agente separado, com outro texto de instrução): confere se o resultado atende à **intenção** do dono, não só às palavras. Também confere se nada mais quebrou e se o mesmo defeito existe em outros lugares (por exemplo, o mesmo piscar ruim nos outros NPCs).
- Os dois avaliam antes de mim, e eu leio os dois relatórios com critério. Sugestão que contraria o que o dono pediu não entra.

## 3. Checklist de sprite (antes de qualquer imagem ir ao dono)

1. **Proporção medida** contra a família: cabeça, ombro, largura da silhueta e altura. Os números atuais estão em `npc-sprites/` (script de medição em `fatiar.py` e nas pranchas).
2. **Lado a lado** com a arte oficial do personagem: rosto, cabelo, cores e acessórios.
3. **Elenco inteiro** na mesma escala e na mesma linha do chão (`elenco.png`).
4. **Em 1×** (tamanho do jogo) e não só ampliado.
5. **As 4 direções e os 8 quadros**: andar, parado, falar e piscar. Mesma cabeça em todos os quadros de uma linha.
6. **Simetria** do rosto de frente: os dois olhos do mesmo tamanho.
7. **Bordas limpas**: sem cor de fundo vazando e sem pedaços soltos. Conferir também em fundo escuro.
8. **Crítico ≥ 9,5 e supervisor OK.** Só então o dono vê, com antes e depois e uma animação (GIF).

## 4. Como pedir ao gerador (resumo da habilidade `image-generation`)

- Escrever em prosa clara, sem lista de palavras soltas.
- Toda tentativa leva uma **lista do que preservar**. O gerador "melhora" o que ninguém pediu.
- Em cada referência anexada, dizer **para que ela serve**: "o corpo está certo aqui", "o rosto está certo ali", "isto está errado, não copie".
- Imagem quase certa: **editar** com a lista do que preservar. Base errada (composição ou proporção): **gerar de novo**.
- Guardar cada tentativa com o pedido ao lado (`tentativa-*.png` e `PROMPT.md` na pasta de cada NPC).

## 5. Ferramentas encontradas (18/12)

- **Habilidade `image-generation`** (já instalada): guia de pedidos para geradores de imagem. Eu não usava; passo a usar em todo pedido.
- **Codex `image_gen`** (já instalado): o melhor resultado para sprites até agora. Gera folhas de 4×4 que o `fatiar.py` reduz para 80×96.
- **Plugin SpriteCook** (não instalado): gera sprites, animações curtas e tilesets. Precisa de conta externa, então **só com autorização do dono**.
- **Na máquina não há** Aseprite, ImageMagick nem ffmpeg. As animações GIF saem pelo Python (Pillow).
- **Agentes críticos** já instalados: `art-direction-critic`, `interaction-motion-critic`, `a11y-perf-critic`. Supervisor: um agente geral com um texto de instrução próprio.

## 6. Lição do piscar (18/12, 5 rodadas até passar)

- Olho fechado = arco ◡ (pontas 1 px acima do meio). Cílio no canto de fora só quando não encosta em cabelo ou sobrancelha.
- Nunca deixar o arco encostar em mechas ou sobrancelhas: fecha um anel e parece óculos (Carteiro, Padre).
- Medir a posição do olho pelos pixels (dump em texto), não pela grade ampliada: a grade me enganou em 1 px.
- Ao apagar o olho aberto, preencher com a pele ou o pelo da mesma linha (mistura dos dois lados), nunca com uma cor fixa: cor fixa vira mancha (Javali).
- Em personagem escuro, a pálpebra fechada é um vinco mais claro e quente com sombra embaixo; um traço escuro some.
- A limpeza nunca pode passar da área do olho: no Carteiro ela apagou a boca do quadro "piscar + fala". O supervisor pegou porque comparou cada quadro com o de origem.
