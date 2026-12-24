# recorta as artes do Blefe para sistema/img-jogos/bf-*.webp
from PIL import Image,ImageFilter,ImageDraw,ImageEnhance
import numpy as np
O='../sistema/img-jogos/bf-'
def solta(g):
  a=np.asarray(g.convert('RGB')).astype(float);m=np.minimum(a[...,0],a[...,2])-a[...,1];al=np.clip(1-(m-40)/150,0,1)
  c=np.where((al<1)[...,None],a-np.clip(m,0,None)[...,None]*np.array([1,0,1]),a);return Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype('uint8'),'RGBA')
def justo(i,p=2):
  b=i.getchannel('A').point(lambda v:255*(v>40)).getbbox();return i.crop((max(0,b[0]-p),max(0,b[1]-p),min(i.width,b[2]+p),min(i.height,b[3]+p)))
def salva(i,n,lado=0,q=88):
  if lado:i.thumbnail((lado,lado),Image.LANCZOS)
  i.save(O+n+'.webp',quality=q,method=6);print(n,i.size,end=' · ')
# quem senta à mesa: todas as poses na mesma folha de 384x480, com o corpo apoiado em y=452
P=['calma','pisca','pensa','joga','ri','pega','cheia','orgulho']
for s,arq in(('ra','gera-bf-raposa3b/folha-certa.png'),('ja','gera-bf-javali/folha.png')):
  f=Image.open(arq).convert('RGB').resize((1536,1024))
  for i,n in enumerate(P):
    c=solta(f.crop((i%4*384,i//4*512,i%4*384+384,i//4*512+512)));a=np.asarray(c)[...,3]>60
    # tira sobra do vizinho de baixo/cima e acha a linha da mesa
    linhas=np.where(a[:,60:330].sum(1)>25)[0];base=int(linhas.max())+1
    if n=='joga':base=480 if s=='ra' else 478
    t=Image.new('RGBA',(384,480));t.paste(c.crop((0,base-452,384,min(512,base+28))),(0,0));salva(t,s+'-'+n)
  print()
f=Image.open('gera-bf-pecas/folha.png').convert('RGB');W,H=f.size
for i,(n,l) in enumerate([('tambor',220),('bala',80),('bala2',140),('capsula',150),('placa',240),('tinta',320),('fumo',220),('estouro',420),('chama',150),('cinza',190),('olho',120),('monte',150)]):
  x,y=i%4*W//4,i//4*H//3;salva(justo(solta(f.crop((x,y,x+W//4,y+H//3)))),n,l)
f=Image.open('gera-bf-luz/folha.png').convert('RGB');W,H=f.size
for i,(n,l) in enumerate([('lampada',420),('corrente',400),('',0),('vela',90)]):
  if n:x=i*W//4;salva(justo(solta(f.crop((x,0,x+W//4,H//2)))),n,l)
fu=Image.new('RGBA',(4*W//4,H//2))
for i in range(4):
  x=i*W//4;fu.paste(solta(f.crop((x,H//2,x+W//4,H))),(x,0))
fu=fu.resize((1000,round(1000*fu.height/fu.width)));salva(fu,'fumaca')
# a mesa: a sala acende um pouco, a luz da lâmpada vem por cima
for k,n in(('cel','mesa-m'),('pc','mesa')):
  g=Image.open(f'gera-bf-mesa3-{k}/folha.png').convert('RGB');a=np.asarray(g).astype(float)/255;a=np.clip(a*1.42,0,1)**.94;salva(Image.fromarray((a*255).astype('uint8')),n,q=84)
# o cone de luz e a poça na mesa, com grão de pincel seco na beira
rs=np.random.default_rng(3);ruido=np.asarray(Image.fromarray((rs.random((512,512))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))).astype(float);ruido=(ruido-ruido.mean())/ruido.std()
y,x=np.mgrid[0:512,0:512]/511.;meia=.13+y*.36;d=(meia-abs(x-.5))/.07;al=np.clip(d+ruido*.32,0,1)*(1-y*.62)*np.clip((1-y)/.16+ruido*.12,0,1);cor=np.array([222,160,62])
salva(Image.fromarray(np.dstack([np.ones((512,512,3))*cor,al*205]).clip(0,255).astype('uint8'),'RGBA'),'cone',q=80)
r=np.hypot((x-.5)*2,(y-.5)*2);al=np.clip((1-r)*2.1+ruido*.17*(r>.35),0,1);salva(Image.fromarray(np.dstack([np.ones((512,512,3))*np.array([226,150,66]),al*150]).clip(0,255).astype('uint8'),'RGBA').resize((512,256)),'poca',q=80)
def inteira(im): # fica só com o desenho do meio; joga fora lascas do vizinho
  m=im.split()[3].point(lambda v:255 if v>20 else 0);x=im.width//2;y=im.height*2//3
  ImageDraw.floodfill(m,(x,y),128);k=m.point(lambda v:255 if v==128 else 0).filter(ImageFilter.MaxFilter(3))
  im=im.copy();n=np.asarray(im).copy();n[...,3]=np.minimum(n[...,3],np.asarray(k));return Image.fromarray(n)
f=Image.open('gera-bf-figuras/folha.png').convert('RGB');W,H=f.size
for i,n in enumerate('jqk'):salva(justo(inteira(solta(f.crop((i*W//3,0,(i+1)*W//3,H))))),'fig-'+n,340)
