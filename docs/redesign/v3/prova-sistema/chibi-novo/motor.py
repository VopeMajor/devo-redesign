# Motor dos chibis v3: camadas de material (corpo, roupa, cabelo...) com sombreamento e contorno automáticos.
# Cada camada pinta "materiais" numa grade; no fim cada material vira cor pela rampa da personalização.
# Luz vem do alto à esquerda: borda de cima/esquerda clareia, borda de baixo/direita escurece.
import math
from PIL import Image

VAZIO = None

class Tela:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.m = [[VAZIO]*w for _ in range(h)]      # material
        s.t = [[0]*w for _ in range(h)]          # tom forçado: -2..+2 (0 = automático)
        s.fixo = [[False]*w for _ in range(h)]   # pixel desenhado à mão (não sombrear)
    def ok(s, x, y): return 0 <= x < s.w and 0 <= y < s.h
    def get(s, x, y): return s.m[y][x] if s.ok(x, y) else VAZIO
    def p(s, x, y, mat, tom=0, fixo=False):
        if s.ok(x, y):
            s.m[y][x] = mat; s.t[y][x] = tom; s.fixo[y][x] = fixo
    def ps(s, x, y, mat, tom=0, fixo=False, cx=None):
        """pinta espelhado em torno de cx"""
        s.p(x, y, mat, tom, fixo)
        if cx is not None: s.p(2*cx - x, y, mat, tom, fixo)
    def elipse(s, cx, cy, rx, ry, mat, so_vazio=False, so_em=None):
        for y in range(int(cy-ry-1), int(cy+ry+2)):
            for x in range(int(cx-rx-1), int(cx+rx+2)):
                if ((x-cx)/rx)**2 + ((y-cy)/ry)**2 <= 1.0:
                    if so_vazio and s.get(x, y) is not VAZIO: continue
                    if so_em is not None and s.get(x, y) not in so_em: continue
                    s.p(x, y, mat)
    def poli(s, pts, mat, so_vazio=False):
        ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys))+1):
            yc = y + .5; xs = []
            for i in range(len(pts)):
                (x1, y1), (x2, y2) = pts[i], pts[(i+1) % len(pts)]
                if (y1 <= yc < y2) or (y2 <= yc < y1):
                    xs.append(x1 + (yc-y1)*(x2-x1)/(y2-y1))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(math.floor(a+.5)), int(math.floor(b+.5))):
                    if so_vazio and s.get(x, y) is not VAZIO: continue
                    s.p(x, y, mat)
    def ret(s, x0, y0, x1, y1, mat):
        for y in range(y0, y1+1):
            for x in range(x0, x1+1): s.p(x, y, mat)
    def mapa(s, x0, y0, linhas, legenda, cx=None):
        """desenho à mão: cada caractere -> (material, tom); '.' não mexe, ' ' apaga"""
        for j, ln in enumerate(linhas):
            for i, ch in enumerate(ln):
                if ch == '.': continue
                x, y = x0+i, y0+j
                if ch == ' ':
                    s.p(x, y, VAZIO);
                    if cx is not None: s.p(2*cx-x, y, VAZIO)
                    continue
                mat, tom = legenda[ch]
                s.ps(x, y, mat, tom, True, cx)
    def sombrear(s, grupos):
        """tom automático pela forma de cada material (grupos: materiais que contam como a mesma forma)"""
        g = {}
        for k, mats in grupos.items():
            for m in mats: g[m] = k
        mesmo = lambda a, b: a is not VAZIO and b is not VAZIO and g.get(a, a) == g.get(b, b)
        novo = [row[:] for row in s.t]
        for y in range(s.h):
            for x in range(s.w):
                m = s.m[y][x]
                if m is VAZIO or s.fixo[y][x] or s.t[y][x] != 0: continue
                cima = mesmo(m, s.get(x, y-1)); esq = mesmo(m, s.get(x-1, y))
                baixo = mesmo(m, s.get(x, y+1)); dir_ = mesmo(m, s.get(x+1, y))
                t = 0
                if not baixo or not dir_: t = -1
                if not baixo and not dir_: t = -1
                if (not cima or not esq) and t == 0: t = 1
                novo[y][x] = t
        s.t = novo
    def contorno(s, cor='K', grossa=False):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.m[y][x] is not VAZIO: continue
                viz = [(1,0),(-1,0),(0,1),(0,-1)] + ([(1,1),(-1,-1),(1,-1),(-1,1)] if grossa else [])
                if any(s.get(x+dx, y+dy) not in (VAZIO, cor) for dx, dy in viz): add.append((x, y))
        for x, y in add: s.p(x, y, cor, 0, True)
    def limpa_cantos(s, cor='K'):
        """tira contorno 'em escada' dobrado (pixel de canto que tem contorno nos dois lados) — linha de 1 px limpa"""
        rem = []
        for y in range(s.h):
            for x in range(s.w):
                if s.m[y][x] != cor: continue
                v = lambda dx, dy: s.get(x+dx, y+dy)
                for a, b in (((1,0),(0,1)), ((-1,0),(0,1)), ((1,0),(0,-1)), ((-1,0),(0,-1))):
                    if v(*a) == cor and v(*b) == cor and v(a[0]+b[0], a[1]+b[1]) not in (VAZIO, cor) \
                       and v(-a[0], -a[1]) is VAZIO and v(-b[0], -b[1]) is VAZIO:
                        rem.append((x, y)); break
        for x, y in rem: s.p(x, y, VAZIO)
    def render(s, rampas, esc=1, fundo=None):
        im = Image.new('RGBA', (s.w*esc, s.h*esc), fundo or (0, 0, 0, 0)); px = im.load()
        for y in range(s.h):
            for x in range(s.w):
                m = s.m[y][x]
                if m is VAZIO: continue
                r = rampas[m]
                c = r[max(0, min(len(r)-1, 2 - s.t[y][x]))] if isinstance(r, list) else r  # rampa: [+2,+1,0,-1,-2]
                if isinstance(c, str): c = tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) + (255,)
                for dy in range(esc):
                    for dx in range(esc): px[x*esc+dx, y*esc+dy] = c
        return im

def hexa(c): return tuple(int(c[i:i+2], 16) for i in (1, 3, 5))
def mix(a, b, t):
    a, b = hexa(a) if isinstance(a, str) else a, hexa(b) if isinstance(b, str) else b
    return '#%02x%02x%02x' % tuple(int(round(a[i]+(b[i]-a[i])*t)) for i in range(3))
def rampa(base, luz='#fff4e8', sombra='#1a0f1c', forte=(.45, .22, 0, .3, .55)):
    """5 tons a partir da cor base: [+2,+1,0,-1,-2]"""
    return [mix(base, luz, forte[0]), mix(base, luz, forte[1]), base, mix(base, sombra, forte[3]), mix(base, sombra, forte[4])]
