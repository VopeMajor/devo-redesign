# recorta as artes da Fuga da Tinta para sistema/img-jogos/fu-*.webp
import re,os
from PIL import Image,ImageFilter,ImageDraw
import numpy as np
src=open('recorta-blefe.py',encoding='utf8').read();exec(src[src.index('def solta'):src.index('def salva')])
O='../sistema/img-jogos/fu-'
def salva(i,n,lado=0,q=90):
  if lado:i.thumbnail((lado,lado),Image.LANCZOS)
  i.save(O+n+'.webp',quality=q,method=6);print(n,i.size,end=' · ')
def pecas(f,minimo=1500,junta=9,k=4):
  # acha cada desenho solto na folha e devolve as caixas, em ordem de leitura
  c=solta(f);a=c.getchannel('A').point(lambda v:255*(v>60)).filter(ImageFilter.MaxFilter(junta)).resize((f.width//k,f.height//k)).point(lambda v:255*(v>40));L=[]
  while True:
    p=np.argwhere(np.asarray(a)==255)
    if not len(p):break
    y,x=p[0];ImageDraw.floodfill(a,(int(x),int(y)),128);m=np.asarray(a)==128;ys,xs=np.where(m)
    if m.sum()*k*k>minimo:L.append((xs.min()*k,ys.min()*k,(xs.max()+1)*k,(ys.max()+1)*k,Image.fromarray((m*255).astype('uint8')).resize(f.size)))
    a=a.point(lambda v:0 if v==128 else v)
  return c,L
def semgrade(f,cols,rows): # a folha do Tatu veio com linhas entre os quadros
  d=ImageDraw.Draw(f)
  for i in range(cols+1):x=round(i*f.width/cols);d.rectangle((x-4,0,x+4,f.height),fill=(255,0,255))
  for i in range(rows+1):y=round(i*f.height/rows);d.rectangle((0,y-4,f.width,y+4),fill=(255,0,255))
  return f
def folha(arq,cols,rows,nomes,pre,lado=0,junta=9,k=4):
  f=Image.open(arq).convert('RGB');f=semgrade(f,cols,rows) if 'tatu' in arq else f;c,L=pecas(f,1500 if k==4 else 200,junta,k);cel={}
  for b in L:
    i=int((b[1]+b[3])/2//(f.height/rows))*cols+int((b[0]+b[2])/2//(f.width/cols));cel.setdefault(i,[]).append(b)
  for i,n in enumerate(nomes):
    if i not in cel:print('FALTA',n);continue
    B=cel[i];m=np.max([np.asarray(b[4]) for b in B],0);t=np.asarray(c).copy();t[...,3]=np.minimum(t[...,3],m);x0,y0,x1,y1=min(b[0] for b in B),min(b[1] for b in B),max(b[2] for b in B),max(b[3] for b in B)
    salva(justo(Image.fromarray(t).crop((max(0,x0-4),max(0,y0-4),x1+4,y1+4))),pre+n,lado)
P=['a','b','c','d','pula','desliza','tropeca','olha']
folha('gera-fu-ema4/folha.png',4,2,P,'em-')
folha('gera-fu-tatu6/folha.png',4,2,P,'ta-')
folha('gera-fu-pecas2/folha.png',5,2,['papel','balde','lapis','ratoeira','banco','lampada','saco','frasco','casca','borrao'],'p-')
folha('gera-fu-hud2/folha.png',3,3,['pula','desliza','truque','ema','tatu','tinta','v1','v2','v3'],'b-',0,1,2)
for n in('ema','tatu'):Image.open(O+'b-'+n+'.webp').transpose(Image.FLIP_LEFT_RIGHT).save(O+'b-'+n+'.webp',quality=90,method=6) # olham para a frente da corrida
folha('gera-fu-hud3/folha.png',3,3,['pula','desliza','pronto','v1','v2','v3','sair','casca','borrao'],'b-',0,1,2)
z=np.asarray(Image.open(O+'b-pula.webp').convert('RGBA')).copy();vd=(z[...,1].astype(int)>z[...,0]+3)&(z[...,1].astype(int)>z[...,2]+22)&(z[...,:3].max(2)<165)&(z[...,3]>0);l=z[...,:3].max(2)/150.;z[vd,:3]=np.clip(np.stack([l*178,l*62,l*48],2)[vd],0,255);Image.fromarray(z).save(O+'b-pula.webp',quality=90,method=6) # lateral coral: coral = você
folha('gera-fu-frente/folha.png',4,2,['camera','cabide','cano','chamine','filme','correntes','fios','lampiao'],'f-')
folha('gera-fu-hud/folha.png',3,2,['x1','x2','x3','faixa','quadro','x4'],'b-')
for g,n in(('onda3','onda'),('onda-longe3','onda-longe')):
  c,L=pecas(Image.open(f'gera-fu-{g}/folha.png').convert('RGB'),1200,3);b=max(L,key=lambda b:(b[2]-b[0])*(b[3]-b[1]));t=np.asarray(c).copy();t[...,3]=np.minimum(t[...,3],np.asarray(b[4]));i=justo(Image.fromarray(t))
  if n=='onda': # a quarta mão fazia sinal de OK: troca pela garra da terceira, virada e um pouco menor
    m=i.crop((930,435,1262,655));m.paste((0,0,0,0),(0,0,125,48));m=m.transpose(Image.FLIP_TOP_BOTTOM);m=m.resize((round(m.width*.8),round(m.height*.8)),Image.LANCZOS)
    i.paste((0,0,0,0),(908,655,1200,858));i.alpha_composite(m,(904,714))
    # punho numa curva só, do braço até a garra
    al=np.asarray(i)[...,3]>128
    def beira(x,y):
      a=b=y
      while al[a-1,x]:a-=1
      while al[b+1,x]:b+=1
      return a,b
    x0,x1=893,952;a0,b0=beira(x0,770);a1,b1=beira(x1,770);q=4;P=[]
    for lado,(y0,y1) in enumerate(((a0,a1),(b0,b1))):
      L=[(x0+(x1-x0)*k/40,y0+(y1-y0)*(3*(k/40)**2-2*(k/40)**3)) for k in range(41)];P+=L if lado==0 else L[::-1]
    m=Image.new('L',((x1-x0+20)*q,200*q));ImageDraw.Draw(m).polygon([((x-x0+10)*q,(y-670)*q) for x,y in P],fill=255);m=m.resize((x1-x0+20,200),Image.LANCZOS)
    i.paste((0,0,0,0),(x0,672,x1,850));i.alpha_composite(Image.merge('RGBA',[Image.new('L',m.size,v) for v in(16,15,13)]+[m]),(x0-10,670))
    # a mão que aponta volta a ter os dedos dobrados, da folha anterior
    c2,L2=pecas(Image.open('gera-fu-onda2/folha.png').convert('RGB'),1200,3);b2=max(L2,key=lambda b:(b[2]-b[0])*(b[3]-b[1]));t2=np.asarray(c2).copy();t2[...,3]=np.minimum(t2[...,3],np.asarray(b2[4]));v=justo(Image.fromarray(t2));
    for cx in((868,325,1030,500),(1030,325,1145,400)):i.paste(v.crop(cx),cx[:2])
    b1=np.asarray(i).copy();tom=tuple(int(v) for v in np.median(b1[762:790,845:885,:3].reshape(-1,3),0)) # brilho do braço termina em ponta
    for x in range(846,900):
      ys=[y for y in range(742,800) if b1[y,x,3]>200 and b1[y,x,:3].max()>60]
      if ys:
        c0=(ys[0]+ys[-1])/2;h=(ys[-1]-ys[0]+1)/2*max(0,1-(x-846)/42)
        for y in ys:
          if abs(y-c0)>h:b1[y,x,:3]=tom
    i=Image.fromarray(b1)
    n1=np.asarray(i).copy() # pontinhos marrons entre os dedos
    for x,y in((1139,561),(1073,790)):
      w=n1[y-14:y+14,x-14:x+14];l=w[...,:3].max(2);w[(l>30)&(l<205)&(w[...,3]>0),:3]=(16,15,13)
    i=Image.fromarray(n1)
  if n=='onda-longe':i=i.crop((6,6,i.width,i.height-6)) # sem o fio verde nas bordas cortadas
  salva(i,n)
ch=Image.open('gera-fu-chaos2/folha.png').convert('RGB') if os.path.exists('gera-fu-chaos2/folha.png') else None
for k,n in enumerate(('estudio','canos','telhado')):
  a=f'gera-fu-{n}-l'+('' if n=='telhado' else '2')+'/folha.png'
  if os.path.exists(a):
    f=Image.open(a).convert('RGB');h=f.height//2;g=Image.new('RGB',(f.width*2,h-4));g.paste(f.crop((0,0,f.width,h-4)),(0,0));b2=f.crop((0,h+4,f.width,h*2));A1=np.asarray(f.crop((0,0,f.width,h-4)).convert('L')).astype(float);B1=np.asarray(b2.convert('L')).astype(float)
    # as duas metades vêm com rodapé e mureta em alturas um pouco diferentes: mede dos dois lados e inclina a segunda até encaixar
    def passo(a,b):
      pa,pb=np.gradient(a[330:].mean(1)),np.gradient(b[330:].mean(1));L=[(np.corrcoef(pa[40:-40],np.roll(pb,s)[40:-40])[0,1],s) for s in range(-34,35)];return max(L)
    e,d=passo(A1[:,-60:],B1[:,:60]),passo(A1[:,:60],B1[:,-60:]);print('emenda',n,e,d)
    if n!='telhado':
      B2=np.asarray(b2);x=np.arange(f.width);s=e[1]+(d[1]-e[1])*x/(f.width-1);yy=np.clip(np.arange(h-4)[:,None]-s[None],0,h-5.001);y0=yy.astype(int);w=(yy-y0)[...,None];b2=Image.fromarray((B2[y0,x]*(1-w)+B2[np.minimum(y0+1,h-5),x]*w).astype('uint8'))
    g.paste(b2,(f.width,0));a=np.asarray(g).astype(float);W=f.width;B=90 # iguala a luz dos dois lados de cada emenda, bem devagar
    for x in(W,0):
      e=a[:,(x-14)%(2*W):(x-14)%(2*W)+14].mean((1));d=a[:,x:x+14].mean((1));dif=(d-e)/2;nu=np.ones(61)/61;dif=np.stack([np.convolve(np.pad(dif[:,c],30,'edge'),nu,'valid') for c in range(3)],1)
      for j in range(B*4):
        s=.5+.5*np.cos(np.pi*j/(B*4));a[:,(x+j)%(2*W)]-=dif*s;a[:,(x-1-j)%(2*W)]+=dif*s
    if n=='telhado': # céu e telhas: dissolve um lado no outro em volta da emenda
      F=84;o=a.copy()
      for x in(W,0):
        for j in range(-F,F):
          w=.5+.5*np.sin(np.pi*j/(2*F));e,d=o[:,(x-1-abs(j) if j>=0 else x+j)%(2*W)],o[:,(x+j if j>=0 else x-1-j)%(2*W)];a[:,(x+j)%(2*W)]=e*(1-w)+d*w
    g=Image.fromarray(a.clip(0,255).astype('uint8'));g=g.crop((0,30,g.width,g.height));salva(g,n,q=86)
  if ch:h=ch.height/3;salva(ch.crop((0,round(k*h)+4,ch.width,round((k+1)*h)-4)),'chao-'+n,q=86)

# construção: fim de partida, perigos novos, emblema da Sala
folha('gera-fu-fim-ema2/folha.png',2,2,['pronta','vence1','vence2','pega'],'em-')
folha('gera-fu-fim-tatu/folha.png',2,2,['pronta','vence1','vence2','pega'],'ta-',0,25)
folha('gera-fu-perigos2/folha.png',5,2,['registro','cano','caixa','chamine','antena','gancho','cotovelo','varal','placa','refletor'],'p-',0,5)
if os.path.exists('gera-fu-efeitos/folha.png'):folha('gera-fu-efeitos/folha.png',4,3,['po1','po2','bate','estrelas','coroa','respingo','gotas','brilho','olhos','olhos2','olhos3','suor'],'e-',0,5,2)
i=justo(solta(Image.open('gera-fu-sala/folha.png').convert('RGB')));i.thumbnail((640,440),Image.LANCZOS);i.save('../sistema/img-jogos/tinteiro.webp',quality=90,method=6);print('tinteiro',i.size)

# rodada dos críticos: mão que segura o papel, borrão com brilho, raios do frasco, bolha, seta e a película da troca de lugar
folha('gera-fu-extras/folha.png',3,2,['mao','borrao','raios','bolha','bolha2','seta'],'x-',0,13)
for a,b in(('x-borrao','p-borrao'),('x-raios','e-raios'),('x-bolha','e-bolha'),('x-bolha2','e-bolha2'),('x-seta','e-seta')):os.replace(O+a+'.webp',O+b+'.webp')
f=Image.open('gera-fu-filme/folha.png').convert('RGB');c=solta(f);b=c.getchannel('A').getbbox();c=c.crop((0,b[1]+6,f.width,b[3]-6));k=Image.new('RGBA',c.size,(16,15,13,255));k.alpha_composite(c);salva(k.convert('RGB'),'filme',0,88)
