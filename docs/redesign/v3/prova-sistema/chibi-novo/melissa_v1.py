# Melissa no traço do jogador, mesmo tamanho. Referência: a "lindinha de cabelo curto" do kit3 (v2),
# docs/redesign/v2/kit3/art/melissa-q-*.png — chanel platinado de franja reta com a parte de baixo preta,
# rosa azul do lado direito (de quem olha), casaco azul-cobalto de mangas largas com punho de babado preto e branco,
# camisa branca, gravata listrada, corpete preto com botões prateados, laço branco, saia preta em camadas,
# meia-calça cinza e botas pretas. NÃO usar a Melissa de cabelo comprido de public/images/npc/melissa.
import jogador as J
from linha1 import render

def cabeca():
    g = [list(r) for r in J.CABECAS['coque'][:12]]
    for r in g:
        for x, c in enumerate(r):
            if c == 'h':
                r[x] = 'H'
    franja = {12: "HHHHHHHHHHHHH", 13: "HHhHHHHHhHHHH", 14: "HHhHHHhHHHhHH", 15: "HhhHHHhHHhhHH"}
    for y, f in franja.items():
        g.append(list("..K" + "HHHHH" + f + "HHHHH" + "K.."))
    olhos = {
        16: ("KKKE", "EKKK"),
        17: ("KOEK", "KEOK"),
        18: ("eOeE", "EeOe"),
        19: ("EOie", "eiOE"),
        20: ("KSBS", "SBSK"),
    }
    for y, (e, d) in olhos.items():
        g.append(list("..K" + "HHHHH" + e + "SSSSS" + d + "HHHHH" + "K.."))
    g.append(list("..K" + "HHHHH" + "KK" + "S" * 9 + "KK" + "HHHHH" + "K.."))
    g.append(list("...KHHNNK" + "." * 11 + "KNNHHK..."))      # pontas do chanel, parte de baixo preta
    g.append(list("....KKKK" + "." * 13 + "KKKK...."))
    # luz vindo de cima e da esquerda: lado direito e parte de baixo mais escuros
    for y, r in enumerate(g):
        for x, c in enumerate(r):
            if c != 'H':
                continue
            if y >= 16 and x in (7, 21):
                r[x] = 'q'                      # sombra do cabelo encostada no rosto
            elif y >= 6 and x >= 22:
                r[x] = 'h'
            elif y >= 18 and x in (5, 6, 23, 24):
                r[x] = 'h'
            elif 8 <= y <= 20 and x == 4:
                r[x] = 'L'                      # brilho na lateral esquerda
    for x in range(8, 21):                      # ponta da franja: entalhes curtinhos entre as mechas
        if g[15][x] == 'h':
            g[15][x] = 'q'
    return [''.join(r) for r in g]

ROUPA = [J.espelha(r) for r in [
    "..........KOOSS",  # 22 gola branca
    "........KKCKOOX",  # 23 nó da gravata
    "......KKCCCKOXV",  # 24 gravata listrada
    ".....KCCCCCAKXX",  # 25
    "....KCCCCCCAKXV",  # 26
    "...KCCCCCCCAKXX",  # 27
    "...KCCcCCCCAKNN",  # 28 corpete preto
    "..KCCccCCCCAKYN",  # 29 botões prateados
    "..KCcccCCCCAKNN",  # 30
    "..KOKOKCCCAKNYN",  # 31 punho de babado
    "...KNNKCCAKNNNN",  # 32 luva preta, saia
    "....KKCCAKNNNNN",  # 33
    "....KCCAKNnNnNn",  # 34 babado
    "...KCCAKNNNNNNN",  # 35
    "..KCCAKNnNnNnNn",  # 36 babado da barra
    "..KKKKKKKKKKKKK",  # 37
    "........KTTK...",  # 38 meia-calça
    ".......KDDDK...",  # 39 botas
]]

FRENTE = [
    # rosa azul no cabelo (direita de quem olha)
    (20, 5, "KRRK"), (19, 6, "KRFrRK"), (19, 7, "KRrFRK"), (20, 8, "KRRK"),
    # laço branco pendurado à esquerda
    (8, 29, "KZZK"), (7, 30, "KZzZK"), (8, 31, "KzZK"), (9, 32, "KZK"), (9, 33, "KzK"), (9, 34, "KZK"),
    # rosas na saia
    (17, 33, "R"), (18, 35, "F"),
]

PAL = {
    'K': '#1c1416',
    'H': '#d4d3da', 'h': '#a4a2ae', 'q': '#76737f', 'L': '#efeff3', 'W': '#ffffff', 'N': '#24222a', 'n': '#3e3b45',
    'S': '#f8e6dc', 's': '#e8c6b6', 'B': '#f0a6a6',
    'E': '#14204a', 'e': '#3557a8', 'i': '#8fb3ea', 'O': '#f2f2f6', 'o': '#c9cad3',
    'C': '#2c52cc', 'c': '#1a3289', 'A': '#5277e6',
    'X': '#1c1a20', 'V': '#f2f2f6', 'Y': '#c8ccd6',
    'R': '#2f55d4', 'r': '#1b2f8c', 'F': '#6f8ff0',
    'Z': '#f2f2f6', 'z': '#c2c4cc', 'T': '#4a4852', 'D': '#1c1a20',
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
