/* Bomba Quente: as regras, sem desenho nenhum. Números e física são os do jogo (components/devo/arcade/games/hot-bomb.tsx e
   lib/devo/arcade/rooms.ts). Valendo (`rede`), quem decide dono da bomba, explosão, rodada e placar é o servidor: `recebe` traz o que ele
   disse, o relógio é o dele e o oponente segue a posição que ele manda. No treino tudo é daqui.
   Diferenças pedidas pelo dono em 23/12: os controles invertem uma vez em TODA rodada, em hora sorteada, para os dois.
   "CHÃO INSTÁVEL!" volta ao sorteio (existia, mas nunca saía). */
(function (raiz) {
  const R = 9.5, PONTOS = 3, CONTA = 3200, BOOM = 2600, INVERTE = 4, MAX = 2500;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), outro = s => s === 'a' ? 'b' : 'a', norma = (x, y) => { const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y] };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  const pavio = (s, r) => Math.round((14 + rng(s + r * 131)() * 10) * 1000), primeiro = (s, r) => rng(s + r * 71)() < .5 ? 'a' : 'b';
  const EVENTOS = ['terremoto', 'bolas', 'turbo', 'fogos', 'instavel'], NOMES = { terremoto: 'TERREMOTO!', bolas: 'CHUVA DE BOLAS!', turbo: 'BARRAS TURBO!', inverte: 'CONTROLES INVERTIDOS!', fogos: 'FOGOS DE ARTIFÍCIO!', instavel: 'CHÃO INSTÁVEL!' };
  /* igual nos dois aparelhos: vem da semente da sala e da rodada */
  function agenda(seed, rodada) {
    const r = rng(seed + rodada * 977), inv = 4 + rng(seed + rodada * 577)() * 5, L = [{ t: inv, e: 'inverte', r }]; let t = 4 + r() * 2;
    while (t < 40) { const e = EVENTOS[Math.floor(r() * EVENTOS.length)]; if (Math.abs(t - inv) < 2.2) t = inv + 2.2; L.push({ t, e, r: rng(seed + rodada * 977 + Math.floor(t * 100)) }); t += 5 + r() * 3 }
    return L.sort((a, b) => a.t - b.t);
  }

  /* emite(nome, dados): quem desenha e quem toca som só escuta */
  function jogo({ semente = 1, eu = 'a', hab = .5, robo = true, rede = false, emite = () => { } }) {
    let t = 0, fase = 'conta', fim = null, inv = 0, invFim = 0, insFim = 0, turbo = 0, instavel = 0, cd = 0, conta = 0, ag = [], ia = 0, avisou = false, dirBase = 0, balanco = 0, confuso = 0; const tarde = [];
    const par = v => ({ a: v, b: v }), A = { rodada: 1, dono: primeiro(semente, 1), passe: CONTA, explode: 0, vit: par(0), sc: par(0), passes: par(0), clutch: par(0), boomEm: 0 };
    const P = [0, 1].map(i => ({ i, lado: i ? 'b' : 'a', x: i ? 4 : -4, z: 3, y: 0, vx: 0, vz: 0, kx: 0, kz: 0, jv: 0, quer: 0, voa: false, tombo: 0, face: i ? -1 : 1 })), EU = P[eu === 'a' ? 0 : 1], OP = P[eu === 'a' ? 1 : 0];
    const barras = [0, 1].map(i => ({ a: i * 1.5, w: i ? -1.2 : 1.5, len: R * .75 })), OB = [{ x: 0, z: 0, r: .8, h: 1, mola: false, pop: 0 }]; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .3; OB.push({ x: Math.cos(a) * 5.6, z: Math.sin(a) * 5.6, r: .7, h: .9, mola: true, pop: 0 }) }
    const turbos = [], bolas = [], net = { x: 0, z: 0, h: 0, vx: 0, vz: 0, ex: 0, ez: 0, t: 0, tem: false }, tl = [0, 0], tilt = { m: 0, x: 0, z: 0 }; A.explode = A.passe + pavio(semente, 1);

    function rodada() {
      ag = agenda(semente, A.rodada); ia = 0; inv = turbo = cd = conta = 0; instavel = 0; avisou = false; tarde.length = bolas.length = turbos.length = 0; net.tem = false; dirBase = rng(semente + A.rodada * 131)() * 6.28;
      for (const p of P) Object.assign(p, { ar: false, x: p.i ? 4 : -4, z: 3, y: 0, vx: 0, vz: 0, kx: 0, kz: 0, jv: 0, quer: 0, voa: false, tombo: 0, face: p.i ? -1 : 1 }); /* dono, 23/12: as barras só derrubam depois do VAI!; na contagem ficam paradas, longe dos dois */ barras[0].a = barras[0].a0 = .96; barras[1].a = barras[1].a0 = 2.18; fase = 'conta'; emite('rodada', { n: A.rodada });
    }
    const faz = {
      terremoto(r) { for (const p of P) { if (rede && p === OP) { r(); r(); continue } p.kx += (r() - .5) * 20; p.kz += (r() - .5) * 20 } },
      bolas(r) { for (let i = 0; i < 9; i++) tarde.push([t + i * 180, () => { const a = r() * 6.28, d = r() * R * .8; bolas.push({ x: Math.cos(a) * d, y: 14, z: Math.sin(a) * d, vx: -3 + r() * 6, vy: 0, vz: -3 + r() * 6, l: 11, g: r() * 6 }) }]) },
      turbo(r, passou = 0) { turbo = 5 - passou; turbos.push(idade() - passou) }, inverte(r, passou = 0) { inv = INVERTE - passou; invFim = idade() + inv; confuso = .5 + Math.random() * .5 }, instavel(r, passou = 0) { instavel = 3 - passou; insFim = idade() + instavel },
      fogos(r) { for (let i = 0; i < 5; i++) { const d = { x: -8 + r() * 16, y: 5 + r() * 4, z: -8 + r() * 12 }; tarde.push([t + i * 250, () => emite('fogo', d)]) } },
    };

    const idade = () => (t - A.passe) / 1000;
    /* quanto as barras já giraram: sai do relógio da rodada, para ficarem no mesmo lugar nos dois aparelhos */
    const giro = i => { if (i <= 0) return 0; let g = i < .6 ? i * i / 1.2 : i - .3; for (const s of turbos) g += 1.6 * cl(i - s, 0, 5); return g };
    /* o oponente de verdade: segue em frente na velocidade que vinha; quando chega notícia nova, a diferença some aos poucos, sem tranco */
    const preve = () => { const a = .4 * (1 - Math.exp(-cl((t - net.t) / 1000, 0, 2) / .4)); return [net.x + net.vx * a, net.z + net.vz * a] };
    function segue(dt) { if (OP.tombo > 0) OP.tombo -= dt; if (net.tem) { const [qx, qz] = preve(), k = Math.exp(-9 * dt), px = OP.x, pz = OP.z, py = OP.y; net.ex *= k; net.ez *= k; OP.x = qx + net.ex; OP.z = qz + net.ez; OP.y += (net.h - OP.y) * Math.min(1, dt * 18); const k2 = Math.min(1, dt * 8), d = Math.max(dt, .001); OP.vx += ((OP.x - px) / d - OP.vx) * k2; OP.vz += ((OP.z - pz) / d - OP.vz) * k2; { let ch = 0; for (const o of OB) if (Math.hypot(OP.x - o.x, OP.z - o.z) < o.r + .3 && OP.y >= o.h - .3) ch = Math.max(ch, o.h); OP.ar = OP.y > ch + .12 } OP.jv = OP.ar ? (OP.y - py) / d : 0; if (Math.abs(OP.vx) > .5) OP.face = Math.sign(OP.vx) } else OP.vx = OP.vz = 0 }
    /* a posição que o servidor guarda do oponente, com a hora em que chegou lá */
    function vive(l) { if (!l || typeof l.x !== 'number' || typeof l.y !== 'number' || fase === 'conta' && !(l.t >= A.passe - CONTA)) return; if (l.t === net.t && net.tem) return; const d = (l.t - net.t) / 1000; if (net.tem && d > .02 && d < .6) { const v = (a, b) => cl((a - b) / d, -9, 9); net.vx = net.vx * .15 + v(l.x, net.x) * .85; net.vz = net.vz * .15 + v(l.y, net.z) * .85 } else net.vx = net.vz = 0; net.x = l.x; net.z = l.y; net.h = l.h || 0; net.t = l.t; if (!net.tem) { net.tem = true; if (Math.hypot(OP.x - l.x, OP.z - l.y) > 5) { OP.x = l.x; OP.z = l.y } } { const q = preve(); net.ex = OP.x - q[0]; net.ez = OP.z - q[1] } }
    const estoura = quem => { const v = outro(quem); fase = 'boom'; inv = 0; const p = P[quem === 'a' ? 0 : 1]; p.voa = true; emite('boom', { p, vence: v }) };
    /* o que o servidor disse. `hora` é o relógio dele */
    function recebe(s, vivo, hora) {
      if (fim) return; const comeca = s.comeca || s.explodeAt - pavio(semente, s.round), nova = s.round !== A.rodada || !A.pego;
      if (nova) { t = hora; A.pego = true; A.rodada = s.round; A.dono = s.holder; A.passe = comeca; A.explode = s.explodeAt; A.vit = { ...s.wins }; rodada(); if (hora >= comeca) { fase = 'joga'; emite('vai', { ja: hora - comeca > 900 }) } }
      A.passe = comeca; A.explode = s.explodeAt; A.sc = { ...s.score }; A.passes = { ...s.passes }; const cl0 = A.clutch; A.clutch = { ...s.clutch };
      if (!nova && A.dono !== s.holder && fase !== 'boom') { const de = A.dono; A.dono = s.holder; trocou(de, s.clutch[de] > cl0[de]) }
      if (s.phase === 'boom' && fase !== 'boom') { A.dono = s.holder; A.boomEm = s.boomAt; A.vit = { ...s.wins }; estoura(s.holder) }
      vive(vivo);
    }

    function fisica(p, ix, iz, dt, anda) {
      let ch = 0; for (const o of OB) if (Math.hypot(p.x - o.x, p.z - o.z) < o.r + .15 && p.y >= o.h - .3) ch = Math.max(ch, o.h);
      if (p.quer > 0) p.quer -= dt; if (p.tombo > 0) p.tombo -= dt;
      if (anda && !p.voa && p.y <= ch + .02 && p.quer > 0) { p.jv = 11.5; p.quer = 0; emite('pulo', p) }
      if (!p.voa) { p.jv -= 32 * dt; p.y += p.jv * dt; if (p.y <= ch) { if (p.jv < -7) emite('pouso', p); p.y = ch; p.jv = 0 } p.ar = p.y > ch + .05 }
      const sobe = Math.max(0, -(ix * tilt.x + iz * tilt.z)), sp = (A.dono === p.lado ? 5.9 : 5.2) * (1 - sobe * tilt.m * 1.2), k = 1 - Math.exp(-(p === EU ? 16 : 10) * dt);   /* o jogador responde ao dedo quase na hora */
      p.vx += (ix * sp - p.vx) * k; p.vz += (iz * sp - p.vz) * k; if (!p.voa && p.y <= ch + .05) { p.kx += tl[0] * 42 * dt; p.kz += tl[1] * 42 * dt }
      const q = Math.exp(-4.5 * dt); p.kx *= q; p.kz *= q; p.x += (p.vx + p.kx) * dt; p.z += (p.vz + p.kz) * dt; if (Math.abs(p.vx) > .5) p.face = Math.sign(p.vx);
      const r = Math.hypot(p.x, p.z), L = R - .55; if (r > L) { const nx = p.x / r, nz = p.z / r, d = p.kx * nx + p.kz * nz; p.x = nx * L; p.z = nz * L; if (d > 0) { p.kx -= 1.8 * d * nx; p.kz -= 1.8 * d * nz } }
      for (const o of OB) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = o.r + .5; if (d < m && d > 0 && p.y < o.h - .3) { const nx = dx / d, nz = dz / d; p.x = o.x + nx * m; p.z = o.z + nz * m; if (o.mola) { p.kx = nx * 13; p.kz = nz * 13; o.pop = 1; p.tombo = .3; emite('mola', p) } } }
      for (const s of barras) { const dx = Math.cos(s.a), dz = -Math.sin(s.a), u = cl(p.x * dx + p.z * dz, -s.len, s.len), ex = p.x - dx * u, ez = p.z - dz * u, d = Math.hypot(ex, ez); if (d < .78 && d > 0 && p.y < .75) { p.x = dx * u + ex / d * .78; p.z = dz * u + ez / d * .78; p.kx = ex / d * 11; p.kz = ez / d * 11; if (p.tombo < .2) emite('barra', p); p.tombo = .35 } }
    }
    function pensa(dt) {
      balanco += dt; const dx = EU.x - OP.x, dz = EU.z - OP.z, d = Math.hypot(dx, dz) || .01; let x, z;
      if (A.dono === OP.lado) { x = dx / d; z = dz / d } else { const ax = -dx / d, az = -dz / d, w = Math.sin(balanco * 1.7) * .8, r = Math.hypot(OP.x, OP.z) / R; x = ax - az * w - OP.x * .12 * r; z = az + ax * w - OP.z * .12 * r }
      const v = norma(x, z), k = .72 + hab * .28; if (OP.y <= .02 && Math.random() < dt * (.4 + hab)) for (const s of barras) { const u = cl(OP.x * Math.cos(s.a) - OP.z * Math.sin(s.a), -s.len, s.len); if (Math.hypot(OP.x - Math.cos(s.a) * u, OP.z + Math.sin(s.a) * u) < 1.6) OP.quer = .15 }
      /* os controles invertidos valem para os dois: a máquina também se atrapalha por um instante */
      if (confuso > 0) { confuso -= dt; return [-v[0] * k, -v[1] * k] } return [v[0] * k, v[1] * k];
    }
    function passou() {
      const de = A.dono, clutch = A.explode - t < 2000; A.passes[de]++; A.sc[de] += 20; if (clutch) { A.clutch[de]++; A.sc[de] += 100 } A.dono = outro(de); trocou(de, clutch);
    }
    function trocou(de, clutch) {
      cd = .9; const [a, b] = P, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01; if (!rede || a === EU) { a.kx = -dx / d * 9; a.kz = -dz / d * 9 } if (!rede || b === EU) { b.kx = dx / d * 9; b.kz = dz / d * 9 } emite('passe', { de, para: A.dono, clutch, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
    }

    /* um passo fixo de 1/60 s; ent = [x, z] do jogador, já sem inversão */
    function passo(dt, ent, solto = true, hora = 0) {
      if (fim) return; t = rede ? Math.max(t, hora) : t + dt * 1000;
      if (rede) { /* explosão e rodada nova vêm em `recebe` */ }
      else if (fase === 'joga' && t >= A.explode) { const v = outro(A.dono); A.boomEm = t; A.vit[v]++; A.sc[v] += 300; estoura(A.dono) }
      else if (fase === 'boom' && t >= A.boomEm + BOOM) { if (A.vit.a >= PONTOS || A.vit.b >= PONTOS) { fim = A.vit.a > A.vit.b ? 'a' : 'b'; emite('fim', { vence: fim, motivo: 'rodadas' }); return } A.rodada++; A.dono = primeiro(semente, A.rodada); A.passe = t + CONTA; A.explode = A.passe + pavio(semente, A.rodada); rodada() }
      if (fase === 'conta') { const n = Math.min(3, Math.ceil((A.passe - t) / 1000)); if (n !== conta && n > 0) { conta = n; emite('conta', n) } if (t >= A.passe) { fase = 'joga'; emite('vai', {}) } }
      turbo = Math.max(0, turbo - dt); /* valendo, os dois contam pelo relógio da rodada: quem saiu do jogo no meio não volta com tempo sobrando */ instavel = Math.max(0, instavel && rede ? insFim - idade() : instavel - dt); if (inv > 0 && (inv = rede ? invFim - idade() : inv - dt) <= 0) { inv = 0; emite('normal') } cd -= dt;
      for (let i = tarde.length; i--;) if (t >= tarde[i][0]) tarde.splice(i, 1)[0][1]();
      const gr = giro(idade()); for (const s of barras) s.a = s.a0 + s.w * gr; for (const o of OB) o.pop = Math.max(0, o.pop - dt * 4);
      const id = idade(); /* quem ficou fora não vê a fila de eventos perdidos: só o que ainda vale */
      if (fase === 'joga') while (ag[ia] && id >= ag[ia].t) { const e = ag[ia++], at = id - e.t; if (at < 1) { faz[e.e](e.r, at); emite('evento', { id: e.e, nome: NOMES[e.e] }) } else if (e.e === 'turbo') { turbos.push(e.t); turbo = Math.max(0, 5 - at) } else if (e.e === 'inverte' && at < INVERTE - .5) { faz.inverte(e.r, at); emite('evento', { id: e.e, nome: NOMES[e.e] }) } }
      /* o chão cede com o tempo da rodada e com o placar */
      let ta = 0, dir = 0; if (fase === 'joga') { ta = cl((id - 3.5) / 9, 0, 1) * Math.min(.2 + .035 * (A.vit.a + A.vit.b), .34) + (instavel > 0 ? .12 * Math.min(1, instavel) : 0); dir = dirBase + id * .5 + Math.sin(id * .8) * 1.3 }
      const k = Math.min(1, 2.5 * dt); tl[0] += (Math.cos(dir) * ta - tl[0]) * k; tl[1] += (Math.sin(dir) * ta - tl[1]) * k; tilt.m = Math.hypot(...tl); tilt.x = tilt.m > .001 ? tl[0] / tilt.m : 0; tilt.z = tilt.m > .001 ? tl[1] / tilt.m : 0; if (fase === 'joga' && tilt.m > .07 && !avisou) { avisou = true; emite('cedendo') }
      const joga = fase === 'joga', v = joga && solto ? norma(...ent) : [0, 0], o = joga && robo ? pensa(dt) : [0, 0], s = inv > 0 ? -1 : 1; fisica(EU, v[0] * s, v[1] * s, dt, joga); if (!rede) fisica(OP, o[0], o[1], dt, joga); else if (!OP.voa) segue(dt);
      const [a, b] = P, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01;
      if (joga && d < 1.1 && Math.abs(a.y - b.y) < .9) { if (rede) { /* quem está com a bomba avisa o servidor; ele decide */ if (A.dono === EU.lado && cd <= 0 && t < A.explode) emite('encosta'); if (d < 1) { const o = (1 - d) * (EU === a ? -1 : 1); EU.x += dx / d * o; EU.z += dz / d * o } } else if (cd <= 0) passou(); else if (d < 1) { const m = (1 - d) / 2; a.x -= dx / d * m; a.z -= dz / d * m; b.x += dx / d * m; b.z += dz / d * m } }
      for (const p of P) { const r = Math.hypot(p.x, p.z), L = R - .55; if (r > L) { p.x *= L / r; p.z *= L / r } }
      for (let i = bolas.length; i--;) {
        const c = bolas[i]; c.l -= dt; c.vy -= 22 * dt; if (c.y < .6) { c.vx += tl[0] * 34 * dt; c.vz += tl[1] * 34 * dt } c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.g += c.vx * dt * 2; if (c.y < .35) { c.y = .35; c.vy = Math.abs(c.vy) * .85 }
        const r = Math.hypot(c.x, c.z); if (r > R - .4) { const nx = c.x / r, nz = c.z / r, w = c.vx * nx + c.vz * nz; if (w > 0) { c.vx -= 2 * w * nx; c.vz -= 2 * w * nz } }
        for (const o of OB) { const ex = c.x - o.x, ez = c.z - o.z, e = Math.hypot(ex, ez); if (e < o.r + .35 && e > 0) { const nx = ex / e, nz = ez / e, w = c.vx * nx + c.vz * nz; if (w < 0) { c.vx -= 2 * w * nx; c.vz -= 2 * w * nz } } }
        if (fase !== 'conta') for (const p of P) { if (rede && p === OP) continue; const ex = p.x - c.x, ez = p.z - c.z, e = Math.hypot(ex, ez); if (e < .85 && c.y < 1.3 && e > 0 && !p.voa && p.y < .9) { p.kx += ex / e * 8; p.kz += ez / e * 8; p.tombo = .3; c.vx = -ex / e * 7; c.vz = -ez / e * 7; c.vy = 5; emite('bolada', p) } }
        if (c.l <= 0) bolas.splice(i, 1);
      }
    }
    rodada();
    return { A, P, EU, OP, OB, barras, bolas, tl, tilt, passo, recebe, pula() { EU.quer = .15 }, encerra(v, motivo) { if (!fim) { fim = v || 'x'; emite('fim', { vence: v, motivo }) } }, placar: s => Math.min(MAX, A.sc[s]), get t() { return t }, get fase() { return fase }, get fim() { return fim }, get inv() { return inv }, get turbo() { return turbo }, get resta() { return fase === 'joga' ? cl((A.explode - t) / (A.explode - A.passe), 0, 1) : fase === 'conta' ? 1 : 0 }, get idade() { return idade() }, agenda: () => ag, forca: (e, s = 7) => { faz[e](rng(s)); emite('evento', { id: e, nome: NOMES[e] }) } };
  }
  const X = { jogo, agenda, rng, pavio, primeiro, R, PONTOS, CONTA, BOOM, INVERTE, MAX, NOMES }; if (typeof module !== 'undefined') module.exports = X; else raiz.SIS.bombaRegras = X;
})(typeof window !== 'undefined' ? window : globalThis);
