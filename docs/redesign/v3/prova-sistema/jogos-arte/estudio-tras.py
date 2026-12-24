# estúdio visto por trás do corredor, desenhado em vetor: contorno grosso + cor chapada, no traço dos personagens
import math,random,sys
PC=len(sys.argv)>2 and sys.argv[2]=='pc'
W,H,VX,VY,F=(1920,1080,960,372,560) if PC else (1024,2216,512,800,840);R=725;ALT=1480;ARCO=560;TR=350
K='#100f0d';random.seed(7)
def P(x,y,z):k=ES/z;return VX+x*k,VY+(840-y)*k          # x em unidades de quem corre (z=1), y acima do piso
def pt(*a):return '%.1f %.1f'%P(*a)
ES=F/840
def pol(L,fill,sw=0,z=1.5,extra=''):return f'<path d="M{" L".join(pt(*p) for p in L)}Z" fill="{fill}"'+(f' stroke="{K}" stroke-width="{min(9.5,max(2.2,sw*ES*1.15/z)):.1f}"' if sw else '')+f' {extra}/>'
def lin(L,cor=K,sw=8,z=1.5):return f'<path d="M{" L".join(pt(*p) for p in L)}" fill="none" stroke="{cor}" stroke-width="{min(9.5,max(1.6,sw*ES*1.15/z)):.1f}"/>'
o=[];A=o.append
Z=[.6,.78,1.0,1.35,1.75,2.2,2.75,3.4,4.2,5.2,6.4,7.8,9.5,11.5,14];FIM=14
def arc(z,r=1,n=24):return [(R*r*math.cos(math.pi*k/n),ALT+ARCO*r*math.sin(math.pi*k/n),z) for k in range(n+1)]
def mist(a,b,t):a=[int(a[i:i+2],16) for i in(1,3,5)];b=[int(b[i:i+2],16) for i in(1,3,5)];return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def longe(c,z):return mist(c,'#8b9a4a',max(0,min(.5,(z-3)/16)))
A(f'<rect width="{W}" height="{H}" fill="#1b2618"/>')
# teto em tábuas
for i in range(len(Z)-2,-1,-1):
  z0,z1=Z[i]*.72,Z[i+1]*.72
  A(pol(arc(z0)+arc(z1)[::-1],longe('#26341f' if i%2 else '#2c3b23',z0)))
for n in range(1,12):
  t=math.pi*n/12;A(lin([(R*math.cos(t),ALT+ARCO*math.sin(t),.45),(R*math.cos(t),ALT+ARCO*math.sin(t),FIM)],'#18221440' if 0 else '#172013',7))
# paredes
for s in(-1,1):
  A(pol([(s*R,0,.42),(s*R,ALT,.42),(s*R,ALT,FIM),(s*R,0,FIM)],'#33462a'))
  z=.5
  while z<FIM:
    A(lin([(s*R,360,z),(s*R,ALT,z)],'#293921',7,z));z*=1.115
  A(pol([(s*R,0,.42),(s*R,340,.42),(s*R,340,FIM),(s*R,0,FIM)],'#25331d'))
  z=.5
  while z<FIM:
    a,b=z*1.03,z*1.2;A(pol([(s*R,70,a),(s*R,285,a),(s*R,285,b),(s*R,70,b)],'#2f4125',9,z));z*=1.24
  A(pol([(s*R,330,.42),(s*R,385,.42),(s*R,385,FIM),(s*R,330,FIM)],'#6f7a3c',9,2))
  A(pol([(s*R,0,.42),(s*R,52,.42),(s*R,52,FIM),(s*R,0,FIM)],'#4b5a2e',9,2))
  A(pol([(s*R,ALT-40,.42),(s*R,ALT+30,.42),(s*R,ALT+30,FIM),(s*R,ALT-40,FIM)],'#6f7a3c',9,2))
# arcos do teto
for z in Z[::-1]:
  z=z*.8
  if z<(.55 if PC else .75):continue
  e=arc(z);i=arc(z,.93);A(pol(e+i[::-1],longe('#5d6b36',z),10,z))
# fundo iluminado
z=FIM;A(pol([(-R,0,z),(-R,ALT,z)]+arc(z)[::-1]+[(R,ALT,z),(R,0,z)],'#b9c263',8,3));A(pol([(-300,0,z),(-300,900,z),(-200,1200,z),(0,1330,z),(200,1200,z),(300,900,z),(300,0,z)],'#f4e7b6',8,4))
# piso
A(pol([(-R,0,.45),(-R,0,FIM),(R,0,FIM),(R,0,.45)],'#3b4d2b'))
B=TR*1.5;ZZ=[.45,.9,1.4,2,2.8,3.8,5.2,7.5,FIM]
def faixa(x0,x1,cor,claro,n,seed):
  r=random.Random(seed);w=(x1-x0)/n
  A(pol([(x0,0,.45),(x0,0,FIM),(x1,0,FIM),(x1,0,.45)],cor))
  for k in range(n):
    a,b=x0+w*k,x0+w*(k+1);z=.45+r.random()*.12
    while z<9:
      z1=z*(1.32+r.random()*.35)
      if r.random()<.42:A(pol([(a,0,z),(a,0,z1),(b,0,z1),(b,0,z)],claro))
      A(lin([(a,0,z1),(b,0,z1)],mist(K,'#2a381f',min(1,max(0,(z1-2.6)/4))),8,z1))
      if z1<4:
        for q in(.25,.75):
          X,Y=P(a+w*q,0,z1*.965);A(f'<ellipse cx="{X:.1f}" cy="{Y:.1f}" rx="{6/z1:.1f}" ry="{3.6/z1:.1f}" fill="{K}"/>')
      if z<3 and r.random()<.16: # nó e veio da madeira
        zc=z+(z1-z)*.45;X,Y=P(a+w*(.35+.3*r.random()),0,zc);A(f'<path d="M{X-15/zc:.1f} {Y:.1f} q{15/zc:.1f} {-11/zc:.1f} {30/zc:.1f} 0 q{-15/zc:.1f} {11/zc:.1f} {-30/zc:.1f} 0Z M{X-34/zc:.1f} {Y+4/zc:.1f} q{34/zc:.1f} {-34/zc:.1f} {68/zc:.1f} 0" fill="none" stroke="#1d2917" stroke-width="{5/zc:.1f}"/>')
      z=z1
    if k:
      for q in range(len(ZZ)-1):A(lin([(a,0,ZZ[q]),(a,0,ZZ[q+1])],mist(K,'#2a381f',min(1,max(0,(ZZ[q]-2.6)/4))),8,1.3+ZZ[q]*.45))
faixa(-R,-B,'#2f3f24','#384a2a',2,3);faixa(B,R,'#2f3f24','#384a2a',2,5)
for k in(-1,0,1):faixa(k*TR-TR/2,k*TR+TR/2,'#43572f','#4c6135',3,11+k)
def tinta(x,w,cor):
  r=random.Random(x);L=[];Q=[];z=.45
  while z<FIM:L.append((x-w/2+r.uniform(-2.5,2.5),0,z));Q.append((x+w/2+r.uniform(-2.5,2.5),0,z));z*=1.09
  A(pol(L+Q[::-1],cor,7,1.6))
for x in(-B,-TR/2,TR/2,B):tinta(x,20,'#d9cb95')
# ---- móveis (origem no chão, centro da base; unidades de quem corre)
def G(s,x,z,obj,esp=False,y=0,e=1):
  X,Y=P(x,y,z);k=e*ES/z;A(f'<g transform="translate({X:.1f} {Y:.1f}) scale({-k if esp else k:.4f} {k:.4f})" stroke="{K}" stroke-width="{min(11,8.5/k):.1f}" stroke-linejoin="round" stroke-linecap="round">{obj}</g>')
def e(x,y,rx,ry,f,ex=''):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}" {ex}/>'
def p(d,f='none',ex=''):return f'<path d="{d}" fill="{f}" {ex}/>'
C1,C2,C3,CR,CO,CB='#8a9450','#6b7740','#4a5a30','#e6d8a6','#d2603f','#a9b84e'
som=lambda w:f'<ellipse cx="0" cy="4" rx="{w}" ry="{w*.13:.0f}" fill="#141b10" stroke="none"/>'
def rolo(x,y,r,g=0):
  s=e(x,y,r,r,C1)+e(x,y,r*.8,r*.8,C2,'stroke-width="7"')
  for k in range(5):
    t=g+k*math.tau/5;s+=f'<ellipse cx="{x+r*.47*math.cos(t):.0f}" cy="{y+r*.47*math.sin(t):.0f}" rx="{r*.2:.0f}" ry="{r*.2:.0f}" fill="#1d2917" stroke-width="7"/>'
  return s+e(x,y,r*.14,r*.14,CR,'stroke-width="7"')+p(f'M{x-r*.62:.0f} {y-r*.62:.0f} q{r*.2:.0f} {-r*.22:.0f} {r*.5:.0f} {-r*.26:.0f}','none',f'stroke="{CR}" stroke-width="8"')
projetor=som(190)+p('M-128 0 C-140 -60 -96 -150 -104 -262 L104 -262 C96 -150 140 -60 128 0 Z',C2)+p('M-150 4 q-14 -40 14 -46 L136 -42 q28 6 14 46Z',C1)+p('M-122 -262 q-10 -34 12 -36 L110 -298 q22 2 12 36Z',C1)+p('M-66 -84 C-72 -130 -60 -180 -58 -222 L58 -222 C60 -180 72 -130 66 -84Z',C3,'stroke-width="8"')+p('M-34 -298 L-26 -350 L26 -350 L34 -298Z',C3)+p('M-112 -350 C-124 -420 -116 -500 -104 -524 C-40 -536 50 -534 92 -522 C104 -470 102 -400 96 -350 C40 -340 -60 -340 -112 -350Z',C1)+p('M-78 -388 q-8 -56 2 -96 q46 -8 86 0 q6 50 0 96 q-46 8 -88 0Z',C2,'stroke-width="8"')+e(-34,-436,20,20,CR,'stroke-width="8"')+p('M96 -480 L136 -492 q14 46 0 98 L96 -404Z',C2)+p('M136 -500 L168 -510 q20 60 0 128 L136 -388Z',CR)+p('M-70 -528 q-8 -26 -4 -46 M56 -528 q8 -22 4 -46')+rolo(-84,-652,96,.3)+rolo(88,-630,80,.9)+p('M-18 -600 C20 -560 40 -560 60 -556','none')
luz='<path d="M168 -444 L980 -760 L980 -180Z" fill="#d9d98a" fill-opacity=".2" stroke="none"/><path d="M168 -444 L980 -650 L980 -290Z" fill="#f0e9ae" fill-opacity=".2" stroke="none"/>'
def vidro(x,y,h,c,w=54):return p(f'M{x-w*.22:.0f} {y-h} l0 {-h*.0:.0f} C{x-w*.22:.0f} {y-h*.72:.0f} {x-w*.62:.0f} {y-h*.7:.0f} {x-w*.55:.0f} {y-h*.4:.0f} L{x-w*.5:.0f} {y} L{x+w*.5:.0f} {y} L{x+w*.55:.0f} {y-h*.4:.0f} C{x+w*.62:.0f} {y-h*.7:.0f} {x+w*.22:.0f} {y-h*.72:.0f} {x+w*.22:.0f} {y-h}Z',CR,'stroke-width="8"')+p(f'M{x-w*.46:.0f} {y-h*.42:.0f} q{w*.46:.0f} {-h*.1:.0f} {w*.92:.0f} 0 L{x+w*.42:.0f} {y-5} L{x-w*.42:.0f} {y-5}Z',c,'stroke="none"')+p(f'M{x-w*.3:.0f} {y-h} q{w*.3:.0f} -12 {w*.6:.0f} 0 l-3 {-h*.2:.0f} q{-w*.27:.0f} -8 {-w*.5:.0f} 0Z',C3,'stroke-width="8"')
r=random.Random(4)
estante=som(210)+p('M-190 0 C-206 -300 -176 -620 -192 -900 L186 -912 C200 -620 176 -300 192 0Z',C2)+p('M-158 -24 C-168 -300 -146 -600 -158 -866 L152 -874 C164 -600 146 -300 160 -24Z','#1d2917','stroke-width="8"')+p('M-206 -900 q-6 -40 16 -44 L186 -958 q22 6 14 48Z',C1)
for k,y in enumerate((-60,-268,-476,-684)):
  x=-122
  while x<130:
    h=r.choice((92,110,128));c=r.choice((CO,'#1a1713','#1a1713',CB,C3));w=r.choice((52,60,68))
    if r.random()<.2:estante+=p(f'M{x-20} {y} L{x-26} {y-112} L{x+4} {y-116} L{x+8} {y}Z',CO,'stroke-width="8"')+p(f'M{x+8} {y} L{x+6} {y-136} L{x+34} {y-134} L{x+34} {y}Z',CR,'stroke-width="8"')
    else:estante+=vidro(x,y,h,c,w)
    x+=w+16
  estante+=p(f'M-160 {y+4} C-60 {y+16} 60 {y-2} 160 {y+6} L160 {y+32} C60 {y+24} -60 {y+42} -160 {y+30}Z',C1,'stroke-width="9"')
piano=som(260)+p('M-60 0 l10 -96 M40 0 l-6 -96','none',f'stroke-width="30"')+p('M-60 -2 l10 -94 M40 -2 l-6 -94','none',f'stroke="{C2}" stroke-width="12"')+p('M-230 -20 C-244 -240 -222 -420 -236 -620 L236 -634 C222 -420 246 -240 232 -20Z',C2)+p('M-256 -616 q-8 -40 18 -44 L238 -676 q28 6 18 46Z',C1)+p('M-190 -400 C-196 -460 -186 -520 -190 -576 L190 -586 C186 -520 198 -460 190 -404Z',C3,'stroke-width="8"')+p('M-40 -412 C-46 -460 -36 -510 -38 -556 L104 -560 C108 -510 100 -460 104 -414Z',CR,'stroke-width="8"')+p('M-14 -520 q30 -8 92 -2 M-14 -486 q40 6 92 -2 M-14 -452 q40 -6 92 0','none','stroke-width="5"')+p('M-272 -296 C-160 -276 160 -286 272 -304 L264 -372 C140 -356 -140 -350 -264 -364Z',CR)+''.join(p(f'M{-228+k*46} {-352+abs(k-5)*1.4:.0f} l2 34','none','stroke-width="15"') for k in range(11) if k%7 not in(2,6))+p('M-276 -286 C-160 -262 160 -272 276 -294 L270 -250 C140 -236 -140 -230 -268 -244Z',C1)+p('M-246 -240 C-238 -160 -262 -90 -240 0 L-196 0 C-214 -90 -190 -160 -200 -236Z',C1)+p('M246 -246 C238 -160 262 -90 240 0 L196 0 C214 -90 190 -160 200 -242Z',C1)
banco=som(110)+p('M-70 -120 C-66 -70 -84 -40 -78 0 M70 -120 C66 -70 84 -40 78 0','none','stroke-width="32"')+p('M-70 -120 C-66 -70 -84 -40 -78 -2 M70 -120 C66 -70 84 -40 78 -2','none',f'stroke="{C1}" stroke-width="12"')+p('M-104 -132 C-118 -186 -90 -192 0 -194 C90 -192 118 -186 104 -132 C60 -118 -60 -118 -104 -132Z',CO)+p('M-74 -168 q40 -10 80 -8','none',f'stroke="#f0a588" stroke-width="8"')
perna=lambda d:p(d,'none','stroke-width="36"')+p(d,'none',f'stroke="{C1}" stroke-width="15"')
camera=som(180)+perna('M0 -430 C-40 -280 -100 -160 -150 -4')+perna('M0 -430 C46 -280 96 -160 152 -4')+perna('M0 -430 C6 -280 -8 -160 6 0')+p('M-52 -470 q52 -18 104 0 l-12 60 q-40 14 -80 0Z',CR)+p('M-150 -480 C-160 -580 -154 -660 -146 -716 L-60 -726 L-52 -474Z',C2)+''.join(p(f'M{-54+k*32} {-478-k*4} C{-66+k*32} -560 {-64+k*32} -640 {-54+k*32} {-722+k*5} L{-22+k*32} {-716+k*5} C{-10+k*32} -640 {-12+k*32} -560 {-22+k*32} {-482-k*4}Z',C3 if k%2 else '#5b6b38','stroke-width="8"') for k in range(4))+p('M80 -494 C76 -570 78 -640 84 -694 L150 -700 C158 -640 156 -560 150 -486Z',C1)+p('M150 -660 L198 -676 q22 72 0 150 L150 -534Z',CR)+e(204,-600,24,74,'#1a1713')+p('M200 -640 q8 -14 14 0','none',f'stroke="{CR}" stroke-width="9"')+p('M-146 -716 q40 -60 84 -10','none')
mesa=som(230)+perna('M-170 -300 C-176 -200 -206 -100 -196 -2')+perna('M170 -300 C176 -200 206 -100 196 -2')+p('M-232 -290 C-100 -272 100 -276 232 -296 L228 -344 C100 -330 -100 -326 -228 -338Z',C1)+p('M-120 -346 L-168 -520 C-60 -556 60 -556 150 -540 L186 -346Z',C2)+p('M-96 -366 L-134 -500 C-50 -526 50 -528 124 -516 L152 -364Z',CR)+p('M6 -512 C-14 -472 -48 -456 -44 -422 C-40 -388 44 -388 50 -424 C54 -456 22 -474 6 -512Z',K,'stroke-width="5"')+e(-10,-440,8,13,CR,'stroke="none"')+e(16,-440,8,13,CR,'stroke="none"')+p('M-20 -418 q24 20 46 -2Z',CR,'stroke="none"')+p('M-84 -470 l22 10 M-88 -430 l24 2 M80 -478 l-20 12','none','stroke-width="6"')+p('M204 -346 C250 -480 230 -600 150 -668','none','stroke-width="22"')+p('M204 -346 C250 -480 230 -600 150 -668','none',f'stroke="{CO}" stroke-width="7"')+e(208,-346,46,16,CO)+p('M176 -640 C160 -720 90 -730 60 -690 C40 -660 34 -640 22 -606 C70 -570 150 -580 190 -604Z',CO)+e(104,-590,72,18,'#f6e9b8','stroke-width="8"')+p('M-214 -346 q-10 -60 -4 -84 l54 -2 q4 40 -4 84Z',CO)+p('M-206 -432 l-22 -84 M-190 -432 l4 -102 M-176 -432 l26 -80','none','stroke-width="9"')
cabide=som(130)+p('M0 -20 C-22 -300 22 -560 0 -800','none','stroke-width="42"')+p('M0 -20 C-22 -300 22 -560 0 -800','none',f'stroke="{C1}" stroke-width="20"')+perna('M0 -90 C-50 -80 -90 -50 -116 -4')+perna('M0 -90 C50 -80 90 -50 116 -4')+e(0,-822,28,28,CR)+''.join(p(d,'none','stroke-width="28"')+p(d,'none',f'stroke="{C1}" stroke-width="9"') for d in('M0 -700 C-70 -690 -110 -730 -96 -780','M0 -690 C70 -680 110 -720 96 -770'))+p('M-96 -764 C-150 -740 -178 -650 -196 -500 C-190 -478 -164 -474 -150 -486 L-134 -590 C-138 -520 -146 -460 -142 -410 C-112 -392 -92 -424 -70 -406 C-46 -390 -26 -414 0 -412 C-6 -480 -8 -540 -16 -600 L4 -500 C18 -486 42 -490 48 -506 C38 -640 0 -740 -96 -764Z',CR)+p('M-96 -764 C-120 -720 -96 -680 -78 -650 C-64 -690 -60 -730 -96 -764Z',C1,'stroke-width="8"')+p('M-78 -650 C-74 -560 -78 -480 -70 -406 M-134 -590 L-126 -660 M-16 -600 L-28 -664','none','stroke-width="7"')+e(-58,-580,6,6,K)+e(-58,-510,6,6,K)
varal=som(200)+perna('M-190 0 C-176 -300 -206 -560 -190 -780')+perna('M190 0 C176 -300 206 -560 190 -780')+''.join(p(f'M-190 {y} C-80 {y+34} 80 {y+34} 190 {y}','none','stroke-width="8"')+''.join(f'<g transform="translate({x} {y+22-abs(x)*.06:.0f}) rotate({g})">'+p('M-44 0 C-48 70 -40 130 -46 196 C-10 208 20 190 46 200 C40 130 50 70 44 -2Z',CR)+(p(d,'none','stroke-width="7"'))+p('M-7 -20 L7 -20 L9 22 L-9 22Z',CO,'stroke-width="7"')+'</g>' for x,g,d in L) for y,L in((-740,((-118,5,'M-34 88 C-30 40 30 40 34 88 q-8 -10 -17 0 q-8 -10 -17 0 q-8 -10 -17 0 q-9 -10 -17 0Z M0 50 l0 -8 M0 86 l0 48 q2 14 14 8'),(0,-3,'M-27 96 a27 27 0 1 0 54 0 a27 27 0 1 0 -54 0 M0 96 l0 -16 M0 96 l12 6 M-6 62 l12 0 M0 68 l0 -6 M-7 54 a7 7 0 1 1 14 0'),(116,4,'M-18 80 C-30 98 -24 122 -14 128 L14 128 C24 122 28 104 20 80 q-19 -10 -38 0Z M-10 74 q10 -12 20 0 M0 66 l0 -5 M22 114 C34 112 28 88 42 80 L36 76 C26 82 28 94 23 98 M-22 88 C-44 80 -44 118 -23 116'))),(-430,((-120,-4,'M0 44 C-12 74 -32 88 -28 114 C-24 138 24 138 28 114 C32 88 12 74 0 44Z M-10 98 l0 8 M10 98 l0 8 M-13 118 q13 12 26 0'),(-2,4,'M-18 80 C-30 98 -24 122 -14 128 L14 128 C24 122 28 104 20 80 q-19 -10 -38 0Z M-10 74 q10 -12 20 0 M0 66 l0 -5 M22 114 C34 112 28 88 42 80 L36 76 C26 82 28 94 23 98 M-22 88 C-44 80 -44 118 -23 116'),(118,-5,'M0 44 C-12 74 -32 88 -28 114 C-24 138 24 138 28 114 C32 88 12 74 0 44Z M-10 98 l0 8 M10 98 l0 8 M-13 118 q13 12 26 0')))))
def pende(o,h):return p(f'M0 {-h} L0 0','none','stroke-width="16"')+p(f'M0 {-h} L0 0','none',f'stroke="{C1}" stroke-width="5"')+o
lamp=lambda h:pende(p('M-22 -4 L-26 40 L26 40 L22 -4Z',C3)+p('M-120 130 C-116 60 -60 34 0 34 C60 34 116 60 120 130 C60 152 -60 152 -120 130Z',CB)+e(0,134,116,24,'#f8edbd','stroke-width="8"')+p('M-90 100 C-80 74 -56 60 -36 56','none',f'stroke="#dbe39a" stroke-width="9"'),h)
def fita(h):
  c=lambda t:(46*math.sin(t*5.2)+18*math.sin(t*2),t*430);o_=''
  E_,D_=[],[]
  for k in range(29):
    x,y=c(k/28);E_.append(f'{x-46:.0f} {y:.0f}');D_.append(f'{x+46:.0f} {y+10:.0f}')
  o_=p('M'+' L'.join(E_+D_[::-1])+'Z',C1)
  for k in range(12):
    x,y=c((k+.5)/12);y+=5
    for q in(-34,34):o_+=f'<rect x="{x+q-6:.0f}" y="{y-7:.0f}" width="12" height="14" rx="3" fill="#1d2917" stroke="none"/>'
    if k%2==0:o_+=p(f'M{x-20:.0f} {y-2:.0f} L{x+20:.0f} {y+2:.0f} L{c((k+1.5)/12)[0]+20:.0f} {c((k+1.5)/12)[1]+9:.0f} L{c((k+1.5)/12)[0]-20:.0f} {c((k+1.5)/12)[1]+5:.0f}Z',CR if k%4 else C3,'stroke-width="6"')
  return pende(o_,h)
bob=lambda h:pende(rolo(0,96,96,.5),h)
# janelas e papéis presos na parede (na perspectiva dela)
def janela(s,z0,z1,lua=False):
  n=14;q=lambda t:z0*(z1/z0)**t
  def cont(m,b):
    L=[(s*R,520-b,q(m)),(s*R,1010,q(m))]
    for k in range(1,n):
      t=k/n;L.append((s*R,1010+(330+b)*(1-abs(2*t-1)**1.7),q(m+(1-2*m)*t)))
    return L+[(s*R,1010,q(1-m)),(s*R,520-b,q(1-m))]
  zm=(z0+z1)/2;A(pol(cont(0,30),'#7d8848',12,zm));A(pol(cont(.12,0),'#5c7a3c',9,zm))
  if not lua:
    A(pol([(s*R,520,q(.2)),(s*R,900,q(.2)),(s*R,900,q(.27)),(s*R,1130,q(.36)),(s*R,900,q(.45)),(s*R,900,q(.5)),(s*R,760,q(.5)),(s*R,760,q(.68)),(s*R,930,q(.75)),(s*R,760,q(.82)),(s*R,520,q(.82))],'#2b3b20',6,zm))
  x,y=P(s*R,1040,q(.56));r=.15*abs(P(s*R,0,z0)[0]-P(s*R,0,z1)[0])*1.7
  if lua:A(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*.72:.1f}" ry="{r*1.25:.1f}" fill="#f4e7b6"/>')
  A(pol([(s*R,520,q(.12)),(s*R,650,q(.12)),(s*R,720,q(.3)),(s*R,640,q(.45)),(s*R,760,q(.62)),(s*R,650,q(.75)),(s*R,690,q(.88)),(s*R,520,q(.88))],'#2b3b20'))
  for m in(.37,.63):A(lin([(s*R,520,q(m)),(s*R,1270,q(m))],K,13,zm))
  for y in(700,870,1010):A(lin([(s*R,y,q(.12)),(s*R,y,q(.88))],K,13,zm))
  A(pol([(s*(R-26),470,q(-.06)),(s*(R-26),520,q(-.06)),(s*(R-26),520,q(1.06)),(s*(R-26),470,q(1.06))],'#8f9a54',10,zm))
def papel(s,z0,z1,y0,y1,des):
  q=lambda t:z0*(z1/z0)**t;zm=(z0+z1)/2;A(pol([(s*R,y0,z0),(s*R,y1+14,z0),(s*R,y1,z1),(s*R,y0-12,z1)],CR,10,zm))
  for L in des:A(lin([(s*R,y0+(y1-y0)*v,q(u)) for u,v in L],K,8,zm))
  A(pol([(s*R,y1-20,q(.44)),(s*R,y1+34,q(.44)),(s*R,y1+34,q(.56)),(s*R,y1-20,q(.56))],CO,7,zm))
an=lambda cx,cy,rx,ry,a0,a1,n=18:[(cx+rx*math.cos(math.radians(a0+(a1-a0)*k/n)),cy+ry*math.sin(math.radians(a0+(a1-a0)*k/n))) for k in range(n+1)]
guarda=[an(.5,.52,.36,.3,0,180,24)+sum((an(.2+.12*k*1.667,.52,.1,.06,180,0,6) for k in range(4)),[]),[(.5,.82),(.5,.9)],[(.5,.54),(.5,.24)]+an(.58,.24,.08,.07,180,360,8),an(.5,.52,.13,.29,20,160,12)]
relog=[an(.5,.44,.3,.25,0,360,28),an(.5,.44,.22,.18,0,360,24),[(.5,.57),(.5,.44),(.6,.39)],an(.5,.78,.08,.06,0,360,12),[(.5,.69),(.5,.72)]]
gota=[[(.5,.85),(.36,.55),(.28,.36),(.38,.2),(.5,.16),(.62,.2),(.72,.36),(.64,.55),(.5,.85)],[(.4,.34),(.5,.28),(.6,.34)]]
cena=[]
def add(z,f):cena.append((z,f))
for z in(1.36,3.3,6.6):add(z*1.45+.02,lambda z=z:janela(-1,z,z*1.52,z==1.36 and not PC))
for z in(1.62,4.4,8.2):add(z*1.45+.02,lambda z=z:janela(1,z,z*1.5))
add(3.2,lambda:papel(-1,2.22,2.52,980,1240,guarda));add(3.1,lambda:papel(-1,2.6,2.94,1010,1230,relog));add(3.0,lambda:papel(-1,2.3,2.62,640,880,gota));add(3.0,lambda:papel(1,2.75,3.12,960,1200,relog));add(3,lambda:papel(1,3.3,3.72,900,1150,guarda))
M=[(-1,1.52,620,projetor,.94,0),(-1,2.3,620,mesa,1,0),(-1,3.0,630,estante,1,0),(-1,3.9,630,cabide,1,1),(-1,4.8,630,piano,1,0),(-1,6.0,630,estante,1,1),(-1,7.6,630,mesa,1,0),
   (1,1.5,600,camera,.84,1),(1,2.3,640,estante,1,1),(1,3.15,600,piano,1,0),(1,2.8,520,banco,1,0),(1,4.0,625,varal,1,0),(1,5.0,630,estante,1,0),(1,5.9,630,cabide,1,0),(1,6.8,630,varal,1,0)]
if PC:M+=[(-1,1.06,860,estante,1,0),(1,1.1,900,varal,1,0)]
if PC:M=[m for m in M if m[3] is not camera]
for s,z,x,ob,es,fl in M:add(z,lambda s=s,z=z,x=x,ob=ob,es=es,fl=fl:G(s,s*x,z,ob,bool(fl),0,es))
if PC:
  add(1.2,lambda:janela(-1,.6,.84,True));add(1.2,lambda:janela(1,.66,.95));add(1.19,lambda:papel(1,.98,1.12,960,1230,guarda));add(1.19,lambda:papel(1,1.16,1.32,930,1160,relog))

for z,x,h in((1.0 if PC else 1.12,0,300),(2.45,0,300),(3.4,0,300),(5,0,300)):add(z,lambda z=z,x=x,h=h:G(1,x,z,lamp(h),y=ALT+ARCO-330+30))
for z,x,ob in((2.1,-440,fita(420)),(2.3,430,bob(400)),(4,-430,bob(400)),(4.2,430,fita(420))):add(z,lambda z=z,x=x,ob=ob:G(1,x,z,ob,y=ALT+130))
for z,f in sorted(cena,key=lambda c:-c[0]):f()
# penumbra chapada nas beiras: duas faixas, sem degradê
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><filter id="m" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".006" numOctaves="1" seed="5"/><feDisplacementMap in="SourceGraphic" scale="15" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#m)" stroke-linejoin="round" stroke-linecap="round"><rect x="-20" y="-20" width="2000" height="2260" fill="#1b2618"/>{"".join(o)}</g></svg>'
open(sys.argv[1]+'/estudio'+('-pc' if PC else '')+'.svg','w',encoding='utf8').write(svg)
