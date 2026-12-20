# Galo no traço do jogador: cabeça do mesmo tamanho (29 colunas), corpo mais alto e mais largo.
# Retrato oficial: public/images/npc/galo/neutro.webp — cabelo ruivo-escuro espetado para cima e para a direita,
# laterais raspadas castanho-escuras, mecha caindo na testa, pele morena, olhos estreitos cinza-esverdeados,
# pescoço comprido, jaqueta preta de gola alta aberta, camisa vinho aberta no peito, broche de galo dourado.
import jogador as J
from linha1 import render
from PIL import Image

TOPO = 4            # linhas extras acima da cabeça para os espetos
menino = [J.CABECAS['coque'][y] for y in range(22)]   # crânio limpo do jogador (sem topete)

def vazio(w, h):
    return [['.'] * w for _ in range(h)]

def dentro_tri(px, py, a, b, c):
    def s(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
    d1, d2, d3 = s((px, py), a, b), s((px, py), b, c), s((px, py), c, a)
    neg = d1 < 0 or d2 < 0 or d3 < 0
    pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (neg and pos)

# espetos: (base x0, base x1, base y, ponta x, ponta y) em coordenadas da cabeça (y 0 = topo do crânio)
# o domo é o do jogador (mesma cabeça, mesmo sombreado); por cima, só três tufos no alto, deitados para a direita,
# de tamanhos diferentes e juntos no lado direito (fileira igual vira coroa: o dono não gostou)
TUFOS = {   # linha: (x0, x1) de cada tufo
    'crista': {-4: (21, 21), -3: (20, 21), -2: (19, 22), -1: (17, 22), 0: (15, 23), 1: (13, 23), 2: (12, 23)},
    'lado':   {-1: (26, 26), 0: (25, 26), 1: (24, 27), 2: (23, 27), 3: (23, 26), 4: (22, 26)},
}

BAIXO = [                       # linhas 12..21, metade esquerda (coluna 14 é o eixo)
    "..KuuuuHhsSSSSS",  # 12
    "..KuuuuhsSSSSSS",  # 13
    "..KuuuusSSSSSSS",  # 14
    "..KuuuusSSSSSSS",  # 15
    "..KuuusSSSSSSSS",  # 16
    "..KSKsSSSSSSSSS",  # 17 orelha; o raspado acaba acima dela
    "..KSKSSSSSSSSSS",  # 18
    "...KKsSSSSSSSSS",  # 19
    "....KKsSSSSSSSS",  # 20
    "......KKKKsSSSS",  # 21 mandíbula
]

def cabeca():
    H = 22 + TOPO
    g = vazio(29, H)
    for y in range(22):
        for x in range(29):
            if menino[y][x] != '.':
                g[y + TOPO][x] = menino[y][x]
    for nome, linhas in TUFOS.items():
        for y, (a, b) in linhas.items():
            for x in range(a, b + 1):
                cima = linhas.get(y - 1)
                borda_esq = x == a
                borda_dir = x == b
                topo = cima is None or not (cima[0] <= x <= cima[1])
                fio = (x - a) == (b - a) // 2 + 1 and y > min(linhas)   # fio escuro descendo da ponta
                g[y + TOPO][x] = 'L' if (topo or borda_esq) else ('h' if (borda_dir or fio) else 'H')
    for y in range(-TOPO, 22):               # limpa contornos que ficaram por dentro do cabelo
        Y = y + TOPO
        for x in range(29):
            if g[Y][x] == 'K' and y < 12:
                viz = [g[Y + dy][x + dx] if 0 <= Y + dy < H and 0 <= x + dx < 29 else '.'
                       for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
                if '.' not in viz:
                    g[Y][x] = 'H'
    for y, meia in enumerate(BAIXO):
        for x, c in enumerate(J.espelha(meia)):
            if c != '.':
                g[y + 12 + TOPO][x] = c
            elif g[y + 12 + TOPO][x] != '.':
                g[y + 12 + TOPO][x] = '.'
    # laterais raspadas
    for y in range(8, 12):
        for x in range(29):
            if g[y + TOPO][x] in 'HhLW' and (x < 6 - (y < 10) or x > 22 + (y < 10)):
                g[y + TOPO][x] = 'u'
    # mecha caindo na testa até entre os olhos
    for x, y, c in [(13, 12, 'H'), (14, 12, 'h'), (12, 13, 'H'), (13, 13, 'h'), (12, 14, 'h')]:
        g[y + TOPO][x] = c
    for y in range(H):
        for x in range(29):
            if g[y][x] == 'K':
                g[y][x] = '.'
    for y in range(12 + TOPO, H):            # o contorno de baixo vem do desenho à mão
        for x, c in enumerate(J.espelha(BAIXO[y - 12 - TOPO])):
            if c == 'K':
                g[y][x] = 'K'
    contorno(g)
    g[3 + TOPO][21] = 'h'; g[3 + TOPO][22] = 'h'      # sombra embaixo da crista
    # rosto: sobrancelhas retas e baixas, olho estreito de pálpebra pesada, nariz, meio sorriso
    rosto = {
        15: {8: 'h', 9: 'h', 10: 'h', 18: 'h', 19: 'h', 20: 'h'},
        16: {8: 'K', 9: 'K', 10: 'K', 11: 'K', 17: 'K', 18: 'K', 19: 'K', 20: 'K'},
        17: {8: 'O', 9: 'e', 10: 'E', 11: 'E', 17: 'E', 18: 'E', 19: 'e', 20: 'O'},
        18: {8: 'S', 9: 'i', 10: 'e', 11: 's', 17: 's', 18: 'e', 19: 'i', 20: 'S'},
        19: {14: 's'},
        20: {13: 'm', 14: 'm', 15: 's'},
    }
    for y, d in rosto.items():
        for x, c in d.items():
            g[y + TOPO][x] = c
    return [''.join(r) for r in g]

def contorno(g):
    H, W = len(g), len(g[0])
    marca = []
    for y in range(H):
        for x in range(W):
            if g[y][x] == '.':
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < W and 0 <= Y < H and g[Y][X] not in '.K':
                        marca.append((x, y)); break
    for x, y in marca:
        g[y][x] = 'K'

CORPO_MEIA = [
    "...........KsSS",  # 22 pescoço comprido
    "...........KsSS",  # 23
    "........KKCKsSS",  # 24 gola alta da jaqueta
    "......KKCCAKRSS",  # 25 gola da camisa, peito aberto
    "....KKCCCCcAKRs",  # 26
    "...KCCCCCCcAKRR",  # 27 lapela com brilho
    "..KCACCCCCcAKRr",  # 28
    "..KCAKCCCCcAKRR",  # 29 braço separado do tronco
    "..KCAKCCCCcAKRr",  # 30
    "..KCAKCCCCcCKRR",  # 31
    "..KCAKCCCCcCKRr",  # 32
    "..KccKCCCCcCKRR",  # 33 punho
    "..KSSKCCCCcCKRR",  # 34 mão
    "..KSsKCCCCcCKRr",  # 35
    "...KKCCCCCcCKRR",  # 36
    "....KCCCCCcCKRR",  # 37
    ".....KCCCCcCKRR",  # 38 cintura
    ".....KcccccccKK",  # 39 barra da jaqueta
    "......KPPPPpPPK",  # 40 calça
    "......KPPPPpPPK",  # 41
    "......KPPPPpPPK",  # 42
    ".......KPPPpPPK",  # 43
    "......KDDDDDDDK",  # 44 sapato
    "......KKKKKKKKK",  # 45
]

def corpo():
    linhas = [J.espelha(r) for r in CORPO_MEIA]
    linhas = [list(r) for r in linhas]
    # broche de galo no peito (lado direito de quem olha)
    for x, y, c in [(19, 27, 'R'), (18, 28, 'G'), (19, 28, 'G'), (18, 29, 'g'), (19, 29, 'G'), (20, 29, 'g')]:
        linhas[y - 22][x] = c
    return [''.join(r) for r in linhas]

PAL = {
    'K': '#1c1416',
    'H': '#8c2f24', 'h': '#5a1a16', 'L': '#b4493a', 'W': '#d8735a', 'u': '#4a2c26',
    'S': '#d9a374', 's': '#b57e55', 'm': '#9c5f45',
    'O': '#f2efe8', 'E': '#3a4634', 'e': '#8c9a74', 'i': '#a6b08a', 'w': '#ffffff',
    'C': '#2a2728', 'c': '#161414', 'A': '#423e3d',
    'R': '#8a2a22', 'r': '#5e1a16',
    'P': '#34302f', 'p': '#211e1e', 'D': '#2a2024',
    'G': '#e0b04a', 'g': '#a07428',
}

def montar():
    cab = cabeca()
    cor = corpo()
    W, H = 29 + 8, len(cab) + len(cor) + 6
    tela = [['.'] * W for _ in range(H)]
    for y, r in enumerate(cor):
        for x, c in enumerate(r):
            if c != '.':
                tela[3 + TOPO + 22 + y][4 + x] = c
    for y, r in enumerate(cab):
        for x, c in enumerate(r):
            if c != '.':
                tela[3 + y][4 + x] = c
    return [''.join(r) for r in tela]

def tira(saida, figuras, esc=12, fundo=(236, 232, 240), gap=20):
    """alinha os pés na mesma linha (figuras de alturas diferentes)"""
    ims = [render(g, p, esc) for g, p in figuras]
    def base(im):
        bb = im.getbbox(); return bb[3]
    alt = max(base(i) for i in ims)
    tot = Image.new('RGB', (sum(i.width for i in ims) + gap * (len(ims) + 1), alt + 2 * gap), fundo)
    x = gap
    for i in ims:
        tot.paste(i, (x, gap + alt - base(i)), i); x += i.width + gap
    tot.save(saida)

if __name__ == '__main__':
    import sys
    import coruja as C
    tira(sys.argv[1] if len(sys.argv) > 1 else 'galo1.png',
         [(J.montar('curto', 'casaca'), J.paleta()), (montar(), PAL), (C.montar(), C.PAL)])
