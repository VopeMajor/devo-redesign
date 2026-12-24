# Living Chess em tinta: folhas magenta -> ../sistema/img-jogos/x*.webp   (python recorta-xadrez.py [pecas fx icones javali tab papel sala])
import numpy as np, os, sys, random
from PIL import Image, ImageFilter, ImageDraw, ImageChops
os.chdir(os.path.dirname(os.path.abspath(__file__)));O='../sistema/img-jogos/'
Q=sys.argv[1:] or ['pecas','fx','icones','olhos','javali','tab','papel','sala','tiras']
def chave(k):
  a=np.asarray(Image.open(f'gera-tx-{k}/folha.png').convert('RGB')).astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2]
  m=np.minimum(R,B)-G;mg=np.clip((m-20)/185,0,1);c=a.copy();bd=m>4
  c[...,0]=np.where(bd,np.clip(R-np.maximum(m,0),0,255),R);c[...,2]=np.where(bd,np.clip(B-np.maximum(m,0),0,255),B)
  return Image.fromarray(np.dstack([c,(1-mg)*255]).clip(0,255).astype(np.uint8),'RGBA')
def celas(im,cols,rows):
  A=np.asarray(im)[...,3];H,W=A.shape;vao=lambda v,p,d:p-d+int(np.median(np.where(v[p-d:p+d]==v[p-d:p+d].min())[0]))
  ys=[0]+[vao((A>60).sum(1),H*i//rows,H//(rows*5)) for i in range(1,rows)]+[H];L=[]
  for r in range(rows):
    col=(A[ys[r]:ys[r+1]]>60).sum(0);xs=[0]+[vao(col,W*i//cols,W//(cols*4)) for i in range(1,cols)]+[W]
    for i in range(cols):
      s=im.crop((xs[i],ys[r],xs[i+1],ys[r+1]));b=s.getchannel('A').point(lambda v:255*(v>60)).getbbox();L.append(s.crop(b))
  return L
def celasPecas(im,cols,rows,Z=4):
  # cada mancha de tinta vai inteira para a célula onde está o seu centro: um braço esticado não perde a mão na pose vizinha
  A=np.asarray(im)[...,3];H,W=A.shape;h,w=H//Z,W//Z;M=(A[:h*Z,:w*Z].reshape(h,Z,w,Z).max((1,3))>60);lb=np.full((h,w),-1,np.int32);C=[]
  for y,x in zip(*np.where(M)):
    if lb[y,x]>=0: continue
    n=len(C);f=[(y,x)];lb[y,x]=n;P=[]
    while f:
      a,b=f.pop();P.append((a,b))
      for c in range(max(0,a-1),min(h,a+2)):
        for d in range(max(0,b-1),min(w,b+2)):
          if M[c,d] and lb[c,d]<0: lb[c,d]=n;f.append((c,d))
    P=np.array(P);C.append((P,P[:,1].max()-P[:,1].min(),P[:,0].max()-P[:,0].min()))
  if any(c[1]>w/cols*1.5 or c[2]>h/rows*1.5 for c in C): print('  poses encostadas: corte simples');return celas(im,cols,rows)
  dono=np.full((h,w),-1,np.int32);G=[c for c in C if len(c[0])>(h*w)/(cols*rows)*.03]
  for P,_,_ in C:
    m=P.mean(0);g=min(G,key=lambda g:np.abs(g[0]-m).sum(1).min())[0].mean(0);dono[P[:,0],P[:,1]]=min(rows-1,int(g[0]*rows/h))*cols+min(cols-1,int(g[1]*cols/w))
  L=[]
  for i in range(cols*rows):
    k=Image.fromarray((dono==i).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(3)).resize((w*Z,h*Z),Image.NEAREST);q=Image.new('L',(W,H));q.paste(k);q=ImageChops.multiply(q,im.getchannel('A'));s=im.copy();s.putalpha(q);L.append(s.crop(q.point(lambda v:255*(v>60)).getbbox()))
  return L
def grava(im,n,q=86):
  im.save(O+n+'.webp',quality=q,method=6,alpha_quality=92);print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'KB')
def tinge(im,esc,cla):
  a=np.asarray(im).astype(np.float32);l=(a[...,:3]@[.3,.59,.11])/228;l=l.clip(0,1)[...,None];c=np.array(esc)*(1-l)+np.array(cla)*l
  return Image.fromarray(np.dstack([c,a[...,3]]).clip(0,255).astype(np.uint8),'RGBA')
def contorna(im,px=4,cor=(246,233,200)):
  A=im.getchannel('A').filter(ImageFilter.MaxFilter(px*2+1)).filter(ImageFilter.GaussianBlur(.8));b=Image.new('RGBA',im.size,cor+(0,));b.putalpha(A);b.alpha_composite(im);return b
if 'pecas' in Q:
  CW,CH,PE,ID=480,320,308,250;AT={}
  for F in (1,.45):
   at={c:Image.new('RGBA',(CW*4,CH*6)) for c in 'wb'}
   for l,k in enumerate(['k','q','b2','n2','r','p']):
     C=celasPecas(chave(k),4,2)
     for r,c in enumerate('wb'):
       z=ID/C[r*4].height
       for p in range(4):
         s=C[r*4+p]
         if k=='b2' and c=='w':  # traço do bispo é mais fino: engrossa e escurece para igualar à dama
           a=np.asarray(s).astype(np.float32).copy();m=np.asarray(Image.fromarray(a[...,:3].astype(np.uint8)).filter(ImageFilter.MinFilter(3))).astype(np.float32);a[...,:3]=(a[...,:3]*(1-.65*F)+m*.65*F);lz=(a[...,:3].max(2,keepdims=True)/246).clip(0,1);a[...,:3]*=lz**(.9*F);s=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
         s=s.resize((round(s.width*z),round(s.height*z)),Image.LANCZOS)
         q=Image.new('RGBA',(s.width+10,s.height+10));q.alpha_composite(s,(5,5));s=contorna(q,3,(20,16,12) if c=='w' else (246,233,200));s=s.crop(s.getchannel('A').point(lambda v:255*(v>40)).getbbox())
         A=np.asarray(s)[...,3]>120;h=A.shape[0]
         # o pé é o centro de apoio: a parte de baixo do corpo; no salto, o meio do corpo
         xs=np.where(A[int(h*.8):].any(0))[0];x=(xs.min()+xs.max())/2 if p in(0,2) else s.width/2
         X=round(CW/2-x)+CW*p;X=max(CW*p+2,min(X,CW*(p+1)-s.width-2));Y=PE-s.height
         if Y<0: s=s.crop((0,-Y,s.width,s.height));Y=0
         at[c].alpha_composite(s,(X,Y+CH*l))
   AT[F]=at
  for suf,(e1,c1,e2,c2) in {'':(None,)*4,'-glass':((74,40,16),(238,205,150),(58,30,12),(214,170,108)),'-matte':((44,14,12),(247,226,196),(104,20,16),(247,220,190))}.items():
    for c in 'wb':
      a,am=[AT[F][c] if not suf else tinge(AT[F][c],e1 if c=='w' else e2,c1 if c=='w' else c2) for F in (1,.45)]
      grava(a,f'xz-{c}{suf}',84);grava(am.resize((CW*4*7//10,CH*6*7//10),Image.LANCZOS),f'xz-{c}{suf}-m',84)
if 'fx' in Q:
  C=celas(chave('fx'),4,2);L=260;a=Image.new('RGBA',(L*4,L*2))
  for i,s in enumerate(C):
    z=min(1,(L-16)/max(s.size)) if i>3 else (L-16)/max(max(x.size) for x in C[:4])
    if i in(0,): z*=1.5
    if i in(1,2,3): z=(L-16)/max(s.size)
    s=s.resize((round(s.width*z),round(s.height*z)),Image.LANCZOS);t=Image.new('RGBA',(L,L));t.alpha_composite(s,((L-s.width)//2,(L-s.height)//2))
    if i not in(4,5): t=contorna(t,3)
    a.alpha_composite(t,(i%4*L,i//4*L))
  grava(a,'xz-fx');
if 'icones' in Q:
  for k,N,p,L in (('icones',['x','olho','lances','chat','ajustes','cima','bandeira','ampulheta'],'xi-',96),('reac',['fogo','caveira','coracao','choque','palmas','choro','coroa','suor'],'xr-',132)):
    for n,s in zip(N,celas(chave(k),4,2)):
      s.thumbnail((L,L),Image.LANCZOS);t=Image.new('RGBA',(L,L));t.alpha_composite(s,((L-s.width)//2,(L-s.height)//2));grava(t,p+n,88)
if 'olhos' in Q:
  s=chave('olhos');s=s.crop(s.getchannel('A').point(lambda v:255*(v>60)).getbbox());s.thumbnail((132,132),Image.LANCZOS);t=Image.new('RGBA',(132,132));t.alpha_composite(s,((132-s.width)//2,(132-s.height)//2));grava(t,'xr-olhos',88)
if 'javali' in Q:
  C=celas(chave('javali'),2,2);a=Image.new('RGBA',(520*4,380));z=min(376/max(s.height for s in C),516/max(s.width for s in C))
  for i,s in enumerate(C): s=s.resize((round(s.width*z),round(s.height*z)),Image.LANCZOS);a.alpha_composite(s,(520*i+(520-s.width)//2,380-s.height))
  grava(a,'xz-javali',84)
  p=chave('placas');W,H=p.size;s=p.crop((0,0,W,330));b=s.getchannel('A').getbbox();s=s.crop(b);print(b);s=s.crop((int(s.width*.12),int(s.height*.42),int(s.width*.88),s.height));grava(s,'xz-escorre',84)
  t=celas(p.crop((0,330,W,590)),1,1)[0];grava(t,'xz-cartela',88)
if 'tab' in Q:
  random.seed(7);U=140;M=48;N=U*8+M*2;mad=Image.open('gera-tx-madeira/folha.png').convert('RGB');W,H=mad.size;cla=mad.crop((0,0,W//2-6,H));esc=mad.crop((W//2+6,0,W,H));mold=chave('moldura');mw=mold.width
  ob=np.where(np.asarray(mold)[...,3].any(0))[0];mold=mold.crop((ob[0],ob[0],ob[-1]+1,ob[-1]+1));mw=mold.width
  meio=mw//2;col=np.asarray(mold)[meio-20:meio+20,:,3].min(0)>128;esp=np.where(col[:mw//3])[0].max()+1;ini=np.where(col[:mw//3])[0].min();cz=int(mw*.19)
  for nome,(lc,ld,le) in {'devo':((1.0,.93,.82),(2.25,2.1,1.95),(.66,.5,.36)),'classic':((.86,.92,1.06),(2.3,3.0,4.0),(.42,.44,.46)),'void':((.7,.6,.48),(1.0,1.0,1.1),(.3,.24,.22))}.items():
    b=Image.new('RGB',(N,N),(20,16,12));dr=ImageDraw.Draw(b)
    for r in range(8):
      for c in range(8):
        f=cla if (r+c)%2==0 else esc;x=random.randrange(f.width-U*1);y=random.randrange(f.height-U);s=f.crop((x,y,x+U,y+U))
        if random.random()<.5: s=s.transpose(Image.FLIP_LEFT_RIGHT)
        if random.random()<.5: s=s.transpose(Image.FLIP_TOP_BOTTOM)
        v=random.uniform(.94,1.04);k=lc if f is cla else ld;s=Image.fromarray((np.asarray(s).astype(np.float32)*np.array(k)*v).clip(0,255).astype(np.uint8));b.paste(s,(M+c*U,M+r*U))
    # as linhas a pincel, que engrossam e afinam
    G=Image.new('L',(N*2,N*2));g=ImageDraw.Draw(G)
    for i in range(9):
      for vert in (0,1):
        w=0
        for t in range(M*2,(N-M)*2,3):
          w+=random.uniform(-.5,.5);w*=.985;e=5.2+2.2*np.sin(t*.011+i*2+vert)+random.uniform(-.5,.5);p=(M+i*U)*2+w;xy=(p,t) if vert else (t,p);g.ellipse((xy[0]-e,xy[1]-e,xy[0]+e,xy[1]+e),fill=255)
    b.paste((20,16,12),(0,0,N,N),G.resize((N,N),Image.LANCZOS))
    # a moldura desenhada, em nove pedaços
    # um só fator de escala; cantoneiras inteiras nos cantos e as tábuas passando por baixo delas
    F=Image.new('RGBA',(N,N));z=(M+4)/esp;cz=int(mw*.19);D=round(cz*z);re=lambda s,w,h:s.resize((w,h),Image.LANCZOS)
    F.paste(re(mold.crop((cz,0,mw-cz,esp)),N-2*D,M+4),(D,0));F.paste(re(mold.crop((cz,mw-esp,mw-cz,mw)),N-2*D,M+4),(D,N-M-4))
    F.paste(re(mold.crop((0,cz,esp,mw-cz)),M+4,N-2*D),(0,D));F.paste(re(mold.crop((mw-esp,cz,mw,mw-cz)),M+4,N-2*D),(N-M-4,D))
    for x in (0,1):
      for y in (0,1): F.alpha_composite(re(mold.crop((x*(mw-cz),y*(mw-cz),x*(mw-cz)+cz,y*(mw-cz)+cz)),D,D),(x*(N-D),y*(N-D)))
    f=np.asarray(F).astype(np.float32);f[...,:3]*=np.array(le)*1.15;F=Image.fromarray(f.clip(0,255).astype(np.uint8),'RGBA');b=b.convert('RGBA');dentro=Image.new('L',(N,N));ImageDraw.Draw(dentro).rectangle((M-8,M-8,N-M+8,N-M+8),fill=255);b.putalpha(dentro);b.alpha_composite(F);grava(b,'xz-tab-'+nome,84);grava(b.resize((96,96),Image.LANCZOS),'xz-mini-tab-'+nome,84)
    te=chave('tiras').crop((0,800,1536,1000));te=te.crop(te.getchannel('A').point(lambda v:255*(v>90)).getbbox());a=np.asarray(te).astype(np.float32).copy();a[...,:3]*=np.array(le)*.92;grava(Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA').resize((1200,112),Image.LANCZOS),'xz-testa-'+nome,82)
if 'papel' in Q:
  rng=np.random.default_rng(3);S=288
  def ruido(esc,n): 
    a=rng.uniform(-1,1,(n,n)).astype(np.float32);return np.asarray(Image.fromarray(a).resize((S,S),Image.BICUBIC))*esc
  def folha(nome,fundo,borda,esp):
    y,x=np.mgrid[0:S,0:S].astype(np.float32);x=x+ruido(5,18)+ruido(2.2,60);y=y+ruido(5,18)+ruido(2.2,60);p=14;R=20
    dx=np.maximum(np.abs(x-S/2)-(S/2-p-R),0);dy=np.maximum(np.abs(y-S/2)-(S/2-p-R),0);d=np.hypot(dx,dy)-R;esp=esp+ruido(2.6,22)
    a=np.clip(.5-d,0,1);b=np.clip(d+esp+.5,0,1);t=np.array(fundo,np.float32)*(1+ruido(.005,90)[...,None]+rng.normal(0,.008,(S,S,1)))
    c=t*(1-b[...,None])+np.array(borda)*b[...,None];grava(Image.fromarray(np.dstack([c,a*255]).clip(0,255).astype(np.uint8),'RGBA'),nome,90)
  folha('xz-papel',(244,226,186),(20,16,12),9);folha('xz-tinta',(20,16,12),(20,16,12),6);folha('xz-rubro',(163,39,31),(20,16,12),8);folha('xz-kraft',(214,176,112),(20,16,12),9)
if 'tiras' in Q:
  T=chave('tiras')
  def peca(cx,h,n,cor=None,q=88):
    s=T.crop(cx);s=s.crop(s.getchannel('A').point(lambda v:255*(v>90)).getbbox());s=s.resize((round(s.width*h/s.height),h),Image.LANCZOS)
    if cor: a=np.asarray(s).astype(np.float32).copy();a[...,:3]*=np.array(cor);s=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
    grava(s,n,q)
  s=T.crop((720,60,1500,250));s=s.crop(s.getchannel('A').point(lambda v:255*(v>90)).getbbox());W=s.width;pe=s.crop((0,0,110,s.height)).resize((62,s.height),Image.LANCZOS);pd=s.crop((W-110,0,W,s.height)).resize((62,s.height),Image.LANCZOS);o=Image.new('RGBA',(424,s.height));o.paste(pe,(0,0));o.paste(s.crop((200,0,500,s.height)),(62,0));o.paste(pd,(362,0));o=o.resize((round(424*112/s.height),112),Image.LANCZOS);grava(o,'xz-t-botao',88)
  A=(60,60,690,250);peca(A,112,'xz-t-papel');peca(A,112,'xz-t-kraft',(.86,.78,.64));peca(A,112,'xz-t-rubro',(.68,.19,.18));peca((720,60,1500,250),112,'xz-t-tinta');peca((20,290,690,510),128,'xz-t-placa');peca((720,320,1500,480),112,'xz-t-campo');peca((60,540,660,760),112,'xz-anel');peca((830,520,1400,780),72,'xi-seta')
if 'sala' in Q:
  im=Image.open('gera-tx-sala-pc/folha.png').convert('RGB');im=im.resize((1100,round(im.height*1100/im.width)),Image.LANCZOS);grava(im,'xz-sala-d',72)
  im=Image.open('gera-tx-sala-pc/folha.png').convert('RGB');grava(im,'xz-sala',80);im=Image.open('gera-tx-sala-cel/folha.png').convert('RGB').resize((820,1230),Image.LANCZOS);grava(im,'xz-sala-m',78)
