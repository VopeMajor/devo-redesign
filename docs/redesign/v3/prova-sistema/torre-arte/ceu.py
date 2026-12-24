"""Céu em linha regrada, como nas chapas de aço: riscas horizontais que engrossam onde há luz (lua, nuvens)."""
import numpy as np
from PIL import Image, ImageFilter
W, H, S = 1920, 1120, 2; rng = np.random.default_rng(7)
def ruido(w, h, fx, fy):
    a = Image.fromarray((rng.random((fy, fx)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC); return np.asarray(a, np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
nuv = ruido(W, H, 5, 14) * .5 + ruido(W, H, 11, 34) * .32 + ruido(W, H, 26, 80) * .18
nuv = np.clip((nuv - .5) / .22, 0, 1) * np.clip((yy / H - .06) / .3, 0, 1)
mx, my, r = 1330, 262, 74; d = np.hypot(xx - mx, yy - my)
halo = np.exp(-np.clip(d - r, 0, None) / 210) * .5
tom = .09 + .34 * nuv * (.45 + halo * 1.5) + halo * .42
p = 5.0; onda = 1.3 * np.sin(xx / 210 + yy / 70) + 1.1 * (ruido(W, H, 40, 6) - .5)
fase = np.abs(((yy + onda) / p) % 1 - .5) * 2                 # 0 no meio da risca
a = np.clip((tom - fase) * p / 2 + .5, 0, 1) * np.clip(.35 + tom * 1.3, 0, 1)
# a lua: disco claro com os mares em hachura curva
nx, ny = (xx - mx) / r, (yy - my) / r; dentro = np.clip((r - d) / 1.2, 0, 1)
# mares: manchas redondas postas à mão, com a borda quebrada por ruído, e a sombra de um lado
g = (ruido(W, H, 110, 64) - .5) * .5; mar = np.zeros_like(xx)
for cx, cy, rx, ry, f in [(-.38, -.42, .26, .24, .62), (.08, -.5, .2, .17, .55), (-.52, .02, .22, .32, .6), (.36, -.24, .22, .2, .55), (.5, .1, .15, .17, .5), (-.16, .3, .2, .15, .42), (.1, .68, .07, .07, .45), (-.12, -.1, .1, .08, .4)]:
    mar = np.maximum(mar, f * np.clip((1 - np.hypot((nx - cx) / rx, (ny - cy) / ry) + g) * 2.4, 0, 1))
mar = mar + np.clip(np.hypot(nx + .35, ny + .3) - .88, 0, 1) * 1.1
f2 = np.abs(((yy - my + 9 * nx * nx * np.sign(ny + .001)) / 3.2) % 1 - .5) * 2
lua = np.clip(((1 - mar) - f2 * .95) * 2 + .5, 0, 1)
a = np.where(d < r + 5, 0, a)
# a lua em buril: mares com contorno definido e hachura cruzada, crateras em traço, risca inclinada que abraça a esfera
N = 624; G = Image.open('lua-g1.png').convert('L'); G = G.crop(G.point(lambda v: 255 if v > 60 else 0).getbbox()).resize((N, N), Image.LANCZOS).filter(ImageFilter.GaussianBlur(15))
v, u = np.mgrid[0:N, 0:N].astype(np.float32); u = (u - N / 2 + .5) / (N / 2 - 3); v = (v - N / 2 + .5) / (N / 2 - 3); R = np.hypot(u, v)
ca, sa = np.cos(-.42), np.sin(-.42); p1 = v * ca + u * sa; p2 = u * ca - v * sa            # riscas a 24 graus
def riscas(c, n, larg): f = np.abs((c * n) % 1 - .5) * 2; return np.clip((larg - f) * (N / 2 / n) * .5 + .5, 0, 1)
mg = np.asarray(G, np.float32) / 255; lim = np.quantile(mg[R < .93], .36); mar = (mg < lim) & (R < .95)
gy, gx = np.gradient(mg); cont = np.clip(2.1 - np.abs(mg - lim) / np.maximum(np.hypot(gx, gy), 1e-4), 0, 1) * (R < .95)
som = np.clip(np.hypot(u + .4, v + .36) - .78, 0, 1)                                        # sombra embaixo, à direita
larg = np.clip(.8 - som * 1.5, .1, 1)
A = riscas(p1 + .22 * p2 * p2, 22, larg)
A = np.where(mar, riscas(p1 + .22 * p2 * p2, 22, np.clip(larg - .42, .1, 1)) * (1 - .85 * riscas(p2 + .2 * p1 * p1 + .012 * np.sin(p1 * 17), 11, .2 + .2 * ruido(N, N, 7, 7) + .12 * som)), A)
A = np.where(mar, A, np.maximum(A, .0)); A = A * (1 - cont * .0); A = np.maximum(A, cont * np.clip(1 - som * 1.6, .25, 1))
for cx, cy, r0 in [(-.13, .66, .085), (-.3, -.1, .062), (-.56, -.14, .045), (.12, .4, .06), (.3, .52, .05), (-.34, .44, .055), (.02, .24, .04), (.5, .28, .045), (-.1, -.72, .05), (.62, -.02, .035)]:
    d = np.hypot(u - cx, (v - cy) * 1.08); dentro = d < r0
    lado = ((u - cx) + (v - cy)) / r0
    A = np.where(dentro, riscas(p2, 34, np.clip(.5 + lado * .45, .05, .95)), A)                # hachura curta do outro lado da luz
    A = np.maximum(A * np.clip((np.abs(d - r0 * 1.16) - .012) * 90, 0, 1), np.clip(1.5 - np.abs(d - r0) * 210, 0, 1))
disco = np.clip((.985 - R) * 60, 0, 1); aro = np.clip(1.6 - np.abs(R - .985) * 170, 0, 1)
for nome, tl in (('tinta', np.maximum(A * disco, aro * np.clip(1 - som, .35, 1))), ('escura', np.maximum((1 - A) * disco, aro))):
    q = np.zeros((N, N, 4), np.uint8); q[..., :3] = 255; q[..., 3] = tl * 255; Image.fromarray(q, 'RGBA').save(f'gravura/lua-{nome}.webp', 'WEBP', quality=90, method=6, alpha_quality=70)
o = np.zeros((H, W, 4), np.uint8); o[..., :3] = 255; o[..., 3] = a * 255
Image.fromarray(o, 'RGBA').save('gravura/ceu-tinta.webp', 'WEBP', quality=84, method=6, alpha_quality=60)
Image.fromarray(o[..., 3]).save('ceu-ver.png')
