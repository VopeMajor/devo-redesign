from base import *
C=[hexa(x) for x in ('#9E0F2A','#FF4F12','#FFB52E','#FFE066')]
def suave(a,r): return np.asarray(Image.fromarray(a.astype('float32')).filter(ImageFilter.GaussianBlur(r)))
def amostra(n,x,y):
    h,w=n.shape; x=x%(w-1); y=y%(h-1); x0=x.astype(int); y0=y.astype(int); fx=x-x0; fy=y-y0
    return (n[y0,x0]*(1-fx)+n[y0,x0+1]*fx)*(1-fy)+(n[y0+1,x0]*(1-fx)+n[y0+1,x0+1]*fx)*fy
def linguas(w,h,semente,larg,alt,base,n,cor,linha='#4A0A14',dens=1,veio=None):
    """camada de labaredas desenhadas uma a uma: espinha em S, ponta em gancho, rasgo e gota"""
    r=np.random.default_rng(semente); SS=2; o=Image.new('RGBA',(w*SS,h*SS)); d=ImageDraw.Draw(o)
    xs=np.linspace(-larg*.4,w+larg*.4,n)+r.normal(0,larg*.16,n); ordem=np.argsort(r.random(n))
    for i in ordem:
        a=alt*r.uniform(.45,1.12); L=larg*r.uniform(.7,1.25); fase=r.uniform(0,6.28); lado=r.choice([-1,1]); t=np.linspace(0,1,64)
        cx=xs[i]+lado*L*.42*np.sin(t*4.4+fase)*t**.8+lado*L*.75*np.clip(t-.72,0,1)**1.6*5; cy=base-a*t+a*.10*np.clip(t-.86,0,1)*4
        wd=L*.5*(np.sin(np.pi*np.clip(t*.93+.22,0,1))**.8)*(1-t)**.55+.4; wd[0:6]*=np.linspace(1.35,1,6)
        dx=np.gradient(cx); dy=np.gradient(cy); m=np.hypot(dx,dy)+1e-6; nx,ny=-dy/m,dx/m
        e=list(zip(cx+nx*wd,cy+ny*wd)); f=list(zip(cx-nx*wd,cy-ny*wd)); pol=[(p[0]*SS,p[1]*SS) for p in e+f[::-1]]
        d.polygon(pol,fill=hexa(cor)+(255,))
        for lin,forte in ((e,1.15),(f,.75)):
            for k in range(3,62):
                g=max(1,round(SS*(1.1+2.1*np.sin(np.pi*k/63)*forte)*(w/780)**.5)); 
                if r.random()>.03: d.line([(lin[k][0]*SS,lin[k][1]*SS),(lin[k+1][0]*SS,lin[k+1][1]*SS)],fill=hexa(linha)+(255,),width=g)
        if veio:
            for q in (-.35,.1,.42):
                k0,k1=r.integers(6,16),r.integers(34,52); v=[((cx[k]+nx[k]*wd[k]*q)*SS,(cy[k]+ny[k]*wd[k]*q)*SS) for k in range(k0,k1)]
                for j in range(len(v)-1): d.line([v[j],v[j+1]],fill=hexa(veio)+(255,),width=max(1,round(SS*2.4*np.sin(np.pi*j/len(v)))))
        if r.random()<.55: # gota que se solta
            gx=cx[-1]+lado*L*r.uniform(.05,.4); gy=cy[-1]-a*r.uniform(.08,.2); s=L*r.uniform(.08,.17); g=curva((gx,gy-s*2.2),(gx+s*.75,gy),(gx,gy+s),(gx-s*.7,gy),(gx+lado*s*.2,gy-s*2.2),n=8); g=[(x*SS,y*SS) for x,y in g]; d.polygon(g,fill=hexa(cor)+(255,)); d.line(g,fill=hexa(linha)+(255,),width=SS*2)
    return o.resize((w,h),Image.LANCZOS)
def fogo(w,h,base,alt,s=1,k=1):
    """fogo inteiro: fumaça, vinho, laranja, amarelo, miolo"""
    L=150*k; o=Image.new('RGBA',(w,h))
    y=np.mgrid[0:h,0:w][0]; g=np.clip((y-(base-alt*1.5))/(alt*1.5),0,1); f=ruido(w,h,190*k,4,s+9)
    fundo=np.array(hexa('#2B1614'))*(1-g[...,None]**.8)+np.array(hexa('#D8420F'))*g[...,None]**.8; fundo*= (.62+.6*f[...,None]); o=Image.fromarray(np.dstack([fundo.clip(0,255),np.full((h,w),255)]).astype('uint8'),'RGBA')
    for cor,a,l,n,v,sd in (('#7A0B22',1.0,1.5,.85,None,1),('#9E0F2A',.86,1.25,1.1,'#C2212F',2),('#FF4F12',.66,1.05,1.4,'#FF7A1E',3),('#FF7A1E',.5,.85,1.5,None,4),('#FFB52E',.38,.7,1.9,'#FF7A1E',5),('#FFE066',.2,.5,2.3,'#FFB52E',6)):
        o.alpha_composite(linguas(w,h,s*31+sd,L*l,alt*a,base+12*k,max(4,int(w/(L*l)*n*1.5)),cor,veio=v,linha='#4A0A14' if sd<5 else '#A8350C'))
    return o
if __name__=='__main__': fogo(780,1100,1090,900,3).save('fogo.png')
