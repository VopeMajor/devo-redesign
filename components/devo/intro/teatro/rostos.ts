/*
 * Os rostos das crianças do teatro de papel, em traço vivo: cílios, íris, pupila, brilho, pálpebra,
 * sobrancelha e boca se movem (piscar, olhar, sorrir, ter medo). As cabeças recortadas vêm sem rosto.
 * Coordenadas em px da peça da cabeça (scripts/dev/recortar-teatro.py › semrosto).
 */
type Ctx = CanvasRenderingContext2D
export type Feicao = { /** 0 fechado, 1 aberto */ abre: number; riso: number; medo: number; ox: number; oy: number }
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
  'irma-cabeca': { olhos: [{ x: 119, y: 97.5, w: 12, h: 9.4, s: -1, giro: 2, iris: 7, cilios: 1 }, { x: 158.6, y: 96.8, w: 7.6, h: 9.2, s: 1, giro: -1, iris: 5.9, cilios: 0.8 }], peso: 1, sobr: [], nariz: [150.4, 111.4], boca: [144, 122.6, 4.6], corar: [[116, 114, 9], [162, 113, 4.5]], modo: 'manso' },
  'cacula-cabeca': { olhos: [{ x: 58, y: 139, w: 12.6, h: 9.2, s: -1, giro: 13, iris: 6.8, cilios: 0.3 }, { x: 114.5, y: 138, w: 15, h: 9.8, s: 1, giro: -11, iris: 7.6, cilios: 0.3 }], peso: 1.2, sobr: [[57.5, 122, 11, 24, 3], [102.5, 119.5, 13.5, -21, 3.2]], nariz: [72.6, 157], boca: [79, 172.4, 5.4], corar: [], modo: 'bravo' },
}
const TINTA = '#2f211d'
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)

/** Piscadas espaçadas e irregulares; 0 = aberto, 1 = fechado. */
export function pisca(T: number, semente: number) {
  const c = 4.3 + semente * 0.9, n = Math.floor((T + semente * 1.7) / c), u = (T + semente * 1.7) - n * c
  const ini = 1.6 + (((n * 7 + semente * 3) % 5) + 5) % 5 * 0.42
  const um = (a: number) => { const k = (u - a) / 0.2; return k > 0 && k < 1 ? Math.min(1, Math.sin(Math.PI * k) * 1.35) : 0 }
  return Math.max(um(ini), n % 3 === 0 ? um(ini + 0.27) : 0)
}

function olho(x: Ctx, o: Olho, f: Feicao, modo: Rosto['modo'], peso: number, T: number) {
  const { w, h, s } = o
  const medo = f.medo, teto = modo === 'manso' ? 0.72 : modo === 'bravo' ? 0.7 : 0.94
  const ab = lim(mix(f.abre * teto, f.abre * 1.16, medo) * (1 - f.riso), 0, 1.2)
  x.save(); x.translate(o.x, o.y); x.rotate((o.giro * (1 - medo * 0.8) * Math.PI) / 180); x.scale(s, 1) // daqui: fora = +x
  // curva das pálpebras: cantos fixos, o meio sobe e desce
  const fecho = mix(h * 0.52, -h * 0.46, f.riso), topo = mix(fecho, -h, lim(ab, 0, 1.2)), fundo = mix(fecho, h * 0.82, Math.min(1, ab))
  const cdy = mix(0, h * 0.34, f.riso) + (1 - f.riso) * h * 0.1, cfy = mix(-h * 0.02, h * 0.34, f.riso) - (1 - f.riso) * h * 0.14 * Math.min(1, ab + 0.3)
  const D = -w * 0.96, F = w
  const cima = (dy = 0, dx = 0) => { x.bezierCurveTo(D * 0.56, topo * 1.2 + dy, F * 0.52 + dx, topo * 1.28 + dy, F + dx, cfy + dy * 0.2) }
  const baixo = () => { x.bezierCurveTo(F * 0.72, fundo * 1.06, D * 0.42, fundo * 1.24, D, cdy) }
  if (ab > 0.07) {
    x.save(); x.beginPath(); x.moveTo(D, cdy); cima(); baixo(); x.closePath()
    x.fillStyle = '#fffaf0'; x.fill(); x.clip()
    // íris grande, cortada pela pálpebra; no medo encolhe e treme
    const tr = medo * 0.34, r = o.iris * mix(1, 0.7, medo), ix = (f.ox * w * 0.3) * s - w * 0.04 + Math.sin(T * 41) * tr, iy = f.oy * h * 0.3 + mix(h * 0.02, -h * 0.05, medo) + Math.cos(T * 37) * tr, ry = r * 1.16
    const g = x.createLinearGradient(0, iy - ry, 0, iy + ry); g.addColorStop(0, '#3c0d14'); g.addColorStop(0.42, '#8d2229'); g.addColorStop(0.78, '#c84a40'); g.addColorStop(1, '#eb8a68')
    x.fillStyle = g; x.beginPath(); x.ellipse(ix, iy, r, ry, 0, 0, 7); x.fill()
    // raios finos da íris, a bico de pena
    x.strokeStyle = 'rgba(60,10,16,.42)'; x.lineWidth = 0.4; x.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832 + 0.2, k = i % 2 ? 0.6 : 0.72; x.moveTo(ix + Math.cos(a) * r * 0.95, iy + Math.sin(a) * ry * 0.95); x.lineTo(ix + Math.cos(a) * r * k, iy + Math.sin(a) * ry * k) } x.stroke()
    x.strokeStyle = '#2c0a10'; x.lineWidth = 0.95; x.beginPath(); x.ellipse(ix, iy, r - 0.3, ry - 0.3, 0, 0, 7); x.stroke()
    x.fillStyle = '#1d060a'; x.beginPath(); x.ellipse(ix, iy + ry * 0.03, r * mix(0.42, 0.27, medo), ry * mix(0.46, 0.28, medo), 0, 0, 7); x.fill()
    // meia-lua de luz embaixo e dois brilhos (sempre do mesmo lado da cena)
    x.fillStyle = 'rgba(255,205,160,.62)'; x.beginPath(); x.ellipse(ix, iy + ry * 0.6, r * 0.52, ry * 0.2, 0, 0, 7); x.fill()
    x.fillStyle = '#fffdf6'; x.beginPath(); x.ellipse(ix - s * r * 0.36, iy - ry * 0.36, r * 0.29, ry * 0.27, -0.4 * s, 0, 7); x.fill(); x.beginPath(); x.ellipse(ix + s * r * 0.42, iy + ry * 0.36, r * 0.13, r * 0.14, 0, 0, 7); x.fill()
    // sombra da pálpebra sobre o globo
    x.fillStyle = 'rgba(92,52,60,.3)'; x.beginPath(); x.moveTo(D * 1.1, cdy - h); x.lineTo(D, cdy); cima(h * 0.3); x.lineTo(F * 1.1, -h * 1.6); x.closePath(); x.fill()
    x.restore()
    // linha d'água e pálpebra de baixo, mais forte no canto de fora
    x.strokeStyle = 'rgba(47,33,29,.85)'; x.lineCap = 'round'; x.lineWidth = 0.85 * peso; x.beginPath(); x.moveTo(F * 0.98, cfy + 0.4); x.bezierCurveTo(F * 0.74, fundo * 1.04, F * 0.2, fundo * 1.12, D * 0.1, fundo * 0.93); x.stroke()
    x.globalAlpha *= 0.45; x.beginPath(); x.moveTo(D * 0.1, fundo * 0.93); x.quadraticCurveTo(D * 0.6, fundo * 0.86, D * 0.94, cdy + 0.6); x.stroke(); x.globalAlpha /= 0.45
    if (medo > 0.02) { x.fillStyle = `rgba(255,255,255,${0.85 * medo})`; x.beginPath(); x.ellipse(F * 0.36, fundo * 0.84, 1.9, 1.05, -0.2, 0, 7); x.fill() }
  }
  // cílios de cima: traço cheio que nasce fino no canto de dentro e engrossa para fora
  const e = mix(2.1, 1.75, medo) * peso
  x.fillStyle = TINTA; x.beginPath(); x.moveTo(D - 0.4, cdy + 0.5); cima(); x.lineTo(F + 1.6 + o.cilios * 1.5, cfy - 1.4 - o.cilios * 1.2)
x.bezierCurveTo(F * 0.62, topo * 1.2 - e * 1.7, D * 0.5, topo * 1.2 - e * 1.25, D - 0.4, cdy + 0.5); x.closePath(); x.fill()
  // fios soltos no canto de fora
  if (o.cilios > 0.1) for (const [k, c, a] of [[0.98, 4.3, -0.35], [0.8, 4, -0.8], [0.6, 3, -1.15]] as const) { const bx = F * k, by = mix(cfy, topo * 1.02, (1 - k) * 1.9) - e * 0.7, l = c * o.cilios * (o.cilios < 0.5 ? 1.3 : 1), aa = f.riso > 0.5 ? a + 0.25 : a + (1 - Math.min(1, ab + 0.2)) * 0.9; x.beginPath(); x.moveTo(bx - 1.1, by + 0.5); x.quadraticCurveTo(bx + Math.cos(aa) * l * 0.6, by + Math.sin(aa) * l * 0.35, bx + Math.cos(aa) * l, by + Math.sin(aa) * l); x.quadraticCurveTo(bx + Math.cos(aa) * l * 0.4, by + Math.sin(aa) * l * 0.75, bx - 0.4, by - 0.9); x.closePath(); x.fill() }
  // dobra da pálpebra
  if (ab > 0.3) { x.strokeStyle = `rgba(92,60,48,${0.6 * Math.min(1, ab)})`; x.lineWidth = 0.75; x.lineCap = 'round'; x.beginPath(); x.moveTo(D * 0.5, topo * 1.1 - e - 1.9); x.quadraticCurveTo(F * 0.3, topo * 1.34 - e - 2.5, F * 0.92, topo * 0.5 - e - 1.4); x.stroke() }
  x.restore()
}

export function rosto(x: Ctx, quem: keyof typeof ROSTOS, f: Feicao, T: number) {
  const r = ROSTOS[quem], medo = f.medo, riso = f.riso, doce = r.modo === 'doce'
  x.save(); x.lineCap = 'round'; x.lineJoin = 'round'
  for (const [a, b, w] of r.corar) { const g = x.createRadialGradient(a, b, 0, a, b, w); const k = (doce ? mix(0.34, 0.62, riso) : 0.32) * (1 - medo * 0.85); g.addColorStop(0, `rgba(222,120,100,${k})`); g.addColorStop(1, 'rgba(222,120,100,0)'); x.save(); x.translate(a, b); x.scale(1, 0.62); x.translate(-a, -b); x.fillStyle = g; x.beginPath(); x.arc(a, b, w, 0, 7); x.fill(); x.restore() }
  // medo: o rosto perde a cor, com hachuras finas debaixo dos olhos
  if (medo > 0.02) { x.strokeStyle = `rgba(86,66,84,${0.42 * medo})`; x.lineWidth = 0.6; x.beginPath(); for (const o of r.olhos) for (let i = -2; i <= 2; i++) { const a = o.x + i * 3 + o.s, b = o.y + o.h * 1.28 + Math.abs(i) * -0.5; x.moveTo(a + 1, b); x.lineTo(a - 0.9, b + 4.2 - Math.abs(i) * 0.7) } x.stroke() }
  r.olhos.forEach((o) => olho(x, o, f, r.modo, r.peso, T))
  // sobrancelhas em cunha; no medo sobem por dentro
  x.fillStyle = quem.endsWith('b') || r.modo === 'bravo' ? '#4a3128' : '#7a5c48'
  r.sobr.forEach(([a, b, w, giro, e], i) => { const s = i ? 1 : -1; x.save(); x.translate(a, b - medo * 2.4 - riso * 0.8); x.rotate(((giro + s * medo * 15) * Math.PI) / 180); x.scale(s, 1); x.beginPath(); x.moveTo(-w, e * 0.55); x.quadraticCurveTo(-w * 0.2, -e * 1.5, w, e * 0.35); x.quadraticCurveTo(-w * 0.1, -e * 0.2, -w * 0.98, e * 1.25); x.closePath(); x.fill(); x.restore() })
  // nariz
  x.strokeStyle = 'rgba(74,48,40,.85)'; x.lineWidth = 0.95; x.beginPath(); x.moveTo(r.nariz[0] - 0.7, r.nariz[1] - 0.7); x.quadraticCurveTo(r.nariz[0] + 0.7, r.nariz[1] + 0.2, r.nariz[0] - 0.3, r.nariz[1] + 0.8); x.stroke()
  // boca
  const [bx, by, bw] = r.boca
  x.strokeStyle = TINTA
  if (medo > 0.25) {
    const k = lim((medo - 0.25) / 0.75), tr = Math.sin(T * 23) * 0.3, w = bw * mix(0.45, 0.52, k), h = mix(1.4, 6.2, k)
    x.save(); x.translate(bx, by + 0.6); const p = new Path2D(); p.moveTo(-w * 0.8, -h * 0.34 + tr); p.bezierCurveTo(-w * 0.45, -h * 0.72, w * 0.45, -h * 0.72, w * 0.8, -h * 0.34 - tr); p.bezierCurveTo(w * 1.16, h * 0.1, w * 1.02, h * 0.86, w * 0.42, h * 0.92 + tr); p.bezierCurveTo(w * 0.16, h * 0.99, -w * 0.16, h * 0.99, -w * 0.42, h * 0.92 - tr); p.bezierCurveTo(-w * 1.02, h * 0.86, -w * 1.16, h * 0.1, -w * 0.8, -h * 0.34 + tr); p.closePath()
    x.fillStyle = '#4d1218'; x.fill(p); x.save(); x.clip(p); x.fillStyle = '#b9504c'; x.beginPath(); x.ellipse(0, h * 0.95, w * 0.62, h * 0.5, 0, 0, 7); x.fill(); x.fillStyle = '#f7ecd8'; x.fillRect(-w, -h, w * 2, h * 0.6); x.restore()
    x.lineWidth = 1.25; x.stroke(p); x.strokeStyle = 'rgba(74,48,40,.5)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(-w * 0.35, h * 1.35); x.quadraticCurveTo(0, h * 1.6, w * 0.35, h * 1.35); x.stroke(); x.restore()
  } else if (r.modo === 'bravo') { x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx - bw, by + 1.5); x.quadraticCurveTo(bx - 0.5, by - 2, bx + bw, by + 0.8); x.stroke() } else if (r.modo === 'manso') { x.lineWidth = 1.2; x.beginPath(); x.moveTo(bx - bw, by - 0.4); x.quadraticCurveTo(bx - 0.5, by + 1.6, bx + bw, by - 0.8); x.stroke() } else {
    x.lineWidth = 1.45; x.beginPath(); x.moveTo(bx - bw, by - 1.6); x.quadraticCurveTo(bx, by + mix(3.4, 5, riso), bx + bw, by - 1.6); x.stroke()
    x.lineWidth = 1; x.beginPath(); x.moveTo(bx - bw - 0.9, by - 0.9); x.lineTo(bx - bw + 0.6, by - 2.3); x.moveTo(bx + bw + 0.9, by - 0.9); x.lineTo(bx + bw - 0.6, by - 2.3); x.stroke()
    x.strokeStyle = 'rgba(74,48,40,.45)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(bx - 2.2, by + 5.4); x.quadraticCurveTo(bx, by + 6.2, bx + 2.2, by + 5.4); x.stroke()
  }
  x.restore()
}
