/* Living Chess em desenho de tinta (2.5D): peças desenhadas de pé num tabuleiro em perspectiva, tudo em dois canvas.
   As regras são do chess.js (o mesmo do jogo). Aqui o oponente é um sorteio simples; no jogo é a sala do servidor.
   Prova: ?fen=<posição> · ?semcpu · ?xz=promo|mate|chat|lances|ajustes|desiste|fim · ?ver=queda */
(function () {
  const { SOM, calmo } = SIS, q = new URLSearchParams(location.search), IMG = n => `img-jogos/${n}.webp`, FOTO = () => document.documentElement.classList.contains('foto');
  const NOME = { p: 'Peão', n: 'Cavalo', b: 'Bispo', r: 'Torre', q: 'Dama', k: 'Rei' }, VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, LADO = { w: 'Papel', b: 'Tinta' }, RELOGIO = 600000;
  /* altura de cada personagem, em casas; ordem das linhas na folha das peças */
  const ALT = { k: 1.84, q: 1.76, b: 1.7, n: 1.66, r: 1.42, p: 1.26 }, LIN = { k: 0, q: 1, b: 2, n: 3, r: 4, p: 5 }, CW = 480, CH = 320, PE = 308, IDLE = 250, POSE = { fica: 0, salta: 1, bate: 2, apanha: 3 };
  const TABS = [['devo', 'Madeira'], ['classic', 'Cinema mudo'], ['void', 'Meia-noite']], EXS = [['marble', 'Papel e Tinta'], ['glass', 'Sépia'], ['matte', 'Carmim']], GRAF = [['auto', 'Auto'], ['low', 'Baixo'], ['medium', 'Médio'], ['high', 'Alto']];
  const REAC = [['fogo', 'Fogo'], ['choque', 'Choque'], ['caveira', 'Caveira'], ['palmas', 'Palmas'], ['olhos', 'De olho'], ['coracao', 'Coração'], ['choro', 'Choro'], ['coroa', 'Coroa']];
  /* a demonstração do Javali: as falas do jogo, palavra por palavra */
  const DEMO = [
    ['e2e4', 'Peão do rei, duas casas. Nas suas partidas, toque numa peça e as casas possíveis acendem no mármore.', 1],
    ['e7e5', 'O preto responde no espelho. Cada um tem dez minutos no relógio, e ele só corre na sua vez.', 0],
    ['f1c4', 'O bispo corre na diagonal e mira f7, a casa mais frágil do tabuleiro.', 3],
    ['b8c6', 'O cavalo é o único que salta por cima das outras peças.', 1],
    ['d1h5', 'A dama entra cedo. Repare em quem ela ameaça.', 0],
    ['g8f6', 'O preto ataca a dama… e esquece o próprio rei.', 3],
    ['h5f7', 'Captura com xeque-mate. Na mesa de verdade, quem cai assim perde Tempo.', 2]];
  const DEMO_ABRE = 'Hoje eu jogo pelos dois lados e você só observa, querido. Na mesa valendo Tempo, o adversário é gente.';
  const pt = s => s.replace(/[KQRBN]/g, c => ({ K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' })[c]), D2 = n => String(n).padStart(2, '0'), rel = ms => { const s = Math.ceil(ms / 1000); return D2(Math.floor(s / 60)) + ':' + D2(s % 60) };
  const guarda = v => { try { localStorage.setItem('devo-xadrez', JSON.stringify(v)) } catch { } }, le = () => { try { return JSON.parse(localStorage.getItem('devo-xadrez')) || {} } catch { return {} } };
  const { esc } = CD, ic = n => `<img src="${IMG('xi-' + n)}" alt="" draggable="false">`, bi = (n, id, rot, cls = '') => `<button type="button" class="xz-ic ${cls}" id="${id}" aria-label="${rot}">${ic(n)}</button>`;
  const LENTO = +q.get('lento') || 1, agora = () => performance.now() / LENTO;
  const sobe = k => 1 - (1 - k) ** 3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mist = (a, b, k) => a + (b - a) * k, passo = t => Math.floor(t * 12) / 12;

  /* ---------- as folhas de desenho, carregadas uma vez ---------- */
  /* o "Auto" lembra por uma semana o que este aparelho aguenta, se for lento em duas partidas */
  const aparelho = () => { try { const a = JSON.parse(localStorage.getItem('xz-aparelho')); if (a && a.ate > Date.now() && a.n > 1) return a.teto } catch { } return navigator.deviceMemory <= 3 ? 1.5 : 0 }, esquece = () => { try { localStorage.removeItem('xz-aparelho') } catch { } }, lembra = (teto, novo) => { try { const a = JSON.parse(localStorage.getItem('xz-aparelho') || 'null'); localStorage.setItem('xz-aparelho', JSON.stringify({ teto, n: (a ? a.n : 0) + (novo ? 1 : 0) || 1, ate: Date.now() + 6048e5 })) } catch { } };
  const cache = {}, falta = new Set(), leve = matchMedia('(max-width:760px),(max-height:500px)'), puxa = (src, k) => new Promise(ok => { let n = 0; const vai = () => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => ok(i)); i.onerror = () => { if (++n < 3) setTimeout(vai, 700 * n); else ok(null) }; i.src = src + (n || k ? `?t=${k}${n}` : '') }; vai() });
  const guardaImg = (src, L) => { falta.add(src); const P = cache[src] = new Promise(ok => { let c = L.length; L.forEach(p => p.then(i => i ? ok(i) : --c || ok(null))) }); P.then(i => { if (cache[src] !== P) return; falta.delete(src); if (!i) delete cache[src] }); return P }, img = src => cache[src] || guardaImg(src, [puxa(src, '')]);
  let vezes = 0; const insiste = () => { const k = ++vezes; for (const src of [...falta]) if (cache[src]) guardaImg(src, [cache[src], puxa(src, k + '-')]) };
  const larga = usa => { for (const k in cache) if (/xz-(w|b|tab)[-.]/.test(k) && !usa.includes(k)) delete cache[k] };
  const EX = (c, ex) => `xz-${c}${ex === 'marble' ? '' : '-' + ex}${leve.matches ? '-m' : ''}`, nomes = a => [EX('w', a.ex), EX('b', a.ex), 'xz-tab-' + a.tab, 'xz-fx', 'xz-testa-' + a.tab].map(n => IMG(n)), folhas = a => Promise.all(nomes(a).map(img)), cenario = () => ['xz-escorre', 'xz-cartela', matchMedia('(max-height:500px)').matches ? 'xz-sala-d' : leve.matches ? 'xz-sala-m' : 'xz-sala', 'xz-papel', 'xz-kraft', 'xz-tinta', 'xz-t-papel', 'xz-t-tinta', 'xi-ampulheta'].forEach(n => { new Image().src = IMG(n) });

  /* a tinta escorre por cima da Sala e se recolhe já dentro do desenho */
  function cortina(titulo, sub, dura) {
    const f = document.createElement('div'); f.className = 'xz-cort'; f.setAttribute('role', 'status'); f.innerHTML = `<div class="xz-cx"><i></i></div><p class="xz-cart"><small>${sub}</small><b>${titulo}</b></p>`; document.body.append(f);
    const t = setTimeout(() => { f.classList.add('sai'); setTimeout(() => f.remove(), calmo.matches ? 160 : 620) }, dura); return () => { clearTimeout(t); f.remove() };
  }

  const placa = (c, eu, nome, demo) => `<div class="xz-pl ${eu ? 'eu' : 'op'}" data-c="${c}"><i class="${c}" aria-hidden="true">${esc([...nome][0].toUpperCase())}</i><${eu || demo ? 'b' : 'button type="button" class="xz-nm" data-pf aria-label="' + esc(nome) + ', ver perfil"'}>${esc(nome)}</${eu || demo ? 'b' : 'button'}><strong role="timer" aria-label="Relógio de ${esc(nome)}">10:00</strong><small>Exército de ${LADO[c]}<em></em></small></div>`;
  function html({ demo, op, lado = 'w' }) {
    return `<div class="xz ${demo ? 'demo' : ''}"><picture> <source media="(max-height:500px) and (min-width:560px)" srcset="${IMG('xz-sala-d')}"><source media="(max-width:760px)" srcset="${IMG('xz-sala-m')}"><img class="xz-sala" src="${IMG('xz-sala')}" alt=""></picture><i class="xz-vinh" aria-hidden="true"></i>
<header class="xz-topo">${bi('x', 'xzX', demo ? 'Sair da demonstração' : 'Desistir da partida')}<h2>Living Chess</h2>${demo ? '<span class="xz-tag">Demonstração</span>' : bi('olho', 'xzE', 'Modo espectador').replace('aria-label', 'aria-pressed="false" aria-label')}${bi('cima', 'xzV', 'Ver o tabuleiro de cima')}${demo ? '' : bi('lances', 'xzL', 'Lances', 'so-cel') + `<span class="xz-ch so-cel">${bi('chat', 'xzC', 'Chat da mesa')}<b id="xzN" hidden></b></span>`}${bi('ajustes', 'xzA', 'Ajustes')}</header>
<div class="xz-palco" id="xzP"><canvas id="xzB" aria-hidden="true"></canvas><canvas id="xzT" aria-hidden="true"></canvas><div class="xz-casas" role="grid" aria-label="Tabuleiro"></div></div>
${placa(lado === 'w' ? 'b' : 'w', false, demo ? 'Javali' : op, demo)}${placa(lado, true, demo ? 'Javali' : 'Você', demo)}<div class="xz-pr op" aria-hidden="true"></div><div class="xz-pr eu" aria-hidden="true"></div>
<p class="xz-est" id="xzS"></p><p class="xz-ouve" id="xzR" role="status"></p><div class="xz-pops" id="xzO" aria-hidden="true"></div><p class="xz-cai" id="xzQ"></p>
${demo ? `<section class="xz-jav" aria-live="polite"><i id="xzJ" aria-hidden="true"></i><div><small id="xzK"></small><p id="xzF"></p><button type="button" class="xz-bt forte" id="xzM">Próximo lance</button></div></section>` : `<footer class="xz-pe"><div class="xz-re" role="group" aria-label="Reações">${REAC.map((r, i) => `<button type="button" class="xz-ic${i > 3 ? ' so-pc' : ''}" data-r="${r[0]}" aria-label="${r[1]}"><img src="${IMG('xr-' + r[0])}" alt=""></button>`).join('')}</div><button type="button" class="xz-bt kraft" id="xzD">Desistir</button></footer>
<aside class="xz-lado" aria-label="Lances e chat"><h3>Lances</h3><ol class="xz-lc"></ol><h3>Chat</h3><ol class="xz-cv" role="log" tabindex="0" aria-label="Mensagens"></ol><form class="xz-fo"><input maxlength="200" autocomplete="off" aria-label="Mensagem" placeholder="Diga algo à mesa…"><button type="submit" class="xz-ic" aria-label="Enviar"><img src="${IMG('xi-seta')}" alt=""></button></form></aside>`}
<div class="xz-iris" id="xzI" aria-hidden="true" hidden></div><div class="xz-veu" id="xzW" hidden></div></div>`;
  }

  /* ---------- a partida ---------- */
  function monta(S, { demo, op, lado = 'w', espera = 0, aoFim, aoDesistir, aoSair, perfil, treinoFim }) {
    const R = S.J.querySelector('.xz'), $ = s => R.querySelector(s), palco = $('#xzP'), cb = $('#xzB'), ct = $('#xzT'), gb = cb.getContext('2d'), gt = ct.getContext('2d'), casas = $('.xz-casas'), cel = matchMedia('(max-width:760px)');
    const j = new Chess(q.get('fen') || undefined), aj = Object.assign({ tab: 'devo', ex: 'marble', som: true, graf: 'auto', cima: false }, le());
    const som = (n, v = .6, t = 1) => { if (aj.som) SOM.tocar(n, v, t) }, ts = new Set(), depois = (f, ms) => { const t = setTimeout(() => { ts.delete(t); S.viva() && f() }, ms * LENTO); ts.add(t); return t }, vibra = p => { try { aj.som && navigator.vibrate && navigator.vibrate(p) } catch { } };
    let F = [], un = [], uid = 0, sel = null, alvos = [], ult = null, an = null, fx = [], mate = null, cheia = true, zona = null, base = lado, esp = false, corre = false, acabou = false, cima = aj.cima ? 1 : 0, trans = null, raf = 0, tick = 0, G = null, foco = null, pule = null, visto = 0, painel = null, naoLidas = 0, inicio = 0;
    const rl = { w: RELOGIO, b: RELOGIO }, cap = { w: 0, b: 0 }, presas = { w: [], b: [] }, msgs = []; let vez0 = 0, melhor = 0, passoDemo = -1;
    const sq = s => ({ c: s.charCodeAt(0) - 97, r: 8 - +s[1] }), nomeSq = (c, r) => String.fromCharCode(97 + c) + (8 - r), uv = s => { const { c, r } = typeof s === 'string' ? sq(s) : s; return base === 'w' ? { u: c, v: r } : { u: 7 - c, v: 7 - r } };
    const monteUn = () => { un = []; j.board().forEach(l => l.forEach(p => p && un.push({ id: ++uid, t: p.type, c: p.color, s: p.square }))) };
    const calma = () => calmo.matches || FOTO();

    /* ---- geometria: um plano em perspectiva, sem rotação; por isso cada linha do tabuleiro é uma faixa reta ---- */
    function mede() {
      const W = palco.clientWidth, H = palco.clientHeight; if (!W || !H) return; const dpr = Math.min(devicePixelRatio || 1, { low: 1, medium: 1.5, high: 2, auto: teto || (leve.matches ? 2 : 1.6) }[aj.graf]) * lupa; zona = null; cheia = true;
      for (const c of [cb, ct]) { const w = Math.round(W * dpr), h = Math.round(H * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h } }
      const k = sobe(cima), r = mist(.8, .9999, k), m = 48 / 140, cab = mist(1.2, .3, k), testa = mist(.3, .17, k); /* cab: a cabeça da última fila passa do tabuleiro */
      /* celular comprido: o tabuleiro se inclina menos e as casas ficam mais altas para o dedo */
      const larg = (W - 6) / (8 + 2 * m), asp = mist(Math.min(1.1, Math.max(.93, ((H - 8) / larg - m * 1.6 - cab - testa) / 8)), 1, k), c = Math.min(larg, (H - 8) / (8 * asp + m * 1.6 + cab + testa)), Hb = 8 * asp * c, sobra = H - 8 - Hb - (m * 1.6 + cab + testa) * c;
      G = { W, H, dpr, c, r, k: 1 / r - 1, Hb, cx: W / 2, yb: Math.round(cab * c + m * .6 * c + Hb + 4 + sobra * .5), m };
    }
    /* de cima as peças ficam do tamanho da casa, com o pé na borda dela */
    const ALT2 = { k: 1.08, q: 1.06, b: 1.04, n: 1.02, r: .96, p: .86 }, alt = p => mist(ALT[p], ALT2[p], cima), pe = () => mist(.74, .93, cima);
    const w = v => 1 / (1 + G.k * (8 - v) / 8), px = (u, v) => G.cx + (u - 4) * G.c * w(v), py = v => G.yb - G.Hb * (1 - w(v)) / (1 - G.r), deY = y => { const W = 1 - (G.yb - y) * (1 - G.r) / G.Hb; return 8 - 8 * (1 / W - 1) / G.k };
    const quad = (g, u, v, d = 0) => { g.beginPath(); g.moveTo(px(u + d, v + d), py(v + d)); g.lineTo(px(u + 1 - d, v + d), py(v + d)); g.lineTo(px(u + 1 - d, v + 1 - d), py(v + 1 - d)); g.lineTo(px(u + d, v + 1 - d), py(v + 1 - d)); g.closePath() };

    /* o tabuleiro parado: só é refeito quando muda de tamanho, de vista ou de tema */
    function pintaBase(rapido) {
      if (!G) return; const g = gb, T = F[2]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cb.width, cb.height); if (!T) return; const d = G.dpr, m = G.m, y0 = py(-m), y1 = py(8 + m), n = T.width, pas = rapido ? 3 : 1, esp = Math.max(11, G.c * .27) * (1 - cima * .45);
      g.save(); g.scale(d, d); g.fillStyle = 'rgba(20,12,4,.45)'; g.beginPath(); g.moveTo(px(-m, -m) + 4, y0 + 8); g.lineTo(px(8 + m, -m) + 4, y0 + 8); g.lineTo(px(8 + m, 8 + m) + 10, y1 + esp + 9); g.lineTo(px(-m, 8 + m) + 7, y1 + esp + 9); g.fill(); g.restore();
      const a = Math.floor(y0 * d), b = Math.ceil(y1 * d);
      for (let y = a; y < b; y += pas) { const v = cl(deY((y + .5) / d), -m, 8 + m), ww = w(v), L = (8 + 2 * m) * G.c * ww * d, ty = cl((v + m) / (8 + 2 * m) * n, 0, n - 1.01), hh = Math.max(1, Math.min(n - ty, (deY((y + pas + .5) / d) - v) / (8 + 2 * m) * n)); g.drawImage(T, 0, ty, n, hh, G.cx * d - L / 2, y, L, pas) }
      /* a testa do tabuleiro */
      const L = (8 + 2 * m) * G.c * w(8 + m) * d; const Te = F[4]; if (Te) g.drawImage(Te, G.cx * d - L / 2, b - 3 * d, L, (esp + 3) * d);
      if (!rapido) { g.save(); g.scale(d, d); g.font = `400 ${Math.max(12, G.c * .215)}px Ribeye,serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineWidth = 3.4; g.lineJoin = 'round'; g.strokeStyle = '#14100c'; g.fillStyle = '#f6e9c8'; const poe = (s, x, y) => { g.strokeText(s, x, y); g.fillText(s, x, y) }; for (let i = 0; i < 8; i++) { poe(String.fromCharCode(97 + (base === 'w' ? i : 7 - i)), px(i + .5, 8 + m * .5), py(8 + m * .52)); poe(base === 'w' ? 8 - i : i + 1, px(-m * .5, i + .5), py(i + .5)) } g.restore() }
    }

    function peca(g, t, c, pose, x, y, h, { f = 1, sx = 1, sy = 1, a = 1, gira = 0 } = {}) {
      const I = F[c === 'w' ? 0 : 1]; if (!I) return; const e = I.width / 4 / CW, k = h / IDLE; g.save(); g.globalAlpha = a; g.translate(x, y); if (gira) g.rotate(gira); g.scale(f * k * sx, k * sy); g.drawImage(I, POSE[pose] * CW * e, LIN[t] * CH * e, CW * e, CH * e, -CW / 2, -PE, CW, CH); g.restore();
    }
    function efeito(g, n, x, y, l, a = 1, gira = 0, f = 1) { const I = F[3]; if (!I) return; const e = I.width / 4; g.save(); g.globalAlpha = a; g.translate(x, y); if (gira) g.rotate(gira); g.scale(f, 1); g.drawImage(I, n % 4 * e, (n >> 2) * e, e, e, -l / 2, -l / 2, l, l); g.restore() }
    const sombra = (g, x, y, l, a = .5) => { g.fillStyle = `rgba(20,12,4,${a})`; g.beginPath(); g.ellipse(x, y, l * .36, l * .12, 0, 0, 7); g.fill() };

    /* onde cada peça está no instante t (em casas: u, v; altura z), com pose e amassado em 12 quadros por segundo */
    /* ninguém em fila de soldadinho: metade olha para dentro, os peões variam, e quem anda fica virado para onde foi */
    const PEOES = { w: [1, -1, 1, 1, -1, 1, -1, -1], b: [-1, 1, 1, -1, 1, -1, -1, 1] }, olha = u => (u.f ||= (c => u.t === 'p' ? PEOES[u.c][c] : { a: 1, b: 1, c: 1, d: 1, e: -1, f: -1, g: -1, h: -1 }['abcdefgh'[c]])(sq(u.s).c)) * (base === 'w' ? 1 : -1);
    function estado(u, t) {
      const p = uv(u.s), o = { u: p.u + .5, v: p.v + pe(), z: 0, pose: 'fica', sx: 1, sy: 1, f: olha(u), a: 1, x: 0 };
      if (mate && mate.rei === u.id && calma()) { o.pose = 'apanha'; return o }
      if (mate && mate.rei === u.id) { const k = cl((t - mate.t0) / 1.1), q = passo(k * 1.1) / 1.1; o.pose = 'apanha'; o.sy = 1 - .86 * q ** 2; o.sx = 1 + .55 * q ** 2; o.x = k < .5 ? Math.sin(t * 40) * .03 : 0; if (k > .92) o.a = 0; o.poca = k; return o }
      if (mate && mate.vence === u.c && !calma()) { const k = passo(t - mate.t0 + u.id * .13) % .6 / .6; o.z = Math.abs(Math.sin(k * Math.PI)) * .16; return o }
      if (!an) { if (xeque && u.t === 'k' && u.c === j.turn()) { o.pose = 'apanha'; if (!calma() && t < tremeAte) o.x = Math.sin(t * 46) * .035 } if (sel === u.s && !calma()) { const k = passo(t) % .5 / .5; o.sy = 1 + Math.sin(k * 6.28) * .05; o.sx = 2 - o.sy; o.z = .1 + Math.abs(Math.sin(k * 3.14)) * .12 } if (pule && pule.id === u.id) { const k = cl((t - pule.t0) / .42); o.z = Math.sin(k * Math.PI) * .14; o.sy = k >= 1 ? 1 : k < .15 || k > .88 ? .9 : 1.05; o.sx = 2 - o.sy } return o }
      const T = t - an.t0, A = an;
      if (u.id === A.id) {
        const a = uv(A.de), b = uv(A.pa), du = b.u - a.u, dv = b.v - a.v, L = Math.hypot(du, dv) || 1; o.f = du ? Math.sign(du) : olha(u); o.u = a.u + .5; o.v = a.v + pe(); const cr = .11, qT = passo(T);
        if (T < cr) { o.sy = .8; o.sx = 1.14; return o }
        if (!A.vic) { const k = cl((T - cr) / (A.voo - cr)); if (k < 1) { const e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; o.u += du * e; o.v += dv * e; o.z = Math.sin(k * Math.PI) * A.alto; o.pose = 'salta'; o.sx = 1 + .06 * Math.sin(passo(k) * 6) } else { o.u += du; o.v += dv; const s = cl((T - A.voo) / (A.dur - A.voo)); o.sy = s < .5 ? .82 : 1.04; o.sx = 2 - o.sy } return o }
        /* captura */
        if (A.longe) { if (T < A.vai) { o.pose = 'bate'; o.sx = 1 + .05 * Math.sin(qT * 30); return o } const k = cl((T - A.vai) / (A.chega - A.vai)), e = sobe(k); if (k < 1) { o.u += du * e; o.v += dv * e; o.z = Math.sin(k * Math.PI) * .5; o.pose = 'salta' } else { o.u += du; o.v += dv; o.sy = T - A.chega < .08 ? .82 : 1; o.sx = 2 - o.sy } return o }
        const perto = A.cai ? 0 : Math.min(.62, L * .5), k = cl((T - cr) / (A.bate - cr)), e = 1 - (1 - k) ** 2, au = du - du / L * perto, av = dv - dv / L * perto * .6;
        if (k < 1) { o.u += au * e; o.v += av * e; o.z = A.cai ? Math.sin(Math.min(1, k * .62 + .0) * Math.PI) * 1.5 * (k < .8 ? 1 : (1 - k) * 5) : Math.sin(k * Math.PI) * A.alto; o.pose = A.cai && k > .5 ? 'bate' : 'salta'; return o }
        o.u += au; o.v += av; if (T < A.fica) { o.pose = 'bate'; const s = qT - A.bate; o.sx = s < .09 ? 1.16 : 1; o.sy = s < .09 ? .84 : 1; return o }
        const s = cl((T - A.fica) / (A.chega - A.fica)); o.u += (du - au) * s; o.v += (dv - av) * s; o.pose = s < 1 && !A.cai ? 'salta' : 'fica'; o.z = Math.sin(s * Math.PI) * .22; if (s === 1) { o.sy = T - A.chega < .08 ? .84 : 1; o.sx = 2 - o.sy } return o;
      }
      if (A.vic && u.id === A.vic.id) { const a = uv(A.de), b = uv(A.vic.s); o.f = a.u <= b.u ? -1 : 1; if (T > A.susto) { o.pose = 'apanha'; o.z = T < A.susto + .16 ? .16 : 0; o.x = Math.sin(t * 44) * .03 } if (T >= A.imp) { const k = passo(T - A.imp); o.sy = k < .09 ? .4 : .12; o.sx = 1.5; if (k > .1) o.a = 0 } return o }
      if (A.roq && u.id === A.roq.id) { const a = uv(A.roq.de), b = uv(A.roq.pa), k = cl((T - .16) / (A.dur - .26)); o.u = a.u + .5 + (b.u - a.u) * sobe(k); o.v = a.v + pe(); o.pose = k > 0 && k < 1 ? 'salta' : 'fica'; o.f = b.u < a.u ? -1 : 1; o.z = Math.sin(k * Math.PI) * .25 }
      return o;
    }
    let lupa = 1, enquadra = null, perto = false; const custo = [], passos = []; let ultQ = 0, teto = aparelho(), xeque = j.inCheck(), tremeAte = 0;

    /* só baixa a nitidez se o desenho for mesmo a causa: ritmo firme de 30 por segundo é economia de bateria, e o que não melhora volta atrás */
    let prova1 = null, firme = false, falhas = 0, gravou = false; const diario = [];
    function ajusta(L) {
      if (perto) return;
      diario.push(L.filter(x => x > 25).length + '/' + L.length + '@' + G.dpr); const o = [...L].sort((a, b) => a - b), em = k => o[Math.floor((o.length - 1) * k)], lentos = L.filter(x => x > 25).length / L.length, media = L.reduce((a, b) => a + b, 0) / L.length; if (firme) return;
      if (prova1) { const a = prova1; prova1 = null; if (lentos < a.lentos * .9 || media < a.media * .94) { lembra(teto, !gravou); gravou = true } else { teto = a.teto; firme = ++falhas > 1; mede(); pintaBase(); return } }
      if (lentos <= .25 || em(.5) > 30 && em(.5) < 37 && em(.85) - em(.15) < 6) return; const atual = teto || G.dpr; if (atual <= 1.05) return; prova1 = { lentos, media, teto }; teto = atual > 1.5 ? 1.5 : 1; mede(); pintaBase()
    }
    function pinta() {
      raf = 0; const ms = agora(), c0 = performance.now(); if (!G || !S.viva()) return; if (aj.graf === 'auto' && !document.hidden) { const dq = c0 - ultQ; if (ultQ && dq < 160) passos.push(dq); ultQ = c0; if (passos.length >= 24 && !an && !trans) ajusta(passos.splice(0)); } const t = ms / 1000, g = gt, d = G.dpr;
      if (trans) { const k = cl((ms - trans.t0) / 420); cima = mist(trans.de, trans.pa, k); mede(); pintaBase(k < 1); if (k === 1) { trans = null; poeCasas() } }
      /* só a parte que se mexe é repintada: na jogada, o trecho entre as casas; parada, nada */
      const Z = cheia || trans || mate && !perto || !zona ? null : zona; cheia = false; g.setTransform(d, 0, 0, d, 0, 0); if (Z) { g.save(); g.beginPath(); g.rect(Z.x, Z.y, Z.w, Z.h); g.clip(); g.clearRect(Z.x, Z.y, Z.w, Z.h) } else g.clearRect(0, 0, G.W, G.H);
      const lw = Math.max(2, G.c * .055);
      if (ult) for (const s of [ult.from, ult.to]) { const p = uv(s); g.fillStyle = 'rgba(196,128,44,.5)'; quad(g, p.u, p.v); g.fill(); g.strokeStyle = 'rgba(20,16,12,.7)'; g.lineWidth = lw * .55; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(px(p.u + i * .1, p.v + .05), py(p.v + .05)); g.lineTo(px(p.u + .05, p.v + i * .1), py(p.v + i * .1)); g.stroke() } }
      if (xeque && !an && !mate) { const k = un.find(u => u.t === 'k' && u.c === j.turn()); if (k) { const p = uv(k.s); g.fillStyle = 'rgba(163,39,31,.62)'; quad(g, p.u, p.v); g.fill(); g.strokeStyle = '#a3271f'; g.lineWidth = lw * 1.5; quad(g, p.u, p.v, .05); g.stroke() } }
      if (sel) { const p = uv(sel); g.fillStyle = 'rgba(214,140,40,.6)'; quad(g, p.u, p.v); g.fill(); g.strokeStyle = '#f6e9c8'; g.lineWidth = lw * 2.4; quad(g, p.u, p.v, .05); g.stroke(); g.strokeStyle = '#14100c'; g.lineWidth = lw * 1.1; g.stroke() }
      const pingo = a => { const p = uv(a.s), x = px(p.u + .5, p.v + .5), y = py(p.v + .5), l = G.c * w(p.v + .5); g.fillStyle = '#f6e9c8'; g.beginPath(); g.ellipse(x, y, l * .24, l * .19, 0, 0, 7); g.fill(); g.fillStyle = '#14100c'; g.beginPath(); g.ellipse(x, y, l * .17, l * .13, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + l * .2, y - l * .13, l * .035, 0, 7); g.arc(x - l * .19, y + l * .15, l * .028, 0, 7); g.fill() };
      for (const a of alvos) if (a.cap) { const p = uv(a.s); g.strokeStyle = '#f6e9c8'; g.lineWidth = lw * 2.6; quad(g, p.u, p.v, .06); g.stroke(); g.strokeStyle = '#a3271f'; g.lineWidth = lw * 1.5; g.stroke() }
      if (foco) { const p = uv(foco); g.setLineDash([7, 5]); g.strokeStyle = '#f6e9c8'; g.lineWidth = lw * 2.6; quad(g, p.u, p.v, .1); g.stroke(); g.strokeStyle = '#14100c'; g.lineWidth = lw * 1.2; g.stroke(); g.setLineDash([]) }
      fx = fx.filter(f => t - f.t0 < f.dur); const chao = fx.filter(f => f.chao), ar = fx.filter(f => !f.chao); const L = un.map(u => ({ u, o: estado(u, t) })).sort((a, b) => a.o.v - b.o.v || a.o.z - b.o.z);
      for (const f of chao) pintaFx(g, f, t);
      const vejo = []; if (!an || mate) { const rei = (xeque || mate) && un.find(u => mate ? u.id === mate.rei : u.t === 'k' && u.c === j.turn()); if (rei) vejo.push([rei.s, .62, rei.id]); if (sel) { vejo.push([sel, .5]); for (const a of alvos) vejo.push([a.s, .5]) } }
      const tapa = u => { const p = uv(u.s), s = G.c * w(p.v + pe()), h = alt(u.t) * s, x = px(p.u + .5, p.v + pe()), y = py(p.v + pe()); if (u.s === sel) return false; return vejo.some(([k, z, id]) => { if (k === u.s || id === u.id) return false; const a = uv(k); if (a.v >= p.v) return false; const X = px(a.u + .5, a.v + .5), Y = py(a.v + z + .2); return Math.abs(X - x) < s * .5 && Y > y - h * .97 && Y < y }) };
      for (const { u, o } of L) { const s = G.c * w(o.v), x = px(o.u, o.v) + o.x * s, y = py(o.v); if (o.poca !== undefined && o.poca > .3) efeito(g, o.poca > .97 ? 2 : 2, x, y, s * 2.1 * cl((o.poca - .3) * 1.6), 1); if (o.a <= 0 || Z && (x + s * 1.7 < Z.x || x - s * 1.7 > Z.x + Z.w || y + s * .4 < Z.y || y - s * 3.4 > Z.y + Z.h)) continue; const al = vejo.length && tapa(u) ? o.a * (mate ? 1 - cl((t - mate.t0 - .5) / .4) : .5) : o.a; if (al <= 0) continue; sombra(g, x, y, s * (1 - Math.min(.5, o.z * .3)) * mist(1, .8, cima), .5 * al); peca(g, u.t, u.c, o.pose, x, y - o.z * s, alt(u.t) * s, { f: o.f, sx: o.sx, sy: o.sy, a: al }) }
      for (const a of alvos) if (!a.cap) pingo(a); else { const p = uv(a.s), s = G.c * w(p.v + .8); efeito(g, 5, px(p.u + .86, p.v + .8), py(p.v + .84), s * .52, 1, -.12) }
      for (const f of ar) pintaFx(g, f, t);
      if (Z) g.restore(); custo.push(performance.now() - c0); if (custo.length > 600) custo.shift(); visto++; if (an || fx.length || trans || pule && t - pule.t0 < .45 || mate && t - mate.t0 < 4 || xeque && t < tremeAte) segueQuadro(); else { ultQ = 0; if (pule) { pule = null; pede(); return } zona = null; if (sel && !calma()) { const u = un.find(u => u.s === sel); zona = u && area([sel]); clearTimeout(tick); ultQ = 0; tick = setTimeout(segueQuadro, 84) } }
    }
    function pintaFx(g, f, t) { const k = (t - f.t0) / f.dur; if (k < 0) return; const u = f.u2 === undefined ? f.u : mist(f.u, f.u2, k), v = f.v2 === undefined ? f.v : mist(f.v, f.v2, k), s = G.c * w(v), x = px(u, v), y = py(v) - ((f.z || 0) + (f.arco ? Math.sin(k * Math.PI) * f.arco : 0)) * s; efeito(g, f.n, x, y, s * f.l * (f.cresce ? mist(.6, 1, sobe(cl(k * 2.5))) : 1), f.some ? cl((1 - k) * 2.2) : 1, f.gira ? passo(t) * 9 : 0) }
    const segueQuadro = () => { if (!raf && S.viva()) raf = requestAnimationFrame(pinta) }, pede = () => { cheia = true; segueQuadro() };
    function area(L) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const s of L) { const p = uv(s), c = G.c * w(p.v + .5), x = px(p.u + .5, p.v + .5); x0 = Math.min(x0, x - c * 1.9); x1 = Math.max(x1, x + c * 1.9); y0 = Math.min(y0, py(p.v) - c * 2.6); y1 = Math.max(y1, py(p.v + 1) + c * .9) } const f = v => Math.round(v * G.dpr) / G.dpr; x0 = f(Math.max(0, x0)); y0 = f(Math.max(0, y0)); return { x: x0, y: y0, w: f(Math.min(G.W, x1)) - x0, h: f(Math.min(G.H, y1)) - y0 } }
    const poeFx = (n, u, v, dl, dur, l, ex = {}) => fx.push({ n, u, v, t0: agora() / 1000 + dl, dur, l, ...ex });

    /* ---- casas de verdade por cima, para teclado e leitor de tela ---- */
    function fazCasas() { casas.innerHTML = Array.from({ length: 8 }, (_, r) => `<div role="row">${Array.from({ length: 8 }, (_, c) => `<button type="button" role="gridcell" data-s="${nomeSq(c, r)}" tabindex="-1"></button>`).join('')}</div>`).join(''); poeCasas(); rotula() }
    function poeCasas() { if (G) casas.querySelectorAll('button').forEach(b => { const p = uv(b.dataset.s), y = py(p.v), y2 = py(p.v + 1), x = px(p.u, p.v + .5), x2 = px(p.u + 1, p.v + .5); b.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${(x2 - x).toFixed(1)}px;height:${(y2 - y).toFixed(1)}px` }) }
    let ancora = demo ? null : lado === 'b' ? 'e7' : 'e2';
    function rotula() { casas.querySelectorAll('button').forEach(b => { const s = b.dataset.s, p = j.get(s), a = alvos.find(a => a.s === s); const poe = (k, v) => { if (b.getAttribute(k) !== v) b.setAttribute(k, v) }; poe('aria-label', `${s}, ${p ? `${NOME[p.type]} de ${nomeEx(p.color)}` : 'vazia'}${s === sel ? ', escolhida' : ''}${a ? a.cap ? ', captura possível' : ', casa possível' : ''}`); poe('aria-selected', String(s === sel)); poe('tabindex', s === ancora ? '0' : '-1') }) }

    /* ---- placas, lances, estado ---- */
    let caiu = false; const minhas = lado, outra = lado === 'w' ? 'b' : 'w', vivo = c => { const g = corre && !an && j.turn() === c ? Date.now() - vez0 : 0; return Math.max(0, rl[c] - g) };
    let ultSeg = 0, avisou = 99; const ouve = x => { const e = $('#xzR'); e.textContent = e.textContent === x ? x + ' ' : x };
    function placas() {
      for (const c of ['w', 'b']) { const P = $(`.xz-pl[data-c="${c}"]`), ms = vivo(c), on = (corre || demo && passoDemo >= 0) && !acabou && j.turn() === c; P.classList.toggle('on', on); P.classList.toggle('perigo', on && ms <= 10000 && !demo); const r = P.querySelector('strong'), tx = rel(ms); if (r.textContent !== tx) r.textContent = tx; const e = cap[c] ? ` +${cap[c]}` : ''; if (P.querySelector('em').textContent !== e) P.querySelector('em').textContent = e }
      const s = Math.ceil(vivo(minhas) / 1000); if (corre && j.turn() === minhas && s <= 5 && s !== ultSeg) { ultSeg = s; som('passa', .8); vibra(s <= 3 ? 30 : 15) }
      if (corre && j.turn() === minhas) for (const n of [60, 10]) if (s <= n && s > n - 5 && avisou > n) { avisou = n; ouve(`Restam ${n} segundos no seu relógio`) }
      if (corre && !an) { if (vivo(minhas) <= 0) fim('loss', 'Tempo esgotado'); else if (vivo(outra) <= 0) fim('win', 'Tempo do oponente esgotou') }
    }
    const prende = () => { for (const [cls, c] of [['eu', minhas], ['op', outra]]) { const L = [...presas[c]].sort((a, b) => VALOR[b] - VALOR[a]), k = c === 'w' ? 'b' : 'w'; $(`.xz-pr.${cls}`).innerHTML = L.map(t => `<i class="${k}" style="--l:${LIN[t]}"></i>`).join('') } };
    function diz(t, forte) { const e = $('#xzS'); if (e.textContent === t) return; e.textContent = t; e.classList.toggle('on', !!forte); e.classList.remove('nova', 'nega'); void e.offsetWidth; e.classList.add('nova') }
    function situa() { if (demo) return; diz(caiu || acabou || mate || selado || !corre && !esp ? '' : esp ? j.turn() === minhas && corre ? 'Sua vez: toque no olho' : 'Modo espectador' : an ? 'Combate…' : j.turn() === minhas ? xeque ? 'Xeque! Salve o seu rei' : 'Sua vez' : `Vez de ${op}`, j.turn() === minhas && !an && !esp) }
    const listaLances = () => { const h = j.history(), L = []; for (let i = 0; i < h.length; i += 2) L.push([h[i], h[i + 1]]); return L.length ? L.map(([a, b], i) => `<li class="${i === L.length - 1 ? 'on' : ''}"><i>${i + 1}.</i><span>${pt(a)}</span><span>${b ? pt(b) : ''}</span></li>`).join('') : '<li class="vz">Nenhum lance ainda.</li>' };
    const semLista = matchMedia('(max-width:1180px),(max-height:500px)'), pintaLances = () => semLista.matches || R.querySelectorAll('.xz-lc').forEach(o => { o.innerHTML = listaLances(); o.scrollTop = o.scrollHeight; if (o._pg) o._pg() });
    let selado = false; const nega = () => { const e = $('#xzS'); som('erro', .25); e.classList.remove('nega', 'nova'); void e.offsetWidth; e.classList.add('nega') };
    function solta(t, tom = '') { const p = document.createElement('p'); p.className = tom; p.textContent = t; $('#xzO').replaceChildren(p); depois(() => p.remove(), 1300) }

    /* ---- escolher e jogar ---- */
    function escolhe(s) { sel = s; alvos = s ? j.moves({ square: s, verbose: true }).reduce((L, m) => L.some(a => a.s === m.to) ? L : [...L, { s: m.to, cap: !!m.captured }], []) : []; rotula(); pede() }
    const posso = () => !demo && !caiu && !esp && corre && !an && !acabou && !painel && j.turn() === minhas;
    function naCasa(s) {
      if (!posso()) { if (!demo && corre && !acabou && !painel) nega(); return } ancora = s;
      if (sel && alvos.some(a => a.s === s)) { const ms = j.moves({ square: sel, verbose: true }).filter(m => m.to === s); if (ms.some(m => m.promotion)) { som('toque', .5); return promove(ms) } return joga(ms[0]) }
      const p = j.get(s); if (p && p.color === minhas) { const novo = s === sel ? null : s; som(novo ? 'seleciona' : 'fecha', .45); escolhe(novo); if (novo && !alvos.length) { diz(`${NOME[p.type]} sem casa livre`); ouve(`${NOME[p.type]} sem casa livre`); depois(situa, 1200) } } else { if (sel) som('fecha', .35); escolhe(null) }
    }
    /* o dedo pega a peça pelo corpo, não só pela casa: a cabeça dela passa da casa de trás */
    function toca(x, y) {
      const v = deY(y), u = 4 + (x - G.cx) / (G.c * w(cl(v, 0, 8))), sc = v >= 0 && v < 8 && u >= 0 && u < 8 ? (base === 'w' ? nomeSq(Math.floor(u), Math.floor(v)) : nomeSq(7 - Math.floor(u), 7 - Math.floor(v))) : null;
      /* a cabeça da peça da frente invade a casa de trás: no pé da casa, quem responde é a peça */
      const dono = () => un.filter(n => n.c === minhas).some(n => { const p = uv(n.s), s = G.c * w(p.v + pe()), fy = py(p.v + pe()); return p.v > v && Math.abs(x - px(p.u + .5, p.v + pe())) < s * .3 && y < fy && y > fy - alt(n.t) * s * .97 });
      if (sc && sel && alvos.some(a => a.s === sc) && !(cima < .5 && v - Math.floor(v) > .62 && dono())) return naCasa(sc); const p = sc && j.get(sc); if (p && p.color === minhas) return naCasa(sc);
      const corpo = un.filter(n => n.c === minhas || alvos.some(a => a.s === n.s)).map(n => { const p = uv(n.s), s = G.c * w(p.v + pe()), h = alt(n.t) * s, fx = px(p.u + .5, p.v + pe()), fy = py(p.v + pe()); return { n, v: p.v, ok: Math.abs(x - fx) < s * .34 && y < fy && y > fy - h } }).filter(o => o.ok).sort((a, b) => b.v - a.v)[0];
      if (corpo) return naCasa(corpo.n.s); if (sc) naCasa(sc); else if (sel) escolhe(null);
    }
    let baixo = null; palco.addEventListener('pointerdown', e => { baixo = { x: e.clientX, y: e.clientY, id: e.pointerId } }); palco.addEventListener('pointerup', e => { if (!baixo || baixo.id !== e.pointerId || Math.hypot(e.clientX - baixo.x, e.clientY - baixo.y) > 14) return; const r = palco.getBoundingClientRect(); foco = null; toca(e.clientX - r.left, e.clientY - r.top); baixo = null });
    casas.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) naCasa(b.dataset.s) });
    casas.addEventListener('keydown', e => { const b = e.target.closest('[data-s]'), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!b || !d) return; e.preventDefault(); const p = sq(b.dataset.s), m = base === 'w' ? 1 : -1, s = nomeSq(cl(p.c + d[0] * m, 0, 7), cl(p.r + d[1] * m, 0, 7)); ancora = s; foco = s; rotula(); casas.querySelector(`[data-s="${s}"]`).focus({ preventScroll: true }); pede() });
    casas.addEventListener('focusin', e => { const b = e.target.closest('[data-s]'); if (b && b.matches(':focus-visible')) { foco = ancora = b.dataset.s; pede() } }); casas.addEventListener('focusout', () => { foco = null; pede() });

    function plano(m, u, vic, roq) {
      const a = sq(m.from), b = sq(m.to), L = Math.hypot(a.c - b.c, a.r - b.r), t0 = agora() / 1000, A = { id: u.id, de: m.from, pa: m.to, t0, vic, roq, promo: m.promotion, alto: u.t === 'n' ? 1.15 : .42 };
      if (calma()) return { ...A, vic, dur: .02, voo: .01, imp: .01, susto: 0, bate: .01, fica: .01, chega: .01, vai: .01 };
      if (!vic) { A.voo = .42 + L * .035; A.dur = A.voo + .16; return A }
      if (u.t === 'q' || u.t === 'b' && L > 1.6) { A.longe = true; A.sai = .22; A.imp = .4 + L * .025; A.susto = .16; A.vai = A.imp + .3; A.chega = A.vai + .34; A.dur = A.chega + .12; return A }
      A.cai = u.t === 'r' || u.t === 'k'; A.bate = (A.cai ? .5 : .4) + L * .03; A.susto = A.bate - .24; A.imp = A.bate + .02; A.fica = A.bate + .36; A.chega = A.fica + .2; A.dur = A.chega + .12; return A;
    }
    function joga(m) {
      if (an || acabou) return; const c = j.turn(); rl[c] = Math.max(0, rl[c] - (corre ? Date.now() - vez0 : 0));
      const u = un.find(x => x.s === m.from), vs = m.captured ? m.flags.includes('e') ? m.to[0] + m.from[1] : m.to : null, v = vs && un.find(x => x.s === vs), l = m.from[1], roq = /[kq]/.test(m.flags) ? (k => ({ id: un.find(x => x.s === (k ? 'h' : 'a') + l).id, de: (k ? 'h' : 'a') + l, pa: (k ? 'f' : 'd') + l }))(m.flags.includes('k')) : null;
      j.move({ from: m.from, to: m.to, promotion: m.promotion }); sel = null; alvos = []; xeque = false; ult = m; an = plano(m, u, v ? { id: v.id, s: vs } : null, roq); const A = an, p = uv(m.to), pv = vs && uv(vs), rapido = calma(); pintaLances(); situa();
      som(m.captured ? 'salto' : 'passa', m.captured ? .4 : .5);
      if (!rapido) poeFx(4, uv(m.from).u + .5, uv(m.from).v + .7, .1, .34, .7, { some: 1, cresce: 1, chao: 1 });
      if (v) {
        if (!rapido) { if (A.longe) poeFx(7, uv(m.from).u + .5, uv(m.from).v + .5, A.sai, A.imp - A.sai, .5, { u2: pv.u + .5, v2: pv.v + .6, z: .6, arco: .5, gira: 1 }); poeFx(6, pv.u + .5, pv.v + .6, A.imp - .02, .22, 1.7, { cresce: 1, z: .3 }); poeFx(0, pv.u + .5, pv.v + .6, A.imp, .09, 1.3, { z: .3 }); poeFx(1, pv.u + .5, pv.v + .6, A.imp + .09, .2, 2.1, { z: .35 }); poeFx(2, pv.u + .5, pv.v + .72, A.imp + .2, .62, 1.35, { chao: 1 }); poeFx(3, pv.u + .5, pv.v + .72, A.imp + .82, .8, 1.35, { chao: 1, some: 1 }); poeFx(5, pv.u + .5, pv.v + .4, A.imp + .03, .36, .46, { z: 1.1, arco: .5, gira: 1, some: 1 }) }
        depois(() => { som('desce', .5, 1.35); if (!rapido) { palco.classList.add('treme'); depois(() => palco.classList.remove('treme'), m.captured === 'q' ? 320 : 170) } vibra(m.captured === 'q' ? [40, 30, 60] : 25); presas[c].push(m.captured); cap[c] += VALOR[m.captured]; if (c === minhas) melhor = Math.max(melhor, VALOR[m.captured]); prende(); placas(); if (m.captured === 'q') solta(c === minhas || demo ? 'Dama abatida' : 'Sua dama caiu', c === minhas ? '' : 'rubro'); else if (VALOR[m.captured] >= 3) solta('Captura', c === minhas ? '' : 'rubro'); if (!demo && Math.random() < .6) voa(REAC[Math.floor(Math.random() * 5)][0], true) }, A.imp * 1000);
      }
      if (roq) solta('Roque'); pede(); zona = area([m.from, m.to, ...(vs ? [vs] : []), ...(roq ? [roq.de, roq.pa] : [])]);
      /* o relógio da partida usa setTimeout: com a aba escondida o desenho para, o jogo não */
      depois(() => {
        { const d = m.to.charCodeAt(0) - m.from.charCodeAt(0); if (d) u.f = Math.sign(d); else olha(u) } un = un.filter(x => !v || x.id !== v.id); u.s = m.to; if (m.promotion) { u.t = m.promotion; solta('Promoção', c === minhas ? '' : 'rubro'); som('raro', .5); if (!rapido) { poeFx(4, p.u + .5, p.v + .4, 0, .5, 1.6, { some: 1, cresce: 1, z: .3 }); poeFx(6, p.u + .5, p.v + .4, 0, .3, 2, { cresce: 1, z: .5 }) } } if (roq) un.find(x => x.id === roq.id).s = roq.pa; else if (!v) som('toque', .5, .8);
        an = null; vez0 = Date.now(); xeque = j.inCheck(); tremeAte = agora() / 1000 + .5; rotula(); placas(); pede(); { const rei = xeque && un.find(u => u.t === 'k' && u.c === j.turn()); zona = area([m.from, m.to, ...(vs ? [vs] : []), ...(rei ? [rei.s] : [])]) }
        ouve(`${demo ? nomeEx(c) : c === minhas ? 'Você' : op}: ${roq ? 'roque' : `${NOME[m.piece]}${m.captured ? ` captura ${NOME[m.captured]} em` : ' em'} ${m.to}`}${m.promotion ? `, vira ${NOME[m.promotion]}` : ''}.${j.isCheckmate() ? ' Xeque-mate.' : xeque ? ' Xeque.' : ''}${!demo && !j.isGameOver() && j.turn() === minhas ? ' Sua vez.' : ''}`);
        if (confere()) return; if (xeque) { som('aviso', .7); solta('Xeque', c === minhas || demo ? '' : 'rubro'); if (!demo) voa('choque', true) } situa(); if (demo) { $('#xzM').setAttribute('aria-disabled', passoDemo >= DEMO.length - 1); return } if (esp) segue(); if (j.turn() !== minhas) pensa();
      }, A.dur * 1000 + 20);
    }
    function confere() {
      if (j.isGameOver()) { selado = true; corre = false; if (painel) painel.sai(true) }
      if (j.isCheckmate()) { const c = j.turn(), k = un.find(u => u.t === 'k' && u.c === c); mate = { rei: k.id, vence: c === 'w' ? 'b' : 'w', t0: agora() / 1000 }; xeque = false; situa(); som('desce', .8); solta('Xeque-mate', 'grande' + (c === minhas && !demo ? ' rubro' : '')); vibra([30, 40, 60]); pede(); depois(() => fim(c === minhas ? 'loss' : 'win', 'Xeque-mate', k), calma() ? 500 : 1500); return true }
      if (j.isDraw() || j.isStalemate()) { depois(() => fim('draw', j.isStalemate() ? 'Rei afogado' : 'Empate'), 400); return true } return false;
    }
    /* fins que vêm do outro lado da mesa: 'Oponente desistiu', 'Oponente abandonou', 'Abandono' */
    const encerra = (r, motivo) => { if (an) return depois(() => encerra(r, motivo), 120); if (!acabou && !selado) { selado = true; fim(r, motivo) } };
    /* oponente de prova: prefere capturas que valem a troca */
    function pensa() {
      if (q.has('semcpu')) return; depois(() => { if (caiu || acabou || an || j.turn() === minhas) return; if (cap[minhas] - cap[outra] > 14 && Math.random() < .3) return encerra('win', 'Oponente desistiu'); let m = null, nota = -99; for (const x of j.moves({ verbose: true })) { let n = Math.random() * 1.2 + (x.captured ? VALOR[x.captured] : 0) + (x.promotion === 'q' ? 8 : 0) + (/[de][45]/.test(x.to) ? .4 : 0); j.move(x); if (j.isCheckmate()) n += 99; if (j.moves({ verbose: true }).some(y => y.to === x.to && y.captured)) n -= VALOR[x.piece] * .9; j.undo(); if (n > nota) { nota = n; m = x } } if (m) joga(m) }, q.has('rapido') ? 300 : 1400 + Math.random() * 1600);
    }

    /* ---- folhas de papel: promoção, desistir, lances, chat, ajustes, fim ---- */
    function folha(cls, rot, corpo, { fecha = true, ao } = {}) {
      if (painel) painel.sai(true); const V = $('#xzW'), de = document.activeElement; V.hidden = false; V.className = 'xz-veu ' + cls; V.innerHTML = `<section class="xz-folha" role="dialog" aria-modal="true" aria-label="${rot}" tabindex="-1">${fecha ? `<button type="button" class="xz-ic xz-fe" aria-label="Fechar">${ic('x')}</button>` : ''}${corpo}</section>`;
      const J = V.firstElementChild, ouvinte = $('#xzR'), fora = [...R.children].filter(n => n !== V && n !== ouvinte); J.append(ouvinte); fora.forEach(n => n.inert = true); const P = painel = { J, cls, sai(ja) { if (painel !== P) return; painel = null; R.append(ouvinte); fora.forEach(n => n.inert = false); V.classList.add('vai'); const f = () => { if (!painel) { V.hidden = true; V.innerHTML = '' } }; ja || calmo.matches ? f() : setTimeout(f, 170); ao && ao(); if (de && de.isConnected && !ja) de.focus({ preventScroll: true }) } };
      V.onclick = e => { if (fecha && e.target === V) { som('fecha', .5); P.sai() } }; const x = J.querySelector('.xz-fe'); if (x) x.onclick = () => { som('fecha', .5); P.sai() }; som('abre', .4, 1.2); (J.querySelector('[data-foco]') || J).focus({ preventScroll: true }); return P;
    }
    function promove(ms) { const P = folha('meio', 'Promover o peão', `<h3>Promover o peão a</h3><div class="xz-pm">${['q', 'r', 'b', 'n'].map(t => `<button type="button" data-t="${t}" ${t === 'q' ? 'data-foco' : ''}><i class="${minhas}" style="--l:${LIN[t]}"></i>${NOME[t]}</button>`).join('')}</div><button type="button" class="xz-bt" id="xzCa">Cancelar</button>`, { fecha: false }); P.J.querySelector('#xzCa').onclick = () => { som('fecha', .5); P.sai() }; P.J.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { P.sai(true); if (posso()) joga(ms.find(m => m.promotion === b.dataset.t)); casas.querySelector(`[data-s="${ancora}"]`).focus({ preventScroll: true }) }) }
    function desiste() { if (acabou || selado) return; if (demo || !contou) return aoSair(); const P = folha('meio', 'Desistir da partida', '<h3>Desistir da partida?</h3><p>Conta como derrota.</p><div class="xz-dois"><button type="button" class="xz-bt forte" id="xzNo" data-foco>Continuar jogando</button><button type="button" class="xz-bt rubro" id="xzSi">Desistir</button></div>', { fecha: false }); P.J.querySelector('#xzNo').onclick = () => { som('fecha', .5); P.sai() }; P.J.querySelector('#xzSi').onclick = () => { acabou = true; corre = false; aoDesistir() } }
    const conversa = () => msgs.length ? msgs.map(m => `<li class="${m.eu ? 'eu' : ''}"><b>${esc(m.n)}</b> ${esc(m.t)}</li>`).join('') : '<li class="vz">A mesa está em silêncio.</li>';
    const pintaChat = () => R.querySelectorAll('.xz-cv').forEach(o => { o.innerHTML = conversa(); o.scrollTop = o.scrollHeight });
    function chega(n, t, eu) { msgs.push({ n, t, eu }); if (msgs.length === 1) pintaChat(); else R.querySelectorAll('.xz-cv').forEach(o => { o.insertAdjacentHTML('beforeend', `<li class="${eu ? 'eu' : ''}"><b>${esc(n)}</b> ${esc(t)}</li>`); o.scrollTop = o.scrollHeight }); const semLado = getComputedStyle($('.xz-lado')).display === 'none'; if (!eu && semLado && !(painel && painel.cls === 'chat')) ouve(`${n} disse: ${t}`); if (eu || !semLado || painel && painel.cls === 'chat') return; naoLidas++; const b = $('#xzN'); b.hidden = false; b.textContent = naoLidas > 9 ? '9+' : naoLidas; $('#xzC').setAttribute('aria-label', `Chat da mesa, ${naoLidas} ${naoLidas > 1 ? 'mensagens novas' : 'mensagem nova'}`); som('aviso', .2) }
    let ultM = 0; const manda = f => f.onsubmit = e => { e.preventDefault(); const i = f.querySelector('input'), t = i.value.trim(); if (!t || Date.now() - ultM < 900) return; ultM = Date.now(); i.value = ''; som('confirma', .35); chega('Você', t, true) };
    function abreChat() { naoLidas = 0; $('#xzN').hidden = true; $('#xzC').setAttribute('aria-label', 'Chat da mesa'); const P = folha('chat', 'Chat da mesa', `<h3>Chat da mesa</h3><ol class="xz-cv" role="log" tabindex="0" aria-label="Mensagens">${conversa()}</ol><div class="xz-re">${REAC.map(r => `<button type="button" class="xz-ic" data-r="${r[0]}" aria-label="${r[1]}"><img src="${IMG('xr-' + r[0])}" alt=""></button>`).join('')}</div><form class="xz-fo"><input maxlength="200" autocomplete="off" aria-label="Mensagem" placeholder="Diga algo à mesa…"><button type="submit" class="xz-ic" aria-label="Enviar"><img src="${IMG('xi-seta')}" alt=""></button></form>`); manda(P.J.querySelector('form')); const L = P.J.querySelector('.xz-cv'); L.scrollTop = L.scrollHeight }
    function abreLances() { const L = []; const h = j.history(); for (let i = 0; i < h.length; i += 2) L.push([h[i], h[i + 1], i / 2 + 1]); const POR = 12, pgs = Math.max(1, Math.ceil(L.length / POR)); let pg = pgs - 1; const P = folha('lances', 'Lances', '<h3>Lances</h3><ol class="xz-l2"></ol><div class="xz-pgs"><button type="button" class="xz-bt" id="xzPa">Anteriores</button><span></span><button type="button" class="xz-bt" id="xzPp">Próximos</button></div>'), Q = s => P.J.querySelector(s), f = () => { Q('ol').innerHTML = L.length ? L.slice(pg * POR, pg * POR + POR).map(([a, b, n]) => `<li class="${n === L.length ? 'on' : ''}"><i>${n}.</i><span>${pt(a)}</span><span>${b ? pt(b) : ''}</span></li>`).join('') : '<li class="vz">Nenhum lance ainda.</li>'; Q('.xz-pgs').hidden = pgs < 2; Q('.xz-pgs span').textContent = `${pg + 1} de ${pgs}`; Q('#xzPa').disabled = !pg; Q('#xzPp').disabled = pg === pgs - 1 }; Q('#xzPa').onclick = () => { pg--; som('troca', .4); f() }; Q('#xzPp').onclick = () => { pg++; som('troca', .4); f() }; f() }
    function abreAjustes() {
      const g = (k, L, at) => `<div class="xz-op" role="group" aria-label="${at}">${L.map(([id, n]) => `<button type="button" data-k="${k}" data-v="${id}" aria-pressed="${aj[k] === id}">${k === 'tab' ? `<img src="${IMG('xz-mini-tab-' + id)}" alt="">` : k === 'ex' ? `<img class="mi" src="${IMG('xz-mini-' + id)}" alt="">` : ''}<span>${n}</span></button>`).join('')}</div>`;
      const P = folha('ajustes', 'Ajustes', `<h3>Ajustes</h3><h4>Tabuleiro</h4>${g('tab', TABS, 'Tabuleiro')}<h4>Exércitos</h4>${g('ex', EXS, 'Exércitos')}<h4>Gráficos</h4>${g('graf', GRAF, 'Gráficos')}<div class="xz-dois"><button type="button" class="xz-bt" id="xzSo">${aj.som ? 'Som ligado' : 'Som desligado'}</button><button type="button" class="xz-bt" id="xzVi">Virar o tabuleiro</button></div>`);
      P.J.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => { const k = b.dataset.k, marca = () => P.J.querySelectorAll(`[data-k="${k}"]`).forEach(x => x.setAttribute('aria-pressed', x.dataset.v === aj[k])); aj[k] = b.dataset.v; guarda(aj); marca(); som('troca', .5); if (k === 'graf') { esquece(); prova1 = null; firme = false; falhas = 0; teto = aparelho() } if (!await veste()) { Object.assign(aj, vestido); guarda(aj); P.J.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === aj[x.dataset.k])); R.classList.remove('carrega'); som('erro', .3); solta('Sem conexão'); ouve('Sem conexão: o desenho não mudou') } }); P.J.querySelector('#xzSo').onclick = e => { aj.som = !aj.som; guarda(aj); e.currentTarget.textContent = aj.som ? 'Som ligado' : 'Som desligado'; som('toque', .6) }; P.J.querySelector('#xzVi').onclick = () => { som('troca', .5); vira(quer === 'w' ? 'b' : 'w') };
    }
    const nomeEx = c => c === 'b' && { glass: 'Sépia', matte: 'Carmim' }[aj.ex] || LADO[c];
    let pedido = 0, vestido = { tab: aj.tab, ex: aj.ex }; let ultimo = null; const veste = () => ultimo = vesteJa(); async function vesteJa() { const n = ++pedido, usa = nomes(aj); R.classList.add('carrega'); const f = await folhas(aj); if (n !== pedido) return ultimo; R.classList.remove('carrega'); if (f.some(x => !x)) return false; larga(usa); await (document.fonts ? Promise.all([document.fonts.load('400 20px Ribeye'), document.fonts.load('700 16px "Alegreya Sans"')]).catch(() => { }) : 0); if (!S.viva()) return true; vestido = { tab: aj.tab, ex: aj.ex }; F = f; R.dataset.ex = aj.ex; R.querySelectorAll('.xz-pl').forEach(P => { P.querySelector('small').firstChild.data = 'Exército de ' + nomeEx(P.dataset.c) }); rotula(); R.style.setProperty('--xw', `url(${new URL(IMG(EX('w', aj.ex)), location.href)})`); R.style.setProperty('--xb', `url(${new URL(IMG(EX('b', aj.ex)), location.href)})`); mede(); pintaBase(); poeCasas(); pede(); return true }
    let quer = lado; function vira(b) { if (b === quer) return; quer = b; if (an) return depois(function tenta() { if (an) return depois(tenta, 90); if (quer !== base) gira() }, 90); gira() }
    function gira() { const f = () => { base = quer; fx = []; zona = null; pintaBase(); poeCasas(); pede() }; if (calma()) return f(); palco.classList.add('vira'); depois(() => { f(); palco.classList.remove('vira') }, 170) }
    const segue = () => vira(j.turn());

    function fim(r, motivo, rei) {
      if (acabou) return; if (corre) { const c = j.turn(); rl[c] = vivo(c) } acabou = true; corre = false; if (S.filha) S.filha.fecha(); sel = null; alvos = []; situa(); placas(); pede(); if (painel) painel.sai(true);
      const seg = Math.floor(rl[minhas] / 1000), max = JOGOS.GAMES.chess.maxScore, pontos = (c, venceu) => Math.min(max, Math.min(max, Math.round(cap[c] * 10 + Math.max(0, rl[c]) / 2000)) + (venceu ? 600 : 0)), sc = pontos(minhas, r === 'win'), so = pontos(outra, r === 'loss');
      const cartao = () => {
        if (demo) { const P = folha('fim', 'Demonstração concluída', `<small>Xeque-mate em ${DEMO.length} lances</small><h3>Demonstração concluída</h3><p>Na mesa de verdade você enfrenta outro jogador, com dez minutos de relógio para cada um. Toque em “Jogar” no cartaz do Living Chess para entrar na fila.</p><div class="xz-dois"><button type="button" class="xz-bt" id="xzRe">Rever</button><button type="button" class="xz-bt forte" id="xzVo" data-foco>Voltar à mesa</button></div>`, { fecha: false }); P.J.querySelector('#xzRe').onclick = () => { P.sai(true); recomeca() }; P.J.querySelector('#xzVo').onclick = aoSair; return }
        const n = Math.ceil(j.history().length / 2), P = folha('fim', `Fim da partida: ${motivo}`, `<small>${motivo}</small><h3>${r === 'win' ? 'Vitória' : r === 'loss' ? 'Derrota' : 'Empate'}</h3><p>${r === 'draw' ? 'Ninguém cai hoje' : `${r === 'win' ? 'Você' : esc(op)} venceu`}</p><dl><div><dt>Lances</dt><dd>${n}</dd></div><div><dt>Pontos capturados</dt><dd>${cap[minhas]}</dd></div><div><dt>Tempo restante</dt><dd>${rel(seg * 1000)}</dd></div><div><dt>Melhor captura</dt><dd>${melhor ? '+' + melhor : '—'}</dd></div></dl><p class="xz-pt">Placar ${sc.toLocaleString('pt-BR')}</p><button type="button" class="xz-bt forte" id="xzVo" data-foco>Ver o resultado</button>`, { fecha: false }); P.J.querySelector('#xzVo').onclick = () => { P.J.querySelector('#xzVo').disabled = true; aoFim(r, { sc, so, seg: (Date.now() - inicio) / 1000 }) };
      };
      som(r === 'win' ? 'premio' : r === 'loss' ? 'desce' : 'aviso', .6);
      /* fim de desenho antigo: a imagem fecha em círculo em volta do rei */
      const I = $('#xzI'), alvo = un.find(u => u.t === 'k' && (rei ? u.id === rei.id : u.c === (r === 'win' ? outra : minhas))); if (calma() || !alvo) return cartao(); if (trans) { cima = trans.pa; trans = null; mede(); pintaBase(); poeCasas() } enquadra = anima => { if (!anima) for (const e of [$('.xz-sala'), palco]) { e.classList.remove('camera'); e.style.transform = '' } const b = palco.getBoundingClientRect(), z = R.getBoundingClientRect(), p = uv(alvo.s); const x = b.left - z.left + px(p.u + .5, p.v + .5), y = b.top - z.top + py(p.v + (mate ? .55 : .15)), deit = z.height <= 500 && z.width >= 560, rx = deit ? z.width * .23 : z.width / 2, ry = deit ? z.height / 2 : Math.max(118, z.height * .24), raio = deit ? 104 : Math.min(150, z.height * .135), zoom = Math.max(1.15, raio * 1.25 / (G.c * w(p.v) * 1.9));
      const poe = (X, Y, l) => { I.style.setProperty('--ix', X + 'px'); I.style.setProperty('--iy', Y + 'px'); I.style.setProperty('--ir', l + 'px') }; if (anima) { poe(x, y, 1600); I.hidden = false; void I.offsetWidth; I.classList.add('fecha'); R.classList.add('acaba'); [...R.children].forEach(n => { if (n !== I && n.id !== 'xzW' && n.id !== 'xzR') n.inert = true }) } else I.classList.remove('fecha'); poe(rx, ry, raio);
      /* a câmera leva o rei para o centro da íris: o cartão entra por baixo sem tapar a piada */
      for (const e of [$('.xz-sala'), palco]) { const q = e.getBoundingClientRect(); e.style.transformOrigin = `${x - (q.left - z.left)}px ${y - (q.top - z.top)}px`; e.classList.toggle('camera', anima); e.style.transform = `translate(${rx - x}px,${ry - y}px) scale(${zoom.toFixed(2)})` }
      const nitido = () => { lupa = teto || aj.graf === 'low' ? 1 : Math.max(1, Math.min(zoom, 2.5 / (G.dpr / lupa))); mede(); pintaBase(); perto = true; zona = area([alvo.s]); pede() }; anima ? depois(nitido, 920) : nitido() }; enquadra(true); depois(cartao, 1050);
    }

    /* ---- a demonstração ---- */
    function fala(i) { const D = DEMO[i]; $('#xzK').textContent = i < 0 ? 'Javali' : `Javali · lance ${i + 1} de ${DEMO.length}`; const p = $('#xzF'); p.textContent = i < 0 ? DEMO_ABRE : D[1]; p.classList.remove('nova'); void p.offsetWidth; p.classList.add('nova'); $('#xzJ').style.setProperty('--n', i < 0 ? 0 : D[2]) }
    function proximo() { if (!inicio || an || acabou || selado || passoDemo >= DEMO.length - 1) return; passoDemo++; const m = j.moves({ verbose: true }).find(m => m.from + m.to === DEMO[passoDemo][0]); som('passa', .5); fala(passoDemo); joga(m); $('#xzM').setAttribute('aria-disabled', true) }
    function recomeca() { j.reset(); acabou = selado = false; lupa = 1; perto = false; enquadra = null; [...R.children].forEach(n => n.inert = false); R.classList.remove('acaba'); for (const e of [$('.xz-sala'), palco]) { e.classList.remove('camera'); e.style.transform = '' } mate = null; an = null; fx = []; ult = null; xeque = false; passoDemo = -1; cap.w = cap.b = 0; presas.w = []; presas.b = []; monteUn(); prende(); const I = $('#xzI'); I.hidden = true; I.classList.remove('fecha'); mede(); pintaBase(); fala(-1); $('#xzM').removeAttribute('aria-disabled'); $('#xzM').focus({ preventScroll: true }); placas(); rotula(); pede() }

    /* ---- ligar tudo ---- */
    const voa = (id, solto) => { const v = document.createElement('img'), a = (solto ? palco : $('.xz-pl.eu')).getBoundingClientRect(), z = R.getBoundingClientRect(); v.className = 'xz-voa'; v.src = IMG('xr-' + id); v.alt = ''; v.style.left = a.left - z.left + 20 + Math.random() * (a.width - 80) + 'px'; v.style.top = (solto ? a.top - z.top + a.height * .42 : a.top - z.top - 54) + 'px'; R.append(v); depois(() => v.remove(), 1700) }; let ultR = 0;
    R.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b && Date.now() - ultR > 500) { ultR = Date.now(); som('toque', .5, 1.2); if (painel) painel.sai(); voa(b.dataset.r) } if (e.target.closest('[data-pf]')) perfil && perfil(op) });
    $('#xzX').onclick = () => { som('toque', .5); desiste() }; const V = $('#xzV'), poeV = () => { V.setAttribute('aria-pressed', aj.cima) }; poeV(); V.onclick = () => { aj.cima = !aj.cima; guarda(aj); poeV(); som('troca', .5); if (calma()) { cima = +aj.cima; mede(); pintaBase(); poeCasas(); pede() } else { trans = { de: cima, pa: +aj.cima, t0: agora() }; pede() } }; $('#xzA').onclick = abreAjustes;
    if (demo) $('#xzM').onclick = proximo; else { $('#xzD').onclick = $('#xzX').onclick; $('#xzL').onclick = abreLances; $('#xzC').onclick = abreChat; manda($('.xz-lado form')); $('#xzE').onclick = e => { esp = !esp; e.currentTarget.setAttribute('aria-pressed', esp); som('troca', .5); R.classList.toggle('esp', esp); escolhe(null); vira(esp ? j.turn() : minhas); situa() }; }
    /* a conexão caiu: a mesa trava, o relógio segue (ele é do servidor) e, na volta, o tabuleiro é refeito pela posição */
    const queda = () => { if (caiu || acabou || demo) return; caiu = true; escolhe(null); situa(); $('#xzQ').textContent = 'Conexão perdida, tentando de novo…'; ouve('Conexão perdida, tentando de novo'); som('erro', .4) };
    const refaz = () => { if (!caiu || !S.viva()) return; if (an) return depois(refaz, 120); caiu = false; $('#xzQ').textContent = ''; if (acabou) return; monteUn(); fx = []; ult = j.history({ verbose: true }).pop() || null; xeque = j.inCheck(); cheia = true; pintaBase(); prende(); rotula(); pintaLances(); pede(); situa(); ouve('Conexão de volta.' + (corre ? j.turn() === minhas ? ' Sua vez' : ` Vez de ${op}` : '')); if (corre && j.turn() !== minhas) pensa() };
    addEventListener('offline', queda); addEventListener('online', refaz);
    const ro = new ResizeObserver(() => { mede(); pintaLances(); if (enquadra) return enquadra(false); pintaBase(); poeCasas(); pede() }); ro.observe(palco);
    monteUn(); mede(); fazCasas(); pintaLances(); pintaChat(); if (demo) fala(-1); const pronto = veste();
    const tm = setInterval(() => { placas(); if (!an && !sel && !fx.length && !xeque && !painel && corre && !calma() && aj.graf !== 'low' && document.visibilityState === 'visible' && Math.random() < .06) { const L = un.filter(u => u.c === j.turn()); pule = { id: L[Math.floor(Math.random() * L.length)].id, t0: agora() / 1000 }; zona = area([un.find(u => u.id === pule.id).s]); segueQuadro() } }, 250);
    /* 3, 2, 1, JÁ */
    let contou = false; function conta() { contou = true; if (demo) { inicio = Date.now(); placas(); return $('#xzM').focus({ preventScroll: true }) } const c = document.createElement('div'); c.className = 'xz-conta'; c.setAttribute('role', 'status'); R.append(c); const P = q.has('rapido') ? 120 : 650;[3, 2, 1, 'JÁ'].forEach((n, i) => depois(() => { c.innerHTML = `<b>${n}</b>`; som(n === 'JÁ' ? 'confirma' : 'passa', .6) }, i * P)); depois(() => { c.remove(); corre = true; inicio = vez0 = Date.now(); situa(); ouve(j.turn() === minhas ? 'Sua vez' : `Vez de ${op}`); placas(); prova(); if (j.turn() !== minhas) pensa() }, 3 * P + 400); depois(() => { chega(op, 'o Javali tá observando...') }, 3 * P + 3000) }
    function prova() { const x = q.get('xz'); if (x === 'lances') abreLances(); if (x === 'chat') abreChat(); if (x === 'ajustes') abreAjustes(); if (x === 'desiste') desiste(); if (x === 'fim') fim(q.get('r') || 'win', q.get('m') || 'Xeque-mate'); if (q.get('ver') === 'queda') { depois(queda, 600); depois(refaz, 600 + (+q.get('cai') || 4000)) } }
    /* o relógio só anda com os desenhos na mão; sem rede, a mesa avisa e deixa tentar de novo */
    const cedo = agora(); depois(() => { if (!F.length && !painel) (diz('Sincronizando…'), ouve('Sincronizando')) }, espera + 300);
    let tenta = 0; const abre = async p => {
      const n = ++tenta; let P = null; const avisa = () => { if (!S.viva() || n !== tenta || P) return; P = folha('meio', 'Sem conexão', '<h3>Os desenhos não chegaram</h3><p>Confira a conexão e tente de novo. A partida ainda não começou.</p><div class="xz-dois"><button type="button" class="xz-bt" id="xzSai">Sair</button><button type="button" class="xz-bt forte" id="xzTn" data-foco>Tentar de novo</button></div>', { fecha: false }); P.J.querySelector('#xzSai').onclick = aoSair; P.J.querySelector('#xzTn').onclick = () => { P.sai(true); S.J.focus({ preventScroll: true }); insiste(); diz('Sincronizando…'); ouve('Sincronizando'); abre(veste()) } };
      let feito = false; depois(() => feito || avisa(), 20000); const ok = await p; feito = true; if (!S.viva() || n !== tenta) return; if (!ok) return avisa(); if (P) { P.sai(true); S.J.focus({ preventScroll: true }) } diz(''); depois(conta, Math.max(0, espera - (agora() - cedo)))
    }; abre(pronto);
    return { volta() { if (painel && painel.cls === 'fim') { const b = $('#xzVo'); if (b) b.click() } else if (painel && !painel.J.querySelector('#xzTn')) { som('fecha', .5); painel.sai() } else if (sel) { som('fecha', .35); escolhe(null) } else if (painel) aoSair(); else desiste() }, limpa() { cancelAnimationFrame(raf); clearTimeout(tick); clearInterval(tm); ts.forEach(clearTimeout); ro.disconnect(); removeEventListener('offline', queda); removeEventListener('online', refaz) }, get j() { return j }, casa(s) { const p = uv(s), r = palco.getBoundingClientRect(); return { x: r.left + px(p.u + .5, p.v + .6), y: r.top + py(p.v + .6), alto: py(p.v + 1) - py(p.v), larg: G.c * w(p.v + .5) } }, joga: lan => { const m = j.moves({ verbose: true }).find(m => m.lan === lan); m && joga(m) }, get livre() { return !an }, get corre() { return corre || demo && !!inicio }, get quadros() { return visto }, get nitidez() { return G.dpr }, get zona() { return zona && zona.w * zona.h / (G.W * G.H) }, ajusta, diario, queda, refaz, encerra, lado, custo, relogio: rl, passa(ms) { vez0 -= ms } };
  }
  SIS.xadrez = { html, monta, cortina, folhas: () => { cenario(); return folhas(Object.assign({ tab: 'devo', ex: 'marble' }, le())) }, cortinado: () => ['xz-escorre', 'xz-cartela'].forEach(n => { new Image().src = IMG(n) }) };
})();
