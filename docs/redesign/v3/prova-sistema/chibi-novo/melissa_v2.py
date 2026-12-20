# Melissa no traço do jogador, mesmo tamanho. Referência: a "lindinha de cabelo curto" do kit3 (v2),
# docs/redesign/v2/kit3/art/melissa-q-*.png — chanel platinado de franja reta com a parte de baixo preta,
# rosa azul do lado direito (de quem olha), casaco azul-cobalto de mangas largas com punho de babado preto e branco,
# camisa branca, gravata listrada, corpete preto com botões prateados, laço branco, saia preta em camadas,
# meia-calça cinza e botas pretas. NÃO usar a Melissa de cabelo comprido de public/images/npc/melissa.
import jogador as J
from linha1 import render

def cabeca():
    g = [list(r) for r in J.CABECAS['coque'][:11]]
    for r in g:
        for x, c in enumerate(r):
            if c == 'h':
                r[x] = 'H'
    # brilho do topo em 3 gomos, com as falhas alinhadas às divisões da franja (cols 10, 14, 18)
    for x in range(6, 23):
        if g[4][x] in 'LWH':
            g[4][x] = 'L' if x in (12, 13, 15, 16) else 'H'
    for x in range(6, 23):
        if g[5][x] in 'LWH':
            g[5][x] = 'W' if x in (12, 16) else ('L' if x in (8, 9, 11, 13, 15, 17, 19) else 'H')
    franja = {11: "HHHHHHHHHHHHH", 12: "HHhHHHhHHHhHH", 13: "HHhHHHhHHHhHH", 14: "hhqhhhqhhhqhh"}
    for y, f in franja.items():
        g.append(list("..K" + "HHHHH" + f + "HHHHH" + "K.."))
    g.append(list("..K" + "HHHH" + "q" + "S" * 13 + "q" + "HHHH" + "K.."))   # 1 px de testa
    olhos = {
        16: ("KKKE", "EKKK"),
        17: ("KOEK", "KEOK"),
        18: ("eOeE", "EeOe"),
        19: ("EOie", "eiOE"),
        20: ("KSBS", "SBSK"),
    }
    for y, (e, d) in olhos.items():
        g.append(list("..K" + "HHHHH" + e + "SSSSS" + d + "HHHHH" + "K.."))
    g.append(list("..K" + "NNHHH" + "KK" + "S" * 9 + "KK" + "HHHNN" + "K.."))
    g.append(list("...KNNNHK" + "." * 11 + "KHNNNK..."))      # pontas do chanel, parte de baixo preta
    g.append(list("....KKKK" + "." * 13 + "KKKK...."))
    # luz vindo de cima e da esquerda: sombra acompanhando a curva do lado direito
    sombra = {**{y: (24, 25) for y in range(6, 10)}, **{y: (23, 25) for y in range(10, 15)},
              **{y: (22, 25) for y in range(15, 22)}}
    for y, r in enumerate(g):
        for x, c in enumerate(r):
            if c != 'H':
                continue
            if y >= 12 and x in (7, 21):
                r[x] = 'q'                      # borda escura da franja e sombra encostada no rosto
            elif y in sombra and sombra[y][0] <= x <= sombra[y][1]:
                r[x] = 'h'
            elif y >= 18 and x in (5, 6):
                r[x] = 'h'
            elif 9 <= y <= 12 and x == 4:
                r[x] = 'L'                      # brilho na lateral esquerda
    for x, y in [(8, 6), (7, 7), (6, 8)] + [(6, y) for y in range(9, 12)]:   # mecha (só do lado claro)
        if g[y][x] == 'H':
            g[y][x] = 'h'
    return [''.join(r) for r in g]

ROUPA = [J.espelha(r) for r in [
    "..........KOOSS",  # 22 gola branca
    "........KKCKOOX",  # 23 nó da gravata
    "......KKCCCKOXV",  # 24 gravata listrada
    ".....KCCCCCAKXX",  # 25
    "....KCCCCCCAKXV",  # 26
    "...KCCCCCCCAKXX",  # 27
    "...KCCcCCCCAKNN",  # 28 corpete preto
    "..KCCccCCCCAKNN",  # 29
    "..KoCccCCCCAKYN",  # 30 botões prateados
    "..KOOOKCCCAKNNN",  # 31 punho de babado
    "...KNNKCCAKZZZZ",  # 32 luva preta, faixa branca na cintura
    "....KKCCAKNNnNN",  # 33 saia com dobras em diagonal
    "....KCCAKNNnNNN",  # 34
    "...KCCAKNNnNNNN",  # 35
    "..KCCAKNNnNNNNN",  # 36
    "..KKKKKKKKKKKKK",  # 37
    "........KTTK...",  # 38 meia-calça
    ".......KDDDK...",  # 39 botas
]]

FRENTE = [
    # rosa azul no cabelo (direita de quem olha)
    (22, 5, "KRRK"), (21, 6, "KRFrRK"), (21, 7, "KRrFRK"), (22, 8, "KRRK"),
    # nó do laço branco na cintura e as pontas caindo
    (9, 31, "KZK"), (12, 31, "KZ"), (11, 32, "z"), (10, 33, "KZK"), (10, 34, "KzK"), (11, 35, "KZK"), (11, 36, "KzK"),
    # livro preto
    (19, 29, "KooKK"), (19, 30, "KNNOK"), (19, 31, "KYNOK"), (19, 32, "KNNOK"), (19, 33, "KKKKK"),   # capa, fecho, páginas
    (19, 31, "n"), (19, 32, "n"),                                     # dedos da luva segurando o livro
    # rosas na saia
    (15, 33, "RF"), (15, 34, "rR"), (17, 35, "RF"), (17, 36, "rR"),
]

PAL = {
    'K': '#1c1416',
    'H': '#d5d8dc', 'h': '#a3a8b0', 'q': '#737a84', 'L': '#eef1f3', 'W': '#ffffff', 'N': '#222428', 'n': '#3a3e45',
    'S': '#f8e6dc', 's': '#e8c6b6', 'B': '#f0a6a6',
    'E': '#14204a', 'e': '#3557a8', 'i': '#8fb3ea', 'O': '#f2f2f6', 'o': '#c9cad3',
    'C': '#2c52cc', 'c': '#1a3289', 'A': '#5277e6',
    'X': '#1c1a20', 'V': '#f2f2f6', 'Y': '#c8ccd6',
    'R': '#2f55d4', 'r': '#1b2f8c', 'F': '#6f8ff0',
    'Z': '#f2f2f6', 'z': '#c2c4cc', 'T': '#4a4e55', 'D': '#1e2024',
}

def montar():
    tela = [['.'] * J.CW for _ in range(J.CH)]
    def pinta(x, y, s):
        for i, c in enumerate(s):
            X, Y = J.OX + x + i, J.OY + y
            if c != '.' and 0 <= X < J.CW and 0 <= Y < J.CH:
                tela[Y][X] = c
    for i, r in enumerate(ROUPA):
        pinta(0, 22 + i, r)
    for y, r in enumerate(cabeca()):
        pinta(0, y, r)
    for x, y, s in FRENTE:
        pinta(x, y, s)
    return [''.join(r) for r in tela]

if __name__ == '__main__':
    import sys
    import galo as G, coruja as C
    saida = sys.argv[1] if len(sys.argv) > 1 else 'melissa-v1.png'
    G.tira(saida, [(J.montar('curto', 'casaca'), J.paleta()), (montar(), PAL), (C.montar(), C.PAL), (G.montar(), G.PAL)])
    render(montar(), PAL, 18).crop((0, 0, J.CW * 18, 30 * 18)).save(saida.replace('.png', '-rosto.png'))
