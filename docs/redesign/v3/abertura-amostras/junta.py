from PIL import Image
o=Image.new('RGB',(1960,1240)); 
for i,f in enumerate(('feliz','mor')): o.paste(Image.open(f+'-cel.png').convert('RGB').resize((573,1240)),(583*i,0)); o.paste(Image.open(f+'-pc.png').convert('RGB').resize((790,494)),(1166,510*i))
o.save('j2.png'); o=Image.new('RGB',(1960,1240))
for i,f in enumerate(('final','tes')): o.paste(Image.open(f+'-cel.png').convert('RGB').resize((573,1240)),(583*i,0)); o.paste(Image.open(f+'-pc.png').convert('RGB').resize((790,494)),(1166,510*i))
o.save('j1.png')
