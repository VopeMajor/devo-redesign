import sys
from base import *
from fogo2 import fogo,fumaca,reg,G,calor
from mao import mao
def alfa(a): return np.asarray(a.getchannel('A')).astype(float)/255
def poe(o,c,m): return o*(1-m[...,None])+np.asarray(c)*m[...,None]
def cenario(w,h,k,cx,chao,luz=None):
    """floresta pintada: céu, colinas, bosques dos dois lados, tábuas"""
    W=im('wallpaper.webp').convert('RGB'); o=Image.new('RGBA',(w,h),(226,205,170,255))
    ceu=W.crop((500,190,905,560)); s=k*1.02; c=esc(ceu.convert('RGBA'),s); cola(o,c,cx-c.width/2,chao-c.height+14*k)
    if c.width<w: 
        for lado in (0,1): cc=c.transpose(0); cola(o,cc,cx-c.width/2-cc.width+4 if not lado else cx+c.width/2-4,chao-c.height+14*k)
    return o
def bordas(H,W,m,s=3,k=1):
    """distância com sinal até a borda da forma, em pixels (positivo = dentro)"""
    a=m>.5; d=np.zeros((H,W)); cur=Image.fromarray((a*255).astype('uint8')); 
    b=np.asarray(cur.filter(ImageFilter.GaussianBlur(14*k))).astype(float)/255; return (b-.5)*14*k*2.5
def queimado(o,forma,k,s,fg):
    """abre a forma no papel: miolo creme, carvão, brasa; atrás dela, o fogo"""
    H,W=forma.shape; Y,X=np.mgrid[0:H,0:W].astype(float); n=reg(H,W,26*k,26*k,s)(X,Y)-.5; n2=reg(H,W,8*k,8*k,s+1)(X,Y)-.5; n3=reg(H,W,70*k,70*k,s+2)(X,Y)-.5
    f=np.asarray(Image.fromarray((forma*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.2*k)))/255.; larg=np.asarray(Image.fromarray((forma*255).astype('uint8')).filter(ImageFilter.GaussianBlur(16*k)))/255.
    # campo: 0 longe, cresce até a forma. O contorno da criança fica nítido; o carvão em volta é irregular
    carv=np.clip((larg+n3*.34+n*.24-.10)*4,0,1)*np.clip((larg-.015)*60,0,1); o=poe(o,np.array(hexa('#1a0d0a'))/255,carv*.93)
    pap=np.clip((np.asarray(Image.fromarray((forma*255).astype('uint8')).filter(ImageFilter.GaussianBlur(5*k)))/255.+n2*.35+n*.2-.17)*9,0,1); o=poe(o,np.array(hexa('#3b1c12'))/255,pap)
    br=np.clip((np.asarray(Image.fromarray((forma*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3*k)))/255.+n2*.22-.24)*8,0,1); cor=np.array(hexa('#FF7A1E'))/255+(n3[...,None]+.1)*np.array([.0,.7,.5]); o=poe(o,cor.clip(0,1),br*np.clip(.55+n*2.4,0,1))
    m=np.clip((f-.5)*8+.5,0,1); return poe(o,fg,m)
def par(alt):
    p=esc(limpa(im('kids-hands.webp')),alt/693); return p
def brilho(H,W,cx,cy,r,c,f):
    Y,X=np.mgrid[0:H,0:W]; return np.exp(-(((X-cx)/r)**2+((Y-cy)/(r*1.15))**2))[...,None]*np.array(hexa(c))/255*f
def brasas(o,s,n,k,y0,y1,fora=None):
    H,W=o.shape[:2]; r=np.random.default_rng(s); a=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(a)
    for _ in range(n):
        x,y=r.uniform(0,W),r.uniform(y0,y1); t=r.uniform(2,9)*k*r.random()**.5+1.5; an=r.uniform(0,6.28); q=[(x+t*rr*np.cos(an+t_),y+t*rr*.62*np.sin(an+t_)) for t_,rr in zip(np.linspace(0,5.4,7),r.uniform(.5,1.1,7))]; q=[(u*2,v*2) for u,v in q]
        d.polygon(q,fill=(35,16,12,255)); 
        if r.random()<.75: d.line(q[:4],fill=hexa('#FF9A2E')+(255,),width=max(2,round(2*k)))
    a=a.resize((W,H),Image.LANCZOS); return poe(o,arr(a.convert("RGB")),alfa(a)*(1 if fora is None else 1-fora))
def final(W,H,k,cx,chao,alt,mx,my,mh,s=5):
    """rise 2: os dois recortes vazios e a mão no meio"""
    esq,dire=im('t/bosque-e.webp'),im('t/bosque-d.webp'); C=im('wallpaper.webp').convert('RGB')
    o=Image.new('RGBA',(W,H),(214,190,150,255)); kk=chao/470
    ceu=esc(C.crop((520,196,880,530)).convert('RGBA'),kk*1.46); cola(o,ceu,cx-ceu.width/2,chao-ceu.height+4)
    if ceu.width<W: 
        q=ceu.transpose(0); cola(o,q,cx-ceu.width*1.5+3,chao-ceu.height+4); cola(o,q,cx+ceu.width/2-3,chao-ceu.height+4)
    e=esc(limpa(esq),kk*1.36); d=esc(limpa(dire),kk*1.36); ab=max(W*.5,alt*.66)
    if W<H: cola(o,d,cx+ab*.62-d.width*.28,chao-d.height+22*k); cola(o,e,cx-ab*.62-e.width*.72,chao-e.height+22*k)
    else:
        kk=W/1010; t=esc(C.convert('RGBA'),kk); cola(o,t,-168*kk,chao-552*kk)
    o=arr(o)
    # noite: a floresta de papel perdeu a cor, o fogo a tinge de baixo para cima
    Y,X=np.mgrid[0:H,0:W].astype(float); g=o.mean(-1,keepdims=True); o=(g+(o-g)*.42)*np.array([.60,.44,.40]); q=np.clip(1-np.abs(Y-chao)/(chao*1.0),0,1)[...,None]; o=o*(.50+.75*q)+q**2*np.array([.16,.035,0])
    p=par(alt); fo=Image.new('L',(W,H)); fo.paste(p.getchannel('A'),(round(cx-p.width/2),round(chao-p.height-2*k))); fo=fo.filter(ImageFilter.MedianFilter(5)); fm=np.asarray(fo)/255.
    ff=fogo(W,H,chao+20*k,alt*.94,s,k*.50,env=lambda x:np.full_like(x,1.22)); xx=(cx+np.abs(np.arange(W)-cx)).clip(0,W-1).astype(int); fg=arr(ff)[:,xx]
    # rasgos queimados pelo cenário
    b=reg(H,W,120*k,150*k,s+80)(X,Y)*.62+reg(H,W,40*k,46*k,s+81)(X,Y)*.38; lim=.70-.20*np.clip(np.abs(X-cx)/(W*.5)-.62,0,1)-.13*np.clip((chao*.42-Y)/(chao*.42),0,1); dist=np.asarray(fo.filter(ImageFilter.GaussianBlur(40*k)))/255.
    bur=np.clip((b-lim-dist*1.2)*45,0,1)*(Y<chao*.62); 
    o=queimado(o,bur,k*.8,s+4,fg)
    o=queimado(o,fm,k,s+7,fg)
    # chão de tábuas
    ch=im('t/chao.webp').crop((150,20,900,150)); pw=W*1.5; c=esc(ch,(round(max(W*1.25,900*k)),round((H-chao)*1.06))); t=np.zeros((H,W,4)); T=Image.new('RGBA',(W,H)); cola(T,c,cx-c.width/2,chao-4*k); ta=alfa(T); tt=arr(T.convert('RGB')); g=tt.mean(-1,keepdims=True); dd=np.clip((Y-chao)/(H-chao),0,1)[...,None]
    # luz das duas formas deitada nas tábuas
    lz=np.zeros((H,W)); fl=p.getchannel('A').transpose(1).resize((round(p.width*1.25),round((H-chao)*.95))); L=Image.new('L',(W,H)); L.paste(fl,(round(cx-fl.width/2),round(chao))); lz=np.asarray(L.filter(ImageFilter.GaussianBlur(5*k)))/255.
    tt=g*np.array([.62,.42,.36])*(.80-.55*dd)+lz[...,None]*(1-dd*.75)*np.array([1.0,.42,.10])*(.35+.9*g); o=poe(o,tt,ta*np.clip((Y-chao+3*k)/3,0,1))
    li=np.exp(-((Y-chao)/(3*k))**2)*.75; o=poe(o,np.array(hexa('#120908'))/255,li*(1-lz*.6))
    if False: # sanefa em farrapos no alto
     sa=esc(limpa(im('t/sanefa.webp')),(W*1.7 if H>W else W*1.06)/937); 
     T=Image.new('RGBA',(W,H)); cola(T,sa,cx-sa.width*.47,-sa.height*.12); ta=alfa(T); rg=reg(H,W,34*k,60*k,s+90)(X,Y)*.6+reg(H,W,90*k,150*k,s+91)(X,Y)*.4; sm=np.clip((rg-.52+.35*np.clip((sa.height*.80-Y)/(sa.height*.35),0,1))*30,0,1); tt=arr(T.convert('RGB'))*np.array([.46,.36,.36])
     bd=np.clip(1-np.abs((rg-.592)*70),0,1)*ta*(Y>sa.height*.13); o=poe(o,tt,ta*(1-sm)); o=poe(o,np.array(hexa('#FF7A1E'))/255,bd*0)
    o=o+brilho(H,W,cx,chao-alt*.45,alt*.75,'#FF5A14',.20)
    o=brasas(o,s,int(44*k**.3),k,H*.06,chao,np.clip(dist*3,0,1))
    o=o*vinheta(W,H,cx/W,chao/H-.12,.72)
    # as duas mãos de quem voltou; o fio passa pelos dedos das duas, sem nó em pulso nenhum
    m0=mao(3).resize((round(mh*.6),round(mh*9/7)),Image.LANCZOS); T=Image.new('RGBA',(W,H)); ab_=mh*.40; me=m0.transpose(0).rotate(-13,Image.BICUBIC,expand=True); md=m0.rotate(13,Image.BICUBIC,expand=True)
    # o braço continua até o pé do quadro
    cola(T,me,mx-ab_-me.width/2,my); cola(T,md,mx+ab_-md.width/2,my); ta=alfa(T)*np.clip((my+mh*1.22-Y)/(mh*.2),0,1)
    som=np.asarray(T.getchannel('A').filter(ImageFilter.GaussianBlur(12*k)))/255.; o=o*(1-.45*som[...,None]); mq=arr(T.convert('RGB')); mq=mq+brilho(H,W,cx,my-mh*.25,mh*1.0,'#FF7A2A',.30)*np.clip(mq*2.2,0,1); o=poe(o,mq,ta)
    F=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(F); u=mh/700; w0=2.9*k*2
    def Q(lado,x,y): # ponto do desenho da mão -> tela
        a=np.deg2rad(13)*(-lado); x=(420-x if lado<0 else x); px,py=(x-210)*u,(y-450)*u; r_=-a if lado<0 else -a; r_=np.deg2rad(13)*(1 if lado<0 else -1); X_,Y_=px*np.cos(r_)-py*np.sin(r_),px*np.sin(r_)+py*np.cos(r_); return ((mx+lado*ab_+X_)*2,(my+me.height/2+Y_)*2)
    for L in (-1,1):
        for y_ in (212,226): corda(d,curva(Q(L,124,y_+8),Q(L,150,y_+13),Q(L,172,y_+4),n=12),w0) # duas voltas no indicador
        corda(d,curva(Q(L,170,y_+2),Q(L,196,y_+16),Q(L,222,y_+2),n=12),w0)
    a_,b_=Q(-1,126,228),Q(1,126,228); corda(d,curva(a_,((a_[0]*.7+b_[0]*.3),a_[1]+mh*.16),((a_[0]*.35+b_[0]*.65),a_[1]+mh*.17),b_,n=30),w0)
    for L in (-1,1): # a ponta cortada pende igual das duas mãos
        e_=Q(L,222,228); fx,fy=e_[0]+L*mh*.18,e_[1]+mh*.66; corda(d,curva(e_,(e_[0]+L*mh*.12,e_[1]+mh*.20),(e_[0]+L*mh*.10,e_[1]+mh*.48),(fx,fy),n=30),w0)
        for q in range(7): an=1.2+(q-3)*.22; d.line(curva((fx,fy),(fx+L*9*k*np.cos(an),fy+12*k),(fx+L*20*k*np.cos(an),fy+(24+q%3*5)*k),n=6),fill=hexa('#b8323a')+(255,),width=round(1.6*k))
    F=F.resize((W,H),Image.LANCZOS); fa=alfa(F); fs=np.asarray(F.getchannel('A').filter(ImageFilter.GaussianBlur(2*k)))/255.; o=o*(1-.45*np.roll(fs,round(3*k),0)[...,None]); o=poe(o,arr(F.convert('RGB'))*1.2,fa)
    o=o*papel(W,H,s)[...,None]; return img(o)
if __name__=='__main__':
    q=sys.argv[1]
    if q=='final': final(780,1688,2,390,960,690,390,880,400).save('final-cel.png')
    if q=='finalpc': final(1440,900,1.35,560,560,430,560,470,250).save('final-pc.png')
