/* DEVO v3 · Catedral de Damasco em pixel, no motor da Casa (cena.js). ?c=igreja (a fachada entra sozinha antes).
   Primeira visita: a cena literal do Rup, da fachada ao altar. Depois: um corte pela fachada, a saudação, e você anda pela nave.
   Altar: Orar (uma prece por dia) e Oferendas; o resultado acontece na cena antes de ser escrito. Dados em igreja-dados.js.
   A equipe testa um resultado com /v3?forca=N (prece: 1 atendida, 0 sem resposta; ritual: a ordem de lib/devo/catedral.ts). */
(function () {
  if (!window.IGREJA || !window.COMODOS) return;
  const { SOM, calmo } = SIS, I = IGREJA, A = '/v3/quarto/igreja/';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const qs = new URLSearchParams(location.search), FOTO = document.documentElement.classList.contains('foto');
  const cel = () => innerWidth <= 760, deitado = () => innerWidth >= 600 && innerHeight <= 560;
  const espera = ms => new Promise(ok => setTimeout(ok, calmo.matches ? 0 : ms));
  const sorteia = (l, ch) => { let u = -1; try { u = +(localStorage.getItem(ch) ?? -1) } catch {} let k; do k = Math.floor(Math.random() * l.length); while (l.length > 1 && k === u); try { localStorage.setItem(ch, k) } catch {} return l[k] };
  const IMGS = {}, imagem = n => { if (IMGS[n]) return IMGS[n]; const i = IMGS[n] = new Image(); i.onload = () => window.QUARTO && QUARTO.acorda(); i.src = A + n; return i };   // só baixa quando a Igreja pede: a Casa e as Torres não carregam nada disto
  const pronta = i => i.complete && i.naturalWidth > 0;
  // quem abre a Igreja passa antes pela fachada: inteira na 1ª visita, um corte rápido nas outras
  I.comeco = () => RETORNO.barra() ? 'sala' : RETORNO.rua() ? 'rua' : !I.E.descoberta || !(calmo.matches || FOTO) ? 'fachada' : 'igreja';
  const NOME = { k: 'Catedral', n: 'de Damasco', titulo: 'Catedral de Damasco', fora: true, saida: 'sala', saidaRot: 'A sua casa' };
  const genero = () => PONTE.d.genero;

  /* ---------- sons da Igreja (sintetizados, baixos, no áudio do Sistema) ---------- */
  const som = (() => {
    const a = () => { const c = SOM.ligado ? SOM.ctx() : null; return c && c.state === 'running' ? c : null };   // áudio ainda preso pelo navegador: cala, em vez de tocar atrasado
    const tom = (f, t0, dur, vol, tipo = 'sine') => { const c = a(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05) };
    const ruido = (t0, dur, vol, freq, q = 1.2, sobe = 0) => { const c = a(); if (!c) return; const n = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (sobe ? Math.sin(Math.PI * i / d.length) : 1 - i / d.length); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + t0) };
    return {
      sino(v = 1) { for (const t of [0, 1.7]) for (const [f, d, k] of [[131, 3.6, .2], [262, 2.8, .1], [314, 2.4, .08], [392, 1.8, .05], [524, 1.3, .035]]) tom(f, t, d, k * v) },
      bate() { for (const t of [0, .42]) { tom(74, t, .42, .4, 'triangle'); ruido(t, .1, .3, 380) } },
      porta() { ruido(0, 1.1, .1, 520, 7, 1); ruido(.25, .8, .07, 940, 9, 1); tom(58, .95, .5, .28, 'triangle') },
      fogo() { ruido(0, .9, .2, 640, .7, 1); for (let k = 0; k < 9; k++) ruido(.5 + Math.random() * 1.6, .03, .12, 1900 + Math.random() * 1800, 2) },
      apaga(k) { ruido(k * .045, .09, .07, 2600, 1) },
      coro() { for (const [f, k] of [[262, .05], [330, .045], [392, .045], [523, .03]]) { tom(f, .05, 2.6, k); tom(f * 1.004, .1, 2.5, k * .7) } },
      grave() { tom(65, 0, 2, .22, 'triangle'); tom(69, .05, 1.9, .16, 'triangle') },
      vazio() { ruido(0, 1.1, .05, 420, .8, 1) },
    };
  })();

  /* ---------- a fachada ---------- */
  const LUA = () => imagem('lua.webp');
  let SINOS = null, tSino = -1e9, NEVOA = null, camF = 0, tPorta = 0;
  const PX = 326;   // o eixo da porta
  function preparaFora(FD, SW) {
    // os dois sinos: os pixels dourados saem da arte e balançam sobre o vão escuro da torre
    SINOS = [[192, 166, 222, 204], [431, 166, 461, 204]].map(([a, b, c, d]) => {
      const w = c - a, h = d - b, s = document.createElement('canvas'), f = document.createElement('canvas'); s.width = f.width = w; s.height = f.height = h;
      const x = s.getContext('2d'), z = f.getContext('2d'), im = x.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = ((b + j) * SW + a + i) * 4, r = FD[k], g = FD[k + 1], bl = FD[k + 2]; if (r > bl + 26 && r > 52) { const o = (j * w + i) * 4; im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = bl; im.data[o + 3] = 255; z.fillStyle = 'rgb(12,8,9)'; z.fillRect(i - 1, j - 1, 3, 3) } }
      x.putImageData(im, 0, 0); return { a, b, w, h, s, f };
    });
    // a névoa: manchas pontilhadas, uma tira que se repete
    NEVOA = document.createElement('canvas'); NEVOA.width = 652; NEVOA.height = 80; const n = NEVOA.getContext('2d'), im = n.createImageData(652, 80);
    for (let y = 0; y < 80; y++) for (let x = 0; x < 652; x++) {
      const u = x / 652 * 6.2832, v = Math.sin(u * 3 + y * .05) + Math.sin(u * 5 - y * .09 + 1.3) * .7 + Math.sin(u * 9 + y * .16) * .4, p = Math.sin(Math.PI * y / 80) * Math.max(0, v + .5) / 2.6;
      if (p > [[.12, .62], [.87, .37]][y & 1][x & 1] * .9) { const o = (y * 652 + x) * 4; im.data[o] = 150; im.data[o + 1] = 172; im.data[o + 2] = 184; im.data[o + 3] = 46 }
    }
    n.putImageData(im, 0, 0);
  }
  const LAMPIOES = [[250, 488, 22], [403, 488, 22], [202, 478, 30], [450, 478, 30], [250, 447, 26], [402, 447, 26], [270, 444, 14], [382, 444, 14]];
  COMODOS.fachada = {
    ...NOME, w: 652, h: 604, img: A + 'fora.webp', rotulo: 'A fachada da Catedral de Damasco, à noite.', nada: '',
    borda: [300, 478, 352, 512], bloq: [], obj: {}, npc: {}, passo: [.07, 1500], sempre: true, limpo: () => true,
    entradas: { fora: { pos: [PX, 508], rota: [[PX, 494]], dir: 3, calmo: [PX, 494] } }, entrada: 'fora',
    falhou, escala: (w, h, c) => c || deitado() ? 1 : Math.max(2, Math.floor(Math.min(w / 652, h / 604))),
    foco: (VW, VH) => ({ x: PX - VW / 2, y: camF * (604 - VH), v: .96 }),
    prepara: preparaFora,
    atras(g, t, vivo) {
      const c = QUARTO.camera();
      if (pronta(LUA())) { const p = c.VW < 500; g.globalCompositeOperation = 'lighten'; g.drawImage(LUA(), p ? 262 : 2, p ? -34 : 34 + Math.round(QUARTO.camera().y)); g.globalCompositeOperation = 'source-over' }
      const k = (performance.now() - tSino) / 1000;
      if (vivo && SINOS && k < 3.6) { const ang = Math.sin(k * 5.2) * Math.exp(-k * .7) * 7; SINOS.forEach((s, i) => { g.drawImage(s.f, s.a, s.b); for (let y = 0; y < s.h; y++) { const dx = y < 6 ? 0 : Math.round(ang * (i ? -1 : 1) * (y - 6) / (s.h - 6)); g.drawImage(s.s, 0, y, s.w, 1, s.a + dx, s.b + y, s.w, 1) } }) }
      if (tPorta) portaAbre(g, suave((performance.now() - tPorta) / 750), QUARTO.arteFora);
      LAMPIOES.forEach(([x, y, r], i) => halo(g, x, y, r, vivo ? .5 + .14 * Math.sin(t / 240 + i * 2) + .08 * Math.sin(t / 97 + i * 5) : .5));
    },
    frente(g, t, vivo) { if (!NEVOA) return; const a = Math.round(vivo ? t / 90 : 0) % 652, b = 651 - Math.round(vivo ? t / 140 : 0) % 652; for (const o of [0, 652]) { g.drawImage(NEVOA, o - a, 446); g.drawImage(NEVOA, o - b, 484) } },
    luz: () => ({ quente: .05, escuro: .12 }), sombra: () => 'rgb(80,84,96)',
    entrou() {
      vestido(); QUARTO.arte('fachada').then(i => { QUARTO.arteFora = i }); QUARTO.arte('igreja').catch(() => {}); ANIMA.folha(ANIMA.ELENCO.erick.folha);
      if (I.E.descoberta) { rapida(); return }
      const tenta = (k = 0) => { if (QUARTO.FOLHA) primeira(); else if (k < 80) setTimeout(() => tenta(k + 1), 60) }; tenta();
    },
  };
  // as duas folhas giram para dentro: cada linha do desenho da porta encolhe para a dobradiça, e a luz da nave sai pela fresta
  function portaAbre(g, k, im) {
    if (!im || k <= 0) return;
    for (let y = 349; y < 477; y++) {
      const h = Math.round(y < 397 ? 32 * (1 - Math.pow((397 - y) / 48, 1.7)) : 32); if (h < 2) continue; const l = Math.max(1, Math.round(h * (1 - .74 * k))), p = (y - 349) / 128;
      g.fillStyle = `rgb(${Math.round(70 + 150 * p)},${Math.round(32 + 92 * p)},${Math.round(16 + 34 * p)})`; g.fillRect(PX - h, y, h * 2, 1);
      g.drawImage(im, PX - h, y, h, 1, PX - h, y, l, 1); g.drawImage(im, PX, y, h, 1, PX + h - l, y, l, 1);
    }
    halo(g, PX, 440, 52, .9 * k, '255,190,100'); g.save(); g.translate(PX, 484); g.scale(1, .3); halo(g, 0, 0, 74, .8 * k, '255,180,90'); g.restore();
  }
  // o halo de uma luz, pintado uma vez e reaproveitado
  const HALO = {};
  function halo(g, x, y, r, a, cor = '255,150,60') {
    const id = cor + r; let h = HALO[id]; if (!h) { h = HALO[id] = document.createElement('canvas'); h.width = h.height = r * 2; const c = h.getContext('2d'), k = c.createRadialGradient(r, r, 0, r, r, r); k.addColorStop(0, `rgba(${cor},.62)`); k.addColorStop(.5, `rgba(${cor},.2)`); k.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = k; c.fillRect(0, 0, r * 2, r * 2) }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(h, x - r, y - r); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function vestido() { document.body.classList.add('em-igreja'); const r = $('#sair .rot'); if (r) r.textContent = 'Sair'; $('#sair').setAttribute('aria-label', 'Sair da Catedral e voltar para casa') }
  // o contorno de foco da cena só aparece para quem usa o Tab
  document.addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('por-tab') }, true); document.addEventListener('pointerdown', () => document.body.classList.remove('por-tab'), true);
  // a arte não chegou: nada de tela preta; diz o que houve e dá a saída
  let falhada = false;
  function falhou(e) {
    if (falhada) return; falhada = true; if (pulo) pulo.solta(); vestido(); $('.onde .k').textContent = NOME.k; $('.onde .n').textContent = NOME.n; CONVERSA.fecha(); aviso(false);
    console.error(e); breu(0, 200); document.body.classList.remove('em-cena'); document.body.classList.add('janela'); inerte(true); const D = document.createElement('div'); D.className = 'ig-res on n'; D.setAttribute('role', 'alertdialog'); D.setAttribute('aria-modal', 'true'); D.setAttribute('aria-labelledby', 'igF');
    D.innerHTML = '<h2 id="igF">A Catedral não carregou</h2><p>Confira sua conexão.</p><button type="button" class="bt sim"><span>Tentar de novo</span></button><button type="button" class="bt casa"><span>Voltar para casa</span></button>'; if (!QUARTO.C) { D.classList.add('so', 'veu-t'); D.innerHTML = `<section class="jan sis-janela">${LUZ}${D.innerHTML}</section>` } $('#palco').append(D);   // sem nenhuma arte: o aviso vem na janela do Sistema
    $('.sim', D).onclick = () => PONTE.entra('igreja'); $('.casa', D).onclick = () => PONTE.entra('sala'); const bs = [...D.querySelectorAll('button')], foca = () => { if (!D.contains(document.activeElement)) bs[0].focus() };
    document.addEventListener('keydown', ev => { if (ev.key !== 'Tab') return; ev.preventDefault(); bs[(bs.indexOf(document.activeElement) + 1) % 2].focus() }); foca(); setTimeout(foca, 450);   // a conversa devolve o foco ao fechar
  }
  // a rede está lenta: um aviso discreto depois de 0,8 s
  let tAv = 0; function aviso(on) { clearTimeout(tAv); const a = $('.ig-abrindo'); if (a) a.remove(); if (on) tAv = setTimeout(() => { const d = document.createElement('p'); d.className = 'ig-abrindo'; d.setAttribute('role', 'status'); $('#palco').append(d); d.textContent = 'Abrindo a Catedral...' }, 800) }
  // um toque (ou Enter, espaço, Esc) apressa a entrada: você já aparece no fim do caminho
  let pulo = null;
  const aoFim = () => { const P = QUARTO.P, r = P.rota; if (r && r.length) { const [x, y] = r[r.length - 1]; P.x = x; P.y = y; P.rota = null; P.auto = false; QUARTO.cola() } };
  function ouvePulo() {
    let ok; const toque = new Promise(r => { ok = r }), f = e => { if (e.type === 'keydown' ? !/^(Enter|Escape| )$/.test(e.key) : e.target.closest('.barra-q')) return; e.preventDefault(); pulo.feito = true; aoFim(); ok() };
    pulo = { feito: false, w: ms => pulo.feito ? Promise.resolve() : Promise.race([espera(ms), toque]), solta() { document.removeEventListener('pointerdown', f); document.removeEventListener('keydown', f); pulo = null } };
    document.addEventListener('pointerdown', f); document.addEventListener('keydown', f);
  }
  async function rapida() {   // visitas comuns: você já na porta, ela se abre
    QUARTO.trava(true); aviso(true); try { await QUARTO.arte('igreja') } catch (e) { falhou(e); return } aviso(false);
    camF = 1; QUARTO.corta(); QUARTO.guia(true); ouvePulo(); await pulo.w(260);
    som.porta(); tPorta = performance.now(); await pulo.w(420); if (!pulo.feito) await QUARTO.jogadorVai([[PX, 478]], 3); breu(1, 260); await espera(280);
    try { await QUARTO.entra('igreja', 'fachada') } catch (e) { falhou(e); return } breu(0, 420);
  }

  /* ---------- o breu (a passagem entre os lugares) ---------- */
  const negro = document.createElement('div'); negro.className = 'ig-negro'; negro.setAttribute('aria-hidden', 'true'); $('#palco').append(negro);
  function breu(v, ms) { negro.style.transitionDuration = (calmo.matches ? 0 : ms) + 'ms'; negro.style.opacity = v }

  /* ---------- a nave ---------- */
  const M = 354, CEN = 200;   // o eixo do altar e o meio da oferenda
  const APAG = () => imagem('nave-apagada-3.webp'), CH_O = () => imagem('chama-ouro.webp'), CH_V = () => imagem('chama-verm.webp'), CENA = id => imagem(`cena-${id}.webp`);
  // cada candelabro: o meio e as pontas das chamas (medidas na arte)
  const meia = [[44, [[42, 208], [47, 212]]], [76, [[70, 213], [76, 207], [82, 213]]], [127, [[119, 210], [127, 204], [134, 209]]], [172, [[165, 210], [172, 204], [179, 210]]], [222, [[216, 213], [222, 207], [228, 213]]], [257, [[252, 212], [257, 208], [262, 210]]], [317, [[310, 181], [316, 178], [322, 181]]]];
  const VELAS = [...meia, ...meia.map(([x, l]) => [708 - x, l.map(([a, b]) => [708 - a, b])])].sort((a, b) => Math.abs(b[0] - M) - Math.abs(a[0] - M)).map(([x, l]) => ({ x, y: l[1][1] + 4, l }));
  let RECO = null;
  function recortes() {   // cada candelabro apagado, com a borda esmaecida, para apagar um por um na maldição
    if (RECO || !pronta(APAG())) return RECO;
    return RECO = VELAS.map(v => { const c = document.createElement('canvas'); c.width = 64; c.height = 72; const x = c.getContext('2d'); x.drawImage(APAG(), v.x - 32, v.y - 30, 64, 72, 0, 0, 64, 72); x.globalCompositeOperation = 'destination-in'; const k = x.createRadialGradient(32, 30, 12, 32, 30, 32); k.addColorStop(0, '#000'); k.addColorStop(1, 'transparent'); x.fillStyle = k; x.fillRect(0, 0, 64, 72); return c });
  }
  const espelha = l => [...l, ...l.map(([a, b, c, d]) => [709 - c, b, 709 - a, d])];
  const COLUNA = espelha([[540, 0, 579, 296], [531, 288, 588, 361], [667, 0, 709, 293], [663, 341, 709, 361], [667, 293, 709, 341]]);
  const ER = [M + 34, 352], LADO = [M + 60, 277];   // onde o Erick espera (entre os bancos, abaixo do altar: não tapa o retábulo); ao lado do altar
  const baixo = () => cel() && !deitado() && innerHeight < 720;   // celular baixo: você entra mais perto, para o Erick caber na saudação
  const PE = () => cel() && !deitado() ? 342 : 308;   // onde você para diante do altar: no celular um passo atrás, para o altar e o Erick caberem inteiros acima da janela
  const erB = [0, 0, 0, 0];
  const POEIRA = Array.from({ length: 26 }, (_, k) => ({ x: 90 + (k * 67 % 530), y: k * 41 % 230, v: 2 + k % 4, f: k * 1.7 }));
  const MED = { alto: 0, larg: 0, c: null };   // o tamanho da janela do altar, medido só quando muda
  let foco = null, R = null, primeiraVez = false, saindo = false, ocupado = false;

  const obj = {
    // o limite da tela, atrás das colunas da esquerda: sem marca nem aviso (o Caminho Oculto, oculto-cena.js)
    limite: { rot: '', n: 'o Caminho Oculto', get ir() { return RETORNO.livre() ? 'Ir ao Berço Ritualístico' : undefined }, marca: false, soZona: true, vai: 'oculto', zona: [-9, -9, -8, -8], olha: 1, alvo: [13, 420], caixa: [0, 0, 1, 1], ancora: [0, 0], pisa: (P, dx) => dx < -.5 && P.x < 14.5 && P.y > 361, antes: () => OCULTO.atravessa() },
    altar: { rot: 'Altar', n: 'o altar', acao: 'Ir ao altar', verbo: 'usar o altar', ir: 'Ir até o altar (orar e oferendas)', abre: 'altar', zona: [M - 28, 296, M + 12, 346], olha: 3, get alvo() { return [M, PE()] }, caixa: [M - 46, 138, M + 46, 244], ancora: [M - 40, 172], lado: -20 },
    erick: { rot: 'Erick', n: 'Erick Zorak', acao: 'Falar', verbo: 'falar', ir: 'Falar com Erick Zorak', abre: 'erick', olha: 2, lado: 84 },
    sair: { rot: 'Sair', n: 'a porta da Catedral', acao: 'Sair', verbo: 'sair', ir: 'Sair da Catedral (volta para casa)', sai: true, fixa: true, zona: [M - 44, 484, M + 44, 508], olha: 0, alvo: [M, 498], caixa: [M - 44, 486, M + 44, 510], ancora: [M, 508], pisa: (P, dx, dy) => dy > .5 && P.y > 503 && Math.abs(P.x - M) < 46 },
  };
  /* o Grande Fragmento Arcano, meio escondido atrás da coluna do canto (Rup, 27/12): uma vez por pessoa, sem aviso nenhum além do brilho */
  const FR = [667, 335]; let tFr = 0, pegando = false;
  const brilho = { rot: '', n: 'algo no chão', marca: false, zona: [636, 318, 667, 356], olha: 2, alvo: [656, 338], caixa: [658, 322, 672, 338], ancora: [663, 320],
    async pega() {
      if (pegando) return; pegando = true; const t = '“Hm? O que é isso brilhando?”'; SOM.tocar('brilho', .5); SIS.toast(t); QUARTO.trava(true);
      const pede = I.fragmento(); await espera(1500); QUARTO.trava(false); const r = await pede; pegando = false;   // a rede lenta não prende ninguém: só o segundo pedido espera
      if (!r.ok) { SIS.falha(r.erro); return }
      delete QUARTO.OBJ.brilho; delete obj.brilho; if (r.novo) { tFr = SIS.calmo.matches ? 0 : performance.now(); SOM.tocar('premio', .6); const m = 'Você encontrou: Grande Fragmento Arcano'; SIS.toast(m) } QUARTO.acorda();
    } };
  function fragmento(g, t, vivo) {
    const [x, y] = FR, some = tFr ? lim((performance.now() - tFr) / 900) : 0; if (!obj.brilho && (!tFr || some >= 1)) return;
    const Y = y - Math.round(some * 26), a = 1 - some, p = vivo ? (t % 3600) / 3600 : .1, k = p < .22 ? Math.sin(p / .22 * Math.PI) : 0; g.globalAlpha = a;
    if (!some) { g.fillStyle = `rgba(214,92,140,${(.13 + k * .1).toFixed(2)})`; g.fillRect(x - 9, y, 15, 2); g.fillRect(x - 7, y + 2, 11, 1); g.fillStyle = 'rgba(6,8,10,.6)'; g.fillRect(x - 5, y, 9, 2) }
    [['#1b0f22', [[-1, -11, 2, 1], [-3, -9, 6, 1], [-4, -7, 8, 5], [-3, -2, 6, 2], [-1, 0, 2, 1], [-2, -10, 4, 9]]], ['#6c2f63', [[-3, -7, 6, 5], [-1, -10, 2, 10], [-2, -9, 4, 8]]], ['#b3527f', [[-3, -7, 3, 4], [-1, -9, 1, 7]]], ['#f3b7a8', [[-2, -7, 1, 3], [-1, -9, 1, 2]]]].forEach(([c, l]) => { g.fillStyle = c; for (const [i, j, w, h] of l) g.fillRect(x + i, Y + j, w, h) });
    halo(g, x, Y - 5, 15, .25 + k * .5); if (k > .15) { const L = Math.round(1 + k * 4); g.fillStyle = `rgba(255,240,214,${(k * .95 * a).toFixed(2)})`; g.fillRect(x - 2 - L, Y - 7, L * 2 + 1, 1); g.fillRect(x - 2, Y - 7 - L, 1, L * 2 + 1) }
    g.globalAlpha = 1;
  }
  function erickEm(x, y) {
    Object.assign(erB, [x - 13, y - 6, x + 13, y + 3]); const o = obj.erick, alto = y < 290;
    o.caixa = [x - 17, y - 92, x + 17, y]; o.ancora = [x, y - 97]; o.desvio = cel() ? 0 : alto ? 54 : 50; if (!cel()) o.ancora = [x, y - 62];   // ao lado da cabeça: não cobre as velas do altar
    o.zona = alto ? [x - 46, y - 5, x - 13, y + 22] : [x - 44, y - 6, x + 16, y + 26]; o.alvo = alto ? [x - 26, y + 7] : [x - 27, y + 10]; o.olha = 2;
    if (QUARTO_PRONTO()) QUARTO.refaz();
  }
  const QUARTO_PRONTO = () => window.QUARTO && QUARTO.CID === 'igreja';
  const erick = () => QUARTO.NPC.erick;
  erickEm(...ER);

  COMODOS.igreja = {
    ...NOME, w: 709, h: 512, img: A + 'nave-3.webp', sempre: true, limpo: () => ocupado,
    rotulo: 'A nave da Catedral de Damasco. Ande com as setas ou WASD; E examina o que estiver perto.',
    nada: 'Nada para examinar aqui. Chegue perto do altar, do Erick ou da porta.',
    borda: [6, 271, 703, 509],
    bloq: [
      [0, 0, 272, 312], [437, 0, 709, 312],   // as paredes dos lados
      ...espelha([[392, 281, 473, 300], [395, 298, 490, 320], [400, 320, 504, 342], [406, 342, 516, 367], [410, 367, 528, 397], [415, 397, 541, 446],
        [535, 316, 584, 361], [668, 312, 709, 361]]),   // só as colunas: as naves laterais são livres
    ],
    get frenteDe() { return R ? [] : [{ base: 361, rects: COLUNA }] },   // atrás das colunas grandes você some
    get obj() { if (I.E.fragmento) obj.brilho = brilho; else delete obj.brilho; return obj }, npc: { erick: { x: ER[0], y: ER[1], dir: 0, bloq: erB } },
    get entradas() { const y = baixo() ? 392 : cel() ? 452 : 402; return { fora: { pos: [M, 512], rota: [[M, y]], dir: 3, calmo: [M, y] }, oculto: { pos: [12, 420], rota: [[44, 420]], dir: 2, calmo: [44, 420] } } }, entrada: 'fora',
    passo: [.075, 1500], camY: 62,
    escala: (w, h, c) => deitado() ? 1 : Math.max(2, Math.floor(Math.min(w / (c ? 190 : 709), h / 512))),
    foco(VW, VH, ES) {
      if (!foco) return baixo() ? { y: 182 + Math.max(0, QUARTO.P.y - 392) * (512 - VH - 182) / 108 } : null;   // celular baixo: o Erick fica inteiro no quadro até você descer
      if (foco === 'sauda') return { y: 182 };
      if (foco === 'altar') {   // o altar no meio do que a janela deixa livre
        const { alto, larg, c } = MED;
        if (!alto) return { x: M - VW / 2, y: 100, v: .9 };
        if (cel()) return { x: M - VW / 2, y: (VB => (VB > 175 ? 354 : deitado() ? 226 : 249) - VB)((innerHeight - alto - 6 - c.top) / ES), v: .9 };   // ou você inteiro, ou o altar livre: nunca a cabeça cortada
        const livre = Math.min(VW, (innerWidth - larg - 24 - c.left) / ES); return { x: Math.max(M + 98 - livre, Math.min(M - 96, M - livre / 2)), y: 62, v: .9 };
      }
      return { x: M - VW / 2, y: deitado() ? 74 : cel() ? (baixo() ? 84 : R && R.tipo === 'ritual' ? 104 : 76) : Math.min(70, 512 - VH), v: .9 };
    },
    atras(g, t, vivo) {
      if (R) { ritual(g, t, vivo); return }
      velas(g, t, vivo, VELAS.length, 1); fragmento(g, t, vivo);
      if (vivo) { g.globalCompositeOperation = 'lighter'; for (const p of POEIRA) { const k = ((t / 1000 * p.v + p.y) % 230) / 230, a = Math.sin(Math.PI * k) * .3; g.fillStyle = `rgba(255,206,140,${a.toFixed(2)})`; g.fillRect(Math.round(p.x + Math.sin(t / 1700 + p.f) * 7), Math.round(70 + k * 230), 1, 1) } g.globalCompositeOperation = 'source-over' }
      if (OFER && pronta(CENA(OFER))) { g.globalAlpha = lim((performance.now() - tOfer) / 220); g.fillStyle = 'rgba(10,4,4,.75)'; g.fillRect(M - 10, 212, 20, 2); g.drawImage(CENA(OFER), M - 14, 186); g.globalAlpha = 1 }
    },
    luz(x, y) { const d = Math.hypot(x - M, y - 210); const perto = Math.max(0, 1 - d / 190), r = { quente: .012, escuro: R && R.escuro ? .14 * R.escuro : 0, tons: [[`rgba(255,176,92,${((.08 + .2 * perto) * (1 - (R && (R.mal || (R.ben || 0) * .6 || (x < M + 20 && R.luz)) || 0))).toFixed(2)})`, 'soft-light']] };
      if (R && R.mal) { r.tons = [...r.tons, [`rgba(196,70,78,${(R.mal * .62).toFixed(2)})`, 'multiply']]; r.fio = { cor: `rgba(255,84,78,${(R.mal * .85).toFixed(2)})`, dx: x > M + 20 ? 1 : 0, dy: x > M + 20 ? 0 : 1, ate: x > M + 20 ? DE_LADO : DE_CIMA } }   // o vermelho do fogo pega nos dois
      if (R && R.ben) { r.tons = [...r.tons, [`rgba(255,196,104,${(R.ben * .3).toFixed(2)})`, 'soft-light']]; r.fio = { cor: `rgba(255,214,130,${(R.ben * .85).toFixed(2)})`, dx: x > M + 20 ? 1 : 0, dy: x > M + 20 ? 0 : 1, ate: x > M + 20 ? DE_LADO : DE_CIMA } }   // e o ouro da bênção também
      if (R && R.luz && x < M + 20) { r.tons = [...r.tons, [`rgba(255,214,140,${(R.luz * .7).toFixed(2)})`, 'soft-light']]; r.fio = { cor: `rgba(255,232,170,${(R.luz * .7).toFixed(2)})`, dx: 0, dy: 1, ate: DE_CIMA } }   // a luz da prece toca você
      return r },
    sombra: () => 'rgb(84,82,78)',
    sair: despede, falhou,
    janela(o, ctx) { if (o.abre === 'erick') return conversa(ctx); QUARTO.trava(true); abreAltar('orar') },
    entrou() {
      aviso(false); vestido(); setTimeout(() => { APAG(); CH_O(); CH_V(); I.OFERENDAS.forEach(o => { CENA(o.id); imagem(`of-${o.id}.webp`) }) }, 900);
      erickEm(...ER);
      if (this.deBaixo) { this.deBaixo = false; return }   // subiu do Caminho Oculto: já estava aqui, ninguém cumprimenta de novo
      if (primeiraVez) return;
      // você entra andando com os controles presos até o Erick falar: nada se abre por cima da saudação
      const rota = QUARTO.P.rota; QUARTO.trava(true); QUARTO.guia(true); QUARTO.P.rota = rota;   // a trava apaga a caminhada de entrada; ela continua
      const tenta = (k = 0) => { const n = erick(); if (pulo && pulo.feito) aoFim(); if (n && n.folha && QUARTO.FOLHA && !QUARTO.P.auto) { if (pulo) pulo.solta(); QUARTO.guia(false); sauda() } else if (k < 100) setTimeout(() => tenta(k + 1), 60); else { if (pulo) pulo.solta(); QUARTO.guia(false); QUARTO.trava(false) } }; tenta();
    },
  };
  const DE_CIMA = [0, 8, 0, 58], DE_LADO = [27, 0, 44, 0];   // até onde o fio de luz alcança: some na cintura de quem está de frente para o fogo e no meio do corpo de quem está ao lado
  let tOfer = -1e6, OFER = null;   // a oferenda escolhida, em cima do altar
  function velas(g, t, vivo, n, forca) {   // n = quantos candelabros ainda acesos (os do altar são os últimos a apagar)
    for (let i = VELAS.length - n; i < VELAS.length; i++) {
      const v = VELAS[i], q = vivo ? Math.sin(t / 170 + i * 2) + Math.sin(t / 97 + i * 5) * .6 : 0;
      halo(g, v.x, v.y, 26, (.42 + q * .09) * forca);
      if (vivo) for (let k = 0; k < v.l.length; k++) { const s = Math.sin(t / 110 + i * 3 + k * 2.3); if (s > .35) { g.fillStyle = 'rgba(255,226,150,.75)'; g.fillRect(v.l[k][0] + (s > .8 ? 1 : 0), v.l[k][1] - 2, 1, 2) } }
    }
  }

  /* ---------- o que acontece no altar: o ritual e a prece (funções do tempo; R guarda o começo e o resultado) ---------- */
  const lim = x => Math.max(0, Math.min(1, x)), suave = x => { x = lim(x); return x * x * (3 - 2 * x) };
  const T = { arde: 500, revela: 2100, fim: { ben: 2900, mal: 3300, nada: 3000 }, pRevela: 1500, pFim: { sim: 2500, nao: 2100 } };
  let DIM = null;
  function escurece(g, a, cor = '8,5,6', raio = 170) {
    const id = cor + raio; if (!DIM || DIM.id !== id) { DIM = document.createElement('canvas'); DIM.id = id; DIM.width = 709; DIM.height = 512; const c = DIM.getContext('2d'), k = c.createRadialGradient(M, 196, 26, M, 196, raio); k.addColorStop(0, `rgba(${cor},0)`); k.addColorStop(1, `rgba(${cor},.8)`); c.fillStyle = k; c.fillRect(0, 0, 709, 512) }
    g.globalAlpha = a; g.drawImage(DIM, 0, 0); g.globalAlpha = 1;
  }
  // a chama: cada linha do desenho ondula, mais na ponta; k = quanto ela já subiu
  function chama(g, im, t, k, a, vivo, x0 = 0, x1 = 46) {
    if (!pronta(im) || k <= 0 || a <= 0) return; const h = 70, alto = Math.max(2, Math.round(h * k)); g.globalAlpha = a;
    for (let y = 0; y < alto; y += 2) { const sy = Math.min(h - 2, Math.floor(y / k)), p = 1 - sy / h, dx = vivo ? Math.round((Math.sin(sy * .16 + t / 95) * 1.7 + Math.sin(sy * .31 - t / 61) * 1.1) * p * 1.6) : 0; g.drawImage(im, x0, sy, x1 - x0, 2, M - 23 + x0 + dx, 213 - alto + y, x1 - x0, 2) }
    g.globalAlpha = 1;
  }
  function brasas(g, t, a, cores, vivo, n = 40) {
    for (let k = 0; k < n; k++) { const f = vivo ? ((t / 1000 * (.34 + k % 5 * .06) + k * .137) % 1) : k / n, b = a * (1 - f) * Math.min(1, f * 8); if (b < .05) continue; g.globalAlpha = b; g.fillStyle = cores[k % 3]; const s = f < .3 ? 2 : 1; g.fillRect(Math.round(M + Math.sin(k * 2.4 + f * 3) * (3 + f * f * 46)), Math.round(158 - f * 92), s, s) }
    g.globalAlpha = 1;
  }
  const OURO = ['#fff0c4', '#ffc05a', '#f07a34'], VERM = ['#ff9a82', '#e03a40', '#8a1a2a'];
  function ritual(g, t, vivo) {
    const u = R.pronto ? 1e6 : performance.now() - R.t0, z = R.saida ? 1 - suave((performance.now() - R.saida) / 650) : 1;   // z: a nave volta ao normal aos poucos
    if (R.tipo === 'prece') {
      const e = suave(u / 1100) * z, v = suave((u - T.pRevela) / 700) * z; R.escuro = e;
      velas(g, t, vivo, VELAS.length, 1 - e * .35);
      R.luz = R.sim ? v : 0; if (R.sim) R.escuro = e * (1 - v);
      if (!R.sim) { escurece(g, e * (.72 + .28 * v), '7,8,13', 190); return }
      escurece(g, e * (1 - v * .3), '8,5,6', 190);
      if (v > 0) {   // a luz desce da cruz até você
        const F = facho(), ate = Math.round((PE() - 46) * v); g.globalCompositeOperation = 'lighter'; g.globalAlpha = v; g.drawImage(F, 0, 0, F.width, ate, M - (F.width >> 1), 40, F.width, ate); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; halo(g, M, 176, 76, .8 * v, '255,200,110'); g.save(); g.translate(M, PE() - 2); g.scale(1, .34); halo(g, 0, 0, 62, .9 * v, '255,206,120'); g.restore();
        for (let k = 0; k < 34; k++) { const f = vivo ? (t / 1000 * (.09 + k % 4 * .02) + k * .13) % 1 : k / 34, b = Math.sin(Math.PI * f) * v; g.globalAlpha = b; g.fillStyle = k % 2 ? '#fff2cc' : '#ffcf74'; g.fillRect(Math.round(M + Math.sin(k * 2.4) * (8 + f * 34)), Math.round(60 + f * 230), 1 + k % 2, 1 + k % 2) } g.globalAlpha = 1;
      }
      return;
    }
    const mal = R.res === 'mal', nada = R.res === 'nada', e = suave(u / 600) * z, k = suave((u - T.arde) / 700) * z, v = lim((u - T.revela) / (T.fim[R.res] - T.revela)); R.escuro = e;
    const apagadas = mal ? Math.floor(v * z * VELAS.length + .001) : 0, morre = nada ? 1 - suave(v * 1.5) : 1;
    velas(g, t, vivo, VELAS.length - apagadas, 1 - e * .25);
    if (mal) recortes(); if (mal && RECO) for (let i = 0; i < apagadas; i++) g.drawImage(RECO[i], VELAS[i].x - 32, VELAS[i].y - 30);
    if (mal && v > .6 && pronta(APAG())) { g.globalAlpha = lim((v - .6) / .4) * .85 * z; g.drawImage(APAG(), 0, 0); g.globalAlpha = 1 }
    escurece(g, e * (nada ? .9 - .4 * v : .86), mal && v > .5 ? '10,3,6' : '8,5,6');
    const vv = mal ? suave(v * 2.2) : 0, f = k * morre; R.mal = vv * z; if (R.res === 'ben') { R.ben = k; R.escuro = e * .4 } if (nada) R.escuro = e * (1 - v * .6);
    if (f > .02) { halo(g, M, 186, 92, .8 * f * (1 - vv), '255,160,64'); if (vv) halo(g, M, 186, 92, .85 * f * vv, '220,34,46') }
    chama(g, CH_O(), t, f, (1 - vv) * Math.min(1, morre * 1.4), vivo); if (vv) chama(g, CH_V(), t, f, vv, vivo);
    // a oferenda no meio do fogo: atrás dela a chama inteira, na frente só as línguas de baixo; ela escurece queimando
    const o = CENA(R.of), some = Math.max(1 - z, nada ? suave(v * 1.3) : 0); if (pronta(o)) {
      g.fillStyle = 'rgba(10,4,4,.75)'; g.fillRect(M - 10, 212, 20, 2); g.globalAlpha = 1 - some;
      if (k > .1) { g.globalAlpha = k * (1 - some); g.drawImage(borda(R.of, vv > .5 ? '#ff6a5a' : '#ffd27a'), M - 15, 185); g.globalAlpha = 1 - some }   // o fio de luz do fogo em volta dela
      g.drawImage(o, M - 14, 186); const q = suave((u - T.arde - 500) / 1500) * (nada ? .8 : R.of === 'mascara' ? .08 : .26);
      if (q > 0) { const c = BRASA.getContext('2d'); BRASA.width = 28; BRASA.height = 28; c.drawImage(o, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = nada ? 'rgb(62,24,12)' : vv > .5 ? 'rgb(255,70,50)' : 'rgb(255,160,50)'; c.fillRect(0, 0, 28, 28); g.globalAlpha = q * (1 - some); g.drawImage(BRASA, M - 14, 186) } g.globalAlpha = 1;
      if (nada) cinza(g, t, some * z, vivo);
    }
    const im = vv > .5 ? CH_V() : CH_O(); if (f > .05 && pronta(im)) { chama(g, im, t, f, 1, vivo, 0, 11); chama(g, im, t + 300, f, 1, vivo, 36, 46); for (let i = 0; i < 6; i++) { const h = Math.round((4 + (vivo ? Math.sin(t / 88 + i * 1.9) * 1.6 : i % 2)) * f); if (h > 0) g.drawImage(im, 6 + i * 6, 46, 7, 24, M - 20 + i * 7, 215 - h, 7, h) } }
    if (f > .3) brasas(g, t, f, vv > .5 ? VERM : OURO, vivo, R.res === 'ben' && v > .1 ? 64 : 34);
    if (nada && v > .1) fumaca(g, t, lim(v * 2) * z, vivo);
  }
  // o que sobra do nada: um montinho de cinza com brasas que se apagam, e a fumaça pontilhada que sobe e se abre
  function cinza(g, t, a, vivo) {
    g.globalAlpha = a; [[9, 212, '#2c2627'], [8, 211, '#4a4243'], [6, 210, '#5f5656'], [4, 209, '#776d6b'], [2, 208, '#8f8480']].forEach(([w, y, c]) => { g.fillStyle = c; g.fillRect(M - w, y, w * 2, 1) });
    [[-6, 211], [-3, 210], [-1, 212], [2, 209], [4, 211], [6, 212]].forEach(([x, y], i) => { g.fillStyle = i % 2 ? '#c4bab4' : '#393132'; g.fillRect(M + x, y, 1, 1); const b = vivo ? .5 + .5 * Math.sin(t / 420 + i * 2.1) : .6; g.globalAlpha = a * b; g.fillStyle = '#f0803c'; g.fillRect(M + x + 1, y, 1, 1); g.globalAlpha = a }); g.globalAlpha = 1;
  }
  let FUMO = null;
  function fumaca(g, t, a, vivo) {
    if (!FUMO) { FUMO = document.createElement('canvas'); FUMO.width = 48; FUMO.height = 128; const c = FUMO.getContext('2d'), B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let y = 0; y < 128; y++) for (let x = 0; x < 48; x++) { const w = y / 128 * 6.2832, d = Math.abs(x - 24 + Math.sin(w * 2) * 4) / 24, n = 1 - d * 1.15 + Math.sin(w * 3 + x * .3) * .22 + Math.sin(w * 5 - x * .45) * .16; if (n * .8 > (B4[(y & 3) * 4 + (x & 3)] + .5) / 16) { c.fillStyle = n > .75 ? '#a9a6ac' : '#7d7a82'; c.fillRect(x, y, 1, 1) } } }
    const corre_ = vivo ? Math.floor(t / 46) : 0;
    for (let i = 0; i < 104; i++) { const p = i / 104, w = Math.round(5 + p * 40), dx = Math.round(Math.sin(p * 7 - (vivo ? t / 900 : 0)) * p * 7); g.globalAlpha = a * .62 * (1 - p) * Math.min(1, i / 6); g.drawImage(FUMO, 24 - (w >> 1), (127 - i + corre_) % 128, w, 1, M - (w >> 1) + dx, 207 - i, w, 1) } g.globalAlpha = 1;
  }
  const BORDA = {};
  function borda(id, cor) { const k = id + cor; if (BORDA[k]) return BORDA[k]; const c = BORDA[k] = document.createElement('canvas'); c.width = c.height = 30; const x = c.getContext('2d'); for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) x.drawImage(CENA(id), a, b); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, 30, 30); return c }
  let FACHO = null;
  function facho() {   // o facho de luz da prece, pintado uma vez
    if (FACHO) return FACHO; const c = FACHO = document.createElement('canvas'); c.width = 164; c.height = 310; const x = c.getContext('2d');
    for (let y = 0; y < 310; y++) { const w = 9 + y * .17; x.fillStyle = `rgba(255,212,130,${Math.max(0, .34 - y * .00095).toFixed(3)})`; x.fillRect(Math.round(82 - w * 1.35), y, Math.round(w * 2.7), 1); x.fillStyle = `rgba(255,232,176,${Math.max(0, .2 - y * .0006).toFixed(3)})`; x.fillRect(Math.round(82 - w * .7), y, Math.round(w * 1.4), 1) }
    return c;
  }
  const BRASA = document.createElement('canvas');

  /* ---------- o Erick desenhado: no quadro da conversa ele é como os outros (gente/erick-<pose>.webp); aqui, só quando ocupa a tela ---------- */
  const POSES = ['neutro', 'livro', 'sorriso', 'suspiro', 'observando', 'interessado', 'decepcionado', 'convite'], GENTE = '/v3/gente/erick-', arqDe = p => 'g-' + p + (/^(suspiro|decepcionado|convite|sorriso)$/.test(p) ? 2 : '');
  let pose = 'neutro';
  const src = modo => GENTE + (modo === 'perto' ? arqDe(pose) : 'inteiro2') + '.webp';
  const adianta = roteiro => { if (!primeiraVez) return; const l = new Set(['neutro']), anda = r => { for (const p of r || []) { if (p.pose) l.add(p.pose); for (const e of p.esc || []) if (e.resp) anda(e.resp) } }; anda(roteiro); const fila = ['inteiro2', ...[...l].map(arqDe)], um = () => { const n = fila.shift(); if (!n) return; const i = new Image(); i.onload = i.onerror = um; i.src = `${GENTE}${n}.webp` }; um() };   // uma de cada vez
  function muda(p) { if (!POSES.includes(p) || p === pose) return; pose = p; if (fig && fig.dataset.modo === 'perto') $('img', fig).src = src('perto') }
  function retratoArte(quem) { return fig || voz ? false : null }   // com o Erick ocupando a tela (ou só a voz dele), a conversa vai sem retrato

  /* o Erick ocupando a tela na 1ª visita: inteiro quando aparece; depois de perto, com a caixa cobrindo da cintura para baixo */
  let fig = null, voz = false;   // voz: só se ouve, ainda não se vê quem fala
  function figura(modo) {
    if (!modo) { document.body.classList.remove('ig-lado'); if (fig) { const f = fig; fig = null; f.classList.remove('on'); setTimeout(() => f.remove(), calmo.matches ? 0 : 420) } return }
    if (!fig) { fig = document.createElement('div'); fig.className = 'ig-fig'; fig.setAttribute('aria-hidden', 'true'); fig.innerHTML = '<i class="luz"></i><img alt="">'; (cel() ? $('#palco') : $('#mundo')).insertBefore(fig, $('.conversa')); fig.dataset.modo = modo; $('img', fig).src = src(modo); medeFig(); void fig.offsetWidth; fig.classList.add('on'); return }
    if (fig.dataset.modo === modo) return; const f = fig, i = $('img', f), n = new Image(); f.dataset.modo = modo; n.src = src(modo);
    const troca = () => { if (fig !== f || f.dataset.modo !== modo) return; i.src = src(modo); medeFig(); if (!calmo.matches) i.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 340, easing: 'cubic-bezier(.2,.7,.3,1)' }) };
    n.decode().then(troca, troca);
  }
  function medeFig() {
    if (!fig) return; const h = fig.clientHeight, i = $('img', fig), perto = fig.dataset.modo === 'perto', base = cel() ? 168 : 150, topo = cel() ? (perto ? 44 : 34) : perto ? 14 : 20;   // base: a altura comum da caixa, para a figura não pular quando ela cresce
    const lado = perto && deitado(); document.body.classList.toggle('ig-lado', lado); if (lado) { i.style.top = '8px'; i.style.height = Math.round((h - 16) / .63) + 'px'; i.style.transform = ''; return }   // celular deitado: o rosto de um lado, a caixa do outro
    i.style.top = topo + 'px'; i.style.height = Math.max(200, h - base - topo + (perto ? 70 : 0)) + 'px'; encaixa();
  }
  // a caixa cresce com falas longas e escolhas: de perto, o rosto sobe (e, se preciso, recua) para nunca ser cortado. O queixo fica a 53% da altura de todas as expressões
  let olhaCx = null;
  function encaixa() {
    if (!fig) return; const i = $('img', fig), jan = document.querySelector('.conversa .cv-jan'); if (fig.dataset.modo !== 'perto' || !jan || deitado()) { i.style.transform = ''; return }
    if (!olhaCx || olhaCx.de !== jan) { olhaCx && olhaCx.ro.disconnect(); olhaCx = { de: jan, ro: new ResizeObserver(encaixa) }; olhaCx.ro.observe(jan) }
    const F = fig.getBoundingClientRect(), esc = F.height / fig.clientHeight || 1, livre = (jan.parentNode.getBoundingClientRect().top - F.top) / esc + jan.offsetTop, topo = parseFloat(i.style.top), H = parseFloat(i.style.height), sobra = livre - 10 - H * .53;   // onde o topo pode ficar
    const y = Math.max(6, Math.min(topo, sobra)), k = Math.min(1, Math.max(120, livre - 16) / (H * .53));
    i.style.transform = y === topo && k === 1 ? '' : `translate(-50%,${(y - topo).toFixed(1)}px) scale(${k.toFixed(4)})`;
  }
  addEventListener('resize', medeFig);

  /* ---------- as conversas ---------- */
  const falante = () => ({ get erick() { const n = erick(); return n && n.ator }, eu: QUARTO.J });
  function fala(roteiro, extra = {}) {
    ocupado = true; adianta(roteiro); const n = erick(); if (n && !extra.quieto) olha();
    return new Promise(ok => { const ctx = { quem: 'erick', nome: 'Erick Zorak', rotulo: 'Conversa com Erick Zorak', roteiro, genero: genero(), falante: falante(), folhas: { eu: QUARTO.FOLHA }, elenco: { erick: ANIMA.ELENCO.erick, eu: ANIMA.ELENCO.jogador }, leve: true, retratoArte, aoPasso: p => { voz = !!p.voz; if (p.pose) muda(p.pose); if (extra.passo) extra.passo(p) }, ...extra, fecha: () => { ocupado = false; ok(ctx.saida || (ctx.completa ? 'completa' : '')) } }; CONVERSA.abre(ctx) });
  }
  function olha() { const n = erick(), P = QUARTO.P; if (!n) return; n.ator.olha(P.y > n.ator.y + 14 || Math.abs(P.x - n.ator.x) < 9 ? 0 : P.x < n.ator.x ? 1 : 2); P.r = P.y > n.ator.y + 26 ? 3 : P.x < n.ator.x ? 2 : 1; QUARTO.cola() }
  async function sauda() {
    QUARTO.trava(true); const [t, p] = sorteia(I.SAUDA, 'v3-igreja-sauda'); muda(p); QUARTO.P.r = 3;
    if (baixo()) foco = 'sauda'; await fala([{ g: t, pose: p }], { semSair: true, fim: 'Continuar', quieto: true }); foco = null; QUARTO.trava(false); QUARTO.anuncia('Você está na nave. O altar fica no fim do tapete.');
  }
  async function conversa() {
    QUARTO.trava(true); muda('neutro');
    const s = await fala([{ g: 'O que você deseja fazer?', pose: 'neutro' }, { esc: [{ t: 'Orar.', acao: true, resp: [{ fim: 'orar' }] }, { t: 'Oferecer uma oferenda.', acao: true, resp: [{ fim: 'ofer' }] }] }]);
    if (s === 'orar' || s === 'ofer') abreAltar(s); else { const n = erick(); if (n) n.ator.olha(n.ator.y < 290 ? 1 : 0); QUARTO.trava(false) }
  }
  async function despede() {
    if (saindo || ocupado) return; saindo = true; QUARTO.trava(true); const [t, p] = sorteia(I.ADEUS, 'v3-igreja-adeus'); muda(p);
    const s = await fala([{ g: t, pose: p }], { saiRot: 'Ficar', fim: 'Sair', quieto: true });
    if (!s) { saindo = false; const P = QUARTO.P; if (P.y > 494) { P.y = 490; P.r = 3; QUARTO.cola() } QUARTO.trava(false); return }   // mudou de ideia
    som.porta(); QUARTO.linkSai();
  }

  /* ---------- a primeira visita ---------- */
  function primeira() {
    aviso(false); primeiraVez = true; QUARTO.trava(true); QUARTO.guia(true); QUARTO.ligaPasso(); document.body.classList.add('em-cena');
    const P = QUARTO.P; let atual = null, cancelada = false; const w = ms => cancelada ? Promise.resolve() : espera(ms);
    breu(1, 0); camF = cel() ? 0 : .3; QUARTO.corta(); P.x = PX; P.y = 508; P.rota = null; P.auto = false; P.r = 3; QUARTO.cola();
    const PALCO = {
      breu() {}, some() {}, olho() { camF = 1 }, desceDeNovo() { camF = 1 },
      async sino() { breu(0, 1500); tSino = performance.now(); som.sino(); setTimeout(() => { tSino = performance.now() }, 1700); await w(900) },
      async desce() { camF = .45; await w(900); await QUARTO.jogadorVai([[PX, 494]], 3) },
      async bate() { camF = 1; await QUARTO.jogadorVai([[PX, 482]], 3); som.bate(); if (!calmo.matches) for (const delay of [0, 420]) $('#mundo').animate([{ translate: '0 0' }, { translate: '0 2px' }, { translate: '0 -1px' }, { translate: '0 0' }], { duration: 150, delay }) },
      async crec() { som.porta(); tPorta = performance.now(); await w(900); breu(1, 700); await w(700) },
      async dentro() {
        breu(1, 0); try { await QUARTO.entra('igreja', 'fachada') } catch (e) { falhou(e); return } I.E.marco = Math.max(1, I.E.marco | 0); I.guarda(); QUARTO.trava(true); QUARTO.guia(true);
        for (let k = 0; k < 80 && !(erick() && erick().folha); k++) await new Promise(ok => setTimeout(ok, 50));
        const n = erick(); if (n) { n.oculto = true; n.alfa = n.alfaAlvo = 0 }
        P.x = M; P.y = 508; P.auto = false; QUARTO.cola(); QUARTO.corta(); if (cancelada) return; breu(0, 900); await QUARTO.jogadorVai([[M, 400]], 3);
      },
      async vira() { I.E.marco = 2; I.guarda();  P.r = 0; QUARTO.cola(); som.grave() },
      caos() { I.caos() },
      async descobre() { if (await I.descobre()) SOM.tocar('aviso', .5); else { falhou('A conexão caiu antes de a Catedral ficar gravada.'); throw 0 } },
    };
    // recarregou no meio: recomeça do último marco (dentro da nave, ou com o Erick já à vista)
    const L = I.PRIMEIRA, iD = L.findIndex(p => p.palco === 'dentro'), iV = L.findIndex(p => p.palco === 'vira'), m = I.E.marco | 0, inteiro = m === 2 ? [L[iD], ...L.slice(iV)] : m === 1 ? L.slice(iD) : L;
    // o Karma de Caos é dado e mostrado uma vez só, mesmo que a cena recomece
    const roteiro = I.E.caos || I.E.quis ? inteiro.map(p => p.esc ? { ...p, esc: p.esc.map(e => e.resp ? { ...e, resp: e.resp.filter(x => x.palco !== 'caos') } : e) } : p) : inteiro;
    const adiante = () => { const r = P.rota; if (r && r.length) { const [x, y] = r[r.length - 1]; P.x = x; P.y = y; P.rota = null; P.auto = false; QUARTO.cola() } };
    fala(roteiro, {
      leve: false, quieto: true, rotulo: 'A primeira visita à Catedral de Damasco', fim: 'Ir até o altar',
      palco: id => { const antes = atual; atual = (async () => { await antes; if (PALCO[id] && !cancelada && !falhada) await PALCO[id]() })().catch(e => console.error(e)); return atual },
      pronto: () => Promise.resolve(atual), adianta: adiante,
      passo: p => { if (p.fig) figura(p.fig) },
    }).then(async saida => {
      const fim = saida === 'completa'; if (!fim) { cancelada = true; adiante() }
      await atual; document.body.classList.remove('em-cena'); if (falhada) return;
      if (fim) { I.E.marco = 0; I.guarda() }
      if (saida === 'casa' || !I.E.descoberta) { I.deixa(); figura(null); QUARTO.linkSai(); return }   // deixou para outro dia, ou saiu no meio
      if (!fim) { figura(null); primeiraVez = false; const n = erick(); erickEm(...ER); if (n) { n.ator.x = ER[0]; n.ator.y = ER[1]; n.ator.olha(0); n.oculto = false; n.alfaAlvo = 1 } breu(0, 200); QUARTO.guia(false); QUARTO.trava(false); return }   // saiu depois de descobrir: fica livre na nave
      // o Erick grande some; o da cena vem de trás de você e os dois vão até o altar
      figura(null); const n = erick(); erickEm(...LADO); ocupado = true;
      if (n) { n.ator.x = M + 4; n.ator.y = 468; n.ator.olha(3); n.oculto = false; n.alfaAlvo = 1; if (calmo.matches) { n.alfa = 1; n.ator.x = LADO[0]; n.ator.y = LADO[1]; n.ator.olha(1) } else n.ator.anda([[M + 22, 420], [M + 27, 300], [M + 34, 277], LADO], { vira: 1 }) }
      await APRESENTA.mostra('erick'); primeiraVez = false; abreAltar('orar', true);
    });
  }

  /* ---------- a janela do altar ---------- */
  const LUZ = `<span class="sis-luz" aria-hidden="true"><span class="sis-orn"></span><i class="sis-gm tl"></i><i class="sis-gm tr"></i><i class="sis-gm bl"></i><i class="sis-gm br"></i></span>`;
  const XIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const inerte = v => document.querySelectorAll('.barra-q button:not(#btSom,#btTema),.barra-q a,#ctl,#atalhos,#marcas,#cena').forEach(n => { n.inert = v });   // o som continua ao alcance
  const sel = { orar: 'saude', ofer: 'arroz' };
  let aba = 'orar';
  async function abreAltar(qual, jaAnda) {
    aba = qual; ocupado = true; MED.alto = 0; foco = 'altar'; QUARTO.trava(true); document.body.classList.add('janela', 'no-altar'); QUARTO.anuncia('Indo até o altar.');
    const n = erick(), P = QUARTO.P;
    if (n && !jaAnda && Math.hypot(n.ator.x - LADO[0], n.ator.y - LADO[1]) > 2) { erickEm(...LADO); if (calmo.matches) { n.ator.x = LADO[0]; n.ator.y = LADO[1]; n.ator.olha(1) } else n.ator.anda([[M + 27, 310], [M + 30, 290], [M + 36, 278], LADO], { vira: 1 }) } else if (n && !jaAnda) n.ator.olha(1);
    {
      const ja = e => { if (e.type === 'keydown' && !/^(Enter|Escape| )$/.test(e.key)) return; e.preventDefault(); if (P.rota) { P.x = M; P.y = PE(); P.rota = null; P.auto = false; QUARTO.cola() } if (n && n.ator.rota) { n.ator.rota = null; n.ator.x = LADO[0]; n.ator.y = LADO[1]; n.ator.olha(1) } };   // tocar de novo apressa a caminhada
      const t = setTimeout(() => { document.addEventListener('pointerdown', ja); document.addEventListener('keydown', ja) }, 250);
      if (Math.hypot(P.x - M, P.y - PE()) > 1) { QUARTO.guia(true); const c = !calmo.matches && QUARTO.caminho(M, PE()); await QUARTO.jogadorVai(c && c.length ? c : [[M, PE()]], 3); QUARTO.guia(false) }
      for (let i = 0; n && n.ator.rota && i < 100; i++) await new Promise(ok => setTimeout(ok, 60));
      clearTimeout(t); document.removeEventListener('pointerdown', ja); document.removeEventListener('keydown', ja) }
      // a janela só abre com o Erick já virado para o altar
    P.r = 3; QUARTO.cola(); QUARTO.trava(true); const p = !I.andando() && I.pendente(); if (p) mostra('ofer', p, true); else janelaAltar();
  }
  // a bênção e a maldição são botões: um toque conta o que cada uma faz antes de queimar a oferenda
  const barra = (c, n, p, ver) => { const m = `<span>${esc(n)}${ver == null ? '' : '<u aria-hidden="true">?</u>'}</span><b>${p}%</b><i style="--p:${p}%"></i>`; return ver == null ? `<div class="${c}">${m}</div>` : `<button type="button" class="${c}" data-ef="${esc(n)}" aria-pressed="${ver === n}" aria-label="${esc(n)}, ${p}%. O que faz">${m}</button>` };
  function janelaAltar() {
    const voltando = I.andando(); if (voltando) aba = voltando.qual;   // fechou com o pedido a caminho: espera o mesmo resultado
    const v = document.createElement('div'); v.className = 'veu veu-q veu-t ig-veu';
    v.innerHTML = `<section class="jan sis-janela ig-al" role="dialog" aria-modal="true" aria-labelledby="igT" hidden>${LUZ}<header class="cab"><h2 id="igT">Altar</h2><button class="x" type="button" aria-label="Fechar o altar">${XIS}</button></header>
<div class="al-ab" role="tablist" aria-label="Altar"><button type="button" role="tab" id="igA-orar" aria-controls="igC">Orar</button><button type="button" role="tab" id="igA-ofer" aria-controls="igC">Oferendas</button></div>
<div class="al-c" id="igC" role="tabpanel"></div><p class="so-leitor" role="status" id="igLe"></p></section>`;
    inerte(true); document.body.append(v); const J = v.firstElementChild, C = $('#igC', J), agora = () => performance.now(); let tAbriu = agora(), fechou = false, tRel = 0, ver = '', indo = !!voltando;
    const mede = () => { if (fechou || J.hidden) return; MED.alto = J.offsetHeight; MED.larg = J.offsetWidth; MED.c = $('#cena').getBoundingClientRect(); QUARTO.acorda() }, RO = new ResizeObserver(mede);
    let tCedo = 0; const cedo = () => { tAbriu = agora(); J.classList.add('cedo'); clearTimeout(tCedo); tCedo = setTimeout(() => J.classList.remove('cedo'), 600) }; cedo();   // o botão que gasta acende só quando já vale
    SIS.abrir(J, 'abre'); RO.observe(J);
    const le = t => { const e = $('#igLe', J); e.textContent = ''; setTimeout(() => { e.textContent = t }, 60) };
    const fecha = depois => { if (fechou) return; fechou = true; solta(); clearInterval(tRel); RO.disconnect(); removeEventListener('resize', depoisIguala); clearTimeout(tIg); removeEventListener('resize', refoca); document.removeEventListener('keydown', tecla); SIS.fechar(J, () => { v.remove(); depois() }) };
    const sai = () => fecha(() => { OFER = null; foco = null; ocupado = false; document.body.classList.remove('janela', 'no-altar'); inerte(false); QUARTO.trava(false); QUARTO.anuncia('Altar fechado.') });
    const solta = SIS.camada(sai);   // o voltar do aparelho fecha o altar
    function pinta(onde) {
      for (const k of ['orar', 'ofer']) { const b = $('#igA-' + k, J); b.setAttribute('aria-selected', k === aba); b.tabIndex = k === aba ? 0 : -1 } C.setAttribute('aria-labelledby', 'igA-' + aba);
      if (aba === 'orar') {
        OFER = null; const fora = !I.E.preces, ja = I.orou() || fora, u = I.orou() && I.E.ultima, pu = u && I.PRECES.find(p => p.id === u.id);
        C.innerHTML = `<div class="al-or" role="radiogroup" aria-label="Sua prece">${I.PRECES.map(p => `<button type="button" role="radio" data-id="${p.id}" aria-checked="${p.id === (pu ? u.id : sel.orar)}" tabindex="${p.id === (pu ? u.id : sel.orar) ? 0 : -1}"${ja ? ' aria-disabled="true"' : ''}><b aria-hidden="true">${p.l}</b><span><strong>${p.n}</strong><small>${p.d}</small></span><em>${p.v}</em></button>`).join('')}</div>
${pu ? `<p class="al-hoje ${u.sim ? 'ok' : 'nao'}"><small>Sua prece de hoje</small><b>${u.sim ? 'Prece atendida' : 'Sem resposta'}</b><span>${esc(u.sim ? u.ganho : 'Você não recebeu nada')}</span></p>` : `<div class="al-pr duas">${barra('ben', 'Prece atendida', I.CHANCE)}${barra('nada', 'Sem resposta', 100 - I.CHANCE)}</div>`}<p class="al-hj">${fora ? 'As preces abrem na próxima atualização do jogo' : ja ? `Você já orou hoje. Nova prece em <b>${I.falta()}</b>` : 'Uma prece por dia'}</p>${ja ? '' : '<p class="al-mesmo">Mesmo sem oferecer qualquer objeto, você ainda pode realizar uma oração e manifestar determinados desejos.</p>'}
<button type="button" class="bt sim al-vai"${ja || indo ? ' disabled' : ''}><span>${fora ? 'Em breve' : ja ? 'Volte amanhã' : indo ? 'Orando...' : 'Orar'}</span></button>`;
      } else {
        const o = I.OFERENDAS.find(x => x.id === sel.ofer), q = I.E.of[o.id]; OFER = q > 0 ? o.id : null;
        C.innerHTML = `<div class="al-of" role="radiogroup" aria-label="Oferendas disponíveis">${I.OFERENDAS.map(x => `<button type="button" role="radio" data-id="${x.id}" aria-checked="${x === o}" tabindex="${x === o ? 0 : -1}" aria-label="${x.n}, você tem ${I.E.of[x.id]}" class="${I.E.of[x.id] ? '' : 'zero'}"><img src="${A}of-${x.id}.webp" alt="" width="56" height="56"><small>${I.E.of[x.id]}</small></button>`).join('')}</div>
<div class="al-fi">${ver ? `<small class="al-de">${o.n}</small>` : ''}<h3${ver ? ` class="${ver.startsWith('Bênção') ? 'ben' : 'mal'}"` : ''}>${ver || o.n}</h3><p>${ver ? I.EFEITO[ver] : o.d}</p><div class="al-pr">${o.r.map(([n, p]) => barra(n === 'Nada' ? 'nada' : n.startsWith('Bênção') ? 'ben' : 'mal', n, p, n === 'Nada' ? null : ver)).join('')}</div></div>
<button type="button" class="bt sim al-vai"${q && !indo ? '' : ' disabled'}><span>${indo ? 'Queimando...' : q ? 'Realizar o ritual' : 'Você não tem esta oferenda'}</span></button>`;
      }
      QUARTO.acorda();
      C.querySelectorAll('[role=radio]').forEach(b => b.onclick = () => escolhe(b.dataset.id));
      $('.al-vai', C).onclick = vai; C.querySelectorAll('[data-ef]').forEach(b => b.onclick = () => { const n = b.dataset.ef; ver = ver === n ? '' : n; SOM.tocar('passa', .4); pinta(`[data-ef="${n}"]`); if (ver) le(`${n}: ${I.EFEITO[n]}`); else conta(sel.ofer) });
      if (onde) { const b = $(onde, J); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }) } }
    }
    const conta = id => { const o = I.OFERENDAS.find(x => x.id === id); le(`${o.n}. ${o.d} ${o.r.map(([n, p]) => `${n}, ${p}%`).join('; ')}.`) };
    // as duas abas e as quatro oferendas com a mesma altura: nada muda de lugar ao trocar
    function iguala() { const a = aba, o = sel.ofer, w = ver; ver = ''; C.style.minHeight = ''; let m = 0; aba = 'orar'; pinta(); m = C.offsetHeight; aba = 'ofer'; for (const x of I.OFERENDAS) { sel.ofer = x.id; pinta(); m = Math.max(m, C.offsetHeight); for (const [n] of x.r) if (n !== 'Nada') { ver = n; pinta(); m = Math.max(m, C.offsetHeight) } ver = '' } aba = a; sel.ofer = o; ver = w; C.style.minHeight = m + 'px'; pinta() }
    let tIg = 0; const depoisIguala = () => { clearTimeout(tIg); tIg = setTimeout(() => { if (!fechou) { iguala(); refoca() } }, 150) };
    const refoca = () => { requestAnimationFrame(mede); if (!fechou && document.activeElement === document.body) { const b = $('[role=radio][aria-checked=true]', C); b && b.focus({ preventScroll: true }) } };   // ao girar a tela o foco não se perde
    function escolhe(id) {
      if (indo || aba === 'orar' && !I.E.preces) return;
      if (aba === 'orar' && I.orou()) { const h = $('.al-hj', C); h.classList.remove('pisca'); void h.offsetWidth; h.classList.add('pisca'); le(`Você já orou hoje. Nova prece em ${I.falta()}.`); return }
      if (sel[aba] === id && !ver) return; sel[aba] = id; ver = ''; SOM.tocar('passa', .4); pinta(`[data-id="${id}"]`);
      if (aba === 'ofer') conta(id);
    }
    function troca(k, f) { if (k === aba || indo) return; aba = k; ver = ''; SOM.tocar('seleciona', .5); pinta(f && '#igA-' + k); C.classList.remove('vem'); void C.offsetWidth; C.classList.add('vem'); if (k === 'ofer') conta(sel.ofer) }
    J.querySelectorAll('[role=tab]').forEach(b => b.onclick = () => troca(b.id.slice(4)));
    async function vai() {
      if (fechou || indo) return; if (agora() - tAbriu < 600) { cedo(); return }   // quem vinha tocando sem parar precisa parar antes de gastar
      const qual = aba, f = document.activeElement; if (qual === 'orar' ? !I.E.preces || I.orou() : !(I.E.of[sel.ofer] > 0)) return;
      indo = true; const b = $('.al-vai', C); b.disabled = true; b.firstElementChild.textContent = qual === 'orar' ? 'Orando...' : 'Queimando...'; SOM.tocar('confirma', .6);
      espera(qual, qual === 'orar' ? I.reza(sel.orar) : I.queima(sel.ofer), f);
    }
    async function espera(qual, pedido, f) {
      const n = await pedido; indo = false;   // o sorteio é do servidor e sai antes da cena
      if (fechou) { if (!document.querySelector('.ig-al')) I.recebe(); return }   // fechou o altar esperando: o resultado aparece quando ele abrir de novo
      if (n.erro) { SOM.tocar('erro', .5); pinta(); (f && f.isConnected ? f : $('.al-vai:not([disabled]),[role=radio][aria-checked=true]', C)).focus({ preventScroll: true }); SIS.falha(n.erro); return }
      fecha(() => mostra(qual, n));
    }
    if (voltando) espera(voltando.qual, voltando.p, null);
    function tecla(e) {
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return }   // Enter segurado não gasta nada
      if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) sai(); return }
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], F = document.activeElement;
      if (d && F && F.getAttribute('role') === 'tab') { e.preventDefault(); troca(aba === 'orar' ? 'ofer' : 'orar', true); return }
      if (d && F && F.getAttribute('role') === 'radio') { e.preventDefault(); const l = [...C.querySelectorAll('[role=radio]')]; escolhe(l[(l.indexOf(F) + d + l.length) % l.length].dataset.id); return }
      if (e.key === 'Tab') { const bs = [...J.querySelectorAll('button:not([disabled])')].filter(b => b.tabIndex >= 0), k = bs.indexOf(F); e.preventDefault(); bs[(k + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus() }
    }
    document.addEventListener('keydown', tecla); $('.x', J).onclick = sai; v.addEventListener('pointerdown', e => { if (e.target === v && performance.now() - tAbriu > 500) sai() });
    let ant = I.orou(); tRel = setInterval(() => { const a = I.orou(); if (aba !== 'orar') { ant = a; return } if (a !== ant) { ant = a; pinta(); refoca() } else if (a) { const b = $('.al-hj b', C); if (b) b.textContent = I.falta() } }, 15000);
    iguala(); document.fonts.ready.then(() => { if (!fechou) { const f = document.activeElement?.dataset?.id; iguala(); if (f) $(`[data-id="${f}"]`, C)?.focus({ preventScroll: true }); refoca() } });   // mede de novo com as letras já carregadas
    addEventListener('resize', depoisIguala); addEventListener('resize', refoca); if (aba === 'ofer') conta(sel.ofer);
    setTimeout(() => { if (fechou) return; const b = (aba === 'orar' && I.orou()) ? $('#igA-orar', J) : $('[role=radio][aria-checked=true]', C); b.focus({ preventScroll: true }) }, 80);   // o foco nunca cai no botão que gasta
  }

  /* ---------- a cena do resultado: acontece no altar, depois é escrita ---------- */
  function mostra(qual, n, ja) {   // ja: o ritual foi feito antes e a página fechou; vai direto ao resultado
    const prece = qual === 'orar'; OFER = null; foco = 'ritual';
    R = prece ? { tipo: 'prece', sim: n.sim, t0: performance.now() } : { tipo: 'ritual', of: n.o.id, res: n.tipo, t0: performance.now() };
    const dur = prece ? T.pFim[n.sim ? 'sim' : 'nao'] : T.fim[n.tipo], meio = prece ? T.pRevela : T.revela;
    const D = document.createElement('div'); D.className = 'ig-res'; D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); D.setAttribute('aria-label', prece ? 'Sua prece' : 'O ritual');
    D.innerHTML = `<p class="so-leitor" role="status"></p><div class="cx"><button type="button" class="bt pula"><span>Pular</span></button></div>`; const V = $('.cx', D), L = $('[role=status]', D), tN = performance.now(); let revelou = false; (cel() ? $('#palco') : $('#mundo')).append(D);
    const ts = [], dep = (f, ms) => ts.push(setTimeout(f, ms)); let feito = false, foi = false;
    const revela = () => { if (revelou) return; revelou = true; if (prece) n.sim ? som.coro() : som.vazio(); else if (n.tipo === 'ben') som.coro(); else if (n.tipo === 'mal') { som.grave(); for (let k = 0; k < VELAS.length; k++) som.apaga(k * 1.8) } else som.vazio() };
    const fim = pulou => {
      if (feito) return; feito = true; if (!prece) I.viu(); else if (!n.sim) I.recebe(); ts.forEach(clearTimeout); if (pulou) { R.t0 = -1e6; revela() } if (calmo.matches) R.pronto = true; QUARTO.acorda();
      const tom = prece ? (n.sim ? '' : 'n') : { ben: '', mal: 'm', nada: 'n' }[n.tipo];
      const pr = prece && n.sim && n.img ? `<img src="${n.img}" alt="" width="64" height="64">` : '';
      D.className = 'ig-res on ' + tom + (prece && n.sim ? ' luz' : ''); D.setAttribute('aria-labelledby', 'igR'); D.removeAttribute('aria-label'); D.setAttribute('aria-describedby', 'igRd');
      V.innerHTML = `<small>${esc(prece ? n.p.n : n.o.n)}</small><h2 id="igR">${prece ? (n.sim ? 'Prece atendida' : 'Sem resposta') : esc(n.r)}</h2>${prece && n.sim ? `<p class="gan" id="igRd">${pr}<span>${esc(n.ganho)}</span></p>` : `<p id="igRd">${prece ? `Você não recebeu nada desta vez.<br>Nova prece em ${I.falta()}.` : esc(n.efeito)}</p>`}<button type="button" class="bt sim ok"><span>Continuar</span></button>`;
      SOM.tocar(prece ? (n.sim ? 'premio' : 'passa') : n.tipo === 'ben' ? 'premio' : n.tipo === 'mal' ? 'erro' : 'passa', .5);
      if (prece && n.sim && I.recebe()) { const q = $('#tempoQ'); q.classList.remove('sobe'); void q.offsetWidth; q.classList.add('sobe'); setTimeout(() => q.classList.remove('sobe'), 1000) }   // o relógio sobe junto com o resultado
      const falado = [...V.querySelectorAll('small,h2,p')].map(x => x.textContent.trim().replace(/\.$/, '')).join('. ') + '.'; setTimeout(() => { L.textContent = falado }, 90);
      const ok = $('.ok', D), t0 = performance.now(); ok.focus({ preventScroll: true }); ok.onclick = () => { if (foi || performance.now() - t0 < 350) return; foi = true; volta() };
    };
    const volta = () => { solta(); document.removeEventListener('keydown', tk); D.classList.add('sai'); const r = R; if (calmo.matches) R = null; else { r.pronto = true; r.saida = performance.now(); setTimeout(() => { if (R === r) { R = null; tOfer = performance.now() } QUARTO.acorda() }, 660) } setTimeout(() => { D.remove(); MED.alto = 0; foco = 'altar'; QUARTO.acorda(); janelaAltar() }, calmo.matches ? 0 : 260) };
    const tk = e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return } if (e.key === 'Tab') { e.preventDefault(); const b = $('button', D); b && b.focus() } if (e.key === 'Escape' && !e.repeat) { e.preventDefault(); if (feito) $('.ok', D).click(); else fim(true) } };
    // o voltar do aparelho: primeiro pula a cena, depois segue
    let solta; const aoVoltar = () => { if (feito) { foi || (foi = true, volta()); return } solta = SIS.camada(aoVoltar); fim(true) }; solta = SIS.camada(aoVoltar);
    document.addEventListener('keydown', tk); const pl = $('.pula', D); pl.onclick = () => { if (performance.now() - tN > 400) fim(true) }; pl.focus({ preventScroll: true });
    if (ja) { fim(true); return }
    if (calmo.matches) { revela(); fim(); return }
    if (!prece) dep(som.fogo, T.arde); dep(revela, meio); dep(() => fim(false), dur); QUARTO.acorda();
  }

  /* ---------- a porta da rua (na Sala): sair de casa e escolher o destino ---------- */
  const S = COMODOS.sala, porta = S && S.obj.porta;
  if (porta) {
    delete porta.sai; Object.assign(porta, { abre: 'rua', fixa: true, acao: 'Sair de casa', verbo: 'sair de casa', ir: 'Sair de casa (escolher o destino)' });
    S.janela = async (o, ctx) => {
      const tE = setTimeout(() => SIS.toast('Abrindo a porta…'), 600); if (!I.E.pronta) try { await I.traz() } catch (e) { clearTimeout(tE); SIS.falha(e.name === 'Error' && e.message || 'Sem resposta do servidor. Confira a conexão.'); ctx.fecha(); return }
      clearTimeout(tE); const tA = performance.now(), c = I.E.descoberta, v = document.createElement('div'); v.className = 'veu veu-q veu-t ig-rua';
      const D = [['catedral', c ? 'Catedral de Damasco' : '???', c ? 'Igreja Ortodoxa de Damasco' : 'Ouvi dizer que existe uma igreja nas redondezas...', 'igreja'], ['sistema', 'Voltar ao Sistema', 'O sistema do DEVO', 'casa']];
      v.innerHTML = `<section class="jan sis-janela" role="dialog" aria-modal="true" aria-labelledby="igV" hidden>${LUZ}<header class="cab"><h2 id="igV">Sair de casa</h2><button class="x" type="button" aria-label="Ficar em casa">${XIS}</button></header><ul class="ig-dest">${D.map(([k, n, d]) => `<li><button type="button" data-k="${k}"${k === 'catedral' && !c ? ' class="oculta"' : ''}><i class="vista ${k}" aria-hidden="true"></i><span><b>${n}</b><small>${d}</small></span></button></li>`).join('')}</ul></section>`;
      document.body.append(v); document.body.classList.add('janela'); const J = v.firstElementChild; ['#palco', '.barra-q', '#ctl'].forEach(q => { $(q).inert = true }); SIS.abrir(J, 'abre'); let f = false;
      const fecha = depois => { if (f) return; f = true; solta(); document.removeEventListener('keydown', tk); SIS.fechar(J, () => { v.remove(); document.body.classList.remove('janela'); ['#palco', '.barra-q', '#ctl'].forEach(q => { $(q).inert = false }); depois() }) };
      const tk = e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return } if (e.key === 'Escape') { e.preventDefault(); fecha(ctx.fecha) } if (e.key === 'Tab') { const bs = [...J.querySelectorAll('button')], k = bs.indexOf(document.activeElement); e.preventDefault(); bs[(k + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus() } };
      const solta = SIS.camada(() => fecha(ctx.fecha)); document.addEventListener('keydown', tk); $('.x', J).onclick = () => fecha(ctx.fecha); v.addEventListener('pointerdown', e => { if (e.target === v && performance.now() - tA > 500) fecha(ctx.fecha) });
      J.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (performance.now() - tA < 350) return; if (b.dataset.k === 'catedral' && RETORNO.barra()) { SOM.tocar('erro', .4); SIS.toast(RETORNO.nega()); return } const d = D.find(x => x[0] === b.dataset.k); fecha(() => { som.porta(); QUARTO.linkSai(d[3], d[1]) }) });
      setTimeout(() => $('[data-k]', J).focus({ preventScroll: true }), 80);
    };
  }
})();
