"""Pranchas das roupas: as 3 iniciais nas 4 direções (parado, passos, fala, piscar) e o andar em gif."""
import numpy as np
from PIL import Image
from compor import monta, fundo
OUT = __import__('pathlib').Path(__file__).resolve().parent / 'conjunto'
ROUPAS = ('uniforme', 'casual', 'social')
def grade(linhas, z=3):
    im = np.concatenate([np.concatenate(l, 1) for l in linhas], 0)
    return Image.fromarray(im).resize((im.shape[1] * z, im.shape[0] * z), Image.NEAREST)
# 1) cada roupa: 4 direções × 8 quadros (curto castanho, clara)
linhas = []
for ro in ROUPAS:
    for r in range(4):
        linhas.append([fundo(monta(r, c, 'curto', roupa=ro)) for c in range(8)])
grade(linhas, 2).save(OUT / 'roupas-quadros.png')
# 2) roupas em personagens variados
P = [('curto', 'castanho', 'menino', 'clara', None), ('longo', 'preto', 'menina', 'retinta', None),
     ('chanel', 'ruivo', 'menina', 'morena', None), ('espetado', 'platinado', 'menino', 'jambo', 'barba-cheia'),
     ('rabo', 'vinho', 'menina', 'pessego', None), ('raspado', 'preto', 'menino', 'dourada', 'cavanhaque')]
linhas = []
for co, cor, rs, pe, ba in P:
    linhas.append([fundo(monta(r, 4, co, cor=cor, rosto=rs, pele=pe, barba=ba, roupa=ro)) for ro in ROUPAS for r in (0, 3)])
grade(linhas, 2).save(OUT / 'roupas-personagens.png')
# 3) andar (frente, lado, costas) nas 3 roupas
fr = []
for c in (0, 1, 2, 3):
    l = [np.concatenate([fundo(monta(r, c, 'curto', roupa=ro)) for r in (0, 1, 2, 3)], 1) for ro in ROUPAS]
    im = np.concatenate(l, 0)
    fr.append(Image.fromarray(im).resize((im.shape[1] * 3, im.shape[0] * 3), Image.NEAREST))
fr[0].save(OUT / 'roupas-andar.gif', save_all=True, append_images=fr[1:], duration=160, loop=0)
print('ok')
