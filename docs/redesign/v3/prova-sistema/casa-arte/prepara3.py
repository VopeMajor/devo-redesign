"""Papel queimado (perda em diagonal, sem furos em par) e versões leves das gravuras para o celular. python prepara3.py"""
from PIL import Image
import numpy as np
rng=np.random.default_rng(21); w,h=210,300
def ru(n,o): return np.interp(np.linspace(0,o,n),np.arange(o+1),rng.random(o+1))
yy,xx=np.mgrid[:h,:w].astype(np.float32)
# (canto comido, inclinação, sobra): cada uma perde um canto e um lado e guarda o canto oposto inteiro
for i,(lado,inc,base,furo) in enumerate([(-1,.62,.34,(.60,.74,9)),(1,.86,.40,None),(-1,.24,.52,None)]):
    s=np.zeros(w)
    for o,f in ((2,.10),(5,.075),(13,.035),(37,.018),(90,.010)): s+=(ru(w,o)-.5)*2*f
    u=(xx[0]/w-.5)*lado
    top=(base+u*inc+s)*h; d=(yy-top[None,:])*.8
    lat=ru(h,16)*7+ru(h,60)*3; borda=xx if lado>0 else w-1-xx   # o lado que ainda queima
    d=np.minimum(d,borda*1.4-lat[:,None]*np.clip((.92*h-yy)/(.4*h),0,1))
    if furo:
        cx,cy,r=furo[0]*w,furo[1]*h,furo[2]; t=np.arctan2(yy-cy,xx-cx); d=np.minimum(d,np.hypot((xx-cx)*.7,yy-cy)-r*(1+.2*np.sin(t*3+1)+.12*np.sin(t*8)))
    a=np.clip(d*160,0,255).astype(np.uint8); Image.fromarray(np.dstack([np.full((h,w,3),255,np.uint8),a]),'RGBA').save(f'gravura/queima-{i+1}.webp',quality=86)
    fio=np.exp(-((d-1.4)/1.3)**2); car=np.clip(1-d/34,0,1)**1.3*(d>0); f3=fio[...,None]; c=np.array((12,9,9))*(1-f3)+np.array((255,138,54))*f3
    Image.fromarray(np.dstack([c.astype(np.uint8),(np.clip(np.maximum(car*.97,fio),0,1)*(d>0)*255).astype(np.uint8)]),'RGBA').save(f'gravura/brasa-{i+1}.webp',quality=90)
for n,l,q in [('prensa-tinta',460,70),('prensa-fuso-tinta',460,70),('livro-tinta',920,60),('aro-e',760,72),('aro-c',760,72),('tampo-e',500,60),('tampo-c',500,60),('gaveta-tinta',460,68)]:
    im=Image.open(f'gravura/{n}.webp'); im=im.resize((l,round(im.height*l/im.width)),Image.LANCZOS); im.save(f'gravura/{n}-m.webp',quality=q,method=6,alpha_quality=q)
for n,q in [('livro-tinta',74),('prensa-tinta',78)]:
    im=Image.open(f'gravura/{n}.webp'); im.save(f'gravura/{n}-l.webp',quality=q,method=6,alpha_quality=q)
