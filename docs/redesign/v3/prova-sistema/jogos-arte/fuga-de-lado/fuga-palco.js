/* Fuga da Tinta: o palco em 2.5D. WebGL puro, sem biblioteca: um programa, um buffer, umas 20 chamadas por quadro.
   O cenário anda liso a 60 quadros; os desenhos trocam de pose como num desenho animado. Quem olha a tela é sempre a Ema.
   Medidas: a altura da tela tem 10 unidades. Não sabe regra nenhuma: recebe o jogo (fuga-regras.js) e desenha. */
(function () {
  const A = SIS.fugaAtlas, X = SIS.fugaRegras, IMG = n => `img-jogos/fu-${n}.webp`, { sin, cos, abs, floor, min, max, PI } = Math, cl = (x, a = 0, b = 1) => min(b, max(a, x)), mist = (a, b, k) => a + (b - a) * k, suave = k => k * k * (3 - 2 * k), P12 = t => floor(t * 12) / 12;
  const VS = 'attribute vec2 p;attribute vec2 u;attribute vec4 c;varying vec2 v;varying vec4 k;void main(){gl_Position=vec4(p,0.,1.);v=u;k=c;}', FS = 'precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D t;void main(){vec4 x=texture2D(t,v);gl_FragColor=vec4(x.rgb*k.rgb,x.a)*k.a;}', VX = 8, CAP = 3000;
  const LUG = X.LUGARES, DEGRAU = { estudio: .245, canos: .262, telhado: .302 }, PERTO = { estudio: ['f-filme', 'f-camera'], canos: ['f-correntes', 'f-cano'], telhado: ['f-fios', 'f-chamine', 'f-lampiao'] }, ALTO_ = /filme|correntes|fios|lampiao/;
  /* altura de cada perigo e, para o que pende, quanto do topo se repete até a borda da tela */
  const TAM = { papel: 1.75, lapis: 2.35, ratoeira: 1.9, banco: 1.85, balde: 1.7, registro: 1.95, cano: 2.5, caixa: 1.95, chamine: 2.05, antena: 2, casca: 1.05, lampada: 5.4, saco: 4.7, refletor: 4.5, gancho: 4.9, cotovelo: 4.3, varal: 4.9, placa: 4.7 }, ELO = { lampada: .03, saco: .06, refletor: .1, gancho: .135, cotovelo: .1, varal: .1, placa: .135 }, VAO = 1.72;
  const cache = {}, leve = matchMedia('(max-width:760px),(max-height:500px)'), puxa = (src, vez = 0) => new Promise(ok => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => ok(i)); i.onerror = () => vez < 4 ? setTimeout(() => puxa(src, vez + 1).then(ok), 600 * (vez + 1)) : ok(null); i.src = src + (vez ? '?t=' + vez : '') });
  const folha = (n, m = leve.matches) => { const s = IMG(n + (m ? '-m' : '')); return cache[s] || (cache[s] = puxa(s).then(i => { if (!i) delete cache[s]; return i })) }, BASE = ['gente', 'coisas', 'onda', 'onda-longe', 'estudio', 'chao-estudio'];

  function palco(cv, { calma = () => false } = {}) {
    let gl = null, pr, bf, T = {}, W = 1, H = 1, LX = 20, z = 1, pronto = false, perdido = false, n = 0, ini = 0, tex = null, chamadas = 0; const D = new Float32Array(CAP * VX), TR = [];
    function liga() {
      const o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }; gl = cv.getContext('webgl2', o) || cv.getContext('webgl', o); if (!gl) { api.motivo = 'webgl'; return false }
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x }; pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
      bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);[['p', 2, 0], ['u', 2, 2], ['c', 4, 4]].forEach(([a, k, o]) => { const l = gl.getAttribLocation(pr, a); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, VX * 4, o * 4) }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); return true;
    }
    async function textura(nome) {
      if (T[nome]) return T[nome]; const im = await folha(nome); if (!im || !gl || perdido) return null; if (T[nome]) return T[nome]; const t = gl.createTexture(), v2 = 'WebGL2RenderingContext' in window && gl instanceof WebGL2RenderingContext; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      const R = v2 && /estudio|canos|telhado/.test(nome) ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, R); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (v2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); tex = null; return T[nome] = t;
    }
    function corta1() { if (n > ini) { TR.push(tex, ini, n - ini); ini = n } } function manda() { corta1(); if (n) { gl.bufferData(gl.ARRAY_BUFFER, D.subarray(0, n * VX), gl.DYNAMIC_DRAW); for (let i = 0; i < TR.length; i += 3) { gl.bindTexture(gl.TEXTURE_2D, T[TR[i]] || null); gl.drawArrays(gl.TRIANGLES, TR[i + 1], TR[i + 2]); chamadas++ } } n = ini = TR.length = 0 }
    const usa = nome => { if (!T[nome]) return false; if (tex !== nome) { corta1(); tex = nome } if (n > CAP - 60) manda(); return true };
    let cr = 1, cg = 1, cb = 1, ca = 1, sx = 0, sy = 0; const cor = (r = 1, g = r, b = r, a = 1) => { cr = r; cg = g; cb = b; ca = a };
    function vt(x, y, u, v) { let o = n++ * VX; D[o++] = (x + sx) / LX * 2 - 1; D[o++] = (y + sy) / 5 - 1; D[o++] = u; D[o++] = v; D[o++] = cr; D[o++] = cg; D[o++] = cb; D[o] = ca }
    function quad(x0, y0, x1, y1, u0, v0, u1, v1) { vt(x0, y1, u0, v0); vt(x1, y1, u1, v0); vt(x1, y0, u1, v1); vt(x0, y1, u0, v0); vt(x1, y0, u1, v1); vt(x0, y0, u0, v1) }
    /* desenho das folhas: pé em (x,y), altura h; âncora (ax, ay) em fração */
    function poe(at, nome, x, y, h, { f = 1, gira = 0, ex = 1, ey = 1, ax = .5, ay = 1 } = {}) {
      const M = A[at], q = M.q[nome]; if (!q || !usa(at)) return; const w = h * q[2] / q[3] * ex, hh = h * ey, c = cos(gira), s = sin(gira), r = (u, v, U, V) => { const a = (u - ax) * w * f, b = (ay - v) * hh; vt(x + a * c - b * s, y + a * s + b * c, U, V) }, u0 = (q[0] + .5) / M.w, v0 = (q[1] + .5) / M.h, u1 = (q[0] + q[2] - .5) / M.w, v1 = (q[1] + q[3] - .5) / M.h;
      r(0, 0, u0, v0); r(1, 0, u1, v0); r(1, 1, u1, v1); r(0, 0, u0, v0); r(1, 1, u1, v1); r(0, 1, u0, v1);
    }
    const bq = A.coisas.q.branco, BU = (bq[0] + 8) / A.coisas.w, BV = (bq[1] + 8) / A.coisas.h; const bloco = (x0, y0, x1, y1) => { if (usa('coisas')) quad(x0, y0, x1, y1, BU, BV, BU, BV) };
    /* faixa que escurece de cima (a) para baixo (b) */
    function veu(y1, y0, a, b) { if (!usa('coisas')) return; const V = (x, y, k) => { ca = k; vt(x, y, BU, BV) }; cr = .063; cg = .059; cb = .051; V(-1, y1, a); V(LX + 1, y1, a); V(LX + 1, y0, b); V(-1, y1, a); V(LX + 1, y0, b); V(-1, y0, b); cor() }
    /* cenário que se repete: anda "d" unidades; v0..v1 é a fatia da altura */
    function rolo(nome, y0, y1, larg, d, v0 = 0, v1 = 1) { if (!usa(nome)) return false; let x = -(((d % larg) + larg) % larg); const m = .4 / A[nome].w; for (; x < LX + 1; x += larg) quad(x, y0, x + larg + .012, y1, m, v0 + .002, 1 - m, v1 - .002); return true }

    const FR = 2.4, TR0 = 3.66, VAGA = 2.7; let F = FR, px = 7, treme = 0, fx = [], rel = 0, lugar = 0, faixa = null, ondaX = -14, longe = -9, perna = [0, 0], aoLado = VAGA, frente = 1, voz = 0, ultP = [0, 0], perto = null, pertoT = 3, fimT = -1, parado = 0, xCam = 0, corte = true, vFim = 0, mancha = null, SO = 0;
    const solto = (nome, x, y, h, dur, o = {}) => { if (fx.length < 50) fx.push({ nome, x, y, h, dur, t0: rel, vx: 0, vy: 0, g: 0, cresce: .4, gira: 0, tras: false, ...o }) };
    const noMundo = x => px + (x - xCam) * z, noFundo = x => px + aoLado + (x - xCam) * z * .82;
    const efeito = {
      pulo(p) { const e = p.eu; solto('e-po1', e ? px - .5 : p.sx - .3, (e ? F : TR0) + .2, e ? .9 : .5, .3, { vx: -4, tras: !e }) }, pouso(p) { const e = p.eu; for (const s of [-1, 1]) solto('e-po1', (e ? px : p.sx) + s * .5, (e ? F : TR0) + .15, e ? .7 : .4, .28, { vx: s * 2 - 3, tras: !e }) },
      tropeca(p, o) { const e = p.eu; solto('e-bate', (e ? px + .9 : p.sx + .5), (e ? F : TR0) + (o.alto ? 2.3 : .9) * (e ? z : .6), e ? 2.1 : 1.1, .22, { cresce: .8, tras: !e, para: 1 }); solto('e-po2', e ? px : p.sx, (e ? F : TR0) + .6, e ? 1.7 : .9, .4, { vx: -3, tras: !e }); if (e && !calma()) treme = 1; o['t' + p.s] = rel }, frasco(p, f) { const e = p.eu, x = e ? noMundo(f.x) : noFundo(f.x); solto('e-brilho', x, (e ? F : TR0) + f.y * (e ? .85 * z : .5), e ? 1.7 : .9, .32, { cresce: .8, tras: !e, para: 1 }) },
      folego(p) { const e = p.eu; for (let i = 0; i < 6; i++) solto('e-brilho', (e ? px : p.sx) + (Math.random() - .5) * 2, (e ? F : TR0) + Math.random() * 3 * (e ? 1 : .5), e ? .9 : .5, .5 + i * .06, { vy: 2, tras: !e, para: 1 }) }, susto() { if (!calma()) treme = max(treme, .5) },
      fim() { fimT = rel }, limpa() { fx = []; mancha = null; fimT = -1; treme = 0; faixa = null; corte = true; perto = null },
    };
    const passo_ = (p, e) => e.chao && !(e.desl > 0) && !(e.tombo > 0);
    function gente(k, pose, x, y, esc, o = {}) { const nome = k + '-' + pose, q = A.gente.q[nome]; if (!q) return; poe('gente', nome, x, y, q[4] * esc, { ay: .985, ...o }) }

    /* um corredor: k é o desenho (em ou ta), i é a pista */
    function corredor(J, p, k, i, x, y0, esc, t, dt) {
      const q = P12(t), cm = calma(); let pose, y = y0 + p.y * .85 * esc, o = {}, v = J.fase === 'fim' ? vFim : J.v; p.sx = x;
      if (J.fase === 'conta') { pose = 'pronta'; o.ey = 1 + sin(q * 6 + i * 2) * .018; o.ex = 2 - o.ey }
      else if (p.pega) { const d = rel - fimT; if (d < .25) pose = 'tropeca'; else { pose = 'pega'; y = y0 - .55 * esc; const s = cl((d - .7) / .7); o.ey = 1 - s * .75 + sin(q * 14) * .03 * (1 - s); o.ex = 1 + s * .15; if (d > 1.45) return } }
      else if (J.fase === 'fim' && vFim < 1.5) { const s = floor(t * 2.6) % 2; pose = J.fim === p.s ? cm ? 'vence2' : s ? 'vence1' : 'vence2' : 'olha'; if (s && !cm && pose === 'vence1') y += abs(sin((t * 2.6 % 1) * PI)) * .9 * esc }
      else if (p.tombo > 0) { pose = 'tropeca'; o.gira = sin(q * 24) * .07; if (!cm) y += abs(sin(cl(1 - p.tombo / X.TOMBO) * PI)) * .35 * esc }
      else if (!p.chao) { pose = 'pula'; o.gira = cl(p.vy / 60, -.16, .2); const e = cl(p.vy / 90, -.09, .1); o.ey = 1 + abs(e); o.ex = 1 - abs(e) * .7 }
      else if (p.desl > 0) { pose = 'desliza'; if (k === 'ta') { o.gira = cm ? 0 : -floor(t * 22) * PI / 5; o.ay = .5; y += A.gente.q['ta-desliza'][4] * esc * .5 } else { o.ey = 1 + sin(q * 20) * .02 } if (t - ultP[i] > .1) { ultP[i] = t; solto('e-po1', x - .9 * esc, y0 + .15, .6 * esc, .3, { vx: -5, tras: !!i }) } }
      else { perna[i] = (perna[i] + dt * cl(v * 1.95, 9, 23)) % 8; pose = p.L < 4.2 && k === 'em' && floor(t * 1.3) % 3 === 0 && J.fase === 'corre' ? 'olha' : 'r' + floor(perna[i]); if (pose === 'olha') { o.gira = sin(q * 20) * .03; y += abs(sin(t * 14)) * .16 } if (floor(perna[i]) % 4 === 1 && t - ultP[i] > .16) { ultP[i] = t; solto('e-po1', x - .5 * esc, y0 + .1, .42 * esc, .26, { vx: -4, tras: !!i }) } }
      const pisca = p.imune > 0 && p.tombo <= 0 && !cm && floor(t * 14) % 2; if (pisca) ca = .55; if (i) { cr = .95; cg = .95; cb = .93 } gente(k, pose, x, y, esc, o); cor();
      if (p.tombo > 0 || p.imune > .55) poe('coisas', 'e-estrelas', x + .75 * esc, y + (k === 'em' ? 3.35 : 2.1) * esc, .55 * esc, { ay: .5, ex: cm ? 1 : cos(q * 8) });
      if (i && p.borrao > 0 && !(p.avisoB > 0)) poe('coisas', 'p-borrao', x + .8 * esc, y + 1.35 * esc, 1.5 * esc, { ay: .5, gira: sin(q * 5) * .1 }); if (i && p.avisoB > 0) poe('coisas', 'e-gotas', x + .6 * esc, y + mist(5, 2, 1 - p.avisoB / X.AVISO) * esc, 1.1 * esc, { ay: .5 });
    }
    function perigo(o, x, y0, esc, t, lado, i) {
      const q = P12(t), cm = calma(), nome = o.casca ? 'casca' : 'p-' + o.q, h = TAM[o.q] * esc, bat = o['h' + lado], d = bat ? rel - (o['t' + lado] || 0) : 0; if (i) cor(.8, .8, .76); let g = 0, y = y0, ey = 1; /* venceu: a pista se limpa para a comemoração */ const lim = J_.fase === 'fim' && !J_.P[J_.eu].pega ? cl((rel - fimT) / .4) : 0; if (lim >= 1) { cor(); return }
      if (o.alto) { const Q = A.coisas.q[nome], bx = y0 + VAO * esc + lim * lim * 9, w = h * Q[2] / Q[3], topo = bx + h; g = cm ? 0 : sin(q * 2.6 + o.id) * .025 + (bat ? sin(d * 11) * .3 * Math.exp(-d * 2.4) : 0); const pv = 11, dx = -sin(g) * (pv - bx) * -1; void dx; const M = A.coisas, e = ELO[o.q], c = cos(g), s = sin(g); if (!usa('coisas')) return; const V = (u, yy, U, Vv) => { const a = (u - .5) * w, b = yy - pv; vt(x + a * c - b * s, pv + a * s + b * c, U, Vv) }, peca = (ya, yb, va, vb) => { const u0 = (Q[0] + .5) / M.w, u1 = (Q[0] + Q[2] - .5) / M.w, A0 = (Q[1] + va * Q[3] + .5) / M.h, B0 = (Q[1] + vb * Q[3] - .5) / M.h; V(0, ya, u0, A0); V(1, ya, u1, A0); V(1, yb, u1, B0); V(0, ya, u0, A0); V(1, yb, u1, B0); V(0, yb, u0, B0) }; peca(topo, bx, 0, 1); for (let yy = topo, k = 0; yy < 11 && k < 30; k++) { peca(yy + e * h, yy, 0, e); yy += e * h } cor(); return }
      if (bat && !cm) { const k = cl(d / .7); y += sin(k * PI) * 2.2 * esc; g = -k * 7; x += k * 2.2 * esc; if (k >= 1) { cor(); return } } else if (!cm) { if (o.q === 'registro') g = sin(q * 5) * .22; else if (o.q === 'casca') g = 0; else if (o.q === 'cano' || o.q === 'chamine' || o.q === 'papel') ey = 1 + sin(q * 8 + o.id) * .02; else { ey = 1 + sin(q * 7 + o.id) * .03; g = sin(q * 5 + o.id) * .03 } if (o.q === 'ratoeira') y += abs(sin(q * 7)) * .18 * esc }
      ey *= 1 - lim; const r = o.q === 'registro'; if (!bat && !lim) sombra(x, y0, h * .62); if (i) cor(.8, .8, .76); poe('coisas', nome, x, r ? y + h * .5 : y, h, { gira: g, ey, ex: 2 - ey, ay: r || bat ? .5 : .985 }); if (o.casca && lado === J_.eu && !bat) { const u = cl((x - px) / 9); cor(1, 1, 1, u > .05 ? 1 : 0); poe('coisas', 'e-bate', x, y + 2 * esc + sin(q * 9) * .15, .95 * esc, { ay: .5 }); cor() } cor();
    }
    let J_ = null; const sombra = (x, y, w, a = .5) => { cor(1, 1, 1, a); poe('coisas', 'sombra', x, y, w * .17, { ay: .5, ex: 1 / .17 }); cor() };
    function frasco(f, x, y0, esc, t, i) { const q = t * 2.6 + f.id; if (i) cor(.86); else { cor(.78, .85, .3, .3); poe('coisas', 'sombra', x, y0 + f.y * .85 * esc, 2.3 * esc, { ay: .5 }); cor() } poe('coisas', 'p-frasco', x, y0 + f.y * .85 * esc + (calma() ? 0 : sin(q) * .1), 1.35 * esc, { ay: .5, gira: sin(P12(q)) * .1 }); cor() }

    /* ---------- um quadro ---------- */
    function pinta(J, dt, { t, eu = 'a' }) {
      if (!gl || perdido) return; J_ = J; rel = t; chamadas = 0; n = ini = TR.length = 0; tex = null; const cm = calma(), A_ = J.P[eu], O = J.P[eu === 'a' ? 'b' : 'a'], fim = J.fase === 'fim'; A_.eu = true; O.eu = false; if (fim && fimT < 0) fimT = t; const df = fim ? t - fimT : 0;
      vFim = fim ? max(0, (A_.pega ? .5 : 1) * J.v * (1 - df / (A_.pega ? .6 : 1.1))) : J.v; if (fim) { SO += vFim * dt } else SO = 0; const perig = cl((8.5 - A_.L) / 8.5), larg = LX > 19, alvo = LX * mist(larg ? .37 : .36, larg ? .6 : .56, perig * perig); const kp = corte ? 1 : dt ? 1 - Math.exp(-dt * 2.2) : 0; px += (alvo - px) * kp; { /* a pista de trás escorrega um pouco, perigos juntos, para os dois nunca se cobrirem */ const d = (O.L - A_.L) * z * .82; if (d > -.5) frente = 1; else if (d < -1.7) frente = -1; const al = frente > 0 ? max(0, VAGA - d) : min(0, -VAGA - d); aoLado += (al - aoLado) * (corte ? 1 : dt ? 1 - Math.exp(-dt * 2.4) : 0) } const nx = J.X + A_.L + SO; xCam = nx; const mundo = cm ? 0 : nx * z;
      treme = max(0, treme - dt * 2.6); { const q = floor(t * 24), a = treme * treme * .16; sx = sin(q * 71) * a; sy = cos(q * 53) * a }
      gl.viewport(0, 0, cv.width, cv.height); cor(); while (J.trocas.length && J.trocas[0].x < nx - 60) J.trocas.shift();
      /* troca de lugar: passa a barra preta do filme entre dois quadros */
      const bar = J.trocas.find(b => b.x > nx - 40), BW = LX * 1.12; let bx = null; if (bar) { const c = px + (bar.x - nx) * z * 1.9 - BW * .1; if (c < LX && c > -BW) bx = c; if (!bar.foi && c < -BW * .06) { bar.foi = true; lugar = bar.l; } if (!bar.leu) { bar.leu = true; textura(LUG[bar.l]); textura('chao-' + LUG[bar.l]) } }
      let nl = LUG[lugar]; if (!T[nl] || !T['chao-' + nl]) nl = LUG.find(k => T[k] && T['chao-' + k]) || 'estudio';
      const lw = 5.9 * A[nl].w / A[nl].h, lc = 4.23 * A['chao-' + nl].w / A['chao-' + nl].h, dg = DEGRAU[nl], yd = 4.23 * (1 - dg); cor(); rolo(nl, 4.1, 10, lw, mundo * .28 + lugar * 7); rolo('chao-' + nl, yd, 4.23, lc, nx * z * .82, 0, dg); rolo('chao-' + nl, 0, yd, lc, nx * z, dg, 1);
      veu(10.3, 7.6, .4, 0); veu(4.9, 4.2, 0, .48); veu(4.2, 3.1, .48, 0); veu(1.8, -.3, 0, .5);
      if (bx != null) { cor(.063, .059, .051); bloco(bx, -.4, bx + BW, 10.4); cor(.965, .925, .81); for (let i = 0; i < 9; i++) for (const e of [.55, BW - 1.15]) bloco(bx + e, i * 1.18 + .1, bx + e + .6, i * 1.18 + .78); cor(.66, .72, .3); bloco(bx - .1, -.4, bx, 10.4); bloco(bx + BW, -.4, bx + BW + .1, 10.4); cor() }

      /* pista de trás */
      const zt = .64 * z, ox = noFundo(J.X + O.L + (O.pega ? 0 : 0) + SO), oxs = O.pega ? max(LX * .13, ox) : ox; for (const o of J.OB) { const x = noFundo(o.x); if (x > -3 && x < LX + 3) perigo(o, x, TR0, zt, t, O.s, 1) } for (const o of J.CASCA[O.s]) { const x = noFundo(o.x); if (x > -3 && x < LX + 3) perigo(o, x, TR0, zt, t, O.s, 1) } for (const f of J.FR) { if (f.q[O.s]) continue; const x = noFundo(f.x); if (x > -2 && x < LX + 2) frasco(f, x, TR0, zt, t, 1) }
      if (!O.pega || df < 1.4) { if (!O.pega) sombra(oxs, TR0, mist(1.9, 1.1, cl(O.y / 3))); corredor(J, O, 'ta', 1, oxs, TR0, .98 * z, t, dt) } efeitos(true, dt);

      const tinta = () => {
      /* a tinta: de longe um olho espia; de perto o rosto toma a tela */
      const OW = 10.1 * A.onda.w / A.onda.h, LW = 10.1 * A['onda-longe'].w / A['onda-longe'].h; let ax = px + 1.3 - A_.L * 1.45 * z, al = J.fase === 'conta' ? -LW : -LW * mist(.12, .34, cl((A_.L - 8) / 4)) - LW * suave(cl((7.6 - A_.L) / 2.4)); if (fim && A_.pega) ax = px + 1.5 + df * 13; else if (fim && O.pega) { ax = df < 1 ? mist(ax, oxs + 1.2, suave(cl(df / .35))) : mist(oxs + 1.2, -3, suave(cl((df - 1) / .8))); al = -LW } const ko = cm || corte ? 1 : dt ? 1 - Math.exp(-dt * (fim ? 11 : 3.2)) : 0; ondaX += (ax - ondaX) * ko; longe += (al - longe) * (cm || corte ? 1 : dt ? 1 - Math.exp(-dt * 3) : 0); corte = false;
      const q = P12(t), bal = cm ? 0 : 1; if (longe > -LW * .98 && usa('onda-longe')) { const e = sin(q * 3) * .16 * bal, w = LW * (1 + sin(q * 2.2) * .02 * bal); quad(longe + e - .2, -.1, longe + e + w, 10.15, .001, .001, .999, .999) }
      if (ondaX > -.6 && usa('onda')) { const e = sin(q * 5) * .22 * bal, hh = 1 + sin(q * 4) * .014 * bal, x1 = ondaX + e, x0 = x1 - OW; if (x0 > 0) { cor(.063, .059, .051); bloco(-1, -.4, x0 + .3, 10.4); cor(); usa('onda') } quad(x0, -.12, x1, 10.1 * hh, .001, .001, .999, .999); if (x0 > -2 && usa('coisas')) { const V = (x, y, a) => { ca = a; vt(x, y, BU, BV) }, xa = x0 - .05, xb = x0 + 2.6; cr = .063; cg = .059; cb = .051; V(xa, 10.4, 1); V(xb, 10.4, 0); V(xb, -.4, 0); V(xa, 10.4, 1); V(xb, -.4, 0); V(xa, -.4, 1); cor() } }
      };
      if (!A_.pega) tinta();

      /* pista da frente */
      F = FR; for (const o of J.OB) { const x = noMundo(o.x); if (x > -3 && x < LX + 3) perigo(o, x, F, z, t, A_.s, 0) } for (const o of J.CASCA[A_.s]) { const x = noMundo(o.x); if (x > -3 && x < LX + 3) perigo(o, x, F, z, t, A_.s, 0) } if (!A_.pega) for (const f of J.FR) { if (f.q[A_.s]) continue; const x = noMundo(f.x); if (x > -2 && x < LX + 2) frasco(f, x, F, z, t, 0) }
      if (A_.pega) tinta();
      if (!A_.pega) sombra(px, F, mist(3, 1.5, cl(A_.y / 3)) * z); corredor(J, A_, 'em', 0, px, F, z, t, dt); efeitos(false, dt);

      /* objetos escuros rente à câmera, só na beira de cima ou de baixo, longe do que importa */
      if (!cm && J.fase === 'corre') { pertoT -= dt; if (pertoT <= 0 && !perto && bx == null) { const L = PERTO[nl], nm = L[floor((t * 7.3) % L.length)]; perto = { nm, x: LX + 4, a: ALTO_.test(nm) }; pertoT = 4 + (t * 3.7 % 3) } if (perto) { perto.x -= J.v * z * 1.75 * dt; cor(.42, .42, .4); const M = A.coisas.q[perto.nm], h = perto.a ? 4.2 : 5; poe('coisas', perto.nm, perto.x, perto.a ? 7.6 : -3.2, h); void M; cor(); if (perto.x < -5) perto = null } }
      /* borrão na sua tela: avisa com gotas, cobre só o alto */
      if (A_.avisoB > 0) { const k = 1 - A_.avisoB / X.AVISO; for (let i = 0; i < 3; i++) poe('coisas', 'e-gotas', LX * (.6 + i * .14), mist(11.5, 6.8 + i % 2, k * k), 1.7, { ay: .5 }) } else if (A_.borrao > 0 && !fim) { const d = X.BORRAO - A_.borrao, k = cm ? 1 : cl(d / .12), s = cl(A_.borrao / .5), h = 5.4 * (k < 1 ? mist(.4, 1.12, k) : 1); cor(1, 1, 1, s); poe('coisas', 'p-borrao', LX * .76, 7.3 - (1 - s) * 1.5 - d * .12, h, { ay: .5, ex: 1.35, ey: 1 + d * .03 }); cor() }
      if (fim && A_.pega) engole(df, t); manda();
    }
    /* perdeu: a tinta cobre a tela inteira e só sobram os olhos */
    function engole(d, t) { const k = calma() ? 1 : suave(cl((d - .75) / .75)); if (k <= 0) return; cor(.063, .059, .051); const x = mist(-3, LX + 3, k); if (!usa('coisas')) return; const N = 16, on = i => x + sin(i * 1.1 + P12(t) * 6) * .5 + sin(i * 2.3) * .35; for (let i = 0; i < N; i++) { const y0 = i / N * 10.8 - .4, y1 = (i + 1) / N * 10.8 - .4, a = on(i), b = on(i + 1); vt(-1, y0, BU, BV); vt(a, y0, BU, BV); vt(b, y1, BU, BV); vt(-1, y0, BU, BV); vt(b, y1, BU, BV); vt(-1, y1, BU, BV) } cor(); if (d > 1.5) { const e = (d - 1.5) % 2.2, n = e > 1.5 && e < 1.62 || e > 1.8 && e < 1.9 ? 'e-olhos3' : d < 1.66 ? 'e-olhos3' : 'e-olhos'; poe('coisas', n, LX / 2 + (calma() ? 0 : sin(P12(d) * 2.2) * .35), api.olhos, n === 'e-olhos3' ? .62 : 1.6, { ay: .5 }) } }
    function efeitos(tras, dt) { for (const e of fx) { if (e.tras !== tras) continue; const d = rel - e.t0, k = d / e.dur; if (k > 1) continue; const h = e.h * (1 - e.cresce + (1 - (1 - cl(k * 1.8)) ** 3) * e.cresce); cor(1, 1, 1, k > .72 ? (1 - k) / .28 : 1); poe('coisas', e.nome, e.x + e.vx * d, e.y + e.vy * d, h, { ay: .5, gira: e.gira }) } cor(); if (!tras) fx = fx.filter(e => rel - e.t0 < e.dur); void dt }

    const api = {
      motivo: '', olhos: 5.4, get ok() { return pronto }, get chamadas() { return chamadas }, get px() { return px / LX }, efeito, gl: () => gl, get lugar() { return LUG[lugar] }, poeLugar(k) { lugar = k }, corta() { corte = true },
      async liga() { if (!liga()) return false; const r = await Promise.all(BASE.map(textura)); pronto = r.every(Boolean); return pronto }, async resto() { for (const k of ['canos', 'telhado']) { await textura(k); await textura('chao-' + k) } }, tem: k => !!(T[LUG[k]] && T['chao-' + LUG[k]]),
      mede(w, h, dpr) { W = max(2, Math.round(w * dpr)); H = max(2, Math.round(h * dpr)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H } LX = 10 * w / h; z = cl((LX / 19) ** .6, .74, 1); corte = true }, pinta,
      onde(p, y = 3.6) { return [(p.eu ? px : p.sx || 0) / LX, 1 - ((p.eu ? FR : TR0) + (p.eu ? y : y * .55) * z) / 10] },
      morre() { try { for (const k in T) gl.deleteTexture(T[k]); gl.deleteBuffer(bf); gl.deleteProgram(pr); const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext() } catch { } T = {}; gl = null }, perde() { perdido = true; pronto = false; T = {}; tex = null }, async volta() { perdido = false; return api.liga() },
    }; return api;
  }
  SIS.fugaPalco = { palco, carrega: () => { ['h-mancha', 'h-placa2', 'h-janela', 'h-aro'].forEach(n => puxa(`img-jogos/bq-${n}.webp`));['b-pula', 'b-desliza', 'b-truque', 'b-pronto', 'b-faixa', 'b-quadro', 'b-sair', 'b-ema', 'b-tatu', 'b-tinta', 'b-v1', 'b-v2', 'b-v3', 'b-casca', 'b-borrao'].forEach(n => puxa(IMG(n))); return Promise.all(BASE.map(n => folha(n))) }, folha };
})();
