from base import *
def tubo(d,pts,rs,fill):
    p=curva(*pts,n=24); r=np.interp(np.linspace(0,1,len(p)),np.linspace(0,1,len(rs)),rs)
    for (x,y),q in zip(p,r): d.ellipse([x-q,y-q,x+q,y+q],fill=fill)
    return p,r
def mao(S=3):
    """costas da mão direita de uma criança, dedos para cima, vista por quem a ergue; coberta de fuligem"""
    W,H=420,900; o=Image.new('RGBA',(W*S,H*S)); sc=lambda ps:[(x*S,y*S) for x,y in ps]
    pecas=[ # de trás para a frente: antebraço+palma, dedos, polegar
      ('dedo',[(281,262),(303,196),(312,140),(316,98)],[22,20.5,18.5,15]),      # mínimo
      ('dedo',[(241,240),(252,156),(255,92),(253,46)],[25,23.5,21,16.5]),   # anular
      ('dedo',[(196,234),(193,142),(189,72),(184,24)],[26,24.5,22,17]),     # médio
      ('dedo',[(151,248),(134,164),(123,104),(113,62)],[25,23.5,20.5,16]),      # indicador
      ('palma',None,None),
      ('dedo',[(140,372),(96,322),(66,276),(52,236)],[34,28,23,17]),        # polegar
    ]
    base=Image.new('L',o.size); linha=Image.new('L',o.size)
    prof=np.zeros((H*S,W*S))
    for k,(t,ps,rs) in enumerate(pecas):
        m=Image.new('L',o.size); d=ImageDraw.Draw(m)
        if t=='dedo': tubo(d,sc(ps),[r*S for r in rs],255)
        else:
            c=curva((124,262),(150,236),(196,226),(244,232),(290,256),(304,300),(296,362),(274,420),(258,470),(256,560),(266,905),(122,905),(140,560),(142,480),(120,420),(108,350),(112,296),(124,262),n=20); d.polygon(sc(c),fill=255)
        a=np.asarray(m)/255.; mm=np.asarray(m.filter(ImageFilter.GaussianBlur(9*S)))/255.
        # volume: altura vem do borrão da própria forma
        prof=np.where(a>.5,np.clip((mm-.35)/.65,0,1),prof)
        er=np.asarray(m.filter(ImageFilter.GaussianBlur(1.1*S)))/255.
        L=np.exp(-((er-.5)/.23)**2); 
        lw=np.asarray(linha)/255.; lw=np.where(a>.5,0,lw) if t=='dedo' and k==5 else (np.where((a>.5),lw*0,lw))
        # onde o dedo nasce da palma, a linha some
        Y=np.mgrid[0:H*S,0:W*S][0]/S; X=np.mgrid[0:H*S,0:W*S][1]/S
        if t=='palma': L=L*np.where(Y<300,0,1); _=(np.where(Y<262,np.clip((np.abs(((X-172)%47)-23.5)-15)/6,0,1)*.0+np.where((np.abs(X-172)<7)|(np.abs(X-219)<7)|(np.abs(X-264)<7),.9,0),1))
        if k==5: L=L*np.clip(1-((X-112)/40),0,1)
        lw=np.maximum(lw,L); linha=Image.fromarray((lw.clip(0,1)*255).astype('uint8')); base=ImageChops.lighter(base,m)
    # dobras dos nós e unhas
    d=ImageDraw.Draw(linha)
    for x,y,a,l in ((130,158,-12,15),(191,140,-2,17),(253,152,3,16),(304,192,12,14),(121,103,-12,11),(188,80,-3,12),(255,98,-1,12),(312,141,6,10),(82,296,-38,14)):
        a=np.deg2rad(a)
        for q in (-4,3): d.line(sc(curva((x-l*np.cos(a)*.8-q*np.sin(a),y-l*np.sin(a)*.8+q*np.cos(a)),(x-q*1.4*np.sin(a),y+q*1.9*np.cos(a)),(x+l*np.cos(a)*.8-q*np.sin(a),y+l*np.sin(a)*.8+q*np.cos(a)),n=8)),fill=150,width=round(1.5*S))
    b=np.asarray(base)/255.; l=np.asarray(linha)/255.
    un=Image.new('L',o.size); du=ImageDraw.Draw(un)
    for x,y,a,r in ((113,64,-10,9.5),(184,27,-3,10.5),(253,50,2,10),(316,100,3,8.8),(54,242,-22,10)):
        a=np.deg2rad(a); p=[]
        for t in np.linspace(0,2*np.pi,40): u,v=r*np.cos(t)*(1 if np.sin(t)>0 else .92),r*1.25*np.sin(t); p.append((x+u*np.cos(a)-v*np.sin(a),y+u*np.sin(a)+v*np.cos(a)))
        du.polygon(sc(p),fill=255)
    uf=np.asarray(un)/255.; ue=np.exp(-((np.asarray(un.filter(ImageFilter.GaussianBlur(.9*S)))/255.-.5)/.25)**2)
    h,w=b.shape; Y,X=np.mgrid[0:h,0:w]/S
    pele=np.array(hexa('#d9a880'))/255; som=np.array(hexa('#5a3426'))/255; ful=np.array(hexa('#1d1412'))/255
    mu=np.asarray(base.filter(ImageFilter.GaussianBlur(10*S)))/255.; fz=np.clip((262-Y)/40,0,1); v=np.where(prof>0,np.clip((mu-.4)/.6,0,1),0); gy,gx=np.gradient(G2(v,3*S)); n=ruido(w,h,70*S,3,5); n2=ruido(w,h,20*S,4,8)
    q=.42+1.0*(v-.55)+gy*22*S+(n-.5)*.16+(n2-.5)*.10-.62*np.clip((470-Y)/300,0,1)+.10
    tons=[hexa(x) for x in ('#170d0b','#45241a','#8a4f35','#c48a5e')]; c=np.zeros((h,w,3))+np.array(tons[0])/255
    for t,k in zip((.34,.62,.88),tons[1:]):
        m_=np.clip((q-t)*60,0,1)[...,None]; c=c*(1-m_)+np.array(k)/255*m_
    ht=(np.abs(np.sin((X*.9+Y*.62)*.85))<.30)*np.clip((.56-q)*7,0,1)*np.clip((q-.36)*30,0,1)*.75; c=c*(1-ht[...,None])+np.array(tons[0])/255*ht[...,None]
    c=np.where((uf>.5)[...,None],np.array(hexa('#5c3a29'))/255,c)
    lk=np.clip(l+ue*.75,0,1)[...,None]; c=c*(1-lk)+np.array(hexa('#0e0706'))/255*lk
    # luz do fogo nas beiras de cima, quebrada
    er=np.asarray(base.filter(ImageFilter.GaussianBlur(3.2*S)))/255.; ry,rx=np.gradient(er); m=np.hypot(rx,ry)+1e-6; vir=np.clip(ry/m*.75+.30+np.abs(rx/m)*.28,0,1)
    r=np.clip((.86-er)/.24,0,1)*vir*np.clip((n2-.30)*3.4,0,1)*np.clip((640-Y)/330,0,1); c=c*(1-r[...,None]*.96)+np.array(hexa('#FFB84A'))/255*r[...,None]*.92
    im_=Image.fromarray((np.dstack([c,b]).clip(0,1)*255).astype('uint8'),'RGBA')
    return im_.resize((W*S//1,H*S//1)) if 0 else im_
def G2(a,r): 
    from fogo2 import G; return G(a,r)
if __name__=='__main__':
    m=mao(3); m.save('mao.png'); b=Image.new('RGBA',(840,1400),(210,80,20,255)); q=m.resize((653,1400),Image.LANCZOS); b.alpha_composite(q); f=Image.open('fogo.png').convert('RGBA').resize((993,1400)); o=Image.new('RGB',(1840,1400)); o.paste(b,(0,0)); o.paste(f,(850,0)); o.save('t1.png')
