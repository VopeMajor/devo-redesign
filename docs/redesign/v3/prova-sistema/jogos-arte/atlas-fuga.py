# junta os desenhos da Fuga da Tinta em duas folhas (gente e coisas), com metade do tamanho para o celular, e escreve telas/fuga-atlas.js
import json,glob
from PIL import Image,ImageDraw
import numpy as np
O='../sistema/img-jogos/fu-'
def abre(n):return Image.open(O+n+'.webp').convert('RGBA')
def med(a,m):return np.median(a[m][:,:3],0) if m.sum()>50 else None
def classes(a):
  r,g,b=[a[...,k].astype(int) for k in range(3)];al=a[...,3]>200
  return {'coral':al&(r>205)&(g>45)&(g<150)&(b>40)&(b<165)&(r-g>90),'lenco':al&(r>165)&(g>140)&(g<225)&(b<115)&(r-b>90)}
def casa(i,ref,quais): # leva coral e lenço para a cor da pose aprovada
  a=np.asarray(i).astype(float).copy();A=classes(np.asarray(i));B=classes(np.asarray(ref))
  for q in quais:
    x,y=med(a,A[q]),med(np.asarray(ref).astype(float),B[q])
    if x is not None and y is not None:a[A[q],:3]+=y-x
  b=np.asarray(i).astype(int);e=(b[...,3]>0)&(b[...,:3].max(2)<96)&(b[...,0]-b[...,2]>4);a[e,0]-=(b[...,0]-b[...,2])[e]*.85;a[e]=np.maximum(a[e],0) # contorno vinho vira preto
  return Image.fromarray(a.clip(0,255).astype('uint8'))
E0,T0=abre('em-r0'),abre('ta-r0');G,C={},{}
# nome: (imagem, pixels por metro)
for k in range(8):G[f'em-r{k}']=(abre(f'em-r{k}'),156,.85);G[f'em-o{k}']=(abre(f'em-o{k}'),156,.85);G[f'ta-r{k}']=(abre(f'ta-r{k}'),169,.72)
for n in('pula','desliza','tropeca','olha'):G['em-'+n]=(abre('em-'+n),123,1 if n!='olha' else .8);G['ta-'+n]=(abre('ta-'+n),152,.8)
for n in('pronta','vence1','vence2','pega'):G['em-'+n]=(casa(abre('em-'+n),E0,('coral','lenco')),165,.78);G['ta-'+n]=(casa(abre('ta-'+n),T0,('coral',)),212,.6)
for n in('vence1','vence2'):casa(abre('em-'+n),E0,('coral','lenco')).save(O+f'fim-em-{n}.webp',quality=92,method=6) # as do papel do fim, na cor da corrida
for f in sorted(glob.glob(O+'p-*.webp'))+sorted(glob.glob(O+'e-*.webp')):
  n=f.replace('\\','/').split('fu-')[-1][:-5];C[n]=(Image.open(f).convert('RGBA'),0,.86 if n[0]=='p' else .7)
for f in sorted(glob.glob(O+'f-*.webp')):n=f.replace('\\','/').split('fu-')[-1][:-5];C[n]=(Image.open(f).convert('RGBA'),0,.5)
C['casca']=(abre('b-casca'),0,.9);del C['p-casca']
C['branco']=(Image.new('RGBA',(24,24),(255,255,255,255)),0,1)
s=Image.new('RGBA',(256,256));y,x=np.mgrid[0:256,0:256];d=np.hypot(x-127.5,y-127.5)/127;a=np.zeros((256,256,4),'uint8');a[...,3]=(np.clip((1-d)/.12,0,1)*255);C['sombra']=(Image.fromarray(a),0,.5)
def junta(D,nome,L=2048):
  P={n:i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS) if k!=1 else i for n,(i,_,k) in D.items()};ord=sorted(P,key=lambda n:-P[n].height);x=y=h=0;pos={}
  for n in ord:
    i=P[n]
    if x+i.width+4>L:x=0;y+=h+4;h=0
    pos[n]=(x+2,y+2);x+=i.width+4;h=max(h,i.height)
  Ht=y+h+4;f=Image.new('RGBA',(L,Ht))
  for n in ord:f.paste(P[n],pos[n])
  f.save(O+nome+'.webp',quality=90,method=6);m=f.resize((round(L*.62),round(Ht*.62)),Image.LANCZOS);m.save(O+nome+'-m.webp',quality=88,method=6);print(nome,f.size,m.size)
  return {'w':L,'h':Ht,'q':{n:[*pos[n],P[n].width,P[n].height]+([round(P[n].height/(D[n][1]*D[n][2]),3)] if D[n][1] else []) for n in ord}}
A={'gente':junta(G,'gente'),'coisas':junta(C,'coisas')}
for n in('estudio','canos','telhado','chao-estudio','chao-canos','chao-telhado','onda','onda-longe','filme'):
  i=Image.open(O+n+'.webp');k=.5 if n in('estudio','canos','telhado') else .62;i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS).save(O+n+'-m.webp',quality=86,method=6);A[n]={'w':i.width,'h':i.height}
open('../sistema/telas/fuga-atlas.js','w',encoding='utf8').write('/* gerado por jogos-arte/atlas-fuga.py: [x, y, largura, altura, metros] */\nSIS.fugaAtlas='+json.dumps(A,separators=(',',':'))+';\n')
