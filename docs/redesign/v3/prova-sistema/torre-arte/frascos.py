"""gera-frascos/frascos.png -> gravura/frasco-<torre>-{corpo,tinta,vidro}.webp e as versões miúdas (mini-frasco-*)."""
from PIL import Image, ImageDraw, ImageFilter, ImageOps
import numpy as np
from prepara_base import silhueta, alfa
g = ImageOps.grayscale(Image.open('gera-frascos/frascos.png'))
F = {'campanha': ((0, 283), ('p', [(106, 428), (228, 428), (228, 742), (106, 742)])), 'imperador': ((284, 737), ('e', (424, 440, 722, 736))),
     'observatorio': ((738, 1160), ('e', (803, 432, 1092, 742))), 'picadeiro': ((1161, 1536), ('p', [(1214, 462), (1446, 462), (1446, 716), (1214, 716)]))}
RAZ = .64
def grava(m, nome, alt): im = alfa(np.asarray(m, np.float32) / 255); im.resize((round(im.width * alt / im.height), alt), Image.LANCZOS).save(f'gravura/{nome}.webp', 'WEBP', quality=84, method=6, alpha_quality=80)
for n, ((a, b), (tipo, forma)) in F.items():
    v = Image.new('L', g.size); d = ImageDraw.Draw(v); (d.polygon if tipo == 'p' else d.ellipse)(forma, fill=255); v = v.filter(ImageFilter.GaussianBlur(3))
    c, v = g.crop((a, 0, b, g.height)), v.crop((a, 0, b, g.height)); bx = c.point(lambda p: 255 if p > 60 else 0).getbbox(); c, v = c.crop(bx), v.crop(bx)
    alt = c.height + 12; larg = max(round(alt * RAZ), c.width + 12); q = lambda m: (lambda t: (t.paste(m, ((larg - m.width) // 2, 6)), t)[1])(Image.new('L', (larg, alt)))
    c, v = q(c), q(v); s = silhueta(c, 7); L = np.asarray(c, np.float32) / 255; V = np.asarray(v, np.float32) / 255
    # o arame da gaiola (galo) passa na frente do vidro: a linha muito clara continua de aço
    metal = np.asarray(c.filter(ImageFilter.GaussianBlur(5)), np.float32) / 255 if n == 'imperador' else np.zeros_like(L)
    cor = V * np.clip(.34 + .66 * L, 0, 1) * (1 - np.clip((metal - .5) / .16, 0, 1))
    pos = lambda x: Image.fromarray(np.clip(x * 255, 0, 255).astype(np.uint8))
    grava(s, f'frasco-{n}-corpo', 240); grava(pos(np.clip((L - .1) / .7, 0, 1)), f'frasco-{n}-tinta', 240); grava(pos(cor), f'frasco-{n}-vidro', 240)
    m = pos(L).filter(ImageFilter.GaussianBlur(5)); M = np.asarray(m, np.float32) / 255; S = np.asarray(s, np.float32) / 255
    grava(pos(S * np.clip(.35 + 1.5 * M, 0, 1) * (1 - V)), f'mini-frasco-{n}-tinta', 72); grava(pos(V * S), f'mini-frasco-{n}-vidro', 72); print(n, c.size, round(larg / alt, 2))
