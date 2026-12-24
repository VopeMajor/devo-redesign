/* Fuga da Tinta: as regras, sem desenho nenhum. Dois correm na mesma pista (mesma semente); quem a tinta pegar perde.
   Medidas em metros: a altura da tela tem 10. Na prova tudo é decidido aqui; no jogo online, quem decide tropeço, truque e fim é o servidor. */
(function (raiz) {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), outro = s => s === 'a' ? 'b' : 'a';
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  const CONTA = 3000, V0 = 7.6, V1 = 12.4, LMAX = 15, L0 = 12, PULO = .64, ALTO = 3.1, DESLIZA = .62, SEGURA = 1.15, TOMBO = .6, IMUNE = 1.15, FRASCOS = 3, MAX = 2500, TROCA = 24, BORRAO = 3.4, AVISO = .9;
  const PTS = { limpo: 5, frasco: 20, truque: 50, vitoria: 600 }, LUGARES = ['estudio', 'canos', 'telhado'], TRUQUES = ['borrao', 'casca', 'folego'];
  const vel = t => V0 + (V1 - V0) * (1 - Math.exp(-t / 55)), folga = t => .3 - t * .006; /* depois de 50 s a tinta ganha de quem não erra: toda corrida acaba */
  /* chão: [largura, altura]; pendurado: só a largura conta, passa-se por baixo */
  const CHAO = { estudio: ['papel', 'lapis', 'ratoeira', 'banco', 'balde'], canos: ['registro', 'cano', 'caixa', 'balde'], telhado: ['chamine', 'antena', 'lapis', 'caixa'] }, ALTOS = { estudio: ['lampada', 'saco', 'refletor'], canos: ['gancho', 'cotovelo', 'saco'], telhado: ['varal', 'placa', 'gancho'] };

  function jogo({ semente = 1, eu = 'a', hab = .6, robo = true, inicio = 0, emite = () => { } }) {
    const rp = rng(semente), rt = rng(semente + 7919), rb = rng(semente + 104729);
    const novo = s => ({ s, L: L0, y: 0, vy: 0, chao: true, desl: 0, segura: false, tombo: 0, imune: 0, fr: 0, truque: null, borrao: 0, avisoB: 0, buf: 0, bufD: 0, pega: false, limpos: 0, frascos: 0, truques: 0, tropecos: 0, prox: 0, proxF: 0, passo: 0 });
    const G = { t: 0, X: 0, fase: 'conta', conta: CONTA, v: V0, lugar: 0, trocas: [], P: { a: novo('a'), b: novo('b') }, OB: [], FR: [], CASCA: { a: [], b: [] }, fim: null, motivo: '', ult: 4 };
    if (inicio) G.t = inicio;
    /* a pista nasce adiante, igual para os dois; perto da troca de lugar ela fica limpa */
    let px = 16, pt = 0, id = 0, seg = '', n = 0; const nlugar = t => Math.floor(t / TROCA) % 3; let lugarP = 0, virada = TROCA;
    function planta(ate) {
      while (px < ate) {
        const v = vel(pt), k = cl(pt / 75, 0, 1); if (pt > virada - 1.1) { const x = px + v * .55; G.trocas.push({ x, l: (lugarP + 1) % 3 }); lugarP = (lugarP + 1) % 3; virada += TROCA; px += v * 2.3; pt += 2.3; seg = ''; continue }
        const lu = LUGARES[lugarP]; let alto = n < 1 ? false : n < 2 ? true : rp() < .42; if (seg === '2a') alto = false; if (seg === '2c') alto = true; const lista = (alto ? ALTOS : CHAO)[lu], q = lista[Math.floor(rp() * lista.length)], w = alto ? .75 : q === 'papel' ? .55 : .7;
        const o = { id: id++, x: px, alto, q, w }; G.OB.push(o); n++; seg = alto ? (seg === '1a' ? '2a' : '1a') : (seg === '1c' ? '2c' : '1c');
        /* frascos: por cima do que se pula, rente ao chão embaixo do que se desliza, ou no meio do caminho */
        const dt = (1.72 - .74 * k) * (.88 + rp() * .46), r = rp(); if (n > 2 && r < .24) G.FR.push({ id: id++, x: px, y: alto ? .9 : 4.5, q: {} }); else if (n > 2 && r < .36 && dt > 1.25) G.FR.push({ id: id++, x: px + v * dt * .5, y: rp() < .5 ? 1.1 : 4.5, q: {} });
        px += v * dt; pt += dt;
      }
    }
    const corre = () => G.fase === 'corre';
    const xDe = p => G.X + p.L, pontos = s => { const p = G.P[s]; return Math.min(MAX, p.limpos * PTS.limpo + p.frascos * PTS.frasco + p.truques * PTS.truque + (G.fim && G.fim === s ? PTS.vitoria : 0)) };
    /* ---- o que cada um pode fazer ---- */
    function pula(s) { const p = G.P[s]; if (!corre() || p.pega) return; p.buf = .14; tenta(p) }
    function desliza(s, on = true) { const p = G.P[s]; p.segura = on; if (!on || !corre() || p.pega) return; p.bufD = .16; tenta(p) }
    function tenta(p) {
      if (p.tombo > .18) return; if (p.buf > 0 && p.chao) { p.buf = p.bufD = 0; p.desl = 0; p.chao = false; p.vy = 4 * ALTO / PULO; emite('pulo', p); return }
      if (p.bufD > 0) { if (!p.chao) { if (p.vy > -16) p.vy = -16; return } p.bufD = 0; if (!(p.desl > 0)) emite('desliza', p); p.desl = DESLIZA; p.max = SEGURA }
    }
    function truque(s) {
      const p = G.P[s], o = G.P[outro(s)]; if (!corre() || !p.truque || p.pega) return false; const q = p.truque; p.truque = null; p.fr = 0; p.truques++;
      if (q === 'folego') p.L = Math.min(LMAX, p.L + 4.5); if (q === 'borrao') { o.avisoB = AVISO; o.borrao = BORRAO }
      if (q === 'casca') { /* cai onde sempre dá para reagir: longe dos outros obstáculos */ let x = xDe(o) + G.v * 1.9; const livre = x => !G.OB.some(b => Math.abs(b.x - x) < G.v * .62) && !G.trocas.some(b => Math.abs(b.x - x) < G.v * .5); let g = 0; while (!livre(x) && g++ < 60) x += .5; planta(x + 6); G.CASCA[o.s].push({ id: id++, x, alto: false, q: 'casca', w: .5, casca: true }) }
      emite('truque', { s, q }); return true;
    }
    function tropeca(p, o) { p.tombo = TOMBO; p.imune = IMUNE; p.desl = 0; p.tropecos++; if (!p.chao) p.vy = Math.min(p.vy, -4); emite('tropeca', { p, o }) }
    function anda(p, dt) {
      p.buf -= dt; p.bufD -= dt; p.imune -= dt; if (p.tombo > 0) p.tombo -= dt; if (p.avisoB > 0) p.avisoB -= dt; else if (p.borrao > 0) p.borrao -= dt;
      if (!p.chao) { p.vy -= 8 * ALTO / (PULO * PULO) * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; p.chao = true; emite('pouso', p); tenta(p) } } else if (p.buf > 0 || p.bufD > 0) tenta(p);
      if (p.desl > 0) { p.desl -= dt; p.max -= dt; if (p.desl <= 0 && p.segura && p.max > 0) p.desl = .02 }
      const lento = p.tombo > 0 ? .56 - .16 * cl(G.t / 40, 0, 1) : 1; p.L += (G.v * lento - (G.v - folga(G.t))) * dt; if (p.L > LMAX) p.L = LMAX;
      const x = xDe(p); p.x = x; for (const o of vizinhos(p)) {
        const d = o.x - x; if (d < -o.w - .12) { if (!o['f' + p.s]) { o['f' + p.s] = 1; if (!o['h' + p.s]) { p.limpos++; emite('limpo', { p, o }) } } continue } if (d > o.w + .12 || o['h' + p.s] || o['f' + p.s]) continue;
        const bate = o.alto ? !(p.desl > 0 && p.chao) : p.y < (o.casca ? .5 : 1.05) + (Math.abs(d) < .3 ? .15 : 0); if (bate) { o['h' + p.s] = 1; if (p.imune <= 0) tropeca(p, o) }
      }
      for (const f of G.FR) { if (f.q[p.s] || Math.abs(f.x - x) > .95) continue; const topo = p.y + (p.desl > 0 ? 1.7 : 3.4); if (f.y > p.y - .5 && f.y < topo + .2) { f.q[p.s] = 1; p.frascos++; if (!p.truque) { p.fr++; if (p.fr >= FRASCOS) { p.truque = TRUQUES[Math.floor(rt() * 3)]; emite('pronto', p) } } emite('frasco', { p, f }) } }
    }
    const vizinhos = p => { const L = G.OB.filter(o => o.x > p.x - 4 && o.x < p.x + 4), c = G.CASCA[p.s]; return c.length ? L.concat(c) : L };
    /* ---- a máquina: vê o que vem, às vezes erra; borrão atrapalha ---- */
    const M = { usa: 0, plano: new Map() };
    function pensa(dt) {
      const p = G.P[outro(eu)]; if (p.pega) return; const x = xDe(p); for (const o of G.OB.concat(G.CASCA[p.s])) {
        const d = o.x - x; if (d < 0 || d > 14 || o['h' + p.s]) continue; let e = M.plano.get(o); if (!e) { const erra = cl((.235 - hab * .215) * (.7 + G.t / 70) + (p.borrao > 0 && !p.avisoB && o.alto ? .14 : 0) + (o.casca ? .12 : 0), 0, .6), r = rb(); e = { falha: r < erra, j: rb() * .1 - .05, foi: false }; M.plano.set(o, e) }
        if (e.foi) continue; const at = d / G.v + (e.falha ? -.26 : 0); if (o.alto) { if (at < .16 + e.j * .5) { e.foi = true; desliza(p.s); M.solta = .1 } } else if (at < .3 + e.j) { e.foi = true; pula(p.s) }
      }
      if (M.solta > 0 && (M.solta -= dt) <= 0) p.segura = false; if (p.truque) { M.usa = M.usa || 1 + rb() * 3; M.usa -= dt; if (M.usa <= 0) { M.usa = 0; truque(p.s) } }
    }
    function passo(dt) {
      if (G.fim) return; if (G.fase === 'conta') { const a = Math.ceil(G.conta / 1000); G.conta -= dt * 1000; const b = Math.ceil(G.conta / 1000); if (a !== G.ult && a > 0) { G.ult = a; emite('conta', a) } if (G.conta <= 0) { G.fase = 'corre'; emite('vai') } else void b; planta(G.X + 60); return }
      if (!corre()) return; G.t += dt; G.v = vel(G.t); G.X += (G.v - folga(G.t)) * dt; planta(G.X + 70); if (robo) pensa(dt); anda(G.P.a, dt); anda(G.P.b, dt);
      const lim = G.X - 14; if (G.OB.length && G.OB[0].x < lim) { M.plano.delete(G.OB[0]); G.OB.shift() } while (G.FR.length && G.FR[0].x < lim) G.FR.shift(); for (const s of 'ab') while (G.CASCA[s].length && G.CASCA[s][0].x < lim) G.CASCA[s].shift();
      const { a, b } = G.P; if (a.L <= 0 || b.L <= 0) { const perde = a.L <= 0 && b.L <= 0 ? (Math.abs(a.L - b.L) < .02 ? null : a.L < b.L ? 'a' : 'b') : a.L <= 0 ? 'a' : 'b'; encerra(perde ? outro(perde) : null, 'tinta') }
    }
    function encerra(v, motivo) { if (G.fim) return; G.fase = 'fim'; G.fim = v || 'x'; G.motivo = motivo; if (motivo === 'tinta') { if (v) G.P[outro(v)].pega = true; else G.P.a.pega = G.P.b.pega = true } emite('fim', { vence: v, motivo }) }
    G.passo = passo; G.pula = pula; G.desliza = desliza; G.truqueDe = truque; G.pontos = pontos; G.encerra = encerra; G.xDe = xDe; G.eu = eu; return G;
  }
  raiz.fugaRegras = { jogo, vel, folga, LMAX, FRASCOS, MAX, PTS, LUGARES, CHAO, ALTOS, PULO, ALTO, TOMBO, BORRAO, AVISO, TROCA, CONTA };
})(typeof SIS !== 'undefined' ? SIS : globalThis);
