"""Segunda leva de gravuras (bancada, berço, nicho dos níveis, cadeado, gaveta aberta, envelope, papel queimado), já com cor. Rodar daqui: python prepara2.py"""
import sys; sys.path.insert(0, '../torre-arte')
from PIL import Image, ImageOps, ImageFilter, ImageDraw
import numpy as np
from prepara_base import silhueta
rng = np.random.default_rng(7)
R = {'e': [(0, (9, 17, 33)), (70, (43, 57, 82)), (150, (143, 160, 184)), (255, (244, 248, 252))],      # aço no escuro
     'c': [(0, (38, 62, 98)), (70, (74, 104, 146)), (150, (158, 182, 210)), (255, (250, 252, 255))],   # aço no claro
     'f': [(0, (52, 64, 86)), (60, (92, 107, 132)), (150, (176, 190, 209)), (255, (252, 254, 255))]}   # papel metalizado
def rampa(g, k):
    a = np.asarray(g, np.float32); xs = [p[0] for p in R[k]]; return np.stack([np.interp(a, xs, [p[1][c] for p in R[k]]) for c in range(3)], -1).astype(np.uint8)
def grava(rgb, al, nome, larg, q=86):
    im = Image.fromarray(np.dstack([rgb, np.asarray(al, np.uint8)]), 'RGBA'); im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS); im.save(f'gravura/{nome}.webp', 'WEBP', quality=q, method=6, alpha_quality=88); print(nome, im.size)
def abre(n, caixa): return ImageOps.grayscale(Image.open(f'gera-{n}/{n}.png')).crop(caixa)
# aro da bancada: o miolo some; ficam o aro, os cantos e a renda do meio
g = abre('bancada', (18, 68, 1516, 946)); W, H = g.size
al = silhueta(g, 7); m = Image.new('L', g.size, 255); d = ImageDraw.Draw(m); d.rectangle((101, 106, W - 102, H - 107), fill=0)
for x, y in ((0, 0), (W - 128, 0), (0, H - 128), (W - 128, H - 128)): d.rectangle((x, y, x + 128, y + 128), fill=255)
cant = silhueta(g, 5, vaza=True); fora = np.where(np.asarray(m) > 0, np.asarray(al), 0).astype(np.uint8)
ins = np.zeros((H, W), bool); ins[106:H - 107, 101:W - 101] = True; fora = np.where(ins, np.minimum(fora, np.asarray(cant)), fora)
for k in 'ec': grava(rampa(g, k), fora, f'aro-{k}', 1100)
# tábuas: só o risco
t = np.asarray(g.crop((112, 118, W - 112, H - 150)), np.float32); a = np.clip((t - 18) * 1.5, 0, 255)
grava(np.full(t.shape + (3,), (150, 174, 208), np.uint8), a * .62, 'tampo-e', 760, 78); grava(np.full(t.shape + (3,), (40, 66, 104), np.uint8), a * .7, 'tampo-c', 760, 78)
# berço e nicho
g = abre('berco', (147, 51, 801, 965)); W, H = g.size; al = np.asarray(silhueta(g, 7)).copy().astype(np.float32); al[78:H - 46, 68:W - 46] *= 0; cant = np.asarray(silhueta(g, 5, vaza=True), np.float32); al = np.maximum(al, cant)
for k in 'ec': grava(rampa(g, k), al, f'berco-{k}', 220)
g = abre('berco', (1025, 19, 1385, 986))
for k in 'ec': grava(rampa(g, k), silhueta(g, 5, vaza=True), f'nicho-{k}', 200)
# cadeado e gaveta aberta
g = abre('cadeado', (100, 0, 924, 950)); al = np.asarray(silhueta(g, 9)).copy(); y, x = np.mgrid[:g.height, :g.width]; b = np.asarray(g.point(lambda v: 255 if v > 40 else 0)); arco = Image.fromarray(((b > 0) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)); ImageDraw.floodfill(arco, (g.width // 2, 200), 128); vao = np.asarray(arco) == 128; al[vao & (y < 372)] = 0
bb = Image.fromarray(al).getbbox(); g2 = g.crop(bb); al2 = al[bb[1]:bb[3], bb[0]:bb[2]]
for k in 'ec': grava(rampa(g2, k), al2, f'cadeado-{k}', 320)
g = abre('cadeado', (26, 1004, 992, 1490))
for k in 'ec': grava(rampa(g, k), silhueta(g, 9), f'gaveta-vazia-{k}', 520)
# envelope: a tira de cima se rasga; o resto fica
g = abre('envelope', (41, 16, 983, 1516)); W, H = g.size; al = np.asarray(silhueta(g, 9)).copy(); jan = Image.new('L', g.size, 0); ImageDraw.Draw(jan).rounded_rectangle((82, 200, W - 83, H - 200), 26, fill=255); al = np.where(np.asarray(jan) > 0, np.minimum(al, np.asarray(silhueta(g, 5, vaza=True))), al)
rgb = rampa(g, 'f'); C = 172; print('envelope', W, H, 'corte', C / H)
grava(rgb[:C], al[:C], 'env-tira', 560); c = al.copy(); c[:C] = 0; grava(rgb, c, 'env-corpo', 560)
# papel queimado: três bordas irregulares (máscara do que sobra + o fio de brasa)
w, h = 210, 300
def ruido(n, o): return np.interp(np.linspace(0, o, n), np.arange(o + 1), rng.random(o + 1))
for i in range(3):
    bx = np.full(w, 0.); 
    for o, f in ((3, .20), (7, .11), (17, .05), (46, .022), (105, .014)): bx += (ruido(w, o) - .5) * f * 2
    top = (.40 + bx + (.05 if i == 1 else 0) * np.linspace(-1, 1, w) + (np.linspace(-.12, .12, w) if i == 2 else 0)) * h
    yy, xx = np.mgrid[:h, :w]; dist = yy - top[None, :]
    lat = 3 + 6 * ruido(h, 20); esq = xx - lat[:, None]; dirr = (w - 1 - xx) - (3 + 6 * ruido(h, 23))[:, None]; dd = np.minimum(dist, np.minimum(esq * 2, dirr * 2) + np.clip((yy - .62 * h) / 4, 0, 60))
    for _ in range(2 + i):  # furos
        cx, cy, rr = rng.uniform(.2, .8) * w, rng.uniform(.55, .8) * h, rng.uniform(5, 13); q = np.hypot(xx - cx, yy - cy) - rr * (1 + .16 * np.sin(np.arctan2(yy - cy, xx - cx) * 3 + i) + .08 * np.sin(np.arctan2(yy - cy, xx - cx) * 7 + 2 * i)); dd = np.minimum(dd, q)
    ma = np.clip(dd * 160, 0, 255); grava(np.full((h, w, 3), 255, np.uint8), ma, f'queima-{i+1}', w)
    fio = np.exp(-((dd - 1.6) / 1.5) ** 2); car = np.clip(1 - dd / 26, 0, 1) * (dd > 0)   # carvão perto da borda, brasa só no fio
    rgbq = np.zeros((h, w, 3)); rgbq += (12, 9, 9); f3 = fio[..., None]; rgbq = rgbq * (1 - f3) + np.array((255, 138, 54)) * f3; alq = np.clip(np.maximum(car ** .7 * .96, fio), 0, 1) * (dd > 0) * 255
    grava(rgbq.astype(np.uint8), alq, f'brasa-{i+1}', w, 90)
