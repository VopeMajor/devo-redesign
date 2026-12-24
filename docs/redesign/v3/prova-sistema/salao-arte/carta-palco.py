# A carta do palco: a frente aprovada, da rosa dos ventos até a fita, fechada pela barra de baixo da própria moldura. E o facho em gravura.
from PIL import Image, ImageFilter; import numpy as np, glob, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sistema'))
for p in glob.glob('img-carta/face-*.webp'):
    f = Image.open(p).convert('RGBA'); W, H = f.size; k = W / 850; a = int(1318 * k); b = int(128 * k)
    o = Image.new('RGBA', (W, a + b)); o.paste(f.crop((0, 0, W, a)), (0, 0)); o.paste(f.crop((0, H - b, W, H)), (0, a))
    o.save('img-salao/carta-' + os.path.basename(p)[5:], quality=88); S = o.size
print(S)
g = Image.open('../salao-arte/gera-luz/folha.png').convert('RGB'); print(g.size)
A = np.asarray(g).astype(float); L = A.max(2); A = np.clip(A - 6, 0, 255); h, w = L.shape
x = np.abs(np.linspace(-1, 1, w)); y = np.linspace(0, 1, h); m = np.clip((1 - x) / .12, 0, 1)[None, :] * np.clip((1 - y) / .05, 0, 1)[:, None]
Image.fromarray((A * m[..., None]).astype('uint8')).resize((720, int(720 * h / w)), Image.LANCZOS).save('img-salao/facho.webp', quality=80)
