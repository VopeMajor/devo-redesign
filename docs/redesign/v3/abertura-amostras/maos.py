import sys
from cenas import *
def cena(W,H,k,cx,chao,alt,sx,sy,sr,s=6):
    """hands: contraluz, o melhor instante do dia; ao longe, o muro e as espadas que eles esquecem"""
    Y,X=np.mgrid[0:H,0:W].astype(float); n=reg(H,W,150*k,110*k,s)(X,Y)-.5; n2=reg(H,W,26*k,26*k,s+1)(X,Y)-.5
    u=np.clip(Y/chao,0,1)[...,None]; o=np.array(hexa('#e6b58d'))/255*(1-u)+np.array(hexa('#f7e3b6'))/255*u; o=o+.05*n[...,None]
    # sol pintado em anéis tortos de aguada
    r=np.hypot(X-sx,Y-sy)/sr+n*.10+n2*.035
    for t,c,a in ((1.75,'#f4d3a0',.55),(1.38,'#f8dca8',.7),(1.0,'#fbe7bd',1),(.80,'#fdf0cf',1),(.52,'#fff8e4',1)):
        m=np.clip((t-r)*sr/(2.2*k),0,1); o=poe(o,np.array(hexa(c))/255,m*a)
    l=np.exp(-((r-1)*sr/(1.5*k))**2)*np.clip(.5+n2*3.4,0,1)*.55; o=poe(o,np.array(hexa('#b5714a'))/255,l)
    # raios à mão
    F=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(F); rr=np.random.default_rng(s)
    for i in range(54):
        a=i/54*2*np.pi+rr.normal(0,.02); b=sr*rr.uniform(1.12,1.2); e=b+sr*rr.uniform(.08,.34); q=curva((sx+b*np.cos(a),sy+b*np.sin(a)),(sx+(b+e)/2*np.cos(a+.012),sy+(b+e)/2*np.sin(a+.012)),(sx+e*np.cos(a),sy+e*np.sin(a)),n=8); d.line([(p*2,v*2) for p,v in q],fill=(196,120,78,150),width=max(2,round(rr.uniform(1,2.4)*k)))
    # muro de tijolos e espadas fincadas, longe, em azul acinzentado
    ty=chao-alt*.60; M=Image.new('RGBA',(W*2,H*2)); dm=ImageDraw.Draw(M); cm=(124,136,142,255); ln=(72,82,92,255)
    x=-20.; 
    pts=[(-10,H)]
    while x<W+30: h=rr.uniform(-7,9)*k+ (26*k if 0 else 0); pts+= [(x,ty+h),(x+34*k,ty+h+rr.uniform(-3,3)*k)]; x+=34*k
    pts+=[(W+40,H)]; dm.polygon([(a*2,b*2) for a,b in pts],fill=cm)
    for j in range(16):
        yy=ty+(8+j*13)*k
        for i in range(int(W/(27*k))+2):
            xx=(i*27-(13 if j%2 else 0))*k+rr.uniform(-1.5,1.5)*k
            if rr.random()<.72: c=[(132,143,148),(116,128,136),(142,150,150)][rr.integers(3)]; dm.polygon([((xx+a)*2,(yy+b)*2) for a,b in ((0,0),(24*k,rr.uniform(-1,1)*k),(24*k,10.5*k),(rr.uniform(-1,1)*k,11*k))],fill=c+(255,),outline=ln)
    for i in range(int(W/(58*k))+1):
        x=(24+i*58)*k+rr.uniform(-12,12)*k; h=rr.uniform(70,112)*k; a=rr.normal(0,.09); b0=ty+14*k; P=lambda u_,v_:((x+u_*np.cos(a)+v_*np.sin(a))*2,(b0-v_*np.cos(a)+u_*np.sin(a))*2)
        w=3.6*k; dm.polygon([P(-w,0),P(w,0),P(w*.86,h*.70),P(-w*.86,h*.70)],fill=(150,160,164,255),outline=ln); dm.line([P(0,4*k),P(0,h*.66)],fill=(104,116,124,255),width=round(1.4*k)); 
        dm.polygon([P(-15*k,h*.69),P(-13*k,h*.745),P(0,h*.725),P(13*k,h*.745),P(15*k,h*.69),P(0,h*.695)],fill=(104,112,118,255),outline=ln); dm.polygon([P(-2.6*k,h*.73),P(2.6*k,h*.73),P(2.2*k,h*.92),P(-2.2*k,h*.92)],fill=(110,92,84,255),outline=ln); q=P(0,h*.955); t=4.6*k; dm.ellipse([q[0]-t*2,q[1]-t*2,q[0]+t*2,q[1]+t*2],fill=(120,122,120,255),outline=ln)
    M.alpha_composite(F); F=M.resize((W,H),Image.LANCZOS); fa=alfa(F); luz=np.exp(-(np.hypot(X-sx,Y-sy)/(sr*1.9))**2); o=poe(o,arr(F.convert('RGB'))*.80+np.array([.20,.17,.12]),fa*(.80-.62*luz))
    # colinas e bosques
    C=im('wallpaper.webp').convert('RGB'); esq,dire=limpa(im('t/bosque-e.webp')),limpa(im('t/bosque-d.webp'))
    def camada(a,x0,y0,t,claro): 
        nonlocal o; T=Image.new('RGBA',(W,H)); cola(T,a,x0,y0); tt=arr(T.convert('RGB')); lu=np.exp(-(np.hypot(X-sx,Y-sy)/(sr*1.5))**2)[...,None]; tt=tt*np.array(t); al_=alfa(T); di=np.abs(X-cx)-alt*.40; al_=al_*np.where(Y>chao-a.height*.52,np.clip((di+n*120*k+n2*26*k)/(70*k),0,1),1); tt=tt*(1-claro-.35*lu)+np.array(hexa('#fbe2b0'))/255*(claro+.35*lu); o=poe(o,tt,al_)
    qe=chao/760*(1 if H>W else 2.05); e=esc(esq,qe*1.15); d_=esc(dire,qe*1.15); vao=alt*.62
    y0=chao-e.height+14*k; camada(e,cx-vao-e.width*.80,chao-e.height+14*k,(.94,.86,.80),.16); camada(d_,cx+vao-d_.width*.20,chao-d_.height+14*k,(.94,.86,.80),.16)
    # campo: morro pintado
    mo=chao-20*k+10*k*np.sin(X/(120*k)+1)+n*26*k; m=np.clip((Y-mo)/2,0,1); dd=np.clip((Y-chao)/(H-chao),0,1)[...,None]; g=np.array(hexa('#a79a58'))/255*(1-dd)+np.array(hexa('#3f4632'))/255*dd; t=np.floor((n+.5+n2*.3)*5)/5; g=g*(.84+.34*t[...,None]); lu=np.exp(-((X-sx)/(W*.42))**2-((Y-chao)/(90*k))**2)[...,None]; g=g+lu*np.array([.30,.22,.08]); o=poe(o,g,m)
    G_=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(G_)
    for _ in range(int(900 if H>W else 1300)):
        x=rr.uniform(-10,W+10); y=chao-14*k+(H-chao)*rr.random()**1.5; f=.5+1.9*(y-chao)/(H-chao); h=rr.uniform(8,22)*k*max(f,.4); a=rr.normal(0,.35); q=curva((x,y),(x+h*.3*a,y-h*.55),(x+h*a,y-h),n=6); z=(y-chao)/(H-chao); c=(np.array(hexa('#c9b468'))*(1-z)+np.array(hexa('#2c3426'))*z) if rr.random()<.55 else (np.array(hexa('#5d5c38'))*(1-z)+np.array(hexa('#1d231b'))*z); d.line([(p*2,v*2) for p,v in q],fill=tuple(int(v) for v in c.clip(0,255))+(255,),width=max(2,round(2.2*k*max(f,.5))))
    G_=G_.resize((W,H),Image.LANCZOS); o=poe(o,arr(G_.convert('RGB')),alfa(G_))
    # os dois
    a=par(alt); T=Image.new('RGBA',(W,H)); x0,y0=cx-a.width/2,chao-a.height+10*k; 
    so=a.getchannel('A').transpose(1).transform((round(a.width*1.0),round(a.height*.62)),Image.AFFINE,(1,0,0,0,1/.62,0),Image.BICUBIC); S_=Image.new('L',(W,H)); S_.paste(so,(round(x0),round(chao+4*k))); s_=np.asarray(S_.filter(ImageFilter.GaussianBlur(5*k)))/255.; o=o*(1-.52*s_[...,None]*np.clip(1-(Y-chao)/(alt*.62),0,1)[...,None])
    cola(T,a,x0,y0); al=alfa(T); tt=arr(T.convert('RGB')); b=np.asarray(T.getchannel('A').filter(ImageFilter.GaussianBlur(13*k)))/255.
    g=tt.mean(-1,keepdims=True); tt=(g+(tt-g)*1.32)*np.array([.97,.90,.88])*(.90+.16*np.clip((chao-Y)/alt,0,1))[...,None]; o=poe(o,tt,al)
    b2=np.asarray(T.getchannel('A').filter(ImageFilter.GaussianBlur(3.0*k)))/255.; gy,gx=np.gradient(b2); m=np.hypot(gx,gy)+1e-6; vx,vy=(sx-X),(sy-Y); vm=np.hypot(vx,vy)+1; ori=np.clip(-(gx*vx+gy*vy)/(m*vm)*1.4+.15,0,1); rim=np.clip((.90-b2)/.2,0,1)*al*ori*np.clip(.65+n2*2,0,1); o=poe(o,np.array(hexa('#fff0c4'))/255,rim)
    # o fio frouxo entre os pulsos
    F=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(F); e=a.height/693; P=lambda x,y:((x0+x*e)*2,(y0+y*e)*2); w0=max(2.8*k,3)*2*.8
    w0=1.7*k*2; corda(d,curva(P(247,370),P(250,410),P(262,452),P(279,462),P(292,440),P(299,402),P(301,377),n=26),w0)
    corda(d,curva(P(237,362),P(250,375),P(264,368),n=12),w0); corda(d,curva(P(287,364),P(300,379),P(313,373),n=12),w0)
    F=F.resize((W,H),Image.LANCZOS); fa=alfa(F); o=o*(1-.35*np.roll(fa,(round(4*k),round(2*k)),(0,1))[...,None]); o=poe(o,arr(F.convert('RGB')),fa)
    # sementes no ar e galho escuro no primeiro plano
    A=Image.new('RGBA',(W*2,H*2)); d=ImageDraw.Draw(A)
    for _ in range(34 if H>W else 46):
        x,y=rr.uniform(0,W)*2,rr.uniform(H*.08,chao*1.05)*2; t=rr.uniform(3.5,8)*k*2; 
        if abs(x/2-cx)<a.width*.56 and y/2>y0-30*k: continue
        an=rr.uniform(-.8,.8); 
        for j in range(9): b=an-np.pi/2+(j-4)*.24; d.line([(x,y),(x+t*np.cos(b),y+t*np.sin(b))],fill=(255,248,226,235),width=max(2,round(.9*k)))
        d.line([(x,y),(x-t*.9*np.cos(an-np.pi/2),y-t*.9*np.sin(an-np.pi/2))],fill=(150,100,70,255),width=max(2,round(1.2*k)))
    A=A.resize((W,H),Image.LANCZOS); o=poe(o,arr(A.convert('RGB')),alfa(A))
    o=o+brilho(H,W,sx,sy,sr*1.5,'#ffb45a',.13)
    # moldura escura de folhas e tronco, só nos cantos, fora do rosto deles
    a_=esq.crop((0,0,354,250)); b_=dire.crop((0,0,372,250)); z=(H*.86 if H>W else H*1.18)/250; T=Image.new('RGBA',(W,H)); f1=esc(a_,z); f2=esc(b_,z)
    cola(T,f1,-f1.width*(.70 if H>W else .52),-H*.05); cola(T,f2,W-f2.width*(.27 if H>W else .40),-H*(.36 if H>W else .30)); T=T.filter(ImageFilter.GaussianBlur(3.0*k)); 
    corte=np.clip((np.abs(X-cx)-alt*.40)/(40*k),0,1)*np.clip((chao+60*k-Y)/(120*k)+.0,0,1) if H<W else np.where(X<W*.5,1,np.clip((H*.20-Y)/(30*k),0,1))*np.clip((chao+40*k-Y)/(140*k),0,1)
    o=poe(o,arr(T.convert('RGB'))*np.array([.34,.27,.25]),alfa(T)*0)
    return img(o*papel(W,H,s)[...,None]*vinheta(W,H,cx/W,.42,.42))
if __name__=='__main__':
    if sys.argv[1]=='cel': cena(780,1688,2,392,1090,790,470,560,270).save('feliz-cel.png')
    else: cena(1440,900,1.35,610,660,500,800,300,215).save('feliz-pc.png')
