"""Gera sistema/orn.js: ornamentos do Sistema em camadas (art nouveau gótico das janelas de manhwa).
Cada peça é SVG inline que pinta com as cores do tema (var(--fio), var(--carmim), var(--ouro)).
Camadas: brilho (só no escuro) > folhas cheias > traços > realces > gemas.
Uso: python orn_gen.py  (escreve ../orn.js)"""
import math
from pathlib import Path

R = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')


def espiral(cx, cy, r0, r1, a0, voltas, n=40):
    """pontos de uma voluta (raio cai de r0 a r1), sentido horário na tela"""
    pts = []
    for i in range(n + 1):
        t = i / n
        a = a0 + t * voltas * 2 * math.pi
        r = r0 * (r1 / r0) ** t
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def liga(pts):
    """polilinha suave (Catmull-Rom → Bézier)"""
    d = f'L{R(pts[0][0])} {R(pts[0][1])}'
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f'C{R(c1[0])} {R(c1[1])} {R(c2[0])} {R(c2[1])} {R(p2[0])} {R(p2[1])}'
    return d


def folha(bx, by, tx, ty, w):
    """folha de acanto: duas curvas da base à ponta, com uma dobra; devolve (contorno, nervura)"""
    dx, dy = tx - bx, ty - by
    L = math.hypot(dx, dy)
    nx, ny = -dy / L, dx / L
    m1 = (bx + dx * .35 + nx * w, by + dy * .35 + ny * w)
    m2 = (bx + dx * .55 - nx * w * .8, by + dy * .55 - ny * w * .8)
    k = (bx + dx * .7 + nx * w * .5, by + dy * .7 + ny * w * .5)
    cont = (f'M{R(bx)} {R(by)}Q{R(m1[0])} {R(m1[1])} {R(k[0])} {R(k[1])}Q{R(tx - nx * w * .1)} {R(ty - ny * w * .1)} {R(tx)} {R(ty)}'
            f'Q{R(m2[0])} {R(m2[1])} {R(bx)} {R(by)}z')
    nerv = f'M{R(bx + dx * .1)} {R(by + dy * .1)}Q{R(bx + dx * .5)} {R(by + dy * .5)} {R(tx - dx * .12)} {R(ty - dy * .12)}'
    return cont, nerv


def gema(cx, cy, s, cor='var(--carmim)'):
    """gema lapidada em losango: corpo, faceta clara, contorno"""
    d = f'M{R(cx)} {R(cy - s)}L{R(cx + s * .8)} {R(cy)}L{R(cx)} {R(cy + s)}L{R(cx - s * .8)} {R(cy)}z'
    fac = f'M{R(cx)} {R(cy - s)}L{R(cx + s * .8)} {R(cy)}L{R(cx)} {R(cy - s * .15)}z'
    return (f'<path d="{d}" fill="{cor}"/><path d="{fac}" fill="#fff" opacity=".55"/>'
            f'<path d="M{R(cx - s * .8)} {R(cy)}L{R(cx)} {R(cy + s)}" stroke="#000" stroke-opacity=".25" stroke-width=".8"/>'
            f'<path d="{d}" fill="none" stroke="var(--orn-linha)" stroke-width="1"/>')


def contas(pts, r):
    return ''.join(f'<circle cx="{R(x)}" cy="{R(y)}" r="{r}"/>' for x, y in pts)


# ---------------- o canto (braço de cima; o outro é o espelho na diagonal) ----------------
def braco():
    traco, cheio, realce, pontos = [], [], [], []
    # trilhos duplos com contas (continuam nas bordas pelo CSS)
    traco.append('<path d="M44 5H160M38 13H160" stroke-width="1.3"/>')
    pontos += [(x, 9) for x in range(58, 160, 9)]
    # a chicotada principal termina numa voluta
    esp = espiral(110, 30, 13, 1.6, 0, 1.55)
    d = 'M20 22C36 40 64 42 86 32C100 25 110 17 123 30' + liga(esp)[0:0]
    d = 'M20 22C36 40 64 42 86 32C98 26 112 16 123 30' + liga(esp)[1:] if False else 'M20 22C36 40 64 42 86 32C98 26 112 18 123 30' + liga(esp).replace('L', 'L', 1)
    traco.append(f'<path d="{d}" stroke-width="2.4"/>')
    realce.append('<path d="M24 25C40 39 64 40 84 31" stroke-width=".8"/>')
    # voluta menor que desce para dentro
    esp2 = espiral(74, 50, 7, 1.2, -math.pi / 2, 1.3, 28)
    traco.append(f'<path d="M58 37C64 42 66 44 74 43{liga(esp2)}" stroke-width="1.6"/>')
    # gavinha fina por cima, com ponta em gota
    traco.append('<path d="M46 31C54 22 66 20 76 22C84 24 90 21 94 16" stroke-width="1"/>')
    cheio.append('<path d="M94 16c2-4 6-5 8-3c-2 1-4 3-8 3z"/>')
    # folhas de acanto na chicotada
    for b, t, w in [((32, 34), (44, 22), 4.2), ((52, 38), (62, 26), 3.6), ((96, 27), (104, 38), 3)]:
        c, n = folha(*b, *t, w)
        cheio.append(f'<path d="{c}"/>'); realce.append(f'<path d="{n}" stroke-width=".7"/>')
    # contas ao longo da chicotada
    pontos += [(30 + i * 9, 41 + (1 if i in (1, 2) else 0) - i * .3) for i in range(4)]
    return traco, cheio, realce, pontos


def canto(tam=160, simples=False):
    t, c, r, p = braco()
    espelho = 'matrix(0 1 1 0 0 0)'
    def camada(itens, extra=''):
        s = ''.join(itens)
        return s + f'<g transform="{espelho}">{s}</g>'
    # o centro do canto: losango duplo, flor-de-lis voltada para dentro e a gema
    centro = ('<path d="M14 2L26 14L14 26L2 14z" fill="var(--orn-fundo)" stroke-width="1.6"/>'
              '<path d="M14 7L21 14L14 21L7 14z" stroke-width=".9"/>')
    flor = ('<g transform="translate(31 31) rotate(-45)">'
            '<path d="M0 -2C-3 4 -3 9 0 13C3 9 3 4 0 -2z" class="ch"/>'
            '<path d="M0 4C-4 2 -9 4 -9 8C-9 11 -6 12 -5 10C-4 8 -6 7 -7 8" />'
            '<path d="M0 4C4 2 9 4 9 8C9 11 6 12 5 10C4 8 6 7 7 8"/>'
            '<path d="M-5 3H5" stroke-width="1.4"/></g>')
    brilho = f'<g class="brilho" fill="none" stroke="var(--fio)" stroke-width="4" opacity=".35">{camada(t)}</g>'
    corpo = (f'<g fill="var(--fio)" fill-opacity=".28" stroke="var(--fio)" stroke-width=".9">{camada(c)}</g>'
             f'<g fill="none" stroke="var(--fio)" stroke-linecap="round">{camada(t)}{centro}{flor}</g>'
             f'<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-linecap="round">{camada(r)}</g>'
             f'<g fill="var(--fio)">{camada([contas(p, 1.15)])}</g>'
             f'{gema(14, 14, 6)}')
    return f'<svg class="orn-canto" viewBox="0 0 160 160" aria-hidden="true">{brilho}{corpo}</svg>'


# ---------------- o brasão (topo, no meio) ----------------
def brasao():
    lado_t, lado_c, lado_r = [], [], []
    esp = espiral(36, 30, 10, 1.4, math.pi, -1.5)
    lado_t.append(f'<path d="M106 44C90 52 66 52 50 44C40 39 30 38 26 30{liga(esp)}" stroke-width="2.2"/>')
    lado_r.append('<path d="M104 47C90 54 68 54 52 47" stroke-width=".8"/>')
    lado_t.append('<path d="M96 38C84 30 70 30 62 36" stroke-width="1"/>')
    for b, t, w in [((88, 49), (78, 40), 3.6), ((66, 50), (58, 60), 3.2)]:
        c, n = folha(*b, *t, w); lado_c.append(f'<path d="{c}"/>'); lado_r.append(f'<path d="{n}" stroke-width=".7"/>')
    lado_t.append('<path d="M0 58H104" stroke-width="1.3"/>')
    def dois(itens):
        s = ''.join(itens); return s + f'<g transform="matrix(-1 0 0 1 240 0)">{s}</g>'
    arco = ('<path d="M104 58V40C104 26 112 16 120 6C128 16 136 26 136 40V58" fill="var(--orn-fundo)" stroke-width="2"/>'
            '<path d="M109 58V41C109 31 114 23 120 15C126 23 131 31 131 41V58" stroke-width=".9"/>'
            '<path d="M120 6V0M116 3H124" stroke-width="1.4"/>'
            '<circle cx="120" cy="40" r="9" stroke-width="1.4"/><circle cx="120" cy="40" r="12.5" stroke-width=".7" stroke-dasharray="1.5 2.2"/>')
    beads = contas([(120 + dx, 56) for dx in (-11, -6, 6, 11)], 1.1)
    return (f'<svg class="orn-brasao" viewBox="0 0 240 62" aria-hidden="true">'
            f'<g class="brilho" fill="none" stroke="var(--fio)" stroke-width="4" opacity=".35">{dois(lado_t)}</g>'
            f'<g fill="var(--fio)" fill-opacity=".28" stroke="var(--fio)" stroke-width=".9">{dois(lado_c)}</g>'
            f'<g fill="none" stroke="var(--fio)" stroke-linecap="round">{dois(lado_t)}{arco}</g>'
            f'<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-linecap="round">{dois(lado_r)}</g>'
            f'<g fill="var(--fio)">{beads}</g>{gema(120, 40, 6.5)}</svg>')


# ---------------- ícones em camadas (48×48): placa metálica, bisel, traço, ornamento e gema ----------------
DEFS = ('<defs><linearGradient id="icMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ic-claro,#fff)" stop-opacity=".95"/>'
        '<stop offset=".45" style="stop-color:currentColor"/><stop offset="1" style="stop-color:currentColor" stop-opacity=".55"/></linearGradient>'
        '<linearGradient id="icGema" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3c0"/><stop offset=".45" style="stop-color:var(--carmim)"/><stop offset="1" style="stop-color:var(--carmim2)"/></linearGradient></defs>')

def gema_ic(cx, cy, s):
    d = f'M{R(cx)} {R(cy - s)}L{R(cx + s * .78)} {R(cy)}L{R(cx)} {R(cy + s)}L{R(cx - s * .78)} {R(cy)}z'
    return (f'<path d="{d}" fill="url(#icGema)" stroke="#2a0710" stroke-opacity=".5" stroke-width=".8"/>'
            f'<path d="M{R(cx)} {R(cy - s)}L{R(cx + s * .78)} {R(cy)}L{R(cx)} {R(cy - s * .2)}z" fill="#fff" opacity=".6"/>'
            f'<circle cx="{R(cx - s * .25)}" cy="{R(cy - s * .35)}" r="{R(s * .14)}" fill="#fff"/>')

def volutas(cx, cy, w, sobe=True):
    """par de volutas espelhadas (enfeite de base ou topo)"""
    k = -1 if sobe else 1
    a = f'M{R(cx - 2)} {R(cy)}C{R(cx - w * .4)} {R(cy + k * 1)} {R(cx - w * .8)} {R(cy - k * 1.5)} {R(cx - w * .78)} {R(cy - k * 4)}C{R(cx - w * .76)} {R(cy - k * 6)} {R(cx - w * .55)} {R(cy - k * 6)} {R(cx - w * .58)} {R(cy - k * 4)}'
    b = f'M{R(cx + 2)} {R(cy)}C{R(cx + w * .4)} {R(cy + k * 1)} {R(cx + w * .8)} {R(cy - k * 1.5)} {R(cx + w * .78)} {R(cy - k * 4)}C{R(cx + w * .76)} {R(cy - k * 6)} {R(cx + w * .55)} {R(cy - k * 6)} {R(cx + w * .58)} {R(cy - k * 4)}'
    return f'<path d="{a}{b}" stroke-width="1.1"/>'

def icone(nome):
    base = f'<svg class="ic2" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'
    if nome == 'alerta':   # selo de cera do Sistema: roseta de 12 pontas, anel de contas, "!" em gema
        pts = []
        for i in range(24):
            a = i / 24 * 2 * math.pi - math.pi / 2; r = 21 if i % 2 == 0 else 17.6
            pts.append((24 + r * math.cos(a), 24 + r * math.sin(a)))
        ros = 'M' + 'L'.join(f'{R(x)} {R(y)}' for x, y in pts) + 'z'
        contas_ = ''.join(f'<circle cx="{R(24 + 13.6 * math.cos(i / 16 * 2 * math.pi))}" cy="{R(24 + 13.6 * math.sin(i / 16 * 2 * math.pi))}" r=".9" fill="currentColor" stroke="none"/>' for i in range(16))
        s = (f'<path d="{ros}" fill="url(#icMetal)" fill-opacity=".28" stroke-width="1.4"/>'
             '<circle cx="24" cy="24" r="15.6" fill="var(--fundo0,#000)" fill-opacity=".55" stroke-width="2"/>' + contas_ +
             '<circle cx="24" cy="24" r="11.4" stroke-width=".8"/>'
             '<path d="M21.6 13.6h4.8l-1.1 11.2h-2.6z" fill="url(#icGema)" stroke="#2a0710" stroke-opacity=".5" stroke-width=".7"/>'
             '<path d="M21.6 13.6h2.4l-.5 11.2h-.8z" fill="#fff" opacity=".55"/>' + gema_ic(24, 30, 3.2))
    elif nome == 'cadeado':   # cadeado de relicário: arco duplo, corpo com bisel, espelho da fechadura em gota, volutas
        s = ('<path d="M15 21v-5.2a9 9 0 0 1 18 0V21" stroke-width="3.2"/><path d="M15 21v-5.2a9 9 0 0 1 18 0V21" stroke="var(--fundo0,#000)" stroke-opacity=".5" stroke-width="1"/>'
             '<path d="M9.5 21h29l-1.6 17.4c-.2 2.2-2 3.6-4.2 3.6H15.3c-2.2 0-4-1.4-4.2-3.6z" fill="url(#icMetal)" fill-opacity=".32" stroke-width="1.8"/>'
             '<path d="M12.6 24.2h22.8l-1.2 13.4c-.1 1-1 1.6-2 1.6H15.8c-1 0-1.9-.6-2-1.6z" stroke-width=".8"/>'
             + volutas(24, 25.6, 20, False) +
             '<path d="M24 28.4a2.8 2.8 0 0 1 1.5 5.2l1.1 4.4h-5.2l1.1-4.4a2.8 2.8 0 0 1 1.5-5.2z" fill="url(#icGema)" stroke="#2a0710" stroke-opacity=".5" stroke-width=".7"/>'
             '<circle cx="23.2" cy="30.2" r=".7" fill="#fff"/>'
             '<circle cx="12.4" cy="21" r="1.2" fill="currentColor" stroke="none"/><circle cx="35.6" cy="21" r="1.2" fill="currentColor" stroke="none"/>')
    elif nome == 'voltar':    # ponta de lança gótica com folha e gema
        s = ('<path d="M30 9L14 24l16 15" stroke-width="3.4"/><path d="M30 9L14 24l16 15" stroke="var(--fundo0,#000)" stroke-opacity=".45" stroke-width="1"/>'
             '<path d="M37 14L27 24l10 10" stroke-width="1.4"/>'
             '<path d="M27 24c5-2.6 9-1 10 2.4c.8 2.8-2 4.4-3.8 2.8c-1.2-1-.4-2.8 1-2.4" stroke-width="1"/>'
             '<path d="M20 24q3-4 7-3q-3 4-7 3z" fill="currentColor" fill-opacity=".45" stroke-width=".7"/>' + gema_ic(10, 24, 3.6))
    elif nome == 'mensagens':  # dois pergaminhos-balão sobrepostos com selo
        s = ('<path d="M7 8h24a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H19l-7.5 6.5V27H7a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z" fill="url(#icMetal)" fill-opacity=".3" stroke-width="2"/>'
             '<path d="M8.4 11h21.2v12.4H8.4z" stroke-width=".7"/>'
             '<path d="M11 15h16M11 19h10" stroke-width="1.3"/>'
             '<path d="M37.5 18.6H41a3 3 0 0 1 3 3v11.6a3 3 0 0 1-3 3h-1.6v5.6l-6.4-5.6H24a3 3 0 0 1-3-3v-1" stroke-width="1.8"/>'
             '<path d="M30 6.4c2-2.4 5.6-2.2 6.6.4" stroke-width=".9"/>' + gema_ic(34.6, 27.6, 4.4))
    elif nome == 'numero':    # placa do número das escolhas (o número entra por cima, em HTML)
        s = ('<path d="M24 3l19 21-19 21L5 24z" fill="url(#icMetal)" fill-opacity=".22" stroke-width="1.8"/>'
             '<path d="M24 8.6l14 15.4-14 15.4L10 24z" stroke-width=".8"/>'
             '<circle cx="24" cy="4.6" r="1.3" fill="currentColor" stroke="none"/><circle cx="24" cy="43.4" r="1.3" fill="currentColor" stroke="none"/>')
    return base + s + '</svg>'


js = ('/* Gerado por ferramentas/orn_gen.py — não editar à mão. Ornamentos e ícones do Sistema em camadas. */\n'
      'window.SIS_ORN = ' + repr({'canto': canto(), 'brasao': brasao(), **{k: icone(k) for k in ('alerta', 'cadeado', 'voltar', 'mensagens', 'numero')}, 'defs': '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' + DEFS + '</svg>'}).replace("'", '"').replace('\\"', "'") + ';\n')
# repr com aspas: troca segura (o SVG usa só aspas duplas)
import json
js = ('/* Gerado por ferramentas/orn_gen.py — não editar à mão. Ornamentos e ícones do Sistema em camadas. */\n'
      'window.SIS_ORN = ' + json.dumps({'canto': canto(), 'brasao': brasao(), **{k: icone(k) for k in ('alerta', 'cadeado', 'voltar', 'mensagens', 'numero')}, 'defs': '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' + DEFS + '</svg>'}, ensure_ascii=False) + ';\n')
(Path(__file__).resolve().parent.parent / 'orn.js').write_text(js, encoding='utf-8')
print('ok', len(js))
