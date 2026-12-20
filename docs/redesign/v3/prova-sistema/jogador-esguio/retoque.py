"""Retoques da rodada 3 do crítico (18/12) no menino (rodar depois de fatiar.py, passo.py e nuca.py):
- menino: íris laranja → castanho avermelhado (o aprovado é castanho); blush de lado só 2 px abaixo do olho."""
import numpy as np
from PIL import Image
CW, CH = 80, 96

m = np.array(Image.open('jogador-m.png').convert('RGBA')).astype(int)
for row in (0, 1, 2):
    for col in range(5):
        c = m[row*CH:(row+1)*CH, col*CW:col*CW+CW]
        R, G, B = c[..., 0], c[..., 1], c[..., 2]; op = c[..., 3] > 0
        z = np.zeros_like(op); z[28:44] = True
        zo = np.zeros_like(op); zo[35:44] = True   # só a faixa dos olhos: o tom médio do cabelo (142,70,50) passava no filtro
        iris = op & zo & (R > 160) & (G > 60) & (G < 150) & (B < 90) & (R - G > 50)
        c[iris, 0] = (R[iris] * .74).astype(int); c[iris, 1] = (G[iris] * .6).astype(int); c[iris, 2] = (B[iris] * .62).astype(int)
        if row:
            rosa = op & z & (R > 215) & (G > 120) & (G < 200) & (B > 110) & (R - G > 35)
            ys, xs = np.where(rosa)
            if len(ys):
                pele = np.median(c[36:44][((c[36:44, :, 0] > 230) & (c[36:44, :, 1] > 200) & op[36:44])][:, :3], 0).astype(int)
                fundo = ys.max(); xs_b = sorted(xs[ys == fundo])
                manter = set((fundo, x) for x in xs_b[:2])
                for y, x in zip(ys, xs):
                    if (y, x) not in manter: c[y, x, :3] = pele
# frente: pixels escuros soltos ao lado do pescoço (pontas de cabelo cortadas pela máscara) e a lingueta laranja
# abaixo do laço, que no aprovado é camisa branca (supervisor, rodada 3)
for col in range(5):
    c = m[0:CH, col*CW:col*CW+CW]; op = c[..., 3] > 0
    for y in range(43, 50):
        for x in range(1, CW - 1):
            if op[y, x] and op[y-1:y+2, x-1:x+2].sum() - 1 <= 2: c[y, x, 3] = 0
    R, G, B = c[..., 0], c[..., 1], c[..., 2]
    for y in range(48, 54):
        for x in range(34, 47):
            if op[y, x] and R[y, x] > 200 and 70 < G[y, x] < 140 and B[y, x] < 100: c[y, x, :3] = (236, 232, 228)
            elif op[y, x] and y >= 51 and R[y, x] > 150 and R[y, x] - B[y, x] > 80: c[y, x, :3] = (190, 182, 180)
m[..., :3][m[..., 3] == 0] = 0
Image.fromarray(m.astype(np.uint8)).save('jogador-m.png')
print('ok')

