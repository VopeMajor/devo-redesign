# Pedido do dono (18/12, noite): sistema global de animação dos personagens

O dono avisou: "quando, e somente quando terminar o que pedi faça essa parte posteriormente. tenha em mente que é
genérico e peguei da ia. extraia o que faz sentido e aplique."
Primeiro passo pedido: SÓ a análise da arquitetura e o plano. Esperar a aprovação antes de mexer no código.

Pontos do texto que se aplicam ao DEVO (resumo meu; o original foi colado no chat):
- Um sistema central para todos os personagens (sem animação feita à parte em cada tela). Personagem novo = só configuração.
- Biblioteca compartilhada: parado (respiração sutil), piscar, andar, falar, reação e entrada/saída. Correr só se houver assets.
- Movimento natural: aceleração, piscar em intervalos variados, loops sem salto, proporções preservadas. Nada de "imagem balançando".
- Personalidade configurável por personagem: velocidade, frequência do piscar, amplitude, postura parada.
- Mesmos tempos e curvas para todos. Leve no celular, respeitar "reduzir movimento", pausar quando fora da tela.
- Ordem: analisar a arquitetura → analisar os assets (o que é possível com as folhas 8×4 de 80×96) → propor → 1 protótipo →
  validar → sistema → integrar os outros → testar no celular e no computador.
- Não mudar a aparência dos personagens, não inventar movimentos sem asset, não remover funções.
