"""Rodada 4 do crítico (18/12): Padre de perfil ainda era um traço reto sob a sobrancelha. Vira arco ◡ com uma linha de
pele entre a sobrancelha e o olho; some o pixel amarelo que sobrou."""
import numpy as np
from PIL import Image
f = np.asarray(Image.open('erick.png').convert('RGBA')).copy()
LID, PONTA = (58, 34, 28), (110, 66, 50)
for k in (6, 7):
    for l, xs, arco in ((1, range(27, 35), [(28, 17), (29, 18), (30, 18), (31, 18), (32, 17)]),
                        (2, range(46, 54), [(48, 17), (49, 18), (50, 18), (51, 18), (52, 17)])):
        c = f[96 * l:96 * l + 96, 80 * k:80 * k + 80]
        for x in xs:
            for y in (16, 17, 18):
                c[y, x, :3] = c[20, x, :3]
        for i, (x, y) in enumerate(arco):
            c[y, x, :3] = PONTA if i in (0, len(arco) - 1) else LID
Image.fromarray(f, 'RGBA').save('erick.png', optimize=True)
print('ok')
