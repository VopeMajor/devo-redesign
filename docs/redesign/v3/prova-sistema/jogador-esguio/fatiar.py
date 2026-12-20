"""Fatia a folha gerada do jogador esguio (m/f) no formato dos NPCs (80x96, pés na linha 94), com as funções de
recorte do fatiador dos NPCs. Uso: python fatiar.py m f  → jogador-<m|f>.png e prancha-<m|f>.png"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
KIT = Path(r'C:/Users/blake/devo-redesign/docs/redesign/v2/kit3/art-src')
alvo = sys.argv[1:] or ['m', 'f']
sys.argv = [str(KIT / 'chibi_npc.py')]; sys.path.insert(0, str(KIT))
import chibi_npc as C
AQUI = Path(__file__).resolve().parent
ALTURA = 80  # a altura do Carteiro
alt2 = {}

# cabeça grande demais no menino (supervisor, 18/12: 0,47 da altura do topo ao queixo; família 0,35-0,40):
# na imagem grande, a parte acima do queixo encolhe por igual e o corpo fica como está
CABECA = {'m': (0.475, 0.74)}   # (queixo como fração da altura da figura, escala da cabeça)

def encolhe_cabeca(c, mm, lado):
    if lado not in CABECA: return c, mm
    frac, esc = CABECA[lado]
    h, w = mm.shape; q = int(round(h * frac))
    xs = np.where(mm[:q].any(0))[0]; cx = (xs.min() + xs.max()) / 2
    nh, nw = int(round(q * esc)), int(round(w * esc))
    cab = Image.fromarray(c[:q]).resize((nw, nh), Image.LANCZOS)
    mk = Image.fromarray((mm[:q] * 255).astype(np.uint8)).resize((nw, nh), Image.BILINEAR)
    H = h - q + nh
    # o corpo vai ser esticado na altura (a figura volta a ter 80 px): estreita na mesma razão, para não engordar
    k = H / h; bw = int(round(w * k)); bx = int(round(cx - cx * k))
    corpo = np.array(Image.fromarray(c[q:]).resize((bw, h - q), Image.NEAREST))
    cm = np.array(Image.fromarray((mm[q:] * 255).astype(np.uint8)).resize((bw, h - q), Image.NEAREST)) > 127
    c2 = np.zeros((H, w, 3), np.uint8); m2 = np.zeros((H, w), bool)
    c2[nh:, bx:bx + bw] = corpo; m2[nh:, bx:bx + bw] = cm
    x0 = int(round(cx - cx * esc))
    reg = slice(x0, x0 + nw)
    mkb = np.array(mk) > 127
    c2[:nh, reg][mkb] = np.array(cab)[mkb]; m2[:nh, reg] |= mkb
    return c2, m2

def fatia(lado):
    a = np.asarray(Image.open(AQUI / lado / 'chibi-jogador.png').convert('RGB')).astype(np.int16)
    m = C.mascara(a)
    fil = C.blocos(m, 1)[:4]; assert len(fil) == 4, len(fil)
    alt = max(g[-1] - g[0] + 1 for g in fil); esc = ALTURA / alt
    if lado[0] in CABECA:
        fr, e = CABECA[lado[0]]; alt2[lado[0]] = alt - round(alt * fr) + round(round(alt * fr) * e)
    out = []
    for g in fil:
        sub = m[g[0]:g[-1] + 1]; cols = C.blocos(sub, 0)[:4]; assert len(cols) == 4, len(cols)
        linha = []
        for b in cols:
            c = a[g[0]:g[-1] + 1, b[0]:b[-1] + 1].astype(np.uint8); mm = sub[:, b[0]:b[-1] + 1]
            ys = np.where(mm.any(1))[0]
            c2, m2 = encolhe_cabeca(c[ys[0]:ys[-1] + 1], mm[ys[0]:ys[-1] + 1], lado[0])
            linha.append(C.reduz(c2, m2, ALTURA / alt2[lado[0]] if lado[0] in CABECA else esc))
        out.append(linha)
    return out

def monta(quadros):
    # como o monta dos NPCs, mas a coluna parada (4) é o quadro de pé (0), não o de passo
    folha = np.zeros((C.CH * 4, C.CW * 8, 4), np.uint8)
    for l, linha in enumerate(quadros):
        for k, q in enumerate(linha + [linha[0]]):
            h, w = q.shape[:2]
            cab = np.where(q[:h // 3, :, 3].any(0))[0]
            centro = (cab[0] + cab[-1]) // 2
            x, y = C.CW * k + C.CW // 2 - centro, C.CH * l + C.SOLA - h
            reg = folha[y:y + h, x:x + w]; mk = q[..., 3] > 0; reg[mk] = q[mk]
    return folha

def verde_fora(f):
    # sobra do fundo verde nas bordas: pixel em que o verde manda vira o vizinho escuro do contorno
    a = f.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    v = (a[..., 3] > 0) & (g > r + 15) & (g > b + 15)
    a[v, :3] = (30, 24, 30)
    return a.astype(np.uint8)

for fonte in alvo:
    lado = fonte[0]
    folha = verde_fora(monta(fatia(fonte)))
    Image.fromarray(folha).save(AQUI / f'jogador-{lado}.png')
    p = Image.new('RGBA', (folha.shape[1], folha.shape[0]), (46, 40, 58, 255)); p.alpha_composite(Image.fromarray(folha))
    p.crop((0, 0, 400, 384)).resize((1200, 1152), Image.NEAREST).save(AQUI / f'prancha-{lado}.png')
    print(lado, 'ok')
