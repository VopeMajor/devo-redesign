# Elenco no mesmo traço do menino aprovado (gen.py, v1.png): pixel à mão, cabeça redonda grande, sombra simples.
from PIL import Image
import sys
from gen import menino, PAL_BASE, CABELO

def Mw(rows, meio):
    """metade esquerda (meio+1 colunas, a última é o eixo) espelhada"""
    out = []
    for r in rows:
        assert len(r) == meio + 1, (len(r), r)
        out.append(r + r[:meio][::-1])
    return out

def over(g, y, x, s):
    g[y] = g[y][:x] + s + g[y][x + len(s):]

def render(g, pal, esc=12, fundo=None):
    w = max(len(r) for r in g); h = len(g)
    im = Image.new('RGBA', (w * esc, h * esc), (0, 0, 0, 0) if fundo is None else fundo)
    px = im.load()
    for y, row in enumerate(g):
        for x, ch in enumerate(row):
            c = pal.get(ch)
            if c is None:
                continue
            c = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
            for dy in range(esc):
                for dx in range(esc):
                    px[x * esc + dx, y * esc + dy] = c
    return im

# ------------------------------------------------------------------ jogadora (cabelo longo + franja, vestido)
jogadora = Mw([
"...............",  # 0
"...........KKKK",  # 1
".........KKHHHH",  # 2
".......KKHHHHHH",  # 3
"......KHHHHLLLL",  # 4
".....KHHHLLWWLL",  # 5
"....KHHHHHHHHHH",  # 6
"....KHHHHHHHHHH",  # 7
"...KHHhHHHHHHHH",  # 8
"...KHHhHHHHHHHH",  # 9
"...KHhHHHHHHHHH",  # 10
"..KHHhHHhHHhHHh",  # 11
"..KHhHHHhHHhHHh",  # 12
"..KHhHHHhHHhHHh",  # 13
"..KHhHHHhHHhHHh",  # 14
"..KHhHHhSShSShS",  # 15
"..KHhHHhKKKKSSS",  # 16
"..KHhHHHSEwESSS",  # 17
"..KHhHHHSeeeSSS",  # 18
"..KHhHHHBiiiSSS",  # 19
"..KHhHhHSSSSSSS",  # 20
"...KhHhHKKSSSSS",  # 21
"...KHhHhhhKCOOR",  # 22
"..KHHhHhhhKCRRr",  # 23
"..KHhHHhhKCCCqC",  # 24
"..KHhHhhKCCCCCC",  # 25
"..KHhHhKCCcCCCG",  # 26
".KHhHHKCCCcCCCC",  # 27
".KHhHHKOCCcCCCG",  # 28
".KHhHKSKKqqqqqq",  # 29
".KHhHKSSKRrrqrr",  # 30
".KHhHHKKRqrrqrr",  # 31
".KHhHKRRrqrrqrr",  # 32
".KhKKRrrrqrrqrr",  # 33
"...KRrqrrqrrqrr",  # 34
"...KRrqrrqrrqrr",  # 35
"...KOoOOoOOoOOo",  # 36
"....KKKKKKKTTtK",  # 37
"..........KDDDK",  # 38
"...........KKKK",  # 39
], 14)

PAL_J = dict(PAL_BASE)
PAL_J.update({'A': '#3d3746', 'O': '#f3f1f5', 'o': '#c9c7d3', 'R': '#a8283a', 'r': '#7e1c2c', 'q': '#561220',
              'T': '#25212b', 't': '#16141b', 'D': '#3d3746'})

# ------------------------------------------------------------------ Coruja (mesmo tamanho do jogador)
coruja = Mw([
"...............",  # 0
"...........KKKK",  # 1
".........KKLhLL",  # 2
".......KKhLLhLL",  # 3
"......KLhLLhLLh",  # 4
".....KhLLhLLhLL",  # 5
"....KhhhhhhhhhH",  # 6
"....KHHHHHHHHHH",  # 7
"...KHHHHHHHHHHH",  # 8
"...KHhHHHHHHHHH",  # 9
"...KHhHHHHHHHHH",  # 10
"..KHHhHHHHHHHhH",  # 11
"..KHhHHHHHHhSSS",  # 12
"..KHhHHHHHhSSSS",  # 13
"..KHhHHHHhSSSSS",  # 14
"..KHhHHHhSSSSSS",  # 15
"..KhHhHHKKKKSSS",  # 16
"..KSKhHHSEEESSS",  # 17
"..KSKhHHSewESSS",  # 18
"...KKhHHBiiiSSS",  # 19
"....KhHHSSSSSSS",  # 20
".....KHHKKSSSSm",  # 21
"......Kh..KOOOO",  # 22
"......Kh.KPPOOO",  # 23
"........KPPPOoO",  # 24
".......KPPPPOoG",  # 25
"......KPPPPpOoO",  # 26
".....KPPGPPpGPO",  # 27
".....KZYZZYZZYZ",  # 28
".....KSKNNnNNNN",  # 29
".....KSSKNnNNNG",  # 30
"......KSSKnNNNN",  # 31
".......KKNnNNNG",  # 32
".......KNNnNNNN",  # 33
".......KNnNNNNN",  # 34
"......KNNnNNNnN",  # 35
"......KNnNNNNnN",  # 36
"......KUNnNNNnN",  # 37
".......KKKKKDDK",  # 38
"...........KKKK",  # 39
], 14)
# mecha branca do lado esquerdo (de quem olha), da risca até o queixo
for y, x0, x1 in [(6,8,9),(7,7,8),(8,6,7),(9,6,7),(10,5,6),(11,5,6),(12,4,5),(13,4,5),(14,4,5),(15,4,5),(16,5,5),(17,5,5),(18,5,5),(19,5,5),(20,5,5)]:
    row = list(coruja[y])
    for x in range(x0, x1 + 1):
        if row[x] in 'Hh': row[x] = 'Z' if row[x] == 'H' else 'Y'
    coruja[y] = ''.join(row)
# mecha comprida do outro lado, caindo até o peito
for y, s_ in [(22,"Kh"),(23,"KhK"),(24,"KhhK"),(25,"KHhK"),(26,"KHhK"),(27,"KhK")]:
    over(coruja, y, 21, s_)
# brincos de lua (dourados) nas orelhas
over(coruja, 19, 3, "G"); over(coruja, 20, 3, "g"); over(coruja, 19, 25, "G"); over(coruja, 20, 25, "g")
over(coruja, 21, 13, "S"); over(coruja, 21, 15, "S")

PAL_C = dict(PAL_BASE)
PAL_C.update({'H': '#4a2e22', 'h': '#2e1c16', 'L': '#6e4632', 'W': '#8a5c40',
              'Z': '#f1edf0', 'Y': '#c4bcc4', 'O': '#f3f1f5', 'o': '#c9c7d3',
              'P': '#6a4030', 'p': '#48281e', 'G': '#e0b04a', 'g': '#a07428',
              'N': '#24483a', 'n': '#16302a', 'U': '#3c6c56', 'D': '#2a2430', 'm': '#c07a6a',
              'E': '#5a3010', 'e': '#b0701c', 'i': '#d89a34'})

# ------------------------------------------------------------------ Galo (mais alto e mais largo; cabeça do mesmo tamanho)
GW, GH = 33, 52
galo = ['.' * GW for _ in range(GH)]
for y in range(2, 22):                      # cabeça do menino (sem o topete), 2 colunas e 5 linhas para dentro
    galo[y + 5] = '..' + menino[y] + '..'
for y in range(5, 9):
    galo[y] = galo[y].replace('W', 'L')
def tri(g, pts, ch):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    for y in range(min(ys), max(ys) + 1):
        for x in range(min(xs), max(xs) + 1):
            # dentro do triângulo?
            def lado(a, b): return (b[0]-a[0])*(y+.5-a[1]) - (b[1]-a[1])*(x+.5-a[0])
            d = [lado(pts[i], pts[(i+1) % 3]) for i in range(3)]
            if all(v >= 0 for v in d) or all(v <= 0 for v in d):
                over(g, y, x, ch)
# espetos jogados para a direita (de quem olha)
for pts in [((6,13),(12,8),(8,3)), ((10,9),(17,7),(15,1)), ((15,8),(22,8),(23,0)), ((20,9),(27,12),(29,3)), ((24,12),(28,16),(31,8))]:
    tri(galo, pts, 'H')
# contorno automático do cabelo
def contorno(g):
    out = [list(r) for r in g]
    for y in range(len(g)):
        for x in range(len(g[0])):
            if g[y][x] == '.':
                viz = [(y+dy, x+dx) for dy, dx in ((1,0),(-1,0),(0,1),(0,-1))]
                if any(0 <= a < len(g) and 0 <= b < len(g[0]) and g[a][b] in 'HhLW' for a, b in viz):
                    out[y][x] = 'K'
    return [''.join(r) for r in out]
galo = contorno(galo)
# luz no lado esquerdo de cada espeto, sombra no direito
for y in range(GH):
    row = list(galo[y])
    for x in range(1, GW - 1):
        if row[x] == 'H' and row[x-1] == 'K' and y < 12: row[x] = 'L'
        elif row[x] == 'H' and row[x+1] == 'K' and y < 12: row[x] = 'h'
    galo[y] = ''.join(row)
# laterais raspadas (mais escuras) acima das orelhas
for y in range(17, 25):
    row = list(galo[y])
    for x in (5, 6, 7, 25, 26, 27):
        if row[x] in 'Hh': row[x] = 'u'
    galo[y] = ''.join(row)
# sobrancelhas firmes, olhos mais estreitos, meio sorriso
for x in (11, 12, 13): over(galo, 20, x, 'u')
for x in (19, 20, 21): over(galo, 20, x, 'u')
over(galo, 24, 11, 'SSS'); over(galo, 24, 19, 'SSS')       # olho com 2 linhas de íris (mais adulto)
over(galo, 23, 11, 'eEe'); over(galo, 23, 19, 'eEe')
over(galo, 22, 11, 'EwE'); over(galo, 22, 19, 'EwE')
over(galo, 25, 15, 'sm'); over(galo, 24, 17, 'm')
CORPO_G = Mw([
"..........KCKsSSS",  # 27 gola alta
"........KKCACKRsS",  # 28
".....KKKCCAACKRRs",  # 29
"...KCCCCCCCAACKRs",  # 30
"..KCAACCCCCCACKRs",  # 31
"..KCAACKCCCCCACKR",  # 32
"..KCAACKCCCCCCAKR",  # 33
"..KCAACKKCCCCCCKr",  # 34
"..KCAACK.KCCCCCKr",  # 35
"..KCAACK.KCCCCCKr",  # 36
"..KCAACK.KCCCCCCC",  # 37
"..KCCCCK.KCCCCCCC",  # 38
"..KAAAAK.KDDDDDGG",  # 39 punhos e cinto
"..KSSSSK.KccccccK",  # 40 mãos
"..KSSSsK.KccccccK",  # 41
"...KKKK..KccccccK",  # 42
".........KccccccK",  # 43
".........KcccccdK",  # 44
".........KcccccdK",  # 45
".........KcccccdK",  # 46
".........KcccccdK",  # 47
"........KDDDDDDDK",  # 48 botas
"........KDAADDDDK",  # 49
".........KKKKKKKK",  # 50
], 16)
for i, r in enumerate(CORPO_G):
    over(galo, 27 + i, 0, r)
over(galo, 32, 10, 'G'); over(galo, 33, 10, 'g')   # broche de galo
PAL_G = dict(PAL_BASE)
PAL_G.update({'H': '#b8321c', 'h': '#7a1e12', 'L': '#e2582e', 'W': '#f08a5a', 'u': '#4a1a14',
              'S': '#e8b48c', 's': '#c48a66', 'B': '#d88a78', 'm': '#7a3a30',
              'E': '#2e3a34', 'e': '#6a8478', 'i': '#9ab0a4',
              'A': '#3d3746', 'C': '#25212b', 'R': '#b0283a', 'r': '#7e1c2c', 'c': '#2c2734', 'd': '#1c1820',
              'D': '#2a1e1a', 'G': '#e0b04a', 'g': '#a07428'})

if __name__ == '__main__':
    tira = []
    for nome, cab in CABELO.items():
        p = dict(PAL_J); p.update(cab)
        tira.append(render(menino, p)); tira.append(render(jogadora, p))
    larg = sum(i.width for i in tira) + 24 * (len(tira) - 1)
    alt = max(i.height for i in tira)
    tot = Image.new('RGB', (larg, alt), (236, 232, 240))
    x = 0
    for i in tira:
        tot.paste(i, (x, alt - i.height), i); x += i.width + 24
    tot.save(sys.argv[1] if len(sys.argv) > 1 else 'l1.png')

def folha_elenco(saida, fundo=(236, 232, 240)):
    p = dict(PAL_J); p.update(CABELO['castanho'])
    figs = [render(menino, p), render(jogadora, dict(PAL_J, **CABELO['preto'])), render(coruja, PAL_C)]
    try:
        figs.append(render(galo, PAL_G))
    except NameError:
        pass
    alt = max(i.height for i in figs) + 24
    larg = sum(i.width for i in figs) + 40 * (len(figs) + 1)
    tot = Image.new('RGB', (larg, alt), fundo)
    x = 40
    for i in figs:
        tot.paste(i, (x, alt - 12 - i.height), i); x += i.width + 40
    tot.save(saida)


PELES = {'clara': {'S': '#fbe7de', 's': '#f1c6b6', 'B': '#f3a2a2'},
         'oliva': {'S': '#e9c39a', 's': '#cf9f78', 'B': '#e09484'},
         'morena': {'S': '#c98e64', 's': '#a8704c', 'B': '#c8705c'},
         'retinta': {'S': '#7a4c34', 's': '#5e3626', 'B': '#94503c'}}
OLHOS = {'castanho': {'E': '#2a1612', 'e': '#7a3f26', 'i': '#c4804c'},
         'vinho': {'E': '#3a0e18', 'e': '#8c2034', 'i': '#d0606a'},
         'verde': {'E': '#1c2e26', 'e': '#3e7058', 'i': '#86b49a'},
         'cinza': {'E': '#22222c', 'e': '#5a5a6c', 'i': '#a4a4b8'}}
CABELO2 = dict(CABELO)
CABELO2.update({'platinado': {'H': '#d8d2dc', 'h': '#a8a0b0', 'L': '#ece8f0', 'W': '#ffffff'},
                'vinho': {'H': '#6a1e2c', 'h': '#45121c', 'L': '#8c2c3c', 'W': '#b8505c'}})

def folha_personalizacao(saida):
    combos = [(menino, 'castanho', 'clara', 'castanho'), (jogadora, 'preto', 'clara', 'vinho'),
              (menino, 'platinado', 'oliva', 'cinza'), (jogadora, 'ruivo', 'morena', 'verde'),
              (menino, 'vinho', 'retinta', 'castanho'), (jogadora, 'platinado', 'retinta', 'vinho'),
              (menino, 'preto', 'morena', 'verde'), (jogadora, 'castanho', 'oliva', 'cinza')]
    figs = []
    for g, c, p, o in combos:
        pal = dict(PAL_J); pal.update(CABELO2[c]); pal.update(PELES[p]); pal.update(OLHOS[o])
        figs.append(render(g, pal, esc=8))
    alt = max(i.height for i in figs) + 24
    larg = sum(i.width for i in figs) + 28 * (len(figs) + 1)
    tot = Image.new('RGB', (larg, alt), (236, 232, 240))
    x = 28
    for i in figs:
        tot.paste(i, (x, alt - 12 - i.height), i); x += i.width + 28
    tot.save(saida)
