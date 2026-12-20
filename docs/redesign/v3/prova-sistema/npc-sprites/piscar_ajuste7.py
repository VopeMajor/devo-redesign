"""Supervisor rodada 4 (18/12): no Carteiro de perfil a limpeza do olho apagou a linha de cima da boca aberta (y=41).
Daqui para baixo o quadro de piscar volta a ser idêntico ao de origem (6←4, 7←5)."""
import numpy as np
from PIL import Image
f = np.asarray(Image.open('simon.png').convert('RGBA')).copy()
for l in range(3):
    for k in (6, 7):
        b = 96 * l
        f[b + 41:b + 96, 80 * k:80 * k + 80] = f[b + 41:b + 96, 80 * (k - 2):80 * (k - 2) + 80]
Image.fromarray(f, 'RGBA').save('simon.png', optimize=True)
a = np.asarray(Image.open('simon.png')).astype(int)
print('boca ok:', all((a[96*l+41:96*l+96, 560:640] == a[96*l+41:96*l+96, 400:480]).all() for l in range(3)))
