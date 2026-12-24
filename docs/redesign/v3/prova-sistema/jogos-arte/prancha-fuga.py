from PIL import Image
o=Image.new('RGB',(1900,1240),(246,236,206));I=lambda n:Image.open(f'../sistema/img-jogos/fu-{n}.webp').convert('RGBA')
for r,k in enumerate(('em','ta')):
  for i,n in enumerate(['a','b','c','d','pula','desliza','tropeca','olha']):
    s=I(f'{k}-{n}');s=s.resize((round(s.width*.56),round(s.height*.56)),Image.LANCZOS);o.paste(s,(120+i*237-s.width//2,(290 if r==0 else 610)-s.height),s)
w=I('onda');w.thumbnail((740,560));o.paste(w,(0,1240-w.height),w)
for i,n in enumerate(['papel','balde','lapis','ratoeira','banco','lampada','saco','frasco','casca','borrao']):
  s=I(('b-' if n in('casca','borrao') else 'p-')+n);s.thumbnail((180,250));o.paste(s,(880+i%5*215-s.width//2,(920 if i<5 else 1215)-s.height),s)
o.save('../capturas/fu0/personagens.png')
