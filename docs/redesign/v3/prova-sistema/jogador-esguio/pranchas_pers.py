"""Pranchas da prova de personalização: combinações x 4 direções, cores, rostos e o andar."""
import numpy as np
from PIL import Image
from compor import monta, fundo
from cortes import RAMPAS
# o rabo de cavalo ainda não passou no crítico (18/12): fica fora da prova até a próxima rodada
COMBOS = [('curto', 'castanho', 'menino'), ('longo', 'preto', 'menina'), ('chanel', 'ruivo', 'menino'),
          ('chanel', 'platinado', 'menina'), ('longo', 'vinho', 'menino'), ('curto', 'preto', 'menina')]
def big(im, k): return Image.fromarray(im).resize((im.shape[1] * k, im.shape[0] * k), Image.NEAREST)
# 1) combinações nas 4 direções
lin = [np.concatenate([fundo(monta(r, 4, *cb))[8:96] for r in range(4)], 1) for cb in COMBOS]
big(np.concatenate([np.concatenate(lin[:3], 0), np.concatenate(lin[3:], 0)], 1), 3).save('prova-personalizacao.png')
# 2) um corte em todas as cores, de frente
for corte in ('curto', 'longo', 'chanel', 'rabo'):
    pass
fila = [np.concatenate([fundo(monta(0, 4, corte, cor, 'menino'))[8:70, 12:68] for cor in RAMPAS], 1)
        for corte in ('curto', 'longo', 'chanel')]
big(np.concatenate(fila, 0), 3).save('prova-cores.png')
# 3) andar (frente, esquerda, direita, costas) de 4 combinações
frames = []
for k in range(4):
    linhas = []
    for cb in COMBOS[:4]:
        linhas.append(np.concatenate([fundo(monta(r, k, *cb))[8:96] for r in range(4)], 1))
    frames.append(big(np.concatenate(linhas, 0), 2).convert('P', palette=Image.ADAPTIVE))
frames[0].save('prova-andar.gif', save_all=True, append_images=frames[1:], duration=170, loop=0)
print('ok')
