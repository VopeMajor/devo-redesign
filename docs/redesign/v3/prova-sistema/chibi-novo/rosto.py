# Opções de rosto do jogador (DEVO v3). O rosto original do menino aprovado é a opção "doce".
# Cada opção é um bloco do rosto (colunas 8..20 da grade de 29) escrito à mão; '.' mantém a base.
from PIL import Image
from linha1 import menino, jogadora, render, over, PAL_J, PELES, OLHOS, CABELO2

X0 = 8  # primeira coluna do bloco do rosto

OLHO_FORMAS = {
    'doce': {  # o original aprovado
        16: "KKKK.....KKKK",
        17: "SEwES...SEwES",
        18: "SeeeS...SeeeS",
        19: "BiiiS...SiiiB",
    },
    'brilho': {  # grande, 4x4, brilho duplo e faísca
        16: "KKKKK...KKKKK",
        17: "KEwEE...EwEEK",
        18: "SeweE...eweeS",
        19: "Seeie...eeieS",
        20: "BSiiS...SiiSB",
    },
    'afiado': {  # amêndoa, canto de fora puxado, íris em 2 linhas
        16: "KKKKS...SKKKK",
        17: "KEwES...SEwEK",
        18: "SeeKS...SKeeS",
        19: "SSSSS...SSSSS",
    },
    'sereno': {  # pálpebra baixa, calmo
        16: "SSSSS...SSSSS",
        17: "KKKKS...SKKKK",
        18: "SEwES...SEwES",
        19: "BeeeS...SeeeB",
    },
    'redondo': {  # olho redondo com branco, ar curioso
        16: "SKKKS...SKKKS",
        17: "KoEwK...KEwoK",
        18: "KoeeK...KeeoK",
        19: "BKKKS...SKKKB",
    },
}

OLHO_FORMAS['fechado'] = {   # fechado tranquilo
    16: "SSSSS...SSSSS",
    17: "KSSKS...SKSSK",
    18: "SKKSS...SSKKS",
    19: "SSSSS...SSSSS",
}
OLHO_FORMAS['feliz'] = {     # sorrindo de olho fechado
    16: "SSSSS...SSSSS",
    17: "SKKSS...SSKKS",
    18: "KSSKS...SKSSK",
    19: "SSSSS...SSSSS",
}
OLHO_FORMAS['piscando'] = {  # um aberto, um fechado
    16: "KKKK.....SSSS",
    17: "SEwES...SSKKS",
    18: "SeeeS...SKSSK",
    19: "SiiiS...SSSSS",
}

BOCAS = {
    'nenhuma': [],
    'ponto': [(14, 0, 'm')],
    'sorriso': [(13, 0, 'm'), (14, 1, 'm'), (15, 0, 'm')],
    'aberta': [(13, 0, 'n'), (14, 0, 'n'), (13, 1, 'b'), (14, 1, 'b')],
    'seria': [(13, 0, 'm'), (14, 0, 'm')],
    'canto': [(13, 0, 'm'), (14, 0, 'm'), (15, -1, 'm')],
}
LINHA_BOCA = {'doce': 20, 'brilho': 21, 'afiado': 20, 'sereno': 20, 'redondo': 20, 'fechado': 20, 'feliz': 20, 'piscando': 20}
LINHA_BLUSH = {'doce': 19, 'brilho': 20, 'afiado': 19, 'sereno': 19, 'redondo': 19, 'fechado': 19, 'feliz': 19, 'piscando': 19}

def limpar_rosto(g):
    g = list(g)
    for y in range(16, 21):
        row = list(g[y])
        for x in range(8, 21):
            if row[x] in 'KEewiBS' and not (y == 16 and x == 14):
                row[x] = 'S'
        g[y] = ''.join(row)
    return g

def rosto(g, olhos='doce', boca='nenhuma', queixo='redondo', sardas=False, blush='suave'):
    g = limpar_rosto(g)
    for y, s_ in OLHO_FORMAS[olhos].items():
        for i, ch in enumerate(s_):
            if ch != '.':
                over(g, y, X0 + i, 'S' if ch == 'B' else ch)
    by = LINHA_BOCA[olhos]
    for x, dy, ch in BOCAS[boca]:
        over(g, by + dy, x, ch)
    bl = LINHA_BLUSH[olhos]
    if blush == 'suave':
        over(g, bl, 8, 'B'); over(g, bl, 20, 'B')
    elif blush == 'forte':
        over(g, bl, 8, 'B'); over(g, bl, 20, 'B')
        if bl + 1 <= 20:
            over(g, bl + 1, 8, 'BB'); over(g, bl + 1, 19, 'BB')
    if queixo == 'fino':
        over(g, 21, 10, 'K'); over(g, 21, 18, 'K')
    return g

def _linha(*pts, ch='K'):
    return [(x, y, ch) for x, y in pts]

# extras do rosto (por cima de tudo, em coordenadas da cabeça)
EXTRAS = {
    'sardas': _linha((8, 20), (10, 20), (18, 20), (20, 20), (9, 19), (19, 19), ch='f'),
    'pinta': [(18, 20, 'z')],
    'cicatriz': [(18, y, 'y') for y in range(15, 21)],
    'oculos': (_linha(*[(x, 15) for x in range(8, 12)], *[(x, 15) for x in range(17, 21)],
                      *[(x, 20) for x in range(8, 12)], *[(x, 20) for x in range(17, 21)],
                      *[(7, y) for y in range(16, 20)], *[(12, y) for y in range(16, 20)],
                      *[(16, y) for y in range(16, 20)], *[(21, y) for y in range(16, 20)],
                      (13, 17), (14, 17), (15, 17), (5, 16), (6, 16), (22, 16), (23, 16), ch='Q')
               + [(8, 16, 'o'), (17, 16, 'o')]),
    'tapa-olho': ([(x, 16, 'K') for x in range(16, 21)] + [(16, 17, 'K'), (17, 17, 'C'), (18, 17, 'A'), (19, 17, 'C'), (20, 17, 'K')]
                  + [(16, 18, 'K'), (17, 18, 'C'), (18, 18, 'C'), (19, 18, 'C'), (20, 18, 'K')] + [(17, 19, 'K'), (18, 19, 'K'), (19, 19, 'K')]
                  + _linha((15, 15), (14, 14), (13, 13), (12, 12), (11, 11), (10, 10), (9, 9), (8, 8), (21, 17), (22, 17), (23, 16), (24, 16))),
    'brinco': [(3, 19, 'G'), (3, 20, 'g'), (25, 19, 'G'), (25, 20, 'g')],
    # barbas (cor do cabelo)
    'barba rala': [(x, 21, 'v') for x in range(10, 19)] + [(8, 20, 'v'), (9, 20, 'v'), (19, 20, 'v'), (20, 20, 'v'), (13, 22, 'v'), (14, 22, 'v'), (15, 22, 'v')],
    'bigode': [(12, 20, 'h'), (13, 20, 'H'), (14, 20, 'L'), (15, 20, 'H'), (16, 20, 'h'), (11, 21, 'h'), (17, 21, 'h'), (14, 21, 'm')],
    'cavanhaque': [(12, 20, 'h'), (16, 20, 'h'), (13, 21, 'H'), (14, 21, 'L'), (15, 21, 'H'), (12, 22, 'K'), (13, 22, 'H'), (14, 22, 'H'),
                   (15, 22, 'h'), (16, 22, 'K'), (13, 23, 'K'), (14, 23, 'h'), (15, 23, 'K'), (14, 24, 'K')],
    'barba cheia': ([(8, 19, 'h'), (20, 19, 'h')]
                    + [(x, 20, c) for x, c in zip(range(8, 21), "HHHhhhhhhhHHH")]
                    + [(x, 21, c) for x, c in zip(range(7, 22), "KHHHHHnnnHHHHhK")]
                    + [(x, 22, c) for x, c in zip(range(8, 21), "KHHLHHHHHHhhK")]
                    + [(x, 23, c) for x, c in zip(range(10, 19), "KhHHHHHhK")]
                    + [(x, 24, c) for x, c in zip(range(11, 18), "KKhhhKK")]
                    + [(x, 25, 'K') for x in range(13, 16)]),
}

PAL_R = dict(PAL_J)
PAL_R.update({'o': '#ffffff', 'n': '#6e3a3a', 'b': '#d88a86', 'm': '#9a4a44', 'Q': '#c39a4a', 'z': '#5a2e24',
              'A': '#3d3746', 'C': '#25212b', 'G': '#dba63f', 'g': '#9a7028'})

def recorte(im, esc, y0, y1):
    return im.crop((0, y0 * esc, im.width, y1 * esc))

def folha(saida, base=menino, cabelo='castanho', pele='clara', olho='castanho', esc=12):
    pal = dict(PAL_R); pal.update(CABELO2[cabelo]); pal.update(PELES[pele]); pal.update(OLHOS[olho])
    linhas = []
    for nome in OLHO_FORMAS:
        fila = []
        for b in ('nenhuma', 'ponto', 'sorriso', 'aberta', 'seria', 'canto'):
            fila.append(recorte(render(rosto(base, nome, b), pal, esc), esc, 1, 24))
        linhas.append(fila)
    w = fila[0].width; h = fila[0].height; gap = 16
    tot = Image.new('RGB', (6 * (w + gap) + gap, len(linhas) * (h + gap) + gap), (236, 232, 240))
    for j, fila in enumerate(linhas):
        for i, im in enumerate(fila):
            tot.paste(im, (gap + i * (w + gap), gap + j * (h + gap)), im)
    tot.save(saida)

if __name__ == '__main__':
    folha('rostos-v1.png')
