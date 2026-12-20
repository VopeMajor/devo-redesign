# Chibi v3 (base = ref da menina gótica enviada pelo dono em 17/12): 44x64, cabeça redonda ~1/3 da altura.
# Desenho à mão, em camadas (cabelo de trás, corpo/rosto, roupa, cabelo da frente) para a personalização.
# Cada camada é escrita pela metade esquerda (22 colunas) e espelhada; ajustes assimétricos depois.
from PIL import Image
import sys
W, H = 44, 64

def M(rows, y0=0):
    g = ['.' * W] * H
    g = list(g)
    for i, r in enumerate(rows):
        assert len(r) == 22, (y0 + i, len(r), r)
        g[y0 + i] = r + r[::-1]
    return g

def put(g, y, x, s):
    g[y] = g[y][:x] + s + g[y][x + len(s):]

def compor(*camadas):
    out = ['.' * W for _ in range(H)]
    for c in camadas:
        for y in range(H):
            row = list(out[y])
            for x, ch in enumerate(c[y]):
                if ch != '.':
                    row[x] = ch
            out[y] = ''.join(row)
    return out

# ---------------------------------------------------------------- cabelo da frente: liso com franja reta
CAB_LISO_FRENTE = M([
"......................",  # 0
"..................KKKK",  # 1
"...............KKK3222",  # 2
"..............K3322222",  # 3
".............K33222211",  # 4
".............K33221122",  # 5
"............K433222222",  # 6
"............K433333333",  # 7
"............K443433343",  # 8
"...........K4443433343",  # 9
"...........K4443433433",  # 10
"...........K4434334433",  # 11
"...........K443435S433",  # 12
"...........K44545SS545",  # 13
"..........K4435.......",  # 14
"..........K443........",  # 15
"..........K443........",  # 16
"..........K434........",  # 17
"..........K434........",  # 18
"..........K434........",  # 19
"..........K434........",  # 20
"..........K44K........",  # 21
"..........K43K........",  # 22
"...........K4K........",  # 23
"...........KK.........",  # 24
])

def cab_liso_tras():
    g = ['.' * W for _ in range(H)]
    L = {12: 11, 13: 11, 14: 10, 15: 10, 16: 9, 17: 9, 18: 9, 19: 8, 20: 8, 21: 8, 22: 7, 23: 7, 24: 7, 25: 6, 26: 6,
         27: 6, 28: 5, 29: 5, 30: 5, 31: 5, 32: 4, 33: 4, 34: 4, 35: 4, 36: 4, 37: 3, 38: 3, 39: 3, 40: 3, 41: 3,
         42: 3, 43: 3, 44: 3, 45: 3}
    for y, l in L.items():
        row = ['.'] * 22
        row[l] = 'K'
        for x in range(l + 1, 18):
            d = x - l
            ch = '4' if d == 1 else ('3' if d < 5 else '4')
            if (x - l) in (3, 6) and y > 15:
                ch = '4'
            if d == 2 and y > 20:
                ch = '3'
            row[x] = ch
        r = ''.join(row)
        g[y] = r + r[::-1]
    # pontas em baixo
    pont = {46: "...K43K4K434K.........", 47: "....KK.K..KK.........."}
    for y, r in pont.items():
        g[y] = r + r[::-1]
    return g

# ---------------------------------------------------------------- corpo: rosto e pele
CORPO = M([
"............SSSSSSSSSS",  # 13 (sob a franja)
".............SSsssssss",  # 14 sombra da franja
".............SSkkkkkSS",  # 15 cílios
".............SSSEwEESS",  # 16
".............SSSewesSS",  # 17
".............SSSeiieSS",  # 18
".............SSbbSSSSS",  # 19
"..............KSSSSSSm",  # 20 boca
"...............KKKKKss",  # 21 queixo
], y0=13)
put(CORPO, 17, 19, 'e'); put(CORPO, 17, 24, 'e')

def olho_direito_igual(g):
    # olho direito com o brilho do mesmo lado (luz vindo da esquerda)
    put(g, 15, 23, 'kkkkk'); put(g, 15, 28, 'S')
    put(g, 16, 24, 'EwEE'); put(g, 17, 24, 'ewee'); put(g, 18, 24, 'eiie')
    return g
olho_direito_igual(CORPO)

# ---------------------------------------------------------------- roupa: vestido gótico
VESTIDO = M([
"...............KWWKRRr",  # 22
"...........KKKBBVWWRqr",  # 23
"..........KAABBBKVWKRq",  # 24
".........KAABBBBCKVWKr",  # 25
"........KAABBBCBCCKGKB",  # 26
"........KABBBBCBCBBBBB",  # 27
"........KABBBCBBCBBBGB",  # 28
"........KCBBBCKCBBBBBB",  # 29
".........KWWWWKKCBBBBB",  # 30
".........KSSSSKKCBBBGB",  # 31
".........KSSSsKKqqqqqq",  # 32
"..........KssK.KRrrrrr",  # 33
"...........KK.KRRrrqrr",  # 34
".............KRRrrqrrr",  # 35
"............KRRrrqrrrr",  # 36
"............KRrrrqrrrr",  # 37
"...........KRRrrqrrrrr",  # 38
"...........KRrrqrrrrrq",  # 39
"..........KRRrrqrrrrqr",  # 40
"..........KRrrqrrrrrqr",  # 41
".........KRRrrqrrrrqrr",  # 42
".........KRrrqrrrrrqrr",  # 43
"........KRRrrqrrrrqrrr",  # 44
"........KCBBBCBBBBCBBB",  # 45
".......KCBCBBCBCBBCBCB",  # 46
".......KBKBKBKBKBKBKBK",  # 47
"........KWVWWVWWVWWVWW",  # 48
".........KKVKKVKKVKKVK",  # 49
"..............KTTTKKTT",  # 50
"..............KTTtK.KT",  # 51
"..............KTTtK..K",  # 52
"..............KTTtK...",  # 53
"..............KTTtK...",  # 54
".............KDDDDK...",  # 55
"............KDAADDK...",  # 56
"............KDDDDDK...",  # 57
".............KKKKK....",  # 58
], y0=22)

PAL = {
    'K': '#170f14',
    # pele
    'S': '#fbe4d8', 's': '#efc1ae', 'b': '#f29b9b', 'm': '#b44a4a',
    # olhos
    'k': '#1c1018', 'E': '#5a1420', 'e': '#a8283a', 'i': '#e0606a', 'w': '#ffffff',
    # cabelo
    '1': '#f0e6ee', '2': '#d8c8d0', '3': '#b8a2ac', '4': '#8a7280', '5': '#5e4856',
    # roupa
    'A': '#4a4252', 'B': '#2a2430', 'C': '#1c1820', 'W': '#f4f0f2', 'V': '#c8bec6',
    'R': '#b0303e', 'r': '#86202e', 'q': '#5c1420', 'G': '#e0b050', 'T': '#2a2430', 't': '#1c1820',
    'D': '#221c26',
}

def render(g, pal, esc=6, fundo=(255, 255, 255)):
    im = Image.new('RGB', (W * esc, H * esc), fundo)
    px = im.load()
    for y, row in enumerate(g):
        for x, ch in enumerate(row):
            c = pal.get(ch)
            if c is None:
                continue
            c = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
            for dy in range(esc):
                for dx in range(esc):
                    px[x * esc + dx, y * esc + dy] = c
    return im

def jogadora():
    return compor(cab_liso_tras(), CORPO, VESTIDO, CAB_LISO_FRENTE)

if __name__ == '__main__':
    g = jogadora()
    im = render(g, PAL)
    ref = Image.open(sys.argv[2]) if len(sys.argv) > 2 else None
    if ref:
        tot = Image.new('RGB', (im.width + ref.width + 30, max(im.height, ref.height)), (255, 255, 255))
        tot.paste(ref, (0, 0)); tot.paste(im, (ref.width + 30, 0)); im = tot
    im.save(sys.argv[1] if len(sys.argv) > 1 else 'f1.png')
