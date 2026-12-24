# monta as cenas da câmera por trás em HTML: estúdio em vetor + desenhos aprovados
import sys,shutil
from PIL import Image
S=sys.argv[1]+'/';A='C:/Users/blake/devo-redesign/docs/redesign/v3/prova-sistema/sistema/img-jogos/fu-'
src=open('pecas-tras.py',encoding='utf8').read();src=src[:src.index("# ---- gosma")];exec(src)
c,L=pecas(Image.open('gera-fu-tras-tatu/folha.png').convert('RGB'),700,13);f=c.size
for n,i in (('t1',0),('t2',1),('t3',2),('t4',3)):
  B=[b for b in L if int((b[1]+b[3])/2//(f[1]/2))*2+int((b[0]+b[2])/2//(f[0]/2))==i];m=np.max([np.asarray(b[4]) for b in B],0);t=np.asarray(c).copy();t[...,3]=np.minimum(t[...,3],m);cc=t[...,:3].astype(int);cr=(cc[...,0]>215)&(cc[...,1]>185)&(cc[...,2]>140);t[cr,:3]=(255,236,190);t[cc.max(2)<60,:3]=(16,15,13);justo(Image.fromarray(t)).save(S+n+'.png')
for n in ('ema-1','ema-2'):
  t=np.asarray(Image.open(S+n+'.png')).copy();i=Image.fromarray(t);i=i.resize((i.width*2,i.height*2),Image.LANCZOS);t=np.asarray(i).copy();v=t[...,3].astype(int);t[...,3]=np.clip((v-150)*3+128,0,255);t[t[...,:3].max(2)<70,:3]=(16,15,13);Image.fromarray(t).save(S+n+'-g.png')
def cena(nome,pc,itens,eu,op,gosma=None,cam=0):
  W,H,VX,VY,F=(1920,1080,960,372,560) if pc else (1024,2216,512,800,840);ES=F/840;o=[]
  def img(src,x,y,w,h,ex=''):o.append(f'<img src="file:///{src}" style="position:absolute;left:{x:.1f}px;top:{y:.1f}px;width:{w:.1f}px;height:{h:.1f}px;{ex}">')
  for src,t,z,h,y,ex in sorted(itens,key=lambda i:-i[2]):
    arq=(S+src+'.png') if src[0]=='@' else A+src+'.webp';arq=arq.replace('@','');q=Image.open(arq);k=ES/z;X=VX+(t*350-cam*350*0)*k;Y=VY+840*k;hh=h*k;w=q.width*hh/q.height;sw=w*(.62 if src[0]=='@' else .8 if y<100 else .7)
    if src[:2]!='e-':o.append(f'<i style="position:absolute;left:{X-sw/2:.1f}px;top:{Y-sw*.07:.1f}px;width:{sw:.1f}px;height:{sw*.14:.1f}px;border-radius:50%;background:#12180e;opacity:.85"></i>')
    if src in('p-saco','p-refletor'):
      al=np.asarray(q)[round(q.height*.02)+2,:,3]>127;xs=np.where(al)[0];cx=X-w/2+(xs.min()+xs.max()+1)/2*w/q.width;lw=(xs.max()-xs.min()+1)*w/q.width;bd=max(1.5,lw*.17)
      TT=VY+(840-(1965 if t else 2036))*k
      fundo_='repeating-linear-gradient(-62deg,#a9b84e 0 %.1fpx,#100f0d %.1fpx %.1fpx)'%(9*k,9*k,12*k) if src=='p-saco' else '#8a9450'
      o.append(f'<i style="position:absolute;box-sizing:border-box;left:{cx-lw/2:.1f}px;top:{TT:.1f}px;width:{lw:.1f}px;height:{Y-hh-y*k-TT+hh*.03:.1f}px;background:{fundo_};border:solid #100f0d;border-width:0 {bd:.1f}px"></i>')
      o.append(f'<svg style="position:absolute;left:{cx-40*k:.1f}px;top:{TT-14*k:.1f}px;width:{80*k:.1f}px;height:{60*k:.1f}px" viewBox="0 0 80 60"><path d="M10 4 L70 4 Q74 22 58 24 L22 24 Q6 22 10 4Z" fill="#8a9450" stroke="#100f0d" stroke-width="8" stroke-linejoin="round"/><circle cx="40" cy="38" r="12" fill="#6b7740" stroke="#100f0d" stroke-width="8"/></svg>')
    img(arq,X-w/2,Y-hh-y*k,w,hh,ex)
  if gosma:
    g=Image.open(S+'gosma.png');w=W*gosma if not pc else 1500;h=w*g.height/g.width
    w=W if not pc else 1060;h=w*g.height/g.width
    if pc: # a onda morre numa ponta: cristas de tamanhos diferentes, sem repetir
      X=lambda v:f'{w+v:.0f}';Y=lambda v:f'{H-v:.0f}'
      pts=[(-60,-20),(-60,60),(-30,112),(6,108),(34,88),(62,84),(84,100),(104,122),(134,130),(160,118),(166,98),(150,88),(138,96),(142,104),(128,106),(118,92),(132,70),(168,56),(208,56),(236,70),(262,88),(290,88),(304,74),(298,62),(286,66),(280,56),(300,44),(340,34),(390,34),(430,40),(462,32),(500,18),(560,8),(630,-6),(630,-30)]
      q=[(w+x,H-y) for x,y in pts];d=f'M{q[1][0]:.0f} {q[1][1]:.0f}'
      for k in range(1,len(q)-2):
        p0,p1,p2,p3=q[k-1:k+3];d+=f' C{p1[0]+(p2[0]-p0[0])/6:.1f} {p1[1]+(p2[1]-p0[1])/6:.1f} {p2[0]-(p3[0]-p1[0])/6:.1f} {p2[1]-(p3[1]-p1[1])/6:.1f} {p2[0]:.1f} {p2[1]:.1f}'
      d+=f' L{w-60} {H+8}Z'
      gt=lambda x,y,l,r,g:f'<path transform="translate({w+x:.0f} {H-y:.0f}) rotate({g})" d="M0 0 C{l*.35} {-r*1.1} {l*.8} {-r*1.2} {l} {-r*.3} C{l*1.08} {r*.7} {l*.8} {r} {l*.66} {r*.55} C{l*.45} {r*.1} {l*.2} {r*.25} 0 0Z" fill="#fde9bf"/>'
      o.append(f'<svg style="position:absolute;left:0;top:0" width="{W}" height="{H}"><path d="{d}" fill="#100f0d"/>{gt(106,110,46,8,-14)}{gt(20,52,104,13,6)}{gt(170,34,84,9,-6)}{gt(262,76,40,7,-4)}{gt(330,18,90,6,3)}<ellipse cx="{w+214}" cy="{H-112}" rx="8" ry="12" fill="#100f0d"/></svg>')
    img(S+'gosma.png',0,H-h+2,w,h)
  bx,by,bw=(560,18,800) if pc else (62,196,900);bh=bw*.13
  img(A+'b-faixa.webp',bx,by,bw,bh);md=bh*.84;o.append(f'<i style="position:absolute;left:{bx+bw*.08:.0f}px;top:{by+bh*.47:.0f}px;width:{bw*.84:.0f}px;height:6px;background:repeating-linear-gradient(90deg,#100f0d 0 16px,transparent 16px 27px)"></i>')
  for n,k,lab,cor in (('b-tinta',0,'',''),('b-tatu',op,'Nyx','#100f0d;color:#f6ecce'),('b-ema',eu,'Você','#d9604a;color:#100f0d')):
    x=bx+bw*.045+k*(bw*.91-md);img(A+n+'.webp',x,by+bh*.07,md,md)
    if lab:
      fs=26 if pc else 35;lw=len(lab)*fs*.56+fs*1.15;lh=fs*1.45;ty=by+bh*.93;f1,f2=('#d9604a','#100f0d') if lab=='Você' else ('#fbeec9','#100f0d')
      o.append(f'<svg viewBox="0 0 100 40" preserveAspectRatio="none" style="position:absolute;left:{x+md/2-lw/2:.0f}px;top:{ty:.0f}px;width:{lw:.0f}px;height:{lh:.0f}px;overflow:visible"><path d="M3 5 L14 2 L30 5 L52 2 L70 5 L86 2 L97 4 L94 12 L98 20 L95 29 L98 37 L80 35 L64 38 L46 35 L28 38 L12 35 L2 37 L5 27 L2 18 L6 11Z" fill="{f1}" stroke="#100f0d" stroke-width="4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><b style="position:absolute;left:{x+md/2:.0f}px;top:{ty:.0f}px;line-height:{lh*.98:.0f}px;transform:translateX(-50%);color:{f2};font-weight:700;font-size:{fs}px;font-family:Alegreya Sans,Trebuchet MS,sans-serif">{lab}</b>')
  bs=84 if pc else 118
  for k,g in enumerate(('','<path d="M24 8 l4 0 1 5 a12 12 0 0 1 4 2 l5 -2 3 5 -4 4 0 5 4 4 -3 5 -5 -2 a12 12 0 0 1 -4 2 l-1 5 -5 0 -1 -5 a12 12 0 0 1 -4 -2 l-5 2 -3 -5 4 -4 0 -5 -4 -4 3 -5 5 2 a12 12 0 0 1 4 -2Z"/><circle cx="25.5" cy="24.5" r="5"/>','<path d="M25 11 c10 0 16 6 16 13 s-6 13 -16 13 q-3 0 -5 -1 l-8 4 2 -7 q-5 -4 -5 -9 c0 -7 6 -13 16 -13Z"/><path d="M18 24 h.1 M25 24 h.1 M32 24 h.1" stroke-width="4.5"/>')):
    x=(24+k*(bs+12)) if pc or k==0 else W-24-bs*(3-k)-12*(2-k);y=18 if pc else 56
    img(A+'b-quadro.webp',x,y,bs,bs)
    if k==0:img(A+'b-sair.webp',x+bs*.2,y+bs*.2,bs*.6,bs*.6)
    if g:o.append(f'<svg viewBox="0 0 50 50" style="position:absolute;left:{x}px;top:{y}px;width:{bs}px;height:{bs}px" fill="none" stroke="#100f0d" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">{g}</svg>')
  s=160 if pc else (180 if gosma else 214);x,y=W-s-34,H-s-(34 if pc else 440 if gosma else 84);img(A+'b-pronto.webp',x,y,s,s*1.0);v=Image.open(A+'b-casca.webp');vh=s*.5;img(A+'b-casca.webp',x+s/2-v.width*vh/v.height/2,y+s*.2,v.width*vh/v.height,vh)
  fundo=S+('estudio-pc' if pc else 'estudio')+'.svg'
  open(S+nome+'.html','w',encoding='utf8').write(f'<meta charset="utf8"><body style="margin:0;width:{W}px;height:{H}px;position:relative;overflow:hidden;background:#1b2618"><img src="file:///{fundo}" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px">'+''.join(o))
fr=lambda t,zs:[('p-frasco',t,z,150,26,'') for z in zs]
po=lambda t,z:[('e-po1',t-.3,z,70,4,''),('e-po1',t-.52,z*.98,42,14,'')]
C1=[('@ema-1-g',0,1.0,640,26,''),('@t2',-1.27,2.4,560,22,'transform:scaleX(-1)'),('p-balde',1,1.38,250,0,''),('p-saco',1,2.72,560,150,'')]+fr(-1,(.88,1.12,1.5))+po(0,.99)
C2=[('@ema-2-g',-1,1.12,640,26,''),('@t2',.9,2.35,540,22,''),('p-ratoeira',0,1.5,260,0,''),('p-refletor',-1,2.72,470,190,''),('p-balde',-.1,3.3,260,0,'')]+po(-1,1.11)
cena('fv-1',0,C1,.5,.66);cena('fv-2',0,C2,.13,.42,gosma=1.0);C3=[('@ema-2-g',1,1.0,640,26,''),('@t1',.2,2.1,560,22,''),('p-ratoeira',.27,1.32,230,0,''),('p-refletor',1.1,3.36,470,190,''),('p-saco',-1.28,2.72,560,150,'')]+po(1,.99)
cena('fv-3',1,C3,.13,.42,gosma=1.0)
