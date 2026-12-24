"""Gravura branca no preto → camadas para o CSS pintar de aço:
   <nome>-tinta.webp (a linha), <nome>-corpo.webp (a silhueta cheia, tapa o céu), <nome>-escura.webp (a linha no tema claro)."""
from PIL import Image, ImageOps, ImageFilter, ImageDraw
import numpy as np
from prepara_base import silhueta, alfa
def salva(g, nome, larg=None, tira=None, fecha=9):
    s = silhueta(g, fecha, nome.startswith(('chave', 'curta')))
    if tira:
        for r in tira: ImageDraw.Draw(s).rectangle(r, fill=0)      # nuvens não têm corpo
        for semente, f in VAOS:                                       # o céu aparece dentro das voltas das correntes
            if s.getpixel(semente):
                q = g.point(lambda v: 255 if v > 46 else 0).filter(ImageFilter.MaxFilter(f)); assert q.getpixel(semente) == 0, semente; ImageDraw.floodfill(q, semente, 128)
                v = q.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(f - 2)); print(semente, v.getbbox()); s.paste(0, mask=v)
    L = np.asarray(g, np.float32) / 255; S = np.asarray(s, np.float32) / 255
    if tira: x = np.linspace(0, 1, L.shape[1]); f = np.clip(np.minimum(x, 1 - x) / .09, 0, 1); L[800:] *= f
    for suf, a in (('tinta', np.clip((L - .10) / .74, 0, 1)), ('luz', np.clip((L - .42) / .4, 0, 1)), ('corpo', S), ('escura', S * np.clip((.80 - L) / .66, 0, 1))):
        im = alfa(a)
        if larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
        im.save(f'gravura/{nome}-{suf}.webp', 'WEBP', quality=84, method=6, alpha_quality=72)
        if nome == 'ilha': im.resize((1024, 683), Image.LANCZOS).save(f'gravura/{nome}-{suf}-p.webp', 'WEBP', quality=84, method=6, alpha_quality=72)
    print(nome, g.size)
def selo():
    g = ImageOps.grayscale(Image.open('gera-selo/selo.png')); b = g.point(lambda v: 255 if v > 60 else 0).getbbox(); g = g.crop(b); print('selo', g.size)
    t = Image.new('L', (g.width + 16, g.height + 16)); t.paste(g, (8, 8)); salva(t, 'selo', 560); salva(t.filter(ImageFilter.GaussianBlur(2.5)).point(lambda v: min(255, int(max(0, v - 40) * 1.7))), 'selo-mini', 120)
    a = ImageOps.grayscale(Image.open('gera-aro/aro.png')); alfa(np.clip((np.asarray(a, np.float32) / 255 - .1) / .6, 0, 1)).resize((900, 900), Image.LANCZOS).save('gravura/aro-tinta.webp', 'WEBP', quality=84, method=6, alpha_quality=80)
selo()
i = ImageOps.grayscale(Image.open('ilha-g1.png')); W, H = i.size
VAOS = [((370, 810), 11), ((920, 930), 11), ((1110, 830), 11), ((268, 755), 5), ((1285, 745), 5)]
salva(i, 'ilha', tira=((0, 830, 285, H), (0, 876, 335, H), (0, 895, 415, H), (1220, 790, W, H), (1150, 895, W, H)))
k = ImageOps.grayscale(Image.open('chaves-g1.png')); w = k.width // 3
def dente(k, cx):
    """refaz o dente: espessura à direita e embaixo, borda chanfrada e a mesma hachura da haste"""
    a = np.asarray(k, np.float32).copy(); x0, y0, x1, y1 = cx
    m = Image.fromarray(a[y0:y1, x0:x1].astype(np.uint8)).point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
    M = np.asarray(m) > 127; h, l = M.shape
    def des(M, dx, dy): o = np.zeros_like(M); o[max(0, dy):h + min(0, dy), max(0, dx):l + min(0, dx)] = M[max(0, -dy):h - max(0, dy), max(0, -dx):l - max(0, dx)]; return o
    claro = M & ~(des(M, 5, 5)); escuro = M & ~(des(M, -11, -11)); quina = M & des(M, -11, -11) & ~des(M, -13, -13); yy, xx = np.mgrid[0:h, 0:l]
    tom = .78 - .5 * (xx / l) - .16 * (yy / h); f = np.abs(((yy + .16 * xx) / 5) % 1 - .5) * 2
    f2 = np.abs(((yy - .9 * xx) / 5) % 1 - .5) * 2
    o = np.clip((tom - f) * 2.6 + .5, 0, 1) * 235
    o = np.where(escuro, np.clip((.3 - f2) * 2.6 + .5, 0, 1) * 170, o); o = np.where(claro & ~escuro, 250, o); o = np.where(quina, 245, o); o = o * np.clip(.3 + xx / 22, .3, 1)
    borda = M & ~np.asarray(m.filter(ImageFilter.MinFilter(3))).astype(bool); o = np.where(borda, 225, o)
    a[y0:y1, x0:x1] = np.where(M, o, 0); return Image.fromarray(a.astype(np.uint8))
for cx in ((312, 832, 440, 972), (790, 832, 912, 972), (1269, 832, 1390, 972)): k = dente(k, cx)
k.save('chaves-g2.png')
for n, nome in enumerate(['imperador', 'observatorio', 'picadeiro']):
    c = k.crop((n * w, 0, (n + 1) * w, k.height)); b = c.point(lambda v: 255 if v > 60 else 0).getbbox(); c = c.crop(b)
    L = round(c.height * .44); t = Image.new('L', (max(L, c.width) + 16, c.height + 16)); t.paste(c, ((t.width - c.width) // 2, 8)); salva(t, 'chave-' + nome, 300)
    # curta: some um pedaço da haste lisa, a cabeça e o dente ficam maiores nos tamanhos pequenos
    p, q = 575 - b[1], 782 - b[1]; r = Image.new('L', (c.width + 16, c.height - (q - p) + 16)); r.paste(c.crop((0, 0, c.width, p)), (8, 8)); r.paste(c.crop((0, q, c.width, c.height)), (8, 8 + p))
    r = r.filter(ImageFilter.GaussianBlur(1.4))
    # dente cheio e claro, só com o recorte do símbolo
    X0, Y0 = (312, 790, 1269)[n] - n * w - b[0] + 8, 832 - b[1] - (q - p) + 8; D = r.crop((X0, Y0, r.width, Y0 + 140))
    M = D.point(lambda v: 255 if v > 30 else 0).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)); r.paste(235, (X0, Y0), M)
    e = Image.new('L', (round(r.height * .56), r.height)); e.paste(r, ((e.width - r.width) // 2, 0)); r = e; r = r.point(lambda v: min(255, int(max(0, v - 34) * 1.45))); salva(r, 'curta-' + nome, 200); print('curta', r.size)
