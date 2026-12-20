# Galo no traço do jogador: cabeça do mesmo tamanho (29 colunas), corpo mais alto e mais largo.
# Retrato oficial: public/images/npc/galo/neutro.webp — cabelo ruivo-escuro todo espetado para cima e para a direita,
# raspado fino na têmpora, mecha caindo na testa, pele morena, olhos estreitos verde-oliva, jaqueta preta de gola alta
# aberta, camisa vinho, broche de galo dourado.
# v2 (17/12): refeito do zero depois do "ele tá HORRÍVEL" (v1 guardada em galo_v1.py). Rosto na família da Coruja.
import jogador as J
from linha1 import render
from PIL import Image

TOPO = 4                      # linhas acima do crânio para os tufos
menino = [J.CABECAS['coque'][y] for y in range(22)]

# cinco tufos em cunha (3 a 5 px de base), ponta em cima à direita, saindo do domo do jogador:
# (base x0, base x1, base y, ponta x, ponta y)
# pontas com espaços diferentes; o 3º e o 4º viraram um bloco grande; o da direita sai da massa para fora
# a borda de cima sobe em três degraus até a crista (leque, não chifre); o tufo da direita sai para fora
ALTO = {   # linha: faixas de cabelo acrescentadas por cima do domo
    3: [(5, 5), (9, 12)], 4: [(4, 6)],                       # ponta em x5 (base 3) e em x11 (base 4)
    1: [(11, 11), (14, 21)], 2: [(10, 12), (13, 21)],
    0: [(15, 20)], -1: [(17, 21)], -2: [(19, 21)], -3: [(20, 21)],   # crista em leque, ponta de 2 px
}
TUFOS = [(21, 25, 6, 27.0, 2)]
FIOS = [  # fios escuros contínuos saindo dos entalhes; descendo, 1 px para a esquerda a cada 2 linhas (mesmo sentido dos tufos)
    [(8, 4), (8, 5), (7, 6), (7, 7), (6, 8)],
    [(13, 3), (13, 4), (12, 5), (12, 6), (11, 7), (11, 8)],
    [(18, 1), (18, 2), (17, 3), (17, 4), (16, 5), (16, 6)],
    [(22, 4), (22, 5), (21, 6), (21, 7)],
]
# última linha de cabelo em cada coluna: linha reta na 11 com três pontas limpas na 12 (x8, x17, x21)
FIM_CABELO = {x: 11 for x in range(7, 22)}
FIM_CABELO.update({8: 12, 17: 12, 21: 12, 5: 13, 6: 13, 22: 13, 23: 13, 3: 9, 4: 9, 24: 9, 25: 9, 26: 9, 27: 9, 2: 9})

def no_tri(px, py, a, b, c):
    def s(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
    d1, d2, d3 = s((px, py), a, b), s((px, py), b, c), s((px, py), c, a)
    return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))

def cabeca():
    H = 22 + TOPO
    g = [['.'] * 29 for _ in range(H)]
    def p(x, y, c):
        g[y + TOPO][x] = c
    def q(x, y):
        return g[y + TOPO][x] if 0 <= x < 29 and -TOPO <= y < 22 else '.'
    # rosto e orelhas: interior do crânio do jogador vira pele
    for y in range(8, 22):
        for x in range(29):
            if menino[y][x] not in '.K':
                p(x, y, 'S')
    for y in (17, 18):
        p(4, y, 'K'); p(24, y, 'K')
    for x in (5, 23):
        p(x, 20, '.')
    for x in (5, 6, 7, 21, 22, 23):
        p(x, 21, '.')
    # massa do cabelo: domo do jogador + cunhas
    dono = {}
    for y in range(1, 14):
        for x in range(29):
            if menino[y][x] != '.' and y <= FIM_CABELO.get(x, -1):
                p(x, y, '#')
    for y, faixas in ALTO.items():
        for a, b in faixas:
            for x in range(a, b + 1):
                p(x, y, '#')
    for k, (x0, x1, by, tx, ty) in enumerate(TUFOS):
        for y in range(-TOPO, by + 1):
            for x in range(29):
                if no_tri(x + .5, y + .5, (x0, by + 1), (x1 + 1, by + 1), (tx + .5, ty)):
                    p(x, y, '#'); dono[(x, y)] = k
    # raspado fino na têmpora (2 colunas), linhas 10 a 14
    for y in range(10, 15):
        for x in (3, 4, 24, 25):
            p(x, y, 'u')
    # tons: base H; luz na borda de cima/esquerda; sombra na borda direita de cada cunha; faixa escura na testa
    for y in range(-TOPO, 22):
        for x in range(29):
            if q(x, y) != '#':
                continue
            if q(x, y - 1) == '.' or (q(x - 1, y) == '.' and y < 8):
                p(x, y, 'L')
            elif q(x + 1, y) == '.' and y < 7:
                p(x, y, 'h')
            else:
                p(x, y, 'H')
    for fio in FIOS:
        for x, y in fio:
            if q(x, y) in 'HL':
                p(x, y, 'h')
    for x, y in [(20, -3)]:        # brilho só nas pontas dos dois tufos maiores
        if q(x, y) in 'HLh':
            p(x, y, 'W')
    # mecha curta de 2 px fora do centro, terminando em cima da ponta de dentro da sobrancelha esquerda
    for x, y, c in [(7, 12, 'H'), (8, 12, 'H'), (9, 12, 'H'), (7, 13, 'H'), (8, 13, 'h'), (9, 13, 'H'), (10, 12, 'H'), (11, 12, 'h'), (10, 13, 'H'), (11, 13, 'h'),
                    (10, 14, 'h'), (9, 14, 'h')]:
        p(x, y, c)
    contorno(g)
    # rosto na família da Coruja, masculino: cílio comprido, branco por fora, íris por dentro, pálpebra pesada
    olho_e = {14: {7: 'h', 8: 'h'}, 15: {9: 'h', 10: 'h', 11: 'h'},
              16: {7: 'K', 8: 'K', 9: 'K', 10: 'K', 11: 'K'},
              17: {7: 'K', 8: 'O', 9: 'E', 10: 'E', 11: 'K'},
              18: {7: 'K', 8: 'o', 9: 'e', 10: 'i', 11: 'E'}}
    for y, d in olho_e.items():
        for x, c in d.items():
            p(x, y, c)
            p(28 - x, y, c)
    p(8, 19, 'B'); p(20, 19, 'B')                 # blush no mesmo lugar do jogador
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

# corpo: linhas 22..43 (22 linhas; o jogador tem 18). Ombros x2-26, cintura x5-23.
CORPO_MEIA = [
    "........KACKsSS",  # 22 gola alta dos lados do pescoço
    "......KKACCARSS",  # 23 peito aberto (3 px)
    ".....KAACCCARsS",  # 24
    "....KCCCCCCARRS",  # 25 ombro arredondado (1 px)
    "...KCCCCCCCARRs",  # 26
    "..KCCCCCCCCARRR",  # 27
    "..KCCCCCCCCARRr",  # 28 botão
    "..KCCcCCCCCARRR",  # 29 manga separada do tronco
    "..KCccCCCCCARRr",  # 30 dobra do cotovelo
    "..KCCcCCCCCARRR",  # 31 a camisa acaba aqui
    "..KcccCCCCCcCCc",  # 32 punho, jaqueta fechada
    "..KSSKCCCCCcCCc",  # 33 mão
    "..KSsKCCCCCcCCc",  # 34
    "...KKKCCCCCcCCK",  # 35 abertura em V invertido
    ".....KcccccccKP",  # 36 barra da jaqueta
    ".......KPPPPPpK",  # 37 calça (5 linhas)
    ".......KPPPPPpK",  # 38
    ".......KPPPPPpK",  # 39
    ".......KPPPPPpK",  # 40
    ".......KPPPPPpK",  # 41
    ".....KDTDDDDDK.",  # 42 sapatos separados, bico para fora
    ".....KKKKKKKKK.",  # 43
]

def corpo():
    linhas = [list(J.espelha(r)) for r in CORPO_MEIA]
    for x, y, c in [(20, 27, 'G'), (19, 28, 'G'), (20, 28, 'G'), (21, 28, 'g'), (19, 29, 'g')]:   # broche de galo
        linhas[y - 22][x] = c
    return [''.join(r) for r in linhas]

PAL = {
    'K': '#1c1416',
    'H': '#8a2a1e', 'h': '#5a1814', 'L': '#b0402a', 'W': '#c4553a', 'u': '#3e2420',
    'S': '#c98e64', 's': '#a8704c', 'B': '#c8705c',
    'O': '#efece6', 'o': '#c8c3b8', 'E': '#26301f', 'e': '#5e6e44', 'i': '#9aa872',
    'C': '#2a2728', 'c': '#161414', 'A': '#48423f',
    'R': '#6e1f24', 'r': '#48141a',
    'P': '#2e2a2a', 'p': '#1c1919', 'D': '#2a2224', 'T': '#4a3e3c',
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
            if c != '.' and not (y >= TOPO + 21 and c == 'K' and tela[3 + y][4 + x] != '.'):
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
    tira(sys.argv[1] if len(sys.argv) > 1 else 'galo2.png',
         [(J.montar('curto', 'casaca'), J.paleta()), (montar(), PAL), (C.montar(), C.PAL)])
