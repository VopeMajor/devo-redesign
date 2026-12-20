"""Roupas do jogador esguio: o corpo aprovado (uniforme) é separado em partes (tronco, braços, mãos, punhos,
calça, sapatos, gola, gravata) e vestido de novo (casual, social). Só mexe do pescoço para baixo."""
from collections import deque
import numpy as np

def lum(b):
    return (b[..., 0] * 3 + b[..., 1] * 6 + b[..., 2]) / 10

def _flood(ok, seeds):
    m = np.zeros(ok.shape, bool); q = deque()
    for y, x in seeds:
        if ok[y, x] and not m[y, x]: m[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < ok.shape[0] and 0 <= xx < ok.shape[1] and ok[yy, xx] and not m[yy, xx]:
                m[yy, xx] = True; q.append((yy, xx))
    return m

OMBRO = {0: 54, 1: 52, 2: 52, 3: 52}   # acima daqui o braço se funde ao ombro

def partes(cel, r):
    b = cel.astype(int); a = b[..., 3] > 0; L = lum(b)
    Y, X = np.mgrid[0:96, 0:80]
    R, G, B = b[..., 0], b[..., 1], b[..., 2]
    pele = a & (R > 180) & (R - B > 15) & (B > 120) & (L > 150) & (Y >= 46)
    branco = a & (L > 180) & (np.abs(R - B) < 30) & (Y >= 44)
    verm = a & (R > 140) & (G < 90) & (Y >= 44)
    ouro = a & (R > 150) & (G > 110) & (B < 90) & (Y >= 46)
    contorno = a & (L < 25)
    tecido = a & ~pele & ~branco & ~verm & ~ouro & ~contorno & (Y >= 46)
    # bainha do paletó: última fileira do tecido do paletó (paletó = escuro <58; calça = mais clara)
    jaq = tecido & (L < 58)
    # a calça começa na primeira fileira, de baixo do quadril, em que o tecido claro ocupa a maior parte
    y_calca = 70
    for y in range(60, 80):   # a barra do paletó é a linha de contorno que atravessa o corpo
        if a[y].sum() > 8 and (contorno[y] & a[y]).sum() >= 0.6 * a[y].sum():
            y_calca = y + 1; break
    paleto = (jaq | (tecido & (Y < y_calca))) & (Y < y_calca)
    # mãos e punhos: pele/branco abaixo do ombro e acima da calça
    maos = pele & (Y >= 54) & (Y < y_calca + 4)
    punho = branco & (Y >= 54)
    # braço: inunda o paletó a partir de cima do punho/mão, sem passar do ombro nem atravessar contorno
    sem = []
    for y, x in zip(*np.where(punho | maos)):
        for k in range(1, 4):
            if y - k >= 0 and paleto[y - k, x]: sem.append((y - k, x)); break
    braco = _flood(paleto & (Y >= OMBRO[r]), sem)
    if braco.sum() > 0.45 * paleto.sum(): braco[:] = False   # vazou para o tronco: desiste (vista sem braço à mostra)
    tronco = paleto & ~braco
    calca = tecido & ~paleto & (Y >= y_calca) & (Y < 88)
    sapato = a & (Y >= 84) & ~calca & ~contorno
    return dict(pele=pele, branco=branco, verm=verm, ouro=ouro, contorno=contorno, tronco=tronco, braco=braco,
                maos=maos, punho=punho, calca=calca, sapato=sapato, y_calca=y_calca)

# ---------------------------------------------------------------- vestir
def suave(L, m):
    """claridade média 3×3 só dentro da máscara (tira o ruído do tecido original)"""
    s = np.zeros_like(L, float); n = np.zeros_like(L, float)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            mm = np.roll(np.roll(m, dy, 0), dx, 1)
            s += np.roll(np.roll(L * m, dy, 0), dx, 1); n += mm
    return np.where(n > 0, s / np.maximum(n, 1), L)

def tres(L, m, tons, lo=37, hi=53):
    """3 tons em blocos: sombra / base / luz"""
    Ls = suave(L, m); tons = np.array(tons, float)
    return np.where((Ls < lo)[..., None], tons[0], np.where((Ls > hi)[..., None], tons[2], tons[1]))

CONT = (34, 12, 14)
VERMELHO = (196, 30, 44)
MOLETOM = [(60, 44, 64), (82, 60, 88), (106, 80, 112)]        # preto-ameixa quente
MOLETOM_RIB = (122, 96, 126)
FORRO = (100, 20, 34)
CALCA_GRAF = [(32, 33, 46), (44, 45, 60), (58, 60, 78)]
CORDAO = (156, 132, 156)
COLETE = [(58, 20, 32), (84, 30, 44), (108, 42, 56)]
COLETE_COSTAS = [(62, 22, 34), (80, 28, 42), (98, 36, 52)]
CAMISA = [(90, 80, 80), (120, 110, 106), (143, 133, 128)]
DOURADO = (196, 156, 70); DOURADO_S = (140, 104, 44)

def _alarga_braco(p, r):
    """o braço sobe até o ombro: 3 fileiras acima de onde a inundação parou, nas mesmas colunas de fora"""
    br = p['braco'].copy(); tr = p['tronco']
    ys = np.where(br.any(1))[0]
    if not len(ys): return br
    y0 = ys[0]
    for k in range(1, 4):
        y = y0 - k
        if y < 46: break
        xs = np.where(br[y + 1])[0]
        if not len(xs): break
        cand = np.zeros(80, bool); cand[xs] = True
        br[y] = br[y] | (cand & tr[y])
    return br

def _bracos(braco):
    """separa os braços (componentes) e devolve, para cada um, as fileiras"""
    lab = np.zeros(braco.shape, int); n = 0
    for y, x in zip(*np.where(braco)):
        if lab[y, x]: continue
        n += 1; m = _flood(braco, [(y, x)]); lab[m] = n
    return [lab == i for i in range(1, n + 1) if (lab == i).sum() >= 12]

_ANC = {}
def ancora(r):
    """centro do tronco e borda de trás das fileiras 46..52, medidos no quadro parado (o capuz não pula)"""
    if r not in _ANC:
        from compor import JM
        idle = JM[r * 96:(r + 1) * 96, 320:400]; p = partes(idle, r)
        X = np.mgrid[0:96, 0:80][1]
        tr = p['tronco']; cx = int(np.round(X[tr & (np.mgrid[0:96, 0:80][0] >= 54)].mean()))
        a = idle[..., 3] > 0
        borda = {}
        for y in range(46, 54):
            xs = np.where(a[y] & (np.abs(np.arange(80) - cx) < 13))[0]
            if len(xs): borda[y] = xs[-1] if r == 1 else xs[0]
        _ANC[r] = (cx, borda)
    return _ANC[r]

def veste(cel, r, col, roupa, info=False):
    if roupa in (None, 'uniforme'): return (cel, None, None) if info else cel
    from compor import desloc
    ddx, ddy = desloc(r, col)
    p = partes(cel, r); b = cel.astype(float); out = cel.copy(); L = lum(b)
    Y, X = np.mgrid[0:96, 0:80]
    braco = _alarga_braco(p, r); tronco = p['tronco'] & ~braco
    gola = (p['branco'] | p['verm'] | p['pele']) & (Y >= 46) & (Y <= 54) & ~p['punho'] & ~p['maos'] & ~braco
    hand = p['maos']
    pele_tons = sorted({tuple(int(v) for v in cel[y, x, :3]) for y, x in zip(*np.where(hand))}, key=lambda c: sum(c))
    def pinta(m, cor):
        cor = np.asarray(cor, float)
        out[m, :3] = (cor if cor.ndim == 1 else cor[m]).astype(np.uint8)
    cx0, borda0 = ancora(r); cx = cx0 + ddx
    yh = p['y_calca']
    antebraco = np.zeros((96, 80), bool)
    if roupa == 'casual':
        sobra = (cel[..., 3] > 0) & (Y >= 46) & (Y < yh) & ~p['contorno'] & ~hand & ~p['punho'] & ~gola & ~p['calca']
        tec = tronco | braco | sobra
        pinta(tec, tres(L, tec, MOLETOM))
        if r in (1, 2):   # de lado: a gola vira o rolo do capuz, com 1 px de forro
            pinta(gola, MOLETOM[2])
            gy = np.where(gola.any(1))[0]
        pinta(p['calca'], tres(L, p['calca'], CALCA_GRAF, 50, 66))
        if r == 0:
            # gola do capuz: rolo de 2 px em volta do pescoço, forro vermelho no V, cordões com ponteira vermelha
            pinta(gola, MOLETOM[0])
            gy = np.where(gola.any(1))[0]
            viz = np.zeros_like(gola)
            for d in (1, 2): viz |= np.roll(gola, d, 1) | np.roll(gola, -d, 1)
            rolo = tronco & viz & (Y <= 53)
            pinta(rolo, MOLETOM[2]); pinta(rolo & ~(np.roll(gola, 1, 1) | np.roll(gola, -1, 1)), MOLETOM_RIB)
            if len(gy):   # forro: só as duas pontas da fileira de cima do decote
                xs = np.where(gola[gy[0]])[0]
                if len(xs): out[gy[0], xs[0], :3] = FORRO; out[gy[0], xs[-1], :3] = FORRO
            # capuz dobrado sobre os ombros: arco escuro com luz em cima
            for x in range(cx - 9, cx + 10):
                if 4 <= abs(x - cx) <= 9:
                    yy = 48 if abs(x - cx) >= 6 else 47
                    if tronco[yy, x] and not gola[yy, x]: out[yy, x, :3] = MOLETOM[0]
                    if tronco[yy - 1, x] and not gola[yy - 1, x]: out[yy - 1, x, :3] = MOLETOM_RIB
            for x in (cx - 3, cx + 3):
                for y in range(50, 58):
                    if tec[y, x] or gola[y, x] or p['contorno'][y, x]: out[y, x, :3] = CORDAO
                if tec[58, x]: out[58, x, :3] = VERMELHO
            # bolso canguru com pesponto claro
            yb = yh - 6; xs = np.where(tronco[yb])[0]
            if len(xs) > 8:
                a0, a1 = xs[0] + 3, xs[-1] - 3
                out[yb, a0:a1 + 1, :3] = MOLETOM_RIB
                for k in range(1, 4):   # aberturas do bolso, em diagonal
                    for x in (a0 - k + 1, a1 + k - 1):
                        if tronco[yb + k, x]: out[yb + k, x, :3] = (40, 30, 42)
        if r == 3:   # capuz caído nas costas: forma clara com contorno e a dobra no meio
            larg = [7, 7, 7, 6, 5, 3]
            for k, w in enumerate(larg):
                y = 46 + k + ddy
                for x in range(cx - w, cx + w + 1):
                    if not tec[y, x]: continue
                    if abs(x - cx) == w or k == len(larg) - 1: out[y, x, :3] = CONT
                    elif k == 0: out[y, x, :3] = MOLETOM_RIB
                    elif abs(x - cx) <= 1 and k >= 3: out[y, x, :3] = MOLETOM[0]
                    else: out[y, x, :3] = MOLETOM[2]
            yy = 46 + len(larg) + ddy   # sombra embaixo da dobra
            for x in range(cx - 2, cx + 3):
                if tec[yy, x]: out[yy, x, :3] = MOLETOM[0]
        if r in (1, 2):   # capuz atrás da nuca: massa que sobra 3 px para trás, com contorno e luz em cima
            passo = 1 if r == 1 else -1     # para onde é "trás"
            for k in range(7):
                y = 46 + k
                if y not in borda0: continue
                yy = y + ddy; bx = borda0[y] + ddx
                w = [1, 2, 3, 3, 2, 1, 1][k]
                for q in range(-3, w + 1):
                    x = bx + passo * q
                    if not (0 < x < 79) or not (0 < yy < 95): continue
                    if q <= 0 and not (tec[yy, x] or p['contorno'][yy, x]): continue
                    if q == w or k == 6 or (k == 0 and q > -2): out[yy, x, :3] = CONT
                    elif k == 1: out[yy, x, :3] = MOLETOM_RIB
                    else: out[yy, x, :3] = MOLETOM[2] if q >= 0 else MOLETOM[1]
                    if 1 <= k <= 4 and q == -1: out[yy, x, :3] = MOLETOM[0]   # abertura do capuz junto ao pescoço
                    out[yy, x, 3] = 255
        # sombra do lado de dentro da manga (braço solto do tronco)
        contb = p['contorno'] & (np.roll(braco, 1, 1) | np.roll(braco, -1, 1))
        dentro = braco & (np.roll(tronco, 1, 1) | np.roll(tronco, -1, 1) | np.roll(contb, 1, 1) | np.roll(contb, -1, 1)) & (Y >= 52)
        lado_t = np.zeros_like(dentro)
        for bm in _bracos(braco):
            xsm = X[bm].mean()
            lado_t |= dentro & bm & ((X >= xsm) if xsm < cx else (X <= xsm))
        pinta(lado_t, MOLETOM[0])
        # punhos e bainha em ribana
        pinta(p['punho'], MOLETOM_RIB)
        pinta(p['calca'] & (Y == yh), CALCA_GRAF[0])   # sombra da barra sobre a calça
        cal = p['calca'] & (Y > yh + 1) & (Y <= yh + 15)
        a_ = cel[..., 3] > 0
        for y in range(yh + 2, min(95, yh + 16)):
            xs = np.where(cal[y])[0]
            if len(xs) < 4: continue
            for x in (xs[0], xs[-1]):   # fio de luz do lado de fora de cada perna
                if not a_[y, x - 1] or p['contorno'][y, x - 1] and x == xs[0]: out[y, x, :3] = CALCA_GRAF[2]
                if (not a_[y, x + 1] or p['contorno'][y, x + 1]) and x == xs[-1]: out[y, x, :3] = CALCA_GRAF[2]
            vao = p['contorno'][y] & (np.arange(80) > xs[0]) & (np.arange(80) < xs[-1])
            out[y, vao, :3] = (24, 24, 34)
        bainha = tec & ~np.roll(tec, -1, 0) & (Y >= yh - 3) & ~braco
        pinta(bainha, MOLETOM[0]); pinta(np.roll(bainha, -1, 0) & tec & ~braco, MOLETOM_RIB)
        for bm in _bracos(braco):
            ys = np.where(bm.any(1))[0]
            xs = np.where(bm[ys[-1]])[0]; out[ys[-1], xs, :3] = MOLETOM[0]
            xs = np.where(bm[ys[-2]])[0]; out[ys[-2], xs, :3] = MOLETOM_RIB
    elif roupa == 'social':
        cor_v = COLETE if r != 3 else COLETE_COSTAS
        pinta(tronco, tres(L, tronco, cor_v))
        if r in (1, 2):   # de perfil: 3 botões de 1 px (não o paletó)
            bb = cel.astype(int)
            laranja = (cel[..., 3] > 0) & (bb[..., 0] > 140) & (bb[..., 1] >= 55) & (bb[..., 1] <= 110) & (bb[..., 2] < 75) & (Y >= 46)
            ob = (p['ouro'] | laranja) & ~braco
            pinta(ob, cor_v[1])
            alt = (yh - 16, yh - 11, yh - 6)   # alturas fixas: só sobem junto com o corpo
            bx = [np.where(tronco[y])[0] for y in alt]
            bx = [b for b in bx if len(b)]
            if bx:   # um x só por quadro, sempre dentro do colete
                x = max(b[0] for b in bx) if r == 1 else min(b[-1] for b in bx)
                for y in alt:
                    if tronco[y, x]: out[y, x, :3] = DOURADO
        else:
            ob = p['ouro'] & ~braco
            pinta((ob | np.roll(ob, 1, 1) | np.roll(ob, -1, 1)) & tronco | ob, cor_v[1])
            if r == 0:   # 2 botões 2×2 em lugar fixo (repintados no fim)
                botoes = [(y0, 41 + ddx) for y0 in (yh - 14, yh - 8)]
        if r == 0:   # V do colete um tom mais escuro em volta da camisa; pontas sobre o cós
            viz = np.zeros_like(gola)
            for d in (1,): viz |= np.roll(gola, d, 1) | np.roll(gola, -d, 1)
            pinta(tronco & viz, (40, 12, 22))
            for s in (-1, 1):   # pontas do colete: V invertido limpo, 3 degraus
                for k, (a0, a1) in enumerate(((2, 6), (3, 5), (4, 4))):
                    xs_ = [cx + s * d for d in range(a0, a1 + 1)]
                    out[yh + k, xs_, :3] = cor_v[1] if k == 0 else cor_v[0]
                    out[yh + k + 1, [cx + s * (a0), cx + s * (a1)] if a0 != a1 else [cx + s * a0], :3] = CONT
                    if k < 2:
                        out[yh + k + 1, [cx + s * a0, cx + s * a1], :3] = CONT
                out[yh + 3, cx + s * 4, :3] = CONT
                out[yh + 1, [cx + s * 1, cx + s * 7], :3] = (40, 30, 34)   # sombra na calça ao lado das pontas
            for x in (37 + ddx, 45 + ddx):   # colarinho osso ao lado do laço, lugar fixo
                for y in range(47 + ddy, 50 + ddy):
                    if cel[y, x, 3] > 0: out[y, x, :3] = (214, 204, 198)
            pinta(tronco & (X == cx) & (Y > 53) & (Y < yh), cor_v[0])
            for x in (cx - 7, cx - 6, cx + 6, cx + 7):   # bolsinhos
                if tronco[yh - 5, x]: out[yh - 5, x, :3] = cor_v[0]
        if r == 3:   # colarinho da camisa na nuca
            for x in range(cx - 2, cx + 3):
                if tronco[46, x] or tronco[47, x]:
                    yy = 46 if tronco[46, x] else 47
                    out[yy, x, :3] = (200, 190, 186)
        if r == 3:   # costas: faixa de ajuste com alças e fivela
            yb = yh - 5; xs = np.where(tronco[yb])[0]
            if len(xs) > 6:
                out[yb, xs[1]:xs[-1], :3] = cor_v[0]
                out[yb - 1, xs[1]:xs[-1], :3] = cor_v[2]
                out[yb, cx - 1:cx + 1, :3] = DOURADO; out[yb, cx + 1, :3] = DOURADO_S
                out[yb + 1, xs[1]:xs[-1], :3] = (34, 10, 18)
        # camisa nos braços: manga até 2/3, rolo de 2 px, antebraço de pele
        pinta(braco, tres(L, braco, CAMISA))
        for bm in _bracos(braco):
            ys = np.where(bm.any(1))[0]; meio = (ys[0] + ys[-1]) // 2
            luz = bm & (Y > meio) & (out[..., :3] == np.array(CAMISA[2], np.uint8)).all(2)
            out[luz, :3] = CAMISA[1]
        cont_braco = p['contorno'] & (np.roll(braco, 1, 1) | np.roll(braco, -1, 1) | np.roll(braco, 1, 0) | np.roll(braco, -1, 0)) & ~tronco
        pinta(cont_braco & (Y >= 50), CONT)
        dentro = braco & (np.roll(tronco, 1, 1) | np.roll(tronco, -1, 1) | np.roll(p['contorno'] & ~cont_braco, 1, 1) | np.roll(p['contorno'] & ~cont_braco, -1, 1))
        pinta(dentro & (Y >= 50), CAMISA[0])   # sombra lilás do lado do colete
        if pele_tons:
            base = np.array(pele_tons[len(pele_tons) // 2]); som = np.array(pele_tons[max(0, len(pele_tons) // 4)])
            for bm in _bracos(braco):
                ys = np.where(bm.any(1))[0]
                if len(ys) < 8: continue
                y0, yb = ys[0], ys[-1]
                ante = 4 if len(ys) >= 12 else 3
                ante = min(ante, yb - 58)
                if ante < 2: continue
                for y in range(yb - ante + 1, yb + 1):
                    xs = np.where(bm[y])[0]
                    if not len(xs): continue
                    out[y, xs, :3] = base; antebraco[y, xs] = True
                    out[y, xs[0] if xs.mean() < cx else xs[-1], :3] = som
                xs1 = np.where(bm[yb - ante + 1])[0]
                if len(xs1): out[yb - ante + 1, xs1, :3] = som   # sombra do rolo no antebraço
                for y, tom in ((yb - ante - 1, (196, 184, 180)), (yb - ante, (70, 56, 64))):
                    xs = np.where(bm[y])[0]
                    if len(xs): out[y, xs, :3] = tom
            pinta(p['punho'], base); antebraco |= p['punho']
    for y0, x0 in locals().get('botoes', []):
        out[y0:y0 + 2, x0:x0 + 2, :3] = DOURADO
    # passada final: tom claro de roupa encostado no vazio vira contorno
    a = out[..., 3] > 0
    vazio_viz = (~np.roll(a, 1, 0) | ~np.roll(a, -1, 0) | ~np.roll(a, 1, 1) | ~np.roll(a, -1, 1))
    mudou = (out != cel).any(2) & (Y >= 46)
    claro = lum(out.astype(float)) > 45
    pinta(mudou & a & vazio_viz & claro & ~antebraco & ~hand, CONT)
    mudou = (out != cel).any(2) & (Y >= 46)
    if roupa == 'casual' and r in (1, 2):   # gola vermelha do uniforme no pescoço de lado vira moletom
        from compor import JM   # zona fixa da gola, medida no quadro parado e levada pelo desloc (não pisca)
        idle = JM[r * 96:(r + 1) * 96, 320:400].astype(int)
        z = (idle[..., 3] > 0) & (((idle[..., 0] > 60) & (idle[..., 0] - idle[..., 1] > 60) & (idle[..., 0] - idle[..., 2] > 60)) | (idle[..., :3].min(2) >= 220)) & (Y >= 44) & (Y <= 45)
        gv = np.roll(np.roll(z, ddy, 0), ddx, 1) & (cel[..., 3] > 0)
        out[gv, :3] = MOLETOM[1]; mudou |= gv
        if r == 1 and gv[45 + ddy, 35 + ddx]: out[45 + ddy, 35 + ddx, :3] = CONT   # ponta de trás da gola: sempre contorno
    if info: return out, mudou & ~antebraco, antebraco
    return out
