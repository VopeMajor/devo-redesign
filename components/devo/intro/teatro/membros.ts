/*
 * Braços e mãos dos bonecos, desenhados em traço (manga bufante, punho e dedos), no mesmo papel e na mesma
 * tinta da arte. Têm cotovelo, então alcançam, agarram e soltam. Ângulos em graus: 0 = para baixo, + = para a direita.
 */
type Ctx = CanvasRenderingContext2D
export type Mao = 'solta' | 'aberta' | 'alcanca' | 'punho' | 'cintura'
export type Braco = { c1: number; c2: number; larg: number; marinho?: boolean; mao: Mao; lado: 1 | -1; pele?: string }
const RAD = Math.PI / 180
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const TINTA: Cor = [48, 36, 32], PANO: Cor = [245, 233, 205], PELE: Cor = [246, 233, 208], MAR: Cor = [96, 122, 133], NOITE: Cor = [12, 11, 15]
type Cor = [number, number, number]
const tom = (c: Cor, z: number, a = 1) => `rgba(${c.map((v, i) => Math.round(mix(v, NOITE[i], z))).join(',')},${a})`

/** Dois ossos até um ponto: devolve os ângulos do braço e do cotovelo (sem esticar além do comprimento). */
export function alcancar(dx: number, dy: number, l1: number, l2: number, dobra: 1 | -1) {
  const d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 0.5, Math.hypot(dx, dy)))
  const a = Math.atan2(dx, dy), k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), e = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))))
  return [(a - dobra * k) / RAD, (dobra * (Math.PI - e)) / RAD] as [number, number]
}

/** Dedos: posição na palma, abertura, comprimento e largura. */
const DEDOS: Record<Mao, { d: [number, number, number, number][]; polegar: [number, number, number, number] }> = {
  solta: { d: [[-6.2, -5, 15, 5], [-2, -2, 18, 5.4], [2.4, 2, 17, 5.2], [6.3, 6, 13, 4.6]], polegar: [-7.5, -26, 14, 5] },
  aberta: { d: [[-6.6, -21, 16, 5], [-2.4, -7, 19.5, 5.2], [2.4, 6, 18.5, 5.1], [6.6, 20, 15, 4.6]], polegar: [-7.5, -58, 15, 5.2] },
  alcanca: { d: [[-6.4, -10, 17.5, 5], [-2.2, -3, 21, 5.2], [2.4, 4, 19.5, 5.1], [6.4, 13, 15, 4.6]], polegar: [-7.5, -44, 15, 5.2] },
  punho: { d: [[-5.8, 8, 9, 6], [-1.6, 4, 10.5, 6.2], [2.8, -2, 10, 6], [6.6, -8, 8, 5.4]], polegar: [-7, 26, 12, 5.4] },
  cintura: { d: [[-6, 4, 15, 5], [-1.8, 6, 17, 5.4], [2.6, 8, 15.5, 5.2], [6.4, 11, 12, 4.6]], polegar: [-7.5, -34, 13, 5] },
}
function mao(x: Ctx, tipo: Mao, lado: number, z: number, luz: string | null) {
  const { d, polegar } = DEDOS[tipo]
  x.save(); x.scale(lado, 1)
  const dedo = (bx: number, by: number, g: number, c: number, w: number) => { x.save(); x.translate(bx, by); x.rotate(-g * RAD); x.beginPath(); x.moveTo(-w * 0.52, -4); x.bezierCurveTo(-w * 0.6, c * 0.4, -w * 0.5, c * 0.8, -w * 0.3, c - 1.6); x.quadraticCurveTo(0, c + 1.6, w * 0.32, c - 1.6); x.bezierCurveTo(w * 0.52, c * 0.8, w * 0.62, c * 0.4, w * 0.52, -4); x.closePath(); x.restore() }
  const partes = (f: () => void) => { x.beginPath(); x.moveTo(-6, -3); x.bezierCurveTo(-8.6, 3, -10, 9, -9, 16); x.quadraticCurveTo(0, 21, 9, 16); x.bezierCurveTo(9.8, 8, 8, 3, 6, -3); x.closePath(); f(); d.forEach(([a, g, c, w]) => { dedo(a, 15, g, c, w); f() }); dedo(polegar[0], 6, polegar[1], polegar[2], polegar[3]); f() }
  x.lineJoin = 'round'; x.strokeStyle = luz ?? tom(TINTA, z); x.lineWidth = 3.2; partes(() => x.stroke()); x.fillStyle = luz ?? tom(PELE, z); partes(() => x.fill())
  if (!luz) {
    // vãos entre os dedos e a dobra da palma
    x.strokeStyle = tom(TINTA, z, 0.8); x.lineWidth = 1.1; x.lineCap = 'round'; x.beginPath()
    for (let i = 0; i < 3; i++) { const g = ((d[i][1] + d[i + 1][1]) / 2) * RAD, bx = (d[i][0] + d[i + 1][0]) / 2, c = tipo === 'punho' ? 7 : Math.abs(d[i][1] - d[i + 1][1]) > 9 ? 2.5 : 9; x.moveTo(bx, 14.5); x.lineTo(bx + Math.sin(g) * c, 14.5 + Math.cos(g) * c) }
    x.moveTo(-6.4, 9); x.quadraticCurveTo(-4.4, 11, -4.8, 14); x.stroke()
  }
  x.restore()
}

export function braco(x: Ctx, ox: number, oy: number, a1: number, a2: number, b: Braco, z: number, luz: string | null = null) {
  const A = a1 * RAD, B = (a1 + a2) * RAD, S: [number, number] = [ox, oy], E: [number, number] = [ox + Math.sin(A) * b.c1, oy + Math.cos(A) * b.c1], P: [number, number] = [E[0] + Math.sin(B) * b.c2, E[1] + Math.cos(B) * b.c2]
  const Q: [number, number] = [E[0] * 1.45 - (S[0] + P[0]) * 0.225, E[1] * 1.45 - (S[1] + P[1]) * 0.225]
  const N = 14, e: [number, number][] = [], d: [number, number][] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t, px = u * u * S[0] + 2 * u * t * Q[0] + t * t * P[0], py = u * u * S[1] + 2 * u * t * Q[1] + t * t * P[1], vx = 2 * u * (Q[0] - S[0]) + 2 * t * (P[0] - Q[0]), vy = 2 * u * (Q[1] - S[1]) + 2 * t * (P[1] - Q[1]), n = Math.hypot(vx, vy) || 1
    // a manga nasce justa no ombro, engorda no antebraço e franze no punho
    const w = (b.larg / 2) * (t < 0.62 ? mix(0.82, 1.12, Math.sin((t / 0.62) * 1.57)) : mix(1.12, 0.52, Math.sin(((t - 0.62) / 0.38) * 1.57) ** 2.2))
    e.push([px - (vy / n) * w, py + (vx / n) * w]); d.push([px + (vy / n) * w, py - (vx / n) * w])
  }
  const curva = (l: [number, number][], ini: boolean) => { l.forEach(([a, c], i) => { if (!i) { if (ini) x.moveTo(a, c); else x.lineTo(a, c); return } const [pa, pc] = l[i - 1]; x.quadraticCurveTo(pa, pc, (pa + a) / 2, (pc + c) / 2); if (i === l.length - 1) x.lineTo(a, c) }) }
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round'
  const fim = Math.atan2(P[0] - Q[0], P[1] - Q[1]), pw = b.larg * 0.29
  // mão e punho por baixo da manga
  x.save(); x.translate(P[0], P[1]); x.rotate(-fim); x.save(); x.translate(0, 13); mao(x, b.mao, b.lado, z, luz); x.restore()
  x.beginPath(); x.moveTo(-pw, -5); x.lineTo(-pw * 0.94, 13); x.quadraticCurveTo(0, 16, pw * 0.94, 13); x.lineTo(pw, -5); x.closePath(); x.fillStyle = luz ?? tom(b.marinho ? MAR : PANO, z); x.fill(); x.strokeStyle = luz ?? tom(TINTA, z); x.lineWidth = 1.9; x.stroke()
  if (b.marinho && !luz) { x.strokeStyle = tom(PANO, z); x.lineWidth = 1.3; x.beginPath(); for (const y of [5, 9]) { x.moveTo(-pw * 0.9, y); x.quadraticCurveTo(0, y + 2.6, pw * 0.9, y) } x.stroke() }
  x.restore()
  x.beginPath(); curva(e, true); curva([...d].reverse(), false); x.closePath(); x.fillStyle = luz ?? tom(PANO, z); x.fill()
  x.strokeStyle = luz ?? tom(TINTA, z); x.lineWidth = 2; x.beginPath(); curva(e, true); x.moveTo(e[N][0], e[N][1]); x.quadraticCurveTo(P[0] + Math.sin(fim) * 4, P[1] + Math.cos(fim) * 4, d[N][0], d[N][1]); curva(d, true); x.stroke()
  x.beginPath(); { const ini = Math.atan2(Q[1] - S[1], Q[0] - S[0]); x.arc(S[0], S[1], b.larg * 0.41, ini + 1.5708, ini + 4.7124) }; x.fill(); x.stroke()
  if (!luz) {
    // dobras: duas no cotovelo (do lado de dentro) e o franzido do punho
    x.lineWidth = 1.1; x.strokeStyle = tom(TINTA, z, 0.72); x.beginPath()
    const den = a2 > 0 ? d : e, cen = (i: number): [number, number] => [(e[i][0] + d[i][0]) / 2, (e[i][1] + d[i][1]) / 2]
    if (Math.abs(a2) > 14) for (const [i, k] of [[6, 0.72], [7, 0.5], [8, 0.66]] as const) { const c = cen(i + (i - 7)); x.moveTo(den[i][0], den[i][1]); x.quadraticCurveTo(mix(den[i][0], c[0], k * 0.6), mix(den[i][1], c[1], k * 0.6) + 1, mix(den[i][0], c[0], k), mix(den[i][1], c[1], k)) }
    for (const u of [0.26, 0.5, 0.74]) { const q = (i: number): [number, number] => [mix(e[i][0], d[i][0], u), mix(e[i][1], d[i][1], u)], o = q(N), m = q(N - 2), f = q(N - 3); x.moveTo(o[0], o[1]); x.quadraticCurveTo(m[0], m[1], f[0], f[1]) }
    const c0 = [mix(e[2][0], d[2][0], 0.3), mix(e[2][1], d[2][1], 0.3)], c1 = [mix(e[4][0], d[4][0], 0.24), mix(e[4][1], d[4][1], 0.24)]; x.moveTo(c0[0], c0[1]); x.lineTo(c1[0], c1[1])
    x.stroke()
  }
  x.restore()
}

/** Cabelo solto: cinco mechas onduladas que nascem juntas, afinam até a ponta e atrasam umas das outras no vento. */
const FIOS = [[-0.5, 0.86, 0.3, 1.1], [0.46, 0.8, 0.27, 2.6], [-0.2, 1, 0.34, 0.2], [0.2, 0.93, 0.32, 3.7], [0, 0.74, 0.26, 5.1]] as const
export function mechas(x: Ctx, ox: number, oy: number, ang: number, comp: number, larg: number, T: number, fl: number, z: number, luz: string | null = null) {
  x.save(); x.translate(ox, oy); x.lineJoin = x.lineCap = 'round'
  // parado, o cabelo tem a cor e o traço fino das mechas pintadas ao lado
  const quieto = fl < 0.3, cor: Cor = quieto ? [186, 163, 133] : [181, 153, 121]
  for (const [r, c0, w0, f] of FIOS) {
    const L = comp * c0, w = larg * w0, g = (ang * (0.93 + f * 0.022) + Math.sin(T * 7.4 + f) * 5 * fl) * RAD, N = 12, e: [number, number][] = [], d: [number, number][] = [], m: [number, number][] = []
    for (let i = 0; i <= N; i++) {
      // a raiz sai reta da cabeça; o vento dobra a mecha aos poucos
      const t = i / N, a = g * Math.min(1, 0.55 + t * 0.75), on = Math.sin(t * 8.4 + f - T * (1.1 + fl * 6.5)) * (3 + 3.5 * fl) * t ** 0.7 + Math.sin(t * 3.1) * r * 14 + (quieto ? 13 * t ** 3 : 0), l = (w / 2) * (t < 0.3 ? 0.8 + t * 0.9 : 1.07 * Math.max(0, 1 - ((t - 0.3) / 0.7) ** 1.8)) + 0.4, cs = Math.cos(a), sn = Math.sin(a)
      const bx = r * larg * (1 - t * 0.3), P = (h: number): [number, number] => [bx * Math.cos(g * 0.4) - sn * L * t + cs * (on + h), bx * Math.sin(g * 0.4) + cs * L * t + sn * (on + h)]
      e.push(P(l)); d.push(P(-l)); if (t > 0.08 && t < 0.86) m.push(P(l * 0.15))
    }
    const traca = (l: [number, number][], ini = true) => l.forEach(([a, b], i) => { if (!i) { if (ini) x.moveTo(a, b); else x.lineTo(a, b) } else { const [pa, pb] = l[i - 1]; x.quadraticCurveTo(pa, pb, (pa + a) / 2, (pb + b) / 2); if (i === l.length - 1) x.lineTo(a, b) } })
    x.beginPath(); traca(e); traca([...d].reverse(), false); x.closePath(); x.fillStyle = luz ?? tom(cor, z); x.fill()
    if (luz) { x.strokeStyle = luz; x.lineWidth = 2; x.stroke(); continue }
    x.strokeStyle = tom(quieto ? [92, 70, 54] : TINTA, z); x.lineWidth = quieto ? 1.05 : 1.5; x.beginPath(); traca(e); traca([...d].reverse(), false); x.stroke()
    if (quieto) continue
    x.strokeStyle = tom(TINTA, z, 0.6); x.lineWidth = 1; x.beginPath(); traca(m); x.stroke()
  }
  x.restore()
}
