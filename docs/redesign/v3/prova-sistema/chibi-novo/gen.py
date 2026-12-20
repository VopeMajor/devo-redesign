# Chibi novo, desenhado pixel a pixel sobre as proporções das refs do Pinterest (ref 21 / 2 / 20).
from PIL import Image
import sys
W=29
def M(rows):
    """meia-linha (cols 0..14) espelhada -> 29 colunas"""
    out=[]
    for r in rows:
        assert len(r)==15,(len(r),r)
        out.append(r+r[:14][::-1])
    return out
def over(g,y,x,s):
    g[y]=g[y][:x]+s+g[y][x+len(s):]
PAL_BASE={'.':None,'K':'#1c1416','S':'#fbe7de','s':'#f1c6b6','B':'#f3a2a2','E':'#2a1612','e':'#7a3f26','i':'#c4804c','w':'#ffffff',
 'C':'#25212b','c':'#16141b','D':'#3d3746','J':'#f3f1f5','j':'#c9c7d3','R':'#8c1c2d','r':'#5a1220','G':'#dba63f'}
CABELO={'castanho':{'H':'#6e4431','h':'#4b2b20','L':'#8f5e41','W':'#bf9068'},
        'preto':{'H':'#2c2630','h':'#1d1a22','L':'#433b49','W':'#6b6475'},
        'ruivo':{'H':'#9a3526','h':'#6a2219','L':'#c04a32','W':'#e2805c'}}
menino=M([
"...............",
"...........KKKK",
".........KKHHHH",
".......KKHHHHHH",
"......KHHHHLLLL",
".....KHHHLLWWLL",
"....KHHHHHHHHHH",
"....KHHHHHHHHHH",
"...KHHhHHHHHHHH",
"...KHHhHHHHHHHH",
"...KHhHHHHHhHHH",
"..KHHhHHHHHhHHH",
"..KHhHHHHHHHhSH",
"..KHhHHHHHHhSSH",
"..KHhHHHHHhSSSH",
"..KHhHHHHhSSSSH",
"..KhHhHHKKKKSSH",
"..KSKhHHSEwESSS",
"..KSKhHHSeeeSSS",
"...KKhHHBiiiSSS",
"....KhHHSSSSSSS",
".....KHHKKSSSSS",
"......Kh..KCJJS",
"......Kh..KCCRR",
".......h.KCCCJr",
"........KCCCCCJ",
".......KCCcCCKJ",
"......KCCCcCCCK",
"......KJCCcCCCG",
".....KSKCCcCCCC",
".....KSSKCcCCCG",
"......KSSKcCCCC",
".......KKCcCCCC",
"........KCKcccK",
"........KCKcccK",
"........KCKcccK",
"........KCKcccK",
"........KKKcccK",
"..........KDDDK",
"...........KKKK",
])
over(menino,1,20,"KK"); over(menino,2,19,"HHK"); over(menino,3,20,"HK"); over(menino,6,24,"HK"); over(menino,7,25,".")
over(menino,9,8,"h"); over(menino,10,19,"h"); over(menino,4,9,"L")

def render(g,pal,esc=12,fundo=(236,232,240)):
    h=len(g); im=Image.new('RGB',(W*esc,h*esc),fundo); px=im.load()
    for y,row in enumerate(g):
        for x,ch in enumerate(row):
            c=pal.get(ch)
            if c is None: continue
            c=tuple(int(c[i:i+2],16) for i in (1,3,5))
            for dy in range(esc):
                for dx in range(esc): px[x*esc+dx,y*esc+dy]=c
    return im
if __name__=='__main__':
    ims=[]
    for nome,cab in CABELO.items():
        pal=dict(PAL_BASE); pal.update(cab); ims.append(render(menino,pal))
    tot=Image.new('RGB',(sum(i.width for i in ims)+20*(len(ims)-1),ims[0].height),(236,232,240))
    x=0
    for i in ims: tot.paste(i,(x,0)); x+=i.width+20
    tot.save(sys.argv[1] if len(sys.argv)>1 else 'prova.png')
