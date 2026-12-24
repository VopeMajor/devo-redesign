# monta a corrida da Ema e do Tatu em 8 quadros, com as mesmas peças em todos: corpo, pés, mãos e relógio. Pernas são tubos de tinta.
import sys,math
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
src=open('recorta-fuga.py',encoding='utf8').read();exec(src[:src.index("P=['a'")])
TIN=(16,15,13,255);CRE=(253,241,206,255);LON=(216,204,165,255)
def soltas(arq,minimo=1500):
  c,L=pecas(Image.open(arq).convert('RGB'),minimo,3);R=[]
  for b in L:
    t=np.asarray(c).copy();t[...,3]=np.minimum(t[...,3],np.asarray(b[4]));R.append((b[:4],justo(Image.fromarray(t).crop((max(0,b[0]-4),max(0,b[1]-4),b[2]+4,b[3]+4)))))
  return R
def escala(i,k,reforco=0): # encolhe e engrossa o contorno para casar com o do corpo
  i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS)
  if not reforco:return i
  p=reforco+2;f=Image.new('RGBA',(i.width+2*p,i.height+2*p));f.alpha_composite(i,(p,p));a=f.getchannel('A');g=a.filter(ImageFilter.MaxFilter(2*reforco+1)).filter(ImageFilter.GaussianBlur(.6));o=Image.new('RGBA',f.size,TIN);o.putalpha(g);o.alpha_composite(f);return o
def tom(i,k):
  a=np.asarray(i).astype(float).copy();a[...,:3]*=np.array(k[:3]);return Image.fromarray(a.clip(0,255).astype('uint8'))
Q=2 # desenha as pernas com o dobro do tamanho e reduz, para o traço ficar liso
class Tela:
  def __init__(s,w,h):s.i=Image.new('RGBA',(w,h))
  def tubo(s,P,l,cor=CRE,o=9): # traço grosso com contorno
    m=Image.new('RGBA',(s.i.width*Q,s.i.height*Q));d=ImageDraw.Draw(m)
    for w,c in((l,TIN),(l-2*o,cor)):
      for a,b in zip(P,P[1:]):d.line([a[0]*Q,a[1]*Q,b[0]*Q,b[1]*Q],fill=c,width=round(w*Q))
      for x,y in P:r=w/2;d.ellipse([(x-r)*Q,(y-r)*Q,(x+r)*Q,(y+r)*Q],fill=c)
    s.i.alpha_composite(m.resize(s.i.size,Image.LANCZOS))
  def poe(s,i,x,y,ax,ay,g=0): # encaixa a âncora (ax,ay em pixels da peça) no ponto x,y e gira em volta dela
    if g:
      n=2*max(i.size)+4;c=Image.new('RGBA',(n,n));c.alpha_composite(i,(round(n/2-ax),round(n/2-ay)));i=c.rotate(-g,Image.BICUBIC);ax=ay=n/2
    X,Y=round(x-ax),round(y-ay);i=i.crop((max(0,-X),max(0,-Y),i.width,i.height));s.i.alpha_composite(i,(max(0,X),max(0,Y)))
def ik(h,p,a,b,s=1): # joelho para a frente
  dx,dy=p[0]-h[0],p[1]-h[1];d=min(math.hypot(dx,dy),a+b-.5) or 1;t=math.atan2(dy,dx);A=math.acos(max(-1,min(1,(a*a+d*d-b*b)/(2*a*d))));k=(h[0]+a*math.cos(t-A*s),h[1]+a*math.sin(t-A*s));e=(h[0]+d*math.cos(t),h[1]+d*math.sin(t));return k,e
def onda(i,caixa,amp,fase,eixo): # balança uma parte presa num lado: lenço, pescoço
  a=np.asarray(i).copy();x0,y0,x1,y1=caixa;r=a[y0:y1,x0:x1].copy();h,w=r.shape[:2]
  yy,xx=np.mgrid[0:h,0:w].astype(float)
  if eixo=='x':k=(w-xx)/w*np.minimum(1,(h-1-yy)/45);sy=yy-amp*k*np.sin(fase+k*2.6);sx=xx
  else:k=(h-yy)/h;sx=xx-amp*k*k*np.sin(fase)*np.minimum(1,xx/70);sy=yy
  X=np.clip(sx,0,w-1.001);Y=np.clip(sy,0,h-1.001);ix,iy=X.astype(int),Y.astype(int);fx,fy=(X-ix)[...,None],(Y-iy)[...,None];p=r.astype(float);p[...,:3]*=p[...,3:]/255
  f=lambda dy,dx:p[np.minimum(iy+dy,h-1),np.minimum(ix+dx,w-1)]
  o=(f(0,0)*(1-fx)+f(0,1)*fx)*(1-fy)+(f(1,0)*(1-fx)+f(1,1)*fx)*fy;fora=(sx<0)|(sx>w-1)|(sy<0)|(sy>h-1);o[fora]=0;al=o[...,3:]/255;o[...,:3]=np.where(al>0,o[...,:3]/np.maximum(al,1e-3),0);a[y0:y1,x0:x1]=o.clip(0,255).astype('uint8');return Image.fromarray(a)
# passada: (x à frente do quadril, altura do pé, giro, pé) · 0 contato, 1 apoio, 2 passa, 3 empurra, 4 solta, 5 recolhe, 6 passa no ar, 7 alcança
def ciclo(cfg):
  B=cfg['corpo'];W,H=cfg['tela'];out=[]
  for f in range(8):
    t=Tela(W,H);g4=f%4;bob=cfg['bob'][g4];gi=cfg['gira'][g4];bx,by=cfg['pos'];by-=bob
    def perna(i,longe):
      x,up,g,pe=cfg['passo'][i];hx,hy=cfg['quadril'][1 if longe else 0];h=(hx,hy-bob);p=(cfg['quadril'][0][0]+x,cfg['chao']-up-cfg['torn']);k,e=ik(h,p,*cfg['osso']);cor=cfg['cores'][1 if longe else 0];t.tubo([h,k,e],cfg['grosso'],cor,cfg['traco'])
      if cfg.get('joelho'):t.tubo([k,(k[0]+.1,k[1])],cfg['joelho'],cor,cfg['traco']);t.tubo([h,k],cfg['grosso']-2*cfg['traco'],cor,0);t.tubo([k,e],cfg['grosso']-2*cfg['traco'],cor,0)
      P,ax,ay=cfg['pes'][pe];t.poe(tom(P,(.855,.845,.8,1)) if longe else P,e[0],e[1],ax,ay,g);w=cfg['grosso']-2*cfg['traco'];u=math.hypot(e[0]-k[0],e[1]-k[1]) or 1;t.tubo([(e[0]-(e[0]-k[0])/u*16,e[1]-(e[1]-k[1])/u*16),e],w,cor,0)
    def braco(i,longe):
      x,y,g=cfg['braco'][i];ox,oy=cfg['ombro'][1 if longe else 0];o=(ox,oy-bob);p=(ox+x,oy+y-bob);k,e=ik(o,p,*cfg['ossob'],-1);cor=cfg['cores'][1 if longe else 0];t.tubo([o,k,e],cfg['grossob'],cor,cfg['traco']);P,ax,ay=cfg['mao'];t.poe(tom(P,(.855,.845,.8,1)) if longe else P,e[0],e[1],ax,ay,g);u=math.hypot(e[0]-k[0],e[1]-k[1]) or 1;t.tubo([(e[0]-(e[0]-k[0])/u*14,e[1]-(e[1]-k[1])/u*14),e],cfg['grossob']-2*cfg['traco'],cor,0)
    if 'braco' in cfg:braco((f+4)%8,True)
    perna((f+4)%8,True)
    if cfg.get('atras'):perna(f,False)
    c=cfg['balanca'](B,f);cx,cy=cfg['giro'];t.poe(c,bx+cx,by+cy,cx,cy,gi)
    if 'relogio' in cfg:P,ax,ay,x,y=cfg['relogio'];t.poe(P,x,y-bob,ax,ay,14*math.sin(f/8*2*math.pi*2+.6))
    if not cfg.get('atras'):perna(f,False)
    if 'braco' in cfg:braco(f,False)
    if 'capa' in cfg:c=cfg['balanca'](cfg['capa'],f);t.poe(c,bx+cx,by+cy,cx,cy,gi)
    out.append(t.i)
  return out
def guarda(L,pre,alt,chao):
  bb=[i.getbbox() for i in L];x0,y0,x1,y1=min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),chao+13;k=alt/(y1-y0);R=[]
  for f,i in enumerate(L):j=i.crop((x0,y0,x1,y1));j=j.resize((round(j.width*k),round(j.height*k)),Image.LANCZOS);R.append(j);j.save(O+pre+str(f)+'.webp',quality=92,method=6)
  print(pre,R[0].size);return R
def prancha(R,arq):
  w,h=R[0].size;c=Image.new('RGB',(w*4,h*2),(120,135,70))
  for f,i in enumerate(R):c.paste(i,((f%4)*w,(f//4)*h),i)
  ImageDraw.Draw(c).line((0,h-3,c.width,h-3),fill=(40,50,20),width=2);c.save(arq)
if __name__=='__main__':
  S=sys.argv[1]
  E=sorted(soltas('gera-fu-partes-ema/folha.png'),key=lambda p:-p[1].width*p[1].height);corpo=E[0][1];pes=sorted(E[1:4],key=lambda p:p[0][1]);print('ema',corpo.size,[p[1].size for p in pes]);k=.68
  F=[escala(p[1].crop((0,40,p[1].width,p[1].height)),k,2) for p in pes];an=lambda i,fx:(i,i.width*fx,9)
  ema=dict(cores=(CRE,LON),corpo=corpo,tela=(1400,1300),pos=(300,60),giro=(400,620),chao=1230,torn=0,quadril=[(660,800),(735,790)],osso=(185,235),grosso=57,traco=9,joelho=74,atras=True,bob=[6,-34,4,30],gira=[2,4,0,-3],
    pes={'flat':an(F[0],.289),'push':an(F[1],.346),'air':an(F[2],.293)},
    passo=[(300,86,-34,'flat'),(170,F[0].height-14,0,'flat'),(0,F[0].height-14,0,'flat'),(-170,F[1].height-16,0,'push'),(-330,150,52,'air'),(-270,270,78,'air'),(-10,255,44,'air'),(210,190,-8,'air')],
    balanca=lambda B,f:onda(onda(B,(396,0,B.width,440),16,f/8*2*math.pi*2+1,'y'),(110,190,356,334),20,-f/8*2*math.pi*2,'x'))
  # a mesma corrida com a cabeça virada para trás, para quando a tinta está perto
  B0=sorted(soltas('gera-fu-ema-olha2/folha.png'),key=lambda p:-p[1].width*p[1].height)[0][1]
  def cx(i):
    a=np.asarray(i).astype(int);m=(a[...,3]>200)&(a[...,0]-a[...,1]>90)&(a[...,1]>45);ys,xs=np.where(m);return np.percentile(xs,1),np.percentile(ys,3),np.percentile(xs,97),np.percentile(ys,99.5)
  a0,a1=cx(corpo),cx(B0);k2=(a0[2]-a0[0])/(a1[2]-a1[0]);B1=B0.resize((round(B0.width*k2),round(B0.height*k2)),Image.LANCZOS);dx,dy=round(a0[0]-a1[0]*k2),round(a0[3]-a1[3]*k2);print('olha',k2,dx,dy);px,py=max(0,-dx),max(0,-dy)
  CV=Image.new('RGBA',(max(corpo.width,B1.width+dx)+px+30,max(corpo.height,B1.height+dy)+py));CV.alpha_composite(B1,(dx+px,dy+py));CV.save(S+'/olha-corpo.png')
  o2=dict(ema,corpo=CV,pos=(300-px,60-py),giro=(400+px,620+py),balanca=lambda B,f:B)
  z=(np.asarray(CV)[...,3]>0).argmax();R2=ciclo(o2);R=guarda(ciclo(ema)+R2,'em-t',560,1230)
  for q in range(8):os.replace(O+f'em-t{q}.webp',O+f'em-r{q}.webp');os.replace(O+f'em-t{q+8}.webp',O+f'em-o{q}.webp')
  prancha(R[:8],S+'/ema.png');prancha(R[8:],S+'/ema-o.png')
  T=sorted(soltas('gera-fu-partes-tatu/folha.png',600),key=lambda p:-p[1].width*p[1].height);corpo=T[0][1];g={n:next(p[1] for p in T[1:] if (p[0][0]>1280)==d and (p[0][1]>500)==b) for n,d,b in(('flat',0,0),('push',1,0),('mao',0,1),('rel',1,1))};print('tatu',corpo.size)
  # o casco volta por cima das coxas e dos ombros: é o corpo sem a barriga
  a=np.asarray(corpo).copy();s=(480,500);cb=tuple(int(v) for v in np.median(a[490:510,470:490,:3].reshape(-1,3),0));print('barriga',cb)
  d=(np.abs(a[...,:3].astype(int)-cb).max(2)<46)&(a[...,3]>200);m=Image.fromarray((d*255).astype('uint8')).convert('L');ImageDraw.floodfill(m,s,128);bar=np.asarray(m)==128;bar=np.asarray(Image.fromarray((bar*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)))>0;yy=np.arange(a.shape[0])[:,None]
  base=np.where(bar.any(0),a.shape[0]-1-bar[::-1].argmax(0),10**6);capa=a.copy();capa[bar|(yy>base[None]-3),3]=0;xs=np.where(bar.any(0))[0];capa[440:,xs.min()-14:xs.max()+16][...,3]=np.where(np.arange(440,a.shape[0])[:,None]>np.minimum(np.where(bar.any(0),base,0)[xs.min()-14:xs.max()+16],10**6)*0+500,0,capa[440:,xs.min()-14:xs.max()+16][...,3]);capa=Image.fromarray(capa);CT=(*cb,255);LT=tuple(int(v*w) for v,w in zip(cb,(.855,.845,.8)))+(255,)
  k=.86;F={n:escala(i,.62 if n=='rel' else k,2 if n=='rel' else 1) for n,i in g.items()};an=lambda i,fx,fy=12:(i,i.width*fx,fy)
  tatu=dict(cores=(CT,LT),capa=capa,corpo=corpo,tela=(1300,900),pos=(150,40),giro=(420,480),chao=790,torn=0,quadril=[(470,500),(560,500)],osso=(135,120),grosso=84,traco=9,atras=False,bob=[4,-22,4,20],gira=[1,3,0,-2],
    pes={'flat':an(F['flat'],.3),'push':an(F['push'],.36),'air':an(F['push'],.36)},
    passo=[(165,F['flat'].height+22,-24,'flat'),(95,F['flat'].height-14,0,'flat'),(0,F['flat'].height-14,0,'flat'),(-110,F['push'].height-16,0,'push'),(-205,165,34,'air'),(-190,215,56,'air'),(-20,205,26,'air'),(120,190,-6,'air')],
    ombro=[(740,440),(810,440)],ossob=(84,74),grossob=62,mao=(F['mao'],12,F['mao'].height*.4),
    braco=[(-84,84,48),(-44,98,34),(24,104,18),(78,98,-2),(108,78,-16),(92,88,-8),(34,104,14),(-40,96,38)],
    relogio=(F['rel'],F['rel'].width*.52,8,820,540),
    balanca=lambda B,f:onda(B,(0,390,215,B.height),16,f/8*2*math.pi*2,'x'))
  R=guarda(ciclo(tatu),'ta-r',330,790);prancha(R,S+'/tatu.png')
