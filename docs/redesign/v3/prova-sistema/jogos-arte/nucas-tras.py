# cabeças vistas de costas (correndo para a frente): a nuca da Ema e o Tatu sem mostrar o rosto. Uso: python nucas-tras.py <rascunho>
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
O=sys.argv[1]+'/ft3/';Q=6;PR=(16,14,12,255);CR=(255,236,190,255);VD=(190,184,68,255);VE=(158,150,52,255)
def curva(P,n=14):
  L=[];N=len(P)-1
  for k in range(N):
    a,b,c,d=P[max(0,k-1)],P[k],P[k+1],P[min(N,k+2)]
    for i in range(n+(k==N-1)):
      r=i/n;L.append(tuple(.5*(2*b[j]+(c[j]-a[j])*r+(2*a[j]-5*b[j]+4*c[j]-d[j])*r*r+(3*b[j]-a[j]-3*c[j]+d[j])*r**3) for j in range(len(b))))
  return L
def fio(d,P,cor): # traço de largura variável, ponta redonda; P=(x,y,largura)
  for x,y,w in curva(P,40):d.ellipse(((x-w/2)*Q,(y-w/2)*Q,(x+w/2)*Q,(y+w/2)*Q),fill=cor)
def forma(d,P,cor,borda=0):
  L=curva(P+[P[0]]);d.polygon([(x*Q,y*Q) for x,y in L],fill=cor)
  if borda:
    for x,y in curva(P+[P[0]],60):d.ellipse(((x-borda/2)*Q,(y-borda/2)*Q,(x+borda/2)*Q,(y+borda/2)*Q),fill=PR)
def tela(w,h):i=Image.new('RGBA',(w*Q,h*Q),PR[:3]+(0,));return i,ImageDraw.Draw(i)
# ---- Ema: crânio redondo, penacho caindo para os dois lados, ponta do bico escapando de um lado
i,d=tela(215,186)
forma(d,[(140,108),(164,112),(188,127),(191,133),(185,137),(160,138),(138,134)],PR);fio(d,[(158,118,2),(168,121,5),(178,127,2)],CR)
forma(d,[(100,55),(131,64),(150,88),(153,114),(142,142),(120,160),(98,164),(74,158),(56,138),(50,112),(55,84),(72,63)],CR,9)
for P in ([(108,60,22),(84,34,23),(50,30,17),(20,50,4)],[(104,62,22),(74,54,20),(44,62,14),(24,82,4)],[(106,58,22),(96,26,20),(76,10,12),(56,7,4)],[(106,58,22),(124,32,20),(146,24,13),(166,32,4)],[(104,60,24),(110,82,17),(106,100,10),(97,112,3)],[(98,60,22),(88,76,13),(76,88,3)],[(112,60,22),(127,72,13),(134,86,3)]):fio(d,P,PR)
i.resize((215,186),Image.LANCZOS).save(O+'em-c5.png')
# ---- Tatu: mesmo casco, mesmo gorro e orelhas; capuz fechado no lugar do rosto
b=Image.open(O+'ta-tronco.png').convert('RGBA');w,h=b.size;A=np.asarray(b)
def so(P):
  m=Image.new('L',(w*4,h*4));ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in P],fill=255);m=np.asarray(m.resize((w,h),Image.LANCZOS));t=A.copy();t[...,3]=np.minimum(t[...,3],m);return Image.fromarray(t)
casco=so([(0,120),(100,134),(128,137),(150,141),(172,151),(190,167),(205,185),(217,206),(226,223),(w,222),(w,h),(0,h)])
topo=so([(0,0),(w,0),(w,72),(228,64),(222,58),(200,54),(190,56),(178,60),(162,70),(156,76),(0,76)])
i,d=tela(w,h);CO=(240,74,84,255);CE=(196,58,62,255)
# pescoço creme, cabeça verde lisa com uma dobra só, bigode escapando de um lado
forma(d,[(176,150),(236,150),(246,186),(238,222),(214,236),(170,214),(160,176)],CR,9)
forma(d,[(240,150),(262,150),(279,158),(287,168),(276,169),(281,180),(268,177),(266,188),(252,180),(238,178)],CR,8)
forma(d,[(142,92),(196,74),(250,92),(265,122),(264,152),(246,176),(214,186),(176,184),(146,168),(130,142),(130,116)],VD,9)
fio(d,[(150,158,3),(176,166,6),(210,168,6),(240,160,3)],PR)
# gorro visto por trás: cúpula coral, costura no meio, aba e botãozinho
forma(d,[(143,102),(148,76),(168,58),(197,52),(226,58),(245,76),(250,102),(224,110),(196,112),(168,110)],CO,9)
fio(d,[(197,56,4),(200,78,5),(197,106,4)],PR);fio(d,[(163,100,2),(160,86,6),(170,70,2)],CE)
fio(d,[(142,104,10),(168,113,12),(196,116,13),(224,113,12),(251,104,10)],PR)
d.ellipse((186*Q,42*Q,208*Q,60*Q),fill=PR);d.ellipse((191*Q,46*Q,203*Q,56*Q),fill=CO)
r=Image.new('RGBA',(w,h),PR[:3]+(0,));r.alpha_composite(topo);r.alpha_composite(i.resize((w,h),Image.LANCZOS));r.alpha_composite(casco);r.save(O+'ta-costas.png')
o=Image.new('RGB',(1500,900),(95,130,75));x=10
for n in('em-c5','em-c1','ta-costas','ta-tronco'):
  j=Image.open(O+n+'.png').convert('RGBA');j=j.resize((int(j.width*1.6),int(j.height*1.6)));o.paste(j,(x,20),j);x+=j.width+10
o.crop((0,0,1500,760)).save(sys.argv[1]+'/m.png')
