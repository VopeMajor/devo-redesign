/* DEVO v3 · a janela da Casa aberta para a noite: o céu inteiro em pixel, a cidade embaixo e você no parapeito, de costas.
   Pedido do Rup (27/12). A fala é dele, palavra por palavra. Tudo desenhado aqui, na escala do boneco. */
window.CEU = (() => {
  const { calmo, SOM } = SIS, FALA = '“O céu é tão brilhante. Ser como uma estrela deve ser incrível”';
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
  const sorte = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  // ruído macio, para a nuvem de estrelas
  const TAB = (r => Array.from({ length: 4096 }, () => r()))(sorte(41)), pt = (x, y) => TAB[(y & 63) << 6 | x & 63];
  const macio = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (pt(i, j) * (1 - a) + pt(i + 1, j) * a) * (1 - b) + (pt(i, j + 1) * (1 - a) + pt(i + 1, j + 1) * a) * b };
  const nuvem = (x, y) => macio(x, y) * .5 + macio(x * 2.1 + 9, y * 2.1) * .28 + macio(x * 4.3, y * 4.3 + 5) * .15 + macio(x * 8.7, y * 8.7) * .07;
  const NOITE = [[7, 8, 22], [10, 12, 32], [14, 17, 44], [20, 23, 56], [29, 30, 68], [42, 39, 79], [60, 50, 88], [84, 63, 94]];
  const LEITE = [[34, 34, 74], [52, 48, 96], [78, 68, 118], [112, 96, 142], [156, 136, 168], [206, 188, 196]];
  const ESTRELA = [[255, 250, 235], [206, 220, 255], [255, 220, 176], [226, 206, 255]];

  /* o céu: o degradê pontilhado, o rio de estrelas atravessado, a poeira escura no meio dele */
  function ceu(W, H, hz) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, r = sorte(7), vivas = [];
    const dx = Math.cos(-1.02), dy = Math.sin(-1.02), px = W * .54, py = hz * .5, larg = Math.min(W, hz) * .2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const b = BAYER[(y & 3) << 2 | x & 3], i = (y * W + x) * 4, q = lim(y / hz) ** 1.7 * 6.6 + (nuvem(x / 46, y / 30) - .5) * 1.1;
      let k = NOITE[lim(Math.round(q + b), 0, 7) | 0];
      const u = (x - px) * -dy + (y - py) * dx + (nuvem(x / 60 + 3, y / 60) - .5) * larg * 1.5, corpo = Math.exp(-(u * u) / (larg * larg)), n = corpo < .08 ? 0 : nuvem(x / 22, y / 22 + 40), fenda = corpo < .08 ? 0 : Math.exp(-((u - larg * .12) ** 2) / (larg * larg * .035)) * lim((nuvem(x / 17 + 20, y / 17) - .3) * 2.6);
      const m = corpo * (.35 + n * 1.25) * (1 - fenda * .85) * lim((hz - y) / (hz * .4)) * 6.4 - 1.5;
      if (m + b > 0) k = LEITE[lim(Math.round(m + b), 0, 5) | 0];
      // as estrelas miúdas: mais juntas dentro do rio
      const s = r(); if (y < hz && s < .006 + corpo * .03 * (1 - fenda * .7)) { const e = ESTRELA[r() * 4 | 0], f = .35 + r() * .55; k = k.map((v, j) => Math.round(v + (e[j] - v) * f)) }
      d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // as grandes, que piscam: afastadas umas das outras
    for (let t = 0; t < 900 && vivas.length < 16 + W * hz / 3600; t++) { const x = 3 + r() * (W - 6) | 0, y = 3 + r() * (hz * .86) | 0; if (vivas.every(v => Math.hypot(v.x - x, v.y - y) > 17)) vivas.push({ x, y, t: r() < .16 ? 3 : r() < .45 ? 2 : 1, e: ESTRELA[r() * 4 | 0], f: r() * 6.3, v: 900 + r() * 1700 }) }
    return { c, vivas };
  }
  /* a mesma lua fina que se vê da sala e do quarto, acesa por baixo à direita; o resto dela mal se percebe */
  function lua(R) {
    const n = R * 2 + 1, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), T = ['#fff6dc', '#f4e2b8', '#dcc394', '#a98f78', '#5d5470'];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (x - R) / R, b = (y - R) / R, q = a * a + b * b; if (q > 1) continue; const f = Math.hypot(a + .36, b + .34) - .98, m = nuvem(x / 6 + 11, y / 6) > .54 ? .07 : 0, mar = Math.hypot(a + .32, b + .3) < .27 || Math.hypot(a - .12, b + .42) < .17 || Math.hypot(a + .4, b - .28) < .2, p = BAYER[(y & 3) << 2 | x & 3]; if (f < 0) { g.fillStyle = mar ? '#211f3c' : '#272443'; g.fillRect(x, y, 1, 1); continue } const k = f * 1.5 - m + p * .12; g.fillStyle = T[k > .38 ? 0 : k > .2 ? 1 : k > .09 ? 2 : 3]; g.fillRect(x, y, 1, 1) }
    return c;
  }
  /* a cidade: três fileiras de telhados, torres e chaminés; a névoa separa uma da outra */
  function cidade(W, H, hz, lx) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g0 = c.getContext('2d'), r = sorte(23), luzes = [], fumo = [], dono = new Int8Array(W * H).fill(-1); let vez = 0;
    // cada fileira marca o que cobre: luz ou fumaça de trás não aparece por cima de prédio da frente
    const g = { set fillStyle(v) { g0.fillStyle = v }, fillRect(x, y, w, h) { g0.fillRect(x, y, w, h); for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) dono.fill(vez, j * W + Math.max(0, x), j * W + Math.max(0, Math.min(W, x + w))) } };
    const livre = ([x, y, w, h], f) => { for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) if (dono[j * W + i] > f) return false; return true };
    const COR = [['#2f2c4e', '#3b3659'], ['#1e1c36', '#2b2745'], ['#100f20', '#1d1a30']];
    [0, 1, 2].forEach(f => {
      vez = f;
      const [a, b] = COR[f], chao = hz + [2, 15, 32][f]; let x = -4 - r() * 6;
      while (x < W + 4) {
        const w = Math.round([9, 14, 20][f] + r() * [7, 11, 15][f]), h = Math.round([10, 16, 20][f] + r() * [9, 13, 15][f]), y = Math.round(chao - h), X = Math.round(x), tipo = r(), bico = Math.round(w * (.5 + r() * .25)), D = X + w / 2 < lx ? 1 : 0; g.fillStyle = a;   // D: a aresta clara é a que olha para a lua
        g.fillRect(X, y, w, H - y);
        if (tipo < .2) {   // a torre com flecha e cruz
          const t = Math.max(5, w >> 1), tx = X + (w - t >> 1), ty = y - [9, 14, 18][f], p = [11, 17, 24][f]; g.fillRect(tx, ty, t, y - ty);
          for (let k = 0; k < p; k++) { const l = Math.max(1, Math.round(t * (1 - k / p) ** 1.15)); g.fillStyle = a; g.fillRect(tx + (t - l >> 1), ty - k, l, 1); g.fillStyle = b; g.fillRect(tx + (t - l >> 1) + D * (l - 1), ty - k, 1, 1) }
          g.fillStyle = b; g.fillRect(tx - 1, ty, t + 2, 1); g.fillRect(tx + D * (t - 1), ty, 1, y - ty); g.fillStyle = a; g.fillRect(tx + (t >> 1), ty - p - 4, 1, 5); g.fillRect(tx + (t >> 1) - 1, ty - p - 3, 3, 1);
          if (f) luzes.push([tx + (t >> 1) - 1, ty + 5, 2, 4, r(), f]);
        } else for (let k = 0; k < bico; k++) {   // telhado de duas águas, com o beiral e a aresta que pega a lua
          const l = Math.round((w + 2) * (1 - k / bico)); if (l < 1) break; const ex = X - 1 + (w + 2 - l >> 1); g.fillStyle = a; g.fillRect(ex, y - k, l, 1); g.fillStyle = b; g.fillRect(ex + D * (l - 1), y - k, 1, 1); if (f && k % 3 === 1 && l > 5) for (let q = ex + 2 + (k & 1); q < ex + l - 2; q += 4) g.fillRect(q, y - k, 2, 1);
        }
        if (tipo >= .2 && r() < .6) { const cx = X + 2 + (r() * (w - 6) | 0), cy = y - (bico * .72 | 0) - 3; g.fillStyle = a; g.fillRect(cx, cy, 3, y - cy); g.fillStyle = b; g.fillRect(cx - 1, cy, 5, 1); if (f && r() < .6) fumo.push([cx + 1, cy, r(), f]) }
        g.fillStyle = b; g.fillRect(X + D * (w - 1), y, 1, H - y);
        if (f) for (let yy = y + 4; yy < H - 4; yy += 8) for (let xx = X + 3; xx < X + w - 4; xx += 6) { const s = r(); if (s < (yy < chao - 3 ? .3 : .09)) luzes.push([xx, yy, 2, 3, r(), f]); else if (s < .75) { g.fillStyle = b; g.fillRect(xx, yy, 2, 3) } }
        x += w + (r() < .25 ? 2 : 0);
      }
      if (f < 2) for (let y = chao - 14; y < chao + 4; y++) for (let x = 0; x < W; x++) if ((y - chao + 14) / 18 * .5 > BAYER[(y & 3) << 2 | x & 3] + .47) { g0.fillStyle = f ? 'rgba(52,46,84,.5)' : 'rgba(74,62,102,.5)'; g0.fillRect(x, y, 1, 1) }
    });
    return { c, luzes: luzes.filter(l => livre(l, l[5])), fumo: fumo.filter(([x, y, , f]) => livre([x - 3, y - 18, 11, 18], f)) };
  }
  /* o caixilho da janela visto de perto (redondo no quarto, em ogiva na sala), a parede em volta e o parapeito */
  function moldura(W, H, peito, ogiva) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, r = sorte(5);
    const F = [[16, 7, 8], [122, 62, 30], [168, 92, 42], [108, 50, 27], [82, 36, 22], [70, 30, 20], [92, 42, 24], [54, 22, 17], [20, 9, 9]], cx = (W - 1) / 2, cy = peito * .5, rx = W * .53, ry = peito * .56, e = 3.1;
    const aw = W * .5 - 7, ys = peito * .64, ah = ys - 5;
    // a flor-de-lis do papel de parede, a mesma dos cômodos
    const LIS = ['...#...', '..###..', '..###..', '#..#..#', '##.#.##', '.#####.', '...#...', '..###..', '...#...'], lis = (x, y) => { const l = Math.floor(y / 17), a = ((x + (l & 1) * 10) % 20 + 20) % 20, b = ((y % 17) + 17) % 17; return a < 7 && b < 9 && LIS[b][a] === '#' };
    const dist = (x, y) => { if (ogiva) { const u = Math.abs(x - cx) / aw; if (y >= ys) return (u - 1) * aw; const q = 1.732 * (ys - y) / ah, h = Math.hypot(u + 1, q); return (h - 2) * h / Math.hypot((u + 1) / aw, 1.732 * q / ah) } const a = Math.abs(x - cx) / rx, b = Math.abs(y - cy) / ry, k = (a ** e + b ** e) ** (1 / e); return (k - 1) * Math.min(rx, ry) };
    for (let y = 0; y < peito; y++) for (let x = 0; x < W; x++) {
      const k = dist(x, y); if (k < 0) continue; const i = (y * W + x) * 4, n = (nuvem(x / 3, y / 13) - .5) * 26; let p = F[Math.min(8, k * .8 | 0)];
      if (k > 11) p = lis(x, y) ? [40 + n * .4, 11, 16] : [58 + n * .5, 19 + n * .2, 25 + n * .2]; else if (k > 1.3) p = [p[0] + n, p[1] + n * .55, p[2] + n * .35];
      const sombra = y < cy ? 1 : .86; d[i] = p[0] * sombra; d[i + 1] = p[1] * sombra; d[i + 2] = p[2] * sombra; d[i + 3] = 255;
    }
    for (let y = peito; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, k = y - peito, n = (nuvem(x / 16, y / 2.2) - .5) * 34 + (r() - .5) * 4; let p = k === 0 ? [206, 178, 170] : k === 1 ? [158, 92, 62] : k < 11 ? [112 - k * 2.6 + n, 52 - k * 1.3 + n * .55, 32 - k * .7 + n * .35] : k === 11 ? [150, 78, 40] : k < 14 ? [22, 9, 9] : [60 + n * .8 - Math.min(24, k * .5), 25 + n * .4 - Math.min(9, k * .2), 19 + n * .3];
      d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }

  function abre({ folha, fecha, comodo }) {
    const ogiva = comodo === 'sala';   // a janela da sala termina em ponta; a do quarto é redonda
    const v = document.createElement('div'); v.className = 'ceu-j'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'O céu pela janela'); v.setAttribute('aria-describedby', 'ceuFala');
    v.innerHTML = `<canvas role="img" aria-label="Um céu cheio de estrelas sobre os telhados da cidade, com a lua"></canvas><div class="ceu-cx"><p id="ceuFala">${FALA}</p><button type="button" class="ceu-b">Sair da janela</button></div>`;
    document.body.append(v); document.body.classList.add('janela'); const cv = v.querySelector('canvas'), g = cv.getContext('2d'), fora = ['#palco', '.barra-q', '#ctl', '#atalhos'].map(q => document.querySelector(q)).filter(Boolean); fora.forEach(n => { n.inert = true });
    let W, H, P, C, L, D, M, B, hz, vw = 0, vh = 0, tR = 0, aberto = 0, lx, ly, fim = false, id = 0, ult = 0; const t0 = performance.now();
    function mede() {
      const w = vw = v.clientWidth, h = vh = v.clientHeight, s = Math.max(2, Math.round(Math.min(w / 200, h / 205))); W = Math.ceil(w / s); H = Math.ceil(h / s); cv.width = W; cv.height = H; cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
      const cx = Math.ceil(v.querySelector('.ceu-cx').offsetHeight / s); P = H - Math.max(30, cx + 16); hz = Math.round(P * .8); lx = Math.round(W * (ogiva ? .34 : .25)); ly = Math.round(hz * (ogiva ? .36 : .2)); C = ceu(W, P, hz); L = lua(Math.round(Math.min(W, P) * .075)); D = cidade(W, P, hz, lx); M = moldura(W, H, P, ogiva);
    }
    function pinta(agora) {
      const t = agora - t0, vivo = !calmo.matches; g.drawImage(C.c, 0, 0);
      const R = L.width >> 1; g.globalCompositeOperation = 'lighter'; for (const [q, a] of [[5.2, .07], [2.7, .13]]) { const h = g.createRadialGradient(lx, ly, 0, lx, ly, R * q); h.addColorStop(0, `rgba(255,224,176,${a})`); h.addColorStop(1, 'rgba(255,224,176,0)'); g.fillStyle = h; g.fillRect(lx - R * q, ly - R * q, R * q * 2, R * q * 2) } g.globalCompositeOperation = 'source-over'; g.drawImage(L, lx - R, ly - R);
      for (const s of C.vivas) {
        if (Math.hypot(s.x - lx, s.y - ly) < R * 1.8) continue; const k = vivo ? .62 + .38 * Math.sin(t / s.v * 3 + s.f) : .85, cor = a => `rgba(${s.e},${a.toFixed(2)})`; g.fillStyle = cor(k); g.fillRect(s.x, s.y, 1, 1); if (s.t > 1) { g.fillStyle = cor(k * .62); g.fillRect(s.x - 1, s.y, 3, 1); g.fillRect(s.x, s.y - 1, 1, 3); g.fillStyle = cor(1); g.fillRect(s.x, s.y, 1, 1) } if (s.t > 2) { g.fillStyle = cor(k * .3); g.fillRect(s.x - 4, s.y, 9, 1); g.fillRect(s.x, s.y - 4, 1, 9) }
      }
      // uma estrela cadente de vez em quando
      if (vivo) { const n = Math.floor((t + 5200) / 7400), k = ((t + 5200) % 7400) / 620; if (k < 1) { const r = sorte(n * 91 + 3), x0 = W * (.12 + r() * .5), y0 = hz * (.08 + r() * .3), c = Math.min(W, hz) * .42; for (let q = 0; q < 16; q++) { const e = k - q * .017; if (e < 0) break; g.fillStyle = `rgba(255,248,230,${((1 - q / 16) * Math.sin(Math.PI * k)).toFixed(2)})`; g.fillRect(Math.round(x0 + c * e), Math.round(y0 + c * .46 * e), q < 2 ? 2 : 1, 1) } } }
      g.drawImage(D.c, 0, 0);
      for (const [x, y, w, h, f] of D.luzes) { const k = vivo && f > .8 ? .75 + .25 * Math.sin(t / 300 + f * 40) : 1; g.fillStyle = `rgba(255,${176 + (f * 40 | 0)},92,${(k * .92).toFixed(2)})`; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,150,60,.13)'; g.fillRect(x - 1, y - 1, w + 2, h + 2) }
      for (const [x, y, f] of D.fumo) for (let k = 0; k < 6; k++) { const u = ((vivo ? t / 5200 : .4) + k / 6 + f) % 1; g.fillStyle = `rgba(150,140,176,${(.26 * (1 - u)).toFixed(2)})`; g.fillRect(Math.round(x + Math.sin(u * 5 + f * 9) * 2 + u * 7), Math.round(y - 2 - u * 17), u > .4 ? 3 : 2, 2) }
      g.drawImage(M, 0, 0);
      // você, de costas, encostado no parapeito: a lua pega no lado esquerdo do cabelo
      if (folha) { const x = (W >> 1) - 40, y = P - 57, s = vivo && Math.sin(t / 1600) > .2 ? 1 : 0; if (!B) { const b = B = document.createElement('canvas'); b.width = 80; b.height = 96; const z = b.getContext('2d'); z.drawImage(folha, 320, 288, 80, 96, 0, 0, 80, 96); z.globalCompositeOperation = 'source-atop'; const q = z.createLinearGradient(58, 0, 22, 0); q.addColorStop(0, 'rgba(14,10,34,.62)'); q.addColorStop(.7, 'rgba(24,20,56,.42)'); q.addColorStop(1, 'rgba(150,140,190,.2)'); z.fillStyle = q; z.fillRect(0, 0, 80, 96) } g.drawImage(B, 0, 0, 80, 68, x, y + s, 80, 68); g.drawImage(B, 0, 68, 80, 28, x, y + 68, 80, 28) }
    }
    const roda = a => { if (fim) return; if (a - ult > 66) { ult = a; pinta(a) } if (!calmo.matches) id = requestAnimationFrame(roda) };
    const sai = () => { if (fim) return; fim = true; cancelAnimationFrame(id); clearTimeout(tR); solta(); removeEventListener('resize', torna); document.removeEventListener('keydown', tk, true); SOM.tocar('fecha', .4); v.classList.remove('on'); setTimeout(() => v.remove(), calmo.matches ? 0 : 320); document.body.classList.remove('janela'); fora.forEach(n => { n.inert = false }); fecha() };
    const torna = () => { clearTimeout(tR); tR = setTimeout(() => { if (v.clientWidth === vw && v.clientHeight === vh) return; mede(); pinta(performance.now()) }, 150) }, tk = e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); else if (['Escape', 'e', 'E'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) sai() } else if (e.key === 'Tab') { e.preventDefault(); b.focus() } }, solta = SIS.camada(sai), b = v.querySelector('button');
    mede(); pinta(performance.now()); addEventListener('resize', torna); document.addEventListener('keydown', tk, true); b.onclick = e => { if (e.detail && performance.now() - aberto < 400) return; sai() };   // o segundo toque de um toque duplo não fecha
    SOM.tocar('abre', .4); void v.offsetWidth; v.classList.add('on'); aberto = performance.now(); b.focus({ preventScroll: true }); if (!calmo.matches) id = requestAnimationFrame(roda);
  }
  return { abre };
})();
