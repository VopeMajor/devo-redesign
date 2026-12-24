# grava na própria figura a sombra em volta e a base que escurece até a cor da noite (antes era filtro e máscara no navegador)
import numpy as np, os, shutil
from PIL import Image, ImageFilter
D='img-conflito/'; G='../conflito-arte/orig/'; os.makedirs(G,exist_ok=True); N=np.array([4,7,15],float); P=40
for n in ('cia','ord'):
    if not os.path.exists(G+n+'.webp'): shutil.copy(D+n+'.webp',G+n+'.webp')
    i=Image.open(G+n+'.webp').convert('RGBA'); w,h=i.size; a=np.asarray(i).astype(float); y=np.linspace(0,1,h)[:,None]
    k=np.clip((y-.64)/.26,0,1); k=k*k*(3-2*k); a[...,:3]=a[...,:3]*(1-k[...,None])+N*k[...,None]; a[...,3]*=np.clip((1-y)/.04,0,1)
    f=Image.new('RGBA',(w+2*P,h+P),(0,0,0,0)); f.paste(Image.fromarray(a.astype('uint8'),'RGBA'),(P,P))
    s=f.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(13)).point(lambda v:int(v*.9)); b=Image.new('RGBA',f.size,(4,7,15,0)); b.putalpha(s)
    b.alpha_composite(f); b.save(D+n+'.webp',quality=88,method=6); print(n,b.size,os.path.getsize(D+n+'.webp')//1024,'KB')
