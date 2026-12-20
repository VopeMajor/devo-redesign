"""4ª rodada (18/12): Padre de frente ainda formava anel com a sobrancelha. Olho fechado = um só arco ◡ escuro,
logo abaixo de onde ficava a pálpebra pesada, sem nada claro em volta."""
import numpy as np
from PIL import Image
g = np.asarray(Image.open('erick.png').convert('RGBA')).copy()
PELE, LID, PONTA = (214, 144, 110), (58, 34, 28), (110, 66, 50)
for k in (6, 7):
    c = g[0:96, 80 * k:80 * k + 80]
    for (x0, x1) in ((34, 38), (44, 48)):
        for x in range(x0, x1 + 1):
            for y in range(16, 20):
                c[y, x, :3] = PELE
        c[17, x0, :3] = PONTA; c[17, x1, :3] = PONTA
        for x in range(x0 + 1, x1):
            c[18, x, :3] = LID
Image.fromarray(g, 'RGBA').save('erick.png', optimize=True)
print('ok')
