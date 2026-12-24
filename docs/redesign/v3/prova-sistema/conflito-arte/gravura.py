"""Transforma arte pintada em gravura em aço: traços finos que seguem a forma, claros sobre azul-noite.
uso: python gravura.py entrada.png saida.png [escala] [verde]"""
import sys
import numpy as np
from PIL import Image

def gauss(a, s):
    r = max(1, int(s * 3)); x = np.arange(-r, r + 1); k = np.exp(-x * x / (2 * s * s)); k /= k.sum(); k = k.astype(np.float32)
    for ax in (0, 1):
        p = np.pad(a, [(r, r) if i == ax else (0, 0) for i in range(2)], mode='edge'); o = np.zeros_like(a)
        for i, w in enumerate(k): o += w * (p[i:i + a.shape[0], :] if ax == 0 else p[:, i:i + a.shape[1]])
        a = o
    return a

def pega(a, y, x):
    h, w = a.shape; return a[np.clip(y.round().astype(np.int32), 0, h - 1), np.clip(x.round().astype(np.int32), 0, w - 1)]

def risca(tx, ty, n, semente, passo=.9):   # ruído arrastado ao longo da forma: vira um feixe de traços
    h, w = tx.shape; g = np.random.default_rng(semente).random((h, w)).astype(np.float32); g = gauss(g, .62)
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32); s = g.copy()
    for sg in (1, -1):
        y, x = Y.copy(), X.copy(); vy, vx = ty * sg, tx * sg
        for _ in range(n):
            y += vy * passo; x += vx * passo; s += pega(g, y, x)
            ny, nx = pega(ty, y, x), pega(tx, y, x); q = np.sign(ny * vy + nx * vx); q[q == 0] = 1; vy, vx = ny * q, nx * q
    m = gauss(s, 6); d = s - m; return d / (np.sqrt(gauss(d * d, 9)) + 1e-6)

def grava(im, esc=1.0, forca=1.0):
    if esc != 1: im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
    c = np.asarray(im.convert('RGB')).astype(np.float32) / 255; L = c @ np.array([.3, .59, .11], np.float32)
    s = gauss(L, 1.6); gy, gx = np.gradient(s); J = [gauss(v, 5) for v in (gx * gx, gy * gy, gx * gy)]
    ang = .5 * np.arctan2(2 * J[2], J[0] - J[1]) + np.pi / 2; coer = np.sqrt((J[0] - J[1]) ** 2 + 4 * J[2] ** 2); f = np.clip(coer / 2.5e-4, 0, 1)
    # onde não há forma, os traços caem numa diagonal suave
    b2 = np.stack([np.cos(2 * ang) * f + np.cos(2 * .62) * (1 - f) * .6, np.sin(2 * ang) * f + np.sin(2 * .62) * (1 - f) * .6]); b2 = [gauss(v, 3) for v in b2]; ang = .5 * np.arctan2(b2[1], b2[0])
    tx, ty = np.cos(ang).astype(np.float32), np.sin(ang).astype(np.float32)
    a = risca(tx, ty, 11, 3); b = risca(-ty, tx, 7, 8)
    lo, hi = np.percentile(L, 1), np.percentile(L, 99.3); T = np.clip((L - lo) / (hi - lo), 0, 1) ** .92
    loc = np.clip((L - gauss(L, 14)) * 1.6, -.25, .35); T = np.clip(T + loc, 0, 1)
    k = lambda v, t: 1 / (1 + np.exp(-(v - t) * 3.4))
    l1 = k(a, 1.55 - 2.9 * T); l2 = k(b, 1.9 - 2.6 * T)
    vivo = np.clip((1 - c.min(2) / (c.max(2) + 1e-4)) * 1.4 - .55, 0, 1); T = np.clip(T + vivo * .16, 0, 1); l1 = k(a, 1.55 - 2.9 * T)
    vazio = np.clip(gauss((np.abs(gx) + np.abs(gy)) * 60, 12), .25, 1) if im.width > 0 else 1
    tinta = np.clip(l1 * (.42 + .58 * l2) + np.clip(T - .86, 0, 1) * 1.3, 0, 1) * (.32 + .68 * np.clip(T * 1.25, 0, 1)) * vazio
    borda = gauss(L, 1.0) - gauss(L, 2.6); tinta = np.clip(tinta - np.clip(-borda * 5, 0, .8) + np.clip(borda * 5, 0, .55), 0, 1)
    # cor: o papel é azul-noite; o traço leva a cor da pintura, mais fria e mais calada
    mx = c.max(2, keepdims=True) + 1e-4; cor = c / mx; cinza = np.array([.86, .90, .97], np.float32); sat = (1 - c.min(2, keepdims=True) / mx); m = np.clip(sat * 1.5 - .3, 0, .95); cor = cinza * (1 - m) + cor * m
    fundo = np.array([.016, .025, .05], np.float32) + c * (.12 + .72 * np.clip(sat * 1.4 - .55, 0, 1))
    out = fundo + (cor - fundo) * (tinta[..., None] * forca)
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))

if __name__ == '__main__':
    e, s = sys.argv[1:3]; esc = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0; im = Image.open(e)
    if len(sys.argv) > 4:   # fundo verde
        v = np.asarray(im.convert('RGB')).astype(np.float32) / 255; ex = v[..., 1] - np.maximum(v[..., 0], v[..., 2]); al = np.clip(1 - (ex - .06) / .22, 0, 1); v[..., 1] = np.minimum(v[..., 1], np.maximum(v[..., 0], v[..., 2]) * 1.02)
        # preenche o verde com o tom da figura para o traço não estourar na borda
        v = v * al[..., None] + (1 - al[..., None]) * .12; g = grava(Image.fromarray((v * 255).astype(np.uint8)), esc); A = Image.fromarray((al * 255).astype(np.uint8)).resize(g.size, Image.LANCZOS); g.putalpha(A); g.save(s)
    else: grava(im, esc).save(s)
