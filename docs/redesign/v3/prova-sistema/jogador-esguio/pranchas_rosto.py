"""Prancha e animação do piscar e da fala do jogador (colunas 4..7, linhas 0..2), 4x e 1x."""
from PIL import Image
J = {s: Image.open(f'jogador-{s}.png').convert('RGBA') for s in 'mf'}
Z = 4
bd = Image.new('RGBA', (8 * 80, 3 * 96), (46, 40, 58, 255))
for j, s in enumerate('mf'):
    for r in range(3):
        for i, c in enumerate((4, 5, 6, 7)):
            bd.alpha_composite(J[s].crop((c*80, r*96, c*80+80, r*96+96)), ((j*4+i)*80, r*96))
bd.resize((bd.width * 3, bd.height * 3), Image.NEAREST).save('piscar-fala.png')
cab = Image.new('RGBA', (8 * 48, 3 * 30), (46, 40, 58, 255))
for j, s in enumerate('mf'):
    for r in range(3):
        for i, c in enumerate((4, 5, 6, 7)):
            cab.alpha_composite(J[s].crop((c*80+16, r*96+24, c*80+64, r*96+54)), ((j*4+i)*48, r*30))
cab.resize((cab.width * 5, cab.height * 5), Image.NEAREST).save('piscar-fala-rostos.png')
# animação: parado, pisca, parado, fala, fala, parado (3 direções, os dois)
seq = [(4, 900), (6, 140), (4, 600), (5, 160), (4, 160), (5, 160), (7, 140), (4, 700)]
fr, du = [], []
for col, ms in seq:
    f = Image.new('RGBA', (6 * 80, 96), (46, 40, 58, 255))
    for j, s in enumerate('mf'):
        for r in range(3): f.alpha_composite(J[s].crop((col*80, r*96, col*80+80, r*96+96)), ((j*3+r)*80, 0))
    fr.append(f.resize((f.width * 3, f.height * 3), Image.NEAREST).convert('P', palette=Image.ADAPTIVE)); du.append(ms)
fr[0].save('piscar-fala.gif', save_all=True, append_images=fr[1:], duration=du, loop=0)
