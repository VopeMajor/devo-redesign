# Bomba Quente: folhas magenta -> ../sistema/img-jogos/bq-*.webp e ../sistema/telas/bomba-atlas.js   (python recorta-bomba.py [gente coisas cenas tambor hud])
import numpy as np, os, sys, json, re
from PIL import Image, ImageFilter, ImageChops, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__)));O='../sistema/img-jogos/';J='../sistema/telas/bomba-atlas.js'
Q=sys.argv[1:] or ['gente','coisas','cenas','tambor','hud']
GENTE={'co':'co-tudo-a','ur':'ur-tudo-a'}
if os.path.exists('bomba-escolha.json'): GENTE=json.load(open('bomba-escolha.json'))
def chave(k):
  a=np.asarray(Image.open(f'gera-bq-{k}/folha.png').convert('RGB')).astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2]
  m=np.minimum(R,B)-G;mg=np.clip((m-20)/185,0,1);c=a.copy();bd=m>4
  c[...,0]=np.where(bd,np.clip(R-np.maximum(m,0),0,255),R);c[...,2]=np.where(bd,np.clip(B-np.maximum(m,0),0,255),B)
  return Image.fromarray(np.dstack([c,(1-mg)*255]).clip(0,255).astype(np.uint8),'RGBA')
def semroxo(im):
  a=np.asarray(im).astype(np.float32).copy();R,G,B=a[...,0],a[...,1],a[...,2];m=(B>G+2)&(R>G*.5)&(a[...,3]>20);a[...,0]=np.where(m,np.minimum(R,G*.35),R);a[...,2]=np.where(m,G*1.02,B);return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
def manchas(im,Z=4,junta=0):
  # caixas dos desenhos soltos (Z: redução da busca)
  A=np.asarray(im)[...,3];H,W=A.shape;h,w=H//Z,W//Z;M=A[:h*Z,:w*Z].reshape(h,Z,w,Z).max((1,3))>60
  if junta: M=np.asarray(Image.fromarray((M*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(junta*2+1)))>0
  lb=np.zeros((h,w),bool);C=[]
  for y,x in zip(*np.where(M)):
    if lb[y,x]: continue
    f=[(y,x)];lb[y,x]=1;P=[]
    while f:
      a,b=f.pop();P.append((a,b))
      for c in range(max(0,a-1),min(h,a+2)):
        for d in range(max(0,b-1),min(w,b+2)):
          if M[c,d] and not lb[c,d]: lb[c,d]=1;f.append((c,d))
    C.append(np.array(P))
  return C,(h,w)
def grade(im,cols,rows,Z=4):
  C,(h,w)=manchas(im,Z);L=[Image.new('L',(w,h)) for _ in range(cols*rows)];G=[c for c in C if len(c)>h*w/(cols*rows)*.02];D=[np.zeros((h,w),np.uint8) for _ in L]
  for P in C:
    g=min(G,key=lambda g:np.abs(g-P.mean(0)).sum(1).min());a=g.mean(0);i=min(rows-1,int(a[0]*rows/h))*cols+min(cols-1,int(a[1]*cols/w));D[i][P[:,0],P[:,1]]=255
  R=[]
  for d in D:
    k=Image.fromarray(d).filter(ImageFilter.MaxFilter(3)).resize((w*Z,h*Z),Image.NEAREST);q=Image.new('L',im.size);q.paste(k);q=ImageChops.multiply(q,im.getchannel('A'));s=im.copy();s.putalpha(q);b=q.point(lambda v:255*(v>60)).getbbox();R.append((s.crop(b),b))
  return R
def corta(im,x0,y0,x1,y1): s=im.crop((x0,y0,x1,y1));b=s.getchannel('A').point(lambda v:255*(v>60)).getbbox();b=(max(0,b[0]-1),max(0,b[1]-1),min(s.width,b[2]+1),min(s.height,b[3]+1));return s.crop(b)
def isola(im,C,h,w,cx,Z=4):
  # só os desenhos cujo centro cai na caixa: nada do vizinho entra
  D=np.zeros((h,w),np.uint8)
  for P in C:
    y,x=P.mean(0)*Z
    if cx[0]<=x<=cx[2] and cx[1]<=y<=cx[3]: D[P[:,0],P[:,1]]=255
  k=Image.fromarray(D).filter(ImageFilter.MaxFilter(3)).resize((w*Z,h*Z),Image.NEAREST);q=Image.new('L',im.size);q.paste(k);q=ImageChops.multiply(q,im.getchannel('A'));s=im.copy();s.putalpha(q);return s.crop(q.point(lambda v:255*(v>60)).getbbox())
def grao(im,f=.034,sat=1):
  # o mesmo grão de papel do cenário, só na cor (nunca no contorno)
  a=np.asarray(im).astype(np.float32).copy();h,w=a.shape[:2];g=np.random.default_rng(7);n=np.zeros((h,w),np.float32)
  for z,k in ((1,.6),(2,.5),(5,.25)):
    m=g.normal(0,1,(h//z+2,w//z+2)).astype(np.float32);m=np.asarray(Image.fromarray(m).resize((w,h),Image.BICUBIC));n+=m/m.std()*k
  l=a[...,:3].mean(2,keepdims=True);c=l+(a[...,:3]-l)*sat;pele=np.clip((l-70)/60,0,1);a[...,:3]=c*(1-np.maximum(n[...,None],-.6)*f*pele*1.0)-pele*3
  return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
def ate(s,m): z=min(1,m/max(s.size));return s.resize((max(1,round(s.width*z)),max(1,round(s.height*z))),Image.LANCZOS)
def grava(im,n,q=86): im.save(O+n+'.webp',quality=q,method=6,alpha_quality=92);print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'KB')
M={}
if os.path.exists(J): M=json.loads(re.search(r'= (\{.*\});',open(J,encoding='utf8').read(),re.S).group(1))
def empacota(nome,itens,W,q=86,extra=None):
  P=8;x=y=P;lh=0;pos={}
  for n,s in sorted(itens.items(),key=lambda t:-t[1].height):
    if x+s.width+P>W: x=P;y+=lh+P;lh=0
    pos[n]=(x,y);x+=s.width+P;lh=max(lh,s.height)
  H=(y+lh+P+63)//64*64;im=Image.new('RGBA',(W,H));m={}
  for n,s in itens.items():
    im.paste(s,pos[n]);m[n]=[*pos[n],s.width,s.height]+(extra[n] if extra and n in extra else [])
  M[nome]={'w':W,'h':H,'q':m};grava(im,'bq-'+nome,q)
  for d,z in (('-m',.62),): grava(im.resize((round(W*z),round(H*z)),Image.LANCZOS),'bq-'+nome+d,q-4)
if 'gente' in Q:
  POSES=['fica','c1','c2','c3','bfica','b1','b2','b3','pula','tonto','vence','perde'];it={};ex={}
  for k,f in GENTE.items():
    G=grade(semroxo(chave(f)) if k=='ur' else chave(f),4,3)
    if k=='ur':
      # o urso sentado foi refeito com as orelhas redondas; entra na mesma escala, pela largura da cabeça
      s=semroxo(chave('ur-perde'));s=corta(s,0,0,*s.size);z0=G[11][0].height*1.02/s.height;G[11]=(s.resize((round(s.width*z0),round(s.height*z0)),Image.LANCZOS),G[11][1])
    alto=G[0][0].height;z=300/alto;base=[max(G[r*4+i][1][3] for i in range(4)) for r in range(3)]
    for i,(s,b) in enumerate(G):
      cx=(i%4+.5)*384;t=s.resize((round(s.width*z),round(s.height*z)),Image.LANCZOS);it[k+'-'+POSES[i]]=t
      # âncora: centro do corpo (terço de baixo do desenho), pé na linha
      A=np.asarray(t)[...,3]>60;low=A[int(t.height*(.62 if i!=11 else .4)):];xs=np.where(low.any(0))[0];p=np.where(A[int(t.height*.45):int(t.height*.8)].any(0))[0];ex[k+'-'+POSES[i]]=[int(round((p.min()+p.max()+xs.min()+xs.max())/4)),t.height]
      print(k,POSES[i],s.size,'pe',b[3])
    if os.path.exists('gera-bq-fuligem2/folha.png'):
      s=grade(chave('fuligem2'),2,1)[0 if k=='co' else 1][0];zz=300*1.12/s.height;t=s.resize((round(s.width*zz),round(s.height*zz)),Image.LANCZOS);it[k+'-fuligem']=t;ex[k+'-fuligem']=[t.width//2,t.height]
    s=G[0][0];h=round(s.height*.8);r=corta(s.crop((0,0,s.width,h)),0,0,s.width,h);z=190/r.width;r=r.resize((190,round(r.height*z)),Image.LANCZOS)
    # o rosto fecha num queixo redondo, com o mesmo contorno
    x0,y0,rx,ry=(133,71,57,50) if k=='co' else (97,88,89,37);yy,xx=np.mgrid[0:r.height,0:r.width];e=((xx-x0)/rx)**2+((yy-y0)/ry)**2;v=np.asarray(r).astype(np.float32).copy();b=(yy>y0+ry*.45)&(xx>(x0-rx-3 if k=='co' else -1));v[...,3]=np.where(b,np.minimum(v[...,3],np.clip((1-e)*ry*.5+.5,0,1)*255),v[...,3]);tr=(b&(e>(1-5.5/ry)**2))[...,None];v[...,:3]=np.where(tr,(18,16,15),v[...,:3]);r=Image.fromarray(v.astype(np.uint8),'RGBA').crop((0,0,190,min(r.height,112+4 if k=='co' and y0+ry<112 else y0+ry+2)));grava(r,'bq-h-'+k,90)
  empacota('gente',{n:(s if 'fuligem' in n else grao(s,sat=.94 if n[0]=='u' else 1)) for n,s in it.items()},2048,88,ex)
if 'coisas' in Q:
  it={}
  for (s,_),n in zip(grade(chave('bomba'),3,2),['r6','r5','r4','r6b','r5b','r4b']): it[n]=ate(s,250)
  f=chave('fx1')
  for i in range(6): it['x%d'%i]=ate(corta(f,i%3*512,i//3*512,i%3*512+512,i//3*512+512),380)
  f=chave('fx2')
  for i,n in enumerate(['po1','po2','po3','suor','bate1','bate2','faisca1','faisca2','fogo1','fogo2','bola','estrelas']):
    y=[0,340,680,1024];it[n]=ate(corta(f,i%4*384,y[i//4],i%4*384+384,y[i//4+1]),110 if n=='suor' else 260 if n in('fogo2','bate2') else 170)
  f=chave('props')
  for i,n in enumerate(['poste','puff','puff2','bolona','seta','anel']): it[n]=ate(corta(f,i%3*512,i//3*512,i%3*512+512,i//3*512+512),440 if n in('bolona','anel') else 280 if n!='seta' else 150)
  # bola creme com faixa petróleo, almofadas mais escuras que o urso, brasa das bordas e borrão de contato
  f=chave('remate');BL,(bh,bw)=manchas(f);RM=lambda *c,junta=0: corta(f,*c)
  it['bola']=ate(RM(80,30,480,410),190)
  it['brasa']=ate(RM(30,740,790,1010),460);it['borrao']=ate(RM(840,830,1500,940),330)
  for n in ('puff','puff2'):
    a=np.asarray(it[n]).astype(np.float32).copy();R,G,B=a[...,0],a[...,1],a[...,2];m=((R>G*1.5)&(R>90))[...,None];a[...,:3]=np.where(m,a[...,:3]*np.array([.83,.74,.72]),a[...,:3]);it[n]=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
  # sombra de tinta, desenhada em hachura solta
  sm=Image.new('L',(260,120));d=ImageDraw.Draw(sm)
  for i in range(22):
    y=10+i*4.7;k=(1-((y-60)/56)**2);k=max(0,k)**.5*122;o=(i*37%17)-8;d.line((130-k+o*.8,y+2,130+k+o,y-2),fill=235,width=4)
  s=Image.new('RGBA',sm.size,(12,18,18,0));s.putalpha(sm.filter(ImageFilter.GaussianBlur(.9)));it['sombra']=s
  br=Image.new('RGBA',(16,16),(255,255,255,255));it['branco']=br
  a=np.asarray(it['anel']).astype(np.float32).copy();l=a[...,:3].max(2);claro=l>110
  for c,v in enumerate((255,226,150)): a[...,c]=np.where(claro,v*np.clip(l/225,.75,1),a[...,c])
  it['anel2']=ate(Image.fromarray(a.astype(np.uint8),'RGBA'),300)
  f=chave('enfeites')
  for n,(i,j),m in (('feixe',(0,0),420),('corda',(1,0),330),('laco',(2,0),170),('poca',(2,1),330)): it[n]=ate(corta(f,i*512,j*665,i*512+512,665+j*359),m)
  t=chave('tiras');it['barra']=ate(corta(t,0,700,1536,1024),1100)
  empacota('coisas',it,2048,86)
if 'cenas' in Q:
  z=1536/495
  C={1:dict(fila=(5,2,492,115,1000),fila2=(5,118,350,212,720),olhos=(370,130,460,195,130),trapezio=(15,215,120,320,330),varal=(130,225,362,310,560),holofote=(362,200,492,330,330)),
     2:dict(roda=(8,0,178,168,640),cabine=(220,5,305,115,190),perna=(335,0,490,150,460),trilho=(5,126,490,226,1200),trem=(5,250,155,320,330),lona=(162,222,365,330,560),arvore=(362,222,492,330,360)),
     3:dict(casa1=(15,0,125,175,520),casa2=(150,0,362,175,640),poste=(385,5,470,175,470),rua=(0,188,495,222,1536),cerca=(12,245,135,328,360),poeira=(142,240,280,328,360),ave1=(292,230,385,328,170),ave2=(390,230,495,328,170)),
     4:dict(nuvem1=(5,0,490,85,1100),nuvem2=(5,80,235,220,560),baloes=(248,80,456,250,480),ave1=(5,225,105,328,190),ave2=(100,225,190,328,190),vila=(196,222,492,328,800)),
     5:dict(nuvem1=(5,0,490,92,1100),nuvem2=(12,86,175,205,500),raio1=(218,86,285,212,420),raio2=(346,86,455,212,420),baloes=(5,205,165,328,480),guarda=(165,195,330,328,330),chuva=(352,205,492,328,440))}
  for n,D in C.items():
    f=chave('p%d'%n);it={};BL,(bh,bw)=manchas(f)
    for k,(x0,y0,x1,y1,m) in D.items(): it[k]=ate(isola(f,BL,bh,bw,(x0*z,y0*z,x1*z,y1*z)),m)
    if n==2:
      it['colina']=ate(corta(chave('remate'),20,440,1510,650).copy(),1260)
      A=np.asarray(it['trilho'])[...,3]>120;PF=[round(float(np.argmax(A[:,min(A.shape[1]-1,max(0,int(i/24*(A.shape[1]-1))))])/A.shape[0]),3) for i in range(25)];print(PF)
    empacota('cena%d'%n,it,1600 if n==3 else 1280,84)
    b=Image.open('gera-bq-f%d/folha.png'%n).convert('RGB');b=b.crop((14,14,b.width-14,b.height-14));grava(b,'bq-fundo%d'%n,82);grava(b.resize((1100,round(1100*b.height/b.width)),Image.LANCZOS),'bq-fundo%d-m'%n,78)
if 'tambor' in Q:
  t=chave('tampo');b=t.getchannel('A').point(lambda v:255*(v>128)).getbbox();print('tampo',b,t.size);t=t.crop((b[0]+2,b[1]+2,b[2]-2,b[3]-2)).resize((1024,1024),Image.LANCZOS);u=Image.new('RGB',(1024,1024),(226,89,42));u.paste(t,(0,0),t);grava(u,'bq-tampo',86);grava(u.resize((640,640),Image.LANCZOS),'bq-tampo-m',84)
  t=chave('tiras').crop((227,80,1002,480));b=t.getchannel('A').point(lambda v:255*(v>200)).getbbox();A=np.asarray(t)[...,3];y0=min(y for y in range(400) if A[y].min()>200);y1=max(y for y in range(400) if A[y].min()>200);print('lado',b,y0,y1);t=t.crop((0,y0,t.width,y1+1)).convert('RGB').resize((1024,256),Image.LANCZOS);grava(t,'bq-lado',84)
if 'hud' in Q:
  f=chave('hud');z=1536/660
  for n,(x0,y0,x1,y1),m,q in (('placa',(12,20,275,158),600,88),('luz0',(60,170,190,322),110,90),('luz1',(238,170,412,322),150,90),('nivel',(455,170,612,320),220,90),('mancha',(25,325,435,432),760,86),('sair',(460,325,590,435),150,90)): grava(ate(corta(f,int(x0*z),int(y0*z),int(x1*z),int(y1*z)),m),'bq-h-'+n,q)
  grava(ate(corta(chave('cortina'),0,0,1400,1024),1024),'bq-cortina',82)
if 'hud' in Q:
  s=grade(chave('espia'),2,1)
  for k,i in (('co',0),('ur',1)): grava(ate(grao(semroxo(s[i][0]) if k=='ur' else s[i][0]),360),'bq-espia-'+k,88)
  f=chave('enfeites');grava(ate(corta(f,0,665,512,1024),460),'bq-h-aro',86);grava(ate(corta(f,512,665,1024,1024),480),'bq-h-tira',86)
  # a bombinha do placar, com a faísca na ponta do pavio
  zf=chave('fx2');zf=ate(corta(zf,768,340,1152,680),52);GB=grade(chave('bomba'),3,2)
  for i,nb,(pu,pv) in ((0,'bq-h-bomba',(.1,.17)),(1,'bq-h-bomba5',(.27,.13)),(2,'bq-h-bomba4',(.46,.03))):
   b=ate(GB[i][0],150);z=zf;q=Image.new('RGBA',(b.width+20,b.height+26),(0,0,0,0));q.alpha_composite(b,(16,24));px=(16+round(pu*b.width)-z.width//2,24+round(pv*b.height)-z.height//2);q.alpha_composite(z,(max(0,px[0]),max(0,px[1])));grava(q,nb,90)
  # papel próprio das janelas e a segunda placa, de prego; a pincelada do tempo
  def creme(im):
    a=np.asarray(im).astype(np.float32).copy();l=a[...,:3].mean(2,keepdims=True);k=np.clip((l-60)/90,0,1);a[...,:3]*=1-k+k*np.array([.985,1.02,1.075]);return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
  f=chave('janela');grava(ate(creme(corta(f,0,0,1536,690)),1100),'bq-h-janela',86);grava(ate(creme(corta(f,0,700,1536,1024)),560),'bq-h-placa2',88)
  grava(ate(corta(chave('remate'),490,180,1490,290),500),'bq-h-traco',86)
  # analógico invertido: aro em brasa e as quatro setas apontando para dentro
  a=Image.open(O+'bq-base.webp').convert('RGBA');W,H=a.size;fl=Image.FLIP_TOP_BOTTOM;fr=Image.FLIP_LEFT_RIGHT
  for c,m in (((160,9,198,46),fl),((9,161,46,199),fr),((W-46,161,W-9,199),fr)): a.paste(a.crop(c).transpose(m),c[:2])
  a.paste(a.crop((160,9,198,46)).transpose(fl),(160,H-46))
  v=np.asarray(a).astype(float).copy();R,G,B=v[...,0],v[...,1],v[...,2];l=(R*.3+G*.59+B*.11)/235;m=((R>G*1.02)&(l>.35))[...,None];v[...,:3]=np.where(m,np.stack([l*240,l*104,l*52],-1),v[...,:3]);Image.fromarray(v.clip(0,255).astype('uint8')).save(O+'bq-base-inv.webp',quality=88)
  a=np.asarray(Image.open(O+'bq-h-luz1.webp').convert('RGBA')).astype(float).copy();R,G,B=a[...,0],a[...,1],a[...,2];l=(R*.3+G*.59+B*.11)/235;m=(l>.62)[...,None];a[...,:3]=np.where(m,np.stack([np.full_like(l,255),205*l**1.1,70*l**3],-1),a[...,:3]);Image.fromarray(a.clip(0,255).astype('uint8')).save(O+'bq-h-luz2.webp',quality=90)
if 'PF' in globals(): M['trilho']=PF
open(J,'w',encoding='utf8').write('/* gerado por jogos-arte/recorta-bomba.py: onde está cada desenho nas folhas [x, y, largura, altura, âncora] */\nSIS.bombaAtlas = '+json.dumps(M,separators=(',',':'))+';\n')
