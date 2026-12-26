import sys
from cenas import *
def cena(W,H,k,cx,alt,topo,lz,s=4,luz=1):
    """death 1: vista de quem caiu. A boca da fenda e ela tapando a luz. lz=(x,y,rx,ry) da boca"""
    Y,X=np.mgrid[0:H,0:W].astype(float); n=reg(H,W,110*k,110*k,s)(X,Y)-.5; n2=reg(H,W,30*k,30*k,s+1)(X,Y)-.5; n3=reg(H,W,9*k,9*k,s+2)(X,Y)-.5; x,y,rx,ry=lz
    an=np.arctan2((Y-y)/ry,(X-x)/rx); r=np.hypot((X-x)/rx,(Y-y)/ry); dente=.13*np.abs(((an*7/np.pi+n*1.4)%1)-.5)*2; R=r+n*.34+n2*.10+n3*.035+dente
    # parede do poço: pedra em gravura, descendo em anéis
    esc_=np.clip((R-1)/1.5,0,1); pedra=reg(H,W,70*k,46*k,s+5)(X+n*160*k,Y+n2*70*k); fa=np.clip((pedra-.42)*3,0,1); o=np.array(hexa('#120d0e'))/255+(np.array(hexa('#7a5a40'))/255*fa[...,None]*.8+.03)*(1-esc_[...,None])**2.6
    ph=(an*150+R*8+n*18); ht=(np.abs(np.sin(ph))<.30+.3*(1-fa))*np.clip(1-esc_*1.15,0,1)*np.clip((R-1)*9,0,1); o=o*(1-.62*ht[...,None])
    gy,gx=np.gradient(pedra); m=np.hypot(gx,gy)+1e-6
    for t in (.36,.52,.66):
        l=np.clip(2.3*k-np.abs(pedra-t)/m,0,1)*np.clip(1-esc_*1.2,0,1); o=o*(1-.75*l[...,None])
    # céu de papel pela boca, com pedaço da floresta
    ceu=np.array(hexa('#f3dfb4'))/255*(1.02-.20*np.clip(r,0,1)[...,None]**2)+.05*n[...,None]
    C=im('t/bosque-e.webp'); D=im('t/bosque-d.webp'); T=Image.new('RGBA',(W,H)); e=esc(C,ry*1.6/366); d=esc(D,ry*1.6/366); cola(T,e,x-rx*1.12-e.width*.30,y-ry*1.0); cola(T,d,x+rx*1.12-d.width*.70,y-ry*1.0); ta=alfa(T)*np.clip((y+ry*.60+n*90*k+n2*50*k-Y)/(46*k),0,1); tt=arr(T.convert('RGB')); ceu=poe(ceu,tt*.62+np.array(hexa('#e8c78c'))/255*.42,ta*.85)
    m_=np.clip((1-R)*rx/3/k,0,1); pap=np.clip((1.045+n3*.09-R)*rx/3/k,0,1); o=poe(o,np.array(hexa('#d8c39a'))/255*.92,pap); o=poe(o,ceu,m_)
    l=np.exp(-((1-R)*rx/(2.6*k))**2); o=poe(o,np.array(hexa('#2E1C14'))/255,l*.8)
    # a Morte, enorme, debruçada
    M=im('death.webp').crop((0,0,469,600)); ff=Image.new('L',(471,602)); ff.paste(M.getchannel('A').point(lambda v:255 if v>100 else 0),(1,1)); ImageDraw.floodfill(ff,(0,0),128); bu=np.asarray(ff)[1:601,1:470]==0; pp=np.asarray(M).copy(); pp[bu]=(34,24,22,255); M=limpa(Image.fromarray(pp,'RGBA')); pp=np.asarray(M).copy(); cl=(pp[...,2]>222); pp[cl&(np.mgrid[0:600,0:469][0]>150),:3]=(214,200,170); re_=pp[92:136,242:284]; br=(re_[...,:3].astype(int).max(-1)-re_[...,:3].astype(int).min(-1)<34)&(re_[...,:3].mean(-1)>95)|(re_[...,3]<250); br=np.asarray(Image.fromarray((br*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)))>0; re_[br]=(34,24,22,255); M=Image.fromarray(pp,'RGBA'); m=esc(M,alt/470); m=m.rotate(8,Image.BICUBIC,expand=False,center=(m.width*.5,alt*.45)); T=Image.new('RGBA',(W,H)); cola(T,m,cx-m.width*.52,topo); al=alfa(T); tt=arr(T.convert('RGB')); 
    # sobra da luz entre as costuras; some no escuro para baixo
    al=al*np.clip((topo+alt*(.97+.16*luz)-Y+n*80*k)/(alt*.12),0,1)
    g=tt.mean(-1,keepdims=True); osso0=np.clip((g[...,0]-.42)*6,0,1)*(tt[...,0]-tt[...,2]<.45); g=g*(1-(1-luz)*.86*osso0[...,None]); verm=np.clip((tt[...,0]-tt[...,1]*1.75)*7,0,1)*(tt[...,0]>.3); esc2=g*np.array([.30,.24,.22])+np.array(hexa('#0f0a0b'))/255*.8
    # raios que ela corta: a luz vaza pelos lados
    fora=m_*(1-al); q=np.asarray(img(np.repeat(fora[...,None],3,-1)).resize((W//8,H//8))).astype(float)[...,0]/255; ac=np.zeros_like(q); h_,w_=q.shape; yy,xx=np.mgrid[0:h_,0:w_].astype(float)
    ox,oy=x/8,(y-ry*.7)/8
    for i in range(46):
        f=1-i*.0165; xs=(ox+(xx-ox)*f).clip(0,w_-1).astype(int); ys=(oy+(yy-oy)*f).clip(0,h_-1).astype(int); ac+=q[ys,xs]*(1-i/52)
    ac=np.asarray(Image.fromarray((ac/ac.max()*255).astype('uint8')).resize((W,H),Image.BICUBIC))/255.
    ac=ac*(.72+.7*(reg(H,W,130*k,130*k,s+9)(X,Y)-.2))
    o=o+ac[...,None]*np.array([.95,.70,.42])*.55*(1-m_[...,None])
    o=poe(o,esc2,al); o=poe(o,np.array(hexa('#A3222C'))/255*(.45+1.0*g),verm*al)
    # contorno de luz: só onde a boca clara está atrás, quebrado
    b=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3.4*k)))/255.; ry_,rx_=np.gradient(b); mm=np.hypot(rx_,ry_)+1e-6; cl=np.asarray(Image.fromarray((fora*255).astype('uint8')).filter(ImageFilter.GaussianBlur(26*k)))/255.
    rim=np.clip((.93-b)/.2,0,1)*al*np.clip(cl*2.4,0,1)*np.clip(.35+n2*2.6+.4,0,1); o=poe(o,np.array(hexa('#ffdf9e'))/255,rim*.95)
    # um fio de luz desenha metade do crânio
    osso=np.clip((g[...,0]-.55)*6,0,1)*al*(1-verm); lado=np.clip(.5+(X-(cx-alt*.02))/(alt*.11)*-.9,0,1); o=poe(o,tt*np.array([.80,.66,.48]),osso*lado*.62*luz); mo=osso*luz*(X<cx-alt*.20)*(Y>topo+alt*.45); o=poe(o,tt*np.array([1.0,.88,.68]),mo*.92)
    # poeira só dentro da luz
    r_=np.random.default_rng(s); A=Image.new('L',(W,H)); d=ImageDraw.Draw(A)
    for _ in range(150):
        u,v=r_.uniform(0,W),r_.uniform(0,H); t=r_.uniform(.7,2.4)*k; d.ellipse([u-t,v-t*.8,u+t,v+t*.8],fill=int(r_.uniform(90,230)))
    po=np.asarray(A)/255.*np.clip(ac*1.7,0,1)*(1-al*.8); o=poe(o,np.array(hexa('#ffe6b0'))/255,po)
    return img(o*papel(W,H,s)[...,None]*vinheta(W,H,x/W,(y+ry*.4)/H,.5))
if __name__=='__main__':
    q=sys.argv[1]; l=0 if q.endswith('0') else 1; n='mor' if l==0 else 'mor2'
    if q[:3]=='cel': cena(780,1688,2,*((430,1180,-20) if l==0 else (478,1010,4)),((385,470,350,430) if l==0 else (385,420,350,360)),luz=l).save(n+'-cel.png')
    else: cena(1440,900,1.35,*((800,900,-60) if l==0 else (800,690,-14)),(760,300,560,290),luz=l).save(n+'-pc.png')
