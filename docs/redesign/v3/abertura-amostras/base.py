import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
P='C:/Users/blake/devo-v3/public/images/prologue/'
def im(f): return Image.open(P+f).convert('RGBA')
def limpa(a,n=1):
    # recua a borda para tirar a franja clara do recorte
    al=a.getchannel('A').filter(ImageFilter.MinFilter(3)) if n else a.getchannel('A'); a=a.copy(); a.putalpha(al); return a
def esc(a,s,giz=True):
    """amplia a pintura mantendo a linha firme"""
    if isinstance(s,(int,float)): s=(max(1,round(a.width*s)),max(1,round(a.height*s)))
    f=s[0]/a.width; p=np.asarray(a).astype(float); p[...,:3]*=p[...,3:]/255; q=[Image.fromarray(p[...,i].astype('float32')).resize(s,Image.LANCZOS) for i in range(4)]
    q=np.stack([np.asarray(x) for x in q],-1); al=q[...,3].clip(0,255); rgb=q[...,:3]*255/np.maximum(al,1)[...,None]
    if f>1.2: al=((al-128)*min(f,3)+128).clip(0,255)
    o=Image.fromarray(np.dstack([rgb,al]).clip(0,255).astype('uint8'),'RGBA')
    if f>1.2 and giz:
        c=o.getchannel('A'); r=o.convert('RGB').filter(ImageFilter.UnsharpMask(1.3*f,75,3)); r.putalpha(c); o=r
    return o
rng=np.random.default_rng(7)
def ruido(w,h,cel,oit=4,s=1):
    r=np.random.default_rng(s); o=np.zeros((h,w)); a=1; t=0
    for _ in range(oit):
        n=r.random((max(2,int(h/cel)+2),max(2,int(w/cel)+2))).astype('float32'); o+=a*np.asarray(Image.fromarray(n).resize((w,h),Image.BICUBIC)); t+=a; a*=.55; cel=max(cel/2,1.01)
    o/=t; return (o-o.min())/(o.max()-o.min())
def papel(w,h,s=3):
    """fibra e mancha de papel velho, multiplicador perto de 1"""
    g=ruido(w,h,260,5,s); f=np.random.default_rng(s).random((h,w)).astype('float32'); f=(f+np.roll(f,1,0)+np.roll(f,1,1)+np.roll(f,(1,1),(0,1)))/4; f=(f-f.mean())/f.std(); v=ruido(w,h,5,2,s+1)
    return .9+.12*g+.022*f+.05*(v-.5)
def arr(i): return np.asarray(i.convert('RGB')).astype(float)/255
def img(a): return Image.fromarray((a.clip(0,1)*255).astype('uint8'))
def cola(b,a,x,y): b.alpha_composite(a,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y)))) if x<b.width and y<b.height and x+a.width>0 and y+a.height>0 else None
def hexa(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))
def tinge(a,m,sat=1):
    p=np.asarray(a).astype(float); g=p[...,:3].mean(-1,keepdims=True); p[...,:3]=(g+(p[...,:3]-g)*sat)*np.array(m); return Image.fromarray(p.clip(0,255).astype('uint8'),'RGBA')
def corda(d,pts,w,cor='#a3222c',esc_='#4a1015',luz='#d8564f'):
    """fio de dois cabos torcidos"""
    p=np.array(pts,float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=int(s[-1]/1.2)+2; t=np.linspace(0,s[-1],n); x=np.interp(t,s,p[:,0]); y=np.interp(t,s,p[:,1])
    d.line(list(zip(x,y)),fill=esc_,width=round(w*1.75),joint='curve'); d.line(list(zip(x,y)),fill=cor,width=round(w),joint='curve')
    dx=np.gradient(x); dy=np.gradient(y); m=np.hypot(dx,dy)+1e-6; pas=max(3,int(w*1.5/1.2))
    for i in range(0,n-pas,pas):
        j=i+max(2,pas//2); a=(x[i]-dy[i]/m[i]*w*.42,y[i]+dx[i]/m[i]*w*.42); b=(x[j]+dy[j]/m[j]*w*.42,y[j]-dx[j]/m[j]*w*.42); d.line([a,b],fill=luz if (i//pas)%2 else esc_,width=max(1,round(w*.28)))
def curva(*p,n=60):
    """Catmull-Rom pelos pontos"""
    p=[np.array(q,float) for q in p]; p=[2*p[0]-p[1]]+p+[2*p[-1]-p[-2]]; o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    o.append(p[-2]); return [tuple(q) for q in o]
def vinheta(w,h,cx=.5,cy=.45,f=.75):
    y,x=np.mgrid[0:h,0:w]; r=np.hypot((x/w-cx)*1.15,(y/h-cy)); return (1-f*np.clip((r-.32)/.62,0,1)**1.4)[...,None]
