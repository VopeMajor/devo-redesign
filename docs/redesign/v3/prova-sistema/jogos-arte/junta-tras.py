import sys
from PIL import Image
S=sys.argv[1]+'/';D='../capturas/fu3/';c=Image.new('RGB',(1900,1960))
for n,m,x in (('fv-1','1-celular-correndo',0),('fv-2','2-celular-tinta-perto',510),('fv-3','3-computador',-1)):
  i=Image.open(S+n+'.png').convert('RGB');i=i.resize((i.width//2,i.height//2),Image.LANCZOS);i.save(D+m+'.png',optimize=True)
  if x>=0:c.paste(i.resize((500,1082),3),(x,0))
  else:c.paste(i.resize((1550,872),3),(0,1088))
c.paste(Image.open(S+'m.png').convert('RGB').crop((0,0,700,650)),(1100,0));c.save(S+'m2.png')
