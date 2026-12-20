# Melissa v3 — refeita com calma depois do "olho dela é roxo. não gostei do cabelo e da roupa. faça com mais carinho"
# (17/12/2026). Versões anteriores: melissa_v1.py e melissa_v2.py (cabelo cinza de capacete, olho azul).
# Referência: docs/redesign/v2/kit3/art/melissa-q-confiante.png (a "lindinha de cabelo curto" do v2):
#  - chanel creme-platinado, franja reta na sobrancelha com fios separados, pontas abrindo para fora,
#    cabelo preto por baixo aparecendo na nuca; rosa azul do lado direito (de quem olha);
#  - olhos grandes ROXOS (lavanda) com cílio grosso e risquinho para fora; sorriso de canto;
#  - casaco azul-cobalto de ombro bufante, lapela preta, camisa branca, gravata listrada em pé, corpete preto
#    com 4 botões prateados, broche de olho, punho em sino com babado preto/branco/preto, luvas pretas,
#    laço branco grande no quadril esquerdo, saia preta em camadas com fita e rosas azuis, meia cinza, botas pretas.
import jogador as J
from linha1 import render

REF = '../../../v2/kit3/art/melissa-q-confiante.png'

def espelha(linhas):
    return [list(J.espelha(r)) for r in linhas]

CABECA_MEIA = [
    "...............",  # 0
    "..........KKKKK",  # 1
    "........KKHLLLL",  # 2
    ".......KHLLLLLL",  # 3
    "......KHLLWWWLL",  # 4 anel de brilho
    ".....KHHLLLLWWL",  # 5
    "....KHHHHLLLLLL",  # 6
    "....KHHHLLLLLLL",  # 7
    "...KHHhHHHLLLLL",  # 8 fio comprido descendo pela lateral
    "...KHHhHHHHHLLL",  # 9
    "...KLHHhHHHHHHH",  # 10 franja
    "..KLHHhHHhHHHHh",  # 11 divisões da franja (cols 9, 14, 19)
    "..KLHHhqHhHHHHh",  # 12
    "..KLHHhqHhHHHHh",  # 13 ponta reta
    "..KLHHhKsssssss",  # 14 sombra da franja na testa; risquinho do cílio
    "..KLHHhKKKKKKSS",  # 15 cílio grosso
    "..KLHHhSOeEeKSS",  # 16 íris lavanda, pupila escura no meio
    "..KLHHhSOwEeOSS",  # 17
    "..KLHHhSOieioSS",  # 18
    "..KLHHhSSiiiSSS",  # 19 fundo do olho claro (olho aberto, não sonolento)
    "..KLHHhKBBSSSSS",  # 20 blush
    ".KLHHhNNKKSSSSS",  # 21 pontas abrindo, cabelo preto por baixo
    ".KKKKNNN.......",  # 22
    "....KNNK.......",  # 23
]

def cabeca():
    g = espelha(CABECA_MEIA)
    # luz de cima e da esquerda: o lado direito fica mais escuro
    for y in range(2, 22):
        for x in range(15, 29):
            c = g[y][x]
            if c == 'W':
                g[y][x] = 'L'
            elif c == 'L' and x >= 20:
                g[y][x] = 'H'
            elif c == 'H' and x >= 23:
                g[y][x] = 'h'
    for y in range(11, 22):
        if g[y][25] == 'h':
            g[y][25] = 'H'                     # reflexo fraco na borda direita
    # risca um pouco à esquerda do centro
    for x, y in [(13, 2), (13, 3), (12, 4)]:
        g[y][x] = 'h'
    # brilho do olho direito no mesmo lado do esquerdo
    g[17][17], g[17][19] = 'w', 'e'
    # sorriso de canto: dois pixels, subindo para a direita de quem olha
    g[20][14] = g[20][15] = 'm'
    g[19][16] = g[19][16]
    return [''.join(r) for r in g]

# corpo em formas grandes: casaco azul em sino, abertura estreita no peito (camisa + gravata),
# corpete preto curto, saia preta no meio; vincos em azul escuro em vez de contorno preto
ROUPA = [J.espelha(r) for r in [
    ".........KcOOsS",  # 22 gola, colarinho branco, pescoço
    ".....KKKKCcNOXX",  # 23 alto do ombro; nó da gravata
    "....KACCCCcNOXV",  # 24 manga bufante; gravata listrada em pé
    "...KAACCCCcNOXV",  # 25
    "...KACCCcCCcNXV",  # 26 vinco do braço; lapela
    "...KCCCcCCCcNYN",  # 27 corpete preto, botões
    "...KCCcCCCCcNNN",  # 28
    "..KNNNNKCCCcNYN",  # 29 punho em sino: babado preto
    ".KOOOOOKCCCcNNN",  # 30 babado branco
    "KNNNNNNKCCAKnnn",  # 31 babado preto; saia começa
    "..KKnNKCCAKNNNN",  # 32 luva
    "...KCCCCCAKNNNN",  # 33 casaco abrindo em A
    "..KCCCCCAKNnNNN",  # 34
    ".KCCcCCAKNNNnNN",  # 35
    "KCCcCCAKnNnNnNn",  # 36 babado da barra
    "KKKKKKKKKKKKKKK",  # 37
    "........KTTK...",  # 38 meia-calça
    ".......KDDDDK..",  # 39 botas
]]

FRENTE = [
    # rosa azul no cabelo
    (22, 3, "KKK"), (21, 4, "KRFFK"), (20, 5, "KRFrRK"), (20, 6, "KRrRRK"), (21, 7, "KRRrK"), (22, 8, "KKK"),
    # broche de olho na lapela
    (19, 25, "YiY"),
    # laço branco no quadril esquerdo: duas alças, nó e as pontas caindo
    (7, 30, "KOOKOOK"), (7, 31, "KoOoOoK"), (8, 32, "KOK"), (11, 32, "KOK"), (8, 33, "KOK"), (11, 33, "KoK"), (8, 34, "KoK"),
    # rosas azuis na saia
    (13, 33, "RF"), (13, 34, "rR"), (15, 35, "X"), (16, 35, "RF"), (16, 36, "rR"),
    # livro preto na mão direita (capa, fecho prateado, páginas)
    (18, 31, "KooKK"), (18, 32, "KNNOK"), (18, 33, "KYNOK"), (18, 34, "KNNOK"), (18, 35, "KKKKK"),
]

PAL = {
    'K': '#1c1416',
    'W': '#fffaf3', 'L': '#f3e9dc', 'H': '#e0d1c2', 'h': '#c2ae9f', 'q': '#957f78',
    'N': '#29232c', 'n': '#463d4a',
    'S': '#fbe9de', 's': '#efcfc0', 'B': '#f4a9a6', 'm': '#c77a74',
    'O': '#f6f2f8', 'o': '#d9d0e2', 'E': '#3e2b72', 'e': '#7a60c4', 'i': '#b8a2ef', 'w': '#ffffff',
    'C': '#2c52cc', 'c': '#1c3896', 'A': '#5a80ec',
    'X': '#1c1a20', 'V': '#f6f2f8', 'Y': '#cfd3dc', 'Z': '#f6f2f8', 'z': '#cfc8d4',
    'T': '#57535e', 'D': '#1e1c22', 'R': '#2f55d4', 'r': '#1b2f8c', 'F': '#7194f2',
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

def comparar(saida, esc=14):
    """Arte original ao lado do chibi, na mesma altura."""
    from PIL import Image
    ref = Image.open(REF).convert('RGBA')
    fig = render(montar(), PAL, esc)
    h = fig.height
    r = ref.resize((int(ref.width * h / ref.height), h))
    t = Image.new('RGB', (r.width + fig.width + 60, h + 40), (236, 232, 240))
    t.paste(r, (20, 20), r)
    t.paste(fig, (r.width + 40, 20), fig)
    t.save(saida)

if __name__ == '__main__':
    import sys
    import galo as G, coruja as C
    saida = sys.argv[1] if len(sys.argv) > 1 else 'melissa-v3.png'
    G.tira(saida, [(J.montar('curto', 'casaca'), J.paleta()), (montar(), PAL), (C.montar(), C.PAL), (G.montar(), G.PAL)])
    render(montar(), PAL, 18).crop((0, 0, J.CW * 18, 30 * 18)).save(saida.replace('.png', '-rosto.png'))
    comparar(saida.replace('.png', '-ref.png'))
