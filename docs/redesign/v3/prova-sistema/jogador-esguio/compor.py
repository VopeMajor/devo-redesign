"""Monta o jogador da prova: corpo + cabeça careca + rosto + cabelo (camada) + cor, em qualquer quadro da folha."""
import numpy as np
from PIL import Image
from pathlib import Path
from cabeca import careca, partes
from cortes import RAMPAS
from rostos import aplica, TRANSP
from cabeca import ORELHA_POS
def mascara_orelha(r, dx, dy):
    from cabeca import ORELHA_DESENHO
    m = np.zeros((96, 80), bool)
    if r not in ORELHA_POS: return m
    x0, y0 = ORELHA_POS[r]
    des = ORELHA_DESENHO if r == 1 else [l[::-1] for l in ORELHA_DESENHO]
    for j, l in enumerate(des):
        for i, ch in enumerate(l):
            if ch != '.': m[y0 + j + dy, x0 + i + dx] = True
    return m
ORELHA_LIVRE = {'raspado', 'lateral', 'coque', 'rabo', 'espetado', 'chiquinhas'}
AQUI = Path(__file__).resolve().parent
JM = np.array(Image.open(AQUI / 'jogador-m.png').convert('RGBA'))
def tons_curto(cel, cab, r):
    """o cabelo do menino nos mesmos 6 tons dos outros cortes (sem misturar): quantis do brilho"""
    L = cel[..., :3].astype(float) @ [.3, .59, .11]
    v = L[cab]; lim = np.quantile(v, [.10, .28, .50, .72, .90])
    t = np.full(cab.shape, -1); t[cab] = np.searchsorted(lim, L[cab])
    if r == 0:   # mecha do meio da testa: no máximo "luz", para não virar risco branco no rosto
        z = np.zeros(cab.shape, bool); z[22:38, 37:44] = True; t[z & cab] = np.minimum(t[z & cab], 3)
    return t

def sombra_testa(out, rosto, cabm, r):
    """1 px de sombra na pele logo abaixo do cabelo (2 px nas têmporas)"""
    pele = rosto & (out[..., 0] > 215) & (out[..., 1] > 165)
    acima = np.roll(cabm, 1, 0); acima2 = np.roll(cabm, 2, 0)
    lado = np.roll(cabm, 1, 1) | np.roll(cabm, -1, 1)
    s = pele & (acima | lado)
    out[s, :3] = (out[s, :3] * np.array([0.93, 0.86, 0.86])).astype(np.uint8)
    return out

OLHOS_M = {0: [(33, 38, 36, 40), (44, 49, 36, 40)], 1: [(31, 36, 34, 38)], 2: [(44, 49, 34, 37)], 3: []}

def desloc(r, col):
    """quanto a cabeça do quadro de andar está deslocada em relação à parada (supervisor: frente dx -1)"""
    if col == 4 or col > 4: return 0, 0
    a = JM[r*96:(r+1)*96, 320:400].astype(int); b = JM[r*96:(r+1)*96, col*80:(col+1)*80].astype(int)
    best = None
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            A = np.roll(np.roll(a, dy, 0), dx, 1)[12:46]; B = b[12:46]
            d = (np.abs(A - B).sum(2) > 30).sum()
            if best is None or d < best[0]: best = (d, dx, dy)
    return best[1], best[2]

def cobre_cranio(cam, cranio_so):
    """o couro careca que o corte deixou de fora vira cabelo (sombra), com contorno na silhueta"""
    gap = cranio_so & (cam < 0)
    cam = cam.copy()
    # o remendo continua os fios vizinhos (tom do vizinho de cima, depois dos lados), não um tom chapado
    falta = gap.copy()
    for _ in range(40):
        if not falta.any(): break
        novo = cam.copy()
        for y, x in zip(*np.where(falta)):
            for dy, dx in ((-1, 0), (0, -1), (0, 1), (1, 0)):
                Y, X = y + dy, x + dx
                if 0 <= Y < 96 and 0 <= X < 80 and cam[Y, X] >= 1:
                    novo[y, x] = cam[Y, X]; break
        falta &= novo < 0; cam = novo
    cam[falta] = 2
    m = cam >= 0
    borda = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1))
    cam[gap & borda] = 0
    return cam

def tapa_furos(cam, rosto, maximo=60):
    """buraco pequeno fechado dentro do cabelo (ex.: o arco do rabo) vira cabelo; o rosto nunca"""
    from camadas_util import flood, tapa
    m = cam >= 0
    furos = tapa(m) & ~m & ~rosto
    cam = cam.copy(); vistos = np.zeros_like(furos)
    for y, x in zip(*np.where(furos)):
        if vistos[y, x]: continue
        comp = flood(furos, [(x, y)]); vistos |= comp
        if comp.sum() <= maximo: cam[comp] = 2
    return cam

# retoques por corte e vista: caixas (x0, x1, y0, y1) onde o cabelo sai
APAGA = {}
# rabo nas costas: abaixo de y0, a cauda fica só entre x0 e x1 (rabo alto deixa a nuca à mostra)
CAUDA = {}
PONTAS = {'longo': 48, 'rabo': 40, 'ondulado': 48, 'chiquinhas': 44, 'tranca': 48}   # daqui para baixo o cabelo balança 1 px nos passos (vistas de lado)

def caixa_aberta(corte, r):
    """trechos que o corte deixa sem cabelo de propósito (o crânio não é coberto ali)"""
    z = np.zeros((96, 80), bool)
    if corte == 'espetado' and r == 0: z[33:37, 30:51] = True
    if corte == 'cacheado' and r == 3: z[40:43, 33:49] = True
    return z

def zona_lateral(r):
    z = np.zeros((96, 80), bool)
    if r == 0: z[27:, :30] = True; z[27:, 51:] = True
    elif r == 3: z[32:] = True
    else: z[30:] = True
    return z

def fecha(cam, y0, y1, x0, x1):
    """contorno nas bordas novas de um corte (só dentro da caixa)"""
    s = cam[y0:y1 + 1, x0:x1 + 1]; v = s >= 0
    viz = np.ones(v.shape, bool)
    viz[1:] &= v[:-1]; viz[:-1] &= v[1:]; viz[:, 1:] &= v[:, :-1]; viz[:, :-1] &= v[:, 1:]
    full = cam >= 0
    for j in range(s.shape[0]):
        for i in range(s.shape[1]):
            if v[j, i] and s[j, i] > 0:
                Y, X = y0 + j, x0 + i
                if Y + 1 < 96 and not full[Y + 1, X]: s[j, i] = 0

def afina(cam, y0, y1, x0, x1, largura, lado):
    """pontas: corta a fileira até a largura pedida (pelo lado de fora) e refaz o contorno"""
    for y in range(y0, y1 + 1):
        xs = [x for x in range(x0, x1 + 1) if cam[y, x] >= 0]
        if not xs: continue
        a, b = xs[0], xs[-1]; w = largura(y)
        if b - a + 1 <= w: continue
        k = b - a + 1 - w
        if lado == 'esq': a2, b2 = a + k, b
        elif lado == 'dir': a2, b2 = a, b - k
        else: a2, b2 = a + k // 2, b - (k - k // 2)
        cam[y, a:a2] = -1; cam[y, b2 + 1:b + 1] = -1
        cam[y, a2] = 0; cam[y, b2] = 0

def tira_ilhas(cam, maximo=3):
    v = cam >= 0; visto = np.zeros(v.shape, bool)
    for y0, x0 in zip(*np.where(v)):
        if visto[y0, x0]: continue
        pilha = [(y0, x0)]; comp = []; visto[y0, x0] = True
        while pilha:
            y, x = pilha.pop(); comp.append((y, x))
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1), (y + 1, x + 1), (y - 1, x - 1), (y + 1, x - 1), (y - 1, x + 1)):
                if 0 <= yy < 96 and 0 <= xx < 80 and v[yy, xx] and not visto[yy, xx]:
                    visto[yy, xx] = True; pilha.append((yy, xx))
        if len(comp) <= maximo:
            for y, x in comp: cam[y, x] = -1
    return cam

def ajusta(cam, corte, r, col):
    cam = tira_ilhas(cam.copy())
    for x0, x1, y0, y1 in APAGA.get(corte, {}).get(r, []): cam[y0:y1 + 1, x0:x1 + 1] = -1
    if r in CAUDA.get(corte, {}):
        y0, x0, x1 = CAUDA[corte][r]; cam[y0:, :x0] = -1; cam[y0:, x1 + 1:] = -1
    if corte == 'raspado':   # cabelo raspado: rente e escuro, o brilho é só um reflexo no alto
        mapa = np.array([0, 1, 1, 2, 2, 3]); v = cam >= 0; cam[v] = mapa[cam[v]]
    if corte == 'lateral' and r in (1, 2):   # de lado: o volume de cima não passa da nuca (não vira cogumelo)
        if r == 1: cam[18:34, 53:] = -1; fecha(cam, 14, 34, 44, 53); col_ = 52
        else:      cam[17:33, :27] = -1; fecha(cam, 13, 33, 27, 36); col_ = 27
        for y in range(19, 29):
            if cam[y, col_] >= 0: cam[y, col_] = 1 if y in (19, 28) else 0
        # a aba da franja não passa da testa (não vira viseira): recolhe e fecha o contorno
        for y in range(24, 33):
            if r == 1: cam[y, :25] = -1
            else: cam[y - 1, 56:] = -1
        for y in range(23, 33):
            xs = np.where(cam[y] >= 0)[0]
            if xs.size: cam[y, xs[0] if r == 1 else xs[-1]] = 0
    if corte == 'cacheado' and r == 3:   # base de cachos (não uma reta na nuca)
        linhas = {40: (33, "0122101331012210"), 41: (33, ".0120.0220.0210."), 42: (33, "..00...00...00..")}
        cam[40:43, 33:50] = -1
        if cam[39, 34] == 0: cam[39, 34] = 1
        for y, (x0, s) in linhas.items():
            for i, ch in enumerate(s):
                if ch != '.': cam[y, x0 + i] = int(ch)
    if corte == 'espetado' and r == 0:   # pontas da franja param acima das sobrancelhas
        seg = cam[29:37, 30:51].copy(); cam[29:37, 30:51] = -1     # as pontas sobem 2 px (mantêm o desenho)
        alvo = cam[27:35, 30:51]; cam[27:35, 30:51] = np.where(seg >= 0, seg, alvo)
        for y in range(27, 33):   # separações que ficaram dentro da massa: sombra, não contorno
            for x in range(30, 51):
                if cam[y, x] == 0 and min(cam[y - 1, x], cam[y + 1, x], cam[y, x - 1], cam[y, x + 1]) >= 0: cam[y, x] = 1
    if corte == 'lobo' and r == 3:      # nuca em 3 pontas de comprimentos diferentes (não uma franja igual)
        cam[49:60, 28:58] = -1
        for cx, hw0, n in ((34, 3, 4), (42, 4, 7), (50, 3, 3)):
            for i in range(n):
                hw = max(0, int(round(hw0 * (1 - (i + 1) / (n + 1)))))
                for x in range(cx - hw, cx + hw + 1):
                    cam[49 + i, x] = 0 if (abs(x - cx) == hw or i == n - 1) else (4 if x == cx - 1 and hw > 1 else (3 if abs(x - cx) < hw - 1 else 2))
        for x in range(28, 58):   # base da nuca: onde não tem ponta embaixo, fecha com contorno
            if cam[48, x] >= 0 and cam[49, x] < 0: cam[48, x] = 0
    if corte == 'lobo' and r == 0:      # de frente as mechas param no queixo (o comprido é na nuca)
        cam[43:] = -1; fecha(cam, 36, 43, 18, 62)
    if corte == 'lateral' and r == 0:   # de frente: laterais rentes e escuras (o volume fica em cima)
        z = zona_lateral(0); v = z & (cam >= 0)
        cam[v] = np.array([0, 1, 1, 1, 2, 2])[cam[v]]
    elif corte == 'lateral':   # de lado e de costas: raspado em degradê; o volume de cima faz sombra
        z = zona_lateral(r)
        ys = np.where(z.any(1))[0]; y0 = ys.min()
        mecha = np.zeros_like(z)
        for x in range(80):   # algumas mechas de cima caem 1-3 px sobre a parte raspada (só se presas ao cabelo)
            n = (2, 0, 1, 0, 3, 0, 0, 1)[(x * 5 + r) % 8]
            if cam[y0 - 1, x] >= 0: mecha[y0:y0 + n, x] = True
        cam[z & ~mecha] = -1
        lk = z & mecha & (cam >= 0); cam[lk] = np.minimum(cam[lk], 2)
        z = z & ~mecha
        borda = (cam >= 0) & np.roll(z, -1, 0)
        cam[borda & (cam > 1)] = 1
    if corte == 'rabo' and r == 0:      # a mecha solta ao lado do rosto acaba na altura da orelha
        cam[35:, 48:58] = -1
        fecha(cam, 30, 35, 48, 58)
    if corte == 'rabo' and r == 0:      # de frente o rabo é massa cheia (não um arco vazado)
        for y in range(14, 19):
            xs = [x for x in range(33, 53) if cam[y, x] >= 0]
            if len(xs) < 2: continue
            for x in range(xs[0] + 1, xs[-1]):
                if cam[y, x] <= 0: cam[y, x] = 2 if y < 18 else 1
    if corte == 'ondulado' and r == 0:   # o volume de baixo não passa dos ombros
        for y in range(44, 63):
            for lado in (0, 1):
                xs = [x for x in (range(14, 40) if lado == 0 else range(40, 68)) if cam[y, x] >= 0]
                if len(xs) < 5: continue
                ext = xs[0] if lado == 0 else xs[-1]; d = 1 if lado == 0 else -1
                cam[y, ext] = -1; cam[y, ext + d] = -1
                if cam[y, ext + 2 * d] >= 0: cam[y, ext + 2 * d] = 0
        for y in range(58, 63):   # a ponta do cacho de fora fecha em y57 (sem palito de contorno pendurado)
            for lado in (0, 1):
                xs = [x for x in (range(14, 40) if lado == 0 else range(40, 68)) if cam[y, x] >= 0]
                if not xs: continue
                run = [xs[0]] if lado == 0 else [xs[-1]]
                d = 1 if lado == 0 else -1
                while cam[y, run[-1] + d] >= 0: run.append(run[-1] + d)
                if len(run) <= 2 and all(cam[y, x] == 0 for x in run) and len(run) < len(xs): cam[y, run] = -1
        cam[52, 26] = 0; cam[52, 56] = 0   # fecha o contorno no alto do cacho
    if corte == 'rabo' and r in (1, 2):   # de lado: o terço de baixo afina até uma ponta só
        lf = lambda y: 11 if y < 46 else (9 if y < 49 else (6 if y < 51 else 4))
        if r == 1:   # o rabo desta vista é o espelho exato da outra (mesma curva e mesmo comprimento)
            c2 = ajusta(np.load(AQUI / 'cortes' / 'rabo' / 'camada.npy')[2], 'rabo', 2, 4)   # sem o balanço da outra vista
            cam[43:, 40:] = -1
            for y in range(42, 95):
                for x in range(0, 40):
                    if c2[y, x] >= 0 and 0 <= 80 - x < 80: cam[y + 1, 80 - x] = c2[y, x]
            for y in range(42, 45):   # fecha o furo entre a orelha e a mechinha
                if cam[y, 42] < 0: cam[y, 42] = 0
        else:
            afina(cam, 43, 54, 10, 32, lf, 'meio')
            cam[47:49, 20] = -1
            for y, x in ((45, 20), (50, 27)):
                if cam[y, x] > 0: cam[y, x] = 0
    if corte == 'rabo' and r == 3:      # rabo mais fino
        afina(cam, 44, 56, 30, 52, lambda y: 9 if y < 50 else 7, 'meio')
    if corte == 'coque' and r == 0:     # coque no meio da cabeça
        cam[:17] = np.roll(cam[:17], -2, 1); cam[17:19] = np.roll(cam[17:19], -1, 1)
    if corte == 'coque':                # sombra entre o coque e a cabeça (o coque não fica colado)
        ys = [y for y in range(0, 30) if (cam[y] >= 0).any()]
        if ys:
            y0 = ys[0]; larg = [(cam[y] >= 0).sum() for y in ys[:14]]
            k = int(np.argmin(larg[2:12])) + 2   # o pescoço do coque (fileira mais estreita)
            yy = ys[k]; v = cam[yy] > 1; cam[yy][v] = 1
    if corte == 'tranca' and r in (0, 3):   # gomos: brilho no meio e sombra na junção, a cada 3 linhas
        x0, x1 = (44, 53) if r == 0 else (36, 49)
        for y in range(44, 61):
            xs = [x for x in range(x0, x1 + 1) if cam[y, x] > 0]
            if len(xs) < 2: continue
            fase = (y - 44) % 3
            meio = xs[len(xs) // 2]
            if fase == 0:
                for x in xs: cam[y, x] = 2
                cam[y, meio] = 4
                if len(xs) > 3: cam[y, meio - 1] = 3
            elif fase == 1:
                for x in xs: cam[y, x] = 3 if x != xs[0] else 2
            else:
                for x in xs: cam[y, x] = 1
    if corte == 'tranca':               # a trança vai sempre para o ombro esquerdo dela; o laço é escuro e colado
        fim = None
        if r in (0, 1, 3):
            ys = [y for y in range(55, 70) if (cam[y] == 0).sum() >= 3 and not (cam[y] > 0).any()]
            fim = ys[0] if ys else None
            if fim is not None:
                ponta = [y for y in range(fim + 1, 72) if (cam[y] >= 0).any()]
                if ponta:
                    p0, p1 = ponta[0], ponta[-1]
                    bloco = cam[p0:p1 + 1].copy(); cam[fim + 1:p1 + 1] = -1
                    cam[fim + 1:fim + 2 + p1 - p0] = np.maximum(cam[fim + 1:fim + 2 + p1 - p0], bloco)
                lin = cam[fim]; lin[lin >= 0] = 0
                xs = np.where(cam[fim - 1] >= 0)[0]
                if xs.size: cam[fim, xs[0]:xs[-1] + 1] = 0; cam[fim, xs[0] + 1:xs[-1]] = 1
        if r == 0 and fim is not None:   # ponta abaixo do laço: escurece até fechar
            ys_p = [y for y in range(fim + 1, 72) if (cam[y, 40:56] >= 0).any()]
            for i, y in enumerate(ys_p):
                for x in range(40, 56):
                    if cam[y, x] < 0: continue
                    if y == ys_p[-1] or cam[y, x - 1] < 0 or cam[y, x + 1] < 0: cam[y, x] = 0
                    else: cam[y, x] = max(1, 3 - i)
            for y in ys_p[1:-1]:   # sem dente na borda
                for x in range(41, 55):
                    if cam[y, x] < 0 and cam[y - 1, x] >= 0 and cam[y + 1, x] >= 0 and (cam[y, x + 1] >= 0 or cam[y, x - 1] >= 0): cam[y, x] = 0
        if r == 3:
            for y in range(42, 80):
                d = -min(9, int(round((y - 42) * 0.42)))
                cam[y] = np.roll(cam[y], d)
    if corte == 'chiquinhas':
        if r == 0:   # elástico e pontas afinando
            for x0, x1 in ((24, 28), (53, 58)):
                b = cam[35:37, x0:x1 + 1]; b[b > 0] = 1
            afina(cam, 46, 58, 18, 33, lambda y: 7 if y < 50 else (6 if y < 54 else 5), 'esq')
            afina(cam, 46, 58, 47, 62, lambda y: 7 if y < 50 else (6 if y < 54 else 5), 'dir')
            # bojo logo abaixo do elástico (a mecha não é uma tira reta): a borda de fora sai 1–2 px
            for y, k in ((37, 1), (38, 2), (39, 2), (40, 2), (41, 2), (42, 1), (43, 1)):
                for lado, faixa in ((0, range(14, 34)), (1, range(48, 68))):
                    xs = [x for x in faixa if cam[y, x] >= 0]
                    if not xs: continue
                    if lado == 0:
                        a = xs[0]; cam[y, a - k:a + 1] = 3; cam[y, a - k] = 0
                        if y in (38, 39): cam[y, a - k + 2] = 4
                    else:
                        b = xs[-1]; cam[y, b:b + k + 1] = 3; cam[y, b + k] = 0
                        if y in (38, 39): cam[y, b + k - 2] = 4
            for y in range(55, 60):   # ponta abre 1 px para fora
                cam[y, 14:34] = np.roll(cam[y, 14:34], -1); cam[y, 48:68] = np.roll(cam[y, 48:68], 1)
        if r == 3:
            for x0, x1 in ((25, 31), (52, 59)):
                b = cam[36:38, x0:x1 + 1]; b[b > 0] = 1
            col_ = cam[14:27, 40]; col_[col_ >= 2] = 1      # risca do meio
            afina(cam, 46, 58, 18, 34, lambda y: 7 if y < 50 else (6 if y < 54 else 5), 'esq')
            afina(cam, 46, 58, 46, 62, lambda y: 7 if y < 50 else (6 if y < 54 else 5), 'dir')
            for y in range(38, 62):   # as mechas se afastam 1 px da cabeça
                x1 = 53 if y < 42 else 51; cam[y, 10:33] = np.roll(cam[y, 10:33], -1); cam[y, x1:70] = np.roll(cam[y, x1:70], 1)   # só a mecha (a cabeça fica)
                if y in (39, 40, 41):   # vão limpo entre a cabeça e a mecha direita (como do lado esquerdo)
                    cam[y, 51:54] = 0 if y == 39 else -1
                    if y > 39: cam[y, 53] = 0   # a mecha fecha o próprio contorno
                for x in range(x1, 70):   # borda de dentro da mecha com contorno
                    if cam[y, x] >= 0:
                        if cam[y, x - 1] < 0 and cam[y, x] > 0: cam[y, x] = 0
                        break
    if r == 0:   # mechas da frente: brilho só no topo
        z = np.zeros(cam.shape, bool); z[30:, :33] = True; z[30:, 49:] = True
        cam[z & (cam == 5)] = 4
    if corte == 'chanel' and r == 0:   # o risco escuro do repartido não desce até os olhos
        z = cam[16:31, 35:45]; z[(z >= 0) & (z <= 2)] = 3
        cam[31:36, 37:44] = -1                 # pontas da franja entre os olhos (liam como risco)
        z = cam[24:31, 31:50]; z[z == 1] = 3   # risco de sombra funda na franja (vira rachadura no rosto)
    if corte == 'chanel' and r == 3:   # costas: fios de sombra e pontas na borda de baixo
        for x in (33, 40, 47):
            col_ = cam[20:34, x]; col_[col_ >= 3] = 2
        for x in range(80):
            ys = np.where(cam[:, x] >= 0)[0]
            if ys.size and x % 3 == 1 and ys[-1] > 28: cam[ys[-1], x] = -1
    if corte in PONTAS and r in (1, 2) and col in (1, 3):
        y0 = PONTAS[corte]; d = 1 if r == 1 else -1
        if corte == 'rabo' and r == 1:   # só o rabo balança (a mechinha da frente fica) e a ponta não encosta nas costas
            cam[41:57, 47:] = np.roll(cam[41:57, 47:], d, 1)   # até a ponta (inclui a tampa)
            for x in range(47, 80):   # degrau da junção: contorno onde o cabelo ficou exposto em cima
                if cam[41, x] > 0 and cam[40, x] < 0: cam[41, x] = 0
            if cam[41, 47] < 0 and cam[40, 47] >= 0: cam[41, 47] = 0
        else:
            cam[y0:] = np.roll(cam[y0:], d, 1)
    return cam

BOCA_M = {0: [(40, 43), (41, 43), (42, 43), (41, 44)], 1: [(29, 40), (30, 40), (30, 41)], 2: [(51, 39), (50, 39), (50, 40)]}
OLHO_BAIXO = {0: 41, 1: 39, 2: 39}   # a barba começa abaixo daqui (nunca encosta no olho)

def dilata(m, n=1):
    for _ in range(n):
        d = m.copy(); d[1:] |= m[:-1]; d[:-1] |= m[1:]; d[:, 1:] |= m[:, :-1]; d[:, :-1] |= m[:, 1:]; m = d
    return m

def poe_barba(out, r, col, barba, cor, face, cab_m, rosto, pele='clara'):
    pele_escura = pele in ('morena', 'jambo', 'retinta')
    """barba desenhada (barbas.py) na cor do cabelo. Só pinta no rosto (e até 1 px além do queixo; 2 de frente),
    nunca no olho, na boca ou no cabelo. A rala é um tom só de sombra de pelos sobre a pele."""
    vazio = np.zeros((96, 80), bool)
    if not barba or r == 3: return out, vazio
    from barbas import desenho
    dx, dy = desloc(r, col); ram = np.array(RAMPAS[cor], float)
    olho = vazio.copy()
    for x0, x1, y0, y1 in OLHOS_M[r]: olho[y0 + dy:y1 + 1 + dy, x0 + dx:x1 + 1 + dx] = True
    if rosto == 'menina' and r in TRANSP:
        from rostos import OLHO_F
        for (bx0, bx1, by0, by1), (_, (tx, ty)) in zip(OLHO_F[r], TRANSP[r]):
            olho[by0 + ty + dy:by1 + ty + 1 + dy, bx0 + tx + dx:bx1 + tx + 1 + dx] = True
    boca = np.zeros((96, 80), bool)
    if col in (5, 7):
        for x, y in BOCA_M.get(r, []): boca[y + dy, x + dx] = True   # a boca desenhada é a mesma nos dois rostos
    olho_z = np.zeros((96, 80), bool)
    for x0, x1, y0, y1 in OLHOS_M[r]: olho_z[y0 + dy:y1 + 1 + dy, x0 + dx:x1 + 1 + dx] = True
    if r == 0: olho_z[41 + dy, 44 + dx:50 + dx] = True; olho_z[41 + dy, 33 + dx:39 + dx] = True   # pálpebra de baixo
    if r in (1, 2): olho_z = dilata(olho_z | olho, 1)   # de lado, 1 px de pele entre olho e barba
    pode = dilata(face, 1 if r == 0 else 0) & ~olho & ~olho_z & ~cab_m & ~boca
    rb = ram.copy()
    if cor == 'platinado':   # barba grisalha neutra (sem o azul do cabelo)
        rb = rb.mean(1, keepdims=True) * 0.6 + rb * 0.4 + np.array([6, 2, -6])
    out = out.copy(); m = vazio.copy()
    for y, x0, s in desenho(barba, r):
        for i, ch in enumerate(s):
            if ch == '.': continue
            X, Y = x0 + i + dx, y + dy
            if r == 2 and rosto == 'menina': Y += 1          # o rosto dela nessa vista é 1 px mais baixo
            if not pode[Y, X]: continue
            if r in (1, 2) and out[Y, X, 3] == 0: continue   # de lado nunca sai do perfil
            if ch == 's':                                   # sombra da pele sob o bigode (o vão não fica claro)
                if out[Y, X, 3]: out[Y, X, :3] = (out[Y, X, :3] * np.array([0.82, 0.74, 0.74])).astype(np.uint8)
                continue
            if barba == 'barba-rala':
                if out[Y, X, 3] == 0: continue
                if r in (1, 2) and (X - dx + Y - dy) % 2 == 1: continue   # de lado: xadrez (mais leve que a cheia)
                base = out[Y, X, :3].astype(float)
                mix = base * np.array([0.80, 0.74, 0.74]) * 0.62 + rb[1] * 0.38
                mix = np.minimum(mix, base * 0.85)   # sempre um pouco mais escura que a pele (também no grisalho)
                if pele_escura: mix = np.minimum(mix, base * (np.array([0.62, 0.62, 0.74]) if pele in ('jambo', 'retinta') else np.array([0.72, 0.72, 0.84])))   # sombra fria de barba
                out[Y, X, :3] = np.minimum(base, mix).astype(np.uint8)   # sombra da pele + pelos: nunca mais clara
            else:
                k = int(ch) if barba == 'barba-cheia' else max(0, int(ch) - 1)   # cheia: tons do cabelo; cavanhaque 1 abaixo
                Lw = np.array([.3, .59, .11])
                if barba == 'barba-cheia' and cor != 'platinado':   # a barba nunca fica mais clara que a pele (não vira faixa)
                    lp = out[Y, X, :3].astype(float) @ Lw
                    if pele_escura:
                        if out[Y, X, 3] and lp < rb[0] @ Lw:   # contorno do rosto mais escuro que a barba: fica (o queixo não some)
                            m[Y, X] = True; continue
                        while k > 0 and rb[k] @ Lw > lp: k -= 1
                    elif k == 4 and rb[4] @ Lw > lp: k = 3
                out[Y, X, :3] = np.clip(rb[k], 0, 255).astype(np.uint8); out[Y, X, 3] = 255
            m[Y, X] = True
    if barba == 'barba-cheia' and r == 0:   # boca dentro da barba: fechada e mais escura (não lê como dentes)
        for x in range(39, 44):
            Y, X = 43 + dy, x + dx
            if out[Y, X, 3] and not m[Y, X] and out[Y, X, :3].astype(float) @ np.array([.3, .59, .11]) > 110:
                out[Y, X, :3] = (out[Y, X, :3] * np.array([0.70, 0.62, 0.64])).astype(np.uint8)
    if barba == 'barba-cheia' and r == 0 and col in (5, 7):   # lábios na fala: destacam da barba
        for x, y in BOCA_M[0]:
            Y, X = y + dy, x + dx
            if out[Y, X, 3] and not m[Y, X]: out[Y, X, :3] = (out[Y, X, :3] * 0.72).astype(np.uint8)
    return out, m

def monta(r, col=4, corte='curto', cor='castanho', rosto='menino', pele='clara', olhos=None, barba=None, extras=(), roupa='uniforme'):
    """as máscaras (rosto, cabelo, crânio) saem do quadro PARADO e andam junto com a cabeça (desloc);
    do quadro pedido vêm só o corpo e o que se anima no rosto (olhos e boca)"""
    idle = JM[r*96:(r+1)*96, 4*80:5*80]
    cel = JM[r*96:(r+1)*96, col*80:(col+1)*80]
    dx, dy = desloc(r, col)
    def rol(a): return np.roll(np.roll(a, dy, 0), dx, 1)
    if corte != 'curto' and col in (0, 1, 2, 3):   # no passo, a cabeça inteira é a do quadro parado (anda junto)
        cel = cel.copy(); cel[:46] = rol(idle)[:46]
    if roupa not in (None, 'uniforme'):
        from roupas import veste
        cel_v, roupa_np, roupa_sp = veste(cel, r, col, roupa, info=True)   # vestida; a montagem segue com o corpo aprovado
        cel0 = cel
    else:
        roupa_np = roupa_sp = None
    ram = np.array(RAMPAS[cor])
    anim = rol(zona_anim(r))                     # olhos e boca: o que muda na fala e no piscar
    if corte == 'curto':
        rm_i, cab_i = partes(idle, r, testa=False)
        if rm_i.any():   # queixo e sombra do pescoço não são cabelo (só importava na pele escura)
            ys = np.where(rm_i.any(1))[0]; yb = ys[-1] - 2
            xs = np.where(rm_i[yb])[0]
            cab_i = cab_i.copy(); cab_i[yb:, xs[0] - 1:xs[-1] + 2] = False
        rmask = rol(rm_i | zona_anim(r)) & (cel[..., 3] > 0)
        cab = rol(cab_i)
        if col != 4:   # fios do próprio quadro que saem do formato do parado (sem o rosto, o queixo e o pescoço)
            extra = partes(cel, r, testa=False)[1] & ~rol(rm_i) & ~dilata(rol(rm_i), 1)
            if rm_i.any(): extra[yb + dy:] = False
            cab = cab | extra
        cab = cab & ~anim
        o_ = cel.astype(int)
        cru = (o_[..., 3] > 0) & (o_[..., 0] > o_[..., 1] + 25) & (o_[..., 0] < 200) & (o_[..., 2] < o_[..., 1] + 10) & (o_[..., 0] > 60)
        cru &= dilata(cab, 1) & ~rmask & ~dilata(anim, 1); cru[46:] = False
        cab = cab | cru
        cam = tons_curto(cel, cab, r); out = cel.copy()
    else:
        bald_i, rm_i, cab0_i, cr_i = careca(idle, r)
        if r in (1, 2):   # de lado: o queixo e a mandíbula são os do boneco aprovado (a careca cortava reto e fazia bico)
            bald_i = bald_i.copy(); rm_i = rm_i.copy()
            o = idle.astype(int); Rr = o[..., 0]
            pele_o = (o[..., 3] > 0) & (Rr > 190)
            esc_o = (o[..., 3] > 0) & (o[..., :3].sum(2) < 250)
            Yg, Xg = np.mgrid[0:96, 0:80]
            if r == 1: reg = ((Yg >= 38) & (Yg <= 44) & (Xg <= 37)) | ((Yg >= 34) & (Yg <= 44) & (Xg <= 31))
            else:      reg = ((Yg >= 37) & (Yg <= 44) & (Xg >= 43)) | ((Yg >= 33) & (Yg <= 44) & (Xg >= 50))
            q = reg & (o[..., 3] > 0) & ~cab0_i      # tudo o que não é cabelo (pele, meios-tons, contorno)
            bald_i[q] = idle[q]; rm_i |= reg & pele_o
            sobra = reg & ~(pele_o | esc_o) & (bald_i[..., 3] > 0) & ~cab0_i
            bald_i[sobra] = 0
        bald, rmask, cab0, cr = rol(bald_i), rol(rm_i | zona_anim(r)), rol(cab0_i), rol(cr_i)
        out = cel.copy(); head = cab0 | cr
        out[head] = bald[head]
        q = anim & rmask; out[q] = cel[q]        # olhos e boca do próprio quadro (fala, piscar)
        cam = np.full((96, 80), -1) if corte in ('careca', 'raspado') else np.load(AQUI / 'cortes' / corte / 'camada.npy')[r]
        cam = rol(ajusta(cam, corte, r, col))
        caixas = list(OLHOS_M[r])
        if rosto == 'menina' and r in TRANSP:   # o cílio grosso dela começa 1 px acima
            for (bx0, bx1, by0, by1), (tx, ty) in TRANSP[r]:
                caixas.append((bx0 + tx + 1, bx1 + tx - 1, 33 + ty, 38 + ty))
        for x0, x1, y0, y1 in caixas:      # o cabelo não cobre os olhos
            cam[y0 + dy:y1 + 1 + dy, x0 + dx:x1 + 1 + dx] = -1
        cam[anim] = -1                     # nem a boca
        cam = tira_ilhas(cam)              # abrir olhos e boca pode deixar fio solto
        orelha = mascara_orelha(r, dx, dy)
        if corte not in ORELHA_LIVRE: rmask = rmask & ~orelha     # nos outros cortes o cabelo cobre a orelha
        if corte not in ('careca', 'raspado'): cam = tapa_furos(cobre_cranio(cam, cr & ~rmask & ~(rol(zona_lateral(r)) if corte == 'lateral' and r != 0 else np.zeros((96, 80), bool)) & ~rol(caixa_aberta(corte, r))), rmask)
        if corte not in ORELHA_LIVRE and corte not in ('careca', 'raspado'):   # orelha escondida: sem buraco no cabelo
            perto = orelha & (cam < 0)
            for _ in range(2):
                viz = np.maximum.reduce([np.roll(cam, s, a) for s in (1, -1) for a in (0, 1)])
                novo = perto & (cam < 0) & (viz >= 0); cam[novo] = 2
        if corte in ORELHA_LIVRE and r in ORELHA_POS:   # cabelo curto do lado: a orelha aparece (inteira, sem os cantos vazios)
            x0, y0 = ORELHA_POS[r]
            cam[orelha] = -1
            # o contorno do buraco da orelha gerada vira sombra (senão faz um anel escuro em volta da orelha)
            perto = np.zeros(cam.shape, bool); perto[y0 - 3 + dy:y0 + 8 + dy, x0 - 3 + dx:x0 + 6 + dx] = True
            cam[perto & (cam == 0)] = 1
    if corte != 'curto': cam = tira_ilhas(cam, 6)   # fio solto que o crânio redesenhou
    if corte != 'curto' and rosto == 'menina' and r == 0:   # contorno da mandíbula dela não é cabelo
        cam[41 + dy, 49 + dx] = -1
        if corte == 'coque': cam[41 + dy:45 + dy, 50 + dx] = -1
    m = cam >= 0
    if corte != 'curto' and r in (1, 2):   # de lado, o cabelo comprido fica atrás do corpo e do braço
        atras = (np.arange(96)[:, None] >= 50) & (out[..., 3] > 0)
        if corte == 'tranca' and r == 1: atras[:, :44 + dx] = False   # a trança do ombro de perto fica na frente
        m &= ~atras
    # logo dentro do contorno de fora, no máximo o tom base (as pontas claras não se perdem no contorno)
    fora = np.ones((96, 80), bool); fora[m] = False; fora[out[..., 3] > 0] = False
    sil = m & (cam == 0) & (np.roll(fora, 1, 0) | np.roll(fora, -1, 0) | np.roll(fora, 1, 1) | np.roll(fora, -1, 1))
    anel = m & ~sil & (np.roll(sil, 1, 0) | np.roll(sil, -1, 0) | np.roll(sil, 1, 1) | np.roll(sil, -1, 1))
    cam = cam.copy(); cam[anel & (cam > 3)] = 3
    out[m, :3] = ram[cam[m]]; out[m, 3] = 255
    rmask = rmask & ~m
    if corte != 'curto': out = sombra_testa(out, rmask, m, r)
    cab_m = m if corte != 'curto' else (m | cab)
    if col not in (6, 7):   # piscar já vem do quadro
        antes = out.copy()
        out = aplica(out, r, rmask, rosto, dx, dy)
        cab_m = cab_m & ~(out != antes).any(2)   # o que o rosto redesenhou não é cabelo (a pele tinge)
    if rosto == 'menina' and col in (6, 7) and r in (0, 1, 2):   # piscar: bochecha e contorno são os dela
        ab = monta(r, 4 if col == 6 else 5, corte, cor, rosto, 'clara', None, None, ())
        y0 = 41 + dy if r == 0 else 39 + dy
        q = np.zeros((96, 80), bool); q[y0:46 + dy] = True; q &= rmask
        if r == 0: q[39 + dy:41 + dy, 49 + dx:52 + dx] = True; q[37 + dy:41 + dy, 50 + dx:52 + dx] = True   # contorno do rosto dela, fora do olho
        qd = q & (out != ab).any(2); out[q] = ab[q]; cab_m = cab_m & ~qd   # só o rosto que a cópia mudou tinge como pele
    viva0 = _pele_viva(out)   # pele medida antes de tingir (o contorno de uma pele nunca passa por pele)
    if roupa_np is not None:   # a roupa entra por baixo do que a montagem pôs por cima (cabelo, pescoço)
        q = (roupa_np | roupa_sp) & (out == cel0).all(2)
        out[q] = cel_v[q]; roupa_np = roupa_np & q; roupa_sp = roupa_sp & q
        a_ = out[..., 3] > 0   # contorno no alfa final: tom claro de roupa encostado no vazio vira contorno
        vz = ~np.roll(a_, 1, 0) | ~np.roll(a_, -1, 0) | ~np.roll(a_, 1, 1) | ~np.roll(a_, -1, 1)
        cl = (out[..., :3].astype(float) @ np.array([.3, .59, .11])) > 45
        out[roupa_np & a_ & vz & cl, :3] = (34, 12, 14)
    out, pele_m = colore(out, r, col, rosto, cab_m, pele, olhos, nao_pele=roupa_np, sim_pele=roupa_sp)
    out, bm = poe_barba(out, r, col, barba, cor, rmask & ~mascara_orelha(r, dx, dy), cab_m, rosto, pele)   # depois da pele: a barba fica sobre o tom certo
    if corte in ('careca', 'raspado'):
        out = cranio_luz(out, r, rol(cr_i), rol(rm_i), viva0)
        out = sobrancelha(out, r, col, cor, rosto)
        if corte == 'raspado': out = zero_tres(out, r, rol(cr_i), rol(rm_i), ram, dx, dy, viva=viva0)
    if corte == 'espetado' and r == 0: out = sobrancelha(out, r, col, cor, rosto)   # a testa aparece
    if corte == 'lateral' and r != 0:
        so = rol(zona_lateral(r)) & ~m
        if r in (1, 2):   # de lado, o raspado fica entre a têmpora e o alto da orelha (não desce na bochecha)
            Xs = np.arange(80)[None, :] * np.ones((96, 1), int)
            so[36 + dy:] = False
            so &= (Xs >= 36 + dx) if r == 1 else (Xs <= 43 + dx)
        out = zero_tres(out, r, rol(cr_i), rol(rm_i), ram, dx, dy, so=so, viva=viva0)
    if corte == 'chiquinhas':   # elástico na cor do laço
        if r == 0:
            pts = [(xx, yy) for x0, x1 in ((24, 28), (53, 58)) for xx in range(x0, x1 + 1) for yy in (35, 36)]
        elif r == 3:
            pts = [(29, 36), (30, 36), (29, 37), (53, 36), (54, 36), (54, 37)]
        else:   # de lado: o elástico da mecha do nosso lado, na altura da orelha
            xs_ = range(45, 51) if r == 1 else range(30, 36)
            pts = [(xx, yy) for xx in xs_ for yy in (40, 41)]
        topo = min(p[1] for p in pts)
        for xx, yy in pts:
            X, Y = xx + dx, yy + dy
            if m[Y, X] and cam[Y, X] > 0: out[Y, X, :3] = (178, 34, 48) if yy == topo else (120, 20, 34)
    return detalhes(out, r, col, extras, pele_m & rmask & ~(bm if barba != 'barba-rala' else np.zeros_like(bm)), rosto, pele)

def zona_anim(r):
    """caixas dos olhos e pixels da boca no quadro parado (o que a fala e o piscar redesenham)"""
    from rosto import BOCA
    z = np.zeros((96, 80), bool)
    for x0, x1, y0, y1 in OLHOS_M[r]: z[y0:y1 + 1, x0:x1 + 1] = True
    for x, y, _ in BOCA['m'].get(r, []): z[y, x] = True
    return z

def _pele_viva(o):
    return (o[..., 3] > 0) & (o[..., 0].astype(int) > 70) & (o[..., 0].astype(int) - o[..., 2].astype(int) > 10)

def cranio_luz(out, r, cr, rm, viva=None):
    """cabeça raspada: luz de cima à esquerda e sombra de 1 px na borda da direita (o crânio ganha volume)"""
    out = out.copy(); o = out.astype(float)
    Y, X = np.mgrid[0:96, 0:80]
    lim = {0: 34, 1: 33, 2: 32, 3: 44}[r]
    viva_dada = viva is not None
    if viva is None: viva = _pele_viva(out)
    pele = cr & ~rm & viva & (Y <= lim)
    if not pele.any(): return out
    ys, xs = np.where(pele); y0 = ys.min(); xl, xr = xs.min(), xs.max()
    vazio = out[..., 3] == 0
    escuro = (vazio | ~viva) if viva_dada else ((o[..., :3].sum(2) < 200) | vazio)   # medido antes de tingir
    borda_d = pele & (np.roll(escuro, -1, 1) | np.roll(np.roll(escuro, -1, 1), -1, 1)) & (X > (xl + xr) / 2)
    out[borda_d, :3] = (o[borda_d, :3] * [0.88, 0.84, 0.86]).astype(np.uint8)
    hx = xl + (xr - xl) * (0.30 if r != 2 else 0.55)
    luz = pele & (Y >= y0 + 1) & (Y <= y0 + 2) & (np.abs(X - hx) <= 1.5)
    out[luz, :3] = np.minimum(255, o[luz, :3] * 0.55 + 255 * 0.45).astype(np.uint8)
    return out

SOBRANCELHA = {0: [(34, 34), (35, 33), (36, 33), (37, 33), (44, 33), (45, 33), (46, 33), (47, 34)],
               1: [(30, 33), (31, 33), (32, 33), (33, 33)], 2: [(47, 32), (48, 32), (49, 32), (50, 32)]}

def sobrancelha(out, r, col, cor, rosto):
    """sem franja a testa aparece: sobrancelha de 1 px na cor do cabelo (escura)"""
    if r not in SOBRANCELHA: return out
    out = out.copy(); dx, dy = desloc(r, col); ram = np.array(RAMPAS[cor], float)
    for x, y in SOBRANCELHA[r]:
        X, Y = x + dx, y + dy
        if out[Y, X, 3]: out[Y, X, :3] = (ram[1] * 0.8 + out[Y, X, :3] * 0.2).astype(np.uint8)
    return out

def zero_tres(out, r, cr, rm, ram, dx, dy, so=None, viva=None):
    """raspado (máquina zero/um): o couro aparece entre os fios. Sem contorno na linha do cabelo,
    testa reta, entradas, costeleta; 1 px salpicado na borda."""
    Y, X = np.mgrid[0:96, 0:80]; Y = Y - dy; X = X - dx
    if r == 0:   z = (Y <= 24) | ((Y <= 25) & ((X <= 32) | (X >= 48))) | ((Y <= 30) & ((X <= 31) | (X >= 49)))   # testa reta, cantos arredondados
    elif r == 1: z = (Y <= 25) | ((X >= 38) & (Y <= 37)) | ((X >= 44) & (Y <= 41))
    elif r == 2: z = (Y <= 24) | ((X <= 40) & (Y <= 36)) | ((X <= 34) & (Y <= 40))
    else:        z = Y <= 41
    if viva is None: viva = _pele_viva(out)
    z = z & cr & ~rm & viva
    if so is not None: z &= so
    orelha = mascara_orelha(r, dx, dy); z &= ~orelha
    if not z.any(): return out
    out = out.copy(); o = out.astype(float)
    viz_fora = ~(np.roll(z, 1, 0) & np.roll(z, -1, 0) & np.roll(z, 1, 1) & np.roll(z, -1, 1))
    borda = z & viz_fora & np.roll(viva, 1, 0)  # beira da linha do cabelo (pele em volta)
    h1, h2 = ram[1], ram[2]
    xx, yy = X + dx, Y + dy
    hs = ((xx - dx) * 73856093 ^ (yy - dy) * 19349663) % 97   # o salpicado anda com a cabeça
    ys_ = np.where(z.any(1))[0]; topo = ys_.min() if ys_.size else 0
    sal = hs < np.where(yy < topo + 5, 16, 34)   # no alto menos pontos (luz), nos lados e na nuca mais denso
    if r == 3 and so is None:   # costas: menos salpicado; nuca com linha reta (fio, fio, pele)
        ys_z = np.where(z.any(1))[0]; meio_y = (ys_z.min() + ys_z.max()) / 2 if ys_z.size else 0
        sal = (Y < meio_y) & (hs < 6)   # quase liso: poucos fios soltos no alto (pontilhado regular lia como bola de golfe)
        borda = borda | (z & ~np.roll(z, -1, 0))
    kh = np.full((96, 80), 0.68)
    if so is not None:   # degradê: escuro logo abaixo do volume de cima, mais pele embaixo
        ys = np.where(z.any(1))[0]; t = np.clip((np.arange(96) - ys.min()) / max(1, ys.max() - ys.min()), 0, 1)
        kh = np.where(t < 0.45, 0.86, 0.56)[:, None] * np.ones((1, 80))   # 2 faixas limpas (sem salpicado sujo)
        sal = sal & (r == 3) & False
    if so is not None: h2, h1 = ram[1], ram[0]
    cor = o[..., :3] * (1 - kh[..., None]) + h2 * kh[..., None]
    if r == 3 and so is None:   # coroa 1 tom mais clara no alto, nuca mais escura
        ys = np.where(z.any(1))[0]; t = np.clip((np.arange(96) - ys.min()) / max(1, ys.max() - ys.min()), 0, 1)
        hv = ram[3][None] * (1 - t[:, None]) + ram[1][None] * t[:, None]
        cor = o[..., :3] * (1 - kh[..., None]) + hv[:, None, :] * kh[..., None]
    cor0 = cor.copy()
    cor[sal] = o[sal, :3] * (1 - np.minimum(1, kh[sal] + 0.1))[:, None] + h1[None] * np.minimum(1, kh[sal] + 0.1)[:, None]
    if so is not None: borda = borda & (yy > (np.where(z.any(1))[0].max() - 2))
    bz = borda & (((X + Y) % 3 == 0) if r in (0, 3) else ((X + Y) % 2 == 0))
    cor[bz] = o[bz, :3] * 0.70 + h2 * 0.30
    meio = z & ~(borda & (((X + Y) % 3 == 1) if r in (0, 3) else ((X + Y) % 2 == 1)))
    if r == 3 and so is None and z.any():   # reflexo de luz no alto à esquerda (como na careca)
        ys_z, xs_z = np.where(z); y0_, xl, xr = ys_z.min(), xs_z.min(), xs_z.max()
        hx = xl + (xr - xl) * 0.32
        luz = z & (yy >= y0_ + 2) & (yy <= y0_ + 3) & (np.abs(xx - hx) <= 2) & ~((yy == y0_ + 3) & (np.abs(xx - hx) > 1))
        cor[luz] = cor0[luz] * 0.6 + ram[5] * 0.4   # sempre mais claro que a coroa em volta (tom de luz do cabelo)
    out[meio, :3] = np.clip(cor[meio], 0, 255).astype(np.uint8)
    return out

# tons de pele: escala feita à mão (luz, base, sombra, sombra funda, contorno), escolhida pela claridade
# do pixel na pele aprovada. 'clara' é a própria arte aprovada.
PELE_BASE = np.array([253, 224, 210])
PELES = {'clara': (253, 224, 210), 'pessego': (236, 186, 152), 'dourada': (220, 168, 120),
         'morena': (190, 136, 98), 'jambo': (156, 102, 70), 'retinta': (106, 66, 50)}
ESCALAS = {   # luz, base, sombra, sombra funda, contorno
    'pessego': [(250, 210, 182), (236, 186, 152), (204, 136, 106), (148, 88, 66), (74, 38, 30)],
    'dourada': [(238, 196, 152), (220, 168, 120), (182, 126, 88), (126, 84, 58), (66, 38, 26)],
    'morena':  [(210, 158, 118), (190, 136, 98), (152, 100, 70), (106, 66, 44), (58, 30, 22)],
    'jambo':   [(176, 122, 88), (156, 102, 70), (122, 74, 50), (87, 50, 34), (54, 28, 18)],
    'retinta': [(138, 96, 80), (106, 66, 50), (76, 44, 34), (51, 32, 26), (32, 18, 14)],
}
ANCORAS = np.array([245.0, 231.0, 175.0, 128.0])   # claridade, na pele aprovada, de luz/base/sombra/funda
BLUSH = np.array([192, 64, 90], float)
# cor dos olhos: do escuro ao claro da íris (o brilho branco do olho fica)
OLHOS = {'castanho': ((66, 28, 14), (176, 96, 44)), 'vermelho': ((84, 4, 10), (232, 52, 54)),
         'azul': ((14, 28, 88), (96, 156, 232)), 'verde': ((12, 58, 34), (96, 192, 112)),
         'ambar': ((112, 60, 6), (255, 200, 72)), 'cinza': ((30, 36, 48), (118, 130, 156)),
         'violeta': ((56, 20, 92), (196, 140, 248))}

def eh_pele_px(o):
    o = o.astype(int); R, G, B = o[..., 0], o[..., 1], o[..., 2]
    return (o[..., 3] > 0) & (R > 120) & (G >= 0.45 * R) & (G <= 0.95 * R) & (B >= 0.33 * R) & (B <= 0.93 * R) & (G >= B)

def tinge(px, tom):
    """pele aprovada -> escala do tom, pela claridade (interpolando entre luz, base, sombra e sombra funda)"""
    esc = np.array(ESCALAS[tom][:4], float)
    L = px[..., :3].astype(float) @ [.3, .59, .11]
    t = np.clip(np.interp(-L, -ANCORAS, np.arange(4.0)), 0, 3)
    i = np.minimum(t.astype(int), 2); f = (t - i)[..., None]
    return np.clip(esc[i] * (1 - f) + esc[i + 1] * f, 0, 255).astype(np.uint8)

def caixas_olho(r, col, rosto):
    from rostos import OLHO_F
    dx, dy = desloc(r, col); cx = []
    if rosto == 'menina' and r in TRANSP:
        for (bx0, bx1, by0, by1), (_, (tx, ty)) in zip(OLHO_F[r], TRANSP[r]):
            cx.append((bx0 + tx, bx1 + tx, by0 + ty, by1 + ty))
    else:
        cx = [(x0 - 1, x1 + 1, y0 - 1, y1 + 1) for x0, x1, y0, y1 in OLHOS_M[r]]
    z = np.zeros((96, 80), bool)
    for x0, x1, y0, y1 in cx: z[max(0, y0 + dy):y1 + 1 + dy, max(0, x0 + dx):x1 + 1 + dx] = True
    return z

def colore(out, r, col, rosto, cab, pele='clara', olhos=None, nao_pele=None, sim_pele=None):
    """pele e íris. Tudo é medido ANTES de tingir: a íris (só com olho aberto), o branco do olho e a pele.
    Devolve também a máscara da pele (para os detalhes)."""
    out = out.copy(); o = out.astype(int); R, G, B = o[..., 0], o[..., 1], o[..., 2]
    z = caixas_olho(r, col, rosto) & ~cab
    caixa = caixa_exata(r, col, rosto) & ~cab
    branco = caixa & (B > 0.86 * R) & (R > 190) if col not in (6, 7) else np.zeros(z.shape, bool)
    iris = caixa & (R >= 88) & (R <= 0xdd) & (np.maximum(G, B) < 0.6 * R)
    if rosto == 'menino':   # beira da íris dele (castanha): não a pele com sombra, nem o rosado
        iris |= caixa & (R >= 64) & (R < 240) & (R - B > 40) & ~branco & (G < 0.72 * R) & ~((np.abs(B - G) <= 14) & (R - G > 40))
    viz_i = np.roll(iris, 1, 0) | np.roll(iris, -1, 0) | np.roll(iris, 1, 1) | np.roll(iris, -1, 1)
    iris |= caixa & viz_i & (G < 0.72 * R) & (R >= 64) & ~branco & ~((np.abs(B - G) <= 14) & (R - G > 40) & (rosto == 'menino')) & ~((rosto == 'menina') & (0.3 * R + 0.59 * G + 0.11 * B >= 120))
    if col in (6, 7): iris = np.zeros(z.shape, bool)
    Yg0 = np.arange(96)[:, None] * np.ones((1, 80), int)
    blush = (o[..., 3] > 0) & (R > 180) & (R - G >= 50) & (B - G >= -8) & (G > 80)   # rosado de verdade, não a sombra da pele
    blush &= ~iris & ~branco
    if r == 0: blush &= Yg0 < 44 + desloc(r, col)[1]          # rosado só nas bochechas (não no pescoço)
    neutro = (o[..., 3] > 0) & (R > 180) & (R - B < 20)                                   # branco da camisa e dos punhos
    Yg = np.arange(96)[:, None] * np.ones((1, 80), int)
    neutro |= (Yg >= 46 + desloc(r, col)[1]) & (Yg <= 58)                                 # gola e camisa: roupa, nunca pele
    neutro |= (o[..., 3] > 0) & (R > 150) & (R - B < 30) & (np.abs(G - B) <= 6) & (R - G < 30) & (Yg >= 50)   # cinza do punho
    escuro_olho = z & (R < 150) & (G < 110)                     # cílio, risco do olho fechado
    s = (eh_pele_px(out) | blush | ((o[..., 3] > 0) & (R > 200) & (G > 170) & (B > 170) & ~branco)) \
        & ~cab & ~iris & ~branco & ~escuro_olho & ~neutro
    if sim_pele is not None:
        s |= sim_pele & (o[..., 3] > 0); neutro &= ~sim_pele
    if nao_pele is not None: s &= ~nao_pele
    lum = o[..., :3] @ np.array([.3, .59, .11])
    s |= caixa & ~iris & ~branco & ~escuro_olho & (lum > 100) & (o[..., 3] > 0) & ~cab   # beira do olho (pele) também escurece
    if pele != 'clara':   # beira da pele (meio-tom malva das mãos, rosa claro da bochecha) também é pele
        vz = np.roll(s, 1, 0) | np.roll(s, -1, 0) | np.roll(s, 1, 1) | np.roll(s, -1, 1)
        beira = vz & ~s & (o[..., 3] > 0) & ~cab & ~neutro & ~caixa & ~iris & ~branco & (lum > 85) \
            & ((R - G >= 25) | (Yg < 46 + desloc(r, col)[1])) & ~((R > 140) & (G < 0.3 * R))   # o laço vermelho não é pele
        s |= beira
        mao = (Yg >= 59 + desloc(r, col)[1]) & vz & ~s & (o[..., 3] > 0) & ~cab
        s |= mao & (R >= 235) & (R - B >= 14)                                  # brilho da mão (não o branco do punho)
        s |= mao & (lum > 70) & (R - G >= 40) & ~neutro                        # meio-tom vinho da mão
        if nao_pele is not None: s &= ~nao_pele                                # roupa nunca é pele
        out[s, :3] = tinge(out[s], pele)
        bl = blush & s
        if bl.any():
            out[bl, :3] = (out[bl, :3] * 0.65 + BLUSH * 0.35).astype(np.uint8)
        # contorno da pele (o do sprite aprovado, (58,30,30)) vira o contorno do tom
        viz = np.roll(s, 1, 0) | np.roll(s, -1, 0) | np.roll(s, 1, 1) | np.roll(s, -1, 1)
        cont = (o[..., 3] > 0) & (R < 110) & (R > G + 12) & (R > B + 18) & (G < 60) & viz & ~cab & ~caixa & ~neutro
        if nao_pele is not None: cont &= ~(nao_pele & ~((o[..., :3] == (34, 12, 14)).all(2)))
        out[cont, :3] = ESCALAS[pele][4]
    if olhos:
        v = np.clip((R - 88) / (0xdd - 88), 0, 1)[..., None]
        esc, cla = (np.array(t, float) for t in OLHOS[olhos])
        out[iris, :3] = (esc + (cla - esc) * v)[iris].astype(np.uint8)
        # 1 px de brilho no alto da íris, do lado da luz (esquerda), em cada olho
        for x0, x1, y0, y1 in caixas_lista(r, col, rosto):
            q = iris[y0:y1 + 1, x0:x1 + 1]
            if q.sum() >= 3:
                cheio = q & np.roll(q, -1, 0) & np.roll(q, -1, 1)   # o brilho cai dentro da íris
                if not cheio.any() and q.sum() >= 4: cheio = q & np.roll(q, -1, 0)   # íris estreita: brilho no alto
                if not cheio.any(): continue   # íris de 1 px de largura: sem brilho
                ys, xs = np.where(cheio); k = np.lexsort((xs, ys))[0]
                out[y0 + ys[k], x0 + xs[k], :3] = (246, 244, 240)
    return out, s

def caixas_lista(r, col, rosto):
    from rostos import OLHO_F
    dx, dy = desloc(r, col)
    if rosto == 'menina' and r in TRANSP:
        cx = [(bx0 + tx, bx1 + tx, by0 + ty, by1 + ty) for (bx0, bx1, by0, by1), (_, (tx, ty)) in zip(OLHO_F[r], TRANSP[r])]
    else: cx = list(OLHOS_M[r])
    return [(x0 + dx, x1 + dx, y0 + dy, y1 + dy) for x0, x1, y0, y1 in cx]

def caixa_exata(r, col, rosto):
    z = np.zeros((96, 80), bool)
    for x0, x1, y0, y1 in caixas_lista(r, col, rosto): z[max(0, y0):y1 + 1, max(0, x0):x1 + 1] = True
    return z

# detalhes do rosto (pontos x, y no quadro parado; seguem o andar). Vista 2 = espelho da 1 (x' = 80 - x, 1 px acima).
DET1 = {'sardas': [(32, 39), (34, 40), (33, 41)], 'pinta': [(36, 41)], 'olheiras': [(34, 39)]}
DETALHES = {
    'sardas': {0: [(36, 42), (38, 42), (39, 41), (42, 41), (44, 42), (46, 42)]},
    'pinta': {0: [(45, 42)]},
    'olheiras': {0: [(36, 41), (37, 41), (38, 41), (44, 41), (45, 41), (46, 41)]},
}
for _d, _p in DET1.items():
    DETALHES[_d][1] = _p; DETALHES[_d][2] = [(80 - x, y - 1) for x, y in _p]
TINTA = {'sardas': (0.70, 0.52, 0.42), 'pinta': (0.40, 0.26, 0.24), 'olheiras': (0.80, 0.70, 0.86)}

COR_DET = {'sardas': np.array([150, 84, 50]), 'olheiras': np.array([78, 72, 130])}

def detalhes(out, r, col, quais, pele_m, rosto='menino', pele='clara'):
    """só em pele (máscara medida antes de tingir, então vale na pele escura também)"""
    if not quais or r == 3: return out
    out = out.copy(); dx, dy = desloc(r, col)
    for d in quais:
        for x, y in DETALHES[d].get(r, []):
            if r == 2 and rosto == 'menina':   # o olho dela nessa vista fica 2 px para dentro
                x, y = x + 2, y + 1
                if (x, y) == (50, 39): x, y = 47, 41      # fora da boca dela
            X, Y = x + dx, y + dy
            if not pele_m[Y, X]: continue
            p = out[Y, X, :3].astype(float)
            escura = pele in ('morena', 'jambo', 'retinta')
            if d == 'pinta':   # contraste mínimo: quase preta na pele escura
                out[Y, X, :3] = (58, 30, 30) if pele in ('clara', 'pessego') else ((40, 20, 16) if pele in ('dourada', 'morena') else (16, 8, 6))
                if pele in ('jambo', 'retinta') and r == 0:   # 2 px na pele escura (diagonal, ou ao lado)
                    for ox, oy in ((1, 1), (1, 0)):
                        if pele_m[Y + oy, X + ox]: out[Y + oy, X + ox, :3] = (34, 18, 14); break
            elif escura:      # na pele escura, cor opaca mais escura que a sombra
                alvo = {'sardas': np.array([0.56, 0.38, 0.30]), 'olheiras': np.array([0.60, 0.46, 0.82])}[d]
                out[Y, X, :3] = (p * alvo).astype(np.uint8)
            else:   # sardas marrons e olheiras arroxeadas: misturadas, sempre mais escuras que a pele
                k = 0.50 if d == 'sardas' else 0.55
                if d == 'olheiras':   # roxo frio (não puxa o vermelho do blush)
                    out[Y, X, :3] = np.minimum(p * 0.92, p * np.array([0.84, 0.79, 0.86])).astype(np.uint8)   # pele −15% com leve lilás
                else:
                    out[Y, X, :3] = np.minimum(p * 0.78, p * (1 - k) + COR_DET[d] * k).astype(np.uint8)
    return out

def fundo(c, cor=(46, 40, 58)):
    bg = np.zeros(c.shape, np.uint8); bg[...] = (*cor, 255); m = c[..., 3] > 0; bg[m] = c[m]; return bg
