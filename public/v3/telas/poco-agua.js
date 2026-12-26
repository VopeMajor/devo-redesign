/* DEVO v3 · a água do Poço: anéis quebrados como traço de buril, respingo com peso, e fios de luz que se enrolam para fora da
   boca quando o balde traz alguma coisa. A luz é da cor da casa (champanhe); a raridade só tinge a ponta dos fios.
   Segue as classes do #abismo (desce, toca, cheio, subindo, lixo) e data-nivel (0 comum … 5 arcano). Medidas na unidade da
   gravura (2048 × 1536), as mesmas de poco.css. */
window.POCO_AGUA = function (abismo) {
  const arte = abismo.querySelector('.poco-arte'), corda = arte.querySelector('.corda'), calmo = matchMedia('(prefers-reduced-motion:reduce)');
  const X0 = 500, Y0 = 130, LG = 1080, AL = 930, CX = 1040 - X0, AG = 1012 - Y0;   // a janela do desenho e o centro da água
  const tela = antes => { const c = document.createElement('canvas'); c.className = 'agua'; arte.insertBefore(c, antes); return c };
  const F = tela(corda), B = tela(corda), T = tela(null), G = tela(null), TELAS = [F, B, T, G], [f, b0, t, g0] = TELAS.map(c => c.getContext('2d'));   // atrás do balde: água (F) e rastro (B) · na frente: rastro (T) e gotas (G)
  let U = 0, k = 1, vivo = true, raf = 0, antes = 0, fraca = 0, claro = false, rc = [255, 226, 166];
  const aneis = [], coroas = [], pingos = [], fios = [], fitas = [], folhas = [], R = Math.random, tau = Math.PI * 2;
  let forca = 0, alvo = 0, sujo = 0, prox = 0, proxGota = 0, proxFita = 0, conta = 0, tempo = 0, ultimaCls = '', subiuEm = 0;

  function mede() {
    const w = arte.clientWidth; if (!w) return; U = w / 2048; const d = Math.min(devicePixelRatio || 1, innerWidth < 761 ? 1.5 : 2); k = U * d;
    for (const c of TELAS) { const a = Math.round(LG * k), b = Math.round(AL * k); if (c.width !== a || c.height !== b) { c.width = a; c.height = b } }
  }
  const cor = (r, g, b, a) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  const luz = a => claro ? cor(150, 112, 48, a) : cor(255, 238, 204, a);
  function corRara() {   // --rc pode vir como var(): o navegador resolve
    const s = document.createElement('i'); s.style.cssText = 'position:absolute;color:var(--rc)'; abismo.append(s); const m = getComputedStyle(s).color.match(/[\d.]+/g); s.remove(); if (m) rc = m.slice(0, 3).map(Number);
  }
  // um campo de correntes suave: soma de ondas, sem direção óbvia
  const ang = (x, y, z) => Math.sin(x * .0062 + z) * 1.5 + Math.cos(y * .0074 - z * 1.3) * 1.3 + Math.sin((x + y) * .0041 + z * .7);

  /* ---------- anéis: a elipse inclinada, tremida e interrompida ---------- */
  const anel = (r, v, a, g, dx = 0) => { const fase = R() * tau, cortes = []; let q = R() * .5; while (q < tau) { const l = .25 + R() * 1.1; cortes.push([q, Math.min(tau, q + l)]); q += l + .08 + R() * .34 } aneis.push({ r, v, a, g, dx, fase, cortes, vida: 1 }) };
  function pintaAneis(c, dt) {
    for (let i = aneis.length - 1; i >= 0; i--) {
      const n = aneis[i]; n.r += n.v * dt; n.v *= 1 - .55 * dt; n.vida -= dt * n.v / 300 + dt * .16; if (n.vida <= 0 || n.r > 330) { aneis.splice(i, 1); continue }
      const a = n.a * Math.min(1, n.vida * 1.6) * (1 - n.r / 345); c.strokeStyle = sujo > .4 ? (claro ? cor(70, 62, 50, a) : cor(150, 140, 122, a)) : claro ? cor(96, 104, 114, a) : luz(a);
      for (const [p, q] of n.cortes) {
        const m = (p + q) / 2; c.lineWidth = Math.max(1 / U, n.g * (.45 + .9 * Math.abs(Math.sin(m))) * (.6 + .4 * Math.sin(m * 3 + n.fase))); c.beginPath();
        for (let j = 0, N = Math.max(4, (q - p) * 9 | 0); j <= N; j++) { const s = p + (q - p) * j / N, o = n.r * (1 + .028 * Math.sin(s * 5 + n.fase + tempo) + .018 * Math.sin(s * 11 - tempo * 1.4)), x = CX + n.dx + Math.cos(s) * o, y = AG + Math.sin(s) * o * .127; j ? c.lineTo(x, y) : c.moveTo(x, y) }
        c.stroke();
      }
    }
  }
  /* reflexos: lentes finas de luz que escorregam na água */
  const reflexos = Array.from({ length: 16 }, () => ({ a: R() * tau, r: 40 + R() * 250, l: 18 + R() * 60, f: R() * tau, v: .25 + R() * .5 }));
  function pintaReflexos(c) {
    for (const s of reflexos) { const b = Math.max(0, Math.sin(tempo * s.v + s.f)), x = CX + Math.cos(s.a) * s.r + Math.sin(tempo * .3 + s.f) * 12, y = AG + Math.sin(s.a) * s.r * .115, l = s.l * (.6 + b * .6) * (1 + forca * .5); c.fillStyle = claro ? cor(112, 124, 138, b * (.2 + forca * .2)) : luz(b * (.2 + forca * .5)); c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 1.9 - forca, x + l, y); c.quadraticCurveTo(x, y + 1.9 + forca, x - l, y); c.fill() }
  }

  /* ---------- respingo: gotas com peso, esticadas pela velocidade, que abrem um anel ao cair ---------- */
  function respinga(n, m, x = 0) {
    for (let i = 0; i < n; i++) { const a = R() * tau, v = (90 + R() * 210) * m, s = 60 + R() * 80 * m; pingos.push({ x: CX + x + Math.cos(a) * 46 * m, y: AG + Math.sin(a) * 6, vx: Math.cos(a) * v * .72, vy: -(170 + R() * 390) * m, chao: AG + Math.sin(a) * s * .13 + R() * 6, g: .9 + R() * 2.6 * m }) }
    if (n > 30) coroas.push({ t: 0, m, d: Array.from({ length: 9 }, () => .5 + R() * .6) });
    for (let i = 0; i < 4; i++) anel(16 + i * 20, 250 - i * 38, .95 - i * .14, 4.6 - i * .7, x);
  }
  /* a coroa: a água se levanta em pontas em volta do balde e desaba, em um terço de segundo */
  function pintaCoroas(c, dt) {
    for (let i = coroas.length - 1; i >= 0; i--) {
      const s = coroas[i]; s.t += dt / .36; if (s.t >= 1) { coroas.splice(i, 1); continue }
      const h = Math.sin(Math.PI * Math.pow(s.t, .62)) * 82 * s.m, r = 74 + s.t * 78, N = s.d.length, a = Math.min(1, (1 - s.t) * 2.2);
      c.fillStyle = sujo > .4 ? cor(134, 124, 106, a * .5) : claro ? cor(104, 112, 122, a * .42) : cor(236, 226, 206, a * .5); c.strokeStyle = sujo > .4 ? cor(120, 108, 90, a) : claro ? cor(84, 88, 94, a * .62) : cor(255, 244, 220, a * .85); c.lineWidth = Math.max(1 / U, 1.7);
      if (claro && sujo <= .4) {   // no papel claro: línguas de água redondas, abertas para fora, e gotas soltas por cima
        const al = Math.sin(Math.PI * Math.pow(s.t, .62)) * 62 * s.m; c.fillStyle = cor(238, 235, 228, a * .85); c.strokeStyle = cor(58, 54, 48, a * .72); c.lineWidth = Math.max(.9 / U, 1.6);
        for (const lado of [-1, 1]) {
          // uma lâmina só, contínua: sobe em pontas arredondadas e desce em vales, com a barra apoiada na água
          const n = 8, em = (q, h) => { const co = Math.cos(q); return [CX + co * (r + h * .5), AG + lado * Math.sin(q) * r * .127 - h] }, k2 = al * (lado < 0 ? .85 : .7);
          c.beginPath(); c.moveTo(...em(0, 0)); let [ux, uy] = em(0, 0);
          for (let j = 0; j < n; j++) { const q = Math.PI * (j + .5) / n, [tx, ty] = em(q, k2 * s.d[(j + (lado > 0 ? 4 : 0)) % 9]), [vx, vy] = em(Math.PI * (j + 1) / n, j < n - 1 ? k2 * .2 : 0), w = 3.4; c.bezierCurveTo(ux + (tx - ux) * .55, uy, tx + w, ty + (uy - ty) * .5, tx + w, ty); c.bezierCurveTo(tx + w, ty - w * 1.6, tx - w, ty - w * 1.6, tx - w, ty); c.bezierCurveTo(tx - w, ty + (vy - ty) * .5, vx + (tx - vx) * .55, vy, vx, vy); ux = vx; uy = vy }
          for (let q = Math.PI; q >= 0; q -= .2) c.lineTo(CX + Math.cos(q) * r, AG + lado * Math.sin(q) * r * .127 + 2); c.fill(); c.stroke();
        }
        for (let j = 0; j < 7; j++) { const q = Math.PI * (j + .6) / 7.2, co = Math.cos(q), g = 2.6 + s.d[j] * 3.2; c.beginPath(); c.ellipse(CX + co * (r + 26 + s.t * 40), AG - al * (1.15 + s.d[8 - j] * .7), g * .85, g * 1.2, co * .5, 0, tau); c.fill(); c.stroke() }
        continue;
      }
      for (const lado of [-1, 1]) {
        const tips = []; let ax = 0, ay = 0; c.beginPath(); for (let j = 0; j <= N; j++) { const q = Math.PI * j / N, x = CX + Math.cos(q) * r, y = AG + lado * Math.sin(q) * r * .127, m = Math.PI * (j - .5) / N, k2 = 1.12; if (!j) { c.moveTo(ax = x, ay = y); continue } const px = CX + Math.cos(m) * r * k2, py = AG + lado * Math.sin(m) * r * .127 - h * s.d[(j + (lado > 0 ? 4 : 0)) % N]; c.quadraticCurveTo(ax + (px - ax) * .72, ay + (py - ay) * .3, px, py); c.quadraticCurveTo(x + (px - x) * .72, y + (py - y) * .3, x, y); ax = x; ay = y; tips.push([px, py - 3 - s.t * 16, 1.8 + s.d[j % N] * 2.4]) } c.fill(); c.stroke();
        const cheio = c.fillStyle; c.fillStyle = c.strokeStyle; for (const [x, y, g] of tips) { c.beginPath(); c.ellipse(x, y, g * .8, g * 1.25, 0, 0, tau); c.fill() } c.fillStyle = cheio;
      }
    }
  }
  function pintaPingos(c, dt) {
    c.lineCap = 'round';
    for (let i = pingos.length - 1; i >= 0; i--) {
      const g = pingos[i]; g.vy += 1250 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
      if (g.vy > 0 && g.y > g.chao) { if (R() < .3) anel(3, 46, .5, 1.5, g.x - CX); pingos.splice(i, 1); continue }
      const lx = g.vx * .022, ly = g.vy * .022; c.strokeStyle = sujo > .4 ? (claro ? cor(84, 74, 58, .85) : cor(134, 124, 106, .9)) : claro ? cor(70, 66, 58, .85) : luz(.85); c.lineWidth = Math.max(1.3 / U, g.g); c.beginPath(); c.moveTo(g.x - lx, g.y - ly); c.lineTo(g.x, g.y); c.stroke();
    }
  }

  /* ---------- fios de luz: cada um segue a corrente e deixa rastro (a tela é apagada aos poucos) ---------- */
  function fio(nivel) {
    const a = R() * tau, r = Math.sqrt(R()) * 205; fios.push({ x: CX + Math.cos(a) * r, y: AG + Math.sin(a) * r * .11, z: R() * 5, v: 190 + R() * 260 + nivel * 26, vida: 1, dura: .8 + R() * .9 + nivel * .09, g: .4 + R() * R() * 1.7, tinge: R() < .3 + nivel * .05 });
  }
  function pintaFios(c, dt) {
    for (let i = fios.length - 1; i >= 0; i--) {
      const s = fios[i]; s.vida -= dt / s.dura; if (s.vida <= 0 || s.y < 6) { fios.splice(i, 1); continue }
      const alto = 1 - s.y / AG, w = ang(s.x, s.y, s.z + tempo * .8), vx = Math.sin(w) * s.v * (.28 + alto * .75) - (s.x - CX) * (alto < .32 ? 1.05 : .1), vy = -s.v * (.72 + .28 * Math.cos(w)), ox = s.x, oy = s.y;
      s.x += vx * dt; s.y += vy * dt; const b = Math.min(1, (1 - s.vida) * 7) * Math.min(1, s.vida * 2.2), p = s.tinge ? Math.min(1, alto * 1.7) : alto * .3, base = claro ? [186, 142, 62] : [255, 234, 196], q = base.map((v, j) => v + ((claro ? rc[j] * .62 : rc[j]) - v) * p);
      c.strokeStyle = cor(q[0], q[1], q[2], b * (claro ? .2 : .72)); c.lineWidth = s.g * (1 + alto * .6); c.beginPath(); c.moveTo(ox, oy); c.lineTo(s.x, s.y); c.stroke();
    }
  }
  /* fitas: sobem em volta do balde, por trás e pela frente, e a largura muda como pena de caligrafia */
  const fita = (nivel, i = 0) => fitas.push({ a: R() * tau, w: (3.1 + R() * 1.9) * (i % 4 === 3 ? -1 : 1), y: AG - 4 - R() * 10, v: 330 + R() * 190, r: 235 + R() * 80, vida: 1, dura: 1.35 + R() * .75 + nivel * .06, g: 1.6 + R() * R() * 4.4 + nivel * .2, tinge: R() < .22 + nivel * .05, f: R() * tau, ox: null });
  function pintaFitas(dt) {
    for (let i = fitas.length - 1; i >= 0; i--) {
      const s = fitas[i]; s.vida -= dt / s.dura; if (s.vida <= 0) { fitas.splice(i, 1); continue }
      const N = 6, d = dt / N, nasce = Math.min(1, (1 - s.vida) * s.dura / .7), abre = nasce * nasce * (3 - 2 * nasce); for (let j = 0; j < N; j++) {
        const alto = Math.max(0, 1 - s.y / AG); s.a += s.w * d * (1 + alto * .5); s.y -= s.v * d * (.55 + s.vida * .6);
        const raio = (150 + (s.r - 150) * abre) * (1 - .52 * Math.sin(Math.min(1, alto * 1.9) * Math.PI / 2) + Math.max(0, alto - .5) * 1.1) + Math.sin(tempo * 2 + s.f) * 10, x = CX + Math.cos(s.a) * raio, y = s.y + Math.sin(s.a) * raio * .2, frente = Math.sin(s.a) > 0;
        if (s.ox !== null) {
          const c = frente ? t : b0, b = Math.min(1, (1 - s.vida) * 2.5) * Math.min(1, s.vida * 1.9), p = s.tinge ? .12 + alto * .7 : alto * .16, base = claro ? [190, 142, 52] : [255, 232, 190], q = base.map((v, n) => v + ((claro ? rc[n] * .7 : rc[n]) - v) * Math.min(1, p));
          if (claro) {   // no papel claro a fita é gravura: contorno fino de tinta e miolo champanhe
            const g = Math.min(9, s.g * 1.5) * (.2 + .8 * Math.abs(Math.sin(s.a + .5))) * (.45 + s.vida * .7); c.strokeStyle = cor(74, 60, 38, b * (frente ? .4 : .22)); c.lineWidth = Math.max(1 / U, g + .8 / U); c.beginPath(); c.moveTo(s.ox, s.oy); c.lineTo(x, y); c.stroke();
            if (g > 1.2) { const m = [222, 192, 126].map((v, n) => v + (rc[n] - v) * Math.min(.75, p)); c.strokeStyle = cor(m[0], m[1], m[2], b * (frente ? .75 : .55)); c.lineWidth = g; c.beginPath(); c.moveTo(s.ox, s.oy); c.lineTo(x, y); c.stroke() } s.ox = x; s.oy = y; continue;
          }
          c.strokeStyle = cor(q[0], q[1], q[2], b * (frente ? .9 : .5)); c.lineWidth = Math.max(.5, s.g * (.18 + .82 * Math.abs(Math.sin(s.a + .5))) * (.45 + s.vida * .7)); c.beginPath(); c.moveTo(s.ox, s.oy); c.lineTo(x, y); c.stroke();
          if (s.g > 4.5) { c.strokeStyle = cor(q[0], q[1], q[2], b * .035); c.lineWidth = s.g * 2.6; c.beginPath(); c.moveTo(s.ox, s.oy); c.lineTo(x, y); c.stroke() }
        }
        s.ox = x; s.oy = y;
      }
    }
  }
  /* folhas de ouro: só do raro para cima; giram ao subir e pegam a luz de lado */
  function pintaFolhas(c, dt) {
    for (let i = folhas.length - 1; i >= 0; i--) {
      const s = folhas[i]; s.vida -= dt / s.dura; if (s.vida <= 0) { folhas.splice(i, 1); continue }
      s.vy += 150 * dt; s.vx += Math.sin(tempo * 3 + s.f) * 60 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.f += s.r * dt; const cs = Math.cos(s.f), b = Math.min(1, s.vida * 2.5), v = .45 + .55 * Math.abs(cs);
      const q = s.rara ? rc : claro ? [176, 128, 46] : [244, 214, 150]; c.save(); c.translate(s.x, s.y); c.rotate(s.f * .4); c.scale(1, Math.max(.12, Math.abs(cs))); c.fillStyle = cor(q[0] * v + (claro ? 0 : 40), q[1] * v + (claro ? 0 : 30), q[2] * v, b); c.beginPath(); c.moveTo(-s.t, 0); c.quadraticCurveTo(-s.t * .3, -s.t * .7, s.t, -s.t * .16); c.quadraticCurveTo(s.t * .35, s.t * .55, -s.t, 0); c.fill(); c.restore();
    }
  }
  /* a claridade da boca: a coluna morna atrás do balde, feita de véus que respiram, sem borda */
  function pintaClarao(c) {
    if (forca < .02) return; const q = claro ? [214, 176, 104] : [255, 226, 176];
    for (let i = 0; i < 5; i++) { const s = Math.sin(tempo * (1.1 + i * .23) + i * 2), x = CX + s * 60 + (i - 2) * 44, h = 330 + 130 * Math.sin(tempo * .9 + i), w = 120 + 26 * s, g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, cor(...q, (claro ? .1 : .26) * forca)); g.addColorStop(.5, cor(...q, (claro ? .05 : .09) * forca)); g.addColorStop(1, cor(...q, 0)); c.save(); c.translate(x, AG - 70); c.scale(w * 1.5, h); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, tau); c.fill(); c.restore() }
  }
  // o que nasce da água não passa na frente da borda de pedra
  function boca(c) { c.beginPath(); c.moveTo(0, 0); c.lineTo(LG, 0); c.lineTo(LG, AG - 150); c.lineTo(CX + 328, AG - 60); c.ellipse(CX, AG - 9, 326, 45, 0, 0, Math.PI); c.lineTo(CX - 328, AG - 60); c.lineTo(0, AG - 150); c.closePath(); c.clip() }

  function muda() {
    const L = abismo.classList, cls = ['desce', 'toca', 'cheio', 'subindo', 'lixo'].filter(x => L.contains(x)).join(' '); if (cls === ultimaCls) return;
    const era = ultimaCls.split(' '), tem = x => L.contains(x) && !era.includes(x); ultimaCls = cls; claro = document.documentElement.dataset.tema === 'claro'; sujo = L.contains('lixo') ? 1 : 0;
    if (calmo.matches) return quieto();
    if (tem('toca')) respinga(L.contains('desce') || L.contains('subindo') ? 46 : 16, L.contains('desce') || L.contains('subindo') ? 1 : .55);
    if (tem('subindo')) { corRara(); subiuEm = tempo; respinga(sujo ? 22 : 34, .8); const n = +abismo.dataset.nivel || 0; if (!sujo && n >= 2) setTimeout(() => { for (let i = 0; i < 16 + n * 11; i++) { const a = -Math.PI / 2 + (R() - .5) * 1.5, v = 260 + R() * 330; folhas.push({ x: CX + (R() - .5) * 180, y: AG - 60, vx: Math.cos(a) * v * .7, vy: Math.sin(a) * v * 1.25, t: 4 + R() * 8, f: R() * tau, r: 3 + R() * 7, vida: 1, dura: 1.3 + R() * 1.1, rara: R() < .3 }) } }, 520) }
    alvo = L.contains('subindo') && !sujo ? 1 : L.contains('desce') ? .34 : L.contains('cheio') ? .28 : 0; acorda();
  }
  /* reduzir movimento: a água parada, com dois anéis e, se há prêmio, a boca clara */
  function quieto() { mede(); if (!U) return; const L = abismo.classList; forca = L.contains('subindo') && !L.contains('lixo') ? .8 : L.contains('cheio') ? .3 : 0; for (const c of [f, b0, t, g0]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, F.width, F.height) } f.setTransform(k, 0, 0, k, 0, 0); pintaClarao(f); aneis.length = 0; anel(120, 0, .5, 2); anel(215, 0, .32, 2); pintaAneis(f, 0); aneis.length = 0; pintaReflexos(f) }

  const parada = () => !document.hidden && !document.documentElement.classList.contains('coberto') && arte.offsetWidth && !abismo.closest('[inert]');
  function quadro(agora) {
    raf = 0; if (!vivo) return; if (!parada()) { fraca = setTimeout(acorda, 500); return }
    const cheia = forca > .03 || alvo || pingos.length || coroas.length || folhas.length || fios.length || fitas.length, dt = Math.min(.05, (agora - antes) / 1000 || .016); antes = agora; tempo += dt; mede();
    forca += (alvo - forca) * Math.min(1, dt * (alvo > forca ? 3.4 : 1.9)); const n = +abismo.dataset.nivel || 0, sobe = alvo === 1;
    if (tempo > prox) { anel(18 + R() * 20, 62 + forca * 90, .5 + forca * .3, 1.7 + forca, (R() - .5) * 40); prox = tempo + (forca > .2 ? .42 : 1.7 + R()) }
    if (sobe && fitas.length < 9 + n * 2 && tempo > proxFita) { fita(n, conta++); proxFita = tempo + .065 }
    if (sobe) { for (let i = 0, N = Math.min(9, (44 + n * 20) * dt + R()); i < N; i++) if (fios.length < 170 + n * 24) fio(n); if (tempo > proxGota && tempo - subiuEm < 1.8) { pingos.push({ x: CX + (R() - .5) * 150, y: AG - 230 * Math.min(1, tempo - subiuEm), vx: 0, vy: 20, chao: AG + (R() - .5) * 26, g: 1.2 + R() * 1.8 }); proxGota = tempo + .05 } }
    else if (sujo && tempo > proxGota && tempo - subiuEm < 2) { pingos.push({ x: CX + (R() - .5) * 120, y: AG - 200 * Math.min(1, tempo - subiuEm), vx: 0, vy: 10, chao: AG + (R() - .5) * 26, g: 2 + R() * 3 }); proxGota = tempo + .08 }
    else if (alvo > .3 && fios.length < 26 && R() < dt * 26) fio(0);
    else if (!cheia && fios.length < 3 && R() < dt * .7) fio(0);   // de vez em quando, um fio sozinho sobe da água
    f.setTransform(k, 0, 0, k, 0, 0); f.clearRect(0, 0, LG, AL); f.save(); boca(f); pintaClarao(f); pintaReflexos(f); f.lineCap = 'round'; pintaAneis(f, dt); f.restore();
    const some = `rgba(0,0,0,${(1 - Math.pow(.13, dt)).toFixed(3)})`;
    for (const c of [t, b0]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.fillStyle = some; c.fillRect(0, 0, T.width, T.height); c.setTransform(k, 0, 0, k, 0, 0); c.save(); boca(c); c.lineCap = 'round'; c.globalCompositeOperation = claro ? 'source-over' : 'lighter' }
    pintaFios(t, dt); pintaFitas(dt); t.restore(); b0.restore();
    g0.setTransform(k, 0, 0, k, 0, 0); g0.clearRect(0, 0, LG, AL); if (folhas.length || pingos.length || coroas.length) { g0.save(); boca(g0); pintaCoroas(g0, dt); pintaFolhas(g0, dt); pintaPingos(g0, dt); g0.restore() }
    if (cheia) raf = requestAnimationFrame(quadro); else fraca = setTimeout(() => { raf = requestAnimationFrame(quadro) }, 42);   // parada, a água anda a uns 17 quadros por segundo
  }
  function acorda() { clearTimeout(fraca); if (!raf && vivo && !calmo.matches) raf = requestAnimationFrame(quadro) }
  const ob = new MutationObserver(muda); ob.observe(abismo, { attributes: true, attributeFilter: ['class'] });
  const obT = new MutationObserver(() => { claro = document.documentElement.dataset.tema === 'claro'; if (calmo.matches) quieto() }); obT.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
  const ro = new ResizeObserver(() => { mede(); if (calmo.matches) quieto() }); ro.observe(arte);
  claro = document.documentElement.dataset.tema === 'claro'; muda(); if (calmo.matches) quieto(); else acorda();
  return { solta() { vivo = false; cancelAnimationFrame(raf); clearTimeout(fraca); ob.disconnect(); obT.disconnect(); ro.disconnect() }, get quadros() { return { fios: fios.length, forca } } };
};
