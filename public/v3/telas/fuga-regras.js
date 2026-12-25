/* Fuga da Tinta: as regras, sem desenho nenhum. Dois correm na mesma pista de três trilhas (mesma semente); quem a tinta pegar perde.
   Medidas em metros; quem corre tem 3,6 de altura.
   Este arquivo roda no aparelho E no servidor (lib/devo/arcade/fuga.ts): a corrida anda em passos exatos de 1/120 s e as contas usam só
   soma e multiplicação (nada de Math.exp nem sorteio dentro de ordenação, que mudam de um navegador para outro). Mesma semente e mesmos
   comandos nos mesmos passos dão a mesma corrida em qualquer lugar. Online, cada aparelho corre o seu; `refaz` repete a corrida no servidor. */
(function (raiz) {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), outro = s => s === 'a' ? 'b' : 'a';
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  const CONTA = 3000, V0 = 10, V1 = 16.5, LMAX = 15, L0 = 12, PULO = .66, ALTO = 2.3, DESLIZA = .62, SEGURA = 1.15, TOMBO = .6, IMUNE = 1.15, FRASCOS = 9, MAX = 2500, TROCA = 24, BORRAO = 3.4, AVISO = .9, MUDA = .17, ARRANCA = 1.7, ARR = 2.7, VE = 80;
  const PTS = { limpo: 5, frasco: 7, truque: 50, vitoria: 600 }, LUGARES = ['estudio', 'canos', 'telhado'], TRUQUES = ['borrao', 'casca', 'folego'];
  /* e elevado a x, só com contas exatas */
  const ex = x => { const y = x / 1024; let v = 1 + y * (1 + y / 2 * (1 + y / 3)); for (let i = 0; i < 10; i++) v *= v; return v };
  const vel = t => (V0 + (V1 - V0) * (1 - ex(-t / 55))) * (t < .4 ? .35 + .65 * t / .4 : 1), folga = t => .3 - t * .0065; /* depois de uns 45 s a tinta ganha de quem não erra: toda corrida acaba */
  /* b = baixo (pula), a = alto (desliza), m = muro (só trocando de trilha) */
  const CHAO = { estudio: ['papel', 'lapis', 'ratoeira', 'banco', 'balde'], canos: ['registro', 'cano', 'caixa', 'balde'], telhado: ['chamine', 'antena', 'lapis', 'caixa'] }, ALTOS = { estudio: ['lampada', 'saco', 'refletor'], canos: ['gancho', 'cotovelo', 'saco'], telhado: ['varal', 'placa', 'gancho'] }, MUROS = { estudio: ['piano', 'estante', 'projetor'], canos: ['caldeira', 'tonel', 'bomba'], telhado: ['chamineg', 'caixadagua', 'claraboia'] }, LARG = { b: .42, a: .42, m: .55 };

  /* `rede`: truque contra o outro só avisa (quem recebe põe na própria corrida, com `recebe`). `so`: anda só esse lado */
  function jogo({ semente = 1, eu = 'a', hab = .6, robo = true, inicio = 0, rede = false, so = '', emite = () => { } }) {
    const rp = rng(semente), rt = { a: rng(semente + 7919), b: rng(semente + 15838) }, rb = rng(semente + 104729);
    const novo = (s, tr) => ({ s, L: L0, tr, px: tr, fila: 0, y: 0, vy: 0, chao: true, desl: 0, quer: false, max: 0, tombo: 0, imune: 0, arr: 0, fr: 0, truque: null, borrao: 0, avisoB: 0, buf: 0, bufD: 0, pega: false, limpos: 0, frascos: 0, truques: 0, tropecos: 0, x: L0 });
    const G = { n: 0, t: 0, X: 0, fase: 'conta', conta: CONTA, v: 0, trocas: [{ x: -200, l: 0 }], P: { a: novo('a', -1), b: novo('b', 1) }, OB: [], FR: [], CASCA: { a: [], b: [] }, fim: null, motivo: '', ult: 4 };
    if (inicio) G.t = inicio;
    /* a pista nasce adiante em fileiras, igual para os dois; perto da troca de lugar ela fica limpa. Nunca há muro nas três trilhas */
    let px = L0 + 19.5, pt = 1.95, id = 0, n = 0, lugarP = 0, virada = TROCA, antes = '';
    const mistura = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rp() * (i + 1)), x = L[i]; L[i] = L[j]; L[j] = x } return L };
    const sorte = L => L[Math.floor(rp() * L.length)];
    function planta(ate) {
      while (px < ate) {
        const v = vel(Math.max(.5, pt)), k = cl(pt / 80, 0, 1);
        if (pt > virada - 1.1) { lugarP = (lugarP + 1) % 3; G.trocas.push({ x: px + v * .75, l: lugarP }); virada += TROCA; px += v * 2.3; pt += 2.3; antes = ''; continue }
        const lu = LUGARES[lugarP], T = [0, 0, 0]; /* as três primeiras ensinam: pular, abaixar, trocar */
        if (n === 0) T.fill('b'); else if (n === 1) T.fill('a'); else if (n === 2) { T.fill('m'); T[1] = 0 }
        else {
          const r = rp(), q = r < .46 - .4 * k ? 1 : r < .86 - .32 * k ? 2 : 3, ord = mistura([0, 1, 2]), jeito = rp() < .5 ? 'b' : 'a'; let muros = 0;
          for (let i = 0; i < q; i++) { const c = rp(); T[ord[i]] = c < .36 + .1 * k && muros < 2 ? (muros++, 'm') : c < .8 ? jeito : jeito === 'b' ? 'a' : 'b' }
          /* três seguidas do mesmo jeito cansam: a quarta muda */
          const s = T.join(''); if (s === antes) T[ord[0]] = 0; antes = T.join('');
        }
        const fila = id++, usa = {}; T.forEach((tp, i) => { if (!tp) return; const L = (tp === 'b' ? CHAO : tp === 'a' ? ALTOS : MUROS)[lu]; let q = usa[tp + 'q'] && n < 2 ? usa[tp + 'q'] : sorte(L); usa[tp + 'q'] = q; G.OB.push({ id: id++, fila, x: px, tr: i - 1, tipo: tp, alto: tp === 'a', q, w: LARG[tp] }) }); n++;
        /* frascos em trincas: na trilha livre, no arco do pulo ou rente ao chão embaixo do que pende */
        const dt = (1.74 - .72 * k) * (.9 + rp() * .34), r = rp(); if (n > 2 && r < .56) { const i = Math.floor(rp() * 3), tp = T[i], sol = tp === 'm' ? T.findIndex(x => x !== 'm') : i, t2 = T[sol], e = v * .13; for (let j = -1; j < 2; j++) G.FR.push({ id: id++, x: px + (t2 ? j * e : j * e + v * .1), tr: sol - 1, y: t2 === 'b' ? 2.75 - Math.abs(j) * .35 : .75, q: {} }) }
        px += v * dt; pt += dt;
      }
    }
    const corre = () => G.fase === 'corre';
    const xDe = p => G.X + p.L, pontos = s => { const p = G.P[s]; return Math.min(MAX, p.limpos * PTS.limpo + p.frascos * PTS.frasco + p.truques * PTS.truque + (G.fim && G.fim === s ? PTS.vitoria : 0)) };
    /* ---- o que cada um pode fazer ---- */
    function lado(s, d) { const p = G.P[s]; if (!(corre() || G.fase === 'conta') || p.pega) return; const al = cl(p.tr + d, -1, 1); if (al === p.tr) { emite('beira', { p, d }); return } if (Math.abs(p.px - p.tr) > .55) { p.fila = d; return } p.tr = al; emite('lado', { p, d }) }
    function pula(s) { const p = G.P[s]; if (!corre() || p.pega) return; p.buf = p.tombo > .18 ? p.tombo - .1 : .16; if (p.tombo > .18) p.bufD = 0; tenta(p) }
    function desliza(s, on = true) { const p = G.P[s]; p.quer = on; if (!on || !corre() || p.pega) return; p.bufD = p.tombo > .18 ? p.tombo - .1 : .18; if (p.tombo > .18) p.buf = 0; tenta(p) }
    function tenta(p) {
      if (p.tombo > .18) return; if (p.buf > 0 && p.chao) { p.buf = p.bufD = 0; p.desl = 0; p.chao = false; p.vy = 4 * ALTO / PULO; emite('pulo', p); return }
      if (p.bufD > 0) { if (!p.chao) { if (p.vy > -16) p.vy = -16; return } p.bufD = 0; if (!(p.desl > 0)) emite('desliza', p); p.desl = DESLIZA; p.max = SEGURA }
    }
    function truque(s) {
      const p = G.P[s], o = G.P[outro(s)]; if (!corre() || !p.truque || p.pega) return false; const q = p.truque; p.truque = null; p.fr = 0; p.truques++;
      if (q === 'folego') p.arr = ARRANCA; else if (!rede) recebe(o.s, q);
      emite('truque', { s, q }); return true;
    }
    /* o truque do outro chega em `s` */
    function recebe(s, q) {
      const o = G.P[s]; if (o.pega) return; if (q === 'borrao') { o.avisoB = AVISO; o.borrao = BORRAO }
      if (q === 'casca') { /* cai na trilha em que ele está, no meio do maior vão entre 1,9 e 4,5 s adiante: sempre dá para reagir */
        const x0 = xDe(o), v = G.v; planta(x0 + v * 6); const F = [x0 + v * 1.4, ...new Set(G.OB.filter(b => b.x > x0 + v * 1.4 && b.x < x0 + v * 5).map(b => b.x)), ...G.trocas.filter(b => b.x > x0 && b.x < x0 + v * 5).map(b => b.x), x0 + v * 5].sort((a, b) => a - b); let m = 0, x = x0 + v * 2.4; for (let i = 1; i < F.length; i++) { const c = (F[i] + F[i - 1]) / 2; if (c > x0 + v * 1.9 && c < x0 + v * 4.5 && F[i] - F[i - 1] > m) { m = F[i] - F[i - 1]; x = c } }
        G.CASCA[o.s].push({ id: id++, fila: id++, x, tr: o.tr, tipo: 'b', alto: false, q: 'casca', w: .35, casca: true }) }
    }
    function tropeca(p, o) {
      p.tombo = TOMBO; p.imune = IMUNE; p.desl = 0; p.arr = 0; p.tropecos++; if (!p.chao) p.vy = Math.min(p.vy, -4);
      if (o.tipo === 'm') { /* bate no muro e escorrega para a trilha livre mais perto */ const f = G.OB.filter(b => b.fila === o.fila && b.tipo === 'm').map(b => b.tr), L = [-1, 0, 1].filter(t => !f.includes(t)).sort((a, b) => Math.abs(a - p.px) - Math.abs(b - p.px)); if (L.length) { p.tr = L[0]; p.fila = 0 } }
      emite('tropeca', { p, o });
    }
    function desloca(p, dt) { const d = p.tr - p.px, m = dt / MUDA; if (Math.abs(d) <= m) { p.px = p.tr; if (p.fila) { const f = p.fila; p.fila = 0; lado(p.s, f) } } else p.px += Math.sign(d) * m; if (p.fila && Math.abs(p.tr - p.px) < .5) { const f = p.fila; p.fila = 0; lado(p.s, f) } }
    function anda(p, dt) {
      p.buf -= dt; p.bufD -= dt; p.imune -= dt; if (p.tombo > 0) p.tombo -= dt; if (p.avisoB > 0) p.avisoB -= dt; else if (p.borrao > 0) p.borrao -= dt; if (p.arr > 0) p.arr -= dt;
      desloca(p, dt);
      if (!p.chao) { p.vy -= 8 * ALTO / (PULO * PULO) * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; p.chao = true; emite("pouso", p); if (p.quer) p.bufD = .02; tenta(p) } } else if (p.buf > 0 || p.bufD > 0) tenta(p);
      if (p.desl > 0) { p.desl -= dt; p.max -= dt; if (p.desl <= 0 && p.quer && p.max > 0) p.desl = .02 }
      const lento = p.tombo > 0 ? .6 - .14 * cl(G.t / 40, 0, 1) : 1; p.L += (G.v * lento - (G.v - folga(G.t)) + (p.arr > 0 ? ARR * Math.min(1, p.arr / .3) : 0)) * dt; if (p.L > LMAX) p.L = LMAX;
      const x = xDe(p); p.x = x; for (const o of vizinhos(p)) {
        const d = o.x - x; if (d < -o.w - .1) { if (!o['f' + p.s]) { o['f' + p.s] = 1; if (!o['h' + p.s] && (Math.abs(o.tr - p.px) < .6 || o.junto)) { p.limpos++; emite('limpo', { p, o }) } } continue } if (d > o.w + .1 || o['h' + p.s] || o['f' + p.s] || Math.abs(o.tr - p.px) > .52) continue;
        const bate = o.tipo === 'm' || (o.alto ? !(p.desl > 0 && p.chao) : p.y < (o.casca ? .4 : .85)); if (bate) { o['h' + p.s] = 1; if (p.imune <= 0) tropeca(p, o); else emite('roca', { p, o }) }
      }
      for (const f of G.FR) { if (f.q[p.s] || Math.abs(f.x - x) > .7 || Math.abs(f.tr - p.px) > .55) continue; const topo = p.y + (p.desl > 0 ? 1.4 : 3.4); if (f.y > p.y - .6 && f.y < topo + .2) { f.q[p.s] = 1; p.frascos++; if (!p.truque) { p.fr++; if (p.fr >= FRASCOS) { p.truque = TRUQUES[Math.floor(rt[p.s]() * 3)]; emite('pronto', p) } } emite('frasco', { p, f }) } }
    }
    const vizinhos = p => { const x = xDe(p), L = G.OB.filter(o => o.x > x - 4 && o.x < x + 4), c = G.CASCA[p.s]; return c.length ? L.concat(c) : L };
    /* ---- a máquina: escolhe a trilha, vê o que vem, às vezes erra; borrão atrapalha ---- */
    const M = { usa: 0, plano: new Map() };
    function pensa(dt) {
      const p = G.P[outro(eu)]; if (p.pega) return; const x = xDe(p), F = new Map(); for (const o of G.OB.concat(G.CASCA[p.s])) { if (o.x < x || o.x > x + G.v * 1.5 || o['h' + p.s]) continue; F.has(o.fila) ? F.get(o.fila).push(o) : F.set(o.fila, [o]) }
      for (const [f, L] of F) {
        const at = (L[0].x - x) / G.v; let e = M.plano.get(f); if (!e) { const erra = cl((.24 - hab * .215) * (.7 + G.t / 70) + (p.borrao > 0 && !p.avisoB ? .1 : 0) + (L[0].casca ? .1 : 0), 0, .6); e = { falha: rb() < erra, j: rb() * .1 - .05, em: .62 + rb() * .5 }; M.plano.set(f, e) }
        const em = t => L.find(o => o.tr === t); if (!e.escolheu && at < e.em && Math.abs(p.px - p.tr) < .1) { e.escolheu = 1; if (!e.falha || em(p.tr) && em(p.tr).tipo !== 'm') { const nota = t => (em(t) ? em(t).tipo === 'm' ? 99 : 1 : 0) + Math.abs(t - p.tr) * .55 + rb() * .7 - (G.FR.some(q => q.tr === t && Math.abs(q.x - L[0].x) < 4) ? .8 : 0); e.vai = [-1, 0, 1].map(t => [nota(t), t]).sort((a, b) => a[0] - b[0])[0][1] } }
        if (e.vai != null && at > .2) { if (p.tr !== e.vai) { if (Math.abs(p.px - p.tr) < .2) lado(p.s, Math.sign(e.vai - p.tr)) } else e.vai = null }
        const o = em(p.tr); if (e.foi || !o || o.tipo === 'm') continue; const a2 = at + (e.falha ? -.26 : 0); if (o.alto) { if (a2 < .16 + e.j * .5) { e.foi = true; desliza(p.s); M.solta = .1 } } else if (a2 < .3 + e.j) { e.foi = true; pula(p.s) }
      }
      if (M.plano.size > 60) for (const f of M.plano.keys()) { M.plano.delete(f); if (M.plano.size < 30) break }
      if (M.solta > 0 && (M.solta -= dt) <= 0) p.quer = false; if (p.truque) { M.usa = M.usa || 1 + rb() * 3; M.usa -= dt; if (M.usa <= 0) { M.usa = 0; truque(p.s) } }
    }
    function passo(dt) {
      if (G.fim || rede && G.P[eu].pega) return; G.n++; if (G.fase === 'conta') { const a = Math.ceil(G.conta / 1000); if (a !== G.ult && a > 0) { G.ult = a; emite('conta', a) } G.conta -= dt * 1000; if (G.conta <= 0) { G.fase = 'corre'; emite('vai') } planta(G.X + LMAX + VE); desloca(G.P.a, dt); desloca(G.P.b, dt); return }
      if (!corre()) return; G.t += dt; G.v = vel(G.t); G.X += (G.v - folga(G.t)) * dt; planta(G.X + LMAX + VE); if (robo) pensa(dt); if (so !== 'b') anda(G.P.a, dt); if (so !== 'a') anda(G.P.b, dt);
      const lim = G.X - 8; while (G.OB.length && G.OB[0].x < lim) G.OB.shift(); while (G.FR.length && G.FR[0].x < lim) G.FR.shift(); for (const s of 'ab') while (G.CASCA[s].length && G.CASCA[s][0].x < lim) G.CASCA[s].shift(); while (G.trocas.length > 1 && G.trocas[1].x < lim - 12) G.trocas.shift();
      const { a, b } = G.P; if (rede) { if (G.P[eu].L <= 0 && !G.P[eu].pega) { G.P[eu].pega = true; emite('pega', G.P[eu]) } return } if (a.L <= 0 || b.L <= 0) { const perde = a.L <= 0 && b.L <= 0 ? (Math.abs(a.L - b.L) < .02 ? null : a.L < b.L ? 'a' : 'b') : a.L <= 0 ? 'a' : 'b'; encerra(perde ? outro(perde) : null, 'tinta') }
    }
    function encerra(v, motivo) { if (G.fim) return; G.fase = 'fim'; G.fim = v || 'x'; G.motivo = motivo; if (motivo === 'tinta') { if (v) G.P[outro(v)].pega = true; else G.P.a.pega = G.P.b.pega = true } emite('fim', { vence: v, motivo }) }
    planta(LMAX + VE);
    Object.assign(G, { passo, lado, pula, desliza, truqueDe: truque, recebe, pontos, encerra, xDe, eu }); return G;
  }
  /* a corrida de um lado, refeita: `fita` = [passo, comando] em ordem; anda até `ate` passos ou até a tinta pegar.
     Comandos: l r (trilha) · p pula · d desce · s solta · t usa o truque · B C recebeu Borrão ou Casca */
  const CMD = { l: (J, s) => J.lado(s, -1), r: (J, s) => J.lado(s, 1), p: (J, s) => J.pula(s), d: (J, s) => J.desliza(s, true), s: (J, s) => J.desliza(s, false), t: (J, s) => J.truqueDe(s), B: (J, s) => J.recebe(s, 'borrao'), C: (J, s) => J.recebe(s, 'casca') };
  const PASSO = 1 / 120;
  function refaz({ semente, lado, fita, ate }) {
    const usados = [], J = jogo({ semente, eu: lado, robo: false, rede: true, so: lado, emite: (n, d) => { if (n === 'truque') usados.push([J.n, d.q]) } }), p = J.P[lado]; let i = 0;
    while (J.n < ate && !p.pega) { while (i < fita.length && fita[i][0] <= J.n) { const f = CMD[fita[i][1]]; f && f(J, lado); i++ } J.passo(PASSO) }
    /* os comandos dados neste mesmo passo já valem: é assim que o truque chega ao outro na hora */
    if (!p.pega) for (; i < fita.length && fita[i][0] <= J.n; i++) { const f = CMD[fita[i][1]]; f && f(J, lado) }
    return { n: J.n, pega: p.pega, L: p.L, usados, pontos: J.pontos(lado), stats: { limpos: p.limpos, frascos: p.frascos, truques: p.truques, tropecos: p.tropecos } };
  }
  raiz.fugaRegras = { jogo, refaz, CMD, PASSO, vel, folga, LMAX, FRASCOS, MAX, PTS, LUGARES, CHAO, ALTOS, MUROS, PULO, ALTO, TOMBO, BORRAO, AVISO, TROCA, CONTA, MUDA, ARRANCA };
})(typeof SIS !== 'undefined' ? SIS : globalThis);
