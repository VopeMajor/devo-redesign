# refaz a emenda dos chãos: sobrepõe as pontas e corta por um caminho torto, que segue a fresta das tábuas (não uma linha reta)
import sys
from PIL import Image
import numpy as np
O='../sistema/img-jogos/fu-chao-';SO=sys.argv[1]
def melhor(a,lo,hi,passo=6):
  h,W=a.shape[:2];q=a[::4,::4].astype(float);best=None
  for ov in range(lo,hi,passo):
    o=ov//4;A=q[:,-o:];B=q[:,:o];c=np.abs(A-B).mean(2)+.10*(A.mean(2)+B.mean(2));v=cam(c,3)[1]/c.shape[0]
    if best is None or v<best[0]:best=(v,ov)
  return best
def cam(c,r=3):
  h,w=c.shape;D=c.copy();P=np.zeros((h,w),int);inf=1e9
  for y in range(1,h):
    m=np.full((2*r+1,w),inf)
    for k in range(-r,r+1):
      s=np.full(w,inf)
      if k<0:s[-k:]=D[y-1][:k]
      elif k>0:s[:-k]=D[y-1][k:]
      else:s=D[y-1]
      m[k+r]=s+abs(k)*.4
    j=m.argmin(0);D[y]+=m[j,np.arange(w)];P[y]=j-r
  x=[int(D[-1][4:w-4].argmin())+4]
  for y in range(h-1,0,-1):x.append(int(np.clip(x[-1]+P[y][x[-1]],0,w-1)))
  return np.array(x[::-1]),D[-1][4:w-4].min()
def fecha(a,ov):
  h,W=a.shape[:2];A=a[:,-ov:].astype(float);B=a[:,:ov].astype(float);c=np.abs(A-B).mean(2)+.10*(A.mean(2)+B.mean(2));x,_=cam(c,3)
  k=np.clip((np.arange(ov)[None]-x[:,None])/3+.5,0,1)[...,None];m=A*(1-k)+B*k;return np.concatenate([m,a[:,ov:W-ov].astype(float)],1).clip(0,255).astype('uint8')
for n,dg in(('estudio',.245),('canos',.262)):
  import os
  g='gera-chao-'+n+'-antes.webp'
  if not os.path.exists(g):Image.open(O+n+'.webp').save(g,quality=95)
  a=np.asarray(Image.open(g).convert('RGB'));h=a.shape[0];d=round(h*dg);R=[]
  for p in(a[:d],a[d:]):
    v,ov=melhor(p,80,620);print(n,p.shape,'sobra',ov,round(v,1));R.append(fecha(p,ov))
  w=R[1].shape[1];R[0]=np.asarray(Image.fromarray(R[0]).resize((w,R[0].shape[0]),Image.LANCZOS));f=np.concatenate(R,0);i=Image.fromarray(f);i.save(O+n+'.webp',quality=88,method=6)
  s=Image.new('RGB',(1400,h));s.paste(i.crop((w-700,0,w,h)),(0,0));s.paste(i.crop((0,0,700,h)),(700,0));s.save(SO+'/em-'+n+'.png');print(i.size)
