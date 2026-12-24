# peças da câmera por trás, tiradas das imagens de conceito: gosma escolhida pelo dono, corpo da Ema de costas + cabeça aprovada, Tatu
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
src=open('recorta-fuga.py',encoding='utf8').read();exec(src[:src.index("P=['a'")])
S="C:/Users/blake/AppData/Local/Temp/claude/7c1b9ae035c398c1/b43edac3-fbe5-4915-aa6e-f94c7106d31e/scratchpad/"
TIN=(16,15,13)
def img(m):return Image.fromarray((m*255).astype('uint8')).copy()
def ar(i):return np.asarray(i)>127
def liga(m,sementes): # pedaço ligado às sementes
  i=img(m)
  for p in sementes:
    if i.getpixel(p)==255:ImageDraw.floodfill(i,p,128)
  return np.asarray(i)==128
def cores(a):
  a=a.astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
  return {'coral':(r>190)&(r-g>80),'creme':(r>205)&(g>190)&(b>140),'lenco':(r>135)&(g>140)&(b<110)&(r-b>70),'preto':a.max(2)<44}
def refaz(a,m,o=7,q=3,suave=1.4): # áreas de cor + contorno preto igual em volta, em tamanho triplo para sair liso
  h,w=m.shape;M=img(m).resize((w*q,h*q),Image.LANCZOS).filter(ImageFilter.GaussianBlur(suave*q)).point(lambda v:255*(v>127));f=M
  r=o*q;f=M.filter(ImageFilter.GaussianBlur(r*.62)).point(lambda v:255*(v>18)).filter(ImageFilter.GaussianBlur(q*.8)).resize((w,h),Image.LANCZOS);M=M.filter(ImageFilter.GaussianBlur(q*.5)).resize((w,h),Image.LANCZOS)
  # a cor é espalhada para fora antes de aplicar a máscara, para não ficar borda suja
  c=np.asarray(a).astype(float);k=m.copy();
  c2=c.copy();c2[~k]=0;n=k.astype(float)
  C=np.stack([np.asarray(Image.fromarray(c2[...,j].astype('float32')).filter(ImageFilter.BoxBlur(3))) if False else c2[...,j] for j in range(3)],2)
  t=Image.new('RGBA',(w,h),TIN+(0,));t.putalpha(f);o_=np.asarray(t).astype(float).copy();o_[...,:3]=TIN;al=np.asarray(M).astype(float)[...,None]/255
  o_[...,:3]=o_[...,:3]*(1-al)+np.where(k[...,None],c,np.array(TIN))*al;return Image.fromarray(o_.clip(0,255).astype('uint8'))
# ---- gosma
P=Image.open('gera-fu-sub-perigo2/folha.png').convert('RGB');a=np.asarray(P);y0=930;b=a[y0:].copy();pr=b.astype(int).max(2)<48
ab=ar(img(pr).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(11)))&pr
fino=ar(img(pr).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5)))&pr
for x0,y0,x1,y1 in((484,40,560,135),):ab[y0:y1,x0:x1]|=fino[y0:y1,x0:x1]
ab[:125,:440]=False # pes e sombra da Ema
co=liga(ab,[(20,590),(500,590),(700,590)]);co=ar(img(co).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3)))
fi=img(~co)
for x in range(0,1024,8):
  if fi.getpixel((x,0))==255:ImageDraw.floodfill(fi,(x,0),128)
for y in range(0,330,8):
  if fi.getpixel((1023,y))==255:ImageDraw.floodfill(fi,(1023,y),128)
todo=np.asarray(fi)!=128
A=img(todo).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v:int(np.clip((v-100)*3,0,255)))
g=b.copy();g[(g.astype(int).max(2)<70)]=TIN;beira=todo&~ar(img(todo).filter(ImageFilter.MinFilter(9)));beira[-9:]=False;beira[:,:7]=False;beira[:,-7:]=False;g[beira]=TIN;G=Image.fromarray(g).convert('RGBA');G.putalpha(A);G.save(S+'gosma.png')
# ---- Ema de costas
def corpo(arq,cx,corta,sem=()):
  i=Image.open(arq).convert('RGB').crop(cx);a=np.asarray(i);c=cores(a);m=c['coral']|c['creme']|c['lenco'];m=ar(img(m).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)));m[:corta[1]][:, corta[0]:corta[2]]&=False
  for x0,y0,x1,y1 in sem:m[y0:y1,x0:x1]=False
  return i,a,m

# corpo: tudo o que o contorno fecha na Ema do 1o conceito (fora cabeca, sapato e sombra)
i=Image.open('gera-fu-sub-pe/folha.png').convert('RGB').crop((350,880,670,1530));a=np.asarray(i).copy()
esc=a.astype(int).max(2)<95;fl=img(~ar(img(esc).filter(ImageFilter.MaxFilter(3))))
for x in range(0,320,5):
  for y in (0,649):
    if fl.getpixel((x,y))==255:ImageDraw.floodfill(fl,(x,y),128)
for y in range(0,650,5):
  for x in (0,319):
    if fl.getpixel((x,y))==255:ImageDraw.floodfill(fl,(x,y),128)
m=(np.asarray(fl)==255);m=ar(img(m).filter(ImageFilter.MaxFilter(3)))
m[:176]=False;m[:232,146:]&=(cores(a)['lenco'])[:232,146:];m[405:560,150:260]&=cores(a)['coral'][405:560,150:260];m[565:,120:]=False
a[(a[...,0]>200)&(a[...,1]>185)&(a[...,2]>130)]=(255,236,190)
mp=np.zeros_like(m);mp[545:,:135]=m[545:,:135];mp[545:565,84:112]=False;PL=refaz(a,mp,o=5);m[424:,85:]&=cores(a)['coral'][424:,85:];m[435:]=False
C=refaz(a,m,o=6);C.save(S+'ema-corpo.png')
F_=Image.open('gera-fu-tras-ema/folha.png').convert('RGB');K,L=pecas(F_,700,3)
def tira(poli):
  q=Image.new('L',K.size);ImageDraw.Draw(q).polygon(poli,fill=255);t=np.asarray(K).copy();t[...,3]=np.minimum(t[...,3],np.asarray(q));return justo(Image.fromarray(t))
def semroupa(i): # tira o lenco e a pena que vierem junto do pescoco
  t=np.asarray(i).copy();c=cores(t[...,:3]);r=ar(img((c['lenco']&(np.arange(t.shape[0])[:,None]>t.shape[0]*.6))|((c['coral'])&(np.arange(t.shape[0])[:,None]>t.shape[0]*.86))).filter(ImageFilter.MaxFilter(9)));t[...,3]=np.where(r,0,t[...,3]);return Image.fromarray(t)
c1=semroupa(tira([(405,15),(600,15),(600,185),(520,185),(478,214),(440,196),(478,150),(405,90)]))
c2=semroupa(tira([(1100,15),(1345,15),(1345,235),(1230,235),(1207,242),(1168,226),(1190,190),(1160,150),(1100,110)]))
pe=tira([(185,345),(254,345),(254,450),(185,450)])
t_=np.asarray(pe).copy();m_=cores(t_[...,:3])['creme']&(t_[...,3]>200);m_=ar(img(m_).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)));q_=np.zeros((t_.shape[0]+24,t_.shape[1]+24,3),'uint8');q_[12:-12,12:-12]=t_[...,:3];mm=np.zeros(q_.shape[:2],bool);mm[12:-12,12:-12]=m_;pe=justo(refaz(q_,mm,o=5))

def risco(cam,pts,w,o=5,q=3): # membro de borracha: creme com contorno
  L=Image.new('RGBA',(cam[0]*q,cam[1]*q));d=ImageDraw.Draw(L);P=[]
  n=len(pts)-1
  for k in range(61):
    t=k/60;B=[tuple(p) for p in pts]
    while len(B)>1:B=[(B[j][0]*(1-t)+B[j+1][0]*t,B[j][1]*(1-t)+B[j+1][1]*t) for j in range(len(B)-1)]
    P.append(B[0])
  for cor,r in ((TIN+(255,),w/2+o),((255,236,190,255),w/2)):
    for x,y in P:d.ellipse(((x-r)*q,(y-r)*q,(x+r)*q,(y+r)*q),fill=cor)
  return L.resize(cam,Image.LANCZOS)
def ema(cab,cx,cy,ang,pesc,topo,espelha=False,pe_=None,e=1.2,recorte=None):
  W,H=400,700;O=(40,40);T=Image.new('RGBA',(W,H));B=Image.new('RGBA',(W,H));B.paste(C,O)
  if espelha:B=B.transpose(Image.FLIP_LEFT_RIGHT)
  ox=(lambda x:W-1-x-O[0]) if espelha else (lambda x:x+O[0])
  def perna(q,j,t,lado): # numa peca so: primeiro todo o preto, depois todo o creme; o joelho e um calombo
    Q=4;L=Image.new('RGBA',(W*Q,H*Q));d=ImageDraw.Draw(L);P=[]
    c1_=((q[0]+j[0])/2+lado*5,(q[1]+j[1])/2-3);c2_=((j[0]+t[0])/2+lado*5,(j[1]+t[1])/2+2)
    for A_,B_,D_,r0,r1 in ((q,c1_,j,9.5,8.5),(j,c2_,t,8.5,8)):
      for k in range(81):
        u=k/80;x=A_[0]*(1-u)**2+2*B_[0]*u*(1-u)+D_[0]*u*u;y=A_[1]*(1-u)**2+2*B_[1]*u*(1-u)+D_[1]*u*u;P.append((x,y,r0+(r1-r0)*u))
    P.append((j[0]+lado*1.5,j[1],12.2))
    for o_,cor in ((5,TIN+(255,)),(0,(255,236,190,255))):
      for x,y,r in P:d.ellipse(((x-r-o_)*Q,(y-r-o_)*Q,(x+r+o_)*Q,(y+r+o_)*Q),fill=cor)
    T.alpha_composite(L.resize((W,H),Image.LANCZOS))
  O1=O[1];dd=1 if not espelha else -1
  # de tras: joelho para fora, canela dobrada, sola virada para nos
  p=pe.resize((round(pe.width*1.3),round(pe.height*1.3)),Image.LANCZOS).rotate(-8,expand=True,resample=Image.BICUBIC)
  if not espelha:p=p.transpose(Image.FLIP_LEFT_RIGHT)
  perna((ox(196),O1+400),(ox(248),O1+432),(ox(214),O1+466),1 if not espelha else -1);T.alpha_composite(p,(round(ox(224)-p.width/2),O1+446))
  # de apoio: passada para a frente, joelho dobrado
  f=justo(PL);f=f.transpose(Image.FLIP_LEFT_RIGHT) if not espelha else f.transpose(Image.FLIP_LEFT_RIGHT)
  f=f.transpose(Image.FLIP_LEFT_RIGHT) if espelha and False else f
  perna((ox(128),O1+405),(ox(98),O1+482),(ox(112),O1+562),-1 if not espelha else 1);tx=ox(112)
  T.alpha_composite(f,(round(tx-f.width*.22),O1+546));T.alpha_composite(risco((W,H),[(tx,O1+550),(tx,O1+572)],15,o=0));T.alpha_composite(risco((W,H),[(tx-3,O1+571),(tx+6,O1+573)],22,o=0))
  # pescoco e cabeca
  h=cab.resize((round(cab.width*e),round(cab.height*e)),Image.LANCZOS).rotate(ang,expand=True,resample=Image.BICUBIC)
  T.alpha_composite(risco((W,H),[(ox(165),O[1]+250),(ox(165)-34,O[1]+196),(cx+30,cy+82),(cx,cy+topo)],27));T.alpha_composite(B);T.alpha_composite(h,(round(cx-h.width*recorte[0]),round(cy-h.height*recorte[1])))
  return justo(T.rotate(-7,expand=True,resample=Image.BICUBIC))
def corta(i,poli):q=Image.new('L',i.size,255);ImageDraw.Draw(q).polygon(poli,fill=0);t=np.asarray(i).copy();t[...,3]=np.minimum(t[...,3],np.asarray(q));return Image.fromarray(t)
k1=corta(c1,[(0,118),(62,122),(84,140),(110,195),(0,195)]);k2=corta(c2,[(0,128),(62,130),(74,152),(84,221),(0,221)])
k2=corta(k2,[(66,150),(130,198),(130,221),(60,221)])
E1=ema(k1,212,146,7,10,30,recorte=(.46,.46));E2=ema(k2,212,138,7,-6,34,espelha=True,recorte=(.38,.42))
E1.save(S+'ema-1.png');E2.save(S+'ema-2.png')
c=Image.new('RGBA',(1500,720),(90,105,60,255));x=10
G2=G.crop((300,0,720,220)).resize((840,440))
for q in (E1,E2,PL,G2):c.alpha_composite(q,(x,10));x+=q.width+40
c.convert('RGB').save(S+'m.png')
