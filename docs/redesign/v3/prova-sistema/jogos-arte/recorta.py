# recorta a arte da Sala de Jogos (fundo magenta) -> ../sistema/img-jogos/
import numpy as np, os, sys
from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__))); O='../sistema/img-jogos'; os.makedirs(O,exist_ok=True)
def chave(k):
  a=np.asarray(Image.open(f'gera-{k}/folha.png').convert('RGB')).astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2]
  m=np.minimum(R,B)-G;mg=np.clip((m-26)/190,0,1);c=a.copy();bd=mg>.02
  c[...,0]=np.where(bd,np.clip(R-np.maximum(m,0),0,255),R);c[...,2]=np.where(bd,np.clip(B-np.maximum(m,0),0,255),B)
  A=Image.fromarray(((1-mg)*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)); return c,np.asarray(A)
def grava(n,c,A,larg,q=86,quad=False):
  im=Image.fromarray(np.dstack([np.clip(c,0,255),A]).astype(np.uint8),'RGBA');ys,xs=np.where(A>120);im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
  if quad: L=int(max(im.size)*1.03);t=Image.new('RGBA',(L,L));t.paste(im,((L-im.width)//2,(L-im.height)//2));im=t
  if im.width>larg: im=im.resize((larg,round(im.height*larg/im.width)),Image.LANCZOS)
  im.save(f'{O}/{n}.webp',quality=q,method=5);print(n,im.size,os.path.getsize(f'{O}/{n}.webp')//1024,'KB')
def grade(k,nomes,cols,rows,larg,quad=True,luz=1.1):
  c,A=chave(k);H,W=A.shape
  # corta no vão mais vazio perto de cada linha da grade
  oc=lambda v,p,d:p-d+int(np.median(np.where(v[p-d:p+d]==v[p-d:p+d].min())[0]))
  ys=[0]+[oc((A>90).sum(1),H*i//rows,H//(rows*4)) for i in range(1,rows)]+[H]
  for r in range(rows):
    col=(A[ys[r]:ys[r+1]]>90).sum(0);xs=[0]+[oc(col,W*i//cols,W//(cols*4)) for i in range(1,cols)]+[W]
    for i in range(cols):
      n=nomes[r*cols+i]
      if n: grava(n,c[ys[r]:ys[r+1],xs[i]:xs[i+1]]*luz,A[ys[r]:ys[r+1],xs[i]:xs[i+1]],larg,quad=quad)
Q=sys.argv[1:] or ['sala','mesa','lampada','pecas','memoria','icones','reacoes','patentes','ampulhetas','podio','bilhete','duelo']
if 'sala' in Q:
  im=Image.open('gera-sala2/folha.png').convert('RGB').crop((0,0,1536,760));im.save(O+'/sala.webp',quality=82,method=5);print('sala',im.size,os.path.getsize(O+'/sala.webp')//1024)
if 'mesa' in Q:
  c,A=chave('mesa');l=c.mean(-1,keepdims=True);c=(l+(c-l)*.7)*np.array([.78,.88,.94]);grava('mesa',c,A,1536,84)
if 'lampada' in Q: c,A=chave('lampada');grava('lampada',c,A,420)
if 'pecas' in Q: grade('pecas',['cavalos','bomba','revolver',None],2,2,640,False,1.06)
if 'memoria' in Q: c,A=chave('memoria');grava('memoria',c*1.04,A,640)
if 'icones' in Q: grade('icones',['ic-mesa','ic-agenda','ic-ranking','ic-aposta','ic-falas','ic-brasao'],3,2,160)
if 'reacoes' in Q: grade('reacoes',['r-fogo','r-caveira','r-choque','r-coracao','r-rato','ic-duelo'],3,2,140)
if 'patentes' in Q: grade('patentes',['pat-0','pat-1','pat-2','pat-3','pat-4','pat-5'],3,2,240,True,1.12)
if 'ampulhetas' in Q and os.path.exists('gera-ampulhetas/folha.png'): grade('ampulhetas',['fim-win','fim-draw','fim-loss'],3,1,420,False)
for n,w in(('podio',900),('bilhete',900)):
  if n in Q and os.path.exists(f'gera-{n}/folha.png'): c,A=chave(n);grava(n,c,A,w,84)
if 'duelo' in Q: c,A=chave('duelo');grava('ic-duelo',c*1.2,A,160,90,True)
