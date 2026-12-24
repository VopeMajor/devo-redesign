"""Moldura pintada -> camadas: moldura (sem fundo, janela aberta, borda vazada) e borda de papel por raridade."""
import numpy as np, colorsys
from PIL import Image, ImageFilter, ImageDraw
from collections import deque
P={'comum':(0x8f,0x9b,0xad),'incomum':(0x35,0xa0,0x7c),'rara':(0x2f,0x7a,0xc8),'ultra_rara':None,'lendaria':(0xc0,0x24,0x44)}
def inunda(m,ini):   # região ligada ao ponto inicial
    h,w=m.shape; im=Image.fromarray((m*255).astype('uint8')).copy(); ImageDraw.floodfill(im,ini,128); return np.array(im)==128
def faz(k,esp,med):
    im=Image.open(f'gera-{k}/moldura.png').convert('RGB'); a=np.asarray(im).astype(float); h,w=a.shape[:2]; r,g,b=a[...,0],a[...,1],a[...,2]
    mag=(r>120)&(b>110)&(g<np.minimum(r,b)*.62)&(abs(r-b)<90)
    fora=np.zeros((h,w),bool)
    for p in ((0,0),(w-1,0),(0,h-1),(w-1,h-1),(1,h//2),(w-2,h//2)):
        if mag[p[1],p[0]]: fora|=inunda(mag,p)
    jan=inunda(a.max(2)<26,(w//2,h//3)); yy,xx0=np.mgrid[:h,:w]
    pto=Image.fromarray(((a.max(2)<20)*255).astype('uint8')).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(11)); jan|=(np.asarray(pto)>0)&(a.max(2)<34)&(yy>h*.12)&(yy<h*.66)&(xx0>w*.12)&(xx0<w*.88)
    furo=Image.fromarray(((fora|jan)*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.9))
    alfa=255-np.asarray(furo).astype(float)
    # tira o resto de magenta da beira
    res=mag&~fora&(alfa<255); lum=a.mean(2)*.35
    for c in range(3): a[...,c]=np.where(res,lum,a[...,c])
    # a borda de papel: dentro do cartão, a menos de esp px da beira, até a linha de tinta
    dentro=np.argwhere(~fora); y0,x0=np.percentile(dentro,.05,axis=0); xs=np.where((~fora)[h//2])[0]; x0,x1=xs[0],xs[-1]; ys=np.where((~fora)[:,w//4])[0]; y0,y1=ys[0],ys[-1]
    def cx(d,rr):
        m=Image.new('L',(w*2,h*2)); ImageDraw.Draw(m).rounded_rectangle([(x0+d)*2,(y0+d)*2,(x1-d)*2,(y1-d)*2],max(2,rr-d)*2,fill=255); return np.asarray(m.resize((w,h),1)).astype(float)/255
    faixa=np.clip(cx(3,64)-cx(esp,64),0,1); 
    q=a/255; mx=q.max(2); sat=(mx-q.min(2))/np.maximum(mx,.01); lar=(q[...,0]>q[...,2]+.22)&(mx>.42)&(q[...,1]<.80)
    faixa*=np.clip(((xx0-med[0])**2+(yy-med[1])**2)**.5-med[2],0,1)
    base=np.dstack([a,alfa]).clip(0,255).astype('uint8'); Image.fromarray(base).save(f'moldura-{k}.webp',quality=90,method=6)
    L=(q*[.3,.59,.11]).sum(2); ref=np.median(L[faixa>.9])
    for n,cor in P.items():
        if cor is None: continue
        c=np.array(cor)/255; t=(L/ref)[...,None]; n2=np.where(t<1,c*t,c+(1-c)*(t-1)*.9); o=a/255*(1-faixa[...,None])+n2*faixa[...,None]
        out=np.dstack([o*255,alfa*(faixa>0)]).clip(0,255).astype('uint8'); Image.fromarray(out).save(f'borda-{k}-{n}.webp',quality=86,method=6)
    print(k,w,h,(x0,y0,x1,y1),ref)
faz('a',29,(426,119,114)); faz('b',19,(426,143,112))
