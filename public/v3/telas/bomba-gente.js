/* Bomba Quente: o coelho e o urso em 3D, com traço de tinta. WebGL puro, sem biblioteca e sem arquivo de modelo: o corpo nasce daqui.
   Cada boneco é uma malha só, com esqueleto (braços, pernas, orelhas e cachecol são mangueiras que se curvam), desenhada em duas chamadas:
   a casca preta virada do avesso (o traço) e a cor por cima. O rosto é um desenho projetado na cabeça.
   Medidas do boneco: 1 = do chão ao alto da cabeça; +z é a frente dele. */
(function () {
  const { sin, cos, abs, floor, min, max, hypot, PI, exp, atan2, sqrt } = Math, TAU = PI * 2, cl = (x, a = 0, b = 1) => min(b, max(a, x)), mist = (a, b, k) => a + (b - a) * k, suave = k => k * k * (3 - 2 * k), junta = (a, b, k) => [mist(a[0], b[0], k), mist(a[1], b[1], k), mist(a[2], b[2], k)];
  const TINTA = [.07, .06, .055], CREME = [.973, .945, .835], LARANJA = [.945, .455, .135], PELE = [.985, .86, .69], TEAL = [.155, .475, .52], BLUSH = [.95, .42, .13];
  const OSSOS = 34, B = { quadril: 0, peito: 1, cabeca: 2, rabo: 3, pe: [4, 5], perna: [6, 10], braco: [14, 19], solta: [24, 29] };

  /* ---------- as malhas ---------- */
  const PASSO = 13; /* p3 n3 cor3 osso2 peso1 material1 */
  function malha() {
    const V = [], I = [];
    /* uma casca de nu × nv: f(u, v) dá [x, y, z]; ossos(v, p) dá [osso, osso, peso]; a normal sai da própria forma */
    function casca(nu, nv, f, cor, ossos, mat = 0) {
      const o = V.length / PASSO, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
      const N = P.map(() => [0, 0, 0]), L = nu + 1, soma = (a, b, c) => { const A = P[a], Q = P[b], C = P[c], x = Q[0] - A[0], y = Q[1] - A[1], z = Q[2] - A[2], X = C[0] - A[0], Y = C[1] - A[1], Z = C[2] - A[2], n = [y * Z - z * Y, z * X - x * Z, x * Y - y * X]; for (const k of [a, b, c]) { N[k][0] += n[0]; N[k][1] += n[1]; N[k][2] += n[2] } };
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * L + i, b = a + 1, c = a + L, d = c + 1; soma(a, c, b); soma(b, c, d); I.push(o + a, o + c, o + b, o + b, o + c, o + d) }
      for (let j = 0; j <= nv; j++) { const a = j * L, b = a + nu; for (let k = 0; k < 3; k++) N[a][k] = N[b][k] = N[a][k] + N[b][k] }
      for (const j of [0, nv]) { const s = [0, 0, 0]; for (let i = 0; i < L; i++) for (let k = 0; k < 3; k++) s[k] += N[j * L + i][k]; if (hypot(P[j * L][0] - P[j * L + (nu >> 1)][0], P[j * L][1] - P[j * L + (nu >> 1)][1], P[j * L][2] - P[j * L + (nu >> 1)][2]) < 1e-4) for (let i = 0; i < L; i++) N[j * L + i] = [...s] }
      P.forEach((p, k) => { const n = N[k], l = hypot(...n) || 1, v = floor(k / L) / nv, [a, b, w] = ossos(v, p), c = typeof cor === 'function' ? cor(p, v) : cor; V.push(...p, n[0] / l, n[1] / l, n[2] / l, ...c, a, b, w, mat) });
    }
    const M = {
      V, I, casca,
      bola(c, r, cor, osso, { nu = 22, nv = 14, mat = 0, forma } = {}) { const os = typeof osso === 'function' ? osso : () => [osso, osso, 0]; casca(nu, nv, (u, v) => { const a = u * TAU, b = v * PI; let q = [sin(b) * cos(a), cos(b), -sin(b) * sin(a)]; if (forma) q = forma(q); return [c[0] + q[0] * r[0], c[1] + q[1] * r[1], c[2] + q[2] * r[2]] }, cor, os, mat) },
      /* mangueira: nasce na origem e desce (−y); osso0 é o primeiro de N; raio(v) dá [largura, espessura] */
      mangueira(osso0, N, comp, raio, cor, { nu = 14, nv = 14, mat = 0 } = {}) { const es = v => mist(v, (1 - cos(v * PI)) / 2, .8); casca(nu, nv, (u, v0) => { const v = es(v0), a = u * TAU, [rx, rz] = raio(v); return [cos(a) * rx, -v * comp, -sin(a) * rz] }, cor, v0 => { const v = es(v0), k = min(N - 1.0001, v * (N - 1)), i = floor(k); return [osso0 + i, osso0 + i + 1, k - i] }, mat) },
      rosca(c, R, r, cor, osso, { nu = 26, nv = 10, tomba = 0, onda = 0 } = {}) { casca(nv, nu, (u, v) => { const a = v * TAU, b = -u * TAU, q = 1 + onda * sin(a * 5); const x = cos(a) * (R[0] + r * cos(b) * q), z = sin(a) * (R[1] + r * cos(b) * q), y = r * 1.05 * sin(b) * q; return [c[0] + x, c[1] + y + z * tomba, c[2] + z] }, cor, () => [osso, osso, 0]) },
    }; return M;
  }
  const ponta = (v, a, b) => { const p = v < a ? sqrt(1 - (1 - v / a) ** 2) : v > 1 - b ? sqrt(max(0, 1 - ((v - 1 + b) / b) ** 2)) : 1; return p };
  const TIPO = {
    co: { cab: [0, .715, 0], rc: [.335, .272, .30], ombro: [.128, .405, .0], quadril: [.082, .2, 0], topo: 1.0 },
    ur: { cab: [0, .70, 0], rc: [.335, .272, .30], ombro: [.14, .40, 0], quadril: [.09, .2, 0], topo: .99 },
  };
  const PERNA = .2, BRACO = .27, ORELHA = .8, CACHE = .56;
  function modela(k) {
    const M = malha(), T = TIPO[k], co = k === 'co', cor = co ? CREME : LARANJA, corpo = (v, p) => [0, 1, suave(cl((p[1] - .2) / .22))];
    M.bola([0, .295, 0], co ? [.168, .2, .152] : [.18, .205, .165], cor, corpo, { mat: co ? 0 : 2, forma: q => { const g = 1 - .2 * max(0, q[1]) + .04 * max(0, -q[1]); return [q[0] * g, q[1], q[2] * g] } });
    /* a cabeça é mais larga embaixo, como no desenho; o rosto vem do material 1 */
    const cab = q => { const g = 1 + .055 * -q[1] - .06 * q[1] * q[1]; return [q[0] * g, q[1] * (q[1] < 0 ? .95 : 1), q[2] * g] };
    M.bola(T.cab, T.rc, cor, B.cabeca, { nu: 34, nv: 22, mat: 1, forma: cab });
    for (const s of [0, 1]) {
      const l = s ? 1 : -1;
      M.mangueira(B.perna[s], 4, PERNA, v => { const r = .058 * ponta(v, .15, .2); return [r, r] }, cor, { nu: 12, nv: 9 });
      M.bola([0, .012, .035], [.077, .057, .118], cor, B.pe[s], { nu: 16, nv: 11, mat: co ? 0 : 3, forma: q => [q[0] * (1 + .16 * q[2]), q[1] < 0 ? q[1] * .85 : q[1] * (1 + .15 * q[2]), q[2]] });
      M.mangueira(B.braco[s], 5, BRACO, v => { const r = (.034 + .043 * suave(cl((v - .56) / .26))) * ponta(v, .12, .19); return [r, r] }, cor, { nu: 12, nv: 15 });
      if (co) M.mangueira(B.solta[s], 5, ORELHA, v => { const w = (.05 + .112 * suave(cl(v / .7))) * ponta(v, .05, .22); return [w, min(w, .05 * ponta(v, .06, .2))] }, cor, { nu: 18, nv: 22, mat: 0 });
      else { M.bola([l * .235, .925, -.02], [.112, .112, .062], cor, B.cabeca, { nu: 18, nv: 12, mat: 4 }) }
    }
    if (co) {
      const r = B.rabo; for (const [x, y, z, a] of [[0, 0, -.02, .062], [.042, -.012, 0, .05], [-.042, -.012, 0, .05], [0, .042, -.005, .05], [0, -.045, 0, .046]]) M.bola([x, y, z], [a, a, a], cor, r, { nu: 12, nv: 8 });
      M.bola([0, .663, .298], [.036, .024, .022], BLUSH, B.cabeca, { nu: 12, nv: 8, mat: 5 });
      for (const l of [-1, 1]) M.bola([l * .058, .432, .168], [.062, .052, .028], TINTA, B.peito, { nu: 12, nv: 8, mat: 5, forma: q => { const a = (q[0] * l + 1) / 2; return [q[0], q[1] * (.42 + .62 * a), q[2]] } }); M.bola([0, .432, .18], [.024, .028, .026], TINTA, B.peito, { nu: 10, nv: 7, mat: 5 });
    } else {
      M.bola([0, .594, .222], [.182, .122, .112], cor, B.cabeca, { nu: 22, nv: 14, mat: 1 });
      M.bola([0, .655, .325], [.047, .034, .03], TINTA, B.cabeca, { nu: 14, nv: 9, mat: 5 });
      M.bola([0, 0, -.012], [.06, .06, .052], cor, B.rabo, { nu: 12, nv: 8 });
      M.rosca([0, .44, .008], [.13, .125], .058, TEAL, B.peito, { tomba: -.12, onda: .035 }); M.rosca([0, .482, -.004], [.112, .108], .05, TEAL, B.peito, { tomba: .1, onda: .04 });
      M.mangueira(B.solta[0], 6, CACHE, v => { const w = (.055 + .055 * v) * (v < .08 ? .6 + v * 5 : 1); return [w * (v > .985 ? .6 : 1), .02] }, TEAL, { nu: 12, nv: 20, mat: 6 });
      for (let i = 0; i < 5; i++) { const x = (i - 2) * .05; M.casca(9, 9, (u, v) => { const a = u * TAU, r = .0165 * ponta(v, .1, .2); return [x * (1 + v * .5) + cos(a) * r, -CACHE - v * .115 + .012, -sin(a) * r] }, TEAL, () => [B.solta[0] + 5, B.solta[0] + 5, 0], 7) }
    }
    return { V: new Float32Array(M.V), I: new Uint16Array(M.I) };
  }

  /* ---------- os rostos: desenhados uma vez, 8 por boneco ---------- */
  const ROSTO = { normal: 0, pisca: 1, susto: 2, sustoPisca: 3, feliz: 4, tonto: 5, triste: 6, fuligem: 7, garra: 8, garraPisca: 9 }, CEL = 320, COLS = 5;
  function rostos() {
    const c = document.createElement('canvas'); c.width = CEL * COLS; c.height = CEL * 4; const g = c.getContext('2d'), cor = v => `rgb(${v.map(x => x * 255 | 0)})`, T = cor(TINTA), C = cor(PELE), O = cor(BLUSH);
    const el = (x, y, a, b, f, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fillStyle = f; g.fill() }, risco = (P, w = .032, f = T) => { g.beginPath(); g.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 4) g.quadraticCurveTo(P[i], P[i + 1], P[i + 2], P[i + 3]); g.lineWidth = w; g.strokeStyle = f; g.lineCap = g.lineJoin = 'round'; g.stroke() };
    const espiral = (x, y, r, l) => { g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU * 2.1 * l, q = r * i / 44; g[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q) } g.lineWidth = .045; g.strokeStyle = T; g.lineCap = 'round'; g.stroke() };
    const abre = (y, w, h, dente, lingua = O) => { g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y - h * .18, w, y); g.quadraticCurveTo(w * .95, y + h, 0, y + h); g.quadraticCurveTo(-w * .95, y + h, -w, y); g.closePath(); g.fillStyle = T; g.fill(); g.save(); g.clip(); el(0, y + h * 1.02, w * .72, h * .5, lingua); if (dente) { g.fillStyle = cor(CREME); g.fillRect(-.068, y - .08, .136, h * .36 + .08); g.lineWidth = .026; g.strokeStyle = T; g.strokeRect(-.068, y - .08, .136, h * .36 + .08) } g.restore(); g.lineWidth = .042; g.strokeStyle = T; g.lineJoin = 'round'; g.stroke() };
    for (const k of ['co', 'ur']) for (const nome in ROSTO) {
      const i = ROSTO[nome], co = k === 'co'; g.setTransform(CEL / 2, 0, 0, CEL / 2, (i % COLS + .5) * CEL, (floor(i / COLS) + (co ? 0 : 2) + .5) * CEL); g.save(); g.beginPath(); g.rect(-.99, -.99, 1.98, 1.98); g.clip(); /* y para baixo; ±1 = a beira da cabeça */
      const fecha = /isca/.test(nome), medo = /susto|triste/.test(nome), garra = /garra/.test(nome), ex = co ? .36 : .35, ey = co ? -.13 : -.17;
      if (nome === 'fuligem') { for (const l of [-1, 1]) { el(l * ex, ey, .19, .21, cor(CREME)); el(l * ex + .02, ey + .02, .065, .075, T) } risco([-.2, .42, -.12, .3, -.05, .4, .03, .5, .1, .4, .16, .32, .22, .42], .045, cor(CREME)); g.restore(); continue }
      if (co) for (const l of [-1, 1]) el(l * .68, .3, .135, .095, O); else { for (const l of [-1, 1]) el(l * .69, .27, .1, .07, 'rgba(255,205,160,.42)') }
      if (!co) { el(0, .42, .5, .38, C); el(0, .2, .22, .2, C) }
      for (const l of [-1, 1]) {
        const x = l * ex; if (nome === 'tonto') { el(x, ey, .235, .27, cor(co ? CREME : PELE)); g.beginPath(); g.ellipse(x, ey, .235, .27, 0, 0, TAU); g.lineWidth = .045; g.strokeStyle = T; g.stroke(); espiral(x, ey, .19, l); continue }
        if (nome === 'feliz' || fecha) { if (!co && fecha) 0; risco(fecha ? [x - .19, ey + .04, x, ey + .19, x + .19, ey + .04] : [x - .2, ey + .12, x, ey - .28, x + .2, ey + .12], .06); continue }
        if (co) { el(x, ey, .17, medo ? .33 : .315, T); if (medo || garra) { g.save(); g.beginPath(); garra ? (g.moveTo(x - .2, ey - (l < 0 ? .36 : .1)), g.lineTo(x + .2, ey - (l < 0 ? .1 : .36)), g.lineTo(x + .2, ey - .5), g.lineTo(x - .2, ey - .5)) : 0; g.fillStyle = cor(CREME); garra && g.fill(); g.restore() } }
        else { el(x, ey, .255, .345, T); el(x, ey, .218, .307, C); const px = x - l * .03, py = ey + (medo ? .03 : .06), r = medo ? .13 : .178; el(px, py, r, r * 1.24, T); g.beginPath(); g.moveTo(px, py); g.arc(px, py, r * 1.6, -PI * .22 - PI * .16, -PI * .22 + PI * .1); g.closePath(); g.fillStyle = C; g.save(); g.clip(); el(px, py, r * 1.02, r * 1.27, C); g.restore(); if (garra) { g.beginPath(); g.moveTo(x - .25, ey - (l < 0 ? .4 : .14)); g.lineTo(x + .25, ey - (l < 0 ? .14 : .4)); g.lineTo(x + .25, ey - .56); g.lineTo(x - .25, ey - .56); g.closePath(); g.fillStyle = cor(LARANJA); g.fill() } }
        if (medo) risco([x - l * .15, ey - .53, x + l * .03, ey - .5, x + l * .19, ey - .38], .055); if (garra) risco([x - l * .22, ey - .13, x, ey - .25, x + l * .22, ey - .39], .065);
      }
      const y = co ? .36 : .44; if (nome === 'normal' || nome === 'pisca') { const lb = co ? .23 : .29; risco([-lb, y, 0, y + .22, lb, y], .046); if (co) { g.fillStyle = cor(CREME); g.beginPath(); g.moveTo(-.1, y + .09); g.lineTo(-.092, y + .3); g.quadraticCurveTo(0, y + .35, .092, y + .3); g.lineTo(.1, y + .09); g.closePath(); g.fill(); g.lineWidth = .036; g.strokeStyle = T; g.stroke(); risco([-lb, y, 0, y + .22, lb, y], .046) } }
      else if (medo && nome !== 'triste') abre(y - .04, .19, .36, co); else if (nome === 'feliz') abre(y - .05, .27, .4, co); else if (garra) { abre(y - .01, .24, .28, co) } else if (nome === 'triste') { risco([-.13, y + .1, 0, y - .03, .13, y + .1], .038); if (co) { g.fillStyle = cor(CREME); g.fillRect(-.045, y + .05, .09, .13); g.lineWidth = .026; g.strokeStyle = T; g.strokeRect(-.045, y + .05, .09, .13) } } else risco([-.22, y + .08, -.14, y - .04, -.06, y + .07, .02, y + .17, .09, y + .06, .15, y - .03, .22, y + .07], .038);
      g.restore();
    }
    return c;
  }

  /* ---------- a placa ---------- */
  const VS = `attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute vec4 o;uniform mat4 V;uniform vec4 O[${OSSOS * 3}];uniform float casca,fundo;uniform vec3 cab,rc;varying vec3 vn;varying vec3 vc;varying vec3 vl;varying float vm;
void main(){int a=int(o.x+.5)*3,b=int(o.y+.5)*3;vec4 q=vec4(p,1.);vec4 A=mix(O[a],O[b],o.z),B=mix(O[a+1],O[b+1],o.z),C=mix(O[a+2],O[b+2],o.z);vec3 w=vec3(dot(A,q),dot(B,q),dot(C,q)),m=normalize(vec3(dot(A.xyz,n),dot(B.xyz,n),dot(C.xyz,n)));
float g=casca*(1.+.1*sin(p.x*19.+p.y*13.+1.)*sin(p.z*17.-p.y*9.));if(o.w>4.5&&o.w<5.5)g*=.45;if(o.w>6.5)g*=.5;w+=m*g;vn=m;vc=c;vm=o.w;vl=o.w>.5&&o.w<1.5?(p-cab)/rc:p;gl_Position=V*vec4(w,1.);if(casca>0.&&o.x>3.5)gl_Position.z-=fundo*(o.w>5.5?.012:o.x>5.5&&o.x<23.5?.045*smoothstep(.05,.12,-p.y):o.x>23.5?.05*smoothstep(.06,.16,-p.y):.05);}`;
  const FS = `precision mediump float;varying vec3 vn;varying vec3 vc;varying vec3 vl;varying float vm;uniform highp float casca;uniform float preto,som;uniform vec3 luz;uniform vec2 cel;uniform sampler2D t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){if(casca>0.){gl_FragColor=vec4(mix(vec3(.07,.06,.055),vec3(.973,.945,.835),preto),1.)*som;return;}
vec3 c=vc,n=normalize(vn);if(preto>.5)c=vec3(.085,.075,.07);
if(vm>.5&&vm<1.5&&vl.z>.05){vec2 f=vec2(vl.x,-vl.y)*.5;if(abs(f.x)<.49&&abs(f.y)<.49){vec4 x=texture2D(t,cel+(f+.5)*vec2(.2,.25));c=c*(1.-x.a)+x.rgb;}}
else if(preto<.5&&vm>1.5&&vm<2.5&&vl.z>0.){float d=length(vec2(vl.x/.108,(vl.y-.262)/.14));c=mix(vec3(.985,.86,.69),c,smoothstep(.96,1.04,d));}
else if(preto<.5&&vm>2.5&&vm<3.5){float d=length(vec2(vl.x/.06,(vl.z-.04)/.1));if(vl.y<-.012)c=mix(vec3(.09,.075,.07),c,smoothstep(.94,1.06,d));}
else if(preto<.5&&vm>3.5&&vm<4.5&&vl.z>0.){vec2 e=vec2(abs(vl.x)-.232,vl.y-.915);float d=abs(length(e)-.052);if(e.y>-.012)c=mix(vec3(.07,.06,.055),c,smoothstep(.007,.012,d));}
else if(preto<.5&&vm>5.5&&vm<6.5){float d=abs(fract(vl.y*7.)-.5);c*=mix(.72,1.,smoothstep(.0,.07,abs(d-.44)));}
float l=dot(n,luz),s=smoothstep(-.16,-.1,l+(h(floor(vl.xy*70.))-.5)*.07);c*=mix(vec3(.885,.86,.82),vec3(1.),s);
if(preto>.5){float k=smoothstep(.80,.82,l)*(1.-smoothstep(.845,.865,l))+smoothstep(.90,.92,l)*(1.-smoothstep(.935,.95,l));c=mix(c,vec3(.33,.45,.47),k*step(-.2,sin(vl.x*9.+vl.y*7.)));}
c*=.965+.06*h(floor(vl.xy*95.+vl.z*60.));gl_FragColor=vec4(c,1.);}`;

  /* matrizes 3×4 por linhas */
  const M34 = () => new Float32Array(12), euler = (x, y, z) => { const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); return [c * e + d * b * f, -c * f + d * b * e, d * a, a * f, a * e, -b, -d * e + c * b * f, d * f + c * b * e, c * a] };
  const vezes = (A, C) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(A[i * 3] * C[j] + A[i * 3 + 1] * C[3 + j] + A[i * 3 + 2] * C[6 + j]); return r }, gira = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
  const mais = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], uni = v => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /* ---------- as poses: cada uma diz onde ficam mãos, pés, tronco e cabeça; o corpo desliza de uma para a outra ---------- */
  const NEUTRA = () => ({ h: 0, inc: 0, tomba: 0, torce: 0, cx: 0, cy: 0, cz: 0, mE: [-.2, .25, .05], mD: [.2, .25, .05], cE: .5, cD: .5, pE: [-.085, 0, .01], pD: [.085, 0, .01], tE: 0, tD: 0, amassa: 1, solta: 0 });
  const POSE = {
    fica(P, s, t) { const r = sin(t * 3.4 + s.i); P.h = r * .008; P.amassa = 1 + r * .018; P.cy = sin(t * .7 + s.i * 2) * .22; P.cz = sin(t * 1.1 + s.i) * .05; P.mE = [-.235, .235 + r * .012, .05]; P.mD = [.235, .235 + r * .012, .05]; const o = (t * .21 + s.i * .4) % 1; if (o > .84) { const k = sin((o - .84) / .16 * PI); P.mD = junta(P.mD, [.26, .62, .12], k); P.mD[0] += sin(t * 13) * .05 * k; P.cz -= .12 * k } },
    aquece(P, s, t) { const f = t * 7 + s.i, q = abs(sin(f)); P.h = q * .05 - .02; P.amassa = .97 + q * .07; P.mE = [-.17, .37 + sin(f * 2) * .05, .2]; P.mD = [.17, .37 - sin(f * 2) * .05, .2]; P.pE = [-.09, max(0, sin(f)) * .1, .02]; P.pD = [.09, max(0, -sin(f)) * .1, .02]; P.inc = .1; P.cz = sin(f) * .05 },
    corre(P, s, t, f, g) { const a = [f, f + PI]; ['E', 'D'].forEach((L, i) => { const c = cos(a[i]), b = sin(a[i]), l = i ? 1 : -1, ar = max(0, -b); P['p' + L] = [l * .072, ar * .175 + max(0, -c) * .05, c * .285 - .02]; P['t' + L] = c < 0 ? mist(0, .95, cl(-c * 1.1 - b * .1)) : -.42 * c; P['m' + L] = [l * (.235 - max(0, -c) * .03), .245 + max(0, -c) * .15, -c * .25 + .03]; P['c' + L] = .6 }); P.h = -.012 + abs(sin(f + .5)) * .062; P.inc = .27; P.torce = cos(f) * .26; P.tomba = sin(f) * .04; P.cx = -.17 + sin(f * 2 + 1) * .045; P.cy = -cos(f) * .1; P.amassa = 1 + sin(f * 2 - .4) * .045; if (g) { /* correndo para passar a bomba: tronco à frente */ P.inc = .34 } },
    segura(P, s, t, f, v) { /* a bomba na cabeça: as duas mãos lá em cima, por cima de qualquer passada */ const q = sin(t * 23) * .008; P.mE = [-.345, .71 + q, .12]; P.mD = [.345, .71 - q, .12]; P.cE = P.cD = -.42; if (v < .6) { P.pE = [-.115, 0, .01]; P.pD = [.115, 0, .01]; P.h = -.035 + sin(t * 9) * .008; P.tomba = sin(t * 5) * .06; P.cx = -.06; P.amassa = .97 } else { P.cx *= .5; if (P.inc > 0) P.inc *= .6 } },
    estica(P, s, t, f, k) { /* perto do outro: uma mão larga a bomba e tenta encostar */ P.mD = junta(P.mD, [.09, .47 + sin(t * 21) * .02, .46], k); P.cD = mist(P.cD, .1, k); P.inc += .1 * k; P.torce -= .2 * k },
    freia(P, s, t) { P.inc = -.34; P.h = -.055; P.pE = [-.1, .01, .22]; P.pD = [.1, .0, .15]; P.tE = P.tD = -.5; P.mE = [-.3, .42 + sin(t * 30) * .07, .12]; P.mD = [.3, .42 - sin(t * 30) * .07, .12]; P.cx = .16; P.amassa = .93; P.torce = 0; P.tomba = 0 },
    pula(P, s, t, f, jv) { const u = cl(jv / 10, -1, 1), a = max(0, u), d = max(0, -u), m = 1 - abs(u); P.h = .03; P.amassa = 1 + a * .13 + d * .05 - m * .05; P.inc = .12 * a - .04 * d; P.mE = [-.24 - .05 * d, .4 + a * .1 + d * .2 + sin(t * 26) * .035 * d, .1 - .14 * a]; P.mD = [.24 + .05 * d, .4 + a * .1 + d * .2 - sin(t * 26) * .035 * d, .1 - .14 * a]; P.pE = [-.09, -.05 * a + .1 * m + .03 * d, .04 + .15 * m + .06 * d]; P.pD = [.09, -.09 * a + .06 * m + .02 * d, -.12 * a - .02 * m + .03 * d]; P.tE = .5 * a - .35 * d; P.tD = .95 * a + .5 * m - .2 * d; P.cx = -.18 * a + .2 * d; P.torce = 0 },
    tonto(P, s, t) { const f = t * 19; P.inc = -.22; P.tomba = sin(f) * .24; P.torce = cos(f) * .2; P.h = -.02; P.mE = [-.31, .5 + sin(f) * .1, .02]; P.mD = [.31, .5 - sin(f) * .1, .02]; P.pE = [-.1, max(0, sin(f)) * .12, .1]; P.pD = [.1, max(0, -sin(f)) * .12, .12]; P.tE = P.tD = -.4; P.cz = cos(f) * .26; P.cx = -.1 },
    empurra(P, s, t, f, k) { const q = sin(cl(k) * PI); P.mE = junta(P.mE, [-.1, .45, .44], q); P.mD = junta(P.mD, [.1, .45, .44], q); P.inc += .26 * q; P.amassa *= 1 + .05 * q },
    pega(P, s, t, f, k) { const q = 1 - cl(k); P.inc -= .3 * q; P.h -= .07 * q; P.amassa *= 1 - .14 * q; P.cx -= .2 * q },
    vence(P, s, t) { const v = (t * .27 + s.i * .5) % 1, f = t * 9.4, q = abs(sin(f / 2)); if (v < .5) { P.h = q * .23; P.amassa = .92 + q * .16; P.mE = [-.24, .72 + sin(f) * .06, .05]; P.mD = [.24, .72 - sin(f) * .06, .05]; P.pE = [-.1 - q * .05, q * .2, .02 + q * .07]; P.pD = [.1 + q * .05, q * .2, .02 - q * .07]; P.tE = P.tD = q * .55; P.cz = sin(f / 2) * .13; P.solta = q } else { /* a dancinha: chuta para os lados com as mãos na cintura */ const c = sin(f * .5), l = c > 0; P.h = abs(cos(f * .5)) * .05; P.tomba = c * .16; P.torce = c * .3; P.mE = [-.23, l ? .3 : .6, .1]; P.mD = [.23, l ? .6 : .3, .1]; P.pE = [-.09 - max(0, -c) * .12, max(0, -c) * .12, .02 + max(0, -c) * .15]; P.pD = [.09 + max(0, c) * .12, max(0, c) * .12, .02 + max(0, c) * .15]; P.tE = -max(0, -c) * .6; P.tD = -max(0, c) * .6; P.cz = -c * .16; P.solta = .4 } },
    perde(P, s, t) { const r = sin(t * 2.2); P.h = -.165; P.inc = .08; P.pE = [-.13, .045, .23]; P.pD = [.13, .045, .23]; P.tE = P.tD = -1.05; P.mE = [-.14, .13, .15]; P.mD = [.14, .13, .15]; P.cx = .24 + r * .03; P.cz = .05; P.amassa = .97 + r * .012 },
    voa(P, s, t) { P.mE = [-.38, .6, .05]; P.mD = [.38, .55, .05]; P.pE = [-.26, .0, .1]; P.pD = [.26, .05, .07]; P.tE = -.4; P.tD = -.5; P.cz = .1; P.h = .02 },
  };
  const NUM = ['h', 'inc', 'tomba', 'torce', 'cx', 'cy', 'cz', 'cE', 'cD', 'tE', 'tD', 'amassa', 'solta'], VET = ['mE', 'mD', 'pE', 'pD'];

  function gente(gl) {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
    const u = n => gl.getUniformLocation(pr, n), U = Object.fromEntries(['V', 'O', 'casca', 'fundo', 'som', 'cab', 'rc', 'preto', 'luz', 'cel', 't'].map(n => [n, u(n)])), at = ['p', 'n', 'c', 'o'].map(n => gl.getAttribLocation(pr, n)), K = {};
    for (const k of ['co', 'ur']) { const m = modela(k), v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, m.V, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW); K[k] = { v, i, n: m.I.length, verts: m.V.length / PASSO } }
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rostos()); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const v2 = 'WebGL2RenderingContext' in window && gl instanceof WebGL2RenderingContext; if (v2) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, v2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);

    /* um boneco: guarda a pose em que está, para onde está virado e as pontas soltas (orelhas, cachecol) */
    function novo(k, i) { return { k, i, P: NEUTRA(), O: new Float32Array(OSSOS * 12), yaw: i ? -.5 : .5, vy: 0, rola: 0, q: 0, qv: 0, pontas: null, rosto: 0, z: 2 + i, h: -9, novo: true } }
    const poe = (O, o, R, p) => { const i = o * 12; O[i] = R[0]; O[i + 1] = R[1]; O[i + 2] = R[2]; O[i + 3] = p[0]; O[i + 4] = R[3]; O[i + 5] = R[4]; O[i + 6] = R[5]; O[i + 7] = p[1]; O[i + 8] = R[6]; O[i + 9] = R[7]; O[i + 10] = R[8]; O[i + 11] = p[2] };
    /* a mangueira segue uma curva de a até c, passando perto de b; `lado` orienta a parte chata */
    function curva(O, o0, N, comp, a, b, c, lado, aperta = 1, onda = null) {
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), m = 1 - t, p = [0, 1, 2].map(j => m * m * a[j] + 2 * m * t * b[j] + t * t * c[j]); let d = [0, 1, 2].map(j => 2 * m * (b[j] - a[j]) + 2 * t * (c[j] - b[j])); if (onda) { p[1] += sin(t * 9.5 - onda[1]) * onda[0] * t; d[1] += (cos(t * 9.5 - onda[1]) * 9.5 * t + sin(t * 9.5 - onda[1])) * onda[0] } d = uni(d); const y = [-d[0], -d[1], -d[2]]; let z = cruz(lado, y); z = uni(z); const x = uni(cruz(y, z)), q = aperta, R = [x[0] * q, y[0], z[0] * q, x[1] * q, y[1], z[1] * q, x[2] * q, y[2], z[2] * q], s = comp * t;
        poe(O, o0 + i, R, [p[0] + y[0] * s, p[1] + y[1] * s, p[2] + y[2] * s]);
      }
    }
    /* e: { t, dt, x, y, z no mundo (medida do boneco), alvo (para onde virar), poses: [[nome, extra]], rosto, calma, fase, ritmo } */
    function mexe(s, e) {
      const T = TIPO[s.k], d = min(e.dt, .05), O = s.O, P = NEUTRA(); for (const [n, x] of e.poses) POSE[n](P, s, e.calma ? 0 : e.t, e.fase, x);
      if (e.calma && e.corre) { P.torce = P.tomba = P.cy = P.h = 0; P.amassa = 1; P.cx = -.1 }
      const k = s.novo || e.calma ? 1 : 1 - exp(-d * (e.ritmo || 24)), Q = s.P; for (const n of NUM) Q[n] += (P[n] - Q[n]) * k; for (const n of VET) for (let j = 0; j < 3; j++) Q[n][j] += (P[n][j] - Q[n][j]) * k;
      /* vira pelo lado mais curto; o corpo tomba para dentro da curva e a cabeça chega antes */
      let dif = ((e.alvo - s.yaw + PI) % TAU + TAU) % TAU - PI; if (s.novo || e.calma) { s.yaw = e.alvo; s.vy = 0; dif = 0 } else { const passo = dif * (1 - exp(-d * (e.vira || 13))); s.yaw += passo; const w = d ? passo / d : 0; s.vy += (w - s.vy) * min(1, d * 14) }
      const rola = e.calma ? 0 : cl(-s.vy * .035, -.38, .38) * (e.corre ? 1 : .35), adianta = cl(dif * .55, -.7, .7);
      if (!e.calma) { for (let i = 0; i < 2; i++) { s.qv += (-420 * s.q - 17 * s.qv) * d / 2; s.q += s.qv * d / 2 } } else s.q = s.qv = 0;
      const ey = Q.amassa * (1 + cl(s.q, -.3, .3)), ex = 1 / sqrt(ey), mostra = atan2(sin(s.yaw), cos(s.yaw) + .34), Y = euler(0, mostra + (e.giro || 0), 0), Rq = vezes(Y, vezes(euler(e.capota || 0, 0, 0), euler(Q.inc * .45, Q.torce * -.5, rola + Q.tomba))), Rp = vezes(Y, vezes(euler(e.capota || 0, 0, 0), euler(Q.inc, Q.torce, rola * 1.15 + Q.tomba * 1.3)));
      const esc = (R, a, b) => [R[0] * a, R[1] * b, R[2] * a, R[3] * a, R[4] * b, R[5] * a, R[6] * a, R[7] * b, R[8] * a], meio = [0, .45 * (e.capota ? 1 : 0), 0], raiz = [0, .2 + Q.h, 0], RC = vezes(Y, euler(e.capota || 0, 0, 0)), base = v => mais(gira(RC, menos(v, meio)), meio), C0 = base(raiz), Pq = esc(Rq, ex, ey), Pp = esc(Rp, ex, ey), no = (R, p, v, c0) => mais(p, gira(R, menos(v, c0)));
      const raiz0 = base([0, Q.h, 0]), pq = menos(C0, gira(Pq, [0, .2, 0])), cp = no(Pq, C0, [0, .3, 0], [0, .2, 0]), pp = menos(cp, gira(Pp, [0, .3, 0])); poe(O, 0, Pq, pq); poe(O, 1, Pp, pp); const noPeito = v => mais(gira(Pp, v), pp), noQuadril = v => mais(gira(Pq, v), pq);
      /* a cabeça anula parte da inclinação do tronco e olha para onde vai virar */
      const nuca = noPeito([0, .47, 0]), Rh = vezes(vezes(Y, euler(e.capota || 0, 0, 0)), euler(Q.inc * .35 + Q.cx - .1, Q.cy + adianta - sin(mostra) * .3 * (cos(mostra) > -.5 ? 1 : 0), Q.cz + rola * .55)), eh = 1 + (ey - 1) * .55, RH = esc(Rh, 1 / sqrt(eh), eh), ph = menos(nuca, gira(RH, [0, .47, 0])); poe(O, 2, RH, ph); const naCabeca = v => mais(gira(RH, v), ph);
      const rb = noQuadril([0, .235, s.k === 'co' ? -.165 : -.168]); poe(O, 3, Rq, rb);
      ['E', 'D'].forEach((L, i) => {
        const l = i ? 1 : -1, q = noQuadril([l * T.quadril[0], .205, 0]), pe = Q['p' + L], piso = base([pe[0], pe[1] + .05 * ey, pe[2]]), Rf = vezes(vezes(Y, euler(e.capota || 0, 0, 0)), euler(Q['t' + L], l * .16, 0)), tor = mais(piso, gira(Rf, [0, .015, -.03])); poe(O, B.pe[i], Rf, piso);
        const frente = gira(Y, [0, 0, 1]), dd = hypot(...menos(tor, q)), sobra = max(0, .24 - dd), jo = mais(mais(junta(q, tor, .5), frente, .03 + sobra * .9), gira(Y, [l * .02, 0, 0])); curva(O, B.perna[i], 4, PERNA, q, jo, tor, gira(Y, [1, 0, 0]));
        const om = noPeito([l * T.ombro[0], T.ombro[1], 0]), mv = Q['m' + L], mao = mais(om, gira(RC, [mv[0] - l * T.ombro[0], (mv[1] - .4) * ey, mv[2]])), cot = Q['c' + L], ds = hypot(...menos(mao, om)), fo = max(0, .3 - ds) * .8 + .035, me = mais(junta(om, mao, .5), gira(RC, [l * (cot < 0 ? 1.4 : .75), cot < 0 ? .1 : -.75, cot < 0 ? 0 : -.6]), fo); curva(O, B.braco[i], 5, BRACO, om, cot < 0 ? junta(me, mais(raiz0, gira(RC, [l * .62, .64, -.3])), -cot) : me, mao, gira(Y, [1, 0, 0]));
      });
      /* pontas soltas: molas no mundo de verdade, por isso arrastam na corrida, sobem na queda e chicoteiam na virada */
      const onde = [e.x, e.y, e.z], solto = [], co = s.k === 'co'; if (!s.pontas) s.pontas = [];
      /* de frente, as duas orelhas caem para o lado de trás de quem corre, como no desenho; de costas, uma para cada lado */
      { const vai = (sin(s.yaw) < 0 ? -1 : 1) * suave(cl(cos(mostra) * 1.6)); s.sd = s.novo || e.calma ? vai : s.sd + (vai - s.sd) * (1 - exp(-d * 9)) } const sd = s.sd, fd = abs(sd);
      for (let i = 0; i < (co ? 2 : 1); i++) {
        const l = i ? 1 : -1, r0 = co ? naCabeca([l * .1, .955, -.07]) : noPeito([-.09, .45, -.125]), sen = e.triste ? 1 : 0;
        const m0 = co ? (sen ? naCabeca([l * .33, 1.0, -.02]) : naCabeca([l * mist(.15, .1, fd) - sd * .17, 1.13 + fd * (.03 + l * sd * .05), mist(-.33, -.24, fd)])) : noPeito([-.2, .43, -.32]), p0 = co ? (sen ? naCabeca([l * .47, .5, .04]) : naCabeca([l * mist(.27, .1, fd) - sd * .62, .9 + fd * (.1 + l * sd * .13), mist(-.74, -.42, fd)])) : (e.anda ? noPeito([-.24, .38, -.58]) : noPeito([-.28, .12, -.30]));
        const g = s.pontas[i] || (s.pontas[i] = { m: mais(m0, onde), p: mais(p0, onde), vm: [0, 0, 0], vp: [0, 0, 0] }), M = mais(m0, onde), N = mais(p0, onde);
        if (s.novo || e.calma) { g.m = M; g.p = N; g.vm = [0, 0, 0]; g.vp = [0, 0, 0] } else for (let z = 0; z < 2; z++) for (let j = 0; j < 3; j++) { const h = d / 2; g.vm[j] += ((M[j] - g.m[j]) * 330 - g.vm[j] * 17) * h; g.m[j] += g.vm[j] * h; g.vp[j] += ((N[j] - g.p[j]) * 150 + (g.m[j] - M[j]) * 60 - g.vp[j] * 10.5 - (j === 1 ? .6 : 0)) * h; g.p[j] += g.vp[j] * h }
        if (!co && e.anda && !e.calma) g.vp[1] += sin(e.t * 17) * 7 * d;
        let a = menos(g.m, onde), b = menos(g.p, onde); const L1 = (co ? ORELHA : CACHE), da = menos(a, r0), la = hypot(...da), ma = cl(la, L1 * .3, L1 * .62); a = mais(r0, uni(da), ma); const db = menos(b, a), lb = hypot(...db); b = mais(a, uni(db), cl(lb, L1 * .4, L1 * .66));
        /* não entra no chão nem no corpo */ if (!e.preto && b[1] + e.y < .06) b[1] = .06 - e.y;
        curva(O, B.solta[i], co ? 5 : 6, L1, r0, a, b, gira(co ? RH : Y, co ? [1 - fd * .9, l * -.35 * (1 - fd) + sd, 0] : [.55, .8, .2]), 1, co ? null : [e.anda ? .062 : .03, e.calma ? 1 : e.t * (e.anda ? 13 : 2.4)]);
      }
      if (co ? 0 : 1) for (let i = B.solta[0] + 6; i < OSSOS; i++) poe(O, i, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
      if (e.t > s.z || e.t < s.h) { s.h = e.t; s.z = e.t + (Math.random() < .25 ? .3 : 1.6 + Math.random() * 2.6) } const pis = !e.calma && e.t - s.h < .11, r = e.rosto; s.rosto = ROSTO[pis && ROSTO[r === 'normal' ? 'pisca' : r + 'Pisca'] ? r === 'normal' ? 'pisca' : r + 'Pisca' : r]; s.preto = e.preto ? 1 : 0; s.topo = naCabeca([0, T.topo + .005, 0]); s.novo = false;
    }
    let ligado = false;
    function comeca() { gl.useProgram(pr); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.uniform1i(U.t, 0); gl.uniform3f(U.luz, -.42, .74, .53); ligado = true }
    /* cada boneco nasce no dobro do tamanho numa folha à parte e é reduzido na hora de colar: traço liso sem pesar na tela inteira */
    const LADO = 1024, FQ = 'attribute vec2 q;uniform vec4 r;uniform vec3 k;varying vec2 v;void main(){v=q*k.xy+vec2(k.z,0.);gl_Position=vec4(r.xy+q*r.zw,0.,1.);}', pq = gl.createProgram(); gl.attachShader(pq, sh(gl.VERTEX_SHADER, FQ)); gl.attachShader(pq, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}')); gl.linkProgram(pq); if (!gl.getProgramParameter(pq, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pq));
    const ft = gl.createTexture(), fb = gl.createFramebuffer(), fr = gl.createRenderbuffer(), qv = gl.createBuffer(), aq = gl.getAttribLocation(pq, 'q'), uq = Object.fromEntries(['r', 'k', 't'].map(n => [n, gl.getUniformLocation(pq, n)]));
    gl.bindTexture(gl.TEXTURE_2D, ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, LADO * 2, LADO, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindRenderbuffer(gl.RENDERBUFFER, fr); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, LADO * 2, LADO); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ft, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fr); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('folha'); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindBuffer(gl.ARRAY_BUFFER, qv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    /* onde o boneco cabe na tela: um quadrado em volta do meio do corpo */
    const VP = gl.getParameter(gl.MAX_VIEWPORT_DIMS) || [4096, 4096];
    function prepara(s, V, traco, vaga) {
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, y = .72, w = V[7] * y + V[15], cx = ((V[4] * y + V[12]) / w + 1) / 2 * W, cy = ((V[5] * y + V[13]) / w + 1) / 2 * H, L = Math.ceil(abs(V[0]) * W / w * 1.36), k = min(2, (LADO - 4) / L, VP[0] / W, VP[1] / H), X = vaga * LADO, x0 = floor(cx - L / 2), y0 = floor(cy - L / 2), T = Math.ceil(L * k);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.enable(gl.SCISSOR_TEST); gl.scissor(X, 0, min(LADO, T + 3), min(LADO, T + 3)); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.viewport(X - floor(x0 * k), -floor(y0 * k), W * k, H * k); desenha(s, V, { traco, ordem: 2 }); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); s.vaga = [x0 / W * 2 - 1, y0 / H * 2 - 1, L / W * 2, L / H * 2, L * k / LADO / 2, L * k / LADO, vaga / 2]; return 2;
    }
    function cola(s) {
      const q = s.vaga; gl.useProgram(pq); gl.bindTexture(gl.TEXTURE_2D, ft); gl.uniform1i(uq.t, 0); gl.uniform4f(uq.r, q[0], q[1], q[2], q[3]); gl.uniform3f(uq.k, q[4], q[5], q[6]); gl.bindBuffer(gl.ARRAY_BUFFER, qv); gl.enableVertexAttribArray(aq); gl.vertexAttribPointer(aq, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(aq); return 1;
    }
    /* V: do espaço do boneco para a tela; traco: grossura na medida do boneco */
    /* ordem: 0 = o de trás, 1 = o da frente (cada um usa metade da profundidade, e ela é limpa uma vez só); pt: um ponto da tela, para a beira macia */
    function desenha(s, V, { traco = .03, ordem = 0, pt = 0 } = {}) {
      comeca(); const m = K[s.k], T = TIPO[s.k]; if (!ordem) gl.clear(gl.DEPTH_BUFFER_BIT); if (ordem < 2) gl.depthRange(ordem ? 0 : .5, ordem ? .5 : 1); gl.bindTexture(gl.TEXTURE_2D, tx); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
      [[3, 0], [3, 3], [3, 6], [4, 9]].forEach(([n, o], i) => { gl.enableVertexAttribArray(at[i]); gl.vertexAttribPointer(at[i], n, gl.FLOAT, false, PASSO * 4, o * 4) });
      gl.uniformMatrix4fv(U.V, false, V); gl.uniform1f(U.fundo, hypot(V[2], V[6], V[10])); gl.uniform4fv(U.O, s.O); gl.uniform3f(U.cab, ...T.cab); gl.uniform3f(U.rc, ...T.rc); gl.uniform1f(U.preto, s.preto || 0); gl.uniform2f(U.cel, s.rosto % COLS / COLS, (floor(s.rosto / COLS) + (s.k === 'co' ? 0 : 2)) / 4);
      gl.cullFace(gl.FRONT); gl.uniform1f(U.som, 1); gl.uniform1f(U.casca, traco); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); gl.uniform1f(U.casca, 0); gl.cullFace(gl.BACK); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); if (pt) { /* a beira macia vem por último e não marca profundidade */ gl.cullFace(gl.FRONT); gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(U.som, .4); gl.uniform1f(U.casca, traco + pt); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(true) }
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.depthRange(0, 1); for (const a of at) gl.disableVertexAttribArray(a); return pt ? 3 : 2;
    }
    return { novo, mexe, desenha, prepara, cola, malhas: K, morre() { gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(fr); gl.deleteTexture(ft); gl.deleteBuffer(qv); gl.deleteProgram(pq); for (const k in K) { gl.deleteBuffer(K[k].v); gl.deleteBuffer(K[k].i) } gl.deleteTexture(tx); gl.deleteProgram(pr) } };
  }
  SIS.bombaGente = { gente, ROSTO, rostos };
})();
