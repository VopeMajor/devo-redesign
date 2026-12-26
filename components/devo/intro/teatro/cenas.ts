/*
 * A coreografia do teatro de papel (abertura): cada cena é uma função pura do tempo que devolve a pose
 * de tudo (bonecos, cortina, tesoura, chão, câmera). O motor mistura a pose atual com a nova ao avançar,
 * então tocar rápido nunca dá salto; no modo calmo só a pose final é usada.
 * Ângulos em graus; posições em px da tela; y dos bonecos = altura ACIMA do chão.
 */
import type { StageId } from '@/lib/devo/prologue-script'

/** Momento do impacto da tesoura (s desde o início do quadro `trip`). */
export const IMPACTO = 0.3

export const PADRAO = {
  // câmera e luz
  zoom: 1, camx: 0, camy: 0, desce: 0, luz: 1, foco: 0, focox: 0, frio: 0, treme: 0, vivo: 1,
  // cenário
  teatro: 1, cortina: 1, barra: 1, asas: 1, sol: 1, fios: 1, corte: 0,
  // a irmã (i) e o caçula (c): x, altura, giro, escala, virada do papel, cabeça, braço, pernas, agachar, sombra, aparece
  ix: 0, iy: 0, ir: 0, is: 1, iv: 1, ic: 0, ib: 0, ie: 0, id: 0, il: 0, iz: 0, ia: 1,
  cx: 0, cy: 0, cr: 0, cs: 1, cv: 1, cc: 0, cb: 0, ce: 0, cd: 0, cl: 0, cz: 0, ca: 1,
  // o par de mãos dadas
  px: 0, py: 0, pr: 0, ps: 1, pv: 0, pc: 0, pd: 0, p1: 0, p2: 0, p3: 0, p4: 0, pz: 0, susto: 0,
  // rostos: olhos abertos, sorriso (dela e dele) e para onde olham (irmã, caçula, par)
  olho: 1, riso: 0, riso2: 0, lix: 0, liy: 0, lcx: 0, lcy: 0, lpx: 0, lpy: 0,
  // tesoura
  ty: -1.2, tab: 6, tr: 0, sombra: 0,
  // o rasgo do palco
  racha: 0, abre: 0, clarao: 0,
  // o abismo
  abismo: 0, fenda: 0, queda: 0, impacto: 0,
  // a Morte
  mx: 0, mrel: 0, mcab: 0, mcor: 0, mbr: 36, minc: 0, mpen: 0, mtempo: 0, palma: 0, fogo: 0,
  // a subida
  borda: 0, mao1: 0, mao2: 0, escorr: 0, sobe: 0,
}
export type Pose = typeof PADRAO
export type Quadro = { W: number; H: number; retrato: boolean; chao: number; hb: number; k: number; hq: number }

export function medir(W: number, H: number): Quadro {
  const retrato = W < H * 0.9
  const baixo = H < 520
  const chao = H * (retrato ? 0.745 : baixo ? 0.69 : 0.8)
  const hb = Math.min(H * (retrato ? 0.46 : baixo ? 0.47 : 0.535), retrato ? W * 1.02 : W * 0.5)
  return { W, H, retrato, chao, hb, k: ((retrato ? 0.6 : 0.665) * H) / 450, hq: retrato ? W * 0.43 : H * 0.3 }
}

const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const seg = (t: number, ini: number, dur: number) => lim((t - ini) / dur)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const sai = (k: number) => 1 - (1 - k) ** 3
const entra = (k: number) => k * k
const vai = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2)
const mola = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2)
const RAD = Math.PI / 180

/** Passos com o pé fixo no chão: o corpo avança o que a perna de apoio varre. */
function andar(t: number, de: number, ate: number, perna: number, passo = 0.38) {
  const A = 20 * RAD
  const total = Math.abs(ate - de)
  const n = Math.max(2, Math.round(total / (2 * perna * Math.sin(A))))
  const f = lim(t / (n * passo)) * n
  const i = Math.min(n - 1, Math.floor(f))
  const u = f - i
  const fim = f >= n
  // o primeiro e o último passo abrem e fecham as pernas (metade do arco)
  const ang = A * Math.cos(Math.PI * u) * (i === 0 ? mix(0.35, 1, u) : i === n - 1 ? mix(1, 0, u) : 1)
  const s = i % 2 ? -1 : 1
  const x = de + (ate - de) * ((i + (1 - Math.cos(Math.PI * u)) / 2) / n)
  const g = fim ? 0 : ang / RAD
  return { x: fim ? ate : x, a: s * g * Math.sign(ate - de || 1) * -1, b: s * g * Math.sign(ate - de || 1), y: fim ? 0 : -perna * (1 - Math.cos(ang)), bal: fim ? 0 : Math.sin(Math.PI * f) , dur: n * passo }
}

/** Deitados no fundo do abismo: cabeças para o meio, as mãos quase se tocando. */
function deitados(q: Quadro, meio: number): Partial<Pose> {
  const e = q.hq / q.hb
  return {
    ix: meio - q.hq * 1.13, iy: q.hq * 0.13, ir: 88, is: e, ic: 14, ib: -158, ie: -5, id: 9, iz: 0.76,
    cx: meio + q.hq * 1.08, cy: q.hq * 0.11, cr: -87, cs: e, cc: -12, cb: 164, ce: 7, cd: -6, cz: 0.76, olho: 0,
  }
}

export function cena(stage: StageId, passo: number, t: number, q: Quadro): Pose {
  const { W, H, retrato, hb } = q
  const meio = W / 2
  const perna = hb * 0.285
  const p: Pose = { ...PADRAO }
  const XI = retrato ? W * 0.31 : meio - hb * 0.42
  const XC = retrato ? W * 0.71 : meio + hb * 0.3
  p.ix = XI
  p.cx = XC
  p.px = meio
  p.focox = meio
  const vazio = () => { p.ix = -hb * 0.5; p.cx = -hb * 0.5 }

  if (stage === 'dark') {
    vazio(); p.cortina = p.barra = 0; p.luz = 0; p.asas = 0; p.sol = 0
    return p
  }
  if (stage === 'rumor') {
    vazio()
    const treme = t > 0.75 && t < 1 ? Math.sin(t * 60) * 0.006 : 0
    p.cortina = vai(seg(t, 1, 1.4)) + treme
    p.barra = vai(seg(t, 1.2, 1.5)) + treme * 2
    p.luz = mix(0.2, 1, sai(seg(t, 0.5, 1.7)))
    p.asas = sai(seg(t, 1.35, 1.2))
    p.sol = mola(seg(t, 1.9, 1.1))
    p.zoom = mix(1.05, 1, sai(seg(t, 0.6, 3)))
    return p
  }
  if (stage === 'kids') {
    const c = andar(t - 0.1, -hb * 0.35, XC, perna)
    const i = andar(t - 0.62, -hb * 0.4, XI, perna)
    p.cx = c.x; p.cy = c.y; p.ce = c.a; p.cd = c.b; p.cr = c.bal * 1.6; p.cb = c.bal * 16; p.cc = -c.bal * 2.4
    p.ix = i.x; p.iy = i.y; p.ie = i.a; p.id = i.b; p.ir = i.bal * 1.3; p.ib = i.bal * 13; p.ic = -i.bal * 2
    // ao chegar, ele se vira um pouco para ela
    p.cc += 4 * Math.sin(Math.PI * seg(t, i.dur + 0.7, 0.7))
    p.lix = 0.5; p.lcx = mix(0.3, -0.7, sai(seg(t, i.dur + 0.6, 0.25))) * (1 - 0.8 * seg(t, i.dur + 2, 0.3))
    p.zoom = mix(1, 1.03, seg(t, 0, 5))
    return p
  }
  if (stage === 'boy' || stage === 'girl') {
    const dele = stage === 'boy'
    const pulo = seg(t, 0.12, 0.34)
    const agacha = Math.sin(Math.PI * seg(t, 0, 0.24)) * 0.2 + Math.sin(Math.PI * seg(t, 0.44, 0.26)) * 0.16
    const frente = 1.14, tras = 0.9
    p.foco = sai(seg(t, 0.05, 0.6))
    if (dele) {
      p.cx = mix(XC, retrato ? W * 0.63 : meio + hb * 0.38, sai(pulo)); p.cy = Math.sin(Math.PI * pulo) * hb * 0.07; p.cl = agacha
      p.cs = mix(1, frente, sai(pulo)); p.cc = mix(0, -5, mola(seg(t, 0.55, 0.45))); p.cb = mix(0, 9, mola(seg(t, 0.6, 0.4)))
      p.is = mix(1, tras, sai(seg(t, 0.2, 0.55))); p.ix = mix(XI, retrato ? W * 0.21 : meio - hb * 0.62, sai(seg(t, 0.2, 0.55))); p.iz = 0.34 * seg(t, 0.1, 0.5)
      p.lix = 0.8; p.lcx = mix(-0.7, 0.05, sai(seg(t, 0.5, 0.2))); p.lcy = -0.15
      p.ie = 11 * Math.sin(Math.PI * seg(t, 0.2, 0.5)); p.id = -p.ie; p.ic = mix(0, 5, sai(seg(t, 0.6, 0.6)))
      p.focox = p.cx
    } else {
      p.ix = mix(retrato ? W * 0.21 : meio - hb * 0.62, retrato ? W * 0.36 : meio - hb * 0.4, sai(seg(t, 0.08, 0.6))); p.is = mix(tras, 1.12, sai(seg(t, 0.08, 0.6)))
      p.ie = 13 * Math.sin(Math.PI * seg(t, 0.08, 0.55)); p.id = -p.ie; p.iz = 0.34 * (1 - seg(t, 0, 0.4))
      p.cx = mix(retrato ? W * 0.63 : meio + hb * 0.38, retrato ? W * 0.8 : meio + hb * 0.5, sai(seg(t, 0.05, 0.5))); p.cs = mix(frente, 0.9, sai(seg(t, 0.05, 0.5))); p.cz = 0.34 * seg(t, 0.05, 0.5)
      p.ic = mix(0, 9, vai(seg(t, 0.6, 0.5))); p.ib = mix(0, -60, mola(seg(t, 0.95, 0.7))); p.ir = mix(0, 1.6, sai(seg(t, 0.9, 0.7)))
      p.cc = mix(0, -7, sai(seg(t, 1.5, 0.5)))
      // ela procura o olhar dele; ele desvia
      p.lix = 0.85; p.liy = 0.35 * seg(t, 0.6, 0.3); p.lcx = mix(-0.8, 0.8, sai(seg(t, 1.5, 0.2))); p.lcy = 0.3 * seg(t, 1.5, 0.2)
      p.focox = p.ix
    }
    p.zoom = mix(1.02, 1.07, seg(t, 0, 5)); p.camx = (p.focox - meio) * 0.16
    return p
  }

  // daqui em diante, o par de mãos dadas
  p.iv = p.cv = 0; p.pv = 1
  if (stage === 'hands') {
    const fecha = entra(seg(t, 0, 0.2))
    p.ix = mix(XI, meio - hb * 0.18, fecha); p.cx = mix(XC, meio + hb * 0.2, fecha); p.iv = p.cv = 1 - fecha
    p.pv = t < 0.2 ? 0 : mola(seg(t, 0.2, 0.32))
    const b = Math.sin(t * 1.9) * seg(t, 0.6, 1)
    // ele a olha de lado, e só então sorri de olhos fechados junto com ela
    p.riso = 1; p.lpx = -0.7 * seg(t, 0.7, 0.25); p.riso2 = vai(seg(t, 2.1, 0.35)) * (1 - vai(seg(t, 4.6, 0.3)))
    p.pr = b * 1.3; p.p1 = b * 3; p.p2 = -b * 3; p.p3 = -b * 3; p.p4 = b * 3
    p.pc = mix(0, 5, vai(seg(t, 0.9, 0.7))); p.pd = mix(0, -6, vai(seg(t, 1.1, 0.7)))
    const a = vai(seg(t, 0.4, 4.2)); p.zoom = mix(1.02, retrato ? 1.2 : 1.16, a); p.camy = mix(0, -hb * 0.1, a)
    return p
  }
  if (stage === 'omen') {
    p.frio = vai(seg(t, 0, passo ? 0.01 : 0.7)); p.fios = 1
    p.pc = 5; p.pd = -6
    if (!passo) {
      p.sombra = sai(seg(t, 0.5, 1.5)); p.luz = mix(1, 0.8, seg(t, 0, 0.8))
      p.riso = 1 - vai(seg(t, 1.5, 0.3)); p.lpx = -0.7 * (1 - seg(t, 0.5, 0.2)) + 0.12; p.lpy = mix(0, -0.75, sai(seg(t, 1.35, 0.25)))
      p.pd = mix(-6, 3, vai(seg(t, 1.5, 0.5))); p.pc = mix(5, -3, vai(seg(t, 1.8, 0.5)))
    } else {
      p.luz = 0.8; p.sombra = 1
      p.ty = mix(-0.75, -0.27, mola(seg(t, 0, 0.95))); p.tab = mix(4, 21, vai(seg(t, 0.75, 0.5))); p.tr = Math.sin(t * 1.3) * 1.6 * seg(t, 1, 0.8)
      p.susto = sai(seg(t, 0.78, 0.16)); p.lpx = 0.15; p.lpy = -0.9; const s = Math.sin(Math.PI * seg(t, 0.8, 0.28)); p.pr = s * 2; p.pc = -3 - 6 * s; p.pd = 3 + 6 * s
    }
    return p
  }
  if (stage === 'trip') {
    p.frio = 1; p.susto = 1; p.sombra = 1 - seg(t, 0.2, 0.1); p.lpx = 0.1; p.lpy = mix(-0.9, 0.95, sai(seg(t, 0.36, 0.12)))
    const desce = entra(seg(t, 0.18, 0.12))
    p.ty = mix(mix(-0.27, -0.36, sai(seg(t, 0, 0.18))), 0.0, desce); p.ty = mix(p.ty, -1.25, entra(seg(t, 0.44, 0.42)))
    p.tab = mix(mix(21, 27, seg(t, 0, 0.18)), 1, seg(t, 0.25, 0.05))
    const d = t - IMPACTO
    p.treme = d > 0 ? Math.exp(-d * 5) : 0; p.clarao = d > 0 ? Math.exp(-d * 9) : 0
    p.racha = sai(seg(d, 0, 0.24)); p.abre = 0.22 * entra(seg(d, 0.3, 1.1)); p.corte = sai(seg(d, 0, 0.5))
    const s = seg(d, 0.05, 0.4)
    p.pr = Math.sin(d * 13) * 3.2 * lim(d * 3) * (1 - 0.4 * seg(d, 0.6, 0.8)); p.py = -hb * 0.02 * sai(s)
    p.p1 = 14 * s; p.p2 = -10 * s; p.p3 = 12 * s; p.p4 = -15 * s; p.pc = -9 * s; p.pd = 9 * s
    p.zoom = mix(1, 1.05, sai(seg(d, 0, 0.3)))
    return p
  }
  const alvoY = retrato ? H * 0.22 : H * 0.17
  if (stage === 'fall') {
    p.frio = 1; p.susto = 1; p.racha = 1; p.lpy = mix(0.95, -0.7, sai(seg(t, 0.9, 0.3))); p.corte = 1; p.fios = 0
    p.abre = mix(0.22, 1, sai(seg(t, 0, 0.8)))
    const g = seg(t, 0.15, 0.95)
    p.desce = vai(seg(t, 0.3, 1.0)); p.abismo = seg(t, 0.5, 0.6)
    // cai com peso; a câmera alcança e o par fica no meio da tela, girando no vazio
    p.py = mix(0, alvoY, sai(seg(t, 0.75, 0.9))) - hb * 0.9 * Math.sin(Math.PI * g) * g
    p.ps = mix(1, (q.hq * (retrato ? 1.35 : 1.25)) / hb, vai(seg(t, 0.3, 1.1)))
    p.pr = mix(0, -28, entra(seg(t, 0.1, 0.9))) - 7 * Math.max(0, t - 1) * lim(3 - t + 1, 0, 1) + Math.sin(t * 1.7) * 5 * seg(t, 1, 1)
    p.p1 = 16 + Math.sin(t * 7) * 8; p.p2 = -14 + Math.sin(t * 6 + 1) * 8; p.p3 = 14 + Math.sin(t * 7 + 2) * 8; p.p4 = -18 + Math.sin(t * 6.4) * 8
    p.pc = -10; p.pd = 11; p.pz = 0.5 * seg(t, 0.8, 0.8); p.queda = seg(t, 0.6, 0.6); p.treme = 0.5 * (1 - seg(t, 0, 0.4))
    p.fenda = seg(t, 1, 0.5)
    return p
  }

  // ---- fora do teatro
  p.teatro = 0; p.desce = 1; p.pv = 0; p.fios = 0; p.vivo = 0; p.abismo = 1; p.iv = p.cv = 1
  const colo = retrato || stage === 'abyss' ? meio : W * 0.36
  const dd = deitados(q, colo)
  if (stage === 'abyss') {
    Object.assign(p, dd)
    p.fenda = passo ? 1 - vai(seg(t, 0.2, 2.6)) : 1
    p.luz = passo ? mix(1, 0.42, vai(seg(t, 0.2, 2.8))) : 1
    p.impacto = 9
    if (!passo) {
      // as mãos se soltam; cada um cai para o seu lado e bate no fundo
      const s = entra(seg(t, 0.2, 0.9)), c = entra(seg(t, 0.28, 0.9)), e = (q.hq * 1.12) / hb
      // posição pelo meio do corpo, para o giro não arrastar ninguém para fora da luz
      const corpo = (deX: number, ateX: number, deY: number, ateY: number, r0: number, r1: number, k: number, esc: number) => {
        const r = mix(r0, r1, vai(lim(k * 1.04))), h = (esc * hb) / 2, X = mix(deX, ateX, sai(k)), Y = mix(deY, ateY, k)
        return [X - Math.sin(r * RAD) * h, Y - Math.cos(r * RAD) * h, r]
      }
      p.is = mix(e, dd.is!, s); p.cs = mix(e, dd.cs!, c)
      const fi = corpo(meio - q.hq * 0.3, dd.ix! + (Math.sin(88 * RAD) * q.hq) / 2, alvoY + q.hq * 0.5, dd.iy! + (Math.cos(88 * RAD) * q.hq) / 2, -24, 88, s, p.is)
      const fc = corpo(meio + q.hq * 0.34, dd.cx! - (Math.sin(87 * RAD) * q.hq) / 2, alvoY * 1.05 + q.hq * 0.5, dd.cy! + (Math.cos(87 * RAD) * q.hq) / 2, 18, -87, c, p.cs)
      p.ix = fi[0]; p.iy = fi[1] + Math.sin(Math.PI * seg(t, 1.1, 0.26)) * q.hq * 0.07; p.ir = fi[2]
      p.cx = fc[0]; p.cy = fc[1] + Math.sin(Math.PI * seg(t, 1.18, 0.26)) * q.hq * 0.06; p.cr = fc[2]
      p.ib = mix(-120, -158, s) + Math.sin(t * 9) * 12 * (1 - s); p.ie = mix(22, -5, s); p.id = mix(-20, 9, s); p.ic = mix(-14, 14, s)
      p.cb = mix(110, 164, c) + Math.sin(t * 8) * 12 * (1 - c); p.ce = mix(-20, 7, c); p.cd = mix(24, -6, c); p.cc = mix(12, -12, c)
      p.iz = p.cz = mix(0.4, 0.76, seg(t, 0, 0.7)); p.queda = 1 - seg(t, 0.7, 0.4)
      p.impacto = Math.max(0, t - 1.1); p.treme = t > 1.1 ? 0.8 * Math.exp(-(t - 1.1) * 7) : 0
      p.zoom = mix(1, 1.05, vai(seg(t, 1.2, 3))); p.olho = 1 - seg(t, 1, 0.12)
    } else p.zoom = 1.05
    return p
  }
  if (stage === 'death' || stage === 'fire') {
    Object.assign(p, dd)
    p.impacto = 9; p.luz = 0.5; p.mrel = p.mcab = p.mcor = 1
    p.mtempo = t
    if (stage === 'fire') {
      p.mbr = 0; p.minc = 5; p.mtempo = 0; p.palma = mola(seg(t, 0.15, 0.6)); p.fogo = sai(seg(t, 0.75, 1.1)); p.zoom = mix(1.06, 1, sai(seg(t, 0.6, 1.4)))
      return p
    }
    p.mpen = 7
    if (passo === 0) {
      p.mrel = sai(seg(t, 0.15, 0.5)); p.mcab = vai(seg(t, 0.8, 0.9)); p.mcor = vai(seg(t, 1.2, 1.1)); p.mx = mix(0.1, 0, sai(seg(t, 0.3, 1.9))); p.mpen = mix(16, 7, seg(t, 0.2, 3))
    } else if (passo === 1) {
      p.minc = 7 * vai(seg(t, 0.1, 0.6)); p.mbr = mix(36, 0, mola(seg(t, 0.4, 0.95))) ; p.mbr = mix(p.mbr, p.mbr + 6 * Math.sin(Math.PI * seg(t, 0.15, 0.35)), 1)
    } else {
      p.mbr = 0; p.minc = 7; const z = vai(seg(t, 0, 1.3)); p.foco = z; p.zoom = mix(1, retrato ? 2.9 : 2.5, z); p.mpen = 7 * (1 - sai(seg(t, 0.6, 1.6)))
      p.mtempo = Math.min(t, 2.05)
    }
    return p
  }
  // ---- a subida
  p.abismo = 0; p.borda = 1; p.fogo = 0.34; p.ix = meio; p.is = (retrato ? H * 0.34 : H * 0.42) / hb; p.iz = 1; p.ca = 0; p.impacto = 9
  if (!passo) {
    p.fogo = mix(1, 0.34, vai(seg(t, 0, 0.9)))
    // a mão bate, escorrega e agarra; vem a segunda; a cabeça aparece no esforço
    p.mao1 = entra(seg(t, 0.3, 0.38)); p.escorr = Math.sin(Math.PI * seg(t, 0.95, 0.42)); p.mao2 = entra(seg(t, 1.28, 0.36))
    p.treme = (t > 0.68 ? 0.45 * Math.exp(-(t - 0.68) * 9) : 0) + (t > 1.64 ? 0.35 * Math.exp(-(t - 1.64) * 9) : 0)
    const f = vai(seg(t, 1.8, 0.55)) * 0.24 - Math.sin(Math.PI * seg(t, 2.4, 0.4)) * 0.04 + vai(seg(t, 2.7, 0.7)) * 0.16
    p.sobe = f; p.ir = Math.sin(t * 2.4) * 1.6 * seg(t, 2, 1); p.ic = 9; p.il = 1
    return p
  }
  p.mao1 = 1 - entra(seg(t, 0.55, 0.3)); p.mao2 = 1 - entra(seg(t, 0.75, 0.3))
  p.sobe = 0.4 + 0.27 * vai(seg(t, 0.05, 0.6)) + 0.33 * vai(seg(t, 0.75, 0.6))
  const ergue = vai(seg(t, 1.75, 1.3))
  p.il = 1 - ergue; p.ir = mix(7, 0, ergue) * seg(t, 0.2, 0.5); p.ic = mix(16, 0, vai(seg(t, 2.85, 0.7))); p.ib = mix(-18, 0, ergue)
  p.fogo = mix(0.34, 0.52, seg(t, 1.6, 2)); p.zoom = mix(1, 1.05, vai(seg(t, 1.6, 3)))
  return p
}

/** Peças grandes (cortina, bastidores) têm inércia: ao avançar rápido, levam mais tempo para assentar. */
export const LENTAS: (keyof Pose)[] = ['cortina', 'barra', 'asas', 'sol', 'frio', 'luz', 'fogo', 'zoom', 'camx', 'camy', 'mcor', 'mcab']
