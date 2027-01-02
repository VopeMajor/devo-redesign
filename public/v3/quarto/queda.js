/* DEVO v3 · a lareira da Casa (notas do Rup, 27/12): o fogo se agita quando alguém chega perto; na primeira vez a pessoa
   tropeça no tapete, cai no fogo e acorda no chão da Torre do Imperador. Depois disso o fogo é passagem para as Torres.
   Tudo sai do boneco de cada jogador (a folha dele), na escala da cena. Sem fala nenhuma: só a animação e o som. */
window.QUEDA = (() => {
  const { calmo, SOM } = SIS, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = k => k * k * (3 - 2 * k);
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g] };
  const espera = ms => new Promise(ok => setTimeout(ok, ms)), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  /* ---------- ruído, para as línguas de fogo ---------- */
  let z = 77; const sorte = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const TAB = Float32Array.from({ length: 4096 }, sorte);
  function macio(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = (j & 63) << 6, q = (j + 1 & 63) << 6, m = i & 63, n = i + 1 & 63; return (TAB[p | m] * (1 - a) + TAB[p | n] * a) * (1 - b) + (TAB[q | m] * (1 - a) + TAB[q | n] * a) * b }

  /* ---------- o fogo da lareira: a mesma chama pintada na sala, solta do fundo e viva ---------- */
  const X0 = 222, Y0 = 130, LW = 34, LH = 33, BASE = 161, TONS = new Set([0xba1c06, 0xd8480a, 0xfe6001, 0xfda80c, 0xfdd645]);
  let chama = null, tijolo = null, agito = 0, forca = null, fagulhas = [], tF = 0;
  function prepara(FD, SW) {
    const [c, g] = tela(LW, LH), [f, h] = tela(LW, LH), a = g.createImageData(LW, LH), b = h.createImageData(LW, LH);
    const em = (x, y) => (y * SW + x) * 4, cor = i => FD[i] << 16 | FD[i + 1] << 8 | FD[i + 2], fogo = (x, y) => y <= BASE && x > 223 && x < 255 && TONS.has(cor(em(x, y)));
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const X = X0 + x, Y = Y0 + y, i = (y * LW + x) * 4; if (!fogo(X, Y)) continue; const k = em(X, Y);
      a.data.set([FD[k], FD[k + 1], FD[k + 2], 255], i);
      // atrás dela, o tijolo mais próximo da mesma fileira, um pouco mais escuro
      let d = 1; while (d < 30 && fogo(X - d, Y) && fogo(X + d, Y)) d++; const n = em(fogo(X - d, Y) ? X + d : X - d, Y), s = .72; b.data.set([FD[n] * s, FD[n + 1] * s, FD[n + 2] * s, 255], i);
    }
    g.putImageData(a, 0, 0); h.putImageData(b, 0, 0); chama = c; tijolo = f;
  }
  function lingua(g, t, cx, alto, larg, fase, vivo) {   // a chama, fileira por fileira: presa na lenha, solta na ponta
    const H = LH - 2, h = Math.round(H * alto), w = Math.round(LW * larg);
    for (let d = 0; d < h; d++) { const k = d / h, s = H - Math.floor(k * H), dx = vivo ? Math.round((Math.sin(t / 165 + fase - k * 4.6) * 1.9 + Math.sin(t / 92 + fase * 2 - k * 8) * .9) * k * (1 + agito * .7)) : 0; g.drawImage(chama, 0, s, LW, 1, cx - (w >> 1) + dx, BASE - d, w, 1) }
  }
  function boca(g) { g.beginPath(); g.moveTo(217, 172); g.lineTo(217, 140); g.lineTo(221, 134); g.lineTo(229, 131); g.lineTo(250, 131); g.lineTo(258, 134); g.lineTo(262, 140); g.lineTo(262, 172); g.closePath(); g.clip() }
  function fogo(g, t, vivo) {
    if (!chama) return; const P = window.QUARTO && QUARTO.P, dt = Math.min(.05, Math.max(0, (t - tF) / 1000)); tF = t;
    const d = P ? Math.hypot(P.x - 240, (P.y - 196) * 1.2) : 999, alvo = forca != null ? forca : lim(1 - (d - 26) / 46) * .95;
    agito += (alvo - agito) * (vivo ? 1 - Math.pow(.02, dt) : 1);
    g.drawImage(tijolo, X0, Y0); g.save(); boca(g);
    const s = vivo ? Math.sin(t / 236) * .035 + Math.sin(t / 91) * .02 : 0, a = Math.min(1, agito);
    if (a > .12) { lingua(g, t, 239 - 9 - Math.round(a * 2), .34 + a * .46 + s, .5 + a * .1, 2.1, vivo); lingua(g, t, 239 + 9 + Math.round(a * 2), .3 + a * .42 - s, .5 + a * .1, 4.4, vivo) }
    lingua(g, t, 239, .84 + a * .15 + s, 1 + a * .12, 0, vivo); g.restore();
    if (vivo && sorte() < dt * (.8 + agito * 16)) fagulhas.push({ x: 230 + sorte() * 18, y: 150 - sorte() * 8, vx: (sorte() - .5) * (5 + agito * 26), vy: -(12 + sorte() * 20 + agito * 14), v: 1, c: sorte() < .4 ? '#fdd645' : '#fe6001', fora: sorte() < agito * .7 });
  }
  function faiscas(g, dt, fora) {
    for (const f of fagulhas) { if (f.fora !== fora) continue; f.x += (f.vx + Math.sin(f.y / 4) * 5) * dt; f.y += f.vy * dt; f.v -= dt * (f.fora ? .8 : 1.5); if (f.fora) f.vy += 26 * dt; if (f.v <= 0 || !f.fora && (f.y < 132 || f.x < 218 || f.x > 261)) continue; g.globalAlpha = lim(f.v * 1.6); g.fillStyle = f.c; g.fillRect(Math.round(f.x), Math.round(f.y), 1, f.v > .6 ? 2 : 1) }
    g.globalAlpha = 1; fagulhas = fagulhas.filter(f => f.v > 0).slice(-50);
  }
  // o clarão que a lareira joga na sala cresce com ela
  const luz = () => 1 + agito * 1.15;

  /* ---------- as poses: recortadas da folha da pessoa (80 × 96, pés na linha 94) ---------- */
  let POSE = null, contra = false;   // contra: na frente do fogo a pessoa escurece, com o fio de luz na borda
  function poses(F) {
    const q = (col, lin) => { const [c, g] = tela(80, 96); g.drawImage(F, col * 80, lin * 96, 80, 96, 0, 0, 80, 96); return [c, g] };
    const OMBRO = 46, MAO = 72, CINT = 71;
    const parte = (col, lin, y0, y1, x0 = 0, x1 = 80) => { const [c, g] = tela(80, 96); g.drawImage(F, col * 80 + x0, lin * 96 + y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); return c };
    const roda1 = (g, img, x, y, n, ax, ay) => { g.save(); g.translate(x, y); g.rotate(n * Math.PI / 180); g.drawImage(img, -ax, -ay); g.restore() };
    // o braço da pessoa, com a manga e a mão dela, endireitado: em dois pedaços, ombro ao cotovelo e cotovelo à mão
    function braco(d, dir) {
      const H = MAO - OMBRO, [b, g] = tela(8, H), o = g.createImageData(8, H);
      for (let y = 0; y < H; y++) { let x = dir ? 62 : 18; while (d[((y + OMBRO) * 80 + x) * 4 + 3] < 128 && x > 17 && x < 63) x += dir ? -1 : 1; for (let k = 0; k < 7; k++) { const s = ((y + OMBRO) * 80 + x + (dir ? -k : k)) * 4, e = (y * 8 + (dir ? 7 - k : k)) * 4; o.data.set(d.subarray(s, s + 4), e) } }
      g.putImageData(o, 0, 0); const l = dir ? 1 : 0; for (const [x, y] of [[l, H - 1], [l + 1, H - 1], [l + 5, H - 1], [l + 6, H - 1], [l, H - 2], [l + 6, H - 2]]) g.clearRect(x, y, 1, 1);   // a mão arredonda
      const [c1, g1] = tela(8, 14), [c2, g2] = tela(8, 14); g1.drawImage(b, 0, 0); g2.drawImage(b, 0, 13, 8, H - 13, 0, 0, 8, H - 13); return [c1, c2];
    }
    // o tronco sem os braços e sem as pernas
    function tronco(lin) { const [c, g] = tela(80, 96); g.drawImage(parte(4, lin, OMBRO - 1, CINT + 1), 0, 0); g.clearRect(18, OMBRO + 3, 14, 40); g.clearRect(51, OMBRO + 3, 14, 40); g.fillStyle = '#1b0c0c'; g.fillRect(32, OMBRO + 4, 1, CINT - OMBRO - 4); g.fillRect(50, OMBRO + 4, 1, CINT - OMBRO - 4); return c }
    const bra = [0, 3].map(l => { const d = parte(4, l, 0, 96).getContext('2d').getImageData(0, 0, 80, 96).data; return [braco(d, 0), braco(d, 1)] });
    const membro = (g, [c1, c2], x, y, a, b) => { const r = a * Math.PI / 180; roda1(g, c2, x - Math.sin(r) * 11, y + Math.cos(r) * 11, b, 4, 1); roda1(g, c1, x, y, a, 4, 2) };
    const cabeca = (col, lin) => parte(col, lin, 0, OMBRO);
    // o cabelo levado pelo vento da queda: os lados sobem e quatro mechas grossas curvam para o mesmo lado, na cor dela
    function vento(img, n) {
      const [c, g] = tela(96, 96), d = img.getContext('2d').getImageData(0, 0, 80, 50).data, a = (x, y) => d[(y * 80 + x) * 4 + 3] > 128, cor = (x, y) => { const i = (y * 80 + x) * 4; return `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` };
      for (let x = 0; x < 80; x++) { const s = Math.max(0, Math.abs(x - 40) - 9); g.drawImage(img, x, 0, 1, OMBRO, x + 8, -Math.round(s * .75), 1, OMBRO) }
      const lado = n & 1 ? -1 : 1;
      for (const [x0, l, h] of [[29, 5, 7], [35, 6, 11], [42, 6, 9], [48, 5, 6]]) {
        let y = 0; while (y < 40 && !a(x0 + 2, y)) y++; if (y > 34) continue; y -= Math.round(Math.max(0, Math.abs(x0 + 2 - 40) - 9) * .75);
        const alto = Math.round(h * .8) + (n + x0) % 2; for (let j = -3; j < alto; j++) { const k = Math.max(0, j / alto), w = Math.max(1, Math.round(l * (1 - k * k * .9))), x = x0 + 8 + Math.round(lado * k * k * 5 + (l - w) / 2), yy = Math.min(44, Math.max(0, y + 5)); g.fillStyle = cor(x0 + 2, yy); g.fillRect(x, y - j, w, 1); if (w > 1 || j === alto - 1) { g.fillStyle = cor(x0 + 2, Math.max(0, y + Math.round(Math.max(0, Math.abs(x0 + 2 - 40) - 9) * .75))); g.fillRect(lado > 0 ? x : x + w - 1, y - j, 1, 1) } }
      }
      return c;
    }
    /* o quadril e as pernas são uma peça só, desenhada na cor da calça de cada roupa: um contorno em volta de tudo, sem emenda
       na cintura nem no joelho. linhas: [quadril, joelho, tornozelo]; a primeira pode ser o próprio quadril, de lado a lado */
    const CALCA = (() => {
      const d = parte(4, 0, 0, 96).getContext('2d').getImageData(0, 0, 80, 96).data, q = new Map();
      for (let y = CINT + 4; y < 87; y++) for (let x = 29; x < 52; x++) { const i = (y * 80 + x) * 4; if (d[i + 3] < 200) continue; const k = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; q.set(k, (q.get(k) || 0) + 1) }
      const c = [...q].map(([k, n]) => ({ c: [k >> 16, k >> 8 & 255, k & 255], n, l: (k >> 16) * .3 + (k >> 8 & 255) * .59 + (k & 255) * .11 })).sort((a, b) => a.l - b.l), tot = c.reduce((a, b) => a + b.n, 0);
      const em = f => { let a = 0; for (const x of c) { a += x.n; if (a >= tot * f) return x.c } return c.at(-1).c }, b = em(.55); return { fio: em(.04).map(v => v * .8), sombra: b.map(v => v * .74), base: b, luz: b.map(v => Math.min(255, v * 1.22 + 6)) };
    })();
    function pecas(g, linhas, longe = false) {
      const [c, h] = tela(112, 112), o = h.createImageData(112, 112);
      for (let y = 0; y < 112; y++) for (let x = 0; x < 112; x++) {
        let m = 9, lado = 0;
        for (const [pts, r0, r1] of linhas) for (let i = 1, n = pts.length - 1; i <= n; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], vx = bx - ax, vy = by - ay, q = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((x + .5 - ax) * vx + (y + .5 - ay) * vy) / q)), dx = x + .5 - ax - vx * k, dy = y + .5 - ay - vy * k, e = Math.hypot(dx, dy) - (r0 + (r1 - r0) * (i - 1 + k) / n); if (e < m) { m = e; lado = -dx * .5 - dy * .85 } }
        if (m > 0) continue; const t = m > -1 ? CALCA.fio : lado > 1.6 ? CALCA.luz : lado < -1.7 ? CALCA.sombra : CALCA.base, i = (y * 112 + x) * 4, f = longe && m <= -1 ? .72 : 1; o.data[i] = t[0] * f; o.data[i + 1] = t[1] * f; o.data[i + 2] = t[2] * f; o.data[i + 3] = 255;
      }
      h.putImageData(o, 0, 0); g.drawImage(c, 0, 0);
    }
    const SAP = 88, sapF = [parte(4, 0, SAP, 96, 28, 40), parte(4, 0, SAP, 96, 41, 54)], meio = img => { const d = img.getContext('2d').getImageData(0, SAP, 80, 1).data; let a = 80, b = 0; for (let x = 0; x < 80; x++) if (d[x * 4 + 3] > 128) { a = Math.min(a, x); b = Math.max(b, x) } return b ? (a + b + 1) / 2 : 40 };
    const vai = ([x, y], gr, n) => { const r = gr * Math.PI / 180; return [x - Math.sin(r) * n, y + Math.cos(r) * n] };   // 0 é para baixo, -90 para a direita
    const calca = (g, sap, tor, gr) => roda1(g, sap, tor[0], tor[1], gr, meio(sap), SAP + 1);
    // de frente, caindo: [ombro, cotovelo] de cada braço, e [coxa, canela] de cada perna
    function caindo(col, n, e, d, pe, pd) {
      const [c, g] = tela(96, 96), Q = [[45, CINT + 2], [53, CINT + 2]], jo = [vai(Q[0], pe[0], 9), vai(Q[1], pd[0], 9)], to = [vai(jo[0], pe[1], 8), vai(jo[1], pd[1], 8)];
      pecas(g, [[[[44.5, CINT], [53.5, CINT]], 5, 5], [[Q[0], jo[0], to[0]], 5, 4], [[Q[1], jo[1], to[1]], 5, 4]]);
      calca(g, sapF[0], to[0], pe[1]); calca(g, sapF[1], to[1], pd[1]);
      membro(g, bra[0][0], 43, 50, e[0], e[1]); membro(g, bra[0][1], 56, 50, -d[0], -d[1]); g.drawImage(tronco(0), 8, 0); g.drawImage(vento(cabeca(col, 0), n), 0, 0); return c;
    }
    const gira = (c, n) => { const l = c.width, [r, g] = tela(112, 112); g.translate(56, 56); g.rotate(n * Math.PI / 4); g.drawImage(c, -l / 2 - (l === 80 ? 2 : 0), -56); return r };
    /* de costas, caindo para dentro do fogo: a cabeça desce atrás dos ombros (ela vai na frente), o tronco encurta,
       e as solas sobem e crescem, porque são o que fica mais perto de quem olha */
    function mergulha(k) {
      const [c, g] = tela(96, 96), q = Math.round(k * 21), alt = Math.round((CINT - OMBRO + 2) * (1 - k * .5)), corta = Math.round(k * 9), base = 94 - (25 - corta) + Math.round(k * 2), top = base - alt, a = 150 + k * 32;
      if (k < .5) { membro(g, bra[1][0], 45, top + 5, a, 176); membro(g, bra[1][1], 54, top + 5, -a, -176) }
      const fim = k > .8, ha = fim ? OMBRO + 2 - q : OMBRO; g.drawImage(cabeca(4, 3), 0, 0, 80, ha, 8, top - OMBRO + 2 + q, 80, ha); g.drawImage(tronco(3), 0, OMBRO - 1, 80, CINT - OMBRO + 2, fim ? 0 : 8, top, fim ? 96 : 80, alt);   // no fim o cabelo é só uma meia-lua acima das costas
      const pern = [parte(1, 3, CINT, 96, 26, 42), parte(3, 3, CINT, 96, 40, 58)];
      for (const [img, x, v, sobe] of [[pern[0], 46, 4 + k * 12, 0], [pern[1], 53, -8 - k * 14, Math.round(4 * k)]]) { g.save(); g.translate(x, base); g.rotate(v * Math.PI / 180); g.drawImage(img, 0, CINT + corta, 80, 25 - corta, -x + 8, -sobe, 80, 25 - corta); g.restore() }
      return c;
    }
    // tropeçando: o corpo já vai, os braços abrem e uma sola aparece
    function tropeca() { const [c, g] = tela(96, 96); g.drawImage(parte(1, 3, CINT, 96, 31, 51), 8, 0); membro(g, bra[1][0], 43, 51, 88, 118); membro(g, bra[1][1], 56, 51, -66, -100); g.drawImage(tronco(3), 8, 1); g.drawImage(cabeca(4, 3), 8, 3); return c }
    /* no chão da torre: de costas no chão, vista de lado (a folha de perfil deitada). Sentar é levantar só o tronco: as pernas ficam onde estão */
    const perfil = col => { const [r, g] = tela(96, 40); g.save(); g.translate(0, 40); g.rotate(-Math.PI / 2); g.drawImage(F, col * 80 + 20, 2 * 96, 40, 96, 0, 0, 40, 96); g.restore(); return r };
    const sombraDe = img => { const [c, g] = tela(96, 40); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(12,8,20,.62)'; g.fillRect(0, 0, 96, 40); return c };
    const piso = img => { const d = img.getContext('2d').getImageData(0, 0, 96, 40).data; let y = 39; for (; y > 0; y--) for (let x = 0; x < 96; x++) if (d[(y * 96 + x) * 4 + 3] > 128) return y; return 39 };
    const assenta = c => { const [r, g] = tela(112, 96); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(12,8,20,.6)'; g.fillRect(0, 0, 112, 96); const [o, h] = tela(112, 96); h.save(); h.beginPath(); h.rect(0, 86, 112, 10); h.clip(); h.drawImage(r, 0, 2); h.restore(); h.drawImage(c, 0, 0); return o };   // a sombra rente, só onde toca o chão
    const QX = 70, QY = 87;   // o quadril no chão: as pernas são as mesmas deitada, levantando e sentada
    // o sapato de lado, com a sola no chão: a cor sai do sapato da própria roupa
    const COURO = (() => { const d = parte(4, 2, 89, 95).getContext('2d').getImageData(0, 0, 80, 96).data, c = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) c.push([d[i], d[i + 1], d[i + 2]]); c.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); return [.05, .45, .9].map(f => c[Math.floor(c.length * f)]) })();
    const sapato = (g, x, longe) => ['.ooooo....', 'olllloo...', 'ommmllloo.', 'ommmmmmmlo', 'oooooooooo'].forEach((l, j) => [...l].forEach((q, i) => { if (q === '.') return; const c = COURO['oml'.indexOf(q)], f = longe ? .78 : 1; g.fillStyle = `rgb(${c.map(v => Math.round(v * f))})`; g.fillRect(Math.round(x) - 4 + i, 90 + j, 1, 1) }));
    const pernas = (g, frente) => {   // as duas dobradas, com a sola no chão: a de trás mais baixa e mais à frente
      const L = [QX - 1, QY + 1], jl = [QX + 21, QY - 8], tl = [QX + 27, QY + 1], jo = [QX + 13, QY - 13], to = [QX + 14, QY + 1];
      if (!frente) { pecas(g, [[[L, jl, tl], 4.8, 3.6]], true); sapato(g, tl[0], true) }
      pecas(g, [[[[QX - 2, QY + 1], jo, to], 5.2, 3.8]]); sapato(g, to[0]);
    };
    function deita(col) {
      const p = perfil(col), [c, g] = tela(112, 96), so = (x0, x1) => { const [k, h] = tela(96, 40); h.drawImage(p, x0, 0, x1 - x0, 40, x0, 0, x1 - x0, 40); return k }, cab = so(0, OMBRO), cor = so(OMBRO, CINT + 1), yc = 94 - piso(cab), yt = 94 - piso(cor) - 1;
      pernas(g); g.drawImage(cor, OMBRO + 1, 0, 3, 40, OMBRO - 5, yt, 6, 40); g.drawImage(cor, 0, yt); g.drawImage(cab, 0, yc); return assenta(c);
    }
    function senta(col, k = 1) {   // k: do chão (0) ao tronco em pé (1)
      const [c, g] = tela(112, 96); pernas(g); roda1(g, parte(col, 2, 0, CINT + 2), QX, QY + 2, -90 * (1 - k), 40, CINT - 1);
      if (k === 1) { const [f, h] = tela(112, 96); pernas(h, true); g.drawImage(f, 74, 0, 38, 96, 74, 0, 38, 96) }   // sentada, a coxa da frente passa por cima da barra da roupa
      return assenta(c);
    }
    const f1 = caindo(5, 0, [118, 150], [70, 104], [24, 6], [-10, 14]), f2 = caindo(6, 1, [66, 98], [122, 158], [8, -14], [-26, -4]), f3 = caindo(5, 2, [140, 112], [138, 108], [30, 12], [-30, -12]);
    /* as poses do alçapão. Braço de dois pedaços que chega aonde se pede; costas em curva, com as costas da roupa vistas de lado */
    const alcanca = (g, br, sx, sy, mx, my, dob = 1) => {
      const l1 = 11, l2 = 13, dx = mx - sx, dy = my - sy, d = Math.max(4, Math.min(l1 + l2 - .1, Math.hypot(dx, dy))), base = Math.atan2(-dx, dy), a = Math.acos(lim((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * dob, r1 = base + a, ex = sx - Math.sin(r1) * l1, ey = sy + Math.cos(r1) * l1;
      membro(g, br, sx, sy, r1 * 180 / Math.PI, Math.atan2(-(mx - ex), my - ey) * 180 / Math.PI);
    };
    const escurece = (c, n) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(20,8,8,${n})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; return c };
    // de perfil, as duas mãos na argola. qx, qy: o quadril; n0, n1: o tombo das costas embaixo e em cima; col: olhos abertos (4) ou apertados (6)
    function puxa(col, qx, qy, n0, n1, mx, my, dob) {
      const [c, g] = tela(112, 96), r0 = n0 * Math.PI / 180, r1 = n1 * Math.PI / 180, mxX = qx + Math.sin(r0) * 11, mxY = qy - Math.cos(r0) * 11, ox = mxX + Math.sin(r1) * 11, oy = mxY - Math.cos(r1) * 11;
      const T = tronco(3), meia = (y0, y1) => { const [k, h] = tela(80, 96); h.drawImage(T, 32, y0, 19, y1 - y0, 33, y0, 14, y1 - y0); return k };
      const [f, h] = tela(112, 96); alcanca(h, bra[0][1], ox + 1, oy + 4, mx + 3, my - 1, dob); g.drawImage(escurece(f, .12), 0, 0);
      const joelho = (tx, ty) => { const dx = tx - qx, dy = ty - qy, d = Math.min(21.5, Math.hypot(dx, dy)), a = Math.acos(d / 22), b = Math.atan2(dx, dy) + a; return [qx + Math.sin(b) * 11, qy + Math.cos(b) * 11] };   // o joelho sempre dobra para a frente
      const L = [40, 88], N = [28, 88]; pecas(g, [[[[qx + 1, qy], joelho(...L), L], 5, 3.7]], true); sapato(g, L[0], true); pecas(g, [[[[qx, qy], joelho(...N), N], 5.4, 3.9]]); sapato(g, N[0]);
      roda1(g, meia(CINT - 13, CINT + 2), qx, qy, n0, 40, CINT); roda1(g, meia(OMBRO - 1, CINT - 9), mxX, mxY, n1, 40, CINT - 11);
      g.drawImage(cabeca(col, 2), Math.round(ox - 40 + Math.sin(r1) * 3), Math.round(oy - OMBRO + 2)); alcanca(g, bra[0][0], ox, oy + 5, mx, my, dob); return c;
    }
    /* agachada sobre o rolo, as duas mãos nele. frente: de quem o traz de volta, vista de frente; n: o pé que avança */
    function empurra(frente, n) {
      const [c, g] = tela(112, 96), l = frente ? 0 : 3, B = bra[frente ? 0 : 1], pe = frente ? 84 : 88, q = frente ? 77 : 79, o = frente ? 62 : 56, my = frente ? 93 : 82, sobe = [n === 1 ? 2 : 0, n === 2 ? 2 : 0], sap = [parte(4, l, SAP, 96, 28, 40), parte(4, l, SAP, 96, 41, 54)];
      const bracos = () => { alcanca(g, B[0], 32, o + 5, frente ? 31 : 24, my, frente ? .5 : 1); alcanca(g, B[1], 50, o + 5, frente ? 50 : 58, my, frente ? -.5 : -1) };
      pecas(g, [[[[37, q], [31, q + 3], [34, pe - sobe[0]]], 5, 4], [[[45, q], [51, q + 3], [47, pe - sobe[1]]], 5, 4]]); calca(g, sap[0], [34, pe - sobe[0]], 6); calca(g, sap[1], [47, pe - sobe[1]], -6);
      if (!frente) bracos(); g.drawImage(tronco(l), 0, OMBRO - 1, 80, CINT - OMBRO + 2, 0, o, 80, q - o + 3); if (frente) bracos();
      g.drawImage(cabeca(n === 1 ? 6 : 4, l), 0, o - OMBRO + 3 + (n ? 1 : 0)); return c;
    }
    /* agachada, de perfil, esfregando com um pano: no chão ou na cama; três pontos da passada */
    const pano = (c, x, y, n) => { const g = c.getContext('2d'); [[-8, -4, 15, 8, '#3a2320'], [-7, -5, 13, 8, '#d8c6b4'], [-7, -5, 10, 3, '#f6ecdc'], [-3, -1, 6, 1, '#a8917e'], [n ? 1 : -5, 0, 4, 3, '#a8323a'], [n ? 2 : -4, 1, 2, 1, '#7c1620'], [n === 1 ? -9 : 6, 0, 2, 3, '#d8c6b4']].forEach(([a, b, w, h, cor]) => { g.fillStyle = cor; g.fillRect(x + a, y + b, w, h) }); return c };
    const esfrega = { chao: [66, 70, 74].map((mx, n) => pano(puxa(4, 31 + n, 78, 58 + n * 2, 82 + n * 2, mx, 86, 1), mx + 3, 90, n)), cama: [64, 69, 74].map((mx, n) => pano(puxa(4, 33 + n, 74, 34 + n * 3, 54 + n * 3, mx, 62, 1), mx + 3, 65, n)) };
    POSE = { esfrega, pega: puxa(4, 31, 78, 48, 70, 73, 65, 1), puxa: [puxa(6, 33, 71, 40, 62, 73, 62, 1), puxa(6, 32, 71, 39, 61, 73, 61, 1)], tranco: puxa(4, 32, 74, 44, 66, 73, 63, 1), empurra: [0, 1, 0, 2].map(n => empurra(false, n)), traz: [0, 1, 0, 2].map(n => empurra(true, n)), passo: q(1, 3)[0], abre: tropeca(), mergulho: [.35, .65, .85, 1].map(mergulha), cai: [0, 1, 2, 3, 4, 5, 6, 7].map(n => gira([f1, f2, f3][(n >> 1) % 3], n)), deita: deita(6), deitaAbre: deita(4), levanta: senta(4, .5), senta: senta(4), sentaPisca: senta(6) }; return POSE;
  }

  /* ---------- o filme: o que cobre a cena inteira ---------- */
  let filme = null, buf = null, bg = null, im = null, tCh = -1e4;
  const FOGO = ['#2b0608', '#6a0d12', '#9e0f2a', '#e03408', '#ff4f12', '#ffb52e', '#ffe066'].map(hex), FRIO = ['#07060c', '#0f0d1c', '#1a1730', '#2b2547', '#40365f', '#6b5a86', '#a893b8'].map(hex), VINHO = ['#14050b', '#2a0a1a', '#451030', '#5c1840', '#742650', '#8c3c66', '#a45a80'].map(hex);   // do fogo ao frio passando pelo vinho
  /* um campo de fogo por pixel, em faixas de cor chapada como a chama pintada. nivel: quanto da tela ele toma, de baixo para
     cima; tunel: o meio abre e as chamas correm para cima dos lados; frio: a cor vai do fogo à noite da torre */
  function campo(W, H, t, { nivel = 1, tunel = 0, frio = 0, corre = 1, cheio = false, de = null }) {
    if (!buf || buf.width !== W || buf.height !== H) { [buf, bg] = tela(W, H); im = bg.createImageData(W, H); tCh = -1e4 }
    if (t - tCh < (W > 300 ? 64 : 48)) return buf; tCh = t; const d = im.data, P = FOGO.map((c, i) => c.map((v, j) => Math.round(frio < .5 ? v + (VINHO[i][j] - v) * frio * 2 : VINHO[i][j] + (FRIO[i][j] - VINHO[i][j]) * (frio * 2 - 1)))), M = Math.max(W, 220), maxi = frio < .5 ? 6 - lim(frio / .14) * 2 : 4 + lim((frio - .5) / .2) * 2, chao = de ? de[1] + 14 + Math.max(0, nivel - .34) * H * 2.2 : H;
    for (let y = 0; y < H; y++) { const sobe = t * .001 * corre * 5.2, onda = Math.sin(y / 17 + t / 190) * 1.1, dy = de ? (y - de[1]) / H : 0, ry = de ? (dy > 0 ? dy * .95 : dy * .8) : 0;
      for (let x = 0; x < W; x++) {
        const u = (x - W / 2) / M * 2, n = macio(x / 9 + onda * .32, y / 48 + sobe) * .62 + macio(x / 4.6 + onda * .5, y / 21 + sobe * 1.7) * .38, i = (y * W + x) * 4;
        let v, miolo = 1;
        if (tunel) v = (Math.abs(u) * 1.55 - .32) * tunel + (n - .42) * 1.5 + (1 - tunel) * .9;
        else { const r = Math.hypot((x - de[0]) / M * 1.15, ry); miolo = (nivel * 1.25 - r) * 3.2 - Math.max(0, y - chao - (macio(x / 7, 3) - .5) * (10 + nivel * 60) + Math.abs(x - de[0]) * .16) * (.09 - .05 * Math.min(1, nivel * 1.4)); v = Math.min(.98, miolo) + (n - .5) * 1.9 + Math.max(0, .55 - r * 3.4) * (nivel < 1 ? 1 : 0) * Math.min(1, Math.max(0, miolo * 3)) }
        // nasce da boca e sobe; por dentro é sempre fechada, e só a borda de fora deixa ver a sala
        if (!cheio && !tunel && nivel < 1.2 && (miolo < .6 ? v <= .42 : false)) { d[i + 3] = 0; continue }
        const c = P[lim(Math.floor(v * 4.4 * maxi / 6), 0, 6)]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      } }
    bg.putImageData(im, 0, 0); return buf;
  }
  const [tmp, tg] = tela(112, 112);
  // a pessoa no meio do fogo: contraluz, com um fio de brasa na borda
  function vulto(g, c, x, y, e, frio, escuro) {
    tg.globalCompositeOperation = 'copy'; tg.drawImage(c, 0, 0); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = `rgba(${frio > .5 ? '16,12,34' : '62,8,12'},${escuro})`; tg.fillRect(0, 0, 112, 112);
    const [b, h] = vulto.b ||= tela(112, 112); h.globalCompositeOperation = 'copy'; h.drawImage(c, 0, 0); h.globalCompositeOperation = 'destination-out'; for (const n of [1, 2, 3, 5, 8, 12, 17, 23, 30]) h.drawImage(c, 0, -n); h.globalCompositeOperation = 'source-in'; h.fillStyle = frio > .5 ? '#a893b8' : '#ffb52e'; h.fillRect(0, 0, 112, 112); tg.drawImage(b, 0, 0); tg.globalCompositeOperation = 'source-over';
    const w = Math.round(112 * e); g.imageSmoothingEnabled = false; g.drawImage(tmp, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
  }
  function brasas(g, W, H, t, n, frio, forte) {
    for (let i = 0; i < n; i++) { const s = TAB[i * 7 & 4095], v = 40 + TAB[i * 13 & 4095] * 130, y = H - ((t / 1000 * v + s * H * 3) % (H + 24)), x = TAB[i * 29 & 4095] * W + Math.sin(t / 260 + i) * 5, l = 1 + v / 45 | 0; g.globalAlpha = forte * (.45 + s * .55); g.fillStyle = frio > .5 ? '#a893b8' : i % 3 ? '#ffb52e' : '#ffe066'; g.fillRect(x | 0, y | 0, 1, l) }
    g.globalAlpha = 1;
  }
  const palpebras = (g, W, H, k) => { if (k >= 1) return; g.fillStyle = '#050408'; const m = H * .52; for (let x = 0; x < W; x += 2) { const u = (x / W - .5) * 2, a = m * (1 - k * (1.25 - u * u * .55)); if (a > 0) { g.fillRect(x, 0, 2, Math.round(a)); g.fillRect(x, H - Math.round(a), 2, Math.round(a)) } } };

  /* ---------- os sons, feitos aqui: o tropeço, o fogo que engole, o vento da queda, o baque ---------- */
  const som = (() => {
    let nb = null; const ac = () => SOM.ligado ? SOM.ctx() : null;
    const ruido = (a, t, dur, f0, f1, vol, q = .8, tipo = 'lowpass') => { if (!nb) { nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), T = a.currentTime + t; s.buffer = nb; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + dur); v.gain.setValueAtTime(.0001, T); v.gain.exponentialRampToValueAtTime(vol, T + dur * .3); v.gain.exponentialRampToValueAtTime(.0001, T + dur); s.connect(f).connect(v).connect(a.destination); s.start(T); s.stop(T + dur + .05); return v };
    const baque = (a, t, f, vol) => { const o = a.createOscillator(), v = a.createGain(), T = a.currentTime + t; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(f * .4, T + .22); v.gain.setValueAtTime(vol, T); v.gain.exponentialRampToValueAtTime(.0001, T + .3); o.connect(v).connect(a.destination); o.start(T); o.stop(T + .32) };
    // ferro: dois parciais desafinados que morrem depressa
    const ferro = (a, t, f, vol, dur) => { for (const [m, k] of [[1, 1], [1.52, .5], [2.76, .28]]) { const o = a.createOscillator(), v = a.createGain(), T = a.currentTime + t; o.type = 'triangle'; o.frequency.value = f * m; v.gain.setValueAtTime(vol * k, T); v.gain.exponentialRampToValueAtTime(.0001, T + dur / m); o.connect(v).connect(a.destination); o.start(T); o.stop(T + dur + .02) } };
    let vivos = [];
    return {
      tropeca() { const a = ac(); if (a) { baque(a, 0, 150, .16); ruido(a, .02, .16, 900, 300, .07) } },
      engole() { const a = ac(); if (a) vivos.push(ruido(a, 0, 1.15, 180, 2400, .3), ruido(a, .1, 1.2, 60, 260, .34)) },
      vento() { const a = ac(); if (a) vivos.push(ruido(a, 0, 2, 1500, 170, .2, 1.4, 'bandpass')) },
      passa() { const a = ac(); if (a) ruido(a, 0, .8, 200, 1700, .24) },
      chao() { const a = ac(); if (a) { baque(a, 0, 92, .34); ruido(a, 0, .22, 500, 120, .16) } },
      // o tapete arrastando na madeira, o rolo que assenta, a argola de ferro e o cadeado que segura a tampa
      pano(d) { const a = ac(); if (a) vivos.push(ruido(a, 0, d, 520, 900, .1, .6), ruido(a, .06, d * .9, 2400, 1700, .022, .8, 'bandpass')) },
      batePano() { const a = ac(); if (a) { baque(a, 0, 84, .13); ruido(a, 0, .2, 620, 160, .09) } },
      argola() { const a = ac(); if (a) { ferro(a, 0, 1480, .035, .22); ferro(a, .05, 2210, .02, .16) } },
      trinco() { const a = ac(); if (a) { baque(a, 0, 118, .2); ruido(a, 0, .12, 700, 240, .1); for (const [t, f, v] of [[.012, 1960, .06], [.07, 2540, .045], [.13, 1720, .035]]) { ferro(a, t, f, v, .12); ruido(a, t, .035, 4200, 2600, v * .9, 1.2, 'bandpass') } } },
      cala() { const a = SOM.ctx(false); if (a) for (const v of vivos) { v.gain.cancelScheduledValues(a.currentTime); v.gain.setTargetAtTime(0, a.currentTime, .05) } vivos = [] },
    };
  })();

  /* ---------- a cena ---------- */
  let correndo = false, pulou = false, acabouDeCair = false;
  const cobre = on => { document.body.classList.toggle('em-queda', on); for (const s of ['.barra-q', '#ctl', '#atalhos']) { const e = document.querySelector(s); if (e) e.inert = on } };
  const roda = (ms, f) => new Promise(ok => { const t0 = performance.now(), v = () => { const k = pulou ? 1 : lim((performance.now() - t0) / ms); f(k); QUARTO.acorda(); k < 1 ? requestAnimationFrame(v) : ok() }; v() });
  // a dobra do tapete, que levanta e prende o pé
  let dobra = 0;
  function tapete(g) {
    if (dobra <= 0) return; const h = dobra * 6, x = 216;
    for (let i = 0; i < 50; i++) { const u = (i + .5) / 50, y = 211 + Math.round(Math.sin(u * 7 + .6) * 1.4), a = Math.round(h * Math.pow(Math.sin(u * Math.PI), .7)); if (a < 1) continue; g.fillStyle = 'rgba(18,2,5,.5)'; g.fillRect(x + i, y + 1, 1, 2); g.fillStyle = '#4f0a12'; g.fillRect(x + i, y + 1 - a, 1, a); g.fillStyle = '#8a161c'; g.fillRect(x + i, y + 1 - a, 1, Math.ceil(a * .6)); g.fillStyle = '#c23a24'; g.fillRect(x + i, y - a, 1, 1); const m = (i + 4) % 17; if (a > 2 && m < 7) { g.fillStyle = '#d8701e'; g.fillRect(x + i, y + 1 - Math.ceil(a * (.35 + .4 * Math.sin(m / 6 * Math.PI))), 1, 1) } }
  }

  /* denovo: quem já abriu as Torres salta por vontade própria (sem o tapete), cai do mesmo jeito e chega ao mapa delas (Rup, 27/12) */
  const porte = () => ({ baixa: .905, media: .952 })[QUARTO.EU.ap.altura] || 1;   // o corpo das quedas é montado na estatura alta: aqui volta à de quem cai
  async function cai(denovo = false) {
    if (correndo) return; correndo = true; pulou = false; QUARTO.trava(true); forca = 1.2; if (denovo) cobre(true); else SOM.tocar('toque', .5);
    const { P, J } = QUARTO, F = QUARTO.ALTA; poses(F); const x0 = P.x, y0 = P.y; P.r = 3; P.anda = false;
    const veste1 = c => { J.pose = c && (g => g.drawImage(c, 0, Math.round(94 - 94 * porte()), c.width, Math.round(c.height * porte()))) }, ida = calmo.matches ? null : roda(420, k => { P.x = x0 + (241 - x0) * suave(k); P.y = y0 + (211 - y0) * suave(k); P.r = 3; veste1(k > .2 && k < .55 ? POSE.passo : null); QUARTO.cola() });
    const r = denovo ? { ok: true } : await PONTE.torre({ op: 'lareira' }); await ida;
    if (!r.ok) { forca = null; correndo = false; J.pose = null; QUARTO.cola(); QUARTO.trava(false); SIS.falha(r.erro); return }
    QUARTO.EU.lareira = true; acabouDeCair = !denovo; let falha = null, chegou = false;
    const torre = denovo ? (chegou = true) : Promise.race([TORRE.traz('imperador', true).then(() => QUARTO.arte('torre')), espera(12000).then(() => { throw new Error('a torre demorou') })]).catch(e => { falha = e }).then(() => { chegou = true });   // os dados e a pintura
    cobre(true); QUARTO.anuncia(denovo ? 'Você salta no fogo da lareira.' : 'Você tropeça no tapete e cai no fogo da lareira.');
    const pula = document.createElement('button'); pula.type = 'button'; pula.className = 'queda-pula'; pula.textContent = 'Pular'; const adianta = () => { pulou = true; pula.classList.add('off'); som.cala() }; pula.onclick = adianta;
    const tecla = e => { if (e.key === 'Tab') { e.preventDefault(); pula.focus() } else if (e.key === 'Escape') { e.preventDefault(); adianta() } }, solta = SIS.camada(adianta); document.addEventListener('keydown', tecla);
    if (!calmo.matches) { document.body.append(pula); setTimeout(() => pula.classList.add('on'), 700) }
    let nivel = 0, corpo = null, esc = 1, alto = 1, dy = 0;
    const veste = c => { corpo = c; J.pose = c && (g => { const h = Math.round(96 * esc * alto * porte()), l = Math.round(c.width * esc); g.drawImage(c, 0, 0, c.width, 96, 40 - (l >> 1), Math.round(94 - 94 * esc * alto * porte()) + dy, l, h) }) };
    if (!calmo.matches) {
      // a dobra do tapete levanta e prende o pé
      veste(POSE.passo); await roda(130, k => { if (!denovo) dobra = k });
      if (!pulou) denovo ? som.passa() : som.tropeca(); forca = 1.5; contra = true; veste(POSE.abre); await roda(210, k => { dy = -Math.round(k * 2); P.y = 211 - 4 * k; QUARTO.cola() });
      // a chama sai da boca da lareira e a recebe: a pessoa só some quando já está coberta
      const boca1 = () => { const c = QUARTO.camera(); return [240 - c.x, 158 - c.y] }; filme = (g, t, W, H) => { if (nivel > 0) g.drawImage(campo(W, H, t, { nivel, corre: .95, de: boca1() }), 0, 0) };
      if (!pulou) som.engole(); J.mergulha = true;
      await roda(560, k => { const q = k * k; veste(POSE.mergulho[Math.min(3, Math.floor(k * 6))]); if (k > .45) J.semSombra = true; esc = 1 - .3 * q; P.y = 207 - 34 * k * (1.3 - .3 * k); dy = 0; nivel = lim((k - .5) / .5) * .26; QUARTO.cola() });
      await roda(200, k => { nivel = .26 + .24 * k }); veste(tela(1, 1)[0]); await roda(380, k => { nivel = .5 + k * .75 });
    }
    // tudo é fogo: o cômodo troca por trás
    let est = { frio: 0, e: 1, i: 0, y: .5, esc: .5, preto: 0 };
    filme = (g, t, W, H) => {
      if (est.torre) { palpebras(g, W, H, est.olho); return }
      if (calmo.matches) { g.fillStyle = '#050408'; g.fillRect(0, 0, W, H); return }
      g.drawImage(campo(W, H, t, { tunel: est.tunel || 0, frio: est.frio, corre: .95, cheio: true }), 0, 0); if (est.tunel > .3 && !est.so) vulto(g, POSE.cai[est.i], W / 2 + Math.sin(t / 310) * 5, H * est.y, est.e, est.frio, est.esc);
      brasas(g, W, H, t, 46, est.frio, 1 - est.preto); if (est.preto) { g.fillStyle = `rgba(5,4,8,${est.preto.toFixed(2)})`; g.fillRect(0, 0, W, H) }
    };
    if (!pulou && !calmo.matches) som.vento(); QUARTO.acorda();
    if (!calmo.matches) { await roda(260, k => { est.tunel = k; est.y = .3 + .1 * k; est.e = 1.5 }); await roda(1750, k => { est.i = Math.floor(k * 13) % 8; est.y = .4 + .14 * Math.sin(k * 2.2); est.e = 1.5 - 1.05 * suave(k); est.frio = suave(lim((k - .3) / .6)); est.esc = .38 + .5 * k }) } else await espera(260);
    // só escurece quando a torre está pronta; até lá as brasas frias continuam correndo, sem ninguém preso no preto
    est.so = true; est.tunel = 1; est.frio = 1; pula.classList.toggle('off', pulou); while (!chegou) { QUARTO.acorda(); await espera(40) }
    const pulouAntes = pulou; pulou = false; if (!calmo.matches) await roda(pulouAntes ? 160 : 420, k => { est.preto = k }); est.preto = 1; pulou = pulou || pulouAntes;
    // o escuro fica na tela até o mapa cobrir a cena
    if (denovo) { solta(); document.removeEventListener('keydown', tecla); pula.remove(); som.cala(); PONTE.fechaCena('torres'); return }
    J.mergulha = J.semSombra = false; veste(null); dobra = 0; forca = null; agito = 0; contra = false; esc = alto = 1; dy = 0;
    const encerra = () => { filme = null; J.pose = null; J.semSombra = false; J.desvio = 0; solta(); document.removeEventListener('keydown', tecla); pula.remove(); cobre(false); correndo = false; som.cala() };
    // já abriu: se a torre não vier, o mapa recebe quem caiu
    try { if (falha || !COMODOS.torre) throw falha; await QUARTO.entra('torre', 'queda') } catch (e) { console.error(e); encerra(); QUARTO.linkSai('torres', 'O mapa das Torres'); return }
    QUARTO.trava(true); J.semSombra = true; J.desvio = 10; J.pose = g => g.drawImage(POSE.deita, 0, 0); QUARTO.P.r = 0; est.torre = true; est.olho = 0; pulou = pulou && !calmo.matches; QUARTO.acorda();
    if (calmo.matches) { est.olho = 1; await espera(900) } else {
      if (!pulou) som.chao(); await roda(520, () => {}); await roda(300, k => { est.olho = .26 * suave(k) }); await roda(230, k => { est.olho = .26 * (1 - suave(k)) }); await roda(200, () => {}); await roda(620, k => { est.olho = suave(k) }); est.olho = 1;
      await roda(420, () => {}); J.pose = g => g.drawImage(POSE.deitaAbre, 0, 0); await roda(240, () => {}); J.pose = g => g.drawImage(POSE.deita, 0, 0); await roda(120, () => {}); J.pose = g => g.drawImage(POSE.deitaAbre, 0, 0); await roda(520, () => {});
      J.pose = g => g.drawImage(POSE.levanta, 0, 0); await roda(170, () => {}); J.pose = g => g.drawImage(POSE.senta, 0, 0); QUARTO.passo(.07, 420); await roda(420, () => {}); J.pose = g => g.drawImage(POSE.sentaPisca, 0, 0); await roda(130, () => {}); J.pose = g => g.drawImage(POSE.senta, 0, 0); await roda(480, () => {});
    }
    encerra(); QUARTO.P.r = 1; QUARTO.passo(.08, 480); QUARTO.cola(); QUARTO.anuncia('Você acorda no chão da Torre do Imperador.'); QUARTO.trava(false);
  }

  /* ---------- depois da primeira vez: atravessar o fogo ---------- */
  function atravessa() {
    if (correndo) return; QUARTO.trava(true); SOM.tocar('toque', .5); document.body.classList.add('janela');
    const v = document.createElement('div'); v.className = 'veu veu-q veu-t ig-rua'; v.innerHTML = `<section class="jan sis-janela queda-j" role="dialog" aria-modal="true" aria-labelledby="qdT" aria-describedby="qdD"><header class="cab"><h2 id="qdT">Atravessar o fogo?</h2></header><p id="qdD">A lareira leva às Torres de Ruptura.</p><div class="queda-pe"><button type="button" class="bt" data-k="n"><span>Ficar</span></button><button type="button" class="bt sim" data-k="s"><span>Atravessar</span></button></div></section>`;
    document.body.append(v); const J = v.firstElementChild, base = ['#palco', '.barra-q', '#ctl'].map(s => document.querySelector(s)); base.forEach(e => { e.inert = true }); SIS.abrir(J, 'abre'); const tA = performance.now(); let foi = false;
    const cedo = () => performance.now() - tA < 350, fecha = sim => { if (foi) return; foi = true; solta(); document.removeEventListener('keydown', tk); SIS.fechar(J, () => { v.remove(); document.body.classList.remove('janela'); base.forEach(e => { e.inert = false }); sim ? cai(true) : QUARTO.trava(false) }) };
    const tk = e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) return e.preventDefault(); if (e.key === 'Escape') { e.preventDefault(); fecha(false) } if (e.key === 'Tab') { const b = [...J.querySelectorAll('button')]; e.preventDefault(); b[(b.indexOf(document.activeElement) + 1) % 2].focus() } };
    const solta = SIS.camada(() => fecha(false)); document.addEventListener('keydown', tk); J.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => cedo() || fecha(b.dataset.k === 's') }); v.addEventListener('pointerdown', e => { if (e.target === v && !cedo()) fecha(false) });
    setTimeout(() => J.querySelector('.sim').focus({ preventScroll: true }), 80);
  }
  const lareira = () => { if (!QUARTO.EU.lareira) return cai(); if (PONTE.d.travas && PONTE.d.travas.torres) { SOM.tocar('erro', .5); SIS.toast(PONTE.d.travas.torres); return } atravessa() };

  return { porte, tela, suave, espera, som, cobre, prepara, fogo, faiscas, luz, tapete, boca, lareira, get contra() { return contra }, get filme() { return filme }, get correndo() { return correndo }, get caiu() { return acabouDeCair }, chegou() { acabouDeCair = false }, poses, get POSE() { return POSE }, campo };
})();
