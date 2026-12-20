# NÃO ESCOLHIDA: o dono preferiu a v1 (coruja.py). Guardada só como registro das correções do crítico.
# Coruja (Guardiã das Cartas) no traço do jogador, mesmo tamanho. Feita parte por parte a partir do retrato oficial
# (public/images/npc/coruja/neutro.webp). Rosto fiel ao da menina gótica (ref do dono, 17/12) nas cores dela.
# v2: correções do crítico de arte (capinha mais clara que o cabelo, broche de coruja legível, trança em elos,
# olho em degradê, boca e blush, mecha branca afinando, friso em V, mangas, brincos na orelha, brilho no topo).
import jogador as J

def copia(g):
    return [list(r) for r in g]

def junta(g):
    return [''.join(r) for r in g]

def cabeca():
    g = copia(J.CABECAS['coque'])          # crânio do jogador (contorno liso), sem topete
    for y in range(22):
        for x in range(29):
            if g[y][x] in 'HhLW':
                g[y][x] = 'H'
    # testa aberta pela risca (um pouco à esquerda do centro)
    testa = {10: (12, 13), 11: (11, 15), 12: (10, 17), 13: (9, 18), 14: (9, 19), 15: (8, 20)}
    for y, (a, b) in testa.items():
        for x in range(a, b + 1):
            g[y][x] = 'S'
    for y in range(12, 22):
        if g[y][14] == 'H':
            g[y][14] = 'S'
    for y in range(5, 10):
        g[y][12] = 'h'                       # risca
    # arco de brilho dos dois lados da risca
    for x, y, c in [(8, 4, 'L'), (9, 4, 'W'), (10, 4, 'L'), (15, 4, 'L'), (16, 4, 'W'), (17, 4, 'L')]:
        g[y][x] = c
    # trança contornando a cabeça: faixa de 3 px por dentro do contorno, elos de 2 linhas inclinados
    for y in range(5, 21):
        linha = g[y]
        try:
            ke = linha.index('K')
            kd = 28 - linha[::-1].index('K')
        except ValueError:
            continue
        esq = [['L', 'H', 'h'], ['h', 'L', 'H'], ['H', 'h', 'L'], ['H', 'L', 'h']][(y - 5) % 4]   # zigue-zague
        for i, c in enumerate(esq):
            x = ke + 1 + i
            if g[y][x] in 'HLWhS':
                g[y][x] = c
            xd = kd - 1 - i
            if g[y][xd] in 'HLWhS':
                g[y][xd] = c
        for x in (ke + 4, kd - 4):            # risca escura separando a trança do cabelo de cima
            if 0 <= x < 29 and g[y][x] == 'H':
                g[y][x] = 'h'
    # mecha branca (esquerda de quem olha): 2 px na risca, 3 px na têmpora, afinando até o queixo
    branca = {7: [11], 8: [10, 11], 9: [9, 10], 10: [8, 9], 11: [7, 8, 9], 12: [6, 7, 8], 13: [6, 7, 8], 14: [6, 7, 8],
              15: [6, 7, 8], 16: [6, 7], 17: [6, 7], 18: [6, 7], 19: [7], 20: [7], 21: [7]}
    for y, xs in branca.items():
        for i, x in enumerate(xs):
            g[y][x] = 'Z' if i < len(xs) - 1 or len(xs) == 1 else 'Y'
    g[13][7] = 'Y'; g[14][7] = 'Y'           # um fio dentro da mecha
    for y in range(11, 16):                  # fio escuro separando a mecha da pele
        x = max(branca[y]) + 1
        if g[y][x] == 'S':
            g[y][x] = 'h'
    # rosto: fiel à menina gótica, nas cores da Coruja
    for y in range(16, 22):
        for x in range(8, 21):
            if g[y][x] in 'KEewiBs':
                g[y][x] = 'S'
    rosto = {
        16: {8: 'K', 9: 'K', 10: 'K', 11: 'K', 17: 'K', 18: 'K', 19: 'K', 20: 'K'},
        17: {8: 'E', 9: 'w', 10: 'E', 11: 'E', 17: 'E', 18: 'w', 19: 'E', 20: 'E'},
        18: {8: 'E', 9: 'e', 10: 'e', 11: 'E', 17: 'E', 18: 'e', 19: 'e', 20: 'E'},
        19: {8: 'K', 9: 'e', 10: 'i', 11: 'e', 17: 'e', 18: 'i', 19: 'e', 20: 'E'},
        20: {9: 'b', 10: 'b', 18: 'b', 19: 'b'},
        21: {14: 'm'},
    }
    for y, d in rosto.items():
        for x, c in d.items():
            g[y][x] = c
    g[15][8] = 'K'; g[15][20] = 'K'          # ponta do cílio para fora (pálpebra pesada)
    return junta(g)

FRENTE = [
    # mecha solta comprida à direita, em S, terminando num cacho
    (20, 21, "KhLK"), (20, 22, "KhLK"), (21, 23, "KhLK"), (21, 24, "KhLK"), (21, 25, "KhLK"), (20, 26, "KhLK"),
    (19, 27, "KhLK"), (18, 28, "KhLK"), (18, 29, "KhhK"), (19, 30, "KK"),
    # brincos de lua pendurados na orelha
    (4, 19, "G"), (3, 20, "G"), (4, 21, "g"), (24, 19, "G"), (25, 20, "G"), (24, 21, "g"),
]

ROUPA_MEIA = [
    ".........KKOOOO",  # 22 gola alta
    ".....KKKKKQOOgO",  # 23 orelhas da coruja
    "....KQQQQQQOgKi",  # 24 olhos, luz na borda da capinha
    "...KQPPPPPPOgig",  # 25 bico
    "...KPPPPPPpKOgG",  # 26 corpo da coruja
    "...KpoppoppKOOg",  # 27 pingente, sombra e topo das ondas
    "...KZZPZZPZKOOo",  # 28 recorte em ondas só na capinha, lenço
    "....KNNKNNGnOnn",  # 29 manga, friso em V
    "....KSSKNNNGnnn",  # 30 mão
    "....KSsKNNNNGnn",  # 31
    ".....KKUNnNNNGn",  # 32 dobra
    "......KUNnNGNGn",  # 33 botão
    "......KUNnNNNGn",  # 34 luz do painel
    ".....KNUNnNNNGn",  # 35
    ".....KNUNnNNNGn",  # 36
    ".....Kggggggggg",  # 37 barra
    ".......KKKKKDDK",  # 38
    "...........KKKK",  # 39
]

def roupa():
    out = []
    for r in ROUPA_MEIA:
        assert len(r) == 15, r
        r = list(J.espelha(r))
        for x in range(15, 29):               # luz só no painel da esquerda
            if r[x] == 'U':
                r[x] = 'n'                    # sombra na aba da direita
        out.append(''.join(r))
    return out

PAL = {
    'K': '#1c1416', 'H': '#33241d', 'h': '#1e140f', 'L': '#5e4232', 'W': '#70503e',
    'Z': '#eeeaec', 'Y': '#b9b3ae',
    'S': '#f6e0d2', 's': '#e2bca8', 'm': '#b4726a', 'b': '#f0b8ac',
    'E': '#5a3010', 'e': '#b4741c', 'i': '#e0a640', 'w': '#ffffff',
    'G': '#e0b04a', 'g': '#a07428',
    'O': '#f3f1f5', 'o': '#d6d2cd', 'P': '#86543a', 'p': '#5e3826', 'Q': '#a86e4c',
    'N': '#24483a', 'n': '#163026', 'U': '#3c6c56', 'D': '#2a2430', 'C': '#25212b',
    'X': '#4a3f38',   # contorno externo no modo escuro
}

def montar(escuro=False):
    tela = [['.'] * J.CW for _ in range(J.CH)]
    def pinta(x, y, s):
        for i, c in enumerate(s):
            X, Y = J.OX + x + i, J.OY + y
            if c != '.' and 0 <= X < J.CW and 0 <= Y < J.CH:
                tela[Y][X] = c
    for i, r in enumerate(roupa()):
        pinta(0, 22 + i, r)
    for y, r in enumerate(cabeca()):
        pinta(0, y, r)
    for x, y, s in FRENTE:
        pinta(x, y, s)
    g = [''.join(r) for r in tela]
    return contorno_escuro(g) if escuro else g

def contorno_escuro(g):
    """no modo escuro, o contorno que encosta no fundo fica um pouco mais claro para a figura não sumir"""
    out = [list(r) for r in g]
    for y in range(len(g)):
        for x in range(len(g[0])):
            if g[y][x] == 'K':
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = x + dx, y + dy
                    if not (0 <= X < len(g[0]) and 0 <= Y < len(g)) or g[Y][X] == '.':
                        out[y][x] = 'X'
                        break
    return [''.join(r) for r in out]

if __name__ == '__main__':
    import sys
    saida = sys.argv[1] if len(sys.argv) > 1 else 'cor2.png'
    J.tira(saida, [(J.montar('curto', 'casaca'), J.paleta()), (montar(), PAL),
                   (J.montar('longo', 'vestido', 'brilho', 'ponto'), J.paleta('preto', 'clara', 'vinho'))], esc=12)
