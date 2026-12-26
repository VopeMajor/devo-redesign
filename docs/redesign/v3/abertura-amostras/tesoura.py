import sys
import json
from cenas import *
def sombra(o,al,dx,dy,b,f): 
    s=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.GaussianBlur(b)))/255.; z=np.zeros_like(s); a,b_=round(dy),round(dx); z[a:,b_:]=s[:s.shape[0]-a,:s.shape[1]-b_]; z[:a]=z[a]; s=z; return o*(1-f*s[...,None])
def cena(W,H,k,tx,tw,ty,ax,ay,ms,ang,s=3,abre=26,vao=(0,60)):
    """omen 2: o mundo é um teatrinho numa mesa; a mão entra pelo alto. tx,ty = centro da base do palco"""
    Y,X=np.mgrid[0:H,0:W].astype(float)
    # quarto escuro: carvão com traços, nunca preto liso
    n=ruido(W,H,300*k,5,s); o=np.array(hexa('#1c1415'))/255*(.55+.9*n[...,None])
    ht=(np.abs(np.sin((X*.5+Y*1.0+30*k*n)/(4.6*k)))<.16)*np.clip((n-.45)*3,0,1)*.45; o=o*(1-ht[...,None])+np.array(hexa('#3a2a27'))/255*ht[...,None]
    # mesa de madeira
    my=ty-14*k; r=np.exp(-(((X-tx)/(tw*.78))**2+((Y-my)/(tw*.42))**2))[...,None]; dd=np.clip((Y-my)/(H-my),0,1)[...,None]
    # tampo riscado a nanquim, em perspectiva
    fy=my-(H-my)*.42; ta_=(X-tx)/(Y-fy+1e-3).clip(1)*(H-fy); lp=tw*.34; idp=np.floor(ta_/lp+.37); v=ruido(W,H,120*k,3,s+20); tom_=.80+.20*np.sin(idp*2.3)+.18*(v-.5); mad=np.array([.62,.42,.27])*tom_[...,None]; o=np.where((Y>my)[...,None],mad*(.34-.18*dd)+mad*r*1.12,o)
    A=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(A); rl=np.random.default_rng(s+5); pt=lambda q,y:((tx+q*(y-fy)/(H-fy))*2,y*2)
    def traco(q,y0_,y1_,g):
        ys=np.linspace(y0_,y1_,40); fz_=rl.uniform(0,6); L=[pt(q+3*k*np.sin(y*.02/k+fz_)+rl.normal(0,.5)*k,y) for y in ys]
        for z_ in range(39): d.line([L[z_],L[z_+1]],fill=(46,28,20,255),width=max(1,round(g*2*np.sin(np.pi*(z_+1)/41)**.6)))
    n0=int(W*2.2/lp)+2
    for q_ in range(-n0,n0): 
        q=(q_-.37)*lp; traco(q,my,H,2.0*k)
        for _ in range(9): u_=q+rl.uniform(.08,.92)*lp; ya=my+(H-my)*rl.random()**1.4*.9; traco(u_,ya,min(H,ya+(H-my)*rl.uniform(.10,.42)),rl.uniform(.5,1.25)*k)
        if rl.random()<.6: # nó da madeira
            ka=q+lp*rl.uniform(.3,.7); ky_=my+(H-my)*rl.uniform(.2,.9); f_=(ky_-fy)/(H-fy); cx_,cy_=pt(ka,ky_)
            for g_ in (1,.62,.3): d.arc([cx_-lp*.16*g_*f_*2,cy_-lp*.09*g_*f_*2,cx_+lp*.16*g_*f_*2,cy_+lp*.09*g_*f_*2],rl.uniform(0,40),rl.uniform(300,350),fill=(46,28,20,255),width=round(1.7*k))
    A=A.resize((W,H),Image.LANCZOS); o=poe(o,arr(A.convert('RGB')),alfa(A)*(Y>my)*.85)
    # o teatro: caixa de papelão com a pintura na frente
    C=im('wallpaper.webp').crop((28,28,1344,736)); th=tw*C.height/C.width; t=esc(C,(round(tw),round(th))); x0=tx-tw/2; y0=ty-th+18*k; pr=tw*.05
    o=o+brilho(H,W,tx,ty-th*.45,tw*.72,'#C9803F',.30)
    F=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(F); q=lambda *p:[(a*2,b*2) for a,b in p]
    d.polygon(q((x0+tw,y0),(x0+tw+pr,y0-pr*.55),(x0+tw+pr,y0+th-pr*.75),(x0+tw,y0+th)),fill=(92,66,47,255)); d.polygon(q((x0,y0),(x0+pr,y0-pr*.55),(x0+tw+pr,y0-pr*.55),(x0+tw,y0)),fill=(136,103,74,255))
    rr=np.random.default_rng(s)
    for i in range(46): # ondas do papelão na beira
        u=y0+th*i/46; d.line(q((x0+tw+2,u),(x0+tw+pr-2,u-pr*.62)),fill=(58,40,30,255),width=max(1,round(1.4*k)))
    d.line(q((x0,y0),(x0+pr,y0-pr*.55),(x0+tw+pr,y0-pr*.55),(x0+tw+pr,y0+th-pr*.75)),fill=(30,20,18,255),width=round(3*k)); F=F.resize((W,H),Image.LANCZOS); T=Image.new('RGBA',(W,H)); cola(T,F,0,0); cola(T,t,x0,y0)
    al=alfa(T); o=sombra(o,al,14*k,16*k,14*k,.72); tt=arr(T.convert('RGB')); g=tt.mean(-1,keepdims=True)
    lz=np.exp(-(((X-tx)/(tw*.36))**2+((Y-(y0+th*.56))/(th*.46))**2))[...,None]; tt=(g+(tt-g)*.86)*(np.array([.46,.40,.40])+lz*np.array([.72,.58,.40])); o=poe(o,tt,al)
    # as crianças: 11% da altura da tela
    a=par(H*.112*(1 if H>W else 1.75)); kx,ky=tx-a.width/2-2*k,y0+th*.845-a.height; T=Image.new('RGBA',(W,H)); cola(T,a,kx,ky); al=alfa(T); o=sombra(o,al,5*k,4*k,4*k,.55); tt=arr(T.convert('RGB'))*np.array([1.0,.92,.80]); o=poe(o,tt,al)
    # mão gigante: braço prolongado para fora do quadro e lâminas que abrem no pino
    J=json.load(open('C:/Users/blake/devo-v3/components/devo/intro/teatro/pecas.json')); R=720; ab=abre
    def camada(nome,giro):
        q=im('t/'+nome+'.webp'); p=J[nome]; px,py=p['px'],p['py']
        if nome=='mao': 
            f=q.crop((0,0,q.width,170)).transpose(1); z=Image.new('RGBA',(q.width,q.height+169)); z.paste(f,(0,0)); z.paste(q,(0,169)); q=z; py+=169
        q.putalpha(q.getchannel('A').filter(ImageFilter.MinFilter(5 if nome=='mao' else 7))); q=esc(q,ms); b=Image.new('RGBA',(2*int(R*ms),2*int(R*ms))); cola(b,q,R*ms-px*ms,R*ms-py*ms); b=b.rotate(-giro,Image.BICUBIC); T=Image.new('RGBA',(W,H)); cola(T,b,ax-R*ms,ay-R*ms); return T
    ld=camada('mao-lamina-d',ang+15-ab); le=camada('mao-lamina-e',ang+ab-15); mm=camada('mao',ang)
    tudo=Image.alpha_composite(Image.alpha_composite(ld,le),mm); al=alfa(tudo); vol=np.asarray(tudo.getchannel('A').filter(ImageFilter.GaussianBlur(22*k)))/255.
    dentro=((X>x0)&(X<x0+tw)&(Y>y0)&(Y<y0+th)); qk=alfa(T)
    fraca=np.where(qk>.5,.22,.55)
    o=np.where(dentro[...,None],o*(1-fraca[...,None]*(1-sombra(np.ones_like(o),al,34*k,26*k,9*k,1))),sombra(o,al,70*k,60*k,26*k,.45))
    def tom(T):
        tt=arr(T.convert('RGB')); g=tt.mean(-1,keepdims=True); b=np.clip((Y-(ay-60*ms))/(230*ms),0,1)[...,None]; tt=g**1.1*(np.array([.88,.93,1.0])*(1-b)+np.array([1.12,.90,.66])*b)*1.04; return tt*(.44+.60*np.clip((vol-.4)/.5,0,1)[...,None])
    # o fio: sai dos dois pulsos, sobe esticado, passa na frente de uma lâmina e atrás da outra
    F=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(F); e=a.height/693; P=lambda x,y:((kx+x*e)*2,(ky+y*e)*2); t_=np.deg2rad(ang); topo=((ax-np.sin(t_)*0+vao[0])*2,(ay+vao[1])*2); w0=2.0*k*2
    for x_,dx in ((250,-1),(300,1)):
        corda(d,curva(P(x_,372),P(272+dx*9,300),(P(272+dx*7,120)),(topo[0]+dx*7*k,topo[1]+34*k),(topo[0],topo[1]),n=40),w0)
        corda(d,curva(P(x_-13,366),P(x_,378),P(x_+13,368),n=12),w0*.9)
    F=F.resize((W,H),Image.LANCZOS); fa=alfa(F); ft=arr(F.convert('RGB'))*np.array([1.32,1.05,1.05])
    o=poe(o,tom(ld),alfa(ld)); z=np.zeros_like(fa); z[round(3*k):,round(2*k):]=fa[:-round(3*k),:-round(2*k)]; o=o*(1-.5*z[...,None]); o=poe(o,ft,fa); o=poe(o,tom(le),alfa(le)); o=poe(o,tom(mm),alfa(mm))
    # poeira e aparas de papel na mesa
    A=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(A)
    for _ in range(26):
        x=rr.normal(tx,tw*.52); y=rr.uniform(my+16*k,min(H,my+H*.17)); t_=rr.uniform(4,15)*k; an=rr.uniform(0,3.1); L=rr.uniform(1,3.4); p=curva((x,y),(x+t_*L*np.cos(an)*.5+t_*.2,y+t_*L*np.sin(an)*.2-t_*.3),(x+t_*L*np.cos(an),y+t_*L*np.sin(an)*.34),n=10); z=[(u+t_*.10+t_*.5*np.sin(i/len(p)*3.1),v_+t_*.46*np.sin(i/len(p)*3.1)) for i,(u,v_) in enumerate(p)]; c_=[(214,192,156),(120,135,130),(150,70,58),(190,150,118)][rr.integers(4)]
        d.polygon([(u*2,v_*2) for u,v_ in p+z[::-1]],fill=c_+(255,)); d.line([(u*2,v_*2) for u,v_ in p],fill=(48,32,26,255),width=max(2,round(1.6*k)))
    A=A.resize((W,H),Image.LANCZOS); o=sombra(o,alfa(A),3*k,4*k,3*k,.5); o=poe(o,arr(A.convert('RGB'))*(.30+.85*r),alfa(A))
    o=o*vinheta(W,H,tx/W,(ty-th*.3)/H,.62)*papel(W,H,s)[...,None]; return img(o)
if __name__=='__main__':
    if sys.argv[1]=='cel': cena(780,1688,2,390,700,1130,410,628,1.62,8,abre=25,vao=(-14,52)).save('tes-cel.png')
    else: cena(1440,900,1.35,560,900,655,585,262,1.22,10,abre=27,vao=(-12,40)).save('tes-pc.png')
