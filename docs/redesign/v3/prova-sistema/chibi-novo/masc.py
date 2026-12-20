# Cortes masculinos do jogador (pedido do dono em 17/12: "mais masculinos de preferência").
import jogador as J
import cortes2 as C2
from linha1 import menino

BASE = J.CABECAS['coque']
CABELO_CH = set('HhLW')

def copia(g):
    return [list(r) for r in g]

def junta(g):
    return [''.join(r) for r in g]

def sombrear_massa(cel, linhas_escuras=(), brilho=()):
    """cel: set de (x,y) da massa; devolve dict com H/L/h e contorno K"""
    out = {}
    for (x, y) in cel:
        c = 'H'
        if (x - 1, y) not in cel or (x, y - 1) not in cel:
            c = 'L' if (x, y - 1) not in cel and (x - 1, y) in cel else c
        if (x + 1, y) not in cel or (x, y + 1) not in cel:
            c = 'h'
        out[(x, y)] = c
    for p in linhas_escuras:
        if p in cel:
            out[p] = 'h'
    for p in brilho:
        if p in cel:
            out[p] = 'W' if brilho[p] == 'W' else 'L'
    for (x, y) in list(cel):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in cel:
                out.setdefault((x + dx, y + dy), 'K')
    return out

def linha(p0, p1):
    (x0, y0), (x1, y1) = p0, p1
    n = max(abs(x1 - x0), abs(y1 - y0))
    return [(round(x0 + (x1 - x0) * t / n), round(y0 + (y1 - y0) * t / n)) for t in range(n + 1)]

# ------------------------------------------------------------------ M1. topete, laterais raspadas
def contornar(g, ymax=16):
    """refaz o contorno do cabelo nas linhas 0..ymax-1"""
    H_ = {(x, y) for y in range(len(g)) for x in range(29) if g[y][x] in 'HhLWu'}
    for y in range(ymax):
        for x in range(29):
            if g[y][x] == 'K':
                g[y][x] = '.'
    for (x, y) in H_:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            X, Y = x + dx, y + dy
            if 0 <= X < 29 and 0 <= Y < ymax and g[Y][X] == '.':
                g[Y][X] = 'K'
    return g

def topete():
    g = copia(BASE)
    cx, cy, rx, ry = 14, 12.5, 10.6, 11.6        # crânio: a lateral raspada encosta na cabeça
    for y in range(22):
        for x in range(29):
            if g[y][x] in CABELO_CH:
                dentro = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
                g[y][x] = 'u' if dentro else '.'
    for y in range(10, 16):
        for x in range(7, 22):
            if g[y][x] == 'u':
                g[y][x] = 'S'
    g = contornar(g)
    spans = {-3: (13, 17), -2: (11, 19), -1: (9, 20), 0: (8, 21), 1: (7, 21), 2: (7, 22), 3: (7, 22), 4: (7, 22),
             5: (7, 22), 6: (8, 21), 7: (8, 21), 8: (8, 20), 9: (9, 20), 10: (10, 19)}
    cel = {(x, y) for y, (a, b) in spans.items() for x in range(a, b + 1)}
    escuras = linha((10, 9), (15, 2)) + linha((14, 10), (20, 4)) + linha((11, 4), (14, 0))
    brilho = {(10, -1): 'L', (11, -1): 'L', (11, -2): 'L', (12, -2): 'W', (13, -2): 'W', (10, 0): 'L', (9, 1): 'L',
              (12, -1): 'L', (8, 2): 'L', (16, -2): 'L', (17, -1): 'L'}
    massa = sombrear_massa(cel, escuras, brilho)
    massa.update({(12, 11): 'h', (12, 12): 'h', (11, 13): 'h'})   # mecha solta na testa, sem contorno
    return junta(g), [(x, y, c) for (x, y), c in massa.items()]

# ------------------------------------------------------------------ M2. bagunçado (tufos irregulares)
def baguncado():
    g = copia(menino[:22])
    tufos = [((7, 5), (11, 2), (5, 1)), ((13, 2), (17, 2), (18, 0)), ((21, 4), (24, 8), (27, 4)),
             ((24, 12), (25, 16), (28, 15))]
    novos = set()
    for pts in tufos:
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        for y in range(max(0, min(ys)), max(ys) + 1):
            for x in range(max(0, min(xs)), min(28, max(xs)) + 1):
                def lado(a, b): return (b[0]-a[0])*(y+.5-a[1]) - (b[1]-a[1])*(x+.5-a[0])
                d = [lado(pts[i], pts[(i+1) % 3]) for i in range(3)]
                if (all(v >= 0 for v in d) or all(v <= 0 for v in d)) and g[y][x] in '.K':
                    novos.add((x, y))
    for (x, y) in novos:
        g[y][x] = 'H'
    for (x, y) in novos:                      # luz à esquerda, sombra à direita do tufo
        if (x - 1, y) not in novos and g[y][x - 1] in '.K': g[y][x] = 'L'
        elif x + 1 < 29 and (x + 1, y) not in novos and g[y][x + 1] in '.K': g[y][x] = 'h'
    g = contornar(g)
    g = junta(g)
    fundo = {8: 15, 9: 15, 10: 14, 11: 13, 12: 14, 13: 13, 14: 12, 15: 13, 16: 14, 17: 15, 18: 14, 19: 13, 20: 15}
    for y in range(12, 16):
        row = list(g[y])
        for x, f in fundo.items():
            if y > f:
                row[x] = 'S'
            elif y == f or y + 1 > fundo.get(x - 1, 99) or y + 1 > fundo.get(x + 1, 99):
                row[x] = 'h'
            else:
                row[x] = 'H'
        g[y] = ''.join(row)
    g[16] = g[16][:14] + 'S' + g[16][15:]
    return g, []

# ------------------------------------------------------------------ M3. franja longa cobrindo o olho direito (de quem olha)
FRANJA_LONGA = C2.linhas(BASE, {
    6:  "....KHHHHhHHHHHHHHHHHHHHK....",
    7:  "....KHHHhhhHHHHHHHHHHHHHK....",
    8:  "...KHHhHhHLLHHHHHHHHHHhHHK...",
    9:  "...KHhHhHHHLLHhHHHHHHHhHHK...",
    10: "...KHhHhHHHHLLHhHHHHHHHhHK...",
    11: "..KHHhhHHHhHHLLHhHHHHHHHhHK..",
    12: "..KHhHHhSShHHHLHHhHHHHHHhHK..",
    13: "..KHhHHhSSShHHHHHHhHHHHHhHK..",
    14: "..KHhHHhSSSShHHHHHHhHHHHhHK..",
    15: "..KHhHHhSSSSShHHHHHHhHHHhHK..",
    16: "..KhHhHHKKKKSShHHHHHHhHHhHK..",
    17: "..KHhHHHSEwESSShHHHHHHhHhHK..",
    18: "..KHhHHHSeeeSSSShHHHHHHhhHK..",
    19: "..KHhHHHBiiiSSSSShHHHHHHhHK..",
    20: "..KHhHhHSSSSSSSSSShHHHHHhHK..",
    21: "...KhHhHKKSSSSSSSSSKhhHHhK...",
})
FRANJA_LONGA_FRENTE = [(20, 22, "KhHhK"), (21, 23, "KhK"), (22, 24, "K")]

# ------------------------------------------------------------------ M1b. raspado dos lados, franja do original em cima
def raspado():
    g = copia(menino[:22])
    cx, cy, rx, ry = 14, 12.5, 10.6, 11.6
    corte = {11: 3, 12: 4, 13: 5, 14: 6, 15: 7, 16: 8, 17: 8, 18: 8, 19: 8, 20: 8, 21: 8}   # até onde vai o raspado
    for y, lim in corte.items():
        for x in range(29):
            if (x < lim or x > 28 - lim) and g[y][x] in CABELO_CH:
                dentro = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
                g[y][x] = 'u' if dentro else '.'
    for y in range(10, 22):                    # risca escura onde o cabelo de cima encontra o raspado
        for x in range(29):
            if g[y][x] in 'HL' and ((x - 1 >= 0 and g[y][x-1] == 'u') or (x + 1 < 29 and g[y][x+1] == 'u') or (y + 1 < 22 and g[y+1][x] == 'u')):
                g[y][x] = 'h'
    g = contornar(g, ymax=22)
    for y in range(16, 22):                    # devolve orelhas e queixo do original
        for x in range(29):
            if menino[y][x] in 'S' and g[y][x] in '.K':
                g[y][x] = 'S'
    return junta(g), []

# ------------------------------------------------------------------ M4. cacheado (cachos redondos com volume)
def cacheado():
    g = copia(BASE)
    for y in range(16):                        # tira o cabelo liso de cima; o rosto fica
        for x in range(29):
            if g[y][x] in CABELO_CH or g[y][x] == 'K':
                g[y][x] = '.'
    for y in range(16, 22):
        for x in range(29):
            if g[y][x] in CABELO_CH:
                g[y][x] = '.'
    for y in range(12, 16):                    # testa
        for x in range(8, 21):
            g[y][x] = 'S'
    import random
    rnd = random.Random(7)
    centros = []
    for cy in range(1, 19, 3):
        for cx in range(1, 29, 3):
            x = cx + (1.5 if (cy // 3) % 2 else 0) + rnd.uniform(-.4, .4)
            y = cy + rnd.uniform(-.4, .4)
            e = ((x - 14) / 12.2) ** 2 + ((y - 9.5) / 9.8) ** 2
            testa = 8 <= x <= 20 and y > 12.2
            if e <= 1.08 and not testa and not (y > 15.5 and 7 <= x <= 21) and y < 19:
                centros.append((x, y, 2.0))
    dono = {}
    for (cx, cy, r) in centros:
        for y in range(int(cy - r) - 1, int(cy + r) + 2):
            for x in range(int(cx - r) - 1, int(cx + r) + 2):
                d = ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2) ** .5
                if d <= r and 0 <= x < 29 and 0 <= y < 22:
                    if (x, y) not in dono or d < dono[(x, y)][0]:
                        dono[(x, y)] = (d, cx, cy, r)
    for (x, y), (d, cx, cy, r) in dono.items():
        dx, dy = x + .5 - cx, y + .5 - cy
        if y >= 16 and 8 <= x <= 20:
            continue
        c = 'H'
        if d > r - 1.0 and dx + dy > 0.3:
            c = 'h'                               # meia-lua de sombra embaixo/direita de cada cacho
        elif d < 1.0 and dx <= 0 and dy <= 0:
            c = 'L'                               # brilho no alto de cada cacho
        g[y][x] = c
    g = contornar(g, ymax=22)
    for y in range(16, 22):
        for x in range(29):
            if menino[y][x] == 'S' and g[y][x] in '.K' and 8 <= x <= 20:
                g[y][x] = 'S'
    g[16][14] = 'S'
    return junta(g)

# ------------------------------------------------------------------ M5. repartido ao meio (cortina)
REPARTIDO = C2.linhas(BASE, {
    6:  "....KHHHHHHHHHhHHHHHHHHHK....",
    7:  "....KHHHHHHHHhKhHHHHHHHHK....",
    8:  "...KHHHhHHHHhHKHhHHHHhHHHK...",
    9:  "...KHHhHHHHhHhShHhHHHHhHHK...",
    10: "...KHhHHHHhHHhSShHHhHHHHhHK..."[:29],
    11: "..KHHhHHHhHHhSSShHHhHHHHhHK..",
    12: "..KHhHHHhHHhSSSSShHHhHHHhHK..",
    13: "..KHhHHhHHhSSSSSSShHHhHHhHK..",
    14: "..KHhHhHHhSSSSSSSSShHHhHhHK..",
    15: "..KHhHhHhSSSSSSSSSSShHhHhHK..",
    16: "..KhHhHhKKKKSSSSSKKKKhHhHhK..",
    17: "..KHhHhHSEwESSSSSEwESHhHhHK..",
    18: "..KHhHhHSeeeSSSSSeeeSHhHhHK..",
    19: "..KHhHhHBiiiSSSSSiiiBHhHhHK..",
    20: "..KhHhHHSSSSSSSSSSSSSHHhHhK..",
    21: "...KhHhHKKSSSSSSSSSKKHhHhK...",
})
REPARTIDO_FRENTE = [(4, 22, "KhHhK"), (5, 23, "KhK"), (20, 22, "KhHhK"), (21, 23, "KhK")]

# ------------------------------------------------------------------ M6. longo preso (penteado para trás, rabo sobre o ombro)
LONGO_PRESO = C2.linhas(BASE, {
    8:  "...KHHhHHLLLHHHHHHLLLHHhHHK..."[:29],
    9:  "...KHhHHhHHHhHHHHhHHHhHHhHK..."[:29],
    10: "...KHhHhHHhHHHhHhHHHhHHhHhK..."[:29],
    11: "..KHHhHhHhHHhHHHhHHhHHhHhHHK."[:29],
    12: "..KHhHhHhHHhHHhHHhHHhHHhHhHK."[:29],
    13: "..KHhHhHhHhHHhHHhHHhHhHHhHK..",
    14: "..KHhHhHhSSSShSSSShHhHhHhHK..",
    15: "..KHhHhHSSSSSSSSSSSShHhHhHK..",
    16: "..KhHhHHKKKKSSSSSKKKKHHhHhK..",
})
LONGO_PRESO_FRENTE = [
    (4, 22, "KhHK"), (4, 23, "KhHK"), (5, 24, "KhK"), (21, 22, "KHhK"), (21, 23, "KHhK"), (21, 24, "KhK"),
    # rabo sobre o ombro esquerdo (de quem olha)
    (5, 21, "KRrK"), (5, 22, "KHhK"), (5, 23, "KLHhK"), (5, 24, "KHHhK"), (5, 25, "KLHhK"), (5, 26, "KHHhK"),
    (5, 27, "KLHhK"), (5, 28, "KHHhK"), (5, 29, "KHhK"), (5, 30, "KhK"), (6, 31, "K"),
]

def registrar():
    cab, fr = topete()
    J.CABECAS['topete'] = cab; J.TRAS['topete'] = []; J.FRENTE['topete'] = fr
    cab, _ = raspado()
    J.CABECAS['raspado'] = cab; J.TRAS['raspado'] = []; J.FRENTE['raspado'] = []
    cab, fr = baguncado()
    J.CABECAS['baguncado'] = cab; J.TRAS['baguncado'] = []; J.FRENTE['baguncado'] = J.FRENTE['curto']
    cobre = [(x, y, FRANJA_LONGA[y][x]) for y in range(15, 22) for x in range(13, 24) if FRANJA_LONGA[y][x] in 'HhLWK']
    J.CABECAS['cacheado'] = cacheado(); J.TRAS['cacheado'] = []; J.FRENTE['cacheado'] = []
    J.CABECAS['repartido'] = REPARTIDO; J.TRAS['repartido'] = []; J.FRENTE['repartido'] = REPARTIDO_FRENTE
    J.CABECAS['longo preso'] = LONGO_PRESO; J.TRAS['longo preso'] = []; J.FRENTE['longo preso'] = LONGO_PRESO_FRENTE
    J.CABECAS['franja'] = FRANJA_LONGA; J.TRAS['franja'] = []; J.FRENTE['franja'] = cobre + FRANJA_LONGA_FRENTE

registrar()

if __name__ == '__main__':
    import sys
    C2.prova(sys.argv[1] if len(sys.argv) > 1 else 'm1.png', sys.argv[2:] or ['topete', 'baguncado', 'franja'])
