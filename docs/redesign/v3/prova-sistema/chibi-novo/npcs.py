# NPCs no mesmo motor. Galo: mais alto e largo que o jogador. Coruja: mesmo tamanho do jogador.
from motor import Tela, rampa, mix
import boneca as B

def olhos_adulto(t, CX, y0, olho_cor_mats=('olhoE', 'olho', 'olhoL'), largura=5, sob=True, meio=False):
    """olhos mais estreitos (adulto): cílio, 2 linhas de íris, sobrancelha reta"""
    for lado in (-1, 1):
        xs = list(range(CX-3-largura, CX-3)) if lado < 0 else list(range(CX+4, CX+4+largura))
        xo = xs[0] if lado < 0 else xs[-1]; xi = xs[-1] if lado < 0 else xs[0]
        for x in xs: t.p(x, y0, 'olhoK', fixo=True)
        t.p(xo + lado, y0 + (1 if meio else 0), 'olhoK', fixo=True)
        for x in xs[1:-1] if lado < 0 else xs[1:-1]:
            t.p(x, y0+1, olho_cor_mats[0], fixo=True); t.p(x, y0+2, olho_cor_mats[2] if not meio else olho_cor_mats[1], fixo=True)
        t.p(xo, y0+1, 'olhoK', fixo=True)
        t.p(xs[1] if lado < 0 else xs[2], y0+1, 'brilho', fixo=True)
        if meio:  # pálpebra pesada (olhar calmo)
            for x in xs: t.p(x, y0, 'olhoK', fixo=True)
            for x in xs[1:-1]: t.p(x, y0+1, olho_cor_mats[1], fixo=True)
            t.p(xs[1] if lado < 0 else xs[2], y0+1, 'olhoL', fixo=True)
        if sob:
            for x in (xs[1:] if lado < 0 else xs[:-1]): t.p(x, y0-3, 'sob', fixo=True)
            t.p(xi, y0-2 if lado < 0 else y0-3, 'sob', fixo=True)

# =========================== GALO ===========================
GW, GH, GX = 61, 68, 30

def galo():
    t = Tela(GW, GH)
    CX, DY = GX, 4                                    # cabeça do mesmo tamanho da do jogador, descida 4 px (espaço das pontas)
    rosto = {y + DY: hw for y, hw in B.ROSTO.items()}
    rosto[25 + DY] = 4; rosto[24 + DY] = 7            # queixo um pouco mais firme
    for y, hw in rosto.items():
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'pele')
    for lado in (-1, 1):                              # orelhas
        t.ret(CX + lado*11 - (1 if lado < 0 else 0), 19+DY, CX + lado*11 + (0 if lado < 0 else 1), 22+DY, 'pele')
    t.ret(CX-3, 26+DY, CX+3, 30+DY, 'pele')            # pescoço
    # ---- corpo maior: ombros largos, jaqueta preta de gola alta
    y0 = 29 + DY
    for y in range(y0, y0+21):
        k = y - y0
        hw = 9 if k == 0 else (12 if k == 1 else (13 if k < 6 else (12 if k < 12 else 11)))
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'tec')
    for lado in (-1, 1):                              # braços
        for y in range(y0+2, y0+17):
            for i in range(3): t.p(CX + lado*(11 + i), y, 'tecB')
        t.ret(CX + lado*12 - (1 if lado < 0 else 0), y0+17, CX + lado*12 + (0 if lado < 0 else 1), y0+18, 'pele')
    for y in range(y0-1, y0+12):                       # camisa vermelha aberta
        hw = max(1, 5 - (y-y0+1)//2)
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'camisa')
    for y in range(y0-1, y0+4):                        # V de pele
        hw = max(0, 2 - (y-y0+1)//2)
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'pele')
    for y in range(y0+11, y0+17):
        for x in range(CX-1, CX+2): t.p(x, y, 'camisa')
    for x in range(CX-2, CX+3): t.p(x, y0+17, 'cinto')
    t.p(CX, y0+17, 'ouro', 0, True)
    for lado in (-1, 1):                               # gola alta (abas para fora)
        t.poli([(CX + lado*4, y0-3), (CX + lado*9, y0-1), (CX + lado*7, y0+6), (CX + lado*5, y0+2)], 'gola')
    for y in range(y0+3, y0+17):                       # borda da jaqueta aberta
        for lado in (-1, 1):
            hw = max(1, 5 - (y-y0+1)//2) if y < y0+11 else 1
            x = CX + lado*(hw + 1)
            if t.get(x, y) == 'tec': t.p(x, y, 'tec', 1 if lado < 0 else -2, True)
    # broche de galo
    t.p(CX-8, y0+7, 'ouro', 1, True); t.p(CX-7, y0+7, 'ouro', 0, True); t.p(CX-8, y0+8, 'ouro', -1, True); t.p(CX-9, y0+6, 'ouro', 1, True)
    for x0 in (CX-6, CX+2):                            # calça e botas
        for y in range(y0+21, y0+31):
            for x in range(x0, x0+5): t.p(x, y, 'calca')
        t.ret(x0-1 if x0 < CX else x0, y0+30, x0+4 if x0 < CX else x0+5, y0+32, 'bota')
    # ---- cabelo: pontas para cima e para trás, têmporas raspadas
    t.elipse(CX, 12.6+DY, 12.8, 9.4, 'cabE')
    t.elipse(CX+1, 9.0+DY, 12.2, 8.2, 'cab')
    for tri in (((CX-12, 9+DY), (CX-6, 4+DY), (CX-13, -2+DY)), ((CX-8, 4+DY), (CX-2, 2+DY), (CX-6, -4+DY)), ((CX-3, 2+DY), (CX+3, 2+DY), (CX+1, -5+DY)),
                ((CX+2, 2+DY), (CX+8, 3+DY), (CX+9, -4+DY)), ((CX+7, 3+DY), (CX+12, 7+DY), (CX+16, 0+DY)), ((CX+11, 8+DY), (CX+13, 13+DY), (CX+17, 7+DY))):
        t.poli(list(tri), 'cab2')
    for y, hw in rosto.items():                        # reabre o rosto, fica a têmpora raspada
        if y < 16 + DY - 1: continue
        for x in range(CX-hw+(1 if y < 21+DY else 0), CX+hw+1-(1 if y < 21+DY else 0)): t.p(x, y, 'pele')
    B.mechas(t, [(CX-10, CX-6, 9+DY, CX-9, 16+DY), (CX-6, CX-2, 8+DY, CX-4, 17+DY), (CX-2, CX+2, 8+DY, CX+1, 16+DY),
                 (CX+2, CX+6, 8+DY, CX+5, 15+DY), (CX+6, CX+10, 9+DY, CX+9, 15+DY)], mats=('cab', 'cab2'))
    t.sombrear({'cab': ['cab'], 'cab2': ['cab2'], 'cabE': ['cabE'], 'roupa': ['tec'], 'manga': ['tecB'], 'gola': ['gola'],
                'pele': ['pele'], 'camisa': ['camisa'], 'calca': ['calca'], 'bota': ['bota'], 'cinto': ['cinto']})
    limpa_mechas(t, ('cab', 'cab2'), 10+DY)
    # rosto: olhos firmes (íris 2 linhas), sobrancelhas, meio sorriso
    for lado in (-1, 1):
        xs = list(range(CX-8, CX-3)) if lado < 0 else list(range(CX+4, CX+9))
        xo = xs[0] if lado < 0 else xs[-1]; xi = xs[-1] if lado < 0 else xs[0]
        ye = 19 + DY
        for x in xs: t.p(x, ye, 'olhoK', fixo=True)
        t.p(xo + lado, ye, 'olhoK', fixo=True); t.p(xo + lado, ye+1, 'olhoK', fixo=True)
        for x in xs: t.p(x, ye+1, 'olhoE', fixo=True); t.p(x, ye+2, 'olho', fixo=True)
        t.p(xo, ye+2, 'pele', -1, True); t.p(xi, ye+2, 'pele', 0, True)
        t.p(xs[1] if lado < 0 else xs[2], ye+1, 'brilho', fixo=True)
        for x in xs: t.p(x, ye-2, 'sob', fixo=True)       # sobrancelha reta, ponta de fora descendo
        t.p(xo + lado, ye-1, 'sob', fixo=True); t.p(xi, ye-2, 'pele', 0, True)
    t.p(CX+1, 22+DY, 'pele', -1, True)                     # nariz
    for x in (CX-1, CX, CX+1): t.p(x, 24+DY, 'boca', fixo=True)
    t.p(CX+2, 23+DY, 'boca', fixo=True)                    # canto erguido (meio sorriso)
    t.contorno('K')
    R = B.rampas({'pele': 'morena', 'cabelo': 'ruivo', 'olho': 'cinza'})
    R['olho'] = '#8aa094'; R['olhoE'] = '#3a4a44'; R['olhoL'] = '#b8c8b8'
    R['sob'] = '#5a1e12'
    R['pele'] = rampa('#d39a6c', '#fff0e0', '#5a2418', (.3, .14, 0, .25, .45))
    R['cab'] = rampa('#b4402a', '#ffd8a8', '#2a0808', (.4, .2, 0, .32, .55)); R['cab2'] = R['cab']
    R['cabE'] = rampa('#5a2418', '#ffd8a8', '#140404', (.25, .1, 0, .3, .5))
    R['tec'] = rampa('#24222a', '#c8c0d8', '#05040a', (.32, .15, 0, .38, .62)); R['tecB'] = R['tec']
    R['cinto'] = '#120e14'
    R['gola'] = rampa('#2c2a34', '#c8c0d8', '#05040a', (.36, .2, 0, .35, .6))
    R['camisa'] = rampa('#8a1e26', '#ffb0a0', '#1a0408', (.35, .18, 0, .32, .55))
    R['ouro'] = ['#fff0b0', '#f0c860', '#d8a640', '#a07428', '#6a4a18']
    R['calca'] = rampa('#1e1b24', '#a090a8', '#000000', (.25, .1, 0, .35, .6))
    R['bota'] = rampa('#2a1a14', '#c0a090', '#000000', (.3, .14, 0, .35, .6))
    return t, R

def limpa_mechas(t, H2, ymeio):
    for y in range(t.h):
        for x in range(t.w):
            if t.get(x, y) not in H2: continue
            if t.t[y][x] > 0 and t.get(x, y-1) in H2: t.t[y][x] = 0
            if t.t[y][x] < 0 and all(t.get(x+dx, y+dy) in H2 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                t.t[y][x] = -1 if (y >= ymeio and t.get(x+1, y) != t.get(x, y)) else 0
            if t.get(x, y+1) == 'pele': t.t[y][x] = -2

# =========================== CORUJA ===========================
def coruja():
    W, H, CX = B.W, B.H, B.CX
    t = Tela(W, H)
    # cabelo de trás: mecha longa caindo do lado direito dela (esquerda de quem vê fica a mecha branca)
    t.poli([(CX+9, 16), (CX+14, 18), (CX+13, 34), (CX+10, 40), (CX+9, 33)], 'cabB')
    B.corpo(t)
    # ---- vestido longo verde escuro + capinha marrom com barra de arcos creme
    for y in range(26, 52):
        hw = 4 + (y-26)//3 if y < 36 else min(12, 7 + (y-36)//3)
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'tec')
    for y in range(36, 52):
        if t.get(CX, y) == 'tec': t.p(CX, y, 'tec', -1, True)
    # capa (até o cotovelo)
    for y in range(27, 35):
        hw = 6 + (y-27)
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'capa')
    for x in range(CX-13, CX+14):
        d = (x - CX) % 3
        y = 35 if d != 1 else 36
        if t.get(x, 34) == 'capa':
            t.p(x, 35, 'creme', 0, True)
            if d == 1: t.p(x, 36, 'creme', -1, True)
    # losangos dourados na capa
    for lado in (-1, 1):
        t.p(CX + lado*8, 31, 'ouro', 1, True); t.p(CX + lado*8, 32, 'ouro', -1, True)
    # gola alta e jabô brancos, broche de coruja dourado
    t.ret(CX-2, 24, CX+2, 27, 'jabo')
    for y in range(27, 33):
        hw = 1 + (y-27)//2
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'jabo')
    t.p(CX-1, 27, 'ouro', 1, True); t.p(CX, 27, 'ouro', 1, True); t.p(CX+1, 27, 'ouro', 0, True); t.p(CX, 28, 'ouro', -1, True)
    t.p(CX-1, 27, 'olhoAm', 0, True); t.p(CX+1, 27, 'olhoAm', 0, True)
    # mãos saindo da capa
    for lado in (-1, 1): t.ret(CX + lado*9 - (1 if lado < 0 else 0), 37, CX + lado*9 + (0 if lado < 0 else 1), 38, 'pele')
    for lado in (-1, 1):
        for y in range(35, 37):
            for x in range(8, 11): t.p(CX + lado*x, y, 'tec')
    # botas
    for x0 in (CX-4, CX+1): t.ret(x0, 52, x0+3, 52, 'bota')
    # ---- cabelo: coroa de tranças, risca no meio, mecha branca
    t.elipse(CX, 13.2, 15.4, 11.6, 'cab')
    t.elipse(CX, 16.0, 15.6, 7.2, 'cab')
    # trança em coroa: contas alternadas ao longo de um arco
    import math
    for k in range(-6, 7):
        ang = k * 0.25
        x = CX + 13.6*math.sin(ang); y = 11.2 - 8.2*math.cos(ang)
        t.elipse(x, y, 2.5, 2.1, 'tranca' if k % 2 else 'tranca2')
    # laterais emoldurando o rosto, risca no meio
    for y in range(17, 26):
        hw = B.ROSTO.get(y, 0) - 1
        for x in range(CX-hw, CX+hw+1): t.p(x, y, 'pele')
    for y in range(12, 17):
        for x in range(CX-1, CX+1): pass
    t.poli([(CX-1, 10), (CX+1, 10), (CX+1, 14), (CX-1, 14)], 'cab')
    t.poli([(CX-1, 11), (CX-11, 14), (CX-12, 24), (CX-9, 18), (CX-2, 16)], 'cab2')     # lado esquerdo de quem vê
    t.poli([(CX+1, 11), (CX+11, 14), (CX+12, 26), (CX+9, 18), (CX+2, 16)], 'cab')
    # mecha branca (do lado esquerdo de quem vê), descendo até o ombro
    t.poli([(CX-6, 12), (CX-3, 12), (CX-9, 18), (CX-11, 27), (CX-12, 27), (CX-11, 17)], 'branca')
    # testa aparente
    for y in range(14, 17):
        for x in range(CX-6, CX+7):
            if t.get(x, y) in ('cab', 'cab2') and abs(x-CX) > 1 and y >= 15 - (0 if abs(x-CX) < 4 else 1): t.p(x, y, 'pele')
    # brincos de lua dourados
    for lado in (-1, 1): t.p(CX + lado*11, 25, 'ouro', 1, True); t.p(CX + lado*11, 26, 'ouro', -1, True)
    t.sombrear({'cab': ['cab'], 'cab2': ['cab2'], 'cabB': ['cabB'], 'tranca': ['tranca'], 'tranca2': ['tranca2'], 'branca': ['branca'],
                'roupa': ['tec'], 'capa': ['capa'], 'jabo': ['jabo'], 'pele': ['pele'], 'bota': ['bota']})
    # olhos âmbar, pálpebra calma; boca pequena
    olhos_adulto(t, CX, 19, largura=5, sob=True, meio=True)
    for x in (CX, CX+1): t.p(x, 24, 'boca', fixo=True)
    for lado in (-1, 1): t.p(CX + lado*7, 22, 'rubor', fixo=True)
    t.contorno('K')
    R = B.rampas({'pele': 'clara', 'cabelo': 'castanho', 'olho': 'dourado'})
    R['olho'] = '#b8702a'; R['olhoE'] = '#5a3414'; R['olhoL'] = '#f0b860'; R['olhoAm'] = '#e09030'
    R['sob'] = '#3a2418'
    hb = '#3e2a22'
    R['cab'] = rampa(hb, '#f0d8c0', '#0c0608', (.35, .18, 0, .35, .6)); R['cab2'] = R['cab']; R['cabB'] = R['cab']
    R['tranca'] = rampa('#4a3428', '#f0d8c0', '#0c0608', (.38, .2, 0, .35, .6)); R['tranca2'] = rampa('#36241c', '#f0d8c0', '#0c0608', (.3, .15, 0, .35, .6))
    R['branca'] = ['#ffffff', '#f6f2ee', '#e6ded6', '#c2b6ac', '#968a80']
    R['tec'] = rampa('#1f3a30', '#c8e0c8', '#040a08', (.3, .14, 0, .35, .6))
    R['capa'] = rampa('#5a3624', '#ffd8b0', '#120604', (.34, .17, 0, .35, .6))
    R['creme'] = ['#fff8e8', '#f6e8cc', '#e6d2ae', '#c0a882', '#8c7656']
    R['jabo'] = ['#ffffff', '#f6f4f2', '#e6e0dc', '#bcb2ae', '#908680']
    R['ouro'] = ['#fff0b0', '#f0c860', '#d8a640', '#a07428', '#6a4a18']
    R['bota'] = rampa('#3a2418', '#c0a090', '#000000', (.3, .14, 0, .35, .6))
    return t, R

if __name__ == '__main__':
    import sys
    from PIL import Image
    a = galo(); b = coruja()
    ia = a[0].render(a[1], 8, (255, 255, 255, 255)); ib = b[0].render(b[1], 8, (255, 255, 255, 255))
    im = Image.new('RGBA', (ia.width + ib.width + 40, ia.height), (255, 255, 255, 255))
    im.paste(ia, (0, 0)); im.paste(ib, (ia.width + 40, ia.height - ib.height))
    im.save(sys.argv[1] if len(sys.argv) > 1 else 'npcs.png')
