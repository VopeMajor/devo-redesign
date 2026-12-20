"""2ª rodada do crítico do piscar (18/12): tira o contorno de cima que sobrou no Carteiro (parecia óculos)."""
import numpy as np
from PIL import Image
f = np.asarray(Image.open('simon.png').convert('RGBA')).copy()
def lum(c): return .3 * c[0] + .59 * c[1] + .11 * c[2]
mexidos = 0
for k in (6, 7):
    for l, xs, ys in ((0, list(range(32, 39)) + list(range(43, 50)), range(35, 39)), (2, range(41, 50), range(35, 39))):
        c = f[96 * l:96 * l + 96, 80 * k:80 * k + 80]
        for x in xs:
            pele = c[42 if l == 0 else 41, x, :3].astype(int)
            for y in ys:
                p = c[y, x, :3].astype(int)
                quente = p[0] - p[2] > 18          # cabelo é cinza (frio); o vinco colado é rosado/castanho
                if quente and lum(p) < lum(pele) - 18 and not ((x, y) in ((32, 38), (49, 38), (42, 38))):
                    c[y, x, :3] = pele; mexidos += 1
Image.fromarray(f, 'RGBA').save('simon.png', optimize=True)
print('pixels limpos', mexidos)
