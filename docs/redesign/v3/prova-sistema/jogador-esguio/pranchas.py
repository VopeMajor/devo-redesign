from PIL import Image
NPC = '../npc-sprites/'
J = {s: Image.open(f'jogador-{s}.png').convert('RGBA') for s in 'mf'}
for s, im in J.items():
    p = Image.new('RGBA', (400, 384), (46, 40, 58, 255)); p.alpha_composite(im.crop((0, 0, 400, 384)))
    p.resize((1200, 1152), Image.NEAREST).save(f'prancha-{s}.png')
cels = [J['m'], J['f']] + [Image.open(NPC + n + '.png').convert('RGBA') for n in ['simon', 'galo3', 'coruja', 'melissa']]
bd = Image.new('RGBA', (len(cels) * 80, 192), (46, 40, 58, 255))
for i, im in enumerate(cels):
    bd.alpha_composite(im.crop((320, 0, 400, 96)), (i * 80, 0)); bd.alpha_composite(im.crop((320, 96, 400, 192)), (i * 80, 96))
bd.resize((bd.width * 3, bd.height * 3), Image.NEAREST).save('elenco-frente.png')
frames = []
for k in range(4):
    f = Image.new('RGBA', (640, 96), (46, 40, 58, 255))
    for j, s in enumerate('mf'):
        for d in range(4): f.alpha_composite(J[s].crop((k * 80, d * 96, k * 80 + 80, d * 96 + 96)), ((j * 4 + d) * 80, 0))
    frames.append(f.resize((1280, 192), Image.NEAREST).convert('P', palette=Image.ADAPTIVE))
frames[0].save('andar.gif', save_all=True, append_images=frames[1:], duration=160, loop=0)
