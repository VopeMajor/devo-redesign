// Folha de conferência do boneco, sem navegador: node ferramentas/folha.js <saida.png> [secao]
// Carrega boneco.js, boneco-cabelo.js e boneco-retrato.js num contexto falso e monta um PNG ampliado.
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib');
const raiz = path.join(__dirname, '..');
const ctx = { window: {}, Math, console, Uint8Array, Int8Array, Int16Array, Float32Array, Uint8ClampedArray, Map, Set, Array, Object, JSON, Number, Infinity, parseInt };
ctx.window = ctx; vm.createContext(ctx);
['boneco.js', 'boneco-cabelo.js', 'boneco-retrato.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx, { filename: f }));
const B = ctx.BONECO;

function png(w, h, rgba) {
  const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0 }
  const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]) };
  const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1) }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
// tela
const SW = 1500; let SH = 2000; const tela = new Uint8ClampedArray(SW * SH * 4);
for (let i = 0; i < SW * SH; i++) { tela[i * 4] = 22; tela[i * 4 + 1] = 28; tela[i * 4 + 2] = 46; tela[i * 4 + 3] = 255 }
function cola(px, w, h, x0, y0, s, fundo) {
  for (let y = 0; y < h * s; y++) for (let x = 0; x < w * s; x++) {
    const X = x0 + x, Y = y0 + y; if (X >= SW || Y >= SH) continue;
    const i = (Math.floor(y / s) * w + Math.floor(x / s)) * 4, j = (Y * SW + X) * 4;
    if (px[i + 3]) { tela[j] = px[i]; tela[j + 1] = px[i + 1]; tela[j + 2] = px[i + 2] } else if (fundo) { tela[j] = fundo[0]; tela[j + 1] = fundo[1]; tela[j + 2] = fundo[2] }
  }
}
const base = { pele: 'clara', cabelo: 'castanho', corte: 'bagunca', olho: 'redondo', corOlho: 'castanho', rosto: 'oval', roupa: 'casaca', sobrancelha: 'natural', cilios: 'curtos', boca: 'natural' };
const TIPOS = [
  { ...base },
  { ...base, pele: 'morena', cabelo: 'preto', corte: 'bob', roupa: 'vestido', olho: 'grande', corOlho: 'mel', cilios: 'longos', rosto: 'fino' },
  { ...base, pele: 'porcelana', cabelo: 'platinado', corte: 'longo', roupa: 'vestido', olho: 'amendoado', corOlho: 'azul', cilios: 'longos' },
  { ...base, pele: 'dourada', cabelo: 'ruivo', corte: 'curto', roupa: 'colete', corOlho: 'verde' },
  { ...base, pele: 'escura', cabelo: 'preto', corte: 'cacheado', roupa: 'sobretudo', corOlho: 'mel' },
  { ...base, pele: 'rosada', cabelo: 'mel', corte: 'rabo', roupa: 'vestido', corOlho: 'jade', cilios: 'longos' }
];
const sec = process.argv[3] || 'tudo', S = 3, FN = [40, 48, 74];
let y = 10;
if (sec === 'tudo' || sec === 'ret') {
  TIPOS.forEach((o, i) => cola(B.RETRATO.retrato(o, { expressao: 'neutro' }), 96, 96, 10 + i * 245, y, 2.5 | 0, FN));
  y += 96 * 2 + 14;
  TIPOS.forEach((o, i) => [0, 1, 3].forEach((d, k) => cola(B.quadro(o, { dir: d }), 64, 96, 10 + i * 245 + k * 78, y, 1.2 | 1, FN)));
  y += 96 + 14;
  TIPOS.forEach((o, i) => cola(B.quadro(o, { dir: 0 }), 64, 96, 10 + i * 245, y, 3, FN));
  y += 96 * 3 + 14;
}
if (sec === 'tudo' || sec === 'andar') {
  const o = TIPOS[+(process.argv[4] || 1)];
  [0, 1, 3].forEach(d => { for (let q = 0; q < 6; q++) cola(B.quadro(o, { dir: d, andando: true, quadro: q }), 64, 96, 10 + q * 200, y, 3, FN); y += 96 * 3 + 8 });
  for (let r = 0; r < 3; r++) cola(B.quadro(o, { dir: 0, resp: r }), 64, 96, 10 + r * 200, y, 3, FN);
  y += 96 * 3 + 8;
}
if (sec === 'tudo' || sec === 'expr') {
  const o = TIPOS[1];
  Object.keys(B.EXPR).forEach((e, i) => cola(B.RETRATO.retrato(o, { expressao: e }), 96, 96, 10 + (i % 6) * 245, y + Math.floor(i / 6) * 200, 2, FN));
  y += 400;
}
if (sec === 'tira') { // quadros soltos numa tira (1x) para montar GIF: andar frente, lado, costas e parado
  const o = TIPOS[+(process.argv[4] || 1)], fr = [];
  [0, 1, 3].forEach(d => { for (let k = 0; k < 12; k++) fr.push(B.quadro(o, { dir: d, andando: true, quadro: k % 6 })) });
  // a parada, já na posição do mundo (o boneco anda o que falta): de lado parando no quadro 3 e no 0, depois de frente no 0
  const sh = (px, dx, dy = 0) => { if (!dx && !dy) return px; const o2 = new Uint8ClampedArray(px.length); for (let y = 0; y < 96; y++) for (let x = 0; x < 64; x++) { const X = x - dx, Y = y - dy; if (X < 0 || Y < 0 || X >= 64 || Y >= 96) continue; for (let c = 0; c < 4; c++) o2[(y * 64 + x) * 4 + c] = px[(Y * 64 + X) * 4 + c] } return o2 };
  [3].forEach(n => { const a = B.PE_L[n], b = B.PE_L[(n + 3) % 6], pf = b[0] < a[0] ? 1 : 0, A = Math.max(0, -1.2 - Math.min(a[0], b[0]));
    fr.push(B.quadro(o, { dir: 1, andando: true, quadro: n })); fr.push(sh(B.quadro(o, { dir: 1, recupera: true, quadro: n, vento: -.3, ventoY: .93, peFrente: pf }), -Math.round(A / 2)));
    fr.push(sh(B.quadro(o, { dir: 1, vento: .15, ventoY: 0, peFrente: pf }), -Math.round(A))); fr.push(sh(B.quadro(o, { dir: 1, peFrente: pf }), -Math.round(A))) });
  // e a saída: parada com o pé de longe na frente → primeiro passo começa no quadro 4 (o pé plantado não pula)
  { const A = 5; fr.push(sh(B.quadro(o, { dir: 1, peFrente: 1 }), -A)); fr.push(sh(B.quadro(o, { dir: 1, andando: true, quadro: 4, inicio: true }), -A));
    fr.push(sh(B.quadro(o, { dir: 1, andando: true, quadro: 5 }), -A - 4)); fr.push(sh(B.quadro(o, { dir: 1, andando: true, quadro: 0 }), -A - 8)) }
  { const n = 0, A = 2; fr.push(B.quadro(o, { dir: 0, andando: true, quadro: n })); fr.push(sh(B.quadro(o, { dir: 0, recupera: true, quadro: n, vento: 0, ventoY: .93 }), 0, 1));
    fr.push(sh(B.quadro(o, { dir: 0, vento: 0, ventoY: -.3 }), 0, A)); fr.push(sh(B.quadro(o, { dir: 0 }), 0, A)) }
  [0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 0].forEach((r, k) => fr.push(B.quadro(o, { dir: 0, resp: r, piscando: k === 10 ? 2 : k === 9 || k === 11 ? 1 : 0 })));
  const T = new Uint8ClampedArray(64 * fr.length * 96 * 4);
  fr.forEach((px, i) => { for (let y = 0; y < 96; y++) for (let x = 0; x < 64; x++) for (let c = 0; c < 4; c++) T[(y * 64 * fr.length + i * 64 + x) * 4 + c] = px[(y * 64 + x) * 4 + c] });
  fs.writeFileSync(process.argv[2], png(64 * fr.length, 96, T)); console.log('tira', fr.length); process.exit(0);
}
if (sec === 'lados') { // frente, lado e costas de todos, a 3x
  TIPOS.forEach((o, i) => [0, 1, 3].forEach((d, k) => cola(B.quadro(o, { dir: d }), 64, 96, 10 + k * 196 + (i % 2) * 610, y + Math.floor(i / 2) * 296, 3, FN)));
  y += 296 * 3;
}
if (sec === 'ret4') {
  const ex = process.argv[4] ? JSON.parse(process.argv[4]) : {};
  TIPOS.forEach((o, i) => cola(B.RETRATO.retrato({ ...o, ...ex }, { expressao: ex.expr || 'neutro' }), 96, 96, 10 + (i % 3) * 400, y + Math.floor(i / 3) * 395, 4, FN));
  y += 790;
}
if (sec === 'cab') { // as cabeças de perto (6x)
  const crop = (px, w, x0, y0, cw, ch) => { const o = new Uint8ClampedArray(cw * ch * 4); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) for (let c = 0; c < 4; c++) o[(y * cw + x) * 4 + c] = px[((y + y0) * w + x + x0) * 4 + c]; return o };
  const ex = process.argv[4] ? JSON.parse(process.argv[4]) : {};
  TIPOS.forEach((o, i) => cola(crop(B.quadro({ ...o, ...ex }, { dir: 0, expressao: ex.expr || 'neutro' }), 64, 8, 4, 48, 50), 48, 50, 10 + (i % 3) * 300, y + Math.floor(i / 3) * 310, 6, FN));
  y += 620;
}
SH = Math.min(SH, y + 10);
fs.writeFileSync(process.argv[2], png(SW, SH, tela.subarray(0, SW * SH * 4)));
console.log('ok', SW, SH);
