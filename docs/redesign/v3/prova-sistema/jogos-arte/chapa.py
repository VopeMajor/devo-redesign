# tira o riscado de gravura: sobra contorno grosso e liso + cor chapada (mesmo traço dos personagens)
import numpy as np
from PIL import Image,ImageFilter as F
PAL=np.array([(24,33,20),(33,46,27),(44,60,33),(60,78,40),(80,98,48),(109,122,58),(146,156,74),(205,191,143),(246,232,196),(224,101,79),(150,62,46)])
def chapa(i,esc=2,fecha=9,abre=5,linha=5,escuro=46,med=13,moda=15,grossa=3,nivel=1.0):
  a=i.convert('RGB');a=a.resize((a.width*esc,a.height*esc),Image.LANCZOS);v=np.asarray(a).max(2)
  l=Image.fromarray(((v<escuro)*255).astype('uint8')).copy().filter(F.MinFilter(linha)).filter(F.MaxFilter(linha))
  c=a.filter(F.MaxFilter(fecha)).filter(F.MinFilter(fecha)).filter(F.MinFilter(abre)).filter(F.MaxFilter(abre)).filter(F.MedianFilter(med))
  A=(np.asarray(c)*nivel).astype(int);k=np.stack([(((A-p)**2)*np.array([1,1.2,.7])).sum(2) for p in PAL]).argmin(0).astype('uint8')
  k=Image.fromarray(k).copy().filter(F.ModeFilter(moda)).filter(F.ModeFilter(moda))
  o=Image.fromarray(PAL[np.asarray(k)].astype('uint8')).filter(F.GaussianBlur(1.2))
  if grossa>1:l=l.filter(F.MaxFilter(grossa))
  l=l.filter(F.GaussianBlur(3)).point(lambda x:int(min(255,max(0,(x-105)*6))))
  o.paste((16,15,13),(0,0),l);return o.resize(i.size,Image.LANCZOS)
if __name__=='__main__':
  import sys
  S="C:/Users/blake/AppData/Local/Temp/claude/7c1b9ae035c398c1/b43edac3-fbe5-4915-aa6e-f94c7106d31e/scratchpad/"
  o=Image.new('RGB',(3*1000,1000))
  for k,n in enumerate(('fu-tras-estudio','fu-tras-telhado','fu-sub-pe2')):
    x=chapa(Image.open(f'gera-{n}/folha.png'));x.save(S+n+'-ch.png');o.paste(x.crop((0,0,1000,1000)),(k*1000,0))
  o.resize((2000,667)).save(S+'m.png')
