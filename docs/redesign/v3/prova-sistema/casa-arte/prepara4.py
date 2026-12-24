"""Baú aberto em duas camadas: tampa (atrás dos pacotes) e frente (na frente deles). python prepara4.py"""
from PIL import Image, ImageOps, ImageFilter
import numpy as np
import sys; sys.path.insert(0,'../torre-arte')
R={'e':[(0,(8,15,30)),(70,(43,57,82)),(150,(143,160,184)),(255,(244,248,252))],'c':[(0,(30,51,84)),(70,(74,104,146)),(150,(158,182,210)),(255,(250,252,255))]}
from prepara_base import silhueta
g=ImageOps.grayscale(Image.open('gera-bau/bau.png')).crop((16,5,1518,1015)); W,H=g.size; a=np.asarray(g,np.float32).copy()
al=np.asarray(silhueta(g,9)).copy()
# o forro quase preto ganha luz para o capitonê aparecer
f=np.zeros((H,W)); f[125:575,125:W-125]=1; f=np.asarray(Image.fromarray((f*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)),np.float32)/255
forro=(a<70)*f; a=a*(1-forro)+np.clip(a*2.6,0,120)*forro; yy,xx=np.mgrid[:H,:W]; a+=forro*np.clip(26-np.hypot((xx-W/2)/26,(yy-330)/11),0,26)
print('buracos na silhueta do forro', float((al[150:560,150:W-150]<250).mean()))
al[125:600,110:W-110]=255
T=612   # aro da frente
fr=al.copy(); fr[:T]=0; esp=np.abs(xx-(W/2))<26; b=np.asarray(g)>70; fr[(yy>=598)&(yy<T)&esp]=(np.asarray(Image.fromarray((b*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))[(yy>=598)&(yy<T)&esp]); tr=al.copy(); tr[T+6:]=0
for k in 'ec':
    xs=[p[0] for p in R[k]]; rgb=np.stack([np.interp(a,xs,[p[1][c] for p in R[k]]) for c in range(3)],-1).astype(np.uint8)
    for n,m,y0,y1 in (('tampa',tr,0,T+6),('frente',fr,598,H)):
        im=Image.fromarray(np.dstack([rgb,m]),'RGBA').crop((0,y0,W,y1))
        for s,l,q in (('',1100,80),('-m',720,70)):
            o=im.resize((l,round(im.height*l/W)),Image.LANCZOS); o.save(f'gravura/bau-{n}-{k}{s}.webp',quality=q,method=6,alpha_quality=80); print(n,k,s,o.size)
