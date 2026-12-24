"""gera-*/ -> gravura/*.webp (máscaras em branco com alfa). Rodar daqui: python prepara.py"""
import sys; sys.path.insert(0, '../torre-arte')
from PIL import Image, ImageDraw, ImageFilter, ImageOps
import numpy as np
from prepara_base import silhueta, alfa
def abre(p): return ImageOps.grayscale(Image.open(p))
def grava(m, nome, larg):
    im = alfa(np.asarray(m, np.float32) / 255); im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(f'gravura/{nome}.webp', 'WEBP', quality=84, method=6, alpha_quality=82); print(nome, im.size)
tinta = lambda g: g.point(lambda v: max(0, min(255, round((v - 26) / .72))))
# --- prensa: o corpo fica parado; o fuso (braço, rosca e prato) desce por trás do arco
g = abre('gera-prensa/prensa.png'); W, H = g.size
fuso = Image.new('L', g.size); d = ImageDraw.Draw(fuso)
d.rectangle((170, 0, 850, 128), fill=255); d.rectangle((470, 100, 555, 226), fill=255)          # braço e rosca de cima
d.polygon([(476, 352), (512, 318), (549, 352), (549, 486), (585, 500), (588, 536), (770, 536), (770, 620), (252, 620), (252, 536), (436, 536), (440, 500), (476, 486)], fill=255)
f = Image.composite(g, Image.new('L', g.size), fuso); c = Image.composite(Image.new('L', g.size), g, fuso)
# a rosca continua por trás do arco: emenda o trecho escondido para o fuso não abrir um buraco ao descer
meio = g.crop((470, 104, 555, 222)); f.paste(meio, (470, 222)); f.paste(g.crop((470, 366, 555, 486)), (470, 340 + 26))
grava(silhueta(c, 9, vaza=True), 'prensa-corpo', 720); grava(tinta(c), 'prensa-tinta', 720)
grava(silhueta(f, 9, vaza=True), 'prensa-fuso-corpo', 720); grava(tinta(f), 'prensa-fuso-tinta', 720)
# --- livro (inteiro) e a meia folha direita para o celular
g = abre('gera-livro/livro.png'); grava(tinta(g), 'livro-tinta', 1400); grava(silhueta(g, 9), 'livro-corpo', 1000)
# --- gaveta e barra
g = abre('gera-gaveta/gaveta.png'); q = g.crop((40, 130, 1496, 492)); grava(tinta(q), 'gaveta-tinta', 900)
b = g.crop((44, 706, 1492, 896)); grava(tinta(b), 'barra-tinta', 1100); grava(silhueta(b, 5, vaza=True), 'barra-corpo', 1100)
