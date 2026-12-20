"""Pranchas do conjunto completo da personalização (18/12): cortes, cores, pele, olhos, barbas, detalhes e o andar.
Saída em conjunto/."""
import numpy as np
from PIL import Image
from pathlib import Path
from compor import monta, fundo, PELES, OLHOS
from cortes import RAMPAS
AQUI = Path(__file__).resolve().parent; OUT = AQUI / 'conjunto'; OUT.mkdir(exist_ok=True)
CORTES = ['careca', 'raspado', 'curto', 'lateral', 'espetado', 'cacheado', 'lobo', 'chanel', 'coque',
          'rabo', 'chiquinhas', 'tranca', 'longo', 'ondulado']
def big(im, k): return Image.fromarray(im).resize((im.shape[1] * k, im.shape[0] * k), Image.NEAREST)
def cel(r, col=4, **kw): return fundo(monta(r, col, **kw))
def fila(ims): return np.concatenate(ims, 1)
def pilha(ims): return np.concatenate(ims, 0)
CAB = (slice(4, 72), slice(8, 72))   # cabeça e tronco
def corta(a): return a[CAB]

# 1) cada corte nas 4 direções (castanho, rosto do menino | platinado... alternando cor e rosto para ver de tudo)
cores_ciclo = ['castanho', 'preto', 'ruivo', 'platinado', 'vinho']
for parte, nomes in (('cortes-1', CORTES[:7]), ('cortes-2', CORTES[7:])):
    linhas = []
    for k, c in enumerate(nomes):
        cor = cores_ciclo[k % 5]; ro = 'menino' if k % 2 == 0 else 'menina'
        linhas.append(fila([corta(cel(r, corte=c, cor=cor, rosto=ro)) for r in range(4)]))
    big(pilha(linhas), 3).save(OUT / f'{parte}.png')

# 2) todos os cortes de frente em cada cor (só a cabeça)
H = (slice(6, 52), slice(14, 66))
linhas = [fila([cel(0, corte=c, cor=cor, rosto='menino')[H] for c in CORTES]) for cor in RAMPAS]
big(pilha(linhas), 2).save(OUT / 'cortes-cores.png')

# 3) tons de pele: 6 tons, os dois rostos, frente e lado
linhas = []
for ro, c, cor in (('menino', 'curto', 'castanho'), ('menina', 'longo', 'preto'), ('menino', 'cacheado', 'preto'), ('menina', 'chanel', 'ruivo')):
    linhas.append(fila([fila([cel(r, corte=c, cor=cor, rosto=ro, pele=p)[H] for r in (0, 1)]) for p in PELES]))
big(pilha(linhas), 2).save(OUT / 'pele.png')

# 4) cor dos olhos: 7 cores, os dois rostos (perto)
E = (slice(22, 50), slice(22, 58))
linhas = [fila([cel(0, corte='chanel', cor='preto', rosto=ro, olhos=o)[E] for o in OLHOS]) for ro in ('menino', 'menina')]
linhas += [fila([cel(1, corte='longo', cor='platinado', rosto=ro, olhos=o)[E] for o in OLHOS]) for ro in ('menino', 'menina')]
big(pilha(linhas), 5).save(OUT / 'olhos.png')

# 4b) cruzado: 6 tons de pele x 7 cores de olho, os dois rostos (frente)
linhas = [fila([cel(0, corte=('curto' if ro == 'menino' else 'chanel'), cor='preto', rosto=ro, pele=p, olhos=o)[E] for o in OLHOS])
          for p in PELES for ro in ('menino', 'menina')]
big(pilha(linhas), 3).save(OUT / 'pele-olhos.png')

# 5) barbas e detalhes do rosto (frente e lado)
B = (slice(14, 54), slice(16, 64))
casos = [dict(barba=None), dict(barba='barba-rala'), dict(barba='cavanhaque'), dict(barba='barba-cheia'),
         dict(extras=('sardas',)), dict(extras=('pinta',)), dict(extras=('olheiras',))]
linhas = []
for base in (dict(corte='curto', cor='castanho', rosto='menino'), dict(corte='lateral', cor='preto', rosto='menino', pele='morena'),
             dict(corte='chanel', cor='ruivo', rosto='menina'), dict(corte='careca', cor='preto', rosto='menino', pele='retinta')):
    linhas.append(fila([fila([cel(r, **base, **cs)[B] for r in (0, 1)]) for cs in casos]))
big(pilha(linhas), 4).save(OUT / 'barbas-detalhes.png')

# 6) o andar: 6 personagens montados, 4 direções
GENTE = [dict(corte='coque', cor='preto', rosto='menina', pele='retinta', olhos='ambar'),
         dict(corte='lateral', cor='castanho', rosto='menino', pele='dourada', barba='barba-rala'),
         dict(corte='ondulado', cor='ruivo', rosto='menina', pele='clara', olhos='verde', extras=('sardas',)),
         dict(corte='cacheado', cor='preto', rosto='menino', pele='jambo', olhos='castanho'),
         dict(corte='rabo', cor='vinho', rosto='menina', pele='pessego', olhos='violeta'),
         dict(corte='raspado', cor='platinado', rosto='menino', pele='morena', olhos='cinza', barba='cavanhaque')]
frames = []
for k in range(4):
    linhas = [fila([cel(r, k, **g)[8:96] for r in range(4)]) for g in GENTE]
    frames.append(big(np.concatenate([pilha(linhas[:3]), pilha(linhas[3:])], 1), 2).convert('P', palette=Image.ADAPTIVE))
quadros = pilha([fila([cel(r, k, **g)[8:96] for k in range(4)]) for g in GENTE for r in (0, 1)])
big(quadros, 2).save(OUT / 'andar-quadros.png')
frames[0].save(OUT / 'andar.gif', save_all=True, append_images=frames[1:], duration=170, loop=0)
big(np.concatenate([pilha([fila([cel(r, 4, **g)[8:96] for r in range(4)]) for g in GENTE[:3]]),
                    pilha([fila([cel(r, 4, **g)[8:96] for r in range(4)]) for g in GENTE[3:]])], 1), 3).save(OUT / 'personagens.png')
print('ok')
