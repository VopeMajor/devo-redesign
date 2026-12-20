"""Para cada folha do Quarto, guarda os pixels em que as tabelas do jogador.json não bastam (<nome>_x.json).
Formato v2 (bem menor e ~4× mais rápido de gerar), conferido contra o formato completo:
  "pele|cor|castanho"   pixels exatos com o olho base (todas as 30 peles × cores)
  "clara|castanho|olho" o que só o olho muda (vale sobre qualquer pele e cor)
  "d:<detalhe>|pele"    os pixels do detalhe (sardas, pinta, olheiras) com a cor exata, com a máscara do compor
  "d:pinta+sardas|pele" onde a sarda cai sobre o 2º ponto da pinta (peles escuras, de frente) e mistura as duas
O navegador aplica nessa ordem. Uso: python -B exportar_excecoes.py [processos] [prefixo]
  "d:<detalhe>|pele|cor" só na barba rala: a sarda mistura com o pelo, que muda com a cor do cabelo
Só acrescentar as combinações nas folhas prontas: python -B exportar_excecoes.py combo [processos]"""
import sys, json
from pathlib import Path
from multiprocessing import Pool
import numpy as np
from PIL import Image
from compor import monta
S = Path(__file__).resolve().parent.parent / 'quarto' / 'sprites'
M = json.loads((S / 'jogador.json').read_text(encoding='utf-8'))
BASE = M['base']
DET = ['sardas', 'pinta', 'olheiras']

def folha(corte, rosto, barba, roupa, pele, cor, olhos, extras=()):
    real = np.zeros((384, 640, 4), np.int64)
    for r in range(4):
        for col in range(8):
            real[r*96:(r+1)*96, col*80:(col+1)*80] = monta(r, col, corte, cor, rosto, pele, olhos, None if barba == 'sem' else barba, extras, roupa)
    return real

def lista(dif, real, W):
    ys, xs = np.where(dif)
    return [[int(y * W + x), int((real[y, x, 0] << 16) | (real[y, x, 1] << 8) | real[y, x, 2])] for y, x in zip(ys, xs)]

def um(nome):
    p = S / f'{nome}_x.json'
    if p.exists() and '"v":2' in p.read_text(encoding='utf-8')[:12]: return nome
    corte, rosto, barba, roupa = nome.split('_')
    A = np.array(Image.open(S / f'{nome}.png').convert('RGBA')).astype(np.int64); C = np.array(Image.open(S / f'{nome}_c.png'))
    k = (A[..., 0] << 16) | (A[..., 1] << 8) | A[..., 2]
    viva = (C > 0) & (A[..., 3] > 0)
    out = {'v': 2, 'combo': 2}
    def js(pele, cor, olhos):
        L = {d: (M['luts'].get(f'{d}:{v}') if v != BASE[d] else None) for d, v in (('pele', pele), ('cor', cor), ('olhos', olhos))}
        o = A[..., :3].copy(); feito = np.zeros(k.shape, bool)
        for bit, d in ((2, 'cor'), (4, 'olhos'), (1, 'pele')):   # a mesma ordem do boneco.js
            if not L[d]: continue
            m = viva & ((C & bit) > 0) & ~feito
            if not m.any(): continue
            kk = k[m]; vals = np.full(kk.shape, -1, np.int64)
            for u in np.unique(kk):
                h = '%06x' % u
                if h in L[d]: vals[kk == u] = int(L[d][h], 16)
            ok = vals >= 0; ys, xs = np.where(m); ys, xs, vals = ys[ok], xs[ok], vals[ok]
            o[ys, xs, 0] = vals >> 16; o[ys, xs, 1] = (vals >> 8) & 255; o[ys, xs, 2] = vals & 255
            feito[ys, xs] = True
        return o
    base_pele = {}
    for pele in M['peles']:
        for cor in M['cores']:
            if (pele, cor) == (BASE['pele'], BASE['cor']) and False: pass
            real = folha(corte, rosto, barba, roupa, pele, cor, BASE['olhos'])
            if cor == BASE['cor']: base_pele[pele] = real
            if (pele, cor) == (BASE['pele'], BASE['cor']): continue
            dif = (js(pele, cor, BASE['olhos']) != real[..., :3]).any(2)
            if dif.any(): out[f'{pele}|{cor}|{BASE["olhos"]}'] = lista(dif, real, A.shape[1])
    for olhos in M['olhos']:
        if olhos == BASE['olhos']: continue
        real = folha(corte, rosto, barba, roupa, BASE['pele'], BASE['cor'], olhos)
        dif = (js(BASE['pele'], BASE['cor'], olhos) != real[..., :3]).any(2)
        if dif.any(): out[f'{BASE["pele"]}|{BASE["cor"]}|{olhos}'] = lista(dif, real, A.shape[1])
    for pele in M['peles']:
        for d in DET:
            real = folha(corte, rosto, barba, roupa, pele, BASE['cor'], BASE['olhos'], (d,))
            dif = (real[..., :3] != base_pele[pele][..., :3]).any(2)
            if dif.any(): out[f'd:{d}|{pele}'] = lista(dif, real, A.shape[1])
    out.update(combos(corte, rosto, barba, roupa, out, A.shape[1]))
    p.write_text(json.dumps(out, separators=(',', ':')), encoding='utf-8')
    return nome

def combos(corte, rosto, barba, roupa, X, W):
    """detalhes juntos: confere a soma dos detalhes sozinhos (como o navegador aplica) contra o compor"""
    novo = {}
    for pele in M['peles']:
        real = folha(corte, rosto, barba, roupa, pele, BASE['cor'], BASE['olhos'], ('pinta', 'sardas'))
        soma = folha(corte, rosto, barba, roupa, pele, BASE['cor'], BASE['olhos'])
        for d in ('pinta', 'sardas'):
            for gi, v in X.get(f'd:{d}|{pele}', []): soma[gi // W, gi % W, :3] = (v >> 16, (v >> 8) & 255, v & 255)
        dif = (soma[..., :3] != real[..., :3]).any(2)
        if dif.any(): novo[f'd:pinta+sardas|{pele}'] = lista(dif, real, W)
    if barba == 'barba-rala':
        for pele in M['peles']:
            for cor in M['cores']:
                if cor == BASE['cor']: continue
                sem = folha(corte, rosto, barba, roupa, pele, cor, BASE['olhos'])
                for d in DET:
                    real = folha(corte, rosto, barba, roupa, pele, cor, BASE['olhos'], (d,))
                    soma = sem.copy()
                    for gi, v in X.get(f'd:{d}|{pele}', []): soma[gi // W, gi % W, :3] = (v >> 16, (v >> 8) & 255, v & 255)
                    dif = (soma[..., :3] != real[..., :3]).any(2)
                    if dif.any(): novo[f'd:{d}|{pele}|{cor}'] = lista(dif, real, W)
    return novo

def so_combo(nome):
    p = S / f'{nome}_x.json'; X = json.loads(p.read_text(encoding='utf-8'))
    if X.get('combo', 0) >= 2: return nome
    corte, rosto, barba, roupa = nome.split('_')
    X.update(combos(corte, rosto, barba, roupa, X, 640)); X['combo'] = 2
    p.write_text(json.dumps(X, separators=(',', ':')), encoding='utf-8')
    return nome

if __name__ == '__main__':
    nomes = sorted(p.stem for p in S.glob('*.png') if not p.stem.endswith('_c'))
    f = um
    if len(sys.argv) > 1 and sys.argv[1] == 'combo': f = so_combo; sys.argv.pop(1)
    if len(sys.argv) > 2: nomes = [n for n in nomes if n.startswith(sys.argv[2])]
    with Pool(int(sys.argv[1]) if len(sys.argv) > 1 else 4) as p:
        for i, n in enumerate(p.imap_unordered(f, nomes)): print(i + 1, '/', len(nomes), n, flush=True)
    print('ok')
