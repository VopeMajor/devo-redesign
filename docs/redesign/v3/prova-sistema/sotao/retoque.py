"""Retoques à mão sobre o 1x reduzido (o que a redução não acerta sozinha).
- colcha: losango calmo em 2 tons de vinho, mantendo a sombra da dobra.
Uso: python -B retoque.py vf (sobrescreve vf/sotao-1x.png e vf/sotao-3x.png; o reduzido puro fica em sotao-1x-bruto.png)"""
import sys, shutil, os
import numpy as np
from PIL import Image
v = sys.argv[1]
if not os.path.exists(f'{v}/sotao-1x-bruto.png'):
    shutil.copy(f'{v}/sotao-1x.png', f'{v}/sotao-1x-bruto.png')
a = np.asarray(Image.open(f'{v}/sotao-1x-bruto.png').convert('RGB')).astype(int)
H, W = a.shape[:2]
Y, X = np.mgrid[0:H, 0:W]
R, G, B = a[..., 0], a[..., 1], a[..., 2]
vinho = (R > G * 2.5) & (G < 50) & (R > 50) & (R < 150) & (X >= 65) & (X <= 160) & (Y >= 146) & (Y <= 200)
L = a @ [.3, .59, .11]
k = 3; Lp = np.pad(L, k, mode='edge')
suave = sum(Lp[k + dy:k + dy + H, k + dx:k + dx + W] for dy in range(-k, k + 1) for dx in range(-k, k + 1)) / (2 * k + 1) ** 2
dentro = vinho & np.roll(vinho, 1, 0) & np.roll(vinho, -1, 0) & np.roll(vinho, 1, 1) & np.roll(vinho, -1, 1)
linha = ((X + Y) % 8 == 0) | ((X - Y) % 8 == 0)
out = a.copy()
sombra = dentro & (suave < 33)
out[sombra] = (68, 19, 19)
base = dentro & ~sombra
out[base] = (101, 22, 25)
out[base & linha] = (132, 40, 40)
out[sombra & linha] = (82, 29, 21)
o = Image.fromarray(out.astype(np.uint8))
o.save(f'{v}/sotao-1x.png'); o.resize((W * 3, H * 3), Image.NEAREST).save(f'{v}/sotao-3x.png')
print('ok', int(dentro.sum()))
