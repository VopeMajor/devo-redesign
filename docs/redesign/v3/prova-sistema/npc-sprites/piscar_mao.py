"""Acabamento à mão do piscar (crítico 18/12): o Carteiro de frente e de perfil direito ainda tinham o traço reto, e o
Galo de perfil esquerdo quase sumia. Aqui cada olho fechado vira um arco ◡ com um pixel de cílio no canto de fora
e uma sombra de pálpebra em cima, nas colunas 6 e 7."""
import numpy as np
from PIL import Image

def lum(c): return .3 * c[0] + .59 * c[1] + .11 * c[2]

def limpa(cel, xs, ys, ypele, escuro):
    for x in xs:
        pele = cel[ypele, x, :3].copy()
        for y in ys:
            if lum(cel[y, x, :3].astype(int)) < escuro:
                cel[y, x, :3] = pele

def arco(cel, pts, cor, sombra_pts=(), sombra=None):
    for (x, y) in pts: cel[y, x, :3] = cor
    for (x, y) in sombra_pts: cel[y, x, :3] = (cel[y, x, :3] * sombra).astype(np.uint8)

def carteiro(f):
    LID, CIL = (96, 52, 46), (62, 32, 30)
    for k in (6, 7):
        # frente (linha 0): olho esquerdo x33..38 e o direito espelhado (81-x)
        c = f[0:96, 80 * k:80 * k + 80]
        limpa(c, list(range(33, 39)) + list(range(43, 49)), range(38, 42), 42, 170)
        esq = [(33, 39), (34, 40), (35, 40), (36, 40), (37, 40), (38, 39)]
        cil = [(32, 38)]
        som = [(35, 39), (36, 39), (37, 39)]
        for pts, cor in ((esq, LID), (cil, CIL)):
            arco(c, pts, cor); arco(c, [(81 - x, y) for x, y in pts], cor)
        arco(c, [], None, som + [(81 - x, y) for x, y in som], .9)
        for (x, y) in [(35, 40), (36, 40), (81 - 35, 40), (81 - 36, 40)]: c[y, x, :3] = CIL
        # perfil direito (linha 2): olho x42..48, canto de fora à esquerda (lado da orelha)
        c = f[192:288, 80 * k:80 * k + 80]
        limpa(c, range(42, 49), range(38, 41), 41, 170)
        arco(c, [(43, 39), (44, 40), (45, 40), (46, 40), (47, 39)], LID)
        arco(c, [(42, 38), (45, 40)], CIL)
        arco(c, [], None, [(44, 39), (45, 39), (46, 39)], .9)
    return f

def galo(f):
    LID, CIL = (78, 32, 22), (52, 20, 14)
    for k in (6, 7):
        c = f[96:192, 80 * k:80 * k + 80]          # perfil esquerdo: canto de fora à direita (lado da orelha)
        limpa(c, range(33, 40), range(26, 29), 29, 200)
        arco(c, [(34, 26), (35, 27), (36, 27), (37, 27), (38, 26)], LID)
        arco(c, [(39, 25), (36, 27)], CIL)
        arco(c, [], None, [(35, 26), (36, 26), (37, 26)], .88)
    return f

if __name__ == '__main__':
    for nome, fn in (('simon', carteiro), ('galo3', galo)):
        f = np.asarray(Image.open(f'{nome}.png').convert('RGBA')).copy()
        Image.fromarray(fn(f), 'RGBA').save(f'{nome}.png', optimize=True)
    print('ok')
