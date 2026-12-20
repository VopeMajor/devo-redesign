"""Exporta o jogador para o navegador (Quarto): uma folha por corte × rosto × barba × roupa na cor base
(pele clara, cabelo castanho, olho castanho) + uma imagem de classes (bit 1 pele, 2 cabelo, 4 olho) +
tabelas de troca de cor (base -> variação) por classe, e os pontos dos detalhes do rosto por quadro.
O navegador troca as cores só nos pixels da classe certa. Uso: python -B exportar_web.py [processos]"""
import sys, json, collections, itertools
from pathlib import Path
from multiprocessing import Pool
import numpy as np
from PIL import Image
from compor import monta, PELES, OLHOS, DETALHES, desloc, eh_pele_px
from cortes import RAMPAS
SAIDA = Path(__file__).resolve().parent.parent / 'quarto' / 'sprites'
CORTES = ['curto', 'raspado', 'lateral', 'coque', 'rabo', 'espetado', 'chiquinhas', 'cacheado', 'chanel', 'lobo', 'longo', 'ondulado', 'tranca']
ROSTOS = ['menino', 'menina']
BARBAS = [None, 'barba-rala', 'cavanhaque', 'barba-cheia']
ROUPAS = ['uniforme', 'casual', 'social']
DIM = {'pele': list(PELES), 'cor': list(RAMPAS), 'olhos': list(OLHOS)}
BASE = {'pele': 'clara', 'cor': 'castanho', 'olhos': 'castanho'}
BIT = {'pele': 1, 'cor': 2, 'olhos': 4}

def folha(corte, rosto, barba, roupa, **kw):
    d = dict(BASE); d.update(kw)
    s = np.zeros((384, 640, 4), np.uint8)
    for r in range(4):
        for col in range(8):
            s[r*96:(r+1)*96, col*80:(col+1)*80] = monta(r, col, corte, d['cor'], rosto, d['pele'], d['olhos'], barba, (), roupa)
    return s

def hx(p): return '%02x%02x%02x' % tuple(int(v) for v in p[:3])

def um(combo):
    corte, rosto, barba, roupa = combo
    nome = f"{corte}_{rosto}_{barba or 'sem'}_{roupa}"
    base = folha(*combo)
    classe = np.zeros(base.shape[:2], np.uint8)
    votos = {}
    for dim, vals in DIM.items():
        for v in vals:
            if v == BASE[dim]: continue
            x = folha(*combo, **{dim: v})
            ch = (x != base).any(2)
            if (x[..., 3][ch] != base[..., 3][ch]).any(): print('alfa mudou', nome, dim, v, flush=True)
            classe[ch] |= BIT[dim]
            c = collections.defaultdict(collections.Counter)
            for a, b in zip(base[ch], x[ch]): c[hx(a)][hx(b)] += 1
            votos[(dim, v)] = c
    Image.fromarray(base).save(SAIDA / f'{nome}.png', optimize=True)
    Image.fromarray(classe).save(SAIDA / f'{nome}_c.png', optimize=True)
    return votos

def detalhes_pontos():
    """pontos de sardas/pinta/olheiras por rosto, vista e quadro (o navegador só pinta onde a classe é pele)"""
    out = {}
    for rosto in ROSTOS:
        for r in range(3):
            for col in range(8):
                dx, dy = desloc(r, col)
                for d, por in DETALHES.items():
                    pts = []
                    for x, y in por.get(r, []):
                        if r == 2 and rosto == 'menina':
                            x, y = x + 2, y + 1
                            if (x, y) == (50, 39): x, y = 47, 41
                        pts.append([x + dx, y + dy])
                    out[f'{rosto}|{r}|{col}|{d}'] = pts
    return out

if __name__ == '__main__':
    combos = list(itertools.product(CORTES, ROSTOS, BARBAS, ROUPAS))
    if len(sys.argv) > 2: combos = combos[:int(sys.argv[2])]
    total = {}
    with Pool(int(sys.argv[1]) if len(sys.argv) > 1 else 3) as p:
        for i, v in enumerate(p.imap_unordered(um, combos)):
            for k, c in v.items():
                t = total.setdefault(k, collections.defaultdict(collections.Counter))
                for a, cc in c.items(): t[a].update(cc)
            print(i + 1, '/', len(combos), flush=True)
    luts = {}; conflitos = 0
    for (dim, v), t in total.items():
        luts[f'{dim}:{v}'] = {a: cc.most_common(1)[0][0] for a, cc in t.items()}
        conflitos += sum(sum(cc.values()) - cc.most_common(1)[0][1] for cc in t.values())
    print('pixels em conflito (minoria):', conflitos)
    meta = {'cortes': CORTES, 'rostos': ROSTOS, 'barbas': [b or 'sem' for b in BARBAS], 'roupas': ROUPAS,
            'peles': {k: list(v) for k, v in PELES.items()}, 'cores': {k: list(v) for k, v in RAMPAS.items()},
            'olhos': {k: [list(a), list(b)] for k, (a, b) in OLHOS.items()}, 'base': BASE, 'bit': BIT,
            'luts': luts, 'detalhes': detalhes_pontos()}
    (SAIDA / 'jogador.json').write_text(json.dumps(meta, separators=(',', ':')), encoding='utf-8')
    print('ok')
