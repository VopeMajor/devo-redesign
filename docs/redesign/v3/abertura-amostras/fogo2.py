from base import *
def G(a,r):
    n=int(r*3)+1; k=np.exp(-np.arange(-n,n+1)**2/(2*r*r)); k/=k.sum(); a=np.pad(a,n,mode='edge'); a=np.apply_along_axis(np.convolve,0,a,k,'valid'); return np.apply_along_axis(np.convolve,1,a,k,'valid')
def reg(h,w,cx,cy,s):
    """ruído liso lido em coordenadas livres"""
    n=np.random.default_rng(s).random((97,97)).astype('float32'); n[-1]=n[0]; n[:,-1]=n[:,0]
    def f(x,y):
        x=(x/cx)%96; y=(y/cy)%96; x0=np.floor(x).astype(int)%96; y0=np.floor(y).astype(int)%96; a=x-np.floor(x); b=y-np.floor(y); a=a*a*(3-2*a); b=b*b*(3-2*b)
        return (n[y0,x0]*(1-a)+n[y0,x0+1]*a)*(1-b)+(n[y0+1,x0]*(1-a)+n[y0+1,x0+1]*a)*b
    return f
def calor(w,h,base,alt,s=1,k=1,env=None):
    Y,X=np.mgrid[0:h,0:w].astype(float); u=(base-Y)/alt
    a=reg(h,w,150*k,210*k,s); b=reg(h,w,62*k,95*k,s+1); c=reg(h,w,26*k,50*k,s+2); d=reg(h,w,120*k,120*k,s+3); e=reg(h,w,48*k,46*k,s+4); g=reg(h,w,48*k,46*k,s+5)
    U=u.clip(0,1.6)
    # curvas que crescem com a altura: a ponta enrola
    wx=(d(X,Y)-.5)*150*k*U+(e(X,Y)-.5)*78*k*(U+.12); wy=(g(X,Y)-.5)*88*k*(U+.1)
    x=X+wx; y=Y+wy
    n=.60*a(x*1.25,y*.34)+.30*b(x*1.1,y*.30)+.12*c(x,y*.34)
    n=(n-.51)/.17  # ~desvio 1
    ev=env(X/w) if env else 1
    return 1-u/ev+n*.34*np.clip(u*2.0+.22,0,1.1), n
def fogo(w,h,base,alt,s=1,k=1,env=None,fundo=True,bandas=((.10,'#5E0A1C'),(.24,'#9E0F2A'),(.42,'#FF4F12'),(.60,'#FF8420'),(.74,'#FFB52E'),(.93,'#FFE066'))):
    S=2; H,n=calor(w*S//1,h*S,base*S,alt*S,s,k*S,env)
    o=np.zeros((h*S,w*S,3)); A=np.zeros((h*S,w*S)); H0=H
    gy,gx=np.gradient(H); m=np.hypot(gx,gy)+1e-5
    esp=ruido(w*S,h*S,90*S*k,2,s+40)  # espessura da linha varia como pincel
    ink=np.array(hexa('#4A0A14'))/255
    for i,(t,c) in enumerate(bandas):
        dist=(H-t)/m; al=(dist+.5).clip(0,1); cor=np.array(hexa(c))/255
        o=o*(1-al[...,None])+cor*al[...,None]; A=np.maximum(A,al)
        L=((.5,3.4),(.4,3.4),(.4,3.2),(0,1.4),(0,2.0),(0,1.4))[i]; g=(L[0]+(L[1]-L[0])*esp**1.6)*S*1.5*min(1,k*1.1)
        li=((g/2-np.abs(dist-g/2))+.5).clip(0,1)*(.95 if i<3 else .55); li=np.where(dist>-.5,li,0); lc=ink if i<3 else np.array(hexa('#B23A0A'))/255
        o=o*(1-li[...,None])+lc*li[...,None]
    # fibras de papel de seda que seguem a labareda
    fi=np.abs(np.sin(n*17)); fi=np.clip((.16-fi)/.16,0,1)*np.clip((H-.45)*4,0,1)*np.clip((1.25-H)*4,0,1)*.30; o=o*(1-fi[...,None])+np.array(hexa('#D8420F'))/255*fi[...,None]
    r=np.dstack([o,A]).clip(0,1); r=Image.fromarray((r*255).astype('uint8'),'RGBA').resize((w,h),Image.LANCZOS)
    if not fundo: return r
    F=fumaca(w,h,base,alt,s,k); F.alpha_composite(r); return F
def fumaca(w,h,base,alt,s=1,k=1):
    """volutas de gravura atrás do fogo"""
    Y,X=np.mgrid[0:h,0:w].astype(float); u=((base-Y)/(alt*1.9)).clip(0,1)[...,None]
    a=reg(h,w,210*k,170*k,s+60); b=reg(h,w,90*k,80*k,s+61); q=reg(h,w,170*k,150*k,s+62)
    v=a(X+(q(X,Y)-.5)*330*k,Y+(b(X,Y)-.5)*230*k)
    t=v+.10*ruido(w,h,60*k,3,s+70); q0=np.array(hexa('#B8340F'))*(1-u)**1.8+np.array(hexa('#1d0e0d'))*(1-(1-u)**1.8); o=q0*(.55+.85*t[...,None])
    # hachura de gravura só nas partes de sombra da voluta
    ph=(X*.55+Y*.85+26*k*np.sin(v*9))/(7.5*k)*np.pi; pr=np.clip((.60-t)*3.2,0,1); l=(np.clip(np.abs(np.sin(ph))-(1-.62*pr),0,1)*5).clip(0,1)[...,None]*.5; o=o*(1-l)+np.array(hexa('#140808'))*l
    return Image.fromarray(np.dstack([o.clip(0,255),np.full((h,w),255)]).astype('uint8'),'RGBA')
if __name__=='__main__': fogo(780,1100,1090,720,3,.95,env=lambda x:.75+.4*np.cos((x-.15)*4.4)).save('fogo.png')
