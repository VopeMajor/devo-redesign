import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',11)
def grade(arq,l,k,x0,x1,y0,y1,saida,Z=18):
    im=np.asarray(Image.open(arq).convert('RGBA'))[96*l:96*l+96,80*k:80*k+80]
    W,H=x1-x0,y1-y0
    out=Image.new('RGB',(W*Z+30,H*Z+20),(255,255,255)); d=ImageDraw.Draw(out)
    for y in range(H):
        for x in range(W):
            c=im[y0+y,x0+x]; col=tuple(int(v) for v in c[:3]) if c[3] else (220,220,224)
            d.rectangle([30+x*Z,20+y*Z,30+x*Z+Z-1,20+y*Z+Z-1],fill=col,outline=(200,200,200))
    for x in range(W): d.text((30+x*Z+2,4),str((x0+x)%100),fill=(0,0,0),font=f)
    for y in range(H): d.text((2,20+y*Z+3),str(y0+y),fill=(0,0,0),font=f)
    out.save(saida)
if __name__=='__main__':
    a=sys.argv; grade(a[1],int(a[2]),int(a[3]),*map(int,a[4:8]),a[8])
