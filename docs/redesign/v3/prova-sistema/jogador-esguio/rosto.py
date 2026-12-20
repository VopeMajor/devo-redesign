"""Piscar e fala do jogador (dono, 18/12: olho fechado em curva ◡, nunca risco reto; NPCs com o mesmo padrão).
Colunas 5 (boca aberta), 6 (olhos fechados), 7 (os dois), a partir do parado (coluna 4), linhas 0..2; a linha 3
(costas) repete o parado. Posições medidas no dump de pixels (não na grade ampliada).
Olho fechado: o olho inteiro (cílio de cima, íris, branco) vira pele; o arco tem as pontas 1 px acima do meio,
cor de cílio no meio e mais clara nas pontas, e uma sombra de pálpebra logo acima do meio. O arco nunca encosta em
mecha, franja ou contorno (deixa 1 px de pele), para não fechar um anel e parecer óculos."""
import numpy as np
from PIL import Image
CW, CH = 80, 96

# olhos: caixa a apagar (x0, x1, y0, y1) e arco (x0, x1, y_pontas)
OLHOS = {
    'm': {0: [((33, 38, 36, 40), (34, 38, 38)), ((44, 49, 36, 40), (44, 48, 38)),
              ((35, 37, 41, 41), None), ((44, 47, 41, 41), None)],   # borda de baixo do olho aberto
          1: [((32, 36, 34, 38), (32, 35, 37)), ((31, 31, 34, 34), None)],   # ponta do cílio
          2: [((44, 48, 34, 37), (45, 48, 36)), ((49, 49, 34, 34), None)]},
    'f': {0: [((32, 37, 34, 37), (33, 37, 36)), ((34, 36, 38, 38), None),
              ((43, 49, 34, 37), (44, 48, 36)), ((44, 46, 38, 38), None)],
          1: [((30, 34, 34, 37), (30, 33, 36))],
          2: [((46, 50, 34, 37), (47, 50, 36))]},
}
COR = {'m': dict(cil=(70, 30, 22), ponta=(124, 66, 50), lid=(242, 204, 190)),
       'f': dict(cil=(52, 14, 20), ponta=(132, 64, 68), lid=(240, 200, 196))}
# boca aberta: pixels (x, y, cor) por linha; escuro no meio, claro dos lados, língua embaixo
ESC, MEIO, LING = (96, 32, 40), (156, 72, 74), (186, 92, 98)
BOCA = {
    'm': {0: [(40, 43, MEIO), (41, 43, ESC), (42, 43, MEIO), (41, 44, LING)],
          1: [(29, 40, ESC), (30, 40, MEIO), (30, 41, LING)],
          2: [(51, 39, ESC), (50, 39, MEIO), (50, 40, LING)]},   # olhos e boca 1 px acima nesta vista
    'f': {0: [(39, 41, MEIO), (40, 41, ESC), (41, 41, MEIO), (40, 42, LING)],
          1: [(29, 39, ESC), (30, 39, MEIO), (30, 40, LING)],
          2: [(49, 40, ESC), (48, 40, MEIO), (48, 41, LING)]},
}

def pele_de(c):
    op = c[..., 3] > 0; R, G, B = c[..., 0], c[..., 1], c[..., 2]
    m = op & (R > 240) & (G > 205) & (B > 190); m[:30] = False; m[50:] = False
    return np.median(c[m][:, :3], 0).astype(int)

def fecha(c, s, row):
    pele = pele_de(c); k = COR[s]
    for caixa, arco in OLHOS[s][row]:
        x0, x1, y0, y1 = caixa
        c[y0:y1 + 1, x0:x1 + 1, :3] = pele
    for caixa, arco in OLHOS[s][row]:
        if arco is None: continue
        a0, a1, yp = arco
        for x in range(a0, a1 + 1):
            ponta = x in (a0, a1)
            c[yp if ponta else yp + 1, x, :3] = k['ponta'] if ponta else k['cil']
            if not ponta: c[yp, x, :3] = k['lid']
    return c

def fala(c, s, row):
    for x, y, cor in BOCA[s][row]: c[y, x, :3] = cor
    return c

# só regrava as folhas quando é rodado de propósito (importar para ler BOCA não pode mexer nos aprovados)
if __name__ == '__main__':
  for s in 'mf':
      a = np.array(Image.open(f'jogador-{s}.png').convert('RGBA')).astype(int)
      for row in range(4):
          base = a[row*CH:(row+1)*CH, 4*CW:5*CW].copy()
          for col in (5, 6, 7):
              q = base.copy()
              if row < 3:
                  if col in (6, 7): q = fecha(q, s, row)
                  if col in (5, 7): q = fala(q, s, row)
              a[row*CH:(row+1)*CH, col*CW:(col+1)*CW] = q
      Image.fromarray(a.astype(np.uint8)).save(f'jogador-{s}.png'); print(s, 'ok')
