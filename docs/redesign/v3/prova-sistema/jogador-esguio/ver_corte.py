"""prancha rápida de um corte: 4 vistas em 2 cores e 2 rostos, ampliada (para conferir antes do crítico)"""
import sys
import numpy as np
from PIL import Image
from compor import monta, fundo
S = 'C:/Users/blake/AppData/Local/Temp/claude/7c1b9ae035c398c1/b43edac3-fbe5-4915-aa6e-f94c7106d31e/scratchpad/'
for corte in sys.argv[1:]:
    lin = []
    for cor, ro in (('castanho', 'menino'), ('platinado', 'menina')):
        lin.append(np.concatenate([fundo(monta(r, 4, corte, cor, ro))[0:72, 8:72] for r in range(4)], 1))
    im = np.concatenate(lin, 0)
    Image.fromarray(im).resize((im.shape[1] * 4, im.shape[0] * 4), Image.NEAREST).save(S + 'ver-' + corte + '.png')
