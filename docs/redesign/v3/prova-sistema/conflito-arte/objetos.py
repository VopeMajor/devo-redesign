"""Recorta os objetos do Conflito em 320 px (nítidos na tela do celular) e deixa a Melissa de chanel platinado,
na boneca e no medalhão. Uso: python objetos.py (nesta pasta)"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
A = '../../../v2/kit3/art-src/'; S = '../sistema/img-conflito/'

def recorta(cel, lado, saida, cheio=None):
    b = np.concatenate([cel[:6].reshape(-1, 3), cel[-6:].reshape(-1, 3), cel[:, :6].reshape(-1, 3), cel[:, -6:].reshape(-1, 3)])
    f = np.median(b, axis=0); al = np.clip((np.sqrt(((cel - f) ** 2).sum(-1)) - 14) / 40, 0, 1)
    if cheio is not None: al = np.maximum(al, cheio)
    rgb = np.clip((cel - f * (1 - al[..., None])) / np.maximum(al[..., None], 1e-3), 0, 255)
    salva(Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8), 'RGBA'), lado, saida)

def salva(im, lado, saida):
    bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); cx, cy, L = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, max(bb[2] - bb[0], bb[3] - bb[1]) * 1.06
    im.crop((int(cx - L / 2), int(cy - L / 2), int(cx + L / 2), int(cy + L / 2))).resize((lado, lado), Image.LANCZOS).save(f'{S}{saida}.webp', quality=86, method=6)

def grade(arq, nomes, cols, rows, lado):
    a = np.asarray(Image.open(A + arq).convert('RGB')).astype(float); h, w = a.shape[:2]
    for i, n in enumerate(nomes):
        if n: r, c = divmod(i, cols); recorta(a[round(r * h / rows):round((r + 1) * h / rows), round(c * w / cols):round((c + 1) * w / cols)], lado, n)

grade('conflito/conflito-loja.png', [None, 'loja-chiclete-azul', None, 'loja-moldura-companhia', 'loja-decoracao-patinho', 'loja-fragmento-companhia', None, 'loja-pastilha-carmesim', 'loja-pacote-reliquias', 'loja-selo-ordem', 'loja-decoracao-corvo', 'loja-fragmento-ordem'], 4, 3, 320)
recorta(np.asarray(Image.open(A + 'conflito3/pacote-companhia.png').convert('RGB')).astype(float), 320, 'loja-pacote-companhia')
grade('conflito2/a/brasoes.png', ['brasao-companhia', 'brasao-ordem'], 2, 1, 320)
grade('conflito2/d/objetos-1.png', ['sigilo', 'placa', 'placa-acesa', 'vela', 'vela-acesa', None, None, 'esgotado-companhia', 'esgotado-ordem', 'credencial', 'lacre', 'ficha-companhia'], 4, 3, 256)
grade('conflito2/d/objetos-2.png', ['ficha-ordem', 'p-tempo', 'p-dracma', 'p-pacote', 'p-musica', 'p-fragmento', 'p-moldura', 'p-carta'], 4, 2, 160)

# ---- a Melissa: chanel platinado ----
Z = 2.3; folha = Image.open(A + 'conflito/conflito-loja.png').convert('RGB')
def lupa(cx): c = folha.crop(cx); return c.resize((round(c.width * Z), round(c.height * Z)), Image.LANCZOS)
def masc(t, *ps, borra=1.2):
    m = Image.new('L', t, 0); d = ImageDraw.Draw(m); [d.polygon(p, fill=255) for p in ps]; return np.asarray(m.filter(ImageFilter.GaussianBlur(borra))).astype(float)[..., None] / 255
def tom(L, pts): xs = [p[0] for p in pts]; return np.dstack([np.interp(L, xs, [p[1][k] for p in pts]) for k in range(3)])

b = lupa((40, 10, 360, 340)); t = b.size; a = np.asarray(b).astype(float); L = a @ [.299, .587, .114] / 255
f = np.array([5, 21, 54.]); al = np.clip((np.sqrt(((a - f) ** 2).sum(-1)) - 14) / 34, 0, 1)
CORPO = [(335, 396), (318, 428), (285, 458), (262, 490), (240, 498), (213, 512), (206, 536), (168, 548), (150, 575), (163, 594), (133, 602), (114, 640), (126, 702), (180, 722), (232, 694), (285, 700), (310, 730), (362, 738), (402, 722), (428, 694), (470, 704), (556, 690), (556, 664), (542, 640), (574, 612), (574, 586), (560, 560), (552, 545), (556, 515), (534, 468), (502, 438), (466, 416), (458, 396)]
CABECA = [(130, 20), (600, 20), (604, 300), (592, 372), (560, 404), (512, 412), (478, 392), (450, 402), (320, 402), (276, 386), (244, 408), (196, 412), (164, 388), (146, 320), (146, 200)]
ROSTO = [(262, 345), (268, 296), (284, 268), (482, 268), (490, 302), (482, 352), (452, 392), (390, 402), (320, 394), (276, 376)]
LACO = [(498, 190), (640, 190), (656, 420), (600, 426), (566, 420), (522, 392), (524, 290), (500, 262)]
cab, rosto, laco, corpo = masc(t, CABECA), masc(t, ROSTO), masc(t, LACO), masc(t, CORPO)
PLAT = [(0, (34, 34, 56)), (.09, (62, 64, 94)), (.15, (146, 152, 186)), (.21, (198, 204, 226)), (.32, (226, 230, 242)), (.7, (252, 252, 255))]
AZUL = [(0, (14, 18, 40)), (.12, (24, 44, 98)), (.22, (46, 84, 164)), (.36, (96, 142, 214)), (.8, (214, 228, 250))]
cabelo = cab * (1 - rosto) * (1 - laco)
# franja reta: cobre a pele entre as mechas até a linha das sobrancelhas
fr = Image.fromarray(a.astype(np.uint8)); hair = tom(L, PLAT)
sai = a * (1 - cabelo) + hair * cabelo
pele = (L > .5)[..., None] * masc(t, [(262, 205), (498, 205), (496, 268), (262, 268)], borra=.6)
im = Image.fromarray(np.clip(sai * (1 - pele) + np.array([206, 211, 231.]) * pele, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
d.line([(266, 268), (320, 273), (380, 274), (440, 272), (490, 266)], fill=(46, 48, 74), width=5, joint='curve')
for x, y in ((300, 222), (338, 238), (372, 226), (404, 214), (436, 232), (468, 236)): d.line([(x, y), (x + (x - 380) * .04, 271)], fill=(128, 134, 170), width=3)
sai = np.asarray(im).astype(float)
resto = (L < .37)[..., None] * masc(t, [(286, 274), (424, 274), (410, 304), (372, 316), (322, 300)], borra=.4); resto = np.asarray(Image.fromarray((resto[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8))).astype(float)[..., None] / 255
sai = sai * (1 - resto) + np.array([150, 134, 132.]) * resto
esc = (L < .36)[..., None].astype(float); esc = np.asarray(Image.fromarray((esc[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(float)[..., None] / 255
az = np.maximum(laco, corpo * esc * (1 - cab)); sai = sai * (1 - az) + tom(L, AZUL) * az
al = al[..., None] * np.clip(cab + laco + corpo, 0, 1)
im = Image.fromarray(np.dstack([np.clip(sai, 0, 255), al * 255]).astype(np.uint8), 'RGBA')
# contorno onde o cabelo comprido saiu
g = Image.new('RGBA', im.size, (0, 0, 0, 0)); g.putalpha(im.getchannel('A').filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(.8))); g = Image.composite(Image.new('RGBA', im.size, (20, 20, 38, 255)), Image.new('RGBA', im.size, (0, 0, 0, 0)), g.getchannel('A'))
salva(Image.alpha_composite(g, im), 320, 'loja-melissa-brinquedo')

m = lupa((840, 340, 1110, 660)); o = m.copy(); E = m.width / 640; R = 3
k = lambda p: [((x - 760) * E * R, y * E * R) for x, y in p]
def curva(p, fecha=True, n=14):
    P = np.array(p, float); N = len(P); s = []
    for i in range(N if fecha else N - 1):
        a, b, c, e = [P[j % N] if fecha else P[min(max(j, 0), N - 1)] for j in (i - 1, i, i + 1, i + 2)]
        for u in np.linspace(0, 1, n, endpoint=False): s.append(tuple(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u ** 3)))
    return s if fecha else s + [tuple(P[-1])]
G = m.resize((m.width * R, m.height * R), Image.LANCZOS); d = ImageDraw.Draw(G)
d.polygon(k([(1040, 428), (1124, 428), (1128, 520), (1118, 584), (1094, 582), (1070, 536), (1052, 500)]), fill=(41, 38, 56))
nuca = [(1000, 420), (1012, 392), (1040, 366), (1066, 372), (1084, 398), (1090, 436), (1084, 470), (1070, 494), (1046, 504), (1026, 500), (1014, 470)]
w, h = G.size; yy, xx = np.mgrid[0:h, 0:w]; lz = np.clip((xx / (E * R) + 760 - 1000) / 95, 0, 1) * .75 + np.clip((yy / (E * R) - 380) / 130, 0, 1) * .35; lz = np.clip(lz, 0, 1)[..., None]
cor = Image.fromarray((np.array([160, 146, 156.]) * (1 - lz) + np.array([84, 74, 92.]) * lz).astype(np.uint8)); mk = Image.new('L', G.size, 0); ImageDraw.Draw(mk).polygon(k(curva(nuca)), fill=255); G.paste(cor, (0, 0), mk); d = ImageDraw.Draw(G)
d.line(k(curva([(1003, 440), (1010, 478), (1024, 501), (1048, 505), (1071, 495), (1085, 470), (1091, 436), (1085, 398)], False)), fill=(58, 50, 72), width=8, joint='curve')
for p, c in (([(1030, 380), (1016, 420), (1018, 462), (1030, 496)], (106, 94, 112)), ([(1044, 376), (1036, 424), (1040, 466), (1050, 498)], (106, 94, 112)), ([(1060, 380), (1062, 428), (1062, 466), (1066, 492)], (66, 58, 76)), ([(1024, 396), (1008, 430), (1012, 466)], (186, 173, 182))): d.line(k(curva(p, False)), fill=c, width=5, joint='curve')
la = Image.new('L', G.size, 0); ImageDraw.Draw(la).polygon(k(curva([(1028, 396), (1048, 390), (1066, 398), (1084, 390), (1104, 390), (1106, 426), (1090, 428), (1070, 420), (1046, 430), (1034, 424)])), fill=255)
G.paste(o.resize(G.size, Image.LANCZOS), (0, 0), la.filter(ImageFilter.GaussianBlur(2))); G = G.resize(m.size, Image.LANCZOS)
ch = Image.new('L', m.size, 0); ImageDraw.Draw(ch).ellipse([c / R for c in (k([(868, 262)])[0] + k([(1132, 624)])[0])], fill=255)
recorta(np.asarray(G).astype(float), 320, 'loja-amuleto-melissa', np.asarray(ch) / 255.)
print('ok')
