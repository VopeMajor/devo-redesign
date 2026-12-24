# acertos à mão na folha da Raposa (gera-bf-raposa3b): pupilas no centro dos olhos e um dentinho só, à esquerda de quem vê
from PIL import Image,ImageDraw,ImageFilter
import sys
f=Image.open('gera-bf-raposa3b/folha.png').convert('RGB');N=8;O='../capturas/bf0/'
def pinta(caixa,fn):
  x,y,w,h=caixa;m=Image.new('L',(w*N,h*N),0);fn(ImageDraw.Draw(m),lambda a,b:((a-x)*N,(b-y)*N));return m.resize((w,h),Image.LANCZOS),(x,y)
def poe(cor,caixa,fn):
  m,p=pinta(caixa,fn);f.paste(Image.new('RGB',m.size,cor),p,m)
def olho(cx,cy,rx,ry,lid,inc,px,py,pr,ps):
  # lid = altura da borda de baixo da pálpebra em cx; inc = inclinação dela
  c=(int(cx-rx-6),int(cy-ry-6),int(2*rx+12),int(2*ry+12));topo=lambda d,T:d.polygon([T(c[0]-1,c[1]-1),T(c[0]+c[2]+1,c[1]-1),T(c[0]+c[2]+1,lid+inc*(c[0]+c[2]+1-cx)),T(c[0]-1,lid+inc*(c[0]-1-cx))],fill=0)
  def b(d,T):d.ellipse([T(cx-rx,cy-ry),T(cx+rx,cy+ry)],fill=255);topo(d,T)
  def p(d,T):d.ellipse([T(px-pr,py-ps),T(px+pr,py+ps)],fill=255);topo(d,T)
  poe((252,240,215),c,b);poe((14,11,12),c,p)
for s in(0,1151):
  olho(167+s,190,31,35,195,.02,171+s,200,14,18);olho(251+s,189,30,35,193.5,-.06,247+s,200,14,18)
olho(555,715,27,35,600,0,557,716,9,13);olho(628,713.5,26,35,600,0,626,716,9,13)
olho(934,706,30,31.5,705,.41,939,711,13,15);olho(1019,706,29,31.5,702.5,-.46,1014,711,13,15)
olho(1315.5,713,31.5,32,713,0,1320,718,14,17);olho(1401,706,30,33,707.4,-.094,1396,714,14,17)
for s,sy in((0,0),(382,-.7),(1150.5,0)):
  cor=f.getpixel((int(226+s),256))
  poe(cor,(int(210+s),230,36,30),lambda d,T:d.polygon([T(x+s,y+sy) for x,y in((217,246.6),(221,246),(226,244.5),(231,241.8),(235.5,238.6),(240,240),(238,253),(217,253))],fill=255))
poe((252,240,215),(1368,750,24,26),lambda d,T:d.polygon([T(*q) for q in((1375,760),(1385,757.2),(1383,764),(1379.5,769.5),(1375,770))],fill=255))
f.save('gera-bf-raposa3b/folha-certa.png')
import numpy as np
for i,n in enumerate(['calma','pisca','pensa','joga','ri','pega','cheia','orgulho']):
  x,y=i%4*384,i//4*512;a=np.asarray(f.crop((x,y,x+384,y+512))).astype(float);m=np.minimum(a[...,0],a[...,2])-a[...,1]
  al=np.clip(1-(m-40)/150,0,1);c=np.where((al<1)[...,None],a-np.clip(m,0,None)[...,None]*np.array([1,0,1]),a)
  g=Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype('uint8'),'RGBA');b=g.getchannel('A').point(lambda v:255*(v>40)).getbbox();g.crop(b).save(O+f'ra-{n}.png');print(n,b)
f.resize((1500,1000)).save(sys.argv[1])
