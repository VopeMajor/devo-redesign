/* Desenho do teatro de papel (canvas 2D). As peças saem de scripts/dev/recortar-teatro.py. */
import PECAS from './pecas.json'
import type { Pose, Quadro } from './cenas'
import { alcancar, braco, mechas, type Braco } from './membros'
import { pisca, rosto, type Feicao, type ROSTOS } from './rostos'
import { silhueta } from './silhueta'

type Nome = keyof typeof PECAS
export type Arte = { peca: Record<Nome, HTMLImageElement | HTMLCanvasElement>; escuro: Partial<Record<Nome, HTMLCanvasElement>>; ouro: Partial<Record<Nome, HTMLCanvasElement>> }
const PASTA = '/images/prologue/t/'
const RAD = Math.PI / 180
const TINTA = '#3a2b24'
const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const acaso = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

export async function carregar(): Promise<Arte> {
  const nomes = Object.keys(PECAS) as Nome[]
  const peca = {} as Arte['peca']
  // peça que não carregou (rede ruim): tenta outra vez; se falhar de novo, vira um recorte vazio e a cena segue
  const uma = async (n: Nome) => { const i = new Image(); i.src = `${PASTA}${n}.webp`; await i.decode(); return i }
  await Promise.all(nomes.map(async (n) => { peca[n] = await uma(n).catch(() => uma(n)).catch(() => { const c = document.createElement('canvas'); c.width = c.height = 1; return c }) }))
  const chapa = (n: Nome, cor: string) => { const c = document.createElement('canvas'), i = peca[n]; c.width = i.width || 1; c.height = i.height || 1; const x = c.getContext('2d')!; x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); return c }
  const escuro: Arte['escuro'] = {}, ouro: Arte['ouro'] = {}
  for (const n of nomes) if (/^(irma|cacula|par|a|b)-/.test(n)) { escuro[n] = chapa(n, '#0c0b0f'); ouro[n] = chapa(n, '#e9dcc0') }
  return { peca, escuro, ouro }
}

type Ctx = CanvasRenderingContext2D
/** Peça girada no pivô dela. O sistema já está na escala do boneco e com a origem no canto da arte. */
let RIM: [number, number] = [-1, -3]
const giraRim = (r: number) => { const c = Math.cos(-r * RAD), s = Math.sin(-r * RAD); RIM = [-1 * c + 3.4 * s, -1 * s - 3.4 * c] }
let SO_LUZ = false
function pec(x: Ctx, a: Arte, n: Nome, giro: number, z: number, rim: boolean, dx = 0, dy = 0, f?: Feicao, T = 0) {
  const m = PECAS[n]
  x.save(); x.translate(m.x + dx, m.y + dy); if (giro) x.rotate(giro * RAD); x.translate(-m.px, -m.py)
  const o = a.ouro[n], e = a.escuro[n]
  if (rim && o) { const g = x.globalAlpha, c = Math.cos(-giro * RAD), s = Math.sin(-giro * RAD); x.globalAlpha = g * 0.75; x.drawImage(o, RIM[0] * c - RIM[1] * s, RIM[0] * s + RIM[1] * c); x.globalAlpha = g }
  if (SO_LUZ) { x.restore(); return }
  if (z < 0.98 || !e) { x.drawImage(a.peca[n], 0, 0); if (f) rosto(x, (n === 'a-cabeca' ? 'par-cabeca-a' : n) as keyof typeof ROSTOS, f, T) }
  if (z > 0.01 && e) { const g = x.globalAlpha; x.globalAlpha = g * z; x.drawImage(e, 0, 0); x.globalAlpha = g }
  x.restore()
}

const OURO = '#e9dcc0'
/** Braço vivo dentro do boneco, com o mesmo contorno de luz das peças. */
function membro(x: Ctx, ox: number, oy: number, a1: number, a2: number, b: Braco, z: number) {
  x.save(); if (SO_LUZ) { x.globalAlpha *= 0.75; x.translate(RIM[0], RIM[1]) }
  braco(x, ox, oy, a1, a2, b, z, SO_LUZ ? OURO : null); x.restore()
}

function cabelo(x: Ctx, ox: number, oy: number, ang: number, comp: number, larg: number, T: number, fl: number, z: number) {
  x.save(); if (SO_LUZ) { x.globalAlpha *= 0.75; x.translate(RIM[0], RIM[1]) }
  mechas(x, ox, oy, ang, comp, larg, T, fl, z, SO_LUZ ? OURO : null); x.restore()
}

const PE_I = { x: 172, y: 700 }, PE_C = { x: 108, y: 699 }, PE_P = { x: 257, y: 690 }, DESCE = 176
function irma(x: Ctx, a: Arte, p: Pose, q: Quadro, chao: number, T: number) {
  if (p.iv < 0.02 || p.ia < 0.02) return
  const s = (q.hb / 706) * p.is, v = p.vivo, z = p.iz, rim = z > 0.45, d = p.il * DESCE
  giraRim(p.ir); x.save(); x.globalAlpha *= p.ia; x.translate(p.ix, chao - p.iy); x.rotate((p.ir + Math.sin(T * 1.3) * 0.5 * v) * RAD); x.scale(s * p.iv, s); x.translate(-PE_I.x, -PE_I.y)
  for (const luz of rim ? [true, false] : [false]) {
  SO_LUZ = luz
  if (d < DESCE * 0.96) { pec(x, a, 'irma-perna-d', p.id, z, luz, 0, d * 0.1); pec(x, a, 'irma-perna-e', p.ie, z, luz, 0, d * 0.1) }
  const r = Math.sin(T * 1.9) * 1.2 * v
  cabelo(x, 100, 150 + d - r, 3 + Math.sin(T * 1.2) * 1.6 * v, 160, 46, T, 0.25 * v, z)
  pec(x, a, 'irma-corpo', 0, z, luz, 0, d - r); membro(x, 107, 184 + d - r, -15 + p.ib + Math.sin(T * 1.6 - 0.6) * 1.6 * v, 9 + p.io + Math.sin(T * 1.6 - 1.2) * 1.4 * v, { c1: 92, c2: 88, larg: 47, mao: p.io > 8 ? 'alcanca' : 'solta', lado: p.io > 8 ? -1 : 1 }, z)
  pec(x, a, 'irma-cabeca', p.ic + Math.sin(T * 1.3 - 0.5) * 1.3 * v, z, luz, 0, d - r, { abre: p.olho * p.iolho * (1 - pisca(T, 0)), riso: p.iriso, medo: 0, ox: p.lix, oy: p.liy }, T)
  }
  x.restore()
}
function cacula(x: Ctx, a: Arte, p: Pose, q: Quadro, chao: number, T: number) {
  if (p.cv < 0.02 || p.ca < 0.02) return
  const s = ((q.hb * 0.93) / 705) * p.cs, v = p.vivo, z = p.cz, rim = z > 0.45, d = p.cl * DESCE
  giraRim(p.cr); x.save(); x.globalAlpha *= p.ca; x.translate(p.cx, chao - p.cy); x.rotate((p.cr + Math.sin(T * 1.5 + 2) * 0.6 * v) * RAD); x.scale(s * p.cv, s); x.translate(-PE_C.x, -PE_C.y)
  for (const luz of rim ? [true, false] : [false]) {
  SO_LUZ = luz
  pec(x, a, 'cacula-perna-d', p.cd, z, luz, 0, d * 0.1); pec(x, a, 'cacula-perna-e', p.ce, z, luz, 0, d * 0.1)
  const r = Math.sin(T * 2.2 + 1) * 1.3 * v
  membro(x, 48, 240 + d - r, -9 + p.cb + Math.sin(T * 1.8 + 1) * 1.8 * v, 6 + p.co, { c1: 78, c2: 78, larg: 42, marinho: true, mao: p.co > 14 ? 'punho' : 'solta', lado: 1 }, z); pec(x, a, 'cacula-corpo', 0, z, luz, 0, d - r)
  pec(x, a, 'cacula-cabeca', p.cc + Math.sin(T * 1.5 + 1.4) * 1.5 * v, z, luz, 0, d - r, { abre: p.olho * (1 - pisca(T, 2)), riso: 0, medo: 0, ox: p.lcx, oy: p.lcy }, T)
  }
  x.restore()
}
const rostoA = (p: Pose, T: number): Feicao => ({ abre: p.olho * (1 - pisca(T, 1) * (1 - p.sustoa)), riso: p.riso * (1 - p.sustoa), medo: p.sustoa, ox: p.lax, oy: p.lay })
const rostoB = (p: Pose, T: number): Feicao => ({ abre: p.olho * (1 - pisca(T, 3) * (1 - Math.max(p.sustob, p.cerra))), riso: p.riso2 * (1 - p.sustob) * (1 - p.cerra), medo: p.sustob, cerra: p.cerra, ox: p.lbx, oy: p.lby })
function par(x: Ctx, a: Arte, p: Pose, q: Quadro, chao: number, T: number) {
  if (p.pv < 0.02 || p.solto > 0.02) return
  const s = (q.hb / 706) * p.ps, z = p.pz, r = Math.sin(T * 1.9) * 1.1
  const ga = rostoA(p, T), gb = rostoB(p, T)
  x.save(); x.translate(p.px, chao - p.py)
  const h = 380 * s; x.translate(0, -h); x.rotate(p.pr * RAD); x.translate(0, h); x.scale(s * p.pv, s); x.translate(-PE_P.x, -PE_P.y)
  pec(x, a, 'par-perna-1', p.p1, z, false); pec(x, a, 'par-perna-2', p.p2, z, false); pec(x, a, 'par-perna-3', p.p3, z, false); pec(x, a, 'par-perna-4', p.p4, z, false)
  pec(x, a, 'par-corpo', 0, z, false, 0, -r)
  pec(x, a, 'par-cabeca-a', p.pc + Math.sin(T * 1.2) * 1.1, z, false, 0, -r, ga, T); pec(x, a, 'par-cabeca-b', p.pd + Math.sin(T * 1.4 + 1) * 1.2, z, false, 0, -r, gb, T)
  x.restore()
}

/** Os dois soltos (queda e abismo): cada um gira pelo meio do corpo; os braços de dentro procuram a mão um do outro. */
const MEIO_A = [137, 340] as const, MEIO_B = [411, 360] as const
let GRUPO: [HTMLCanvasElement, HTMLCanvasElement] | null = null
/** No começo da queda os dois ainda trazem o cinza do golpe; a cor volta enquanto o palco some. */
function dupla(x: Ctx, a: Arte, p: Pose, q: Quadro, T: number) {
  if (p.solto < 0.02) return
  if (p.cinza < 0.01) { GRUPO = null; return boneco2(x, a, p, q, T) }
  const { width: w, height: h } = x.canvas, [c, g] = (GRUPO ??= [document.createElement('canvas'), document.createElement('canvas')])
  for (const k of [c, g]) {
    if (k.width !== w || k.height !== h) { k.width = w; k.height = h; continue }
    const l = k.getContext('2d')!
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalAlpha = 1; l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, w, h)
  }
  const y = c.getContext('2d')!, z = g.getContext('2d')!
  y.setTransform(x.getTransform()); boneco2(y, a, p, q, T)
  z.drawImage(c, 0, 0); z.globalCompositeOperation = 'saturation'; z.globalAlpha = 0.82; z.fillStyle = '#808080'; z.fillRect(0, 0, w, h)
  z.globalCompositeOperation = 'multiply'; z.globalAlpha = 0.7; z.fillStyle = '#a7a5b4'; z.fillRect(0, 0, w, h); z.globalCompositeOperation = 'destination-in'; z.globalAlpha = 1; z.drawImage(c, 0, 0)
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(c, 0, 0); x.globalAlpha *= p.cinza; x.drawImage(g, 0, 0); x.restore()
}
/** Solta as imagens guardadas quando a abertura termina. */
export const soltar = () => { PANOS = null; GRUPO = null }
function boneco2(x: Ctx, a: Arte, p: Pose, q: Quadro, T: number) {
  const h = q.hb / 706, A = { x: p.ax, y: q.chao - p.ay, r: p.ar, s: h * p.ae, m: MEIO_A }, B = { x: p.bx, y: q.chao - p.by, r: p.br, s: h * p.be, m: MEIO_B }
  const tela = (d: typeof A | typeof B, u: number, v: number) => { const c = Math.cos(d.r * RAD), s = Math.sin(d.r * RAD), a0 = (u - d.m[0]) * d.s, b0 = (v - d.m[1]) * d.s; return [d.x + a0 * c - b0 * s, d.y + a0 * s + b0 * c] }
  const oa = tela(A, 186, 198), ob = tela(B, 356, 260), n = Math.hypot(ob[0] - oa[0], ob[1] - oa[1]) || 1, ux = (ob[0] - oa[0]) / n, uy = (ob[1] - oa[1]) / n, mx = (oa[0] + ob[0]) / 2, my = (oa[1] + ob[1]) / 2 + p.mqy * q.hb, sp = (p.sep * q.hb) / 2
  const mira = (d: typeof A | typeof B, o: number[], tx: number, ty: number, dobra: 1 | -1) => { const c = Math.cos(-d.r * RAD), s = Math.sin(-d.r * RAD), a0 = (tx - o[0]) / d.s, b0 = (ty - o[1]) / d.s; return alcancar(a0 * c - b0 * s, a0 * s + b0 * c, 88, 122, dobra) }
  const na = mira(A, oa, mx - ux * sp, my - uy * sp, 1), nb = mira(B, ob, mx + ux * sp, my + uy * sp, -1), mao = p.sep < 0.012 ? 'punho' : p.vento > 0.2 ? 'alcanca' : 'solta', fl = p.vento
  // depois de soltos, o braço de baixo dele cai livre, longe do rosto
  if (p.blivre > 0) { const perto = (de: number, para: number) => de + (((para - de) % 360 + 540) % 360 - 180) * p.blivre; nb[0] = perto(nb[0], -122 + Math.sin(T * 6.6 + 1) * 5 * p.vento); nb[1] = perto(nb[1], -28 + Math.sin(T * 6 + 2) * 6 * p.vento) }
  const vento = (r: number, min: number, max: number) => { let g = 180 - r; while (g < min - 60) g += 360; while (g > max + 60) g -= 360; return lim(g, min, max) * fl * 0.86 }
  const corpo = (d: typeof A | typeof B, z: number, f: () => void) => { giraRim(d.r); x.save(); x.translate(d.x, d.y); x.rotate(d.r * RAD); x.scale(d.s, d.s); x.translate(-d.m[0], -d.m[1]); for (const luz of z > 0.45 ? [true, false] : [false]) { SO_LUZ = luz; f() } SO_LUZ = false; x.restore() }
  corpo(A, p.az, () => {
    const z = p.az, l = SO_LUZ
    // o cabelo sobe com o ar: cada mecha atrasa um pouco da outra
    cabelo(x, 82, 128, vento(p.ar, 0, 165), 182, 44, T, fl, z); cabelo(x, 192, 128, vento(p.ar, -165, 0), 182, 44, T + 5, fl, z)
    membro(x, 88, 198, p.a1o + Math.sin(T * 7) * 6 * fl, p.a1c + Math.sin(T * 6.2 + 1) * 8 * fl, { c1: 88, c2: 84, larg: 44, mao: fl > 0.2 ? 'aberta' : 'solta', lado: 1 }, z); membro(x, 186, 198, na[0], na[1], { c1: 88, c2: 84, larg: 44, mao, lado: -1 }, z)
    pec(x, a, 'par-perna-1', p.ap + Math.sin(T * 7) * 7 * fl, z, l); pec(x, a, 'par-perna-2', p.aq + Math.sin(T * 6 + 1) * 7 * fl, z, l)
    // a saia enche de ar na queda
    x.save(); x.translate(137, 288); x.rotate(Math.sin(T * 6.4) * 2.5 * fl * RAD); x.scale(1 + (0.1 + Math.sin(T * 8) * 0.03) * fl, 1 - 0.03 * fl); x.translate(-137, -288); pec(x, a, 'a-saia', 0, z, l); x.restore()
    pec(x, a, 'a-corpo', 0, z, l); pec(x, a, 'a-cabeca', p.ac, z, l, 0, 0, rostoA(p, T), T)
  })
  corpo(B, p.bz, () => {
    const z = p.bz, l = SO_LUZ
    membro(x, 467, 260, p.b2o + Math.sin(T * 7.4 + 2) * 6 * fl, p.b2c + Math.sin(T * 6.8) * 8 * fl, { c1: 84, c2: 82, larg: 42, marinho: true, mao: fl > 0.2 ? 'aberta' : 'solta', lado: -1 }, z); membro(x, 356, 260, nb[0], nb[1], { c1: 88, c2: 84, larg: 42, marinho: true, mao, lado: 1 }, z)
    pec(x, a, 'par-perna-3', p.bp + Math.sin(T * 7 + 2) * 7 * fl, z, l); pec(x, a, 'par-perna-4', p.bq + Math.sin(T * 6.4) * 7 * fl, z, l)
    pec(x, a, 'b-corpo', 0, z, l); pec(x, a, 'par-cabeca-b', p.bc, z, l, 0, 0, rostoB(p, T), T)
  })
}

const sombraChao = (x: Ctx, cx: number, y: number, w: number, f: number) => { if (f < 0.02) return; x.fillStyle = `rgba(30,18,14,${0.42 * f})`; x.beginPath(); x.ellipse(cx, y + 2, w, w * 0.16, 0, 0, 7); x.fill() }

/* ---- cenário ---- */
function linha(x: Ctx, pts: [number, number][], fecha = false) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (fecha) x.closePath() }
function nuvem(x: Ctx, cx: number, cy: number, e: number, m = 1) {
  x.save(); x.translate(cx, cy); x.scale(e * m, e); x.beginPath(); x.moveTo(-74, 10); x.bezierCurveTo(-64, 0, -46, 4, -44, -4); x.bezierCurveTo(-42, -20, -22, -22, -16, -14); x.bezierCurveTo(-8, -34, 22, -32, 24, -12); x.bezierCurveTo(38, -18, 48, -8, 48, 0); x.bezierCurveTo(60, -2, 74, 4, 80, 10); x.bezierCurveTo(30, 15, -30, 13, -74, 10); x.closePath()
  x.fillStyle = '#f8f1e0'; x.fill(); x.strokeStyle = '#6d5a4b'; x.lineWidth = 1.6; x.stroke(); x.fillStyle = 'rgba(236,205,170,.75)'; x.beginPath(); x.moveTo(-66, 10); x.bezierCurveTo(-30, 0, 20, 8, 74, 9); x.bezierCurveTo(30, 14, -30, 13, -66, 10); x.fill(); x.restore()
}
function sol(x: Ctx, cx: number, cy: number, r: number, T: number) {
  x.strokeStyle = 'rgba(90,70,58,.8)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(cx, -40); x.lineTo(cx, cy - r); x.stroke()
  x.save(); x.translate(cx, cy); x.rotate(Math.sin(T * 0.7) * 0.05)
  for (let i = 0; i < 16; i++) { x.save(); x.rotate((i / 16) * 6.2832 + T * 0.03); x.beginPath(); x.moveTo(-r * 0.075, -r * 1.16); x.lineTo(0, -r * (i % 2 ? 1.42 : 1.6)); x.lineTo(r * 0.075, -r * 1.16); x.closePath(); x.fillStyle = '#e6b98f'; x.fill(); x.strokeStyle = '#7b5d49'; x.lineWidth = 1; x.stroke(); x.restore() }
  x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = '#ecc39c'; x.fill(); x.strokeStyle = TINTA; x.lineWidth = 1.8; x.stroke()
  x.strokeStyle = 'rgba(123,93,73,.6)'; x.lineWidth = 1.1; x.beginPath(); x.arc(0, 0, r * 0.82, 0, 7); x.stroke()
  // rosto adormecido, como nos sóis de gravura
  x.strokeStyle = '#6a4c3c'; x.lineWidth = 1.5; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * r * 0.32, -r * 0.08, r * 0.15, 0.25, 2.9); x.stroke(); x.beginPath(); x.arc(s * r * 0.32, -r * 0.24, r * 0.2, 3.7, 5.7); x.stroke() }
  x.beginPath(); x.moveTo(0, -r * 0.1); x.quadraticCurveTo(r * 0.1, r * 0.16, -r * 0.03, r * 0.2); x.stroke(); x.beginPath(); x.arc(0, r * 0.3, r * 0.22, 0.45, 2.7); x.stroke(); x.restore()
}

/** O pano: dobras de cima a baixo; aberto, prende na cintura com o cordão dourado. */
let PANOS: { chave: string; c: [HTMLCanvasElement, HTMLCanvasElement] } | null = null
/** Cortina aberta e parada: usa a imagem pronta, só com um balanço leve. */
function cortina(x: Ctx, q: Quadro, p: Pose, T: number, yb: number) {
  if (p.cortina < 0.999 || p.barra < 0.999) { pano(x, q, -1, p, T, yb); pano(x, q, 1, p, T, yb); return }
  const chave = `${q.W}x${q.H}x${q.d}`, L = Math.ceil(q.W * (q.retrato ? 0.125 : 0.145) * 1.75 + 40)
  if (PANOS?.chave !== chave) {
    const faz = (lado: 1 | -1) => { const c = document.createElement('canvas'); c.width = Math.ceil(L * q.d); c.height = Math.ceil((yb + 40) * q.d); const y = c.getContext('2d')!; y.scale(q.d, q.d); if (lado > 0) y.translate(L - q.W, 0); pano(y, q, lado, p, 0, yb); return c }
    PANOS = { chave, c: [faz(-1), faz(1)] }
  }
  const b = 1 + Math.sin(T * 0.9) * 0.012, b2 = 1 + Math.sin(T * 0.9 + 1.4) * 0.012
  x.drawImage(PANOS.c[0], 0, 0, L * b, yb + 40); x.drawImage(PANOS.c[1], q.W - L * b2, 0, L * b2, yb + 40)
}
function pano(x: Ctx, q: Quadro, lado: 1 | -1, p: Pose, T: number, yb: number) {
  const { W, retrato } = q, cw = W * (retrato ? 0.125 : 0.145), N = retrato ? 8 : 14, base = yb, passo = base / 18
  const borda = (y: number) => {
    const f = y / base, abr = mix(p.cortina, p.barra, f)
    const perfil = f < 0.62 ? mix(cw * 1.75, cw * 0.62, Math.sin((f / 0.62) * 1.5708)) : mix(cw * 0.62, cw * 1.08, Math.sin(((f - 0.62) / 0.38) * 1.5708))
    return mix(W / 2 + 5, perfil, abr) + Math.sin(f * 5 + T * 0.9 + lado) * mix(3, 1.2, p.cortina) * f
  }
  const ys = Array.from({ length: 19 }, (_, i) => i * passo), bs = ys.map(borda)
  const px = (u: number, i: number) => { const v = bs[i] * u; return lado < 0 ? v : W - v }
  const cores = ['#6d2820', '#8a3a30', '#7a3027', '#97453a']
  x.lineJoin = 'round'
  const barra = (u: number) => base + Math.sin(u * N * 3.1416) * 4 + 2
  for (let n = 0; n < N; n++) {
    const u0 = n / N, u1 = (n + 1) / N
    x.beginPath(); ys.forEach((y, i) => { const v = px(u0, i); if (i) x.lineTo(v, i === 18 ? barra(u0) : y); else x.moveTo(v, y) }); for (let i = 18; i >= 0; i--) x.lineTo(px(u1, i), i === 18 ? barra(u1) : ys[i]); x.closePath()
    x.fillStyle = cores[(n * 3) % 4]; x.fill()
    const tira = (a: number, b: number, c: string) => { x.fillStyle = c; x.beginPath(); ys.forEach((y, i) => { const v = px(mix(u0, u1, a), i); if (i) x.lineTo(v, y); else x.moveTo(v, y) }); for (let i = 18; i >= 0; i--) x.lineTo(px(mix(u0, u1, b), i), ys[i]); x.closePath(); x.fill() }
    tira(0, 0.3, 'rgba(38,8,8,.34)'); tira(0.3, 0.44, 'rgba(38,8,8,.15)'); tira(0.62, 0.86, 'rgba(255,190,160,.11)')
    x.strokeStyle = 'rgba(43,14,11,.8)'; x.lineWidth = 1.5; x.beginPath(); ys.forEach((y, i) => { const v = px(u1, i); if (i) x.lineTo(v, i === 18 ? barra(u1) : y); else x.moveTo(v, y) }); x.stroke()
    // dobra curta a nanquim no meio da faixa
    x.strokeStyle = 'rgba(43,14,11,.38)'; x.lineWidth = 1; x.beginPath(); const um = (u0 + u1) / 2, a = 1 + (n * 5) % 4; for (let i = a; i < a + 8 + (n % 3) * 2 && i < 18; i++) { const v = px(um, i); if (i === a) x.moveTo(v, ys[i]); else x.lineTo(v, ys[i]) } x.stroke()
  }
  // franja dourada
  const larg = bs[17], alt = retrato ? 15 : 22, nf = Math.round(larg / (retrato ? 4.5 : 6))
  x.fillStyle = '#b08a45'; x.beginPath(); for (let j = 0; j <= 20; j++) { const u = j / 20, v = px(u, 17), y = mix(ys[17], barra(u), (base - alt - ys[17]) / passo); if (j) x.lineTo(v, y); else x.moveTo(v, y) } for (let j = 20; j >= 0; j--) x.lineTo(px(j / 20, 18), barra(j / 20)); x.closePath(); x.fill(); x.strokeStyle = 'rgba(60,38,16,.75)'; x.lineWidth = 1.2; x.stroke()
  x.strokeStyle = 'rgba(74,48,20,.6)'; x.lineWidth = 0.9; x.beginPath(); for (let j = 1; j < nf; j++) { const u = j / nf; x.moveTo(px(u, 17) * 0.4 + px(u, 18) * 0.6, base - alt * 0.75); x.lineTo(px(u, 18), barra(u) - 1) } x.stroke()
  const preso = lim((p.cortina - 0.86) / 0.12)
  if (preso > 0) {
    const i = 11, y = ys[i], l = bs[i], s = lado < 0 ? 1 : -1, o = lado < 0 ? 0 : W; x.save(); x.globalAlpha *= preso; x.lineCap = 'round'
    const corda = (c: string, w: number) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(o - s * 4, y - 16); x.quadraticCurveTo(o + s * l * 0.6, y + 13, o + s * (l + 3), y - 2); x.stroke() }
    corda('#3f2911', 8.5); corda('#c9a159', 6); x.setLineDash([3, 5]); corda('rgba(80,52,20,.75)', 5); x.setLineDash([])
    const bx = o + s * l * 0.72, by = y + 5, f = retrato ? 0.8 : 1.15; x.translate(bx, by); x.scale(f, f); x.rotate(Math.sin(T * 1.1 + lado) * 0.05)
    x.strokeStyle = '#3f2911'; x.lineWidth = 1.2; x.fillStyle = '#c9a159'; x.beginPath(); x.arc(0, 8, 6, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-6, 14); x.quadraticCurveTo(-10, 34, -8, 46); x.lineTo(8, 46); x.quadraticCurveTo(10, 34, 6, 14); x.closePath(); x.fill(); x.stroke(); x.beginPath(); for (let j = -2; j <= 2; j++) { x.moveTo(j * 2, 17); x.lineTo(j * 3.2, 45) } x.stroke(); x.restore()
  }
  // sombra do pano no palco
  const g = x.createLinearGradient(px(1, 9), 0, px(1, 9) + (lado < 0 ? 26 : -26), 0); g.addColorStop(0, 'rgba(20,8,8,.34)'); g.addColorStop(1, 'rgba(20,8,8,0)'); x.fillStyle = g; x.beginPath(); ys.forEach((y, i) => (i ? x.lineTo(px(1, i), y) : x.moveTo(px(1, i), y))); for (let i = 18; i >= 0; i--) x.lineTo(px(1, i) + (lado < 0 ? 26 : -26), ys[i]); x.fill()
}

/** O rasgo que racha o chão, do fundo do palco até a boca de cena (x em fração, y 0..1). */
const RASGO: [number, number][] = [[-0.012, 0], [0.02, 0.09], [-0.03, 0.2], [0.012, 0.31], [-0.022, 0.45], [0.034, 0.58], [-0.01, 0.7], [0.022, 0.82], [-0.024, 0.92], [0.008, 1]]

function chaoRachado(x: Ctx, a: Arte, p: Pose, q: Quadro, k: number, y0: number) {
  const m = PECAS['chao'], w = m.w * k, h = m.h * k, x0 = q.W / 2 - w / 2
  if (p.racha < 0.01) { x.drawImage(a.peca['chao'], x0, y0, w, h); return }
  const lg = Math.min(q.W, w), prof = p.racha
  const pt = RASGO.map(([dx, dy]) => [q.W / 2 + dx * lg * 1.3, y0 + dy * h] as [number, number])
  const bocal = (dy: number) => Math.max(0, dy - (1 - prof)) * lg * 0.05 * prof
  // o vão: preto, com o vermelho queimando na beira
  const g = x.createLinearGradient(0, y0, 0, y0 + h * 2.2); g.addColorStop(0, '#5a0f16'); g.addColorStop(0.3, '#1c0508'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, y0 + 1, q.W, q.H)
  for (const s of [-1, 1] as const) {
    const ang = -s * p.abre * 13 * RAD, fora = s * p.abre * lg * 0.17, piv: [number, number] = [q.W / 2 + s * Math.min(w / 2, q.W * 0.66), y0 + h * 0.3]
    x.save(); x.translate(piv[0] + fora, piv[1] + p.abre * h * 0.25); x.rotate(ang); x.translate(-piv[0], -piv[1])
    const lado = pt.map(([a0, b0], i) => [a0 + s * bocal(RASGO[i][1]), b0] as [number, number])
    // a espessura do papelão: a mesma beira, deslocada, em papel cru e vermelho por dentro
    x.fillStyle = '#7d1720'; linha(x, [...lado.map(([c, d]) => [c - s * 7, d + 9] as [number, number]), [q.W / 2 + s * w, y0 + h + 9], [q.W / 2 + s * w, y0 + 9]], true); if (p.racha > 0.5) x.fill()
    x.save(); linha(x, [...lado, [q.W / 2 + s * w, y0 + h + 4], [q.W / 2 + s * w, y0 - 4]], true); x.clip(); x.drawImage(a.peca['chao'], x0, y0, w, h); x.restore()
    x.lineJoin = 'miter'; x.strokeStyle = '#f3ead6'; x.lineWidth = 4.5; linha(x, lado.filter((_, i) => RASGO[i][1] >= 1 - prof - 0.05)); x.stroke(); x.strokeStyle = TINTA; x.lineWidth = 1.3; x.stroke(); x.restore()
  }
}

function tesoura(x: Ctx, a: Arte, cx: number, ponta: number, alt: number, ab: number, giro: number) {
  const s = alt / 718, m = PECAS['mao'], sp = 215 * s
  x.save(); x.translate(cx, ponta - sp); x.rotate(giro * RAD); x.scale(s, s)
  const lam = (n: 'mao-lamina-e' | 'mao-lamina-d', g: number) => { const l = PECAS[n]; x.save(); x.rotate(g * RAD); x.drawImage(a.peca[n], -l.px, -l.py); x.restore() }
  // fechada em 0: a arte original já está aberta ~16 graus
  lam('mao-lamina-d', 15 - ab); lam('mao-lamina-e', ab - 15)
  x.drawImage(a.peca['mao'], -m.px, -m.py)
  x.restore()
}

const CORES_FOGO = [{ c: '#9e0f2a', n: 9, a: 120, b: 190, s: 1 }, { c: '#ff4f12', n: 11, a: 85, b: 145, s: 40 }, { c: '#ffb52e', n: 13, a: 45, b: 95, s: 90 }, { c: '#ffe066', n: 9, a: 14, b: 40, s: 150 }]
let FOGO: Path2D[][] | null = null
/** Línguas de fogo chapadas, desenhadas em 8 quadros (as cores de sempre). Cada língua sobe, curva e se desfaz. */
function fogoQuadros() {
  if (FOGO) return FOGO
  FOGO = Array.from({ length: 8 }, (_, f) => CORES_FOGO.map((l) => {
    const p = new Path2D(), ps = 400 / l.n
    for (let k = -1; k <= l.n + 1; k++) {
      const kk = ((k % l.n) + l.n) % l.n, fase = (f / 8) * 6.2832 + acaso(kk + l.s) * 6.28, X = k * ps + (acaso(kk + l.s) - 0.5) * ps * 0.5, w = ps * (0.72 + acaso(kk + l.s + 7) * 0.4)
      const h = (l.a + acaso(kk + l.s + 13) * (l.b - l.a)) * (0.86 + 0.16 * Math.sin(fase)), d = Math.sin(fase * 1 + 1.1) * w * 0.7, y = 200 - h
      p.moveTo(X - w, 202); p.bezierCurveTo(X - w * 1.05, 200 - h * 0.4, X - w * 0.1 + d * 0.2, 200 - h * 0.55, X + d, y); p.bezierCurveTo(X + w * 0.35 + d * 0.5, 200 - h * 0.7, X + w * 1.1, 200 - h * 0.45, X + w, 202); p.closePath()
    }
    return p
  }))
  return FOGO
}
function fogo(x: Ctx, W: number, base: number, alt: number, T: number, fator = 1) {
  if (alt < 3) return
  const g = x.createRadialGradient(W / 2, base, 0, W / 2, base, (W * 0.5 + alt * 1.5)); g.addColorStop(0, `rgba(255,96,24,${0.42 * fator})`); g.addColorStop(1, 'rgba(255,90,20,0)'); x.fillStyle = g; x.fillRect(-W * 0.2, base - W * 0.5 - alt * 1.5, W * 1.4, (W * 0.5 + alt * 1.5) * 2)
  const qs = fogoQuadros()[Math.floor(T * 13) % 8], n = Math.max(1, Math.round(W / 460)), lw = W / n
  for (let c = 0; c < 4; c++) for (let j = 0; j < n; j++) { x.save(); x.beginPath(); x.rect(j * lw - 0.5, 0, lw + 1, base + 2); x.clip(); x.translate(j * lw, base - alt); x.scale(lw / 400, alt / 200); x.fillStyle = CORES_FOGO[c].c; x.fill(qs[c]); x.restore() }
  // línguas que se soltam das pontas e somem
  for (let i = 0; i < Math.round(W / 46); i++) { const v = 0.75 + acaso(i) * 0.5, k = (Math.floor(T * 13) / 13 * v + acaso(i + 3)) % 1, X = (acaso(i + 21) + Math.floor(T * v + acaso(i + 3)) * 0.37) % 1 * W, y = base - alt * (0.55 + k * 0.62), e = (1 - k) * (0.5 + acaso(i + 8) * 0.7) * Math.min(1, alt / 180), d = Math.sin(k * 7 + i) * 7
    for (const [cor, f] of [['#ff4f12', 1], ['#ffb52e', 0.55]] as const) { const h = 26 * e * f, w = 8 * e * f; x.fillStyle = cor; x.beginPath(); x.moveTo(X, y + h * 0.5); x.bezierCurveTo(X - w * 1.6, y + h * 0.1, X - w * 0.4, y - h * 0.3, X + d * e, y - h); x.bezierCurveTo(X + w * 0.5, y - h * 0.3, X + w * 1.7, y, X, y + h * 0.5); x.fill() } }
}
function chamaPalma(x: Ctx, cx: number, cy: number, e: number, T: number) {
  if (e < 0.02) return
  const g = x.createRadialGradient(cx, cy - 30 * e, 0, cx, cy - 30 * e, 150 * e); g.addColorStop(0, 'rgba(255,150,50,.5)'); g.addColorStop(1, 'rgba(255,90,20,0)'); x.fillStyle = g; x.fillRect(cx - 150 * e, cy - 180 * e, 300 * e, 300 * e)
  const f = Math.floor(T * 13) / 13
  CORES_FOGO.forEach((l, i) => { const h = (92 - i * 21) * e * (1 + 0.09 * Math.sin(f * 21 + i)), w = (27 - i * 6) * e, d = Math.sin(f * 9 + i * 0.6) * 9 * e; x.fillStyle = l.c; x.beginPath(); x.moveTo(cx, cy + 4 * e); x.bezierCurveTo(cx - w * 1.4, cy, cx - w * 1.1, cy - h * 0.45, cx - w * 0.2 + d * 0.3, cy - h * 0.62); x.quadraticCurveTo(cx + d * 0.2, cy - h * 0.8, cx + d, cy - h); x.bezierCurveTo(cx + w * 0.6 + d * 0.5, cy - h * 0.7, cx + w * 1.5, cy - h * 0.3, cx, cy + 4 * e); x.fill() })
}

/** Relógio de bolso desenhado (nítido mesmo de perto): caixa gravada, mostrador, ponteiros e corrente. */
function relogio(x: Ctx, sx: number, sy: number, comp: number, giro: number, r: number, seg: number) {
  x.save(); x.translate(sx, sy); x.rotate(giro * RAD); const u = r / 20
  const n = Math.max(4, Math.round(comp / (5.4 * u))); x.lineWidth = 1.5 * u; for (let i = 0; i < n; i++) { const y = ((i + 0.5) / n) * comp; x.beginPath(); x.ellipse(0, y, (i % 2 ? 1 : 2.1) * u, 3.3 * u, 0, 0, 7); x.strokeStyle = '#2c1c0c'; x.lineWidth = 2.1 * u; x.stroke(); x.strokeStyle = '#c69a4e'; x.lineWidth = 1.1 * u; x.stroke() }
  x.translate(0, comp + r + 6 * u); x.strokeStyle = '#2c1c0c'; x.lineWidth = 1.2 * u; x.fillStyle = '#c69a4e'
  x.beginPath(); x.arc(0, -r - 4.5 * u, 3.6 * u, 0, 7); x.stroke(); x.beginPath(); x.rect(-2.6 * u, -r - 3 * u, 5.2 * u, 4 * u); x.fill(); x.stroke()
  x.beginPath(); x.ellipse(0, 0, r, r * 1.06, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#8f6a30'; x.beginPath(); x.ellipse(0, 0, r * 0.88, r * 0.94, 0, 0, 7); x.fill()
  x.strokeStyle = 'rgba(44,28,12,.7)'; x.lineWidth = 0.6 * u; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832; x.beginPath(); x.moveTo(Math.sin(a) * r * 0.89, -Math.cos(a) * r * 0.95); x.lineTo(Math.sin(a) * r * 0.97, -Math.cos(a) * r * 1.03); x.stroke() }
  x.fillStyle = '#efe5cd'; x.strokeStyle = '#2c1c0c'; x.lineWidth = 0.9 * u; x.beginPath(); x.ellipse(0, 0, r * 0.78, r * 0.83, 0, 0, 7); x.fill(); x.stroke()
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.2832, h = i % 5 === 0; x.lineWidth = (i % 15 === 0 ? 1.5 : h ? 1 : 0.35) * u; x.beginPath(); x.moveTo(Math.sin(a) * r * 0.72, -Math.cos(a) * r * 0.77); x.lineTo(Math.sin(a) * r * (h ? 0.58 : 0.67), -Math.cos(a) * r * (h ? 0.62 : 0.72)); x.stroke() }
  const pont = (g: number, c: number, w: number) => { x.save(); x.rotate(g * RAD); x.fillStyle = '#21150c'; x.beginPath(); x.moveTo(-w, 2 * u); x.lineTo(-w * 0.6, -c * 0.6); x.lineTo(-w * 1.9, -c * 0.72); x.lineTo(0, -c); x.lineTo(w * 1.9, -c * 0.72); x.lineTo(w * 0.6, -c * 0.6); x.lineTo(w, 2 * u); x.closePath(); x.fill(); x.restore() }
  pont(352, r * 0.4, 0.95 * u); pont(354, r * 0.64, 0.7 * u)
  const s = Math.floor(seg * 2) / 2, tq = Math.min(1, (seg * 2 - Math.floor(seg * 2)) * 6); x.save(); x.rotate((-26 + (s * 2 - 1 + tq) * 6) * RAD); x.strokeStyle = '#a3262e'; x.lineWidth = 0.55 * u; x.beginPath(); x.moveTo(0, r * 0.18); x.lineTo(0, -r * 0.7); x.stroke(); x.restore()
  x.fillStyle = '#c69a4e'; x.beginPath(); x.arc(0, 0, 1.6 * u, 0, 7); x.fill(); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.1 * u; x.beginPath(); x.arc(0, 0, r * 0.68, 3.6, 4.5); x.stroke(); x.restore()
}

/* ---- mundos ---- */
export function desenhar(x: Ctx, a: Arte, p: Pose, q: Quadro, T: number) {
  const { W, H, chao } = q
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H)
  const tr = p.treme * (q.retrato ? 7 : 10), tx = tr ? Math.sin(T * 71) * tr : 0, ty = tr ? Math.cos(T * 83) * tr * 0.8 : 0
  if (p.teatro > 0.02) teatro(x, a, p, q, T, tx, ty)
  if (p.abismo > 0.01) abismo(x, a, p, q, T, tx, ty)
  // na queda os dois ficam por cima dos dois mundos, numa trajetória só
  if (p.teatro >= 0.5 && p.borda < 0.5) dupla(x, a, p, q, T)
  if (p.borda > 0.01) subida(x, a, p, q, T, tx, ty)
  // moldura de luz, igual em todas as cenas
  const v = x.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.35, W / 2, H * 0.46, Math.hypot(W, H) * 0.62); v.addColorStop(0, 'rgba(8,5,6,0)'); v.addColorStop(1, 'rgba(8,5,6,.72)'); x.fillStyle = v; x.fillRect(0, 0, W, H)
}

function teatro(x: Ctx, a: Arte, p: Pose, q: Quadro, T: number, tx: number, ty: number) {
  const { W, H, retrato, chao, k, hb } = q, cx = W / 2, sobe = p.desce * H * 1.12
  if (sobe > H * 1.1) return
  // y da arte -> tela: o chão pintado encosta nos pés
  const Y = (y: number) => chao + (y - 640) * k
  x.save(); x.globalAlpha = p.teatro
  const cam = (f: number) => { x.translate(cx + tx, H * 0.5 + ty - sobe); const z = 1 + (p.zoom - 1) * f; x.scale(z, z); x.translate(-cx - p.camx * f, -H * 0.5 - p.camy * f) }
  x.save(); cam(0.55)
  const y0 = -H * 0.2; x.fillStyle = '#f4eddb'; x.fillRect(-W * 0.2, y0, W * 1.4, Y(560) - y0)
  const lz = x.createLinearGradient(0, 0, 0, Y(500)); lz.addColorStop(0, 'rgba(236,205,168,.55)'); lz.addColorStop(1, 'rgba(236,205,168,0)'); x.fillStyle = lz; x.fillRect(-W * 0.2, y0, W * 1.4, Y(500) - y0)
  // colinas ao longe
  x.strokeStyle = 'rgba(122,96,78,.65)'; x.lineWidth = 1.4; x.fillStyle = '#e9c9a8'
  const e = retrato ? 0.62 : 1; x.beginPath(); x.moveTo(-W * 0.2, Y(452)); x.bezierCurveTo(cx - 260 * k * e, Y(396), cx - 130 * k * e, Y(420), cx - 14 * k * e, Y(449)); x.bezierCurveTo(cx + 40 * k * e, Y(436), cx + 60 * k * e, Y(398), cx + 130 * k * e, Y(402)); x.bezierCurveTo(cx + 220 * k * e, Y(410), cx + 260 * k * e, Y(380), W * 1.2, Y(392)); x.lineTo(W * 1.2, Y(560)); x.lineTo(-W * 0.2, Y(560)); x.closePath(); x.fill(); x.stroke()
  const rs = retrato ? W * 0.075 : 38 * k * 0.8, sy = mix(-rs * 3, retrato ? Y(322) : Y(262), p.sol)
  sol(x, cx + (retrato ? W * 0.115 : 60 * k), sy, rs, T)
  nuvem(x, cx - (retrato ? W * 0.17 : 66 * k) + Math.sin(T * 0.16) * 12, mix(-60, Y(retrato ? 330 : 268), lim(p.sol)), (retrato ? 0.62 : 0.95) * k); nuvem(x, cx + (retrato ? W * 0.2 : 146 * k) + Math.sin(T * 0.13 + 2) * 15, mix(-60, Y(retrato ? 352 : 276), lim(p.sol)), (retrato ? 0.52 : 0.72) * k, -1)
  x.restore()
  x.save(); cam(0.8)
  const pc = (n: Nome, ax: number, ay: number, kk = k) => { const m = PECAS[n]; x.drawImage(a.peca[n], ax, ay, m.w * kk, m.h * kk) }
  const fora = (1 - p.asas) * W * 0.55, topo = Y(551)
  const E = PECAS['bosque-e'], D = PECAS['bosque-d']
  // cada peça na posição original da arte (703 = meio da pintura); no celular, os bosques vêm para o centro
  const cc = cx + 15 * k, ex = cc - E.px * k + (retrato ? 104 * (k / 1.12) : 0), dx = cc - D.px * k - (retrato ? 88 * (k / 1.12) : 0)
  x.fillStyle = '#9c8c62'; x.fillRect(-W * 0.2, topo - 3, W * 1.4, 46 * k)
  if (!retrato) pc('arvore', cc + (788 - 703) * k + fora * 0.6, Y(268))
  pc('bosque-e', ex - fora, topo - E.h * k); pc('bosque-d', dx + fora, topo - D.h * k)
  x.restore()
  // chão e bastidores
  x.save(); cam(1)
  const yc = Y(550)
  chaoRachado(x, a, p, q, k, yc)
  const asa = (n: Nome, bx: number, by: number) => { const m = PECAS[n]; x.fillStyle = 'rgba(30,18,12,.28)'; x.fillRect(bx + 5, by - m.h * k + 5, m.w * k, m.h * k); x.drawImage(a.peca[n], bx, by - m.h * k, m.w * k, m.h * k) }
  const b1 = retrato ? W * 0.27 : 298 * k, b2 = retrato ? W * 0.35 : 372 * k, saiu = (1 - p.asas) * W * 0.4, w1 = PECAS['asa-e1'].w * k, w2 = PECAS['asa-e2'].w * k
  if (p.desce < 0.9 && p.abre < 0.99) {
    asa('asa-e1', cx - b1 - w1 - saiu, Y(572)); asa('asa-d1', cx + b1 + saiu, Y(572)); asa('asa-e2', cx - b2 - w2 - saiu * 1.4, Y(609)); asa('asa-d2', cx + b2 + saiu * 1.4, Y(609))
  }
  // a tesoura chega primeiro como sombra no pano de fundo
  const tam = Math.min(H * 0.86, W * (retrato ? 1.74 : 0.7))
  if (p.sombra > 0.01) { x.save(); x.globalAlpha *= 0.5 * p.sombra; x.globalCompositeOperation = 'multiply'; x.fillStyle = '#6b5f66'; const yy = mix(-H * 0.2, chao - hb * 0.72, p.sombra), s = (tam / 718) * 1.25; x.translate(cx + Math.sin(T * 0.8) * 8, yy); x.scale(s, s); x.rotate(0.06 + Math.sin(T * 0.8) * 0.02)
    for (const g of [-1, 1]) { x.save(); x.rotate(g * 0.27); x.beginPath(); x.moveTo(-15, -30); x.lineTo(15, -30); x.quadraticCurveTo(15, 120, 0, 232); x.quadraticCurveTo(-15, 120, -15, -30); x.fill(); x.restore(); x.beginPath(); x.lineWidth = 20; x.strokeStyle = '#6b5f66'; x.ellipse(g * 104, -178, 40, 62, g * 0.5, 0, 7); x.stroke(); x.beginPath(); x.lineWidth = 24; x.moveTo(0, 0); x.lineTo(g * 74, -128); x.stroke() }
    x.beginPath(); x.moveTo(-62, -320); x.lineTo(62, -320); x.lineTo(92, -210); x.quadraticCurveTo(60, -96, 0, -120); x.quadraticCurveTo(-60, -96, -92, -210); x.fill(); x.fillRect(-60, -900, 120, 590); x.restore() }
  // sombras de contato e fios das marionetes
  const f = 1 - lim(p.abre * 2)
  sombraChao(x, p.ix, chao, hb * 0.17 * p.is * p.iv, p.iv * f); sombraChao(x, p.cx, chao, hb * 0.15 * p.cs * p.cv, p.cv * f); sombraChao(x, p.px, chao, hb * 0.33 * p.pv, p.pv * f * (1 - lim(p.py / 40)))
  if (p.fios > 0.02 && p.desce < 0.5) {
    x.strokeStyle = `rgba(74,56,46,${0.6 * p.fios})`; x.lineWidth = 1; const solto = p.corte
    const fio = (fx: number, fy: number, j: number) => { const y = fy - solto * (fy + 40), b = Math.sin(T * 1.2 + j) * 2; x.beginPath(); x.moveTo(fx + b * 2 + solto * 24 * Math.sin(j * 3), -30); x.quadraticCurveTo(fx + b * 3 + solto * 60 * Math.sin(j * 5 + T * 8), y * 0.5, fx + solto * 34 * Math.sin(j * 7), y); x.stroke() }
    if (p.iv > 0.3) { fio(p.ix, chao - p.iy - hb * p.is * 0.97, 1); fio(p.ix - hb * 0.1 * p.is, chao - p.iy - hb * p.is * 0.72, 2); fio(p.ix + hb * 0.09 * p.is, chao - p.iy - hb * p.is * 0.72, 3) }
    if (p.cv > 0.3) { fio(p.cx, chao - p.cy - hb * p.cs * 0.9, 4); fio(p.cx - hb * 0.09 * p.cs, chao - p.cy - hb * p.cs * 0.64, 5); fio(p.cx + hb * 0.1 * p.cs, chao - p.cy - hb * p.cs * 0.64, 6) }
    if (p.pv > 0.3) { fio(p.px - hb * 0.18, chao - hb * 0.96, 1); fio(p.px + hb * 0.21, chao - hb * 0.88, 4); fio(p.px - hb * 0.3, chao - hb * 0.7, 2); fio(p.px + hb * 0.32, chao - hb * 0.66, 6) }
  }
  irmaECacula(x, a, p, q, chao, T)
  par(x, a, p, q, chao, T)
  x.restore()
  // luz: penumbra geral com um foco em quem importa
  if (p.foco > 0.01) { const g = x.createRadialGradient(p.focox, chao - hb * 0.55 - sobe, hb * 0.32, p.focox, chao - hb * 0.5 - sobe, hb * 1.15); g.addColorStop(0, 'rgba(24,14,16,0)'); g.addColorStop(1, `rgba(24,14,16,${0.5 * p.foco})`); x.fillStyle = g; x.fillRect(0, 0, W, H) }
  if (p.frio > 0.01) { x.save(); x.globalCompositeOperation = 'saturation'; x.globalAlpha = 0.82 * p.frio; x.fillStyle = '#808080'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.7 * p.frio; x.fillStyle = '#a7a5b4'; x.fillRect(0, 0, W, H); x.restore() }
  if (p.luz < 0.99) { x.fillStyle = `rgba(6,4,6,${1 - p.luz})`; x.fillRect(0, 0, W, H) }
  // o vermelho do golpe, fora da penumbra fria
  if (p.racha > 0.01 && p.abre < 0.9) { x.save(); cam(1); const g = x.createRadialGradient(cx, chao, 0, cx, chao, W * 0.5 * p.racha + 1); g.addColorStop(0, `rgba(196,28,40,${0.5 * (1 - p.abre)})`); g.addColorStop(1, 'rgba(196,28,40,0)'); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(-W * 0.1, -H * 0.1, W * 1.2, H * 1.3); x.restore() }
  // boca de cena: viga, panos e sanefa, em primeiro plano
  x.save(); x.translate(tx * 0.5, ty * 0.5 - sobe * 1.05); const zz = 1 + (p.zoom - 1) * 0.5; x.translate(cx, H * 0.45); x.scale(zz, zz); x.translate(-cx, -H * 0.45)
  x.translate(0, H * 0.052)
  const S = PECAS['sanefa'], ks = retrato ? (W * 1.02) / 645 * 1.25 : (W * 1.04) / S.w, alt = S.h * ks
  if (p.asas > 0.02 && H >= 520) { const vy = retrato ? alt * 0.62 : Math.min(alt * 0.62, H * 0.155 - alt * 0.34), vh = Math.max(20, H * 0.05); x.fillStyle = '#4a3a30'; x.fillRect(-W * 0.1, 0, W * 1.2, vy + vh); x.strokeStyle = 'rgba(28,18,14,.8)'; x.lineWidth = 1.4; for (const yy of [vy + vh, vy + vh - 4, vy + vh * 0.55]) { x.beginPath(); x.moveTo(-W * 0.1, yy); x.lineTo(W * 1.1, yy); x.stroke() } }
  const yb = Math.min(H + 30, chao + (retrato ? H * 0.055 : H * 0.075))
  x.save(); x.translate(0, -H * 0.052); cortina(x, q, p, T, yb); x.restore()
  // celular deitado: só a franja aparece, para não cobrir os rostos
  x.drawImage(a.peca['sanefa'], cx - (S.w * ks) / 2, H < 520 ? H * 0.14 - alt : retrato ? -2 : Math.min(-2, H * 0.155 - alt), S.w * ks, alt)
  x.restore()
  // ribalta: a luz sobe do chão sobre o pano fechado e escapa pela fresta
  if (p.cortina < 0.98) { const fr = 1 - p.cortina; const g = x.createRadialGradient(cx, yb, 0, cx, yb, H * 0.7); g.addColorStop(0, `rgba(255,214,150,${0.3 * p.luz * fr})`); g.addColorStop(1, 'rgba(255,214,150,0)'); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, 0, W, H); if (p.cortina < 0.3) { x.fillStyle = `rgba(255,236,200,${0.5 * p.luz * (1 - p.cortina / 0.3)})`; x.fillRect(cx - 1.2, alt * 0.8, 2.4, yb - alt * 0.8) } x.globalCompositeOperation = 'source-over' }
  // a mão com a tesoura
  if (p.ty > -1.2) { x.save(); x.translate(tx, ty - sobe); tesoura(x, a, cx, chao + H * 0.03 + p.ty * chao, tam, p.tab, p.tr); x.restore() }
  if (p.clarao > 0.02) { const g = x.createRadialGradient(cx, chao, 0, cx, chao, W * 0.55); g.addColorStop(0, `rgba(255,240,230,${0.8 * p.clarao})`); g.addColorStop(0.3, `rgba(210,40,50,${0.5 * p.clarao})`); g.addColorStop(1, 'rgba(120,10,20,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H) }
  // lascas de papel do golpe
  if (p.racha > 0 && p.abre < 0.5 && p.desce < 0.1) { const d = p.corte; for (let i = 0; i < 14; i++) { const an = -0.3 - acaso(i) * 2.5, v = (0.12 + acaso(i + 9) * 0.26) * Math.min(W, H), px = cx + Math.cos(an) * v * d, py = chao + Math.sin(an) * v * d + 200 * d * d * acaso(i + 4); x.save(); x.globalAlpha *= 1 - lim(p.abre * 4.4); x.translate(px, py); x.rotate(d * (4 + i)); x.fillStyle = i % 4 ? '#efe6d4' : '#a32530'; const s = 4 + acaso(i + 2) * 6; x.beginPath(); x.moveTo(-s, -s * 0.4); x.lineTo(s, -s * 0.5); x.lineTo(s * 0.5, s * 0.6); x.fill(); x.restore() } }
  x.restore()
}

function irmaECacula(x: Ctx, a: Arte, p: Pose, q: Quadro, chao: number, T: number) {
  if (p.is > p.cs) { cacula(x, a, p, q, chao, T); irma(x, a, p, q, chao, T) } else { irma(x, a, p, q, chao, T); cacula(x, a, p, q, chao, T) }
}

const FENDA: [number, number][] = [[-0.5, 0], [-0.3, 0.05], [-0.2, 0], [0, 0.04], [0.22, 0], [0.34, 0.04], [0.5, 0], [0.3, 0.3], [0.36, 0.42], [0.14, 0.58], [0.18, 0.72], [0.02, 1], [-0.06, 0.74], [-0.2, 0.64], [-0.16, 0.46], [-0.36, 0.3]]
function abismo(x: Ctx, a: Arte, p: Pose, q: Quadro, T: number, tx: number, ty: number) {
  const { W, H, retrato, chao } = q, cx = W / 2, al = p.abismo, morte = p.mrel + p.mcor > 0.02
  x.save(); x.globalAlpha = al; x.fillStyle = '#070608'; x.fillRect(0, p.teatro > 0.5 ? (1 - p.desce) * H * 1.12 + H * 0.0 : 0, W, H * 1.2)
  // a Morte fica num plano próprio; a câmera pode chegar até o relógio dela
  const sm = (retrato ? H * 0.69 : H < 520 ? H * 0.62 : H * 0.79) / 717, mx = cx + (retrato ? W * 0.2 : W * 0.15) + p.mx * W, my = chao + H * (retrato ? 0.045 : 0.09)
  const rx = mx + (204 - 262) * sm, ry = my - (717 - 354) * sm, comp = 62 * sm, rr = 21 * sm
  const alvo: [number, number] = [mix(cx, rx, p.foco), mix(H * 0.5, ry + comp + rr, p.foco)]
  x.translate(cx + tx, mix(H * 0.5, H * 0.43, p.foco) + ty); x.scale(p.zoom, p.zoom); x.translate(-alvo[0], -alvo[1])
  const fl = retrato ? W * 0.5 : W * 0.3, fh = H * (retrato ? 0.2 : 0.23) * mix(0.5, 1, p.fenda)
  if (p.fenda > 0.01) {
    // cone de luz que desce da fenda até o fundo
    const y0 = H * 0.075, larg = retrato ? W * 0.5 : W * 0.3
    for (let i = 0; i < 6; i++) { const f = 1.25 - i * 0.17, g = x.createLinearGradient(0, y0, 0, chao + 20); g.addColorStop(0, `rgba(244,226,190,${0.085 * p.fenda})`); g.addColorStop(0.6, `rgba(244,226,190,${0.04 * p.fenda})`); g.addColorStop(1, 'rgba(244,226,190,0)'); x.fillStyle = g; linha(x, [[cx - fl * 0.34 * p.fenda * (0.7 + f * 0.3), y0], [cx + fl * 0.34 * p.fenda * (0.7 + f * 0.3), y0], [cx + larg * f, chao + 16], [cx - larg * f, chao + 16]], true); x.fill() }
    x.fillStyle = '#f3e6c8'; linha(x, FENDA.map(([u, v]) => [cx + u * fl * p.fenda, H * 0.07 + v * fh]), true); x.fill(); x.strokeStyle = '#fffaf0'; x.lineWidth = 3; x.stroke(); x.strokeStyle = 'rgba(120,24,30,.9)'; x.lineWidth = 1.2; x.stroke()
  }
  // o fundo: chão de papel rasgado, só insinuado pela luz
  if (p.queda < 0.95) { const f = 1 - p.queda; const g = x.createRadialGradient(cx, chao + 6, 0, cx, chao + 6, W * (retrato ? 0.62 : 0.4)); g.addColorStop(0, `rgba(196,180,150,${0.3 * f * mix(0.35, 1, p.fenda) + 0.05 * f})`); g.addColorStop(1, 'rgba(120,110,100,0)'); x.save(); x.translate(0, chao + 6); x.scale(1, 0.17); x.translate(0, -chao - 6); x.fillStyle = g; x.fillRect(-W, chao - W * 2, W * 3, W * 4); x.restore() }
  // riscos e pedaços do cenário caindo junto
  if (p.queda > 0.02) for (let i = 0; i < 26; i++) { const v = 0.7 + acaso(i) * 1.3, y = H * 1.15 - ((T * v * 0.9 + acaso(i + 5)) % 1) * H * 1.4, X = acaso(i + 11) * W; if (i < 16) { x.strokeStyle = `rgba(240,228,204,${0.24 * p.queda})`; x.lineWidth = 1; x.beginPath(); x.moveTo(X, y); x.lineTo(X, y + 40 + 90 * acaso(i + 3)); x.stroke() } else { x.save(); x.translate(X, y); x.rotate(T * (1 + acaso(i)) * (i % 2 ? 2 : -2)); x.globalAlpha = al * p.queda * 0.9; x.fillStyle = ['#8b9f8c', '#9d8d63', '#e9c9a8', '#8a3a30'][i % 4]; const s = 7 + acaso(i + 7) * 12; linha(x, [[-s, -s * 0.5], [s * 0.7, -s * 0.7], [s, s * 0.2], [-s * 0.2, s * 0.6]], true); x.fill(); x.strokeStyle = TINTA; x.lineWidth = 1.2; x.stroke(); x.restore() } }
  if (morte) {
    const mg = x.createRadialGradient(mx - 20, H * 0.4, 0, mx - 20, H * 0.4, H * 0.5); mg.addColorStop(0, `rgba(214,196,158,${0.2 * p.mcor})`); mg.addColorStop(1, 'rgba(214,196,158,0)'); x.fillStyle = mg; x.fillRect(0, -H * 0.2, W, H * 1.3)
    x.save(); x.translate(mx, my + Math.sin(T * 0.9) * 2); x.scale(sm, sm); x.rotate(Math.sin(T * 0.6) * 0.4 * RAD); x.translate(-262, -717)
    x.globalAlpha = al * p.mcor; pec(x, a, 'morte-corpo', 0, 0, false)
    x.globalAlpha = al * p.mcor; pec(x, a, 'morte-braco', -p.mbr + Math.sin(T * 1.1) * 0.8, 0, false)
    x.globalAlpha = al * p.mcab; pec(x, a, 'morte-cabeca', -p.minc + Math.sin(T * 0.8 + 1) * 0.8, 0, false); x.restore()
    if (p.mcor > 0.1) { x.globalAlpha = al * p.mcor; const bg = x.createLinearGradient(0, my - H * 0.16, 0, my); bg.addColorStop(0, 'rgba(7,6,8,0)'); bg.addColorStop(1, 'rgba(7,6,8,1)'); x.fillStyle = bg; x.fillRect(-W, my - H * 0.16, W * 3, H * 0.5) }
    x.globalAlpha = al * p.mrel; const gg = x.createRadialGradient(rx, ry + comp + rr, 0, rx, ry + comp + rr, rr * 5); gg.addColorStop(0, 'rgba(255,220,150,.42)'); gg.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = gg; x.fillRect(rx - rr * 5, ry - rr * 4, rr * 10, rr * 14)
    relogio(x, rx, ry, comp, Math.sin(T * 2.2) * p.mpen, rr, p.mtempo)
    if (p.palma > 0.01) { x.globalAlpha = al; chamaPalma(x, mx + (32 - 262) * sm, my - (717 - 262) * sm, p.palma * sm * 1.1, T) }
    x.globalAlpha = al
  }
  const cai = p.impacto <= 0
  if (!cai) { x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.ellipse(p.ax, chao + 4, q.hq * 0.56, 7, 0, 0, 7); x.ellipse(p.bx, chao + 4, q.hq * 0.54, 7, 0, 0, 7); x.fill() }
  if (p.fogo > 0.01 && p.borda < 0.5) { fogo(x, W, chao + 8, H * 0.36 * p.fogo, T, 0.9); const g = x.createLinearGradient(0, chao, 0, H); g.addColorStop(0, `rgba(255,120,30,${0.5 * p.fogo})`); g.addColorStop(0.25, `rgba(120,30,12,${0.5 * p.fogo})`); g.addColorStop(1, 'rgba(20,6,6,0)'); x.fillStyle = '#120807'; x.beginPath(); x.moveTo(-W * 0.2, H * 1.2); for (let i = 0; i <= 33; i++) x.lineTo(-W * 0.2 + (i / 33) * W * 1.4, chao + 5 + BEIRA[(i * 7) % 34] * 0.8); x.lineTo(W * 1.2, H * 1.2); x.closePath(); x.fill(); x.fillStyle = g; x.fill(); x.strokeStyle = `rgba(255,190,110,${0.7 * p.fogo})`; x.lineWidth = 1.4; x.stroke() }
  if (p.teatro < 0.5) dupla(x, a, p, q, T)
  // poeira do baque
  if (p.impacto > 0 && p.impacto < 1.6) for (let i = 0; i < 22; i++) { const k = p.impacto / 1.6, l = i % 2 ? 1 : -1, o = cx + l * q.hq * 0.55, d = sai(k) * q.hq * (0.2 + acaso(i) * 0.75); x.fillStyle = `rgba(214,200,170,${0.3 * (1 - k)})`; x.beginPath(); x.arc(o + (acaso(i + 3) - 0.5) * 2 * d, chao - acaso(i + 8) * d * 0.5, (3 + acaso(i + 5) * 9) * (0.5 + k), 0, 7); x.fill() }
  if (p.fogo > 0.01 && p.borda < 0.5) brasas(x, W, H, T, p.fogo)
  x.restore()
  if (p.luz < 0.99 && !morte) { x.fillStyle = `rgba(4,3,5,${0.72 * (1 - p.luz) * al})`; x.fillRect(0, 0, W, H) }
}
const sai = (k: number) => 1 - (1 - k) ** 3
function brasas(x: Ctx, W: number, H: number, T: number, f: number) { for (let i = 0; i < 30; i++) { const v = 0.1 + acaso(i) * 0.16, k = (T * v + acaso(i + 4)) % 1, X = acaso(i + 9) * W + Math.sin(T * 1.4 + i) * 16; x.fillStyle = i % 3 ? `rgba(255,170,70,${f * (1 - k)})` : `rgba(255,232,170,${f * (1 - k)})`; x.beginPath(); x.arc(X, H * 0.98 - k * H * 0.95, 1 + acaso(i + 2) * 1.7, 0, 7); x.fill() } }

/** Mão agarrada na beira: dorso, quatro dedos dobrados sobre o papel e o punho da manga. */
function maoBorda(x: Ctx, cx: number, y: number, e: number, k: number, lado: number, desliza = 0) {
  if (k < 0.02) return
  // sobe por trás do papel, passa da beira e bate por cima
  const atras = k < 0.6, dy = atras ? mix(70, -40, k / 0.6) : mix(-40, 0, (k - 0.6) / 0.4)
  x.save(); if (atras) { x.beginPath(); x.rect(cx - 90 * e, y - 200 * e, 180 * e, 200 * e); x.clip() }
  x.translate(cx, y + (dy + desliza * 17) * e); x.scale(e * lado, e); x.rotate(0.1 - (atras ? 0.25 : 0))
  // dedos de comprimentos e ângulos diferentes, dobrados na falange
  const dedos = [[-14, 22, 7, -4], [-4.6, 28, 7.4, -1.2], [4.9, 27, 7.2, 1.2], [13.6, 21, 6.4, 4]]
  const forma = (acao: () => void) => {
    // antebraço que some atrás da beira, punho fino e dorso com nós
    x.beginPath(); x.moveTo(-17, 5); x.bezierCurveTo(-19, -5, -15, -13, -10, -17); x.quadraticCurveTo(-7, -22, 0, -22); x.quadraticCurveTo(7, -22, 11, -17); x.bezierCurveTo(16, -12, 18, -4, 16.5, 5); x.closePath(); acao()
    dedos.forEach(([dx, c, w, ab]) => { x.beginPath(); x.moveTo(dx - w * 0.55, -7); x.bezierCurveTo(dx - w * 0.75, -1, dx - w * 0.62 + ab * 0.4, c * 0.34, dx - w * 0.5 + ab * 0.55, c * 0.48); x.quadraticCurveTo(dx - w * 0.52 + ab * 0.8, c * 0.75, dx - w * 0.28 + ab, c - 2); x.quadraticCurveTo(dx + ab, c + 3, dx + w * 0.3 + ab, c - 2); x.quadraticCurveTo(dx + w * 0.55 + ab * 0.8, c * 0.75, dx + w * 0.56 + ab * 0.55, c * 0.48); x.bezierCurveTo(dx + w * 0.64 + ab * 0.4, c * 0.34, dx + w * 0.75, -1, dx + w * 0.55, -7); x.closePath(); acao() })
    x.beginPath(); x.moveTo(-14, -9); x.bezierCurveTo(-23, -7, -31, 1, -33, 10); x.quadraticCurveTo(-33, 16, -28, 14); x.bezierCurveTo(-23, 8, -18, 7, -12, 5); x.closePath(); acao()
  }
  x.lineJoin = 'round'; x.strokeStyle = '#ffb765'; x.lineWidth = 2.6; forma(() => x.stroke()); x.fillStyle = '#120c0c'; forma(() => x.fill())
  // só o que a luz de trás deixa ver: vãos entre os dedos, nós e o franzido do punho
  x.lineCap = 'round'; x.strokeStyle = 'rgba(224,130,60,.62)'; x.lineWidth = 1; x.beginPath(); for (const [a0, b0] of [[-9.4, -2.6], [0.1, 0], [9.4, 2.4]]) { x.moveTo(a0, -3); x.quadraticCurveTo(a0 + b0 * 0.3, 8, a0 + b0, 15) } x.stroke()
  x.strokeStyle = 'rgba(224,130,60,.45)'; x.beginPath(); dedos.forEach(([dx, c, , ab]) => { x.moveTo(dx - 2.3 + ab * 0.5, c * 0.44); x.quadraticCurveTo(dx + ab * 0.5, c * 0.44 + 2, dx + 2.3 + ab * 0.5, c * 0.44); x.moveTo(dx - 2, -6); x.quadraticCurveTo(dx, -8.4, dx + 2, -6) }); x.stroke()
  x.restore()
}
export const BEIRA: number[] = Array.from({ length: 34 }, (_, i) => (acaso(i * 3 + 1) - 0.5) * 9)
function subida(x: Ctx, a: Arte, p: Pose, q: Quadro, T: number, tx: number, ty: number) {
  const { W, H, retrato } = q, cx = W / 2, yb = H * (retrato ? 0.66 : H < 520 ? 0.6 : 0.7 - 0.07 * lim((p.zoom - 1) / 0.5)), hm = Math.min(H * (H < 520 ? 0.5 : 0.56), (yb - 64) / 1.06)
  x.save(); x.globalAlpha = p.borda; x.fillStyle = '#0a0607'; x.fillRect(0, 0, W, H)
  x.translate(cx + tx, H * 0.6 + ty); x.scale(p.zoom, p.zoom); x.translate(-cx, -H * 0.6)
  const g = x.createRadialGradient(cx, yb, 0, cx, yb, H * 0.72); g.addColorStop(0, 'rgba(255,150,64,.8)'); g.addColorStop(0.35, 'rgba(196,62,24,.42)'); g.addColorStop(1, 'rgba(60,10,14,0)'); x.fillStyle = g; x.fillRect(-W * 0.1, -H * 0.1, W * 1.2, H)
  fogo(x, W, yb + 6, H * 0.62 * p.fogo, T, 0.8)
  silhueta(x, p, cx, yb, hm, T)
  // a beira de papel rasgado, em primeiro plano
  const n = BEIRA.length - 1, bx = (i: number) => -W * 0.1 + (i / n) * W * 1.2
  const faixa = (dy: number, amp: number) => { x.beginPath(); x.moveTo(-W * 0.1, H * 1.2); for (let i = 0; i <= n; i++) x.lineTo(bx(i), yb + dy + BEIRA[(i * (amp > 1 ? 5 : 1)) % 34] * amp); x.lineTo(W * 1.1, H * 1.2); x.closePath() }
  faixa(0, 1); x.fillStyle = '#ead9bb'; x.fill(); x.strokeStyle = '#ffce8c'; x.lineWidth = 1.6; x.stroke(); faixa(11, 1.25); x.fillStyle = '#7d1720'; x.fill(); faixa(17, 1.3); const gb = x.createLinearGradient(0, yb, 0, H); gb.addColorStop(0, '#241413'); gb.addColorStop(1, '#060405'); x.fillStyle = gb; x.fill(); x.strokeStyle = 'rgba(20,8,8,.8)'; x.lineWidth = 1.4; x.stroke()
  const em = hm / 400; maoBorda(x, cx - hm * 0.17, yb + 1, em, p.mao1, 1, p.escorr); maoBorda(x, cx + hm * 0.17, yb + 1, em, p.mao2, -1)
  brasas(x, W, H, T, 0.8)
  x.restore()
}
