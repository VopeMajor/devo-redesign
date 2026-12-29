/* DEVO v3 · RETRATO — o personagem do jogador desenhado (não em pixel), com as mesmas escolhas do espelho.
   O desenho vem em camadas (public/v3/retrato): o corpo com a roupa, os olhos de cada rosto, cada cabelo e cada acessório.
   Aqui elas ganham as cores escolhidas e viram uma imagem só, guardada enquanto a página está aberta.
   RETRATO.de(ap, genero) → Promise do endereço da imagem (null se faltar alguma peça: quem chama segue com o pixel). */
window.RETRATO = (() => {
  const N = 768, SAI = 640, LADO = 612;   // na moldura vai o desenho inteiro; LADO é o recorte de perto, para quem amplia
  const base = (document.currentScript ? document.currentScript.src : location.href).replace(/[^/]*$/, '') + 'retrato/';
  const imgs = new Map(), prontos = new Map();
  const mistura = (a, b, t) => a + (b - a) * t, grampo = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function imagem(n) {
    if (!imgs.has(n)) imgs.set(n, new Promise((ok, nao) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { imgs.delete(n); nao(new Error('sem ' + n)) }; i.src = base + n + '.webp' }));
    return imgs.get(n);
  }
  const tela = (w = N, h = N) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  function pixels(im, x = 0, y = 0) { const c = tela(), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, x, y, x || y ? im.naturalWidth : N, x || y ? im.naturalHeight : N); return g.getImageData(0, 0, N, N) }
  const volta = d => { const c = tela(); c.getContext('2d').putImageData(d, 0, 0); return c };
  /* uma tabela de 256 tons a partir de pontos [claridade, cor] */
  function tabela(pts) { const T = new Uint8ClampedArray(768); let k = 0; for (let v = 0; v < 256; v++) { while (k < pts.length - 2 && v > pts[k + 1][0]) k++; const [a, A] = pts[k], [b, B] = pts[k + 1], t = grampo((v - a) / (b - a)); for (let q = 0; q < 3; q++) T[v * 3 + q] = mistura(A[q], B[q], t) } return T }
  const escuro = (c, k) => c.map(v => v * k), entre = (a, b, t) => a.map((v, i) => mistura(v, b[i], t));
  const tomCabelo = R => tabela([[0, escuro(R[0], .45)], [40, escuro(R[0], .7)], [96, entre(R[0], R[1], .75)], [172, entre(R[2], R[3], .55)], [205, R[4]], [250, R[5]]]);

  const sexoDe = (ap, genero) => ap.rosto === 'menina' || ap.olhar === 'dama' ? 'f' : ap.olhar && genero === 'a' ? 'f' : 'm';
  const OLHOS = { m: [[325, 362], [443, 362]], f: [[324, 355], [444, 355]] };
  /* formato da sobrancelha: altura no começo, no arco e no fim, onde fica o arco e a grossura */
  const SOBR = { serena: [39, 45, 35, .5, 5], firme: [25, 35, 29, .66, 8], reta: [31, 34, 30, .55, 7], arqueada: [33, 53, 35, .6, 4.6], marcante: [26, 41, 33, .66, 10], fina: [37, 45, 35, .52, 3.4] };
  const PELE = [252, 216, 198];   // a pele com que o corpo foi desenhado

  function pintaCorpo(im, mk, ap, M, s) {
    const d = pixels(im), o = d.data, m = pixels(mk).data, P = M.peles[ap.pele] || M.peles.clara, dif = P.map((v, i) => v / PELE[i]);
    const olho = c => { const [a, b] = M.olhos[c] || M.olhos.castanho; return tabela(s === 'f' ? [[34, escuro(a, .7)], [62, entre(a, b, .35)], [92, entre(a, b, .8)], [130, b], [186, entre(b, [255, 255, 255], .3)]] : [[50, escuro(a, .75)], [92, entre(a, b, .45)], [150, b], [190, entre(b, [255, 255, 255], .25)]]) };
    const E = olho(ap.olhos), D = ap.olho2 ? olho(ap.olho2) : E;
    const T = ap.tinta && M.camadas.tintas[ap.tinta], pano = T ? tabela([[8, escuro(T[0], .4)], [30, T[1]], [58, T[2]], [120, T[3]]]) : null;
    // perto do branco da camisa o contorno fica como foi desenhado (senão a cor do pano pontilha a linha)
    const perto = pano ? new Uint8Array(N * N) : null; if (pano) for (let p = N * 540, i = p * 4; p < N * N; p++, i += 4) if (o[i] > 178 && o[i + 1] > 170 && o[i + 2] > 165) for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) { const k = p + y * N + x; if (k >= 0 && k < N * N) perto[k] = 1 }
    // pele escura: a sombra e a linha afundam mais, para o desenho do rosto não sumir
    const fundo = grampo((150 - (P[0] * 77 + P[1] * 150 + P[2] * 29) / 256) / 90);
    for (let i = 0, p = 0; p < N * N; p++, i += 4) {
      if (!o[i + 3]) continue; let w = m[i] / 255; const r = m[i + 1] / 255; if (fundo && !r && w < 1 && p < N * 520 && o[i] - o[i + 2] > 10) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) { const v = m[(p + y * N + x) * 4]; if (v > w * 255) w = v / 255 }   // as linhas finas da orelha e da boca escurecem inteiras
      if (w > 0 && fundo && !r) { const k = Math.min(1, (o[i] * 77 + o[i + 1] * 150 + o[i + 2] * 29) / 256 / 221), e = Math.pow(k, 1.15 * fundo * w); for (let q = 0; q < 3; q++) o[i + q] *= e }
      if (w > 0) for (let q = 0; q < 3; q++) o[i + q] = mistura(o[i + q], o[i + q] * dif[q], w);
      if (r > 0) { const L = (o[i] * 77 + o[i + 1] * 150 + o[i + 2] * 29) >> 8, K = p % N > 384 ? D : E; for (let q = 0; q < 3; q++) o[i + q] = mistura(o[i + q], K[L * 3 + q], r) }
      if (pano && perto[p] && w < .5) { const L = (o[i] * 77 + o[i + 1] * 150 + o[i + 2] * 29) >> 8; if (L < 70 && o[i] - o[i + 2] < 62) { const k = Math.min(L, 16); for (let q = 0; q < 3; q++) o[i + q] = pano[k * 3 + q] * .8 } } else if (pano && w < .5 && p > N * 540 && !perto[p]) { const R = o[i], G = o[i + 1], B = o[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B); if (mx < 150 && mx - mn < 62) { const L = (R * 77 + G * 150 + B * 29) >> 8, k = grampo((62 - (mx - mn)) / 14); for (let q = 0; q < 3; q++) o[i + q] = mistura(o[i + q], pano[L * 3 + q], k) } }
    }
    return volta(d);
  }
  /* o caminho mais escuro do alto da cabeça até embaixo, perto do meio: é por onde o cabelo se divide de verdade */
  function risca(o, M0 = 384, R = 74) {
    const W = R * 2 + 1, C = new Float32Array(W * N), D = new Int8Array(W * N);
    for (let y = 0; y < N; y++) for (let j = 0; j < W; j++) {
      const i = (y * N + M0 - R + j) * 4, L = o[i + 3] < 90 ? 46 : (o[i] * 77 + o[i + 1] * 150 + o[i + 2] * 29) >> 8; let c = L * L / 160 + Math.abs(j - R) * .16;
      if (y) { let b = 1e9, q = 0; for (let d = -2; d < 3; d++) { const n = j + d; if (n >= 0 && n < W) { const v = C[(y - 1) * W + n] + Math.abs(d) * 1.4; if (v < b) { b = v; q = d } } } c += b; D[y * W + j] = q } C[y * W + j] = c;
    }
    let j = 0; for (let n = 1; n < W; n++) if (C[(N - 1) * W + n] < C[(N - 1) * W + j]) j = n;
    const S = new Int16Array(N); for (let y = N - 1; y >= 0; y--) { S[y] = M0 - R + j; j += D[y * W + j] } return S;
  }
  function pintaCabelo(im, ap, M, faixa) {
    const d = pixels(im), o = d.data, A = tomCabelo(M.cores[ap.cor] || M.cores.castanho), B = ap.mecha && ap.cor2 && M.cores[ap.cor2] ? tomCabelo(M.cores[ap.cor2]) : null;
    let costura = null; if (B && ap.mecha === 'metade') costura = risca(o);
    const F = B && ['frente', 'raiz'].includes(ap.mecha) && faixa ? pixels(faixa).data : null;   // a franja e a raiz foram desenhadas em cada cabelo
    const preso = { rabo: [146, 152, 146, 262, 7], coque: [146, 146, 138, 262, 16], coques: [146, 112, 138, 262, 9], 'meio-preso': [118, 200, 158, 270, 7] }[ap.corte];   // cabelo preso: a raiz nasce no couro cabeludo, não no coque
    let a = N, z = 0; if (B) for (let y = 0; y < N; y++) for (let x = 0; x < N; x += 4) if (o[(y * N + x) * 4 + 3] > 128) { if (y < a) a = y; z = y }
    for (let p = 0, i = 0; p < N * N; p++, i += 4) {
      if (!o[i + 3]) continue; const R = o[i], G = o[i + 1], b = o[i + 2]; if (Math.max(R, G, b) - Math.min(R, G, b) > 46) continue;   // elásticos e fitas ficam como são
      let L = (R * 77 + G * 150 + b * 29) >> 8, m = 0; if (o[i + 3] < 236) L = Math.min(L, 34);   // a beirada do recorte é contorno, nunca fio claro
      if (B) {
        const x = p % N, y = (p / N) | 0, fio = Math.sin(x * .23) * 9 + Math.sin(x * .61 + 1.7) * 6, u = x + y * .12, k = Math.floor(u / 31 + .35 * Math.sin(u * .021)), v = u / 31 + .35 * Math.sin(u * .021) - k, alt = Math.sin(k * 12.9898) * 43758.5453, sorte = alt - Math.floor(alt);
        if (ap.mecha === 'pontas') m = grampo((y - (a + (z - a) * (z - a < 420 ? .46 : .58) + (sorte - .5) * 70 + 34 * (1 - Math.pow(Math.abs(v * 2 - 1), 1.5)))) / 3); else if (F) m = F[i + 3] / 255; else if (ap.mecha === 'raiz') { const y0 = preso ? preso[0] : a, w = (x - 384) / (y - y0 + 230), q = y - y0 - Math.min((z - a) * .1, 34) + Math.abs(x - 384) * .12, f = (n, k) => { const u = w * n + k, c = Math.floor(u), r = Math.sin(c * 91.7 + k * 7.3) * 43758.5, h = r - Math.floor(r), g = u - c, b = g < .3 + h * .4 ? g / (.3 + h * .4) : (1 - g) / (.7 - h * .4); return (6 + 52 * h) * b * b }, l = grampo((q - 14 - .75 * f(17, .37) - .6 * f(29, 5.81)) / 62); m = 1 - l * l * (3 - 2 * l); if (preso) m *= grampo((1 - Math.hypot((x - 384) / preso[1], (y - preso[3]) / preso[2])) * preso[4]) }   // esfumado curto que entra pelos fios
        else if (ap.mecha === 'metade') m = x > costura[y] ? 1 : 0; else if (ap.corte === 'raspado') { const e = x > 384 ? x - 452 - (y - a) * .42 : 1e3; m = grampo(5.5 - Math.min(Math.abs(e), Math.abs(e - 21))) }   // sem franja: dois riscos finos de máquina, tingidos
      }
      for (let q = 0; q < 3; q++) o[i + q] = m ? mistura(A[L * 3 + q], B[L * 3 + q], m) : A[L * 3 + q];
    }
    return volta(d);
  }
  function sobrancelhas(g, ap, s, M) {
    const [hi, ha, ho, k, gr] = SOBR[ap.sobr] || SOBR[s === 'f' ? 'serena' : 'firme'], cor = entre(...[0, 1].map(i => (M.cores[ap.cor] || M.cores.castanho)[i]), .3), f = z => z * z * (3 - 2 * z);
    { const l = c => (c[0] * 77 + c[1] * 150 + c[2] * 29) / 256, a = l(M.peles[ap.pele] || M.peles.clara), b = l(cor); if (Math.abs(a - b) < 62) { const k = Math.max(.24, (a - 52) / b); for (let q = 0; q < 3; q++) cor[q] *= Math.min(1, k) } }
    g.fillStyle = `rgb(${cor.map(Math.round)})`;
    for (const [cx, cy, sg] of [[...OLHOS[s][0], -1], [...OLHOS[s][1], 1]]) {
      const P = []; for (let i = 0; i <= 40; i++) { const t = i / 40, h = t < k ? hi + (ha - hi) * f(t / k) : ha + (ho - ha) * f((t - k) / (1 - k)), e = gr * Math.min(1, .5 + t * 4) * Math.pow(grampo((1 - t) / .7), .85); P.push([cx + sg * (-27 + 72 * t), cy - h, e]) }
      g.beginPath(); P.forEach(([x, y, e], i) => g[i ? 'lineTo' : 'moveTo'](x, y - e * .45)); P.reverse().forEach(([x, y, e]) => g.lineTo(x, y + e * .55)); g.closePath(); g.fill();
    }
  }
  /* as marcas do rosto, no traço do desenho: chapadas, sem borrão */
  function detalhes(g, ap, s, M) {
    const P = M.peles[ap.pele] || M.peles.clara, som = k => `rgb(${P.map((v, i) => Math.round(v * [k, k * .86, k * .82][i]))})`, [[ex, ey], [dx]] = OLHOS[s], tem = x => (ap.detalhes || []).includes(x), boca = s === 'f' ? 445 : 474, meio = 384;
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (tem('corado')) { g.fillStyle = `rgba(${s === 'f' ? '232,92,92' : '214,84,78'},.26)`; for (const x of [ex - 10, dx + 10]) { g.beginPath(); g.ellipse(x, ey + 44, 27, 11, 0, 0, 7); g.fill() } g.strokeStyle = 'rgba(190,58,58,.6)'; g.lineWidth = 2; for (const x of [ex - 10, dx + 10]) for (const k of [-10, 0, 10]) { g.beginPath(); g.moveTo(x + k + 4, ey + 39); g.lineTo(x + k - 3, ey + 49); g.stroke() } }
    if (tem('olheiras')) { g.fillStyle = `rgba(${P.map((v, i) => Math.round(v * [.5, .38, .46][i]))},.42)`; for (const x of [ex, dx]) { g.beginPath(); g.moveTo(x - 34, ey + 16); g.quadraticCurveTo(x, ey + 27, x + 34, ey + 15); g.quadraticCurveTo(x, ey + 43, x - 34, ey + 16); g.fill() } }
    if (tem('sardas')) { g.fillStyle = som(.68); for (const [x, y, r] of [[-62, 40, 2.3], [-50, 47, 1.8], [-39, 41, 2.4], [-71, 50, 1.7], [-30, 51, 1.9], [-56, 57, 1.6], [61, 41, 2.2], [49, 48, 1.9], [38, 42, 2.1], [70, 49, 1.8], [29, 50, 1.8], [55, 58, 1.7], [-8, 40, 1.7], [9, 44, 1.8]]) { g.beginPath(); g.arc(meio + x, ey + y, r, 0, 7); g.fill() } }
    if (tem('pinta')) { g.fillStyle = '#2a1614'; g.beginPath(); g.arc(dx + 6, ey + 37, 3.1, 0, 7); g.fill() }
    if (tem('curativo')) { g.save(); g.translate(ex - 14, ey + 50); g.rotate(.32); g.beginPath(); g.roundRect(-23, -8, 46, 16, 8); g.fillStyle = '#e8cfa6'; g.fill(); g.strokeStyle = '#3a221c'; g.lineWidth = 1.8; g.stroke(); g.fillStyle = '#f5e6c9'; g.fillRect(-8, -7, 16, 14); g.fillStyle = '#b98d62'; for (const [x, y] of [[-16, -2.5], [-16, 3], [16, -2.5], [16, 3], [-12.5, .5], [12.5, .5]]) { g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill() } g.restore() }
    if (tem('batom')) { const w = s === 'f' ? 24 : 30, y = boca; g.fillStyle = '#a81f33'; g.beginPath(); g.moveTo(meio - w, y); g.quadraticCurveTo(meio - 9, y - 8, meio - 4, y - 7); g.lineTo(meio, y - 4.5); g.lineTo(meio + 4, y - 7); g.quadraticCurveTo(meio + 9, y - 8, meio + w, y); g.quadraticCurveTo(meio, y + 21, meio - w, y); g.fill(); g.strokeStyle = '#3d0a14'; g.lineWidth = 2; g.beginPath(); g.moveTo(meio - w - 2, y - .5); g.quadraticCurveTo(meio, y + 4, meio + w + 2, y - .5); g.stroke(); g.fillStyle = 'rgba(255,190,190,.75)'; g.beginPath(); g.ellipse(meio + 5, y + 7, 6, 1.6, -.1, 0, 7); g.fill() }
    if (tem('lagrima')) { const x = ex - 20, y = ey + 24; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y + 17, x + 7, y + 24); g.arc(x, y + 24, 7, 0, Math.PI); g.quadraticCurveTo(x - 9, y + 17, x, y); g.fillStyle = '#bfe2f4'; g.fill(); g.strokeStyle = '#4c7f9e'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 2.5, y + 22, 1.7, 4, .15, 0, 7); g.fill() }
  }
  /* a cicatriz é um corte que engrossa e afina, e falha a sobrancelha por onde passa */
  function cicatriz(g, ap, s, M) {
    const P = M.peles[ap.pele] || M.peles.clara, [[ex, ey]] = OLHOS[s], x = ex - 7, l = (P[0] + P[1] + P[2]) / 3, cl = `rgb(${P.map((v, i) => Math.round(l > 150 ? v * [.93, .74, .72][i] : Math.min(255, v * 1.42 + 16)))})`, li = `rgb(${P.map((v, i) => Math.round(v * [.56, .4, .4][i]))})`;
    const corte = pts => { g.beginPath(); pts.forEach(([a, b, e], i) => g[i ? 'lineTo' : 'moveTo'](a - e, b)); [...pts].reverse().forEach(([a, b, e]) => g.lineTo(a + e, b)); g.closePath() };
    g.save(); g.translate(N, 0); g.scale(-1, 1);   // no olho da direita de quem olha, como no pixel (os dois olhos são simétricos)
    g.lineJoin = 'round'; g.fillStyle = `rgb(${P.map(Math.round)})`; corte([[x + 15, ey - 58, 3.5], [x + 9, ey - 40, 6], [x + 5, ey - 24, 4]]); g.fill();
    for (const pts of [[[x + 17, ey - 66, .3], [x + 13, ey - 53, 2.4], [x + 9.5, ey - 40, 3.4], [x + 7, ey - 30, 2.6], [x + 5, ey - 20, 1]], [[x, ey + 19, 1], [x - 3, ey + 30, 3.2], [x - 6.5, ey + 42, 3.9], [x - 8, ey + 54, 2.7], [x - 13, ey + 72, .3]]]) { corte(pts); g.fillStyle = cl; g.fill(); g.strokeStyle = li; g.lineWidth = 1.7; g.stroke() }
    g.strokeStyle = li; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 9, ey + 34); g.lineTo(x + 3, ey + 38); g.moveTo(x - 12, ey + 48); g.lineTo(x - 1, ey + 51); g.stroke(); g.restore();
  }
  /* por trás do corpo: o cabelo escurecido fecha a fresta entre a mecha e o ombro e dá contorno aos lados raspados */
  function fundoCabelo(cabelo, corpo, ap, M) {
    const c = tela(), g = c.getContext('2d'), b = tela(), h = b.getContext('2d'), roda = (x, im, r) => { for (let k = 0; k < 12; k++) x.drawImage(im, r * Math.cos(k * .5236), r * Math.sin(k * .5236)) };
    for (const im of [cabelo, corpo]) roda(g, im, 3);   // engorda e volta: só as frestas finas entre os dois ficam cheias
    h.fillRect(0, 0, N, N); h.globalCompositeOperation = 'destination-out'; h.drawImage(c, 0, 0); g.globalCompositeOperation = 'destination-out'; roda(g, b, 3.4); g.drawImage(b, 0, 0); g.clearRect(0, 0, N, 520);
    g.globalCompositeOperation = 'source-over'; if (ap.corte === 'raspado' || ap.corte === 'lateral') roda(g, cabelo, 1.2);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${(M.cores[ap.cor] || M.cores.castanho)[0].map(v => Math.round(v * .55))})`; g.fillRect(0, 0, N, N); return c;
  }
  const NOVA = { mascara: 'mascara2', chifres: 'chifres2', laco: 'laco2', cartola: 'cartola2', presilhas: 'presilhas2' };   // redesenhadas para serem as mesmas do pixel
  const ORDEM = ['mascara', 'tapa-olho', 'oculos', 'escuros'];   // estes ficam por baixo da franja; os outros, por cima do cabelo

  /* no alto da cabeça a pele nunca passa do contorno do cabelo */
  function apara(corpo, cabelo) {
    const h = cabelo.getContext('2d').getImageData(0, 0, N, 300).data, g = corpo.getContext('2d'), d = g.getImageData(0, 0, N, 300), o = d.data, ve = p => h[p * 4 + 3] > 150;
    for (let y = 0; y < 262; y++) { let a = 0, z = N - 1; while (a < N && !ve(y * N + a)) a++; while (z > a && !ve(y * N + z)) z--; for (let x = 0; x < N; x++) if (x < a + 1 || x > z - 1) o[(y * N + x) * 4 + 3] = 0 }
    for (let x = 230; x < 540; x++) for (let y = 0; y < 262 && !ve(y * N + x); y++) o[(y * N + x) * 4 + 3] = 0;
    g.putImageData(d, 0, 0);
  }
  /* o lado é o do boneco em pixel (dono, 29/12). Estas peças e este corte foram desenhados do outro lado: entram espelhados */
  const ESPELHADA = new Set(['tapa-olho', 'rosa']), vira = im => { const c = tela(), g = c.getContext('2d'); g.translate(N, 0); g.scale(-1, 1); g.drawImage(im, 0, 0, N, N); return c };
  /* peças inteiras postas no cabelo: [ponto da peça que encosta, onde encosta, tamanho, giro, altura se for outra] */
  const DE_LADO = { laco: [384, 360, 482, 178, .27, .34], cartola: [384, 560, 452, 178, .28, .24], presilhas: [384, 392, 296, 272, .16, 0, .23], chifres: [384, 190, 384, 172, .95, 0, 1.12] };
  const NO_CORTE = { raspado: { chifres: [384, 190, 384, 176, .8, 0, .98], presilhas: [384, 392, 318, 206, .1, .1, .16] } };
  /* mechas do próprio cabelo por cima da base: a peça fica presa, não colada. `antes` é o desenho sem a peça */
  function prende(g, antes, x, y, larg, r) {
    const n = Math.max(3, Math.round(larg / 15)), p = larg / n; const alvo = g, tufo = tela(); g = tufo.getContext('2d'); g.save(); g.translate(x, y); g.rotate(r); const f = new Path2D(); f.moveTo(-larg / 2 - 4, 22);
    for (let i = 0; i < n; i++) { const a = -larg / 2 + i * p, h = 9 + 7 * Math.abs(Math.sin(i * 2.4 + larg)); f.quadraticCurveTo(a + p * .1, -h * .5, a + p * .62, -h); f.quadraticCurveTo(a + p * .6, -h * .1, a + p, 3) } f.lineTo(larg / 2 + 4, 22); f.closePath();
    const m = g.getTransform(); g.clip(f); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(antes, 0, 0); g.setTransform(m); g.globalCompositeOperation = 'source-atop'; /* o contorno só existe onde há fio */ g.lineWidth = 3.4; g.strokeStyle = 'rgba(28,12,14,.72)'; g.save(); g.beginPath(); g.rect(-larg, -40, larg * 2, 46); g.clip(); g.stroke(f); g.restore(); g.restore(); alvo.drawImage(tufo, 0, 0);
  }
  function poeDeLado(g, a, im, s, alto, corte) {   // `alto`: o quanto o cabelo volumoso levanta o que fica em cima dele
    const antes = corte && corte !== 'raspado' && a === 'chifres' ? tela() : null; if (antes) antes.getContext('2d').drawImage(g.canvas, 0, 0); const [cx, cy, x, y, k, r, ky = k] = (NO_CORTE[corte] || {})[a] || DE_LADO[a], b = tela(), h = b.getContext('2d'), poe = (q, i, dx, dy) => { q.save(); q.translate(x + dx, y + dy + (s === 'f' ? -4 : 0) - (alto && a !== 'presilhas' ? 66 : 0)); q.rotate(r); q.scale(k, ky); q.drawImage(i, -cx, -cy, N, N); q.restore() };
    h.drawImage(im, 0, 0, N, N); h.globalCompositeOperation = 'source-in'; h.fillStyle = 'rgba(20,8,16,.5)'; h.fillRect(0, 0, N, N);
    g.save(); g.globalCompositeOperation = 'source-atop'; poe(g, b, 3, 9); g.restore(); poe(g, im, 0, 0);
    if (antes) { const d = (s === 'f' ? -4 : 0) - (alto ? 66 : 0); for (const l of [-1, 1]) prende(g, antes, 384 + l * CH_X, y + d - 2, 40, l * .3) }
  }
  /* as peças foram desenhadas no rosto do rapaz: no da menina a orelha acaba mais em cima */
  const CH_X = 106, mexe = (g, im, x, y, k, dy) => { g.save(); g.translate(x, y + dy); g.scale(k, k); g.drawImage(im, -x, -y, N, N); g.restore() };
  const aro = (im, cor, n) => { const c = tela(), h = c.getContext('2d'); for (let i = 0; i < 12; i++) h.drawImage(im, n * Math.cos(i * .5236), n * Math.sin(i * .5236), N, N); h.globalCompositeOperation = 'source-in'; h.fillStyle = cor; h.fillRect(0, 0, N, N); return c };
  const poePeca = (g, a, im, s, alto, corte) => { if (DE_LADO[a]) return poeDeLado(g, a, im, s, alto, corte);
    if (a === 'coroa') return mexe(g, im, 384, 236, .7, -24 - (alto ? 40 : 0));   // do tamanho da do boneco, pousada no alto
    if (a === 'oculos' || a === 'escuros') { g.drawImage(aro(im, '#4a3312', a === 'oculos' ? 1.8 : 4.6), 0, 0); g.drawImage(aro(im, '#d9ad4a', a === 'oculos' ? .9 : 3.4), 0, 0); if (a === 'escuros') g.drawImage(im, 0, 0, N, N); return }   // armação dourada, como no pixel
    if (a === 'brincos') { for (const [x, l] of [[272, 0], [496, 384]]) { g.save(); g.beginPath(); g.rect(l, 0, 384, N); g.clip(); mexe(g, im, x, 432, 1.75, s === 'f' ? -18 : 6); g.restore() } return }   /* pendem por cima das mechas da orelha */
    if (a === 'mascara') return g.drawImage(im, 384 * (s === 'f' ? .1 : .055), 0, N * (s === 'f' ? .9 : .945), N); g.drawImage(im, 0, 0, N, N) };

  /* um ponto de luz em cada íris: sem ele o olhar do rapaz fica apagado */
  function reflexo(c, mask) {
    const m = pixels(mask).data, g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.92)';
    for (const [a, b] of [[250, 384], [384, 520]]) {
      let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let y = 300; y < 420; y++) for (let x = a; x < b; x++) if (m[(y * N + x) * 4 + 1] > 200) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
      if (x1 - x0 < 10) continue; g.beginPath(); g.ellipse(x0 + (x1 - x0) * .33, y0 + (y1 - y0) * .34, 5.6, 4.4, -.3, 0, 7); g.fill();
    }
  }
  async function desenha(ap, s, soRosto) {
    await BONECO.carregaMeta(); const M = BONECO.META, roupa = ap.roupa || 'uniforme', ac = ap.acess || [], corpo = `corpo-${s}-${roupa}`;
    const barba = ap.barba && ap.barba !== 'sem' ? ap.barba : null;
    let [im, mk, cab, faixa, ol, olm, bar, ...pecas] = await Promise.all([imagem(corpo), imagem(corpo + '-m'), imagem(`cabelo-${s}-${ap.corte}`), ['frente', 'raiz'].includes(ap.mecha) && ap.cor2 && ap.corte !== 'raspado' ? imagem(`cabelo-${s}-${ap.corte}-${ap.mecha === 'raiz' ? 'r' : 'f'}`).catch(() => null) : null, ap.olhar ? imagem(`olhos-${s}-${ap.olhar}`) : null, ap.olhar ? imagem(`olhos-${s}-${ap.olhar}-m`) : null, barba ? imagem('peca-' + barba) : null, ...ac.map(a => imagem('peca-' + (NOVA[a] || a)))]);
    ac.forEach((a, i) => { if (ESPELHADA.has(a)) pecas[i] = vira(pecas[i]) }); if (ap.corte === 'lateral') { cab = vira(cab); faixa = faixa && vira(faixa) }
    const c = tela(), g = c.getContext('2d'); let cp, masc = null;
    if (ol) {   // os olhos do rosto escolhido entram no lugar dos de sempre, com a máscara deles
      const a = tela(), b = tela(), ga = a.getContext('2d'), gb = b.getContext('2d'); ga.drawImage(im, 0, 0, N, N); gb.drawImage(mk, 0, 0, N, N); ga.drawImage(ol, 0, 0, N, N);
      gb.globalCompositeOperation = 'source-over'; gb.drawImage(olm, 0, 0, N, N); cp = pintaCorpo(a, b, ap, M, s); masc = b;
    } else cp = pintaCorpo(im, mk, ap, M, s);
    if (s === 'm' && !['vazio', 'sorriso', 'dama'].includes(ap.olhar)) reflexo(cp, ol ? olm : mk);
    const cabelo = pintaCabelo(cab, ap, M, faixa); apara(cp, cabelo);
    g.drawImage(fundoCabelo(cabelo, cp, ap, M), 0, 0); g.drawImage(cp, 0, 0);
    detalhes(g, ap, s, M);
    if (bar) { const b = pintaCabelo(bar, { cor: ap.cor }, M); if (barba === 'cavanhaque') { const x = b.getContext('2d'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(20,10,10,.24)'; x.fillRect(0, 0, N, N) } g.globalAlpha = barba === 'barba-rala' ? .5 : 1; g.drawImage(b, 0, 0); g.globalAlpha = 1 }
    if (soRosto) return c;
    sobrancelhas(g, ap, s, M); if ((ap.detalhes || []).includes('cicatriz')) cicatriz(g, ap, s, M);
    // a sombra seca da franja sobre o rosto: o próprio cabelo, um pouco abaixo, só onde há pele
    { const h = tela(), x = h.getContext('2d'), P = M.peles[ap.pele] || M.peles.clara; x.drawImage(cabelo, 3, 13); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${P.map((v, i) => Math.round(v * [.86, .77, .76][i] / v * 255))})`; x.fillRect(0, 0, N, N);
      const k = tela(), y = k.getContext('2d'); const mp = masc ? masc.getContext('2d').getImageData(0, 0, N, N) : pixels(mk); for (let i = 0; i < mp.data.length; i += 4) mp.data[i + 3] = (i >> 2) < N * 500 ? mp.data[i] : 0; y.putImageData(mp, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(k, 0, 0);
      g.globalCompositeOperation = 'multiply'; g.drawImage(h, 0, 0); g.globalCompositeOperation = 'source-over' }
    ac.forEach((a, i) => { if (ORDEM.includes(a)) poePeca(g, a, pecas[i], s, ap.corte === 'volumoso', ap.corte) });
    g.drawImage(cabelo, 0, 0);
    if (ac.includes('tapa-olho') && ap.corte === 'raspado') { const f = tela(), h = f.getContext('2d'); h.drawImage(pecas[ac.indexOf('tapa-olho')], 0, 0, N, N); h.clearRect(396, 0, N, N); h.clearRect(0, 372, N, N); h.beginPath(); h.moveTo(270, 274); h.lineTo(0, 124); h.lineWidth = 5.4; h.strokeStyle = '#17171a'; h.stroke(); h.globalCompositeOperation = 'destination-in'; h.drawImage(cabelo, 0, 0); g.drawImage(f, 0, 0) }   // a tira passa por cima da franja
    ac.forEach((a, i) => { if (!ORDEM.includes(a)) poePeca(g, a, pecas[i], s, ap.corte === 'volumoso', ap.corte) });
    { const e = tela(), h = e.getContext('2d'); h.drawImage(cabelo, 0, 0); ac.forEach((a, i) => { if (!ORDEM.includes(a)) poePeca(h, a, pecas[i], s, ap.corte === 'volumoso', ap.corte) }); const d = h.getImageData(0, 0, N, N).data; let b = 384; for (let y = 0; y < 560; y += 3) for (let x = 0; x < N - 384; x++) if (d[(y * N + x) * 4 + 3] > 90 || d[(y * N + N - 1 - x) * 4 + 3] > 90) { if (x < b) b = x; break } c.lado = Math.max(s === 'f' ? 566 : LADO, Math.min(N, N - 2 * b + 26)); let t = 0; while (t < 120 * N && d[t * 4 + 3] < 90) t++; c.alto = Math.max(0, Math.min(84, (t / N | 0) - 14)) }   // coque, rabo e volume pedem mais céu
    return c;
  }
  /* na moldura, o desenho inteiro; `perto`, só rosto e cabelo, na resolução do desenho */
  async function quadro(ap, genero, perto) {
    const c = await desenha({ ...BONECO.PADRAO, ...ap }, sexoDe(ap, genero)), S = perto ? N : SAI, f = tela(S, S), g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; const l = perto ? c.lado : N; g.drawImage(c, (N - l) / 2, Math.min(c.alto, N - l), l, l, 0, 0, S, S); return f;
  }
  /* só a faixa dos olhos, para comparar sobrancelhas: o rosto é pintado uma vez e serve às seis */
  let chT = '', baseT = null;
  async function testa(ap, genero, sobr, [x, y, w, h]) {
    const a = { ...BONECO.PADRAO, ...ap }, s = sexoDe(ap, genero), k = JSON.stringify([s, a.pele, a.olhos, a.olho2, a.olhar, a.detalhes]);
    if (k !== chT) { chT = k; baseT = desenha({ ...a, corte: 'raspado', acess: [], barba: 'sem', roupa: 'uniforme', tinta: null }, s, true); baseT.catch(() => chT = '') }
    const b = await baseT, c = tela(220, 110), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.setTransform(220 / w, 0, 0, 110 / h, -x * 220 / w, -y * 110 / h); g.drawImage(b, 0, 0); const M = BONECO.META; sobrancelhas(g, { ...a, sobr }, s, M); if ((a.detalhes || []).includes('cicatriz')) cicatriz(g, a, s, M); return c;
  }
  const CH = ['corte', 'cor', 'rosto', 'pele', 'olhos', 'barba', 'detalhes', 'roupa', 'olhar', 'olho2', 'mecha', 'cor2', 'tinta', 'acess', 'sobr'];
  function de(ap, genero, perto) {
    const k = JSON.stringify([CH.map(c => ap[c] ?? null), genero === 'a', !!perto]);
    if (!prontos.has(k)) { if (prontos.size > 5) { const [v] = prontos.keys(); prontos.get(v).then(u => u && setTimeout(() => URL.revokeObjectURL(u), 4000)); prontos.delete(v) }
      prontos.set(k, quadro(ap, genero, perto).then(c => new Promise((ok, nao) => c.toBlob(b => b ? ok(URL.createObjectURL(b)) : nao(new Error('sem imagem')), 'image/webp', .92))).catch(() => { prontos.delete(k); return null })) }
    return prontos.get(k);
  }
  /* o retrato de perto, por cima de tudo: fecha no toque, no Esc ou no voltar do aparelho */
  function amplia(ap, genero) {
    if (document.querySelector('.ret-gr')) return; const v = document.createElement('div'), antes = document.activeElement; v.className = 'ret-gr'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Seu retrato de perto');
    v.innerHTML = '<div class="ret-ja"><i class="ret-im"></i><button type="button" aria-label="Fechar o retrato"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>';
    let foi = false; const t0 = performance.now(), fecha = () => { if (foi) return; foi = true; removeEventListener('keydown', tecla, true); solta(); SIS.SOM.tocar('fecha', .5); v.classList.add('sai'); setTimeout(() => v.remove(), SIS.calmo.matches ? 0 : 170); if (antes && antes.isConnected) antes.focus({ preventScroll: true }) };
    const tecla = e => { e.stopImmediatePropagation(); if (e.repeat) { e.preventDefault(); return } if (e.key === 'Escape') { e.preventDefault(); fecha() } else if (e.key === 'Tab') e.preventDefault() }, solta = SIS.camada(fecha); addEventListener('keydown', tecla, true); v.onclick = e => { e.stopPropagation(); if (!(e.detail && performance.now() - t0 < 400)) fecha() };
    document.body.append(v); SIS.SOM.tocar('abre', .5); v.querySelector('button').focus({ preventScroll: true });
    de(ap, genero, true).then(async s => { if (foi) return; if (!s) return fecha(); const i = new Image(); i.alt = 'Seu personagem, de perto'; i.src = s; await i.decode().catch(() => { }); if (!foi) v.querySelector('.ret-im').append(i) });
  }
  return { de, amplia, quadro, testa, sexoDe, SOBR };
})();
