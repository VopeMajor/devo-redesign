"""Recorta as peças do teatro de papel da abertura (bonecos articulados e cenário em camadas).
Uso: python scripts/dev/recortar-teatro.py   -> public/images/prologue/t/*.webp e components/devo/intro/teatro/pecas.json
Só usa a arte que já existe em public/images/prologue; o que fica atrás de uma peça é pintado com a cor da vizinhança."""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
P = 'public/images/prologue/'; D = P + 't/'; os.makedirs(D, exist_ok=True); os.makedirs('components/devo/intro/teatro', exist_ok=True)
META = {}; IMGS = {}
def abre(f): return Image.open(P + f).convert('RGBA')
def masc(size, pol, pena=0):
    m = Image.new('L', (size[0] * 3, size[1] * 3), 0); ImageDraw.Draw(m).polygon([(x * 3, y * 3) for x, y in pol], fill=255); m = m.resize(size, Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(pena)) if pena else m
def corta(im, pol, pena=0):
    a = np.asarray(im).astype(float).copy(); a[..., 3] *= np.asarray(masc(im.size, pol, pena)) / 255; return Image.fromarray(a.astype('uint8'), 'RGBA')
def cobre(im, pol, modo='linha', cor=None):
    """some com a peça e pinta o que estava atrás: linha a linha, com a cor das duas margens."""
    a = np.asarray(im).astype(float).copy(); m = np.asarray(masc(im.size, pol).filter(ImageFilter.MaxFilter(3))) > 40
    for y in np.where(m.any(1))[0]:
        xs = np.where(m[y])[0]; ini = xs[0]; ant = xs[0]; faixas = []
        for x in xs[1:]:
            if x != ant + 1: faixas.append((ini, ant)); ini = x
            ant = x
        faixas.append((ini, ant))
        for i, f in faixas:
            e, d = a[y, max(0, i - 4)], a[y, min(a.shape[1] - 1, f + 4)]
            if cor is not None: a[y, i:f + 1] = (*cor, 255) if min(e[3], d[3]) > 200 or modo == 'cheio' else 0; continue
            if e[3] < 128 and d[3] < 128: a[y, i:f + 1] = 0; continue
            if e[3] < 128 or d[3] < 128: a[y, i:f + 1] = 0; continue
            t = np.linspace(0, 1, f - i + 1)[:, None]; a[y, i:f + 1] = e * (1 - t) + d * t
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def guarda(nome, im, pivo, q=92):
    """apara e guarda; o pivô é escrito na posição da peça aparada, e `em` diz onde ela fica no boneco."""
    # tira o verde do recorte antigo que sobrava no contorno
    v = np.asarray(im).astype(float).copy(); beira = np.asarray(im.getchannel('A').filter(ImageFilter.MinFilter(7))) < 250; teto_ = (v[..., 0] + v[..., 2]) / 2 + 4; v[..., 1] = np.where(beira & (v[..., 1] > teto_), teto_, v[..., 1]); im = Image.fromarray(v.astype('uint8'), 'RGBA')
    b = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); b = (max(0, b[0] - 2), max(0, b[1] - 2), min(im.width, b[2] + 2), min(im.height, b[3] + 2)); IMGS[nome] = im.crop(b); IMGS[nome].save(D + nome + '.webp', quality=q, method=6)
    META[nome] = dict(w=b[2] - b[0], h=b[3] - b[1], px=round(pivo[0] - b[0], 1), py=round(pivo[1] - b[1], 1), x=round(pivo[0], 1), y=round(pivo[1], 1))
def desl(pol, dx, dy=10): return [(x - dx, y - dy) for x, y in pol]
TUDO = lambda im: [(0, 0), (im.width, 0), (im.width, im.height), (0, im.height)]

# ---- a irmã
g = abre('girl.webp'); o = 10
braco = desl([(112, 170), (136, 178), (142, 240), (134, 300), (131, 345), (105, 362), (106, 388), (98, 434), (60, 436), (52, 405), (71, 380), (68, 352), (60, 330), (76, 262), (94, 200)], o)
pe = desl([(116, 500), (164, 500), (164, 640), (178, 658), (194, 688), (194, 718), (122, 718)], o); pd = desl([(164, 500), (216, 500), (248, 650), (248, 702), (194, 702), (194, 688), (179, 658), (164, 640)], o)
guarda('irma-perna-e', corta(g, pe), desl([(144, 500)], o)[0]); guarda('irma-perna-d', corta(g, pd), desl([(188, 500)], o)[0])
S3 = 3
def tinta(im, pol, cor, linhas=(), fina=1.6, borda=()):
    """pinta por baixo da peça: forma chapada + traços a nanquim, no estilo da arte."""
    c = Image.new('RGBA', (im.width * S3, im.height * S3)); d = ImageDraw.Draw(c); d.polygon([(x * S3, y * S3) for x, y in pol], fill=(*cor, 255))
    for l in linhas: d.line([(x * S3, y * S3) for x, y in l], fill=(74, 58, 50, 255), width=int(fina * S3), joint='curve')
    for l in borda: d.line([(x * S3, y * S3) for x, y in l], fill=(48, 36, 32, 255), width=int(2.4 * S3), joint='curve')
    im.alpha_composite(c.resize(im.size, Image.LANCZOS)); return im
def justo(im, pol, teste, dil=5):
    """dentro do polígono, só a peça: pela cor, com os furos fechados e o contorno junto."""
    a = np.asarray(im).astype(int); m = (teste(a) & (a[..., 3] > 200) & (np.asarray(masc(im.size, pol)) > 128)).astype('uint8') * 255
    m = Image.fromarray(m).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    big = Image.new('L', (im.width + 2, im.height + 2), 0); big.paste(m, (1, 1)); ImageDraw.floodfill(big, (0, 0), 128); f = np.asarray(big)[1:-1, 1:-1] != 128
    m = Image.fromarray(f.astype('uint8') * 255).filter(ImageFilter.MaxFilter(dil)).filter(ImageFilter.GaussianBlur(.7)); r = np.asarray(im).astype(float).copy(); r[..., 3] *= np.asarray(m) / 255; return Image.fromarray(r.astype('uint8'), 'RGBA')
claro = lambda a: (a[..., 0] > 188) & (a[..., 1] > 165)
guarda('irma-braco', justo(g, braco, claro), desl([(118, 192)], o)[0])
corpo = g.copy(); a = np.asarray(corpo).copy(); a[np.asarray(masc(g.size, braco).filter(ImageFilter.MaxFilter(13))) > 60, 3] = 0; corpo = Image.fromarray(a, 'RGBA'); base = Image.new('RGBA', g.size)
CAB, VES = g.getpixel((250 - o, 250 - o + 0))[:3], g.getpixel((170 - o, 360 - o))[:3]
0 and tinta(base, desl([(90, 150), (146, 150), (150, 262), (144, 300), (136, 312), (122, 318), (112, 311), (98, 318), (84, 306), (72, 292), (64, 262), (74, 214)], o), (173, 147, 118), [desl(l, o) for l in ([(104, 160), (92, 215), (96, 262), (86, 300)], [(118, 165), (108, 225), (112, 270), (115, 306)], [(130, 170), (124, 230), (128, 290)])])
tinta(base, desl([(134, 166), (186, 180), (186, 290), (150, 290), (146, 240)], o), VES, [], borda=[desl([(140, 180), (148, 240), (147, 278)], o)])
tinta(base, desl([(148, 276), (200, 276), (200, 480), (100, 470), (40, 440), (32, 412), (70, 350), (112, 306)], o), VES, [desl(l, o) for l in ([(150, 290), (128, 340), (118, 400)], [(160, 292), (146, 350)])], borda=[desl([(148, 277), (116, 305), (72, 350), (34, 412)], o)])
base.alpha_composite(corpo); corpo = base
saia = Image.new('L', g.size, 0); ImageDraw.Draw(saia).rectangle((0, 0, g.width, 512), fill=255)
a = np.asarray(corpo).copy(); a[..., 3] = np.minimum(a[..., 3], np.asarray(saia))
# as pernas somem do corpo; a barra de renda fica
for y in range(496, 512): pass
cab = desl([(10, 0), (330, 0), (330, 190), (232, 186), (214, 172), (196, 164), (184, 158), (160, 152), (138, 150), (120, 168), (10, 190)], o)
guarda('irma-cabeca', corta(g, cab, 3), desl([(172, 166)], o)[0])
b = a.astype(float); mc = np.asarray(masc(g.size, desl([(0, 0), (340, 0), (340, 172), (232, 170), (206, 152), (150, 142), (112, 150), (0, 172)], o), 3)) / 255; b[..., 3] *= 1 - mc
guarda('irma-corpo', Image.fromarray(b.astype('uint8'), 'RGBA'), desl([(168, 520)], o)[0])

# ---- o caçula
m = abre('boy.webp'); o = 337
braco = desl([(388, 230), (398, 262), (388, 330), (370, 398), (369, 425), (366, 464), (343, 464), (338, 425), (334, 395), (348, 330), (364, 262)], o)
pe = desl([(376, 484), (446, 484), (446, 720), (340, 720), (340, 640), (376, 640)], o); pd = desl([(455, 484), (545, 484), (545, 720), (455, 720)], o)
guarda('cacula-braco', justo(m, braco, lambda a: ((a[..., 0] > 188) & (a[..., 1] > 165)) | ((a[..., 2] > a[..., 0] + 8) & (np.mgrid[0:m.height, 0:m.width][0] < 418) & (np.mgrid[0:m.height, 0:m.width][0] > 380))), desl([(384, 250)], o)[0]); guarda('cacula-perna-e', corta(m, pe), desl([(408, 484)], o)[0]); guarda('cacula-perna-d', corta(m, pd), desl([(496, 484)], o)[0])
cab = desl([(330, 0), (590, 0), (590, 172), (520, 190), (482, 194), (470, 206), (432, 206), (405, 198), (376, 176), (330, 160)], o)
guarda('cacula-cabeca', corta(m, cab, 1), desl([(454, 208)], o)[0])
c = m.copy(); a = np.asarray(c).copy(); a[np.asarray(masc(m.size, braco).filter(ImageFilter.MaxFilter(11))) > 60, 3] = 0; c = Image.fromarray(a, 'RGBA'); base = Image.new('RGBA', m.size)
tinta(base, desl([(382, 222), (420, 232), (420, 404), (368, 401), (374, 330), (380, 262)], o), m.getpixel((430 - o, 385 - 10))[:3], [], borda=[desl([(386, 236), (386, 270), (376, 335), (369, 400), (384, 405)], o)])
tinta(base, desl([(370, 400), (400, 404), (400, 484), (364, 480)], o), m.getpixel((400 - o, 450 - 10))[:3], [], borda=[desl([(371, 402), (365, 480)], o)]); base.alpha_composite(c); c = base; a = np.asarray(c).astype(float).copy(); a[486 - 10:, :, 3] = 0
mc = np.asarray(masc(m.size, desl([(330, 0), (590, 0), (590, 172), (520, 192), (478, 196), (478, 198), (432, 200), (405, 200), (376, 180), (330, 164)], o))) / 255; a[..., 3] *= 1 - mc
guarda('cacula-corpo', Image.fromarray(a.astype('uint8'), 'RGBA'), desl([(442, 488)], o)[0])

# ---- os dois de mãos dadas
k = abre('kids-hands.webp'); o = 594
for nome, pol, piv in [('par-perna-1', [(684, 540), (734, 540), (734, 712), (684, 712)], (712, 540)), ('par-perna-2', [(734, 540), (790, 540), (790, 712), (734, 712)], (757, 540)), ('par-perna-3', [(930, 508), (1006, 508), (1006, 712), (930, 712)], (977, 508)), ('par-perna-4', [(1006, 508), (1085, 508), (1085, 712), (1006, 712)], (1037, 508))]:
    im = corta(k, desl(pol, o))
    if nome in ('par-perna-1', 'par-perna-2'):
        # a renda fica na saia; a meia sobe por baixo dela, para nunca abrir um vão quando a perna balança
        v = np.asarray(im).copy(); y0 = 562 - 10
        for y in range(y0 - 74, y0): v[y] = v[y0]
        im = Image.fromarray(v, 'RGBA')
    guarda(nome, im, desl([piv], o)[0])
guarda('par-cabeca-a', corta(k, desl([(590, 0), (870, 0), (870, 176), (790, 190), (752, 174), (729, 172), (706, 174), (672, 190), (590, 176)], o), 3), desl([(729, 172)], o)[0])
guarda('par-cabeca-b', corta(k, desl([(925, 40), (1110, 40), (1110, 210), (1034, 222), (1006, 228), (980, 222), (925, 206)], o), 1), desl([(1006, 226)], o)[0])
def semrosto(nome, elipses):
    """tira o rosto pintado (olhos, sobrancelhas, nariz, boca) e refaz a pele por difusão; o rosto vivo é desenhado em rostos.ts."""
    im = IMGS[nome].convert('RGBA'); a = np.asarray(im).astype(float).copy(); m = np.zeros(a.shape[:2], bool); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    for cx, cy, rx, ry in elipses: m |= ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1
    pele = np.median(a[..., :3][m], axis=0); longe = np.abs(a[..., :3] - pele).sum(-1); aba = lambda b_, n: np.asarray(Image.fromarray(b_.astype('uint8') * 255).filter(ImageFilter.MaxFilter(n))) > 0
    # tinta do rosto: tudo o que começa dentro das elipses, seguido um pouco para fora; cabelo e contorno (ligados à borda) ficam
    d = aba(m & (longe > 16), 5) & aba(m, 3); fonte = (longe < 40) & ~d & (a[..., 3] > 240)
    c = a[..., :3].copy(); peso = fonte.astype(float); som = c * peso[..., None]
    def borra(v, r_):
        n_ = int(r_ * 3); g_ = np.exp(-.5 * (np.arange(-n_, n_ + 1) / r_) ** 2)
        for e_ in (0, 1): v = np.apply_along_axis(lambda l_: np.convolve(l_, g_)[n_:-n_], e_, v)
        return v
    P_ = sum(borra(peso, r_) * k_ for r_, k_ in ((3, 1), (9, .05), (24, .002))) + 1e-7; C_ = np.stack([sum(borra(som[..., i], r_) * k_ for r_, k_ in ((3, 1), (9, .05), (24, .002))) for i in range(3)], -1) / P_[..., None]; c[d] = C_[d]
    rng = np.random.default_rng(4); c[d] += rng.normal(0, 1.6, (int(d.sum()), 1)); a[..., :3] = c
    Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').save(D + nome + '.webp', quality=94, method=6)
semrosto('par-cabeca-a', [(85, 104, 16, 9), (140, 104, 16, 9), (80, 89.5, 17, 3.6), (141, 89.5, 17, 3.6), (111, 123, 4, 4), (111.7, 134.5, 12, 7), (80, 118, 10, 6), (144, 118, 9, 6), (133, 95, 13, 5), (91, 95, 13, 5)])
semrosto('par-cabeca-b', [(47.6, 112, 16, 12), (96.3, 112, 16, 12), (44, 96.5, 15, 5), (99, 95, 14, 5), (72, 141.5, 15, 6), (70.6, 130, 4, 4)])
semrosto('irma-cabeca', [(119.5, 97, 15, 11), (158.6, 97, 8.6, 11), (161, 84, 10, 6), (144, 123, 7, 4), (150, 111.6, 4, 4)])
semrosto('cacula-cabeca', [(57, 139, 14.5, 14), (115, 139, 20, 14), (58, 122, 14, 8), (101.5, 120, 16, 7.5), (79, 172.6, 9, 5), (72.6, 157, 4, 4), (45, 128, 5, 5), (133, 129, 5, 6), (120, 150, 16, 6), (54, 150, 12, 5)])
# na queda o cabelo dela não encosta no vestido pintado: a base termina em pontas de mecha, com contorno
m_ = META['par-cabeca-a']; bx, by = round(m_['x'] - m_['px']), round(m_['y'] - m_['py']); lar, alt = m_['w'], m_['h'] + 6
base = k.crop((bx, by, bx + lar, by + alt)); base.alpha_composite(Image.open(D + 'par-cabeca-a.webp').convert('RGBA'), (0, 0))
def pontas(l):
    r_ = [l[0]]
    for i_ in range(1, len(l) - 1, 2):
        (x0, y0), (x1, y1), (x2, y2) = l[i_ - 1:i_ + 2]
        for q_, r2 in (((x0, y0), (x1, y1)), ((x1, y1), (x2, y2))):
            cx_, cy_ = (q_[0] + r2[0]) / 2 - 3, (q_[1] + r2[1]) / 2; r_ += [((1 - t_) ** 2 * q_[0] + 2 * t_ * (1 - t_) * cx_ + t_ * t_ * r2[0], (1 - t_) ** 2 * q_[1] + 2 * t_ * (1 - t_) * cy_ + t_ * t_ * r2[1]) for t_ in np.linspace(.12, 1, 8)]
    return r_
esq = pontas([(-2, 150), (9, 174), (19, 157), (33, 178), (43, 160), (57, 175), (68, 160), (80, 167), (95, 156)]); dir_ = [(lar - x, y) for x, y in esq][::-1]
base.putalpha(Image.fromarray((np.asarray(base.getchannel('A')).astype(float) * np.asarray(masc(base.size, [(-2, -2), *esq, (97, 164), (129, 164), *dir_, (lar + 2, -2)])) / 255).astype('uint8')))
cont = Image.new('RGBA', base.size); tinta(cont, [(0, 0), (0, 0), (0, 0)], (0, 0, 0), [], borda=[esq, dir_])
# o contorno só onde há cabelo
cont.putalpha(Image.fromarray(np.minimum(np.asarray(cont.getchannel('A')), np.asarray(base.getchannel('A').filter(ImageFilter.MaxFilter(3)))))); base.alpha_composite(cont)
guarda('a-cabeca', base, (m_['px'], m_['py'])); META['a-cabeca'].update(x=m_['x'], y=m_['y'])
a = np.asarray(k).astype(float).copy()
mc = np.asarray(masc(k.size, desl([(590, 0), (900, 0), (900, 158), (790, 166), (752, 166), (729, 164), (706, 166), (672, 166), (590, 158)], o), 3)) / 255; a[..., 3] *= 1 - mc
mc = np.asarray(masc(k.size, desl([(915, 30), (1115, 30), (1115, 204), (1034, 214), (1022, 216), (988, 216), (980, 214), (915, 200)], o))) / 255; a[..., 3] *= 1 - mc
yy, xx = np.mgrid[0:k.height, 0:k.width]; a[(yy > 556 - 10) & (xx < 900 - o), 3] = 0; a[(yy > 516 - 10) & (xx > 900 - o), 3] = 0
guarda('par-corpo', Image.fromarray(a.astype('uint8'), 'RGBA'), desl([(860, 552)], o)[0])

# ---- os dois soltos (queda, abismo): de frente, sem os braços pintados (os braços vivos são desenhados em membros.ts)
def soma(*pols):
    r_ = Image.new('L', k.size, 0)
    for q_ in pols: r_ = Image.fromarray(np.maximum(np.asarray(r_), np.asarray(masc(k.size, q_))))
    return np.asarray(r_).astype(float) / 255
def so(arr, m_): r_ = arr.copy(); r_[..., 3] *= m_; return Image.fromarray(r_.clip(0, 255).astype('uint8'), 'RGBA')
busto = [(118, 140), (152, 140), (154, 166), (174, 172), (194, 180), (196, 215), (195, 262), (194, 291), (80, 291), (78, 262), (77, 215), (79, 181), (97, 175), (116, 166)]
guarda('a-corpo', so(a, soma(busto)), (137, 288))
guarda('a-saia', so(a, soma([(84, 284), (192, 284), (199, 301), (230, 364), (240, 392), (254, 430), (275, 492), (278, 549), (0, 549), (0, 488), (18, 436), (34, 388), (48, 356), (72, 312)])), (137, 288))
b_ = Image.new('RGBA', k.size); tinta(b_, [(348, 247), (382, 262), (440, 262), (476, 247), (471, 275), (474, 330), (481, 418), (341, 418), (346, 340), (352, 282)], tuple(int(v) for v in np.asarray(k)[360, 380, :3]), [], borda=[[(349, 247), (352, 276), (351, 300), (346, 345), (342, 413)], [(475, 247), (471, 276), (474, 332), (480, 413)]])
b_.alpha_composite(so(a, soma([(343, 242), (390, 200), (430, 200), (480, 242), (474, 262), (470, 276), (473, 330), (482, 418), (482, 510), (340, 510), (339, 414), (345, 345), (351, 300), (352, 276)]))); guarda('b-corpo', b_, (411, 420))

# ---- a Morte
d = abre('death.webp'); o = 1123
manga = desl([(1118, 240), (1240, 268), (1300, 262), (1314, 300), (1303, 330), (1301, 372), (1300, 420), (1300, 470), (1284, 556), (1244, 552), (1226, 400), (1222, 306), (1118, 306)], o)
guarda('morte-braco', corta(d, manga), desl([(1318, 262)], o)[0])
cab = desl([(1280, 0), (1420, 0), (1424, 140), (1392, 162), (1376, 170), (1352, 190), (1330, 184), (1306, 172), (1284, 160)], o); guarda('morte-cabeca', corta(d, cab), desl([(1352, 184)], o)[0])
robe = (43, 33, 27); c = d.copy(); tinta(c, desl([(1314, 378), (1344, 378), (1346, 488), (1310, 488)], o), d.getpixel((1356 - o, 440 - 10))[:3], [desl([(1322, 384), (1318, 430), (1320, 486)], o), desl([(1338, 384), (1341, 440), (1338, 486)], o)], 1.2); a = np.asarray(c).astype(float).copy()
mm = np.asarray(masc(d.size, desl([(1118, 240), (1240, 268), (1290, 268), (1300, 300), (1290, 372), (1284, 560), (1240, 556), (1118, 556)], o))) / 255; a[..., 3] *= 1 - mm; a[(np.mgrid[0:d.height, 0:d.width][0] > 540) & (np.mgrid[0:d.height, 0:d.width][1] < 1290 - o) & (np.mgrid[0:d.height, 0:d.width][0] < 600), 3] = 0
mm = np.asarray(masc(d.size, desl([(1270, 0), (1430, 0), (1430, 130), (1398, 150), (1376, 162), (1354, 186), (1330, 188), (1300, 184), (1270, 160)], o))) / 255; a[..., 3] *= 1 - mm
guarda('morte-corpo', Image.fromarray(a.astype('uint8'), 'RGBA'), desl([(1400, 720)], o)[0])

# ---- a mão e a tesoura: as duas lâminas giram no parafuso
t = abre('hand-scissors.png'); o = 1607; piv = (1762, 500)
le = desl([(1766, 462), (1790, 500), (1772, 560), (1735, 740), (1680, 740), (1690, 640), (1740, 520), (1742, 480)], o); ld = desl([(1744, 478), (1786, 470), (1796, 530), (1826, 610), (1860, 740), (1808, 740), (1768, 590), (1744, 520)], o)
guarda('mao-lamina-e', corta(t, le), desl([piv], o)[0]); guarda('mao-lamina-d', corta(t, ld), desl([piv], o)[0])
a = np.asarray(t).astype(float).copy(); a[..., 3] *= 1 - np.asarray(masc(t.size, desl([(1640, 516), (1744, 512), (1764, 522), (1784, 512), (1900, 516), (1900, 760), (1640, 760)], o))) / 255; guarda('mao', Image.fromarray(a.astype('uint8'), 'RGBA'), desl([piv], o)[0])

# ---- o cenário: papel pintado, árvores e moitas recortadas, cortina
w = Image.open(P + 'wallpaper.webp').convert('RGBA')
def pedaco(nome, pol, elip=()):
    m = masc(w.size, pol) if pol else Image.new('L', w.size, 0); m = np.asarray(m).copy()
    for e in elip: m = np.maximum(m, np.asarray(masc(w.size, [(e[0] + e[2] * np.cos(t), e[1] + e[3] * np.sin(t)) for t in np.linspace(0, 6.283, 40)])))
    a = np.asarray(w).astype(float).copy(); a[..., 3] *= m / 255; guarda(nome, Image.fromarray(a.astype('uint8'), 'RGBA'), (703, 549), 88)
pedaco('bosque-e', [(370, 190), (661, 190), (659, 212), (640, 235), (604, 247), (612, 262), (611, 285), (588, 300), (587, 320), (575, 334), (551, 338), (554, 442), (600, 458), (640, 472), (672, 487), (718, 502), (702, 527), (660, 545), (638, 550), (370, 550)], [(590, 430, 12.5, 25), (621, 443, 15.5, 22)])
pedaco('bosque-d', [(1005, 190), (753, 190), (766, 214), (782, 225), (803, 228), (803, 245), (815, 262), (836, 268), (845, 285), (862, 297), (874, 306), (881, 322), (884, 380), (884, 422), (872, 428), (858, 423), (842, 426), (838, 430), (828, 432), (815, 443), (800, 448), (788, 444), (775, 445), (770, 456), (762, 465), (715, 478), (672, 487), (718, 502), (702, 527), (660, 545), (638, 550), (1005, 550)])
pedaco('arvore', [(838, 268), (852, 272), (868, 290), (868, 322), (877, 348), (872, 368), (860, 384), (840, 394), (839, 420), (844, 455), (830, 455), (832, 420), (830, 392), (808, 382), (803, 372), (788, 356), (789, 340), (804, 326), (804, 306), (814, 300), (814, 288), (824, 274)])
for n, x0, x1, y0, y1 in [('asa-e1', 295, 371, 165, 572), ('asa-e2', 193, 298, 160, 609), ('asa-d1', 1004, 1081, 165, 572), ('asa-d2', 1079, 1184, 160, 609)]: pedaco(n, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
w0 = w; w = w.copy()
for q, ls in [([(297, 548), (372, 548), (372, 574), (297, 574)], [[(330, 551), (300, 573)]]), ([(1003, 548), (1080, 548), (1080, 574), (1003, 574)], [[(1045, 551), (1078, 573)]]), ([(190, 604), (190, 570), (298, 570), (298, 611), (190, 611)], [[(268, 572), (214, 610)], [(240, 572), (196, 598)]]), ([(1078, 570), (1186, 570), (1186, 611), (1078, 611)], [[(1106, 572), (1160, 610)], [(1136, 572), (1182, 598)]])]: tinta(w, q, (150, 137, 118), ls, 1.3)
pedaco('chao', [(297, 550), (1080, 550), (1080, 571), (1183, 607), (1210, 655), (1206, 672), (1206, 735), (172, 735), (172, 672), (167, 655), (194, 607), (297, 571)])
w = w0; aa = np.asarray(w).astype(int); YY, XX = np.mgrid[0:768, 0:1376]; borlas = np.min([abs(XX - c) for c in (367, 567, 808, 1008)], 0) < 11; v = ((aa[..., 0] - aa[..., 2] > 50) & (YY < np.where(borlas, 162, 151)) & (np.mgrid[0:768, 0:1376][0] > 35) & (np.mgrid[0:768, 0:1376][1] > 222) & (np.mgrid[0:768, 0:1376][1] < 1152)).astype('uint8') * 255
v = Image.fromarray(v).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.6)); a = np.asarray(w).astype(float).copy(); vv = np.asarray(v).astype(float).copy(); vv[36:100, 240:1140] = 255; vv[112:170, 794:822] *= (np.abs(np.arange(794, 822) - 808) < 9)[None]; vv[154:170, 794:822] = 0; a[..., 3] = vv; a[:36, :, 3] = 0; guarda('sanefa', Image.fromarray(a.astype('uint8'), 'RGBA'), (688, 36), 90)
json.dump(META, open('components/devo/intro/teatro/pecas.json', 'w'), indent=0)
print(sum(os.path.getsize(D + f) for f in os.listdir(D)) // 1024, 'KB', len(META), 'peças')
