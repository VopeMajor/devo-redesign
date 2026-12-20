# Jogador(a) em camadas: corpo -> roupa -> rosto -> cabelo. Tela 57x56, centro x=28, pés em y=53.
from motor import Tela, rampa, mix, VAZIO
W, H, CX = 57, 56, 28

# ---------------- paletas de personalização ----------------
PELES = {'porcelana': '#fbe9e2', 'clara': '#f7dccd', 'rosada': '#f4cfc2', 'oliva': '#e2c29a',
         'dourada': '#e8b98c', 'morena': '#c98e64', 'escura': '#9a6446', 'retinta': '#6e4532'}
CABELOS = {'preto': '#2c2630', 'castanho': '#6e4431', 'ruivo': '#a83a26', 'platinado': '#e6dccb',
           'vinho': '#6a1f2e', 'azul_noite': '#25304e', 'rosa_antigo': '#c98a92', 'mel': '#c08a45'}
OLHOS = {'castanho': '#7a4a2c', 'vermelho': '#a8243a', 'verde': '#3f7d55', 'azul': '#3a64a8',
         'dourado': '#c9922e', 'cinza': '#6c7280', 'violeta_nao': None}

def rampas(o):
    pele = o.get('pele', 'clara'); cab = CABELOS[o.get('cabelo', 'preto')]; olho = OLHOS[o.get('olho', 'castanho')]
    P = PELES[pele]
    R = {
        'K': '#1a1218',
        'pele': [mix(P, '#ffffff', .35), mix(P, '#ffffff', .15), P, mix(P, '#b4566a', .28), mix(P, '#7a2c44', .42)],
        'rubor': [mix(P, '#ff7a8a', .45)]*5,
        'olhoK': '#1a1218', 'olhoE': mix(olho, '#120a10', .55), 'olho': olho, 'olhoL': mix(olho, '#fff0d8', .45), 'brilho': '#ffffff',
        'boca': mix(P, '#8a2c3c', .45),
        'cab': rampa(cab, '#fff6e6', '#120c16', (.42, .2, 0, .35, .6)),
        'cabA': rampa(cab, '#fff6e6', '#120c16', (.42, .2, 0, .35, .6)),
        'cab2': rampa(cab, '#fff6e6', '#120c16', (.42, .2, 0, .35, .6)),
        'cabB': rampa(cab, '#fff6e6', '#120c16', (.42, .2, 0, .35, .6)),
    }
    return R

# ---------------- corpo base ----------------
ROSTO = {13: 7, 14: 9, 15: 10, 16: 10, 17: 10, 18: 10, 19: 10, 20: 10, 21: 10, 22: 9, 23: 8, 24: 6, 25: 3}

def corpo(t):
    for y, hw in ROSTO.items():
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'pele')
    # pescoço
    t.ret(CX-2, 26, CX+2, 27, 'pele')
    # mãos (as roupas desenham as mangas por cima e deixam a mão)
    for sx in (-1, 1):
        t.ret(CX+sx*9-1, 36, CX+sx*9, 37, 'pele') if sx < 0 else t.ret(CX+9, 36, CX+10, 37, 'pele')
    # pernas
    for x0 in (CX-3, CX+2):
        t.ret(x0, 44, x0+1, 51, 'pele')

def rosto(t, o):
    exp = o.get('olhos', 'abertos')
    for lado in (-1, 1):
        xs = list(range(CX-8, CX-3)) if lado < 0 else list(range(CX+4, CX+9))
        xo = xs[0] if lado < 0 else xs[-1]; xi = xs[-1] if lado < 0 else xs[0]
        if exp == 'fechados':
            for x in xs: t.p(x, 20, 'olhoK', fixo=True)
            t.p(xo, 19, 'olhoK', fixo=True)
            for x in (xo, xo - lado): t.p(x, 22, 'rubor', fixo=True)
            continue
        # cílio: linha grossa em cima, rabinho para fora e para baixo
        for x in xs: t.p(x, 18, 'olhoK', fixo=True)
        t.p(xo + lado, 18, 'olhoK', fixo=True); t.p(xo + lado, 19, 'olhoK', fixo=True)
        t.p(xi - lado, 18, 'pele', 0, False)
        # íris 5x3 (escura em cima -> clara embaixo), cantos arredondados
        for x in xs:
            t.p(x, 19, 'olhoE', fixo=True); t.p(x, 20, 'olho', fixo=True); t.p(x, 21, 'olhoL', fixo=True)
        t.p(xo, 20, 'olhoE', fixo=True); t.p(xi, 20, 'olhoE', fixo=True)
        t.p(xo, 21, 'pele', -1, True); t.p(xi, 21, 'pele', 0, False)
        # brilho 2 px (lado da luz) e um ponto pequeno embaixo
        t.p(xs[1], 19, 'brilho', fixo=True); t.p(xs[1], 20, 'brilho', fixo=True)
        t.p(xs[3], 21, 'brilho', fixo=True)
        # rubor
        for x in (xo, xo - lado): t.p(x, 23, 'rubor', fixo=True)
    t.p(CX, 24, 'boca', fixo=True)

# ---------------- cabelo: cachos (tranças em parafuso) ----------------
def cabelo_cachos_tras(t):
    # cachos: 4 voltas para cada lado, abrindo para fora e descendo
    voltas = [((12.8, 17.6), 4.3, 3.6), ((10.0, 23.2), 4.2, 3.4), ((8.6, 28.6), 4.0, 3.3), ((7.6, 33.8), 3.8, 3.2), ((7.2, 38.8), 3.4, 3.0), ((7.4, 43.2), 2.6, 2.5)]
    for k, ((cx, cy), rx, ry) in enumerate(voltas):
        mat = 'cabA' if k % 2 == 0 else 'cabB'
        for lado in (0, 1):
            x = cx if lado == 0 else 2*CX - cx
            t.elipse(x, cy, rx, ry, mat)
    # cachinho de dentro, perto da bochecha
    for x in (15.2, 2*CX-15.2):
        t.elipse(x, 24.2, 2.4, 3.2, 'cabB')

def cabelo_cachos_frente(t):
    # massa da cabeça
    t.elipse(CX, 12.8, 16.8, 11.6, 'cab')
    t.elipse(CX, 15.5, 17.6, 8.6, 'cab')
    # mechas laterais (hime) caindo ao lado do rosto
    for lado in (-1, 1):
        for y in range(16, 28):
            w = 3 if y < 24 else (2 if y < 27 else 1)
            for i in range(w):
                x = CX + lado*(11 - i) if True else 0
                t.p(CX + lado*(11 + 0) - lado*i, y, 'cab')
    # abre o rosto: franja reta com a risca no meio
    franja = {15: 0, 16: 0, 17: 0}  # placeholder
    for y in range(17, 26):
        hw = ROSTO.get(y, 0)
        for x in range(CX-hw, CX+hw+1):
            if abs(x-CX) <= 8 or y >= 18:
                if abs(x - CX) <= hw - (1 if y >= 18 else 0):
                    t.p(x, y, 'pele')
    # franja: borda de baixo em y=16/17 com pontas, risca no meio subindo
    for x in range(CX-9, CX+10):
        d = abs(x-CX)
        fundo = 16 if d in (0, 1) else (17 if d % 4 != 2 else 18)
        for y in range(fundo+1, 18):
            if t.get(x, y) == 'cab': t.p(x, y, 'pele')
        if fundo == 18: t.p(x, 17, 'cab')
    t.p(CX, 16, 'pele'); t.p(CX-1, 16, 'pele'); t.p(CX+1, 16, 'pele'); t.p(CX, 15, 'pele')

def detalhe_cabelo(t):
    """fios, anel de brilho em dois arcos, dobra e brilho dos cachos"""
    for lado in (-1, 1):
        for d in range(3, 12):
            x = CX + lado*d
            y = 6 + (d*d)//26
            if d in (6, 10): continue
            if t.get(x, y) == 'cab': t.t[y][x] = 2 if 4 <= d <= 8 else 1
            if t.get(x, y+1) == 'cab' and d < 9: t.t[y+1][x] = 1
    # fios da franja
    for x0 in (CX-8, CX-4, CX+4, CX+8):
        for y in range(10, 17):
            x = x0 + (0 if y < 13 else (1 if x0 < CX else -1))
            if t.get(x, y) == 'cab' and t.t[y][x] < 1: t.t[y][x] = -1
    # sombra embaixo da franja
    for x in range(CX-11, CX+12):
        for y in range(13, 20):
            if t.get(x, y) == 'cab' and t.get(x, y+1) == 'pele': t.t[y][x] = -2
    # cachos: dobra escura na divisa e brilho no alto de cada volta
    C = ('cabA', 'cabB')
    for y in range(t.h):
        for x in range(t.w):
            m = t.get(x, y)
            if m not in C: continue
            if t.get(x, y+1) in C and t.get(x, y+1) != m: t.t[y][x] = -2
            elif t.get(x, y-1) != m and t.get(x, y-2) != m and t.get(x+ (1 if x < CX else -1), y) == m: t.t[y][x] = 1
            if t.get(x, y-1) != m and t.get(x-1 if x < CX else x+1, y) != m and t.get(x, y+1) == m: t.t[y][x] = 2

# ---------------- roupa: vestido gótico ----------------
def roupa_vestido(t):
    # corpete
    for y in range(26, 34):
        hw = 3 + (y-26)//2
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'tec')
    # mangas bufantes + braço
    for lado in (-1, 1):
        t.elipse(CX + lado*5.5, 29.2, 2.8, 2.6, 'tecB')
        for y in range(30, 36):
            x0 = CX + lado*(6 + (y-30)//3)
            t.p(x0, y, 'tecB'); t.p(x0 + lado, y, 'tecB')
        for y in range(30, 36):
            x0 = CX + lado*(6 + (y-30)//3)
            xf = x0 + lado
            t.p(xf if lado < 0 else x0, y, 'tecB', 1, True)
            xd = x0 - lado
            if t.get(xd, y) == 'tec': t.p(xd, y, 'tec', -2, True)
        # punho de renda
        t.p(CX + lado*8, 35, 'renda'); t.p(CX + lado*9, 35, 'renda')
    # saia em sino
    for y in range(34, 45):
        hw = 6 + int((y-34)*0.62) + (1 if y > 41 else 0)
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'tec')
    # babado vinho e renda na barra
    for x in range(CX-13, CX+14):
        if t.get(x, 43) == 'tec': t.p(x, 43, 'vinho')
        if t.get(x, 44) == 'tec': t.p(x, 44, 'renda', 1 if x % 2 else -1, True)
    # dobras da saia (sombras verticais) e faixa na cintura
    for dx in (-8, -4, 0, 4, 8):
        for y in range(37 + abs(dx)//4, 43):
            x = CX + dx + (dx//4)*((y-37)//3)//2
            if t.get(x, y) == 'tec': t.p(x, y, 'tec', -1, True)
            if t.get(x-1, y) == 'tec' and y > 38: t.p(x-1, y, 'tec', 1, True)
    for x in range(CX-6, CX+7):
        if t.get(x, 33) == 'tec': t.p(x, 33, 'vinho', 0 if x < CX else -1, True)
    # gola de renda e broche
    for x in range(CX-4, CX+5): t.p(x, 26, 'renda', 1 if x < CX else 0, True)
    for x in range(CX-3, CX+4): t.p(x, 27, 'renda', -1, True)
    t.p(CX, 27, 'vinho', 1, True); t.p(CX, 28, 'vinho', -1, True)
    # meias listradas e sapatos
    for x0 in (CX-3, CX+2):
        for y in range(45, 52):
            for x in (x0, x0+1): t.p(x, y, 'meia', 1 if y % 2 else -1, True)
        t.ret(x0-1 if x0 < CX else x0, 52, x0+1 if x0 < CX else x0+2, 52, 'sap')

def rampas_vestido(R, o):
    tec = o.get('tecido', '#26222c')
    R['tec'] = rampa(tec, '#c8c0d8', '#05040a', (.3, .14, 0, .38, .6))
    R['tecB'] = R['tec']
    R['renda'] = ['#ffffff', '#f2eef4', '#dcd4e0', '#b8aec0', '#8c8296']
    R['vinho'] = rampa('#7a1a2c', '#ffb0a0', '#1a0408')
    R['meia'] = ['#5a5262', '#4a4252', '#3a3442', '#1c1820', '#141018']
    R['sap'] = rampa('#1c1820', '#a090a8', '#000000')

def tiara(t):
    # touca de renda: faixa curva no alto da cabeça, recortada em arcos
    for x in range(CX-12, CX+13):
        d = abs(x-CX)
        y = 3 + (d*d)//34
        t.p(x, y, 'renda', 0); t.p(x, y+1, 'renda', -1, True)
        if d % 3 == 0: t.p(x, y-1, 'renda', 1, True)
    # rosa vinho do lado esquerdo e laços nos cachos
    t.elipse(CX-11.5, 7.5, 2.2, 2.0, 'vinho')
    t.p(CX-12, 7, 'vinho', 2, True); t.p(CX-11, 8, 'vinho', -2, True)
    for lado in (-1, 1):
        x = CX + lado*14
        t.p(x, 11, 'vinho', 1, True); t.p(x+lado, 11, 'vinho', 0, True); t.p(x-lado, 12, 'vinho', -1, True); t.p(x+lado*2, 12, 'vinho', -1, True)

# ---------------- cabelo curto bagunçado (ref. 21) ----------------
def mechas(t, lista, mats=('cab', 'cab2')):
    """mechas pontudas: (x_esq, x_dir, y_topo, x_ponta, y_ponta)"""
    for k, (a, b, y0, xp, yp) in enumerate(lista):
        t.poli([(a, y0), (b + 1, y0), (xp + .5, yp + 1)], mats[k % 2])

def cabelo_curto(t):
    t.elipse(CX, 13.0, 15.0, 11.2, 'cab')
    t.elipse(CX, 16.0, 15.6, 7.4, 'cab')
    # tufos para cima e para os lados (triângulos, assimétricos)
    for tri in (((CX-5, 3), (CX-1, 2), (CX-3, 0)), ((CX+2, 2), (CX+6, 3), (CX+5, 0)), ((CX+10, 5), (CX+13, 8), (CX+15, 4)),
                ((CX+14, 15), (CX+15, 20), (CX+17, 19)), ((CX-14, 9), (CX-15, 13), (CX-17, 11))):
        t.poli(list(tri), 'cab')
    # mechas laterais junto ao rosto
    for lado in (-1, 1):
        t.poli([(CX + lado*15, 15), (CX + lado*10.5, 15), (CX + lado*10.5, 24), (CX + lado*12, 27)], 'cab2' if lado < 0 else 'cab')
    # abre o rosto
    for y in range(17, 26):
        hw = ROSTO.get(y, 0) - 1
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'pele')
    # franja: mechas pontudas que se alternam (cada uma ganha luz e sombra próprias)
    mechas(t, [(CX-11, CX-8, 9, CX-10, 18), (CX-8, CX-4, 8, CX-6, 17), (CX-4, CX-1, 7, CX-2, 16),
               (CX-1, CX+1, 8, CX, 19), (CX+2, CX+5, 7, CX+3, 16), (CX+5, CX+8, 8, CX+7, 17), (CX+8, CX+11, 9, CX+10, 18)])

def detalhe_curto(t):
    H2 = ('cab', 'cab2')
    for y in range(t.h):
        for x in range(t.w):
            if t.get(x, y) in H2 and t.t[y][x] > 0 and t.get(x, y-1) in H2: t.t[y][x] = 0
            # dentro do cabelo, divisa entre mechas só aparece da metade para baixo (fio limpo)
            if t.get(x, y) in H2 and t.t[y][x] < 0 and all(t.get(x+dx, y+dy) in H2 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                t.t[y][x] = -1 if (y >= 12 and t.get(x+1, y) != t.get(x, y)) else 0
    for lado in (-1, 1):
        for d in range(2, 12):
            x = CX + lado*d; y = 5 + (d*d)//24
            if d in (5, 9): continue
            if t.get(x, y) in ('cab', 'cab2'): t.t[y][x] = 2 if 3 <= d <= 7 else 1
    for x in range(CX-12, CX+13):
        for y in range(13, 26):
            if t.get(x, y) in ('cab', 'cab2') and t.get(x, y+1) == 'pele': t.t[y][x] = -2

# ---------------- roupa: casaca ----------------
def roupa_casaca(t):
    for y in range(26, 42):
        hw = 4 + (y-26)//3 if y < 35 else 7
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'tec')
    # abas da casaca
    for y in range(42, 46):
        for lado in (-1, 1):
            for i in range(3): t.p(CX + lado*(7 - i), y, 'tec')
    # camisa branca em V, gravata vinho
    for y in range(26, 34):
        hw = max(0, 2 - (y-26)//3)
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'camisa')
    t.p(CX, 27, 'vinho', 1, True); t.p(CX, 28, 'vinho', 0, True); t.p(CX, 29, 'vinho', -1, True)
    # lapelas
    for y in range(26, 34):
        hw = max(0, 2 - (y-26)//3) + 1
        for lado in (-1, 1):
            if t.get(CX + lado*hw, y) == 'tec': t.p(CX + lado*hw, y, 'tec', 2 if lado < 0 else 1, True)
    # botões dourados
    for y in (35, 38): t.p(CX, y, 'ouro', 1, True)
    for y in range(34, 42): 
        if y not in (35, 38): t.p(CX, y, 'tec', -2, True)
    # mangas e mãos
    for lado in (-1, 1):
        for y in range(27, 36):
            x0 = CX + lado*(7 + (y-27)//4)
            t.p(x0, y, 'tecB'); t.p(x0 + lado, y, 'tecB')
            if y >= 29: t.p(x0 - lado, y, 'tec', -2, True)
        t.p(CX + lado*9, 36, 'camisa', 0, True); t.p(CX + lado*10, 36, 'camisa', -1, True)
    # calça e sapatos
    for x0 in (CX-4, CX+1):
        for y in range(42, 52):
            for x in range(x0, x0+3): t.p(x, y, 'calca')
        t.ret(x0-1 if x0 < CX else x0, 52, x0+2 if x0 < CX else x0+3, 52, 'sap')

def rampas_casaca(R, o):
    tec = o.get('tecido', '#25222c')
    R['tec'] = rampa(tec, '#c8c0d8', '#05040a', (.32, .15, 0, .38, .62)); R['tecB'] = R['tec']
    R['camisa'] = ['#ffffff', '#f4f0f4', '#e2dae4', '#b6acbc', '#8c8296']
    R['vinho'] = rampa('#7a1a2c', '#ffb0a0', '#1a0408')
    R['ouro'] = ['#fff0b0', '#f0c860', '#d8a640', '#a07428', '#6a4a18']
    R['calca'] = rampa('#1e1b24', '#a090a8', '#000000', (.25, .1, 0, .35, .6))
    R['sap'] = rampa('#141018', '#a090a8', '#000000')

def jogador(o):
    t = Tela(W, H)
    corpo(t)
    # pernas ficam por baixo da calça
    roupa_casaca(t)
    cabelo_curto(t)
    rosto(t, o)
    t.sombrear({'cab': ['cab'], 'cab2': ['cab2'], 'roupa': ['tec'], 'manga': ['tecB'], 'pele': ['pele'], 'calca': ['calca']})
    detalhe_curto(t)
    t.contorno('K')
    R = rampas(o); rampas_casaca(R, o)
    return t, R

def jogadora(o):
    t = Tela(W, H)
    cabelo_cachos_tras(t)
    corpo(t)
    roupa_vestido(t)
    cabelo_cachos_frente(t)
    rosto(t, o)
    tiara(t)
    t.sombrear({'cab': ['cab'], 'cachoA': ['cabA'], 'cachoB': ['cabB'], 'roupa': ['tec'], 'manga': ['tecB'], 'pele': ['pele']})
    detalhe_cabelo(t)
    t.contorno('K')
    R = rampas(o); rampas_vestido(R, o)
    return t, R

if __name__ == '__main__':
    import sys
    o = {'pele': 'porcelana', 'cabelo': 'preto', 'olho': 'vermelho'}
    from PIL import Image
    t, R = jogadora(o); a = t.render(R, 8, (255, 255, 255, 255))
    t, R = jogador({'pele': 'clara', 'cabelo': 'castanho', 'olho': 'castanho'}); b = t.render(R, 8, (255, 255, 255, 255))
    im = Image.new('RGBA', (a.width*2, a.height), (255, 255, 255, 255)); im.paste(b, (0, 0)); im.paste(a, (a.width, 0))
    im.save(sys.argv[1] if len(sys.argv) > 1 else 'boneca.png')
