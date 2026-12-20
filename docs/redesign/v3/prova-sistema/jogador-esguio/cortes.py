"""Prova da personalização em camadas (18/12).
Cabeça padrão = a do menino aprovado. Camadas: corpo (roupa) + cabeça careca + rosto + cabelo.
Os cortes novos vêm de cortes/<nome>/corte.png: o gerador redesenhou as 4 vistas do menino (parado) trocando só o
cabelo, pintado em 4 cores-chave azuis (contorno, sombra, base, brilho). Aqui: encaixe de cada vista no quadro
aprovado (escala e posição pelo corpo), recorte do azul em 80x96 e troca das cores-chave pela rampa do cabelo."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
KIT = Path(r'C:/Users/blake/devo-redesign/docs/redesign/v2/kit3/art-src')
sys.path.insert(0, str(KIT)); _argv = sys.argv; sys.argv = [str(KIT / 'chibi_npc.py')]
import chibi_npc as C
sys.argv = _argv
from cabeca import careca, partes
AQUI = Path(__file__).resolve().parent
CHAVE = np.array([(11, 18, 80), (26, 51, 168), (46, 91, 255), (157, 181, 255)])   # contorno, sombra, base, brilho

RAMPAS = {   # contorno, sombra funda, sombra, base, luz, brilho (sombras mais frias, brilhos mais quentes)
    'castanho': [(42, 18, 16), (76, 34, 28), (106, 52, 38), (142, 72, 50), (178, 102, 72), (218, 152, 116)],
    'preto':    [(10, 8, 14), (34, 30, 44), (50, 46, 66), (66, 62, 88), (104, 100, 130), (162, 158, 188)],   # um tom acima: não some no paletó
    'platinado':[(52, 40, 60), (100, 92, 122), (146, 140, 168), (186, 182, 206), (212, 208, 228), (248, 246, 244)],
    'ruivo':    [(58, 16, 14), (106, 34, 24), (146, 56, 32), (178, 76, 42), (210, 116, 70), (240, 172, 122)],
    'vinho':    [(38, 6, 16), (70, 12, 28), (102, 22, 40), (136, 32, 52), (172, 62, 80), (212, 112, 126)],
}

def eh_chave(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (b > r + 30) & (b > g + 15)

def vistas(caminho):
    a = np.asarray(Image.open(caminho).convert('RGB')).astype(np.int16)
    m = C.mascara(a)
    cols = C.blocos(m, 0)[:4]; assert len(cols) == 4, len(cols)
    out = []
    for b in cols:
        sub = m[:, b[0]:b[-1] + 1]; ys = np.where(sub.any(1))[0]
        out.append((a[ys[0]:ys[-1] + 1, b[0]:b[-1] + 1].astype(np.uint8), sub[ys[0]:ys[-1] + 1]))
    return out

def reduz_chave(c, m, k, esc):
    """o corpo pela mediana (como os NPCs) e o cabelo à parte: bloco é cabelo se a maioria é azul"""
    h, w = m.shape; nh, nw = max(1, round(h * esc)), max(1, round(w * esc))
    corpo = np.zeros((nh, nw, 4), np.uint8); cab = np.full((nh, nw), np.nan)
    ys = np.linspace(0, h, nh + 1).round().astype(int); xs = np.linspace(0, w, nw + 1).round().astype(int)
    for j in range(nh):
        for i in range(nw):
            bm = m[ys[j]:ys[j+1], xs[i]:xs[i+1]]; bk = k[ys[j]:ys[j+1], xs[i]:xs[i+1]]
            if bm.size == 0 or bm.mean() < .5: continue
            blk = c[ys[j]:ys[j+1], xs[i]:xs[i+1]]
            if bk.mean() >= .5:
                med = np.median(blk[bk], 0)
                cab[j, i] = med[0] * .2 + med[1] * .5 + med[2] * .3   # brilho do azul
            else:
                px = blk[bm & ~bk] if (bm & ~bk).any() else blk[bm]
                corpo[j, i, :3] = np.median(px, 0); corpo[j, i, 3] = 255
    return corpo, cab

def encaixa(c, m, alvo, r, alts=range(64, 100), barba=False):
    """escolhe escala e posição pela CABEÇA: o rosto gerado tem de cair sobre o rosto aprovado (olhos livres)
    e o cabelo tem de cobrir o crânio careca; o corpo gerado não importa (só o cabelo é usado)"""
    k = eh_chave(c) & m
    A = alvo.astype(int)
    base, rosto, cab0, cranio = careca(alvo, r)
    olhos = rosto.copy(); ys = np.where(rosto.any(1))[0]
    if ys.size: olhos[:ys[0] + (ys[-1] - ys[0]) // 3] = False
    if not rosto.any():   # costas: no lugar do rosto, os ombros e a gola logo abaixo da nuca
        rosto = (A[..., 3] > 0) & ~(cab0 | cranio); rosto[:40] = False; rosto[64:] = False
    cranio_so = cranio & ~rosto
    h = m.shape[0]; melhor = None; por_esc = {}
    for esc in alts:
        corpo, cab = reduz_chave(c, m, k, esc)
        fh, fw = corpo.shape[:2]
        for y0 in range(C.SOLA - fh - 10, C.SOLA - fh + 11):
            for x0 in range(40 - fw // 2 - 5, 40 - fw // 2 + 6):
                tela = np.zeros((96, 80, 4), int); tc = np.full((96, 80), np.nan)
                Y0, Y1, X0, X1 = max(0, y0), min(96, y0 + fh), max(0, x0), min(80, x0 + fw)
                tela[Y0:Y1, X0:X1] = corpo[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]
                tc[Y0:Y1, X0:X1] = cab[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]
                t = tela[..., 3] > 0; hk = ~np.isnan(tc)
                dif = np.abs(tela[..., :3] - A[..., :3]).sum(2)
                f = rosto & t
                cost = (dif[f].mean() if f.any() else 400) \
                    + 300 * (rosto & ~t & ~hk).sum() / rosto.sum() \
                    + 300 * (olhos & hk).sum() / max(1, olhos.sum()) \
                    + (0 if barba else 200 * (cranio_so & ~hk).sum() / max(1, cranio_so.sum()))
                if melhor is None or cost < melhor[0]:
                    melhor = (cost, round(esc * h), x0, y0, cab)
                if esc not in por_esc or cost < por_esc[esc][0]:
                    por_esc[esc] = (cost, round(esc * h), x0, y0, cab)
    return melhor, por_esc

ESCALA_FIXA = {'longo': 0.1649}   # aprovado pelo dono em 18/12 nesta escala (não deixar o encaixe mudar)
BARBAS = ('barba-rala', 'cavanhaque', 'barba-cheia')
def eh_barba(nome): return nome in BARBAS

def camada(nome):
    """cabelo de cada vista (0 frente, 1 esquerda, 2 direita, 3 costas) em 96x80: -1 vazio, 0..3 tom.
    As 4 vistas foram desenhadas na mesma escala: a escala é uma só para o corte (a de menor custo somado)."""
    jm = np.array(Image.open(AQUI / 'jogador-m.png').convert('RGBA'))
    vs = vistas(AQUI / 'cortes' / nome / 'corte.png')
    hs = [m.shape[0] for c, m in vs]; href = max(hs)
    escs = [a / href for a in range(64, 100)]
    tabelas = []
    for r, (c, m) in enumerate(vs):
        alvo = jm[r * 96:(r + 1) * 96, 320:400]
        tabelas.append(encaixa(c, m, alvo, r, escs, barba=eh_barba(nome))[1])
    esc = min(escs, key=lambda e: sum(t[e][0] for t in tabelas))
    if nome in ESCALA_FIXA: esc = min(escs, key=lambda e: abs(e - ESCALA_FIXA[nome]))   # a da prova aprovada
    out = {}
    for r in range(4):
        cost, alt, x0, y0, cab = tabelas[r][esc]
        tela = np.full((96, 80), np.nan); fh, fw = cab.shape
        for j in range(fh):
            for i in range(fw):
                Y, X = y0 + j, x0 + i
                if 0 <= Y < 96 and 0 <= X < 80 and not np.isnan(cab[j, i]): tela[Y, X] = cab[j, i]
        out[r] = tela
        print(nome, r, 'custo %.1f escala %.4f pos %d,%d' % (cost, esc, x0, y0))
    lum = np.stack([out[r] for r in range(4)])
    np.save(AQUI / 'cortes' / nome / 'camada.npy', tons(lum))
    return out

def tons(lum):
    """6 tons pelo brilho (limites por quantis do próprio corte); contorno só na silhueta de fora;
    linha escura de dentro vira sombra; pixel solto some"""
    v = lum[~np.isnan(lum)]
    lim = np.quantile(v, [.10, .28, .50, .72, .90])
    t = np.where(np.isnan(lum), -1, np.searchsorted(lim, np.nan_to_num(lum)))
    for r in range(t.shape[0]):
        m = t[r] >= 0
        viz = np.zeros(m.shape, int)
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            viz += np.roll(np.roll(m, dy, 0), dx, 1)
        t[r][m & (viz <= 1)] = -1                       # pixel solto
        # grupo de 1 px de um tom (chiado do gradiente) vira o tom vizinho mais comum; contorno fica
        for _ in range(2):
            tt = t[r].copy()
            for y, x in zip(*np.where(t[r] >= 1)):
                viz_t = [t[r][y+dy, x+dx] for dy, dx in ((1,0),(-1,0),(0,1),(0,-1))
                         if 0 <= y+dy < t.shape[1] and 0 <= x+dx < t.shape[2] and t[r][y+dy, x+dx] >= 1]
                if viz_t and t[r][y, x] not in viz_t:
                    tt[y, x] = max(set(viz_t), key=viz_t.count)
            t[r] = tt
        m = t[r] >= 0
        borda = m & ~(np.roll(m,1,0) & np.roll(m,-1,0) & np.roll(m,1,1) & np.roll(m,-1,1))
        dentro = m & ~borda
        t[r][dentro & (t[r] == 0)] = 1                  # risco de contorno por dentro vira sombra funda
        t[r][borda] = np.minimum(t[r][borda], 0)        # silhueta: contorno
    return t

if __name__ == '__main__':
    for nome in sys.argv[1:]: camada(nome)
