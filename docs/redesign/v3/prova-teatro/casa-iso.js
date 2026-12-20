/* DEVO v3 — a casa em corte isométrico: três caixas de casa de bonecas.
   Térreo: a Sala (à esquerda) e a Oficina (à direita). Em cima, pousado nas duas: o Quarto.
   Cada caixa tem 150 × 150 de chão, paredes de 160 e a frente cortada. Paredes, chão e moldura do corte formam a
   "casca"; cada móvel é uma peça à parte (com a sua folha), para a boneca poder passar atrás ou na frente dele.
   Coordenadas de cada caixa: wx ao longo da parede do fundo à direita, wy ao longo da parede do fundo à esquerda. */
(function () {
  const I = ISO, { plano, caixa, cilindro, decalque, solto } = I;
  const X = 150, Y = 150, H = 160, T = 6, LAJE = 10, MG = 14;
  const TOPO = 58, PE = 36; // o telhado do Quarto e o plinto do térreo precisam de folga em cima e embaixo
  const CW = 312 + MG * 2, CH = 326 + MG * 2 + TOPO + PE, OL = [156 + MG, 166 + MG + TOPO];
  const W = 640, HH = 590 + TOPO + PE;
  const hs = (x, y) => { let h = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 };
  const OURO = ['#5a4418', '#8c7239', '#bb9e5e', '#e6d3a0', '#fff3cc'];
  const QUENTE = [1, .62, .3], VELA = [1, .7, .38], LUAR = [.55, .66, 1];

  /* ---------------- o papel de parede: lírios em contraste baixo, listra fina, lambri de madeira e cornija ---------------- */
  const LIRIO = ['.....b.....', '....bBb....', '...bBBBb...', '..b.bBb.b..', '.bB..s..Bb.', '..bb.s.bb..', '.....s.....', '..l..s..l..', '.lLl.s.lLl.', '..ll.s.ll..', '....lsl....', '.....s.....', '....s.s....', '...s...s...', '..s.....s..'];
  function papel(e) {
    return (u, z) => {
      const k = H - z;
      if (k <= 11) { if (k < 3) return e.corn[0]; if (k < 4) return OURO[2]; if (k < 9) return (((Math.floor(u) % 6) + 6) % 6 < 3 && k > 5) ? e.corn[2] : e.corn[1]; if (k < 10) return OURO[1]; return e.corn[0] }
      const L0 = e.lambri;
      if (z < L0) {
        const m = ((Math.floor(u) % 24) + 24) % 24, zz = Math.floor(z);
        if (zz >= L0 - 3) return zz === L0 - 1 ? OURO[3] : zz === L0 - 2 ? OURO[1] : e.mad[0];
        if (zz < 6) return zz === 5 ? e.mad[3] : zz === 0 ? e.mad[0] : e.mad[1];
        if (m === 0) return e.mad[0]; if (m === 1) return e.mad[2];
        if (m >= 4 && m <= 20 && zz >= 10 && zz <= L0 - 8) { if (zz === L0 - 8 || m === 4) return e.mad[0]; if (zz === 10 || m === 20) return e.mad[3]; return e.mad[2] }
        return e.mad[1];
      }
      const zz = Math.floor(H - 12 - z), j = Math.floor(zz / 17), dy = zz - j * 17, uu = Math.floor(u) + (j % 2) * 7 + 280, dx = uu % 14, i = Math.floor(uu / 14);
      if (dy < 15 && dx < 11) { const ch = LIRIO[dy][dx]; if (ch !== '.') return ch === 'B' && (i + j * 2) % 4 === 0 ? e.B2 : e[ch] }
      if ((Math.floor(u) + 280) % 14 === 3) return e.listra;
      return e.fundo;
    };
  }
  const PAPEL_VINHO = { fundo: '#5c1b29', listra: '#64202f', b: '#76283a', B: '#7e2c3f', B2: '#9a7a3e', s: '#6a2333', l: '#6c2435', L: '#742a3b', corn: ['#1c1210', '#4a2c1c', '#7a5236'], mad: ['#1e120c', '#3a2418', '#4a2e1e', '#5e3c28'], lambri: 46 };
  const PAPEL_OFICINA = { ...PAPEL_VINHO, fundo: '#151d36', listra: '#19223d', b: '#232d4c', B: '#2b3556', B2: '#7a6436', s: '#1e2744', l: '#202a48', L: '#27314f', corn: ['#140c08', '#3a2418', '#5e3c28'], lambri: 72 };
  const PAPEL_QUARTO = { fundo: '#3a0f18', listra: '#42131d', b: '#5a4628', B: '#6e5834', B2: '#94783e', s: '#4c1622', l: '#552030', L: '#5e2636', // damasco vinho-escuro com o lírio em ouro apagado
    corn: ['#24170f', '#5e3c28', '#8a5e40'], mad: ['#2a1a10', '#5a3a24', '#6a462c', '#7e5636'], lambri: 40 };

  const PP_VINHO = papel(PAPEL_VINHO), PP_OFICINA = papel(PAPEL_OFICINA), PP_QUARTO = papel(PAPEL_QUARTO);
  /* ---------------- chãos ---------------- */
  function marmore(wx, wy) {
    const t = 15, i = Math.floor(wx / t), j = Math.floor(wy / t), fx = wx - i * t, fy = wy - j * t, claro = (i + j) % 2 === 0;
    if (fx < .9 || fy < .9) return claro ? '#9a8e78' : '#100e14';
    const v = Math.sin(wx * .29 + Math.sin(wy * .16 + i * 1.7) * 2.4 + j * 1.3);
    if (claro) { if (Math.abs(v) < .06) return '#b0a48c'; if (Math.abs(v + .7) < .04) return '#c8bca2'; return (i * 7 + j * 3) % 5 === 0 ? '#ddd1b6' : '#e6dbc1' }
    if (Math.abs(v - .35) < .05) return '#3e3428'; return (i * 5 + j) % 4 === 0 ? '#211e27' : '#1b1921';
  }
  function tabuas(e) {
    return (wx, wy) => {
      const j = Math.floor(wy / e.larg), off = hs(j, 7) * 70, k = Math.floor((wx + off) / e.comp), fy = wy - j * e.larg, fx = wx + off - k * e.comp;
      if (fy < .9) return e.junta; if (fx < .9) return e.junta2;
      const tom = e.tons[Math.floor(hs(j, k) * e.tons.length)];
      const veio = Math.sin(wx * .37 + hs(j, k) * 9 + Math.sin(wx * .06 + j) * 2.2 + fy * .9);
      if (veio > .94) return e.veio; if (fy > e.larg - 1.6 && hs(wx, j) < .5) return e.veio;
      return tom;
    };
  }
  const TABUA_OFICINA = { larg: 9, comp: 46, tons: ['#4a2e1e', '#503221', '#45291b', '#563624'], junta: '#1c110b', junta2: '#24160e', veio: '#3a2317' };
  const TABUA_QUARTO = { larg: 9, comp: 52, tons: ['#7a5236', '#82593b', '#735034', '#8a603f'], junta: '#3a2418', junta2: '#4a2e1e', veio: '#6a4630' };
  const TB_QUARTO = tabuas(TABUA_QUARTO);

  /* ---------------- a moldura do corte (sem luz: é a caixa da casa de bonecas) ---------------- */
  const MOL = ['#0b0706', '#1e120c', '#2a1810', '#34201a'];
  function madeiraCorte(a, b) { const k = Math.floor(b / 18) * 3 + Math.floor(a / 30); return (Math.floor(b) % 18 === 0) ? MOL[1] : hs(k, 3) < .5 ? MOL[2] : MOL[3] }
  function casca(e) {
    plano('z', 0, 0, X, 0, Y, e.chao);
    plano('y', 0, 0, X, 0, H, e.paredeD); // a parede do fundo à direita (a = wx)
    plano('x', 0, 0, Y, 0, H, e.paredeE); // a parede do fundo à esquerda (a = wy)
    I.P.emite = true;
    // o topo das paredes: a borda de dentro tem o friso de ouro
    plano('z', H, -T, X, -T, 0, (a, b) => b > -1 ? OURO[2] : b < -T + 1 ? MOL[0] : (Math.floor(a) % 30 === 0 ? MOL[1] : MOL[3]));
    plano('z', H, -T, 0, 0, Y, (a, b) => a > -1 ? OURO[2] : a < -T + 1 ? MOL[0] : (Math.floor(b) % 30 === 0 ? MOL[1] : MOL[3]));
    // as pontas cortadas das paredes
    plano('x', X, -T, 0, -LAJE, H, (a, b) => a > -1 ? OURO[2] : a < -T + 1 ? MOL[0] : b > H - 1 ? OURO[1] : madeiraCorte(a, b));
    plano('y', Y, -T, 0, -LAJE, H, (a, b) => a > -1 ? OURO[2] : a < -T + 1 ? MOL[0] : b > H - 1 ? OURO[1] : madeiraCorte(a, b));
    // a laje: tábua escura entre dois frisos, um florão no meio
    const laje = (a, b, fim) => { if (e.furo && e.furo(a, b, fim)) return null; if (b >= -1) return OURO[3]; if (b >= -2) return OURO[1]; if (b < -LAJE + 1) return MOL[0]; if (b < -LAJE + 2) return OURO[1];
      const m = Math.abs(a - 75); if (m < 4 && Math.abs(b + 5.5) < 2.5 - m * .5) return OURO[2]; if (Math.floor(a) % 25 === 0) return MOL[0]; return MOL[2] };
    plano('x', X, -T, Y, -LAJE, 0, (a, b) => laje(a, b, 'x'));
    plano('y', Y, -T, X, -LAJE, 0, (a, b) => laje(a, b, 'y'));
    if (e.base) { // o plinto: a casa de bonecas pousada num tampo baixo, com friso, losangos de ouro e cantoneiras nas quinas
      const PL = 13, plinto = L => (a, b) => { const k = -LAJE - b, e = Math.min(a + T, L - a);
        if (e < 5) { // a cantoneira: um esquadro de ouro com um cravo no meio
          if (e < 1) return OURO[1]; if (k < 1 || k >= PL - 1) return OURO[3];
          if (e < 2 || k < 2.4 || k >= PL - 2.4) return OURO[2]; if (Math.abs(e - 3) < 1 && Math.abs(k - PL / 2) < 1.2) return OURO[4]; return MOL[1] }
        if (k < 1) return OURO[3]; if (k < 2) return OURO[1]; if (k < 3) return MOL[3];
        if (k < PL - 3) { const m = ((Math.floor(a) % 30) + 30) % 30, f = Math.abs(m - 15) + Math.abs(k - (PL - 1) / 2) * 1.5; if (f < 2.6) return f < 1.2 ? OURO[3] : OURO[2]; if (m === 0) return MOL[0]; if (m === 1) return MOL[3]; return k > PL - 5 ? MOL[1] : MOL[2] }
        if (k < PL - 2) return OURO[1]; if (k < PL - 1) return MOL[1]; return MOL[0] };
      plano('x', X, -T, Y, -LAJE - PL, -LAJE, plinto(Y)); plano('y', Y, -T, X, -LAJE - PL, -LAJE, plinto(X));
    }
    if (e.telhado) { // o telhado: dois frontões de ardósia azul-noite sobre as paredes do fundo, com um óculo redondo
      const PED = 54, fronta = (L, lado) => (a, b) => { const h = b - H, m = PED * (1 - Math.abs(a - L / 2) / (L / 2)) + 5; if (h > m) return null; if (h > m - 1.4) return OURO[3]; if (h > m - 2.4) return OURO[1];
        if (h > m - 6.6) return (Math.floor(a) % 12 === 0) ? MOL[0] : (h > m - 3.4 ? MOL[3] : MOL[2]); if (h > m - 7.6) return MOL[0]; if (a < 0 || a > L) return null; // a testeira, saindo para fora
        const oc = Math.hypot(a - L / 2, (h - PED * .38) * 1.1); if (oc < 9.6) { if (oc > 8.4) return OURO[2]; if (oc > 7.4) return MOL[0]; if (Math.abs(a - L / 2) < .5 || Math.abs(h - PED * .38) < .5) return MOL[1]; const cx = L / 2 - 3.6, cz = PED * .38 + 3.2, l1 = Math.hypot(a - cx, h - cz), l2 = Math.hypot(a - cx - 1.3, h - cz - .8); if (l1 < 2.4 && l2 > 2) return '*#f4ecd2'; if (hs(a * 5, h * 5) < .04) return '*#e6d3a0'; return h > PED * .38 ? '*#141c34' : '*#1d2848' }
        if (h < 1.4) return OURO[2];
        const row = Math.floor(h / 4), off = (row % 2) * 3, col = Math.floor((a + off) / 6), fa = a + off - col * 6, fh = h - row * 4;
        if (fh < .9) return '#0b1020'; if (fa < .8) return '#101630'; const k = hs(col, row * 7) - (lado ? h / PED * .2 - .12 : h / PED * .62); return k < -.2 ? '#3c4a74' : k < .08 ? '#2e3a62' : k < .4 ? '#263052' : k < .78 ? '#1d2744' : '#182138' };
      plano('x', 0, -5, Y + 5, H - 3, H + PED + 6, fronta(Y, 0)); plano('y', 0, -5, X + 5, H - 3, H + PED + 6, fronta(X, 1));
    }
    I.P.emite = false;
  }

  /* ---------------- peças de uso geral ---------------- */
  const vela = (x, y, z, alto = 8) => velaB(x, y, z, alto), velaB = (x, y, z, alto = 8) => { cilindro(x, y, z, z + 2, 2.4, (th, h) => h > 1 ? OURO[2] : OURO[1], OURO[3]); cilindro(x, y, z + 2, z + 2 + alto, 1.2, (th, h) => th > .6 ? '#d8ccb2' : '#efe6d0', '#fff3cc'); solto(...I.proj(x, y, z + 2 + alto).map(Math.floor), '#07090f', x, y, z + 2 + alto) };
  const pavio = (x, y, z, alto = 8) => [x, y, z + 2 + alto]; // onde nasce a chama (o desenho vivo põe a chama em cima)

  /* ===================== A SALA ===================== */
  const JANELA_S = { u0: 12, u1: 36, z0: 56, z1: 128 };
  function janela(u, z, j, ceu) {
    const { u0, u1, z0, z1 } = j, cu = (u0 + u1) / 2, r = (u1 - u0) / 2, zc = z1 - r;
    if (u < u0 - 3 || u >= u1 + 3 || z < z0 - 4 || z >= z1 + 3) return null;
    const dc = z > zc ? Math.hypot(u - cu, (z - zc)) : Math.abs(u - cu), dentro = z >= z0 && (z <= zc ? (u >= u0 && u < u1) : dc < r);
    const moldura = z >= z0 - 4 && (z <= zc ? (u >= u0 - 3 && u < u1 + 3) : dc < r + 3);
    if (!moldura) return null;
    if (!dentro) { if (z < z0 - 1) return z < z0 - 3 ? '#1e120c' : OURO[1]; return (z > zc ? dc > r + 2 : (u < u0 - 2 || u >= u1 + 2)) ? '#1e120c' : (z > zc ? dc < r + 1 : (u >= u0 - 1 && u < u1 + 1)) ? OURO[2] : '#3a2418' }
    if (Math.abs(u - cu) < .6 || Math.abs(z - (z0 + (zc - z0) * .45)) < .6) return '#2a1810'; // os caixilhos
    return ceu(u, z);
  }
  // o céu da janela da Sala: noite funda, estrelas e a lua minguante
  function ceuSala(u, z) {
    const mx = 29, mz = 112, d = Math.hypot(u - mx, z - mz), d2 = Math.hypot(u - mx + 2.4, z - mz - 1.2);
    if (d < 5.2 && d2 > 4.6) return d < 4.2 ? '*#f4ecd2' : '*#cfc5a6';
    if (d < 8 && d2 > 4.6) return '*#1f2a4a';
    if (hs(u * 3, z * 3) < .012) return '*#e6d3a0';
    return z > 100 ? '*#121a30' : z > 80 ? '*#172140' : '*#1d2848';
  }
  const PORTA_S = { u0: 114, u1: 142, alto: 104 };
  function paredeSalaE(u, z) {
    const j = janela(u, z, JANELA_S, ceuSala); if (j) return j;
    // a porta da rua: o vão (a folha fica recuada), a guarnição com friso e a bandeira em leque
    const { u0, u1, alto } = PORTA_S, cu = (u0 + u1) / 2, rb = (u1 - u0) / 2;
    if (u >= u0 && u < u1 && z < alto) return null;
    if (u >= u0 && u < u1 && z >= alto && z < alto + 12) { const d = Math.hypot(u - cu, z - alto); if (d < rb - 1.5) { const ang = Math.atan2(z - alto, u - cu), raio = Math.abs(((ang / Math.PI) * 7) % 1 - .5) < .1; return d < 3 ? OURO[2] : raio ? '#2a1810' : '*#1a2340' } if (d < rb) return OURO[1] }
    if (u >= u0 - 4 && u < u1 + 4 && z < alto + 14) { const fora = u < u0 - 3 || u >= u1 + 3 || z >= alto + 13; if (fora) return '#1e120c'; if (u < u0 - 2 || u >= u1 + 2 || z >= alto + 12) return OURO[1]; return '#3a2418' }
    return PP_VINHO(u, z);
  }
  const PASSAGEM_S = { u0: 122, u1: 144, alto: 92 };
  function arco(u, z, p) { const cu = (p.u0 + p.u1) / 2, r = (p.u1 - p.u0) / 2, zc = p.alto - r; return z < zc ? (u >= p.u0 && u < p.u1) : Math.hypot(u - cu, z - zc) < r }
  function paredeSalaD(u, z) {
    if (u >= 25 && u < 49 && z >= 131) { if (u < 26 || u >= 48 || z < 132) return '#1e120c'; if (u < 27 || u >= 47 || z < 133) return OURO[2]; if (u < 28 || u >= 46 || z < 134) return '#3a2418'; return z > 150 ? '#07090f' : '#0d0a10' } // o alçapão para o quarto
    const p = PASSAGEM_S; if (arco(u, z, p)) return null;
    if (arco(u, z, { u0: p.u0 - 3, u1: p.u1 + 3, alto: p.alto + 3 })) { const fora = !arco(u, z, { u0: p.u0 - 2, u1: p.u1 + 2, alto: p.alto + 2 }); return fora ? '#1e120c' : arco(u, z, { u0: p.u0 - 1, u1: p.u1 + 1, alto: p.alto + 1 }) ? '#3a2418' : OURO[1] }
    return PP_VINHO(u, z);
  }
  function retrato(u, v) { // a senhora do retrato, em oval dourado (u 0..24, v 0..32, de cima para baixo)
    const d = ((u - 12) / 11) ** 2 + ((v - 16) / 15) ** 2; if (d > 1) return null;
    if (d > .8) return (u + v) < 22 ? OURO[3] : (u + v) < 34 ? OURO[2] : OURO[1]; if (d > .72) return '#140c08';
    const f = ((u - 12) / 3.4) ** 2 + ((v - 12.5) / 4.2) ** 2, c = ((u - 12) / 5) ** 2 + ((v - 11) / 5.6) ** 2, o = ((u - 12) / 8.5) ** 2 + ((v - 30) / 11) ** 2;
    if (f < 1) return (u > 12.6 && v > 11) ? '#b8927a' : '#dcbaa0';
    if (c < 1 && v < 15) return '#1a100c';
    if (u >= 11 && u < 13.4 && v >= 16 && v < 19) return '#c09a80';
    if (o < 1 && v > 18) return Math.abs(u - 12) < .8 && v < 21 ? OURO[3] : (u > 13 ? '#5e1220' : '#7e1828');
    return v < 8 ? '#241a1c' : '#2a1e20';
  }
  function tapeteSala(wx, wy) {
    const x0 = 36, x1 = 124, y0 = 50, y1 = 120;
    if (wx >= x0 - 3 && wx < x0 && wy >= y0 && wy < y1) return Math.floor(wy) % 2 ? '#d6c8a8' : null; // a franja
    if (wx >= x1 && wx < x1 + 3 && wy >= y0 && wy < y1) return Math.floor(wy) % 2 ? '#d6c8a8' : null;
    if (wx < x0 || wx >= x1 || wy < y0 || wy >= y1) return null;
    const d = Math.min(wx - x0, x1 - wx, wy - y0, y1 - wy);
    if (d < 1) return '#2e0810'; if (d < 3) return (Math.floor(wx + wy) % 4 === 0) ? '#c8a860' : '#a8863e'; if (d < 4) return '#2e0810'; if (d < 7) return '#5a101c';
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, e = ((wx - cx) / 22) ** 2 + ((wy - cy) / 15) ** 2;
    if (e < 1 && e > .82) return '#a8863e'; if (e < .45 && e > .34) return '#9a7a3a'; if (e < .1) return '#a8863e';
    const ax = ((wx - x0) % 10 + 10) % 10 - 5, ay = ((wy - y0) % 10 + 10) % 10 - 5, dd = Math.abs(ax) + Math.abs(ay);
    if (dd < 1.2) return '#9a7a3a'; if (dd > 4.2 && dd < 5.1) return '#621220';
    return e < 1 ? '#741626' : '#7e1828';
  }
  function capacho(wx, wy) { if (wx < 2 || wx >= 18 || wy < 116 || wy >= 140) return null; const d = Math.min(wx - 2, 18 - wx, wy - 116, 140 - wy); return d < 1.2 ? '#3a2a18' : (Math.floor(wx) + Math.floor(wy)) % 2 ? '#6a5236' : '#74593a' }
  const ESTILO_SALA = { base: true,
    chao: (a, b) => tapeteSala(a, b) || capacho(a, b) || marmore(a, b),
    paredeE: paredeSalaE, paredeD: paredeSalaD,
  };
  function sobrasSala() {
    // a folha da porta, recuada no vão, e o batente que se vê
    plano('x', -3, PORTA_S.u0, PORTA_S.u1, 0, PORTA_S.alto, (a, b) => {
      const u = a - PORTA_S.u0, w = PORTA_S.u1 - PORTA_S.u0;
      if (u < 1.5 || u >= w - 1.5 || b >= PORTA_S.alto - 2 || b < 1) return '#2a0a10';
      if (Math.hypot(u - (w - 5), b - 50) < 1.8) return Math.hypot(u - (w - 5.6), b - 50.6) < .9 ? OURO[4] : OURO[2]; // a maçaneta
      if (Math.abs(u - w / 2) < .7) return '#2a0a10';
      const pw = (u < w / 2 ? u - 3 : u - w / 2 - 2), dentro = pw >= 0 && pw < w / 2 - 5;
      for (const [z0, z1] of [[8, 44], [56, 96]]) if (dentro && b >= z0 && b < z1) { if (b < z0 + 1 || pw < 1) return '#3a0c16'; if (b >= z1 - 1 || pw >= w / 2 - 6) return '#8a2a38'; return '#6a1420' }
      if (b >= 47 && b < 51 && u > 4 && u < w - 4) return b < 48 ? OURO[3] : OURO[1]; // a fenda das cartas
      return '#5a1220';
    });
    plano('y', PORTA_S.u0, -3, 0, 0, PORTA_S.alto, () => '#24140c');
    plano('z', 0, -3, 0, PORTA_S.u0, PORTA_S.u1, (a) => a > -1 ? OURO[2] : '#4a3a2c'); // a soleira
    // a passagem para a cozinha: o fundo quente, as panelas de cobre, o batente
    const p = PASSAGEM_S;
    I.P.emite = true;
    plano('y', -T, p.u0, p.u1, 0, p.alto, (a, b) => {
      if (!arco(a, b, p)) return null; const u = a - p.u0;
      if (b < 2) return '#2a1a10';
      for (const [cx, cz, r] of [[6, 58, 3.2], [13, 54, 4.2], [19, 60, 2.6]]) { const d = Math.hypot(u - cx, b - cz); if (d < r) return d < r - 1 && u < cx ? '#e0965a' : '#a85a30'; if (Math.abs(u - cx) < .6 && b > cz && b < 72) return '#5a3a24' }
      if (b > 72 && b < 74) return '#4a2c1c';
      if (b > 30 && b < 33) return '#5a3a24'; if (b > 33 && b < 40 && Math.floor(u) % 5 < 3) return '#d8ccb2'; // a prateleira com pratos
      return b < 30 ? '#4a2c1c' : b < 50 ? '#7a4a2a' : '#6a4026';
    });
    I.P.emite = false;
    plano('x', p.u0, -T, 0, 0, p.alto - 9, () => '#2a1810');
    plano('z', 0, p.u0, p.u1, -T, 0, (a, b) => b > -1 ? OURO[2] : '#5a4a3a');
  }
  // as peças da Sala
  const pedra = (a, b) => { const row = Math.floor(b / 7), off = (row % 2) * 6, col = Math.floor((a + off) / 12), fa = a + off - col * 12, fb = b - row * 7; if (fb < 1 || fa < 1) return '#2e2620'; const k = hs(col, row); return k < .3 ? '#5e5044' : k < .7 ? '#6c5c4c' : '#7a6856' };
  const BOCA = { a0: 14, a1: 42, z0: 4, z1: 30, arco: 8 }; // a boca do fogo, na face da lareira (a a partir de wy = 48)
  const naBoca = (a, b) => a >= BOCA.a0 && a < BOCA.a1 && b >= BOCA.z0 && b < BOCA.z1 + BOCA.arco * Math.sqrt(Math.max(0, 1 - ((a - 28) / 14) ** 2));
  function lareira() {
    caixa(0, 48, 0, 16, 56, 58, { topo: '#5e5044', y: pedra, x: (a, b) => { if (naBoca(a, b)) return null; const d = Math.hypot(a - 28, (b - BOCA.z1) * 1.6); if (b > BOCA.z1 - 2 && d < 20 && d > 13) return Math.abs(a - 28) < 2.2 && b > BOCA.z1 + 4 ? '#a8947a' : '#8a7660'; if (Math.abs(a - 28) < 12 - (b - BOCA.z1) * .35 && b > BOCA.z1 + 6 && b < BOCA.z1 + 26 && hs(a * 2, b * 2) < .55 - (b - BOCA.z1 - 6) * .02) return '#2a221c'; return pedra(a, b) } });
    plano('x', 3, 62, 90, 4, 40, (a, b) => { const r = Math.floor(b / 4), f = Math.floor((a + (r % 2) * 3) / 6); return (b % 4 < 1 || (a + (r % 2) * 3) % 6 < 1) ? '#100a08' : hs(f, r) < .5 ? '#2a1a14' : '#34201a' });
    plano('z', 4, 3, 16, 62, 90, (a, b) => hs(a * 2, b * 2) < .2 ? '#4a3a30' : '#2a2420');
    plano('y', 62, 3, 16, 4, 40, () => '#221a16');
    caixa(0, 44, 58, 22, 64, 5, { topo: (u, v) => u > 20.5 ? OURO[2] : (hs(u, v) < .1 ? '#c8bca2' : '#ddd1b6'), x: (u, v) => v > 3.6 ? OURO[3] : v < 1 ? '#3a3228' : '#cfc3a8', y: '#c4b89c' });
    [[48, 50], [98, 100]].forEach(([a]) => caixa(13, a + 2, 50, 5, 4, 8, { cor: '#9a8e78' })); // as mísulas
    caixa(0, 54, 63, 13, 44, 97, { topo: '#5e5044', y: pedra, x: (a, b) => { const row = Math.floor(b / 9), col = Math.floor((a + (row % 2) * 11) / 22); if (b % 9 < 1 || (a + (row % 2) * 11) % 22 < 1) return '#3a3028'; return hs(col, row) < .5 ? '#6c5c4c' : '#766452' } });
    plano('x', 13.05, 64, 88, 102, 134, (a, b) => retrato(a - 64, 134 - b)); // a senhora do retrato, no peito da lareira
    caixa(16, 50, 0, 14, 56, 2, { topo: (u, v) => u > 12.6 ? OURO[1] : hs(u, v) < .08 ? '#3a342c' : '#2c2824', cor: '#1c1a18' });
    for (let y = 58; y < 98; y += 1) caixa(27, y, 2, 1, 1, 3, { cor: y % 6 === 0 ? OURO[3] : OURO[2] }); // o guarda-fogo de latão
    caixa(27, 56, 0, 1.4, 1.4, 7, { cor: OURO[2] }); caixa(27, 98, 0, 1.4, 1.4, 7, { cor: OURO[2] });
    vela(9, 50, 63, 9); vela(9, 102, 63, 9); vela(9, 54, 63, 6);
    // o relógio de lareira: caixa de madeira escura, frontão de latão e o mostrador virado para a sala
    const mad = (u, v) => Math.floor(u * 1.3 + v * .2) % 7 === 0 ? '#2a160e' : '#3e2416';
    caixa(13.5, 69, 63, 8, 14, 2, { topo: OURO[2], cor: OURO[1] });
    caixa(14.5, 70, 65, 6, 12, 13, { topo: '#4a2c1c', y: mad, x: (u, v) => { const d = Math.hypot(u - 6, v - 7.4); if (d < 4.4) return d > 3.7 ? OURO[2] : (Math.abs(Math.atan2(v - 7.4, u - 6) * 6 / Math.PI % 1) < .14 && d > 2.6 ? '#5e4a22' : '#efe6d0'); return mad(u, v) } });
    caixa(15, 72, 78, 5, 8, 3, { topo: OURO[2], cor: OURO[1], x: (u, v) => v > 2 ? OURO[3] : OURO[1] });
    cilindro(17.5, 76, 81, 84, 1.2, OURO[2], OURO[3]);
  }
  function relogio() {
    const mad = (u, v) => Math.floor(u * 1.3 + v * .2) % 7 === 0 ? '#2a160e' : '#3e2416';
    const caixa = (x0, y0, z0, dx, dy, dz, f) => I.caixa(y0, x0 + 20, z0, dy, dx, dz, { topo: f.topo, cor: f.cor, x: f.y || f.cor, y: f.x || f.cor }), cilindro = (x, y, ...r) => I.cilindro(y, x + 20, ...r);
    caixa(8, 0, 0, 14, 12, 28, { topo: '#4a2c1c', x: mad, y: (u, v) => (v > 6 && v < 22 && u > 2.5 && u < 11.5) ? (v < 7 || u < 3.5 ? '#24140c' : '#4a2c1c') : mad(u, v) });
    caixa(10, 0, 28, 10, 10, 58, { topo: '#4a2c1c', x: mad, y: (u, v) => { if (u >= 2 && u < 8 && v >= 6 && v < 50) return (u < 2.6 || u >= 7.4 || v < 6.6 || v >= 49.4) ? OURO[1] : '#121620'; return mad(u, v) } });
    caixa(7, 0, 86, 16, 13, 28, { topo: '#4a2c1c', x: mad, y: (u, v) => { const d = Math.hypot(u - 8, v - 14); if (d < 6.4) return d > 5.6 ? OURO[2] : d > 5 ? '#8c7239' : (Math.abs(Math.atan2(v - 14, u - 8) * 6 / Math.PI % 1) < .12 && d > 4 ? '#1a1410' : '#e6dbc2'); if (v > 24) return OURO[1]; return mad(u, v) } });
    caixa(6, 0, 114, 18, 14, 4, { topo: '#3a2418', cor: '#2a160e', x: (u, v) => v > 2.6 ? OURO[2] : '#2a160e', y: (u, v) => v > 2.6 ? OURO[2] : '#2a160e' });
    cilindro(15, 7, 118, 124, 1.6, OURO[2], OURO[3]);
  }
  const ESC_S = { x1: 114, passo: 6, sobe: 10, n: 14, larg: 24 };
  function escada() {
    const { x1, passo, sobe, n, larg } = ESC_S;
    for (let k = 0; k < n; k++) {
      const x0 = x1 - passo * (k + 1), top = sobe * (k + 1);
      caixa(x0, 0, 0, passo, larg, top, {
        topo: (u, v) => u < 1 ? '#6e4630' : (v > 4 && v < 20) ? (u < 1.6 ? OURO[2] : (Math.floor(v) % 3 === 0 ? '#6c1322' : '#7e1828')) : '#5a3a26',
        x: (u, v) => v > top - 1 ? '#7a5236' : (u > 4 && u < 20 && v > top - 10) ? '#5e1220' : '#3a2418',
        y: (u, v) => { const wx = x0 + u, z = v; if (z > top - 1.5) return '#7a5236'; if (z > top - 3) return '#2a160e';
          if (wx > 42 && wx < 60 && z > 46 && z < 68) { if (wx < 43 || wx > 59 || z < 47 || z > 67) return '#1e120c'; if (wx < 44.2 || wx > 57.8 || z < 36.2 || z > 53.8) return OURO[2]; return z < 54 ? '#2e3a26' : z < 58 && Math.abs(wx - 51) < 4 - (z - 54) ? '#4a5a3a' : z > 62 ? '#1d2744' : '#263252' } // a paisagem pequena
          if (wx > 70 && wx < 88 && z < 40) return (wx < 71 || wx > 87 || z > 39) ? '#1e120c' : Math.hypot(wx - 84, z - 20) < 1.3 ? OURO[2] : '#3a2016'; // a portinha da despensa
          const m = ((Math.floor(wx) % 20) + 20) % 20, zz = Math.floor(z) % 26; if (m === 0 || zz === 0) return '#24140c'; if (m === 1 || zz === 1) return '#5a3a26'; return '#46291a' }
      });
    }
  }
  function corrimao() {
    const { x1, passo, sobe, n } = ESC_S;
    for (let k = 0; k < n; k++) cilindro(x1 - passo * (k + 1) + 3, 22, sobe * (k + 1), sobe * (k + 1) + 26, .8, '#4a2c1c', '#4a2c1c'); // os balaústres
    for (let wx = x1 - passo * n; wx < x1 + 1; wx++) { const z = 27 + (x1 - wx) * sobe / passo; caixa(wx, 21, z, 1, 2.2, 3, { topo: '#6e4630', x: '#3a2418', y: (u, v) => v > 2 ? '#7a5236' : '#4a2c1c' }) } // o corrimão inclinado
    cilindro(117, 22, 0, 34, 2.2, (th, h) => Math.floor(h) % 9 === 0 ? '#2a160e' : '#4e3020', '#5e3c28'); cilindro(117, 22, 34, 37, 2.6, OURO[2], OURO[3]); // o pilar do pé da escada
  }
  const SOFA = { x0: 46, x1: 106, y0: 30, y1: 54 };
  function sofa() {
    const { x0, x1, y0, y1 } = SOFA, w = x1 - x0, d = y1 - y0;
    const veludo = (u, v) => { const b = (Math.floor(u / 6) + Math.floor(v / 5)) % 2; return ((Math.floor(u) % 6 === 3) && (Math.floor(v) % 5 === 2)) ? '#3a0a12' : b ? '#86202e' : '#8e2432' };
    [[x0 + 2, y1 - 2], [x1 - 2, y1 - 2], [x0 + 2, y0 + 4], [x1 - 2, y0 + 4]].forEach(([x, y]) => cilindro(x, y, 0, 6, 1.4, '#2a160e', '#2a160e'));
    caixa(x0, y0, 6, w, d, 14, { topo: '#8e2432', x: '#701826', y: (u, v) => v > 12 ? '#9a2a38' : v < 1.5 ? '#3a0a12' : (Math.floor(u) % 8 === 4 && v > 4 && v < 10 ? OURO[1] : '#7a1c2a') });
    caixa(x0 + 7, y0 + 7, 20, w / 2 - 7, d - 8, 5, { topo: (u, v) => v > d - 10 ? '#a2303e' : '#962a38', x: '#7a1c2a', y: (u, v) => v > 3.4 ? '#a83444' : '#7a1c2a' });
    caixa(x0 + w / 2, y0 + 7, 20, w / 2 - 7, d - 8, 5, { topo: (u, v) => v > d - 10 ? '#a2303e' : '#962a38', x: '#7a1c2a', y: (u, v) => v > 3.4 ? '#a83444' : '#7a1c2a' });
    caixa(x0, y0, 20, w, 7, 26, { topo: '#9a2a38', x: '#6c1622', y: (u, v) => v > 22 ? '#a2303e' : veludo(u, v) });
    caixa(x0, y0, 20, 7, d, 12, { topo: (u, v) => u > 5.4 ? '#a83444' : '#962a38', x: (u, v) => v > 9 ? '#a2303e' : veludo(u, v), y: (u, v) => v > 9.6 ? '#a83444' : '#7a1c2a' });
    caixa(x1 - 7, y0, 20, 7, d, 12, { topo: (u, v) => u > 5.4 ? '#a83444' : '#962a38', x: (u, v) => v > 9 ? '#a2303e' : veludo(u, v), y: (u, v) => v > 9.6 ? '#a83444' : '#7a1c2a' });
    // as almofadas: uma marfim lisa, uma carmim com borla de ouro
    caixa(x0 + 9, y0 + 7, 25, 10, 4, 11, { topo: '#e6dbc2', x: '#c8bca2', y: (u, v) => v > 9 ? '#efe6d0' : '#dcd0b6' });
    caixa(x1 - 20, y0 + 7, 25, 10, 4, 10, { topo: '#b02a3e', x: '#7a1c2a', y: (u, v) => (Math.abs(u - 5) < 1 && v < 2) ? OURO[3] : v > 8 ? '#c43a4c' : '#a8283a' });
  }
  function mesinha() {
    const cx = 78, cy = 84;
    cilindro(cx, cy, 0, 3, 7, '#24140c', '#3a2418'); cilindro(cx, cy, 3, 19, 2.2, (th, h) => Math.floor(h) % 6 === 0 ? '#2a160e' : '#4a2c1c');
    cilindro(cx, cy, 19, 22, 12, (th, h) => h > 2 ? OURO[1] : '#2a160e', (u, v) => { const r = Math.hypot(u, v); return r > .9 ? OURO[2] : r > .84 ? '#24140c' : (hs(u * 9, v * 9) < .1 ? '#3e2416' : '#4a2c1c') });
    // o candelabro de três braços
    cilindro(cx, cy, 22, 24, 3, OURO[1], OURO[2]); cilindro(cx, cy, 24, 34, .9, OURO[2], OURO[3]);
    caixa(cx - 5, cy - 1, 33, 10, 2, 1.4, { cor: OURO[2], topo: OURO[3] });
    [[-5, 0], [5, 0]].forEach(([dx]) => cilindro(cx + dx, cy, 30, 34, .8, OURO[2], OURO[3]));
    [[-5, 0], [0, 0], [5, 0]].forEach(([dx]) => { cilindro(cx + dx, cy, 34, 35.4, 1.8, OURO[2], OURO[3]); cilindro(cx + dx, cy, 35.4, dx ? 41 : 43, 1, (th) => th > .6 ? '#d8ccb2' : '#efe6d0', '#fff3cc') });
    // um leque de cartas e a xícara no pires
    const CARTA = ['TTTTT', 'TMMMT', 'TMNMT', 'TMMMT', 'TTTTT'];
    [[70, 88], [72, 90], [74, 91]].forEach(([x, y]) => decalque('z', 22.05, x, y, CARTA, { T: '#3a2a1a', M: '#e6dbc2', N: '#8e1b2c' }));
    cilindro(88, 80, 22, 22.6, 3, '#d8ccb2', '#efe6d0'); cilindro(88, 80, 22.6, 26, 1.8, (th) => th > .4 ? '#c8bca2' : '#efe6d0', '#3a2418');
  }

  // a mesa de xadrez: pé torneado, tampo com tabuleiro de 8×8 em marfim e ébano, friso de ouro e uma partida no meio
  const XADREZ = { cx: 50, cy: 134 };
  function mesaXadrez() {
    const { cx, cy } = XADREZ, x0 = cx - 10, y0 = cy - 10;
    cilindro(cx, cy, 0, 2, 6.5, '#24140c', '#3a2418');
    cilindro(cx, cy, 2, 17, 2, (th, h) => Math.floor(h) % 5 === 0 ? OURO[1] : th > .6 ? '#3a2418' : '#4e3020');
    cilindro(cx, cy, 8, 10, 3, OURO[1], OURO[2]);
    caixa(x0, y0, 17, 20, 20, 3, { topo: (u, v) => { if (u < .8 || v < .8 || u > 19.2 || v > 19.2) return '#4e3020'; if (u < 2 || v < 2 || u >= 18 || v >= 18) return (Math.floor(u + v) % 4 === 0) ? OURO[3] : OURO[2]; const i = Math.floor((u - 2) / 2), j = Math.floor((v - 2) / 2); return (i + j) % 2 ? '#1b1921' : '#e6dbc1' },
      x: (u, v) => v > 2 ? OURO[1] : '#2a160e', y: (u, v) => v > 2 ? OURO[2] : (Math.floor(u) % 5 === 2 ? OURO[1] : '#3a2418') });
    const peca = (x, y, alto, clara, coroa) => { const c = clara ? '#efe6d0' : '#1b1921', c2 = clara ? '#c8bca2' : '#0b0a10';
      cilindro(x, y, 20, 21, 1.2, c2, c); cilindro(x, y, 21, 20 + alto, .7, th => th > .6 ? c2 : c, c);
      if (coroa) { cilindro(x, y, 20 + alto, 21 + alto, 1, OURO[2], OURO[3]); solto(...I.proj(x, y, 22.4 + alto).map(Math.floor), OURO[4], x, y, 22 + alto) } else cilindro(x, y, 20 + alto, 21.6 + alto, 1, c, clara ? '#fbf5e8' : '#2e2c36') };
    peca(x0 + 5, y0 + 7, 6, true, true); peca(x0 + 13, y0 + 13, 5, false, true); peca(x0 + 9, y0 + 5, 3, true); peca(x0 + 15, y0 + 9, 3, false); peca(x0 + 7, y0 + 15, 3, false); peca(x0 + 11, y0 + 11, 4, true);
  }
  // o candelabro de pé: tripé de latão, haste com nós, três braços e velas
  const CANDE = { cx: 144, cy: 64 };
  function candelabro() {
    const { cx, cy } = CANDE;
    [[-3, 0], [2, -2.5], [2, 2.5]].forEach(([dx, dy]) => caixa(cx + dx - .7, cy + dy - .7, 0, 1.4, 1.4, 2, { cor: OURO[1], topo: OURO[2] }));
    cilindro(cx, cy, 1, 4, 2.6, OURO[1], OURO[2]);
    cilindro(cx, cy, 4, 54, .8, (th, h) => Math.floor(h) % 12 < 2 ? OURO[3] : th > .5 ? OURO[1] : OURO[2], OURO[3]);
    [16, 30, 44].forEach(z => cilindro(cx, cy, z, z + 2, 1.5, OURO[2], OURO[3]));
    cilindro(cx, cy, 54, 55.4, 3.6, OURO[1], (u, v) => Math.hypot(u, v) > .7 ? OURO[3] : OURO[2]);
    caixa(cx - 6, cy - .6, 55, 12, 1.2, 1.2, { cor: OURO[2], topo: OURO[3] });
    [-6, 6].forEach(dx => cilindro(cx + dx, cy, 52, 56, .7, OURO[2], OURO[3]));
    [[-6, 7], [0, 9], [6, 7]].forEach(([dx, alto]) => { cilindro(cx + dx, cy, 56, 57.4, 1.6, OURO[2], OURO[3]); cilindro(cx + dx, cy, 57.4, 57.4 + alto, .9, th => th > .6 ? '#d8ccb2' : '#efe6d0', '#fff3cc') });
  }

  /* ===================== A OFICINA ===================== */
  const PASSAGEM_O = { u0: 120, u1: 142, alto: 92 };
  const JANELA_O = { cu: 86, cz: 104, r: 12 };
  function ceuOficina(u, z) { const d = Math.hypot(u - 90, z - 108); if (d < 2.6) return '*#f4ecd2'; if (d < 4.4) return '*#24305a'; if (hs(u * 4, z * 4) < .015) return '*#e6d3a0'; return z > 104 ? '*#121a30' : '*#18223f' }
  function paredeOficinaD(u, z) {
    const { cu, cz, r } = JANELA_O, d = Math.hypot(u - cu, z - cz);
    if (d < r + 3) { if (d < r) { if (Math.abs(u - cu) < .6 || Math.abs(z - cz) < .6) return '#2a1810'; return ceuOficina(u, z) } return d < r + 1 ? OURO[2] : d < r + 2 ? '#3a2418' : '#1e120c' }
    return PP_OFICINA(u, z);
  }
  function paredeOficinaE(u, z) {
    const p = PASSAGEM_O; if (arco(u, z, p)) return null;
    if (arco(u, z, { u0: p.u0 - 3, u1: p.u1 + 3, alto: p.alto + 3 })) { const fora = !arco(u, z, { u0: p.u0 - 2, u1: p.u1 + 2, alto: p.alto + 2 }); return fora ? '#1e120c' : arco(u, z, { u0: p.u0 - 1, u1: p.u1 + 1, alto: p.alto + 1 }) ? '#3a2418' : OURO[1] }
    // uma carta emoldurada (o Arcano da casa) acima do baú
    if (u >= 78 && u < 96 && z >= 92 && z < 118) { const a = u - 78, b = z - 92; if (a < 1 || a >= 17 || b < 1 || b >= 25) return '#1e120c'; if (a < 2 || a >= 16 || b < 2 || b >= 24) return OURO[2]; if (a < 4 || a >= 14 || b < 4 || b >= 22) return '#141020'; const c = Math.abs(a - 9) + Math.abs(b - 13) * .7; return c < 2.4 ? '#b02a3e' : c < 3.2 ? OURO[2] : (a < 5 || a >= 13 || b < 5 || b >= 21) ? OURO[1] : '#e6dbc2' }
    return PP_OFICINA(u, z);
  }
  function sobrasOficina() {
    const p = PASSAGEM_O;
    I.P.emite = true;
    plano('x', -T, p.u0, p.u1, 0, p.alto, (a, b) => { if (!arco(a, b, p)) return null; const u = a - p.u0; if (b < 2) return '#1e120c'; return b < 40 ? (u > 14 ? '#4a2c1c' : '#3a2418') : u > 12 ? '#3a2418' : '#2a1a10' });
    I.P.emite = false;
    plano('y', p.u0, -T, 0, 0, p.alto - 9, () => '#2a1810');
    plano('z', 0, -T, 0, p.u0, p.u1, (a) => a > -1 ? OURO[2] : '#4a3a2c');
  }
  const TB_OFICINA = tabuas(TABUA_OFICINA);
  function tapeteOficina(wx, wy) {
    const x0 = 38, x1 = 118, y0 = 52, y1 = 104;
    if ((wx >= x0 - 3 && wx < x0) || (wx >= x1 && wx < x1 + 3)) return (wy >= y0 && wy < y1 && Math.floor(wy) % 2) ? '#c8bca2' : null;
    if (wx < x0 || wx >= x1 || wy < y0 || wy >= y1) return null;
    const d = Math.min(wx - x0, x1 - wx, wy - y0, y1 - wy);
    if (d < 1) return '#07090f'; if (d < 3) return (Math.floor(wx + wy) % 4 === 0) ? '#c8a860' : '#8c7239'; if (d < 4) return '#07090f'; if (d < 8) return '#5a101c';
    const ax = ((wx - x0) % 12 + 12) % 12 - 6, ay = ((wy - y0) % 12 + 12) % 12 - 6, dd = Math.abs(ax) + Math.abs(ay);
    if (dd < 1.4) return '#8c7239'; if (dd > 4.6 && dd < 5.6) return '#2b3556';
    return '#1a2340';
  }
  // a passadeira junto da passagem: vinho com barra de ouro, um losango no meio e franja nas pontas
  function passadeira(wx, wy) {
    const x0 = 22, x1 = 58, y0 = 118, y1 = 144;
    if ((wy >= y0 - 3 && wy < y0) || (wy >= y1 && wy < y1 + 3)) return (wx >= x0 && wx < x1 && Math.floor(wx) % 2) ? '#c8bca2' : null;
    if (wx < x0 || wx >= x1 || wy < y0 || wy >= y1) return null;
    const d = Math.min(wx - x0, x1 - wx, wy - y0, y1 - wy);
    if (d < 1) return '#2e0810'; if (d < 2.6) return (Math.floor(wx + wy) % 4 === 0) ? '#c8a860' : '#a8863e'; if (d < 3.6) return '#2e0810';
    const m = Math.abs(wx - (x0 + x1) / 2) / 12 + Math.abs(wy - (y0 + y1) / 2) / 7;
    if (m < 1 && m > .78) return '#a8863e'; if (m < .3) return '#c8a860'; if (m < 1) return '#5a101c';
    return (Math.floor(wx / 3) + Math.floor(wy / 3)) % 2 ? '#741626' : '#6c1322';
  }
  const ESTILO_OFICINA = { base: true, chao: (a, b) => tapeteOficina(a, b) || passadeira(a, b) || TB_OFICINA(a, b), paredeE: paredeOficinaE, paredeD: paredeOficinaD };
  // o porta-guarda-chuva: um vaso de latão com o guarda-chuva preto e a bengala de castão dourado
  function guardaChuva() {
    const cx = 30, cy = 146;
    cilindro(cx, cy, 0, 1.4, 4.6, '#2a160e', '#3a2418');
    cilindro(cx, cy, 1.4, 17, 4, (th, h) => (h > 13 || h < 2.4) ? (th > .6 ? OURO[1] : OURO[2]) : Math.abs(h - 8) < .8 ? OURO[3] : th > .9 ? '#4a2c1c' : th > .3 ? '#5e3c28' : '#6e4630', '#0b0706');
    // o guarda-chuva fechado (preto, com a fita vinho) e o cabo em gancho
    cilindro(cx - 1.4, cy + .6, 12, 33, 1.3, (th, h) => Math.abs(h - 12) < .8 ? '#7a1c30' : th > .6 ? '#0b0a10' : '#1b1921', '#2e2c36');
    cilindro(cx - 1.4, cy + .6, 33, 37, .5, OURO[2], OURO[3]);
    [[0, 38], [1, 39], [2, 39], [3, 38], [3, 37]].forEach(([dx, z]) => { const [sx, sy] = I.proj(cx - 1.4 + dx * .7, cy + .6 - dx * .7, z); solto(Math.floor(sx), Math.floor(sy), '#3a2418', cx, cy, z) });
    // a bengala de ébano com castão
    cilindro(cx + 1.6, cy - 1, 10, 36, .6, '#1b1210', '#24140c'); cilindro(cx + 1.6, cy - 1, 36, 38.4, 1.1, OURO[2], OURO[4]);
  }
  const VIDROS = [['#b8803a', '#8a5a24'], ['#7a8a4a', '#56643a'], ['#d6cdb6', '#a89e88'], ['#9a2a36', '#6a1622'], ['#5a6470', '#3a424c'], ['#c09a4a', '#8a6a2a']];
  function pote(x, y, z, r, h, k, tampa) {
    const [c1, c2] = VIDROS[k % VIDROS.length];
    cilindro(x, y, z, z + h, r, (th, v) => (v > h * .35 && v < h * .65 && Math.abs(th - .78) < .55) ? '#e6dbc2' : th > 1 ? c2 : c1, c1);
    cilindro(x, y, z + h, z + h + 2, r - .6, tampa || '#8a6a44', tampa ? OURO[3] : '#a8845a');
    const [sx, sy] = I.proj(x - r * .4, y + r * .5, z + h * .7); solto(Math.floor(sx), Math.floor(sy), '#fff3cc', x, y, z + h * .7);
  }
  function estante() {
    const mad = (u, v) => Math.floor(u * 1.7) % 9 === 0 ? '#2a160e' : '#3a2418';
    caixa(0, 14, 0, 16, 48, 40, { topo: '#4a2c1c', y: mad, x: (u, v) => { if (v > 37) return '#5e3c28'; if (Math.abs(u - 24) < .7) return '#1e120c'; const pu = u < 24 ? u - 2 : u - 26; if (pu >= 0 && pu < 20 && v > 5 && v < 33) { if (pu < 1 || v > 32) return '#24140c'; if (pu > 19 || v < 6) return '#5e3c28'; if (Math.hypot(u - (u < 24 ? 21 : 27), v - 20) < 1.3) return OURO[2]; return '#46291a' } return mad(u, v) } });
    caixa(0, 14, 40, 13, 2, 100, { cor: '#3a2418', topo: '#4a2c1c' }); caixa(0, 60, 40, 13, 2, 100, { cor: '#3a2418', topo: '#4a2c1c' });
    plano('x', 1, 16, 60, 40, 140, (a, b) => Math.floor(a) % 8 === 0 ? '#1a0e08' : '#24140c');
    [64, 88, 112].forEach(z => caixa(0, 16, z, 12, 44, 2.5, { topo: '#5e3c28', x: (u, v) => v > 1.6 ? '#7a5236' : '#3a2418', y: '#3a2418' }));
    caixa(0, 12, 138, 15, 52, 6, { topo: '#4a2c1c', x: (u, v) => v > 4.6 ? OURO[2] : v < 1 ? '#1e120c' : '#3a2418', y: '#2a160e' });
    let k = 0; [[40, [20, 27, 33, 40, 48, 55]], [66.5, [19, 25, 31, 38, 46, 53]], [90.5, [20, 28, 35, 43, 51]], [114.5, [21, 27, 34, 42, 49, 56]]].forEach(([z, ys], r) => ys.forEach((y, i) => { const rr = 2.4 + hs(r, i) * 1.4, h = 8 + Math.floor(hs(i, r) * 9); if (h + z > (r === 0 ? 62 : z + 21)) return; pote(6, y, z, rr, h, k++, hs(r * 3, i) < .3 ? OURO[2] : null) }));
  }
  function bau() {
    const laca = (u, v, comp) => { const m = u % (comp / 3); if (m < 1.6) return OURO[1]; return Math.floor(u * 2 + v) % 11 === 0 ? '#2a2026' : '#1e181e' };
    caixa(0, 70, 0, 20, 32, 20, { topo: '#2a2228', x: (u, v) => { if (Math.abs(u - 16) < 2.4 && v > 12 && v < 18) return Math.abs(u - 16) < 1 && v > 13 && v < 16 ? '#1a1410' : OURO[2]; return v > 18.6 ? OURO[1] : laca(u, v, 32) }, y: (u, v) => v > 18.6 ? OURO[1] : laca(u, v, 20) });
    caixa(0, 70, 20, 20, 32, 3, { topo: (u, v) => (v % 10.6 < 1.4) ? OURO[2] : '#2e262c', x: (u, v) => v > 2 ? '#3a3036' : OURO[1], y: (u, v) => v > 2 ? '#3a3036' : OURO[1] });
  }
  function livros() {
    const mad = (u, v) => Math.floor(u * 1.5 + v * .1) % 10 === 0 ? '#2a160e' : '#3a2418';
    caixa(12, 0, 0, 2, 14, 140, { cor: '#3a2418', topo: '#4a2c1c', x: mad }); caixa(62, 0, 0, 2, 14, 140, { cor: '#3a2418', topo: '#4a2c1c', x: mad });
    plano('y', 1, 14, 62, 0, 140, (a) => Math.floor(a) % 7 === 0 ? '#1a0e08' : '#24140c');
    caixa(10, 0, 140, 56, 16, 5, { topo: '#4a2c1c', y: (u, v) => v > 4 ? OURO[2] : v < 1 ? '#1e120c' : '#3a2418', x: '#2a160e' });
    const LOMBO = ['#6c1322', '#1d2744', '#2e3a26', '#8a6a2a', '#4a2c1c', '#8e1b2c', '#263252', '#5a4418'];
    [0, 34, 68, 102].forEach((z, r) => {
      caixa(14, 0, z, 48, 13, 3, { topo: '#5e3c28', y: (u, v) => v > 2 ? '#7a5236' : '#3a2418', x: '#3a2418' });
      let x = 15, i = 0;
      while (x < 60) { const w = 2 + Math.floor(hs(r, i) * 3), h = 18 + Math.floor(hs(i, r + 9) * 10), c = LOMBO[Math.floor(hs(i * 3, r) * LOMBO.length)];
        if (hs(r * 5, i) < .1) { x += 3; i++; continue } if (x + w > 61) break;
        caixa(x, 1, z + 3, w, 11, h, { topo: '#d8ccb2', x: c, y: (u, v) => (Math.abs(v - h + 4) < .6 || Math.abs(v - 4) < .6) ? OURO[2] : u < .6 ? '#07090f' : c });
        x += w; i++ }
    });
  }
  function atril() {
    const DX = 11, DY = 26, caixa = (x, y, ...r) => I.caixa(x + DX, y + DY, ...r), plano = (e, c, a0, a1, b0, b1, sh) => I.plano(e, c, a0 + DX, a1 + DX, b0 + DY, b1 + DY, (a, b, px, py) => sh(a - DX, b - DY, px, py)), vela = (x, y, ...r) => velaB(x + DX, y + DY, ...r);
    const cx = 113 + DX, cy = 26 + DY;
    cilindro(cx, cy, 0, 3, 6, '#2a160e', '#3a2418'); cilindro(cx, cy, 3, 44, 1.8, (th, h) => Math.floor(h) % 8 === 0 ? '#2a160e' : '#4a2c1c');
    caixa(103, 17, 44, 20, 18, 3, { topo: '#5e3c28', x: (u, v) => v > 2 ? OURO[1] : '#3a2418', y: (u, v) => v > 2 ? OURO[1] : '#3a2418' });
    // o livro aberto: duas páginas, linhas de texto, a fita carmim
    plano('z', 47.05, 105, 121, 19, 33, (a, b) => { const u = a - 105, v = b - 19; if (Math.abs(u - 8) < .5) return '#a89e88'; if (u < .6 || u >= 15.4 || v < .6 || v >= 13.4) return '#c8bca2'; if (Math.abs(u - 9.5) < .6 && v > 6) return '#8e1b2c'; if (Math.floor(v) % 2 === 1 && v > 2 && v < 12 && (u % 8) > 1.5 && (u % 8) < 6.5 && hs(u * 2, v) > .25) return '#4a3a2a'; return '#efe6d0' });
    vela(120, 20, 47, 6);
  }
  function mesaOficina() {
    const nogueira = (u, v) => Math.floor(u * .9 + Math.sin(v * .3) * 2) % 7 === 0 ? '#3a2418' : '#4e3020';
    [[50, 64], [102, 64], [50, 86], [102, 86]].forEach(([x, y]) => caixa(x, y, 0, 4, 4, 28, { cor: '#3a2418', topo: '#4a2c1c', y: (u, v) => Math.floor(v) % 9 === 0 ? '#2a160e' : '#46291a' }));
    caixa(51, 65, 24, 54, 24, 4, { cor: '#3a2418', y: (u, v) => v > 3 ? '#5e3c28' : (Math.abs(u - 27) < 4 && v > .6 && v < 2.6) ? OURO[2] : '#3a2418' });
    caixa(48, 62, 28, 60, 30, 4, { topo: (u, v) => (u < .7 || v < .7 || u > 59.3 || v > 29.3) ? '#6e4630' : nogueira(u, v), x: (u, v) => v > 3 ? '#6e4630' : '#3a2418', y: (u, v) => v > 3 ? '#6e4630' : '#3a2418' });
    // a Confecção: cartas abertas, um monte, o molde, a vela, o tinteiro e a pena, uma folha
    const CARTA = ['TTTTTTT', 'TMMMMMT', 'TMMNMMT', 'TMNNNMT', 'TMMNMMT', 'TMMMMMT', 'TTTTTTT'];
    [[60, 78], [68, 80], [76, 81]].forEach(([x, y], i) => decalque('z', 32.05, x, y, CARTA, { T: '#3a2a1a', M: i === 1 ? '#efe6d0' : '#e6dbc2', N: i === 2 ? '#1d2744' : '#8e1b2c' }));
    caixa(56, 66, 32, 8, 10, 4, { topo: (u, v) => (u < .7 || v < .7 || u > 7.3 || v > 9.3) ? '#3a2a1a' : '#e6dbc2', x: (u, v) => Math.floor(v * 2) % 2 ? '#c8bca2' : '#efe6d0', y: (u, v) => Math.floor(v * 2) % 2 ? '#c8bca2' : '#efe6d0' });
    caixa(88, 80, 32, 10, 8, 2, { topo: (u, v) => (u > 1.5 && u < 8.5 && v > 1.5 && v < 6.5) ? '#2a160e' : OURO[2], cor: OURO[1] });
    vela(80, 70, 32, 9);
    cilindro(98, 68, 32, 37, 2.2, (th) => th > .6 ? '#141a2a' : '#1d2744', '#07090f');
    for (let k = 0; k < 9; k++) { const [sx, sy] = I.proj(98 + k * .4, 68 - k * .2, 37 + k); solto(Math.floor(sx), Math.floor(sy), k > 6 ? '#efe6d0' : k > 2 ? '#d8ccb2' : '#3a2a1a', 98, 68, 37 + k) }
    plano('z', 32.03, 64, 76, 64, 72, (a, b) => (Math.floor(b) % 2 && a > 65.5 && a < 74.5 && hs(a, b) > .2) ? '#8a7a62' : '#efe6d0');
  }
  function caixote() {
    const DX = -8, DY = -10, caixa = (x, y, ...r) => I.caixa(x + DX, y + DY, ...r), plano = (e, c, a0, a1, b0, b1, sh) => I.plano(e, c, a0 + DX, a1 + DX, b0 + DY, b1 + DY, sh);
    const tab = (u, v) => Math.floor(v) % 6 === 0 ? '#24140c' : (u < 1 || u > 20) ? '#3a2418' : '#5a3a26';
    caixa(120, 110, 0, 20, 18, 14, { topo: null, x: tab, y: tab });
    plano('z', 12, 121, 139, 111, 127, () => '#2a160e');
    for (let k = 0; k < 6; k++) caixa(123 + k * 2.4, 114 + (k % 2), 10, 1.2, 10, 8 + (k % 3), { topo: '#fbf5e8', x: '#d8ccb2', y: (u, v) => v > 6 && k === 3 ? '#8e1b2c' : '#efe6d0' });
    caixa(119, 109, 14, 22, 2, 2, { cor: '#6e4630', topo: OURO[2] }); caixa(119, 127, 14, 22, 2, 2, { cor: '#6e4630', topo: OURO[2] });
  }
  function pilha() {
    const DX = -96, DY = -16, caixa = (x, y, ...r) => I.caixa(x + DX, y + DY, ...r);
    const PAP = ['#efe6d0', '#e6dbc2', '#d8ccb2'];
    for (let k = 0; k < 5; k++) caixa(100 + (k % 2), 122 - (k % 3), k * 2.2, 12, 10, 2.2, { topo: PAP[k % 3], x: '#c8bca2', y: (u, v) => v > 1.2 ? PAP[(k + 1) % 3] : '#a89e88' });
    caixa(105.5, 120, 0, 1, 13, 11.6, { cor: '#8e1b2c', topo: '#b02a3e' }); // o barbante carmim
  }
  function banco() {
    const cx = 124, cy = 80;
    [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([dx, dy]) => caixa(cx + dx - .8, cy + dy - .8, 0, 1.6, 1.6, 20, { cor: '#3a2418' }));
    cilindro(cx, cy, 20, 23, 6.4, OURO[1], (u, v) => Math.hypot(u, v) > .86 ? '#6a1420' : '#8e2432');
  }

  /* ===================== O QUARTO ===================== */
  const JANELA_Q = { u0: 110, u1: 134, z0: 50, z1: 118 };
  function ceuQuarto(u, z) { const d = Math.hypot(u - 126, z - 104), d2 = Math.hypot(u - 124, z - 105.5); if (d < 4.6 && d2 > 4) return d < 3.6 ? '*#f4ecd2' : '*#cfc5a6'; if (hs(u * 3, z * 3) < .014) return '*#e6d3a0'; return z > 96 ? '*#121a30' : z > 76 ? '*#172140' : '*#1d2848' }
  const ESPELHO = { cu: 60, cz: 56, ru: 12, rz: 18 };
  function paredeQuartoE(u, z) { const j = janela(u, z, JANELA_Q, ceuQuarto); if (j) return j; return PP_QUARTO(u, z) }
  function paredeQuartoD(u, z) {
    const { cu, cz, ru, rz } = ESPELHO, d = ((u - cu) / ru) ** 2 + ((z - cz) / rz) ** 2, df = ((u - cu) / (ru + 3)) ** 2 + ((z - cz) / (rz + 3)) ** 2;
    if (Math.abs(u - cu) < 3 && z > cz + rz && z < cz + rz + 6) { const k = Math.abs(u - cu) + (z - cz - rz) * .5; return k < 2.4 ? OURO[3] : OURO[1] } // a crista
    if (d < 1) { const s = (u - cu) * .6 + (z - cz); return Math.abs(s - 6) < 1.2 || Math.abs(s - 11) < .7 ? '*#aebcd8' : z > cz ? '#7e92b8' : '#6a7ea6' } // o vidro (a boneca aparece nele quando olha)
    if (df < 1) return df > .86 ? '#5a4418' : (u + z) % 3 < 1 ? OURO[3] : OURO[2];
    return PP_QUARTO(u, z);
  }
  const FURO = { x0: 118, x1: 146, y0: 60, y1: 92 }; // o vão da escada (encosta no corte da frente, à direita)
  const ESTILO_QUARTO = { telhado: true,
    chao: (a, b) => { if (a >= FURO.x0 && a < FURO.x1 && b >= FURO.y0 && b < FURO.y1) return null; const d = Math.hypot(a - 90, b - 108); if (d < 26) return d > 24.6 ? '#2e0810' : d > 23 ? '#a8863e' : d > 21.6 ? '#2e0810' : (d < 8 ? (d > 6.6 ? '#a8863e' : '#5a101c') : (Math.floor(Math.atan2(b - 108, a - 90) * 8 / Math.PI + 8) % 2 ? '#741626' : '#7e1828')); return TB_QUARTO(a, b) },
    paredeE: paredeQuartoE, paredeD: paredeQuartoD,
  };
  function sobrasQuarto() {
    // o poço da escada: as paredes do vão, dois degraus, o escuro que desce
    plano('x', FURO.x0, FURO.y0, FURO.y1, -LAJE, 0, (a, b) => b > -1 ? OURO[1] : '#24140c');
    plano('y', FURO.y0, FURO.x0, FURO.x1, -LAJE, 0, (a, b) => b > -1 ? OURO[1] : '#2a1810');
    caixa(FURO.x0, FURO.y0, -4, 10, FURO.y1 - FURO.y0, 4, { topo: (u, v) => u < 1 ? '#7a5236' : (v > 6 && v < 26 ? '#7e1828' : '#5a3a26'), cor: '#3a2418' });
    caixa(FURO.x0 + 10, FURO.y0, -8, 10, FURO.y1 - FURO.y0, 4, { topo: (u, v) => u < 1 ? '#6e4630' : (v > 6 && v < 26 ? '#6c1322' : '#4a2c1c'), cor: '#2a1810' });
    I.P.emite = true; plano('z', -10, FURO.x0 + 20, FURO.x1, FURO.y0, FURO.y1, () => '#07090f'); I.P.emite = false;
  }
  function cama() {
    const nog = (u, v) => Math.floor(u * 1.2 + v * .15) % 8 === 0 ? '#3a2418' : '#4e3020';
    caixa(0, 44, 0, 5, 56, 70, { topo: null, y: nog, x: (u, v) => { const top = 58 + 12 * Math.sqrt(Math.max(0, 1 - ((u - 28) / 28) ** 2)); if (v > top) return null; if (v > top - 1.6) return OURO[2]; const d = Math.hypot(u - 28, v - 40); if (d < 13 && d > 11.6) return OURO[1]; if (d < 11.6 && v > 30) return '#46291a'; if (u < 3 || u > 53 || v < 4) return '#3a2418'; return nog(u, v) } });
    caixa(5, 46, 6, 62, 52, 12, { topo: '#4e3020', x: nog, y: (u, v) => v > 10.6 ? OURO[1] : nog(u, v) });
    caixa(5, 47, 18, 60, 50, 7, { topo: '#e6dcc6', x: '#cfc3a8', y: (u, v) => v > 5.8 ? '#efe6d0' : '#d8ccb2' });
    const colcha = (u, v) => { const a = (Math.floor((u + v) / 6) + Math.floor((u - v + 60) / 6)) % 2; return a ? '#7e1828' : '#741626' };
    caixa(30, 45, 18, 38, 54, 9.6, { topo: (u, v) => (v < 2 || v > 52 || u > 36) ? OURO[2] : (u < 2.4 ? '#962a38' : colcha(u, v)), x: (u, v) => v > 8 ? OURO[2] : v < 1 ? '#3a0a12' : '#6c1322', y: (u, v) => v > 8 ? OURO[2] : (Math.floor(u) % 9 === 4 ? '#5e1220' : '#6c1322') });
    caixa(7, 50, 25, 15, 20, 6, { topo: '#f2ead8', x: '#d8ccb2', y: (u, v) => v > 4.8 ? '#fbf5e8' : '#e6dbc2' });
    caixa(7, 74, 25, 15, 20, 6, { topo: '#f2ead8', x: '#d8ccb2', y: (u, v) => v > 4.8 ? '#fbf5e8' : '#e6dbc2' });
    caixa(66, 44, 0, 4, 56, 32, { topo: '#6e4630', y: nog, x: (u, v) => { if (v > 30.4) return OURO[2]; const pu = (u - 4) % 16; if (u > 4 && u < 52 && pu > 2 && pu < 14 && v > 10 && v < 26) return (pu < 3 || v > 25) ? '#3a2418' : '#5a3a26'; return nog(u, v) } });
    [[68, 44], [68, 100]].forEach(([x, y]) => { cilindro(x, y, 0, 36, 2.2, '#4e3020', '#5e3c28'); cilindro(x, y, 36, 39, 2.6, OURO[2], OURO[3]) });
  }
  function criado() {
    caixa(0, 24, 0, 16, 16, 26, { topo: '#5e3c28', y: (u, v) => (v > 14 && v < 22 && u > 2 && u < 14) ? (Math.hypot(u - 8, v - 18) < 1.2 ? OURO[2] : '#3a2418') : '#4a2c1c', x: '#3e2416' });
    caixa(3, 26, 26, 8, 6, 2, { topo: '#1d2744', cor: '#141a2a' }); caixa(3, 26, 28, 8, 6, 2, { topo: '#6c1322', cor: '#4a0d17' });
    vela(10, 34, 26, 9);
  }
  function penteadeira() {
    const mad = (u, v) => Math.floor(u * 1.3) % 9 === 0 ? '#3a2418' : '#4e3020';
    [[42, 13], [76, 13]].forEach(([x, y]) => caixa(x, y, 0, 2, 2, 22, { cor: '#3a2418' }));
    caixa(41, 0, 22, 38, 16, 8, { topo: '#6e4630', x: mad, y: (u, v) => { if (v > 7) return OURO[1]; if (Math.abs(u - 19) < .6) return '#2a160e'; if (v > 1.4 && v < 6 && Math.abs(u - (u < 19 ? 9.5 : 28.5)) < 1.2) return OURO[2]; return mad(u, v) } });
    caixa(45, 0, 0, 30, 14, 3, { cor: '#3a2418' });
    [[45, 1.6], [75, 1.6]].forEach(([x, y]) => { cilindro(x, y, 30, 62, 1.1, (th, h) => Math.floor(h) % 8 === 0 ? OURO[1] : OURO[2], OURO[3]); cilindro(x, y, 62, 64.4, 1.8, OURO[2], OURO[3]) });
    caixa(44, 0, 30, 32, 3, 5, { topo: '#6e4630', x: '#3a2418', y: (u, v) => v > 4 ? OURO[1] : (Math.abs(u - 16) < 3 && v > 1 ? OURO[2] : '#4e3020') });
    vela(43, 6, 30, 8); vela(77, 6, 30, 8);
    cilindro(51, 9, 30, 34, 1.6, (th) => th > .6 ? '#8a2a38' : '#b04a58', OURO[2]); cilindro(51, 9, 34, 35.4, .7, OURO[3], OURO[3]);
    cilindro(55, 10, 30, 33, 1.4, (th) => th > .6 ? '#5a6a7a' : '#8a9aaa', OURO[2]);
    caixa(65, 4, 30, 8, 7, 4, { topo: (u, v) => (u > 3 && u < 5) ? OURO[3] : '#6c1322', cor: OURO[1] });
  }
  function armario() {
    const nog = (u, v) => Math.floor(u * 1.1) % 8 === 0 ? '#3a2418' : '#4e3020';
    caixa(104, 0, 4, 36, 22, 122, { topo: '#4e3020', x: nog, y: (u, v) => {
      if (Math.abs(u - 18) < .7) return '#1e120c'; if (Math.abs(u - 18) < 1.4 && Math.abs(v - 62) < 5) return OURO[2];
      const pu = u < 18 ? u - 3 : u - 21; for (const [z0, z1] of [[10, 52], [60, 112]]) if (pu >= 0 && pu < 12 && v >= z0 && v < z1) { if (pu < 1 || v >= z1 - 1) return '#2a160e'; if (pu >= 11 || v < z0 + 1) return '#6e4630'; return '#46291a' }
      return nog(u, v) } });
    caixa(102, 0, 126, 40, 24, 6, { topo: '#5e3c28', x: (u, v) => v > 5 ? OURO[2] : '#3a2418', y: (u, v) => v > 5 ? OURO[2] : (Math.floor(u) % 4 === 0 ? '#2a160e' : '#3a2418') });
    [[105, 20], [138, 20]].forEach(([x, y]) => cilindro(x, y, 0, 4, 1.6, '#2a160e', '#3a2418'));
  }
  const balaustrada = qual => () => {
    const { x0, x1, y0, y1 } = FURO;
    [qual ? y1 : y0].forEach(y => { for (let x = x0 + 4; x < x1; x += 5) cilindro(x, y, 0, 24, .8, '#4a2c1c', '#4a2c1c'); caixa(x0, y - 1, 24, x1 - x0, 2, 2.6, { topo: '#6e4630', x: '#3a2418', y: (u, v) => v > 1.8 ? '#7a5236' : '#4a2c1c' }) });
    [qual ? y1 : y0].forEach(y => { cilindro(x0, y, 0, 30, 2, (th, h) => Math.floor(h) % 10 === 0 ? '#2a160e' : '#4e3020', '#5e3c28'); cilindro(x0, y, 30, 33, 2.4, OURO[2], OURO[3]) });
  };

  /* ===================== as três caixas ===================== */
  const CAIXAS = [
    { id: 'sala', nome: 'A sala', andar: 'terreo', g: [162, 424 + TOPO], estilo: ESTILO_SALA, sobras: sobrasSala,
      amb: { cor: [.66, .64, .78], i: 1.12 },
      luzes: [{ x: 14, y: 76, z: 16, cor: QUENTE, i: 2, r: 60, max: 240 }, { x: 78, y: 84, z: 44, cor: VELA, i: 1.2, r: 36, max: 160 }, { x: 9, y: 76, z: 78, cor: VELA, i: .5, r: 16, max: 70 },
        { x: 4, y: 24, z: 96, cor: LUAR, i: .7, r: 70, max: 190, dir: [.82, .28, -.5], cone: .55 }, { x: 133, y: -4, z: 40, cor: QUENTE, i: .5, r: 16, max: 60 },
        { x: 144, y: 64, z: 64, cor: VELA, i: 1.1, r: 34, max: 150 }],
      // as poças de luz da camada de noite: [x, y, z, raio, 'q' quente | 'l' lua]
      pocas: [[24, 76, 14, 60, 'q'], [78, 84, 40, 40, 'q'], [12, 76, 76, 24, 'q'], [28, 28, 0, 30, 'l'], [2, 24, 96, 22, 'l'], [138, 64, 62, 40, 'q'], [133, 4, 40, 20, 'q']],
      pecas: [
        { id: 'lareira', bb: [0, 44, 0, 30, 108, 160], fp: [0, 46, 30, 106], pinta: lareira },
        { id: 'escada', bb: [28, 0, 0, 122, 26, 172], fp: [28, 0, 120, 26], pinta: escada },
        { id: 'corrimao', bb: [28, 20, 0, 122, 25, 172], fp: null, pinta: corrimao },
        { id: 'sofa', bb: [44, 28, 0, 108, 56, 50], fp: [45, 29, 107, 55], pinta: sofa },
        { id: 'mesinha', bb: [64, 70, 0, 92, 98, 44], fp: [68, 74, 88, 94], pinta: mesinha },
        { id: 'xadrez', bb: [38, 122, 0, 62, 146, 30], fp: [40, 124, 60, 144], pinta: mesaXadrez },
        { id: 'candelabro', bb: [138, 58, 0, 151, 70, 70], fp: [140, 60, 148, 68], pinta: candelabro },
      ] },
    { id: 'oficina', nome: 'A oficina', andar: 'terreo', g: [478, 424 + TOPO], estilo: ESTILO_OFICINA, sobras: sobrasOficina,
      amb: { cor: [.62, .66, .86], i: 1.02 },
      luzes: [{ x: 80, y: 70, z: 46, cor: VELA, i: 2.3, r: 64, max: 230 }, { x: 131, y: 46, z: 60, cor: VELA, i: 1, r: 30, max: 140 },
        { x: 86, y: 6, z: 104, cor: LUAR, i: .55, r: 50, max: 150, dir: [.3, .85, -.42], cone: .5 }, { x: -4, y: 131, z: 40, cor: QUENTE, i: .35, r: 14, max: 50 }],
      pocas: [[80, 72, 43, 54, 'q'], [131, 46, 55, 30, 'q'], [86, 30, 0, 28, 'l'], [86, 2, 104, 18, 'l'], [4, 131, 40, 18, 'q']],
      pecas: [
        { id: 'estante', bb: [0, 10, 0, 18, 66, 146], fp: [0, 12, 18, 64], pinta: estante },
        { id: 'bau', bb: [0, 68, 0, 22, 104, 26], fp: [0, 68, 22, 104], pinta: bau },
        { id: 'livros', bb: [8, 0, 0, 68, 18, 147], fp: [10, 0, 66, 16], pinta: livros },
        { id: 'atril', bb: [111, 40, 0, 137, 64, 60], fp: [117, 46, 131, 58], pinta: atril },
        { id: 'caixote', bb: [110, 98, 0, 134, 120, 24], fp: [111, 99, 133, 119], pinta: caixote },
        { id: 'pilha', bb: [2, 102, 0, 20, 120, 14], fp: [3, 103, 18, 119], pinta: pilha },
        { id: 'mesa', bb: [46, 60, 0, 110, 94, 50], fp: [48, 62, 108, 92], pinta: mesaOficina },
        { id: 'banco', bb: [116, 72, 0, 132, 88, 25], fp: [117, 73, 131, 87], pinta: banco },
        { id: 'guardachuva', bb: [24, 140, 0, 36, 150, 40], fp: [26, 142, 34, 150], pinta: guardaChuva },
      ] },
    { id: 'quarto', nome: 'O quarto', andar: 'sotao', g: [320, 173 + TOPO], estilo: ESTILO_QUARTO, sobras: sobrasQuarto,
      amb: { cor: [.68, .66, .78], i: 1.1 },
      luzes: [{ x: 10, y: 34, z: 40, cor: VELA, i: 1.1, r: 24, max: 130 }, { x: 43, y: 6, z: 42, cor: VELA, i: .8, r: 18, max: 100 }, { x: 77, y: 6, z: 42, cor: VELA, i: .8, r: 18, max: 100 },
        { x: 4, y: 122, z: 90, cor: LUAR, i: .65, r: 60, max: 180, dir: [.84, -.2, -.5], cone: .55 }, { x: 134, y: 76, z: -14, cor: QUENTE, i: .45, r: 16, max: 60 }],
      pocas: [[12, 34, 37, 30, 'q'], [60, 8, 40, 36, 'q'], [26, 120, 0, 32, 'l'], [2, 122, 90, 20, 'l'], [134, 76, -8, 20, 'q']],
      pecas: [
        { id: 'cama', bb: [0, 42, 0, 72, 102, 80], fp: [0, 44, 70, 100], pinta: cama },
        { id: 'criado', bb: [0, 22, 0, 18, 42, 40], fp: [0, 24, 16, 40], pinta: criado },
        { id: 'penteadeira', bb: [39, 0, 0, 81, 18, 42], fp: [41, 0, 79, 16], pinta: penteadeira },
        { id: 'armario', bb: [100, 0, 0, 144, 26, 140], fp: [102, 0, 142, 24], pinta: armario },
        { id: 'balTras', bb: [114, 56, 0, 150, 62, 36], fp: null, pinta: balaustrada(0) },
        { id: 'balaustrada', bb: [114, 89, 0, 150, 96, 36], fp: null, pinta: balaustrada(1) },
      ] },
  ];

  /* ---------------- assar: cada caixa vira a casca + as peças, já com a luz ---------------- */
  // em passos pequenos (a casca, depois uma peça por vez), para o celular não travar: devolve true quando a caixa ficou pronta
  function assarPasso(C) {
    if (C.pronta) return true;
    const n = C._passo || 0;
    if (n === 0) {
      const pegadas = C.pecas.filter(p => p.fp).map(p => [...p.fp, p.id === 'escada' ? .7 : 1]);
      const F = I.Folha(0, 0, CW, CH); I.usar(F, OL, 0);
      casca(C.estilo); C.sobras();
      I.oclusao(F, [pegadas]);
      C._casca = { cv: I.assar(F, [C.luzes], C.amb, { degrau: 9 }), x: C.g[0] - OL[0], y: C.g[1] - OL[1] };
      { const cv = C._casca.cv, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let a = 1e9, b = 1e9, c = -1, e = -1;
        for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3]) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > e) e = y }
        C.caixaR = [C._casca.x + a, C._casca.y + b, C._casca.x + c + 1, C._casca.y + e + 1]; C._alfa = d } // o retângulo do cômodo, em coordenadas da casa
    } else {
      const p = C.pecas[n - 1], [x0, y0, z0, x1, y1, z1] = p.bb, [rx, ry, rw, rh] = I.retTela(OL, x0, y0, z0, x1, y1, z1, 3), Fp = I.Folha(rx, ry, rw, rh);
      I.usar(Fp, OL, 0); p.pinta();
      const cv = I.assar(Fp, [C.luzes], C.amb, { degrau: 5 }), ap = I.aparar(cv, rx, ry);
      p.cv = ap.cv; p.x = C.g[0] - OL[0] + ap.x; p.y = C.g[1] - OL[1] + ap.y;
      const d = p.cv.getContext('2d').getImageData(0, 0, p.cv.width, p.cv.height).data, a = new Uint8Array(d.length >> 2);
      for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
      p.alfa = a; // só a transparência, para o toque
    }
    C._passo = n + 1;
    if (n < C.pecas.length) return false;
    C.casca = C._casca; C.pecas = ordenar(C.pecas); C.pronta = true; return true;
  }
  function assarCaixa(C) { while (!assarPasso(C)); return C; }
  // a ordem de pintar os móveis: quem está atrás (no espaço) vem antes, quando os desenhos se cruzam na tela
  const antes = (A, B) => { const [ax0, ay0, , ax1, ay1] = A.bb, [bx0, by0, , bx1, by1] = B.bb;
    if (ax1 <= bx0 + .01 || ay1 <= by0 + .01) return true; if (bx1 <= ax0 + .01 || by1 <= ay0 + .01) return false; return ax0 + ax1 + ay0 + ay1 < bx0 + bx1 + by0 + by1 };
  const cruzam = (A, B) => A.x < B.x + B.cv.width && B.x < A.x + A.cv.width && A.y < B.y + B.cv.height && B.y < A.y + A.cv.height;
  function ordenar(ps) {
    const resto = ps.slice(), saida = [];
    while (resto.length) { let k = resto.findIndex(a => !resto.some(b => b !== a && cruzam(a, b) && antes(b, a))); if (k < 0) k = 0; saida.push(resto.splice(k, 1)[0]) }
    return saida;
  }
  // de tela (da casa) para o chão da caixa, e de volta
  const naTela = (C, wx, wy, z = 0) => [C.g[0] + wx - wy, C.g[1] + (wx + wy) / 2 - z];
  const noChao = (C, sx, sy) => { const X0 = sx - C.g[0], Y0 = sy - C.g[1]; return [Y0 + X0 / 2, Y0 - X0 / 2] };
  // onde a boneca pode pisar: o chão da caixa, longe das paredes e dos móveis
  const FOLGA = 6;
  function livre(C, wx, wy) {
    if (wx < 9 || wy < 9 || wx > X - 4 || wy > Y - 4) return false;
    if (C.id === 'quarto' && wx >= FURO.x0 - 4 && wy >= FURO.y0 - 4 && wy < FURO.y1 + 4) return false;
    return !C.pecas.some(p => p.fp && wx > p.fp[0] - FOLGA && wx < p.fp[2] + FOLGA && wy > p.fp[1] - FOLGA && wy < p.fp[3] + FOLGA);
  }

  /* ---------------- a camada da noite: azul-noite #0b1230 a ~40% (multiplicar), com poças de luz quente e de lua ----------------
     em faixas com pontilhado 2×2 na costura, recortada pela silhueta do cômodo (fora dele não tinge nada) */
  const NOITE = [157, 160, 172], CLARA = { q: [255, 244, 222], l: [222, 234, 255] }, BAY = [0, .5, .75, .25];
  function mapaLuz(C) {
    if (C.luz) return C.luz;
    const k = C.casca, w = k.cv.width, h = k.cv.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), im = g.createImageData(w, h), o = im.data, al = C._alfa || k.cv.getContext('2d').getImageData(0, 0, w, h).data;
    const ps = (C.pocas || []).map(([x, y, z, R, tipo]) => { const [fx, fy] = naTela(C, x, y, 0), [sx, sy] = naTela(C, x, y, z); return { fx: fx - k.x, fy: fy - k.y, sx: sx - k.x, sy: sy - k.y, R, tipo } });
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const j = (y * w + x) * 4; if (!al[j + 3]) continue;
      let I = 0, tipo = 'q';
      for (const P of ps) { const de = Math.hypot((x - P.fx) / (P.R * 1.414), (y - P.fy) / (P.R * .707)), ds = Math.hypot(x - P.sx, y - P.sy) / (P.R * .9), v = 1 - Math.min(de, ds); if (v > I) { I = v; tipo = P.tipo } }
      const t = Math.max(0, I) * 3.3 + (BAY[(y & 1) * 2 + (x & 1)] - .375) * .7, n = Math.max(0, Math.min(3, Math.floor(t))) / 3, cl = CLARA[tipo];
      o[j] = NOITE[0] + (cl[0] - NOITE[0]) * n; o[j + 1] = NOITE[1] + (cl[1] - NOITE[1]) * n; o[j + 2] = NOITE[2] + (cl[2] - NOITE[2]) * n; o[j + 3] = 255;
    }
    g.putImageData(im, 0, 0); C.luz = cv; return cv;
  }
  // quanto de noite há num ponto do chão (para tingir quem anda ali com a mesma cor da camada)
  function noiteEm(C, wx, wy, z = 0) {
    let I = 0, tipo = 'q'; const [px, py] = naTela(C, wx, wy, z + 30);
    (C.pocas || []).forEach(([x, y, zz, R, tp]) => { const [fx, fy] = naTela(C, x, y, 0), [sx, sy] = naTela(C, x, y, zz), de = Math.hypot((px - fx) / (R * 1.414), (py + 30 - fy) / (R * .707)), ds = Math.hypot(px - sx, py - sy) / (R * .9), v = 1 - Math.min(de, ds); if (v > I) { I = v; tipo = tp } });
    const n = Math.max(0, Math.min(3, Math.floor(Math.max(0, I) * 3.3))) / 3, cl = CLARA[tipo];
    return NOITE.map((v, i) => (v + (cl[i] - v) * n) / 255);
  }

  /* ---------------- o que está vivo: fogo, chamas das velas, ponteiros e pêndulo ---------------- */
  const FW = 28, FH = 34, NQ = 6;
  const CORES_F = ['#6a1a08', '#a8401a', '#e07a2a', '#ffb85a', '#ffd27a', '#fff6d8'];
  const LINGUAS_DEF = [[.44, 22, 5, 0, -2], [.64, 15, 4, 3, 2.5], [.28, 9, 3.6, 1, -1.5], [.22, 5, 2.4, 4, -.5], [.8, 7, 3, 4, 1.5]];
  function labareda(f, ciclo) {
    const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH; const g = cv.getContext('2d'), base = FH - 7, calor = new Float32Array(FW * FH);
    const ponha = (x, y, v) => { if (x < 0 || x >= FW || y < 0 || y >= FH) return; const i = y * FW + x; if (v > calor[i]) calor[i] = v };
    LINGUAS_DEF.forEach(([px, h, w, fase, inc], k) => {
      const ph = ((f + fase + ciclo * 2) % NQ) / NQ, hh = h * (.78 + .22 * Math.sin(ph * Math.PI * 2)), lean = inc * (1 + .3 * Math.sin(ph * Math.PI * 2 + 1)) * (ciclo ? -1 : 1) * .7, cx = px * FW + ((f + k) % 3 === 0 ? .5 : 0);
      for (let y = 0; y < hh + 1; y++) { const k2 = y / hh, wy = Math.max(.5, w * (1 - k2 ** 1.25)), c0 = cx + lean * k2 * k2; for (let x = Math.floor(c0 - wy - 1); x <= Math.ceil(c0 + wy + 1); x++) { const d = Math.abs(x + .5 - c0) / wy; if (d < 1) ponha(x, base - y, (1 - d) * (1 - k2 * .75)) } }
      const solta = (f + fase + ciclo * 2) % NQ; if (h > 12 && solta >= 3) { const y = Math.round(base - hh - 3 - (solta - 3) * 2), x = Math.round(cx + lean); ponha(x, y, solta === 5 ? .12 : .3) }
    });
    for (let x = 0; x < FW; x++) { const u = Math.abs(x + .5 - FW / 2) / (FW / 2); if (u > .85) continue; for (let y = 0; y < 2; y++) ponha(x, base - y, Math.max(0, (1 - u * u) * .32 - y * .14)) }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const v = calor[y * FW + x]; if (v <= .02) continue; const alto = base - y, t = v > .62 && alto < 10 ? 5 : v > .5 ? 4 : v > .36 ? 3 : v > .22 ? 2 : v > .1 ? 1 : 0; if (t === 0 && (alto > 2 || (x + y) % 2)) continue; g.fillStyle = CORES_F[t]; g.fillRect(x, y, 1, 1) }
    const tora = (xa, xb, y0, inc, claro) => { for (let x = xa; x < xb; x++) { const y = y0 + Math.round((x - xa) * inc); g.fillStyle = '#07090f'; g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 3, 1, 1); g.fillStyle = claro ? '#4a2a16' : '#3a2010'; g.fillRect(x, y, 1, 3); g.fillStyle = (x % 4 === 0) ? '#e07a2a' : claro ? '#6a3c1e' : '#55301a'; g.fillRect(x, y, 1, 1) } };
    tora(3, FW - 8, base + 2, -.12, false); tora(8, FW - 2, base, .1, true);
    return cv;
  }
  let LINGUAS = null; const fogo = { f: 0, ciclo: 0, t: 0 };
  const HALO = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 48; const g = cv.getContext('2d'); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x + .5 - 24, y + .5 - 24) / 24; if (d >= 1) continue; const a = d < .25 ? .16 : d < .5 ? .1 : d < .75 ? .05 : .02; if (d >= .5 && (x + y) % 2) continue; g.fillStyle = `rgba(255,190,110,${a})`; g.fillRect(x, y, 1, 1) } return cv })();
  function chama(ctx, x, top, q) {
    ctx.fillStyle = '#ffb85a'; ctx.fillRect(x - 1 + (q === 2 ? 1 : 0), top + 1 + (q % 2), 2 + (q === 1 ? 1 : 0), 3 - (q % 2));
    ctx.fillStyle = '#ffd27a'; ctx.fillRect(x + (q > 1 ? 0 : -1) + (q === 3 ? 1 : 0), top + (q === 3 ? 1 : 0), 1, 2);
    ctx.fillStyle = '#fff6d8'; ctx.fillRect(x - (q > 1 ? 1 : 0), top + 2, 1, 2);
  }
  // cada chama: [caixa, peça dona, x, y, z do pavio]
  const CHAMAS = [['sala', 'lareira', 9, 50, 74], ['sala', 'lareira', 9, 102, 74], ['sala', 'lareira', 9, 54, 71], ['sala', 'mesinha', 73, 84, 41], ['sala', 'mesinha', 78, 84, 43], ['sala', 'mesinha', 83, 84, 41],
    ['sala', 'candelabro', 138, 64, 64], ['sala', 'candelabro', 144, 64, 66], ['sala', 'candelabro', 150, 64, 64],
    ['oficina', 'mesa', 80, 70, 43], ['oficina', 'atril', 131, 46, 55], ['quarto', 'criado', 10, 34, 37], ['quarto', 'penteadeira', 43, 6, 40], ['quarto', 'penteadeira', 77, 6, 40]];
  const tremor = CHAMAS.map(() => ({ q: 0, t: 0 }));
  function vivo(ctx, t, calmo, C, dono, ox, oy) {
    const caixaDe = id => CAIXAS.find(c => c.id === id);
    if (C.id === 'sala' && dono === 'lareira') {
      if (!LINGUAS) LINGUAS = [0, 1].map(ci => { const q = []; for (let f = 0; f < NQ; f++) q.push(labareda(f, ci)); return q });
      if (!calmo && t > fogo.t) { fogo.f++; if (fogo.f >= NQ) { fogo.f = 0; if (Math.random() < .5) fogo.ciclo = 1 - fogo.ciclo } fogo.t = t + (Math.random() < .6 ? 87 : 174) }
      const Fq = LINGUAS[calmo ? 0 : fogo.ciclo][calmo ? 0 : fogo.f];
      // a boca na face da lareira (wx = 16): o fogo fica atrás da moldura de pedra
      const cs = [[16, 62, 4], [16, 90, 4], [16, 90, 38], [16, 62, 38]].map(([a, b, c]) => naTela(C, a, b, c));
      ctx.save(); ctx.beginPath(); cs.forEach(([x, y], i) => i ? ctx.lineTo(x - ox, y - oy) : ctx.moveTo(x - ox, y - oy)); ctx.closePath(); ctx.clip();
      const [fx, fy] = naTela(C, 9, 76, 4); ctx.drawImage(Fq, Math.round(fx - ox - FW / 2), Math.round(fy - oy - FH + 4)); ctx.restore();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = calmo ? .9 : [.78, .88, 1, .94, .84, .74][fogo.f % 6]; // o brilho anda na batida do fogo
      ctx.drawImage(HALO, Math.round(fx - ox - 24), Math.round(fy - oy - 40)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    if (C.id === 'sala' && dono === 'lareira') {
      const agora = new Date(), mn = agora.getMinutes(), hr = agora.getHours() % 12 + mn / 60, [cx, cy] = naTela(C, 20.51, 76.6, 72.4);
      const ponteiro = (ang, n, c) => { ctx.fillStyle = c; for (let k = 1; k <= n; k++) { const u = Math.sin(ang) * k, v = Math.cos(ang) * k; ctx.fillRect(Math.floor(cx - ox + u), Math.floor(cy - oy - u / 2 - v), 1, 1) } };
      ponteiro(hr / 12 * Math.PI * 2, 2, '#07090f'); ponteiro(mn / 60 * Math.PI * 2, 3, '#07090f');
    }
    CHAMAS.forEach(([cid, pid, x, y, z], i) => {
      if (cid !== C.id || pid !== dono) return; const tr = tremor[i];
      if (!calmo && t > tr.t) { tr.q = Math.random() < .6 ? 0 : 1 + Math.floor(Math.random() * 3); tr.t = t + 87 * (2 + Math.floor(Math.random() * 5)) }
      const [sx, sy] = naTela(C, x, y, z), px = Math.floor(sx - ox), py = Math.floor(sy - oy);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .45; ctx.drawImage(HALO, px - 24, py - 26); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      chama(ctx, px, py - 4, calmo ? 0 : tr.q);
    });
  }

  window.CASA_ISO = { W, H: HH, CAIXAS, X, Y, ALTURA: H, assarCaixa, assarPasso, naTela, noChao, livre, vivo, mapaLuz, noiteEm, ESPELHO, FURO, PASSAGEM_S, PASSAGEM_O, ESC_S, OURO };
})();
