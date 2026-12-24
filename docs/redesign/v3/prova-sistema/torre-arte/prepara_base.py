"""Funções comuns do preparo da gravura."""
from PIL import Image, ImageOps, ImageFilter, ImageDraw
import numpy as np
def silhueta(g, fecha=9, vaza=False):
    b = g.point(lambda v: 255 if v > 46 else 0).filter(ImageFilter.MaxFilter(fecha))
    if vaza: return b.filter(ImageFilter.MinFilter(fecha)).filter(ImageFilter.GaussianBlur(.8))   # chaves: os vãos continuam abertos
    p = ImageOps.expand(b, 20, 0); ImageDraw.floodfill(p, (0, 0), 128)
    s = p.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(fecha)).filter(ImageFilter.GaussianBlur(.8))
    return ImageOps.crop(s, 20)
def alfa(a):
    o = np.zeros(a.shape + (4,), np.uint8); o[..., :3] = 255; o[..., 3] = np.clip(a * 255, 0, 255); return Image.fromarray(o, 'RGBA')
