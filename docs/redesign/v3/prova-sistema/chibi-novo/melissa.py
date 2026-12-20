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

# Penteado refeito em 17/12 ("esse não é o penteado dela"): chanel em cogumelo, redondo e cheio no alto,
# franja reta e grossa, laterais caindo retas até o queixo e pontas virando PARA DENTRO (antes abriam para fora).
CABECA_MEIA = [
    "...............",  # 0
    ".........KKKKKK",  # 1 cúpula redonda
    "......KKKLLLLLL",  # 2
    ".....KLLLLLLLLL",  # 3
    "....KLLLLLLLLLL",  # 4
    "...KHLLLWWLLWWL",  # 5 brilho em arco; alto da cabeça liso
    "...KHLWWLLLLLLL",  # 6
    "..KHHLLLLLLLLLL",  # 7
    "..KHHLLLLLLHLLL",  # 8 mechas nascem embaixo do domo, em alturas diferentes
    "..KHHLLLHLLHLLL",  # 9
    "..KHHLLLHLLHLLL",  # 10 têmpora recolhida: volume cresce na bochecha
    "..KHHLLLhLLhLLH",  # 11
    "..KHHHHHhHHhHHh",  # 12
    ".KHHHhHHhHHsHHh",  # 13 franja reta, um piquezinho
    ".KLHHHhssssssss",  # 14 sombra da franja na testa
    ".KLHHHhKKKKKKSS",  # 15 cílio grosso
    ".KLHHHhKOEEEoSS",  # 16 íris lavanda
    ".KLHHHhSOewEoSS",  # 17 brilho no meio da íris
    ".KLHHHhSOeieoSS",  # 18
    ".KHHHhhSSiiiSSS",  # 19 fundo do olho claro
    ".KHHHhhKBBSSSSS",  # 20 blush
    ".KhHHhqKKSSSSSS",  # 21 ponta virando para dentro
    "..KqhqNNK......",  # 22 avesso da ponta e cabelo preto na nuca
    "...KKK.........",  # 23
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
    for y in range(10, 22):
        if g[y][26] == 'h':
            g[y][26] = 'H'                     # reflexo fraco na borda direita
    for y in range(9, 12):
        g[y][20] = 'h'                         # fio espelhado visível no lado escuro
    for y in range(15, 20):
        g[y][4] = 'h'                          # fio na lateral esquerda
    for y in range(14, 21):
        g[y][24] = 'q'                         # fio na lateral direita
    # sorriso de canto: dois pixels, subindo para a direita de quem olha
    g[20][13], g[20][14], g[20][15], g[20][16] = 'S', 's', 's', 'm'
    return [''.join(r) for r in g]

# corpo: 3 opções de roupa para o dono escolher (17/12, "ajuste a roupa"); a anterior está em melissa_v3.py
TOPO_ROUPA = [
    ".........KcOOsS",  # 22 gola, colarinho branco, pescoço
    ".....KKKKCcNOXX",  # 23 alto do ombro; nó da gravata
]
PUNHO = ["...KNNNK", "..KNNNNK", "..KoOoOK", "...KnNK"]   # sino preto caindo, babado branco recortado, luva

def com_punho(torsos):
    """Junta o punho (cols 0-7, na última linha 0-6) com o tronco de cada opção."""
    return [p + t for p, t in zip(PUNHO, torsos)]

PEITO_ABERTO = [
    "....KACCCCcNOXV",  # 24 manga bufante; gravata listrada em pé
    "...KAACCCCcNOXV",  # 25
    "...KACCCcCCcNXV",  # 26
    "...KCCCcCCCcNYN",  # 27 corpete preto com botões
    "...KCCcCCCCcNNN",  # 28
]
PERNAS = [
    "........KTTK...",  # meia-calça
    ".......KnDDDK..",  # botas com brilho no bico
]
LACO = [(7, 30, "KOOKOOK"), (7, 31, "KOoKoOK"), (8, 32, "KKOKK")]          # alças e nó
def ponta_laco(y0, y1):                                                       # ponta listrada caindo
    return [(8, y, "KOXOK") for y in range(y0, y1)] + [(8, y1, "KoXoK")]

ROUPAS = {
    # 1: fiel à arte, mais limpa: laço com ponta listrada, livro no peito, rosas na saia
    '1': (TOPO_ROUPA + PEITO_ABERTO + com_punho(["CCCcNYN", "CCCcNNN", "CCAKnnn", "CCAKNNNN"]) + [
        "..KCCCCCCAKNNNN",  # 33
        ".KCCCCCCAKnnnnn",  # 34 camada cinza
        ".KCCcCCAKNNNNNN",  # 35
        "KCCcCCAKNnNnNnN",  # 36 babado da barra
        "KKKKKKKKKKKKKKK",  # 37
    ] + PERNAS, LACO + ponta_laco(33, 36) + [
        (14, 33, "RF"), (14, 34, "rR"), (16, 35, "RF"), (16, 36, "rR"),
        (18, 27, "KKKKK"), (18, 28, "KnnOK"), (18, 29, "KnYOK"), (18, 30, "KnnOK"), (18, 31, "KKKKK"),
    ]),
    # 2: simples e elegante: casaco fechado no peito, cinto-corpete, saia preta lisa, laço pequeno
    '2': (TOPO_ROUPA + [
        "....KACCCCCCcOX",  # 24 só o colarinho e a gravata aparecem
        "...KAACCCCCCcOX",  # 25
        "...KACCCcCCCCCc",  # 26 casaco fecha no meio
        "...KCCCcNNNNYNN",  # 27 cinto-corpete preto com botões
        "...KCCcCNNNNYNN",  # 28
    ] + com_punho(["CCCCAKN", "CCCAKNN", "CCAKNNN", "CCAKNNNN"]) + [
        "..KCCCCCAKNNNNN",  # 33
        ".KCCCCCAKNNNNNN",  # 34
        ".KCcCCAKNNNNNNN",  # 35
        "KCcCCAKNnNnNnNn",  # 36 babado da barra
        "KKKKKKKKKKKKKKK",  # 37
    ] + PERNAS, [
        (9, 29, "KOKOK"), (10, 30, "KOK"), (10, 31, "KoK"),
    ]),
    # 3: casaco longo fechado até as botas, babado aparecendo só na barra
    '3': (TOPO_ROUPA + PEITO_ABERTO[:3] + [
        "...KCCCcCCCCCcY",  # 27 casaco fecha, botões no meio
        "...KCCcCCCCCCCc",  # 28
    ] + com_punho(["CCCCCCY", "CCCCCCc", "CCCCCCc", "CCCCCCCc"]) + [
        "..KCCCCcCCCCCCc",  # 33 vincos do casaco descendo
        ".KCCCCcCCCCCCCc",  # 34
        ".KCCcCcCCCCCCCc",  # 35
        "KCCcCcCCCCCcCCc",  # 36
        "KNnNnNnNnNnNnNn",  # 37 babado da saia aparecendo
        "KKKKKKKKKKKKKKK",  # 38
        ".......KnDDDK..",  # 39 só a ponta das botas
    ], LACO + ponta_laco(33, 37)),
}
ROUPA_ESCOLHIDA = '2'   # escolhida pelo dono em 17/12

FRENTE = [
    # rosa azul no cabelo
    (22, 3, "KKK"), (21, 4, "KFRRK"), (20, 5, "KFRrRK"), (20, 6, "KRrRr."), (21, 7, "KRRrK"), (22, 8, "KKK"),
    # broche de olho na lapela
    (19, 25, "YiY"),
]

PAL = {
    'K': '#1c1416',
    'W': '#fffaf3', 'L': '#f3e9dc', 'H': '#e0d1c2', 'h': '#c2ae9f', 'q': '#957f78',
    'N': '#29232c', 'n': '#463d4a',
    'S': '#fbe9de', 's': '#efcfc0', 'B': '#f4a9a6', 'm': '#a86762',
    'O': '#f6f2f8', 'o': '#d9d0e2', 'E': '#3e2b72', 'e': '#7a60c4', 'i': '#b8a2ef', 'w': '#ffffff',
    'C': '#2c52cc', 'c': '#1c3896', 'A': '#5a80ec',
    'X': '#1c1a20', 'V': '#f6f2f8', 'Y': '#cfd3dc', 'Z': '#f6f2f8', 'z': '#cfc8d4',
    'T': '#57535e', 'D': '#2e2a33', 'R': '#2f55d4', 'r': '#1b2f8c', 'F': '#7194f2',
}

def montar(roupa=None):
    linhas, extra = ROUPAS[roupa or ROUPA_ESCOLHIDA]
    tela = [['.'] * J.CW for _ in range(J.CH)]
    def pinta(x, y, s):
        for i, c in enumerate(s):
            X, Y = J.OX + x + i, J.OY + y
            if c != '.' and 0 <= X < J.CW and 0 <= Y < J.CH:
                tela[Y][X] = c
    for i, r in enumerate(linhas):
        pinta(0, 22 + i, J.espelha(r))
    for y, r in enumerate(cabeca()):
        pinta(0, y, r)
    for x, y, s in FRENTE + extra:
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
