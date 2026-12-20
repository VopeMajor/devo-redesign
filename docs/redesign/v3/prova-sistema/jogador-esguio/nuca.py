"""Nuca do menino de costas (crítico e supervisor, 18/12): a meia-lua escura parecia tigela/capacete, e riscos
retos pareciam arranhões. Em cada quadro da linha de costas, a parte de baixo do cabelo (y 37..44, longe da borda)
fica num tom de sombra, e dela descem pontas de mecha no tom médio (triângulos de 3 px de largura, 3 a 5 de
altura), como as mechas dos NPCs."""
import numpy as np
from PIL import Image
p = 'jogador-m.png'; a = np.array(Image.open(p).convert('RGBA')).astype(int)
for col in range(5):
    c = a[3*96:4*96, col*80:col*80+80]
    L = .3*c[..., 0] + .59*c[..., 1] + .11*c[..., 2]; op = c[..., 3] > 0
    xs = np.where(op[18:46].any(0))[0]; cx = (xs.min() + xs.max()) // 2
    medio = np.median(c[24:32, cx-8:cx+8][..., :3].reshape(-1, 3), 0).astype(int)
    sombra = (medio * .78).astype(int)
    dentro = {}
    for y in range(33, 45):
        lin = np.where(op[y])[0]
        if len(lin): dentro[y] = (lin.min() + 2, lin.max() - 2)
    for y in range(33, 45):
        x0, x1 = dentro[y]
        for x in range(x0, x1 + 1):
            if y >= 37 or L[y, x] < 70: c[y, x, :3] = sombra if y >= 37 else medio
    # pontas de mecha descendo (centro dx, topo, altura)
    for dx, yt, h in [(-11, 37, 3), (-6, 37, 5), (0, 37, 6), (6, 37, 5), (11, 37, 3)]:
        for i in range(h):
            meia = 1 if i < h - 2 else 0
            for x in range(cx + dx - meia, cx + dx + meia + 1):
                y = yt + i
                if y in dentro and dentro[y][0] <= x <= dentro[y][1]: c[y, x, :3] = medio
    a[3*96:4*96, col*80:col*80+80] = c
Image.fromarray(a.astype(np.uint8)).save(p); print('ok')
