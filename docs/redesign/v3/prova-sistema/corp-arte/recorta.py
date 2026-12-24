# recorta as folhas de gravura (fundo magenta, campo verde) em peças com transparência exata -> ../sistema/img-corp/
import numpy as np, os, json, sys
from PIL import Image, ImageDraw, ImageFilter
O='../sistema/img-corp'; os.makedirs(O,exist_ok=True)
def le(k): return np.asarray(Image.open(f'gera-{k}/folha.png').convert('RGB')).astype(np.float32)
def chave(a):
  R,G,B=a[...,0],a[...,1],a[...,2]
  mg=np.clip((np.minimum(R,B)-G-18)/215,0,1); vd=np.clip((G-np.maximum(R,B)-18)/215,0,1)
  al=np.clip(1-mg-vd,0,1); base=np.where(mg>vd,G,np.where(vd>0,np.minimum(R,B),(R+G+B)/3)); g=np.clip(base/np.maximum(al,.08),0,255)
  return g,al,mg,vd
def peca(mask,sem):   # componente ligado ao ponto: floodfill em metade do tamanho (qualquer fundo separa), depois volta ao tamanho cheio
  H,W=mask.shape; m=mask[:H//2*2,:W//2*2]; q=m[::2,::2]&m[1::2,::2]&m[::2,1::2]&m[1::2,1::2]
  im=Image.fromarray(np.where(q,255,0).astype(np.uint8)).convert('L'); ImageDraw.floodfill(im,(int(sem[0])//2,int(sem[1])//2),128)
  g=Image.fromarray(((np.asarray(im)==128)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).resize((W,H),Image.NEAREST); return (np.asarray(g)>0)&mask
def quadro(arrs,caixa,lado,margem):   # recorta a caixa e centra num quadrado
  x0,y0,x1,y1=caixa; w,h=x1-x0,y1-y0; s=int(max(w,h)*(1+2*margem)); r=[]
  for a in arrs:
    c=np.zeros((s,s),np.float32); ox,oy=(s-w)//2,(s-h)//2; c[oy:oy+h,ox:ox+w]=a[y0:y1,x0:x1]; r.append(np.asarray(Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((lado,lado),Image.LANCZOS)))
  return r
def salva(n,g,al):
  # realça a gravura: preto no traço, luz na aresta
  t=g.astype(np.float32); t=np.clip((t-16)*1.12,0,255); cor=np.stack([t*.965+4,t*.985+4,np.clip(t*1.02+7,0,255)],-1)
  Image.fromarray(np.dstack([np.clip(cor,0,255),al]).astype(np.uint8),'RGBA').save(f'{O}/{n}.webp',quality=88,method=4)
def caixa(m): ys,xs=np.where(m); return xs.min(),ys.min(),xs.max()+1,ys.max()+1
META={}
def formas(k,nomes):
  g,al,mg,vd=chave(le(k)); H,W=g.shape; cw=W//4
  for i,n in enumerate(nomes):
    vs=np.zeros_like(vd,bool); vs[:,i*cw:(i+1)*cw]=vd[:,i*cw:(i+1)*cw]>.5; x0,y0,x1,y1=caixa(vs); e=max(0,i*cw-60);d=min(W,(i+1)*cw+60); p=np.zeros_like(mg,bool); p[:,e:d]=peca((mg<.5)[:,e:d],((x0+x1)//2-e,(y0+y1)//2)); p=np.asarray(Image.fromarray((p*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))>0
    campo=np.asarray(Image.fromarray((np.where(p,vd,0)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))).astype(np.float32)*(p&(mg<.05)); G,A,C=quadro([g*p,al*p*255,campo],caixa(p),640,.02)
    salva('aro-'+n,G,A); Image.fromarray(np.dstack([C*0,C*0,C*0,C]).astype(np.uint8),'RGBA').save(f'{O}/campo-{n}.webp',quality=80,method=4)
    f=C>128; bx=caixa(f); S=np.pad(f.astype(np.int64).cumsum(0).cumsum(1),((1,0),(1,0))); best=(0,320,320); gx=np.average(np.where(f)[1])
    for s in range(560,120,-6):
      T=S[s:,s:]-S[:-s,s:]-S[s:,:-s]+S[:-s,:-s]; ys,xs=np.where(T>=s*s*.93)
      if len(xs): j=np.argmin(np.abs(xs+s/2-gx)*3+np.abs(ys+s/2-np.average(np.where(f)[0]))); best=(s,xs[j]+s/2,ys[j]+s/2); break
    q=lambda v:round(float(v)/6.4,1); META[n]=dict(cx=q(best[1]),cy=q(best[2]),s=q(best[0]),x=q(bx[0]),y=q(bx[1]),w=q(bx[2]-bx[0]),h=q(bx[3]-bx[1]))
def soltas(k,nomes,pre,cols=4,lin=1,lado=400,todo=False):
  g,al,mg,vd=chave(le(k)); H,W=g.shape; occ=al>.35
  def cortes(v,n):   # cada corte cai no vazio mais perto da divisão ideal
    L=len(v); r=[0]
    for i in range(1,n): c=int(L*i/n); d=int(L/n*.32); jan=v[c-d:c+d]; m=np.where(jan==jan.min())[0]; r.append(c-d+int(m[np.argmin(np.abs(m-d))]))
    return r+[L]
  ls=cortes(occ.sum(1),lin); idx=0
  for a in range(lin):
    cs=cortes(occ[ls[a]:ls[a+1]].sum(0),cols)
    for b in range(cols):
      if idx>=len(nomes): return
      m=np.zeros_like(occ); m[ls[a]:ls[a+1],cs[b]:cs[b+1]]=True; G,A=quadro([g*m,al*m*255],caixa(occ&m),lado,.02); salva(pre+nomes[idx],G,A); idx+=1
FOL={'forma1':lambda:formas('forma1',['escudo','losango','estrela','sol']),'forma2':lambda:formas('forma2',['coroa','chave','lua','relogio']),'forma3':lambda:formas('forma3',['ampulheta','torre','cruz','rosa']),
 'figura1':lambda:soltas('figura1',['olho','chave','ampulheta','espada'],'fig-'),'figura2':lambda:soltas('figura2',['rosa','lua','coroa','relogio'],'fig-'),'figura3':lambda:soltas('figura3',['torre','mascara','estrela','corvo'],'fig-'),
 'orna1':lambda:soltas('orna1',['louros','asas','espadas'],'orn-',3,lado=760),'orna2':lambda:soltas('orna2',['correntes','raios'],'orn-',2,lado=760),'letras':lambda:soltas('letras',list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'),'let-',13,2,320)}
FOL.update({'icone1':lambda:soltas('icone1',['pedidos','cartas','recrutar','parede'],'ic-',lado=176),'icone2':lambda:soltas('icone2',['rivais','jogos','regras','sair'],'ic-',lado=176)})
QUAIS=sys.argv[1:] or list(FOL)+['campo','racha']
for k,f in FOL.items():
  if k not in QUAIS: continue
  if os.path.exists(f'gera-{k}/folha.png'): f(); print('ok',k)
if 'campo' in QUAIS and os.path.exists('gera-campo/folha.png'): Image.open('gera-campo/folha.png').convert('L').resize((640,640),Image.LANCZOS).save(f'{O}/damasco.webp',quality=84); print('ok campo')
if 'racha' in QUAIS and os.path.exists('gera-racha/folha.png'):
  a=le('racha'); vd=np.clip((a[...,1]-np.maximum(a[...,0],a[...,2])-12)/200,0,1); al=1-vd; c=a.copy(); c[...,1]=np.minimum(c[...,1],np.maximum(a[...,0],a[...,2])*.55+8); Image.fromarray(np.dstack([c,al*255]).astype(np.uint8),'RGBA').resize((640,640),Image.LANCZOS).save(f'{O}/racha.webp',quality=88); print('ok racha')
if META: open('../sistema/telas/brasao-meta.js','w',newline='\n').write('/* gerado por corp-arte/recorta.py: onde fica o campo de cada forma (em %) */\nwindow.BRASAO_META='+json.dumps(META,separators=(',',':'))+';\n')
print(json.dumps(META)); print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O))//1024,'KB')
