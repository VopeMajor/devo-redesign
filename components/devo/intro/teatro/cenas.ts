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
  ix: 0, iy: 0, ir: 0, is: 1, iv: 1, ic: 0, ib: 0, io: 0, ie: 0, id: 0, il: 0, iz: 0, ia: 1,
  cx: 0, cy: 0, cr: 0, cs: 1, cv: 1, cc: 0, cb: 0, co: 0, ce: 0, cd: 0, cl: 0, cz: 0, ca: 1,
  // o par de mãos dadas
  px: 0, py: 0, pr: 0, ps: 1, pv: 0, pc: 0, pd: 0, p1: 0, p2: 0, p3: 0, p4: 0, pz: 0,
  // os dois soltos (a = ela, b = ele): meio do corpo, giro, escala, cabeça, braço de fora, pernas, sombra; mãos e vento
  solto: 0, ax: 0, ay: 0, ar: 0, ae: 1, ac: 0, a1o: -11, a1c: 6, ap: 0, aq: 0, az: 0, bx: 0, by: 0, br: 0, be: 1, bc: 0, b2o: 9, b2c: -5, bp: 0, bq: 0, bz: 0, sep: 0, mqy: 0.1, vento: 0, cinza: 0,
  // rostos: olhos abertos, sorriso (dela e dele) e para onde olham (irmã, caçula, par)
  olho: 1, riso: 0, riso2: 0, sustoa: 0, sustob: 0, cerra: 0, iolho: 1, iriso: 0, lix: 0, liy: 0, lcx: 0, lcy: 0, lax: 0, lay: 0, lbx: 0, lby: 0,
  // tesoura
  ty: -1.2, tab: 6, tr: 0, sombra: 0,
  // o rasgo do palco
  racha: 0, abre: 0, clarao: 0,
  // o abismo
  abismo: 0, fenda: 0, queda: 0, impacto: 0,
  // a Morte
  mx: 0, mrel: 0, mcab: 0, mcor: 0, mbr: 18, minc: 0, mpen: 0, mtempo: 0, palma: 0, fogo: 0,
  // a subida
  borda: 0, mao1: 0, mao2: 0, escorr: 0,
  // a silhueta (centésimos da altura dela): ombros, quadril, cabeça, joelhos, pés, pulsos e olho
  ssx: 0, ssy: -46, shx: 0, shy: -72, sca: 16, k1x: -5, k1y: -86, f1x: -5, f1y: -112, k2x: 5, k2y: -86, f2x: 5, f2y: -112, h1x: -17, h1y: 4, h2x: 17, h2y: 4, solho: 0,
}
export type Pose = typeof PADRAO
export type Quadro = { W: number; H: number; retrato: boolean; chao: number; hb: number; k: number; hq: number; d: number }

export function medir(W: number, H: number): Quadro {
  const retrato = W < H * 0.9
  const baixo = H < 520
  const chao = H * (retrato ? (H < 600 ? 0.7 : 0.745) : baixo ? 0.64 : 0.8)
  const hb = Math.min(H * (retrato ? 0.46 : baixo ? 0.47 : 0.535), retrato ? W * 1.02 : W * 0.5)
  return { W, H, retrato, chao, hb, k: ((retrato ? 0.6 : 0.665) * H) / 450, hq: retrato ? W * 0.43 : H * 0.3, d: 1 }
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

/** Deitados no fundo do abismo: cabeças para o meio, um braço estendido no chão, as mãos quase se tocando. */
function deitados(q: Quadro, meio: number): Partial<Pose> {
  const e = q.hq / q.hb
  return {
    solto: 1, ax: meio - q.hq * 0.54, ay: q.hq * 0.155, ar: 88, ae: e, ac: 9, a1o: -20, a1c: 34, ap: -3, aq: 4, az: 0.7,
    bx: meio + q.hq * 0.525, by: q.hq * 0.135, br: -87, be: e, bc: -8, b2o: 16, b2c: -30, bp: -4, bq: 3, bz: 0.7,
    sep: 0.05 * e, mqy: 0.045 * e, vento: 0, cinza: 0, olho: 0,
  }
}
/** A queda: caem de cabeça para o meio, presos pelas mãos; as mãos escorregam e eles se afastam ainda se procurando. */
function queda(q: Quadro, t: number, ondula = 1): Partial<Pose> {
  const { W, H, hb, retrato, chao } = q, meio = W / 2, g = hb / 706, k = vai(seg(t, 0.2, 1.05)), h = retrato ? W * 0.58 : H * 0.5, e = h / hb
  // no celular eles caem na diagonal, inteiros dentro da tela: ela mais alta, ele mais baixo
  const dx = retrato ? W * 0.205 : h * 0.45, afx = retrato ? 0 : h * 0.09, dy = retrato ? Math.min(H * 0.042, W * 0.1) : 0, afy = retrato ? H * 0.07 : h * 0.1, gira = retrato ? 7 : 0
  const solta = sai(seg(t, 1.7, 1.1)), o = Math.sin(t * 1.5) * ondula * seg(t, 1, 0.8)
  const alto = chao - H * (retrato ? 0.44 : 0.45), cai = seg(t, 0.1, 0.95), mergulho = hb * 0.7 * Math.sin(Math.PI * cai) * cai
  const ar = mix(0, 50 + gira, k) + 62 * solta + o * 4, br = mix(0, -54 - gira, k) - 66 * solta + o * 3
  const olha = (r: number, s: number) => [s * Math.cos(r * RAD), -s * Math.sin(r * RAD)] as const
  const la = olha(ar, 1), lb = olha(br, -1), f = seg(t, 0.7, 0.3)
  return {
    solto: 1, vento: seg(t, 0.35, 0.7), ae: mix(1, e, k), be: mix(1, e, k),
    ax: mix(meio - 120 * g, meio - dx, k) - solta * afx, ay: mix(350 * g, alto + dy + o * h * 0.03, k) - mergulho + solta * afy, ar,
    bx: mix(meio + 154 * g, meio + dx, k) + solta * afx, by: mix(330 * g, alto - h * 0.05 - dy - o * h * 0.03, k) - mergulho - solta * afy * 1.1, br,
    ac: mix(-9, -10, k) - 8 * solta, bc: 9 + 8 * solta, a1o: mix(-11, -84, k), a1c: mix(6, -30, k), b2o: mix(9, 122, k), b2c: mix(-5, 22, k),
    ap: mix(14, 16, k), aq: mix(-10, -9, k), bp: mix(12, 10, k), bq: mix(-15, -17, k), cinza: 1 - vai(seg(t, 0.4, 0.6)), az: mix(0.3, 0.1, k), bz: mix(0.3, 0.1, k),
    // as mãos: firmes, escorregam aos poucos e se abrem
    sep: 0.022 * vai(seg(t, 1.2, 0.5)) + 0.2 * solta, mqy: mix(0.1, 0.02, k),
    sustoa: 1, sustob: 1, lax: la[0] * f * 0.9, lay: mix(0.9, la[1] * 0.9, f), lbx: lb[0] * f * 0.9, lby: mix(0.9, lb[1] * 0.9, f),
  }
}

export function cena(stage: StageId, passo: number, t: number, q: Quadro): Pose {
  const { W, H, retrato, hb } = q
  const meio = W / 2
  const perna = hb * 0.285
  const p: Pose = { ...PADRAO }
  const XI = retrato ? W * 0.31 : meio - hb * 0.5
  const XC = retrato ? W * 0.71 : meio + hb * 0.36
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
    // os dois saem de trás da cortina, ele na frente; ninguém para antes de o outro chegar perto
    const borda = W * (retrato ? 0.02 : 0.06) - hb * 0.12
    const c = andar(t - 0.05, borda, XC, perna), i = andar(t - 0.5, borda - hb * 0.08, XI, perna), fim = Math.max(c.dur + 0.05, i.dur + 0.5)
    p.cx = c.x; p.cy = c.y; p.ce = c.a; p.cd = c.b; p.cr = c.bal * 1.6; p.cb = c.bal * 18; p.co = Math.abs(c.bal) * 10; p.cc = -c.bal * 2.4
    p.ix = i.x; p.iy = i.y; p.ie = i.a; p.id = i.b; p.ir = i.bal * 1.3; p.ib = i.bal * 13; p.ic = -i.bal * 2
    // quando os dois chegam, ele se vira um pouco para ela, e ela sorri de leve
    p.cc += 4 * Math.sin(Math.PI * seg(t, fim + 0.15, 0.7))
    p.lix = mix(0.5, 0.85, seg(t, fim, 0.3)); p.lcx = mix(0.3, -0.7, sai(seg(t, fim + 0.1, 0.25))) * (1 - 0.8 * seg(t, fim + 1.5, 0.3)); p.iriso = 0.5 * vai(seg(t, fim + 0.2, 0.5))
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
      p.cs = mix(1, frente, sai(pulo)); p.cc = mix(0, -5, mola(seg(t, 0.55, 0.45))); p.cb = mix(0, -10, mola(seg(t, 0.6, 0.4))); p.co = mix(0, 26, mola(seg(t, 0.6, 0.4)))
      p.is = mix(1, tras, sai(seg(t, 0.2, 0.55))); p.ix = mix(XI, retrato ? W * 0.21 : meio - hb * 0.62, sai(seg(t, 0.2, 0.55))); p.iz = 0.34 * seg(t, 0.1, 0.5)
      p.lix = 0.8; p.lcx = mix(-0.7, 0.05, sai(seg(t, 0.5, 0.2))); p.lcy = -0.15
      p.ie = 11 * Math.sin(Math.PI * seg(t, 0.2, 0.5)); p.id = -p.ie; p.ic = mix(0, 5, sai(seg(t, 0.6, 0.6)))
      p.iriso = 0.4; p.focox = p.cx
    } else {
      p.ix = mix(retrato ? W * 0.21 : meio - hb * 0.62, retrato ? W * 0.36 : meio - hb * 0.4, sai(seg(t, 0.08, 0.6))); p.is = mix(tras, 1.12, sai(seg(t, 0.08, 0.6)))
      p.ie = 13 * Math.sin(Math.PI * seg(t, 0.08, 0.55)); p.id = -p.ie; p.iz = 0.34 * (1 - seg(t, 0, 0.4))
      p.cx = mix(retrato ? W * 0.63 : meio + hb * 0.38, retrato ? W * 0.76 : meio + hb * 0.5, sai(seg(t, 0.05, 0.5))); p.cs = mix(frente, 0.9, sai(seg(t, 0.05, 0.5))); p.cz = 0.34 * seg(t, 0.05, 0.5)
      p.ic = mix(0, 9, vai(seg(t, 0.6, 0.5))); p.ib = mix(0, 64, mola(seg(t, 0.95, 0.7))); p.io = mix(0, 26, mola(seg(t, 1.05, 0.7))); p.ir = mix(0, 1.6, sai(seg(t, 0.9, 0.7)))
      p.cc = mix(0, -7, sai(seg(t, 1.5, 0.5)))
      // ela procura o olhar dele; ele desvia
      p.lix = 0.85; p.liy = 0.35 * seg(t, 0.6, 0.3); p.lcx = mix(-0.8, 0.8, sai(seg(t, 1.5, 0.2))); p.lcy = 0.3 * seg(t, 1.5, 0.2)
      // ternura: a pálpebra desce um pouco, o canto da boca sobe
      p.iolho = mix(1, 0.86, vai(seg(t, 0.7, 0.5))); p.iriso = mix(0.3, 0.75, vai(seg(t, 0.8, 0.6)))
      p.focox = p.ix
    }
    p.zoom = mix(1.02, 1.07, seg(t, 0, 5)); p.camx = (p.focox - meio) * 0.16
    return p
  }

  // daqui em diante, o par de mãos dadas
  p.iv = p.cv = 0; p.pv = 1; Object.assign(p, queda(q, 0), { solto: 0, vento: 0, sustoa: 0, sustob: 0, lax: 0, lay: 0, lbx: 0, lby: 0 })
  if (stage === 'hands') {
    const fecha = entra(seg(t, 0, 0.2))
    p.ix = mix(XI, meio - hb * 0.18, fecha); p.cx = mix(XC, meio + hb * 0.2, fecha); p.iv = p.cv = 1 - fecha
    p.pv = t < 0.2 ? 0 : mola(seg(t, 0.2, 0.32))
    const b = Math.sin(t * 1.9) * seg(t, 0.6, 1)
    // ele a olha de lado, e só então sorri de olhos fechados junto com ela
    p.riso = 1; p.lbx = -0.7 * seg(t, 0.7, 0.25); p.riso2 = vai(seg(t, 2.1, 0.35)) * (1 - vai(seg(t, 4.6, 0.3)))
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
      // ele percebe primeiro; ela abre os olhos depois, sentindo a mão dele apertar
      p.riso = 1 - vai(seg(t, 1.75, 0.25)); p.lbx = -0.7 * (1 - seg(t, 0.5, 0.2)); p.lby = mix(0, -0.8, sai(seg(t, 1.2, 0.2))); p.lax = 0.75 * (1 - seg(t, 2.3, 0.2)); p.lay = mix(0, -0.75, sai(seg(t, 2.3, 0.2))); p.cerra = 0.28 * seg(t, 1.3, 0.3)
      p.pd = mix(-6, 3, vai(seg(t, 1.5, 0.5))); p.pc = mix(5, -3, vai(seg(t, 1.8, 0.5)))
    } else {
      p.luz = 0.8; p.sombra = 1
      p.ty = mix(-0.75, -0.27, mola(seg(t, 0, 0.95))); p.tab = mix(4, 21, vai(seg(t, 0.75, 0.5))); p.tr = Math.sin(t * 1.3) * 1.6 * seg(t, 1, 0.8)
      p.sustoa = sai(seg(t, 0.76, 0.16)); p.cerra = mix(0.28, 1, sai(seg(t, 0.88, 0.16))); p.lby = -0.9; p.lax = 0.9 * seg(t, 1.5, 0.15); p.lay = mix(-0.9, -0.05, seg(t, 1.5, 0.15)); const s = Math.sin(Math.PI * seg(t, 0.8, 0.28)); p.pr = s * 2; p.pc = -3 - 6 * s; p.pd = 3 + 6 * s
    }
    return p
  }
  if (stage === 'trip') {
    p.frio = 1; p.sombra = 1 - seg(t, 0.2, 0.1); p.sustoa = 1; p.cerra = 1 - seg(t, 0.32, 0.08); p.sustob = sai(seg(t, 0.36, 0.12)); p.lax = 0.9 * (1 - seg(t, 0.36, 0.1)); p.lay = mix(-0.05, 0.95, sai(seg(t, 0.36, 0.12))); p.lby = mix(-0.9, 0.95, sai(seg(t, 0.46, 0.12)))
    const desce = entra(seg(t, 0.18, 0.12))
    p.ty = mix(mix(-0.27, -0.36, sai(seg(t, 0, 0.18))), 0.0, desce); p.ty = mix(p.ty, -1.25, entra(seg(t, 0.44, 0.42)))
    p.tab = mix(mix(21, 27, seg(t, 0, 0.18)), 1, seg(t, 0.25, 0.05))
    const d = t - IMPACTO
    p.treme = d > 0 ? Math.exp(-d * 5) : 0; p.clarao = d > 0 ? Math.exp(-d * 9) : 0
    p.racha = sai(seg(d, 0, 0.24)); p.abre = 0.22 * entra(seg(d, 0.3, 1.1)); p.corte = sai(seg(d, 0, 0.5))
    const s = seg(d, 0.05, 0.4)
    p.pr = Math.sin(d * 13) * 1.6 * lim(d * 3) * (1 - 0.4 * seg(d, 0.6, 0.8)); p.py = -hb * 0.02 * sai(s)
    p.p1 = 14 * s; p.p2 = -10 * s; p.p3 = 12 * s; p.p4 = -15 * s; p.pc = -9 * s; p.pd = 9 * s
    p.zoom = mix(1, 1.05, sai(seg(d, 0, 0.3)))
    return p
  }
  if (stage === 'fall') {
    p.pv = 0; p.frio = 1; p.racha = 1; p.corte = 1; p.fios = 0
    p.abre = mix(0.22, 1, sai(seg(t, 0, 0.8))); p.desce = vai(seg(t, 0.3, 1.0)); p.abismo = seg(t, 0.5, 0.6)
    Object.assign(p, queda(q, t))
    p.queda = seg(t, 0.6, 0.6); p.treme = 0.5 * (1 - seg(t, 0, 0.4))
    p.fenda = seg(t, 1, 0.5) * mix(1, 0.62, sai(seg(t, 1.6, 4)))
    return p
  }

  // ---- fora do teatro
  p.teatro = 0; p.desce = 1; p.pv = 0; p.fios = 0; p.vivo = 0; p.abismo = 1; p.iv = p.cv = 0
  const colo = retrato || stage === 'abyss' ? meio : W * 0.36
  const dd = deitados(q, colo)
  if (stage === 'abyss') {
    Object.assign(p, dd)
    p.fenda = passo ? 1 - vai(seg(t, 0.2, 2.6)) : 1
    p.luz = passo ? mix(1, 0.42, vai(seg(t, 0.2, 2.8))) : 1
    p.impacto = 9
    if (!passo) {
      // continuam de onde estavam, ainda se procurando, e batem no fundo
      const de = queda(q, 99, 0), s = entra(seg(t, 0.1, 0.98)), c = entra(seg(t, 0.16, 1.0))
      const vaiA: (keyof Pose)[] = ['ax', 'ay', 'ar', 'ae', 'ac', 'a1o', 'a1c', 'ap', 'aq', 'az', 'sep', 'mqy', 'vento'], vaiB: (keyof Pose)[] = ['bx', 'by', 'br', 'be', 'bc', 'b2o', 'b2c', 'bp', 'bq', 'bz']
      for (const n of vaiA) p[n] = mix(de[n]!, dd[n]!, s)
      for (const n of vaiB) p[n] = mix(de[n]!, dd[n]!, c)
      p.ay += Math.sin(Math.PI * seg(t, 1.08, 0.26)) * q.hq * 0.07; p.by += Math.sin(Math.PI * seg(t, 1.16, 0.26)) * q.hq * 0.06
      // os olhos só fecham depois do baque
      p.olho = 1 - vai(seg(t, 1.75, 0.55)); p.sustoa = p.sustob = 1 - seg(t, 1.12, 0.5); p.lax = 0.1; p.lay = -0.9; p.lbx = -0.1; p.lby = -0.9
      p.queda = 1 - seg(t, 0.7, 0.4); p.fenda = mix(0.62, 1, vai(seg(t, 0.8, 0.8)))
      p.impacto = Math.max(0, t - 1.08); p.treme = t > 1.08 ? 0.8 * Math.exp(-(t - 1.08) * 7) : 0
      p.zoom = mix(1, 1.05, vai(seg(t, 1.2, 3)))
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
      p.mrel = sai(seg(t, 0.15, 0.5)); p.mcab = vai(seg(t, 0.8, 0.9)); p.mcor = vai(seg(t, 1.2, 1.1)); p.mx = mix(0.14, 0, sai(seg(t, 0.3, 1.9))); p.mpen = mix(16, 7, seg(t, 0.2, 3))
    } else if (passo === 1) {
      p.minc = 7 * vai(seg(t, 0.1, 0.6)); p.mbr = mix(18, 0, mola(seg(t, 0.4, 0.95))) ; p.mbr = mix(p.mbr, p.mbr + 6 * Math.sin(Math.PI * seg(t, 0.15, 0.35)), 1)
    } else {
      p.mbr = 0; p.minc = 7; const z = vai(seg(t, 0, 1.3)); p.foco = z; p.zoom = mix(1, retrato ? 2.9 : 2.5, z); p.mpen = 7 * (1 - sai(seg(t, 0.6, 1.6)))
      p.mtempo = Math.min(t, 2.05)
    }
    return p
  }
  // ---- a subida
  p.abismo = 0; p.borda = 1; p.solto = 0; p.impacto = 9; p.fogo = 0.34
  const perto = retrato ? 1.4 : 1.8
  const quadros = (l: [number, number, Partial<Pose>][]) => { for (const [ini, dur, alvo] of l) { const k = vai(seg(t, ini, dur)); for (const n in alvo) { const i = n as keyof Pose; p[i] = mix(p[i], alvo[i]!, k) } } }
  const pendura: Partial<Pose> = { ssx: 1, ssy: 1, shx: 0, shy: -25, sca: 24, h1y: 6, h2y: 6, k1y: -50, f1y: -76, k2y: -50, f2y: -76 }
  if (!passo) {
    p.fogo = mix(1, 0.34, vai(seg(t, 0, 0.9)))
    // a mão bate, escorrega e agarra; vem a segunda; a cabeça aparece no esforço
    p.mao1 = entra(seg(t, 0.3, 0.38)); p.escorr = Math.sin(Math.PI * seg(t, 0.95, 0.42)); p.mao2 = entra(seg(t, 1.28, 0.36))
    p.treme = (t > 0.68 ? 0.45 * Math.exp(-(t - 0.68) * 9) : 0) + (t > 1.64 ? 0.35 * Math.exp(-(t - 1.64) * 9) : 0)
    quadros([[1.75, 0.6, { ...pendura, ssy: -9, shy: -35 }], [2.4, 0.3, { ssy: -13, sca: 30 }], [2.75, 0.75, pendura]])
    p.ssx += Math.sin(t * 2.4) * 0.8 * seg(t, 2, 1); p.zoom = mix(perto, perto * 0.8, vai(seg(t, 1.6, 1.8)))
    return p
  }
  Object.assign(p, pendura); p.mao1 = 1 - entra(seg(t, 1.16, 0.2)); p.mao2 = 1 - entra(seg(t, 1.28, 0.2))
  quadros([
    // os cotovelos esticam e o tronco sobe
    [0.05, 0.55, { ssx: 0, ssy: 29, shx: -1, shy: 3, sca: 30, k1x: -6, k1y: -20, f1x: -6, f1y: -44, k2x: 7, k2y: -14, f2x: 6, f2y: -38 }],
    // um joelho passa a beira; pausa
    [0.62, 0.32, { ssx: -4, ssy: 31, shx: -2, shy: 9, k2x: 15, k2y: 13, f2x: 10, f2y: 1 }],
    // agacha, já em cima
    [1.14, 0.42, { ssx: 4, ssy: 37, shx: -2, shy: 15, k1x: -11, k1y: 17, f1x: -8, f1y: 0, k2x: 13, k2y: 18, f2x: 9, f2y: 0, h1x: -10, h1y: 15, h2x: 17, h2y: 15 }],
    // levanta; a cabeça vem por último
    [1.6, 0.85, { ssx: 0, ssy: 70, shx: -0.5, shy: 47, k1x: -4.4, k1y: 24, f1x: -7, f1y: 0, k2x: 5, k2y: 24.5, f2x: 6.5, f2y: 0, h1x: -14.5, h1y: 41, h2x: 13.5, h2y: 40.5 }],
    [2.4, 0.6, { sca: -5 }],
  ])
  p.solho = sai(seg(t, 2.95, 0.3))
  p.fogo = mix(0.34, 0.5, seg(t, 1.4, 1.6)); p.zoom = mix(perto * 0.8, 1, vai(seg(t, 0.5, 2)))
  return p
}

/** Peças grandes (cortina, bastidores) têm inércia: ao avançar rápido, levam mais tempo para assentar. */
export const LENTAS: (keyof Pose)[] = ['cortina', 'barra', 'asas', 'sol', 'frio', 'luz', 'fogo', 'zoom', 'camx', 'camy', 'foco', 'mcor', 'mcab']
