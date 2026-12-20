"""Pranchas do piscar para o dono: antes/depois, elenco no fundo do jogo e GIF com as 3 direções."""
from PIL import Image, ImageDraw, ImageFont
f = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 20)
nomes = [('galo3', 10), ('simon', 22), ('coruja', 20), ('melissa', 28), ('javali', 4), ('erick', 2)]
W, Z = 120, 4
o = Image.new('RGB', (2 * W * Z + 30, len(nomes) * 96 * Z + 50), (220, 220, 224)); d = ImageDraw.Draw(o)
d.text((10, 10), 'antes: parado / piscar / piscar+fala', fill=(30, 20, 30), font=f)
d.text((W * Z + 40, 10), 'depois', fill=(30, 20, 30), font=f)
for r, (n, y0) in enumerate(nomes):
    for j, src in enumerate((f'{n}-antes-piscar.png', n + '.png')):
        im = Image.open(src).convert('RGBA'); t = Image.new('RGBA', (W, 96), (220, 220, 224, 255))
        for l in range(3):
            for i, k in enumerate([4, 6, 7]):
                t.alpha_composite(im.crop((k * 80 + 20, l * 96 + y0, k * 80 + 60, l * 96 + y0 + 32)), (i * 40, l * 32))
        o.paste(t.convert('RGB').resize((W * Z, 96 * Z), Image.NEAREST), (j * (W * Z + 30), 50 + r * 96 * Z))
o.save('piscar-todos.png')
BG = (46, 40, 58); seq = [4] * 10 + [6] + [4] * 6 + [5, 4, 5, 4, 7, 5, 4] + [4] * 4; q = []
for k in seq:
    fr = Image.new('RGBA', (80 * 6, 96 * 3), BG + (255,))
    for i, (n, _) in enumerate(nomes):
        im = Image.open(n + '.png').convert('RGBA')
        for l in range(3):
            fr.alpha_composite(im.crop((k * 80, 96 * l, k * 80 + 80, 96 * l + 96)), (80 * i, 96 * l))
    q.append(fr.convert('RGB').resize((960, 576), Image.NEAREST))
q[0].save('piscar-todos.gif', save_all=True, append_images=q[1:], duration=130, loop=0)
p = Image.new('RGB', (6 * 80 * 3, 2 * 96 * 3), BG)
for i, (n, _) in enumerate(nomes):
    im = Image.open(n + '.png').convert('RGBA')
    for j, k in enumerate((4, 6)):
        c = Image.new('RGBA', (80, 96), BG + (255,)); c.alpha_composite(im.crop((k * 80, 0, k * 80 + 80, 96)))
        p.paste(c.convert('RGB').resize((240, 288), Image.NEAREST), (i * 240, j * 288))
p.save('piscar-elenco.png')
print('ok')
