"""Reduz o sótão gerado para a grade do jogo (1 pixel do jogo = 3 px da imagem, a escala do jogador 80×96).
1) paleta curta tirada da imagem já reduzida (não pega as cores de borda suavizada);
2) quantiza a imagem grande e pega a cor MAIS FREQUENTE em cada bloco 3×3 (não inventa cor);
3) pixel isolado (nenhum vizinho igual e 5+ vizinhos de uma mesma cor) vira a cor da vizinhança, menos os pontos
   de luz (chamas, brilho do espelho, estrelas), que são isolados de propósito.
Uso: python -B pixelar.py vc [cores]  → vc/sotao-1x.png e vc/sotao-3x.png"""
import sys
import numpy as np
from PIL import Image
v = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 40
im = Image.open(f'{v}/sotao.png').convert('RGB')
peq = im.resize((im.width // 3, im.height // 3), Image.BOX)
# paleta = maioria fiel (MEDIANCUT) + acentos raros (MAXCOVERAGE: violeta do espelho, verde da planta, ouro, céu)
p1 = np.array(peq.quantize(colors=n, method=Image.Quantize.MEDIANCUT).getpalette()[:n * 3]).reshape(-1, 3)
p2 = np.array(peq.quantize(colors=24, method=Image.Quantize.MAXCOVERAGE).getpalette()[:72]).reshape(-1, 3)
# cores locais: cada pedaço da cena dá as suas (o violeta do espelho não some na paleta geral)
p3 = []
W, H = peq.size
for ty in range(4):
    for tx in range(6):
        t = peq.crop((tx * W // 6, ty * H // 4, (tx + 1) * W // 6, (ty + 1) * H // 4))
        p3 += list(np.array(t.quantize(colors=6, method=Image.Quantize.MEDIANCUT).getpalette()[:18]).reshape(-1, 3))
uni = [tuple(x) for x in p1]
for x in list(p2) + p3:
    if min(np.abs(np.array(uni) - x).sum(1)) > 14: uni.append(tuple(x))
# cores que ainda ficaram longe da paleta (erro grande): agrupa e acrescenta, 3 vezes
px = np.asarray(peq).reshape(-1, 3).astype(int)
for _ in range(3):
    U = np.array(uni)
    err = np.full(len(px), 1e9)
    for k in range(0, len(U), 16):
        err = np.minimum(err, np.abs(px[:, None, :] - U[None, k:k + 16]).sum(2).min(1))
    longe = px[err > 22]
    if len(longe) < 40: break
    tira = Image.fromarray(longe.reshape(1, -1, 3).astype(np.uint8))
    uni += [tuple(x) for x in np.array(tira.quantize(colors=6, method=Image.Quantize.MEDIANCUT).getpalette()[:18]).reshape(-1, 3)]
n = len(uni)
pal = Image.new('P', (1, 1)); pal.putpalette([v for c in uni for v in c] + [0] * (768 - 3 * n))
q = np.asarray(im.quantize(palette=pal, dither=Image.Dither.NONE))
h, w = q.shape[0] // 3, q.shape[1] // 3
b = q[:h * 3, :w * 3].reshape(h, 3, w, 3).transpose(0, 2, 1, 3).reshape(h, w, 9)
cnt = np.stack([(b == c).sum(2) for c in range(n)], 0)
m = cnt.argmax(0)
cores = np.array(pal.getpalette()[:n * 3]).reshape(n, 3).astype(np.uint8)
L = cores.astype(float) @ [.3, .59, .11]
# contorno: 3+ px escuros no bloco vencem (linha escura não vira pontilhado)
esc = L < 25
ce = np.where(esc[:, None, None], cnt, 0)
m = np.where((ce.sum(0) >= 3) & ~esc[m], ce.argmax(0), m)
luz = L > 170
# estrelas e brilhos pequenos: ponto claro (2+ px do bloco) sobre fundo escuro sobrevive à moda
cl = np.where(luz[:, None, None], cnt, 0)
claro = cl.argmax(0)
azul = cores[:, 2].astype(int) > cores[:, 0].astype(int) + 15   # só no céu da janela
m = np.where((cl.max(0) >= 2) & (L[m] < 60) & azul[m], claro, m)
for _ in range(2):
    P = np.pad(m, 1, mode='edge')
    nb = np.stack([P[:-2, :-2], P[:-2, 1:-1], P[:-2, 2:], P[1:-1, :-2], P[1:-1, 2:], P[2:, :-2], P[2:, 1:-1], P[2:, 2:]], 0)
    igual = (nb == m[None]).sum(0)
    cont = np.stack([(nb == c).sum(0) for c in range(n)], 0)
    m = np.where((igual == 0) & (cont.max(0) >= 5) & ~luz[m], cont.argmax(0), m)
# solto de alto contraste: os 4 vizinhos diferem muito e 4+ dos 8 concordam
for _ in range(2):
    P = np.pad(m, 1, mode='edge')
    n4 = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]], 0)
    nb = np.stack([P[:-2, :-2], P[:-2, 1:-1], P[:-2, 2:], P[1:-1, :-2], P[1:-1, 2:], P[2:, :-2], P[2:, 1:-1], P[2:, 2:]], 0)
    dif = (np.abs(L[n4] - L[m][None]) > 40).all(0)
    cont = np.stack([(nb == c).sum(0) for c in range(n)], 0)
    m = np.where(dif & (cont.max(0) >= 4) & ~luz[m], cont.argmax(0), m)
    # pontinho quente de tom médio mais claro que os 4 vizinhos (> 40): vira o tom do vizinho mais claro
    P = np.pad(m, 1, mode='edge')
    n4 = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]], 0)
    Ln = L[n4]
    pico = ((L[m][None] - Ln) > 40).all(0) & (L[m] < 200)
    viz = np.take_along_axis(n4, Ln.argmax(0)[None], 0)[0]
    m = np.where(pico, viz, m)
# junta cores quase iguais (diferença < 10): a menos usada vira a mais usada
uso = np.bincount(m.ravel(), minlength=n)
ordem = np.argsort(-uso)
mapa = np.arange(n)
for i, a_ in enumerate(ordem):
    if uso[a_] == 0: continue
    for b_ in ordem[:i]:
        if mapa[b_] == b_ and np.abs(cores[a_].astype(int) - cores[b_].astype(int)).sum() < 10 and not luz[a_]:
            mapa[a_] = b_; break
m = mapa[m]
print('cores usadas', len(np.unique(m)))
o = Image.fromarray(cores[m])
o.save(f'{v}/sotao-1x.png'); o.resize((w * 3, h * 3), Image.NEAREST).save(f'{v}/sotao-3x.png')
print(v, w, h, n)
