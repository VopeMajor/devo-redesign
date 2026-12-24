# miniaturas dos exércitos para os Ajustes: um peão claro e um escuro, nas cores certas
from PIL import Image
for e in ['','-glass','-matte']:
    o=Image.new('RGBA',(160,104))
    for i,c in enumerate('wb'):
        a=Image.open(f'../sistema/img-jogos/xz-{c}{e}.webp').convert('RGBA').crop((0,1600,480,1920));a=a.crop(a.getbbox());a.thumbnail((78,102),Image.LANCZOS);o.alpha_composite(a,(i*80+(80-a.width)//2,104-a.height))
    o.save(f'../sistema/img-jogos/xz-mini{e or "-marble"}.webp',quality=88)
