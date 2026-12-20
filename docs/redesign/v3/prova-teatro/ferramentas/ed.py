import sys
def ed(p, pares):
  s=open(p,encoding='utf-8').read()
  for a,b in pares:
    assert s.count(a)==1,(p,a[:90],s.count(a)); s=s.replace(a,b)
  open(p,'w',encoding='utf-8').write(s)
