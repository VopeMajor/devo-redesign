'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'

/*
 * A queda das crianças (ato I → "Com um simples acidente.").
 *
 * Um relógio só, do golpe até o escuro, atravessando os quadros `trip` (sem texto) e `fall`:
 *   0,24 s  a tesoura do teatro bate no palco e fura o chão; do furo saem rachaduras, no sentido do veio;
 *   0,5 s   as tábuas em volta quebram ao meio, uma a uma, do golpe para fora: vergam, pendem e caem;
 *   1,1 s   as que seguram as crianças estalam e cedem um pouco: elas balançam;
 *   1,72 s  essas também quebram, e as duas somem no buraco, atrás da beira da frente do palco.
 *
 * As tábuas que caem são recortes do próprio cenário (wallpaper.webp), então o traço é o mesmo.
 * O piso é pintado em `chao`, dentro do filtro do presságio; brasa das beiras e lascas em `luz`, fora dele.
 * Com prefers-reduced-motion cada quadro é uma imagem parada: rachado, e depois aberto e vazio.
 */

/** Momento do impacto da tesoura (ms desde o início do quadro `trip`): som, tranco e rachadura saem daqui. */
export const FALL_IMPACT_MS = 240
/** Momento em que as últimas tábuas cedem (ms). */
export const FALL_CEDE_MS = 1720

const BATE = FALL_IMPACT_MS / 1000
const CEDE = FALL_CEDE_MS / 1000
/** Altura do golpe da tesoura (topo, % do palco). */
const CUT_Y = 89

/* O piso no desenho do cenário (1376 × 768): juntas entre as tábuas, no fundo e na beira da frente do palco. */
const FUNDO = 551, FRENTE = 692
const JUNTAS: [number, number][] = [
  [470, 270], [510, 335], [555, 437.5], [594, 507.5], [625, 560], [655, 619], [684, 684], [722.5, 756.5], [756, 816.5], [792, 871.5], [825, 927.5], [860, 1015],
]
const MEIO = 6
/** Onde cada tábua quebra: [fundo, dobra, frente] em 0..1 do comprimento. */
const QUEBRA: [number, number, number][] = [
  [0.6, 0.72, 0.84], [0.42, 0.62, 0.82], [0.5, 0.7, 0.93], [0.24, 0.55, 0.88], [0.33, 0.62, 0.95], [0.12, 0.5, 0.91], [0.2, 0.58, 0.95], [0.3, 0.64, 0.9], [0.16, 0.52, 0.94], [0.46, 0.68, 0.86], [0.55, 0.7, 0.82],
]
/** Tábuas que ficam penduradas pelo fundo. */
const PENDURADAS = [2, 5, 8]

type P = [number, number]
const lim = (x: number) => Math.min(1, Math.max(0, x))
const seg = (t: number, a: number, d: number) => lim((t - a) / d)
const sai = (x: number) => 1 - (1 - x) ** 3
const acaso = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
const juntaX = (i: number, v: number) => JUNTAS[i][0] + (JUNTAS[i][1] - JUNTAS[i][0]) * v
const alt = (v: number) => FUNDO + (FRENTE - FUNDO) * v

/** Ponta quebrada de uma tábua, da junta esquerda à direita: grupos de farpas entre trechos quase lisos, no sentido do veio. */
function farpa(i: number, v: number, sem: number, forca = 1): P[] {
  const p = (g: number, w: number): P => { const y = lim(w), f = i === 0 ? 0.34 + 0.66 * g : i === QUEBRA.length - 1 ? 0.68 * g : g; return [juntaX(i, y) * (1 - f) + juntaX(i + 1, y) * f, alt(y)] }
  const ponta = i === 0 || i === QUEBRA.length - 1, L: P[] = [p(0, v + (acaso(i * 5 + sem) - 0.5) * 0.05 * forca)]
  let f = 0, k = 0
  while (f < 0.94) {
    const r = (n: number) => acaso(i * 37 + sem * 11 + k * 3 + n), liso = r(7) < (sem === 3 ? 0.5 : 0.25)
    const larg = Math.min(1 - f, ponta ? 0.3 + r(0) * 0.1 : liso ? 0.22 + r(0) * 0.2 : 0.08 + r(0) * 0.2)
    const longa = !liso && r(1) > 0.7, d = (longa ? (0.09 + r(2) * 0.07) * (sem === 3 ? 0.6 : 1) : liso ? 0.006 + r(2) * 0.01 : 0.02 + r(2) * 0.04) * forca * (ponta ? 0.5 : 1) * (sem === 1 || r(4) > 0.45 ? 1 : -1), bico = 0.12 + r(3) * 0.76
    L.push(p(f + larg * bico, v + d), p(f + larg * (bico + (1 - bico) * 0.55), v + d * 0.3 + (r(5) - 0.5) * 0.02), p(Math.min(1, f + larg), v + (r(6) - 0.5) * 0.04 * forca))
    f += larg; k++
  }
  return L
}
const TABUAS = QUEBRA.map(([a, m, f], i) => ({ i, a, m, f, atras: farpa(i, a, 1), dobra: farpa(i, m, 2, 0.9), frente: farpa(i, f, 3, 0.8) }))
const TINTA = '#20120d'
/** Lateral do buraco, do fundo para a frente: a madeira lasca ao longo da junta; nas pontas de fora, em degraus. */
function lateral(j: number, de: P, ate: P): P[] {
  if (j === 0 || j === JUNTAS.length - 1) {
    const s = j ? -1 : 1
    return [[0.2, 9], [0.27, -5], [0.46, 3], [0.52, 15], [0.72, 11], [0.8, -3]].map(([f, d], k) => [de[0] + (ate[0] - de[0]) * f + s * (d + acaso(k + j) * 3), de[1] + (ate[1] - de[1]) * f] as P)
  }
  const L: P[] = [], m = acaso(j * 17) * 0.1, lado = acaso(j * 3) > 0.5 ? 1 : -1
  // três lascas por lado, compridas no sentido da tábua: [começo, comprimento, fundura]
  const M: [number, number, number][] = [[0.2 + m, 0.09, 4 * lado], [0.42 + m, 0.27, 13 * -lado], [0.78 + m * 0.6, 0.15, 7 * lado]]
  for (let k = 1; k < 34; k++) {
    const v = k * 0.03, y = alt(v); if (y <= de[1] + 2 || y >= ate[1] - 2) continue
    const q = M.find(([a, c]) => v >= a && v < a + c), f = q ? (v - q[0]) / q[1] : 0
    L.push([juntaX(j, v) + (acaso(j * 29 + k * 7) - 0.5) * 1.6 + (q ? q[2] * (f < 0.75 ? f / 0.75 : (1 - f) / 0.25) : 0), y])
  }
  return L
}
/** O ponto do golpe, entre os pés das duas. */
const GOLPE: P = [juntaX(MEIO, 0.66), alt(0.66)]

/*
 * As rachaduras nascem todas no golpe: uma corre pela junta do meio, as outras vão de tábua em tábua,
 * andando um pouco no sentido do veio e atravessando em saltos curtos. Cada tábua quebra onde a rachadura passou.
 */
type Racha = { L: P[]; desde: number; dura: number; larg: number }
const RACHAS: Racha[] = []
for (const s of [-1, 1]) {
  RACHAS.push({ L: Array.from({ length: 9 }, (_, k) => { const v = 0.66 + s * (k / 8) * (s < 0 ? 0.56 : 0.3); return [juntaX(MEIO, v) + (k ? (acaso(k + 50 + s) - 0.5) * 6 : 0), alt(v)] as P }), desde: 0, dura: 0.2, larg: 3 })
  for (const [n, desvio, larg] of [[5, 0, 3], [3, -0.24, 2]] as const) {
    let v = 0.66
    const L: P[] = [GOLPE]
    for (let k = 0; k < n; k++) {
      const i = s < 0 ? MEIO - 1 - k : MEIO + k; if (!TABUAS[i]) break
      const r = (q: number) => acaso(i * 13 + q + desvio * 40), alvo = lim(TABUAS[i].m + desvio * (0.5 + k * 0.3) + (r(1) - 0.5) * 0.06)
      const em = (f: number, w: number): P => { const g = s < 0 ? 1 - f : f; return [juntaX(i, w) * (1 - g) + juntaX(i + 1, w) * g, alt(w)] }
      const corre = v + (alvo - v) * 0.7
      L.push(em(0.14 + r(2) * 0.1, v + (corre - v) * 0.4), em(0.22 + r(3) * 0.12, corre), em(0.52 + r(4) * 0.1, corre + (r(5) - 0.5) * 0.05), em(0.6 + r(6) * 0.1, alvo), em(1, alvo + (r(7) - 0.5) * 0.02)); v = alvo
      if (r(8) > 0.4) { const [bx, bv] = [0.55 + r(9) * 0.2, alvo]; RACHAS.push({ L: [em(bx, bv), em(bx + 0.02, bv + 0.05), em(bx - 0.02, bv + 0.1 + r(10) * 0.07)], desde: 0.1 + k * 0.08, dura: 0.12, larg: 1.3 }) }
    }
    RACHAS.push({ L, desde: 0.03, dura: 0.09 * n, larg })
  }
}
for (const R of RACHAS) R.L = R.L.flatMap((p, k) => { const q = R.L[k + 1]; if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) < 9) return [p]; const j = (n: number) => (acaso(p[0] * 3 + p[1] + n) - 0.5) * 5; return [p, [p[0] + (q[0] - p[0]) * 0.3 + j(1), p[1] + (q[1] - p[1]) * 0.42 + j(2) * 0.6], [p[0] + (q[0] - p[0]) * 0.68 + j(3), p[1] + (q[1] - p[1]) * 0.58 + j(4) * 0.6]] as P[] })
const LASCAS = Array.from({ length: 66 }, (_, k) => ({ i: k % QUEBRA.length, r: acaso(k), s: acaso(k + 90), q: acaso(k + 200), t: 3 + 23 * acaso(k + 300) ** 2.6 }))
/** Cinco formas de lasca (comprimento 1): agulha, cunha, fibra curva, bloco e lasca partida. */
const FORMAS: P[][] = [
  [[-0.5, 0], [0.1, -0.05], [0.5, 0.01], [0.05, 0.05]],
  [[-0.5, -0.14], [0.1, -0.1], [0.5, 0.03], [-0.44, 0.13]],
  [[-0.5, 0.1], [-0.15, -0.05], [0.2, -0.07], [0.5, 0.06], [0.18, 0.02], [-0.16, 0.05]],
  [[-0.4, -0.2], [0.3, -0.24], [0.42, 0.06], [0.24, 0.2], [-0.36, 0.17]],
  [[-0.5, -0.06], [0.08, -0.13], [0.5, -0.1], [0.2, 0], [0.38, 0.1], [-0.42, 0.11]],
]

function traco(x: CanvasRenderingContext2D, L: P[], ida = true, primeiro = true) {
  const M = ida ? L : [...L].reverse()
  M.forEach(([a, b], k) => (k || !primeiro ? x.lineTo(a, b) : x.moveTo(a, b)))
}
/** Pedaço inicial de uma linha, de 0 a 1 do comprimento. */
function ate(L: P[], q: number): P[] {
  const D = L.slice(1).map(([a, b], k) => Math.hypot(a - L[k][0], b - L[k][1]))
  let falta = D.reduce((s, d) => s + d, 0) * q
  const O = [L[0]]
  for (let k = 0; k < D.length && falta > 0; k++) { const f = Math.min(1, falta / D[k]); O.push([L[k][0] + (L[k + 1][0] - L[k][0]) * f, L[k][1] + (L[k + 1][1] - L[k][1]) * f]); falta -= D[k] }
  return O
}
/** Linha que nasce grossa e morre num fio. */
function afina(x: CanvasRenderingContext2D, L: P[], larg: number, cor: string) {
  if (L.length < 2) return
  const w = (k: number) => 0.3 + larg * 0.5 * (1 - k / (L.length - 1)) * (0.75 + 0.5 * acaso(k + L.length))
  x.beginPath(); L.forEach(([a, b], k) => (k ? x.lineTo : x.moveTo).call(x, a - w(k), b - w(k) * 0.35)); [...L].reverse().forEach(([a, b], n) => { const k = L.length - 1 - n; x.lineTo(a + w(k), b + w(k) * 0.35) }); x.closePath(); x.fillStyle = cor; x.fill()
}

/** Quando cada tábua quebra: a cratera do golpe primeiro, depois para fora, atrás das rachaduras; as pisadas são as últimas. */
function horarios(pes: [number, number][], vPe: number) {
  return TABUAS.map(({ i, a, f }) => {
    const e = juntaX(i, vPe), d = juntaX(i + 1, vPe), pisada = vPe > a - 0.1 && vPe < f + 0.2 && pes.some(([p, q]) => q > e + 3 && p < d - 3)
    const longe = Math.abs(i + 0.5 - MEIO)
    return pisada ? { quando: CEDE + (i % 2) * 0.045, pisada } : { quando: BATE + 0.2 + longe * 0.14 + acaso(i + 5) * 0.08, pisada }
  })
}
type Hora = ReturnType<typeof horarios>[number]
const aberta = (h: Hora, t: number) => t >= h.quando

/** A cratera do golpe: um furo pequeno, com farpas viradas para dentro. */
const CRATERA: P[] = Array.from({ length: 15 }, (_, k) => { const a = ((k + acaso(k + 60) * 0.7) / 15) * Math.PI * 2, r = 0.62 + acaso(k + 400) * 0.42; return [GOLPE[0] + Math.cos(a) * 17 * r, GOLPE[1] + Math.sin(a) * 9 * r] })
const LEVANTA = [0, 2, 5, 7, 9, 12].map((k) => ({ k, h: 7 + acaso(k + 77) * 11 }))

function pintaChao(x: CanvasRenderingContext2D, parede: CanvasImageSource, H: Hora[], t: number, calmo: boolean) {
  const abertas = TABUAS.filter(({ i }) => aberta(H[i], t)), centro = aberta(H[MEIO], t) || aberta(H[MEIO - 1], t)
  x.lineJoin = 'round'; x.lineCap = 'round'
  // rachaduras, com um fio de madeira clara do lado da luz; sob os pés elas engrossam quando a tábua estala
  const estala = seg(t, BATE + 0.8, 0.12) + seg(t, BATE + 1.2, 0.1)
  for (const { L, desde, dura, larg } of RACHAS) {
    const q = seg(t, BATE + desde, dura); if (q <= 0) continue
    const M = ate(L, q), w = larg * (1 + 0.3 * estala)
    x.beginPath(); traco(x, M.map(([a, b]) => [a + w * 0.55, b - 0.4] as P)); x.strokeStyle = 'rgba(176,152,126,.65)'; x.lineWidth = 0.7; x.stroke()
    afina(x, M, w, TINTA)
  }
  if (!centro) {
    const q = 0.35 + 0.65 * sai(seg(t, BATE, 0.1)), C = CRATERA.map(([a, b]) => [GOLPE[0] + (a - GOLPE[0]) * q, GOLPE[1] + (b - GOLPE[1]) * q] as P)
    x.beginPath(); traco(x, C); x.closePath(); x.fillStyle = '#0b0405'; x.fill(); x.strokeStyle = TINTA; x.lineWidth = 1.2; x.stroke()
    for (const { k, h } of LEVANTA) {
      const [a, b] = C[k], [c, d] = C[(k + 1) % C.length], m: P = [(a + c) / 2 + (a - GOLPE[0]) * 0.35 * q, (b + d) / 2 - h * q]
      x.beginPath(); traco(x, [[a, b], m, [c, d]]); x.closePath(); x.fillStyle = '#b08d68'; x.fill(); x.lineWidth = 0.9; x.stroke()
      x.beginPath(); traco(x, [[(a + c) / 2, (b + d) / 2], m, [c, d]]); x.closePath(); x.fillStyle = '#5c4232'; x.fill()
    }
  }
  if (!abertas.length) return
  // o vão
  const vao = () => { x.beginPath(); for (const { i, atras, frente } of abertas) { const w = atras.length - 1, z = frente.length - 1; traco(x, atras); traco(x, lateral(i + 1, atras[w], frente[z]), true, false); traco(x, frente, false, false); traco(x, lateral(i, atras[0], frente[0]), false, false); x.closePath() } }
  // sombra do buraco no piso: mancha macia e, por cima, riscos soltos no sentido das tábuas
  for (const [w, o] of [[24, 0.09], [15, 0.1], [7, 0.12]]) { vao(); x.lineWidth = w; x.strokeStyle = `rgba(32,18,13,${o})`; x.stroke() }
  x.lineWidth = 0.9; x.strokeStyle = 'rgba(32,18,13,.5)'; x.beginPath()
  for (const { i, atras, frente } of abertas) for (const [L, s] of [[atras, -1], [frente, 1]] as const) {
    const incl = (JUNTAS[i][1] + JUNTAS[i + 1][1] - JUNTAS[i][0] - JUNTAS[i + 1][0]) / 2 / (FRENTE - FUNDO)
    for (let a = L[0][0] + 3, n = 0; a < L[L.length - 1][0] - 2; n++) {
      const q = acaso(i * 31 + n * 3 + s), k = L.findIndex(([b], m) => m > 0 && b >= a), c = L[k - 1], d = L[k]
      if (c && acaso(i * 7 + Math.floor(n / 3) + s) > 0.45) { const y = c[1] + ((d[1] - c[1]) * (a - c[0])) / (d[0] - c[0] || 1), h = 4 + 18 * q * q; x.moveTo(a, y); x.lineTo(a + s * h * incl, y + s * h) }
      a += 3 + 9 * acaso(i * 5 + n)
    }
  }
  x.stroke()
  vao(); x.fillStyle = '#0b0405'; x.fill(); x.lineWidth = 1.4; x.strokeStyle = '#0b0405'; x.stroke()
  x.save(); vao(); x.clip()
  const g = x.createLinearGradient(0, alt(0.1), 0, alt(0.95)); g.addColorStop(0, '#3b2118'); g.addColorStop(0.45, '#1a0b09'); g.addColorStop(0.8, '#070203'); x.fillStyle = g; x.fillRect(200, FUNDO, 900, 200)
  // sombra que desce das beiras do fundo
  x.strokeStyle = '#3a2620'; x.lineWidth = 1.1; x.beginPath()
  for (const { atras } of abertas) for (let k = 0; k < atras.length - 1; k++) for (const f of [0.15, 0.5, 0.85]) { const a = atras[k][0] + (atras[k + 1][0] - atras[k][0]) * f, b = atras[k][1] + (atras[k + 1][1] - atras[k][1]) * f; x.moveTo(a, b + 6); x.lineTo(a + (a - 684) * 0.08, b + 20 + acaso(a) ** 1.6 * 42) }
  x.stroke()
  // travessas que seguram o palco: a do fundo inteira, a da frente partida no golpe
  for (const [v, h, partida] of [[0.4, 13, false], [0.74, 16, true]] as const) for (const lado of partida ? [-1, 1] : [0]) {
    const y = alt(v), de = lado > 0 ? 712 : 190, para = lado < 0 ? 668 : 1110, C: P[] = []
    for (let k = 0; k <= 24; k++) { const a = de + ((para - de) * k) / 24; C.push([a, y + (acaso(k + v * 100) - 0.5) * 1.6 + (lado ? (1 - Math.min(1, Math.abs(a - 690) / 260)) * 7 : 0)]) }
    const quebrada: P[] = [[0, 0.1], [9, 0.3], [2, 0.45], [13, 0.65], [4, 0.95]], pt = (a: P, f: number): P => [a[0], a[1] + h * f]
    const fim = (c: P, s: number) => quebrada.map(([d, f]) => [c[0] + s * d, c[1] + h * f] as P)
    x.beginPath(); traco(x, C); if (lado < 0) traco(x, fim(C[24], 1), true, false); traco(x, C.map((c) => pt(c, 1)), false, false); if (lado > 0) traco(x, fim(C[0], -1), false, false); x.closePath()
    x.fillStyle = partida ? '#6b4d3a' : '#4a3428'; x.fill(); x.strokeStyle = TINTA; x.lineWidth = 1.5; x.stroke()
    x.beginPath(); traco(x, C.map((c) => pt(c, 0.06))); traco(x, C.map((c) => pt(c, 0.36)), false, false); x.closePath(); x.fillStyle = partida ? '#b08a68' : '#8a6a50'; x.fill()
    x.strokeStyle = 'rgba(32,18,13,.7)'; x.lineWidth = 0.8; x.beginPath(); for (let k = 0; k < 22; k++) { const c = C[k + 1] ?? C[1], w = 0.45 + acaso(k + 7) * 0.45; x.moveTo(c[0] - 8, c[1] + h * w); x.lineTo(c[0] + 6 + acaso(k) * 12, c[1] + h * w + 0.6) } x.stroke()
  }
  for (const [a, b] of [[318, 420], [978, 876]]) { const f = x.createLinearGradient(a, 0, b, 0); f.addColorStop(0, '#0b0405'); f.addColorStop(0.45, '#0b0405'); f.addColorStop(1, 'rgba(11,4,5,0)'); x.fillStyle = f; x.fillRect(Math.min(a, b) - (a < b ? 60 : 0), alt(0.7), 162, 60) }
  // pedaços de tábua que ficaram presos nas travessas
  for (const [px, v, rot, i, tam] of [[598, 0.4, 0.5, 3, 1.15], [782, 0.74, -0.42, 7, 1], [630, 0.755, -0.3, 5, 0.95], [722, 0.415, 0.42, 6, 0.8]] as const) {
    const u = t - H[i].quando - 0.3; if (u < 0) continue
    const q = calmo ? 1 : sai(seg(u, 0, 0.22)); x.save(); x.globalAlpha = q; x.translate(px, alt(v) - 24 * (1 - q)); x.rotate(rot * q); x.scale(tam, 0.62 * tam)
    const T: P[] = [[-26, -9], [-8, -7], [18, -10], [25, -4], [17, -1], [29, 5], [20, 9], [-14, 10], [-20, 5], [-31, 6], [-22, 0]]
    x.beginPath(); traco(x, T.map(([a, b]) => [a + 2, b + 7] as P)); x.closePath(); x.fillStyle = 'rgba(7,2,3,.7)'; x.fill() // sombra na travessa
    x.beginPath(); traco(x, T); x.closePath(); x.fillStyle = i === 5 || i === 6 ? '#5d483b' : '#75675a'; x.fill(); x.strokeStyle = TINTA; x.lineWidth = 1.6; x.stroke()
    x.beginPath(); traco(x, [[-25, -8], [-8, -6], [18, -9], [24, -4]]); x.strokeStyle = '#a5866a'; x.lineWidth = 1.3; x.stroke(); x.strokeStyle = TINTA
    x.beginPath(); x.moveTo(-20, -3); x.lineTo(12, -4); x.moveTo(-12, 4); x.lineTo(17, 3); x.lineWidth = 0.9; x.stroke(); x.restore()
  }
  const e = x.createLinearGradient(0, alt(0.66), 0, alt(0.98)); e.addColorStop(0, 'rgba(7,2,3,0)'); e.addColorStop(1, 'rgba(7,2,3,.82)'); x.fillStyle = e; x.fillRect(200, alt(0.5), 900, 120)
  x.restore()
  // espessura das tábuas na beira do fundo: madeira crua, de altura desigual, com sombra embaixo
  for (const { i, atras } of abertas) {
    const E = atras.map(([a, b], k) => [a, b + 3 + 8 * acaso(i * 17 + k)] as P)
    x.beginPath(); traco(x, atras); traco(x, E, false, false); x.closePath(); x.fillStyle = '#b08d68'; x.fill()
    x.beginPath(); traco(x, atras.map(([a, b], k) => [a, b + (E[k][1] - b) * 0.6] as P)); traco(x, E, false, false); x.closePath(); x.fillStyle = '#5c4232'; x.fill()
    x.beginPath(); traco(x, atras); traco(x, E, false, false); x.closePath(); x.strokeStyle = TINTA; x.lineWidth = 1.1; x.stroke()
    x.beginPath(); for (let k = 1; k < atras.length - 1; k += 1 + Math.round(acaso(k + i) * 2)) { const [a, b] = atras[k]; x.moveTo(a + 1, b + 1); x.quadraticCurveTo(a - 1, b + 3, a + (acaso(k) - 0.5) * 4, E[k][1] - 1) } x.lineWidth = 0.6; x.stroke()
  }
  // as metades que caem: recortes do próprio cenário, vergando pela ponta presa
  x.save(); x.beginPath(); limiteFrente(x); x.clip()
  for (const { i, a, atras, dobra, frente, f } of abertas) {
    const u = t - H[i].quando, pend = PENDURADAS.includes(i) && !H[i].pisada
    for (const tras of [false, true]) {
      if (calmo && !(tras && pend)) continue
      const v0 = tras ? a : f, preso = alt(v0) + (tras ? 2 : 0)
      let ang = tras ? 1.25 * sai(seg(u, 0, 0.42)) : 1.5 * sai(seg(u, 0, 0.3)), cai = 0
      if (tras && pend) ang = 0.95 + (calmo ? 0 : -0.95 * Math.exp(-u * 5) * Math.cos(u * 9) + 0.07 * Math.exp(-u * 0.9) * Math.sin(u * 5.2))
      else if (tras) cai = Math.max(0, u - (H[i].pisada ? 0.06 + acaso(i) * 0.08 : 0.3 + acaso(i) * 0.25))
      const q = Math.cos(ang) + (tras ? (pend ? 0.75 : 2.3) : -2.3) * Math.sin(ang), y = 1400 * cai * cai, fundo = lim(Math.sin(ang) * 0.55 + cai * 2.4)
      if (fundo >= 0.98 || (!tras && u > 0.42)) continue
      const cx = (juntaX(i, v0) + juntaX(i + 1, v0)) / 2, torce = (acaso(i + 9) - 0.5) * ((pend ? 0.42 : 0.12) * Math.sin(ang) + cai * 1.6)
      const co = Math.cos(torce), se = Math.sin(torce), m = (p: P): P => { const X = p[0] - cx, Y = (p[1] - alt(v0)) * q; return [cx + X * co - Y * se, preso + y + X * se + Y * co] }
      const forma = () => { x.beginPath(); traco(x, (tras ? atras : dobra).map(m)); traco(x, (tras ? dobra : frente).map(m), false, false); x.closePath() }
      // o lado da tábua, para ela ter espessura
      if (tras) { x.save(); x.translate(4.5, 2); forma(); x.fillStyle = '#4d372a'; x.fill(); x.strokeStyle = TINTA; x.lineWidth = 1.1; x.stroke(); x.restore() }
      x.save(); x.translate(cx, preso + y); x.rotate(torce); x.scale(1, q); x.translate(-cx, -alt(v0))
      x.beginPath(); traco(x, tras ? atras : dobra); traco(x, tras ? dobra : frente, false, false); x.closePath(); x.clip(); x.drawImage(parede, 0, 0, 1376, 768)
      if (tras) { const s = x.createLinearGradient(0, alt(a), 0, alt(TABUAS[i].m) + 6); s.addColorStop(0, `rgba(12,4,5,${0.25 + fundo * 0.6})`); s.addColorStop(0.18, `rgba(12,4,5,${fundo * (H[i].pisada ? 0.9 : 0.35)})`); s.addColorStop(1, `rgba(12,4,5,${lim(fundo * 1.6)})`); x.fillStyle = s } else x.fillStyle = `rgba(12,4,5,${fundo})`
      x.fillRect(200, FUNDO - 20, 900, 260); x.restore()
      x.globalAlpha = 1 - fundo * 0.6; forma(); x.strokeStyle = TINTA; x.lineWidth = 1.5; x.stroke()
      if (tras) {
        // veios e as fibras que ainda ligam à tábua de cima
        x.beginPath(); for (const k of [0.24, 0.47, 0.73]) { const de = m([juntaX(i, a) * (1 - k) + juntaX(i + 1, a) * k, alt(a) + 6]), pa = m([juntaX(i, a + 0.12) * (1 - k) + juntaX(i + 1, a + 0.12) * k, alt(a + 0.1 + k * 0.08)]); x.moveTo(...de); x.lineTo(...pa) } x.lineWidth = 0.8; x.stroke()
        if (pend) { x.strokeStyle = '#c9a57c'; x.lineWidth = 1.2; x.beginPath(); for (const k of [0.2, 0.42, 0.78]) { const de: P = [juntaX(i, a) * (1 - k) + juntaX(i + 1, a) * k, alt(a) - 3], pa = m([de[0], alt(a) + 6]); x.moveTo(...de); x.quadraticCurveTo(de[0] + 4, (de[1] + pa[1]) / 2, ...pa) } x.stroke() }
      }
      x.globalAlpha = 1
    }
  }
  x.restore()
  // beira da frente, com o corte claro da madeira
  for (const { frente } of abertas) { x.beginPath(); traco(x, frente); x.strokeStyle = TINTA; x.lineWidth = 3; x.stroke(); x.beginPath(); traco(x, frente.map(([a, b]) => [a, b + 1.8] as P)); x.strokeStyle = '#b99872'; x.lineWidth = 1.2; x.stroke() }
}

/** Pó da madeira, rente à quebra: grãos e uns poucos tufos. Fica no piso, atrás das crianças. */
function pintaPo(x: CanvasRenderingContext2D, H: Hora[], t: number) {
  const po = (cx: number, cy: number, v: number, n: number, larg: number) => {
    if (v <= 0 || v > 0.75) return
    const some = 1 - v / 0.75, abre = sai(v / 0.75)
    for (let k = 0; k < n; k++) {
      const a = acaso(k * 3 + cx), b = acaso(k * 5 + cy), px = cx + (a - 0.5) * larg * (0.6 + abre), py = cy - b * 30 * abre + 6 * v
      x.fillStyle = `rgba(154,140,120,${0.75 * some})`; x.beginPath(); x.arc(px, py, 0.4 + acaso(k + cx * 2) * 0.85, 0, 7); x.fill()
      if (k % 6) continue
      const T: P[] = Array.from({ length: 9 }, (_, m) => { const g = (m / 9) * Math.PI * 2, q = (5 + 5 * acaso(k * 11 + m + cx)) * (0.5 + abre * 0.6); return [px + Math.cos(g) * q * 1.4, py + Math.sin(g) * q * 0.6] })
      x.fillStyle = `rgba(154,140,120,${0.17 * some})`; x.beginPath(); traco(x, T); x.closePath(); x.fill()
    }
  }
  po(GOLPE[0], GOLPE[1], t - BATE, 20, 60)
  for (const { i, m } of TABUAS) po((juntaX(i, m) + juntaX(i + 1, m)) / 2, alt(m), t - H[i].quando, H[i].pisada ? 26 : 16, juntaX(i + 1, m) - juntaX(i, m))
}

/** Tudo o que fica acima da beira da frente do buraco (o que passa dela some atrás do palco). */
function linhaFrente(): P[] { return TABUAS.flatMap(({ frente }) => frente) }
function limiteFrente(x: CanvasRenderingContext2D) { x.moveTo(-600, -400); x.lineTo(2000, -400); const L = linhaFrente(); x.lineTo(2000, L[L.length - 1][1]); traco(x, L, false, false); x.lineTo(-600, L[0][1]); x.closePath() }

/** Brasa nas pontas das farpas (nasce na quebra e esfria até sobrarem poucos pontos), pó e lascas que saltam de cada tábua. */
function pintaLuz(x: CanvasRenderingContext2D, H: Hora[], t: number, calmo: boolean, tiraCriancas: () => void) {
  if (t < BATE) return
  x.lineJoin = 'round'; x.lineCap = 'round'
  const brasa = (L: P[], f: number, novo: number, larg: number) => {
    if (f < 0.03) return
    for (const [w, cor, o] of [[larg + 6, '196,32,46', 0.1], [larg + 2.5, '196,32,46', 0.25], [larg, novo > 0.35 ? '255,122,92' : f > 0.4 ? '196,32,46' : '122,22,32', 0.95]] as const) { x.beginPath(); traco(x, L); x.lineWidth = w; x.strokeStyle = `rgba(${cor},${o * f})`; x.stroke() }
  }
  const u = t - BATE
  if (!(aberta(H[MEIO], t) && aberta(H[MEIO - 1], t))) {
    for (const [n, { L, desde, dura, larg }] of RACHAS.entries()) { const q = seg(u, desde, dura); if (q > 0 && larg >= 2) { const M = ate(L, q); for (let k = 0; k + 1 < M.length && k < L.length * 0.3; k++) if (acaso(n * 7 + k) > 0.3 && !TABUAS.some((T) => aberta(H[T.i], t) && M[k][1] > alt(T.a) && M[k][0] >= juntaX(T.i, 0.6) - 30 && M[k][0] <= juntaX(T.i + 1, 0.6) + 30)) brasa([M[k], M[k + 1]], (1 - seg(u, 0.12, 0.45)) * (1 - (2 * k) / L.length), 1 - seg(u, 0.05, 0.4), 0.7 + larg * 0.4 * (1 - k / M.length)) } }
    if (!aberta(H[MEIO], t) && !aberta(H[MEIO - 1], t)) for (const { k, h } of [LEVANTA[1], LEVANTA[4]]) { const [a, b] = CRATERA[k], [c, d] = CRATERA[k + 1]; brasa([[a, b], [(a + c) / 2 + (a - GOLPE[0]) * 0.35, (b + d) / 2 - h]], 0.35 + 0.65 * Math.exp(-u * 1.8), 1 - seg(u, 0.1, 0.5), 1.3) }
  }
  for (const { i, atras, frente } of TABUAS) {
    const v = t - H[i].quando; if (v < 0 || i === 0 || i === TABUAS.length - 1) continue
    for (const [n, L] of [atras, frente].entries()) for (let k = 1; k + 2 < L.length + 1; k += 3) {
      const r = acaso(i * 23 + n * 5 + k); if (r < 0.5) continue
      const p = L[k], meio = (q: P, f: number): P => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]
      brasa(r > 0.75 ? [meio(L[k - 1], 0.6), p] : [p, meio(L[k + 1], 0.55)], (r > 0.8 ? 0.4 : 0) + (r > 0.8 ? 0.6 : 1) * Math.exp(-v * 1.3) * (1 - 0.3 * seg(v, 0.2, 0.3)), 1 - seg(v, 0.05, 0.45), 0.5 + r * 1.1)
    }
  }
  tiraCriancas()
  if (calmo) return
  for (const { i, r, s, q, t: tam } of LASCAS) {
    const daCratera = s > 0.82, v = daCratera ? u : t - H[i].quando; if (v < 0 || v > 1.1) continue
    const w = TABUAS[i].m, x0 = daCratera ? GOLPE[0] : juntaX(i, w) + (juntaX(i + 1, w) - juntaX(i, w)) * r, y0 = daCratera ? GOLPE[1] : alt(w), leve = 1 - tam / 60
    const px = x0 + (r - 0.5) * 190 * v * leve + (daCratera ? 0 : (i - MEIO + 0.5) * 9 * v), py = y0 - (120 + s * 170) * leve * v + 330 * v * v
    x.save(); x.globalAlpha = 1 - seg(v, 0.75, 0.35); x.translate(px, py); x.rotate(q * 6 + v * (r - 0.5) * 16); x.scale(tam, tam)
    x.beginPath(); traco(x, FORMAS[Math.floor(q * 4.99)]); x.closePath(); x.fillStyle = r > 0.66 ? '#d9c6a4' : r > 0.3 ? '#a98a68' : '#6f6054'; x.fill(); x.strokeStyle = TINTA; x.lineWidth = Math.min(0.16, 1 / tam); x.stroke()
    if (tam > 12) { x.beginPath(); x.moveTo(-0.3, 0.02); x.lineTo(0.2, -0.02); x.lineWidth = 0.6 / tam; x.stroke() }
    x.restore()
  }
}

/** Postura das crianças: [descida em % da altura delas, giro em graus]. */
function postura(t: number): P {
  if (t < BATE) return [0, 0]
  const u = t - BATE, pulo = -2.4 * Math.sin(Math.PI * seg(u, 0.02, 0.22)), cede = 1.6 * sai(seg(t, BATE + 0.8, 0.12)) + 1.2 * sai(seg(t, BATE + 1.2, 0.1))
  const bal = seg(u, 0.25, 0.4) * (2.6 * Math.sin(u * 7.5) - 1.2 * seg(u, 0.9, 0.5)), k = Math.max(0, t - CEDE - 0.05)
  return [pulo + cede + 330 * k * k, bal * (1 - seg(t, CEDE, 0.3)) - 15 * sai(seg(t, CEDE, 0.8))]
}

const KIDS_BOX: CSSProperties = { left: '50%', bottom: '9%', height: 'min(60%, 72vw)', transform: 'translateX(-50%)' }
/** Pés no desenho das duas (514 × 693): [de, até] em fração da largura. */
const PES: P[] = [[0.185, 0.37], [0.67, 0.935]]

export type FallPhase = 'trip' | 'fall'

/**
 * Atores da queda (buraco, crianças, tesoura). Vai DENTRO da camada do teatro que recebe o filtro do presságio
 * (dessaturação). `parede` é o invólucro do cenário, para o buraco andar preso ao desenho do palco.
 */
export function FallActors({ phase, rim, parede, luz, tremor, aoCeder }: { phase: FallPhase; rim: string; /** O palco inteiro, que treme quando tudo cede. */ tremor: RefObject<HTMLDivElement | null>; /** Avisa o som das últimas tábuas. */ aoCeder?: () => void; parede: RefObject<HTMLDivElement | null>; luz: RefObject<HTMLCanvasElement | null> }) {
  const chao = useRef<HTMLCanvasElement>(null), clipe = useRef<HTMLDivElement>(null), caixa = useRef<HTMLDivElement>(null), par = useRef<HTMLDivElement>(null), sombra = useRef<HTMLDivElement>(null)
  const relogio = useRef({ t: 0, em: 0 })
  const cedeu = useRef(aoCeder)
  const [veioDoGolpe] = useState(phase === 'trip')
  useEffect(() => { cedeu.current = aoCeder }, [aoCeder])

  useEffect(() => {
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches, R = relogio.current
    if (phase === 'trip' || !R.em) relogio.current = { t: phase === 'trip' ? 0 : CEDE - 0.4, em: performance.now() }
    else R.em = performance.now()
    let raf = 0, vivo = true, H: Hora[] | null = null, medida = ''
    const quadro = () => {
      if (!vivo) return
      const a = chao.current, b = luz.current, img = parede.current?.querySelector('img'), cx = caixa.current
      const fixo = process.env.NODE_ENV !== 'production' ? (window as { __queda?: number }).__queda : undefined // congela para as fotos de conferência
      // tocou antes da hora: o chão termina de quebrar três vezes mais rápido, em vez de surgir pronto
      const C = relogio.current, agora = performance.now(), antes = C.t
      C.t += Math.min(0.1, (agora - C.em) / 1000) * (phase === 'fall' && C.t < CEDE ? 3 : 1); C.em = agora
      if (!calmo && antes < CEDE && C.t >= CEDE) { cedeu.current?.(); for (const e of [tremor.current, luz.current]) e?.animate([[0, 0], [-1.5, 1.2], [1.6, -1.2], [-0.9, 0.8], [0.5, 0.4], [0, 0]].map(([a, b]) => ({ transform: `translate(${a}%, ${b}%)` })), { duration: 420, easing: 'ease-out' }) }
      const t = fixo ?? (calmo ? (phase === 'trip' ? CEDE - 0.1 : 9) : C.t)
      if (a && b && cx && img?.complete && img.naturalWidth) {
        const W = a.clientWidth, A = a.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5), xa = a.getContext('2d')!, xb = b.getContext('2d')!
        if (medida !== `${W}x${A}`) { medida = `${W}x${A}`; H = null; for (const c of [a, b]) { c.width = Math.round(W * dpr); c.height = Math.round(A * dpr) } }
        // onde o desenho do cenário está agora, em pontos do palco (object-cover)
        const ra = a.getBoundingClientRect(), ri = img.getBoundingClientRect(), k = W / ra.width, iw = ri.width * k, ih = ri.height * k
        const e = Math.max(iw / 1376, ih / 768), ox = (ri.left - ra.left) * k + (iw - 1376 * e) / 2, oy = (ri.top - ra.top) * k + (ih - 768 * e) / 2
        const kh = cx.offsetHeight, kw = (kh * 514) / 693, kx = W / 2 - kw / 2, ky = A * 0.91 - kh
        H ??= horarios(PES.map(([p, q]) => [(kx + p * kw - ox) / e, (kx + q * kw - ox) / e]), lim(((ky + kh * 0.985 - oy) / e - FUNDO) / (FRENTE - FUNDO)))
        const [desce, giro] = postura(t)
        const pose = (d: number, g: number) => `translateY(${d}%) rotate(${g}deg)`
        if (par.current) par.current.style.transform = pose(desce, giro)
        if (sombra.current) { const c = sombra.current.style; c.opacity = desce > 0 && t >= CEDE ? '0.62' : '0'; c.maskImage = c.webkitMaskImage = `linear-gradient(to top, #000 ${desce.toFixed(1)}%, transparent ${(desce + 16).toFixed(1)}%)` }
        if (clipe.current) clipe.current.style.clipPath = t < CEDE ? 'none' : `polygon(-50% -50%, 150% -50%, ${[...linhaFrente(), [2000, 676] as P].reverse().map(([p, q], n) => `${n ? (((p * e + ox) / W) * 100).toFixed(2) : 150}% ${(((q * e + oy) / A) * 100).toFixed(2)}%`).join(', ')}, -50% ${(((676 * e + oy) / A) * 100).toFixed(2)}%)`
        for (const [x, luzes] of [[xa, false], [xb, true]] as const) {
          x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); x.setTransform(dpr * e, 0, 0, dpr * e, dpr * ox, dpr * oy)
          if (!luzes) { if (t >= BATE) { pintaChao(x, img, H, t, calmo); if (!calmo) pintaPo(x, H, t) } } else pintaLuz(x, H, t, calmo, () => {
            const s = par.current?.querySelector('img'); if (!s?.complete || desce > 160) return
            x.save(); x.beginPath(); limiteFrente(x); x.clip(); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = 'destination-out'
            x.translate(kx + kw / 2, ky + kh + (desce / 100) * kh); x.rotate((giro * Math.PI) / 180); x.drawImage(s, -kw / 2, -kh, kw, kh); x.restore()
          })
        }
      }
      if (!calmo || !a || !img?.complete) { if (t < 9 || calmo) raf = requestAnimationFrame(quadro) }
    }
    raf = requestAnimationFrame(quadro)
    const refaz = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(quadro) }
    window.addEventListener('resize', refaz)
    return () => { vivo = false; cancelAnimationFrame(raf); window.removeEventListener('resize', refaz) }
  }, [phase, parede, luz, tremor])

  const crianca = (filter: string) => <Image src="/images/prologue/kids-hands.webp" alt="" width={514} height={693} className="h-full w-auto max-w-none" style={{ filter }} />
  return (
    <div data-fall={phase} aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={chao} className="absolute inset-0 size-full" />
      <div ref={clipe} className="absolute inset-0 z-[2]">
        <div ref={caixa} className="absolute" style={KIDS_BOX}>
          <div ref={par} className="relative h-full origin-bottom">{crianca(`drop-shadow(4px 6px 0 rgba(40,22,18,0.4)) ${rim}`)}<div ref={sombra} className="absolute inset-0 opacity-0">{crianca('brightness(0)')}</div></div>
        </div>
      </div>
      {/* A tesoura: some do canto e desce num golpe só no centro, fecha as lâminas e recolhe. */}
      {veioDoGolpe && (
        <div className="absolute left-1/2 z-[3] h-[52%]" style={{ top: `${CUT_Y - 50.5}%` }}>
          <div className="en-fall-strike h-full origin-bottom">
            <Image src="/images/prologue/hand-scissors.png" alt="" width={312} height={718} className="h-full w-auto max-w-none" />
          </div>
        </div>
      )}
    </div>
  )
}

/** O que fica FORA do filtro do presságio (vermelho de verdade): a brasa das beiras, as lascas e o clarão do golpe. */
export function FallCut({ phase, golpe, luz }: { phase: FallPhase; /** A cena veio do golpe (não é retomada): o clarão e o tremor vão até o fim. */ golpe: boolean; luz: RefObject<HTMLCanvasElement | null> }) {
  return (
    <div data-fall={phase} aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={luz} className={`absolute inset-0 size-full ${golpe ? 'en-fall-shake' : ''}`} />
      {golpe && (
        <span className="en-fall-burst absolute left-1/2 -ml-[90px] -mt-[90px] size-[180px] rounded-full bg-[radial-gradient(circle,rgba(255,243,238,0.95),color-mix(in_oklab,var(--dv-blood)_80%,transparent)_28%,transparent_66%)]" style={{ top: `${CUT_Y}%` }} />
      )}
    </div>
  )
}
