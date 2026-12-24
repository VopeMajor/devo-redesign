# recorta as camadas do Salão (fundo magenta) -> ../sistema/img-salao/
import numpy as np, os, sys
from PIL import Image, ImageFilter
O='../sistema/img-salao'; os.makedirs(O,exist_ok=True)
def chave(k):
  a=np.asarray(Image.open(f'gera-{k}/folha.png').convert('RGB')).astype(np.float32); R,G,B=a[...,0],a[...,1],a[...,2]
  mg=np.clip((np.minimum(R,B)-G-26)/190,0,1); al=1-mg; c=a.copy()
  bd=mg>.02; m=np.minimum(R,B)-G; c[...,0]=np.where(bd,np.clip(R-np.maximum(m,0),0,255),R); c[...,2]=np.where(bd,np.clip(B-np.maximum(m,0),0,255),B)
  return c,al
def frio(c,luz=.8,sat=.72):   # esfria e escurece: o quadro não pode brilhar mais que as janelas
  l=c.mean(-1,keepdims=True); c=l+(c-l)*sat; return np.clip(c*np.array([.9,.97,1.1])*luz,0,255)
def grava(n,c,al,larg,q=84):
  A=Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)); im=Image.fromarray(np.dstack([c,np.asarray(A)]).astype(np.uint8),'RGBA')
  im=im.resize((larg,round(im.height*larg/im.width)),Image.LANCZOS); im.save(f'{O}/{n}.webp',quality=q,method=5); print(n,im.size,os.path.getsize(f'{O}/{n}.webp')//1024,'KB')
Q=sys.argv[1:] or ['quadro-pc','quadro-cel','plateia','icones','cortina','fundo']
for k,w in (('quadro-pc',1536),('quadro-cel',900)):
  if k in Q: c,a=chave(k); grava(k,frio(c),a,w)
if 'plateia' in Q: c,a=chave('plateia'); y=np.where(a.max(1)>.5)[0][0]; grava('plateia',frio(c[y-4:],.8,.8),a[y-4:],1500)
if 'cortina' in Q: Image.open('gera-cortina/folha.png').convert('RGB').resize((640,960),Image.LANCZOS).save(f'{O}/cortina.webp',quality=82,method=5)
if 'fundo' in Q and os.path.exists('gera-fundo/folha.png'): Image.open('gera-fundo/folha.png').convert('RGB').resize((1280,853),Image.LANCZOS).save(f'{O}/fundo.webp',quality=80,method=5)
if 'icones' in Q:
  c,a=chave('icones'); W=a.shape[1]; oc=(a>.4).sum(0); cs=[0]
  for i in range(1,6): p=W*i//6; d=W//16; j=oc[p-d:p+d]; m=np.where(j==j.min())[0]; cs.append(p-d+int(m[len(m)//2]))
  cs.append(W)
  for i,n in enumerate(['leiloes','mercado','anuncios','bandeja','calendario','mascara']):
    s=a[:,cs[i]:cs[i+1]]; ys,xs=np.where(s>.4); x0,x1,y0,y1=xs.min()+cs[i],xs.max()+cs[i]+1,ys.min(),ys.max()+1; L=int(max(x1-x0,y1-y0)*1.04); C=np.zeros((L,L,3),np.float32);A=np.zeros((L,L),np.float32); ox,oy=(L-x1+x0)//2,(L-y1+y0)//2; C[oy:oy+y1-y0,ox:ox+x1-x0]=c[y0:y1,x0:x1]; A[oy:oy+y1-y0,ox:ox+x1-x0]=a[y0:y1,x0:x1]
    grava('ic-'+n,np.clip(C*1.08,0,255),A,200)
