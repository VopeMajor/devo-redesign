# Pintor de grade: desenha meia figura (lado esquerdo) e espelha.
class G:
    def __init__(s,w,h): s.w,s.alt=w,h; s.g=[['.']*w for _ in range(h)]
    def p(s,x,y,c):
        if 0<=x<s.w and 0<=y<s.alt: s.g[y][x]=c
    def h(s,y,x0,x1,c):
        for x in range(x0,x1+1): s.p(x,y,c)
    def v(s,x,y0,y1,c):
        for y in range(y0,y1+1): s.p(x,y,c)
    def r(s,x0,y0,x1,y1,c):
        for y in range(y0,y1+1): s.h(y,x0,x1,c)
    def get(s,x,y): return s.g[y][x] if 0<=x<s.w and 0<=y<s.alt else '.'
    def contorno(s,c='K',alvo=None):
        # põe contorno em volta de tudo que não é '.', sem cobrir
        add=[]
        for y in range(s.alt):
            for x in range(s.w):
                if s.g[y][x]=='.' and any(s.get(x+dx,y+dy) not in '.K' for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))): add.append((x,y))
        for x,y in add: s.g[y][x]=c
    def espelha(s,centro):
        for y in range(s.alt):
            for x in range(centro):
                s.g[y][2*centro-x]=s.g[y][x]
    def linhas(s): return [''.join(r) for r in s.g]
