# os três lugares da corrida vista por trás, em vetor: contorno grosso e liso, cor chapada (dono: "do mesmo traço dos personagens")
# sai: pisos, paredes e tetos que emendam; móveis e perigos altos soltos. Unidades de quem corre (640 = altura da Ema)
import math,random,sys,json
S=sys.argv[1]+'/ft3/';argv=sys.argv;sys.argv=['',argv[1]]
src=open('estudio-tras.py',encoding='utf8').read();exec(src[:src.index('# janelas e papéis presos')]) # móveis do estúdio aprovado
K='#100f0d';TIN=K;CRE='#fdebbe';SAI=[]
def mist(a,b,t):a=[int(a[i:i+2],16) for i in(1,3,5)];b=[int(b[i:i+2],16) for i in(1,3,5)];return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def svg(n,w,h,corpo,esc=1,vb=None,ondula=0,op=False):
  f=f'<filter id="m" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="1" seed="{len(n)}"/><feDisplacementMap in="SourceGraphic" scale="{ondula}" xChannelSelector="R" yChannelSelector="G"/></filter>' if ondula else ''
  open(S+n+'.svg','w',encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{round(w*esc)}" height="{round(h*esc)}" viewBox="{vb or f"0 0 {w} {h}"}"><defs>{f}</defs><g {"filter=%surl(#m)%s"%(chr(34),chr(34)) if ondula else ""} stroke="{K}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">{corpo}</g></svg>');SAI.append([n,round(w*esc),round(h*esc),op])
def R_(x,y,w,h,f,s=1,ex=''):return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}" {"" if s else "stroke=%snone%s"%(chr(34),chr(34))} {ex}/>'
def torto(x0,y0,x1,y1,r,a=5,n=5,w=9,cor=K): # linha à mão: começa e acaba no lugar certo, para emendar
  P=[(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n) for k in range(n+1)];hz=abs(x1-x0)>abs(y1-y0);P=[(x+(0 if hz or k in(0,n) else r.uniform(-a,a)),y+(r.uniform(-a,a) if hz and k not in(0,n) else 0)) for k,(x,y) in enumerate(P)]
  d=f'M{P[0][0]:.1f} {P[0][1]:.1f}'
  for k in range(n):
    a_,b,c,e_=P[max(0,k-1)],P[k],P[k+1],P[min(n,k+2)];d+=f' C{b[0]+(c[0]-a_[0])/6:.1f} {b[1]+(c[1]-a_[1])/6:.1f} {c[0]-(e_[0]-b[0])/6:.1f} {c[1]-(e_[1]-b[1])/6:.1f} {c[0]:.1f} {c[1]:.1f}'
  return f'<path d="{d}" fill="none" stroke="{cor}" stroke-width="{w}"/>'
PW,PH=1450,2136 # piso: 2,4 unidades de profundidade
def tab(o,x0,x1,n,cor,claro,r,cortes,escuro):
  w=(x1-x0)/n;o.append(R_(x0,-20,x1-x0,PH+40,cor,0))
  for k in range(n):
    a=x0+w*k;y0=r.uniform(120,500);y=[y0+j*PH/cortes+r.uniform(-90,90) for j in range(cortes)]
    for j in range(cortes):
      A_,B_=y[j],y[(j+1)%cortes]+(PH if j==cortes-1 else 0)
      if r.random()<.45:
        o.append(R_(a,A_,w,B_-A_,claro,0))
        if B_>PH:o.append(R_(a,-10,w,B_-PH+10,claro,0))
    for j in range(cortes):
      o.append(torto(a,y[j],a+w,y[j],r,3,3,10))
      for q in(.24,.76):
        for d in(-26,26):o.append(f'<ellipse cx="{a+w*q:.0f}" cy="{y[j]+d:.0f}" rx="6" ry="8" fill="{K}" stroke="none"/>')
      if r.random()<.2:
        c=(y[j]+r.uniform(180,330));X=a+w*r.uniform(.35,.6);c=min(PH-90,c);o.append(f'<path d="M{X-13:.0f} {c:.0f} q13 -26 26 0 q-13 26 -26 0Z M{X-30:.0f} {c+10:.0f} m-2 -4 q-14 -34 6 -58 m52 58 q16 -30 -2 -60" fill="none" stroke="{escuro}" stroke-width="7"/>')
    if k:o.append(torto(a,-2,a,PH+2,r,3,7,9))
def fita_(o,x,w,cor,r):
  o.append(R_(x-w/2,-10,w,PH+20,cor,0));o+= [torto(x-w/2,-2,x-w/2,PH+2,r,2.5,9,8),torto(x+w/2,-2,x+w/2,PH+2,r,2.5,9,8)]
X=lambda v:v+725
r=random.Random(3);o=[]
tab(o,0,200,1,'#2f3f24','#384a2a',r,2,'#1d2917');tab(o,1250,1450,1,'#2f3f24','#384a2a',r,2,'#1d2917')
for k in(-1,0,1):tab(o,X(k*350-175),X(k*350+175),3,'#43572f','#4c6135',r,3,'#2c3b20')
for x in(-525,-175,175,525):fita_(o,X(x),22,'#d9cb95',r)
svg('chao-estudio',PW,PH,''.join(o),1,op=True)
# canos: lajes de pedra, canaleta de tinta nas beiras e ralos
r=random.Random(9);o=[R_(0,-10,PW,PH+20,'#2b3626',0)]
def laje(x0,x1,n,cor,cl_):
  h=PH/n
  for j in range(n):
    m=r.choice((1,2)) if x1-x0>300 else 1;xs=[x0]+([x0+(x1-x0)*r.uniform(.36,.64)] if m==2 else [])+[x1]
    for a,b in zip(xs,xs[1:]):
      o.append(R_(a,j*h,b-a,h,cl_ if r.random()<.4 else cor,0));o.append(f'<path d="M{a+26:.0f} {j*h+h-26:.0f} L{a+26:.0f} {j*h+28:.0f} L{b-60:.0f} {j*h+28:.0f}" fill="none" stroke="{mist(cl_,"#a9b84e",.22)}" stroke-width="7"/>')
      if r.random()<.45:cx,cy=r.uniform(a+60,b-70),j*h+r.uniform(90,h-90);o.append(f'<path d="M{cx:.0f} {cy:.0f} l22 26 l-8 24 l26 30 m-26 -30 l-26 14" fill="none" stroke="#1d2917" stroke-width="7"/>')
    for a in xs[1:-1]:o.append(torto(a,j*h,a,j*h+h,r,4,3,9))
    o.append(torto(x0,j*h+.01,x1,j*h+.01,r,0,2,10))
for k in(-1,0,1):laje(X(k*350-175),X(k*350+175),6,'#43503a','#4d5b41')
for s_ in(0,1250):
  o.append(R_(s_,-10,200,PH+20,'#34412c',0));c=s_+100;o.append(R_(c-52,-10,104,PH+20,K,0));o.append(torto(c-70,-2,c-70,PH+2,r,3,8,9)+torto(c+70,-2,c+70,PH+2,r,3,8,9))
  for y in range(90,PH,356):o.append(f'<path d="M{c-28} {y} q18 40 0 96 M{c+20} {y+120} q14 34 0 70" fill="none" stroke="#a9b84e" stroke-width="8"/>')
for y,k in((520,0),(1580,-1),(1230,1)):
  x=X(k*350);o.append(f'<rect x="{x-86}" y="{y-104}" width="172" height="208" rx="18" fill="#6b7740"/>'+''.join(f'<rect x="{x-62}" y="{y-80+j*44}" width="124" height="22" rx="11" fill="{K}" stroke="none"/>' for j in range(4)))
for x in(-525,-175,175,525):fita_(o,X(x),22,'#c9bd84',r)
svg('chao-canos',PW,PH,''.join(o),1,op=True)
# telhado: telhas de zinco em escama dos lados, passarela de tábuas no meio
r=random.Random(5);o=[]
def zinco(x0,x1,n,cor,cl_):
  w=(x1-x0)/n;h=PH/8;o.append(R_(x0,-10,x1-x0,PH+20,cor,0))
  for j in range(-1,9):
    for k in range(n+1):
      a=x0+w*k-(w/2 if j%2 else 0);L,R__=max(x0,a),min(x1,a+w)
      if R__-L<8:continue
      f=cl_ if ((j%8)*7+k*3)%5<2 else cor;o.append(f'<path d="M{L:.0f} {j*h-h*.34:.0f} L{L:.0f} {j*h+h*.72:.0f} Q{(L+R__)/2:.0f} {j*h+h*1.2:.0f} {R__:.0f} {j*h+h*.72:.0f} L{R__:.0f} {j*h-h*.34:.0f}" fill="{f}" stroke-width="9"/>')
def zz(x0,x1,n,cor,cl_):
  a=len(o);zinco(x0,x1,n,cor,cl_);q=o[a:];del o[a:];base=q[0];linhas=q[1:];o.append(base+''.join(linhas[::-1]))
zz(0,200,1,'#33432f','#3c4e36');zz(1250,1450,1,'#33432f','#3c4e36')
for k in(-1,0,1):zz(X(k*350-175),X(k*350+175),2,'#4a5b3a','#546644')
for x in(-525,-175,175,525):fita_(o,X(x),24,'#d9cb95',r)
svg('chao-telhado',PW,PH,''.join(o),1,op=True)
# ---- paredes: 3 unidades de comprimento (2670) por 1480; x cresce para o fundo
WW,WH=2670,1480
def janela_(cx,w,luz_='#5c7a3c',lua=False):
  b,t_=960,250;d=lambda g:f'M{cx-w/2-g} {b+g} L{cx-w/2-g} {t_+230} Q{cx-w/2-g} {t_-10-g} {cx} {t_-90-g} Q{cx+w/2+g} {t_-10-g} {cx+w/2+g} {t_+230} L{cx+w/2+g} {b+g}Z'
  s=f'<path d="{d(34)}" fill="#7d8848" stroke-width="11"/><path d="{d(0)}" fill="{luz_}"/><clipPath id="j{cx}"><path d="{d(-4)}"/></clipPath><g clip-path="url(#j{cx})">'
  if lua:s+=f'<circle cx="{cx+w*.12}" cy="{t_+190}" r="{w*.24}" fill="#f4e7b6" stroke="none"/>'
  s+=f'<path d="M{cx-w} {b} L{cx-w} 800 L{cx-w*.36} 800 L{cx-w*.36} 660 L{cx-w*.26} 560 L{cx-w*.16} 660 L{cx-w*.16} 760 L{cx+w*.1} 760 L{cx+w*.1} 700 L{cx+w*.3} 700 L{cx+w*.3} 840 L{cx+w} 840 L{cx+w} {b}Z" fill="#2b3b20" stroke="none"/></g>'
  for q in(-.17,.17):s+=f'<path d="M{cx+w*q} {t_-20} L{cx+w*q} {b}" fill="none" stroke-width="13"/>'
  for y in(470,640,810):s+=f'<path d="M{cx-w/2} {y} L{cx+w/2} {y}" fill="none" stroke-width="13"/>'
  return s+f'<path d="M{cx-w/2-64} {b+22} L{cx+w/2+64} {b+22} L{cx+w/2+52} {b+72} L{cx-w/2-52} {b+72}Z" fill="#8f9a54"/>'
def folha_(cx,cy,g,des,e=1.7):return f'<g transform="translate({cx} {cy}) rotate({g}) scale({e})">'+p('M-62 0 C-66 70 -58 130 -64 210 C-20 222 24 204 64 214 C58 130 68 70 62 -2Z',CR,'stroke-width="6"')+f'<g transform="translate(0 -4) scale(1.15)">'+p(des,'none','stroke-width="6"')+'</g>'+p('M-9 -20 L9 -20 L11 24 L-11 24Z',CO,'stroke-width="6"')+'</g>'
GU,RE,BU,GO='M-34 88 C-30 40 30 40 34 88 q-8 -10 -17 0 q-8 -10 -17 0 q-8 -10 -17 0 q-9 -10 -17 0Z M0 50 l0 -8 M0 86 l0 48 q2 14 14 8','M-27 96 a27 27 0 1 0 54 0 a27 27 0 1 0 -54 0 M0 96 l0 -16 M0 96 l12 6 M-6 62 l12 0 M0 68 l0 -6 M-7 54 a7 7 0 1 1 14 0','M-18 80 C-30 98 -24 122 -14 128 L14 128 C24 122 28 104 20 80 q-19 -10 -38 0Z M-10 74 q10 -12 20 0 M0 66 l0 -5 M22 114 C34 112 28 88 42 80 L36 76 C26 82 28 94 23 98 M-22 88 C-44 80 -44 118 -23 116','M0 44 C-12 74 -32 88 -28 114 C-24 138 24 138 28 114 C32 88 12 74 0 44Z M-10 98 l0 8 M10 98 l0 8 M-13 118 q13 12 26 0'
r=random.Random(2);o=[R_(-10,-10,WW+20,WH+20,'#33462a',0)];n=18
for k in range(n):
  if k%3==1:o.append(R_(k*WW/n,0,WW/n,1120,'#374b2d',0))
  o.append(torto(k*WW/n,-5,k*WW/n,1120,r,4,5,7,'#22301b'))
o+=[janela_(560,520,lua=True),janela_(1900,520),folha_(1130,360,-4,GU,1.9),folha_(1390,300,3,RE,1.6),folha_(1300,720,-3,GO,1.7),folha_(2430,420,4,BU,1.9)]
o.append(R_(-20,1130,WW+40,370,'#25331d'))
for k in range(6):x=k*445+34;o.append(f'<rect x="{x}" y="1195" width="377" height="190" rx="10" fill="#2f4125"/><path d="M{x+30} 1355 L{x+30} 1225 L{x+330} 1225" fill="none" stroke="#415733" stroke-width="8"/>')
o+=[R_(-20,1092,WW+40,58,'#6f7a3c'),R_(-20,1424,WW+40,80,'#4b5a2e'),R_(-20,-30,WW+40,74,'#6f7a3c')]
svg('parede-estudio',WW,WH,''.join(o),.75,op=True)
# canos: tijolo aparente em manchas, dois canos grossos, registros e manômetros
r=random.Random(6);o=[R_(-10,-10,WW+20,WH+20,'#2e3b2a',0)]
for j in range(12):
  for k in range(11):
    if r.random()<.42:
      w=WW/10;x=k*w-(w/2 if j%2 else 0);y=60+j*112
      for dx in((0,WW,-WW) if x<0 or x+w>WW else (0,)):o.append(f'<rect x="{x+dx+7:.0f}" y="{y}" width="{w-14:.0f}" height="98" rx="12" fill="{r.choice(("#394a33","#41533a","#384631"))}" stroke-width="7" stroke="#1a2417"/>')
def cano(y,h,cor,luz2,som2):
  s=R_(-20,y,WW+40,h,cor)+R_(-20,y+h*.62,WW+40,h*.38-5,som2,0)+f'<path d="M-20 {y+h*.24} L{WW+20} {y+h*.24}" stroke="{luz2}" stroke-width="{h*.09:.0f}" stroke-dasharray="{WW*.32:.0f} {WW*.06:.0f} {WW*.07:.0f} {WW*.05:.0f}" fill="none"/>'
  for x in(230,1120,2010):s+=f'<rect x="{x}" y="{y-24}" width="120" height="{h+48}" rx="16" fill="{mist(cor,"#a9b84e",.25)}"/>'+f'<path d="M{x+60} {y-20} L{x+60} {y+h+20}" fill="none"/>'+''.join(f'<circle cx="{x+q}" cy="{y+v*h}" r="9" fill="{CR}" stroke-width="7"/>' for q in(30,90) for v in(.12,.5,.88))
  return s
def roda(cx,cy,R1,cor=CO):return f'<path d="M{cx} {cy} L{cx} {cy+R1*1.5}" fill="none" stroke-width="40"/><path d="M{cx} {cy} L{cx} {cy+R1*1.5}" fill="none" stroke="{C1}" stroke-width="20"/><circle cx="{cx}" cy="{cy}" r="{R1}" fill="none" stroke-width="44"/><circle cx="{cx}" cy="{cy}" r="{R1}" fill="none" stroke="{cor}" stroke-width="25"/>'+''.join(f'<path d="M{cx} {cy} L{cx+R1*math.cos(t):.0f} {cy+R1*math.sin(t):.0f}" fill="none" stroke-width="34"/>' for t in(.3,.3+math.tau/3,.3+2*math.tau/3))+''.join(f'<path d="M{cx} {cy} L{cx+R1*.95*math.cos(t):.0f} {cy+R1*.95*math.sin(t):.0f}" fill="none" stroke="{cor}" stroke-width="15"/>' for t in(.3,.3+math.tau/3,.3+2*math.tau/3))+f'<circle cx="{cx}" cy="{cy}" r="{R1*.26:.0f}" fill="{CR}"/>'
def relogio(cx,cy,R1,a):return f'<circle cx="{cx}" cy="{cy}" r="{R1}" fill="{C1}"/><circle cx="{cx}" cy="{cy}" r="{R1*.76:.0f}" fill="{CR}" stroke-width="8"/>'+''.join(f'<path d="M{cx+R1*.6*math.cos(t):.0f} {cy+R1*.6*math.sin(t):.0f} L{cx+R1*.7*math.cos(t):.0f} {cy+R1*.7*math.sin(t):.0f}" stroke-width="8"/>' for t in [2.4+j*.62 for j in range(8)])+f'<path d="M{cx} {cy} L{cx+R1*.56*math.cos(a):.0f} {cy+R1*.56*math.sin(a):.0f}" stroke="{CO}" stroke-width="13"/><circle cx="{cx}" cy="{cy}" r="9" fill="{K}"/>'
for x in(640,1560,2400):
  o.append(R_(x,-20,90,560,'#5d6b36')+R_(x+58,-20,28,560,'#4a5630',0)+R_(x-18,430,126,60,'#7d8848')+R_(x-18,40,126,60,'#7d8848'))
o+=[cano(500,170,'#6b7740','#a9b84e','#535f34'),cano(860,120,'#4f6b3a','#8a9f4a','#3d5530'),roda(890,585,120),relogio(1420,585,96,3.9),roda(1810,920,92),relogio(480,920,74,5.2)]
o.append(f'<path d="M2240 975 C2230 1080 2262 1120 2250 1230 C2246 1290 2320 1290 2312 1230 C2300 1130 2330 1070 2318 975Z" fill="{K}" stroke="none"/><path d="M2264 1010 L2266 1130" stroke="{CR}" stroke-width="9"/>')
o+=[R_(-20,1330,WW+40,170,'#25301f')]+[f'<rect x="{k*WW/6+8:.0f}" y="1342" width="{WW/6-16:.0f}" height="150" rx="10" fill="#3a4a33"/>' for k in range(6)]+[R_(-20,-30,WW+40,80,'#5d6b36')]
svg('parede-canos',WW,WH,''.join(o),.75,op=True)
# telhado: só a mureta (420 de altura), com telhas em cima
r=random.Random(8);o=[R_(-10,90,WW+20,340,'#33432f',0)]
for j in range(3):
  for k in range(11):
    w=WW/10;x=k*w-(w/2 if j%2 else 0);y=112+j*102;f=r.choice(('#3d4f38','#45583e','#3a4a35'))
    for dx in((0,WW,-WW) if x<0 or x+w>WW else (0,)):o.append(f'<rect x="{x+dx+6:.0f}" y="{y}" width="{w-12:.0f}" height="90" rx="10" fill="{f}" stroke-width="8"/>')
o.append(''.join(f'<path d="M{k*WW/20:.1f} 24 q{WW/40:.1f} -34 {WW/20:.1f} 0 L{(k+1)*WW/20:.1f} 96 L{k*WW/20:.1f} 96Z" fill="{"#8a9450" if k%2 else "#7d8848"}"/>' for k in range(-1,21)))
svg('parede-telhado',WW,430,''.join(o),.75)
# ---- tetos: desenrolados (2030) por 1 unidade (890)
r=random.Random(4);o=[R_(-10,-10,2050,910,'#26341f',0)]
for k in range(12):
  if k%2:o.append(R_(k*2030/12,-5,2030/12,900,'#2c3b23',0))
  o.append(torto(k*2030/12,-3,k*2030/12,893,r,5,4,12,'#141c10'))
svg('teto-estudio',2030,890,''.join(o),.5,op=True)
o=[R_(-10,-10,2050,910,'#2b3728',0)]
for j in range(4):
  for k in range(10):
    x=k*225.5-(112 if j%2 else 0);o.append(f'<rect x="{x+7:.0f}" y="{j*222.5+6:.0f}" width="212" height="210" rx="16" fill="{r.choice(("#35432f","#3b4b34","#2f3d2a"))}" stroke-width="10" stroke="#161f13"/>')
svg('teto-canos',2030,890,''.join(o),.5,op=True)
# ---- céu do telhado: lua grande, nuvens em curva e a cidade em duas camadas
o=[R_(-10,-10,2420,1520,'#53703a',0),'<path d="M-10 -10 L2410 -10 L2410 420 C2000 520 1700 380 1300 470 C900 560 500 400 -10 520Z" fill="#40592f" stroke="none"/><circle cx="1560" cy="470" r="190" fill="#f4e7b6"/><path d="M1480 400 q30 -34 60 0 M1600 540 q34 30 60 -4 M1640 420 q16 -18 34 0" fill="none" stroke="#c9bd84" stroke-width="12"/>']
nuv=lambda x,y,e,f:f'<g transform="translate({x} {y}) scale({e})"><path d="M-260 0 C-300 -60 -220 -104 -170 -76 C-150 -150 -40 -160 -10 -96 C40 -150 150 -130 150 -60 C220 -84 280 -40 250 0 C120 22 -120 22 -260 0Z" fill="{f}"/><path d="M-120 -30 C-110 -80 -50 -90 -30 -50 M60 -40 C80 -80 130 -70 126 -34" fill="none"/></g>'
o+=[nuv(520,330,1.15,'#7d9150'),nuv(1980,300,.9,'#7d9150'),nuv(1230,640,1.0,'#8b9a4a'),nuv(250,720,.8,'#8b9a4a')]
r=random.Random(12);x=-30
def predio(x,w,h,f,base,jan):
  t_=r.choice('abc');s=f'<path d="M{x} {base} L{x} {base-h} '+({'a':f'L{x+w/2} {base-h-w*.8:.0f} L{x+w} {base-h}','b':f'L{x} {base-h-30} L{x+w*.3:.0f} {base-h-30} L{x+w*.3:.0f} {base-h} L{x+w} {base-h}','c':f'Q{x+w/2} {base-h-w*.7:.0f} {x+w} {base-h}'}[t_])+f' L{x+w} {base}Z" fill="{f}"/>'
  for j in range(int(h//110)):
    for q in range(max(1,int(w//80))):
      if r.random()<jan:s+=f'<path d="M{x+30+q*76} {base-h+50+j*104} q17 -26 34 0 l0 44 l-34 0Z" fill="#e6d06a" stroke-width="7"/>'
  return s
for f,b,mi,ma,ja,hh in(('#3a5130',1500,130,230,.2,(560,820)),('#26371f',1500,150,270,.35,(330,600))):
  x=-40
  while x<2420:w=r.randint(mi,ma);o.append(predio(x,w,r.randint(*hh),f,b,ja));x+=w-6
svg('ceu',2400,1500,''.join(o),.6,op=True)
# ---- móveis e perigos soltos
M=[];
def movel(n,x0,y0,x1,y1,s,m=1):svg(n,x1-x0,y1-y0,s,m,f'{x0} {y0} {x1-x0} {y1-y0}',12);M.append(n)
sem=lambda s:s.split('stroke="none"/>',1)[1] if s.startswith('<ellipse cx="0" cy="4"') else s
movel('d-projetor',-190,-770,200,30,sem(projetor));movel('d-estante',-230,-980,230,30,sem(estante));movel('d-piano',-300,-700,300,30,sem(piano),.9);movel('d-camera',-190,-800,250,30,sem(camera));movel('d-mesa',-270,-740,270,30,sem(mesa),.9);movel('d-cabide',-230,-880,150,30,sem(cabide));movel('d-varal',-230,-810,230,30,sem(varal))
movel('d-lamp',-150,-30,150,180,lamp(60).split('</g>')[0]);movel('d-fita',-130,-30,130,470,fita(60));movel('d-bob',-110,-20,110,210,bob(60))
olho=lambda x,y,rx,ry,dx=0,dy=0,pr=.42:e(x,y,rx,ry,CRE,'stroke-width="9"')+e(x+dx,y+dy,rx*pr,ry*pr,K,'stroke="none"')
sobr=lambda x0,y0,x1,y1:p(f'M{x0} {y0} Q{(x0+x1)/2} {min(y0,y1)-6} {x1} {y1}','none','stroke-width="22"')
def cara(cx,cy,k=1,boca='dentes',d=0):
  s=olho(cx-44*k,cy,34*k,44*k,10*k+d,8*k)+olho(cx+44*k,cy,34*k,44*k,-10*k+d,8*k)+sobr(cx-88*k,cy-62*k,cx-14*k,cy-34*k)+sobr(cx+88*k,cy-62*k,cx+14*k,cy-34*k)
  if boca=='dentes':s+=p(f'M{cx-92*k} {cy+72*k} Q{cx} {cy+118*k} {cx+92*k} {cy+72*k} Q{cx+84*k} {cy+150*k} {cx} {cy+152*k} Q{cx-84*k} {cy+150*k} {cx-92*k} {cy+72*k}Z',CRE)+''.join(p(f'M{cx+q*k} {cy+(96-abs(q)*.13)*k:.0f} l0 {(50-abs(q)*.22)*k:.0f}','none','stroke-width="8"') for q in(-54,-19,19,54))
  if boca=='torta':s+=p(f'M{cx-60*k} {cy+110*k} Q{cx-10*k} {cy+70*k} {cx+66*k} {cy+100*k}','none','stroke-width="13"')
  return s
CR1,CR2='#f0dfae','#d8c68e'
# estúdio
movel('m-estante',-175,-820,175,24,p('M-130 0 l-6 22 l44 0 l2 -22 M130 0 l6 22 l-44 0 l-2 -22',C3)+p('M-150 0 C-162 -260 -144 -520 -154 -742 L152 -748 C162 -520 146 -260 154 0Z',CR1)+p('M-168 -738 q-6 -42 18 -48 L150 -796 q26 6 18 50Z',C1)+p('M-120 -330 C-124 -210 -118 -110 -122 -34 L-8 -32 L-8 -328Z M120 -330 C124 -210 118 -110 122 -34 L8 -32 L8 -328Z',CR2)+p('M-96 -300 L-96 -70 M96 -300 L96 -70','none',f'stroke="{CR1}" stroke-width="9"')+e(-28,-180,11,11,CO)+e(28,-180,11,11,CO)+cara(0,-600,1.12))
def lata(y,w,dx,f,rot):return p(f'M{dx-w} {y} L{dx-w} {y-74} Q{dx} {y-96} {dx+w} {y-74} L{dx+w} {y} Q{dx} {y+22} {dx-w} {y}Z',f)+p(f'M{dx-w} {y-74} Q{dx} {y-52} {dx+w} {y-74}','none')+p(f'M{dx-w*.55:.0f} {y-44} L{dx+w*.1:.0f} {y-36} L{dx+w*.1:.0f} {y-6} L{dx-w*.55:.0f} {y-12}Z',rot,'stroke-width="7"')
movel('m-piano',-180,-760,180,30,lata(0,150,4,CR1,CO)+lata(-88,140,-8,C1,CR)+lata(-176,148,10,CR1,CB)+p('M-150 -262 C-160 -400 -146 -500 -152 -566 Q0 -600 150 -570 C158 -480 146 -380 152 -262 Q0 -236 -150 -262Z',CR1)+p('M-152 -566 Q0 -532 150 -570','none')+cara(0,-440,1.0)+lata(-590,120,-6,CO,CR)+p('M-70 -686 q60 -40 124 -4','none'))
movel('m-projetor',-185,-800,190,24,projetor.split('stroke="none"/>',1)[1].replace(C2,CR2).replace(f'fill="{C1}"',f'fill="{CR1}"').replace(p('M136 -500 L168 -510 q20 60 0 128 L136 -388Z',CR),'').replace(p('M96 -480 L136 -492 q14 46 0 98 L96 -404Z',C2.replace(C2,CR2)),'')+p('M-92 -372 C-98 -420 -92 -480 -86 -506 C-40 -516 40 -514 80 -506 C88 -470 86 -410 80 -372 C30 -364 -50 -364 -92 -372Z',CR1,'stroke="none"')+cara(-6,-448,.86,'torta'))
# canos
movel('m-caldeira',-185,-850,185,24,p('M-100 0 l-10 22 l50 0 l0 -22 M100 0 l10 22 l-50 0 l0 -22',C3)+p('M-60 -720 L-60 -838 L-8 -838 L-8 -720Z',C1)+p('M-74 -838 L6 -838 L6 -808 L-74 -808Z',CR2)+p('M-160 -20 C-172 -220 -170 -430 -160 -590 C-150 -740 150 -744 160 -590 C172 -430 170 -220 160 -20 Q0 10 -160 -20Z',CR1)+p('M-166 -300 Q0 -272 166 -300 L165 -262 Q0 -234 -165 -262Z',C1)+''.join(e(x,-272+abs(x)*-.06,9,9,CR,'stroke-width="7"') for x in(-120,-60,0,60,120))+p('M-104 -40 C-112 -190 -60 -216 0 -216 C60 -216 112 -190 104 -40Z',C3)+p('M-76 -46 C-84 -160 -40 -184 0 -184 C40 -184 84 -160 76 -46Z',CO)+p('M-50 -48 C-46 -110 -20 -96 -14 -140 C14 -120 6 -96 26 -112 C40 -88 48 -70 46 -48Z','#f6d070','stroke-width="7"')+cara(0,-520,1.12,'torta')+p('M-128 -560 C-126 -640 -90 -670 -50 -682','none',f'stroke="#fff6da" stroke-width="13"'))
def barril(y,w,h,f,dx=0):return p(f'M{dx-w*.86:.0f} {y} C{dx-w*1.1:.0f} {y-h*.33:.0f} {dx-w*1.1:.0f} {y-h*.66:.0f} {dx-w*.86:.0f} {y-h} Q{dx} {y-h-26} {dx+w*.86:.0f} {y-h} C{dx+w*1.1:.0f} {y-h*.66:.0f} {dx+w*1.1:.0f} {y-h*.33:.0f} {dx+w*.86:.0f} {y} Q{dx} {y+22} {dx-w*.86:.0f} {y}Z',f)+p(f'M{dx-w*.86:.0f} {y-h} Q{dx} {y-h+26} {dx+w*.86:.0f} {y-h}','none')+''.join(p(f'M{dx-w*1.01:.0f} {y-h*q:.0f} Q{dx} {y-h*q+28:.0f} {dx+w*1.01:.0f} {y-h*q:.0f} l0 -30 Q{dx} {y-h*q-2:.0f} {dx-w*1.01:.0f} {y-h*q-30:.0f}Z',C1,'stroke-width="8"') for q in(.2,.72))
movel('m-tonel',-180,-760,180,30,barril(0,152,330,CR2)+p('M-30 -250 C-46 -200 -24 -170 -30 -120 q-4 30 20 30 q24 0 18 -34 C2 -170 26 -200 16 -250Z',K,'stroke="none"')+barril(-344,150,340,CR1,6)+cara(6,-560,.96))
movel('m-bomba',-185,-820,185,24,p('M-150 0 L-150 -60 Q0 -84 150 -60 L150 0 Q0 22 -150 0Z',C1)+p('M-54 -64 L-54 -300 L54 -300 L54 -64Z',C2)+p('M-30 -80 L-30 -280','none',f'stroke="{CB}" stroke-width="13"')+p('M-168 -250 L-54 -250 L-54 -170 L-104 -170 L-104 -90 L-168 -90Z M168 -250 L54 -250 L54 -170 L104 -170 L104 -90 L168 -90Z',C1)+e(0,-430,152,152,CR1)+e(0,-430,122,122,CRE,'stroke-width="8"')+''.join(p(f'M{104*math.cos(t):.0f} {-430+104*math.sin(t):.0f} L{118*math.cos(t):.0f} {-430+118*math.sin(t):.0f}','none','stroke-width="9"') for t in [2.5+j*.58 for j in range(8)])+cara(0,-452,.72,'torta')+p('M-22 -580 L-22 -660 L22 -660 L22 -580Z',C1)+f'<g transform="translate(0 -690)">'+p('M-104 0 a104 34 0 1 0 208 0 a104 34 0 1 0 -208 0Z M-74 0 a74 17 0 1 0 148 0 a74 17 0 1 0 -148 0Z',CO,'fill-rule="evenodd"')+p('M-76 -4 L76 4 M-60 14 L60 -14','none','stroke-width="16"')+'</g>')
# telhado
tij=lambda x0,x1,y0,y1,n,f1,f2:''.join(f'<rect x="{x0+(x1-x0)*k/3-(((x1-x0)/6) if j%2 else 0)+3:.0f}" y="{y0+(y1-y0)*j/n+3:.0f}" width="{(x1-x0)/3-6:.0f}" height="{(y1-y0)/n-6:.0f}" rx="8" fill="{f1 if (j*3+k)%4 else f2}" stroke-width="7"/>' for j in range(n) for k in range(4) if not(j%2 and k==3) or True)
def clip(id_,d,s):return f'<clipPath id="{id_}"><path d="{d}"/></clipPath><g clip-path="url(#{id_})">{s}</g>'+p(d,'none')
q_='M-146 10 C-140 -240 -132 -440 -128 -640 L128 -640 C132 -440 140 -240 146 10Z'
movel('m-chamineg',-185,-840,185,24,clip('ch',q_,p(q_,CR2)+tij(-160,160,-300,20,4,CR2,CR1)+tij(-160,160,-660,-560,1,CR2,CR1)+R_(-200,-556,400,254,CR1))+p('M-160 -636 L-160 -704 L160 -704 L160 -636Z',C1)+p('M-88 -704 L-80 -800 L-16 -800 L-10 -704Z M14 -704 L20 -776 L84 -776 L92 -704Z',CO)+cara(0,-456,1.05))
movel('m-caixadagua',-190,-850,190,24,''.join(p(d,'none','stroke-width="38"')+p(d,'none',f'stroke="{C1}" stroke-width="18"') for d in('M-120 -330 L-146 4','M120 -330 L146 4','M-132 -170 L132 -170','M-136 -30 L124 -320','M136 -30 L-124 -320'))+p('M-164 -330 C-172 -460 -166 -560 -160 -640 L160 -640 C166 -560 172 -460 164 -330 Q0 -300 -164 -330Z',CR1)+p('M-166 -372 Q0 -342 166 -372 M-160 -604 Q0 -574 160 -604','none',f'stroke-width="24"')+p('M-164 -372 Q0 -342 164 -372 M-158 -604 Q0 -574 158 -604','none',f'stroke="{C1}" stroke-width="9"')+p('M-182 -636 Q0 -606 182 -636 L10 -812 q-10 -10 -20 0Z',C2)+e(0,-822,18,18,CO)+p('M-90 -664 L-10 -766','none',f'stroke="{CB}" stroke-width="10"')+cara(0,-488,.86,'torta'))
movel('m-claraboia',-190,-800,190,24,p('M-150 6 L-150 -580 L150 -580 L150 6Z',CR1)+p('M-182 -570 L0 -760 L182 -570 L182 -530 L0 -712 L-182 -530Z',C1)+p('M-150 -540 L0 -696 L150 -540Z',CR2)+e(0,-600,36,36,C3)+p('M0 -636 L0 -564 M-36 -600 L36 -600','none','stroke-width="8"')+p('M-112 6 L-112 -500 L112 -500 L112 6Z',C2)+p('M-84 -20 L-84 -200 L84 -200 L84 -20Z',C3,'stroke-width="8"')+cara(0,-400,.92)+e(88,-150,15,15,CO)+p('M-150 -450 l26 0 M-150 -380 l20 0 M150 -470 l-24 0 M150 -300 l-22 0','none','stroke-width="7"'))
# decoração dos canos e do telhado (verde sobre verde, atrás das trilhas)
movel('d-registro',-180,-590,180,24,p('M-70 0 L-54 -60 L54 -60 L70 0Z',C1)+p('M-34 -60 L-34 -330 L34 -330 L34 -60Z',C2)+p('M-14 -80 L-14 -310','none',f'stroke="{CB}" stroke-width="10"')+roda(0,-430,96))
movel('d-painel',-210,-760,210,24,p('M-150 0 L-140 -240 M150 0 L140 -240','none','stroke-width="40"')+p('M-150 0 L-140 -240 M150 0 L140 -240','none',f'stroke="{C1}" stroke-width="18"')+p('M-190 -230 C-196 -420 -186 -600 -190 -730 L190 -736 C186 -600 196 -420 190 -230Z',C2)+relogio(-84,-600,76,4.4)+relogio(92,-604,64,3.3)+''.join(p(f'M{x} -400 L{x} -330','none','stroke-width="26"')+e(x,-406,20,20,c) for x,c in((-120,CO),(-50,CR),(30,CR),(110,CO)))+p('M-140 -470 L140 -474','none','stroke-width="7"'))
movel('d-barris',-240,-620,240,24,barril(0,110,260,C2,-116)+barril(0,112,270,C1,112)+barril(-276,108,260,'#5b6b38',0))
movel('d-coluna',-120,-1500,120,30,p('M-70 20 L-70 -1500 L70 -1500 L70 20Z',C2)+p('M30 20 L30 -1500 L66 -1500 L66 20Z',C3,'stroke="none"')+p('M-40 0 L-40 -1500','none',f'stroke="{CB}" stroke-width="13" stroke-dasharray="380 60 90 50"')+''.join(p(f'M-98 {y} L98 {y} L98 {y-70} L-98 {y-70}Z',C1) for y in(24,-470,-980,-1424)),.7)
movel('d-gaiola',-110,-40,110,260,p('M0 -60 L0 30','none','stroke-width="22"')+p('M-34 26 L34 26 L44 66 L-44 66Z',C3)+p('M-70 70 C-84 150 -60 220 0 226 C60 220 84 150 70 70Z','#f2dd86')+p('M-74 70 L74 70 M-80 130 L80 130 M-62 186 L62 186 M-26 70 C-34 130 -30 190 -20 222 M26 70 C34 130 30 190 20 222','none','stroke-width="10"')+p('M-48 96 q-6 40 4 70','none','stroke="#fff6da" stroke-width="9"'))
movel('d-corrente',-70,-40,70,470,''.join((e(0,y,24,38,'none','stroke-width="24"')+e(0,y,24,38,'none',f'stroke="{C1}" stroke-width="9"')) if k%2 else p(f'M0 {y-36} L0 {y+36}','none','stroke-width="24"')+p(f'M0 {y-34} L0 {y+34}','none',f'stroke="{C1}" stroke-width="8"') for k,y in enumerate(range(-20,330,54)))+p('M0 330 L0 372 C-54 380 -56 450 0 452 C40 452 48 420 40 404','none','stroke-width="32"')+p('M0 330 L0 372 C-54 380 -56 450 0 452 C40 452 48 420 40 404','none',f'stroke="{CO}" stroke-width="13"'))
q_='M-120 10 L-112 -470 L112 -470 L120 10Z'
movel('d-chamine',-150,-640,150,24,clip('dc',q_,p(q_,C2)+tij(-130,130,-480,20,6,C2,C3))+p('M-134 -466 L-134 -520 L134 -520 L134 -466Z',C1)+p('M-70 -520 L-62 -610 L-8 -610 L-2 -520Z M18 -520 L22 -586 L70 -586 L78 -520Z','#9c5a3c'))
movel('d-antena',-170,-720,170,24,p('M0 0 L0 -680 M-140 -640 L140 -640 M-110 -560 L110 -560 M-80 -480 L80 -480 M0 -300 L-110 0 M0 -300 L110 0','none','stroke-width="26"')+p('M0 0 L0 -680 M-140 -640 L140 -640 M-110 -560 L110 -560 M-80 -480 L80 -480 M0 -300 L-110 0 M0 -300 L110 0','none',f'stroke="{C1}" stroke-width="10"'))
movel('d-tanque',-190,-850,190,24,''.join(p(d,'none','stroke-width="36"')+p(d,'none',f'stroke="{C1}" stroke-width="16"') for d in('M-120 -330 L-146 4','M120 -330 L146 4','M-136 -30 L124 -320','M136 -30 L-124 -320'))+p('M-164 -330 C-172 -460 -166 -560 -160 -640 L160 -640 C166 -560 172 -460 164 -330 Q0 -300 -164 -330Z',C2)+''.join(p(f'M{x} -318 L{x*.97:.0f} -628','none','stroke-width="7"') for x in(-100,-36,36,100))+p('M-166 -400 Q0 -370 166 -400 M-160 -590 Q0 -560 160 -590','none',f'stroke="{K}" stroke-width="20"')+p('M-182 -636 Q0 -606 182 -636 L10 -812 q-10 -10 -20 0Z',C3)+p('M-90 -664 L-10 -766','none',f'stroke="{CB}" stroke-width="10"'))
movel('d-pombo',-120,-190,120,14,p('M-70 -20 C-110 -40 -110 -60 -100 -66 L-40 -84 C-30 -120 0 -116 10 -124 C6 -170 70 -180 72 -136 L100 -122 L72 -112 C78 -60 50 -14 0 -14 C-30 -14 -50 -14 -70 -20Z',CR)+p('M-60 -44 C-30 -90 20 -84 30 -60 C10 -30 -30 -30 -60 -44Z',C1)+e(44,-140,9,12,K)+p('M-8 -14 l0 20 M16 -14 l0 20','none','stroke-width="9"'))
movel('d-roupa',-230,-60,230,330,p('M-230 0 Q0 40 230 0','none','stroke-width="10"')+p('M-190 6 L-70 22 L-82 240 L-190 226Z',CR)+p('M-170 60 L-96 70 M-176 180 L-98 190','none',f'stroke="{CO}" stroke-width="12"')+p('M-30 24 L60 24 L66 90 L96 80 L110 130 L64 150 L70 270 L-44 270 L-36 150 L-80 128 L-62 78 L-34 90Z','#b9c263')+p('M120 20 L200 8 L208 190 L172 194 L160 90 L150 200 L112 200Z',CO)+''.join(p(f'M{x-6} {y-16} L{x+6} {y-16} L{x+8} {y+20} L{x-8} {y+20}Z',CR,'stroke-width="6"') for x,y in((-176,8),(-84,20),(-16,26),(48,26),(130,18),(190,10))))
movel('d-placa',-200,-150,200,150,p('M-180 -90 C-60 -110 60 -106 182 -94 L190 74 C60 92 -60 96 -188 82Z',CR1)+p('M-150 -66 C-50 -82 60 -80 154 -70 L160 50 C50 66 -60 68 -158 58Z',CR2,'stroke-width="7"')+p('M-104 -8 L40 -8 M40 -8 L4 -40 M40 -8 L4 26','none','stroke-width="22"')+p('M98 -44 C82 -10 66 0 70 18 C76 40 122 40 128 18 C130 0 112 -12 98 -44Z',K,'stroke-width="5"'))
json.dump(SAI,open(S+'lista.json','w'));json.dump(M,open(S+'moveis.json','w'));print(len(SAI))
