/* Bomba Quente: o palco em 2.5D. WebGL puro, sem biblioteca: um programa, um buffer, umas 30 chamadas por quadro.
   O tambor, as barras e o chão são 3D de verdade; o que fica de pé é desenho. Os bonecos são montados em peças
   (corpo, duas pernas em 16 posições) e orelhas, cachecol, braços e cabeça se dobram a cada quadro da tela.
   Não sabe regra nenhuma: recebe o jogo (bomba-regras.js) e desenha. */
(function () {
  const A = SIS.bombaAtlas, IMG = n => `img-jogos/bq-${n}.webp`, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mist = (a, b, k) => a + (b - a) * k, sobe = k => 1 - (1 - k) ** 3, P12 = t => Math.floor(t * 24) / 24, suave = k => k * k * (3 - 2 * k);
  const RT = 10.05, LADO = 2.1, ALT = 3.4, TAU = Math.PI * 2, { sin, cos, abs, floor, min, max, hypot } = Math;
  const VS = 'attribute vec4 p;attribute vec2 u;attribute vec4 c;varying vec2 v;varying vec4 k;void main(){gl_Position=p;v=u;k=c;}', FS = 'precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D t;void main(){vec4 x=texture2D(t,v);gl_FragColor=vec4(x.rgb*k.rgb,x.a)*k.a;}';
  const VX = 10, CAP = 9000;

  /* ---------- as folhas: carregadas uma vez por sessão, com insistência se a rede falhar ---------- */
  const cache = {}, leve = matchMedia('(max-width:760px),(max-height:500px)'), puxa = (src, vez = 0) => new Promise(ok => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => ok(i)); i.onerror = () => vez < 4 ? setTimeout(() => puxa(src, vez + 1).then(ok), 600 * (vez + 1)) : ok(null); i.src = src + (vez ? '?t=' + vez : '') });
  const folha = (n, m = leve.matches) => { const s = IMG(n + (m && n !== 'lado' ? '-m' : '')); return cache[s] || (cache[s] = puxa(s).then(i => { if (!i) delete cache[s]; return i })) };
  const BASE = ['gente2', 'coisas', 'tampo', 'lado', 'cena1', 'fundo1'];

  function palco(cv, { calma = () => false } = {}) {
    let gl = null, pr, bf, loc, T = {}, W = 1, H = 1, asp = 1, pronto = false, perdido = false; const D = new Float32Array(CAP * VX); let n = 0, tex = null, chamadas = 0;
    function liga() {
      const o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', premultipliedAlpha: true }; gl = cv.getContext('webgl2', o) || cv.getContext('webgl', o); if (!gl) { api.motivo = 'webgl'; return false } if (G3) { try { G3.morre() } catch { } G3 = null } if (bf) { gl.deleteBuffer(bf); gl.deleteProgram(pr) }
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x }; pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
      bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);[['p', 4, 0], ['u', 2, 4], ['c', 4, 6]].forEach(([a, k, o]) => { const l = gl.getAttribLocation(pr, a); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, VX * 4, o * 4) }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); try { G3 = SIS.bombaGente.gente(gl) } catch (e) { G3 = null; gl.bindFramebuffer(gl.FRAMEBUFFER, null); console.warn('bonecos 3D', e) } volta2d(); return true;
    }
    let G3 = null; const ATR = [['p', 4, 0], ['u', 2, 4], ['c', 4, 6]]; function volta2d() { gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, bf); for (const [a, k, o] of ATR) { const l = gl.getAttribLocation(pr, a); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, VX * 4, o * 4) } }
    async function textura(nome) {
      if (T[nome]) return T[nome]; const im = await folha(nome); if (!im || !gl || perdido) return null; if (T[nome]) return T[nome]; const t = gl.createTexture(), v2 = 'WebGL2RenderingContext' in window && gl instanceof WebGL2RenderingContext; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, nome === 'lado' ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (v2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); tex = null; return T[nome] = t;
    }
    const solta = nome => { if (T[nome]) { gl.deleteTexture(T[nome]); delete T[nome] } };
    /* o quadro inteiro é montado antes e enviado UMA vez, num buffer novo: a placa do celular nunca espera por ele */
    const TR = []; let ini = 0, passou = false; function corta1() { if (n > ini) { TR.push(tex, ini, n - ini); ini = n } } function manda() { corta1(); if (n) { gl.bufferData(gl.ARRAY_BUFFER, D.subarray(0, n * VX), gl.DYNAMIC_DRAW); { let k = 0; for (const f of TR) if (typeof f === 'function') chamadas += f.antes(k++ % 2); if (k) volta2d() } for (let i = 0; i < TR.length; i += 3) { if (typeof TR[i] === 'function') { chamadas += TR[i](); volta2d(); continue } const op = !i && !passou && TR[0] && TR[0].startsWith('fundo') && TR[2] === 6; gl[op ? 'disable' : 'enable'](gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, T[TR[i]] || null); gl.drawArrays(gl.TRIANGLES, TR[i + 1], TR[i + 2]); chamadas++ } } n = ini = TR.length = 0; passou = true }
    const usa = nome => { if (tex !== nome) { corta1(); if (n > CAP - 900) manda(); tex = nome } return !!T[nome] };
    let cr = 1, cg = 1, cb = 1, ca = 1; const cor = (r = 1, g = 1, b = 1, a = 1) => { cr = r; cg = g; cb = b; ca = a };
    function vt(p, u, v) { let o = n++ * VX; D[o++] = p[0]; D[o++] = p[1]; D[o++] = 0; D[o++] = p[2]; D[o++] = u; D[o++] = v; D[o++] = cr; D[o++] = cg; D[o++] = cb; D[o] = ca }
    function quad(a, b, c, d, u0, v0, u1, v1) { if (n > CAP - 12) manda(); vt(a, u0, v0); vt(b, u1, v0); vt(c, u1, v1); vt(a, u0, v0); vt(c, u1, v1); vt(d, u0, v1) }

    /* ---------- câmera e tambor ---------- */
    const cam = { x: 0, z: 0, d: 34, el: .66, lado: 0 }, mira = { x: 0, z: 0, d: 34 }; let F = 1, sx = 0, sy = 0, Cc = [0, 0, 0], Cu = [0, 1, 0], Cf = [0, 0, -1], base = [1, 0, 0, 0, 1, 0, 0, 0, 1]; const FOV = .30;
    function prepara(tl, treme, vira) {
      const el = cam.el, ce = cos(el), se = sin(el); Cc = [cam.x, se * cam.d - .6, cam.z + ce * cam.d]; Cu = [0, ce, -se]; Cf = [0, -se, -ce]; F = 1 / Math.tan(FOV); sx = treme[0]; sy = treme[1];
      const m = hypot(tl[0], tl[1]), th = m * .85 * vira, dx = m > 1e-4 ? tl[0] / m : 1, dz = m > 1e-4 ? tl[1] / m : 0, c = cos(th), s = sin(th);
      /* v = d·(v·d) + e·(v·e) + y; o lado d desce */
      base = [dx * dx * c + dz * dz, s * dx, dx * dz * (c - 1), -s * dx, c, -s * dz, dx * dz * (c - 1), s * dz, dz * dz * c + dx * dx];
    }
    const mundo = (x, y, z) => [base[0] * x + base[1] * y + base[2] * z, base[3] * x + base[4] * y + base[5] * z, base[6] * x + base[7] * y + base[8] * z];
    const tela = (x, y, z) => { const a = x - Cc[0], b = y - Cc[1], c = z - Cc[2], w = b * Cf[1] + c * Cf[2]; return [F / asp * a + (sx + DX) * w, F * (b * Cu[1] + c * Cu[2]) + sy * w + DY * w, w] };
    let DY = 0, DX = 0; const noTambor = (x, y, z) => { const p = mundo(x, y, z); return tela(p[0], p[1], p[2]) }, fundo = (x, y, z) => { const p = mundo(x, y, z); return -(p[1] * Cf[1] + p[2] * Cf[2]) };

    /* desenho de pé, com o pé em (x,y,z) do tambor; h: altura no mundo; ax: âncora horizontal em fração */
    function dePe(at, nome, x, y, z, h, { f = 1, ex = 1, ey = 1, gira = 0, ax = .5, ay = 1, dx = 0, dy = 0, xf = 0, yf = 0 } = {}) {
      const q = A[at].q[nome], M = A[at]; if (!q || !usa(at)) return; const p = mundo(x, y, z), hh = h * ey, ww = h * q[2] / q[3] * ex, c = cos(gira), s = sin(gira), r = (u, v) => { const a = (u - ax) * ww * f + dx, b = (ay - v) * hh + dy, X = a * c - b * s + xf, Y = a * s + b * c + yf; return tela(p[0] + X, p[1] + Y * Cu[1], p[2] + Y * Cu[2]) };
      quad(r(0, 0), r(1, 0), r(1, 1), r(0, 1), (q[0] + .5) / M.w, (q[1] + .5) / M.h, (q[0] + q[2] - .5) / M.w, (q[1] + q[3] - .5) / M.h);
    }
    /* desenho deitado no chão do tambor */
    function noChao(nome, x, z, rx, rz, giro = 0) { const q = A.coisas.q[nome], M = A.coisas; if (!usa('coisas')) return; const c = cos(giro), s = sin(giro), r = (a, b) => noTambor(x + a * rx * c - b * rz * s, .02, z + a * rx * s + b * rz * c); quad(r(-1, -1), r(1, -1), r(1, 1), r(-1, 1), q[0] / M.w, q[1] / M.h, (q[0] + q[2]) / M.w, (q[1] + q[3]) / M.h) }
    /* desenho no fundo: x de -asp a asp, y de -1 a 1; h: altura */
    function noFundo(at, nome, x, y, h, { f = 1, gira = 0, ax = .5, ay = .5, ex = 1, ey = 1 } = {}) { const q = A[at].q[nome], M = A[at]; if (!q || !usa(at)) return; const w = h * q[2] / q[3] * ex, hh = h * ey, c = cos(gira), s = sin(gira), r = (u, v) => { const a = (u - ax) * w * f, b = (ay - v) * hh; return [(x + a * c - b * s) / asp + sx, y + a * s + b * c + sy, 1] }; quad(r(0, 0), r(1, 0), r(1, 1), r(0, 1), (q[0] + .5) / M.w, (q[1] + .5) / M.h, (q[0] + q[2] - .5) / M.w, (q[1] + q[3] - .5) / M.h) }
    const bq = A.coisas.q.branco, BU = (bq[0] + 8) / A.coisas.w, BV = (bq[1] + 8) / A.coisas.h, plano = (a, b, c, d) => { usa('coisas'); quad(a, b, c, d, BU, BV, BU, BV) };

    function pano(k, ox, oy) { if (!usa('fundo' + k)) return; const ai = 1.8, z = 1.07, w = max(asp, ai) * z / asp, h = max(asp, ai) * z / ai, y = oy + FUNDO[k]; quad([-w + ox / asp, h + y, 1], [w + ox / asp, h + y, 1], [w + ox / asp, -h + y, 1], [-w + ox / asp, -h + y, 1], 0, 0, 1, 1) }
    const FUNDO = { 1: -.04, 2: 0, 3: -.02, 4: 0, 5: 0 };

    /* ---------- os cinco lugares ---------- */
    const CAB = [.075, .185, .3, .41, .515, .61, .715, .82, .915], CAB2 = [.1, .27, .43, .58, .73, .88], TRI = x => { const k = A.trilho, i = cl(x, 0, .999) * 24, j = floor(i); return mist(k[j], k[min(24, j + 1)], i - j) };
    let raio = -9, raioX = 0, raioN = 1; const casas = [], CENA = {
      1(t, o) {
        const q = P12(t), pl = (x, y, h, at, L, f, p) => { const Q = A.cena1.q[at], w = h * Q[2] / Q[3], j = sin(t * 2.2 + p) * .008; cor(.62, .7, .7); noFundo('cena1', at, x + o.x * .6, y + j + o.y * .6, h, { f }); cor(); L.forEach((c, i) => { const ex = x + o.x * .6 + (c - .5) * w * f, ey = y + j + o.y * .6 + h * (at === 'fila' ? .17 : .16), pisca = (floor(t * 3 + i * 7.3 + p) % 17) === 0; noFundo('cena1', 'olhos', ex, ey, h * .115, { f: o.alvo > ex ? -1 : 1, ey: pisca ? .12 : 1 }) }) };
        const lx = min(asp * .62, 1.45); noFundo('cena1', 'varal', -lx * .55 + o.x * .4, .8 + o.y * .3, .34, { gira: sin(q * 1.3) * .03, ay: 0 }); noFundo('cena1', 'varal', lx * .72 + o.x * .4, .86 + o.y * .3, .3, { f: -1, gira: sin(q * 1.3 + 1) * .03, ay: 0 });
        noFundo('cena1', 'trapezio', lx * .2 + o.x * .5, 1.04, .62, { ay: 0, gira: sin(t * 1.5) * .3 });
        pl(-lx, .27, .34, 'fila', CAB, 1, 0); pl(lx, .27, .34, 'fila', CAB, -1, 2); for (const s of [-1, 1]) for (const k of [.72, 1.32, 1.9]) noFundo('coisas', 'borrao', s * lx * k + o.x * .6, -.185 + o.y * .6, .06, { ex: 2.2 }); pl(-lx * 1.32, .02, .42, 'fila2', CAB2, 1, 4); pl(lx * 1.32, .02, .42, 'fila2', CAB2, -1, 5);
        /* o canhão de luz procura a bomba */
        const hx = asp * .93, hy = api.canto ? api.teto - .1 : .9, tx = o.chaoX, ty = o.chaoY, d = hypot(tx - hx, ty - hy) || 1, nx = -(ty - hy) / d, ny = (tx - hx) / d, C = (x, y) => [x / asp + sx, y + sy, 1]; o.luz = () => { const q = A.coisas.q.feixe, M = A.coisas; usa('coisas'); cor(1, .95, .8, .2); quad(C(hx + nx * .03, hy + ny * .03), C(hx - nx * .03, hy - ny * .03), C(tx - nx * .3, ty - ny * .3), C(tx + nx * .3, ty + ny * .3), q[0] / M.w, q[1] / M.h, (q[0] + q[2]) / M.w, (q[1] + q[3]) / M.h); cor(1, .95, .8, .42); const kp = min(1, (RT - 2.6) / (hypot(o.dono.x, o.dono.z) || 1)); noChao('poca', o.dono.x * kp, o.dono.z * kp, 2.7, 2.1); cor(); noFundo('cena1', 'holofote', hx, hy, .36, { f: 1, gira: Math.atan2(ty - hy, tx - hx) - Math.PI - .75 }) }; cor();
      },
      2(t, o) {
        const rx = -min(asp * .72, 1.5) + o.x * .4, ry = .3 + o.y * .4, rr = .56, g = P12(t) * .22; cor(.8, .86, .86); noFundo('cena2', 'trilho', min(asp * .62, 1.3) + o.x * .5, -.1 + o.y * .5, .46); const tk = (t * .14) % 1.25 - .1, W2 = .46 * A.cena2.q.trilho[2] / A.cena2.q.trilho[3], X0 = min(asp * .62, 1.3) + o.x * .5 - W2 / 2, tx = X0 + tk * W2, ty = -.1 + o.y * .5 + .23 - TRI(tk) * .46 + .05, inc = Math.atan2((TRI(tk - .03) - TRI(tk + .03)) * .46, .06 * W2); if (tk > 0 && tk < 1) noFundo('cena2', 'trem', tx, ty, .095, { gira: inc });
        noFundo('cena2', 'perna', rx, ry + .05, .82, { ay: 0 }); noFundo('cena2', 'roda', rx, ry, rr * 2, { gira: -g }); cor(); for (let i = 0; i < 8; i++) { const a = -g + i / 8 * TAU; noFundo('cena2', 'cabine', rx + cos(a) * rr * .93, ry + sin(a) * rr * .93, .2, { ay: .08, gira: sin(t * 2 + i) * .1 }) }
        { const w = asp * 2.3, Q = A.cena2.q.colina, h = max(w * Q[3] / Q[2], .72), ex = w / (h * Q[2] / Q[3]); cor(.72, .78, .78); noFundo('cena2', 'colina', o.x * .5 + asp * .05, -.13 + o.y * .5, h, { f: -1, ay: 0, ex }); cor(); noFundo('cena2', 'colina', o.x * .6, -.24 + o.y * .6, h, { ay: 0, ex }); cor(.84, .88, .88); noFundo('cena2', 'colina', o.x * .8 - asp * .12, -.5 + o.y * .8, h * 1.08, { f: -1, ay: 0, ex: ex / 1.08 * 1.12 }); cor() } noFundo('cena2', 'arvore', asp * .93 + o.x * .8, -.34 + o.y, .7, { ay: 1, ax: .3, gira: sin(P12(t) * 1.7) * .035 }); const k = (o.idade - .3) / 2.2; if (k > 0 && k < 1) noFundo('cena2', 'lona', mist(-.6, asp + .9, k * k), mist(.1, 1.1, k), .8 + k * .5, { gira: k * 2.2 });
      },
      3(t, o) {
        const v = calma() ? 0 : t, R = -.085, y = (x, b) => b + x * R; const faixa = (vel, passo, f) => { const L = asp * 2 + passo * 2, N = Math.ceil(L / passo) + 1; for (let i = 0; i < N; i++) { const k = i * passo - (v * vel) % (N * passo), x = ((k % (N * passo)) + N * passo) % (N * passo) - asp - passo; f(x + o.x * .5, i) } };
        cor(.72, .8, .8); faixa(.32, 1.05, (x, i) => noFundo('cena3', i % 2 ? 'casa1' : 'casa2', x, y(x, .02) + o.y * .5, i % 2 ? .72 : .6, { ay: 1, gira: R, f: i % 3 ? 1 : -1 })); cor(); faixa(.7, 1.5, x => noFundo('cena3', 'cerca', x, y(x, -.1) + o.y * .7, .24, { ay: 1, gira: R })); faixa(.95, 1.9, x => noFundo('cena3', 'poste', x, y(x, -.16) + o.y * .8, .86, { ay: 1, gira: R }));
        const w = .24 * 1528 / 99; faixa(1.5, w * .985, x => noFundo('cena3', 'rua', x, y(x, -.6) + o.y, .24, { gira: R })); if (v) for (let i = 0; i < 4; i++) { const k = (t * 1.3 + i / 4) % 1; cor(1, 1, 1, 1 - k); noFundo('cena3', 'poeira', -.25 - k * 1.1, -.72 + k * .16 + i * .02, .2 + k * .22) } cor();
        const b = (t * .16) % 1.6 - .3; noFundo('cena3', floor(t * 7) % 2 ? 'ave1' : 'ave2', mist(asp + .3, -asp - .3, b), .7 + sin(t * 2) * .05, .13, { f: -1 });
      },
      4(t, o) {
        const va = (x0, y, h, v, n, f) => { const L = asp * 2 + 2.4, x = ((x0 + t * v) % L + L) % L - L / 2; noFundo('cena4', n, x + o.x * .5, y + o.y * .5 + sin(t * .7 + x0) * .015, h, { f }) }; cor(.86, .95, .93); noFundo('cena4', 'vila', o.x * .2 + sin(t * .05) * .1, -.02 + o.y * .3, .2, { ay: 1 }); cor(); va(0, .56, .26, -.05, 'nuvem1', 1); va(1.9, .2, .42, -.09, 'nuvem2', 1); va(3.6, .72, .3, -.07, 'nuvem2', -1);
        for (let i = 0; i < 3; i++) { const b = (t * .1 + i * .06) % 1.5 - .25; noFundo('cena4', floor(t * 6 + i * 1.7) % 2 ? 'ave1' : 'ave2', mist(-asp - .3, asp + .3, b) - i * .06, .5 + i * .07 + sin(t * 1.6 + i) * .04, .12) } CORDA('cena4', t, o);
      },
      5(t, o) {
        const va = (x0, y, h, v, n, f) => { const L = asp * 2 + 2.4, x = ((x0 + t * v) % L + L) % L - L / 2; noFundo('cena5', n, x + o.x * .5, y + o.y * .5, h, { f }) }; const k = t - raio, calm = calma(); if (!calm && t > raio + 3.2 + (floor(t) % 3)) { raio = t; raioX = (Math.random() - .5) * asp * 1.5; raioN = 1 + (floor(t) % 2); o.trovao && o.trovao() }
        if (k < .34 && !calm) { cor(1, .95, .8, .2 * (1 - k / .34)); usa('coisas'); plano([-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1]); cor(); noFundo('cena5', 'raio' + raioN, raioX, .95, .85, { ay: 0, f: raioX > 0 ? 1 : -1 }) }
        va(.6, .8, .34, .16, 'nuvem1', 1); va(3.4, .7, .3, .12, 'nuvem1', -1); va(2.2, .34, .4, .22, 'nuvem2', 1); const b = (t * .13) % 1.5 - .25; noFundo('cena5', 'guarda', mist(-asp - .4, asp + .4, b), .35 + sin(t * 1.9) * .16, .34, { gira: -t * 1.6 }); CORDA('cena5', t, o);
        o.frente = () => { cor(1, 1, 1, .34); const dy = calm ? 0 : (P12(t) * 1.9) % .9; for (let i = -3; i < 4; i++) for (let j = -2; j < 3; j++) noFundo('cena5', 'chuva', i * .98 - dy * .35, j * .9 - dy + .3, .95); cor() };
      },
    };
    /* no céu, o tambor vai pendurado nos balões */
    function CORDA(at, t, o) {
      const M = A.coisas, q = A.coisas.q.corda, N = 7; for (const s of [-1, 1]) {
        const g = noTambor(s * RT * .985, -.2, -1.2), gx = g[0] / g[2] * asp, gy = g[1] / g[2], bx = min(gx * s + .4, asp - .3) * s, by = min(gy + .26, .06) + sin(t * 1.4 + s) * .025, P = k => [mist(bx, gx, k), mist(by, gy, k) - sin(k * Math.PI) * .07], C = (x, y) => [x / asp, y, 1], w = .02; usa('coisas');
        for (let i = 0; i < N; i++) { const a = P(i / N), b = P((i + 1) / N), d = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w, v = min(q[3], d / (w * 2) * q[2]); quad(C(a[0] + nx, a[1] + ny), C(a[0] - nx, a[1] - ny), C(b[0] - nx, b[1] - ny), C(b[0] + nx, b[1] + ny), q[0] / M.w, q[1] / M.h, (q[0] + q[2]) / M.w, (q[1] + v) / M.h) }
        noFundo(at, 'baloes', bx, by - .02, .64, { ay: 1, ax: at === 'cena5' ? .3 : .47, gira: sin(t * 1.4 + s) * .05 - s * .06, f: at === 'cena5' && s > 0 ? -1 : 1 }); noFundo('coisas', 'laco', gx, gy + .02, .17, { ay: .3, gira: sin(t * 1.4 + s) * .04 })
      }
    }

    /* ---------- efeitos ---------- */
    let fx = [], marcas = [], ondas = [], iris = null; const PASSOS = {}; let vooBomba = null, treme = 0, quique = 0, luzBoom = -9;
    const solto = (nome, x, y, z, h, dur, o = {}) => { if (fx.length < 60) fx.push({ nome, x, y, z, h, dur, t0: o.em || rel, vx: 0, vy: 0, vz: 0, cresce: .4, gira: 0, vg: 0, ...o }) };
    let rel = 0;
    const efeito = {
      passe(d) { vooBomba = { t0: rel, de: d.de }; solto('bate2', d.x, 1.6, d.z, 3, .3, { cresce: .8 }); if (!calma()) ondas.push({ x: d.x, z: d.z, t0: rel, r: 3.2, dur: .38 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; solto('faisca1', d.x, 1.4, d.z, .7, .42, { vx: cos(a) * 5, vz: sin(a) * 5, vy: 2.4 }) } if (!calma()) treme = max(treme, .18) },
      bate(p, forte) { solto('bate1', p.x, p.y + .9, p.z + .1, forte ? 1.9 : 1.4, .24, { gira: Math.random() * 3 }) }, estrela(p) { solto('estrelas', p.x, p.y + ALT, p.z, .8, .5) },
      pouso(p) { for (const [vx, vz] of [[-3.4, 0], [3.4, 0], [-1.8, 1.6], [1.8, 1.6]]) solto('po1', p.x + vx * .12, p.y + .1, p.z + vz * .1, .75, .42, { vx, vz, vy: .6, quadros: ['po1', 'po2', 'po3'] }) }, pulo(p) { solto('po2', p.x, p.y + .1, p.z, 1, .34, { quadros: ['po1', 'po2', 'po3'] }) }, mola(o) { solto('bate1', o.x, 1, o.z, 1.6, .22) },
      boom(p, ultimo) { const EM = [0, .07, .16, .28, .42, .57, .74]; for (let i = 0; i < 6; i++) solto('x' + i, p.x, 1.5, p.z, [3, 7.5, 10, 9.6, 9.6, 8][i], EM[i + 1] - EM[i] + .012, { em: rel + EM[i], cresce: .12, frente: true }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; solto('po2', p.x, .4, p.z, 1.5, .8, { em: rel + .1, vx: cos(a) * 9, vz: sin(a) * 9 }) } if (!calma()) { ondas.push({ x: p.x, z: p.z, t0: rel, r: 9, dur: .62 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + Math.random() * .4, f = 5 + Math.random() * 6; solto('po1', p.x, 1.6, p.z, .28 + Math.random() * .3, .75 + Math.random() * .3, { em: rel + .05, tinta: true, cresce: 0, vx: cos(a) * f, vz: sin(a) * f * .7, vy: 5 + Math.random() * 5, vg: 6 }) } } marcas.push([p.x, p.z, 1.9, Math.random() * 3]); if (marcas.length > 5) marcas.shift(); if (!calma()) { treme = 1; quique = 1 } luzBoom = rel; if (!ultimo) iris = { t0: rel + 1.75, alvo: p.x * .35, x: 0, y: 0, abre: false } },
      fogo(d) { const x = d.x / 8 * asp * .8, y = .35 + (d.y - 5) * .13; ceu.push({ x, y, t0: rel, h: .5 + (d.y - 5) * .06 }) }, terremoto() { if (!calma()) treme = 1.2 }, abre() { iris = { t0: rel, x: 0, y: -.1, abre: true } }, limpa() { fx = []; marcas = []; ondas = []; ceu = []; iris = null; vooBomba = null }, nova() { fx = []; vooBomba = null },
    }; let ceu = [];

    /* ---------- um quadro ---------- */
    function pose(J, p, carrega, t) {
      const k = p.lado === 'a' ? 'co' : 'ur', v = hypot(p.vx, p.vz), fim = J.fim, s = vivo(J, p, t); if (fim && fim !== 'x') return [k, fim === p.lado ? 'vence' : 'perde']; if (p.voa) return [k, 'fuligem']; if (p.tombo > 0) return [k, 'tonto']; if (J.fase === 'boom') return [k, 'vence']; if (p.ar) return [k, carrega ? 'b1' : 'pula']; if (v < .6 || J.fase === 'conta') return [k, carrega ? 'bfica' : 'fica']; return [k, carrega ? 'b1' : 'c1'];
    }
    function pinta(J, dt, { cena = 1, t, eu = 'a', fim = 0 }) {
      if (!gl || perdido) return; rel = t; chamadas = 0; n = 0; passou = false; const cm = calma(), S = J.tilt;
      /* câmera: mostra o tambor inteiro e chega perto quando os dois se aproximam */
      const [a, b] = J.P, ju = J.fase === 'boom' ? 0 : 1, dist = hypot(a.x - b.x, (a.z - b.z) * 1.3), ch = api.folha, cheio = max(33.6, 43 / (asp * (1 - abs(ch)))), perto = cheio * (ch ? .97 : .87), k = suave(cl((dist - 3) / 11)); mira.d = J.fase === 'conta' ? cheio * .97 : J.fase === 'boom' ? cheio : mist(perto, cheio, k); const pe = cl(1 - (mira.d - perto) / (cheio - perto)); mira.x = (a.x + b.x) / 2 * .62 * pe * ju; mira.z = (a.z + b.z) / 2 * .55 * pe * ju;
      if (fim || cm) mira.d = cheio; mira.d *= 1 + desce * .3; if (cm) mira.x = mira.z = 0; const kc = cm ? 1 : 1 - Math.exp(-dt * 2.6); if (corte) { Object.assign(cam, { x: mira.x, z: mira.z, d: mira.d }); corte = false } cam.x += (mira.x - cam.x) * kc; cam.z += (mira.z - cam.z) * kc; cam.d += (mira.d - cam.d) * kc; cam.el = .6; const dq = cl(topo - api.teto, 0, .42), kd = cm || corteD ? 1 : dt ? 1 - Math.exp(-dt * (dq > desce ? 5 : .9)) : 0; desce += (dq - desce) * kd; DX += (-ch - DX) * (cm || corteD ? 1 : dt ? 1 - Math.exp(-dt * 7) : 0); DY = -.06 - desce;
      treme = max(0, treme - dt * 1.7); quique = max(0, quique - dt * 1.6); const q = P12(t * 2), T0 = treme * treme * .028, ar = cena > 3 && !cm ? sin(t * 1.3) * .012 : 0, tr = [sin(q * 71) * T0, cos(q * 53) * T0 + ar + abs(sin(quique * 9)) * quique * .05]; prepara(J.tl, tr, cm ? .6 : 1);
      const po = -S.x * S.m * .22, op = S.z * S.m * .16; gl.viewport(0, 0, cv.width, cv.height); cor();
      const B = J.P[J.A.dono === 'a' ? 0 : 1], _t = !cm && (J.fase === 'boom' || fim) ? (topo = -1) : (topo = max(...(cm ? [[0, 7.15, -8.9]] : J.P.map(p => [p.x, p.y + (p.lado === J.A.dono ? 5.75 : 3.45) + (p.lado === eu ? 1.4 : 0), p.z])).map(v => { const e = noTambor(...v); return e[1] / e[2] })) + desce), eb = noTambor(B.x, 2.6, B.z), ec = noTambor(B.x, 0, B.z), O = { dono: B, chaoX: ec[0] / ec[2] * asp, chaoY: ec[1] / ec[2], x: cm ? 0 : po - cam.x * .022, y: cm ? 0 : op, alvo: eb[0] / eb[2] * asp, alvoY: eb[1] / eb[2], idade: cm ? 9 : max(0, J.idade + 3.2), trovao: api.trovao }; pano(cena, O.x * .35, O.y * .35); CENA[cena](cm ? 2 : t, O);
      ceu = ceu.filter(c => t - c.t0 < .8); for (const c of ceu) { const k = (t - c.t0) / .8; cor(1, 1, 1, k > .7 ? (1 - k) / .3 : 1); noFundo('coisas', k < .3 ? 'fogo1' : 'fogo2', c.x, c.y, c.h * (.5 + sobe(k) * .7)) } cor();

      /* a bola que carrega o tambor, a lateral e o tampo */
      if (cena < 4) { const g = cena === 3 ? -t * 2.4 : S.x * S.m * 1.3; dePe('coisas', 'bolona', 0, -LADO + .3, 0, 9.4, { ay: .5, yf: -4.2, gira: cm ? 0 : cena === 3 ? P12(t) * -2.4 : g }) }
      lateral(cena); tampo();
      for (const [x, z, r, g] of marcas) { cor(.6, .6, .6, .75); noChao('sombra', x, z, r, r * .9, g) } cor();
      ondas = ondas.filter(o => t - o.t0 < o.dur); for (const o of ondas) { const k = max(0, (t - o.t0) / o.dur), r = o.r * sobe(k) + .3; cor(1, .97, .86, (1 - k) * .85); noChao('anel2', o.x, o.z, r, r) } cor();
      const sb = (x, z, r, al) => { cor(1, 1, 1, al); noChao('sombra', x, z, r, r * .62) };
      for (const s of J.barras) { const dx = cos(s.a), dz = -sin(s.a); cor(.04, .09, .09, .42); usa('coisas'); const L = s.len + .2, w = .34, P = (u, v) => noTambor(dx * u - dz * v + .18, .015, dz * u + dx * v + .32); quad(P(-L, -w), P(L, -w), P(L, w), P(-L, w), BU, BV, BU, BV) }
      for (const o of J.OB) sb(o.x + .12, o.z + .2, o.mola ? 1.15 : .75, .62); for (const c of J.bolas) sb(c.x, c.z, mist(.7, .25, cl(c.y / 12)), .7); for (const p of J.P) if (!p.voa) sb(p.x, p.z + .05, mist(.95, .55, cl(p.y / 2.4)), .72);
      if (O.luz && J.fase !== 'boom') O.luz();
      const dono = J.A.dono, r12 = calma() ? 0 : P12(t); if (J.fase !== 'boom' && !fim) { const u = 1.12 + sin(r12 * (J.resta < .22 ? 26 : 9)) * .06; cor(.07, .06, .06); const ka = min(1, (RT - 1.5) / (hypot(B.x, B.z) || 1)), ax = B.x * ka, az = B.z * ka; noChao('anel', ax, az, u * 1.4, u * 1.4, r12 * 2); cor(); noChao('anel2', ax, az, u * 1.3, u * 1.3, r12 * 2) }

      /* tudo o que está de pé, do fundo para a frente */
      const L = []; for (const o of J.OB) L.push([fundo(o.x, 0, o.z), () => { if (o.mola) dePe('coisas', o.pop > .55 ? 'puff2' : 'puff', o.x, 0, o.z, o.pop > .55 ? .82 : 1.5 * (1 + sin(o.pop * 12) * .12 * o.pop), { ay: .95, ex: o.pop > .55 ? 1.05 : 1 }); else dePe('coisas', 'poste', o.x, 0, o.z, 2.05, { ay: .97 }) }]);
      for (const s of J.barras) { const N = 10, dx = cos(s.a), dz = -sin(s.a), q = A.coisas.q.barra, M = A.coisas; for (let i = 0; i < N; i++) { const u0 = mist(-s.len, s.len, i / N), u1 = mist(-s.len, s.len, (i + 1) / N), um = (u0 + u1) / 2; let kf = fundo(dx * um, 0, dz * um); for (const o of J.OB) if (o.mola && hypot(dx * um - o.x, dz * um - o.z) < 1.9) kf = max(kf, fundo(o.x, 0, o.z) + .02); L.push([kf, () => { if (!usa('coisas')) return; const p = noTambor(dx * u0, .5, dz * u0), r = noTambor(dx * u1, .5, dz * u1), X = r[0] / r[2] * asp - p[0] / p[2] * asp, Y = r[1] / r[2] - p[1] / p[2], l = hypot(X, Y) || 1, g = .36 * F, nx = -Y / l * g / asp, ny = X / l * g, sg = X >= 0 ? 1 : -1; if (J.turbo > 0 && !cm && floor(t * 5) % 2) cor(1, .86, .68); const f = (P, s) => [P[0] + nx * s * sg, P[1] + ny * s * sg, P[2]]; quad(f(p, 1), f(r, 1), f(r, -1.12), f(p, -1.12), (q[0] + q[2] * i / N) / M.w, (q[1] + 1) / M.h, (q[0] + q[2] * (i + 1) / N) / M.w, (q[1] + q[3] - 1) / M.h); cor() }]) }
        if (J.turbo > 0) for (const e of [-1, 1]) L.push([fundo(dx * s.len * e, 0, dz * s.len * e) + .1, () => dePe('coisas', cm || floor(t * 12) % 2 ? 'faisca1' : 'faisca2', dx * s.len * e, .1, dz * s.len * e, 1.1, {})]) }
      for (const c of J.bolas) L.push([fundo(c.x, 0, c.z), () => { cor(1, 1, 1, cl(c.l * 2)); dePe('coisas', 'bola', c.x, c.y - .35, c.z, .95, { ay: .5, dy: .4, gira: -P12(c.g * .4) }); cor() }]);
      if (vooBomba && t - vooBomba.t0 < VOO && !calma()) L.push([-1e6, () => rastro(J, t)]); for (const p of J.P) L.push([fundo(p.x, 0, p.z) + .05 + (p.voa ? 60 : 0), () => boneco(J, p, dt, t, eu, fim)]);
      for (const e of fx) if (t >= e.t0 && !e.frente) L.push([fundo(e.x, 0, e.z) + .4, () => solta1(e, t)]); L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
      fx = fx.filter(e => t < e.t0 + e.dur); for (const e of fx) if (t >= e.t0 && e.frente) solta1(e, t); if (O.frente) O.frente();
      if (t - luzBoom < .09 && !cm) { cor(1, .93, .75, .32); plano([-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1]); cor() }
      { const ap = B.lado === eu && J.fase === 'joga' && J.resta < .22 && !fim, k = J.inv > 0 ? min(1, J.inv * 3, (4 - J.inv) * 5) : ap ? .5 : 0; if (k > .01) { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const w = .44 * 460 / 175, vis = k * [.4, .24, .33, .2, .3, .38][i] * min(1, asp / 2.1) * (cm ? 1 : 1 + sin(P12(t) * 7 + i * 2) * .07); cor(.96, .92, .8, .94); noFundo('coisas', 'brasa', s * (asp + w - vis), .9 - i * .36, .44, { f: -s, ax: 0, ey: i % 2 ? -1.06 : 1.06 }) } cor() } }
      if (iris) fechaIris(t); manda();
    }
    let corte = true, desce = 0, topo = 0, corteD = false;
    function solta1(e, t) { const k = (t - e.t0) / e.dur, d = t - e.t0, q = P12(k * e.dur) / e.dur; cor(1, 1, 1, !e.frente && k > .75 ? (1 - k) * 4 : 1); const nome = e.quadros ? e.quadros[min(e.quadros.length - 1, floor(k * e.quadros.length))] : e.nome; if (e.tinta) cor(.07, .063, .06, k > .8 ? (1 - k) * 5 : 1); dePe('coisas', nome, e.x + e.vx * d, max(0, e.y + e.vy * d - 6 * d * d * (e.vy ? 1 : 0)), e.z + e.vz * d, e.h * (1 - e.cresce + sobe(cl(k * 1.6)) * e.cresce), { ay: .5, gira: e.gira + e.vg * d }); cor() }
    const PONTA = { r6: [.1, .17], r5: [.27, .13], r4: [.46, .03] };
    /* onde fica o alto da cabeça em cada desenho (fração da largura e da altura): a bomba pousa ali */
    const VOO = .3, MEIO = .92, TOPO = { co: [203, 50], ur: [164, 24] }, CABECA = { co: { b: [.63, .17], b1: [.61, .17], b2: [.66, .17] }, ur: { b: [.555, .08] } };
    function bomba(J, x, y, z, t, s = 1, mx = 0, my = 2.5, vira = 0) {
      if (!calma()) vira += sin(t * 5) * .06; const r = J.resta, c = J.fase === 'conta' ? 'r6' : r > .55 ? 'r6' : r > .22 ? 'r5' : 'r4', fr = calma() ? 0 : r > .22 ? floor(t * 2.6) % 5 === 0 : floor(t * 5) % 2, q = A.coisas.q[c], pulsa = 1 + sin(t * mist(26, 8, cl(r * 1.4))) * mist(.075, .02, cl(r * 1.4)), h = 2.35 * s, R = calma() ? 1 : pulsa; if (r < .22 && J.fase === 'joga' && !calma() && floor(t * 5) % 2) cor(1, .62, .5); dePe('coisas', fr ? c + 'b' : c, x, y, z, h, { ex: 1 / R * 1.02, ey: R, gira: vira, ay: .98, xf: mx, yf: my }); cor();
      const [u, v] = PONTA[c], w = h * q[2] / q[3]; if (J.fase !== 'conta') { const nf = calma() || floor(t * 12) % 2 ? 'faisca1' : 'faisca2', fx_ = (u - .5) * w, fy_ = (.98 - v) * h * R, cv = cos(vira), sv = sin(vira), o = { ay: .5, dx: mx + fx_ * cv - fy_ * sv, dy: my + fx_ * sv + fy_ * cv }, g = 1.15 + sin(t * 40) * .1; cor(.07, .06, .06); dePe('coisas', nf, x, y, z, g * 1.42, o); cor(); dePe('coisas', nf, x, y, z, g, o) }
    }
    /* ---------- os bonecos ---------- */
    const GE = A.gente2, UN = ALT / 300, VOLTA = { co: 1 / 2.35, ur: 1 / 2.8 }, SOLTO = { co: 188, ur: 112 }, rampa = (a, b, x) => suave(cl((x - a) / (b - a)));
    /* mola: puxa `k` de volta para 0 e passa um pouco do ponto, como borracha */
    const mola = (o, k, v, dt, f, a) => { o[v] += (-f * o[k] - a * o[v]) * dt; o[k] += o[v] * dt };
    function vivo(J, p, t) {
      const s = PASSOS[p.i] || (PASSOS[p.i] = { d: 0, po: 0, ps: '', q: 0, qv: 0, o: 0, ov: 0, b: 0, bv: 0, gira: 0, lado: p.face, ax: 0, vx: 0, jv: 0, z: 1 + p.i * 1.3, h: -9 });
      return s;
    }
    /* o corpo dobra: x, y do desenho em 300 de altura entram e saem deslocados. Orelha e cachecol chegam atrasados na ponta */
    let dobra = null; const saida = [0, 0]; function torce(x, y) {
      const m = dobra; saida[0] = x; saida[1] = y; if (!m || m.forca <= 0) return saida; const g = m.forca, cab = 1 - rampa(150, 205, y); if (m.corre) saida[1] += cab * 3 * sin(m.f2 + .7) * g;
      if (m.k === 'co' ? y < 175 && !m.senta : y > 118) { const w = cl((SOLTO[m.k] - x) / SOLTO[m.k]) ** 1.5 * (m.k === 'co' ? 1 - rampa(130, 175, y) : rampa(118, 150, y)); if (w > 0) { const at = w * (m.k === 'co' ? 1.5 : 3.4); saida[1] += w * g * (m.amp * sin(m.f2 - at) + m.cai); saida[0] += w * g * (m.amp * .35 * cos(m.f2 - at) + m.vento) } }
      if (m.braco) { if (m.alto) { if (x > 262 && y < 190) saida[1] += rampa(262, 300, x) * m.braco * sin(m.f2 * 1.0 + 1) * g; if (m.k === 'ur' ? x < 135 && y > 60 && y < 175 : x < 172 && y > 120 && y < 175) saida[1] += .7 * m.braco * sin(m.f2 + 2.4) * g } else if (y > 160 && y < 222) { const w = rampa(160, 185, y) * (1 - rampa(205, 222, y)); if (x > 238) saida[0] -= w * rampa(238, 262, x) * m.braco * sin(m.f) * g; else if (x < 172 && x > 100) saida[0] += w * (1 - rampa(140, 172, x)) * m.braco * sin(m.f) * g } }
      return saida;
    }
    /* uma peça do boneco: ox, oy é onde ela encaixa no corpo; NX, NY, quantas dobras ela tem */
    function peca(b, nome, ox, oy, NX, NY) {
      const q = GE.q[nome]; if (!q || !usa('gente2')) return; const w = q[2], h = q[3], R = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const [x, y] = NX > 1 ? torce(ox + w * i / NX, oy + h * j / NY) : (saida[0] = ox + w * i, saida[1] = oy + h * j, saida), a = (x - b.cx) * b.u * b.f * b.ex, c = (b.cy - y) * b.u * b.ey - b.gy, X = a * b.c - c * b.s, Y = a * b.s + c * b.c + b.gy; R.push(tela(b.p[0] + X, b.p[1] + Y * Cu[1], b.p[2] + Y * Cu[2])) }
      if (n > CAP - NX * NY * 6) manda(), usa('gente2'); const L = NX + 1; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * L + i, u = v => (q[0] + .5 + (w - 1) * v / NX) / GE.w, y = v => (q[1] + .5 + (h - 1) * v / NY) / GE.h; quad(R[k], R[k + 1], R[k + 1 + L], R[k + L], u(i), y(j), u(i + 1), y(j + 1)) }
    }
    const arco = (o, p, u) => [mist(o.x, p.x, u), mist(o.y, p.y, u) + sin(u * 3.14) * 1.9, mist(o.z, p.z, u)];
    /* a sombra da bomba no passe, atrás dos bonecos */
    function rastro(J, t) { const o = J.P[vooBomba.de === 'a' ? 0 : 1], p = J.P[vooBomba.de === 'a' ? 1 : 0], kv = cl((t - vooBomba.t0) / VOO); for (const [at, al] of [[.3, .16], [.18, .3]]) if (kv > at) { cor(.07, .063, .06, al); dePe('coisas', 'r6', ...arco(o, p, suave(cl(kv - at))), 2.35, { ay: .98, dy: 2.5 }) } cor() }
    /* ---------- o corpo em 3D: o palco diz o que está acontecendo, bomba-gente.js mexe e desenha ---------- */
    const ESC = 3.17, TOMBA = .27, ct = cos(TOMBA), st = sin(TOMBA);
    function visao(x, y, z, e) {
      const o = mundo(x, y, z), eixos = [[e, 0, 0], [0, e * ct, -e * st], [0, e * st, e * ct]], V = new Float32Array(16), w0 = (o[1] - Cc[1]) * Cf[1] + (o[2] - Cc[2]) * Cf[2], ZK = w0 / 8;
      const poe = (i, d, um) => { const a = um ? d[0] - Cc[0] : d[0], b = um ? d[1] - Cc[1] : d[1], c = um ? d[2] - Cc[2] : d[2], w = b * Cf[1] + c * Cf[2]; V[i] = F / asp * a + (sx + DX) * w; V[i + 1] = F * (b * Cu[1] + c * Cu[2]) + (sy + DY) * w; V[i + 2] = (um ? w - w0 : w) * ZK; V[i + 3] = w };
      poe(0, eixos[0]); poe(4, eixos[1]); poe(8, eixos[2]); poe(12, o, 1); return V;
    }
    function corpo3(J, p, s, { t, dt, tem, voando, fim, eu }) {
      const cm = calma(), v = hypot(p.vx, p.vz), ou = J.P[1 - p.i], dx = ou.x - p.x, dz = ou.z - p.z, dist = hypot(dx, dz) || 1, noAr = !!p.ar && !p.voa, passe = vooBomba ? t - vooBomba.t0 : 9, passei = vooBomba && vooBomba.de === p.lado, g = s.g || (s.g = G3.novo(p.lado === 'a' ? 'co' : 'ur', p.i)); if (s.fre == null) s.fre = s.levou = -9;
      let x = p.x, y = p.y, z = p.z, poses, rosto = 'normal', giro = 0, capota = 0, maior = 1, alvo = g.yaw, vira = 14, ritmo = 24, corre = false;
      if (v > .8) alvo = Math.atan2(p.vx, p.vz); else if (J.fase !== 'boom' || p.voa) { alvo = cl(Math.atan2(dx, dz), -.85, .85); vira = 8 }
      if (p.tombo > 0 && !s.caindo) s.levou = t; s.caindo = p.tombo > 0; const caiu = t - s.levou;
      const dy = ((alvo - g.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; if (!cm && v > 2.4 && abs(dy) > 1.9 && t - s.fre > .55 && !noAr || !cm && dt && s.vv > 3.4 && (s.vv - v) / dt > 15 && t - s.fre > .55 && !noAr && caiu > .6 && passe > .3) { s.fre = t; for (const q of [-1, 1]) solto('po1', p.x + q * .3, .1, p.z, .8, .4, { quadros: ['po1', 'po2', 'po3'], vx: -p.vx * .25, vz: -p.vz * .25, vy: .7 }) } if (dt) s.vv = v;
      const fase = s.d * TAU, freia = t - s.fre < .18;
      if (fim) { const ganhou = J.fim === p.lado; poses = [[ganhou ? 'vence' : 'perde']]; rosto = ganhou ? 'feliz' : 'triste'; alvo = ganhou ? cm ? .2 : sin(t * 1.2) * .5 : .12; vira = 7 }
      else if (p.voa) { poses = [['voa']]; rosto = 'fuligem'; const e0 = t - luzBoom, kx = p.x > 0 ? 1 : -1; alvo = kx * -.3; if (!cm) { const u = cl(e0 / .55), e = sobe(u), q = max(0, e0 - 1.15); x = mist(p.x, p.x * .35, e); z = mist(p.z, 4.6, e); y = e * 1.1 + (u >= 1 && !q ? sin(t * 9) * .1 : 0) + q * 5 - q * q * 34; capota = u < 1 ? -sobe(u) * TAU * 2 : q * 6; giro = u < 1 ? kx * sobe(u) * TAU : 0; maior = mist(1, 1.4, e); if (y < -14) return null } }
      else if (J.fase === 'boom') { poses = [['vence']]; rosto = 'feliz'; alvo = cm ? .2 : sin(t * 1.2) * .5; vira = 7 }
      else if (caiu < .5 && (p.tombo > 0 || v < .8)) { poses = [['tonto']]; rosto = 'tonto'; giro = cm ? 0 : sobe(cl(caiu / .3)) * TAU }
      else if (J.fase === 'conta') { poses = [[tem ? 'fica' : cm ? 'fica' : 'aquece']]; if (tem) poses.push(['segura', 0]); rosto = tem ? 'susto' : 'normal' }
      else {
        corre = v > .8 && !noAr; poses = [noAr ? ['pula', p.jv] : freia ? ['freia'] : corre ? ['corre', v] : ['fica']]; if (freia) { alvo = g.yaw; ritmo = 40 }
        if (tem && !voando) { poses.push(['segura', noAr ? 5 : v]); const vai = (sin(g.yaw) * dx + cos(g.yaw) * dz) / dist, k = cl((4.6 - dist) / 1.8) * cl(vai * 2); if (k > 0) poses.push(['estica', k]); rosto = k > .5 ? 'garra' : 'susto' }
        else if (freia) rosto = 'susto'; else if (J.A.dono !== p.lado && dist < 3.4 && passe > .8) rosto = 'susto'; else if (passei && passe < 1.1) rosto = 'feliz';
        if (passe < .34) poses.push(passei ? ['empurra', passe / .34] : ['pega', passe / .34]);
      }
      const e = ESC * maior; G3.mexe(g, { t, dt, x: x / ESC, y: y / ESC, z: z / ESC, alvo, vira, ritmo, giro, capota, poses, rosto, fase, corre, anda: corre || p.voa || noAr, triste: fim && J.fim !== p.lado, preto: p.voa && !fim, calma: cm });
      corta1(); const V = visao(x, y, z, e); { const f = () => G3.cola(g); f.antes = k => G3.prepara(g, V, .03, k); TR.push(f, 0, 0) } const c = g.topo; return { x, y, z, mx: c[0] * e, my: (c[1] * ct + c[2] * st) * e * Cu[1] + (-c[1] * st + c[2] * ct) * e * Cu[2] };
    }
    function boneco(J, p, dt, t, eu, fim) {
      const s = vivo(J, p, t), cm = calma(), v = hypot(p.vx, p.vz), tem = J.A.dono === p.lado && J.fase !== 'boom' && !fim, voo = vooBomba && t - vooBomba.t0 < VOO, voando = voo && vooBomba.de !== p.lado; let [k, ps] = pose(J, p, tem && !voando, t); const noAr = !!p.ar && !p.voa, monta = /^[cb][123]$/.test(ps), corre = monta && !noAr, carrega = ps[0] === 'b', d = min(dt, .05);
      if (J.fase === 'joga' && p.y < .05) { s.d += v * dt * (G3 ? 1 / 3.6 : VOLTA[k]); const pisou = floor(s.d * 2); if (v > 3 && pisou !== s.po) { s.po = pisou; solto('po1', p.x - p.vx * .06, .05, p.z - p.vz * .06, .62, .36, { cresce: .6, quadros: ['po1', 'po2', 'po3'], vx: -p.vx * .12, vy: .5 }) } }
      if (G3) { const q = corpo3(J, p, s, { t, dt, tem, voando, fim, eu }); if (!q) return; if (dt && !cm) { if (noAr && !s.ar) s.g.qv += 3.2; if (!noAr && s.ar) s.g.qv -= min(5.6, 1.6 + abs(s.jv) * .36); s.ar = noAr; s.jv = p.jv; mola(s, 'b', 'bv', d, 260, 11) } avisos(J, p, t, eu, fim, tem, voando, q, s); return }
      if (monta) ps = carrega ? 'bcorre' : 'corre'; let x = p.x, y = p.y, z = p.z, f = p.face, gira = 0;
      /* trocou de pose, pulou, caiu, levou: o corpo amassa e volta */
      if (dt && !cm) { if (ps !== s.ps) { if (s.ps) s.qv += ps === 'tonto' ? -3.2 : 1.5; s.ps = ps } if (noAr && !s.ar) s.qv += 3.4; if (!noAr && s.ar) { s.qv -= min(5.2, 1.6 + abs(s.jv) * .34); s.bv -= 5 } s.ar = noAr; s.jv = p.jv; for (let i = 0; i < 2; i++) { mola(s, 'q', 'qv', d / 2, 420, 17); mola(s, 'b', 'bv', d / 2, 260, 11) } const ac = cl((p.vx - s.vx) / max(d, .004) / 60, -1, 1); s.vx = p.vx; s.ax += (ac - s.ax) * min(1, d * 9); const inc = corre ? -p.vx * .014 - s.ax * .1 : noAr ? -p.vx * .02 : 0; s.gira += (inc - s.gira) * min(1, d * 12); s.lado += (f - s.lado) * min(1, d * 22); if (abs(f - s.lado) < .04) s.lado = f } else { s.lado = f; s.ps = ps; s.gira = s.q = s.b = 0 }
      if (!cm && abs(s.lado) < .999) f = (s.lado < 0 ? -1 : 1) * max(.55, abs(s.lado)); gira = s.gira; let ey = 1 + cl(s.q, -.24, .24), respira = /fica|vence|perde/.test(ps) && !cm ? sin(t * (tem ? 11 : 4.4) + p.i) * .02 : 0; ey += respira; if (noAr && !cm) ey += cl(p.jv * .008, -.05, .09); let ex = 1 / ey;
      if (ps === 'vence' && !cm) { const h = (t * 2.3 + p.i * .5) % 1, u = 4 * h * (1 - h); y += u * .62; ey *= 1 + (h < .12 || h > .88 ? -.1 : .03); ex = 1 / ey } if (ps === 'tonto' && !p.voa && !cm) gira += sin(t * 24) * .1; let maior = 1;
      if (p.voa && !fim) { /* preto de fuligem: sobe até o meio da tela, para no ar, pisca e cai */ const e0 = t - luzBoom, kx = p.x > 0 ? 1 : -1; if (!cm) { const u = cl(e0 / .5), e = sobe(u), q = max(0, e0 - 1.15); x = mist(p.x, p.x * .35, e); z = mist(p.z, 4.6, e); y = e * .9 + (u >= 1 && !q ? sin(t * 9) * .1 : 0) + q * 5 - q * q * 34; gira = u < 1 ? -kx * sobe(u) * TAU : -kx * q * 5; maior = mist(1, 1.4, e); if (y < -14) return } }
      const fase = s.d * TAU, m = GE.q[k + '-' + ps]; if (!m) return; const pecas = /corre$/.test(ps), aereo = cl(p.jv, -11, 11);
      dobra = cm || p.voa ? null : { k, forca: 1, corre, senta: ps === 'perde', f: fase, f2: corre ? fase * 2 : t * (ps === 'vence' ? 14 : noAr ? 9 : 2.6) + p.i * 2, amp: corre ? 15 : ps === 'vence' ? 12 : ps === 'tonto' ? 10 : k === 'co' ? 4 : 5, cai: noAr ? aereo * 2.6 : corre ? -4 : 0, vento: corre ? -6 : 0, braco: corre ? (carrega ? 5 : 9) : tem ? 5 : ps === 'vence' ? 9 : 0, alto: carrega || ps === 'vence' };
      const pulinho = corre && !noAr && !cm ? abs(sin(fase + .25)) * .085 : 0, b = { p: mundo(x, y + pulinho, z), u: UN * maior, f, ex, ey, c: cos(gira), s: sin(gira), gy: p.voa || ps === 'tonto' ? 1.4 : 0, cx: m[6], cy: m[7] }, Q = GE.quadril[k + '-' + ps]; b.gy *= maior;
      /* a bomba fica atrás da mão, no alto da cabeça */
      if (tem && !voando) { const [bx, by] = ps === 'bcorre' ? TOPO[k] : [(CABECA[k][ps] || CABECA[k].b)[0] * m[2], (CABECA[k][ps] || CABECA[k].b)[1] * m[3]], [tx, ty] = torce(bx, by), a = (tx - b.cx) * b.u * f * ex, c = (b.cy - ty) * b.u * ey; bomba(J, x, y + pulinho, z, t, 1, a * b.c - c * b.s, a * b.s + c * b.c - .22 + cl(s.b * .6, -.3, .4), -s.gira * .8 - s.ax * .12) }
      cor(); if (pecas) { const i = noAr ? (p.jv > 0 ? 14 : 3) : floor((s.d % 1 + 1) % 1 * 16), pe = (j, qx, qy) => { const L = GE.q[k + '-p' + j]; peca(b, k + '-p' + j, qx + L[4], qy + L[5], 1, 1) }; pe((noAr ? (p.jv > 0 ? 6 : 13) : i + 8) % 16, Q[0], Q[1]); peca(b, k + '-' + ps, m[4], m[5], 12, 10); pe(i, Q[2], Q[3]) } else peca(b, k + '-' + ps, m[4], m[5], dobra ? 12 : 1, dobra ? 10 : 1);
      /* pisca de vez em quando, às vezes duas seguidas */
      const Z = GE.q[k + '-' + ps + '-z']; if (Z && !cm) { if (t > s.z || t < s.h) { s.h = t; s.z = t + (Math.random() < .25 ? .3 : 1.6 + Math.random() * 2.6) } if (t - s.h < .11) peca(b, k + '-' + ps + '-z', m[4] + Z[4], m[5] + Z[5], 2, 2) } dobra = null; cor();
      avisos(J, p, t, eu, fim, tem, voando, { x, y, z }, s);
    }
    /* o que fica em volta do boneco: a bomba no passe, estrelas, a seta e o suor */
    function avisos(J, p, t, eu, fim, tem, voando, q, s) {
      const { x, y, z } = q, cm = calma(); if (G3 && tem && !voando) bomba(J, x, y, z, t, 1, q.mx, q.my - .06 + s.b * .4, 0);
      if (voando) { const o = J.P[1 - p.i], kv = cl((t - vooBomba.t0) / VOO), onde = u => arco(o, p, u); cor(); const vg = cm ? 0 : -suave(kv) * TAU * p.face; bomba(J, ...onde(suave(kv)), t, 1, sin(vg) * MEIO, 2.5 + MEIO * (1 - cos(vg)), vg); s.bv = -7 }
      if (J.inv > 0 && !fim && J.fase === 'joga') dePe('coisas', 'estrelas', x, y, z, .72, { ay: .5, dy: p.lado === eu ? 3.15 : tem ? 5.5 : 3.8, ex: cos(cm ? 0 : t * 5) });
      if (p.lado === eu && !fim && J.fase !== 'boom') { const dy = (tem ? 5.6 : J.inv > 0 ? 3.7 : 3.3) + (cm ? 0 : sin(t * 6) * .1); cor(.07, .063, .06); dePe('coisas', 'seta', x, y, z, 1.62, { ay: 1, dy: dy - .2, ex: 1.12 }); cor(1, .8, .24); dePe('coisas', 'seta', x, y, z, 1.22, { ay: 1, dy }); cor() }
      if (tem && J.resta < .5 && J.fase === 'joga') for (const g0 of [0, .5]) { const g = (t * 1.9 + p.i + g0) % 1; cor(1, 1, 1, 1 - g); dePe('coisas', 'suor', x, y, z, .5, { ay: .5, dx: (g0 ? 1 : -1) * p.face * (.9 + g * .7), dy: 2.3 + g * .7 - g * g * .9, gira: (g0 ? -1 : 1) * p.face * .5 }); cor() }
    }
    const COS = [], SEN = []; for (let i = 0; i <= 64; i++) { COS.push(cos(i / 64 * TAU)); SEN.push(sin(i / 64 * TAU)) }
    function tampo() { if (!usa('tampo')) return; cor(); const c = noTambor(0, 0, 0), P = COS.map((x, i) => noTambor(x * RT, 0, SEN[i] * RT)); for (let i = 0; i < 64; i++) { vt(c, .5, .5); vt(P[i], .5 + COS[i] * .5, .5 + SEN[i] * .5); vt(P[i + 1], .5 + COS[i + 1] * .5, .5 + SEN[i + 1] * .5) } tinta(0, 1) }
    /* traço de tinta na silhueta, que engrossa e afina, com a beirada macia */
    const GR = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU; GR.push(.13 + .045 * sin(a * 5 + 1) + .03 * sin(a * 11)) } function tinta(y, k) { usa('coisas'); const V = (i, r, al) => { cor(.07, .063, .06, al); vt(noTambor(COS[i] * r, y, SEN[i] * r), BU, BV) }, faixa = (i, a, b, c, d, x, z) => { V(i, a, x); V(i + 1, b, x); V(i + 1, d, z); V(i, a, x); V(i + 1, d, z); V(i, c, z) }; for (let i = 0; i < 64; i++) { const R0 = RT * k, a = GR[i], b = GR[i + 1]; faixa(i, R0 - a - .05, R0 - b - .05, R0 - a, R0 - b, 0, 1); faixa(i, R0 - a, R0 - b, R0 + a, R0 + b, 1, 1); faixa(i, R0 + a, R0 + b, R0 + a + .06, R0 + b + .06, 1, 0) } cor() }
    function lateral() { tinta(-LADO, .97); if (!usa('lado')) return; const REP = 12; for (let i = 0; i < 64; i++) { const m = (i + .5) / 64 * TAU, w = mundo(cos(m), 0, sin(m)); if (w[2] * -Cf[2] + w[1] * -Cf[1] < -.25) continue; const l = .74 + .26 * cos(m - 1.9), a = i / 64 * REP % 1, b = a + REP / 64; cor(l, l, l); quad(noTambor(COS[i] * RT, 0, SEN[i] * RT), noTambor(COS[i + 1] * RT, 0, SEN[i + 1] * RT), noTambor(COS[i + 1] * RT * .97, -LADO, SEN[i + 1] * RT * .97), noTambor(COS[i] * RT * .97, -LADO, SEN[i] * RT * .97), 1 - a, 0, 1 - b, 1) } cor() }
    /* a íris de tinta fecha em quem explodiu e abre no lugar novo */
    function fechaIris(t) { const D = iris.abre ? .55 : .6, k = cl((t - iris.t0) / D); if (t < iris.t0) return; if (iris.alvo != null) { const e = noTambor(iris.alvo, 1, 4.6); iris.x = e[0] / e[2] * asp; iris.y = e[1] / e[2]; iris.alvo = null } if (iris.abre && k >= 1) { iris = null; return } const e = iris.abre ? k * k : 1 - sobe(k), Rm = asp + 1.3, r = e * Rm; if (calma()) { cor(.07, .06, .06, iris.abre ? 1 - k : k); plano([-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1]); cor(); return } cor(.07, .063, .06); usa('coisas'); const q = P12(t), rr = i => r * (1 + sin(i / 64 * TAU * 9 + q * 7) * .02 + sin(i / 64 * TAU * 4 - q * 5) * .025), C = (i, R) => [(iris.x + COS[i % 64] * R) / asp, iris.y + SEN[i % 64] * R, 1]; for (let i = 0; i < 64; i++) quad(C(i, 6), C(i + 1, 6), C(i + 1, rr((i + 1) % 64)), C(i, rr(i)), BU, BV, BU, BV); cor() }

    const api = {
      motivo: '', teto: .62, canto: false, folha: 0, assenta(v) { corteD = v },
      get ok() { return pronto }, get chamadas() { return chamadas }, efeito, trovao: null, gl: () => gl, corta() { corte = true },
      async liga() { if (!liga()) return false; const r = await Promise.all(BASE.map(textura)); pronto = r.every(Boolean); return pronto },
      cena: async k => { const r = await Promise.all([textura('cena' + k), textura('fundo' + k)]); return r.every(Boolean) }, larga(menos) { for (let i = 1; i < 6; i++) if (!menos.includes(i)) { solta('cena' + i); solta('fundo' + i) } }, tem: k => !!(T['cena' + k] && T['fundo' + k]),
      mede(w, h, dpr) { W = max(2, Math.round(w * dpr)); H = max(2, Math.round(h * dpr)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H } asp = w / h }, pinta,
      onde(p, y = 3) { const e = noTambor(p.x, p.y + y, p.z); return [(e[0] / e[2] + 1) / 2, (1 - e[1] / e[2]) / 2] },
      morre() { try { G3 && G3.morre(); G3 = null; for (const k in T) gl.deleteTexture(T[k]); gl.deleteBuffer(bf); gl.deleteProgram(pr); const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext() } catch { } T = {}; gl = null },
      perde() { perdido = true; pronto = false; T = {}; tex = null }, async volta() { perdido = false; return api.liga() },
    }; return api;
  }
  SIS.bombaPalco = { palco, carrega: () => { ['cortina', 'base-inv', 'h-luz2', 'h-mancha', 'h-placa', 'h-placa2', 'h-janela', 'h-aro', 'h-traco', 'h-bomba', 'h-bomba5', 'h-bomba4'].forEach(n => puxa(IMG(n))); return Promise.all(BASE.map(n => folha(n))) }, folha };
})();
