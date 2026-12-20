"""Separa a cabeça padrão do jogador (a do menino aprovado) em camadas, por direção (quadro parado):
rosto (pele, olhos, boca, orelha), cabelo original e crânio careca. Saída: dicionário de máscaras."""
import numpy as np
from PIL import Image
from camadas_util import flood, tapa
SEMENTE_ROSTO = {0: (41, 40), 1: (30, 39), 2: (50, 39), 3: None}
NUCA = {0: 45, 1: 44, 2: 44, 3: 45}          # última linha que ainda é cabeça
# caixas dos olhos (as mesmas do rosto.py)
OLHOS = {0: [(33, 38, 36, 40), (44, 49, 36, 40)], 1: [(31, 36, 34, 38)], 2: [(44, 49, 34, 37)], 3: []}
TOPO = {0: (40, 18), 1: (35, 22), 2: (45, 22), 3: (40, 22)}

def erode(m, n=1):
    for _ in range(n):
        e = m.copy()
        e[1:] &= m[:-1]; e[:-1] &= m[1:]; e[:, 1:] &= m[:, :-1]; e[:, :-1] &= m[:, 1:]
        m = e
    return m

def partes(cel, r, testa=True):
    c = cel.astype(int); op = c[..., 3] > 0
    R, G, B = c[..., 0], c[..., 1], c[..., 2]
    skin = op & (R > 215) & (G > 165) & (B > 150)
    rosto = flood(skin, [SEMENTE_ROSTO[r]]) if SEMENTE_ROSTO[r] else np.zeros_like(op)
    for x0, x1, y0, y1 in OLHOS[r]: rosto[y0:y1 + 1, x0:x1 + 1] = True
    rosto = tapa(rosto) & op
    if r == 0 and testa:   # (só nos cortes novos) entre os olhos é testa (rosto), mesmo onde o menino tem a mecha do meio
        rosto[30:38, 38:44] = True
    lim = np.zeros_like(op); lim[:NUCA[r] + 1] = True
    cabelo = flood(op & ~rosto & lim, [TOPO[r]])
    return rosto, cabelo

ERODE = 3

def dilata(m, n=1):
    for _ in range(n):
        d = m.copy()
        d[1:] |= m[:-1]; d[:-1] |= m[1:]; d[:, 1:] |= m[:, :-1]; d[:, :-1] |= m[:, 1:]
        m = d
    return m

LINHA_OLHO = {0: 38, 1: 36, 2: 36, 3: 36}

def oval(m, r):
    """a calota do crânio vira uma elipse (do topo até a linha dos olhos); abaixo dela fica a forma medida"""
    yo = LINHA_OLHO[r]; cima = m.copy(); cima[yo:] = False
    if not cima.any(): return m
    ys, xs = np.where(cima)
    x0, x1, y0 = xs.min(), xs.max(), ys.min()
    cx, rx = (x0 + x1) / 2, (x1 - x0) / 2 + 0.5
    ry = rx * 0.92; cy = y0 + ry                       # calota redonda (cabeça de chibi), do topo medido
    Y, X = np.mgrid[0:96, 0:80]
    el = (((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 <= 1.0) & (Y <= cy)
    lado = (Y > cy) & (Y < yo) & (X >= x0) & (X <= x1) & (dilata(m, 1))   # dos lados, a forma medida (sem dente)
    el |= lado
    baixo = m.copy(); baixo[:yo] = False
    return el | baixo

def suaviza(m):
    """crânio liso: fecha os dentes (2 px) e tira as pontas (1 px) que vinham do cabelo erodido"""
    m = erode(dilata(m, 2), 2)
    return dilata(erode(m, 1), 1) | (m & erode(dilata(m, 1), 1))

def careca(cel, r, pele=None, contorno=(58, 30, 30)):
    c = cel.astype(int).copy(); rosto, cabelo = partes(cel, r)
    cab = rosto | cabelo
    cranio = (suaviza(erode(cab, ERODE)) & cab) | rosto
    cranio = (suaviza(oval(cranio, r)) & (cab | oval(cranio, r))) | rosto
    if pele is None:
        lisa = rosto & (c[..., 0] > 240) & (c[..., 1] > 205) & (c[..., 2] > 190)   # pele lisa, sem olho nem blush
        pele = np.median(c[lisa][:, :3], 0) if lisa.any() else np.array([253, 224, 210])
    out = c.copy(); out[cabelo, 3] = 0
    if r == 0:   # a mecha do meio vira pele lisa na cabeça careca
        z = np.zeros(rosto.shape, bool); z[30:38, 38:44] = True
        out[z, :3] = pele; out[z, 3] = 255
    novo = cranio & ~rosto
    out[novo, :3] = pele; out[novo, 3] = 255
    cranio = cranio | (tapa(cranio) & ~(out[..., 3] > 0) )   # sem canal estreito entre os olhos
    novo = cranio & ~rosto; out[novo, :3] = pele; out[novo, 3] = 255
    vazio = out[..., 3] == 0
    viz_vazio = np.roll(vazio, 1, 0) | np.roll(vazio, -1, 0) | np.roll(vazio, 1, 1) | np.roll(vazio, -1, 1)
    clara = (out[..., 0] > 200) & (out[..., 3] > 0)
    borda = (novo | (rosto & clara)) & viz_vazio      # contorno em toda a silhueta da cabeça (onde era cabelo)
    out[borda, :3] = contorno
    # sombra do couro: 1 px por dentro do contorno, na metade de baixo e atrás (luz vem de cima)
    dentro = novo & ~borda
    perto = np.roll(borda, 1, 0) | np.roll(borda, -1, 0) | np.roll(borda, 1, 1) | np.roll(borda, -1, 1)
    ys = np.where(cranio.any(1))[0]; meio = (ys[0] + ys[-1]) // 2 if ys.size else 48
    sombra = dentro & perto & (np.arange(96)[:, None] >= meio - 6)
    out[sombra, :3] = (out[sombra, :3] * np.array([0.92, 0.85, 0.85])).astype(int)
    out = pescoco(out, r, cabelo, cranio, pele, contorno)
    out, orelha = poe_orelha(out, r, pele, contorno)
    return out.astype(np.uint8), rosto | orelha, cabelo, cranio | orelha

# orelha de lado (o cabelo do menino escondia): O contorno, s pele, h sombra de dentro
ORELHA_DESENHO = [".OO",     # a borda de trás da orelha (C aberto para o rosto); vista olhando para a esquerda
                  "shO",
                  "shO",
                  "ssO",
                  ".OO"]
ORELHA_POS = {1: (41, 34), 2: (36, 34)}   # canto de cima à esquerda

def poe_orelha(out, r, pele, contorno):
    m = np.zeros(out.shape[:2], bool)
    if r not in ORELHA_POS: return out, m
    x0, y0 = ORELHA_POS[r]
    des = ORELHA_DESENHO if r == 1 else [l[::-1] for l in ORELHA_DESENHO]
    pele = np.array(pele, float)
    cores = {'O': np.array(contorno, float), 's': pele, 'h': pele * np.array([0.86, 0.70, 0.68])}
    for j, l in enumerate(des):
        for i, ch in enumerate(l):
            if ch == '.': continue
            out[y0 + j, x0 + i, :3] = cores[ch]; out[y0 + j, x0 + i, 3] = 255; m[y0 + j, x0 + i] = True
    return out, m

def pescoco(out, r, cabelo, cranio, pele, contorno):
    """onde o cabelo escondia o pescoço, entra pescoço (pele na sombra do queixo), da cabeça até o corpo"""
    tira = cabelo & ~cranio & (out[..., 3] == 0)
    ys = np.where(tira.any(1))[0]
    if not ys.size: return out
    corpo = (out[..., 3] > 0) & ~cranio
    for y in range(LINHA_OLHO[r] + 4, 96):
        if corpo[y].sum() > 6 and not tira[y].any():
            xs = np.where(corpo[y])[0]; break
    else:
        return out
    ins = 3 if r in (0, 3) else 2
    x0, x1 = xs[0] + ins, xs[-1] - ins
    if r == 1: x0, x1 = x0 + 1, x1 - 1       # o pescoço fica um pouco atrás do meio do corpo
    if r == 2: x0, x1 = x0 + 1, x1 - 1
    z = tira.copy(); z[:LINHA_OLHO[r] + 4] = False; z[:, :x0] = False; z[:, x1 + 1:] = False
    sombra = np.array(pele, float) * np.array([0.86, 0.72, 0.70])
    out[z, :3] = sombra; out[z, 3] = 255
    for y in np.where(z.any(1))[0]:
        xs_ = np.where(z[y])[0]; out[y, xs_[0], :3] = contorno; out[y, xs_[-1], :3] = contorno
    return out
