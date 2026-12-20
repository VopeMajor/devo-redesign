"""Prévia da cena: sótão 1x + luar (camada da cena, não pintado na arte) + jogadores com sombra nos pés.
Uso: python -B previa.py vf → vf/previa-3x.png e vf/com-jogador-3x.png"""
import sys
import numpy as np
from PIL import Image
sys.path.insert(0, '../jogador-esguio')
from compor import monta
v = sys.argv[1]
bg = np.asarray(Image.open(f'{v}/sotao-1x.png').convert('RGB')).astype(float)
H, W = bg.shape[:2]
# luar: trapézio que abre para baixo, começando um pouco longe da parede, mais forte perto da janela
luz = np.zeros((H, W))
Y0, Y1 = 160, 185   # termina 6 px antes do tapete
for y in range(Y0, Y1 + 1):
    t = (y - Y0) / (Y1 - Y0)
    x0, x1 = 230 - 12 * t, 282 + 12 * t
    for x in range(int(np.ceil(x0)), int(x1) + 1):
        # cantos de baixo arredondados (raio 6), ecoando a janela redonda
        r = 6
        for cx in (x0 + r, x1 - r):
            if y > Y1 - r and ((x < x0 + r and cx == x0 + r) or (x > x1 - r and cx == x1 - r)):
                if (x - cx) ** 2 + (y - (Y1 - r)) ** 2 > r * r: break
        else:
            borda = min(x - x0, x1 - x) < 1.5 or y in (Y0, Y1)
            if borda and (x + y) % 2: continue
            cruz = x == 256 or y == 172
            luz[y, x] = (0.16 - 0.08 * t) * (0.45 if cruz else 1)
alvo = np.array([140, 160, 215.0])
out = bg * (1 - luz[..., None]) + alvo * luz[..., None]
Image.fromarray(out.astype(np.uint8)).resize((W * 3, H * 3), Image.NEAREST).save(f'{v}/previa-3x.png')
img = out.copy()
for (r, ro, x, y) in ((3, 'casual', 306, 110), (0, 'social', 215, 200), (3, 'uniforme', 418, 190)):
    s = monta(r, 4, 'curto', roupa=ro).astype(float)
    # sombra oval 18×4 sob os pés (pés no fundo da célula)
    pe = np.where(s[..., 3].any(1))[0].max() + y
    cx = x + 40
    for yy in range(pe - 2, pe + 3):
        for xx in range(cx - 12, cx + 12):
            if ((xx - cx) / 12) ** 2 + ((yy - pe + 0.5) / 2.6) ** 2 <= 1:
                fundo = img[yy, xx]
                img[yy, xx] *= 0.45 if fundo[0] > fundo[1] * 2 else 0.5   # no tapete vinho a sombra precisa ser mais forte
    reg = img[y:y + 96, x:x + 80]; m = s[..., 3] > 0
    reg[m] = s[..., :3][m] * np.array([1.0, 0.93, 0.82]) * 0.92 + np.array([255, 190, 120]) * 0.08   # multiplica quente + luz das velas
Image.fromarray(img.astype(np.uint8)).resize((W * 3, H * 3), Image.NEAREST).save(f'{v}/com-jogador-3x.png')
print('ok')
