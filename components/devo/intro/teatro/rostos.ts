/*
 * Os rostos das crianças do teatro de papel, em traço vivo: cílios, íris, pupila, brilho, pálpebra,
 * sobrancelha e boca se movem (piscar, olhar, sorrir, ter medo). As cabeças recortadas vêm sem rosto.
 * Coordenadas em px da peça da cabeça (scripts/dev/recortar-teatro.py › semrosto).
 */
type Ctx = CanvasRenderingContext2D
export type Feicao = { /** 0 fechado, 1 aberto */ abre: number; riso: number; medo: number; /** dentes cerrados (raiva), 0 a 1 */ cerra?: number; ox: number; oy: number }
type Olho = { x: number; y: number; w: number; h: number; /** +1 = canto de fora à direita */ s: 1 | -1; giro: number; iris: number; cilios: number }
type Rosto = {
  olhos: [Olho, Olho]; peso: number
  sobr: [number, number, number, number, number][] // x, y, meia largura, giro, espessura
  nariz: [number, number]; boca: [number, number, number]; corar: [number, number, number][]
  modo: 'doce' | 'manso' | 'bravo'
}
export const ROSTOS: Record<'par-cabeca-a' | 'par-cabeca-b' | 'irma-cabeca' | 'cacula-cabeca', Rosto> = {
  'par-cabeca-a': { olhos: [{ x: 84, y: 105, w: 13, h: 10.4, s: -1, giro: 3, iris: 7.6, cilios: 1 }, { x: 139.5, y: 105, w: 13, h: 10.4, s: 1, giro: -3, iris: 7.6, cilios: 1 }], peso: 1, sobr: [[80, 87.5, 11, -5, 1.5], [143, 87.5, 11, 5, 1.5]], nariz: [111, 122], boca: [111.7, 134, 7], corar: [[77, 119, 9], [146, 119, 9]], modo: 'doce' },
  'par-cabeca-b': { olhos: [{ x: 47, y: 112.5, w: 12, h: 9.6, s: -1, giro: 2, iris: 7.2, cilios: 0.35 }, { x: 96.5, y: 112.5, w: 12, h: 9.6, s: 1, giro: -2, iris: 7.2, cilios: 0.35 }], peso: 1.05, sobr: [[43, 96.5, 11.5, -5, 2.4], [100, 95.5, 11.5, 5, 2.4]], nariz: [70.6, 129.5], boca: [72, 141, 9.5], corar: [[37, 127, 8], [106, 127, 8]], modo: 'doce' },
  'irma-cabeca': { olhos: [{ x: 119, y: 97.5, w: 12, h: 9.4, s: -1, giro: 2, iris: 7, cilios: 1 }, { x: 155.6, y: 96.8, w: 7.2, h: 9.2, s: 1, giro: -1, iris: 5.9, cilios: 0.8 }], peso: 1, sobr: [[115.5, 83.5, 8.5, -7, 1.7], [157, 83, 5, 8, 1.6]], nariz: [150.4, 111.4], boca: [144, 122.6, 4.6], corar: [[116, 114, 9], [162, 113, 4.5]], modo: 'manso' },
  'cacula-cabeca': { olhos: [{ x: 58, y: 139, w: 12.6, h: 9.2, s: -1, giro: 13, iris: 6.8, cilios: 0.3 }, { x: 114.5, y: 138, w: 15, h: 9.8, s: 1, giro: -11, iris: 7.6, cilios: 0.3 }], peso: 1.2, sobr: [[57.5, 122, 11, 24, 3], [102.5, 119.5, 13.5, -21, 3.2]], nariz: [72.6, 157], boca: [79, 172.4, 5.4], corar: [], modo: 'bravo' },
}
const TINTA = '#3a2b24'
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)

/** Piscadas espaçadas e irregulares; 0 = aberto, 1 = fechado. */
export function pisca(T: number, semente: number) {
  const c = 4.3 + semente * 0.9, n = Math.floor((T + semente * 1.7) / c), u = (T + semente * 1.7) - n * c
  const ini = 1.6 + (((n * 7 + semente * 3) % 5) + 5) % 5 * 0.42
  // fecha depressa (70 ms), segura um nada e abre devagar (130 ms)
  const um = (a: number) => { const k = u - a; return k <= 0 || k >= 0.23 ? 0 : k < 0.07 ? k / 0.07 : k < 0.1 ? 1 : 1 - (k - 0.1) / 0.13 }
  return Math.max(um(ini), n % 3 === 0 ? um(ini + 0.3) : 0)
}

function olho(x: Ctx, o: Olho, f0: Feicao, modo: Rosto['modo'], peso: number, T: number) {
  // no rosto manso o sorriso é da boca; os olhos continuam abertos
  const f = modo === 'manso' ? { ...f0, riso: 0 } : f0
  const { w, h, s } = o
  const medo = f.medo, cerra = f.cerra ?? 0, teto = modo === 'manso' ? 0.74 : modo === 'bravo' ? 0.7 : 0.9
  let ab = lim(mix(f.abre * teto, f.abre, medo) * (1 - f.riso) * (1 - cerra * 0.34), 0, 1)
  if (ab < 0.32) ab = 0 // quase fechado já é fechado: sem fatia de íris
  x.save(); x.translate(o.x, o.y); x.rotate((o.giro * (1 - medo * 0.8) * Math.PI) / 180); x.scale(s, 1) // daqui: fora = +x
  // curva das pálpebras: cantos fixos, o meio sobe e desce
  const fecho = mix(h * 0.52, -h * 0.46, f.riso), topo = mix(fecho, -h, ab), fundo = mix(fecho, h * 0.8, ab)
  const cdy = mix(0, h * 0.34, f.riso) + (1 - f.riso) * h * 0.1, cfy = mix(-h * 0.02, h * 0.34, f.riso) - (1 - f.riso) * h * 0.14 * ab
  const D = -w * 0.96, F = w, C: [number, number][] = [[D, cdy], [D * 0.56, topo * 1.2], [F * 0.52, topo * 1.28], [F, cfy]]
  const na = (t: number): [number, number] => { const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [k.reduce((r, v, i) => r + v * C[i][0], 0), k.reduce((r, v, i) => r + v * C[i][1], 0)] }
  const cima = () => x.bezierCurveTo(C[1][0], C[1][1], C[2][0], C[2][1], F, cfy)
  if (ab > 0) {
    x.save(); x.beginPath(); x.moveTo(D, cdy); cima(); x.bezierCurveTo(F * 0.72, fundo * 1.06, D * 0.42, fundo * 1.24, D, cdy); x.closePath(); x.fillStyle = '#f6ecd8'; x.fill(); x.clip()
    // íris chapada, como na pintura: uma cor, uma faixa de sombra, pupila e um brilho
    const tr = medo * 0.28, r = o.iris * mix(1, 0.78, medo), ry = r * 1.14, ix = f.ox * w * 0.32 * s - w * 0.03 + Math.sin(T * 41) * tr, iy = f.oy * h * 0.3 + Math.cos(T * 37) * tr
    x.fillStyle = '#9a3533'; x.beginPath(); x.ellipse(ix, iy, r, ry, 0, 0, 7); x.fill()
    x.save(); x.clip(); x.fillStyle = '#641d23'; x.beginPath(); x.ellipse(ix, iy - ry * 1.02, r * 1.3, ry * 0.86, 0, 0, 7); x.fill(); x.restore()
    x.strokeStyle = TINTA; x.lineWidth = 0.9; x.beginPath(); x.ellipse(ix, iy, r - 0.2, ry - 0.2, 0, 0, 7); x.stroke()
    x.fillStyle = '#2c1214'; x.beginPath(); x.ellipse(ix, iy + ry * 0.04, r * mix(0.34, 0.26, medo), ry * mix(0.38, 0.27, medo), 0, 0, 7); x.fill()
    x.fillStyle = '#fbf3e2'; x.beginPath(); x.ellipse(ix - s * r * 0.36, iy - ry * 0.34, r * 0.24, ry * 0.23, 0, 0, 7); x.fill()
    x.restore()
    // pálpebra de baixo: um traço fino, só do meio para fora
    x.strokeStyle = TINTA; x.globalAlpha *= 0.7; x.lineCap = 'round'; x.lineWidth = 0.8 * peso; x.beginPath(); x.moveTo(F * 0.94, cfy + 1); x.bezierCurveTo(F * 0.72, fundo * 1.02, F * 0.2, fundo * 1.08, D * 0.24, fundo * 0.94); x.stroke(); x.globalAlpha /= 0.7
    // e quase apagado até o canto de dentro, para o branco não vazar na pele
    x.globalAlpha *= 0.4; x.beginPath(); x.moveTo(D * 0.24, fundo * 0.94); x.quadraticCurveTo(D * 0.72, fundo * 0.86, D, cdy); x.stroke(); x.globalAlpha /= 0.4
  }
  // pálpebra de cima: traço cheio que nasce fino no canto de dentro e engrossa para fora
  const e = mix(1.9, 1.6, medo) * peso
  x.fillStyle = TINTA; x.beginPath(); x.moveTo(D - 0.4, cdy + 0.4); cima(); x.lineTo(F + 1.2 + o.cilios * 1.1, cfy - 1 - o.cilios * (ab ? 1 : -0.6))
  x.bezierCurveTo(F * 0.62, topo * 1.2 - e * 1.6, D * 0.5, topo * 1.2 - e * 1.15, D - 0.4, cdy + 0.4); x.closePath(); x.fill()
  // cílios: nascem na própria curva da pálpebra
  if (o.cilios > 0.5) { x.strokeStyle = TINTA; x.lineCap = 'round'; for (const [t, c, a] of [[0.97, 3.6, -0.35], [0.85, 3.4, -0.72], [0.72, 2.6, -1.05]] as const) { const [bx, by] = na(t), aa = ab ? a : f.riso > 0.5 ? a + 0.5 : a + 1.15, l = c * o.cilios; x.lineWidth = 1.05 * peso; x.beginPath(); x.moveTo(bx, by - e * 0.4); x.quadraticCurveTo(bx + Math.cos(aa) * l * 0.65, by - e * 0.4 + Math.sin(aa) * l * 0.4, bx + Math.cos(aa) * l, by - e * 0.4 + Math.sin(aa) * l); x.stroke() } }
  // dobra da pálpebra
  if (ab > 0.4 && modo !== 'doce') { x.strokeStyle = 'rgba(58,43,36,.42)'; x.lineWidth = 0.7; x.lineCap = 'round'; x.beginPath(); x.moveTo(D * 0.4, topo * 1.1 - e - 1.9); x.quadraticCurveTo(F * 0.3, topo * 1.3 - e - 2.3, F * 0.86, topo * 0.55 - e - 1.4); x.stroke() }
  x.restore()
}

export function rosto(x: Ctx, quem: keyof typeof ROSTOS, f: Feicao, T: number) {
  const r = ROSTOS[quem], medo = f.medo, riso = f.riso, cerra = f.cerra ?? 0, ele = quem === 'par-cabeca-b' || quem === 'cacula-cabeca'
  x.save(); x.lineCap = 'round'; x.lineJoin = 'round'
  // corado chapado, como na pintura
  for (const [a, b, w] of r.corar) { const k = (r.modo === 'doce' ? mix(0.3, 0.5, riso) : 0.26) * (1 - Math.max(medo, cerra * 0.4)); if (k > 0.02) { x.fillStyle = `rgba(226,132,112,${k})`; x.beginPath(); x.ellipse(a, b, w * 0.86, w * 0.4, 0, 0, 7); x.fill() } }
  if (medo > 0.02) { x.strokeStyle = `rgba(58,43,36,${0.4 * medo})`; x.lineWidth = 0.7; x.beginPath(); for (const o of r.olhos) for (let i = -1; i <= 1; i++) { const a = o.x + i * 3.4 + o.s * 2, b = o.y + o.h * 1.34; x.moveTo(a + 1, b); x.lineTo(a - 0.8, b + 3.6) } x.stroke() }
  r.olhos.forEach((o) => olho(x, o, f, r.modo, r.peso, T))
  // sobrancelhas em cunha: no medo sobem por dentro; na raiva descem
  x.fillStyle = ele ? '#4a3128' : '#7a5c48'
  r.sobr.forEach(([a, b, w, giro, e], i) => { const s = i ? 1 : -1; x.save(); x.translate(a - s * cerra * 1.6, b - medo * 3 - riso * 0.8 + cerra * 4.2); x.rotate(((giro + s * medo * 17 - s * cerra * 21) * Math.PI) / 180); x.scale(s, 1); x.beginPath(); x.moveTo(-w, e * 0.55); x.quadraticCurveTo(-w * 0.2, -e * 1.5, w, e * 0.35); x.quadraticCurveTo(-w * 0.1, -e * 0.2, -w * 0.98, e * 1.25); x.closePath(); x.fill(); x.restore() })
  // nariz
  x.strokeStyle = 'rgba(58,43,36,.85)'; x.lineWidth = 0.95; x.beginPath(); x.moveTo(r.nariz[0] - 0.7, r.nariz[1] - 0.7); x.quadraticCurveTo(r.nariz[0] + 0.7, r.nariz[1] + 0.2, r.nariz[0] - 0.3, r.nariz[1] + 0.8); x.stroke()
  // boca
  const [bx, by, bw] = r.boca, tr = Math.sin(T * 23) * 0.3
  x.strokeStyle = TINTA
  if (cerra > 0.3) {
    // ele: dentes cerrados
    const k = lim((cerra - 0.3) / 0.5), w = bw * 0.82, h = mix(0.6, 3, k), p = new Path2D(); p.moveTo(-w, 0.8); p.bezierCurveTo(-w * 0.5, -h * 1.1, w * 0.5, -h * 1.1, w, -0.4); p.bezierCurveTo(w * 1.02, h * 0.9, w * 0.6, h * 1.05, 0, h); p.bezierCurveTo(-w * 0.6, h * 1.2, -w * 1.02, h * 1.2, -w, 0.8); p.closePath()
    x.save(); x.translate(bx, by); x.fillStyle = '#f6ecd8'; x.fill(p); x.lineWidth = 1.3; x.stroke(p); x.lineWidth = 0.7; x.save(); x.clip(p); x.beginPath(); x.moveTo(-w, h * 0.22); x.lineTo(w, h * 0.02); for (const i of [-0.42, 0.36]) { x.moveTo(i * w, -h * 0.5); x.lineTo(i * w, h * 0.7) } x.stroke(); x.restore(); x.restore()
  } else if (medo > 0.25) {
    // ela: boca entreaberta, mais larga que alta; ele: grito preso, torto para um lado
    const k = lim((medo - 0.25) / 0.75), w = bw * (ele ? 0.62 : 0.78), h = mix(0.8, ele ? 5 : 3.2, k), v = ele ? 1.2 : 0, p = new Path2D()
    p.moveTo(-w, 0.9); p.bezierCurveTo(-w * 0.5, -h * 0.72 + tr, w * 0.5, -h * 0.72 - tr, w, 0.6 - v); p.bezierCurveTo(w * 0.9, h * 0.8, w * 0.45, h * 1.02, 0, h * (ele ? 1.05 : 0.92)); p.bezierCurveTo(-w * 0.45, h * 1.02, -w * 0.9, h * 0.8, -w, 0.9); p.closePath()
    x.save(); x.translate(bx, by); x.fillStyle = '#5a1b20'; x.fill(p); if (ele) { x.save(); x.clip(p); x.fillStyle = '#f6ecd8'; x.fillRect(-w, -h, w * 2, h * 0.86); x.restore() } x.lineWidth = 1.25; x.stroke(p); x.restore()
  } else if (r.modo === 'bravo') { x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx - bw, by + 1.5); x.quadraticCurveTo(bx - 0.5, by - 2, bx + bw, by + 0.8); x.stroke() } else if (r.modo === 'manso') {
    x.lineWidth = 1.2; x.beginPath(); x.moveTo(bx - bw * mix(1, 1.25, riso), by - 0.4 - riso * 1.6); x.quadraticCurveTo(bx - 0.5, by + mix(1.4, 4.4, riso), bx + bw * mix(1, 1.2, riso), by - 0.8 - riso * 1.6); x.stroke()
  } else {
    x.lineWidth = 1.45; x.beginPath(); x.moveTo(bx - bw, by - 1.4); x.quadraticCurveTo(bx, by + mix(3.2, 5, riso), bx + bw, by - 1.4); x.stroke()
  }
  x.restore()
}
