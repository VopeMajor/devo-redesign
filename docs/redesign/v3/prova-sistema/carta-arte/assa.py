"""Peças finais em sistema/img-carta: face e verso por raridade, minis do leque, aro da roda e moldura dos Arcanos. Uso: python assa.py [cartas|aro|arcano]"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
S='../sistema/img-carta/'; Q=sys.argv[1:] or ['cartas','aro','arcano']
P={'comum':(0x8f,0x9b,0xad),'incomum':(0x35,0xa0,0x7c),'rara':(0x2f,0x7a,0xc8),'ultra_rara':None,'lendaria':(0xc0,0x24,0x44),'nada':(0x33,0x4a,0x86)}
def fundo(im):
    a=np.asarray(im).astype(float); h,w=a.shape[:2]; r,g,b=a[...,0],a[...,1],a[...,2]
    mag=(r>120)&(b>110)&(g<np.minimum(r,b)*.62)&(abs(r-b)<95); m=Image.fromarray((mag*255).astype('uint8')).copy(); f=np.zeros((h,w),bool)
    for p in ((0,0),(w-1,0),(0,h-1),(w-1,h-1)):
        if np.asarray(m)[p[1],p[0]]==255: ImageDraw.floodfill(m,p,128)
    f=np.asarray(m)==128; return a,f,mag
def solta(a,f,mag):
    al=255-np.asarray(Image.fromarray((f*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.9))).astype(float)
    res=mag&~f; L=a.mean(2)*.35
    perto=np.asarray(Image.fromarray((f*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)))>0; res&=perto
    for c in range(3): a[...,c]=np.where(res,L,a[...,c])
    return al
if 'cartas' in Q:
    m=Image.open('moldura-a.webp').convert('RGBA'); W,H=680,1480
    v,f,mag=fundo(Image.open('gera-verso/verso.png').convert('RGB')); al=solta(v,f,mag); h,w=al.shape; q=v/255
    yy,xx=np.mgrid[:h,:w]; ys=np.where(~f[:,w//4])[0]; y0,y1=ys[0],ys[-1]; xs=np.where(~f[h//2])[0]; x0,x1=xs[0],xs[-1]
    def cx(d,rr):
        i=Image.new('L',(w,h)); ImageDraw.Draw(i).rounded_rectangle([x0+d,y0+d,x1-d,y1-d],rr-d,fill=255); return np.asarray(i.filter(ImageFilter.GaussianBlur(.7))).astype(float)/255
    fx=np.clip(cx(3,64)-cx(29,64),0,1)*np.clip(((xx-425)**2+(yy-117)**2)**.5-114,0,1); L=(q*[.3,.59,.11]).sum(2); ref=np.median(L[fx>.9])
    for n,cor in P.items():
        if n!='nada':
            i=m.copy()
            if cor: i.alpha_composite(Image.open(f'borda-a-{n}.webp').convert('RGBA'))
            i.resize((W,H),1).save(S+f'face-{n}.webp',quality=84,method=5); i.crop((0,0,850,1300)).resize((255,390),1).save(S+f'mini-{n}.webp',quality=84,method=5)
        o=q.copy()
        if cor:
            t=(L/ref)[...,None]; c=np.array(cor)/255; n2=np.where(t<1,c*t,c+(1-c)*(t-1)*.9); o=q*(1-fx[...,None])+n2*fx[...,None]
        Image.fromarray(np.dstack([o*255,al]).clip(0,255).astype('uint8')).resize((W,H),1).save(S+f'verso-{n}.webp',quality=80,method=5)
if 'aro' in Q:
    g=np.asarray(Image.open('gera-aro/aro.png').convert('L')).astype(float)/255; h,w=g.shape
    ys=np.where(g.max(1)>.3)[0]; xs=np.where(g.max(0)>.3)[0]; g=g[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
    al=np.clip((g-.05)/.8,0,1)**.85; Image.fromarray(np.dstack([np.full(al.shape,255)]*3+[al*255]).astype('uint8')).resize((1000,1000),1).save(S+'aro.webp',quality=80,method=5)
if 'arcano' in Q:
    a,f,mag=fundo(Image.open('gera-arcano/arcano.png').convert('RGB')); al=solta(a,f,mag); h,w=al.shape
    p=Image.fromarray(((a.max(2)<26)*255).astype('uint8')).copy(); ImageDraw.floodfill(p,(w//2,h//2),128); j=np.asarray(p)==128
    al*=1-np.asarray(Image.fromarray((j*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.9))).astype(float)/255
    ys=np.where(~f[:,w//2])[0]; xs=np.where(~f[h//2])[0]; jy=np.where(j[:,w//2])[0]; jx=np.where(j[h//2])[0]
    print('cartao',xs[0],xs[-1],ys[0],ys[-1],'janela',jx[0],jx[-1],jy[0],jy[-1],w,h)
    i=Image.fromarray(np.dstack([a,al]).clip(0,255).astype('uint8')).crop((xs[0],ys[0],xs[-1]+1,ys[-1]+1)); print(i.size); i.resize((640,round(640*i.height/i.width)),1).save(S+'arcano.webp',quality=86,method=5); i.resize((160,round(160*i.height/i.width)),1).save(S+'arcano-mini.webp',quality=84,method=5)
