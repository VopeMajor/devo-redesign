"""Carteiro (Simon), de frente: o olho esquerdo tinha íris de 2 px e o direito de 3 px, então um parecia maior
(pedido do dono em 18/12). O olho esquerdo vira o espelho exato do direito em relação ao meio do rosto (x = 40,5),
em todos os quadros de frente. Saída: npc-sprites/simon.png (o kit3 não é sobrescrito)."""
from pathlib import Path
import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
KIT = AQUI.parents[2] / 'v2' / 'kit3'
CW, CH = 80, 96
ESPELHO = 81          # x esquerdo = 81 - x direito (meio do rosto entre as colunas 40 e 41)

a = np.asarray(Image.open(KIT / 'art' / 'npc-chibi' / 'simon.png').convert('RGBA')).copy()
ref = a[30:46, 4 * CW + 30:4 * CW + 52].astype(int)
for k in range(8):
    # a cabeça pode descer 1 px no andar: acha o deslocamento comparando com o quadro parado
    melhor = min(((np.abs(a[30 + dy:46 + dy, k * CW + 30:k * CW + 52].astype(int) - ref).sum(), dy)
                  for dy in (-2, -1, 0, 1, 2)))
    dy = melhor[1]
    cel = a[0:CH, k * CW:(k + 1) * CW]
    fechado = k in (6, 7)
    linhas = range(37 + dy, 42 + dy) if fechado else range(37 + dy, 41 + dy)
    colunas = range(33, 39) if fechado else range(33, 38)
    for y in linhas:
        for x in colunas:
            cel[y, x] = cel[y, ESPELHO - x]
Image.fromarray(a, 'RGBA').save(AQUI / 'simon.png', optimize=True)
print('ok')
