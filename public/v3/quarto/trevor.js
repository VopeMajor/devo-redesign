/* DEVO v3 · o encontro com Trevor (texto do Rup, guia 3; falas literais). Um barulho no andar de cima, ao subir a escada; quem sobe
   devagar flagra o bicho mexendo no baú. Ele foge, erra a janela e apaga; a corda está debaixo da cama; amarrado, ele fala.
   O servidor guarda até onde se chegou (casa_visitas, npc 'trevor'): sair no meio volta ao começo daquele pedaço.
   Artes: npc/trevor.webp (a folha de andar), img/trevor-poses.webp (16 poses de 112 × 96: o encontro, as caras amarrado e o carinho no baú) e img/bau-aberto.webp. */
window.TREVOR = (() => {
  const { calmo, SOM } = SIS, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = k => k * k * (3 - 2 * k);
  const estado = () => QUARTO.EU.trevor || {}, fase = () => estado().fase || '';
  const POSES = { mexe: 0, susto: 1, aponta: 2, salto: 3, vidro: 4, apagado: 5, preso: 6, presoFala: 7, liso: 8, lisoFala: 9, choque: 10, brilha: 11, sombrio: 12, sombrioFala: 13, alisa: 14 };
  const BAU = [112, 250], CHAO = [256, 177], PRESO = [214, 192], JANELA = [256, 160], ALTO = 70;
  let poses = null, bau = null, aberto = false, modo = null, emCena = false, alvo = null, treme = 0, calor = [], papeis = [], tP = 0, escondido = false, resolve = null, pulou = false, luz = null;
  const carrega = () => { if (!poses) { poses = new Image(); poses.src = '/v3/quarto/img/trevor-poses.webp'; bau = new Image(); bau.src = '/v3/quarto/img/bau-aberto.webp' } return Promise.all([poses.decode(), bau.decode()]) };
  const celula = (n, dx = 0, dy = 0, sx = 1, sy = 1) => g => { if (!poses || !poses.naturalWidth) return; const w = Math.round(112 * sx), h = Math.round(96 * sy); g.drawImage(poses, n * 112, 0, 112, 96, 40 - Math.round(w / 2) + dx, Math.round(94 - 94 * sy) + dy, w, h) };
  const passo = (lin, col, dy = 0) => g => { const n = QUARTO.NPC.trevor; if (n && n.folha) g.drawImage(n.folha, col * 80, lin * 96, 80, 96, 0, dy, 80, 96) };
  const ator = () => QUARTO.NPC.trevor && QUARTO.NPC.trevor.ator;
  const poe = (x, y, alto = 0) => { const a = ator(); if (a) { a.x = x; a.y = y; a.alto = alto; a.semSombra = alto > 46; QUARTO.acorda() } }, veste = f => { const a = ator(); if (a) { a.pose = f; QUARTO.acorda() } };

  /* ---------- sons, sintetizados no áudio do Sistema ---------- */
  const som = (() => {
    let nb = null; const ac = () => SOM.ligado ? SOM.ctx() : null;
    const ruido = (t, dur, f0, f1, vol, tipo = 'bandpass', q = .9) => { const a = ac(); if (!a) return; if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), T = a.currentTime + t; s.buffer = nb; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + dur); v.gain.setValueAtTime(.0001, T); v.gain.linearRampToValueAtTime(vol, T + Math.min(.03, dur / 4)); v.gain.exponentialRampToValueAtTime(.0001, T + dur); s.connect(f).connect(v).connect(a.destination); s.start(T, Math.random() * .5); s.stop(T + dur + .02) };
    const nota = (t, dur, f0, f1, vol, tipo = 'sine') => { const a = ac(); if (!a) return; const o = a.createOscillator(), v = a.createGain(), T = a.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + dur); v.gain.setValueAtTime(.0001, T); v.gain.linearRampToValueAtTime(vol, T + .008); v.gain.exponentialRampToValueAtTime(.0001, T + dur); o.connect(v).connect(a.destination); o.start(T); o.stop(T + dur + .02) };
    return {
      barulho() { nota(0, .2, 120, 60, .16); ruido(.02, .14, 700, 300, .07); ruido(.34, .2, 1500, 900, .05); nota(.62, .16, 150, 80, .11); ruido(.64, .12, 900, 400, .06) },
      mexe() { ruido(0, .16, 1700, 900, .045); ruido(.2, .12, 1100, 1900, .035) },
      clak() { ruido(0, .05, 2600, 1400, .13); nota(0, .1, 420, 180, .14, 'triangle'); nota(.05, .2, 130, 70, .1) },
      tampa() { nota(0, .26, 120, 48, .3); ruido(0, .12, 900, 260, .13, 'lowpass') },
      pulo() { nota(0, .2, 260, 620, .07, 'triangle') }, pe() { nota(0, .05, 240, 150, .05, 'triangle'); ruido(0, .04, 1300, 800, .03) },
      vidro() { nota(0, .24, 190, 70, .26); ruido(0, .07, 1500, 600, .16); for (const [f, v] of [[1870, .07], [2630, .045], [3390, .025]]) nota(.006, .7, f, f * .992, v) },
      desliza() { for (let i = 0; i < 5; i++) { const f = 980 - i * 90 + Math.random() * 90; nota(i * .52 + Math.random() * .1, .36, f, f * .74, .028, 'triangle'); ruido(i * .52, .34, 2600, 1900, .018, 'bandpass', 5) } },
      queda() { nota(0, .28, 110, 44, .32); ruido(0, .16, 600, 180, .12, 'lowpass'); nota(.16, .5, 2093, 2080, .035); nota(.28, .5, 1661, 1650, .025) },
      corda() { ruido(0, .3, 500, 1300, .09); ruido(.34, .24, 600, 1500, .09); ruido(.64, .16, 1800, 500, .11) },
      grilo() { for (const t of [0, .62, 1.24]) for (let i = 0; i < 4; i++) nota(t + i * .045, .035, 4300, 4200, .05) },
      brilho() { for (const [i, f] of [392, 523, 659, 784, 1046, 1318].entries()) nota(i * .16, 2.6, f, f * 1.01, .034); ruido(0, 2.6, 300, 5200, .05, 'bandpass', .6) },
      volta() { ruido(0, 1.6, 3600, 260, .045, 'bandpass', .6) },
    };
  })();

  /* ---------- movimento ---------- */
  const roda = (ms, f) => new Promise(ok => { const t0 = performance.now(), v = () => { const k = pulou || calmo.matches ? 1 : lim((performance.now() - t0) / ms); f(k); QUARTO.acorda(); k < 1 && emCena ? requestAnimationFrame(v) : ok() }; v() });
  const pausa = ms => roda(ms, () => {}), toca = (n, ...a) => { if (!pulou) som[n](...a) };
  // um pulo de um ponto a outro: agacha, sobe, estica, assenta
  async function pula(de, ate, pico, ms, n) { await roda(110, () => veste(celula(n, 0, 0, 1.08, .88))); toca('pulo'); await roda(ms, k => { poe(de[0] + (ate[0] - de[0]) * k, de[1] + (ate[1] - de[1]) * k, de[2] + (ate[2] - de[2]) * k + pico * 4 * k * (1 - k)); veste(celula(n, 0, 0, .96, k < .8 ? 1.06 : 1)) }); await roda(90, () => veste(celula(n, 0, 0, 1.1, .86))); veste(celula(n)) }
  const A = {
    barulho: () => toca('barulho'),
    clak: () => toca('clak'),
    esconde: async () => { alvo = null; await QUARTO.jogadorVai([[468, 196]], 1); escondido = true; QUARTO.acorda() },
    flagra: async () => { alvo = [122, 218, .955]; mexendo(); await pausa(1700) },
    susto: async () => { papeis = []; remexe = false; toca('pulo'); veste(celula(POSES.susto)); await roda(260, k => poe(BAU[0], BAU[1], 15 * Math.sin(k * Math.PI))); escondido = false },
    baú: async () => { await pausa(200); aberto = false; toca('tampa'); treme = 1; await pausa(180); await pula([BAU[0], BAU[1], 0], [112, 246, 32], 20, 340, POSES.susto); veste(celula(POSES.aponta)); await aponta(5) },
    desce: async () => { await pula([112, 246, 32], [160, 242, 0], 8, 300, POSES.susto); veste(passo(1, 4)); await roda(300, () => {}); await roda(2200, k => veste(celula(POSES.alisa + (Math.sin(k * 25) > 0 ? 1 : 0)))) },
    grita: async () => { veste(celula(POSES.aponta)); await aponta(7) },
    corre: async () => { alvo = [224, 160, .95]; let u = -1; const r = [[162, 242], [206, 214], [246, 184]]; for (let i = 0; i < 2; i++) await roda(360, k => { const [a, b] = [r[i], r[i + 1]]; poe(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.abs(Math.sin(k * 9.4)) * 4); const q = Math.floor(k * 6); if (q !== u) { u = q; if (q % 2) toca('pe') } veste(passo(2, q % 4)) }); veste(passo(3, 4)) },
    xinga: async () => { veste(celula(POSES.aponta)); await aponta(4) },
    // no ar, quase parado: a queda dele espera o texto chegar lá
    salta: async () => { alvo = [256, 112, .93]; veste(passo(3, 4, 3)); await pausa(160); toca('pulo'); await roda(420, k => { const e = 1 - (1 - k) ** 2; poe(246 + 7 * e, 184 - 14 * e, 30 * e); veste(celula(POSES.salto)) }); flutua() },
    colide: async () => { ar = false; const a = ator(), h = a ? a.alto : 34, x = a ? a.x : 253, y = a ? a.y : 168; await roda(150, k => { const e = k * k; poe(x + (JANELA[0] - x) * e, y + (JANELA[1] - y) * e, h + (ALTO - h) * e) }); toca('vidro'); treme = 1.6; await roda(70, () => veste(celula(POSES.vidro, 0, 0, 1.2, .84))); await roda(160, k => veste(celula(POSES.vidro, 0, 0, 1.2 - .2 * k, .84 + .16 * k))); veste(celula(POSES.vidro)) },
    desliza: async () => { toca('desliza'); await roda(4200, k => { const d = lim(k * 1.02), g = d + Math.sin(d * 31) * .012; poe(JANELA[0], JANELA[1], ALTO - 42 * g); veste(celula(POSES.vidro, 0, 0, 1, 1 + .04 * Math.sin(d * 15))) }) },
    cai: async () => { await pausa(260); await roda(300, k => { const e = k * k; poe(JANELA[0], JANELA[1] + (CHAO[1] - JANELA[1]) * e, 28 * (1 - e)); veste(celula(k < .5 ? POSES.vidro : POSES.apagado)) }); toca('queda'); treme = 1.2; await roda(90, () => veste(celula(POSES.apagado, 0, 0, 1.12, .84))); await roda(220, k => veste(celula(POSES.apagado, 0, 0, 1.12 - .12 * k, .84 + .16 * k))); veste(celula(POSES.apagado)) },
    acorda: async () => { for (let i = 0; i < 3; i++) await roda(180, k => veste(preso(Math.round(Math.sin(k * Math.PI * 2) * 1.5)))); veste(preso()) },
    esperneia: async () => { await roda(1500, k => veste(preso(Math.round(Math.sin(k * 60) * 1.6)))); veste(preso()) },
    grilo: () => toca('grilo'),
    encara: async () => { alvo = [199, 170, .95]; await pausa(300) },
    sol: async () => { toca('brilho'); acende('sol'); await pausa(2600) },
    cores: async () => { toca('volta'); acende(''); await pausa(1800) },
  };
  const aponta = n => roda(n * 150, k => veste(celula(POSES.aponta, 0, k < 1 ? -Math.round(Math.abs(Math.sin(k * n * Math.PI)) * 2) : 0)));
  let remexe = false, ar = false;
  async function mexendo() { if (remexe) return; remexe = true; let n = 0; while (remexe && emCena) { if (calmo.matches) { veste(celula(POSES.mexe)); return } if (n++ % 2) { som.mexe(); papeis.push({ x: 108 + Math.random() * 12, y: 226, vx: (Math.random() - .4) * 46, vy: -46 - Math.random() * 30, v: 1, c: Math.random() < .5 ? '#e0b06a' : '#7d2a34' }) } const l = n % 2 ? 1 : -1; const t0 = performance.now(); while (performance.now() - t0 < 230 && remexe) { const k = (performance.now() - t0) / 230; veste(celula(POSES.mexe, l * (k < .5 ? 1 : 0), Math.round(Math.sin(k * Math.PI) * 2))); await new Promise(requestAnimationFrame) } } }
  async function flutua() { if (calmo.matches) return; ar = true; const a = ator(), t0 = performance.now(), h = a.alto, x = a.x; while (ar && emCena && ator() === a) { const t = (performance.now() - t0) / 1000, e = 1 - Math.exp(-t / 5); poe(x + 2 * e, a.y, h + 15 * e); veste(celula(POSES.salto, Math.round(Math.sin(t * 1.7)), 0, 1 - .07 * e, 1 + .12 * e)); await new Promise(requestAnimationFrame) } }
  // amarrado, a cara do boneco acompanha a do retrato
  const CARA = { superior: 'liso', calmo: 'liso', duvida: 'choque', cochicho: 'liso', choque: 'choque', orgulho: 'brilha', riso: 'brilha', brilho: 'sombrio', ameaca: 'sombrio' };
  const preso = (dx = 0) => g => { const a = ator(), r = document.querySelector('.conversa .cv-retrato[data-quem="trevor"]'), c = CARA[r && (r.dataset.pose || '').replace('preso-', '')] || 'preso', fala = a && (a.col === 5 || a.col === 7); celula(fala && POSES[c + 'Fala'] || POSES[c], dx)(g) };
  function acende(m) { if (!luz) { luz = document.createElement('div'); luz.className = 'tv-luz'; luz.setAttribute('aria-hidden', 'true'); (document.getElementById('palco') || document.body).append(luz) } if (m === 'sol') { const c = QUARTO.camera(), a = ator(), r = document.getElementById('mundo').getBoundingClientRect(), p = luz.parentNode.getBoundingClientRect(); if (a) { luz.style.setProperty('--lx', Math.round((a.x - c.x) * c.ES + r.left - p.left) + 'px'); luz.style.setProperty('--ly', Math.round((a.y - 24 - c.y) * c.ES + r.top - p.top) + 'px') } } void luz.offsetWidth; luz.dataset.m = m }

  /* ---------- o que se desenha no quarto ---------- */
  function atras(g) { if (aberto && bau && bau.naturalWidth) g.drawImage(bau, 78, 189) }
  function frente(g, t, vivo) {
    const dt = Math.min(.05, Math.max(0, (t - tP) / 1000)); tP = t; treme = Math.max(0, treme - dt * 3.4);
    for (const p of papeis) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; p.v -= dt * .8; if (p.v > 0) { g.fillStyle = p.c; const l = Math.abs(Math.sin(t / 90 + p.vx)); g.fillRect(Math.round(p.x), Math.round(p.y), 4, 1 + Math.round(l * 3)) } } papeis = papeis.filter(p => p.v > 0 && p.y < 262);
    if (ator() && fase() === 'solto' && !emCena) for (let i = 0; i < 3; i++) {   // as estrelas de quem apagou
      const u = (vivo ? t / 900 : 0) + i * 2.094, x = Math.round(CHAO[0] - 13 + Math.cos(u) * 15), y = Math.round(CHAO[1] - 41 + Math.sin(u) * 4); g.fillStyle = Math.sin(u) > 0 ? '#ffe08a' : '#c98f3c'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
    }
  }
  let tCx = 0, vao = 999, agora = 999;
  const foco = (VW, VH, ES) => {
    const tr = treme && !calmo.matches ? Math.sin(performance.now() / 17) * 2.4 * treme : 0;
    if (!emCena || !alvo) return null; const pe = document.body.classList.contains('conversa-pe'), baixa = innerHeight <= 500;
    // em pé, a caixa cresce com a fala e com as respostas: a cena sobe junto e ele nunca fica atrás dela
    if (pe && performance.now() - tCx > 150) { tCx = performance.now(); const cx = document.querySelector('.conversa .cv-jan'), m = document.getElementById('mundo'); agora = cx ? (cx.getBoundingClientRect().top - m.getBoundingClientRect().top) / ES : VH; vao = Math.min(vao, agora) }
    return { x: alvo[0] - VW / 2 - (pe ? 12 : 0) + tr, y: alvo[1] - (pe ? Math.max(alvo[1] === 168 ? 62 : 46, Math.min(VH * .36, vao - 46)) : VH * (baixa ? .3 : .42)), v: treme ? .5 : alvo[2], sobra: pe ? Math.max(0, VH - agora - 6) : 0 };
  };

  /* ---------- quem está no quarto e o que dá para examinar ---------- */
  const ficha = () => {
    if (modo === 'lento') return { trevor: { x: BAU[0], y: BAU[1], dir: 3, pose: celula(POSES.mexe) } };
    if (fase() === 'solto') return { trevor: { x: CHAO[0], y: CHAO[1], dir: 0, pose: celula(POSES.apagado), bloq: [240, 168, 273, 179] } };
    if (fase() === 'preso' || fase() === 'fim') return { trevor: { x: PRESO[0], y: PRESO[1], dir: 0, pose: preso(), bloq: [201, 184, 227, 193] } };
    return {};
  };
  function ajusta(O) {
    const f = modo === 'lento' ? '' : fase();
    if (f === 'solto') {
      delete O.janela;
      O.trevor = { rot: 'Trevor', n: 'o Trevor', acao: estado().corda ? 'Prender o urso' : 'Examinar', verbo: estado().corda ? 'prender o urso' : 'examinar', ir: 'Ir até o Trevor', marca: false, pega: examina, zona: [192, 168, 234, 198], olha: 2, alvo: [213, 182], caixa: [232, 138, 281, 179], ancora: [256, 132] };
      if (!estado().corda) O.cama = { rot: 'Cama', n: 'a cama', acao: 'Olhar debaixo da cama', verbo: 'olhar debaixo da cama', ir: 'Olhar debaixo da cama', marca: false, pega: embaixo, zona: [166, 170, 192, 226], olha: 1, alvo: [176, 204], caixa: [64, 190, 160, 226], ancora: [112, 180] };
    } else if (f === 'preso' || f === 'fim') O.trevor = { rot: 'Trevor', n: 'o Trevor', acao: 'Conversar', verbo: 'conversar', ir: 'Falar com o Trevor', marca: false, pega: () => f === 'fim' ? repete() : fala(), zona: [164, 178, 198, 212], olha: 2, alvo: [180, 196], caixa: [190, 140, 240, 194], ancora: [214, 134] };
  }

  /* ---------- as conversas ---------- */
  const servidor = async c => { const r = await PONTE.trevor(c).catch(() => ({ ok: false, erro: 'Sem resposta do servidor. Confira a conexão.' })); if (r.ok) QUARTO.EU.trevor = r.trevor; return r };
  // guarda até conseguir, sem prender ninguém: se não der, avisa, e o pedaço volta a acontecer
  const guarda = async c => { for (const s of [0, 1500, 4000]) { if (s) await new Promise(ok => setTimeout(ok, s)); const r = await servidor(c); if (r.ok) return r } SIS.falha('O encontro não foi salvo. Confira a conexão.'); return null };
  function conversa(roteiro, op = {}) {
    return new Promise(ok => {
      emCena = true; pulou = false; vao = 999; let atual = null; QUARTO.cena(true); const n = QUARTO.NPC.trevor, falante = { eu: QUARTO.J }, folhas = { eu: QUARTO.FOLHA }, elenco = { eu: ANIMA.ELENCO.jogador, trevor: ANIMA.ELENCO.trevor };
      if (n) { falante.trevor = n.ator; folhas.trevor = n.folha }
      const ctx = { quem: 'trevor', nome: 'Trevor', rotulo: op.rotulo || 'Encontro com Trevor', roteiro: reparte(roteiro), leve: op.leve, fim: op.fim || 'Encerrar a cena', genero: PONTE.d.genero, falante, folhas, elenco, escolheu: op.escolheu,
        palco: async id => { if (!A[id]) return; if (atual) { pulou = true; await atual } pulou = false; if (!emCena) return; atual = Promise.resolve(A[id]()).catch(e => console.error(e)); return atual },
        pronto: () => Promise.resolve(atual), adianta: () => { pulou = true },
        fecha: async () => { pulou = true; remexe = ar = false; await atual; emCena = false; alvo = null; escondido = false; papeis = []; if (luz) acende(''); QUARTO.cena(false); ok({ completa: !!ctx.completa, saida: ctx.saida || null }) } };
      CONVERSA.abre(ctx);
    });
  }

  // 1. a escada da sala
  const R1 = [
    { p: 'Tem algum barulho vindo do... meu quarto?!', palco: 'barulho' }, { p: 'O que pode ser?' }, { p: 'Algum animal?' }, { p: 'Um guaxinim?' }, { p: 'Não, talvez um monstro ou invasor?!', palco: 'barulho' }, { p: 'O que eu faço?' },
    { esc: [
      { t: 'Ignorar. [Voltar pelo caminho até a sala e deixar isso para lá]', acao: true, resp: [{ p: 'Talvez outra hora. Isso deve passar se eu simplesmente ignorar...' }, { fim: 'ignorou' }] },
      { t: 'Checar. [Continuar o caminho até o quarto e descobrir a origem do som misterioso]', acao: true, resp: [{ n: 'Você caminha...' }, { esc: [
        { t: '[Caminhar lentamente]', acao: true, resp: [{ n: 'Você caminha lentamente, com medo e cautela, tentando não ser descobert{o|a}.' }, { fim: 'lento' }] },
        { t: '[Caminhar rapidamente]', acao: true, resp: [{ n: 'Você corre rapidamente para descobrir quem é o misterioso invasor antes que seja tarde demais.' }, { n: 'Mas, pouco antes de chegar ao quarto...' }, { n: 'Clak.', palco: 'clak' }, { fim: 'rapido' }] },
      ] }] },
    ] },
  ];
  const R1b = [{ n: 'Não há nada.' }, { n: 'Depois daquele som estranho, simplesmente não havia mais nada.' }, { n: '...' }, { j: 'Que bizarro.' }];
  // 2. o flagra
  const Q = '???', fodase = [{ g: 'Foda-se!', nome: Q, pose: 'furioso', palco: 'grita' }];
  const R2 = [
    { n: 'Ao se aproximar do guarda-roupa, você...', palco: 'esconde' }, { n: 'Tendo caminhado lentamente, foi possível se esconder do que quer que estivesse ali.' }, { n: 'E não demorou mais que cinco segundos para descobrir o que era.', palco: 'flagra' },
    { g: '[!!!]', nome: Q, pose: 'surpreso', palco: 'susto' }, { j: '[!!!]' }, { n: 'O urso também percebe você.' }, { g: 'Merda!', nome: Q, pose: 'furioso' },
    { n: 'Ele fecha o baú, pula em cima dele e aponta uma das patas na sua direção, de longe.', palco: 'baú' },
    { g: 'Você sempre foi um horrível colega de quarto! Você sequer namora, e seus únicos amigos são aqueles psicopatas da Companhia e os vagabundos da Ordem.', nome: Q, pose: 'furioso' },
    { g: 'Sua vida é uma completa desgraça, {seu fracassado|sua fracassada}!', nome: Q, pose: 'furioso' },
    { esc: ['Quem é você?', 'Do que está falando?', 'Fracassado é você!'] }, ...fodase,
    { g: 'Quem liga para o que você pensa? Você não vai me ver nunca mais, de qualquer forma. Estou dando o fora dessa espelunca!', nome: Q, pose: 'desdem' },
    { n: 'O urso de pelúcia desce do baú e alisa o objeto.', palco: 'desce' }, { g: 'Maria, eu prometo que volto para te buscar... [Cochicha.]', nome: Q, pose: 'dengo' }, { g: 'ESSA É UMA PROMESSA DO TREVOR, O DEUS TUBARÃO!!! [Grita.]', pose: 'birra', palco: 'grita' },
    { esc: ['Deus?', 'Tubarão? Não é um urso?', 'Eu mereço...'] },
    { n: 'Ele corre na direção da janela.', palco: 'corre' }, { g: 'Morre, fracassad{o|a}! Morre!', pose: 'malicia', palco: 'xinga' }, { n: 'E salta com muita determinação.', palco: 'salta' },
    { n: 'Tudo aconteceu tão rápido que não consegui ter qualquer reação.' }, { n: 'E aquela coisa em forma de ursinho de pelúcia... Não, outra coisa. Quase conseguiu completar sua fuga digna de um filme cinematográfico.' }, { n: 'Quase.' },
    { n: 'Quando Trevor colide com a janela...', palco: 'colide' }, { n: 'A cena acontece praticamente em câmera lenta. Seu corpo não consegue sequer quebrar a vidraça.' },
    { n: 'O resultado é o urso deslizando lentamente para baixo, completamente imóvel, com as quatro extremidades bem abertas, em um silêncio constrangedor após o som ridículo da colisão.', palco: 'desliza' }, { n: 'E então ele cai no chão, de costas, completamente humilhado.', palco: 'cai' },
  ];
  const MISSAO = 'Encontre uma forma de prender Trevor, o Urso Deus Tubarão de Pelúcia.';
  // 3. amarrado
  const PERG = [
    ['Quem é você?', [['Um deus. Isso não é óbvio? Já te disse. Não pergunte de novo!', 'superior']]],
    ['O que é você?', [['Hah! Você não entenderia, human{o|a}. Mas, se me soltar... Ah, eu posso te mostrar!', 'orgulho'], ['Vou acabar com essa sua cara!', 'furioso'], ['Vou te dar tanta porrada que ela talvez deixe de ser deformada!', 'furioso']]],
    ['Por que está na minha casa?', [['Isso... Eu também não sei.', 'duvida'], ['Quando acordei, já estava aqui. Divagando. Se quer saber minha opinião, acho que a culpa é da Companhia de Despertados. Um bando de trouxas que não deve ter trabalhado direito!', 'emburrado']]],
    ['Como chegou até aqui?', [['Dentro de uma caixa com o seu endereço. É tudo que sei.', 'calmo']]],
    ['Tubarão? Não deveria ser um...', [['Não um tubarão comum!', 'choque'], ['O Tubarão. O Deus Supremo de todos os tubarões, marés, sereias, tritões e demais coisas deste mundo. Trevor! Terrível Trevor! Esse é o meu nome. Chame-me assim, mortal!', 'brilho']]],
  ];
  const f = (g, pose, mais) => ({ g, pose: 'preso-' + pose, ...mais });
  const perguntas = (l, n) => n ? [{ esc: l.map(k => ({ t: PERG[k][0], resp: [...PERG[k][1].map(([t, p]) => f(t, p)), ...perguntas(l.filter(x => x !== k), n - 1)] })) }] : [];
  const DESB = t => ({ e: `Desbloqueado: ${t}`, cartao: { icone: 'destino', rot: 'Desbloqueado', grande: t } });
  const ACORDO = [
    { t: 'Como posso saber se é seguro? Não vão achar desagradável ou suspeito se eu for até lá?', resp: [f('Não seja idiota, boçal.', 'superior'), f('A Companhia é uma peça fundamental desta cidade. Todos os Records novatos acabam descobrindo onde fica sua sede, mais cedo ou mais tarde. Eles apenas não contam sobre isso de imediato para evitar que todos peçam ajuda logo no início.', 'calmo'), f('Vão pensar apenas que você se enturmou mais rápido com as pessoas da cidade.', 'superior'), f('Talvez até ganhe uns créditos.', 'orgulho')] },
    { t: 'Esse acordo não parece tão ruim. Vou considerar.', resp: [f('Considere mesmo. Essa coisa em mim é desconfortável.', 'aperto')] },
    { t: 'A Companhia parece te assustar bastante, sabe?', resp: [f('Me assustar?! [Ri alto.] Eles não passam de um bando de idealistas de merda!', 'riso'), f('Eu odeio aqueles que fingem lutar pelo que é certo. Odeio tanto que poderia matá-los pessoalmente. Vocês morreriam pela humanidade? Me poupe!', 'furioso'), f('O único motivo pelo qual não me atrevo a ir até lá agora mesmo e acabar com todos eles de uma vez é a Diretoria!', 'aperto'), f('Eu odeio admitir, mas aqueles babacas estão em outro nível. Acho que até mesmo a Ordem não teria chances em um confronto direto.', 'emburrado'), f('Bom, não sem aquela pessoa...', 'ameaca')] },
  ];
  const ULTIMA = 'Agora vá. Vá, volte e me liberte desta cadeia depressiva.';
  const R3 = () => [
    { n: 'Após algum tempo desacordado, aquele maldito urso finalmente começa a despertar lentamente.', palco: 'acorda' }, { n: 'E, junto dele, sua terrível língua.' },
    f('SEU LIXO! COMO VOCÊ PÔDE OUSAR ME PRENDER?!', 'furioso', { palco: 'esperneia' }), f('SUA FAMÍLIA JÁ ERA! SEUS AMIGOS JÁ ERAM! SEUS FILHOS NUNCA VÃO NASCER! ATÉ AQUELA PESSOA DO ENSINO MÉDIO NÃO VAI MAIS PENSAR EM VOCÊ! NÃO HÁ COMO FUGIR DA MINHA IRA!', 'furioso'),
    { n: 'Crí. Crí. Crí.', palco: 'grilo' },
    { id: 'karma', esc: [
      { t: 'Eu preciso de respostas.', resp: [f('Monstro! Seu monstro! Como pôde ignorar meu monólogo divino?!', 'choque'), { e: '+40 Karma Ordeiro', cartao: { icone: 'karma', rot: 'Sistema de Karma', grande: '+40 Karma Ordeiro' } }] },
      { t: 'Faço o que eu quiser.', resp: [f('Inútil, virgem e sem namorado(a)! Quem você pensa que é?!', 'furioso'), { e: '+40 Karma Caótico', cartao: { icone: 'karma', rot: 'Sistema de Karma', grande: '+40 Karma Caótico' } }] },
      { t: 'Me desculpe, mas isso foi necessário.', resp: [f('Tsk... Não! Não!', 'emburrado')] },
    ] },
    { j: 'Diga-me...' }, { n: 'Escolha três perguntas.' }, ...perguntas([0, 1, 2, 3, 4], 3),
    { esc: ['Nada do que você diz me ajuda. Estou quase tendo um derrame aqui.', 'Então é um colega de quarto, hein?', 'Como posso me livrar de você?'] },
    f('Tsk. Human{o|a} tol{o|a}, acho que vai ser mais fácil se eu fizer isso...', 'superior'), { n: 'O urso encara você com um brilho intenso nos olhos.', palco: 'encara' }, { n: 'Você tem um mau pressentimento.' },
    f('Esteja preparad{o|a}! Será um boooom e tanto para sua mente patética e sem amigos genuínos!', 'brilho'),
    { id: 'medo', esc: [{ t: 'Não faça nada de que vá se arrepender, urso!' }, { t: 'Isso não parece bom...' }, { t: 'Por favor, não me machuque!', resp: [{ e: '+Pequena Essência de Afinidade com Trevor', cartao: { icone: 'vinculo', rot: 'Você recebeu', grande: '+Pequena Essência de Afinidade com Trevor' } }] }] },
    f('Muahahaha! Tarde demais!', 'riso'), f('Já começou!', 'ameaca'), f('Sinta...', 'ameaca'), f('O CONHECIMENTO!!!', 'brilho'),
    { n: 'Um brilho intenso irrompe do corpo minúsculo de Trevor e toma forma por todo o quarto, cegando você e qualquer inseto que pudesse estar por perto com a luz de um sol branco.', palco: 'sol' },
    { n: 'Lentamente, sua mente começa a esmorecer, alterando sua maneira de perceber o mundo e os cinco sentidos.' }, { n: 'E conhecimentos ainda mais estranhos começam a surgir em seu cérebro.' },
    DESB('Artefatos Arcanos'), DESB('Elo com Artefato'), DESB('???'),
    { n: 'Lentamente, as cores começam a retornar.', palco: 'cores' }, { n: 'Tudo está completamente igual e, ainda assim, alguma coisa no ar parece totalmente diferente.' },
    f('E então? Como foi? Isso não é incrível? É só uma das minhas muitas habilidades!', 'orgulho'),
    { esc: ['O que você fez comigo?!', 'Artefatos Arcanos... Isso parece ainda mais suspeito do que aquelas Cartas.', 'Quero vomitar... [Vomitar]'] },
    f('Tsk. Human{o|a} idiota!', 'furioso'), f('É claro que estaria confus{o|a}. Essa é minha habilidade. Não foi feita para ser usada em criaturas tão insalubres quanto você.', 'superior'),
    f('A chance de queimar seu cérebro é alta demais. Eu sequer consigo equilibrar tudo adequadamente. É um milagre que ainda esteja viv{o|a}!', 'duvida'), f('Mal consigo saber o que você vai descobrir depois que eu usar... Cof, cof. [Cochicha.]', 'cochicho'),
    { esc: [
      { t: 'Mesmo assim! Como posso saber se é verdade?', resp: [f('Não pode. Contudo, sou eu quem está mostrando os fatos.', 'superior'), f('Eu apenas ascendi seu cérebro e transferi parte do meu conhecimento divino. Sinta-se honrad{o|a}!', 'orgulho'), f('O maior problema é que você poderia ter sido invadid{o|a} por outras "iluminações" além da minha durante esse processo.', 'cochicho'), f('Bom, vamos apenas torcer para que isso não tenha acontecido, certo?', 'aperto')] },
      { t: 'Eu acredito, mas... Ainda tenho minhas dúvidas.', resp: [f('Bleh. Não me importo!', 'emburrado')] },
      { t: 'Você é um mentiroso. Isso deve ter sido uma ilusão. Ninguém me falou nada sobre isso.', resp: [f('Muahahaha! E quem te contaria algo útil assim, tão facilmente? A Companhia? Para um novato? Haha!', 'riso'), f('Bom, a Ordem com certeza diria, mas usaria esse seu corpo resistente em algum experimento macabro logo em seguida.', 'ameaca'), f('Negociar com esses malditos é basicamente suicídio. Mesmo eu, com todo o meu poder, não sei dizer qual deles é o pior partido.', 'emburrado')] },
    ] },
    f('Enfim...', 'calmo'), f('Agora que estive na sua mente, não vou mais insistir para que me solte.', 'calmo'), f('Consigo ver que seria perda de tempo. Você é esquisit{o|a} demais, por sinal.', 'superior'), f('Já sei como negociar...', 'orgulho'),
    f('Vou te dar a localização da Sede Central da Companhia nesta cidade.', 'calmo'), f('Lá você poderá descobrir que o que estou falando é realmente verdade.', 'calmo'), f('Mas aqui vai uma ameaça. Não, uma promessa!', 'ameaca'),
    f('Se contar a qualquer pessoa da Companhia que estou aqui na sua casa, enviarei imediatamente a informação de que você frequentou a Catedral dos Corvos. E de que também mantém contato com alguns de seus membros, como o Príncipe Dourado e o Abominável Erick Zorak!', 'ameaca'),
    f('Não importa o quanto aqueles idiotas gostem dos fracos. Eles não perdoariam alguém que transita entre os dois lados com tanta frequência quanto você. Não se isso fosse denunciado!', 'ameaca'),
    f('É outro milagre que ainda esteja viv{o|a}, interagindo com todas essas forças opostas com tanta frequência...', 'duvida'),
    { esc: [{ t: 'Príncipe Dourado?', resp: [f('Ah, é mesmo. Presumo que você o conheça nesta Era por outro nome. Chamam-no de O Herdeiro, não é? Que nome horrível. Combina muito com aquele pássaro cuco, devo dizer.', 'superior'), { esc: ACORDO }] }, ...ACORDO] },
    { esc: ['Estou entendendo.', 'Você se acha demais.', '...'] },
    f('De qualquer forma, apenas faça isso.', 'emburrado'), f('Minha conexão com você agora é forte o bastante para que eu possa interferir no seu aplicativo nojento.', 'orgulho'),
    f('Já coloquei todas as informações de que precisava nele. Curiosamente, aquele hospício não fica tão distante daqui... O que é assustador.', 'cochicho'), f(ULTIMA, 'emburrado'), f('Ah, e enquanto estiver lá...', 'calmo'), f('Bom, evite sorrir.', 'ameaca'),
  ];

  // fala comprida vira duas ou três caixas, no ponto final: nenhuma palavra muda e a caixa não cobre a cena
  const LONGA = 105, frases = (t, L) => { const o = []; for (const f of t.match(/[^.!?]+(?:[.!?]+["”]?(?=\s|$)|$)(?:\s*\[[^\]]*\])?\s*/g) || [t]) o.length && (o[o.length - 1] + f).length <= L ? o[o.length - 1] += f : o.push(f); return o.map(x => x.trim()) };
  const reparte = l => l.flatMap(x => { if (x.esc) return [{ ...x, esc: x.esc.map(o => o.resp ? { ...o, resp: reparte(o.resp) } : o) }]; const k = ['g', 'n', 'p'].find(c => x[c]); const L = k === 'n' ? LONGA : 80; if (!k || x[k].length <= L) return [x]; const { palco, ...resto } = x; return frases(x[k], L).map((t, i) => ({ ...resto, [k]: t, ...(i || !palco ? {} : { palco }) })) });

  /* ---------- a sequência ---------- */
  // ao pisar na escada da sala: às vezes há um barulho lá em cima. Devolve true quando a cena toma a frente da subida
  function barulho(sobe) {
    const E = estado(); if (modo) return false; if (!E.pode || emCena || Math.random() >= E.chance) return false;
    (async () => {
      QUARTO.trava(true); carrega().catch(() => {}); alvo = [QUARTO.P.x - 30, QUARTO.P.y - 34, .9]; const r = await conversa(R1, { fim: 'Continuar' });
      if (!r.saida) return;   // saiu sem decidir: nada aconteceu, o barulho pode voltar
      if (r.saida === 'ignorou') { guarda({ passo: 'ouviu', fim: 'ignorou' }); return }
      modo = r.saida; if (modo === 'rapido') guarda({ passo: 'ouviu', fim: 'correu' });
      if (modo === 'lento') { try { await carrega() } catch { modo = null; SIS.falha('O quarto não carregou. Tente de novo.'); return } aberto = true }
      sobe();
    })();
    return true;
  }
  async function entrou() {
    if (fase()) carrega().then(() => QUARTO.acorda()).catch(() => {});
    const m = modo; if (!m) return; QUARTO.cena(true); await QUARTO.jogadorVai([[448, 206]], 3);
    if (m === 'rapido') { modo = null; await QUARTO.jogadorVai([[430, 200]], 1); await conversa(R1b, { fim: 'Continuar' }); return }
    await chegouFolha(); if (!ator()) { modo = null; aberto = false; QUARTO.cena(false); return }   // a folha dele não veio: outra hora
    const r = await conversa(R2, { fim: 'Continuar' }); modo = null; aberto = false;
    if (r.completa) { QUARTO.EU.trevor = { ...estado(), pode: false, fase: 'solto' }; guarda({ passo: 'solto' }) }
    QUARTO.gente();
  }
  async function examina() {
    if (emCena) return; SOM.tocar('toque', .4); if (estado().corda) return prende(); alvo = [236, 150, .9];
    await conversa([{ p: 'Parece que ele apagou.' }, { p: 'Não parece uma boa ideia deixá-lo solto. O que posso fazer?' }, { e: `Missão: ${MISSAO}`, cartao: { icone: 'destino', rot: 'Missão', grande: MISSAO } }], { leve: true, rotulo: 'Trevor', fim: 'Fechar' });
  }
  async function embaixo() {
    if (emCena) return; SOM.tocar('toque', .4);
    const r = await conversa([{ e: 'Corda: Prenda o urso.', cartao: { icone: 'vinculo', rot: 'Corda', grande: 'Prenda o urso.' } }], { leve: true, rotulo: 'Debaixo da cama', fim: 'Pegar a corda' });
    if (r.completa) { QUARTO.EU.trevor = { ...estado(), corda: true }; QUARTO.gente(); guarda({ passo: 'corda' }) }
  }
  async function prende() {
    QUARTO.trava(true); emCena = true; acende('breu'); som.corda(); await new Promise(ok => setTimeout(ok, calmo.matches ? 60 : 900));
    QUARTO.EU.trevor = { ...estado(), fase: 'preso' }; QUARTO.P.x = 180; QUARTO.P.y = 196; QUARTO.P.r = 2; QUARTO.cola(); QUARTO.gente(); QUARTO.corta(); emCena = false; await guarda({ passo: 'preso' }); await chegouFolha(); acende(''); await new Promise(ok => setTimeout(ok, calmo.matches ? 0 : 500)); fala();
  }
  const chegouFolha = () => new Promise(ok => { const t0 = performance.now(), v = () => QUARTO.NPC.trevor && QUARTO.NPC.trevor.folha || performance.now() - t0 > 5000 ? ok() : setTimeout(v, 60); v() });
  async function fala() {
    if (emCena) return; alvo = [197, 168, .9]; const r = await conversa(R3(), { escolheu: async (id, i) => { const r = await servidor({ passo: id, opcao: i }); return r.ok ? { ok: true, opcao: r.opcao } : r } });
    if (!r.completa) { const t = 'Trevor continua amarrado. A conversa recomeça quando você falar com ele.'; SIS.toast(t); QUARTO.anuncia(t); return }
    QUARTO.EU.trevor = { ...estado(), fase: 'fim' }; guarda({ passo: 'fim' }); QUARTO.gente(); APRESENTA.mostra('trevor');
  }
  const repete = () => { if (!emCena) alvo = [197, 168, .9], conversa([f(ULTIMA, 'emburrado')], { leve: true, rotulo: 'Trevor', fim: 'Encerrar conversa' }) };
  return { barulho, entrou, ficha, ajusta, atras, frente, foco, escuro: x => escondido && x > 440 ? .42 : 0, get emCena() { return emCena }, reparte, R1, R1b, R2, R3 };
})();
