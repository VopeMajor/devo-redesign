/* DEVO v3 — o motor da casa em corte isométrico.
   Tudo é pintado pixel a pixel por código, numa projeção 2:1:
     tela x = O.x + wx − wy     tela y = O.y + (wx + wy)/2 − z
   (wx corre ao longo da parede do fundo à direita, wy ao longo da parede do fundo à esquerda, z sobe).
   Cada pixel guarda a cor de base, a posição no espaço, a normal e a profundidade (wx + wy + z: quanto maior, mais perto).
   No fim, a luz é calculada pixel a pixel a partir das fontes do cômodo (fogo, velas, lua) e cai em faixas, com um
   pontilhado 2×2 nas passagens, como pixel art feita à mão. */
(function () {
  const CACHE_COR = new Map();
  const cor = c => { if (typeof c !== 'string') return c; let v = CACHE_COR.get(c); if (!v) { v = [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255]; CACHE_COR.set(c, v) } return v };
  const mix = (a, b, t) => { a = cor(a); b = cor(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] };
  const mul = (a, k) => { a = cor(a); return [a[0] * k, a[1] * k, a[2] * k] };

  /* uma folha de pintura: cor, posição, normal, profundidade, cômodo e um "pedaço" (para recortar móveis) */
  function Folha(x0, y0, W, H) {
    const n = W * H;
    return { x0, y0, W, H, a: new Float32Array(n * 3), m: new Uint8Array(n), p: new Float32Array(n * 3), nv: new Float32Array(n * 3), d: new Float32Array(n).fill(-1e9), cx: new Uint8Array(n), ao: new Float32Array(n).fill(1) };
  }
  // o estado do pincel: em que folha, em que cômodo (origem O e índice) e com que desvio de profundidade
  const P = { F: null, O: [0, 0], bx: 0, vies: 0, emite: false };
  function usar(F, O, bx) { P.F = F; P.O = O; P.bx = bx; P.vies = 0; P.emite = false }
  function ponto(px, py, c, wx, wy, wz, nx, ny, nz, d) {
    const F = P.F, x = px - F.x0, y = py - F.y0; if (x < 0 || y < 0 || x >= F.W || y >= F.H) return;
    const i = y * F.W + x; d += P.vies; if (d <= F.d[i]) return; F.d[i] = d;
    let e = P.emite; if (typeof c === 'string' && c[0] === '*') { e = true; c = c.slice(1) } // '*#rrggbb': brilha sozinho (vidro com lua, chama, brasa)
    c = cor(c); F.a[i * 3] = c[0]; F.a[i * 3 + 1] = c[1]; F.a[i * 3 + 2] = c[2];
    F.m[i] = e ? 2 : 1; F.p[i * 3] = wx; F.p[i * 3 + 1] = wy; F.p[i * 3 + 2] = wz; F.nv[i * 3] = nx; F.nv[i * 3 + 1] = ny; F.nv[i * 3 + 2] = nz; F.cx[i] = P.bx;
  }
  const proj = (wx, wy, z) => [P.O[0] + wx - wy, P.O[1] + (wx + wy) / 2 - z];

  /* um plano retangular: eixo 'z' (chão, tampo: a=wx, b=wy), 'x' (wx = c: a=wy, b=z) ou 'y' (wy = c: a=wx, b=z).
     sh(a, b, px, py) devolve a cor (ou nada, para deixar furado). */
  function plano(eixo, c, a0, a1, b0, b1, sh, n) {
    const cs = eixo === 'z' ? [[a0, b0, c], [a1, b0, c], [a0, b1, c], [a1, b1, c]] : eixo === 'x' ? [[c, a0, b0], [c, a1, b0], [c, a0, b1], [c, a1, b1]] : [[a0, c, b0], [a1, c, b0], [a0, c, b1], [a1, c, b1]];
    const s = cs.map(q => proj(...q)), xs = s.map(q => q[0]), ys = s.map(q => q[1]);
    const X0 = Math.floor(Math.min(...xs)), X1 = Math.ceil(Math.max(...xs)), Y0 = Math.floor(Math.min(...ys)), Y1 = Math.ceil(Math.max(...ys));
    const [nx, ny, nz] = n || (eixo === 'z' ? [0, 0, 1] : eixo === 'x' ? [1, 0, 0] : [0, 1, 0]);
    for (let py = Y0; py < Y1; py++) for (let px = X0; px < X1; px++) {
      const X = px + .5 - P.O[0], Y = py + .5 - P.O[1];
      let wx, wy, wz, a, b;
      if (eixo === 'z') { const sxy = 2 * (Y + c); wx = (sxy + X) / 2; wy = (sxy - X) / 2; wz = c; a = wx; b = wy }
      else if (eixo === 'x') { wx = c; wy = c - X; wz = (c + wy) / 2 - Y; a = wy; b = wz }
      else { wy = c; wx = X + c; wz = (wx + c) / 2 - Y; a = wx; b = wz }
      if (a < a0 || a >= a1 || b < b0 || b >= b1) continue;
      const k = sh(a, b, px, py); if (!k) continue;
      ponto(px, py, k, wx, wy, wz, nx, ny, nz, wx + wy + wz);
    }
  }
  /* uma caixa: tampo e as duas faces que se veem. f = {topo, x, y} (sombreadores; uma cor serve) */
  function caixa(x0, y0, z0, dx, dy, dz, f) {
    const g = v => typeof v === 'function' ? v : () => v;
    const top = g(f.topo || f.cor), fx = g(f.x || f.cor), fy = g(f.y || f.cor);
    if (f.topo !== null) plano('z', z0 + dz, x0, x0 + dx, y0, y0 + dy, (a, b, px, py) => top(a - x0, b - y0, px, py));
    plano('x', x0 + dx, y0, y0 + dy, z0, z0 + dz, (a, b, px, py) => fx(a - y0, b - z0, px, py));
    plano('y', y0 + dy, x0, x0 + dx, z0, z0 + dz, (a, b, px, py) => fy(a - x0, b - z0, px, py));
  }
  /* um cilindro em pé (pés de mesa, velas, potes, o pêndulo do relógio): lateral com normal redonda + tampo */
  function cilindro(cx, cy, z0, z1, r, lado, topo) {
    const lad = typeof lado === 'function' ? lado : () => lado, tp = topo == null ? lad : typeof topo === 'function' ? topo : () => topo;
    const [sx, sy] = proj(cx, cy, 0), X0 = Math.floor(sx - r * 1.42 - 1), X1 = Math.ceil(sx + r * 1.42 + 1), Y0 = Math.floor(sy - z1 - r - 1), Y1 = Math.ceil(sy - z0 + r + 1);
    for (let py = Y0; py < Y1; py++) for (let px = X0; px < X1; px++) {
      const X = px + .5 - P.O[0], Y = py + .5 - P.O[1];
      // o tampo
      if (topo !== false) { const sxy = 2 * (Y + z1), wx = (sxy + X) / 2, wy = (sxy - X) / 2, dx = wx - cx, dy = wy - cy; if (dx * dx + dy * dy <= r * r) { const k = tp(dx / r, dy / r, px, py, true); if (k) ponto(px, py, k, wx, wy, z1, 0, 0, 1, wx + wy + z1) } }
      // a lateral (o lado de cá)
      const q = (X - (cx - cy)) / r / Math.SQRT2; if (q < -1 || q > 1) continue;
      const th = Math.acos(q) - Math.PI / 4, co = Math.cos(th), si = Math.sin(th), wx = cx + r * co, wy = cy + r * si, wz = (wx + wy) / 2 - Y;
      if (wz < z0 || wz >= z1) continue;
      const k = lad(th, wz - z0, px, py, false); if (k) ponto(px, py, k, wx, wy, wz, co, si, 0, wx + wy + wz);
    }
  }
  /* um desenho em pixel colado num plano (quadro, janela, papel, carta): linhas de texto + cores */
  function decalque(eixo, c, a0, b0, linhas, cores, n) {
    const [nx, ny, nz] = n || (eixo === 'z' ? [0, 0, 1] : eixo === 'x' ? [1, 0, 0] : [0, 1, 0]);
    linhas.forEach((l, j) => [...l].forEach((ch, i) => {
      const k = cores[ch]; if (!k) return;
      let wx, wy, wz;
      if (eixo === 'z') { wx = a0 + i + .5; wy = b0 + j + .5; wz = c } else if (eixo === 'x') { wx = c; wy = a0 + i + .5; wz = b0 - j - .5 } else { wy = c; wx = a0 + i + .5; wz = b0 - j - .5 }
      const [sx, sy] = proj(wx, wy, wz); ponto(Math.floor(sx), Math.floor(sy), k, wx, wy, wz, nx, ny, nz, wx + wy + wz + .3);
    }));
  }
  /* pixel solto na tela, com uma posição no espaço para a luz (detalhe miúdo: chama, gota, brilho) */
  function solto(px, py, k, wx, wy, wz, n) { const [nx, ny, nz] = n || [.6, .6, .5]; ponto(px, py, k, wx, wy, wz, nx, ny, nz, wx + wy + wz + 1) }

  /* ---------------- a luz ---------------- */
  const BAYER = [0, .5, .75, .25];
  // sombra fria, luz quente: as faixas sobem em degraus de 2^(1/3)
  function assar(F, luzes, amb, opt = {}) {
    const cv = document.createElement('canvas'); cv.width = F.W; cv.height = F.H;
    const g = cv.getContext('2d'), im = g.createImageData(F.W, F.H), o = im.data;
    const passos = opt.passos || 3, frio = cor(amb.frio || '#1b2340');
    for (let y = 0; y < F.H; y++) for (let x = 0; x < F.W; x++) {
      const i = y * F.W + x; if (!F.m[i]) continue;
      const ar = F.a[i * 3], ag = F.a[i * 3 + 1], ab = F.a[i * 3 + 2];
      let r, gg, b;
      if (F.m[i] === 2) { r = ar; gg = ag; b = ab }
      else {
        const px = F.p[i * 3], py = F.p[i * 3 + 1], pz = F.p[i * 3 + 2], nx = F.nv[i * 3], ny = F.nv[i * 3 + 1], nz = F.nv[i * 3 + 2];
        const A = amb.cx ? amb.cx[F.cx[i]] || amb : amb;
        // o ambiente: céu de cima um pouco mais claro; as faces que olham para a frente recebem um pouco mais
        const fa = A.i * (.62 + .22 * nz + .1 * nx + .06 * ny);
        let lr = A.cor[0] * fa, lg = A.cor[1] * fa, lb = A.cor[2] * fa;
        const L = luzes[F.cx[i]] || [];
        for (let k = 0; k < L.length; k++) {
          const l = L[k]; let dx = l.x - px, dy = l.y - py, dz = l.z - pz; const d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) || 1;
          if (l.max && d > l.max) continue;
          let at = l.i / (1 + d2 / (l.r * l.r)); if (l.max) { const u = d / l.max; at *= (1 - u * u) * (1 - u * u) }
          let lam = (dx * nx + dy * ny + dz * nz) / d; lam = Math.max(0, lam * .78 + .22);
          if (l.dir) { const c = -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / d; if (c < l.cone) continue; at *= Math.min(1, (c - l.cone) / .12) }
          lr += l.cor[0] * at * lam; lg += l.cor[1] * at * lam; lb += l.cor[2] * at * lam;
        }
        const ao = F.ao[i]; lr *= ao; lg *= ao; lb *= ao;
        // em faixas: o brilho cai no degrau de baixo ou de cima conforme o pontilhado
        const s = Math.max(lr, lg, lb, 1e-4), t = Math.log2(s) * passos, fl = Math.floor(t), q = Math.pow(2, (fl + (t - fl > .6 + BAYER[(y & 1) * 2 + (x & 1)] * .32 ? 1 : 0)) / passos), k = q / s; // faixa lisa; o pontilhado só na costura entre duas faixas
        lr *= k; lg *= k; lb *= k;
        r = ar * lr; gg = ag * lg; b = ab * lb;
        // onde é escuro, a cor puxa para o azul-noite
        const sombra = Math.max(0, Math.min(1, (.45 - q) / .45)) * .35; r += (frio[0] - r) * sombra * .5; gg += (frio[1] - gg) * sombra * .5; b += (frio[2] - b) * sombra * .5;
      }
      const j = i * 4; o[j] = Math.min(255, r * 255 + .5); o[j + 1] = Math.min(255, gg * 255 + .5); o[j + 2] = Math.min(255, b * 255 + .5); o[j + 3] = 255;
    }
    // o contorno: a borda de fora escurece; onde há um degrau de profundidade, o pixel de trás ganha a linha
    if (opt.contorno !== false) {
      const W = F.W, H = F.H, sai = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; if (!F.m[i] || F.m[i] === 2) continue; const d = F.d[i];
        let borda = 0;
        for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + ax, Y = y + ay; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X;
          if (!F.m[j]) { if (opt.fora !== false) borda = Math.max(borda, 2) } else if (F.d[j] - d > (opt.degrau || 7)) borda = Math.max(borda, 1);
        }
        sai[i] = borda;
      }
      for (let i = 0; i < W * H; i++) if (sai[i]) { const k = sai[i] === 2 ? .5 : .62, j = i * 4; o[j] *= k; o[j + 1] *= k; o[j + 2] *= k * 1.06 }
    }
    g.putImageData(im, 0, 0); return cv;
  }
  /* a luz num ponto qualquer (para tingir o boneco): devolve [r, g, b] já em faixas */
  function luzEm(luzes, amb, bx, x, y, z) {
    const A = amb.cx ? amb.cx[bx] || amb : amb, fa = A.i * .8;
    let lr = A.cor[0] * fa, lg = A.cor[1] * fa, lb = A.cor[2] * fa;
    (luzes[bx] || []).forEach(l => {
      const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); if (l.max && d > l.max) return;
      let at = l.i / (1 + d2 / (l.r * l.r)); if (l.max) { const u = d / l.max; at *= (1 - u * u) * (1 - u * u) }
      if (l.dir) { const c = -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / d; if (c < l.cone) return; at *= Math.min(1, (c - l.cone) / .12) }
      const lam = Math.max(0, ((dx + dy) * .7 / d) * .6 + .4); lr += l.cor[0] * at * lam; lg += l.cor[1] * at * lam; lb += l.cor[2] * at * lam;
    });
    return [lr, lg, lb];
  }
  /* sombra de contato: o chão escurece perto das paredes e embaixo/em volta de cada móvel */
  function oclusao(F, pegadas, opt = {}) {
    for (let i = 0; i < F.W * F.H; i++) {
      if (F.m[i] !== 1) continue; const bx = F.cx[i], wx = F.p[i * 3], wy = F.p[i * 3 + 1], wz = F.p[i * 3 + 2], nz = F.nv[i * 3 + 2];
      let k = 1;
      if (nz > .9 && wz < .5) { // chão
        k *= 1 - .34 * Math.exp(-Math.max(0, wx) / 5) - .34 * Math.exp(-Math.max(0, wy) / 5);
        (pegadas[bx] || []).forEach(([x0, y0, x1, y1, f = 1]) => { const dx = Math.max(x0 - wx, 0, wx - x1), dy = Math.max(y0 - wy, 0, wy - y1), dd = Math.hypot(dx, dy); k *= 1 - f * (dd < .01 ? .62 : .5 * Math.exp(-dd / 4.5)) });
      } else if (nz < .1 && wz < 14) k *= 1 - .3 * Math.exp(-wz / 4); // o pé das paredes
      F.ao[i] = Math.max(.18, k);
    }
  }
  /* recorta o retângulo de tela de uma caixa do espaço (para dar a cada móvel a sua folha) */
  function retTela(O, x0, y0, z0, x1, y1, z1, m = 2) {
    const cs = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) cs.push([O[0] + x - y, O[1] + (x + y) / 2 - z]);
    const X0 = Math.floor(Math.min(...cs.map(c => c[0]))) - m, X1 = Math.ceil(Math.max(...cs.map(c => c[0]))) + m, Y0 = Math.floor(Math.min(...cs.map(c => c[1]))) - m, Y1 = Math.ceil(Math.max(...cs.map(c => c[1]))) + m;
    return [X0, Y0, X1 - X0, Y1 - Y0];
  }
  // aparo: tira as bordas vazias de uma folha já assada (para o móvel ocupar só o que precisa)
  function aparar(cv, x0, y0) {
    const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data; let a = cv.width, b = cv.height, c = -1, e = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3]) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > e) e = y }
    if (c < 0) return { cv, x: x0, y: y0 };
    const o = document.createElement('canvas'); o.width = c - a + 1; o.height = e - b + 1; o.getContext('2d').drawImage(cv, -a, -b); return { cv: o, x: x0 + a, y: y0 + b };
  }

  window.ISO = { cor, mix, mul, Folha, usar, ponto, proj, plano, caixa, cilindro, decalque, solto, assar, luzEm, oclusao, retTela, aparar, P };
})();
