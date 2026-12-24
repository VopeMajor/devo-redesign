# junta as peças da corrida por trás em folhas leves (computador e "-m" para celular) e escreve sistema/telas/fuga-atlas.js
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1]+'/ft3/';A='../sistema/img-jogos/';LU=['estudio','canos','telhado'];J={}
def abre(n):return Image.open(S+n+'.png').convert('RGBA')
def velho(n):return Image.open(A+'fu-'+n+'.webp').convert('RGBA')
def pre(i,t): # reduz sem franja
  return i.resize(t,Image.LANCZOS)
def empacota(nome,L,W): # L: (nome, imagem, altura em unidades, ax, ay)
  L=sorted(L,key=lambda l:-l[1].height);x=y=3;hh=0;P=[]
  for n,i,u,ax,ay in L:
    if x+i.width+3>W:x=3;y+=hh+6;hh=0
    P.append((n,i,u,ax,ay,x,y));x+=i.width+6;hh=max(hh,i.height)
  H=(y+hh+3+3)//4*4;c=Image.new('RGBA',(W,H));q={}
  for n,i,u,ax,ay,x,y in P:c.paste(i,(x,y));q[n]=[x,y,i.width,i.height,round(u,1),round(ax,4),round(ay,4)]
  assert H<=4096,H
  c.save(A+f'fu3-{nome}.webp',quality=90,method=6,alpha_quality=95);c.resize((W*5//8,H*5//8),Image.LANCZOS).save(A+f'fu3-{nome}-m.webp',quality=88,method=6,alpha_quality=92);J[nome]={'w':W,'h':H,'q':q};print(nome,W,H)
# ---- gente
def coral(i): # o vermelho do Tatu vira o coral da paleta
  a=np.asarray(i.convert('RGBA')).astype(float).copy();r,g,b=a[...,0],a[...,1],a[...,2];m=(r-np.maximum(g,b)>45)&(abs(g-b)<40)&(b>g-14);k=np.where(m,r/240,0)[...,None];a[...,:3]=np.clip(a[...,:3]+k*(np.array((224,101,79))-np.array((240,74,84))),0,255);return Image.fromarray(a.astype('uint8'))
def iguala(i,quem): # as poses de fim ganham exatamente as mesmas cores das peças de corrida
  a=np.asarray(i).astype(float).copy();P=a[...,:3];DE=[(10,3,3),(248,104,94),(252,238,200),(226,190,62)] if quem=='em' else [(4,3,3),(180,188,68),(252,232,180),(240,70,80)];PA=[(16,14,12),(236,112,82),(255,236,190),(194,186,82)] if quem=='em' else [(16,14,12),(190,184,68),(255,236,190),(240,74,84)]
  A_=a[...,3]>220;r,g,b=P[...,0],P[...,1],P[...,2]
  for k,m in ((1,(r>200)&(g>60)&(g<150)&(b<130)) if quem=='em' else (0,A_&False),(3,(g>150)&(b<125)&(r<g+45)&(r>90)) if quem=='em' else (0,A_&False)):
    m=m&A_
    if m.sum()>400:DE[k]=tuple(np.median(P[m],0))
  W=[1/(((P-np.array(d))**2).sum(-1)+60)**1.5 for d in DE];t=sum(W);P+=sum((w/t)[...,None]*(np.array(b)-np.array(d)) for w,d,b in zip(W,DE,PA));esc=np.clip((96-P.max(-1))/30,0,1)[...,None];P[:]=P*(1-esc)+np.array((16,14,12))*esc;a[...,:3]=np.clip(P,0,255);i=Image.fromarray(a.astype('uint8'));return i if quem=='em' else coral(i)
def ponta(i): # onde o recorte encostou na beira da folha, fecha a ponta com tinta redonda
  a=np.asarray(i)[...,3]>120;m=10;o=Image.new('RGBA',(i.width+2*m,i.height+2*m),(16,14,12,0));o.paste(i,(m,m));q=Image.new('RGBA',(o.width*4,o.height*4),(16,14,12,0));d=ImageDraw.Draw(q);bx=Image.fromarray((a*255).astype('uint8')).getbbox()
  for eixo,k in((1,bx[0]),(1,bx[2]-1),(0,bx[1]),(0,bx[3]-1)):
    L=a[:,k] if eixo else a[k];v=np.flatnonzero(np.diff(np.concatenate(([0],L.astype(int),[0]))))
    for b,e in zip(v[::2],v[1::2]):
      if 7<e-b<60:
        c=(b+e)/2+m;r=(e-b)/2;h=3;p=k+m+.5;x=(p-h,c-r,p+h,c+r) if eixo else (c-r,p-h,c+r,p+h);d.ellipse([t*4 for t in x],fill=(16,14,12,255))
  r=Image.new('RGBA',o.size,(16,14,12,0));r.alpha_composite(q.resize(o.size,Image.LANCZOS));r.alpha_composite(o);return r
for n in('em-olha','em-vence1','em-vence2','ta-pula','ta-olha','ta-pega','ta-vence1','ta-vence2'): # versões avulsas para os papéis
  try:ponta(iguala(velho(n),n[:2])).save(A+f'fu3-{n}.webp',quality=90,method=6)
  except FileNotFoundError:print('sem',n)
G=[]
for n in('em-c1','em-c2','em-c3','em-c4','em-c5','em-corpo','em-pe','em-sola','ta-tronco','ta-costas','ta-bE','ta-bD','ta-pE','ta-pD','ta-susto','ta-bola'):i=coral(abre(n)) if n[0]=='t' else abre(n);G.append((n,i,i.height,.5,.985))
for n,m in(('em-pega',2.58),('em-vence1',2.766),('em-vence2',2.859),('em-olha',3.303),('ta-pega',2.091),('ta-vence1',2.256),('ta-vence2',2.264),('em-pronta',2.611)):i=iguala(velho(n),n[:2]);G.append((n,i,m*178,.5,.985))
co=abre('em-corpo');ma=Image.new('L',co.size,0);ImageDraw.Draw(ma).polygon([(0,92),(64,92),(76,118),(57,132),(50,146),(44,158),(40,176),(0,176)],fill=255);as_=np.asarray(co).copy();as_[...,3]=np.minimum(as_[...,3],np.asarray(ma));lb=Image.fromarray(((as_[...,3]>40)*255).astype('uint8')).copy();ImageDraw.floodfill(lb,(30,118),128);as_[...,3]=np.where(np.asarray(lb)==128,as_[...,3],0);as_=Image.fromarray(as_);as_=as_.crop(as_.getbbox());G.append(('em-asa',as_,as_.height,.9,.6))
dc=Image.new('L',(256,256));ImageDraw.Draw(dc).ellipse((4,4,252,252),fill=255);dc=dc.resize((64,64),Image.LANCZOS);db=Image.new('RGBA',(64,64),(255,255,255,0));db.putalpha(dc);G.append(('disco',db,64,.5,.5))
empacota('gente',G,2048)
# ---- coisas: perigos aprovados, efeitos, perigos altos, móveis e tubos
C=[];TAM=dict(papel=1.75,lapis=2.0,ratoeira=1.8,banco=1.75,balde=1.7,registro=1.85,cano=2.0,caixa=1.8,chamine=1.9,antena=1.9,casca=1.05,lampada=3.6,saco=3.45,refletor=3.1,gancho=3.5,cotovelo=3.1,varal=3.3,placa=3.1)
for n,m in TAM.items():
  i=velho('p-'+n);C.append(('casca' if n=='casca' else 'p-'+n,i,m*150,.5,.985))
C.append(('p-frasco',velho('p-frasco'),150,.5,.5));C.append(('p-borrao',velho('p-borrao'),500,.5,.5))
for n in('bate','brilho','bolha','bolha2','estrelas','gotas','olhos','olhos3','po1','po2','suor','respingo','raios'):C.append(('e-'+n,velho('e-'+n),200,.5,.5))
VB={}
for l in json.load(open(S+'moveis.json')):
  s=open(S+l+'.svg',encoding='utf8').read();vb=[float(v) for v in s.split('viewBox="')[1].split('"')[0].split()];i=abre(l);k=.78 if l[0]=='m' else .6 if vb[3]<1200 else .5;pend=l in('d-lamp','d-fita','d-bob','d-gaiola','d-corrente','d-roupa');k=.75 if l in('d-placa','d-pombo','d-lamp','d-gaiola') else k
  i=pre(i,(round(vb[2]*k),round(vb[3]*k)));C.append((l,i,vb[3],-vb[0]/vb[2],-vb[1]/vb[3]))
def tubo(w,ct,cor,luz=None,h=32,listra=None): # corte de um cano de borracha: contorno, cor, contorno; borda macia
  q=4;i=Image.new('RGBA',(w*q,h),(16,15,13,0));d=ImageDraw.Draw(i);d.rectangle((q,0,w*q-q-1,h),fill=(16,15,13,255));b=round(w*q*ct);d.rectangle((b,0,w*q-b-1,h),fill=cor+(255,))
  if luz:d.rectangle((b+round(w*q*.09),0,b+round(w*q*.2),h),fill=luz+(255,))
  i=i.resize((w*q,h*q),Image.NEAREST)
  if listra:
    d=ImageDraw.Draw(i)
    for k in range(-1,3):y=k*h*q/2;d.line((b,y+w*q*.45,w*q-b,y),fill=(16,15,13,255),width=round(q*5))
  return i.resize((w,h),Image.LANCZOS)
for n,i in(('t-creme',tubo(54,.19,(255,236,190))),('t-viga',tubo(64,.15,(93,107,54),(122,138,72))),('t-anel',tubo(64,.13,(79,107,58),(138,159,74))),('t-corda',tubo(40,.2,(169,184,78),h=40,listra=1)),('t-ferro',tubo(40,.24,(138,148,80))),('t-fio',tubo(24,.44,(16,15,13))),('t-porta',tubo(72,.13,(143,154,84),(185,194,99)))):C.append((n,i,32,.5,.5))
s=Image.new('L',(256,256));ImageDraw.Draw(s).ellipse((6,6,250,250),fill=255);s=s.resize((96,96),Image.LANCZOS);so=Image.new('RGBA',(96,96),(18,24,14,0));so.putalpha(s);C.append(('sombra',so,96,.5,.5));C.append(('branco',Image.new('RGBA',(24,24),(255,255,255,255)),24,.5,.5))
empacota('coisas',C,2048)
# ---- lugares
for l in LU:
  i=abre('chao-'+l);i.convert('RGB').save(A+f'fu3-chao-{l}.webp',quality=86,method=6);i.resize((1024,1508),Image.LANCZOS).convert('RGB').save(A+f'fu3-chao-{l}-m.webp',quality=84,method=6)
  i=abre('parede-'+l);i=i if l=='telhado' else i.convert('RGB');i.save(A+f'fu3-parede-{l}.webp',quality=86,method=6);i.resize((1280,round(i.height*1280/i.width)),Image.LANCZOS).save(A+f'fu3-parede-{l}-m.webp',quality=84,method=6)
  if l!='telhado':i=abre('teto-'+l).convert('RGB');i.save(A+f'fu3-teto-{l}.webp',quality=84,method=6);i.resize((640,280),Image.LANCZOS).save(A+f'fu3-teto-{l}-m.webp',quality=82,method=6)
i=abre('ceu').convert('RGB');i.save(A+'fu3-ceu.webp',quality=88,method=6);i.resize((1024,640),Image.LANCZOS).save(A+'fu3-ceu-m.webp',quality=86,method=6)
# ---- a tinta: a escolhida pelo dono; no computador, com a ponta da onda
g=abre('gosma');g.save(A+'fu3-onda.webp',quality=90,method=6,alpha_quality=95);g.resize((768,round(g.height*.75)),Image.LANCZOS).save(A+'fu3-onda-m.webp',quality=88,method=6,alpha_quality=92);J['onda']={'w':g.width,'h':g.height}
try:
  w=abre('onda-pc');w.save(A+'fu3-onda-pc.webp',quality=90,method=6,alpha_quality=95);w.resize((w.width*5//8,w.height*5//8),Image.LANCZOS).save(A+'fu3-onda-pc-m.webp',quality=88,method=6,alpha_quality=92);J['onda-pc']={'w':w.width,'h':w.height}
  # abertura: a mesma criatura, com a volta da cabeça e as faixas completadas à esquerda e uma cauda de tinta
  E=230;q=4;o=Image.new('RGBA',((1700+E)*q,w.height*q),(16,14,12,0));d=ImageDraw.Draw(o);al=np.asarray(w)[...,3];y0=int(np.flatnonzero(al[:,1]>128)[0])
  def cu(P,n=30):
    L=[]
    for k in range(len(P)-1):
      a,b,c,e=P[max(0,k-1)],P[k],P[k+1],P[min(len(P)-1,k+2)]
      for j in range(n+1):
        r=j/n;L.append(tuple(.5*(2*b[t]+(c[t]-a[t])*r+(2*a[t]-5*b[t]+4*c[t]-e[t])*r*r+(3*b[t]-a[t]-3*c[t]+e[t])*r**3) for t in(0,1)))
    return L
  pt=lambda L:[((x+E)*q,y*q) for x,y in L]
  C_=cu([(60,y0-34),(3,y0),(-48,y0+42),(-82,y0+104),(-99,y0+178),(-104,y0+250),(-109,y0+312),(-122,y0+362),(-142,y0+396),(-160,680)]);d.polygon(pt(C_+[(16,680),(16,y0-6)]),fill=(16,14,12,255));a=np.asarray(w)
  fx_=Image.new('RGBA',o.size,(16,14,12,0));d=ImageDraw.Draw(fx_);d.rectangle([(E-2)*q,(y0+14)*q,(E+7)*q,680*q],fill=(16,14,12,255));d.rectangle([(E-2)*q,612*q,(E+26)*q,680*q],fill=(16,14,12,255));col=a[:,8,:3].astype(int);cl=(a[:,8,3]>200)&(np.arange(len(a))<440)&(col[:,1]>70);v=np.flatnonzero(np.diff(np.concatenate(([0],cl.astype(int),[0]))))
  for b,e in zip(v[::2],v[1::2]):
    if e-b<8:continue
    c=tuple(int(t) for t in np.median(col[b+2:e-2],0))+(255,);s=min(64,(e-b)*1.5);y=e+s*.75;print('faixa',b,e,c)
    d.polygon(pt(cu([(9,b),(-s*.5,b+s*.32),(-s,y)])+cu([(-s,y),(-s*.42,e+s*.3),(9,e)])),fill=c)
  o=o.resize((1700+E,w.height),Image.LANCZOS);ww=np.asarray(w.crop((0,0,1700,w.height))).copy();X_=np.arange(1700)[None,:];Y_=np.arange(w.height)[:,None];ww[...,3]=np.where((X_>1540)&(w.height-Y_>22*np.maximum(0,1610-X_)/70),0,ww[...,3]);ww[:,:3,3]=0;o.alpha_composite(Image.fromarray(ww),(E,0));o.alpha_composite(fx_.resize(o.size,Image.LANCZOS));o.resize((1158,round(w.height*1158/(1700+E))),Image.LANCZOS).save(A+'fu3-onda-abre.webp',quality=90,method=6,alpha_quality=95)
except FileNotFoundError:print('falta onda-pc')
J['onde']=json.load(open(S+'onde.json'))
open('../sistema/telas/fuga-atlas.js','w',encoding='utf8').write('/* gerado por jogos-arte/atlas-tras.py: [x, y, largura, altura, unidades, apoio x, apoio y] (640 unidades = a altura da Ema) */\nSIS.fugaAtlas='+json.dumps(J,separators=(',',':'))+';\n')
import os;print({k:sum(os.path.getsize(A+f) for f in os.listdir(A) if f.startswith('fu3-') and ('-m.webp' in f)==(k=='celular'))//1024 for k in('computador','celular')},'KB')
