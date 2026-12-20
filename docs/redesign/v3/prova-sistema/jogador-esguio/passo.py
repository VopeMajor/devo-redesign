"""Passo de frente e de costas (crítico e supervisor, 18/12): o gerador fez os dois passos com a mesma perna.
A coluna 3 vira a coluna 1 com o corpo (do pescoço para baixo) espelhado no eixo dos pés parados; a cabeça fica
igual, porque o cabelo do menino não é simétrico."""
import sys
import numpy as np
from PIL import Image
# corte abaixo do queixo (menino) e do laço (menina); o eixo do espelho é o meio da própria coluna 1 nessa linha
CORTE = {'m': 48, 'f': 52}
# costas da menina: o cabelo é simétrico e o corte quebrava as mechas (supervisor, rodada 3): espelha a célula toda
CORTE_COSTAS = {'m': 48, 'f': 0}
for s in sys.argv[1:] or ['m', 'f']:
    p = f'jogador-{s}.png'; a = np.array(Image.open(p).convert('RGBA'))
    for row in (0, 3):
        y0 = row * 96
        PESCOCO = CORTE[s] if row == 0 else CORTE_COSTAS[s]
        src = a[y0:y0 + 96, 80:160].copy()
        xs = np.where(src[max(PESCOCO, 52), :, 3] > 0)[0]; soma = xs.min() + xs.max()   # x + x' = soma
        out = src.copy(); out[PESCOCO:] = 0
        for x in range(80):
            xm = soma - x
            if 0 <= xm < 80: out[PESCOCO:, xm] = src[PESCOCO:, x]
        a[y0:y0 + 96, 240:320] = out
    Image.fromarray(a).save(p); print(s, 'ok')
