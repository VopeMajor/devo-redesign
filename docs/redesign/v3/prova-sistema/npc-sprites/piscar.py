"""Piscar desenhado (18/12): o dono não gostou do risco reto. O gerador redesenhou cada NPC com os olhos fechados
(art-src/npc-chibi/piscar-<nome>/fechado.png); aqui a folha é fatiada igual à aprovada, alinhada pela cabeça e só a
região dos olhos é copiada para as colunas 6 (olhos fechados) e 7 (olhos fechados + boca aberta)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
KIT = AQUI.parents[2] / 'v2' / 'kit3' / 'art-src'
sys.argv = [str(KIT / 'chibi_npc.py')]
sys.path.insert(0, str(KIT))
import chibi_npc as C
from piscar_opcoes import OLHOS
CW, CH = 80, 96

def verde_para_fora(f):
    a = f.astype(int)
    v = (a[..., 3] > 0) & (a[..., 1] > a[..., 0] + 40) & (a[..., 1] > a[..., 2] + 40)
    a[v, 3] = 0
    return a.astype(np.uint8)

def fatiar_fechado(nome, fonte, altura):
    C.ALTURA[nome + 'f'] = altura
    C.FONTE[nome + 'f'] = fonte
    q = C.fatia(nome + 'f')
    if nome == 'galo3':                       # mesma reordenação do fatiar.py (parado = pés juntos)
        q = [[l[1], l[0], l[3], l[2]] for l in q]
    return verde_para_fora(C.monta(nome + 'f', q))

def aplica(nome, fonte, altura, espelha=False):
    folha = np.asarray(Image.open(AQUI / f'{nome}.png').convert('RGBA')).copy()
    fech = fatiar_fechado(nome, fonte, altura)
    for l in range(3):
        a = folha[CH * l:CH * (l + 1), CW * 4:CW * 5].astype(int)
        b = fech[CH * l:CH * (l + 1), CW * 4:CW * 5].astype(int)
        caixas = OLHOS[(nome, l)]
        ytop = min(c[2] for c in caixas) - 12
        ybot = max(c[3] for c in caixas) + 8
        mask = np.ones((CH, CW), bool)
        for (x0, x1, y0, y1) in caixas:
            mask[y0 - 1:y1 + 2, x0 - 1:x1 + 2] = False
        melhor = None
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                bb = np.roll(np.roll(b, dy, 0), dx, 1)
                d = np.abs(a[ytop:ybot] - bb[ytop:ybot])[mask[ytop:ybot]].sum()
                if melhor is None or d < melhor[0]:
                    melhor = (d, dy, dx)
        _, dy, dx = melhor
        bb = np.roll(np.roll(b, dy, 0), dx, 1).astype(np.uint8)
        for k in (6, 7):
            alvo = folha[CH * l:CH * (l + 1), CW * k:CW * (k + 1)]
            alvo[:] = folha[CH * l:CH * (l + 1), CW * (4 if k == 6 else 5):CW * (5 if k == 6 else 6)]
            for (x0, x1, y0, y1) in caixas:
                reg = (slice(y0 - 1, y1 + 2), slice(x0 - 1, x1 + 2))
                alvo[reg] = np.where(bb[reg][..., 3:4] > 0, bb[reg], alvo[reg])
            if espelha and l == 0:            # de frente: o olho esquerdo é o espelho do direito (olhos iguais)
                (lx0, lx1, ly0, ly1), (rx0, rx1, _, _) = caixas
                for y in range(ly0 - 1, ly1 + 2):
                    for x in range(lx0 - 1, lx1 + 1):
                        alvo[y, x] = alvo[y, 81 - x]
        print(nome, 'linha', l, 'deslocamento', dy, dx)
    Image.fromarray(folha, 'RGBA').save(AQUI / f'{nome}.png', optimize=True)

if __name__ == '__main__':
    aplica('galo3', 'piscar-galo3', 88)
    aplica('simon', 'piscar-simon', 80, espelha=True)
