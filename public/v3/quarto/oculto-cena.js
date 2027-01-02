/* DEVO v3 · o Caminho Oculto (Rup, Guia 2; construção aprovada pelo dono em 31/12/2026), no motor da Casa (cena.js).
   Quem chega ao limite esquerdo da nave atravessa: a passagem se estreita, o sacerdote vem atrás, e ele não é o sacerdote.
   Correr até a escadaria = vive e descobre o Berço Ritualístico. Correr para a entrada, parar ou ficar = "morre": acorda na
   própria cama com vinte horas a menos, a cama suja, pegadas até a porta e uma palma no espelho. Os cinco rituais do livro
   ainda não acontecem. Textos em oculto-dados.js; o que vale fica no servidor (lib/devo/oculto-server.ts). */
window.OCULTO = (() => {
  const { SOM, calmo, fmtTempo, EST } = SIS, T = window.OCULTO_TXT, A = '/v3/quarto/oculto/';
  const $ = (s, r = document) => r.querySelector(s), lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = k => k * k * (3 - 2 * k);
  const espera = ms => new Promise(ok => setTimeout(ok, calmo.matches ? Math.min(ms, 350) : ms)), agora = () => performance.now();
  const cel = () => innerWidth <= 760, deitado = () => innerWidth >= 600 && innerHeight <= 560;
  const IMGS = {}, imagem = n => IMGS[n] || (IMGS[n] = Object.assign(new Image(), { onload: () => window.QUARTO && QUARTO.acorda(), src: A + n })), pronta = i => i.complete && i.naturalWidth > 0;
  const nova = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('');
  const est = () => (window.IGREJA && IGREJA.E.oculto) || { visto: false, berco: false, livro: false };
  // acordar em casa: a página troca de lugar, e o quarto sabe por que você está na cama
  let acorda = null; try { acorda = JSON.parse(sessionStorage.getItem('devo-acorda')); sessionStorage.removeItem('devo-acorda') } catch {}
  if (acorda && new URLSearchParams(location.search).get('c') !== 'quarto') acorda = null;

  const livre = () => !!window.RETORNO && RETORNO.livre();   // depois da bênção do Bispo: o caminho é só um caminho, nos dois sentidos (Rup, Guia 3)

  let calado = false;   // a cena se arrumando no escuro não faz barulho
  /* ---------- sons (sintetizados, no áudio do Sistema) ---------- */
  const som = (() => {
    const a = () => { const c = SOM.ligado && !calado ? SOM.ctx() : null; return c && c.state === 'running' ? c : null }; let nb = null, fundo = null, nivelF = 0;
    const tom = (f, t0, dur, vol, tipo = 'sine', f1 = 0) => { const c = a(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0; o.type = tipo; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.03, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05) };
    const ruido = (t0, dur, vol, f0, f1 = f0, q = 1.2, tipo = 'bandpass', sobe = 0) => { const c = a(); if (!c) return; if (!nb) { nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0; s.buffer = nb; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (sobe ? dur * .6 : .01)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random()); s.stop(t + dur + .05) };
    const osso = (t, v = .3) => { ruido(t, .05, v, 1900, 700, 3); ruido(t + .03, .04, v * .7, 3100, 1200, 4); tom(170, t, .09, v * .5, 'triangle', 70) };
    return {
      sopro() { ruido(0, .75, .1, 900, 2600, .7, 'bandpass', 1) }, acende() { ruido(0, .3, .16, 700, 3200, .8); for (const t of [.2, .34, .52]) ruido(t, .03, .06, 3800, 2600, 2) },
      apaga() { ruido(0, .16, .09, 2600, 600, .8) }, gota() { tom(1250, 0, .1, .035, 'sine', 700); tom(640, .16, .16, .015, 'sine', 500) },
      coracao(v = 1) { tom(62, 0, .16, .42 * v, 'sine', 38); tom(54, .24, .2, .34 * v, 'sine', 34) },
      prato() { for (const [t, f, v] of [[0, 1480, .16], [.02, 2230, .1], [.19, 1650, .08], [.31, 1820, .05], [.4, 1960, .03]]) tom(f, t, .28, v, 'triangle'); ruido(.02, .3, .08, 4200, 1800, 1) },
      geme() { tom(92, 0, 1.3, .16, 'sawtooth', 70); ruido(0, 1.2, .06, 420, 260, 5) },
      osso, ossos(n = 4) { for (let i = 0; i < n; i++) osso(i * .15 + Math.random() * .06, .34) },
      carne() { for (let i = 0; i < 5; i++) ruido(i * .11, .16, .15, 500 - i * 40, 180, 2.5, 'lowpass') },
      baque() { tom(58, 0, .5, .5, 'triangle', 26); ruido(0, .5, .26, 420, 90, .8, 'lowpass'); for (let i = 0; i < 5; i++) ruido(.12 + i * .08, .05, .08, 1500, 700, 2) },
      rugido(v = 1) { for (const [f, k] of [[88, .3], [93, .24], [141, .12]]) tom(f, 0, 1.25, k * v, 'sawtooth', f * .5); ruido(0, 1.3, .32 * v, 900, 240, 1.4); ruido(.05, 1, .18 * v, 2400, 500, 2) },
      sussurro() { for (const t of [0, .75, 1.5]) { ruido(t, .55, .16, 1500, 500, 3, 'bandpass', 1); tom(74, t, .5, .16, 'sawtooth', 60) } },
      susto() { for (const f of [97, 103, 311, 329, 740, 787, 1170]) tom(f, 0, 1.5, .15, 'sawtooth', f * .8); ruido(0, 1.4, .5, 3200, 700, .6); tom(45, 0, 1.2, .55, 'triangle', 24) },
      devora() { for (let i = 0; i < 9; i++) { const t = i * .3 + Math.random() * .1; osso(t, .22 + Math.random() * .12); ruido(t + .06, .2, .2, 600, 160, 2, 'lowpass') } tom(48, 0, 2.6, .2, 'triangle', 30) },
      passada() { tom(52, 0, .16, .3, 'triangle', 30); ruido(0, .1, .13, 420, 160, 1, 'lowpass') },
      porta() { ruido(0, .5, .14, 480, 900, 7); tom(66, .4, .35, .34, 'triangle', 40) }, tranca() { ruido(0, .3, .12, 700, 420, 3); tom(74, .28, .4, .46, 'triangle', 36); ruido(.28, .12, .24, 900, 300, 1) }, esfrega() { ruido(0, .13, .05, 1900, 2900, .8, 'bandpass', .9) }, arrasta() { ruido(0, .7, .05, 640, 420, 2, 'bandpass', 1) },
      pedra() { ruido(0, .32, .035, 760, 520, 5, 'bandpass', 1) }, folha() { ruido(0, .22, .07, 2600, 4800, .8, 'bandpass', 1) }, revela() { for (const [f, t] of [[131, 0], [196, .12], [233, .26]]) tom(f, t, 2.4, .07, 'triangle') },
      // o fundo do lugar: um ronco grave que cresce; f = 0 cala
      fundo(f, guarda = true) { if (guarda) nivelF = f; const c = fundo ? fundo.context : a(); if (!c) return; if (!SOM.ligado) f = 0; if (!fundo) { if (!f) return; const g = c.createGain(), l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 220; g.gain.value = .0001; for (const h of [41, 43.4, 61.5]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(l); o.start() } l.connect(g).connect(c.destination); fundo = g } fundo.gain.setTargetAtTime(f * .11 + .0001, c.currentTime, f ? .5 : .12) }, volta() { this.fundo(nivelF, false) },
    };
  })();
  document.addEventListener('som', () => som.volta());

  /* ---------- camadas por cima da cena ---------- */
  const camada = (c, onde = document.body, html = '') => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); d.innerHTML = html; onde.append(d); return d };
  const negro = camada('oc-negro'); let vNegro = 0;
  const breu = (v, ms = 600) => { vNegro = v; negro.style.transitionDuration = (calmo.matches ? Math.min(ms, 200) : ms) + 'ms'; void negro.offsetWidth; negro.style.opacity = v; return new Promise(ok => setTimeout(ok, calmo.matches ? Math.min(ms, 200) : ms)) };
  const cena = on => { document.body.classList.toggle('oc-cena', on); for (const s of ['.barra-q', '#ctl', '#atalhos']) { const e = $(s); if (e) e.inert = on } };
  const treme = (px = 2, ms = 260) => { if (!calmo.matches) $('#mundo').animate([[0, 0], [-px, px], [px, -px / 2], [-px / 2, -px], [px / 2, px / 2], [0, 0]].map(([x, y]) => ({ translate: `${x}px ${y}px` })), { duration: ms }) };
  const falante = () => ({ eu: QUARTO.J });
  function fala(roteiro, extra = {}) {
    return new Promise(ok => { const ctx = { quem: 'criatura', nome: '???', rotulo: 'O Caminho Oculto', roteiro, genero: PONTE.d.genero, falante: falante(), folhas: { eu: QUARTO.FOLHA }, elenco: { criatura: { perso: { fala: 1.7 } }, eu: ANIMA.ELENCO.jogador }, fim: 'Continuar', ...extra, fecha: () => ok(ctx.saida || (ctx.completa ? 'completa' : null)) }; CONVERSA.abre(ctx) });
  }
  const adiante = () => { const { P } = QUARTO, r = P.rota; if (r && r.length) { [P.x, P.y] = r[r.length - 1]; P.rota = null; P.auto = false; QUARTO.cola() } };
  const manda = async (c, k = 3) => { let r; for (let i = 0; i < k; i++) { r = await PONTE.catedral(c).catch(() => ({ ok: false })); if (r.ok) { if (r.oculto && window.IGREJA) IGREJA.E.oculto = r.oculto; return r } await new Promise(ok => setTimeout(ok, 700)) } return r };

  const prazo = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(() => ok(null), ms))]);   // rede pendurada não prende ninguém no breu
  // o fim da travessia fica anotado neste aparelho até o servidor confirmar: fechar a página ou perder a rede não perde a descoberta nem o desconto
  // (por conta: quem troca de conta no mesmo aparelho não mexe no fim do outro; só uma resposta definitiva para a MESMA travessia apaga)
  const PEND = () => 'devo-oculto-fim:' + ((PONTE.d && PONTE.d.id) || ''), lePend = () => { try { return JSON.parse(localStorage.getItem(PEND())) } catch { return null } };
  const fim = async (chave, como, k = 4) => { solta(); const onde = PEND(); try { localStorage.setItem(onde, JSON.stringify({ chave, como })) } catch {} const r = await manda({ op: 'ocultoFim', chave, como }, k); if (r && (r.ok || /já acabou|inválid/i.test(r.erro || ''))) try { const p = JSON.parse(localStorage.getItem(onde)); if (p && p.chave === chave) localStorage.removeItem(onde) } catch {} return r };
  const pendente = async () => { const p = lePend(); if (p && p.chave) await fim(p.chave, p.como, 2); return !lePend() };
  /* onde você está na travessia. Sair não salva ninguém (dono, 31/12): a cena continua daqui quando a pessoa volta à Casa ou à Catedral.
     O aparelho guarda cada passo; o servidor, o começo, a perseguição e a saída (vale em outro aparelho). O maior número é o mais novo. */
  let curso = null, volta_ = null; const ONDE = () => 'devo-oculto-ponto:' + ((PONTE.d && PONTE.d.id) || '');
  const marca = p => { if (!curso) curso = { chave, n: 0 }; curso.n++; curso.p = p; try { localStorage.setItem(ONDE(), JSON.stringify(curso)) } catch {} };
  const envia = () => { if (curso && curso.p) PONTE.catedral({ op: 'ocultoPonto', chave: curso.chave, ponto: curso.n + '~' + curso.p }).catch(() => {}) };
  const solta = () => { curso = null; try { localStorage.removeItem(ONDE()) } catch {} };
  const fechando = () => { if (curso && curso.p) try { fetch('/api/catedral', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'oculto.ponto', idem: curso.chave, ponto: curso.n + '~' + curso.p }) }).catch(() => {}) } catch {} };
  addEventListener('pagehide', fechando); document.addEventListener('visibilitychange', () => { if (document.hidden) fechando() });
  function retoma(t = QUARTO.EU.sangue && QUARTO.EU.sangue.travessia) {
    if (!t) return false; const p = lePend(); if (p && p.chave === t.chave) return false;   // já acabou: só falta o servidor saber
    let l = null; try { l = JSON.parse(localStorage.getItem(ONDE())) } catch {} const [, n, q] = /^(\d+)~(.+)$/.exec(t.ponto || '') || [0, 0, ''];
    const d = l && l.chave === t.chave && l.n > +n ? l : { n: +n, p: q }; if (!d.p) return false;
    const [rot, id, ramo, x, dist] = d.p.split('|'); if (!T[rot === 'R' ? 'REPETE' : 'TRAVESSIA'] || !id) return false;
    chave = t.chave; curso = { chave, n: d.n, p: d.p }; volta_ = { rot, id, ramo: +ramo || 0, x: +x, dist: +dist }; return true;
  }
  // o roteiro tem escolhas dentro: cada fala ganha um endereço ("5.0.2" = passo 5, opção 0, passo 2)
  const enderecos = (ps, pre = '', m = new Map()) => { ps.forEach((p, k) => { if (p.esc) p.esc.forEach((o, i) => o.resp && enderecos(o.resp, `${pre}${k}.${i}.`, m)); else m.set(p, pre + k) }); return m };
  const palcos = (ps, ramo) => ps.flatMap(p => p.esc ? palcos((p.esc[ramo] || {}).resp || [], ramo) : p.palco ? [p.palco] : []);
  function daqui(ps, [k, i, ...r], ramo) { if (!(k in ps)) return null; if (i == null) return { antes: palcos(ps.slice(0, k), ramo), resto: ps.slice(k) }; const o = ps[k].esc && ps[k].esc[i], q = o && o.resp && daqui(o.resp, r, ramo); return q && { antes: [...palcos(ps.slice(0, k), ramo), ...q.antes], resto: [...q.resto, ...ps.slice(+k + 1)] } }
  if (!acorda) setTimeout(() => { if (window.PONTE && PONTE.catedral && modo === '') pendente() }, 4000);
  const mostra = ms => new Promise(ok => setTimeout(ok, ms));   // tempo de leitura: não encurta com o movimento reduzido
  // o leitor de tela clica sem tecla nem ponteiro antes: quem joga assim recebe o botão de fuga já focado e tempo de ouvir
  let ultimoGesto = 0, porLeitor = false; for (const ev of ['keydown', 'pointerdown']) addEventListener(ev, e => { if (ev === 'keydown' || !(!e.width && !e.height || e.width === 1 && e.height === 1 && !e.pressure && !e.detail && e.pointerType === 'mouse')) ultimoGesto = agora() }, true); addEventListener('click', e => { porLeitor = e.detail === 0 && agora() - ultimoGesto > 700 }, true);
  // quem toca (ou aperta E, Enter, Espaço) adianta a encenação
  function ouvePulo() { let ok; const toque = new Promise(r => { ok = r }), f = e => { if (e.type === 'keydown' ? !/^(Enter|e|E| )$/.test(e.key) : e.target.closest('.barra-q')) return; e.preventDefault(); u.feito = true; adiante(); ok() }, u = { feito: false, w: ms => u.feito ? Promise.resolve() : Promise.race([espera(ms), toque]), solta() { document.removeEventListener('pointerdown', f); document.removeEventListener('keydown', f) } }; document.addEventListener('pointerdown', f); document.addEventListener('keydown', f); return u }

  /* ---------- a luz: o lugar é escuro, e cada fonte abre um buraco macio nele ---------- */
  const vela = (g, x, y, ouro, t, acesa = true) => {   // um pratinho com a vela: 11×17, o pé do prato em (x, y)
    const R = (c, i, j, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x) + i, Math.round(y) + j, w, h) }, [a, b, c] = ouro ? ['#f0cf7c', '#b98a3a', '#5e401a'] : ['#e6e8e6', '#9aa0a2', '#474c50'];
    R('#0e0b0c', -6, -3, 13, 3); R('#0e0b0c', -4, 0, 9, 1); R(b, -5, -2, 11, 1); R(a, -5, -3, 11, 1); R(c, -3, -1, 7, 1); R('#0e0b0c', -2, -12, 5, 10); R('#efe6d2', -1, -11, 3, 8); R('#c9b797', 1, -11, 1, 8); R('#fffaf0', -1, -11, 1, 3); R('#2a201a', 0, -13, 1, 2);
    if (acesa) { const k = calmo.matches ? 0 : Math.sin(t / 90) > .3 ? 1 : 0; R('#c4521c', -1, -16, 3, 3); R('#f39a2e', -1, -17 - k, 2 + k, 4); R('#ffe9a6', 0, -16, 1, 3) }
  };
  // quem carrega a vela: antebraço, punho e a mão por baixo do prato, com os dedos na frente da borda. As cores saem da folha de cada um
  const CORES = new WeakMap(), PRETO = '#120d10';
  function cores(F) {
    if (CORES.has(F)) return CORES.get(F); const x = F.getContext ? F.getContext('2d') : null, moda = (a, b, w, h, d = 0) => { const q = x.getImageData(320 + a, b + d * 96, w, h).data, m = {}; let r = '#8a5a44', n = 0; for (let i = 0; i < q.length; i += 4) { if (q[i + 3] < 200 || q[i] + q[i + 1] + q[i + 2] < (d ? 60 : 200)) continue; const k = `rgb(${q[i]},${q[i + 1]},${q[i + 2]})`; m[k] = (m[k] || 0) + 1; if (m[k] > n) { n = m[k]; r = k } } return r };
    const c = x ? { pele: moda(38, 41, 5, 3), manga: moda(34, 52, 12, 12, 1) } : { pele: '#a8704e', manga: '#2b2830' }; CORES.set(F, c); return c;
  }
  function naMao(g, x, y, lado, borda, F, ouro, t, punho) {   // lado -1/1: de perfil; 0: de frente, no lugar da mão. Devolve onde está a chama
    const c = cores(F), R = (q, i, j, w, h) => { g.fillStyle = q; g.fillRect(Math.round(x) + (lado > 0 ? i : 1 - i - w), Math.round(y) + j, w, h) }; if (!lado) { vela(g, x - 12, y - 27, ouro, t); g.fillStyle = PRETO; g.fillRect(x - 16, y - 27, 7, 5); g.fillStyle = c.pele; g.fillRect(x - 15, y - 27, 5, 4); g.fillRect(x - 15, y - 29, 1, 2); g.fillRect(x - 13, y - 29, 1, 2); g.fillRect(x - 11, y - 28, 1, 1); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 15, y - 24, 5, 1); return [x - 12, y - 41] }
    const m = borda + 9, manga = punho ? '#242028' : c.manga; R(PRETO, borda - 4, -7, 6, 8); R(PRETO, borda, -5, 8, 6); R(manga, borda - 4, -6, 5, 6); R(manga, borda, -4, 6, 4); g.globalAlpha = .2; R('#fff', borda - 4, -6, 5, 1); R('#fff', borda + 1, -4, 5, 1); g.globalAlpha = .3; R('#000', borda - 4, -1, 10, 1); g.globalAlpha = 1; if (punho) R('#d9d6cf', borda + 5, -4, 1, 4);
    vela(g, x + lado * (m + 1), y - 4, ouro, t); R(PRETO, borda + 6, -4, 8, 5); R(c.pele, borda + 6, -3, 7, 3); R(c.pele, m - 3, -5, 1, 2); R(c.pele, m - 1, -6, 1, 3); g.globalAlpha = .3; R('#000', borda + 6, -1, 7, 1); g.globalAlpha = 1; return [x + lado * (m + 1), y - 18];
  }
  // o prato tombado, com a vela partida ao lado e o pavio ainda escuro
  function velaCaida(g, x, y) {
    const o = (cor, cx, cy, rx, ry) => { g.fillStyle = cor; for (let j = -ry; j <= ry; j++) { const m = Math.round(rx * Math.sqrt(1 - (j / (ry + .4)) ** 2)); g.fillRect(x + cx - m, y + cy + j, m * 2 + 1, 1) } }, p = (cor, l) => { g.fillStyle = cor; for (const [i, j, w = 1, h = 1] of l) g.fillRect(x + i, y + j, w, h) };
    o('rgba(0,0,0,.45)', 1, 2, 13, 2); o(PRETO, -4, -2, 11, 4); o('#6f7679', -4, -2, 10, 3); o('#31363a', -3, -2, 7, 2); p('#b9c0c1', [[-9, -5, 8], [-12, -4, 3], [-14, -3, 1, 2]]); p('#4b5154', [[-10, 1, 13]]); p('#565d61', [[-7, -1, 6]]);
    p(PRETO, [[2, -5, 8, 3], [5, -4, 8, 4], [12, -1, 9, 4], [20, 0, 3, 2]]); p('#c9bfa8', [[3, -4, 5, 1], [5, -3, 6, 1], [8, -2, 4, 1], [13, 0, 6, 1], [14, 1, 6, 1]]); p('#8f8571', [[4, -3, 1], [7, -2, 1], [9, -1, 3], [14, 2, 5]]); p('#4a3a2c', [[20, 1, 2]]); p('#a79c86', [[6, 4, 5], [7, 5, 3], [16, 5, 2]]);   // o pavio e os pingos de cera
  }
  let TELA = null, TG = null;
  function escuro(g, nivel, luzes, cor = '5,4,6') {   // luzes: [x, y, raio, força]
    if (nivel <= .01) return; const c = QUARTO.camera(), cx = Math.round(c.x), cy = Math.round(c.y); if (!TELA) { TELA = document.createElement('canvas'); TG = TELA.getContext('2d') } if (TELA.width !== c.VW || TELA.height !== c.VH) { TELA.width = c.VW; TELA.height = c.VH }
    TG.globalCompositeOperation = 'copy'; TG.fillStyle = `rgba(${cor},${nivel.toFixed(3)})`; TG.fillRect(0, 0, c.VW, c.VH); TG.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, f = 1] of luzes) { const X = x - cx, Y = y - cy; if (X < -r || X > c.VW + r || f <= .01) continue; const d = TG.createRadialGradient(X, Y, 0, X, Y, r); d.addColorStop(0, `rgba(0,0,0,${f})`); d.addColorStop(.35, `rgba(0,0,0,${f * .78})`); d.addColorStop(.7, `rgba(0,0,0,${f * .28})`); d.addColorStop(1, 'transparent'); TG.fillStyle = d; TG.fillRect(X - r, Y - r, r * 2, r * 2) }
    g.drawImage(TELA, cx, cy);
  }
  const clarao = (g, x, y, r, cor, a) => { if (a <= .01) return; g.globalCompositeOperation = 'lighter'; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${cor},${a.toFixed(3)})`); d.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over' };
  const NOME = { k: 'Catedral', fora: true, oculto: true, sempre: true, saida: 'sala', saidaRot: 'A sua casa', nada: '', npc: {}, obj: {}, passo: [.085, 1300], sombra: () => 'rgb(92,90,88)', escala: (w, h, c) => deitado() ? Math.max(1, Math.floor(h / 250)) : Math.max(2, Math.floor(c ? Math.min(w / 180, h / 290) : Math.min(w / 512, h / 341))) };

  /* ---------- a passagem ---------- */
  const W = 1574, VELAS = [1558, 1503, 1446, 1332, 879].map((x, i) => ({ x: i === 4 ? 879 : x - 11, y: i === 4 ? 166 : 122, on: 1, vai: 1 })), CHAO = 256;
  const FIM = 122;   // a boca da escadaria
  let modo = '', nivel = .3, nivelAlvo = .3, verm = 0, vermAlvo = 0, fera = null, caiVela = null, po = [], racha = null, chave = '', saiu = false, olhaEsc = 0;
  const erick = () => QUARTO.NPC.erick;
  function apagaVelas(ate) { for (const v of VELAS) if (v.vai && v.x > ate) { v.vai = 0; som.apaga() } }
  const cel_ = (n, k) => { const i = imagem(n); return pronta(i) ? i : null };
  // a criatura (e o sacerdote mudando): transforma.webp 176×180 por quadro, monstro.webp 208×150, todos olhando para a esquerda
  // a pedra rachada: braços que saem do ponto do golpe e se dividem, pretos, com a quina clara do lado da luz
  const BRACOS = [[-7, -2, -13, -1, -20, -4, -27, -3], [-5, 3, -10, 4, -16, 8, -22, 8], [3, 4, 5, 8, 11, 10], [7, 1, 13, 3, 19, 2, 26, 5], [5, -3, 11, -4, 15, -7, 21, -7], [-2, -4, -4, -6, -3, -8], [-13, -1, -15, 3], [13, 3, 16, 7], [11, -4, 13, -2, 18, -3]];
  function estrela(g, x, y, chao, f) {
    const linha = (dy, cor, w) => { g.fillStyle = cor; BRACOS.forEach((b, n) => { let [i, j] = n > 5 ? [b[0], b[1]] : [0, 0]; for (let k = 0; k < b.length; k += 2) { const X = b[k], Y = b[k + 1], q = Math.max(Math.abs(X - i), Math.abs(Y - j), 1); for (let u = 0; u <= q; u++) g.fillRect(Math.round(x + (i + (X - i) * u / q) * f), Math.round(y + (j + (Y - j) * u / q) * f * (chao > 0 ? .7 : 1)) + dy, k < 2 && n < 6 ? w + 1 : w, k < 2 && n < 6 ? 2 : 1); i = X; j = Y } }) };
    linha(1, 'rgba(150,160,144,.55)', 1); linha(0, '#060607', 1); g.fillStyle = '#060607'; g.fillRect(x - 3, y - 1, 7, 3);
  }
  function pintaFera(g, t) {
    if (!fera) return; const f = fera, tremor = calmo.matches ? 0 : f.treme ? Math.round(Math.sin(t / 23) * f.treme) : 0, x = Math.round(f.x) + tremor, y = Math.round(f.y);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(70,64,64)'; g.beginPath(); g.ellipse(x, y - 1, f.sombra || 18, 4, 0, 0, 6.283); g.fill(); g.globalCompositeOperation = 'source-over';
    if (f.folha === 't') { const i = cel_('transforma.webp'); if (i) { const W_ = 176, cresce = f.nasce ? lim((agora() - f.nasce) / 340) : 1, h = calmo.matches ? 180 : Math.round(180 * (.86 + .14 * suave(cresce))); g.drawImage(i, f.q * W_, 0, W_, 180, x - 88, y - 176 + (180 - h), W_, h) } }
    else { const i = cel_('monstro.webp'); if (i) g.drawImage(i, f.q * 208, 0, 208, 150, x - 104, y - 146 + (f.q < 3 && !calmo.matches ? Math.round(Math.sin(t / 380)) : 0), 208, 150) }
  }
  // o pedaço da parede com aquela vela apagada, de bordas macias: nenhuma linha de corte entre uma vela e outra
  function tira(im, i) {
    const m = k => (VELAS[k].x + VELAS[k + 1].x) / 2, a = Math.round(i === 4 ? 790 : i === 3 ? 1080 : m(i)) - 20, b = Math.round(i === 4 ? 1000 : i ? m(i - 1) : W + 20) + 20, c = document.createElement('canvas'), w = Math.min(W, b) - a; c.width = w; c.height = 341; const g = c.getContext('2d'); g.drawImage(im, a, 0, w, 341, 0, 0, w, 341);
    g.globalCompositeOperation = 'destination-in'; const d = g.createLinearGradient(0, 0, b - a, 0), e = 40 / (b - a); d.addColorStop(0, 'transparent'); d.addColorStop(e, '#000'); d.addColorStop(1 - e, '#000'); d.addColorStop(1, 'transparent'); g.fillStyle = d; g.fillRect(0, 0, w, 341); return { c, x: a };
  }
  const passo1 = v => { for (let i = po.length - 1; i >= 0; i--) { const p = po[i]; p.x += p.vx * v; p.y += p.vy * v; p.vy += 220 * v; p.k -= v; if (p.k <= 0) po.splice(i, 1) } };
  const lasca = (x, y, n, cor) => { if (!calmo.matches) for (let i = 0; i < n; i++) po.push({ x: x + (Math.random() - .5) * 40, y, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 90, k: .5 + Math.random() * .5, c: cor[i % cor.length] }) };
  // a corrida, desenhada pixel a pixel com as cores da roupa de cada um: quatro quadros de 112×96 olhando para a esquerda, a partir da folha do boneco
  function folhaCorrida(px, fora = []) {   // px(x, y) lê a folha: [r, g, b, a]
    const W4 = 448, o = new Uint8ClampedArray(W4 * 96 * 4), L1 = 96, em = (c, x, y) => { while (fora.includes(y)) y--; return px(c * 80 + x, L1 + y + fora.filter(f => f > y).length) };
    const tom = (c, k) => c.slice(0, 3).map(v => v * k), traco = [24, 12, 17], perto = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    const calca = em(3, 43, 72), calca2 = em(3, 34, 78), manga = em(1, 48, 54), manga2 = tom(manga, .68), punho = em(4, 41, 58), pele = em(4, 41, 66), sapato = em(4, 38, 91), brilho = em(4, 38, 89), tronco = em(1, 39, 55), barra = em(1, 38, 64);
    const POSES = [[56, 22, -34, -92, -58, 36, 42, 128, 3], [16, 0, -4, -98, -22, 66, 12, 98, 0], [-34, -92, 56, 22, 42, 128, -58, 36, 3], [-4, -98, 16, 0, 12, 98, -22, 66, 0]];
    POSES.forEach(([cp, jp, cl, jl, bp, ap, bl, al, sobe], q) => {
      const p = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x > 111 || y > 95) return; const i = (y * W4 + q * 112 + x) * 4; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255 };
      const anda = (x, y, a, n) => { const r = a * Math.PI / 180; return [x - Math.sin(r) * n, y + Math.cos(r) * n] };
      const gomo = (partes) => {   // partes: [x0, y0, x1, y1, r0, r1, cor]; o contorno de todas vem primeiro, o miolo depois
        for (const fora of [1, 0]) for (const [x0, y0, x1, y1, r0, r1, cor] of partes) { const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy || 1; for (let y = Math.floor(Math.min(y0, y1) - 7); y <= Math.max(y0, y1) + 7; y++) for (let x = Math.floor(Math.min(x0, x1) - 7); x <= Math.max(x0, x1) + 7; x++) {
          const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / n)), r = r0 + (r1 - r0) * u, ex = x - x0 - dx * u, ey = y - y0 - dy * u, d = Math.hypot(ex, ey); if (d > r + fora) continue; if (fora) { p(x, y, traco); continue } const l = (-ex * .75 - ey * .65) / r; p(x, y, tom(cor, l > .62 ? 1.24 : l < -.6 ? .74 : 1)) } }
      };
      const Q = [54, 66 - sobe];   // o quadril
      const perna = (c, j, cor, k) => { const [jx, jy] = anda(Q[0], Q[1], c, 11), [tx, ty] = anda(jx, jy, j, 11), pe = Math.max(-12, Math.min(96, j + 90 + (j < -40 ? 14 : 0))), [bx, by] = anda(tx, ty, j + 90 - (j < -40 ? 20 : 0), 6.5); gomo([[Q[0], Q[1], jx, jy, 4.6, 4.1, cor], [jx, jy, tx, ty, 4.1, 3.3, cor]]); gomo([[tx, ty, bx, by, 3.3, 2.5, tom(sapato, k * 1.25)]]); const n = tom(brilho, k); for (let i = 1; i < 6; i++) p(tx + (bx - tx) * i / 6 - .3, ty + (by - ty) * i / 6 - 1.6, n) };
      const O = [47, 50 - sobe];   // o ombro, já inclinado para a frente
      const braco = (b, a, cor, k) => { const [cx, cy] = anda(O[0], O[1], b, 8), [mx, my] = anda(cx, cy, a, 5), [hx, hy] = anda(cx, cy, a, 9.5); gomo([[O[0], O[1], cx, cy, 3.6, 3.2, cor], [mx, my, hx, hy, 2.6, 2.9, tom(pele, k)], [cx, cy, mx, my, 3.2, 3, cor]]); const nx = (hx - mx) / 4.5, ny = (hy - my) / 4.5; for (let i = -2; i <= 2; i++) p(mx + nx - ny * i, my + ny + nx * i, tom(punho, k)) };
      braco(bl, al, manga2, .8); perna(cl, jl, calca2, .72); perna(cp, jp, calca, 1);
      // o tronco e a cabeça vêm do próprio boneco: cada fileira avança mais que a de baixo; o braço caído some e o cabelo comprido fica
      for (let y = 95; y >= 0; y--) for (let x = 0; x < 80; x++) {
        let c = em(4, x, y); if (c[3] < 128) continue; if (y > 66 && !(x > 49 && y < 80 && perto(c, calca) > 40)) continue;
        if (y >= 47 && x > 46 && y < 67 && perto(c, manga2) < 46) continue;
        if (y >= 48 && x >= 36 && x <= 46 && y < 66) c = y > 62 ? barra : x > 44 ? tom(tronco, .74) : tronco; else if (y === 66 && x >= 31 && x <= 47) c = traco;
        const a = y < 44 ? 10 : Math.round((67 - y) * 10 / 24); p(x + 16 - a, y - sobe + (y < 44 ? 1 : 0), c)
      }
      braco(bp, ap, manga, 1);
    });
    // a estatura: as mesmas linhas que a folha do boneco perde
    if (fora.length) { const D = new Uint32Array(o.buffer); let de = 95; for (let y = 95; y >= 0; y--) { while (fora.includes(de)) de--; if (de >= 0) D.copyWithin(y * W4, de * W4, (de + 1) * W4); else D.fill(0, y * W4, (y + 1) * W4); de-- } }
    return o;
  }
  const CORRIDAS = new WeakMap();
  function folhaDaCorrida() {   // montada durante a conversa, para a fuga não engasgar no primeiro passo
    const { FOLHA } = QUARTO; if (!FOLHA) return null;
    if (!CORRIDAS.has(FOLHA)) { const f = document.createElement('canvas'); f.width = FOLHA.width; f.height = FOLHA.height; f.getContext('2d').drawImage(FOLHA, 0, 0); const d = f.getContext('2d').getImageData(0, 0, f.width, f.height).data, c = document.createElement('canvas'); c.width = 448; c.height = 96; c.getContext('2d').putImageData(new ImageData(folhaCorrida((x, y) => { const i = (y * f.width + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]] }, BONECO.linhas(QUARTO.EU.ap)), 448, 96), 0, 0); CORRIDAS.set(FOLHA, c) }
    return CORRIDAS.get(FOLHA);
  }
  function corre() {
    const { P, J } = QUARTO, on = P.foge && (P.r === 1 || P.r === 2) && (P.anda || P.rota); if (!on) { if (J.pose && J.pose.corre) { J.pose = null; J.desvio = 0 } return } if (J.pose) return;
    const F = folhaDaCorrida(); let ant = -1;
    J.pose = g => { const q = (J.col + 3) % 4; if (q !== ant) { ant = q; if (q % 2 && !calmo.matches) for (let i = 0; i < 3; i++) po.push({ x: P.x + (P.r === 1 ? 9 : -9) + Math.random() * 6, y: P.y - 1, vx: (P.r === 1 ? 1 : -1) * (14 + Math.random() * 26), vy: -12 - Math.random() * 22, k: .3 + Math.random() * .25, c: i ? '#6d6a60' : '#8d897c' }) } if (P.r === 2) { g.save(); g.translate(108, 0); g.scale(-1, 1) } g.drawImage(F, q * 112, 0, 112, 96, 0, QUARTO.CID === 'escadaria' && P.x > 122 ? 4 : 0, 112, 96); if (P.r === 2) g.restore() }; J.pose.corre = true; J.desvio = 14;
  }
  let marcaCaca = null, tMarca = 0;
  function caca(DT) {   // a perseguição: ele espera um instante, e depois não para
    const { P } = QUARTO, f = fera; if (saiu) return; P.foge = true; if (marcaCaca && agora() - tMarca > 300) { tMarca = agora(); marcaCaca() }
    if (P.x <= FIM) { escapa(); return }
    const t = (agora() - f.solta) / 1000; if (t < 0) { f.q = 1; return }
    const v = lim(t * 260, 20, f.x - P.x > 150 ? (cel() ? 250 : 210) : f.x - P.x > 118 ? 126 : 98); f.x -= v * DT; f.d = (f.d || 0) + v * DT; const q = Math.floor(f.d / 21) % 4; if (q !== f.pq) { f.pq = q; if (q === 0) { som.passada(); treme(1, 90) } } f.q = [3, 4, 5, 4][q]; f.sombra = 44;
    if (f.x - P.x < 62) morre('pega');
  }
  // só para quem não usa as setas nem a cruz: um botão nos atalhos, sem marca na cena
  const FUGA = { rot: '', n: 'a escadaria', ir: 'Correr até a escadaria', marca: false, soZona: true, zona: [-9, -9, -8, -8], olha: 1, alvo: [FIM - 14, CHAO], caixa: [0, 0, 1, 1], ancora: [0, 0], pega() {} };
  COMODOS.oculto = {
    vivo: () => modo === 'caca' || !!(caiVela && agora() - caiVela.t < 1500), chave: () => calmo.matches ? [modo === 'caca' ? Math.round(agora() / 16) : modo, fera ? fera.folha + fera.q : 0, nivelAlvo, vermAlvo, caiVela ? Math.min(50, Math.round((agora() - caiVela.t) / 30)) : 0, VELAS.map(v => v.vai)].join() : agora(),
    ...NOME, n: '???', titulo: 'Passagem desconhecida', w: W, h: 430, img: A + 'passagem.webp', rotulo: 'Uma passagem de pedra. Ande com as setas ou WASD.',
    borda: [70, 233, 1566, 299], bloq: [[0, 278, 936, 341], [0, 0, 1064, 240]], limpo: () => true,
    npc: { erick: { x: 1660, y: CHAO, dir: 1, oculto: true } },
    entradas: { igreja: { pos: [1562, 262], rota: [[1512, 262]], dir: 1, calmo: [1512, 262] }, escadaria: { pos: [96, 262], rota: [[150, CHAO]], dir: 2, calmo: [150, CHAO] } }, entrada: 'igreja',
    foco(VW, VH) {
      const { P } = QUARTO, y = conversa() ? Math.round(P.y - VH * (deitado() ? .5 : cel() ? .74 : .66)) : 341 - VH, alvo = fera || (erick() && !erick().oculto ? { x: erick().ator.x } : null);
      if (modo === 'caca' && VW < 240) return { x: P.x - VW * .36, y, v: .86 };   // no celular, quem corre fica à esquerda: a cabeça dele aparece atrás
      if (modo === 'caca') return { x: P.x - VW * .5 - Math.min(26, VW * .08) + (fera ? 14 : 0), y, v: .86 };
      let x = P.x; if (alvo && alvo.x - P.x < VW * .8) x = (P.x + alvo.x + (fera ? (VW < 240 && fera.folha === 'm' ? 34 : 18) : 0)) / 2; else if (olhaEsc) x = P.x - VW * .3; else if (modo === 'anda') x = P.x - 24;
      return { x: x - VW / 2, y, v: .95 };
    },
    prepara() { for (const n of ['apagada.webp', 'transforma.webp', 'monstro.webp', 'susto.webp', 'escada.webp']) imagem(n) },
    atras(g, t, vivo, DT) {
      const im = imagem('apagada.webp');
      for (const v of VELAS) v.on += (v.vai - v.on) * (calmo.matches ? 1 : Math.min(1, DT * 7));
      if (pronta(im)) VELAS.forEach((v, i) => { if (v.on > .985) return; const c = v.tira || (v.tira = tira(im, i)); g.globalAlpha = 1 - v.on; g.drawImage(c.c, c.x, 0); g.globalAlpha = 1 });
      VELAS.forEach((v, i) => clarao(g, v.x, v.y, i === 4 ? 44 : 58, '255,170,84', v.on * (.2 + (vivo ? Math.sin(t / 170 + i * 2) * .03 + Math.sin(t / 97 + i * 5) * .02 : 0))));
      if (racha) { if (racha.teto && !calmo.matches && agora() - racha.em < 5200 && Math.random() < .2) po.push({ x: racha.teto - 24 + Math.random() * 60, y: 124, vx: 0, vy: 6, k: .5 + Math.random() * .4, c: Math.random() < .3 ? '#a3aa9c' : '#6c746a' }); if (racha.teto) { estrela(g, racha.teto - 16, 124, -1, .9); estrela(g, racha.teto + 26, 120, -1, .7) } if (racha.chao) { estrela(g, racha.chao - 66, CHAO + 2, 1, 1.15); estrela(g, racha.chao - 24, CHAO + 5, 1, 1.3); g.fillStyle = '#5c645b'; for (const [i, j, w] of [[-92, 6, 3], [-44, 12, 4], [6, 10, 3], [-78, 12, 2], [18, 5, 2]]) { g.fillRect(racha.chao + i, CHAO + j, w, 2); g.fillStyle = '#7d8679'; g.fillRect(racha.chao + i, CHAO + j, w - 1, 1); g.fillStyle = '#5c645b' } } }
      pintaFera(g, t); corre();
      if (modo === 'caca') caca(DT); passo1(DT);
    },
    frente(g, t, vivo, DT) {
      { const k = calmo.matches ? 1 : .05; nivel += (nivelAlvo - nivel) * k; verm += (vermAlvo - verm) * k } const { P } = QUARTO, n = erick(), c = QUARTO.camera(), L = VELAS.map((v, i) => [v.x, v.y + 26, i === 4 ? 92 : 118, v.on * .95]);
      L.push([P.x, P.y - 34, modo === 'caca' ? 100 : 84, .72]);
      if (n && !n.oculto && !fera && !caiVela) { const [vx, vy] = naMao(g, Math.round(n.ator.x), Math.round(n.ator.y) - 38 + (n.ator.r || 0), n.ator.dir === 2 ? 1 : -1, 5, n.folha || n.ator.folha, false, t, true); L.push([vx, vy, 84, .96]); clarao(g, vx, vy, 34, '255,176,90', .3) }
      if (n && !n.oculto && caiVela) L.push([n.ator.x, n.ator.y - 50, 80, .74]);
      if (caiVela) { const k = lim((agora() - caiVela.t) / 420), y = caiVela.y + (caiVela.chao - caiVela.y) * k * k, meio = k >= 1; if (meio && !caiVela.bateu) { caiVela.bateu = 1; som.prato(); lasca(caiVela.x, caiVela.chao - 3, 14, ['#ffe9a6', '#f39a2e', '#c4521c']) } if (!meio) { vela(g, caiVela.x, y, false, t); L.push([caiVela.x, y - 14, 84, .96]) } else { velaCaida(g, caiVela.x, caiVela.chao); L.push([caiVela.x, caiVela.chao - 6, 40, .5 * lim(1 - (agora() - caiVela.t - 420) / 900)]) } }
      if (fera) L.push([fera.x - 20, fera.y - 60, fera.folha === 't' && fera.q < 2 ? 92 : 136, .84]);
      for (const p of po) { g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1 + (p.k > .5 ? 1 : 0), 1) }
      escuro(g, nivel, L);
      if (verm > .01) { const k = verm * (vivo ? .86 + .14 * Math.round(Math.sin(t / 260) * 2) / 2 : 1), X = Math.round(c.x), Y = Math.round(c.y); for (const [modo_, cor, f] of [['soft-light', '196,22,16', .9], ['multiply', '214,120,112', .55]]) { g.globalCompositeOperation = modo_; g.fillStyle = `rgba(${cor},${(k * f).toFixed(3)})`; g.fillRect(X, Y, c.VW, c.VH) } g.globalCompositeOperation = 'source-over' }
    },
    luz(x, y) { const v = Math.max(0, ...VELAS.map(q => q.on * (1 - Math.abs(q.x - x) / 110))), e = erick() && !erick().oculto && !fera && !caiVela ? Math.max(0, 1 - Math.abs(erick().ator.x - 14 - x) / 80) : 0; return { quente: .1 * Math.max(v, e), escuro: .1 + .16 * (1 - Math.max(v, e)), tons: verm > .05 ? [[`rgba(200,60,56,${(verm * .5).toFixed(2)})`, 'multiply']] : [] } },
    sair() { saiu = true; som.fundo(0); QUARTO.P.foge = false; corre(); if (curso) { envia(); QUARTO.linkSai('casa', 'A planta da Casa') } else QUARTO.linkSai() },   // a cena fica esperando
    entrou() { delete QUARTO.OBJ.fuga; livre() ? calmaria() : travessia() },
    obj: { nave: { rot: '', n: 'a nave', marca: false, soZona: true, ir: 'Voltar para a nave', zona: [-9, -9, -8, -8], olha: 2, alvo: [1548, 262], caixa: [0, 0, 1, 1], ancora: [0, 0], vai: 'igreja', pisa: (P, dx) => livre() && dx > .5 && P.x > 1554, antes: () => passa('igreja', 'oculto', [[1610, 262]]) }, desce: { rot: '', n: 'a escadaria', marca: false, soZona: true, ir: 'Descer ao Berço Ritualístico', zona: [-9, -9, -8, -8], olha: 1, alvo: [FIM + 2, CHAO], caixa: [0, 0, 1, 1], ancora: [0, 0], vai: 'berco', pisa: (P, dx) => livre() && dx < -.5 && P.x <= FIM + 4, antes: () => desce() } },
  };
  let temaAntes = document.documentElement.dataset.tema; const noEscuro = () => { if (!document.body.classList.contains('no-oculto')) temaAntes = document.documentElement.dataset.tema; document.body.classList.add('no-oculto'); document.documentElement.dataset.tema = 'escuro' };   // aqui embaixo não há dia: a barra e a caixa ficam no tema escuro até você acordar
  const conversa = () => document.body.classList.contains('conversando');

  /* ---------- a nave: a primeira vez passa pelo Erick e a vela ---------- */
  let indo = false, tentada = null;
  async function atravessa() {
    if (indo) return; if (livre()) { passa('oculto', 'igreja', [[-26, QUARTO.P.y]]); return } indo = true; const { P } = QUARTO; QUARTO.trava(true); P.r = 1; P.x = Math.max(P.x, 13); QUARTO.cola(); chave = tentada || nova(); tentada = null; saiu = false; const y0 = P.y;
    const pede = pendente().then(livre => livre ? manda({ op: 'oculto', chave }, 2) : { ok: false }), arte = Promise.all(['oculto', 'escadaria', 'berco'].map(QUARTO.arte)).catch(() => null), primeira = !est().visto, im = primeira && imagem('erick-vela.webp');
    const volta = erro => { indo = false; tentada = chave; breu(0, 200); cena(false); P.x = 30; P.y = y0; P.r = 2; P.auto = false; P.rota = null; QUARTO.cola(); QUARTO.guia(false); QUARTO.trava(false); SIS.falha(erro) };
    QUARTO.guia(true); QUARTO.ligaPasso(); cena(true);
    if (!calmo.matches) { P.rota = [[-26, P.y]]; P.auto = true; QUARTO.acorda() }   // some andando pelo limite da tela
    await espera(520);
    if (primeira) { await im.decode().catch(() => {}); if (pronta(im)) await velaDoErick() }
    await breu(1, primeira ? 900 : 420); const r = await prazo(pede, 7000), a = await prazo(arte, 9000); if (!r || !r.ok) return volta((r && r.erro) || 'Sem resposta do servidor. Confira a conexão.'); if (!a) return volta('O caminho não carregou. Confira a conexão.');
    { const t = r.oculto && r.oculto.travessia; if (t && t.chave !== chave) retoma(t) }   // já havia uma travessia aberta: é ela que continua
    try { await QUARTO.entra('oculto', 'igreja') } catch { return volta('O caminho não carregou. Confira a conexão.') } indo = false; if (!est().visto) manda({ op: 'oculto', chave, viu: true }, 2);
  }
  async function velaDoErick() {
    const C = QUARTO.C, focoDele = C.foco, n = erick(), cv = $('#cena'), ex = n ? n.ator.x : 388, ey = n ? n.ator.y - 60 : 292; if (n) n.ator.olha(0);
    C.foco = (VW, VH) => ({ x: ex - VW / 2, y: ey - VH * .46, v: .965 }); await espera(1500);
    { const c = QUARTO.camera(); cv.style.transformOrigin = `${((ex - c.x) / c.VW * 100).toFixed(1)}% ${((ey - c.y) / c.VH * 100).toFixed(1)}%` }
    const z = calmo.matches ? null : cv.animate([{ scale: 1 }, { scale: 2.1 }], { duration: 2400, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'forwards' }); await espera(1900);
    const cg = camada('oc-vela', $('#palco'), '<div><i></i></div>'), qi = $('i', cg), q = i => { qi.style.backgroundPosition = `${i * 50}% 0` }; q(0); await espera(30); cg.classList.add('on'); await mostra(1500);
    q(1); som.sopro(); await mostra(1100); q(2); som.acende(); cg.classList.add('acesa'); await mostra(1700);
    await breu(1, 1100); cg.remove(); if (z) z.cancel(); C.foco = focoDele;
  }

  /* ---------- a travessia ---------- */
  function travessia() {
    const { P } = QUARTO; QUARTO.trava(true); QUARTO.guia(true); QUARTO.ligaPasso(); cena(false); setTimeout(folhaDaCorrida, 900); noEscuro(); document.body.classList.add('em-cena');
    modo = 'anda'; nivel = nivelAlvo = .3; verm = vermAlvo = 0; fera = caiVela = null; racha = null; olhaEsc = 0; po = []; saiu = false; P.foge = false; for (const v of VELAS) v.on = v.vai = 1;
    const ret = volta_; volta_ = null; if (ret) breu(1, 0); const rot = ret ? ret.rot : est().berco ? 'R' : 'T', roteiro = rot === 'R' ? T.REPETE : T.TRAVESSIA, onde = enderecos(roteiro); let ramo = ret ? ret.ramo : 0;
    let atual = null, cancelada = false, correu = false, bate = 0; const w = ms => cancelada || correu ? Promise.resolve() : espera(ms), n = erick(), vai = (pts, d) => { if (cancelada) return null; const q = QUARTO.jogadorVai(pts, d); if (correu) adiante(); return q };
    const chega = async (dist = 70) => {   // passos calmos e silenciosos
      if (!n) return; const x0 = P.x + QUARTO.camera().VW * .62 + 30; n.ator.para && n.ator.para(); n.ator.x = Math.min(W - 10, Math.max(x0, P.x + 130)); n.ator.y = CHAO; n.ator.olha(1); n.oculto = false; n.alfa = n.alfaAlvo = 1;
      if (calmo.matches) { n.ator.x = P.x + dist; QUARTO.cola(); return } const q = n.ator.anda([[P.x + dist, CHAO]], { vira: 1 }); if (correu) n.ator.conclui(); await q;
    };
    const vira = d => { P.r = d; QUARTO.cola() }, tf = (q, extra = {}) => { const x = fera ? fera.x : n.ator.x; fera = { folha: 't', q, x, y: CHAO, nasce: agora(), ...extra }; if (n) { n.oculto = true; n.alfa = n.alfaAlvo = 0 } QUARTO.acorda() };
    const PALCO = {
      async entra() { som.fundo(.25); if (!correu) breu(0, 1300); await vai([[1440, 262]], 1) },
      async muda() { nivelAlvo = .55; apagaVelas(1480); som.gota(); await vai([[1250, 260]], 1); apagaVelas(1400) },
      async estreita() { nivelAlvo = .64; som.fundo(.5); await vai([[1130, 258]], 1); apagaVelas(1200); som.gota(); await vai([[1004, CHAO]], 1) },
      async para() { nivelAlvo = .7; await vai([[770, CHAO]], 1); apagaVelas(700); await vai([[690, CHAO]], 1); som.fundo(.7) },
      async volta() { await w(300); vira(2); await chega() },
      async segue() { await vai([[480, CHAO]], 1) },
      async escada() { olhaEsc = 1; await vai([[262, CHAO]], 1) },
      async congela() { olhaEsc = 0; som.coracao(); await w(700); som.coracao(); clearInterval(bate); bate = setInterval(() => som.coracao(.8), 900) },
      async alguem() { vira(2); await w(500) },
      async perto() { if (P.r !== 2) vira(2); if (n && n.oculto) await chega(); else for (let k = 0; n && n.ator.rota && k < 120 && !cancelada; k++) await new Promise(ok => setTimeout(ok, 50)) },
      encara() { som.fundo(.85) }, quieto() { clearInterval(bate) },
      async prato() { caiVela = { t: agora(), x: Math.round(n.ator.x - 15), y: n.ator.y - 42, chao: CHAO + 4 }; nivelAlvo = .74; await w(700) },
      async abraca() { tf(0); som.geme(); await w(420) },
      estremece() { fera.treme = 1; som.geme(); som.osso(.3) },
      contorce() { fera.treme = 2; som.carne(); som.ossos(5); treme(1, 300) },
      costelas() { tf(1, { treme: 1, sombra: 26 }); som.ossos(4); som.carne(); treme(3, 320) },
      alonga() { tf(2, { treme: 1, sombra: 22 }); fera.x += 4; som.ossos(6); setTimeout(() => { if (!fera || saiu) return; racha = { ...racha, teto: Math.round(fera.x), em: agora() }; som.baque(); treme(4, 380); lasca(fera.x - 10, 126, 30, ['#a3aa9c', '#7a8278', '#565c56']); QUARTO.acorda() }, calmo.matches || correu ? 0 : 380) },
      async chao() { const x = fera.x + 22; tf(3, { sombra: 54 }); fera.x = x; racha = { ...racha, chao: Math.round(x) }; som.baque(); treme(5, 420); lasca(x - 46, CHAO, 18, ['#7a8278', '#565c56', '#3a3f3b']); await w(520) },
      async derrete() { fera = { ...fera, folha: 'm', q: 0, nasce: 0, treme: 0, sombra: 48 }; som.carne(); vermAlvo = .22; await w(420) },
      olhos() { fera.q = 1; som.fundo(1); som.coracao(); clearInterval(bate); bate = setInterval(() => som.coracao(), 760) },
      besta() { fera.q = 0; vermAlvo = .45 }, pulsa() { vermAlvo = .95 }, agua() { fera.q = 1; som.sussurro() }, erro() { fera.q = 0; clearInterval(bate); som.fundo(0) },
    };
    // a perseguição começa (ou recomeça de onde parou, com o monstro à mesma distância)
    const comecaCaca = (folga = 0) => {
      document.body.classList.remove('em-cena'); if (!fera) return; fera.q = 1; fera.solta = agora() + folga + (porLeitor ? 7000 : cel() ? 1150 : 900); fera.d = 0; vermAlvo = .5; nivelAlvo = .7; som.fundo(0); som.rugido(.8); treme(3, 700); modo = 'caca'; QUARTO.guia(false); P.foge = true; QUARTO.OBJ.fuga = FUGA; QUARTO.etiquetas(); QUARTO.trava(false); if (porLeitor) { const b = $('#atalhos [data-ir=fuga]'); if (b) b.focus({ preventScroll: true }) } QUARTO.anuncia('Corra. A escadaria fica à esquerda. O botão Correr até a escadaria leva até lá.');
      marcaCaca = () => marca(`${rot}|caca|${ramo}|${Math.round(P.x)}|${Math.round(fera.x - P.x)}`); marcaCaca(); envia();
    };
    // o que já aconteceu se arruma de uma vez, no escuro e em silêncio
    const refaz = async lista => { calado = correu = true; try { for (const id of lista) if (PALCO[id]) await PALCO[id]() } finally { adiante(); if (n && n.ator.rota) n.ator.conclui(); await new Promise(ok => setTimeout(ok, 30)); clearInterval(bate); calado = correu = false; for (const v of VELAS) v.on = v.vai; nivel = nivelAlvo; verm = vermAlvo; po = []; if (fera) fera.nasce = 0; QUARTO.cola(); QUARTO.corta() } };
    if (ret) (async () => {
      if (ret.id === 'caca') { await refaz(palcos(roteiro.slice(0, -1), ramo)); P.x = lim(ret.x || 600, FIM + 20, 880); P.y = CHAO; P.r = 1; if (fera) fera.x = P.x + lim(ret.dist || 0, 118, 420); QUARTO.cola(); QUARTO.corta(); breu(0, 600); comecaCaca(600); return }
      const q = daqui(roteiro, ret.id.split('.'), ramo) || { antes: [], resto: roteiro }; if (q.antes.length) { await refaz(q.antes); som.volta(); breu(0, 900) } conta(q.resto);
    })().catch(e => { console.error(e); breu(0, 300); conta(roteiro) }); else conta(roteiro);
    function conta(passos) { fala(passos, {
      aoPasso: p => { const id = onde.get(p); if (id == null) return; const m = /^\d+\.(\d+)\./.exec(id); if (m && +id.split('.')[0] < roteiro.length - 1) ramo = +m[1]; const primeiro = !curso; marca(`${rot}|${id}|${ramo}`); if (primeiro) envia() },
      palco: id => { const antes = atual; atual = (async () => { await antes; if (PALCO[id] && !cancelada) await PALCO[id](); QUARTO.acorda() })().catch(e => console.error(e)); return atual },
      pronto: () => Promise.resolve(atual), adianta() { adiante(); if (n && n.ator.rota) n.ator.conclui() },
    }).then(async s => {
      clearInterval(bate); if (s !== 'corre' && s !== 'morre') { cancelada = true; adiante(); document.body.classList.remove('em-cena'); COMODOS.oculto.sair(); return }   // saiu no meio: a cena espera
      // quem lê depressa termina antes da encenação: ela se resolve na hora, e só então o monstro age
      correu = true; adiante(); if (n && n.ator.rota) n.ator.conclui(); await atual; clearInterval(bate);
      if (s === 'morre') { document.body.classList.remove('em-cena'); morre('fica'); return } comecaCaca();
    }) }
  }

  /* ---------- o caminho livre: sem sacerdote, sem monstro ---------- */
  function passa(para, de, rota) {   // some andando pela borda e aparece do outro lado
    if (indo) return; indo = true; const { P } = QUARTO, x0 = P.x, y0 = P.y; QUARTO.trava(true); QUARTO.guia(true); QUARTO.ligaPasso(); if (!calmo.matches) { P.rota = rota.map(q => [...q]); P.auto = true; QUARTO.acorda() }
    return (async () => { await espera(380); await breu(1, 320); try { if (para === 'igreja') { COMODOS.igreja.deBaixo = true; som.fundo(0); document.body.classList.remove('no-oculto'); document.documentElement.dataset.tema = temaAntes } await QUARTO.entra(para, de) } catch { P.x = x0; P.y = y0; P.rota = null; P.auto = false; QUARTO.cola(); SIS.falha('O caminho não carregou. Confira a conexão.') } indo = false; if (para !== 'escadaria') { QUARTO.guia(false); QUARTO.trava(false) } breu(0, 420) })();
  }
  function calmaria() {
    noEscuro(); modo = 'livre'; nivel = nivelAlvo = .34; verm = vermAlvo = 0; fera = caiVela = racha = null; olhaEsc = 0; po = []; saiu = false; QUARTO.P.foge = false; for (const v of VELAS) v.on = v.vai = 1; som.fundo(.12);
    const C = COMODOS.oculto; C.n = 'Caminho Oculto'; C.titulo = 'Caminho Oculto'; $('.onde .n').textContent = C.n; document.title = 'DEVO · ' + C.n; QUARTO.etiquetas();
  }
  // a escadaria anda sozinha: descer termina no Berço, subir termina no corredor
  async function escadas(para) {
    const { P } = QUARTO, sobe = para === 'oculto', T_ = sobe ? [[70, 266], [119, 263], [500, 125]] : [[119, 263], [70, 266], [44, 266]]; indo = true; QUARTO.trava(true); QUARTO.guia(true); cena(true); if (sobe) { await breu(1, 380) } else { P.rota = [[80, 264]]; P.auto = true; await breu(1, 380) }
    const naoVeio = () => { indo = false; cena(false); breu(0, 200); SIS.falha('A escadaria não carregou. Confira a conexão.'); QUARTO.guia(false); QUARTO.trava(false); P.rota = null; P.auto = false; if (QUARTO.CID === 'oculto') { P.x = 150; P.y = CHAO } QUARTO.cola() };
    try { await QUARTO.entra('escadaria', 'oculto') } catch { return naoVeio() }
    QUARTO.trava(true); QUARTO.guia(true); cena(true); noEscuro(); treva = 2000; [P.x, P.y] = sobe ? [44, 266] : [500, 125]; P.r = sobe ? 2 : 1; P.rota = null; P.auto = false; P.foge = false; QUARTO.cola(); QUARTO.corta(); breu(0, 320); await QUARTO.jogadorVai(T_, sobe ? 2 : 3); if (!sobe) som.porta(); await breu(1, 360);
    try { await QUARTO.entra(para, 'escadaria') } catch { QUARTO.linkSai(); return } indo = false; cena(false); QUARTO.guia(false); QUARTO.trava(false); breu(0, 420);
  }
  const desce = () => { if (!indo) escadas('berco') };

  /* ---------- a morte ---------- */
  async function morre(como) {
    if (saiu) return; saiu = true; const { P } = QUARTO, antes = EST.tempoMin; QUARTO.trava(true); P.foge = false; corre(); modo = 'fim'; clearInterval(0); cena(true); document.activeElement && document.activeElement.blur && document.activeElement.blur();
    if (como === 'pega') { fera.q = 2; som.rugido(1.1); treme(6, 260); P.r = 2; QUARTO.cola(); await espera(240) }
    await breu(1, como === 'pega' ? 60 : 500); som.fundo(0); const pede = fim(chave, 'morte'); await espera(como === 'pega' ? 350 : 1100); if (como === 'fica') { tomGrave(); await espera(1300) }
    const s = camada('oc-susto', document.body, '<i></i>'); som.susto(); if (navigator.vibrate) try { navigator.vibrate([60, 30, 220]) } catch {}
    void s.offsetWidth; s.classList.add('on'); await espera(calmo.matches ? 900 : 1150); s.remove(); await espera(250); som.devora(); await espera(3000);
    const r = await prazo(pede, 6000); deita({ como: 'morte', antes, perdeu: r && r.ok ? r.perdeu : 0, ...(r && r.ok ? {} : { chave }) });   // sem resposta: quem acorda cobra de novo, com a mesma chave
  }
  const tomGrave = () => { som.geme(); som.sussurro() };
  const deita = d => { try { sessionStorage.setItem('devo-acorda', JSON.stringify(d)) } catch {} PONTE.entra('quarto') };

  /* ---------- a escadaria: você desce correndo, e a escuridão vem atrás ---------- */
  async function escapa() {
    if (saiu) return; saiu = true; modo = 'fim'; QUARTO.trava(true); QUARTO.guia(true); cena(true); gravou = fim(chave, 'fuga').then(r => { if (!r || !r.ok) SIS.falha(r && r.erro); return r }); QUARTO.jogadorVai([[70, 266]], 1); await breu(1, 320); fera = null;
    const naoVeio = () => { SIS.falha('A escadaria não carregou. Confira a conexão.'); COMODOS.oculto.sair() };
    try { await QUARTO.entra('escadaria', 'oculto') } catch { return naoVeio() }
    const { P } = QUARTO; QUARTO.trava(true); QUARTO.guia(true); cena(true); noEscuro(); [P.x, P.y] = [500, 125]; P.r = 1; P.rota = null; P.auto = false; P.foge = true; QUARTO.cola(); QUARTO.corta(); treva = 60; breu(0, 260); som.rugido(.5);
    await QUARTO.jogadorVai([[119, 263], [70, 266], [44, 266]], 3); P.foge = false; corre(); som.porta(); porta = agora(); await espera(420); await breu(1, 380);
    try { await QUARTO.entra('berco', 'escadaria') } catch { return naoVeio() } som.fundo(0);
  }
  let treva = 60, porta = 0, gravou = Promise.resolve();
  COMODOS.escadaria = {
    ...NOME, n: '???', titulo: 'Escadaria', w: 512, h: 341, img: A + 'escada.webp', rotulo: 'Uma escadaria que desce no escuro.', borda: [0, 60, 512, 341], bloq: [], limpo: () => true,
    entradas: { oculto: { pos: [500, 125], rota: [[500, 125]], dir: 1, calmo: [500, 125] } }, entrada: 'oculto', foco: (VW, VH) => ({ x: QUARTO.P.x - VW * (VW < 240 ? .74 : .42), y: QUARTO.P.y - VH * .66, v: .84 }),
    atras(g, t, vivo) { corre(); clarao(g, 66, 210, 52, '255,176,84', .2 + (vivo ? Math.sin(t / 210) * .03 : 0)) },
    frente(g, t) {
      const { P } = QUARTO, c = QUARTO.camera(); if (!livre()) treva += (34 - treva) * .012; const b = Math.max(P.x + treva, 96); g.fillStyle = '#050406';
      for (let y = Math.floor(c.y / 2) * 2; y < c.y + c.VH; y += 2) { const q = Math.sin(y * .11 + t / 190) * 9 + Math.sin(y * .29 - t / 130) * 6 + Math.sin(y * .053 + t / 420) * 12; for (const [d, a] of [[0, .3], [9, .45], [20, .7], [32, 1]]) { g.globalAlpha = a; g.fillRect(Math.round(b + q + d), y, 512, 2) } } g.globalAlpha = 1;
      escuro(g, .42, [[P.x, P.y - 34, 92, .9], [62, 214, 96, .9]]);
    },
    luz: x => ({ quente: .1 * lim(1 - (x - 44) / 110), escuro: .12 }), sair() {}, entrou() {},
  };

  /* ---------- o Berço Ritualístico ---------- */
  const PRATO = [214, 262]; let leva = false, clareia = 0, nevoa = 0, nevoaAlvo = 0, tranca = 0, pose = null, virada = [0, 0], tVira = [0, 0], dorme = false;
  const NICHO = [163, 271];
  const simbolo = (n, x) => ({ rot: 'Símbolo', n: 'o símbolo', ir: `Ir até o ${n} símbolo`, diz: '???', zona: [x - 20, 158, x + 20, 184], olha: 3, alvo: [x, 168], caixa: [x - 17, 24, x + 17, 94], ancora: [x, 24] });
  const OBJ = {
    prato: { rot: 'Vela', n: 'a vela acesa', acao: 'Pegar', verbo: 'pegar', ir: 'Ir até a vela acesa', zona: [PRATO[0] - 26, PRATO[1] - 16, PRATO[0] + 26, PRATO[1] + 20], olha: 2, alvo: [PRATO[0] - 19, PRATO[1] + 1], caixa: [PRATO[0] - 8, PRATO[1] - 19, PRATO[0] + 8, PRATO[1] + 1], ancora: [PRATO[0], PRATO[1] - 22], pega: pegaVela },
  };
  const DEPOIS = {
    porta: { rot: 'Porta', n: 'a porta', ir: 'Ir até a porta', diz: T.SEM_VOLTA, zona: [24, 158, 84, 184], olha: 3, alvo: [52, 168], caixa: [12, 28, 90, 156], ancora: [52, 26] },
    s1: simbolo('primeiro', 117), s2: simbolo('segundo', 223), s3: simbolo('terceiro', 331),
    livro: { rot: 'Livro', n: 'o livro', acao: 'Abrir', verbo: 'abrir', ir: 'Ir até o livro', zona: [318, 164, 366, 192], olha: 3, alvo: [345, 178], caixa: [324, 86, 370, 168], ancora: [346, 84], pega: abreLivro },
    altar: { soBotao: true, rot: 'Altar', n: 'o altar', acao: 'Dormir', verbo: 'dormir', ir: 'Ir até o altar', zona: [372, 160, 478, 188], olha: 3, alvo: [421, 172], caixa: [363, 88, 480, 162], ancora: [421, 86], pega: dormir },
    pilha: { rot: 'Livros', n: 'a pilha de livros', ir: 'Ir até a pilha de livros', diz: T.PILHA, zona: [92, 262, 132, 326], olha: 1, alvo: [112, 296], caixa: [8, 252, 102, 318], ancora: [56, 250] },
  };
  /* a névoa vermelha: três tons chapados, com pontilhado entre eles, em 9 quadros por segundo. Nasce na fresta de baixo e nas juntas das tábuas e escorre rente ao chão */
  const NW = 196, NH = 104, NX = 0, NY = 100, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], TONS = [[58, 8, 12, 190], [106, 18, 18, 215], [158, 40, 30, 235]]; let NC = null, nQ = -1;
  const ruidoV = (() => { const h = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n) }; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = suave(x - i), v = suave(y - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v } })();
  function neblina(g, t, vivo) {
    if (!NC) { NC = document.createElement('canvas'); NC.width = NW; NC.height = NH } const q = vivo ? Math.floor(t / 110) : 0, x = NC.getContext('2d'), k = q + ':' + nevoa.toFixed(2);
    if (k !== nQ) { nQ = k; const T_ = q * .11, d = x.createImageData(NW, NH);
      for (let y = 0; y < NH; y++) for (let X = 0; X < NW; X++) {
        const wx = X + NX, wy = y + NY; let e;
        { const longe = Math.max(0, wx - 82) / 84, baixo = Math.abs(wy - 160 - longe * 6) / (15 + 9 * lim((wx - 10) / 100)); e = lim(1.12 - longe) * lim(1.25 - baixo) }   // o lençol rente ao chão
        if (wy < 150) { const junta = Math.min(...[29, 42, 56, 69].map((j, i) => Math.abs(wx - j - Math.sin(wy / 7 + T_ * 1.4 + i * 2) * 2.2 * lim((150 - wy) / 24)))); if (junta < 3.4) e = Math.max(e, lim(1 - junta / 4) * lim((wy - 112 - ((wx * 7) % 11)) / 40) * 1.05) }
        e *= lim((wx - 7) / 9); if (e <= .04) continue; const n = ruidoV(wx / 15 - T_ * .8, wy / 5.5 + T_ * .25) * .62 + ruidoV(wx / 6.5 - T_ * 1.3, wy / 3.2) * .38, v = (n * .95 + e * .72 - .62) * nevoa * 3.1 + (BAYER[(wy & 3) * 4 + (wx & 3)] / 16 - .5) * .62, c = v > 1.75 ? 2 : v > .95 ? 1 : v > .3 ? 0 : -1; if (c < 0) continue;
        const o = (y * NW + X) * 4; d.data[o] = TONS[c][0]; d.data[o + 1] = TONS[c][1]; d.data[o + 2] = TONS[c][2]; d.data[o + 3] = TONS[c][3] }
      x.putImageData(d, 0, 0) }
    g.drawImage(NC, NX, NY);
  }
  COMODOS.berco = {
    chave: () => calmo.matches ? [leva, nevoaAlvo, tranca, virada, dorme].join() : agora(),
    ...NOME, n: '???', titulo: 'Lugar desconhecido', w: 512, h: 481, img: A + 'berco.webp', rotulo: 'Um lugar escuro. Ande com as setas ou WASD; E examina o que estiver perto.', nada: 'Nada para examinar aqui.',
    borda: [6, 158, 506, 332], bloq: [[322, 150, 368, 168], [362, 150, 482, 164], [470, 150, 508, 168], [440, 262, 508, 322], [416, 292, 442, 310], [6, 262, 98, 320], [18, 238, 52, 252]], limpo: () => false,
    get obj() { return leva ? DEPOIS : OBJ },
    entradas: { escadaria: { pos: [52, 166], rota: [[52, 166]], dir: 3, calmo: [52, 166] } }, entrada: 'escadaria', foco(VW, VH) { const { P } = QUARTO, fala_ = conversa() || (!leva && document.body.classList.contains('oc-cena')); return { ...(VW < 240 && fala_ && !leva ? { x: 48 } : {}), y: fala_ ? P.y - VH * (deitado() ? .42 : .5) : lim(P.y - VH * .6, 0, Math.max(0, 341 - VH + (VH < 330 ? 26 : 0))) } },
    // só o contorno de cada coisa: um retângulo inteiro levaria o chão junto, por cima de quem passa
    frenteDe: [{ base: 318, rects: [[470, 246, 476, 247], [468, 247, 480, 248], [465, 248, 483, 249], [463, 249, 487, 250], [460, 250, 490, 251], [458, 251, 494, 252], [456, 252, 498, 253], [453, 253, 501, 254], [451, 254, 505, 255], [448, 255, 505, 256], [446, 256, 505, 266], [446, 266, 506, 289], [446, 289, 507, 301], [446, 301, 506, 302], [446, 302, 504, 303], [446, 303, 503, 304], [449, 304, 501, 305], [452, 305, 500, 306], [455, 306, 498, 307], [458, 307, 497, 308], [461, 308, 495, 309], [463, 309, 494, 310], [466, 310, 492, 311], [469, 311, 491, 312], [472, 312, 489, 313], [475, 313, 488, 314], [478, 314, 486, 315], [484, 315, 485, 316]] }, { base: 290, rects: [[35, 227, 37, 228], [33, 228, 40, 250], [42, 237, 47, 250], [24, 237, 31, 252], [34, 253, 44, 254], [31, 254, 46, 255], [27, 255, 49, 256], [24, 256, 51, 257], [20, 257, 54, 258], [17, 258, 54, 259], [13, 259, 54, 261], [64, 263, 65, 264], [13, 261, 55, 265], [62, 264, 71, 265], [13, 265, 73, 266], [13, 266, 76, 267], [13, 267, 78, 269], [12, 269, 78, 270], [11, 270, 78, 271], [10, 271, 79, 272], [9, 272, 79, 275], [9, 275, 80, 279], [9, 279, 81, 283], [9, 283, 80, 288], [10, 288, 79, 294], [10, 294, 80, 297], [10, 297, 76, 298], [10, 298, 72, 299], [10, 299, 69, 300], [10, 300, 65, 301], [10, 301, 61, 302], [10, 302, 57, 303], [10, 303, 53, 304], [10, 304, 49, 305]] }, { base: 306, rects: [[420, 287, 426, 298], [419, 298, 426, 299], [418, 299, 427, 300], [429, 281, 438, 300], [416, 300, 438, 301], [418, 301, 438, 302], [420, 302, 430, 303], [422, 303, 430, 304], [424, 304, 429, 305]] }],
    prepara() { for (const n of ['estatuas.webp', 'livro.webp', 'capa-3.webp']) imagem(n) },
    atras(g, t, vivo, DT) {
      const f = window.QUARTO && QUARTO.CID === 'berco' ? $('#cena') : null; if (!f) return; const { P } = QUARTO, i = imagem('estatuas.webp');
      // as estátuas só viram o rosto quando ninguém olha para elas; pegas em flagrante, ficam como estavam
      if (leva && !dorme) NICHO.forEach((x, k) => { const olha = P.r === 3 || (P.r === 1 && x < P.x) || (P.r === 2 && x > P.x); if (olha) { tVira[k] = t; return } const q = P.x < x - 26 ? 1 : P.x > x + 26 ? 2 : 0; if (q !== virada[k] && t - tVira[k] > 450 + k * 260) { virada[k] = q; tVira[k] = t; som.pedra() } });
      if (pronta(i)) NICHO.forEach((x, k) => g.drawImage(i, k * 40, virada[k] * 84, 40, 84, x - 20, 25, 40, 84));
      // a tranca de madeira cai na frente da porta
      if (tranca !== 1) { const a = tranca ? lim((agora() - tranca) / 260) : 0, dy = -Math.round(20 * (1 - a * a)); const F = COMODOS.berco._f; if (F && dy) { g.drawImage(F, 16, 109, 72, 17, 16, 92, 72, 17); g.drawImage(F, 8, 92, 84, 17, 8, 92 + dy, 84, 17) } if (a >= 1) tranca = 1 }
      nevoa = calmo.matches ? nevoaAlvo : nevoa + (nevoaAlvo - nevoa) * Math.min(1, DT * 1.4); if (calmo.matches && tranca > 1) tranca = 1;
      if (nevoa > .01) neblina(g, t, vivo);
      if (dorme) { g.fillStyle = 'rgba(16,12,8,.5)'; g.fillRect(372, 98, 88, 2); g.fillStyle = 'rgba(16,12,8,.28)'; g.fillRect(369, 100, 95, 1) }
      if (!leva) { vela(g, PRATO[0], PRATO[1], true, t); clarao(g, PRATO[0], PRATO[1] - 14, 40, '255,184,96', .26 + (vivo ? Math.sin(t / 150) * .03 : 0)) }
    },
    frente(g, t, vivo) {
      const { P } = QUARTO; clareia += ((leva ? 1 : 0) - clareia) * (calmo.matches ? 1 : .025); const L = [[52, 146, 74, .4 * nevoa], [P.x, P.y - 34, 72, leva ? 0 : .66]];
      if (leva && !dorme) { const lado = { 0: 0, 1: -1, 2: 1 }[P.r], [x, y] = P.r === 3 ? [P.x, P.y - 40] : naMao(g, Math.round(P.x), Math.round(P.y) + (lado ? -30 : 0) + (QUARTO.J.r || 0), lado, 7, QUARTO.FOLHA, true, t); clarao(g, x, y, 26, '255,190,104', .2 + (vivo ? Math.sin(t / 150) * .025 : 0)); L.push([x, y + 4, 178, .95]) } else if (!leva) L.push([PRATO[0], PRATO[1] - 12, 92, .95]);
      escuro(g, .92 - .44 * clareia, L);
    },
    luz(x, y) { return { quente: .05, escuro: leva ? .02 : .2 - .14 * lim(1 - Math.hypot(x - PRATO[0], y - PRATO[1]) / 90), tons: nevoa > .1 && x < 130 ? [[`rgba(214,96,84,${(nevoa * .4 * lim(1 - (x - 40) / 90)).toFixed(2)})`, 'multiply']] : [] } },
    sair() { som.fundo(0); QUARTO.linkSai() }, entrou() { livre() ? bercoLivre() : chegaAoBerco() },
  };
  // de volta ao Berço: a porta está aberta, sem tranca nem névoa, e a vela já vem na mão
  function bercoLivre() {
    const { P, J } = QUARTO, C = COMODOS.berco; if (!C._f) { const c = document.createElement('canvas'); c.width = 512; c.height = 341; C._f = c; QUARTO.arte('berco').then(i => c.getContext('2d').drawImage(i, 0, 0)).catch(() => {}) }
    leva = true; dorme = false; clareia = 1; nevoa = nevoaAlvo = 0; virada = [0, 0]; tranca = 0; J.pose = null; J.semSombra = false; J.desvio = 0; noEscuro(); [P.x, P.y] = [52, 172]; P.r = 0; P.rota = null; P.auto = false; P.foge = false; QUARTO.cola(); QUARTO.corta();
    C.n = C.titulo = 'Berço Ritualístico'; C.rotulo = 'O Berço Ritualístico. Ande com as setas ou WASD; E examina o que estiver perto.'; for (const k in QUARTO.OBJ) delete QUARTO.OBJ[k]; Object.assign(QUARTO.OBJ, DEPOIS, { porta: { ...DEPOIS.porta, diz: undefined, acao: 'Subir', verbo: 'subir', ir: 'Subir de volta à Catedral', pega: chegou => { if (!chegou && !indo) escadas('oculto') } } });
    QUARTO.etiquetas(); $('.onde .n').textContent = C.n; document.title = 'DEVO · ' + C.n; $('#cena').setAttribute('aria-label', C.rotulo);
  }
  async function chegaAoBerco() {
    const { P, J } = QUARTO, c = document.createElement('canvas'); c.width = 512; c.height = 341; COMODOS.berco._f = c; try { c.getContext('2d').drawImage(await QUARTO.arte('berco'), 0, 0) } catch {}
    leva = dorme = false; clareia = 0; nevoa = nevoaAlvo = 0; virada = [0, 0]; tranca = 0; QUARTO.trava(true); QUARTO.guia(true); cena(true); noEscuro(); [P.x, P.y] = [52, 164]; P.r = 3; P.rota = null; P.auto = false; P.foge = false; QUARTO.cola(); QUARTO.corta();
    const u = ouvePulo(), w = u.w; await breu(0, 200); som.tranca(); tranca = agora(); await w(280); treme(3, 260); await w(620); P.r = 0; QUARTO.cola(); await w(260);
    const S = QUEDA.poses(QUARTO.ALTA || QUARTO.FOLHA), poe = q => { J.pose = q && (g => { const k = QUEDA.porte(); g.drawImage(q, 0, Math.round(94 - 94 * k), q.width, Math.round(q.height * k)) }); J.semSombra = !!q; J.desvio = q ? 10 : 0; QUARTO.acorda() };
    som.arrasta(); if (!calmo.matches) for (let k = 0; k < 6; k++) { P.y = 164 + (k % 2 ? 1 : 0); QUARTO.cola(); await w(40) } P.y = 168; poe(S.senta); await w(1500); poe(S.sentaPisca); await w(320); poe(S.senta); await w(1300);
    som.coracao(.7); poe(S.levanta); await w(180); poe(null); P.r = 2; if (u.feito) { [P.x, P.y] = [118, 206]; P.r = 1; QUARTO.cola() } else await QUARTO.jogadorVai([[118, 206]], 1); nevoaAlvo = 1; som.fundo(.18); await w(900);
    u.solta(); cena(false); await fala(T.NEVOA, { leve: true, semSair: true }); QUARTO.guia(false); QUARTO.trava(false); QUARTO.anuncia('Há uma vela acesa no chão, sobre um prato dourado.');
  }
  async function pegaVela() {
    const { P } = QUARTO; QUARTO.trava(true); SOM.tocar('toque', .5); leva = true; som.acende(); await espera(700); const C = QUARTO.C; C.n = 'Berço Ritualístico'; C.titulo = 'Berço Ritualístico'; C.rotulo = 'O Berço Ritualístico. Ande com as setas ou WASD; E examina o que estiver perto.';
    for (const k in QUARTO.OBJ) delete QUARTO.OBJ[k]; Object.assign(QUARTO.OBJ, DEPOIS); QUARTO.etiquetas(); $('.onde .n').textContent = C.n; document.title = 'DEVO · ' + C.n; $('#cena').setAttribute('aria-label', C.rotulo); P.r = 0; QUARTO.cola();
    const nome = camada('oc-nome', $('#palco'), '<span></span><b>Berço Ritualístico</b><span></span>'); som.revela(); await espera(30); nome.classList.add('on'); QUARTO.anuncia('Berço Ritualístico.'); await mostra(2300); nome.classList.remove('on'); setTimeout(() => nome.remove(), 600);
    await fala(T.LUGAR, { leve: true, semSair: true }); QUARTO.trava(false);
  }
  async function dormir(chegou) {
    const { P, J } = QUARTO; if (dorme || chegou) return;   // o toque no altar só leva até ele; quem dorme é o botão
    QUARTO.trava(true); dorme = true; cena(true); SOM.tocar('toque', .4); await breu(1, 500);
    const S = QUEDA.poses(QUARTO.ALTA || QUARTO.FOLHA), poe = q => { J.pose = g => { const k = QUEDA.porte(); g.drawImage(q, 0, Math.round(94 - 94 * k), q.width, Math.round(q.height * k)) }; QUARTO.acorda() }; J.semSombra = true; J.desvio = 10; P.x = 411; P.y = 106; QUARTO.cola(); poe(S.deitaAbre); await breu(0, 500);
    await espera(900); poe(S.deita); await espera(1300); som.fundo(0); await breu(1, 1500); await espera(400); await prazo(gravou, 5000); deita({ como: 'sono' });
  }

  /* ---------- o livro ---------- */
  const setaL = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'}" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="${d < 0 ? 'M19 7l-5 5 5 5' : 'M5 7l5 5-5 5'}" fill="none" stroke="currentColor" stroke-width="1" opacity=".6"/></svg>`;
  async function abreLivro() {
    QUARTO.trava(true); const novo = !est().livro; if (novo) { await fala(T.ACHOU, { leve: true, semSair: true }); QUARTO.trava(true) } gravou.then(() => manda({ op: 'ocultoLivro' }, 2));
    const v = document.createElement('div'); v.className = 'veu veu-q oc-veu'; let p = 0, fechou = false; const tot = T.PAGINAS.length;
    v.innerHTML = `<section class="oc-livro" role="dialog" aria-modal="true" aria-label="${T.CAPA}" tabindex="-1"><div class="folhas"></div><nav><button type="button" class="vira" data-d="-1" aria-label="Página anterior">${setaL(-1)}</button><span class="conta" aria-hidden="true"></span><button type="button" class="vira" data-d="1" aria-label="Próxima página">${setaL(1)}</button><button type="button" class="x" aria-label="Fechar o livro"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></nav><p class="so-leitor" role="status"></p></section>`;
    document.body.append(v); document.body.classList.add('janela'); const J = v.firstElementChild, F = $('.folhas', J), [ant, prox] = J.querySelectorAll('.vira'); for (const s of ['.barra-q', '#ctl', '#atalhos', '#marcas', '#cena']) { const e = $(s); if (e) e.inert = true }
    function pinta(mudo) {
      const q = T.PAGINAS[p - 1]; F.classList.toggle('ehcapa', !p);
      F.innerHTML = p ? `<figure class="gravura g-${q.id}" role="img" aria-label="${q.alt}"></figure><div class="escrito e-${q.id}"><div><h2>${q.n}</h2><p>${q.t.replace(q.v, '<em>$&</em>')}</p></div></div>` : `<div class="capa"><h2>${T.CAPA.replace(/ (e .*)/, " <span>$1</span>")}</h2></div>`;
      ant.disabled = !p; prox.disabled = p === tot; $('.conta', J).textContent = p ? `${p} / ${tot}` : ''; if (!mudo) $('.so-leitor', J).textContent = p ? `${q.n}. ${q.t} ${q.alt}` : T.CAPA;
    }
    // a folha vira na lombada (vira-pagina.js); da capa para dentro, é a própria capa que abre
    const cena = (d, dedo) => { const n = p + d, de = p, capa = !n || !p, uma = matchMedia('(max-width:760px) and (orientation:portrait)').matches; if (n < 0 || n > tot) return null; return { livro: F, d, uma, capa, lados: ['.gravura', '.escrito'], verso: ['/v3/quarto/oculto/papel-3.webp', 0, 0, 1, 1], ms: capa ? 900 : 760, corta: uma ? 'inset(-60px -60px -60px 0)' : '', regiao: () => { const s = getComputedStyle(F), q = capa ? [0, 0, 0, 0] : [s.paddingLeft, s.paddingTop, s.paddingRight, s.paddingBottom].map(parseFloat); return [q[0], q[1], F.offsetWidth - q[2], F.offsetHeight - q[3]] }, troca: () => { p = n; pinta(dedo) }, desfaz: () => { p = de; pinta(true) }, fim: ok => { if (ok && dedo) pinta() } } };
    const vai = d => { VIRA.acaba(); const c = cena(d); if (!c) return; VIRA.vira(c); if (document.activeElement && document.activeElement.disabled) (d > 0 ? ant : prox).focus({ preventScroll: true }) };
    const fecha = () => { if (fechou) return; fechou = true; VIRA.acaba(); solta(); document.removeEventListener('keydown', tecla); v.classList.remove('on'); som.folha(); setTimeout(() => { v.remove(); document.body.classList.remove('janela'); for (const s of ['.barra-q', '#ctl', '#atalhos', '#marcas', '#cena']) { const e = $(s); if (e) e.inert = false } QUARTO.trava(false) }, calmo.matches ? 0 : 220) }, solta = SIS.camada(fecha);
    const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); fecha() } else if (e.key === 'ArrowRight') vai(1); else if (e.key === 'ArrowLeft') vai(-1); else if (e.key === 'Tab') { const b = [...J.querySelectorAll('button:not(:disabled)')], k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus() } };
    document.addEventListener('keydown', tecla); ant.onclick = () => vai(-1); prox.onclick = () => vai(1); $('.x', J).onclick = fecha; v.onclick = e => { if (e.target === v) fecha() };
    VIRA.arrasta(F, d => cena(d, true)); F.onclick = () => { if (!p) vai(1) };
    pinta(); som.folha(); void v.offsetWidth; v.classList.add('on'); prox.focus({ preventScroll: true });
  }

  /* ---------- de volta à cama ---------- */
  let naCama = null;   // null, 'dorme' ou 'olha': só a cabeça para fora da coberta
  function cama(g) {
    if (!naCama || !QUARTO.FOLHA) return; const F = QUARTO.FOLHA, X = 96, Y = 113 - (F._topo ??= topo(F)), col = naCama === 'olha' ? 4 : 6;
    g.drawImage(F, col * 80, 0, 80, 46, X - 40, Y, 80, 46); g.drawImage(COMODOS.quarto._f, 66, 146, 92, 14, 66, 146, 92, 14); if (sujo('quarto')) { g.globalCompositeOperation = 'multiply'; g.drawImage(mancha(), 0, 20, 92, 14, 66, 146, 92, 14); g.globalCompositeOperation = 'source-over' }   // a coberta por cima do queixo
g.fillStyle = 'rgba(20,2,6,.34)'; for (let y = 148; y < 192; y++) { const m = Math.round(15 + Math.sin((y - 148) / 44 * Math.PI) * 3); for (const l of [-1, 1]) for (let k = 0; k < 4; k++) if (k < 2 || (y + k) % 2) g.fillRect(X + l * (m + k), y, 1, 1) }   // o volume do corpo, pontilhado como a coberta
  }
  const topo = F => { const d = F.getContext('2d').getImageData(6 * 80, 0, 80, 60).data; for (let y = 0; y < 60; y++) for (let x = 0; x < 80; x++) if (d[(y * 80 + x) * 4 + 3] > 60) return y; return 0 };
  async function despertou() {
    const d = acorda, { P, J } = QUARTO; if (!d) return; acorda = null; QUARTO.trava(true); QUARTO.guia(true); cena(true); const c = document.createElement('canvas'); c.width = 512; c.height = 341; try { c.getContext('2d').drawImage(await QUARTO.arte('quarto'), 0, 0) } catch {} COMODOS.quarto._f = c;
    if (d.chave) { const r = await prazo(fim(d.chave, 'morte', 2), 6000); if (r && r.ok) d.perdeu = r.perdeu }
    const el = $('#tempoTxt'), conta = d.como === 'morte' && d.perdeu > 0; if (conta) { QUARTO.segura(true); el.textContent = fmtTempo(Math.max(d.antes, EST.tempoMin)) }
    naCama = 'dorme'; J.pose = () => {}; J.semSombra = true; [P.x, P.y] = [182, 190]; P.rota = null; P.auto = false; P.r = 0; QUARTO.cola(); QUARTO.corta(); await espera(500); await breu(0, 1800); await espera(700);
    naCama = 'olha'; QUARTO.acorda(); await espera(300); naCama = 'dorme'; QUARTO.acorda(); await espera(240); naCama = 'olha'; if (d.como === 'morte') som.coracao(); await espera(1100);
    som.arrasta(); naCama = null; J.pose = null; J.semSombra = false; QUARTO.cola(); await QUARTO.jogadorVai([[190, 214]], 0);
    if (conta) {   // o contador revela o que se perdeu
      const q = $('#tempoQ'), t0 = agora(), de = Math.max(d.antes, EST.tempoMin), ate = EST.tempoMin; q.classList.remove('cai'); void q.offsetWidth; q.classList.add('cai'); som.osso(0, .1);
      if (!calmo.matches) await new Promise(ok => { const f = () => { const k = lim((agora() - t0) / 1500); el.textContent = fmtTempo(Math.round(de + (ate - de) * suave(k))); k < 1 ? requestAnimationFrame(f) : ok() }; f() });
      QUARTO.segura(false); QUARTO.anuncia(`Você acorda na sua cama. Perdeu ${fmtTempo(d.perdeu)} do seu Tempo.`);
    } else QUARTO.anuncia('Você acorda na sua cama.');
    cena(false); QUARTO.guia(false); QUARTO.trava(false); repara('quarto');
  }
  /* o sangue: a mancha na cama e as pegadas da cama até a porta da rua (três dias), e a palma no espelho (fica) */
  const PE = ['.bbbb.', 'bbbbbb', 'bbbbbb', 'bbbbbb', 'bbbbbb', '.bbbbb', '.bbbb.', '..bbb.', '......', '......', '.bbbb.', '.bbbb.', '.bbbb.', '..bb..'];   // sola e salto, ponta para cima, pé direito
  function rastro(pts) {   // um pé de cada vez, ao longo do caminho
    const l = []; let d = 4, k = 0; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], c = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / c, uy = (y1 - y0) / c; for (; d < c; d += 21) { const s = k++ % 2 ? 1 : -1, h = Math.abs(ux) > Math.abs(uy); l.push([x0 + ux * d + (h ? 0 : s * 5), y0 + uy * d + (h ? s * 5 : 0), h ? (ux > 0 ? 2 : 1) : uy > 0 ? 0 : 3, s]) } d -= c } return l;
  }
  const PEGADAS = { quarto: rastro([[180, 206], [212, 236], [340, 236], [400, 200], [448, 200], [448, 214]]), sala: rastro([[446, 196], [430, 212], [300, 216], [180, 226], [96, 216], [56, 184]]) };
  // a mancha: uma só, encharcada, do travesseiro à coberta; multiplicada sobre o pano, as dobras e o xadrez continuam aparecendo
  let MANCHA = null;
  function mancha() {
    if (MANCHA) return MANCHA; const c = MANCHA = document.createElement('canvas'); c.width = 92; c.height = 74; const x = c.getContext('2d'), G = [[40, 17, 8], [50, 22, 9], [58, 32, 11], [54, 42, 11], [66, 48, 8], [46, 52, 7], [34, 28, 6], [76, 38, 3.4], [30, 50, 2.6], [72, 62, 2.4], [26, 19, 2.2], [80, 50, 1.8]], campo = (i, j) => { let v = 0; for (const [a, b, r] of G) v += r * r / ((i - a) ** 2 + ((j - b) * 1.15) ** 2 + 1); return v + (ruidoV(i / 3.1 + 7, j / 2.6) - .5) * .5 };
    for (let j = 0; j < 74; j++) for (let i = 0; i < 92; i++) { const v = campo(i, j); if (v < 1) continue; const Y = j + 126, pano = Y < 150, orla = Math.min(campo(i - 1, j), campo(i + 1, j), campo(i, j - 1), campo(i, j + 1)) < 1; x.fillStyle = pano ? orla ? 'rgb(104,16,20)' : v > 2.3 ? 'rgb(120,14,20)' : 'rgb(168,28,30)' : orla ? 'rgb(176,104,104)' : v > 2.6 ? 'rgb(112,58,66)' : 'rgb(140,74,80)'; x.fillRect(i, j, 1, 1) } return c;
  }
  function sangue(g, onde) {
    const s = window.QUARTO && QUARTO.EU.sangue, cama_ = onde === 'quarto';
    const suja = sujo(onde);
    if (suja && cama_ && lava.cama > 0) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = lava.cama; const m = mancha(); g.drawImage(m, 0, 2, 92, 72, 66, 128, 92, 72); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
    if (cama_) cama(g); if (!s) return; if (cama_ && s.mao) mao(g, 341, 91); if (!suja) return;
    PEGADAS[onde].forEach(([x, y, d, lado], n) => { if (n < lava.ate) return; const f = (.96 - Math.min(.3, (onde === 'sala' ? 12 + n : n) * .012)).toFixed(2);
      PE.forEach((l, j) => { for (let i = 0; i < 6; i++) { if (l[lado > 0 ? i : 5 - i] === '.' || (n > 4 && !((i * 7 + j * 5 + n) % 13))) continue; const [X, Y] = d === 3 ? [i - 3, j - 7] : d === 0 ? [i - 3, 6 - j] : d === 2 ? [6 - j, i - 3] : [j - 7, i - 3]; g.fillStyle = `rgba(${j && PE[j - 1][lado > 0 ? i : 5 - i] !== '.' ? '46,2,7' : '92,10,14'},${f})`; g.fillRect(Math.round(x) + X, Math.round(y) + Y, 1, 1) } }) });
  }
  /* limpar (dono, 02/01/2027): um pensamento avisa, e a pessoa esfrega a cama e as pegadas, uma a uma. A palma no espelho não sai (Rup) */
  const lava = { cama: 1, ate: 0, on: false }, sujo = onde => { const s = window.QUARTO && QUARTO.EU.sangue; return !!(s && s.fresco && !(s.limpo || []).includes(onde)) };
  const PENSA = { quarto: '“Quanto sangue… É melhor limpar isso.”', sala: '“As pegadas vão até a porta. É melhor limpar isso também.”' }, pensou = {};
  function repara(onde, k = 0) { if (k > 40 || pensou[onde] || acorda || !sujo(onde)) return; setTimeout(() => { if (pensou[onde] || !sujo(onde) || QUARTO.CID !== onde) return; if (QUARTO.ocupado || QUARTO.P.auto) { repara(onde, k + 1); return } pensou[onde] = true; for (const e of document.querySelectorAll('#toasts > *')) e.remove(); QUARTO.aviso(PENSA[onde]) }, 900) }
  async function esfrega(onde) {
    if (lava.on || !sujo(onde)) return; const { P, J } = QUARTO, pts = PEGADAS[onde], F = QUARTO.ALTA || QUARTO.FOLHA; lava.on = true; lava.cama = 1; lava.ate = 0; QUARTO.trava(true); QUARTO.etiquetas();
    const r = await prazo(manda({ op: 'ocultoLimpa', onde }, 2), 8000);
    if (!r || !r.ok) { lava.on = false; QUARTO.trava(false); QUARTO.etiquetas(); SIS.falha((r && r.erro) || 'Não deu para limpar agora. Confira a conexão.'); return }
    for (const e of document.querySelectorAll('#toasts > *')) e.remove();
    // a limpeza já está guardada: dá para pular a cena a qualquer momento
    let pulou = false; const pula = document.createElement('button'); pula.type = 'button'; pula.className = 'queda-pula'; pula.textContent = 'Pular';
    let fora = false; const adianta = () => { pulou = true }; pula.onclick = adianta; const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); adianta() } else if (e.key === 'Tab') { e.preventDefault(); pula.focus() } }, larga = SIS.camada(adianta);
    try {
    const S = QUEDA.poses(F).esfrega, k0 = QUEDA.porte();
    // o pano vai e volta três vezes; a mancha sai enquanto ele passa
    const esfregada = async (lugar, vezes, cada) => {
      const esq = P.r === 1, L = S[lugar], ms = vezes * 440; let v = -1; J.semSombra = false; const t0 = agora();
      while (!pulou && agora() - t0 < ms) {
        const d = agora() - t0, q = Math.floor(d / 110);
        if (q !== v) { v = q; const n = [0, 1, 2, 1][q % 4], c = L[n], h = Math.round(c.height * k0); if (q % 4 === 1 || q % 4 === 3) som.esfrega(); J.pose = g => { g.save(); if (esq) { g.translate(80, 0); g.scale(-1, 1) } g.drawImage(c, 0, Math.round(94 - 94 * k0), c.width, h); g.restore() }; if (q % 2) espuma(P.x + (esq ? -1 : 1) * (28 + n * 4), P.y - (lugar === 'cama' ? 27 : 3)) }
        cada(d / ms); QUARTO.acorda(); await new Promise(ok => requestAnimationFrame(ok));
      }
      cada(1); J.pose = null; QUARTO.cola();
    };
    cena(true); document.body.classList.add('oc-limpa'); QUARTO.guia(true);
    if (!calmo.matches) { document.addEventListener('keydown', tecla); document.body.append(pula); setTimeout(() => pula.classList.add('on'), 400) }
    if (calmo.matches) { lava.cama = 0; lava.ate = pts.length }
    else {
      if (onde === 'quarto') { P.r = 1; await esfregada('cama', 4, k => { lava.cama = 1 - k }) }
      if (onde === 'sala') { fora = true; await Promise.race([prazo(QUARTO.afasta(true, false, [482, 206]), 2600), new Promise(ok => { const v = setInterval(() => { if (pulou || !lava.on) { clearInterval(v); ok() } }, 60); setTimeout(() => { clearInterval(v); ok() }, 2700) })]) }   // a visita sai da trilha das pegadas e dá licença
      const passo = 4;   // de poucas em poucas pegadas, a pessoa para ao lado, agacha e esfrega
      for (let n = 0; n < pts.length && !pulou; n += passo) {
        const ate = Math.min(pts.length, n + passo), G = pts.slice(n, ate), x = G.reduce((a, q) => a + q[0], 0) / G.length, y = G.reduce((a, q) => a + q[1], 0) / G.length, lado = onde === 'sala' ? 1 : 2;
        const rota = QUARTO.caminho(x + (lado === 1 ? 30 : -30), Math.max(y + 2, 196)) || QUARTO.caminho(x, Math.max(y + 2, 196)) || [];
        if (rota.length) await Promise.race([prazo(QUARTO.jogadorVai(rota, lado), 6000), new Promise(ok => { const v = setInterval(() => { if (pulou || !lava.on) { clearInterval(v); ok() } }, 60) })]); if (pulou) break; P.r = P.x > x ? 1 : 2; await esfregada('chao', 2, k => { lava.ate = n + Math.round((ate - n) * k) }); lava.ate = ate;
      }
    }
    } catch (e) { console.warn('limpeza', e) } finally { J.pose = null; J.semSombra = false; P.rota = null; P.auto = false; QUARTO.cola(); if (fora) QUARTO.afasta(false, pulou); larga(); document.removeEventListener('keydown', tecla); pula.remove(); document.body.classList.remove('oc-limpa') }
    QUARTO.EU.sangue = r.sangue; lava.on = false; lava.cama = 1; lava.ate = 0; bolhas.length = 0; cena(false); QUARTO.guia(false); QUARTO.trava(false); QUARTO.etiquetas(); QUARTO.acorda();
    QUARTO.aviso(onde === 'quarto' && r.sangue.mao ? '“O sangue saiu. A marca no espelho, não.”' : '“Pronto. Não sobrou nada.”');
  }
  const bolhas = [];
  const BOLHA = [['#'], ['##', '##'], ['.##.', '####', '####', '.##.']];
  function espuma(x, y) { for (let i = 0; i < 4; i++) bolhas.push({ x: x + Math.random() * 20 - 10, y: y + Math.random() * 6 - 4, t0: agora() + i * 40, r: i % 3, d: 420 + Math.random() * 320 }) }
  function pintaEspuma(g) { for (let i = bolhas.length; i--;) { const b = bolhas[i], k = (agora() - b.t0) / b.d; if (k > 1) { bolhas.splice(i, 1); continue } if (k < 0) continue; const X = Math.round(b.x), Y = Math.round(b.y - k * 6); g.globalAlpha = .9 * (1 - k * k); g.fillStyle = b.r === 1 ? '#d9a79b' : '#e6d3bf'; BOLHA[b.r].forEach((l, j) => { for (let a = 0; a < l.length; a++) if (l[a] === '#') g.fillRect(X + a, Y + j, 1, 1) }); if (b.r) { g.fillStyle = '#f7ecdc'; g.fillRect(X + (b.r > 1 ? 1 : 0), Y + (b.r > 1 ? 1 : 0), 1, 1) } } g.globalAlpha = 1 }
  const PALMA = ['......bb.......', '...b..bb..b....', '...bb.bb..bb...', '...bb.bbb.bb...', '....bb.bb.bb.b.', 'b...bb.bb.bb.bb', 'bb..bbabbabb.bb', '.bb..bbbbbbbabb', '.abb.bbbbbbbbb.', '..bbbbbbbbbbbb.', '...bbbbabbbbb..', '....bbbbbabbb..', '.....bbbbbbba..', '.....abbbbba...', '......abbba....', '......a.b.a....', '......a...a....', '......a........'];
  const mao = (g, x, y) => PALMA.forEach((l, j) => [...l].forEach((q, i) => { if (q !== '.') { g.fillStyle = q === 'b' ? 'rgba(126,14,18,.88)' : 'rgba(84,10,16,.7)'; g.fillRect(x + i, y + j, 1, 1) } }));
  // de perto, no vidro do espelho
  function noVidro(oval) { if (!(QUARTO.EU.sangue && QUARTO.EU.sangue.mao) || !oval) return; const c = document.createElement('canvas'); c.width = 15; c.height = 18; c.className = 'oc-palma'; mao(c.getContext('2d'), 0, 0); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Uma marca de palma humana no vidro'); oval.append(c) }
  if (acorda) breu(1, 0);
  return { atravessa, sangue, sujo: onde => !lava.on && sujo(onde), esfrega, get limpando() { return lava.on }, repara, espuma: pintaEspuma, focoCama: VW => naCama ? { x: 104 - VW / 2 } : null, noVidro, despertou, som, retoma, larga() { volta_ = curso = null }, get acorda() { return acorda }, get modo() { return modo }, get fera() { return fera } };
})();
