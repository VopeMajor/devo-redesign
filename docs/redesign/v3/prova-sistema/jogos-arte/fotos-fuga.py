import sys
from PIL import Image
S=sys.argv[1]+'/bf-';D='../capturas/fu0/'
def pilha(L,w,arq,cols=1):
  I=[Image.open(S+n+'.png').convert('RGB') for n in L];I=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in I];h=I[0].height;g=16;r=-(-len(I)//cols);o=Image.new('RGB',(w*cols+g*(cols+1),(h+g)*r+g),(16,15,13))
  for k,i in enumerate(I):o.paste(i,(g+k%cols*(w+g),g+k//cols*(h+g)))
  o.save(D+arq)
pilha(['f1','f2','f3','f5'],1100,'FOTO-celular.png',2);pilha(['f4','f6'],1400,'FOTO-computador.png')
