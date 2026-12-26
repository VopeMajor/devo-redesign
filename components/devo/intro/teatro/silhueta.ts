/*
 * A criança que volta: silhueta própria contra o fogo. Ela se pendura na beira, empurra o corpo com os braços,
 * passa um joelho, agacha, levanta e só então ergue a cabeça. Medidas em centésimos da altura dela; y para cima, 0 = beira.
 */
import type { Pose } from './cenas'
import { alcancar, braco, type Mao } from './membros'

type Ctx = CanvasRenderingContext2D
const RAD = Math.PI / 180
const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const acaso = (n: number) => { const s = Math.sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s) }

/** Mecha ou fita: fita ondulada que afina até a ponta. */
/** A cabeça é grande para o corpo: é uma criança. */
const CAB = 1.17
function mecha(x: Ctx, ax: number, ay: number, dx: number, dy: number, w: number, onda: number, T: number, f: number) {
  const N = 9, c = Math.hypot(dx, dy) || 1, nx = -dy / c, ny = dx / c, e: [number, number][] = [], d: [number, number][] = []
  for (let i = 0; i <= N; i++) { const t = i / N, o = Math.sin(t * 5.2 + f - T * 2.6) * onda * t, l = w * (1 - t) ** 0.7 * (0.8 + 0.5 * Math.sin(t * 3.1)) + 0.12; e.push([ax + dx * t + nx * (o + l), ay + dy * t + ny * (o + l)]); d.push([ax + dx * t + nx * (o - l), ay + dy * t + ny * (o - l)]) }
  x.beginPath(); [...e, ...d.reverse()].forEach(([a, b], i, l) => { if (!i) x.moveTo(a, b); else { const [pa, pb] = l[i - 1]; x.quadraticCurveTo(pa, pb, (pa + a) / 2, (pb + b) / 2) } }); x.closePath(); x.fill()
}
function osso(x: Ctx, a: [number, number], b: [number, number], w1: number, w2: number) {
  const g = Math.atan2(b[1] - a[1], b[0] - a[0]), s = Math.sin(g), c = Math.cos(g)
  x.beginPath(); x.moveTo(a[0] - s * w1, a[1] + c * w1); x.lineTo(b[0] - s * w2, b[1] + c * w2); x.arc(b[0], b[1], w2, g + 1.571, g - 1.571, true); x.lineTo(a[0] + s * w1, a[1] - c * w1); x.arc(a[0], a[1], w1, g - 1.571, g + 1.571, true); x.closePath(); x.fill()
}

/** Da curva do joelho ao tornozelo, com a barriga da perna para trás. */
function canela(x: Ctx, a: [number, number], b: [number, number]) {
  const c = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / c, uy = (b[1] - a[1]) / c, nx = -uy, ny = ux, P = (t: number, l: number): [number, number] => [a[0] + ux * c * t + nx * l, a[1] + uy * c * t + ny * l]
  x.beginPath(); x.moveTo(...P(-0.05, -2.7)); x.bezierCurveTo(...P(0.3, -2.7), ...P(0.6, -2), ...P(1, -1.5)); x.lineTo(...P(1, 1.5)); x.bezierCurveTo(...P(0.75, 1.9), ...P(0.55, 4.1), ...P(0.3, 3.7)); x.bezierCurveTo(...P(0.15, 3.4), ...P(0.1, 2.8), ...P(-0.05, 2.7)); x.closePath(); x.fill()
}

export function silhueta(x: Ctx, p: Pose, cx: number, yb: number, hm: number, T: number) {
  const u = hm / 100, resp = Math.sin(T * 2.1), S: [number, number] = [p.ssx, -p.ssy - resp * 0.45], H: [number, number] = [p.shx, -p.shy]
  const K1: [number, number] = [p.k1x, -p.k1y], F1: [number, number] = [p.f1x, -p.f1y], K2: [number, number] = [p.k2x, -p.k2y], F2: [number, number] = [p.f2x, -p.f2y]
  const vento = 1 + 0.4 * Math.sin(T * 0.9)
  const corpo = (cor: string) => {
    x.fillStyle = cor; x.strokeStyle = cor; x.lineJoin = 'round'
    const ang = Math.atan2(S[0] - H[0], H[1] - S[1]), nk: [number, number] = [S[0] + Math.sin(ang) * 3 + p.sca * 0.05, S[1] - Math.cos(ang) * 4.6]
    // cabelo comprido, atrás de tudo: o ar quente sopra as pontas
    x.save(); x.translate(nk[0], nk[1]); x.rotate(p.sca * RAD); x.scale(CAB, CAB)
    const g = -p.sca * RAD, cai = (a: number, b: number) => [a * Math.cos(g) - b * Math.sin(g), a * Math.sin(g) + b * Math.cos(g)] as const
    for (const [a, b, dx, dy, w, f] of [[-9, -15, -9, 38, 3.4, 0], [-10.5, -11, -14, 32, 3, 1.3], [-7, -10, -4, 41, 3.8, 2.2], [-3.5, -8, 1, 37, 3.2, 3.1], [-9.5, -8, -19, 24, 2, 4], [-1, -5, 5, 25, 1.7, 5.2]] as const) { const [qx, qy] = cai(dx * vento - 2, dy); mecha(x, a, b, qx, qy, w, 2.3, T, f) }
    x.restore()
    // pernas, joelhos e sapatos
    osso(x, [H[0] - 3, H[1]], K1, 4, 2.7); canela(x, K1, F1); osso(x, [H[0] + 3, H[1]], K2, 4, 2.7); canela(x, K2, F2)
    for (const [f, s] of [[F1, -1], [F2, 1]] as const) { x.beginPath(); x.moveTo(f[0] - s * 2.4, f[1] - 2.6); x.quadraticCurveTo(f[0] + s * 1.6, f[1] - 3.4, f[0] + s * 4, f[1] - 1.7); x.quadraticCurveTo(f[0] + s * 7.4, f[1] - 1, f[0] + s * 6.6, f[1] + 0.9); x.lineTo(f[0] - s * 2.8, f[1] + 0.9); x.closePath(); x.fill() }
    // tronco e vestido rasgado
    const cs = Math.cos(ang), sn = Math.sin(ang), W: [number, number] = [S[0] + (H[0] - S[0]) * 0.56, S[1] + (H[1] - S[1]) * 0.56]
    const no = (l: number, v: number): [number, number] => [S[0] + cs * l - sn * v, S[1] + sn * l + cs * v]
    x.beginPath(); x.moveTo(...no(-6.8, 3.4)); x.bezierCurveTo(...no(-6.6, 0.2), ...no(-3.4, -0.6), ...no(-2, -3.6)); x.lineTo(...no(2, -3.6)); x.bezierCurveTo(...no(3.2, -0.6), ...no(5.8, 0.2), ...no(6, 3.4)); x.lineTo(W[0] + cs * 6.4, W[1] + sn * 6.4); x.lineTo(W[0] - cs * 6.4, W[1] - sn * 6.4); x.closePath(); x.fill()
    // (pendurada bem abaixo da beira, a barra fica lá embaixo com o corpo)
    const acima = lim((p.shy + 30) / 10), hy = Math.min(-0.4, H[1] + 25) * acima + (H[1] + 25) * (1 - acima), junto = lim((H[1] + 25 + 0.4) / 25), larg = 20 + junto * 4, hx = H[0] * 0.5 + (F1[0] + F2[0]) * 0.25, bal = Math.sin(T * 1.7) * 1.1
    x.beginPath(); x.moveTo(W[0] - cs * 6.3, W[1] - sn * 6.3 - 1); x.bezierCurveTo(W[0] - 9, W[1] + 5, hx - larg * 0.92, hy - 12, hx - larg + bal * 0.6, hy)
    const n = 15; for (let i = 1; i <= n; i++) { const t = i / n, X = hx - larg + bal * 0.6 + t * larg * 2, fundo = acaso(i) > 0.72 ? 6.5 : 2.6 * acaso(i + 9); x.lineTo(X - larg / n, hy + 1.6 + acaso(i + 4) * 2.6 * (1 - junto)); x.lineTo(X, hy - fundo * (1 - junto * 0.6)) }
    x.bezierCurveTo(hx + larg * 0.92, hy - 12, W[0] + 9, W[1] + 5, W[0] + cs * 6.3, W[1] + sn * 6.3 - 1); x.closePath(); x.fill()
    // meio corpo para fora: o tronco continua por trás do papel
    if (p.shy < 0) { x.beginPath(); x.moveTo(W[0] - 6.3, W[1] - 1); x.lineTo(W[0] + 6.3, W[1] - 1); x.lineTo(H[0] + 15, Math.max(8, H[1])); x.lineTo(H[0] - 15, Math.max(8, H[1])); x.closePath(); x.fill() }
    // tiras soltas da barra
    for (const [t, c, f] of [[0.13, 8, 1], [0.55, 6, 2.4], [0.86, 9.5, 4]] as const) if (junto < 0.5) mecha(x, hx - larg + t * larg * 2, hy - 1.5, -2.4 * vento + (t - 0.5) * 5, c, 0.85, 0.9, T, f)
    // braços: do ombro até o pulso, sempre ligados à mão que segura a beira
    const k = 0.1416
    for (const s of [-1, 1] as const) {
      const ox = S[0] + cs * 4.6 * s, oy = S[1] + sn * 4.6 * s + 3, mx = s < 0 ? p.h1x : p.h2x, my = -(s < 0 ? p.h1y : p.h2y), preso = (s < 0 ? p.mao1 : p.mao2) > 0.5
      const [a1, a2] = alcancar(mx - ox, my - oy, 13.4, 13, s < 0 ? -1 : 1), tipo: Mao = 'punho'
      if (preso) { osso(x, [ox, oy], [ox + Math.sin(a1 * RAD) * 13.4, oy + Math.cos(a1 * RAD) * 13.4], 3, 3.5); osso(x, [ox + Math.sin(a1 * RAD) * 13.4, oy + Math.cos(a1 * RAD) * 13.4], [ox + Math.sin(a1 * RAD) * 13.4 + Math.sin((a1 + a2) * RAD) * 13, oy + Math.cos(a1 * RAD) * 13.4 + Math.cos((a1 + a2) * RAD) * 13], 3.4, 2) } else { x.save(); x.scale(k, k); braco(x, ox / k, oy / k, a1, a2, { c1: 13.4 / k, c2: 11 / k, larg: 40, mao: tipo, lado: s }, 1, cor); x.restore() }
    }
    // pescoço e cabeça de perfil
    osso(x, [S[0], S[1] + 1], [nk[0], nk[1] - 1], 2.9, 2.5)
    x.save(); x.translate(nk[0], nk[1]); x.rotate(p.sca * RAD); x.scale(CAB, CAB)
    x.beginPath(); x.moveTo(2.4, 1); x.quadraticCurveTo(4.6, -0.6, 7.2, -0.9); x.quadraticCurveTo(9.3, -1.2, 9.2, -3); x.quadraticCurveTo(9, -3.9, 9.5, -4.5); x.quadraticCurveTo(9.9, -5.2, 9.1, -5.6); x.quadraticCurveTo(10.1, -6, 9.7, -6.8); x.lineTo(9.6, -7.5); x.quadraticCurveTo(11.5, -7.8, 11.3, -8.7); x.quadraticCurveTo(10.1, -10, 9.8, -11.6); x.quadraticCurveTo(10.8, -13.4, 10.6, -16); x.bezierCurveTo(10.4, -21.5, 4, -24.4, -2, -23.6); x.bezierCurveTo(-9, -22.6, -12.8, -16.6, -12.4, -10); x.bezierCurveTo(-12, -4.6, -8, -0.4, -3, 1.6); x.closePath(); x.fill()
    // franja desfeita
    for (const [a, b, dx, dy, f] of [[8.2, -18.6, 4.4, 5.2, 0], [9.4, -16, 2.6, 4.2, 1.4]] as const) mecha(x, a, b, dx, dy, 1.1, 0.35, T, f)
    const baixa = lim((8 - p.shy) / 20)
    // os laços da irmã: um de cada lado da cabeça
    for (const [lx, ly, g0, e0] of [[-12.6, -17, -1.12, 0.86], [3.4 - baixa * 5, -23.2 + baixa * 0.8, 0.12 - baixa * 0.5, 0.5 - baixa * 0.13]] as const) {
      x.save(); x.translate(lx, ly); x.rotate(g0); x.scale(e0, e0)
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(s * 3, -5.6, s * 9.4, -7.2, s * 9.6, -3.4); x.bezierCurveTo(s * 9.8, 0.6, s * 8.6, 3.4, s * 6.6, 3); x.quadraticCurveTo(s * 3, 2.4, 0, 0); x.fill() }
      x.beginPath(); x.ellipse(0, -0.2, 1.7, 1.9, 0, 0, 7); x.fill(); x.restore()
    }
    { const [qx, qy] = cai(-15 * vento, 7); mecha(x, -13, -16.4, qx, qy, 1.25, 1.9, T * 1.3, 0.5) } { const [qx, qy] = cai(-4, 11); mecha(x, -12.6, -16.4, qx, qy, 1.2, 0.8, T, 2) }
    x.restore()
  }
  x.save(); x.translate(cx, yb); x.scale(u, u)
  const l = Math.max(0.34, 1.5 / u)
  for (const [a, b] of [[-l, -l * 0.4], [l, -l * 0.4], [0, -l]] as const) { x.save(); x.translate(a, b); corpo('#ffab58'); x.restore() }
  corpo('#0d090a')
  // o único detalhe aceso: ela abre o olho
  if (p.solho > 0.02) { const ang = Math.atan2(S[0] - H[0], H[1] - S[1]); x.save(); x.translate(S[0] + Math.sin(ang) * 3 + p.sca * 0.05, S[1] - Math.cos(ang) * 4.6); x.rotate(p.sca * RAD); x.scale(CAB, CAB); x.translate(7.3, -9.6)
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 5.4); g.addColorStop(0, `rgba(255,56,46,${0.55 * p.solho})`); g.addColorStop(1, 'rgba(255,40,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 5.4, 0, 7); x.fill()
    const a = 1.15 * p.solho; x.fillStyle = '#ff4a3c'; x.beginPath(); x.moveTo(-1.7, 0.2); x.quadraticCurveTo(0.2, -a * 1.5, 1.8, -0.3); x.quadraticCurveTo(0.4, a, -1.7, 0.2); x.fill(); x.fillStyle = '#ffd9c0'; x.beginPath(); x.ellipse(0.5, -0.2, 0.34, 0.42 * p.solho, 0, 0, 7); x.fill(); x.restore() }
  x.restore()
}
