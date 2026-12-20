"""Piscar da família inteira (18/12): olho fechado como arco ◡, com cílio no canto de fora e sombra de pálpebra,
no lugar do traço reto. Caixa = olho ABERTO medido em grade (x0, x1, y_cílio_de_cima, y_baixo)."""
import numpy as np
from PIL import Image

# (linha, x0, x1, ytopo, ybaixo, lado de fora 'e'/'d') — medido pelos pixels (dump em texto), não pela grade
OLHOS = {
    'coruja': [(0, 34, 38, 34, 37, 'e'), (0, 44, 48, 34, 37, 'd'), (1, 32, 35, 31, 34, 'd'), (2, 46, 50, 31, 34, 'e')],
    'erick':  [(0, 34, 38, 16, 17, 'e'), (0, 44, 48, 16, 17, 'd'), (1, 28, 33, 16, 17, 'd'), (2, 47, 52, 16, 17, 'e')],
    'javali': [(0, 30, 35, 18, 20, 'e'), (0, 40, 45, 18, 20, 'd'), (1, 32, 36, 21, 22, 'd'), (2, 44, 48, 21, 22, 'e')],
}
PELO = {'javali': (58, 50, 54)}
ESCURO = {'coruja': .32, 'erick': .36}

def olho(c, x0, x1, yt, yb, fora, nome, k):
    pelo = PELO.get(nome)
    for x in range(x0, x1 + 1):
        fundo = c[yt - 1, x, :3].copy() if pelo else c[yb + 1, x, :3].copy()
        for y in range(yt, yb + 1):
            c[y, x, :3] = fundo
    base = np.array(pelo if pelo else c[yb + 1, (x0 + x1) // 2, :3], float)
    if pelo:
        lid, cil, luz = (20, 16, 18), (12, 10, 12), (112, 98, 100)
    else:
        lid, cil, luz = (base * ESCURO.get(nome, .42)).astype(int), (base * .28).astype(int), None
    meio = range(x0 + 1, x1)
    centro = [(x0 + x1) // 2, (x0 + x1 + 1) // 2]
    for x in meio:
        c[yt + 2, x, :3] = lid
        if nome == 'erick':
            continue                       # Padre: pálpebra pesada, sem sombra em cima (fazia anel com a sobrancelha)
        if luz is None:
            c[yt + 1, x, :3] = (base * .88).astype(int)
        elif x in centro:
            c[yt + 1, x, :3] = (86, 74, 78)
    c[yt + 1, x0, :3] = lid
    c[yt + 1, x1, :3] = lid
    tx = x0 - 1 if fora == 'e' else x1 + 1
    if nome == 'erick':                    # Padre: sem pontas levantadas, arco grosso e baixo (olho de pálpebra pesada)
        c[yt + 1, x0, :3] = c[yt + 1, x0 - 1, :3] if False else c[yt + 3, x0, :3]
        c[yt + 1, x1, :3] = c[yt + 3, x1, :3]
        for x in range(x0, x1 + 1):
            c[yt + 2, x, :3] = lid if x0 < x < x1 else (base * .55).astype(int)
        for x in range(x0 + 1, x1):
            c[yt + 3, x, :3] = (base * .78).astype(int) if x in (x0 + 1, x1 - 1) else (base * .62).astype(int)
        return
    c[yt, tx, :3] = cil
    if nome == 'coruja':
        c[yt + 1, tx, :3] = cil

def aplica(nome):
    f = np.asarray(Image.open(f'{nome}-antes-piscar.png').convert('RGBA')).copy()
    for k in (6, 7):
        for l in range(3):                                              # primeiro volta tudo ao quadro de olho aberto
            f[96 * l:96 * l + 96, 80 * k:80 * k + 80] = f[96 * l:96 * l + 96, 80 * (k - 2):80 * (k - 2) + 80]
        for (l, x0, x1, yt, yb, fora) in OLHOS[nome]:
            c = f[96 * l:96 * l + 96, 80 * k:80 * k + 80]
            olho(c, x0, x1, yt, yb, fora, nome, k)
            if nome == 'javali':
                for y in range(yt - 3, yb + 3):
                    for x in range(x0 - 2, x1 + 3):
                        p = c[y, x, :3].astype(int)
                        if p[0] > p[2] + 30 and p[0] > 70:
                            c[y, x, :3] = c[yt - 1, x, :3] if c[yt - 1, x, 0] <= c[yt - 1, x, 2] + 30 else PELO['javali']
    Image.fromarray(f, 'RGBA').save(f'{nome}.png', optimize=True)

if __name__ == '__main__':
    for n in OLHOS: aplica(n)
    print('ok')
