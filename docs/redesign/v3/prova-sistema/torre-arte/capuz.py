"""gera-capuz/capuz.png -> capuz.png (44 quadros de largura livres, 2 quadros: parado e respiração), na grade dos chibis."""
from PIL import Image
import numpy as np
from collections import Counter
ALT = 86
i = np.asarray(Image.open('gera-capuz/capuz.png').convert('RGB')).astype(int)
fora = (i[..., 1] > 130) & (i[..., 1] - np.maximum(i[..., 0], i[..., 2]) > 60)
ys, xs = np.where(~fora); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
i = i[y0:y1, x0:x1]; fora = fora[y0:y1, x0:x1]; H, W = fora.shape
larg = round(W * ALT / H); q = Image.fromarray(i.astype(np.uint8)).quantize(18, kmeans=3); idx = np.asarray(q).copy(); pal = np.asarray(q.getpalette()[:54]).reshape(-1, 3)
o = np.zeros((ALT, larg, 4), np.uint8)
for y in range(ALT):
    for x in range(larg):
        a = slice(int(y * H / ALT), int((y + 1) * H / ALT)); b = slice(int(x * W / larg), int((x + 1) * W / larg)); f = fora[a, b]
        if f.mean() > .5: continue
        v = idx[a, b][~f]; c = Counter(v.tolist())
        lum = {k: pal[k].sum() for k in c}
        for k in c: 
            if lum[k] < 90: c[k] *= 1.35   # o contorno resiste à redução
            if lum[k] > 480: c[k] *= 1.2
        p = pal[c.most_common(1)[0][0]].astype(float)
        if p[1] > p[0] + 25 and p[1] > p[2] + 25: p[:] = (12, 8, 16)
        if p.sum() < 420: g = p.mean(); p = (p * .62 + g * .38) * .9 + np.array((0, 0, 6))   # menos roxo, mais carvão
        o[y, x] = (*np.clip(p, 0, 255).astype(int), 255)
A = o[..., 3] > 0; viz = np.pad(A, 1); borda = A & ~(viz[:-2, 1:-1] & viz[2:, 1:-1] & viz[1:-1, :-2] & viz[1:-1, 2:])
o[borda & (o[..., :3].sum(-1) < 420), :3] = (10, 8, 16)      # contorno escuro contínuo
# broche (ampulheta partida) e a linha entre as mãos, à mão
D = {'.': None, 'k': (10, 8, 16), 'p': (206, 200, 214), 'c': (150, 144, 162), 's': (98, 92, 112)}
for n, l in enumerate(('kkkkkkkk', 'kppckpck', 'kkpskckk', '.kkckkk.', '..kkck..', '.kckkkk.', 'kkcskpkk', 'kcpkpppk', 'kkkkkkkk')):
    for m, ch in enumerate(l):
        if D[ch]: o[33 + n, 17 + m] = (*D[ch], 255)
for x, y in ((21, 52), (20, 53), (20, 54), (19, 55)): o[y, x, :3] = (120, 98, 108)
corte = round(ALT * .60); f2 = np.zeros_like(o); f2[corte:] = o[corte:]; f2[1:corte] = o[:corte - 1]   # respira: a cabeça e os ombros descem 1 px
Image.fromarray(np.hstack([o, f2]), 'RGBA').save('capuz.png', optimize=True); print(o.shape)
r = Image.new('RGBA', (46, 46)); r.paste(Image.fromarray(o, 'RGBA').crop((0, 0, 41, 41)), (4, 5)); r.save('capuz-rosto.png', optimize=True)   # o retrato redondo
