"""Olho fechado desenhado à mão por posição medida (o dono não gostou do risco reto do piscar, 18/12).
Caixas medidas nas grades grade-*.png: (x0, x1, y_topo, y_baixo) do olho inteiro (cílio de cima até a pálpebra de baixo)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OLHOS = {
    ('galo3', 0): [(34, 39, 24, 27), (41, 47, 24, 27)],
    ('galo3', 1): [(33, 39, 24, 27)],
    ('galo3', 2): [(42, 49, 24, 27)],
    ('simon', 0): [(33, 38, 37, 40), (43, 48, 37, 40)],
    ('simon', 1): [(33, 39, 36, 40)],
    ('simon', 2): [(42, 48, 37, 40)],
}
PELE = {'galo3': (249, 168, 110), 'simon': (246, 214, 190)}

def eh_pele(c):
    return c[3] and c[0] - c[2] > 25 and .3 * c[0] + .59 * c[1] + .11 * c[2] > 130

def fecha(cel, caixas, estilo, padrao):
    q = cel.copy()
    for (x0, x1, y0, y1) in caixas:
        orig = cel[y0:y1 + 1, x0:x1 + 1].astype(int)
        lum = orig[..., :3] @ np.array([.3, .59, .11])
        escuro = orig[np.unravel_index(np.argmin(np.where(orig[..., 3] > 0, lum, 999)), lum.shape)][:3]
        for x in range(x0, x1 + 1):       # pele limpa, tirada de baixo do olho (mesma coluna)
            p = next((cel[yy, x, :3] for yy in range(y1 + 1, y1 + 4) if eh_pele(cel[yy, x].astype(int))), np.array(padrao))
            for y in range(y0, y1 + 1):
                if q[y, x, 3]:
                    q[y, x, :3] = p
        pele = np.array(padrao, float)
        cilio = (escuro * .6 + pele * .4).astype(np.uint8)       # castanho quente, não preto
        sombra = (pele * .86).astype(np.uint8)
        yl = y1 - 1
        if estilo == 3:   # sonolento: pálpebra desce até quase o fim, sobra a beirinha da íris
            for x in range(x0 + 1, x1):
                q[y0:yl, x, :3] = sombra
                q[yl, x, :3] = cilio
                q[y1, x] = cel[y1, x] if not eh_pele(cel[y1, x].astype(int)) else q[y1, x]
            q[yl - 1, x0, :3] = cilio
            q[yl - 1, x1, :3] = cilio
            continue
        for x in range(x0 + 1, x1):       # curva ‿: o meio embaixo, as pontas um pixel acima
            q[yl, x, :3] = cilio
        q[yl - 1, x0, :3] = cilio
        q[yl - 1, x1, :3] = cilio
        if estilo == 2:   # volume da pálpebra fechada: sombra suave logo acima da curva
            for x in range(x0 + 1, x1):
                q[yl - 1, x, :3] = sombra
    return q

if __name__ == '__main__':
    f = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 26)
    Z, W, H = 7, 40, 30
    colunas = ['aberto', 'atual (risco)', '1 curva suave', '2 curva + pálpebra', '3 sonolento']
    casos = list(OLHOS)
    out = Image.new('RGB', (W * Z * 5, (H * Z + 10) * len(casos) + 50), (220, 220, 224))
    d = ImageDraw.Draw(out)
    for i, t in enumerate(colunas):
        d.text((i * W * Z + 10, 8), t, fill=(40, 30, 40), font=f)
    for r, (nome, l) in enumerate(casos):
        im = np.asarray(Image.open(f'{nome}.png').convert('RGBA'))
        cel = im[96 * l:96 * (l + 1), 320:400]
        atual = im[96 * l:96 * (l + 1), 480:560]
        y0 = OLHOS[(nome, l)][0][2] - 14
        quadros = [cel, atual] + [fecha(cel, OLHOS[(nome, l)], e, PELE[nome]) for e in (1, 2, 3)]
        for i, qd in enumerate(quadros):
            t = Image.new('RGBA', (W, H), (220, 220, 224, 255))
            t.alpha_composite(Image.fromarray(qd, 'RGBA').crop((20, y0, 20 + W, y0 + H)))
            out.paste(t.convert('RGB').resize((W * Z, H * Z), Image.NEAREST), (i * W * Z, 50 + r * (H * Z + 10)))
    out.save('piscar-opcoes.png')
    # também em tamanho real (1x e 2x), como no jogo
    real = Image.new('RGBA', (80 * 5, 96 * 2), (46, 40, 58, 255))
    for r, nome in enumerate(['galo3', 'simon']):
        im = np.asarray(Image.open(f'{nome}.png').convert('RGBA'))
        cel = im[0:96, 320:400]
        for i, qd in enumerate([cel, im[0:96, 480:560]] + [fecha(cel, OLHOS[(nome, 0)], e, PELE[nome]) for e in (1, 2, 3)]):
            real.alpha_composite(Image.fromarray(qd, 'RGBA'), (80 * i, 96 * r))
    real.resize((800, 384), Image.NEAREST).save('piscar-opcoes-2x.png')
    print('ok')
