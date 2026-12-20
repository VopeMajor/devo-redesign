# Jogador do DEVO v3 montado em partes: corte (cabeça + cabelo de trás + enfeites), rosto, roupa, cores.
# Traço do menino aprovado (v1.png). Tela 37x44: a figura fica em (4,4) para caber coque e chiquinhas.
from PIL import Image
import linha1 as L
from linha1 import menino, jogadora, render, PELES, OLHOS, CABELO2
import rosto as R

CW, CH, OX, OY = 37, 44, 4, 4

def espelha(meia):
    return meia + meia[:-1][::-1]

def troca(row, x, s):
    return row[:x] + s + row[x + len(s):]

# ------------------------------------------------------------------ cabeças (linhas 0..21, 29 colunas)
def cabeca_limpa():
    """menino sem o topete torto (para o coque)"""
    g = list(menino[:22])
    g[1] = troca(g[1], 18, '....')
    g[2] = troca(g[2], 18, 'KK..')
    g[3] = troca(g[3], 20, 'KK')
    g[6] = troca(g[6], 24, 'K.')
    return g

CABECAS = {
    'curto': list(menino[:22]),
    'longo': list(jogadora[:22]),
    'coque': cabeca_limpa(),
    'chiquinhas': cabeca_limpa(),
}
ch = list(jogadora[:22])
ch[21] = espelha("..KHhHhHKKSSSSS")
CABECAS['chanel'] = ch

# ------------------------------------------------------------------ partes de trás e da frente de cada corte
# formato: lista de (x, y, texto) em coordenadas da cabeça (x pode ser negativo, até -4)
def meia_camada(linhas, x0=0):
    """linhas: {y: meia-linha a partir de x0}; devolve itens espelhados"""
    itens = []
    for y, s in linhas.items():
        itens.append((x0, y, s))
        espelho = s[::-1]
        itens.append((28 - (x0 + len(s) - 1), y, espelho))
    return itens

def tras_longo():
    inicio = {22: 10, 23: 10, 24: 9, 25: 8, 26: 7, 27: 6, 28: 6, 29: 5, 30: 5, 31: 6, 32: 5, 33: 4, 34: 3, 35: 3}
    linhas = {}
    for y, x in inicio.items():
        linhas[y] = jogadora[y][:x].replace('.', '.') + 'h' * max(0, 11 - x)
    return meia_camada(linhas)

TRAS = {
    'curto': [],
    'longo': tras_longo(),
    'chanel': meia_camada({22: "..KhHhHhK", 23: "...KKKKK."}),
    'coque': [],
    'chiquinhas': meia_camada({
        9: "...KHHK.", 10: "..KHHhHK", 11: ".KHHhHHK", 12: ".KHhHHHK", 13: "KHHhHHK.", 14: "KHhHHhK.",
        15: "KHhHHhK.", 16: "KHhHhK..", 17: "KHhHhK..", 18: "KhHhHK..", 19: "KhHhHK..", 20: ".KhHhK..",
        21: ".KhHhK..", 22: ".KhHK...", 23: "..KhHK..", 24: "..KhHK..", 25: "..KhK...", 26: "...KhK..",
        27: "...KK...",
    }, x0=-4),
}

FRENTE = {
    'curto': [(6, 22, 'Kh'), (6, 23, 'Kh'), (7, 24, 'h'), (21, 22, 'hK'), (21, 23, 'hK'), (21, 24, 'h')],
    'longo': [],
    'chanel': [],
    'coque': meia_camada({-4: "...KK", -3: ".KKHL", -2: "KHHLL", -1: "KHhHH", 0: "KhhHh", 1: ".Khhh"}, x0=10)
             + [(18, -3, 'G'), (19, -4, 'G'), (9, -1, 'g')],
    'chiquinhas': meia_camada({7: "KK.KK", 8: "KAKAK", 9: "KCACK", 10: ".KKK."}, x0=-1),
}
# no coque a parte do meio do coque precisa ser única (a meia-linha tem 5 colunas, x 10..14)

# ------------------------------------------------------------------ roupas (linhas 22..39)
def sem_cabelo_casaca():
    g = [list(r) for r in menino[22:40]]
    for y in range(3):
        for x in (6, 7, 21, 22):
            g[y][x] = '.'
    return [''.join(r) for r in g]

ROUPAS = {
    'casaca': sem_cabelo_casaca(),
    'vestido': [espelha(r) for r in [
        "..........KCOOR", "..........KCRRr", ".........KCCCqC", "........KCCCCCC", ".......KCCcCCCG",
        "......KCCCcCCCC", "......KOCCcCCCG", ".....KSKKqqqqqq", ".....KSSKRrrqrr", "......KKRqrrqrr",
        ".....KRRrqrrqrr", "....KRrrrqrrqrr", "...KRrqrrqrrqrr", "...KRrqrrqrrqrr", "...KOoOOoOOoOOo",
        "....KKKKKKKTTtK", "..........KDDDK", "...........KKKK"]],
}

# ------------------------------------------------------------------ montagem
def montar(corte='curto', roupa='casaca', olhos='doce', boca='nenhuma', queixo='redondo', sardas=False, blush='suave', extras=()):
    tela = [['.'] * CW for _ in range(CH)]
    def pinta(x, y, s):
        for i, c in enumerate(s):
            X, Y = OX + x + i, OY + y
            if c != '.' and 0 <= X < CW and 0 <= Y < CH:
                tela[Y][X] = c
    for x, y, s in TRAS[corte]:
        pinta(x, y, s)
    for i, r in enumerate(ROUPAS[roupa]):
        pinta(0, 22 + i, r)
    cab = R.rosto(CABECAS[corte], olhos, boca, queixo, blush=blush)
    for y, r in enumerate(cab):
        pinta(0, y, r)
    for x, y, s in FRENTE[corte]:
        pinta(x, y, s)
    orelha_livre = cab[17][3] == 'S'
    for e in extras:
        for x, y, c in R.EXTRAS[e]:
            if e == 'brinco' and not orelha_livre:
                continue
            pinta(x, y, c)
    return [''.join(r) for r in tela]

def paleta(cabelo='castanho', pele='clara', olho='castanho'):
    p = dict(R.PAL_R); p.update(CABELO2[cabelo]); p.update(PELES[pele]); p.update(OLHOS[olho])
    def mix(a, b, t):
        a = [int(a[i:i+2], 16) for i in (1, 3, 5)]; b = [int(b[i:i+2], 16) for i in (1, 3, 5)]
        return '#' + ''.join('%02x' % round(a[k] + (b[k] - a[k]) * t) for k in range(3))
    p['u'] = mix(p['h'], p['S'], 0.35)   # lateral raspada: fio curto deixando a pele aparecer
    p['v'] = mix(p['h'], p['S'], 0.55)   # barba rala
    p['f'] = mix(p['S'], '#7a3e26', 0.45)  # sardas
    p['y'] = mix(p['S'], '#8a3a3a', 0.5)   # cicatriz
    return p

def tira(saida, figuras, esc=8, fundo=(236, 232, 240), gap=20):
    ims = [render(g, p, esc) for g, p in figuras]
    tot = Image.new('RGB', (sum(i.width for i in ims) + gap * (len(ims) + 1), ims[0].height + 2 * gap), fundo)
    x = gap
    for i in ims:
        tot.paste(i, (x, gap), i); x += i.width + gap
    tot.save(saida)

if __name__ == '__main__':
    figs = []
    for corte, roupa, cab in [('curto', 'casaca', 'castanho'), ('longo', 'vestido', 'preto'), ('chanel', 'vestido', 'ruivo'),
                              ('coque', 'casaca', 'platinado'), ('chiquinhas', 'vestido', 'vinho')]:
        figs.append((montar(corte, roupa), paleta(cab)))
    tira('cortes-v1.png', figs)

def cabecas(saida, figuras, esc=12, y0=2, y1=31, por_linha=6, fundo=(236, 232, 240), gap=16, legendas=None):
    ims = [render(g, p, esc).crop((0, y0 * esc, CW * esc, y1 * esc)) for g, p in figuras]
    w, h = ims[0].width, ims[0].height
    linhas = (len(ims) + por_linha - 1) // por_linha
    tot = Image.new('RGB', (por_linha * (w + gap) + gap, linhas * (h + gap) + gap), fundo)
    for k, im in enumerate(ims):
        i, j = k % por_linha, k // por_linha
        tot.paste(im, (gap + i * (w + gap), gap + j * (h + gap)), im)
    tot.save(saida)
