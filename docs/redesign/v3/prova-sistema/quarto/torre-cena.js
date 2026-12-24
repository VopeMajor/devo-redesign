/* DEVO v3 · dentro da torre: o patamar da escada em pixel (no motor da Casa, cena.js) e as janelas do Sistema por cima.
   ?c=torre&t=campanha|imperador|observatorio|picadeiro. A mesma arte para as quatro torres; a cor da torre entra pela
   janela (o céu), pela luz no chão e pela porta do andar. O Anfitrião espera no patamar (a Ruptura não tem rosto).
   Andar: ficha (essência, chaves, recompensa) → subir → cena do andar → revelação. Dados em sistema/telas/torres-dados.js. */
(function () {
  if (!window.TORRES || !window.COMODOS) return;
  const { SOM, calmo, ICONE } = SIS;
  const D = TORRES, { POR, ROM } = D;
  const qs = new URLSearchParams(location.search);
  const tid = POR[qs.get('t')] ? qs.get('t') : 'imperador', T = POR[tid];
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const [CR, CG, CB] = rgb(T.cor), [CR2, CG2, CB2] = rgb(T.cor2);
  const N = T.andares.length;
  const vencidos = () => D.E.vencidos[tid];
  const atual = () => Math.min(N, vencidos() + 1);
  const NPCID = T.npc.id && ANIMA.ELENCO[T.npc.id] ? T.npc.id : null;
  const NX = 178, NY = 236;   // onde o Anfitrião espera: à esquerda da passadeira, de frente para quem chega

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
    portaAlvo = D.andar(tid, atual()).st === 'pronto' ? 1 : vencidos() >= N ? .5 : .25; porta = portaAlvo;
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
  // o objeto no nicho, 14×18
  const NICHO = {
    imperador: ['......33......', '.....3113.....', '.....1111.....', '......11......', '......22......', '.....1221.....', '......22......', '......22......', '......22......', '......22......', '......22......', '.....1221.....', '......22......', '......22......', '......22......', '.....1111.....', '....111111....', '...22222222...'],
    observatorio: ['..............', '..............', '...........3..', '..........131.', '.........1221.', '........1221..', '.......1221...', '......1221....', '.....1221.....', '....1221......', '...1221.......', '..1221........', '..111.........', '...2..........', '..2.2.........', '.2...2........', '2.....2.......', '22222222......'],
    picadeiro: ['..............', '..............', '....111111....', '...1......1...', '..1..1111..1..', '..1.1....1.1..', '..1.1.33.1.1..', '..1..1111..1..', '...1......1...', '....111111....', '......22......', '......22......', '......22......', '.....2222.....', '......22......', '......22......', '.....1111.....', '...22222222...'],
    campanha: ['..............', '......3.......', '.....131......', '.....1311.....', '....13111.....', '....131.1.....', '...1311.11....', '...131..11....', '...1311.11....', '....1311.1....', '....13111.....', '.....1311.....', '.....131......', '......1.......', '..............', '..............', '....222222....', '...22222222...'],
  };
  function pinta(c, mapa, x0, y0, cores) { mapa.forEach((l, y) => [...l].forEach((ch, x) => { const k = cores[ch]; if (k) { c.fillStyle = k; c.fillRect(x0 + x, y0 + y, 1, 1) } })) }
  function decor(FD, SW, SH) {
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const c = cv.getContext('2d');
    const mix = (k, f) => `rgb(${(CR2 * f + 40 * (1 - f)) * k | 0},${(CG2 * f + 34 * (1 - f)) * k | 0},${(CB2 * f + 46 * (1 - f)) * k | 0})`, escuro = mix(.36, .6), meio = mix(.56, .62), claro = mix(.74, .66);
    // o estandarte da torre (cobre o estandarte cinza da arte): pano com dobras, barra bordada e rabo de andorinha
    const X0 = 132, X1 = 162, Y0 = 56;
    for (let y = Y0; y < 144; y++) for (let x = X0; x < X1; x++) {
      const u = x - X0, w = X1 - X0;
      if (y >= 126) { const d = y - 126, meio2 = w / 2; if (Math.abs(u + .5 - meio2) < d * .9 || u < d * .25 || u >= w - d * .25) continue; if (y > 142) continue }
      const dobra = (u % 10 === 0) ? 0 : (u % 10 === 1 || u % 10 === 9) ? 1 : 2;
      c.fillStyle = u === 0 || u === w - 1 ? escuro : dobra === 0 ? escuro : dobra === 1 ? meio : (u % 10 > 3 && u % 10 < 6 ? claro : meio); c.fillRect(x, y, 1, 1);
    }
    c.fillStyle = T.cor; for (const y of [60, 61, 120]) c.fillRect(X0 + 2, y, w0(), 1);
    function w0() { return X1 - X0 - 4 }
    c.fillStyle = `rgba(${CR},${CG},${CB},.55)`; for (let y = 63; y < 119; y += 2) { c.fillRect(X0 + 2, y, 1, 1); c.fillRect(X1 - 3, y, 1, 1) }
    // o emblema bordado em dobro (22×22), com sombra de 1 px
    const EM = EMB[tid].map(l => [...l].flatMap(ch => [ch, ch]).join('')).flatMap(l => [l, l]);
    // contorno de costura: cada pixel vazio vizinho do bordado fica escuro
    const cheio = (x, y) => y >= 0 && y < EM.length && x >= 0 && x < EM[0].length && EM[y][x] !== '.';
    c.fillStyle = 'rgba(8,5,12,.85)'; for (let y = -1; y <= EM.length; y++) for (let x = -1; x <= EM[0].length; x++) if (!cheio(x, y) && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) c.fillRect(136 + x, 70 + y, 1, 1);
    pinta(c, EM, 136, 70, { 1: T.cor, 2: T.cor2, 3: '#fff8e8', 4: `rgb(${CR2 * .35 | 0},${CG2 * .3 | 0},${CB2 * .35 | 0})` });
    // o relevo do fio: a metade de baixo de cada pixel duplo um tom mais escura
    c.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 1; y < EM.length; y += 2) for (let x = 0; x < EM[0].length; x++) if (cheio(x, y)) c.fillRect(136 + x, 70 + y, 1, 1);
    // a luz da cena: o lado das velas mais quente, o outro mais escuro, e a bainha gasta
    for (let y = Y0; y < 144; y++) { const g1 = c.getImageData(X0, y, X1 - X0, 1); for (let u = 0; u < X1 - X0; u++) { const o = u * 4; if (!g1.data[o + 3]) continue; const r = u / (X1 - X0), q = 1.18 - .42 * r - .25 * Math.max(0, (y - 100) / 44); g1.data[o] = Math.min(255, g1.data[o] * q + 10 * (1 - r)); g1.data[o + 1] = Math.min(255, g1.data[o + 1] * q * .97); g1.data[o + 2] = Math.min(255, g1.data[o + 2] * q * .9) } c.putImageData(g1, X0, y) }
    c.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[134, 128], [137, 131], [158, 129], [155, 133], [140, 137], [152, 139]]) c.fillRect(x, y, 1, 2); c.globalCompositeOperation = 'source-over';
    candeiasFixas(c);
    // o objeto no nicho, com um halo fraco da cor da torre por trás
    const hg = c.createRadialGradient(97, 98, 1, 97, 98, 16); hg.addColorStop(0, `rgba(${CR},${CG},${CB},.32)`); hg.addColorStop(1, `rgba(${CR},${CG},${CB},0)`);
    c.fillStyle = hg; c.fillRect(82, 80, 32, 32);
    const metal = tid === 'picadeiro' ? '#5a3a2a' : tid === 'campanha' ? '#2a2440' : '#6b5330';
    pinta(c, NICHO[tid], 90, 92, { 1: T.cor, 2: metal, 3: '#fffbe8' });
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
  const TRILHA = [[416, 148], [430, 132], [445, 116], [459, 99], [472, 82], [484, 64], [493, 45]];
  const posC = k => { const f = N > 1 ? k / (N - 1) * (TRILHA.length - 1) : 0, i = Math.min(TRILHA.length - 2, Math.floor(f)), r = f - i; return [Math.round(TRILHA[i][0] + (TRILHA[i + 1][0] - TRILHA[i][0]) * r), Math.round(TRILHA[i][1] + (TRILHA[i + 1][1] - TRILHA[i][1]) * r)] };
  function candeia(g, x, y, st) {
    // o braço: uma placa no muro, a haste e o copo
    g.fillStyle = 'rgb(12,10,16)'; g.fillRect(x - 1, y - 2, 3, 6); g.fillStyle = 'rgb(58,52,66)'; g.fillRect(x, y - 1, 1, 4);
    g.fillStyle = 'rgb(28,24,32)'; g.fillRect(x + 1, y + 1, 3, 1); g.fillRect(x + 3, y - 1, 1, 2);
    g.fillStyle = 'rgb(24,20,28)'; g.fillRect(x + 1, y - 2, 5, 2); g.fillStyle = 'rgb(96,86,102)'; g.fillRect(x + 1, y - 3, 5, 1); g.fillStyle = 'rgb(140,128,146)'; g.fillRect(x + 2, y - 3, 1, 1);
    if (st === 'trancado') {   // apagada: um toco de vela e a corrente pendurada no braço
      g.fillStyle = 'rgb(150,140,128)'; g.fillRect(x + 3, y - 5, 1, 2);
      g.fillStyle = 'rgb(84,80,92)'; for (let k = 0; k < 4; k++) g.fillRect(x + 5 + (k & 1), y + k * 2, 1, 1);
      g.fillStyle = 'rgb(150,144,160)'; g.fillRect(x + 5, y + 7, 2, 2); g.fillStyle = 'rgb(200,194,210)'; g.fillRect(x + 5, y + 7, 1, 1); g.fillRect(x + 2, y - 3, 1, 1); return;
    }
    g.fillStyle = 'rgb(236,226,204)'; g.fillRect(x + 3, y - 6, 1, 3); g.fillStyle = 'rgb(176,164,146)'; g.fillRect(x + 4, y - 5, 1, 2);   // a vela
  }
  function chama(g, x, y, cor, a) {
    g.globalCompositeOperation = 'lighter';
    const h = g.createRadialGradient(x + 3, y - 8, 0, x + 3, y - 8, 11); h.addColorStop(0, `rgba(${cor},${(.55 * a).toFixed(2)})`); h.addColorStop(1, `rgba(${cor},0)`);
    g.fillStyle = h; g.fillRect(x - 8, y - 19, 22, 22); g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgb(${cor})`; g.fillRect(x + 3, y - 10, 1, 4); g.fillRect(x + 2, y - 8, 3, 2); g.fillStyle = '#fff'; g.fillRect(x + 3, y - 8, 1, 2);
  }
  // cada candeia em escala 2 (o braço e a chama leem de longe como um andar)
  const em2 = (g, x, y, f) => { g.save(); g.translate(x, y); g.scale(2, 2); f(); g.restore() };
  function candeiasFixas(c) { for (let k = 0; k < N; k++) { const [x, y] = posC(k), st = D.andar(tid, k + 1).st; em2(c, x - 4, y + 2, () => { candeia(c, 0, 0, st); if (st === 'vencido') chama(c, 0, 0, `${CR},${CG},${CB}`, 1) }) } }
  function candeias(g, t, vivo) {
    for (let k = 0; k < N; k++) if (D.andar(tid, k + 1).st === 'pronto') { const [x, y] = posC(k), pul = vivo ? .55 + .45 * (Math.sin(t / 223) + 1) / 2 : 1; em2(g, x - 4, y + 2, () => chama(g, 0, 0, '255,255,255', pul)) }
  }
  /* a Ruptura não tem rosto: o encapuzado em pixel (torre-arte/capuz.py), na estatura dos outros Anfitriões.
     Dois quadros lado a lado: parado e a respiração. */
  const SEM = { l: 41, h: 86, im: new Image() };
  if (!NPCID) SEM.im.src = '../torre-arte/capuz.png?1';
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
    if (!NPCID && QUARTO.P && QUARTO.P.y >= NY) semRosto(g, t, vivo);
    // a porta do andar: luz da torre vazando pela soleira e pela junta das folhas (pulsa quando o andar está pronto)
    porta += (portaAlvo - porta) * (1 - Math.pow(.92, dt * 60 / 1000));
    const pulso = vivo && portaAlvo >= 1 ? (Math.sin(t / 380) + 1) / 2 : 0, a = Math.min(1, porta * (.55 + .45 * pulso) + flash);
    if (a > .02) {
      g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(410, 100, 4, 410, 100, 58); gr.addColorStop(0, `rgba(${CR},${CG},${CB},${(.3 * a).toFixed(3)})`); gr.addColorStop(1, `rgba(${CR},${CG},${CB},0)`);
      g.fillStyle = gr; g.fillRect(350, 40, 120, 120);
      const so = g.createLinearGradient(0, 136, 0, 148); so.addColorStop(0, `rgba(${CR},${CG},${CB},${(.7 * a).toFixed(3)})`); so.addColorStop(1, `rgba(${CR},${CG},${CB},0)`);
      g.fillStyle = so; g.fillRect(386, 138, 50, 10);   // a luz escorre da soleira para o degrau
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
    if (!NPCID && QUARTO.P && QUARTO.P.y < NY) semRosto(g, t, vivo);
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
    if (!window.SOM || !SOM.ligado || !QUARTO.P) return; const ac = SOM.ctx(false); if (!ac || ac.state !== 'running') return;
    const d = Math.hypot(QUARTO.P.x - 48, QUARTO.P.y - 196), vol = .05 * Math.max(0, 1 - d / 260); if (vol < .004) return;
    if (!ruidoV) { const n = ac.sampleRate * .03 | 0; ruidoV = ac.createBuffer(1, n, ac.sampleRate); const dd = ruidoV.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6) }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), gg = ac.createGain(); s.buffer = ruidoV; f.type = 'bandpass'; f.frequency.value = 2400 + Math.random() * 1800; f.Q.value = 2; gg.gain.value = vol;
    s.connect(f).connect(gg).connect(ac.destination); s.start();
  }
  /* ---------- a ficha do lugar ---------- */
  const rotEscada = () => vencidos() >= N ? 'Andares' : `Andar ${ROM[atual()]}`;
  const obj = {
    escada: { rot: rotEscada(), n: 'a escada da torre', acao: 'Ver os andares', verbo: 'ver os andares', ir: 'Ir até a escada (os andares)', abre: 'andar', fixa: true,
      zona: [336, 208, 390, 230], olha: 3, alvo: [358, 220], caixa: [372, 44, 444, 142], ancora: [408, 36] },
    sair: { rot: 'Sair', n: 'a saída da torre', acao: 'Sair da torre', verbo: 'sair', ir: 'Sair da torre (volta ao mapa)', sai: true,
      zona: [222, 316, 290, 334], olha: 0, alvo: [256, 326], caixa: [224, 300, 288, 336], ancora: [256, 334], saida: () => [[256, 334]],
      pisa: (P, dx, dy) => dy > .5 && P.y > 326 && P.x > 222 && P.x < 290, aviso: 'A saída leva ao mapa das Torres.' },
  };
  if (NPCID) obj.npc = { rot: T.npc.nome.replace(/^(O|A) /, ''), n: T.npc.nome.replace(/^O /, 'o ').replace(/^A /, 'a '), acao: 'Falar', verbo: 'falar', ir: `Falar com ${T.npc.nome.replace(/^O /, 'o ').replace(/^A /, 'a ')}`, abre: 'npc',
    zona: [NX - 30, NY - 6, NX + 30, NY + 16], olha: 1, alvo: [NX + 22, NY + 4], caixa: [NX - 18, NY - 90, NX + 18, NY], ancora: [NX, NY - 96] };

  COMODOS.torre = {
    k: T.nome, n: 'O patamar', titulo: T.nome,
    rotulo: `O patamar da ${T.nome}. Ande com as setas ou WASD; E examina o que estiver perto.`,
    nada: 'Nada para examinar aqui. Chegue perto da escada, da saída' + (NPCID ? ` ou de ${obj.npc.n}.` : '.'),
    img: 'img/torre.png',
    saida: '../sistema/index.html#torres', saidaRot: 'O mapa das Torres',
    borda: [12, 186, 500, 334],
    bloq: [
      [24, 180, 72, 198],     // o candelabro
      [344, 150, 512, 207],   // a escada
      [420, 150, 512, 220],   // a parede curva da escada
      ...(NPCID ? [] : [[NX - 13, NY - 7, NX + 13, NY + 3]]),   // a silhueta sem rosto
    ],
    obj,
    npc: NPCID ? { [NPCID]: { x: NX, y: NY, dir: 0, bloq: [NX - 13, NY - 7, NX + 13, NY + 3] } } : {},
    entradas: { fora: { pos: [256, 346], rota: [[256, 292]], dir: 3, calmo: [256, 292] } },
    entrada: 'fora',
    passo: [.07, 1500],   // pedra: mais seco e agudo que a madeira da Casa
    prepara, atras, frente,
    luz(x, y) { const d = Math.hypot(x - 48, y - 196); return { quente: .06 + .12 * Math.max(0, 1 - d / 150), escuro: 0 } },
    sombra: () => 'rgb(96,90,110)',
    janela(o, ctx) { if (o.abre === 'npc') return falaNpc(ctx); ficha(ctx) },
    entrou() {
      document.body.classList.add('em-torre');
      const k = $('.onde .k'); if (k && T.nome.endsWith(T.curto)) k.innerHTML = `<span class="pre">${esc(T.nome.slice(0, -T.curto.length))}</span>${esc(T.curto)}`;
      hud(); if (qs.get('cena') === 'galo' && tid === 'imperador') { const tenta = (k = 0) => { const n = QUARTO.NPC.galo; if (n && n.folha && QUARTO.FOLHA) apresentacao(); else if (k < 50) setTimeout(() => tenta(k + 1), 100) }; setTimeout(tenta, calmo.matches ? 0 : 900) } },
  };

  /* ---------- a faixa do Sistema na barra: X/N, essências e chaves ---------- */
  const CRISTAL = () => D.CRISTAL(T, true);
  const CHAVE = D.CHAVE;   // a mesma chave gravada do mapa
  // o selo do andar em gravura (torre-arte/prepara.py); o romano entra no escudo do meio
  const SELO = (n, mini) => `<span class="selo-g${mini ? ' mini' : ''}" aria-hidden="true"><i class="co"></i><i class="ti"></i>${mini ? '' : `<b>${ROM[n]}</b>`}</span>`;
  function hud() {
    let h = $('#hudT');
    if (!h) {
      h = document.createElement('button'); h.type = 'button'; h.id = 'hudT'; h.className = 'hud-t'; h.title = 'Ver os andares'; $('.barra-q .acoes').prepend(h);
      h.onclick = () => { if (subindo || document.body.classList.contains('janela') || (window.CONVERSA && CONVERSA.aberta)) return; SOM.tocar('toque', .5); QUARTO.trava(true); ficha({ fecha: () => QUARTO.trava(false) }) };
    }
    { const st = vencidos() >= N ? 'fim' : D.andar(tid, atual()).st; document.body.classList.toggle('porta-pronta', st === 'pronto'); document.body.classList.toggle('porta-fim', st === 'fim') }
    document.body.style.setProperty('--cor', T.cor); document.body.style.setProperty('--cor2', T.cor2); document.body.style.setProperty('--cor-txt', T.corTxt);
    const v = vencidos(), ch = T.tipo === 'secundaria' ? D.chaves(tid) : null;
    const pede = T.tipo === 'principal' && v < N ? Object.entries(T.andares[v].ch || {}) : [];   // a principal: as chaves que o próximo andar pede
    h.innerHTML = `<span class="pips" aria-hidden="true">${T.andares.map((_, k) => `<i class="${k < v ? 'v' : ''}"></i>`).join('')}</span><b aria-hidden="true">${v}/${N}</b>
<span class="rc" aria-hidden="true">${CRISTAL('h')}<b>${D.E.ess[tid]}</b></span>${ch != null ? `<span class="rc" aria-hidden="true">${CHAVE(T)}<b>${ch}</b></span>` : ''}${pede.map(([k, q]) => `<span class="rc" aria-hidden="true">${CHAVE(POR[k])}<b>${Math.min(D.chaves(k), q)}/${q}</b></span>`).join('')}
<span class="so-leitor">Ver os andares. ${v} de ${N} vencidos. Essências: ${D.E.ess[tid]}.${ch != null ? ` Chaves: ${ch}.` : ''}${pede.map(([k, q]) => ` Chave do ${POR[k].curto}: ${D.chaves(k)} de ${q}.`).join('')}</span>`;
    // a etiqueta da escada diz o andar da vez
    const m = document.querySelector('#marcas [data-o="escada"] b'); if (m) m.textContent = rotEscada();
    if (QUARTO.OBJ.escada) QUARTO.OBJ.escada.rot = rotEscada();
  }

  /* ---------- a ficha do andar (janela do Sistema por cima do pixel) ---------- */
  const LUZ = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>`;
  const XIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  let voltaFoco = null;
  function veu(html, cls = '') {
    voltaFoco = document.activeElement;
    const v = document.createElement('div'); v.className = 'veu veu-q veu-t ' + cls; v.innerHTML = html; v.style.setProperty('--cor', T.cor); v.style.setProperty('--cor2', T.cor2);
    document.body.append(v); document.body.classList.add('janela'); ['#palco', '.barra-q', '#ctl'].forEach(q => { const n = $(q); if (n) n.inert = true });
    SIS.abrir(v.firstElementChild, 'abre'); return v;
  }
  function fechaVeu(v, depois) {
    SIS.fechar(v.firstElementChild, () => { v.remove(); document.body.classList.remove('janela'); ['#palco', '.barra-q', '#ctl'].forEach(q => { const n = $(q); if (n) n.inert = false }); depois && depois() });
  }
  function ficha(ctx, sel = atual()) {
    const v = veu(`<section class="jan sis-janela ficha-and" role="dialog" aria-modal="true" aria-label="Andares, ${esc(T.nome)}" hidden>${LUZ}
<header class="cab"><span>Andares</span><button class="x" id="faX" type="button" aria-label="Fechar os andares">${XIS}</button></header>
<div class="fa-corpo">
  <div class="fa-coluna"><p class="fa-k" aria-hidden="true">Topo</p><ol class="fa-lista" role="listbox" aria-label="Andares da torre" aria-orientation="${matchMedia('(max-width:760px)').matches ? 'horizontal' : 'vertical'}"></ol><p class="fa-k" aria-hidden="true">Patamar</p></div>
  <div class="fa-ficha" id="faF"></div><p class="so-leitor" role="status" id="faLe"></p>
</div></section>`);
    const J = v.firstElementChild, L = $('.fa-lista', J), F = $('#faF', J);
    let fechou = false;
    const fecha = (depois) => { if (fechou) return; fechou = true; document.removeEventListener('keydown', tecla); fechaVeu(v, () => { if (depois) depois(); else { ctx.fecha(); voltaFoco && voltaFoco.focus && voltaFoco.focus({ preventScroll: true }) } }) };
    function pintaLista() {
      // do topo para baixo na tela (o andar I fica embaixo, perto do patamar)
      L.innerHTML = T.andares.map((a, k) => { const n = k + 1, s = D.andar(tid, n); return `<li role="option" tabindex="${n === sel ? 0 : -1}" aria-selected="${n === sel}" data-n="${n}" data-st="${s.st}"><span class="rn">${ROM[n]}</span><span class="tt">${esc(a.t)}</span><span class="so-leitor">, ${s.st === 'vencido' ? 'vencido' : s.st === 'pronto' ? 'pronto para subir' : s.falta}</span></li>` }).reverse().join('');
      L.querySelectorAll('li').forEach(li => li.onclick = () => { escolhe(+li.dataset.n) });
    }
    function escolhe(n, foco) { if (n === sel) return; sel = n; SOM.tocar('passa', .4); pintaLista(); pintaFicha(); if (foco === false) { const z = D.andar(tid, n); $('#faLe', J).textContent = `Andar ${ROM[n]}, ${T.andares[n - 1].t}: ${z.st === 'vencido' ? 'vencido' : z.st === 'pronto' ? 'pronto para subir' : z.falta}.` } if (foco !== false) L.querySelector(`[data-n="${n}"]`).focus({ preventScroll: true }) }
    function pintaFicha() {
      const s = D.andar(tid, sel), ess = D.E.ess[tid];
      const chs = Object.entries(s.a.ch || {}).map(([k, q]) => { const tem = D.chaves(k); return `<li class="${tem >= q ? 'ok' : 'falta'}"><span class="ic">${CHAVE(POR[k])}</span><span>Chave do ${esc(POR[k].curto)}</span><b>${Math.min(tem, q)} / ${q}</b></li>` }).join('');
      const bt = s.st === 'vencido' ? `<button type="button" class="bt" id="faRever"><span>Rever cena</span></button>`
        : s.st === 'pronto' ? `<button type="button" class="bt sim" id="faSobe"><span>Subir ao andar ${ROM[sel]}</span></button>`
        : `<button type="button" class="bt" aria-disabled="true" id="faNao"><span>${esc(s.falta)}</span></button>`;
      F.innerHTML = `<p class="fa-andar">Andar ${ROM[sel]} · ${esc(T.nome)}</p><h2 id="faT">${esc(s.a.t)}</h2>
<p class="fa-npc"><span>Em destaque</span> ${esc(T.npc.nome)}</p>
${s.st === 'vencido' ? `<p class="fa-feito">O andar já foi vencido.</p>` : `
<div class="fa-req"><span class="ic">${CRISTAL('f')}</span><span>Essência</span><b class="${ess >= s.custo ? 'ok' : 'falta'}">${Math.min(ess, s.custo)} / ${s.custo}</b></div>
${sel > 1 ? `<p class="fa-nota">Andar ${ROM[sel]}: o dobro do anterior.</p>` : ''}
${chs ? `<ul class="fa-ch">${chs}</ul><p class="fa-nota">Basta ter as chaves; elas não são gastas.</p>` : ''}`}
<p class="fa-rec"><span>Recompensa</span><i class="mini" aria-hidden="true">${T.tipo === 'secundaria' ? CHAVE(T) : SELO(sel, true)}</i>${T.tipo === 'secundaria' ? `Chave do ${esc(T.curto)}` : `Selo do andar ${ROM[sel]}`}</p>
<div class="fa-pe">${bt}</div>`;
      const sobe = $('#faSobe', F); if (sobe) sobe.onclick = () => fecha(() => subir(sel, ctx));
      const rever = $('#faRever', F); if (rever) rever.onclick = () => fecha(() => cena(sel, true, ctx));
      const nao = $('#faNao', F); if (nao) nao.onclick = () => { SOM.tocar('erro', .5); if (!calmo.matches) { J.animate([{ translate: '0 0' }, { translate: '-4px 0' }, { translate: '4px 0' }, { translate: '0 0' }], { duration: 260, iterations: 2 }); return } J.classList.add('nega-jan'); setTimeout(() => J.classList.remove('nega-jan'), 600) };
    }
    function tecla(e) {
      if (e.key === 'Escape') { e.preventDefault(); fecha(); return }
      const dl = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (e.target.closest && e.target.closest('.fa-lista') && (dl || e.key === 'Home' || e.key === 'End')) { e.preventDefault(); escolhe(e.key === 'Home' ? 1 : e.key === 'End' ? N : Math.max(1, Math.min(N, sel + dl))) }
      if (e.key === 'Tab') { const bs = [...J.querySelectorAll('button, [tabindex="0"]')].filter(b => !b.closest('[hidden]')); const k = bs.indexOf(document.activeElement); if (k < 0) return; e.preventDefault(); bs[(k + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus() }
    }
    document.addEventListener('keydown', tecla);
    $('#faX', J).onclick = () => fecha();
    v.addEventListener('pointerdown', e => { if (e.target === v) fecha() });
    pintaLista(); pintaFicha();
    setTimeout(() => { const b = $('#faSobe', F) || L.querySelector('[tabindex="0"]'); b && b.focus({ preventScroll: true }) }, 80);
  }

  /* ---------- subir: a porta acende, a íris fecha na cor da torre, a cena do andar ---------- */
  let subindo = false;
  function subir(n, ctx) {
    const r = D.sobe(tid); if (!r) { ctx.fecha(); return }
    QUARTO.trava(true); subindo = true;
    SOM.tocar('confirma', .7); flash = calmo.matches ? 0 : 1; portaAlvo = 1; QUARTO.acorda();
    QUARTO.P.r = 3;
    setTimeout(() => cena(n, false, ctx, r), calmo.matches ? 0 : matchMedia('(max-width:760px)').matches ? 250 : 650);
  }
  // a cena do andar: o título do andar como cartão do Sistema sobre o palco escurecido (o texto da cena vem do dono)
  function cena(n, rever, ctx, ganho) {
    QUARTO.trava(true);
    const a = T.andares[n - 1];
    const C = document.createElement('div'); C.className = 'cena-andar'; C.setAttribute('role', 'dialog'); C.setAttribute('aria-modal', 'true'); C.setAttribute('aria-labelledby', 'caT');
    C.style.setProperty('--cor', T.cor); C.style.setProperty('--cor2', T.cor2);
    C.innerHTML = `<div class="iris" aria-hidden="true"></div><div class="ca-chao" aria-hidden="true"></div>${NPCID ? (D.E.viu && D.E.viu[tid] ? '' : '<canvas class="ca-npc" width="80" height="96" aria-hidden="true"></canvas>') : '<canvas class="ca-npc sem" width="41" height="86" aria-hidden="true"></canvas>'}<div class="cartao"><p class="k">${esc(T.nome)}${rever ? ' · Rever cena' : ''}</p><p class="rn" aria-hidden="true">${ROM[n]}</p><h2 id="caT">Andar ${ROM[n]}<span>${esc(a.t)}</span></h2>
<p class="quem"><span>Em destaque</span> ${esc(T.npc.nome)}</p>
<button type="button" class="bt sim" id="caOk"><span>${rever ? 'Voltar ao patamar' : 'Continuar'}</span></button></div>`;
    const pc = $('#palco canvas'); if (pc && !matchMedia('(max-width:760px)').matches) { const r = pc.getBoundingClientRect(); C.style.setProperty('--ix', (r.left + 410 / 512 * r.width).toFixed(0) + 'px'); C.style.setProperty('--iy', (r.top + 96 / 341 * r.height).toFixed(0) + 'px') }
    document.body.append(C); document.body.classList.add('janela');
    if (!C.querySelector('.ca-npc')) C.classList.add('so-cartao');
    if (NPCID) { D.E.viu = D.E.viu || {}; if (!D.E.viu[tid]) { D.E.viu[tid] = 1; D.guarda() } } ['#palco', '.barra-q', '#ctl'].forEach(q => { const el = $(q); if (el) el.inert = true });
    // o Anfitrião em destaque, grande, atrás do cartão (o quadro parado de frente da folha dele)
    const cn = $('canvas.ca-npc', C), nf = NPCID && QUARTO.NPC[NPCID] && QUARTO.NPC[NPCID].folha;
    if (cn && nf) { const x = cn.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(nf, 0, 0, 80, 96, 0, 0, 80, 96) }
    const cs = $('canvas.ca-npc.sem', C); if (cs) { const d = () => desenhaSem(cs.getContext('2d'), 0, 0, 0); SEM.im.complete ? d() : SEM.im.addEventListener('load', d) }
    SOM.tocar('sobe', .6);
    void C.offsetWidth; requestAnimationFrame(() => C.classList.add('on'));
    const ok = $('#caOk', C); setTimeout(() => ok.focus({ preventScroll: true }), calmo.matches ? 0 : 700);
    let saiu = false;
    const sai = () => { if (saiu) return; saiu = true; ok.setAttribute('aria-disabled', 'true'); document.removeEventListener('keydown', tk); C.classList.add('sai'); setTimeout(() => { C.remove(); const segue = () => { if (rever) volta(ctx); else revela(n, ganho, ctx) }; if (NPCID && window.CONVERSA) { $('#palco').inert = false; vnAndar(n, segue) } else segue() }, calmo.matches ? 0 : 320) };
    const tk = e => { if (e.key === 'Escape' && !e.repeat) { e.preventDefault(); sai() } };
    document.addEventListener('keydown', tk);
    ok.onclick = sai;
  }
  /* a cena do andar em VN: o Anfitrião de perto atrás da caixa. O texto da cena é do dono e ainda não existe:
     a caixa diz isso pelo Sistema, sem fala inventada. */
  function vnAndar(n, depois) {
    const npc = QUARTO.NPC[NPCID]; if (!npc || !npc.folha || CONVERSA.aberta) { depois(); return }
    const ap = QUARTO.EU.ap || {};
    CONVERSA.abre({
      quem: NPCID, nome: T.npc.nome.replace(/^(O|A) /, ''), rotulo: `Cena do andar ${ROM[n]}, ${T.andares[n - 1].t}`, genero: ap.rosto === 'menina' ? 'a' : 'o', fim: 'Continuar',
      roteiro: [{ e: `Andar ${ROM[n]} · ${T.andares[n - 1].t} | A cena deste andar ainda vai receber o texto.`, com: NPCID }],
      falante: { [NPCID]: npc.ator, eu: QUARTO.J }, folhas: { [NPCID]: npc.folha, eu: QUARTO.FOLHA }, elenco: { [NPCID]: ANIMA.ELENCO[NPCID], eu: ANIMA.ELENCO.jogador },
      fecha: depois,
    });
  }
  function volta(ctx) {
    subindo = false; document.body.classList.remove('janela'); if (PREP) DECOR = decor(...PREP);
    ['#palco', '.barra-q', '#ctl'].forEach(q => { const el = $(q); if (el) el.inert = false });
    portaAlvo = D.andar(tid, atual()).st === 'pronto' ? 1 : vencidos() >= N ? .5 : .25;
    hud(); QUARTO.trava(false); ctx.fecha && ctx.fecha();
  }

  /* ---------- a revelação: ativação → suspense → revelação (com Pular) ---------- */
  function revela(n, ganho, ctx) {
    ['#palco', '.barra-q', '#ctl'].forEach(s => { const el = $(s); if (el) el.inert = true });   // a conversa soltou tudo: só a recompensa recebe foco
    const R = document.createElement('div'); R.className = 'revela-t'; R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-labelledby', 'rvT');
    R.style.setProperty('--cor', T.cor); R.style.setProperty('--cor2', T.cor2);
    const chave = ganho && ganho.chave;
    R.innerHTML = `<div class="rv-fundo" aria-hidden="true"></div>
<div class="rv-palco"><div class="rv-aneis" aria-hidden="true"><i></i><i></i><i></i></div><span class="rv-runa" aria-hidden="true"></span>
<div class="rv-emb" aria-hidden="true">${chave ? CHAVE(T, true) : SELO(n)}</div></div>
<div class="rv-txt"><p class="rv-k" id="rvFase">Ativação</p><h2 id="rvT" tabindex="-1">${chave ? `Chave do ${esc(T.curto)}` : `Andar ${ROM[n]} vencido`}</h2>
<p class="rv-d">${chave ? 'Guardada no seu inventário. Abre andares da torre principal.' : `${esc(T.andares[n - 1].t)}`}</p></div>
<div class="rv-pe"><button type="button" class="bt" id="rvPula"><span>Pular</span></button><button type="button" class="bt sim" id="rvOk" hidden><span>Continuar</span></button></div>
<p class="so-leitor" aria-live="assertive" id="rvLe"></p>`;
    document.body.append(R);
    const fase = f => { R.dataset.f = f; $('#rvFase', R).textContent = { ativa: 'Ativação', suspense: 'Revelando', revela: chave ? 'Recompensa' : T.nome }[f] };
    const ts = []; const dep = (fn, ms) => ts.push(setTimeout(fn, ms));
    const fim = () => {
      ts.forEach(clearTimeout); fase('revela'); const giro = $('.rv-runa', R).getAnimations().find(a => a.animationName); if (giro) giro.updatePlaybackRate(5 / 90); R._tRev = performance.now(); SOM.tocar(chave ? 'premio' : 'acerto', .8);
      $('#rvPula', R).hidden = true; const ok = $('#rvOk', R); ok.hidden = false; ok.focus({ preventScroll: true });
      $('#rvLe', R).textContent = chave ? `Chave do ${T.curto}. Guardada no seu inventário. Abre andares da torre principal.` : `Andar ${ROM[n]} vencido.`;
    };
    fase('ativa'); requestAnimationFrame(() => R.classList.add('on'));
    $('#rvPula', R).focus({ preventScroll: true });
    if (calmo.matches) fim();
    else { SOM.tocar('abre', .5); dep(() => { fase('suspense'); SOM.tocar('rolar', .5) }, 900); dep(fim, 2300) }
    $('#rvPula', R).onclick = fim;
    let foi = false;
    const tk = e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return } if (e.key !== 'Escape' || e.repeat) return; e.preventDefault(); if (R.dataset.f === 'revela') { if (performance.now() - (R._tRev || 0) > 400) $('#rvOk', R).click() } else fim() };
    document.addEventListener('keydown', tk);
    $('#rvOk', R).onclick = () => { if (foi || (!calmo.matches && performance.now() - (R._tRev || 0) < 400)) return; foi = true; document.removeEventListener('keydown', tk); R.classList.add('sai'); setTimeout(() => { R.remove(); volta(ctx); QUARTO.anuncia(chave ? `Andar ${ROM[n]} vencido. Chave do ${T.curto} guardada.` : `Andar ${ROM[n]} vencido.`) }, calmo.matches ? 0 : 300) };
  }

  /* ---------- falar com o Anfitrião ---------- */
  function olha(n) { const P = QUARTO.P, a = n.ator; a.dir = P.x < a.x - 8 ? 1 : P.x > a.x + 8 ? 2 : P.y > a.y ? 0 : 3; QUARTO.P.r = P.x < a.x - 8 ? 2 : P.x > a.x + 8 ? 1 : P.y > a.y ? 3 : 0; QUARTO.acorda() }
  function falaNpc(ctx) {
    const n = QUARTO.NPC[NPCID]; if (n) olha(n);
    if (tid === 'imperador') { apresentacao(ctx); return }
    ficha(ctx);   // os outros Anfitriões mostram os andares da torre deles (as falas vêm do dono)
  }
  /* a apresentação das Torres pelo Galo (texto LITERAL do dono, lib/devo/torres/galo.ts; só a formatação muda) */
  const GALO = [
    { g: 'E aí, mané! Qual é a tua?' },
    { esc: ['Qual é a minha?', 'Quem é você?', 'Onde... Onde eu tô?'].map(t => ({ t, resp: [{ g: 'Hm? Sai daí, pô! Eu sou O Galo. Todos os bons me conhecem, tá ligado? Comigo não tem lenga-lenga, nem mimimi. Eu sou pura adrenalina!' }] })) },
    { esc: ['Isso não faz sentido!', 'Tá...', 'O que significa essa fra—'] },
    { g: 'Pode me chamar de O Melhor Contador de Histórias, se quiser. Também aceito Mestre do Universo, caso prefira. Agora, cala a boquinha, cala aí, que o maioral vai te mandar a real!' },
    { g: 'É chato esse tal de trabalho... Não é? Eu sei, eu sei. [Pausa dramática] Mas é pra isso que eu tô aqui!' },
    { g: 'Vou mandar o papo. Então presta atenção, sacou?' },
    { g: 'Dizem por aí que uma torre baixa nada mais é do que uma casa que se autointitula torre...' },
    { g: 'Besteira. [Dedo do meio censurado.]' },
    { g: 'As Torres de Ruptura são tipo essa parada aí. Uma das paradas fundamentais desse sistema mal-assombrado! É por meio delas que você, {jogador|jogadora} newbie, consegue descobrir mais sobre esse mundão — incluindo sua condição como Record e outras coisinhas do tipo.' },
    { esc: [
      { t: 'Record... Me disseram o que é, mas sinto que ainda não entendi direito.', resp: [{ g: 'Gente que não presta.' }] },
      { t: 'Eu sou {obrigado|obrigada} a participar dessas torres?', resp: [{ g: 'Pode ser meio cansativo de vez em quando, mas, se quiser evoluir pra valer, é bom ficar de olho nessas belezinhas. E não, ninguém tá te obrigando a nada. A vida é tua, mané! Tu que sabe.' }] },
      { t: 'Como faço isso?', resp: [{ g: 'Calma, coisa fofa. É nessas horas que aquela parada estranha acontece...' }] },
    ] },
    { esc: ['Parada estranha?', '...'] },
    { sis: { titulo: 'Torre de Ruptura', pars: ['Cada torre permite que você avance de maneira imersiva pela narrativa enquanto conquista algumas das diversas recompensas exclusivas disponíveis em seu interior.'] } },
    { sis: { titulo: 'Sobre as Torres de Ruptura', pars: ['As Torres de Ruptura possuem temáticas próprias e, normalmente, representam uma jornada de conexão entre seu personagem e o NPC em destaque. Elas podem integrar diretamente a trama principal ou funcionar como histórias específicas, com objetivos bastante variados.'] } },
    { esc: ['Não aconteceu nada.', 'Você é maluco?'].map(t => ({ t, resp: [{ g: 'Shhh... Quem precisa saber já sabe. Mas aí, mané! Presta bastante atenção agora, beleza?' }] })) },
    { g: 'Avançar numa torre nem sempre significa apenas cumprir as tarefas que aparecem pelo caminho tempestuoso da sua jornada...' },
    { g: 'Algumas delas exigirão algo que eu e meus parças chamamos de Essência de Afinidade.' },
    { esc: [
      { t: 'Você tem amigos?', resp: [{ g: 'Aí, tá querendo apanhar, é?!' }] },
      { t: 'Parças?', resp: [{ g: 'Os melhores entre os melhores, meu chapa!' }] },
      { t: 'Essência?', resp: [{ g: 'Ah, essas belezuras você consegue fazendo favores e outras coisinhas por aí. Sabe como é, né? Uma mão lava a outra!' }] },
    ] },
    { esc: ['Entendi...', 'Não sei se eu tô acompanhando.', 'Avisa quando for explicar direito.'] },
    { g: 'Ah, shiu... Vai acontecer aquilo de novo.' },
    { sis: { titulo: 'Essência de Afinidade', pars: ['Uma Essência de Afinidade funciona como uma moeda de desbloqueio ou um ingresso. Só que, em vez de ser usada numa máquina qualquer, ela permite o acesso a novos andares que exijam uma quantidade e um tipo específicos de essência.', 'Cada Essência de Afinidade corresponde a uma torre ou categoria específica de torre. Todas podem ser adquiridas por meio de interações com NPCs importantes.'] } },
    { esc: ['Não aconteceu nada... De novo.', 'Você é mesmo maluco.'] },
    { g: 'Aqui, ó! Se você aceitar ser meu fã, eu te dou uma dessas. E aí, qual vai ser?' },
    { esc: 'FA' },   // trocado na hora: a oferta vale uma vez só
    { g: 'Prontinho! Agora, se quiser saber quais essências você tem no momento e onde pode usá-las, basta dar uma olhadinha no inventário. O mesmo vale pras chaves, beleza?' },
    { esc: ['Certo.', 'Chaves...?'] },
    { g: 'Isso é tudo, pessoal! A gente se vê por aí. Bye-bye!' },
    { e: 'O Galo desaparece sem se despedir adequadamente.', palco: 'some' },
    { e: 'Uma torre normalmente contém entre cinco e oito andares. A cada andar superado, o número de essências exigido para o próximo andar dobra. Por isso, esteja sempre consciente de onde deve ou não gastar seus valiosos recursos.' },
  ];
  function apresentacao(ctx) {
    const n = QUARTO.NPC.galo; if (!n || !n.folha || !window.CONVERSA || CONVERSA.aberta) { ctx && ctx.fecha(); return }
    QUARTO.trava(true); olha(n);
    const jaFa = D.E.fa === 'aceitou' || D.E.fa === 'recusou';
    const roteiro = GALO.map(p => p.esc !== 'FA' ? p : { esc: [
      { t: 'Recusar', acao: true, resp: [{ g: 'Sério? Poxa, que chatice...', palco: jaFa ? null : 'recusa' }] },
      { t: 'Aceitar', acao: true, resp: [{ g: 'BOA! Sabia que você era inteligente, mané! [O Galo entrega uma Essência de Afinidade do Galo, Anfitrião do Arcano do Imperador.]', palco: jaFa ? null : 'aceita' }, ...(jaFa ? [] : [{ e: '+1 Essência de Afinidade do Galo' }])] },
    ] });
    const ap = QUARTO.EU.ap || {};
    CONVERSA.abre({
      quem: 'galo', nome: 'Galo', rotulo: 'Apresentação das Torres de Ruptura, com o Galo', roteiro,
      pular: ['owner', 'anfitriao'].includes((window.SIS && SIS.EST && SIS.EST.papel) || ''), genero: ap.rosto === 'menina' ? 'a' : 'o', fim: 'Encerrar',
      falante: { galo: n.ator, eu: QUARTO.J }, folhas: { galo: n.folha, eu: QUARTO.FOLHA }, elenco: { galo: ANIMA.ELENCO.galo, eu: ANIMA.ELENCO.jogador },
      palco: o => {
        if (o === 'aceita') { D.E.fa = 'aceitou'; D.E.ess.imperador += 1; D.guarda(); hud() }
        if (o === 'recusa') { D.E.fa = 'recusou'; D.guarda() }
        if (o === 'some') { n.alfaAlvo = 0; QUARTO.acorda() }
      },
      fecha: () => {
        D.E.galoVisto = true; D.guarda();
        n.alfaAlvo = 1; n.oculto = false; QUARTO.acorda();
        QUARTO.trava(false); ctx && ctx.fecha(); QUARTO.anuncia('Fim da apresentação.');
        try { const u = new URL(location.href); u.searchParams.delete('cena'); history.replaceState(null, '', u) } catch {}
      },
    });
  }
})();
