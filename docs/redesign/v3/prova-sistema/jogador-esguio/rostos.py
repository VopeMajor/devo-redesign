"""Rostos da prova: 'menino' (o aprovado) e 'menina' (os olhos da menina aprovada levados para a cabeça padrão).
Caixas de olhos medidas no rosto.py; (dx, dy) leva a caixa da menina para a do menino."""
import numpy as np
from PIL import Image
from pathlib import Path
AQUI = Path(__file__).resolve().parent
JF = np.array(Image.open(AQUI / 'jogador-f.png').convert('RGBA')).astype(int)
from camadas_util import flood, tapa
SEM_F = {0: (40, 39), 1: (29, 38), 2: (49, 38)}
OLHO_F = {0: [(32, 37, 33, 38), (43, 49, 33, 38)], 1: [(29, 34, 33, 38)], 2: [(45, 50, 33, 38)]}
def rosto_f(r):
    g = JF[r * 96:(r + 1) * 96, 320:400]
    pele = (g[..., 3] > 0) & (g[..., 0] > 215) & (g[..., 1] > 150) & (g[..., 2] > 140)
    m = flood(pele, [SEM_F[r]])
    for x0, x1, y0, y1 in OLHO_F[r]: m[y0:y1 + 1, x0:x1 + 1] = True
    return tapa(m) & (g[..., 3] > 0)
# por direção: [(caixa da menina x0,x1,y0,y1), (dx, dy)], e caixas do menino a limpar
TRANSP = {0: [((30, 37, 32, 40), (1, 2)), ((43, 50, 32, 40), (1, 2))],   # olho, cílio grosso e blush
          1: [((29, 34, 33, 38), (2, 1))],
          2: [((45, 50, 33, 38), (-1, 1))]}
LIMPA = {0: [(33, 38, 35, 41), (44, 49, 35, 41)], 1: [(31, 36, 33, 38)], 2: [(44, 49, 33, 38)]}

def eh_pele(p):
    # pele lisa (o rosado do blush NÃO conta como pele: vai junto com o olho)
    return (p[..., 0] > 235) & (p[..., 1] > 200) & (p[..., 2] > 185)

def aplica(cel, r, rosto, nome, dx0=0, dy0=0):
    if nome == 'menino' or r == 3: return cel
    out = cel.copy().astype(int)
    pele = np.median(out[rosto & eh_pele(out)][:, :3], 0)
    for x0, x1, y0, y1 in LIMPA[r]:
        z = np.zeros(rosto.shape, bool); z[y0 + dy0:y1 + 1 + dy0, x0 + dx0:x1 + 1 + dx0] = True; z &= rosto
        out[z, :3] = pele
    g = JF[r * 96:(r + 1) * 96, 320:400]; gf = rosto_f(r)
    nucleo = np.zeros(rosto.shape, bool)   # o olho dela (com o cílio grosso) entra mesmo onde o menino tinha franja
    for (bx0, bx1, by0, by1), (dx, dy) in zip(OLHO_F[r], [t[1] for t in TRANSP[r]]):
        nucleo[by0 + dy + dy0:by1 + 1 + dy + dy0, bx0 + dx + dx0:bx1 + 1 + dx + dx0] = True
    for (x0, x1, y0, y1), (dx, dy) in TRANSP[r]:
        dx += dx0; dy += dy0
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                p = g[y, x]
                if p[3] and gf[y, x] and not eh_pele(p[None])[0] and (rosto[y + dy, x + dx] or nucleo[y + dy, x + dx]):
                    out[y + dy, x + dx, :3] = p[:3]
    return out.astype(np.uint8)
