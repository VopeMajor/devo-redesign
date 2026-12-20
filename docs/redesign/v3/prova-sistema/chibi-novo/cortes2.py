# Cortes novos do jogador (DEVO v3), desenhados à mão linha a linha. Poucos e com cuidado.
# Cabeça: linhas 0..21, 29 colunas (mesma grade do menino aprovado). Partes extras em coordenadas da cabeça.
import jogador as J
from linha1 import render
from PIL import Image

def linhas(base, novas):
    g = list(base)
    for y, r in novas.items():
        assert len(r) == 29, (y, len(r), r)
        g[y] = r
    return g

BASE = J.CABECAS['coque']   # menino sem topete

# ------------------------------------------------------------------ 1. franja de lado, ondulado até o ombro
LATERAL = linhas(BASE, {
    6:  "....KHHHHhHHHHHHHHHHHHHHK....",
    7:  "....KHHHhhhHHHHHHHHHHHHHK....",
    8:  "...KHHhHhHHhHHHHHHHHHHhHHK...",
    9:  "...KHhHhHHHHhHHHhHHHHHhHHK...",
    10: "...KHhHhHHLHHhHHHHhHHHHhHK...",
    11: "..KHHhhHHHHLHHhHHHHhHHHHhHK..",
    12: "..KHhHHhSShHLHHhHHHHhHHHhHK..",
    13: "..KHhHHhSSSShHHHhHHHHhHHhHK..",
    14: "..KHhHHhSSSSSShHHHhHHHhHhHK..",
    15: "..KHhHHhSSSSSSSShhHHhhHHhHK..",
    16: "..KhHhHHKKKKSSSSSKKKKhhHhHK..",
    17: "..KHhHHHSEwESSSSSEwESHHHhHK..",
    18: "..KHhHHHSeeeSSSSSeeeSHHHhHK..",
    19: "..KHhHHHBiiiSSSSSiiiBHHHhHK..",
    20: "..KHhHhHSSSSSSSSSSSSSHhHhHK..",
    21: "...KhHhHKKSSSSSSSSSKKHhHhK...",
})
LATERAL_TRAS = J.meia_camada({
    22: "..KHhHhhhhh",
    23: "..KHhHHhhhh",
    24: ".KHhHHhK...",
    25: ".KhHhKK....",
    26: "..KKK......",
})

# ------------------------------------------------------------------ 2. rabo de cavalo alto (cai atrás, do lado direito)
def mancha(spans, onda=None):
    """spans {y: (x0, x1)} -> itens com contorno, luz à esquerda, sombra à direita e uma mecha no meio"""
    cel = {}
    for y, (a, b) in spans.items():
        for x in range(a, b + 1):
            cel[(x, y)] = 'H'
    out = dict(cel)
    for (x, y) in cel:
        borda_e = (x - 1, y) not in cel
        borda_d = (x + 1, y) not in cel
        if borda_e:
            out[(x, y)] = 'L'
        elif borda_d or (x + 2, y) not in cel:
            out[(x, y)] = 'h'
    for y, (a, b) in spans.items():           # mecha escura no meio, levemente ondulada
        m = (a + b) // 2 + (1 if (y // 3) % 2 else 0)
        if b - a >= 4 and (m, y) in out:
            out[(m, y)] = 'h'
    for (x, y) in list(cel):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in cel:
                out.setdefault((x + dx, y + dy), 'K')
    return [(x, y, c) for (x, y), c in out.items()]

RABO_TRAS = mancha({
    -3: (24, 26), -2: (22, 28), -1: (21, 29), 0: (21, 30), 1: (22, 30), 2: (24, 30), 3: (25, 31), 4: (25, 31),
    5: (26, 31), 6: (26, 31), 7: (26, 32), 8: (26, 32), 9: (26, 32), 10: (26, 32), 11: (25, 31), 12: (25, 31),
    13: (25, 31), 14: (25, 31), 15: (25, 31), 16: (25, 31), 17: (26, 31), 18: (26, 31), 19: (26, 31), 20: (26, 30),
    21: (26, 30), 22: (26, 30), 23: (26, 29), 24: (27, 29), 25: (27, 28), 26: (28, 28),
})
RABO_FRENTE = J.FRENTE['curto'] + [(19, 0, 'KK'), (18, 1, 'KRrK'), (19, 2, 'Kq')]

# ------------------------------------------------------------------ 3. trança de lado (sobre o ombro direito de quem olha)
TRANCA = [
    (21, 19, "KHHhK"),
    (21, 20, "KLHhK"),
    (21, 21, "KHhhK"),
    (21, 22, "KKHLK"),
    (21, 23, "KhhHK"),
    (21, 24, "KLHhK"),
    (21, 25, "KHhhK"),
    (21, 26, "KKHLK"),
    (21, 27, "KhhHK"),
    (21, 28, "KLHhK"),
    (21, 29, "KHhhK"),
    (21, 30, "KRRrK"),
    (21, 31, "KrRqK"),
    (21, 32, "KHhHK"),
    (21, 33, ".KhK."),
    (22, 34, "K"),
]

# ------------------------------------------------------------------ montagem de prova
def registrar():
    J.CABECAS['lateral'] = LATERAL
    J.TRAS['lateral'] = LATERAL_TRAS
    J.FRENTE['lateral'] = []
    J.CABECAS['rabo'] = J.CABECAS['coque']
    J.TRAS['rabo'] = RABO_TRAS
    J.FRENTE['rabo'] = RABO_FRENTE
    J.CABECAS['tranca'] = LATERAL
    J.TRAS['tranca'] = []
    J.FRENTE['tranca'] = TRANCA

registrar()

def prova(saida, cortes, esc=10):
    figs = []
    for corte in cortes:
        for roupa, cab, pele, olho, olhos, boca in [('casaca', 'castanho', 'clara', 'castanho', 'doce', 'nenhuma'),
                                                    ('vestido', 'preto', 'oliva', 'vinho', 'brilho', 'ponto'),
                                                    ('casaca', 'platinado', 'morena', 'verde', 'afiado', 'canto')]:
            figs.append((J.montar(corte, roupa, olhos, boca), J.paleta(cab, pele, olho)))
    J.tira(saida, figs, esc=esc)

if __name__ == '__main__':
    import sys
    prova(sys.argv[1] if len(sys.argv) > 1 else 'c2.png', sys.argv[2:] or ['lateral'])
