/* DEVO v3 · a lareira da Casa (notas do Rup, 27/12): o fogo se agita quando alguém chega perto; na primeira vez a pessoa
   tropeça no tapete, cai no fogo e acorda no chão da Torre do Imperador. Depois disso o fogo é passagem para as Torres.
   Tudo sai do boneco de cada jogador (a folha dele), na escala da cena. Sem fala nenhuma: só a animação e o som. */
window.QUEDA = (() => {
  const { calmo, SOM } = SIS, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = k => k * k * (3 - 2 * k);
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g] };
  const espera = ms => new Promise(ok => setTimeout(ok, ms)), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  /* ---------- ruído, para as línguas de fogo ---------- */
  let z = 77; const sorte = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const TAB = Float32Array.from({ length: 4096 }, sorte);
  function macio(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = (j & 63) << 6, q = (j + 1 & 63) << 6, m = i & 63, n = i + 1 & 63; return (TAB[p | m] * (1 - a) + TAB[p | n] * a) * (1 - b) + (TAB[q | m] * (1 - a) + TAB[q | n] * a) * b }

  /* ---------- o fogo da lareira: a mesma chama pintada na sala, solta do fundo e viva ---------- */
  const X0 = 222, Y0 = 130, LW = 34, LH = 33, BASE = 161, TONS = new Set([0xba1c06, 0xd8480a, 0xfe6001, 0xfda80c, 0xfdd645]);
  let chama = null, tijolo = null, agito = 0, forca = null, fagulhas = [], tF = 0;
  function prepara(FD, SW) {
    const [c, g] = tela(LW, LH), [f, h] = tela(LW, LH), a = g.createImageData(LW, LH), b = h.createImageData(LW, LH);
    const em = (x, y) => (y * SW + x) * 4, cor = i => FD[i] << 16 | FD[i + 1] << 8 | FD[i + 2], fogo = (x, y) => y <= BASE && x > 223 && x < 255 && TONS.has(cor(em(x, y)));
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const X = X0 + x, Y = Y0 + y, i = (y * LW + x) * 4; if (!fogo(X, Y)) continue; const k = em(X, Y);
      a.data.set([FD[k], FD[k + 1], FD[k + 2], 255], i);
      // atrás dela, o tijolo mais próximo da mesma fileira, um pouco mais escuro
      let d = 1; while (d < 30 && fogo(X - d, Y) && fogo(X + d, Y)) d++; const n = em(fogo(X - d, Y) ? X + d : X - d, Y), s = .72; b.data.set([FD[n] * s, FD[n + 1] * s, FD[n + 2] * s, 255], i);
    }
    g.putImageData(a, 0, 0); h.putImageData(b, 0, 0); chama = c; tijolo = f;
  }
  function lingua(g, t, cx, alto, larg, fase, vivo) {   // a chama, fileira por fileira: presa na lenha, solta na ponta
    const H = LH - 2, h = Math.round(H * alto), w = Math.round(LW * larg);
    for (let d = 0; d < h; d++) { const k = d / h, s = H - Math.floor(k * H), dx = vivo ? Math.round((Math.sin(t / 165 + fase - k * 4.6) * 1.9 + Math.sin(t / 92 + fase * 2 - k * 8) * .9) * k * (1 + agito * .7)) : 0; g.drawImage(chama, 0, s, LW, 1, cx - (w >> 1) + dx, BASE - d, w, 1) }
  }
  function boca(g) { g.beginPath(); g.moveTo(217, 172); g.lineTo(217, 140); g.lineTo(221, 134); g.lineTo(229, 131); g.lineTo(250, 131); g.lineTo(258, 134); g.lineTo(262, 140); g.lineTo(262, 172); g.closePath(); g.clip() }
  function fogo(g, t, vivo) {
    if (!chama) return; const P = window.QUARTO && QUARTO.P, dt = Math.min(.05, Math.max(0, (t - tF) / 1000)); tF = t;
    const d = P ? Math.hypot(P.x - 240, (P.y - 196) * 1.2) : 999, alvo = forca != null ? forca : lim(1 - (d - 26) / 46) * .95;
    agito += (alvo - agito) * (vivo ? 1 - Math.pow(.02, dt) : 1);
    g.drawImage(tijolo, X0, Y0); g.save(); boca(g);
    const s = vivo ? Math.sin(t / 236) * .035 + Math.sin(t / 91) * .02 : 0, a = Math.min(1, agito);
    if (a > .12) { lingua(g, t, 239 - 9 - Math.round(a * 2), .34 + a * .46 + s, .5 + a * .1, 2.1, vivo); lingua(g, t, 239 + 9 + Math.round(a * 2), .3 + a * .42 - s, .5 + a * .1, 4.4, vivo) }
    lingua(g, t, 239, .84 + a * .15 + s, 1 + a * .12, 0, vivo); g.restore();
    if (vivo && sorte() < dt * (.8 + agito * 16)) fagulhas.push({ x: 230 + sorte() * 18, y: 150 - sorte() * 8, vx: (sorte() - .5) * (5 + agito * 26), vy: -(12 + sorte() * 20 + agito * 14), v: 1, c: sorte() < .4 ? '#fdd645' : '#fe6001', fora: sorte() < agito * .7 });
  }
  function faiscas(g, dt) {
    for (const f of fagulhas) { f.x += (f.vx + Math.sin(f.y / 4) * 5) * dt; f.y += f.vy * dt; f.v -= dt * (f.fora ? .8 : 1.5); if (f.fora) f.vy += 26 * dt; if (f.v <= 0 || !f.fora && (f.y < 132 || f.x < 218 || f.x > 261)) continue; g.globalAlpha = lim(f.v * 1.6); g.fillStyle = f.c; g.fillRect(Math.round(f.x), Math.round(f.y), 1, f.v > .6 ? 2 : 1) }
    g.globalAlpha = 1; fagulhas = fagulhas.filter(f => f.v > 0).slice(-50);
  }
  // o clarão que a lareira joga na sala cresce com ela
  const luz = () => 1 + agito * 1.15;

  /* ---------- as poses: recortadas da folha da pessoa (80 × 96, pés na linha 94) ---------- */
  let POSE = null;
  function poses(F) {
    const q = (col, lin) => { const [c, g] = tela(80, 96); g.drawImage(F, col * 80, lin * 96, 80, 96, 0, 0, 80, 96); return [c, g] };
    const OMBRO = 46, MAO = 72, CINT = 71;
    // pernas de quem perdeu o chão: as duas solas para trás
    const solas = () => { const [c, g] = tela(80, 96); g.drawImage(F, 80, 288 + CINT, 42, 96 - CINT, 0, CINT, 42, 96 - CINT); g.drawImage(F, 240 + 42, 288 + CINT, 38, 96 - CINT, 42, CINT, 38, 96 - CINT); return c };
    const pernas = (col, lin) => { const [c, g] = tela(80, 96); g.drawImage(F, col * 80, lin * 96 + CINT, 80, 96 - CINT, 0, CINT, 80, 96 - CINT); return c };
    // o braço da pessoa, com a manga e a mão dela, endireitado: preso no ombro, abre no ângulo que a pose pede (0 = solto ao lado do corpo)
    function braco(d, dir) {
      const [b, g] = tela(8, MAO - OMBRO), o = g.createImageData(8, MAO - OMBRO);
      for (let y = 0; y < MAO - OMBRO; y++) { let x = dir ? 62 : 18; while (d[((y + OMBRO) * 80 + x) * 4 + 3] < 128 && x > 17 && x < 63) x += dir ? -1 : 1; for (let k = 0; k < 7; k++) { const s = ((y + OMBRO) * 80 + x + (dir ? -k : k)) * 4, e = (y * 8 + (dir ? 7 - k : k)) * 4; o.data.set(d.subarray(s, s + 4), e) } }
      g.putImageData(o, 0, 0); return b;
    }
    function bracos(lin, graus, baixo) {
      const [c, g] = q(4, lin), d = g.getImageData(0, 0, 80, 96).data, e = braco(d, 0), r = braco(d, 1), H = MAO - OMBRO;
      g.clearRect(20, OMBRO + 2, 13, H - 1); g.clearRect(50, OMBRO + 2, 13, H - 1); g.fillStyle = '#1b0c0c'; g.fillRect(32, OMBRO + 3, 1, H - 5); g.fillRect(50, OMBRO + 3, 1, H - 5);
      if (baixo) { g.clearRect(0, CINT, 80, 96); g.drawImage(baixo, 0, 0) }
      const [s, h] = tela(96, 96), poe = (b, x, n) => { h.save(); h.translate(x + 8, OMBRO + 4); h.rotate(n * Math.PI / 180); h.drawImage(b, -4, -3); h.restore() };
      poe(e, 34, graus[0]); poe(r, 48, -graus[1]); h.drawImage(c, 8, 0); return s;   // tela de 96: cabem os braços abertos
    }
    const s = solas(), gira = (c, n) => { const l = c.width, [r, g] = tela(96, 96); g.translate(48, 48); g.rotate(n * Math.PI / 4); g.drawImage(c, -l / 2 - (l === 80 ? 2 : 0), -56); return r };
    // sentada no chão: tronco inteiro e as pernas vindo para a frente, encurtadas
    const senta = col => { const [a] = q(col, 0), [c, g] = tela(80, 96); g.drawImage(a, 0, 0, 80, 72, 0, 17, 80, 72); for (const [x, d] of [[20, -4], [41, 4]]) { g.drawImage(a, x, 72, 21, 4, x + d, 80, 21, 4); g.drawImage(a, x, 83, 21, 12, x + d, 83, 21, 12) } return c };
    const ar = [bracos(0, [128, 78], pernas(1, 0)), bracos(0, [84, 132], pernas(3, 0))];
    POSE = { passo: q(1, 3)[0], abre: bracos(3, [104, 82], pernas(1, 3)), ergue: bracos(3, [136, 128], s), cai: [0, 1, 2, 3, 4, 5, 6, 7].map(n => gira(ar[(n >> 1) % 2], n)), deita: gira(q(6, 0)[0], 6), deitaAbre: gira(q(4, 0)[0], 6), senta: senta(4), sentaPisca: senta(6) };
  }

  /* ---------- o filme: o que cobre a cena inteira ---------- */
  let filme = null, buf = null, bg = null, im = null, tCh = -1e4;
  const FOGO = ['#2b0608', '#6a0d12', '#9e0f2a', '#e03408', '#ff4f12', '#ffb52e', '#ffe066'].map(hex), FRIO = ['#07060c', '#0f0d1c', '#1a1730', '#2b2547', '#40365f', '#6b5a86', '#a893b8'].map(hex);
  /* um campo de fogo por pixel, em faixas de cor chapada como a chama pintada. nivel: quanto da tela ele toma, de baixo para
     cima; tunel: o meio abre e as chamas correm para cima dos lados; frio: a cor vai do fogo à noite da torre */
  function campo(W, H, t, { nivel = 1, tunel = 0, frio = 0, corre = 1, cheio = false }) {
    if (!buf || buf.width !== W || buf.height !== H) { [buf, bg] = tela(W, H); im = bg.createImageData(W, H); tCh = -1e4 }
    if (t - tCh < 48) return buf; tCh = t; const d = im.data, P = FOGO.map((c, i) => c.map((v, j) => Math.round(v + (FRIO[i][j] - v) * frio))), M = Math.max(W, 220);
    for (let y = 0; y < H; y++) { const sobe = t * .001 * corre * 5.2, by = 1 - y / H;
      for (let x = 0; x < W; x++) {
        const u = (x - W / 2) / M * 2, onda = Math.sin(y / 17 + t / 190 + x / 40) * 1.1, n = macio(x / 13 + onda * .32, y / 30 + sobe) * .62 + macio(x / 5.5 + onda * .5, y / 13 + sobe * 1.7) * .38, i = (y * W + x) * 4;
        let v = tunel ? (Math.abs(u) * 1.55 - .32) * tunel + (n - .42) * 1.5 + (1 - tunel) * .9 : Math.min(.98, (nivel * 1.5 - by) * 2.1) + (n - .5) * 2.1;
        if (v <= .14 && !cheio && !tunel) { d[i + 3] = 0; continue }
        const c = P[lim(Math.floor(v * 4.4), 0, 6)]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      } }
    bg.putImageData(im, 0, 0); return buf;
  }
  const [tmp, tg] = tela(96, 96);
  // a pessoa no meio do fogo: contraluz, com um fio de brasa na borda
  function vulto(g, c, x, y, e, frio, escuro) {
    tg.globalCompositeOperation = 'copy'; tg.drawImage(c, 0, 0); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = `rgba(${frio > .5 ? '16,12,34' : '62,8,12'},${escuro})`; tg.fillRect(0, 0, 96, 96);
    const [b, h] = vulto.b ||= tela(96, 96); h.globalCompositeOperation = 'copy'; h.drawImage(c, 0, 0); h.globalCompositeOperation = 'destination-out'; h.drawImage(c, 0, -1); h.globalCompositeOperation = 'source-in'; h.fillStyle = frio > .5 ? '#a893b8' : '#ffb52e'; h.fillRect(0, 0, 96, 96); tg.drawImage(b, 0, 0); tg.globalCompositeOperation = 'source-over';
    const w = Math.round(96 * e); g.imageSmoothingEnabled = false; g.drawImage(tmp, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
  }
  function brasas(g, W, H, t, n, frio, forte) {
    for (let i = 0; i < n; i++) { const s = TAB[i * 7 & 4095], v = 40 + TAB[i * 13 & 4095] * 130, y = H - ((t / 1000 * v + s * H * 3) % (H + 24)), x = TAB[i * 29 & 4095] * W + Math.sin(t / 260 + i) * 5, l = 1 + v / 45 | 0; g.globalAlpha = forte * (.45 + s * .55); g.fillStyle = frio > .5 ? '#a893b8' : i % 3 ? '#ffb52e' : '#ffe066'; g.fillRect(x | 0, y | 0, 1, l) }
    g.globalAlpha = 1;
  }
  const palpebras = (g, W, H, k) => { if (k >= 1) return; g.fillStyle = '#050408'; const m = H * .52; for (let x = 0; x < W; x += 2) { const u = (x / W - .5) * 2, a = m * (1 - k * (1.25 - u * u * .55)); if (a > 0) { g.fillRect(x, 0, 2, Math.round(a)); g.fillRect(x, H - Math.round(a), 2, Math.round(a)) } } };

  /* ---------- os sons, feitos aqui: o tropeço, o fogo que engole, o vento da queda, o baque ---------- */
  const som = (() => {
    let nb = null; const ac = () => SOM.ligado ? SOM.ctx() : null;
    const ruido = (a, t, dur, f0, f1, vol, q = .8, tipo = 'lowpass') => { if (!nb) { nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), T = a.currentTime + t; s.buffer = nb; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + dur); v.gain.setValueAtTime(.0001, T); v.gain.exponentialRampToValueAtTime(vol, T + dur * .3); v.gain.exponentialRampToValueAtTime(.0001, T + dur); s.connect(f).connect(v).connect(a.destination); s.start(T); s.stop(T + dur + .05); return v };
    const baque = (a, t, f, vol) => { const o = a.createOscillator(), v = a.createGain(), T = a.currentTime + t; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(f * .4, T + .22); v.gain.setValueAtTime(vol, T); v.gain.exponentialRampToValueAtTime(.0001, T + .3); o.connect(v).connect(a.destination); o.start(T); o.stop(T + .32) };
    let vivos = [];
    return {
      tropeca() { const a = ac(); if (a) { baque(a, 0, 150, .16); ruido(a, .02, .16, 900, 300, .07) } },
      engole() { const a = ac(); if (a) vivos.push(ruido(a, 0, 1.15, 180, 2400, .3), ruido(a, .1, 1.2, 60, 260, .34)) },
      vento() { const a = ac(); if (a) vivos.push(ruido(a, 0, 2, 1500, 170, .2, 1.4, 'bandpass')) },
      passa() { const a = ac(); if (a) ruido(a, 0, .8, 200, 1700, .24) },
      chao() { const a = ac(); if (a) { baque(a, 0, 92, .34); ruido(a, 0, .22, 500, 120, .16) } },
      cala() { const a = SOM.ctx(false); if (a) for (const v of vivos) { v.gain.cancelScheduledValues(a.currentTime); v.gain.setTargetAtTime(0, a.currentTime, .05) } vivos = [] },
    };
  })();

  /* ---------- a cena ---------- */
  let correndo = false, pulou = false, acabouDeCair = false;
  const cobre = on => { document.body.classList.toggle('em-queda', on); for (const s of ['.barra-q', '#ctl', '#atalhos']) { const e = document.querySelector(s); if (e) e.inert = on } };
  const roda = (ms, f) => new Promise(ok => { const t0 = performance.now(), v = () => { const k = pulou ? 1 : lim((performance.now() - t0) / ms); f(k); QUARTO.acorda(); k < 1 ? requestAnimationFrame(v) : ok() }; v() });
  // a dobra do tapete, que levanta e prende o pé
  let dobra = 0;
  function tapete(g) { if (dobra <= 0) return; const h = Math.round(dobra * 6), x = 214, y = 209; g.fillStyle = 'rgba(20,2,6,.55)'; g.fillRect(x - 2, y + 1, 56, 2); for (let i = 0; i < 52; i++) { const a = Math.round(h * Math.sin((i + .5) / 52 * Math.PI)); if (a < 1) continue; g.fillStyle = '#5e0c14'; g.fillRect(x + i, y + 1 - a, 1, a); g.fillStyle = '#8f1a1c'; g.fillRect(x + i, y + 1 - a, 1, Math.ceil(a / 2)); g.fillStyle = i % 7 === 3 ? '#ffb52e' : '#d4541c'; g.fillRect(x + i, y - a, 1, 1) } }

  async function cai() {
    if (correndo) return; correndo = true; pulou = false; QUARTO.trava(true); forca = .95;
    const r = await PONTE.torre({ op: 'lareira' });
    if (!r.ok) { forca = null; correndo = false; QUARTO.trava(false); SIS.toast(r.erro); QUARTO.anuncia(PONTE.cru(r.erro)); return }
    QUARTO.EU.lareira = true; acabouDeCair = true; let falha = null; const torre = TORRE.traz('imperador', true).catch(e => { falha = e });
    const { P, J } = QUARTO, F = QUARTO.FOLHA; poses(F); cobre(true); QUARTO.anuncia('Você tropeça no tapete e cai no fogo da lareira.');
    const pula = document.createElement('button'); pula.type = 'button'; pula.className = 'queda-pula'; pula.textContent = 'Pular'; const adianta = () => { pulou = true; som.cala() }; pula.onclick = adianta;
    const tecla = e => { if (e.key === 'Tab') { e.preventDefault(); pula.focus() } else if (e.key === 'Escape') { e.preventDefault(); adianta() } }, solta = SIS.camada(adianta); document.addEventListener('keydown', tecla);
    if (!calmo.matches) { document.body.append(pula); setTimeout(() => pula.classList.add('on'), 900) }
    let nivel = 0, corpo = null, esc = 1, alto = 1, dy = 0;
    const veste = c => { corpo = c; J.pose = c && (g => { const h = Math.round(96 * esc * alto), l = Math.round(c.width * esc); g.drawImage(c, 0, 0, c.width, 96, 40 - (l >> 1), 94 - Math.round(94 * esc * alto) + dy, l, h) }) };
    if (!calmo.matches) {
      // anda até a beira do tapete, o fogo cresce, a dobra prende o pé
      P.x = 241; P.r = 3; QUARTO.cola(); const y0 = P.y;
      await roda(420, k => { P.y = y0 + (211 - y0) * suave(k); P.r = 3; P.anda = false; veste(k > .35 && k < .75 ? POSE.passo : null); QUARTO.cola(); dobra = lim((k - .6) / .3) });
      som.tropeca(); forca = 1.5; veste(POSE.abre); await roda(150, k => { dy = -Math.round(k * 2); P.y = 211 - 3 * k; QUARTO.cola() });
      await roda(210, k => { veste(k < .45 ? POSE.abre : POSE.ergue); alto = 1 - .08 * k; P.y = 208 - 6 * k; dy = -2 - Math.round(Math.sin(k * Math.PI) * 3); QUARTO.cola() });
      som.engole(); J.mergulha = true;
      const chamas = (g, t, W, H) => { if (nivel > 0) g.drawImage(campo(W, H, t, { nivel, corre: 1.25 }), 0, 0) }; filme = chamas;
      await roda(400, k => { const q = k * k; veste(POSE.ergue); alto = .92 - .38 * k; esc = 1 - .2 * q; P.y = 202 - 31 * q; dy = -Math.round(Math.sin(k * Math.PI) * 5); nivel = lim((k - .45) / .55) * .3; QUARTO.cola() });
      veste(tela(1, 1)[0]); await roda(420, k => { nivel = .3 + k * 1.15 });
    }
    // tudo é fogo: o cômodo troca por trás
    const passou = performance.now(); let est = { frio: 0, e: 1, i: 0, y: .5, esc: .5, preto: 0 };
    filme = (g, t, W, H) => {
      if (est.torre) { palpebras(g, W, H, est.olho); return }
      if (calmo.matches) { g.fillStyle = '#050408'; g.fillRect(0, 0, W, H); return }
      g.drawImage(campo(W, H, t, { tunel: est.tunel || 0, frio: est.frio, corre: 1.9, cheio: true }), 0, 0); if (est.tunel > .3) vulto(g, POSE.cai[est.i], W / 2 + Math.sin(t / 310) * 5, H * est.y, est.e, est.frio, est.esc);
      brasas(g, W, H, t, 46, est.frio, 1 - est.preto); if (est.preto) { g.fillStyle = `rgba(5,4,8,${est.preto.toFixed(2)})`; g.fillRect(0, 0, W, H) }
    };
    som.vento(); QUARTO.acorda();
    if (!calmo.matches) { await roda(260, k => { est.tunel = k; est.y = .3 + .1 * k; est.e = 1.5 }); await roda(1750, k => { est.i = Math.floor(k * 13) % 8; est.y = .4 + .14 * Math.sin(k * 2.2); est.e = 1.5 - 1.05 * suave(k); est.frio = suave(lim((k - .3) / .6)); est.esc = .38 + .42 * k; est.preto = lim((k - .72) / .28) }) } else await espera(260);
    est.preto = 1; await Promise.race([torre, espera(9000).then(() => { if (!COMODOS.torre) falha = falha || new Error('demorou') })]);
    J.mergulha = false; veste(null); dobra = 0; forca = null; agito = 0; esc = alto = 1; dy = 0;
    const encerra = () => { filme = null; J.pose = null; J.semSombra = false; solta(); document.removeEventListener('keydown', tecla); pula.remove(); cobre(false); correndo = false; som.cala() };
    if (falha || !COMODOS.torre) { console.error(falha); encerra(); QUARTO.linkSai('torres', 'O mapa das Torres'); return }   // já abriu: o mapa recebe quem caiu
    await QUARTO.entra('torre', 'queda'); QUARTO.trava(true); J.sombraLonga = true; J.pose = g => g.drawImage(POSE.deita, -5, 27); QUARTO.P.r = 0; est.torre = true; est.olho = 0; pulou = pulou && !calmo.matches; QUARTO.acorda();
    if (calmo.matches) { est.olho = 1; await espera(900) } else {
      som.chao(); await roda(520, () => {}); await roda(300, k => { est.olho = .26 * suave(k) }); await roda(230, k => { est.olho = .26 * (1 - suave(k)) }); await roda(200, () => {}); await roda(620, k => { est.olho = suave(k) }); est.olho = 1;
      await roda(420, () => {}); J.pose = g => g.drawImage(POSE.deitaAbre, -5, 27); await roda(240, () => {}); J.pose = g => g.drawImage(POSE.deita, -5, 27); await roda(120, () => {}); J.pose = g => g.drawImage(POSE.deitaAbre, -5, 27); await roda(520, () => {});
      J.sombraLonga = false; J.pose = g => g.drawImage(POSE.senta, 0, 0); QUARTO.passo(.07, 420); await roda(420, () => {}); J.pose = g => g.drawImage(POSE.sentaPisca, 0, 0); await roda(130, () => {}); J.pose = g => g.drawImage(POSE.senta, 0, 0); await roda(480, () => {});
    }
    J.sombraLonga = false; encerra(); QUARTO.P.r = 1; QUARTO.passo(.08, 480); QUARTO.cola(); QUARTO.anuncia('Você acorda no chão da Torre do Imperador.'); QUARTO.trava(false);
  }

  /* ---------- depois da primeira vez: atravessar o fogo ---------- */
  function atravessa() {
    if (correndo) return; QUARTO.trava(true); SOM.tocar('toque', .5); document.body.classList.add('janela');
    const v = document.createElement('div'); v.className = 'veu veu-q veu-t ig-rua'; v.innerHTML = `<section class="jan sis-janela queda-j" role="dialog" aria-modal="true" aria-labelledby="qdT"><header class="cab"><h2 id="qdT">Atravessar o fogo?</h2></header><p>A lareira leva às Torres de Ruptura.</p><div class="queda-pe"><button type="button" class="bt" data-k="n"><span>Ficar</span></button><button type="button" class="bt sim" data-k="s"><span>Atravessar</span></button></div></section>`;
    document.body.append(v); const J = v.firstElementChild, base = ['#palco', '.barra-q', '#ctl'].map(s => document.querySelector(s)); base.forEach(e => { e.inert = true }); SIS.abrir(J, 'abre'); const tA = performance.now(); let foi = false;
    const fecha = sim => { if (foi || performance.now() - tA < 350) return; foi = true; solta(); document.removeEventListener('keydown', tk); SIS.fechar(J, () => { v.remove(); document.body.classList.remove('janela'); base.forEach(e => { e.inert = false }); sim ? passa() : QUARTO.trava(false) }) };
    const tk = e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) return e.preventDefault(); if (e.key === 'Escape') { e.preventDefault(); fecha(false) } if (e.key === 'Tab') { const b = [...J.querySelectorAll('button')]; e.preventDefault(); b[(b.indexOf(document.activeElement) + 1) % 2].focus() } };
    const solta = SIS.camada(() => fecha(false)); document.addEventListener('keydown', tk); J.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => fecha(b.dataset.k === 's') }); v.addEventListener('pointerdown', e => { if (e.target === v) fecha(false) });
    setTimeout(() => J.querySelector('.sim').focus({ preventScroll: true }), 80);
  }
  async function passa() {   // de pé, por vontade própria: anda para dentro e o fogo se fecha atrás
    correndo = true; pulou = false; cobre(true); const { P, J } = QUARTO;
    if (!calmo.matches) {
      forca = 1.5; som.passa(); let nivel = 0; filme = (g, t, W, H) => { if (nivel > 0) g.drawImage(campo(W, H, t, { nivel, corre: 1.25 }), 0, 0) };
      const F = QUARTO.FOLHA, y0 = P.y, x0 = P.x; J.mergulha = true; let e = 1;
      await roda(620, k => { P.x = x0 + (240 - x0) * lim(k * 2); P.y = y0 + (173 - y0) * suave(k); P.r = 3; e = 1 - .42 * suave(lim((k - .35) / .65)); const col = Math.floor(k * 5) % 4; J.pose = g => { const w = Math.round(80 * e), h = Math.round(96 * e); g.drawImage(F, col * 80, 288, 80, 96, 40 - (w >> 1), 94 - Math.round(94 * e), w, h) }; nivel = lim((k - .55) / .45) * .35; QUARTO.cola() });
      J.pose = () => {}; await roda(460, k => { nivel = .35 + k * 1.2 });
    }
    PONTE.fechaCena('torres');
  }
  const lareira = () => { if (!QUARTO.EU.lareira) return cai(); if (PONTE.d.travas && PONTE.d.travas.torres) { SOM.tocar('erro', .5); SIS.toast(PONTE.d.travas.torres); QUARTO.anuncia(PONTE.cru(PONTE.d.travas.torres)); return } atravessa() };

  return { prepara, fogo, faiscas, luz, tapete, boca, lareira, get filme() { return filme }, get correndo() { return correndo }, get caiu() { return acabouDeCair }, chegou() { acabouDeCair = false }, poses, get POSE() { return POSE }, campo };
})();
