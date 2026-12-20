"""5ª rodada (18/12, supervisor): Galo de frente e perfil direito ainda tinham traço quase reto; Javali ficava uma
"órbita" escura com brilho; Padre tinha resto claro/escuro nos cantos. Tudo vira arco ◡ do mesmo jeito da Melissa."""
import numpy as np
from PIL import Image

def abre(nome): return np.asarray(Image.open(nome + '.png').convert('RGBA')).copy()
def salva(nome, f): Image.fromarray(f, 'RGBA').save(nome + '.png', optimize=True)

# Galo
f = abre('galo3'); LID, CIL = (78, 32, 22), (52, 20, 14)
for k in (6, 7):
    c = f[0:96, 80 * k:80 * k + 80]
    for xs in (range(34, 39), range(43, 48)):
        for x in xs:
            for y in (25, 26):
                c[y, x, :3] = c[28, x, :3]
    for (x, y, cor) in [(34, 25, LID), (35, 26, LID), (36, 26, CIL), (37, 26, LID), (38, 25, LID), (33, 24, CIL)]:
        c[y, x, :3] = cor; c[y, 81 - x, :3] = cor
    c = f[192:288, 80 * k:80 * k + 80]
    for x in range(43, 49):
        for y in (26, 27):
            c[y, x, :3] = c[29, x, :3]
    for (x, y, cor) in [(44, 26, LID), (45, 27, LID), (46, 27, CIL), (47, 27, LID), (48, 26, LID), (43, 25, CIL)]:
        c[y, x, :3] = cor
salva('galo3', f)

# Javali: pele escura lisa + arco ◡ um tom mais claro que o pelo (lê como vinco da pálpebra fechada)
f = np.asarray(Image.open('javali-antes-piscar.png').convert('RGBA')).copy()
for k in (6, 7): f[0:288, 80 * k:80 * k + 80] = f[0:288, 80 * (k - 2):80 * (k - 2) + 80]; PELO, VINCO = (34, 28, 32), (98, 86, 90)
for k in (6, 7):
    c = f[0:96, 80 * k:80 * k + 80]
    for xs in (range(30, 36), range(40, 46)):
        for x in xs:
            for y in (18, 19, 20):
                c[y, x, :3] = c[17, x, :3]          # pelo da mesma coluna, logo acima (sem mancha)
    for (x, y) in [(31, 19), (32, 20), (33, 20), (34, 19)]:
        c[y, x, :3] = VINCO; c[y, 75 - x, :3] = VINCO
    for l, xs, arco in ((1, range(31, 39), [(33, 21), (34, 22), (35, 22), (36, 21)]),
                        (2, range(42, 50), [(44, 21), (45, 22), (46, 22), (47, 21)])):
        c = f[96 * l:96 * l + 96, 80 * k:80 * k + 80]
        for x in xs:
            for y in range(19, 23):
                c[y, x, :3] = c[18, x, :3]
        for (x, y) in arco:
            c[y, x, :3] = VINCO
salva('javali', f)

# Padre: cantos que sobraram
f = abre('erick')
for k in (6, 7):
    c = f[0:96, 80 * k:80 * k + 80]
    for y in (16, 17):
        c[y, 39, :3] = (214, 144, 110)
    c = f[96:192, 80 * k:80 * k + 80]
    for y in (16, 17):
        c[y, 29, :3] = c[19, 29, :3]
salva('erick', f)
print('ok')
