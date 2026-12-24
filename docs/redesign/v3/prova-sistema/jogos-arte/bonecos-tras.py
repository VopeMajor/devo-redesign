from PIL import ImageDraw
# peças soltas dos corredores vistos por trás: o jogo monta e anima na hora (pernas e pescoço são desenhados lá)
import sys
src=open('pecas-tras.py',encoding='utf8').read();exec(src[:src.index('def risco(')]) # gosma, corpo, cabeças c1/c2, pés
O=S+'ft3/';CR=(255,236,190)
ONDE={}
def salva(i,n):
  ONDE[n]=list(i.getbbox())
  t=np.asarray(i).copy();cc=t[...,:3].astype(int);t[(cc[...,0]>215)&(cc[...,1]>195)&(cc[...,2]>140),:3]=CR;t[cc.max(2)<70,:3]=TIN;i=justo(Image.fromarray(t));i.save(O+n+'.png');print(n,i.size)
def corta(i,poli):q=Image.new('L',i.size,255);ImageDraw.Draw(q).polygon(poli,fill=0);t=np.asarray(i).copy();t[...,3]=np.minimum(t[...,3],np.asarray(q));return Image.fromarray(t)
k1=corta(c1,[(0,118),(62,122),(84,140),(110,195),(0,195)]);k2=corta(corta(c2,[(0,128),(62,130),(74,152),(84,221),(0,221)]),[(66,150),(130,198),(130,221),(60,221)])
k3=tira([(320,500),(540,500),(540,668),(482,668),(449,637),(437,628),(412,630),(375,612),(325,600)])
k4=tira([(1205,655),(1425,655),(1425,790),(1290,790),(1284,783),(1262,783),(1262,740),(1205,728)])
for n,k in (('em-c1',k1),('em-c2',k2),('em-c3',k3),('em-c4',k4)):salva(k.resize((round(k.width*1.2),round(k.height*1.2)),Image.LANCZOS),n)
c_=cores(a)['creme'].copy();c_[:372]=False;m=m&~ar(img(c_).filter(ImageFilter.MaxFilter(5)));m=liga(m,[(160,330),(60,300),(265,300),(90,200),(100,230),(150,225),(178,230),(170,248)]);C=refaz(a,m,o=6);salva(C,'em-corpo');salva(PL,'em-pe');salva(pe.resize((round(pe.width*1.3),round(pe.height*1.3)),Image.LANCZOS),'em-sola')
G.save(O+'gosma.png')
# Tatu: tronco (casco, rabo e cabeça), braços e pernas
t=Image.open(S+'t2.png').convert('RGBA');a=np.asarray(t);h,w=a.shape[:2];fundo=np.zeros((h,w,3),'uint8');al=a[...,3:]/255.;rgb=(a[...,:3]*al).astype('uint8')
c=cores(rgb);r,g_,b_=[rgb[...,j].astype(int) for j in range(3)];oliva=(g_>120)&(b_<120)&(g_-b_>60)&(a[...,3]>200);verm=(r>190)&(g_<130)&(a[...,3]>200);creme=c['creme']&(a[...,3]>200)
def fecha(m,n):return ar(img(m).filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.MinFilter(n)))
def dentro(p):q=Image.new('L',(w,h));ImageDraw.Draw(q).polygon(p,fill=255);return np.asarray(q)>127
def enche(m): # fecha buracos
  q=Image.new('L',(w+2,h+2));q.paste(img(m),(1,1));ImageDraw.floodfill(q,(0,0),128);return (np.asarray(q)!=128)[1:-1,1:-1]
cab=dentro([(178,0),(318,0),(318,60),(420,100),(420,182),(338,204),(312,226),(280,236),(240,150),(178,150)])
nariz=dentro([(372,118),(415,118),(415,166),(380,166)])&(rgb.max(2)<44)&(a[...,3]>200)
tr=enche(fecha(oliva|((creme|verm)&cab),11));sem_n=tr.copy();tr=tr|fecha(nariz,5)
q=Image.new('L',(w,h));ImageDraw.Draw(q).ellipse((74,148,285,371),fill=255);el=np.asarray(q)>127;novo=ar(img(el&~tr).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(9)))&el&~tr;novo[:,:200]=False;tr0=tr;tr=tr0|novo|(el&(np.arange(w)[None,:]>200));tr=fecha(tr,5)
cor=rgb.copy();cor[(rgb.max(2)<70)]=TIN;perto=ar(img(novo).filter(ImageFilter.MaxFilter(19)))&ar(img(tr).filter(ImageFilter.MinFilter(5)));limpo_=ar(img(oliva).filter(ImageFilter.MinFilter(3)));cor[novo|(perto&~limpo_)]=(190,184,66);m_ex=ar(img(tr).filter(ImageFilter.MinFilter(3)))
tt=refaz(cor,m_ex,o=7);cx_=tt.getbbox();u=np.asarray(tt.crop(cx_)).copy();y_,x_=np.mgrid[:u.shape[0],:u.shape[1]];z=(x_>183)&(x_<217)&(y_>240)&(y_<284);u[z]=(192,186,68,255);tt=Image.fromarray(u);q_=tt.resize((tt.width*4,tt.height*4),Image.LANCZOS);dd=ImageDraw.Draw(q_)
pp=[(221,214),(225,240),(225,262),(220,292),(208,320),(192,342),(172,358),(152,368),(136,370)];cv=[]
for k in range(len(pp)-1):
  a_,b_,c_1,d_=pp[max(0,k-1)],pp[k],pp[k+1],pp[min(len(pp)-1,k+2)]
  for h12 in range(12):
    r_=h12/12;cv.append(tuple(4*.5*(2*b_[i]+(c_1[i]-a_[i])*r_+(2*a_[i]-5*b_[i]+4*c_1[i]-d_[i])*r_*r_+(3*b_[i]-a_[i]-3*c_1[i]+d_[i])*r_**3) for i in(0,1)))
for a_,b_ in cv:dd.ellipse((a_-17,b_-17,a_+17,b_+17),fill=(16,14,12,255))
nov=Image.new('RGBA',(449,452),(0,0,0,0));nov.paste(q_.resize(tt.size,Image.LANCZOS),(67,4));salva(nov,'ta-tronco')
def membro(n,poli,ext,semente):
  m=enche(fecha(creme&dentro(poli),11));m=liga(m,[semente]);k=cor.copy();q=Image.new('L',(w,h));ImageDraw.Draw(q).polygon(ext,fill=255);e=np.asarray(q)>127;k[e&~m]=CR;fora_=e&(rgb.max(2)<70)&~m;k[fora_]=CR;salva(refaz(k,m|e,o=7),n)
membro('ta-bE',[(0,160),(103,160),(80,215),(70,285),(0,285)],[(60,180),(98,182),(120,215),(84,212)],(60,185))
membro('ta-bD',[(284,205),(410,195),(410,310),(284,310)],[(260,240),(292,246),(292,276),(262,276)],(330,280))
membro('ta-pE',[(0,318),(100,322),(108,390),(60,420),(0,420)],[(88,350),(130,340),(130,372),(94,376)],(48,335))
membro('ta-pD',[(225,330),(290,330),(378,350),(378,455),(260,460),(228,370)],[(210,330),(256,336),(236,372),(214,368)],(280,420))
for n,q in (('ta-susto','t3'),('ta-bola','t4')):salva(Image.open(S+q+'.png').convert('RGBA'),n)
# folha de conferência
P_=['em-c1','em-c2','em-c3','em-c4','em-corpo','em-pe','em-sola','ta-tronco','ta-bE','ta-bD','ta-pE','ta-pD','ta-susto','ta-bola'];c_=Image.new('RGB',(1900,900),(90,105,60));x=y=6;hh=0
for n in P_:
  i=Image.open(O+n+'.png')
  if x+i.width>1890:x=6;y+=hh+6;hh=0
  c_.paste(i,(x,y),i);x+=i.width+10;hh=max(hh,i.height)
c_.save(S+'m.png')

import json;json.dump(ONDE,open(O+'onde.json','w'));print(ONDE)
