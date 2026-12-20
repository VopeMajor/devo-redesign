# APROVADA PELO DONO em 17/12/2026 ("deixe assim mesmo"): esta é a v1. Não aplicar as correções do crítico;
# a versão corrigida pelo crítico (nota 9,5, não escolhida) ficou em coruja_v5.py só como registro.
# Coruja (Guardiã das Cartas) no traço do jogador, mesmo tamanho. Feita parte por parte a partir do retrato oficial
# (public/images/npc/coruja/neutro.webp): risca ao meio com testa à mostra, tranças contornando a cabeça,
# mecha branca à esquerda (de quem olha), mecha solta comprida à direita, olhos âmbar amendoados, brincos de lua.
import jogador as J
from linha1 import render

def copia(g):
    return [list(r) for r in g]

def junta(g):
    return [''.join(r) for r in g]

def cabeca():
    g = copia(J.CABECAS['coque'])          # crânio do jogador, sem topete
    for y in range(22):
        for x in range(29):
            if g[y][x] in 'HhLW':
                g[y][x] = 'H'
    # brilho em arco dos dois lados da risca
    for x, y in [(8, 5), (9, 4), (10, 4), (16, 4), (17, 4), (18, 5), (19, 5), (7, 6), (20, 6)]:
        g[y][x] = 'L'
    for x, y in [(9, 5), (17, 5), (18, 4)]:
        g[y][x] = 'W'
    # testa aberta pela risca (um pouco à esquerda do centro)
    testa = {10: (12, 13), 11: (11, 15), 12: (10, 17), 13: (9, 18), 14: (9, 19), 15: (8, 20)}
    for y, (a, b) in testa.items():
        for x in range(a, b + 1):
            g[y][x] = 'S'
    for y in range(5, 10):
        g[y][12] = 'h'                       # risca
    # fios saindo da risca
    for x, y in [(10, 8), (9, 10), (8, 12), (16, 8), (18, 10), (19, 12), (20, 14), (18, 7), (21, 9), (22, 12)]:
        if g[y][x] == 'H':
            g[y][x] = 'h'
    # mecha branca (esquerda de quem olha), da risca até o queixo
    branca = {7: [11], 8: [10, 11], 9: [9, 10], 10: [8, 9], 11: [7, 8], 12: [7, 8], 13: [6, 7], 14: [6, 7], 15: [6, 7],
              16: [6, 7], 17: [6, 7], 18: [6, 7], 19: [6, 7], 20: [6, 7], 21: [6, 7]}
    for y, xs in branca.items():
        for i, x in enumerate(xs):
            g[y][x] = 'Z' if i == 0 else 'Y'
    # lado direito: cabelo varrido cobrindo a têmpora
    for y in range(16, 22):
        for x in (21, 22):
            if g[y][x] in 'HSh':
                g[y][x] = 'H' if x == 21 else 'h'
    # rosto próprio: sobrancelha fina e arqueada, olho amendoado de pálpebra pesada, boca serena
    for y in range(14, 21):
        for x in range(8, 21):
            if g[y][x] in 'KEewiBs' and y >= 16:
                g[y][x] = 'S'
    # rosto fiel ao da menina gótica (ref do dono, 17/12), nas cores da Coruja:
    # cílio grosso em cima, branco do lado de fora, íris âmbar do lado de dentro, cílio de baixo no canto de fora
    for y in range(12, 22):
        if g[y][14] == 'H':
            g[y][14] = 'S'
    rosto = {
        16: {8: 'K', 9: 'K', 10: 'K', 11: 'E', 17: 'E', 18: 'K', 19: 'K', 20: 'K'},
        17: {8: 'K', 9: 'O', 10: 'E', 11: 'K', 17: 'K', 18: 'E', 19: 'O', 20: 'K'},
        18: {8: 'e', 9: 'O', 10: 'e', 11: 'E', 17: 'E', 18: 'e', 19: 'O', 20: 'e'},
        19: {8: 'E', 9: 'O', 10: 'i', 11: 'e', 17: 'e', 18: 'i', 19: 'O', 20: 'E'},
        20: {8: 'K', 20: 'K'},
    }
    for y, d in rosto.items():
        for x, c in d.items():
            g[y][x] = c
    return junta(g)

def tranca():
    itens = []
    caminho = [(6, 4), (5, 6), (4, 8), (3, 10), (2, 12), (2, 14), (2, 16), (3, 18), (4, 20)]
    for k, (x, y) in enumerate(caminho):
        dx = k % 2
        conta = [(x + dx, y, "KLHK"), (x + dx, y + 1, "KHhK")]
        for (cx, cy, s_) in conta:
            itens.append((cx, cy, s_))
            itens.append((28 - (cx + 3), cy, s_[::-1].replace('L', 'x').replace('h', 'L').replace('x', 'h') if False else s_[::-1]))
    return itens

FRENTE = tranca() + [
    # fim da mecha branca
    (6, 22, "ZY"), (6, 23, "ZY"), (7, 24, "Z"), (5, 22, "K"), (5, 23, "K"), (6, 24, "K"), (8, 22, "K"), (8, 23, "K"), (8, 24, "K"), (7, 25, "K"),
    # mecha solta comprida à direita, enrolando no peito
    (20, 21, "KHhK"), (20, 22, "KHhK"), (21, 23, "KHhK"), (21, 24, "KHhK"), (21, 25, "KHhK"), (20, 26, "KHhK"),
    (19, 27, "KHhK"), (19, 28, "KhK"), (20, 29, "K"),
    # brincos de lua
    (4, 22, "G"), (4, 23, "g"), (5, 24, "G"), (24, 22, "G"), (24, 23, "g"), (23, 24, "G"),
]

PAL = {
    'K': '#1c1416', 'H': '#3d2b22', 'h': '#241812', 'L': '#5e4232', 'W': '#80604a', 'u': '#3d2b22',
    'Z': '#eeeaec', 'Y': '#b6aeb4',
    'S': '#f6e0d2', 's': '#e2bca8', 'm': '#bf7f72',
    'E': '#5a3010', 'e': '#b4741c', 'i': '#dda23c', 'w': '#ffffff',
    'G': '#e0b04a', 'g': '#a07428',
}

def montar(roupa=None):
    tela = [['.'] * J.CW for _ in range(J.CH)]
    def pinta(x, y, s):
        for i, c in enumerate(s):
            X, Y = J.OX + x + i, J.OY + y
            if c != '.' and 0 <= X < J.CW and 0 <= Y < J.CH:
                tela[Y][X] = c
    for i, r in enumerate(roupa or ROUPA):
        pinta(0, 22 + i, r)
    for y, r in enumerate(cabeca()):
        pinta(0, y, r)
    for x, y, s in FRENTE:
        pinta(x, y, s)
    return [''.join(r) for r in tela]

ROUPA = [J.espelha(r) for r in [
    ".........KKOOOO",  # 22 gola alta
    ".....KKKKKQKGOO",  # 23 capinha + orelhas da coruja
    "....KQQPPPPKGig",  # 24 olhos âmbar e bico
    "...KQPPPPPPKOGG",  # 25
    "...KPPZPPPpKOoO",  # 26 losango
    "...KPPYPPppKoOo",  # 27
    "...KZZKZZKZZKOo",  # 28 barra recortada
    ".....KSKNNNGnnO",  # 29
    ".....KSSKNNGnnn",  # 30
    "......KSSKNGnnn",  # 31
    ".......KKNNGnnn",  # 32
    ".......KNNNGnnn",  # 33
    ".......KNUNGnnn",  # 34
    "......KNNUNGnnn",  # 35
    "......KNUNNGnnn",  # 36
    "......KGGGGGGGG",  # 37 barra dourada
    ".......KKKKKDDK",  # 38
    "...........KKKK",  # 39
]]

PAL.update({'O': '#f3f1f5', 'o': '#c9c7d3', 'P': '#6a4030', 'p': '#48281e', 'Q': '#8c5a40',
            'N': '#24483a', 'n': '#163026', 'U': '#3c6c56', 'D': '#2a2430', 'C': '#25212b'})

if __name__ == '__main__':
    import sys
    from PIL import Image
    g = montar()
    jog = J.montar('curto', 'casaca')
    J.tira(sys.argv[1] if len(sys.argv) > 1 else 'cor1.png', [(jog, J.paleta()), (g, PAL)], esc=12)
