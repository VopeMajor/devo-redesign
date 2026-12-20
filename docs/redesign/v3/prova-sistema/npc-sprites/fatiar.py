"""Fatia as folhas novas (Galo com corte e expressão novos, Rato) com o fatiador do kit3, sem sobrescrever o kit3.
Uso: python fatiar.py  (saída: npc-sprites/<nome>.png)"""
import sys
from pathlib import Path
KIT = Path(__file__).resolve().parents[3] / 'v2' / 'kit3' / 'art-src'
sys.argv = [str(KIT / 'chibi_npc.py')]
sys.path.insert(0, str(KIT))
import chibi_npc as C
from PIL import Image
OUT = Path(__file__).resolve().parent
C.ALTURA.update({'galo3': 88, 'rato': 90})
C.FONTE.update({'galo3': 'galo3', 'rato': 'rato'})
import numpy as np


def limpa_verde(f, recolore=True):
    """o fundo verde vaza: forro do Rato verde-vivo e pontinhos soltos. Verde dominante vira oliva escuro e pixels
    soltos (menos de 2 vizinhos opacos) somem."""
    a = f.astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3] > 0
    v = al & (g > r + 20) & (g > b + 20)
    lum = (r + g + b) / 3
    oliva = np.array([[46, 52, 30], [62, 74, 36], [84, 96, 50]])
    k = np.clip((lum / 70).astype(int), 0, 2)
    if recolore:
        a[v, :3] = oliva[k[v]]
    op = a[..., 3] > 0
    viz = sum(np.roll(np.roll(op, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) - op
    a[op & (viz < 1), 3] = 0
    return a.astype(np.uint8)


def limpa_magenta(f):
    """o magenta do fundo vaza nas bordas e nos bigodes (cinza claro + magenta = rosa). Pixel com vermelho E azul
    bem acima do verde é vazamento: vira cinza do mesmo brilho; se for quase magenta puro na borda, some."""
    a = f.astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    op = a[..., 3] > 0
    vaz = op & (r - g > 30) & (b - g > 30)
    puro = vaz & (r > 150) & (b > 150) & (g < 120)
    cinza = ((r + g + b) / 3 * 0.92).astype(int)
    for k in range(3):
        a[..., k] = np.where(vaz, cinza + (6 if k == 0 else 0), a[..., k])
    viz = sum(np.roll(np.roll(op, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) - op
    a[puro & (viz < 6), 3] = 0
    return np.clip(a, 0, 255).astype(np.uint8)


def tira_ilhas(f, minimo=14):
    """pedaços soltos (bigode partido pelo recorte, sujeira do fundo) que não encostam no corpo: some tudo que for
    um grupo de menos de `minimo` pixels, por quadro"""
    a = f.copy()
    op = a[..., 3] > 0
    h, w = op.shape
    visto = np.zeros_like(op)
    for y0 in range(h):
        for x0 in range(w):
            if not op[y0, x0] or visto[y0, x0]:
                continue
            pilha, grupo = [(y0, x0)], []
            visto[y0, x0] = True
            while pilha:
                y, x = pilha.pop()
                grupo.append((y, x))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < h and 0 <= xx < w and op[yy, xx] and not visto[yy, xx]:
                            visto[yy, xx] = True
                            pilha.append((yy, xx))
            if len(grupo) < minimo:
                for y, x in grupo:
                    a[y, x, 3] = 0
    return a


def acalma_pele(f):
    """pele do Galo: o gerador fez laranja saturado (#f3ac74); a arte oficial é um bronzeado mais calmo (#d9a77a).
    Multiplica só os pixels de pele pela razão entre as duas cores."""
    a = f.astype(float)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3] > 0
    pele = al & (r > 120) & (g > 70) & (r > g + 25) & (g > b + 15) & (g / np.maximum(r, 1) > 0.5)
    razao = np.array([217, 167, 122]) / np.array([243, 172, 116])
    a[pele, :3] = a[pele, :3] * razao
    return np.clip(a, 0, 255).astype(np.uint8)


def costura_olhos(f):
    """olhos do Rato: na redução o X dourado vira um ponto amarelo (parece olho aceso, como o do Javali). Em cada
    quadro, acha os pontos amarelos da cabeça e desenha um botão preto 6x6 de cantos cortados com um X dourado 4x4.
    De frente, os dois olhos ficam sempre na mesma altura e à mesma distância (a mediana da folha), para nenhum olho
    pular sozinho no andar."""
    a = f.copy()
    CW, CH = C.CW, C.CH
    BOTAO, OURO = (26, 20, 22), (200, 160, 64)
    achados = {}
    for l in range(4):
        for k in range(8):
            y0, x0 = CH * l, CW * k
            cel = a[y0:y0 + CH, x0:x0 + CW]
            op = cel[..., 3] > 0
            if not op.any():
                continue
            topo = np.where(op.any(1))[0][0]
            r, g, b = (cel[..., i].astype(int) for i in range(3))
            am = op & (r > 110) & (g > 85) & (b < 105) & (r - b > 45) & (g - b > 25)
            am[:topo + 20] = False          # cartola e aba
            am[topo + 34:] = False          # focinho, gravata e corrente
            ys, xs = np.where(am)
            if not len(ys):
                continue
            ordem = np.argsort(xs)
            grupos, atual = [], [ordem[0]]
            for i in ordem[1:]:
                if xs[i] - xs[atual[-1]] > 3:
                    grupos.append(atual); atual = [i]
                else:
                    atual.append(i)
            grupos.append(atual)
            achados[(l, k)] = [(ys[gr].mean() - 1.5, xs[gr].mean() - 1.5) for gr in grupos]
    pares = [o for o in achados.values() if len(o) == 2]
    sep = int(round(np.median([o[1][1] - o[0][1] for o in pares]))) if pares else 0
    for (l, k), olhos in achados.items():
        if len(olhos) == 2:
            cy = int(round((olhos[0][0] + olhos[1][0]) / 2))
            meio = (olhos[0][1] + olhos[1][1]) / 2
            cx0 = int(round(meio - sep / 2))
            pos = [(cy, cx0), (cy, cx0 + sep)]
        else:
            pos = [(int(round(y)), int(round(x))) for y, x in olhos]
        cel = a[CH * l:CH * (l + 1), CW * k:CW * (k + 1)]
        for cy, cx in pos:
            for dy in range(-1, 5):
                for dx in range(-1, 5):
                    if dy in (-1, 4) and dx in (-1, 4):
                        continue
                    yy, xx = cy + dy, cx + dx
                    if 0 <= yy < CH and 0 <= xx < CW:
                        cel[yy, xx] = (*BOTAO, 255)
            for i in range(4):
                cel[cy + i, cx + i] = (*OURO, 255)
                cel[cy + i, cx + 3 - i] = (*OURO, 255)
    return a


def forro_oliva(f):
    """forro do fraque: o gerador fez verde-folha; a família pede oliva escuro. Todo pixel do corpo (abaixo da
    cabeça) em que o verde manda vai para a rampa #2e3420 / #3e4a24 / #55622e, pelo brilho."""
    a = f.astype(int)
    CW, CH = C.CW, C.CH
    rampa = np.array([[46, 52, 32], [62, 74, 36], [85, 98, 46]])
    for l in range(4):
        y0 = CH * l
        bloco = a[y0 + 40:y0 + CH]
        r, g, b = bloco[..., 0], bloco[..., 1], bloco[..., 2]
        v = (bloco[..., 3] > 0) & (g > r + 8) & (g > b + 15)
        lum = (r + g + b) / 3
        k = np.digitize(lum, [55, 75])
        bloco[v, :3] = rampa[k[v]]
    return a.astype(np.uint8)


def limpa_calca(f):
    """Galo: verde que sobra no corpo é vazamento do fundo; vira o escuro da calça"""
    a = f.astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    v = (a[..., 3] > 0) & (g > r + 8) & (g > b + 8)
    a[v, :3] = (42, 30, 30)
    return a.astype(np.uint8)


def fala_rato(f):
    """Rato: os olhos são botões costurados (não piscam). Colunas 5 e 7 = boca aberta: o queixo desce 1 px e a fresta
    vira o escuro da boca; colunas 6 e 7 ficam iguais ao parado nos olhos."""
    a = f.copy()
    CW, CH = C.CW, C.CH
    queixo = {0: (37, 47, 39, 43), 1: (33, 42, 39, 42), 2: (37, 50, 39, 42)}   # x0, x1, y0, y1 (no quadro)
    for l, (x0, x1, y0, y1) in queixo.items():
        base = a[CH * l:CH * (l + 1), CW * 4:CW * 5].copy()
        for k in (5, 6, 7):
            q = base.copy()
            if k in (5, 7):
                reg = base[y0:y1 + 1, x0:x1 + 1]
                q[y0 + 1:y1 + 2, x0:x1 + 1][reg[..., 3] > 0] = reg[reg[..., 3] > 0]
                linha = q[y0, x0:x1 + 1]
                linha[base[y0, x0:x1 + 1, 3] > 0] = (46, 16, 22, 255)
            a[CH * l:CH * (l + 1), CW * k:CW * (k + 1)] = q
    return a


_mascara_verde = C.mascara


def mascara_magenta(a):
    # fundo magenta (#FF00FF): o forro verde-oliva do Rato não pode ser tomado por fundo
    fundo = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)
    return ~fundo


def fundo_magenta(nome):
    a = np.asarray(Image.open(C.AQUI / 'npc-chibi' / C.FONTE[nome] / f'chibi-{nome}.png').convert('RGB')).astype(int)
    canto = a[:8, :8].reshape(-1, 3).mean(0)
    return canto[0] > 170 and canto[2] > 170 and canto[1] < 110


# rosto do Galo para falar e piscar (medido no quadro parado de cada direção, 18/12)
C.PELE['galo3'] = np.array([249, 168, 110], np.uint8)
C.PELE['rato'] = np.array([150, 138, 128], np.uint8)
C.ROSTO['galo3'] = {
    '0': {'boca': [39, 42, 32], 'cor_boca': [104, 38, 30], 'olhos': [[33, 38, 24, 27, 1], [42, 47, 24, 27, 1]],
          'cor_cilio': [58, 22, 16], 'pele_fixa': True},
    '1': {'boca': [33, 35, 32], 'cor_boca': [104, 38, 30], 'olhos': [[32, 37, 25, 28, 1]],
          'cor_cilio': [58, 22, 16], 'pele_fixa': True},
    '2': {'boca': [45, 47, 32], 'cor_boca': [104, 38, 30], 'olhos': [[43, 49, 25, 28, 1]],
          'cor_cilio': [58, 22, 16], 'pele_fixa': True},
}

for nome in ['galo3', 'rato']:
    C.mascara = mascara_magenta if fundo_magenta(nome) else _mascara_verde
    # nas folhas novas as colunas 0 e 2 são os quadros de pé (pés juntos) e 1 e 3 os passos; o monta do kit3 usa a
    # coluna 1 como quadro parado, então a ordem vira passo, pé, passo, pé (o ciclo continua o mesmo)
    q = [[l[1], l[0], l[3], l[2]] for l in C.fatia(nome)]
    f = C.rosto(C.retoca(C.monta(nome, q), nome), nome)
    f = limpa_calca(f) if nome == 'galo3' else limpa_verde(f, recolore=not fundo_magenta(nome))
    if fundo_magenta(nome):
        f = limpa_magenta(f)
    f = tira_ilhas(f)
    if nome == 'rato':
        f = fala_rato(costura_olhos(forro_oliva(f)))
    Image.fromarray(f, 'RGBA').save(OUT / f'{nome}.png', optimize=True)
    C.prancha(nome, f)
    print('ok', nome, f.shape)
