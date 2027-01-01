/* DEVO v3 · dentro da torre: o patamar da escada em pixel (no motor da Casa, cena.js) e as janelas do Sistema por cima.
   ?c=torre&t=<id da torre>[&galo]. A mesma arte para todas as torres; a cor da torre entra pela janela (o céu), pela luz
   no chão e pela porta do andar. O Anfitrião espera no patamar (a Ruptura não tem rosto).
   Andar: ficha (essência, chaves, recompensa) → subir (o servidor cobra e registra) → cena do andar → revelação. */
window.TORRE = (() => {
  // o estado vem de /api/torres (PONTE.busca('torres')) e a cena só existe depois dele
  async function traz(id, galo) {
    const r = await PONTE.busca('torres'); if (!r.ok) throw new Error(PONTE.cru(r.erro));
    if (!r.d.liberado) throw new Error(PONTE.cru(r.d.motivo));
    const L = r.d.torres.map(TORRES.veste), T = L.find(t => t.id === id) || L.find(t => t.id === 'imperador') || L[0];
    if (!T) throw new Error('Nenhuma torre aberta.');
    monta(r.d, L, T, galo);
  }
  function monta(D, LISTA, T, chamaGalo) {
  const { SOM, calmo } = SIS, { ROM, veste } = TORRES, cru = PONTE.cru, tid = T.id;
  const POR = Object.fromEntries(LISTA.map(t => [t.id, t])), dona = k => POR[k.torre] || veste({ id: k.torre, nome: k.nome });
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '');   // o texto já chega limpo pela ponte
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const [CR, CG, CB] = rgb(T.cor), [CR2, CG2, CB2] = rgb(T.cor2);
  const N = T.andares.length;
  const vencidos = () => T.concluidos;
  const atual = () => Math.min(N, vencidos() + 1);
  // um andar com prova: quem perdeu espera um tempo para voltar; o relógio anda aqui mesmo
  const falta = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min` };
  const andar = n => {
    const a = T.andares[n - 1], ms = a.prova && a.prova.ate ? a.prova.ate - Date.now() : 0;
    if (ms > 0 && (a.st === 'pronto' || a.espera)) { a.st = 'preso'; a.espera = true; a.falta = `Volte em ${falta(ms)}` } else if (a.espera && ms <= 0) { a.st = 'pronto'; a.espera = false; a.falta = '' }
    return a;
  };
  const romano = n => ROM[n] || String(n);
  const NPCID = ANIMA.ELENCO[T.npc.id] && ANIMA.ELENCO[T.npc.id].folha ? T.npc.id : null, SEMROSTO = T.npc.id === 'desconhecido';
  const NOMENPC = cru(T.npc.nome), curtoNpc = NOMENPC.replace(/^(O|A) /, ''), npcBaixo = NOMENPC.replace(/^O /, 'o ').replace(/^A /, 'a ');
  const NX = 192, NY = 236;   // onde o Anfitrião espera: à esquerda da passadeira, de frente para quem chega

  /* ---------- efeitos: o céu na janela, a luz da torre no chão, a porta do andar ---------- */
  let PREP = null, VIDRO = null, CEU = null, DECOR = null, LUZCHAO = null, ESTRELAS = [], porta = 0, portaAlvo = 0;
  function prepara(FD, SW, SH) {
    // o vidro da janela gótica: os pixels escuros e azulados dentro do arco (a pedra da tracería fica de fora)
    const [x0, y0, x1, y1] = [226, 16, 290, 158];
    VIDRO = document.createElement('canvas'); VIDRO.width = SW; VIDRO.height = SH;
    const v = VIDRO.getContext('2d'), im = v.createImageData(SW, SH), d = im.data;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * SW + x) * 4, r = FD[i], g = FD[i + 1], b = FD[i + 2];
      if (b > r + 6 && r + g + b < 230) { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = 255 }
    }
    v.putImageData(im, 0, 0);
    // o céu pintado uma vez: noite funda em cima, a cor da torre perto do horizonte, a cidade lá embaixo
    CEU = document.createElement('canvas'); CEU.width = SW; CEU.height = SH;
    const c = CEU.getContext('2d');
    const gr = c.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, 'rgb(6,10,26)'); gr.addColorStop(.55, 'rgb(14,22,52)'); gr.addColorStop(.86, `rgb(${CR2 * .45 | 0},${CG2 * .45 | 0},${CB2 * .5 + 20 | 0})`); gr.addColorStop(1, `rgb(${CR * .7 | 0},${CG * .7 | 0},${CB * .7 | 0})`);
    c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    // a cidade: telhados escuros e janelinhas quentes
    c.fillStyle = 'rgb(8,10,20)';
    let x = x0; const alturas = [6, 9, 5, 11, 7, 4, 10, 6, 8, 5, 12, 7, 6, 9, 4, 8];
    for (let k = 0; x < x1; k++) { const w = 3 + (k * 7 % 5), h = alturas[k % alturas.length]; c.fillRect(x, y1 - h, w, h); x += w }
    c.fillStyle = 'rgba(255,196,120,.9)';
    for (let k = 0; k < 26; k++) { const px = x0 + (k * 37 % (x1 - x0)), py = y1 - 2 - (k * 13 % 8); c.fillRect(px, py, 1, 1) }
    ESTRELAS = [];
    for (let k = 0; k < 34; k++) { const px = x0 + 2 + (k * 53 % (x1 - x0 - 4)), py = y0 + 4 + (k * 29 % 90); ESTRELAS.push([px, py]); c.fillStyle = k % 5 ? 'rgba(200,220,255,.55)' : 'rgba(255,255,255,.95)'; c.fillRect(px, py, 1, 1) }
    // recorta pelo vidro
    c.globalCompositeOperation = 'destination-in'; c.drawImage(VIDRO, 0, 0); c.globalCompositeOperation = 'source-over';
    portaAlvo = andar(atual()).st === 'pronto' ? 1 : vencidos() >= N ? .5 : .25; porta = portaAlvo;
    PREP = [FD, SW, SH]; DECOR = decor(FD, SW, SH); LUZCHAO = luzChao(SW, SH);
  }
  /* ---------- o que muda de uma torre para outra: estandarte, nicho, tapete e o halo das velas ---------- */
  // emblemas 11×11 (1 = cor da torre, 2 = cor escura, 3 = branco)
  const EMB = {
    imperador: ['3....3....3', '1...111...1', '11..111..11', '111.121.111', '11111211111', '12121312121', '11111111111', '22222222222', '12323232321', '22222222222', '44444444444'],
    observatorio: ['.....1.....', '...11111...', '..1..3..1..', '.1..131..1.', '.1.11111.1.', '1131113111.', '.1.11111.1.', '.1..131..1.', '..1..3..1..', '...11111...', '.....1.....'],
    picadeiro: ['22.......22', '.211111112.', '.111111111.', '11..131..11', '11..111..11', '11111111111', '.111121111.', '..1112111..', '...14141...', '....111....', '...........'],
    campanha: ['.....1.....', '....1.1....', '...1.3.1...', '..1..3..1..', '.1..3.3..1.', '1..3...3..1', '.1..3.3..1.', '..1..3..1..', '...1.3.1...', '....1.1....', '.....1.....'],
  };
  // o objeto no nicho, 17 de largo, com contorno (1 = cor da torre, 2 = sombra dela, 3 = brilho, 4 = metal escuro, 5 = pedra, o = contorno)
  const NICHO = {   // a coroa, a luneta, a cartola e a lua
    imperador: ['........o........', '.o.....o3o.....o.', 'o3o....o1o....o3o', 'o1o...o311o...o1o', 'o31o..o112o..o12o', 'o311o.o112o.o112o', 'o3111o31112o1112o', 'o311113111211122o', '.o3311111111122o.', '.ooooooooooooooo.', '.o3511351135112o.', '.o3111111111122o.', '..ooooooooooooo..'],
    observatorio: ['............oooo.', '..........oo3331o', '.........o331111o', '......ooo311112o.', '....oo33o11112o..', '..oo3331o122oo...', '.o3311111ooo.....', 'o33111122o.......', 'o1122oooo4o......', '.ooo..o4o44o.....', '.....o4o.o44o....', '....o44o..o44o...', '...o44o....o44o..', '...ooo......ooo..'],
    picadeiro: ['....ooooooooo....', '...o333111122o...', '...o331111122o...', '...o331111122o...', '...o331111122o...', '...o331111122o...', '...o444444444o...', '...o444444444o...', 'ooo33111111122ooo', 'o333311111111222o', '.ooooooooooooooo.'],
    campanha: ['......ooooo......', '....oo33311oo....', '...o3331ooooo....', '..o3331o.........', '..o331o..........', '.o3331o..........', '.o3311o..........', '.o3311o.......o..', '..o3111o.....o1o.', '..o31111oo.oo12o.', '...o1111111112o..', '....oo112222oo...', '......ooooo......', '.....o44444o.....', '....o4444444o....'],
  };
  function pinta(c, mapa, x0, y0, cores) { mapa.forEach((l, y) => [...l].forEach((ch, x) => { const k = cores[ch]; if (k) { c.fillStyle = k; c.fillRect(x0 + x, y0 + y, 1, 1) } })) }
  function decor(FD, SW, SH) {
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const c = cv.getContext('2d');
    // o estandarte da torre: o pano cai em quatro dobras, e a coroa, as barras e a barra de baixo ondulam com elas
    const X0 = 132, X1 = 162, Y0 = 56, LG = X1 - X0, EM = EMB[tid] || EMB.campanha;
    const dobra = (u, y) => (u / LG * 3 + .08 * Math.sin(y / 21) - .1) * 2 * Math.PI, fundo_ = (u, y) => { const f = dobra(u, y); return 71 + Math.round(1.8 * Math.cos(f)) + Math.round(Math.min(u + .5, LG - u - .5) * -.75 + 11) };   // rabo de andorinha
    const pano = (u, y) => u >= 0 && u < LG && y >= 0 && y < fundo_(u, y) && !((u === 0 || u === LG - 1) && y % 23 > 19);
    c.fillStyle = 'rgba(6,4,10,.42)'; for (let y = 0; y < 90; y++) for (let u = 0; u < LG; u++) if (pano(u, y) && !pano(u + 3, y + 2)) c.fillRect(X0 + u + 3, Y0 + y + 2, 1, 1);   // a sombra na pedra, para longe das velas
    const COR = { 1: [CR, CG, CB], 2: [CR * .62, CG * .56, CB * .5], 3: [255, 248, 232], 4: [CR * .4, CG * .34, CB * .38] }, TECIDO = [CR2 * .46 + 14, CG2 * .42 + 11, CB2 * .46 + 15];
    for (let y = 0; y < 90; y++) for (let u = 0; u < LG; u++) {
      if (!pano(u, y)) continue; const f = dobra(u, y), a = .55 + .45 * y / 80, s = Math.sin(f) * a, us = u + 1.1 * a * Math.sin(f), v = Math.round(y - 1.5 * a * Math.cos(f)), ex = Math.floor((us - 4) / 2), ey = Math.floor((v - 14) / 2), dentro = (i, j) => j >= 0 && j < EM.length && i >= 0 && i < 11 && EM[j][i] !== '.';
      let p = TECIDO; if (dentro(ex, ey)) p = COR[EM[ey][ex]] || TECIDO; else if (dentro(Math.floor((us - 5) / 2), ey) || dentro(Math.floor((us - 3) / 2), ey) || dentro(ex, Math.floor((v - 15) / 2)) || dentro(ex, Math.floor((v - 13) / 2))) p = [10, 7, 12];
      else if ((v === 4 || v === 5 || v === 62) && u > 1 && u < LG - 2) p = COR[1]; else if (y >= fundo_(u, y) - 2) p = COR[2];
      const bord = p === COR[1] || p === COR[2] || p === COR[3], l = bord ? (s < -.3 ? .72 : s < .4 ? .92 : 1.14) : u === 0 || u === LG - 1 ? .5 : s < -.62 ? .48 : s < -.15 ? .74 : s < .5 ? 1 : 1.24;   // quatro tons, do fundo da dobra à crista
      c.fillStyle = `rgb(${p.map(q => Math.min(255, q * l) | 0)})`; c.fillRect(X0 + u, Y0 + y, 1, 1);
    }
    // a luz da cena: o lado das velas mais quente, o outro mais escuro, e a bainha gasta
    for (let y = Y0; y < 144; y++) { const g1 = c.getImageData(X0, y, X1 - X0, 1); for (let u = 0; u < X1 - X0; u++) { const o = u * 4; if (!g1.data[o + 3]) continue; const r = u / (X1 - X0), q = 1.18 - .42 * r - .25 * Math.max(0, (y - 100) / 44); g1.data[o] = Math.min(255, g1.data[o] * q + 10 * (1 - r)); g1.data[o + 1] = Math.min(255, g1.data[o + 1] * q * .97); g1.data[o + 2] = Math.min(255, g1.data[o + 2] * q * .9) } c.putImageData(g1, X0, y) }
    candeiasFixas(c);
    // o objeto no nicho, aceso pelas velas, contra o fundo escuro
    c.fillStyle = 'rgba(8,5,10,.5)'; c.fillRect(85, 80, 22, 28);   // o fundo do nicho recua; o objeto, aceso pelas velas, salta dele
    const on = NICHO[tid] || NICHO.campanha, metal = tid === 'picadeiro' ? '#5a3a2a' : tid === 'campanha' ? '#4a4460' : '#8a6a3c', som_ = (k, m) => `rgb(${[CR, CG, CB].map(v => Math.min(255, v * k + m) | 0)})`;
    c.fillStyle = 'rgba(4,2,6,.6)'; c.fillRect(90, 108, 18, 2);
    pinta(c, on, 88, 109 - on.length, { 1: som_(.92, 6), 2: som_(.55, 4), 3: som_(1, 80), 4: metal, 5: '#b3263a', o: '#100a10' });
    // o tapete: o brilho de cima ganha a cor da torre (preserva a luz da arte)
    const tp = document.createElement('canvas'); tp.width = 96; tp.height = 30; const t2 = tp.getContext('2d'), im = t2.createImageData(96, 30);
    for (let y = 0; y < 30; y++) for (let x = 0; x < 96; x++) { const i = ((176 + y) * SW + 210 + x) * 4, o = (y * 96 + x) * 4, L = (FD[i] + FD[i + 1] + FD[i + 2]) / 3; if (FD[i + 2] > FD[i] + 8 && L > 70) { const f = L / 150; im.data[o] = Math.min(255, CR * f); im.data[o + 1] = Math.min(255, CG * f); im.data[o + 2] = Math.min(255, CB * f); im.data[o + 3] = 200 * Math.max(0, 1 - y / 30) | 0 } }
    t2.putImageData(im, 0, 0); c.drawImage(tp, 210, 176);
    return cv;
  }
  // a luz da janela no chão, desenhada uma vez
  function luzChao(SW, SH) {
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const g = cv.getContext('2d');
    const y0 = 178, y1 = 300;
    for (let y = y0; y < y1; y++) { const k = (y - y0) / (y1 - y0), x0 = 232 - 30 * k, x1 = 284 + 30 * k, a = .13 * (1 - k) * (1 - k); g.fillStyle = `rgba(${CR},${CG},${CB},${a.toFixed(3)})`; g.fillRect(Math.round(x0), y, Math.round(x1 - x0), 1) }
    const hv = g.createRadialGradient(48, 100, 2, 48, 100, 44); hv.addColorStop(0, `rgba(${CR},${CG},${CB},.16)`); hv.addColorStop(1, `rgba(${CR},${CG},${CB},0)`);
    g.fillStyle = hv; g.fillRect(0, 50, 100, 100);
    return cv;
  }
  /* uma candeia por andar no muro da escada: braço de ferro, copo e chama. Acesa na cor da torre (vencido),
     branca pulsando (a vez), apagada com uma corrente pendurada (trancado). As paradas ficam pré-desenhadas. */
  const TRILHA = [[422, 149], [438, 136], [453, 126], [471, 109], [486, 95], [498, 79], [505, 55]];
  const posC = k => { const f = N > 1 ? k / (N - 1) * (TRILHA.length - 1) : 0, i = Math.min(TRILHA.length - 2, Math.floor(f)), r = f - i; return [Math.round(TRILHA[i][0] + (TRILHA[i + 1][0] - TRILHA[i][0]) * r), Math.round(TRILHA[i][1] + (TRILHA[i + 1][1] - TRILHA[i][1]) * r)] };
  // o castiçal preso no corrimão, na escala da cena (1:1), com o ferro e a cera do candelabro da mesma arte
  const FERRO = { o: 'rgb(13,10,16)', d: 'rgb(38,32,42)', m: 'rgb(66,56,66)', h: 'rgb(118,100,104)', H: 'rgb(168,146,140)' };
  const COPO = ['ohHHmmmdo', '.ohmmddo.', '..oomoo..', '...ohdo..', '..ohmmdo.', '..odmddo.', '...oooo..'];
  const CERA = ['.c.a..', 'ccWaa.', 'cWaae.', 'cWaaee', 'cWaae.', 'cWaae.', 'cWcae.', 'cWaae.'], TOCO = ['..k...', '.Wcae.', 'cWaae.', 'cWaaee'];
  const FOGO = [['..1..', '..1..', '.12..', '.121.', '12321', '12321', '.131.'], ['...1.', '..1..', '..21.', '.121.', '12321', '12321', '.131.']];
  const pixels = (g, M, x, y, P) => M.forEach((l, r) => { for (let q = 0; q < l.length; q++) if (P[l[q]]) { g.fillStyle = P[l[q]]; g.fillRect(x + q, y + r, 1, 1) } });
  function candeia(g, x, y, st) {
    const presa = st === 'trancado', A = presa ? { k: 'rgb(28,22,26)', c: 'rgb(150,138,134)', W: 'rgb(176,166,160)', a: 'rgb(118,106,108)', e: 'rgb(82,72,80)' } : { c: 'rgb(244,226,188)', W: 'rgb(255,246,218)', a: 'rgb(222,178,124)', e: 'rgb(160,108,76)' };
    pixels(g, presa ? TOCO : CERA, x - 2, y - (presa ? 8 : 12), A); pixels(g, COPO, x - 4, y - 4, FERRO);
    if (presa) {   // apagada: a corrente cai do copo e segura um cadeado
      for (let k = 0; k < 4; k++) { g.fillStyle = k & 1 ? 'rgb(126,116,126)' : 'rgb(72,64,76)'; g.fillRect(x + 4 + (k & 1), y - 2 + k * 2, 1, 2) }
      pixels(g, ['.hh.', 'h..d', 'oHmo', 'omdo', '.oo.'], x + 3, y + 5, FERRO);
    }
  }
  // a chama: três tons, dois desenhos que se alternam, e a luz em degraus na parede (nada de borrão num cenário de pixel)
  function chama(g, x, y, cor, a, q = 0) {
    g.globalCompositeOperation = 'lighter';
    for (const [r, k] of [[13, .06], [9, .1], [5, .16]]) { g.fillStyle = `rgba(${cor},${(k * a).toFixed(3)})`; for (let h = -r; h <= r; h++) { const l = Math.round(Math.sqrt(r * r - h * h)); g.fillRect(x - l, y - 15 + h, l * 2 + 1, 1) } }
    g.globalCompositeOperation = 'source-over'; const m = cor.split(',').map(v => Math.min(255, +v + 90));
    pixels(g, FOGO[q], x - 2, y - 19, { 1: `rgb(${cor})`, 2: `rgb(${m})`, 3: '#fffdf4' });
  }
  function candeiasFixas(c) { for (let k = 0; k < N; k++) { const [x, y] = posC(k), st = andar(k + 1).st; candeia(c, x, y, st); if (st === 'vencido') chama(c, x, y, `${CR},${CG},${CB}`, 1, k & 1) } }
  function candeias(g, t, vivo) {
    for (let k = 0; k < N; k++) if (andar(k + 1).st === 'pronto') { const [x, y] = posC(k), pul = vivo ? .7 + .3 * Math.sin(t / 223) : 1; chama(g, x, y, '214,214,228', pul, vivo ? Math.floor(t / 170) & 1 : 0) }
  }
  /* a Ruptura não tem rosto: o encapuzado em pixel (torre-arte/capuz.py), na estatura dos outros Anfitriões.
     Dois quadros lado a lado: parado e a respiração. */
  const SEM = { l: 41, h: 86, im: new Image() };
  if (SEMROSTO) SEM.im.src = '/v3/quarto/img/capuz.webp';
  const desenhaSem = (g, q, x, y) => { if (SEM.im.complete && SEM.im.naturalWidth) g.drawImage(SEM.im, q * SEM.l, 0, SEM.l, SEM.h, x, y, SEM.l, SEM.h) };
  const FIAPOS = Array.from({ length: 4 }, (_, k) => ({ x: -14 + k * 9, v: .6 + k * .17, f: k * 1.9 }));
  function semRosto(g, t, vivo) {
    const sobe = vivo ? (Math.sin(t / 1100) > 0 ? 1 : 0) : 0;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(NX - 17, NY - 1, 34, 3); g.fillRect(NX - 21, NY, 42, 1); g.fillRect(NX - 12, NY + 2, 24, 1);   // a sombra no chão
    desenhaSem(g, sobe, NX - 20, NY - SEM.h + 1);
    for (const p of FIAPOS) {   // fiapos violeta que se soltam da barra e sobem (parados, ficam no meio do caminho)
      const k = vivo ? ((t / 1000 * p.v + p.f) % 3) / 3 : .25 + p.f % .5, a = Math.sin(Math.PI * k) * .8;
      g.fillStyle = `rgba(${CR},${CG},${CB},${a.toFixed(2)})`; g.fillRect(Math.round(NX + p.x + Math.sin(t / 600 + p.f) * 2), Math.round(NY - 2 - k * 22), 1, 1);
    }
  }
  function atras(g, t, vivo, DT) {
    const dt = Math.min(64, DT || 16);
    if (CEU) g.drawImage(CEU, 226, 16, 64, 142, 226, 16, 64, 142);
    if (DECOR) g.drawImage(DECOR, 0, 0);
    if (vivo && ESTRELAS.length) {   // uma estrela pisca por vez
      const k = Math.floor(t / 1100), s = ESTRELAS[(k * 7919) % ESTRELAS.length], f = (t % 1100) / 1100, a = Math.sin(f * Math.PI) * .9;
      g.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; g.fillRect(s[0] - 1, s[1], 3, 1); g.fillRect(s[0], s[1] - 1, 1, 3);
    }
    candeias(g, t, vivo);
    if (SEMROSTO && QUARTO.P && QUARTO.P.y >= NY) semRosto(g, t, vivo);
    // a porta do andar: luz da torre vazando pela soleira e pela junta das folhas (pulsa quando o andar está pronto)
    porta += (portaAlvo - porta) * (1 - Math.pow(.92, dt * 60 / 1000));
    const pulso = vivo && portaAlvo >= 1 ? (Math.sin(t / 380) + 1) / 2 : 0, a = Math.min(1, porta * (.55 + .45 * pulso) + flash);
    if (a > .02) {
      g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(410, 100, 4, 410, 100, 58); gr.addColorStop(0, `rgba(${CR},${CG},${CB},${(.3 * a).toFixed(3)})`); gr.addColorStop(1, `rgba(${CR},${CG},${CB},0)`);
      g.fillStyle = gr; g.fillRect(350, 40, 120, 120);
      for (let k = 0; k < 9; k++) { const l = 23 - Math.round(k * k * .22); g.fillStyle = `rgba(${CR},${CG},${CB},${(.5 * a * (1 - k / 9)).toFixed(3)})`; g.fillRect(410 - l, 138 + k, l * 2, 1) }   // a luz sai pela soleira e morre na curva do degrau
      g.globalCompositeOperation = 'source-over';
    }
    if (flash > 0) flash = Math.max(0, flash - dt / 900);
    if (flash > 0 || Math.abs(portaAlvo - porta) > .01) QUARTO.acorda && QUARTO.acorda();
  }
  let flash = 0;
  const POEIRA = Array.from({ length: 9 }, (_, k) => ({ x: 236 + (k * 23 % 44), y: 170 + (k * 31 % 110), v: .5 + (k % 4) * .25, f: k }));
  function frente(g, t, vivo) {
    if (vivo && Math.random() < .035) crepita();
    COMODOS_FX.velas(g, t, vivo, [[34, 102], [48, 93], [61, 102]], 26, .16);
    if (SEMROSTO && QUARTO.P && QUARTO.P.y < NY) semRosto(g, t, vivo);
    g.globalCompositeOperation = 'lighter';
    if (LUZCHAO) { g.drawImage(LUZCHAO, 202, 178, 112, 122, 202, 178, 112, 122); g.drawImage(LUZCHAO, 0, 50, 100, 100, 0, 50, 100, 100) }
    if (vivo) for (const p of POEIRA) {   // poeira no feixe
      const yy = p.y - ((t / 1000 * p.v * 6) % 110), xx = p.x + Math.sin(t / 900 + p.f) * 3, a = .35 * Math.sin(Math.PI * Math.max(0, Math.min(1, (yy - 170) / 110)));
      if (yy > 170) { g.fillStyle = `rgba(${CR},${CG},${CB},${a.toFixed(2)})`; g.fillRect(Math.round(xx), Math.round(yy), 1, 1) }
    }
    g.globalCompositeOperation = 'source-over';
  }

  let ruidoV = null;
  function crepita() {   // a vela estala de vez em quando; o volume cai com a distância do avatar ao candelabro
    if (!SOM.ligado || !QUARTO.P) return; const ac = SOM.ctx(false); if (!ac || ac.state !== 'running') return;
    const d = Math.hypot(QUARTO.P.x - 48, QUARTO.P.y - 196), vol = .05 * Math.max(0, 1 - d / 260); if (vol < .004) return;
    if (!ruidoV) { const n = ac.sampleRate * .03 | 0; ruidoV = ac.createBuffer(1, n, ac.sampleRate); const dd = ruidoV.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6) }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), gg = ac.createGain(); s.buffer = ruidoV; f.type = 'bandpass'; f.frequency.value = 2400 + Math.random() * 1800; f.Q.value = 2; gg.gain.value = vol;
    s.connect(f).connect(gg).connect(ac.destination); s.start();
  }
  /* ---------- a ficha do lugar ---------- */
  const rotEscada = () => vencidos() >= N ? 'Andares' : `Andar ${romano(atual())}`;
  const obj = {
    escada: { rot: rotEscada(), n: 'a escada da torre', acao: 'Ver os andares', verbo: 'ver os andares', ir: 'Ir até a escada (os andares)', abre: 'andar', fixa: true,
      zona: [336, 208, 390, 230], olha: 3, alvo: [358, 220], caixa: [372, 44, 444, 142], ancora: [408, 36] },
    sair: { rot: 'Sair', n: 'a saída da torre', acao: 'Sair da torre', verbo: 'sair', ir: 'Sair da torre (volta ao mapa)', sai: true,
      zona: [222, 316, 290, 334], olha: 0, alvo: [256, 326], caixa: [224, 300, 288, 336], ancora: [256, 334], saida: () => [[256, 334]],
      pisa: (P, dx, dy) => dy > .5 && P.y > 326 && P.x > 222 && P.x < 290, aviso: 'A saída leva ao mapa das Torres.' },
  };
  if (NPCID) obj.npc = { rot: curtoNpc, n: npcBaixo, acao: 'Falar', verbo: 'falar', ir: `Falar com ${npcBaixo}`, abre: 'npc', npc: NPCID,
    zona: [NX - 46, NY - 6, NX + 46, NY + 16], olha: 1, alvo: [NX + 38, NY + 4], caixa: [NX - 18, NY - 90, NX + 18, NY], ancora: [NX, NY - 96] };

  COMODOS.torre = {
    camBaixa: 26,   // celular deitado: a câmera sobe e ninguém fica com a cabeça sob a barra
    k: cru(T.nome), n: 'O patamar', titulo: cru(T.nome), fora: true,
    rotulo: `O patamar da ${cru(T.nome)}. Ande com as setas ou WASD; E examina o que estiver perto.`,
    nada: 'Nada para examinar aqui. Chegue perto da escada, da saída' + (NPCID ? ` ou de ${obj.npc.n}.` : '.'),
    img: '/v3/quarto/img/torre-2.webp',
    saida: 'torres', saidaRot: 'O mapa das Torres',
    borda: [12, 186, 500, 334],
    bloq: [
      [24, 180, 72, 198],     // o candelabro
      [344, 150, 512, 207],   // a escada
      [420, 150, 512, 220],   // a parede curva da escada
      ...(SEMROSTO ? [[NX - 13, NY - 7, NX + 13, NY + 3]] : []),   // a silhueta sem rosto
    ],
    obj,
    npc: NPCID ? { [NPCID]: { x: NX, y: NY, dir: 0, bloq: [NX - 13, NY - 7, NX + 13, NY + 3] } } : {},
    entradas: { queda: { pos: [256, 288], rota: [[256, 288]], dir: 0, calmo: [256, 288] }, fora: { pos: [256, 346], rota: [[256, 292]], dir: 3, calmo: [256, 292] } },
    entrada: 'fora',
    passo: [.07, 1500],   // pedra: mais seco e agudo que a madeira da Casa
    prepara, atras, frente,
    luz(x, y) { const d = Math.hypot(x - 48, y - 196); return { lado: COMODOS_FX.lado([[48, 190, 190, 1]], x, y), quente: .06 + .12 * Math.max(0, 1 - d / 150), escuro: 0 } },
    sombra: () => 'rgb(96,90,110)',
    janela(o, ctx) { if (o.abre === 'npc') return falaNpc(ctx); ficha(ctx) },
    entrou() {
      document.body.classList.add('em-torre');
      const k = $('.onde .k'), curto = cru(T.curto), nome = cru(T.nome); if (k && nome.endsWith(curto)) { k.textContent = curto; const p = document.createElement('span'); p.className = 'pre'; p.textContent = nome.slice(0, -curto.length); k.prepend(p) }
      hud();
      // a primeira vez nas Torres: o Galo apresenta tudo sozinho (ou de novo, quando pedem no mapa)
      if (T.npc.id === 'galo' && (chamaGalo || QUEDA.caiu || !D.galoVista)) { const tenta = (k = 0) => { if (QUEDA.correndo || subindo || document.body.classList.contains('janela') || CONVERSA.aberta) { setTimeout(() => tenta(k), 300); return }   // a ficha aberta vem primeiro
        const n = QUARTO.NPC.galo; if (n && n.folha && QUARTO.FOLHA) apresentacao(); else if (k < 50) setTimeout(() => tenta(k + 1), 100) }; setTimeout(tenta, calmo.matches ? 0 : 900) }
    },
  };

  /* ---------- a faixa do Sistema na barra: X/N, essências e chaves ---------- */
  const CRISTAL = () => TORRES.CRISTAL(T, true), CHAVE = TORRES.CHAVE;   // os mesmos do mapa
  const SELO = n => `<span class="selo-g" aria-hidden="true"><i class="co"></i><i class="ti"></i><b>${romano(n)}</b></span>`;   // o romano entra no escudo do meio
  function hud() {
    let h = $('#hudT');
    if (!h) {
      h = document.createElement('button'); h.type = 'button'; h.id = 'hudT'; h.className = 'hud-t'; h.title = 'Ver os andares'; $('.barra-q .acoes').prepend(h);
      h.onclick = () => { if (subindo || document.body.classList.contains('janela') || CONVERSA.aberta) return; SOM.tocar('toque', .5); QUARTO.trava(true); ficha({ fecha: () => QUARTO.trava(false) }) };
    }
    { const st = vencidos() >= N ? 'fim' : andar(atual()).st; document.body.classList.toggle('porta-pronta', st === 'pronto'); document.body.classList.toggle('porta-fim', st === 'fim') }
    document.body.style.setProperty('--cor', T.cor); document.body.style.setProperty('--cor2', T.cor2); document.body.style.setProperty('--cor-txt', T.corTxt);
    const v = vencidos(), ch = T.chave ? T.chave.q : null, pede = v < N ? andar(v + 1).chaves : [];   // as chaves que o próximo andar pede
    h.innerHTML = `<span class="pips" aria-hidden="true">${T.andares.map((_, k) => `<i class="${k < v ? 'v' : ''}"></i>`).join('')}</span><b aria-hidden="true">${v}/${N}</b>
<span class="recu" aria-hidden="true">${CRISTAL()}<b>${T.ess}</b></span>${ch != null ? `<span class="recu" aria-hidden="true">${CHAVE(T)}<b>${ch}</b></span>` : ''}${pede.map(k => `<span class="recu" aria-hidden="true">${CHAVE(dona(k))}<b>${Math.min(k.tem, k.q)}/${k.q}</b></span>`).join('')}
<span class="so-leitor">Ver os andares. ${v} de ${N} vencidos. Essências: ${T.ess}.${ch != null ? ` Chaves: ${ch}.` : ''}${pede.map(k => ` ${esc(k.nome)}: ${k.tem} de ${k.q}.`).join('')}</span>`;
    // a etiqueta da escada diz o andar da vez
    const m = $('#marcas [data-o="escada"] b'); if (m) m.textContent = rotEscada();
    if (QUARTO.OBJ.escada) QUARTO.OBJ.escada.rot = rotEscada();
  }

  /* ---------- a ficha do andar (janela do Sistema por cima do pixel) ---------- */
  const LUZ = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>`;
  const XIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const inerte = on => ['#palco', '.barra-q', '#ctl'].forEach(q => { const n = $(q); if (n) n.inert = on });
  let voltaFoco = null;
  function veu(html) {
    voltaFoco = document.activeElement;
    const v = document.createElement('div'); v.className = 'veu veu-q veu-t'; v.innerHTML = html; v.style.setProperty('--cor', T.cor); v.style.setProperty('--cor2', T.cor2);
    document.body.append(v); document.body.classList.add('janela'); inerte(true);
    SIS.abrir(v.firstElementChild, 'abre'); return v;
  }
  function fechaVeu(v, depois) { SIS.fechar(v.firstElementChild, () => { v.remove(); document.body.classList.remove('janela'); inerte(false); depois && depois() }) }
  function ficha(ctx, sel = atual()) {
    const v = veu(`<section class="jan sis-janela ficha-and" role="dialog" aria-modal="true" aria-label="Andares, ${esc(T.nome)}" hidden>${LUZ}
<header class="cab"><span>Andares</span><button class="x" id="faX" type="button" aria-label="Fechar os andares">${XIS}</button></header>
<div class="fa-corpo">
  <div class="fa-coluna"><p class="fa-k" aria-hidden="true">Topo</p><ol class="fa-lista" role="listbox" aria-label="Andares da torre" aria-orientation="${matchMedia('(max-width:760px)').matches ? 'horizontal' : 'vertical'}"></ol><p class="fa-k" aria-hidden="true">Patamar</p></div>
  <div class="fa-ficha" id="faF"></div><p class="so-leitor" role="status" id="faLe"></p>
</div></section>`);
    const J = v.firstElementChild, L = $('.fa-lista', J), F = $('#faF', J);
    let fechou = false, pagando = false, tAbriu = 0, tCedo = 0;
    const cedo = () => { tAbriu = performance.now(); J.classList.add('cedo'); clearTimeout(tCedo); tCedo = setTimeout(() => J.classList.remove('cedo'), 600) }; cedo();   // o botão que gasta só vale depois de um instante parado
    const fecha = depois => { if (fechou || pagando) return; fechou = true; solta(); document.removeEventListener('keydown', tecla); fechaVeu(v, () => { if (depois) depois(); else { ctx.fecha(); voltaFoco && voltaFoco.focus && voltaFoco.focus({ preventScroll: true }) } }) };
    // o voltar do aparelho fecha a ficha; com o andar sendo pago, ela espera a resposta
    const aoVoltar = () => { if (pagando) { solta = SIS.camada(aoVoltar); return } fecha() }; let solta = SIS.camada(aoVoltar);
    const diz = s => s.st === 'vencido' ? 'vencido' : s.st === 'pronto' ? 'pronto para subir' : esc(s.falta);
    function pintaLista() {
      // do topo para baixo na tela (o andar I fica embaixo, perto do patamar)
      L.innerHTML = T.andares.map((_, k) => { const n = k + 1, s = andar(n); return `<li role="option" tabindex="${n === sel ? 0 : -1}" aria-selected="${n === sel}" data-n="${n}" data-st="${s.st}"><span class="rn">${romano(n)}</span><span class="tt">${esc(s.t)}</span><span class="so-leitor">, ${diz(s)}</span></li>` }).reverse().join('');
      L.querySelectorAll('li').forEach(li => li.onclick = () => { escolhe(+li.dataset.n) });
    }
    function escolhe(n) { if (n === sel || pagando) return; sel = n; SOM.tocar('passa', .4); pintaLista(); pintaFicha(); L.querySelector(`[data-n="${n}"]`).focus({ preventScroll: true }) }
    function pintaFicha() {
      const s = andar(sel), ess = T.ess;
      const chs = s.chaves.map(k => `<li class="${k.tem >= k.q ? 'ok' : 'falta'}"><span class="ic">${CHAVE(dona(k))}</span><span>${esc(k.nome)}</span><b>${Math.min(k.tem, k.q)} / ${k.q}</b></li>`).join('');
      const bt = s.st === 'vencido' ? s.cena && s.cena.length || s.prova && s.prova.rever ? `<button type="button" class="bt" id="faRever"><span>Rever cena</span></button>` : ''
        : s.st === 'pronto' ? `<button type="button" class="bt sim" id="faSobe"><span>${s.prova && s.prova.emCurso ? 'Voltar ao salão' : `Subir ao andar ${romano(sel)}`}</span></button>`
        : `<button type="button" class="bt" aria-disabled="true" id="faNao"><span>${esc(s.falta)}</span></button>`;
      F.innerHTML = `<p class="fa-andar">Andar ${romano(sel)} · ${esc(T.nome)}</p><h2 id="faT">${esc(s.t)}</h2>
${!s.provisorio || naCena() ? `<p class="fa-npc"><span>Em destaque</span> ${esc(s.npc)}</p>` : ''}
${s.st === 'vencido' ? `<p class="fa-feito">O andar já foi vencido.</p>` : `
<div class="fa-req"><span class="ic">${CRISTAL()}</span><span>Essência</span><b class="${ess >= s.custo ? 'ok' : 'falta'}">${Math.min(ess, s.custo)} / ${s.custo}</b></div>
${s.prova ? '<p class="fa-nota">A essência só é gasta se você vencer.</p>' : ''}
${sel > 1 ? `<p class="fa-nota">Andar ${romano(sel)}: o dobro do anterior.</p>` : ''}
${chs ? `<ul class="fa-ch">${chs}</ul><p class="fa-nota chaves">${s.gasta ? 'As chaves são gastas ao subir.' : 'Basta ter as chaves; elas não são gastas.'}</p>` : ''}`}
${s.rec ? `<p class="fa-rec"><span>Recompensa</span>${T.chave ? `<i class="mini" aria-hidden="true">${CHAVE(T)}</i>` : ''}${esc(s.rec)}</p>` : ''}
<div class="fa-pe">${bt}</div>${s.st !== 'vencido' && ess < s.custo ? '<p class="fa-nota fa-onde">Essências vêm da amizade com quem cuida da Torre.</p>' : ''}`;
      const sobe = $('#faSobe', F); if (sobe) sobe.onclick = async () => {
        if (pagando) return; if (performance.now() - tAbriu < 600) { cedo(); return } pagando = true; const n = sel; sobe.setAttribute('aria-disabled', 'true'); sobe.setAttribute('aria-busy', 'true'); sobe.firstElementChild.textContent = 'Subindo…';
        if (andar(n).prova) {   // a prova: entrar não custa nada
          try { await TRONO.traz() } catch { pagando = false; SOM.tocar('erro', .5); SIS.falha(SEMSALAO); pintaFicha(); ($('#faSobe', F) || L.querySelector('[tabindex="0"]')).focus({ preventScroll: true }); return }   // o salão chega antes de a prova começar
          const e = await PONTE.torre({ op: 'prova', torre: tid, andar: n }); pagando = false;
          if (e.ok) { fecha(() => prova(n, e, (k, i) => PONTE.torre({ op: 'responde', torre: tid, andar: n, pergunta: k, escolha: i }), ctx)); return }
          const b = await PONTE.busca('torres'); if (b.ok && b.d.liberado) recebe(b.d.torres.find(t => t.id === tid)); if (fechou) return;
          if (andar(n).st === 'vencido') { fecha(() => revela(n, { chaves: 0 }, ctx)); return }   // a vitória ficou guardada e a resposta se perdeu
          SOM.tocar('erro', .5); SIS.falha(e.erro); pintaLista(); pintaFicha(); ($('#faSobe', F) || L.querySelector('[tabindex="0"]')).focus({ preventScroll: true }); return;
        }
        const r = await PONTE.torre({ op: 'sobe', torre: tid, andar: n });
        if (!r.ok) {   // nada foi cobrado, ou a resposta não veio: a ficha mostra o motivo e o estado de agora
          const b = await PONTE.busca('torres'); pagando = false; if (b.ok && b.d.liberado) recebe(b.d.torres.find(t => t.id === tid)); if (fechou) return;
          if (andar(n).st === 'vencido') { fecha(() => subir(n, ctx, { chaves: 0 })); return }   // as respostas se perderam, mas o andar é seu
          SOM.tocar('erro', .5); SIS.falha(r.erro); pintaLista(); pintaFicha(); ($('#faSobe', F) || L.querySelector('[tabindex="0"]')).focus({ preventScroll: true }); return
        }
        pagando = false; const antes = T.chave ? T.chave.q : 0; recebe(r.torre); fecha(() => subir(n, ctx, { chaves: Math.max(0, (T.chave ? T.chave.q : 0) - antes) }));
      };
      const rever = $('#faRever', F); if (rever) rever.onclick = async () => { if (pagando) return; if (andar(sel).prova) { pagando = true; rever.firstElementChild.textContent = 'Abrindo…'; const foi = await TRONO.traz().then(() => true, () => false); pagando = false; if (fechou) return; if (!foi) { SOM.tocar('erro', .5); SIS.falha(SEMSALAO); pintaFicha(); $('#faRever', F).focus({ preventScroll: true }); return } } fecha(() => { const P = andar(sel).prova; P && P.rever ? prova(sel, { velas: 3, antes: P.rever.antes, capitulo: P.rever.capitulo, passos: [...P.rever.entrada, ...P.rever.desafio], pergunta: pergunta(P.rever, 0) }, ensaio(P.rever), ctx, true) : cena(sel, true, ctx) }) };
      const nao = $('#faNao', F); if (nao) nao.onclick = () => { SOM.tocar('erro', .5); if (!calmo.matches) { J.animate([{ translate: '0 0' }, { translate: '-4px 0' }, { translate: '4px 0' }, { translate: '0 0' }], { duration: 260, iterations: 2 }); return } J.classList.add('nega-jan'); setTimeout(() => J.classList.remove('nega-jan'), 600) };
    }
    function tecla(e) {
      if (document.documentElement.classList.contains('coberto')) return;
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return }   // Enter segurado não gasta nada
      if (e.key === 'Escape') { e.preventDefault(); fecha(); return }
      const dl = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (e.target.closest && e.target.closest('.fa-lista') && (dl || e.key === 'Home' || e.key === 'End')) { e.preventDefault(); escolhe(e.key === 'Home' ? 1 : e.key === 'End' ? N : Math.max(1, Math.min(N, sel + dl))) }
      if (e.key === 'Tab') { const bs = [...J.querySelectorAll('button, [tabindex="0"]')].filter(b => !b.closest('[hidden]')); const k = bs.indexOf(document.activeElement); if (k < 0) return; e.preventDefault(); bs[(k + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus() }
    }
    document.addEventListener('keydown', tecla);
    $('#faX', J).onclick = () => fecha();
    v.addEventListener('pointerdown', e => { if (e.target === v && performance.now() - tAbriu > 500) fecha() });
    pintaLista(); pintaFicha();
    const relogio = setInterval(() => { if (fechou || !J.isConnected) { clearInterval(relogio); return } const s = T.andares[sel - 1]; if (!s.espera) return; const antes = s.falta, foco = document.activeElement && document.activeElement.id; andar(sel); if (s.falta !== antes) { pintaLista(); pintaFicha(); if (foco === 'faNao') ($('#faSobe', F) || $('#faNao', F)).focus({ preventScroll: true }) } }, 5000);
    setTimeout(() => { const b = L.querySelector('[tabindex="0"]'); b && b.focus({ preventScroll: true }) }, 80);   // nunca no botão que gasta
  }
  function recebe(t) { if (t) Object.assign(T, t) }   // o estado novo desta torre, vindo do servidor

  /* ---------- subir: a porta acende, a íris fecha na cor da torre, a cena do andar ---------- */
  let subindo = false; const SEMSALAO = 'O salão não abriu. Confira a conexão e tente de novo.';
  function subir(n, ctx, ganho) {
    QUARTO.trava(true); subindo = true;
    SOM.tocar('confirma', .7); flash = calmo.matches ? 0 : 1; portaAlvo = 1; QUARTO.acorda();
    QUARTO.P.r = 3;
    setTimeout(() => cena(n, false, ctx, ganho), calmo.matches ? 0 : matchMedia('(max-width:760px)').matches ? 250 : 650);
  }
  // o Anfitrião só aparece grande atrás do cartão na primeira cena de cada torre; depois, de perto na conversa
  const VIU = 'v3-torre-viu', jaViu = () => { try { return (localStorage.getItem(VIU) || '').split(' ').includes(tid) } catch { return false } }, viu = () => { try { localStorage.setItem(VIU, `${localStorage.getItem(VIU) || ''} ${tid}`.trim()) } catch {} };
  // o Anfitrião está mesmo ali (e ainda não teve a sua entrada nesta torre)? Só assim o nome dele aparece num andar sem cena escrita
  const naCena = () => NPCID ? !!QUARTO.OBJ.npc && !jaViu() : SEMROSTO;
  // a cena do andar: o título do andar como cartão do Sistema sobre o palco escurecido (o texto da cena vem do dono)
  function cena(n, rever, ctx, ganho) {
    QUARTO.trava(true);
    const a = andar(n), naCenaJa = naCena(), primeira = NPCID && naCenaJa;
    const C = document.createElement('div'); C.className = 'cena-andar'; C.setAttribute('role', 'dialog'); C.setAttribute('aria-modal', 'true'); C.setAttribute('aria-labelledby', 'caT');
    C.style.setProperty('--cor', T.cor); C.style.setProperty('--cor2', T.cor2);
    C.innerHTML = `<div class="iris" aria-hidden="true"></div><div class="ca-chao" aria-hidden="true"></div>${primeira ? '<canvas class="ca-npc" width="80" height="96" aria-hidden="true"></canvas>' : SEMROSTO ? '<canvas class="ca-npc sem" width="41" height="86" aria-hidden="true"></canvas>' : ''}<div class="cartao"><p class="k">${esc(T.nome)}${rever ? ' · Rever cena' : ''}</p><p class="rn" aria-hidden="true">${romano(n)}</p><h2 id="caT">Andar ${romano(n)}<span>${esc(a.t)}</span></h2>
${naCenaJa || !a.provisorio ? `<p class="quem"><span>Em destaque</span> ${esc(a.npc)}</p>` : ''}
<button type="button" class="bt sim" id="caOk"><span>Continuar</span></button></div>`;
    const pc = $('#palco canvas'); if (pc && !matchMedia('(max-width:760px)').matches) { const r = pc.getBoundingClientRect(); C.style.setProperty('--ix', (r.left + 410 / 512 * r.width).toFixed(0) + 'px'); C.style.setProperty('--iy', (r.top + 96 / 341 * r.height).toFixed(0) + 'px') }
    document.body.append(C); document.body.classList.add('janela');
    if (!C.querySelector('.ca-npc')) C.classList.add('so-cartao');
    if (primeira) viu(); inerte(true);
    // o Anfitrião em destaque, grande, atrás do cartão (o quadro parado de frente da folha dele)
    const cn = $('canvas.ca-npc:not(.sem)', C), nf = NPCID && QUARTO.NPC[NPCID] && QUARTO.NPC[NPCID].folha;
    if (cn && nf) { const x = cn.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(nf, 0, 0, 80, 96, 0, 0, 80, 96) }
    const cs = $('canvas.ca-npc.sem', C); if (cs) { const d = () => desenhaSem(cs.getContext('2d'), 0, 0, 0); SEM.im.complete ? d() : SEM.im.addEventListener('load', d) }
    SOM.tocar('sobe', .6);
    void C.offsetWidth; requestAnimationFrame(() => C.classList.add('on'));
    const ok = $('#caOk', C); setTimeout(() => ok.focus({ preventScroll: true }), calmo.matches ? 0 : 700);
    let saiu = false;
    const sai = () => { if (saiu) return; saiu = true; solta(); ok.setAttribute('aria-disabled', 'true'); document.removeEventListener('keydown', tk); C.classList.add('sai'); setTimeout(() => { C.remove(); vnAndar(n, () => { if (rever) volta(ctx); else revela(n, ganho, ctx) }, primeira) }, calmo.matches ? 0 : 320) };
    const solta = SIS.camada(sai);
    const tk = e => { if (e.key === 'Escape' && !e.repeat) { e.preventDefault(); sai() } else if (e.key === 'Tab') { e.preventDefault(); ok.focus() } };
    document.addEventListener('keydown', tk);
    ok.onclick = sai;
  }

  /* ---------- as cenas do dono (lib/devo/torres) no formato da conversa ---------- */
  const tx = s => cru(PONTE.texto(cru(s)));
  const ESS_GALO = '+1 Essência de Afinidade do Galo';
  const roteiro = ps => ps.map(p => ({ ...passoDe(p), ...(p.palco ? { palco: p.palco, espera: true } : {}) }));
  const passoDe = p =>
    p.tipo === 'fala' && p.quem === 'voz' ? { g: tx(p.texto), quem: 'voz', nome: '???' }
    : p.tipo === 'fala' ? { g: tx(p.texto), ...(p.pose ? { pose: p.pose } : {}), ...(p.quem && p.quem !== T.npc.id ? { quem: p.quem, nome: (ANIMA.ELENCO[p.quem] || {}).nome || p.quem } : {}) }
    : p.tipo === 'jogador' ? { j: tx(p.texto) }
    : p.tipo === 'narra' ? { n: tx(p.texto) }
    : p.tipo === 'bloco' ? { sis: { titulo: tx(p.titulo), pars: p.texto.map(tx) } }
    : p.tipo === 'escolha' ? { ...(p.opcoes.some(o => o.efeito) ? { id: 'fa' } : {}), esc: p.opcoes.map(o => ({ t: tx(o.texto), acao: o.acao, resp: [...roteiro(o.resposta || []), ...(o.efeito === 'galo.fa.aceitar' ? [{ e: ESS_GALO, ganhou: true }] : []), ...(o.encerra ? [{ fim: 'encerra' }] : [])] })) }
    : { e: tx(p.texto), ...(/desaparece/.test(p.texto) ? { palco: 'some' } : {}) };
  // quem fala na cena além do Anfitrião da torre também ganha rosto
  const quemFala = ps => ps.flatMap(p => [p.quem, ...(p.opcoes || []).flatMap(o => quemFala(o.resposta || []))]).filter(q => q && ANIMA.ELENCO[q] && ANIMA.ELENCO[q].folha);
  async function elenco(ps) {
    const n = NPCID && QUARTO.NPC[NPCID], f = { eu: QUARTO.FOLHA, ...(n && n.folha ? { [NPCID]: n.folha } : {}) }, e = { eu: ANIMA.ELENCO.jogador, [T.npc.id]: ANIMA.ELENCO[T.npc.id] || { perso: {} } };
    for (const q of new Set(quemFala(ps))) if (!f[q]) try { f[q] = await ANIMA.folha(ANIMA.ELENCO[q].folha); e[q] = ANIMA.ELENCO[q] } catch {}
    return { quem: T.npc.id, nome: curtoNpc, genero: PONTE.d.genero, pular: D.pular, falante: { eu: QUARTO.J, ...(n ? { [NPCID]: n.ator } : {}) }, folhas: f, elenco: e };
  }
  /* ---------- a prova: o Anfitrião no patamar, o escuro, três perguntas e três velas ----------
     `E` é o começo (passos e a primeira pergunta, sem as respostas); `juiz(k, i)` julga e traz o que vem depois.
     Sair no meio não perde nada: a tentativa continua da mesma pergunta. */
  const pergunta = (P, k) => ({ n: k + 1, passos: P.perguntas[k].passos, opcoes: P.perguntas[k].opcoes.map(o => o.texto) });
  // rever a cena de um andar vencido: o mesmo jogo, sem valer nada
  function ensaio(P) {
    let velas = 3;
    return async (k, i) => { const q = P.perguntas[k - 1], certa = i === q.certa, ult = k === P.perguntas.length; if (!certa) velas--; return { ok: true, opcao: i, certa, velas, resposta: q.opcoes[i - 1].resposta, proxima: ult ? null : pergunta(P, k), fim: !ult ? null : velas ? 'venceu' : 'perdeu', final: !ult ? [] : velas ? P.comVelas : P.semVelas } };
  }
  async function prova(n, E, juiz, ctx, rever) {
    QUARTO.trava(true); subindo = true; const a = andar(n), base = await elenco([]);
    const conversa = c => new Promise(ok => { const o = { ...base, ...c, fecha: () => ok(o) }; CONVERSA.abre(o); if (c.aberta) c.aberta(o) });
    if (E.antes.length) {
      if (NPCID && QUARTO.NPC[NPCID] && !QUARTO.OBJ.npc) QUARTO.presenca(NPCID, true);
      if (NPCID && QUARTO.NPC[NPCID]) { $('#palco').inert = false; QUARTO.guia(true); await Promise.race([QUARTO.jogadorVai([[NX + 40, NY + 2]]), new Promise(ok => setTimeout(ok, 3000))]); QUARTO.guia(false); olha(QUARTO.NPC[NPCID]) }   // chega perto: os dois cabem na tela do celular
      let pulou = false; $('#palco').inert = false;
      const o = await conversa({ rotulo: `${curtoNpc}, antes do andar ${romano(n)}`, fim: 'Subir', roteiro: roteiro(E.antes), aoPular: () => { pulou = true } });
      if (!o.completa && !pulou) { volta(ctx); return }   // desistiu antes de subir: nada começou
    }
    SOM.tocar('confirma', .7); flash = calmo.matches ? 0 : 1; portaAlvo = 1; QUARTO.acorda(); QUARTO.P.r = 3;
    let TR; try { TR = await TRONO.abre($('#palco')) } catch { SIS.falha(SEMSALAO); volta(ctx); return }
    document.body.classList.add('no-trono');
    const larga = async () => { document.body.classList.remove('trono-cheio'); await TR.sai(); document.body.classList.remove('no-trono') };
    if (!await TR.capitulo(cru(E.capitulo))) { await larga(); volta(ctx); return }
    document.body.classList.add('trono-cheio');   // o patamar para de ser desenhado embaixo do escuro
    if (!E.passos.length) TR.velas(E.velas);
    let fim = null, chaves = 0, juizo = null, ler = null; const acesas = () => { const v = TR.restam(); return v === 1 ? 'Uma vela acesa.' : `${['Nenhuma', '', 'Duas', 'Três'][v]} velas acesas.` };
    const passosDe = p => [...roteiro(p.passos), { id: String(p.n), esc: p.opcoes.map(t => ({ t: tx(t), resp: [] })) }];
    const R = [...roteiro(E.passos), ...passosDe(E.pergunta)];
    $('#palco').inert = false;
    await conversa({ onde: TR.el, leNome: { voz: 'Voz desconhecida' }, leEscolha: acesas, pular: false, rotulo: `Andar ${romano(n)}, ${cru(a.t)}`, fim: 'Continuar', roteiro: R,
      falante: { ...base.falante, voz: TRONO.voz() }, elenco: { ...base.elenco, voz: { perso: {} } },
      aberta: o => { ler = o.ler; TR.caixa($('.conversa', TR.el)) }, palco: p => { if (p === 'horas') ler && ler('Algumas horas depois.'); return TR.palco(p) }, pronto: TR.pronto, adianta: TR.adianta,
      rubrica: s => { if (/vela/i.test(s)) TR.apaga() },
      escolheu: (id, i) => juizo = (async () => {
        const r = await juiz(+id, i + 1); if (!r.ok) return r;
        const o = r.opcao - 1; R.find(p => p.id === id).esc[o].resp = roteiro(r.resposta);
        if (r.proxima) R.push(...passosDe(r.proxima));
        else {
          fim = r.fim; R.push(...roteiro(r.final));
          if (fim === 'perdeu') R.push({ semSair: true, e: rever ? 'Fim da cena.' : `Nenhuma essência foi gasta. | Você pode voltar em ${falta(r.esperaMin * 60000)}` });
          if (r.torre) { const q = T.chave ? T.chave.q : 0; recebe(r.torre); chaves = Math.max(0, (T.chave ? T.chave.q : 0) - q) }
        }
        return { ok: true, opcao: o };
      })() });
    if (juizo && !fim) {   // saiu com a resposta a caminho: espera, para uma vitória não passar sem a revelação
      const espera = setTimeout(() => SIS.toast('Aguarde…'), 800);
      const r = await Promise.race([juizo.catch(() => null), new Promise(ok => setTimeout(ok, 12000))]);
      if (!rever && !(r && r.ok)) { const q = T.chave ? T.chave.q : 0, b = await PONTE.busca('torres'); if (b.ok && b.d.liberado) recebe(b.d.torres.find(t => t.id === tid)); if (andar(n).st === 'vencido') { fim = 'venceu'; chaves = Math.max(0, (T.chave ? T.chave.q : 0) - q) } }
      clearTimeout(espera);
    }
    await larga();
    if (!rever && !fim && andar(n).prova) andar(n).prova.emCurso = R.filter(p => p.esc).length > 1 || !!E.retomada;
    if (fim === 'venceu' && !rever) revela(n, { chaves }, ctx); else volta(ctx);
  }

  /* a cena do andar em VN, com o texto do dono. Andar ainda sem texto: a caixa diz isso pelo Sistema, sem fala inventada. */
  async function vnAndar(n, depois, primeira) {
    const a = andar(n), ps = a.provisorio ? [] : a.cena || [];
    if (CONVERSA.aberta || !a.provisorio && !ps.length) { depois(); return }
    // andar ainda sem cena: quem já se despediu não volta, nem o nome ou o retrato dele
    if (!a.provisorio && NPCID && QUARTO.NPC[NPCID] && !QUARTO.OBJ.npc) QUARTO.presenca(NPCID, true);   // tinha ido embora: volta para a cena do andar
    const ctx = await elenco(ps); $('#palco').inert = false;
    CONVERSA.abre({ ...ctx, ...(a.provisorio ? { pular: false, semSair: true } : {}), rotulo: `Cena do andar ${romano(n)}, ${cru(a.t)}`, fim: 'Continuar',
      roteiro: a.provisorio ? [{ e: `Andar ${romano(n)} · ${cru(a.t)} | até o rup fazer algo zzz..`, ...(primeira && QUARTO.OBJ.npc ? { com: NPCID } : {}) }] : roteiro(ps), fecha: () => a.provisorio ? depois() : APRESENTA.mostra(T.npc.id).then(depois) });
  }
  function volta(ctx) {
    subindo = false; document.body.classList.remove('janela'); if (PREP) DECOR = decor(...PREP);
    inerte(false);
    portaAlvo = andar(atual()).st === 'pronto' ? 1 : vencidos() >= N ? .5 : .25;
    hud(); QUARTO.trava(false); ctx.fecha && ctx.fecha(); const cv = $('#palco canvas'); if (cv) cv.focus({ preventScroll: true });
  }

  /* ---------- a revelação: ativação → suspense → revelação (com Pular) ---------- */
  function revela(n, ganho, ctx) {
    inerte(true);   // a conversa soltou tudo: só a recompensa recebe foco
    const R = document.createElement('div'); R.className = 'revela-t'; R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-labelledby', 'rvT');
    R.style.setProperty('--cor', T.cor); R.style.setProperty('--cor2', T.cor2);
    const q = ganho && T.chave ? ganho.chaves : 0, chave = q > 0, nomeC = chave ? (q > 1 ? `${q}× ` : '') + esc(T.chave.nome) : '', itens = andar(n).itens || '';
    const nota = chave ? `Guardada no seu inventário.${T.tipo === 'secundaria' ? ' Abre andares da torre principal.' : ''}${itens ? ` Também: ${esc(itens)}.` : ''}` : itens ? `${esc(itens)}. No seu inventário.` : esc(andar(n).t);
    R.innerHTML = `<div class="rv-fundo" aria-hidden="true"></div>
<div class="rv-palco"><div class="rv-aneis" aria-hidden="true"><i></i><i></i><i></i></div><span class="rv-runa" aria-hidden="true"></span>
<div class="rv-emb" aria-hidden="true">${chave ? CHAVE(T, true) : SELO(n)}</div></div>
<div class="rv-txt"><p class="rv-k" id="rvFase">Ativação</p><h2 id="rvT" tabindex="-1">${chave ? nomeC : `Andar ${romano(n)} vencido`}</h2>
<p class="rv-d">${nota}</p></div>
<div class="rv-pe"><button type="button" class="bt" id="rvPula"><span>Pular</span></button><button type="button" class="bt sim" id="rvOk" hidden><span>Continuar</span></button></div>
<p class="so-leitor" aria-live="assertive" id="rvLe"></p>`;
    document.body.append(R); document.body.classList.add('janela');
    const fase = f => { R.dataset.f = f; $('#rvFase', R).textContent = { ativa: 'Ativação', suspense: 'Revelando', revela: chave || itens ? 'Recompensa' : cru(T.nome) }[f] };
    const ts = []; const dep = (fn, ms) => ts.push(setTimeout(fn, ms));
    const fim = () => {
      ts.forEach(clearTimeout); fase('revela'); const giro = $('.rv-runa', R).getAnimations().find(a => a.animationName); if (giro) giro.updatePlaybackRate(5 / 90); R._tRev = performance.now(); SOM.tocar(chave ? 'premio' : 'acerto', .8);
      $('#rvPula', R).hidden = true; const ok = $('#rvOk', R); ok.hidden = false; ok.focus({ preventScroll: true });
      $('#rvLe', R).textContent = chave || itens ? `${chave ? cru(nomeC) + '. ' : ''}${cru(nota)}` : `Andar ${romano(n)} vencido.`;
    };
    fase('ativa'); requestAnimationFrame(() => R.classList.add('on'));
    $('#rvPula', R).focus({ preventScroll: true });
    if (calmo.matches) fim();
    else { SOM.tocar('abre', .5); dep(() => { fase('suspense'); SOM.tocar('rolar', .5) }, 900); dep(fim, 2300) }
    $('#rvPula', R).onclick = fim;
    let foi = false;
    const adiante = () => { if (R.dataset.f !== 'revela') fim(); else $('#rvOk', R).click() };
    const tk = e => {
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return }
      if (e.key === 'Tab') { e.preventDefault(); R.querySelector('.rv-pe button:not([hidden])').focus(); return }
      if (e.key === 'Escape' && !e.repeat) { e.preventDefault(); adiante() }
    };
    const aoVoltar = () => { adiante(); if (!foi) solta = SIS.camada(aoVoltar) }; let solta = SIS.camada(aoVoltar);
    document.addEventListener('keydown', tk);
    $('#rvOk', R).onclick = () => { if (foi || (!calmo.matches && performance.now() - (R._tRev || 0) < 400)) return; foi = true; solta(); document.removeEventListener('keydown', tk); R.classList.add('sai'); setTimeout(() => { R.remove(); volta(ctx); QUARTO.anuncia(chave ? `Andar ${romano(n)} vencido. ${cru(nomeC)}: guardada no inventário.` : `Andar ${romano(n)} vencido.`) }, calmo.matches ? 0 : 300) };
  }

  /* ---------- falar com o Anfitrião ---------- */
  function olha(n) { const P = QUARTO.P, a = n.ator; a.dir = P.x < a.x - 8 ? 1 : P.x > a.x + 8 ? 2 : P.y > a.y ? 0 : 3; QUARTO.P.r = P.x < a.x - 8 ? 2 : P.x > a.x + 8 ? 1 : P.y > a.y ? 3 : 0; QUARTO.acorda() }
  function falaNpc(ctx) {
    const n = QUARTO.NPC[NPCID]; if (n) olha(n);
    if (NPCID === 'galo') { apresentacao(ctx); return }
    ficha(ctx);   // os outros Anfitriões mostram os andares da torre deles (as falas vêm do dono)
  }
  /* a apresentação das Torres pelo Galo: texto LITERAL do dono (lib/devo/torres/galo.ts), entregue pela ponte */
  async function apresentacao(ctx) {
    const n = QUARTO.NPC.galo; if (!n || !n.folha || CONVERSA.aberta || !D.galoCena) { ctx && ctx.fecha(); return }
    QUARTO.trava(true); olha(n); let pulou = false, sumiu = false;
    const R = roteiro(D.galoCena), ops = D.galoCena.find(p => (p.opcoes || []).some(o => o.efeito)).opcoes.map(o => o.efeito), aceita = ops.indexOf('galo.fa.aceitar');
    const E = await elenco([]);
    const c = { ...E, rotulo: 'Apresentação das Torres de Ruptura, com o Galo', roteiro: R, fim: 'Encerrar', ganhou: false,
      aoPular: () => { pulou = true },
      // virar fã: a primeira resposta vale para sempre; quem já recusou não recebe a Essência ao rever a cena
      escolheu: async (_, i) => {
        const r = await PONTE.torre({ op: 'fa', aceitar: i === aceita, antes: D.galoFa }); if (!r.ok) return r;
        D.galoFa = r.fa; if (r.ganhou) { c.ganhou = true; T.ess += 1; refaz() }
        return { ok: true, opcao: i === aceita && !r.fa ? 1 - aceita : i };
      },
      palco: o => { if (o === 'some') { sumiu = true; QUARTO.presenca('galo', false) } },
      fecha: async () => {
        if (!sumiu && (c.completa || pulou)) QUARTO.presenca('galo', false);   // ele foi embora: só volta na próxima vez que você entrar na torre
        if (sumiu && !c.completa && !pulou) QUARTO.presenca('galo', true);   // saiu no meio: ele espera para retomar
        QUARTO.trava(false); ctx && ctx.fecha(); QUARTO.anuncia('Fim da apresentação.');
        if ((c.completa || pulou) && !D.galoVista) { const r = await PONTE.torre({ op: 'visto' }); if (r.ok) D.galoVista = true }
        if (c.completa) await APRESENTA.mostra('galo', { titulo: cru(T.npc.titulo) });
        if (QUEDA.caiu && (c.completa || pulou)) { QUEDA.chegou(); QUARTO.trava(true); setTimeout(() => QUARTO.linkSai('torres', 'O mapa das Torres'), 500) }   // só agora as Torres abrem no Sistema, com a porta
      } };
    CONVERSA.abre(c);
  }
  // uma Essência nova pode deixar o andar pronto: o estado é relido
  async function refaz() { hud(); const b = await PONTE.busca('torres'); if (!b.ok || !b.d.liberado) return; recebe(b.d.torres.find(t => t.id === tid)); hud(); portaAlvo = andar(atual()).st === 'pronto' ? 1 : vencidos() >= N ? .5 : .25; if (PREP) DECOR = decor(...PREP); QUARTO.acorda() }
  }
  return { traz };
})();
