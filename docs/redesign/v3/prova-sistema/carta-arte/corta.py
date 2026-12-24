# recorta peça sobre magenta liso: floodfill pelas bordas, buracos magenta e tira o reflexo rosa do contorno
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
def corta(p, furos=()):
    im=Image.open(p).convert('RGB'); a=np.asarray(im).astype(float); mg=np.minimum(a[...,0],a[...,2])-a[...,1]
    m=Image.fromarray(np.where(mg>70,255,0).astype('uint8')).copy(); w,h=m.size
    for q in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),*furos]:
        if m.getpixel(q)==255: ImageDraw.floodfill(m,q,128)
    b=Image.fromarray(np.where(np.asarray(m)==128,255,0).astype('uint8')); b=b.filter(ImageFilter.MaxFilter(3)); perto=np.asarray(b.filter(ImageFilter.MaxFilter(15)))>0
    x=np.clip(mg,0,None); 
    for c in (0,2): a[...,c]=np.where(perto,a[...,c]-x,a[...,c])
    al=255-np.asarray(b.filter(ImageFilter.GaussianBlur(.9))).astype(float)
    r=Image.fromarray(np.dstack([a,al]).clip(0,255).astype('uint8'),'RGBA'); return r.crop(r.getchannel('A').getbbox())
if __name__=='__main__':
    c0=Image.open('gera-cadeado/cadeado.png'); print(c0.size)
    g=corta('gera-gema/gema.png'); g.save('gera-gema/corte.png')
    a=np.asarray(c0.convert('RGB')).astype(int); w,h=c0.size; mg=np.minimum(a[...,0],a[...,2])-a[...,1]>120
    ys,xs=np.nonzero(mg[:h//2,w//2-20:w//2+20]); furo=[(w//2-20+int(x),int(y)) for x,y in zip(xs,ys) if y>h*.2][:: max(1,len(xs)//40)]
    c=corta('gera-cadeado/cadeado.png',furo); c.thumbnail((420,420),1); c.save('../sistema/img-carta/cadeado.webp',quality=86); print(g.size,c.size)
    v=Image.new('RGB',(1300,800),(12,30,64)); g.thumbnail((760,760)); v.paste(g,(40,20),g); v.paste(c,(700,180),c); v.save('gera-gema/ver.png')
