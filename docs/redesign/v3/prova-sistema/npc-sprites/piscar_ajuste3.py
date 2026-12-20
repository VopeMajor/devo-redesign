"""3ª rodada (18/12): o arco do Carteiro encostava nas mechas que emolduram o olho e fechava um anel (parecia óculos).
Agora o arco é mais curto (x34..37 e o espelho) e fica um respiro de pele até as mechas. O Padre perde o dourado
que sobrou do brilho do olho aberto."""
import numpy as np
from PIL import Image

LID, CIL = (96, 52, 46), (62, 32, 30)
f = np.asarray(Image.open('simon.png').convert('RGBA')).copy()
for k in (6, 7):
    c = f[0:96, 80 * k:80 * k + 80]
    for xs in (range(33, 39), range(43, 49)):
        for x in xs:
            for y in (38, 39, 40):
                c[y, x, :3] = c[41, x, :3]
    pts = [(34, 39, LID), (35, 40, CIL), (36, 40, CIL), (37, 39, LID), (34, 40, LID), (37, 40, LID)]
    for (x, y, cor) in pts:
        c[y, x, :3] = cor
        c[y, 81 - x, :3] = cor
    for x in (35, 36):
        for xx in (x, 81 - x):
            c[39, xx, :3] = (c[41, xx, :3] * .9).astype(np.uint8)
    # perfil direito: tira o cílio que encostava na mecha (42,38)
    c2 = f[192:288, 80 * k:80 * k + 80]
    c2[38, 42, :3] = c2[41, 42, :3]
Image.fromarray(f, 'RGBA').save('simon.png', optimize=True)

g = np.asarray(Image.open('erick.png').convert('RGBA')).copy()
n = 0
for k in (6, 7):
    for l, xs in ((0, range(30, 52)), (1, range(24, 38)), (2, range(42, 56))):
        c = g[96 * l:96 * l + 96, 80 * k:80 * k + 80]
        for y in range(16, 20):
            for x in xs:
                p = c[y, x, :3].astype(int)
                if p[0] > 150 and p[1] > 130 and p[2] < 120 and p[1] - p[2] > 40:   # dourado/verde-claro do brilho
                    c[y, x, :3] = c[21, x, :3]; n += 1
Image.fromarray(g, 'RGBA').save('erick.png', optimize=True)
print('padre: pixels dourados limpos', n)
