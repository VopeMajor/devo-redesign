"""Javali (18/12, 5ª rodada): o olho brilhante some de verdade. Cada pixel do olho recebe a mistura do pelo dos dois
lados na mesma linha (sem mancha nem moldura), e a pálpebra fechada é um arco ◡ um pouco mais claro que o pelo."""
import numpy as np
from PIL import Image
f = np.asarray(Image.open('javali-antes-piscar.png').convert('RGBA')).copy()
VINCO = np.array((132, 100, 82))   # castanho quente bem visível no pelo preto (rodada 4)
SOMBRA = np.array((18, 14, 16))
# (linha, x0, x1, y0, y1, arco)
OLHOS = [(0, 30, 35, 17, 20, [(31, 19), (32, 20), (33, 20), (34, 19)]),
         (0, 40, 45, 17, 20, [(44, 19), (43, 20), (42, 20), (41, 19)]),
         (1, 31, 38, 19, 22, [(33, 21), (34, 22), (35, 22), (36, 21)]),
         (2, 42, 49, 19, 22, [(44, 21), (45, 22), (46, 22), (47, 21)])]
def quente(p): return p[0] > p[2] + 20
for k in (6, 7):
    for l in range(3):
        f[96 * l:96 * l + 96, 80 * k:80 * k + 80] = f[96 * l:96 * l + 96, 80 * (k - 2):80 * (k - 2) + 80]
    for (l, x0, x1, y0, y1, arco) in OLHOS:
        c = f[96 * l:96 * l + 96, 80 * k:80 * k + 80]
        for y in range(y0, y1 + 1):
            e = c[y, x0 - 1, :3].astype(float); d = c[y, x1 + 1, :3].astype(float)
            if quente(e): e = d
            if quente(d): d = e
            for x in range(x0, x1 + 1):
                t = (x - x0 + 1) / (x1 - x0 + 2)
                c[y, x, :3] = (e * (1 - t) + d * t).astype(np.uint8)
        for (x, y) in arco:
            c[y, x, :3] = VINCO
        if l > 0:                                # perfil: meio um tom mais quente, mesmo peso da frente
            for (x, y) in arco[1:3]:
                c[y, x, :3] = (150, 114, 92)
        for (x, y) in arco[1:3]:                 # sombra embaixo do meio: lê como pálpebra
            c[y + 1, x, :3] = SOMBRA
Image.fromarray(f, 'RGBA').save('javali.png', optimize=True)
print('ok')
