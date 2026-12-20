"""todos os cortes de frente, de lado e de costas (castanho e platinado), para conferir antes dos críticos"""
import numpy as np
from PIL import Image
from compor import monta, fundo
S = 'C:/Users/blake/AppData/Local/Temp/claude/7c1b9ae035c398c1/b43edac3-fbe5-4915-aa6e-f94c7106d31e/scratchpad/'
CORTES = ['curto', 'raspado', 'lateral', 'espetado', 'cacheado', 'lobo', 'chanel', 'coque',
          'rabo', 'chiquinhas', 'tranca', 'longo', 'ondulado']
def linha(corte, cor, ro):
    return np.concatenate([fundo(monta(r, 4, corte, cor, ro))[4:66, 10:70] for r in range(4)], 1)
for parte, nomes in (('a', CORTES[:7]), ('b', CORTES[7:])):
    blocos = [np.concatenate([linha(c, 'castanho', 'menino'), linha(c, 'platinado', 'menina')], 1) for c in nomes]
    im = np.concatenate(blocos, 0)
    Image.fromarray(im).resize((im.shape[1] * 2, im.shape[0] * 2), Image.NEAREST).save(S + 'todos-' + parte + '.png')
