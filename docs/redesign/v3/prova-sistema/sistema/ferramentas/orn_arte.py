"""Transforma a filigrana gerada (branco sobre preto, pedidos v3s-orn-* da infra/arte) em máscaras com alfa
para o CSS pintar na cor do tema. Uso: python orn_arte.py <pasta-com-os-bruto>  → ../ornamentos/*.webp"""
import sys
from pathlib import Path
from PIL import Image, ImageOps
import numpy as np

SRC = Path(sys.argv[1]); OUT = Path(__file__).resolve().parent.parent / 'ornamentos'

def mascara(im):
    g = np.asarray(ImageOps.grayscale(im), dtype=np.float32) / 255
    a = np.clip((g - .12) / .78, 0, 1) ** .9          # preto vira transparente; meio-tom fica suave
    rgba = np.zeros(g.shape + (4,), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

def recorta(m, pad=4):
    x0, y0, x1, y1 = m.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()
    return m.crop((max(0, x0 - pad), max(0, y0 - pad), min(m.width, x1 + pad), min(m.height, y1 + pad)))

def salva(m, nome, larg):
    m = m.resize((larg, round(m.height * larg / m.width)), Image.LANCZOS); m.save(OUT / nome, 'WEBP', quality=88, method=6); return m

# canto: o original é o de cima à esquerda; os outros três são espelhos
c = recorta(mascara(Image.open(SRC / 'canto-v01.png')))
lado = max(c.size); q = Image.new('RGBA', (lado, lado)); q.paste(c, (0, 0)); c = q
tl = salva(c, 'canto-tl.webp', 320)
salva(ImageOps.mirror(c), 'canto-tr.webp', 320); salva(ImageOps.flip(c), 'canto-bl.webp', 320); salva(ImageOps.flip(ImageOps.mirror(c)), 'canto-br.webp', 320)
# trilho da borda: o perfil dos trilhos do canto, perto da ponta direita, vira uma tira que se repete
a = np.asarray(tl.getchannel('A'))
col = a[:, int(tl.width * .93):int(tl.width * .93) + 1]
alt = int(np.nonzero(col[:, 0] > 30)[0].max()) + 3 if (col > 30).any() else 20
alt = min(alt, int(tl.height * .2))
tira = np.repeat(col[:alt], 8, axis=1)
t = np.zeros((alt, 8, 4), np.uint8); t[..., :3] = 255; t[..., 3] = tira
Image.fromarray(t, 'RGBA').save(OUT / 'trilho-h.webp', 'WEBP', lossless=True)
Image.fromarray(t, 'RGBA').transpose(Image.TRANSPOSE).save(OUT / 'trilho-v.webp', 'WEBP', lossless=True)
print('canto', tl.size, 'trilho', alt, 'px de', tl.height)
b = salva(recorta(mascara(Image.open(SRC / 'brasao-v02.png'))), 'brasao.webp', 720); print('brasao', b.size)
d = salva(recorta(mascara(Image.open(SRC / 'divisor-v01.png'))), 'divisor.webp', 1200); print('divisor', d.size)
