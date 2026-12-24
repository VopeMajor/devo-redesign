import numpy as np
from PIL import Image, ImageFilter
g=Image.open('gera-gema/corte.png'); a=np.asarray(g).astype(float); h,w=a.shape[:2]
roxo=(np.minimum(a[...,0],a[...,2])-a[...,1]>14)&(a[...,:3].max(-1)<120); a[...,3]=np.where(np.asarray(Image.fromarray((roxo*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0,0,a[...,3])
yy,xx=np.mgrid[:h,:w]; d=np.abs(xx-w/2)/(w*.352)+np.abs(yy-h*.482)/(h*.352); dentro=np.clip((1-d)*18,0,1)
frio=Image.fromarray((np.clip((a[...,2]-a[...,0]+3)/9,0,1)*255).astype('uint8')).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(2)); k=(dentro*np.asarray(frio)/255)[...,None]
l=np.clip((a[...,:3]@[.3,.59,.11]-70)/185,0,1)
def tinge(paradas): return np.stack([np.interp(l,[0,.3,.62,.85,1],[p[c] for p in paradas]) for c in range(3)],-1)
cor=tinge([(6,24,78),(22,78,170),(86,164,240),(178,224,255),(255,255,255)])
a[...,:3]=a[...,:3]*(1-k)+cor*k; r=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA'); r.thumbnail((520,800),1); r.save('../sistema/img-carta/gema-rara.webp',quality=88)
v=Image.new('RGB',(560,840),(12,30,64)); v.paste(r,(20,20),r); v.save('gera-gema/ver.png')
