/* DEVO v3 · O Retorno à Catedral (Rup, Guia 3): a carta em casa, a calçada com os portões fechados, Cerise, Bruce e o Erick.
   Falas em retorno-dados.js. O servidor guarda até onde se chegou (lib/devo/cerise-server.ts): sair no meio volta ao começo do pedaço.
   Artes: retorno/rua, aberto (os portões abertos, 188×220 em 386,336), bruce (7 quadros de 128×136: frente, lados e o andar para a esquerda),
   cerise-poses (a arma, o chapéu; 112×96), placa e carta. */
window.RETORNO = (() => {
  const { calmo, SOM } = SIS, T = window.RETORNO_TXT, A = '/v3/quarto/retorno/', lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = k => k * k * (3 - 2 * k);
  const $ = (s, r = document) => r.querySelector(s), cel = () => innerWidth <= 760, deitado = () => innerWidth >= 600 && innerHeight <= 560, agora = () => performance.now();
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), sexo = t => t.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (m, o, a) => PONTE.d.genero === 'a' ? a : o);
  const IMGS = {}, imagem = n => IMGS[n] || (IMGS[n] = Object.assign(new Image(), { onload: () => window.QUARTO && QUARTO.acorda(), src: A + n + '.webp' })), pronta = i => i.complete && i.naturalWidth > 0;

  /* ---------- em que pé está ---------- */
  let R = null, ate = 0;
  const recebe = r => { if (r) { R = r; ate = performance.now() + (r.abreMs || 0) } };
  const est = () => R || {}, fase = () => R ? R.fase === 'fechada' && performance.now() >= ate ? 'carta' : R.fase : '', livre = () => fase() === 'fim';
  const servidor = async c => { const r = await PONTE.catedral({ op: 'retorno', ...c }).catch(() => ({ ok: false })); if (r.ok) recebe(r.retorno); return r };
  const guarda = async c => { for (const s of [0, 1500, 4000]) { if (s) await new Promise(ok => setTimeout(ok, s)); const r = await servidor(c); if (r.ok) return r } SIS.falha('A cena não foi salva. Confira a conexão.'); return null };

  /* ---------- sons, sintetizados no áudio do Sistema ---------- */
  const som = (() => {
    let nb = null; const ac = () => { const c = SOM.ligado ? SOM.ctx() : null; return c && c.state === 'running' ? c : null };
    const ruido = (t, dur, f0, f1, vol, tipo = 'bandpass', q = .9) => { const a = ac(); if (!a) return; if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), K = a.currentTime + t; s.buffer = nb; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, K); f.frequency.exponentialRampToValueAtTime(f1, K + dur); v.gain.setValueAtTime(.0001, K); v.gain.linearRampToValueAtTime(vol, K + .008); v.gain.exponentialRampToValueAtTime(.0001, K + dur); s.connect(f).connect(v).connect(a.destination); s.start(K); s.stop(K + dur + .05) };
    const nota = (t, dur, f0, f1, vol, tipo = 'sine') => { const a = ac(); if (!a) return; const o = a.createOscillator(), v = a.createGain(), K = a.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f0, K); o.frequency.exponentialRampToValueAtTime(f1, K + dur); v.gain.setValueAtTime(.0001, K); v.gain.linearRampToValueAtTime(vol, K + .006); v.gain.exponentialRampToValueAtTime(.0001, K + dur); o.connect(v).connect(a.destination); o.start(K); o.stop(K + dur + .05) };
    return {
      salto() { nota(0, .045, 1450, 620, .06, 'triangle'); ruido(0, .03, 3200, 1500, .07); nota(.055, .04, 420, 260, .03, 'triangle') },
      pesado() { nota(0, .16, 95, 48, .16); ruido(0, .09, 420, 160, .07, 'lowpass') },
      cao() { ruido(0, .025, 4200, 2600, .17); nota(0, .05, 980, 520, .1, 'square'); ruido(.1, .035, 2600, 1300, .2); nota(.1, .09, 520, 210, .13, 'triangle') },
      sopro() { ruido(0, 1.5, 700, 260, .035, 'bandpass', .5) },
      portao() { for (const [t, f] of [[0, 210], [.5, 260], [1.1, 190]]) { nota(t, .7, f, f * 1.5, .022, 'sawtooth'); ruido(t, .6, 1500, 2300, .016, 'bandpass', 9) } nota(1.9, .4, 88, 44, .2); ruido(1.9, .2, 500, 180, .1, 'lowpass') },
      cadeado() { ruido(0, .05, 3000, 1600, .13); nota(0, .06, 700, 400, .07, 'triangle'); for (let i = 0; i < 6; i++) ruido(.16 + i * .07, .05, 2600 - i * 180, 1700, .05, 'bandpass', 4) },
      papel() { ruido(0, .22, 1700, 3600, .05); ruido(.16, .2, 2800, 1200, .035) },
    };
  })();

  /* ---------- o papel: a carta e a placa, para ler com calma ---------- */
  function papel(qual) {
    return new Promise(ok => {
      const v = document.createElement('div'), eh = qual === 'carta', c = eh && T.carta(PONTE.d.nome), antes = document.activeElement; v.className = `veu veu-q rt-veu rt-${qual}`;
      v.innerHTML = eh
        ? `<section class="rt-folha" role="dialog" aria-modal="true" aria-label="Carta da Ordem Ortodoxa" tabindex="-1"><div class="rt-tx"><p class="rt-abre">${esc(sexo(c.abre))}</p>${c.corpo.map(t => `<p>${esc(t)}</p>`).join('')}<p class="rt-ass">${esc(c.ass)}</p></div></section><button type="button" class="rt-ok">Fechar a carta</button>`
        : `<section class="rt-grade" role="dialog" aria-modal="true" aria-label="Placa de papelão nas grades do portão" tabindex="-1"><p>${esc(T.PLACA)}</p></section><button type="button" class="rt-ok">Continuar</button>`;
      const fundo = new Image(); fundo.src = A + qual + '.webp';
      fundo.decode().catch(() => {}).then(() => {
        document.body.append(v); document.body.classList.add('janela'); const fora = ['#palco', '.barra-q', '#ctl', '#atalhos', '#marcas'].map(s => $(s)).filter(e => e && !e.inert); fora.forEach(e => { e.inert = true });
        som.papel(); void v.offsetWidth; v.classList.add('on'); const t0 = agora(), b = $('.rt-ok', v); let f = false;
        const fecha = () => { if (f || agora() - t0 < 450) return; f = true; solta(); document.removeEventListener('keydown', tecla, true); v.classList.remove('on'); som.papel(); setTimeout(() => { v.remove(); document.body.classList.remove('janela'); fora.forEach(e => { e.inert = false }); if (antes && antes.isConnected) antes.focus({ preventScroll: true }); ok() }, calmo.matches ? 0 : 260) };
        const tecla = e => { if (['Escape', 'Enter', ' ', 'e', 'E'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) fecha() } else if (e.key === 'Tab') { e.preventDefault(); b.focus() } };
        const solta = SIS.camada(() => { f || fecha(); if (!f) { f = true; document.removeEventListener('keydown', tecla, true); v.remove(); document.body.classList.remove('janela'); fora.forEach(e => { e.inert = false }); ok() } });
        document.addEventListener('keydown', tecla, true); v.onclick = fecha; b.focus({ preventScroll: true });
      });
    });
  }
  const leCarta = async () => { await papel('carta'); if (fase() === 'carta' && !est().leu) { R = { ...R, leu: true }; servidor({ passo: 'leu' }) } };

  /* ---------- em casa: o envelope no chão, perto da porta ---------- */
  const ENV = [108, 219];
  const naSala = () => fase() === 'carta';
  function ajusta(O) { if (naSala()) O.carta = { rot: 'Carta', n: 'a carta', acao: 'Ler', verbo: 'ler', ir: 'Ler a carta que chegou', marca: false, pega: async chegou => { QUARTO.trava(true); await leCarta(); QUARTO.trava(false); QUARTO.acorda() }, zona: [ENV[0] - 26, ENV[1] - 10, ENV[0] + 28, ENV[1] + 12], olha: 1, alvo: [ENV[0] + 20, ENV[1] + 2], caixa: [ENV[0] - 12, ENV[1] - 9, ENV[0] + 12, ENV[1] + 7], ancora: [ENV[0], ENV[1] - 12] } }
  function envelope(g, t, vivo) {
    if (!naSala()) return; const [x, y] = [ENV[0] - 11, ENV[1] - 7], p = (c, l) => { g.fillStyle = c; for (const [i, j, w, h = 1] of l) g.fillRect(x + i, y + j, w, h) };
    p('rgba(0,0,0,.38)', [[1, 14, 22, 2]]); p('#22160f', [[0, 0, 22, 14]]); p('#e6d6b0', [[1, 1, 20, 12]]); p('#f6ebcd', [[1, 1, 20, 1], [1, 2, 1, 10]]); p('#c4ae80', [[1, 12, 20, 1], [20, 2, 1, 11]]);
    p('#a98f62', Array.from({ length: 8 }, (_, i) => [2 + i, 2 + i * .8 | 0, 1]).concat(Array.from({ length: 8 }, (_, i) => [19 - i, 2 + i * .8 | 0, 1]))); p('#d3c094', Array.from({ length: 6 }, (_, i) => [3 + i, 11 - i * .7 | 0, 1]).concat(Array.from({ length: 6 }, (_, i) => [18 - i, 11 - i * .7 | 0, 1])));
    p('#4d0d10', [[8, 5, 6, 6], [9, 4, 4, 8]]); p('#a3262a', [[9, 5, 4, 5], [8, 6, 6, 3]]); p('#d85a52', [[9, 5, 2, 1]]); p('#4d0d10', [[10, 6, 2, 4], [9, 7, 4, 1]]);
    if (!est().leu && vivo) { const k = (t % 2600) / 2600; if (k < .2) { g.fillStyle = '#fff6da'; const X = x + 2 + Math.round(k * 90); g.fillRect(X, y + 1, 2, 2); g.fillRect(X - 1, y + 3, 2, 2) } }
  }

  /* ---------- quem quer entrar na Catedral ---------- */
  const nega = () => T.NAO;   // enquanto fechada: o aviso do Sistema
  const barra = () => fase() === 'fechada', rua = () => fase() === 'carta';

  /* ---------- a calçada ---------- */
  const CHAO = 581, GX = 480, EU0 = [500, CHAO], LUGAR = { cerise: [440, CHAO], perto: [471, CHAO], erick: [556, CHAO] }, BRUCE = [92, 586];
  let alvo = null, emCena = false, pulou = false, treme = 0, bruce = null, abre = 0, abreVai = 0, arma = false, fum = [], sobe = 0, tP = 0, tF = 0, marco = 0, vao = 999, naFala = 999, tCx = 0, fig = null;
  const ator = id => QUARTO.NPC[id] && QUARTO.NPC[id].ator, mostra = (id, on) => { const n = QUARTO.NPC[id]; if (n) { n.oculto = !on; n.alfa = n.alfaAlvo = on ? 1 : 0; QUARTO.acorda() } };
  const roda = (ms, f) => new Promise(ok => { const t0 = agora(), v = () => { const k = pulou || calmo.matches ? 1 : lim((agora() - t0) / ms); f(k); QUARTO.acorda(); k < 1 && emCena ? requestAnimationFrame(v) : ok() }; v() }), pausa = ms => roda(ms, () => {}), toca = (n, ...a) => { if (!pulou) som[n](...a) };
  const poe = (id, x, y, dir) => { const a = ator(id); if (!a) return; if (a.para) a.para(); a.x = x; a.y = y; a.olha(dir); QUARTO.acorda() };
  // anda com o som do próprio passo: o salto dela, o sapato do Bruce
  async function anda(id, pts, vira) { const a = ator(id); if (!a) return; if (pulou || calmo.matches) { const [x, y] = pts[pts.length - 1]; poe(id, x, y, vira); return } const p = a.anda(pts, { vira }); let u = a.col; const s = setInterval(() => { if (a.col !== u) { u = a.col; if (id === 'cerise' && (u === 0 || u === 2)) som.salto() } }, 40); await p; clearInterval(s) }
  // o cano vai à barriga de quem joga, na altura de cada estatura
  const pose = m => g => { const n = m || ({ media: 2, baixa: 3 })[QUARTO.EU.ap?.altura] || 0, i = imagem('cerise-poses'); if (pronta(i)) g.drawImage(i, n * 112, 0, 112, 96, -16, 0, 112, 96) };
  const veste = n => { const a = ator('cerise'); if (a) { a.pose = n == null ? null : pose(n); QUARTO.acorda() } }, olhaEu = d => { QUARTO.P.r = d; QUARTO.cola() };
  const entre = (a, b) => [(a[0] + b[0]) / 2, CHAO - 58];

  /* a figura dela, inteira, enquanto é descrita: a primeira vez que se vê quem é */
  function figura(on) {
    if (!on) { if (fig) { const f = fig; fig = null; f.classList.remove('on'); setTimeout(() => f.remove(), calmo.matches ? 0 : 420) } return Promise.resolve() } if (fig) return Promise.resolve();
    const f = fig = document.createElement('div'); f.className = 'rt-fig'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = '<i></i><img alt="" src="/v3/gente/cerise-inteiro.webp">'; const i = $('img', f);
    return i.decode().catch(() => {}).then(() => { if (fig !== f || !emCena) return; (cel() ? $('#palco') : $('#mundo')).insertBefore(f, $('.conversa')); mede(); void f.offsetWidth; f.classList.add('on') });
  }
  function mede() { if (!fig || !fig.isConnected) return; const jan = $('.conversa .cv-jan'), F = fig.getBoundingClientRect(), k = F.height / fig.clientHeight || 1, chao = jan ? (jan.getBoundingClientRect().top - F.top) / k : fig.clientHeight - 170, topo = cel() ? 52 : 18, i = $('img', fig); i.style.top = topo + 'px'; i.style.height = Math.max(160, Math.min(chao - topo - 10, fig.clientHeight * .86)) + 'px' }
  addEventListener('resize', mede);

  const PALCO = {
    async surge() { poe('cerise', GX - 210, CHAO, 2); mostra('cerise', true); alvo = [GX - 60, CHAO - 58, .97]; olhaEu(1); await anda('cerise', [[GX - 140, CHAO]], 2) },
    async figura() { const a = ator('cerise'); if (a && a.rota) a.conclui(); await figura(true) },
    async para() { figura(false); alvo = [...entre(LUGAR.cerise, EU0), .95]; await anda('cerise', [LUGAR.cerise], 2) },
    async bruce() { bruce = { x: BRUCE[0], y: BRUCE[1], q: 2, fuma: 0 }; alvo = [BRUCE[0] + (cel() ? 6 : 60), CHAO - (cel() ? 62 : 70), .965]; await pausa(1500) },
    async fumaca() { bruce.fuma = agora(); toca('sopro'); await pausa(600) },
    async volta() { alvo = [...entre(LUGAR.cerise, EU0), .93]; await pausa(500) },
    async perto() { alvo = [(LUGAR.perto[0] + EU0[0]) / 2, CHAO - 58, .94]; await anda('cerise', [LUGAR.perto], 2) },
    async arma() { await pausa(160); arma = true; veste(0); toca('cao'); treme = 1; if (navigator.vibrate && !pulou) try { navigator.vibrate(40) } catch {} await pausa(260) },
    async voz() { mostra('erick', false); treme = .6; await pausa(200) },
    async vira() { poe('erick', GX + 190, CHAO, 1); mostra('erick', true); alvo = [(LUGAR.perto[0] + LUGAR.erick[0]) / 2 + 8, CHAO - 58, .955]; olhaEu(2); await anda('erick', [LUGAR.erick], 1) },
    async guarda() { arma = false; veste(null); const a = ator('cerise'); if (a) a.olha(2); olhaEu(1); await pausa(200) },
    async encara() { const a = ator('cerise'); if (a) a.olha(0); await pausa(520); if (a) a.olha(2); olhaEu(1); await pausa(160) },
    async chapeu() { veste(1); await pausa(900) },
    async vaiEmbora() {
      veste(null); const a = ator('cerise'); alvo = [GX - 70, CHAO - 58, .965]; olhaEu(1); if (bruce) bruce.q = 1;
      const ela = anda('cerise', [[GX - 260, CHAO + 4]], 1); await pausa(900); const x0 = bruce ? bruce.x : 0; let u = -1;
      const ele = bruce ? roda(3000, k => { bruce.x = x0 - 190 * k; const q = Math.floor(k * 16) % 4; bruce.q = 3 + q; if (q !== u) { u = q; if (q % 2 === 0) toca('pesado') } }) : 0; await Promise.all([ela, ele]); bruce = null; if (a) mostra('cerise', false);
    },
    async sos() { const a = ator('cerise'); if (a && a.rota) a.conclui(); mostra('cerise', false); bruce = null; alvo = [...entre(EU0, LUGAR.erick), .95]; olhaEu(2); const e = ator('erick'); if (e) e.olha(1); await pausa(400) },
    async portoes() {
      const e = ator('erick'), n = QUARTO.NPC.erick; alvo = [GX, CHAO - 92, .955]; roda(900, k => { sobe = 46 * suave(k) }); await anda('erick', [[GX + 30, CHAO - 10], [GX, CHAO - 14]], 3); olhaEu(3); toca('cadeado'); await pausa(420); toca('portao'); await roda(1900, k => { abre = suave(k) }); abre = 1;
      if (e) { const ida = anda('erick', [[GX, 520], [GX, 478]], 3); await pausa(900); await roda(900, k => { if (n) n.alfa = n.alfaAlvo = 1 - k }); await ida; mostra('erick', false) }
    },
    salva() { guarda({ passo: 'fim' }) },
  };
  // o palco de quem volta no meio: cada um já no seu lugar
  function monta(m) {
    const P = QUARTO.P; [P.x, P.y] = EU0; P.rota = null; P.auto = false; arma = false; bruce = null; abre = 0; veste(null); mostra('cerise', false); mostra('erick', false); figura(false);
    if (m > 0) { bruce = { x: BRUCE[0], y: BRUCE[1], q: 2, fuma: 0 }; poe('cerise', ...(m === 1 ? LUGAR.cerise : LUGAR.perto), 2); mostra('cerise', true); alvo = [...entre(LUGAR.cerise, EU0), .95]; if (m === 2) { arma = true; veste(0) } if (m === 3) { arma = false; veste(null); poe('erick', ...LUGAR.erick, 1); mostra('erick', true) } }
    olhaEu(m > 0 ? 1 : 3); QUARTO.corta();
  }
  const foco = (VW, VH, ES) => {
    const tr = treme && !calmo.matches ? Math.sin(agora() / 17) * 2.2 * treme : 0, pe = document.body.classList.contains('conversa-pe');
    if (!alvo) return { x: GX - VW / 2, y: Math.max(0, CHAO - VH * .74 - sobe), v: sobe ? .5 : .96 };
    // em pé, a caixa cresce com a fala e com as respostas: a cena sobe junto e ninguém fica atrás dela
    if (agora() - tCx > 150) { tCx = agora(); const cx = $('.conversa .cv-jan'), m = $('#mundo'); naFala = cx ? (cx.getBoundingClientRect().top - m.getBoundingClientRect().top) / ES : VH; vao = Math.min(vao, naFala); mede() }
    // os pés (e mais um palmo) ficam acima da caixa
    const altura = CHAO - alvo[1], pes = Math.min(VH * (deitado() ? .78 : .7), Math.max(104, vao - 12));
    return { x: alvo[0] - VW / 2 + tr, y: Math.max(0, alvo[1] + altura - pes - sobe), v: treme ? .5 : alvo[2], sobra: Math.max(0, VH - vao) };
  };
  function pintaBruce(g, t, vivo, DT) {
    if (bruce) { const i = imagem('bruce'), x = Math.round(bruce.x), y = Math.round(bruce.y), r = vivo && bruce.q < 3 ? Math.round(Math.sin(t / 900) * .6) : 0; g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(x, y - 1, 26, 5, 0, 0, 6.283); g.fill(); if (pronta(i)) g.drawImage(i, bruce.q * 128, 0, 128, 136, x - 64, y - 133 + r, 128, 136);
      const solta = bruce.fuma && agora() - bruce.fuma < 1400; if (vivo && t - tF > (solta ? 60 : 420)) { tF = t; fum.push({ x: x + (bruce.q === 2 ? 17 : -17), y: y - 97, vx: (Math.random() - .3) * (solta ? 16 : 6), vy: -9 - Math.random() * 8, k: 0, r: solta ? 2 : 1 }) } }
    for (const p of fum) { p.x += p.vx * DT; p.y += p.vy * DT; p.k += DT / (p.r > 1 ? 2.6 : 2); } fum = fum.filter(p => p.k < 1); for (const p of fum) { g.fillStyle = `rgba(196,202,206,${(.5 * (1 - p.k)).toFixed(2)})`; const s = Math.round(p.r + p.k * 5), X = Math.round(p.x), Y = Math.round(p.y); g.fillRect(X - s, Y - (s >> 1), s * 2, s); g.fillRect(X - (s >> 1), Y - s, s, s * 2) }
  }
  let BRILHO = null;
  const lampiao = (g, t, vivo) => { if (!BRILHO) { BRILHO = document.createElement('canvas'); BRILHO.width = BRILHO.height = 120; const c = BRILHO.getContext('2d'), k = c.createRadialGradient(60, 60, 0, 60, 60, 60); k.addColorStop(0, 'rgba(255,180,90,.5)'); k.addColorStop(.5, 'rgba(255,150,60,.16)'); k.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = k; c.fillRect(0, 0, 120, 120) } g.globalCompositeOperation = 'lighter'; g.globalAlpha = vivo ? .62 + .1 * Math.sin(t / 240) + .05 * Math.sin(t / 97) : .62; g.drawImage(BRILHO, 105, 395); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' };
  COMODOS.rua = {
    k: 'Catedral', n: 'de Damasco', titulo: 'Catedral de Damasco', fora: true, oculto: true, sempre: true, saida: 'sala', saidaRot: 'A sua casa', nada: '', w: 960, h: 840, img: A + 'rua.webp', rotulo: 'A calçada da Catedral de Damasco, à noite. Os portões estão fechados.',
    borda: [20, 560, 940, 600], bloq: [], obj: {}, passo: [.07, 1500], limpo: () => true, npc: { cerise: { x: 250, y: CHAO, dir: 2, oculto: true }, erick: { x: 700, y: CHAO, dir: 1, oculto: true } },
    entradas: { fora: { pos: [GX + 130, CHAO], rota: [[GX + 20, CHAO]], dir: 3, calmo: [GX + 20, CHAO] } }, entrada: 'fora',
    escala: (w, h, c) => deitado() ? Math.max(1, Math.floor(h / 210)) : Math.max(2, Math.floor(c ? Math.min(w / 170, h / 250) : Math.min(w / 420, h / 236))), foco, prepara() { for (const n of ['aberto', 'bruce', 'cerise-poses']) imagem(n); for (const n of ['placa']) new Image().src = A + n + '.webp' },
    atras(g, t, vivo, DT) {
      const i = imagem('aberto'); if (abre > 0 && pronta(i)) { const k = abre, m = 94, w = Math.round(m * k); g.drawImage(i, m - w, 0, w * 2, 220, 386 + m - w, 336, w * 2, 220) }   // as folhas se abrem do meio para os lados
      if (!abre) { g.fillStyle = '#3a2413'; for (const [x, y, w] of [[455, 446, 7], [464, 446, 13], [479, 446, 6], [487, 446, 10], [499, 446, 8], [458, 452, 11], [471, 452, 5], [478, 452, 16], [496, 452, 8], [457, 458, 6], [465, 458, 14], [481, 458, 9], [492, 458, 13], [466, 464, 9], [477, 464, 18]]) for (let i = 0; i < w; i++) if ((i * 7 + x + y) % 5) g.fillRect(x + i, y - ((i * 3 + x) % 4 === 0 ? 1 : 0), 1, 2) }
      lampiao(g, t, vivo); pintaBruce(g, t, vivo, DT);
    },
    frente(g, t) { const dt = Math.min(.05, Math.max(0, (t - tP) / 1000)); tP = t; treme = Math.max(0, treme - dt * 3.4) },
    luz: x => ({ quente: .05 + .2 * lim(1 - Math.abs(x - 165) / 110), escuro: .1 }), sombra: () => 'rgb(70,76,88)', sair() { const s = $('.cv-sai:not([hidden])'); if (s) s.click(); else QUARTO.linkSai() }, entrou() { chega() },
  };
  async function chega() {
    emCena = true; alvo = null; vao = 999; marco = est().marco || 0; document.body.classList.add('na-rua'); const P = QUARTO.P, rota = P.rota; QUARTO.trava(true); QUARTO.guia(true); QUARTO.ligaPasso();
    for (let k = 0; k < 90 && !(QUARTO.FOLHA && QUARTO.NPC.cerise && QUARTO.NPC.cerise.folha && QUARTO.NPC.erick.folha); k++) await new Promise(ok => setTimeout(ok, 60));
    APRESENTA.prepara('cerise');
    if (!est().leu) { P.rota = null; P.auto = false; QUARTO.cola(); await leCarta() }
    if (marco) monta(marco); else { mostra('cerise', false); mostra('erick', false); P.auto = false; if (!calmo.matches) { [P.x, P.y] = [GX + 130, CHAO]; QUARTO.cola(); sobe = 400; QUARTO.corta(); await pausa(900); const desce = roda(2300, k => { sobe = 400 * (1 - suave(k)) }); await new Promise(ok => setTimeout(ok, 1500)); await Promise.all([desce, QUARTO.jogadorVai([EU0], 3)]); sobe = 0 } if (!saiu()) await papel('placa') }
    if (saiu()) return; conta();
  }
  const saiu = () => QUARTO.CID !== 'rua';
  async function conta() {
    const partes = T.roteiro(PONTE.d.nome, !!est().adulto).slice(marco), r = partes.flat(); let atual = null; pulou = false; vao = 999; if (!alvo) alvo = [GX, CHAO - 66, .96];
    QUARTO.cena(true); const N = QUARTO.NPC, EL = ANIMA.ELENCO;
    const ctx = { quem: 'cerise', nome: 'Cerise', rotulo: 'O Retorno à Catedral', roteiro: r, fim: 'Encerrar a cena', genero: PONTE.d.genero, falante: { eu: QUARTO.J, cerise: N.cerise.ator, erick: N.erick.ator }, folhas: { eu: QUARTO.FOLHA, cerise: N.cerise.folha, erick: N.erick.folha }, elenco: { eu: EL.jogador, cerise: EL.cerise, erick: EL.erick },
      aoPasso: p => { if (p.marco > marco) { marco = p.marco; R = { ...R, marco }; guarda({ passo: 'marco', marco }) } },
      palco: async id => { if (!PALCO[id]) return; if (atual) { pulou = true; for (const q of ['cerise', 'erick']) { const a = ator(q); if (a && a.rota) a.conclui() } await atual } pulou = false; if (!emCena) return; atual = Promise.resolve(PALCO[id]()).catch(e => console.error(e)); return atual },
      pronto: () => Promise.resolve(atual), adianta: () => { pulou = true; for (const q of ['cerise', 'erick']) { const a = ator(q); if (a && a.rota) a.conclui() } },
      fecha: async () => { pulou = true; for (const q of ['cerise', 'erick']) { const a = ator(q); if (a && a.rota) a.conclui() } await atual; figura(false); emCena = false; QUARTO.cena(false); document.body.classList.remove('na-rua'); ctx.completa ? acaba() : QUARTO.linkSai() } };
    CONVERSA.abre(ctx);
  }
  // os portões ficaram abertos: depois da apresentação, você entra
  async function acaba() {
    QUARTO.trava(true); QUARTO.guia(true); for (let k = 0; k < 40 && !livre(); k++) await new Promise(ok => setTimeout(ok, 150)); await APRESENTA.mostra('cerise'); alvo = [GX, CHAO - 100, .95]; emCena = true;
    if (!livre()) { emCena = false; QUARTO.linkSai(); return }   // não ficou salvo: a cena espera em casa
    await QUARTO.jogadorVai([[GX, 560], [GX, 486]], 3); emCena = false; const m = $('#mundo'); m.classList.add('troca', 'apaga'); await new Promise(ok => setTimeout(ok, calmo.matches ? 0 : 260));
    try { await QUARTO.entra('fachada') } catch { QUARTO.linkSai() } m.classList.remove('apaga'); setTimeout(() => m.classList.remove('troca'), 260);
  }
  return { recebe, fase, livre, barra, rua, nega, ajusta, envelope, leCarta, papel, som, get R() { return R }, get marco() { return marco }, PALCO, monta };
})();
