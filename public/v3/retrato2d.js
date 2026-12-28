/* DEVO v3 · RETRATO — o personagem do jogador desenhado (não em pixel), com as mesmas escolhas do espelho.
   O desenho vem em camadas (public/v3/retrato): o corpo com a roupa, os olhos de cada rosto, cada cabelo e cada acessório.
   Aqui elas ganham as cores escolhidas e viram uma imagem só, guardada enquanto a página está aberta.
   RETRATO.de(ap, genero) → Promise do endereço da imagem (null se faltar alguma peça: quem chama segue com o pixel). */
window.RETRATO = (() => {
  const N = 768, SAI = 640, LADO = 612;   // o recorte que vai para a moldura: rosto e ombros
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
    for (let i = 0, p = 0; p < N * N; p++, i += 4) {
      if (!o[i + 3]) continue; const w = m[i] / 255, r = m[i + 1] / 255;
      if (w > 0) for (let q = 0; q < 3; q++) o[i + q] = mistura(o[i + q], o[i + q] * dif[q], w);
      if (r > 0) { const L = (o[i] * 77 + o[i + 1] * 150 + o[i + 2] * 29) >> 8, K = p % N > 384 ? D : E; for (let q = 0; q < 3; q++) o[i + q] = mistura(o[i + q], K[L * 3 + q], r) }
      if (pano && w < .5 && p > N * 540) { const R = o[i], G = o[i + 1], B = o[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B); if (mx < 150 && mx - mn < 62) { const L = (R * 77 + G * 150 + B * 29) >> 8, k = grampo((62 - (mx - mn)) / 14); for (let q = 0; q < 3; q++) o[i + q] = mistura(o[i + q], pano[L * 3 + q], k) } }
    }
    return volta(d);
  }
  function pintaCabelo(im, ap, M) {
    const d = pixels(im), o = d.data, A = tomCabelo(M.cores[ap.cor] || M.cores.castanho), B = ap.mecha && ap.cor2 && M.cores[ap.cor2] ? tomCabelo(M.cores[ap.cor2]) : null;
    let a = N, z = 0; if (B) for (let y = 0; y < N; y++) for (let x = 0; x < N; x += 4) if (o[(y * N + x) * 4 + 3] > 128) { if (y < a) a = y; z = y }
    for (let p = 0, i = 0; p < N * N; p++, i += 4) {
      if (!o[i + 3]) continue; const R = o[i], G = o[i + 1], b = o[i + 2]; if (Math.max(R, G, b) - Math.min(R, G, b) > 46) continue;   // elásticos e fitas ficam como são
      const L = (R * 77 + G * 150 + b * 29) >> 8; let m = 0;
      if (B) {
        const x = p % N, y = (p / N) | 0, fio = Math.sin(x * .23) * 9 + Math.sin(x * .61 + 1.7) * 6;
        if (ap.mecha === 'pontas') m = grampo((y - (a + (z - a) * .6 + fio)) / 10); else if (ap.mecha === 'raiz') m = grampo((a + (z - a) * .2 + fio * .8 - y) / 10);
        else if (ap.mecha === 'metade') m = grampo((x - 384 - (y - a) * .02) / 2 + .5); else m = y < 420 ? Math.max(...[-1, 1].map(s => grampo((15 - Math.abs(x - 384 - s * (46 + (y - a) * .13))) / 3))) : 0;
      }
      for (let q = 0; q < 3; q++) o[i + q] = m ? mistura(A[L * 3 + q], B[L * 3 + q], m) : A[L * 3 + q];
    }
    return volta(d);
  }
  function sobrancelhas(g, ap, s, M) {
    const [hi, ha, ho, k, gr] = SOBR[ap.sobr] || SOBR[s === 'f' ? 'serena' : 'firme'], cor = entre(...[0, 1].map(i => (M.cores[ap.cor] || M.cores.castanho)[i]), .3), f = z => z * z * (3 - 2 * z);
    g.fillStyle = `rgb(${cor.map(Math.round)})`;
    for (const [cx, cy, sg] of [[...OLHOS[s][0], -1], [...OLHOS[s][1], 1]]) {
      const P = []; for (let i = 0; i <= 40; i++) { const t = i / 40, h = t < k ? hi + (ha - hi) * f(t / k) : ha + (ho - ha) * f((t - k) / (1 - k)), e = gr * Math.min(1, .5 + t * 4) * Math.pow(grampo((1 - t) / .7), .85); P.push([cx + sg * (-27 + 72 * t), cy - h, e]) }
      g.beginPath(); P.forEach(([x, y, e], i) => g[i ? 'lineTo' : 'moveTo'](x, y - e * .45)); P.reverse().forEach(([x, y, e]) => g.lineTo(x, y + e * .55)); g.closePath(); g.fill();
    }
  }
  /* as marcas do rosto, no traço do desenho: chapadas, sem borrão */
  function detalhes(g, ap, s, M) {
    const P = M.peles[ap.pele] || M.peles.clara, som = k => `rgb(${P.map((v, i) => Math.round(v * [k, k * .86, k * .82][i]))})`, [[ex, ey], [dx]] = OLHOS[s], tem = x => (ap.detalhes || []).includes(x), boca = s === 'f' ? 441 : 474, meio = 384;
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (tem('corado')) { g.fillStyle = `rgba(${s === 'f' ? '232,92,92' : '214,84,78'},.26)`; for (const x of [ex - 10, dx + 10]) { g.beginPath(); g.ellipse(x, ey + 44, 27, 11, 0, 0, 7); g.fill() } g.strokeStyle = 'rgba(190,58,58,.6)'; g.lineWidth = 2; for (const x of [ex - 10, dx + 10]) for (const k of [-10, 0, 10]) { g.beginPath(); g.moveTo(x + k + 4, ey + 39); g.lineTo(x + k - 3, ey + 49); g.stroke() } }
    if (tem('olheiras')) { g.fillStyle = `rgba(${P.map((v, i) => Math.round(v * [.5, .38, .46][i]))},.42)`; for (const x of [ex, dx]) { g.beginPath(); g.moveTo(x - 34, ey + 16); g.quadraticCurveTo(x, ey + 27, x + 34, ey + 15); g.quadraticCurveTo(x, ey + 43, x - 34, ey + 16); g.fill() } }
    if (tem('sardas')) { g.fillStyle = som(.68); for (const [x, y, r] of [[-62, 40, 2.3], [-50, 47, 1.8], [-39, 41, 2.4], [-71, 50, 1.7], [-30, 51, 1.9], [-56, 57, 1.6], [61, 41, 2.2], [49, 48, 1.9], [38, 42, 2.1], [70, 49, 1.8], [29, 50, 1.8], [55, 58, 1.7], [-8, 40, 1.7], [9, 44, 1.8]]) { g.beginPath(); g.arc(meio + x, ey + y, r, 0, 7); g.fill() } }
    if (tem('pinta')) { g.fillStyle = '#2a1614'; g.beginPath(); g.arc(dx + 6, ey + 37, 3.1, 0, 7); g.fill() }
    if (tem('cicatriz')) { const x = ex - 6; g.strokeStyle = som(.6); g.lineWidth = 4.5; g.beginPath(); g.moveTo(x + 10, ey - 44); g.lineTo(x + 5, ey - 21); g.moveTo(x - 1, ey + 21); g.lineTo(x - 9, ey + 62); g.stroke(); g.strokeStyle = `rgb(${P.map(v => Math.min(255, Math.round(v * 1.05 + 8)))})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 9, ey - 42); g.lineTo(x + 5, ey - 22); g.moveTo(x - 2, ey + 23); g.lineTo(x - 9, ey + 59); g.stroke() }
    if (tem('curativo')) { g.save(); g.translate(dx + 14, ey + 50); g.rotate(-.32); g.beginPath(); g.roundRect(-23, -8, 46, 16, 8); g.fillStyle = '#e8cfa6'; g.fill(); g.strokeStyle = '#3a221c'; g.lineWidth = 1.8; g.stroke(); g.fillStyle = '#f5e6c9'; g.fillRect(-8, -7, 16, 14); g.fillStyle = '#b98d62'; for (const [x, y] of [[-16, -2.5], [-16, 3], [16, -2.5], [16, 3], [-12.5, .5], [12.5, .5]]) { g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill() } g.restore() }
    if (tem('batom')) { const w = s === 'f' ? 24 : 30, y = boca; g.fillStyle = '#a81f33'; g.beginPath(); g.moveTo(meio - w, y); g.quadraticCurveTo(meio - 9, y - 8, meio - 4, y - 7); g.lineTo(meio, y - 4.5); g.lineTo(meio + 4, y - 7); g.quadraticCurveTo(meio + 9, y - 8, meio + w, y); g.quadraticCurveTo(meio, y + 21, meio - w, y); g.fill(); g.strokeStyle = '#3d0a14'; g.lineWidth = 2; g.beginPath(); g.moveTo(meio - w - 2, y - .5); g.quadraticCurveTo(meio, y + 4, meio + w + 2, y - .5); g.stroke(); g.fillStyle = 'rgba(255,190,190,.75)'; g.beginPath(); g.ellipse(meio + 5, y + 7, 6, 1.6, -.1, 0, 7); g.fill() }
    if (tem('lagrima')) { const x = ex - 20, y = ey + 24; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y + 17, x + 7, y + 24); g.arc(x, y + 24, 7, 0, Math.PI); g.quadraticCurveTo(x - 9, y + 17, x, y); g.fillStyle = '#bfe2f4'; g.fill(); g.strokeStyle = '#4c7f9e'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 2.5, y + 22, 1.7, 4, .15, 0, 7); g.fill() }
  }
  const ATRAS = [], ORDEM = ['mascara', 'tapa-olho', 'oculos', 'escuros', 'brincos'];   // estes ficam por baixo da franja; os outros, por cima do cabelo

  async function desenha(ap, s) {
    await BONECO.carregaMeta(); const M = BONECO.META, roupa = ap.roupa || 'uniforme', ac = ap.acess || [], corpo = `corpo-${s}-${roupa}`;
    const barba = ap.barba && ap.barba !== 'sem' ? ap.barba : null;
    const [im, mk, cab, ol, olm, bar, ...pecas] = await Promise.all([imagem(corpo), imagem(corpo + '-m'), imagem(`cabelo-${s}-${ap.corte}`), ap.olhar ? imagem(`olhos-${s}-${ap.olhar}`) : null, ap.olhar ? imagem(`olhos-${s}-${ap.olhar}-m`) : null, barba ? imagem('peca-' + barba) : null, ...ac.map(a => imagem('peca-' + a))]);
    const c = tela(), g = c.getContext('2d');
    if (ol) {   // os olhos do rosto escolhido entram no lugar dos de sempre, com a máscara deles
      const a = tela(), b = tela(), ga = a.getContext('2d'), gb = b.getContext('2d'); ga.drawImage(im, 0, 0, N, N); gb.drawImage(mk, 0, 0, N, N); ga.drawImage(ol, 0, 0, N, N);
      gb.globalCompositeOperation = 'source-over'; gb.drawImage(olm, 0, 0, N, N); g.drawImage(pintaCorpo(a, b, ap, M, s), 0, 0);
    } else g.drawImage(pintaCorpo(im, mk, ap, M, s), 0, 0);
    const cabelo = pintaCabelo(cab, ap, M);
    detalhes(g, ap, s, M);
    if (bar) { const b = pintaCabelo(bar, { cor: ap.cor }, M); g.globalAlpha = barba === 'barba-rala' ? .5 : 1; g.drawImage(b, 0, 0); g.globalAlpha = 1 }
    sobrancelhas(g, ap, s, M);
    // a sombra seca da franja sobre o rosto: o próprio cabelo, um pouco abaixo, só onde há pele
    { const h = tela(), x = h.getContext('2d'), P = M.peles[ap.pele] || M.peles.clara; x.drawImage(cabelo, 3, 13); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${P.map((v, i) => Math.round(v * [.86, .77, .76][i] / v * 255))})`; x.fillRect(0, 0, N, N);
      const k = tela(), y = k.getContext('2d'); const mp = pixels(mk); for (let i = 0; i < mp.data.length; i += 4) mp.data[i + 3] = (i >> 2) < N * 500 ? mp.data[i] : 0; y.putImageData(mp, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(k, 0, 0);
      g.globalCompositeOperation = 'multiply'; g.drawImage(h, 0, 0); g.globalCompositeOperation = 'source-over' }
    ac.forEach((a, i) => { if (ORDEM.includes(a)) g.drawImage(pecas[i], 0, 0, N, N) });
    g.drawImage(cabelo, 0, 0);
    ac.forEach((a, i) => { if (!ORDEM.includes(a)) g.drawImage(pecas[i], 0, 0, N, N) });
    { const d = pixels(cab).data; let t = 0; while (t < 120 * N && d[t * 4 + 3] < 90) t++; c.alto = Math.max(0, Math.min(84, (t / N | 0) - 14)) }   // coque, rabo e volume pedem mais céu
    return c;
  }
  async function quadro(ap, genero) {
    const c = await desenha({ ...BONECO.PADRAO, ...ap }, sexoDe(ap, genero)), f = tela(SAI, SAI), g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, (N - LADO) / 2, c.alto, LADO, LADO, 0, 0, SAI, SAI); return f;
  }
  const CH = ['corte', 'cor', 'rosto', 'pele', 'olhos', 'barba', 'detalhes', 'roupa', 'olhar', 'olho2', 'mecha', 'cor2', 'tinta', 'acess', 'sobr'];
  function de(ap, genero) {
    const k = JSON.stringify([CH.map(c => ap[c] ?? null), genero === 'a']);
    if (!prontos.has(k)) { if (prontos.size > 5) { const [v] = prontos.keys(); prontos.get(v).then(u => u && setTimeout(() => URL.revokeObjectURL(u), 4000)); prontos.delete(v) }
      prontos.set(k, quadro(ap, genero).then(c => new Promise(ok => c.toBlob(b => ok(URL.createObjectURL(b)), 'image/webp', .92))).catch(() => { prontos.delete(k); return null })) }
    return prontos.get(k);
  }
  return { de, quadro, sexoDe, SOBR };
})();
