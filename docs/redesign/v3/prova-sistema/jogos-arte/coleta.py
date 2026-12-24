import re,sys,os,shutil
for n in sys.argv[1:]:
  d='gera-'+n
  if not os.path.exists(d+'/folha.png') and os.path.exists(d+'/codex.log'):
    b=open(d+'/codex.log','rb').read();t=b.decode('utf-16' if b[:2]==b'\xff\xfe' else 'utf8','ignore')
    m=re.findall(r'[A-Z]:[^<>"\n]*?generated_images[^<>"\n]*?\.png',t.replace('\r',''))
    t2=re.sub(r'[\r\n]','',t);m+=re.findall(r'C:\\Users\\blake\\\.codex\\generated_images\\[\w\-\\]+\.png',t2)
    m=[x for x in m if os.path.exists(x)]
    if m: shutil.copy(m[-1],d+'/folha.png')
  print(n,os.path.exists(d+'/folha.png'))
  # às vezes o registro só diz a pasta, sem o nome do arquivo
  if not os.path.exists(d+'/folha.png') and os.path.exists(d+'/codex.log'):
    import glob
    t=re.sub(r'[\r\n]','',open(d+'/codex.log','rb').read().replace(b'\0',b'').decode('utf8','ignore'))
    for u in re.findall(r'generated_images\\([0-9a-f-]{36})',t)[::-1]:
      g=sorted(glob.glob('C:/Users/blake/.codex/generated_images/'+u+'/*.png'))
      if g: shutil.copy(g[-1],d+'/folha.png');print('  achado pela pasta');break
